#!/usr/bin/env node
// Draws the menu pictures: assets/style-cards/item-clicker.webp. Run it after build.mjs when a shape, a skin or a piece changed.
// Usage: node tools/item-clicker/cards.mjs   Needs Playwright with Chromium.
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = fileURLToPath(new URL('../../', import.meta.url));
const type = { html: 'text/html', js: 'text/javascript', css: 'text/css', woff2: 'font/woff2' };
const server = createServer((q, r) => { try { const f = decodeURIComponent(q.url.split('?')[0]), d = readFileSync(root + f); r.writeHead(200, { 'content-type': type[f.split('.').pop()] || 'application/octet-stream' }); r.end(d); } catch { r.writeHead(404); r.end(); } }).listen(0, '127.0.0.1');
await new Promise((r) => server.on('listening', r));
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
page.on('pageerror', (e) => console.error(e.message));
await page.goto('http://127.0.0.1:' + server.address().port + '/programs/item-clicker.html');
const url = await page.evaluate(() => window.MM_STYLE_CARDS(window.THREE).toDataURL('image/webp', 0.8));
const data = Buffer.from(url.split(',')[1], 'base64');
writeFileSync(root + 'assets/style-cards/item-clicker.webp', data);
console.log('assets/style-cards/item-clicker.webp: ' + Math.round(data.length / 1024) + ' KB');
await browser.close();
server.close();
