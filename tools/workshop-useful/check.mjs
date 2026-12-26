// Checks the Workshop's Useful shapes (js/workshop-useful.js) without a browser:
//   node tools/workshop-useful/check.mjs [shape ... | fit] [--n=40]
// Every shape is built with its defaults, every slider extreme, every option and n random mixes. Each must be one closed solid (the hinge:
// two), and programs/shared/print-check.js looks at its defaults and options. Then the parts that belong together are tried on each other.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const root = new URL('../../', import.meta.url), text = f => readFileSync(new URL(f, root), 'utf8');
const Module = (await import(new URL('vendor/manifold/manifold.js', root))).default, M = await Module();
M.setup();
const THREE = {};
globalThis.window = globalThis; globalThis.WS_SOLID = M; globalThis.THREE = THREE;
vm.runInThisContext(text('js/workshop-useful.js') + '\nglobalThis.wsUsefulSet = wsUsefulSet;');
vm.runInThisContext(text('programs/shared/print-check.js'));

const args = process.argv.slice(2), only = args.filter(a => !a.startsWith('--')), N = Number((args.find(a => a.startsWith('--n=')) || '--n=40').slice(4));
const set = wsUsefulSet(), by = Object.fromEntries(set.items.map(i => [i.id, i]));
const base = i => Object.fromEntries(i.fields.map(f => [f.k, f.d]));
const make = (id, p = {}) => by[id].solid({ ...base(by[id]), ...p });
let seed = 7, bad = 0;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const fail = (...m) => { bad++; console.log('  FAIL', ...m); };

function look(item, p, what) {
  const t0 = performance.now();
  let s;
  try { s = item.solid(p); } catch (err) { fail(item.id, what, String(err.message || err), JSON.stringify(p)); return null; }
  const ms = performance.now() - t0, parts = s.isEmpty() ? 0 : s.decompose().filter(q => q.volume() > 0.01).length, want = item.id === 'hinge' ? 2 : item.id === 'slot' ? p.count : /keyhole|pocket/.test(item.id) && p.apart && parts === 2 ? 2 : 1;
  if (s.status() !== 'NoError' || parts !== want) fail(item.id, what, s.status(), parts + ' pieces instead of ' + want, JSON.stringify(p));
  return { s, ms, tri: s.numTri() };
}

function printable(s) {
  const m = s.getMesh(), z = s.boundingBox().min[2], pos = new Float32Array(m.triVerts.length * 3);
  m.triVerts.forEach((v, i) => { const q = v * m.numProp; pos[i * 3] = m.vertProperties[q]; pos[i * 3 + 1] = m.vertProperties[q + 2] - z; pos[i * 3 + 2] = -m.vertProperties[q + 1]; });
  const r = MM_PRINT_CHECK.check([{ name: 'part', positions: pos }], {});
  return r.ok ? 'ok' : r.issues.map(x => `${x.severity} ${x.kind} ${(x.area || 0).toFixed(0)} mm2`).join('; ');
}

for (const item of set.items) {
  if (only.length && !only.includes(item.id)) continue;
  const d = base(item), first = look(item, d, 'default');
  if (!first) continue;
  let worst = first.ms, tri = first.tri;
  const go = (p, what) => { const r = look(item, p, what); if (r) { worst = Math.max(worst, r.ms); tri = Math.max(tri, r.tri); r.s.delete(); } };
  for (const f of item.fields) (f.options ? f.options.map(o => o[0]) : [f.min, f.max]).forEach(v => go({ ...d, [f.k]: v }, f.k + '=' + v));
  if (item.old) go({ ...d, ...item.old }, 'old');
  for (let i = 0; i < N; i++) go(Object.fromEntries(item.fields.map(f => [f.k, f.options ? f.options[Math.floor(rnd() * f.options.length)][0] : +(f.min + Math.round(rnd() * (f.max - f.min) / f.step) * f.step).toFixed(3)])), 'random');
  const b = first.s.boundingBox(), size = b.max.map((v, k) => (v - b.min[k]).toFixed(1)).join(' x ');
  const note = item.hole ? '' : printable(first.s);
  console.log(item.id.padEnd(10), size.padEnd(20), `${first.tri} tris, slowest ${worst.toFixed(0)} ms, most ${tri} tris`, note);
  if (!item.hole) for (const f of item.fields.filter(x => x.options)) for (const [v] of f.options) {      // every option, printed as added
    const r = v === d[f.k] ? 'ok' : printable(item.solid({ ...d, [f.k]: v }));
    if (r !== 'ok') console.log('  note', item.id, f.k + '=' + v, r);
  }
}

if (!only.length || only.includes('fit')) {
  const hit = (a, b) => a.intersect(b).volume(), say = (ok, what, v) => { console.log(ok ? '  ok  ' : '  FAIL', what, v); if (!ok) bad++; };
  // Gears: one gear standing still, the other rolled round through one tooth at the right distance.
  for (const [a, b, m] of [[20, 20, 2], [8, 30, 2], [6, 6, 3], [60, 12, 1]]) for (const cutKind of ['straight', 'herring']) {
    const A = make('gear', { teeth: a, module: m, cut: cutKind, body: 'solid', hub: 0 }), flat = make('gear', { teeth: b, module: m, cut: cutKind, body: 'solid', hub: 0 });
    const B = cutKind === 'herring' ? flat.mirror([0, 1, 0]) : flat;      // the partner is the mirror image, or the same gear turned over
    let v = 0;
    for (let i = 0; i < 6; i++) { const t = i / 6 * 360 / a; v = Math.max(v, hit(A.rotate([0, 0, t]), B.rotate([0, 0, 180 + 180 / b - t * a / b]).translate([(a + b) * m / 2, 0, 0]))); }
    say(v < 0.02, `gears ${a} + ${b} teeth, size ${m}, ${cutKind}: overlap`, v.toFixed(3) + ' mm3');
  }
  for (const cutKind of ['straight', 'herring']) {
    const m = 2, a = 20, R = make('rack', { cut: cutKind }), A = make('gear', { cut: cutKind, body: 'solid', hub: 0 }), y = 5 + 1.25 * m + a * m / 2;
    let v = 0, back = 0;
    for (let i = 0; i < 6; i++) { const t = i / 6 * 360 / a, s = -t * Math.PI / 180 * a * m / 2; const g = A.rotate([0, 0, -90 + t]).translate([s, y, 0]); v = Math.max(v, hit(g, R)); back = Math.max(back, hit(g.translate([1, 0, 0]), R)); }
    say(v < 0.02 && back > 1, `gear on rack, ${cutKind}: overlap`, v.toFixed(3) + ' mm3, teeth engage ' + (back > 1));
  }
  for (const thread of ['chunky', 'metric']) for (const size of [6, 10, 20]) {
    const B = make('bolt', { size, thread, head: 'none', len: 40 }), Nt = make('nut', { size, thread }), P = thread === 'metric' ? { 6: 1, 10: 1.5, 20: 3 }[size] : Math.max(1.6, Math.min(4, size * 0.2));
    // turn the nut on: some angle must fit freely, and pulling it straight off half a turn must not
    let least = 1e9, most = 0;
    for (let i = 0; i < 24; i++) { const v = hit(B, Nt.rotate([0, 0, i * 15]).translate([0, 0, 15])); least = Math.min(least, v); most = Math.max(most, v); }
    say(least < 0.01 && most > 2, `bolt and nut ${size} ${thread} (pitch ${P}):`, `free ${least.toFixed(3)}, holds ${most.toFixed(1)} mm3`);
  }
  for (const p of [{}, { knuckles: 3, leaf: 40, long: 30 }, { thick: 6, knuckles: 9, long: 120 }, { thick: 2, long: 20 }]) {
    const H = make('hinge', p), R = Math.max(p.thick || 3, (p.thick || 3) / 2 + 2), two = H.decompose().filter(q => q.volume() > 1).sort((a, b) => a.boundingBox().min[0] - b.boundingBox().min[0]);
    let v = 0;
    for (let a = 0; a <= 180; a += 15) v = Math.max(v, hit(two[0], two[1].translate([0, 0, -R]).rotate([0, -a, 0]).translate([0, 0, R])));
    const pull = Math.min(hit(two[0], two[1].translate([0, 1.5, 0])), hit(two[0], two[1].translate([1.5, 0, 0])), hit(two[0], two[1].translate([0, 0, 1.5])));
    say(two.length === 2 && two[0].minGap(two[1], 3) > 0.34 && v < 0.01 && pull > 0.1, `hinge ${JSON.stringify(p)}: closes with overlap`, `${v.toFixed(3)} mm3, gap ${two[0].minGap(two[1], 3).toFixed(2)} mm, held ${pull.toFixed(1)}`);
  }
  for (const p of [{}, { wide: 100, deep: 30, wall: 1.2, round: 0, cols: 2, rows: 2 }, { wall: 5, round: 20 }]) for (const foot of ['flat', 'stack']) {
    const q = { wide: 60, deep: 45, wall: 2, round: 6, ...p }, B = make('tray', { ...p, tall: 28, foot }), top = m => m.rotate([180, 0, 0]);
    const plug = top(make('lid', { ...q, style: 'plug' })).translate([0, 0, 28 + 2]), cap = top(make('lid', { ...q, style: 'cap' })).translate([0, 0, 28 + 2]);
    say(hit(B, plug) < 0.01 && hit(B, cap) < 0.01, `lids on box ${JSON.stringify(p)} ${foot}: overlap`, hit(B, plug).toFixed(3) + ' / ' + hit(B, cap).toFixed(3));
    if (foot === 'stack') { let z = 28; while (z > 15 && hit(B, B.translate([0, 0, z])) < 0.01) z -= 0.1; say(z < 27 && z > 24, '  stacks, sinking in by', (28 - z).toFixed(1) + ' mm'); }
  }
}
console.log(bad ? bad + ' problems' : 'All good');
process.exit(bad ? 1 : 0);
