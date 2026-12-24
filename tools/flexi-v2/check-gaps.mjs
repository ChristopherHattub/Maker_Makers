#!/usr/bin/env node
// Joint check for the dress-up flexi animals that follow the cat's layout (chest, waist, rump, four limbs on axles, a linked tail, a click-on head).
// Builds the animal at 100% size with the page's own code, then
//   1. GAPS: the smallest distance between every two bones that meet (print-in-place pieces must stay apart by about the joint clearance, or they fuse);
//   2. MOTION: turns each joint step by step and reports how far it goes before the moving side touches the rest (a joint with a small range is stiff).
// Distances are point to triangle, both ways round, so they are exact to the mesh (0.4 to 0.8 mm cells), not to the idea of the shape.
// Usage: node tools/flexi-v2/check-gaps.mjs programs/flexi-baby-monkey.html [preset label | --all] [--quiet]
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const argv = process.argv.slice(2), file = argv.find((a) => !a.startsWith('--')), rest = argv.filter((a) => a !== file && !a.startsWith('--'));
const ALL = argv.includes('--all'), QUIET = argv.includes('--quiet');
if (!file) { console.error('usage: check-gaps.mjs programs/<page>.html [preset label | --all] [--quiet]'); process.exit(2); }
let html = readFileSync(file, 'utf8');
const m = html.match(/<script>\s*([\s\S]*?)<\/script>\s*<script src="shared\/export-utils\.js">/);
let src = m[1];
const builder = src.match(/function (build\w+)\(p, draft\)/)[1];
src = src.replace('window.MM_GENERATOR = {', `window.__flexi = { build: ${builder}, layout: typeof layout === 'function' ? layout : null };\n      window.MM_GENERATOR = {`);
const win = {};
vm.runInNewContext(src, { window: win, document: {}, console, Math });
const cfg = win.MM_GENERATOR, T = win.__flexi;

// ---- geometry helpers ----
function ptTri(px, py, pz, a, i) { // squared distance from a point to triangle i of the flat array a
  const ax = a[i], ay = a[i + 1], az = a[i + 2], bx = a[i + 3] - ax, by = a[i + 4] - ay, bz = a[i + 5] - az, cx = a[i + 6] - ax, cy = a[i + 7] - ay, cz = a[i + 8] - az;
  const dx = px - ax, dy = py - ay, dz = pz - az;
  const d1 = bx * dx + by * dy + bz * dz, d2 = cx * dx + cy * dy + cz * dz;
  let u, v;
  if (d1 <= 0 && d2 <= 0) { u = 0; v = 0; } else {
    const ex = px - a[i + 3], ey = py - a[i + 4], ez = pz - a[i + 5], d3 = bx * ex + by * ey + bz * ez, d4 = cx * ex + cy * ey + cz * ez;
    if (d3 >= 0 && d4 <= d3) { u = 1; v = 0; } else {
      const vc = d1 * d4 - d3 * d2;
      if (vc <= 0 && d1 >= 0 && d3 <= 0) { u = d1 / (d1 - d3); v = 0; } else {
        const fx = px - a[i + 6], fy = py - a[i + 7], fz = pz - a[i + 8], d5 = bx * fx + by * fy + bz * fz, d6 = cx * fx + cy * fy + cz * fz;
        if (d6 >= 0 && d5 <= d6) { u = 0; v = 1; } else {
          const vb = d5 * d2 - d1 * d6;
          if (vb <= 0 && d2 >= 0 && d6 <= 0) { u = 0; v = d2 / (d2 - d6); } else {
            const va = d3 * d6 - d5 * d4;
            if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / ((d4 - d3) + (d5 - d6)); u = 1 - w; v = w; } else {
              const den = 1 / (va + vb + vc); u = vb * den; v = vc * den;
            }
          }
        }
      }
    }
  }
  const qx = ax + bx * u + cx * v - px, qy = ay + by * u + cy * v - py, qz = az + bz * u + cz * v - pz;
  return qx * qx + qy * qy + qz * qz;
}
const CELL = 3;
function gridOf(list) { // triangles of several arrays in a hash grid
  const map = new Map(), tris = [];
  list.forEach((a) => {
    for (let i = 0; i < a.length; i += 9) {
      const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
      for (let k = 0; k < 9; k++) { const c = k % 3, v = a[i + k]; if (v < lo[c]) lo[c] = v; if (v > hi[c]) hi[c] = v; }
      const id = tris.length; tris.push([a, i]);
      for (let x = Math.floor(lo[0] / CELL); x <= Math.floor(hi[0] / CELL); x++) for (let y = Math.floor(lo[1] / CELL); y <= Math.floor(hi[1] / CELL); y++) for (let z = Math.floor(lo[2] / CELL); z <= Math.floor(hi[2] / CELL); z++) {
        const key = x * 73856093 ^ y * 19349663 ^ z * 83492791; let l = map.get(key); if (!l) map.set(key, l = []); l.push(id);
      }
    }
  });
  return { map, tris };
}
function nearest(G, x, y, z, reach) { // smallest distance from a point to the grid's triangles, looking out to `reach`
  let best = reach * reach;
  const r = Math.ceil(reach / CELL), cx = Math.floor(x / CELL), cy = Math.floor(y / CELL), cz = Math.floor(z / CELL);
  for (let i = cx - r; i <= cx + r; i++) for (let j = cy - r; j <= cy + r; j++) for (let k = cz - r; k <= cz + r; k++) {
    const l = G.map.get(i * 73856093 ^ j * 19349663 ^ k * 83492791); if (!l) continue;
    for (let q = 0; q < l.length; q++) { const t = G.tris[l[q]], d = ptTri(x, y, z, t[0], t[1]); if (d < best) best = d; }
  }
  return Math.sqrt(best);
}
function verts(list, step) { const out = []; list.forEach((a) => { for (let i = 0; i < a.length; i += 9 * step) { out.push(a[i], a[i + 1], a[i + 2]); } }); return out; }
function minDist(listA, listB, reach, step) { // both ways round
  const GA = gridOf(listA), GB = gridOf(listB); let best = reach;
  const va = verts(listA, step), vb = verts(listB, step);
  for (let i = 0; i < va.length; i += 3) best = Math.min(best, nearest(GB, va[i], va[i + 1], va[i + 2], best));
  for (let i = 0; i < vb.length; i += 3) best = Math.min(best, nearest(GA, vb[i], vb[i + 1], vb[i + 2], best));
  return best;
}

// ---- the animal ----
function paramsFor(label) {
  const p = {}; cfg.parameters.forEach((q) => { p[q.key] = q.value; });
  if (label) { const pr = cfg.presets.find((q) => q.label === label); if (!pr) throw new Error('no preset ' + label); Object.assign(p, pr.values); }
  return p;
}
function rot(a, c, axis, th) { // a copy of triangle list a turned th radians about the line through c along axis (0 x, 1 y, 2 z)
  const out = new Float32Array(a.length), s = Math.sin(th), co = Math.cos(th), u = (axis + 1) % 3, v = (axis + 2) % 3;
  for (let i = 0; i < a.length; i += 3) {
    const pu = a[i + u] - c[u], pv = a[i + v] - c[v];
    out[i + axis] = a[i + axis]; out[i + u] = c[u] + pu * co - pv * s; out[i + v] = c[v] + pu * s + pv * co;
  }
  return out;
}
const bonesOf = (made) => { const by = {}; made.rig.entries.forEach((e) => { (by[e.bone] = by[e.bone] || []).push(e.tris); }); return by; };
const isLimb = (b) => /^leg/.test(b), isLink = (b) => /^link\d+$/.test(b);

function check(label) {
  const p = paramsFor(label), made = T.build(p, false), by = bonesOf(made), L = made.L, names = Object.keys(by), g = L.g;
  console.log(`\n=== ${label || 'defaults'}  (clearance ${g.toFixed(2)} mm) ===`);
  const bad = [], rows = [];
  // 1. gaps
  const boxes = {}; names.forEach((b) => { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; by[b].forEach((a) => { for (let i = 0; i < a.length; i++) { const c = i % 3; if (a[i] < lo[c]) lo[c] = a[i]; if (a[i] > hi[c]) hi[c] = a[i]; } }); boxes[b] = [lo, hi]; });
  for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) {
    const A = boxes[names[i]], B = boxes[names[j]]; let near = true;
    for (let c = 0; c < 3; c++) if (A[0][c] > B[1][c] + 2 || B[0][c] > A[1][c] + 2) near = false;
    if (!near) continue;
    const d = minDist(by[names[i]], by[names[j]], 2, 2);
    if (d < 2) rows.push([names[i], names[j], d]);
  }
  rows.sort((a, b) => a[2] - b[2]);
  const snapPair = (r) => (r[0] === 'head' && r[1] === 'chest') || (r[1] === 'head' && r[0] === 'chest');
  rows.forEach((r) => { const need = snapPair(r) ? 0.08 : 0.8 * g; if (r[2] < need) bad.push(r); });
  if (!QUIET) rows.slice(0, 14).forEach((r) => console.log(`  gap ${r[0]} / ${r[1]}: ${r[2].toFixed(2)} mm`));
  console.log(`  smallest gap between pieces that meet: ${rows.length ? rows[0][2].toFixed(2) : '-'} mm; ${bad.length} pair(s) closer than ${(0.8 * g).toFixed(2)} mm (the neck click-in may be 0.08)`);
  bad.forEach((r) => console.log(`  TOO CLOSE: ${r[0]} / ${r[1]} ${r[2].toFixed(2)} mm`));
  // 2. motion
  function sweep(name, mover, still, c, axis, lim, stepDeg) {
    const mv = mover.flatMap((b) => by[b] || []), st = still.flatMap((b) => by[b] || []);
    if (!mv.length || !st.length) return;
    const G = gridOf(st), res = {}, why = {}, stillNames = still.filter((b) => by[b]);
    [1, -1].forEach((sgn) => {
      let hit = lim;
      for (let d = stepDeg; d <= lim; d += stepDeg) {
        const turned = mv.map((a) => rot(a, c, axis, sgn * d * Math.PI / 180)), v = verts(turned, 3); let best = 9;
        let at = null;
        for (let i = 0; i < v.length; i += 3) { const q = nearest(G, v[i], v[i + 1], v[i + 2], Math.min(best, 0.06) + 0.001); if (q < best) best = q; if (best < 0.06) { at = [v[i], v[i + 1], v[i + 2]]; break; } }
        if (best < 0.06) {
          hit = d - stepDeg; if (process.env.WHERE) console.log('    contact at', at.map((q) => q.toFixed(1)).join(' '));
          why[sgn] = stillNames.filter((b) => { const GB = gridOf(by[b]); for (let i = 0; i < v.length; i += 3) if (nearest(GB, v[i], v[i + 1], v[i + 2], 0.07) < 0.06) return true; return false; }).join('+');
          break;
        }
      }
      res[sgn] = hit;
    });
    console.log(`  ${name}: turns ${res[-1]}° one way${why[-1] ? ' (stops at ' + why[-1] + ')' : ''}, ${res[1]}° the other${why[1] ? ' (stops at ' + why[1] + ')' : ''}${Math.min(res[1], res[-1]) < 8 ? '   <-- stiff' : ''}`);
    return res;
  }
  const all = names, minus = (l) => all.filter((b) => l.indexOf(b) < 0);
  // 3. pull-out: slide the moving side away along a direction; a locked joint touches within a few mm, a loose peg slides free
  function pull(name, mover, still, dir, lim) {
    const mv = mover.flatMap((b) => by[b] || []), st = still.flatMap((b) => by[b] || []);
    if (!mv.length || !st.length) return;
    const G = gridOf(st); let stop = null;
    for (let d = 0.5; d <= lim && stop === null; d += 0.5) {
      const v = verts(mv.map((a) => { const o = new Float32Array(a.length); for (let i = 0; i < a.length; i += 3) { o[i] = a[i] + dir[0] * d; o[i + 1] = a[i + 1] + dir[1] * d; o[i + 2] = a[i + 2] + dir[2] * d; } return o; }), 3);
      for (let i = 0; i < v.length; i += 3) if (nearest(G, v[i], v[i + 1], v[i + 2], 0.07) < 0.05) { stop = d; break; }
    }
    console.log(`  pull ${name}: ${stop === null ? 'SLIDES OUT (no stop within ' + lim + ' mm)' : 'locked, stops after ' + stop + ' mm'}`);
    if (stop === null) bad.push([name, 'pull', 0]);
  }
  names.filter((b) => /^leg[FH][LR]$/.test(b)).forEach((b) => pull(b + ' straight out sideways', [b], minus([b]), [/L$/.test(b) ? -1 : 1, 0, 0], 9));
  if (names.indexOf('head') >= 0) pull('head straight up', ['head'], minus(['head']), [0, 1, 0], 9);
  if (T.layout) for (let i = 0; i < L.links.length; i++) { const mover = []; for (let k = i; k < L.links.length; k++) mover.push('link' + k); const at = L.chain[i]; pull(`tail link ${i + 1} backwards`, mover, minus(mover), [Math.sin(at.turn), 0, Math.cos(at.turn)], 9); pull(`tail link ${i + 1} downwards`, mover, minus(mover), [0, -1, 0], 4); pull(`tail link ${i + 1} upwards`, mover, minus(mover), [0, 1, 0], 4); }
  const frontLimbs = names.filter((b) => /^leg[FH][LR]$/.test(b) && /F/.test(b[3]));
  const front = ['chest', 'head'].concat(frontLimbs);
  console.log('  motion (the moving side is turned until it touches the rest; "stiff" means under 8°):');
  [['legFL', -1, L.side[0], 0], ['legFR', 1, L.side[0], 0], ['legHL', -1, L.side[1], 1], ['legHR', 1, L.side[1], 1]].forEach((q) => {
    const c = [q[1] * q[2], 0, 0], hip = made.hip && made.hip[q[0]];
    sweep(q[0] + ' at its axle', [q[0]], minus([q[0]]), [0, T.axis[q[3]][0], T.axis[q[3]][1]], 0, 85, 5);
  });
  if (T.layout) {
    const nb = L.jNeck.c, j0 = L.joints[0].c, j1 = L.joints[1].c;
    [['neck, nod', 0], ['neck, turn', 1], ['neck, tilt', 2]].forEach((q) => sweep(q[0], ['head'], minus(['head']), nb, q[1], 60, 4));
    [['waist joint 1, wag', 1], ['waist joint 1, nod', 0], ['waist joint 1, roll', 2]].forEach((q) => sweep(q[0], front, minus(front), j0, q[1], 30, 1));
    const front2 = front.concat(['waist']);
    [['waist joint 2, wag', 1], ['waist joint 2, nod', 0], ['waist joint 2, roll', 2]].forEach((q) => sweep(q[0], front2, minus(front2).filter((b) => !/^leg[FH]/.test(b) || /H/.test(b[3])), j1, q[1], 30, 1));
    const n = L.links.length;
    for (let i = 0; i < n; i++) {
      const at = L.chain[i], c = [at.x, 0.7 * L.links[i].r, at.z], mover = []; for (let k = i; k < n; k++) mover.push('link' + k);
      const still = minus(mover); if (!still.length) continue;
      sweep(`tail joint ${i + 1}, sideways`, mover, still, c, 1, 70, 5);
    }
  }
  return bad.length;
}

T.axis = null;
const fails = [];
const labels = ALL ? [null].concat(cfg.presets.map((q) => q.label)) : [rest[0] || null];
// where each limb axle sits (y, z): the page's constants, read from the layout source
{ const sh = src.match(/SHOULDER = \[([\d.\-]+), ([\d.\-]+)\]/), hp = src.match(/HIP = \[([\d.\-]+), ([\d.\-]+)\]/); T.axis = [[+sh[1], +sh[2]], [+hp[1], +hp[2]]]; }
labels.forEach((l) => { if (check(l)) fails.push(l || 'defaults'); });
console.log(fails.length ? '\nRESULT: pieces too close in ' + fails.join(', ') : '\nRESULT: every pair of pieces that meets keeps its clearance.');
process.exit(fails.length ? 1 : 0);
