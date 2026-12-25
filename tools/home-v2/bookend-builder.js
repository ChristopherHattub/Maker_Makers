      // =======================================================================
      // Bookend Builder (source: tools/home-v2/bookend-builder.js): layered scenes on a panel, or thick figures that hold the books between them.
      // Prints standing up in one piece, with the foot flat on the bed. Every layer reaches the ground or leans out at 45 degrees at most.
      // =======================================================================
      var THEMES = ['Mountains', 'City', 'Waves', 'Chapel window', 'Forest', 'Night sky', 'Castle', 'Lighthouse', 'Desert', 'Leaves', 'Books', 'Initials', 'Dachshund', 'Cats', 'Long-neck dinosaur', 'Steam train', 'Elephant'];
      var TOPS2 = ['Square', 'Rounded', 'Arch', 'House', 'Scalloped', 'Steps'], SETS = ['Pair', 'One'];
      //            panel, back layer, middle layer, front layer, details, foot
      var OWN = [[C.sky, C.slate, C.fern, C.olive, C.honey, C.walnut], [C.navy, C.plum, C.slate, C.charcoal, C.honey, C.charcoal], [C.linen, C.sky, C.teal, C.navy, C.terracotta, C.navy], [C.honey, C.sage, C.slate, C.slate, C.poppy, C.slate], [C.linen, C.sage, C.fern, C.olive, C.terracotta, C.walnut], [C.navy, C.plum, C.lilac, C.porcelain, C.honey, C.navy], [C.sky, C.olive, C.porcelain, C.fern, C.poppy, C.fern], [C.sky, C.porcelain, C.slate, C.cobalt, C.poppy, C.cobalt], [C.blush, C.terracotta, C.fern, C.honey, C.poppy, C.terracotta], [C.blush, C.fern, C.sage, C.olive, C.porcelain, C.fern], [C.walnut, C.poppy, C.teal, C.honey, C.porcelain, C.walnut], [C.sage, C.fern, C.fern, C.fern, C.porcelain, C.fern],
        [C.linen, C.copper, C.walnut, C.porcelain, C.poppy, C.walnut], [C.blush, C.charcoal, C.porcelain, C.porcelain, C.honey, C.oak], [C.linen, C.sage, C.fern, C.porcelain, C.honey, C.fern], [C.linen, C.poppy, C.charcoal, C.porcelain, C.honey, C.charcoal], [C.linen, C.slate, C.blush, C.porcelain, C.poppy, C.olive]];
      function ridge(h, k) { return function (x, y) { return (y - h(x)) * (k || 0.7); }; } // everything below a line
      function tops(k, W, H) { // the panel, standing on 0
        var w = W / 2, r = Math.min(W * 0.16, H * 0.2), body = at2(box2(w, H / 2 + r, k === 1 ? r : 0.3), 0, H / 2 - r);
        if (k === 2) return function (x, y) { var c = Math.max(H - w, 0); return y < c ? Math.abs(x) - w : Math.hypot(x, (y - c) * w / (H - c)) - w; };
        if (k === 3) return poly2([[-w, -r], [w, -r], [w, H - w * 0.62], [0, H], [-w, H - w * 0.62]]);
        if (k === 4) { var q = W / 10; return or2(at2(box2(w, H / 2, 0.3), 0, H / 2 - q), function (x, y) { var c = clamp(Math.floor((x + w) / (2 * q)), 0, 4); return Math.hypot(x + w - (c + 0.5) * 2 * q, y - H + q) - q; }); }
        if (k === 5) return or2(at2(box2(w, H / 2, 0.3), 0, H / 2 - r * 1.1), at2(box2(w * 0.72, H / 2, 0.3), 0, H / 2 - r * 0.55), at2(box2(w * 0.44, H / 2, 0.3), 0, H / 2));
        return body;
      }
      function near(f, x0, y0, x1, y1) { return function (x, y) { var d = Math.max(x0 - x, x - x1, y0 - y, y - y1); return d > 3 ? d : f(x, y); }; } // far from the box only a rough distance is worked out
      function firTree(x, y, h) { return near(at2(or2(poly2([[-h * 0.3, h * 0.12], [h * 0.3, h * 0.12], [0, h * 0.58]]), poly2([[-h * 0.24, h * 0.38], [h * 0.24, h * 0.38], [0, h * 0.8]]), poly2([[-h * 0.17, h * 0.62], [h * 0.17, h * 0.62], [0, h]]), box2(h * 0.05, h * 0.3, 0.1)), x, y), x - h * 0.3, y - h * 0.3, x + h * 0.3, y + h); }
      // A scene: l = back, middle and front layer (each stands on the ground); s = thin details [drawing, on which layer]
      function scene(k, W, H, seed, n, words) {
        var F = rng(seed + k * 11), w = W / 2, l = [], s = [], i, t;
        function peaks(base, amp, m, sh) { var hs = []; for (var i = 0; i <= m * 2 + 2; i++) hs.push(i & 1 ? base + amp * (0.62 + 0.38 * F()) : base + amp * 0.3 * F()); return ridge(function (x) { var q = clamp((x + w) / W * m * 2 + sh, 0, m * 2 + 1.999), i = Math.floor(q); return lerp(hs[i], hs[i + 1], q - i); }, 0.6); }
        function hills(base, amp, f, ph) { return ridge(function (x) { return base + amp * Math.sin(x / W * f + ph + seed); }, 0.9); }
        function some(m, f) { var a = []; for (var i = 0; i < m; i++) a.push(f(i)); return or2.apply(null, a); }
        if (k === 0) {
          var far = peaks(H * 0.34, H * 0.5, Math.max(1, n - 1), 0.4), snow = function (x, y) { return Math.max(far(x, y) + 0.6, H * 0.63 - y + 2.4 * Math.abs(((x / 8) % 1 + 1) % 1 - 0.5) * 2); };
          l = [far, peaks(H * 0.2, H * 0.3, n, 0), or2(some(Math.round(W / 13), function (i) { return firTree(-w + 6 + i * 13 + 4 * F(), H * 0.05, H * (0.17 + 0.12 * F())); }), hills(H * 0.12, H * 0.02, 9, 0))]; s = [[at2(disc2(W * 0.1), w * 0.5, H * 0.86), 0, 4], [snow, 1, 6]];
        } else if (k === 1) {
          [[0.5, 0.42, 0], [0.32, 0.3, 1], [0.14, 0.18, 2]].forEach(function (q, j) {
            var m = Math.max(3, n + 1 + j), bw = W / m, hs = []; for (i = 0; i < m; i++) hs.push(H * (q[0] + q[1] * F()));
            var box = some(m, function (i) { var x = -w + (i + 0.5) * bw, h = hs[i], kind = Math.floor(F() * 4), b = at2(box2(bw * 0.5 + 0.2, h, 0.2), x, 0); return near(kind === 0 ? or2(b, at2(box2(bw * 0.28, H * 0.035, 0.1), x, h)) : kind === 1 ? or2(b, poly2([[x - bw * 0.3, h - 0.5], [x + bw * 0.3, h - 0.5], [x, h + bw * 0.45]])) : kind === 2 ? or2(b, at2(box2(0.9, H * 0.06, 0.1), x + bw * 0.2, h)) : b, x - bw * 0.52, -9, x + bw * 0.52, h + H * 0.1); });
            l.push(box);
            s.push([function (x, y) { var c = clamp(Math.floor((x + w) / bw), 0, m - 1), u = x + w - (c + 0.5) * bw, cols = Math.max(1, Math.floor((bw - 3) / 5)), a = u / 5 + (cols % 2 ? 0 : 0.5), A = Math.round(a), B = Math.round(y / 7); return Math.max(Math.abs(A - (cols % 2 ? 0 : 0.5)) > (cols - 1) / 2 + 0.01 || hash2(c * 31 + A, B, seed + j) < 0.42 ? 1 : Math.max(Math.abs(a - A) * 5 - 1.2, Math.abs(y - B * 7) - 1.7), y - hs[c] + 4, 5 - y); }, j + 1, 4]);
          });
          s.push([at2(cut2(disc2(W * 0.09), at2(disc2(W * 0.08), W * 0.04, W * 0.03)), -w * 0.5, H * 0.93), 0, 4]);
        } else if (k === 2) {
          l = [[0.6, 0.07, 1.2], [0.42, 0.075, 1], [0.24, 0.065, 0.8]].map(function (q, j) { // rows of crests that lean over
            var a = W / Math.max(1.5, n * q[2]), h = function (x) { var u = ((x / a + j * 0.37 + seed * 0.21) % 1 + 1) % 1; return H * (q[0] + q[1] * (u < 0.72 ? Math.pow(u / 0.72, 2) : Math.pow(1 - (u - 0.72) / 0.28, 1.4)) * 2 - q[1]); }, g = ridge(h, 0.55);
            s.push([function (x, y) { var d = h(x) - y; return Math.max(Math.abs(d - 4.4) * 0.55 - 0.65, 1); }, j + 1, 4], [function (x, y) { return Math.max(Math.abs(h(x) - y - 5) * 0.6 - 0.8, -99); }, j + 1, 3]); return g; });
          s.push([at2(disc2(W * 0.17), w * 0.2, H * 0.8), 0, 4]);
        } else if (k === 3) {
          var a0 = w * 0.76, ow = a0 / Math.max(1, Math.min(3, n - 1)), many = Math.max(1, Math.min(3, n - 1));
          l = [hills(H * 0.34, H * 0.05, 5, 0), or2(ridge(function () { return H * 0.1; }), function (x, y) { var c = clamp(Math.floor((x + a0) / (2 * ow)), 0, many - 1), u = Math.abs(x + a0 - (2 * c + 1) * ow), r = ow - 2, y1 = H * 0.86 - r * 1.75 - (Math.abs(c - (many - 1) / 2)) * H * 0.09, o = y < y1 ? u - r : Math.hypot(u + r, y - y1) - 2 * r; return -o; }), null];
          s = [[at2(disc2(W * 0.1), 0, H * 0.62), 0, 4], [some(7, function (i) { return at2(or2(fan2(5, at2(disc2(1.5), 0, 2)), disc2(1.2)), (i - 3) * W * 0.12, H * (0.2 + 0.08 * F())); }), 1, 4]];
        } else if (k === 4) {
          [[0.62, 0.3, 26], [0.42, 0.22, 21], [0.2, 0.16, 16]].forEach(function (q, j) { var m = Math.round(W / q[2] * n / 4) + 1; l.push(or2(some(m, function (i) { return firTree(-w + (i + (j & 1) * 0.5) * W / (m - 1 || 1) + 3 * F(), H * 0.02, H * (q[0] + q[1] * F())); }), hills(H * (0.2 - 0.06 * j), H * 0.015, 8, j))); });
          s = [[at2(disc2(W * 0.13), w * 0.35, H * 0.84), 0, 4]];
        } else if (k === 5) {
          [[0.3, 0.13], [0.19, 0.11], [0.08, 0.1]].forEach(function (q, j) { var m = n + 1 + j; l.push(or2(some(m + 1, function (i) { return at2(disc2(W / m * (0.62 + 0.16 * F())), -w + (i + (j & 1) * 0.4) * W / m, H * (q[0] - 0.03 + 0.05 * F())); }), ridge(function () { return H * q[0]; }))); });
          s = [[at2(cut2(disc2(W * 0.24), at2(disc2(W * 0.21), W * 0.11, W * 0.05)), -w * 0.1, H * 0.7), 0, 4]];
          var st = []; for (i = 0; i < 80 && st.length < 12; i++) { var X = (F() * 1.7 - 0.85) * w, Y = H * (0.46 + 0.5 * F()), R = W * (0.02 + 0.025 * F()); if (Math.hypot(X + w * 0.1, Y - H * 0.7) > W * 0.3 && st.every(function (q) { return Math.hypot(q[0] - X, q[1] - Y) > W * 0.12; })) st.push([X, Y, R]); } s.push([or2.apply(null, st.map(function (q) { return at2(star2(5, q[2] * 1.3, q[2] * 0.6), q[0], q[1]); })), 0, 4]);
        } else if (k === 6) {
          var y0 = H * 0.24, tower = function (x, tw, h, cone) { return or2(at2(box2(tw, h, 0.1), x, y0), cone ? poly2([[x - tw * 1.5, y0 + h - tw * 0.1], [x + tw * 1.5, y0 + h - tw * 0.1], [x, y0 + h + tw * 2.6]]) : at2(function (X, Y) { return Math.max(Math.abs(X) - tw * 1.25, -Y - tw * 0.3, Y - (Math.abs(((X / tw * 1.2 + 0.5) % 1 + 1) % 1 - 0.5) < 0.27 ? tw * 0.75 : tw * 0.3)); }, x, y0 + h)); };
          l = [peaks(H * 0.26, H * 0.24, 3, 0.2), or2(tower(0, w * 0.2, H * 0.46, true), tower(-w * 0.42, w * 0.14, H * 0.28, false), tower(w * 0.42, w * 0.14, H * 0.28, false), tower(-w * 0.72, w * 0.12, H * 0.33, true), tower(w * 0.72, w * 0.12, H * 0.33, true), at2(box2(w * 0.72, H * 0.17, 0.1), 0, y0)), hills(H * 0.2, H * 0.035, 5, 1)];
          s = [[or2(function (x, y) { return y < y0 + H * 0.07 ? Math.max(Math.abs(x) - w * 0.09, y0 - 9 - y) : Math.hypot(x, y - y0 - H * 0.07) - w * 0.09; }, some(5, function (i) { var x = [0, -0.42, 0.42, -0.72, 0.72][i] * w; return at2(ell2([0, 0], [w * 0.035, w * 0.075]), x, y0 + H * (i ? 0.2 : 0.34)); })), 2, 4]];
        } else if (k === 7) {
          var tw = function (y) { return w * lerp(0.26, 0.16, clamp((y - H * 0.1) / (H * 0.62), 0, 1)); }, yT = H * 0.68;
          l = [or2(function (x, y) { return Math.max(Math.abs(x) - tw(y), y - yT, -y); }, at2(box2(w * 0.24, H * 0.016, 0.1), 0, yT), at2(box2(w * 0.13, H * 0.055, 0.1), 0, yT + H * 0.05), poly2([[-w * 0.2, yT + H * 0.1], [w * 0.2, yT + H * 0.1], [0, yT + H * 0.2]]), poly2([[-tw(yT), yT - w * 0.1], [tw(yT), yT - w * 0.1], [w * 0.24, yT], [-w * 0.24, yT]])), or2(some(6, function (i) { return at2(ell2([0, 0], [w * (0.16 + 0.1 * F()), H * (0.05 + 0.06 * F())]), (i - 2.5) * w * 0.24, H * 0.17); }), ridge(function () { return H * 0.16; })), null];
          l[2] = ridge(function (x) { return H * 0.13 + H * 0.022 * Math.abs(Math.sin(x / W * Math.PI * (n + 3))) * 1.6; }, 0.7);
          s = [[function (x, y) { var b = (y - H * 0.24) / (H * 0.13); return Math.max(Math.abs(x) - tw(y) + 0.05, y > yT - H * 0.05 ? 1 : (Math.abs(b - Math.round(b)) - 0.25) * H * 0.13); }, 1, 4], [some(2, function (i) { var q = i ? 1 : -1; return poly2([[q * w * 0.2, yT + H * 0.05], [q * w * 0.94, yT + H * 0.13], [q * w * 0.94, yT - H * 0.03]]); }), 0, 6]];
        } else if (k === 8) {
          var cactus = function (x, h) { var r = h * 0.12; return or2(rod2([x, -5], [x, h - r], r, r), rod2([x, h * 0.32], [x + h * 0.27, h * 0.56], r * 0.62, r * 0.62), rod2([x + h * 0.27, h * 0.56], [x + h * 0.27, h * 0.78], r * 0.62, r * 0.62), rod2([x, h * 0.22], [x - h * 0.25, h * 0.45], r * 0.6, r * 0.6), rod2([x - h * 0.25, h * 0.45], [x - h * 0.25, h * 0.6], r * 0.6, r * 0.6)); };
          l = [ridge(function (x) { x = x / w; return H * (0.3 + 0.24 * smooth(-0.95, -0.82, x) * (1 - smooth(-0.3, -0.16, x)) + 0.13 * smooth(0.3, 0.4, x) * (1 - smooth(0.8, 0.9, x))); }, 0.35), or2(cactus(w * 0.22, H * 0.66), cactus(-w * 0.55, H * 0.4), hills(H * 0.17, H * 0.03, 4, 1)), hills(H * 0.1, H * 0.03, 5, 3)];
          s = [[at2(disc2(W * 0.14), -w * 0.1, H * 0.8), 0, 4], [some(3, function (i) { return at2(fan2(5, at2(disc2(1.3), 0, 1.7)), [w * 0.22, w * 0.22 + H * 0.178, -w * 0.55][i], [H * 0.6, H * 0.5, H * 0.35][i]); }), 2, 4]];
        } else if (k === 9) {
          var frond = function (x, a, L, r) { return at2(near(or2(function (X, Y) { var c = L * 0.55, h = L * 0.45, e = (h * h - r * r) / (2 * r); return Math.hypot(Math.abs(X) + e, Y - c) - e - r; }, rod2([0, -4], [0, L * 0.4], 1.6, 1.2)), -r, -6, r, L), x, 0, -a); }, veins = function (x, a, L, r) { return at2(near(function (X, Y) { var q = Y - Math.abs(X) * 0.9; return Math.max(Math.min(Math.abs(X) - 0.6, Math.abs(q / (L * 0.11) - Math.round(q / (L * 0.11))) * L * 0.11 * 0.74 - 0.5), L * 0.16 - Y, Math.hypot(Math.abs(X) + (Math.pow(L * 0.45, 2) - r * r) / (2 * r), Y - L * 0.55) - (Math.pow(L * 0.45, 2) - r * r) / (2 * r) - r + 1.6); }, -r, 0, r, L), x, 0, -a); };
          var A = [[0, 0, 0.98, 0.16], [-0.1, -28, 0.84, 0.14], [0.1, 28, 0.84, 0.14]], B = [[-0.35, -12, 0.62, 0.15], [0.35, 12, 0.62, 0.15]], D = [[0, 6, 0.42, 0.12], [-0.55, -24, 0.42, 0.11], [0.55, 24, 0.42, 0.11], [-0.28, -8, 0.32, 0.1], [0.3, 6, 0.34, 0.1]];
          [A, B, D].forEach(function (S, j) { l.push(or2(some(S.length, function (i) { return frond(S[i][0] * w, S[i][1], S[i][2] * H, S[i][3] * W); }), ridge(function () { return H * (0.12 - 0.03 * j); }))); s.push([some(S.length, function (i) { return veins(S[i][0] * w, S[i][1], S[i][2] * H, S[i][3] * W); }), j + 1, 4]); });
        } else if (k === 10) {
          var m = n * 2 + 1, at = -w + 1, bs = []; for (i = 0; i < m; i++) bs.push([0.7 + 0.6 * F(), 0.62 + 0.3 * F()]); var sum = bs.reduce(function (q, b) { return q + b[0]; }, 0); bs = bs.map(function (b) { var q = b[0] / sum * (W - 2), o = [at, at + q, b[1] * H]; at += q; return o; });
          l = [0, 1, 2].map(function (j) { return or2(some(m, function (i) { var b = bs[i]; return i % 3 === j ? poly2([[b[0], -5], [b[1], -5], [b[1], b[2]], [b[0], b[2]]]) : disc2(-1); }), ridge(function () { return H * 0.03; })); });
          s = [0, 1, 2].map(function (j) { return [function (x, y) { for (var i = j; i < m; i += 3) { var b = bs[i], c = (b[0] + b[1]) / 2, r = (b[1] - b[0]) / 2; if (Math.abs(x - c) < r) return Math.max(Math.abs(x - c) - r + 0.8, Math.min(Math.abs(y - b[2] * 0.86) - 1, Math.abs(y - b[2] * 0.8) - 0.6, Math.abs(y - b[2] * 0.16) - 1.4, (i % 2 ? disc2(r * 0.4) : box2(r * 0.35, H * 0.1, r * 0.2))(x - c, y - b[2] * 0.52))); } return 1; }, j + 1, 4]; });
        } else {
          l = [hills(H * 0.15, H * 0.02, 6, 0), null, null]; s = [[some(5, function (i) { return at2(heart2(W * 0.035), (i - 2) * W * 0.17, H * 0.075); }), 1, 4]];
        }
        return { l: l, s: s };
      }
      // A figure, 1 high, growing away from the books (x = 0 is the wall). other: the bookend on the left. m: body, a..: flat details on both sides
      function figure(k, other) {
        var m, o = [];
        function legs(l) { return or2.apply(null, l.map(function (x) { return or2(rod2([x, 0.3], [x + 0.01, 0.04], 0.085, 0.07), at2(ell2([0, 0], [0.1, 0.06]), x + 0.035, 0.02)); })); }
        if (k === 12) {
          if (!other) { m = or2(rod2([-0.1, 0.41], [0.4, 0.42], 0.17, 0.18), at2(ell2([0, 0], [0.17, 0.21]), 0.45, 0.4), rod2([0.45, 0.46], [0.55, 0.76], 0.14, 0.1), at2(ell2([0, 0], [0.13, 0.12]), 0.56, 0.82), rod2([0.58, 0.79], [0.76, 0.95], 0.095, 0.055), legs([0.46])); o = [[at2(ell2([0, 0], [0.065, 0.15]), 0.5, 0.74, 8), 2], [or2(at2(disc2(0.04), 0.775, 0.975), at2(disc2(0.02), 0.62, 0.885)), 2], [rod2([0.4, 0.635], [0.625, 0.585], 0.026, 0.026), 4], [at2(disc2(0.032), 0.575, 0.545), 5]]; }
          else { m = or2(rod2([-0.1, 0.41], [0.34, 0.4], 0.17, 0.18), at2(ell2([0, 0], [0.19, 0.21]), 0.38, 0.38), legs([0.44]), rod2([0.5, 0.46], [0.74, 0.76], 0.055, 0.022)); o = [[at2(heart2(0.08), 0.4, 0.4), 4]]; }
        } else if (k === 13) {
          var sit = or2(at2(ell2([0, 0], [0.24, 0.3]), 0.24, 0.24), at2(ell2([0, 0], [0.21, 0.175]), 0.26, 0.68), poly2([[0.07, 0.72], [0.24, 0.82], [0.09, 0.99]]), poly2([[0.45, 0.72], [0.28, 0.82], [0.43, 0.99]]), at2(box2(0.24, 0.05, 0.05), 0.24, 0.04), at2(box2(0.13, 0.3, 0.02), 0.2, 0.4));
          if (!other) { m = or2(sit, rod2([0.4, 0.045], [0.6, 0.045], 0.06, 0.055), rod2([0.6, 0.045], [0.67, 0.2], 0.055, 0.045)); o = [[at2(ell2([0, 0], [0.13, 0.17]), 0.25, 0.22), 3], [or2(at2(ell2([0, 0], [0.038, 0.048]), 0.18, 0.7), at2(ell2([0, 0], [0.038, 0.048]), 0.34, 0.7), at2(box2(0.13, 0.024, 0.02), 0.26, 0.49)), 4], [or2(at2(ell2([0, 0], [0.012, 0.034]), 0.18, 0.7), at2(ell2([0, 0], [0.012, 0.034]), 0.34, 0.7)), 1, 1], [at2(poly2([[-0.025, 0.015], [0.025, 0.015], [0, -0.02]]), 0.26, 0.625), 0]]; }
          else { m = or2(sit, rod2([0.42, 0.08], [0.58, 0.24], 0.055, 0.055), rod2([0.58, 0.24], [0.6, 0.46], 0.055, 0.05), rod2([0.6, 0.46], [0.7, 0.58], 0.05, 0.035)); o = [[or2(rod2([0.565, 0.33], [0.62, 0.34], 0.02, 0.02), rod2([0.565, 0.42], [0.62, 0.43], 0.02, 0.02), rod2([0.16, 0.8], [0.18, 0.72], 0.016, 0.012), rod2([0.26, 0.82], [0.26, 0.73], 0.016, 0.012), rod2([0.36, 0.8], [0.34, 0.72], 0.016, 0.012)), 3], [at2(box2(0.13, 0.024, 0.02), 0.26, 0.49), 4]]; }
        } else if (k === 14) {
          if (!other) { m = or2(at2(ell2([0, 0], [0.36, 0.22]), 0.1, 0.36), rod2([0.26, 0.38], [0.46, 0.64], 0.13, 0.075), rod2([0.46, 0.64], [0.52, 0.86], 0.075, 0.06), at2(ell2([0, 0], [0.1, 0.075]), 0.54, 0.9), rod2([0.54, 0.88], [0.62, 0.94], 0.05, 0.05), legs([0.3])); o = [[or2(at2(disc2(0.05), 0.1, 0.44), at2(disc2(0.035), 0.22, 0.42), at2(disc2(0.03), 0.34, 0.52), at2(disc2(0.026), 0.42, 0.62), at2(disc2(0.02), 0.47, 0.74)), 2], [at2(disc2(0.018), 0.56, 0.925), 2]]; }
          else { m = or2(at2(ell2([0, 0], [0.34, 0.22]), 0.08, 0.36), legs([0.26]), rod2([0.24, 0.36], [0.5, 0.17], 0.15, 0.09), rod2([0.5, 0.15], [0.72, 0.035], 0.1, 0.045), rod2([0.72, 0.035], [0.9, 0.01], 0.045, 0.025)); o = [[or2(at2(disc2(0.05), 0.1, 0.44), at2(disc2(0.038), 0.23, 0.4), at2(disc2(0.032), 0.35, 0.32), at2(disc2(0.026), 0.46, 0.24), at2(disc2(0.02), 0.57, 0.16)), 2]]; }
        } else if (k === 15) {
          var wheel = function (x, r) { return at2(disc2(r), x, r + 0.02); }, hub = function (x, r) { return at2(disc2(r * 0.32), x, r + 0.02); };
          if (!other) { m = or2(at2(box2(0.4, 0.13, 0.01), 0.36, 0.12), at2(box2(0.17, 0.32, 0.01), 0.12, 0.4), at2(box2(0.23, 0.03, 0.02), 0.13, 0.75), poly2([[-0.05, 0.68], [0.29, 0.68], [0.36, 0.74], [-0.1, 0.74]]), at2(box2(0.26, 0.14, 0.05), 0.46, 0.34), poly2([[0.55, 0.45], [0.65, 0.45], [0.65, 0.58], [0.71, 0.7], [0.49, 0.7], [0.55, 0.58]]), at2(disc2(0.055), 0.42, 0.48), poly2([[0.74, 0.22], [0.92, 0], [0.74, 0]])); o = [[or2(wheel(0.16, 0.13), wheel(0.42, 0.1), wheel(0.63, 0.1)), 2], [or2(hub(0.16, 0.13), hub(0.42, 0.1), hub(0.63, 0.1)), 4, 1], [at2(box2(0.085, 0.09, 0.02), 0.14, 0.55), 3], [or2(at2(box2(0.012, 0.14, 0.01), 0.37, 0.34), at2(box2(0.012, 0.14, 0.01), 0.53, 0.34), at2(disc2(0.045), 0.66, 0.36)), 4]]; }
          else { m = or2(at2(box2(0.36, 0.13, 0.01), 0.3, 0.11), poly2([[0, 0.2], [0.58, 0.2], [0.66, 0.42], [-0.02, 0.42]]), at2(disc2(0.09), 0.12, 0.44), at2(disc2(0.11), 0.28, 0.46), at2(disc2(0.09), 0.44, 0.44), at2(disc2(0.06), 0.55, 0.42)); o = [[or2(wheel(0.14, 0.11), wheel(0.48, 0.11)), 2], [or2(hub(0.14, 0.11), hub(0.48, 0.11)), 4, 1], [poly2([[0.03, 0.36], [0.61, 0.36], [0.63, 0.4], [0.02, 0.4]]), 4]]; }
        } else {
          if (!other) { m = or2(at2(ell2([0, 0], [0.4, 0.3]), 0.08, 0.46), at2(ell2([0, 0], [0.2, 0.2]), 0.44, 0.62), rod2([0.52, 0.52], [0.72, 0.68], 0.095, 0.065), rod2([0.72, 0.68], [0.74, 0.88], 0.065, 0.045), or2(rod2([0.32, 0.4], [0.32, 0.05], 0.11, 0.11)), at2(box2(0.115, 0.03, 0.02), 0.32, 0.03)); o = [[at2(ell2([0, 0], [0.13, 0.17]), 0.32, 0.6, 12), 2], [at2(disc2(0.02), 0.52, 0.68), 0], [or2(at2(disc2(0.022), 0.25, 0.03), at2(disc2(0.022), 0.32, 0.03), at2(disc2(0.022), 0.39, 0.03)), 3], [rod2([0.45, 0.5], [0.555, 0.565], 0.024, 0.012), 3]]; }
          else { m = or2(at2(ell2([0, 0], [0.42, 0.31]), 0.04, 0.46), rod2([0.28, 0.4], [0.3, 0.05], 0.13, 0.11), at2(box2(0.115, 0.03, 0.02), 0.3, 0.03), rod2([0.42, 0.5], [0.52, 0.32], 0.026, 0.02), at2(ell2([0, 0], [0.028, 0.05]), 0.53, 0.29)); o = [[or2(at2(disc2(0.022), 0.23, 0.03), at2(disc2(0.022), 0.3, 0.03), at2(disc2(0.022), 0.37, 0.03)), 3]]; }
        }
        return { m: m, o: o };
      }
      function buildBookends(p, draft) {
        var M = new Model(), k = Math.round(p.theme), fig = k > 11, W = fig ? p.depth + 14 : p.width, H = p.hgt, T = p.panel, t = p.step, ft = p.footT, L = p.foot, cell = draft ? 1 : 0.5, both = Math.round(p.set) === 0, own = OWN[k], cs = ['cPanel', 'cBack', 'cMid', 'cFront', 'cDetail', 'cFoot'].map(function (c, i) { return tint(p[c], own[i]); });
        var P = tops(Math.round(p.top), W, H), id = [k, W, H, T, t, ft, L, p.top, p.count, draft].join(), gap = 2 * L + 8, y0 = ft + 1.6;
        cs[6] = COLORS[C.porcelain][1];
        M.L.print = {}; M.L.ends = [];
        (both ? [0, 1] : [0]).forEach(function (side) {
          var b = side ? 'b' : 'a', flip = !!side, seed = Math.round(p.seed), key = [id, side].join();
          function place(q) { // from the end's own coordinates (panel at z 0..T, books behind it) to its spot in the scene
            if (fig) { q = shift(q, [T, 0, 0], 0, 90); if (flip) q = mirror(q); return shift(q, [both ? (flip ? -1 : 1) * gap / 2 : -20, 0, 0]); }
            return shift(q, [both ? (flip ? -1 : 1) * (W / 2 + 9) : 0, 0, 0]);
          }
          function put(name, c, q) { if (q && q.length) M.add(b + '_' + name, b, c, place(q)); }
          function up(q, z0, z1, bev) { return prism(q, z0, z1, bev || 0); }
          function remember(f) { // a layer is measured once at each point of the grid that stand() uses
            var nx = Math.ceil((W + 8) / cell) + 4, x0 = -W * 0.5 - 4 - cell, y0 = ft - 0.6 - cell, seen = new Float32Array(nx * (Math.ceil((H * 1.02 + 4) / cell) + 6)).fill(NaN);
            return function (x, y) { var i = Math.round((x - x0) / cell) + Math.round((y - y0) / cell) * nx, v = seen[i]; return v === v && i >= 0 && i < seen.length ? v : (seen[i] = f(x, y)); };
          }
          function stand(f, z0, z1, o, lo) { var s = cutout(f, [-W * 0.5 - 4, lo === undefined ? ft - 0.6 : lo], [W * 0.5 + 4, H * 1.02 + 2], cell, Object.assign({ tol: 0.04, exact: true, min: 1.2 }, o)); return s.length ? upright(up(s, z0, z1, 0.3)) : null; }
          var z = -T, fronts = [z + T, z + T + t, z + T + 2 * t, z + T + 3 * t];
          put('panel', cs[0], keep('pn' + id, function () { return stand(P, -T, 0, {}, ft - 0.8); }));
          // Foot: under the books, and a little way out at the front
          var out = fig ? 0 : 3 * t + 3;
          put('foot', cs[5], keep('ft' + id + out, function () {
            var r = Math.min(12, W * 0.2), s = cutout(function (x, y) { return y > 0 ? Math.max(Math.abs(x) - W / 2, y - L - T) : box2(W / 2, Math.max(out, 0.1) + 4, Math.min(3, out))(x, y - 4 + 0 * r); }, [-W / 2 - 1, -out - 1], [W / 2 + 1, L + T + 1], 0.5, { tol: 0.04, exact: true });
            var g = cutout(at2(box2(W / 2, (L + T + out) / 2, Math.min(r, 6)), 0, (L + T - out) / 2), [-W / 2 - 1, -out - 1], [W / 2 + 1, L + T + 1], 0.5, { tol: 0.04, exact: true }); return prism(s.length > 9 ? s : g, 0, ft, Math.min(0.8, ft * 0.2));
          }));
          if (!fig) put('base', cs[5], keep('bs' + id, function () { return shift(prism([{ outer: rect(W - 1, out - 1), holes: [] }], ft - 0.3, y0 + 1.4, 0.6), [0, 0, (out - 1) / 2 - 0.4]); }));
          if (p.gussets) { var gs = []; for (var i = 0; i < p.gussets; i++) { var x = (i + 0.5 - p.gussets / 2) * (W - 12) / Math.max(1, p.gussets - 1 || 1) * (p.gussets > 1 ? 1 : 0); gs.push(shift(upright(prism([{ outer: [[0, 0], [p.gusset, 0], [0, p.gusset]], holes: [] }], -1.5, 1.5)), [0, ft - 0.3, 0], 0, 0)); var q = gs[i]; for (var j = 0; j < q.length; j += 3) { var u = q[j], d = q[j + 2]; q[j] = x + d; q[j + 2] = -T + 0.3 - u; } } put('gussets', cs[5], outward(merge(gs.map(outward)))); }
          if (!fig) {
            var S = keep(['scene', id, seed, side, p.sameScene].join(), function () {
              var q = scene(k, W, H, seed + (side && !p.sameScene ? 5 : 0), Math.round(p.count)); q.l = q.l.map(function (f) { return f && remember(f); }); return q;
            });
            var inside = p.frame ? function (x, y) { return P(x, y) + 3.6; } : function (x, y) { return P(x, y) + 0.02; };
            if (p.frame) put('frame', cs[5], keep('fr' + id, function () { return stand(cut2(P, function (x, y) { return P(x, y) + 3; }), -0.4, t * 1.4 > 3 ? 1.3 : 1.3, {}, ft - 0.6); }));
            [0, 1, 2].forEach(function (j) { // a layer also carries everything in front of it
              var fs = S.l.slice(j).filter(Boolean); if (!S.l[j] || !fs.length) return;
              put('l' + j, cs[j + 1], keep(['l', j, key, seed, p.sameScene, p.frame].join(), function () { var f = or2.apply(null, fs); return stand(function (x, y) { return Math.max(f(x, y), inside(x, y), ft - 0.5 - y); }, fronts[j] - 0.4, fronts[j + 1], { carve: 0.85 }); }));
            });
            S.s.forEach(function (d, j) {
              put('d' + j, cs[d[2]], keep(['d', j, key, seed, p.sameScene, p.frame].join(), function () { var on = d[1] ? S.l[d[1] - 1] : null, f = S.l.slice(d[1]).filter(Boolean), hide = f.length ? or2.apply(null, f) : null, zz = fronts[d[1]];
                return stand(function (x, y) { return Math.max(d[0](x, y), inside(x, y) + 0.8, on ? on(x, y) + 0.7 : -9, hide ? 0.15 - hide(x, y) : -9); }, zz - 0.4, zz + 0.8); }));
            });
            if (k === 11) { var wd = letters(String(p.words || 'AB').trim() || 'AB', H * 0.42, W * 0.74); if (wd.length) put('words', cs[4], upright(prism(moved(wd, 0, H * 0.52), -0.4, 1.1, 0.25))); }
          } else {
            var G = figure(k, side), D = p.depth, sc = (H * 0.96 - y0), draw = function (f, o, x0) { return cutout(at2(f, 0, ft - 0.3, 0, sc), [x0 || 0, ft - 0.3], [sc * 1.05, H * 1.04], cell, Object.assign({ tol: 0.04, exact: true, min: 1 }, o)); };
            var turn = function (q) { return shift(q, [0, 0, 0], 0, -90); }; // the drawing's x points away from the wall
            put('body', cs[1], keep('fg' + key + D, function () { return turn(shift(upright(prism(draw(function (x, y) { return Math.min(G.m(x, y), x + 0.004); }, { carve: 0.68, trim: function (x) { return -x; } }, -6), -D / 2, D / 2, 0.8)), [-0.3, 0, 0])); }));
            put('ground', cs[5], keep('gr' + key + D, function () { var len = sc * [0.66, 0.78, side ? 0.96 : 0.62, side ? 0.72 : 0.96, 0.6][k - 12]; return turn(prism([{ outer: [[-0.3, -W / 2], [len - 8, -W / 2], [len, -W / 2 + 8], [len, W / 2 - 8], [len - 8, W / 2], [-0.3, W / 2]], holes: [] }], 0, ft, Math.min(0.8, ft * 0.2))); }));
            G.o.forEach(function (d, j) { put('d' + j, cs[d[1]], keep(['fd', key, D, j].join(), function () { // the same on both sides
              var g = draw(function (x, y) { return Math.max(d[0](x, y), G.m(x, y) + 0.004); }), z0 = D / 2 - 0.4 + (d[2] ? 0.8 : 0), z1 = D / 2 + 0.8 + (d[2] ? 0.7 : 0); if (!g.length) return new Float32Array(0);
              return turn(merge([upright(prism(g, z0, z1, 0.2)), upright(prism(g.map(function (s) { return s; }), -z1, -z0, 0))])); })); });
          }
          M.L.ends.push(fig ? [both ? (flip ? -1 : 1) * gap / 2 : -20, flip ? -1 : 1] : [both ? (flip ? -1 : 1) * (W / 2 + 9) : 0, 0]);
          M.L.print[b] = [fig && both ? [flip ? gap / 2 + 0 : -gap / 2, 0, (flip ? 1 : -1) * (W / 2 + 4)] : [0, 0, 0]];
        });
        M.L.books = { fig: fig, W: W, H: H, T: T, L: L, ft: ft, gap: gap, both: both };
        return M;
      }
//#page
      // -----------------------------------------------------------------------
      // The page: books to hold, only for show. Tap to put them away or back.
      // -----------------------------------------------------------------------
      var shelf = { want: 1, open: 1 };
      function restock() { if (!Stage.lively()) return false; shelf.want = 1 - shelf.want; Stage.knock(shelf.want ? [260, 300, 340] : [340, 260]); return true; }
      function books(B, t, dt, rig) {
        var k = shelf.want - shelf.open, busy = Math.abs(k) > 0.002, L = rig.L.books; shelf.open = busy ? shelf.open + clamp(k, -dt * 3, dt * 1.6) : shelf.want;
        var G = showOnly(['books', JSON.stringify(L)].join(), function (G, T) {
          var tones = ['#c95f4b', '#e9b95a', '#4f7f8c', '#7d9a6a', '#8a6a9c', '#efe3cc', '#3f5672', '#d98a72'], rnd = rng(5), n = 0;
          function row(from, to, put) { var at = from; while (at < to - 5) { var th = Math.min(8 + rnd() * 13, to - at), h = L.H * (0.72 + 0.3 * rnd()), d = Math.max(L.W * 1.02, 70) * (0.9 + 0.1 * rnd()), g = new T.Group(), c = tones[n % 8]; if (to - at - th < 5) th = to - at;
            var cover = plain(T, new T.BoxGeometry(th - 0.5, h, d), c), page = plain(T, new T.BoxGeometry(th - 2.6, h - 1.6, d), '#fbf4e4'); cover.position.y = page.position.y = h / 2; page.position.z = -0.8; page.position.y += 1.6; cover.scale.z = 0.985; g.add(cover); g.add(page);
            [0.82, 0.18].forEach(function (q) { var s = plain(T, new T.BoxGeometry(th - 0.3, h * 0.03, 0.6), '#f4e2b0'); s.position.set(0, h * q, d * 0.4925); g.add(s); });
            put(g, at + th / 2, d); g.userData.i = n++; G.add(g); at += th; } }
          if (L.fig) row(L.both ? -L.gap / 2 + 0.5 : -20 - L.L, L.both ? L.gap / 2 - 0.5 : -20.5, function (g, x) { g.position.set(x, L.ft + 0.2, 0); });
          else (L.both ? [-1, 1] : [0]).forEach(function (s) { row(L.T + 0.5, L.T + L.L, function (g, z) { g.position.set(s * (L.W / 2 + 9), L.ft + 0.2, -z); g.rotation.y = -Math.PI / 2; }); });
          G.children.forEach(function (g) { g.userData.y = g.position.y; });
        });
        G.visible = shelf.open > 0.01; G.position.set(rig.off[0], 0, rig.off[2]);
        G.children.forEach(function (g) { var u = clamp(shelf.open * 1.7 - (g.userData.i % 12) * 0.06, 0, 1); g.position.y = g.userData.y + (1 - u) * L.H * 0.7; g.scale.setScalar(Math.max(0.01, Math.min(1, u * 1.6))); });
        return busy;
      }
      var BASE = { theme: 0, top: 1, set: 0, width: 100, hgt: 140, depth: 36, panel: 5, step: 3, count: 3, seed: 3, frame: 0, sameScene: 0, foot: 80, footT: 4, gussets: 0, gusset: 14, words: '', cPanel: -1, cBack: -1, cMid: -1, cFront: -1, cDetail: -1, cFoot: -1 };
      function look(label, v) { return { label: label, values: Object.assign({}, BASE, v) }; }
      function flat(p) { return p.theme < 12; }
      window.MM_GENERATOR = wordsBox(tabletopPage({
        build: buildBookends, code: 'MM-063', category: 'HOME // SHELF', title: 'Bookend Builder', fileName: 'Bookends', minFrame: 150, tilt: 10, view: [24, 14], table: 1.15, plate: true, jump: 0.3, openGroups: ['Scene'], hint: 'Tap a bookend to move the books', idle: ['swell'], confetti: ['star', 'leaf', 'spark'],
        partNames: (function () { var o = {}; ['a', 'b'].forEach(function (b, i) { var n = i ? ' (left)' : ' (right)'; [['panel', 'Panel'], ['foot', 'Foot'], ['base', 'Step'], ['gussets', 'Braces'], ['frame', 'Border'], ['l0', 'Back layer'], ['l1', 'Middle layer'], ['l2', 'Front layer'], ['words', 'Letters'], ['body', 'Figure'], ['ground', 'Ground'], ['d0', 'Detail 1'], ['d1', 'Detail 2'], ['d2', 'Detail 3'], ['d3', 'Detail 4'], ['d4', 'Detail 5'], ['d5', 'Detail 6'], ['d6', 'Detail 7']].forEach(function (q) { o[b + '_' + q[0]] = q[1] + n; }); }); return o; })(),
        parameters: [
          choice('Scene', 'theme', 'Scene', THEMES), choice('Scene', 'top', 'Top of the panel', TOPS2, 1), choice('Scene', 'set', 'How many', SETS), slider('Scene', 'count', 'How busy the scene is', '', 2, 6, 1, 3, { showIf: flat }), slider('Scene', 'seed', 'Shuffle', '', 1, 20, 1, 3, { showIf: flat }), slider('Scene', 'step', 'Depth of each layer', ' mm', 1.6, 5, 0.2, 3, { showIf: flat }),
          choice('Scene', 'frame', 'Border', ['No border', 'Border'], 0, { showIf: flat }), choice('Scene', 'sameScene', 'Second bookend', ['A new view', 'The same'], 0, { showIf: function (p) { return flat(p) && p.set === 0; } }),
          slider('Size', 'width', 'Width', ' mm', 60, 150, 1, 100, { showIf: flat }), slider('Size', 'hgt', 'Height', ' mm', 80, 200, 1, 140), slider('Size', 'depth', 'Figure thickness', ' mm', 20, 70, 1, 36, { showIf: function (p) { return !flat(p); } }), slider('Size', 'panel', 'Panel thickness', ' mm', 3, 12, 0.5, 5),
          slider('Foot', 'foot', 'Foot length (under the books)', ' mm', 40, 130, 1, 80), slider('Foot', 'footT', 'Foot thickness', ' mm', 2, 8, 0.5, 4), slider('Foot', 'gussets', 'Braces behind the panel (they take room from the books)', '', 0, 4, 1, 0), slider('Foot', 'gusset', 'Brace size', ' mm', 6, 40, 1, 14, { showIf: function (p) { return p.gussets > 0; } })
        ],
        looks: [
          look('Alpine morning', {}), look('Sausage dog', { theme: 12 }), look('City at night', { theme: 1, top: 0, count: 4 }), look('Chapel window', { theme: 3, top: 2, frame: 0 }),
          look('Window cats', { theme: 13 }), look('Sea at sunset', { theme: 2, top: 2 }), look('Little engine', { theme: 15, hgt: 120 }), look('Fir forest', { theme: 4, top: 3, count: 4 }),
          look('Gentle giant', { theme: 14 }), look('Goodnight moon', { theme: 5, top: 4 }), look('Fairy castle', { theme: 6, top: 2 }), look('Lighthouse', { theme: 7, top: 1 }),
          look('Desert days', { theme: 8, top: 2 }), look('Leafy corner', { theme: 9, top: 1 }), look('Books on books', { theme: 10, top: 0, frame: 1 }), look('Elephant push', { theme: 16 }), look('Your initials', { theme: 11, top: 5, frame: 1, words: 'AB' })
        ],
        cats: [
          { key: 'theme', label: 'Scene', items: THEMES, with: function (i) { return { set: i > 11 ? 0 : 1, foot: i > 11 ? 40 : 60 }; }, view: [16, 10] }, { key: 'top', label: 'Top of the panel', items: TOPS2, with: { set: 1, theme: 11, words: 'A' }, view: [14, 8] }, { key: 'set', label: 'How many', items: SETS },
          { key: 'frame', label: 'Border', items: ['No border', 'Border'], show: flat, with: { set: 1 } }, { key: 'sameScene', label: 'Second bookend', items: ['A new view', 'The same'], show: function (p) { return flat(p) && p.set === 0; } }
        ],
        paints: [['Panel', 'cPanel'], ['Back layer or figure', 'cBack'], ['Middle layer', 'cMid'], ['Front layer', 'cFront'], ['Details', 'cDetail'], ['Foot', 'cFoot']], own: function (p, k) { return OWN[Math.round(p.theme)][['cPanel', 'cBack', 'cMid', 'cFront', 'cDetail', 'cFoot'].indexOf(k)]; },
        react: { theme: ['pop', null, ['star']], top: ['swell'], seed: ['hop'], set: ['pop'] },
        tap: restock, tick: books,
        surprise: function () { return { set: 0, seed: 1 + Math.floor(Math.random() * 20), count: 2 + Math.floor(Math.random() * 4), sameScene: 0 }; }
      }), { key: 'words', label: 'Your initials', max: 3, placeholder: 'AB', show: function (p) { return p.theme === 11; } });
