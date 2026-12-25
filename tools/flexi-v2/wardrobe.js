      // =======================================================================
      // Wardrobe shared by the dress-up animals (source: tools/flexi-v2/wardrobe.js): colours, hats, glasses, neckwear and things to hold.
      // An animal supplies its rig and says where each kind goes; anything that only fits one animal lives in that animal's file.
      // =======================================================================
      var COLORS = [
        ['Chick Yellow', '#ffd84d'], ['Butter', '#fff0a8'], ['Cream', '#fffaf0'], ['Peach', '#ffb38a'], ['Tangerine', '#ff9232'], ['Cherry', '#ec3b4f'],
        ['Bubblegum', '#ff8fc0'], ['Blush', '#ffc2d6'], ['Lilac', '#c4a3f5'], ['Grape', '#8a5be0'], ['Sky', '#7fcbff'], ['Blueberry', '#3f6fe0'],
        ['Mint', '#8fe6c0'], ['Leaf', '#4fb86a'], ['Cocoa', '#8f5f43'], ['Gold', '#f4bd2c'], ['Silver', '#c3cad6'], ['Liquorice', '#2d2a3a'], ['Carrot', '#f0701e'], ['Coral', '#f2544c'],
        ['Teal', '#35b8c0'], ['Violet', '#7a54c0'], ['Orchid', '#d9559c'], ['Lime', '#a6d63f'], ['Slate', '#53648a'], ['Espresso', '#4d403c'], ['Pumpkin', '#f07f2e'], ['Lagoon', '#2a74a8'], ['Ocean', '#3568ac'], ['Aqua', '#a6dfe3'], ['Navy', '#24408e']
      ];
      function hue(name) { for (var i = 0; i < COLORS.length; i++) if (COLORS[i][0] === name) return i; return 0; }

      // Every wearable: the slot it goes in, its default main and trim colour. The order gives the number stored in the parameter.
      var RACK = {
        hat: { id: 'hat', label: 'Hats', items: [
          ['Bare head'], ['Party hat', 'Bubblegum', 'Cream'], ['Beanie', 'Sky', 'Cream'], ['Santa hat', 'Cherry', 'Cream'], ['Top hat', 'Liquorice', 'Cherry'],
          ['Crown', 'Gold', 'Cherry'], ['Chef hat', 'Cream', 'Silver'], ['Cowboy hat', 'Cocoa', 'Gold'], ['Bunny ears', 'Cream', 'Bubblegum'],
          ['Flower crown', 'Bubblegum', 'Butter'], ['Big bow', 'Bubblegum', 'Cherry'], ['Eggshell', 'Cream', 'Mint'], ['Wizard hat', 'Grape', 'Gold']] },
        eyewear: { id: 'eyewear', label: 'Glasses', items: [
          ['No glasses'], ['Round', 'Liquorice', 'Sky'], ['Hearts', 'Cherry', 'Blush'], ['Stars', 'Gold', 'Lilac'], ['Shades', 'Liquorice', 'Blueberry']] },
        neck: { id: 'neck', label: 'Neck', items: [
          ['Bare neck'], ['Scarf', 'Cherry', 'Cream'], ['Bow tie', 'Blueberry', 'Gold'], ['Bandana', 'Cherry', 'Cream'], ['Pearls', 'Cream', 'Gold'],
          ['Bell collar', 'Cherry', 'Gold'], ['Flower lei', 'Bubblegum', 'Butter']] },
        hold: { id: 'hold', label: 'Holding', items: [
          ['Empty wings'], ['Flower', 'Bubblegum', 'Butter'], ['Lollipop', 'Cherry', 'Cream'], ['Balloon', 'Sky', 'Cream'], ['Star wand', 'Gold', 'Lilac'],
          ['Ice cream', 'Blush', 'Peach'], ['Painted egg', 'Lilac', 'Butter']] },
        saddle: { id: 'saddle', label: 'Back', items: [
          ['Bare back'], ['Saddle', 'Cocoa', 'Gold'], ['Cosy blanket', 'Blueberry', 'Cream'], ['Backpack', 'Cherry', 'Butter'], ['Big bow', 'Bubblegum', 'Cherry'], ['Flower garland', 'Blush', 'Butter']] },
        paws: { id: 'paws', label: 'Paws', items: [
          ['Bare paws'], ['Striped socks', 'Mint', 'Cream'], ['Rain boots', 'Sky', 'Butter'], ['Bangles', 'Gold', 'Cherry']] },
        tailwear: { id: 'tailwear', label: 'Tail', items: [
          ['Bare tail'], ['Bow', 'Cherry', 'Cream'], ['Rings', 'Gold', 'Sky'], ['Tail warmer', 'Lilac', 'Cream'], ['Bells', 'Cherry', 'Gold']] }
      };
      // The colour of the item worn in a slot (trim: its second colour), as picked or the item's own.
      function itemColor(wardrobe, p, slot, trim) {
        var it = wardrobe.filter(function (w) { return w.id === slot; })[0].items[Math.round(p[slot])], c = p[slot + (trim ? 'Trim' : 'Color')];
        return COLORS[c >= 0 ? Math.round(c) : hue(it[trim ? 2 : 1])][1];
      }
      var EYES = ['Sparkly', 'Happy', 'Sleepy', 'Wink'];
      function band(y0, h) { return function (x, y) { return Math.abs(y - y0) - h; }; }
      function ring(n, y, r0, f) { var l = []; for (var q = 0; q < n; q++) l.push(f(q / n * TAU, q)); return l; }
      function box3(a, b, c, x0, y0, z0) { return function (x, y, z) { return Math.max(Math.abs(x - x0) - a, Math.abs(y - y0) - b, Math.abs(z - z0) - c); }; }

      // The eyes: 0 open with a glint, 1 happy, 2 sleepy, 3 wink. Returns the dark shapes and the glints, on the head's skin.
      function eyeShapes(R, style, ex, ey, es) {
        var ink = [], shine = [];
        [-1, 1].forEach(function (s) {
          if (style === 0 || (style === 3 && s < 0)) {
            ink.push(R.onFront('head', ell([0, 0, 0], [4.2 * es, 4.8 * es, 1.5]), s * ex, ey, 0));
            shine.push(R.onFront('head', ell([0.5 * es, 1.7 * es, 1.2], [1.5 * es, 1.6 * es, 0.8]), s * ex, ey, 0));
          } else {
            var dn = style === 2 ? -1 : 1, arc = [];
            for (var a = 0; a <= 8; a++) { var t = (a / 8 - 0.5) * 2.3; arc.push([4.3 * es * Math.sin(t), dn * (3.7 * es * Math.cos(t) - 2 * es), 0.1, 1]); }
            if (style === 2) arc.push([4.3 * es * Math.sin(1.15) + 1.3, -0.4 * es, 0.1, 0.8]);
            ink.push(R.onFront('head', path(arc), s * ex, ey, 0));
          }
        });
        return { ink: ink, shine: shine };
      }

      // Hats and glasses, on a bone called head. L: hc and hr (centre and radii of the crown), top, chin (its bed height), hk (scale), eye.
      function wearHead(p, R, L, o) {
        var key = o.key, hat = Math.round(p.hat), specs = Math.round(p.eyewear), i, a, col = o.col;
        // ---- hats: drawn around the y axis with the brim at v = 0, then placed on the head ----
        if (hat) {
          key('hat', 'hatSize', 'hatTilt'); R.key += o.headKey || ''; // headKey: whatever else changes the top of the head
          var main = [], trim = [], v = p.hatSize / 100, hk = L.hk * 0.9, k = v * hk, sit = 4.6, reach = 0.9, m, big = 21;
          if (hat === 1) {
            m = turned(function (y) { return 11.5 - y * 0.42; }, 25, 1);
            main = [m]; trim = [ball([0, 26, 0], 4), put(torus(11.2, 1.5), [0, 1, 0])];
            [6, 12.5, 19].forEach(function (y) { trim.push(both(grow(m, 0.6), band(y, 1.3))); });
          } else if (hat === 2) {
            m = ell([0, 0.5, 0], [17.4, 15.4, 14.6]);
            main = [both(function (x, y, z) { return m(x, y, z) - 0.55 * Math.abs(Math.cos(Math.atan2(x, z) * 11)); }, function (x, y) { return -y - 1; })];
            trim = [put(torus(16.4, 3), [0, 0, 0]), ball([0, 17, 0], 5)]; sit = 7;
          } else if (hat === 3) {
            main = [any([both(ell([0, 0, 0], [16, 14, 14]), function (x, y) { return -y - 1; }), path([[0, 7, 0, 9.5], [4, 15, 0, 7], [12, 19, 0, 5], [19, 15, 0, 3.4], [22, 8, 0, 2.4]])], 3)];
            trim = [put(torus(15.6, 3.3), [0, 0, 0]), ball([22.6, 5, 0], 4.4)]; sit = 6.5;
          } else if (hat === 4) {
            m = turned(function (y) { return 10.4 + y * 0.09; }, 18, 1.2);
            main = [m, turned(function () { return 17; }, 2.6, 1.2)]; trim = [both(grow(m, 0.7), band(5, 2.2))]; sit = 3.4;
          } else if (hat === 5) {
            main = [function (x, y, z) { var r = Math.hypot(x, z), t = Math.abs((Math.atan2(x, z) / TAU * 6 + 12.5) % 1 - 0.5) * 2, e = r - 13 - y * 0.12, h = y - 5.5 - 6.5 * (1 - t) * 1; return Math.max(e * 0.95, -y, h * 0.62); }];
            trim = [put(torus(13, 1.4), [0, 1.4, 0])]; main = [any(main.concat(ring(6, 0, 0, function (t) { return ball([14.4 * Math.sin(t), 12.4, 14.4 * Math.cos(t)], 1.8); })))];
            trim = trim.concat(ring(6, 0, 0, function (t) { return ball([13.4 * Math.sin(t), 5.6, 13.4 * Math.cos(t)], 1.9); })); sit = 4;
          } else if (hat === 6) {
            main = [any([ell([0, 14, 0], [11, 8, 10])].concat(ring(7, 0, 0, function (t) { return ball([9.4 * Math.sin(t), 12.5, 7.4 * Math.cos(t)], 6.6); })), 1.2), turned(function () { return 11; }, 12, 0.8)];
            trim = [turned(function () { return 11.9; }, 5, 1)];
          } else if (hat === 7) {
            var brim = slab(ell2([0, 0], [23.5, 15.5]), 1.5, 1.3);
            main = [any([function (x, y, z) { var c = Math.min(Math.abs(x) / 24, 1.1), yy = y - 6 * c * c; return brim(x, z, yy - 0.8) * 0.8; }, function (x, y, z) { return smax(ell([0, 5, 0], [12.4, 10.4, 10.4])(x, y, z), -cap([0, 18, -20], [0, 18, 20], 5)(x, y, z), 2.5); }], 1.4)];
            trim = [both(ell([0, 5, 0], [13.2, 11.2, 11.2]), band(4, 1.5))]; sit = 3.2; big = 26;
          } else if (hat === 8) {
            main = [-1, 1].map(function (s) { return put(ell([0, 13, 0], [5.4, 15.5, 4.6]), [s * 8, 0, -2], s * -12); });
            trim = [-1, 1].map(function (s) { return put(ell([0, 13, 4.2], [3, 11.6, 1.4]), [s * 8, 0, -2], s * -12); }); sit = 5;
          } else if (hat === 9 && L.wreath) { // eyes on the sides: the flowers lie in a ring on top instead
            main = [put(torus(11.6, 1.3), [0, 0.6, 0])].concat(ring(8, 0, 0, function (t, q) { return put(flat(slab(flower2(5, q % 2 ? 4.2 : 5.2, 1.8), 1.5, 0.9)), [11.6 * Math.sin(t), 1.8, 11.6 * Math.cos(t)]); }));
            trim = ring(8, 0, 0, function (t) { return ell([11.6 * Math.sin(t), 3, 11.6 * Math.cos(t)], [1.8, 1.5, 1.8]); }); sit = 3.4;
          } else if (hat === 9) {
            var blooms = [];
            for (i = -3; i <= 3; i++) { // seven flowers across the brow
              a = i * 0.42;
              var fx = L.hr[0] * 0.92 * Math.sin(a), fy = L.hc[1] + L.hr[1] * (0.86 * Math.cos(a) - 0.12), fs = (i % 2 ? 3.9 : 5) * v * hk;
              blooms.push(R.onFront('head', slab(flower2(5, fs, fs * 0.38), 1.7, 1), fx * 0.93, fy, i * 24, 1, 0.8));
              trim.push(R.onFront('head', ball([0, 0, 0], fs * 0.36), fx * 0.93, fy, 0, 1, 2.6));
            }
            R.add('head', 'hat', any(blooms), col('hat'), { box: [[-34, L.hc[1] - 8, -6], [34, L.top + 14, 42]], cell: o.fine, reach: reach });
            R.add('head', 'hatTrim', any(trim), col('hat', 1), { box: [[-34, L.hc[1] - 8, -6], [34, L.top + 14, 42]], cell: o.fine, reach: 0.9 });
          } else if (hat === 10) {
            main = [put(pillow(poly2([[0, 3], [11, 9.5], [15, 8.4], [16, 0], [15, -8.4], [11, -9.5], [0, -3], [-11, -9.5], [-15, -8.4], [-16, 0], [-15, 8.4], [-11, 9.5]]), 2, 3), [0, 8, 0])];
            trim = [put(ell([0, 0, 0], [3.8, 4.6, 5.6]), [0, 8, 0])]; sit = 3.4;
          } else if (hat === 11) {
            m = ell([0, -2, 0], [21, 18.6, 17]);
            main = [both(m, function (x, y, z) { var t = Math.abs((Math.atan2(x, z) / TAU * 11 + 11) % 1 - 0.5) * 2; return (0.2 + t * 4.6 - y) * 0.7; })];
            trim = [[-8, 9, 2.1], [6, 12, 1.7], [1, 7.4, 1.4], [12, 7, 1.7]].map(function (q) { var z = 17 * Math.sqrt(Math.max(0, 1 - q[0] * q[0] / 441 - (q[1] + 2) * (q[1] + 2) / 346)); return ball([q[0], q[1], z - q[2] * 0.45], q[2]); }); sit = 8.4;
          } else {
            m = path([[0, 0, 0, 11.5], [0, 9, 0, 8.6], [2, 18, 0, 5.6], [7, 25, 0, 3.4], [12, 27.5, 0, 1.8]]);
            main = [any([both(m, function (x, y) { return -y; }), turned(function () { return 19; }, 2.4, 1.1)], 2)];
            trim = [both(grow(m, 0.7), band(4.4, 1.6)), put(slab(star2(5, 3.6, 1.7), 1.6, 0.5), [1, 12, 7.8], 10), put(slab(star2(5, 2.4, 1.1), 1.6, 0.5), [-4, 17, 4.4], -14), put(slab(star2(5, 2.4, 1.1), 1.5, 0.5), [6, 20, 4], 20)]; sit = 3.2; big = 20;
          }
          if (main.length) {
            var tilt = p.hatTilt, r = tilt * TAU / 360, at = [-Math.sin(r) * (L.hr[1] - sit * k), L.hc[1] + Math.cos(r) * (L.hr[1] - sit * k), L.hc[2]];
            var hb = { box: [[at[0] - 34 * k, L.chin, at[2] - big * k - 4], [at[0] + 34 * k, at[1] + 36 * k, at[2] + big * k + 4]], cell: o.fine + (o.draft ? 0.2 : 0.1), reach: reach };
            R.add('head', 'hat', put(any(main), at, tilt, k), col('hat'), hb);
            R.add('head', 'hatTrim', put(any(trim), at, tilt, k), col('hat', 1), hb);
          }
        }
        // ---- glasses ----
        if (specs) {
          key('eyewear', 'eyeGap');
          var gs = L.hk * 0.96, ex = Math.max(L.eye[0], 8.4 * gs), ey = L.eye[1], shape, fr = [], ln = [];
          shape = specs === 1 ? disc2(7) : specs === 2 ? heart2(8) : specs === 3 ? star2(5, 9.4, 5) : box2(7.2, 5, 2.6);
          [-1, 1].forEach(function (s) {
            var f2 = function (x, y) { return Math.abs(shape(x, y)) - 0.95; };
            fr.push(R.onFront('head', slab(f2, 1.7, 0.6), s * ex, ey, 0, gs, 1.6));
            if (specs > 1) ln.push(R.onFront('head', slab(shape, 1.1, 0.4), s * ex, ey, 0, gs, 1.5));
            var tm = R.front('head', s * (L.temple || L.hr[0] * 0.98), ey + 1).p, e0 = R.front('head', s * (ex + 6.6 * gs), ey + 1);
            fr.push(cap([s * (ex + 6.6 * gs), ey + 1, e0.p[2] + 0.8], [tm[0], tm[1], tm[2]], 1.1));
          });
          var b0 = R.front('head', 0, ey + 1.5).p[2] + 0.7;
          fr.push(path([[-2, ey + 1, b0, 1.1], [0, ey + 1.8, b0 + 0.3, 1.1], [2, ey + 1, b0, 1.1]]));
          var sb = { box: [[-L.hr[0] - 7, ey - 14, -2], [L.hr[0] + 7, ey + 14, 44]], cell: o.draft ? 0.9 : 0.5, reach: 0.9 };
          if (ln.length) R.add('head', 'glassesLens', any(ln), col('eyewear', 1), sb);
          R.add('head', 'glasses', any(fr), col('eyewear'), sb);
        }
      }

      // Neckwear. n0: { bone, y: height of the collar, z: middle of the neck, box, lift: extra mm over an outfit }. Set the key first.
      function wearNeck(p, R, n0, o) {
        var neck = Math.round(p.neck), i, a, col = o.col, skin = o.skin;
        if (neck) {
          var ny = n0.y, zc = n0.z, nb = n0.box, B = n0.bone, ex2 = n0.lift || 0, spots = [], c1 = col('neck'), c2 = col('neck', 1);
          var wrap = function (y0, h, t) { var s = skin(B, 0); return function (x, y, z) { var q = (y - y0) / h, d = s(x, y0 + (y - y0) * 0.3, z); return Math.max(d - t * Math.sqrt(Math.max(0, 1 - q * q)), Math.abs(y - y0) - h); }; };
          if (neck === 1) {
            R.add(B, 'neck', any([wrap(ny, 3.6, 3), R.onFront(B, any([slab(box2(3.3, 5.6, 1), 1.7, 0.9)]), 7.4, ny - 6.4, -12, 1, 1), R.onFront(B, ell([0, 0, 0], [4, 3.6, 3.4]), 6.4, ny - 1.2, 0, 1, 1)], 0.6), c1, nb);
            R.add(B, 'neckTrim', any([R.onFront(B, slab(box2(3.6, 0.8, 0.4), 2.3, 0.5), 7.1, ny - 6, -12, 1, 1), R.onFront(B, slab(box2(3.6, 0.8, 0.4), 2.3, 0.5), 7.8, ny - 9.2, -12, 1, 1)].concat([-0.9, -0.45, 1.05, 1.5, -1.35].map(function (t) {
              return both(wrap(ny, 3.6, 3.5), function (x, y, z) { return (Math.abs(Math.atan2(x, z - zc) - t) - 0.075) * 15; });
            }))), c2, nb);
          } else if (neck === 2) {
            var bow = poly2([[0, 1.2], [8.6, 4.6], [9.6, 3.6], [9.6, -3.6], [8.6, -4.6], [0, -1.2], [-8.6, -4.6], [-9.6, -3.6], [-9.6, 3.6], [-8.6, 4.6]]);
            R.add(B, 'neck', R.onFront(B, slab(bow, 2.6, 1.6), 0, ny - 2.8, 0, 1, 1.4 + ex2), c1, nb);
            R.add(B, 'neckTrim', R.onFront(B, ell([0, 0, 0], [2.4, 2.8, 3.6]), 0, ny - 2.8, 0, 1, 1.6 + ex2), c2, nb);
          } else if (neck === 3) {
            R.add(B, 'neck', any([wrap(ny + 0.4, 2.4, 2.4), both(skin(B, 1.7 + ex2), poly2([[-14, ny + 1.2], [14, ny + 1.2], [1, ny - 11.8], [-1, ny - 11.8]]), function (x, y, z) { return zc - z; })], 0.8), c1, nb);
            [[-6, ny - 2.4], [0, ny - 2.4], [6, ny - 2.4], [-3, ny - 5.8], [3, ny - 5.8], [0, ny - 9.2]].forEach(function (q) { spots.push(R.onFront(B, slab(disc2(0.95), 1.2, 0.4), q[0], q[1], 0, 1, 1.5 + ex2)); });
            R.add(B, 'neckTrim', any(spots), c2, nb);
          } else if (neck === 7) { // a plain collar with a buckle
            R.add(B, 'neck', wrap(ny, 2.7, 2.6), c1, nb);
            R.add(B, 'neckTrim', any([R.onFront(B, less(slab(box2(3.6, 3.3, 0.9), 1.6, 0.6), box2(1.9, 1.6, 0.4)), 0, ny, 0, 1, 2.2 + ex2), R.onFront(B, slab(box2(0.7, 2.6, 0.4), 1.4, 0.4), 0, ny, 90, 1, 2.2 + ex2)]), c2, nb);
          } else if (neck === 4 || neck === 6) {
            var n = neck === 4 ? (n0.round ? 16 : 8) : 4, cs = []; // round: beads go all the way round
            for (i = -n; i <= n; i++) {
              a = i * (neck === 4 ? 0.19 : 0.31);
              var yy = ny - 3.4 * Math.max(0, Math.cos(a)), q = R.around(B, yy, a, zc);
              if (neck === 4) (i === 0 ? cs : spots).push(ball(q.p, i === 0 ? 2.8 : 2.05));
              else { spots.push(R.onFront(B, slab(flower2(5, 4, 1.4), 1.5, 0.8), q.p[0] * 0.97, yy, i * 20, 1, 0.9 + ex2)); cs.push(R.onFront(B, ball([0, 0, 0], 1.5), q.p[0] * 0.97, yy, 0, 1, 2.4 + ex2)); }
            }
            R.add(B, 'neck', any(spots), c1, nb); R.add(B, 'neckTrim', any(cs), c2, nb);
          } else {
            R.add(B, 'neck', wrap(ny - 0.4, 2, 2.4), c1, nb);
            R.add(B, 'neckTrim', less(R.onFront(B, ball([0, 0, 0], 3.7), 0, ny - 4.2, 0, 1, 2), R.onFront(B, any([box3(2.6, 0.45, 0.9, 0, -0.8, 3.6), ball([0, -0.8, 3.7], 0.95)]), 0, ny - 4.2, 0, 1, 2)), c2, nb);
          }
        }
      }

      // Something to hold on a stick that stands on the bed. h0: { bone, bed, x, z, lean: mm sideways per mm up, avoid }. Set the key first.
      function carry(p, R, h0, o) {
        var hold = Math.round(p.hold), col = o.col;
        if (hold) {
          var BED = h0.bed, hx = h0.x, hz = h0.z, hy = BED + (h0.grip || 11), S = p.holdSize / 100, hm, ht, stick = '#fffaf0', up;
          var rod = function (y0, y1, r) { return cap([hx, Math.max(y0, BED), hz], [hx, y1, hz], r); };
          var hbx = { box: [[hx - 19 * S, BED, hz - 15 * S], [hx + 14 + 20 * S, hy + 30 + 28 * S, hz + 15 * S]], cell: o.fine + 0.1, reach: 0.9, avoid: h0.avoid };
          var tip = function (f) { return function (x, y, z) { return f(x - (y - BED) * h0.lean, y, z); }; };
          if (hold === 1) {
            up = hy + 14 + 5 * S; stick = '#4fb86a';
            hm = put(slab(flower2(6, 8.4, 3), 2.6, 1.4), [hx, up, hz], 0, S); ht = put(ell([0, 0, 2], [3.3, 3.3, 2.6]), [hx, up, hz], 0, S);
            R.add(h0.bone, 'holdStick', tip(any([rod(hy - 13, up, 1.9), put(ell([0, 0, 0], [5, 2.1, 2.4]), [hx + 4, hy - 3, hz], 40)], 0.6)), stick, hbx);
          } else if (hold === 2) {
            up = hy + 13 + 6 * S;
            hm = put(ell([0, 0, 0], [8.4, 8.4, 4.4]), [hx, up, hz], 0, S);
            ht = put(function (x, y, z) { var r = Math.hypot(x, y), t = Math.atan2(y, x), w = ((r - t / TAU * 4.2) / 4.2 % 1 + 1) % 1; return Math.max((Math.abs(w - 0.5) - 0.2) * 4.2, ell([0, 0, 0], [8.8, 8.8, 5])(x, y, z), 2 - z); }, [hx, up, hz], 0, S);
            R.add(h0.bone, 'holdStick', tip(rod(hy - 13, up, 1.9)), stick, hbx);
          } else if (hold === 3) {
            up = hy + 22 + 12 * S;
            hm = put(any([ell([0, 0, 0], [10, 12, 9]), ell([0, -12.4, 0], [2.6, 1.8, 2.6])], 0.8), [hx, up, hz + 2], 0, S);
            ht = put(ell([-3.8, 5, 6.6], [1.9, 3, 1.4]), [hx, up, hz + 2], 25, S);
            R.add(h0.bone, 'holdStick', tip(rod(hy - 13, up, 1.8)), stick, hbx);
          } else if (hold === 4) {
            up = hy + 13 + 6 * S;
            hm = put(slab(star2(5, 10, 5.2), 3, 1.4), [hx, up, hz], 0, S); ht = any([rod(hy - 13, up - 4 * S, 1.9), put(ball([0, 0, 2.6], 2.2), [hx, up, hz], 0, S)]);
          } else if (hold === 5) {
            up = hy + 1;
            hm = put(any([ball([0, 13, 1], 6.6), ball([0, 20.4, 1], 5)], 0.8), [hx, up, hz], 0, S);
            ht = put(turned(function (y) { return 1.4 + y * 0.42; }, 11.4, 0.8), [hx, up, hz], 0, S);
            var cone = ht, wx = function (x, y) { var a = ((x + y) / 3.2 % 1 + 1) % 1, b = ((x - y) / 3.2 % 1 + 1) % 1; return 0.35 * (Math.min(Math.abs(a - 0.5), Math.abs(b - 0.5)) < 0.12 ? 1 : 0); };
            ht = function (x, y, z) { return cone(x, y, z) + wx(x, y); };
          } else {
            up = BED + 9.3 * S;
            var egg = function (x, y, z) { return ell([0, 0, 0], [7.4 - y * 0.12, 9.4, 7])(x, y, z); };
            hm = put(egg, [hx, up, hz], 0, S);
            ht = put(both(grow(egg, 0.6), function (x, y) { var w = Math.abs(((x / 4.4) % 1 + 1) % 1 - 0.5) * 3; return Math.min(Math.abs(y + 0.4 - w) - 1, Math.abs(y - 5.2) - 0.8, Math.abs(y + 5.4) - 0.8) * 0.7; }), [hx, up, hz], 0, S);
          }
          R.add(h0.bone, 'hold', tip(hm), col('hold'), hbx);
          R.add(h0.bone, 'holdTrim', tip(ht), col('hold', 1), hbx);
        }
      }

      // Glasses for a head with its eyes on the sides: a frame round each eye, held by a strap over the top. Everything hugs the skin and is drawn from
      // the side, so no rim starts in mid-air. q: { skin: the bare head, ey, ez: the eyes, k: size, hk: size of the strap, W: half width, top }.
      function goggles(p, R, q, o) {
        var kind = Math.round(p.eyewear), shape = kind === 1 ? disc2(6.4) : kind === 2 ? heart2(7.4) : kind === 3 ? star2(5, 9, 5) : box2(7, 4.8, 2.4), at = R.bones.head.at, r = 11 * Math.max(q.k, q.hk);
        if (!kind) return;
        o.key('eyewear', 'eyeGap', 'cheeks');
        var gb = { box: [[-q.W - 4, 0, q.ez - r], [q.W + 4, q.top + 6, q.ez + r]], cell: o.draft ? 0.9 : 0.5, reach: 0.8 }; // props itself up from the bed
        var from = function (y, z) { return shape((z - q.ez) / q.k, (y - q.ey) / q.k) * q.k; }, near = function (x, y, z) { return Math.min(q.skin(x, y, z), at(x, y, z)); };
        var strap = function (x, y, z) { return smax(q.skin(x, y, z) - 1.2, Math.max(Math.abs(z - q.ez) - 1.7, q.ey + 5 * q.hk - y), 0.6); };
        if (kind > 1) R.add('head', 'glassesLens', function (x, y, z) { return Math.max(near(x, y, z) - 1.5, from(y, z)); }, o.col('eyewear', 1), gb);
        R.add('head', 'glasses', any([function (x, y, z) { return smax(near(x, y, z) - 2.1, Math.abs(from(y, z)) - 1.05, 0.7); }, strap]), o.col('eyewear'), gb);
      }

      // A shoe on a foot that prints standing. f0: { bone, name, x, z: middle of the ankle, leg: the click-in post, box, drop: height of the ankle opening }. Set the key first.
      function wearShoe(p, R, f0, o) {
        var shoes = Math.round(p.shoes);
        var c1 = o.col('shoes'), c2 = o.col('shoes', 1), X = f0.x, Z = f0.z, main, trim;
        var set = function (f) { return function (x, y, z) { return f(x, y - (f0.drop || 11.6), z + 5 - Z); }; }; // shoes are drawn with the opening at y = 0
        if (shoes === 1) {
          main = any([ell([X, -5.4, 7], [7.6, 6.8, 9]), both(ell([X, -2, 5], [6.8, 9, 7]), function (x, y) { return y + 0.6; })], 2);
          trim = any([both(ell([X, -5.8, 7], [8.4, 8, 9.8]), function (x, y) { return y + 9.4; }), both(ell([X, -2, 5], [7.8, 10, 8]), function (x, y) { return Math.abs(y + 1.7) - 1.1; })]);
        } else if (shoes === 2) {
          main = both(ell([X, -6, 7], [7.4, 6.4, 9.4]), function (x, y) { return y + 1; });
          trim = any([both(ell([X, -6, 7], [8.3, 7.6, 10.2]), function (x, y) { return y + 9; }), laces(10), laces(12.4), laces(7.6)]);
        } else {
          main = any([ell([X, -6.6, 7], [7.8, 5.4, 9.4]), path([[X - 3, -5, 11, 2.4], [X - 4.6, 0.6, 9, 1.9]]), path([[X + 3, -5, 11, 2.4], [X + 4.6, 0.6, 9, 1.9]])], 1);
          trim = any([ball([X, -7, 16], 1.5), ball([X - 3.2, -5.4, 14.8], 0.9), ball([X + 3.2, -5.4, 14.8], 0.9)]);
        }
        R.add(f0.bone, f0.name, set(main), c1, { box: f0.box, add: f0.leg, cell: o.fine });
        R.add(f0.bone, f0.name + 'Trim', set(trim), c2, { box: f0.box, cell: o.fine });
        function laces(z0) { return both(grow(main, 0.7), function (x, y, z) { return Math.max(Math.abs(z - z0) - 0.7, Math.abs(x - X) - 3.4, -5 - y); }); }
      }

      // ---- For animals on four legs with a linked tail ----
      function pawWear(p, R, id, s, o) {
        var it = Math.round(p.paws), at = R.bones[id].at, c1 = o.col('paws'), c2 = o.col('paws', 1), top = o.top || (o.hind ? 8.4 : 11.5), nm = 'paw' + id.slice(3);
        if (!it) return;
        R.key += '|' + it;
        var bx = Object.assign({}, o.box, { cell: o.fine, avoid: o.avoid || [['chest', 1], ['rump', 1]].concat(o.hind ? [[id.replace('H', 'F'), 2.6]] : []) });
        function shell(t, y0, y1) { return function (x, y, z) { return smax(at(x, y, z) - t, Math.max(y0 - y, y - y1, o.hind ? o.pz - 10 - z : -9), 0.8); }; }
        if (it === 1) {
          R.add(id, nm, shell(0.7, -1, top), c1, bx);
          R.add(id, nm + 'Trim', function (x, y, z) { return Math.max(shell(1.05, -1, top)(x, y, z), Math.abs(((y + 0.3) / 4 % 1 + 1) % 1 - 0.5) * 4 - 0.95); }, c2, bx);
        } else if (it === 2) {
          var boot = any([ell([o.px, 2.6, o.pz + 2.4], [8 * o.fk, 6.4 * o.fk, 10 * o.fk])]);
          R.add(id, nm, any([function (x, y, z) { return Math.max(boot(s * x, y, z), -y); }, shell(1.4, -1, top)], 1.5), c1, bx);
          R.add(id, nm + 'Trim', any([shell(2, top - 2.4, top), function (x, y, z) { return Math.max(boot(s * x, y, z) - 0.8, y - 1.8); }]), c2, bx);
        } else {
          R.add(id, nm, shell(1.3, top - 3.4, top - 0.6), c1, bx);
          R.add(id, nm + 'Trim', both(shell(1.8, top - 2.6, top - 1.4), function (x, y, z) { return Math.abs(((x + z) / 3 % 1 + 1) % 1 - 0.5) * 3 - 0.8; }), c2, bx);
        }
      }
      function tailWear(p, S, id, i, a, last, o) {
        var it = Math.round(p.tailwear), at = S.bones[id].at, c1 = o.col('tailwear'), c2 = o.col('tailwear', 1), here = Math.max(last - 2, 0), nm = 'tailwear' + (i + 1), k = Math.min(a.w / 7, 1.7);
        if (!it) return;
        S.key += '|' + it + (i === here);
        var bx = { box: [[-a.w - 10, 0, a.from - 1], [a.w + 10, a.h + 16, a.to + 2]], cell: o.fine, under: 0.12 };
        function shell(t, z0, z1) { return function (x, y, z) { return smax(at(x, y, z) - t, Math.max(z0 - z, z - z1), 0.8); }; }
        if (it === 1 && i === here) {
          S.add(id, nm, any([shell(1, o.mid - 1.6, o.mid + 1.6), put(pillow(poly2([[0, 1.6], [6, 6], [8.6, 5], [9, 0], [8.6, -5], [6, -6], [0, -1.6], [-6, -6], [-8.6, -5], [-9, 0], [-8.6, 5], [-6, 6]]), 1, 1.8), [0, o.top + 3.4 * k, o.mid], 0, k)]), c1, bx);
          S.add(id, nm + 'Trim', ell([0, o.top + 3.4 * k, o.mid], [2.4 * k, 2.8 * k, 3.4 * k]), c2, bx);
        } else if (it === 2 && i > 0 && i < last) {
          S.add(id, nm + (i % 2 ? '' : 'Trim'), shell(1, o.mid - 1.2, o.mid + 1.2), i % 2 ? c1 : c2, bx);
        } else if (it === 3 && i >= last - 3 && i < last) {
          S.add(id, nm, shell(0.7, a.from - 1, a.to + 2), c1, bx);
          S.add(id, nm + 'Trim', shell(1.05, o.mid - 1.3, o.mid + 1.3), c2, Object.assign({}, bx, { under: 0.24 }));
        } else if (it === 4 && (i === here || i === here - 2)) {
          S.add(id, nm, shell(0.9, o.mid - 1.4, o.mid + 1.4), c1, bx);
          S.add(id, nm + 'Trim', any([-1, 1].map(function (s) { return ball([s * a.w * 0.8, a.h * 0.72, o.mid], 2.7 * k); })), c2, bx);
        }
      }
      // Saddles and packs, drawn for a back whose middle is at z = -18. o.seat moves them: { bone, z: its middle, flip: -1 when the bone's front is towards -z,
      // drop: how much lower this back is, box, avoid }. Without it they go on the rump of an animal that sits like the dragon.
      function backWear(p, R, L, o) {
        var it = Math.round(p.saddle), c1 = o.col('saddle'), c2 = o.col('saddle', 1), ck = L.ck, g = L.g, seat = o.seat || { z: -18 }, B = seat.bone || 'rump', fl = seat.flip || 1, z0 = seat.z, dn = seat.drop || 0, legs = ['legFL', 'legFR', 'legHL', 'legHR'].map(function (b) { return [b, g + 0.5]; });
        if (!it) return;
        var bx = { box: seat.box || [[-26 * ck, 6, -L.end - 4], [26 * ck, 60, 4]], cell: o.fine + 0.1, avoid: seat.avoid || legs.concat([['head', 1.4]]) }, ty = o.onTop(B, z0 + fl), rAt = skinAt(0);
        function skinAt(t) { var at = R.bones[B].at; return function (x, y, z) { return at(x, y, z0 + fl * (z + 18)) - t; }; }
        function add(name, f, color) { R.add(B, name, function (x, y, z) { return f(x, y, fl * (z - z0) - 18); }, color, bx); }
        function cloth(t, f) { var at = skinAt(t); return function (x, y, z) { return smax(at(x, y, z), f(x, y, z), 0.8); }; }
        if (it === 1) {
          add('saddle', any([cloth(1.6, function (x, y, z) { return Math.max(Math.abs(z + 18) - 7.4, 17 - dn - y); }), function (x, y, z) { // the seat, dipped in the middle
            var q = (z + 18) / 9; return Math.max(ell([0, ty + 0.6, -18], [8.6, 6.4, 9.4])(x, y, z), y - ty - 1.6 - 3.6 * q * q, ty - 4 - y);
          }], 1), c1);
          add('saddleTrim', any([cloth(1.9, function (x, y, z) { return Math.max(Math.abs(Math.abs(z + 18) - 6.6) - 0.8, 17 - dn - y); }), ball([0, ty + 3.9, -12.2], 2.4)]), c2);
        } else if (it === 2) {
          add('saddle', cloth(1.1, function (x, y, z) { return Math.max(-30 - z, 13 - dn - y); }), c1);
          add('saddleTrim', cloth(1.5, function (x, y, z) { return Math.max(-30 - z, 13 - dn - y, Math.min(Math.abs(y - 15 + dn) - 1.2, Math.abs(z + 28) - 1.2, Math.max(Math.abs(Math.abs(x) - 5) - 1, 20 - dn - y))); }), c2);
        } else if (it === 3) { // rests on the rump behind the wings
          var bag = put(slab(box2(8, 7.6, 3), 5.4, 2.4), [0, ty + 6, -20]);
          add('saddle', any([bag, cloth(1.2, function (x, y, z) { return Math.max(Math.abs(Math.abs(x) - 5.6) - 1.6, -27 - z, 17 - dn - y); })]), c1);
          add('saddleTrim', any([put(slab(box2(5.6, 3.4, 1.6), 1.4, 0.7), [0, ty + 4.4, -26]), put(slab(box2(8.4, 1.4, 0.8), 6, 1), [0, ty + 11.4, -20]), put(slab(disc2(1.4), 1, 0.4), [0, ty + 4.4, -27.6])]), c2);
        } else if (it === 4) {
          add('saddle', any([put(pillow(poly2([[0, 3], [9, 8.4], [13.6, 7.4], [14.4, 0], [13.6, -7.4], [9, -8.4], [0, -3], [-9, -8.4], [-13.6, -7.4], [-14.4, 0], [-13.6, 7.4], [-9, 8.4]]), 1.8, 2.6), [0, ty + 6.4, -20]), cloth(1, function (x, y, z) { return Math.max(Math.abs(z + 20) - 2.6, 12 - dn - y); })]), c1);
          add('saddleTrim', ell([0, ty + 6.4, -20], [3.4, 4.2, 5]), c2);
        } else {
          var buds = [], eyes = [];
          for (var i = -4; i <= 4; i++) { // flowers over the back, side to side
            var a = i * 0.33, r = 34, x, y;
            while (r > 2 && rAt(x = r * Math.sin(a), y = 14 - dn + r * Math.cos(a), -19) > 0) r -= 0.1;
            x = r * Math.sin(a); y = 14 - dn + r * Math.cos(a);
            buds.push(standOn((function (f) { return function (x, y, z) { return f(x, z, y); }; })(slab(flower2(5, i % 2 ? 3.4 : 4.4, 1.4), 1.3, 0.8)), [x, y, -19], [Math.sin(a), Math.cos(a), 0]));
            eyes.push(ball([x + 1.2 * Math.sin(a), y + 1.2 * Math.cos(a), -19], i % 2 ? 1.3 : 1.7));
          }
          add('saddle', any(buds), c1); add('saddleTrim', any(eyes), c2);
        }
      }

      // Something held by the link at the end of a tail, out mm along it.
      // o.holdBed: where the stick starts, for a link too tall to be pierced from the bed up.
      function tailHold(p, R, L, n, out, o) {
        var at = L.chain[n], a = L.links[n], b = L.links[n + 1], c = Math.cos(at.turn), s = Math.sin(at.turn);
        R.bone('link' + n, 0, [[function (x, y, z) { // keeps clear of the links before and after
          x -= at.x; z -= at.z;
          var u = x * s + z * c;
          return Math.max(Math.min(a.front(x * c - z * s, y, u), (n ? L.links[n - 1].h : 0) + 3 - y), b ? Math.min(u - a.to + L.g / 2, b.h + 3 - y) : -BIG);
        }, 0]]);
        carry(p, R, { bone: 'link' + n, bed: o.holdBed || 0, x: at.x + out * s, z: at.z + out * c, lean: 0, grip: 5, avoid: o.holdAvoid || [] }, o);
      }

      // ---- For long low animals made of links: things worn round one link or along the back, drawn in the link's own frame ----
      // The collar items of RACK.neck. a: the link, c: what buildLinks passes to deco.
      function collar(p, S, a, c, o) {
        var it = Math.round(p.neck), at = c.at, c1 = o.col('neck'), c2 = o.col('neck', 1), k = a.w / 11, m = c.mid, ty = c.top(m), bx = Object.assign({}, c.box, { under: 0.12 });
        if (!it) return;
        S.key += '|n' + it;
        function shell(t, h) { return function (x, y, z) { var q = (z - m) / h; return Math.max(at(x, y, z) - t * Math.sqrt(Math.max(0, 1 - q * q * 0.8)), Math.abs(z - m) - h); }; }
        function round(n, lo, f) { var l = []; for (var i = -n; i <= n; i++) { var t = i / n * lo, r = a.h + a.w, x, y; while (r > 1 && at(x = r * Math.sin(t), y = a.h * 0.35 + r * Math.cos(t), m) > 0) r -= 0.1; l.push(f([x, y, m], [Math.sin(t), Math.cos(t), 0], i)); } return l; }
        if (it === 1) {
          var ends = [-1, 0.4].map(function (d) { return cap([a.w * 0.62, ty * 0.86, m + d], [a.w * 1.05 + 1, ty * 0.3, m + d * 3.4], 2.3 * k, 2 * k); });
          S.add(c.id, 'neck', any([shell(2, 3), any(ends)], 0.6), c1, bx);
          S.add(c.id, 'neckTrim', both(any([shell(2.5, 3.1)].concat(ends.map(function (f) { return grow(f, 0.5); }))), function (x, y, z) { return Math.abs(((Math.atan2(x, y - a.h * 0.35) / 0.42) % 1 + 1) % 1 - 0.5) * 4 - 0.8; }), c2, bx);
        } else if (it === 2) {
          var bow = poly2([[0, 1.2], [8.6, 4.8], [9.6, 3.6], [9.6, -3.6], [8.6, -4.8], [0, -1.2], [-8.6, -4.8], [-9.6, -3.6], [-9.6, 3.6], [-8.6, 4.8]]);
          S.add(c.id, 'neck', any([shell(0.9, 1.6), put(pillow(bow, 1.2, 2), [0, ty + 4.4 * k, m], 0, k)]), c1, bx);
          S.add(c.id, 'neckTrim', ell([0, ty + 4.2 * k, m], [2.4 * k, 2.8 * k, 3.2 * k]), c2, bx);
        } else if (it === 3) {
          S.add(c.id, 'neck', function (x, y, z) { return Math.max(at(x, y, z) - 1.3, m - 2.6 - z, z - m - 3.2 + Math.abs(x) * 0.45); }, c1, bx);
          S.add(c.id, 'neckTrim', any(round(3, 1.1, function (q, n) { return ball([q[0] + n[0] * 0.9, q[1] + n[1] * 0.9, q[2] - 0.6], 1.15); })), c2, bx);
        } else if (it === 4 || it === 6) {
          if (it === 4) { S.add(c.id, 'neck', any(round(6, 1.75, function (q) { return ball(q, 1.9 * Math.sqrt(k)); })), c1, bx); S.add(c.id, 'neckTrim', ball([0, ty + 0.8, m + 0.2], 2.5 * Math.sqrt(k)), c2, bx); }
          else {
            S.add(c.id, 'neck', any(round(3, 1.45, function (q, n, i) { return standOn(flat(slab(flower2(5, (i % 2 ? 3.6 : 4.4) * k, 1.4 * k), 1.3, 0.8)), q, [n[0], n[1] + 1e-4, 0]); })), c1, bx);
            S.add(c.id, 'neckTrim', any(round(3, 1.45, function (q, n) { return ball([q[0] + n[0] * 1.1, q[1] + n[1] * 1.1, q[2]], 1.5 * k); })), c2, bx);
          }
        } else {
          S.add(c.id, 'neck', shell(1.2, 1.7), c1, bx);
          S.add(c.id, 'neckTrim', less(ball([0, ty + 2.4 * k, m], 3.3 * k), any([box3(2.4 * k, 9, 0.4, 0, ty + 7 * k, m)])), c2, bx);
        }
      }
      // A striped jumper on a body link.
      function jumper(S, a, c, o) {
        var at = c.at, c1 = o.col('saddle'), c2 = o.col('saddle', 1), i = +c.id.replace(/\D/g, '') + 1, low = Math.min(2.4, a.h * 0.16);
        S.key += '|j';
        S.add(c.id, 'saddleL' + i, function (x, y, z) { return Math.max(at(x, y, z) - 0.8, low - y); }, c1, Object.assign({}, c.box, { under: 0.14 }));
        S.add(c.id, 'saddleL' + i + 'Trim', function (x, y, z) { return Math.max(at(x, y, z) - 1.15, low - y, Math.abs(z - c.mid) - 1.6); }, c2, Object.assign({}, c.box, { under: 0.24 }));
      }
      var LONG_BACK = { id: 'saddle', label: 'Back', items: RACK.saddle.items.concat([['Striped jumper', 'Cherry', 'Cream'], ['Butterfly wings', 'Lilac', 'Bubblegum']]) };
      // Butterfly wings standing on the back: seat as for backWear, k: size.
      function backWings(p, R, seat, o, k, up) { // up: mm to raise them, the web below fills itself in
        k = k || 1; up = up || 0;
        var y = o.onTop(seat.bone, seat.z) + up, bx = { box: [[-26 * k, 2, seat.z - 9 * k], [26 * k, y + 34 * k, seat.z + 9 * k]], cell: o.fine }, at = [0, y - 0.4, seat.z], wing = any([ell2([11, 14], [9.6, 9]), ell2([8.6, 4], [7, 6]), rod2([1, 2], [9, 9], 3, 4)], 1.6);
        R.add(seat.bone, 'saddle', any([put(function (x, y, z) { return slab(function (a, b) { return wing(Math.abs(a), b); }, 1.6, 1)(x, y, z + Math.abs(x) * 0.22); }, at, 0, k), cap([0, y - up, seat.z], [0, y + 1, seat.z], 2.4 * k)], 0.8), o.col('saddle'), bx);
        R.add(seat.bone, 'saddleTrim', put(function (x, y, z) { x = Math.abs(x); return Math.max(Math.min(Math.hypot(x - 11.4, y - 15) - 5, Math.hypot(x - 9.4, y - 4) - 2.8), Math.abs(z + x * 0.22) - 2.3); }, at, 0, k), o.col('saddle', 1), bx);
      }
      function flat(f) { return function (x, y, z) { return f(x, z, y); }; } // an outline shape laid down
      // Things worn along a slim body: a jumper, wings, bows, a string of lights, flowers.
      var SLIM_BACK = { id: 'saddle', label: 'Body', items: [['Bare'], ['Striped jumper', 'Cherry', 'Cream'], ['Butterfly wings', 'Lilac', 'Bubblegum'], ['Row of bows', 'Bubblegum', 'Cherry'], ['Party lights', 'Cherry', 'Butter'], ['Flower garland', 'Blush', 'Butter']] };
      // n: how far along the outfit this link is.
      function slimWear(p, S, a, c, n, o) {
        var it = Math.round(p.saddle), k = a.w / 8, m = c.mid, y = c.top(m), i = +c.id.replace(/\D/g, '') + 1, bx = Object.assign({}, c.box, { under: 0.12 }), c1 = o.col('saddle'), c2 = o.col('saddle', 1), at = c.at;
        if (it === 1) return jumper(S, a, c, o);
        S.key += '|b' + it;
        if (it === 3 && n % 3 === 0) {
          S.add(c.id, 'saddleL' + i, any([function (x, y, z) { return Math.max(at(x, y, z) - 0.8, Math.abs(z - m) - 1.3); }, put(pillow(poly2([[0, 1.4], [5.4, 5.4], [7.8, 4.6], [8.2, 0], [7.8, -4.6], [5.4, -5.4], [0, -1.4], [-5.4, -5.4], [-7.8, -4.6], [-8.2, 0], [-7.8, 4.6], [-5.4, 5.4]]), 1, 1.7), [0, y + 3 * k, m], 0, k)]), c1, bx);
          S.add(c.id, 'saddleL' + i + 'Trim', ell([0, y + 3 * k, m], [2.2 * k, 2.5 * k, 3 * k]), c2, bx);
        } else if (it === 4) {
          S.add(c.id, 'saddleL' + i, function (x, y, z) { return Math.max(at(x, y, z) - 0.5, Math.abs(z - m) - 0.8); }, '#4fb86a', bx);
          S.add(c.id, 'saddleL' + i + 'Trim', any([-1, 1].map(function (s) { return ell([s * a.w * 0.62, y - 0.5 * k, m], [1.7 * k, 2.2 * k, 1.7 * k]); })), n % 2 ? c1 : c2, bx);
        } else if (it === 5 && n % 2 === 0) {
          S.add(c.id, 'saddleL' + i, put(flat(slab(flower2(5, 5.4, 2), 1.3, 0.8)), [0, y + 0.7, m], 0, k), c1, bx);
          S.add(c.id, 'saddleL' + i + 'Trim', ell([0, y + 1.6 * k, m], [1.9 * k, 1.5 * k, 1.9 * k]), c2, bx);
        }
      }
