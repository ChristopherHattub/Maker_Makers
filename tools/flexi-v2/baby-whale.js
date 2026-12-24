      // -----------------------------------------------------------------------
      // Flexi Whale: one smooth whale outline sliced into links behind a big head, with two turning flippers and a flat fluke, printed in place in one go.
      // Three species share the build: humpback, orca and beluga.
      // -----------------------------------------------------------------------
      var WARDROBE = [RACK.hat, RACK.eyewear, RACK.neck, LONG_BACK, RACK.tailwear, { id: 'hold', label: 'Tail holds', items: [['Nothing']].concat(RACK.hold.items.slice(1)) }];
      var KINDS = ['Humpback', 'Orca', 'Beluga'], MOUTHS = ['Smile', 'Little teeth', 'Little o'], FINS = ['By species', 'Tall fin', 'Small fin', 'No fin'], MARKS = ['By species', 'Plain', 'Spots', 'Stripes'], FLUKES = ['By species', 'Round', 'Heart', 'Wide'], AXLE = 9.6; // height of the flipper axles
      // Each species in mm at 100% size. H, W: height and half width of the body at six even steps from the neck to the fluke. eye: y, z on the head.
      // lip: the mouth line, [z, y] from the tip back to the corner. belly: how far up the belly colour goes, neck to tail (part of the height).
      // flip: outline of a flipper, [out along it, across it] from the root round the leading edge. ang: its angle to the body. tail: half a fluke, [x, z].
      var SPEC = [
        { H: [36, 36.5, 32, 25, 18, 12.5], W: [20.5, 20.2, 17, 13, 9.4, 7], tip: 49, eye: [14.5, -1], eyeK: 0.66, lip: [[50, 15], [38, 16.6], [24, 16.4], [12, 13.4], [5, 9.4]], belly: [0.31, 0.24], fin: 2, ang: 1.02, bump: 1,
          flip: [[-3, 4.6], [6, 6.6], [18, 7.2], [32, 6], [46, 3.6], [53, 0.4], [51, -2.4], [40, -4], [26, -5.6], [12, -6.4], [2, -5.4], [-4, -3]],
          tail: [[4.6, -3], [6.6, 4], [13, 9], [23, 12.6], [32, 20], [36, 28], [28, 25.6], [18, 23.6], [8, 23], [2.4, 19.6]] },
        { H: [36, 39, 36, 29, 20.5, 13], W: [19.6, 20.4, 18, 14, 10, 7.2], tip: 30, eye: [15.4, 6.4], eyeK: 0.66, lip: [[30, 9.4], [22, 9], [12, 9], [3, 11], [-5, 16]], belly: [0.2, 0.2], fin: 1, ang: 1,
          flip: [[-3, 4.4], [5, 6.4], [14, 8.8], [24, 8.6], [32, 4.6], [34, -0.6], [29, -5.2], [19, -7.6], [9, -7], [1, -5], [-4, -3]],
          tail: [[4.6, -3], [7, 4], [14, 8], [22, 13], [28, 21], [29, 27], [22, 23.6], [13, 22], [6, 22], [2, 18.6]] },
        { H: [37, 40, 37.5, 30, 21.5, 13.5], W: [20.4, 21.2, 19, 15, 10.6, 7.4], tip: 30, eye: [16, 7.6], eyeK: 0.68, lip: [[31, 8.8], [24, 8], [16, 8.2], [9, 10], [3, 13.4]], belly: [0.62, 0.5], fin: 3, ang: 1.02,
          flip: [[-3, 4], [4, 6], [12, 8.6], [20, 8.4], [27, 4.4], [29, -1.4], [24, -5], [15, -6.4], [6, -5.6], [-3, -3]],
          tail: [[4.8, -3], [7, 4], [13, 8], [20, 14], [24, 22], [24, 27.6], [17, 24], [10, 22.4], [5, 22], [1.8, 19]] }
      ];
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
        var sp = SPEC[Math.round(p.species)], g = p.gap / (p.size / 100), hk = p.headSize / 100, ck = p.chub / 100, tk = p.tailSize / 100, L = { g: g, hk: 0.8 * hk, ck: ck, chin: 0, links: [], sp: sp }, i, l = L.links;
        var bands = Math.round(p.bands), n = Math.round(p.links);
        L.chest = 0; L.hip = bands + 1; L.body = bands + 2; // number of links before the tail
        l.push({ r: 4.4, wall: 13, legs: 1, slope: 0.17, lift: 0.07 });
        for (i = 0; i < bands; i++) l.push({ r: 4.4, wall: 9, slope: 0.18, lift: 0.05 });
        l.push({ r: 4.2, wall: 7, slope: 0.22, lift: 0.05 });
        for (i = 0; i < n; i++) { var t = i / Math.max(n - 1, 1); l.push({ r: lerp(4, 3.3, t), wall: lerp(6.4, 4, t), len: 15, slope: lerp(0.28, 0.4, t), lift: 0.05 }); }
        sizeLinks(l, g);
        var s = 0, all = l.reduce(function (q, a) { return q + (a.next || a.to); }, 0) - l[0].from;
        l.forEach(function (a) { a.s = s - l[0].from; s += a.next; a.round = 2.6; });
        L.env = function (q) { var u = q / all, k = lerp(1, tk, clamp(u * 2 - 0.6, 0, 1)); return { w: along(sp.W, u) * ck * k, h: along(sp.H, u) * k, u: clamp(u, 0, 1) }; };
        l.forEach(function (a) { var e = L.env(a.s + lerp(a.from, a.to, 0.5)); a.w = e.w; a.h = e.h; a.u = e.u; });
        L.r0 = 12.5 * hk; L.end = L.r0 + l[0].from; L.joint0 = hitch(l[0].from, l[0].r, g, 0);
        L.hr = [14.6 * hk, 9.6 * hk, 12 * hk]; L.eye = [16 * hk, sp.eye[0] * hk]; L.tip = sp.tip * hk; L.wreath = true;
        L.chain = runLinks(l, 0, -L.r0, Math.PI, function (i) { return i < L.body ? 0 : -0.2 * p.curl / 100 * Math.min(0.5 + (i - L.body) * 0.3, 1); });
        L.side = l.map(function (a) { return a.w - 5; }); L.legAt = l.map(function (a) { return a.from + 11.5; });
        return L;
      }

      // A plate on the bed with outline g(x, z), rim mm thick at its edge and swelling by up to `swell` mm further in.
      function paddle(g, rim, swell) {
        return function (x, y, z) { var d = g(x, z); return smax(d, (y - rim - swell * (1 - Math.exp(Math.min(d, 0) / 4))) * 0.8, 1); };
      }

      function buildWhale(p, draft) {
        var L = layout(p), g = L.g, R = new Rig(draft ? 1.4 : 0.7), S = new Rig(draft ? 1.4 : 0.7), fine = draft ? 1.1 : 0.6, i, hk = p.headSize / 100, sp = Math.round(p.species), SP = L.sp;
        function paint(k) { return COLORS[Math.round(p[k])][1]; }
        function col(slot, trim) { return itemColor(WARDROBE, p, slot, trim); }
        function skin(b, t) { var at = R.bones[b].at; return function (x, y, z) { return at(x, y, z) - t; }; }
        var base = [p.size, p.gap, p.chub, p.species, p.bands, p.links, p.tailSize, draft ? 1 : 0].join(','), hide = paint('skin'), tummy = paint('tummy'), dot = paint('patch'), edge = paint('edge'), last = L.links.length - 1, back = Math.round(p.saddle), marks = Math.round(p.marks);
        var finKind = Math.round(p.fin) || SP.fin, fk = p.flipSize / 100, flukeKind = Math.round(p.fluke), face = sp === 2 ? tummy : hide, faint = mix(hide, dot, 0.45);
        function key() { R.key = [base, p.headSize].concat(Array.prototype.slice.call(arguments).map(function (k) { return p[k]; })).join(','); }
        var finLink = 1, seatLink = finKind === 3 ? 1 : 2;

        // The fluke: two swept lobes, a round paddle or a heart, flat on the bed.
        function fluke(c) {
          var k = p.flukeSize / 84, kx = k * (flukeKind === 3 ? 1.25 : 1), W = SP.tail.reduce(function (m, q) { return Math.max(m, q[0]); }, 0) * kx, o2;
          if (flukeKind === 1) o2 = any2([ell2([0, c + 14 * k], [20 * k, 13 * k]), rod2([0, c - 2], [0, c + 8], 5)]);
          else if (flukeKind === 2) { var hf = heart2(19 * k); o2 = any2([function (x, z) { return hf(x, z - c - 15 * k); }, rod2([0, c - 2], [0, c + 8], 5)]); W = Math.max(W, 22 * k); }
          else {
            var h = SP.tail.map(function (q) { return [q[0] * (q[1] < 1 ? 1 : kx), c + q[1] * (q[1] < 1 ? 1 : k)]; });
            o2 = curvy(h.concat([[0, h[9][1] - 1.6 * k]], h.slice().reverse().map(function (q) { return [-q[0], q[1]]; }), [[0, c - 4]]));
            if (SP.bump) { var plain2 = o2; o2 = function (x, z) { return plain2(x, z) + (z > c + 17 * k ? 0.45 * (1 + Math.cos(x * 1.5)) : 0); }; }
          }
          return { o: o2, W: W + 2, end: c + 32 * k };
        }
        function any2(l) { return function (x, y) { return smin(l[0](x, y), l[1](x, y), 3); }; }
        // The second colour of a flipper or fluke: its tip on a beluga, otherwise a rim along the bed that shows round the edge.
        function trim2(o2, plate, tipOf) {
          if (sp === 2) return function (x, y, z) { return Math.max(plate(x, y, z) - 0.25, tipOf(x, z)); };
          return function (x, y, z) { return Math.max(o2(x, z) - 0.55, y - 1.15); };
        }

        // ---- the body and the tail ----
        function sideMark(a, f) { return function (x, y, z) { return f(a.s + z, y / L.env(a.s + z).h, y); }; } // drawn over the whole flank: s along the body, y as a part of its height
        buildLinks(S, L.links, {
          g: g, id: 'link', first: false, fine: fine, color: function () { return hide; }, key: function (i) { return [base, marks, p.throat, i === last ? [flukeKind, p.flukeSize] : 0].join(','); },
          sole: function (a, i) { return { y: Math.max(lerp(SP.belly[0], SP.belly[1], a.u) * a.h, 1.8), name: 'belly' + (i + 1), color: tummy }; },
          shape: function (a, i, tip) {
            return function (x, y, z) {
              var e = L.env(a.s + z), hh = 0.58 * e.h, d = (Math.hypot(x / e.w, (y - 0.42 * e.h) / hh) - 1) * Math.min(e.w, hh) * 0.9;
              if (tip) return smax(smin(d, ell([0, 1.6, a.from + 13], [4.8, 4.6, 15])(x, y, z), 2), (y - lerp(e.h + 3, 4.8, clamp((z - a.from - 2) / 19, 0, 1))) * 0.8, 4);
              return smax(d, a.front(x, y, z) + 0.1, 3.4);
            };
          },
          cuts: function (a, i) {
            if (!a.legs) return [];
            var l = [];
            [-1, 1].forEach(function (s) { // room for a flipper on each side, its rim opening at 45 degrees, and the bore for its axle
              l.push([function (x, y, z) { return (s * x - L.side[i] - Math.max(0, Math.hypot(y - AXLE, z - L.legAt[i]) - 7.2)) * 0.7071; }, 0.2]);
              l.push([function (x, y, z) { return g + 0.12 - axle(s * x, Math.hypot(y - AXLE, z - L.legAt[i]), L.side[i]); }, 0.3]);
            });
            return l;
          },
          deco: function (a, i, c) {
            var n = i + 1, thin = Object.assign({}, c.box, { reach: 1.4, under: 0.1 }), m = c.mid, at = c.at;
            if (c.tip) {
              var fl = fluke(a.from + 8), plate = paddle(fl.o, 1.7, 2.2), fb = { box: [[-fl.W - 3, 0, a.from - 2], [fl.W + 3, 6, fl.end + 5]], cell: fine, reach: 0.9, under: 0.1 };
              S.key += '|f' + flukeKind + ',' + p.flukeSize;
              S.add(c.id, 'fluke', plate, paint('flukePaint'), fb);
              S.add(c.id, 'flukeTrim', trim2(fl.o, plate, function (x) { return fl.W * 0.62 - Math.abs(x); }), edge, fb);
            }
            if (finKind < 3 && i === finLink) { // the dorsal fin, swept back; its tip may reach over the next link
              var b = c.top(m, 0) - 2.5, tall = finKind === 1, o2 = curvy((tall ? [[-11, -1], [-7.4, 5], [-2.6, 15], [3.6, 24], [10.4, 29.5], [12.2, 28], [9.8, 20], [8.6, 12], [9.4, 5], [11, -1]] : [[-9.6, -1], [-5, 4], [0, 9], [5.4, 11.6], [7, 10.6], [5.2, 7], [6, 3], [9, -1]]).map(function (q) { return [m + q[0], b + q[1]]; })), top = tall ? 30 : 12;
              var B = S.bones[c.id], was = B.cuts;
              B.cuts = [was[1], [above(a, a.h + 2, g), 0]];
              S.key += '|fin' + finKind;
              S.add(c.id, 'fin' + n, function (x, y, z) { var up = clamp((y - b) / top, 0, 1), d = o2(z, y), half = lerp(2.5, 1.1, up) + 2.4 * Math.exp(-Math.max(y - b, 0) / 2.2); return smax(d, (Math.abs(x) - half * clamp(0.55 - d / 6, 0.55, 1)) * 0.85, 1.2); }, paint('finPaint'), { box: [[-7, 0, m - 14], [7, b + top + 3, m + 16]], cell: fine, reach: 0.9, under: 0.1 });
              B.cuts = was;
            }
            if (!c.tip) { // markings
              var mk = marks === 0 ? (sp === 1 ? 4 : sp === 0 ? 5 : 6) : marks, f = null, s1 = L.links[1].s, s2 = L.links[2].s, end2 = s2 + L.links[2].next;
              S.key += '|mk' + mk;
              if (mk === 4) { // orca: a white flame along the flank, a grey saddle behind the fin
                var fire = any2([rod2([s2 + 2, 4], [end2 + 7, 13.5], 3.4, 3), rod2([s2, 2.4], [end2 + 12, 3.4], 3.2, 2.4)]), pale = ell2([s1 + 22, 27], [4.6, 7.6]);
                if (i >= 1) S.add(c.id, 'marks' + n, function (x, y, z) { return Math.max(at(x, y, z) - 0.4, fire(a.s + z, y)); }, dot, thin);
                if (i === 1 || i === 2) S.add(c.id, 'saddle' + n, function (x, y, z) { return Math.max(at(x, y, z) - 0.4, pale(a.s + z, y), -ell2([s1 + 18, 26], [4, 6])(a.s + z, y)); }, mix(hide, dot, 0.5), thin);
              }
              if (mk === 5) f = function (s, v, y) { return Math.abs(v - 0.66 - 0.11 * Math.sin(s / 8)) * a.h - 2.6 - 1.5 * Math.sin(s / 5); }; // humpback: a soft wavy band
              if (mk === 6) f = function (s, v) { return (Math.abs(v - lerp(SP.belly[0], SP.belly[1], a.u)) - 0.075) * a.h; }; // beluga: the blue back fades into the white belly
              if (mk === 2) f = function (s, v) { var d = 9; [[0.5, 0.72], [0.24, 0.5], [0.8, 0.5]].forEach(function (q) { d = Math.min(d, Math.hypot(s - a.s - lerp(a.from, a.to, q[0]), (v - q[1]) * a.h) - 2.4 * Math.sqrt(a.h / 34)); }); return d; };
              if (mk === 3) f = function (s, v, y) { var d = 9; (a.wall > 6 ? [0.3, 0.72] : [0.5]).forEach(function (q) { d = Math.min(d, Math.abs(s - a.s - lerp(a.from, a.to, q)) - 1.5 + 0.12 * (a.h * 0.7 - y)); }); return Math.max(d, a.h * 0.42 - y); };
              if (f) { var fs = sideMark(a, f); S.add(c.id, 'marks' + n, function (x, y, z) { return Math.max(at(x, y, z) - 0.4, fs(x, y, z)); }, mk === 5 ? faint : mk === 6 ? mix(hide, tummy, 0.5) : dot, thin); }
            }
            if (i === 0) collar(p, S, a, Object.assign({}, c, { mid: a.from + 4.4 }), { col: col });
            if (back === 6 && i > 0 && i <= L.hip) jumper(S, a, c, { col: col });
            if (i >= L.body) tailWear(p, S, c.id, i, a, last, { col: col, fine: fine, mid: c.mid, top: c.top(c.mid) });
          }
        });
        placeLinks(R, S, 'link', L.chain);
        L.links.forEach(function (a, i) { shareLink(R, S, 'link' + i, L.chain[i]); });

        // ---- flippers: each turns on an axle in the chest ----
        [['legFL', -1], ['legFR', 1]].forEach(function (q) {
          var id = q[0], s = q[1], n = L.chest, x0 = L.side[n], zc = L.chain[n].z - L.legAt[n], X = x0 + 5, sn = Math.sin(SP.ang), cs = Math.cos(SP.ang), out = curvy(SP.flip.map(function (q) { return [q[0] * fk, q[1] * Math.sqrt(fk)]; })), o2 = out;
          if (SP.bump) { // knobbly leading edge
            var knobs = [9, 17, 25, 33, 41, 48].map(function (u, j) { return [u * fk, (6.7 - 0.0021 * (u - 14) * (u - 14)) * Math.sqrt(fk), 1.7 - j * 0.08]; });
            o2 = function (u, v) { var d = out(u, v); knobs.forEach(function (k) { d = smin(d, Math.hypot(u - k[0], v - k[1]) - k[2], 1); }); return d; };
          }
          var here = function (x, z) { var a = x - X, b = zc - z; return o2(a * sn + b * cs, a * cs - b * sn); }; // leading edge outwards and forwards
          var plate = paddle(here, 1.6, 2.8), limb = any([ell([X - 1.6, AXLE - 1.8, zc], [4.6, 5.6, 5.6]), plate], 4), len = 56 * fk;
          var xs = [s * (x0 - 8), s * (X + len * sn + 12)], box = { box: [[Math.min(xs[0], xs[1]), 0, zc - len * cs - 12], [Math.max(xs[0], xs[1]), 20, zc + 13]], cell: draft ? 1.1 : 0.6 };
          R.bone(id, 0, [[function (x) { return x0 + g - s * x; }, 0]]);
          key('flipSize');
          var near = [n - 1, n, n + 1, n + 2, n + 3].filter(function (j) { return j >= 0 && j < L.links.length; }).map(function (i) { return ['link' + i, g + (i === n ? 0.2 : 1.7)]; }), o = Object.assign({ avoid: near }, box);
          R.add(id, id, function (x, y, z) { return limb(s * x, y, z); }, paint('flip'), Object.assign({ add: function (x, y, z) { return Math.max(axle(s * x, Math.hypot(y - AXLE, z - zc), x0), s * x - x0 - 3); } }, o));
          var tr = trim2(here, plate, function (x, z) { return SP.flip[4][0] * fk * 0.7 - (x - X) * sn - (zc - z) * cs; });
          R.add(id, id + 'Trim', function (x, y, z) { return Math.max(tr(s * x, y, z), X + 3 - s * x); }, edge, o);
        });

        // ---- head: carries on the body's outline, then the snout of the species; flat under the chin ----
        var chk = p.cheeks / 100, W = 26 * hk, tip = L.tip, H0 = SP.H[0], W0 = SP.W[0] * lerp(L.ck, 1, 0.5), zn = -L.end / hk, eyeY = SP.eye[0], eyeZ = SP.eye[1];
        var parts = [ell([0, 0.42 * H0, zn], [W0, 0.58 * H0, sp === 0 ? 50 : sp === 1 ? 38 : 40])];
        if (sp === 0) parts.push(ell([0, 14.5, 12], [15.4, 8.8, 37]), ell([0, 9.6, 12], [16.6 + chk, 10.6, 36]));
        else if (sp === 1) parts.push(ell([0, 10.4, 15], [9.6, 5.8, 15.6]), ell([0, 7.6, 7], [13.6 + 2 * chk, 8, 18]), ell([0, 20.6, -3], [17, 14.6, 21]));
        else parts.push(ell([0, 23.4, 3.4], [16.6, 14, 18]), ell([0, 9.4, 17], [9.4, 5.6, 13]), ell([-8, 10, 7], [8.4 + 2 * chk, 8, 10]), ell([8, 10, 7], [8.4 + 2 * chk, 8, 10]));
        var small = any(parts, sp === 0 ? 6 : 4), headF = function (x, y, z) { return small(x / hk, y / hk, z / hk) * hk; };
        var lipAt = follow(SP.lip), zEnd = SP.lip[SP.lip.length - 1][0];
        function lip(z) { return lipAt(z / hk) * hk; }
        var line = function (x, y, z) { return Math.max(Math.abs(y - lip(z)), (zEnd * hk - z) * 0.8); }; // distance from the mouth line
        var wall = L.end - g / 2, sock = around(socket(L.joint0, L.links[0].r, g, true), Math.PI, L.r0), HB = { box: [[-W, 0, -L.end - 2], [W, 44 * hk, tip + 6 * hk]] };
        R.bone('head', 0, [[sock, 0.3], [function (x, y, z) { return -z - wall; }, 0]]);
        key('cheeks');
        R.add('head', 'head', smoothBack(groove(headF, line, 0.6 * hk, 1.1)), face, HB);
        function smoothBack(f) { return function (x, y, z) { return smax(f(x, y, z), -z - wall + 0.1, 2.6); }; }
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
          var low = sp === 0 ? 4.6 * hk : 0.3 * hk, pleat = sp === 0 && p.throat >= 1;
          key('cheeks', 'throat');
          R.add('head', 'jaw', smoothBack(function (x, y, z) {
            var seam = Math.min(lip(z) - low, sp === 0 ? SP.belly[0] * H0 : 99), ribs = pleat ? 0.42 * Math.cos(Math.atan2(Math.abs(x), Math.max(16 * hk - y, 0.1)) * 23) : 0;
            return Math.max(Math.min(headF(x, y, z), at(x, y, z)) - 0.4 - ribs, (y - seam) * 0.85);
          }), tummy, thin);
        }
        key('cheeks');
        R.add('head', 'mouth', function (x, y, z) { return Math.max(headF(x, y, z) + 0.35, line(x, y, z) - 0.45 * hk); }, mix(face, '#241a24', sp === 2 ? 0.45 : 0.72), thin);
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
          [44, 37, 30, 23, 16].forEach(function (z, j) { bl.push([0, crown(z * hk), z * hk, 1.5]); [-1, 1].forEach(function (s) {
            [[0.5, z - 3], [0.24, z + 1]].forEach(function (q) { var y = lerp(lip(q[1] * hk), crown(q[1] * hk), q[0]); if (q[1] < 46) bl.push(flank(s, y, q[1] * hk).p.concat(1.35)); });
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
          var kind = Math.round(p.eyewear), k = 0.92 * hk, shape = kind === 1 ? disc2(6.4) : kind === 2 ? heart2(7.4) : kind === 3 ? star2(5, 9, 5) : box2(7, 4.8, 2.4), gb = { box: [[-W - 4, 0, ez - 12 * hk], [W + 4, L.top + 6, ez + 12 * hk]], cell: draft ? 0.9 : 0.5, reach: 0.8 }; // props itself up from the bed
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
        if (p.hold) { var hl = Math.max(last - 1, L.body); key('hold', 'holdSize', 'curl'); tailHold(p, R, L, hl, lerp(L.links[hl].from, L.links[hl].to, 0.45), o); }
        return { rig: R, L: L };
      }
