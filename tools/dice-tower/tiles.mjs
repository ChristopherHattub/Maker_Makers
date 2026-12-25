#!/usr/bin/env node
// Draws the pictures on the Dice Tower's menu tiles from the real models and writes them to programs/shared/dice-tower-tiles.js.
// Run it after changing a style, a set option or a default. A new option needs a line in SHOTS (its name is `<parameter key>-<value>`).
// Usage: node tools/dice-tower/tiles.mjs [--sheet sheet.jpg] [key ...]
//   Keys redraw only those parameters. Needs puppeteer-core (npm install --no-save puppeteer-core) and Chrome ($CHROME or /usr/bin/google-chrome).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import puppeteer from 'puppeteer-core';

const root = fileURLToPath(new URL('../../', import.meta.url)), out = root + 'programs/shared/dice-tower-tiles.js';
const args = process.argv.slice(2), si = args.indexOf('--sheet'), sheet = si >= 0 ? args.splice(si, 2)[1] : null;
const html = readFileSync(root + 'programs/dice-tower.html', 'utf8');
const win = {};
vm.runInNewContext(html.match(/<script>\s*([\s\S]*?)<\/script>\s*<script src="shared\/export-utils/)[1], { window: win, document: {}, console, Math });
const cfg = win.MM_GENERATOR, SIZE = 168;
const param = (key) => cfg.parameters.find((p) => p.key === key);
const presetOf = ['Classic cabinet', 'Medieval keep', 'Pagoda', 'Tavern', 'Sci-fi pylon', 'Showcase', 'Shipwreck', 'Mushroom', 'Sun temple', 'Dragon keep', 'Library', 'Lighthouse'];

// One line per picture set: preset, camera, and the parameters to add. The camera looks at `at` (mm from the tower's axis, y from
// the bed, z towards the tray) and shows `span` mm; without `at` it fits the whole model.
const SHOTS = [];
const each = (key, preset, cam, over) => { for (let v = param(key).min; v <= param(key).max; v++) SHOTS.push({ name: key + '-' + v, key, preset, over: { ...over, [key]: v }, cam }); };
presetOf.forEach((p, i) => SHOTS.push({ name: 'style-' + i, key: 'style', preset: p, over: {}, cam: { yaw: 34, elev: 16 } }));
for (let s = 0; s < 6; s++) for (let v = 0; v < 2; v++) SHOTS.push({ name: 'shape-' + v + '-' + s, key: 'shape', preset: presetOf[s], over: { shape: v }, cam: { yaw: 34, elev: 34 } });
each('classicWalls', 'Classic cabinet', { at: [0, 104, 0], span: 84, yaw: 38, elev: 10 });
each('classicMedal', 'Classic cabinet', { at: [0, 104, 0], span: 84, yaw: 38, elev: 10 });
each('castleTrayTeeth', 'Medieval keep', { at: [0, 6, 66], span: 88, yaw: 38, elev: 38 });
each('pagodaRibs', 'Pagoda', { at: [12, 168, 18], span: 44, yaw: 34, elev: 38 });
each('tavernStone', 'Tavern', { at: [0, 34, 0], span: 88, yaw: 40, elev: 12 });
each('tavernWindows', 'Tavern', { at: [0, 92, 0], span: 74, yaw: 40, elev: 8 });
each('tavernSign', 'Tavern', { at: [0, 78, 20], span: 74, yaw: 40, elev: 10 });
each('tavernBraces', 'Tavern', { at: [0, 92, 0], span: 74, yaw: 62, elev: 8 });
each('sciStrips', 'Sci-fi pylon', { at: [0, 88, 0], span: 104, yaw: 38, elev: 10 });
each('showOpen', 'Showcase', { at: [0, 92, 0], span: 128, yaw: 22, elev: 8 });
each('showBack', 'Showcase', { at: [0, 84, 0], span: 158, yaw: 206, elev: 10 });
each('shipMast', 'Shipwreck', { at: [0, 104, 0], span: 100, yaw: 20, elev: 8 });
each('shipNets', 'Shipwreck', { at: [0, 100, 0], span: 100, yaw: 66, elev: 8 }, { shipMast: 0 });
each('shroomStairs', 'Mushroom', { at: [0, 54, 0], span: 118, yaw: -64, elev: 20 });
each('templeStairs', 'Sun temple', { at: [0, 48, 0], span: 158, yaw: 60, elev: 22 });
each('templeSuns', 'Sun temple', { at: [30, 34, 40], span: 60, yaw: 18, elev: 14 });
each('dragonWings', 'Dragon keep', { at: [0, 88, 0], span: 200, yaw: 30, elev: 12 });
each('dragonHead', 'Dragon keep', { at: [0, 150, 10], span: 88, yaw: -30, elev: 8 });
each('dragonSpikes', 'Dragon keep', { at: [0, 178, 0], span: 92, yaw: 30, elev: 24 }, { dragonHorns: 0 });
each('libBig', 'Library', { at: [0, 74, 20], span: 66, yaw: 36, elev: 24 });
each('libWindows', 'Library', { at: [6, 104, 10], span: 60, yaw: 40, elev: 10 });
each('libCrown', 'Library', { at: [0, 164, 0], span: 88, yaw: 36, elev: 28 });
each('lightTop', 'Lighthouse', { at: [0, 166, 0], span: 124, yaw: 34, elev: 14 });
each('lightStairs', 'Lighthouse', { at: [0, 84, 0], span: 130, yaw: 50, elev: 12 });
each('lightRocks', 'Lighthouse', { at: [14, 14, 10], span: 104, yaw: 62, elev: 24 });
each('trayShape', 'Medieval keep', { at: [0, 0, 62], span: 118, yaw: 0, elev: 56 }, { castleTrayTeeth: 0, trayLen: 80, trayWide: 135 });
presetOf.forEach((p, s) => { for (let v = 0; v < 2; v++) SHOTS.push({ name: 'trayTexture-' + v + '-' + s, key: 'trayTexture', preset: p, over: { trayTexture: v }, cam: { at: [0, 4, s === 8 ? 118 : 72], span: 62, yaw: 26, elev: 46 } }); });
// the top ramp on its own, plain and with its ribs in another colour
for (let v = 0; v < 2; v++) SHOTS.push({ name: 'ridges-' + v, key: 'ridges', preset: 'Classic cabinet', over: { ridges: v, height: 120 }, ramp: true, cam: { yaw: 128, elev: 34 } });

const old = {};
if (existsSync(out)) vm.runInNewContext(readFileSync(out, 'utf8'), { window: old });
const tiles = args.length ? { ...old.MM_DICE_TILES } : {}, list = SHOTS.filter((s) => !args.length || args.includes(s.key));

// Pieces of a mesh that are joined together, for picking out one ramp.
function pieces(pos) {
  const id = new Map(), up = [], of = [];
  const find = (x) => { while (up[x] !== x) x = up[x] = up[up[x]]; return x; };
  for (let i = 0; i < pos.length; i += 9) {
    const v = [0, 3, 6].map((k) => { const s = [0, 1, 2].map((a) => Math.round(pos[i + k + a] * 1e3)).join(); if (!id.has(s)) { id.set(s, up.length); up.push(up.length); } return id.get(s); });
    up[find(v[1])] = find(v[0]); up[find(v[2])] = find(v[0]); of.push(v[0]);
  }
  const g = new Map();
  of.forEach((v, t) => { const r = find(v); if (!g.has(r)) g.set(r, { lo: 1e9, hi: -1e9, p: [] }); const q = g.get(r); for (let k = 0; k < 9; k++) { q.p.push(pos[t * 9 + k]); if (k % 3 === 1) { q.lo = Math.min(q.lo, pos[t * 9 + k]); q.hi = Math.max(q.hi, pos[t * 9 + k]); } } });
  return [...g.values()];
}
function meshesFor(s) {
  const p = {};
  cfg.parameters.forEach((q) => { p[q.key] = q.value; });
  Object.assign(p, cfg.presets.find((x) => x.label === s.preset).values, s.over);
  let ms = cfg.build(p, { params: p });
  s.axis = cfg.towerAxis();
  if (s.ramp) {
    const all = pieces(ms.find((m) => m.name === 'baffles').positions).sort((a, b) => b.hi - a.hi), top = all[0];
    ms = [{ color: '#b9b2a2', positions: top.p }].concat(all.slice(1).filter((q) => q.lo > top.lo && q.hi - q.lo < 8 && q.lo > top.hi - 45).map((q) => ({ color: '#00c97b', positions: q.p })));
  }
  return ms.map((m) => ({ c: m.color, d: Buffer.from(Float32Array.from(m.positions).buffer).toString('base64') }));
}

const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'], protocolTimeout: 300000 });
// four pages side by side: every page draws every fourth picture
await Promise.all([0, 1, 2, 3].map(async (lane) => {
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
        const k = new T.Mesh(g, new T.MeshStandardMaterial({ color: lin(m.c), roughness: 0.8 }));
        k.castShadow = k.receiveShadow = true; s.add(k); box.expandByObject(k);
        const a = g.attributes.position; for (let i = 0; i < a.count; i += 7) pts.push(new T.Vector3().fromBufferAttribute(a, i));
      });
      const c = box.getCenter(new T.Vector3()), r = box.getSize(new T.Vector3()).length() / 2, cam = new T.PerspectiveCamera(20, 1, 1, 6000);
      const y = v.yaw * rad, e = v.elev * rad, dir = new T.Vector3(Math.sin(y) * Math.cos(e), Math.sin(e), Math.cos(y) * Math.cos(e));
      let at = c.clone(), span = r * 2;
      const aim = () => { cam.position.copy(at).addScaledVector(dir, span / 2 / Math.tan(10 * rad)); cam.lookAt(at); cam.updateMatrixWorld(); };
      if (v.at) { at = new T.Vector3(v.at[0], v.at[1], v.at[2] + v.axis); span = v.span; aim(); } else {
        // fit: centre what the camera sees and fill 92% of the tile
        for (let n = 0; n < 6; n++) {
          aim();
          const b = new T.Box2(); pts.forEach((p) => { const q = p.clone().project(cam); b.expandByPoint(new T.Vector2(q.x, q.y)); });
          const m = b.getCenter(new T.Vector2()), z = b.getSize(new T.Vector2());
          at.add(new T.Vector3(1, 0, 0).applyQuaternion(cam.quaternion).multiplyScalar(m.x * span / 2)).add(new T.Vector3(0, 1, 0).applyQuaternion(cam.quaternion).multiplyScalar(m.y * span / 2));
          span *= Math.max(z.x, z.y) / 2 / 0.92;
        }
        aim();
      }
      s.add(new T.HemisphereLight('#ffffff', '#6f7f9f', 0.66));
      const l = new T.DirectionalLight('#ffffff', 0.92), side = y - 1.0;
      l.position.set(c.x + r * 1.8 * Math.sin(side), c.y + r * 1.9, c.z + r * 1.8 * Math.cos(side)); l.target.position.copy(c); l.castShadow = true; l.shadow.mapSize.set(2048, 2048);
      Object.assign(l.shadow.camera, { left: -r * 1.1, right: r * 1.1, top: r * 1.1, bottom: -r * 1.1, near: 1, far: r * 6 }); l.shadow.bias = -0.0006; l.shadow.normalBias = 0.25;
      s.add(l, l.target);
      R.render(s, cam);
      s.traverse((o) => { if (o.geometry) { o.geometry.dispose(); o.material.dispose(); } });
      const k = document.createElement('canvas'); k.width = k.height = SIZE;
      const x = k.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(R.domElement, 0, 0, SIZE, SIZE);
      return k.toDataURL('image/webp', 0.64);
    };
  }, SIZE);
  for (let i = lane; i < list.length; i += 4) {
    const s = list[i], ms = meshesFor(s);
    s.url = await page.evaluate((m, v) => window.shot(m, v), ms, { ...s.cam, axis: s.axis });
  }
}));
list.forEach((s) => { tiles[s.name] = s.url; });
writeFileSync(out, '// Pictures for the Dice Tower menu, drawn from the real models by tools/dice-tower/tiles.mjs. Do not edit by hand.\nwindow.MM_DICE_TILES = {\n' +
  Object.keys(tiles).map((k) => "  '" + k + "': '" + tiles[k] + "'").join(',\n') + '\n};\n');
console.log(list.length + ' drawn, ' + Object.keys(tiles).length + ' in the file, ' + Math.round(readFileSync(out).length / 1024) + ' KB');
if (sheet) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1424, height: 800 });
  await page.setContent('<body style="margin:8px;background:#0a1c3a;color:#fff;font:11px sans-serif;display:grid;grid-template-columns:repeat(10,1fr);gap:6px">' + list.map((s) => '<div><img style="width:100%;border-radius:12px;background:linear-gradient(160deg,#1b3c6e,#0a1c3a)" src="' + s.url + '"><br>' + s.name + '</div>').join('') + '</body>');
  await page.screenshot({ path: sheet, type: 'jpeg', quality: 88, fullPage: true });
}
await browser.close();
