      // =======================================================================
      // Game Piece Pawn (source: tools/tabletop-v2/game-pawn.js): twelve pawns, dressable heroes and sets of four team colours.
      // =======================================================================
      var STYLES = ['Classic pawn', 'Peg person', 'Cone', 'Bell', 'Gem', 'Little hero', 'Meeple', 'Ghost', 'Skull', 'Robot', 'Cat', 'Slime'];
      var OWN = [[C.red, C.gold, C.ivory], [C.blue, C.sunny, C.red], [C.ember, C.snow, C.onyx], [C.gold, C.wine, C.ivory], [C.violet, C.silver, C.mint], [C.blue, C.gold, C.red], [C.forest, C.gold, C.onyx], [C.snow, C.violet, C.rose], [C.ivory, C.onyx, C.red], [C.silver, C.ember, C.teal], [C.ember, C.snow, C.teal], [C.moss, C.forest, C.rose]];
      var TEAMS = [C.red, C.blue, C.forest, C.sunny];
      // Every maker returns [name, colour, triangles] lists about 33 units high, feet on 0. a, b, c: main, trim and accent colour.
      function faceOn(f, ex, ey, r, my, tag, draft, sleepy) { // two eyes and a smile on the front of a shape
        var z = frontOf(f, ex, ey), m = frontOf(f, 0, my);
        return keep('face' + tag + draft + r, function () { return sculpt(any([both3(sleepy ? path([[ex - r, ey, z, 0.5], [ex, ey - r * 0.6, z + 0.2, 0.55], [ex + r, ey, z - 0.2, 0.5]]) : ell([ex, ey, z], [r, r * 1.4, 0.9])), path([[-1.8, my + 0.5, m, 0.5], [0, my - 0.4, m + 0.1, 0.55], [1.8, my + 0.5, m, 0.5]])]), [-ex - 4, my - 3, -2], [ex + 4, ey + 4, 16], draft ? 0.6 : 0.3, { prop: 0 }); });
      }
      function figure(p, col, n, draft) {
        var s = p.style, a = col[0], b = col[1], c = col[2], ink = '#2b2431', w = p.bodyW / 100, hd = p.headSize / 100, cell = cellOf(draft), tag = [s, w, hd, n, draft].join();
        function made(name, color, key, f, lo, hi, o) { return [name, color, keep('pawn' + key + tag, function () { return sculpt(f, lo, hi, o && o.cell && !draft ? o.cell : cell, o); })]; }
        function spun(name, color, key, pts, m) { return [name, color, keep('pawn' + key + tag, function () { return turnedPiece(pts, n, m, draft ? 1.2 : 0.5); })]; }
        function neckRing(r, y, h, stem) { return ['trim', b, keep('ring' + [r, y, h] + tag, function () { return turnedPiece([[stem, y - (r - stem) * 1.02, 1], [r - h * 0.25, y - h * 0.3], [r, y + h * 0.2], [r - h * 0.35, y + h * 0.7], [r - h, y + h * 0.85, 1]], n, null, 0.35); })]; }
        var R = 9 * w, H = 6.6 * hd;
        if (s === 0) return [spun('body', a, 'b', [[R, -0.5, 1], [R * 0.98, 0.6], [R * 0.6, 5.5], [R * 0.44, 13], [R * 0.4, 19.4, 1]]), neckRing(R * 0.76, 19.4, 1.5, R * 0.3), neckRing(R * 0.55, 21.2, 1, R * 0.3), spun('head', a, 'h', [[R * 0.32, 20, 1], [H * 0.98, 24.6], [H, 26.4], [H * 0.74, 31], [0.05, 33, 1]])];
        if (s === 1) { // a wooden peg with a cap and a face
          var peg = ell([0, 23.4, 0], [7.2 * hd, 7.4 * hd, 7.2 * hd]);
          return [spun('body', a, 'b', [[R * 0.92, -0.5, 1], [R, 4], [R * 0.92, 11], [R * 0.62, 17.4], [R * 0.4, 19, 1]]), made('head', '#f3c9a5', 'h', peg, [-10, 14.5, -10], [10, 33, 10], { prop: 0.8 }), ['face', ink, faceOn(peg, 2.7 * hd, 22, 0.95, 18.8, tag, draft)],
            made('hat', c, 'c', any([function (x, y, z) { return Math.max(peg(x, y, z) - clamp(y - 25.4, 0, 1), 25.4 - y); }, function (x, y, z) { var r = Math.hypot(x, (z - 2) * 0.88) - 8.6 * hd; return Math.max(r, y - 28, (r - y + 27.3) * 0.7, -z); }, ball([0, 24 + 8 * hd, 0], 1.3)], 0.5), [-11, 23, -11], [11, 36, 14]),
            made('trim', b, 't', function (x, y, z) { return Math.max(Math.hypot(x, z) - R * 0.99, Math.abs(y - 8.5) - 1.2); }, [-13, 6, -13], [13, 11, 13])];
        }
        if (s === 2) return [spun('body', a, 'b', [[R, -0.5, 1], [R, 1.4, 1], [R * 0.86, 2.6, 1], [H * 0.42, 24, 1]]), ['trim', b, keep('bands' + tag, function () { return merge([[6, 11], [14.6, 18.6]].map(function (q) { function r(y) { return lerp(R * 0.86, H * 0.42, (y - 2.6) / 21.4); } return turnedPiece([[r(q[0]) + 0.05, q[0], 1], [r(q[0]) + 0.6, q[0] + 0.7, 1], [r(q[1]) + 0.6, q[1] - 0.4, 1], [r(q[1]) - 0.2, q[1], 1]], n, null, 1); })); })], spun('head', c, 'h', [[H * 0.3, 21.4, 1], [H * 0.84, 26.4], [H * 0.86, 28.4], [H * 0.5, 32], [0.05, 33, 1]])];
        if (s === 3) return [spun('body', a, 'b', [[R * 1.08, -0.5, 1], [R * 1.08, 1.4, 1], [R * 0.86, 5], [R * 0.76, 12], [R * 0.6, 18.4], [R * 0.2, 22.4], [0.05, 22.6, 1]]), ['trim', b, keep('bellbands' + tag, function () { return merge([turnedPiece([[R * 0.9, 1.6, 1], [R * 1.06, 3.2], [R * 0.96, 4.6], [R * 0.8, 5, 1]], n, null, 0.4), turnedPiece([[R * 0.7, 13, 1], [R * 0.83, 14.4], [R * 0.72, 15.8], [R * 0.5, 16, 1]], n, null, 0.4)]); })], spun('head', b, 'h', [[R * 0.2, 20.4, 1], [H * 0.36, 23.4], [H * 0.7, 28], [H * 0.7, 29.6], [H * 0.4, 32], [0.05, 33, 1]])];
        if (s === 4) { var g = polygonal(8, 0), k = 8 * (draft ? 3 : 6); return [['body', a, keep('gem' + tag, function () { return turnedPiece([[R, -0.5, 1], [R * 1.04, 2.4, 1], [R * 0.42, 10, 1], [R * 0.36, 13, 1]], k, g, 9); })], ['trim', b, keep('gemring' + tag, function () { return turnedPiece([[R * 0.3, 10.6, 1], [R * 0.62, 13.2, 1], [R * 0.3, 15.6, 1]], k, g, 9); })], ['head', c, keep('gemhead' + tag, function () { return turnedPiece([[R * 0.22, 13.4, 1], [H * 1.25, 24.4, 1], [H * 1.25, 25.6, 1], [H * 0.72, 33, 1], [0.05, 33, 1]], k, polygonal(8, 0), 9); })]]; }
        if (s === 5) return hero({ hat: p.hat, face: p.face, hold: p.hold, beard: p.beard >= 1, girth: w, skin: hex([C.ivory, C.sand, C.oak, C.walnut, C.moss, C.lilac][p.skin]) === hex(C.ivory) ? '#f6d3b3' : hex([C.ivory, C.sand, C.oak, C.walnut, C.moss, C.lilac][p.skin]), robe: a, hatC: p.hat === 2 || p.hat === 7 || p.hat === 8 ? '#b9c1cc' : p.hat === 6 ? '#ffffff' : a, trim: b, accent: c, hair: hex([C.walnut, C.onyx, C.gold, C.ember, C.silver, C.rose][p.hair]) }, draft);
        if (s === 6) {
          var m = function (x, y) { x = Math.abs(x) / w; return smin(smin(Math.hypot(x, y - 26) - 6.6 * hd, poly2([[0, 0], [3, 0], [3.4, 2.2], [5, 0], [11, 0], [11.4, 1.4], [8, 10.4], [14, 13.6], [14.4, 16.8], [6, 20], [0, 22]])(x, y) - 0.6, 1.6), Math.max(x - 2, 1.4 - y, 1), 0.01) * Math.min(w, 1); };
          return [made('body', a, 'b', slab(m, 5.4, 1.6), [-17 * w - 1, -0.5, -7], [17 * w + 1, 35, 7]), made('trim', b, 't', put(slab(function (x, y) { return Math.max(m(x, y), y - 9, 6.8 - y); }, 5.9, 0.4), [0, 0, 0]), [-17 * w, 5, -7], [17 * w, 11, 7]), made('heart', c, 'e', put(slab(heart2(2.7), 0.9, 0.4), [0, 15.6, 5.5]), [-4, 11, 4], [4, 20, 7], { cell: 0.3 })];
        }
        if (s === 7) {
          var sheet = turned(function (y) { return (10.2 - 1.9 * smooth(0, 16, y)) * (y > 19 ? Math.sqrt(Math.max(1 - Math.pow((y - 19) / 13.6, 2), 0.001)) : 1) * w; }, 32.6, 1), gh = function (x, y, z) { var q = Math.atan2(z, x), e = 1 - smooth(0, 14, y); return any([sheet, both3(cap([7.4 * w, 16, 1.4], [11.6 * w, 18.6, 4], 2.6, 1.9))], 1.4)(x, y, z) - e * (0.9 * Math.cos(q * 7) - 0.4); };
          return [made('body', a, 'b', gh, [-16, -0.5, -14], [16, 34, 14], { prop: 0.8 }), ['face', ink, faceOn(gh, 3.2, 23.5, 1.5, 18.6, tag, draft)], made('cheeks', c, 'k', both3(ell([6 * w, 20, frontOf(gh, 6 * w, 20)], [1.5, 1, 0.7])), [-9, 18, 0], [9, 22, 12], { cell: 0.3 }), made('trim', b, 't', any([put(slab(poly2([[0, 0], [5.4, 3], [5.4, -3]]), 1.3, 0.6), [0.6, 14.4, frontOf(gh, 0, 14.4) + 0.2]), put(slab(poly2([[0, 0], [-5.4, -3], [-5.4, 3]]), 1.3, 0.6), [-0.6, 14.4, frontOf(gh, 0, 14.4) + 0.2]), ball([0, 14.4, frontOf(gh, 0, 14.4) + 0.4], 1.6)]), [-7, 9, 5], [7, 19, 14], { cell: 0.32 })];
        }
        if (s === 8) {
          var sk = any([ell([0, 20.6, -0.6], [10.4 * hd, 10.6 * hd, 11 * hd]), both3(ell([6, 14.6, 4.6], [3.6, 2.6, 3.4])), function (x, y, z) { return Math.max(Math.abs(x) - 5.6, Math.abs(y - 9.4) - 4.6, Math.abs(z - 2.6) - 4.6) - 0.6; }], 2.2);
          var hollow = any([both3(ell([4.3, 18, 10.4], [3, 3.2, 4])), function (x, y, z) { return Math.max(poly2([[0, 15.4], [1.7, 12], [-1.7, 12]])(x, y), 6 - z); }, function (x, y, z) { return Math.max(Math.min(Math.abs(x) - 0.35, Math.abs(Math.abs(x) - 2.6) - 0.35, Math.abs(y - 8.4) - 0.9 * (z - 7.1)), 6.2 - z, y - 10.8, 5 - y, Math.abs(x) - 5); }]);
          return [spun('body', b, 'b', [[R, -0.5, 1], [R, 0.8, 1], [R * 0.76, 2.4, 1], [R * 0.76, 2.8, 1], [R * 1.02, 5.2, 1], [R * 1.02, 6.4, 1], [0.05, 6.4, 1]]), made('head', a, 'h', less(sk, hollow), [-13, 5.9, -13], [13, 34, 13], { prop: 0.8 }), made('eyes', c, 'e', both3(function (x, y, z) { return Math.max(ell([4.3, 18, 7], [2, 2.1, 1.6])(x, y, z), -9); }), [-8, 14, 4], [8, 22, 11], { cell: 0.32 })];
        }
        if (s === 9) {
          var rb = function (x0, y0, z0, q) { return function (x, y, z) { var dx = Math.abs(x) - x0 + q, dy = Math.abs(y) - y0 + q, dz = Math.abs(z) - z0 + q; return Math.min(Math.max(dx, dy, dz), 0) + Math.hypot(Math.max(dx, 0), Math.max(dy, 0), Math.max(dz, 0)) - q; }; };
          return [made('body', a, 'b', any([put(rb(7.6 * w, 7, 6, 1.4), [0, 9.6, 0]), both3(put(rb(2.6, 2.6, 3.6, 1), [4 * w, 1.6, 0.6])), both3(cap([9.4 * w, 12.4, 0], [9.8 * w, 6, 1.2], 2, 2))]), [-15 * w, -0.5, -8], [15 * w, 17.5, 8], { prop: 0.8 }),
            made('head', a, 'h', any([put(rb(8.4 * hd, 6 * hd, 7 * hd, 2), [0, 22.6, 0]), function (x, y, z) { return Math.max(Math.hypot(x, z) - 3.4, Math.abs(y - 16.4) - 2); }]), [-12, 14.6, -10], [12, 31, 10], { prop: 0.8 }),
            made('trim', b, 't', any([both3(function (x, y, z) { return Math.max(Math.hypot(y - 22.6, z) - 2.8, Math.abs(x - 8.8 * hd) - 1.1); }), cap([0, 22 + 6 * hd, 0], [0, 25 + 6 * hd, 0], 0.9), ball([0, 26.6 + 6 * hd, 0], 1.9), put(rb(4.6 * w, 2.6, 0.8, 0.5), [0, 10.4, 6])]), [-13, 6, -4], [13, 37, 8], { cell: 0.34, prop: 0.8 }),
            made('eyes', c, 'e', any([both3(put(slab(disc2(2), 0.8, 0.3), [3.6 * hd, 23.8, 7 * hd])), put(rb(2.6, 0.6, 0.7, 0.3), [0, 19.4, 7 * hd]), put(slab(heart2(1.4), 0.6, 0.2), [0, 10.2, 6.8])]), [-8, 6, 4], [8, 28, 10], { cell: 0.28 })];
        }
        if (s === 10) {
          var bd = any([ell([0, 7, -1.6], [8.8 * w, 8.6, 8.4 * w]), ell([0, 12, 0.6], [6 * w, 7, 6]), both3(cap([3 * w, 8, 5], [3 * w, 1.6, 6.4], 2.4, 2.2)), both3(ell([6.6 * w, 1.8, 3.4], [2.8, 2.2, 4]))], 1.4), hf = ell([0, 22, 1.4], [8.8 * hd, 7.4 * hd, 7.4 * hd]);
          var ears = both3(put(slab(function (x, y) { return poly2([[-3.6, -3], [3.6, -3], [0.6, 5]])(x, y) - 0.8; }, 1.6, 0.8), [5.4 * hd, 22 + 7 * hd, 1], -16)), inner = both3(put(slab(poly2([[-2.4, -2], [2.4, -2], [0.5, 3.6]]), 1, 0.3), [5.4 * hd, 22 + 7 * hd, 2.4], -16)), hz = function (x, y) { return frontOf(hf, x, y); };
          return [made('body', a, 'b', bd, [-13, -0.5, -12], [13, 19, 12]), made('head', a, 'h', any([hf, ears], 0.8), [-12, 13, -8], [12, 36, 11], { prop: 0.8 }), made('trim', b, 't', any([ell([0, 11, 5.2], [3.8 * w, 5, 2.6]), both3(ell([1.8, 19.8, hz(1.8, 19.8) - 0.2], [2.4, 1.8, 1.3])), path([[5 * w, 2, -8, 2.2], [11 * w, 2, -5, 2.1], [12 * w, 2.4, 1, 2]])]), [-14, -0.5, -12], [16 * w, 23, 12], { cell: 0.36 }),
            made('eyes', ink, 'e', any([both3(ell([3.8, 23, hz(3.8, 23)], [1.3, 1.8, 0.8])), ell([0, 21, hz(0, 21) + 1], [0.9, 0.7, 0.8])]), [-6, 18, 2], [6, 27, 12], { cell: 0.28 }), made('collar', c, 'c', any([function (x, y, z) { return Math.max(Math.hypot(x, z - 1) - 6.5 * w, Math.abs(y - 16) - 0.9); }, ball([0, 14.6, 7 * w + 0.6], 1.5), inner]), [-9, 12, -7], [9, 36, 11], { cell: 0.34 })];
        }
        var blob = any([ell([0, 5, 0], [12 * w, 18, 12 * w]), path([[0, 21, 0, 3.2], [0.6, 25, 0, 2], [2.8, 28.6, 0, 1.2]])], 2.4), goo = function (x, y, z) { var q = Math.atan2(z, x); return Math.max(blob(x, y, z) - (1 - smooth(0, 6, y)) * (0.4 + 1.1 * Math.cos(q * 5 + 0.6)), -1 - y) * 0.85; };
        return [made('body', a, 'b', goo, [-16 * w, -0.5, -16 * w], [16 * w, 33, 16 * w]), ['face', ink, faceOn(goo, 3.6 * w, 12.6, 1.5, 8.6, tag, draft)], made('cheeks', c, 'k', both3(ell([6.6 * w, 9.8, frontOf(goo, 6.6 * w, 9.8)], [1.5, 1, 0.7])), [-10, 8, 0], [10, 12, 14], { cell: 0.3 }), made('trim', b, 't', any([ball([-7 * w, 15.5, 4.6 * w], 1.7), ball([6 * w, 18, 2 * w], 1.3), ball([-3, 20, 5.4 * w], 1)]), [-11, 12, -2], [10, 22, 11], { cell: 0.32 })];
      }
      function buildPawn(p, draft) {
        var M = new Model(), team = p.count >= 1, n = draft ? 32 : p.facets >= 64 ? 96 : Math.round(p.facets), own = OWN[p.style], k = (p.height - p.baseT) / 33, R = p.baseDia / 2;
        R = Math.max(R, [9.2, 9.2, 9.2, 9.9, 9.6, p.hold ? 14.6 : 11, 12.4, 11.8, 9.6, 9.4, 14.4, 13.6][p.style] * (p.style === 10 ? Math.max(1, p.bodyW / 100) : p.bodyW / 100) * k); // the foot grows with the figure, so nothing hangs over it
        [0, 1, 2, 3].slice(0, team ? 4 : 1).forEach(function (i) {
          var bone = 'p' + i, at = team ? [(i % 2 ? 1 : -1) * (Math.max(R, 11 * k) + 3), 0, (i < 2 ? -1 : 1) * (Math.max(R, 11 * k) + 3)] : [0, 0, 0], main = team ? hex(TEAMS[i]) : tint(p.cMain, own[0]), col = [main, tint(p.cTrim, own[1]), tint(p.cAccent, own[2])];
          if (team && p.style === 3 && p.cTrim < 0) col[1] = hex(C.ivory);
          M.add('base' + i, bone, p.cBase >= 0 ? hex(Math.round(p.cBase)) : p.style === 7 || p.style === 11 ? col[1] : main, keep(['foot', R, p.baseT, n, p.weight, p.pocketDia, p.pocketDepth, i, team, k].join(), function () {
            var r = 1 / Math.cos(Math.PI / n), t = turnedPiece([[R * 0.97, 0, 1], [R, 0.6, 1], [R, p.baseT - 0.9, 1], [R - 0.9, p.baseT, 1]], n, function (q) { return q * r; }, 9);
            return shift(p.weight >= 1 ? hollowFoot(t, p.pocketDia / 2, Math.min(p.pocketDepth, p.baseT - 1)) : t, at);
          }));
          figure(p, col, n, draft).forEach(function (e) { M.add(e[0] + i, bone, e[1], shift(e[2], [at[0], p.baseT - (p.style > 4 ? 0.3 : 0), at[2]], 0, 0, 0, k)); });
        });
        return M;
      }
      function hollowFoot(t, r, depth) { // a flat-roofed round pocket in the underside; the short bridge over it prints clean
        var o = [], rim = [], i, y0 = 0, cx = 0, cz = 0;
        for (i = 0; i < t.length; i += 9) if (t[i + 1] < 1e-4 && t[i + 4] < 1e-4 && t[i + 7] < 1e-4) { cx = t[i]; cz = t[i + 2]; rim.push([t[i + 6], t[i + 8]]); } else for (var c = 0; c < 9; c++) o.push(t[i + c]);
        var R = Math.hypot(rim[0][0] - cx, rim[0][1] - cz), k = Math.min(r, R - 1.6) / R, n = rim.length;
        function P(j, s, y) { var q = rim[j % n]; return [cx + (q[0] - cx) * s, y0 + y, cz + (q[1] - cz) * s]; }
        function push(a, b, d) { o.push(a[0], a[1], a[2], b[0], b[1], b[2], d[0], d[1], d[2]); }
        for (i = 0; i < n; i++) { push(P(i, k, 0), P(i + 1, k, 0), P(i + 1, 1, 0)); push(P(i, k, 0), P(i + 1, 1, 0), P(i, 1, 0)); push(P(i, k, depth), P(i + 1, k, depth), P(i + 1, k, 0)); push(P(i, k, depth), P(i + 1, k, 0), P(i, k, 0)); push([cx, depth, cz], P(i + 1, k, depth), P(i, k, depth)); }
        return new Float32Array(o);
      }
//#page
      // -----------------------------------------------------------------------
      // The page
      // -----------------------------------------------------------------------
      function isHero(p) { return p.style === 5; }
      function set(v) { return Object.assign({ style: 0, height: 40, bodyW: 100, headSize: 100, baseDia: 24, baseT: 4, hat: 1, face: 0, hold: 0, beard: 0, skin: 0, hair: 0, count: 0, cMain: -1, cTrim: -1, cAccent: -1, cBase: -1 }, v); }
      window.MM_GENERATOR = tabletopPage({
        build: buildPawn, code: 'MM-072', category: 'TABLETOP // PIECES', title: 'Game Piece Pawn', fileName: 'Game_Pawn', minFrame: 62, view: [22, 14], table: 1.9, openGroups: ['Shape'], hint: 'Tap the pawn to make it hop', idle: ['hop', 'wobble', 'nod', 'spin'],
        partNames: (function () {
          var o = {}, L = { base: 'Base', body: 'Body', head: 'Head', trim: 'Trim', hat: 'Hat', face: 'Face', hands: 'Hands', sash: 'Hem', eyes: 'Eyes', cheeks: 'Cheeks', hair: 'Hair', hatTrim: 'Hat trim', hold: 'Held item', holdTrim: 'Held item trim', heart: 'Heart', collar: 'Collar and ears' };
          Object.keys(L).forEach(function (k) { [0, 1, 2, 3].forEach(function (i) { o[k + i] = L[k] + (i ? ' ' + (i + 1) : ''); }); });
          return o;
        })(),
        parameters: [
          choice('Shape', 'style', 'Style', STYLES), choice('Shape', 'count', 'How many', ['One pawn', 'Four team colours']), slider('Shape', 'height', 'Height', ' mm', 22, 70, 1, 40), slider('Shape', 'bodyW', 'Body width', '%', 60, 130, 5, 100), slider('Shape', 'headSize', 'Head size', '%', 60, 140, 5, 100, { showIf: function (p) { return [5, 7, 11].indexOf(p.style) < 0; } }),
          slider('Shape', 'facets', 'Facets (smooth ↔ faceted)', ' sides', 6, 72, 2, 72, { format: function (v) { return v >= 64 ? 'Very smooth' : v + ' sides'; }, showIf: function (p) { return p.style < 4; } }),
          choice('Hero', 'hat', 'Hat', HATS, 1, { showIf: isHero }), choice('Hero', 'face', 'Face', FACES, 0, { showIf: isHero }), choice('Hero', 'hold', 'Holding', HOLDS, 0, { showIf: isHero }), choice('Hero', 'beard', 'Beard', ['Off', 'On'], 0, { showIf: isHero }), choice('Hero', 'skin', 'Skin', ['Light', 'Tan', 'Brown', 'Dark', 'Goblin green', 'Fae lilac'], 0, { showIf: isHero }), choice('Hero', 'hair', 'Hair', ['Brown', 'Black', 'Blonde', 'Red', 'Silver', 'Pink'], 0, { showIf: isHero }),
          slider('Base', 'baseDia', 'Base diameter', ' mm', 14, 36, 1, 24), slider('Base', 'baseT', 'Base thickness', ' mm', 3, 8, 0.5, 4), choice('Base', 'weight', 'Underside', ['Solid', 'Weight pocket']), slider('Base', 'pocketDia', 'Pocket diameter', ' mm', 6, 24, 1, 14, { showIf: function (p) { return p.weight > 0; } }), slider('Base', 'pocketDepth', 'Pocket depth', ' mm', 1, 5, 0.5, 3, { showIf: function (p) { return p.weight > 0; } })
        ],
        looks: [
          { label: 'Classic pawn', values: set({}) }, { label: 'Wizard', values: set({ style: 5, hat: 1, hold: 2, beard: 1, hair: 4, cMain: C.violet }) }, { label: 'Knight', values: set({ style: 5, hat: 2, hold: 1, cMain: C.red }) }, { label: 'Rogue', values: set({ style: 5, hat: 5, face: 1, hold: 4, cMain: C.forest }) }, { label: 'Viking', values: set({ style: 5, hat: 7, face: 3, hold: 3, beard: 1, hair: 3, cMain: C.walnut, cTrim: C.ivory }) },
          { label: 'Princess', values: set({ style: 5, hat: 4, hair: 2, cMain: C.rose, cAccent: C.violet }) }, { label: 'Goblin king', values: set({ style: 5, hat: 3, face: 3, skin: 4, hair: 1, hold: 5, cMain: C.wine }) }, { label: 'Party guest', values: set({ style: 5, hat: 10, face: 1, hair: 5, cMain: C.sunny, cTrim: C.rose, cAccent: C.teal }) },
          { label: 'Little ghost', values: set({ style: 7 }) }, { label: 'Bone lord', values: set({ style: 8 }) }, { label: 'Robot', values: set({ style: 9 }) }, { label: 'Ginger cat', values: set({ style: 10 }) }, { label: 'Slime', values: set({ style: 11 }) }, { label: 'Crystal', values: set({ style: 4 }) },
          { label: 'Meeple team', values: set({ style: 6, count: 1, height: 28 }) }, { label: 'Hero team', values: set({ style: 5, hat: 2, hold: 3, count: 1, height: 34 }) }
        ],
        cats: [
          { key: 'style', label: 'Styles', items: STYLES }, { key: 'hat', label: 'Hats', items: HATS, with: { style: 5 }, show: isHero, view: [16, 10] }, { key: 'face', label: 'Faces', items: FACES, with: { style: 5, hat: 0 }, only: /^(head|eyes|cheeks|hair)/, show: isHero, view: [8, 4] },
          { key: 'hold', label: 'Holding', items: HOLDS, with: { style: 5, hat: 0 }, show: isHero, view: [10, 6] }, { key: 'skin', label: 'Skin', items: ['Light', 'Tan', 'Brown', 'Dark', 'Goblin', 'Fae'], with: { style: 5, hat: 0 }, only: /^(head|eyes|cheeks|hair)/, show: isHero, view: [8, 4] }, { key: 'hair', label: 'Hair', items: ['Brown', 'Black', 'Blonde', 'Red', 'Silver', 'Pink'], with: { style: 5, hat: 0 }, only: /^(head|eyes|cheeks|hair)/, show: isHero, view: [8, 4] }
        ],
        paints: [['Body', 'cMain'], ['Trim', 'cTrim'], ['Details', 'cAccent'], ['Base', 'cBase']],
        own: function (p, k) { var l = OWN[Math.round(p.style)]; return { cMain: l[0], cTrim: l[1], cAccent: l[2], cBase: l[0] }[k]; },
        react: { style: ['drop', null, ['star', 'spark'], 0.1], count: ['drop', null, ['star'], 0.12], height: ['hop'], bodyW: ['swell'], headSize: ['nod'], facets: ['spin'], hat: ['nod', null, ['star', 'spark']], face: ['wobble', null, ['heart']], hold: ['hop', null, ['star']], beard: ['nod', null, ['spark']], skin: ['spin'], hair: ['nod', null, ['heart']], baseDia: ['wobble'], baseT: ['hop'], weight: ['flip'], pocketDia: ['wobble'], pocketDepth: ['wobble'] },
        surprise: function (v) { return { count: 0, style: Math.random() < 0.55 ? 5 : v.style, beard: Math.random() < 0.3 ? 1 : 0 }; }
      });
