      // -----------------------------------------------------------------------
      // Flexi Whale: one smooth whale outline sliced into links behind a big head, with two turning flippers and a flat fluke, printed in place in one go.
      // Three species share the build: humpback, orca and beluga.
      // -----------------------------------------------------------------------
      var WARDROBE = [RACK.hat, RACK.eyewear, RACK.neck, LONG_BACK, RACK.tailwear, { id: 'hold', label: 'Tail holds', items: [['Nothing']].concat(RACK.hold.items.slice(1)) }];
      var KINDS = ['Humpback', 'Orca', 'Beluga'], MOUTHS = ['Smile', 'Little teeth', 'Little o'], FINS = ['By species', 'Tall fin', 'Small fin', 'No fin'], MARKS = ['By species', 'Plain', 'Spots', 'Stripes'], FLUKES = ['By species', 'Round', 'Heart', 'Wide'], AXLE = 9.6; // height of the flipper axles
      // Each species in mm at 100% size. H, W: height and half width of the body at six even steps from the neck to the fluke. back: from the neck joint to the
      // middle of the head, tip: from there to the nose. eye: y, z on the head. lip: the mouth line, [z, y] from the tip backwards; corner: where the mouth ends, seam: top of the pale throat when that is not the mouth line.
      // belly: how far up the belly colour goes, neck to tail (part of the height). fin: dorsal fin. flips: height and z of the flipper axles on the head,
      // none when they sit in the first link. flip: outline of a flipper, [out along it, across it] from the root round the leading edge. ang: its angle to the
      // body. tail: half a fluke, [x, z]. up: how far head and tail are lifted on the stage.
      var SPEC = [
        { H: [36.5, 34.5, 29.5, 24.5, 19.5, 15], W: [20.6, 20, 17, 14, 11, 8.4], back: 31, tip: 42, eye: [14.6, -4.6], eyeK: 0.7, lip: [[42, 15], [32, 16.4], [19, 16.8], [8, 15.6], [2.6, 13], [0, 9.4]], corner: 0, seam: [[42, 9.4], [30, 10.4], [18, 10.6], [8, 9], [-2, 7], [-14, 7.4], [-24, 9], [-37, 11]], belly: [0.3, 0.24], fin: 2, finLink: 0, flipZ: -20, ang: 1.02, bump: 1, up: [0.2, 0.75],
          flip: [[-3, 4], [5, 5.6], [16, 7], [30, 6.4], [44, 4.4], [52, 1], [51.4, -2], [42, -4.4], [28, -6], [14, -6.4], [4, -5], [-4, -3]],
          tail: [[5.4, -4], [6.6, 3], [11, 8.4], [20, 12.4], [29, 19], [34, 28], [27, 26.4], [18, 24.6], [8, 24], [2.4, 20.4]] },
        { H: [35.5, 40, 38, 32.5, 25.5, 18], W: [19, 21, 19.4, 16.4, 13, 9.4], back: 12.5, tip: 29, eye: [15.8, 9], eyeK: 0.8, lip: [[29, 9.4], [22, 8.2], [12, 8.4], [4, 11], [-2, 14.4], [-9, 15], [-18, 12.4]], corner: 0, belly: [0.2, 0.22], fin: 1, finLink: 1, ang: 1, up: [0.1, 0],
          flip: [[-3, 3.8], [4, 5.4], [11, 9.2], [21, 11], [31, 8.4], [37, 1.6], [35, -4.4], [26, -8.6], [14, -8.6], [4, -5.4], [-4, -3]],
          tail: [[6, -4], [7.4, 3], [13, 7], [21, 12], [28, 20], [30, 27.6], [23, 25.4], [15, 22.4], [7, 23], [2, 19.6]] },
        { H: [34.5, 40, 38, 32.5, 25.5, 18], W: [18.8, 21.4, 19.8, 16.8, 13.2, 9.6], back: 12.5, tip: 25.6, eye: [14.8, 3.4], eyeK: 0.84, lip: [[26, 9.2], [21, 7.8], [15, 7.4], [10, 9], [6, 12]], corner: 6, belly: [0.68, 0.6], fin: 3, finLink: 1, ang: 1.02, up: [0.1, 0],
          flip: [[-3, 3.6], [3, 4.8], [9, 8.6], [17, 10.8], [26, 8.6], [31, 2], [28, -4], [19, -7.4], [9, -7.2], [3, -4.8], [-3, -3]],
          tail: [[6, -4], [7.4, 3], [13, 7], [20, 13], [25.6, 21], [26, 28.4], [19, 26], [11, 23.6], [5.6, 23.4], [1.8, 20]] }
      ];
      var SPAN = SPEC.map(function (q) { return q.tail.reduce(function (m, t) { return Math.max(m, t[0]); }, 0); }); // half the width of each fluke
      // A smooth value through evenly spaced points l at t = 0..1.
      function along(l, t) {
        var n = l.length - 1, i = Math.min(Math.floor(clamp(t, 0, 1) * n), n - 1), u = clamp(t, 0, 1) * n - i, a = l[Math.max(i - 1, 0)], b = l[i], c = l[i + 1], d = l[Math.min(i + 2, n)];
        return b + 0.5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)));
      }
      // A smooth closed outline through the points.
      function curvy(p) {
        var out = [], n = p.length;
        for (var i = 0; i < n; i++) for (var j = 0; j < 5; j++) {
          var u = j / 5, a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], d = p[(i + 2) % n];
          out.push([0, 1].map(function (k) { return b[k] + 0.5 * u * (c[k] - a[k] + u * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k] + u * (3 * (b[k] - c[k]) + d[k] - a[k]))); }));
        }
        return poly2(out);
      }
      // A height that follows a line of points [z, y] with falling z.
      function follow(l) {
        return function (z) {
          for (var i = 1; i < l.length - 1 && z < l[i][0]; i++);
          var t = clamp((l[i - 1][0] - z) / (l[i - 1][0] - l[i][0]), 0, 1);
          return lerp(l[i - 1][1], l[i][1], t);
        };
      }

      // Sizes for the current sliders, in mm at 100% size. The head sits in front (z > 0) and the links run backwards from it.
      function layout(p) {
        var sp = SPEC[Math.round(p.species)], g = clamp(p.gap / (p.size / 100), 0.32, 0.58), hk = p.headSize / 100, ck = p.chub / 100, tk = p.tailSize / 100, L = { g: g, hk: 0.8 * hk, ck: ck, chin: 0, links: [], sp: sp }, i, l = L.links;
        var bands = Math.round(p.bands), n = Math.round(p.links);
        L.chest = 0; L.hip = bands + 1; L.body = bands + 2; // number of links before the tail
        l.push({ r: 4.4, wall: 13, legs: sp.flipZ ? 0 : 1, slope: 0.17, lift: 0.07 }); // carries the flippers, except on a humpback
        for (i = 0; i < bands; i++) l.push({ r: 4.4, wall: 9, slope: 0.18, lift: 0.05 });
        l.push({ r: 4.2, wall: sp.flipZ ? 9 : 7, slope: 0.22, lift: 0.05 });
        for (i = 0; i < n; i++) { var t = i / Math.max(n - 1, 1); l.push({ r: lerp(4, 3.5, t), wall: lerp(sp.flipZ ? 9 : 7, 5, t), len: 19, slope: lerp(0.24, 0.34, t), lift: 0.05 }); }
        sizeLinks(l, g);
        var s = 0, all = l.reduce(function (q, a) { return q + (a.next || a.to); }, 0) - l[0].from;
        l.forEach(function (a) { a.s = s - l[0].from; s += a.next; a.round = 1.6; });
        L.env = function (q) { var u = q / all, k = lerp(1, tk, clamp(u * 2 - 0.6, 0, 1)); return { w: along(sp.W, u) * ck * k, h: along(sp.H, u) * k, u: clamp(u, 0, 1) }; };
        l.forEach(function (a) { var e = L.env(a.s + lerp(a.from, a.to, 0.5)); a.w = e.w; a.h = e.h; a.u = e.u; });
        var end = l[l.length - 1], e0 = L.env(end.s + end.from), fk = p.flukeSize / 100, flat = Math.round(p.fluke); // the last link runs out into the fluke
        end.w = e0.w; end.h = e0.h; end.to = end.from + 14 + 31 * fk; end.side = [0, 22, 24, 1.25 * SPAN[Math.round(p.species)]][flat] * fk || SPAN[Math.round(p.species)] * fk; end.side += 2;
        L.r0 = sp.back * hk; L.end = L.r0 + l[0].from; L.joint0 = hitch(l[0].from, l[0].r, g, 0);
        L.hr = [14.6 * hk, 9.6 * hk, 12 * hk]; L.eye = [16 * hk, sp.eye[0] * hk]; L.tip = sp.tip * hk; L.wreath = true;
        L.chain = runLinks(l, 0, -L.r0, Math.PI, function (i) { return i < L.body ? 0 : -0.2 * p.curl / 100 * Math.min(0.5 + (i - L.body) * 0.3, 1); });
        // The flippers: which piece they turn in, how far out the wall of the pocket is and where the axle sits.
        L.flips = sp.flipZ ? { bone: 'head', side: sp.W[0] * lerp(ck, 1, 0.5) * hk - 5, z: sp.flipZ * hk } : { bone: 'link0', side: l[0].w - 5, z: L.chain[0].z - l[0].from - 11.5 };
        return L;
      }

      // A plate on the bed with outline g(x, z), rim mm thick at its edge and swelling by up to `swell` mm further in.
      function paddle(g, rim, swell) {
        return function (x, y, z) { var d = g(x, z); return smax(d, (y - rim - swell * (1 - Math.exp(Math.min(d, 0) / 4))) * 0.8, 1); };
      }
      // An ellipsoid with a blunter nose along z: the higher e, the blunter.
      function blunt(c, r, e) {
        var m = Math.min(r[0], r[1], r[2]);
        return function (x, y, z) { return (Math.pow(Math.pow(Math.hypot((x - c[0]) / r[0], (y - c[1]) / r[1]), e) + Math.pow(Math.abs(z - c[2]) / r[2], e), 1 / e) - 1) * m * 0.9; };
      }

      function buildWhale(p, draft) {
        var L = layout(p), g = L.g, R = new Rig(draft ? 1.4 : 0.7), S = new Rig(draft ? 1.4 : 0.7), fine = draft ? 1.1 : 0.6, i, hk = p.headSize / 100, sp = Math.round(p.species), SP = L.sp;
        function paint(k) { return COLORS[Math.round(p[k])][1]; }
        function col(slot, trim) { return itemColor(WARDROBE, p, slot, trim); }
        function skin(b, t) { var at = R.bones[b].at; return function (x, y, z) { return at(x, y, z) - t; }; }
        var base = [p.size, p.gap, p.chub, p.species, p.bands, p.links, p.tailSize, draft ? 1 : 0].join(','), hide = paint('skin'), tummy = paint('tummy'), dot = paint('patch'), edge = paint('edge'), last = L.links.length - 1, back = Math.round(p.saddle), marks = Math.round(p.marks);
        var finKind = Math.round(p.fin) || SP.fin, fk = p.flipSize / 100, flukeKind = Math.round(p.fluke), face = sp === 2 ? tummy : hide, faint = mix(hide, dot, 0.45);
        function key() { R.key = [base, p.headSize].concat(Array.prototype.slice.call(arguments).map(function (k) { return p[k]; })).join(','); }
        var finLink = SP.finLink, seatLink = finKind === 3 ? 1 : finLink + 1, flipAt = L.flips;

        // The fluke: two swept lobes, a round paddle or a heart, flat on the bed.
        function fluke(c) {
          var k = p.flukeSize / 100, kx = k * (flukeKind === 3 ? 1.25 : 1), W = SP.tail.reduce(function (m, q) { return Math.max(m, q[0]); }, 0) * kx, o2;
          if (flukeKind === 1) o2 = any2([ell2([0, c + 14 * k], [20 * k, 13 * k]), rod2([0, c - 2], [0, c + 8], 5)]);
          else if (flukeKind === 2) { var hf = heart2(19 * k); o2 = any2([function (x, z) { return hf(x, z - c - 15 * k); }, rod2([0, c - 2], [0, c + 8], 5)]); W = Math.max(W, 22 * k); }
          else {
            var h = SP.tail.map(function (q) { return [q[0] * (q[1] < 1 ? 1 : kx), c + q[1] * (q[1] < 1 ? 1 : k)]; });
            o2 = curvy(h.concat([[0, h[9][1] - 1.6 * k]], h.slice().reverse().map(function (q) { return [-q[0], q[1]]; }), [[0, c - 4]]));
            if (SP.bump) { var plain2 = o2; o2 = function (x, z) { return plain2(x, z) + (z > c + 17 * k ? 0.45 * (1 + Math.cos(x * 1.5)) : 0); }; }
          }
          // The rim runs all round, on a humpback only along the trailing edge.
          return { o: o2, W: W + 2, end: c + 32 * k, lead: function (x, z) { return SP.bump ? c + 15 * k + Math.abs(x) * 0.25 - z : c - 4 - z; } };
        }
        function any2(l) { return function (x, y) { return smin(l[0](x, y), l[1](x, y), 3); }; }
        // ---- the body and the tail ----
        function sideMark(a, f) { return function (x, y, z) { return f(a.s + z, y / L.env(a.s + z).h, y); }; } // drawn over the whole flank: s along the body, y as a part of its height
        buildLinks(S, L.links, {
          g: g, id: 'link', first: false, fine: fine, color: function () { return hide; }, key: function (i) { return [base, marks, p.throat, i === last ? [flukeKind, p.flukeSize] : 0].join(','); },
          sole: function (a, i) { return { y: lerp(SP.belly[0], SP.belly[1], a.u) * a.h, name: 'belly' + (i + 1), color: tummy }; },
          shape: function (a, i, tip) {
            var fl = tip && fluke(a.from + 12), plate = tip && paddle(fl.o, 2, 2.6), spine = tip && cap([0, 5, a.from + 4], [0, 1.6, a.from + 34], 5.6, 1.8);
            return function (x, y, z) {
              var e = L.env(a.s + z), step = lerp(1.02, 0.975, clamp((z - a.from) / (a.to - a.from), 0, 1)), mid = lerp(0.47, 0.42, e.u), hh = (1 - mid) * e.h * step, w = e.w * step; // each link stands a little proud of the one in front
              if (tip) { var u = clamp((z - a.from) / 26, 0, 1), k = 1 - 0.8 * u * u * (3 - 2 * u); hh = 0.58 * a.h * k; w = a.w * lerp(1, 0.42, u); return smin(smax(smin((Math.hypot(x / w, (y - 0.42 * a.h * k) / hh) - 1) * Math.min(w, hh) * 0.9, spine(x, y, z), 3), z - a.from - 30, 2), plate(x, y, z), 3.4); }
              return smax((Math.hypot(x / w, (y - mid * e.h * step) / hh) - 1) * Math.min(w, hh) * 0.9, a.front(x, y, z) + 0.1, 2);
            };
          },
          cuts: function (a, i) { return flipAt.bone === 'link' + i ? flipCuts(L.chain[i].z - flipAt.z) : []; },
          deco: function (a, i, c) {
            var n = i + 1, thin = Object.assign({}, c.box, { reach: 1.4, under: 0.1 }), m = c.mid, at = c.at;
            if (c.tip) {
              var fl = fluke(a.from + 12), whole = c.at, fb = { box: [[-fl.W - 3, 0, a.from], [fl.W + 3, a.h + 2, fl.end + 5]], cell: fine, reach: 0.9, under: 0.1 }, start = a.from + (sp === 2 ? 12 : 15);
              S.key += '|f' + flukeKind + ',' + p.flukeSize;
              S.add(c.id, 'fluke', function (x, y, z) { return Math.max(whole(x, y, z) - 0.15, start + Math.abs(x) * 0.3 - z, 1.4 - y); }, paint('flukePaint'), fb);
              S.add(c.id, 'flukeTrim', sp === 2 ? function (x, y, z) { return Math.max(whole(x, y, z) - 0.25, fl.W * 0.66 - Math.abs(x) - 0.25 * (z - fl.end + 12)); } : function (x, y, z) { return Math.max(fl.o(x, z) - 0.5, y - (SP.bump ? 1.7 : 2), fl.lead(x, z)); }, paint('flukeEdge'), fb);
            }
            if (finKind < 3 && i === finLink) { // the dorsal fin, swept back; its tip may reach over the next link
              var b = c.top(m, 0) - 2.5, tall = finKind === 1, fm = m + (finLink ? 0 : 2.4), o2 = curvy((tall ? [[-10.6, -1], [-7.6, 4], [-3, 11], [2.6, 17.6], [8.6, 22.6], [11.6, 22.4], [10.2, 16], [9.4, 10], [9.8, 4], [10.6, -1]] : [[-11, -1], [-6, 3], [-1, 7.4], [4, 10.4], [6.8, 10], [6, 6.6], [6.8, 3], [9.6, -1]]).map(function (q) { return [fm + q[0], b + q[1]]; })), top = tall ? 23 : 11;
              var B = S.bones[c.id], was = B.cuts;
              B.cuts = [was[1], [above(a, a.h + 2, g), 0]];
              S.key += '|fin' + finKind;
              S.add(c.id, 'fin' + n, function (x, y, z) { var up = clamp((y - b) / top, 0, 1), d = o2(z, y), half = lerp(2.6, 1.2, up) + 2.8 * Math.exp(-Math.max(y - b, 0) / 2.6); return smax(d, (Math.abs(x) - half * clamp(0.55 - d / 6, 0.55, 1)) * 0.85, 1.2); }, paint('finPaint'), { box: [[-8, 0, m - 16], [8, b + top + 3, m + 18]], cell: fine, reach: 0.9, under: 0.1 });
              if (tall && sp === 1) S.add(c.id, 'finTrim' + n, function (x, y, z) { return Math.max(o2(z, y) - 0.4, Math.abs(x) - lerp(2, 0.9, clamp((y - b) / top, 0, 1)), -1.2 - o2(z, y), fm + 9 - z, b + 4 - y); }, paint('flukeEdge'), { box: [[-8, 0, m - 16], [8, b + top + 3, m + 18]], cell: fine, reach: 0.9, under: 0.1 });
              B.cuts = was;
            }
            if (!c.tip) { // markings
              var mk = marks === 0 ? (sp === 1 ? 4 : sp === 0 ? 5 : 6) : marks, f = null, s1 = L.links[1].s, s2 = L.links[2].s, end2 = s2 + L.links[2].next;
              S.key += '|mk' + mk;
              if (mk === 4) { // orca: a white flame along the flank, a grey saddle behind the fin
                var fire = any2([rod2([s2 + 3, 5], [end2 + 3, 16], 5, 3.4), rod2([s2, 3], [end2 + 14, 4], 4, 3)]), pale = ell2([s1 + 18, 26], [5, 10]);
                if (i >= 1) S.add(c.id, 'marks' + n, function (x, y, z) { return Math.max(at(x, y, z) - 0.4, fire(a.s + z, y)); }, dot, thin);
                if (i === 1 || i === 2) S.add(c.id, 'saddle' + n, function (x, y, z) { return Math.max(at(x, y, z) - 0.4, pale(a.s + z, y), -ell2([s1 + 14.4, 23], [4.6, 9])(a.s + z, y)); }, mix(hide, dot, 0.5), thin);
              }
              if (mk === 5) f = function (s, v, y) { return Math.abs(v - 0.66 - 0.11 * Math.sin(s / 8)) * a.h - 2.6 - 1.5 * Math.sin(s / 5); }; // humpback: a soft wavy band
              if (mk === 6) f = function (s, v) { return (Math.abs(v - lerp(SP.belly[0], SP.belly[1], a.u)) - 0.075) * a.h; }; // beluga: the blue back fades into the white belly
              if (mk === 2) f = function (s, v) { var d = 9; [[0.5, 0.72], [0.24, 0.5], [0.8, 0.5]].forEach(function (q) { d = Math.min(d, Math.hypot(s - a.s - lerp(a.from, a.to, q[0]), (v - q[1]) * a.h) - 2.4 * Math.sqrt(a.h / 34)); }); return d; };
              if (mk === 3) f = function (s, v, y) { var d = 9; (a.wall > 6 ? [0.3, 0.72] : [0.5]).forEach(function (q) { d = Math.min(d, Math.abs(s - a.s - lerp(a.from, a.to, q)) - 1.5 + 0.12 * (a.h * 0.7 - y)); }); return Math.max(d, a.h * 0.42 - y); };
              if (f) { var fs = sideMark(a, f); S.add(c.id, 'marks' + n, function (x, y, z) { return Math.max(at(x, y, z) - (mk === 6 ? 0.15 : 0.4), fs(x, y, z)); }, mk === 5 ? faint : mk === 6 ? mix(hide, tummy, 0.5) : dot, thin); }
            }
            if (i === 0) collar(p, S, a, Object.assign({}, c, { mid: a.from + 4.4 }), { col: col });
            if (back === 6 && i > 0 && i <= L.hip) jumper(S, a, c, { col: col });
            if (i >= L.body) tailWear(p, S, c.id, i, a, last, { col: col, fine: fine, mid: c.mid, top: c.top(c.mid) });
          }
        });
        placeLinks(R, S, 'link', L.chain);
        L.links.forEach(function (a, i) { shareLink(R, S, 'link' + i, L.chain[i]); });

        // ---- flippers: each turns on an axle, in the head of a humpback and in the first link of the others ----
        // Room for the flippers on both sides, its rim opening at 45 degrees, and the bores for their axles. at: z of the axle in the axes of the piece.
        function flipCuts(at, back) {
          var l = [], x0 = flipAt.side;
          [-1, 1].forEach(function (s) {
            l.push([function (x, y, z) { return (s * x - x0 - Math.max(0, Math.hypot(y - AXLE, z - at) - 6.4)) * 0.7071; }, 0.2]);
            l.push([function (x, y, z) { return g + 0.12 - axle(s * x, Math.hypot(y - AXLE, z - at), x0); }, 0.3]);
          });
          return l;
        }
        function flippers() {
          [['legFL', -1], ['legFR', 1]].forEach(function (q) {
            var id = q[0], s = q[1], x0 = flipAt.side, zc = flipAt.z, X = x0 + 3.4, sn = Math.sin(SP.ang), cs = Math.cos(SP.ang), wide = Math.sqrt(fk), out = curvy(SP.flip.map(function (q) { return [q[0] * fk, q[1] * wide]; })), o2 = out, len = SP.flip.reduce(function (m, q) { return Math.max(m, q[0]); }, 0) * fk;
            if (SP.bump) { // knobbly leading edge
              var knobs = [7, 14.5, 22, 29.5, 37, 44].map(function (u, j) { var v = 0; while (out(u * fk, v) < 0) v += 0.1; return [u * fk, v - 0.5, 2.6 - j * 0.16]; });
              o2 = function (u, v) { var d = out(u, v); knobs.forEach(function (k) { d = smin(d, Math.hypot(u - k[0], v - k[1]) - k[2], 1.2); }); return d; };
            }
            var U = function (x, z) { return (x - X) * sn + (zc - z) * cs; }, here = function (x, z) { var a = x - X, b = zc - z; return o2(a * sn + b * cs, a * cs - b * sn); }; // leading edge outwards and forwards
            // The blade slopes from the shoulder down to its tip. Under its rim it narrows at 45 degrees to a keel that stands on the bed, so it needs no support.
            var rimAt = function (x, z) { var t = 1 - clamp(U(x, z) / (len * 0.86), 0, 1); return 0.5 + 8 * t * t; };
            var keel = rod2([X + 1 * sn, zc - 1 * cs], [X + len * 0.6 * sn, zc - len * 0.6 * cs], 2.4, 1.4);
            var plate = function (x, y, z) {
              var d = here(x, z), m = rimAt(x, z);
              return smax(Math.min(Math.max(d, (d + m - y) * 0.7071), Math.max(keel(x, z), y - m)), (y - m - 1.7 - 2.6 * (1 - Math.exp(Math.min(d, 0) / 4))) * 0.8, 1);
            };
            var limb = any([ell([X - 0.6, AXLE - 0.4, zc], [3.6, 4.5, 4.6]), plate], 3);
            var xs = [s * (x0 - 8), s * (X + len * sn + 12)], box = { box: [[Math.min(xs[0], xs[1]), 0, zc - len * cs - 12], [Math.max(xs[0], xs[1]), 20, zc + 13]], cell: draft ? 1.1 : 0.6 };
            R.bone(id, 0, [[function (x) { return x0 + g - s * x; }, 0]]);
            key('flipSize');
            var near = ['head'].concat(L.links.map(function (a, i) { return 'link' + i; })).slice(0, 6).filter(function (b) { return R.bones[b]; }).map(function (b) { return [b, g + (b === flipAt.bone ? 0.2 : 1.7)]; }), o = Object.assign({ avoid: near }, box);
            R.add(id, id, function (x, y, z) { return limb(s * x, y, z); }, paint('flip'), Object.assign({ add: function (x, y, z) { return Math.max(axle(s * x, Math.hypot(y - AXLE, z - zc), x0), s * x - x0 - 3); } }, o));
            // The second colour: the whole underside of a humpback's, a rim round an orca's, the tip of a beluga's.
            R.add(id, id + 'Trim', function (x, y, z) {
              x *= s;
              var d = here(x, z), m = rimAt(x, z), t = sp === 2 ? U(x, z) - len * 0.62 + 3 * Math.sin((x * cs + z * sn) / 3) * 0.4 : sp === 1 ? Math.max(-1.8 - d, Math.abs(y - m - 0.4) - 1.05) : Math.max(y - m - 0.9, m - 2.6 - y);
              return Math.max(limb(x, y, z) - 0.3, sp === 2 ? -t : t, X + (SP.bump ? 0 : 3) - x);
            }, edge, o);
          });
        }

        // ---- head: carries on the body's outline, then the snout of the species; flat under the chin ----
        var chk = p.cheeks / 100, W = 26 * hk, tip = L.tip, H0 = SP.H[0], W0 = SP.W[0] * lerp(L.ck, 1, 0.5), zn = -L.end / hk, eyeY = SP.eye[0], eyeZ = SP.eye[1];
        var parts;
        if (sp === 0) parts = [blunt([0, 0.47 * H0, zn], [W0, 0.53 * H0, 65], 2.5), blunt([0, 16.8, 6], [15, 8.4, 35.4], 3), blunt([0, 10.4, 2], [16.8 + chk, 11.4, 40.2], 2.8)];
        else if (sp === 1) parts = [blunt([0, 0.47 * H0, zn], [W0, 0.53 * H0, 40], 2.3), blunt([0, 11, 10], [11.4, 6.8, 18.8], 2.6), blunt([0, 8.8, 4], [15.2 + 1.6 * chk, 9.4, 20], 2.4), ell([0, 19.4, 4], [16.8, 14.6, 20])];
        else parts = [blunt([0, 0.47 * H0, zn], [W0, 0.53 * H0, 36], 2.6), ell([0, 21, 1.8], [18, 14.2, 19.6]), ell([0, 11, 13.4], [9.2, 4.8, 12.4]), ell([0, 6.4, 13], [8, 4.4, 11.4]), ell([-8.4, 9.4, 5], [8 + 2 * chk, 8, 9.6]), ell([8.4, 9.4, 5], [8 + 2 * chk, 8, 9.6])];
        var small = any(parts, sp === 0 ? 6 : sp === 1 ? 4 : 3), headF = function (x, y, z) { return small(x / hk, y / hk, z / hk) * hk; };
        var lipAt = follow(SP.lip), zEnd = SP.corner;
        function lip(z) { return lipAt(z / hk) * hk; }
        var line = function (x, y, z) { return Math.max(Math.abs(y - lip(z)), (zEnd * hk - z) * 0.8); }; // distance from the mouth line
        var wall = L.end - g / 2, sock = around(socket(L.joint0, L.links[0].r, g, true), Math.PI, L.r0), HB = { box: [[-W, 0, -L.end - 2], [W, 44 * hk, tip + 6 * hk]] };
        R.bone('head', 0, [[sock, 0.3], [function (x, y, z) { return -z - wall; }, 0]].concat(flipAt.bone === 'head' ? flipCuts(flipAt.z) : []));
        key('cheeks');
        R.add('head', 'head', smoothBack(function (x, y, z) { var q = line(x, y, z) / (1.1 * hk); return headF(x, y, z) + (q < 3 ? 1.3 * Math.exp(-q * q) : 0); }), face, HB);
        function smoothBack(f) { return function (x, y, z) { return smax(f(x, y, z), -z - wall + 0.1, 2); }; }
        var at = R.bones.head.at, thin = { box: HB.box, cell: draft ? 0.9 : 0.5, reach: 1.4 };
        // The skin seen from the side s at height y, z: the point and the way out of it.
        function flank(s, y, z) {
          var x = 30 * hk, v, e = 0.8;
          while (x > 0 && (v = headF(s * x, y, z)) > 0) x -= Math.max(Math.min(v, 6) * 0.6, 0.05);
          x *= s;
          var n = [headF(x + e, y, z) - headF(x - e, y, z), headF(x, y + e, z) - headF(x, y - e, z), headF(x, y, z + e) - headF(x, y, z - e)], l = Math.hypot(n[0], n[1], n[2]) || 1;
          return { p: [x, y, z], n: [n[0] / l, n[1] / l, n[2] / l] };
        }
        // Lays a shape (drawn in x/y, thickness z) on the side of the head.
        function onSide(s, f, y, z, rz, lift) { return R.onFront.call({ front: function () { return flank(s, y, z); } }, 'head', f, 0, 0, rz, 1, lift); }
        function both2(f) { return any([f(-1), f(1)]); }
        function crown(z) { var y = 60; while (y > 0 && headF(0, y, z) > 0) y -= 0.1; return y; }

        if (sp < 2) { // the pale lower jaw; pleated on a humpback, where the lip above it keeps the skin colour
          var pleat = sp === 0 && p.throat >= 1, edgeAt = SP.seam ? follow(SP.seam) : function (z) { return lipAt(z) - 0.3; };
          key('cheeks', 'throat');
          R.add('head', 'jaw', smoothBack(function (x, y, z) {
            var seam = edgeAt(z / hk) * hk, ribs = pleat ? 0.42 * Math.cos((seam - y - 0.4 * hk) * 2.3 / hk) * clamp((tip - 2 * hk - z) / (6 * hk), 0, 1) * clamp(z / hk / 10 + 2.6, 0, 1) : 0;
            return Math.max(Math.min(headF(x, y, z), at(x, y, z)) - (sp ? 0.2 : 0.5) - ribs, (y - seam) * 0.85);
          }), tummy, thin);
        }
        key('cheeks');
        R.add('head', 'mouth', function (x, y, z) { return Math.max(at(x, y, z) - 0.15, headF(x, y, z) + 0.45, line(x, y, z) - 0.6 * hk); }, mix(face, '#241a24', sp === 2 ? 0.3 : 0.72), thin);
        var mouth = Math.round(p.mouth), teeth = [];
        if (mouth === 1) {
          [0.14, 0.24, 0.34, 0.44, 0.54].forEach(function (u) { [-1, 1].forEach(function (s) { var z = lerp(tip, zEnd * hk, u), y = lip(z), a = flank(s, y - 0.4, z).p, b = flank(s, y - 2.4 * hk, z).p; teeth.push(cap([a[0], a[1], z], [b[0] + s * 0.3, b[1], z], 1.1 * hk, 0.5)); }); });
          key('cheeks', 'mouth');
          R.add('head', 'teeth', any(teeth), '#ffffff', thin);
        } else if (mouth === 2) {
          key('cheeks', 'mouth');
          R.add('head', 'mouth2', R.onFront('head', ell([0, 0, 0], [2.4 * hk, 2 * hk, 0.9]), 0, lip(tip) - 0.6 * hk, 0), '#5b2c2c', thin);
        }
        var bz = (sp === 0 ? 4 : -2) * hk, by = crown(bz), hole = ell([0, by, bz], [2.3 * hk, 1.5, 1.5 * hk]);
        key('cheeks');
        R.add('head', 'blowhole', function (x, y, z) { return Math.max(headF(x, y, z) - 0.45, hole(x, y, z)); }, mix(face, '#101020', sp === 2 ? 0.4 : 0.8), thin);
        if (sp === 0 && p.bumps >= 1) { // the knobs of a humpback: three rows on the snout and one along the lower lip
          var bl = [];
          [39.4, 33, 26.6, 20, 13.4].forEach(function (z, j) { bl.push([0, crown(z * hk), z * hk, 1.5]); [-1, 1].forEach(function (s) {
            [[0.5, z - 3], [0.24, z + 1]].forEach(function (q) { var y = lerp(lip(q[1] * hk), crown(q[1] * hk), q[0]); if (q[1] < 41) bl.push(flank(s, y, q[1] * hk).p.concat(1.35)); });
            if (j < 4) bl.push(flank(s, lip(z * hk) - 2.6 * hk, z * hk).p.concat(1.3));
          }); });
          key('cheeks', 'bumps');
          R.add('head', 'bumps', any(bl.map(function (q) { return ball([q[0], q[1], q[2]], q[3] * hk); })), faint, thin);
        }
        if (sp === 0 && marks === 0) { key('cheeks', 'marks'); R.add('head', 'swoosh', function (x, y, z) { return Math.max(headF(x, y, z) - 0.35, Math.abs(y - (23 + 2.6 * Math.sin(z / hk / 7)) * hk) - (2.2 + 1.2 * Math.sin(z / hk / 5 + 1)) * hk, z - 13 * hk); }, faint, thin); }
        if (sp === 1 && marks !== 1) { // the white eye patch of an orca, behind and above the eye
          key('cheeks', 'marks');
          var spot = put(ell([0, 0, 0], [40, 4.1 * hk, 7.6 * hk]), [0, 23.4 * hk, -4.6 * hk], 0, 1, -14);
          R.add('head', 'eyepatch', function (x, y, z) { return Math.max(headF(x, y, z) - 0.45, spot(x, y, z)); }, dot, thin);
        }

        // ---- eyes, on the sides of the head ----
        var es = p.eyeSize / 100 * hk * SP.eyeK, st = Math.round(p.eyes), ey = eyeY * hk, ez = (eyeZ + (p.eyeGap - 100) * -0.3) * hk;
        flippers();
        L.eye = [flank(1, ey, ez).p[0], ey];
        key('eyes', 'eyeSize', 'eyeGap', 'cheeks');
        var eyes = eyeShapes({ onFront: function (b, f, x, y, rz) { return onSide(x < 0 ? -1 : 1, f, ey, ez, rz, 0.5); } }, st, 1, ey, es), eb = { box: [[-W, ey - 9 * es, ez - 12 * es], [W, ey + 9 * es, ez + 12 * es]], cell: draft ? 0.8 : 0.45, reach: 1.2 };
        R.add('head', 'lids', both2(function (s) { return onSide(s, ell([0, 0, 0], [5.8 * es, 6.2 * es, 1.1]), ey, ez, 0); }), face, eb);
        R.add('head', 'eyes', any(eyes.ink), '#24222c', eb);
        if (eyes.shine.length) R.add('head', 'shine', any(eyes.shine), '#ffffff', eb);
        if (p.blush >= 1) R.add('head', 'blush', both2(function (s) { return onSide(s, ell([0, 0, 0], [2.6 * hk, 1.7 * hk, 0.75]), ey - 1.2 * hk, ez - 7 * hk, 0); }), '#ff8f9f', thin);

        // ---- wardrobe ----
        function onTop(b, z) { var y = 50; while (y > 0 && R.bones[b].at(0, y, z) > 0) y -= 0.1; return y; }
        var o = { col: col, skin: skin, fine: fine, draft: draft, key: key, onTop: onTop }, zh = -4 * hk;
        L.top = crown(zh); L.hc = [0, L.top - L.hr[1], zh];
        wearHead(Object.assign({}, p, { eyewear: 0 }), R, L, o);
        goggles();
        // Glasses on a head with its eyes on the sides: a frame round each eye, held by a strap over the top.
        function goggles() {
          var kind = Math.round(p.eyewear), k = (sp ? 0.92 : 0.78) * hk, shape = kind === 1 ? disc2(6.4) : kind === 2 ? heart2(7.4) : kind === 3 ? star2(5, 9, 5) : box2(7, 4.8, 2.4), gb = { box: [[-W - 4, 0, ez - 12 * hk], [W + 4, L.top + 6, ez + 12 * hk]], cell: draft ? 0.9 : 0.5, reach: 0.8 }; // props itself up from the bed
          if (!kind) return;
          key('eyewear', 'eyeGap', 'cheeks');
          // Everything hugs the skin and is drawn from the side, so no rim starts in mid-air.
          var from = function (y, z) { return shape((z - ez) / k, (y - ey) / k) * k; };
          var strap = function (x, y, z) { return smax(headF(x, y, z) - 1.2, Math.max(Math.abs(z - ez) - 1.7, ey + 5 * hk - y), 0.6); };
          if (kind > 1) R.add('head', 'glassesLens', function (x, y, z) { return Math.max(Math.min(headF(x, y, z), at(x, y, z)) - 1.5, from(y, z)); }, col('eyewear', 1), gb);
          R.add('head', 'glasses', any([function (x, y, z) { return smax(Math.min(headF(x, y, z), at(x, y, z)) - 2.1, Math.abs(from(y, z)) - 1.05, 0.7); }, strap]), col('eyewear'), gb);
        }
        key('saddle');
        var sz = L.chain[seatLink].z - lerp(L.links[seatLink].from, L.links[seatLink].to, 0.38), sl = L.links[seatLink];
        o.seat = { bone: 'link' + seatLink, z: sz, drop: 17 - 0.5 * sl.h, box: [[-26, 2, sz - 16], [26, sl.h + 32, sz + 16]], avoid: [] };
        var roomy = above(sl, sl.h + 1.2, g);
        R.bones[o.seat.bone].cuts = [R.bones[o.seat.bone].cuts[1], [function (x, y, z) { return roomy(x, y, L.chain[seatLink].z - z); }, 0]];
        if (back && back < 6) backWear(p, R, L, o); else if (back === 7) backWings(p, R, o.seat, o);
        if (p.hold) {
          var hl = Math.max(last - 1, L.body), ha = L.links[hl], hz = lerp(ha.from, ha.to, 0.5), top = 50;
          while (top > 0 && S.bones['link' + hl].at(0, top, hz) > 0) top -= 0.1;
          key('hold', 'holdSize', 'curl', 'tailwear');
          tailHold(p, R, L, hl, hz, Object.assign({ holdBed: top - 3 }, o));
        }
        return { rig: R, L: L };
      }
