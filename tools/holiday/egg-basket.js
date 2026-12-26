      var WICKER = [['#c98a45', '#8a5a2e'], ['#fdf1d6', '#ffc1dc'], ['#ffc1dc', '#ffffff'], ['#8fd8f5', '#ffffff'], ['#8fe0c0', '#fdf1d6'], ['#8a5a2e', '#c98a45']], EGGCOL = ['#ff8fc0', '#8fd8f5', '#ffd23f', '#b79cf0', '#8fe0c0', '#ff9f6b', '#ff6f7d'];
      var PAINTS = { cBasket: /^(basket|ears)$/, cRim: /^(rim|handle)$/, cBow: /^(bow|flowers)$/, cGrass: /^grass$/ };
      //#sculpts bow blossom daisy bunny-ear carrot grass-ring beak
      function buildBasket(p, draft) {
        var C = WICKER[p.scheme], F = new Fig(p, draft, [-58, 58, 0, 108, -56, 56], 0.6), H = 30 * p.height / 100, R1 = 35 * p.width / 100, R0 = R1 * (p.shape === 1 ? 0.95 : 0.7), n = p.cols, rows = p.rows, wall = 3, i;
        var sq = p.shape === 2 ? function (x, z) { return Math.pow(Math.pow(Math.abs(x), 5) + Math.pow(Math.abs(z), 5), 0.2); } : p.shape === 3 ? function (x, z) { var r = Math.hypot(x, z), a = Math.atan2(x, -z); return r / (1 - 0.07 * Math.cos(a * 2) - 0.02); } : function (x, z) { return Math.sqrt(x * x + z * z); };
        function rad(y) { var t = clamp(y / H, 0, 1); return lerp(R0, R1, p.shape === 1 ? t : Math.sin(t * Math.PI / 2)); }
        var amp = 1.25 * p.weave / 100;
        var tub = function (x, y, z) {
          var r = sq(x, z), d = (r - rad(y)) * 0.86; if (d > 5 || d < -12) return Math.max(d, y - H, -Math.max(d + 3, 3 - y));
          var a = Math.atan2(x, z) / TAU * n, k = Math.floor(clamp(y / H * rows, 0, rows - 1)), v = (y / H * rows - k) * 2 - 1, u = Math.sin((a + (k % 2)) * Math.PI);
          var out = amp * (p.pattern === 1 ? Math.abs(Math.cos(a * Math.PI)) * 1.1 - 0.3 : p.pattern === 2 ? 0.9 * (Math.abs(Math.sin((a + y * 0.16) * Math.PI)) + Math.abs(Math.sin((a - y * 0.16) * Math.PI))) - 0.8 : u * Math.sqrt(Math.max(1 - v * v * 0.85, 0)) - 0.35 * v * v);
          return Math.max(d - out, y - H, -Math.max(d + wall + 1, 3 - y)) * 0.82;
        };
        F.on('basket').add('basket', tub, C[0]);
        // Braided rim and foot
        function braid(y, R, size, m) { return function (x, yy, z) { var a = Math.atan2(x, z) * m, r = sq(x, z) - R, u = yy - y; return (Math.min(Math.hypot(r - 0.55 * size * Math.cos(a), u - 0.55 * size * Math.sin(a)), Math.hypot(r + 0.55 * size * Math.cos(a), u + 0.55 * size * Math.sin(a))) - size * 0.72) * 0.75; }; }
        var plait = braid(H - 0.6, R1 - 0.4, 3.1, 13);
        F.add('rim', function (x, y, z) { var r = sq(x, z) - R1; return Math.min(plait(x, y, z), Math.max((r - 2.6 - (y - H) * 0.95) * 0.7, y - H - 0.4, H - 8 - y, -r - 2)); }, C[1]);
        // Handle: a pointed-round arch that rises steeply enough to print standing
        if (p.handle) {
          var hh = 44 * p.handleH / 100, pts = [], w = R1 - 1.2; for (i = 0; i <= 56; i++) { var t = i / 56 * Math.PI; var c = Math.cos(t); pts.push([w * c, H - 3 + hh * Math.pow(1 - Math.pow(Math.abs(c), 1.2), 0.75), 0]); }
          var l = []; for (i = 1; i < pts.length; i++) l.push([pts[i - 1], pts[i]]);
          F.on('handle').add('handle', function (x, y, z) { // two strands wound round the arch
            var best = BIG, at = 0, sx = 0;
            for (var i = 0; i < l.length; i++) { var A = l[i][0], B = l[i][1], dx = B[0] - A[0], dy = B[1] - A[1], q = clamp(((x - A[0]) * dx + (y - A[1]) * dy) / (dx * dx + dy * dy), 0, 1), u = x - A[0] - dx * q, v = y - A[1] - dy * q, d = u * u + v * v; if (d < best) { best = d; at = (i + q) / 2; sx = u * dy < v * dx ? -Math.sqrt(d) : Math.sqrt(d); /* the full distance, also at the outside of a corner, or the top grows a spike */ } }
            if (best > 80) return Math.sqrt(best) - 4; var a = (at - 14) * 1.15 + Math.PI / 2, // side by side at the top
               c = Math.cos(a) * 1.5, s = Math.sin(a) * 1.5; return (Math.min(Math.hypot(sx - c, z - s), Math.hypot(sx + c, z + s)) - 2.2) * 0.8;
          }, C[1], { reach: 1 });
        }
        {
          if (p.bow === 1) F.on('bow').add('bow', put(blend('bow'), [0, H - 1.2, sq(0, 1) > 0 ? R1 / sq(0, 1) + 1.6 : R1], 0, 1.12, -6), p.scheme === 0 || p.scheme === 5 ? '#ff8fc0' : '#ffd23f', { fine: 0.45, reach: 0.8, drop: 12 });
        }
        if (p.bow > 1) { var ring = [], dots = [], N = p.bow === 2 ? 9 : 5; for (i = 0; i < N; i++) { var fa = p.bow === 2 ? i / N * TAU : (i - 2) * 0.36, fx = Math.sin(fa), fz = Math.cos(fa), fr = R1 / sq(fx, fz) + 1.8, fk = p.bow === 2 ? 0.62 : i === 2 ? 0.86 : 0.62; ring.push([put(blend(i % 2 ? 'daisy' : 'blossom'), [fx * fr, H - 1, fz * fr], 0, fk, -12, fa * 360 / TAU), [fx * fr, H - 1, fz * fr], 9]); dots.push(put(ell([0, 0, 1.6], [2.1, 2.1, 1.5]), [fx * fr, H - 1, fz * fr], 0, fk / 0.62, -12, fa * 360 / TAU)); } F.on('flowers').add('flowers', crowd(ring), p.scheme === 2 ? '#ffffff' : '#ff8fc0', { fine: 0.45, reach: 0.8, drop: 10 }); F.add('flowerDots', any(dots), '#ffd23f', { fine: 0.4 }); }
        if (p.face) { F.on('basket'); var fy = H * 0.52, plate = function (x, y, z) { return Math.max((sq(x, z) - rad(y)) * 0.86 - amp - 0.5, y - H + 2, 2 - y); }; F.add('facePatch', function (x, y, z) { return z < 0 ? 4 : Math.max(plate(x, y, z), -plate(x, y, z) - 2.6, Math.hypot(x / 1.5, y - fy) - H * 0.32); }, '#fffaf0', { drop: 9 }); F.R.bones.basket.at = plate; F.eyes([0, 0, 3, 0, 0][p.face], H * 0.24, fy + 1, H * 0.09); if (p.face === 4) { var bk = F.front(0, fy - 1); F.add('beak', put(blend('beak'), [0, bk[1], bk[2] - 0.6], 0, 0.95, -4), '#ff9a2e', { fine: 0.36, reach: 0.7 }); } else if (p.face === 3) { F.add('nose', F.lay(ell([0, 0, 0], [2, 1.4, 1.1]), 0, fy - 1), '#ff7fa6', { fine: 0.32 }); F.stroke('mouth', [[-3, fy - 3.4], [-1.6, fy - 4.5], [0, fy - 3], [1.6, fy - 4.5], [3, fy - 3.4]], 0.6, '#33241a'); } else F.smile(0, fy - 1.8, 2.6, 1.8, 0.65, '#33241a'); F.add('blush', both2(F.lay(ell([0, 0, 0], [2.1, 1.4, 0.9]), H * 0.4, fy - 2)), '#ff9dbb', { fine: 0.32 });
          if (p.face === 3) { var ez = R1 / sq(0.5, 0.87); F.on('ears').add('ears', both2(model('bunny-ear', [ez * 0.46, H - 5, ez * 0.84], [1.1, 0.86, 1.1], -9, 0, 28)), C[0] === '#fdf1d6' ? '#ffffff' : C[0], { reach: 0.8, drop: 14 }); F.add('earIn', both2(put(ell([0, 16, 1], [3.6, 11, 1.9]), [ez * 0.46, H - 5, ez * 0.84], -9, 1, 0, 28)), '#ffb3cc', { fine: 0.45 }); } }
        F.on('basket'); stickOn(F, p, function (x, y, z) { return Math.max((sq(x, z) - rad(y)) * 0.86 - amp, y - H); });
        // Grass and eggs
        if (p.fill) {
          var g = H * 0.66; F.on('grass').add('grass', function (x, y, z) { var r = sq(x, z) - rad(y) + wall * 0.8; if (r > 3) return r; return Math.max(r, y - g - 1.7 * Math.sin(x * 0.95 + 2 * Math.sin(z * 0.3)) * Math.sin(z * 0.9 + 1.7 * Math.sin(x * 0.35)), 2.4 - y) * 0.6; }, '#7cc95f', { fine: 0.6 });
          var s = p.egg / 100, er = 8.3 * s, spots = [[0, 0, 0]], m = p.eggs - 1, ring = Math.min(R1 * 0.52, er * 2.05); for (i = 0; i < m; i++) spots.push([Math.sin(i / m * TAU + 0.4) * ring, 0, Math.cos(i / m * TAU + 0.4) * ring]);
          var rest = {}, deco = [[], [], []];
          spots.slice(0, p.eggs).forEach(function (q, i) {
            var tilt = i ? 24 : 0, ang = i / Math.max(m, 1) * TAU + 0.4 - TAU / Math.max(m, 1), base = lathe([[0, -er * 1.05], [er * 0.62, -er * 0.8], [er, -er * 0.05], [er * 0.8, er * 0.72], [er * 0.4, er * 1.22], [0, er * 1.38]], true), ca = Math.cos(ang), sa = Math.sin(ang), ct = Math.cos(tilt * TAU / 360), st = Math.sin(tilt * TAU / 360), y0 = g + er * (i ? 0.5 : 0.9);
            function own(f) { return function (x, y, z) { x -= q[0]; z -= q[2]; y -= y0; var r = x * sa + z * ca, w = x * ca - z * sa, a = r * ct - y * st, b = y * ct + r * st; return f(w, b, a); }; }
            var id = 'egg' + (i % 7); F.on(id); F.add(id, own(base), EGGCOL[(i + p.eggColors) % 7], { fine: 0.5 });
            var kind = p.eggStyle === 4 ? i % 4 : p.eggStyle; if (kind === 3) return;
            F.add('eggDecor', own(function (x, y, z) { var d = base(x, y, z); if (Math.abs(d) > 2.6) return 4; var a = Math.atan2(x, z), e; if (kind === 0) e = Math.abs(Math.abs(y - er * 0.1) - er * 0.36 + 0.7 * Math.sin(a * 8)) - 0.85; else if (kind === 1) { var row = Math.round((y - er * 0.05) / (er * 0.52)), u = a / TAU * 6 + (row & 1) * 0.5; e = Math.hypot((u - Math.round(u)) / 6 * TAU * Math.hypot(x, z), y - er * 0.05 - row * er * 0.52) - 1.35; } else e = Math.abs(((y / (er * 0.5) + 9.5) % 1) - 0.5) * er * 0.5 - er * 0.12; return Math.max(e, d - 0.6, -d - 0.9) * 0.85; }), '#ffffff', { fine: 0.42 });
          });
        }
        return F.done();
      }
      //#page
      holidayPage({
        code: 'MM-035', category: 'EASTER // BASKETS', title: 'Egg Hunt Basket', fileName: 'Egg_Basket', minFrame: 115,
        partNames: { basket: 'Basket', rim: 'Braided rim', handle: 'Handle', bow: 'Bow', flowers: 'Flowers', flowerDots: 'Flower middles', facePatch: 'Face', eyes: 'Eyes', shine: 'Eye sparkle', mouth: 'Smile', nose: 'Nose', beak: 'Beak', blush: 'Cheeks', ears: 'Bunny ears', earIn: 'Inner ears', grass: 'Grass', eggDecor: 'Egg patterns', egg0: 'Middle egg', egg1: 'Egg 2', egg2: 'Egg 3', egg3: 'Egg 4', egg4: 'Egg 5', egg5: 'Egg 6', egg6: 'Egg 7' },
        styles: { view: [20, 22], hint: 'Pick a basket, a face and a trim', cats: [{ key: 'shape', label: 'Baskets' }, { key: 'pattern', label: 'Weave', with: { bow: 0 } }, { key: 'face', label: 'Faces' }, { key: 'bow', label: 'Trim' }, { key: 'eggStyle', label: 'Egg patterns', show: function (v) { return v.fill; } }, { key: 'fill', label: 'Inside' }, { key: 'handle', label: 'Handle' }, { key: 'scheme', label: 'Colors' }] },
        paints: [['Basket', 'cBasket'], ['Rim and handle', 'cRim'], ['Trim', 'cBow'], ['Grass', 'cGrass']],
        stickers: { on: /./, sizes: [5, 26, 12], shapes: [['heart', 'Heart'], ['flower', 'Flower'], ['star', 'Star'], ['moon', 'Moon'], ['dot', 'Dot']] },
        tap: function () { Stage.knock([587, 784, 880]); Stage.burst(['leaf', 'heart'], undefined, 10); return false; },
        parameters: [
          opt('Style', 'pattern', 'Weave', ['Wicker', 'Ribbed', 'Diamond'], 0), opt('Style', 'shape', 'Shape', ['Round bowl', 'Bucket', 'Square', 'Oval'], 0), opt('Style', 'scheme', 'Colors', ['Natural', 'Cream and pink', 'Pink', 'Sky', 'Mint', 'Dark wood'], 0), opt('Style', 'fill', 'Inside', ['Empty (for real treats)', 'Grass and eggs'], 1), sizeParam(),
          num('Basket', 'height', 'Height', 75, 150, 100), num('Basket', 'width', 'Width', 80, 130, 100), num('Basket', 'cols', 'Weave around', 12, 32, 22, '', 2), num('Basket', 'rows', 'Weave rows', 4, 12, 7, ''), num('Basket', 'weave', 'Weave depth', 40, 130, 100),
          opt('Handle', 'handle', 'Handle', ['None', 'Rope handle'], 1), num('Handle', 'handleH', 'Handle height', 95, 140, 110, '%', 5, function (p) { return p.handle; }), opt('Style', 'bow', 'Trim', ['None', 'Bow', 'Flower ring', 'Bouquet'], 1), opt('Style', 'face', 'Face', ['None', 'Sparkly', 'Happy', 'Bunny with ears', 'Chick'], 0),
          num('Eggs', 'eggs', 'Eggs', 1, 7, 7, '', 1, function (p) { return p.fill; }), num('Eggs', 'egg', 'Egg size', 75, 120, 100, '%', 5, function (p) { return p.fill; }), opt('Eggs', 'eggStyle', 'Egg pattern', ['Zigzag', 'Dots', 'Stripes', 'Plain', 'Mixed'], 4, function (p) { return p.fill; }), num('Eggs', 'eggColors', 'Shuffle colors', 0, 6, 0, '', 1, function (p) { return p.fill; })
        ],
        presets: [['Easter morning', {}], ['Empty hunt basket', { fill: 0, width: 120, height: 120 }], ['Pink bucket', { shape: 1, scheme: 2, pattern: 1 }], ['Mint picnic', { shape: 2, scheme: 4, pattern: 0, eggStyle: 1 }], ['Diamond bowl', { pattern: 2, scheme: 1, handle: 0 }], ['Tall tote', { shape: 1, height: 150, width: 85, rows: 11, scheme: 5, eggs: 4 }], ['Bunny basket', { face: 3, scheme: 1, shape: 1, bow: 0, pattern: 1, handle: 0 }], ['Chick basket', { face: 4, scheme: 3, shape: 1, pattern: 0, bow: 0, height: 115 }], ['Flower girl', { bow: 2, scheme: 4, pattern: 2, fill: 0 }], ['Spring bouquet', { bow: 3, scheme: 0, shape: 3, eggStyle: 2 }]]
      }, buildBasket);
