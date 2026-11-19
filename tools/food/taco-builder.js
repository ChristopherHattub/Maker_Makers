      // -----------------------------------------------------------------------
      // Taco Builder: hard or soft tacos standing on their fold, loaded with fillings
      // -----------------------------------------------------------------------
      var TACO_PALETTE = foodPalette([
        ['Corn Shell', '#f0bf5a'], ['Seasoned Beef', '#7a4325'], ['Shredded Lettuce', '#7cc84f'], ['Cheddar Shreds', '#f9b233'],
        ['Diced Tomato', '#e0432f'], ['Sour Cream', '#fbfaf4'], ['Flour Tortilla', '#f3dfb4'], ['Chicken', '#e6c79a']
      ]);

      function buildTaco(p, api) {
        var sc = new Scene(), D = p.size, sz = D / 110, n = Math.round(p.count), soft = Math.round(p.shell) === 1, i, k;
        var S = new Sculpt(clamp((D / 82) * (1 + 0.18 * (n - 1)), 0.9, 1.7)).useEdits(api), rnd = foodRng(p.seed);
        var t = (soft ? 3 : 2.2) * sz, rb = 9 * sz * p.width, flare = 0.22 * p.width, H = D * 0.42 * p.tall, half = D / 2;
        var shellCol = soft ? '#f3dfb4' : '#f0bf5a', fillCol = Math.round(p.filling) === 1 ? '#e6c79a' : '#7a4325';
        var tops = [];
        for (k = 0; k < n; k++) {
          var z0 = (k - (n - 1) / 2) * (rb * 2 + (H - rb) * flare * 2 + 8 * sz);
          // the fold: a round bottom, flaring sides, and a half-round top edge seen from the side
          var w = function (yy) { return yy < rb ? Math.sqrt(Math.max(0, rb * rb - (rb - yy) * (rb - yy))) : rb + (yy - rb) * flare; };
          var hx = function (x) { return H * Math.sqrt(Math.max(0, 1 - (x / half) * (x / half))); };
          var dU = (function (z0c) {
            return function (x, y, z) { // distance to the middle of the shell wall (negative inside the wall)
              var zz = z - z0c, yy = y + 1;
              if (yy < rb) return Math.abs(Math.hypot(zz, yy - rb) - rb);
              return Math.abs(Math.abs(zz) - w(yy)) * 0.97;
            };
          })(z0);
          var inside = (function (z0c) {
            return function (x, y, z) { var zz = z - z0c, yy = y + 1; return yy < rb ? Math.hypot(zz, yy - rb) - rb : Math.abs(zz) - w(yy); };
          })(z0);
          var lo = [-half - 3, 0, z0 - rb - H * flare - 6], hi = [half + 3, H + 10 * sz, z0 + rb + H * flare + 6];
          S.piece('shell' + k);
          S.sdf('shell', lo, hi, (function (dUf) { return function (x, y, z) { return Math.max(dUf(x, y, z) - t / 2, y - hx(x)); }; })(dU), shellCol, 0.6);
          if (soft) S.paintFn('toast', lo, hi, function (x, y, z) { return 0.62 - grainBump(x * 0.35, y * 0.35, z * 0.35, 3); }, '#c98a3e');
          // the filling: fills the fold to a lumpy level a little below the rim
          var fy = rb + (H - rb) * p.fill * 0.62;
          S.piece('filling' + k, 'shell' + k);
          S.sdf('filling', lo, hi, (function (ins, z0c) {
            return function (x, y, z) {
              var lvl = fy + (hx(x) - rb) * 0.35 - (H - rb) * 0.2 + 2.2 * sz * grainBump(x, 0, z, 5 * sz);
              return Math.max(ins(x, y, z) + t * 0.3, y - lvl, Math.abs(x) - half * 0.92 * Math.sqrt(Math.max(0.05, 1 - Math.pow((y - rb) / (H * 1.2), 2))));
            };
          })(inside, z0), fillCol, 1.2);
          S.relief(lo, hi, function (x, y, z) { return y > rb ? -0.5 * sz * grainBump(x, y, z, 3.4 * sz) : 0; });
          // lettuce: a ruffled sheet along each inner wall, peeking over the rim
          if (p.lettuce > 0) {
            S.piece('lettuce' + k, 'shell' + k);
            S.sdf('lettuce', lo, hi, (function (ins) {
              return function (x, y, z) {
                var lift = hx(x) + (2 + 3 * p.lettuce) * sz + 2.2 * sz * Math.sin(x * 0.55 / sz + z) + 1.5 * sz * Math.sin(x * 1.3 / sz);
                return Math.max(Math.abs(ins(x, y, z) + t / 2 + 1.3 * sz) - 1.2 * sz, y - lift, rb * 0.8 - y, Math.abs(x) - half * 0.86);
              };
            })(inside), '#7cc84f', 0.6);
          }
          tops.push({ z0: z0, fy: fy, hx: hx, inside: inside });
        }
        // diced tomato and a sour cream dollop on the filling
        tops.forEach(function (T, kk) {
          var nt = Math.round(p.tomato);
          for (i = 0; i < nt; i++) {
            var x = lerp(-half * 0.6, half * 0.6, (i + 0.5) / Math.max(nt, 1)) + (rnd() - 0.5) * 6 * sz, zz = T.z0 + (rnd() - 0.5) * rb * 0.9, c = 2.6 * sz;
            S.piece('tomato' + kk, 'filling' + kk);
            S.box('tomato', [x, T.fy + (T.hx(x) - rb) * 0.35 - (H - rb) * 0.2 + 2.5 * sz, zz], [c, c, c], 0.8, '#e0432f', 0.4);
          }
          if (p.cream > 0) {
            S.piece('cream' + kk, 'filling' + kk);
            var cy = T.fy + (H - rb) * 0.15 + 2 * sz, cr = 7 * sz * p.cream;
            S.ell('cream', [half * 0.1, cy, T.z0], [cr * 1.6, cr * 0.8, cr * 0.9], '#fbfaf4', 1.5);
            S.ell('cream', [half * 0.1 + cr * 0.4, cy + cr * 0.6, T.z0], [cr * 0.6, cr * 0.6, cr * 0.5], '#fbfaf4', 1.5);
          }
        });
        S.run();
        S.addTo(sc);
        // cheese shreds over the top of each taco
        if (p.cheese > 0) {
          tops.forEach(function (T, kk) {
            foodScatter(S, { n: Math.round(p.cheese), seed: p.seed * 13 + kk, lo: [-half * 0.75, T.z0 - rb * 0.9], hi: [half * 0.75, T.z0 + rb * 0.9], top: H + 40, minUp: 0.4, gap: 1.6 * sz, keep: function (q) { return T.inside(q[0], q[1], q[2]) < -1 && q[1] > T.fy * 0.8; } })
              .forEach(function (h) { sc.add('cheese', 'b', foodCapsule(h, 5.5 * sz, 0.9 * sz, h.r * TAU, 0.55), '#f9b233'); });
          });
        }
        return finishSculpt(sc, 1, S);
      }

      var TACO_PARAMS = [
        { group: 'Taco', key: 'shell', label: 'Shell', unit: '', min: 0, max: 1, step: 1, value: 0, options: ['Crunchy corn shell', 'Soft flour tortilla'] },
        { group: 'Taco', key: 'count', label: 'Tacos side by side', unit: '', min: 1, max: 3, step: 1, value: 1, slider: true },
        { group: 'Taco', key: 'size', label: 'Tortilla size', unit: ' mm', min: 70, max: 170, step: 1, value: 110 },
        { group: 'Taco', key: 'width', label: 'Fold width', unit: '×', min: 0.75, max: 1.4, step: 0.01, value: 1 },
        { group: 'Taco', key: 'tall', label: 'Shell height', unit: '×', min: 0.75, max: 1.15, step: 0.01, value: 1 },
        { group: 'Fillings', key: 'filling', label: 'Filling', unit: '', min: 0, max: 1, step: 1, value: 0, options: ['Seasoned beef', 'Chicken'] },
        { group: 'Fillings', key: 'fill', label: 'Filling level', unit: '×', min: 0.4, max: 1.2, step: 0.02, value: 0.9 },
        { group: 'Fillings', key: 'lettuce', label: 'Lettuce (0 = none)', unit: '×', min: 0, max: 1.5, step: 0.05, value: 1 },
        { group: 'Fillings', key: 'cheese', label: 'Cheese shreds', unit: '', min: 0, max: 90, step: 2, value: 40 },
        { group: 'Fillings', key: 'tomato', label: 'Tomato pieces', unit: '', min: 0, max: 12, step: 1, value: 5, slider: true },
        { group: 'Fillings', key: 'cream', label: 'Sour cream (0 = none)', unit: '×', min: 0, max: 1.4, step: 0.05, value: 0 },
        { group: 'Fillings', key: 'seed', label: 'Shuffle', unit: '', min: 1, max: 40, step: 1, value: 2, slider: true }
      ];

      window.MM_GENERATOR = {
        code: 'MM-147',
        category: 'FOOD // TACOS',
        title: 'Taco Builder',
        fileName: 'Taco',
        defaultColor: '#f0bf5a',
        palette: TACO_PALETTE,
        partNames: { shell: 'Shell', toast: 'Toasted spots', filling: 'Filling', lettuce: 'Lettuce', cheese: 'Cheese', tomato: 'Tomato', cream: 'Sour cream' },
        parameters: TACO_PARAMS,
        presets: makePresets(TACO_PARAMS, [
          ['Default crunchy beef taco', {}],
          ['Taco trio', { count: 3, size: 90, cheese: 30, tomato: 4 }],
          ['Soft chicken taco', { shell: 1, filling: 1, cream: 1, tomato: 6 }],
          ['Loaded supreme', { cream: 1.1, cheese: 70, tomato: 9, lettuce: 1.3, fill: 1.05 }],
          ['Plain shell', { fill: 0.4, lettuce: 0, cheese: 0, tomato: 0 }]
        ]),
        sculpt: sculptModule([{ id: 'shell0', label: 'Shell', section: 'Taco' }, { id: 'shell1', label: 'Second shell', section: 'Taco' }, { id: 'shell2', label: 'Third shell', section: 'Taco' }, { id: 'filling0', label: 'Filling', section: 'Taco' }, { id: 'lettuce0', label: 'Lettuce', section: 'Taco' }, { id: 'cream0', label: 'Sour cream', section: 'Taco' }]),
        build: buildTaco
      };
