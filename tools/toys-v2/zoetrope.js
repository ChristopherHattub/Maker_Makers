      // =======================================================================
      // Zoetrope (source: tools/toys-v2/zoetrope.js): a slotted drum that spins on a pin printed inside its hub, and a flat strip of pictures that curls
      // into the drum. Look through the slots while it spins and the pictures move. Everything prints flat in one go with no supports:
      //  - the drum is printed on the pin with a small gap under it, and the pin has a 45 degree cone head that keeps it on
      //  - the slots are open at the top, so there is nothing to bridge; the picture pocket ends in a 45 degree edge
      // =======================================================================
      var TB = 4, WALL = 3.2, FLOOR = 3, STRIP_PLAY = 0.4, PIC_H = 0.6; // base, drum wall, drum floor, room for the strip, raised pictures
      var MOVIES = ['Running kid', 'Flapping bird', 'Bouncing ball', 'Blooming flower', 'Hopping bunny', 'Swimming fish', 'Butterfly', 'Beating heart', 'Rocket launch', 'Winking cat', 'Jellyfish', 'Dancing robot', 'Trotting dino', 'Sun and moon'];
      var THEMES = ['Plain', 'Circus', 'Starry night', 'Castle', 'Rainbow', 'Flower garden', 'Space', 'Ocean', 'Candy', 'Movie theatre'], CROWNS = ['Flat', 'Rounded', 'Pointed', 'Waves', 'Stairs'], FRIENDS = ['None'].concat(CRITTERS);
      //  drum, pattern, second pattern, rims, base, pin
      var THEME_OWN = [[C.sky, C.snow, C.snow, C.sunny, C.blue, C.sunny], [C.red, C.ivory, C.sunny, C.sunny, C.blue, C.sunny], [C.midnight, C.sunny, C.snow, C.violet, C.violet, C.sunny], [C.grey, C.silver, C.red, C.red, C.forest, C.sunny], [C.snow, C.red, C.blue, C.violet, C.teal, C.sunny], [C.mint, C.rose, C.sunny, C.moss, C.moss, C.sunny], [C.violet, C.teal, C.ember, C.lilac, C.midnight, C.sunny], [C.teal, C.sky, C.ember, C.snow, C.sand, C.sunny], [C.rose, C.snow, C.violet, C.mint, C.mint, C.sunny], [C.wine, C.gold, C.ivory, C.gold, C.onyx, C.gold]];
      var MOVIE_OWN = [ // strip, then up to four picture colours
        [C.snow, C.blue, C.red, C.sand, C.walnut], [C.sky, C.sunny, C.ember, C.red, C.onyx], [C.sunny, C.moss, C.red, C.snow, C.onyx], [C.mint, C.moss, C.rose, C.sunny, C.wine], [C.moss, C.forest, C.snow, C.rose, C.onyx], [C.blue, C.teal, C.ember, C.snow, C.onyx], [C.sky, C.violet, C.rose, C.sunny, C.onyx],
        [C.ivory, C.rose, C.red, C.snow, C.onyx], [C.midnight, C.sunny, C.ember, C.snow, C.red], [C.mint, C.ember, C.ivory, C.rose, C.onyx], [C.midnight, C.sky, C.lilac, C.violet, C.snow], [C.sunny, C.violet, C.sky, C.red, C.onyx], [C.sand, C.oak, C.moss, C.ember, C.onyx], [C.midnight, C.violet, C.sunny, C.snow, C.ember]];

      // Picture i of n: four flat shapes, one per colour, later ones on top. The picture area is -1..1 both ways, +y up. T runs from 0 to a full turn.
      function movie(k, u, m) { // m: thinnest half width of a line
        var T = u * TAU, S = Math.sin(T), O = Math.cos(T), none = function () { return 9; };
        function rod(ax, ay, bx, by, r, r2) { return rod2([ax, ay], [bx, by], Math.max(r, m), Math.max(r2 || r, m)); }
        function dot(x, y, r) { return at2(disc2(Math.max(r, m)), x, y); }
        function egg(x, y, a, b, rot) { return at2(ell2([0, 0], [Math.max(a, m), Math.max(b, m)]), x, y, rot || 0); }
        function many(n, f) { var l = []; for (var i = 0; i < n; i++) l.push(f(i)); return or2.apply(null, l); }
        var floor = box2(0.98, 0.07, 0.03); floor = at2(floor, 0, -0.92);
        if (k === 0) {
          var legs = [], arms = [], hip = -0.02 + 0.06 * Math.abs(S), i, a, b, kx, ky, sh = hip + 0.42;
          for (i = 0; i < 2; i++) {
            a = 0.8 * Math.sin(T + i * PI); b = a - 0.15 - 1.1 * Math.max(0, Math.cos(T + i * PI + 0.4)); kx = 0.4 * Math.sin(a); ky = hip - 0.4 * Math.cos(a);
            legs.push(rod(-0.02, hip, kx, ky, 0.12), rod(kx, ky, kx + 0.38 * Math.sin(b), ky - 0.38 * Math.cos(b), 0.1), rod(kx + 0.38 * Math.sin(b), ky - 0.38 * Math.cos(b) - 0.02, kx + 0.38 * Math.sin(b) + 0.16, ky - 0.38 * Math.cos(b) - 0.02, 0.09));
            a = -0.9 * Math.sin(T + i * PI); kx = 0.08 + 0.26 * Math.sin(a); ky = sh - 0.05 - 0.26 * Math.cos(a); arms.push(rod(0.08, sh - 0.05, kx, ky, 0.09), rod(kx, ky, kx + 0.26 * Math.sin(a + 1.2), ky - 0.26 * Math.cos(a + 1.2), 0.08));
          }
          return [or2.apply(null, legs.concat([floor])), or2(rod(0, hip + 0.06, 0.07, sh - 0.04, 0.2, 0.17)), or2.apply(null, arms.concat([dot(0.14, sh + 0.32, 0.27)])), or2(cut2(at2(disc2(0.31), 0.11, sh + 0.36), at2(box2(0.6, 0.4, 0.05), 0.5, sh + 0.12, -20)), dot(0.26, sh + 0.33, 0.05))].map(function (f) { return function (x, y) { return f(x / 0.86, (y + 0.99) / 0.86 - 0.99) * 0.86; }; });
        }
        if (k === 1) {
          var y = 0.12 * O, w = 0.95 * S;
          return [egg(-0.1, y - 0.05, 0.56, 0.42), at2(or2(ell2([-0.02, 0.3], [0.22, 0.42]), ell2([-0.14, 0.2], [0.18, 0.32])), -0.12, y + 0.02, w * 62 + (w < 0 ? 0 : 0), 1), or2(poly2([[0.62, y + 0.32], [0.98, y + 0.16], [0.62, y + 0.06]]), poly2([[-0.56, y + 0.06], [-0.97, y + 0.24 + 0.08 * S], [-0.94, y - 0.12 + 0.08 * S], [-0.52, y - 0.16]]), rod(-0.12, y - 0.42, -0.16, y - 0.62, 0.05), rod(0.1, y - 0.42, 0.08, y - 0.62, 0.05)), or2(cut2(dot(0.42, y + 0.28, 0), none), dot(0.48, y + 0.28, 0.07))].map(function (f, i) { return i ? f : or2(f, dot(0.4, y + 0.2, 0.32)); });
        }
        if (k === 2) {
          var h = 1.1 * Math.abs(Math.sin(T / 2)), q = 0.3 * Math.max(0, 1 - h / 0.25), r = 0.36, ry = r * (1 - q), rx = r * (1 + q), by0 = -0.85 + ry + h, body = egg(0, by0, rx, ry), turn = u * 360;
          return [or2(floor, egg(0, -0.83, 0.5 - 0.22 * h, 0.05)), body, function (x, z) { var X = x / rx, Z = (z - by0) / ry, c = Math.cos(turn * TAU / 360), s = Math.sin(turn * TAU / 360); return Math.max(body(x, z) + 0.05, Math.abs(X * c + Z * s) * r - 0.11); }, none];
        }
        if (k === 3) {
          var g = 0.5 - 0.5 * O, R = 0.16 + 0.3 * g, cy = 0.22 + 0.06 * g, sw = 0.08 * S;
          return [or2(rod(sw, cy, 0, -0.9, 0.07), egg(-0.26, -0.55, 0.28, 0.12, -30), egg(0.26, -0.68, 0.28, 0.12, 30), floor), at2(fan2(6, function (x, z) { return ell2([0, R], [0.1 + 0.15 * g, 0.14 + 0.2 * g])(x, z); }), sw, cy, 60 * u), at2(disc2(0.17 + 0.03 * g), sw, cy), none];
        }
        if (k === 4) {
          var j = Math.max(0, S), e = S > 0 ? 0.05 * O : 0, b4 = -0.5 + 0.62 * j, st = 1 + 0.12 * Math.max(0, -S);
          return [or2(floor, rod(-0.8, -0.86, -0.86, -0.62, 0.05), rod(-0.7, -0.86, -0.66, -0.66, 0.05), rod(0.8, -0.86, 0.86, -0.66, 0.05)), or2(egg(-0.12, b4, 0.42 * st, 0.32 / st, 12), dot(0.3, b4 + 0.3, 0.25), egg(0.17 - 0.1 * j, b4 + 0.68, 0.085, 0.29, 14 + 24 * j), egg(0.36 - 0.1 * j, b4 + 0.7, 0.085, 0.29, 2 + 26 * j), dot(-0.54, b4 + 0.1, 0.14), rod(-0.28, b4 - 0.26, -0.28 - 0.3 * j, b4 - 0.32 - 0.06 * j, 0.09), rod(0.16, b4 - 0.22, 0.2 + 0.24 * j, b4 - 0.3 - 0.04 * j, 0.08)), or2(egg(0.18 - 0.1 * j, b4 + 0.68, 0.02, 0.17, 14 + 24 * j), dot(0.54, b4 + 0.27, 0.05)), dot(0.38, b4 + 0.36, 0.06)];
        }
        if (k === 5) {
          var f5 = 0.12 * S, tl = 0.34 * O;
          return [or2(many(3, function (i) { var y = ((i / 3 + u) % 1) * 1.7 - 0.85; return cut2(dot(0.78 - 0.13 * (i % 2), y, 0.11), at2(disc2(0.045), 0.78 - 0.13 * (i % 2), y)); }), many(3, function (i) { return rod(-0.7 + i * 0.6, -0.95, -0.7 + i * 0.6 + 0.1 * Math.sin(T + i), -0.62, 0.05); })), or2(egg(-0.02, f5, 0.54, 0.38), poly2([[-0.42, f5], [-0.95, f5 + 0.36 + tl * 0.2], [-0.76 + tl * 0.3, f5], [-0.95, f5 - 0.36 + tl * 0.2]]), at2(poly2([[-0.3, 0], [0.24, 0], [-0.2, 0.36]]), 0, f5 + 0.28)), or2(function (x, y) { return Math.max(egg(-0.02, f5, 0.54, 0.38)(x, y) + 0.01, Math.abs(x + 0.18 - 0.1 * Math.pow((y - f5) * 2.6, 2)) - 0.07); }, dot(0.28, f5 + 0.1, 0.12)), or2(dot(0.31, f5 + 0.1, 0.06), egg(-0.02, f5 - 0.1, 0.13, 0.055, 30 + 40 * S))];
        }
        if (k === 6) {
          var w6 = 0.3 + 0.7 * Math.abs(Math.cos(T / 2)), y6 = 0.08 * S;
          function wing(x, y) { return sym2(or2(at2(ell2([0, 0], [0.4, 0.28]), 0.46, 0.3, 32), at2(ell2([0, 0], [0.27, 0.22]), 0.36, -0.28, -32)))(x / w6, y - y6) * w6; }
          return [wing, function (x, y) { return Math.max(sym2(or2(at2(ell2([0, 0], [0.24, 0.15]), 0.48, 0.32, 32), at2(disc2(0.12), 0.38, -0.3)))(x / w6, y - y6) * w6, wing(x, y) + 0.08); }, sym2(or2(at2(disc2(Math.max(m, 0.055)), 0.5 * w6 + 0.1, 0.36 + y6))), or2(rod(0, y6 - 0.42, 0, y6 + 0.34, 0.07), dot(0, y6 + 0.44, 0.12), sym2(rod(0.03, y6 + 0.5, 0.2, y6 + 0.78, 0.04)))].map(function (f, i) { return i === 2 ? (w6 < 0.5 ? none : f) : f; });
        }
        if (k === 7) {
          var b7 = 1 + 0.2 * Math.pow(Math.max(0, S), 2) + 0.1 * Math.pow(Math.max(0, Math.sin(T * 2 - 0.6)), 3), hr = at2(heart2(0.62 * b7), 0, 0.02);
          return [many(8, function (i) { var a = (i + 0.5) / 8 * TAU, l = 0.08 * (b7 - 1) * 8; return rod(0.8 * Math.cos(a), 0.8 * Math.sin(a) + 0.03, (0.84 + l) * Math.cos(a), (0.84 + l) * Math.sin(a) + 0.03, 0.05); }), hr, or2(at2(ell2([0, 0], [0.13 * b7, 0.08 * b7]), -0.28 * b7, 0.26 * b7, 40)), or2(sym2(dot(0.17, 0.02, 0.06)), at2(cut2(disc2(0.13), at2(box2(0.3, 0.15, 0), 0, 0.12)), 0, -0.1))];
        }
        if (k === 8) {
          var fl = 0.28 + 0.14 * Math.sin(T * 3), y8 = 0.1 + 0.05 * Math.sin(T * 2);
          return [many(5, function (i) { var y = 0.95 - ((i * 0.37 + u) % 1) * 1.9; return at2(star2(5, 0.12, 0.055), [-0.75, 0.72, -0.5, 0.84, 0.52][i], y); }), or2(poly2([[-0.17, y8 - 0.4], [0.17, y8 - 0.4], [0.02, y8 - 0.5 - fl], [-0.02, y8 - 0.5 - fl]]), dot(0, y8 - 0.42, 0.15)), or2(function (x, y) { y -= y8; var w = y > 0.1 ? 0.27 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 0.1) / 0.62, 2))) : 0.27 - 0.1 * Math.pow((0.1 - y) / 0.5, 2); return Math.max(Math.abs(x) - w, y - 0.72, -0.4 - y); }), or2(sym2(at2(poly2([[0.14, 0.02], [0.42, -0.34], [0.42, -0.56], [0.14, -0.36]]), 0, y8)), dot(0, y8 + 0.2, 0.12), at2(poly2([[-0.2, 0.52], [0.2, 0.52], [0, 0.78]]), 0, y8))];
        }
        if (k === 9) {
          var bl = Math.pow(Math.max(0, S), 0.6), ti = 5 * O, face = at2(ell2([0, 0], [0.66, 0.56]), 0, -0.1);
          return [at2(or2(ell2([0, -0.1], [0.68, 0.58]), sym2(poly2([[0.14, 0.3], [0.64, 0.08], [0.58, 0.8]]))), 0, 0, ti), at2(ell2([0, -0.34], [0.32, 0.22]), 0, 0, ti), at2(or2(sym2(or2(ell2([0.44, -0.3], [0.11, 0.07]), poly2([[0.32, 0.38], [0.52, 0.3], [0.5, 0.58]]))), poly2([[-0.08, -0.2], [0.08, -0.2], [0, -0.3]])), 0, 0, ti), at2(or2(ell2([-0.27, 0.02], [0.095, 0.13]), bl > 0.45 ? or2(rod(0.17, -0.02, 0.27, 0.05, 0.045), rod(0.27, 0.05, 0.37, -0.02, 0.045)) : ell2([0.27, 0.02], [0.095, 0.13 * (1 - bl * 0.8)]), sym2(or2(rod(0, -0.33, 0.08, -0.41, 0.04), rod(0.08, -0.41, 0.18, -0.35, 0.04)))), 0, 0, ti)];
        }
        if (k === 10) {
          var sq = 1 + 0.16 * S, y10 = 0.16 + 0.14 * O;
          return [many(4, function (i) { var y = ((i * 0.29 + u) % 1) * 1.8 - 0.9; return dot([-0.82, 0.84, -0.7, 0.72][i], y, 0.06 + 0.02 * (i % 2)); }), many(5, function (i) { var x = -0.36 + 0.18 * i, a = 0.12 * Math.sin(T + i * 1.3); return or2(rod(x * sq, y10, x + a, y10 - 0.45, 0.065), rod(x + a, y10 - 0.45, x - a, y10 - 0.88 + 0.1 * S, 0.055)); }), function (x, y) { return Math.max(ell2([0, y10], [0.56 * sq, 0.56 / sq])(x, y), y10 - 0.1 - y + 0.04 * Math.cos(x / sq * 18)); }, or2(sym2(dot(0.2, y10 + 0.18, 0.08)), rod(-0.07, y10 + 0.05, 0.07, y10 + 0.05, 0.035))];
        }
        if (k === 11) {
          var tl11 = 9 * S, bob = 0.05 * Math.cos(T * 2), up = S, L = [1, -1];
          var limbs = or2.apply(null, L.map(function (s) { var a = 0.2 + 0.75 * up * s, ex = s * 0.62, ey = 0.02 + bob + a * 0.24; return or2(rod(s * 0.36, bob + 0.1, ex, ey, 0.07), rod(ex, ey, s * 0.7, ey + 0.32 * (up * s > 0 ? 1 : -1), 0.07)); }).concat(L.map(function (s) { return or2(rod(s * 0.17, bob - 0.3, s * (0.2 + 0.05 * S * s), -0.78 + 0.1 * Math.max(0, up * s), 0.08), rod(s * 0.18, -0.8 + 0.1 * Math.max(0, up * s), s * 0.34, -0.8 + 0.1 * Math.max(0, up * s), 0.08)); })));
          return [or2(floor, limbs), or2(at2(box2(0.36, 0.3, 0.08), 0, bob - 0.06), at2(box2(0.33, 0.25, 0.09), 0.04 * S, bob + 0.54, -tl11)), or2(at2(heart2(0.12), 0, bob - 0.04), at2(or2(rod(0, 0.26, 0, 0.36, 0.04), dot(0, 0.4, 0.07)), 0.04 * S, bob + 0.54, -tl11)), at2(or2(sym2(at2(disc2(0.07), 0.14, 0.04)), rod(-0.1, -0.12, 0.1, -0.12, 0.04)), 0.04 * S, bob + 0.54, -tl11)];
        }
        if (k === 12) {
          var y12 = 0.05 * Math.abs(S), lg = [0, 1].map(function (i) { var a = 0.45 * Math.sin(T + i * PI), l = 0.06 * Math.max(0, Math.cos(T + i * PI)); return or2(rod(-0.1 + i * 0.03, y12 - 0.35, -0.1 + 0.42 * Math.sin(a), -0.76 + l, 0.12, 0.1), rod(-0.1 + 0.42 * Math.sin(a), -0.77 + l, 0.04 + 0.42 * Math.sin(a), -0.77 + l, 0.08)); });
          return [floor, or2(lg[0], lg[1], egg(-0.12, y12 - 0.18, 0.4, 0.34, -14), rod(-0.4, y12 - 0.22, -0.92, y12 + 0.02 + 0.1 * S, 0.17, 0.05), rod(0.08, y12, 0.26, y12 + 0.38, 0.19, 0.2), at2(box2(0.3, 0.2, 0.15), 0.42, y12 + 0.45), rod(0.16, y12 - 0.12, 0.38, y12 - 0.16 + 0.05 * S, 0.055)), or2(at2(poly2([[-0.1, 0], [0.1, 0], [0, 0.2]]), 0.06, y12 + 0.52, 40), at2(poly2([[-0.1, 0], [0.1, 0], [0, 0.2]]), -0.12, y12 + 0.24, 48), at2(poly2([[-0.1, 0], [0.1, 0], [0, 0.2]]), -0.36, y12 + 0.08, 18), dot(0.57, y12 + 0.38, 0.05)), dot(0.42, y12 + 0.53, 0.075)];
        }
        var sx = 0.62 * Math.cos(T - 0.6), sy = 0.62 * Math.sin(T - 0.6) - 0.05, day = [sx, sy], night = [-sx, -sy - 0.1];
        function above(f) { return function (x, y) { return Math.max(f(x, y), -0.42 - y + 0.1 * Math.cos(x * 3)); }; }
        return [function (x, y) { return Math.max(y + 0.46 - 0.1 * Math.cos(x * 3), Math.abs(x) - 0.98, -0.98 - y); }, above(or2(at2(disc2(0.24), day[0], day[1]), at2(fan2(8, rod(0, 0.34, 0, 0.42, 0.05)), day[0], day[1], T * 57.3))), above(cut2(at2(disc2(0.27), night[0], night[1]), at2(disc2(0.24), night[0] + 0.13, night[1] + 0.06))), or2(at2(box2(0.17, 0.15, 0.02), 0.3, -0.3), at2(poly2([[-0.25, 0], [0.25, 0], [0, 0.22]]), 0.3, -0.17))];
      }
      function geometry(p) {
        var g = { n: Math.round(p.frames), R: p.radius, t: p.stripT, Hs: p.pictureH, pinR: 3.5 };
        g.rIn = g.R - WALL; g.rP = g.rIn + g.t + STRIP_PLAY; g.holeR = g.pinR + p.pinClear; g.hubR = g.holeR + 3; g.Rb = g.R + 5; g.y0 = TB + p.gap; g.yf = g.y0 + FLOOR; g.hubTop = g.yf + 5;
        g.yPocketTop = g.yf + g.Hs + 0.6; g.yS = g.yPocketTop + (g.rP - g.rIn); g.yTop = g.yS + p.slotH; g.stripLen = TAU * (g.rP - g.t / 2) - 1; g.pitch = g.n < 2 ? g.Hs : g.stripLen / g.n;
        g.U = Math.max(4, Math.min(g.pitch, g.Hs) - 2) / 2;
        return g;
      }
      function crownAt(k, u, h) { // height of the wall between two slots, u: 0..1 across it
        var s = Math.abs(u - 0.5) * 2, d = Math.min(h * 0.4, 7);
        return [0, -d * (1 - Math.sqrt(Math.max(0, 1 - s * s * 0.96))), -d * s, -d * 0.35 * (1 - Math.cos(u * TAU)) * 0.5 - 0, s > 0.62 ? -d * 0.66 : s > 0.3 ? -d * 0.33 : 0][k];
      }
      function drumOf(p, g) { // one closed surface: the profile switches between wall and slot from step to step
        var n = g.n, pitch = TAU / n, delta = Math.min(p.slotW / g.rIn, pitch * 0.5), arc = pitch - delta, per = Math.max(6, Math.ceil(arc / 0.035)), A = [], j, k, e, o = [], cr = Math.round(p.crown), cb = 1, steps = [];
        for (k = 0; k < per; k++) steps.push(k / per);
        for (j = 0; j < n; j++) { A.push([j * pitch - delta / 2, true, 0]); (cr === 4 ? [0, 0.1, 0.186, 0.194, 0.27, 0.346, 0.354, 0.42, 0.5, 0.58, 0.646, 0.654, 0.73, 0.806, 0.814, 0.9] : steps).forEach(function (u) { A.push([j * pitch + delta / 2 + arc * u, false, u]); }); }
        function tri(a, b, c) { if (same3(a, b) || same3(b, c) || same3(a, c)) return; o.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); }
        function quad(a, b, c, d) { tri(a, b, c); tri(a, c, d); }
        function prof(slot, u) { var y = slot ? g.yS : g.yTop + crownAt(cr, u, p.slotH); return [[g.holeR, g.y0], [g.R - cb, g.y0], [g.R, g.y0 + cb], [g.R, g.yS], [g.R, y], [g.rIn, y], [g.rIn, g.yS], [g.rP, g.yPocketTop], [g.rP, g.yf], [g.hubR, g.yf], [g.hubR, g.hubTop], [g.holeR, g.hubTop]]; }
        for (k = 0; k < A.length; k++) {
          var q = A[(k + 1) % A.length], a = A[k][0], b = q[0], P = prof(A[k][1], A[k][2]), Q = prof(A[k][1], q[1] || A[k][1] ? 1 : q[2]), ca = Math.cos(a), sa = Math.sin(a), cB = Math.cos(b), sB = Math.sin(b);
          var pt = function (v, c, s) { return [v[0] * c, v[1], v[0] * s]; };
          for (e = 0; e < P.length; e++) { var f = (e + 1) % P.length; quad(pt(P[e], ca, sa), pt(P[f], ca, sa), pt(Q[f], cB, sB), pt(Q[e], cB, sB)); }
          if (A[k][1] !== q[1]) { // the side of a slot
            var y1 = g.yTop + crownAt(cr, q[1] ? 1 : 0, p.slotH), w = [[g.R * cB, g.yS, g.R * sB], [g.R * cB, y1, g.R * sB], [g.rIn * cB, y1, g.rIn * sB], [g.rIn * cB, g.yS, g.rIn * sB]];
            if (q[1]) quad(w[0], w[1], w[2], w[3]); else quad(w[3], w[2], w[1], w[0]);
          }
        }
        return new Float32Array(o);
      }
      function around2(shapes, R, y, h, b) { // flat shapes wrapped round the drum, h proud with sloping edges
        if (!shapes.length) return new Float32Array(0);
        return bend(slices(bend(upright(prism(shapes, -0.4, h, b), 0), function (x, v, z) { var c = Math.round(x / 3) * 3; return [Math.abs(x - c) < 0.01 ? c : x, v, z]; }), 0, 3), function (x, v, z) { var a = x / R; return [(R + z) * Math.sin(a), y + v, (R + z) * Math.cos(a)]; });
      }
      function drumArt(k, g, n) { // [first pattern, second pattern] on the band under the slots: u along the wall, v from -1 (bottom) to 1 (top) of the band
        var h = (g.yS - g.y0 - 7) / 2, L = TAU * g.R, w = L / n;
        function every(m, f, off) { var a = L / m; return function (x, y) { x += (off || 0) * a; var i = Math.round(x / a); return f(x - i * a, y, ((i % m) + m) % m); }; }
        function sg(name, r, y, rot) { return at2(function (x, y) { return SIGNS[name](x / r, y / r) * r; }, 0, y || 0, rot || 0); }
        var none = null, r = Math.min(h * 0.8, w * 0.36);
        switch (k) {
          case 1: return [every(n, box2(w * 0.25, h, 0.3)), every(n, at2(star2(5, w * 0.24, w * 0.11), 0, 0), 0.5)];
          case 2: return [every(n, function (x, y, i) { return at2(star2(5, r * 0.62, r * 0.29), (i % 2 ? -1 : 1) * w * 0.05, i % 2 ? h * 0.42 : -h * 0.35, i * 25)(x, y); }), every(n, function (x, y, i) { return i % 3 === 0 ? cut2(at2(disc2(r * 0.6), 0, h * 0.35), at2(disc2(r * 0.52), r * 0.32, h * 0.45))(x, y) : at2(disc2(0.9), 0, i % 2 ? -h * 0.5 : h * 0.55)(x, y); }, 0.5)];
          case 3: return [function (x, y) { var row = Math.floor((y + h) / 4.4), a = L / (n * 2), X = x / a + (row & 1) * 0.5, i = Math.floor(X); return hash2(((i % (2 * n)) + 2 * n) % (2 * n), row, 8) < 0.45 ? 1 : Math.max(Math.abs(X - i - 0.5) * a - a / 2 + 0.7, Math.abs((y + h) / 4.4 - row - 0.5) * 4.4 - 1.5, Math.abs(y) - h); }, every(n / 2, or2(at2(disc2(w * 0.3), 0, 0.1 * h), at2(box2(w * 0.3, h * 0.5, 0.2), 0, -h * 0.4)))];
          case 4: return [function (x, y) { var s = Math.sin(x / L * TAU * n / 2) * h * 0.25; return Math.min(Math.abs(y - h * 0.62 - s) , Math.abs(y + h * 0.2 - s)) - h * 0.17; }, function (x, y) { var s = Math.sin(x / L * TAU * n / 2) * h * 0.25; return Math.min(Math.abs(y - h * 0.21 - s), Math.abs(y + h * 0.61 - s)) - h * 0.17; }];
          case 5: return [every(n, at2(cut2(fan2(6, at2(ell2([0, 0], [r * 0.3, r * 0.42]), 0, r * 0.58)), disc2(r * 0.18)), 0, h * 0.12)), every(n, or2(at2(disc2(r * 0.22), 0, h * 0.12)))];
          case 6: return [every(n, function (x, y, i) { return (i % 2 ? at2(or2(disc2(r * 0.5), cut2(ell2([0, 0], [r, r * 0.26]), ell2([0, 0], [r * 0.7, r * 0.1]))), 0, h * 0.2, 20) : at2(star2(4, r * 0.6, r * 0.2), 0, -h * 0.2))(x, y); }), every(n, function (x, y, i) { return (i % 2 ? at2(disc2(r * 0.36), 0, -h * 0.4) : at2(or2(ell2([0, 0], [r * 0.26, r * 0.56]), sym2(poly2([[0.1 * r, -0.1 * r], [r * 0.5, -r * 0.55], [0.1 * r, -r * 0.45]]))), 0, h * 0.25, 30))(x, y); }, 0.5)];
          case 7: return [function (x, y) { return Math.max(y + h * 0.35 - h * 0.18 * Math.sin(x / L * TAU * n), -h - y); }, every(n, function (x, y, i) { return i % 2 ? at2(or2(ell2([0, 0], [r * 0.7, r * 0.42]), poly2([[-0.5 * r, 0], [-1.05 * r, 0.4 * r], [-1.05 * r, -0.4 * r]])), 0, h * 0.4)(x, y) : at2(cut2(disc2(r * 0.3), disc2(r * 0.14)), 0, h * 0.5)(x, y); })];
          case 8: return [function (x, y) { var a = L / n, X = x / a + y / a * 0.8, i = Math.round(X); return Math.max(Math.abs(X - i) * a * 0.78 - a * 0.2, Math.abs(y) - h); }, every(n, at2(disc2(r * 0.3), 0, 0), 0.5)];
          case 9: return [or2(function (x, y) { return Math.abs(y - h * 0.86) - h * 0.12; }, every(n * 2, at2(disc2(1.3), 0, -h * 0.82)), every(n, at2(star2(5, r * 0.7, r * 0.32), 0, h * 0.05))), every(n * 2, at2(disc2(1.3), 0, -h * 0.82), 0.5)];
        }
        return [none, none];
      }
      function buildZoetrope(p) {
        var M = new Model(), g = geometry(p), k = Math.round(p.theme), O = THEME_OWN[k], mv = Math.round(p.animation), W = MOVIE_OWN[mv], key = [p.frames, p.radius, p.pictureH, p.slotH, p.slotW, p.gap, p.pinClear, p.stripT, p.crown].join(), i;
        function add(name, bone, c, make, extra) { M.add(name, bone, c, keep(['zoe', name, key, extra].join(), make)); }
        // Base and pin
        var fr = Math.round(p.friend), fa = -0.62, fx = Math.sin(fa) * (g.Rb + 7), fz = Math.cos(fa) * (g.Rb + 7);
        add('base', 'base', tint(p.cBase, O[4]), function () {
          var t = [lathe([[g.Rb, 0], [g.Rb, TB - 1.2], [g.Rb - 1.2, TB]], 128)];
          if (fr) t.push(shift(lathe([[10, 0], [10, TB - 1.2], [8.8, TB]], 64), [fx, 0, fz]));
          return merge(t);
        }, fr > 0);
        add('pin', 'base', tint(p.cPin, O[5]), function () { var h = g.hubTop + p.gap, r = g.pinR + 2.2; return lathe([[g.pinR, TB - 1], [g.pinR, h], [r, h + 2.2], [r, h + 3], [r - 1.2, h + 4]], 48); });
        if (fr) buddy(fr - 1, 5.4, { hat: Math.round(p.hat) }).forEach(function (e) { M.add('pal_' + e.name, 'base', e.color, keep(['zoep', fr, p.hat, e.name, p.radius].join(), function () { return shift(e.tris, [fx, TB - 0.2, fz], 0, -28); })); });
        // Drum
        add('drum', 'drum', tint(p.cDrum, O[0]), function () { return drumOf(p, g); });
        add('rims', 'drum', tint(p.cRims, O[3]), function () { return merge([g.y0 + 2.4, g.yS - 1.9].map(function (y) { return merge([outward(tubeOf(ringsOf(g.R, y)))]); })); });
        var art = drumArt(k, g, g.n), yb = (g.y0 + 4 + g.yS - 3.4) / 2, L = TAU * g.R;
        [['pattern', 'cPattern', 1], ['pattern2', 'cPattern2', 2]].forEach(function (q, j) {
          if (art[j]) add(q[0], 'drum', tint(p[q[1]], O[q[2]]), function () {
            var hb = (g.yS - g.y0 - 7) / 2, f = art[j], out = [], S = L / g.n; // in one piece per slot, so that long bands do not turn into slivers
            for (var q = 0; q < g.n; q++) (function (x0) { out.push(around2(cutout(function (x, y) { return Math.max(f(x, y), Math.abs(y) - hb, Math.abs(x - x0) - S / 2 + 0.02, j ? -99 : 0.35 - (art[1] ? art[1](x, y) : 99)); }, [x0 - S / 2 - 0.5, -hb - 1], [x0 + S / 2 + 0.5, hb + 1], 0.45, { tol: 0.05, exact: true, min: 0.8 }), g.R, yb, 0.4, k === 5 ? 0 : 0.1)); })((q + (j && [1, 2, 6, 8, 9].indexOf(k) >= 0 ? 0.5 : 0)) * S - L / 2);
            return merge(out);
          }, k);
        });
        // The strip: flat pieces in front of the base, picture 0 on the left of the first one
        if (p.strip >= 1) {
          var pieces = Math.min(Math.round(p.pieces), g.n), at = 0, spots = [], bands = [], n = g.n, z0 = g.Rb + (fr ? 19 : 7);
          for (i = 0; i < pieces; i++) { var m = Math.floor(n / pieces) + (i < n % pieces ? 1 : 0), zc = z0 + g.Hs / 2 + i * (g.Hs + 4), j; bands.push([m * g.pitch, zc]); for (j = 0; j < m; j++) spots.push([(j + 0.5 - m / 2) * g.pitch, zc, at++]); }
          add('strip', 'strip', tint(p.cStrip, W[0]), function () { return merge(bands.map(function (b) { return shift(prism([{ outer: outline(rect(b[0], g.Hs), 1.2, 6).P, holes: [] }], 0, g.t), [0, 0, b[1]]); })); }, [pieces, fr > 0]);
          for (i = 0; i < 4; i++) (function (c) {
            add('picture' + (c + 1), 'strip', tint(p['cPic' + (c + 1)], W[c + 1]), function () { return merge(spots.map(function (s) { return shift(frame(p, g, mv, s[2], c), [s[0], g.t, s[1]]); })); }, [mv, pieces, fr > 0]);
          })(i);
        }
        M.L = { g: g, p: p };
        return M;
      }
      function ringsOf(R, y) { return [[R - 0.6, y - 1.6], [R + 0.5, y - 0.6], [R + 0.5, y + 0.6], [R - 0.6, y + 1.6]].map(function (q) { return atY(circle(q[0], 128), q[1]); }); }
      function frame(p, g, mv, i, c) { // colour c of picture i, lying flat, centred, its top edge away from the viewer
        return keep(['zoef', mv, i, c, g.n, g.U.toFixed(3)].join(), function () {
          var f = movie(mv, (i + (g.n < 2 ? 0.12 : 0)) / g.n, 0.5 / g.U), U = g.U, s = cutout(function (x, y) { var v = f[c](x / U, y / U) * U; for (var j = c + 1; j < 4; j++) v = Math.max(v, 0.03 - f[j](x / U, y / U) * U); return Math.max(v, Math.abs(x) - U * 1.02, Math.abs(y) - U * 1.02); }, [-U * 1.05, -U * 1.05], [U * 1.05, U * 1.05], 0.22, { tol: 0.03, exact: true, min: 0.35 });
          return s.length ? prism(s, -0.2, PIC_H) : new Float32Array(0);
        });
      }
//#page
      // -----------------------------------------------------------------------
      // The page: the strip also sits curled in the drum (only for show), and a little cloud over the drum shows what you see through the slots.
      // -----------------------------------------------------------------------
      var spin = { a: 0, v: 0, left: 5, film: 0, seen: null };
      function geo(T, t) { var b = new T.BufferGeometry(); b.setAttribute('position', new T.BufferAttribute(t, 3)); b.computeVertexNormals(); return b; }
      function film(rig) { // { inside, screen: [groups] }
        var L = rig.L, g = L.g, p = L.p, mv = Math.round(p.animation), W = MOVIE_OWN[mv], cols = [0, 1, 2, 3].map(function (c) { return tint(p['cPic' + (c + 1)], W[c + 1]); });
        var key = [mv, g.n, g.R, g.Hs, g.t, p.strip, g.yTop, cols.join(), p.cStrip].join();
        return showOnly(key, function (G, T) {
          var inside = new T.Group(), screen = new T.Group(), R = g.rP - 0.1, i, c, all = [[], [], [], []], k = Math.min(1.9, 30 / g.U / 2 + 0.6);
          G.add(inside); G.add(screen); G.userData.inside = inside; G.userData.screen = screen; G.userData.frames = [];
          var paper = tint(p.cStrip, W[0]), round = new T.CylinderGeometry(g.U * 1.28 * k, g.U * 1.28 * k, 1, 64); round.rotateX(PI / 2);
          var card = plain(T, round, paper); card.position.z = -0.6; screen.add(card); var rim = plain(T, new T.TorusGeometry(g.U * 1.28 * k, 1.1, 12, 72), '#ffffff'); screen.add(rim);
          [[-0.95, 3], [-1.18, 1.9]].forEach(function (q) { var b = plain(T, new T.SphereGeometry(q[1], 20, 14), '#ffffff'); b.position.set(g.U * k * 0.12 * (q[0] + 0.95), g.U * 1.28 * k * q[0] * 1.17, 0); screen.add(b); });
          for (i = 0; i < g.n; i++) { var F = new T.Group(); for (c = 0; c < 4; c++) { var t = frame(p, g, mv, i, c); if (!t.length) continue; all[c].push(shift(t, [(i + 0.5) * g.pitch, 0, 0])); F.add(plain(T, geo(T, shift(upright(t, 0), [0, 0, 0], 0, 0, 0, k)), cols[c])); } F.visible = i === 0; screen.add(F); G.userData.frames.push(F); }
          if (p.strip >= 1) {
            var curl = function (t) { return bend(slices(t, 0, 2), function (x, y, z) { var a = -x / (R - g.t / 2), r = R - g.t - y; return [r * Math.sin(a), g.yf + 0.2 + g.Hs / 2 - z, r * Math.cos(a)]; }); };
            inside.add(plain(T, geo(T, curl(boxOf(0, -g.t, -g.Hs / 2, g.stripLen, 0, g.Hs / 2))), paper));
            for (c = 0; c < 4; c++) if (all[c].length) inside.add(plain(T, geo(T, curl(merge(all[c]))), cols[c]));
          }
          screen.position.set(0, g.yTop + g.U * 1.28 * k + 12, 0);
        });
      }
      function whirl() { if (!Stage.lively()) return false; spin.left = spin.left > 0.4 ? 0.4 : 8; Stage.knock([440, 554, 659]); return true; }
      function turnDrum(B, t, dt, rig) {
        if (!B.drum || !rig.L.g) return false;
        var T = Stage.env().THREE, G = film(rig), o = rig.off, g = rig.L.g, mv = rig.L.p.animation, U = G.userData;
        G.position.set(o[0], o[1], o[2]);
        if (spin.seen !== null && spin.seen !== mv) spin.left = 6; spin.seen = mv;
        var want = spin.left > 0 && Stage.lively() ? 3.4 : 0; spin.left = Math.max(0, spin.left - dt); spin.v += (want - spin.v) * Math.min(1, dt * 2.5); if (!want && spin.v < 0.05) spin.v = 0;
        spin.a = (spin.a + spin.v * dt) % TAU; spin.film += spin.v / 3.4 * dt * 11;
        B.drum.copy(Stage.turn(new T.Matrix4(), [o[0], 0, o[2]], { yaw: spin.a })); U.inside.rotation.y = spin.a;
        U.screen.visible = rig.L.p.strip >= 1; U.screen.scale.setScalar(1); U.frames.forEach(function (f, i) { f.visible = i === Math.floor(spin.film) % g.n; });
        var c = Stage.env().camera.position; U.screen.rotation.y = Math.atan2(c.x - o[0], c.z - o[2]);
        return spin.v > 0;
      }
      var BASE = { animation: 4, theme: 5, crown: 1, friend: 4, hat: 0, frames: 12, strip: 1, pieces: 2, radius: 42, pictureH: 24, slotH: 20, slotW: 2.2, gap: 0.5, pinClear: 0.5, stripT: 0.8, cDrum: -1, cPattern: -1, cPattern2: -1, cRims: -1, cBase: -1, cPin: -1, cStrip: -1, cPic1: -1, cPic2: -1, cPic3: -1, cPic4: -1 };
      function look(label, v) { return { label: label, values: Object.assign({}, BASE, v) }; }
      window.MM_GENERATOR = tabletopPage({
        build: buildZoetrope, code: 'MM-121', category: 'TOYS // OPTICAL', title: 'Zoetrope', fileName: 'Zoetrope', minFrame: 210, tilt: 26, view: [16, 34], table: 1.05, openGroups: ['Pictures', 'Drum'], hint: 'Tap the drum to play the film', idle: null, confetti: ['star', 'heart', 'spark'],
        partNames: { base: 'Base plate', pin: 'Pin', drum: 'Drum', rims: 'Drum rings', pattern: 'Drum pattern', pattern2: 'Second pattern', strip: 'Picture strip', picture1: 'Pictures, colour 1', picture2: 'Pictures, colour 2', picture3: 'Pictures, colour 3', picture4: 'Pictures, colour 4' },
        parameters: [
          choice('Look', 'animation', 'Film', MOVIES, 4), choice('Look', 'theme', 'Drum', THEMES, 5), choice('Look', 'crown', 'Top edge', CROWNS, 1), choice('Look', 'friend', 'Friend beside the drum', FRIENDS, 4), choice('Look', 'hat', 'Hat', HATS, 0, { showIf: function (p) { return p.friend > 0; } }), choice('Look', 'strip', 'Printed picture strip', ['Off', 'On'], 1),
          slider('Pictures', 'frames', 'Pictures (one slot each)', '', 6, 16, 2, 12), slider('Pictures', 'pieces', 'Strip pieces (more = shorter pieces)', '', 1, 4, 1, 2, { showIf: function (p) { return p.strip >= 1; } }), slider('Pictures', 'pictureH', 'Picture height', ' mm', 16, 32, 1, 24),
          slider('Drum', 'radius', 'Drum radius', ' mm', 30, 52, 1, 42), slider('Drum', 'slotH', 'Slot height', ' mm', 12, 30, 1, 20), slider('Drum', 'slotW', 'Slot width (narrow = sharper)', ' mm', 1.2, 4, 0.1, 2.2),
          slider('Fit', 'gap', 'Gap under the drum (bigger = freer)', ' mm', 0.3, 0.8, 0.05, 0.5), slider('Fit', 'pinClear', 'Pin gap (sideways)', ' mm', 0.3, 0.8, 0.05, 0.5), slider('Fit', 'stripT', 'Strip thickness (thin bends easier)', ' mm', 0.6, 1.2, 0.2, 0.8)
        ],
        looks: [
          look('Bunny meadow', {}), look('Circus ball', { animation: 2, theme: 1, crown: 2, friend: 14, hat: 1 }), look('Night rocket', { animation: 8, theme: 6, crown: 0, friend: 11 }), look('Deep sea', { animation: 5, theme: 7, crown: 3, friend: 6 }), look('Unicorn candy', { animation: 7, theme: 8, crown: 1, friend: 10 }), look('Castle run', { animation: 0, theme: 3, crown: 4, friend: 3, hat: 2 }), look('Cinema cat', { animation: 9, theme: 9, crown: 0, friend: 3 }),
          look('Butterfly garden', { animation: 6, theme: 5, friend: 2, hat: 7 }), look('Robot disco', { animation: 11, theme: 4, crown: 4, friend: 11 }), look('Jelly night', { animation: 10, theme: 2, crown: 3, friend: 13 }), look('Dino walk', { animation: 12, theme: 0, friend: 9, cDrum: C.moss, cBase: C.forest }), look('Day and night', { animation: 13, theme: 2, crown: 2, friend: 13, hat: 5 }), look('Little bird, small', { animation: 1, theme: 0, crown: 1, friend: 1, frames: 8, pieces: 1, radius: 32, pictureH: 20, slotH: 16, slotW: 2 }),
          look('Big flower drum', { animation: 3, theme: 5, crown: 1, friend: 4, frames: 16, pieces: 3, radius: 52, pictureH: 30, slotH: 26, slotW: 2.6, gap: 0.55 }), look('Draw your own film', { strip: 0, theme: 0, crown: 0, friend: 0 })
        ],
        cats: [
          { key: 'animation', label: 'Film', items: MOVIES, with: { frames: 1, pieces: 1, friend: 0 }, only: /^(strip|picture)/, view: [0, 89] }, { key: 'theme', label: 'Drum', items: THEMES, with: { strip: 0, friend: 0 }, view: [16, 14] }, { key: 'crown', label: 'Top edge', items: CROWNS, with: { strip: 0, friend: 0, theme: 0 }, view: [16, 14] },
          { key: 'friend', label: 'Friend beside the drum', items: FRIENDS, with: function (i) { return { strip: 0, theme: 0 }; }, only: /^pal_/, view: [-20, 14] }, { key: 'hat', label: 'Hat', items: HATS, with: { friend: 2, strip: 0 }, only: /^pal_/, view: [-20, 14], show: function (p) { return p.friend > 0; } }
        ],
        paints: [['Drum', 'cDrum'], ['Pattern', 'cPattern'], ['Second pattern', 'cPattern2'], ['Rings', 'cRims'], ['Base', 'cBase'], ['Pin', 'cPin'], ['Picture strip', 'cStrip'], ['Pictures 1', 'cPic1'], ['Pictures 2', 'cPic2'], ['Pictures 3', 'cPic3'], ['Pictures 4', 'cPic4']],
        own: function (p, k) { var o = THEME_OWN[p.theme], w = MOVIE_OWN[p.animation]; return { cDrum: o[0], cPattern: o[1], cPattern2: o[2], cRims: o[3], cBase: o[4], cPin: o[5], cStrip: w[0], cPic1: w[1], cPic2: w[2], cPic3: w[3], cPic4: w[4] }[k]; },
        react: { animation: ['hop', /strip/, ['star']], theme: ['swell', /base/, ['star']], crown: ['swell', /base/, ['spark']], friend: ['swell', /base/, ['heart']], hat: ['swell', /base/, ['star']] },
        tap: whirl, tick: turnDrum, extra: { printCheckOptions: { bridgeGap: 0.9 } } // the drum floor is printed over the small gap above the base
      });
