#!/usr/bin/env node
// Checks holiday generators over every look, every option (not the colour schemes) and both ends of every slider: closed surfaces, floating parts, overhangs (and on which piece).
// Usage: node tools/holiday/check.mjs name [name ...] [--looks] [key=value ...]      Runs four processes at a time. Needs three@0.128.0 for the flat pages.
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = new URL('../../', import.meta.url), args = process.argv.slice(2), at = args.indexOf('--shard'), shard = at < 0 ? null : args.splice(at, 2)[1].split('/').map(Number);
const fixed = Object.fromEntries(args.filter((a) => /^\w+=/.test(a)).map((a) => { const [k, v] = a.split(/=(.*)/s); return [k, isNaN(+v) || v === '' ? v : +v]; })), names = args.filter((a) => !/=|^--/.test(a));
if (!shard) { // start the workers, print what they say
  const N = Object.keys(fixed).length ? 1 : 4, jobs = names.flatMap((n) => Array.from({ length: N }, (_, i) => [n, i + 1])), out = {};
  let bad = 0;
  await Promise.all([0, 1, 2, 3].map(async () => {
    while (jobs.length) {
      const [n, i] = jobs.shift(), p = spawn(process.execPath, [fileURLToPath(import.meta.url), n, ...args.filter((a) => /=|^--/.test(a)), '--shard', i + '/' + N]); let text = '';
      p.stdout.on('data', (d) => { text += d; }); p.stderr.on('data', (d) => { text += d; });
      const code = await new Promise((r) => p.on('close', r)); if (code) bad++;
      (out[n] = out[n] || []).push(text);
      if (out[n].length === N) { const lines = out[n].join('').split('\n').filter(Boolean), sum = lines.filter((l) => l.startsWith('=')), rest = lines.filter((l) => !l.startsWith('=')); console.log(n + ': ' + sum.reduce((a, l) => a + +l.split(' ')[1], 0) + ' variants, slowest ' + Math.max(...sum.map((l) => +l.split(' ')[2])) + ' ms' + (rest.length ? '' : ', all clean')); const by = {}; rest.forEach((l) => { const k = l.slice(21) || l; (by[k] = by[k] || []).push(l.slice(0, 20).trim()); }); Object.entries(by).forEach(([k, v]) => console.log('   ' + v.slice(0, 6).join(', ') + (v.length > 6 ? ' +' + (v.length - 6) : '') + ' ' + k.slice(0, 260))); }
    }
  }));
  process.exit(bad ? 1 : 0);
}
const html = readFileSync(new URL('programs/' + names[0] + '.html', root), 'utf8'), script = html.match(/<script>\s*([\s\S]*?)<\/script>\s*<script src="shared\/export/)[1], win = {}, pc = {};
const pre = [...html.matchAll(/<script src="(shared\/(?:fonts|parts|models)-[\w-]+\.js)"><\/script>/g)].map((m) => readFileSync(new URL('programs/' + m[1], root), 'utf8')).join('\n');
let THREE; try { THREE = createRequire(import.meta.url)('three'); } catch { /* only the flat pages need it */ }
win.THREE = THREE;
vm.runInNewContext(pre + '\n' + script, { window: win, document: {}, console, THREE, atob, setInterval() {}, setTimeout() {}, clearTimeout() {} });
vm.runInNewContext(readFileSync(new URL('programs/shared/print-check.js', root), 'utf8'), { window: pc });
const cfg = win.MM_GENERATOR, base = Object.assign({}, cfg.presets[0].values, ...cfg.parameters.map((p) => ({ [p.key]: p.value }))), key0 = Object.keys(fixed);
let jobs = key0.length ? [['given', fixed]] : cfg.presets.slice(1).map((p) => [p.label, p.values]);
if (!key0.length && !args.includes('--looks')) for (const p of cfg.parameters) {
  if (/^(c[A-Z].*|scheme)$/.test(p.key) || (p.showIf && p.showIf.name !== 'never' && !p.showIf(base))) continue;
  for (const v of p.options ? p.options.map((_, i) => p.min + i) : [p.min, p.max]) if (v !== base[p.key]) jobs.push([p.key + '=' + v, { [p.key]: v }]);
}
jobs = jobs.filter((j, i) => i % shard[1] === shard[0] - 1);
function closed(t) { // open or shared edges after welding to 0.001 mm
  const ids = new Map(), edges = new Map(); let bad = 0;
  const id = (i) => { const k = Math.round(t[i] * 1000) + ',' + Math.round(t[i + 1] * 1000) + ',' + Math.round(t[i + 2] * 1000); let v = ids.get(k); if (v === undefined) ids.set(k, v = ids.size); return v; };
  for (let i = 0; i < t.length; i += 9) {
    if (!(Math.abs(t[i] + t[i + 4] + t[i + 8]) < 1e9)) return -1;
    const v = [id(i), id(i + 3), id(i + 6)];
    if (v[0] === v[1] || v[1] === v[2] || v[0] === v[2]) continue;
    for (let k = 0; k < 3; k++) { const a = v[k] * 4194304 + v[(k + 1) % 3]; edges.set(a, (edges.get(a) || 0) + 1); }
  }
  for (const [e, n] of edges) if (n > 1 || !edges.has((e % 4194304) * 4194304 + Math.floor(e / 4194304))) bad++;
  return bad;
}
const seen = new Map(); let failed = 0, slow = 0;
for (const [label, v] of jobs) {
  const p = { ...base, ...v }, t0 = Date.now(), built = cfg.build(p, { THREE }), ms = Date.now() - t0, list = cfg.printMeshes && (!cfg.printActive || cfg.printActive(p)) ? cfg.printMeshes(p, {}, built) : built;
  let msg = ''; slow = Math.max(slow, ms);
  for (const e of list) { const t = e.positions, key = e.name + t.length + t[0] + t[t.length >> 1]; if (!seen.has(key)) seen.set(key, closed(t)); if (seen.get(key)) { msg += ' OPEN ' + e.name + ':' + seen.get(key); failed = 1; } }
  const r = pc.MM_PRINT_CHECK.check(list, cfg.printCheckOptions || {});
  for (const i of r.issues) if (i.kind !== 'thin' || args.includes('--thin')) msg += ' | ' + i.severity + ' ' + i.kind + ' ' + Math.round(i.area || 0) + 'mm2';
  if (msg) for (const s of (r.spots || []).sort((a, b) => b.area - a.area).slice(0, 4)) {
    let best = 1e9, who = '';
    for (const e of list) for (let i = 0; i < e.positions.length; i += 3) { const d = (e.positions[i] - s.x) ** 2 + (e.positions[i + 1] - s.y) ** 2 + (e.positions[i + 2] - s.z) ** 2; if (d < best) { best = d; who = e.name; } }
    msg += ' [' + who + ' ' + [s.x, s.y, s.z].map((q) => q.toFixed(0)) + ' ' + Math.round(s.area) + 'mm2]';
  }
  if (key0.length) msg += ' size ' + [0, 1, 2].map((c) => { let a = 1e9, b = -1e9; list.forEach((e) => { for (let i = c; i < e.positions.length; i += 3) { a = Math.min(a, e.positions[i]); b = Math.max(b, e.positions[i]); } }); return (b - a).toFixed(1); }).join(' x ') + ' ' + ms + 'ms';
  if (msg) console.log(label.padEnd(20), msg);
}
console.log('= ' + jobs.length + ' ' + slow);
process.exit(failed);
