#!/usr/bin/env node
// Checks a Fidgets v2 generator over every look, option, slider end and some random mixes: watertight pieces, the print check, and moving
// parts that must not touch (window.MM_POSES of the page, see docs/fidgets-v2.md).
// Usage: node tools/fidgets-v2/check.mjs <name> [--random 20] [--shard 1/4] [--only text] [--no-fit] [-v] [key=value ...]
// Moving parts need manifold-3d: npm install --no-save manifold-3d@3
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const root = new URL('../../', import.meta.url), args = process.argv.slice(2), name = args[0];
const opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : args[i + 1]; };
const [shard, shards] = opt('shard', '1/1').split('/').map(Number), only = opt('only'), loud = args.includes('-v');
const script = readFileSync(new URL('programs/' + name + '.html', root), 'utf8').match(/<script>\s*([\s\S]*?)<\/script>\s*<script src="shared\/export/)[1];
const win = { FOLDS: 0 }, pc = {};
// every flat face is cut into triangles by ears(): their area must add up to the area of the face, or the face is folded
const spied = script.replace('function ears(outer, holes) {', 'function ears(o, h) { var r = ears0(o, h), a = 0, b = Math.abs(area2(o)), i; h.forEach(function (l) { b -= Math.abs(area2(l)); }); for (i = 0; i < r.tris.length; i += 3) a += Math.abs(area2([r.pts[r.tris[i]], r.pts[r.tris[i + 1]], r.pts[r.tris[i + 2]]])); if (Math.abs(a - b) > 0.05 + b * 0.0005) window.FOLDS++; return r; } function ears0(outer, holes) {');
vm.runInNewContext(spied, { window: win, document: {}, console });
vm.runInNewContext(readFileSync(new URL('programs/shared/print-check.js', root), 'utf8'), { window: pc });
const cfg = win.MM_GENERATOR, base = Object.fromEntries(cfg.parameters.map((p) => [p.key, p.value]));
const fixed = Object.fromEntries(args.filter((a) => /^\w+=/.test(a)).map((a) => { const [k, ...v] = a.split('='), t = v.join('='); return [k, isNaN(+t) || t === '' ? t : +t]; }));
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const real = cfg.parameters.filter((p) => !/^c[A-Z]/.test(p.key) && typeof p.min === 'number');
let jobs = Object.keys(fixed).length ? [['given', fixed]] : cfg.presets.map((p) => [p.label, p.values]);
if (!Object.keys(fixed).length) {
  for (const p of real) for (const v of p.options ? p.options.map((_, i) => p.min + i) : [p.min, p.max]) if (v !== base[p.key]) jobs.push([p.key + '=' + v, { [p.key]: v }]);
  if (win.MM_VARIANTS) jobs.push(...win.MM_VARIANTS(rnd)); // a page with designs that are not plain numbers adds its own
  for (let i = 0; i < +opt('random', 20); i++) jobs.push(['random ' + i, Object.fromEntries(real.map((p) => [p.key, +(p.min + Math.round(rnd() * (p.max - p.min) / p.step) * p.step).toFixed(4)]))]);
}
jobs = jobs.filter((j, i) => (!only || j[0].includes(only)) && i % shards === shard - 1);

let wasm = null;
if (win.MM_POSES && !args.includes('--no-fit')) { try { wasm = await (await import('manifold-3d')).default(); wasm.setup(); } catch { console.log('manifold-3d is missing: moving parts are not checked'); } }
function weld(t) {
  const ids = new Map(), pts = [], tri = [];
  for (let i = 0; i < t.length; i += 3) { const k = Math.round(t[i] * 1000) + ',' + Math.round(t[i + 1] * 1000) + ',' + Math.round(t[i + 2] * 1000); let v = ids.get(k); if (v === undefined) { ids.set(k, v = ids.size); pts.push(t[i], t[i + 1], t[i + 2]); } tri.push(v); }
  const out = [];
  for (let i = 0; i < tri.length; i += 3) if (tri[i] !== tri[i + 1] && tri[i + 1] !== tri[i + 2] && tri[i] !== tri[i + 2]) out.push(tri[i], tri[i + 1], tri[i + 2]);
  return { pts, tri: out };
}
function closed(t) { // open or shared edges after welding to 0.001 mm
  const { tri } = weld(t), edges = new Map(); let bad = 0;
  for (let i = 0; i < t.length; i++) if (!Number.isFinite(t[i])) return -1;
  for (let i = 0; i < tri.length; i += 3) for (let k = 0; k < 3; k++) { const a = tri[i + k] * 4194304 + tri[i + (k + 1) % 3]; edges.set(a, (edges.get(a) || 0) + 1); }
  for (const [e, n] of edges) if (n > 1 || !edges.has((e % 4194304) * 4194304 + Math.floor(e / 4194304))) bad++;
  return bad;
}
function solid(t) { const { pts, tri } = weld(t); return new wasm.Manifold(new wasm.Mesh({ numProp: 3, vertProperties: new Float32Array(pts), triVerts: new Uint32Array(tri) })); }
const seen = new Map();
let failed = 0;
for (const [label, v] of jobs) {
  const p = { ...base, ...v }, t0 = Date.now();
  let msg = '', bad = false;
  try {
    win.FOLDS = 0;
    const built = cfg.build(p, {}), ms = Date.now() - t0, list = cfg.printMeshes ? cfg.printMeshes(p, {}, built) : built;
    if (!list.length) { msg += ' EMPTY'; bad = true; }
    for (const e of list) {
      const t = e.positions, key = e.name + t.length + t[0] + t[t.length >> 1];
      if (!seen.has(key)) seen.set(key, closed(t));
      if (seen.get(key)) { msg += ' OPEN ' + e.name + ':' + seen.get(key); bad = true; }
    }
    if (win.FOLDS) { msg += ' FOLDED faces ' + win.FOLDS; bad = true; }
    const r = pc.MM_PRINT_CHECK.check(list, cfg.printCheckOptions || {});
    for (const i of r.issues) msg += ' | ' + i.severity + ' ' + i.kind + ' ' + Math.round(i.area || 0) + 'mm2';
    if (r.issues.some((i) => i.kind !== 'thin')) for (const s of (r.spots || []).sort((a, b) => b.area - a.area).slice(0, 4)) {
      let best = 1e9, who = '';
      for (const e of list) for (let i = 0; i < e.positions.length; i += 3) { const d = (e.positions[i] - s.x) ** 2 + (e.positions[i + 1] - s.y) ** 2 + (e.positions[i + 2] - s.z) ** 2; if (d < best) { best = d; who = e.name; } }
      msg += ' [' + who + ' ' + [s.x, s.y, s.z].map((q) => q.toFixed(0)) + ' ' + Math.round(s.area) + 'mm2]';
    }
    if (wasm && !bad) { // each pose: { name, move: { piece: 4 x 3 column matrix }, between?: [pieces], held?: true when the pieces must catch here }. Different pieces may not share more than 0.5 mm3.
      const pieces = {};
      for (const e of win.MM_PIECES(p)) (pieces[e.bone] = pieces[e.bone] || []).push(solid(e.tris));
      const S = Object.fromEntries(Object.entries(pieces).map(([b, l]) => [b, l.length > 1 ? wasm.Manifold.union(l) : l[0]]));
      for (const q of win.MM_POSES(p)) {
        const at = Object.fromEntries(Object.entries(S).filter(([b]) => !q.between || q.between.includes(b)).map(([b, s]) => { const m = q.move[b]; return [b, m ? s.transform([m[0], m[1], m[2], 0, m[3], m[4], m[5], 0, m[6], m[7], m[8], 0, m[9], m[10], m[11], 1]) : s]; }));
        const n = Object.keys(at); let most = 0;
        for (let i = 0; i < n.length; i++) for (let j = i + 1; j < n.length; j++) { const vol = at[n[i]].intersect(at[n[j]]).volume(); most = Math.max(most, vol); if (vol > 0.5 && !q.held) { msg += ' HIT ' + q.name + ' ' + n[i] + '/' + n[j] + ' ' + vol.toFixed(1) + 'mm3'; bad = true; } }
        if (q.held && most < 0.5) { msg += ' FALLS APART ' + q.name; bad = true; }
      }
      for (const l of Object.values(pieces)) l.forEach((s) => s.delete());
    }
    if (loud) msg = ' ' + ms + 'ms' + msg;
  } catch (e) { msg += ' THROWS ' + e.stack.split('\n').slice(0, 3).join(' '); bad = true; }
  if (bad) failed++;
  if (msg) console.log(label.padEnd(24) + msg + (bad && label.startsWith("random") ? " " + JSON.stringify(v) : ""));
}
console.log((failed ? failed + ' variants FAILED, ' : 'all good, ') + jobs.length + ' variants' + (wasm ? ', moving parts checked' : ''));
process.exit(failed ? 1 : 0);
