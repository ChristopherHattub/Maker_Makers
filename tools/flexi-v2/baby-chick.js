      // -----------------------------------------------------------------------
      // Baby Chick: a plump chick with a click-on head, a three-piece wiggly body, hinged wings and click-in legs, and a wardrobe
      // -----------------------------------------------------------------------
      var WARDROBE = [
        RACK.hat,
        RACK.eyewear,
        RACK.neck,
        { id: 'outfit', label: 'Outfits', items: [
          ['Just fluff'], ['Striped sweater', 'Mint', 'Cream'], ['Overalls', 'Blueberry', 'Gold'], ['Tutu', 'Blush', 'Bubblegum'], ['Eggshell pants', 'Cream', 'Mint'],
          ['Heart tee', 'Cream', 'Cherry'], ['Tuxedo', 'Liquorice', 'Cream']] },
        RACK.hold,
        { id: 'shoes', label: 'Shoes', items: [
          ['Bare feet'], ['Rain boots', 'Sky', 'Butter'], ['Sneakers', 'Cherry', 'Cream'], ['Bunny slippers', 'Blush', 'Cream']] }
      ];

      // Proportions for the current sliders, in mm at 100% size (the whole chick is scaled at the end). Feet stand on y = 0.
      var BED = 12.5, CHIN = 45; // the heights the body and the head stand on when printed
      function layout(p) {
        var g = p.gap / (p.size / 100), hk = p.headSize / 100, ck = p.chub / 100, L = { g: g, hk: hk, ck: ck, chin: CHIN };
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

      var TUFTS = ['None', 'Comb', 'Curl', 'Three tufts', 'Mohawk'];

      // Builds the standing chick. draft: a coarse one for the wardrobe pictures and for while a slider is held.
      function buildChick(p, draft) {
        var L = layout(p), g = L.g, R = new Rig(draft ? 1.5 : 0.8), fine = draft ? 1.1 : 0.6, i, hk = L.hk, ck = L.ck;
        var fur = COLORS[p.fur][1], beakC = COLORS[p.beakColor][1], feetC = COLORS[p.feetColor][1], waist = p.waist >= 1, fl = p.fluff / 100;
        function col(slot, trim) { return itemColor(WARDROBE, p, slot, trim); }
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
        L.eye = [ex, ey];
        var eyes = eyeShapes(R, st, ex, ey, es);
        key('eyes', 'eyeSize', 'eyeGap', 'tuft');
        var eyeBox = fo(ey - 9 * es, ey + 9 * es, ex + 8 * es);
        R.add('head', 'eyes', any(eyes.ink), '#24222c', eyeBox);
        if (eyes.shine.length) R.add('head', 'shine', any(eyes.shine), '#ffffff', eyeBox);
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
        var key = o.key, g = L.g, outfit = Math.round(p.outfit), hold = Math.round(p.hold), col = o.col, skin = o.skin;
        wearHead(p, R, L, o);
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
        // ---- neck and wing ----
        key('neck', 'outfit', 'wingSize'); R.key += hold ? 1 : 0;
        wearNeck(p, R, { bone: 'chest', y: 38.8, z: L.cc[2], lift: outfit ? 0.5 : 0, box: Object.assign({ reach: 0.9, avoid: wings.concat([['head', g + 1]]) }, o.boxes.chest, { cell: o.fine + 0.1 }) }, o);
        key('hold', 'holdSize', 'wingSize');
        carry(p, R, { bone: 'wingR', bed: BED, x: L.wingX + 3.4, z: 9, lean: 0.16, avoid: [['head', g + 1.8], ['chest', g + 1.2]] }, o); // against the outside of the wing, leaning out past the head
      }
