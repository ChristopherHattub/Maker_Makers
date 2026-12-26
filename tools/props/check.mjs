#!/usr/bin/env node
// Checks the props: each one with its defaults, looks, every option, both ends of every slider and some random mixes. Watertight, no floating parts,
// overhangs and which piece they are on. Usage: node tools/props/check.mjs [mug crown ...] [--mix 6] [--quick] [-v] [key=value ...]
// --quick: watertight only. key=value: one variant with these settings, such as  crown point=2 count=12
// Without names all props are checked, four at a time (about a minute).
import { readFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = new URL('../../', import.meta.url), args = process.argv.slice(2), read = (f) => readFileSync(new URL(f, root), 'utf8');
const mix = args.includes('--mix') ? +args[args.indexOf('--mix') + 1] : 6, quick = args.includes('--quick'), loud = args.includes('-v');
const names = args.filter((a, i) => /^[a-z]+$/.test(a) && args[i - 1] !== '--mix'), given = args.filter((a) => /^\w+=/.test(a));
const all = [...read('js/workshop-props.js').matchAll(/^  \['(\w+)'/gm)].map((m) => m[1]);
if (names.length !== 1) {
  const todo = (names.length ? names : all).slice(); let bad = 0;
  await Promise.all([0, 1, 2, 3].map(async () => {
    while (todo.length) {
      const n = todo.shift();
      const code = await new Promise((done) => { const p = spawn(process.execPath, [fileURLToPath(import.meta.url), n, ...args.filter((a) => !names.includes(a))], { stdio: ['ignore', 'pipe', 'inherit'] }); let s = ''; p.stdout.on('data', (d) => { s += d; }); p.on('close', (c) => { process.stdout.write(s); done(c); }); });
      if (code) bad++;
    }
  }));
  console.log(bad ? bad + ' props with faults' : 'no faults'); process.exit(bad ? 1 : 0);
}
const html = read('programs/prop-maker.html'), script = html.match(/<script>\s*([\s\S]*?)<\/script>\s*<script src="shared\/export/)[1];
const win = { MM_READ: (f) => read('programs/' + f) }, pc = {};
new Function('window', 'document', script)(win, {});
vm.runInNewContext(read('programs/shared/print-check.js'), { window: pc });
const cfg = win.MM_GENERATOR, id = names[0], base = Object.fromEntries(cfg.parameters.map((p) => [p.key, p.value])); base.item = all.indexOf(id);
const own = cfg.parameters.filter((p) => p.key.startsWith(id + '_')); let jobs = [['defaults', {}]];
if (given.length) jobs = [['given', Object.fromEntries(given.map((a) => [id + '_' + a.split('=')[0], +a.split('=')[1]]))]];
else {
  for (const p of cfg.presets) if (p.values.item === base.item) jobs.push([p.label, p.values]);
  for (const p of own) for (const v of p.options ? p.options.map((_, i) => i) : [p.min, p.max]) if (v !== p.value) jobs.push([p.key.slice(id.length + 1) + '=' + v, { [p.key]: v }]);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < mix; i++) { const v = {}; for (const p of own) { const n = Math.round((p.max - p.min) / (p.step || 1)); v[p.key] = p.min + Math.min(n, Math.floor(rnd() * (n + 1))) * (p.step || 1); } jobs.push(['mix ' + own.map((p) => p.key.slice(id.length + 1) + '=' + v[p.key]).join(' '), v]); }
}
function closed(t) { // open or shared edges after welding to 0.001 mm
  const ids = new Map(), edges = new Map(); let bad = 0;
  const at = (i) => { const k = Math.round(t[i] * 1000) + ',' + Math.round(t[i + 1] * 1000) + ',' + Math.round(t[i + 2] * 1000); let v = ids.get(k); if (v === undefined) ids.set(k, v = ids.size); return v; };
  for (let i = 0; i < t.length; i += 9) {
    if (!(t[i] + t[i + 4] + t[i + 8] < 1e9)) return -1;
    const v = [at(i), at(i + 3), at(i + 6)];
    if (v[0] === v[1] || v[1] === v[2] || v[0] === v[2]) continue;
    for (let k = 0; k < 3; k++) { const a = v[k] * 4194304 + v[(k + 1) % 3]; edges.set(a, (edges.get(a) || 0) + 1); }
  }
  for (const [e, n] of edges) if (n > 1 && edges.get((e % 4194304) * 4194304 + Math.floor(e / 4194304)) !== n || !edges.has((e % 4194304) * 4194304 + Math.floor(e / 4194304))) bad++;
  return bad;
}
function volume(t) { let v = 0; for (let i = 0; i < t.length; i += 9) v += t[i] * (t[i + 4] * t[i + 8] - t[i + 5] * t[i + 7]) + t[i + 1] * (t[i + 5] * t[i + 6] - t[i + 3] * t[i + 8]) + t[i + 2] * (t[i + 3] * t[i + 7] - t[i + 4] * t[i + 6]); return v / 6; }
const seen = new Map(), out = []; let open = 0, faults = 0, warns = 0, most = 0;
for (const [label, v] of jobs) {
  const p = { ...base, ...v }, built = cfg.build(p, {}), list = cfg.printMeshes ? cfg.printMeshes(p, {}, built) : built; let msg = '', tris = 0;
  for (const e of list) {
    const t = e.positions, key = e.name + t.length + t[0] + t[t.length >> 1] + t[t.length - 5]; tris += t.length / 9;
    if (!seen.has(key)) { const c = closed(t); seen.set(key, c ? ' OPEN ' + e.name + ':' + c : volume(t) <= 0 ? ' INSIDE OUT ' + e.name : ''); }
    msg += seen.get(key);
  }
  most = Math.max(most, tris); if (msg) open++;
  if (!quick) {
    const r = pc.MM_PRINT_CHECK.check(list, cfg.printCheckOptions || {}), hard = r.issues.filter((i) => i.kind !== 'thin');
    if (loud || hard.length) for (const i of r.issues) msg += ' | ' + i.severity + ' ' + i.kind + ' ' + Math.round(i.area || 0) + 'mm2';
    if (hard.length) {
      warns++; if (hard.some((i) => i.severity === 'error')) faults++;
      for (const s of (r.spots || []).slice().sort((a, b) => b.area - a.area).slice(0, 3)) {
        let best = 1e9, who = '';
        for (const e of list) for (let i = 0; i < e.positions.length; i += 3) { const d = (e.positions[i] - s.x) ** 2 + (e.positions[i + 1] - s.y) ** 2 + (e.positions[i + 2] - s.z) ** 2; if (d < best) { best = d; who = e.name; } }
        msg += ' [' + who + ' ' + [s.x, s.y, s.z].map((q) => q.toFixed(0)) + ' ' + Math.round(s.area) + 'mm2]';
      }
    }
  }
  if (msg || loud) out.push('  ' + label.padEnd(20) + msg);
}
console.log(id + ': ' + jobs.length + ' variants, ' + open + ' not closed, ' + faults + ' errors, ' + warns + ' with overhangs, up to ' + Math.round(most / 1000) + 'k triangles' + (out.length ? '\n' + out.join('\n') : ''));
process.exit(open || faults ? 1 : 0);
