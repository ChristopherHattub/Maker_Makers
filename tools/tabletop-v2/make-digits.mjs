#!/usr/bin/env node
// Writes digits.js: the numerals 0-9 of six of the site's fonts as plain outlines, 100 units high. Usage: node tools/tabletop-v2/make-digits.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';
const src = new URL('../../programs/shared/fonts-text.js', import.meta.url), box = {};
vm.runInNewContext(readFileSync(src, 'utf8') + '\nout = FONTDATA;', box);
const pick = ['block', 'round', 'slab', 'arcade', 'comic', 'swash'], fonts = {};
for (const f of pick) {
  const F = box.out[f], k = 100 / F.cap;
  fonts[f] = [...'0123456789'].map((ch) => {
    const loops = []; let cur, x = 0, y = 0;
    for (const m of F.g[ch][1].matchAll(/([mlq])((?:,?-?\d+)*)/g)) {
      const n = (m[2].match(/-?\d+/g) || []).map(Number);
      if (m[1] === 'm') { x = n[0]; y = n[1]; loops.push(cur = [[x, y]]); }
      else if (m[1] === 'l') { x += n[0]; y += n[1]; cur.push([x, y]); }
      else { for (let i = 1; i <= 4; i++) { const t = i / 4, a = 2 * t * (1 - t), b = t * t; cur.push([x + a * n[0] + b * n[2], y + a * n[1] + b * n[3]]); } x += n[2]; y += n[3]; }
    }
    return [Math.round(F.g[ch][0] * k), ...loops.map((l) => l.flatMap((p) => [Math.round(p[0] * k), Math.round(p[1] * k)]))];
  });
}
writeFileSync(new URL('digits.js', import.meta.url), `      // Numerals of the site's own fonts (SIL OFL 1.1), written by tools/tabletop-v2/make-digits.mjs: per digit its width, then its loops x, y, x, y ...
      var DIGITS = ${JSON.stringify(fonts)};
      var NUMERALS = ['Bold block', 'Soft rounded', 'Slab serif', 'Chunky', 'Comic', 'Retro script', 'Roman', 'Runes'], FONT_OF = ['block', 'round', 'slab', 'arcade', 'comic', 'swash'];
      // Distance to a set of closed loops, holes included. Loops are flat lists x, y, x, y ...
      function loops2(loops) {
        return function (x, y) {
          var d = Infinity, inside = false;
          for (var l = 0; l < loops.length; l++) {
            var p = loops[l], n = p.length;
            for (var i = 0, j = n - 2; i < n; j = i, i += 2) {
              var ex = p[j] - p[i], ey = p[j + 1] - p[i + 1], wx = x - p[i], wy = y - p[i + 1], q = ex * ex + ey * ey;
              if (!q) continue;
              var t = clamp((wx * ex + wy * ey) / q, 0, 1), bx = wx - ex * t, by = wy - ey * t, e = bx * bx + by * by;
              if (e < d) d = e;
              if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
            }
          }
          return inside ? -Math.sqrt(d) : Math.sqrt(d);
        };
      }
      // Staves that make runes and roman numerals: strokes [x0, y0, x1, y1] in a 60 x 100 field.
      var RUNES = [[[30, 0, 30, 100], [30, 100, 55, 72]], [[10, 0, 10, 100], [10, 100, 50, 60], [50, 60, 50, 0]], [[20, 0, 20, 100], [20, 78, 50, 55], [50, 55, 20, 32]], [[30, 0, 30, 100], [30, 80, 58, 100], [30, 50, 58, 70]], [[10, 0, 10, 100], [10, 100, 48, 76], [48, 76, 10, 52], [10, 52, 50, 0]],
        [[50, 100, 14, 50], [14, 50, 50, 0]], [[6, 0, 54, 100], [6, 100, 54, 0]], [[10, 0, 10, 100], [50, 0, 50, 100], [10, 62, 50, 38]], [[30, 0, 30, 100], [8, 66, 52, 34]], [[30, 0, 30, 100], [4, 76, 30, 100], [56, 76, 30, 100]]];
      // A number as a flat outline centred on 0: { f(x, y): distance, w, h } for a cap height of h mm. fat: extra stroke in mm.
      function numeral(n, style, h, fat) {
        var k = h / 100, loops = [], strokes = [], x = 0, text = String(n);
        if (style >= 6) {
          var roman = text;
          if (style === 6) { roman = ''; [[90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']].forEach(function (q) { while (n >= q[0]) { roman += q[1]; n -= q[0]; } }); if (!roman) roman = 'O'; }
          roman.split('').forEach(function (ch) {
            var S = style === 7 ? RUNES[+ch] : { I: [[12, 0, 12, 100]], V: [[4, 100, 32, 0], [32, 0, 60, 100]], X: [[4, 0, 56, 100], [4, 100, 56, 0]], L: [[10, 100, 10, 0], [10, 0, 46, 0]], C: [[52, 86, 22, 100], [22, 100, 6, 50], [6, 50, 22, 0], [22, 0, 52, 14]], O: [[30, 0, 56, 50], [56, 50, 30, 100], [30, 100, 4, 50], [4, 50, 30, 0]] }[ch];
            S.forEach(function (s) { strokes.push(rod2([(x + s[0]) * k, s[1] * k], [(x + s[2]) * k, s[3] * k], h * 0.07)); });
            x += { I: 34, V: 74, X: 70, L: 56, C: 62, O: 70 }[ch] || 72;
          });
          x -= 10;
        } else text.split('').forEach(function (ch) {
          var g = DIGITS[FONT_OF[style]][+ch];
          g.slice(1).forEach(function (l) { loops.push(l.map(function (v, i) { return i % 2 ? v * k : (v + x) * k; })); });
          x += g[0];
        });
        var raw = style >= 6 ? function (a, b) { var d = 1e9; for (var i = 0; i < strokes.length; i++) d = Math.min(d, strokes[i](a, b)); return d; } : loops2(loops), W = x * k;
        return { f: function (a, b) { return raw(a + W / 2, b + h / 2) - (fat || 0); }, w: W, h: h };
      }
`);
