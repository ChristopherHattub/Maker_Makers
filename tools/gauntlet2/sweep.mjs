// Option sweep for the Cosmic Gem Gauntlet 2.0 (slot 140). The CI check only covers the defaults and presets; this
// runs the print check over every option value, one at a time, from each style's defaults.
//   npm install --no-save three@0.128.0        (once)
//   node tools/gauntlet2/sweep.mjs [presets|sov|void|mix|all]
//   node tools/gauntlet2/sweep.mjs one '{"style":1,"gemLayout":3}'
// One line per combination: triangle count, build + check time, then "clean" or the print-check issues with the
// largest spots as (x,y,z area). See docs/cosmic-gem-gauntlet-2.md.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../../', import.meta.url));
const file = root + 'programs/cosmic-gem-gauntlet-2.html';
const html = readFileSync(file, 'utf8');
const m = html.match(/<script>\s*([\s\S]*?)<\/script>\s*<script src="shared\/export-utils/);
const tw = {}; vm.runInNewContext(readFileSync(root + 'node_modules/three/build/three.min.js', 'utf8'), tw);
const win = {};
vm.runInNewContext(m[1], { window: win, document: {}, console, Math, THREE: tw.THREE, performance });
const cfg = win.MM_GENERATOR;
const pcWin = {};
vm.runInNewContext(readFileSync(root + 'programs/shared/print-check.js', 'utf8'), { window: pcWin, Math, Date });
const base = {}; cfg.parameters.forEach((p) => { base[p.key] = p.value; });
const sets = [];
const which = process.argv[2] || 'all';
const S = { style: 0 }, V = { style: 1 };
function vary(b, key, skip) { const p = cfg.parameters.find((q) => q.key === key); for (let v = p.min; v <= p.max; v++) if (v !== (b[key] === undefined ? base[key] : b[key]) && !(skip || []).includes(v)) sets.push(Object.assign({}, b, { [key]: v })); }
if (which === 'presets' || which === 'all') cfg.presets.forEach((pr) => sets.push(Object.assign({ _n: pr.label }, pr.values)));
if (which === 'sov' || which === 'all') { sets.push(S); ['sTips', 'sKnuckle', 'sPlates', 'sEngrave', 'sCuff', 'cuff', 'size', 'gemLayout', 'gemCut', 'gemSetting', 'gemBuild', 'fit', 'tol', 'hand'].forEach((k) => vary(S, k)); }
if (which === 'void' || which === 'all') { sets.push(V); ['vTips', 'vKnuckle', 'vPlates', 'vRunes', 'vCuff', 'cuff', 'size', 'gemLayout', 'gemCut', 'gemSetting', 'gemBuild', 'fit', 'tol', 'hand'].forEach((k) => vary(V, k)); }
if (which === 'mix') {
  [1, 3].forEach((c) => { [1, 2].forEach((sc) => { sets.push({ style: 0, cuff: c, sCuff: sc }); sets.push({ style: 1, cuff: c, vCuff: sc }); }); });
  [0, 2, 3].forEach((sz) => { sets.push({ style: 0, size: sz, cuff: 3, gemLayout: 3 }); sets.push({ style: 1, size: sz, cuff: 3, vCuff: 1, gemLayout: 4 }); });
  [0, 1, 3, 4].forEach((gl) => [1, 2].forEach((gs) => { sets.push({ style: 0, gemLayout: gl, gemSetting: gs }); sets.push({ style: 1, gemLayout: gl, gemSetting: gs }); }));
}
if (which === 'one') sets.push(JSON.parse(process.argv[3]));
for (const s of sets) {
  const params = Object.assign({}, base, s); const name = s._n; delete params._n;
  let line = '';
  try {
    const t0 = Date.now();
    const out = cfg.build(params, { THREE: tw.THREE, params });
    let tris = 0; out.forEach((e) => { tris += e.positions.length / 9; });
    const list = cfg.printMeshes(params, { THREE: tw.THREE }, out);
    const pc = pcWin.MM_PRINT_CHECK.check(list, cfg.printCheckOptions || {});
    const top = (pc.spots || []).sort((a, b) => b.area - a.area).slice(0, 4).map((q) => '(' + q.x.toFixed(0) + ',' + q.y.toFixed(0) + ',' + q.z.toFixed(0) + ' ' + q.area.toFixed(1) + ')').join(' ');
    line = 'tris ' + tris + ' ms ' + (Date.now() - t0) + (pc.skipped ? ' SKIPPED' : '') + ' | ' + (pc.issues.length ? pc.issues.map((i) => i.severity + ' ' + i.kind + ' ' + (i.message.match(/around [\d.]+ mm²/) || [''])[0]).join('; ') + ' ' + top : 'clean');
  } catch (e) { line = 'THROW ' + e.message + ' ' + (e.stack || '').split('\n')[1]; }
  const d = {}; Object.keys(s).forEach((k) => { if (k !== '_n') d[k] = s[k]; });
  console.log((name || JSON.stringify(d)) + ' => ' + line);
}
