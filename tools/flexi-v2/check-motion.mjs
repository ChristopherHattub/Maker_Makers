#!/usr/bin/env node
// Motion check for the Flexi Dog (programs/flexi-baby-dog.html): the print-in-place joints must not only have a gap at rest
// (tools/flexi/check-flexi.mjs does that) but stay clear while they move. It builds the model, then swings
//   - every leg about its axle (+-0.6 rad, the stage uses 0.8 at most for a raised paw, 0.35 for a hind leg),
//   - every body ring joint (yaw +-0.1 rad and pitch +-0.12 rad, more than the stage uses (0.07 per ring)) with everything behind it,
// and reports the smallest distance between the part that moves and the parts that stay. Below 0.05 mm means they
// crossed or touched, so the joint would bind or was fused.
// Usage: node tools/flexi-v2/check-motion.mjs [presetLabel] [--set key=value ...]
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const args = process.argv.slice(2), sets = {};
let presetLabel = '';
while (args.length) { const a = args.shift(); if (a === '--set') { const [k, v] = args.shift().split('='); sets[k] = Number(v); } else presetLabel = a; }
let html = readFileSync(root + 'programs/flexi-baby-dog.html', 'utf8');
const m = html.match(/<script>\s*([\s\S]*?)<\/script>\s*(?:<script src="shared\/export-utils\.js"><\/script>\s*<script src="shared\/mesh-utils\.js"><\/script>\s*(?:<script src="shared\/sculpt\.js"><\/script>\s*)?)?<script src="shared\/generator-core\.js">/);
const src = m[1].replace('window.MM_GENERATOR = {', 'window.MM_DEBUG = { build: buildDog, SHOULDER: SHOULDER }; window.MM_GENERATOR = {');
const win = {};
vm.runInNewContext(src, { window: win, document: {}, console, Math });
const cfg = win.MM_GENERATOR, dbg = win.MM_DEBUG;
const p = {}; cfg.parameters.forEach((q) => { p[q.key] = q.value; });
if (presetLabel) Object.assign(p, cfg.presets.find((q) => q.label === presetLabel).values);
Object.assign(p, sets);
const made = dbg.build(p, false), L = made.L, entries = made.rig.entries;

// ---- geometry helpers (point to triangle distance, spatial hash) ----
function ptTri(P, t) {
  const sub = (x, y) => [x[0] - y[0], x[1] - y[1], x[2] - y[2]], dot = (x, y) => x[0] * y[0] + x[1] * y[1] + x[2] * y[2];
  const a = [t[0], t[1], t[2]], b = [t[3], t[4], t[5]], c = [t[6], t[7], t[8]], ab = sub(b, a), ac = sub(c, a), ap = sub(P, a);
  const d1 = dot(ab, ap), d2 = dot(ac, ap); let q;
  if (d1 <= 0 && d2 <= 0) q = a; else {
    const bp = sub(P, b), d3 = dot(ab, bp), d4 = dot(ac, bp);
    if (d3 >= 0 && d4 <= d3) q = b; else {
      const vc = d1 * d4 - d3 * d2;
      if (vc <= 0 && d1 >= 0 && d3 <= 0) { const v = d1 / (d1 - d3); q = [a[0] + ab[0] * v, a[1] + ab[1] * v, a[2] + ab[2] * v]; } else {
        const cp = sub(P, c), d5 = dot(ab, cp), d6 = dot(ac, cp);
        if (d6 >= 0 && d5 <= d6) q = c; else {
          const vb = d5 * d2 - d1 * d6;
          if (vb <= 0 && d2 >= 0 && d6 <= 0) { const w = d2 / (d2 - d6); q = [a[0] + ac[0] * w, a[1] + ac[1] * w, a[2] + ac[2] * w]; } else {
            const va = d3 * d6 - d5 * d4;
            if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / ((d4 - d3) + (d5 - d6)); q = [b[0] + (c[0] - b[0]) * w, b[1] + (c[1] - b[1]) * w, b[2] + (c[2] - b[2]) * w]; } else { const den = 1 / (va + vb + vc), v = vb * den, w = vc * den; q = [a[0] + ab[0] * v + ac[0] * w, a[1] + ab[1] * v + ac[1] * w, a[2] + ab[2] * v + ac[2] * w]; }
          }
        }
      }
    }
  }
  return Math.hypot(P[0] - q[0], P[1] - q[1], P[2] - q[2]);
}
const CELL = 3;
function hash(tris) {
  const cells = new Map();
  for (let i = 0; i < tris.length; i += 9) {
    const lo = [0, 1, 2].map((c) => Math.floor(Math.min(tris[i + c], tris[i + 3 + c], tris[i + 6 + c]) / CELL)), hi = [0, 1, 2].map((c) => Math.floor(Math.max(tris[i + c], tris[i + 3 + c], tris[i + 6 + c]) / CELL));
    for (let x = lo[0]; x <= hi[0]; x++) for (let y = lo[1]; y <= hi[1]; y++) for (let z = lo[2]; z <= hi[2]; z++) { const k = x + ',' + y + ',' + z; (cells.get(k) || cells.set(k, []).get(k)).push(i); }
  }
  return cells;
}
function minDist(moving, fixed, grid, limit) { // every sample of the moving surface against the fixed triangles
  let best = limit;
  for (let i = 0; i < moving.length; i += 9) {
    const v = [[moving[i], moving[i + 1], moving[i + 2]], [moving[i + 3], moving[i + 4], moving[i + 5]], [moving[i + 6], moving[i + 7], moving[i + 8]]], pts = v.slice();
    for (let e = 0; e < 3; e++) pts.push([(v[e][0] + v[(e + 1) % 3][0]) / 2, (v[e][1] + v[(e + 1) % 3][1]) / 2, (v[e][2] + v[(e + 1) % 3][2]) / 2]);
    pts.push([(v[0][0] + v[1][0] + v[2][0]) / 3, (v[0][1] + v[1][1] + v[2][1]) / 3, (v[0][2] + v[1][2] + v[2][2]) / 3]);
    for (const P of pts) {
      const cx = Math.floor(P[0] / CELL), cy = Math.floor(P[1] / CELL), cz = Math.floor(P[2] / CELL), seen = new Set();
      for (let x = cx - 1; x <= cx + 1; x++) for (let y = cy - 1; y <= cy + 1; y++) for (let z = cz - 1; z <= cz + 1; z++) {
        const l = grid.get(x + ',' + y + ',' + z); if (!l) continue;
        for (const j of l) { if (seen.has(j)) continue; seen.add(j); const d = ptTri(P, fixed.subarray(j, j + 9)); if (d < best) best = d; }
      }
    }
  }
  return best;
}
function rotate(tris, c, axis, th) { // about the line through c along x (axis 0) or y (axis 1)
  const o = new Float32Array(tris.length), cs = Math.cos(th), sn = Math.sin(th);
  for (let i = 0; i < tris.length; i += 3) {
    const x = tris[i] - c[0], y = tris[i + 1] - c[1], z = tris[i + 2] - c[2];
    if (axis === 0) { o[i] = x + c[0]; o[i + 1] = y * cs - z * sn + c[1]; o[i + 2] = y * sn + z * cs + c[2]; } else { o[i] = x * cs + z * sn + c[0]; o[i + 1] = y + c[1]; o[i + 2] = -x * sn + z * cs + c[2]; }
  }
  return o;
}
function gather(bones, skip) { // all triangles of the entries on these bones (wearables included; the head clicks on afterwards so it stays out)
  let n = 0; const keep = entries.filter((e) => bones.includes(e.bone) && !(skip && skip(e)));
  keep.forEach((e) => { n += e.tris.length; });
  const out = new Float32Array(n); let k = 0; keep.forEach((e) => { out.set(e.tris, k); k += e.tris.length; });
  return out;
}
const names = ['chest', 'waist', 'waist2', 'waist3'].slice(0, L.rings + 1).concat(['rump']);
const lines = []; let worst = Infinity, worstName = '';
function test(label, movingBones, fixedBones, pivot, axis, angles) {
  const fixed = gather(fixedBones), grid = hash(fixed), mv = gather(movingBones);
  let low = Infinity, at = 0;
  const per = []; for (const th of angles) { const d = minDist(rotate(mv, pivot, axis, th), fixed, grid, 5); per.push(th + ':' + d.toFixed(2)); if (d < low) { low = d; at = th; } }
  if (process.env.V) console.log('   ', label, per.join(' '));
  lines.push(`  ${low.toFixed(3)} mm  ${label} (worst at ${at.toFixed(2)} rad)`);
  if (low < worst) { worst = low; worstName = label; }
}
// legs: swing about the axle (a line along x through the axle height and z). The left legs stand for the right ones, which are their mirror.
// For each leg the free range is found: the last angle each way where the leg stays 0.05 mm clear.
const hip = L.hip, sh = dbg.SHOULDER, all = names.concat(['legFL', 'legFR', 'legHL', 'legHR']), legRange = {};
[['legFL', sh], ['legHL', hip]].forEach(([id, c]) => {
  const pivot = [0, c[0], c[1]], fixed = gather(all.filter((b) => b !== id)), grid = hash(fixed), mv = gather([id]), r = [0, 0];
  [1, -1].forEach((dir, side) => { for (let a = 0.1; a <= 0.9; a += 0.1) { const d = minDist(rotate(mv, pivot, 0, dir * a), fixed, grid, 5); if (d < 0.05) break; r[side] = a; if (d < worst) { worst = d; worstName = id + ' at ' + (dir * a).toFixed(1) + ' rad'; } } });
  legRange[id] = r;
  lines.push(`  ${id} (and its mirror) swings freely from -${r[1].toFixed(1)} to +${r[0].toFixed(1)} rad about its axle (-${(r[1] * 57.3).toFixed(0)} to +${(r[0] * 57.3).toFixed(0)} degrees)`);
});
// pull-out: a leg slid outwards along its axle, and everything behind a ring joint pulled back along z, must hit something (the cone, the ball)
function slide(tris, v) { const o = new Float32Array(tris.length); for (let i = 0; i < tris.length; i += 3) { o[i] = tris[i] + v[0]; o[i + 1] = tris[i + 1] + v[1]; o[i + 2] = tris[i + 2] + v[2]; } return o; }
function blocked(label, mv, fixed, dir) { // slid in steps of 0.5 mm up to 7 mm: something must stop it (a part closer than 0.15 mm, under the 0.3 mm rest gap)
  const grid = hash(fixed); let stop = 0;
  for (let t = 0.5; t <= 7; t += 0.5) if (minDist(slide(mv, dir.map((a) => a * t)), fixed, grid, 5) < 0.15) { stop = t; break; }
  lines.push(`  ${stop ? 'locked, stops after ' + stop.toFixed(1) + ' mm' : 'PULLS OUT'}  ${label}`);
  if (!stop) { worst = 0; worstName = label + ' pulls out'; }
}
[['legFL', -1], ['legHL', -1]].forEach(([id, s]) => blocked(id + ' outwards', gather([id]), gather(all.filter((b) => b !== id)), [s, 0, 0]));
L.joints.forEach((J, k) => {
  const behind = names.slice(k + 1).concat(['legHL', 'legHR']).concat(entries.filter((e) => /^link/.test(e.bone)).map((e) => e.bone).filter((b, i, a) => a.indexOf(b) === i)), front = names.slice(0, k + 1).concat(['legFL', 'legFR']);
  blocked('joint ' + (k + 1) + ' pulled apart', gather(behind), gather(front), [0, 0, -1]);
});
const linkBones = entries.map((e) => e.bone).filter((b, i, a) => /^link/.test(b) && a.indexOf(b) === i);
linkBones.forEach((b, i) => { // a tail ball dropping out through the bottom of its socket, or the rest of the tail pulled straight off
  const rest = linkBones.slice(i), before = names.concat(['legHL', 'legHR'], linkBones.slice(0, i));
  blocked('tail ' + (i ? 'link ' + i : 'socket in the rump') + ' dropped', gather(rest), gather(before), [0, -1, 0]);
  blocked('tail ' + (i ? 'link ' + i : 'socket in the rump') + ' pulled back', gather(rest), gather(before), [0, 0, -1]);
});
const need = { legFL: 0.4, legHL: 0.3 };
Object.keys(need).forEach((id) => { if (Math.min(legRange[id][0], legRange[id][1]) < need[id] - 1e-6) { worst = 0; worstName = id + ' swing is under ' + need[id] + ' rad one way'; } });
// body ring joints: everything behind the joint turns about the ball
L.joints.forEach((J, k) => {
  const behind = names.slice(k + 1).concat(['legHL', 'legHR']).concat(entries.filter((e) => /^link/.test(e.bone)).map((e) => e.bone).filter((b, i, a) => a.indexOf(b) === i));
  const front = names.slice(0, k + 1).concat(['legFL', 'legFR']);
  test('joint ' + (k + 1) + ' yaw (' + names[k] + ' / ' + names[k + 1] + ')', behind, front, J.c, 1, [-0.1, -0.05, 0.05, 0.1]);
  test('joint ' + (k + 1) + ' pitch', behind, front, J.c, 0, [-0.12, -0.06, 0.06, 0.12]);
});
console.log((presetLabel || 'defaults') + ': ' + names.length + ' body pieces, size ' + p.size + '%');
lines.forEach((l) => console.log(l));
console.log(worst < 0.05 ? `RESULT: ${worstName} binds (${worst.toFixed(3)} mm). Fix before shipping.` : `RESULT: every swept joint stays clear (smallest ${worst.toFixed(3)} mm, ${worstName}).`);
process.exit(worst < 0.05 ? 1 : 0);
