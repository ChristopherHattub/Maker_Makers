      // ---- Home and fun. Guitar, camera and boombox are flat behind and print on their backs ----
      var BOOKS = ['#3866d0', '#c22f4b', '#2f7d4f', '#7a4fc4', '#e0862e'];
      item({ id: 'book', name: 'Book', set: 'Home and fun', words: 'spell diary read story library', view: [28, 34], paints: ['Cover', 'Trim', 'Ribbon'],
        pick: { style: ['Style', ['Shut', 'Open']], badge: ['Cover picture', BADGE_NAMES, 2, function (q) { return q.style === 0; }], trim: ['Trim', ['None', 'Corners', 'Frame', 'Corners and frame'], 1, function (q) { return q.style === 0; }], bands: ['Spine bands', ['None', 'Bands'], 1, function (q) { return q.style === 0; }], clasp: ['Clasp', ['None', 'Clasp'], 0, function (q) { return q.style === 0; }], ribbon: ['Bookmark', ['None', 'Ribbon'], 1], page: ['Page picture', ['None', 'Heart', 'Star'], 1, function (q) { return q.style === 1; }] },
        slide: { stack: ['Stack', '', 1, 5, 1, 1, function (q) { return q.style === 0; }], thick: ['Thickness', '%', 80, 220, 10, 100], wide: ['Width', '%', 75, 140, 5, 100], long: ['Length', '%', 75, 130, 5, 100] },
        looks: [['Spell book', { badge: 4, trim: 3, clasp: 1, cA: 18, thick: 150 }], ['Story time', { style: 1 }], ['Book stack', { stack: 4, badge: 0, trim: 0 }], ['Secret diary', { badge: 1, clasp: 1, cA: 20, trim: 0, bands: 0 }]],
        cards: { page: { style: 1 } },
        make: function (q, b) {
          var T = q.thick / 100, S = [['size', q.wide / 100, 1, q.long / 100]], i;
          if (q.style) {
            var P = [['zone', 1, 1.5, 4, 1 + (T - 1) * 1.6]]; b.over = S;
            b.put('cover@open', { c: 0 }); b.put('pages@open', { w: P }); b.put('writing', { w: P }); if (q.page) b.put(q.page === 1 ? 'picture' : 'starpic', { as: 'picture', w: P }); if (q.ribbon) b.put('ribbon@open', { c: 2, w: P }); return;
          }
          var h = 9 + 5.6 * (T - 1);
          for (i = 0; i < q.stack; i++) {
            var top = i === q.stack - 1, k = 1 - 0.05 * i, w = [['zone', 1, 1.7, 7.3, T], ['size', k, 1, k], ['turn', [0, 9, -7, 5, -4][i]], ['move', 0, h * i, 0]], c = i ? { color: BOOKS[i], w: w } : { c: 0, w: w };
            b.over = S; b.put('cover', Object.assign({ as: 'cover' }, c)); b.put('pages', { w: w }); b.put('lines', { as: 'page lines', w: w });
            if (q.bands) b.put('bands', { as: 'trim', c: 1, w: w }); if (q.trim & 1) b.put('corners', { as: 'trim', c: 1, w: w });
            if (q.trim & 2 && top) b.put('frame', { as: 'trim', c: 1, at: [0, 9, 0], w: w }); if (q.clasp) b.put('clasp', { as: 'trim', c: 1, w: w }); if (q.ribbon && !i) b.put('ribbon', { c: 2, w: w });
            if (top) b.badge(q.badge, { rx: -90, k: 1.25, at: [0, 9.05, 0], w: w, color: q.badge === 9 || q.badge === 6 ? '#fff1cf' : undefined });
          }
        } });
      BENDS.turn = function (deg) { var c = Math.cos(deg * TAU / 360), s = Math.sin(deg * TAU / 360); return function (q) { var x = q[0]; q[0] = x * c + q[2] * s; q[2] = q[2] * c - x * s; }; };
      item({ id: 'teapot', name: 'Teapot', set: 'Home and fun', words: 'tea kettle party kitchen', view: [16, 16], paints: ['Pot', 'Pattern', 'Trim'],
        pick: { shape: ['Shape', ['Round', 'Tall', 'Squat']], lid: ['Lid', ['Dome', 'Flat']], knob: ['Knob', ['Ball', 'Heart', 'Strawberry']], pattern: ['Pattern', ['Plain', 'Dots', 'Flowers', 'Rings', 'Face'], 2], foot: ['Foot', ['None', 'Foot'], 1], tip: ['Spout tip', ['Plain', 'Gold tip'], 1] },
        slide: { tall: ['Height', '%', 80, 140, 5, 100], wide: ['Width', '%', 85, 130, 5, 100] },
        looks: [['Garden tea', { shape: 0, pattern: 2 }], ['Polka party', { pattern: 1, shape: 2, cA: 20, knob: 1 }], ['Sleepy friend', { pattern: 4, knob: 2, foot: 0, cA: 23 }], ['Tall and grand', { shape: 1, pattern: 3, cA: 17 }]],
        make: function (q, b) {
          var s = ['round', 'tall', 'squat'][q.shape], T = q.tall / 100, W = q.wide / 100, g = q.foot ? 2 : 0, own = '#4fb7c4', top = b.note['top@' + s], S = [['size', W, T, W], ['move', 0, g, 0]], tail = [['widen', radiusAt(b.note['wall@' + s], 6) - 1, W], ['size', 1, T, 1], ['move', 0, g, 0]];
          b.put('body@' + s, { as: 'teapot', c: 0, color: own, w: S }); b.put('handle@' + s, { as: 'handle', c: 0, color: own, w: tail }); b.put('spout@' + s, { as: 'spout', c: 0, color: own, w: tail }); if (q.tip) b.put('spouttip@' + s, { as: 'trim', c: 2, w: tail });
          if (q.foot) b.put('foot', { as: 'trim', c: 2, k: [W * (s === 'round' ? 1 : 1.32), 1, W * (s === 'round' ? 1 : 1.32)] });
          if (q.pattern === 1) b.put('dots@' + s, { as: 'dots', c: 1, w: S }); if (q.pattern === 2) { b.put('flowers@' + s, { c: 1, w: S }); b.put('flowermid@' + s, { as: 'flower middles', w: S }); } if (q.pattern === 3) b.put('rings@' + s, { c: 1, w: S });
          if (q.pattern === 4) { var f = { w: [['wall', b.note['wall@' + s].map(function (p) { return [p[0] * W, p[1] * T]; }), top * T * 0.5, 0], ['move', 0, g, 0]] }; b.put('eyes', Object.assign({ as: 'face' }, f)); b.put('blush', Object.assign({ as: 'cheeks' }, f)); }
          var y = top * T + g, l = q.lid ? 'flat' : 'dome'; b.put('lid@' + l, { as: 'lid', c: 0, color: own, k: [W, 1, W], at: [0, y, 0] }); y += b.note.lids[l];
          b.put(['knob@ball', 'knob@heart', 'knob@strawberry'][q.knob], { as: 'knob', c: q.knob ? undefined : 2, at: [0, y, 0] }); if (q.knob === 2) b.put('knobleaf', { as: 'leaf', at: [0, y, 0] });
        } });
      BENDS.widen = function (x0, k) { return function (q) { q[0] += (q[0] < 0 ? -1 : 1) * x0 * (k - 1); }; }; // handle and spout move out with the wall
      item({ id: 'gift', name: 'Gift box', set: 'Home and fun', words: 'present birthday christmas bow teddy', view: [24, 24], paints: ['Paper', 'Ribbon', 'Pattern'],
        pick: { shape: ['Box', ['Square', 'Round', 'Heart']], bow: ['Bow', ['None', 'Bow', 'Rosette', 'Flower'], 1, function (q) { return q.open === 0; }], pattern: ['Pattern', ['Plain', 'Dots', 'Stars'], 1], open: ['Inside', ['Shut', 'Teddy peeking out'], 0], tag: ['Tag', ['None', 'Tag'], 0, function (q) { return q.open === 0; }] },
        slide: { tall: ['Height', '%', 50, 180, 5, 100], wide: ['Width', '%', 80, 170, 5, 100], deep: ['Depth', '%', 80, 170, 5, 100], stack: ['Stack', '', 1, 3, 1, 1, function (q) { return q.open === 0; }] },
        looks: [['Birthday', { pattern: 1 }], ['Teddy surprise', { open: 1, cA: 20, pattern: 2 }], ['Gift tower', { stack: 3, bow: 2, pattern: 0, tag: 1 }], ['Sweetheart', { shape: 2, bow: 0, pattern: 2, cB: 0 }]],
        make: function (q, b) {
          var s = ['square', 'round', 'heart'][q.shape], T = q.tall / 100, W = q.wide / 100, D = q.deep / 100, G = [undefined, '#3f8ff0', '#5fc43f'], y = 0, i, R = [undefined, '#ffffff', '#ff8fb0'];
          var n = q.open ? 1 : q.stack, h = 18 * T;
          for (i = 0; i < n; i++) {
            var k = 1 - 0.24 * i, H = h * (i ? 0.72 : 1), up = [['zone', 1, 2, 16, 1 + (H - 18) / 14], ['size', W * k, 1, D * k], ['move', 0, y, 0]];
            b.put('box@' + s, { as: 'box ' + (i + 1), c: i ? undefined : 0, color: G[i], w: up }); if (!q.open) b.put('lid@' + s, { as: 'lid ' + (i + 1), c: i ? undefined : 0, color: G[i], w: up });
            if (q.open) { b.put('strip@' + s, { as: 'ribbon', c: 1, w: up }); } else b.put('cross@' + s, { as: 'ribbon', c: 1, color: R[i], w: up });
            if (q.pattern) b.put((q.pattern === 1 ? 'dots@' : 'stars@') + s, { as: 'pattern', c: 2, w: up }); y += H + 6;
          }
          if (q.open) { var m = Math.min(W, D), o = { k: m, at: [0, h - 18 * m, 0] }; ['bear', 'muzzle', 'bearface'].forEach(function (e) { b.put(e, Object.assign({ as: { bear: 'teddy', muzzle: 'muzzle', bearface: 'teddy face' }[e] }, o)); }); if (q.shape < 2) b.put('paper', { as: 'tissue paper', w: [['size', W, 1, D], ['move', 0, h - 18, 0]] }); return; }
          var z = q.shape === 2 ? -1 : 0; k = 1 - 0.24 * (n - 1);
          if (q.bow) b.put('bow@' + [0, 'loops', 'rosette', 'flower'][q.bow], { as: 'bow', c: 1, color: R[n - 1], k: Math.max(0.7, k), at: [0, y - 0.3, z] });
          if (q.tag) b.put('tag', { at: [(q.shape ? 6 : 8) * k * W, y - 0.1, (q.shape === 2 ? 1 : q.shape ? 7 : 9.4) * k * D], ry: 38, k: 0.85 * Math.max(0.7, k) });
        } });
      item({ id: 'guitar', name: 'Guitar', set: 'Home and fun', words: 'music rock band ukulele instrument', lays: true, view: [14, 6], paints: ['Body', 'Neck', 'Trim'],
        pick: { body: ['Body', ['Acoustic', 'Electric', 'Heart', 'Star', 'Ukulele']], head: ['Head', ['Classic', 'Rock'], 0], badge: ['Sticker', BADGE_NAMES, 0], edge: ['Edge', ['Plain', 'Dark edge'], 1], guard: ['Guard', ['None', 'Guard'], 1, function (q) { return q.body < 2; }] },
        slide: { neck: ['Neck length', '%', 50, 150, 5, 100], big: ['Body size', '%', 80, 140, 5, 100] },
        looks: [['Rock star', { body: 3, head: 1, cA: 8, badge: 0 }], ['Beach ukulele', { body: 4, neck: 70, badge: 5, cA: 5 }], ['Love song', { body: 2, cA: 20, cB: 0 }], ['Garage band', { body: 1, head: 1, badge: 3, cA: 16 }]],
        make: function (q, b) {
          var s = ['acoustic', 'rock', 'heart', 'star', 'uke'][q.body], K = q.big / 100, D = b.note['deep@' + s], y0 = [16.6, 9.4, 9, 14, 12][q.body] * K, low = [21, 20, 19, 20, 15.4][q.body] * K, N = q.neck / 100, up = [['zone', 1, 0.5, 37, N], ['move', 0, y0, 0]], sound = [-4 * K, 0, -1, -2, -3 * K][q.body], elec = q.body === 1 || q.body === 3;
          b.over = [['move', 0, low + 1, 0]];
          b.put('body@' + s, { c: 0, k: [K, K, 1] }); if (q.edge) b.put('edge@' + s, { k: [K, K, 1] });
          up.push(['size', 1, 1, (D + 1) / 5.6]); b.put('neck', { c: 1, w: up }); b.put('board', { as: 'fingerboard', w: up }); b.put('frets', { w: up }); b.put('fretdots', { as: 'dots', w: up }); // the fingerboard is just above the body
          var h = q.head ? 'rock' : 'classic', o = { at: [0, 36.5 * (N - 1) + y0, 0], k: [1, 1, (D + 1) / 5.6] }; b.put('head@' + h, Object.assign({ c: 1, as: 'neck' }, o)); b.put('pegs@' + h, Object.assign({ c: 2 }, o));
          if (elec) { b.put('pickups', { at: [0, sound - 2, D] }); if (q.body === 1) b.put('knobs', { c: 2, k: [K, K, 1], at: [0, 0, D] }); } else { b.put('hole', { at: [0, sound + 3, D] }); b.put('rosette', { c: 2, at: [0, sound + 3, D] }); }
          var br = q.body === 4 ? -9.4 * K : -13 * K; b.put('bridge', { at: [0, br, D] }); if (q.guard && q.body < 2) b.put('guard', { k: [K, K, 1], at: [0, q.body ? 1 : -4 * K + 3, D] });
          var top = y0 + 36.5 * N + 3, zz = D + 1.2; b.put('strings', { k: [1, top - br, 1], at: [0, top, zz] });
          var spot = [[-11, -12], [9, 0], [-10, 5], [-7, -9], [6.6, -8]][q.body]; b.badge(q.badge, { k: 0.62, at: [spot[0] * K, spot[1] * K, D] });
        } });
      item({ id: 'drum', name: 'Drum', set: 'Home and fun', words: 'music marching bongo djembe snare', view: [14, 26], paints: ['Drum', 'Hoops', 'Skin'],
        pick: { style: ['Style', ['Marching', 'Snare', 'Djembe', 'Bongos']], sticks: ['Sticks', ['None', 'Two sticks'], 1, function (q) { return q.style < 2; }], badge: ['Badge', BADGE_NAMES, 0, function (q) { return q.style === 1; }] },
        slide: { tall: ['Height', '%', 60, 170, 5, 100], wide: ['Width', '%', 75, 130, 5, 100] },
        looks: [['Parade', { style: 0 }], ['Rock snare', { style: 1, cA: 1, cB: 3, badge: 3 }], ['Beach djembe', { style: 2, sticks: 0 }], ['Salsa bongos', { style: 3, sticks: 0, cA: 8 }]],
        cards: { badge: { style: 1 } },
        make: function (q, b) {
          var T = q.tall / 100, W = q.wide / 100, R = [['round', W]], w;
          if (q.style === 2) { w = [['zone', 1, 4, 26, 1 + (T - 1) * 1.8]].concat(R); b.put('djembe', { as: 'drum', c: 0, w: w }); b.put('djembebands', { as: 'bands', c: 1, w: w }); b.put('djembecords', { as: 'cords', w: w }); b.put('djembeskin', { as: 'skin', c: 2, w: w }); return; }
          w = [['zone', 1, 4.4, 14, 1 + (T - 1) * 2]].concat(R); var top = 19.2 * (T - 1);
          if (q.style === 3) { b.put('bongo', { as: 'drum', c: 0, w: w }); b.put('bongostripes', { as: 'stripes', w: w }); b.put('bongohoops', { as: 'hoops', c: 1, color: '#c3cbd6', w: w }); b.put('bongoskins', { as: 'skin', c: 2, w: w }); return; }
          b.put('shell', { as: 'drum', c: 0, w: w }); b.put('hoop', { as: 'hoops', c: 1, w: w }); b.put('hooptop', { as: 'hoops', c: 1, w: w }); b.put('skin', { c: 2, w: w });
          if (q.style === 0) { b.put('cords', { w: w }); b.put('tabs', { w: w }); } else { b.put('rods', { w: w }); b.badge(q.badge, { k: 0.85, w: [['wall', [[16 * W, 0], [16 * W, 60]], 4 + 5.3 * (1 + (T - 1) * 2), 22]] }); }
          if (q.sticks) b.put('sticks', { at: [0, 20.6 + top, 0], k: [Math.min(1, W * 1.05), 1, Math.min(1, W * 1.05)] });
        } });
      item({ id: 'camera', name: 'Camera', set: 'Home and fun', words: 'photo instant movie film', lays: true, view: [18, 10], paints: ['Body', 'Grip', 'Trim'],
        pick: { style: ['Style', ['Classic', 'Instant', 'Movie']], glass: ['Lens', ['Glass', 'Heart'], 0], strap: ['Strap', ['None', 'Loops', 'Strap'], 1, function (q) { return q.style === 0; }], photo: ['Photo', ['None', 'Photo coming out'], 1, function (q) { return q.style === 1; }], badge: ['Sticker', BADGE_NAMES, 0] },
        slide: { wide: ['Width', '%', 85, 135, 5, 100], tall: ['Height', '%', 85, 130, 5, 100], lens: ['Lens size', '%', 75, 120, 5, 100], zoom: ['Lens length', '%', 60, 220, 10, 100] },
        looks: [['Holiday snaps', { style: 0, strap: 2, cB: 2 }], ['Instant fun', { style: 1, cA: 20, badge: 0 }], ['Movie night', { style: 2, badge: 2 }], ['Sweet shot', { style: 0, glass: 1, cA: 11, cB: 0 }]],
        cards: { photo: { style: 1 }, strap: { style: 0 } },
        make: function (q, b) {
          var s = ['classic', 'instant', 'movie'][q.style], W = q.wide / 100, T = q.tall / 100, own = ['#c3cbd6', '#7fd6d0', '#4a4f5e'][q.style], S = [['size', W, T, 1]], low = q.style === 1 && q.photo ? 20 * T : 0, L = q.lens / 100;
          b.over = [['move', 0, low + 0.4, 0]];
          b.put('body@' + s, { c: 0, color: own, w: S }); b.put('skin@' + s, { as: 'grip', c: 1, color: q.style === 2 ? '#c22f4b' : undefined, w: S });
          var at = [[0, 11, 10.4], [0, 21, 8.6], [10, 11, 10.8]][q.style], c = [at[0] * W, at[1] * T, at[2]], w = [['zone', 2, 1.2, 5, q.zoom / 100], ['size', L, L, 1], ['move', c[0], c[1], c[2]]];
          b.put('lens', { w: w }); b.put('lensring', { as: 'lens ring', c: 2, w: w }); b.put('gripring', { as: 'lens grip', w: w });
          if (q.glass) b.put('lensheart', { as: 'heart lens', k: [0.95, 0.95, 1], w: w }); else { b.put('glass', { w: w }); b.put('shine', { w: w }); }
          var f = [[0, 24.6, 11], [-11, 29, 9], null][q.style]; if (f) { f = [f[0] * W, f[1] * T, f[2]]; var fk = q.style ? 0.85 : 1; b.put('flashframe', { as: 'flash frame', at: f, k: [fk, fk, 1] }); b.put('flash', { at: f, k: [fk, fk, 1] }); }
          if (q.style === 0) { b.put('button', { c: 2, color: '#d8343f', at: [-15 * W, 24 * T, 0] }); b.put('dial', { at: [15 * W, 24 * T, 0] }); b.put('light', { at: [16.4 * W, 21 * T, 11] }); if (q.strap) b.put('lugs', { as: 'strap loops', w: S }); if (q.strap === 2) b.put('strap', { w: S }); }
          if (q.style === 1) { ['#e8364f', '#ff9a2e', '#ffd84d', '#4fb760', '#3f8ff0'].forEach(function (h, i) { b.put('stripe' + i, { as: 'stripe ' + (i + 1), k: [1, 8.6 * T, 1], at: [(9.6 + i * 1.8) * W, 17 * T, 0], w: [['move', 0, 0, 9]] }); }); b.put('light', { at: [12 * W, 29 * T, 9] }); if (q.photo) { var p = { at: [0, 4 * T, 0] }; ['photo', 'photopic', 'photohill', 'photosun'].forEach(function (e) { b.put(e, Object.assign({ as: { photo: 'photo', photopic: 'sky', photohill: 'hills', photosun: 'sun' }[e] }, p)); }); } }
          if (q.style === 2) b.put('light', { at: [-4 * W, 20.6 * T, 11] });
          var spot = [[-14.4, 11, 11.6], [-12, 19, 9], [-2.6, 9, 11.6]][q.style]; b.badge(q.badge, { k: 0.62, at: [spot[0] * W, spot[1] * T, spot[2]], color: q.badge === 9 || q.badge === 6 ? '#fff1cf' : undefined });
        } });
      item({ id: 'boombox', name: 'Boombox', set: 'Home and fun', words: 'music radio stereo cassette tape retro', lays: true, view: [18, 8], paints: ['Body', 'Front', 'Knobs'],
        pick: { mid: ['Middle', ['Tape', 'Lights', 'Emblem']], badge: ['Emblem', BADGE_NAMES.slice(1), 9, function (q) { return q.mid === 2; }], grille: ['Speakers', ['Cones', 'Grilles'], 0], handle: ['Handle', ['None', 'Handle'], 1], aerial: ['Aerial', ['None', 'One', 'Two'], 1], dial: ['Radio dial', ['None', 'Dial'], 1] },
        slide: { wide: ['Width', '%', 95, 150, 5, 100], big: ['Speaker size', '%', 75, 110, 5, 100], count: ['Speakers on each side', '', 1, 2, 1, 1, function (q) { return q.wide >= 135; }] },
        looks: [['Street party', { mid: 0, cA: 8 }], ['Neon night', { mid: 1, grille: 1, cA: 18, cC: 20 }], ['Happy tunes', { mid: 2, badge: 9, cA: 5, aerial: 2 }], ['Wide sound', { wide: 150, count: 2, cA: 1, cB: 3 }]],
        make: function (q, b) {
          var W = q.wide / 100, add = 30 * (W - 1), w = [['mid', 0, 10, 1 + add / 10]], G = 11.5, K = q.big / 100;
          b.over = [['move', 0, 1.9, 0]];
          b.put('body', { c: 0, w: w }); b.put('front', { c: 1, w: w }); b.put('feet', { w: w });
          var two = q.count === 2 && q.wide >= 135, xs = two ? [18.4 + add, 2.2 + add] : [18.4 + add * 0.62]; if (two) K = Math.min(K, 0.84);
          xs.forEach(function (x) { [-1, 1].forEach(function (sg) { var o = { k: [K, K, 1], at: [sg * x, 12.6, G] }; b.put('speaker', Object.assign({ as: 'speaker rings' }, o)); if (q.grille) { b.put('cone', Object.assign({ as: 'speakers' }, o)); b.put('grille', o); } else { b.put('cone', Object.assign({ as: 'speakers' }, o)); b.put('coneball', Object.assign({ as: 'speaker rings' }, o)); } b.put('screws', o); }); });
          if (q.mid === 0) { var t = { at: [0, 14.6, G] }; b.put('tapedoor', Object.assign({ as: 'tape door' }, t)); b.put('tape', t); b.put('reels', t); b.put('keys', { at: [0, 5.4, G] }); }
          if (q.mid === 1) b.put('bars', { as: 'lights', at: [0, 9, G], k: [1.25, 1.5, 1] });
          if (q.mid === 2) b.badge(q.badge + 1, { k: 1.1, at: [0, 12.6, G - 0.1], color: q.badge === 8 || q.badge === 5 ? '#fff1cf' : undefined });
          if (q.dial) { b.put('dialglass', { as: 'dial', at: [0, 27, 10.6] }); b.put('dialmarks', { as: 'dial marks', at: [0, 27, 10.6] }); b.put('needle', { at: [4.4, 27, 10.6] }); }
          [-1, 1].forEach(function (sg) { b.put('knob', { as: 'knobs', c: 2, at: [sg * (24 + add), 27.4, 11], rz: sg * -30, k: 0.92 }); if (q.dial) b.put('knob', { as: 'knobs', c: 2, at: [sg * (17 + add * 0.6), 27.4, 11], rz: sg * 40, k: 0.8 }); });
          b.put('buttonstop', { as: 'top buttons', c: 2, w: w }); if (q.handle) b.put('handle', { w: w }); if (q.aerial) b.put('antenna', { as: 'aerial', at: [add, 0, 0] }); if (q.aerial > 1) b.put('antenna', { as: 'aerial', k: [-1, 1, 1], at: [-add, 0, 0] });
        } });
