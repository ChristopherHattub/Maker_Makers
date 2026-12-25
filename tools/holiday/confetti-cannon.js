      var PARTY = [['#20242e', '#ffd23f', ['#ffd23f', '#ffffff', '#ff8fc0', '#7cc7f5']], ['#ff5a7f', '#ffffff', ['#ffd23f', '#7cc7f5', '#8fe0c0', '#b79cf0']], ['#2f5bd8', '#ffffff', ['#d7263d', '#ffffff', '#ffd23f', '#7cc7f5']], ['#6d3fb0', '#ffd23f', ['#ff8fc0', '#8fe0c0', '#ffd23f', '#ffffff']], ['#ffd23f', '#ffffff', ['#ff5a7f', '#7cc7f5', '#8fe0c0', '#ff9f4a']]];
      var PAINTS = { cPopper: /^popper$/, cPattern: /^(stripes|dots|rim|label)/, cStand: /^stand$/ };
      //#sculpts champagne star-puffy cloud-base disco-ball rose
      function buildPopper(p, draft) {
        var C = PARTY[p.scheme], F = new Fig(p, draft, [-62, 62, 0, 150, -46, 46], 0.55), H = 54 * p.tall / 100, r0 = 7.5, r1 = 20 * p.wide / 100, foot = 6, k = [], i;
        function rad(y) { return lerp(r0, r1, clamp((y - foot) / (H - foot), 0, 1)); }
        var ink = C[0] === '#20242e' || C[0] === '#6d3fb0' || C[0] === '#2f5bd8' ? '#ffffff' : '#20242e', bottle = p.popper === 1, box = p.popper === 2, rocket = p.popper === 3;
        // Stand
        if (p.stand === 0) F.on('stand').add('stand', lathe([[0, 0], [18, 0], [18, 2.4], [15.5, 3.6], [9.8, 5.2], [8.4, 9], [0, 9]]), C[1]);
        if (p.stand === 1) F.on('stand').add('stand', any([put(slab(baked(star2(5, 26, 13), -30, -30, 30, 30, 0.3), 2.4, 0.8), [0, 2.4, 0], 0, 1, 90), lathe([[0, 2], [12, 3], [8.6, 9], [0, 9]])], 1), C[1]);
        if (p.stand === 2) F.on('stand').add('stand', put(blend('cloud-base'), [0, 0, 0], 0, 1), '#ffffff');
        // The popper: a cone, a champagne bottle, a present or a rocket
        var k2 = H / 41, cone = bottle ? model('champagne', [0, foot - 1.5, 0], [k2 * p.wide / 100 * 1.32, k2, k2 * p.wide / 100 * 1.32]) : box ? any([put(slab(box2(r1 * 0.94, H * 0.4, 1.6), r1 * 0.94, 1.2), [0, foot + H * 0.36, 0], 0, 1)], 0) : lathe([[0, foot - 1.5], [r0, foot - 1.5], [r1, H], [0, H]]);
        if (box) rad = function () { return r1; };
        if (bottle) rad = function (y) { return 7.6 * k2 * p.wide / 100 * 1.32; };
        F.on('popper').add('popper', cone, C[0]); F.R.bones.popper.at = cone; F.R.bones.popper.skin = 'popper';
        var fy = bottle ? H * 0.34 : box ? foot + H * 0.34 : H * 0.62, y1 = bottle ? H * 0.52 : box ? H * 0.7 : H - 5, fr = bottle ? rad(0) * 0.62 : r1 * 0.5;
        if (!box) wrapOn(F, p.pattern, cone, rad, foot + 2, y1, C[2].slice(0, 3).map(function (c, i) { return p.pattern === 7 ? c : C[1]; }), { n: bottle ? 7 : 8, skip: function (x, y, z) { return p.face && z > 0 ? fr + 1.4 - Math.hypot(x * 0.8, y - fy) : -9; } });
        else F.add('stripes', any([function (x, y, z) { return Math.max(Math.min(Math.abs(x), Math.abs(z)) - 3, cone(x, y, z) - 0.9, -cone(x, y, z) - 1, p.face && z > 0 && Math.abs(x) < r1 * 0.8 ? 8 - Math.hypot(x, y - fy) : -9); }], 0), C[1], { fine: 0.46 });
        if (bottle) { F.add('label', function (x, y, z) { var d = cone(x, y, z); return Math.max(d - 0.7, -d - 1, y - H * 0.96, H * 0.66 - y); }, C[1], { fine: 0.42 }); r1 = 3.6 * k2 * p.wide / 100 * 1.32; }
        else if (box) F.add('rim', function (x, y, z) { return Math.max(box2(r1 + 0.6, r1 + 0.6, 2)(x, z), y - H - 1, H - 6 - y + 0 * x) * 0.9; }, C[1], { fine: 0.5 });
        else F.add('rim', lathe([[0, H - 5], [r1 - 0.4, H - 5], [r1 + 2.4, H - 1.6], [r1 + 2.4, H + 1], [0, H + 1]]), C[1]);
        if (rocket) F.add('fins', spin(function (x, y, z) { return Math.max(Math.abs(x) - 1.7, z - rad(y) - 11 + Math.max(0, y - foot - 8) * 0.55, 3 - z, y - foot - 30, foot - 3 - y) * 0.85; }, 4, 0.5), C[1], { fine: 0.5, drop: 12 });
        if (p.face) { F.on('popper'); F.eyes(p.face === 2 ? 3 : p.face === 3 ? 2 : 0, fr * 0.62, fy + 1, fr * 0.2 + 0.6, { color: ink }); F.smile(0, fy - fr * 0.18, fr * 0.17, fr * 0.13, 0.6, ink); F.add('blush', both2(F.lay(ell([0, 0, 0], [1.9, 1.2, 0.9]), fr * 1.02, fy - fr * 0.16, 0, 1)), '#ff9dbb', { fine: 0.4 }); }
        // The burst: a mound of crumpled paper, then streamers and confetti on thin arcs
        if (bottle) r1 = 9; F.on('fluff').add('fluff', any([ell([0, H, 0], [r1 * 0.96, r1 * 0.5, r1 * 0.96])].concat([0, 1, 2, 3, 4, 5, 6].map(function (i) { var a = i / 7 * TAU; return ball([Math.sin(a) * r1 * 0.66, H + r1 * 0.3, Math.cos(a) * r1 * 0.66], r1 * 0.32); })), 1), C[2][1]);
        var seed = p.seed * 7.13, rnd = function (k) { var v = Math.sin(k * 12.9898 + seed * 78.233) * 43758.5453; return v - Math.floor(v); };
        var pufft = put(blend('star-puffy'), [0, 0, 0], 0, 0.62), B = [[], [], [], []], n = p.count, reach = 46 * p.power / 100, sh = { 0: null, 1: disc2(4.4), 2: box2(3.9, 3.9, 0.6), 3: baked(heart2(5), -8, -8, 8, 8, 0.2) };
        for (i = 0; i < n; i++) {
          var out = Math.sqrt((i + 0.4) / n), a = i * 2.39996 + p.seed, sp = out * p.spread / 100 * 0.76, len = reach * (1.12 - 0.42 * out) * (0.72 + 0.42 * rnd(i + 50)), dx = Math.sin(a) * Math.sin(sp), dz = Math.cos(a) * Math.sin(sp) * 0.75, dy = Math.cos(sp), s0 = [dx * r1 * 0.7, H + 1, dz * r1 * 0.7], e = [s0[0] + dx * len, H + dy * len, s0[2] + dz * len], g = i % 4;
          if (p.mix !== 1 && (p.mix === 2 || i % 3 === 1)) { // streamer, waving as it climbs
            var pts = [], w = 3 + 1.2 * rnd(i + 9); for (var t = 0; t <= 14; t++) { var q = t / 14, wv = Math.sin(q * 13 + i) * w * Math.min(q * 3, 1); pts.push([lerp(s0[0], e[0], q) + Math.cos(a) * wv, lerp(H, H + dy * len * 1.05, q), lerp(s0[2], e[2], q) - Math.sin(a) * wv, 2]); }
            for (t = 2; t <= 14; t += 2) { var m = pts[t - 1]; B[g].push([path(pts.slice(t - 2, t + 1)), m, 1.8 + Math.hypot(pts[t][0] - pts[t - 2][0], pts[t][1] - pts[t - 2][1], pts[t][2] - pts[t - 2][2])]); }
          } else {
            B[g].push([cap([s0[0], H, s0[2]], e, 1.35, 1.15), [(s0[0] + e[0]) / 2, (H + e[1]) / 2, (s0[2] + e[2]) / 2], len / 2 + 1.5]);
            var kind = p.shapes === 4 ? Math.floor(rnd(i + 20) * 4) : p.shapes, sc = p.bits / 100 * (0.9 + 0.35 * rnd(i + 30));
            B[g].push([put(kind ? slab(sh[kind], 1.5, 0.9) : pufft, [e[0], e[1] + 2, e[2] + 0.5], (rnd(i + 40) - 0.5) * 50, sc, -10, (rnd(i + 60) - 0.5) * 50), [e[0], e[1] + 2, e[2] + 0.5], 8 * sc]);
          }
        }
        B.forEach(function (l, i) { if (l.length) { F.on('confetti' + (i + 1)).add('confetti' + (i + 1), crowd(l), C[2][i], { fine: 0.45 }); } });
        return F.done();
      }
      //#page
      holidayPage({
        code: 'MM-025', category: 'NEW YEAR // PARTY POPPER', title: 'Confetti Cannon', fileName: 'Confetti_Cannon', minFrame: 120,
        partNames: { stand: 'Stand', popper: 'Popper', stripes: 'Stripes', dots: 'Dots', stars: 'Stars', fins: 'Fins', label: 'Foil', blush: 'Cheeks', rim: 'Rim', eyes: 'Eyes', shine: 'Eye sparkle', mouth: 'Smile', fluff: 'Tissue paper', confetti1: 'Confetti 1', confetti2: 'Confetti 2', confetti3: 'Confetti 3', confetti4: 'Confetti 4' },
        styles: { hint: 'Pop! Pick a popper, then tune the burst', cats: [{ key: 'popper', label: 'Poppers' }, { key: 'pattern', label: 'Patterns' }, { key: 'shapes', label: 'Confetti' }, { key: 'mix', label: 'Burst' }, { key: 'face', label: 'Faces' }, { key: 'stand', label: 'Stands' }, { key: 'scheme', label: 'Colors' }] },
        paints: [['Popper', 'cPopper'], ['Pattern', 'cPattern'], ['Stand', 'cStand']],
        parameters: [
          opt('Popper', 'popper', 'Popper', ['Party cone', 'Champagne', 'Present', 'Rocket'], 0),
          opt('Popper', 'scheme', 'Colors', ['Midnight gold', 'Pink party', 'Red, white and blue', 'Grape', 'Sunshine'], 0), opt('Popper', 'pattern', 'Pattern', WRAPS, 1, function (p) { return p.popper !== 2; }), opt('Popper', 'face', 'Face', ['None', 'Sparkly', 'Happy', 'Sleepy'], 1), opt('Popper', 'stand', 'Stand', ['Round', 'Star', 'Cloud'], 0), num('Popper', 'tall', 'Popper height', 80, 140, 100), num('Popper', 'wide', 'Popper width', 85, 130, 100), sizeParam(),
          opt('Burst', 'mix', 'Burst', ['Confetti and streamers', 'Confetti only', 'Streamers only'], 0), opt('Burst', 'shapes', 'Confetti', ['Stars', 'Dots', 'Squares', 'Hearts', 'Mixed'], 4, function (p) { return p.mix !== 2; }), num('Burst', 'count', 'Pieces', 5, 30, 17, '', 1), num('Burst', 'power', 'Burst height', 70, 135, 100), num('Burst', 'spread', 'Spread', 50, 110, 100), num('Burst', 'bits', 'Confetti size', 75, 135, 100), num('Burst', 'seed', 'Shuffle', 1, 60, 7, '', 1)
        ],
        presets: [["New Year's Eve", {}], ['Birthday popper', { scheme: 1, pattern: 2, face: 1, stand: 2 }], ['Star shower', { scheme: 3, pattern: 3, shapes: 0, mix: 1, stand: 1, count: 20 }], ['Fourth of July', { scheme: 2, pattern: 1, shapes: 0, stand: 1 }], ['Streamers', { scheme: 4, pattern: 5, mix: 2, count: 14, stand: 0 }], ['Love pop', { scheme: 1, pattern: 0, face: 2, shapes: 3, mix: 1, stand: 2, count: 12 }], ['Champagne', { popper: 1, scheme: 3, pattern: 0, face: 2, mix: 0, shapes: 0, count: 14 }], ['Surprise box', { popper: 2, scheme: 4, shapes: 4, stand: 2 }], ['Rocket', { popper: 3, scheme: 2, pattern: 3, face: 0, stand: 0, shapes: 0 }]],
        tap: function () { Stage.knock([180, 700, 900, 1200]); Stage.burst(['star', 'spark', 'heart'], 'fluff', 26); return false; }
      }, buildPopper);
