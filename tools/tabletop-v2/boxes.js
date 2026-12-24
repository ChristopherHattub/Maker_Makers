      // =======================================================================
      // Themed boxes (source: tools/tabletop-v2/boxes.js): walls with a relief, a second shell for the trim colour and a drop-in lid.
      // Used by the Dice Vault and the Card Deck Box.
      // =======================================================================
      var THEMES = ['Classic', 'Treasure chest', 'Spellbook', 'Stone castle', 'Dragon scales', 'Sci-fi crate', 'Rune stone', 'Art deco', 'Honeycomb', 'Wooden crate', 'Quilted', 'Cathedral'];
      // main, trim, lid, inside
      var BOX_OWN = [[C.wine, C.gold, C.wine, C.sand], [C.walnut, C.gold, C.walnut, C.red], [C.ivory, C.violet, C.violet, C.midnight], [C.grey, C.oak, C.grey, C.moss], [C.forest, C.gold, C.forest, C.red], [C.silver, C.ember, C.onyx, C.sky], [C.onyx, C.mint, C.onyx, C.teal], [C.midnight, C.gold, C.midnight, C.wine], [C.sunny, C.ember, C.sunny, C.walnut], [C.oak, C.onyx, C.oak, C.forest], [C.rose, C.snow, C.rose, C.lilac], [C.sand, C.blue, C.sand, C.wine]];
      var GLYPHS = [[[0, -1, 0, 1], [0, 1, 0.6, 0.4]], [[-0.5, -1, -0.5, 1], [-0.5, 0.6, 0.5, 0], [0.5, 0, 0.5, -1]], [[-0.4, -1, -0.4, 1], [-0.4, 1, 0.5, 0.45], [0.5, 0.45, -0.4, 0]], [[-0.5, -1, 0.5, 1], [-0.5, 1, 0.5, -1]], [[0, -1, 0, 1], [-0.55, 0.45, 0, 1], [0.55, 0.45, 0, 1]], [[0.45, 1, -0.4, 0], [-0.4, 0, 0.45, -1]], [[-0.5, -1, -0.5, 1], [0.5, -1, 0.5, 1], [-0.5, 0.25, 0.5, -0.25]]]
        .map(function (g) { return or2.apply(null, g.map(function (s) { return rod2([s[0], s[1]], [s[2], s[3]], 0.13); })); });
      function wave(x, p) { return Math.abs(((x / p) % 1 + 1) % 1 - 0.5) * p; } // distance to the nearest half-period line: p / 2 on the joints, 0 between them
      function hexCell(x, y, a) { // distance to the wall of a honeycomb with cells a wide
        var b = a * 1.7320508, p = [x - Math.round(x / a) * a, y - Math.round(y / b) * b], q = [x + a / 2 - Math.round((x + a / 2) / a) * a, y + b / 2 - Math.round((y + b / 2) / b) * b];
        if (q[0] * q[0] + q[1] * q[1] < p[0] * p[0] + p[1] * p[1]) p = q;
        return a / 2 - Math.max(Math.abs(p[0]), Math.abs(p[0]) * 0.5 + Math.abs(p[1]) * 0.866);
      }
      function brick(x, y, w, h) { var j = Math.floor(y / h), u = x / w + (j & 1) * 0.5, i = Math.floor(u); return { d: Math.min((0.5 - Math.abs(u - i - 0.5)) * w, (0.5 - Math.abs(y / h - j - 0.5)) * h), id: hash2(i, j, 5) }; }
      function step2(d, w) { return smooth(-w, w, d); } // 0 .. 1 across an edge
      // The relief of a wall at q = { side: 0 front, 1 right, 2 back, 3 left, -1 corner; u: mm from the middle of the side; len; s: mm around; L }
      // Returns [mm the wall stands out, mm the trim stands out or a negative number where there is none].
      function wallOf(theme, q, y, H, corner) {
        var e = q.side < 0 ? 0 : q.len / 2 - Math.abs(q.u), n = Math.max(4, Math.round(q.L / 9)), s = q.s, foot = Math.min(y, H - y), a, b, d, m;
        function per(w) { return q.L / Math.max(3, Math.round(q.L / w)); } // a period that closes around the box
        if (theme === 0) { d = q.side < 0 ? -9 : Math.min(e - 1.5, foot - 4.5); return [0.9 - 0.9 * step2(d, 0.4), Math.abs(d - 1.4) < 0.75 ? 0.75 : -0.4]; }
        if (theme === 1) { // planks, iron bands and rivets
          a = 0.8 - 0.8 * smooth(0.55, 0, H / Math.max(2, Math.round(H / 8)) / 2 - wave(y, H / Math.max(2, Math.round(H / 8)))) + 0.12 * Math.sin(s * 0.9 + Math.floor(y / 8) * 2);
          b = q.side < 0 || e < 3.4 ? 0 : q.side % 2 === 0 ? Math.abs(Math.abs(q.u) - q.len * 0.26) - 3.2 : 9;
          m = Math.min(b, y - 3.2, H - 2.4 - y);
          return [a, m < 0.1 ? 1.35 + (wave(m < b ? s : y, m < b ? per(9) : 7) < 0.9 && Math.abs(m === b ? Math.abs(Math.abs(q.u) - q.len * 0.26) : 0) < 1 ? 0.6 : 0) : -0.4];
        }
        if (theme === 2) { // pages on three sides, a ribbed back on the left; a tall box is a standing book with covers in front and behind
          if (H > 46 && (q.side === 0 || q.side === 2)) return [0.2, 1.1 - (Math.abs(Math.min(e, foot) - 3.4) < 0.45 ? 0.5 : 0)];
          if (H > 46 && q.side < 0 && !q.t3) return [0.3, y < 2.4 ? 1.7 : -0.4];
          if (q.side === 3 || (q.side < 0 && (s > q.L * 0.98 || q.t3))) { b = wave(y, H / 4); return [0, 1.1 + (b < 1.6 && y > 4 && y < H - 4 ? 0.8 : 0)]; }
          return [0.35 + 0.35 * Math.cos(y * TAU / 1.6) * smooth(0, 2, e), y < 2.4 ? 1.7 : -0.4];
        }
        if (theme === 3) { a = brick(s, y, per(11), H / Math.max(2, Math.round(H / 5.5))); return [(0.5 + 0.7 * a.id) * smooth(0.2, 0.9, a.d), q.side === 0 && poly2([[-6, -1], [6, -1], [6, H * 0.34], [3.6, H * 0.5], [0, H * 0.58], [-3.6, H * 0.5], [-6, H * 0.34]])(q.u, y) < 0 ? 0.9 + 0.35 * smooth(0.25, 0.6, 1.5 - wave(q.u, 3)) + (Math.abs(y - H * 0.16) < 0.8 || Math.abs(y - H * 0.38) < 0.8 ? 0.5 : 0) : -0.4]; }
        if (theme === 4) { b = per(8.5); return [0.25 + 1.35 * scales2(s, y, b), y < 2.2 || y > H - 2.2 ? 1.5 : -0.4]; }
        if (theme === 5) {
          d = q.side < 0 ? -9 : Math.min(e - 3, foot - 3.4, (e + foot - 11) * 0.7);
          a = Math.min(Math.abs(y - H / 2) - 0.6, 9); m = q.side < 0 || e < 5.5 ? Math.max(4.2 - foot, 0) - 0.1 : 9;
          return [1.1 - 0.9 * step2(d, 0.35) + (d > 2.4 && wave(q.u, 5) < 1.4 && Math.abs(y - H / 2) < H * 0.2 ? 0.7 : 0), (q.side < 0 || e < 4.4) && foot > 1 && foot < Math.max(H * 0.26, 5) ? 1.7 : d > 0.8 && d < 1.7 ? 0.7 : -0.4];
        }
        if (theme === 6) { a = cells(s % q.L, y, per(13), 4, 0.85); b = per(11); d = (s / b) % 1; m = GLYPHS[Math.floor(s / b) % 7]((d - 0.5) * b / 3.3, (y - H / 2) / 3.3) * 3.3; return [0.9 * smooth(0.1, 0.8, a.d) * smooth(-0.2, 0.6, m - 1) + 0.2 * a.id, m < 0.15 ? 0.9 : -0.4]; }
        if (theme === 7) { b = per(10); d = wave(s, b); a = H * 0.62 - (b / 2 - d) * 1.4; return [0.9 * smooth(0, b / 2, d) + 0.2, y < 2 || y > H - 2 || (Math.abs(y - H * 0.86 + (b / 2 - d) * 0.9) < 0.75) || (Math.abs(y - H * 0.7 + (b / 2 - d) * 0.9) < 0.75) || (d > b / 2 - 0.55 && y < H * 0.5) ? 1.35 : -0.4]; }
        if (theme === 8) { d = hexCell(s, y - H / 2, per(8)); return [1.2 - 1.2 * smooth(0.5, 1, d), d < 0.45 || y < 1.4 || y > H - 1.4 ? 1.2 : -0.4]; }
        if (theme === 9) { // slats with a cross brace on every side
          a = 0.45 * smooth(0, 0.5, wave(y, H / Math.max(3, Math.round(H / 7)))) ; b = q.side < 0 ? 0 : Math.min(e - 5, foot - 5); d = q.side < 0 ? 9 : Math.min(Math.abs(Math.abs(q.u) * H - y * q.len + (0) + H * 0) / Math.hypot(H, q.len), 9);
          m = q.side < 0 ? 9 : Math.abs((q.u / (q.len / 2)) * (H / 2) - (y - H / 2)) * (q.len / Math.hypot(H, q.len)); a += b < 0 || m < 2.4 ? 0.9 : 0;
          return [a, q.side >= 0 && Math.hypot(e - 2.5, foot - 2.5) < 1 ? 1.9 : -0.4];
        }
        if (theme === 10) { b = per(11); d = wave(s + y, b); m = wave(s - y, b); a = Math.min(b / 2 - d, b / 2 - m); return [1.1 * Math.pow(clamp(a / (b * 0.32), 0, 1), 0.6), Math.hypot(b / 2 - d, b / 2 - m) < 1.15 ? 1.25 : y < 1.8 || y > H - 1.8 ? 1.2 : -0.4]; }
        b = per(15); d = Math.abs(((s / b) % 1) - 0.5) * b; a = Math.max(d - b * 0.36, y - H * 0.86 + d * d * (H * 0.36) / (b * b * 0.13), 4 - y); // pointed windows
        m = Math.min(Math.abs(a + 0.9) - 0.5, Math.max(d - 0.45, a + 0.9), Math.max(Math.abs(Math.hypot(d, y - H * 0.56) - b * 0.16) - 0.4, a)); return [1.1 * step2(a, 0.35), a < 0 && m < 0.1 ? 0.95 : y < 2 || y > H - 1.6 ? 1.5 : -0.4];
      }
      // What stands on the lid at (x, v), hw and hd half its size: [mm above the edge, mm above that for the trim or negative]
      function lidOf(theme, x, v, hw, hd, comb, room) {
        var ex = hw - Math.abs(x), ev = hd - Math.abs(v), e = Math.min(ex, ev), a, b, d, r = Math.hypot(x, v), flat = smooth(room + 0.6, room + 2, r); // a calm middle for the emblem
        if (comb) { d = hexCell(x, v, 7); return [e < 3 ? 0.8 : 0.8 - 0.8 * smooth(0.5, 1, d) * flat, e > 1 && e < 2.4 ? 0.5 : -0.4]; }
        if (theme === 1) { a = Math.min(hd * 0.62, 13) * Math.sqrt(Math.max(1 - Math.pow(Math.max(Math.abs(v), 0) / hd, 2.2), 0)) + 0.4; b = Math.abs(Math.abs(x) - hw * 0.52) - 3; return [a - (b > 0.4 ? 0.5 * smooth(0.5, 0, 3.6 - wave(v, 7.2)) : 0), ex < 3 || b < 0 ? 0.7 : -0.5]; }
        if (theme === 2) { a = Math.min(ex + ev - 11, 9); return [0.6 - 0.6 * smooth(0.2, 0.7, Math.abs(e - 4.5) - 0.2) * 0.6, a < 0 ? 0.9 : Math.abs(r - room - 1.6) < 0.6 ? 0.7 : -0.4]; }
        if (theme === 3) { a = cells(x + 50, v + 50, 8.5, 3, 0.7); return [flat * (0.4 + 0.8 * a.id) * smooth(0.2, 0.9, a.d) + 0.4 * (1 - flat), -0.4]; }
        if (theme === 4) return [(0.3 + 1.5 * scales2(x, v, 9)) * flat * smooth(0, 1.4, e) + (1 - flat) * 0.7, Math.abs(r - room - 1.2) < 0.7 ? 0.7 : -0.4];
        if (theme === 5) { a = Math.min(e - 3, (ex + ev - 12) * 0.7); return [1 - 0.8 * step2(a, 0.35) + (a > 3 && Math.abs(x) > room + 3 && wave(v, 5) < 1.4 ? 0.8 : 0), a > 0.9 && a < 1.9 ? 0.6 : ex < 9 && ev < 9 && a < -0.4 ? 0.7 : -0.4]; }
        if (theme === 6) { a = cells(x + 50, v + 50, 12, 4, 0.85); b = (Math.atan2(v, x) / TAU + 1) * 10; d = GLYPHS[Math.floor(b) % 7]((0.5 - (b % 1)) * TAU / 10 * (room + 4) / 2.3, (r - room - 4) / 2.3) * 2.3; return [0.9 * smooth(0.1, 0.8, a.d) * smooth(room + 7, room + 8, r) + 0.2, r > room && d < 0.1 && e > 0.8 ? 0.8 : Math.abs(r - room - 0.6) < 0.45 ? 0.8 : -0.4]; }
        if (theme === 7) { a = Math.atan2(v, x); d = Math.abs(((a / TAU * 24) % 1 + 1) % 1 - 0.5) * TAU / 24 * r; return [0.9 * smooth(0.2, 1.1, d) * flat + 0.3, (r > room + 1 && r < room + 2.2) || (e > 1 && e < 2.1) ? 0.8 : -0.4]; }
        if (theme === 8) { d = hexCell(x, v, 8); return [1.1 - 1.1 * smooth(0.5, 1, d) * flat, (d < 0.45 && flat > 0.5) ? 0.4 : -0.4]; }
        if (theme === 9) { a = smooth(0, 0.5, 3.6 - wave(v, 7.2)); return [0.7 * a + (ex < 8 && ex > 1 ? 0.8 : 0), Math.abs(ex - 4.5) < 9 && Math.hypot(ex - 4.5, wave(v, 7.2)) < 1.1 ? 0.8 : -0.4]; }
        if (theme === 10) { d = wave(x + v, 10); a = wave(x - v, 10); b = Math.min(5 - d, 5 - a); return [1.2 * Math.pow(clamp(b / 3, 0, 1), 0.6) * flat * smooth(0, 2, e) + 0.7 * (1 - flat), Math.hypot(5 - d, 5 - a) < 1.1 && flat > 0.9 && e > 1.5 ? 0.6 : -0.4]; }
        if (theme === 11) { a = (Math.atan2(v, x) / TAU * 12 % 1 + 1) % 1 - 0.5; d = Math.abs(Math.hypot(r * Math.cos(a * TAU / 12) - room - 4.4, r * Math.sin(a * TAU / 12)) - 2.6); return [0.4, d < 0.5 || Math.abs(r - room - 0.9) < 0.5 || Math.abs(r - room - 8) < 0.5 && e > 0.8 || (e > 1 && e < 2) ? 0.8 : -0.4]; }
        return [0.8 - 0.8 * smooth(-0.3, 0.4, Math.min(e - 3.4, 9)), (e > 3.6 && e < 4.8) || Math.abs(r - room - 1.4) < 0.6 ? 0.8 : -0.4];
      }
      function sideInfo(o) { // what wallOf wants to know about every point of an outline
        return o.P.map(function (p, i) { return { side: o.side[i], u: o.side[i] < 0 ? 0 : (o.t[i] - 0.5) * o.lens[o.side[i]], len: o.side[i] < 0 ? 0 : o.lens[o.side[i]], s: o.S[i], L: o.L, t3: o.side[i] < 0 && p[0] < 0 }; });
      }
      // o: { w, d, h: outside size of the box without its lid's bulge, t: wall, r: corner, floor, lidT, gap, theme, comb, lidSign, frontSign: 0 or sign number, room, colors: [main, trim, lid, inside], draft, at: [x, z] }
      // Adds body, trim, lid, lidTrim, emblem and front to the model. Returns { ledge, I: inside outline }
      function addCase(M, o) {
        var step = o.draft ? 1.6 : 0.62, O = outline(rect(o.w, o.d), o.r, step), Q = sideInfo(O), H = o.h, t1 = Math.max(1.2, o.t * 0.5), ledge = H - o.lidT, I = O.inset(o.t), th = o.theme, key = ['case', o.w, o.d, H, o.t, o.r, o.floor, o.lidT, o.gap, th, o.draft, o.frontSign ? o.frontRoom : 0].join();
        function rim(i) { // the top edge: finger notch in front, merlons on a castle
          var q = Q[i], y = H;
          if (th === 3) y += q.side < 0 || wave(q.s, O.L / Math.round(O.L / 12)) > 2.8 ? 2.6 : 0;
          if (q.side === 0) y -= (o.lidT + (y > H ? 2.6 : 0) - 0.6) * (1 - smooth(7, 10, Math.abs(q.u)));
          return y;
        }
        M.add('body', 'box', o.colors[0], keep(key + 'body', function () {
          var rings = [O.inset(0.35).push(0, 0)].concat(reliefWall(O, 0.35, H - 2.6 - o.lidT * 0, 0.55 * (o.draft ? 2 : 1), function (i, y) { var v = wallOf(th, Q[i], y, H)[0] * smooth(-0.6, 2, y); return lerp(0.3, v, calm(i, y)); }, 0.75));
          var Ri = O.inset(t1), y = O.P.map(function (p, i) { return rim(i); });
          function ring(src, fy, by) { var r = src.push(0, by || 0); return r.map(function (p, i) { return [p[0], fy(i), p[2]]; }); }
          rings.push(ring(O, function (i) { return Math.max(y[i] - 0.5, ledge + 0.12); }, function (i) { return th === 3 ? 0.8 : 0.4; }), ring(O, function (i) { return y[i]; }, function () { return 0; }));
          var grip = function (i) { return Q[i].side < 0 ? 0 : -(o.gap + 0.12) * (1 - smooth(2, 5, Math.abs(Math.abs(Q[i].u) - Q[i].len * 0.36))); }; // four pairs of soft bumps hold the lid
          rings.push(ring(Ri, function (i) { return y[i]; }), ring(Ri, function (i) { return Math.min(y[i], H - 0.7) - 0.02; }, grip), ring(Ri, function (i) { return ledge + 0.06; }, grip), ring(Ri, function () { return ledge; }), ring(I, function () { return ledge; }), ring(I, function () { return o.floor + 1; }), ring(I.inset(1), function () { return o.floor; }));
          return loft(rings);
        }));
        function calm(i, y) { return o.frontSign && Q[i].side === 0 ? smooth(0, 0.6, Math.hypot(Q[i].u, y - (H - 1) / 2) - o.frontRoom * 1.2) : 1; } // 0 behind the front emblem
        M.add('trim', 'box', o.colors[1], keep(key + 'trim', function () {
          var any1 = false, outer = reliefWall(O, 0.35, H - 1.2, 0.55 * (o.draft ? 2 : 1), function (i, y) {
            var v = wallOf(th, Q[i], y, H)[1], c = calm(i, y);
            if (c < 1) v = th === 2 && H > 46 ? 1.1 : c < 0.5 ? -0.4 : v;
            if (v > 0) any1 = true;
            return y < 0.4 ? Math.min(v, -0.1) : v;
          }, 0.85);
          if (!any1) return new Float32Array(0);
          return outward(loft(outer.concat([O.inset(1).push(H - 1.2, 0), O.inset(1).push(0.35, 0)]), true));
        }));
        if (o.frontSign) M.add('front', 'box', o.colors[3] || o.colors[1], keep(key + 'front' + o.frontSign, function () { // the emblem in its ring, standing on the wall
          var r = o.frontRoom, b = r * 1.24 + 1, y0 = th === 2 && H > 46 ? 1.1 : 0.3, g = sampled(or2(sign(o.frontSign - 1, r * 0.94), ring2(r * 1.13, Math.max(r * 0.035, 0.5))), b, b, o.draft ? 0.3 : 0.15);
          return shift(raised(function (u, v) { return g(u, v) - 0.35; }, [-b, -b], [b, b], y0 - 0.5, y0 + 0.7, o.draft ? 0.6 : 0.3, 0.8, 0.08), [0, (H - 1) / 2, o.d / 2], 90, 0, 0);
        }));
        var lidIn = t1 + o.gap, LO = O.inset(lidIn), hw = o.w / 2 - lidIn, hd = o.d / 2 - lidIn, room = o.room, emb = o.lidSign, LQ = function (x, v) { return lidOf(th, x, v, hw, hd, o.comb, emb ? room : -30); };
        var fine = o.draft ? 1.5 : 0.6, ly = o.lidT, y0 = ledge + 0.05, lkey = key + ['lid', o.comb, emb, room, o.window].join();
        function slab(part) { return (o.window ? groundRing : ground)(part ? O.inset(lidIn + 0.15) : LO, part ? 1 : 0, function (x, v) { var q = LQ(x, v); return ly + (part ? q[0] + (q[1] < 0 ? -1.5 : q[1]) : q[0]); }, fine, part ? 0 : 0.25, part ? ly - 0.5 : ly - 0.05, o.window); }
        M.add('lid', 'lid', o.colors[2], shift(keep(lkey, function () { return slab(0); }), [0, y0, 0]));
        M.add('lidTrim', 'lid', o.colors[3] || o.colors[1], shift(keep(lkey + 'trim', function () { return slab(1); }), [0, y0, 0]));
        if (emb) M.add('emblem', 'lid', o.colors[3] || o.colors[1], shift(keep(lkey + 'sign', function () {
          var b = room + 1.2, cell = o.draft ? 0.6 : 0.32, f = sampled(sign(emb - 1, room), b, b, 0.15);
          return bend(raised(f, [-b, -b], [b, b], 0, 1.8, cell, 0.12, 0.2), function (x, y, z) { return [x, y + ly - 0.8 + LQ(x, -z)[0], z]; });
        }), [0, y0, 0]));
        M.L.print = { box: [[0, 0, -(o.d + 8) / 2]], lid: [[0, -y0, (o.d + 8) / 2]] };
        M.L.lid = { ledge: ledge, w: o.w, d: o.d, h: H, t: o.lidT };
        return { ledge: ledge, I: I, O: O };
      }
      function outward(t) { // the other way round if a shell came out inside out
        var v = 0, i, c, q;
        for (i = 0; i < t.length; i += 9) v += t[i] * (t[i + 4] * t[i + 8] - t[i + 5] * t[i + 7]) - t[i + 1] * (t[i + 3] * t[i + 8] - t[i + 5] * t[i + 6]) + t[i + 2] * (t[i + 3] * t[i + 7] - t[i + 4] * t[i + 6]);
        if (v < 0) for (i = 0; i < t.length; i += 9) for (c = 0; c < 3; c++) { q = t[i + c]; t[i + c] = t[i + 3 + c]; t[i + 3 + c] = q; }
        return t;
      }
      function groundRing(o, y0, h, step, bevel, edge, win) { // ground() with an opening in the middle, win: its size, 0 to 1
        var rings = [], m = 14, i, foot = o.inset(bevel || 0.01), hole = o.inset(0.01).P.map(function (p) { return [p[0] * win, p[1] * win]; });
        rings.push(atY(hole, y0), atY(foot.P, y0)); if (bevel) rings.push(atY(o.P, y0 + bevel));
        for (i = 0; i <= m; i++) { var t = lerp(1, win, i / m); rings.push(o.P.map(function (p) { var x = p[0] * t, v = p[1] * t; return [x, i ? h(x, v) : edge, -v]; })); }
        return outward(loft(rings, true));
      }
      // Filler with one pocket: from the pocket's rim out to the walls or to the neighbours. hole: outline points around 0; box: [x0, v0, x1, v1]
      function pocketTile(hole, cx, cv, box, w, d, r, y0, y1, yFloor) {
        function out(x, v) { // inside the tile's rectangle and inside the box's rounded inside
          var a = Math.max(box[0] - x, x - box[2], box[1] - v, v - box[3]), ax = Math.abs(x) - w / 2 + r, av = Math.abs(v) - d / 2 + r;
          return Math.max(a, Math.min(Math.max(ax, av), 0) + Math.hypot(Math.max(ax, 0), Math.max(av, 0)) - r);
        }
        var edge = hole.map(function (h) { var l = Math.hypot(h[0], h[1]), a = 0, b = w + d, i; for (i = 0; i < 30; i++) { var m = (a + b) / 2; if (out(cx + h[0] / l * m, cv + h[1] / l * m) < 0) a = m; else b = m; } return [cx + h[0] / l * a, cv + h[1] / l * a]; });
        function in1(k, y) { return hole.map(function (h) { var l = Math.hypot(h[0], h[1]); return [cx + h[0] * (l + k) / l, y, -cv - h[1] * (l + k) / l]; }); }
        var top = edge.map(function (p, i) { return [p[0], y1, -p[1]]; });
        return loft([atY(edge, y0), top, in1(0.8, y1), in1(0, y1 - 0.8), in1(0, yFloor + 1), in1(-1, yFloor)]);
      }
