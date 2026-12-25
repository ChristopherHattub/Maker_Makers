#!/usr/bin/env node
// Saves the models that the homepage tiles are made from: opens every generator page, optionally with a look from picks.json,
// and writes <out>/<id>.<k>.pos / .col / .json (triangles, colours, part names). k = 0 is the default look, k = 1, 2 the picks.
// Usage: node scripts/dev-server.mjs --port 5185 &   then   node tools/tile-art/capture.mjs <out dir> [id,id,...]
// Needs Playwright (npm install --no-save playwright). Existing files are kept, so delete a model's files to capture it again.
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const ROOT = path.resolve(import.meta.dirname, '../..');
const [out, only] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const GENERATORS = new Function(fs.readFileSync(ROOT + '/js/programs.js', 'utf8') + ';return GENERATORS')();
const picks = JSON.parse(fs.readFileSync(ROOT + '/tools/tile-art/picks.json', 'utf8'));
const jobs = GENERATORS.map(g => ({ id: path.basename(g.thumbnailUrl, '.svg'), url: g.programUrl })).filter(j => !only || only.split(',').includes(j.id));

// Runs in the page before its scripts: puts the look's values into the generator's settings.
function useLook(label) {
  let cfg;
  Object.defineProperty(window, 'MM_GENERATOR', { configurable: true, get: () => cfg, set(c) {
    cfg = c;
    const look = (c.presets || []).find(p => (p.label || p[0]) === label);
    if (!look) return;
    window.lookFound = true;
    const values = look.values || look[1], extra = {};
    Object.keys(values).forEach(k => { const p = c.parameters.find(q => q.key === k); if (p) p.value = values[k]; else extra[k] = values[k]; });
    ['build', 'buildLater'].forEach(n => {
      const f = c[n];
      if (typeof f === 'function') c[n] = function (params, ...rest) { Object.keys(extra).forEach(k => { if (params[k] === undefined) params[k] = extra[k]; }); return f.call(this, params, ...rest); };
    });
  } });
}

// Runs in the page: reads the painted model back from the 3D view.
async function readModel() {
  document.getElementById('mm-tab-color')?.click();
  await new Promise(r => setTimeout(r, 500));
  const names = MM_STAGE.getModelData().map(e => e.name || 'body');
  const meshes = MM_STAGE.modelGroup.children.filter(m => m.isMesh && m.geometry?.attributes.position && m.geometry.attributes.color);
  const P = [], C = [], parts = [];
  meshes.forEach((m, k) => {
    m.updateMatrixWorld(true);
    const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry, p = g.attributes.position.array, c = g.attributes.color.array, e = m.matrixWorld.elements;
    const o = new Float32Array(p.length);
    for (let i = 0; i < p.length; i += 3) for (let a = 0; a < 3; a++) o[i + a] = e[a] * p[i] + e[4 + a] * p[i + 1] + e[8 + a] * p[i + 2] + e[12 + a];
    P.push(o);
    C.push(Uint8Array.from(c, v => Math.max(0, Math.min(255, Math.round(v * 255)))));
    parts.push([meshes.length === names.length ? names[k] : 'part' + k, p.length / 9]);
  });
  const b64 = a => new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.readAsDataURL(new Blob(a)); });
  return { pos: await b64(P), col: await b64(C), parts };
}

const START = { 'trophy-maker': '?start=grand', 'racetrack-builder': '?start=tile' };   // pages that open empty
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ready = () => window.MM_STAGE?.getModelData && (MM_STAGE.getModelData() || []).some(e => e.positions?.length);
await Promise.all([0, 1, 2, 3].map(async () => {
  for (let job; (job = jobs.shift());) {
    for (const [k, label] of ['Default', ...(picks[job.id] || [])].entries()) {
      const file = path.join(out, `${job.id}.${k}`);
      if (fs.existsSync(file + '.json')) continue;
      const page = await browser.newPage({ viewport: { width: 500, height: 400 } });
      try {
        if (k) await page.addInitScript(useLook, label);
        await page.goto(`http://localhost:5185/${job.url}${START[job.id] || ''}`);
        await page.waitForFunction(ready, null, { timeout: 60000, polling: 200 });
        if (k && !(await page.evaluate(() => window.lookFound))) throw new Error('no look called ' + label);
        await page.waitForTimeout(600);
        const m = await page.evaluate(readModel);
        fs.writeFileSync(file + '.pos', Buffer.from(m.pos, 'base64'));
        fs.writeFileSync(file + '.col', Buffer.from(m.col, 'base64'));
        fs.writeFileSync(file + '.json', JSON.stringify({ label, parts: m.parts }));
        console.log('saved', job.id, k, label);
      } catch (e) { console.log('FAILED', job.id, k, label, String(e).slice(0, 160)); }
      await page.close();
    }
  }
}));
await browser.close();
