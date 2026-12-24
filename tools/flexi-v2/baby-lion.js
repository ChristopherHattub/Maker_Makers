      // -----------------------------------------------------------------------
      // Lion: a lion cub lying down, printed in one piece as it lies. Chest, waist ring, rump, legs and a linked tail turn on joints on the bed; the head,
      // with its mane of overlapping locks, turns on a ball that leans out of the chest. The mane can also come in jointed segments.
      // -----------------------------------------------------------------------
      var WARDROBE = [RACK.hat, RACK.eyewear, RACK.neck, RACK.saddle, RACK.paws, RACK.tailwear, { id: 'hold', label: 'Tail holds', items: [['Nothing']].concat(RACK.hold.items.slice(1)) }];
      var EARS = ['Round', 'Big round', 'Small', 'Tufted', 'Pointy'], COATS = ['Plain', 'Tiger stripes', 'Patches', 'Dark muzzle', 'Dark socks', 'Cub spots'], MANES = ['Lion locks', 'Wild', 'Cub fluff', 'Mohawk', 'None (lioness)', 'Jointed segments'], BEARDS = ['None', 'Short', 'Long'];
      var MOUTHS = ['None', 'Smile', 'Open', 'Tongue out', 'Tiny fangs'], TAILS = ['Lion tuft', 'Big tuft', 'Rounded', 'Pointed', 'Heart'];

      // Sizes for the current sliders, in mm at 100% size. Everything stands on y = 0.
      var HIP = [14.4, -31], SHOULDER = [13, 4], LEAN = 30 * TAU / 360, AX = [0, Math.cos(LEAN), Math.sin(LEAN)], BY = 14.2; // leg axles: y and z; the way the neck leans, from upright; the middle of the body
      function layout(p) {
        var g = p.gap / (p.size / 100), hk = p.headSize / 100, ck = p.chub / 100, wide = Math.max(g - 0.4, 0), L = { g: g, hk: hk, ck: ck, links: [] }, i; // wide: a looser fit needs deeper sockets
        L.seams = [-6.5, -18.5]; L.joints = L.seams.map(function (z) { return hitch(z, 4.8, g, 2.4 * wide); });
        L.ball = [0, 34, 6]; // the neck's ball
        L.jNeck = ballPin(L.ball, [0, -AX[1], -AX[2]], 6.4, 3.3, g, 0.28);
        L.neck = [0, L.ball[1] - 7.6 * AX[1], L.ball[2] - 7.6 * AX[2]]; // where the head turns against the chest
        L.head = [0, L.ball[1] + 11.6 * hk, L.ball[2] + 8 * hk]; // the middle of the head
        L.reach = 24.8 + (p.neck ? 3 : 0); // the chest stays inside a ball of this size about the neck joint and the beard outside it, so the head turns freely
        L.hr = [21 * hk, 18 * hk, 17 * hk]; L.hc = [0, L.head[1] + 2 * hk, L.head[2] - 1 * hk]; L.top = L.head[1] + 20.5 * hk; L.chin = L.head[1] - 20 * hk;
        L.side = [9.6 * ck, 10.4 * ck];
        var n = Math.round(p.links), tk = p.tailSize / 100;
        for (i = 0; i < n; i++) { var t = i / Math.max(n - 1, 1); L.links.push({ r: clamp(lerp(4.45, 4.1, t) * Math.sqrt(Math.max(tk, 1)), 3.9, 4.45), w: lerp(7, 6.3, t) * tk, h: lerp(12.8, 12.4, t) * tk, len: (i === n - 1 ? [21, 27, 17, 15, 14][Math.round(p.tailTip)] : 14) * tk, wall: 2.6, slope: 0.5 }); }
        sizeLinks(L.links, g);
        L.limbs = {}; // front legs: a forearm and a paw, hind legs: a shin and a paw
        [['FL', -1, 0], ['FR', 1, 0], ['HL', -1, 1], ['HR', 1, 1]].forEach(function (q) {
          var hind = q[2], x = L.side[hind] + (hind ? 9.6 : 6.8), paw = { r: 3.3 + 3.4 * wide, w: 6.1, h: 10, len: 9, slope: 0.4 };
          L.limbs[q[0]] = foreLeg(hind ? [{ r: 3.2 + 2 * wide, w: 5.9, h: 10, wall: 3.6, slope: 0.4 }, paw] : [{ r: 3.2 + 2 * wide, w: 5.9, h: 10, wall: 7, slope: 0.4 }, paw], g, { x: q[1] * x, z: hind ? -27 : 10, turn: q[1] * (hind ? 0.3 : 0.05) });
        });
        L.r0 = 43; L.end = L.r0 + L.links[0].from; L.joint0 = hitch(L.links[0].from, L.links[0].r, g, 0);
        L.chain = runLinks(L.links, 0, -L.r0, Math.PI, function (i) { return -0.2 * p.curl / 100 * Math.min(0.5 + i * 0.25, 1); });
        return L;
      }

      // ---- The mane, drawn about the middle of the head at 100% ----
      // a: the way round the face, 0 at the top and PI under the chin, the same on both sides; q: how far back from the face, 0 at the hairline; up: height above the form.
      // Above and beside the face the form is an egg round the head, under the chin a beard hanging in front of the chest.
      function maneForm(k, beard) {
        var c = [0, 1, -4], r = [23.5 * k, 23 * k, 20.5 * k];
        return function (a, q, up) {
          var v = 0.84 + 0.8 * q, s = Math.sin(v), d = [s * Math.sin(a), s * Math.cos(a), Math.cos(v)], n = [d[0] / r[0], d[1] / r[1], d[2] / r[2]], l = Math.hypot(n[0], n[1], n[2]), b = clamp((a - 1.8) / 0.75, 0, 1), w = Math.PI - a;
          b = b * b * (3 - 2 * b);
          var P = [0, 1, 2].map(function (i) { return c[i] + r[i] * d[i] + n[i] / l * up; }), x = 17.5 * w / 0.95 * (1 - 0.12 * q), B = [x, -15 - 15 * beard * Math.max(q * 0.72 + 0.02, 0) + 0.42 * Math.abs(x), 12.2 - 2 * q - 0.02 * x * x + up];
          return [0, 1, 2].map(function (i) { return P[i] + (B[i] - P[i]) * b; });
        };
      }
      // Rows of locks: [root, tip, how many on a side, half width, half height, how far the tips stand off]
      function maneLocks(st, k, beard) {
        var rows = st === 1 ? [[0, 1.1, 7, 5.2, 4, 8], [0.5, 1.6, 7, 5.4, 4, 8.4], [1.1, 2.3, 6, 5.6, 4, 7], [1.8, 2.8, 4, 5.4, 3.6, 5]]
          : st === 2 ? [[0, 0.7, 9, 4.2, 3.2, 4.2], [0.4, 1.1, 9, 4.4, 3.2, 4.2], [0.8, 1.5, 8, 4.6, 3, 3.6], [1.3, 2.1, 6, 4.6, 2.8, 2], [1.9, 2.7, 4, 4.6, 2.8, 1.6]]
            : [[-0.06, 0.96, 9, 4.3, 3.6, 5], [0.36, 1.42, 9, 4.7, 3.8, 6.4], [0.86, 1.86, 8, 5, 3.8, 6], [1.45, 2.36, 6, 5.4, 3.6, 4], [2.05, 2.8, 4, 5.4, 3.2, 2.4]];
        var F = maneForm(k, Math.max(beard, 0.4)), out = [];
        function add(q, a, belly) {
            var sw = Math.min(a + 0.34 * Math.sin(a), Math.PI), A = F(a, q[0], -0.4), B = F(sw, q[1], q[5] * k), M = F(a + (sw - a) * 0.3, (q[0] + q[1]) / 2, (belly || 2.6) * k), m0 = F(a, (q[0] + q[1]) / 2, 0), m1 = F(a, (q[0] + q[1]) / 2, 1);
            out.push(twin(lock(A, M, B, [m1[0] - m0[0], m1[1] - m0[1], m1[2] - m0[2]], q[3] * k, q[4] * k)));
        }
        rows.forEach(function (q, n) { for (var i = 0; i <= q[2]; i++) { var a = (i + (n % 2 ? 0 : 0.5)) * Math.PI / (q[2] + 0.5); if (a < (n > 2 ? 1.95 : 2.12)) add(q, a); } });
        if (beard) [[0, 1.24, 4.9, 3.5, 2.6, [0, 7, 13.4, 18]], [0.5, 1.74, 5, 3.6, 2.4, [3.7, 10.6, 16]], [1, 2.3, 5, 3.4, 1.6, [0, 6.8]]].forEach(function (b) { // under the chin
          b[5].forEach(function (x) { add([b[0], b[1] - 0.012 * x, 0, b[2], b[3], b[4]], Math.PI - x / 17.5 * 0.95, 1.4); });
        });
        return out;
      }

      // Builds the lion as it is shown. draft: a coarse one for the wardrobe pictures and for while a slider is held.
      function buildLion(p, draft) {
        var L = layout(p), g = L.g, R = new Rig(draft ? 1.5 : 0.8), S = new Rig(draft ? 1.2 : 0.65), fine = draft ? 1.1 : 0.6, i, hk = L.hk, ck = L.ck;
        function paint(k) { return COLORS[Math.round(p[k])][1]; }
        function col(slot, trim) { return itemColor(WARDROBE, p, slot, trim); }
        function skin(b, t) { var at = R.bones[b].at; return function (x, y, z) { return at(x, y, z) - t; }; }
        var base = [p.size, p.gap, p.headSize, p.chub, draft ? 1 : 0].join(','), coat = Math.round(p.coat), fur = paint('fur'), mark = paint('mark'), bw = 20 * ck + 3;
        function key() { R.key = [base].concat(Array.prototype.slice.call(arguments).map(function (k) { return p[k]; })).join(','); }

        // ---- body: chest, waist ring and rump, ball joints on the bed ----
        var rx = 16.8 * ck, ry = 15.8 * (1 + (ck - 1) * 0.6), HI = BY + ry;
        function neckRun(y, z) { return (y - L.neck[1]) * AX[1] + (z - L.neck[2]) * AX[2]; } // how far out along the neck
        function neckOff(x, y, z) { return Math.hypot(x, (y - L.neck[1]) * AX[2] - (z - L.neck[2]) * AX[1]); }
        function neckTop(x, y, z) { return (neckRun(y, z) + g / 2 + 0.15 * neckOff(x, y, z)) * 0.98; } // falls away, so the head can rock
        function toBall(x, y, z) { return Math.hypot(x - L.ball[0], y - L.ball[1], z - L.ball[2]); }
        var chestF = smin3(any([ell([0, 13, 3], [15.4 * ck, 14, 14.6]), cap([0, 17, 1], [0, L.neck[1] + 4, L.neck[2] + 2], 13 * ck, 11.6)], 6), function (x, y, z) { return toBall(x, y, z) - L.reach + 0.2 + (p.neck ? 3 : 0); }, 2);
        function smin3(f, c, k) { return function (x, y, z) { return smax(f(x, y, z), c(x, y, z), k); }; }
        var zr = -33; // the round end of the rump
        function barrel(x, y, z) {
          var a = z < zr ? (zr - z) / 16.4 : z > -2 ? (z + 2) / 17 : 0, u = x / rx, v = (y - BY) / ry, q = Math.pow(Math.pow(Math.abs(u), 2.2) + Math.pow(Math.abs(v), 2.2), 1 / 2.2);
          return ((a ? Math.sqrt(q * q + a * a) : q) - 1) * ry * 0.94;
        }
        var stub = cap([0, 8.6, -34], [0, 8.6, -L.end - 2], 9 * ck, 8), rumpF = any([barrel, stub], 6), frontF = any([chestF, barrel], 4);
        function seam(n, side) { var z0 = L.seams[n]; return function (x, y, z) { var w = y - 2.8; return (g / 2 + 0.06 * Math.sqrt(x * x + w * w) - side * (z - z0)) * 0.98; }; }
        function soft(f, cuts) { return function (x, y, z) { var d = f(x, y, z); if (d > 8) return d; for (var i = 0; i < cuts.length; i++) d = smax(d, cuts[i](x, y, z), 2.4); return d; }; }
        function recess(s, x0, c, r, k) { return function (x, y, z) { return (s * x - x0 - k * Math.max(0, Math.hypot(y - c[0], z - c[1]) - r)) / Math.sqrt(1 + k * k); }; } // k: how fast the rim opens
        function bore(s, x0, c) { return function (x, y, z) { return g + 0.34 - axle(s * x, Math.hypot(y - c[0], z - c[1]), x0); }; }
        var end = L.end - g / 2, tailCut = around(socket(L.joint0, L.links[0].r, g, true), Math.PI, L.r0);
        var cuts = { chest: [[seam(0, 1), -0.2], [neckTop, -0.2]], waist: [[seam(0, -1), -0.2], [seam(1, 1), -0.2], [socket(L.joints[0], 4.8, g, true), 0.3]], rump: [[seam(1, -1), -0.2], [socket(L.joints[1], 4.8, g, true), 0.3], [tailCut, 0.3], [function (x, y, z) { return -z - end; }, 0]] }, round = { chest: [seam(0, 1), neckTop], waist: [seam(0, -1), seam(1, 1)], rump: [seam(1, -1)] };
        [-1, 1].forEach(function (s) {
          [['chest', 0, SHOULDER, 9.6], ['waist', 0, SHOULDER, 9.6], ['rump', 1, HIP, 12.8], ['waist', 1, HIP, 12.8]].forEach(function (q) {
            var f = recess(s, L.side[q[1]], q[2], q[0] === 'waist' ? q[3] - 1 : q[3], q[0] === 'waist' ? 1.8 : 1.3);
            cuts[q[0]].push([f, 0.2]); round[q[0]].push(f); if (q[0] !== 'waist') cuts[q[0]].push([bore(s, L.side[q[1]], q[2]), 0.3]);
          });
        });
        Object.keys(cuts).forEach(function (b) { R.bone(b, 0, cuts[b]); });
        key('tailSize', 'neck');
        var peg = 4.9 + 1.5 - 1.84;
        R.add('chest', 'chest', soft(frontF, round.chest), fur, { box: [[-bw, 0, -14], [bw, L.neck[1] + 8, 20]], add: any([L.jNeck.pin(11), L.joints[0].peg(peg + 3)]) });
        R.add('waist', 'waist', soft(barrel, round.waist), fur, { box: [[-bw, 0, -31], [bw, HI + 1, -5]], add: L.joints[1].peg(peg) });
        R.add('rump', 'rump', any([soft(rumpF, round.rump), around(cuff(L.joint0, L.links[0].r, g), Math.PI, L.r0)], 1.5), fur, { box: [[-bw, 0, -L.end - 3], [bw, HI + 2, -17]] });

        // ---- legs: each turns on an axle in the body; elbows, wrists and ankles are ball joints on the bed ----
        var fk = p.pawSize / 100, pinC = Math.round(p.pins) === 2 ? { 0: hueOf('Leaf'), 1: hueOf('Tangerine'), 2: hueOf('Cherry') } : { 0: paint('pin'), 1: paint('pin'), 2: paint('pin') };
        function hueOf(n) { return COLORS[hue(n)][1]; }
        function disc(X, c, r, w, e) { return function (x, y, z) { var a = Math.hypot(y - c[0], z - c[1]) - r + e, b = Math.abs(x - X) - w + e + 0.012 * (a + r) * (a + r); return (Math.min(Math.max(a, b), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0)) - e) * 0.92; }; } // a round shoulder, a little domed
        [['legFL', -1, 0], ['legFR', 1, 0], ['legHL', -1, 1], ['legHR', 1, 1]].forEach(function (q) {
          var id = q[0], s = q[1], hind = q[2], x0 = L.side[hind], c = hind ? HIP : SHOULDER, X = x0 + (hind ? 6 : 5.8), LL = L.limbs[id.slice(3)], end = LL.links.length - 1, foot = LL.links[end], zf = foot.from + 6.2;
          var upper = hind ? any([disc(X + 0.2, c, 12.4, 6.4, 4.6), path([[X + 1, 7.4, c[1] - 1, 6.2], [X + 2.8, 5, c[1] + 5, 5.4]])], 3) : any([disc(X + 0.4, c, 8.9, 5.8, 4), path([[X + 0.6, 10.5, 6, 6], [X + 1, 6, 9, 5.6]])], 2);
          var f = function (x, y, z) { return smin(upper(s * x, y, z), LL.host(x, y, z), 2); };
          var box = { box: [[Math.min(s * (x0 - 8), s * (X + 14)), 0, hind ? c[1] - 15 : -8], [Math.max(s * (x0 - 8), s * (X + 14)), hind ? 31 : 28, hind ? c[1] + 18 : 16]], cell: draft ? 1.2 : 0.65 };
          R.bone(id, 0, [[function (x) { return x0 + g + 0.2 - s * x; }, 0]].concat(LL.cuts));
          key();
          R.add(id, id, f, fur, Object.assign({ reach: 0.5, avoid: [['chest', g + 0.2], ['waist', g + 0.2], ['rump', g + 0.2]].concat(hind ? [[id.replace('H', 'F'), 1]] : []), add: function (x, y, z) { return Math.max(axle(s * x, Math.hypot(y - c[0], z - c[1]), x0), s * x - x0 - 3); } }, box));
          var at = R.bones[id].at, thin = Object.assign({}, box, { cell: fine, reach: 1.4, avoid: [['chest', 1], ['waist', 1], ['rump', 1]] });
          if (coat === 1) R.add(id, id + 'marks', function (x, y, z) { return Math.max(at(x, y, z) - 0.4, Math.min(Math.abs(y - c[0] - 0.12 * (z - c[1]) - 0.5), Math.abs(y - c[0] - 5.4 - 0.12 * (z - c[1]))) - 1.1, X - s * x, Math.abs(z - c[1]) - 6); }, mark, thin);
          // the paw, drawn along its own +z: a round foot with four toes
          var toes = [], tips = [], arm = linkBody(Object.assign({}, foot, { to: zf + 4 }), true, 0.1);
          [-1.5, -0.5, 0.5, 1.5].forEach(function (t) {
            var tx = t * 2.75 * fk, tz = zf + (4.4 - Math.abs(t) * 1.3) * fk;
            toes.push(ell([tx, 3.5 * fk, tz - 1.4 * fk], [2.1 * fk, 4.1 * fk, 5 * fk]));
            tips.push(ell([tx, 1.5 * fk, tz + 2.6 * fk], [1.35 * fk, 1.4 * fk, 1.25 * fk]));
          });
          var paw = any([function (x, y, z) { return Math.max(arm(x, y, z), z - zf - 2); }, any([ell([0, 4, zf - 2], [5.9 * fk, 5.4 * fk, 6 * fk])].concat(toes), 0.8)], 1.4);
          foot.to = zf + 8 * fk + 2; foot.side = 8 * fk;
          var sock = (coat === 3 || coat === 4) && !p.paws;
          buildLinks(S, LL.links, {
            g: g, id: id + '_', fine: fine, color: function (i) { return i === end && sock ? mark : fur; }, key: function (i) { return [base, hind, i === end ? p.pawSize : ''].join(','); },
            shape: function (a, i, tip) { return tip ? paw : null; },
            deco: function (a, i, d) {
              if (p.pins >= 1 && !(d.tip && p.paws)) { S.key += '|' + p.pins; S.add(d.id, d.id + 'pin', function (x, y, z) { return Math.max(Math.hypot(y - 5.2, z - a.from - 3.6) - 1.35, d.at(x, y, z) - 0.6, 2 - s * x); }, pinC[d.tip ? 1 : hind ? 2 : 0], d.box); }
              if (!d.tip) return;
              var bx = { box: [[-14, 0, -1], [14, 16, foot.to + 6]], cell: fine, reach: 1.4 };
              S.key += '|' + p.paws + p.pins + p.claws;
              if (p.claws >= 1 && Math.round(p.paws) !== 2) S.add(d.id, d.id + 'toes', any(tips), paint('nose'), bx);
              var cc = LL.chain[end], cs = Math.cos(cc.turn), sn = Math.sin(cc.turn); // boots and socks stay clear of the body, which is drawn in the animal's own frame
              S.bones[d.id + 'W'] = { at: function (x, y, z) { var X = x * cs + z * sn + cc.x, Z = z * cs - x * sn + cc.z; return Math.min(R.bones.chest.at(X, y, Z), R.bones.waist.at(X, y, Z), R.bones.rump.at(X, y, Z)); } };
              pawWear(p, { bones: S.bones, key: S.key, add: function (b, name, F, color, o) { S.add(b, name, F, color, o); } }, d.id, s, { px: 0, pz: zf, hind: hind, fk: fk, top: 9, box: bx, col: col, fine: fine, avoid: [[d.id + 'W', g + 0.3]] });
            }
          });
          placeLinks(R, S, id + '_', LL.chain, function (n) { return n.replace(/^paw(..)_\d/, 'paw$1').replace(/_\dtoes$/, 'toes').replace(/_(\d)pin$/, 'pin$1'); });
          shareLink(R, S, id + '_0', LL.chain[0]); // the beard keeps clear of the forearms
        });

        // ---- head, drawn about its middle at 100% ----
        var C = L.head, W = 24 * hk + 4, chk = p.cheeks / 100, ear = Math.round(p.ears), ek = p.earSize / 100, maneSt = Math.round(p.mane), jointed = maneSt === 5, mk = Math.max(p.maneSize, jointed ? 94 : 0) / 100, beard = maneSt < 4 && maneSt !== 3 || jointed ? [0, 1, 1.35][Math.round(p.beard)] : 0;
        function H1(f) { return function (x, y, z) { return f(x / hk, (y - C[1]) / hk, (z - C[2]) / hk) * hk; }; }
        var headF = any([ell([0, 5, -1.4], [18.8, 15.4, 15.4]), ell([0, -5, 0], [18.4 + 2.6 * chk, 13.4, 14.8]), twin(ell([12, -7.4, 5.6], [6.6 + 2 * chk, 8, 8.4]))], 8);
        headF = any([headF, any([cap([0, 5, 9], [0, -2.6, 16.4], 7, 5), twin(ell([4.7, -7.6, 15.4], [6.1, 5.1, 6.6])), ell([0, -13, 12.4], [6.8, 4.6, 6.4])], 2.6)], 4.4);
        if (p.ruff >= 1 && !jointed) headF = any([headF, twin(any([[-3, 5.2], [-8.4, 4.6]].map(function (q) { return cap([17, q[0], 1], [21.4 + q[1] + 2 * chk, q[0] + 1, -0.6], 4, 0.9); }), 0.6))], 1.4);
        // the smile: from the nose down between the puffs, along under them and up into the cheeks
        if (p.mouth) {
          headF = ridge(headF, [onto(headF, [[0, -4.6], [0, -9.8]]), twin(onto(headF, [[0, -9.8], [1.8, -11.2], [4.4, -11.9], [7.2, -11.2], [9.6, -9], [11.4, -6.2]]))], -1.5, 0.8);
          headF = ridge(headF, [twin(onto(headF, [[11.6, -7.8], [12.8, -5.6], [12.6, -3.2]]))], 1, 1.5);
        }
        if (p.whiskers >= 1) headF = ridge(headF, [[4.4, -7.2], [6.6, -6.4], [5.6, -8.8], [7.8, -8.4]].map(function (q) { return ball([q[0], q[1], facing(headF, q[0], q[1])], 0.01); }).map(twin), -0.9, 0.55);
        if (p.brows >= 1) headF = ridge(headF, [twin(onto(headF, [[6.4, 11], [8.8, 12.3], [11.4, 12], [13.6, 9.8]]))], 2, 1.15);
        var HF = function (x, y, z) { return headF(x, y, z) * 0.82; };
        // Where the head may not be: under the neck plane, but in front of the chest (the beard) only inside the ball the chest turns in. Behind, the mane rises at 45 degrees.
        function neckFace(x, y, z) { var r = neckOff(x, y, z), a = neckRun(y, z); return Math.min(g / 2 - a + 0.62 * Math.max(r - 13, 0) * clamp((8 - z) / 6, 0, 1), Math.max(L.reach + g + 0.3 - toBall(x, y, z), 5 - z)) * 0.85; }
        var low = 3;
        R.bone('head', low, [[neckFace, -0.2], [L.jNeck.cut, 0.3]]);
        // ears: thick round plates, scooped out in front, leaning out of the mane
        var eSize = ek * [1, 1.28, 0.78, 1, 1][ear], eOut = table2(ear === 4 ? curve([[-6, -5], [-6.6, 1], [-4.8, 7.6], [-1, 13], [3.8, 8.6], [6.6, 1], [6, -5]]) : curve([[-5.4, -6], [-7, -1], [-6.6, 4.4], [-3.4, 8.2], [1, 8.8], [5.2, 6.4], [7.2, 1.6], [6.4, -3.4], [4.4, -7]]), 16);
        function leaf(lift, inset) {
          return function (x, y, z) {
            var w = z - 0.012 * x * x, d = eOut(x, y), t = clamp((-d - 2.4) / 1.6, 0, 1), front = 2.6 - 3 * t * t * (3 - 2 * t);
            if (lift) return Math.max(d + inset, w - front - lift, front - 0.8 - w, -5.4 - y);
            return smax(d, Math.max(-w - 2.4, w - front), 2);
          };
        }
        var earAt = [18.4, 15.6, 0.6], earP = function (f) { return twin(put(f, earAt, -32, eSize, -4, 14)); }, earF = [earP(leaf()), twin(cap([10, 8, -3], [17, 13.4, -2.6], 5, 3))];
        if (ear === 3) earF.push(twin(put(path([[0, 7, 0, 2.6], [0.4, 12, 0, 1.9], [1.6, 15.6, 0, 0.9]]), earAt, -32, eSize)));
        key('cheeks', 'ruff', 'mouth', 'whiskers', 'brows'); R.key += jointed;
        var HX = { box: [[-W, L.head[1] - 20 * hk, C[2] - 20 * hk], [W, C[1] + 22 * hk, C[2] + 25 * hk]], cell: draft ? 1.2 : 0.55, free: true }, bossF = ball(L.ball, 10.6);
        if (jointed) { var whole = HF; HF = function (x, y, z) { var d = whole(x, y, z); if (d > 2 || z > 3 || z < -17) return d; var a = Math.atan2(Math.abs(x), y - 1); return smax(d, Math.min(Math.hypot(x, y - 1) - 17.6, (2.56 - a) * 18, (a - 1.18) * 18, 1.6 - z, z + 15.6), 1); }; } // room for the segments, hidden behind the hairline
        R.add('head', 'head', any([H1(HF), bossF], 3), fur, HX);
        var headAt = R.bones.head.at, WM = 30 * mk * hk + 9, earBox = { box: [[-WM - 6, C[1], C[2] - 12 * hk], [WM + 6, C[1] + 36 * hk * Math.max(ek, 1), C[2] + 12 * hk]], cell: fine, free: true };
        key('ears', 'earSize');
        R.add('head', 'ears', H1(any(earF, 1.6)), fur, earBox);
        R.add('head', 'earLining', H1(earP(leaf(0.8, 2.3))), paint('earIn'), Object.assign({}, earBox, { cell: draft ? 0.9 : 0.5 }));

        // ---- mane ----
        if (maneSt !== 4) {
          // under a hat the hair lies flat: nothing of it above the brim, as far out as the hat goes
          var hat = Math.round(p.hat), hatR = [0, 13.4, 21.4, 21.4, 17.6, 15.4, 13, 0, 0, 0, 0, 21.6, 19.6][hat], hatRoom = null;
          if (hatR || hat === 7) {
            var hk9 = p.hatSize / 100 * hk * 0.9, sit = [0, 4.6, 7, 6.5, 3.4, 4, 4.6, 3.2, 0, 0, 0, 8.4, 3.2][hat], tr = p.hatTilt * TAU / 360, hx = -Math.sin(tr) * (L.hr[1] - sit * hk9), hy = L.hc[1] + Math.cos(tr) * (L.hr[1] - sit * hk9);
            hatRoom = function (x, y, z) { var a = x - hx, b = y - hy, u = a * Math.cos(tr) + b * Math.sin(tr), v = b * Math.cos(tr) - a * Math.sin(tr), w = z - L.hc[2]; return Math.min(v + 0.4 * hk9 + 0.6 * Math.max(Math.hypot(u, w) - (hatR - 5) * hk9, 0) - (hat === 7 ? 6 * hk9 * Math.min(u * u / 576 / hk9 / hk9, 1.2) : 0), hat === 7 ? -ell2([0, 0], [24.4 * hk9, 16.4 * hk9])(u, w) : hatR * hk9 - Math.hypot(u, w)); };
          }
          var list = maneLocks(jointed ? 0 : maneSt, mk, beard), core = [ell([0, 1, -4], [23.4 * mk, 22.9 * mk, 20.4 * mk])], F0 = maneForm(mk, Math.max(beard, 0.4));
          if (beard) core.push(function (x, y, z) { var u = clamp((-13 - y) / (17 * beard), 0, 1.3); return Math.max((Math.hypot(x / (17 * (1.06 - 0.62 * u)), (z - 2) / 9.6) - 1) * 9 * (1.06 - 0.62 * u), y + 8, -31 * beard - y); });
          var hair = crowd(list, 0.3), body = any(core, 3), hairline = table2(curve([[0, 14.6], [4.4, 17.2], [10, 16.6], [15.2, 12.6], [18.8, 5.6], [20.2 + chk, -2.4], [19.6 + chk, -9.4], [16.4, -13.4], [9.6, -16.4], [0, -17.4], [-9.6, -16.4], [-16.4, -13.4], [-19.6 - chk, -9.4], [-20.2 - chk, -2.4], [-18.8, 5.6], [-15.2, 12.6], [-10, 16.6], [-4.4, 17.2]]), 30);
          var maneF = function (x, y, z) {
            var d = body(x, y, z);
            if (d > 14) return d;
            if (d > -4) d = smin(d, hair(x, y, z), 0.3);
            if (maneSt === 3) d = smax(d, Math.abs(x) - 7 + 0.1 * Math.max(-y, 0), 2);
            if (hatRoom && d < 1) d = Math.max(d, hatRoom(x * hk, y * hk + C[1], z * hk + C[2]) / hk);
            return z > -4 ? smax(d, -hairline(x, y) - 0.12 * Math.max(z - 6, 0) * clamp((-6 - y) / 5, 0, 1), 1) : d;
          };
          key('mane', 'maneSize', 'beard', 'cheeks', 'neck', 'hat', 'hatSize', 'hatTilt');
          if (jointed) { // segments up each cheek, from the beard to the ears, each on a ball on the one below
            var nS = Math.round(p.maneSegs), a0 = 2.5, a1 = 1.24, rb = 24 * mk, zb = -3, all = maneF, gM = Math.max(g, 0.4) / hk, Rb = 3.1 * Math.min(mk, 1.05);
            var ang = function (x, y) { return Math.atan2(Math.abs(x), y - 1); }, rad = function (x, y) { return Math.hypot(x, y - 1); };
            // The slice between two angles, positive outside. t: how far its faces are pulled back, opening away from the ball.
            var slice = function (a, b, t) { return function (x, y, z) { var c = ang(x, y), d = rad(x, y), open = t * (0.5 * gM + 0.075 * Math.hypot(d - rb, z - zb)); return Math.max((c - a) * d, (b - c) * d) * 0.95 + open; }; };
            var pocket = slice(a0, a1, 0), room = function (x, y, z) { return Math.max(pocket(x, y, z), 16.4 - rad(x, y), -15 - 1.2 * Math.max(rad(x, y) - 21, 0) - z); }; // what the head gives up for them; no thin flakes stay behind them
            maneF = function (x, y, z) { return Math.max(all(x, y, z), -room(x, y, z)); };
            L.mane = { R: [], L: [], n: nS };
            var pins = [];
            for (i = 0; i <= nS; i++) { // ball i sits in segment i, on a stem from the piece below
              var t0 = a0 - (a0 - a1) * i / nS, step = (a0 - a1) / nS, b0 = t0 - (0.5 * gM + Rb + 1.5) / rb, tan = [-Math.cos(b0), Math.sin(b0)];
              pins.push({ a: t0, b: t0 - step, c: [rb * Math.sin(b0), 1 + rb * Math.cos(b0), zb], u: [Math.cos(t0), -Math.sin(t0), 0], len: Math.min(Rb + 4.6, step * rb - Rb - 1.5) });
            }
          }
          var away = [['chest', g + 0.5], ['waist', g + 0.6], ['legFL', g + 1], ['legFR', g + 1], ['legFL_0', g + 0.6], ['legFR_0', g + 0.6]];
          R.add('head', 'mane', H1(maneF), paint('maneColor'), { box: [[-WM, low, C[2] - 32 * hk * mk], [WM, C[1] + 34 * hk * mk, C[2] + 16 * hk]], cell: draft ? 1.1 : 0.68, free: true, avoid: away, add: jointed ? H1(twin(pinOf(pins[0]).pin(pins[0].len))) : null });
          if (jointed) [1, -1].forEach(function (s) {
            for (i = 0; i < nS; i++) (function (q, up, i) {
              var id = 'mane' + (s > 0 ? 'R_' : 'L_') + i, own = slice(q.a, q.b, 1), side = function (f) { return H1(function (x, y, z) { return f(s * x, y, z); }); }, c = L.head;
              function far(x, y, z) { return 0.08 * Math.hypot(s * x / hk - q.c[0], (y - c[1]) / hk - q.c[1], (z - c[2]) / hk - q.c[2]); } // the gaps widen away from the ball
              function seg(x, y, z) { return x < 0 ? 9 : Math.max(own(x, y, z), 16.4 + gM - rad(x, y), gM - 14.6 + 0.08 * Math.abs(rad(x, y) - rb) - z); }
              var cut = [[side(seg), -0.2], [side(pinOf(q).cut), 0.3]];
              R.bone(id, low, cut);
              key('mane', 'maneSize', 'maneSegs', 'beard', 'cheeks', 'ruff', 'mouth', 'whiskers', 'brows', 'neck', 'hat', 'hatSize', 'hatTilt');
              var x0 = 12 * mk * hk, x1 = WM, ys = [q.a, q.b].map(function (a) { return Math.cos(a); }), yl = Math.min(20 * ys[0], 36 * mk * ys[0]), yh = Math.max(20 * ys[1], 36 * mk * ys[1]);
              R.add(id, id, side(any([all, cap(q.c, [q.c[0] + 4 * q.u[0], q.c[1] + 4 * q.u[1], q.c[2]], Rb + gM + 1.9)], 1)), paint('maneColor'), { box: [[s > 0 ? x0 : -x1, c[1] + yl * hk, c[2] - 17 * hk], [s > 0 ? x1 : -x0, c[1] + (yh + 8) * hk, c[2] + 16 * hk]], cell: draft ? 1.1 : 0.5, free: true, avoid: away.concat([['head', function (x, y, z) { return gM * hk + 0.1 + far(x, y, z); }]]), add: up && side(pinOf(up).pin(up.len)) });
              L.mane[s > 0 ? 'R' : 'L'].push({ c: [s * q.c[0] * hk, c[1] + q.c[1] * hk, c[2] + q.c[2] * hk] });
            })(pins[i], i < nS - 1 ? pins[i + 1] : null, i);
          });
        }
        function pinOf(q) { return ballPin(q.c, q.u, Rb, 1.5 * Rb / 3.1, gM, 0.15); }

        // ---- coat: thin raised layers ----
        var ex = 9.8 * hk * p.eyeGap / 100, ey = C[1] + 4 * hk, es = p.eyeSize / 100 * 0.92 * hk, big = { box: [[-W, C[1] - 20 * hk, C[2] - 18 * hk], [W, C[1] + 22 * hk, C[2] + 25 * hk]], cell: fine, free: true };
        function near(y0, y1, x) { return { box: [[-(x || W), y0, C[2] - 2], [x || W, y1, C[2] + 28 * hk]], cell: draft ? 0.8 : 0.45, free: true }; }
        function layer(bone, name, m, box) { var at = R.bones[bone].at; R.add(bone, name, function (x, y, z) { return Math.max(at(x, y, z) - 0.45, m(x, y, z)); }, mark, Object.assign({ cell: fine, reach: 1.4 }, box)); }
        if (coat) {
          key('coat', 'cheeks', 'ruff', 'eyeGap', 'eyeSize', 'tailSize', 'mouth', 'whiskers', 'brows', 'neck');
          var BB = { box: [[-bw, 4, -L.end - 2], [bw, HI + 4, 20]] }, EX = ex / hk, clear = function (x, y) { return 6 * p.eyeSize / 100 - Math.hypot(Math.abs(x) - EX, y - 4); };
          if (coat === 1) {
            layer('head', 'headMarks', H1(function (x, y, z) {
              var a = Math.abs(x), brow = Math.max(Math.min(a - 1.2, Math.abs(a - 5) - 1.1), 10 + 0.07 * a * a - y, 2 - z), side = Math.max(Math.min(Math.abs(y - 0.5), Math.abs(y + 4.6)) - 1.1, 14.6 - a, 1 - z);
              return Math.max(Math.min(brow, side), clear(x, y));
            }), big);
            ['chest', 'waist', 'rump'].forEach(function (b, n) { layer(b, b + 'Marks', function (x, y, z) { var c = [[1, 8], [-10, -15], [-24, -31, -38]][n], m = 9; c.forEach(function (z0) { m = Math.min(m, Math.abs(z - z0) - 1.4); }); return Math.max(m, 12 - y, n ? -9 : 0.2 - z); }, BB); });
          } else if (coat === 2) {
            layer('head', 'headMarks', H1(function (x, y, z) { return Math.max(Math.min(Math.hypot(x - 11, y - 9, z - 6) - 9, Math.hypot(x + 13, y + 6, z - 6) - 8), clear(x, y), 1 - z); }), big);
            layer('chest', 'chestMarks', function (x, y, z) { return Math.hypot(x + 10, y - 20, z - 4) - 8; }, BB);
            layer('waist', 'waistMarks', function (x, y, z) { return Math.hypot(x - 9, y - 24, z + 12) - 8; }, BB); layer('rump', 'rumpMarks', function (x, y, z) { return Math.hypot(x + 4, y - 26, z + 34) - 9; }, BB);
          } else if (coat === 3) layer('head', 'headMarks', H1(function (x, y, z) { return Math.max(ell2([0, -9.6], [13, 8.6])(x, y), 4 - z, clear(x, y)); }), big);
          else if (coat === 5) {
            layer('head', 'headMarks', H1(function (x, y, z) { var a = Math.abs(x); return Math.max(Math.min(Math.hypot(a - 4.6, y - 13.4) - 1.5, Math.hypot(x, y - 10.4) - 1.4, Math.hypot(a - 16.6, y - 1) - 1.6, Math.hypot(a - 17.4, y + 5) - 1.6), 1 - z); }), big);
            ['chest', 'waist', 'rump'].forEach(function (b, n) { layer(b, b + 'Marks', function (x, y, z) { var m = 9; [[[7, 24, 0], [12, 19, -2]], [[5, 29, -12], [13, 23, -11]], [[5, 29, -30], [11.6, 24, -26], [3, 27, -42]]][n].forEach(function (q) { m = Math.min(m, Math.hypot(Math.abs(x) - q[0], y - q[1], z - q[2]) - 2.6); }); return m; }, BB); });
          }
        }

        // ---- face ----
        key('eyes', 'eyeSize', 'eyeGap', 'cheeks', 'brows', 'mouth', 'whiskers', 'eyeRing');
        var st = Math.round(p.eyes), eyes = eyeShapes(R, st, ex, ey, es), eb = near(ey - 9 * es, ey + 10 * es);
        var rims = p.eyeRing >= 1 ? [-1, 1].filter(function (s) { return st === 0 || (st === 3 && s < 0); }).map(function (s) { return R.onFront('head', ell([0, 0, 0], [5 * es, 5.6 * es, 0.9]), s * ex, ey, 0); }) : [];
        if (rims.length) R.add('head', 'eyeWhites', any(rims), paint('iris'), eb);
        R.add('head', 'eyes', any(eyes.ink), '#1e1d24', eb);
        if (eyes.shine.length) R.add('head', 'shine', any(eyes.shine), '#ffffff', eb);
        key('mouth', 'cheeks', 'whiskers', 'brows');
        var mouth = Math.round(p.mouth), ny = C[1] - 3.4 * hk, mz = C[1] - 11.4 * hk;
        R.add('head', 'nose', R.onFront('head', pillow(curve([[-5.4, 1.2], [-3.4, 2.7], [0, 2.2], [3.4, 2.7], [5.4, 1.2], [4.6, -0.5], [2.4, -1.5], [1.2, -3.3], [0, -3.8], [-1.2, -3.3], [-2.4, -1.5], [-4.6, -0.5]]), 0.9, 1.7), 0, ny, 0, hk, 0.2), paint('nose'), near(ny - 6 * hk, ny + 5 * hk, 7 * hk));
        if (mouth === 2) R.add('head', 'tongue', R.onFront('head', ell([0, 0, 0], [3.4 * hk, 2.4 * hk, 1]), 0, mz - 1.4 * hk, 0), '#d9503f', near(mz - 6 * hk, mz + 2 * hk, 6 * hk));
        if (mouth === 3) R.add('head', 'tongue', R.onFront('head', ell([0, -1.2 * hk, 0.2], [2.3 * hk, 3.2 * hk, 1.2]), 0, mz - 0.8 * hk, 0), '#f2668b', near(mz - 8 * hk, mz + 2 * hk, 6 * hk));
        if (mouth === 4) R.add('head', 'fangs', any([-1, 1].map(function (s) { return R.onFront('head', cap([0, 0.6 * hk, 0], [0, -1.9 * hk, 0.3], 1 * hk, 0.45 * hk), s * 3.4 * hk, mz - 0.6 * hk, 0); })), '#ffffff', near(mz - 5 * hk, mz + 3 * hk, 8 * hk));
        if (Math.round(p.whiskers) === 2) R.add('head', 'whiskers', any([].concat.apply([], [-1, 1].map(function (s) {
          return [[-5.4, -3.6], [-7.6, -7.4], [-9.8, -11.2]].map(function (q) { var pts = []; for (var k = 0; k <= 4; k++) { var x = s * (9.4 + k * 1.75) * hk, y = C[1] + lerp(q[0], q[1], k / 4) * hk; pts.push([x, y, R.front('head', x, y).p[2] + 0.1, 0.62]); } return path(pts); });
        }))), '#ffffff', near(C[1] - 16 * hk, C[1] + 2 * hk));
        if (p.blush >= 1) R.add('head', 'blush', any([-1, 1].map(function (s) { return R.onFront('head', ell([0, 0, 0], [2.6 * hk, 1.7 * hk, 0.75]), s * 14 * hk, ey - 6.8 * hk, 0); })), '#ff8f9f', near(ey - 12 * hk, ey));

        // ---- tail ----
        var last = L.links.length - 1, kind = Math.round(p.tailTip), kk = [2, 2, 0, 1, 4][kind], tk = p.tailSize / 100, tt = tk * (kind === 1 ? 1.35 : 1);
        buildLinks(S, L.links, {
          g: g, id: 'link', fine: fine, color: function (i) { return i === last ? paint('tipColor') : fur; }, key: function (i) { return [base, p.links, p.tailSize, i === last ? kind : 0].join(','); },
          shape: function (a, i, tip) {
            if (!tip || !kk) return tip ? function (x, y, z) { return ell([0, a.h * 0.46, a.from + 7 * tk], [a.w * 1.1, a.h * 0.6, 8.6 * tk])(x, y, z); } : null;
            var c = a.from;
            if (kk === 1) return function (x, y, z) { var u = clamp((z - c) / (a.len), 0, 1), w = a.w * (1 - 0.8 * Math.pow(u, 1.4)); return (Math.hypot(x / w, (y - w * 0.8) / (w * 1.05)) - 1) * w * 0.85; };
            if (kk === 2) { // a flame: overlapping locks round a pear, tips to the back
              var tuft = [function (x, y, z) { var u = clamp((z - c) / (20 * tt), 0, 1), w = Math.max(5.9 * Math.pow(Math.sin(Math.PI * Math.pow(u * 0.94 + 0.03, 0.62)), 0.8), 0.4) * tt; return Math.max((Math.hypot(x, y - 5.8 * tt) - w) * 0.8, c - 0.5 - z, z - c - 20 * tt); }];
              [[0.6, 10.6, [-1.5, -0.5, 0.5, 1.5], 5.6, 7.6, 7], [5.6, 16, [-1.95, -0.98, 0, 0.98, 1.95], 5.9, 7.2, 5.4], [10.6, 20.4, [-1.45, -0.48, 0.48, 1.45], 4.9, 4.9, 1.6]].forEach(function (q) { // root and tip along it, where round it, how far out: root, middle, tip
                q[2].forEach(function (th) {
                  var s = Math.sin(th), e = Math.cos(th);
                  function at(r, z) { return [s * r * tt, (5.8 + e * r) * tt, c + z * tt]; }
                  tuft.push(lock(at(q[3] - 1.4, q[0]), at(q[4], lerp(q[0], q[1], 0.55)), at(q[5], q[1]), [s, e, 0.1], 3.3 * tt, 2.1 * tt));
                });
              });
              return any(tuft, 0.4);
            }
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
        var o = { col: col, skin: skin, fine: fine, draft: draft, key: key, onTop: onTop, seat: { bone: 'rump', z: -34 } };
        L.eye = [ex, ey]; L.temple = 18.6 * hk;
        L.chinBed = low; var chin = L.chin; L.chin = low; wearHead(p, R, L, o); L.chin = chin;
        if (p.neck) {
          key('neck', 'beard', 'saddle');
          var N = leaning(R, 'chest', L.neck, LEAN), q0 = 24, nskin = function (b, t) { var f = N.bones[b].at; return function (x, y, z) { return f(x, y, z) - t; }; };
          wearNeck(p, N, { bone: 'chest', y: -5.6, z: 0, lift: 0, box: { box: [[-q0, -16, -q0], [q0, 3, q0]], world: [[-q0, 6, -14], [q0, L.neck[1] + 12, 28]], cell: fine + 0.05, free: true, avoid: [['head', g + 0.8], ['legFL', g + 0.6], ['legFR', g + 0.6], ['waist', g + 0.6]].concat(beard ? [['head', function (x, y, z) { return headAt(x, y, z) + Math.max(toBall(x, y, z) - L.reach + 0.3, 17 - y); }]] : []) } }, Object.assign({}, o, { skin: nskin })); // under the beard
        }
        key('saddle', 'tailSize');
        backWear(p, R, L, o);
        if (p.hold) {
          var out = lerp(L.links[last].from, L.links[last].to, 0.5);
          key('hold', 'holdSize', 'curl', 'links', 'tailSize', 'tailTip');
          tailHold(p, R, L, last, out, o);
        }
        return { rig: R, L: L };
      }
