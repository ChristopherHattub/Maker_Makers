      // Coins joined by links that print in place. Each link lies on the bed under two lugs and turns on a pin; the pins and their holes are cones,
      // wide side down, so a link can turn but cannot slip off.
      var GELT = [['#ffd23f', '#e0a82e', '#fdf1d6'], ['#7cc7f5', '#ffffff', '#2f5bd8'], ['#b8bec9', '#2f5bd8', '#ffffff'], ['#ff8fc0', '#ffd23f', '#ffffff'], ['#8a5a3c', '#ffd23f', '#e0a82e'], ['#2f5bd8', '#ffd23f', '#ffffff']];
      var PAINTS = { cCoins: /^coins$/, cRim: /^(rims|links)$/, cPictures: /^(pictures|figures)$/ };
      //#sculpts star-david dove oil-jug donut-round donut-icing
      var PIN = 2, FOOT = 3.1, LINK = 1.9, OVER = 0.4;
      function buildGelt(p, F) {
        var n = p.count, C = GELT[p.scheme], R = p.diameter / 2, T = Math.max(p.thick, LINK + OVER + 1.2), g = p.clear, end = FOOT + g + 2.2, out = end + 0.8, link = Math.max(p.linkLen, 2 * end + 0.8 - (end * 2 - p.linkLen > 0 ? 0 : 0)), step = 2 * (R + out) + link, turn = n > 1 ? (p.lay === 1 ? Math.min(340 / n, 60) : p.lay === 2 ? 180 / Math.max(n - 1, 1) : 0) * TAU / 360 : 0;
        // Walk along the chain: every coin turns a little further, half of it at each pin
        var h = -turn * (n - 1) / 2, at = [0, 0], coins = [], links = [], i, x0 = BIG, x1 = -BIG, y0 = BIG, y1 = -BIG;
        for (i = 0; i < n; i++) {
          coins.push([at[0], at[1], h]);
          if (i < n - 1) { var a = [at[0] + Math.cos(h) * (R + out), at[1] + Math.sin(h) * (R + out)], m = h + turn / 2, b = [a[0] + Math.cos(m) * link, a[1] + Math.sin(m) * link]; links.push([a, b]); h += turn; at = [b[0] + Math.cos(h) * (R + out), b[1] + Math.sin(h) * (R + out)]; }
        }
        coins.forEach(function (c) { x0 = Math.min(x0, c[0]); x1 = Math.max(x1, c[0]); y0 = Math.min(y0, c[1]); y1 = Math.max(y1, c[1]); });
        coins.forEach(function (c) { c[0] -= (x0 + x1) / 2; c[1] -= (y0 + y1) / 2; }); links.forEach(function (l) { l.forEach(function (q) { q[0] -= (x0 + x1) / 2; q[1] -= (y0 + y1) / 2; }); });
        var edge = p.shape === 1 ? function (x, y) { return Math.hypot(x, y) - R + 0.5 - 0.5 * Math.cos(Math.atan2(y, x) * 40); } : p.shape === 2 ? function (x, y) { return (Math.hypot(x, y) - R + 0.9 - 0.9 * Math.cos(Math.atan2(y, x) * 12)) * 0.9; } : p.shape === 3 ? baked(off2(heart2(R * 0.92), 1), -R * 1.3, -R * 1.3, R * 1.3, R * 1.3, 0.25) : p.shape === 4 ? baked(off2(poly2(rep6(R - 2)), 2), -R * 1.2, -R * 1.2, R * 1.2, R * 1.2, 0.25) : disc2(R);
        function rep6(r) { var l = []; for (var i = 0; i < 6; i++) l.push([r * Math.cos(i * TAU / 6), r * Math.sin(i * TAU / 6)]); return l; }
        var names = ['star', 'menorah', 'dreidel', 'letter', 'smile', 'dove', 'jug', 'donut', 'flame'], coinsAll = [], loops = p.loops === 0 ? [] : p.loops === 1 ? [0] : n > 1 ? [0, n - 1] : [0];
        function round(x, y, r, w, wide, tall) { return [x - wide, y - wide, x + wide, y + wide]; }
        coins.forEach(function (c, i) {
          var X = c[0], Y = c[1], box = [X - R - 16, Y - R - 16, X + R + 16, Y + R + 16], deg = c[2] * 360 / TAU, up = p.lay === 0 ? 0 : p.lay === 1 ? deg : deg;
          var side = [i > 0 ? links[i - 1][1] : null, i < n - 1 ? links[i][0] : null].filter(Boolean), disc = move2(edge, X, Y, up);
          // The coin keeps clear of the turning links
          var parts = [], holes = [];
          if (loops.indexOf(i) >= 0) { var s = n === 1 ? 1 : i ? 1 : -1, d = n === 1 ? c[2] + TAU / 4 : c[2], e = [X + s * Math.cos(d) * (R + 3.4), Y + s * Math.sin(d) * (R + 3.4)]; parts.push(move2(disc2(5.2), e[0], e[1])); parts.push(rod2([X + s * Math.cos(d) * (R - 5), Y + s * Math.sin(d) * (R - 5)], e, 5.2, 5.2)); holes.push(move2(disc2(2.6), e[0], e[1])); }
          var body = parts.length ? union2.apply(null, [disc].concat(parts)) : disc; holes.forEach(function (q) { body = minus2(body, q); });
          var reach = side.map(function (q) { var l = links[side.length > 1 ? (q === side[0] ? i - 1 : i) : (i ? i - 1 : i)]; return off2(rod2(l[0], l[1], end, end), g + 0.15); });
          var cut = LINK + OVER;
          var lugs = side.map(function (q) { var dx = X - q[0], dy = Y - q[1], l = Math.hypot(dx, dy); return rod2(q, [q[0] + dx / l * (out + 5), q[1] + dy / l * (out + 5)], end, end * 0.86); });
          var high = lugs.length ? union2.apply(null, [body].concat(lugs)) : body;
          var low = reach.length ? minus2(high, union2.apply(null, [reach[0]].concat(reach))) : body;
          F.plate('coins' + i, low, 0, cut + 0.01, C[0], { box: box, cell: 0.32 }); F.plate('coins' + i, high, cut, T, C[0], { box: box, cell: 0.32, soft: 0.5 });
          side.forEach(function (q) { F.turned('coins' + i, [[FOOT - 0.3, 0], [FOOT, 0.3], [PIN, LINK + 0.1], [PIN, cut + 0.5]], q[0], -q[1], C[0], 40); });
          var y = T - 0.4, hi = T + p.relief, inner = move2(off2(edge, -p.rim - 0.6), X, Y, up);
          if (p.rim > 0.2) F.plate('rims', minus2(move2(off2(edge, -0.6), X, Y, up), inner), y, hi, C[1], { box: box, cell: 0.28, soft: 0.4 });
          var kind = p.design === 0 ? [0, 4, 2, 5, 1, 7, 3, 6][i % 8] : p.design === 10 ? -1 : p.design - 1, r = (R - p.rim) * (p.shape === 3 ? 0.62 : 0.72), B = [X - R, Y - R, X + R, Y + R], put2 = function (g2) { return move2(baked(g2, -R, -R, R, R, 0.16), X, Y, up); }, k = r / 10.4, o = { box: B, cell: 0.2, soft: 0.5 };
          function figure(name, at, m, color, tall) { var f = blend(name), c2 = Math.cos(up * TAU / 360), s2 = Math.sin(up * TAU / 360); F.solid('figures' + i + color, function (x, y, z) { x -= X; y -= Y; return f((c2 * x + s2 * y - at[0]) / m, (c2 * y - s2 * x - at[1]) / m, (z - T) / m) * m; }, color, { box: B, bed: T - 0.3, top: T + tall * m, cell: Math.max(0.24, m * 0.3), reach: 1 }); }
          if (kind === 0) figure('star-david', [0, 0], k * 0.98, C[2], 3.6); if (kind === 5) figure('dove', [0.6 * k, -3.6 * k], k * 0.9, '#ffffff', 6); if (kind === 6) figure('oil-jug', [-0.4 * k, -10 * k], k * 0.84, C[1], 9.4);
          if (kind === 7) { F.plate('dough', put2(disc2(r)), y, T + 2.6, '#c98a45', { box: B, cell: 0.24, soft: 1.8 }); F.plate('icing', put2(function (x, y) { return Math.hypot(x, y) - r * 0.76 - r * 0.07 * Math.sin(Math.atan2(y, x) * 7); }), T + 1, T + 3.6, '#ff8fc0', { box: B, cell: 0.2, soft: 0.8 }); var sp = []; for (var q = 0; q < 11; q++) { var w = q * 2.4, e2 = r * (0.16 + 0.5 * Math.sqrt(q / 11)); sp.push(move2(box2(r * 0.075, r * 0.02, 0.3), e2 * Math.cos(w), e2 * Math.sin(w), q * 67)); } F.plate('sprinkles', put2(union2.apply(null, sp)), T + 3.2, T + 4.2, '#ffffff', { box: B, cell: 0.14 }); }
          if (kind === 1) F.plate('pictures', put2(menorah2(r)), y, hi + 0.2, C[2], o); if (kind === 2) F.plate('pictures', put2(dreidel2(r * 1.02)), y, hi + 0.2, C[2], o); if (kind === 3) F.plate('pictures', put2(heb2('NGHSP'[i % (n > 4 ? 5 : 4)], r * 1.3)), y, hi + 0.2, C[2], o); if (kind === 8) { F.plate('pictures', put2(drop2(r * 0.95)), y, hi, '#f28c28', o); F.plate('flameIn', put2(move2(drop2(r * 0.5), 0, -r * 0.2)), T + 0.2, hi + 0.8, '#ffd23f', o); }
          if (kind === 4 || (p.design === 10 && p.face)) { var fk = r * 0.36; faceAt(X, Y, up, fk, T); }
        });
        // A face that turns with its coin
        function faceAt(X, Y, up, r, top) { var c = Math.cos(up * TAU / 360), s = Math.sin(up * TAU / 360), G = { plate: function (name, g, a, b, color, o) { F.plate(name, function (x, y) { x -= X; y -= Y; return g(c * x + s * y, c * y - s * x); }, a, b, color, { box: [X - r * 2.2, Y - r * 2.2, X + r * 2.2, Y + r * 2.2], cell: o.cell }); } }; Flat.prototype.face.call(G, 1 + 0, 0, r * 0.24, r, top); }
        links.forEach(function (l, i) {
          var A = l[0], B = l[1], slim = p.links === 1 ? 2.6 : p.links === 2 ? 2.2 : end, mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, bar = rod2(A, B, slim, slim), heart = p.links === 2 ? move2(heart2(Math.min(link * 0.3, 5)), mx, my, 0) : null, shape = union2(move2(disc2(end), A[0], A[1]), move2(disc2(end), B[0], B[1]), bar); if (heart) shape = union2(shape, heart);
          var cone = function (x, y, z) { var r = Math.min(Math.hypot(x - A[0], y - A[1]), Math.hypot(x - B[0], y - B[1])), t = clamp((z - 0.3) / (LINK - 0.2), 0, 1); return (r - lerp(FOOT, PIN, t) - g * 1.12) * 0.87; };
          var s = [Math.min(A[0], B[0]) - end - 1, Math.min(A[1], B[1]) - end - 1, Math.max(A[0], B[0]) + end + 1, Math.max(A[1], B[1]) + end + 1];
          F.solid('links' + i, function (x, y, z) { return Math.max(shape(x, y), z - LINK, -z, -cone(x, y, z)); }, C[1], { box: s, top: LINK + 0.6, cell: 0.24, free: true });
        });
      }
      //#page
      flatPage({
        code: 'MM-157', category: 'HANUKKAH // GELT', title: 'Gelt Coins & Chain', fileName: 'Gelt_Chain', minFrame: 60,
        partNames: (function () { var o = { rims: 'Rims', pictures: 'Pictures', flameIn: 'Inner flame', dough: 'Donut', icing: 'Icing', sprinkles: 'Sprinkles', eyes: 'Eyes', shine: 'Eye sparkle', mouth: 'Mouth', blush: 'Cheeks' }; for (var i = 0; i < 9; i++) { o['coins' + i] = 'Coin ' + (i + 1); o['links' + i] = 'Link ' + (i + 1); } return o; })(),
        styles: { hint: 'Print it flat in one go, then wiggle the links free', cats: [{ key: 'design', label: 'Pictures', with: { count: 1, loops: 0 } }, { key: 'shape', label: 'Coins', with: { count: 1, loops: 0 } }, { key: 'links', label: 'Links', with: { count: 2, loops: 0 } }, { key: 'lay', label: 'Lay it out' }, { key: 'loops', label: 'Hanging loops', with: { count: 2 } }, { key: 'scheme', label: 'Colors', with: { count: 1 } }] },
        paints: [['Coins', 'cCoins'], ['Rims and links', 'cRim'], ['Pictures', 'cPictures']],
        parameters: [
          num('Chain', 'count', 'Coins', 1, 9, 3, '', 1), opt('Style', 'design', 'Picture', ['A mix', 'Star of David', 'Menorah', 'Dreidel', 'Hebrew letters', 'Smiley', 'Dove', 'Oil jug', 'Donut', 'Flame', 'Blank'], 0), opt('Style', 'shape', 'Coin', ['Round', 'Milled edge', 'Flower', 'Heart', 'Six sides'], 1), opt('Style', 'links', 'Links', ['Bars', 'Dog bones', 'Hearts'], 1, function (p) { return p.count > 1; }), opt('Style', 'lay', 'Laid out', ['Straight', 'In a ring', 'In an arc'], 0, function (p) { return p.count > 1; }), opt('Style', 'loops', 'Loops', ['None', 'One end', 'Both ends'], 2), opt('Style', 'scheme', 'Colors', ['Gold', 'Sky and snow', 'Silver', 'Candy', 'Chocolate', 'Blue'], 0),
          num('Coin', 'diameter', 'Coin width', 26, 56, 34, ' mm', 1), num('Coin', 'thick', 'Thickness', 3.6, 7, 4, ' mm', 0.2), num('Coin', 'rim', 'Rim width', 0, 3, 1.4, ' mm', 0.2), num('Coin', 'relief', 'Picture height', 0.6, 1.8, 1, ' mm', 0.1), num('Chain', 'linkLen', 'Link length', 14, 30, 15, ' mm', 1, function (p) { return p.count > 1; }), num('Chain', 'clear', 'Gap in the hinges', 0.3, 0.7, 0.45, ' mm', 0.05, function (p) { return p.count > 1; })
        ],
        presets: [['Garland of three', {}], ['One smiley coin', { count: 1, design: 5, loops: 0, shape: 0 }], ['Eight nights', { count: 8, lay: 1, diameter: 30, loops: 1, links: 0 }], ['Chocolate coins', { count: 3, scheme: 4, design: 1 }], ['Dove and jug', { count: 2, design: 6, scheme: 1, shape: 2 }], ['Candy hearts', { count: 3, shape: 3, links: 2, scheme: 3, design: 5, linkLen: 18 }], ['Letter chain', { count: 4, design: 4, scheme: 5, lay: 2, diameter: 30 }], ['Donut coins', { count: 3, design: 8, scheme: 3, shape: 0 }], ['Silver medal', { count: 1, loops: 1, diameter: 52, design: 1, scheme: 2, thick: 5 }]]
      }, buildGelt);
