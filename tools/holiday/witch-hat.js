      var WITCH = [['#3b2a5c', '#f28c28', '#ffd23f', '#8fe06a'], ['#23252e', '#6d3fb0', '#c7ccd8', '#d7263d'], ['#2f6b4a', '#ffd23f', '#e0a82e', '#ff8fc0'], ['#ff9fc4', '#ffffff', '#ffd23f', '#b79cf0'], ['#8a2f3f', '#20242e', '#e0a82e', '#f28c28'], ['#e9e6f5', '#7cc7f5', '#ffd23f', '#b79cf0']];
      var PAINTS = { cHat: /^(crown|brim)$/, cBand: /^band$/, cTrim: /^(buckle|trimA)$/ };
      //#sculpts hat-classic hat-crooked hat-floppy hat-curl hat-tall brim-round brim-wavy brim-curled
      var CROWNS = [['hat-classic', [[-1, 10.4], [8, 8], [18, 5]]], ['hat-crooked', [[-1, 10.6], [7, 8.6], [14, 6.8]]], ['hat-floppy', [[-1, 10.8], [8, 9], [16, 7]]], ['hat-curl', [[-1, 10.4], [9, 7.8], [19, 5.2]]], ['hat-tall', [[-1, 10], [12, 7.4], [26, 4.6]]]], BRIMS = ['brim-round', 'brim-wavy', 'brim-curled'];
      // One unit of the sculpts is 1.7 mm at 100 %. The hat is a real cap: hollow from below, so it fits over a jar, a candle or a pet's head.
      function buildHat(p, draft) {
        var C = WITCH[p.scheme], K = 1.7, F = new Fig(p, draft, [-82, 82, 0, 170, -82, 82], 0.7), W = K * p.width / 100, H = K * p.height / 100, B = K * p.brim / 100, G = CROWNS[p.crown], lift = [1.7, 2.8, 1.7][p.rim] * K - 0.7;
        var crown = model(G[0], [0, lift, 0], [W, H, W]), leaf = model(BRIMS[p.rim], [0, lift, 0], [B, K, B]), br = function (x, y, z) { return Math.min(leaf(x, y, z), Math.max(Math.hypot(x, z) - Math.max(W * 11.4, B * 11), y - lift - 2 * K)); };
        function radius(y) { y = (y - lift) / H; return W * profile(G[1], y, 1); }
        // The whole hat as one skin, for things that lie on it
        var bowl = p.hollow ? function (x, y, z) { return Math.max(Math.hypot(x, z) - radius(Math.max(y, lift)) + p.wall, (Math.hypot(x, z) + (y - lift) * 0.75 - W * 10.4 + p.wall * 1.4) * 0.8); } : null;
        function open(f) { return bowl ? function (x, y, z) { var d = f(x, y, z); return d > 5 ? d : Math.max(d, -bowl(x, y, z)); } : f; }
        F.on('hat').add('crown', open(crown), C[0], { reach: 0.8, foot: lift + 0.6 });
        F.add('brim', open(br), C[0], { reach: 0.7, foot: p.rim === 2 ? 5 : p.rim ? 4 : 1.6 });
        var bh = p.bandH * K, y0 = lift + 0.2 * K;
        var at = function (t) { return radius(lift + t * K) + 0.8; }; // how far out the band is
        F.on('band');
        if (p.band === 0 || p.band === 2) F.add('band', open(lathe([[0, y0], [at(0) + 0.7, y0], [at(p.bandH) + 0.7, y0 + bh], [0, y0 + bh]])), C[1], { fine: 0.55 });
        if (p.band === 1) F.add('band', open(function (x, y, z) { var a = Math.atan2(x, z), m = y0 + bh * 0.55, r = Math.hypot(x, z) - radius(y) - 0.9, w = 1.1 * K; return Math.min(Math.hypot(r, y - m - Math.sin(a * 9) * bh * 0.26) - w, Math.hypot(r, y - m + Math.sin(a * 9) * bh * 0.26) - w) * 0.75; }), C[1], { fine: 0.55 });
        if (p.band === 2) F.add('bandStripe', open(function (x, y, z) { var a = Math.atan2(x, z) / TAU * 16 + y / bh * 0.8, r = Math.hypot(x, z) - radius(y) - 2; return Math.max((Math.abs(a - Math.round(a)) - 0.24) * 4, Math.abs(r) - 0.6, y0 + 0.5 - y, y - y0 - bh + 0.5) * 0.7; }), C[2], { fine: 0.45 });
        if (p.band === 3) F.add('band', open(crowdUp(18, function (a) { return ball([(at(p.bandH * 0.4)) * Math.sin(a), y0 + bh * 0.42, (at(p.bandH * 0.4)) * Math.cos(a)], 1.5 * K); })), C[1], { fine: 0.5 });
        // The ornament at the front
        var my = y0 + bh * 0.5, mz = at(p.bandH * 0.5) + 0.8, s = K * p.charm / 100;
        F.on('charm');
        function front(f, dy) { return put(f, [0, my + (dy || 0), mz], 0, 1, 14); }
        if (p.front === 1) F.add('buckle', front(slab(less2(box2(4.6 * s, 3.6 * s, 0.9 * s), box2(2.7 * s, 1.8 * s, 0.3)), 1.7, 0.6)), C[2], { fine: 0.4, reach: 0.7 });
        if (p.front === 2) { F.add('charm', put(model('pumpkin-round', [0, 0, 0], 0.17 * s), [0, my - 3.6 * s, mz + 2 * s]), '#f28c28', { fine: 0.4 }); F.add('charmStem', put(cap([0, 0, 0], [1.2 * s, 3 * s, 0], 1.1 * s, 0.8 * s), [0, my + 3.4 * s, mz + 2 * s]), '#4f7a34', { fine: 0.35 }); }
        if (p.front === 3) F.add('charm', front(model('bat-flat', [0, 0, 0.6], 0.62 * s)), C[3], { fine: 0.36 });
        if (p.front === 4) { F.add('charm', front(slab(star2(5, 5.4 * s, 2.5 * s), 1.6, 0.7), 0.4), C[2], { fine: 0.38 }); }
        if (p.front === 5) { F.add('charm', front(function (x, y, z) { return slab(function (x, y) { return Math.max(Math.hypot(x, y) - 5 * s, 4 * s - Math.hypot(x - 2.4 * s, y - 0.8 * s)); }, 1.6, 0.7)(x, y, z); }), C[2], { fine: 0.38 }); }
        if (p.front === 6) { F.add('charm', front(any([both2(put(ell([3.6 * s, 0, 0], [3.8 * s, 2.7 * s, 1.8 * s]), [0, 0, 0], 12)), both2(cap([0.6 * s, -0.6 * s, 0], [3 * s, -5.4 * s, 0], 1.1 * s, 1.5 * s)), ball([0, 0, 0.6], 1.7 * s)], 0.6)), C[1] === '#20242e' ? C[3] : C[3], { fine: 0.38 }); }
        // Along the brim, and hanging on the crown
        F.on('trim');
        var R = 15.4 * B, ry = lift + (p.rim === 2 ? 5 : 0.2) * K, n = p.trimCount;
        // The top of the brim in direction a, a little further in where the edge dips
        function brimSpot(a) { for (var r = R; r > R * 0.7; r -= 0.4 * K) for (var y = ry + 7 * K; y > 0; y -= 0.25) if (leaf(r * Math.sin(a), y, r * Math.cos(a)) < 0) return [r * Math.sin(a), y, r * Math.cos(a)]; return [R * Math.sin(a), ry, R * Math.cos(a)]; }
        if (p.trim === 1) crowdTwo(function (q) { return ell([q[0], q[1] + 0.8, q[2]], [1.5 * K, 1.3 * K, 1.5 * K]); }, ['trimA', 'trimB'], [C[2], C[3]]);
        if (p.trim === 2) crowdTwo(function (q) { return put(slab(star2(5, 2.9 * K, 1.35 * K), 1.5, 0.6), [q[0], q[1], q[2]], 0, 1, -90, 0); }, ['trimA', 'trimB'], [C[2], C[3]]);
        if (p.trim === 3) { crowdTwo(function (q) { return put(model('pumpkin-squat', [0, 0, 0], 0.085 * K), [q[0], q[1] - 0.8, q[2]]); }, ['trimA', 'trimA'], ['#f28c28', '#f28c28']); }
        function crowdUp(m, f) { var l = []; for (var i = 0; i < m; i++) l.push([f(i / m * TAU), [at(p.bandH * 0.4) * Math.sin(i / m * TAU), y0 + bh * 0.42, at(p.bandH * 0.4) * Math.cos(i / m * TAU)], 1.6 * K]); return crowd(l); }
        function crowdTwo(f, names, colors) { [0, 1].forEach(function (k) { var l = []; for (var i = k; i < n; i += 2) { var q = brimSpot((i + 0.5) / n * TAU); l.push([f(q), [q[0], q[1] + 1, q[2]], 3.4 * K]); } if (l.length) F.add(names[k] + (names[0] === names[1] && k ? '2' : ''), crowd(l), colors[k], { fine: 0.45 }); }); }
        if (p.stars) stickSpots();
        function stickSpots() {
          var l = [];
          for (var i = 0; i < 15; i++) l.push([i * 2.4, lift + (p.bandH + 3 + i * 1.35) * H, (1.7 - i * 0.05) * K]);
          var up = p.stars === 1 ? function (r) { return star2(5, r, r * 0.46); } : p.stars === 2 ? function (r) { return disc2(r * 0.62); } : function (r) { return heart2(r * 0.9); }, gs = l.map(function (q) { return up(q[2]); });
          F.add('spots', function (x, y, z) { var d = crown(x, y, z); if (d > 3 || d < -3) return Math.max(3, Math.abs(d)); var a = Math.atan2(x, z), r = Math.max(Math.hypot(x, z), 1), m = BIG; for (var i = 0; i < l.length; i++) { if (Math.abs(y - l[i][1]) > 6) continue; var t = a - l[i][0]; t -= Math.round(t / TAU) * TAU; m = Math.min(m, gs[i](t * r, y - l[i][1])); } return Math.max(Math.min(m, 6), d - 0.9, -d - 1.2); }, C[2], { fine: 0.4 });
        }
        stickOn(F, p, function (x, y, z) { return Math.min(crown(x, y, z), br(x, y, z)); });
        return F.done();
      }
      //#page
      holidayPage({
        code: 'MM-005', category: 'SPOOKY // HEADWEAR', title: "Witch's Hat", fileName: 'Witch_Hat', minFrame: 100,
        partNames: { crown: 'Crown', brim: 'Brim', band: 'Hat band', bandStripe: 'Band stripes', buckle: 'Buckle', charm: 'Ornament', charmStem: 'Pumpkin stem', trimA: 'Brim trim', trimB: 'Second trim color', trimA2: 'Brim trim', spots: 'Pattern' },
        styles: { view: [18, 16], cats: [{ key: 'crown', label: 'Crowns' }, { key: 'rim', label: 'Brims' }, { key: 'band', label: 'Hat bands' }, { key: 'front', label: 'Ornaments', view: [0, 10] }, { key: 'trim', label: 'Around the brim', view: [18, 40] }, { key: 'stars', label: 'Pattern' }, { key: 'scheme', label: 'Colors' }] },
        paints: [['Hat', 'cHat'], ['Band', 'cBand'], ['Buckle and trim', 'cTrim']],
        stickers: { on: /^(crown|brim|band|spots|sticker)/, sizes: [5, 22, 11], shapes: [['star', 'Star'], ['moon', 'Moon'], ['bat', 'Bat'], ['heart', 'Heart'], ['bolt', 'Lightning'], ['flower', 'Flower'], ['dot', 'Dot']] },
        parameters: [
          opt('Style', 'crown', 'Crown', ['Classic', 'Crooked', 'Floppy', 'Curly tip', 'Tall and pointy'], 1), opt('Style', 'rim', 'Brim', ['Flat', 'Wavy', 'Curled up'], 1), opt('Style', 'band', 'Hat band', ['Ribbon', 'Braid', 'Candy stripes', 'Pearls', 'None'], 0), opt('Style', 'front', 'Ornament', ['Nothing', 'Buckle', 'Pumpkin', 'Bat', 'Star', 'Moon', 'Bow'], 1),
          opt('Style', 'trim', 'Around the brim', ['Plain', 'Beads', 'Stars', 'Little pumpkins'], 0), opt('Style', 'stars', 'Pattern', ['Plain', 'Stars', 'Dots', 'Hearts'], 0), opt('Style', 'scheme', 'Colors', ['Midnight purple', 'Classic black', 'Forest witch', 'Good fairy', 'Harvest red', 'Frost'], 0), sizeParam(),
          num('Hat', 'height', 'Crown height', 70, 140, 100), num('Hat', 'width', 'Crown width', 80, 125, 100), num('Hat', 'brim', 'Brim width', 85, 145, 110), num('Trim', 'bandH', 'Band height', 2, 8, 4, '', 0.5, function (p) { return p.band < 4; }), num('Trim', 'charm', 'Ornament size', 70, 150, 100, '%', 5, function (p) { return p.front > 0; }), num('Trim', 'trimCount', 'Trim pieces', 6, 24, 14, '', 2, function (p) { return p.trim > 0; }),
          opt('Underside', 'hollow', 'Underside', ['Flat and solid', 'Hollow, to wear on something'], 0), num('Underside', 'wall', 'Wall thickness', 1.6, 4, 2.2, ' mm', 0.2, function (p) { return p.hollow; })
        ],
        presets: [['Crooked witch', {}], ['Storybook', { crown: 0, rim: 0, scheme: 1, band: 0, stars: 1 }], ['Pumpkin picker', { crown: 2, rim: 1, front: 2, trim: 3, scheme: 4 }], ['Good fairy', { crown: 3, rim: 2, front: 4, trim: 2, scheme: 3, band: 3 }], ['Bat keeper', { crown: 4, rim: 0, front: 3, scheme: 1, band: 2 }], ['Moon reader', { crown: 3, rim: 1, front: 5, stars: 1, scheme: 0, band: 1 }], ['Forest witch', { crown: 2, rim: 2, front: 6, band: 1, scheme: 2, stars: 2 }], ['Frost witch', { crown: 0, rim: 1, front: 4, trim: 1, scheme: 5 }], ['Jar topper', { crown: 1, rim: 0, hollow: 1, front: 1, scheme: 4 }]]
      }, buildHat);
