      // -----------------------------------------------------------------------
      // Burger Stacker: a burger built up layer by layer, from the bottom bun to a sesame top bun
      // -----------------------------------------------------------------------
      var BURGER_PALETTE = foodPalette([
        ['Toasted Bun', '#dd9a4e'], ['Beef Patty', '#6b3a22'], ['Cheddar', '#f7b733'], ['Lettuce', '#6cc04a'],
        ['Tomato', '#e0402f'], ['Onion', '#efe3f5'], ['Pickle', '#7a9a3a'], ['Sesame', '#fbefc9']
      ]);

      function buildBurger(p, api) {
        var sc = new Scene(), D = p.size, R = D / 2, sz = D / 80, rnd = foodRng(p.seed), i;
        var S = new Sculpt(clamp((D / 66) * Math.max(1, D / 100) * (1 + 0.06 * (Math.round(p.patties) - 1)), 0.85, 2.4)).useEdits(api), y = 0, bun = '#dd9a4e';
        function wob(seed, amp, f1, f2) { return function (a) { return amp * (Math.sin(a * f1 + seed) * 0.6 + Math.sin(a * f2 + seed * 2.3) * 0.4); }; }
        // bottom bun: a puck with a soft edge, cut flat on the bed
        var hb = 12 * sz * p.bunH;
        S.piece('bottomBun');
        S.puck('bun', [0, -1, 0], R, R, hb + 1, 4.5 * sz, bun, 0.6);
        y = hb;
        // patties: thick, a little wider than the bun, with a craggy edge and a seared top
        var np = Math.round(p.patties), ph = 9 * sz * p.pattyH;
        for (i = 0; i < np; i++) {
          S.piece('patty' + i);
          S.puck('patty', [0, y - 0.6, 0], R * 1.04 * p.pattyW, R * 1.04 * p.pattyW, ph + 0.6, 3 * sz, '#6b3a22', 0.5, wob(i * 3 + p.seed, 0.025, 7, 13));
          S.relief([-R * 1.2, y, -R * 1.2], [R * 1.2, y + ph + 1, R * 1.2], function (x, yy, z) { return -0.45 * grainBump(x, yy * 0.4, z, 3.2); });
          y += ph;
          if (p.cheese > 0 && (i === np - 1 || p.cheese > 1.5)) { // a square slice whose corners melt down over the patty
            var ct = 1.8 * sz, half = R * (i === np - 1 ? 0.92 : 0.76), base = y - 0.3, dr = 7 * sz * p.melt * (i === np - 1 ? 1 : 0.5);
            S.piece('cheese' + i, 'patty' + i);
            S.sdf('cheese', [-R * 1.4, base - dr - 2, -R * 1.4], [R * 1.4, base + ct + 1, R * 1.4], function (x, yy, z) {
              var c = Math.cos(0.4), s = Math.sin(0.4), u = x * c - z * s, v = x * s + z * c;
              var over = Math.max(0, Math.hypot(x, z) - R * 1.0), sag = dr * smooth(over / (R * 0.25));
              var qx = Math.abs(u) - half + 1, qz = Math.abs(v) - half + 1, qy = Math.abs(yy - (base + ct / 2 - sag)) - ct / 2;
              return Math.max(Math.min(Math.max(qx, qz), 0) + Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) - 1, qy);
            }, '#f7b733', 0.4);
            y += i === np - 1 ? ct * 0.7 : 0;
          }
        }
        var yFill = y; // top of the last patty or cheese: slices above reach down to it, so nothing bridges over the rings and pickles
        // onion rings
        if (p.onion > 0) {
          S.piece('onion');
          for (i = 0; i < 3; i++) { var oa = i * 2.1 + p.seed, orr = R * (0.3 + 0.08 * (i % 2)); S.torus('onion', [Math.cos(oa) * (R * 0.98 - orr), y + 0.5, Math.sin(oa) * (R * 0.98 - orr)], orr, 1.4 * sz, 1.3 * sz, '#efe3f5', 0.3); }
          y += 0.5 * sz;
        }
        // pickles
        var npk = Math.round(p.pickles);
        if (npk > 0) {
          S.piece('pickles');
          for (i = 0; i < npk; i++) { var pa = (i / npk) * TAU + rnd() * 0.5 + 0.9, pr2 = R * 0.8; S.puck('pickle', [Math.cos(pa) * pr2, y - 0.5, Math.sin(pa) * pr2], R * 0.24, R * 0.24, 2.2 * sz + 0.5, 0.8, '#7a9a3a', 0.3); }
          y += 0.6 * sz;
        }
        // tomato slices
        var nt = Math.round(p.tomato);
        for (i = 0; i < nt; i++) {
          S.piece('tomato' + i);
          var ta = i * 2.5 + 0.7, tr = nt === 1 ? 0 : R * 0.3;
          S.puck('tomato', [Math.cos(ta) * tr * 0.5, yFill - 0.5, Math.sin(ta) * tr * 0.5], R * 0.9, R * 0.9, y - yFill + 3.6 * sz + 0.5, 1.2 * sz, '#e0402f', 0.4);
        }
        if (nt) y += 3.4 * sz;
        // lettuce: a thin ruffled layer that waves past the bun
        if (p.lettuce > 0) {
          var lt = 2.2 * sz, lr = R * (1.02 + 0.08 * p.lettuce), ruff = 2.4 * sz * p.lettuce, ly = y + 0.4;
          S.piece('lettuce');
          S.sdf('lettuce', [-lr - 4, ly - ruff - 3, -lr - 4], [lr + 4, ly + ruff + lt + 3, lr + 4], function (x, yy, z) {
            var a = Math.atan2(z, x), r = Math.hypot(x, z), e = lr * (1 + 0.05 * Math.sin(a * 11 + p.seed) + 0.03 * Math.sin(a * 23));
            var wave = ruff * Math.sin(a * 13 + 1) * smooth((r - R * 0.6) / (R * 0.4));
            return Math.max(r - e, Math.abs(yy - ly - wave) - lt / 2);
          }, '#6cc04a', 0.5);
          y = ly - ruff * 0.6;
        }
        // top bun: a dome with an even crown, flat where it sits on the stack
        var th = 26 * sz * p.bunH * p.dome;
        S.piece('topBun');
        S.sdf('topbun', [-R - 2, y - 2, -R - 2], [R + 2, y + th + 2, R + 2], function (x, yy, z) {
          var r = Math.hypot(x, z), v = yy - y;
          var dome = ellDist(r, Math.max(v - 4 * sz, 0), R * 1.01, th - 4 * sz), side = Math.max(r - (R * 1.01 - Math.max(0, R * 0.13 - v)), -v - 1); // 45 degree heel over narrower fillings
          return v < 4 * sz ? Math.max(side, -v - 1) : dome;
        }, bun, 1.5);
        var topY = y + th;
        S.run();
        S.addTo(sc);
        // sesame seeds on the crown
        if (p.sesame > 0) {
          var hits = foodScatter(S, { n: Math.round(p.sesame), seed: p.seed * 5 + 1, lo: [-R * 0.85, -R * 0.85], hi: [R * 0.85, R * 0.85], top: topY + 30, minUp: 0.6, gap: 3.2 * sz, keep: function (q) { return q[1] > y + th * 0.45; } });
          hits.forEach(function (h) { sc.add('sesame', 'b', foodCapsule(h, 2.4 * sz, 1.15 * sz, h.r * TAU, 0.45), '#fbefc9'); });
        }
        return finishSculpt(sc, 1, S);
      }

      var BURGER_PARAMS = [
        { group: 'Bun', key: 'size', label: 'Bun diameter', unit: ' mm', min: 50, max: 130, step: 1, value: 80 },
        { group: 'Bun', key: 'bunH', label: 'Bun thickness', unit: '×', min: 0.6, max: 1.5, step: 0.05, value: 1 },
        { group: 'Bun', key: 'dome', label: 'Top bun dome', unit: '×', min: 0.6, max: 1.4, step: 0.05, value: 1 },
        { group: 'Bun', key: 'sesame', label: 'Sesame seeds', unit: '', min: 0, max: 80, step: 1, value: 34 },
        { group: 'Fillings', key: 'patties', label: 'Patties', unit: '', min: 1, max: 3, step: 1, value: 1, slider: true },
        { group: 'Fillings', key: 'pattyH', label: 'Patty thickness', unit: '×', min: 0.6, max: 1.6, step: 0.05, value: 1 },
        { group: 'Fillings', key: 'pattyW', label: 'Patty width', unit: '×', min: 0.85, max: 1.15, step: 0.01, value: 1 },
        { group: 'Fillings', key: 'cheese', label: 'Cheese', unit: '', min: 0, max: 2, step: 1, value: 1, options: ['None', 'On the top patty', 'On every patty'] },
        { group: 'Fillings', key: 'melt', label: 'Cheese melt', unit: '×', min: 0, max: 1.5, step: 0.05, value: 1 },
        { group: 'Fillings', key: 'tomato', label: 'Tomato slices', unit: '', min: 0, max: 2, step: 1, value: 1, slider: true },
        { group: 'Fillings', key: 'lettuce', label: 'Lettuce ruffle (0 = none)', unit: '×', min: 0, max: 1.5, step: 0.05, value: 1 },
        { group: 'Fillings', key: 'onion', label: 'Onion rings', unit: '', min: 0, max: 1, step: 1, value: 0, options: ['Off', 'On'] },
        { group: 'Fillings', key: 'pickles', label: 'Pickles', unit: '', min: 0, max: 6, step: 1, value: 0, slider: true },
        { group: 'Fillings', key: 'seed', label: 'Shuffle', unit: '', min: 1, max: 40, step: 1, value: 3, slider: true }
      ];

      window.MM_GENERATOR = {
        code: 'MM-145',
        category: 'FOOD // BURGERS',
        title: 'Burger Stacker',
        fileName: 'Burger',
        defaultColor: '#dd9a4e',
        palette: BURGER_PALETTE,
        partNames: { bun: 'Bottom bun', topbun: 'Top bun', patty: 'Patty', cheese: 'Cheese', lettuce: 'Lettuce', tomato: 'Tomato', onion: 'Onion', pickle: 'Pickles', sesame: 'Sesame seeds' },
        parameters: BURGER_PARAMS,
        presets: makePresets(BURGER_PARAMS, [
          ['Default cheeseburger', {}],
          ['Double double', { patties: 2, cheese: 2, tomato: 0, onion: 1 }],
          ['Triple stack', { patties: 3, cheese: 2, melt: 0.5, pattyH: 0.8, lettuce: 0.8, tomato: 0, sesame: 40 }],
          ['Deluxe', { tomato: 2, pickles: 4, onion: 1, lettuce: 1.2 }],
          ['Slider', { size: 55, dome: 1.1, sesame: 14 }],
          ['Plain hamburger', { cheese: 0, tomato: 0, lettuce: 0, sesame: 0 }]
        ]),
        sculpt: sculptModule([
          { id: 'topBun', label: 'Top bun', section: 'Burger' }, { id: 'lettuce', label: 'Lettuce', section: 'Burger' }, { id: 'tomato0', label: 'Tomato', section: 'Burger' }, { id: 'tomato1', label: 'Second tomato', section: 'Burger' },
          { id: 'pickles', label: 'Pickles', section: 'Burger' }, { id: 'onion', label: 'Onion', section: 'Burger' },
          { id: 'patty0', label: 'Patty', section: 'Burger' }, { id: 'patty1', label: 'Second patty', section: 'Burger' }, { id: 'patty2', label: 'Third patty', section: 'Burger' },
          { id: 'cheese0', label: 'Cheese', section: 'Burger' }, { id: 'cheese1', label: 'Second cheese', section: 'Burger' }, { id: 'cheese2', label: 'Third cheese', section: 'Burger' }, { id: 'bottomBun', label: 'Bottom bun', section: 'Burger' }
        ]),
        build: buildBurger
      };
