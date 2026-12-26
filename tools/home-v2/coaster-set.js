      // =======================================================================
      // Coaster Set (source: tools/home-v2/coaster-set.js): flat coasters with a rim, a pattern in two colours inlaid in the floor, and a holder.
      // Everything is cut straight up from the bed, so nothing needs supports.
      // =======================================================================
      var OUTLINES = ['Round', 'Square', 'Hexagon', 'Octagon', 'Scalloped', 'Flower', 'Heart', 'Leaf', 'Cat', 'Bear', 'Cloud', 'Star'];
      var PATTERNS = ['Smooth', 'Mandala', 'Honeycomb', 'Citrus slice', 'Tree rings', 'Contour map', 'Sunburst', 'Sea waves', 'Herringbone', 'Monstera', 'Moon phases', 'Vinyl record', 'Cookie', 'Terrazzo', 'Checkers', 'Star tiles', 'Daisies', 'Watermelon', 'Mountains', 'Knitted', 'Big emblem', 'Words'];
      var HOLDERS = ['No holder', 'Cup', 'Fence', 'Posts', 'Castle'], MIXES = ['All the same', 'Different colors', 'Different patterns'];
      var PAT_OWN = [[C.sage, C.porcelain, C.oak], [C.navy, C.brass, C.poppy], [C.oak, C.honey, C.brass], [C.porcelain, C.copper, C.brass], [C.walnut, C.oak, C.linen], [C.fern, C.sage, C.linen], [C.terracotta, C.honey, C.porcelain], [C.cobalt, C.porcelain, C.sky], [C.walnut, C.oak, C.linen], [C.blush, C.fern, C.olive], [C.navy, C.porcelain, C.brass],
        [C.charcoal, C.slate, C.poppy], [C.oak, C.walnut, C.linen], [C.porcelain, C.terracotta, C.sage], [C.porcelain, C.fern, C.brass], [C.teal, C.porcelain, C.terracotta], [C.sky, C.snow, C.honey], [C.fern, C.poppy, C.charcoal], [C.sky, C.navy, C.honey], [C.poppy, C.porcelain, C.fern], [C.plum, C.brass, C.porcelain], [C.charcoal, C.porcelain, C.brass]];
      var BASES = [C.sage, C.terracotta, C.navy, C.honey, C.blush, C.teal, C.plum, C.sky];
      function outlineOf(k, R, corner, lobes, depth) { // the coaster's edge, about R from the middle; negative inside
        var c = corner / 100 * R * 0.7, i, l = [];
        function rounded(pts, r) { var f = poly2(pts.map(function (q) { return [q[0], q[1]]; })); return function (x, y) { return f(x, y) - r; }; } // corners rounded outward
        if (k === 1) return box2(R * 0.94, R * 0.94, Math.max(c, 0.5));
        if (k === 2 || k === 3) { var n = k === 2 ? 6 : 8, r = Math.max(c * 0.8, 0.3); return rounded(ngon(n, (R - r) * (k === 2 ? 1 : 1.03), Math.PI / n), r); }
        if (k === 4 || k === 5) { // discs around a middle disc
          var m = k === 4 ? lobes : Math.max(5, Math.round(lobes / 2)), q = clamp(R * Math.sin(Math.PI / m) * (k === 4 ? 1.02 : 0.98), 3, R * 0.6), d = R - q * (0.4 + 0.6 * clamp(depth / 14, 0, 1)); q = R - d;
          var w = Math.max(q, d * Math.sin(Math.PI / m) * 1.12);
          return or2(fan2(m, at2(disc2(w), 0, R - w)), disc2((R - w) * Math.cos(Math.PI / m) + w * 0.35));
        }
        if (k === 6) return at2(function (x, y) { return heart2(R * 0.86)(x, y) - R * 0.06; }, 0, -R * 0.02);
        if (k === 7) return at2(function (x, y) { return Math.max(Math.hypot(x - R * 0.42, y) - R * 1.12, Math.hypot(x + R * 0.42, y) - R * 1.12) - R * 0.06; }, 0, 0, 40);
        if (k === 8) return or2(ell2([0, -R * 0.12], [R * 0.98, R * 0.84]), sym2(rounded([[R * 0.3, R * 0.3], [R * 0.88, R * 0.1], [R * 0.76, R * 0.88]], R * 0.09)));
        if (k === 9) return or2(ell2([0, -R * 0.1], [R * 0.95, R * 0.86]), at2(disc2(R * 0.32), R * 0.64, R * 0.62), at2(disc2(R * 0.32), -R * 0.64, R * 0.62));
        if (k === 10) return or2(at2(disc2(R * 0.5), 0, R * 0.24), at2(disc2(R * 0.4), -R * 0.56, -R * 0.12), at2(disc2(R * 0.42), R * 0.54, -R * 0.08), at2(box2(R * 0.62, R * 0.26, R * 0.2), 0, -R * 0.26));
        if (k === 11) { var S = star2(5, R * 0.86, R * 0.5), e = R * 0.13; return at2(function (x, y) { return S(x, y) - e; }, 0, -R * 0.04); }
        return disc2(R);
      }
      // Two drawings per pattern: [main colour, accent]. s: size of a repeat in mm, R: radius of the coaster, in: its inner edge
      function patternOf(k, R, s, seed, p) {
        var none = null, F = rng(seed + 3), i, l = [], m = [];
        function ringAt2(r, w) { return function (x, y) { return Math.abs(Math.hypot(x, y) - r) - w; }; }
        function petal(r0, r1, w) { var c = (r0 + r1) / 2, h = (r1 - r0) / 2, e = (h * h - w * w) / (2 * w); return function (x, y) { return Math.hypot(Math.abs(x) + e, y - c) - e - w; }; }
        function wedge(n, f) { return function (x, y) { return (Math.abs(((Math.atan2(x, y) / TAU * n) % 1 + 1) % 1 - 0.5) - f / 2) * TAU / n * Math.hypot(x, y); }; }
        if (k === 1) {
          var n = clamp(Math.round(R * 2.2 / s), 6, 16);
          return [or2(fan2(n, petal(R * 0.2, R * 0.52, R * 0.075 * 12 / n)), fan2(n * 2, petal(R * 0.56, R * 0.8, R * 0.05 * 12 / n)), ringAt2(R * 0.86, 0.9), disc2(R * 0.07)), or2(at2(fan2(n, petal(R * 0.34, R * 0.56, R * 0.045 * 12 / n)), 0, 0, 180 / n), ringAt2(R * 0.15, 0.8), fan2(n * 2, at2(disc2(Math.max(0.9, R * 0.022)), 0, R * 0.93)))];
        }
        if (k === 2) { var hexes = function (want) { return function (x, y) { var a = s, j0 = Math.round(y / (a * 0.866)), d1 = 9e9, d2 = 9e9, h = 0; for (var j = j0 - 1; j <= j0 + 1; j++) for (var i = -1; i <= 1; i++) { var o = (j & 1) * 0.5, c = Math.round(x / a - o) + i, d = Math.hypot(x - (c + o) * a, y - j * a * 0.866); if (d < d1) { d2 = d1; d1 = d; h = hash2(c, j, seed); } else if (d < d2) d2 = d; } var v = 0.55 - (d2 - d1) / 2; return (h > 0.72) === want ? v : Math.max(v, 0) + 0.3; }; }; return [hexes(false), hexes(true)]; }
        if (k === 3) { var c = clamp(Math.round(R * 1.7 / s), 6, 12); return [function (x, y) { var q = Math.hypot(x, y); return smax(q - R * 0.8, smax(R * 0.07 - q, wedge(c, 1)(x, y) - 0 + q * Math.PI / c - q * Math.PI / c, 0.1) * 0 + Math.max(R * 0.07 - q, 0.9 - (0.5 - Math.abs(((Math.atan2(x, y) / TAU * c) % 1 + 1) % 1 - 0.5)) * TAU / c * q), 3); }, function (x, y) { return R * 0.89 - Math.hypot(x, y); }]; }
        if (k === 4) { var wob = function (x, y) { var a = Math.atan2(y, x), q = Math.hypot(x - R * 0.08, y - R * 0.05); return q * (1 + 0.05 * Math.sin(a * 3 + seed) + 0.03 * Math.sin(a * 5 + 2)) + 1.6 * (noise2(x / 14 + 9, y / 14 + 9, seed) - 0.5); }; return [function (x, y) { var q = wob(x, y), t = s * 0.5, c = Math.round(q / t); return Math.max(Math.abs(q - c * t) - t * (0.2 + 0.1 * hash2(c, 3, seed)), t * 0.5 - q); }, function (x, y) { return Math.min(wob(x, y) - s * 0.25, Math.max(Math.abs(x * 0.8 - y * 0.6) - 0.7 * (1 - Math.hypot(x, y) / R), -(x * 0.6 + y * 0.8))); }]; }
        if (k === 5) { var h = function (x, y) { return fbm(x / (s * 4.4) + 20, y / (s * 4.4) + 20, seed) * 9; }, near = function (want) { return function (x, y) { var v = h(x, y), g = Math.hypot(h(x + 0.3, y) - v, h(x, y + 0.3) - v) / 0.3 + 0.012, c = Math.round(v), d = Math.abs(v - c) / g; return (c % 3 === 0) === want ? Math.max(d - (want ? 0.85 : 0.6), -2) : 1; }; }; return [near(false), near(true)]; }
        if (k === 6) { var r = clamp(Math.round(R * 2 / s), 8, 20); return [function (x, y) { return Math.max(wedge(r, 0.5)(x, y), R * 0.36 - Math.hypot(x, y)); }, disc2(R * 0.28)]; }
        if (k === 7) { var sea = function (want) { return function (x, y) { // overlapping fans, the lower ones in front
          var r = s, H = r * 0.5, j0 = Math.floor(y / H); for (var j = j0 - 2; j <= j0; j++) { var o = (j & 1) * 0.5, X = x - (Math.round(x / (2 * r) - o) + o) * 2 * r, q = Math.hypot(X, y - j * H); if (q < r) { var b = r / 3, c = Math.floor(q / b), e = Math.abs(q - (c + 0.5) * b) - b / 2 + 0.45; return (c === 2) !== want ? e : Math.max(e, 0) + 0.3; } } return 0.5; }; }; return [function (x, y) { return sea(false)(x, y); }, sea(true)].reverse(); }
        if (k === 8) { var bone = function (want) { return function (x, y) { // bricks 1 x 3 in both directions
          var w = s * 0.72, u = (x + y) * 0.7071 / w + 60, v = (y - x) * 0.7071 / w + 60, i = Math.floor(u), j = Math.floor(v), t = ((i - j) % 6 + 6) % 6, X, Y, id; if (t < 3) { X = u - i + t; Y = v - j; id = hash2(i - t, j, seed); } else { X = v - j + (5 - t); Y = u - i; id = hash2(i, j - (5 - t) + 77, seed); }
          var d = Math.max(0.42 / w - Math.min(X, 3 - X), 0.42 / w - Math.min(Y, 1 - Y)) * w; return (id > 0.7) === want ? d : Math.max(d, 0) + 0.3; }; }; return [bone(false), bone(true)]; }
        if (k === 9) { // one big split leaf
          var q = R * 0.8, body = at2(function (x, y) { return Math.min(ell2([0, 0], [q * 0.8, q * 0.86])(x, y), 1e3); }, 0, R * 0.02), cuts = [], ribs = [rod2([0, -q * 1.02], [0, q * 0.84], 1.1, 0.6)];
          [[-0.5, -28], [-0.16, -8], [0.18, 14], [0.5, 36]].forEach(function (t) { var a = t[1] * TAU / 360, X = Math.cos(a), Y = Math.sin(a), y0 = t[0] * q; cuts.push(rod2([q * 0.42 * X, y0 + q * 0.42 * Y + 0.1], [q * 1.1 * X, y0 + q * 1.1 * Y + 0.1], q * 0.035, q * 0.09)); if (t[0] < 0.45) cuts.push(at2(ell2([0, 0], [q * 0.085, q * 0.05]), q * 0.24, y0 + q * 0.17, t[1])); ribs.push(rod2([0, y0 - q * 0.1], [q * 0.62 * X, y0 + q * 0.1 + q * 0.62 * Y], 0.7, 0.5)); });
          var gaps = sym2(or2.apply(null, cuts)), notch = at2(poly2([[-q * 0.16, -q * 1.1], [q * 0.16, -q * 1.1], [0, -q * 0.62]]), 0, 0), leaf = cut2(cut2(body, gaps), notch), R1 = sym2(or2.apply(null, ribs));
          return [cut2(leaf, R1), function (x, y) { return Math.max(R1(x, y), Math.min(leaf(x, y) + 0.02, rod2([0, -q * 1.02], [0, 0], 1.1, 1.1)(x, y))); }];
        }
        if (k === 10) { // five phases in an arc over stars
          [-2, -1, 0, 1, 2].forEach(function (t) { var r = R * (t ? 0.145 : 0.23), x = t * R * 0.36, y = R * 0.1 - t * t * R * 0.03, d = at2(disc2(r), x, y); l.push(t ? cut2(d, at2(disc2(r * 0.92), x - Math.sign(t) * r * (Math.abs(t) === 2 ? 0.45 : 1.1), y)) : d); });
          [[0, 0.62, 0.1], [-0.42, 0.5, 0.06], [0.42, 0.5, 0.06], [0, -0.5, 0.1], [-0.38, -0.38, 0.06], [0.38, -0.38, 0.06]].forEach(function (t) { m.push(at2(star2(4, R * t[2] * 1.3, R * t[2] * 0.5), t[0] * R, t[1] * R)); }); return [or2.apply(null, l), or2.apply(null, m)];
        }
        if (k === 11) { var g = Math.max(1.7, s * 0.24); return [function (x, y) { var q = Math.hypot(x, y); return Math.max(Math.abs(q - Math.round(q / g) * g) - g * 0.24, R * 0.42 - q, 0.5 - Math.abs(q - R * 0.66)); }, function (x, y) { var q = Math.hypot(x, y); return Math.max(q - R * 0.36, R * 0.05 - q); }]; }
        if (k === 12) { for (i = 0; i < 400 && l.length < 60; i++) { var X = (F() * 2 - 1) * R * 0.86, Y = (F() * 2 - 1) * R * 0.86, z = s * (0.16 + 0.2 * F()); if (l.every(function (q) { return Math.hypot(q[0] - X, q[1] - Y) > q[2] + z + 2.4; })) l.push([X, Y, z, F() * 90, F() < 0.72]); } var chips = function (want) { return or2.apply(null, l.filter(function (q) { return q[4] === want; }).map(function (q) { return at2(want ? box2(q[2], q[2] * 0.85, q[2] * 0.4) : box2(q[2] * 1.2, 0.6, 0.5), q[0], q[1], q[3]); })); }; return [chips(true), chips(false)]; }
        if (k === 13) { var bits = function (want) { return function (x, y) { var c = cells(x + 300, y + 300, s, seed, 0.95), id = c.id === undefined ? hash2(Math.floor(c.x * 7), Math.floor(c.y * 7), 5) : c.id, d = 0.9 + 1.4 * (id * 7 % 1) - c.d; return (id > 0.55) === want ? d : Math.max(d, 0) + 0.3; }; }; return [bits(false), bits(true)]; }
        if (k === 14) { var a = R * 2 / Math.max(3, Math.round(R * 2 / s)); return [function (x, y) { x /= a; y /= a; var i = Math.floor(x), j = Math.floor(y); return (i + j) & 1 ? 0.4 : Math.max(Math.abs(x - i - 0.5), Math.abs(y - j - 0.5)) * a - a / 2 + 0.05; }, none]; }
        if (k === 15) { var T = s * 1.5, near2 = function (x) { return x - Math.round(x / T) * T; }; return [function (x, y) { x = near2(x); y = near2(y); var b = T * 0.33; return Math.min(box2(b, b, 0.1)(x, y), at2(box2(b, b, 0.1), 0, 0, 45)(x, y)); }, function (x, y) { x = near2(x + T / 2); y = near2(y + T / 2); return (Math.abs(x) + Math.abs(y) - T * 0.2) * 0.707; }]; }
        if (k === 16) { var D = s * 1.6, at3 = function (f) { return function (x, y) { var j = Math.round(y / (D * 0.866)), o = (j & 1) * 0.5, i = Math.round(x / D - o); return f(x - (i + o) * D, y - j * D * 0.866); }; }; return [at3(cut2(fan2(8, ell2([0, D * 0.25], [D * 0.078, D * 0.17])), disc2(D * 0.12))), at3(disc2(D * 0.115))]; }
        if (k === 17) { for (i = 0; i < 9; i++) m.push(at2(at2(ell2([0, 0], [R * 0.035, R * 0.062]), 0, R * (i % 2 ? 0.4 : 0.6)), 0, 0, i * 40)); for (i = 0; i < 3; i++) m.push(at2(at2(ell2([0, 0], [R * 0.035, R * 0.062]), 0, R * 0.17), 0, 0, i * 120 + 20)); var pips = or2.apply(null, m); return [cut2(disc2(R * 0.8), pips), pips]; }
        if (k === 18) { var hills = or2(poly2([[-R * 1.3, -R * 1.2], [-R * 1.3, -R * 0.5], [-R * 0.42, R * 0.42], [R * 0.06, -R * 0.12], [R * 0.4, R * 0.2], [R * 1.3, -R * 0.62], [R * 1.3, -R * 1.2]])), snow = function (x, y) { return Math.max(hills(x, y), R * 0.12 - y + 2.2 * Math.abs(((x / 7) % 1 + 1) % 1 - 0.5) * 2); }; return [cut2(cut2(hills, function (x, y) { return snow(x, y) - 0.02; }), function (x, y) { return Math.abs(y + R * 0.42 - 2.2 * Math.sin(x / R * 5)) - 0.9; }), or2(at2(disc2(R * 0.19), R * 0.38, R * 0.52), snow)]; }
        if (k === 19) { var v = function (x, y) { var a = s * 0.8, X = Math.abs(x - Math.round(x / a) * a), q = y - X * 0.9, b = a * 0.62, Y = q - Math.round(q / b) * b; return Math.max(Math.hypot((X - a * 0.24) * 0.95, Math.max(Math.abs(Y) - 0, 0) * 1.05) * 0 + Math.abs(Y) * 0.75 - b * 0.27, X - a * 0.44, a * 0.04 - X); }, band = function (y) { return Math.abs(Math.abs(y) - R * 0.36) - s * 0.62; }; return [function (x, y) { return Math.max(v(x, y), -band(y)); }, function (x, y) { return Math.max(v(x, y), band(y)); }]; }
        if (k === 20) return [sign(Math.round(p.sign), R * 0.62), function (x, y) { return Math.max(Math.abs(Math.hypot(x, y) - R * 0.8) - 0.9, 0.3 - Math.abs(((Math.atan2(y, x) / TAU * 24) % 1 + 1) % 1 - 0.5) * 6); }];
        if (k === 21) return [none, function (x, y) { return Math.abs(Math.hypot(x, y) - R * 0.82) - 0.9; }];
        return [none, none];
      }
      function buildCoasters(p, draft) {
        var M = new Model(), R = p.size / 2, k = Math.round(p.outline), O = outlineOf(k, R, p.corner, p.lobes, p.lobeDepth), n = Math.round(p.count), H = p.thick + p.rimH, fl = p.thick - p.patH, cell = draft ? 0.9 : 0.4, E = R * 1.12, i, holder = Math.round(p.holder);
        var id = [k, p.size, p.corner, p.lobes, p.lobeDepth].join(), wall = p.holderWall, inner = k === 7 || k === 10 || k === 8 || k === 11 ? 0.86 : k === 6 ? 0.9 : 1;
        function edge(d) { return function (x, y) { return O(x, y) + d; }; }
        function cutTo(f, d) { return function (x, y) { return Math.max(f(x, y), O(x, y) + d); }; }
        function flat(key, f, y0, y1, bevel, big) { return keep([key, id, y0, y1, bevel, draft].join(), function () { var e = E + (big || 0); return merge(prismList(cutout(f, [-e, -e], [e, e], cell, { tol: 0.03, exact: true }), y0, y1, bevel)); }); }
        function prismList(s, y0, y1, bevel) { return s.length ? [prism(s, y0, y1, bevel)] : [new Float32Array(0)]; }
        var gap = p.gap, stack = holder ? 1.6 + 0.4 : 0, away = R * 1.12 + (holder ? p.tol + wall : 0) + R * 1.12 + 10, cols = Math.ceil(Math.sqrt(n + (holder ? 1 : 0))), pitch = 2 * R * (k === 4 || k === 5 || k < 4 ? 1 : 1.04) + gap, spots = [];
        for (i = 0; i < n + 1; i++) spots.push([(i % cols - (cols - 1) / 2) * pitch, Math.floor(i / cols) * pitch]);
        M.L.print = {};
        for (i = 0; i < n; i++) (function (i) {
          var pat = Math.round(p.pattern), b = 'c' + i;
          if (Math.round(p.mix) === 2) pat = (pat - 1 + i * 3 + 19) % 19 + 1; // walks through the drawn patterns
          var own = PAT_OWN[pat], base = tint(p.cBase, own[0]), one = tint(p.cOne, own[1]), two = tint(p.cTwo, own[2]);
          if (Math.round(p.mix) === 1 && i) { base = COLORS[BASES[(BASES.indexOf(own[0]) + 1 + i) % BASES.length]][1]; if (base === one) one = COLORS[C.porcelain][1]; if (base === two) two = COLORS[C.porcelain][1]; }
          var at = i ? [0, stack + (i - 1) * H, 0] : n > 1 || holder ? [away * 0.72, 0, away * 0.72] : [0, 0, 0], key = [pat, p.pat, p.patAngle, p.seed, p.patH, p.rimW, p.sign, p.words, p.thick].join(), l = [];
          function put(name, color, t) { if (t.length) M.add(b + name, b, color, shift(t, at)); }
          put('_base', base, flat('floor', edge(0), 0, fl, 0));
          if (p.rimW > 0) put('_rim', base, flat('rim' + p.rimW, function (x, y) { var d = O(x, y); return Math.max(d, -d - p.rimW); }, fl - 0.3, H, Math.min(0.5, p.rimW * 0.3, H - fl)));
          var P = patternOf(pat, (R - p.rimW) * inner, p.pat, Math.round(p.seed), p), a = p.patAngle * TAU / 360, cs = Math.cos(a), sn = Math.sin(a), oy = k === 8 ? -R * 0.12 : k === 9 ? -R * 0.1 : k === 6 ? R * 0.06 : k === 10 ? 0 : 0;
          P.forEach(function (f, j) { if (f) put(j ? '_two' : '_one', j ? two : one, flat('pat' + j + key, cutTo(function (x, y) { y -= oy; return f(x * cs + y * sn, y * cs - x * sn); }, p.rimW + 0.02), fl - 0.3, p.thick)); });
          if (pat === 21) { var words = String(p.words || 'HELLO').trim().split(/\s+/).slice(0, 3), sz = (R - p.rimW) * inner * (words.length > 2 ? 0.34 : words.length > 1 ? 0.44 : 0.6); words.forEach(function (w, j) { l = l.concat(moved(letters(w, sz, (R - p.rimW) * inner * (words.length > 2 && j !== 1 ? 1 : 1.3)), 0, oy + ((words.length - 1) / 2 - j) * sz * 1.35)); }); if (l.length) put('_one', one, prism(l, fl - 0.3, p.thick)); }
          M.L.print[b] = [[spots[i][0] - at[0], -at[1], spots[i][1] - at[2]]];
        })(i);
        if (holder) {
          var out = p.tol + wall, top = 1.6 + Math.max(6, Math.max(1, n - 1 + (n > 1 ? 1 : 0)) * H * p.holderH / 100), hc = tint(p.cHolder, C.oak), many = holder === 2 ? clamp(Math.round(TAU * R / 11), 12, 40) : holder === 3 ? (k === 1 ? 8 : 6) : 8;
          var bar = function (x, y) { var q = Math.atan2(x, y) / TAU * many + (holder === 3 && k === 1 ? 0.5 : 0); return (Math.abs(q - Math.round(q)) - (holder === 2 ? 0.27 : holder === 3 ? 0.17 : 0.26)) * TAU / many * R; };
          var ringW = function (x, y) { var d = O(x, y); return Math.max(d - out, p.tol - d); }, notch = function (x, y) { return p.notch > 0 ? p.notch / 2 - Math.abs(x) : -1; };
          M.add('tray', 'holder', hc, flat('tray' + out, edge(-out), 0, 1.6, 0, out + 2));
          M.add('wall', 'holder', hc, flat(['hw', holder, out, p.tol, p.notch, k].join(), function (x, y) { var w = ringW(x, y); if (holder > 1) w = Math.max(w, bar(x, y)); return holder === 3 ? w : Math.max(w, notch(x, y)); }, 1.2, top, Math.min(0.6, wall * 0.25), out + 2));
          if (holder !== 1) M.add('sill', 'holder', hc, flat(['hs', out, p.tol].join(), ringW, 1.2, holder === 4 ? 1.6 + (top - 1.6) * 0.62 : 4.6, 0.4, out + 2));
          M.L.print.holder = [[spots[n][0], 0, spots[n][1]]];
        }
        M.L.mug = [n > 1 || holder ? away * 0.72 : 0, p.thick, n > 1 || holder ? away * 0.72 : 0, R * (inner < 1 ? 0.55 : 0.66)];
        return M;
      }
//#page
      // -----------------------------------------------------------------------
      // The page: tap a coaster to serve a hot drink
      // -----------------------------------------------------------------------
      var mug = { want: 0, open: 0 };
      function serve() { if (!Stage.lively()) return false; mug.want = 1 - mug.want; Stage.knock(mug.want ? [330, 494] : [494, 330]); return true; }
      function drink(B, t, dt, rig) { // only for show
        var k = mug.want - mug.open, busy = Math.abs(k) > 0.002; mug.open = busy ? mug.open + clamp(k, -dt * 3, dt * 1.6) : mug.want;
        if (!mug.want && !busy) { if (Stage.props()) Stage.props().visible = false; return false; }
        var L = rig.L.mug, r = L[3], G = showOnly('mug' + r.toFixed(1), function (G, T) {
          var h = r * 1.9, c = plain(T, new T.LatheGeometry([[0, 0], [r * 0.86, 0], [r * 0.96, r * 0.1], [r, r * 0.5], [r, h], [r * 0.9, h], [r * 0.88, r * 0.3], [0, r * 0.25]].map(function (q) { return new T.Vector2(q[0], q[1]); }), 64), '#f6efe2', { side: T.DoubleSide, roughness: 0.4 }); G.add(c);
          var b = plain(T, new T.CylinderGeometry(r * 1.004, r * 1.004, r * 0.3, 64, 1, true), '#7da07c'); b.position.y = r * 0.9; G.add(b);
          var tea = plain(T, new T.CylinderGeometry(r * 0.9, r * 0.9, 0.6, 48), '#7a4a2c', { roughness: 0.3 }); tea.position.y = h * 0.88; G.add(tea);
          var e = plain(T, new T.TorusGeometry(r * 0.5, r * 0.12, 16, 40), '#f6efe2', { roughness: 0.4 }); e.position.set(r * 1.1, h * 0.5, 0); e.scale.y = 1.15; G.add(e);
          G.userData.steam = []; for (var i = 0; i < 3; i++) { var s = plain(T, new T.SphereGeometry(r * 0.16, 14, 10), '#ffffff', { transparent: true, opacity: 0.4 }); G.add(s); G.userData.steam.push(s); }
        });
        G.visible = true; G.rotation.y = -0.6; G.position.set(L[0] + rig.off[0], L[1] + (1 - Stage.back(mug.open)) * r * 3, L[2] + rig.off[2]); G.scale.setScalar(Math.max(0.01, Math.min(1, mug.open * 2)));
        G.userData.steam.forEach(function (s, i) { var u = (t * 0.35 + i / 3) % 1; s.position.set(Math.sin(t * 1.4 + i * 2) * r * 0.25, r * (1.9 + u * 1.5), Math.cos(t + i) * r * 0.15); s.scale.set(1 + u, 1.6 + u * 2, 1 + u); s.material.opacity = 0.4 * (1 - u) * mug.open; });
        return true;
      }
      var BASE = { outline: 0, size: 92, corner: 45, lobes: 16, lobeDepth: 6, thick: 4, rimW: 2.5, rimH: 1.2, pattern: 1, pat: 10, patH: 1, patAngle: 0, seed: 3, sign: 8, words: '', count: 4, gap: 8, mix: 0, holder: 1, holderH: 80, holderWall: 2.4, tol: 0.8, notch: 40, cBase: -1, cOne: -1, cTwo: -1, cHolder: -1 };
      function look(label, v) { return { label: label, values: Object.assign({}, BASE, v) }; }
      function lobed(p) { return p.outline === 4 || p.outline === 5; }
      window.MM_GENERATOR = wordsBox(tabletopPage({
        build: buildCoasters, code: 'MM-059', category: 'HOME // TABLE', title: 'Coaster Set', fileName: 'Coaster_Set', minFrame: 110, tilt: 32, view: [28, 42], table: 1.25, plate: true, jump: 0.4, openGroups: ['Shape'], hint: 'Tap a coaster to serve a drink', idle: ['swell'], confetti: ['heart', 'leaf', 'spark'],
        partNames: (function () { var o = { tray: 'Holder floor', wall: 'Holder wall', sill: 'Holder rail' }; for (var i = 0; i < 8; i++) { var c = 'Coaster ' + (i + 1); o['c' + i + '_base'] = c; o['c' + i + '_rim'] = c + ' rim'; o['c' + i + '_one'] = c + ' pattern'; o['c' + i + '_two'] = c + ' accent'; } return o; })(),
        parameters: [
          choice('Shape', 'outline', 'Shape', OUTLINES), slider('Shape', 'size', 'Size across', ' mm', 70, 120, 1, 92), slider('Shape', 'corner', 'Corners (sharp to round)', '%', 0, 100, 1, 45, { showIf: function (p) { return p.outline > 0 && p.outline < 4; } }), slider('Shape', 'lobes', 'Lobes', '', 8, 24, 1, 16, { showIf: lobed }), slider('Shape', 'lobeDepth', 'Lobe depth', '%', 2, 14, 1, 6, { showIf: lobed }), slider('Shape', 'thick', 'Thickness', ' mm', 3, 10, 0.5, 4), slider('Shape', 'rimW', 'Rim width', ' mm', 0, 8, 0.5, 2.5), slider('Shape', 'rimH', 'Rim height', ' mm', 0, 5, 0.2, 1.2),
          choice('Pattern', 'pattern', 'Pattern', PATTERNS, 1), choice('Pattern', 'sign', 'Emblem', SIGN_NAMES, 8, { showIf: function (p) { return p.pattern === 20; } }), slider('Pattern', 'pat', 'Pattern size', ' mm', 6, 20, 0.5, 10), slider('Pattern', 'patH', 'Pattern depth', ' mm', 0.4, 2, 0.2, 1), slider('Pattern', 'patAngle', 'Turn the pattern', '°', 0, 355, 5, 0), slider('Pattern', 'seed', 'Shuffle', '', 1, 20, 1, 3, { showIf: function (p) { return [2, 4, 5, 8, 12, 13].indexOf(Math.round(p.pattern)) >= 0; } }),
          choice('Set', 'mix', 'The set', MIXES), slider('Set', 'count', 'Coasters in the set', '', 1, 8, 1, 4), slider('Set', 'gap', 'Space between them on the bed', ' mm', 4, 30, 1, 8),
          choice('Holder', 'holder', 'Holder', HOLDERS, 1), slider('Holder', 'holderH', 'Holder height, compared with the stack', '%', 30, 140, 5, 80, { showIf: function (p) { return p.holder > 0; } }), slider('Holder', 'holderWall', 'Holder wall', ' mm', 1.6, 4, 0.2, 2.4, { showIf: function (p) { return p.holder > 0; } }), slider('Holder', 'tol', 'Fit clearance', ' mm', 0.3, 2, 0.1, 0.8, { showIf: function (p) { return p.holder > 0; } }), slider('Holder', 'notch', 'Finger notch width (0 = none)', ' mm', 0, 60, 1, 40, { showIf: function (p) { return p.holder > 0 && p.holder !== 3; } })
        ],
        looks: [
          look('Golden mandala', {}), look('Citrus stand', { pattern: 3, mix: 0, holder: 3, cHolder: C.fern }), look('Honeycomb', { outline: 2, corner: 15, pattern: 2, pat: 12, holder: 2, cHolder: C.walnut }), look('Log slices', { pattern: 4, pat: 9, rimW: 3, holder: 3, cHolder: C.fern }),
          look('Seaside', { pattern: 7, pat: 12, outline: 1, holder: 1, cHolder: C.linen }), look('Jungle leaf', { pattern: 9, outline: 0, mix: 1, holder: 3 }), look('Record shelf', { pattern: 11, mix: 0, holder: 1, rimH: 0.6, cHolder: C.walnut }), look('Cookie jar', { pattern: 12, outline: 4, lobes: 18, rimW: 1.5, rimH: 0.6, holder: 1, cHolder: C.sky }),
          look('Terrazzo cafe', { pattern: 13, outline: 1, corner: 70, holder: 2 }), look('Moon phases', { pattern: 10, holder: 4, cHolder: C.slate }), look('Daisy meadow', { pattern: 16, pat: 13, outline: 5, lobes: 12, lobeDepth: 10, holder: 3, cHolder: C.fern }), look('Melon party', { pattern: 17, rimW: 3, holder: 2, cHolder: C.sage }),
          look('Mountain cabin', { pattern: 18, outline: 3, corner: 20, holder: 2, cHolder: C.walnut }), look('Kitty paws', { outline: 8, pattern: 20, sign: 12, mix: 1, cBase: C.blush, cOne: C.porcelain, cTwo: C.porcelain, holder: 0 }), look('Woolly winter', { pattern: 19, pat: 11, outline: 1, corner: 40, holder: 1, cHolder: C.fern }), look('Hello coasters', { pattern: 21, words: 'HELLO', outline: 0, mix: 1, holder: 4, cHolder: C.walnut })
        ],
        cats: [
          { key: 'pattern', label: 'Pattern', items: PATTERNS, with: { count: 1, holder: 0, words: 'HI' }, view: [0, 68] }, { key: 'outline', label: 'Shape', items: OUTLINES, with: { count: 1, holder: 0, pattern: 0, rimW: 4, cOne: C.oak }, view: [0, 60] }, { key: 'sign', label: 'Emblem', items: SIGN_NAMES, show: function (p) { return p.pattern === 20; }, with: { pattern: 20, count: 1, holder: 0 }, view: [0, 68] },
          { key: 'mix', label: 'The set', items: MIXES, with: { holder: 0, pattern: 2, pat: 14 }, view: [30, 46] }, { key: 'holder', label: 'Holder', items: HOLDERS, with: { pattern: 0, count: 5, cBase: C.linen }, view: [24, 34] }
        ],
        paints: [['Coaster', 'cBase'], ['Pattern', 'cOne'], ['Accent', 'cTwo'], ['Holder', 'cHolder']], own: function (p, k) { var o = PAT_OWN[Math.round(p.pattern)]; return { cBase: o[0], cOne: o[1], cTwo: o[2], cHolder: C.oak }[k]; },
        react: { outline: ['pop', null, ['heart']], pattern: ['hop', null, ['spark']], mix: ['hop', null, ['star']], holder: ['pop', /holder/, ['leaf']], count: ['hop'] },
        tap: serve, tick: drink,
        surprise: function () { return { pat: 8 + Math.floor(Math.random() * 8), seed: 1 + Math.floor(Math.random() * 20), pattern: 1 + Math.floor(Math.random() * 20) }; }
      }), { key: 'words', label: 'Your words (for the Words pattern)', max: 18, placeholder: 'HELLO', note: 'Up to three words, one on each line.', show: function (p) { return p.pattern === 21; } });
