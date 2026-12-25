      // -----------------------------------------------------------------------
      // Sushi Bar: maki rolls, inside-out rolls, nigiri, onigiri, or a platter on a serving board
      // -----------------------------------------------------------------------
      var SUSHI_PALETTE = foodPalette([
        ['Sushi Rice', '#f8f5ee'], ['Nori', '#1f3a2b'], ['Salmon', '#f4845f'], ['Tuna', '#c0263a'],
        ['Cucumber', '#5fb760'], ['Avocado', '#c5d86d'], ['Tamago', '#f6cf4a'], ['Board Wood', '#c08a50']
      ]);
      var FILL_COLORS = ['#f4845f', '#5fb760', '#c5d86d', '#f6cf4a', '#c0263a', '#fff1e6'];
      var FILL_NAMES = ['salmon', 'cucumber', 'avocado', 'tamago', 'tuna', 'crab'];

      // A maki roll standing on end at (x, z): rice cylinder with a grainy top, nori wrap, and fillings in the middle.
      function makiRoll(sc, o) {
        var x = o.x, z = o.z, R = o.R, H = o.H, nt = 1.2, inside = o.inside, g = o.grain, i;
        var rings = foodRings(26, 0.2), riceR = inside ? R : R - nt + 0.3, b = o.body;
        var fillR = (inside ? R * 0.52 : R * 0.6) - nt;
        // rice: a solid cylinder whose top is bumpy with grains (the fillings and nori push up through it)
        sc.add('rice', b, polarSolid(x, z, function () { return riceR; }, 0, TAU, 0, function (r, a) {
          var px = Math.cos(a) * r, pz = Math.sin(a) * r, edge = smooth((riceR - r) / 1.2);
          var gb = grainBump(px + x * 3, 0, pz + z * 3, 2.6);
          return H - 0.6 * (1 - edge) + g * 0.75 * Math.sqrt(gb) * edge;
        }, rings, 128), '#f8f5ee');
        // nori: the outside wrap, or a thin ring around the fillings for an inside-out roll
        var nr = inside ? fillR + nt + 0.4 : R;
        sc.add('nori', b, annulusSolid(x, z, nr - nt, nr, 0, H + (inside ? 0.5 : 0.25), 72), '#1f3a2b');
        // fillings: up to three blocks in the middle, flush with the top
        var fills = o.fills, n = fills.length;
        fills.forEach(function (f, k) {
          var a = (k / n) * TAU + 0.6, off = n === 1 ? 0 : fillR * 0.42, cx = x + Math.cos(a) * off, cz = z + Math.sin(a) * off, s = fillR * [0.78, 0.56, 0.46][n - 1];
          var poly = f === 2 ? ovalPoly(s * 1.15, s * 0.55, 20, function (t) { return 0.12 * Math.cos(2 * t); }) : f === 1 ? ovalPoly(s * 0.85, s * 0.85, 4).map(function (q) { return [q[0] * 0.95, q[1] * 0.95]; }) : ovalPoly(s * 1.05, s * 0.6, 8, function (t) { return 0.08 * Math.cos(4 * t); });
          sc.add(FILL_NAMES[f], b, flatShape(poly, cx, cz, a + (f === 1 ? Math.PI / 4 : 0), H - 4, 5.3 + g * 0.6, 0.5), FILL_COLORS[f]);
        });
        // sesame seeds over the rice of an inside-out roll
        if (inside && o.sesame > 0) {
          var rnd = foodRng(o.seed);
          for (i = 0; i < o.sesame; i++) {
            var rr = lerp(nr + 1.5, R - 1.2, Math.sqrt(rnd())), aa = rnd() * TAU, px = x + Math.cos(aa) * rr, pz = z + Math.sin(aa) * rr;
            sc.add('sesame', b, flatShape(ovalPoly(1.1, 0.65, 10), px, pz, rnd() * TAU, H - 0.6, 1.3, 0.35), '#f3e3b5');
          }
        }
      }

      // The topping of a nigiri: a bent, rounded slab over the rice; its ends droop over the sides.
      function nigiriTopping(S, c, L, W, T, droop, name, color) {
        S.sdf(name, [c[0] - L, c[1] - T - droop, c[2] - W], [c[0] + L, c[1] + T, c[2] + W], function (x, y, z) {
          var u = (x - c[0]) / L, bend = droop * u * u, yy = y - c[1] + bend + 0.25 * droop * ((z - c[2]) / W) * ((z - c[2]) / W);
          var rr = (Math.hypot(x - c[0], (z - c[2]) * (L / W)) - L) * (W / L) * 1.4, rd = T * 0.45, qa = rr + rd, qb = Math.abs(yy) - T / 2 + rd;
          return Math.min(Math.max(qa, qb), 0) + Math.hypot(Math.max(qa, 0), Math.max(qb, 0)) - rd;
        }, color, 1.2);
      }

      function buildSushi(p, api) {
        var sc = new Scene(), kind = Math.round(p.piece), sz = p.size, i;
        var fills = [Math.round(p.fill1)];
        if (Math.round(p.fill2) > 0) fills.push(Math.round(p.fill2) - 1);
        if (Math.round(p.fill3) > 0) fills.push(Math.round(p.fill3) - 1);
        var R = 13 * sz * p.width, H = 18 * sz * p.tall;
        if (kind <= 1) {
          var n = Math.round(p.count);
          for (i = 0; i < n; i++) makiRoll(sc, { x: (i - (n - 1) / 2) * (R * 2 + 3), z: 0, R: R, H: H, inside: kind === 1, fills: fills, grain: p.grain, sesame: Math.round(p.sesame), seed: p.seed + i, body: 'r' + i });
          return sc.entries();
        }
        var S = new Sculpt(clamp(sz * (kind === 4 ? 0.95 : 0.7) * (kind <= 1 ? 1 + 0.1 * (Math.round(p.count) - 1) : 1), 0.55, 1.7)).useEdits(api), board = kind === 4, by = 0, top;
        if (board) by = 6 * sz;
        var lift = by;
        by = 0;
        function rice(c, rx, ry, rz) {
          S.ell('rice', [c[0], c[1], c[2]], [rx, ry, rz], '#f8f5ee', 3);
          S.relief([c[0] - rx - 2, by, c[2] - rz - 2], [c[0] + rx + 2, c[1] + ry + 2, c[2] + rz + 2], function (x, y, z) { return -p.grain * 0.8 * grainBump(x, y, z, 2.8 * Math.min(1.2, sz)); });
        }
        function nigiri(x, z, topping, id) {
          var L = 26 * sz * p.width, W = 11 * sz * p.width, Hn = 13 * sz * p.tall, cy = by + Hn * 0.42;
          S.piece(id);
          rice([x, cy, z], L * 0.88, Hn * 0.58, W);
          top = cy + Hn * 0.58;
          var tc = [topping === 3 ? 'tamago' : FILL_NAMES[[0, 4, 3, 0, 0][topping]] || 'salmon', ['#f4845f', '#c0263a', '#ff9a76', '#f6cf4a', '#6b3e26'][topping]];
          var tname = ['salmon', 'tuna', 'shrimp', 'tamago', 'eel'][topping];
          S.piece(id + 't', id);
          nigiriTopping(S, [x, top + (topping === 3 ? 2.6 : 1.1) * sz, z], L * 1.06, W * 1.12, (topping === 3 ? 6.5 : 3.6) * sz, 5 * sz * p.droop, tname, tc[1]);
          if (topping === 0 || topping === 2) { // white fat lines or shrimp bands across the topping
            var freq = topping === 0 ? 0.3 / sz : 0.38 / sz, ang = topping === 0 ? 0.7 : Math.PI / 2;
            S.paintFn(topping === 0 ? 'fatlines' : 'shrimpbands', [x - L * 1.2, top - 8, z - W * 1.3], [x + L * 1.2, top + 10, z + W * 1.3], function (px, py, pz) {
              var s = (px - x) * Math.cos(ang) + (pz - z) * Math.sin(ang);
              return py < top - 1 ? 1 : 0.55 - Math.abs(Math.sin(s * freq * Math.PI / 2 * 2));
            }, topping === 0 ? '#ffe4d6' : '#fff1e6');
          }
          if (topping === 3) { // a nori belt over tamago
            S.piece(id + 'b', id);
            S.box('belt', [x, by + Hn * 0.6, z], [4.5 * sz, Hn * 0.66 + 4, W * 1.25], 1, '#1f3a2b', 0.6);
          }
          if (topping === 2) { // shrimp tail fan at one end
            S.piece(id + 'f', id);
            S.plate('tail', [[-2, top - 3], [5 * sz, top + 2], [9 * sz, top + 4 * sz], [6 * sz, top - 2], [0, top - 5]], [x + L * 0.95, 0, z], [1, 0, 0], 2.2 * sz, '#ff6b4a', 1);
          }
          if (topping === 4) { // eel glaze stripes
            S.paintFn('glazelines', [x - L * 1.2, top - 8, z - W * 1.3], [x + L * 1.2, top + 10, z + W * 1.3], function (px, py) { return py < top ? 1 : 0.4 - Math.abs(Math.sin((px - x) * 0.45 / sz)); }, '#3b1f12');
          }
        }
        function onigiri(x, z, id) {
          var Wd = 24 * sz * p.width, Ho = 30 * sz * p.tall, D = 13 * sz, rr = 6 * sz;
          S.piece(id);
          S.sdf('rice', [x - Wd - 3, by, z - D - 3], [x + Wd + 3, by + Ho + 3, z + D + 3], function (px, py, pz) {
            var u = px - x, v = py - by, w = pz - z;
            // rounded triangle in x/y, rounded slab in z
            var k = Math.sqrt(3), qx = Math.abs(u) / (Wd - rr), qy = (v - rr) / (Ho - 2 * rr);
            var tri = Math.max(-v + rr * 0.2, (k * Math.abs(u) + (v - by * 0) * 1) / 2 - (Ho - rr) / 2 - Wd * 0.18) ;
            var e = Math.max(tri, Math.abs(u) - Wd + rr * 0.3, -(v - rr * 0.1));
            var depth = Math.abs(w) - D * (1 - 0.25 * Math.pow(Math.min(1, Math.max(qx, qy)), 2));
            return Math.min(Math.max(e + rr * 0.5, depth + rr * 0.5), 0) + Math.hypot(Math.max(e + rr * 0.5, 0), Math.max(depth + rr * 0.5, 0)) - rr * 0.5;
          }, '#f8f5ee', 2);
          S.relief([x - Wd - 2, by, z - D - 2], [x + Wd + 2, by + Ho + 2, z + D + 2], function (px, py, pz) { return -p.grain * 0.8 * grainBump(px, py, pz, 2.8 * Math.min(1.2, sz)); });
          S.piece(id + 'n', id);
          S.box('nori', [x, by + Ho * 0.2, z], [Wd * 0.38, Ho * 0.2 + 0.6, D + 1.4], 0.8, '#1f3a2b', 0.4);
        }
        if (kind === 2) nigiri(0, 0, Math.round(p.topping), 'n0');
        else if (kind === 3) onigiri(0, 0, 'o0');
        else { // platter: two nigiri and an onigiri on the board; maki rolls are added as shells after
          nigiri(-52 * sz, -13 * sz, Math.round(p.topping), 'n0');
          nigiri(-48 * sz, 14 * sz, (Math.round(p.topping) + 1) % 5, 'n1');
          onigiri(-12 * sz, 0, 'o0');
        }
        S.run();
        S.addTo(sc);
        if (board) {
          var Rm = 11 * sz, Hm = 15 * sz;
          for (i = 0; i < 3; i++) {
            var mx = 26 * sz + (i % 2) * 25 * sz, mz = (i - 1) * 21 * sz;
            makiRoll(sc, { x: mx, z: mz, R: Rm, H: Hm, inside: i === 1, fills: i === 1 ? [2, 1] : fills, grain: p.grain, sesame: 30, seed: p.seed + i, body: 'b' });
          }
          // everything stands on the board: lift it all onto the board's top, then add the board
          var seen = [];
          sc.order.forEach(function (nm) { sc.groups[nm].forEach(function (a) { if (seen.indexOf(a) >= 0) return; seen.push(a); for (var q = 1; q < a.length; q += 3) a[q] += lift - 0.4; }); });
          var bp = [], bw = 80 * sz, bd = 36 * sz, rc = 4 * sz;
          [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(function (cq, ci) { for (var m = 0; m <= 6; m++) { var aa = (ci + m / 6) * Math.PI / 2; bp.push([cq[0] * (bw - rc) + Math.cos(aa) * rc, cq[1] * (bd - rc) + Math.sin(aa) * rc]); } });
          sc.add('board', 'b', flatShape(bp, -6 * sz, 0, 0, 0, lift, 0.8), '#c08a50');
        }
        return finishSculpt(sc, 1, S);
      }

      var FILL_OPTS = ['Salmon', 'Cucumber', 'Avocado', 'Tamago', 'Tuna', 'Crab'];
      var SUSHI_PARAMS = [
        { group: 'Sushi', key: 'piece', label: 'Sushi', unit: '', min: 0, max: 4, step: 1, value: 0, options: ['Maki roll', 'Inside-out roll', 'Nigiri', 'Onigiri', 'Platter on a board'] },
        { group: 'Sushi', key: 'size', label: 'Size', unit: '×', min: 0.7, max: 1.8, step: 0.05, value: 1 },
        { group: 'Sushi', key: 'width', label: 'Width', unit: '×', min: 0.8, max: 1.3, step: 0.01, value: 1 },
        { group: 'Sushi', key: 'tall', label: 'Height', unit: '×', min: 0.7, max: 1.4, step: 0.01, value: 1 },
        { group: 'Sushi', key: 'count', label: 'Rolls in a row', unit: '', min: 1, max: 5, step: 1, value: 1, slider: true, showIf: function (q) { return q.piece <= 1; } },
        { group: 'Fillings and toppings', key: 'fill1', label: 'Filling', unit: '', min: 0, max: 5, step: 1, value: 0, options: FILL_OPTS, showIf: function (q) { return q.piece <= 1 || q.piece === 4; } },
        { group: 'Fillings and toppings', key: 'fill2', label: 'Second filling', unit: '', min: 0, max: 6, step: 1, value: 2, options: ['None'].concat(FILL_OPTS), showIf: function (q) { return q.piece <= 1 || q.piece === 4; } },
        { group: 'Fillings and toppings', key: 'fill3', label: 'Third filling', unit: '', min: 0, max: 6, step: 1, value: 0, options: ['None'].concat(FILL_OPTS), showIf: function (q) { return q.piece <= 1 || q.piece === 4; } },
        { group: 'Fillings and toppings', key: 'topping', label: 'Nigiri topping', unit: '', min: 0, max: 4, step: 1, value: 0, options: ['Salmon', 'Tuna', 'Shrimp', 'Tamago', 'Eel'], showIf: function (q) { return q.piece === 2 || q.piece === 4; } },
        { group: 'Fillings and toppings', key: 'droop', label: 'Topping drape', unit: '×', min: 0, max: 1.4, step: 0.05, value: 0.8, showIf: function (q) { return q.piece === 2 || q.piece === 4; } },
        { group: 'Fillings and toppings', key: 'sesame', label: 'Sesame seeds', unit: '', min: 0, max: 80, step: 2, value: 34, showIf: function (q) { return q.piece === 1; } },
        { group: 'Rice', key: 'grain', label: 'Rice grain texture', unit: '×', min: 0, max: 1.5, step: 0.05, value: 1 },
        { group: 'Rice', key: 'seed', label: 'Shuffle', unit: '', min: 1, max: 40, step: 1, value: 2, slider: true }
      ];

      window.MM_GENERATOR = {
        code: 'MM-144',
        category: 'FOOD // SUSHI',
        title: 'Sushi Bar',
        fileName: 'Sushi',
        defaultColor: '#f8f5ee',
        palette: SUSHI_PALETTE,
        partNames: { rice: 'Rice', nori: 'Nori', salmon: 'Salmon', cucumber: 'Cucumber', avocado: 'Avocado', tamago: 'Tamago', tuna: 'Tuna', crab: 'Crab', sesame: 'Sesame', shrimp: 'Shrimp', eel: 'Eel', fatlines: 'Salmon stripes', shrimpbands: 'Shrimp stripes', glazelines: 'Eel glaze', belt: 'Nori belt', tail: 'Shrimp tail', board: 'Serving board' },
        parameters: SUSHI_PARAMS,
        presets: makePresets(SUSHI_PARAMS, [
          ['Default salmon avocado maki', {}],
          ['Cucumber maki row', { count: 3, fill1: 1, fill2: 0 }],
          ['California inside-out', { piece: 1, fill1: 5, fill2: 3, fill3: 2 }],
          ['Salmon nigiri', { piece: 2, topping: 0 }],
          ['Tuna nigiri', { piece: 2, topping: 1 }],
          ['Shrimp nigiri', { piece: 2, topping: 2 }],
          ['Tamago nigiri', { piece: 2, topping: 3, droop: 0.2 }],
          ['Onigiri', { piece: 3 }],
          ['Sushi platter', { piece: 4 }]
        ]),
        sculpt: sculptModule([{ id: 'board', label: 'Board', section: 'Sushi' }, { id: 'n0', label: 'Nigiri', section: 'Sushi' }, { id: 'n1', label: 'Second nigiri', section: 'Sushi' }, { id: 'n0t', label: 'Topping', section: 'Sushi' }, { id: 'n1t', label: 'Second topping', section: 'Sushi' }, { id: 'o0', label: 'Onigiri', section: 'Sushi' }, { id: 'o0n', label: 'Nori', section: 'Sushi' }]),
        build: buildSushi
      };
