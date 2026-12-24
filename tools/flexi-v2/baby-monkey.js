      // -----------------------------------------------------------------------
      // Flexi Monkey: a sitting baby monkey. Chest, waist and rump join with ball joints, the arms and legs turn on axles, the tail is a chain of
      // links, all printed in place in one go; the big round head clicks on afterwards. Built like the cat, with the monkey's face, ears and hands.
      // -----------------------------------------------------------------------
      var WARDROBE = [RACK.hat, RACK.eyewear, RACK.neck, RACK.saddle, Object.assign({}, RACK.paws, { label: 'Hands & feet' }), RACK.tailwear, { id: 'hold', label: 'Tail holds', items: [['Nothing']].concat(RACK.hold.items.slice(1), [['Banana', 'Butter', 'Cocoa']]) }];
      var BANANA = 7; // the monkey's own held item, drawn below; the shared carry() draws the others
      var EARS = ['Round', 'Big round', 'Small', 'Tall oval'], COATS = ['Plain', 'Stripes', 'Patches', 'Dark cap'], BELLIES = ['None', 'Round', 'Heart', 'Wide'], FACES = ['Heart', 'Round', 'Mask', 'None'];
      var MOUTHS = ['None', 'Smile', 'Open', 'Tongue out'], TAILS = ['Rounded', 'Pointed', 'Fluffy tuft', 'Pompom', 'Heart'], TUFTS = ['None', 'Tuft', 'Mohawk', 'Curl'];

      // Sizes for the current sliders, in mm at 100% size. Everything stands on y = 0.
      var CHIN = 40, HZ = 3.5, HIP = [11, -22], SHOULDER = [25.5, 3.5], LEAN = 0.2; // limb axles: y and z; LEAN: how far the seams lean back
      function layout(p) {
        var g = p.gap / (p.size / 100), hk = p.headSize / 100, ck = p.chub / 100, L = { g: g, hk: hk, ck: ck, chin: CHIN, links: [] }, i;
        L.hr = [20.4 * hk, 18.4 * hk, 18.2 * hk]; L.hc = [0, CHIN + 16 * hk, HZ - 1]; L.top = L.hc[1] + L.hr[1];
        L.seams = [-4, -14.5]; L.joints = L.seams.map(function (z) { return hitch(z, 4.2, g, 0); });
        L.jNeck = snap([0, CHIN + 6.6, HZ - 1], 5, 3, 11.5, 0.52);
        L.side = [13.2 * ck, 13.4 * ck];
        var n = Math.round(p.links), tk = p.tailSize / 100;
        for (i = 0; i < n; i++) { var t = i / Math.max(n - 1, 1); L.links.push({ r: clamp(lerp(4.45, 3.3, t) * Math.sqrt(tk), i ? 3.2 : 4.45, 4.45), w: lerp(7, 5.8, t) * tk, h: lerp(12.8, 10.8, t) * tk, len: 14 * tk, wall: 2.6, slope: 0.5 }); }
        sizeLinks(L.links, g);
        L.limbs = {}; // arms and legs below the elbow and the knee: a forearm and a hand, a shin and a foot
        [['FL', -1, 0], ['FR', 1, 0], ['HL', -1, 1], ['HR', 1, 1]].forEach(function (q) {
          var hind = q[2], x = L.side[hind] + (hind ? 9.2 : 6.6), w = hind ? 5.9 : 5.6;
          L.limbs[q[0]] = foreLeg([{ r: 3.2, w: w, h: 9.8, wall: 2.6, slope: 0.4 }, { r: 3.2, w: w, h: 9.8, len: 9, slope: 0.4 }], g, { x: q[1] * x, z: hind ? -18.6 : 4.6, turn: hind ? q[1] * 1.15 : 0 });
        });
        L.r0 = 29.4; L.end = L.r0 + L.links[0].from; L.joint0 = hitch(L.links[0].from, L.links[0].r, g, 0);
        L.chain = runLinks(L.links, 0, -L.r0, Math.PI, function (i) { return -0.2 * p.curl / 100 * Math.min(0.5 + i * 0.25, 1); });
        return L;
      }

      // Builds the monkey as it is shown. draft: a coarse one for the wardrobe pictures and for while a slider is held.
      function buildMonkey(p, draft) {
        var L = layout(p), g = L.g, R = new Rig(draft ? 1.5 : 0.8), S = new Rig(draft ? 1.2 : 0.65), fine = draft ? 1.1 : 0.6, i, hk = L.hk, ck = L.ck;
        function paint(k) { return COLORS[Math.round(p[k])][1]; }
        function col(slot, trim) { return itemColor(WARDROBE, p, slot, trim); }
        function skin(b, t) { var at = R.bones[b].at; return function (x, y, z) { return at(x, y, z) - t; }; }
        var base = [p.size, p.gap, p.headSize, p.chub, draft ? 1 : 0].join(','), coat = Math.round(p.coat), fur = paint('fur'), mark = paint('mark'), stripe = paint('stripe'), bw = 17 * ck + 3;
        function key() { R.key = [base].concat(Array.prototype.slice.call(arguments).map(function (k) { return p[k]; })).join(','); }

        // ---- body: chest, waist and rump, ball joints on the bed, seams leaning back ----
        var bodyF = any([ell([0, 21, -1.5], [13.2 * ck, 19, 13.6]), ell([0, 14, -5], [11.8 * ck, 13.4, 15.5]), function (x, y, z) { return ell([7.5 * ck, 25.5, 3.6], [7.6, 8, 8])(Math.abs(x), y, z); }, ell([0, 11, -22], [14.6 * ck, 12, 10.6]), ell([0, 4, -26], [9 * ck, 6, 6.5]), cap([0, 30, -1], [0, CHIN - 1, HZ - 1], 11 * ck, 7.2)], 6);
        function seam(n, side) { var z0 = L.seams[n]; return function (x, y, z) { var w = y - 2.8; return (g / 2 + 0.026 * Math.abs(x) + 0.008 * Math.abs(w) - side * (z - z0 + LEAN * Math.max(y - 3, 0))) * 0.93; }; }
        function soft(f, cuts) { return function (x, y, z) { var d = f(x, y, z); for (var i = 0; i < cuts.length; i++) d = smax(d, cuts[i](x, y, z), 1.8); return d; }; }
        function recess(s, x0, c, r, k) { k = k || 1; return function (x, y, z) { return (s * x - x0 - k * Math.max(0, Math.hypot(y - c[0], z - c[1]) - r)) / Math.sqrt(1 + k * k); }; } // k: how fast the rim opens
        function bore(s, x0, c) { return function (x, y, z) { return g + 0.12 - axle(s * x, Math.hypot(y - c[0], z - c[1]), x0); }; }
        function top(x, y) { return y - CHIN + 1.2; }
        function well(x, y, z) { return -Math.max(CHIN - 10 - y, Math.hypot(x, z - L.jNeck.c[2]) - 5.2); }
        var end = L.end - g / 2, tailCut = around(socket(L.joint0, L.links[0].r, g, true), Math.PI, L.r0);
        var cuts = { chest: [[seam(0, 1), -0.2], [top, 0.1], [well, 0.3]], waist: [[seam(0, -1), -0.2], [seam(1, 1), -0.2], [socket(L.joints[0], 3.8, g, true), 0.3], [top, 0.1]], rump: [[seam(1, -1), -0.2], [socket(L.joints[1], 3.8, g, true), 0.3], [tailCut, 0.3], [function (x, y, z) { return -z - end; }, 0]] };
        [-1, 1].forEach(function (s) {
          [['chest', 0, SHOULDER, 8.8], ['waist', 0, SHOULDER, 8.8], ['rump', 1, HIP, 10], ['waist', 1, HIP, 10]].forEach(function (q) { cuts[q[0]].push([recess(s, L.side[q[1]], q[2], q[0] === 'waist' ? q[3] - 1 : q[3], q[0] === 'waist' ? 1.8 : 1), 0.2]); if (q[0] === (q[1] ? 'rump' : 'chest')) cuts[q[0]].push([bore(s, L.side[q[1]], q[2]), 0.3]); });
        });
        Object.keys(cuts).forEach(function (b) { R.bone(b, 0, cuts[b]); });
        key('tailSize');
        var peg = 3.8 + 1.5 - 1.84;
        R.add('chest', 'chest', soft(bodyF, [seam(0, 1)]), fur, { box: [[-bw, 0, -24], [bw, CHIN + 13, 22]], add: any([L.jNeck.post(CHIN - 10, 3.7), L.joints[0].peg(peg + 3)]) });
        R.add('waist', 'waist', soft(bodyF, [seam(0, -1), seam(1, 1)]), fur, { box: [[-bw, 0, -34], [bw, CHIN, 2]], add: L.joints[1].peg(peg) });
        R.add('rump', 'rump', any([soft(bodyF, [seam(1, -1)]), around(cuff(L.joint0, L.links[0].r, g), Math.PI, L.r0)], 1.5), fur, { box: [[-bw, 0, -L.end - 3], [bw, 40, -8]] });

        // ---- arms and legs: each turns on an axle in the body. Arms hang down and forward, hands flat on the bed; legs are folded haunches with big feet ----
        var fk = p.pawSize / 100;
        [['legFL', -1, 0], ['legFR', 1, 0], ['legHL', -1, 1], ['legHR', 1, 1]].forEach(function (q) {
          var id = q[0], s = q[1], hind = q[2], x0 = L.side[hind], c = hind ? HIP : SHOULDER, X = x0 + (hind ? 6.8 : 5.9), LL = L.limbs[id.slice(3)], foot = LL.links[1], zf = foot.from + (hind ? 5 : 6.6);
          var upper = hind ? ell([X - 0.4, 10.2, -22], [6.6, 10.4, 9.6]) : path([[X, 26, 3.6, 6.3], [X + 0.3, 15, 4, 5.9], [X + 0.7, 7, 4.4, 5.6]]);
          upper = hind ? groove(upper, function (x, y, z) { return z + 5.6 - 0.3 * y; }, 0.65, 1.1) : upper;
          var f = function (x, y, z) { return smin(upper(s * x, y, z), LL.host(x, y, z), 2); };
          var box = { box: [[Math.min(s * (x0 - 8), s * (X + 14)), 0, hind ? -33 : -6], [Math.max(s * (x0 - 8), s * (X + 14)), hind ? 31 : 34, hind ? -2 : 13]], cell: draft ? 1.2 : 0.65 };
          R.bone(id, 0, [[function (x) { return x0 + g - s * x; }, 0]].concat(LL.cuts));
          key();
          R.add(id, id, f, fur, Object.assign({ avoid: [['chest', g + 0.2], ['waist', g + 0.2], ['rump', g + 0.2]].concat(hind ? [['legFL', 1], ['legFR', 1]] : []), add: function (x, y, z) { return Math.max(axle(s * x, Math.hypot(y - c[0], z - c[1]), x0), s * x - x0 - 3); } }, box));
          // the hand or the foot, drawn along its own +z; the thumb and the big toe point to the middle of the animal
          function hand() {
            var end = zf + (hind ? 2 : 4), stub = linkBody(Object.assign({}, foot, { to: end }), true, 0.1), l = [function (x, y, z) { return Math.max(stub(x, y, z), z - end); }];
            if (hind) { // the foot stands up and shows its sole
              l.push(ell([0, 7.2 * fk, zf], [5.6 * fk, 7.6 * fk, 3.2 * fk]), cap([-s * 4.6 * fk, 8.4 * fk, zf], [-s * 7.4 * fk, 12.6 * fk, zf + 0.4], 2.3 * fk, 1.7 * fk));
              [-1.5, -0.5, 0.5, 1.5].forEach(function (t) { l.push(cap([t * 2.7 * fk, 12 * fk, zf], [t * 3.2 * fk, (17.6 - Math.abs(t) * 1.3) * fk, zf + 0.3], 2.3 * fk, 1.8 * fk)); });
            } else {
              l.push(ell([0, 3, zf - 0.6], [4.9 * fk, 3.8, 5.6 * fk]), cap([-s * 3.6 * fk, 2.1 * fk, zf - 2], [-s * 7.4 * fk, 1.6 * fk, zf + 3.4 * fk], 2.1 * fk, 1.6 * fk));
              [-1.5, -0.5, 0.5, 1.5].forEach(function (t) { l.push(cap([t * 2.2 * fk, 1.9 * fk, zf + 2], [t * 2.9 * fk, 1.55 * fk, zf + (8.6 - Math.abs(t) * 1.1) * fk], 1.9 * fk, 1.55 * fk)); });
            }
            return any(l, 1.2);
          }
          foot.to = zf + (hind ? 5 : 12); foot.side = 11 * fk; foot.top = hind ? 20 * fk : 0; // room for the fingers and toes
          buildLinks(S, LL.links, {
            g: g, id: id + '_', fine: fine, color: function (i) { return i ? mark : fur; }, key: function (i) { return [base, i ? p.pawSize : 0].join(','); },
            shape: function (a, i, tip) { return tip ? hand() : null; },
            deco: function (a, i, d) {
              if (!d.tip) return;
              S.key += '|' + p.paws;
              pawWear(p, { bones: S.bones, key: S.key, add: function (b, name, F, color, o) { S.add(b, name, F, color, o); } }, d.id, s, { px: 0, pz: zf, hind: hind, fk: fk, top: hind ? (Math.round(p.paws) === 2 ? 21 * fk : 14) : 9, box: { box: [[-13, 0, -1], [13, 30, zf + 18]] }, col: col, fine: fine, avoid: [] });
            }
          });
          placeLinks(R, S, id + '_', LL.chain, function (n) { return n.replace(/^paw(..)_1/, 'paw$1'); });
        });

        // ---- head ----
        var chk = p.cheeks / 100, ex = 9.8 * hk * p.eyeGap / 100, ey = CHIN + 16 * hk, es = p.eyeSize / 100 * 1.02 * hk, my = CHIN + 6.8 * hk, ear = Math.round(p.ears), ek = p.earSize / 100 * hk, tuft = Math.round(p.tuft);
        var headF = any([ell([0, CHIN + 16 * hk, HZ - 1], [20.4 * hk, 18.4 * hk, 18.2 * hk]), ell([0, CHIN + 9 * hk, HZ + 1], [(17 + 3.4 * chk) * hk, 10.6 * hk, 16 * hk]), ell([0, my + 1.6 * hk, HZ + 11 * hk], [9 * hk, 6.8 * hk, 6.8 * hk])], 5);
        var topY = CHIN + 33.6 * hk, tufts = [];
        if (tuft === 1) [-1, 0, 1].forEach(function (d) { tufts.push(cap([d * 1.8 * hk, topY - 3 * hk, HZ + 3.6], [d * 3.4 * hk, topY + (d ? 3.8 : 5.6) * hk, HZ + 5.4], 2.3 * hk, 0.9 * hk)); });
        else if (tuft === 2) [0, 1, 2, 3, 4].forEach(function (n) { var z = HZ + 9 - n * 4.4; tufts.push(cap([0, topY - 4 * hk + Math.abs(n - 1.5) * 0.35, z], [0, topY + (3.4 - Math.abs(n - 1.5) * 0.7) * hk, z - 0.6], 1.9 * hk, 0.8 * hk)); });
        else if (tuft === 3) tufts.push(path([[0, topY - 3 * hk, HZ + 4, 2.5 * hk], [0, topY + 3 * hk, HZ + 6.2, 2.2 * hk], [0, topY + 7 * hk, HZ + 3.4, 1.9 * hk], [0, topY + 5.4 * hk, HZ - 0.6, 1.6 * hk]]));
        headF = any([headF].concat(tufts), 1.6);
        R.bone('head', CHIN, [[L.jNeck.cut, 0.3]]);
        // ears: round discs on the sides of the head, a lining in the middle
        var EAR = [[3.2, 9.4, 8.8], [3.4, 11.6, 10.8], [2.8, 7, 6.8], [3, 12.8, 8.4]][ear], eX = 20.4 * hk + EAR[0] * ek - 1.8, eY = CHIN + 19.6 * hk, eZ = HZ - 1.6;
        function earOf(f) { return function (x, y, z) { return f(Math.abs(x), y, z); }; }
        var outer = ell([eX, eY, eZ], [EAR[0] * ek, EAR[1] * ek, EAR[2] * ek]), inner = ell([eX + EAR[0] * ek - 1, eY - 0.3, eZ + 0.6], [1.9, EAR[1] * ek * 0.66, EAR[2] * ek * 0.66]);
        var W = eX + EAR[0] * ek + 6;
        key('cheeks', 'ears', 'earSize', 'tuft');
        R.add('head', 'head', any([headF, earOf(outer)], 1.2), fur, { box: [[-W, CHIN, HZ - 22 * hk], [W, L.top + 12 * hk, HZ + 24 * hk]], reach: 0.55 });
        var headAt = R.bones.head.at;
        var big = { box: [[-W, CHIN, HZ - 20 * hk], [W, L.top + 14 * hk, HZ + 22 * hk]], cell: fine, reach: 1.3 };
        R.add('head', 'earLining', less(earOf(inner), function (x, y, z) { return headF(x, y, z) - 0.8; }), mark, big);
        function near(y0, y1, x) { return { box: [[-(x || W), y0, 0], [x || W, y1, 40]], cell: draft ? 0.8 : 0.45, reach: 1.2 }; }

        // ---- face patch, coat ----
        function layer(bone, name, m, box, color) { var at = R.bones[bone].at; R.add(bone, name, function (x, y, z) { return Math.max(at(x, y, z) - 0.45, m(x, y, z)); }, color || stripe, Object.assign({ cell: fine, reach: 1.4 }, box)); }
        var hatOn = Math.round(p.hat), HB = { box: big.box, cell: fine }, eyes0 = function (x, y, z) { return z < 4 ? -9 : Math.hypot((Math.abs(x) - ex) / 0.92, y - ey) < 6.6 * es ? 9 : -9; };
        var face = Math.round(p.face), FY = CHIN + 15 * hk;
        key('face', 'cheeks', 'ears', 'earSize', 'tuft');
        if (face < 3) {
          var lobe = ell2([8.4 * hk, FY + 0.6 * hk], [face === 1 ? 10.4 * hk : 9.4 * hk, 9.6 * hk]), chin = ell2([0, CHIN + 8.4 * hk], [(face === 2 ? 15 : 11.4) * hk, 7.6 * hk]), mask = face === 2 ? box2(14.4 * hk, 6.2 * hk, 3) : null;
          var face2 = function (x, y) { var a = Math.abs(x), d = Math.min(lobe(a, y), chin(a, y)); if (face === 1) d = Math.min(d, ell2([0, FY], [11.6 * hk, 10.2 * hk])(a, y)); if (mask) d = Math.min(d, mask(a, y - ey)); return d; };
          layer('head', 'face', function (x, y, z) { return Math.max(face2(x, y), 5 - z, y - CHIN - 29 * hk); }, HB, mark);
        }
        if (coat) {
          key('coat', 'cheeks', 'ears', 'earSize', 'tuft', 'eyeGap', 'eyeSize', 'tailSize', 'face');
          var BB = { box: [[-bw, 4, -L.end - 2], [bw, CHIN, 20]] };
          if (coat === 1) {
            layer('head', 'headMarks', function (x, y, z) {
              var a = Math.abs(x), brow = Math.max(Math.abs(a - 5.4 * hk) - 1.2, CHIN + 31 * hk + 0.1 * a * a / hk - y, y - CHIN - 36 * hk, 2 - z);
              return Math.max(brow, CHIN + 24 * hk - y, eyes0(x, y, z));
            }, HB);
            ['chest', 'waist', 'rump'].forEach(function (b, n) { layer(b, b + 'Marks', function (x, y, z) { var cz = [[-2], [-9.5], [-20, -27]][n], m = 9; cz.forEach(function (z0) { m = Math.min(m, Math.abs(z - z0 + 0.12 * (y - 30)) - 1.5); }); return Math.max(m, 24 - y, y - CHIN + 3, n ? -9 : z + 4); }, BB); });
          } else if (coat === 2) {
            layer('head', 'headMarks', function (x, y, z) { return Math.max(Math.min(Math.hypot(x - 11 * hk, y - CHIN - 29 * hk, z - HZ - 6) - 8 * hk, Math.hypot(x + 12 * hk, y - CHIN - 28 * hk, z - HZ + 8) - 9 * hk), y - L.top - 1, eyes0(x, y, z)); }, HB);
            layer('chest', 'chestMarks', function (x, y, z) { return Math.max(Math.hypot(x + 10, y - 31, z + 4) - 8, y - CHIN + 2); }, BB);
            layer('waist', 'waistMarks', function (x, y, z) { return Math.hypot(x - 9, y - 22, z + 9.5) - 7.6; }, BB); layer('rump', 'rumpMarks', function (x, y, z) { return Math.hypot(x + 4, y - 18, z + 22) - 8; }, BB);
          } else layer('head', 'headMarks', function (x, y, z) { return Math.max(CHIN + 25 * hk + 0.12 * z - y, y - L.top - 1.5, 0.4 - z - 6 * hk); }, HB);
        }
        var bib = Math.round(p.belly), bibF = null;
        if (bib === 1) bibF = ell2([0, 19], [9.6, 13.4]);
        else if (bib === 2) bibF = function (x, y) { return heart2(10.6)(x, y - 20); };
        else if (bib === 3) bibF = ell2([0, 17], [11.8, 15]);
        if (bibF) { key('belly'); R.add('chest', 'belly', (function (at) { return function (x, y, z) { return Math.max(at(x, y, z) - 0.9, bibF(x / ck, y), 3 - z, 5.5 - y, y - CHIN + 2.2); }; })(R.bones.chest.at), mark, { box: [[-bw, 0, 0], [bw, CHIN, 24]], cell: draft ? 1 : 0.55, reach: 1.3 }); }

        // ---- face ----
        key('eyes', 'eyeSize', 'eyeGap', 'cheeks', 'face');
        var st = Math.round(p.eyes), eyes = eyeShapes(R, st, ex, ey, es), eb = near(ey - 9 * es, ey + 10 * es);
        var rims = [-1, 1].filter(function (s) { return st === 0 || (st === 3 && s < 0); }).map(function (s) { return R.onFront('head', ell([0, 0, 0], [5 * es, 5.6 * es, 0.9]), s * ex, ey, 0); });
        if (rims.length) R.add('head', 'eyeWhites', any(rims), paint('iris'), eb);
        R.add('head', 'eyes', any(eyes.ink), '#24222c', eb);
        if (eyes.shine.length) R.add('head', 'shine', any(eyes.shine), '#ffffff', eb);
        key('mouth', 'cheeks');
        var mouth = Math.round(p.mouth), dark = mix(fur, '#3a1c14', 0.55);
        R.add('head', 'nose', R.onFront('head', pillow(poly2([[-2.7, 1.5], [2.7, 1.5], [2.4, 0.2], [0.7, -1.7], [-0.7, -1.7], [-2.4, 0.2]]), 0.7, 1.1), 0, my + 5 * hk, 0, hk * 1.1, 0.3), paint('nose'), near(my, my + 10 * hk, 7));
        if (mouth) {
          var arc = [];
          for (i = -8; i <= 8; i++) { var u = Math.abs(i) / 8 * 5.6 * hk, yy = my - 0.6 * hk - 1.8 * hk * Math.sin(Math.min(u / (4 * hk), 1.36) * Math.PI) * 0.8 + 0.8 * hk; arc.push([i / 8 * 5.6 * hk, yy, R.front('head', i / 8 * 5.6 * hk, yy).p[2] + (face < 3 ? 0.45 : 0), 0.55]); }
          if (mouth >= 2) R.add('head', 'tongue', R.onFront('head', mouth === 2 ? function (x, y, z) { return Math.max(ell([0, 0.4 * hk, 0], [3 * hk, 3.2 * hk, 1])(x, y, z), y - 1.6 * hk); } : ell([0, -0.4 * hk, 0], [2.1 * hk, 3 * hk, 1.3]), 0, my - 2.4 * hk, 0), mouth === 2 ? '#d9503f' : '#f2668b', near(CHIN, my + 2 * hk, 6));
          R.add('head', 'mouth', path(arc), dark, near(CHIN, my + 6 * hk, 10 * hk));
        }
        if (p.blush >= 1) R.add('head', 'blush', any([-1, 1].map(function (s) { return R.onFront('head', ell([0, 0, 0], [2.8 * hk, 1.8 * hk, 0.75]), s * 14 * hk, ey - 7 * hk, 0); })), '#ff8f9f', near(ey - 12 * hk, ey));

        // ---- tail ----
        var last = L.links.length - 1, kind = Math.round(p.tailTip), tk = p.tailSize / 100;
        buildLinks(S, L.links, {
          g: g, id: 'link', fine: fine, color: function (i) { return i === last ? paint('tipColor') : fur; }, key: function (i) { return [base, p.links, p.tailSize, i === last ? kind : 0].join(','); },
          shape: function (a, i, tip) {
            if (!tip || !kind) return tip ? function (x, y, z) { return ell([0, a.h * 0.46, a.from + 7 * tk], [a.w * 1.1, a.h * 0.6, 8.6 * tk])(x, y, z); } : null;
            var c = a.from;
            if (kind === 1) return function (x, y, z) { var u = clamp((z - c) / (a.len), 0, 1), w = a.w * (1 - 0.8 * Math.pow(u, 1.4)); return (Math.hypot(x / w, (y - w * 0.8) / (w * 1.05)) - 1) * w * 0.85; };
            if (kind === 2) return any([ell([0, 5.6 * tk, c + 7 * tk], [7.6 * tk, 7.4 * tk, 8.4 * tk])].concat([[-4.6, 9], [4.6, 9], [0, 13]].map(function (q) { return cap([q[0] * 0.6 * tk, 5 * tk, c + 6 * tk], [q[0] * 1.5 * tk, 3.4 * tk, c + q[1] * 1.25 * tk], 4.4 * tk, 1.2 * tk); })), 1.2);
            if (kind === 3) return function (x, y, z) { return ell([0, 7.4 * tk, c + 7.6 * tk], [8.6 * tk, 8.4 * tk, 8.6 * tk])(x, y, z) - 0.5 * Math.cos(x * 1.5) * Math.cos(y * 1.5) * Math.cos(z * 1.5); };
            return any([linkBody(Object.assign({}, a, { to: c + 7 }), true), put(pillow(heart2(8), 1.4, 2.2), [0, 3.6, c + 8.5 * tk], 0, tk, -90)], 1);
          },
          deco: function (a, i, c) {
            if (!c.tip && coat === 1) { S.key += '|' + coat; S.add(c.id, 'marks' + (i + 1), function (x, y, z) { return Math.max(c.at(x, y, z) - 0.45, Math.abs(z - c.mid) - 1.4, a.h * 0.25 - y); }, stripe, Object.assign({}, c.box, { reach: 1.4, under: 0.1 })); }
            tailWear(p, S, c.id, i, a, last, { col: col, fine: fine, mid: c.mid, top: c.top(c.mid) });
          }
        });
        placeLinks(R, S, 'link', L.chain);

        // ---- wardrobe ----
        function onTop(b, z) { var y = 44; while (y > 0 && R.bones[b].at(0, y, z) > 0) y -= 0.1; return y; }
        var o = { col: col, skin: skin, fine: fine, draft: draft, key: key, onTop: onTop, seat: { bone: 'rump', z: -18, drop: 0 } };
        L.eye = [ex, ey]; L.temple = 19 * hk;
        wearHead(p, R, L, o);
        key('neck', 'belly', 'saddle');
        wearNeck(p, R, { bone: 'chest', y: CHIN - 5, z: 2, lift: bib ? 0.9 : 0, box: { box: [[-22, 14, -12], [22, CHIN + 1, 28]], cell: fine + 0.1, reach: 0.9, avoid: [['head', g + 1], ['legFL', g + 0.6], ['legFR', g + 0.6], ['waist', g + 0.6]] } }, o);
        key('saddle', 'tailSize');
        backWear(p, R, L, o);
        if (p.hold) {
          var a = L.links[last], at = L.chain[last], out = lerp(a.from, a.to, 0.5);
          key('hold', 'holdSize', 'curl', 'links', 'tailSize', 'tailTip');
          if (Math.round(p.hold) === BANANA) bananaHold(p, R, L, last, out, o); else tailHold(p, R, L, last, out, o);
        }
        return { rig: R, L: L };
      }

      // A banana standing on the bed at the end of the tail, leaning the way the tail points. Like tailHold, but its own shape.
      function bananaHold(p, R, L, n, out, o) {
        var at = L.chain[n], a = L.links[n], c = Math.cos(at.turn), s = Math.sin(at.turn), k = p.holdSize / 100, hx = at.x + out * s, hz = at.z + out * c;
        R.bone('link' + n, 0, [[function (x, y, z) { // keeps clear of the link before
          x -= at.x; z -= at.z;
          return Math.min(a.front(x * c - z * s, y, x * s + z * c), (n ? L.links[n - 1].h : 0) + 3 - y);
        }, 0]]);
        function pt(u, y, r) { return [hx + s * u * k, y * k, hz + c * u * k, r * k]; }
        var body = path([pt(0, 3, 3), pt(1, 10, 4.2), pt(4, 19, 4.2), pt(8.6, 26.4, 3.2), pt(13.2, 31, 2.3)]);
        var tip = any([cap([pt(13.2, 31, 0)[0], 31 * k, pt(13.2, 31, 0)[2]], [pt(15.4, 33.6, 0)[0], 33.6 * k, pt(15.4, 33.6, 0)[2]], 1.5 * k, 1.3 * k), ball([pt(0, 3, 0)[0], 3.2 * k, pt(0, 3, 0)[2]], 2.5 * k)], 0.5);
        var bx = { box: [[Math.min(hx, hx + s * 16 * k) - 8, 0, Math.min(hz, hz + c * 16 * k) - 8], [Math.max(hx, hx + s * 16 * k) + 8, 38 * k, Math.max(hz, hz + c * 16 * k) + 8]], cell: o.fine + 0.1, reach: 0.9 };
        R.add('link' + n, 'hold', body, o.col('hold'), bx);
        R.add('link' + n, 'holdTrim', tip, o.col('hold', 1), bx);
      }
