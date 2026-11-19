      // -----------------------------------------------------------------------
      // Donut Shop: ring, filled, cruller or long john donuts with glaze, drips, sprinkles and drizzle
      // -----------------------------------------------------------------------
      var DONUT_PALETTE = foodPalette([
        ['Golden Dough', '#e9b36a'], ['Strawberry Glaze', '#f9a8d4'], ['Chocolate Glaze', '#7c4a2d'], ['Vanilla Icing', '#fdf6e3'],
        ['Sky Sprinkle', '#7dd3fc'], ['Lemon Sprinkle', '#fde047'], ['Mint Sprinkle', '#86efac'], ['Cherry Jam', '#e11d48']
      ]);

      function buildDonut(p, api) {
        var sc = new Scene(), shape = Math.round(p.shape), D = p.size, sz = D / 75;
        var S = new Sculpt(clamp(D / 72, 0.8, 1.4)).useEdits(api);
        var rnd = foodRng(p.seed), dough = '#e9b36a', glazeCol = ['#f9a8d4', '#7c4a2d', '#fdf6e3', '#b7793b'][Math.round(p.glazeColor)] || '#f9a8d4';
        var Rout = D / 2, cy, top, base, glazeLine, i;
        // drip pattern: n drips around the donut, each with its own width and length
        var drips = [];
        for (i = 0; i < Math.round(p.drips); i++) drips.push({ a: (i + 0.25 + rnd() * 0.5) / Math.max(1, Math.round(p.drips)) * TAU, w: 0.16 + rnd() * 0.16, l: 0.45 + rnd() * 0.55 });
        function dripAt(th) {
          var best = 0;
          drips.forEach(function (d) {
            var da = Math.atan2(Math.sin(th - d.a), Math.cos(th - d.a)) / d.w;
            if (Math.abs(da) < 1) best = Math.max(best, d.l * Math.pow(Math.cos(da * Math.PI / 2), 0.7));
          });
          return best;
        }
        S.piece('donut');
        if (shape === 0 || shape === 2) { // ring and French cruller
          var hole = Rout * p.hole, R = (Rout + hole) / 2, r = (Rout - hole) / 2, ry = r * p.puff;
          cy = ry * 0.78;
          top = cy + ry;
          var flute = shape === 2 ? 0.16 : 0;
          base = function (x, y, z) {
            var q = Math.hypot(x, z) - R, v = y - cy, rr = r, rv = ry;
            if (flute) { var k = 1 + flute * Math.cos(10 * Math.atan2(v / ry, q / r) + 3 * Math.atan2(z, x)); rr *= k; rv *= k; }
            return ellDist(q, v, rr, rv);
          };
          S.sdf('dough', [-Rout - 3, 0, -Rout - 3], [Rout + 3, top + 3, Rout + 3], base, dough, 2);
          glazeLine = function (x, z) { var th = Math.atan2(z, x); return cy + ry * (0.62 - 0.8 * p.cover) - dripAt(th) * p.dripLen * sz; };
        } else if (shape === 1) { // filled: a puffy round bun
          var H = Rout * 0.8 * p.puff;
          cy = H * 0.3;
          top = cy + H * 0.56;
          base = function (x, y, z) { return ellDist(Math.hypot(x, z), y - cy, Rout, H * 0.56); };
          S.sdf('dough', [-Rout - 3, 0, -Rout - 3], [Rout + 3, top + 3, Rout + 3], base, dough, 2);
          glazeLine = function (x, z) { return cy + H * 0.56 * (0.7 - 0.85 * p.cover) - dripAt(Math.atan2(z, x)) * p.dripLen * sz; };
          if (p.jam > 0) { // jam squeezing out of the side
            var ja = deg(25), jr = Rout * 0.16 * p.jam;
            S.ell('jam', [Math.cos(ja) * Rout * 0.97, cy + H * 0.12, Math.sin(ja) * Rout * 0.97], [jr * 1.2, jr * 0.9, jr * 1.1], '#e11d48', 1.2);
          }
        } else { // long john: a rounded bar
          var L = D * 1.05, W = D * 0.3, Hh = W * 0.8 * p.puff;
          cy = Hh * 0.36;
          top = cy + Hh / 2;
          base = function (x, y, z) {
            var qx = Math.abs(x) - (L - W) / 2, qz = Math.abs(z), qy = y - cy;
            var u = Math.max(qx, 0), rr = Math.hypot(u, qz);
            return ellDist(rr, qy, W / 2, Hh / 2);
          };
          S.sdf('dough', [-L / 2 - 3, 0, -W / 2 - 3], [L / 2 + 3, top + 3, W / 2 + 3], base, dough, 2);
          glazeLine = function (x, z) { var th = Math.atan2(z, x * 0.3); return cy + Hh / 2 * (0.62 - 0.8 * p.cover) - dripAt(th) * p.dripLen * sz * 0.6; };
        }
        var gt = p.glazeT;
        if (p.cover > 0) {
          S.piece('glaze', 'donut');
          S.sdf('glaze', [-D, 0, -D], [D, top + gt + 3, D], function (x, y, z) {
            return Math.max(base(x, y, z) - gt, glazeLine(x, z) - y);
          }, glazeCol, 0.5);
        }
        if (p.bite > 0) {
          var ba = deg(-35), br = 13 * sz * p.bite, bx = Math.cos(ba) * (Rout + br * 0.25), bz = Math.sin(ba) * (Rout + br * 0.25);
          if (shape === 3) { bx = D * 0.525 + br * 0.2; bz = 0; }
          foodBite(S, [bx, top * 0.5, bz], [-bx, 0, -bz], br, 3);
        }
        S.run();
        S.addTo(sc);
        // sprinkles on the glaze, in up to three colours
        var style = Math.round(p.sprinkles), cols = ['#7dd3fc', '#fde047', '#86efac'];
        if (p.cover > 0 && style > 0 && p.count > 0) {
          var hits = foodScatter(S, {
            n: Math.round(p.count), seed: p.seed * 7 + 3, lo: [-D * 0.55, -D * 0.55], hi: [D * 0.55, D * 0.55], minUp: 0.55, gap: 2.2 * p.sprSize,
            keep: function (q) { return q[1] > glazeLine(q[0], q[2]) + 1.5; }
          });
          hits.forEach(function (h, k) {
            var name = 'sprinkles' + (k % 3 + 1), s = p.sprSize, kind = style === 3 ? (k % 2 ? 2 : 1) : style;
            var tris = kind === 1 ? foodCapsule(h, 3.4 * s, 0.75 * s, h.r * TAU, 0.85) : foodDot(h, 0.95 * s, 60, 0.9);
            sc.add(name, 'b', tris, cols[k % 3]);
          });
        }
        // drizzle: zigzag lines across the top
        var nd = Math.round(p.drizzle);
        if (nd > 0) {
          var bar = shape === 3, dz = bar ? D * 0.48 : Rout * 0.95, dw = bar ? D * 0.17 : dz;
          for (i = 0; i < nd; i++) {
            var pts = [], z0 = lerp(-dz, dz, (i + 0.5) / nd), j;
            for (j = 0; j <= 24; j++) {
              var a1 = lerp(-dw * 1.05, dw * 1.05, j / 24), a2 = z0 + Math.sin(j * 1.3 + i) * dw * 0.08, x = bar ? a2 : a1, z = bar ? a1 : a2, h = S.hit([x, top + 20, z], [0, -1, 0]);
              if (!h || !isFinite(h.p[1]) || h.p[1] < Math.max(cy, top * 0.55) || h.n[1] < 0.55) { if (pts.length > 2) sc.add('drizzle', 'b', sweep(pts, { seg: 8, per: 2, floor: 0 }), '#fdf6e3'); pts = []; continue; }
              pts.push([h.p[0], h.p[1] + 0.1, h.p[2], 0.85 * p.sprSize]);
            }
            if (pts.length > 2) sc.add('drizzle', 'b', sweep(pts, { seg: 8, per: 2, floor: 0 }), '#fdf6e3');
          }
        }
        return finishSculpt(sc, 1, S);
      }

      var DONUT_PARAMS = [
        { group: 'Donut', key: 'shape', label: 'Donut', unit: '', min: 0, max: 3, step: 1, value: 0, options: ['Ring', 'Filled', 'French cruller', 'Long john'] },
        { group: 'Donut', key: 'size', label: 'Size', unit: ' mm', min: 45, max: 120, step: 1, value: 75 },
        { group: 'Donut', key: 'hole', label: 'Hole size', unit: '×', min: 0.18, max: 0.5, step: 0.01, value: 0.32, showIf: function (q) { return q.shape === 0 || q.shape === 2; } },
        { group: 'Donut', key: 'puff', label: 'Puffiness', unit: '×', min: 0.6, max: 1.15, step: 0.01, value: 0.85 },
        { group: 'Donut', key: 'jam', label: 'Jam squeezing out', unit: '×', min: 0, max: 1.5, step: 0.05, value: 1, showIf: function (q) { return q.shape === 1; } },
        { group: 'Donut', key: 'bite', label: 'Bite taken', unit: '×', min: 0, max: 1.4, step: 0.05, value: 0 },
        { group: 'Glaze', key: 'glazeColor', label: 'Glaze', unit: '', min: 0, max: 3, step: 1, value: 0, options: ['Strawberry', 'Chocolate', 'Vanilla', 'Maple'] },
        { group: 'Glaze', key: 'cover', label: 'Glaze coverage (0 = plain)', unit: '×', min: 0, max: 1, step: 0.02, value: 0.5 },
        { group: 'Glaze', key: 'glazeT', label: 'Glaze thickness', unit: ' mm', min: 0.8, max: 2.4, step: 0.1, value: 1.4 },
        { group: 'Glaze', key: 'drips', label: 'Drips', unit: '', min: 0, max: 16, step: 1, value: 9, slider: true },
        { group: 'Glaze', key: 'dripLen', label: 'Drip length', unit: ' mm', min: 0, max: 12, step: 0.5, value: 7 },
        { group: 'Toppings', key: 'sprinkles', label: 'Sprinkles', unit: '', min: 0, max: 3, step: 1, value: 1, options: ['None', 'Jimmies', 'Nonpareils', 'Mixed'] },
        { group: 'Toppings', key: 'count', label: 'Sprinkle count', unit: '', min: 0, max: 220, step: 5, value: 90 },
        { group: 'Toppings', key: 'sprSize', label: 'Sprinkle size', unit: '×', min: 0.8, max: 1.6, step: 0.05, value: 1 },
        { group: 'Toppings', key: 'drizzle', label: 'Drizzle lines', unit: '', min: 0, max: 8, step: 1, value: 0, slider: true },
        { group: 'Toppings', key: 'seed', label: 'Shuffle (sprinkles and drips)', unit: '', min: 1, max: 40, step: 1, value: 3, slider: true }
      ];

      window.MM_GENERATOR = {
        code: 'MM-142',
        category: 'FOOD // DONUTS',
        title: 'Donut Shop',
        fileName: 'Donut',
        defaultColor: '#e9b36a',
        palette: DONUT_PALETTE,
        partNames: { dough: 'Dough', glaze: 'Glaze', jam: 'Jam', sprinkles1: 'Blue sprinkles', sprinkles2: 'Yellow sprinkles', sprinkles3: 'Green sprinkles', drizzle: 'Drizzle' },
        parameters: DONUT_PARAMS,
        presets: makePresets(DONUT_PARAMS, [
          ['Default strawberry sprinkle', {}],
          ['Chocolate drizzle', { glazeColor: 1, cover: 0.55, sprinkles: 0, drizzle: 5, drips: 6 }],
          ['Plain cake donut', { cover: 0, sprinkles: 0, puff: 0.78 }],
          ['Vanilla rainbow', { glazeColor: 2, sprinkles: 3, count: 140 }],
          ['Jelly filled', { shape: 1, glazeColor: 2, cover: 0.35, drips: 0, sprinkles: 0, jam: 1.1 }],
          ['French cruller', { shape: 2, glazeColor: 3, cover: 0.6, drips: 0, sprinkles: 0, hole: 0.34 }],
          ['Maple long john', { shape: 3, glazeColor: 3, cover: 0.55, drips: 0, sprinkles: 0 }],
          ['Bitten', { bite: 1, glazeColor: 1, sprinkles: 2, count: 120 }]
        ]),
        sculpt: sculptModule([{ id: 'donut', label: 'Donut', section: 'Donut' }, { id: 'glaze', label: 'Glaze', section: 'Donut' }]),
        build: buildDonut
      };
