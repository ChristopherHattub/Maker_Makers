#!/usr/bin/env node
// Writes letters.js: the letters of four of the site's fonts as plain outlines, 100 units high. Usage: node tools/organize-v2/make-letters.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';
const src = new URL('../../programs/shared/fonts-text.js', import.meta.url), box = {};
vm.runInNewContext(readFileSync(src, 'utf8') + '\nout = FONTDATA;', box);
const CH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789&!?.\'-+', pick = [['block', 'Bold'], ['round', 'Rounded'], ['slab', 'Slab'], ['comic', 'Handwritten']], fonts = {};
for (const [f] of pick) {
  const F = box.out[f], k = 100 / F.cap;
  fonts[f] = [...CH].map((ch) => {
    if (!F.g[ch]) return 0;
    const loops = []; let cur, x = 0, y = 0;
    for (const m of F.g[ch][1].matchAll(/([mlq])((?:,?-?\d+)*)/g)) {
      const n = (m[2].match(/-?\d+/g) || []).map(Number);
      if (m[1] === 'm') { x = n[0]; y = n[1]; loops.push(cur = [[x, y]]); }
      else if (m[1] === 'l') { x += n[0]; y += n[1]; cur.push([x, y]); }
      else { for (let i = 1; i <= 3; i++) { const t = i / 3, a = 2 * t * (1 - t), b = t * t; cur.push([x + a * n[0] + b * n[2], y + a * n[1] + b * n[3]]); } x += n[2]; y += n[3]; }
    }
    return [Math.round(F.g[ch][0] * k), ...loops.map((l) => l.flatMap((p) => [Math.round(p[0] * k), Math.round(p[1] * k)]))];
  });
}
writeFileSync(new URL('letters.js', import.meta.url), `      // Letters of the site's own fonts (SIL OFL 1.1), written by tools/organize-v2/make-letters.mjs: per letter its width, then its loops x, y, x, y ...
      var LETTER_CHARS = ${JSON.stringify(CH)}, FONT_NAMES = ${JSON.stringify(pick.map((p) => p[1]))};
      var LETTERS = ${JSON.stringify(pick.map((p) => fonts[p[0]]))};
`);
