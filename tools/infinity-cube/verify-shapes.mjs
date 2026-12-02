// Fold the real hinge shapes of programs/infinity-cube.html through the verified states and report collisions.
import fs from 'fs'; import vm from 'vm';
const html = fs.readFileSync(new URL('../../programs/infinity-cube.html', import.meta.url), 'utf8');
const code = html.split('<script>')[1].split('</script>')[0];
const win = {}; const ctx = { window: win, document: {}, console };
vm.runInNewContext(code, ctx);
const G = win.MM_GENERATOR; const p = {}; G.parameters.forEach(q => p[q.key] = q.value);
if (process.env.P) Object.assign(p, JSON.parse(process.env.P));
G.build(p);
const IC = win.__IC, lay = IC.layout, B = lay.bodies;
const occs = B.map((b, i) => IC.occ(i));
// boundary sample points per body (voxel centres with an empty face neighbour), thinned
function boundary(g) {
  const [nx, ny, nz] = g.n, pts = [];
  const at = (i, j, k) => (i < 0 || j < 0 || k < 0 || i >= nx || j >= ny || k >= nz) ? 0 : g.occ[i + nx * (j + ny * k)];
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    if (!at(i, j, k)) continue;
    if (at(i + 1, j, k) && at(i - 1, j, k) && at(i, j + 1, k) && at(i, j - 1, k) && at(i, j, k + 1) && at(i, j, k - 1)) continue;
    pts.push([g.org[0] + (i + .5) * g.h, g.org[1] + (j + .5) * g.h, g.org[2] + (k + .5) * g.h]);
  }
  return pts;
}
const bpts = occs.map(g => { const a = boundary(g); const step = Math.max(1, Math.floor(a.length / 15000)); return a.filter((_, i) => i % step === 0); });
// poses in actual (page) coordinates; hinge line for hinge k
const P = lay.P;
const HIN = [
  [0, 1, 1, [2, 0, 0]], [1, 2, 2, [4, 2, 0]], [2, 3, 1, [2, 0, 0]], [3, 4, 1, [0, 0, 2]],
  [4, 5, 1, [2, 0, 4]], [5, 6, 2, [4, 2, 0]], [6, 7, 1, [2, 0, 4]], [7, 0, 1, [0, 0, 2]]
].map(h => ({ ax: h[2], p: h[3].map(v => v * P / 2) }));
const mmul = (A, B) => { const R = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { let s = 0; for (let k = 0; k < 3; k++) s += A.R[i * 3 + k] * B.R[k * 3 + j]; R.push(s); } return { R, t: [0, 1, 2].map(i => A.R[i * 3] * B.t[0] + A.R[i * 3 + 1] * B.t[1] + A.R[i * 3 + 2] * B.t[2] + A.t[i]) }; };
function rot(h, th) { const c = Math.cos(th), s = Math.sin(th); const q = [[1, 0, 0, 0, c, -s, 0, s, c], [c, 0, s, 0, 1, 0, -s, 0, c], [c, -s, 0, s, c, 0, 0, 0, 1]][h.ax]; const Rp = [0, 1, 2].map(i => q[i * 3] * h.p[0] + q[i * 3 + 1] * h.p[1] + q[i * 3 + 2] * h.p[2]); return { R: q, t: [h.p[0] - Rp[0], h.p[1] - Rp[1], h.p[2] - Rp[2]] }; }
const idT = { R: [1, 0, 0, 0, 1, 0, 0, 0, 1], t: [0, 0, 0] };
function poses(th) { let T = idT; const out = []; for (let i = 0; i < 8; i++) { out.push(T); T = mmul(T, rot(HIN[i], th[i])); } return { out, end: T }; }
const apply = (T, v) => [0, 1, 2].map(i => T.R[i * 3] * v[0] + T.R[i * 3 + 1] * v[1] + T.R[i * 3 + 2] * v[2] + T.t[i]);
const inv = T => { const R = [T.R[0], T.R[3], T.R[6], T.R[1], T.R[4], T.R[7], T.R[2], T.R[5], T.R[8]]; const t = [0, 1, 2].map(i => -(R[i * 3] * T.t[0] + R[i * 3 + 1] * T.t[1] + R[i * 3 + 2] * T.t[2])); return { R, t }; };
function hit(g, v) { const i = Math.floor((v[0] - g.org[0]) / g.h), j = Math.floor((v[1] - g.org[1]) / g.h), k = Math.floor((v[2] - g.org[2]) / g.h); if (i < 0 || j < 0 || k < 0 || i >= g.n[0] || j >= g.n[1] || k >= g.n[2]) return false; return g.occ[i + g.n[0] * (j + g.n[1] * k)] === 1; }
function collisions(th) {
  const { out } = poses(th); const bad = [];
  for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++) {
    const Tab = mmul(inv(out[b]), out[a]); // a's points into b's frame
    let n = 0; for (const pt of bpts[a]) if (hit(occs[b], apply(Tab, pt))) n++;
    if (n > 0) bad.push(a + '-' + b + ':' + n);
  }
  return bad;
}
// rest state sanity
console.log('rest', collisions([0, 0, 0, 0, 0, 0, 0, 0]));
export { poses, collisions, HIN, win };
if (process.argv[2] === 'run') {
  const st = JSON.parse(fs.readFileSync(process.argv[3], 'utf8')); // [{from:[8],to:[8]}] moves
  let bad = 0;
  for (const mv of st) {
    const ch = []; for (let i = 0; i < 8; i++) if (mv.from[i] !== mv.to[i]) ch.push(i);
    const [i, j] = ch; const d = ((mv.to[i] - mv.from[i] + 4) % 4) === 3 ? -1 : 1, dj = ((mv.to[j] - mv.from[j] + 4) % 4) === 3 ? -1 : 1;
    const th0 = mv.from.map(v => v * Math.PI / 2);
    let prev = th0[j]; const steps = 24;
    for (let s = 0; s <= steps; s++) {
      const th = th0.slice(); th[i] = th0[i] + d * s / steps * Math.PI / 2;
      let best = prev, br = 1e9; for (let k = 0; k <= 80; k++) { th[j] = prev - .25 + .5 * k / 80; const e = poses(th).end; const r = e.R.reduce((a, v, ii) => a + Math.abs(v - idT.R[ii]), 0) + e.t.reduce((a, v) => a + Math.abs(v), 0) / 10; if (r < br) { br = r; best = th[j]; } }
      let w = .5 / 80; for (let it = 0; it < 30; it++) { for (const dd of [-w, w]) { th[j] = best + dd; const e = poses(th).end; const r = e.R.reduce((a, v, ii) => a + Math.abs(v - idT.R[ii]), 0) + e.t.reduce((a, v) => a + Math.abs(v), 0) / 10; if (r < br) { br = r; best = th[j]; } } w *= .6; }
      th[j] = best; prev = best;
      const c = collisions(th); if (c.length) { bad++; mv.bad = true; if (!process.env.QUIET) console.log('collision', JSON.stringify(mv.from), '->', JSON.stringify(mv.to), 'step', s, c.join(' ')); break; }
    }
  }
  // connectivity from the rest state through collision-free moves
  const key = a => a.join(''); const seen = new Set([key(st[0].from.map(() => 0))]); const queue = [st[0].from.map(() => 0)];
  while (queue.length) { const a = queue.shift(); for (const mv of st) if (!mv.bad && key(mv.from) === key(a) && !seen.has(key(mv.to))) { seen.add(key(mv.to)); queue.push(mv.to); } }
  const all = new Set(); st.forEach(mv => { all.add(key(mv.from)); all.add(key(mv.to)); });
  console.log('unreachable', [...all].filter(x => !seen.has(x)).join(' '));
  console.log('moves', st.length, 'with collisions', bad, '| states reachable', seen.size, 'of', all.size, '| second compact [2,0,2,0,2,0,2,0] reachable:', seen.has('20202020'));
}
