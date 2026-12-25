#!/usr/bin/env node
// Print check of the mixes that check.mjs does not try: every charm with a border, in badges and with hats, every face with every hat, names and small sizes.
// Usage: node tools/clog-v2/sweep.mjs <clog-charm-maker|clog-faceplate-maker> [--shard 1/4]
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const root = new URL('../../', import.meta.url), name = process.argv[2], i0 = process.argv.indexOf('--shard'), [shard, shards] = (i0 > 0 ? process.argv[i0 + 1] : '1/1').split('/').map(Number);
const html = readFileSync(new URL('programs/' + name + '.html', root), 'utf8'), win = {}, pc = {};
vm.runInNewContext(html.match(/<script>\s*([\s\S]*?)<\/script>\s*<script src="shared\/export/)[1], { window: win, document: {}, console });
vm.runInNewContext(readFileSync(new URL('programs/shared/print-check.js', root), 'utf8'), { window: pc });
const cfg = win.MM_GENERATOR, base = Object.fromEntries(cfg.parameters.map((p) => [p.key, p.value])), n = (k) => cfg.parameters.find((p) => p.key === k).options.length, jobs = [];
if (name === 'clog-charm-maker') {
  ['animal', 'treat', 'nature', 'fun'].forEach((k, group) => { for (let i = 0; i < n(k); i++) for (const v of [{}, { back: 1 }, { back: 2 + i % 8 }, { hat: 1 + i % 10 }, { hat: 1 + (i + 5) % 10, back: 1 }, { hat: 1 + (i + 3) % 10, back: 2 + (i + 4) % 8 }, { size: 23, back: 1 }, { size: 42 }, { size: 23 }]) jobs.push({ group, [k]: i, ...v }); });
  for (const word of ['ABCDEFGHI', 'JKLMNOPQR', 'STUVWXYZ', '0123456789', '!?&+\u2665\u2605']) for (const v of [{}, { back: 4 }, { size: 23 }, { size: 42 }]) jobs.push({ group: 4, word, ...v });
} else {
  for (let face = 0; face < n('face'); face++) for (let hat = 0; hat < n('hat'); hat++) jobs.push({ face, hat, mouth: hat % 6, eyes: (hat + face) % 12, size: [3, 0, 4][hat % 3], name: ['', 'MIA', 'BIRTHDAY', 'GO \u2665'][(hat + face) % 4] });
}
let bad = 0;
jobs.forEach((v, i) => {
  if (i % shards !== shard - 1) return;
  const p = { ...base, ...v }, list = cfg.printMeshes(p, {}, cfg.build(p, {})), r = pc.MM_PRINT_CHECK.check(list, cfg.printCheckOptions || {}), l = r.issues.filter((q) => q.kind !== 'thin');
  if (!l.length) return;
  bad++; const who = (r.spots || []).sort((a, b) => b.area - a.area).slice(0, 3).map((s) => { let best = 1e9, w = ''; for (const e of list) for (let k = 0; k < e.positions.length; k += 3) { const d = (e.positions[k] - s.x) ** 2 + (e.positions[k + 1] - s.y) ** 2 + (e.positions[k + 2] - s.z) ** 2; if (d < best) { best = d; w = e.name; } } return w + ' y=' + s.y.toFixed(1) + ' ' + Math.round(s.area) + 'mm2'; });
  console.log(JSON.stringify(v), l.map((q) => q.severity + ' ' + q.kind + ' ' + Math.round(q.area)).join(', '), who.join(' | '));
});
console.log(bad + ' of ' + jobs.filter((_, i) => i % shards === shard - 1).length + ' mixes flagged');
