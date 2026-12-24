#!/usr/bin/env node
// Draws the picture sheets of the Styles tab: assets/style-cards/<name>.webp. Run it after changing a shape, a look, an option or a default.
// Usage: node tools/tabletop-v2/cards.mjs [name ...]   Needs puppeteer-core (npm install --no-save puppeteer-core) and Chrome ($CHROME or /usr/bin/google-chrome).
import { createServer } from 'node:http';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const root = fileURLToPath(new URL('../../', import.meta.url)), out = root + 'assets/style-cards/';
const all = ['dice-vault', 'custom-dice', 'miniature-base', 'hex-terrain-tile', 'card-deck-box', 'game-pawn', 'spinner-dial', 'chess-set', 'character-standee'];
const names = process.argv.slice(2).length ? process.argv.slice(2) : all;
const type = { html: 'text/html', js: 'text/javascript', css: 'text/css', woff2: 'font/woff2' };
const server = createServer((q, r) => { try { const f = decodeURIComponent(q.url.split('?')[0]), d = readFileSync(root + f); r.writeHead(200, { 'content-type': type[f.split('.').pop()] || 'application/octet-stream' }); r.end(d); } catch { r.writeHead(404); r.end(); } }).listen(0, '127.0.0.1');
await new Promise((r) => server.on('listening', r));
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'], protocolTimeout: 300000 });
mkdirSync(out, { recursive: true });
await Promise.all(names.map(async (name) => {
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.error(name, e.message));
  await page.goto('http://127.0.0.1:' + server.address().port + '/programs/' + name + '.html');
  await page.waitForFunction('window.MM_STAGE');
  const url = await page.evaluate(() => window.MM_STYLE_CARDS(window.THREE).toDataURL('image/webp', 0.86));
  const data = Buffer.from(url.split(',')[1], 'base64');
  writeFileSync(out + name + '.webp', data);
  console.log(name + ': ' + Math.round(data.length / 1024) + ' KB');
  await page.close();
}));
await browser.close();
server.close();
