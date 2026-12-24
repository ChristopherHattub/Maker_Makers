      var POTS = [['#cf6f43', '#e08a5c'], ['#ffc1dc', '#ffffff'], ['#8fd8f5', '#ffffff'], ['#fdf1d6', '#ffd23f'], ['#8fe0c0', '#ffffff'], ['#b79cf0', '#fdf1d6']], BLOOMS = ['#ff5a7f', '#ffd23f', '#b79cf0', '#ff9f4a', '#ffffff', '#ff8fc0'];
      function buildPot(p, draft) {
        var C = POTS[p.scheme], F = new Fig(p, draft, [-62, 62, 0, 150, -48, 48], 0.55), H = 38 * p.potH / 100, R = 26 * p.potW / 100, full = p.inside === 0, i, prof;
        if (p.shape === 0) prof = [[R * 0.72, 0], [R * 0.96, H * 0.7], [R * 1.1, H * 0.76], [R * 1.13, H], [0, H]];
        else if (p.shape === 1) prof = [[R * 0.62, 0], [R * 0.98, H * 0.26], [R * 1.08, H * 0.52], [R * 1.0, H * 0.8], [R * 0.86, H * 0.94], [R * 0.9, H], [0, H]];
        else if (p.shape === 2) prof = [[R * 0.8, 0], [R * 0.98, H * 0.5], [R * 1.1, H], [0, H]];
        else prof = [[R * 0.98, 0], [R, H * 0.1], [R, H], [0, H]];
        prof.pop(); prof.unshift([0, 0]); prof.push([prof[prof.length - 1][0], H + 14], [0, H + 14]); // carried on past the rim, so the inside can be measured from it
        var outer = lathe(prof), wall = 3, soil = H - (full ? 4.5 : H - 3);
        var ridge = p.shape === 2 ? function (x, y, z) { return 1.3 * Math.abs(Math.cos(Math.atan2(x, z) * 9)); } : p.shape === 3 ? function (x, y, z) { var a = Math.atan2(x, z) / TAU * 22, row = Math.floor(y / H * 7); return 1.1 * Math.abs(Math.sin((a + (row % 2) / 2) * Math.PI)) * Math.sqrt(Math.max(0, 1 - Math.pow(((y / H * 7) % 1) * 2 - 1, 2))); } : function () { return 0; };
        var pot = function (x, y, z) { var d = outer(x, y, z); if (d > 4) return d; var o = Math.max(d - ridge(x, y, z), y - H, -y); return Math.max(o, -Math.max(d + wall, soil - y), full || !p.drain ? -9 : 4 - Math.hypot(x, z)) * 0.85; };
        F.on('pot').add('pot', pot, C[0]);
        if (p.shape === 0) F.add('trim', function (x, y, z) { var d = outer(x, y, z); return Math.max(Math.abs(y - H * 0.88) - H * 0.035, d - 0.7, -d - 1); }, C[1], { fine: 0.45 });
        if (p.deco === 1) { F.eyes(p.eyes, R * 0.34, H * 0.42, R * 0.12); F.smile(0, H * 0.34, R * 0.13, R * 0.09, 0.65, '#33241a'); F.add('blush', any([-1, 1].map(function (s) { return F.lay(ell([0, 0, 0], [R * 0.11, R * 0.075, 0.9]), s * R * 0.56, H * 0.31); })), '#ff9dbb', { fine: 0.32 }); }
        if (p.deco === 2) { var he = baked(heart2(5), -9, -9, 9, 9, 0.25), hs = []; [-1, 0, 1].forEach(function (s) { hs.push(F.lay(pillow(he, 0.6, 1), s * R * 0.62, H * 0.38)); }); F.add('hearts', any(hs), C[1] === '#ffffff' || p.scheme === 3 ? '#ff5a7f' : '#fdf1d6', { fine: 0.35 }); }
        if (p.deco === 3) F.add('spots', function (x, y, z) { var d = outer(x, y, z); if (Math.abs(d) > 3) return 4; var row = Math.round((y - H * 0.12) / (H * 0.22)), a = (Math.atan2(x, z) / TAU + 1) * 12 + (row & 1) * 0.5; if (row < 0 || row > 2) return 4; a = (a - Math.round(a)) / 12 * TAU * Math.hypot(x, z); return Math.max(Math.hypot(a, y - H * 0.12 - row * H * 0.22) - 2, d - 0.6, -d - 1); }, C[1], { fine: 0.4 });
        if (!full) return F.done();
        F.on('soil').add('soil', function (x, y, z) { var r = Math.sqrt(x * x + z * z), d = outer(x, y, z) + wall * 0.6; return Math.max(d, y - soil - 2.4 * (1 - r * r / (R * R)) - 0.5 * Math.sin(x * 1.3 + z) * Math.sin(z * 1.5 - x * 0.4), soil - 3 - y) * 0.8; }, '#5b3a24');
        // Flowers
        var n = p.count, order = [[0, 0, 1], [-0.62, 0.1, 0.8], [0.62, 0.12, 0.86], [-0.34, -0.42, 1.24], [0.36, -0.42, 1.18]].slice(0, n), sz = 9.5 * p.size / 100, tall = 40 * p.stem / 100, y0 = soil - 1;
        if (n === 2) order = [[-0.42, 0, 0.86], [0.42, 0, 1.06]];
        var stems = [], leaves = [];
        order.forEach(function (o, k) {
          var kind = p.kind === 5 ? [0, 1, 2, 3, 0][k] : p.kind, x = o[0] * R * 0.62, z = o[1] * R * 0.6, hx = o[0] * R * (0.9 + 0.35 * p.size / 100), h = Math.max(y0 + tall * o[2], y0 + sz * 1.6), col = BLOOMS[(k + p.colors) % 6], id = 'bloom' + (k + 1);
          if (kind === 4) return cactus(x, z, k, o, col);
          stems.push(path([[x, y0 - 2, z, 2], [lerp(x, hx, 0.35), lerp(y0, h, 0.5), z - 1, 1.9], [hx, h - (kind === 1 ? 2 : 0), z - (kind === 1 ? 0 : 2), 1.9]]));
          if (p.leaves) [-1, 1].forEach(function (s, j) { var ly = lerp(y0, h, 0.12 + 0.14 * j), lx = lerp(x, hx, 0.15); leaves.push(put(ell([0, 6.6, 0], [3, 7.4, 1.5]), [lx, ly, z + 0.6], -s * 40, 1, 8)); });
          F.on(id);
          if (kind === 1) { // tulip
            F.add(id, function (a, b, c) { a -= hx; b -= h - 3; c -= z; var q = clamp(b / (sz * 1.7), 0, 1), an = Math.atan2(a, c), r = sz * 0.74 * Math.pow(Math.sin(0.35 + q * 2.05), 0.8), w = Math.abs(Math.cos(an * 1.5 + 0.4)); return Math.max(Math.hypot(a, c) - r - 0.6 * w, b - sz * 1.7 * (0.72 + 0.28 * w), -b) * 0.65; }, col, { fine: 0.45 });
          } else {
            var tilt = -16, at = [hx, h, z], N = kind === 0 ? 9 : kind === 2 ? 14 : 5, dip = kind === 0 ? sz * 0.42 : kind === 2 ? sz * 0.3 : sz * 0.36, big = kind === 2 ? sz * 1.24 : sz * 1.05;
            F.add(id, put(slab(baked(flower2(N, big, dip), -big - 2, -big - 2, big + 2, big + 2, 0.25), 1.8, 0.9), at, 0, 1, tilt), kind === 2 ? '#ffc93f' : col, { fine: 0.45 });
            if (kind === 3) F.add('inner' + (k + 1), put(slab(flower2(5, sz * 0.62, sz * 0.2), 1.5, 0.7), [hx, h + 0.4, z + 1.8], 36, 1, tilt), mix(col, '#ffffff', 0.45), { fine: 0.4 });
            F.add('hearts' + (k + 1), put(ell([0, 0, 1.4], [sz * (kind === 2 ? 0.56 : 0.34), sz * (kind === 2 ? 0.56 : 0.34), kind === 2 ? 2 : 2.3]), at, 0, 1, tilt), kind === 2 ? '#6b4226' : col === '#ffd23f' ? '#ff8a3a' : '#ffd23f', { fine: 0.4 });
          }
        });
        if (stems.length) F.on('stems').add('stems', any(stems), '#4f9b4a', { fine: 0.45 });
        if (leaves.length) F.add('leaves', any(leaves), '#6cbf5a', { fine: 0.45 });
        return F.done();
        function cactus(x, z, k, o, col) {
          var r = (k ? 6.2 : 9) * p.size / 100, h = (k ? 15 : 27) * p.stem / 100, rib = function (f, cx, cz) { return function (a, b, c) { var d = f(a, b, c); return d > 3 ? d : d - 0.7 * Math.abs(Math.cos(Math.atan2(a - cx, c - cz) * 5)); }; };
          var l = [rib(cap([x, y0, z], [x, y0 + h, z], r), x, z)];
          if (!k) l.push(path([[x, y0 + h * 0.24, z, 3.6], [x + r + 6, y0 + h * 0.24 + 9, z, 3.6], [x + r + 6.5, y0 + h * 0.78, z, 3.6]]), path([[x, y0 + h * 0.4, z, 3.2], [x - r - 5, y0 + h * 0.4 + 8, z, 3.2], [x - r - 5.4, y0 + h * 0.86, z, 3.2]]));
          F.on('cactus' + (k + 1)).add('cactus' + (k + 1), any(l, 1), k % 2 ? '#7cc95f' : '#4f9b4a');
          F.add('bloom' + (k + 1), put(slab(flower2(6, r * 0.55, r * 0.18), 1.7, 0.8), [x, y0 + h + r + 1, z], 0, 1, -30), col, { fine: 0.4 });
        }
      }
      //#page
      holidayPage({
        code: 'MM-033', category: 'SPRING // GARDEN', title: 'Flower Pot Planter', fileName: 'Flower_Pot', minFrame: 105,
        partNames: { pot: 'Pot', trim: 'Rim stripe', eyes: 'Eyes', shine: 'Eye sparkle', mouth: 'Smile', blush: 'Cheeks', hearts: 'Hearts', spots: 'Spots', soil: 'Soil', stems: 'Stems', leaves: 'Leaves', bloom1: 'Flower 1', bloom2: 'Flower 2', bloom3: 'Flower 3', bloom4: 'Flower 4', bloom5: 'Flower 5', hearts1: 'Middle 1', hearts2: 'Middle 2', hearts3: 'Middle 3', hearts4: 'Middle 4', hearts5: 'Middle 5', inner1: 'Inner petals 1', inner2: 'Inner petals 2', inner3: 'Inner petals 3', inner4: 'Inner petals 4', inner5: 'Inner petals 5', cactus1: 'Cactus', cactus2: 'Cactus 2', cactus3: 'Cactus 3', cactus4: 'Cactus 4', cactus5: 'Cactus 5' },
        parameters: [
          opt('Pot', 'shape', 'Pot', ['Terracotta', 'Round', 'Fluted', 'Woven'], 0), opt('Pot', 'scheme', 'Colors', ['Terracotta', 'Pink', 'Sky', 'Cream', 'Mint', 'Lavender'], 0), opt('Pot', 'deco', 'Decoration', ['Plain', 'Face', 'Hearts', 'Dots'], 1), opt('Pot', 'eyes', 'Eyes', EYE_STYLES, 0, function (p) { return p.deco === 1; }), opt('Pot', 'inside', 'Inside', ['Flowers', 'Empty (a real pot)'], 0), opt('Pot', 'drain', 'Drain hole', ['Off', 'On'], 1, function (p) { return p.inside === 1; }), num('Pot', 'potH', 'Pot height', 75, 170, 100), num('Pot', 'potW', 'Pot width', 80, 150, 100), sizeParam(),
          opt('Flowers', 'kind', 'Flowers', ['Daisies', 'Tulips', 'Sunflowers', 'Blossoms', 'Cactus', 'Mixed bunch'], 5, full), num('Flowers', 'count', 'How many', 1, 5, 3, '', 1, full), num('Flowers', 'size', 'Flower size', 75, 130, 100, '%', 5, full), num('Flowers', 'stem', 'Stem height', 70, 150, 100, '%', 5, full), num('Flowers', 'colors', 'Shuffle colors', 0, 5, 0, '', 1, full), opt('Flowers', 'leaves', 'Leaves', ['Off', 'On'], 1, full)
        ],
        presets: [['Happy bunch', {}], ['Tulip time', { kind: 1, count: 5, shape: 1, scheme: 2, deco: 0, colors: 0 }], ['Sunny sunflower', { kind: 2, count: 1, stem: 120, size: 130, deco: 1, eyes: 3 }], ['Prickly pal', { kind: 4, shape: 1, scheme: 4, count: 3 }], ['Cherry blossoms', { kind: 3, count: 5, shape: 2, scheme: 3, deco: 0, colors: 5 }], ['Daisy love', { kind: 0, count: 3, scheme: 1, deco: 2, colors: 4 }], ['Real little pot', { inside: 1, shape: 0, deco: 1, potW: 120, potH: 130 }], ['Woven pencil pot', { inside: 1, shape: 3, scheme: 3, deco: 0, potH: 170, potW: 130, drain: 0 }]]
      }, buildPot);
      function full(p) { return p.inside === 0; }
