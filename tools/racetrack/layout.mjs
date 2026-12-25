// Prints where every printed part lies in some tracks, as JSON for fit.py: { tracks: [{ name, parts: [[kind, id, x, y, z, turn]] }], meshes }.
// Run: node tools/racetrack/layout.mjs <lanes> <random tracks> [rails legs fit, each 0 to 2]
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const root = join(dirname(fileURLToPath(import.meta.url)), '../..'), [lanes, N, rails, legs, fit] = [2, 6, 1, 1, 1].map((d, i) => Number(process.argv[i + 2] || d));
const html = readFileSync(join(root, 'programs/racetrack-builder.html'), 'utf8'), code = html.match(/<script>\s*([\s\S]*?)<\/script>\s*<script src="shared\/export-utils/)[1];
let seed = 11 + lanes;
const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const win = {}, file = (n) => readFileSync(join(root, 'programs/shared', n), 'utf8');
new Function('window', 'document', file('models-racetrack.js') + '\n' + (lanes === 2 ? '' : file(`models-racetrack-${lanes}.js`)) + '\n' + code)(win, {});
const A = win.MM_GENERATOR.testApi, tracks = [], used = {};
A.useKit(lanes); A.setOptions({ rails, legs, fit });
const add = (name) => { const parts = A.layout(); parts.forEach((p) => { used[p[0] + ':' + p[1]] = 1; }); tracks.push({ name, parts }); };
A.READY.filter((r) => !r.hidden && A.canMake(r.id)).forEach((r) => { A.readyMade(r.id); add(r.id); });
for (let i = 0; i < N; i++) if (A.surprise(rnd)) add('random ' + i);
Object.keys(A.PIECES()).forEach((id) => { // each piece on its own between two straights, one level up where it may be there
  A.newTrack();
  let e = A.ends(A.items()[0])[1], put = (k) => { const it = A.pieceAt(k, e), why = A.whyNot(it); if (why) return why; it.u = 100 + A.items().length; A.items().push(it); e = A.ends(it)[1]; return ''; };
  if (id === 'start' || (id !== 'loop' && id !== 'jump' && put('steepup')) || put('straight') || put(id) || put('straight')) return;
  add(id);
  const mid = A.items()[A.items().length - 2];
  Object.keys(A.PROPS).filter((k) => A.PROPS[k].kind === 'over').forEach((k) => A.slotsFor(mid, k).slice(0, 1).forEach((slot) => { // and with every arch, gate and tunnel over it
    mid.props = { [slot]: { id: k, lane: 0 } };
    if (A.propOk({ it: mid, slot, id: k })) add(id + ' + ' + k);
    mid.props = {};
  }));
});
const meshes = {};
Object.keys(used).forEach((k) => { const [kind, id] = k.split(':'), M = A.meshOfShape(kind, id); meshes[k] = Object.keys(M).map((r) => [Array.from(M[r].v, (v) => Math.round(v * 1e4) / 1e4), Array.from(M[r].i)]); });
process.stdout.write(JSON.stringify({ tracks, meshes }));
