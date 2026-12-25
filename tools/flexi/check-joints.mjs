#!/usr/bin/env node
// Do the joints of a dress-up articulated move, and do they hold? For every two pieces that print joined together this
//   turns one against the other about the joint until they touch (yaw, pitch, roll), and
//   pulls one away from the other in 26 directions, starting with the line between them. If it can leave in a straight line without being blocked, the joint falls apart.
// It works on the pieces' own sampled solids, so it sees what is really printed, not what the code meant to print.
// Usage: node tools/flexi/check-joints.mjs programs/<name>.html [preset label] [--set key=value ...] [--only text]
// Exit code 1 when a joint is fused, comes apart or hardly moves. check-flexi.mjs measures the clearances more finely; run both.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const args = process.argv.slice(2), file = args.shift(), sets = {};
let preset, only = '';
while (args.length) {
  const a = args.shift();
  if (a === '--set') { const [k, v] = args.shift().split('='); sets[k] = Number(v); } else if (a === '--only') only = args.shift(); else preset = a;
}
const src = readFileSync(file, 'utf8').match(/<script>\s*([\s\S]*?)<\/script>\s*<script src="shared\/export-utils/)[1];
const end = src.lastIndexOf('})();'), name = src.match(/\bbuild: (build[A-Z]\w*)/)[1], win = {};
vm.runInNewContext(src.slice(0, end) + `;window.__make = ${name};` + src.slice(end), { window: win, document: {}, console, Math });
const cfg = win.MM_GENERATOR, p = {};
cfg.parameters.forEach((q) => { p[q.key] = q.value; });
if (preset) Object.assign(p, cfg.presets.find((q) => q.label === preset).values);
Object.assign(p, sets);
const { rig } = win.__make(p, false), scale = p.size / 100 || 1, clear = (p.gap || 0.4) / scale;

// One solid per bone: the main piece as a signed distance, and its corners.
const pieces = [];
Object.keys(rig.bones).forEach((id) => {
  const b = rig.bones[id], mine = rig.entries.filter((e) => e.bone === id);
  if (!b.at || !mine.length) return;
  add(id, mine, b.at, b.bed || 0, b.lying);
});
[...new Set(rig.entries.map((e) => e.bone))].forEach((id) => { // pieces copied in from another rig (arms, tails, wings): their solid is worked out from the triangles
  if (pieces.some((q) => q.id === id)) return;
  const mine = rig.entries.filter((e) => e.bone === id);
  add(id, mine, solidOf(mine), 0, false);
});
function add(id, mine, at, bed, lying) {
  const dist = lying ? (x, y, z) => (z < bed + 0.05 ? 9 : at(x, y, z)) : (x, y, z) => (y < bed + 0.05 ? 9 : at(x, y, z)), seen = new Set(), pts = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  mine.forEach((e) => { const t = e.tris; for (let i = 0; i < t.length; i += 3) {
    const k = Math.round(t[i] * 4) + ',' + Math.round(t[i + 1] * 4) + ',' + Math.round(t[i + 2] * 4);
    if (seen.has(k)) continue;
    seen.add(k); pts.push([t[i], t[i + 1], t[i + 2]]);
    for (let a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], t[i + a]); hi[a] = Math.max(hi[a], t[i + a]); }
  } });
  pieces.push({ id, dist, pts, lo, hi });
}
function toTriangle(x, y, z, a, b, c, w, h) { // h: distance to its plane. Written out flat: it runs for every grid point near every triangle
  let inside = true, best = Infinity;
  for (let s = 0; s < 3; s++) {
    const o = s === 0 ? a : s === 1 ? b : c, r = s === 0 ? b : s === 1 ? c : a;
    const ex = r[0] - o[0], ey = r[1] - o[1], ez = r[2] - o[2], qx = x - o[0], qy = y - o[1], qz = z - o[2];
    if ((ey * qz - ez * qy) * w[0] + (ez * qx - ex * qz) * w[1] + (ex * qy - ey * qx) * w[2] < 0) inside = false;
    const t = Math.min(1, Math.max(0, (ex * qx + ey * qy + ez * qz) / (ex * ex + ey * ey + ez * ez || 1))), dx = qx - ex * t, dy = qy - ey * t, dz = qz - ez * t;
    best = Math.min(best, dx * dx + dy * dy + dz * dz);
  }
  return inside ? h : Math.sqrt(best);
}
// Signed distance near the surface (up to 0.8 mm) of a closed triangle list, on a grid; inside comes from upright rays.
function solidOf(list) {
  const C = 0.3, FAR = 0.8, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  list.forEach((e) => { for (let i = 0; i < e.tris.length; i++) { const a = i % 3; if (e.tris[i] < lo[a]) lo[a] = e.tris[i]; if (e.tris[i] > hi[a]) hi[a] = e.tris[i]; } });
  for (let a = 0; a < 3; a++) { lo[a] -= 1.013; hi[a] += 1; }
  const n = [0, 1, 2].map((a) => Math.ceil((hi[a] - lo[a]) / C) + 1), D = new Float32Array(n[0] * n[1] * n[2]).fill(FAR), hits = new Map(), at = (i, j, k) => i + n[0] * (j + n[1] * k);
  list.forEach((e) => { const t = e.tris; for (let q = 0; q < t.length; q += 9) {
    const a = [t[q], t[q + 1], t[q + 2]], b = [t[q + 3], t[q + 4], t[q + 5]], c = [t[q + 6], t[q + 7], t[q + 8]];
    const w = [(b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])], l = Math.hypot(...w);
    if (l < 1e-9) continue;
    const g0 = [0, 1, 2].map((x) => Math.max(0, Math.ceil((Math.min(a[x], b[x], c[x]) - FAR - lo[x]) / C))), g1 = [0, 1, 2].map((x) => Math.min(n[x] - 1, Math.floor((Math.max(a[x], b[x], c[x]) + FAR - lo[x]) / C)));
    for (let k = g0[2]; k <= g1[2]; k++) for (let j = g0[1]; j <= g1[1]; j++) for (let i = g0[0]; i <= g1[0]; i++) {
      const x = lo[0] + i * C, y = lo[1] + j * C, z = lo[2] + k * C, o = at(i, j, k), h = Math.abs((x - a[0]) * w[0] + (y - a[1]) * w[1] + (z - a[2]) * w[2]) / l;
      if (h < D[o]) D[o] = Math.min(D[o], toTriangle(x, y, z, a, b, c, w, h));
    }
    if (w[1]) { // rays going up through the grid columns
      for (let k = Math.max(0, Math.ceil((Math.min(a[2], b[2], c[2]) - lo[2]) / C)); k <= Math.floor((Math.max(a[2], b[2], c[2]) - lo[2]) / C); k++) for (let i = Math.max(0, Math.ceil((Math.min(a[0], b[0], c[0]) - lo[0]) / C)); i <= Math.floor((Math.max(a[0], b[0], c[0]) - lo[0]) / C); i++) {
        const x = lo[0] + i * C, z = lo[2] + k * C, u = [[a, b], [b, c], [c, a]].map(([o, r]) => (r[0] - o[0]) * (z - o[2]) - (r[2] - o[2]) * (x - o[0]));
        if (!(u.every((v) => v > 0) || u.every((v) => v < 0))) continue;
        const y = a[1] - ((x - a[0]) * w[0] + (z - a[2]) * w[2]) / w[1], key = i + n[0] * k;
        if (!hits.has(key)) hits.set(key, []);
        hits.get(key).push([y, w[1] < 0 ? 1 : -1]);
      }
    }
  } });
  hits.forEach((l, key) => { l.sort((a, b) => a[0] - b[0]); const i = key % n[0], k = (key - i) / n[0]; let wind = 0, h = 0; for (let j = 0; j < n[1]; j++) { while (h < l.length && l[h][0] <= lo[1] + j * C) wind += l[h++][1]; if (wind > 0) D[at(i, j, k)] *= -1; } });
  return (x, y, z) => {
    const a = (x - lo[0]) / C, b = (y - lo[1]) / C, c = (z - lo[2]) / C, i = Math.floor(a), j = Math.floor(b), k = Math.floor(c);
    if (i < 0 || j < 0 || k < 0 || i > n[0] - 2 || j > n[1] - 2 || k > n[2] - 2) return 9;
    const u = a - i, v = b - j, w = c - k, f = (q) => (D[q] * (1 - u) + D[q + 1] * u) * (1 - v) + (D[q + n[0]] * (1 - u) + D[q + n[0] + 1] * u) * v, o = at(i, j, k);
    return f(o) * (1 - w) + f(o + n[0] * n[1]) * w;
  };
}

function turn([x, y, z], t) { const c = Math.cos(t), s = Math.sin(t), k = 1 - c; return [[c + x * x * k, x * y * k - z * s, x * z * k + y * s], [y * x * k + z * s, c + y * y * k, y * z * k - x * s], [z * x * k - y * s, z * y * k + x * s, c + z * z * k]]; }
// Smallest distance between A and B with B turned by m about c and moved by d; stops as soon as it is below `stop`.
function depth(A, B, pa, pb, c, m, d, stop) {
  let w = 9;
  const back = m && [0, 1, 2].map((i) => [0, 1, 2].map((k) => m[k][i]));
  const cx = c[0], cy = c[1], cz = c[2], [dx, dy, dz] = d;
  for (const v of pb) {
    let x = v[0] - cx, y = v[1] - cy, z = v[2] - cz;
    if (m) { const a = m[0][0] * x + m[0][1] * y + m[0][2] * z, b = m[1][0] * x + m[1][1] * y + m[1][2] * z; z = m[2][0] * x + m[2][1] * y + m[2][2] * z; x = a; y = b; }
    const s = A.dist(x + cx + dx, y + cy + dy, z + cz + dz); if (s < w && (w = s) < stop) return w;
  }
  for (const v of pa) {
    let x = v[0] - cx - dx, y = v[1] - cy - dy, z = v[2] - cz - dz;
    if (m) { const a = back[0][0] * x + back[0][1] * y + back[0][2] * z, b = back[1][0] * x + back[1][1] * y + back[1][2] * z; z = back[2][0] * x + back[2][1] * y + back[2][2] * z; x = a; y = b; }
    const s = B.dist(x + cx, y + cy, z + cz); if (s < w && (w = s) < stop) return w;
  }
  return w;
}
const DIRS = [];
for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) if (x || y || z) { const l = Math.hypot(x, y, z); DIRS.push([x / l, y / l, z / l]); }
const reach = Math.min(clear + 0.5, 0.75), HOLD = 0.3, still = [0, 0, 0]; // mm of plastic that must be in the way
let bad = 0, count = 0;
const loose = [], group = {}, root = (q) => (group[q] === undefined || group[q] === q ? q : root(group[q])), tie = (a, b) => { group[root(a)] = root(b); };
for (let i = 0; i < pieces.length; i++) for (let j = i + 1; j < pieces.length; j++) {
  const A = pieces[i], B = pieces[j], label = A.id + ' / ' + B.id;
  if (only && !label.includes(only)) continue;
  if ([0, 1, 2].some((a) => A.lo[a] > B.hi[a] + 1.5 || B.lo[a] > A.hi[a] + 1.5)) continue;
  const near = B.pts.filter((v) => A.dist(...v) < reach).concat(A.pts.filter((v) => B.dist(...v) < reach));
  if (near.length < 30) continue; // only passing by
  // the joint is where one piece sits deepest inside the other's outline: take the middle of the close points
  const c = [0, 1, 2].map((a) => near.reduce((s, v) => s + v[a], 0) / near.length), local = (v) => Math.hypot(v[0] - c[0], v[1] - c[1], v[2] - c[2]) < 32;
  const pa = A.pts.filter(local), pb = B.pts.filter(local), rest = depth(A, B, pa, pb, c, null, still, -9);
  if (rest < 0.12) { console.log(`${rest < -0.05 ? 'FUSED' : 'touch'} ${label}: ${rest.toFixed(2)} mm at rest (clicked together after printing, or fused)`); tie(A.id, B.id); if (rest < 0.05 && !/^(head|leg|foot|wing)/.test(B.id + A.id)) bad++; continue; }
  const way = Math.atan2(B.lo[0] + B.hi[0] - A.lo[0] - A.hi[0], B.lo[2] + B.hi[2] - A.lo[2] - A.hi[2]), along = [Math.sin(way), 0, Math.cos(way)], over = [along[2], 0, -along[0]];
  const range = (ax) => { let t = 0; while (t < 60 && depth(A, B, pa, pb, c, turn(ax, (t + 3) * Math.PI / 180), still, -0.15) > -0.15) t += 3; return t; };
  const both = (ax) => range(ax) + range(ax.map((v) => -v)), yaw = both([0, 1, 0]), pitch = both(over), roll = both(along);
  let out = null, grip = 9; // grip: plastic in the way in the weakest direction
  for (const d of DIRS.map(([q, y, t]) => [over[0] * q + along[0] * t, y, over[2] * q + along[2] * t])) { // sideways, up and along the line between the two pieces, whichever way they lie
    let w = 9; for (let s = 0.5; s <= 14 && w > -0.8; s += 0.5) w = Math.min(w, depth(A, B, pa, pb, c, null, d.map((v) => v * s), -0.8)); if (-w < grip) { grip = -w; out = d; } }
  const free = Math.max(yaw, pitch, roll);
  count++;
  if (grip >= HOLD) tie(A.id, B.id); else loose.push([A.id, B.id]);
  if (free < 12) bad++;
  console.log(`${grip < HOLD ? 'LOOSE' : free < 12 ? 'STIFF' : 'ok   '} ${label}: gap ${rest.toFixed(2)} mm, swings ${yaw}° sideways, ${pitch}° up and down, ${roll}° twist; held by ${grip >= 0.8 ? '0.8 mm or more' : Math.max(grip, 0).toFixed(2) + ' mm'} (weakest towards x ${out[0].toFixed(1)} y ${out[1].toFixed(1)} z ${out[2].toFixed(1)})`);
}
const apart = loose.filter(([a, b]) => root(a) !== root(b)); // two loose neighbours are fine when something else holds both
bad += apart.length;
if (apart.length) console.log('COMES APART: ' + apart.map((q) => q.join(' from ')).join(', '));
console.log(bad ? `RESULT: ${bad} joint(s) need fixing.` : `RESULT: all ${count} joints move and hold.`);
process.exit(bad ? 1 : 0);
