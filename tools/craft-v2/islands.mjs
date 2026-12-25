#!/usr/bin/env node
// Counts the loose pieces of a flat print, seen from above: a lace mandala must come off the bed as one. Usage: node tools/craft-v2/islands.mjs <name> <want> ["key=value ..." ...]
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const [name, want, ...sets] = process.argv.slice(2), root = new URL('../../', import.meta.url);
const script = readFileSync(new URL('programs/' + name + '.html', root), 'utf8').match(/<script>\s*([\s\S]*?)<\/script>\s*<script src="shared\/export/)[1], win = {};
vm.runInNewContext(script, { window: win, document: {}, console });
const cfg = win.MM_GENERATOR, base = Object.fromEntries(cfg.parameters.map((p) => [p.key, p.value]));
const CELL = 0.3;
export function islands(list) { // sizes in mm2 of the connected parts of the footprint
  let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9;
  for (const e of list) for (let i = 0; i < e.positions.length; i += 3) { x0 = Math.min(x0, e.positions[i]); x1 = Math.max(x1, e.positions[i]); z0 = Math.min(z0, e.positions[i + 2]); z1 = Math.max(z1, e.positions[i + 2]); }
  const w = Math.ceil((x1 - x0) / CELL) + 3, h = Math.ceil((z1 - z0) / CELL) + 3, g = new Uint8Array(w * h);
  for (const { positions: t } of list) for (let i = 0; i < t.length; i += 9) {
    const [ax, az, bx, bz, cx, cz] = [t[i], t[i + 2], t[i + 3], t[i + 5], t[i + 6], t[i + 8]].map((v, k) => (v - (k % 2 ? z0 : x0)) / CELL + 1), area = (bx - ax) * (cz - az) - (bz - az) * (cx - ax);
    if (area >= -1e-6) continue; // only faces that look up
    for (let j = Math.ceil(Math.min(az, bz, cz)); j <= Math.max(az, bz, cz); j++) for (let k = Math.ceil(Math.min(ax, bx, cx)); k <= Math.max(ax, bx, cx); k++) {
      if ((bx - ax) * (j - az) - (bz - az) * (k - ax) <= 0 && (cx - bx) * (j - bz) - (cz - bz) * (k - bx) <= 0 && (ax - cx) * (j - cz) - (az - cz) * (k - cx) <= 0) g[j * w + k] = 1;
    }
  }
  const out = [];
  for (let s = 0; s < g.length; s++) {
    if (g[s] !== 1) continue;
    const st = [s]; let n = 0; g[s] = 2;
    while (st.length) { const q = st.pop(); n++; for (const d of [1, -1, w, -w]) if (g[q + d] === 1) { g[q + d] = 2; st.push(q + d); } }
    out.push(n * CELL * CELL);
  }
  return out.filter((a) => a > 0.5).sort((a, b) => b - a);
}
let bad = 0;
for (const s of sets.length ? sets : ['']) {
  const fix = Object.fromEntries(s.split(' ').filter(Boolean).map((a) => [a.split('=')[0], +a.split('=')[1]]));
  const jobs = sets.length ? [[s, fix]] : [];
  for (const p of cfg.parameters) if (!/^c[A-Z]/.test(p.key) && !(p.key in fix)) for (const v of p.options ? p.options.map((_, i) => i) : [p.min, p.max]) jobs.push([s + ' ' + p.key + '=' + v, { ...fix, [p.key]: v }]);
  if (!sets.length) for (const l of cfg.presets) jobs.push([l.label, l.values]);
  for (const [label, v] of jobs) {
    const q = { ...base, ...v }, built = cfg.build(q, {}), r = islands(cfg.printMeshes ? cfg.printMeshes(q, {}, built) : built);
    if (r.length !== +want) { bad++; console.log(label, r.length + ' pieces', r.slice(0, 6).map(Math.round).join(' ')); }
  }
  console.log(jobs.length + ' variants of "' + s + '"');
}
console.log(bad ? bad + ' with another number of pieces' : 'all in ' + want);
