#!/usr/bin/env node
// Draws the picture sheets of the Styles tab: assets/style-cards/<name>.webp. Run it after changing a shape, a look, an option or a default.
// Usage: node tools/holiday/cards.mjs [name ...]   Needs playwright (or set CHROME for a Chrome path with puppeteer-core installed).
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = fileURLToPath(new URL('../../', import.meta.url)), out = root + 'assets/style-cards/';
const all = ['turkey-builder', 'cornucopia', 'leaf-press', 'pumpkin-pie-slice', 'acorn-pinecone-set', 'scarecrow-stacker', 'gratitude-place-cards'];
const names = process.argv.slice(2).length ? process.argv.slice(2) : all;
const type = { html: 'text/html', js: 'text/javascript', css: 'text/css', woff2: 'font/woff2' };
const server = createServer((q, r) => { try { const f = decodeURIComponent(q.url.split('?')[0]), d = readFileSync(root + f); r.writeHead(200, { 'content-type': type[f.split('.').pop()] || 'application/octet-stream' }); r.end(d); } catch { r.writeHead(404); r.end(); } }).listen(0, '127.0.0.1');
await new Promise((r) => server.on('listening', r));
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
mkdirSync(out, { recursive: true });
for (const name of names) {
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.error(name, e.message));
  await page.goto('http://127.0.0.1:' + server.address().port + '/programs/' + name + '.html');
  await page.waitForFunction('window.MM_STYLE_CARDS', null, { timeout: 60000 });
  const url = await page.evaluate(() => window.MM_STYLE_CARDS(window.THREE).toDataURL('image/webp', 0.86));
  const data = Buffer.from(url.split(',')[1], 'base64');
  writeFileSync(out + name + '.webp', data);
  console.log(name + ': ' + Math.round(data.length / 1024) + ' KB');
  await page.close();
}
await browser.close();
server.close();
