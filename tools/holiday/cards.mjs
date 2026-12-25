#!/usr/bin/env node
// Draws the picture sheets of the Styles tab: assets/style-cards/<page>.webp. Run it after changing a shape, a look, an option or a default.
// Usage: node tools/holiday/cards.mjs [source ...]   Needs playwright. Three pages are drawn at a time. SHEETS=folder also saves each on a plain background, to look at.
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PAGES } from './pages.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = fileURLToPath(new URL('../../', import.meta.url)), out = root + 'assets/style-cards/';
const names = (process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(PAGES)).map((n) => (PAGES[n] || {}).file || n).filter((n) => existsSync(root + 'programs/' + n + '.html'));
const type = { html: 'text/html', js: 'text/javascript', css: 'text/css', woff2: 'font/woff2' };
const server = createServer((q, r) => { try { const f = decodeURIComponent(q.url.split('?')[0]), d = readFileSync(root + f); r.writeHead(200, { 'content-type': type[f.split('.').pop()] || 'application/octet-stream' }); r.end(d); } catch { r.writeHead(404); r.end(); } }).listen(0, '127.0.0.1');
await new Promise((r) => server.on('listening', r));
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
mkdirSync(out, { recursive: true });
async function draw(name) {
  const page = await (await browser.newContext()).newPage(), t = Date.now(); // a context each, so the pages draw side by side
  page.on('pageerror', (e) => console.error(name, e.message));
  await page.goto('http://127.0.0.1:' + server.address().port + '/programs/' + name + '.html');
  await page.waitForFunction('window.MM_STYLE_CARDS', null, { timeout: 60000 });
  const [url, flat] = await page.evaluate((flat) => {
    const c = window.MM_STYLE_CARDS(window.THREE), u = c.toDataURL('image/webp', 0.86); if (!flat) return [u];
    const n = document.createElement('canvas'); n.width = c.width; n.height = c.height; const x = n.getContext('2d'); x.fillStyle = '#cfd6e6'; x.fillRect(0, 0, n.width, n.height); x.drawImage(c, 0, 0); return [u, n.toDataURL('image/jpeg', 0.85)];
  }, !!process.env.SHEETS);
  writeFileSync(out + name + '.webp', Buffer.from(url.split(',')[1], 'base64'));
  if (flat) writeFileSync(process.env.SHEETS + '/' + name + '.jpg', Buffer.from(flat.split(',')[1], 'base64'));
  console.log(name + ': ' + Math.round(url.length * 0.75 / 1024) + ' KB, ' + Math.round((Date.now() - t) / 1000) + ' s');
  await page.close();
}
await Promise.all([0, 1, 2].map(async () => { while (names.length) await draw(names.shift()); }));
await browser.close();
server.close();
