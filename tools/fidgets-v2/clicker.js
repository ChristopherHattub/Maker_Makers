      // =======================================================================
      // Clicker works (source: tools/fidgets-v2/clicker.js): everything round an MX-style keyboard switch. Same sizes as the Item Clicker
      // (docs/item-clicker.md). Heights: FLOOR and PLATE from the bed, the rest above the plate.
      // =======================================================================
      var FLOOR = 1.6, PLATE = 10.2, TOP = 18.8, REST = 6.5, TRAVEL = 4, PLAY = 0.6, HOLLOW = 8.2, SKIN = 1.3, CAPS_FROM = PLATE + REST;
      var FITS = [['Snug', 4.1, 1.25], ['Normal', 4.2, 1.35], ['Loose', 4.3, 1.45]], FIT_NAMES = FITS.map(function (f) { return f[0]; });
      // The largest upright square a drawing holds, as [half its side, height of its middle], for a drawing about `r` in size
      function roomIn(g, r) {
        function fits(h, y) { for (var i = -24; i <= 24; i++) { var a = i / 24 * h, c = h - 0.08 * r; if (g(a, y + c) > 0 || g(a, y - h) > 0 || g(h, y + a * 0.93) > 0 || g(-h, y + a * 0.93) > 0) return false; } return true; }
        var best = [0, 0];
        for (var y = -0.5; y <= 0.3; y += 0.02) while (fits(best[0] + 0.01 * r, y * r)) best = [best[0] + 0.01 * r, y * r];
        return best;
      }
      function crossLoop(l, w) { l /= 2; w /= 2; return [[l, -w], [l, w], [w, w], [w, l], [-w, l], [-w, w], [-l, w], [-l, -w], [-w, -w], [-w, -l], [w, -l], [w, -w]]; }
      function solidLoop(g, R, cell) { return cutout(g, [-R, -R], [R, R], cell, { tol: 0.03 }).map(function (s) { return s.outer; }).sort(function (a, b) { return area2(b) - area2(a); })[0]; }
      // A button over a switch whose middle is (0, 0): outline `loop`, h tall, standing on y = 0. A round post reaches down to the stem; the
      // hollow closes at 45 degrees. rings: [[loop, y], ...] for another top than a flat one with a bevel. Returns closed pieces.
      function buttonOf(loop, h, fit, bevel, rings) {
        var S = new Sew(), n = 8, foot = inset(loop, 0.3), up = inset(loop, bevel), up1 = inset(loop, bevel * 0.3), a = squareLoop(HOLLOW * 2, 1.4, n), h0 = 4.5, h1 = h0 + 5.1, run = 5.75, h2 = h1 + 0.9;
        function closer(d) { return a.map(function (q) { var r = Math.hypot(q[0], q[1]), k = Math.max(2.5, r - d) / r; return [q[0] * k, q[1] * k]; }); }
        S.floor(loop, [a], 0, true, [foot, a]).wall(foot, loop, 0, 0.3);
        if (rings) { [[loop, 0.3]].concat(rings).forEach(function (r, i, l) { if (i) S.wall(l[i - 1][0], r[0], l[i - 1][1], r[1]); }); var last = rings[rings.length - 1]; S.floor(last[0], [], last[1]); }
        else S.wall(loop, loop, 0.3, h - bevel).wall(loop, up1, h - bevel, h - bevel * 0.3).wall(up1, up, h - bevel * 0.3, h).floor(loop, [], h, false, [up]);
        S.pocket([[a, 0], [a, h0], [closer(run), h1], [closer(run + 1), h2]]);
        var P = new Sew(), c = ringPts(2.75, 40), c0 = ringPts(2.55, 40), x = crossLoop(FITS[Math.round(fit)][1], FITS[Math.round(fit)][2]);
        P.floor(c0, [x], 0, true).wall(c0, c, 0, 0.2).wall(c, c, 0.2, h2 + 0.3).floor(c, [], h2 + 0.3).pocket([[x, 0], [x, 4], [crossLoop(FITS[Math.round(fit)][1] - 1, 0.35), 4.6]]);
        return [S.done(), P.done()];
      }
      // The body: `loop` round it, a hole for each key { x, y, well }, through holes [loop]. Seats for the switches below.
      function seatBody(loop, keys, through) {
        var S = new Sew(), o1 = inset(loop, 0.5), o2 = inset(loop, 1), n = 4, wells = keys.map(function (k) { return moved2(k.well, k.x, k.y); });
        S.floor(loop, through, 0, true, [o1].concat(through)).wall(o1, loop, 0, 0.5).wall(loop, loop, 0.5, TOP - 1).wall(loop, o2, TOP - 1, TOP).floor(loop, wells.concat(through), TOP, false, [o2].concat(wells, through));
        through.forEach(function (h) { S.wall(h, h, 0, TOP, true); });
        keys.forEach(function (k, i) {
          var hole = moved2(squareLoop(14.15, 0.4, n), k.x, k.y), room = moved2(squareLoop(14.95, 0.4, n), k.x, k.y);
          S.wall(wells[i], wells[i], PLATE, TOP, true).floor(wells[i], [hole], PLATE).wall(hole, hole, PLATE - 1.5, PLATE, true).floor(room, [hole], PLATE - 1.5, true).wall(room, room, FLOOR, PLATE - 1.5, true).floor(room, [], FLOOR);
        });
        return S.done();
      }
      // The switch, shown on screen and used by the movement test, never printed
      function switchAt(M, i, x, y) {
        var at = [x, PLATE, -y], sq = function (w, y0, y1, hole) { return chunk([{ outer: squareLoop(w, 0.5, 3), holes: hole ? [ringPts(3.1, 24).reverse()] : [] }], y0, y1); };
        M.add('switch' + i, 'switch' + i, '#4a4458', [sq(13.9, -5, 0.05), sq(15.5, 0, 1), sq(15.2, 0.9, 6.6, true)].map(function (t) { return shift(t, at); }));
        M.add('stem' + i, 'stem' + i, hex(C.cherry), shift(chunk([{ outer: crossLoop(4, 1.15), holes: [] }], 5, 10.2), at));
        M.L.print['switch' + i] = M.L.print['stem' + i] = null;
      }
