      var EGGS = [['#8fd8f5', '#ff8fc0', '#fff3a8'], ['#ffc1dc', '#ffffff', '#b79cf0'], ['#fff0a8', '#7cc98f', '#ff9f6b'], ['#c9b3f5', '#fff3a8', '#8fe0c0'], ['#2f5bd8', '#ffd23f', '#ffffff'], ['#8fe0c0', '#ff8f7a', '#ffffff'], ['#fdf1d6', '#c0392b', '#33343f']];
      function buildEgg(p, draft) {
        var C = EGGS[p.scheme], F = new Fig(p, draft, [-42, 42, 0, 104, -42, 42], 0.5), H = 62 * p.height / 100, W = 22.5 * p.width / 100, base = p.stand ? 9 : 0;
        // The egg stands on a small flat patch, widest a little below the middle
        var prof = []; for (var i = 0; i <= 24; i++) { var t = i / 24 * Math.PI, y = (1 - Math.cos(t)) / 2; prof.push([W * Math.sin(t) * (1 + 0.16 * p.point / 100 * Math.cos(t) * 1.2), y * H]); }
        prof[0] = [0, 0]; prof[24] = [0, H]; var cut = p.stand ? 3 : 2.6;
        var eg = lathe(prof), egg = function (x, y, z) { return eg(x, y - base + cut, z); }, hollow = p.fill === 1;
        F.on('egg').add('egg', hollow ? function (x, y, z) { var d = egg(x, y, z); return Math.max(d, -d - 2.4); } : egg, C[0]);
        function U(x, y, z) { return Math.atan2(x, z) / TAU; }
        var cy = base - cut, rise = p.relief / 10;
        function skin(name, g, color) { F.add(name, function (x, y, z) { var d = egg(x, y, z); return d > 3 || d < -3 ? Math.max(Math.abs(d), 3) : Math.max(g(U(x, y, z), (y - cy) / H, Math.max(Math.hypot(x, z), 0.5), x, y, z) * 0.85, d - rise, -d - 1.3); }, color, { fine: 0.38 }); }
        function cell(u, n) { u = u * n; return u - Math.round(u); }
        function band(v, at, w) { return Math.abs(v - at) * H - w; }
        function zig(u, n) { return Math.abs(cell(u, n)) * 2; }
        var n = p.count, D = p.design, heart = heart2(1), star = star2(5, 1, 0.45), flower = flower2(5, 1, 0.42);
        function motifs(g, at, size, off, nn) { return function (u, v, r) { nn = nn || n; var a = cell(u + (off || 0) / nn, nn) / nn * TAU * r; return g(a / size, (v - at) * H / size) * size; }; }
        function join() { var l = arguments; return function (u, v, r, x, y, z) { var d = BIG; for (var i = 0; i < l.length; i++) d = Math.min(d, l[i](u, v, r, x, y, z)); return d; }; }
        var dot = function (a, b) { return Math.hypot(a, b) - 1; };
        if (D === 0) { // folk: bands, zigzags and flowers
          skin('patternA', join(function (u, v) { return band(v + 0.028 * (zig(u, n * 2) - 0.5), 0.72, 1.5); }, function (u, v) { return band(v + 0.028 * (zig(u, n * 2) - 0.5), 0.3, 1.5); }, motifs(flower, 0.51, 6.2)), C[1]);
          skin('patternB', join(function (u, v) { return band(v, 0.645, 0.75); }, function (u, v) { return band(v, 0.375, 0.75); }, motifs(dot, 0.81, 1.5), motifs(dot, 0.2, 1.4), motifs(dot, 0.51, 1.7, 0.5)), C[2]);
          F.add('patternC', function (x, y, z) { var d = egg(x, y, z); return Math.abs(d) > 3 ? 3 : Math.max(motifs(dot, 0.51, 2)(U(x, y, z), (y - cy) / H, Math.max(Math.hypot(x, z), 0.5)), d - rise - 0.6, -d - 1); }, C[2], { fine: 0.35 });
        }
        if (D === 1) { skin('patternA', function (u, v) { return Math.abs(cell(v + u / 1 * 0.2 * p.twist / 100, p.rows)) / p.rows * H - H / p.rows * 0.24; }, C[1]); }                                      // stripes
        if (D === 2) { skin('patternA', function (u, v) { var w = v + 0.03 * Math.sin(u * TAU * n), c = cell(w, p.rows); return Math.abs(c) / p.rows * H - H / p.rows * 0.2; }, C[1]); skin('patternB', function (u, v) { return Math.abs(cell(v + 0.03 * Math.sin(u * TAU * n) + 0.5 / p.rows, p.rows)) / p.rows * H - 0.7; }, C[2]); } // waves
        if (D === 3 || D === 4 || D === 5) { // rows of dots, hearts or stars
          var g = [dot, heart, star][D - 3], big = [2.7, 3.9, 4.3][D - 3], A = [], B = [];
          for (i = 0; i < p.rows; i++) { var v0 = (i + 0.75) / (p.rows + 0.5), rr = Math.sin(Math.acos(1 - 2 * v0)), nn = Math.max(3, Math.round(n * 1.25 * rr)); (i % 2 ? B : A).push(motifs(g, v0, big * p.motif / 100, (i % 2) * 0.5, nn)); }
          skin('patternA', join.apply(null, A), C[1]); if (B.length) skin('patternB', join.apply(null, B), C[2]);
        }
        if (D === 6) { skin('patternA', function (u, v) { var a = Math.min(Math.abs(cell(u + v * 0.9, n)), Math.abs(cell(u - v * 0.9, n))) / n * TAU * W * 0.8; return Math.max(a - 0.85, Math.abs(v - 0.5) * H - H * 0.36); }, C[1]); skin('patternB', join(function (u, v) { return band(v, 0.14, 1.1); }, function (u, v) { return band(v, 0.86, 1.1); }), C[2]); } // lattice
        if (D === 7) { var S = []; for (i = 0; i < 46; i++) { var h = Math.sin(i * 127.1) * 43758.5453, q = Math.sin(i * 311.7) * 24634.6345; S.push([h - Math.floor(h), 0.06 + 0.88 * (i + 0.5) / 46, 0.7 + 2 * (q - Math.floor(q)) * (q - Math.floor(q))]); } skin('patternA', function (u, v, r) { var d = BIG; for (var i = 0; i < 46; i++) { var a = u - S[i][0]; a -= Math.round(a); d = Math.min(d, Math.hypot(a * TAU * r, (v - S[i][1]) * H) - S[i][2] * p.motif / 100); } return d; }, C[1]); } // speckles
        // Face, bunny ears, bow
        if (p.face) { var fy = cy + H * 0.5; if (D !== 7) F.add('facePatch', function (x, y, z) { var d = egg(x, y, z); return z < 0 || Math.abs(d) > 4 ? 4 : Math.max(Math.hypot(x / 1.35, y - fy) - W * 0.42, d - rise - 0.5, -d - 1.4); }, '#fffaf0'); var ez = p.face; F.R.bones.egg.at = (function (f) { return function (x, y, z) { return f(x, y, z) - (D !== 7 ? rise + 0.5 : 0); }; })(egg); F.eyes(ez === 1 ? 0 : 3, W * 0.3, fy + 1.4, 2.5); F.smile(0, fy - 1.6, 2, 1.4, 0.55, '#33241a'); F.add('blush', any([-1, 1].map(function (s) { return F.lay(ell([0, 0, 0], [1.9, 1.3, 0.7]), s * W * 0.44, fy - 1.8); })), '#ff9dbb', { fine: 0.3 }); }
        if (p.top === 1) { F.on('ears').add('ears', both2(put(ell([0, 9, 0], [4.4, 14, 3]), [W * 0.3, cy + H * 0.93, 0], -12)), C[0], { fine: 0.45 }); F.add('earsInner', both2(put(ell([0, 9.4, 2], [2.4, 10, 1.7]), [W * 0.3, cy + H * 0.93, 0], -12)), '#ffb3cf', { fine: 0.4 }); }
        if (p.top === 2) F.on('bow').add('bow', put(any([both2(cap([2, 0, 0], [7.4, 0.5, 0], 1.8, 4)), ball([0, 0, 0.6], 2.7)], 0.6), [0, cy + H * 0.99, 0]), C[1], { fine: 0.4 });
        if (p.top === 3) F.on('loop').add('loop', function (x, y, z) { return Math.hypot(Math.hypot(x, y - cy - H - 2.8) - 3.9, z) - 1.45; }, C[1], { fine: 0.4 });
        if (p.stand === 1) F.on('stand').add('stand', function (x, y, z) { var a = Math.atan2(x, z), r = Math.hypot(x, z); var w = r - W * 0.62 - Math.abs(y - 5) * 0.35; return Math.max(y < 9.6 ? w - 2.2 : Math.abs(w) - 2.2, -y, y - 9.5 - 0.8 * Math.cos(a * 10)) * 0.85; }, C[2]);
        if (p.stand === 2) { F.on('stand').add('grass', function (x, y, z) { var a = Math.atan2(x, z), r = Math.hypot(x, z), t = Math.abs(cell(a / TAU, 22)) * 2; return Math.max(r - W * 0.86 - y * 0.16, y - 13 + 8.5 * t, -y) * 0.6; }, '#6cbf5a', { fine: 0.45 }); F.add('grassFlowers', spin(ell([0, 9.5, W * 0.86 + 1.6], [2.2, 2.2, 1.6]), 5, 0.3), C[1], { fine: 0.4 }); }
        return F.done();
      }
      //#page
      var many = function (l) { return function (p) { return l.indexOf(p.design) >= 0; }; };
      holidayPage({
        code: 'MM-030', category: 'EASTER // EGGS', title: 'Egg Decorator', fileName: 'Easter_Egg', minFrame: 90,
        partNames: { egg: 'Egg', patternA: 'Pattern', patternB: 'Second pattern', patternC: 'Flower middles', facePatch: 'Face', eyes: 'Eyes', shine: 'Eye sparkle', mouth: 'Smile', blush: 'Cheeks', ears: 'Bunny ears', earsInner: 'Inner ears', bow: 'Bow', loop: 'Hanging loop', stand: 'Egg cup', grass: 'Grass nest', grassFlowers: 'Nest flowers' },
        parameters: [
          opt('Design', 'design', 'Pattern', ['Folk flowers', 'Stripes', 'Waves', 'Polka dots', 'Hearts', 'Stars', 'Lattice', 'Speckles', 'Plain'], 0), opt('Design', 'scheme', 'Colors', ['Sky and pink', 'Pink and lilac', 'Lemon', 'Lavender', 'Royal and gold', 'Mint and coral', 'Folk art'], 0), opt('Design', 'top', 'On top', ['Nothing', 'Bunny ears', 'Bow', 'Hanging loop'], 0), opt('Design', 'stand', 'Stands in', ['Nothing', 'Egg cup', 'Grass nest'], 2), opt('Design', 'face', 'Face', ['None', 'Sparkly eyes', 'Happy eyes'], 0), sizeParam(),
          num('Pattern', 'count', 'Repeats around', 5, 12, 8, '', 1, many([0, 2, 3, 4, 5, 6])), num('Pattern', 'rows', 'Rows', 3, 9, 6, '', 1, many([1, 2, 3, 4, 5])), num('Pattern', 'twist', 'Stripe twist', 0, 200, 100, '%', 25, many([1])), num('Pattern', 'motif', 'Shape size', 60, 130, 100, '%', 5, many([3, 4, 5, 7])), num('Pattern', 'relief', 'Raised by', 4, 14, 8, ' x 0.1 mm'),
          num('Egg', 'height', 'Height', 80, 130, 100), num('Egg', 'width', 'Width', 80, 125, 100), num('Egg', 'point', 'Pointed top', 0, 150, 100), opt('Egg', 'fill', 'Inside', ['Solid', 'Hollow shell'], 0)
        ],
        presets: [['Folk egg', {}], ['Bunny egg', { design: 3, scheme: 1, top: 1, face: 1, stand: 0 }], ['Wavy lemon', { design: 2, scheme: 2, stand: 1 }], ['Sweetheart', { design: 4, scheme: 1, top: 2, stand: 1, rows: 5 }], ['Royal stars', { design: 5, scheme: 4, rows: 5, stand: 1 }], ['Speckled nest egg', { design: 7, scheme: 5, stand: 2 }], ['Lattice', { design: 6, scheme: 3, stand: 1 }], ['Hollow ornament', { design: 0, scheme: 6, fill: 1, top: 3, stand: 0 }], ['Candy stripes', { design: 1, scheme: 5, stand: 0 }]]
      }, buildEgg);
