      var CANDIES = [['#ff9cc2', '#ffe27a', '#8fe0b8', '#c3a6f7', '#92d0f7', '#ffb878'], ['#ff4f8a', '#ff8a3a', '#ffd23f', '#4fc46a', '#3fa9f5', '#8f5ae0'], ['#6b4226', '#fdf1d6', '#a86a3d', '#4a2c1a', '#e8c9a0', '#8a5a3a'], ['#ff5a7f', '#ffc1d6', '#d7263d', '#ffe3ec', '#ff8fb3', '#b8323f']], INKS = ['#d7263d', '#ffffff', '#6d3fb0', '#ff4f8a', '#6b4226'];
      var PAINTS = { cCandy: /^candy/, cWords: /^(words|line)$/, cCharm: /^charm$/ };
      //#sculpts bow rose angel-wings lips teddy
      function candyShape(kind, s) {
        if (kind === 1) return box2(s * 0.47, s * 0.47, s * 0.16);
        if (kind === 2) return disc2(s * 0.5);
        if (kind === 3) return function (x, y) { return (Math.hypot(x / (s * 0.58), y / (s * 0.42)) - 1) * s * 0.42; };
        if (kind === 4) return off2(star2(5, s * 0.6, s * 0.36), s * 0.03);
        if (kind === 5) return off2(flower2(5, s * 0.56, s * 0.38), 0);
        if (kind === 6) return union2(function (x, y) { return (Math.hypot(x / (s * 0.52), (y + s * 0.03) / (s * 0.45)) - 1) * s * 0.45; }, move2(disc2(s * 0.16), -s * 0.36, s * 0.36), move2(disc2(s * 0.16), s * 0.36, s * 0.36));
        if (kind === 7) return union2(move2(disc2(s * 0.27), -s * 0.3, -s * 0.06), move2(disc2(s * 0.34), s * 0.02, s * 0.08), move2(disc2(s * 0.25), s * 0.33, -s * 0.06), move2(box2(s * 0.34, s * 0.18, s * 0.1), 0, -s * 0.15));
        return poly2(outline(union2(rod2([0, -s * 0.43], [-s * 0.225, s * 0.17], s * 0.05, s * 0.275), rod2([0, -s * 0.43], [s * 0.225, s * 0.17], s * 0.05, s * 0.275)), [-s, -s, s, s], 0.4)[0]);
      }
      function buildCandy(p, F) {
        var s = p.candy, g = baked(candyShape(p.shape, s), -s * 0.75, -s * 0.75, s * 0.75, s * 0.75, 0.3), n = p.candies, B = s * 0.72, box0 = [-B, -B, B, B], font = FONTS[p.font][0], t = p.thick, ink = INKS[p.ink], CANDY = CANDIES[p.scheme], wide = p.charm === 3 ? 1.5 : 1, cols = p.layout ? n : Math.ceil(Math.sqrt(n * 1.4)), rows = Math.ceil(n / cols), step = p.layout ? s * 0.8 : s * (p.shape === 3 ? 1.22 : p.shape === 4 ? 1.16 : 1.08) * wide + 1.5, words = [p.t1, p.t2, p.t3, p.t4, p.t5, p.t6];
        var charms = [];
        for (var i = 0; i < n; i++) {
          var row = Math.floor(i / cols), m = Math.min(cols, n - row * cols), x = (i % cols - (m - 1) / 2) * step, y = ((rows - 1) / 2 - row) * step * 0.98 + (p.layout ? (i % 2 ? -1 : 1) * s * 0.07 : 0), turn = p.layout ? (i % 2 ? -1 : 1) * 7 : 0, lift = p.layout ? (i % 2) * 1.2 : 0, col = CANDY[(i + p.colors) % 6], id = 'candy' + (i + 1);
          var put2 = function (f, k) { return move2(f, x, y, turn, k); }, box = [x - B, y - B, x + B, y + B], body = put2(g);
          if (p.loop && i === 0) { var ly = p.shape === 0 ? s * 0.3 : s * (p.shape === 3 ? 0.42 : 0.47), top = put2(move2(disc2(4.6), p.shape === 0 ? -s * 0.27 : 0, ly + 3.2)), hole = put2(move2(disc2(2.2), p.shape === 0 ? -s * 0.27 : 0, ly + 4)); body = minus2(union2(body, top), hole); box = [x - B - 9, y - B - 9, x + B + 9, y + B + 9]; }
          F.plate(id, body, 0, t + lift, col, { box: box, cell: 0.3, soft: p.bevel === 2 ? Math.min(4, t * 0.62) : p.bevel ? Math.min(2.2, t * 0.4) : 0 });
          var said = String(words[i] || '').trim() && p.say !== 1 && !(p.say === 3 && i % 2), smile = p.say > 0 && (p.say !== 3 || i % 2), sit = p.shape === 0 ? 0.03 : 0;
          var w = !said ? null : write2(font, words[i], g, (p.bevel === 2 ? 3.4 : p.bevel ? 2.2 : 1) + s * 0.045, { most: smile ? 1 : 3, max: s * 0.34, y: smile ? [s * 0.04, s * 0.2] : [-s * 0.06, s * 0.14], lead: 1.3, bold: p.bold ? 0.18 : 0 });
          if (p.edge) F.plate('line', put2(minus2(off2(g, -s * 0.05), off2(g, -s * 0.05 - 1.1))), t + lift - 0.6, t + lift + 0.6, ink, { box: box, cell: 0.25 });
          if (w) F.plate('words', put2(p.edge ? move2(w.g, 0, w.y * 0.08, 0, 0.88) : w.g), t + lift - 0.6, t + lift + p.raise, ink, { box: box, cell: Math.min(0.22, w.cap / 34) });
          if (smile) { var fr = s * (said ? 0.085 : 0.15), fy = said ? -s * 0.15 : s * sit; F.face(p.mood || i % 3 + 1, x, y + fy, fr, t + lift, ink === '#ffffff' ? '#ffffff' : '#3a2530'); }
          if (p.charm) charms.push([x, y, lift, turn]);
        }
        if (charms.length) {
          var name = ['', 'bow', 'rose', 'angel-wings', 'lips', 'teddy'][p.charm], wings = p.charm === 3, q0 = [1e9, 1e9, -1e9, -1e9];
          var list = charms.map(function (q) { var k = s * [0, 0.0155, 0.0135, 0.066, 0.016, 0.0145][p.charm], at = wings ? [q[0], q[1] - s * 1.32 + s * 0.06, 0] : [q[0] + s * 0.29, q[1] + s * 0.31, t + q[2] - 0.6]; q0 = [Math.min(q0[0], q[0] - s), Math.min(q0[1], q[1] - s), Math.max(q0[2], q[0] + s), Math.max(q0[3], q[1] + s)]; return [wings ? model(name, at, [k, k, k * 0.45]) : put(blend(name), at, -18, k), wings ? [q[0], q[1], 0] : at, s * (wings ? 0.95 : 0.3)]; });
          if (wings) q0 = [q0[0] + s * 0.05, q0[1], q0[2] - s * 0.05, q0[3]];
          F.solid('charm', crowd(list), ['', '#ff4f8a', '#d7263d', '#ffffff', '#d7263d', '#c98a5a'][p.charm], { box: q0, top: wings ? Math.max(2.6, t * 0.7) : t + s * 0.24, bed: wings ? 0 : t - 0.6, cell: Math.max(0.34, s / 110) });
        }
      }
      //#page
      flatPage({
        code: 'MM-028', category: "VALENTINE'S // CANDY", title: 'Conversation Hearts', fileName: 'Conversation_Hearts', minFrame: 80,
        partNames: { candy1: 'Candy 1', candy2: 'Candy 2', candy3: 'Candy 3', candy4: 'Candy 4', candy5: 'Candy 5', candy6: 'Candy 6', words: 'Words', line: 'Edge line', charm: 'Little extras', eyes: 'Eyes', shine: 'Eye sparkle', mouth: 'Smile', blush: 'Cheeks' },
        styles: { hint: 'Pick a candy, then write on it', cats: [{ key: 'shape', label: 'Candies', with: { candies: 1 } }, { key: 'say', label: 'Words or faces' }, { key: 'charm', label: 'Little extras', with: { candies: 1 } }, { key: 'bevel', label: 'Edges', with: { candies: 1 } }, { key: 'scheme', label: 'Flavors' }, { key: 'layout', label: 'Arrange' }, { key: 'font', label: 'Lettering', with: { candies: 1 } }] },
        paints: [['Candy', 'cCandy'], ['Words', 'cWords'], ['Extras', 'cCharm']],
        tap: function () { Stage.knock([659, 831, 988]); Stage.burst(['heart'], undefined, 11); return false; },
        texts: [['t1', 'BE MINE'], ['t2', 'XOXO'], ['t3', 'CUTIE PIE'], ['t4', 'LOVE <3'], ['t5', 'SWEET PEA'], ['t6', 'HUG ME']].map(function (t, i) { return { key: t[0], label: 'Candy ' + (i + 1), value: t[1], max: 24, showIf: function (p) { return i < p.candies && p.say !== 1 && !(p.say === 3 && i % 2); } }; }),
        phrases: ['BE MINE', 'I <3 YOU', 'KISS ME', 'BFF', 'TRUE LOVE', 'YOU ROCK', 'CALL ME', 'SMILE', 'DREAM BIG', 'MARRY ME', 'UR CUTE', 'BEST MOM'],
        parameters: [
          opt('Candy', 'shape', 'Shape', ['Heart', 'Square', 'Round', 'Oval', 'Star', 'Flower', 'Teddy bear', 'Cloud'], 0), opt('Candy', 'say', 'Words or faces', ['Words', 'Faces', 'Words and faces', 'Taking turns'], 0), opt('Candy', 'mood', 'Mood', ['Mixed', 'Sparkly', 'Happy', 'Sleepy'], 0, function (p) { return p.say; }), opt('Candy', 'charm', 'Little extra', ['None', 'Bow', 'Rose', 'Wings', 'Kiss', 'Teddy'], 0), opt('Candy', 'scheme', 'Flavors', ['Pastel', 'Bright', 'Chocolate', 'Strawberry'], 0), num('Candy', 'candies', 'Candies', 1, 6, 3, '', 1), opt('Candy', 'layout', 'Arrange', ['Separate candies', 'Joined in a row'], 0), num('Candy', 'candy', 'Candy size', 25, 100, 46, 'mm', 1), num('Candy', 'thick', 'Thickness', 3, 12, 6, 'mm', 0.5), num('Candy', 'colors', 'Shuffle colors', 0, 5, 0, '', 1), opt('Candy', 'bevel', 'Edges', ['Straight', 'Soft', 'Puffy'], 2), opt('Candy', 'edge', 'Edge line', ['Off', 'On'], 0),
          fontParam(0), opt('Text', 'ink', 'Text color', ['Red', 'White', 'Purple', 'Hot pink', 'Chocolate'], 0), num('Text', 'raise', 'Text height', 0.6, 2, 1, 'mm', 0.1), opt('Text', 'bold', 'Bold', ['Off', 'On'], 1), opt('Candy', 'loop', 'Keychain loop', ['Off', 'On (first candy)'], 0)
        ],
        presets: [['Classic trio', {}], ['Box of six', { candies: 6, candy: 40 }], ['One big heart', { candies: 1, candy: 90, thick: 7, t1: 'WILL YOU BE MINE', edge: 1, ink: 0 }], ['Heart garland', { layout: 1, candies: 4, colors: 3, ink: 2 }], ['Keychain', { candies: 1, loop: 1, thick: 4, t1: 'BFF <3', colors: 4, ink: 3 }], ['Mint rounds', { shape: 2, colors: 2, ink: 2, edge: 1, t1: 'SO SWEET', t2: 'YUM', t3: 'JUST FOR YOU' }], ['Gold stars', { shape: 4, colors: 1, t1: 'YOU ROCK', t2: 'STAR', t3: 'WOW', candy: 56 }], ['Sweet smiles', { say: 3, charm: 1, mood: 0, candies: 4 }], ['Winged heart', { candies: 1, charm: 3, candy: 62, t1: 'XOXO', say: 2, ink: 3 }], ['Chocolate box', { scheme: 2, candies: 6, candy: 40, ink: 1, charm: 2, say: 1, shape: 1 }], ['Teddy bears', { shape: 6, say: 1, scheme: 2, candies: 3, mood: 1 }], ['Cloud nine', { shape: 7, say: 2, scheme: 0, colors: 4, ink: 2, t1: 'DREAMY', t2: 'SOFTY', t3: 'LOVE' }]]
      }, buildCandy);
