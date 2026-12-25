#!/usr/bin/env node
// Draws the pictures on the Trophy Maker's menu tiles from the real models and writes them to programs/shared/trophy-tiles.js.
// Run it after changing a piece, a structure or a default. A new catalog piece needs a line in CONTEXT if it cannot stand alone.
// Usage: node tools/trophy-maker/tiles.mjs [--sheet sheet.jpg]
//   Needs puppeteer-core (npm install --no-save puppeteer-core) and Chrome ($CHROME or /usr/bin/google-chrome).
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const root = fileURLToPath(new URL('../../', import.meta.url)), out = root + 'programs/shared/trophy-tiles.js';
const args = process.argv.slice(2), si = args.indexOf('--sheet'), sheet = si >= 0 ? args.splice(si, 2)[1] : null;
const html = readFileSync(root + 'programs/trophy-maker.html', 'utf8');
const pre = readFileSync(root + 'programs/shared/fonts-text.js', 'utf8');
const win = {};
new Function('window', 'document', 'Math', pre + '\n' + html.match(/<script>\s*([\s\S]*?)<\/script>\s*<script src="shared\/export-utils/)[1])(win, {}, Math);
const cfg = win.MM_GENERATOR, api = cfg.testApi, C = api.CATALOG, SIZE = 168;

// What each piece stands on or beside, so its picture shows what it does. Pieces not listed here are drawn alone.
const It = (id, over) => Object.assign(api.newItem(id), over || {});
const CONTEXT = {
  nameplate: () => [It('plinth', { w: 64, h: 30 }), It('nameplate')],
  band: () => [It('block', { w: 50, d: 34, h: 18 }), It('band', { h: 6 })],
  deck: () => [It('colset', { n: 3, spread: 46, r: 5, h: 26, flutes: 0, center: 0 }), It('deck')],
  disc: () => [It('riser', { r: 12, h: 12 }), It('disc', { r: 28 })],
  colset: () => [It('colset', { n: 3, spread: 52, r: 6, h: 40, flutes: 12, center: 1, orn: 30 })],
  column: () => [It('column', { h: 44 })],
  block: () => [It('block', { w: 56, d: 40, h: 24 })]
};
const dflt = () => { const p = {}; cfg.parameters.forEach((q) => { p[q.key] = q.value; }); return p; };
const SHOTS = [];
Object.keys(C).forEach((id) => SHOTS.push({ name: 'p-' + id, stack: (CONTEXT[id] || (() => [It(id)]))(), params: {} }));
const LOOK = { 0: { structure: 0, topper: 0, handles: 1, columnStyle: 2, columnH: 24 }, 1: { structure: 1, colCount: 3, tiers: 1, columnStyle: 1, columnH: 60, colR: 6.5, flutes: 14, colRings: 1, center: 1, ornSize: 36 }, 2: { structure: 2, handles: 2, baseStyle: 0 }, 3: { structure: 3, baseStyle: 3 }, 4: { structure: 4, handles: 2 }, 5: { structure: 5, panelShape: 1 }, 6: { structure: 6, layers: 3 }, 7: { structure: 7, monoStyle: 0 }, 8: { structure: 8, topper: 12, baseStyle: 6 }, 9: { structure: 9, topper: 0, rows: 5, cols: 2 } };
Object.keys(LOOK).forEach((k) => SHOTS.push({ name: 's-' + k, stack: null, params: LOOK[k] }));
SHOTS.push({ name: 's-10', stack: [It('plinth', { w: 80, d: 56, h: 24 }), It('nameplate'), It('colset', { n: 3, spread: 52, r: 5, h: 30, flutes: 12, center: 0 }), It('deck'), It('column', { r: 4, h: 22 }), It('top-0', { size: 56 })], params: {} });
for (let k = 0; k < 14; k++) SHOTS.push({ name: 'topper-' + k, stack: [It('top-' + k)], params: {} });

function meshesFor(s) {
  const p = Object.assign(dflt(), { structure: 10 }, s.params);
  if (s.stack) cfg.testState.stack = s.stack;
  return cfg.build(p, { params: p }).map((m) => ({ c: m.color, d: Buffer.from(Float32Array.from(m.positions).buffer).toString('base64') }));
}
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'], protocolTimeout: 600000 });
const page = await browser.newPage();
page.on('pageerror', (e) => console.error(e.message));
await page.setContent('<body></body>');
await page.addScriptTag({ content: readFileSync(root + 'vendor/three/three.min.js', 'utf8') });
await page.evaluate((SIZE) => {
  const T = window.THREE, rad = Math.PI / 180, R = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  R.setSize(SIZE * 2, SIZE * 2); R.outputEncoding = T.sRGBEncoding; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  const lin = (c) => new T.Color(c).convertSRGBToLinear();
  window.shot = (ms, v) => {
    const s = new T.Scene(), box = new T.Box3(), pts = [];
    ms.forEach((m) => {
      const g = new T.BufferGeometry(), bin = Uint8Array.from(atob(m.d), (c) => c.charCodeAt(0));
      g.setAttribute('position', new T.BufferAttribute(new Float32Array(bin.buffer), 3)); g.computeVertexNormals();
      const k = new T.Mesh(g, new T.MeshStandardMaterial({ color: lin(m.c || '#cccccc'), roughness: 0.55, metalness: 0.1 }));
      k.castShadow = k.receiveShadow = true; s.add(k); box.expandByObject(k);
      const a = g.attributes.position; for (let i = 0; i < a.count; i += 5) pts.push(new T.Vector3().fromBufferAttribute(a, i));
    });
    const c = box.getCenter(new T.Vector3()), r = box.getSize(new T.Vector3()).length() / 2, cam = new T.PerspectiveCamera(20, 1, 1, 6000);
    const y = v.yaw * rad, e = v.elev * rad, dir = new T.Vector3(Math.sin(y) * Math.cos(e), Math.sin(e), Math.cos(y) * Math.cos(e));
    const at = c.clone(); let span = r * 2;
    const aim = () => { cam.position.copy(at).addScaledVector(dir, span / 2 / Math.tan(10 * rad)); cam.lookAt(at); cam.updateMatrixWorld(); };
    for (let n = 0; n < 6; n++) {
      aim();
      const b = new T.Box2(); pts.forEach((p) => { const q = p.clone().project(cam); b.expandByPoint(new T.Vector2(q.x, q.y)); });
      const m = b.getCenter(new T.Vector2()), z = b.getSize(new T.Vector2());
      at.add(new T.Vector3(1, 0, 0).applyQuaternion(cam.quaternion).multiplyScalar(m.x * span / 2)).add(new T.Vector3(0, 1, 0).applyQuaternion(cam.quaternion).multiplyScalar(m.y * span / 2));
      span *= Math.max(z.x, z.y) / 2 / 0.9;
    }
    aim();
    s.add(new T.HemisphereLight('#ffffff', '#6f7f9f', 0.7));
    const l = new T.DirectionalLight('#ffffff', 0.95), side = y - 0.9;
    l.position.set(c.x + r * 1.8 * Math.sin(side), c.y + r * 1.9, c.z + r * 1.8 * Math.cos(side)); l.target.position.copy(c); l.castShadow = true; l.shadow.mapSize.set(2048, 2048);
    Object.assign(l.shadow.camera, { left: -r * 1.1, right: r * 1.1, top: r * 1.1, bottom: -r * 1.1, near: 1, far: r * 6 }); l.shadow.bias = -0.0006; l.shadow.normalBias = 0.25;
    s.add(l, l.target);
    R.render(s, cam);
    s.traverse((o) => { if (o.geometry) { o.geometry.dispose(); o.material.dispose(); } });
    const k = document.createElement('canvas'); k.width = k.height = SIZE;
    const x = k.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(R.domElement, 0, 0, SIZE, SIZE);
    return k.toDataURL('image/webp', 0.66);
  };
}, SIZE);
const tiles = {};
for (const s of SHOTS) tiles[s.name] = await page.evaluate((m, v) => window.shot(m, v), meshesFor(s), { yaw: 28, elev: 22 });
writeFileSync(out, '// Pictures for the Trophy Maker menus, drawn from the real models by tools/trophy-maker/tiles.mjs. Do not edit by hand.\nwindow.MM_TROPHY_TILES = {\n' +
  Object.keys(tiles).map((k) => "  '" + k + "': '" + tiles[k] + "'").join(',\n') + '\n};\n');
console.log(SHOTS.length + ' drawn, ' + Math.round(readFileSync(out).length / 1024) + ' KB');
if (sheet) {
  const pg = await browser.newPage();
  await pg.setViewport({ width: 1424, height: 800 });
  await pg.setContent('<body style="margin:8px;background:#0a1c3a;color:#fff;font:11px sans-serif;display:grid;grid-template-columns:repeat(10,1fr);gap:6px">' + Object.keys(tiles).map((k) => '<div><img style="width:100%;border-radius:10px;display:block" src="' + tiles[k] + '">' + k + '</div>').join('') + '</body>');
  await pg.screenshot({ path: sheet, type: 'jpeg', quality: 88, fullPage: true });
}
await browser.close();
