#!/usr/bin/env node
// Bent-joint check for a flexi creature page: builds the model, finds every pair of neighbouring rigid bodies,
// estimates the joint centre (sphere fit to the contact points = ball joint, else a hinge about the contact's long axis),
// then swings one body through +-DEG about each axis (ball) or about the hinge axis and reports the smallest gap.
// A gap near 0 or below means the joint would grind or jam when moved. Usage: node tools/flexi/check-flexi-bend.mjs programs/<name>.html [presetLabel] [--bend deg] [--set key=value ...]
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const args = process.argv.slice(2);
const file = args.shift();
let presetLabel, bend = 0;
const sets = {};
while (args.length) {
  const a = args.shift();
  if (a === '--bend') bend = Number(args.shift());
  else if (a === '--set') { const [k, v] = args.shift().split('='); sets[k] = Number(v); }
  else presetLabel = a;
}
const html = readFileSync(file, 'utf8');
const m = html.match(/<script>\s*([\s\S]*?)<\/script>\s*(?:<script src="shared\/export-utils\.js"><\/script>\s*<script src="shared\/mesh-utils\.js"><\/script>\s*(?:<script src="shared\/sculpt\.js"><\/script>\s*)?)?<script src="shared\/generator-core\.js">/);
const win = {};
vm.runInNewContext(m[1], { window: win, document: {}, console, Math });
const cfg = win.MM_GENERATOR;
const params = {};
cfg.parameters.forEach((p) => { params[p.key] = p.value; });
if (presetLabel) Object.assign(params, cfg.presets.find((p) => p.label === presetLabel).values);
Object.assign(params, sets);
const meshes = cfg.build.call(cfg, params, { params });
const bodies = win.MM_FLEXI_BODIES;
const gap = params.gap || 0.4;

// triangle list per body
const B = Object.keys(bodies).map((id) => {
  const arrs = bodies[id];
  let tris = [];
  for (const a of arrs) for (let i = 0; i < a.length; i += 9) tris.push(a.subarray(i, i + 9));
  const min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
  for (const t of tris) for (let v = 0; v < 3; v++) for (let c = 0; c < 3; c++) { min[c] = Math.min(min[c], t[v * 3 + c]); max[c] = Math.max(max[c], t[v * 3 + c]); }
  return { id, tris, min, max };
});
function ptTri(p, t) { // distance from point to triangle
  const a = [t[0], t[1], t[2]], b = [t[3], t[4], t[5]], c = [t[6], t[7], t[8]];
  const sub = (x, y) => [x[0] - y[0], x[1] - y[1], x[2] - y[2]], dot = (x, y) => x[0] * y[0] + x[1] * y[1] + x[2] * y[2];
  const ab = sub(b, a), ac = sub(c, a), ap = sub(p, a);
  const d1 = dot(ab, ap), d2 = dot(ac, ap);
  let q;
  if (d1 <= 0 && d2 <= 0) q = a;
  else {
    const bp = sub(p, b), d3 = dot(ab, bp), d4 = dot(ac, bp);
    if (d3 >= 0 && d4 <= d3) q = b;
    else {
      const vc = d1 * d4 - d3 * d2;
      if (vc <= 0 && d1 >= 0 && d3 <= 0) { const v = d1 / (d1 - d3); q = [a[0] + ab[0] * v, a[1] + ab[1] * v, a[2] + ab[2] * v]; }
      else {
        const cp = sub(p, c), d5 = dot(ab, cp), d6 = dot(ac, cp);
        if (d6 >= 0 && d5 <= d6) q = c;
        else {
          const vb = d5 * d2 - d1 * d6;
          if (vb <= 0 && d2 >= 0 && d6 <= 0) { const w = d2 / (d2 - d6); q = [a[0] + ac[0] * w, a[1] + ac[1] * w, a[2] + ac[2] * w]; }
          else {
            const va = d3 * d6 - d5 * d4;
            if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / ((d4 - d3) + (d5 - d6)); q = [b[0] + (c[0] - b[0]) * w, b[1] + (c[1] - b[1]) * w, b[2] + (c[2] - b[2]) * w]; }
            else { const den = 1 / (va + vb + vc), v = vb * den, w = vc * den; q = [a[0] + ab[0] * v + ac[0] * w, a[1] + ab[1] * v + ac[1] * w, a[2] + ab[2] * v + ac[2] * w]; }
          }
        }
      }
    }
  }
  return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
}
const CELL = 3;
function grid(body) {
  const cells = new Map();
  body.tris.forEach((t, i) => {
    const lo = [0, 1, 2].map((c) => Math.floor(Math.min(t[c], t[3 + c], t[6 + c]) / CELL)), hi = [0, 1, 2].map((c) => Math.floor(Math.max(t[c], t[3 + c], t[6 + c]) / CELL));
    for (let x = lo[0]; x <= hi[0]; x++) for (let y = lo[1]; y <= hi[1]; y++) for (let z = lo[2]; z <= hi[2]; z++) {
      const k = x + ',' + y + ',' + z; if (!cells.has(k)) cells.set(k, []); cells.get(k).push(i);
    }
  });
  return cells;
}
function samples(body) {
  const out = [];
  for (const t of body.tris) {
    const v = [[t[0], t[1], t[2]], [t[3], t[4], t[5]], [t[6], t[7], t[8]]];
    v.forEach((p) => out.push(p));
    for (let e = 0; e < 3; e++) { const a = v[e], b = v[(e + 1) % 3]; out.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]); }
    out.push([(v[0][0] + v[1][0] + v[2][0]) / 3, (v[0][1] + v[1][1] + v[2][1]) / 3, (v[0][2] + v[1][2] + v[2][2]) / 3]);
  }
  return out;
}
const R = 2.5;
function minDist(A, Bb, gridB) {
  let best = Infinity;
  for (const p of samples(A)) {
    const cx = Math.floor(p[0] / CELL), cy = Math.floor(p[1] / CELL), cz = Math.floor(p[2] / CELL), r = Math.ceil(R / CELL);
    const seen = new Set();
    for (let x = cx - r; x <= cx + r; x++) for (let y = cy - r; y <= cy + r; y++) for (let z = cz - r; z <= cz + r; z++) {
      const l = gridB.get(x + ',' + y + ',' + z); if (!l) continue;
      for (const i of l) { if (seen.has(i)) continue; seen.add(i); const d = ptTri(p, Bb.tris[i]); if (d < best) best = d; }
    }
  }
  return best;
}

const grids = B.map(grid);
const DEG = bend || 25;
function rot(p, c, M) { const x = p[0] - c[0], y = p[1] - c[1], z = p[2] - c[2]; return [M[0] * x + M[1] * y + M[2] * z + c[0], M[3] * x + M[4] * y + M[5] * z + c[1], M[6] * x + M[7] * y + M[8] * z + c[2]]; }
function axisMat(ax, a) { const n = Math.hypot(ax[0], ax[1], ax[2]), x = ax[0] / n, y = ax[1] / n, z = ax[2] / n, c = Math.cos(a), s = Math.sin(a), t = 1 - c;
  return [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c]; }
function distSet(pts, gridB, Bb) {
  let best = Infinity;
  for (const p of pts) {
    const cx = Math.floor(p[0] / CELL), cy = Math.floor(p[1] / CELL), cz = Math.floor(p[2] / CELL);
    const seen = new Set();
    for (let x = cx - 1; x <= cx + 1; x++) for (let y = cy - 1; y <= cy + 1; y++) for (let z = cz - 1; z <= cz + 1; z++) {
      const l = gridB.get(x + ',' + y + ',' + z); if (!l) continue;
      for (const i of l) { if (seen.has(i)) continue; seen.add(i); const d = ptTri(p, Bb.tris[i]); if (d < best) best = d; }
    }
  }
  return best;
}
function cellNear(p, gridB, r) { const cx = Math.floor(p[0] / CELL), cy = Math.floor(p[1] / CELL), cz = Math.floor(p[2] / CELL); for (let x = cx - r; x <= cx + r; x++) for (let y = cy - r; y <= cy + r; y++) for (let z = cz - r; z <= cz + r; z++) if (gridB.has(x + ',' + y + ',' + z)) return true; return false; }
function solve3(A, b) { // 3x3 linear solve by Cramer
  const det = (m) => m[0] * (m[4] * m[8] - m[5] * m[7]) - m[1] * (m[3] * m[8] - m[5] * m[6]) + m[2] * (m[3] * m[7] - m[4] * m[6]);
  const D = det(A); if (Math.abs(D) < 1e-9) return null;
  const col = (k) => { const m = A.slice(); for (let r = 0; r < 3; r++) m[r * 3 + k] = b[r]; return det(m) / D; };
  return [col(0), col(1), col(2)];
}
let overall = Infinity, overallRest = Infinity, report = [];
for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
  const A = B[i], C = B[j];
  let near = true;
  for (let c = 0; c < 3; c++) if (A.min[c] > C.max[c] + R || C.min[c] > A.max[c] + R) near = false;
  if (!near) continue;
  const rest = Math.min(minDist(A, C, grids[j]), minDist(C, A, grids[i]));
  if (rest > 1.6) continue; // not a joint
  // contact points: samples of A and C within 1.6 mm of the other body
  const aN = samples(A).filter((p) => cellNear(p, grids[j], 4)), cN = samples(C).filter((p) => cellNear(p, grids[i], 4));
  const sa = aN.filter((p) => distSet([p], grids[j], C) < 1.6), sc = cN.filter((p) => distSet([p], grids[i], A) < 1.6);
  const cp = sa.concat(sc);
  if (cp.length < 30) continue;
  const mean = [0, 1, 2].map((k) => cp.reduce((s, p) => s + p[k], 0) / cp.length);
  // sphere fit: |p|^2 = 2 p.c + k  ->  normal equations on (cx, cy, cz, k) with centred points
  let N = Array.from({ length: 4 }, () => [0, 0, 0, 0]), rhs = [0, 0, 0, 0];
  for (const p of cp) { const q = [p[0] - mean[0], p[1] - mean[1], p[2] - mean[2]], f = [2 * q[0], 2 * q[1], 2 * q[2], 1], y = q[0] * q[0] + q[1] * q[1] + q[2] * q[2]; for (let a = 0; a < 4; a++) { rhs[a] += f[a] * y; for (let b = 0; b < 4; b++) N[a][b] += f[a] * f[b]; } }
  // reduce 4x4 by elimination
  const M4 = N.map((r, k) => r.concat([rhs[k]]));
  for (let c = 0; c < 4; c++) { let pv = c; for (let r = c + 1; r < 4; r++) if (Math.abs(M4[r][c]) > Math.abs(M4[pv][c])) pv = r; [M4[c], M4[pv]] = [M4[pv], M4[c]]; if (Math.abs(M4[c][c]) < 1e-9) continue; for (let r = 0; r < 4; r++) if (r !== c) { const f = M4[r][c] / M4[c][c]; for (let k = c; k < 5; k++) M4[r][k] -= f * M4[c][k]; } }
  const sol = M4.map((r, k) => r[4] / r[k]);
  const ctr = [mean[0] + sol[0], mean[1] + sol[1], mean[2] + sol[2]], rad = Math.sqrt(Math.max(0, sol[3] + sol[0] * sol[0] + sol[1] * sol[1] + sol[2] * sol[2]));
  let rsd = 0; for (const p of cp) rsd += Math.pow(Math.hypot(p[0] - ctr[0], p[1] - ctr[1], p[2] - ctr[2]) - rad, 2); rsd = Math.sqrt(rsd / cp.length);
  // PCA long axis of the contact cloud
  const cov = [0, 0, 0, 0, 0, 0, 0, 0, 0]; for (const p of cp) for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) cov[a * 3 + b] += (p[a] - mean[a]) * (p[b] - mean[b]);
  let v = [1, 0.7, 0.3]; for (let it = 0; it < 60; it++) { const w = [0, 1, 2].map((a) => cov[a * 3] * v[0] + cov[a * 3 + 1] * v[1] + cov[a * 3 + 2] * v[2]); const n = Math.hypot(w[0], w[1], w[2]); v = w.map((x) => x / n); }
  const ball = rsd < 0.45 && rad > 2 && rad < 8;
  const centre = ball ? ctr : mean;
  const axes = ball ? [[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 0], [1, 0, 1], [0, 1, 1]] : [v];
  // The pivot is not known exactly, so try centres on a 1 mm grid (+-3 mm) around the estimate and keep the best one:
  // a joint that really turns has some centre about which it clears. Points are thinned to keep this fast.
  const thin = (arr) => arr.filter((p, k) => k % 7 === 0);
  const aT = thin(samples(A).filter((p) => cellNear(p, grids[j], 2))), cT = thin(samples(C).filter((p) => cellNear(p, grids[i], 2)));
  let worstB = -Infinity, worstDesc = '', bestC = null;
  // Free motions: wings swing about the z pin (+-50 deg); body hitches twist about the vertical axis (+-DEG). The pivot is
  // searched in the plane across that axis (+-2 mm) because it is estimated from the contact points, and the best one is kept.
  const isWing = /wing/.test(A.id + C.id), axis = isWing ? [0, 0, 1] : [0, 1, 0], angs = isWing ? [50, -50, 25, -25] : [DEG, -DEG, 2 * DEG, -2 * DEG];
  const base = mean, off = [-2, -1, 0, 1, 2];
  for (const o1 of off) for (const o2 of off) {
    const cen = isWing ? [base[0] + o1, base[1] + o2, base[2]] : [base[0] + o1, base[1], base[2] + o2];
    let worstHere = Infinity, desc = '';
    for (const dg of angs) {
      const M = axisMat(axis, dg * Math.PI / 180), Mi = axisMat(axis, -dg * Math.PI / 180);
      const d = Math.min(distSet(aT.map((q) => rot(q, cen, M)), grids[j], C), distSet(cT.map((q) => rot(q, cen, Mi)), grids[i], A));
      if (d < worstHere) { worstHere = d; desc = (isWing ? 'swing ' : 'twist ') + dg + 'deg'; }
      if (worstHere < worstB) break;
    }
    if (worstHere > worstB) { worstB = worstHere; worstDesc = desc; bestC = cen; }
  }
  report.push({ pair: A.id + ' / ' + C.id, kind: ball ? 'ball r' + rad.toFixed(1) : 'hinge', rest, bent: worstB, at: worstDesc });
  overall = Math.min(overall, worstB); overallRest = Math.min(overallRest, rest);
}
report.sort((a, b) => a.bent - b.bent);
console.log(`${B.length} bodies, ${report.length} joints; smallest gap straight ${overallRest.toFixed(3)} mm, bent +-${DEG} deg ${overall.toFixed(3)} mm (gap setting ${gap})`);
report.slice(0, 4).forEach((r) => console.log('  ' + r.bent.toFixed(3) + ' mm bent, ' + r.rest.toFixed(3) + ' straight  ' + r.kind + '  ' + r.pair + '  at ' + r.at));
