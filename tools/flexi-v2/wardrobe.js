      // =======================================================================
      // Wardrobe shared by the dress-up animals (source: tools/flexi-v2/wardrobe.js): colours, hats, glasses, neckwear and things to hold.
      // An animal supplies its rig and says where each kind goes; anything that only fits one animal lives in that animal's file.
      // =======================================================================
      var COLORS = [
        ['Chick Yellow', '#ffd84d'], ['Butter', '#fff0a8'], ['Cream', '#fffaf0'], ['Peach', '#ffb38a'], ['Tangerine', '#ff9232'], ['Cherry', '#ec3b4f'],
        ['Bubblegum', '#ff8fc0'], ['Blush', '#ffc2d6'], ['Lilac', '#c4a3f5'], ['Grape', '#8a5be0'], ['Sky', '#7fcbff'], ['Blueberry', '#3f6fe0'],
        ['Mint', '#8fe6c0'], ['Leaf', '#4fb86a'], ['Cocoa', '#8f5f43'], ['Gold', '#f4bd2c'], ['Silver', '#c3cad6'], ['Liquorice', '#2d2a3a'], ['Carrot', '#f0701e'], ['Coral', '#f2544c'],
        ['Teal', '#35b8c0'], ['Violet', '#7a54c0'], ['Orchid', '#d9559c']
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
          ['Ice cream', 'Blush', 'Peach'], ['Painted egg', 'Lilac', 'Butter']] }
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
          key('hat', 'hatSize', 'hatTilt');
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
          if (main.length && hat !== 9) {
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
          } else if (neck === 4 || neck === 6) {
            var n = neck === 4 ? 8 : 4, cs = [];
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
