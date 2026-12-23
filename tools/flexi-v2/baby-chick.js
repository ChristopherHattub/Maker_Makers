      // -----------------------------------------------------------------------
      // Baby Chick: a plump chick with a jointed head, waist, wings and feet, and a wardrobe
      // -----------------------------------------------------------------------
      var COLORS = [
        ['Chick Yellow', '#ffd84d'], ['Butter', '#fff0a8'], ['Cream', '#fffaf0'], ['Peach', '#ffb38a'], ['Tangerine', '#ff9232'], ['Cherry', '#ec3b4f'],
        ['Bubblegum', '#ff8fc0'], ['Blush', '#ffc2d6'], ['Lilac', '#c4a3f5'], ['Grape', '#8a5be0'], ['Sky', '#7fcbff'], ['Blueberry', '#3f6fe0'],
        ['Mint', '#8fe6c0'], ['Leaf', '#4fb86a'], ['Cocoa', '#8f5f43'], ['Gold', '#f4bd2c'], ['Silver', '#c3cad6'], ['Liquorice', '#2d2a3a']
      ];
      function hue(name) { for (var i = 0; i < COLORS.length; i++) if (COLORS[i][0] === name) return i; return 0; }

      // Every wearable: the slot it goes in, its default main and trim colour. The order gives the number stored in the parameter.
      var WARDROBE = [
        { id: 'hat', label: 'Hats', items: [
          ['Bare head'], ['Party hat', 'Bubblegum', 'Cream'], ['Beanie', 'Sky', 'Cream'], ['Santa hat', 'Cherry', 'Cream'], ['Top hat', 'Liquorice', 'Cherry'],
          ['Crown', 'Gold', 'Cherry'], ['Chef hat', 'Cream', 'Silver'], ['Cowboy hat', 'Cocoa', 'Gold'], ['Bunny ears', 'Cream', 'Bubblegum'],
          ['Flower crown', 'Bubblegum', 'Butter'], ['Big bow', 'Bubblegum', 'Cherry'], ['Eggshell', 'Cream', 'Mint'], ['Wizard hat', 'Grape', 'Gold']] },
        { id: 'eyewear', label: 'Glasses', items: [
          ['No glasses'], ['Round', 'Liquorice', 'Sky'], ['Hearts', 'Cherry', 'Blush'], ['Stars', 'Gold', 'Lilac'], ['Shades', 'Liquorice', 'Blueberry']] },
        { id: 'neck', label: 'Neck', items: [
          ['Bare neck'], ['Scarf', 'Cherry', 'Cream'], ['Bow tie', 'Blueberry', 'Gold'], ['Bandana', 'Cherry', 'Cream'], ['Pearls', 'Cream', 'Gold'],
          ['Bell collar', 'Cherry', 'Gold'], ['Flower lei', 'Bubblegum', 'Butter']] },
        { id: 'outfit', label: 'Outfits', items: [
          ['Just fluff'], ['Striped sweater', 'Mint', 'Cream'], ['Overalls', 'Blueberry', 'Gold'], ['Tutu', 'Blush', 'Bubblegum'], ['Eggshell pants', 'Cream', 'Mint'],
          ['Heart tee', 'Cream', 'Cherry'], ['Tuxedo', 'Liquorice', 'Cream']] },
        { id: 'hold', label: 'Holding', items: [
          ['Empty wings'], ['Flower', 'Bubblegum', 'Butter'], ['Lollipop', 'Cherry', 'Cream'], ['Balloon', 'Sky', 'Cream'], ['Star wand', 'Gold', 'Lilac'],
          ['Ice cream', 'Blush', 'Peach'], ['Painted egg', 'Lilac', 'Butter']] },
        { id: 'shoes', label: 'Shoes', items: [
          ['Bare feet'], ['Rain boots', 'Sky', 'Butter'], ['Sneakers', 'Cherry', 'Cream'], ['Bunny slippers', 'Blush', 'Cream']] }
      ];

      // Proportions for the current sliders. Lengths are at 100% size; the whole chick is scaled at the end.
      function layout(p) {
        var g = p.gap / (p.size / 100), hk = p.headSize / 100, ck = p.chub / 100, L = { g: g };
        L.waist = 25; L.neck = 46.6;
        L.hr = [23 * hk, 20.5 * hk, 17 * Math.sqrt(hk)];
        L.hc = [0, L.neck + 19.4 * hk, 11];
        L.top = L.hc[1] + L.hr[1];
        L.cr = [21.5 * ck, 16.5, 15.8 * Math.sqrt(ck)]; L.cc = [0, 34.5, 9.4];
        L.tr = [24 * ck, 17.5, 17 * Math.sqrt(ck)]; L.tc = [0, 18, 10.4];
        L.jNeck = joint([0, L.neck + 5.2], 5.6, [0, -1], g);
        L.jWaist = joint([0, L.waist - 5.2], 5.6, [0, 1], g);
        L.wx = L.cr[0] - 7;
        L.fx = 10.5 * ck;
        L.jWing = [-1, 1].map(function (s) { return joint([s * L.wx, 37.4], 4, [s * 0.985, -0.174], g); });
        L.jFoot = [-1, 1].map(function (s) { return joint([s * L.fx, 7.2], 4, [0, -1], g); });
        return L;
      }

      var EYES = ['Sparkly', 'Happy', 'Sleepy', 'Wink'], TUFTS = ['None', 'Curl', 'Three tufts', 'Mohawk'];

      // Builds the chick lying on its back. draft: a coarse one for the wardrobe pictures. only: limits the wearables drawn.
      function buildChick(p, draft) {
        var L = layout(p), g = L.g, R = new Rig(draft ? 1.5 : 0.85), fine = draft ? 1.1 : 0.6, i;
        var fur = COLORS[p.fur][1], beakC = COLORS[p.beakColor][1], waist = p.waist >= 1;
        function col(slot, trim) {
          var it = null;
          WARDROBE.forEach(function (w) { if (w.id === slot) it = w.items[Math.round(p[slot])]; });
          var c = p[slot + (trim ? 'Trim' : 'Color')];
          return COLORS[c >= 0 ? Math.round(c) : hue(it[trim ? 2 : 1])][1];
        }
        // Joint gaps: V-shaped so the pieces can swing. Positive on the far side of the gap.
        function vee(y0, side) { return function (x, y, z) { return (g / 2 + 0.09 * Math.sqrt(x * x + (z - 3.9) * (z - 3.9)) - side * (y - y0)) * 0.98; }; }
        function soft(f, cut, k) { return function (x, y, z) { return smax(f(x, y, z), cut(x, y, z) + 0.2, k); }; } // rounds the rim beside a gap
        // Fluff: soft scallops around the lower edge of a piece.
        var fl = p.fluff / 100;
        function fluffy(f, c, y0, y1, n, a) {
          if (fl < 0.02) return f;
          return function (x, y, z) {
            var d = f(x, y, z);
            if (d > 6 || d < -6) return d;
            var t = clamp((y1 - y) / (y1 - y0), 0, 1), w = Math.abs(Math.cos(Math.atan2(x, z - c[2]) * n / 2));
            return d - fl * a * t * t * (w - 0.35);
          };
        }
        R.bone('head', [[vee(L.neck, 1), -0.2], [L.jNeck.cut, 0.3]]);
        R.bone('chest', [[vee(L.neck, -1), -0.2]].concat(waist ? [[vee(L.waist, 1), -0.2]] : [], L.jWing.map(function (j) { return [j.cut, 0.3]; })));
        var tumCuts = L.jFoot.map(function (j) { return [j.cut, 0.3]; });
        if (waist) { R.bone('tummy', [[vee(L.waist, -1), -0.2], [L.jWaist.cut, 0.3]].concat(tumCuts)); }
        function key() { R.key = [base].concat(Array.prototype.slice.call(arguments).map(function (k) { return p[k]; })).join(','); }
        var base = [p.size, p.gap, p.headSize, p.chub, p.cheeks, p.fluff, p.waist, draft ? 1 : 0].join(',');
        // ---- head ----
        var hr = L.hr, hc = L.hc, chk = p.cheeks / 100, hs = p.headSize / 100, tuft = Math.round(p.tuft), ts = p.tuftSize / 100;
        var headF = any([ell(hc, hr), ell([-hr[0] * 0.5, hc[1] - hr[1] * 0.3, hc[2] + 1], [hr[0] * (0.42 + 0.2 * chk), hr[1] * 0.56, hr[2] * 0.82]),
          ell([hr[0] * 0.5, hc[1] - hr[1] * 0.3, hc[2] + 1], [hr[0] * (0.42 + 0.2 * chk), hr[1] * 0.56, hr[2] * 0.82])], 6);
        headF = fluffy(headF, hc, L.neck, hc[1], 14, 2.2);
        var hatOn = Math.round(p.hat), W = hr[0] + 9;
        var hides = hatOn && [8, 9, 10].indexOf(hatOn) < 0; // hats that cover the tuft
        if (tuft && !hides) {
          var ty = L.top - 3, tz = 3.4, tl = [];
          if (tuft === 1) tl = [path([[0, ty, tz, 3 * ts], [1.5 * ts, ty + 6 * ts, tz, 2.8 * ts], [6 * ts, ty + 9.5 * ts, tz, 2.3 * ts], [9 * ts, ty + 6.5 * ts, tz, 1.7 * ts], [7 * ts, ty + 4.6 * ts, tz, 1.4 * ts]])];
          else if (tuft === 2) tl = [-1, 0, 1].map(function (s) { return path([[s * 2.4, ty, tz, 2.8 * ts], [s * 5 * ts, ty + (7 - Math.abs(s) * 1.5) * ts, tz, 2.5 * ts], [s * 8 * ts, ty + (11 - Math.abs(s) * 3) * ts, tz, 1.3 * ts]]); });
          else for (i = -2; i <= 2; i++) tl.push(path([[i * 4.6, L.top - 4 - Math.abs(i) * 1.2, tz, 3 * ts], [i * 5.4, L.top + (7 - Math.abs(i) * 1.6) * ts, tz, 1.5 * ts]]));
          var tf = any(tl, 1.5); headF = any([headF, function (x, y, z) { return tf(x, y, Math.max(z, tz)); }], 2);
        }
        key('tuft', 'tuftSize'); R.key += hides;
        headF = soft(headF, vee(L.neck, 1), 4);
        R.add('head', 'head', headF, fur, { box: [[-W, L.neck - 1, 0], [W, L.top + 14 * ts, hc[2] + hr[2] + 4]] });
        // ---- body ----
        var chestF = fluffy(ell(L.cc, L.cr), L.cc, L.waist, L.cc[1] + 4, 13, 2.4), tumF = ell(L.tc, L.tr);
        chestF = soft(chestF, vee(L.neck, -1), 3.5);
        if (waist) { chestF = soft(chestF, vee(L.waist, 1), 3); tumF = soft(tumF, vee(L.waist, -1), 3); }
        var bw = Math.max(L.tr[0], L.cr[0]) + 7, bz = L.tc[2] + L.tr[2] + 5;
        key();
        var pegs = [L.jNeck.peg(9)];
        if (waist) pegs.push(L.jWaist.peg(9));
        else chestF = any([chestF, tumF], 5);
        if (!waist) R.bones.chest.cuts = R.bones.chest.cuts.concat(tumCuts);
        R.add('chest', 'chest', chestF, fur, { box: [[-bw, waist ? L.waist - 13 : -3, 0], [bw, L.neck + 13, bz]], add: any(pegs) });
        var low = waist ? 'tummy' : 'chest';
        if (waist) R.add('tummy', 'tummy', tumF, fur, { box: [[-bw, -3, 0], [bw, L.waist + 2, bz]] });
        // ---- wings and feet ----
        var wk = p.wingSize / 100, fk = p.footSize / 100, tux = Math.round(p.outfit) === 6 ? 1 : 0, off = g + 0.9 + tux * 0.7, wb = waist ? [['chest', off], ['tummy', off]] : [['chest', off]], shoes = Math.round(p.shoes);
        L.tip = [];
        [-1, 1].forEach(function (s, k) {
          var id = s < 0 ? 'wingL' : 'wingR', x0 = L.wx + 9.4, j = L.jWing[k], up = k === 1 && Math.round(p.hold) ? 1 : 0; // the holding wing reaches out
          var a = up ? [x0 + 1, 37, 5.5] : [x0, 35.6, 5.5], b = up ? [x0 + 11 * wk, 36, 5.5] : [x0 + 4.6 * wk, 35.6 - 13 * wk, 5.5];
          var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) + 1.5, dir = Math.atan2(dy, dx), f = [ell([s * a[0], a[1], 5], [6.4 * wk, 6.6 * wk, 6])];
          [[0, 1, 5.2], [0.42, 0.86, 4.6], [0.86, 0.66, 4]].forEach(function (q) { // three plump feathers, the lowest the longest
            var t = dir + (up ? q[0] - 0.42 : q[0]) , e = l * q[1];
            f.push(cap([s * a[0], a[1], 5], [s * (a[0] + e * Math.cos(t)), a[1] + e * Math.sin(t), 4], q[2] * wk, 3 * wk));
          });
          L.tip.push([s * b[0], b[1]]);
          key('wingSize'); R.key += up + ',' + tux;
          R.bone(id, []);
          R.add(id, id, any(f, 1.6), fur, { box: [[Math.min(s * (L.wx - 5), s * (x0 + 26 * wk)), 10, 0], [Math.max(s * (L.wx - 5), s * (x0 + 26 * wk)), 54, 16]], reach: 0.3, add: j.peg(10),
            avoid: wb.concat([['head', g + 1.2]]) });
          // foot: three plump toes, or a shoe
          var fid = s < 0 ? 'footL' : 'footR', X = s * L.fx, jf = L.jFoot[k], fb = [[X - 15, -20, 0], [X + 15, 12, 20]], av = [[low, off]];
          key('footSize', 'shoes'); R.key += tux;
          R.bone(fid, [[function (x) { return 0.6 + g / 2 - s * x; }, 0]]);
          var foot = any([ell([X, -1.6, 4.4], [5.8 * fk, 5.6, 5.4]),
            cap([X, -3, 4], [X, -10.4 * fk, 3.6], 3.4 * fk, 3 * fk), cap([X, -3, 4], [X - 6 * fk, -8 * fk, 3.6], 3.2 * fk, 2.8 * fk), cap([X, -3, 4], [X + 6 * fk, -8 * fk, 3.6], 3.2 * fk, 2.8 * fk)], 1.4);
          if (!shoes) R.add(fid, fid, foot, beakC, { box: fb, reach: 0.3, add: jf.peg(7), avoid: av });
          else {
            var c1 = col('shoes'), c2 = col('shoes', 1), so = { box: fb, reach: 0.45, avoid: av, cell: fine }, sn = fid === 'footL' ? 'shoesL' : 'shoesR', main, trim;
            if (shoes === 1) {
              main = any([ell([X, -5.4, 6], [8.2, 6.8, 9]), both(ell([X, -1, 5.5], [7.4, 8, 8]), function (x, y) { return y - 3.4; })], 2);
              trim = any([both(ell([X, -5.8, 6], [9.2, 8, 9.6]), function (x, y) { return y + 9.4; }), both(ell([X, 0, 5.5], [8.4, 9, 8.8]), function (x, y) { return Math.abs(y - 2.2) - 1.3; })]);
            } else if (shoes === 2) {
              main = ell([X, -4.6, 6], [8, 7.4, 9.4]);
              trim = any([both(ell([X, -5, 6], [9, 8.6, 10]), function (x, y) { return y + 9; }), R0(main, X, -2.2, 3.4), R0(main, X, -5, 3.8), R0(main, X, 0.6, 3)]);
            } else {
              main = any([ell([X, -5.4, 6], [8.6, 6.4, 9.2]), path([[X - 3, -4, 11, 2.2], [X - 5, 2.4, 13, 1.9]]), path([[X + 3, -4, 11, 2.2], [X + 5, 2.4, 13, 1.9]])], 1);
              trim = any([ball([X, -6.6, 14.8], 1.5), ball([X - 3.2, -4.6, 14.2], 0.9), ball([X + 3.2, -4.6, 14.2], 0.9)]);
            }
            R.add(fid, sn, main, c1, { box: fb, reach: 0.45, add: jf.peg(7), avoid: av, cell: fine });
            R.add(fid, sn + 'Trim', trim, c2, so);
          }
        });
        function R0(main, X, y0, w) { return both(grow(main, 0.7), function (x, y) { return Math.max(Math.abs(y - y0) - 0.75, Math.abs(x - X) - w); }); } // laces
        // ---- face ----
        var ex = hr[0] * 0.43 * p.eyeGap / 100, ey = hc[1] + hr[1] * 0.02, es = p.eyeSize / 100 * hs, st = Math.round(p.eyes);
        var fo = function (y0, y1, x) { return { box: [[-(x || W), y0, 6], [x || W, y1, 40]], cell: draft ? 0.8 : 0.45, reach: 0.9 }; };
        var ink = [], shine = [];
        L.eye = [ex, ey];
        [-1, 1].forEach(function (s) {
          var open = st === 0 || (st === 3 && s < 0);
          if (open) {
            ink.push(R.onFront('head', ell([0, 0, 0], [3.5 * es, 4.4 * es, 1.7]), s * ex, ey, 0));
            shine.push(R.onFront('head', any([ell([1.1 * es, 1.6 * es, 1.45], [1.35 * es, 1.45 * es, 0.8]), ell([-1.2 * es, -1.7 * es, 1.35], [0.75 * es, 0.75 * es, 0.7])]), s * ex, ey, 0));
          } else {
            var dn = st === 2 ? -1 : 1, arc = [];
            for (var a = 0; a <= 8; a++) { var t = (a / 8 - 0.5) * 2.3; arc.push([3.9 * es * Math.sin(t), dn * (3.4 * es * Math.cos(t) - 2 * es), 0.1, 0.95]); }
            if (st === 2) arc.push([3.9 * es * Math.sin(1.15) + 1.3, -0.4 * es, 0.1, 0.8]);
            ink.push(R.onFront('head', path(arc), s * ex, ey, 0));
          }
        });
        key('eyes', 'eyeSize', 'eyeGap', 'tuft');
        var eyeBox = fo(ey - 9 * es, ey + 9 * es, ex + 8 * es);
        R.add('head', 'eyes', any(ink), '#2d2a3a', eyeBox);
        if (shine.length) R.add('head', 'shine', any(shine), '#ffffff', eyeBox);
        key('beak', 'beakSize', 'tuft');
        var by = hc[1] - hr[1] * 0.23, bs = p.beakSize / 100 * hs, chirp = Math.round(p.beak);
        var beak = [R.onFront('head', any([ell([0, chirp ? 0.7 : 0, 0], [4.7 * bs, 2.5 * bs, 4.4 * bs]), ell([0, chirp ? 0.9 : -0.2, 2.2 * bs], [2.5 * bs, 1.7 * bs, 3.6 * bs])], 1.5), 0, by, 0)];
        if (chirp) {
          beak.push(R.onFront('head', ell([0, 0, 0], [3.5 * bs, 1.9 * bs, 3.2 * bs]), 0, by - 4.4 * bs, 0));
          R.add('head', 'mouth', R.onFront('head', ell([0, 0, 0], [3.2 * bs, 2.4 * bs, 1.7 * bs]), 0, by - 2.2 * bs, 0), '#d94f6b', fo(by - 9 * bs, by + 5 * bs, 9 * bs));
        }
        R.add('head', 'beak', any(beak), beakC, fo(by - 9 * bs, by + 5 * bs, 9 * bs));
        if (p.blush >= 1) R.add('head', 'blush', any([-1, 1].map(function (s) { return R.onFront('head', ell([0, 0, 0], [3.5 * hs, 2.3 * hs, 0.75]), s * hr[0] * 0.68, hc[1] - hr[1] * 0.27, 0); })), '#ff9fb4', fo(hc[1] - hr[1] * 0.6, hc[1] + 2));
        key();
        // ---- belly patch ----
        function skin(b, t) { var s = R.bones[b].skin; return function (x, y, z) { return s.at(x, y, z) - t; }; }
        var tumBox = { box: [[-bw - 8, -4, 0], [bw + 8, waist ? L.waist + 3 : 50, bz + 9]], cell: draft ? 1.3 : 0.75 }, chBox = { box: [[-bw - 8, waist ? L.waist - 3 : -4, 0], [bw + 8, 50, bz + 9]], cell: draft ? 1.3 : 0.75 };
        if (p.belly >= 1) R.add(low, 'belly', both(skin(low, 0.55), ell([0, L.tc[1], 26], [13 * p.chub / 100, 11.5, 22])), '#fff6d8', tumBox);
        dressChick(p, R, L, { col: col, skin: skin, fine: fine, low: low, waist: waist, tumBox: tumBox, chBox: chBox, bw: bw, draft: draft, key: key });
        return { rig: R, L: L };
      }

      function dressChick(p, R, L, o) {
        var key = o.key, g = L.g, hat = Math.round(p.hat), specs = Math.round(p.eyewear), neck = Math.round(p.neck), outfit = Math.round(p.outfit), hold = Math.round(p.hold), i, a, col = o.col, skin = o.skin;
        function band(y0, h) { return function (x, y) { return Math.abs(y - y0) - h; }; }
        function ring(n, y, r0, f) { var l = []; for (var q = 0; q < n; q++) l.push(f(q / n * TAU, q)); return l; }
        // ---- hats: drawn around the y axis with the brim at v = 0, then placed on the head ----
        if (hat) {
          key('hat', 'hatSize', 'hatTilt');
          var main = [], trim = [], v = p.hatSize / 100, hk = L.hr[0] / 23, k = v * hk, sit = 4.6, reach = 0.5, m, big = 13;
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
            trim = [put(torus(15.6, 3.3), [0, 0, 0]), ball([22.6, 5, 0], 4.4)]; sit = 6.5; reach = 0.2;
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
            main = [any([function (x, y, z) { var c = Math.abs(x) / 24; var yy = y - 7.5 * c * c * c; return ell([0, 0.6, 0], [25, 2.3, 15])(x, yy, z) * 0.8; }, function (x, y, z) { return smax(ell([0, 5, 0], [12.4, 10.4, 10.4])(x, y, z), -cap([0, 18, -20], [0, 18, 20], 5)(x, y, z), 2.5); }], 1.4)];
            trim = [both(ell([0, 5, 0], [13.2, 11.2, 11.2]), band(4, 1.5))]; sit = 3.2; big = 26;
          } else if (hat === 8) {
            main = [-1, 1].map(function (s) { return put(ell([0, 13, 0], [5.4, 15.5, 4.6]), [s * 8, 0, -2], s * -12); });
            trim = [-1, 1].map(function (s) { return put(ell([0, 13, 4.2], [3, 11.6, 1.4]), [s * 8, 0, -2], s * -12); }); sit = 5;
          } else if (hat === 9) {
            var blooms = []; reach = 0.6;
            for (i = -3; i <= 3; i++) { // seven flowers across the brow
              a = i * 0.42;
              var fx = L.hr[0] * 0.92 * Math.sin(a), fy = L.hc[1] + L.hr[1] * (0.86 * Math.cos(a) - 0.12), fs = (i % 2 ? 3.9 : 5) * v * hk;
              blooms.push(R.onFront('head', slab(flower2(5, fs, fs * 0.38), 1.7, 1), fx * 0.93, fy, i * 24, 1, 0.8));
              trim.push(R.onFront('head', ball([0, 0, 0], fs * 0.36), fx * 0.93, fy, 0, 1, 2.6));
            }
            R.add('head', 'hat', any(blooms), col('hat'), { box: [[-34, L.hc[1] - 6, 0], [34, L.top + 12, 42]], cell: o.fine, reach: reach });
            R.add('head', 'hatTrim', any(trim), col('hat', 1), { box: [[-34, L.hc[1] - 6, 0], [34, L.top + 12, 42]], cell: o.fine, reach: 0.9 });
          } else if (hat === 10) {
            main = [-1, 1].map(function (s) { return any([path([[0, 6, 0, 3.4], [s * 9, 10, 0, 6.4], [s * 14, 8, 0, 6.8]]), path([[0, 4, 1, 2.6], [s * 6, -2, 2, 3.4], [s * 8.6, -6, 2, 2.6]])], 2); });
            trim = [ell([0, 6, 1.6], [4.4, 4.8, 6])]; sit = 3.4;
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
            var tilt = p.hatTilt, r = tilt * TAU / 360, at = [-Math.sin(r) * (L.hr[1] - sit * k), L.hc[1] + Math.cos(r) * (L.hr[1] - sit * k), L.hc[2] - 0.6];
            var hb = { box: [[at[0] - 34 * k, at[1] - 16 * k, 0], [at[0] + 34 * k, at[1] + 34 * k, at[2] + big * k + 8]], cell: o.fine + (o.draft ? 0.2 : 0.1), reach: reach };
            R.add('head', 'hat', put(any(main), at, tilt, k), col('hat'), hb);
            R.add('head', 'hatTrim', put(any(trim), at, tilt, k), col('hat', 1), hb);
          }
        }
        // ---- glasses ----
        if (specs) {
          key('eyewear', 'eyeGap');
          var gs = L.hr[0] / 23, ex = Math.max(L.eye[0], 7.8 * gs), ey = L.eye[1], shape, fr = [], ln = [];
          shape = specs === 1 ? disc2(7) : specs === 2 ? heart2(8) : specs === 3 ? star2(5, 9.4, 5) : box2(7.2, 5, 2.6);
          [-1, 1].forEach(function (s) {
            var f2 = function (x, y) { return Math.abs(shape(x, y)) - 0.95; };
            fr.push(R.onFront('head', slab(f2, 1.7, 0.6), s * ex, ey, 0, gs, 1.6));
            if (specs > 1) ln.push(R.onFront('head', slab(shape, 1.1, 0.4), s * ex, ey, 0, gs, 1.5));
            var tm = R.front('head', s * L.hr[0] * 0.86, ey + 1).p, e0 = R.front('head', s * (ex + 6.6 * gs), ey + 1);
            fr.push(cap([s * (ex + 6.6 * gs), ey + 1, e0.p[2] + 0.8], [tm[0], tm[1], tm[2]], 1.1));
          });
          var b0 = R.front('head', 0, ey + 1.5).p[2] + 1.6;
          fr.push(path([[-2, ey + 1, b0, 1.1], [0, ey + 1.8, b0 + 0.3, 1.1], [2, ey + 1, b0, 1.1]]));
          var sb = { box: [[-L.hr[0] - 5, ey - 14, 4], [L.hr[0] + 5, ey + 14, 44]], cell: o.draft ? 0.9 : 0.5, reach: 0.5 };
          if (ln.length) R.add('head', 'glassesLens', any(ln), col('eyewear', 1), sb);
          R.add('head', 'glasses', any(fr), col('eyewear'), sb);
        }
        // ---- outfits: a layer just outside the skin ----
        key('outfit', 'wingSize', 'footSize', 'shoes'); R.key += hold ? 1 : 0;
        var T = 0.7, wings = [['wingL', g + 0.8], ['wingR', g + 0.8], ['footL', g + 0.5], ['footR', g + 0.5]], low = o.low;
        function tum(name, f, c, extra) { R.add(low, name, f, c, Object.assign({ reach: 0.9, avoid: wings }, o.tumBox, extra)); }
        function che(name, f, c, extra) { R.add('chest', name, f, c, Object.assign({ reach: 0.9, avoid: wings.slice(0, 2) }, o.chBox, extra)); }
        var hide = function (x, y) { return o.waist ? -1 : L.waist - y; }; // without a waist joint one body carries both halves
        if (outfit === 1) {
          che('top', both(skin('chest', T), hide), col('outfit'));
          tum('bottoms', both(skin(low, T), function (x, y) { return 13 - y; }), col('outfit'));
          che('topTrim', both(skin('chest', T + 0.3), hide, function (x, y) { return Math.min(Math.abs(y - 33.4) - 1.7, Math.abs(y - 40.4) - 1.7); }), col('outfit', 1));
          tum('bottomsTrim', any([both(skin(low, T + 0.3), band(20.6, 1.7)), both(skin(low, T + 0.9), band(12.6, 1.5))]), col('outfit', 1));
        } else if (outfit === 2) {
          tum('bottoms', both(skin(low, T), function (x, y) { return y - 23; }), col('outfit'));
          var ck = L.cr[0] / 21.5;
          che('top', both(skin('chest', T + 0.2), hide, any([slab(box2(8.4 * ck, 6, 1.4), 40), function (x, y) { return Math.max(Math.abs(Math.abs(x) - 7.4 * ck) - 1.6, 34 - y); }]), function (x, y, z) { return 6 - z; }), col('outfit'), { reach: 0.9 });
          var bt = [-1, 1].map(function (s) { return R.onFront('chest', slab(disc2(1.9), 1.7, 0.7), s * 6.6 * ck, 36.6, 0, 1, 0.4); });
          che('topTrim', any(bt), col('outfit', 1), { cell: o.fine });
          tum('bottomsTrim', any([R.onFront(low, slab(function (x, y) { return Math.abs(box2(5.4, 4.2, 1.6)(x, y)) - 0.6; }, 1.3, 0.4), 0, 15, 0, 1, 0.3), both(skin(low, T + 0.4), band(21.6, 1))]), col('outfit', 1), { cell: o.fine });
        } else if (outfit === 3) {
          var frill = function (y0, out, n, th, ph) { // a wavy ring, thickest at the waistband
            return function (x, y, z) {
              var w = Math.cos(Math.atan2(x, z - L.tc[2]) * n + ph), u = x / L.tr[0], q = (z - L.tc[2]) / L.tr[2], r = Math.sqrt(u * u + q * q), t = clamp((r - 0.8) * 3, 0, 1);
              var e = (r - 1) * L.tr[2] - out - w * 0.7, h = Math.abs(y - y0 + (r - 0.8) * 7 - w * 1.1 * t) - th;
              return Math.max(smax(e, h, 1.2) * 0.75, Math.abs(y - y0) - 9);
            };
          };
          tum('bottoms', any([frill(21, 5, 9, 1.4, 0), frill(16, 6.2, 9, 1.4, 3)]), col('outfit'), { reach: 0.8, cell: o.fine + 0.1, under: 0.1 });
          tum('bottomsTrim', both(skin(low, 1.4), band(21.6, 1.6)), col('outfit', 1));
          che('top', both(skin('chest', T), hide, function (x, y) { return y - 37 - 0.012 * x * x; }), col('outfit', 1));
        } else if (outfit === 4) {
          tum('bottoms', both(skin(low, T + 0.2), function (x, y, z) { var t = Math.abs((Math.atan2(x, z - L.tc[2]) / TAU * 13 + 13) % 1 - 0.5) * 2; return (y - 16.5 - t * 5) * 0.7; }), col('outfit'));
          tum('bottomsTrim', any([[-12, 9, 1.8], [-5, 14, 1.4], [3, 7, 1.9], [11, 13, 1.7], [15, 7, 1.3], [-16, 15, 1.3]].map(function (q) { return R.onFront(low, slab(disc2(q[2]), 1.5, 0.6), q[0], q[1], 0); })), col('outfit', 1), { cell: o.fine });
        } else if (outfit === 5) {
          che('top', both(skin('chest', T), hide), col('outfit'));
          tum('bottoms', both(skin(low, T), function (x, y) { return 11 - y; }, function (x, y) { return o.waist ? -1 : y - L.waist - 1; }), col('outfit'));
          tum('bottomsTrim', R.onFront(low, slab(heart2(6.4), 1.8, 0.8), 0, 18.6, 0, 1, 0.5), col('outfit', 1), { cell: o.fine });
        } else if (outfit === 6) {
          var shirt = function (x, y) { return 1.5 + (y - 14) * 0.24 - Math.abs(x); };
          che('topTrim', both(skin('chest', T), hide), col('outfit', 1), { under: 0.1 });
          tum('bottomsTrim', both(skin(low, T), function (x, y) { return 9 - y; }), col('outfit', 1), { under: 0.1 });
          che('top', both(skin('chest', T + 0.6), hide, shirt), col('outfit'));
          tum('bottoms', any([both(skin(low, T + 0.6), any([shirt, function (x, y) { return y - 14; }]), function (x, y) { return 3 - y; })].concat([R.onFront(low, ball([0, 0, 0], 1.3), 0, 20.6, 0, 1, 0.8)])), col('outfit'));
        }
        // ---- neck ----
        if (neck) {
          key('neck', 'outfit', 'wingSize'); R.key += hold ? 1 : 0;
          var ny = 40.2, zc = L.cc[2], nb = Object.assign({ reach: 0.9, avoid: wings.slice(0, 2) }, o.chBox, { cell: o.fine + 0.1 }), ex2 = outfit ? 0.5 : 0, spots = [], c1 = col('neck'), c2 = col('neck', 1);
          var wrap = function (y0, h, t) { var s = skin('chest', 0); return function (x, y, z) { var q = (y - y0) / h, d = s(x, y0 + (y - y0) * 0.3, z); return Math.max(d - t * Math.sqrt(Math.max(0, 1 - q * q)), Math.abs(y - y0) - h); }; };
          if (neck === 1) {
            R.add('chest', 'neck', any([wrap(ny, 3.6, 3), R.onFront('chest', any([slab(box2(3.3, 5.6, 1), 1.7, 0.9)]), 7.4, 35.4, -12, 1, 1), R.onFront('chest', ell([0, 0, 0], [4, 3.6, 3.4]), 6.4, 39.4, 0, 1, 1)], 0.6), c1, nb);
            R.add('chest', 'neckTrim', any([R.onFront('chest', slab(box2(3.6, 0.8, 0.4), 2.3, 0.5), 7.1, 36, -12, 1, 1), R.onFront('chest', slab(box2(3.6, 0.8, 0.4), 2.3, 0.5), 7.7, 32.8, -12, 1, 1)].concat([-0.9, -0.45, 1.05, 1.5, -1.35].map(function (t) {
              return both(wrap(ny, 3.6, 3.5), function (x, y, z) { return (Math.abs(Math.atan2(x, z - zc) - t) - 0.075) * 15; });
            }))), c2, nb);
          } else if (neck === 2) {
            var bow = poly2([[0, 1.2], [8.6, 4.6], [9.6, 3.6], [9.6, -3.6], [8.6, -4.6], [0, -1.2], [-8.6, -4.6], [-9.6, -3.6], [-9.6, 3.6], [-8.6, 4.6]]);
            R.add('chest', 'neck', R.onFront('chest', slab(bow, 2.6, 1.6), 0, 38.6, 0, 1, 1.4 + ex2), c1, nb);
            R.add('chest', 'neckTrim', R.onFront('chest', ell([0, 0, 0], [2.4, 2.8, 3.6]), 0, 38.6, 0, 1, 1.6 + ex2), c2, nb);
          } else if (neck === 3) {
            R.add('chest', 'neck', any([wrap(ny + 0.4, 2.4, 2.4), both(skin('chest', 1.7 + ex2), poly2([[-14, 41], [14, 41], [1, 30], [-1, 30]]), function (x, y, z) { return zc - z; })], 0.8), c1, nb);
            [[-6, 38.4], [0, 38.4], [6, 38.4], [-3, 35.2], [3, 35.2], [0, 32.4]].forEach(function (q) { spots.push(R.onFront('chest', slab(disc2(0.95), 1.2, 0.4), q[0], q[1], 0, 1, 1.5 + ex2)); });
            R.add('chest', 'neckTrim', any(spots), c2, nb);
          } else if (neck === 4 || neck === 6) {
            var n = neck === 4 ? 8 : 5, cs = [];
            for (i = -n; i <= n; i++) {
              a = i * (neck === 4 ? 0.19 : 0.31);
              var yy = ny - 3.4 * Math.max(0, Math.cos(a)), q = R.around('chest', yy, a, zc);
              if (neck === 4) (i === 0 ? cs : spots).push(ball(q.p, i === 0 ? 2.8 : 2.05));
              else { spots.push(R.onFront('chest', slab(flower2(5, 4, 1.4), 1.5, 0.8), q.p[0] * 0.97, yy, i * 20, 1, 0.9 + ex2)); cs.push(R.onFront('chest', ball([0, 0, 0], 1.5), q.p[0] * 0.97, yy, 0, 1, 2.4 + ex2)); }
            }
            R.add('chest', 'neck', any(spots), c1, nb); R.add('chest', 'neckTrim', any(cs), c2, nb);
          } else {
            R.add('chest', 'neck', wrap(ny - 0.4, 2, 2.4), c1, nb);
            R.add('chest', 'neckTrim', less(R.onFront('chest', ball([0, 0, 0], 3.7), 0, 36.2, 0, 1, 2), R.onFront('chest', any([box3(2.6, 0.45, 0.9, 0, -0.8, 3.6), ball([0, -0.8, 3.7], 0.95)]), 0, 36.2, 0, 1, 2)), c2, nb);
          }
        }
        function box3(a, b, c, x0, y0, z0) { return function (x, y, z) { return Math.max(Math.abs(x - x0) - a, Math.abs(y - y0) - b, Math.abs(z - z0) - c); }; }
        // ---- something to hold, in the right-hand wing of the picture ----
        if (hold) {
          key('hold', 'holdSize', 'wingSize');
          var tp = L.tip[1], hx = tp[0] + 0.6, hy = tp[1], S = p.holdSize / 100, hm, ht, stick = '#fffaf0', hz = 5, up;
          var rod = function (y0, y1, r) { var f = cap([hx, y0, 3], [hx, y1, 3], r); return function (x, y, z) { return f(x, y, Math.max(z, 3)); }; }; // flat on the bed
          var hbx = { box: [[hx - 17 * S, hy - 24, 0], [hx + 17 * S, hy + 24 + 26 * S, 28]], cell: o.fine + 0.1, reach: 0.35, avoid: [['head', g + 1.6], [low, g + 1.2], ['chest', g + 1.2]] };
          if (hold === 1) {
            up = hy + 14 + 5 * S; stick = '#4fb86a';
            hm = put(slab(flower2(6, 8.4, 3), 2.6, 1.4), [hx, up, hz], 0, S); ht = put(ell([0, 0, 2], [3.3, 3.3, 2.6]), [hx, up, hz], 0, S);
            R.add('wingR', 'holdStick', any([rod(hy - 13, up, 1.5), put(ell([0, 0, 0], [5, 2.1, 2.4]), [hx + 4, hy - 6, 3], 35)], 0.6), stick, hbx);
          } else if (hold === 2) {
            up = hy + 13 + 6 * S;
            hm = put(ell([0, 0, 0], [8.4, 8.4, 4.4]), [hx, up, hz], 0, S);
            ht = put(function (x, y, z) { var r = Math.hypot(x, y), t = Math.atan2(y, x), w = ((r - t / TAU * 4.2) / 4.2 % 1 + 1) % 1; return Math.max((Math.abs(w - 0.5) - 0.2) * 4.2, ell([0, 0, 0], [8.8, 8.8, 5])(x, y, z), 2 - z); }, [hx, up, hz], 0, S);
            R.add('wingR', 'holdStick', rod(hy - 13, up, 1.5), stick, hbx);
          } else if (hold === 3) {
            up = hy + 16 + 11 * S;
            hm = put(any([ell([0, 0, 0], [10, 12, 9]), ell([0, -12.4, 0], [2.6, 1.8, 2.6])], 0.8), [hx, up, hz + 2], 0, S);
            ht = put(ell([-3.8, 5, 6.6], [1.9, 3, 1.4]), [hx, up, hz + 2], 25, S);
            R.add('wingR', 'holdStick', rod(hy - 11, up, 1.3), stick, hbx);
          } else if (hold === 4) {
            up = hy + 13 + 6 * S;
            hm = put(slab(star2(5, 10, 5.2), 3, 1.4), [hx, up, hz], 0, S); ht = any([rod(hy - 13, up - 4 * S, 1.6), put(ball([0, 0, 2.6], 2.2), [hx, up, hz], 0, S)]);
          } else if (hold === 5) {
            up = hy + 2;
            hm = put(any([ball([0, 13, 1], 6.6), ball([0, 20.4, 1], 5)], 0.8), [hx, up, hz], 0, S);
            ht = put(turned(function (y) { return 1.4 + y * 0.42; }, 11.4, 0.8), [hx, up, hz], 0, S);
            var cone = ht, wx = function (x, y) { var a = ((x + y) / 3.2 % 1 + 1) % 1, b = ((x - y) / 3.2 % 1 + 1) % 1; return 0.35 * (Math.min(Math.abs(a - 0.5), Math.abs(b - 0.5)) < 0.12 ? 1 : 0); };
            ht = function (x, y, z) { return cone(x, y, z) + wx(x, y); };
          } else {
            up = hy + 6 + 4 * S;
            var egg = function (x, y, z) { return ell([0, 0, 0], [7.4 - y * 0.12, 9.4, 7])(x, y, z); };
            hm = put(egg, [hx, up, hz], 0, S);
            ht = put(both(grow(egg, 0.6), function (x, y) { var w = Math.abs(((x / 4.4) % 1 + 1) % 1 - 0.5) * 3; return Math.min(Math.abs(y + 0.4 - w) - 1, Math.abs(y - 5.2) - 0.8, Math.abs(y + 5.4) - 0.8) * 0.7; }), [hx, up, hz], 0, S);
          }
          R.add('wingR', 'hold', hm, col('hold'), hbx);
          R.add('wingR', 'holdTrim', ht, col('hold', 1), hbx);
        }
      }
