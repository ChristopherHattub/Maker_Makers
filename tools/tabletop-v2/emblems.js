      // =======================================================================
      // Emblems (source: tools/tabletop-v2/emblems.js): flat signs that fit in a circle of radius 1, as 2D distance functions.
      // =======================================================================
      function or2() { var l = arguments; return function (x, y) { var d = 1e9; for (var i = 0; i < l.length; i++) d = Math.min(d, l[i](x, y)); return d; }; }
      function cut2(f, g) { return function (x, y) { return Math.max(f(x, y), -g(x, y)); }; }
      function at2(f, x0, y0, rot, k) { var c = Math.cos((rot || 0) * TAU / 360), s = Math.sin((rot || 0) * TAU / 360); k = k || 1; return function (x, y) { x = (x - x0) / k; y = (y - y0) / k; return f(c * x + s * y, c * y - s * x) * k; }; }
      function sym2(f) { return function (x, y) { return f(Math.abs(x), y); }; }
      function ring2(r, w) { return function (x, y) { return Math.abs(Math.hypot(x, y) - r) - w; }; }
      function fan2(k, f) { return function (x, y) { var w = TAU / k, a = Math.atan2(x, y), r = Math.hypot(x, y); a -= Math.round(a / w) * w; return f(r * Math.sin(a), r * Math.cos(a)); }; } // f repeated k times around the middle, pointing up
      var SIGNS = {
        Star: star2(5, 1, 0.45), Moon: cut2(disc2(0.95), at2(disc2(0.8), 0.42, 0.16)),
        Sun: or2(disc2(0.5), fan2(10, cut2(poly2([[-0.15, 0.6], [0.15, 0.6], [0, 1]]), function () { return 1; }))),
        Skull: cut2(or2(at2(ell2([0, 0], [0.8, 0.72]), 0, 0.26), at2(box2(0.44, 0.34, 0.12), 0, -0.52)), or2(sym2(at2(disc2(0.24), 0.34, 0.12)), poly2([[0, -0.06], [0.12, -0.32], [-0.12, -0.32]]), sym2(at2(box2(0.045, 0.16, 0.02), 0.16, -0.74)))),
        Swords: (function () {
          var s = at2(or2(poly2([[-0.1, -0.4], [0.1, -0.4], [0.1, 0.86], [0, 1.08], [-0.1, 0.86]]), at2(box2(0.3, 0.07, 0.05), 0, -0.44), at2(box2(0.06, 0.2, 0.05), 0, -0.64), at2(disc2(0.11), 0, -0.88)), 0, 0, 45);
          return or2(s, function (x, y) { return s(-x, y); });
        })(),
        Shield: (function () { var f = poly2([[-0.78, 0.86], [0, 1], [0.78, 0.86], [0.76, 0.1], [0.5, -0.5], [0, -1], [-0.5, -0.5], [-0.76, 0.1]]); return or2(function (x, y) { return Math.max(f(x, y), -f(x, y) - 0.14); }, function (x, y) { return Math.max(Math.min(Math.abs(x), Math.abs(y - 0.22)) - 0.11, f(x, y)); }); })(),
        Crown: or2(poly2([[-0.8, -0.55], [0.8, -0.55], [0.95, 0.45], [0.45, 0], [0, 0.72], [-0.45, 0], [-0.95, 0.45]]), at2(disc2(0.14), 0, 0.82), sym2(at2(disc2(0.12), 0.92, 0.55)), at2(box2(0.8, 0.1, 0.04), 0, -0.78)),
        Flame: cut2(function (x, y) { return Math.min(poly2([[0.05, 1], [0.34, 0.5], [0.42, 0.62], [0.66, 0.1], [0.68, -0.32], [0.42, -0.8], [0, -0.96], [-0.42, -0.8], [-0.68, -0.32], [-0.6, 0.14], [-0.36, 0.5], [-0.26, 0.24], [-0.08, 0.6]])(x, y) - 0.02, 1); }, poly2([[0.02, 0.1], [0.26, -0.3], [0.2, -0.6], [0, -0.7], [-0.2, -0.6], [-0.26, -0.34], [-0.1, -0.2]])),
        Heart: at2(heart2(0.92), 0, 0.02),
        Dragon: cut2(poly2([[-0.95, -0.95], [-0.6, -0.2], [-0.74, 0.16], [-0.98, 0.3], [-0.6, 0.42], [-0.8, 0.74], [-0.36, 0.66], [-0.34, 0.98], [0.04, 0.64], [0.36, 0.5], [0.6, 0.28], [0.95, 0.1], [0.98, -0.14], [0.84, -0.24], [0.5, -0.2], [0.72, -0.4], [0.62, -0.52], [0.24, -0.4], [0.02, -0.52], [0.06, -0.72], [0.28, -0.95]]), or2(poly2([[0.06, 0.24], [0.4, 0.2], [0.2, 0.06]]), at2(disc2(0.05), 0.78, 0.04))),
        D20: (function () { var h = poly2(ngon(6, 1, Math.PI / 6)), t = poly2(ngon(3, 0.62, Math.PI / 2)), l = [ring(h, 0.1), ring(t, 0.09)]; function ring(f, w) { return function (x, y) { return Math.max(f(x, y), -f(x, y) - w); }; } for (var i = 0; i < 3; i++) { var a = Math.PI / 2 + i * TAU / 3, c = [0.6 * Math.cos(a), 0.6 * Math.sin(a)]; [-1, 0, 1].forEach(function (q) { var b = a + q * TAU / 6; l.push(rod2(c, [0.94 * Math.cos(b), 0.94 * Math.sin(b)], 0.045)); }); } return or2.apply(null, l); })(),
        Eye: or2(cut2(function (x, y) { return Math.max(Math.hypot(x, y + 0.62) - 1.18, Math.hypot(x, y - 0.62) - 1.18); }, disc2(0.4)), disc2(0.24)),
        Paw: or2(at2(ell2([0, 0], [0.5, 0.42]), 0, -0.38), sym2(at2(ell2([0, 0], [0.19, 0.27]), 0.26, 0.5)), sym2(at2(ell2([0, 0], [0.17, 0.24]), 0.68, 0.12, -20))),
        Leaf: cut2(or2(function (x, y) { return Math.max(Math.hypot(x - 0.55, y - 0.1) - 1.05, Math.hypot(x + 0.55, y - 0.1) - 1.05); }, rod2([0, -0.7], [0.05, -1], 0.07)), or2(rod2([0, -0.8], [0, 0.6], 0.045), sym2(rod2([0, -0.3], [0.32, 0.02], 0.04)), sym2(rod2([0, 0.1], [0.24, 0.36], 0.035)))),
        Bolt: poly2([[0.24, 1], [-0.62, -0.12], [-0.08, -0.12], [-0.3, -1], [0.62, 0.22], [0.08, 0.22]]),
        Spade: or2(at2(function (x, y) { return heart2(0.78)(x, -y); }, 0, 0.14), poly2([[0, -0.2], [0.34, -0.95], [-0.34, -0.95]])),
        Diamond: poly2([[0, 1], [0.7, 0], [0, -1], [-0.7, 0]]),
        Club: or2(at2(disc2(0.4), 0, 0.46), sym2(at2(disc2(0.4), 0.46, -0.14)), disc2(0.24), poly2([[0, 0.1], [0.32, -0.95], [-0.32, -0.95]]))
      };
      var SIGN_NAMES = Object.keys(SIGNS);
      function sign(i, r) { var f = SIGNS[SIGN_NAMES[i]]; return function (x, y) { return f(x / r, y / r) * r; }; }
      // A sampled copy of a slow outline: looks up a grid instead of measuring every edge each time.
      function sampled(f, w, h, c) {
        var nx = Math.ceil(2 * w / c) + 1, ny = Math.ceil(2 * h / c) + 1, v = new Float32Array(nx * ny), i, j;
        for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) v[j * nx + i] = f(i * c - w, j * c - h);
        return function (x, y) {
          var a = (x + w) / c, b = (y + h) / c;
          if (a < 0 || b < 0 || a >= nx - 1 || b >= ny - 1) return c + Math.max(-a, a - nx + 1, -b, b - ny + 1, 0) * c + 0.5;
          var i = Math.floor(a), j = Math.floor(b), p = j * nx + i; a -= i; b -= j;
          return (v[p] * (1 - a) + v[p + 1] * a) * (1 - b) + (v[p + nx] * (1 - a) + v[p + nx + 1] * a) * b;
        };
      }
      // Overlapping round scales of width a, tips pointing down: 0 at the edge of the scale above, 1 at the tip.
      function scales2(x, y, a) {
        var h = a * 0.5, j0 = Math.floor(y / h) + 3, w = a * 0.56, j, i, cx, cy;
        for (j = j0; j > j0 - 6; j--) { // the upper rows lie on top
          cy = j * h; cx = (Math.round(x / a - (j & 1) * 0.5) + (j & 1) * 0.5) * a;
          if (y <= cy && Math.hypot(x - cx, y - cy) < w) return clamp((cy - y) / w * 0.75 + 0.25 * (1 - Math.abs(x - cx) / w), 0, 1);
        }
        return 0;
      }
