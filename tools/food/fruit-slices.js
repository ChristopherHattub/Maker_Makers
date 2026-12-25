      // -----------------------------------------------------------------------
      // Fruit Slices: citrus wheels, kiwi, watermelon and apple slices, whole or cut, with a glass-rim notch
      // Every layer is a flat closed shell on the bed (rind, pith, pulp segments, seeds), each starting higher than
      // the one under it, so it prints with no supports and colours change cleanly by layer.
      // -----------------------------------------------------------------------
      var FRUIT_PALETTE = foodPalette([
        ['Orange Peel', '#f28c28'], ['Lemon Peel', '#f7d51d'], ['Lime Peel', '#3f9b3a'], ['Pith White', '#fff4df'],
        ['Juicy Pulp', '#ffa53a'], ['Melon Red', '#ef4b5a'], ['Kiwi Green', '#7cbf3a'], ['Seed Black', '#1f1a17']
      ]);
      // per fruit: rind / pith / pulp colours, rind and pith widths (fraction of radius), segments, seed colour, oval squash
      var FRUITS = [
        { name: 'orange', rind: '#f28c28', pith: '#fff4df', pulp: '#ffa53a', rw: 0.07, pw: 0.05, seg: 10, seed: '#f4e7c1', kind: 'citrus' },
        { name: 'lemon', rind: '#f7d51d', pith: '#fffbe6', pulp: '#fbe36b', rw: 0.06, pw: 0.05, seg: 9, seed: '#f4ecc8', kind: 'citrus', oval: 0.92 },
        { name: 'lime', rind: '#3f9b3a', pith: '#eef8dc', pulp: '#a6d96a', rw: 0.05, pw: 0.035, seg: 10, seed: '#eef3c9', kind: 'citrus' },
        { name: 'grapefruit', rind: '#f6a96b', pith: '#fff1e6', pulp: '#f2727f', rw: 0.07, pw: 0.07, seg: 12, seed: '#f6e6c8', kind: 'citrus' },
        { name: 'kiwi', rind: '#7a5a3a', pith: '#f3f0d0', pulp: '#7cbf3a', rw: 0.04, pw: 0, seg: 0, seed: '#1f1a17', kind: 'kiwi', oval: 0.84 },
        { name: 'watermelon', rind: '#2f7d32', pith: '#e8f5d0', pulp: '#ef4b5a', rw: 0.07, pw: 0.06, seg: 0, seed: '#1f1a17', kind: 'melon' },
        { name: 'apple', rind: '#c81e2c', pith: '#d9be7e', pulp: '#fbf1d0', rw: 0.03, pw: 0, seg: 5, seed: '#5a3416', kind: 'apple' }
      ];
      var CUTS = [TAU, Math.PI, Math.PI / 2, TAU / 6];

      function buildFruitSlice(p) {
        var sc = new Scene(), F = FRUITS[Math.round(p.fruit)], R = p.size / 2, T = p.thick, sz = R / 30, cut = CUTS[Math.round(p.cut)];
        var whole = cut > TAU - 1e-6, a0 = whole ? 0 : -cut / 2, a1 = whole ? TAU : cut / 2, n = Math.round(p.count), i;
        var sq = F.oval || 1, rw = R * F.rw * p.rind, pw = R * F.pw * p.pith;
        // outline radius at angle a (ovals for lemon and kiwi, a soft five-lobe apple)
        function edge(a) {
          var e = 1 / Math.sqrt(Math.pow(Math.cos(a), 2) + Math.pow(Math.sin(a) / sq, 2));
          if (F.kind === 'apple') e *= 1 + 0.035 * Math.cos(5 * a + 0.3);
          return R * e;
        }
        // glass-rim notch: a slot cut in from the rind at angle 0 (whole wheels) or along the middle of a piece
        var nDepth = p.notch > 0 ? R * 0.45 : 0, nHalf = p.notch / 2, nAng = whole ? Math.PI / 2 : 0;
        function clip(a, r) { // the furthest radius allowed at world angle a
          if (!nDepth) return r;
          var d = Math.abs(Math.atan2(Math.sin(a - nAng), Math.cos(a - nAng)));
          if (d > Math.PI / 2) return r;
          var inner = edge(nAng) - nDepth;
          return Math.sin(d) * r < nHalf + 0.01 ? Math.min(r, Math.max(inner, 0)) : r;
        }
        var na = Math.max(24, Math.round(240 * cut / TAU / Math.sqrt(n))), rings = Math.max(10, Math.round(22 / Math.sqrt(n)));
        var floorY = T * 0.35, pithTop = T * 0.72, pulpBase = pithTop - 0.3;

        function piece(ox, oz, k) {
          var rnd = foodRng(p.seed + k * 17);
          function add(name, solid, color) { sc.add(name, 'p' + k, solid, color); }
          var ringsRind = [0, 0.5];
          for (i = 0; i <= 6; i++) ringsRind.push(1 - (F.rw * p.rind) * (1 - i / 6));
          // rind: a low floor across the slice rising to the full-height peel, rounded over the top edge
          add('rind', polarSolid(ox, oz, function (a) { return clip(a, edge(a)); }, a0, a1, 0, function (r, a, f) {
            var inner = 1 - (F.rw * p.rind) * 1.0;
            if (f < inner - 1e-3) return floorY;
            var u = (f - inner) / (1 - inner);
            return T - 0.5 * Math.pow(Math.max(0, u - 0.5) * 2, 2);
          }, ringsRind.map(function (f) { return Math.min(f, 1); }).filter(function (f, j, arr) { return j === 0 || f > arr[j - 1]; }), na), F.rind);
          // pith (citrus and melon): a white layer over the floor; citrus shows it as membranes between segments
          var innerR = function (a) { return clip(a, edge(a) - rw + 0.25); };
          if (F.kind === 'citrus' || F.kind === 'melon') {
            var band = F.kind === 'melon' ? T - 0.25 : pithTop;
            var Ri = R - rw + 0.25, fb = Math.max(0.3, (Ri - pw - 0.25) / Ri), pr = foodRings(6).map(function (f) { return f * fb; }).concat([(Ri - pw + 0.25) / Ri, 1]);
            add('pith', polarSolid(ox, oz, innerR, a0, a1, floorY - 0.3, function (r, a, f) { return f > fb + 1e-4 ? band : pithTop; }, pr, na), F.pith);
          }
          if (F.kind === 'citrus') citrus(ox, oz, add, rnd);
          else if (F.kind === 'melon') melon(ox, oz, add, rnd);
          else if (F.kind === 'kiwi') kiwi(ox, oz, add, rnd);
          else apple(ox, oz, add, rnd);
        }

        // citrus: segments shrunk away from each radial membrane, domed and covered in juice vesicles
        function citrus(ox, oz, add, rnd) {
          var N = Math.round(p.segments), span = TAU / N, kN = whole ? N : Math.max(1, Math.round(N * cut / TAU)), sspan = cut / kN;
          var memb = (0.6 + 0.9 * p.membrane) * sz, Rp = function (a) { return edge(a) - rw - pw; }, core = 2.2 * sz * p.membrane;
          var seedsLeft = Math.round(p.seeds);
          for (var s = 0; s < kN; s++) {
            var m = a0 + (s + 0.5) * sspan, half = sspan / 2, sh = memb / 2 / Math.sin(Math.min(half, 1.2)) + core;
            var cx = ox + Math.cos(m) * sh, cz = oz + Math.sin(m) * sh;
            var Rs = function (a) { // reach from the shifted centre to the segment's outer circle
              var d = a - m, rp = Rp(m) - memb * 0.4, rr = -sh * Math.cos(d) + Math.sqrt(Math.max(0, rp * rp - sh * sh * Math.sin(d) * Math.sin(d)));
              var rx = Math.cos(a) * rr + cx - ox, rz = Math.sin(a) * rr + cz - oz;
              return Math.max(0.5, Math.min(rr, clip(Math.atan2(rz, rx), Math.hypot(rx, rz)) - sh * Math.cos(d)));
            };
            var puff = p.puff * T * 0.25, juice = 0.3 * sz * p.juice;
            var top = function (r, a, f) {
              var u = Math.abs((a - m) / half), dome = (1 - Math.pow(u, 6)) * Math.sqrt(Math.max(0, 1 - Math.pow(f, 8))) * Math.min(1, f * 3 + 0.25);
              var ves = juice * Math.max(0, Math.sin(f * 14 + s) * Math.cos(u * 7 + f * 3)) ;
              return pithTop + 0.35 + puff * dome + ves;
            };
            add('pulp', polarSolid(cx, cz, Rs, m - half + 1e-3, m + half - 1e-3, pulpBase, top, foodRings(rings, 0.4), Math.max(8, Math.round(na / kN))), F.pulp);
            // a seed or two near the inner end of some segments
            if (seedsLeft > 0 && rnd() < 0.75) {
              seedsLeft--;
              var f0 = 0.48 + rnd() * 0.14, rr0 = Rs(m) * f0, x = cx + Math.cos(m) * rr0, z = cz + Math.sin(m) * rr0;
              var sl = 1.6 * sz, sr = 1.0 * sz, sy = top(rr0, m, f0) - sr * 0.75, tx = -Math.sin(m), tz = Math.cos(m); // laid across the segment, along the level crest of its dome
              if (2 * (rr0 + sh) * Math.sin(half * 0.6) < 2 * (sl + sr)) continue; // segment too narrow there for a seed
              add('seeds', sweep([[x - tx * sl, sy, z - tz * sl, sr], [x + tx * sl, sy, z + tz * sl, sr]], { seg: 8, per: 2, floor: 0 }), F.seed);
            }
          }
        }
        // watermelon: grainy red flesh inside the white rind, with teardrop seeds in a ring
        function melon(ox, oz, add, rnd) {
          var Rf = function (a) { return clip(a, edge(a) - rw - pw + 0.25); }, grain = 0.35 * sz * p.juice;
          var top = function (r, a) { var x = Math.cos(a) * r, z = Math.sin(a) * r; return T + 0.2 + grain * grainBump(x + ox, 0, z + oz, 2.4 * sz); };
          add('pulp', polarSolid(ox, oz, Rf, a0, a1, pithTop - 0.3, top, foodRings(rings, 0.3), na), F.pulp);
          var ns = Math.round(p.seeds * 2.5 * (a1 - a0) / TAU * (whole ? 1 : 2.5)), tries = 0, put = [];
          while (put.length < ns && tries++ < ns * 20) {
            var a = a0 + 0.1 + rnd() * (a1 - a0 - 0.2), r = edge(a) * (0.42 + rnd() * 0.3), x = Math.cos(a) * r, z = Math.sin(a) * r;
            if (put.some(function (q) { return Math.hypot(q[0] - x, q[1] - z) < 5 * sz; })) continue;
            put.push([x, z]);
            add('seeds', foodCapsule({ p: [ox + x, top(r, a), oz + z], n: [0, 1, 0] }, 2.2 * sz, 0.75 * sz, a + (rnd() - 0.5) * 0.5, 0.5), F.seed);
          }
        }
        // kiwi: green flesh with soft rays, a cream core and a ring of black seeds
        function kiwi(ox, oz, add, rnd) {
          var Rf = function (a) { return clip(a, edge(a) - rw + 0.25); }, ray = 0.3 * sz * p.juice;
          add('pulp', polarSolid(ox, oz, Rf, a0, a1, floorY - 0.3, function (r, a, f) { return T - 0.2 + ray * Math.max(0, Math.sin(a * 46)) * Math.min(1, f * 2); }, foodRings(rings, 0.3), na), F.pulp);
          var coreR = function (a) { return edge(a) * 0.2 * p.membrane; };
          add('core', polarSolid(ox, oz, coreR, a0, a1, T - 0.6, function (r, a, f) { return T + 0.35 - 0.3 * f * f; }, foodRings(6), na), F.pith);
          var ns = Math.round(p.seeds * 4);
          for (var s = 0; s < ns; s++) {
            var a = a0 + ((s + 0.5) / ns) * (a1 - a0), r = edge(a) * (0.27 + 0.13 * rnd()) * Math.max(0.8, p.membrane);
            if (!whole && (a < a0 + 0.08 || a > a1 - 0.08)) continue;
            add('seeds', foodCapsule({ p: [ox + Math.cos(a) * r, T - 0.2, oz + Math.sin(a) * r], n: [0, 1, 0] }, 2.2 * sz, 0.7 * sz, a, 0.5), F.seed);
          }
        }
        // apple: cream flesh, a five-point core star and seeds in its pockets
        function apple(ox, oz, add, rnd) {
          var Rf = function (a) { return clip(a, edge(a) - rw + 0.25); };
          add('pulp', polarSolid(ox, oz, Rf, a0, a1, floorY - 0.3, function () { return T - 0.15; }, foodRings(8, 0.3), na), F.pulp);
          var star = function (a) { return R * (0.12 + 0.2 * Math.pow(Math.abs(Math.cos(a * 2.5 + 0.15)), 3)) * p.membrane; };
          add('core', polarSolid(ox, oz, star, a0, a1, T - 0.5, function () { return T + 0.25; }, foodRings(6), na), F.pith);
          if (p.seeds > 0) for (var s = 0; s < 5; s++) { // one seed in each point of the star
            var a = (s * Math.PI - 0.15) / 2.5, r = R * 0.2 * p.membrane;
            if (!whole && (Math.cos(a) < Math.cos(cut / 2 - 0.12))) continue;
            add('seeds', foodCapsule({ p: [ox + Math.cos(a) * r, T + 0.25, oz + Math.sin(a) * r], n: [0, 1, 0] }, 3.6 * sz, 1.2 * sz, a, 0.5), F.seed);
          }
        }

        var cols = Math.min(n, 3), gapX = 2 * R + 4;
        for (var k = 0; k < n; k++) piece((k % cols) * gapX, Math.floor(k / cols) * gapX, k);
        return sc.entries();
      }

      var FRUIT_PARAMS = [
        { group: 'Fruit', key: 'fruit', label: 'Fruit', unit: '', min: 0, max: 6, step: 1, value: 0, options: ['Orange', 'Lemon', 'Lime', 'Pink grapefruit', 'Kiwi', 'Watermelon', 'Apple'] },
        { group: 'Fruit', key: 'cut', label: 'Cut', unit: '', min: 0, max: 3, step: 1, value: 0, options: ['Whole wheel', 'Half', 'Quarter', 'Wedge (a sixth)'] },
        { group: 'Fruit', key: 'size', label: 'Diameter', unit: ' mm', min: 30, max: 160, step: 1, value: 70 },
        { group: 'Fruit', key: 'thick', label: 'Slice thickness', unit: ' mm', min: 3, max: 14, step: 0.1, value: 5 },
        { group: 'Fruit', key: 'count', label: 'Slices on the bed', unit: '', min: 1, max: 6, step: 1, value: 1, slider: true },
        { group: 'Fruit', key: 'notch', label: 'Glass-rim slot width (0 = none)', unit: ' mm', min: 0, max: 6, step: 0.1, value: 0 },
        { group: 'Inside', key: 'rind', label: 'Peel thickness', unit: '×', min: 0.5, max: 2, step: 0.05, value: 1 },
        { group: 'Inside', key: 'pith', label: 'White pith', unit: '×', min: 0, max: 2.5, step: 0.05, value: 1 },
        { group: 'Inside', key: 'segments', label: 'Citrus segments', unit: '', min: 6, max: 16, step: 1, value: 10, slider: true },
        { group: 'Inside', key: 'membrane', label: 'Membranes and core', unit: '×', min: 0.6, max: 1.8, step: 0.05, value: 1 },
        { group: 'Inside', key: 'puff', label: 'Segment puff', unit: '×', min: 0, max: 2, step: 0.05, value: 1 },
        { group: 'Inside', key: 'juice', label: 'Juicy texture', unit: '×', min: 0, max: 2, step: 0.05, value: 1 },
        { group: 'Inside', key: 'seeds', label: 'Seeds', unit: '', min: 0, max: 12, step: 1, value: 3, slider: true },
        { group: 'Inside', key: 'seed', label: 'Shuffle', unit: '', min: 1, max: 40, step: 1, value: 4, slider: true }
      ];

      window.MM_GENERATOR = {
        code: 'MM-149',
        category: 'FOOD // FRUIT',
        title: 'Fruit Slices',
        fileName: 'Fruit_Slice',
        defaultColor: '#f28c28',
        palette: FRUIT_PALETTE,
        partNames: { rind: 'Peel', pith: 'Pith', pulp: 'Flesh', core: 'Core', seeds: 'Seeds' },
        parameters: FRUIT_PARAMS,
        presets: makePresets(FRUIT_PARAMS, [
          ['Default orange wheel', {}],
          ['Lemon wheel garnish (glass slot)', { fruit: 1, size: 55, thick: 4, notch: 3, segments: 9, seeds: 2 }],
          ['Lime wedges x3', { fruit: 2, size: 50, thick: 4.5, cut: 2, count: 3, seeds: 0 }],
          ['Pink grapefruit half', { fruit: 3, size: 95, cut: 1, segments: 12, pith: 1.2, seeds: 2 }],
          ['Kiwi slice', { fruit: 4, size: 55, thick: 5, seeds: 9 }],
          ['Watermelon wedge', { fruit: 5, size: 150, thick: 9, cut: 3, seeds: 5 }],
          ['Apple ring', { fruit: 6, size: 70, thick: 5 }],
          ['Orange slices x6', { count: 6, size: 45, thick: 4, seeds: 1, seed: 9 }]
        ]),
        build: buildFruitSlice
      };
