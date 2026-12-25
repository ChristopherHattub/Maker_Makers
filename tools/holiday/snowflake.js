      var ICE = [['#ffffff', '#7cc7f5', '#2f5bd8'], ['#7cc7f5', '#ffffff', '#ffffff'], ['#ffffff', '#d7263d', '#2f8f4a'], ['#ffd23f', '#ffffff', '#e0a82e'], ['#ffc9d9', '#ffffff', '#ff8fc0'], ['#b79cf0', '#ffffff', '#6d3fb0'], ['#2f5bd8', '#ffffff', '#7cc7f5'], ['#b5713a', '#ffffff', '#d7263d'], ['#8fe0c0', '#ffffff', '#1f9aa3']];
      var PAINTS = { cFlake: /^flake$/, cIcing: /^(lines|tips)$/, cMiddle: /^middle$/ };
      //#sculpts rose bow bell ginger-man reindeer star-puffy leaf-holly
      var heartWas = [0]; function heartAt(R) { if (heartWas[0] !== R) heartWas = [R, baked(heart2(R * 0.17), -R * 0.3, -R * 0.3, R * 0.3, R * 0.3, 0.2)]; return heartWas[1]; }
      // Each pattern: twigs as [where on the arm, length, angle], all shares of the arm; more: an outline of its own drawn in the folded arm (u across, v along)
      var FLAKES = [
        { twigs: [[0.42, 0.3, 58], [0.68, 0.22, 58]] }, { twigs: [[0.26, 0.3, 52], [0.4, 0.3, 52], [0.54, 0.26, 52], [0.68, 0.2, 52], [0.82, 0.13, 52]], slim: 0.8 },
        { twigs: [[0.62, 0.3, 60]], more: function (u, v, R, w) { return Math.abs(Math.max(u * 0.87 + v * 0.5, u) - R * 0.42 + 0 * v) - w * 0.42; } },
        { twigs: [[0.5, 0.16, 58]], more: function (u, v, R) { return Math.max(Math.abs(v - R * 0.78) * 0.62 + u - R * 0.17, -(Math.abs(v - R * 0.78) * 0.62 + u - R * 0.07)) * 0.85; } },
        { twigs: [[0.4, 0.24, 62]], more: function (u, v, R) { return heartAt(R)(u, v - R * 0.86); } },
        { twigs: [[0.34, 0.2, 60]], more: function (u, v, R, w) { return Math.min(Math.abs(Math.hypot(u - R * 0.15, v - R * 0.64) - R * 0.13) - w * 0.36, Math.abs(Math.hypot(u, v - R * 0.9) - R * 0.1) - w * 0.36); } },
        { twigs: [[0.3, 0.42, 64], [0.6, 0.18, 50]], slim: 1.15 },
        { twigs: [], more: function (u, v, R) { return Math.max(u - R * 0.2 * Math.sin(clamp(v / R, 0, 1) * 3.1), v - R) * 0.8; } }
      ];
      function buildFlake(p, F) {
        var C = ICE[p.scheme], R = p.radius, n = p.arms, w = p.width, t = p.thick, S = FLAKES[p.pattern], B = [-R - 12, -R - 12, R + 12, R + 12], slim = w * (S.slim || 1), i;
        function fold(x, y) { var a = Math.atan2(x, y), k = TAU / n, r = Math.sqrt(x * x + y * y); a -= Math.round(a / k) * k; return [Math.abs(r * Math.sin(a)), r * Math.cos(a)]; }
        var L = p.branch / 100, twigs = S.twigs.map(function (q) { var a = q[2] * TAU / 360, at = q[0] * R, l = q[1] * R * L; return rod2([0, at], [l * Math.sin(a), at + l * Math.cos(a)], slim * 0.46, slim * 0.4); }), arm = rod2([0, 0], [0, R - w * 0.5], w * 0.56, w * 0.5);
        var fine = baked(function (u, v) { var d = arm(u, v); for (var i = 0; i < twigs.length; i++) d = Math.min(d, twigs[i](u, v)); return S.more ? Math.min(d, S.more(u, v, R, w)) : d; }, -1, -4, R * 0.75 + 6, R + 12, 0.3);
        var hShape = baked(heart2(w * 1.25), -w * 2, -w * 2, w * 2, w * 2, 0.15), sShape = baked(star2(5, w * 1.6, w * 0.8), -w * 2, -w * 2, w * 2, w * 2, 0.15), tips = [null, function (u, v) { return Math.hypot(u, v - R) - w * 0.95; }, function (u, v) { return hShape(u, v - R); }, function (u, v) { return sShape(u, v - R); }, function (u, v) { return (Math.abs(u) * 1.35 + Math.abs(v - R)) * 0.6 - w * 0.86; }, function (u, v) { return Math.hypot(u / 0.8, v - R - w * 0.2) - w * 0.95 + (v - R) * 0.24; }][p.tips];
        var hub = p.hub / 100 * R, middle = [null, function (x, y) { var q = fold(x, y); return Math.max(q[1] * Math.cos(Math.PI / n) + q[0] * Math.sin(Math.PI / n), q[1]) - hub * 0.9; }, disc2(hub), star2(n, hub * 1.35, hub * 0.8), heart2(hub * 1.15), flower2(n, hub * 1.15, hub * 0.4)][p.middle], hb = hub * 1.6;
        if (middle) middle = baked(middle, -hb, -hb, hb, hb, hub / 70);
        var flake = function (x, y) { var q = fold(x, y), d = fine(q[0], q[1]); if (tips) d = Math.min(d, tips(q[0], q[1])); return middle ? Math.min(d, middle(x, y) + 0.8) : d; }, body = flake;
        if (p.loop) { var ly = R + (tips ? w : 0) + 2.2; body = minus2(union2(flake, move2(disc2(4.6), 0, ly)), move2(disc2(2.2), 0, ly)); }
        body = baked(body, B[0], B[1], B[2], B[3], Math.max(0.25, R / 160));
        // The flake itself, puffed up or flat
        if (p.puffy) F.solid('flake', function (x, y, z) { var d = body(x, y), k = clamp(-d / (w * 0.48), 0, 1); return Math.max(d + 0.4 * clamp(1 - z, 0, 1), (z - t * (0.45 + 0.55 * Math.sqrt(1 - (1 - k) * (1 - k)))) * 0.8, -z); }, C[0], { box: B, top: t + 1, cell: Math.max(0.42, R / 105), free: true });
        else F.plate('flake', body, 0, t, C[0], { box: B, cell: 0.32, soft: 0.5 });
        var y = t - 0.5, hi = t + p.raise;
        if (p.lines) { var line = function (x, y) { var q = fold(x, y), d = fine(q[0], q[1]); return p.lines === 1 ? d + w * 0.3 : p.lines === 2 ? Math.max(d + w * 0.18, (Math.abs(((q[1] + q[0] * 0.5) / (w * 1.15)) % 1 - 0.5) - 0.24) * w) : Math.max(Math.hypot(q[0], ((q[1] / (w * 1.05)) % 1 - 0.5) * w * 1.05) - w * 0.24, d + 0.5); }; F.plate('lines', middle ? minus2(line, off2(middle, -0.6)) : line, y, hi, C[1], { box: B, cell: 0.26 }); }
        if (tips) F.plate('tips', function (x, y) { var q = fold(x, y); return Math.max(tips(q[0], q[1]) + 0.6, p.loop && y > 0 && Math.abs(x) < 3 ? 2.9 - Math.hypot(x, y - ly) : -9); }, y, hi + 0.4, C[2], { box: B, cell: 0.24, soft: 0.6 });
        if (middle) {
          var top = hi + 0.8; F.plate('middle', middle, 0, top, C[2] === C[1] ? C[0] : p.face && C[2] === '#2f5bd8' ? '#7cc7f5' : C[2], { box: B, cell: 0.22, soft: 0.8 });
          if (p.charm) { var name = ['', 'star-puffy', 'reindeer', 'ginger-man', 'bow', 'bell', 'rose'][p.charm], k = hub * 0.092, f = put(blend(name), [0, p.charm === 5 ? -9 * k : p.charm === 2 ? -1.6 * k : 0, top], 0, k); F.solid('charm', function (x, y, z) { return f(x, y, z); }, ['', '#ffd23f', '#8a5a3c', '#b5713a', '#d7263d', '#e0a82e', '#ff8fc0'][p.charm], { box: [-hub * 1.3, -hub * 1.3, hub * 1.3, hub * 1.3], bed: top - 0.3, top: top + 14 * k, cell: Math.max(0.2, hub * 0.03), reach: 1 }); }
          else if (p.face) F.face(p.face, 0, hub * 0.1, hub * 0.42, top);
        }
        if (p.sparkle) F.plate('sparkles', function (x, y) { var q = fold(x, y), r = Math.hypot(x, y); return Math.max(Math.min(Math.hypot(q[0], q[1] - R * 0.36), Math.hypot(q[0], q[1] - R * 0.6), Math.hypot(q[0], q[1] - R * 0.78)) - w * 0.2, fine(q[0], q[1]) + 0.3); }, y, hi + 0.7, C[2], { box: B, cell: 0.2 });
      }
      //#page
      flatPage({
        code: 'MM-006', category: 'CHRISTMAS // ORNAMENTS', title: 'Snowflake Studio', fileName: 'Snowflake', minFrame: 85,
        partNames: { flake: 'Snowflake', lines: 'Icing', tips: 'Tips', middle: 'Middle', charm: 'Little figure', eyes: 'Eyes', shine: 'Eye sparkle', mouth: 'Mouth', blush: 'Cheeks', sparkles: 'Sparkles' },
        styles: { hint: 'No two are alike: mix the cards or press Surprise me', cats: [{ key: 'pattern', label: 'Snowflakes' }, { key: 'lines', label: 'Icing' }, { key: 'tips', label: 'Tips' }, { key: 'middle', label: 'Middle', with: { charm: 0 } }, { key: 'face', label: 'Faces', with: { charm: 0 } }, { key: 'charm', label: 'Little figures' }, { key: 'arms', label: 'Arms' }, { key: 'scheme', label: 'Colors' }].filter(function (c) { return c.key !== 'arms'; }) },
        paints: [['Snowflake', 'cFlake'], ['Icing', 'cIcing'], ['Middle', 'cMiddle']],
        parameters: [
          opt('Style', 'pattern', 'Pattern', ['Classic', 'Fern', 'Star crystal', 'Diamonds', 'Hearts', 'Lace', 'Big branches', 'Petals'], 0), opt('Style', 'lines', 'Icing', ['None', 'Icing line', 'Candy stripes', 'Pearls'], 1), opt('Style', 'tips', 'Tips', ['Plain', 'Balls', 'Hearts', 'Stars', 'Diamonds', 'Drops'], 1), opt('Style', 'middle', 'Middle', ['None', 'Crystal', 'Round', 'Star', 'Heart', 'Flower'], 2), opt('Style', 'face', 'Face', FACES, 1, function (p) { return p.middle > 0 && !p.charm; }), opt('Style', 'charm', 'Figure in the middle', ['None', 'Star', 'Reindeer', 'Gingerbread kid', 'Bow', 'Bell', 'Rose'], 0, function (p) { return p.middle > 0; }), opt('Style', 'puffy', 'Shape', ['Flat', 'Puffy'], 1), opt('Style', 'sparkle', 'Sparkles', ['Off', 'On'], 0), opt('Style', 'scheme', 'Colors', ['Winter', 'Ice blue', 'Peppermint', 'Gold', 'Pink', 'Lavender', 'Night sky', 'Gingerbread', 'Mint'], 0), opt('Ornament', 'loop', 'Hanging loop', ['Off', 'On'], 1),
          num('Snowflake', 'arms', 'Arms', 5, 8, 6, '', 1), num('Snowflake', 'radius', 'Radius', 22, 75, 40, ' mm', 1), num('Snowflake', 'width', 'Arm width', 3, 9, 5.4, ' mm', 0.2), num('Snowflake', 'branch', 'Branch length', 60, 130, 100), num('Snowflake', 'hub', 'Middle size', 16, 45, 30, '%', 1, function (p) { return p.middle > 0; }), num('Snowflake', 'thick', 'Thickness', 2, 8, 3.6, ' mm', 0.2), num('Snowflake', 'raise', 'Raised icing', 0.4, 2, 0.9, ' mm', 0.1)
        ],
        presets: [['Smiling snowflake', {}], ['Red-nosed friend', { pattern: 1, scheme: 2, charm: 2, middle: 2, lines: 1, tips: 0, hub: 36 }], ['Peppermint', { pattern: 6, scheme: 2, lines: 2, middle: 3, charm: 1, tips: 1 }], ['Sweetheart', { pattern: 4, scheme: 4, middle: 4, face: 2, lines: 3, tips: 0 }], ['Lace', { pattern: 5, scheme: 1, middle: 5, face: 0, tips: 0, sparkle: 1 }], ['Gingerbread', { pattern: 0, scheme: 7, charm: 3, hub: 36, tips: 2 }], ['Crystal', { pattern: 3, scheme: 5, middle: 1, face: 0, tips: 4, puffy: 0 }], ['Gold star', { pattern: 2, scheme: 3, middle: 3, face: 3, tips: 3, lines: 1 }], ['Night petals', { pattern: 7, scheme: 6, middle: 2, tips: 5, lines: 3 }], ['Window giant', { radius: 70, width: 8, pattern: 1, middle: 1, face: 0, scheme: 1, loop: 0, sparkle: 1 }]]
      }, buildFlake);
