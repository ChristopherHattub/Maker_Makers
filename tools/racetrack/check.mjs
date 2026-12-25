// Checks every printed part, for every road width and the extremes of the track options, the way it lies on the bed:
// watertight, and clean in the shared print check. (check-mesh.mjs only sees the default 2-lane parts.)
// Run: node tools/racetrack/check.mjs [lanes ...]
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const root = join(dirname(fileURLToPath(import.meta.url)), '../..'), LANES = process.argv.slice(2).map(Number), file = (n) => readFileSync(join(root, 'programs/shared', n), 'utf8');
const code = readFileSync(join(root, 'programs/racetrack-builder.html'), 'utf8').match(/<script>\s*([\s\S]*?)<\/script>\s*<script src="shared\/export-utils/)[1];
const win = {}, OPTIONS = [[1, 1, 1], [0, 0, 0], [2, 2, 2]]; // rails, legs, fit
new Function('window', 'document', [1, 3, 4].map((n) => file(`models-racetrack-${n}.js`)).concat(file('models-racetrack.js'), code).join('\n'))(win, {});
new Function('window', file('print-check.js'))(win);
const A = win.MM_GENERATOR.testApi;
let bad = 0, n = 0;
for (const lanes of LANES.length ? LANES : [1, 2, 3, 4]) {
  A.useKit(lanes);
  for (const [rails, legs, fit] of OPTIONS) { // (props look the same with every option)
    A.setOptions({ rails, legs, fit });
    for (const [kind, id] of Object.keys(A.PARTS()).map((k) => ['part', k]).concat(rails === 1 ? Object.keys(A.PROPS).map((k) => ['prop', k]) : [])) {
      const M = A.layOut(kind, id), edges = new Map(), ids = new Map(), out = [];
      const vid = (p, i) => { const k = [0, 1, 2].map((a) => Math.round(p[i + a] * 1000)).join(); if (!ids.has(k)) ids.set(k, ids.size); return ids.get(k); };
      const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
      for (const { positions: p } of M) for (let i = 0; i < p.length; i += 9) {
        const v = [vid(p, i), vid(p, i + 3), vid(p, i + 6)];
        for (let k = 0; k < 9; k++) { lo[k % 3] = Math.min(lo[k % 3], p[i + k]); hi[k % 3] = Math.max(hi[k % 3], p[i + k]); }
        if (v[0] === v[1] || v[1] === v[2] || v[2] === v[0]) continue;
        for (let k = 0; k < 3; k++) { const a = v[k], b = v[(k + 1) % 3]; edges.set(a + '>' + b, (edges.get(a + '>' + b) || 0) + 1); }
      }
      let open = 0;
      edges.forEach((c, k) => { const [a, b] = k.split('>'); if (edges.get(b + '>' + a) !== c) open++; });
      if (open) out.push(open + ' open edges');
      if (hi[0] - lo[0] > 180.5 || hi[2] - lo[2] > 180.5) out.push(`needs a bed of ${Math.ceil(Math.max(hi[0] - lo[0], hi[2] - lo[2]))} mm`);
      const r = win.MM_PRINT_CHECK.check(M, A.checkOptions(id));
      r.issues.filter((q) => q.severity === 'error').forEach((q) => out.push(q.message));
      n++;
      if (out.length) { bad++; console.log(`lanes ${lanes} rails ${rails} legs ${legs} fit ${fit} ${id}: ${out.join('; ')}`); }
    }
  }
}
console.log(n + ' parts checked, ' + bad + ' with a note');
