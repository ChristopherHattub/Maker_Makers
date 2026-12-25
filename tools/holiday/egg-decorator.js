      var EGGS = [['#8fd8f5', '#ff8fc0', '#fff3a8'], ['#ffc1dc', '#ffffff', '#b79cf0'], ['#fff0a8', '#7cc98f', '#ff9f6b'], ['#c9b3f5', '#fff3a8', '#8fe0c0'], ['#2f5bd8', '#ffd23f', '#ffffff'], ['#8fe0c0', '#ff8f7a', '#ffffff'], ['#fdf1d6', '#c0392b', '#33343f'], ['#ffd9b8', '#ff7a9c', '#7fc8a9'], ['#6b4226', '#fdf1d6', '#ff8fc0']];
      var PAINTS = { cEgg: /^(egg|ears|feet)$/, cPattern: /^pattern[AB]$/, cStand: /^(stand|grass|nest)$/, cTop: /^(bow|topFlower|loop)$/ };
      //#sculpts bow tulip daisy blossom leaf-plain bunny-ear beak paw wing nest grass-ring hat-top
      function buildEgg(p, draft) {
        var C = EGGS[p.scheme], F = new Fig(p, draft, [-42, 42, 0, 104, -42, 42], 0.5), H = 62 * p.height / 100, W = 22.5 * p.width / 100, base = [0, 9, 9, 7, 0][p.stand];
        // The egg stands on a small flat patch, widest a little below the middle
        var prof = []; for (var i = 0; i <= 24; i++) { var t = i / 24 * Math.PI, y = (1 - Math.cos(t)) / 2; prof.push([W * Math.sin(t) * (1 + 0.16 * p.point / 100 * Math.cos(t) * 1.2), y * H]); }
        prof[0] = [0, 0]; prof[24] = [0, H]; var cut = p.stand && p.stand < 4 ? 3 : 2.6;
        var cy = base - cut, eg = lathe(prof), egg = function (x, y, z) { return eg(x, y - base + cut, z); }, hollow = p.fill === 1;
        F.on('egg').add('egg', hollow ? function (x, y, z) { var d = egg(x, y, z); return Math.max(d, -Math.max(d + 2.4, (y - cy - H + 4 + Math.hypot(x, z) * 1.35) * 0.6)); } : egg, C[0], { free: hollow });
        function U(x, y, z) { return Math.atan2(x, z) / TAU; }
        var rise = p.relief / 10;
        function skin(name, g, color) { F.add(name, function (x, y, z) { var d = egg(x, y, z); return d > 3 || d < -3 ? Math.max(Math.abs(d), 3) : Math.max(g(U(x, y, z), (y - cy) / H, Math.max(Math.hypot(x, z), 0.5), x, y, z) * 0.85, d - rise * clamp((y - cy) / H * 5 - 0.5, 0.25, 1), -d - 1.3, H * 0.09 + 0.8 - y + cy); }, color, { fine: 0.38, drop: 1.5, reach: 1 }); }
        function cell(u, n) { u = u * n; return u - Math.round(u); }
        function band(v, at, w) { return Math.abs(v - at) * H - w; }
        function zig(u, n) { return Math.abs(cell(u, n)) * 2; }
        var n = p.count, D = p.design, heart = heart2(1), star = star2(5, 1, 0.45), flower = flower2(5, 1, 0.42);
        function motifs(g, at, size, off, nn) { return function (u, v, r) { nn = nn || n; var far = Math.abs(v - at) * H; if (far > size * 1.8) return far - size * 1.4; var a = cell(u + (off || 0) / nn, nn) / nn * TAU * r; return g(a / size, (v - at) * H / size) * size; }; }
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
        if (D === 6) { skin('patternA', function (u, v) { var a = Math.min(Math.abs(cell(u + v * 0.9, n)), Math.abs(cell(u - v * 0.9, n))) / n * TAU * W * 0.8; return Math.max(a - 0.85, Math.abs(v - 0.5) * H - H * 0.36); }, C[1]); skin('patternB', join(function (u, v) { return band(v, 0.17, 1.1); }, function (u, v) { return band(v, 0.86, 1.1); }), C[2]); } // lattice
        if (D === 7) { var S = []; for (i = 0; i < 46; i++) { var h = Math.sin(i * 127.1) * 43758.5453, q = Math.sin(i * 311.7) * 24634.6345; S.push([h - Math.floor(h), 0.06 + 0.88 * (i + 0.5) / 46, 0.7 + 2 * (q - Math.floor(q)) * (q - Math.floor(q))]); } skin('patternA', function (u, v, r) { var d = BIG; for (var i = 0; i < 46; i++) { var a = u - S[i][0]; a -= Math.round(a); d = Math.min(d, Math.hypot(a * TAU * r, (v - S[i][1]) * H) - S[i][2] * p.motif / 100); } return d; }, C[1]); } // speckles
        // Face, bunny ears, bow
        if (p.face) { var fy = cy + H * 0.5; if (D !== 7) F.add('facePatch', function (x, y, z) { var d = egg(x, y, z); return z < 0 || Math.abs(d) > 4 ? 4 : Math.max(Math.hypot(x / 1.35, y - fy) - W * 0.42, d - rise - 0.5, -d - 1.4); }, '#fffaf0'); var ez = p.face; F.R.bones.egg.at = (function (f) { return function (x, y, z) { return f(x, y, z) - (D !== 7 ? rise + 0.5 : 0); }; })(egg); F.eyes(ez === 2 ? 3 : ez === 3 ? 2 : 0, W * 0.3, fy + 1.4, 2.7); if (ez === 4) { var bk = F.front(0, fy - 1.2); F.add('beak', put(blend('beak'), [bk[0], bk[1], bk[2] - 0.6], 0, 0.86, -4), '#ff9a2e', { fine: 0.34, reach: 0.7, drop: 4 }); } else if (ez === 5) { F.add('nose', F.lay(ell([0, 0, 0], [1.9, 1.35, 1.1]), 0, fy - 0.8), '#ff7fa6', { fine: 0.3 }); F.stroke('mouth', [[-2.8, fy - 3], [-1.5, fy - 4], [0, fy - 2.7], [1.5, fy - 4], [2.8, fy - 3]], 0.5, '#33241a'); } else F.smile(0, fy - 1.6, 2, 1.4, 0.55, '#33241a'); F.add('blush', any([-1, 1].map(function (s) { return F.lay(ell([0, 0, 0], [1.9, 1.3, 0.7]), s * W * 0.44, fy - 1.8); })), '#ff9dbb', { fine: 0.3 }); }
        if (p.top === 1) { F.on('ears').add('ears', both2(model('bunny-ear', [W * 0.3, cy + H * 0.92, 0], [0.84, 0.72, 0.95], -12)), C[0], { fine: 0.45, reach: 0.8 }); F.add('earsInner', both2(put(ell([0, 12.6, 0.8], [2.8, 9.4, 1.5]), [W * 0.3, cy + H * 0.92, 0], -12)), '#ffb3cf', { fine: 0.4 }); }
        if (p.top === 2) F.on('bow').add('bow', put(blend('bow'), [0, cy + H * 0.955, W * 0.24], 0, 0.86, -30), C[1], { fine: 0.42, reach: 0.8, drop: 8 });
        var ty = cy + H;
        if (p.top === 4) { F.on('topper').add('topFlower', put(blend('tulip'), [0, ty + 3, 0], 0, 1), C[1], { fine: 0.42, reach: 0.8 }); F.add('topLeaves', any([both2(put(blend('leaf-plain'), [1, ty - 2, 0], -58, 0.62)), cap([0, ty - 2, 0], [0, ty + 4, 0], 1.8)]), '#5fae4a', { fine: 0.42, reach: 0.8, drop: 9 }); }
        if (p.top === 5) { F.on('topper').add('topFlower', spin(put(blend('daisy'), [0, cy + H * 0.86, W * 0.62], 0, 0.62, -52), 6), '#ffffff', { fine: 0.42, reach: 0.8, drop: 7 }); F.add('topDots', spin(put(ell([0, 0, 1.4], [1.9, 1.9, 1.4]), [0, cy + H * 0.86, W * 0.62], 0, 1, -52), 6), '#ffd23f', { fine: 0.36 }); }
        if (p.top > 5) hatOn(F.on('topper'), ['party', 'top', 'crown'][p.top - 6], function (f) { return put(f, [0, cy + H * 0.9, 0], p.top === 7 ? -8 : 0, W / 22.5 * 0.94); }, p.top === 6 ? [C[1], C[2], '#ffffff'] : p.top === 7 ? ['#33343f', C[1]] : []);
        if (p.wings) { var ws = skinAt(egg, TAU / 4, cy + H * 0.42, W * 1.4); F.on('wings').add('wings', both2(put(blend('wing'), [(ws ? ws[0][0] : W) - 1.4, cy + H * 0.36, 0], 0, 0.72)), C[0], { reach: 0.8 }); }
        if (p.top === 3) F.on('loop').add('loop', function (x, y, z) { return Math.hypot(Math.hypot(x, y - cy - H - 2.8) - 3.9, z) - 1.45; }, C[1], { fine: 0.4 });
        if (p.stand === 1) F.on('stand').add('stand', function (x, y, z) { var a = Math.atan2(x, z), r = Math.hypot(x, z); var w = r - W * 0.62 - Math.abs(y - 5) * 0.35; return Math.max(y < 9.6 ? w - 2.2 : Math.abs(w) - 2.2, -y, y - 9.5 - 0.8 * Math.cos(a * 10)) * 0.85; }, C[2]);
        if (p.stand === 2) { F.on('stand').add('grass', any([model('grass-ring', [0, 0, 0], [W / 21, 1.12, W / 21]), lathe([[0, 0], [W * 0.92, 0], [W * 0.86, 7.4], [0, 7.4]])]), '#6cbf5a', { fine: 0.45, reach: 0.8, foot: 0.6 }); F.add('grassFlowers', spin(put(blend('blossom'), [0, 8.2, W * 0.985], 0, 0.44, -14), 5, 0), C[1], { fine: 0.4, drop: 8 }); F.add('grassDots', spin(ell([0, 8.5, W * 0.985 + 0.9], [1.25, 1.25, 1.6]), 5, 0), '#ffffff', { fine: 0.34 }); }
        if (p.stand === 3) F.on('stand').add('nest', any([model('nest', [0, 0.6, 0], [W / 20.5, 1, W / 20.5]), lathe([[0, 0], [W * 0.95, 0], [W * 0.95, 5], [0, 7]])]), '#c98a45', { fine: 0.5, reach: 0.8, foot: 1.2 });
        if (p.stand === 4) { F.on('stand').add('feet', both2(put(blend('paw'), [W * 0.42, 0, W * 0.62], -14, 0.86, -62)), C[0], { reach: 0.8, foot: 0.8 }); }
        F.on('egg'); stickOn(F, p, egg);
        return F.done();
      }
      //#page
      var many = function (l) { return function (p) { return l.indexOf(p.design) >= 0; }; };
      holidayPage({
        code: 'MM-030', category: 'EASTER // EGGS', title: 'Egg Decorator', fileName: 'Easter_Egg', minFrame: 90,
        partNames: { egg: 'Egg', patternA: 'Pattern', patternB: 'Second pattern', patternC: 'Flower middles', facePatch: 'Face', eyes: 'Eyes', shine: 'Eye sparkle', mouth: 'Smile', blush: 'Cheeks', nose: 'Nose', beak: 'Beak', ears: 'Bunny ears', earsInner: 'Inner ears', bow: 'Bow', loop: 'Hanging loop', topFlower: 'Flower on top', topLeaves: 'Leaves', topDots: 'Flower middles', hat: 'Hat', hatBrim: 'Hat brim', hatBand: 'Hat band', hatPom: 'Hat trim', wings: 'Wings', stand: 'Egg cup', grass: 'Grass nest', grassFlowers: 'Nest flowers', grassDots: 'Nest flower middles', nest: 'Twig nest', feet: 'Feet' },
        styles: { view: [14, 10], hint: 'Pick a pattern, a topper and a nest', cats: [{ key: 'design', label: 'Patterns' }, { key: 'face', label: 'Faces' }, { key: 'top', label: 'On top' }, { key: 'stand', label: 'Stands in' }, { key: 'scheme', label: 'Colors' }] },
        paints: [['Egg', 'cEgg'], ['Pattern', 'cPattern'], ['Topper', 'cTop'], ['Stand', 'cStand']],
        stickers: { label: 'Decorate', on: /./, sizes: [4, 22, 10], shapes: [['flower', 'Flower'], ['heart', 'Heart'], ['star', 'Star'], ['moon', 'Moon'], ['dot', 'Dot']] },
        tap: function () { Stage.knock([784, 988]); Stage.burst(['leaf', 'heart', 'star'], undefined, 9); return false; },
        parameters: [
          opt('Design', 'design', 'Pattern', ['Folk flowers', 'Stripes', 'Waves', 'Polka dots', 'Hearts', 'Stars', 'Lattice', 'Speckles', 'Plain'], 0), opt('Design', 'scheme', 'Colors', ['Sky and pink', 'Pink and lilac', 'Lemon', 'Lavender', 'Royal and gold', 'Mint and coral', 'Folk art', 'Peach', 'Chocolate'], 0), opt('Design', 'top', 'On top', ['Nothing', 'Bunny ears', 'Bow', 'Hanging loop', 'Tulip', 'Daisy crown', 'Party hat', 'Top hat', 'Crown'], 0), opt('Design', 'stand', 'Stands in', ['Nothing', 'Egg cup', 'Grass nest', 'Twig nest', 'Bunny feet'], 2), opt('Design', 'face', 'Face', ['None', 'Sparkly eyes', 'Happy eyes', 'Sleepy eyes', 'Chick', 'Bunny'], 0), opt('Design', 'wings', 'Wings', ['Off', 'On'], 0), sizeParam(),
          num('Pattern', 'count', 'Repeats around', 5, 12, 8, '', 1, many([0, 2, 3, 4, 5, 6])), num('Pattern', 'rows', 'Rows', 3, 9, 6, '', 1, many([1, 2, 3, 4, 5])), num('Pattern', 'twist', 'Stripe twist', 0, 200, 100, '%', 25, many([1])), num('Pattern', 'motif', 'Shape size', 60, 130, 100, '%', 5, many([3, 4, 5, 7])), num('Pattern', 'relief', 'Raised by', 4, 14, 8, ' x 0.1 mm'),
          num('Egg', 'height', 'Height', 80, 130, 100), num('Egg', 'width', 'Width', 80, 125, 100), num('Egg', 'point', 'Pointed top', 0, 150, 100), opt('Egg', 'fill', 'Inside', ['Solid', 'Hollow shell'], 0)
        ],
        presets: [['Folk egg', {}], ['Bunny egg', { design: 3, scheme: 1, top: 1, face: 5, stand: 4 }], ['Wavy lemon', { design: 2, scheme: 2, stand: 1 }], ['Sweetheart', { design: 4, scheme: 1, top: 2, stand: 1, rows: 5 }], ['Royal stars', { design: 5, scheme: 4, rows: 5, stand: 1 }], ['Speckled nest egg', { design: 7, scheme: 5, stand: 2 }], ['Lattice', { design: 6, scheme: 3, stand: 1 }], ['Hollow ornament', { design: 0, scheme: 6, fill: 1, top: 3, stand: 0 }], ['Candy stripes', { design: 1, scheme: 5, stand: 0 }], ['Chick egg', { design: 8, scheme: 2, face: 4, wings: 1, stand: 3 }], ['Tulip egg', { design: 0, scheme: 7, top: 4, stand: 1 }], ['Chocolate egg', { design: 6, scheme: 8, top: 5, stand: 3, count: 7 }], ['Birthday egg', { design: 5, scheme: 0, top: 6, face: 2, stand: 1, rows: 5 }]]
      }, buildEgg);
