#!/usr/bin/env node
// Checks a play food generator: every look, every option, both ends of every slider and some surprise mixes. Watertight, nothing floating, overhangs.
// Usage: node tools/food-v2/check.mjs <name> [--random 24] [--only text] [--on "key=value ..."] [key=value ...]      -v lists the clean ones too
// Works in as many processes as there are processors. --on tries everything from these settings instead of the defaults.
import { readFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = new URL('../../', import.meta.url), args = process.argv.slice(2), name = args[0];
const opt = (k) => { const i = args.indexOf('--' + k); return i < 0 ? null : args[i + 1]; };
if (!opt('shard')) {
  const n = Math.max(1, availableParallelism()), runs = [];
  for (let i = 0; i < n; i++) runs.push(new Promise((done) => { const c = spawn(process.execPath, [fileURLToPath(import.meta.url), ...args, '--shard', i + '/' + n], { stdio: ['ignore', 'pipe', 'inherit'] }); let t = ''; c.stdout.on('data', (d) => { t += d; }); c.on('close', (code) => done([t, code])); }));
  const all = await Promise.all(runs), lines = all.map((r) => r[0]).join('').split('\n').filter(Boolean), sum = lines.filter((l) => l.startsWith('#'));
  lines.filter((l) => !l.startsWith('#')).sort().forEach((l) => console.log(l));
  const tot = sum.map((l) => l.slice(1).split(' ').map(Number)).reduce((a, b) => a.map((v, i) => v + b[i]), [0, 0, 0, 0]);
  console.log(name + ': ' + tot[0] + ' variants, ' + tot[1] + ' not watertight or broken, ' + tot[2] + ' with print errors, ' + tot[3] + ' with warnings');
  process.exit(tot[1] || all.some((r) => r[1]) ? 1 : 0);
}
const [shard, shards] = opt('shard').split('/').map(Number), html = readFileSync(new URL('programs/' + name + '.html', root), 'utf8'), script = html.match(/<script>\s*([\s\S]*?)<\/script>\s*<script src="shared\/export/)[1], win = {}, pc = {};
vm.runInNewContext(script, { window: win, document: {}, console });
vm.runInNewContext(readFileSync(new URL('programs/shared/print-check.js', root), 'utf8'), { window: pc });
const cfg = win.MM_GENERATOR, base = Object.fromEntries(cfg.parameters.map((p) => [p.key, p.value]));
for (const a of (opt('on') || '').split(' ').filter(Boolean)) base[a.split('=')[0]] = +a.split('=')[1];
const fixed = Object.fromEntries(args.filter((a, i) => args[i - 1] !== '--on' && /^\w+=/.test(a)).map((a) => [a.split('=')[0], +a.split('=')[1]])), one = Object.keys(fixed).length;
let jobs = one ? [['given', fixed]] : opt('on') ? [['given', {}]] : cfg.presets.map((p) => [p.label, p.values]);
if (!one) for (const p of cfg.parameters) {
  if (/^c[A-Z]/.test(p.key) || (!p.options && p.showIf && !p.showIf(base))) continue;
  for (const v of p.options ? p.options.map((_, i) => i) : [p.min, p.max]) if (v !== base[p.key]) jobs.push([p.key + '=' + v, { [p.key]: v }]);
}
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
if (!one) for (let i = 0; i < +(opt('random') || 0); i++) { const v = {}; for (const p of cfg.parameters) if (!/^c[A-Z]/.test(p.key)) v[p.key] = p.options ? Math.floor(rnd() * p.options.length) : p.step >= 1 ? p.min + Math.round(rnd() * (p.max - p.min)) : p.min + rnd() * (p.max - p.min); jobs.push(['mix ' + Object.entries(v).map(([k, q]) => k + '=' + +q.toFixed(2)).join(' '), v]); }
jobs = jobs.filter((j) => !opt('only') || j[0].includes(opt('only'))).filter((j, i) => i % shards === shard);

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
const seen = new Map(); let broken = 0, errors = 0, warns = 0;
for (const [label, v] of jobs) {
  const p = { ...base, ...v }, t0 = Date.now(); let built, ms, list;
  try { built = cfg.build(p, {}); ms = Date.now() - t0; list = cfg.printMeshes ? cfg.printMeshes(p, {}, built) : built; } catch (e) { broken++; console.log(label, 'BROKEN', e.stack.split('\n').slice(0, 3).join(' ')); continue; }
  let msg = '', tris = 0;
  for (const e of list) {
    const t = e.positions, key = e.name + t.length + t[0] + t[t.length >> 1]; tris += t.length / 9;
    if (!seen.has(key)) seen.set(key, closed(t));
    if (seen.get(key)) msg += ' OPEN ' + e.name + ':' + seen.get(key);
  }
  if (msg) broken++;
  const r = pc.MM_PRINT_CHECK.check(list, cfg.printCheckOptions || {}), hard = r.issues.filter((i) => i.severity === 'error');
  if (hard.length) errors++; else if (r.issues.length) warns++;
  for (const i of r.issues) msg += ' | ' + i.severity + ' ' + i.kind + ' ' + Math.round(i.area || 0) + 'mm2';
  if (r.issues.some((i) => i.kind !== 'thin')) for (const s of (r.spots || []).sort((a, b) => b.area - a.area).slice(0, 3)) {
    let best = 1e9, who = '';
    for (const e of list) for (let i = 0; i < e.positions.length; i += 3) { const d = (e.positions[i] - s.x) ** 2 + (e.positions[i + 1] - s.y) ** 2 + (e.positions[i + 2] - s.z) ** 2; if (d < best) { best = d; who = e.name; } }
    msg += ' [' + who + ' ' + [s.x, s.y, s.z].map((q) => q.toFixed(0)) + ' ' + Math.round(s.area) + 'mm2]';
  }
  if (msg || args.includes('-v')) console.log(label.slice(0, 400).padEnd(20), ms + 'ms', Math.round(tris / 1000) + 'k', msg);
}
console.log('#' + [jobs.length, broken, errors, warns].join(' '));
