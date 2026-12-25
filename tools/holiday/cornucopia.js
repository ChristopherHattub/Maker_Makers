      var HORNS = ['#c98a45', '#8a5a2e', '#f3dfb0', '#b5472a'];
      var PAINTS = { cHorn: /^(horn|rim)$/, cBow: /^bow$/, cPumpkin: /^pumpkin$/ };
      //#sculpts pumpkin-squat pumpkin-round stem-curly apple pear grapes corn-cob corn-husk gourd bread wheat bow leaf-maple leaf-oak leaf-plain sunflower daisy rose crow robin
      function buildCornucopia(p, draft) {
        var F = new Fig(p, draft, [-70, 74, 0, 90, -40, 46], 0.55), R = 21 * p.mouth / 100, L = 58 * p.len / 100, col = HORNS[p.scheme], ty = p.curl / 100;
        // The middle line of the horn, from the mouth (right) to the tail, which rises and curls over
        var ctl = [[L * 0.42, R * 0.82, R], [L * 0.1, R * 0.8, R * 0.93], [-L * 0.26, R * 0.74, R * 0.74], [-L * 0.56, R * 0.86, R * 0.5], [-L * 0.76, R * 1.2, R * 0.32], [-L * 0.82, R * (1.2 + 0.62 * ty), R * 0.21], [-L * (0.82 - 0.09 * ty), R * (1.2 + 1.1 * ty), R * 0.13], [-L * (0.82 - 0.2 * ty), R * (1.2 + 1.2 * ty), R * 0.085]];
        var line = curve(ctl, 6), len = [0], i;
        for (i = 1; i < line.length; i++) len.push(len[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
        function along(x, y, z) { // [distance to the skin, way along, angle]
          var best = BIG, q = null;
          for (var i = 1; i < line.length; i++) {
            var a = line[i - 1], b = line[i], dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy), 0, 1), u = x - a[0] - dx * t, v = y - a[1] - dy * t, d = Math.sqrt(u * u + v * v + z * z) - lerp(a[2], b[2], t);
            if (d < best) { best = d; q = [i, t, u, v, dx, dy]; }
          }
          return [best, lerp(len[q[0] - 1], len[q[0]], q[1]), Math.atan2(z, (q[3] * q[4] - q[2] * q[5]) / Math.hypot(q[4], q[5]))];
        }
        var mx = L * 0.42, amp = p.weave / 100 * 1.1, step = 4.6;
        var weave = p.pattern === 0 ? function (q) { var row = q[1] / step, n = 18, a = q[2] / TAU * n; return Math.abs(Math.sin(row * Math.PI)) * (0.55 + 0.45 * Math.sin(a * Math.PI + Math.floor(row) * Math.PI)); }
          : p.pattern === 1 ? function (q) { return Math.abs(Math.sin(q[1] / 5.4 * Math.PI + q[2])); } : p.pattern === 2 ? function (q) { return Math.pow(Math.abs(Math.cos(q[2] * 6 + q[1] * 0.11)), 0.7); } : function () { return 0; };
        var skin = function (x, y, z) { var q = along(x, y, z); if (q[0] > 4 || q[0] < -6) return q[0]; return q[0] - amp * weave(q) * clamp(1 - q[1] / len[len.length - 1] * 0.6, 0.3, 1); };
        var solid = function (x, y, z) { var d = skin(x, y, z); if (d > 5) return d; d = Math.max(d, x - mx); if (x > mx - 24) d = Math.max(d, -(Math.hypot(y - ctl[0][1], z) - R + 3.4 + (mx - x) * 1.05) * 0.69); return d; };
        F.on('horn').add('horn', solid, col, { reach: 0.95 });
        // Braided rim
        F.add('rim', function (x, y, z) { var a = Math.atan2(z, y - ctl[0][1]), r = Math.hypot(y - ctl[0][1], z) - R - 0.2, u = x - mx; return Math.min(Math.hypot(r - 1.1 * Math.cos(a * 9), u - 1.3 * Math.sin(a * 9)), Math.hypot(r + 1.1 * Math.cos(a * 9), u + 1.3 * Math.sin(a * 9))) * 0.8 - 2; }, mix(col, '#ffffff', 0.18));
        if (p.bow) F.on('bow').add('bow', model('bow', [mx - 7, R * 1.74, R * 0.6], 1.25, 0, -30), ['', '#d7263d', '#f2a02b', '#6b8f3f'][p.bow], { fine: 0.42, reach: 0.8, drop: 7 });
        if (p.guest === 1) crowAt(F, [mx - 27, R * 1.6, 1], 1.15, 25);
        if (p.guest === 2) robinAt(F, [mx - 27, R * 1.62, 1], 1.2, 30);
        // The harvest: every piece stands on the bed or on its neighbours
        var s = p.fruit / 100, x0 = mx - 5;
        function stem(c, h, col) { F.add('stems', cap([c[0], c[1] + h * 0.8, c[2]], [c[0] + 1, c[1] + h + 4 * s, c[2]], 1, 0.9), col || '#6b4226', { fine: 0.35 }); }
        function fruit(name, sculpt, at, k, color, h, leaf, turn) { var c = [at[0], Math.max(at[1], 0), at[2]]; F.on(name).add(name, model(sculpt, c, k, 0, 0, turn || 0), color, { foot: c[1] < 1 ? 1 : 0, reach: 0.8, fine: 0.48 }); if (h) stem(c, h * k); if (leaf) F.add('leaves', model('leaf-plain', [c[0] + 0.6, c[1] + h * k + 1.4, c[2]], 0.34 * s, -62, 0, 20), '#5fae4a', { fine: 0.35, drop: 4 }); }
        function bloom(name, sculpt, at, k, color, heart) { var lie = function (f) { return put(f, at, 0, k, -62, 14); }; F.on(name).add(name, lie(blend(sculpt)), color, { fine: 0.42, reach: 0.8, drop: 12 }); if (heart) F.add('hearts', lie(ell([0, 0, 1.6], [4.4, 4.4, 2.6])), heart, { fine: 0.4 }); }
        var n = p.fruits, baker = p.fill === 1, garden = p.fill === 2, front = [x0 + 30 * s, 0, 4 * s];
        if (n > 0) pumpkinAt(F, 'pumpkin', [x0 + 6, 0, 3], 13.6 * s, '#f28c28');
        if (n > 1) { if (garden) bloom('sunflower', 'sunflower', [x0 + 19 * s + 3, 8 * s, -7 * s], 0.78 * s, '#ffc93c', '#6b4226'); else if (baker) fruit('bread', 'bread', [x0 + 20 * s + 3, 0, -8 * s], 0.95 * s, '#d99a4e'); else fruit('apple', 'apple', [x0 + 19 * s + 3, 0, -6 * s], 0.98 * s, '#d7263d', 11, true); }
        if (n > 2) { F.on('grapes').add('grapes', model('grapes', [x0 + 18 * s + 3, 0, 12 * s], 0.98 * s), p.fill ? '#8fbf3f' : '#7b3fa0', { fine: 0.45, foot: 1.4, reach: 0.8 }); F.add('stems', cap([x0 + 18 * s + 3, 12 * s, 12 * s], [x0 + 19 * s + 3, 18 * s, 12 * s], 1, 0.9), '#6b4226', { fine: 0.35 }); }
        if (n > 3) { if (baker) F.on('wheat').add('wheat', any([-1, 0, 1].map(function (i) { return model('wheat', [x0 - 6 * s, 1.2, 25 * s + (R - 21) * 0.7], [1.25, 1.1, 1.6], -78 + i * 13, 0); }).map(function (f) { return f; })), '#e8b84a', { fine: 0.42 }); else cornAt(F, [x0 - 4 * s, 5.4 * s, 24 * s + (R - 21) * 0.7], 1.02 * s, 0, 246); }
        if (n > 4) { if (garden) bloom('daisy', 'daisy', [x0 + 7, 8 * s, -15 * s], 0.8 * s, '#ffffff', '#ffc93c'); else fruit('pear', 'pear', [x0 + 6, 0, -14 * s], 0.95 * s, baker ? '#e0902a' : '#b9cf4a', 20, !baker); }
        if (n > 5) { if (garden) bloom('rose', 'rose', [x0 + 14 * s, 15 * s, 3], 0.95 * s, '#e2556a'); else fruit(baker ? 'gourd' : 'greenApple', baker ? 'gourd' : 'apple', [x0 + 17 * s, 11.4 * s, 3 * s], 0.8 * s, baker ? '#f2c14e' : '#8fbf3f', baker ? 0 : 11, false, -40); }
        if (n > 6) pumpkinAt(F, 'miniPumpkin', [front[0] + 3, 0, front[2]], 8.6 * s, '#fdf1d6');
        if (p.face && n > 6) { F.on('miniPumpkin'); faceOn(F, p.face, front[0] + 3, 5.2 * s, 9 * s); }
        // Autumn leaves flat on the bed
        if (p.leaves) [[x0 + 38 * s, 13 * s, -100, '#c8452b', 'leaf-maple', 'redLeaves'], [x0 + 10 * s, -20 * s, 170, '#e0902a', 'leaf-oak', 'goldLeaf'], [x0 + 34 * s, -9 * s, 110, '#c8452b', 'leaf-maple', 'redLeaves']].forEach(function (q, i) { F.on('leaf' + i).add(q[5], put(model(q[4], [0, 0, 0], [0.95, 0.95, 0.7], q[2]), [q[0], 0.7, q[1]], 0, 1, -90), q[3], { fine: 0.4 }); });
        F.on('horn'); stickOn(F, p, solid);
        return F.done();
      }
      //#page
      holidayPage({
        code: 'MM-018', category: 'FALL // HARVEST', title: 'Cornucopia', fileName: 'Cornucopia', minFrame: 110,
        partNames: { horn: 'Horn', rim: 'Braided rim', bow: 'Bow', bread: 'Bread', wheat: 'Wheat', gourd: 'Gourd', sunflower: 'Sunflower', daisy: 'Daisy', rose: 'Rose', hearts: 'Flower middles', crow: 'Crow', crowBeak: 'Crow beak', crowEyes: 'Crow eyes', crowPupils: 'Crow pupils', robin: 'Robin', robinBelly: 'Robin belly', robinEyes: 'Robin eyes', robinBeak: 'Robin beak', eyes: 'Eyes', shine: 'Eye sparkle', mouth: 'Smile', blush: 'Cheeks', pumpkin: 'Pumpkin', miniPumpkin: 'Little pumpkin', apple: 'Red apple', greenApple: 'Green apple', pear: 'Pear', grapes: 'Grapes', corn: 'Corn', husk: 'Corn husk', stems: 'Stems', leaves: 'Fruit leaves', redLeaves: 'Red leaves', goldLeaf: 'Gold leaf' },
        styles: { view: [20, 14], hint: 'Pick the horn, what spills out and a guest', cats: [{ key: 'fill', label: 'Harvest' }, { key: 'guest', label: 'Guest on the horn' }, { key: 'face', label: 'Little pumpkin face' }, { key: 'pattern', label: 'Texture' }, { key: 'scheme', label: 'Horn color' }, { key: 'bow', label: 'Bow' }, { key: 'leaves', label: 'Leaves' }] },
        paints: [['Horn', 'cHorn'], ['Bow', 'cBow'], ['Pumpkin', 'cPumpkin']],
        stickers: { on: /^(horn|pumpkin)$/, sizes: [4, 20, 9], shapes: [['heart', 'Heart'], ['star', 'Star'], ['flower', 'Flower'], ['dot', 'Dot']] },
        tap: function () { Stage.knock([392, 523, 440, 587]); Stage.burst(['leaf', 'heart'], undefined, 9); return false; },
        parameters: [
          opt('Style', 'fill', 'Harvest', ['Fruit and corn', 'Bread and wheat', 'Garden flowers'], 0), opt('Style', 'guest', 'Guest on the horn', ['Nobody', 'Crow', 'Robin'], 0), opt('Style', 'face', 'Little pumpkin face', ['None', 'Sparkly eyes', 'Happy eyes', 'Sleepy eyes'], 1, function (p) { return p.fruits > 6; }),
          opt('Style', 'pattern', 'Horn texture', ['Basket weave', 'Rope coils', 'Ribbed', 'Smooth'], 0), opt('Style', 'scheme', 'Horn color', ['Wicker', 'Dark wood', 'Straw', 'Terracotta'], 0), opt('Style', 'bow', 'Ribbon bow', ['None', 'Red', 'Gold', 'Olive'], 1), sizeParam(),
          num('Horn', 'len', 'Horn length', 80, 130, 100), num('Horn', 'mouth', 'Mouth size', 85, 125, 100), num('Horn', 'curl', 'Tail curl', 50, 160, 110), num('Horn', 'weave', 'Texture depth', 30, 140, 100, '%', 5, function (p) { return p.pattern < 3; }),
          num('Harvest', 'fruits', 'Fruit and vegetables', 0, 7, 7, ''), num('Harvest', 'fruit', 'Fruit size', 80, 115, 100), opt('Harvest', 'leaves', 'Autumn leaves', ['Off', 'On'], 1)
        ],
        presets: [['Full harvest', {}], ['Rope horn', { pattern: 1, scheme: 2, bow: 0 }], ['Long and curly', { len: 125, curl: 155, pattern: 2, scheme: 1, fruits: 5 }], ['Small favor', { size: 60, fruits: 3, leaves: 0, bow: 0 }], ['Terracotta', { scheme: 3, pattern: 3, fruits: 6 }], ['Bread basket', { fill: 1, bow: 2, pattern: 1 }], ['Garden horn', { fill: 2, scheme: 2, bow: 3, guest: 2 }], ['Crow on watch', { guest: 1, scheme: 1, face: 3, bow: 0 }], ['Empty horn', { fruits: 0, leaves: 0 }]]
      }, buildCornucopia);
