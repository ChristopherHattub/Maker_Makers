#!/usr/bin/env node
// Checks the house builder without a browser: every piece watertight, and the print check on each piece by itself.
// Names the part nearest to each problem. Needs: npm install --no-save three@0.128.0
// Usage: node tools/bird-house/check.mjs [starters] [ways] [decks] [kinds] [roofs] [skins] [cuts] [bits] [sizes] [random=N]   (no words: everything)
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';

const root = new URL('../../', import.meta.url), read = (f) => readFileSync(new URL(f, root), 'utf8');
const THREE = createRequire(import.meta.url)(new URL('node_modules/three/build/three.min.js', root).pathname);
const window = { THREE };
vm.runInNewContext(read('programs/shared/print-check.js'), { window, Math, Date });
const src = ['shapes', 'house', 'assemble', 'balcony', 'catalog'].map((f) => read(`tools/bird-house/${f}.js`)).join('\n');
const H = new Function('window', `${read('programs/shared/parts-bird-house.js')}\n${src}\nT3 = window.THREE;\nreturn { S, STARTERS, BLOCKS, ROOFS, COVERS, SKINS, CUTS, PART, COLORS, clearAll, addBlock, addRoof, addBit, onWall, onRoof, onGround, assemble, forget };`)(window);
const base = { cell: 56, height: 58, inside: 0, base: 1, eave: 7, wall: 3, fit: 0.3, drain: 1 };
let bad = 0, seen = 0;

function edges(pos) {
  const ids = new Map(), n = new Map();
  let open = 0, multi = 0;
  const id = (i) => { const k = `${Math.round(pos[i] / 1e-3)},${Math.round(pos[i + 1] / 1e-3)},${Math.round(pos[i + 2] / 1e-3)}`; if (!ids.has(k)) ids.set(k, ids.size); return ids.get(k); };
  for (let i = 0; i < pos.length; i += 9) {
    const v = [id(i), id(i + 3), id(i + 6)];
    if (v[0] === v[1] || v[1] === v[2] || v[0] === v[2]) continue;
    for (let k = 0; k < 3; k++) { const e = v[k] * 1e6 + v[(k + 1) % 3]; n.set(e, (n.get(e) || 0) + 1); }
  }
  for (const [e, c] of n) { if (c > 1) multi++; else if (!n.get((e % 1e6) * 1e6 + Math.floor(e / 1e6))) open++; }
  return { open, multi };
}
function nearest(entries, x, y, z) {
  const near = entries.map((e) => { let d = 1e9; for (let i = 0; i < e.pos.length; i += 3) d = Math.min(d, Math.hypot(e.pos[i] - x, e.pos[i + 1] - y, e.pos[i + 2] - z)); return { d, e }; }).sort((a, b) => a.d - b.d);
  return near.slice(0, 3).map((q) => `${q.e.name}${q.e.bit ? '=' + q.e.bit.type : ''}(${q.d.toFixed(1)})`).join(' ');
}
const cache = new WeakMap();
function run(label, p, only) {
  const P = H.assemble({ ...base, ...p }), out = [];
  H.forget();
  if (P.lost && !/^random/.test(label)) out.push(`  ${P.lost} parts have no place, such as ${JSON.stringify(P.last)}`);
  for (const pc of P.pieces) {
    if (only && !only.test(pc.id)) continue;
    seen++;
    for (const e of pc.entries) {
      let r = cache.get(e.pos);
      if (!r) { r = edges(e.pos); r.nan = e.pos.some((v) => !Number.isFinite(v)); cache.set(e.pos, r); }
      if (r.open || r.multi || r.nan || !e.pos.length) out.push(`  ${pc.name} ${e.name}${e.bit ? '=' + e.bit.type : ''}: open ${r.open}, shared ${r.multi}${r.nan ? ', NaN' : ''}${e.pos.length ? '' : ', empty'}`);
    }
    const r = window.MM_PRINT_CHECK.check(pc.entries.map((e) => ({ positions: e.pos })), { spots: true });
    if (r.skipped) out.push(`  ${pc.name}: print check skipped, too big`);
    if (r.ok) continue;
    out.push(`  ${pc.name}: ` + r.issues.map((i) => `${i.severity} ${i.kind} ${i.area.toFixed(0)} at y ${i.y0.toFixed(0)}-${i.y1.toFixed(0)}`).join(', '));
    (r.spots || []).slice(0, 5).forEach((s) => out.push(`     ${s.area.toFixed(0)} mm2 at ${s.x.toFixed(1)}, ${s.y.toFixed(1)}, ${s.z.toFixed(1)}: ${nearest(pc.entries, s.x, s.y, s.z)}`));
  }
  if (out.length) { bad++; console.log(label + '\n' + out.join('\n')); }
}
function wallsBetween(a, b) { // how many surfaces a bird meets on the way from the middle of one block to the middle of the other, on both floors
  const P = H.assemble({ ...base }), A = P.centre(...a), B = P.centre(...b), ray = new THREE.Ray(), t = [0, 1, 2].map(() => new THREE.Vector3()), hit = new THREE.Vector3(), far = Math.hypot(B[0] - A[0], B[1] - A[1]);
  let n = 0;
  for (const pc of P.pieces.filter((q) => q.level !== undefined)) {
    ray.origin.set(A[0] + 0.21, 25.3, A[1] + 0.13); ray.direction.set((B[0] - A[0]) / far, 0, (B[1] - A[1]) / far);
    for (const e of pc.entries) for (let i = 0; i < e.pos.length; i += 9) { t.forEach((v, k) => v.fromArray(e.pos, i + k * 3)); if (ray.intersectTriangle(t[0], t[1], t[2], false, hit) && hit.distanceTo(ray.origin) < far) n++; }
  }
  return n;
}
const want = process.argv.slice(2), on = (k) => !want.length || want.some((w) => w.split('=')[0] === k);
const share = (want.find((w) => /^share=/.test(w)) || 'share=0/1').slice(6).split('/').map(Number); // bits share=0/3: a third of the parts, to run side by side
if (on('starters')) H.STARTERS.forEach((s) => { H.clearAll(); s.make(); run(s.name, { base: s.base, inside: s.inside || 0 }); });
if (on('sizes')) H.STARTERS.slice(0, 5).forEach((s, i) => { [{ cell: 48, height: 52 }, { cell: 72, height: 76, wall: 5 }, { eave: 14, fit: 0.45 }, { eave: 2, fit: 0.15, wall: 4 }].forEach((q, k) => { if ((i + k) % 2) return; H.clearAll(); s.make(); run(`${s.name} ${JSON.stringify(q)}`, { base: s.base, ...q }); }); });
if (on('ways')) { // everything next to everything, on two floors: which rooms open into each other, and does it print
  for (const a of Object.keys(H.BLOCKS).filter((_, i) => i % share[1] === share[0])) for (const b in H.BLOCKS) for (const d of [[2, 1], [1, 0]]) { H.clearAll(); H.addBlock(a, 1, 1, { skin: 'brick' }); H.addBlock(b, d[0], d[1], { skin: 'siding', color: '#d9483f' }); H.addBlock(a, 1, 1); H.addBlock(b, d[0], d[1], { skin: 'logs' }); run(`${a} beside ${b} (${d})`, {}); if (a !== 'feeder' && b !== 'feeder') { const w = wallsBetween([1, 1], d); if (w) { bad++; console.log(`${a} beside ${b} (${d}): ${w} walls in the way`); } } }
  H.clearAll(); for (let i = 0; i < 9; i++) if (i !== 4) H.addBlock('room', i % 3, Math.floor(i / 3)); for (let i = 0; i < 9; i++) if (i !== 4) H.addBlock('room', i % 3, Math.floor(i / 3)); run('ring of rooms', {});
  H.clearAll(); H.addBlock('porch', 0, 1); H.addBlock('room', 1, 1); H.addBlock('tower', 2, 1); H.addBlock('gazebo', 2, 2); H.addBlock('tower', 2, 0); H.addBlock('tower', 3, 1); [0, 1, 2, 3].forEach((x) => H.addBlock('room', x, 1)); run('mixed row', {});
}
if (on('decks')) for (const id of ['balcony', 'balcony_round', 'balcony_long', 'balcony_castle'].filter((_, i) => i % share[1] === share[0])) {
  for (const size of [60, 100, 150]) {
    H.clearAll(); const a = H.addBlock('room', 1, 1), a2 = H.addBlock('room', 1, 1), a3 = H.addBlock('room', 1, 1, { skin: 'logs' }), t = H.addBlock('tower', 3, 1), t2 = H.addBlock('tower', 3, 1), t3 = H.addBlock('tower', 3, 1), t4 = H.addBlock('gazebo', 3, 1);
    [[a, 0, 0.3], [a2, 0, -0.3], [a2, 3, 0], [a3, 2, 0], [t, 0, 0], [t2, 0, 0], [t3, 0, 0.7], [t4, 0, 0]].forEach((q) => H.addBit(id, H.onWall(q[0], q[1], q[2], 0), { size }));
    H.addBit('hole_round', H.onWall(a, 0, 0, 0.45)); H.addBit('hole_round', H.onWall(a2, 0, 0, 0.45)); H.addRoof('gable', 1, 1); H.addRoof('witch', 3, 1); run(`${id} ${size}%`, {});
  }
  H.clearAll(); const l = [[0, 1], [1, 1], [1, 0]].map((q) => H.addBlock('room', q[0], q[1])), u = [[0, 1], [1, 1], [1, 0]].map((q) => H.addBlock('room', q[0], q[1], { skin: 'boards' }));
  [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [0, 3], [0, 2]].forEach((q) => { H.addBit(id, H.onWall(u[q[0]], q[1], 0, 0)); H.addBit(id, H.onWall(l[q[0]], q[1], 0, 0)); }); H.addRoof('gable', 0, 1); run(`${id} all round`, { cell: 64 });
}
if (on('kinds')) for (const a in H.BLOCKS) for (const b in H.BLOCKS) { H.clearAll(); H.addBlock(a, 1, 1); H.addBlock(b, 1, 1); H.addBlock(b, 2, 1); H.addBlock(a, 2, 1); H.addRoof('gable', 1, 1); H.addRoof('hip', 2, 1); run(`${b} on ${a}`, {}); }
if (on('roofs')) for (const r in H.ROOFS) {
  for (const [kind, w, d] of [['room', 1, 1], ['room', 2, 1], ['room', 3, 2], ['tower', 1, 1]]) { H.clearAll(); for (let x = 0; x < w; x++) for (let z = 0; z < d; z++) H.addBlock(kind, x, z); H.addRoof(r, 0, 0); run(`${r} ${kind} ${w}x${d}`, {}, /^roof/); }
  if (H.ROOFS[r].deck) continue;
  for (const c in H.COVERS) { H.clearAll(); H.addBlock('room', 0, 0); H.addRoof(r, 0, 0, { cover: c }); run(`${r} with ${c}`, {}, /^roof/); }
}
if (on('skins')) for (const k in H.SKINS) for (const cut of ['hole_round', 'hole_arch', 'hole_window']) { H.clearAll(); const L = [[0, 1], [1, 1], [1, 0]].map(([x, z]) => H.addBlock('room', x, z, { skin: k })), t = H.addBlock('tower', 3, 1, { skin: k }), up = H.addBlock('room', 1, 1, { skin: k }); H.addBit(cut, H.onWall(L[0], 0, 0.5, 0.45)); H.addBit(cut, H.onWall(t, 0, 0.2, 0.45)); H.addBit(cut, H.onWall(up, 1, 0, 0.45)); run(`${k} walls, ${cut}`, {}); }
if (on('cuts')) for (const c in H.CUTS) for (const size of [50, 100, 160]) { H.clearAll(); const a = H.addBlock('room', 1, 1), t = H.addBlock('tower', 3, 1); [0.1, 0.5, 0.95].forEach((v, k) => H.addBit(c, H.onWall(a, k, -0.4 + v * 0.8, v), { size })); H.addBit(c, H.onWall(t, 0, 0, 0.5), { size }); run(`${c} ${size}%`, {}); }
if (on('bits')) for (const id of Object.keys(H.PART).filter((_, i) => i % share[1] === share[0])) {
  const d = H.PART[id];
  for (const size of [60, 100, 150]) {
    H.clearAll();
    const a = H.addBlock('room', 1, 1), t = H.addBlock('tower', 3, 1), r = H.addRoof('gable', 1, 1), r2 = H.addRoof('dome', 3, 1);
    if (d.on.includes('wall')) { H.addBit(id, H.onWall(a, 0, 0, 0.45), { size }); H.addBit(id, H.onWall(t, 0, 0, 0.45), { size }); }
    if (d.on.includes('roof')) { H.addBit(id, H.onRoof(r, 0.2, 0.25), { size, turn: 30 }); H.addBit(id, H.onRoof(r2, 0.1, 0.1), { size }); }
    if (d.on.includes('ground')) H.addBit(id, H.onGround(0, 1.2), { size, turn: 20 });
    run(`${id} ${size}%`, {});
  }
}
const many = (want.find((w) => /^random=/.test(w)) || '').split('=')[1] || (want.length ? 0 : 25);
for (let n = 1; n <= many; n++) { // random houses, the way a child would build them
  let q = n * 7919; const r = () => (q = (q * 16807) % 2147483647) / 2147483647, pick = (o) => { const l = Array.isArray(o) ? o : Object.keys(o); return l[Math.floor(r() * l.length)]; };
  H.clearAll();
  const N = 2 + Math.floor(r() * 9), skins = [pick(H.SKINS), pick(H.SKINS)];
  for (let i = 0; i < N; i++) { const x = Math.floor(r() * 4), z = Math.floor(r() * 3); if (H.S.blocks.filter((b) => b.x === x && b.z === z).length < 5) H.addBlock(r() < 0.65 ? 'room' : pick(H.BLOCKS), x, z, { skin: pick(skins) }); }
  const cols = [...new Set(H.S.blocks.map((b) => b.x + ',' + b.z))];
  cols.forEach((c) => { if (r() < 0.75) H.addRoof(pick(H.ROOFS), +c[0], +c[2], { cover: r() < 0.3 ? pick(H.COVERS) : null, turn: r() < 0.3 }); });
  for (let i = 0; i < 16; i++) { const cut = r() < 0.35, id = cut ? pick(H.CUTS) : pick(H.PART), on2 = cut ? ['wall'] : H.PART[id].on.split(' '), where = pick(on2), size = 60 + Math.floor(r() * 90); if (where === 'wall') H.addBit(id, H.onWall(pick(H.S.blocks), Math.floor(r() * 4), r() - 0.5, r()), { size }); else if (where === 'roof') { if (H.S.roofs.length) H.addBit(id, H.onRoof(pick(H.S.roofs), r() * 1.4 - 0.7, r() * 1.4 - 0.7), { size, turn: r() * 360 }); } else H.addBit(id, H.onGround(r() * 4 - 2, 1.2 + r() * 0.8), { size, turn: r() * 360 }); }
  run(`random ${n}`, { inside: r() < 0.3 ? 1 : 0, base: r() < 0.7 ? 1 : 0, cell: 48 + Math.floor(r() * 24) });
}
console.log(`${seen} pieces checked, ${bad} houses with notes`);
