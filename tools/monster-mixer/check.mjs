#!/usr/bin/env node
// Print check of random monsters, built like the page builds them.
//   node tools/monster-mixer/check.mjs [first seed] [count] [parts]    parts: instead, one monster per part, so that every part is tried
import { readFileSync } from 'node:fs';
const root = new URL('../../', import.meta.url), read = (f) => readFileSync(new URL(f, root), 'utf8');
export const FILES = ['tools/flexi-v2/kit.js', 'tools/animals-v2/figure.js', 'tools/monster-mixer/models.js', 'tools/monster-mixer/parts.js', 'tools/monster-mixer/monster.js', 'tools/flexi-v2/mesher.js'];
const store = {}; new Function('window', read('programs/shared/models-monster.js'))(store);
export const kit = new Function('MODEL_DATA', FILES.map(read).join('\n') + '\nreturn { SETS, MOUTHS, randomMonster, buildMonster, monsterName, monsterTitle, weirdness, layout, pack, colorsOf };')(store.MM_MONSTER_MODELS);
const win = {}; new Function('window', read('programs/shared/print-check.js'))(win);
export function closedMesh(p) { // every edge is used as often one way as the other
  const e = new Map(), key = (i) => Math.round(p[i] * 1e4) + ',' + Math.round(p[i + 1] * 1e4) + ',' + Math.round(p[i + 2] * 1e4);
  for (let i = 0; i < p.length; i += 9) { const k = [key(i), key(i + 3), key(i + 6)]; if (k[0] === k[1] || k[1] === k[2] || k[0] === k[2]) continue; for (let j = 0; j < 3; j++) { const a = k[j], b = k[(j + 1) % 3], s = a < b ? 1 : -1, n = s > 0 ? a + '|' + b : b + '|' + a; e.set(n, (e.get(n) || 0) + s); } }
  let bad = 0; e.forEach((v) => { if (v) bad++; }); return bad;
}
export function examine(p) {
  const made = kit.pack(kit.buildMonster(p, false), p), open = made.entries.filter((e) => closedMesh(e.positions)).map((e) => e.name);
  const r = (win.MM_PRINT_CHECK || globalThis.MM_PRINT_CHECK).check(made.entries.map((e) => ({ name: e.name, positions: e.positions })), {});
  return { open, issues: r.issues, spots: r.spots, made };
}
if (process.argv[1] && process.argv[1].endsWith('check.mjs')) {
  const from = +(process.argv[2] || 1), n = +(process.argv[3] || 10), jobs = [];
  if (process.argv[4] === 'parts') {
    let i = 0;
    for (const t of Object.keys(kit.SETS)) for (const k of Object.keys(kit.SETS[t])) {
      if (i++ % n !== from) continue; // `parts`: run number `from` of `n`
      const q = { k, s: 40 + i }, M = { pal: i % 4, mix: i, body: { k: 'blob', s: 3 }, heads: [{ k: 'round', s: 4, at: 0 }], arms: { L: [], R: [] }, legs: {}, seed: i };
      if (t === 'body') M.body = q; else if (t === 'head') M.heads = [Object.assign(q, { at: 0 })]; else if (t === 'arm') { M.arms.L = [q]; M.arms.R = [q]; } else if (t === 'leg') M.legs = { L: q, R: q }; else if (t === 'top') M.heads[0].top = q; else M[t] = q;
      jobs.push([t + ' ' + k, M]);
    }
  } else for (let s = from; s < from + n; s++) jobs.push(['#' + s, kit.randomMonster(s, 8 + s % 9)]);
  let bad = 0;
  for (const [label, M] of jobs) {
    const r = examine({ monster: M, base: 1 + label.length % 3, plaque: 1, name: kit.monsterName(M), size: 100 }), red = r.issues.filter((i) => i.severity === 'error');
    if (red.length || r.open.length) bad++;
    if (red.length || r.open.length || process.argv.includes('-v')) console.log(label, r.open.length ? 'OPEN ' + r.open : '', red.map((i) => i.kind + ' ' + i.area.toFixed(0) + 'mm2 at ' + i.y0.toFixed(0) + '-' + i.y1.toFixed(0)).join('; '), process.argv.includes('-v') ? JSON.stringify((r.spots || []).slice(0, 4)) : '');
  }
  console.log(jobs.length + ' monsters, ' + bad + ' with a red print check');
}
