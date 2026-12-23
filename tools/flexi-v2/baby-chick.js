      // -----------------------------------------------------------------------
      // Baby Chick: a plump chick with a click-on head, a three-piece wiggly body, hinged wings and click-in legs, and a wardrobe
      // -----------------------------------------------------------------------
      var COLORS = [
        ['Chick Yellow', '#ffd84d'], ['Butter', '#fff0a8'], ['Cream', '#fffaf0'], ['Peach', '#ffb38a'], ['Tangerine', '#ff9232'], ['Cherry', '#ec3b4f'],
        ['Bubblegum', '#ff8fc0'], ['Blush', '#ffc2d6'], ['Lilac', '#c4a3f5'], ['Grape', '#8a5be0'], ['Sky', '#7fcbff'], ['Blueberry', '#3f6fe0'],
        ['Mint', '#8fe6c0'], ['Leaf', '#4fb86a'], ['Cocoa', '#8f5f43'], ['Gold', '#f4bd2c'], ['Silver', '#c3cad6'], ['Liquorice', '#2d2a3a'], ['Carrot', '#f0701e']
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

      // Proportions for the current sliders, in mm at 100% size (the whole chick is scaled at the end). Feet stand on y = 0.
      var BED = 12.5, CHIN = 45; // the heights the body and the head stand on when printed
      function layout(p) {
        var g = p.gap / (p.size / 100), hk = p.headSize / 100, ck = p.chub / 100, L = { g: g, hk: hk, ck: ck };
        L.hz = 7;                                                                     // middle of the head, front to back
        L.hr = [19.5 * hk, 17.5 * hk, 16.5 * hk]; L.hc = [0, CHIN + 19.5 * hk, L.hz]; // the crown, where hats sit
        L.top = L.hc[1] + L.hr[1]; L.cc = [0, 27.6, 4];
        L.seam = [-5, -19];                                                           // gaps between chest, middle and rump
        L.jWaist = hitch(L.seam[0], 4.8, g, BED); L.jTail = hitch(L.seam[1], 4.1, g, BED);
        L.jNeck = snap([0, CHIN + 6.6, L.hz], 5, 3, 11.5, 0.52);
        L.fx = 7.8 * Math.sqrt(ck); L.fz = 1;
        L.jFoot = [-1, 1].map(function (s) { return snap([s * L.fx, BED + 7.5, L.fz], 3.8, 2.4, 8.5, 0.24); });
        L.pin = [16.2 * ck, 34, 8];                                                   // the wing pins run front to back here
        return L;
      }

      var EYES = ['Sparkly', 'Happy', 'Sleepy', 'Wink'], TUFTS = ['None', 'Comb', 'Curl', 'Three tufts', 'Mohawk'];

      // Builds the standing chick. draft: a coarse one for the wardrobe pictures and for while a slider is held.
      function buildChick(p, draft) {
        var L = layout(p), g = L.g, R = new Rig(draft ? 1.5 : 0.8), fine = draft ? 1.1 : 0.6, i, hk = L.hk, ck = L.ck;
        var fur = COLORS[p.fur][1], beakC = COLORS[p.beakColor][1], feetC = COLORS[p.feetColor][1], waist = p.waist >= 1, fl = p.fluff / 100;
        function col(slot, trim) {
          var it = null;
          WARDROBE.forEach(function (w) { if (w.id === slot) it = w.items[Math.round(p[slot])]; });
          var c = p[slot + (trim ? 'Trim' : 'Color')];
          return COLORS[c >= 0 ? Math.round(c) : hue(it[trim ? 2 : 1])][1];
        }
        // The gap at a seam opens upward so the pieces can swing. Positive on the far side of it. side 1: the piece in front.
        function vee(z0, side) { return function (x, y, z) { var w = y - BED - 3.4; return (g / 2 + 0.045 * Math.sqrt(x * x + w * w) - side * (z - z0)) * 0.99; }; }
        function soft(f, cut, k) { return function (x, y, z) { return smax(f(x, y, z), cut(x, y, z) + 0.2, k); }; } // rounds the rim beside a gap
        var base = [p.size, p.gap, p.headSize, p.chub, p.cheeks, p.fluff, p.waist, draft ? 1 : 0].join(',');
        function key() { R.key = [base].concat(Array.prototype.slice.call(arguments).map(function (k) { return p[k]; })).join(','); }

        // ---- head: a narrow crown melting into wide cheeks, flat under the chin ----
        var chk = p.cheeks / 100, tuft = Math.round(p.tuft), ts = p.tuftSize / 100 * hk, hatOn = Math.round(p.hat), W = 25 * hk + 3;
        var hides = hatOn && [8, 9].indexOf(hatOn) < 0; // hats that cover the tuft
        var headF = any([ell([0, CHIN + 21 * hk, L.hz - 0.5], [18.8 * hk, 16 * hk, 16.8 * hk]), ell([0, CHIN + 10.8 * hk, L.hz], [(19.7 + 3.4 * chk) * hk, 16 * hk, (17.4 + chk) * hk])], 7);
        R.bone('head', CHIN, [[L.jNeck.cut, 0.3]]);
        var tl = [], ty = L.top - 2.5, tz = L.hz;
        if (tuft && !hides) {
          if (tuft === 1) tl = [path([[0, ty - 0.5, tz - 1, 3 * ts], [0, ty + 3.6 * ts, tz + 1, 3.9 * ts], [0, ty + 8.4 * ts, tz + 4.6, 2.4 * ts]]), path([[0, ty - 1, tz + 4, 2.4 * ts], [0, ty + 1.6 * ts, tz + 4 + 3.4 * ts, 2.8 * ts], [0, ty + 3.6 * ts, tz + 4 + 6.4 * ts, 2 * ts]])];
          else if (tuft === 2) tl = [path([[0, ty, tz, 3 * ts], [1.5 * ts, ty + 6 * ts, tz, 2.8 * ts], [6 * ts, ty + 9.5 * ts, tz, 2.3 * ts], [9 * ts, ty + 8.5 * ts, tz, 1.8 * ts]])];
          else if (tuft === 3) tl = [-1, 0, 1].map(function (s) { return path([[s * 2.4, ty, tz, 2.8 * ts], [s * 5 * ts, ty + (7 - Math.abs(s) * 1.5) * ts, tz, 2.5 * ts], [s * 8 * ts, ty + (11 - Math.abs(s) * 3) * ts, tz, 1.3 * ts]]); });
          else for (i = -2; i <= 2; i++) tl.push(path([[0, L.top - 4 - Math.abs(i) * 1.4, tz + i * 4.6, 3 * ts], [0, L.top + (7 - Math.abs(i) * 1.6) * ts, tz + i * 5.6, 1.5 * ts]]));
          if (tuft > 1) headF = any([headF, any(tl, 1.5)], 2);
        }
        key(tuft > 1 ? 'tuft' : 'size', 'tuftSize'); R.key += hides;
        R.add('head', 'head', headF, fur, { box: [[-W, CHIN, L.hz - 19 * hk - 2], [W, L.top + 14 * ts, L.hz + 19 * hk + 2]] });
        if (tuft === 1 && !hides) { key('tuftSize'); R.add('head', 'comb', any(tl, 0.5), beakC, { box: [[-7, ty - 8, tz - 14], [7, ty + 14 * ts, tz + 18]], cell: fine }); }

        // ---- body: one long egg, cut into chest, middle and rump ----
        var pin = L.pin, bw = 21 * ck + 3;
        var egg = any([ell([0, 28.2, 4], [19.8 * ck, 18.6, 20.5]), ell([0, 27, -15], [18 * ck, 17.8, 20.5])], 6);
        var bib = function (x, y, z) { // the breast feathers: a slightly raised layer with a scalloped hem
          var d = egg(x, y, z);
          if (fl < 0.02 || z < 4 || d > 4 || d < -4) return d;
          var hem = 28 - 3.6 * Math.sqrt(Math.abs(Math.cos(x * 0.58))) + 0.012 * x * x, side = clamp((13.5 - Math.abs(x)) / 4, 0, 1);
          return d - 2.2 * fl * side * clamp((y - hem) * 1.2, 0, 1) * clamp((39 - y) / 8, 0, 1);
        };
        var notch = pin[0] - 4.2 - g, nw = 2.7 + g;
        function pocket(s) { // room for the wing's loop around its pin (positive inside)
          return function (x, y, z) { return -Math.max(notch - s * x, Math.abs(z - pin[2]) - nw, Math.abs(y - pin[1] + 0.6) - 5 - g); };
        }
        var legCuts = L.jFoot.map(function (j) { return [j.cut, 0.3]; }), pockets = [-1, 1].map(function (s) { return [pocket(s), 0.3]; });
        R.bone('chest', BED, (waist ? [[vee(L.seam[0], 1), -0.2]] : []).concat(legCuts, pockets));
        var pegs = [L.jNeck.post(CHIN - 7, 3.7)].concat([-1, 1].map(function (s) { return cap([s * pin[0], pin[1], pin[2] - nw], [s * pin[0], pin[1], pin[2] + nw], 1.75); }));
        if (waist) pegs.push(L.jWaist.peg(9));
        var neckTop = function (x, y) { return y - CHIN + 1; }, room = function (x, y, z) { return -Math.max(41 - y, Math.hypot(x, z - L.hz) - 5.2); }; // a well around the post, so its two halves can bend
        R.bones.chest.cuts.push([neckTop, 0.1], [room, 0.3]);
        function tail(f) { // three fat tail feathers
          return any([f, cap([0, 31, -26], [0, 46.5, -38.5], 5.6, 4), cap([-3, 30, -26], [-9, 41, -37], 5, 3.6), cap([3, 30, -26], [9, 41, -37], 5, 3.6)], 1.2);
        }
        var low = waist ? 'tummy' : 'chest', rump = waist ? 'tail' : 'chest', bodyBox = function (z0, z1) { return [[-bw, BED, z0], [bw, 53, z1]]; };
        key();
        R.add('chest', 'chest', waist ? soft(bib, vee(L.seam[0], 1), 2.5) : tail(bib), fur, { box: [[-bw, BED, waist ? L.seam[0] - 13 : -46], [bw, CHIN + 13, 29]], add: any(pegs) });
        if (waist) {
          R.bone('tummy', BED, [[vee(L.seam[0], -1), -0.2], [vee(L.seam[1], 1), -0.2], [L.jWaist.cut, 0.3], [neckTop, 0.1]]);
          R.bone('tail', BED, [[vee(L.seam[1], -1), -0.2], [L.jTail.cut, 0.3]]);
          R.add('tummy', 'tummy', soft(soft(egg, vee(L.seam[0], -1), 2.5), vee(L.seam[1], 1), 2.5), fur, { box: bodyBox(L.seam[1] - 12, L.seam[0] + 1), add: L.jTail.peg(6) });
          R.add('tail', 'tail', tail(soft(egg, vee(L.seam[1], -1), 2.5)), fur, { box: bodyBox(-46, L.seam[1] + 1) });
        }
        // ---- wings: each hangs by a loop on its pin and swings out ----
        var wk = p.wingSize / 100, fk = p.footSize / 100, tux = Math.round(p.outfit) === 6 ? 1 : 0, shoes = Math.round(p.shoes);
        L.wingX = pin[0] + 7.8 * ck + tux * 0.6;
        [-1, 1].forEach(function (s, k) {
          var id = s < 0 ? 'wingL' : 'wingR', X = L.wingX, wy = BED + 11.6 * wk;
          function near(x, y, z) { return g + 0.12 + (1.2 + tux * 0.7) * clamp((Math.max(Math.hypot(s * x - pin[0], y - pin[1]) - 5, Math.abs(z - pin[2]) - nw)) / 2, 0, 1); } // close around the pin, looser elsewhere
          // drawn flat, u along the body and v up: three long feathers, the lowest resting on the bed, under a scalloped cover
          var quill = any([rod2([0, wy - 3], [-16.5 * wk, BED + 4], 6.4 * wk, 4.4 * wk), rod2([0, wy + 2], [-14.5 * wk, BED + 12 * wk], 6 * wk, 4 * wk)], 0.5);
          var cover = any([ell2([3.4, wy], [11 * wk, 12 * wk]), ell2([-5 * wk, wy - 6 * wk], [5 * wk, 3.4 * wk]), ell2([-6.6 * wk, wy - 0.4 * wk], [5 * wk, 3.4 * wk]), ell2([-4.4 * wk, wy + 5.4 * wk], [5 * wk, 3.4 * wk])], 0.5);
          var thin = any([put(pillow(quill, 1.4, 1.6), [X, 0, 0], 0, 1, 0, -90), put(pillow(cover, 2.2, 2.4), [X, 0, 0], 0, 1, 0, -90)]);
          var arm = any([cap([pin[0], pin[1], pin[2]], [pin[0] + 1, pin[1], pin[2]], 4.2), cap([pin[0] + 1, pin[1], pin[2]], [X, wy + 6 * wk, 5.5], 4.2, 3.8)], 0.5);
          var wing = any([thin, arm], 2.5), f = function (x, y, z) { return wing(s * x, y, z); };
          key('wingSize'); R.key += tux;
          R.bone(id, BED, [[function (x, y, z) { return s * x < pin[0] + 3.2 ? Math.abs(z - pin[2]) - 2.7 - Math.max(0, s * x - pin[0] - 1.6) * 2 : -9; }, 0.3]]);
          R.add(id, id, f, fur, { box: [[Math.min(s * (pin[0] - 6), s * (X + 7)), BED, -21 * wk], [Math.max(s * (pin[0] - 6), s * (X + 7)), 41, 17 * wk]], reach: 0.8, cell: draft ? 1.3 : 0.7, avoid: [['chest', near], ['tummy', g + 1.3 + tux * 0.7], ['tail', g + 1.3], ['head', g + 1]] });
        });
        // ---- feet: three plump toes, or a shoe, on a leg that clicks into the chest ----
        [-1, 1].forEach(function (s, k) {
          var fid = s < 0 ? 'footL' : 'footR', X = s * L.fx, Z = L.fz, jf = L.jFoot[k], fb = [[X - 16, 0, Z - 11], [X + 16, BED + 13, Z + 21]];
          function toe(a, len, r) { a = (a + s * 20) * TAU / 360; return cap([X, 3, Z], [X + len * Math.sin(a) * fk, 2.7, Z + len * Math.cos(a) * fk], 2.8 * fk, r * fk); }
          key('footSize', 'shoes');
          R.bone(fid, 0, [[function (x) { return 0.5 + g / 2 - s * x; }, 0]]);
          var leg = jf.post(2, 3.5);
          if (!shoes) R.add(fid, fid, any([toe(0, 11.5, 3), toe(-40, 9.5, 2.8), toe(40, 9.5, 2.8), ell([X, 2.6, Z - 0.6], [4 * fk, 3.6, 4 * fk])], 1.2), feetC, { box: fb, cell: fine + 0.05, add: leg });
          else {
            var c1 = col('shoes'), c2 = col('shoes', 1), sn = fid === 'footL' ? 'shoesL' : 'shoesR', main, trim, X0 = X;
            var set = function (f) { return function (x, y, z) { return f(x, y - 11.6, z + 5 - Z); }; }; // shoes are drawn with the opening at y = 0
            if (shoes === 1) {
              main = any([ell([X, -5.4, 7], [7.6, 6.8, 9]), both(ell([X, -2, 5], [6.8, 9, 7]), function (x, y) { return y + 0.6; })], 2);
              trim = any([both(ell([X, -5.8, 7], [8.4, 8, 9.8]), function (x, y) { return y + 9.4; }), both(ell([X, -2, 5], [7.8, 10, 8]), function (x, y) { return Math.abs(y + 1.7) - 1.1; })]);
            } else if (shoes === 2) {
              main = both(ell([X, -6, 7], [7.4, 6.4, 9.4]), function (x, y) { return y + 1; });
              trim = any([both(ell([X, -6, 7], [8.3, 7.6, 10.2]), function (x, y) { return y + 9; }), R0(main, X, 10), R0(main, X, 12.4), R0(main, X, 7.6)]);
            } else {
              main = any([ell([X, -6.6, 7], [7.8, 5.4, 9.4]), path([[X - 3, -5, 11, 2.4], [X - 4.6, 0.6, 9, 1.9]]), path([[X + 3, -5, 11, 2.4], [X + 4.6, 0.6, 9, 1.9]])], 1);
              trim = any([ball([X, -7, 16], 1.5), ball([X - 3.2, -5.4, 14.8], 0.9), ball([X + 3.2, -5.4, 14.8], 0.9)]);
            }
            R.add(fid, sn, set(main), c1, { box: fb, add: leg, cell: fine });
            R.add(fid, sn + 'Trim', set(trim), c2, { box: fb, cell: fine });
          }
        });
        function R0(main, X, z0) { return both(grow(main, 0.7), function (x, y, z) { return Math.max(Math.abs(z - z0) - 0.7, Math.abs(x - X) - 3.4, -5 - y); }); } // laces
        // ---- face: round wide-set eyes with one glint each, and a broad soft bill ----
        var ex = 10.4 * hk * p.eyeGap / 100, ey = CHIN + 17.4 * hk, es = p.eyeSize / 100 * hk, st = Math.round(p.eyes);
        var fo = function (y0, y1, x) { return { box: [[-(x || W), y0, 2], [x || W, y1, 42]], cell: draft ? 0.8 : 0.45, reach: 1.4 }; };
        var ink = [], shine = [];
        L.eye = [ex, ey];
        [-1, 1].forEach(function (s) {
          var open = st === 0 || (st === 3 && s < 0);
          if (open) {
            ink.push(R.onFront('head', ell([0, 0, 0], [4.2 * es, 4.8 * es, 1.5]), s * ex, ey, 0));
            shine.push(R.onFront('head', ell([0.5 * es, 1.7 * es, 1.2], [1.5 * es, 1.6 * es, 0.8]), s * ex, ey, 0));
          } else {
            var dn = st === 2 ? -1 : 1, arc = [];
            for (var a = 0; a <= 8; a++) { var t = (a / 8 - 0.5) * 2.3; arc.push([4.3 * es * Math.sin(t), dn * (3.7 * es * Math.cos(t) - 2 * es), 0.1, 1]); }
            if (st === 2) arc.push([4.3 * es * Math.sin(1.15) + 1.3, -0.4 * es, 0.1, 0.8]);
            ink.push(R.onFront('head', path(arc), s * ex, ey, 0));
          }
        });
        key('eyes', 'eyeSize', 'eyeGap', 'tuft');
        var eyeBox = fo(ey - 9 * es, ey + 9 * es, ex + 8 * es);
        R.add('head', 'eyes', any(ink), '#24222c', eyeBox);
        if (shine.length) R.add('head', 'shine', any(shine), '#ffffff', eyeBox);
        key('beak', 'beakSize', 'tuft');
        var by = CHIN + 10.6 * hk, bs = p.beakSize / 100 * hk, chirp = Math.round(p.beak), gape = chirp ? 2.2 : 0;
        var bill = ell([0, 0, 0], [7.6, 4.3, 6.2]), upper = function (x, y, z) { return bill(x, y - 1.6 + 0.066 * x * x * (1 - 0.0055 * x * x), z) * 0.8; }; // peaked in the middle, sweeping down to the corners
        var snout = less(upper, any([ball([-2, 3.2, 5.2], 0.6), ball([2, 3.2, 5.2], 0.6)])), jaw = ell([0, -2.3 - gape, -0.8], [5.4, 2.7, 4.6]);
        if (chirp) R.add('head', 'mouth', R.onFront('head', ell([0, -2.4, 0], [4.8, 2.6, 3.6]), 0, by, 0, bs), '#d94f6b', fo(by - 10 * bs, by + 7 * bs, 11 * bs));
        R.add('head', 'beak', R.onFront('head', any([snout, jaw]), 0, by, 0, bs), beakC, fo(by - 10 * bs, by + 7 * bs, 11 * bs));
        if (p.blush >= 1) R.add('head', 'blush', any([-1, 1].map(function (s) { return R.onFront('head', ell([0, 0, 0], [3.3 * hk, 2.2 * hk, 0.75]), s * 15 * hk, CHIN + 10.5 * hk, 0); })), '#ff9fb4', fo(CHIN + 4 * hk, CHIN + 16 * hk));
        key();
        // ---- belly patch ----
        function skin(b, t) { var at = R.bones[b].at; return function (x, y, z) { return at(x, y, z) - t; }; }
        var over = function (z0, z1) { return { box: [[-bw - 8, BED, z0], [bw + 8, 54, z1]], cell: draft ? 1.3 : 0.75 }; };
        var boxes = { chest: over(waist ? L.seam[0] - 1 : -46, 36), tummy: over(L.seam[1] - 1, L.seam[0] + 1), tail: over(-48, L.seam[1] + 1) };
        if (p.belly >= 1) R.add('chest', 'belly', both(skin('chest', 0.55), ell([0, 20, 24], [11.5 * ck, 10, 16])), '#fff6d8', boxes.chest);
        dressChick(p, R, L, { col: col, skin: skin, fine: fine, low: low, rump: rump, waist: waist, boxes: boxes, draft: draft, key: key });
        return { rig: R, L: L };
      }

      function dressChick(p, R, L, o) {
        var key = o.key, g = L.g, hat = Math.round(p.hat), specs = Math.round(p.eyewear), neck = Math.round(p.neck), outfit = Math.round(p.outfit), hold = Math.round(p.hold), i, a, col = o.col, skin = o.skin;
        function band(y0, h) { return function (x, y) { return Math.abs(y - y0) - h; }; }
        function ring(n, y, r0, f) { var l = []; for (var q = 0; q < n; q++) l.push(f(q / n * TAU, q)); return l; }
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
            var hb = { box: [[at[0] - 34 * k, CHIN, at[2] - big * k - 4], [at[0] + 34 * k, at[1] + 36 * k, at[2] + big * k + 4]], cell: o.fine + (o.draft ? 0.2 : 0.1), reach: reach };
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
            var tm = R.front('head', s * L.hr[0] * 0.98, ey + 1).p, e0 = R.front('head', s * (ex + 6.6 * gs), ey + 1);
            fr.push(cap([s * (ex + 6.6 * gs), ey + 1, e0.p[2] + 0.8], [tm[0], tm[1], tm[2]], 1.1));
          });
          var b0 = R.front('head', 0, ey + 1.5).p[2] + 0.7;
          fr.push(path([[-2, ey + 1, b0, 1.1], [0, ey + 1.8, b0 + 0.3, 1.1], [2, ey + 1, b0, 1.1]]));
          var sb = { box: [[-L.hr[0] - 7, ey - 14, -2], [L.hr[0] + 7, ey + 14, 44]], cell: o.draft ? 0.9 : 0.5, reach: 0.9 };
          if (ln.length) R.add('head', 'glassesLens', any(ln), col('eyewear', 1), sb);
          R.add('head', 'glasses', any(fr), col('eyewear'), sb);
        }
        // ---- outfits: a layer just outside the skin of each body piece ----
        key('outfit', 'wingSize'); R.key += hold ? 1 : 0;
        var T = 0.7, wings = [['wingL', g + 0.8], ['wingR', g + 0.8]], names = { chest: 'top', tummy: 'middle', tail: 'bottoms' }, hem = 15.5, ck = L.ck;
        function wearOn(b, trim, f, c, extra) { R.add(b, names[b] + (trim ? 'Trim' : ''), f, c, Object.assign({ reach: 0.9, avoid: wings }, o.boxes[b], extra)); }
        function worn(b, t, cloth) { var at = skin(b, t); return function (x, y, z) { var c = cloth(x, y, z); return c > 5 ? c : smax(at(x, y, z), c, 1.4); }; }
        // The same cloth on every body piece. cloth(x, y, z) is negative where there is cloth.
        function sheet(t, cloth, trim, extra) { (o.waist ? ['chest', 'tummy', 'tail'] : ['chest']).forEach(function (b) { wearOn(b, trim, worn(b, t, cloth), col('outfit', trim), extra); }); }
        if (outfit === 1) { // stripes run round the body like hoops
          sheet(T, function (x, y, z) { return Math.max(hem - y, y - 42.5, -27 - z); });
          sheet(T + 0.35, function (x, y, z) { return Math.max(hem - y, y - 42.5, Math.min(Math.abs(y - 21) - 1.5, Math.abs(y - 28.5) - 1.5, Math.abs(y - 36) - 1.5)); }, 1);
        } else if (outfit === 2) {
          var bib = slab(box2(8.6 * ck, 7, 1.6), 40), strap = function (x, y, z) { return Math.max(Math.abs(Math.abs(x) - 7 * ck) - 1.6, 30 - y); };
          sheet(T, function (x, y, z) { return Math.min(Math.max(y - 24.5, -30 - z), Math.max(Math.min(bib(x, y - 28, z), strap(x, y, z)), 4 - z), Math.max(strap(x, y, z), z - 6, -30 - z)); });
          var brass = [-1, 1].map(function (s) { return R.onFront('chest', slab(disc2(1.9), 1.7, 0.7), s * 7 * ck, 32.6, 0, 1, 0.4); });
          brass.push(R.onFront('chest', slab(function (x, y) { return Math.abs(box2(5, 3.8, 1.6)(x, y)) - 0.6; }, 1.3, 0.4), 0, 25, 0, 1, 0.3));
          wearOn('chest', 1, any(brass), col('outfit', 1), { cell: o.fine });
        } else if (outfit === 3) {
          var frill = function (z0, out, n, th, ph) { // a wavy ruffle standing out around the rump
            return function (x, y, z) {
              var u = x / (18 * ck), q = (y - 27) / 17.8, r = Math.sqrt(u * u + q * q), w = Math.cos(Math.atan2(x, y - 27) * n + ph), t = clamp((r - 0.9) * 3, 0, 1);
              return Math.max(smax((r - 1) * 17.8 - out - w * 0.7, Math.abs(z - z0 + (r - 0.9) * 5 - w * 1.1 * t) - th, 1.2) * 0.75, (0.6 - r) * 12);
            };
          };
          wearOn(o.rump, 0, any([frill(-22.4, 5.4, 9, 1.4, 0), frill(-27, 4.4, 9, 1.4, 3)]), col('outfit'), { cell: o.fine + 0.1, under: 0.1 });
          if (o.waist) wearOn('tummy', 1, worn('tummy', T, function (x, y) { return hem - y; }), col('outfit', 1));
          wearOn('chest', 1, worn('chest', T, function (x, y, z) { return Math.max(hem - y, y - 34 - 0.02 * x * x, o.waist ? -9 : -19 - z); }), col('outfit', 1));
        } else if (outfit === 4) { // sitting in the lower half of its egg
          sheet(T + 0.2, function (x, y, z) { var t = Math.abs((Math.atan2(x, z + 6) / TAU * 17 + 17) % 1 - 0.5) * 2; return (y - 19 - t * 5) * 0.7; });
          wearOn('chest', 1, any([[-12, 18, 1.7], [-6, 21, 1.4], [1, 17.6, 1.9], [8, 21, 1.6], [13, 17.5, 1.4]].map(function (q) { return R.onFront('chest', slab(disc2(q[2]), 1.5, 0.6), q[0] * ck, q[1], 0, 1, 0.3); })), col('outfit', 1), { cell: o.fine });
        } else if (outfit === 5) {
          sheet(T, function (x, y, z) { return Math.max(hem + 1 - y, y - 42.5, -19.5 - z); });
          wearOn('chest', 1, R.onFront('chest', slab(heart2(6.4), 1.8, 0.8), 0, 27, 0, 1, 0.5), col('outfit', 1), { cell: o.fine });
        } else if (outfit === 6) { // a tailcoat over a white shirt front
          var shirt = function (x, y, z) { return z < 6 ? -9 : 1.5 + (y - 17) * 0.34 - Math.abs(x); };
          wearOn('chest', 1, worn('chest', T, function (x, y, z) { return Math.max(hem - 1 - y, 5 - z, y - 43); }), col('outfit', 1), { under: 0.1 });
          sheet(T + 0.6, function (x, y, z) { return Math.max(shirt(x, y, z), hem - y + Math.max(0, -z - 6) * 0.35, y - 43, -29 - z); });
        }
        // ---- neck ----
        if (neck) {
          key('neck', 'outfit', 'wingSize'); R.key += hold ? 1 : 0;
          var ny = 38.8, zc = L.cc[2], nb = Object.assign({ reach: 0.9, avoid: wings.concat([['head', g + 1]]) }, o.boxes.chest, { cell: o.fine + 0.1 }), ex2 = outfit ? 0.5 : 0, spots = [], c1 = col('neck'), c2 = col('neck', 1);
          var wrap = function (y0, h, t) { var s = skin('chest', 0); return function (x, y, z) { var q = (y - y0) / h, d = s(x, y0 + (y - y0) * 0.3, z); return Math.max(d - t * Math.sqrt(Math.max(0, 1 - q * q)), Math.abs(y - y0) - h); }; };
          if (neck === 1) {
            R.add('chest', 'neck', any([wrap(ny, 3.6, 3), R.onFront('chest', any([slab(box2(3.3, 5.6, 1), 1.7, 0.9)]), 7.4, 32.4, -12, 1, 1), R.onFront('chest', ell([0, 0, 0], [4, 3.6, 3.4]), 6.4, 37.6, 0, 1, 1)], 0.6), c1, nb);
            R.add('chest', 'neckTrim', any([R.onFront('chest', slab(box2(3.6, 0.8, 0.4), 2.3, 0.5), 7.1, 32.8, -12, 1, 1), R.onFront('chest', slab(box2(3.6, 0.8, 0.4), 2.3, 0.5), 7.8, 29.6, -12, 1, 1)].concat([-0.9, -0.45, 1.05, 1.5, -1.35].map(function (t) {
              return both(wrap(ny, 3.6, 3.5), function (x, y, z) { return (Math.abs(Math.atan2(x, z - zc) - t) - 0.075) * 15; });
            }))), c2, nb);
          } else if (neck === 2) {
            var bow = poly2([[0, 1.2], [8.6, 4.6], [9.6, 3.6], [9.6, -3.6], [8.6, -4.6], [0, -1.2], [-8.6, -4.6], [-9.6, -3.6], [-9.6, 3.6], [-8.6, 4.6]]);
            R.add('chest', 'neck', R.onFront('chest', slab(bow, 2.6, 1.6), 0, 36, 0, 1, 1.4 + ex2), c1, nb);
            R.add('chest', 'neckTrim', R.onFront('chest', ell([0, 0, 0], [2.4, 2.8, 3.6]), 0, 36, 0, 1, 1.6 + ex2), c2, nb);
          } else if (neck === 3) {
            R.add('chest', 'neck', any([wrap(ny + 0.4, 2.4, 2.4), both(skin('chest', 1.7 + ex2), poly2([[-14, 40], [14, 40], [1, 27], [-1, 27]]), function (x, y, z) { return zc - z; })], 0.8), c1, nb);
            [[-6, 36.4], [0, 36.4], [6, 36.4], [-3, 33], [3, 33], [0, 29.6]].forEach(function (q) { spots.push(R.onFront('chest', slab(disc2(0.95), 1.2, 0.4), q[0], q[1], 0, 1, 1.5 + ex2)); });
            R.add('chest', 'neckTrim', any(spots), c2, nb);
          } else if (neck === 4 || neck === 6) {
            var n = neck === 4 ? 8 : 4, cs = [];
            for (i = -n; i <= n; i++) {
              a = i * (neck === 4 ? 0.19 : 0.31);
              var yy = ny - 3.4 * Math.max(0, Math.cos(a)), q = R.around('chest', yy, a, zc);
              if (neck === 4) (i === 0 ? cs : spots).push(ball(q.p, i === 0 ? 2.8 : 2.05));
              else { spots.push(R.onFront('chest', slab(flower2(5, 4, 1.4), 1.5, 0.8), q.p[0] * 0.97, yy, i * 20, 1, 0.9 + ex2)); cs.push(R.onFront('chest', ball([0, 0, 0], 1.5), q.p[0] * 0.97, yy, 0, 1, 2.4 + ex2)); }
            }
            R.add('chest', 'neck', any(spots), c1, nb); R.add('chest', 'neckTrim', any(cs), c2, nb);
          } else {
            R.add('chest', 'neck', wrap(ny - 0.4, 2, 2.4), c1, nb);
            R.add('chest', 'neckTrim', less(R.onFront('chest', ball([0, 0, 0], 3.7), 0, 34.6, 0, 1, 2), R.onFront('chest', any([box3(2.6, 0.45, 0.9, 0, -0.8, 3.6), ball([0, -0.8, 3.7], 0.95)]), 0, 34.6, 0, 1, 2)), c2, nb);
          }
        }
        function box3(a, b, c, x0, y0, z0) { return function (x, y, z) { return Math.max(Math.abs(x - x0) - a, Math.abs(y - y0) - b, Math.abs(z - z0) - c); }; }
        // ---- something to hold, in the right-hand wing of the picture ----
        if (hold) {
          key('hold', 'holdSize', 'wingSize');
          // The stick stands on the bed against the outside of the wing and leans out past the head.
          var hx = L.wingX + 3.4, hy = BED + 11, S = p.holdSize / 100, hm, ht, stick = '#fffaf0', hz = 9, up;
          var rod = function (y0, y1, r) { return cap([hx, Math.max(y0, BED), hz], [hx, y1, hz], r); };
          var hbx = { box: [[hx - 19 * S, BED, hz - 15 * S], [hx + 14 + 20 * S, hy + 30 + 28 * S, hz + 15 * S]], cell: o.fine + 0.1, reach: 0.9, avoid: [['head', g + 1.8], ['chest', g + 1.2]] };
          var tip = function (f) { return function (x, y, z) { return f(x - (y - BED) * 0.16, y, z); }; };
          if (hold === 1) {
            up = hy + 14 + 5 * S; stick = '#4fb86a';
            hm = put(slab(flower2(6, 8.4, 3), 2.6, 1.4), [hx, up, hz], 0, S); ht = put(ell([0, 0, 2], [3.3, 3.3, 2.6]), [hx, up, hz], 0, S);
            R.add('wingR', 'holdStick', tip(any([rod(hy - 13, up, 1.9), put(ell([0, 0, 0], [5, 2.1, 2.4]), [hx + 4, hy - 3, hz], 40)], 0.6)), stick, hbx);
          } else if (hold === 2) {
            up = hy + 13 + 6 * S;
            hm = put(ell([0, 0, 0], [8.4, 8.4, 4.4]), [hx, up, hz], 0, S);
            ht = put(function (x, y, z) { var r = Math.hypot(x, y), t = Math.atan2(y, x), w = ((r - t / TAU * 4.2) / 4.2 % 1 + 1) % 1; return Math.max((Math.abs(w - 0.5) - 0.2) * 4.2, ell([0, 0, 0], [8.8, 8.8, 5])(x, y, z), 2 - z); }, [hx, up, hz], 0, S);
            R.add('wingR', 'holdStick', tip(rod(hy - 13, up, 1.9)), stick, hbx);
          } else if (hold === 3) {
            up = hy + 22 + 12 * S;
            hm = put(any([ell([0, 0, 0], [10, 12, 9]), ell([0, -12.4, 0], [2.6, 1.8, 2.6])], 0.8), [hx, up, hz + 2], 0, S);
            ht = put(ell([-3.8, 5, 6.6], [1.9, 3, 1.4]), [hx, up, hz + 2], 25, S);
            R.add('wingR', 'holdStick', tip(rod(hy - 13, up, 1.8)), stick, hbx);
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
          R.add('wingR', 'hold', tip(hm), col('hold'), hbx);
          R.add('wingR', 'holdTrim', tip(ht), col('hold', 1), hbx);
        }
      }
