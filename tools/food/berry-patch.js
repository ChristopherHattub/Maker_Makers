      // -----------------------------------------------------------------------
      // Strawberry & Berries: a strawberry, raspberry, blackberry, blueberry cluster or cherry pair
      // -----------------------------------------------------------------------
      var BERRY_PALETTE = foodPalette([
        ['Strawberry Red', '#e5384f'], ['Raspberry Pink', '#e0457b'], ['Blackberry', '#3b2048'], ['Blueberry', '#4f68c9'],
        ['Cherry Red', '#a3122f'], ['Leaf Green', '#4fae4f'], ['Seed Gold', '#f6d365'], ['Flesh Pink', '#fbc4c9']
      ]);
      var GOLDEN = Math.PI * (3 - Math.sqrt(5));

      // Calyx leaves lying over the top of a body of revolution: a shell `off` mm proud of the body, cut to n pointed leaves
      // that reach len mm down the body from the calyx end (t = 1).
      function calyxLeaves(S, body, n, len, th, off, color, twist) {
        var L = body.L;
        S.sdf('leaves', body.lo, body.hi, function (x, y, z) {
          var q = body.local(x, y, z), sDown = (1 - q[0]) * L, ang = q[1] + (twist || 0), k = Math.round((ang / TAU) * n), da = ang - (k * TAU) / n;
          var hw = Math.PI / n * 0.62, g = Math.max(0, Math.cos(clamp(da / hw, -1, 1) * Math.PI / 2)), reach = len * (0.55 + 0.45 * Math.cos(k * 2.3)) * Math.pow(g, 0.8);
          return Math.max(Math.abs(body.d(x, y, z) - off) - th / 2, sDown - reach, -sDown - 2);
        }, color, 0.8);
      }

      function buildBerry(p, api) {
        var sc = new Scene(), kind = Math.round(p.fruit), L = p.size, sz = L / 55, i;
        var S = new Sculpt(clamp((L / 64) * (1 + (kind === 3 ? 0.1 * (Math.round(p.count) - 1) : 0)), 0.6, 1.7)).useEdits(api), rnd = foodRng(p.seed);
        var leafG = '#4fae4f', body = null, seedSpots = [];
        if (kind === 0) { // strawberry
          var R = L * 0.36 * p.plump, pt = p.point, lying = Math.round(p.pose) === 0;
          var norm = Math.pow(pt / (pt + 0.42), pt) * Math.pow(0.42 / (pt + 0.42), 0.42);
          var rfn = function (t, th) { return R * Math.pow(t, pt) * Math.pow(Math.max(1 - t, 0), 0.42) / norm * (1 + 0.035 * Math.cos(3 * th + 1)); };
          var base = lying ? [-L / 2, R * 0.82, 0] : [0, L * 0.94, 0], axis = lying ? [1, 0, 0] : [0, -1, 0];
          S.piece('berry');
          body = S.revolve('berry', base, axis, L, rfn, '#e5384f', 2, R * 1.2);
          if (p.leaves > 0) {
            S.piece('leaves', 'berry');
            calyxLeaves(S, body, Math.round(p.leaves), L * 0.3 * p.leafLen, 2.2, 1.0, leafG, 0.3);
            S.piece('stem', 'berry');
            var ct = body.at(1, 0, -rfn(1, 0)), sa = body.a;
            if (p.stem > 0) S.path('stem', [[ct[0] - sa[0] * 2, ct[1] - sa[1] * 2, ct[2] - sa[2] * 2, 2.2 * sz], [ct[0] + sa[0] * (p.stem + 1) * sz + (lying ? 0 : 0), ct[1] + sa[1] * (p.stem + 1) * sz + (lying ? p.stem * 0.6 * sz : 0), ct[2], 1.7 * sz]], leafG, 1.5);
          }
          // seeds sit in small dimples, laid out on a sunflower spiral
          var N = Math.round(p.seeds), sr = 0.75 * sz * p.seedSize;
          for (i = 0; i < N; i++) {
            var t = lerp(0.05, 0.84 - 0.25 * p.leafLen * (p.leaves > 0 ? 1 : 0), Math.sqrt((i + 0.5) / N)), th = i * GOLDEN;
            seedSpots.push({ t: t, th: th, p: body.at(t, th) });
          }
          var cell = 4, hash = {};
          seedSpots.forEach(function (s, k) { var key = Math.floor(s.p[0] / cell) + ',' + Math.floor(s.p[1] / cell) + ',' + Math.floor(s.p[2] / cell); (hash[key] = hash[key] || []).push(k); });
          var dr = sr * 1.9, depth = 0.55 * sz * p.seedSize;
          if (N) S.relief(body.lo, body.hi, function (x, y, z) {
            var cx = Math.floor(x / cell), cy = Math.floor(y / cell), cz = Math.floor(z / cell), best = 0;
            for (var a = -1; a <= 1; a++) for (var b = -1; b <= 1; b++) for (var c = -1; c <= 1; c++) {
              var list = hash[(cx + a) + ',' + (cy + b) + ',' + (cz + c)];
              if (!list) continue;
              for (var j = 0; j < list.length; j++) { var q = seedSpots[list[j]].p, dd = Math.hypot(x - q[0], y - q[1], z - q[2]) / dr; if (dd < 1) best = Math.max(best, depth * smooth(1 - dd)); }
            }
            return best;
          });
          if (p.bite > 0) {
            var br = 11 * sz * p.bite, bc = body.at(0.06, 0, -rfn(0.06, 0));
            if (lying) foodBite(S, [bc[0] - br * 0.15, bc[1], bc[2]], [1, 0, 0], br, 2, '#fbc4c9');
            else { var bp = body.at(0.3, 0.6); foodBite(S, [bp[0], bp[1], bp[2]], [-bp[0], 0, -bp[2]], br, 2, '#fbc4c9'); }
          }
        } else if (kind === 1 || kind === 2) { // raspberry or blackberry: drupelets over a core
          var black = kind === 2, Rb = L * (black ? 0.34 : 0.38) * p.plump, Hb = Rb * (black ? 1.2 : 1.1), cyb = Hb * 0.62, col = black ? '#3b2048' : '#e0457b';
          S.piece('berry');
          S.ell('berry', [0, cyb, 0], [Rb * 0.86, Hb * 0.86, Rb * 0.86], col, 2);
          var Nd = Math.round(p.drupes), dsz = Rb * (black ? 0.26 : 0.3) * p.seedSize * Math.sqrt(70 / Math.max(Nd, 20));
          for (i = 0; i < Nd; i++) {
            var u = lerp(-0.62, 0.97, (i + 0.5) / Nd), ph = Math.acos(u), az = i * GOLDEN + rnd() * 0.2;
            var pc = [Math.sin(ph) * Math.cos(az) * Rb * 0.9, cyb + u * Hb * 0.9, Math.sin(ph) * Math.sin(az) * Rb * 0.9], rr = dsz * (0.9 + rnd() * 0.2);
            S.ell('berry', pc, [rr, rr, rr], col, 0.5);
          }
          if (black || p.leaves > 0) {
            S.piece('leaves', 'berry');
            var nl = Math.max(4, Math.round(p.leaves)), ty = cyb + Hb * 0.98;
            for (i = 0; i < nl; i++) { var a = (i / nl) * TAU; S.path('leaves', [[0, ty, 0, 1.3 * sz], [Math.cos(a) * Rb * 0.4 * p.leafLen, ty - Hb * 0.1, Math.sin(a) * Rb * 0.4 * p.leafLen, 0.9 * sz]], leafG, 0.8); }
            if (p.stem > 0) S.path('leaves', [[0, ty - 1, 0, 1.6 * sz], [0, ty + p.stem * sz, 0, 1.3 * sz]], leafG, 1);
          }
        } else if (kind === 3) { // blueberry cluster
          var nb = Math.round(p.count), Rr = L * 0.22 * p.plump, ring = nb === 1 ? 0 : Rr * (nb === 2 ? 1.0 : 1.25);
          for (i = 0; i < nb; i++) {
            var a2 = (i / nb) * TAU + 0.4, rr2 = Rr * (0.85 + rnd() * 0.3), c = [Math.cos(a2) * ring, rr2 * 0.88 * 0.68, Math.sin(a2) * ring];
            S.piece('berry' + i);
            S.ell('berry', c, [rr2, rr2 * 0.88, rr2], '#4f68c9', 1);
            S.paintFn('bloom', [c[0] - rr2, 0, c[2] - rr2], [c[0] + rr2, c[1] + rr2, c[2] + rr2], function () { return 1; }, '#8ea2e0');
            // the crown: a five-pointed crater with little sepals around it
            var top = c[1] + rr2 * 0.88, cr = rr2 * 0.32;
            S.piece('crown' + i, 'berry' + i);
            for (var k = 0; k < 5; k++) { var b = (k / 5) * TAU + i; S.ell('crown', [c[0] + Math.cos(b) * cr, top - 0.2, c[2] + Math.sin(b) * cr], [cr * 0.42, cr * 0.38, cr * 0.42], '#3b4a8a', 0.5); }
            S.ell(null, [c[0], top + cr * 0.15, c[2]], [cr * 0.75, cr * 0.55, cr * 0.75], null, 0).carve(0.5);
          }
        } else { // cherry pair on joined stems
          var Rc = L * 0.24 * p.plump, gap = Rc * 1.16, stemH = Rc * 3.4 + p.stem * sz * 1.4; // stems stay within about 22 degrees of upright
          [-1, 1].forEach(function (s) {
            var cx = s * gap, cyc = Rc * 0.95 * 0.68;
            S.piece(s < 0 ? 'cherryL' : 'cherryR');
            S.ell('cherry', [cx, cyc, 0], [Rc * 1.04, Rc * 0.95, Rc], '#a3122f', 1);
            S.ell(null, [cx, cyc + Rc * 0.98, 0], [Rc * 0.3, Rc * 0.22, Rc * 0.3], null, 0).carve(1.2);
            S.piece(s < 0 ? 'stemL' : 'stemR', s < 0 ? 'cherryL' : 'cherryR');
            var stemPts = [[cx, cyc + Rc * 0.62, 0, 1.7 * sz]];
            for (var q = 0; q <= 4; q++) { var t = q / 4; stemPts.push([cx * 0.9 * (1 - t), lerp(cyc + Rc * 0.75, cyc + stemH, t), 0, lerp(1.6, 1.8, t) * sz]); }
            S.path('stem', stemPts, '#7a5230', 1.2, 4);
          });
          S.ell('stem', [0, Rc * 0.95 * 0.68 + stemH - 0.6 * sz, 0], [2.4 * sz, 2.2 * sz, 2.2 * sz], '#7a5230', 1); // the knot where the stems join
          if (p.leaves > 0) {
            S.piece('leaf');
            var ly = Rc * 0.95 * 0.68 + stemH, ll = Rc * 1.5 * p.leafLen;
            S.plate('leaves', [[-2, ly - 5], [ll * 0.14, ly + ll * 0.3], [ll * 0.22, ly + ll * 0.7], [ll * 0.08, ly + ll * 1.05], [-ll * 0.1, ly + ll * 0.55]], [0, 0, 0], [0.5, 0, 0.85], Math.max(2, 1.5 * sz), leafG, 1.2);
          }
          if (p.bite > 0) foodBite(S, [gap + Rc, Rc * 0.9, Rc * 0.5], [-1, 0, -0.6], Rc * 0.75 * p.bite, 2, '#e8a0a8');
        }
        S.run();
        S.addTo(sc);
        // strawberry seeds sit in their dimples
        if (kind === 0 && seedSpots.length) {
          var srr = 0.75 * sz * p.seedSize;
          seedSpots.forEach(function (s) {
            var out = body.at(s.t, s.th, 6), h = S.hit(out, vsub(s.p, out));
            if (!h || h.p[1] < 1.5 || h.n[1] < -0.3 || vlen(vsub(h.p, s.p)) > 3) return;
            sc.add('seeds', 'b', foodDot(h, srr, 50, 0.7), '#f6d365');
          });
        }
        return finishSculpt(sc, 1, S);
      }

      var BERRY_PARAMS = [
        { group: 'Fruit', key: 'fruit', label: 'Fruit', unit: '', min: 0, max: 4, step: 1, value: 0, options: ['Strawberry', 'Raspberry', 'Blackberry', 'Blueberry cluster', 'Cherry pair'] },
        { group: 'Fruit', key: 'size', label: 'Size', unit: ' mm', min: 30, max: 110, step: 1, value: 55 },
        { group: 'Fruit', key: 'plump', label: 'Plumpness', unit: '×', min: 0.75, max: 1.3, step: 0.01, value: 1 },
        { group: 'Fruit', key: 'pose', label: 'Pose', unit: '', min: 0, max: 1, step: 1, value: 0, options: ['Lying down', 'Standing on its leaves'], showIf: function (q) { return q.fruit === 0; } },
        { group: 'Fruit', key: 'point', label: 'Pointy tip (round ↔ pointy)', unit: '', min: 0.45, max: 1.2, step: 0.01, value: 0.7, showIf: function (q) { return q.fruit === 0; } },
        { group: 'Fruit', key: 'count', label: 'Berries in the cluster', unit: '', min: 1, max: 5, step: 1, value: 3, slider: true, showIf: function (q) { return q.fruit === 3; } },
        { group: 'Fruit', key: 'bite', label: 'Bite taken', unit: '×', min: 0, max: 1.3, step: 0.05, value: 0, showIf: function (q) { return q.fruit === 0 || q.fruit === 4; } },
        { group: 'Seeds and bumps', key: 'seeds', label: 'Seeds', unit: '', min: 0, max: 200, step: 2, value: 90, showIf: function (q) { return q.fruit === 0; } },
        { group: 'Seeds and bumps', key: 'drupes', label: 'Bumps', unit: '', min: 30, max: 140, step: 2, value: 70, showIf: function (q) { return q.fruit === 1 || q.fruit === 2; } },
        { group: 'Seeds and bumps', key: 'seedSize', label: 'Seed / bump size', unit: '×', min: 0.7, max: 1.5, step: 0.05, value: 1, showIf: function (q) { return q.fruit <= 2; } },
        { group: 'Leaves and stem', key: 'leaves', label: 'Leaves', unit: '', min: 0, max: 9, step: 1, value: 7, slider: true, showIf: function (q) { return q.fruit !== 3; } },
        { group: 'Leaves and stem', key: 'leafLen', label: 'Leaf length', unit: '×', min: 0.5, max: 1.5, step: 0.05, value: 1, showIf: function (q) { return q.fruit !== 3; } },
        { group: 'Leaves and stem', key: 'stem', label: 'Stem length', unit: ' mm', min: 0, max: 14, step: 0.5, value: 5, showIf: function (q) { return q.fruit !== 3; } },
        { group: 'Leaves and stem', key: 'seed', label: 'Shuffle', unit: '', min: 1, max: 40, step: 1, value: 4, slider: true }
      ];

      window.MM_GENERATOR = {
        code: 'MM-141',
        category: 'FOOD // FRUIT',
        title: 'Strawberry & Berries',
        fileName: 'Berry',
        defaultColor: '#e5384f',
        palette: BERRY_PALETTE,
        partNames: { berry: 'Berry', leaves: 'Leaves', stem: 'Stem', seeds: 'Seeds', flesh: 'Bitten inside', bloom: 'Berry skin', crown: 'Crown', cherry: 'Cherries' },
        parameters: BERRY_PARAMS,
        presets: makePresets(BERRY_PARAMS, [
          ['Default strawberry', {}],
          ['Standing strawberry', { pose: 1, point: 0.85, leaves: 8, stem: 4 }],
          ['Round strawberry, bitten', { point: 0.5, plump: 1.12, bite: 1 }],
          ['Raspberry', { fruit: 1, leaves: 0, stem: 0 }],
          ['Blackberry', { fruit: 2, leaves: 5, stem: 4, drupes: 80 }],
          ['Blueberry cluster', { fruit: 3, count: 3 }],
          ['Single blueberry', { fruit: 3, count: 1, size: 70 }],
          ['Cherry pair', { fruit: 4, leaves: 1, stem: 6 }]
        ]),
        sculpt: sculptModule([
          { id: 'berry', label: 'Berry', section: 'Fruit' }, { id: 'leaves', label: 'Leaves', section: 'Fruit' }, { id: 'stem', label: 'Stem', section: 'Fruit' },
          { id: 'berry0', label: 'Berry 1', section: 'Fruit' }, { id: 'berry1', label: 'Berry 2', section: 'Fruit' }, { id: 'berry2', label: 'Berry 3', section: 'Fruit' }, { id: 'berry3', label: 'Berry 4', section: 'Fruit' }, { id: 'berry4', label: 'Berry 5', section: 'Fruit' },
          { id: 'cherryL', label: 'Left cherry', section: 'Fruit' }, { id: 'cherryR', label: 'Right cherry', section: 'Fruit' }, { id: 'stemL', label: 'Left stem', section: 'Fruit' }, { id: 'stemR', label: 'Right stem', section: 'Fruit' }, { id: 'leaf', label: 'Leaf', section: 'Fruit' }
        ]),
        build: buildBerry
      };
