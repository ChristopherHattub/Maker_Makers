      var POTS = [['#cf6f43', '#e08a5c'], ['#ffc1dc', '#ffffff'], ['#8fd8f5', '#ffffff'], ['#fdf1d6', '#ffd23f'], ['#8fe0c0', '#ffffff'], ['#b79cf0', '#fdf1d6'], ['#ff8f7a', '#fff0d8'], ['#4f7bd9', '#ffffff']], BLOOMS = ['#ff5a7f', '#ffd23f', '#b79cf0', '#ff9f4a', '#ffffff', '#ff8fc0'];
      var PAINTS = { cPot: /^(pot|ears)$/, cTrim: /^(trim|hearts|spots|stripes|dots.*|stars)$/, cBloom: /^bloom/, cLeaf: /^(stems|leaves|cactus.*)$/ };
      //#sculpts daisy tulip sunflower blossom rose leaf-plain mushroom bunny-ear bow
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
        if (p.deco > 3) { wrapOn(F, [0, 0, 0, 0, 5, 3, 6][p.deco], outer, function (y) { return lerp(prof[1][0], R, clamp(y / H, 0, 1)); }, 3, H * (p.shape === 0 ? 0.68 : 0.86), [C[1]], { n: p.deco === 6 ? 9 : 8, up: 0.9 }); }
        if (p.deco === 7 || p.deco === 8) { F.eyes(p.eyes, R * 0.34, H * 0.42, R * 0.12); F.add('nose', F.lay(ell([0, 0, 0], [R * 0.085, R * 0.06, 1.1]), 0, H * 0.31), '#ff7fa6', { fine: 0.32 }); F.stroke('mouth', [[-R * 0.12, H * 0.24], [-R * 0.06, H * 0.2], [0, H * 0.255], [R * 0.06, H * 0.2], [R * 0.12, H * 0.24]], 0.55, '#33241a'); F.add('blush', both2(F.lay(ell([0, 0, 0], [R * 0.11, R * 0.075, 0.9]), R * 0.56, H * 0.29)), '#ff9dbb', { fine: 0.32 });
          var ry = R * (p.shape === 1 ? 0.8 : 0.98), cat = p.deco === 8; F.add('ears', both2(cat ? put(function (x, y, z) { return Math.max(Math.abs(x) * 0.86 + y * 0.5 - 5.6, -y - 4, Math.abs(z) - 2.6 + y * 0.1); }, [ry * 0.62, H, ry * 0.62], -8, 1, 0, 45) : model('bunny-ear', [ry * 0.5, H - 2, ry * 0.72], [0.8, 0.62, 0.95], -10, 0, 34)), C[0], { reach: 0.8, drop: 12, floor: full ? undefined : 0 }); F.add('earIn', both2(cat ? put(function (x, y, z) { return Math.max(Math.abs(x) * 0.86 + y * 0.5 - 3.4, -y - 0.6, Math.abs(z - 2.4) - 1); }, [ry * 0.62, H, ry * 0.62], -8, 1, 0, 45) : put(ell([0, 11, 0.8], [2.6, 8, 1.6]), [ry * 0.5, H - 2, ry * 0.72], -10, 1, 0, 34)), '#ffb3cc', { fine: 0.42 }); }
        F.R.bones.pot.at = outer; stickOn(F, p, function (x, y, z) { return Math.max(outer(x, y, z), y - H); });
        if (!full) return F.done();
        F.on('soil').add('soil', function (x, y, z) { var r = Math.sqrt(x * x + z * z), d = outer(x, y, z) + wall * 0.6; return Math.max(d, y - soil - 2.4 * (1 - r * r / (R * R)) - 0.5 * Math.sin(x * 1.3 + z) * Math.sin(z * 1.5 - x * 0.4), soil - 3 - y) * 0.8; }, '#5b3a24');
        // Flowers
        var n = p.count, order = [[0, 0, 1], [-0.62, 0.1, 0.8], [0.62, 0.12, 0.86], [-0.34, -0.42, 1.24], [0.36, -0.42, 1.18]].slice(0, n), sz = 9.5 * p.petal / 100, tall = 40 * p.stem / 100, y0 = soil - 1;
        if (n === 2) order = [[-0.42, 0, 0.86], [0.42, 0, 1.06]];
        var stems = [], leaves = [];
        order.forEach(function (o, k) {
          var kind = p.kind === 5 ? [0, 1, 2, 3, 0][k] : p.kind, x = o[0] * R * 0.62, z = o[1] * R * 0.6, hx = o[0] * R * (0.9 + 0.35 * p.petal / 100), h = Math.max(y0 + tall * o[2], y0 + sz * 1.6), col = BLOOMS[(k + p.colors) % 6], id = 'bloom' + (k + 1);
          if (kind === 4) return cactus(x, z, k, o, col); if (kind === 7) { var ms = (0.42 + 0.2 * o[2]) * p.petal / 100, mx = x * 1.35, mz = z * 1.3, mf = model('mushroom', [mx, y0 - 1, mz], [ms, ms * 1.35, ms]), split = y0 - 1 + 6.3 * 1.35 * ms, mt = split + 12 * 1.35 * ms; F.on(id).add('stalk' + (k + 1), function (a, b, c) { return Math.max(mf(a, b, c), b - split); }, '#fdf1d6', { reach: 0.85 }); F.add(id, function (a, b, c) { return Math.max(mf(a, b, c), split - b); }, col === '#ffffff' ? '#ff5a7f' : col, { reach: 0.8 }); F.add('capDots', any([[0, 0.1], [0.3, 0.75], [1.75, 0.75], [3.1, 0.75], [4.6, 0.75]].map(function (e) { var ex = mx + Math.sin(e[0]) * e[1] * 9 * ms, ez = mz + Math.cos(e[0]) * e[1] * 9 * ms, ey = mt; while (ey > split && mf(ex, ey, ez) > 0) ey -= 0.2; return ball([ex, ey - 0.3 * ms, ez], 2 * ms); })), '#ffffff', { fine: 0.34, drop: 3 }); return; }
          stems.push(path([[x, y0 - 2, z, 2], [lerp(x, hx, 0.35), lerp(y0, h, 0.5), z - 1, 1.9], [hx, h - (kind === 1 ? 2 : 0), z - (kind === 1 ? 0 : 2), 1.9]]));
          if (p.leaves) [-1, 1].forEach(function (s, j) { var ly = lerp(y0, h, 0.12 + 0.14 * j), lx = lerp(x, hx, 0.15); leaves.push(put(blend('leaf-plain'), [lx, ly, z + 0.4], -s * 38, 0.74, 14)); });
          F.on(id);
          if (kind === 1) { // tulip
            F.add(id, put(blend('tulip'), [hx, h - 4, z], 0, sz * 0.142), col, { fine: 0.44, reach: 0.8, drop: 9 });
          } else if (kind === 6) F.add(id, put(blend('rose'), [hx, h - 1, z], 0, sz * 0.125, -90), col, { fine: 0.42, reach: 0.8, drop: 9 });
          else {
            var tilt = -16, at = [hx, h, z], big = kind === 2 ? sz * 1.24 : sz * 1.05;
            F.add(id, put(blend(kind === 0 ? 'daisy' : kind === 2 ? 'sunflower' : 'blossom'), at, 0, big * (kind === 2 ? 0.098 : 0.106), tilt), kind === 2 ? '#ffc93f' : col, { fine: 0.45, reach: 0.8, drop: 9 });
            F.add('hearts' + (k + 1), put(ell([0, 0, 1.4], [sz * (kind === 2 ? 0.56 : 0.34), sz * (kind === 2 ? 0.56 : 0.34), kind === 2 ? 2 : 2.3]), at, 0, 1, tilt), kind === 2 ? '#6b4226' : col === '#ffd23f' ? '#ff8a3a' : '#ffd23f', { fine: 0.4 });
          }
        });
        if (stems.length) F.on('stems').add('stems', any(stems), '#4f9b4a', { fine: 0.45 });
        if (leaves.length) F.add('leaves', any(leaves), '#6cbf5a', { fine: 0.45 });
        return F.done();
        function cactus(x, z, k, o, col) {
          var r = (k ? 6.2 : 9) * p.petal / 100, h = (k ? 15 : 27) * p.stem / 100, rib = function (f, cx, cz) { return function (a, b, c) { var d = f(a, b, c); return d > 3 ? d : d - 0.9 * Math.abs(Math.cos(Math.atan2(a - cx, c - cz) * 5)); }; };
          var l = [rib(cap([x, y0, z], [x, y0 + h, z], r), x, z)];
          if (!k) l.push(path([[x, y0 + h * 0.24, z, 3.6], [x + r + 6, y0 + h * 0.24 + 9, z, 3.6], [x + r + 6.5, y0 + h * 0.78, z, 3.6]]), path([[x, y0 + h * 0.4, z, 3.2], [x - r - 5, y0 + h * 0.4 + 8, z, 3.2], [x - r - 5.4, y0 + h * 0.86, z, 3.2]]));
          F.on('cactus' + (k + 1)).add('cactus' + (k + 1), any(l, 1), k % 2 ? '#7cc95f' : '#4f9b4a');
          F.add('bloom' + (k + 1), put(blend('blossom'), [x, y0 + h + r + 0.6, z + 0.6], 0, r * 0.066, -34), col, { fine: 0.4, reach: 0.8, drop: 6 });
        }
      }
      //#page
      function full(p) { return p.inside === 0; }
      holidayPage({
        code: 'MM-033', category: 'SPRING // GARDEN', title: 'Flower Pot Planter', fileName: 'Flower_Pot', minFrame: 105,
        partNames: { pot: 'Pot', trim: 'Rim stripe', eyes: 'Eyes', shine: 'Eye sparkle', mouth: 'Smile', blush: 'Cheeks', hearts: 'Hearts', spots: 'Spots', soil: 'Soil', stems: 'Stems', leaves: 'Leaves', bloom1: 'Flower 1', bloom2: 'Flower 2', bloom3: 'Flower 3', bloom4: 'Flower 4', bloom5: 'Flower 5', hearts1: 'Middle 1', hearts2: 'Middle 2', hearts3: 'Middle 3', hearts4: 'Middle 4', hearts5: 'Middle 5', nose: 'Nose', ears: 'Ears', earIn: 'Inner ears', stalk1: 'Mushroom stalk 1', stalk2: 'Mushroom stalk 2', stalk3: 'Mushroom stalk 3', stalk4: 'Mushroom stalk 4', stalk5: 'Mushroom stalk 5', capDots: 'Mushroom dots', cactus1: 'Cactus', cactus2: 'Cactus 2', cactus3: 'Cactus 3', cactus4: 'Cactus 4', cactus5: 'Cactus 5' },
        styles: { view: [18, 12], hint: 'Pick a pot, flowers and a face', cats: [{ key: 'kind', label: 'Flowers', show: function (v) { return v.inside === 0; } }, { key: 'deco', label: 'Decoration' }, { key: 'shape', label: 'Pots' }, { key: 'eyes', label: 'Eyes', show: function (v) { return v.deco === 1 || v.deco > 6; } }, { key: 'inside', label: 'Flowers or a real pot' }, { key: 'scheme', label: 'Colors' }] },
        paints: [['Pot', 'cPot'], ['Trim', 'cTrim'], ['Flowers', 'cBloom'], ['Leaves', 'cLeaf']],
        stickers: { on: /./, sizes: [4, 22, 10], shapes: [['heart', 'Heart'], ['flower', 'Flower'], ['star', 'Star'], ['moon', 'Moon'], ['dot', 'Dot']] },
        tap: function () { Stage.knock([523, 659]); Stage.burst(['leaf', 'heart'], undefined, 9); return false; },
        parameters: [
          opt('Pot', 'shape', 'Pot', ['Terracotta', 'Round', 'Fluted', 'Woven'], 0), opt('Pot', 'scheme', 'Colors', ['Terracotta', 'Pink', 'Sky', 'Cream', 'Mint', 'Lavender', 'Coral', 'Blue and white'], 0), opt('Pot', 'deco', 'Decoration', ['Plain', 'Face', 'Hearts', 'Dots', 'Zigzag', 'Stars', 'Stripes', 'Bunny', 'Kitten'], 1), opt('Pot', 'eyes', 'Eyes', EYE_STYLES, 0, function (p) { return p.deco === 1 || p.deco > 6; }), opt('Pot', 'inside', 'Inside', ['Flowers', 'Empty (a real pot)'], 0), opt('Pot', 'drain', 'Drain hole', ['Off', 'On'], 1, function (p) { return p.inside === 1; }), num('Pot', 'potH', 'Pot height', 75, 170, 100), num('Pot', 'potW', 'Pot width', 80, 150, 100), sizeParam(),
          opt('Flowers', 'kind', 'Flowers', ['Daisies', 'Tulips', 'Sunflowers', 'Blossoms', 'Cactus', 'Mixed bunch', 'Roses', 'Mushrooms'], 5, full), num('Flowers', 'count', 'How many', 1, 5, 3, '', 1, full), num('Flowers', 'petal', 'Flower size', 75, 130, 100, '%', 5, full), num('Flowers', 'stem', 'Stem height', 70, 150, 100, '%', 5, full), num('Flowers', 'colors', 'Shuffle colors', 0, 5, 0, '', 1, full), opt('Flowers', 'leaves', 'Leaves', ['Off', 'On'], 1, full)
        ],
        presets: [['Happy bunch', {}], ['Tulip time', { kind: 1, count: 5, shape: 1, scheme: 2, deco: 0, colors: 0 }], ['Sunny sunflower', { kind: 2, count: 1, stem: 120, petal: 130, deco: 1, eyes: 3 }], ['Prickly pal', { kind: 4, shape: 1, scheme: 4, count: 3 }], ['Cherry blossoms', { kind: 3, count: 5, shape: 2, scheme: 3, deco: 0, colors: 5 }], ['Daisy love', { kind: 0, count: 3, scheme: 1, deco: 2, colors: 4 }], ['Real little pot', { inside: 1, shape: 0, deco: 1, potW: 120, potH: 130 }], ['Woven pencil pot', { inside: 1, shape: 3, scheme: 3, deco: 0, potH: 170, potW: 130, drain: 0 }], ['Bunny planter', { inside: 1, deco: 7, scheme: 1, shape: 1, potW: 130, potH: 125 }], ['Rose pot', { kind: 6, count: 3, deco: 6, scheme: 6, shape: 0 }], ['Mushroom garden', { kind: 7, count: 5, deco: 3, scheme: 4, shape: 1, leaves: 0 }], ['Kitten cactus', { kind: 4, count: 2, deco: 8, scheme: 7, shape: 3, eyes: 3 }]]
      }, buildPot);
