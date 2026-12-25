#!/usr/bin/env node
// Checks the item clicker's mechanism on every item, in numbers: node tools/item-clicker/check.mjs
//  1. The click: the cap goes down the full 4 mm without touching the body, the switch housing or the plate, at every slider end.
//  2. The cap keeps enough wall over the switch room.
//  3. The rules for pieces: places are found on every item, and nothing accepted reaches the button, the switch or another piece.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url)), read = (f) => readFileSync(join(here, f), 'utf8');
const kit = read('../flexi-v2/kit.js');
const L = new Function(kit.slice(0, kit.indexOf('      // ---- Print-in-place ball joint')) + read('parts.js') + read('shapes.js') + '\nreturn { build, design, ITEMS, KINDS, seat, fits, hollow, inHull, inRoot, hull, root, local, PLATE, TOP, CAPZ, TRAVEL };')();
const { ITEMS, KINDS, PLATE, TOP, CAPZ, TRAVEL } = L, hyp = Math.hypot;
let failed = 0;
const bad = (...a) => { failed++; console.log('  FAIL', ...a); };
function params(i, more) {
  const p = { item: i, size: 100, dome: 100, texture: 100, extras: 100, face: 0, skin: 0, stem: 1, peg: 0, pieces: [] };
  for (const q of ITEMS) for (const s of q.own) p[q.id + '_' + s[0]] = s[6];
  return Object.assign(p, more);
}
function housing(x, y, z) { // distance out of the switch housing's top part, z above the plate; drawn a little fuller than a real one
  if (z > 6.6 || z < -0.01) return 9;
  const t = Math.max(0, z - 1) / 5.6, hx = z < 1 ? 7.8 : 7.6 - 1.3 * t, hy = z < 1 ? 7.8 : 7.6 - 0.8 * t, c = 0.7, a = Math.abs(x) - hx + c, b = Math.abs(y) - hy + c, out = Math.min(Math.max(a, b), 0) + hyp(Math.max(a, 0), Math.max(b, 0)) - c;
  return Math.max(out, Math.min(3.7 - Math.abs(x), 3.3 - Math.abs(y))); // the opening that the stem moves in
}
for (let i = 0; i < ITEMS.length; i++) {
  const it = ITEMS[i], sets = [{}];
  for (const dome of [80, 140]) for (const size of [90, 130]) sets.push({ dome, size });
  for (const s of it.own) sets.push({ [it.id + '_' + s[0]]: s[3] }, { [it.id + '_' + s[0]]: s[4] });
  let side = 9, under = 9, wall = 9, spots = '';
  for (const o of sets) {
    const p = params(i, o), D = L.design(p), r = L.build(p, true);
    for (const e of r.entries) {
      if (e.bone !== 'cap') continue;
      const t = e.tris;
      for (let k = 0; k < t.length; k += 3) {
        const x = t[k], y = -t[k + 2], z = t[k + 1], q = hyp(x, y);
        for (let d = 0; d <= TRAVEL; d++) {
          const h = z - d;
          if (h < TOP + 1.2) side = Math.min(side, q < D.well ? D.well - q : Math.max(D.solid(x, y, h), D.hole(x, y, h)));
          if (e.name !== 'socket') under = Math.min(under, housing(x, y, h - PLATE), h - PLATE); else if (Math.abs(x) < 3.7 && Math.abs(y) < 3.3) under = Math.min(under, 3.7 - Math.abs(x), 3.3 - Math.abs(y));
        }
      }
    }
    // wall over the switch room: from each point of its ceiling to the outside
    for (let q = 3; q < 10.4; q += 0.4) for (let a = 0; a < 24; a++) {
      const x = q * Math.cos(a * Math.PI / 12), y = q * Math.sin(a * Math.PI / 12); let z = 0;
      while (z < 14 && L.hollow(x, y, z) < 0) z += 0.05;
      wall = Math.min(wall, -Math.min(...D.cap.map((l) => l.f(x, y, z))));
    }
  }
  if (side < 0.35) bad(it.id, 'cap to well only', side.toFixed(2)); if (under < 0.25) bad(it.id, 'cap to switch only', under.toFixed(2)); if (wall < 0.8) bad(it.id, 'cap wall', wall.toFixed(2));
  for (const size of [90, 100, 130]) {
    const p = params(i, { size }), D = L.design(p); let n = 0;
    for (const K of KINDS) {
      const ok = [];
      for (let a = 0; a < 48; a++) for (const reach of [18, 24, 30, 40, 52]) for (const n0 of [[0, 0, 1], [Math.cos(a * Math.PI / 24), Math.sin(a * Math.PI / 24), 0]]) {
        const S = L.seat(D, { k: K.id, p: [reach * Math.cos(a * Math.PI / 24), reach * Math.sin(a * Math.PI / 24), n0[2] ? TOP : 9], n: n0, turn: a * 7 });
        if (L.fits(D, S, ok)) continue;
        ok.push(S);
        for (const q of L.hull(S)) if (q[2] > PLATE && hyp(q[0], q[1]) < D.well + 1) bad(it.id, K.id, 'reaches over the button');
        for (let b = 0; b < 16 && K.peg; b++) for (const d of [0, 3, 6, 8.5]) { // the socket's shell keeps out of the well and the switch room
          const c = 4.8 * Math.cos(b * Math.PI / 8), s = 4.8 * Math.sin(b * Math.PI / 8), q = [0, 1, 2].map((j) => S.o[j] + S.u[j] * c + S.w[j] * s - S.n[j] * d);
          if (D.hole(...q) > -0.4) bad(it.id, K.id, 'socket meets the switch room', D.hole(...q).toFixed(2));
        }
      }
      if (!ok.length && size > 90) spots += ' no place for ' + K.id + ' at ' + size + '%;';
      n += ok.length;
    }
    spots += ' ' + size + '%: ' + n;
  }
  console.log(it.id.padEnd(11), 'gap to well', side.toFixed(2), ' to switch', under.toFixed(2), ' thinnest cap wall', wall.toFixed(2), ' places', spots);
}
console.log(failed ? failed + ' failures' : 'all clear');
process.exit(failed ? 1 : 0);
