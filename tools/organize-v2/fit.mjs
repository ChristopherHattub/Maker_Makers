#!/usr/bin/env node
// Function test for the organizers: puts the real things in. For every look and a set of random settings it checks, with exact solids, that
//   - each example item (phone, remote, battery, roll, bowl, cable ...) sits in the print without cutting into it, and can leave along its path,
//   - pieces that come apart (L.parts) do not cut into each other, and hold where they should: L.hold = [[bone, other bone, [dx, dy, dz]]] must be blocked,
//   - the loaded organizer does not tip over at 8 degrees, and what else the generator lists in L.checks ([text, ok, value]).
// Usage: node tools/organize-v2/fit.mjs <name> [--random 40] [--only text] [--shard 1/4] [-v]     Needs: npm install --no-save manifold-3d@3
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';

const root = new URL('../../', import.meta.url), args = process.argv.slice(2), name = args[0], opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : args[i + 1]; };
const [shard, shards] = opt('shard', '1/1').split('/').map(Number), only = opt('only', ''), verbose = args.includes('-v');
const Module = (await import(process.env.MANIFOLD || createRequire(import.meta.url).resolve('manifold-3d'))).default, wasm = await Module(); wasm.setup();
const { Manifold, Mesh } = wasm;
const html = readFileSync(new URL('programs/' + name + '.html', root), 'utf8'), script = html.match(/<script>\s*([\s\S]*?)<\/script>\s*<script src="shared\/export/)[1], win = {};
vm.runInNewContext(script, { window: win, document: {}, console });
const cfg = win.MM_GENERATOR, base = { ...cfg.presets[0].values };

function weld(t) { // plain triangles to an indexed mesh, corners equal to 0.001 mm
  const ids = new Map(), vert = [], tri = [];
  for (let i = 0; i < t.length; i += 9) {
    const v = [0, 3, 6].map((k) => { const q = [t[i + k], t[i + k + 1], t[i + k + 2]].map((x) => Math.round(x * 1000)), key = q.join(); let n = ids.get(key); if (n === undefined) { ids.set(key, n = ids.size); vert.push(q[0] / 1000, q[1] / 1000, q[2] / 1000); } return n; });
    if (v[0] !== v[1] && v[1] !== v[2] && v[0] !== v[2]) tri.push(...v);
  }
  return new Mesh({ numProp: 3, vertProperties: Float32Array.from(vert), triVerts: Uint32Array.from(tri) });
}
function solid(t) {
  const m = weld(t);
  try { return Manifold.ofMesh(m); } catch (e) { // say where: edges that do not have exactly one partner
    const E = new Map(), T = m.triVerts, at = (i) => [0, 1, 2].map((q) => m.vertProperties[i * 3 + q].toFixed(2)).join(' '), wrong = [];
    for (let i = 0; i < T.length; i++) { const a = T[i], b = T[i - i % 3 + (i + 1) % 3], k = a + '_' + b; E.set(k, (E.get(k) || 0) + 1); }
    for (const [k, q] of E) { const [a, b] = k.split('_'); if ((E.get(b + '_' + a) || 0) !== q) wrong.push(at(+a) + ' > ' + at(+b)); }
    throw new Error(e.message + ' (' + wrong.length + ' open edges) ' + wrong.slice(0, 3).join(' | '));
  }
}
function centre(m) { const M = m.getMesh(), v = M.vertProperties, k = M.numProp; let V = 0, c = [0, 0, 0]; for (let i = 0; i < M.triVerts.length; i += 3) { const p = [0, 1, 2].map((q) => { const a = M.triVerts[i + q] * k; return [v[a], v[a + 1], v[a + 2]]; }), d = (p[0][0] * (p[1][1] * p[2][2] - p[1][2] * p[2][1]) - p[0][1] * (p[1][0] * p[2][2] - p[1][2] * p[2][0]) + p[0][2] * (p[1][0] * p[2][1] - p[1][1] * p[2][0])) / 6; V += d; for (let q = 0; q < 3; q++) c[q] += d * (p[0][q] + p[1][q] + p[2][q]) / 4; } return { V, c: c.map((x) => x / V) }; }
function hull(P) { P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const half = (l) => { const h = []; for (const p of l) { while (h.length > 1 && (h[h.length - 1][0] - h[h.length - 2][0]) * (p[1] - h[h.length - 2][1]) - (h[h.length - 1][1] - h[h.length - 2][1]) * (p[0] - h[h.length - 2][0]) <= 0) h.pop(); h.push(p); } h.pop(); return h; }; return half(P).concat(half(P.reverse())); }

const jobs = cfg.presets.map((p) => [p.label, p.values]);
let seed = 7; const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
for (let i = 0; i < +opt('random', 40); i++) { const v = {}; for (const p of cfg.parameters) if (!/^(c[A-Z]|t\d)/.test(p.key)) v[p.key] = Math.min(p.max, p.min + Math.round(rnd() * (p.max - p.min) / p.step) * p.step); jobs.push(['random ' + i, v]); }
let bad = 0, n = 0, items = 0, tip = 90;
for (const [label, v] of jobs.filter((j, i) => (!only || j[0].includes(only)) && i % shards === shard - 1)) {
  const p = { ...base, ...v }, L = win.MM_THINGS(p, true), M = cfg.build(p, {}), msg = [];
  let print, parts = [];
  try { parts = win.MM_PIECES(p).map((e) => { try { return solid(e.tris); } catch (x) { throw new Error((e.name || e.part || '?') + ' ' + x.message); } }); print = Manifold.union(parts); } catch (e) { msg.push('not a solid: ' + e.message); }
  if (print) {
    if (print.status() !== 'NoError') msg.push('solid: ' + print.status());
    if (win.MM_THINGS && L.parts) {
      const by = {}; win.MM_PIECES(p).forEach((e, i) => (by[e.bone] = by[e.bone] || []).push(parts[i])); const S = Object.fromEntries(Object.entries(by).map(([k, l]) => [k, Manifold.union(l)])), K = Object.keys(S);
      K.forEach((a, i) => K.slice(i + 1).forEach((b) => { const q = S[a].intersect(S[b]); if (q.volume() > 1.5) { const x = q.boundingBox(); msg.push(a + ' cuts into ' + b + ' by ' + q.volume().toFixed(1) + ' mm3 at ' + [0, 1, 2].map((c) => x.min[c].toFixed(1) + '..' + x.max[c].toFixed(1)).join(' ')); } }));
      for (const [a, b, d] of L.hold || []) { const q = S[a].translate([...d]).intersect(S[b]).volume(); if (q < 15) msg.push(a + ' comes out of ' + b + ' (' + q.toFixed(1) + ' mm3 in the way)'); }
    }
    const load = [{ w: Math.abs(print.volume()) * 1.24e-3 * 0.45, c: centre(print).c }];
    for (const m of L.mass || []) load.push({ w: m.w, c: m.c });
    for (const t of L.things || []) {
      if (t.deco) continue;
      items++;
      const s = solid(t.tris), allow = (t.press || 0) * (t.touch || 40) + (t.slim ? 1 : 0.6), cut = (d) => print.intersect(d ? s.translate([...d]) : s).volume(), v0 = cut();
      if (v0 > allow) { const b = print.intersect(s).boundingBox(); msg.push(t.name + ' cuts in ' + v0.toFixed(1) + ' mm3 at ' + [0, 1, 2].map((q) => b.min[q].toFixed(1) + '..' + b.max[q].toFixed(1)).join(' ')); }
      const way = t.slim ? solid(t.slim) : s, cutWay = (d) => print.intersect(way.translate(d)).volume(); // slim: what has to pass the mouth of a snap slot
      if (t.out && !t.press) { // out: one step, or a list of steps
        let from = [0, 0, 0], stuck = false;
        for (const leg of typeof t.out[0] === 'number' ? [t.out] : t.out) {
          for (let k = 1; k <= 8 && !stuck; k++) { const q = cutWay([0, 1, 2].map((c) => from[c] + leg[c] * k / 8)); if (q > allow) { stuck = true; msg.push(t.name + ' catches on the way out, ' + q.toFixed(1) + ' mm3 at ' + [0, 1, 2].map((c) => (from[c] + leg[c] * k / 8).toFixed(0))); } }
          from = from.map((x, c) => x + leg[c]);
        }
      }
      const c = centre(s); load.push({ w: t.g || Math.abs(c.V) * 0.7e-3, c: c.c });
    }
    if (!L.fixed) { // tipping: the angle at which the centre of mass passes the nearest edge of the footprint
      const W = load.reduce((a, b) => a + b.w, 0), c = [0, 1, 2].map((k) => load.reduce((a, b) => a + b.w * b.c[k], 0) / W), foot = [], y0 = print.boundingBox().min[1], m = print.getMesh();
      for (let i = 0; i < m.vertProperties.length; i += m.numProp) if (m.vertProperties[i + 1] < y0 + 0.7) foot.push([m.vertProperties[i], m.vertProperties[i + 2]]);
      const H = hull(foot); let d = Infinity;
      H.forEach((a, i) => { const b = H[(i + 1) % H.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); d = Math.min(d, ((b[0] - a[0]) * (c[2] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / l); });
      const ang = Math.atan2(d, c[1] - y0) * 180 / Math.PI; tip = Math.min(tip, ang);
      if (ang < 8) msg.push('tips over at ' + ang.toFixed(1) + ' degrees');
      if (verbose) console.log(label, 'tips at', ang.toFixed(0), 'deg,', (W).toFixed(0), 'g loaded');
    }
  }
  for (const c of L.checks || []) { if (!c[1]) msg.push('CHECK ' + c[0] + ': ' + c[2]); else if (verbose) console.log('  ok', c[0], c[2]); }
  n++; if (msg.length) { bad++; console.log(label + ': ' + msg.join('; ') + (label.startsWith('random') ? ' ' + JSON.stringify(v) : '')); }
}
console.log(name + ': ' + bad + ' of ' + n + ' set-ups with problems, ' + items + ' items tried' + (tip < 90 ? ', least stable tips at ' + tip.toFixed(0) + ' degrees' : ''));
process.exit(bad ? 1 : 0);
