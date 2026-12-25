      var IRON = [['#ffc93f', '#e09a1e', '#3f9b4e'], ['#b8bec9', '#7d8595', '#3f9b4e'], ['#2f7d43', '#1f5f38', '#ffd23f'], ['#c98a45', '#8a5a2e', '#3f9b4e'], ['#20242e', '#4a4d5c', '#6cd05a'], ['#ff8fc0', '#d9608f', '#3f9b4e'], ['#8fd8f5', '#4a9fd0', '#ff9f1c'], ['#b79cf0', '#8a6bd0', '#7cd96a']];
      var PAINTS = { cShoe: /^(shoe|face|bridge)$/, cGroove: /^groove$/, cClover: /^clover/, cRibbon: /^ribbon/, cExtra: /^charm/ };
      //#sculpts clover-three clover-four bow daisy rose star-puffy gold-coin
      function buildShoe(p, F) {
        var C = IRON[p.scheme], R = p.width / 2, w = p.band, t = p.thick, gap = (360 - p.span) / 2 * TAU / 360, B = [-R - 16, -R * 1.3 - 14, R + 16, R * 1.2 + 14], i, line = [], r = R - w / 2, sgn = p.down ? -1 : 1;
        // Middle line: round at the toe, legs drawn in a little at the heels; the band is widest at the toe
        function mid(u) { var a = u * (Math.PI - gap), x = Math.sin(a) * r * 0.96, y = -Math.cos(a) * r * 1.08; return [x, y]; }
        for (i = 0; i <= 44; i++) { var u = -1 + i / 22, q = mid(u); line.push([q[0], q[1], w / 2 * (1.12 - 0.26 * u * u)]); }
        function flip(g) { return sgn > 0 ? g : function (x, y) { return g(x, -y); }; }
        var shoe = line2(line), end = [line[0], line[44]], heel = union2(move2(box2(w * 0.5, w * 0.36, 1.4), end[0][0] - 0.4, end[0][1] + 0.4, -14), move2(box2(w * 0.5, w * 0.36, 1.4), end[1][0] + 0.4, end[1][1] + 0.4, 14));
        shoe = baked(flip(union2(shoe, heel)), B[0], B[1], B[2], B[3], 0.35);
        var holes = [], groove = [], n = p.nails;
        [-1, 1].forEach(function (s) { for (var i = 0; i < n; i++) { var u = s * lerp(0.26, 0.74, n === 1 ? 0.5 : i / (n - 1)), a = mid(u), b = mid(u + 0.01), ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 360 / TAU; holes.push(move2(box2(p.hole * 0.75, p.hole * 0.5, 0.4), a[0], a[1], ang)); } if (n) { var g = []; for (i = 0; i <= 14; i++) { var q = mid(s * lerp(0.2, 0.8, i / 14)); g.push([q[0], q[1], w * 0.16]); } groove.push(line2(g)); } });
        var hang = []; if (p.loop) [0, 44].forEach(function (k) { hang.push(move2(disc2(1.9), line[k][0], line[k][1] + 0.4)); });
        var hole = baked(flip(union2.apply(null, holes.concat(hang, [function () { return 9; }]))), B[0], B[1], B[2], B[3], 0.2), slot = groove.length && baked(flip(union2.apply(null, groove)), B[0], B[1], B[2], B[3], 0.3), body = minus2(shoe, hole);
        F.plate('shoe', body, 0, t, C[0], { box: B, cell: 0.28 });
        var rail = groove.length ? minus2(minus2(shoe, slot), hole) : body;
        F.plate('face', off2(rail, -0.5), t - 0.4, t + 1.3, C[0], { box: B, cell: 0.26, soft: 0.7 });
        if (groove.length) F.plate('groove', minus2(slot, hole), t - 0.4, t + 0.25, C[1], { box: B, cell: 0.24 });
        // Clovers on the toe, or one hanging in the middle on a bridge
        var puffy = []; // each clover: an outline that stands on the bed, with a puffy one sculpted in Blender on it
        function clover(x, y, s, deg, y0) { var whole = move2(union2(clover2(p.leaves + 3, s), cloverStem(s, s * 0.13)), x, y, deg), at = [x, y, t + 1.2]; F.plate('cloverBack', off2(whole, 0.7), y0, t + 1.5, mix(C[2], '#000000', 0.25), { box: B, cell: 0.24, soft: 0.4 }); puffy.push([put(blend(p.leaves ? 'clover-four' : 'clover-three'), at, deg + (p.leaves ? 45 : 0), s / 9.4), at, s * 1.2]); }
        var toe = sgn * -r * 1.08;
        if (p.clover === 1) clover(0, toe + sgn * w * 0.1, w * 0.86 * p.cloverSize / 100, 0, 0);
        if (p.clover === 2) { clover(0, toe, w * 0.8 * p.cloverSize / 100, 0, 0); [-1, 1].forEach(function (s) { var q = mid(s * 0.98); clover(q[0], sgn * (q[1] - w * 0.25), w * 0.62 * p.cloverSize / 100, s * 20, 0); }); }
        if (p.clover === 3) { var s0 = r * 0.52 * p.cloverSize / 100; F.plate('bridge', minus2(rod2([0, toe], [0, sgn * r * 0.02], 2.6, 2.2), off2(shoe, -1)), 0, t * 0.7, C[0], { box: B, cell: 0.28 }); clover(0, sgn * r * 0.04, s0, 0, 0); }
        if (puffy.length) F.solid('clover', crowd(puffy), C[2], { box: B, top: t + 9, bed: t + 0.8, cell: 0.36 });
        // A bow, flowers, stars or coins on the shoe
        if (p.charm) {
          var spots = p.charm === 1 ? [[0, toe, w * 0.085, 0]] : [-0.92, -0.5, 0.5, 0.92].map(function (u) { var q = mid(u); return [q[0], sgn * q[1], w * (p.charm === 4 ? 0.044 : 0.052), u * 20]; });
          var CH = { 1: ['bow', '#ff5a7f'], 2: ['daisy', '#ffffff'], 3: ['star-puffy', '#ffd23f'], 4: ['gold-coin', '#ffc93f'], 5: ['rose', '#ff6f9c'] }[p.charm];
          F.solid('charm', crowd(spots.map(function (q) { var at = [q[0], q[1], t + (p.charm === 4 ? 0.8 : 1)], f = blend(CH[0]), g = p.charm === 4 ? function (x, y, z) { return f(x, z, -y); } : f; return [put(g, at, -q[3], q[2] * (p.charm === 3 ? 0.9 : 1)), at, q[2] * 15]; })), CH[1], { box: B, top: t + w * 0.7 + 2, bed: t + 0.6, cell: 0.36 });
          if (p.charm === 2) F.solid('charmDots', crowd(spots.map(function (q) { var at = [q[0], q[1], t + 1 + q[2] * 1.6]; return [ell(at, [q[2] * 2.6, q[2] * 2.6, q[2] * 1.7]), at, q[2] * 3]; })), '#ffd23f', { box: B, top: t + w * 0.3 + 3, bed: t + 1, cell: 0.3 });
        }
        if (p.face && p.clover !== 1 && p.clover !== 2 && p.charm !== 1) F.face(p.face, 0, toe, w * 0.24, t + 1.3, bright(C[0]) ? '#20242e' : '#ffffff');
        // Words on a ribbon across the shoe
        if (String(p.words || '').trim()) {
          var ww = R * 1.22, hh = Math.max(6.5, R * 0.2), y = p.clover === 3 ? sgn * -r * 0.72 - (sgn > 0 ? 0 : 2) : sgn * R * 0.08, tail = function (s) { return move2(poly2([[0, hh], [s * hh * 1.5, hh], [s * hh * 0.9, 0], [s * hh * 1.5, -hh], [0, -hh]]), s * (ww - hh * 0.4), y - 2); }, rb = move2(box2(ww, hh, 1), 0, y), q = write2(FONTS[p.font][0], p.words, box2(ww - 2, hh - 1.4, 0.1), 0.2, { most: 1, max: hh * 1.5, bold: 0.15 });
          F.plate('ribbonEnds', union2(tail(1), tail(-1)), 0, t + 0.6, mix(C[2], '#000000', 0.22), { box: [-R * 2, B[1], R * 2, B[3]], cell: 0.3 }); F.plate('ribbon', rb, 0, t + 2.2, C[2], { box: [-R * 2, B[1], R * 2, B[3]], cell: 0.3, soft: 0.5 });
          if (q) F.plate('words', move2(q.g, 0, y), t + 1.7, t + 3.2, p.scheme === 2 ? '#1f5f38' : '#ffffff', { box: [-R * 2, B[1], R * 2, B[3]], cell: 0.18 });
        }
        function bright(c) { return parseInt(c.substr(1, 2), 16) * 0.3 + parseInt(c.substr(3, 2), 16) * 0.59 + parseInt(c.substr(5, 2), 16) * 0.11 > 110; }
      }
      //#page
      flatPage({
        code: 'MM-053', category: "ST PATRICK'S // LUCKY CHARMS", title: 'Lucky Horseshoe', fileName: 'Lucky_Horseshoe', minFrame: 85,
        partNames: { shoe: 'Horseshoe', face: 'Raised edges', groove: 'Nail groove', clover: 'Clover', cloverBack: 'Clover edge', charm: 'Little extras', charmDots: 'Flower middles', eyes: 'Eyes', shine: 'Eye sparkle', mouth: 'Smile', blush: 'Cheeks', bridge: 'Clover holder', ribbon: 'Ribbon', ribbonEnds: 'Ribbon ends', words: 'Ribbon text' },
        styles: { hint: 'Pick clovers and extras, then add a wish', cats: [{ key: 'clover', label: 'Clovers' }, { key: 'charm', label: 'Little extras' }, { key: 'face', label: 'Faces', with: { clover: 0 }, show: function (p) { return p.clover !== 1 && p.clover !== 2; } }, { key: 'leaves', label: 'Clover leaves', show: function (p) { return p.clover; } }, { key: 'down', label: 'Open end' }, { key: 'scheme', label: 'Colors' }] },
        paints: [['Shoe', 'cShoe'], ['Groove', 'cGroove'], ['Clover', 'cClover'], ['Ribbon', 'cRibbon'], ['Extras', 'cExtra']],
        tap: function () { Stage.knock([1175, 1760]); Stage.burst(['leaf', 'star'], undefined, 11); return false; },
        texts: [{ key: 'words', label: 'Ribbon text (optional)', value: '', max: 20, hint: 'Name or wish' }], phrases: ['Good Luck', 'Lucky you', 'Home sweet home', 'Slainte', 'Just married', 'The Murphys'],
        parameters: [
          opt('Style', 'scheme', 'Colors', ['Gold', 'Steel', 'Green', 'Copper', 'Black', 'Pink', 'Sky', 'Lavender'], 0), opt('Style', 'clover', 'Clovers', ['None', 'One at the toe', 'Three', 'One in the middle'], 3), opt('Style', 'charm', 'Little extra', ['None', 'Bow', 'Daisies', 'Stars', 'Coins', 'Roses'], 0), opt('Style', 'face', 'Face', FACES, 1, function (p) { return p.clover !== 1 && p.clover !== 2 && p.charm !== 1; }), opt('Style', 'leaves', 'Clover leaves', ['Three', 'Four'], 1, function (p) { return p.clover; }), num('Style', 'cloverSize', 'Clover size', 70, 130, 100, '%', 5, function (p) { return p.clover; }), opt('Style', 'down', 'Open end', ['Up (keeps the luck in)', 'Down'], 0), fontParam(3),
          num('Shoe', 'width', 'Width', 50, 150, 88, 'mm', 1), num('Shoe', 'band', 'Band width', 9, 24, 15, 'mm', 1), num('Shoe', 'thick', 'Thickness', 2.6, 8, 4, 'mm', 0.2), num('Shoe', 'span', 'Wrap around', 240, 310, 285, '°', 5), num('Shoe', 'nails', 'Nail holes a side', 0, 5, 3, '', 1), num('Shoe', 'hole', 'Nail hole size', 1.6, 4, 2.6, 'mm', 0.2, function (p) { return p.nails; }), opt('Shoe', 'loop', 'Hanging holes', ['Off', 'On'], 1)
        ],
        presets: [['Lucky gold', {}], ['Good luck sign', { words: 'Good Luck', clover: 1, scheme: 1 }], ['Three clovers', { clover: 2, leaves: 0, scheme: 3 }], ['Plain steel shoe', { clover: 0, scheme: 1, nails: 4 }], ['Emerald', { scheme: 2, clover: 3 }], ['Just married', { words: 'Just married', scheme: 5, clover: 0, down: 0 }], ['Little charm', { width: 52, band: 10, thick: 3, clover: 1, leaves: 1 }], ['Happy shoe', { clover: 0, face: 2, charm: 2, scheme: 6 }], ['Rosy luck', { clover: 0, charm: 5, scheme: 5, face: 3, words: 'Lucky in love' }], ['Lavender bow', { clover: 3, charm: 1, scheme: 7 }], ['Coin shoe', { charm: 4, clover: 3, scheme: 2 }]]
      }, buildShoe);
