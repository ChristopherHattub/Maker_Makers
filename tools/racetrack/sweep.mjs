// Checks the Racetrack Builder without a screen: ready-made tracks, random tracks, the loop closer and races on all of them.
// Run after build.mjs. Shapes are checked by check-mesh.mjs and fit.py.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const root = join(dirname(fileURLToPath(import.meta.url)), '../..'), N = Number(process.argv[2] || 150);
// Usage: node tools/racetrack/sweep.mjs [random tracks, default 150] [lanes, default 2]
const LANES = Number(process.argv[3] || 2);
const html = readFileSync(join(root, 'programs/racetrack-builder.html'), 'utf8'), code = html.match(/<script>\s*([\s\S]*?)<\/script>\s*<script src="shared\/export-utils/)[1];
let seed = 7;
const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const win = {}, M = Object.assign(Object.create(Math), { random: rnd });
new Function('window', 'document', 'Math', readFileSync(join(root, 'programs/shared/models-racetrack.js'), 'utf8') + '\n' + (LANES === 2 ? '' : readFileSync(join(root, `programs/shared/models-racetrack-${LANES}.js`), 'utf8')) + '\n' + code)(win, {}, M);
const A = win.MM_GENERATOR.testApi, bad = [];
A.useKit(LANES);
let highest = 0, laps = 0, events = {}, slow = 0, stuck = 0;

function sound(name) { // the track as it lies: closed, nothing in the way, every prop on a free spot, towers under all that is raised
  const R = A.route(), L = A.items();
  if (!R.closed) bad.push(name + ': not closed');
  L.forEach((it) => { const w = A.whyNot(it); if (w) bad.push(name + ': ' + it.id + ': ' + w); });
  L.forEach((it) => A.propsOf(it).forEach((q) => { if (!A.propOk(q)) bad.push(name + ': prop ' + q.id + ' does not fit'); }));
  const T = A.towers(L);
  L.forEach((it) => A.ends(it).forEach((e) => { // what is under each raised end: a tower of that height, or the top of a climb
    if (e.z < 1) return;
    const climb = L.some((o) => { const d = A.PIECES()[o.id].end[3], q = A.ends(o)[d > 0 ? 1 : 0]; return d && q.x === e.x && q.y === e.y && q.z === e.z; });
    if (!climb && !T.some((t) => t.need[e.z] && Math.hypot(t.x - e.x * 75, t.y - e.y * 75) < 0.1)) bad.push(name + ': ' + it.id + ' has nothing under an end');
  }));
  T.forEach((t) => { highest = Math.max(highest, t.n); if (t.bad) bad.push(name + ': a beam in the road'); });
  const s = A.snapshot(); A.restore(s); if (A.snapshot() !== s) bad.push(name + ': save and load differ');
  return A.route();
}
function race(name, R, n) { // n cars, 2 laps; dt as in the game
  const C = A.buildCourse(R), ids = Object.keys(A.STATS), cars = [], dt = 1 / 110;
  for (let i = 0; i < n; i++) cars.push(A.newCar(C, ids[i % 3], A.wrapS(C, 60 - 27 * i), Math.max(-A.edge(), Math.min(A.edge(), i % 2 ? 14 : -14)), 0));
  let t = 0, still = 0;
  while (cars.some((c) => c.lap < 3) && t < 90) {
    cars.forEach((c) => {
      A.drive(C, c, A.think(C, c, cars, dt, 0), dt);
      c.ev.forEach((e) => { events[e] = (events[e] || 0) + 1; }); c.ev = [];
      if (![c.s, c.d, c.v, c.y, c.psi].every(Number.isFinite)) { bad.push(name + ': a car got lost'); t = 1e9; }
      if (Math.abs(c.d) > A.edge() + 4) bad.push(name + ': a car left the road');
      if (c.v < 30 && c.sink <= 0) still += dt;
    });
    C.props.forEach((p) => { p.off = Math.max(0, p.off - dt); });
    t += dt;
  }
  if (t >= 90 && t < 1e9) { slow++; bad.push(name + ': not finished after 90 s ' + cars.map((c) => c.id + ' s' + Math.round(c.s) + ' v' + Math.round(c.v) + ' lap' + c.lap).join(', ')); }
  stuck = Math.max(stuck, still);
  laps += cars.reduce((a, c) => a + c.lap, 0);
  return C.length;
}
A.READY.filter((r) => !r.hidden).forEach((r) => {
  if (!A.canMake(r.id)) { console.log(r.id.padEnd(9), 'not with ' + LANES + ' lanes'); return; }
  A.readyMade(r.id);
  const want = (r.list.match(/=/g) || []).length, got = A.items().reduce((k, i) => k + Object.keys(i.props).length, 0), R = sound(r.id);
  if (got !== want) bad.push(r.id + ': ' + (want - got) + ' props left out');
  console.log(r.id.padEnd(9), Math.round(race(r.id, R, 3)) + ' mm', A.items().length + ' pieces', A.kit().reduce((k, q) => k + q.n, 0) + ' prints');
});
let made = 0, len = [1e9, 0], t0 = Date.now(), slowest = 0;
for (let i = 0; i < N; i++) {
  const t = Date.now(), ok = A.surprise(rnd); slowest = Math.max(slowest, Date.now() - t);
  if (!ok) continue;
  made++;
  const R = sound('random ' + i), l = race('random ' + i, R, 2);
  len = [Math.min(len[0], l), Math.max(len[1], l)];
}
// the loop closer from half-built tracks: take a random circuit, remove a run of pieces and ask for a way home
let closed = 0, asked = 0;
for (let i = 0; i < N / 3; i++) {
  if (!A.surprise(rnd)) continue;
  A.route().list.slice(-1 - Math.floor(rnd() * 4)).forEach((q) => { if (q.it.id !== 'start') { const L = A.items(), k = L.indexOf(q.it); if (k >= 0) L.splice(k, 1); } });
  const E = A.openEnds(); if (E.length !== 2) continue;
  asked++;
  const L = A.connect(E[0], E[1]) || A.connect(E[0], E[1], { hills: true, limit: 16000 });
  if (!L) continue;
  L.forEach((q, k) => { q.u = 9e6 + i * 100 + k; A.items().push(q); });
  closed++;
  sound('closed ' + i);
}
console.log('random tracks', made + ' of ' + N, 'length', len.map(Math.round).join(' to ') + ' mm', 'slowest', slowest + ' ms;', 'loop closer', closed + ' of ' + asked);
console.log('tallest tower', highest + ' storeys');
console.log('laps driven', laps, JSON.stringify(events), 'longest standstill', stuck.toFixed(1) + ' s', ((Date.now() - t0) / 1000).toFixed(1) + ' s');
console.log(bad.length ? 'PROBLEMS ' + bad.length + '\n' + [...new Set(bad)].slice(0, 25).join('\n') : 'all good');
process.exit(bad.length ? 1 : 0);
