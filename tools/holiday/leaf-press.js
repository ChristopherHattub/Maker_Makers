      var AUTUMN = [['#d7431f', '#f28c28', '#fdd06a'], ['#c98a45', '#e8b45a', '#6b4226'], ['#e8b020', '#ffe27a', '#b5761a'], ['#4f8a3a', '#9ccb5a', '#fdf1d6'], ['#8a2f2a', '#c8453a', '#f3c98a'], ['#6d3fb0', '#b79cf0', '#fdf1d6']];
      var PAINTS = { cLeaf: /^leaf$/, cGlow: /^(glow|badge)$/, cVeins: /^veins$/, cCoaster: /^coaster$/ };
      //#sculpts leaf-maple leaf-oak leaf-plain acorn acorn-cap pumpkin-squat stem-curly tail-feather wheat sunflower corn-cob corn-husk apple mushroom robin grapes
      // Leaf outlines, 1 unit from the middle to the tip, stem at the bottom: right half from the tip down, plus the veins.
      var LEAVES = [
        { name: 'Maple', base: -0.4, half: [[0, 1], [0.075, 0.82], [0.18, 0.84], [0.15, 0.68], [0.26, 0.67], [0.16, 0.36], [0.35, 0.47], [0.38, 0.62], [0.49, 0.56], [0.6, 0.67], [0.63, 0.52], [0.87, 0.52], [0.76, 0.38], [0.83, 0.25], [0.6, 0.17], [0.35, 0.05], [0.52, 0.03], [0.6, -0.06], [0.76, -0.09], [0.6, -0.2], [0.57, -0.32], [0.35, -0.3], [0.12, -0.36], [0.03, -0.42]], veins: [[[0, -0.4], [0, 0.86]], [[0, -0.38], [0.34, 0.12], [0.72, 0.44]], [[0, -0.38], [0.3, -0.18], [0.6, -0.12]], [[0, 0.32], [0.13, 0.6]], [[0, 0.08], [0.1, 0.26]], [[0.34, 0.12], [0.44, 0.44]], [[0.34, 0.12], [0.66, 0.24]]] },
        { name: 'Oak', base: -0.62, soft: true, half: [[0, 1], [0.15, 0.93], [0.2, 0.78], [0.12, 0.67], [0.29, 0.63], [0.38, 0.48], [0.31, 0.35], [0.15, 0.31], [0.35, 0.25], [0.47, 0.08], [0.39, -0.07], [0.16, -0.09], [0.3, -0.18], [0.35, -0.33], [0.24, -0.45], [0.1, -0.5], [0.04, -0.62]], veins: [[[0, -0.6], [0, 0.86]], [[0, 0.32], [0.28, 0.5]], [[0, -0.08], [0.36, 0.1]], [[0, -0.46], [0.25, -0.31]], [[0, 0.66], [0.12, 0.8]]] },
        { name: 'Birch', base: -0.62, teeth: 11, wide: 0.6, veins: null },
        { name: 'Ginkgo', base: -0.55, fan: true, veins: null },
        { name: 'Beech', base: -0.7, teeth: 0, wide: 0.46, veins: null }
      ];
      function leafShape(kind, S, notch) { // { g, veins: [[[x, y], ...]], base }
        var L = LEAVES[kind], half = L.half, veins = L.veins, i;
        if (L.fan) {
          half = []; for (i = 0; i <= 26; i++) { var a = 0.03 + i / 26 * 1.16, r = 1.42 * (1 - 0.16 * Math.exp(-a * a * 260)) * (1 + 0.022 * Math.sin(a * 24)) * (1 - 0.05 * a); half.push([Math.sin(a) * r, L.base + Math.cos(a) * r]); }
          half.push([0.42, L.base + 0.22], [0.05, L.base]);
          veins = [0, 0.2, 0.42, 0.66, 0.92].slice(1).concat([0.08]).map(function (a) { return [[0, L.base + 0.05], [Math.sin(a) * 0.62, L.base + Math.cos(a) * 0.62 + 0.0], [Math.sin(a) * 1.24, L.base + Math.cos(a) * 1.24]]; });
        } else if (!half) {
          half = []; var n = L.teeth || 24;
          for (i = 0; i <= n; i++) { var t = i / n, w = L.wide * Math.pow(Math.sin(Math.PI * Math.pow(1 - t, 0.62)), 0.9), y = lerp(1, L.base, t); half.push([w, y]); if (L.teeth && i < n) half.push([Math.max(L.wide * Math.pow(Math.sin(Math.PI * Math.pow(1 - (i + 0.8) / n, 0.62)), 0.9) - 0.045 * notch, 0.01), lerp(1, L.base, (i + 0.72) / n)]); }
          veins = [[[0, L.base], [0, 0.88]]];
          for (i = 1; i <= 6; i++) { var v = L.base + (1 - L.base) * (i - 0.35) / 7.2, q = (1 - v - 0.24) / (1 - L.base), ww = L.wide * Math.pow(Math.sin(Math.PI * Math.pow(clamp(1 - q, 0, 1), 0.62)), 0.9); veins.push([[0, v], [ww * 0.5, v + 0.1], [ww * 0.84, v + 0.23]]); }
        }
        var line = L.soft ? curve(half, 5) : half, pts = line.concat(line.slice(1, -1).reverse().map(function (q) { return [-q[0], q[1]]; }));
        return { g: poly2(pts.map(function (q) { return [q[0] * S, q[1] * S]; })), base: L.base * S, veins: veins.map(function (v) { return v.map(function (q) { return [q[0] * S, q[1] * S]; }); }) };
      }
      function buildLeaf(p, F) {
        var C = AUTUMN[p.scheme], S = p.leafSize / 1.75, L = leafShape(p.leaf, S, p.serr / 100), B = S * 1.6, box = [-B, -B - 14, B, B + 14], c = 0.3, w = p.veinW, t = p.thick, i;
        var near = function (f) { return baked(f, box[0], box[1], box[2], box[3], 0.25); }, g = off2(near(L.g), 0.4), veins = [];
        L.veins.forEach(function (v, k) { [1, -1].forEach(function (s) { if (s < 0 && !v.some(function (q) { return q[0]; })) return; veins.push(line2(v.map(function (q, j) { return [q[0] * s, q[1], lerp(w / 2 * (k ? 0.8 : 1.15), w / 2 * 0.55, j / (v.length - 1))]; }))); }); });
        var vein = near(union2.apply(null, veins)), stem = near(line2([[0, L.base + S * 0.1, w * 0.7], [S * 0.03, L.base - S * 0.16, w * 0.75], [S * 0.1, L.base - S * 0.34, w * 0.95]]));
        if (p.mode === 0) { // ornament
          var hole = [0, S + 1.6 + (p.leaf === 3 ? -S * 0.32 : 0)], tab = move2(disc2(p.loopR), hole[0], hole[1]), ho = move2(disc2(p.loopR - 2.1), hole[0], hole[1]);
          if (p.leaf === 3) { tab = move2(disc2(p.loopR), 0, S * 0.6); ho = move2(disc2(p.loopR - 2.1), 0, S * 0.6); }
          F.plate('leaf', minus2(union2(g, stem, p.loop ? tab : g), p.loop ? ho : function () { return 9; }), 0, t, C[0], { box: box, cell: c, soft: 0.8 });
          var glow = off2(g, -S * 0.085), dots = p.loop ? minus2(glow, off2(ho, 1.6)) : glow;
          var puffy = p.look === 1, ph = S * 0.06, pillow = puffed(dots, t, ph, S * 0.2), wide = [-S * 1.15, -S * 1.3, S * 1.15, S * 1.1];
          if (puffy) { // a soft pillow, with the veins running over it
            F.solid('glow', pillow, C[1], { box: wide, top: t + ph + 0.6, bed: t - 0.4, cell: 0.4, free: true });
            var vs = meet2(union2(p.loop ? minus2(vein, off2(ho, 1.2)) : vein, stem), union2(off2(g, -0.7), stem));
            F.solid('veins', function (x, y, z) { var d = vs(x, y); return d > 1 ? d : Math.max(d, Math.min(pillow(x, y, z) - 0.7, z - t - 0.6), t - 0.4 - z); }, C[2], { box: wide, top: t + ph + 1.4, bed: t - 0.4, cell: 0.32, free: true });
          }
          else if (p.glow) F.plate('glow', dots, t - 0.6, t + 0.5, C[1], { box: box, cell: c });
          if (!puffy) F.plate('veins', meet2(union2(p.loop ? minus2(vein, off2(ho, 1.2)) : vein, stem), union2(off2(g, -0.7), stem)), t - 0.6, t + 0.5 + p.veinH * 0.6, C[2], { box: box, cell: 0.22 });
          var hi = t + (puffy ? ph + 0.7 : 0.5 + p.veinH * 0.6), cyy = p.leaf === 3 ? S * 0.1 : p.leaf ? S * 0.12 : S * 0.06, br = S * (p.leaf === 0 ? 0.3 : p.leaf === 3 ? 0.36 : 0.27);
          if (p.deco && (puffy || p.deco < 3)) F.plate('badge', move2(disc2(br), 0, cyy), t - 0.4, hi + 0.5, C[1], { box: [-br - 1, cyy - br - 1, br + 1, cyy + br + 1], cell: 0.25, soft: 0.4 });
          if (p.deco === 1 || p.deco === 2) F.face(p.deco === 1 ? 1 : 3, 0, cyy + br * 0.12, br * 0.42, hi + 0.5);
          if (p.deco > 2) reliefOn(F, [12, 1, 2, 7, 11, 10][p.deco - 3], [[0, cyy, 0]], br / (puffy ? 14 : 11.5), puffy ? hi + 0.5 : hi - 0.5);
          F.stuck(p, t + 0.5, off2(g, -0.6), 1 + p.veinH * 0.6);
        } else if (p.mode === 1) { // coaster
          var R = p.discR / 2, k = Math.min(1, R * 0.8 / S), sg = move2(g, 0, p.leaf === 3 ? -S * k * 0.1 : -S * k * 0.05, 0, k), sv = move2(meet2(vein, off2(g, -0.8)), 0, p.leaf === 3 ? -S * k * 0.1 : -S * k * 0.05, 0, k), ss = move2(stem, 0, -S * k * 0.05, 0, k), b2 = [-R - 2, -R - 2, R + 2, R + 2];
          F.plate('coaster', disc2(R), 0, t, C[2], { box: b2, cell: 0.4, soft: 0.8 });
          if (p.lip) F.plate('rim', ring2(R - 2, 4), t - 0.5, t + 2, C[0], { box: b2, cell: 0.4, soft: 0.8 });
          F.plate('leaf', meet2(union2(sg, ss), disc2(R - 5)), t - 0.5, t + 0.9, C[0], { box: b2, cell: 0.25 });
          if (p.glow) F.plate('glow', off2(sg, -S * k * 0.09), t, t + 1.3, C[1], { box: b2, cell: 0.25 });
          F.plate('veins', sv, t, t + 1.4 + p.veinH * 0.4, C[2], { box: b2, cell: 0.22 });
        } else { // cookie stamp: a mirrored picture that stands up, with a knob printed beside it
          var m = function (f) { return function (x, y) { return f(-x, y); }; }, out = off2(m(g), 3.5), b3 = [-B - 6, -B - 6, B + 6, B + 6];
          F.plate('stamp', out, 0, t + 1, C[1], { box: b3, cell: 0.35, soft: 0.5 });
          F.plate('leaf', minus2(m(g), off2(m(g), -1.5)), t + 0.5, t + 5, C[0], { box: b3, cell: 0.25 });
          F.plate('veins', meet2(m(vein), m(g)), t + 0.5, t + 4, C[0], { box: b3, cell: 0.22 });
          F.turned('knob', [[11, 0], [11, 3], [6, 8], [5.4, 13], [8.6, 18], [10, 23], [8.8, 27], [6, 29], [0.01, 29.6]], B * 0.95 + 14, 0, C[1]);
        }
      }
      //#page
      flatPage({
        code: 'MM-019', category: 'FALL // LEAVES', title: 'Leaf Press Ornament', fileName: 'Leaf_Press', minFrame: 70,
        partNames: Object.assign({}, RELIEF_PARTS, { badge: 'Face', leaf: 'Leaf', glow: 'Leaf middle', veins: 'Veins and stem', coaster: 'Coaster', rim: 'Rim', stamp: 'Stamp back', knob: 'Handle (glue on)' }),
        styles: { hint: 'Pick a leaf, colors and who sits on it', cats: [{ key: 'leaf', label: 'Leaves' }, { key: 'scheme', label: 'Colors' }, { key: 'deco', label: 'On the leaf', with: { mode: 0 }, show: function (p) { return p.mode === 0; } }, { key: 'look', label: 'Style', with: { mode: 0 }, show: function (p) { return p.mode === 0; } }, { key: 'mode', label: 'Make', view: [20, 52] }] },
        paints: [['Leaf', 'cLeaf'], ['Middle', 'cGlow'], ['Veins', 'cVeins'], ['Coaster', 'cCoaster']],
        stickers: { on: /./, sizes: [3, 18, 7], shapes: [['dot', 'Dot'], ['heart', 'Heart'], ['star', 'Star'], ['flower', 'Flower']], show: function (p) { return p.mode === 0; } },
        parameters: [
          opt('Leaf', 'deco', 'On the leaf', ['Nothing', 'Sparkly face', 'Happy face', 'Ladybug', 'Acorn', 'Pumpkin', 'Sunflower', 'Robin', 'Mushroom'], 0, function (p) { return p.mode === 0; }), opt('Leaf', 'look', 'Style', ['Pressed', 'Puffy'], 0, function (p) { return p.mode === 0; }),
          opt('Leaf', 'leaf', 'Leaf', LEAVES.map(function (l) { return l.name; }), 0), opt('Leaf', 'mode', 'Make', ['Ornament', 'Coaster', 'Cookie stamp'], 0), opt('Leaf', 'scheme', 'Colors', ['Red maple', 'Bronze', 'Gold', 'Green', 'Burgundy', 'Plum'], 0), num('Leaf', 'leafSize', 'Leaf size', 35, 120, 75, 'mm', 1), num('Leaf', 'thick', 'Thickness', 1.6, 6, 2.6, 'mm', 0.2), num('Leaf', 'serr', 'Jagged edge', 0, 160, 100, '%', 10, function (p) { return p.leaf === 2; }), opt('Leaf', 'glow', 'Two-tone leaf', ['Off', 'On'], 1, function (p) { return p.mode < 2; }),
          num('Veins', 'veinW', 'Vein width', 0.8, 3, 1.5, 'mm', 0.1), num('Veins', 'veinH', 'Vein height', 0.6, 2.5, 1.2, 'mm', 0.1),
          opt('Ornament and coaster', 'loop', 'Hanging loop', ['Off', 'On'], 1, function (p) { return p.mode === 0; }), num('Ornament and coaster', 'loopR', 'Loop size', 3.5, 8, 4.5, 'mm', 0.5, function (p) { return p.mode === 0 && p.loop; }), num('Ornament and coaster', 'discR', 'Coaster width', 70, 120, 92, 'mm', 1, function (p) { return p.mode === 1; }), opt('Ornament and coaster', 'lip', 'Coaster rim', ['Flat', 'Rim'], 1, function (p) { return p.mode === 1; })
        ],
        presets: [['Red maple', {}], ['Happy maple', { deco: 2 }], ['Ladybug birch', { leaf: 2, scheme: 3, deco: 3 }], ['Puffy oak', { leaf: 1, scheme: 1, look: 1, deco: 4 }], ['Robin on a leaf', { scheme: 2, deco: 7 }], ['Sunflower ginkgo', { leaf: 3, scheme: 3, deco: 6 }], ['Bronze oak', { leaf: 1, scheme: 1 }], ['Golden birch', { leaf: 2, scheme: 2 }], ['Ginkgo fan', { leaf: 3, scheme: 2, leafSize: 70 }], ['Maple coaster', { mode: 1, scheme: 4 }], ['Oak coaster', { mode: 1, leaf: 1, scheme: 3 }], ['Maple cookie stamp', { mode: 2, leafSize: 55, scheme: 1 }]]
      }, buildLeaf);
