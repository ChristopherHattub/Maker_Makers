#!/usr/bin/env node
// Clicks the snap buttons into every charm, badge, letter and eye in simulation. Seated (0.03 mm of air under it), no point of the button may lie inside the other piece;
// pulled out by 0.9 mm its ridge must bite (that is the click). Usage: node tools/shoe-v2/fit.mjs [shoe-charm-maker|shoe-faceplate-maker]
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const root = new URL('../../', import.meta.url);
let bad = 0;
for (const name of process.argv[2] ? [process.argv[2]] : ['shoe-charm-maker', 'shoe-faceplate-maker']) {
  const html = readFileSync(new URL('programs/' + name + '.html', root), 'utf8'), win = {};
  vm.runInNewContext(html.match(/<script>\s*([\s\S]*?)<\/script>\s*<script src="shared\/export/)[1], { window: win, document: {}, console });
  const cfg = win.MM_GENERATOR, base = Object.fromEntries(cfg.parameters.map((p) => [p.key, p.value])), P = Object.fromEntries(cfg.parameters.map((p) => [p.key, p])), jobs = [], charm = name === 'shoe-charm-maker';
  const all = (key, more) => P[key].options.forEach((_, i) => jobs.push([key + '=' + i, { ...more, [key]: i }]));
  if (charm) { ['animal', 'treat', 'nature', 'fun'].forEach((k, g) => all(k, { group: g })); all('back', {}); for (const c of 'AIW8') jobs.push(['letter ' + c, { group: 4, word: c }]); } else { all('face', {}); all('eyes', {}); all('size', {}); }
  for (const q of [{ gap: 0.05 }, { gap: 0.4, snap: 0.5 }, { snap: 0.1 }, { hole: 8, shoe: 2 }, { hole: 13, shoe: 8 }].concat(charm ? [{ size: 23 }, { size: 38 }] : [{ size: 0, hole: 8 }])) jobs.push([JSON.stringify(q), q]);
  for (const [label, v] of jobs) {
    const made = cfg.build({ ...base, ...v, show: charm ? 1 : 0 }, {}), L = made.map((e) => ({ name: e.name, t: e.positions })), but = L.filter((e) => /^button( 1)?$/.test(e.name)), rest = L.filter((e) => !/^button/.test(e.name));
    // columns along the peg: every triangle near it, asked with a ray towards the viewer
    const pts = []; for (const e of but) for (let i = 0; i < e.t.length; i += 9) for (const [a, b, c] of [[1 / 3, 1 / 3, 1 / 3], [0.98, 0.01, 0.01], [0.01, 0.98, 0.01]]) pts.push([0, 1, 2].map((k) => e.t[i + k] * a + e.t[i + 3 + k] * b + e.t[i + 6 + k] * c));
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const q of pts) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], q[k]); hi[k] = Math.max(hi[k], q[k]); }
    for (let i = pts.length; i--;) if (pts[i][2] < hi[2] - 6) pts.splice(i, 1); // the peg and the shoulder; the disc is out of reach
    const near = rest.map((e) => { const o = []; for (let i = 0; i < e.t.length; i += 9) { const x = [e.t[i], e.t[i + 3], e.t[i + 6]], y = [e.t[i + 1], e.t[i + 4], e.t[i + 7]]; if (Math.min(...x) < hi[0] && Math.max(...x) > lo[0] && Math.min(...y) < hi[1] && Math.max(...y) > lo[1]) o.push(i); } return { ...e, o }; });
    const inside = (dz) => { let n = 0; for (const q of pts) { const x = q[0] + 0.00137, y = q[1] + 0.00071, z = q[2] + dz; if (near.some((e) => { let w = 0; for (const i of e.o) {
      const t = e.t, ax = t[i] - x, ay = t[i + 1] - y, bx = t[i + 3] - x, by = t[i + 4] - y, cx = t[i + 6] - x, cy = t[i + 7] - y, u = bx * cy - by * cx, v = cx * ay - cy * ax, s = ax * by - ay * bx;
      if (!((u > 0 && v > 0 && s > 0) || (u < 0 && v < 0 && s < 0))) continue; if ((u * t[i + 2] + v * t[i + 5] + s * t[i + 8]) / (u + v + s) > z + 0.005) w += u + v + s > 0 ? 1 : -1; } return w !== 0; })) n++; } return n; };
    const seated = inside(-0.03), pulled = inside(-0.9);
    if (seated || !pulled) { bad++; console.log(name, label, 'seated: ' + seated + ' points inside', 'pulled: ' + pulled); }
  }
  console.log(name + ': ' + jobs.length + ' variants');
}
console.log(bad ? bad + ' do not fit' : 'every button fits and clicks');
process.exitCode = bad ? 1 : 0;
