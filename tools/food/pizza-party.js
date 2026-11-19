      // -----------------------------------------------------------------------
      // Pizza Party: a whole pizza, slices that fit back together, or a single slice, with toppings
      // Everything is a flat closed shell lying on the bed, and every layer of the pizza starts higher than the
      // one under it, so it prints with no supports and colours change cleanly by layer height.
      // -----------------------------------------------------------------------
      var PIZZA_PALETTE = foodPalette([
        ['Golden Crust', '#e3a857'], ['Tomato Sauce', '#c2372b'], ['Mozzarella', '#fde68a'], ['Pepperoni', '#a61e1e'],
        ['Mushroom', '#d9c7a7'], ['Black Olive', '#2b2d33'], ['Green Pepper', '#2f9e44'], ['Fresh Basil', '#166534']
      ]);

      function buildPizza(p) {
        var sc = new Scene(), R = p.size / 2, N = Math.round(p.slices), mode = Math.round(p.mode), rnd = foodRng(p.seed), i, k;
        var rim = p.rim, baseH = p.base, crustH = baseH + p.puff, cheeseT = p.cheese, sv = 2.2;
        var sauceTop = baseH + 0.6, cheeseTop = sauceTop + cheeseT, toppingY = cheeseTop - 0.5;
        var gap = mode === 0 ? 0 : p.gap, span = TAU / N;
        var cheeseR = R - rim - sv;
        var cheeseWob = function (a) { return 0.035 * Math.sin(a * 9 + p.seed) + 0.025 * Math.sin(a * 23 + 2 * p.seed) + 0.02 * Math.sin(a * 41); };
        // which slices to build: all of them, or one
        var list = [];
        if (mode !== 1) list.push(0); else for (i = 0; i < N; i++) list.push(i);
        var a0All = mode === 2 ? -span / 2 : 0;
        // slices sit apart by `gap` along their middle
        function sliceShift(s) { var mid = a0All + (s + 0.5) * span, d = gap / 2 / Math.sin(Math.min(span / 2, 1.2)); return mode === 1 ? [Math.cos(mid) * d, Math.sin(mid) * d] : [0, 0]; }
        var whole = mode === 0;
        list.forEach(function (s) {
          var a0 = whole ? 0 : a0All + s * span, a1 = whole ? TAU : a0 + span, sh = sliceShift(s), na = whole ? 160 : Math.max(10, Math.round(160 / N));
          var crustTop = function (r) {
            var u = (r - (R - rim)) / rim;
            if (u <= 0) return baseH;
            return baseH + p.puff * Math.pow(Math.sin(Math.min(u, 1) * Math.PI * 0.62 + 0.2), 1.4) * (u > 0.85 ? 1 - Math.pow((u - 0.85) / 0.15, 2) * 0.55 : 1);
          };
          var rings = [];
          for (k = 0; k <= 10; k++) rings.push(((R - rim) / R) * (k / 10));
          for (k = 1; k <= 12; k++) rings.push((R - rim + (rim * k) / 12) / R);
          sc.add('crust', 's' + s, polarSolid(sh[0], sh[1], function () { return R; }, a0, a1, 0, function (r) { return crustTop(r); }, rings, na), '#e3a857');
          // sauce: a thin layer that shows as a ring between the cheese and the crust
          sc.add('sauce', 's' + s, polarSolid(sh[0], sh[1], function () { return R - rim + 0.6; }, a0, a1, baseH - 0.5, function () { return sauceTop; }, foodRings(6), na), '#c2372b');
          // cheese with a melted, wavy edge and a few soft bubbles
          sc.add('cheese', 's' + s, polarSolid(sh[0], sh[1], function (a) { return cheeseR * (1 + cheeseWob(a)); }, a0, a1, sauceTop - 0.4, function (r, a, f) {
            return cheeseTop - Math.pow(f, 6) * cheeseT * 0.5 + 0.35 * Math.max(0, Math.sin(r * 0.9 + a * 5) * Math.sin(a * 7 - r * 0.6));
          }, foodRings(14, 0.6), na), '#fde68a');
        });
        // toppings: placed over the whole pie, then kept only where they sit fully on one slice
        var placed = [];
        function cutClear(x, z, rad) {
          if (mode === 0) return true;
          var a = Math.atan2(z, x), r = Math.hypot(x, z);
          var rel = ((a - a0All) % span + span) % span, edge = Math.min(rel, span - rel) * r;
          if (mode === 2) { var A = ((a + span / 2) % TAU + TAU) % TAU; if (A > span) return false; }
          return edge > rad + 1.2 && r > rad / Math.sin(Math.min(span / 2, 1.2)) + 1;
        }
        function sliceOf(x, z) { if (mode === 0) return 0; var a = Math.atan2(z, x); return Math.floor(((((a - a0All) % TAU) + TAU) % TAU) / span); }
        function spot(rad) {
          for (var t = 0; t < 60; t++) {
            var u = Math.sqrt(rnd()), aa = rnd() * TAU;
            if (mode === 2) aa = a0All + rnd() * span;
            var rr = u * (cheeseR * (1 + Math.min(0, cheeseWob(aa))) - rad - 1.5); // stays on the cheese where its wavy edge dips in
            var x = Math.cos(aa) * rr, z = Math.sin(aa) * rr;
            if (!cutClear(x, z, rad)) continue;
            if (placed.some(function (q) { return Math.hypot(q[0] - x, q[1] - z) < q[2] + rad + 0.6; })) continue;
            placed.push([x, z, rad]);
            var s = sliceOf(x, z), sh = sliceShift(s);
            return [x + sh[0], z + sh[1], 's' + s, rnd() * TAU];
          }
          return null;
        }
        var sc1 = p.size / 120, cnt = function (v) { return Math.round(v * (mode === 2 ? 1 / N : 1)); };
        var pr = 7.5 * sc1 * p.topSize;
        for (i = 0; i < cnt(p.pepperoni); i++) {
          var q = spot(pr);
          if (q) sc.add('pepperoni', q[2], polarSolid(q[0], q[1], function (a) { return pr * (1 + 0.04 * Math.sin(a * 5 + i)); }, 0, TAU, toppingY, function (r, a, f) { return toppingY + 1.9 - 0.5 * f * f - 0.35 * (1 - f) * (1 - f); }, foodRings(5, 0.5), 40), '#a61e1e');
        }
        var mr = 6.5 * sc1 * p.topSize;
        for (i = 0; i < cnt(p.mushroom); i++) {
          var q2 = spot(mr);
          if (!q2) continue;
          var cap = [], m;
          for (m = 0; m <= 14; m++) { var aa = Math.PI * (m / 14); cap.push([Math.cos(aa) * mr, 0.15 * mr + Math.sin(aa) * mr * 0.72]); }
          var shroom = cap.concat([[-mr * 0.42, 0.15 * mr], [-mr * 0.32, -mr * 0.85], [mr * 0.32, -mr * 0.85], [mr * 0.42, 0.15 * mr]]);
          sc.add('mushroom', q2[2], flatShape(shroom.slice().reverse(), q2[0], q2[1], q2[3], toppingY, 1.7), '#d9c7a7');
        }
        var or = 4 * sc1 * p.topSize;
        for (i = 0; i < cnt(p.olives); i++) {
          var q3 = spot(or);
          if (q3) sc.add('olives', q3[2], annulusSolid(q3[0], q3[1], or * 0.42, or, toppingY, toppingY + 2, 28), '#2b2d33');
        }
        var gr = 8 * sc1 * p.topSize;
        for (i = 0; i < cnt(p.pepper); i++) {
          var q4 = spot(gr * 0.6);
          if (!q4) continue;
          var arc = [], inner = [], n2 = 12, sweepA = 2.2;
          for (m = 0; m <= n2; m++) { var b = -sweepA / 2 + (sweepA * m) / n2; arc.push([Math.cos(b) * gr, Math.sin(b) * gr - 0]); inner.push([Math.cos(b) * (gr - 2.2 * sc1 * p.topSize), Math.sin(b) * (gr - 2.2 * sc1 * p.topSize)]); }
          var strip = arc.concat(inner.reverse()).map(function (v) { return [v[0] - gr * 0.8, v[1]]; });
          sc.add('pepper', q4[2], flatShape(strip, q4[0], q4[1], q4[3], toppingY, 1.6), '#2f9e44');
        }
        var br = 7 * sc1 * p.topSize;
        for (i = 0; i < cnt(p.basil); i++) {
          var q5 = spot(br * 0.75);
          if (!q5) continue;
          var leaf = [];
          for (m = 0; m < 22; m++) { var c = (m / 22) * TAU, w = Math.sin(c); leaf.push([Math.cos(c) * br, w * br * 0.55 * (0.65 + 0.35 * Math.cos(c))]); }
          sc.add('basil', q5[2], flatShape(leaf, q5[0], q5[1], q5[3], toppingY, 1.4), '#166534');
        }
        var zr = 8 * sc1 * p.topSize;
        for (i = 0; i < cnt(p.mozz); i++) {
          var q6 = spot(zr);
          if (q6) sc.add('mozzarella', q6[2], polarSolid(q6[0], q6[1], function (a) { return zr * (1 + 0.12 * Math.sin(a * 3 + i) + 0.06 * Math.sin(a * 7)); }, 0, TAU, toppingY, function (r, a, f) { return toppingY + 1.4 + 0.9 * (1 - f * f); }, foodRings(5, 0.5), 40), '#fffbeb');
        }
        return sc.entries();
      }

      var PIZZA_PARAMS = [
        { group: 'Pizza', key: 'mode', label: 'Layout', unit: '', min: 0, max: 2, step: 1, value: 0, options: ['Whole pizza', 'Slices that fit together', 'Single slice'] },
        { group: 'Pizza', key: 'size', label: 'Diameter', unit: ' mm', min: 70, max: 220, step: 1, value: 120 },
        { group: 'Pizza', key: 'slices', label: 'Slices', unit: '', min: 3, max: 12, step: 1, value: 8, slider: true },
        { group: 'Pizza', key: 'gap', label: 'Gap between slices', unit: ' mm', min: 0.4, max: 4, step: 0.1, value: 1.2, showIf: function (q) { return q.mode === 1; } },
        { group: 'Crust and cheese', key: 'base', label: 'Base thickness', unit: ' mm', min: 2, max: 6, step: 0.1, value: 3 },
        { group: 'Crust and cheese', key: 'rim', label: 'Crust width', unit: ' mm', min: 5, max: 20, step: 0.5, value: 10 },
        { group: 'Crust and cheese', key: 'puff', label: 'Crust puff', unit: ' mm', min: 1, max: 8, step: 0.1, value: 4.2 },
        { group: 'Crust and cheese', key: 'cheese', label: 'Cheese thickness', unit: ' mm', min: 0.8, max: 3, step: 0.1, value: 1.4 },
        { group: 'Toppings', key: 'pepperoni', label: 'Pepperoni', unit: '', min: 0, max: 30, step: 1, value: 12, slider: true },
        { group: 'Toppings', key: 'mushroom', label: 'Mushrooms', unit: '', min: 0, max: 20, step: 1, value: 0, slider: true },
        { group: 'Toppings', key: 'olives', label: 'Olives', unit: '', min: 0, max: 30, step: 1, value: 0, slider: true },
        { group: 'Toppings', key: 'pepper', label: 'Green pepper', unit: '', min: 0, max: 20, step: 1, value: 0, slider: true },
        { group: 'Toppings', key: 'basil', label: 'Basil leaves', unit: '', min: 0, max: 16, step: 1, value: 0, slider: true },
        { group: 'Toppings', key: 'mozz', label: 'Fresh mozzarella', unit: '', min: 0, max: 16, step: 1, value: 0, slider: true },
        { group: 'Toppings', key: 'topSize', label: 'Topping size', unit: '×', min: 0.7, max: 1.5, step: 0.05, value: 1 },
        { group: 'Toppings', key: 'seed', label: 'Shuffle toppings', unit: '', min: 1, max: 60, step: 1, value: 5, slider: true }
      ];

      window.MM_GENERATOR = {
        code: 'MM-143',
        category: 'FOOD // PIZZA',
        title: 'Pizza Party',
        fileName: 'Pizza',
        defaultColor: '#e3a857',
        palette: PIZZA_PALETTE,
        partNames: { crust: 'Crust', sauce: 'Sauce', cheese: 'Cheese', pepperoni: 'Pepperoni', mushroom: 'Mushrooms', olives: 'Olives', pepper: 'Green pepper', basil: 'Basil', mozzarella: 'Fresh mozzarella' },
        parameters: PIZZA_PARAMS,
        presets: makePresets(PIZZA_PARAMS, [
          ['Default pepperoni pizza', {}],
          ['Margherita', { pepperoni: 0, basil: 7, mozz: 7, cheese: 1.1, seed: 9 }],
          ['Veggie', { pepperoni: 0, mushroom: 8, olives: 12, pepper: 8, seed: 12 }],
          ['Supreme', { pepperoni: 10, mushroom: 6, olives: 10, pepper: 6, seed: 21 }],
          ['Party slices (fit together)', { mode: 1, slices: 6, pepperoni: 14 }],
          ['Single slice', { mode: 2, slices: 6, size: 160, pepperoni: 30, olives: 12 }],
          ['Thin crust', { base: 2.2, rim: 6, puff: 2, cheese: 1, pepperoni: 16 }],
          ['Deep dish', { base: 5, rim: 13, puff: 6, cheese: 2.6, pepperoni: 9 }]
        ]),
        build: buildPizza
      };
