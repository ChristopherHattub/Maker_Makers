      var CANDY = ['#ffb3cf', '#fff0a8', '#b9ecd2', '#d6c2fa', '#bfe3fb', '#ffd0a8'], INKS = ['#d7263d', '#ffffff', '#6d3fb0', '#ff4f8a'];
      function candyShape(kind, s) {
        if (kind === 1) return box2(s * 0.47, s * 0.47, s * 0.16);
        if (kind === 2) return disc2(s * 0.5);
        if (kind === 3) return function (x, y) { return (Math.hypot(x / (s * 0.58), y / (s * 0.42)) - 1) * s * 0.42; };
        if (kind === 4) return off2(star2(5, s * 0.6, s * 0.36), s * 0.03);
        var pts = []; for (var i = 0; i < 90; i++) { var a = i / 90 * TAU, z = Math.sin(a); pts.push([16.5 * z * z * z * s / 33, (12.6 * Math.cos(a) - 4.4 * Math.cos(2 * a) - 1.6 * Math.cos(3 * a) - 0.6 * Math.cos(4 * a) + 2) * s / 33]); }
        return off2(poly2(pts), s * 0.02);
      }
      function buildCandy(p, F) {
        var s = p.size, g = baked(candyShape(p.shape, s), -s * 0.75, -s * 0.75, s * 0.75, s * 0.75, 0.3), n = p.candies, B = s * 0.72, box0 = [-B, -B, B, B], font = FONTS[p.font][0], t = p.thick, ink = INKS[p.ink], cols = p.layout ? n : Math.ceil(Math.sqrt(n * 1.4)), rows = Math.ceil(n / cols), step = p.layout ? s * 0.8 : s * (p.shape === 3 ? 1.22 : p.shape === 4 ? 1.16 : 1.08) + 1.5, words = [p.t1, p.t2, p.t3, p.t4, p.t5, p.t6];
        for (var i = 0; i < n; i++) {
          var row = Math.floor(i / cols), m = Math.min(cols, n - row * cols), x = (i % cols - (m - 1) / 2) * step, y = ((rows - 1) / 2 - row) * step * 0.98 + (p.layout ? (i % 2 ? -1 : 1) * s * 0.07 : 0), turn = p.layout ? (i % 2 ? -1 : 1) * 7 : 0, lift = p.layout ? (i % 2) * 1.2 : 0, col = CANDY[(i + p.colors) % 6], id = 'candy' + (i + 1);
          var put2 = function (f, k) { return move2(f, x, y, turn, k); }, box = [x - B, y - B, x + B, y + B], body = put2(g);
          if (p.loop && i === 0) { var ly = p.shape === 0 ? s * 0.3 : s * (p.shape === 3 ? 0.42 : 0.47), top = put2(move2(disc2(4.6), p.shape === 0 ? -s * 0.27 : 0, ly + 3.2)), hole = put2(move2(disc2(2.2), p.shape === 0 ? -s * 0.27 : 0, ly + 4)); body = minus2(union2(body, top), hole); box = [x - B - 9, y - B - 9, x + B + 9, y + B + 9]; }
          F.plate(id, body, 0, t + lift, col, { box: box, cell: 0.3, soft: p.bevel ? Math.min(2.2, t * 0.4) : 0 });
          var w = write2(font, words[i], g, (p.bevel ? 2.2 : 1) + s * 0.045, { most: 3, max: s * 0.34, y: [-s * 0.06, s * 0.14], lead: 1.3, bold: p.bold ? 0.18 : 0 });
          if (p.edge) F.plate('line', put2(minus2(off2(g, -s * 0.05), off2(g, -s * 0.05 - 1.1))), t + lift - 0.6, t + lift + 0.6, ink, { box: box, cell: 0.25 });
          if (w) F.plate('words', put2(p.edge ? move2(w.g, 0, w.y * 0.08, 0, 0.88) : w.g), t + lift - 0.6, t + lift + p.raise, ink, { box: box, cell: Math.min(0.22, w.cap / 34) });
        }
      }
      //#page
      flatPage({
        code: 'MM-028', category: "VALENTINE'S // CANDY", title: 'Conversation Hearts', fileName: 'Conversation_Hearts', minFrame: 80,
        partNames: { candy1: 'Candy 1', candy2: 'Candy 2', candy3: 'Candy 3', candy4: 'Candy 4', candy5: 'Candy 5', candy6: 'Candy 6', words: 'Words', line: 'Edge line' },
        texts: [['t1', 'BE MINE'], ['t2', 'XOXO'], ['t3', 'CUTIE PIE'], ['t4', 'LOVE <3'], ['t5', 'SWEET PEA'], ['t6', 'HUG ME']].map(function (t, i) { return { key: t[0], label: 'Candy ' + (i + 1), value: t[1], max: 24 }; }),
        phrases: ['BE MINE', 'I <3 YOU', 'KISS ME', 'BFF', 'TRUE LOVE', 'YOU ROCK', 'CALL ME', 'SMILE', 'DREAM BIG', 'MARRY ME', 'UR CUTE', 'BEST MOM'],
        parameters: [
          opt('Candy', 'shape', 'Shape', ['Heart', 'Square', 'Round', 'Oval', 'Star'], 0), num('Candy', 'candies', 'Candies', 1, 6, 3, '', 1), opt('Candy', 'layout', 'Arrange', ['Separate candies', 'Joined in a row'], 0), num('Candy', 'size', 'Candy size', 25, 100, 46, 'mm', 1), num('Candy', 'thick', 'Thickness', 3, 12, 6, 'mm', 0.5), num('Candy', 'colors', 'Shuffle colors', 0, 5, 0, '', 1), opt('Candy', 'bevel', 'Edges', ['Straight', 'Soft'], 1), opt('Candy', 'edge', 'Edge line', ['Off', 'On'], 0),
          fontParam(0), opt('Text', 'ink', 'Text color', ['Red', 'White', 'Purple', 'Hot pink'], 0), num('Text', 'raise', 'Text height', 0.6, 2, 1, 'mm', 0.1), opt('Text', 'bold', 'Bold', ['Off', 'On'], 1), opt('Candy', 'loop', 'Keychain loop', ['Off', 'On (first candy)'], 0)
        ],
        presets: [['Classic trio', {}], ['Box of six', { candies: 6, size: 40 }], ['One big heart', { candies: 1, size: 90, thick: 7, t1: 'WILL YOU BE MINE', edge: 1, ink: 0 }], ['Heart garland', { layout: 1, candies: 4, colors: 3, ink: 2 }], ['Keychain', { candies: 1, loop: 1, thick: 4, t1: 'BFF <3', colors: 4, ink: 3 }], ['Mint rounds', { shape: 2, colors: 2, ink: 2, edge: 1, t1: 'SO SWEET', t2: 'YUM', t3: 'JUST FOR YOU' }], ['Gold stars', { shape: 4, colors: 1, t1: 'YOU ROCK', t2: 'STAR', t3: 'WOW', size: 56 }]]
      }, buildCandy);
