// Builds many trophies the way a person would and checks every one: closed surfaces, nothing floating, nothing unsupported.
// Run: node tools/trophy-maker/sweep.mjs [builds] [seed]
import { load } from './node.mjs';
const A = load(), N = +(process.argv[2] || 150);
let seed = +(process.argv[3] || 1), bad = 0;
const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }, any = (a) => a[Math.floor(rnd() * a.length)];
const of = (c) => A.PARTS.filter((p) => c.includes(p.cat)).map((p) => p.id);
function holes(P) { // edges that do not close, counted on corners welded at 0.001 mm
  const id = new Map(), e = new Map(), at = (i) => { const k = Math.round(P[i] * 1000) + ',' + Math.round(P[i + 1] * 1000) + ',' + Math.round(P[i + 2] * 1000); let n = id.get(k); if (n === undefined) { n = id.size; id.set(k, n); } return n; };
  let nan = 0;
  for (let i = 0; i < P.length; i += 9) {
    const v = [at(i), at(i + 3), at(i + 6)];
    if (!(P[i] + P[i + 1] + P[i + 2] < 1e9)) nan++;
    if (v[0] === v[1] || v[1] === v[2] || v[0] === v[2]) continue;
    for (let k = 0; k < 3; k++) { const a = v[k] * 4194304 + v[(k + 1) % 3]; e.set(a, (e.get(a) || 0) + 1); }
  }
  let open = 0;
  for (const [a, n] of e) { const b = a % 4194304; if ((e.get(b * 4194304 + (a - b) / 4194304) || 0) !== n) open++; }
  return open + nan;
}
function test(name) {
  const problems = [], L = A.items(), low = L[0] ? 0 : 0;
  A.build().forEach((m) => { const h = holes(m.positions); if (h) problems.push(m.name + ': ' + h + ' open edges'); });
  L.forEach((q) => {
    const p = A.PARTS.find((x) => x.id === q.id);
    if (p.cat === 'base' || q.wall) return;
    if (!q.on.length) problems.push(q.id + ' stands on nothing');
    q.on.forEach((u) => { const s = L.find((o) => o.u === u); if (!s) problems.push(q.id + ' stands on a missing piece'); else if (q.y > s.y + s.h) problems.push(q.id + ' floats ' + (q.y - s.y - s.h).toFixed(2) + ' mm over ' + s.id); });
    if (![q.x, q.y, q.z, q.w, q.h, q.d].every(Number.isFinite)) problems.push(q.id + ' has a broken size');
  });
  if (problems.length) { bad++; console.log('FAIL', name, problems.slice(0, 4).join('; '), JSON.stringify(L.map((q) => q.id))); }
  return low;
}
A.LOOKS.forEach((l) => { l.make(); test(l.label); const c = A.check(); if (c.length) { bad++; console.log('FAIL', l.label, c.map((x) => x.t).join('; ')); } });
let said = 0, tips = 0;
for (let n = 0; n < N; n++) {
  A.clear(); A.autoPlace(any(of(['base'])));
  const steps = 4 + Math.floor(rnd() * 9);
  for (let k = 0; k < steps; k++) {
    const r = rnd(), L = A.items();
    if (r < 0.7) { const x = A.autoPlace(any(of([any(['column', 'column', 'deck', 'deck', 'cup', 'top', 'figure', 'plate', 'badge'])]))); if (typeof x === 'string') said++; }
    else if (r < 0.9) { const q = any(L), f = 0.6 + rnd() * 1.1; A.size(q, any([{ w: q.w * f }, { h: q.h * f }, { w: q.w * f, h: q.h * f, d: q.d * f }])); A.settle(q.u); }
    else if (L.length > 2) A.remove(any(L.slice(1)).u);
  }
  tips += A.check().length ? 1 : 0;
  test('build ' + n);
}
console.log(`${A.LOOKS.length} ready-made and ${N} random builds: ${bad} with problems; ${tips} random builds got strength advice; ${said} pieces found no free spot`);
process.exit(bad ? 1 : 0);
