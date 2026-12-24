      var PARTY = [['#20242e', '#ffd23f', ['#ffd23f', '#ffffff', '#ff8fc0', '#7cc7f5']], ['#ff5a7f', '#ffffff', ['#ffd23f', '#7cc7f5', '#8fe0c0', '#b79cf0']], ['#2f5bd8', '#ffffff', ['#d7263d', '#ffffff', '#ffd23f', '#7cc7f5']], ['#6d3fb0', '#ffd23f', ['#ff8fc0', '#8fe0c0', '#ffd23f', '#ffffff']], ['#ffd23f', '#ffffff', ['#ff5a7f', '#7cc7f5', '#8fe0c0', '#ff9f4a']]];
      function buildPopper(p, draft) {
        var C = PARTY[p.scheme], F = new Fig(p, draft, [-62, 62, 0, 150, -46, 46], 0.55), H = 54 * p.tall / 100, r0 = 7.5, r1 = 20 * p.wide / 100, foot = 6, k = [], i;
        function rad(y) { return lerp(r0, r1, clamp((y - foot) / (H - foot), 0, 1)); }
        // Stand
        if (p.stand === 0) F.on('stand').add('stand', lathe([[0, 0], [18, 0], [18, 2.4], [15.5, 3.6], [9.8, 5.2], [8.4, 9], [0, 9]]), C[1]);
        if (p.stand === 1) F.on('stand').add('stand', any([put(slab(baked(star2(5, 26, 13), -30, -30, 30, 30, 0.3), 2.4, 0.8), [0, 2.4, 0], 0, 1, 90), lathe([[0, 2], [12, 3], [8.6, 9], [0, 9]])], 1), C[1]);
        if (p.stand === 2) F.on('stand').add('stand', any([0, 1, 2, 3, 4, 5, 6].map(function (i) { var a = i / 7 * TAU; return ell([Math.sin(a) * 12, 4, Math.cos(a) * 12], [7.4, 6, 7.4]); }).concat([ell([0, 5, 0], [12, 7, 12])]), 1.4), '#ffffff');
        // Popper: a cone that opens upwards
        var cone = lathe([[0, foot - 1.5], [r0, foot - 1.5], [r1, H], [0, H]]);
        F.on('popper').add('popper', cone, C[0]);
        function on(name, g, color, up) { F.add(name, function (x, y, z) { var d = cone(x, y, z); return Math.abs(d) > 3 || y > H - 2.5 || y < foot + 3 ? 4 : Math.max(g(Math.atan2(x, z), y, rad(y)), p.face && z > 0 ? r1 * 0.5 - Math.hypot(x * 0.72, y - H * 0.63) : -9, d - (up || 0.7), -d - 1) * 0.85; }, color, { fine: 0.42 }); }
        var P = p.pattern;
        if (P === 1) on('stripes', function (a, y, r) { var u = (a / TAU * 6 + y * 0.035 + 9) % 1; return (Math.abs(u - 0.5) - 0.24) / 6 * TAU * r; }, C[1]);
        if (P === 2) on('dots', function (a, y, r) { var row = Math.round((y - foot) / 8), u = a / TAU * 8 + (row & 1) * 0.5; return Math.hypot((u - Math.round(u)) / 8 * TAU * r, y - foot - row * 8) - 2.2 * r / r1 - 0.3; }, C[1]);
        if (P === 3) { var st = baked(star2(5, 4.6, 2.1), -7, -7, 7, 7, 0.2); on('stars', function (a, y, r) { var row = Math.round((y - foot - 5) / 11), u = a / TAU * 6 + (row & 1) * 0.5, s = r / r1; return st((u - Math.round(u)) / 6 * TAU * r / s, (y - foot - 5 - row * 11) / s) * s; }, C[1]); }
        if (P === 4) on('zigzag', function (a, y) { var u = Math.abs(((a / TAU * 9 + 9) % 1) * 2 - 1) * 5; return Math.abs(((y - u + 50) % 12) - 6) - 2; }, C[1]);
        F.add('rim', lathe([[0, H - 5], [r1 - 0.4, H - 5], [r1 + 2.4, H - 1.6], [r1 + 2.4, H + 1], [0, H + 1]]), C[1]);
        if (p.face) { var fy = H * 0.63; F.R.bones.popper.at = cone; F.eyes(p.face === 2 ? 3 : 0, r1 * 0.32, fy + 0.6, 2.2, { color: C[0] === '#20242e' || C[0] === '#6d3fb0' ? '#ffffff' : '#20242e' }); F.smile(0, fy - 1.6, 1.8, 1.3, 0.6, C[0] === '#20242e' || C[0] === '#6d3fb0' ? '#ffffff' : '#20242e'); }
        // The burst: a mound of crumpled paper, then streamers and confetti on thin arcs
        F.on('fluff').add('fluff', any([ell([0, H, 0], [r1 * 0.96, r1 * 0.5, r1 * 0.96])].concat([0, 1, 2, 3, 4, 5, 6].map(function (i) { var a = i / 7 * TAU; return ball([Math.sin(a) * r1 * 0.66, H + r1 * 0.3, Math.cos(a) * r1 * 0.66], r1 * 0.32); })), 1), C[2][1]);
        var seed = p.seed * 7.13, rnd = function (k) { var v = Math.sin(k * 12.9898 + seed * 78.233) * 43758.5453; return v - Math.floor(v); };
        var B = [[], [], [], []], n = p.count, reach = 46 * p.power / 100, sh = { 0: baked(star2(5, 6.6, 3.2), -8, -8, 8, 8, 0.2), 1: disc2(4.4), 2: box2(3.9, 3.9, 0.6), 3: baked(heart2(5), -8, -8, 8, 8, 0.2) };
        for (i = 0; i < n; i++) {
          var out = Math.sqrt((i + 0.4) / n), a = i * 2.39996 + p.seed, sp = out * p.spread / 100 * 0.76, len = reach * (1.12 - 0.42 * out) * (0.72 + 0.42 * rnd(i + 50)), dx = Math.sin(a) * Math.sin(sp), dz = Math.cos(a) * Math.sin(sp) * 0.75, dy = Math.cos(sp), s0 = [dx * r1 * 0.7, H + 1, dz * r1 * 0.7], e = [s0[0] + dx * len, H + dy * len, s0[2] + dz * len], g = i % 4;
          if (p.mix !== 1 && (p.mix === 2 || i % 3 === 1)) { // streamer, waving as it climbs
            var pts = [], w = 3 + 1.2 * rnd(i + 9); for (var t = 0; t <= 14; t++) { var q = t / 14, wv = Math.sin(q * 13 + i) * w * Math.min(q * 3, 1); pts.push([lerp(s0[0], e[0], q) + Math.cos(a) * wv, lerp(H, H + dy * len * 1.05, q), lerp(s0[2], e[2], q) - Math.sin(a) * wv, 2]); }
            for (t = 2; t <= 14; t += 2) { var m = pts[t - 1]; B[g].push([path(pts.slice(t - 2, t + 1)), m, 1.8 + Math.hypot(pts[t][0] - pts[t - 2][0], pts[t][1] - pts[t - 2][1], pts[t][2] - pts[t - 2][2])]); }
          } else {
            B[g].push([cap([s0[0], H, s0[2]], e, 1.35, 1.15), [(s0[0] + e[0]) / 2, (H + e[1]) / 2, (s0[2] + e[2]) / 2], len / 2 + 1.5]);
            var kind = p.shapes === 4 ? Math.floor(rnd(i + 20) * 4) : p.shapes, sc = p.size / 100 * (0.9 + 0.35 * rnd(i + 30));
            B[g].push([put(slab(sh[kind], 1.35, 0.5), [e[0], e[1] + 2, e[2] + 0.5], (rnd(i + 40) - 0.5) * 50, sc, -10, (rnd(i + 60) - 0.5) * 50), [e[0], e[1] + 2, e[2] + 0.5], 8 * sc]);
          }
        }
        B.forEach(function (l, i) { if (l.length) { F.on('confetti' + (i + 1)).add('confetti' + (i + 1), crowd(l), C[2][i], { fine: 0.45 }); } });
        return F.done();
      }
      //#page
      holidayPage({
        code: 'MM-025', category: 'NEW YEAR // PARTY POPPER', title: 'Confetti Cannon', fileName: 'Confetti_Cannon', minFrame: 120,
        partNames: { stand: 'Stand', popper: 'Popper', stripes: 'Stripes', dots: 'Dots', stars: 'Stars', zigzag: 'Zigzag', rim: 'Rim', eyes: 'Eyes', shine: 'Eye sparkle', mouth: 'Smile', fluff: 'Tissue paper', confetti1: 'Confetti 1', confetti2: 'Confetti 2', confetti3: 'Confetti 3', confetti4: 'Confetti 4' },
        parameters: [
          opt('Popper', 'scheme', 'Colors', ['Midnight gold', 'Pink party', 'Red, white and blue', 'Grape', 'Sunshine'], 0), opt('Popper', 'pattern', 'Pattern', ['Plain', 'Swirl stripes', 'Dots', 'Stars', 'Zigzag'], 1), opt('Popper', 'face', 'Face', ['None', 'Sparkly eyes', 'Happy eyes'], 0), opt('Popper', 'stand', 'Stand', ['Round', 'Star', 'Cloud'], 0), num('Popper', 'tall', 'Popper height', 80, 140, 100), num('Popper', 'wide', 'Popper width', 85, 130, 100), sizeParam(),
          opt('Burst', 'mix', 'Burst', ['Confetti and streamers', 'Confetti only', 'Streamers only'], 0), opt('Burst', 'shapes', 'Confetti', ['Stars', 'Dots', 'Squares', 'Hearts', 'Mixed'], 4, function (p) { return p.mix !== 2; }), num('Burst', 'count', 'Pieces', 5, 30, 17, '', 1), num('Burst', 'power', 'Burst height', 70, 135, 100), num('Burst', 'spread', 'Spread', 50, 110, 100), num('Burst', 'size', 'Confetti size', 75, 135, 100), num('Burst', 'seed', 'Shuffle', 1, 60, 7, '', 1)
        ],
        presets: [["New Year's Eve", {}], ['Birthday popper', { scheme: 1, pattern: 2, face: 1, stand: 2 }], ['Star shower', { scheme: 3, pattern: 3, shapes: 0, mix: 1, stand: 1, count: 20 }], ['Fourth of July', { scheme: 2, pattern: 1, shapes: 0, stand: 1 }], ['Streamers', { scheme: 4, pattern: 4, mix: 2, count: 14, stand: 0 }], ['Love pop', { scheme: 1, pattern: 0, face: 2, shapes: 3, mix: 1, stand: 2, count: 12 }]]
      }, buildPopper);
