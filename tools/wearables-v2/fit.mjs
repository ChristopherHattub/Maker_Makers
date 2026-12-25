#!/usr/bin/env node
// Sunglasses hinge test: swings an arm round its hinge line and measures how close it comes to the front.
// Usage: node tools/wearables-v2/fit.mjs      Prints the smallest gap from open to folded and how far the arm opens too far.
import { load } from './load.mjs';

const { G, build } = load('sunglasses-maker'), TAU = Math.PI * 2;
const opts = Object.fromEntries(G.parameters.map((p) => [p.key, p]));
const sets = [{}];
for (let i = 0; i < opts.lens.options.length; i++) sets.push({ lens: i });
for (let i = 0; i < opts.arm.options.length; i++) sets.push({ arm: i });
for (const k of ['depth', 'armW', 'armH', 'clearance', 'rim', 'lensW', 'lensH', 'bridge']) sets.push({ [k]: opts[k].min }, { [k]: opts[k].max });
sets.push({ depth: 6, clearance: 0.2, armW: 3.6 }, { depth: 3.6, clearance: 0.5, armW: 2.2 });
let bad = 0;
for (const v of sets) {
  build(v);
  const e = G.parts().find((q) => q.name === 'arms'), g = e.g, t = e.positions, pts = [];
  for (let i = 0; i < t.length; i += 9) { // points all over the skin near the hinge (left arm, v = -z)
    if (Math.min(t[i], t[i + 3], t[i + 6]) > 40) continue;
    const L = Math.max(Math.hypot(t[i] - t[i + 3], t[i + 1] - t[i + 4], t[i + 2] - t[i + 5]), Math.hypot(t[i] - t[i + 6], t[i + 1] - t[i + 7], t[i + 2] - t[i + 8]), Math.hypot(t[i + 6] - t[i + 3], t[i + 7] - t[i + 4], t[i + 8] - t[i + 5])), n = Math.max(1, Math.ceil(L / 0.35));
    for (let a = 0; a <= n; a++) for (let b = 0; a + b <= n; b++) pts.push([0, 1, 2].map((k) => (t[i + k] * a + t[i + 3 + k] * b + t[i + 6 + k] * (n - a - b)) / n));
  }
  const gapAt = (deg) => {
    const c = Math.cos(deg * TAU / 360), s = Math.sin(deg * TAU / 360);
    let m = 1e9;
    for (const [u, h, z] of pts) {
      const ox = g.w + g.off - h, x = g.hx + ox * c - u * s, d = -u * c - ox * s; // d: away from the middle of the front, toward its face
      const flat = Math.abs(d) - g.T / 2;
      if (flat >= m) continue;
      const f = g.frame(-x, g.hy - z);
      m = Math.min(m, flat > 0 && f > 0 ? Math.hypot(flat, f) : Math.max(flat, f));
    }
    return m;
  };
  let low = 1e9, at = 0, stop = 0;
  for (let d = 0; d <= 90; d += 5) { const q = gapAt(d); if (q < low) { low = q; at = d; } }
  while (stop < 40 && gapAt(-stop) > 0) stop++;
  const ok = low > 0.1 && stop >= 2 && stop <= 14;
  if (!ok) bad++;
  console.log((ok ? 'ok   ' : 'BAD  ') + JSON.stringify(v) + '  smallest gap ' + low.toFixed(2) + ' mm at ' + at + ' deg, stops after opening ' + stop + ' deg too far, inner width ' + (2 * (g.hx + g.off)).toFixed(0) + ' mm');
}
console.log(bad ? bad + ' problems' : 'every hinge swings free');
process.exit(bad ? 1 : 0);
