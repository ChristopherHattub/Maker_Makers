#!/usr/bin/env node
// Runs the shared print check on every Bird House part on its own: wall parts on a slab of wall, the others on the bed.
// Usage: node tools/bird-house/check-parts.mjs [id,id]
import { readFileSync } from 'node:fs';
const root = new URL('../../', import.meta.url), win = {};
new Function('window', readFileSync(new URL('programs/shared/parts-bird-house.js', root), 'utf8'))(win);
new Function('window', readFileSync(new URL('programs/shared/print-check.js', root), 'utf8'))(win);
const only = process.argv[2] ? process.argv[2].split(',') : null, Q = win.MM_BIRD_PARTS.q;
const arr = (s, A) => { const b = Buffer.from(s, 'base64'); return new A(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
function box(a, b) {
  const v = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]].map((q) => q.map((t, k) => (t ? b[k] : a[k])));
  return [[0, 2, 1], [0, 3, 2], [4, 5, 6], [4, 6, 7], [0, 1, 5], [0, 5, 4], [1, 2, 6], [1, 6, 5], [2, 3, 7], [2, 7, 6], [3, 0, 4], [3, 4, 7]].flatMap((t) => t.flatMap((i) => v[i]));
}
let bad = 0;
for (const p of win.MM_BIRD_PARTS.parts) {
  if (only && !only.includes(p.id)) continue;
  const wall = p.on.includes('wall'), entries = p.g.map((g) => {
    const v = arr(g.v, Int16Array), i = arr(g.i, Uint16Array), out = new Float32Array(i.length * 3);
    for (let t = 0; t < i.length; t++) for (let k = 0; k < 3; k++) out[t * 3 + k] = v[i[t] * 3 + k] / Q + (wall && k === 1 ? 40 : 0);
    return { name: p.id, positions: out };
  });
  if (wall) entries.push({ name: 'wall', positions: new Float32Array(box([p.lo[0] - 3, 0, -3], [p.hi[0] + 3, 80, 0])) });
  const r = win.MM_PRINT_CHECK.check(entries, {});
  if (!r.issues.length) { if (only) console.log(p.id, 'ok'); continue; }
  bad++;
  console.log(p.id + ': ' + r.issues.map((i) => i.severity + ' ' + i.kind + ' ' + Math.round(i.area || 0)).join(', '));
  r.spots.sort((a, b) => b.area - a.area).slice(0, 4).forEach((s) => console.log('    x ' + s.x.toFixed(1) + ' y ' + (s.y - (wall ? 40 : 0)).toFixed(1) + ' z ' + s.z.toFixed(1) + '  ' + s.area.toFixed(1) + ' mm2'));
}
console.log(bad ? bad + ' parts with notes' : 'all parts print without supports');
