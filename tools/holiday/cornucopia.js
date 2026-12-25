      var HORNS = ['#c98a45', '#8a5a2e', '#f3dfb0', '#b5472a'];
      function buildCornucopia(p, draft) {
        var F = new Fig(p, draft, [-66, 62, 0, 82, -34, 40], 0.55), R = 21 * p.mouth / 100, L = 58 * p.len / 100, col = HORNS[p.scheme], ty = p.curl / 100;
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
        if (p.bow) F.add('bow', any([both2(function () { return 9; })].concat([-1, 1].map(function (s) { return put(ell([0, 0, 0], [6.8, 4.4, 2.8]), [mx - 6 + s * 5.4, R * 1.8, R * 0.62], s * 24, 1, -20); }), [ball([mx - 6, R * 1.8 - 0.6, R * 0.66], 2.9), cap([mx - 6, R * 1.75, R * 0.68], [mx - 10, R * 1.2, R * 1.03], 1.6, 2.2), cap([mx - 6, R * 1.75, R * 0.68], [mx - 1.5, R * 1.25, R * 1.0], 1.6, 2.2)]), 0.6), '#d7263d', { fine: 0.4 });
        // The harvest: every piece stands on the bed or on its neighbours
        var s = p.fruit / 100, x0 = mx - 5;
        function pumpkin(c, r, name, color) { var e = ell(c, [r, r * 0.82, r]); F.on(name).add(name, function (x, y, z) { var d = e(x, y, z); return d > 3 ? d : d + r * 0.11 * Math.pow(Math.abs(Math.cos(Math.atan2(x - c[0], z - c[2]) * 4)), 5) - 0.2; }, color); F.add('stems', cap([c[0], c[1] + r * 0.6, c[2]], [c[0] + r * 0.18, c[1] + r * 1.12, c[2]], r * 0.17, r * 0.12), '#4f7a35', { fine: 0.4 }); }
        function apple(c, r, color, name) { F.on(name).add(name, function (x, y, z) { var a = Math.hypot(x - c[0], z - c[2]); return Math.hypot(a, (y - c[1]) * (1 + 0.012 * a)) - r + 1.5 * Math.exp(-a * a / (r * 0.9)) * (y > c[1] ? 1 : 0); }, color); F.add('stems', cap([c[0], c[1] + r * 0.6, c[2]], [c[0] + 1, c[1] + r * 1.25, c[2]], 0.9, 0.8), '#4f7a35', { fine: 0.35 }); F.add('leaves', put(ell([3.6, 0, 0], [3.6, 0.9, 1.9]), [c[0] + 0.6, c[1] + r * 1.02, c[2]], 28), '#5fae4a', { fine: 0.35 }); }
        function pear(c, r) { F.on('pear').add('pear', any([ball(c, r), ball([c[0], c[1] + r * 1.05, c[2]], r * 0.58)], r * 0.7), '#b9cf4a'); F.add('stems', cap([c[0], c[1] + r * 1.5, c[2]], [c[0] + 0.8, c[1] + r * 1.95, c[2]], 0.9, 0.8), '#4f7a35', { fine: 0.35 }); }
        function grapes(c, r) { var l = []; [[0, 0, 0], [1.6, 0, 0.3], [0.7, 0, 1.5], [-0.8, 0, 1.2], [2.3, 0, 1.7], [1.5, 0, 2.8], [0.1, 0, 2.7], [0.7, 1.2, 0.6], [1.5, 1.2, 1.5], [0, 1.15, 1.5], [0.8, 1.15, 2.3], [0.8, 2.1, 1.4]].forEach(function (q) { l.push(ball([c[0] + q[0] * r, c[1] + q[1] * r, c[2] + q[2] * r], r)); }); F.on('grapes').add('grapes', any(l), '#7b3fa0', { fine: 0.42 }); F.add('stems', cap([c[0] + 0.8 * r, c[1] + 2.6 * r, c[2] + 1.4 * r], [c[0] + 0.4 * r, c[1] + 4 * r, c[2] + 1 * r], 0.9, 0.8), '#4f7a35', { fine: 0.35 }); }
        function corn(c, r, turn) { var f = put(function (x, y, z) { var a = Math.atan2(y, x), q = Math.hypot(x, y), e = Math.sqrt(Math.max(1 - Math.pow(clamp(z / 17, -1, 1), 4), 0.02)); return Math.max(q - r * e - 0.55 * Math.abs(Math.cos(a * 6)) * Math.abs(Math.cos(z * 1.35)), Math.abs(z) - 17) * 0.8; }, c, 0, 1, 0, turn); F.on('corn').add('corn', f, '#ffd23f', { fine: 0.42 }); F.add('husk', put(any([ell([-r * 0.6, 0, 9], [r * 0.8, r * 0.95, 11]), ell([r * 0.6, 0, 9], [r * 0.8, r * 0.95, 11]), cap([0, 0, 14], [0, 0, 21], r * 0.6, 1.6)]), c, 0, 1, 0, turn), '#8fbf5a', { fine: 0.45 }); }
        var n = p.fruits;
        if (n > 0) pumpkin([x0 + 6, 9 * s, 4], 11.5 * s, 'pumpkin', '#f28c28');
        if (n > 1) apple([x0 + 19 * s + 3, 6.4 * s, -5 * s], 7.2 * s, '#d7263d', 'apple');
        if (n > 2) grapes([x0 + 15 * s + 3, 3 * s, 9 * s], 3.6 * s);
        if (n > 3) corn([x0 - 4 * s, 4.4 * s, 23 * s + (R - 21) * 0.7], 4.9 * s, 68);
        if (n > 4) pear([x0 + 5, 7 * s, -11.5 * s], 7.4 * s);
        if (n > 5) apple([x0 + 4, 9 * s + 14.4 * s, -1], 6.2 * s, '#8fbf3f', 'greenApple');
        if (n > 6) pumpkin([x0 + 30 * s, 5.4 * s, 4 * s], 6.8 * s, 'miniPumpkin', '#fdf1d6');
        // Autumn leaves flat on the bed
        if (p.leaves) { var lf = baked(leafShape(), -14, -14, 14, 14, 0.25); [[x0 + 24 * s, 17 * s, 20, '#c8452b'], [x0 + 8 * s, -23 * s, 130, '#e0902a'], [x0 + 32 * s, -9 * s, 250, '#c8452b']].forEach(function (q, i) { var c = Math.cos(q[2] * TAU / 360), t = Math.sin(q[2] * TAU / 360); F.on('leaf' + i).add(i === 1 ? 'goldLeaf' : 'redLeaves', function (x, y, z) { var a = x - q[0], b = z - q[1], d = lf(c * a + t * b, c * b - t * a); return Math.max(d, y - 1.7 + 0.5 * clamp(1 + d, 0, 1)); }, q[3], { fine: 0.4 }); }); }
        return F.done();
      }
      function leafShape() { var h = [[0, 11], [1.6, 7], [4, 8], [3.6, 4.6], [9.4, 6], [8, 3], [10.8, 1], [5.6, -1.8], [6, -4], [1, -3.4], [0.7, -10.5]]; return poly2(h.concat(h.slice(1).reverse().map(function (q) { return [-q[0], q[1]]; }))); }
      //#page
      holidayPage({
        code: 'MM-018', category: 'FALL // HARVEST', title: 'Cornucopia', fileName: 'Cornucopia', minFrame: 110,
        partNames: { horn: 'Horn', rim: 'Braided rim', bow: 'Bow', pumpkin: 'Pumpkin', miniPumpkin: 'Little pumpkin', apple: 'Red apple', greenApple: 'Green apple', pear: 'Pear', grapes: 'Grapes', corn: 'Corn', husk: 'Corn husk', stems: 'Stems', leaves: 'Fruit leaves', redLeaves: 'Red leaves', goldLeaf: 'Gold leaf' },
        styles: { cats: [{ key: 'pattern', label: 'Texture' }, { key: 'scheme', label: 'Horn color' }, { key: 'bow', label: 'Bow' }, { key: 'leaves', label: 'Leaves' }] },
        parameters: [
          opt('Style', 'pattern', 'Horn texture', ['Basket weave', 'Rope coils', 'Ribbed', 'Smooth'], 0), opt('Style', 'scheme', 'Horn color', ['Wicker', 'Dark wood', 'Straw', 'Terracotta'], 0), opt('Style', 'bow', 'Ribbon bow', ['Off', 'On'], 1), sizeParam(),
          num('Horn', 'len', 'Horn length', 80, 130, 100), num('Horn', 'mouth', 'Mouth size', 85, 125, 100), num('Horn', 'curl', 'Tail curl', 50, 160, 110), num('Horn', 'weave', 'Texture depth', 30, 140, 100, '%', 5, function (p) { return p.pattern < 3; }),
          num('Harvest', 'fruits', 'Fruit and vegetables', 0, 7, 7, ''), num('Harvest', 'fruit', 'Fruit size', 80, 115, 100), opt('Harvest', 'leaves', 'Autumn leaves', ['Off', 'On'], 1)
        ],
        presets: [['Full harvest', {}], ['Rope horn', { pattern: 1, scheme: 2, bow: 0 }], ['Long and curly', { len: 125, curl: 155, pattern: 2, scheme: 1, fruits: 5 }], ['Small favor', { size: 60, fruits: 3, leaves: 0, bow: 0 }], ['Terracotta', { scheme: 3, pattern: 3, fruits: 6 }], ['Empty horn', { fruits: 0, leaves: 0 }]]
      }, buildCornucopia);
