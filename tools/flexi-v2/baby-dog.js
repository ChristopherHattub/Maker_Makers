      // -----------------------------------------------------------------------
      // Dog: a standing puppy for five breeds. A chest, one to three waist rings and a rump join with print-in-place ball joints, four legs turn on
      // axles, a linked tail wags, and the head clicks on afterwards. The breed is a set of styles (muzzle, ears, coat, tail), not a different model.
      // -----------------------------------------------------------------------
      var WARDROBE = [RACK.hat, RACK.eyewear, Object.assign({}, RACK.neck, { items: RACK.neck.items.concat([['Buckle collar', 'Tangerine', 'Gold']]) }), RACK.saddle, RACK.paws, RACK.tailwear, { id: 'hold', label: 'Tail holds', items: [['Nothing']].concat(RACK.hold.items.slice(1)) }];
      var EARS = ['Upright', 'Bat', 'Floppy', 'Folded button', 'Tipped'], COATS = ['Plain', 'Face mask', 'Husky face', 'Corgi blaze', 'Patches', 'Spots'], BIBS = ['None', 'Fluffy', 'Heart', 'Long'];
      var MOUTHS = ['None', 'Smile', 'Open', 'Tongue out', 'Snaggle tooth'], TAILS = ['Rounded', 'Whip', 'Bushy plume', 'Fluff ball', 'Curl'], WRINKLES = ['None', 'Forehead', 'Forehead and muzzle'];
      var BODIES = ['Chest', 'Waist', 'Waist 2', 'Waist 3', 'Rump'];

      // Sizes for the current sliders, in mm at 100% size. Everything stands on y = 0. The belly runs on a keel down to the bed, so the joints print in place.
      var CHIN = 40, HZ = 12, AX = 17, SHOULDER = [AX, 5], LEAN = 0.2, DISH = 0.07, RB = 4.6; // RB: radius of the ring-joint balls (4.5 and up hold best) // head base height, head z, leg axle height; LEAN: how far the seams lean back
      function layout(p) {
        var g = p.gap / (p.size / 100), hk = p.headSize / 100, ck = p.chub / 100, L = { g: g, hk: hk, ck: ck, chin: CHIN, links: [] }, i, n = Math.round(p.rings), rl = 12.5 * p.bodyLen / 100;
        L.hr = [20 * hk, 16.4 * hk, 16.4 * hk]; L.hc = [0, CHIN + 17.4 * hk, HZ - 1]; L.top = L.hc[1] + L.hr[1];
        L.rings = n; L.seams = []; for (i = 0; i <= n; i++) L.seams.push(-5.5 - rl * i);
        L.z1 = -L.seams[n]; L.hip = [AX, -L.z1 - 9.5]; L.rl = rl;
        L.joints = L.seams.map(function (z) { return hitch(z, RB, g, 0); });
        L.jNeck = snap([0, CHIN + 6.6, HZ - 1], 5, 3, 11.5, 0.52);
        L.side = [9.2 * ck, 9.6 * ck];
        var m = Math.round(p.links), tk = p.tailSize / 100;
        for (i = 0; i < m; i++) { var t = i / Math.max(m - 1, 1); L.links.push({ r: lerp(4.6, 3.6, Math.pow(t, 0.7)) * Math.sqrt(tk), w: lerp(6.8, 5.9, t) * tk, h: lerp(12.6, 11, t) * tk, len: 14 * tk, wall: 2.6, slope: 0.5 }); }
        sizeLinks(L.links, g);
        L.r0 = L.z1 + 17.6; L.end = L.r0 + L.links[0].from; L.joint0 = hitch(L.links[0].from, L.links[0].r, g, 0);
        L.chain = runLinks(L.links, 0, -L.r0, Math.PI, function (i) { return -0.2 * p.curl / 100 * Math.min(0.5 + i * 0.25, 1); });
        return L;
      }
      function ringBones(n) { return ['chest', 'waist', 'waist2', 'waist3'].slice(0, n + 1).concat(['rump']); }

      // Builds the dog as it is shown. draft: a coarse one for the wardrobe pictures and for while a slider is held.
      function buildDog(p, draft) {
        var L = layout(p), g = L.g, R = new Rig(draft ? 1.5 : 0.8), S = new Rig(draft ? 1.2 : 0.65), fine = draft ? 1.1 : 0.6, i, hk = L.hk, ck = L.ck, nr = L.rings, Z1 = L.z1, B = ringBones(nr);
        function paint(k) { return COLORS[Math.round(p[k])][1]; }
        function col(slot, trim) { return itemColor(WARDROBE, p, slot, trim); }
        function skin(b, t) { var at = R.bones[b].at; return function (x, y, z) { return at(x, y, z) - t; }; }
        var base = [p.size, p.gap, p.headSize, p.chub, p.rings, p.bodyLen, draft ? 1 : 0].join(','), coat = Math.round(p.coat), fur = paint('fur'), mark = paint('mark'), maskC = paint('mask'), sock = paint('bibColor'), bw = 21 * ck + 3;
        function key() { R.key = [base].concat(Array.prototype.slice.call(arguments).map(function (k) { return p[k]; })).join(','); }

        // ---- body: chest, waist rings and rump, ball joints on the bed, seams leaning back ----
        var chestF = any([ell([0, 20, 4], [15.2 * ck, 15.2, 15]), cap([0, 26, 3], [0, CHIN - 1, HZ - 1], 11.6 * ck, 9.6)], 7);
        var keel = cap([0, 7, 8], [0, 7, -(Z1 + 19)], 9, 9);
        var trunk = any([cap([0, 20.5, -2], [0, 20.5, -(Z1 + 6)], 14 * ck, 14.2 * ck), ell([0, 20, -(Z1 + 9.4)], [14.8 * ck, 15, 15.6])], 6), bodyF = any([chestF, trunk, keel], 6);
        function seam(n, side) { var z0 = L.seams[n]; return function (x, y, z) { var w = y - 2.8; return (g / 2 + DISH * Math.sqrt(x * x + w * w) - side * (z - z0 + LEAN * Math.max(y - 3, 0))) * 0.93; }; }
        function soft(f, cuts) { return function (x, y, z) { var d = f(x, y, z); for (var i = 0; i < cuts.length; i++) d = smax(d, cuts[i](x, y, z), 1.8); return d; }; }
        function recess(s, x0, c, r, k) { k = k || 1; return function (x, y, z) { return (s * x - x0 - k * Math.max(0, Math.hypot(y - c[0], z - c[1]) - r)) / Math.sqrt(1 + k * k); }; } // k: how fast the rim opens
        function bore(s, x0, c) { return function (x, y, z) { return g + 0.12 - axle(s * x, Math.hypot(y - c[0], z - c[1]), x0); }; }
        function top(x, y) { return y - CHIN + 1; }
        function well(x, y, z) { return -Math.max(CHIN - 10 - y, Math.hypot(x, z - L.jNeck.c[2]) - 5.2); }
        var end = L.end - g / 2, tailCut = around(L.joint0.cut, Math.PI, L.r0), cuts = {};
        B.forEach(function (b, k) {
          var c = [];
          if (k > 0) { c.push([seam(k - 1, -1), -0.2]); c.push([socket(L.joints[k - 1], RB, g, true), 0.3]); } // the joint in front of this piece
          if (k < nr + 1) c.push([seam(k, 1), -0.2]);
          if (b === 'chest') c.push([well, 0.3]);
          if (b === 'rump') { c.push([tailCut, 0.3]); c.push([function (x, y, z) { return -z - end; }, 0]); }
          if (b !== 'rump') c.push([top, 0.1]);
          cuts[b] = c;
        });
        cuts.chest = cuts.chest.filter(function (c) { return c[0] !== top || true; });
        var lastW = B[B.length - 2], HIP = L.hip;
        [-1, 1].forEach(function (s) {
          [['chest', 0, SHOULDER, 10.6], ['waist', 0, SHOULDER, 10.6], ['rump', 1, HIP, 13], [lastW, 1, HIP, 13]].forEach(function (q, n) {
            if (n === 1 && nr === 1 && false) return;
            var isW = q[0] !== 'chest' && q[0] !== 'rump';
            cuts[q[0]].push([recess(s, L.side[q[1]], q[2], isW ? q[3] - 1 : q[3], isW ? 1.8 : 1), 0.2]);
            if (!isW) cuts[q[0]].push([bore(s, L.side[q[1]], q[2]), 0.3]);
          });
        });
        B.forEach(function (b) { R.bone(b, 0, cuts[b]); });
        key('tailSize');
        var peg = 4.9 + 1.5 - 1.84, front = { chest: soft(bodyF, [seam(0, 1)]) };
        B.forEach(function (b, k) { if (k > 0 && k < B.length) front[b] = soft(bodyF, [seam(k - 1, -1)].concat(k <= nr ? [seam(k, 1)] : [])); });
        B.forEach(function (b, k) {
          var add = k === 0 ? any([L.jNeck.post(CHIN - 10, 3.7), L.joints[0].peg(peg + 3)]) : k <= nr ? L.joints[k].peg(peg) : null, o = { box: [[-bw, 0, k === 0 ? -26 : k === B.length - 1 ? -L.end - 3 : L.seams[k] - 12], [bw, k === 0 ? CHIN + 13 : CHIN, k === 0 ? 24 : L.seams[k - 1] + 1]] };
          if (add) o.add = add;
          R.add(b, b, front[b], fur, o);
        });

        // ---- legs: each turns on an axle in the body; elbow and wrist are grooves ----
        var fk = p.pawSize / 100, boots = Math.round(p.paws) === 2;
        [['legFL', -1, 0], ['legFR', 1, 0], ['legHL', -1, 1], ['legHR', 1, 1]].forEach(function (q) {
          var id = q[0], s = q[1], hind = q[2], x0 = L.side[hind], c = hind ? HIP : SHOULDER, X = x0 + (hind ? 5.8 : 5.4), px = X + (hind ? 0.8 : 0.5), pz = hind ? c[1] + 1.5 : 9.6, limb, toes = [], tips = [];
          if (hind) limb = groove(any([ell([X - 0.4, c[0], c[1] + 0.5], [6.2, 9.4, 9.2]), path([[X, 11, c[1] - 1, 5.2], [X + 0.4, 7, c[1] - 4, 4.6], [px, 4.4, pz - 3.6, 4.6 * fk]])], 2), function (x, y, z) { return y - 7.4 + 0.2 * (z - c[1]); }, 0.65, 1.1);
          else limb = groove(groove(any([ell([X - 0.6, c[0], c[1]], [6, 10, 8.4]), path([[X - 0.2, 11, 5, 5.6], [X + 0.1, 7, 6, 5.1], [px, 4.6, pz - 2.4, 5 * fk]])], 1.5), function (x, y, z) { return y - 12.2 + 0.25 * z; }, 0.65, 1.1), function (x, y, z) { return y - 7 - 0.2 * (z - 6); }, 0.65, 1.1);
          [-1.5, -0.5, 0.5, 1.5].forEach(function (t) {
            var tx = px + t * 2.7 * fk, tz = pz + (4.6 - Math.abs(t) * 1.2) * fk;
            toes.push(cap([px + t * 2 * fk, 3.8 * fk, pz - 1], [tx, 2.7 * fk, tz], 2.6 * fk, 2.3 * fk));
            tips.push(ell([tx, 1.5 * fk, tz + 1.6 * fk], [1.35 * fk, 1.4 * fk, 1.25 * fk]));
          });
          var paw = any([ell([px, 3.4, pz - 1], [5.6 * fk, 4.6 * fk, 6.2 * fk])].concat(toes), 0.8), leg = any([limb, paw], 0.8), f = function (x, y, z) { return leg(s * x, y, z); };
          var box = { box: [[Math.min(s * (x0 - 8), s * (X + 14)), 0, c[1] - 17], [Math.max(s * (x0 - 8), s * (X + 14)), 30, c[1] + 17]], cell: draft ? 1.2 : 0.65 };
          R.bone(id, 0, [[function (x) { return x0 + g - s * x; }, 0]]);
          key('pawSize');
          var others = B.map(function (b) { return [b, g + 0.2]; }).concat(hind ? [[id.replace('H', 'F'), 1]] : []);
          R.add(id, id, f, fur, Object.assign({ avoid: others, add: function (x, y, z) { return Math.max(axle(s * x, Math.hypot(y - c[0], z - c[1]), x0), s * x - x0 - 3); } }, box));
          var at = R.bones[id].at, thin = Object.assign({}, box, { cell: fine, reach: 1.4, avoid: B.map(function (b) { return [b, 1]; }) });
          if (!boots) R.add(id, id + 'toes', function (x, y, z) { return any(tips)(s * x, y, z); }, paint('nose'), thin);
          if (coat >= 2 && coat <= 3 && !p.paws) R.add(id, id + 'marks', function (x, y, z) { return Math.max(at(x, y, z) - 0.4, y - (hind ? 8.4 : 8.8) - 0.3 * (pz - z) * 0, -9); }, sock, thin);
          if (p.pins >= 1) R.add(id, id + 'pin', function (x, y, z) { var a = hind ? 7 : 12, b = hind ? pz - 7 : 5.6; return Math.max(Math.hypot(y - a, z - b) - 1.4, at(x, y, z) - 0.6, X - s * x); }, paint('pin'), thin);
          key('pawSize', 'paws');
          pawWear(p, R, id, s, { px: px, pz: pz, hind: hind, fk: fk, box: box, col: col, fine: fine, top: hind ? 8 : 10.5, avoid: B.map(function (b) { return [b, g + 0.6]; }).concat(hind ? [[id.replace('H', 'F'), 3]] : []) });
        });

        // ---- head: a skull, a muzzle of any length, cheeks ----
        var W = 24 * hk + 4, chk = p.cheeks / 100, ex = 9.4 * hk * p.eyeGap / 100, ey = CHIN + 16 * hk, es = p.eyeSize / 100 * 1.02 * hk, my = CHIN + 7 * hk, ear = Math.round(p.ears), ek = p.earSize / 100 * hk, ml = p.muzzle / 100, mw = p.muzzleW / 100;
        var skull = ell([0, CHIN + 17.6 * hk, HZ - 1], [(19.4 + 2 * (mw - 1)) * hk, 16.4 * hk, 16.4 * hk]), jaw = ell([0, CHIN + 10.4 * hk, HZ], [(19 + 2.6 * chk) * hk, 12 * hk, 15 * hk]);
        var muz = ell([0, my + 1.6 * hk, HZ + (3 + 10 * ml) * hk], [(7.2 * mw + 1.2) * hk, (6.4 + 0.6 * mw) * hk, (5 + 5 * ml) * hk]);
        var puffs = [-1, 1].map(function (s) { return ell([s * 3.6 * hk * mw, my + 0.6 * hk, HZ + (3 + 12 * ml) * hk], [4.6 * hk * mw, 3.5 * hk, (3.4 + 1.4 * ml) * hk]); }), tufts = [];
        if (p.ruff >= 1) [-1, 1].forEach(function (s) { [[13.4, 4.4], [8.4, 4.8]].forEach(function (q) { tufts.push(cap([s * 17 * hk, CHIN + q[0] * hk, HZ - 1], [s * (19 + q[1] + 2 * chk) * hk, CHIN + (q[0] + 0.6) * hk, HZ - 2], 4 * hk, 0.9 * hk)); }); });
        var headF = any([skull, jaw, muz, any(puffs, 0.7)].concat(tufts), 1.6);
        R.bone('head', CHIN, [[L.jNeck.cut, 0.3]]);
        // ears: upright plates, a little cupped; floppy ones hang as leaves down the side of the head
        function round2(f, r) { return function (x, y) { return f(x, y) - r; }; }
        var upright = round2(poly2([[-5.6, -4], [5.6, -4], [5.4, 3], [1.5, 12], [-1.3, 12.6], [-5.4, 3]]), 2.9), bat = round2(poly2([[-4.6, -4], [4.6, -4], [5.6, 4], [3.4, 11], [0, 13.4], [-3.4, 11], [-5.6, 4]]), 3.4);
        var button = round2(poly2([[-5.4, -3], [5.4, -3], [5.8, 2.4], [0, 8.4], [-5.8, 2.4]]), 1.6), tipped = round2(poly2([[-6, -4], [6, -4], [6.2, 2.6], [3.4, 9.8], [0, 13.2], [-3.6, 9.8], [-6.2, 2.6]]), 1.8);
        var outE = [upright, bat, null, button, tipped][ear], eck = ek * (ear === 1 ? 1.1 : 1), inE = ear === 0 ? function (x, y) { return upright(x * 1.32, y * 1.12 - 0.6) + 1; } : ear === 1 ? function (x, y) { return bat(x * 1.3, y * 1.1 - 0.6) + 1; } : null;
        function earOf(f) { return function (x, y, z) { return f(Math.abs(x), y, z); }; }
        var earAt = [ear === 2 ? 14.4 * hk : 12.2 * hk, CHIN + (ear === 2 ? 31.4 : ear === 3 ? 30.4 : 29.6) * hk, HZ - (ear === 2 ? 3 : 2.4) * hk], tiltE = [-16, -22, 0, -28, -18][ear], rxE = ear === 3 ? -52 : ear === 4 ? 0 : 0;
        var earF = null, earKey = ['cheeks', 'ruff', 'ears', 'earSize', 'headSize', 'muzzle', 'muzzleW'];
        if (ear === 2) earF = earOf(any([put(ell([0, 0, 0], [3, 14.6, 7.8]), [20.4 * hk, CHIN + 14 * hk, HZ - 2.5 * hk], 6, eck), ell([15 * hk, CHIN + 27 * hk, HZ - 2.5 * hk], [6 * hk, 3.6 * hk, 6 * hk])], 3)); // long flaps that reach down to the bed
        else {
          var plates = [put(slab(outE, 2.4, 1.6), earAt, tiltE, eck, rxE)];
          if (ear === 4) plates.push(put(ell([0, 9.6, 2.1], [4.6, 3.6, 2.4]), earAt, tiltE, eck)); // the tip folds forward
          earF = earOf(any(plates, 0.8));
        }
        key.apply(null, earKey);
        R.add('head', 'head', headF, fur, { box: [[-W - 8, CHIN, HZ - 21 * hk], [W + 8, L.top + 30 * hk, HZ + 36 * hk]] });
        var headAt = R.bones.head.at;
        var big = { box: [[-W - 8, CHIN, HZ - 20 * hk], [W + 8, L.top + 32 * hk, HZ + 36 * hk]], cell: fine, reach: 1.3 };
        R.add('head', 'ears', earF, paint('earC'), Object.assign({}, big, { reach: 0.9 }));
        if (inE) R.add('head', 'earLining', less(earOf(put(function (x, y, z) { return Math.max(slab(inE, 3, 0.5)(x, y, z), 1 - z); }, earAt, tiltE, eck, rxE)), function (x, y, z) { return headF(x, y, z) - 0.8; }), paint('earIn'), big);
        function near(y0, y1, x) { return { box: [[-(x || W), y0, 0], [x || W, y1, 50]], cell: draft ? 0.8 : 0.45, reach: 1.2 }; }

        // ---- coat: thin raised layers ----
        function layer(bone, name, m, box, c) { var at = R.bones[bone].at; R.add(bone, name, function (x, y, z) { return Math.max(at(x, y, z) - 0.45, m(x, y, z)); }, c || mark, Object.assign({ cell: fine, reach: 1.4 }, box)); }
        var hatOn = Math.round(p.hat), HB = { box: big.box, cell: fine }, eyes0 = function (x, y, z) { return z < HZ + 4 ? -9 : Math.hypot((Math.abs(x) - ex) / 0.92, y - ey) < 3.8 * es ? 9 : -9; };
        var ms = p.maskSize / 100, fz = HZ + 1;
        function maskShape(x, y, z) { return Math.max(ell([0, CHIN + 9.4 * hk, HZ + 12 * hk], [(12.4 + 1.6 * mw) * hk * ms, 9.4 * hk * ms, 13 * hk * ms])(x, y, z), fz - z, eyes0(x, y, z)); }
        key('coat', 'maskSize', 'cheeks', 'ruff', 'ears', 'earSize', 'eyeGap', 'eyeSize', 'tailSize', 'muzzle', 'muzzleW', 'headSize');
        var BB = { box: [[-bw, 4, -L.end - 2], [bw, CHIN, 20]] };
        if (coat === 1) layer('head', 'headMask', maskShape, HB, maskC);
        else if (coat === 2) {
          layer('head', 'headMask', function (x, y, z) { return Math.min(maskShape(x, y, z) + 0.001, Math.max(ell([0, CHIN + 25 * hk, HZ + 8 * hk], [2.4 * hk, 8.4 * hk, 11 * hk])(x, y, z), fz - z, y - L.top - 2)); }, HB, maskC);
          layer('head', 'headMarks', function (x, y, z) { return Math.max(Math.min(ell([ex * 0.96, ey + 8 * hk, HZ + 11 * hk], [2.6 * hk, 1.7 * hk, 3.4 * hk])(Math.abs(x), y, z), 9), fz - z); }, HB, mark);
        } else if (coat === 3) {
          layer('head', 'headMask', function (x, y, z) { return Math.min(Math.max(ell([0, CHIN + 8.4 * hk, HZ + 13 * hk], [8.6 * hk * ms, 7.4 * hk * ms, 11 * hk * ms])(x, y, z), fz - z), Math.max(ell([0, CHIN + 27 * hk, HZ + 6 * hk], [2.3 * hk, 10.5 * hk, 11 * hk])(x, y, z), fz - z, y - L.top - 2)); }, HB, maskC);
          layer('head', 'headMarks', function (x, y, z) { return Math.max(Math.min(ell([ex * 1.5, CHIN + 10.4 * hk, HZ + 9 * hk], [5 * hk, 5.4 * hk, 7 * hk])(Math.abs(x), y, z), ell([ex * 0.96, ey + 8 * hk, HZ + 11 * hk], [2.6 * hk, 1.7 * hk, 3.4 * hk])(Math.abs(x), y, z)), fz - z, eyes0(x, y, z), -(Math.abs(x) - ex * 0.6)); }, HB, mark);
        } else if (coat === 4) {
          layer('head', 'headMarks', function (x, y, z) { return Math.max(ell([-ex - 1.6 * hk, ey + 1 * hk, HZ + 8 * hk], [8 * hk, 9 * hk, 9 * hk])(x, y, z), fz - z, eyes0(x, y, z), y - L.top - 1); }, HB);
          layer(B[1], B[1] + 'Marks', function (x, y, z) { return ell([6, 27, L.seams[0] - L.rl * 0.5], [9.6, 9, L.rl * 0.8])(x, y, z); }, BB);
          layer('rump', 'rumpMarks', function (x, y, z) { return ell([-5, 26, -Z1 - 12], [9, 9.4, 8])(x, y, z); }, BB);
        } else if (coat === 5) {
          var dots = function (x, y, z) { return (0.84 - Math.cos(0.66 * x + 0.3 * z + 1) * Math.cos(0.55 * y + 0.2 * x) * Math.cos(0.5 * z - 0.3 * y)) * 1.1; };
          B.forEach(function (b) { layer(b, b + 'Marks', function (x, y, z) { return Math.max(dots(x, y, z), 17 - y, y - CHIN + 2); }, BB); });
          layer('head', 'headMarks', function (x, y, z) { return Math.max(dots(x * 0.9, y + 2, z + 4), y - L.top - 1, eyes0(x, y, z), CHIN + 10 - y, 2 - z); }, HB);
        }
        var bib = Math.round(p.bib), bibF = null;
        if (bib === 1) bibF = poly2([[-9, 46], [9, 46], [9, 33], [6.6, 29.4], [5.6, 31], [3.4, 26], [2, 27.6], [0, 22], [-2, 27.6], [-3.4, 26], [-5.6, 31], [-6.6, 29.4], [-9, 33]]);
        else if (bib === 2) bibF = function (x, y) { return heart2(7.6)(x, y - 29); };
        else if (bib === 3) bibF = poly2([[-8, 46], [8, 46], [9, 32], [8.6, 18], [6, 8], [4, 10], [2, 5], [0, 7.6], [-2, 5], [-4, 10], [-6, 8], [-8.6, 18], [-9, 32]]);
        if (bibF) { key('bib'); R.add('chest', 'bib', (function (at) { return function (x, y, z) { return Math.max(at(x, y, z) - 0.9, bibF(x / ck, y), 2 - z, y - CHIN + 1.2); }; })(R.bones.chest.at), paint('bibColor'), { box: [[-bw, 0, 0], [bw, CHIN, 24]], cell: draft ? 1 : 0.55, reach: 1.3 }); }

        // ---- face ----
        key('eyes', 'eyeSize', 'eyeGap', 'cheeks', 'muzzle', 'muzzleW', 'headSize');
        var st = Math.round(p.eyes), eyes = eyeShapes(R, st, ex, ey, es), eb = near(ey - 9 * es, ey + 10 * es);
        var rims = [-1, 1].filter(function (s) { return st === 0 || (st === 3 && s < 0); }).map(function (s) { return R.onFront('head', ell([0, 0, 0], [5 * es, 5.6 * es, 0.9]), s * ex, ey, 0); });
        if (rims.length) R.add('head', 'eyeWhites', any(rims), paint('iris'), eb);
        R.add('head', 'eyes', any(eyes.ink), '#24222c', eb);
        if (eyes.shine.length) R.add('head', 'shine', any(eyes.shine), '#ffffff', eb);
        if (p.brows >= 1) R.add('head', 'brows', any([-1, 1].map(function (s) { return R.onFront('head', ell([0, 0, 0], [2.7 * hk, 1 * hk, 0.9]), s * ex * 0.92, ey + 8.4 * hk, -s * 8); })), coat >= 2 && coat <= 3 ? maskC : mix(fur, '#ffffff', 0.25), near(ey, ey + 13 * hk));
        var wr = Math.round(p.wrinkles);
        if (wr) {
          key('wrinkles', 'muzzle', 'muzzleW', 'headSize', 'eyeGap');
          var arcs = [];
          [[CHIN + 31 * hk, 9], [CHIN + 27.8 * hk, 10], [CHIN + 24.6 * hk, 9]].forEach(function (q) { var pts = []; for (var k = -5; k <= 5; k++) { var x = k * q[1] * hk / 5, y = q[0] - 0.02 * x * x / hk; pts.push([x, y, R.front('head', x, y).p[2] + 0.05, 0.62]); } arcs.push(path(pts)); });
          if (wr === 2) [[my + 8.4 * hk, 5.4], [my + 6.6 * hk, 6.8]].forEach(function (q) { var pts = []; for (var k = -4; k <= 4; k++) { var x = k * q[1] * hk * mw / 4, y = q[0] - 0.08 * x * x / hk; pts.push([x, y, R.front('head', x, y).p[2] + 0.05, 0.58]); } arcs.push(path(pts)); });
          R.add('head', 'wrinkles', any(arcs), mix(fur, '#8a5a3a', 0.25), near(my, CHIN + 32 * hk, 16 * hk));
        }
        var mouth = Math.round(p.mouth), dark = mix(fur, '#3a1c14', 0.55), nz = R.front('head', 0, my + 5 * hk).p[2];
        R.add('head', 'nose', R.onFront('head', pillow(poly2([[-3.4, 1.8], [3.4, 1.8], [3, 0.3], [0.9, -2.2], [-0.9, -2.2], [-3, 0.3]]), 0.8, 1.3), 0, my + 5 * hk, 0, hk * 1.1 * Math.sqrt(mw), 0.3), paint('nose'), near(my, my + 10 * hk, 8));
        if (mouth) {
          var arc = [], mz = function (x, y) { return R.front('head', x, y).p[2]; };
          for (i = -8; i <= 8; i++) { var u = Math.abs(i) / 8 * 5.6 * hk * mw, yy = my - 0.8 * hk - 1.5 * hk * Math.sin(Math.min(u / (3.6 * hk), 1.36) * Math.PI) * 0.8 + 0.6 * hk; arc.push([i / 8 * 5.6 * hk * mw, yy, mz(i / 8 * 5.6 * hk * mw, yy) + (coat >= 1 && coat <= 3 ? 0.4 : 0), 0.55]); }
          if (mouth >= 2 && mouth < 4) { // under the two puffs
            R.add('head', 'tongue', R.onFront('head', mouth === 2 ? function (x, y, z) { return Math.max(ell([0, 0.4 * hk, 0], [2.9 * hk, 3.2 * hk, 1])(x, y, z), y - 1.6 * hk); } : ell([0, -0.4 * hk, 0], [2.1 * hk, 3 * hk, 1.3]), 0, my - 2.4 * hk, 0), mouth === 2 ? '#d9503f' : '#f2668b', Object.assign(near(CHIN, my + 2 * hk, 6), { reach: 0.8 }));
          }
          R.add('head', 'mouth', path(arc), dark, near(CHIN, my + 6 * hk, 10 * hk));
          if (mouth === 4) { var f4 = mz(2.4 * hk, my - 2.2 * hk); R.add('head', 'fangs', cap([2.6 * hk, my - 1.2 * hk, f4], [2.6 * hk, my - 3.4 * hk, f4 + 0.2], 1 * hk, 0.55 * hk), '#ffffff', near(CHIN, my + 2, 8)); }
        }
        if (p.blush >= 1) R.add('head', 'blush', any([-1, 1].map(function (s) { return R.onFront('head', ell([0, 0, 0], [2.6 * hk, 1.7 * hk, 0.75]), s * 13 * hk, ey - 6.6 * hk, 0); })), '#ff8f9f', near(ey - 12 * hk, ey));

        // ---- tail ----
        var last = L.links.length - 1, kind = Math.round(p.tailTip), tk = p.tailSize / 100;
        L.links[last].top = 17 * tk; L.links[last].side = 9 * tk; if (kind === 4) L.links[last].to = L.links[last].from + 20 * tk; // room for its own shape
        buildLinks(S, L.links, {
          g: g, id: 'link', fine: fine, color: function (i) { return i === last ? paint('tipColor') : fur; }, key: function (i) { return [base, p.links, p.tailSize, i === last ? kind : 0].join(','); },
          shape: function (a, i, tip) {
            if (!tip || !kind) return tip ? function (x, y, z) { return ell([0, a.h * 0.46, a.from + 7 * tk], [a.w * 1.1, a.h * 0.6, 8.6 * tk])(x, y, z); } : null;
            var c = a.from;
            if (kind === 1) return function (x, y, z) { var u = clamp((z - c) / (a.len), 0, 1), w = a.w * (1 - 0.8 * Math.pow(u, 1.4)); return (Math.hypot(x / w, (y - w * 0.8) / (w * 1.05)) - 1) * w * 0.85; };
            if (kind === 2) return any([ell([0, 6.4 * tk, c + 8 * tk], [8.4 * tk, 8 * tk, 10 * tk])].concat([[-4.6, 9], [4.6, 9], [0, 13], [-2.6, 11], [2.6, 11]].map(function (q) { return cap([q[0] * 0.6 * tk, 6 * tk, c + 6 * tk], [q[0] * 1.5 * tk, 7.6 * tk, c + q[1] * 1.3 * tk], 4.4 * tk, 1.4 * tk); })), 1.2);
            if (kind === 3) return function (x, y, z) { return ell([0, 7.4 * tk, c + 7.6 * tk], [8.6 * tk, 8.4 * tk, 8.6 * tk])(x, y, z) - 0.5 * Math.cos(x * 1.5) * Math.cos(y * 1.5) * Math.cos(z * 1.5); };
            var stem = linkBody(Object.assign({}, a, { to: c + 7 }), true);
            return any([function (x, y, z) { return Math.max(stem(x, y, z), z - c - 7); }, put(torus(5.4 * tk, 2.7 * tk), [0, 4.6 * tk, c + 11 * tk], 0, 1, 0, 90)], 1); // a curled ring on a stout stem
          },
          deco: function (a, i, c) {
            tailWear(p, S, c.id, i, a, last, { col: col, fine: fine, mid: c.mid, top: c.top(c.mid) });
          }
        });
        placeLinks(R, S, 'link', L.chain);

        // ---- wardrobe ----
        function onTop(b, z) { var y = 44; while (y > 0 && R.bones[b].at(0, y, z) > 0) y -= 0.1; return y; }
        var seatB = B[1], seatZ = L.seams[0] - L.rl * 0.5 + 0;
        var o = { col: col, skin: skin, fine: fine, draft: draft, key: key, onTop: onTop, seat: { bone: seatB, z: seatZ, box: [[-26 * ck, 6, L.seams[1] - 3], [26 * ck, 60, L.seams[0] + 3]] } };
        L.eye = [ex, ey]; L.temple = 19 * hk;
        wearHead(p, R, L, o);
        key('neck', 'bib', 'saddle');
        wearNeck(p, R, { bone: 'chest', y: CHIN - 5, z: 4, lift: bib ? 0.9 : 0, box: { box: [[-22, 14, -12], [22, CHIN + 1, 28]], cell: fine + 0.1, reach: 0.9, avoid: [['head', g + 1], ['legFL', g + 0.6], ['legFR', g + 0.6], ['waist', g + 0.6]] } }, o);
        key('saddle', 'tailSize', 'bodyLen', 'rings');
        backWear(p, R, L, o);
        if (p.hold) {
          var a = L.links[last], at = L.chain[last], out = lerp(a.from, a.to, 0.5);
          key('hold', 'holdSize', 'curl', 'links', 'tailSize', 'tailTip');
          tailHold(p, R, L, last, out, o);
        }
        return { rig: R, L: L };
      }
