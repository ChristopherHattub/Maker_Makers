#!/usr/bin/env node
// Checks a tabletop v2 generator over every preset, every option and both ends of every slider: watertight, no floating parts, overhangs
// (and which piece they are on). Usage: node tools/tabletop-v2/check.mjs <name> [--shard 1/4] [--only text] [--on "key=value ..."] [key=value ...]
// --on tries the options and sliders with these settings in place of the defaults, for settings that only show in another mode
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const root = new URL('../../', import.meta.url), args = process.argv.slice(2), name = args[0];
const opt = (k) => { const i = args.indexOf('--' + k); return i < 0 ? null : args[i + 1]; };
const [shard, shards] = (opt('shard') || '1/1').split('/').map(Number), only = opt('only');
const html = readFileSync(new URL('programs/' + name + '.html', root), 'utf8'), script = html.match(/<script>\s*([\s\S]*?)<\/script>\s*<script src="shared\/export/)[1];
const win = {}, pc = {};
vm.runInNewContext(script, { window: win, document: {}, console });
vm.runInNewContext(readFileSync(new URL('programs/shared/print-check.js', root), 'utf8'), { window: pc });
const cfg = win.MM_GENERATOR, base = Object.fromEntries(cfg.parameters.map((p) => [p.key, p.value]));
for (const a of (opt('on') || '').split(' ').filter(Boolean)) base[a.split('=')[0]] = +a.split('=')[1];
const fixed = Object.fromEntries(args.filter((a, i) => args[i - 1] !== '--on' && /^\w+=/.test(a)).map((a) => [a.split('=')[0], +a.split('=')[1]]));
let jobs = Object.keys(fixed).length ? [['given', fixed]] : opt('on') ? [['given', {}]] : cfg.presets.map((p) => [p.label, p.values]);
if (!Object.keys(fixed).length) for (const p of cfg.parameters) {
  if (/^(c[A-Z]|t\d+$)/.test(p.key) || (!p.options && p.showIf && !p.showIf(base))) continue; // colours, the letters of a name, and settings that do nothing here
  for (const v of p.options ? p.options.map((_, i) => p.min + i) : [p.min, p.max]) if (v !== base[p.key]) jobs.push([p.key + '=' + v, { [p.key]: v }]);
}
jobs = jobs.filter((j, i) => (!only || j[0].includes(only)) && i % shards === shard - 1);

function closed(t) { // open or shared edges after welding to 0.001 mm
  const ids = new Map(), edges = new Map(); let bad = 0;
  const id = (i) => { const k = Math.round(t[i] * 1000) + ',' + Math.round(t[i + 1] * 1000) + ',' + Math.round(t[i + 2] * 1000); let v = ids.get(k); if (v === undefined) ids.set(k, v = ids.size); return v; };
  for (let i = 0; i < t.length; i += 9) {
    if (!(t[i] + t[i + 4] + t[i + 8] < 1e9)) return -1;
    const v = [id(i), id(i + 3), id(i + 6)];
    if (v[0] === v[1] || v[1] === v[2] || v[0] === v[2]) continue;
    for (let k = 0; k < 3; k++) { const a = v[k] * 4194304 + v[(k + 1) % 3]; edges.set(a, (edges.get(a) || 0) + 1); }
  }
  for (const [e, n] of edges) if (n > 1 || !edges.has((e % 4194304) * 4194304 + Math.floor(e / 4194304))) bad++;
  return bad;
}
const seen = new Map();
let failed = 0;
for (const [label, v] of jobs) {
  const p = { ...base, ...v }, t0 = Date.now(), built = cfg.build(p, {}), ms = Date.now() - t0, list = cfg.printMeshes ? cfg.printMeshes(p, {}, built) : built;
  let msg = '', tris = 0;
  for (const e of list) {
    const t = e.positions; tris += t.length / 9;
    const key = e.name + t.length + t[0] + t[t.length >> 1]; // the same piece as before
    if (!seen.has(key)) seen.set(key, closed(t));
    if (seen.get(key)) msg += ' OPEN ' + e.name + ':' + seen.get(key);
  }
  if (msg) failed++;
  const r = pc.MM_PRINT_CHECK.check(list, cfg.printCheckOptions || {});
  for (const i of r.issues) msg += ' | ' + i.severity + ' ' + i.kind + ' ' + Math.round(i.area || 0) + 'mm2';
  if (r.issues.some((i) => i.kind !== 'thin')) for (const s of (r.spots || []).sort((a, b) => b.area - a.area).slice(0, 4)) {
    let best = 1e9, who = '';
    for (const e of list) for (let i = 0; i < e.positions.length; i += 3) { const d = (e.positions[i] - s.x) ** 2 + (e.positions[i + 1] - s.y) ** 2 + (e.positions[i + 2] - s.z) ** 2; if (d < best) { best = d; who = e.name; } }
    msg += ' [' + who + ' ' + [s.x, s.y, s.z].map((q) => q.toFixed(0)) + ' ' + Math.round(s.area) + 'mm2]';
  }
  if (msg || args.includes('-v')) console.log(label.padEnd(24), ms + 'ms', Math.round(tris / 1000) + 'k', msg);
}
console.log((failed ? failed + ' variants not watertight, ' : 'all watertight, ') + jobs.length + ' variants');
