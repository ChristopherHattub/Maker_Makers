      var WICKER = [['#c98a45', '#8a5a2e'], ['#fdf1d6', '#ffc1dc'], ['#ffc1dc', '#ffffff'], ['#8fd8f5', '#ffffff'], ['#8fe0c0', '#fdf1d6'], ['#8a5a2e', '#c98a45']], EGGCOL = ['#ff8fc0', '#8fd8f5', '#ffd23f', '#b79cf0', '#8fe0c0', '#ff9f6b', '#ff6f7d'];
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
          var hh = 44 * p.handleH / 100, pts = [], w = R1 - 1.2; for (i = 0; i <= 28; i++) { var t = i / 28 * Math.PI; var c = Math.cos(t); pts.push([w * c, H - 3 + hh * Math.pow(1 - Math.pow(Math.abs(c), 1.2), 0.75), 0]); }
          var l = []; for (i = 1; i < pts.length; i++) l.push([pts[i - 1], pts[i]]);
          F.on('handle').add('handle', function (x, y, z) { // two strands wound round the arch
            var best = BIG, at = 0, sx = 0;
            for (var i = 0; i < l.length; i++) { var A = l[i][0], B = l[i][1], dx = B[0] - A[0], dy = B[1] - A[1], q = clamp(((x - A[0]) * dx + (y - A[1]) * dy) / (dx * dx + dy * dy), 0, 1), u = x - A[0] - dx * q, v = y - A[1] - dy * q, d = u * u + v * v; if (d < best) { best = d; at = i + q; sx = (u * dy - v * dx) / Math.hypot(dx, dy); } }
            if (best > 80) return Math.sqrt(best) - 4; var a = at * 1.15, c = Math.cos(a) * 1.5, s = Math.sin(a) * 1.5; return (Math.min(Math.hypot(sx - c, z - s), Math.hypot(sx + c, z + s)) - 2.2) * 0.8;
          }, C[1], { reach: 1 });
          if (p.bow) F.on('bow').add('bow', any([both2(cap([2, 0, 0], [8.6, 0.4, 0], 2, 4.8)), ball([0, 0, 0.8], 3.2), cap([-1, -1, 1], [-5, -11, 1.6], 1.8, 2.8), cap([1, -1, 1], [5, -10, 1.6], 1.8, 2.8)].map(function (f) { return put(f, [R1 - 1, H + 3, 4.6]); }), 0.8), p.scheme === 0 || p.scheme === 5 ? '#ff8fc0' : '#ffd23f', { fine: 0.45 });
        }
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
        partNames: { basket: 'Basket', rim: 'Braided rim', handle: 'Handle', bow: 'Bow', grass: 'Grass', eggDecor: 'Egg patterns', egg0: 'Middle egg', egg1: 'Egg 2', egg2: 'Egg 3', egg3: 'Egg 4', egg4: 'Egg 5', egg5: 'Egg 6', egg6: 'Egg 7' },
        parameters: [
          opt('Style', 'pattern', 'Weave', ['Wicker', 'Ribbed', 'Diamond'], 0), opt('Style', 'shape', 'Shape', ['Round bowl', 'Bucket', 'Square', 'Oval'], 0), opt('Style', 'scheme', 'Colors', ['Natural', 'Cream and pink', 'Pink', 'Sky', 'Mint', 'Dark wood'], 0), opt('Style', 'fill', 'Inside', ['Empty (for real treats)', 'Grass and eggs'], 1), sizeParam(),
          num('Basket', 'height', 'Height', 75, 150, 100), num('Basket', 'width', 'Width', 80, 130, 100), num('Basket', 'cols', 'Weave around', 12, 32, 22, '', 2), num('Basket', 'rows', 'Weave rows', 4, 12, 7, ''), num('Basket', 'weave', 'Weave depth', 40, 130, 100),
          opt('Handle', 'handle', 'Handle', ['None', 'Rope handle'], 1), num('Handle', 'handleH', 'Handle height', 95, 140, 110, '%', 5, function (p) { return p.handle; }), opt('Handle', 'bow', 'Bow', ['Off', 'On'], 1, function (p) { return p.handle; }),
          num('Eggs', 'eggs', 'Eggs', 1, 7, 7, '', 1, function (p) { return p.fill; }), num('Eggs', 'egg', 'Egg size', 75, 120, 100, '%', 5, function (p) { return p.fill; }), opt('Eggs', 'eggStyle', 'Egg pattern', ['Zigzag', 'Dots', 'Stripes', 'Plain', 'Mixed'], 4, function (p) { return p.fill; }), num('Eggs', 'eggColors', 'Shuffle colors', 0, 6, 0, '', 1, function (p) { return p.fill; })
        ],
        presets: [['Easter morning', {}], ['Empty hunt basket', { fill: 0, width: 120, height: 120 }], ['Pink bucket', { shape: 1, scheme: 2, pattern: 1 }], ['Mint picnic', { shape: 2, scheme: 4, pattern: 0, eggStyle: 1 }], ['Diamond bowl', { pattern: 2, scheme: 1, handle: 0 }], ['Tall tote', { shape: 1, height: 150, width: 85, rows: 11, scheme: 5, eggs: 4 }]]
      }, buildBasket);
