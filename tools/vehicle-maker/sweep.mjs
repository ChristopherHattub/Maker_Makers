#!/usr/bin/env node
// Random sweep for the Vehicle Generator (programs/vehicle-maker.html), run after any change to vehicleModel,
// the warp curves, the shim or the Blender models. For the defaults, every preset and N random slider/option sets it checks:
//   1. every mesh is watertight and manifold (after welding at 0.001 mm),
//   2. the shim's lowest point is the lowest point of the model,
//   3. no tire or hub-face vertex lies inside the body, cabin or shim, and no body vertex (the axle pins included) lies
//      inside a tire (a rolling wheel must clear everything; the pin sits inside the hole, in air).
// Usage: node tools/vehicle-maker/sweep.mjs [count=40] [seed=1]
import { readFileSync } from 'node:fs';

const count = +(process.argv[2] || 40);
let seed = +(process.argv[3] || 1);
const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const html = readFileSync(new URL('../../programs/vehicle-maker.html', import.meta.url), 'utf8');
const src = html.match(/<script>\s*([\s\S]*?)<\/script>/)[1];
const win = {};
new Function('window', readFileSync(new URL('../../programs/shared/models-vehicle.js', import.meta.url), 'utf8'))(win);
new Function('window', 'document', src)(win, {});
const G = win.MM_GENERATOR;

function manifold(pos) {
  const key = (i) => Math.round(pos[i] * 1000) + ',' + Math.round(pos[i + 1] * 1000) + ',' + Math.round(pos[i + 2] * 1000);
  const edges = new Map();
  for (let t = 0; t < pos.length; t += 9) {
    const k = [key(t), key(t + 3), key(t + 6)];
    if (k[0] === k[1] || k[1] === k[2] || k[2] === k[0]) continue; // sliver that welds to a line
    for (let e = 0; e < 3; e++) {
      const a = k[e], b = k[(e + 1) % 3];
      if (a === b) continue;
      const id = a < b ? a + '|' + b : b + '|' + a, dir = a < b ? 1 : -1;
      const v = edges.get(id) || [0, 0]; v[dir === 1 ? 0 : 1]++; edges.set(id, v);
    }
  }
  let bad = 0;
  edges.forEach((v) => { if (v[0] !== 1 || v[1] !== 1) bad++; });
  return bad;
}

// Point inside a mesh of closed shells that may overlap: winding number along +y, triangles bucketed by x, z.
function grid(pos, cell = 3) {
  const g = new Map();
  for (let t = 0; t < pos.length; t += 9) {
    const x0 = Math.min(pos[t], pos[t + 3], pos[t + 6]), x1 = Math.max(pos[t], pos[t + 3], pos[t + 6]);
    const z0 = Math.min(pos[t + 2], pos[t + 5], pos[t + 8]), z1 = Math.max(pos[t + 2], pos[t + 5], pos[t + 8]);
    for (let i = Math.floor(x0 / cell); i <= Math.floor(x1 / cell); i++) for (let k = Math.floor(z0 / cell); k <= Math.floor(z1 / cell); k++) {
      const id = i + ',' + k; if (!g.has(id)) g.set(id, []); g.get(id).push(t);
    }
  }
  return { g, pos, cell };
}
// two rays a hair apart must agree, so a ray that grazes a shared edge is not counted
function inside(G2, x, y, z) { return ray(G2, x, y, z) && ray(G2, x + 3.1e-3, y, z - 2.3e-3); }
function ray(G2, x, y, z) {
  const { g, pos, cell } = G2, list = g.get(Math.floor(x / cell) + ',' + Math.floor(z / cell));
  if (!list) return false;
  let c = 0;
  const px = x + 1e-4, pz = z + 1.3e-4; // nudge off exact grid lines
  for (const t of list) {
    // 2D point in triangle in xz, then compare y of the plane
    const ax = pos[t], az = pos[t + 2], bx = pos[t + 3], bz = pos[t + 5], cx = pos[t + 6], cz = pos[t + 8];
    const d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
    if (Math.abs(d) < 1e-12) continue;
    const u = ((bz - cz) * (px - cx) + (cx - bx) * (pz - cz)) / d, v = ((cz - az) * (px - cx) + (ax - cx) * (pz - cz)) / d, w = 1 - u - v;
    if (u < 0 || v < 0 || w < 0) continue;
    const yy = u * pos[t + 1] + v * pos[t + 4] + w * pos[t + 7];
    if (yy > y) c += d > 0 ? 1 : -1;
  }
  return c !== 0;
}
function hit(A, B, step, tol) { // vertices of A inside mesh B (moved tol mm towards the inside is not done: strict test)
  const grdB = grid(B);
  let n = 0;
  for (let i = 0; i < A.length; i += 3 * step) if (inside(grdB, A[i], A[i + 1], A[i + 2])) { if (!n && process.env.DEBUG) console.log('  first at', A[i].toFixed(2), A[i + 1].toFixed(2), A[i + 2].toFixed(2)); n++; }
  return n;
}

function runCase(label, p) {
  const out = [];
  let meshes;
  try { meshes = G.build(p); } catch (e) { return [label + ': build threw ' + e.message]; }
  const by = {};
  meshes.forEach((m) => { (by[m.name] = by[m.name] || []).push(m.positions); });
  const cat = (n) => { const l = by[n] || []; const len = l.reduce((a, b) => a + b.length, 0); const o = new Float32Array(len); let at = 0; l.forEach((a) => { o.set(a, at); at += a.length; }); return o; };
  meshes.forEach((m) => { if (m.name !== 'stamp' && manifold(m.positions) > 0) out.push(label + ': mesh ' + m.name + ' is not watertight'); });
  let low = Infinity, shimLow = Infinity;
  meshes.forEach((m) => { for (let i = 1; i < m.positions.length; i += 3) { low = Math.min(low, m.positions[i]); if (m.name === 'shim') shimLow = Math.min(shimLow, m.positions[i]); } });
  if (Math.round(p.shim) >= 1 && shimLow > low + 1e-4) out.push(label + ': shim is not the lowest part');
  const tire = cat('tire'), rim = cat('rim');
  // wheels apart from each other: the four tires are separate shells, test each against body, cabin, trim, shim
  const solids = ['body', 'cabin', 'trim', 'shim'].filter((n) => by[n]).map((n) => [n, cat(n)]);
  solids.forEach(([n, pos]) => {
    const a = hit(tire, pos, 5), b = hit(rim, pos, 3);
    if (a || b) out.push(label + ': tire/rim vertices inside ' + n + ' (' + a + ', ' + b + ')');
    const c = hit(pos, tire, n === 'body' ? 3 : 2);
    if (c) out.push(label + ': ' + n + ' vertices inside a tire (' + c + ')');
  });
  return out;
}

const problems = [];
const defaults = {}; G.parameters.forEach((q) => { defaults[q.key] = q.value; });
const cases = [['defaults', defaults]];
G.presets.forEach((pr) => cases.push(['preset ' + pr.label, Object.assign({}, defaults, pr.values)]));
for (let i = 0; i < count; i++) {
  const p = Object.assign({}, defaults);
  if (rnd() < 0.5) Object.assign(p, G.presets[Math.floor(rnd() * G.presets.length)].values);
  G.parameters.forEach((q) => {
    if (q.tab || rnd() < 0.35) return;
    const n = Math.round((q.max - q.min) / q.step);
    p[q.key] = +(q.min + q.step * Math.floor(rnd() * (n + 1))).toFixed(4);
  });
  cases.push(['random ' + i, p]);
}
cases.forEach(([label, p]) => { G.testSetup && G.testSetup(p); const r = runCase(label, p); r.forEach((x) => { problems.push(x); console.log('FAIL ' + x); }); });
// every Add-ons part alone: each shell must be closed and manifold at small, medium and large sizes and low and tall heights
let partRuns = 0;
(G.partCatalog ? G.partCatalog.parts : []).forEach((P) => {
  [6, 14, 30].forEach((S) => [0.6, 1, 1.8].forEach((hs) => {
    partRuns++;
    P.fn(S, hs).forEach((pos, i) => {
      const bad = manifold(pos);
      if (bad) { problems.push('part ' + P.id + ' S' + S + ' h' + hs + ' shell ' + i + ': ' + bad + ' bad edges'); console.log('FAIL ' + problems[problems.length - 1]); }
    });
  }));
});
console.log(cases.length + ' cases, ' + partRuns + ' part runs, ' + problems.length + ' problems');
process.exit(problems.length ? 1 : 0);
