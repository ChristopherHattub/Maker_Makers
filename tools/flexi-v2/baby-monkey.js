      // -----------------------------------------------------------------------
      // Articulated Monkey: a sitting baby monkey that prints sitting up, in one piece and without supports. One pear-shaped torso; the big round head turns on a ball
      // in a dish on top of it. The arms hang from axles, each piece standing on a ball in the one below, hands flat on the bed; legs and tail lie on the bed.
      // -----------------------------------------------------------------------
      var WARDROBE = [RACK.hat, RACK.eyewear, RACK.neck, RACK.saddle, Object.assign({}, RACK.paws, { label: 'Hands & feet' }), RACK.tailwear, { id: 'hold', label: 'Tail holds', items: [['Nothing']].concat(RACK.hold.items.slice(1), [['Banana', 'Butter', 'Cocoa']]) }];
      var BANANA = 7; // the monkey's own held item, drawn below; the shared carry() draws the others
      var EARS = ['Round', 'Big round', 'Small', 'Tall oval'], COATS = ['Plain', 'Stripes', 'Patches', 'Dark cap'], BELLIES = ['None', 'Sculpted', 'Heart', 'Wide'], FACES = ['Heart', 'Round', 'Mask', 'None'];
      var MOUTHS = ['None', 'Smile', 'Open', 'Tongue out'], TAILS = ['Rounded', 'Pointed', 'Fluffy tuft', 'Pompom', 'Heart'], TUFTS = ['None', 'Tuft', 'Mohawk', 'Curl'];

      // Sizes for the current sliders, in mm at 100% size. Everything stands on y = 0.
      var CHIN = 38, SHOULDER = [27, -1.4]; // the top of the torso; the arm axles: y and z
      function layout(p) {
        var g = Math.max(p.gap / (p.size / 100), 0.32), hk = p.headSize / 100, ck = p.chub / 100, L = { g: g, hk: hk, ck: ck, links: [] }, i;
        L.seat = CHIN - 6.4; // where the head starts, on the bottom of its dish
        L.ball = [0, L.seat + 7, -1]; L.jNeck = ballPin(L.ball, [0, -1, 0], 6.2, 3.1, g, 0.24);
        L.head = [0, L.seat + 6.2 + 19.4 * hk, -1]; // the middle of the head
        L.hr = [21.2 * hk, 20.6 * hk, 19.4 * hk]; L.hc = L.head; L.top = L.head[1] + 20.6 * hk; L.chin = L.head[1] - 19 * hk;
        L.side = 12.8 * ck;
        var n = Math.round(p.links), tk = p.tailSize / 100;
        for (i = 0; i < n; i++) L.links.push({ r: clamp(4.3 * Math.sqrt(tk), i ? 3.9 : 4.45, 4.45), w: 6.2 * tk, h: 12.6 * tk, len: 17 * tk, wall: 3, slope: 0.5, round: 2.4 });
        sizeLinks(L.links, g);
        // arms: the ball of the elbow and of the wrist, on the right side; the hand points forward from the wrist
        var fk = p.pawSize / 100, X = L.side + g + 5.8;
        L.arm = { x: X, elbow: [X + 3.4, 16.8, -5], wrist: [X + 6.2, 4.7, -6], turn: 1.2 };
        L.limbs = {}; // legs: a short thigh, a shin and a foot that stands up and shows its sole
        [['HL', -1], ['HR', 1]].forEach(function (q) {
          L.limbs[q[0]] = foreLeg([{ r: 3.6, w: 6.2, h: 12, wall: 3.6, slope: 0.4, round: 2.4 }, { r: 3.6, w: 6.2, h: 12, wall: 7, slope: 0.4, round: 2.4 }, { r: 3.3 + 3 * Math.max(g - 0.4, 0), w: 6, h: 11, len: 8, slope: 0.4 }], g, { x: q[1] * 13 * ck, z: 1.2, turn: q[1] * 0.76 });
        });
        L.r0 = 17.4 + 1.6 * (ck - 1) * 10; L.end = L.r0 + L.links[0].from; L.joint0 = hitch(L.links[0].from, L.links[0].r, g, 0);
        L.chain = runLinks(L.links, 0, -L.r0, Math.PI, function (i) { return -0.2 * p.curl / 100 * Math.min(0.5 + i * 0.25, 1); });
        return L;
      }

      // Builds the monkey as it is shown. draft: a coarse one for the wardrobe pictures and for while a slider is held.
      function buildMonkey(p, draft) {
        var L = layout(p), g = L.g, R = new Rig(draft ? 1.4 : 0.7), S = new Rig(draft ? 1.2 : 0.65), fine = draft ? 1.1 : 0.55, i, hk = L.hk, ck = L.ck;
        function paint(k) { return COLORS[Math.round(p[k])][1]; }
        function col(slot, trim) { return itemColor(WARDROBE, p, slot, trim); }
        function skin(b, t) { var at = R.bones[b].at; return function (x, y, z) { return at(x, y, z) - t; }; }
        var base = [p.size, p.gap, p.headSize, p.chub, draft ? 1 : 0].join(','), coat = Math.round(p.coat), fur = paint('fur'), mark = paint('mark'), stripe = paint('stripe'), bw = 20 * ck + 3, X0 = L.side;
        function key() { R.key = [base].concat(Array.prototype.slice.call(arguments).map(function (k) { return p[k]; })).join(','); }

        // ---- torso: a pear with a dish on top for the head, axle holes for the arms and sockets for the legs and the tail ----
        function rim(x, z) { return Math.max(0, Math.hypot(x, z - L.ball[2]) - 4.4); }
        function dish(x, y, z) { return (y - L.seat + g - 0.7 * rim(x, z)) * 0.8; } // the torso stays below it, the head above its 45 degree cone
        function headCone(x, y, z) { return (L.seat + Math.min(rim(x, z), 13.4) - y) * 0.7071; } // not out at the ears
        var bodyF = any([ell([0, 11.4, -2.6], [16.8 * ck, 13.8, 15 * ck]), cap([0, 13, -2.2], [0, 28, -1.4], 13.8 * ck, 12 * ck), cap([0, 28, -1.4], [0, CHIN + 4, -1], 12.1 * ck, 11.8)], 6);
        bodyF = any([bodyF, twin(ell([4.4 * ck, 26.4, 7.8 * ck], [4.6, 4.6, 4.6]))], 2);
        var bib = Math.round(p.belly);
        if (bib === 1) bodyF = ridge(bodyF, [twin(path([[1.2, 22, 0, 0], [5, 20.8, 0, 0], [8.8, 22.4, 0, 0]].map(function (q) { return [q[0], q[1], facing(bodyF, q[0], q[1]), 0]; })))], -1, 1.1); // the crease under the chest
        function face(s) { return function (x, y, z) { return (s * x - X0 - 1.2 * Math.max(0, Math.hypot(y - SHOULDER[0], z - SHOULDER[1]) - 7.4)) * 0.64; }; }
        function bore(s) { return function (x, y, z) { return g + 0.12 - axle(s * x, Math.hypot(y - SHOULDER[0], z - SHOULDER[1]), X0); }; }
        var tailCut = around(socket(L.joint0, L.links[0].r, g, true), Math.PI, L.r0), end = L.end - g / 2, cuts = [[dish, -0.2], [tailCut, 0.3], [function (x, y, z) { return -z - end; }, 0]];
        [-1, 1].forEach(function (s) { cuts.push([face(s), 0.2], [bore(s), 0.3]); });
        var lanes = [];
        ['HL', 'HR'].forEach(function (k) { // only as wide as the leg needs, so that the belly stays round between them
          var A = L.limbs[k], lane = A.own(function (x, y, z) { return (7 + g + 0.3 * Math.max(z, 0) - Math.abs(x)) * 0.95; });
          lanes.push(function (x, y, z) { return Math.min(A.cuts[1][0](x, y, z), lane(x, y, z)); });
          cuts.push(A.cuts[0], [lanes[lanes.length - 1], 0]);
        });
        function soft(f, list, k) { return function (x, y, z) { var d = f(x, y, z); if (d > 6) return d; for (var i = 0; i < list.length; i++) d = smax(d, list[i](x, y, z), k); return d; }; }
        R.bone('chest', 0, cuts);
        key('tailSize', 'belly');
        R.add('chest', 'chest', any([soft(bodyF, [dish, face(1), face(-1)], 1.8), around(cuff(L.joint0, L.links[0].r, g), Math.PI, L.r0), L.limbs.HL.host, L.limbs.HR.host], 2), fur, { box: [[-bw, 0, -L.end - 2], [bw, CHIN + 14, 22]], add: L.jNeck.pin(12) });

        // ---- arms: the upper arm turns on an axle; elbow and wrist are balls standing in sockets that are open in front, so they bend far that way ----
        var fk = p.pawSize / 100, A = L.arm, Rb = 3, st0 = 1.55, up = 3.2, wr = 5.5;
        // Joint at c between the piece below (socket, flat on top) and the one above (a ball on a stem, its end a 45 degree cone). way: the side the slot is on, [x, z].
        function perch(c, way, rise) {
          var J = ballPin(c, [0, 1, 0], Rb, st0, g + 0.08, 0.2);
          return {
            pin: J.pin, below: function (x, y, z) { return (y - c[1] - up - rise * Math.max(-(x - c[0]) * way[0] - (z - c[2]) * way[1] - 1, 0)) * 0.87; }, // flat on the side it bends to, rising behind
            above: function (x, y, z) { return (c[1] + up + g + Math.max(0, Math.hypot(x - c[0], z - c[2]) - st0 - 0.3) - y) * 0.7071; },
            cut: function (x, y, z) { var a = (x - c[0]) * way[0] + (z - c[2]) * way[1], b = (x - c[0]) * way[1] - (z - c[2]) * way[0], w = y - c[1]; return Math.max(J.cut(x, y, z), Math.min(st0 + g + 0.1 - Math.abs(b), a, (w - 0.35 * a) * 0.94)); }
          };
        }
        [['legFL', -1], ['legFR', 1]].forEach(function (q) {
          var id = q[0], s = q[1], X = A.x, E = [s * A.elbow[0], A.elbow[1], A.elbow[2]], Wr = [s * A.wrist[0], A.wrist[1], A.wrist[2]], tn = A.turn, cs = Math.cos(tn), sn = Math.sin(tn);
          var elbow = perch(E, [0, 1], 0.55), wrist = perch(Wr, [-s * sn, -cs], 0);
          var bx = { box: [[Math.min(s * (X0 - 8), s * (X + 11)), 12, -14], [Math.max(s * (X0 - 8), s * (X + 11)), 40, 9]], cell: draft ? 1.1 : 0.45, free: true };
          function ends(f, lo, hi) { return function (x, y, z) { var d = f(x, y, z); if (lo) d = smax(d, lo(x, y, z), 1.2); return hi ? smax(d, hi(x, y, z), 1.6) : d; }; }
          // upper arm
          var upper = any([cap([s * (X + 0.1), 28.4, -1.4], [E[0], E[1] + 1, E[2]], 5.9, wr), cap([s * X0, SHOULDER[0] + 0.6, SHOULDER[1]], [s * X, 28.4, -1.4], 5.7, 5.9)], 1);
          R.bone(id, 14, [[function (x, y, z) { return X0 + g + 0.1 - s * x; }, 0], [elbow.above, -0.2]]);
          key();
          R.add(id, id, ends(upper, elbow.above), fur, Object.assign({}, bx, { avoid: [['chest', g + 0.3]], add: any([function (x, y, z) { return Math.max(axle(s * x, Math.hypot(y - SHOULDER[0], z - SHOULDER[1]), X0), s * x - X); }, elbow.pin(7)]) }));
          // forearm
          var low = cap([E[0], E[1] - 0.6, E[2]], [Wr[0], Wr[1] + 2, Wr[2]], wr + 0.2, wr - 0.2);
          R.bone(id + '_0', 2, [[elbow.below, -0.2], [elbow.cut, 0.3], [wrist.above, -0.2]]);
          R.add(id + '_0', id + '_0', ends(any([low, cap(E, [E[0], E[1] + up + 1.6, E[2]], wr + 0.2)], 1), wrist.above, elbow.below), fur, { box: [[Math.min(E[0], Wr[0]) - 8, 1, -15], [Math.max(E[0], Wr[0]) + 8, 24, 9]], cell: draft ? 1.1 : 0.45, free: true, avoid: [['chest', 1]], add: wrist.pin(7) });
          // hand, drawn along its own +z from the wrist, flat on the bed, the thumb towards the middle
          function own(f) { return function (x, y, z) { x -= Wr[0]; z -= Wr[2]; return f((x * cs - s * z * sn), y, s * x * sn + z * cs); }; }
          var l = [cap([0, 3.2, 5.2 * fk], [0, 3, 8 * fk], 4.6 * fk, 4.7 * fk), cap([-s * 3 * fk, 2.6 * fk, 4.6 * fk], [-s * 7.4 * fk, 2 * fk, 9 * fk], 2.4 * fk, 1.9 * fk)];
          [-1.5, -0.5, 0.5, 1.5].forEach(function (t) { l.push(cap([t * 2.4 * fk, 2.5 * fk, 9 * fk], [t * 3.3 * fk, 2 * fk, (17.4 - Math.abs(t) * 1.4) * fk], 2.2 * fk, 1.85 * fk)); });
          var hand = any([any(l, 1.1), function (x, y, z) { return smax(Math.hypot(x, z) - 5.3, y - 7.9, 1.5); }], 2);
          R.bone(id + '_1', 0, [[wrist.below, -0.2], [wrist.cut, 0.3]]);
          key('pawSize');
          var hb = { box: [[s > 0 ? Wr[0] - 10 : Wr[0] - 21 * fk - 2, 0, Wr[2] - 8], [s > 0 ? Wr[0] + 21 * fk + 2 : Wr[0] + 10, 13, Wr[2] + 16 * fk + 2]], cell: draft ? 1.1 : 0.5 };
          R.add(id + '_1', id + '_1', own(hand), mark, Object.assign({ reach: 1.2 }, hb));
          key('pawSize', 'paws');
          // gloves and boots, in the hand's own frame
          var V = { bones: {}, get key() { return R.key; }, set key(v) { R.key = v; }, add: function (b, n, f, c, o) { R.add(id + '_1', n, own(f), c, { box: hb.box, cell: o.cell, avoid: [[id + '_0', g + 0.4], ['chest', 1.2]], reach: 1.2 }); } }, hAt = R.bones[id + '_1'].at;
          V.bones[id + '_1'] = { at: function (x, y, z) { return hAt(x * cs + s * z * sn + Wr[0], y, z * cs - s * x * sn + Wr[2]); } };
          pawWear(p, V, id + '_1', s, { px: 0, pz: 9 * fk, hind: 0, fk: fk * 1.06, top: 7.4, box: hb, col: col, fine: fine, avoid: [] });
        });

        // ---- legs ----
        [['legHL', -1], ['legHR', 1]].forEach(function (q) {
          var id = q[0], s = q[1], LL = L.limbs[id.slice(3)], foot = LL.links[2], zf = foot.from + 4.6;
          function sole() {
            var e = zf + 1, stub = linkBody(Object.assign({}, foot, { to: e }), true, 0.1), l = [ell([0, 7 * fk, zf + 0.6], [6.9 * fk, 8 * fk, 3.6 * fk]), cap([-s * 4.4 * fk, 9 * fk, zf + 0.4], [-s * 7.8 * fk, 13.6 * fk, zf + 1.6], 2.6 * fk, 2.2 * fk)]; // the big toe stands off to the middle
            [-0.9, 0.35, 1.45, 2.3].forEach(function (t, n) { l.push(cap([s * t * 2.6 * fk, 11.4 * fk, zf + 0.4], [s * t * 3.3 * fk, [18.6, 18.8, 17, 14][n] * fk, zf + 1.4], 2.3 * fk, 1.95 * fk)); });
            return any([function (x, y, z) { return Math.max(stub(x, y, z), z - e); }, any(l, 1)], 1.2);
          }
          foot.to = zf + 6; foot.side = 12 * fk; foot.top = 21 * fk;
          buildLinks(S, LL.links, {
            g: g, id: id + '_', fine: fine, color: function (i) { return i === 2 ? mark : fur; }, key: function (i) { return [base, s, i === 2 ? p.pawSize : 0].join(','); },
            shape: function (a, i, tip) { return tip ? sole() : null; },
            deco: function (a, i, d) {
              if (!d.tip) return;
              S.key += '|' + p.paws;
              pawWear(p, { bones: S.bones, key: S.key, add: function (b, name, F, color, o) { S.add(b, name, F, color, o); } }, d.id, s, { px: 0, pz: zf, hind: 1, fk: fk, top: Math.round(p.paws) === 2 ? 22 * fk : 15, box: { box: [[-14, 0, -1], [14, 30, zf + 18]] }, col: col, fine: fine, avoid: [] });
            }
          });
          placeLinks(R, S, id + '_', LL.chain);
        });

        // ---- head, drawn about its middle at 100% ----
        var C = L.head, chk = p.cheeks / 100, ear = Math.round(p.ears), ek = p.earSize / 100, tuft = Math.round(p.hat) === 10 ? 0 : Math.round(p.tuft), face0 = Math.round(p.face), mouth = Math.round(p.mouth), W = 36 * hk * Math.max(ek, 1) + 4;
        function H1(f) { return function (x, y, z) { return f(x / hk, (y - C[1]) / hk, (z - C[2]) / hk) * hk; }; }
        var skull = any([ell([0, 1.4, 0], [21.2, 19.4, 19.4]), ell([0, -7, 0.6], [18.4 + 2 * chk, 12.2, 17.2])], 6), HF = skull;
        // the face: a smooth mask a little proud of the head, with cheeks, two puffs under the nose and a carved smile
        var eX = 9.4 * p.eyeGap / 100, RS = 20.6, along = function (l) { return l.map(function (q) { var h = Math.hypot(q[0], q[1]), k = h ? RS * Math.asin(h / RS) / h : 1; return [q[0] * k, q[1] * k]; }); }, faceT = face0 === 3 ? null : table2(face0 === 1 ? curve(along([[0, 12.6], [8, 12], [14.4, 7], [17, -1], [16.6, -8.4], [11.6, -14.4], [0, -17], [-11.6, -14.4], [-16.6, -8.4], [-17, -1], [-14.4, 7], [-8, 12]]))
          : face0 === 2 ? curve(along([[0, 5.6], [5, 8.4], [12, 8.2], [17, 4], [17.4, -1.4], [13.4, -5], [13, -11], [7.4, -15.4], [0, -16.4], [-7.4, -15.4], [-13, -11], [-13.4, -5], [-17.4, -1.4], [-17, 4], [-12, 8.2], [-5, 8.4]]))
            : curve(along([[0, 6.4], [2.6, 9.6], [7.4, 12.4], [12.8, 11.4], [16.4, 6.6], [16.6, 0.6], [15.2, -3.4], [17, -7.4], [15.2, -12.2], [9, -16], [0, -17.2], [-9, -16], [-15.2, -12.2], [-17, -7.4], [-15.2, -3.4], [-16.6, 0.6], [-16.4, 6.6], [-12.8, 11.4], [-7.4, 12.4], [-2.6, 9.6]])), 34), faceO = faceT && function (x, y, z) { var h = Math.hypot(x, y), a = h > 0.01 ? RS * Math.atan2(h, z) / h : 1; return faceT(x * a, y * a); };
        HF = any([HF, any([twin(ell([3.3, -7.2, 15.6], [4.4, 3.6, 5])), ell([0, -11, 12.6], [7.4, 4, 6])], 2.4)], 4);
        if (faceO) { var plain = HF; HF = function (x, y, z) { var d = plain(x, y, z); if (d > 4 || d < -4 || z < 0) return d; var u = faceO(x, y, z); return u > 2.6 || u < -3 ? d - (u < 0 ? 0.3 : 0) : u < 0 ? d - 0.3 : d + 0.9 * Math.exp(-Math.pow((u - 0.5) / 0.7, 2)); }; } // a groove round it
        if (mouth) {
          HF = ridge(HF, [onto(HF, [[0, -4.6], [0, -9.4]]), twin(onto(HF, [[0, -9.4], [1.8, -10.6], [4, -10.4], [6.4, -9], [8.4, -6.8]]))], -1.3, 0.75);
          HF = ridge(HF, [twin(onto(HF, [[8.8, -8], [9.6, -6.2], [9.2, -4.6]]))], 0.7, 1.2);
        }
        var tufts = [];
        if (tuft === 1) tufts = [[0, 0.4, 5.6, 2], [-2.4, -4.2, 3.2, 1.6], [2.4, 4.4, 2.8, 1.5]].map(function (q) { return cap([q[0], 19, 3], [q[1], 20.4 + q[2], 4.6], q[3] + 0.5, 0.8); });
        else if (tuft === 2) [0, 1, 2, 3, 4].forEach(function (n) { var z = 9 - n * 4.4; tufts.push(cap([0, 17 - Math.abs(n - 1.5) * 0.3, z], [0, 24.4 - Math.abs(n - 1.5) * 0.9, z - 0.6], 2.2, 0.8)); });
        else if (tuft === 3) tufts.push(path([[0, 18.6, 3, 2.5], [0, 24, 5.2, 2.2], [0, 27.6, 2.4, 1.9], [0, 26, -1.4, 1.6]]));
        if (tufts.length) HF = any([HF].concat(any(tufts, 1)), 1.2);
        // ears: dishes on the sides of the head with a thick round rim, their undersides climbing at 45 degrees from the head
        var eK = ek * [1, 1.22, 0.76, 1][ear], tall = ear === 3 ? 1.24 : 1, eO = table2(curve([[-3.4, -7.6], [0.6, -9], [5, -6.8], [7.6, -2], [7.8, 3.4], [5, 8], [0, 9.6], [-4.6, 7.4], [-6.4, 2]]), 14);
        function earIn(f) { var c = [20.4 + 5.2 * eK, 1.4, -1]; return twin(put(function (x, y, z) { return f(x, y / tall, z); }, c, 8, eK, -4, -14)); }
        function leaf(lift, inset) {
          return function (x, y, z) {
            var w = z - 0.012 * x * x, d = eO(x, y), t = clamp((-d - 2.2) / 3, 0, 1), front = 2.8 - 2.6 * t * t * (3 - 2 * t);
            if (lift) return Math.max(d + inset, (w - front - lift) * 0.7, -1.8 - w);
            return smax(d, Math.max(-w - 2.6, w - front), 2);
          };
        }
        var low = L.seat - 1, HX = { box: [[-24 * hk, low, C[2] - 20.5 * hk], [24 * hk, C[1] + 29 * hk, C[2] + 23 * hk]], cell: draft ? 1.2 : 0.55, free: true };
        var headIn = H1(function (x, y, z) { return HF(x, y, z) * 0.85; }), collar = function (x, y, z) { return Math.max(Math.hypot(x, z - L.ball[2]) - 15.6, y - L.seat - 13, L.seat - y); }; // fills out the cone under the round head
        R.bone('head', low, [[headCone, -0.2], [L.jNeck.cut, 0.3]]);
        key('cheeks', 'face', 'mouth', 'tuft', 'hat');
        R.add('head', 'head', any([headIn, collar], 2), fur, HX);
        key('ears', 'earSize', 'cheeks', 'face', 'mouth', 'tuft', 'hat');
        var earBox = { box: [[-W, C[1] - 16 * hk * Math.max(eK * tall, 1), C[2] - 9 * hk], [W, C[1] + 16 * hk * Math.max(eK * tall, 1), C[2] + 9 * hk]], cell: fine, free: true };
        R.add('head', 'ears', H1(earIn(leaf())), fur, earBox);
        R.add('head', 'earLining', less(H1(earIn(leaf(0.5, 2.7))), function (x, y, z) { return R.bones.head.at(x, y, z) - 0.3; }), mark, Object.assign({}, earBox, { cell: draft ? 0.9 : 0.4 }));

        // ---- face patch, coat ----
        var ex = eX * hk, ey = C[1] + 1.6 * hk, es = p.eyeSize / 100 * 0.95 * hk;
        function near(y0, y1, x) { return { box: [[-(x || 24 * hk), y0, C[2] - 2], [x || 24 * hk, y1, C[2] + 26 * hk]], cell: draft ? 0.8 : 0.45, free: true }; }
        function layer(bone, name, m, box, color, t) { var at = R.bones[bone].at; R.add(bone, name, function (x, y, z) { var d = at(x, y, z) - (t || 0.45); return d > 2 ? d : Math.max(d, m(x, y, z)); }, color || stripe, Object.assign({ cell: fine, reach: 1.4 }, box)); }
        var HB = { box: HX.box, cell: draft ? 1 : 0.5, free: true };
        if (faceO) { key('face', 'cheeks', 'mouth', 'tuft'); layer('head', 'face', H1(function (x, y, z) { return Math.max(faceO(x, y, z), 2 - z); }), HB, mark, 0.4); }
        if (coat) {
          key('coat', 'cheeks', 'face', 'tuft', 'tailSize', 'belly', 'mouth');
          var BB = { box: [[-bw, 4, -L.end], [bw, CHIN, 18]] };
          if (coat === 1) {
            layer('head', 'headMarks', H1(function (x, y, z) { return Math.max(Math.min(Math.abs(x) - 1.3, Math.abs(Math.abs(x) - 5.6) - 1.2), 14 + 0.05 * x * x - y, -8 - z); }), HB);
            layer('chest', 'chestMarks', function (x, y, z) { var m = 9; [9, 16, 23].forEach(function (h) { m = Math.min(m, Math.abs(y - h - 0.2 * Math.abs(x)) - 1.4); }); return Math.max(m, z - 3 + 0.3 * Math.abs(x) * 0); }, BB);
          } else if (coat === 2) {
            layer('head', 'headMarks', H1(function (x, y, z) { return Math.max(Math.min(Math.hypot(x - 11, y - 14, z - 6) - 8, Math.hypot(x + 14, y - 11, z + 6) - 9), faceO ? 0.9 - faceO(x, y, z) : -9); }), HB);
            layer('chest', 'chestMarks', function (x, y, z) { return Math.min(Math.hypot(x + 9, y - 25, z + 8) - 7, Math.hypot(x - 10, y - 12, z + 8) - 8); }, BB);
          } else layer('head', 'headMarks', H1(function (x, y, z) { return Math.max(9.4 + 0.16 * z - y, faceO ? 0.9 - faceO(x, y, z) : -9); }), HB);
        }
        var bibF = null;
        if (bib === 1) bibF = table2(curve([[0, 33.6], [5, 32.4], [7.8, 28.4], [7.6, 23.6], [9.4, 18.4], [10.6, 12.8], [9.4, 7.4], [5.6, 3.8], [0, 2.8], [-5.6, 3.8], [-9.4, 7.4], [-10.6, 12.8], [-9.4, 18.4], [-7.6, 23.6], [-7.8, 28.4], [-5, 32.4]].map(function (q) { return [q[0], q[1] - 18]; })), 24);
        else if (bib === 2) bibF = heart2(9.6);
        else if (bib === 3) bibF = ell2([0, -1], [11.4, 14.6]);
        if (bibF) { key('belly', 'tailSize'); layer('chest', 'belly', function (x, y, z) { return Math.max(bibF(x / ck / 1.14, y - 18), 2 - z, lanes[0](x, y, z) + 0.5, lanes[1](x, y, z) + 0.5); }, { box: [[-bw, 0, 0], [bw, CHIN, 22]], cell: draft ? 1 : 0.5, avoid: [['legFL', 1], ['legFR', 1]] }, mark, 0.7); }

        // ---- face ----
        key('eyes', 'eyeSize', 'eyeGap', 'cheeks', 'face', 'mouth', 'eyeRing');
        var st = Math.round(p.eyes), eyes = eyeShapes(R, st, ex, ey, es), eb = near(ey - 9 * es, ey + 10 * es);
        var rims = p.eyeRing >= 1 ? [-1, 1].filter(function (s) { return st === 0 || (st === 3 && s < 0); }).map(function (s) { return R.onFront('head', ell([0, 0, 0], [5 * es, 5.6 * es, 0.9]), s * ex, ey, 0); }) : [];
        if (rims.length) R.add('head', 'eyeWhites', any(rims), paint('iris'), eb);
        R.add('head', 'eyes', any(eyes.ink), '#1e1d24', eb);
        if (eyes.shine.length) R.add('head', 'shine', any(eyes.shine), '#ffffff', eb);
        key('mouth', 'cheeks', 'face');
        var ny = C[1] - 3.2 * hk, mz = C[1] - 10.8 * hk;
        R.add('head', 'nose', R.onFront('head', any([twin(ell([1.7, 0.3, 0.4], [2.1, 1.7, 1.6])), ell([0, -0.7, 0.4], [1.9, 1.9, 1.5])], 1), 0, ny, 0, hk, 0.1), paint('nose'), near(ny - 5 * hk, ny + 5 * hk, 7 * hk));
        if (mouth === 2) R.add('head', 'tongue', R.onFront('head', ell([0, 0, 0], [3 * hk, 2 * hk, 1]), 0, mz - 1 * hk, 0), '#d9503f', near(mz - 6 * hk, mz + 2 * hk, 6 * hk));
        if (mouth === 3) R.add('head', 'tongue', R.onFront('head', ell([0, -1 * hk, 0.2], [2.1 * hk, 2.8 * hk, 1.2]), 0, mz - 0.6 * hk, 0), '#f2668b', near(mz - 8 * hk, mz + 2 * hk, 6 * hk));
        if (p.blush >= 1) R.add('head', 'blush', any([-1, 1].map(function (s) { return R.onFront('head', ell([0, 0, 0], [2.6 * hk, 1.7 * hk, 0.75]), s * 13 * hk, ey - 7.4 * hk, 0); })), '#ff8f9f', near(ey - 12 * hk, ey));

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
        var o = { col: col, skin: skin, fine: fine, draft: draft, key: key, onTop: onTop };
        L.eye = [ex, ey]; L.temple = 20 * hk;
        L.chinBed = low; var chin = L.chin; L.chin = low; wearHead(p, R, L, o); L.chin = chin;
        key('neck', 'belly', 'saddle');
        wearNeck(p, R, { bone: 'chest', y: CHIN - 6.6, z: -1, lift: bib ? 0.6 : 0, box: { box: [[-24, 10, -20], [24, CHIN + 2, 26]], cell: fine + 0.05, reach: 0.9, avoid: [['head', g + 1], ['legFL', g + 0.8], ['legFR', g + 0.8], ['legFL_0', 1], ['legFR_0', 1]] } }, o);
        if (p.saddle) { // packs, bows and wings on the back: the shared ones, turned so that "up" points out of the back
          key('saddle', 'tailSize', 'belly');
          var tip = -1.36, V2 = leaning(R, 'chest', [0, 20, -1.6], tip), at2 = V2.bones.chest.at, high = 44;
          while (high > 0 && at2(0, high, 0) > 0) high -= 0.1;
          backWear(p, V2, L, Object.assign({}, o, { onTop: function (b, z) { var y = 44; while (y > 0 && at2(0, y, z) > 0) y -= 0.1; return y; }, seat: { bone: 'chest', z: 1, drop: 36 - high, box: [[-24, -12, -15], [24, 40, 16]], avoid: [['head', g + 1.2], ['legFL', g + 0.8], ['legFR', g + 0.8], ['legFL_0', 1], ['legFR_0', 1]] } }));
        }
        if (p.hold) {
          var out = lerp(L.links[last].from, L.links[last].to, 0.5);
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
