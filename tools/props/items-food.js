      // ---- Food and drinks ----
      var MUGS = ['classic', 'latte', 'camping', 'tall', 'barrel'];
      item({ id: 'mug', view: [12, 24], name: 'Mug', set: 'Food', paints: ['Mug', 'Handle', 'Badge'],
        pick: { shape: ['Shape', ['Classic', 'Round', 'Camping', 'Tall', 'Barrel']], handle: ['Handle', ['Round', 'Square', 'None']], fill: ['Inside', ['Empty', 'Coffee', 'Latte heart', 'Marshmallows', 'Whipped cream', 'Tea and biscuit'], 1], badge: ['Badge', BADGE_NAMES] },
        slide: { tall: ['Height', '%', 60, 170, 5, 100], wide: ['Width', '%', 75, 140, 5, 100], full: ['How full', '%', 20, 95, 5, 85, function (q) { return q.fill > 0; }], hsize: ['Handle size', '%', 80, 125, 5, 100, function (q) { return q.handle < 2; }] },
        looks: [['Hot cocoa', { shape: 0, fill: 3, badge: 1 }], ['Camp coffee', { shape: 2, fill: 1, badge: 0 }], ['Fancy latte', { shape: 1, fill: 2 }], ['Dessert cup', { shape: 3, handle: 1, fill: 4, badge: 2 }]],
        make: function (q, b) {
          var s = MUGS[q.shape], inn = b.note['in@' + s].slice().reverse(), out = b.note['out@' + s], T = q.tall / 100, W = q.wide / 100, H = out[out.length - 1][1];
          b.over = [['zone', 1, 4, H - 3, T], ['round', W]];
          var hs = q.hsize / 100, mid = H * 0.5, x = radiusAt(out, mid) - 1;
          b.put('cup@' + s, { as: 'mug', c: 0 });
          if (s === 'camping') b.put('rim', { c: 1 });
          if (q.handle < 2) b.put((q.handle ? 'square@' : 'round@') + s, { as: 'handle', c: 1, color: s === 'camping' ? '#2f5fa8' : '#3a93b5', at: [x * (1 - hs), mid * (1 - hs), 0], k: [hs, hs, 1] });
          if (q.fill) {
            var y = lerp(inn[0][1] + 1, H - 1.2, q.full / 100), r = radiusAt(inn, y), prof = [[0.02, inn[0][1] - 0.6]].concat(inn.filter(function (p) { return p[1] < y - 0.2 && p[0] > 0.1; }).map(function (p) { return [p[0] + 0.4, p[1] - 0.05]; }), [[r + 0.4, y], [0.02, y + 0.01]]);
            b.solid('Drink', 'mugdrink' + s + y, function () { return lathe(prof, 80); }, { color: ['', '#6b3f24', '#c08a55', '#7a4526', '#8a5a3a', '#b5651d'][q.fill], c: undefined });
            r -= 0.3; var yy = y;
            if (q.fill === 2) b.put('heart', { from: 'badges', as: 'milk foam', color: '#fff6e6', rx: -90, k: [r / 8.2, r / 8.2, 0.8], at: [0, yy, 0] });
            if (q.fill === 3) b.put('marsh', { as: 'marshmallows', k: r / 12.6, at: [0, yy, 0] });
            if (q.fill === 4) b.put('cream', { k: [r / 12.2, 1, r / 12.2], at: [0, yy, 0] });
            if (q.fill === 5) b.put('biscuit', { at: [0, Math.max(yy - 2, 5), -r * 0.2], k: 0.85 });
          }
          b.badge(q.badge, { c: 2, k: Math.min(1.25, (H - 8) / 14), w: [['wall', out, mid, 0]] });
        } });
      item({ id: 'icecream', view: [16, 14], name: 'Ice cream', set: 'Food', paints: ['Scoops', 'Cone', 'Sauce'],
        pick: { base: ['Cone', ['Waffle cone', 'Wafer cone', 'Paper cup', 'Cone in a stand']], style: ['Ice cream', ['Scoops', 'Soft serve']], sauce: ['Sauce', ['None', 'Chocolate', 'Caramel', 'Strawberry'], 0, function (q) { return q.style === 0; }], bits: ['Sprinkles', ['None', 'Sprinkles'], 1, function (q) { return q.style === 0; }], top: ['On top', ['Nothing', 'Cherry', 'Wafer', 'Chocolate flake', 'Star'], 1] },
        slide: { scoops: ['Scoops', '', 1, 4, 1, 2, function (q) { return q.style === 0; }], tall: ['Cone height', '%', 70, 150, 5, 100], big: ['Scoop size', '%', 90, 125, 5, 100], fluff: ['Soft serve height', '%', 70, 140, 5, 100, function (q) { return q.style === 1; }] },
        looks: [['Triple scoop', { scoops: 3, base: 0, sauce: 1, top: 1 }], ['Soft serve', { style: 1, base: 1, top: 3 }], ['Sundae cup', { base: 2, scoops: 2, sauce: 1, top: 2 }], ['Tower', { scoops: 4, base: 3, top: 4, sauce: 3 }]],
        make: function (q, b) {
          var H = [37, 24.6, 22.4, 37][q.base], K = q.tall / 100, up = q.base === 3 ? 0.6 : 0, S = q.big / 100, stretch = [['zone', 1, 2, H - 6, K]], y = H + (H - 8) * (K - 1) + up, FL = ['#ffb3ca', '#fff1cf', '#8fdcc0', '#a9744f'];
          if (q.base === 0 || q.base === 3) b.put('waffle', { as: 'cone', c: 1, w: stretch, at: [0, up, 0] });
          if (q.base === 1) b.put('wafer', { as: 'cone', c: 1, w: stretch });
          if (q.base === 2) { b.put('tub', { as: 'cup', c: 1, w: stretch }); b.put('tubband', { as: 'cup band', w: stretch }); b.put('spoon', { at: [7.5, y - 6, -5], rz: -14 }); }
          if (q.base === 3) b.put('stand', {});
          if (q.style) {
            b.put('soft', { as: 'soft serve', c: 0, k: [S, q.fluff / 100, S], at: [0, y, 0] });
            var t = y + 25.5 * q.fluff / 100;
            if (q.top === 1) { b.put('cherry', { at: [0, t - 19, 0] }); b.put('stem', { at: [0, t - 19, 0] }); }
            if (q.top === 2) b.put('wafers', { as: 'wafer', at: [5, y + 14, -2], rz: -20 });
            if (q.top === 3) b.put('flake', { as: 'chocolate flake', at: [2, y - 6, 0], rz: -28 });
            if (q.top === 4) b.put('star', { from: 'cupcake', as: 'Star', at: [0, t - 2.5, 0] });
            return;
          }
          for (var i = 0; i < q.scoops; i++) { var s = S * (1 - 0.07 * i); b.put('scoop', { as: 'scoop ' + (i + 1), c: i ? undefined : 0, color: FL[i % 4], k: s, ry: i * 77, at: [0, y, 0] }); if (i < q.scoops - 1) y += 13.2 * s; }
          s = S * (1 - 0.07 * (q.scoops - 1)); var top = { k: s, at: [0, y, 0] }, thick = q.sauce ? 0.7 : 0;
          if (q.sauce) b.put('sauce', Object.assign({ c: 2 }, top, { color: ['', '#5a2f1c', '#c7782a', '#d8343f'][q.sauce] }));
          if (q.bits) { b.put('sprinkles', Object.assign({}, top, { at: [0, y + thick, 0] })); b.put('sprinkles2', Object.assign({}, top, { as: 'blue sprinkles', at: [0, y + thick, 0] })); }
          if (q.top === 1) { b.put('cherry', top); b.put('stem', top); }
          if (q.top === 2) b.put('wafers', { as: 'wafer', at: [5 * s, y + 17 * s, -2], rz: -18 });
          if (q.top === 3) b.put('flake', { as: 'chocolate flake', at: [4 * s, y - 2, 0], rz: -20 });
          if (q.top === 4) b.put('star', { from: 'cupcake', as: 'Star', at: [0, y + 15.5 * s, 0] });
        } });
      var DONUTS = ['ring', 'fat', 'square', 'twist'];
      item({ id: 'donut', view: [20, 34], name: 'Donut', set: 'Food', paints: ['Icing', 'Dough', 'Topping'],
        pick: { shape: ['Shape', ['Ring', 'Plump', 'Square', 'Twist']], icing: ['Icing', ['None', 'Smooth', 'Dripping'], 2, function (q) { return q.shape < 3; }], top: ['Topping', ['None', 'Sprinkles', 'Drizzle', 'Nuts', 'Sprinkles and drizzle'], 1, function (q) { return q.shape < 3; }], flavour: ['Flavour', ['Strawberry', 'Chocolate', 'Mint', 'Blueberry', 'Vanilla'], 0, function (q) { return q.shape < 3 && q.icing > 0; }] },
        slide: { hole: ['Hole size', '%', 60, 180, 5, 100], tall: ['Thickness', '%', 70, 130, 5, 100], stack: ['Stack', '', 1, 4, 1, 1] },
        looks: [['Chocolate drizzle', { flavour: 1, top: 2, icing: 1 }], ['Donut tower', { stack: 3 }], ['Cruller', { shape: 3 }], ['Mint square', { shape: 2, flavour: 2, top: 3 }]],
        make: function (q, b) {
          var s = DONUTS[q.shape], F = ['#ff8fb0', '#5a2f1c', '#8fdcc0', '#7a8df0', '#fff1cf'];
          var T = q.tall / 100, d = (q.hole / 100 - 1) * 5.6;
          for (var n = 0; n < q.stack; n++) {
            var o = { at: [n % 2 ? 1.2 : 0, n * 10.8 * T, n % 3 === 1 ? 0.8 : 0], ry: n * 47 }, w = [['size', 1, T, 1], ['ring', 9, d]], self = b, tag = ' ' + (n + 1), P = function (src, as, x) { var m = b.D.parts[src]; if (!q.icing && as !== 'Dough') x = Object.assign({ at: [o.at[0], o.at[1] - 1, o.at[2]] }, x); self.solid(as + (q.stack > 1 ? tag : ''), 'donut' + src + JSON.stringify(w), function () { return bent(tris(m), w); }, Object.assign({ color: m.c }, o, x)); };
            P('dough@' + s, 'Dough', { c: 1 });
            if (q.shape === 3) continue;
            if (q.icing) P((q.icing === 1 ? 'smooth@' : 'drip@') + s, 'Icing', { c: n ? undefined : 0, color: F[(q.flavour + n) % 5] });
            if (q.top === 1 || q.top === 4) { P('sprinkles@' + s, 'Sprinkles', { c: 2 }); P('sprinkles2@' + s, 'Blue sprinkles'); }
            if (q.top === 2 || q.top === 4) P('drizzle@' + s, 'Drizzle', { c: 2 });
            if (q.top === 3) P('nuts@' + s, 'Nuts', { c: 2 });
          }
        } });
      item({ id: 'apple', view: [20, 18], name: 'Fruit', set: 'Food', paints: ['Fruit', 'Leaf', 'Dip'],
        pick: { shape: ['Fruit', ['Apple', 'Tall apple', 'Pear']], bite: ['Bite', ['Whole', 'Bitten']], leaf: ['Leaves', ['None', 'One', 'Two'], 1, function (q) { return q.extra !== 2; }], extra: ['Extra', ['None', 'Worm', 'Caramel apple'], 0] },
        slide: { tall: ['Height', '%', 75, 135, 5, 100], wide: ['Width', '%', 80, 130, 5, 100], stem: ['Stem length', '%', 50, 180, 10, 100, function (q) { return q.extra !== 2; }] },
        looks: [['Teacher\'s apple', { shape: 0, leaf: 2 }], ['Worm inside', { extra: 1, bite: 1 }], ['Caramel apple', { extra: 2 }], ['Pear', { shape: 2 }]],
        make: function (q, b) {
          var s = ['round', 'tall', 'pear'][q.shape], top = b.note['top@' + s], side = b.note['side@' + s];
          b.over = [['size', q.wide / 100, q.tall / 100, q.wide / 100]];
          b.put((q.bite ? 'bitten@' : 'fruit@') + s, { as: 'fruit', c: 0 });
          if (q.bite) b.put('flesh@' + s, { as: 'flesh' });
          if (q.extra === 2 && q.shape < 2 && !q.bite) b.put('dip@' + s, { as: 'caramel', c: 2 });
          if (q.extra === 2) b.put('stick', { at: [0, top, 0] });
          else {
            b.put('stem', { at: [0, top, 0], k: [1, q.stem / 100, 1] });
            if (q.leaf > 0) b.put('leaf', { c: 1, at: [0, top, 0], ry: -20 });
            if (q.leaf > 1) b.put('leaf', { c: 1, at: [0, top, 0], ry: 165, k: 0.8 });
          }
          if (q.extra === 1) { var x = q.bite ? side[0] : side[0] + 5.4, y = side[1] + (q.bite ? 1 : 5); b.put('worm', { at: [x, y, 0] }); b.put('wormeyes', { as: 'worm eyes', at: [x, y, 0] }); }
        } });
      item({ id: 'cupcake', view: [14, 16], name: 'Cupcake', set: 'Food', paints: ['Frosting', 'Paper cup', 'Topper'],
        pick: { cup: ['Paper cup', ['Pleated', 'Tulip', 'Striped']], frost: ['Frosting', ['Swirl', 'Dome', 'Roses']], bits: ['Sprinkles', ['None', 'Sprinkles'], 1], top: ['On top', ['Nothing', 'Cherry', 'Candle', 'Star', 'Heart', 'Straw'], 1] },
        slide: { tall: ['Frosting height', '%', 70, 140, 5, 100], cuph: ['Cup height', '%', 70, 150, 5, 100], wide: ['Width', '%', 80, 130, 5, 100] },
        looks: [['Birthday cupcake', { top: 2, cup: 2 }], ['Rose garden', { frost: 2, top: 0, bits: 0, cup: 1 }], ['Superstar', { frost: 1, top: 3 }], ['Sweetheart', { top: 4, frost: 0, cup: 1 }]],
        make: function (q, b) {
          var f = ['swirl', 'dome', 'roses'][q.frost], T = q.tall / 100, w = [['zone', 1, 18, 44, T]], W = q.wide / 100, lift = 11 * (q.cuph / 100 - 1);
          var R = ['round', W], low = [['zone', 1, 2, 13, q.cuph / 100], R];
          b.put(['pleated', 'tulip', 'mini'][q.cup], { as: 'paper cup', c: 1, w: low }); if (q.cup === 2) b.put('stripes', { w: low });
          b.put('cake', { at: [0, lift, 0], w: [R] });
          var hi = w.concat([['size', W, 1, W]]), P = function (n, o) { b.solid(o.as, 'cc' + n + T + W, function () { return bent(tris(b.D.parts[n]), hi); }, Object.assign({ color: b.D.parts[n].c, at: [0, lift, 0] }, o)); };
          P(f, { as: 'Frosting', c: 0 });
          if (q.bits) { P('sprinkles@' + f, { as: 'Sprinkles' }); P('sprinkles2@' + f, { as: 'Blue sprinkles' }); }
          var y = 18 + ({ swirl: 40, dome: 32, roses: 31.4 }[f] - 18) * T + lift;
          if (q.top === 1) { b.put('cherry', { c: 2, at: [0, y - 0.8, 0] }); b.put('cstem', { as: 'stem', at: [0, y - 0.8, 0] }); }
          if (q.top === 2) { b.put('candle', { c: 2, at: [0, y - 1, 0] }); b.put('candlestripe', { as: 'candle stripe', at: [0, y - 1, 0] }); b.put('flame', { at: [0, y - 1, 0] }); }
          if (q.top === 3) b.put('star', { c: 2, at: [0, y - 2.2, 0] }); if (q.top === 4) b.put('heart', { c: 2, at: [0, y - 2.2, 0] });
          if (q.top === 5) b.put('straw', { c: 2, at: [3, y - 6, 0] });
        } });
      item({ id: 'lollipop', view: [12, 8], name: 'Lollipop', set: 'Food', lays: true, paints: ['Candy', 'Pattern', 'Bow'],
        pick: { shape: ['Shape', ['Round', 'Heart', 'Star', 'Flower']], pattern: ['Pattern', ['Plain', 'Swirl', 'Dots', 'Stripes'], 1], bow: ['Bow', ['None', 'Bow'], 1] },
        slide: { len: ['Stick length', '%', 40, 180, 5, 100], big: ['Candy size', '%', 80, 160, 5, 100] },
        looks: [['Fairground swirl', { shape: 0, pattern: 1, big: 125 }], ['Sweetheart', { shape: 1, pattern: 2 }], ['Star pop', { shape: 2, pattern: 1, bow: 0 }], ['Daisy pop', { shape: 3, pattern: 3 }]],
        make: function (q, b) {
          var s = ['round', 'heart', 'star', 'flower'][q.shape], K = q.big / 100, y = 42 * q.len / 100 + 4 - b.note['low@' + s] * K;
          b.put('stick', { at: [0, y, 0], k: [1, y / 46, 1] });
          var o = { at: [0, y, 0], k: [K, K, 1] };
          b.put('candy@' + s, Object.assign({ c: 0 }, o));
          if (q.pattern) b.put(['', 'swirl@', 'dots@', 'stripes@'][q.pattern] + s, Object.assign({ c: 1, as: 'pattern' }, o));
          if (q.bow) b.put('bow', { c: 2, at: [0, y + b.note['low@' + s] * K - 4, 0] });
        } });
      item({ id: 'cookie', view: [16, 42], name: 'Cookie', set: 'Food', paints: ['Cookie', 'Icing', 'Chips'],
        pick: { shape: ['Shape', ['Round', 'Heart', 'Star', 'Gingerbread']], bite: ['Bite', ['Whole', 'Bitten']], top: ['Topping', ['Plain', 'Chocolate chips', 'Icing', 'Icing and sprinkles', 'Happy face', 'Iced face'], 1] },
        slide: { thick: ['Thickness', '%', 70, 220, 10, 100], wide: ['Width', '%', 70, 160, 5, 100], stack: ['Stack', '', 1, 6, 1, 1] },
        looks: [['Milk time stack', { stack: 4, top: 1 }], ['Gingerbread friend', { shape: 3, top: 5 }], ['Iced star', { shape: 2, top: 3 }], ['Sweet smile', { shape: 0, top: 5 }]],
        make: function (q, b) {
          var s = ['round', 'heart', 'star', 'man'][q.shape], T = q.thick / 100, W = q.wide / 100, i;
          for (i = 0; i < q.stack; i++) {
            var top = i === q.stack - 1, o = { at: [i % 2 ? 0.7 : 0, i * 4.5 * T, 0], ry: q.stack > 1 && !top && !q.shape ? (i * 67) % 40 - 20 : 0, k: [W, T, W] };
            b.put((q.bite && top ? 'bitten@' : 'dough@') + s, Object.assign({ c: 0, as: 'cookie' }, o));
            if (!top) b.put('between@' + s, Object.assign({ c: 0, as: 'cookie' }, o));
            var u = Object.assign({}, o, { at: [o.at[0], o.at[1], 0], k: [W, 1, W] }), up = 4.9 * (T - 1); u.at = [u.at[0], u.at[1] + up, 0];
            if (q.top === 1) b.put('chips@' + s, Object.assign({ c: 2, as: 'chocolate chips' }, u));
            if (!top) continue;
            if (q.top === 2 || q.top === 3 || q.top === 5) { if (!(q.bite && s !== 'man')) b.put('icing@' + s, Object.assign({ c: 1, as: 'icing' }, u)); }
            if (q.top === 3) { var v = q.bite && s !== 'man' ? Object.assign({}, u, { at: [u.at[0], u.at[1] - 0.95, 0] }) : u; b.put('sprinkles@' + s, v); b.put('sprinkles2@' + s, Object.assign({ as: 'blue sprinkles' }, v)); }
            if (q.top > 3) { b.put('face@' + s, Object.assign({ as: 'face' }, (q.top === 4 || q.bite) && s !== 'man' ? Object.assign({}, u, { at: [u.at[0], u.at[1] - 0.95, 0] }) : u)); if (s === 'man') b.put('buttons', Object.assign({ c: 2 }, u)); }
          }
        } });
