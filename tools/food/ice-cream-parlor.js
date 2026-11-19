      // -----------------------------------------------------------------------
      // Ice Cream Parlor: a waffle, sugar or cake cone, or a cup, with up to four scoops and toppings
      // -----------------------------------------------------------------------
      var ICE_PALETTE = foodPalette([
        ['Waffle Cone', '#d9a35e'], ['Strawberry', '#f9a8c4'], ['Mint Chip', '#a7e8c9'], ['Chocolate', '#7b4a2e'],
        ['Vanilla Bean', '#fbf1d9'], ['Blueberry', '#b4b8f5'], ['Cherry Red', '#c8102e'], ['Fudge Sauce', '#4a2412']
      ]);
      var SCOOP_COLORS = ['#f9a8c4', '#a7e8c9', '#7b4a2e', '#fbf1d9'];

      function buildIceCream(p, api) {
        var sc = new Scene(), holder = Math.round(p.holder), sz = p.size, i, cone = '#d9a35e';
        var S = new Sculpt(clamp(sz * 0.95 * (1 + 0.15 * (Math.round(p.scoops) - 1)) * (Math.round(p.holder) === 3 ? 1.15 : 1), 0.75, 2.6)).useEdits(api), rnd = foodRng(p.seed);
        var Rt = 20 * sz * p.width, Hc = 58 * sz * p.coneH, topY, rimR;
        S.piece('cone');
        if (holder === 0) { // waffle cone: a point on a small round stand
          var foot = p.stand > 0 ? 3 * sz : 0, r0 = 2.2 * sz;
          if (foot) S.puck('stand', [0, -1, 0], 13 * sz, 13 * sz, foot + 1, 1.2, '#fbf1d9', 0.8);
          var body = S.revolve('cone', [0, foot - 1.5, 0], [0, 1, 0], Hc, function (t) { return lerp(r0, Rt, t); }, cone, 1, Rt + 2);
          var pitch = 7 * sz, n = Math.round(14 * p.width);
          S.relief([-Rt - 2, foot + 2, -Rt - 2], [Rt + 2, foot + Hc - 4, Rt + 2], function (x, y, z) {
            var th = Math.atan2(z, x) / TAU * n, u = th + y / pitch, v = th - y / pitch, fu = Math.abs(u - Math.round(u)), fv = Math.abs(v - Math.round(v));
            return 1.1 * sz * Math.max(smooth(1 - fu / 0.12), smooth(1 - fv / 0.12));
          });
          topY = foot - 1.5 + Hc;
          rimR = Rt;
          S.torus('cone', [0, topY - 1.6 * sz, 0], Rt - 0.2, 2.2 * sz, 2.4 * sz, cone, 1);
        } else if (holder === 1 || holder === 2) { // sugar cone (flat bottom, square grid) or cake cone (ribbed cup on a stem)
          var Hs = Hc * 0.82, rb = Rt * 0.62;
          if (holder === 1) {
            S.revolve('cone', [0, -1, 0], [0, 1, 0], Hs, function (t) { return lerp(rb, Rt, t); }, cone, 1, Rt + 2);
            S.relief([-Rt - 2, 3, -Rt - 2], [Rt + 2, Hs - 6, Rt + 2], function (x, y, z) {
              var th = Math.atan2(z, x) / TAU * Math.round(16 * p.width), fy = y / (6 * sz), a = Math.abs(th - Math.round(th)), b = Math.abs(fy - Math.round(fy));
              return 0.9 * sz * Math.max(smooth(1 - a / 0.1), smooth(1 - b / 0.12));
            });
            S.puck('cone', [0, Hs - 8 * sz, 0], Rt * 1.08, Rt * 1.08, 7 * sz, 1.5 * sz, cone, 1);
          } else {
            S.puck('cone', [0, -1, 0], Rt * 0.85, Rt * 0.85, 5 * sz + 1, 1.5, cone, 1);
            S.revolve('cone', [0, 3 * sz, 0], [0, 1, 0], Hs - 3 * sz, function (t, th) { return lerp(Rt * 0.62, Rt * 1.05, Math.pow(t, 1.4)) * (1 + 0.035 * Math.cos(th * 14)); }, cone, 1.5, Rt + 3);
          }
          topY = Hs - 1;
          rimR = Rt * 1.05;
        } else { // cup with a rolled rim
          var Hcup = 30 * sz * p.coneH, rB = Rt * 0.85, rT = Rt * 1.18;
          S.revolve('cone', [0, -1, 0], [0, 1, 0], Hcup + 1, function (t, th) { return lerp(rB, rT, t) * (1 + 0.02 * Math.cos(th * 18)); }, '#fbf1d9', 1, rT + 2);
          S.torus('cone', [0, Hcup - 1, 0], rT, 1.8 * sz, 1.8 * sz, '#fbf1d9', 0.8);
          topY = Hcup - 4 * sz;
          rimR = rT;
          cone = '#fbf1d9';
        }
        // scoops: each a ball with a rough lip where the scoop was rolled, stacked up
        var ns = Math.round(p.scoops), rs = rimR * 1.12 * p.scoop, cy = topY + rs * 0.42, scoopTop = 0, last = null;
        for (i = 0; i < ns; i++) {
          var r = rs * (1 - 0.06 * i), nm = 'scoop' + (i + 1);
          S.piece(nm);
          S.ell(nm, [0, cy, 0], [r, r * 0.92, r], SCOOP_COLORS[i % 4], 2);
          S.torus(nm, [0, cy - r * 0.45, 0], r * 0.88, r * 0.17, r * 0.13, SCOOP_COLORS[i % 4], 1.4, (function (k) { return function (a) { return r * 0.05 * Math.sin(a * 9 + k) + r * 0.03 * Math.sin(a * 17); }; })(i * 3 + p.seed));
          S.relief([-r - 2, cy - r - 2, -r - 2], [r + 2, cy + r + 2, r + 2], function (x, y, z) { return -0.55 * sz * grainBump(x, y, z, 4 * sz); });
          scoopTop = cy + r * 0.92;
          last = { cy: cy, r: r };
          cy += r * 1.38;
        }
        // fudge sauce over the top scoop, running down in drips
        if (p.sauce > 0 && last) {
          var drips = [];
          for (i = 0; i < 9; i++) drips.push({ a: (i / 9) * TAU + rnd() * 0.4, w: 0.18 + rnd() * 0.15, l: (0.3 + rnd() * 0.7) * p.sauce });
          S.paintFn('sauce', [-last.r - 3, last.cy - last.r, -last.r - 3], [last.r + 3, last.cy + last.r + 3, last.r + 3], function (x, y, z) {
            var th = Math.atan2(z, x), drop = 0;
            drips.forEach(function (d) { var da = Math.atan2(Math.sin(th - d.a), Math.cos(th - d.a)) / d.w; if (Math.abs(da) < 1) drop = Math.max(drop, d.l * Math.cos(da * Math.PI / 2)); });
            return last.cy + last.r * (0.45 - 0.7 * drop) - y;
          }, '#4a2412');
        }
        // a cherry on top
        if (p.cherry > 0 && last) {
          S.piece('cherry', 'scoop' + ns);
          var cr = 6 * sz;
          S.ell('cherry', [0, scoopTop + cr * 0.55, 0], [cr, cr * 0.95, cr], '#c8102e', 1.2);
          S.path('stemc', [[0, scoopTop + cr * 1.2, 0, 1.1 * sz], [1.5 * sz, scoopTop + cr * 2.2, 0, 1 * sz], [3 * sz, scoopTop + cr * 3, 0, 1 * sz]], '#5b8a2e', 0.8);
        }
        // a wafer stick leaning out of the top scoop
        if (p.wafer > 0 && last) {
          S.piece('wafer', 'scoop' + ns);
          var wy = last.cy, wl = last.r * 0.85 + 20 * sz, ww = 9 * sz;
          S.plate('wafer', [[-ww / 2, wy], [ww / 2, wy], [ww / 2 - wl * 0.34, wy + wl], [-ww / 2 - wl * 0.34, wy + wl]], [-last.r * 0.3, 0, -last.r * 0.18], [1, 0, 0.6], 3.2 * sz, '#e9c27a', 0.8);
        }
        S.run();
        S.addTo(sc);
        // sprinkles on the top scoop
        if (p.sprinkles > 0 && last) {
          var cols = ['#f472b6', '#fde047', '#60a5fa'];
          foodScatter(S, { n: Math.round(p.sprinkles), seed: p.seed * 3 + 2, lo: [-last.r, -last.r], hi: [last.r, last.r], top: scoopTop + 40, minUp: 0.55, gap: 2.4 * sz, keep: function (q) { return q[1] > last.cy + last.r * 0.15; } })
            .forEach(function (h, k) { sc.add('sprinkles' + (k % 3 + 1), 'b', foodCapsule(h, 3.4 * sz, 0.75 * sz, h.r * TAU, 0.8), cols[k % 3]); });
        }
        return finishSculpt(sc, 1, S);
      }

      var ICE_PARAMS = [
        { group: 'Cone', key: 'holder', label: 'Holder', unit: '', min: 0, max: 3, step: 1, value: 0, options: ['Waffle cone', 'Sugar cone', 'Cake cone', 'Cup'] },
        { group: 'Cone', key: 'size', label: 'Size', unit: '×', min: 0.7, max: 1.6, step: 0.05, value: 1 },
        { group: 'Cone', key: 'width', label: 'Width', unit: '×', min: 0.8, max: 1.3, step: 0.01, value: 1 },
        { group: 'Cone', key: 'coneH', label: 'Cone height', unit: '×', min: 0.6, max: 1.4, step: 0.01, value: 1 },
        { group: 'Cone', key: 'stand', label: 'Stand under the point', unit: '', min: 0, max: 1, step: 1, value: 1, options: ['Off', 'On'], showIf: function (q) { return q.holder === 0; } },
        { group: 'Scoops', key: 'scoops', label: 'Scoops', unit: '', min: 1, max: 4, step: 1, value: 2, slider: true },
        { group: 'Scoops', key: 'scoop', label: 'Scoop size', unit: '×', min: 0.85, max: 1.25, step: 0.01, value: 1 },
        { group: 'Toppings', key: 'sauce', label: 'Fudge sauce (0 = none)', unit: '×', min: 0, max: 1.2, step: 0.05, value: 0 },
        { group: 'Toppings', key: 'sprinkles', label: 'Sprinkles', unit: '', min: 0, max: 120, step: 2, value: 40 },
        { group: 'Toppings', key: 'cherry', label: 'Cherry on top', unit: '', min: 0, max: 1, step: 1, value: 1, options: ['Off', 'On'] },
        { group: 'Toppings', key: 'wafer', label: 'Wafer stick', unit: '', min: 0, max: 1, step: 1, value: 0, options: ['Off', 'On'] },
        { group: 'Toppings', key: 'seed', label: 'Shuffle', unit: '', min: 1, max: 40, step: 1, value: 2, slider: true }
      ];

      window.MM_GENERATOR = {
        code: 'MM-146',
        category: 'FOOD // ICE CREAM',
        title: 'Ice Cream Parlor',
        fileName: 'IceCream',
        defaultColor: '#d9a35e',
        palette: ICE_PALETTE,
        partNames: { cone: 'Cone', stand: 'Stand', scoop1: 'First scoop', scoop2: 'Second scoop', scoop3: 'Third scoop', scoop4: 'Fourth scoop', sauce: 'Fudge sauce', cherry: 'Cherry', stemc: 'Cherry stem', wafer: 'Wafer', sprinkles1: 'Pink sprinkles', sprinkles2: 'Yellow sprinkles', sprinkles3: 'Blue sprinkles' },
        parameters: ICE_PARAMS,
        presets: makePresets(ICE_PARAMS, [
          ['Default double scoop', {}],
          ['Single scoop', { scoops: 1, sprinkles: 0, cherry: 0 }],
          ['Triple tower', { scoops: 3, holder: 1, sprinkles: 60 }],
          ['Fudge sundae cup', { holder: 3, scoops: 2, sauce: 1, sprinkles: 30, wafer: 1 }],
          ['Cake cone', { holder: 2, scoops: 1, sauce: 0.8, sprinkles: 0 }],
          ['Quad stack', { scoops: 4, scoop: 0.92, holder: 1, cherry: 1, sprinkles: 20 }]
        ]),
        sculpt: sculptModule([{ id: 'cone', label: 'Cone', section: 'Ice cream' }, { id: 'scoop1', label: 'First scoop', section: 'Ice cream' }, { id: 'scoop2', label: 'Second scoop', section: 'Ice cream' }, { id: 'scoop3', label: 'Third scoop', section: 'Ice cream' }, { id: 'scoop4', label: 'Fourth scoop', section: 'Ice cream' }, { id: 'cherry', label: 'Cherry', section: 'Ice cream' }, { id: 'wafer', label: 'Wafer', section: 'Ice cream' }]),
        build: buildIceCream
      };
