#!/usr/bin/env node
// Draws the picture sheets of the Items tab and of the Workshop: assets/prop-cards/items.webp and <id>.webp for each prop. Run it after changing a shape,
// a look, an option or a default. Usage: node tools/props/cards.mjs [items] [mug ...]      Needs playwright (npm install --no-save playwright) and a Chromium.
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = fileURLToPath(new URL('../../', import.meta.url)), out = root + 'assets/prop-cards/';
const type = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', woff2: 'font/woff2' };
const server = createServer((q, r) => { try { const f = decodeURIComponent(q.url.split('?')[0]), d = readFileSync(root + f); r.writeHead(200, { 'content-type': type[f.split('.').pop()] || 'application/octet-stream' }); r.end(d); } catch { r.writeHead(404); r.end(); } }).listen(0, '127.0.0.1');
await new Promise((r) => server.on('listening', r));
const browser = await chromium.launch(), page = await browser.newPage();
page.on('pageerror', (e) => console.error(e.message));
await page.goto('http://127.0.0.1:' + server.address().port + '/programs/prop-maker.html');
await page.waitForFunction('window.MM_STAGE && window.MM_STYLE_CARDS');
const ids = (readFileSync(root + 'js/workshop-props.js', 'utf8').match(/^ {2}\['[\w-]+/gm) || []).map((s) => s.slice(4));
mkdirSync(out, { recursive: true });
for (const id of process.argv.slice(2).length ? process.argv.slice(2) : ['items', ...ids]) {
  const url = await page.evaluate((k) => window.MM_STYLE_CARDS(window.THREE, k).toDataURL('image/webp', 0.86), id);
  const data = Buffer.from(url.split(',')[1], 'base64');
  writeFileSync(out + id + '.webp', data);
  console.log(id + ': ' + Math.round(data.length / 1024) + ' KB');
}
await browser.close();
server.close();
