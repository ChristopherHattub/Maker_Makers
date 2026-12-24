      // -----------------------------------------------------------------------
      // Lion: a lion cub lying down, sphinx style; chest, waist, rump, turning legs and a linked tail with a tuft print in place in one go, the head and mane click on
      // -----------------------------------------------------------------------
      var WARDROBE = [RACK.hat, RACK.eyewear, RACK.neck, RACK.saddle, RACK.paws, RACK.tailwear, { id: 'hold', label: 'Tail holds', items: [['Nothing']].concat(RACK.hold.items.slice(1)) }];
      var EARS = ['Round', 'Big round', 'Small', 'Tufted', 'Pointy'], COATS = ['Plain', 'Tiger stripes', 'Patches', 'Dark muzzle', 'Dark socks', 'Cub spots'], MANES = ['Full', 'Wild', 'Cub fluff', 'Mohawk', 'None (lioness)'], BEARDS = ['None', 'Short', 'Long'];
      var MOUTHS = ['None', 'Smile', 'Open', 'Tongue out', 'Tiny fangs'], TAILS = ['Lion tuft', 'Big tuft', 'Rounded', 'Pointed', 'Heart'];

      // Sizes for the current sliders, in mm at 100% size. Everything stands on y = 0.
      var CHIN = 27, HZ = 13, HIP = [13.5, -24.5], SHOULDER = [15, 3.5], LEAN = 0.16; // leg axles: y and z; LEAN: how far the seams lean back
      function layout(p) {
        var g = p.gap / (p.size / 100), hk = p.headSize / 100, ck = p.chub / 100, L = { g: g, hk: hk, ck: ck, chin: CHIN, links: [] }, i;
        L.hr = [21 * hk, 17 * hk, 16.6 * hk]; L.hc = [0, CHIN + 17.4 * hk, HZ - 1]; L.top = L.hc[1] + L.hr[1];
        L.seams = [-5.5, -18]; L.joints = L.seams.map(function (z) { return hitch(z, 4.8, g, 0); });
        L.jNeck = snap([0, CHIN + 6.6, HZ - 1], 5, 3, 11.5, 0.52);
        L.side = [9.4 * ck, 10.4 * ck];
        var n = Math.round(p.links), tk = p.tailSize / 100;
        for (i = 0; i < n; i++) { var t = i / Math.max(n - 1, 1); L.links.push({ r: clamp(lerp(4.45, 4.1, t) * Math.sqrt(Math.max(tk, 1)), 3.9, 4.45), w: lerp(6.8, 5.9, t) * tk, h: lerp(12.6, 11, t) * tk, len: 14 * tk, wall: 2.6, slope: 0.5 }); }
        sizeLinks(L.links, g);
        L.limbs = {}; // front legs: a forearm and a paw; hind legs: a paw
        [['FL', -1, 0], ['FR', 1, 0], ['HL', -1, 1], ['HR', 1, 1]].forEach(function (q) {
          var hind = q[2], x = L.side[hind] + (hind ? 9.6 : 6.6), paw = { r: 3.3, w: 6.1, h: 10, len: 9, slope: 0.4 };
          L.limbs[q[0]] = foreLeg(hind ? [paw] : [{ r: 3.2, w: 5.8, h: 9.8, wall: 2.6, slope: 0.4 }, paw], g, { x: q[1] * x, z: hind ? -20.4 : 9.4, turn: q[1] * (hind ? 0.12 : 0.05) });
        });
        if (Math.round(p.mane) === 5) { // jointed mane: two chains of upright blades, one down each cheek and round the back, hooked into bosses on the head
          var mz = p.maneSize / 100, nS = Math.round(p.maneSegs), A = Math.min(hk, 1.06) * (p.ruff >= 1 ? 29.5 : 28.5), Bz = A, zc = HZ - 1, t0 = -0.38; // a circle round the head, so each joint bends only about 20 degrees
          var gM = clamp(g, 0.44, 0.46), nx = 8.7 + gM; // the mane's own clearance, and the length of a link step
          while (nS > 3 && A * Math.cos(t0 + ((nS - 1) * nx + 10.1) / A) < 2.8) nS--; // a small head: stop before the two chains meet
          L.mane = { A: A, B: Bz, zc: zc, U: 9.5 * mz, T: 31 * hk * mz, g: gM, n: nS };
          [1, -1].forEach(function (sg) {
            var pr = function (i) { return { r: 2.8, w: 3.4, h: 12, len: 6.4, wall: 2.2, slope: 1.3, ky: 0, side: L.mane.U + 2, top: L.mane.T * (1 + 0.1 * Math.sin(i * 2.1 + 1)) }; }, ls = [], t = t0, pts = [], k;
            for (k = 0; k < nS; k++) ls.push(pr(k));
            sizeLinks(ls, gM);
            var step = ls[0].next; // = nx
            for (k = 0; k <= nS; k++) { pts.push([sg * A * Math.cos(t), zc - Bz * Math.sin(t)]); var arc = 0; while (arc < step && t < 3) { arc += 0.004 * Math.hypot(A * Math.sin(t), Bz * Math.cos(t)); t += 0.004; } }
            var th = pts.slice(0, nS).map(function (q, j) { return Math.atan2(pts[j + 1][0] - q[0], pts[j + 1][1] - q[1]); });
            var LL = foreLeg(ls, gM, { x: pts[0][0], z: pts[0][1], turn: th[0] });
            LL.chain = runLinks(ls, pts[0][0], pts[0][1], th[0], function (i) { var d = th[i] - th[i - 1]; return d - TAU * Math.round(d / TAU); });
            LL.bends = LL.chain.map(function (c) { return c.bend; });
            L.mane[sg > 0 ? 'R' : 'L'] = LL;
          });
        }
        L.r0 = 35.6; L.end = L.r0 + L.links[0].from; L.joint0 = hitch(L.links[0].from, L.links[0].r, g, 0);
        L.chain = runLinks(L.links, 0, -L.r0, Math.PI, function (i) { return -0.2 * p.curl / 100 * Math.min(0.5 + i * 0.25, 1); });
        return L;
      }

      // Builds the lion as it is shown. draft: a coarse one for the wardrobe pictures and for while a slider is held.
      function buildLion(p, draft) {
        var L = layout(p), g = L.g, R = new Rig(draft ? 1.5 : 0.8), S = new Rig(draft ? 1.2 : 0.65), fine = draft ? 1.1 : 0.6, i, hk = L.hk, ck = L.ck;
        function paint(k) { return COLORS[Math.round(p[k])][1]; }
        function col(slot, trim) { return itemColor(WARDROBE, p, slot, trim); }
        function skin(b, t) { var at = R.bones[b].at; return function (x, y, z) { return at(x, y, z) - t; }; }
        var base = [p.size, p.gap, p.headSize, p.chub, draft ? 1 : 0].join(','), coat = Math.round(p.coat), fur = paint('fur'), mark = paint('mark'), bw = 21 * ck + 3, TOP = 28;
        function key() { R.key = [base].concat(Array.prototype.slice.call(arguments).map(function (k) { return p[k]; })).join(','); }

        // ---- body: chest, waist and rump, ball joints on the bed, seams leaning back ----
        var chestF = any([ell([0, 13, 2], [15.4 * ck, 13, 15]), cap([0, 18, 2], [0, CHIN - 1, HZ - 1], 11.4 * ck, 9.4)], 6);
        var backF = any([cap([0, 13, -4], [0, 13, -26], 12.8 * ck, 13.4 * ck), ell([0, 13, -12], [15.6 * ck, 13, 13]), ell([0, 13.6, -27], [16.4 * ck, 14, 15.6]), cap([0, 9, -28], [0, 9, -L.end - 2], 9.4 * ck, 8.4)], 6), bodyF = any([chestF, backF], 6);
        function seam(n, side) { var z0 = L.seams[n]; return function (x, y, z) { var w = y - 2.8; return (g / 2 + 0.008 * Math.sqrt(x * x + w * w) - side * (z - z0 + LEAN * Math.max(y - 3, 0))) * 0.93; }; }
        function soft(f, cuts) { return function (x, y, z) { var d = f(x, y, z); for (var i = 0; i < cuts.length; i++) d = smax(d, cuts[i](x, y, z), 1.8); return d; }; }
        function recess(s, x0, c, r, k) { k = k || 1; return function (x, y, z) { return (s * x - x0 - k * Math.max(0, Math.hypot(y - c[0], z - c[1]) - r)) / Math.sqrt(1 + k * k); }; } // k: how fast the rim opens
        function bore(s, x0, c) { return function (x, y, z) { return g + 0.34 - axle(s * x, Math.hypot(y - c[0], z - c[1]), x0); }; }
        function top(x, y) { return y - CHIN + 1; }
        function well(x, y, z) { return -Math.max(CHIN - 10 - y, Math.hypot(x, z - L.jNeck.c[2]) - 5.2); }
        var end = L.end - g / 2, tailCut = around(socket(L.joint0, L.links[0].r, g, true), Math.PI, L.r0);
        var cuts = { chest: [[seam(0, 1), -0.2], [top, 0.1], [well, 0.3]], waist: [[seam(0, -1), -0.2], [seam(1, 1), -0.2], [socket(L.joints[0], 4, g, true), 0.3], [top, 0.1]], rump: [[seam(1, -1), -0.2], [socket(L.joints[1], 4, g, true), 0.3], [tailCut, 0.3], [function (x, y, z) { return -z - end; }, 0]] };
        [-1, 1].forEach(function (s) {
          [['chest', 0, SHOULDER, 10.6], ['waist', 0, SHOULDER, 10.6], ['rump', 1, HIP, 13], ['waist', 1, HIP, 13]].forEach(function (q) { cuts[q[0]].push([recess(s, L.side[q[1]], q[2], q[0] === 'waist' ? q[3] - 1 : q[3], q[0] === 'waist' ? 1.8 : 1), 0.2]); if (q[0] !== 'waist') cuts[q[0]].push([bore(s, L.side[q[1]], q[2]), 0.3]); });
        });
        Object.keys(cuts).forEach(function (b) { R.bone(b, 0, cuts[b]); });
        key('tailSize');
        var peg = 4.9 + 1.5 - 1.84;
        R.add('chest', 'chest', soft(bodyF, [seam(0, 1)]), fur, { box: [[-bw, 0, -26], [bw, CHIN + 13, 20]], add: any([L.jNeck.post(CHIN - 10, 3.7), L.joints[0].peg(peg + 3)]) });
        R.add('waist', 'waist', soft(bodyF, [seam(0, -1), seam(1, 1)]), fur, { box: [[-bw, 0, -36], [bw, CHIN, 0]], add: L.joints[1].peg(peg) });
        R.add('rump', 'rump', any([soft(bodyF, [seam(1, -1)]), around(cuff(L.joint0, L.links[0].r, g), Math.PI, L.r0)], 1.5), fur, { box: [[-bw, 0, -L.end - 3], [bw, 40, -14]] });

        // ---- legs: each turns on an axle in the body; elbows, wrists and ankles are ball joints on the bed ----
        var fk = p.pawSize / 100;
        [['legFL', -1, 0], ['legFR', 1, 0], ['legHL', -1, 1], ['legHR', 1, 1]].forEach(function (q) {
          var id = q[0], s = q[1], hind = q[2], x0 = L.side[hind], c = hind ? HIP : SHOULDER, X = x0 + (hind ? 6 : 5.6), LL = L.limbs[id.slice(3)], end = LL.links.length - 1, foot = LL.links[end], zf = foot.from + (hind ? 5.6 : 6.4);
          var upper = hind ? ell([X - 0.4, c[0] + 1, c[1]], [6.6, 13.6, 12.6]) : any([ell([X - 0.6, c[0], c[1]], [6, 9.6, 8.4]), path([[X - 0.2, 11, 5, 5.8], [X + 0.6, 6.4, 8.6, 5.6]])], 1.5);
          var f = function (x, y, z) { return smin(upper(s * x, y, z), LL.host(x, y, z), 2); };
          var box = { box: [[Math.min(s * (x0 - 8), s * (X + 14)), 0, hind ? -43 : -8], [Math.max(s * (x0 - 8), s * (X + 14)), hind ? 31 : 28, hind ? -4 : 16]], cell: draft ? 1.2 : 0.65 };
          R.bone(id, 0, [[function (x) { return x0 + g + 0.2 - s * x; }, 0]].concat(LL.cuts));
          key();
          R.add(id, id, f, fur, Object.assign({ reach: 0.5, avoid: [['chest', g + 0.2], ['waist', g + 0.2], ['rump', g + 0.2]].concat(hind ? [[id.replace('H', 'F'), 1]] : []), add: function (x, y, z) { return Math.max(axle(s * x, Math.hypot(y - c[0], z - c[1]), x0), s * x - x0 - 3); } }, box));
          var at = R.bones[id].at, thin = Object.assign({}, box, { cell: fine, reach: 1.4, avoid: [['chest', 1], ['waist', 1], ['rump', 1]] });
          if (coat === 1) R.add(id, id + 'marks', function (x, y, z) { return Math.max(at(x, y, z) - 0.4, Math.min(Math.abs(y - c[0] - 0.12 * (z - c[1]) - 0.5), Math.abs(y - c[0] - 5.4 - 0.12 * (z - c[1]))) - 1.1, X - s * x, Math.abs(z - c[1]) - 6); }, mark, thin);
          if (p.pins >= 1) R.add(id, id + 'pin', function (x, y, z) { return Math.max(Math.hypot(y - 5.4, z - LL.chain[0].z) - 1.4, at(x, y, z) - 0.6, X - s * x); }, paint('pin'), thin);
          // the paw, drawn along its own +z: a round foot with four toes and little claws
          var toes = [], tips = [], stub = linkBody(Object.assign({}, foot, { to: zf + 4 }), true, 0.1);
          [-1.5, -0.5, 0.5, 1.5].forEach(function (t) {
            var tx = t * 2.7 * fk, tz = zf + (4.6 - Math.abs(t) * 1.2) * fk;
            toes.push(cap([t * 2 * fk, 3.8 * fk, zf - 1], [tx, 2.7 * fk, tz], 2.6 * fk, 2.3 * fk));
            tips.push(ell([tx, 1.5 * fk, tz + 1.6 * fk], [1.35 * fk, 1.4 * fk, 1.25 * fk]));
          });
          var paw = any([function (x, y, z) { return Math.max(stub(x, y, z), z - zf - 2); }, ell([0, 3.4, zf - 1], [5.8 * fk, 4.9 * fk, 6.2 * fk])].concat(toes), 0.8);
          foot.to = zf + 8 * fk + 2; foot.side = 8 * fk;
          var sock = (coat === 3 || coat === 4) && !p.paws;
          buildLinks(S, LL.links, {
            g: g, id: id + '_', fine: fine, color: function (i) { return i === end && sock ? mark : fur; }, key: function (i) { return [base, hind, i === end ? p.pawSize : ''].join(','); },
            shape: function (a, i, tip) { return tip ? paw : null; },
            deco: function (a, i, d) {
              if (!d.tip) return;
              var bx = { box: [[-14, 0, -1], [14, 16, foot.to + 6]], cell: fine, reach: 1.4 };
              S.key += '|' + p.paws;
              if (Math.round(p.paws) !== 2) S.add(d.id, d.id + 'toes', any(tips), paint('nose'), bx);
              var cc = LL.chain[end], cs = Math.cos(cc.turn), sn = Math.sin(cc.turn); // boots and socks stay clear of the body, which is drawn in the animal's own frame
              S.bones[d.id + 'W'] = { at: function (x, y, z) { var X = x * cs + z * sn + cc.x, Z = z * cs - x * sn + cc.z; return Math.min(R.bones.chest.at(X, y, Z), R.bones.waist.at(X, y, Z), R.bones.rump.at(X, y, Z)); } };
              pawWear(p, { bones: S.bones, key: S.key, add: function (b, name, F, color, o) { S.add(b, name, F, color, o); } }, d.id, s, { px: 0, pz: zf, hind: hind, fk: fk, top: 9, box: bx, col: col, fine: fine, avoid: [[d.id + 'W', g + 0.3]] });
            }
          });
          placeLinks(R, S, id + '_', LL.chain, function (n) { return n.replace(/^paw(..)_\d/, 'paw$1').replace(/_\dtoes$/, 'toes'); });
        });

        // ---- head ----
        var W = 24 * hk + 4, chk = p.cheeks / 100, ex = 9.6 * hk * p.eyeGap / 100, ey = CHIN + 15.6 * hk, es = p.eyeSize / 100 * 1.02 * hk, my = CHIN + 7 * hk, ear = Math.round(p.ears), ek = p.earSize / 100 * hk;
        var headF = any([ell([0, CHIN + 17.6 * hk, HZ - 1], [20 * hk, 16.4 * hk, 16.4 * hk]), ell([0, CHIN + 10.4 * hk, HZ], [(19.6 + 2.6 * chk) * hk, 12 * hk, 15 * hk]), ell([0, my + 1.2 * hk, HZ + 11 * hk], [9.4 * hk, 6.6 * hk, 6.8 * hk])], 5);
        var puffs = [-1, 1].map(function (s) { return ell([s * 3.5 * hk, my + 1.7 * hk, HZ + 15.6 * hk], [4.7 * hk, 3.7 * hk, 3.5 * hk]); }), tufts = [];
        if (p.ruff >= 1) [-1, 1].forEach(function (s) { [[13.4, 4.4], [8.4, 4.8]].forEach(function (q) { tufts.push(cap([s * 17.4 * hk, CHIN + q[0] * hk, HZ - 1], [s * (19.4 + q[1] + 2 * chk) * hk, CHIN + (q[0] + 0.6) * hk, HZ - 2], 4 * hk, 0.9 * hk)); }); });
        headF = any([headF, any(puffs, 0.7)].concat(tufts), 1.4);
        function up(f) { return function (x, y, z) { return f(x, y - CHIN, z); }; } // from a link's own height (bed at 0) to the head's (bed at CHIN)
        var maneCuts = [], bosses = [];
        if (L.mane) ['R', 'L'].forEach(function (k, n) {
          var M = L.mane[k], a = M.links[0], at = M.chain[0], w = a.r + L.mane.g + 2.2, sg = n ? -1 : 1;
          M.cuts.forEach(function (q) { maneCuts.push([up(q[0]), q[1]]); });
          bosses.push(any([up(M.host), cap([sg * 8 * hk, CHIN + w * 0.76, at.z], [at.x, CHIN + w * 0.76, at.z], w)], 1.5));
        });
        R.bone('head', CHIN, [[L.jNeck.cut, 0.3]].concat(maneCuts));
        // ears: round plates, a little cupped, leaning out (they peek out of the mane)
        function round2(f, r) { return function (x, y) { return f(x, y) - r; }; }
        var pointy = round2(poly2([[-5.4, -4], [5.4, -4], [5.9, 2.6], [3.8, 9.4], [0.2, 13.8], [-3.6, 8.4], [-5.9, 1.2]]), 2), rnd = ell2([0, 4.2], [6.3, 6.5]);
        var outE = ear === 4 ? pointy : rnd, eck = ek * [1, 1.32, 0.76, 1, 1][ear], inE = function (x, y) { return outE(x, y) + 2.2; };
        function earOf(f) { return function (x, y, z) { return f(Math.abs(x), y, z); }; }
        var earAt = [14.4 * hk, CHIN + 26.6 * hk, HZ - 2.4 * hk], tiltE = -26;
        var plates = [put(slab(outE, 2.5, 1.7), earAt, tiltE, eck)];
        if (ear === 3) plates.push(put(path([[0, 9, 0, 2.4], [0.4, 14, 0, 1.8], [1.6, 17.6, 0, 0.9]]), earAt, tiltE, eck)); // a little tuft on the tip
        key('cheeks', 'ruff', 'ears', 'earSize');
        R.add('head', 'head', any([headF, earOf(any(plates, 0.8))].concat(bosses), 1.2), fur, { box: [[-W - 8, CHIN, HZ - 21 * hk], [W + 8, L.top + 30 * hk, HZ + 24 * hk]] });
        var headAt = R.bones.head.at;
        var WM = 36 * hk + 6, big = { box: [[-WM, CHIN, HZ - 30 * hk], [WM, L.top + 32 * hk, HZ + 22 * hk]], cell: fine, reach: 1.3 };
        R.add('head', 'earLining', less(earOf(put(function (x, y, z) { return Math.max(slab(inE, 3, 0.5)(x, y, z), 1 - z); }, earAt, tiltE, eck)), function (x, y, z) { return headF(x, y, z) - 0.8; }), paint('nose'), big);

        // ---- mane: a shaggy ring of tufts round the face, orange, its own colour ----
        var maneSt = Math.round(p.mane), mk = p.maneSize / 100, maneOn = maneSt < 4;
        if (L.mane) {
          var gm = L.mane.g, mkey = [base, p.maneSize, p.maneSegs, p.cheeks, p.ruff, p.ears, p.earSize].join(',');
          ['R', 'L'].forEach(function (k, n) {
            var M = L.mane[k], sg = n ? -1 : 1, id = 'mane' + k + '_';
            buildLinks(S, M.links, {
              g: L.mane.g, id: id, fine: fine, color: function () { return paint('maneColor'); }, key: function (i) { return mkey + ',' + k + i; },
              shape: function (a, i, tip) {
                var core = linkBody(a, tip), U = L.mane.U;
                return any([core, function (x, y, z) { var u = -sg * x, hu = a.top * (1 - 0.62 * Math.pow(clamp(u / U, 0, 1), 1.25)); return Math.max(0.6 - u, u - U, (y - hu) * 0.85, -y, Math.abs(z - (a.from + a.to) / 2) - (a.to - a.from) / 2 - 0.4); }], 1.2);
              },
              cuts: function (a, i) {
                var out = [], c = Math.cos(M.chain[i].turn), s = Math.sin(M.chain[i].turn), at = M.chain[i], at0 = headAt, nx = M.bends[i + 1], hf = M.bends[i] / 2, he = nx === undefined ? 0 : nx / 2;
                // the faces between blades are tilted to half the bend of the joint, so they lie parallel when the chain is curled and swing either way from there
                if (i) out.push([function (x, y, z) { return (a.from + gm / 2 + 0.0) * Math.cos(hf) + x * Math.sin(hf) - z * Math.cos(hf); }, 0]);
                if (he) out.push([function (x, y, z) { return x * Math.sin(he) + (z - a.to + gm / 2 + 0.0) * Math.cos(he); }, 0]);
                if (i) out.push([function (x, y, z) { return gm + 0.9 - at0(x * c + z * s + at.x, y + CHIN, z * c - x * s + at.z); }, 0]);
                return out;
              }
            });
            S.entries.forEach(function (e) {
              if (e.bone.indexOf(id) !== 0) return;
              var t = placeRing(e.tris, M.chain[+e.bone.slice(id.length)]), o = new Float32Array(t.length);
              for (var j = 0; j < t.length; j += 3) { o[j] = t[j]; o[j + 1] = t[j + 1] + CHIN; o[j + 2] = t[j + 2]; }
              o.idx = t.idx; R.entries.push({ bone: e.bone, name: e.name, tris: o, color: e.color });
            });
          });
        }
        if (maneOn) {
          key('mane', 'maneSize', 'cheeks', 'ears', 'earSize');
          var ys = CHIN + 15.4 * hk, zs = HZ - 4 * hk, wild = maneSt === 1, cub = maneSt === 2, rk = (cub ? 0.8 : wild ? 1.04 : 1) * mk * hk, nT = wild ? 13 : cub ? 15 : 17, amp = (wild ? 4.4 : cub ? 1.8 : 3.2) * mk;
          R.add('head', 'mane', function (x, y, z) {
            var dx = x, dy = y - ys, dz = z - zs, q = Math.sqrt(dx * dx / (28 * 28) + dy * dy / (24 * 24) + dz * dz / (20.5 * 20.5)) / rk, d = (q - 1) * 16 * rk, th = Math.atan2(dy, dx);
            var u = th * nT / TAU + 0.42 * dz / (19 * hk) + 0.5 * (dy < 0 ? 0.5 : 0), w = Math.abs(((u % 1) + 1) % 1 - 0.5) * 2; // 0 at the middle of a tuft
            d += amp * (w - 0.45) * Math.min(1, Math.max(0, q - 0.5) * 2.2);
            if (maneSt === 3) d = Math.max(d, Math.abs(x) - 7.5 * hk - Math.max(0, dy) * 0.12);
            var ed = (Math.hypot(dx / (17.2 * hk), dy / (14.8 * hk)) - 1) * 13 * hk; // the face shows through
            return Math.max(d, Math.min(-ed, z - zs - 0.5 * hk), CHIN - y);
          }, paint('maneColor'), { box: [[-WM - 4, CHIN, HZ - 34 * hk], [WM + 4, L.top + 18 * hk, HZ + 24 * hk]], cell: draft ? 1.1 : 0.6, reach: 0.55 });
        }
        function near(y0, y1, x) { return { box: [[-(x || W), y0, 0], [x || W, y1, 40]], cell: draft ? 0.8 : 0.45, reach: 1.2 }; }

        // ---- coat: thin raised layers ----
        function layer(bone, name, m, box) { var at = R.bones[bone].at; R.add(bone, name, function (x, y, z) { return Math.max(at(x, y, z) - 0.45, m(x, y, z)); }, mark, Object.assign({ cell: fine, reach: 1.4 }, box)); }
        var hatOn = Math.round(p.hat), HB = { box: big.box, cell: fine }, eyes0 = function (x, y, z) { return z < 4 ? -9 : Math.hypot((Math.abs(x) - ex) / 0.92, y - ey) < 6.6 * es ? 9 : -9; };
        if (coat) {
          key('coat', 'cheeks', 'ruff', 'ears', 'earSize', 'eyeGap', 'eyeSize', 'tailSize');
          var BB = { box: [[-bw, 4, -L.end - 2], [bw, CHIN, 20]] };
          if (coat === 1) {
            layer('head', 'headMarks', function (x, y, z) {
              var a = Math.abs(x), brow = Math.max(Math.min(a - 1.2, Math.abs(a - 5.2 * hk) - 1.1) , CHIN + 24.6 * hk + 0.12 * a * a / hk * 0.6 - y, 2 - z), side = Math.max(Math.min(Math.abs(y - CHIN - 14.6 * hk), Math.abs(y - CHIN - 9.6 * hk)) - 1.1, 15.2 * hk - a, Math.abs(z - HZ - 2) - 7);
              return Math.max(Math.min(brow, side), CHIN + 5 - y, y - L.top - 1, eyes0(x, y, z));
            }, HB);
            ['chest', 'waist', 'rump'].forEach(function (b, n) { layer(b, b + 'Marks', function (x, y, z) { var c = [[1, 8], [-8.5, -14.5], [-22, -28, -34]][n], m = 9; c.forEach(function (z0) { m = Math.min(m, Math.abs(z - z0) - 1.4); }); return Math.max(m, 12 - y, y - CHIN + 2.5, n ? -9 : 0.2 - z); }, BB); });
          } else if (coat === 2) {
            layer('head', 'headMarks', function (x, y, z) { return Math.max(Math.min(Math.hypot(x - 12 * hk, y - CHIN - 24 * hk, z - HZ - 7) - 9 * hk, Math.hypot(x + 13 * hk, y - CHIN - 26 * hk, z - HZ + 8) - 10 * hk), y - L.top - 1, eyes0(x, y, z)); }, HB);
            layer('chest', 'chestMarks', function (x, y, z) { return Math.max(Math.hypot(x + 10, y - 22, z - 4) - 8, y - CHIN + 2); }, BB);
            layer('waist', 'waistMarks', function (x, y, z) { return Math.hypot(x - 9, y - 22, z + 12) - 7.6; }, BB); layer('rump', 'rumpMarks', function (x, y, z) { return Math.hypot(x + 4, y - 22, z + 30) - 8; }, BB);
          } else if (coat === 3) layer('head', 'headMarks', function (x, y, z) { return Math.max(Math.hypot(x / 1.15, y - CHIN - 9.4 * hk, 0) - 8.4 * hk, 6 - z, CHIN + 1.4 - y, eyes0(x, y, z)); }, HB);
          else if (coat === 5) {
            layer('head', 'headMarks', function (x, y, z) { var a = Math.abs(x); return Math.max(Math.min(Math.hypot(a - 4.6 * hk, y - CHIN - 28 * hk) - 1.7, Math.hypot(x, y - CHIN - 25 * hk) - 1.5, Math.hypot(y - CHIN - 14 * hk, z - HZ) - 1.7, Math.hypot(y - CHIN - 9 * hk, z - HZ + 5) - 1.7), y - L.top - 1, z < 2 && a < 12 * hk ? 9 : -9); }, HB);
            ['chest', 'waist', 'rump'].forEach(function (b, n) { layer(b, b + 'Marks', function (x, y, z) { var m = 9; [[[7, 24, 0], [11, 19, 8]], [[6.5, 25, -11], [13, 19, -10]], [[4.4, 26.5, -29], [10.4, 22, -33], [3, 21, -40]]][n].forEach(function (q) { m = Math.min(m, Math.hypot(Math.abs(x) - q[0], y - q[1], z - q[2]) - 2.6); }); return m; }, BB); });
          }
        }
        // ---- beard: tufts down the front of the chest, under the mane ----
        var beard = Math.round(p.beard);
        if (beard) {
          var ln = [0, 10, 19][beard], pts = [[-9, CHIN + 1], [9, CHIN + 1]], nb = beard === 2 ? 6 : 5, kk;
          for (kk = 0; kk <= nb; kk++) { var bx0 = 9 - kk * 18 / nb, lg = ln * (1 - 0.5 * Math.pow(Math.abs(bx0) / 9, 1.5)); pts.push([bx0, CHIN - 1 - lg]); if (kk < nb) pts.push([bx0 - 9 / nb, CHIN - 1 - lg * 0.55]); }
          var beardF = poly2(pts);
          key('beard');
          R.add('chest', 'beard', (function (at) { return function (x, y, z) { return Math.max(at(x, y, z) - 2.3, beardF(x / ck, y), 3 - z, y - CHIN + 1.2); }; })(R.bones.chest.at), paint('maneColor'), { box: [[-bw, 4, 0], [bw, CHIN, 26]], cell: draft ? 1 : 0.55, reach: 0.6, avoid: [['legFL', g + 0.6], ['legFR', g + 0.6], ['head', g + 0.6]] });
        }

        // ---- face ----
        key('eyes', 'eyeSize', 'eyeGap', 'cheeks');
        var st = Math.round(p.eyes), eyes = eyeShapes(R, st, ex, ey, es), eb = near(ey - 9 * es, ey + 10 * es);
        var rims = [-1, 1].filter(function (s) { return st === 0 || (st === 3 && s < 0); }).map(function (s) { return R.onFront('head', ell([0, 0, 0], [5 * es, 5.6 * es, 0.9]), s * ex, ey, 0); });
        if (rims.length) R.add('head', 'eyeWhites', any(rims), paint('iris'), eb);
        R.add('head', 'eyes', any(eyes.ink), '#24222c', eb);
        if (eyes.shine.length) R.add('head', 'shine', any(eyes.shine), '#ffffff', eb);
        if (p.brows >= 1) R.add('head', 'brows', any([-1, 1].map(function (s) { return R.onFront('head', ell([0, 0, 0], [2.7 * hk, 1 * hk, 0.9]), s * ex * 0.92, ey + 8.4 * hk, -s * 8); })), coat ? mark : mix(fur, '#ffffff', 0.25), near(ey, ey + 13 * hk));
        key('mouth', 'cheeks');
        var mouth = Math.round(p.mouth), dark = mix(fur, '#3a1c14', 0.55), nf = R.front('head', 0, my + 4 * hk);
        R.add('head', 'nose', R.onFront('head', pillow(poly2([[-2.7, 1.5], [2.7, 1.5], [2.4, 0.2], [0.7, -1.7], [-0.7, -1.7], [-2.4, 0.2]]), 0.7, 1.1), 0, my + 5 * hk, 0, hk * 1.1, 0.3), paint('nose'), near(my, my + 10 * hk, 7));
        if (mouth) {
          var arc = [];
          for (i = -8; i <= 8; i++) { var u = Math.abs(i) / 8 * 4.9 * hk, yy = my - 0.6 * hk - 1.5 * hk * Math.sin(Math.min(u / (3.6 * hk), 1.36) * Math.PI) * 0.8 + 0.6 * hk; arc.push([i / 8 * 4.9 * hk, yy, R.front('head', i / 8 * 4.9 * hk, yy).p[2], 0.5]); }
          if (mouth >= 2 && mouth < 4) { // under the two puffs
            R.add('head', 'tongue', R.onFront('head', mouth === 2 ? function (x, y, z) { return Math.max(ell([0, 0.4 * hk, 0], [2.7 * hk, 3 * hk, 1])(x, y, z), y - 1.6 * hk); } : ell([0, -0.4 * hk, 0], [1.9 * hk, 2.7 * hk, 1.3]), 0, my - 2.2 * hk, 0), mouth === 2 ? '#d9503f' : '#f2668b', near(CHIN, my + 2 * hk, 6));
          }
          R.add('head', 'mouth', path(arc), dark, near(CHIN, my + 6 * hk, 10 * hk));
          if (mouth === 4) R.add('head', 'fangs', any([-1, 1].map(function (s) { var f = R.front('head', s * 2.4 * hk, my - 2.2 * hk).p[2]; return cap([s * 2.4 * hk, my - 1.2 * hk, f], [s * 2.4 * hk, my - 3.2 * hk, f + 0.2], 0.95 * hk, 0.5 * hk); })), '#ffffff', near(CHIN, my + 2, 8));
        }
        if (p.whiskers >= 1) R.add('head', 'whiskers', any([].concat.apply([], [-1, 1].map(function (s) {
          return [[4.4, 6.8], [2, 2.2], [-0.4, -2.2]].map(function (q) { var pts = []; for (var k = 0; k <= 4; k++) { var x = s * (8.6 + k * 1.75) * hk, y = my + lerp(q[0], q[1], k / 4) * hk; pts.push([x, y, R.front('head', x, y).p[2] + 0.1, 0.62]); } return path(pts); });
        }))), Math.round(p.whiskers) === 2 ? '#ffffff' : mix(fur, '#ffffff', 0.3), near(CHIN, my + 12 * hk));
        if (p.blush >= 1) R.add('head', 'blush', any([-1, 1].map(function (s) { return R.onFront('head', ell([0, 0, 0], [2.6 * hk, 1.7 * hk, 0.75]), s * 13 * hk, ey - 6.6 * hk, 0); })), '#ff8f9f', near(ey - 12 * hk, ey));

        // ---- tail ----
        var last = L.links.length - 1, kind = Math.round(p.tailTip), kk = [2, 2, 0, 1, 4][kind], tk = p.tailSize / 100, tt = tk * (kind === 1 ? 1.35 : 1);
        buildLinks(S, L.links, {
          g: g, id: 'link', fine: fine, color: function (i) { return i === last ? paint('tipColor') : fur; }, key: function (i) { return [base, p.links, p.tailSize, i === last ? kind : 0].join(','); },
          shape: function (a, i, tip) {
            if (!tip || !kk) return tip ? function (x, y, z) { return ell([0, a.h * 0.46, a.from + 7 * tk], [a.w * 1.1, a.h * 0.6, 8.6 * tk])(x, y, z); } : null;
            var c = a.from;
            if (kk === 1) return function (x, y, z) { var u = clamp((z - c) / (a.len), 0, 1), w = a.w * (1 - 0.8 * Math.pow(u, 1.4)); return (Math.hypot(x / w, (y - w * 0.8) / (w * 1.05)) - 1) * w * 0.85; };
            if (kk === 2) return any([ell([0, 5.4 * tt, c + 6.4 * tt], [5.6 * tt, 5.6 * tt, 7.6 * tt])].concat([[-4.8, 10.5], [-2.4, 14.5], [0, 18], [2.4, 14.5], [4.8, 10.5]].map(function (q) { return cap([q[0] * 0.5 * tt, 5.4 * tt, c + 5 * tt], [q[0] * 1.2 * tt, 4 * tt, c + q[1] * tt], 3.4 * tt, 0.9 * tt); })), 1.4);
            if (kind === 3) return function (x, y, z) { return ell([0, 7.4 * tk, c + 7.6 * tk], [8.6 * tk, 8.4 * tk, 8.6 * tk])(x, y, z) - 0.5 * Math.cos(x * 1.5) * Math.cos(y * 1.5) * Math.cos(z * 1.5); };
            return any([linkBody(Object.assign({}, a, { to: c + 7 }), true), put(pillow(heart2(8), 1.4, 2.2), [0, 3.6, c + 8.5 * tk], 0, tk, -90)], 1);
          },
          deco: function (a, i, c) {
            if (!c.tip && (coat === 1 || coat === 5)) { S.key += '|' + coat; S.add(c.id, 'marks' + (i + 1), function (x, y, z) { return Math.max(c.at(x, y, z) - 0.45, coat === 1 ? Math.abs(z - c.mid) - 1.4 : Math.hypot(Math.abs(x) - a.w * 0.6, y - a.h * 0.8, z - c.mid) - 2.1, a.h * 0.25 - y); }, mark, Object.assign({}, c.box, { reach: 1.4, under: 0.1 })); }
            tailWear(p, S, c.id, i, a, last, { col: col, fine: fine, mid: c.mid, top: c.top(c.mid) });
          }
        });
        placeLinks(R, S, 'link', L.chain);

        // ---- wardrobe ----
        function onTop(b, z) { var y = 44; while (y > 0 && R.bones[b].at(0, y, z) > 0) y -= 0.1; return y; }
        var o = { col: col, skin: skin, fine: fine, draft: draft, key: key, onTop: onTop, seat: { bone: 'rump', z: -31 } };
        L.eye = [ex, ey]; L.temple = 19 * hk;
        wearHead(p, R, L, o);
        key('neck', 'beard', 'saddle');
        wearNeck(p, R, { bone: 'chest', y: CHIN - 5, z: 2, lift: beard ? 1.2 : 0, box: { box: [[-22, 14, -12], [22, CHIN + 1, 28]], cell: fine + 0.1, reach: 0.9, avoid: [['head', g + 1], ['legFL', g + 0.6], ['legFR', g + 0.6], ['waist', g + 0.6]] } }, o);
        key('saddle', 'tailSize');
        backWear(p, R, L, o);
        if (p.hold) {
          var a = L.links[last], at = L.chain[last], out = lerp(a.from, a.to, 0.5);
          key('hold', 'holdSize', 'curl', 'links', 'tailSize', 'tailTip');
          tailHold(p, R, L, last, out, o);
        }
        return { rig: R, L: L };
      }
