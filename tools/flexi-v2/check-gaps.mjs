#!/usr/bin/env node
// Gap check for print-in-place articulated animals: the smallest distance between every two bones, with every layer they wear.
// tools/flexi/check-joints.mjs swings and pulls the bare bodies. This one finds what it cannot see: a scarf, saddle or raised trim
// that sits so close to the piece next to it that the two print as one.
// Distances are corner to triangle, both ways round, so they are exact to the mesh of the page's fine build.
// Usage: node tools/flexi-v2/check-gaps.mjs programs/<page>.html [preset label | --all] [--set key=value ...] [--min mm]
//   --all: every preset. --min: report pairs closer than this (0.28 by default, for the usual 0.4 mm clearance).
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const args = process.argv.slice(2), file = args.shift(), sets = {};
let preset = null, all = false, MIN = 0.28;
if (!file) { console.error('usage: check-gaps.mjs programs/<page>.html [preset label | --all] [--set key=value ...] [--min mm]'); process.exit(2); }
while (args.length) {
  const a = args.shift();
  if (a === '--set') { const [k, v] = args.shift().split('='); sets[k] = Number(v); } else if (a === '--min') MIN = Number(args.shift()); else if (a === '--all') all = true; else preset = a;
}
const src = readFileSync(file, 'utf8').match(/<script>\s*([\s\S]*?)<\/script>\s*<script src="shared\/export-utils/)[1];
const end = src.lastIndexOf('})();'), name = src.match(/\bbuild: (build[A-Z]\w*)/)[1], win = {};
vm.runInNewContext(src.slice(0, end) + `;window.__make = ${name};` + src.slice(end), { window: win, document: {}, console, Math });
const cfg = win.MM_GENERATOR, NEAR = 0.5, R3 = [0, 1, 2];
if (preset && !cfg.presets.some((q) => q.label === preset)) { console.error(`no preset "${preset}"`); process.exit(2); }

// Squared distance from a point to the triangle that starts at t[i].
function toTriangle(px, py, pz, t, i) {
  const ax = t[i], ay = t[i + 1], az = t[i + 2], bx = t[i + 3] - ax, by = t[i + 4] - ay, bz = t[i + 5] - az, cx = t[i + 6] - ax, cy = t[i + 7] - ay, cz = t[i + 8] - az, x = px - ax, y = py - ay, z = pz - az;
  const d1 = bx * x + by * y + bz * z, d2 = cx * x + cy * y + cz * z;
  const d3 = d1 - (bx * bx + by * by + bz * bz), d4 = d2 - (bx * cx + by * cy + bz * cz), d5 = d1 - (bx * cx + by * cy + bz * cz), d6 = d2 - (cx * cx + cy * cy + cz * cz);
  const va = d3 * d6 - d5 * d4, vb = d5 * d2 - d1 * d6, vc = d1 * d4 - d3 * d2;
  let u, v; // the nearest point is a + u * ab + v * ac
  if (d1 <= 0 && d2 <= 0) u = v = 0;
  else if (d3 >= 0 && d4 <= d3) { u = 1; v = 0; } else if (vc <= 0 && d1 >= 0 && d3 <= 0) { u = d1 / (d1 - d3); v = 0; } else if (d6 >= 0 && d5 <= d6) { u = 0; v = 1; } else if (vb <= 0 && d2 >= 0 && d6 <= 0) { u = 0; v = d2 / (d2 - d6); } else if (va <= 0 && d4 >= d3 && d5 >= d6) { v = (d4 - d3) / (d4 - d3 + d5 - d6); u = 1 - v; } else { const s = 1 / (va + vb + vc); u = vb * s; v = vc * s; }
  const ex = x - bx * u - cx * v, ey = y - by * u - cy * v, ez = z - bz * u - cz * v;
  return ex * ex + ey * ey + ez * ez;
}
// Triangles of one bone inside the box lo..hi, listed for every 1 mm cell they come near.
function cellsOf(list, lo, hi, n) {
  const cells = new Map();
  list.forEach((e, k) => {
    const t = e.tris;
    for (let q = 0; q < t.length; q += 9) {
      const a = R3.map((s) => Math.min(t[q + s], t[q + s + 3], t[q + s + 6]) - NEAR), b = R3.map((s) => Math.max(t[q + s], t[q + s + 3], t[q + s + 6]) + NEAR);
      if (R3.some((s) => b[s] < lo[s] || a[s] > hi[s])) continue;
      const f = R3.map((s) => Math.max(0, Math.floor(a[s] - lo[s]))), g = R3.map((s) => Math.min(n[s] - 1, Math.floor(b[s] - lo[s])));
      for (let z = f[2]; z <= g[2]; z++) for (let y = f[1]; y <= g[1]; y++) for (let x = f[0]; x <= g[0]; x++) {
        const c = x + n[0] * (y + n[1] * z);
        if (!cells.has(c)) cells.set(c, []);
        cells.get(c).push(k, q);
      }
    }
  });
  return cells;
}
// The closest two bones come to each other: { d, at, who }, or null when they stay more than NEAR apart.
function gapOf(A, B) {
  const lo = R3.map((a) => Math.max(A.lo[a], B.lo[a]) - 0.6), hi = R3.map((a) => Math.min(A.hi[a], B.hi[a]) + 0.6);
  if (R3.some((a) => lo[a] > hi[a])) return null;
  const n = R3.map((a) => Math.floor(hi[a] - lo[a]) + 1);
  let best = null;
  [[A, B], [B, A]].forEach(([from, to]) => {
    const cells = cellsOf(to.list, lo, hi, n);
    if (cells.size) from.list.forEach((e) => {
      const t = e.tris;
      for (let q = 0; q < t.length; q += 3) {
        const x = t[q], y = t[q + 1], z = t[q + 2];
        if (x < lo[0] || y < lo[1] || z < lo[2] || x > hi[0] || y > hi[1] || z > hi[2]) continue;
        const l = cells.get(Math.floor(x - lo[0]) + n[0] * (Math.floor(y - lo[1]) + n[1] * Math.floor(z - lo[2])));
        if (l) for (let s = 0; s < l.length; s += 2) {
          const d = toTriangle(x, y, z, to.list[l[s]].tris, l[s + 1]);
          if (!best || d < best.d) best = { d, at: [x, y, z], who: e.name + ' and ' + to.list[l[s]].name };
        }
      }
    });
  });
  return best && { ...best, d: Math.sqrt(best.d) };
}

let bad = 0;
const names = all ? cfg.presets.map((q) => q.label) : [preset];
names.forEach((label) => {
  const p = {}, bones = {};
  cfg.parameters.forEach((q) => { p[q.key] = q.value; });
  if (label) Object.assign(p, cfg.presets.find((q) => q.label === label).values);
  Object.assign(p, sets);
  const scale = p.size / 100 || 1; // the model is built at 100% and scaled at the end
  win.__make(p, false).rig.entries.forEach((e) => {
    const b = bones[e.bone] || (bones[e.bone] = { list: [], lo: [1e9, 1e9, 1e9], hi: [-1e9, -1e9, -1e9] });
    b.list.push(e);
    for (let i = 0; i < e.tris.length; i++) { const a = i % 3; b.lo[a] = Math.min(b.lo[a], e.tris[i]); b.hi[a] = Math.max(b.hi[a], e.tris[i]); }
  });
  const ids = Object.keys(bones), close = [];
  let least = 9, pair = '';
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
    const gap = gapOf(bones[ids[i]], bones[ids[j]]);
    if (!gap) continue;
    const d = gap.d * scale;
    if (d < least) { least = d; pair = ids[i] + ' / ' + ids[j]; }
    if (d < MIN) close.push(`      ${ids[i]} / ${ids[j]}: ${d.toFixed(2)} mm between ${gap.who}, near x ${gap.at[0].toFixed(0)} y ${gap.at[1].toFixed(0)} z ${gap.at[2].toFixed(0)}`);
  }
  if (close.length) bad++;
  console.log(`${close.length ? 'CLOSE' : 'ok   '} ${label || 'defaults'}: smallest gap ${least.toFixed(2)} mm (${pair})`);
  close.forEach((l) => console.log(l));
});
console.log(bad ? `RESULT: ${bad} of ${names.length} have pieces closer than ${MIN} mm.` : `RESULT: every gap is ${MIN} mm or more.`);
process.exit(bad ? 1 : 0);
