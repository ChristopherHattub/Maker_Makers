      // =======================================================================
      // Articulated bugs (source: tools/flexi-v2/bug.js), shared by the beetle, ant and grasshopper pages.
      // A head with standing antennae and one long body cut into thorax and abdomen pieces, which turn sideways on cone pins. The six legs lie flat on
      // the bed: each has a hip that swings on a cone pin and hinges for the thigh, the knee and the ankle, so that the bug can stand up on them.
      // A species (BUG, set in its own file) gives the proportions: the body, the head, the legs, the antennae and the markings.
      // =======================================================================
      var WARDROBE = [RACK.hat, RACK.eyewear, RACK.neck, LONG_BACK, { id: 'paws', label: 'Feet', items: [['Bare feet']].concat(RACK.paws.items.slice(1)) }, RACK.tailwear, { id: 'hold', label: 'Holding', items: [['Empty hands']].concat(RACK.hold.items.slice(1)) }];
      var MARKS = ['Plain', 'Stripes', 'Spots', 'Hearts', 'Diamonds', 'Flowers', 'Patches'], TAILS = ['Round', 'Pointed', 'Heart', 'Star'], TIPS = ['Round bulbs', 'Clubs', 'Hearts', 'Plain'], MOUTHS = ['Mandibles', 'Smile', 'Both', 'Little o'], FEET = ['Claws', 'Round toes'];

      function headed(f, x0, z0, a, r) { var q = around(f, a, r); return function (x, y, z) { return q(x - x0, y, z - z0); }; } // a function along +z, turned to heading a and moved r mm out from (x0, z0)

      // Sizes for the current sliders, in mm at 100% size. s runs backwards from the middle of the head, y up from the bed.
      // BUG.body gives rows [s, belly, back, half width], cuts: where the pins sit, legs: s of the three hips, rim: how high the belly keeps widening, end: s of the tail,
      // hinge: the cut that is a hinge instead of a pin, so that the abdomen can hang down.
      function layout(p) {
        var g = clamp(p.gap / (p.size / 100), 0.32, 0.5), hk = p.headSize / 100, ck = p.chub / 100, tk = p.tailSize / 100, lk = p.legLength / 100, L = { g: g, chin: 0, crown: 0, links: [] }, H = BUG.head, B = L.body = BUG.body(p, ck, tk), i;
        L.hr = H.r.map(function (v) { return v * hk; }); L.hc = H.c.map(function (v) { return v * hk; }); L.top = L.hc[1] + L.hr[1]; L.hk = H.hat * hk; L.wreath = true;
        var N = Math.ceil(4 * (B.end + 2)), T = [[], [], [], []], push = (hk - 1) * H.back; // a bigger head sits a little further forward
        for (i = 0; i <= N; i++) for (var k = 1; k < 4; k++) T[k].push(profile(B.rows, i / 4, k));
        for (i = 0; i <= N; i++) { var a = Math.max(i - 1, 0), b = Math.min(i + 1, N), f = 4 / (b - a), sl = Math.max(Math.abs(T[2][b] - T[2][a]), Math.abs(T[3][b] - T[3][a])) * f; T[0].push(1 / Math.sqrt(1 + sl * sl)); }
        function look(k) { var v = T[k]; return function (s) { var q = clamp(s * 4, 0, N - 0.001), j = q | 0; return v[j] + (v[j + 1] - v[j]) * (q - j); }; }
        L.steep = look(0); L.lo = look(1); L.hi = look(2); L.w = look(3); L.J = B.cuts; L.R = []; L.face = []; L.mid = []; L.push = push;
        L.J.forEach(function (J, j) {
          var R = clamp(Math.min(L.w(J), L.w(J - 4)) - g - 1.4, 3, 4.1);
          L.R.push(R); L.face.push(J - R - 1.1); L.mid.push(Math.max((Math.max(L.lo(J), 0) + L.hi(J)) / 2 - 0.4, R + 0.4));
        });
        L.J.forEach(function (J, j) {
          var next = L.J[j + 1], to = next ? L.face[j + 1] : B.end, m = (L.face[j] + to) / 2;
          L.links.push({ r: L.R[j], w: L.w(m), h: L.hi(m), from: L.face[j] - J, next: next ? next - J : 0, to: to - J });
        });
        L.bands = Math.min(3, L.J.length - 2); // the pieces that wear jumpers and saddles; bows and stripes go on the ones behind
        L.chain = L.J.map(function (J) { return { x: 0, z: -J, turn: Math.PI, bend: 0 }; });
        L.end = L.face[0]; L.span = B.end;

        // legs: hip, thigh, shin, foot. next: from a joint to the one after it.
        var hip = L.hip = { R: 3.1, y: 4, wall: 3.1 + 1.1 }, kn = L.knee = hinge(3.8, 3.9, Math.min(g, 0.5), 1.3, 3.5), out = hip.R + g + 0.9 + kn.far;
        L.legs = []; L.legSets = {};
        [1, 2, 3].forEach(function (k) {
          var d = BUG.leg(k, lk), a = BUG.legAt[k] / 180 * Math.PI, s0 = B.legs[k - 1], id = d.id;
          var set = L.legSets[id] = L.legSets[id] || { id: id, d: d, links: [{ next: out }, { next: d.thigh }, { next: d.shin }, { next: 0, len: d.foot }] };
          var x0 = L.w(s0) - Math.max(B.rim - 8.4, 0) * 0.9 + 0.3; // the wall of the body where the top of the hip passes under it
          [-1, 1].forEach(function (sd) {
            var h = sd * a, sn = Math.sin(h), c = Math.cos(h), fx = sd * x0, fz = -s0, x = fx + hip.wall * sn, z = fz + hip.wall * c, chain = [];
            set.links.forEach(function (q) { chain.push({ x: x, z: z, turn: h }); x += q.next * sn; z += q.next * c; });
            L.legs.push({ id: 'leg' + (sd < 0 ? 'L' : 'R') + k, k: k, s: sd, set: set, chain: chain, y: [hip.y, kn.y, kn.y, kn.y], root: [fx - sd * 4.4, fz] });
          });
        });
        return L;
      }

      function buildBug(p, draft) {
        var L = layout(p), g = L.g, B = L.body, R = new Rig(draft ? 1.2 : 0.62), S = new Rig(draft ? 1.2 : 0.62), fine = draft ? 1 : 0.52, hk = p.headSize / 100;
        function paint(k) { return COLORS[Math.round(p[k])][1]; }
        function col(slot, trim) { return itemColor(WARDROBE, p, slot, trim); }
        function skin(b, t) { var at = R.bones[b].at; return function (x, y, z) { return at(x, y, z) - t; }; }
        var base = [p.size, p.gap, p.chub, draft ? 1 : 0].join(','), hide = paint('skin'), hot = paint('accent'), marks = Math.round(p.marks), horn = Math.round(p.horn || 0), back = Math.round(p.saddle), feet = Math.round(p.paws), last = L.links.length - 1, tipKind = Math.round(p.tailTip), seatLink = 1;
        function key() { R.key = [base, p.headSize].concat(Array.prototype.slice.call(arguments).map(function (k) { return p[k]; })).join(','); }

        // ---- the body, before it is cut: s runs back from the middle of the head ----
        var tk = p.tailSize / 100, tail = null, e0 = B.end - 3;
        if (tipKind === 1) tail = path([[0, 4.4, e0 - 4, 4.4 * tk], [0, 3.8, e0 + 4 * tk, 2.8 * tk], [0, 3.2, e0 + 10 * tk, 1.3 * tk]]);
        if (tipKind > 1) tail = put(pillow([null, null, heart2(7), star2(5, 8.4, 4.4)][tipKind], 1.6, 2.2), [0, 3.4, e0 + 4], 0, tk, tipKind === 2 ? 90 : -90);
        function body(x, y, s) {
          var hi = L.hi(s), lo = L.lo(s), w = L.w(s), rim = Math.min(B.rim, hi * 0.6), X = (Math.abs(x) + Math.max(rim - y, 0) * 0.9) / w, Y = Math.max(y - rim, 0) / (hi - rim);
          var d = (Math.pow(Math.pow(X, B.box || 2) + Math.pow(Y, B.box || 2), 1 / (B.box || 2)) - 1) * Math.min(w, hi - rim) * 0.95 * L.steep(s);
          d = smax(d, s - B.end, 2.4);
          if (lo > 0) d = smax(d, lo - y, 1);
          return d;
        }

        // ---- the pieces ----
        var cut = slices(L, g, 0.24), n = cut.n, own = cut.own, box = cut.box, X = 0, high = 0, hinged = B.hinge === undefined ? -1 : B.hinge, plain = [];
        B.rows.forEach(function (q) { X = Math.max(X, q[3]); high = Math.max(high, q[2]); }); X += 6;
        var pet = hinged < 0 ? null : hinge(Math.min(L.mid[hinged], 5), 4.6, Math.min(g, 0.5), 1.8, 4.4, Math.min(L.mid[hinged], 5)); // lets the abdomen hang from the waist
        function pivot(f) { return function (x, y, s) { return f(x, y, s - L.J[hinged]); }; }
        function hipFrame(q, f) { var sn = Math.sin(q.chain[0].turn), c = Math.cos(q.chain[0].turn), x0 = q.chain[0].x, z0 = q.chain[0].z; return function (x, y, s) { x -= x0; var z = -s - z0; return f(x * c - z * sn, y, x * sn + z * c); }; } // a function in the hip's axes, from (x, y, s)
        var hipPin = conePin([0, L.hip.y, 0], L.hip.R, Math.min(g, 0.5), 0.13);
        function flip(f) { return function (x, y, z) { return f(x, y, -z); }; }
        function tint(k) { return BUG.tint ? BUG.tint(p, k, paint, n) : hide; }
        for (var k = 1; k <= n; k++) (function (k) {
          var id = 'link' + (k - 1), a = L.links[k - 1], first = k - 1 === hinged, before = k === hinged, front = first ? pivot(pet.clear) : cut.front(k), rear = before ? function (x, y, s) { return s - L.J[hinged] - pet.R; } : k < n && cut.rear(k), cuts = [[own(k, front), 0]], hips = [], pins = [];
          if (!first) cuts.push(cut.hollow(k)[0]);
          if (before) cuts.push([own(k, pivot(pet.slot)), 0]); else if (rear) cuts.push([own(k, rear), 0]);
          L.legs.forEach(function (q) {
            if (q.k !== k) return;
            var H = L.hip, sn = Math.sin(q.chain[0].turn), c = Math.cos(q.chain[0].turn), face = [q.chain[0].x - H.wall * sn, -q.chain[0].z + H.wall * c];
            hips.push(cap([q.root[0], 4, -q.root[1]], [face[0], 4, face[1]], 4.6));
            pins.push(hipFrame(q, flip(hipPin.pin(H.R + 4.6))));
            cuts.push([own(k, hipFrame(q, function (x, y, z) { var u = z + H.wall + g / 2; return Math.min(u, 7.4 - Math.abs(x), (9 + g + Math.max(u, 0) - y) * 0.7071); })), 0]);
          });
          var hipped = hips.length ? any(hips) : null, stems = pins.length ? any(pins) : null, link = k < n && !before ? cut.pin(k) : null, dangle = first ? own(k, pivot(pet.tongue)) : null;
          function whole(bare) { return function (x, y, s) {
            var d = body(x, y, s);
            if (k === n && tail) d = smin(d, tail(x, y, s), 1.4);
            if (hipped && !bare) d = smin(d, hipped(x, y, s), 2);
            if (before) d = smin(smax(d, s - L.J[hinged] + 4, 1), Math.max(pivot(pet.cheeks)(x, y, s), L.J[hinged] - 9 - s), 1);
            d = smax(d, front(x, y, s) + 0.1, B.round || 2);
            return rear ? smax(d, rear(x, y, s) + 0.1, before ? 0.4 : B.round || 2) : d;
          }; }
          var span = [L.face[k - 1] - (first ? 0 : 1), k < n ? L.J[k] + L.R[k] + 1 : B.end + (tail ? 16 * tk : 1)];
          S.bone(id, 0, cuts);
          S.key = [base, p.links, p.tailSize, p.legLength, p.headSize, k === n ? p.tailTip : 0].join(',');
          var adds = [link, dangle, stems && own(k, stems)].filter(Boolean);
          S.add(id, id, own(k, whole()), tint(k), box(k, X + 6, 0, high + 3, span[0] - (first ? 8 : 1), span[1], adds.length ? { add: any(adds) } : {}));
          plain[k - 1] = own(k, whole(true));
        })(k);

        // ---- markings and clothes on the pieces ----
        function flatShape(kind) { return [null, null, null, function (x, y) { return heart2(4.4)(x, y); }, poly2([[0, 3.2], [4.8, 0], [0, -3.2], [-4.8, 0]]), flower2(5, 4.6, 1.7)][kind]; }
        L.links.forEach(function (a, i) {
          var id = 'link' + i, k = i + 1, n1 = i + 1, tip = i === last, at = S.bones[id].at, top = function (z, x) { var y = a.h + 6; while (y > 0 && at(x || 0, y, z) > 0) y -= 0.1; return y; };
          a.front = own(k, k - 1 === hinged ? pivot(pet.clear) : cut.front(k));
          var c = { id: id, tip: tip, at: at, mid: lerp(a.from, a.to, tip ? 0.3 : 0.5), top: top, box: { box: [[-a.w - 9, 0, a.from - 1], [a.w + 9, a.h + 14, a.to + 1]], cell: fine } }, thin = Object.assign({}, c.box, { reach: 1.4, under: 0.1 }), band = i < L.bands, bare = band && back && (i === seatLink || back === 6), waist = B.waist === k;
          S.key = [base, p.links, p.tailSize, p.legLength, p.headSize, marks, p.ridges, bare, p.seam, p.wings, back, p.abdomen, tip ? p.tailTip : 0].join(',');
          // a layer of colour, 3 mm deep: d is negative where it goes, in the body's own (x, y, s)
          // paint and trim laid over the shell; lip: lower edges slope at about 45 degrees, so they print without supports
          function coat(name, t, d, color, under) { var where = own(k, d); S.add(id, name + n1, function (x, y, z) { var v = at(x, y, z) - t, lip = Math.max(v + t, 0) * 1.1; v = Math.max(v, -3 - v); return v > 1.5 ? v : Math.max(v, where(x, y - lip, z), a.front(x, y, z) + 0.4); }, paint(color), Object.assign({}, thin, { under: under || 0.1 })); }
          if (BUG.deco) BUG.deco({ p: p, L: L, a: a, i: i, k: k, c: c, coat: coat, back: back, bare: bare, body: body });
          if (!tip && !waist && marks && marks < 6 && !bare && !(i === 0 && p.neck)) {
            var f = flatShape(marks), q = a.w / 17, m = c.mid;
            S.add(id, 'pattern' + n1, function (x, y, z) {
              var d = marks === 1 ? Math.abs(z - m) - 1.7 : marks === 2 ? Math.min(Math.hypot(x, z - m) - 2.6 * q, Math.hypot(Math.abs(x) - 6.8 * q, z - m) - 1.9 * q) : f(x, m - z);
              return Math.max(at(x, y, z) - 0.45, d, a.h * (marks === 1 ? 0.62 : 0.6) - y, a.front(x, y, z) + 0.4);
            }, paint('mark'), thin);
          }
          if (!band && !tip && !waist && p.ridges >= 1) { // two rows of bumps along the abdomen
            var l = []; [-1, 1].forEach(function (s) { [0.42, 0.7, 0.96].forEach(function (u) { var z = lerp(a.from, a.to, u) - 0.6, x = s * a.w * 0.62, y = c.top(z, x); l.push(ell([x, y - 0.2, z], [1, 1.1, 1.1])); }); });
            S.add(id, 'ridges' + n1, both(any(l), function (x, y, z) { return a.front(x, y, z) + 0.3; }), hot, thin);
          }
          if (band) {
            var worn = Object.assign({}, c, { at: function (x, y, z) { return Math.max(plain[i](x, y, z), z - a.to, a.from - z); } });
            if (i === 0) collar(p, S, a, worn, { col: col });
            if (back === 6 && !(p.neck && i === 0)) jumper(S, a, worn, { col: col });
          } else tailWear(p, S, id, i, a, Math.max(last, L.bands + 2), { col: col, fine: fine, mid: c.mid, top: c.top(c.mid) });
        });
        placeLinks(R, S, 'link', L.chain);
        L.links.forEach(function (a, i) { shareLink(R, S, 'link' + i, L.chain[i]); });

        // ---- legs: made once for each kind, copied to their places ----
        var toes = Math.round(p.feet), fk = p.pawSize / 100, kn = L.knee, bits = {};
        Object.keys(L.legSets).forEach(function (sid) {
          var set = L.legSets[sid], d = set.d, H = L.hip, W = 13, up = function (j) { return function (f) { return function (x, y, z) { return f(x, y, z - j); }; }; };
          // the shape of link i without its joints, from its own joint at z = 0 to the next one
          var F = [
            any([function (x, y, z) { return Math.max(Math.hypot(x, z) - 4.7, Math.abs(y - 4) - 4) * 0.9; }, cap([0, 4, 0], [0, 4, set.links[0].next - kn.far], 4.2, 3.9)], 0.8),
            d.thighShape || cap([0, 3.9, 4], [0, 3.9, d.thigh - 4], 4.2, 3.7),
            d.shinShape || any([cap([0, 3.8, 5], [0, 3.6, d.shin * 0.5], 3.9, 3.4), cap([0, 3.6, d.shin * 0.5], [0, 3.7, d.shin - 4], 3.4, 3.7)], 1),
            any([cap([0, 3.2, 4], [0, 2.8, d.foot - 6], 3.5, 2.9), ell([0, 2.9, d.foot * 0.42], [4 * fk, 3.6, 1.9]), ell([0, 2.7, d.foot * 0.68], [3.7 * fk, 3.3, 1.7])], 0.5)
          ], names = ['hip', 'thigh', 'shin', 'foot'];
          var claw = any([-1, 1].map(function (s) { var z = d.foot - 4.4; return toes ? ell([s * 1.9 * fk, 2.2, z + 2.6], [2.5 * fk, 2.5, 3.6 * fk]) : path([[s * 0.8, 2.6, z - 1, 2.6], [s * 2.6 * fk, 2.3, z + 2.6 * fk, 2.3], [s * 3 * fk, 1.6, z + 6.4 * fk, 1.4]]); }), 0.6);
          F.forEach(function (f, i) {
            var id = sid + i, next = set.links[i].next, fork = i < 3, cuts = [];
            if (i) cuts.push([kn.clear, 0]);
            else cuts.push([flip(hipPin.cut), 0.3], [function (x, y, z) { return (-H.wall + g / 2 + 0.24 * Math.abs(x) - z) * 0.97; }, 0]);
            if (fork) cuts.push([up(next)(kn.slot), 0]);
            S.bone(id, 0, cuts); S.key = [base, p.legLength, sid, i, i === 3 ? [toes, p.pawSize] : 0].join(',');
            var ends = up(next)(function (x, y, z) { return Math.max(kn.cheeks(x, y, z), -kn.far - 2.6 - z); }), shape = fork ? function (x, y, z) { return smin(smax(f(x, y, z), z - next + 3, 1), ends(x, y, z), 1); } : f;
            var zb = { box: [[-W, 0, i ? -1 : -6], [W, d.high || 12, next ? next + 5 : d.foot + 8]], cell: draft ? 0.9 : 0.46 };
            S.add(id, names[i], shape, hide, i ? Object.assign({ add: grow(kn.tongue, -0.16) }, zb) : zb);
            if (i) S.add(id, 'pin' + i, function () { return 9; }, hot, Object.assign({}, zb, { add: kn.tongue })); // the tongue again in the colour of the joint
            if (i === 3) S.add(id, 'toes', claw, hide, zb);
            var bx = Object.assign({}, zb, { under: 0.12 }), at = S.bones[id].at, thin = Object.assign({}, bx, { reach: 1.4 }), c1 = col('paws'), c2 = col('paws', 1);
            if (d.deco && i) d.deco(i, function (name, t, f) { S.add(id, name, function (x, y, z) { return Math.max(at(x, y, z) - t, f(x, y, z)); }, hide, thin); });
            S.key += '|' + feet;
            if (i === 3) at = function (x, y, z) { return Math.min(S.bones[id].at(x, y, z), claw(x, y, z)); };
            if (feet === 1 && i > 1) {
              var sock = i === 3 ? at : function (x, y, z) { return Math.max(at(x, y, z), Math.min(z - next, Math.hypot(y - kn.y, z - next) - kn.far + L.g + 0.95)); }; // thinner round the ankle, which has to turn
              S.add(id, 'paw' + i, grow(sock, 0.6), c1, bx);
              S.add(id, 'paw' + i + 'Trim', function (x, y, z) { return Math.max(sock(x, y, z) - 0.95, Math.abs(((z / 3.6) % 1 + 1) % 1 - 0.5) * 3.6 - 0.8, 6 - z); }, c2, Object.assign({}, bx, { under: 0.24 })); }
            if (feet === 2 && i === 3) {
              var boot = any([ell([0, 2.6, d.foot - 1.6], [4.8, 4.4, 6.4]), cap([0, 3.2, 6.6], [0, 3.4, d.foot - 5], 4.1)], 1);
              S.add(id, 'paw3', boot, c1, bx);
              S.add(id, 'paw3Trim', function (x, y, z) { return Math.max(boot(x, y, z) - 0.6, y - 1.4); }, c2, bx);
            }
            if (feet === 3 && i === 2) { S.add(id, 'paw2', function (x, y, z) { return Math.max(at(x, y, z) - 1, Math.abs(z - d.shin * 0.62) - 1.7); }, c1, bx); S.add(id, 'paw2Trim', function (x, y, z) { return Math.max(at(x, y, z) - 1.4, Math.abs(z - d.shin * 0.62) - 0.7); }, c2, bx); }
          });
        });
        // colours by part of the leg: a species names a paint for each, or leaves the body's
        L.legs.forEach(function (q) {
          var pin = p.knees >= 1 ? paint(['pinA', 'pinB', 'pinC'][q.k - 1]) : hide, sid = q.set.id, C = BUG.legPaint || {};
          S.entries.forEach(function (e) {
            if (e.bone.indexOf(sid) !== 0 || e.bone.length !== sid.length + 1) return;
            var i = +e.bone.slice(sid.length), paw = /^paw/.test(e.name), pinned = /^pin/.test(e.name);
            R.entries.push({ bone: q.id + '_' + i, name: paw ? 'paw' + q.id.slice(3) + e.name.slice(3) : q.id + e.name, tris: placeRing(e.tris, q.chain[i]), color: paw ? e.color : pinned ? pin : C[e.name] ? paint(C[e.name]) : e.color });
          });
        });

        // ---- head ----
        var H = BUG.head, ex = H.eye[0] * hk * p.eyeGap / 100, ey = H.eye[1] * hk, es = p.eyeSize / 100 * hk * H.eye[2], W = 24 * hk, wall = L.end - g / 2, chk = p.cheeks / 100, push = L.push, tall = Math.max(34 * hk, L.top + 4);
        R.bone('head', 0, [[cut.own(0, cut.rear(0)), 0]]);
        key('cheeks');
        var skull = any([H.shape(L, hk, chk), cap([0, L.mid[0], 0], [0, L.mid[0], -L.end - 1], L.R[0] + 2.4)], 3);
        R.add('head', 'head', function (x, y, z) { return smax(skull(x, y, z), -z - wall + 0.1, 1.4); }, BUG.headColor ? paint(BUG.headColor) : hide, { box: [[-W, 0, -L.J[0] - L.R[0] - 1], [W, tall, 27 * hk]], add: cut.pin(0) });
        var tone = parseInt(paint(BUG.headColor || 'skin').slice(1), 16), dark = (tone >> 16) + (tone >> 8 & 255) + (tone & 255) < 260; // the smile turns white on a dark face
        var at = R.bones.head.at, thin = { box: [[-W, 0, -L.end], [W, tall, 30 * hk]], cell: draft ? 0.8 : 0.45, reach: 1.4 }, mouth = Math.round(p.mouth);
        R.key += '|m' + mouth;
        if (mouth === 0 || mouth === 2) { var fz = R.front('head', H.jaw[0] * hk, (H.jaw[1] || 3.4) * hk).p[2]; R.add('head', 'fangs', any([-1, 1].map(function (s) { return path(H.jaws(s, hk, fz)); }), 0.6), BUG.jawColor ? paint(BUG.jawColor) : hot, thin); }
        if (mouth === 1 || mouth === 2) { var arc = [], my = H.mouth * hk; for (var i = -5; i <= 5; i++) { var x = i * 0.86 * hk, y = my + 0.07 * i * i * hk; arc.push([x, y, R.front('head', x, y).p[2], 0.62]); } arc = path(arc); R.add('head', 'mouth', function (x, y, z) { return Math.max(arc(x, y, z), at(x, y, z) - 0.35); }, dark ? '#ffffff' : mix(paint(BUG.headColor || 'skin'), '#2a1014', 0.45), thin); }
        if (mouth === 3) R.add('head', 'mouth', R.onFront('head', ell([0, 0, 0], [1.7 * hk, 2 * hk, 0.8]), 0, H.mouth * hk), '#8a3b2e', thin);
        if (marks && marks !== 1 && marks < 6 && !(p.hat && p.hat !== 9)) { key('cheeks', 'marks'); var f = flatShape(marks); R.add('head', 'headMark', function (x, y, z) { return Math.max(at(x, y, z) - 0.45, marks === 2 ? Math.min(Math.hypot(x, z + 5) - 2.8, Math.hypot(Math.abs(x) - 6.6, z + 3) - 2) : f(x, -5 - z), 14 * hk - y); }, paint('mark'), thin); }

        if (horn) {
          key('cheeks', 'horn', 'headSize');
          if ((horn === 1 || horn === 3) && !(p.hat && p.hat !== 9)) R.add('head', 'horn', any([cap([0, 15 * hk, 7 * hk], [0, 24 * hk, 11 * hk], 3.6 * hk, 2.4 * hk), cap([0, 24 * hk, 11 * hk], [0, 31 * hk, 15 * hk], 2.4 * hk, 1.2 * hk)], 1), hot, { box: [[-6 * hk, 8 * hk, 0], [6 * hk, 36 * hk, 22 * hk]], cell: draft ? 0.8 : 0.45, reach: 1.4 });
          if (horn === 2 || horn === 3) R.add('head', 'jaws', any([-1, 1].map(function (q) { return path([[q * 5.4 * hk, 2.4, 9 * hk, 2.8], [q * 9 * hk, 2, 17 * hk, 2.6], [q * 8.6 * hk, 1.6, 24 * hk, 2.2], [q * 4 * hk, 1, 30 * hk, 1.5]]); }), 0.6), hot, { box: [[-16 * hk, 0, 4], [16 * hk, 8, 36 * hk]], cell: draft ? 0.8 : 0.45, reach: 1.4 });
        }

        // ---- antennae: they stand on the head, leaning at most 45°, with a ring for every joint ----
        key('cheeks', 'antSize', 'tips');
        var ak = p.antSize / 100, tips = Math.round(p.tips), foot0 = H.antenna[0], stem = [[], [], [], []], way = H.antenna.map(function (q) { return [0, 1, 2].map(function (k) { return (foot0[k] + (q[k] - foot0[k]) * ak) * hk; }).concat(q[3]); });
        [-1, 1].forEach(function (s) {
          var P = way.map(function (q) { return [s * q[0], q[1], q[2], q[3]]; }), e = P[P.length - 1], d = P[P.length - 2], n, u;
          stem[0].push(path(P));
          for (n = 0; n < P.length - 1; n++) for (u = 0; u < 2; u++) { var t = (u + 0.5) / 2, c = [0, 1, 2, 3].map(function (k) { return lerp(P[n][k], P[n + 1][k], t); }), v = [0, 1, 2].map(function (k) { return P[n + 1][k] - P[n][k]; }), vl = Math.hypot(v[0], v[1], v[2]) / (H.bump || 0.7); if (n >= (H.beads || 0)) stem[BUG.band ? BUG.band((n - (H.beads || 0)) * 2 + u) : 0].push(cap(c.slice(0, 3).map(function (q, k) { return q - v[k] / vl; }), c.slice(0, 3).map(function (q, k) { return q + v[k] / vl; }), c[3] + (H.bump ? 1 : 0.75))); }
          var out = [e[0] - d[0], e[1] - d[1], e[2] - d[2]], ol = Math.hypot(out[0], out[1], out[2]); out = out.map(function (q) { return q / ol; });
          if (tips === 0) stem[3].push(ball([e[0], e[1] + 1, e[2]], 3.2 * hk));
          if (tips === 1) stem[3].push(cap([e[0] - out[0], e[1] - out[1], e[2] - out[2]], [e[0] + out[0] * 5, e[1] + out[1] * 5, e[2] + out[2] * 5], 2.6 * hk, 2.2 * hk));
          if (tips === 2) stem[3].push(put(pillow(heart2(4.6), 1.3, 1.9), [e[0], e[1] + 2.4, e[2]], 0, hk));
        });
        var hi = way.reduce(function (m, q) { return [Math.max(m[0], q[0]), Math.max(m[1], q[1]), Math.max(m[2], q[2])]; }, [0, 0, 0]), ab = { box: [[-hi[0] - 8, 8, -6], [hi[0] + 8, hi[1] + 14, hi[2] + 8]], cell: draft ? 0.8 : 0.45, reach: 1.2 };
        R.add('head', 'antennae', any(stem[0].concat([-1, 1].map(function (s) { var b = way[0]; return ell([s * b[0], b[1], b[2]], [3.4 * hk, 2.6 * hk, 3.4 * hk]); })), 0.8), BUG.antColor ? paint(BUG.antColor) : hide, ab);
        if (stem[1].length) R.add('head', 'antBeads', any(stem[1]), paint(BUG.beadColor), ab);
        if (stem[2].length) R.add('head', 'antRings', any(stem[2]), paint(BUG.ringColor), ab);
        if (stem[3].length) R.add('head', 'antTips', any(stem[3]), BUG.tipColor ? paint(BUG.tipColor) : hot, ab);

        // ---- eyes ----
        key('eyes', 'eyeSize', 'eyeGap', 'cheeks');
        var eyes = eyeShapes(R, Math.round(p.eyes), ex, ey, es), eb = { box: [[-W, 0, -4], [W, ey + 9 * es, 29 * hk]], cell: draft ? 0.8 : 0.45, reach: 3 };
        if (H.rim) R.add('head', 'eyeRim', any([-1, 1].map(function (s) { return R.onFront('head', function (x, y, z) { return Math.max(H.rimShape ? H.rimShape(s * x / es, y / es) * es : Math.hypot(x / 5.6, y / 6.2) * 5.6 - 5.6 * es, Math.abs(z) - 0.9); }, s * ex, ey, 0); })), paint(H.rim), thin);
        if (H.nose) R.add('head', 'nose', any([-1, 1].map(function (s) { return R.onFront('head', ell([0, 0, 0], [0.85 * hk, 0.7 * hk, 0.5]), s * H.nose[0] * hk, H.nose[1] * hk, 0); })), mix(paint(BUG.headColor || 'skin'), '#2a1014', 0.62), thin);
        R.add('head', 'eyes', any(eyes.ink), '#24222c', eb);
        if (eyes.shine.length) R.add('head', 'shine', any(eyes.shine), '#ffffff', eb);
        if (p.blush >= 1) R.add('head', 'blush', any([-1, 1].map(function (s) { return R.onFront('head', ell([0, 0, 0], [2.3 * hk, 1.5 * hk, 0.75]), s * (H.eye[0] + 1.6) * hk, (H.eye[1] - 6.4) * hk, 0); })), '#ff8f9f', thin);

        // ---- wardrobe ----
        function onTop(b, z) { var y = 40; while (y > 0 && R.bones[b].at(0, y, z) > 0) y -= 0.1; return y; }
        var o = { col: col, skin: skin, fine: fine, draft: draft, key: key, onTop: onTop }, seat = L.links[seatLink], bone = 'link' + seatLink, sz = L.chain[seatLink].z - lerp(seat.from, seat.to, 0.5), roomy = above(seat, Math.max(seat.h, L.links[seatLink - 1].h) + 1.2, g);
        L.eye = [ex, ey]; L.temple = L.hr[0]; L.eyeLift = 1;
        wearHead(p, R, L, o);
        key('saddle', 'links', 'bands', 'seam', 'tailSize', 'rear');
        o.seat = { bone: bone, z: sz, drop: 1, box: [[-24, 2, sz - 16], [24, 52, sz + 16]], avoid: Math.round(p.seam || 0) ? ['link' + (seatLink - 1), 'link' + (seatLink + 1)].map(function (b) { return [b, g + 1.3]; }) : [] }; // clear of the raised trim on the next slices
        R.bones[bone].cuts = R.bones[bone].cuts.slice(1, 2).concat(R.bones[bone].cuts.slice(3), [[function (x, y, z) { return roomy(x, y, L.chain[seatLink].z - z); }, 0]]); // its own pin and hips stay clear, the seams only below the back
        if (back && back < 6) backWear(p, R, L, o); else if (back === 7) backWings(p, R, o.seat, o);
        if (p.hold) {
          key('hold', 'holdSize', 'legLength');
          var P = L.legs[0].chain[3], out = L.legs[0].set.d.foot - 3;
          if (Math.round(p.hold) === 6) out = Math.max(out, 8.1 * p.holdSize / 100 + 4.4); // an egg is wide: keep it off the shin
          R.bone('legL1_3', 0, []);
          carry(p, R, { bone: 'legL1_3', bed: 0, x: P.x + out * Math.sin(P.turn), z: P.z + out * Math.cos(P.turn), lean: 0, grip: 5, avoid: [] }, o);
        }
        return { rig: R, L: L };
      }
