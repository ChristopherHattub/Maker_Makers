#!/usr/bin/env node
// STEP export check for a generator that defines `step` in its config: builds the real CAD solids for the
// defaults and every preset (or one preset), writes the STEP, reads it back and compares it with build().
//   Usage: node scripts/check-step.mjs programs/<name>.html ["Preset label"] [--write dir]
// Needs no npm install: the CAD kernel is the vendored copy in vendor/replicad/. Reports, per variant: valid solid,
// volume vs the mesh (within 10%: curves are triangles in the mesh and overlapping mesh shells count twice), bounding box vs the
// mesh, and the face count. Exit code 1 if a variant fails.
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import vm from 'node:vm';

const argv = process.argv.slice(2);
const wi = argv.indexOf('--write');
const outDir = wi >= 0 ? argv[wi + 1] : null;
const pos = argv.filter((a, i) => !a.startsWith('--') && !(wi >= 0 && i === wi + 1));
const file = pos[0], presetArg = pos[1];
if (!file) { console.error('usage: check-step.mjs programs/<name>.html [preset label] [--write dir]'); process.exit(2); }

const root = resolve(dirname(new URL(import.meta.url).pathname), '..');
const html = readFileSync(file, 'utf8');
const m = html.match(/<script>\s*([\s\S]*?)<\/script>\s*(?:<script src="shared\/[\w-]+\.js"><\/script>\s*)*<script src="shared\/generator-core\.js">/);
if (!m) { console.error('Could not find the config <script> before the engine tag.'); process.exit(2); }

let THREE;
try {
  const tp = process.env.THREE_PATH || join(root, 'node_modules/three/build/three.min.js');
  const tw = {}; vm.runInNewContext(readFileSync(tp, 'utf8'), tw); THREE = tw.THREE;
} catch (e) { /* only generators that call api.THREE need it */ }

const pre = [...html.matchAll(/<script src="(shared\/fonts-[\w-]+\.js)"><\/script>/g)].map((x) => readFileSync(join(dirname(resolve(file)), x[1]), 'utf8')).join('\n');
const win = {};
vm.runInNewContext(pre + '\n' + m[1], { window: win, document: {}, console, Math, THREE });
const cfg = win.MM_GENERATOR;
if (!cfg || typeof cfg.step !== 'function') { console.error('This generator has no step() in its config.'); process.exit(2); }

await import(pathToFileURL(join(root, 'programs/shared/step-export.js')).href);
const STEP = globalThis.MM_STEP;
const R = await import(pathToFileURL(join(root, 'vendor/replicad/replicad.bundle.js')).href);
const ocMod = await import(pathToFileURL(join(root, 'vendor/replicad/replicad_single.js')).href);
R.setOC(await ocMod.default());
const cad = STEP.kit(R);

function meshStats(entries) {
  let vol = 0; const cm = [0, 0, 0], min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (const e of entries) {
    const p = e.positions;
    for (let i = 0; i < p.length; i += 9) {
      const v6 = (p[i] * (p[i + 4] * p[i + 8] - p[i + 5] * p[i + 7]) - p[i + 1] * (p[i + 3] * p[i + 8] - p[i + 5] * p[i + 6]) + p[i + 2] * (p[i + 3] * p[i + 7] - p[i + 4] * p[i + 6])) / 6;
      vol += v6;
      // tetrahedron centroid (with the origin) is a quarter of the vertex sum; build() is Y up, print frame is (x, -z, y)
      cm[0] += v6 * (p[i] + p[i + 3] + p[i + 6]) / 4;
      cm[1] += v6 * -(p[i + 2] + p[i + 5] + p[i + 8]) / 4;
      cm[2] += v6 * (p[i + 1] + p[i + 4] + p[i + 7]) / 4;
    }
    // Y up -> Z up, as the STL export does
    for (let i = 0; i < p.length; i += 3) {
      const x = p[i], y = -p[i + 2], z = p[i + 1];
      min[0] = Math.min(min[0], x); max[0] = Math.max(max[0], x);
      min[1] = Math.min(min[1], y); max[1] = Math.max(max[1], y);
      min[2] = Math.min(min[2], z); max[2] = Math.max(max[2], z);
    }
  }
  return { vol, size: max.map((v, i) => v - min[i]), centre: cm.map((v, i) => v / vol - min[i]) };
}

async function check(label, over) {
  const params = {};
  cfg.parameters.forEach((p) => { params[p.key] = p.value; });
  Object.assign(params, over || {});
  const api = { params, THREE, rebuild() {}, setParams() {}, setPreview() {}, toast() {}, centerCamera() {} };
  // cfg.stepOmits lists build() mesh names the STEP leaves out on purpose (decorative wraps), so they are left out of the comparison too
  const mesh = meshStats(cfg.build.call(cfg, params, api).filter((e) => !(cfg.stepOmits || []).includes(e.name)));
  const t0 = Date.now();
  const parts = cfg.step.call(cfg, params, cad);
  const blob = STEP.exportBlob(R, parts);
  const text = await blob.text();
  const back = await R.importSTEP(blob);
  const shapes = back.solids ? back.solids : [back];
  let vol = 0, faces = 0; const cm = [0, 0, 0], min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  const problems = [];
  const list = back.solids && back.solids.length ? back.solids : [back];
  for (const s of list) {
    const sv = R.measureVolume(s), c = R.measureShapeVolumeProperties(s).centerOfMass; vol += sv; for (let a = 0; a < 3; a++) cm[a] += sv * c[a]; faces += s.faces.length;
    const b = s.boundingBox.bounds;
    for (let a = 0; a < 3; a++) { min[a] = Math.min(min[a], b[0][a]); max[a] = Math.max(max[a], b[1][a]); }
  }
  const size = max.map((v, i) => v - min[i]);
  const centre = cm.map((v, a) => v / vol - min[a]);
  const dc = Math.max(...centre.map((v, a) => Math.abs(v - mesh.centre[a]) / Math.max(10, size[a])));
  const dv = Math.abs(vol - mesh.vol) / Math.max(1, mesh.vol);
  const ds = Math.max(...size.map((v, i) => Math.abs(v - mesh.size[i])));
  if (!/ISO-10303-21/.test(text)) problems.push('not a STEP file');
  if (!(vol > 0)) problems.push('no volume');
  if (dv > 0.10) problems.push('volume differs from the mesh by ' + (dv * 100).toFixed(1) + '%');
  if (ds > 0.3) problems.push('bounding box differs from the mesh by ' + ds.toFixed(2) + ' mm');
  if (dc > 0.03) problems.push('centre of mass is in a different place from the mesh (' + centre.map((v) => v.toFixed(1)).join(', ') + ' vs ' + mesh.centre.map((v) => v.toFixed(1)).join(', ') + '): mirrored or turned?');
  if (Math.abs(min[2]) > 1e-3) problems.push('not on the bed (min z = ' + min[2].toFixed(3) + ')');
  console.log((problems.length ? 'FAIL ' : 'ok   ') + label.padEnd(40) + ' solids ' + list.length + ', faces ' + faces + ', vol ' + vol.toFixed(0) + ' vs mesh ' + mesh.vol.toFixed(0) + ' (' + (dv * 100).toFixed(2) + '%), size ' + size.map((v) => v.toFixed(1)).join(' x ') + ', ' + (blob.size / 1024).toFixed(0) + ' kB, ' + (Date.now() - t0) + ' ms' + (problems.length ? '\n     ' + problems.join('; ') : ''));
  if (outDir) { mkdirSync(outDir, { recursive: true }); writeFileSync(join(outDir, label.replace(/[^\w.-]+/g, '_') + '.step'), text); }
  return problems.length === 0;
}

let ok = true;
const presets = cfg.presets || [];
if (presetArg) {
  const p = presets.find((x) => x.label === presetArg);
  if (!p) { console.error('No preset named ' + presetArg); process.exit(2); }
  ok = await check(p.label, p.values);
} else {
  ok = (await check('defaults', {})) && ok;
  for (const p of presets) ok = (await check(p.label, p.values)) && ok;
}
process.exit(ok ? 0 : 1);
