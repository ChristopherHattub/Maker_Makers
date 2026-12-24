      // -----------------------------------------------------------------------
      // Flexi Whale: a chain of links behind a big-eyed head with two turning flippers and a flat fluke, printed in place in one go.
      // Three species share the build: humpback, orca and beluga.
      // -----------------------------------------------------------------------
      var WARDROBE = [RACK.hat, RACK.eyewear, RACK.neck, LONG_BACK, RACK.tailwear, { id: 'hold', label: 'Tail holds', items: [['Nothing']].concat(RACK.hold.items.slice(1)) }];
      var KINDS = ['Humpback', 'Orca', 'Beluga'], MOUTHS = ['Smile', 'Little teeth', 'Little o'], FINS = ['By species', 'Tall fin', 'Small fin', 'No fin'], MARKS = ['By species', 'Plain', 'Spots', 'Stripes'], FLUKES = ['By species', 'Round', 'Heart', 'Wide'], AXLE = 9.6; // height of the flipper axles
      // What each species changes: body width and height, head scale, flipper length / width, fluke half span, tip of the snout.
      var SPEC = [
        { w: 1.06, h: 1, head: 1.02, flip: 38, flipW: 6.6, fluke: 31, tip: 31, fin: 2 },
        { w: 0.96, h: 1.06, head: 0.98, flip: 25, flipW: 8.2, fluke: 25, tip: 22, fin: 1 },
        { w: 1.1, h: 0.92, head: 0.96, flip: 17, flipW: 6.8, fluke: 20, tip: 21, fin: 3 }
      ];

      // Sizes for the current sliders, in mm at 100% size. The head sits in front (z > 0) and the links run backwards from it.
      function layout(p) {
        var sp = SPEC[Math.round(p.species)], g = p.gap / (p.size / 100), hk = p.headSize / 90 * sp.head, ck = p.chub / 100 * sp.w, sh = sp.h, L = { g: g, hk: 0.76 * hk, ck: ck, chin: 0, links: [], sp: sp }, i, l = L.links;
        L.hr = [14.6 * hk, 9.6 * hk, 12 * hk]; L.hc = [0, 10.6 * hk, -2.4 * hk]; L.top = L.hc[1] + L.hr[1]; L.wreath = true;
        var bands = Math.round(p.bands), n = Math.round(p.links), tk = p.tailSize / 100;
        L.chest = 1; L.hip = bands + 2; L.body = bands + 3; // number of links before the tail
        l.push({ r: 3.5, w: 14.4 * ck, h: 20 * sh, wall: 2.4, slope: 0.26, lift: 0.18 }, { r: 3.5, w: 17.2 * ck, h: 25 * sh, wall: 12, legs: 1, slope: 0.18 });
        for (i = 0; i < bands; i++) l.push({ r: 3.5, w: (18.2 + 1 * Math.sin((i + 0.5) / bands * Math.PI)) * ck, h: 27.5 * sh, wall: 2.6, slope: 0.16 });
        l.push({ r: 3.5, w: 16.6 * ck, h: 24.5 * sh, wall: 2.6, slope: 0.16 });
        for (i = 0; i < n; i++) { var t = i / Math.max(n - 1, 1), f = lerp(1, 0.36, Math.pow(t, 1.15)); l.push({ r: lerp(3.4, 2.5, t) * Math.sqrt(tk), w: 14.6 * f * tk * Math.sqrt(ck), h: Math.max(21.5 * f * sh, 8.6) * tk, wall: 2.4, len: 12 * tk, slope: 0.4 }); }
        sizeLinks(l, g);
        L.r0 = 10.5 * hk; L.end = L.r0 + l[0].from; L.joint0 = hitch(l[0].from, l[0].r, g, 0);
        L.chain = runLinks(l, 0, -L.r0, Math.PI, function (i) { return i < L.body ? 0 : -0.2 * p.curl / 100 * Math.min(0.4 + (i - L.body) * 0.3, 1); });
        L.side = l.map(function (a) { return a.w - 5.2; }); L.legAt = l.map(function (a) { return a.from + a.wall * 0.5 + 1.2; });
        return L;
      }

      // A flat plate with outline g(x, z), its underside on the bed.
      function flat(g, half, e) {
        return function (x, y, z) {
          var a = g(x, z) + e, b = Math.abs(y - half) - half + e;
          return Math.min(Math.max(a, b), 0) + Math.sqrt(Math.max(a, 0) * Math.max(a, 0) + Math.max(b, 0) * Math.max(b, 0)) - e;
        };
      }
      // A fin standing on the body: outline g(z, y), thickness along x.
      function upright(g, half, e) {
        return function (x, y, z) {
          var a = g(z, y) + e, b = Math.abs(x) - half + e;
          return Math.min(Math.max(a, b), 0) + Math.sqrt(Math.max(a, 0) * Math.max(a, 0) + Math.max(b, 0) * Math.max(b, 0)) - e;
        };
      }
      function unite2(l, k) { return function (x, y) { var d = BIG; for (var i = 0; i < l.length; i++) d = smin(d, l[i](x, y), k); return d; }; }

      function buildWhale(p, draft) {
        var L = layout(p), g = L.g, R = new Rig(draft ? 1.4 : 0.7), S = new Rig(draft ? 1.4 : 0.7), fine = draft ? 1.1 : 0.6, i, hk = p.headSize / 90 * L.sp.head, ck = L.ck, sp = Math.round(p.species), SP = L.sp;
        function paint(k) { return COLORS[Math.round(p[k])][1]; }
        function col(slot, trim) { return itemColor(WARDROBE, p, slot, trim); }
        function skin(b, t) { var at = R.bones[b].at; return function (x, y, z) { return at(x, y, z) - t; }; }
        var base = [p.size, p.gap, p.chub, p.species, draft ? 1 : 0].join(','), hide = paint('skin'), tummy = paint('tummy'), dot = paint('patch'), last = L.links.length - 1, back = Math.round(p.saddle), marks = Math.round(p.marks);
        var finKind = Math.round(p.fin) || SP.fin, fk = p.flipSize / 100, flukeKind = Math.round(p.fluke), tk = p.tailSize / 100;
        function key() { R.key = [base, p.headSize].concat(Array.prototype.slice.call(arguments).map(function (k) { return p[k]; })).join(','); }
        var seatLink = Math.min(2 + Math.floor((L.body - 3) / 2), L.hip - 1), finLink = seatLink;

        // The fluke: two swept lobes, a round paddle or a heart, flat on the bed.
        function fluke(a) {
          var c = a.from, W = SP.fluke * (flukeKind === 3 ? 1.3 : 1) * p.flukeSize / 100, D = W * 0.5, o2;
          if (flukeKind === 1) o2 = ell2([0, c + D * 0.75], [W * 0.74, D * 0.86]);
          else if (flukeKind === 2) { var hf = heart2(W * 0.78); o2 = function (x, z) { return hf(x, z - c - D * 0.9); }; }
          else { var ra = 0.29 * W, rb = (sp === 2 ? 0.2 : 0.12) * W; o2 = unite2([rod2([0, c + 3], [-W + rb, c + D], ra, rb), rod2([0, c + 3], [W - rb, c + D], ra, rb), rod2([0, c + 2], [0, c + D * 0.45], ra * 0.9, ra * 0.6)], 2); }
          return { f: flat(o2, 1.3, 0.8), W: W, D: D };
        }

        // ---- the body and the tail ----
        buildLinks(S, L.links, {
          g: g, id: 'link', first: false, fine: fine, color: function (i) { return sp === 2 && marks === 0 && i >= 3 && i % 2 ? mix(hide, dot, 0.5) : hide; }, key: function (i) { return [base, marks, p.links, p.bands, p.tailSize, i === last ? [flukeKind, p.flukeSize] : 0].join(','); },
          sole: function (a, i) { return { y: Math.max(sp === 2 ? 0.2 * a.h : 0.36 * a.h, 1.8), name: 'belly' + (i + 1), color: tummy }; },
          shape: function (a, i, tip) { return linkBody(a, tip, i && i < L.body ? 0.05 : 0.16); },
          cuts: function (a, i) {
            if (!a.legs) return [];
            var l = [];
            [-1, 1].forEach(function (s) { // room for a flipper on each side, its rim opening at 45 degrees, and the bore for its axle
              l.push([function (x, y, z) { return (s * x - L.side[i] - Math.max(0, Math.hypot(y - AXLE, z - L.legAt[i]) - 7.6)) * 0.7071; }, 0.2]);
              l.push([function (x, y, z) { return g + 0.12 - axle(s * x, Math.hypot(y - AXLE, z - L.legAt[i]), L.side[i]); }, 0.3]);
            });
            return l;
          },
          deco: function (a, i, c) {
            var n = i + 1, thin = Object.assign({}, c.box, { reach: 1.4, under: 0.1 }), m = c.mid, at = c.at;
            if (c.tip) {
              var fl = fluke(a);
              S.key += '|f' + flukeKind + ',' + p.flukeSize;
              S.add(c.id, 'fluke', fl.f, paint('flukePaint'), { box: [[-fl.W - 3, 0, a.from - 2], [fl.W + 3, 5, a.from + fl.D * 1.5 + 8]], cell: fine, reach: 0.9, under: 0.1 });
            }
            if (finKind < 3 && i === finLink && !c.tip) { // the dorsal fin
              var b = c.top(m, 0) - 3, H = finKind === 1 ? 27 : 8.5, fw = finKind === 1 ? 8 : 9.5, tipZ = finKind === 1 ? 4 : 2.5, pts = finKind === 1 ? [[m - fw, b], [m + fw + 1, b], [m + tipZ + 0.5, b + H], [m + tipZ - 1.5, b + H]] : [[m - fw, b], [m + fw + 2, b], [m + 4, b + H * 0.75], [m - 1, b + H]];
              S.key += '|fin' + finKind;
              S.add(c.id, 'fin' + n, upright(poly2(pts), 1.4, 0.9), paint('finPaint'), { box: [[-3, 0, m - 12], [3, b + H + 3, m + 14]], cell: fine, reach: 1, under: 0.1 });
            }
            if (!c.tip && i >= 1 && i <= L.hip) { // markings
              var mk = marks === 0 ? (sp === 1 ? 4 : 0) : marks, qz = a.legs ? [lerp(a.from, a.to, 0.3), lerp(a.from, a.to, 0.72)] : [m];
              S.key += '|mk' + mk + (i === finLink + 1);
              if (mk === 4 && i === finLink + 1) S.add(c.id, 'saddle' + n, function (x, y, z) { return Math.max(at(x, y, z) - 0.5, ell([0, a.h * 0.72, m + 1], [a.w * 1.4, a.h * 0.46, 6.5])(x, y, z)); }, dot, thin);
              if (mk === 2 && !a.legs) S.add(c.id, 'marks' + n, function (x, y, z) { return Math.max(at(x, y, z) - 0.45, Math.hypot(Math.abs(x) - a.w * 0.84, y - a.h * 0.6, z - m) - 2.7 * a.w / 15, a.h * 0.3 - y); }, dot, thin);
              if (mk === 3) S.add(c.id, 'marks' + n, function (x, y, z) { var d = 9; qz.forEach(function (q) { d = Math.min(d, Math.abs(z - q) - 1.5 + 0.12 * (a.h * 0.7 - y)); }); return Math.max(at(x, y, z) - 0.45, d, a.h * 0.3 - y); }, dot, thin);
            }
            if (i === 0) collar(p, S, a, c, { col: col });
            if (back === 6 && i > 0 && i < L.hip) jumper(S, a, c, { col: col });
            if (i >= L.body) tailWear(p, S, c.id, i, a, last, { col: col, fine: fine, mid: c.mid, top: c.top(c.mid) });
          }
        });
        placeLinks(R, S, 'link', L.chain);
        L.links.forEach(function (a, i) { shareLink(R, S, 'link' + i, L.chain[i]); });

        // ---- flippers: each turns on an axle in the chest ----
        [['legFL', -1], ['legFR', 1]].forEach(function (q) {
          var id = q[0], s = q[1], n = L.chest, x0 = L.side[n], zc = L.chain[n].z - L.legAt[n], X = x0 + 4.4, ang = sp === 1 ? 0.78 : 0.66, len = SP.flip * fk, rw = SP.flipW * Math.sqrt(fk);
          var tx = X + 1.5 + len * Math.sin(ang), tz = zc - 1 - len * Math.cos(ang);
          var paddle = flat(unite2([rod2([X + 0.8, zc - 1.5], [tx, tz], rw, rw * 0.42), ell2([X + 1, zc - 1], [6, 6.4])], 1.6), 1.45, 0.9);
          var limb = any([ell([X, AXLE + 1, zc], [4.9, 7.4, 7]), paddle], 2);
          var xs = [s * (x0 - 1), s * (Math.max(X, tx) + 12)], box = { box: [[Math.min(xs[0], xs[1]), 0, tz - 12], [Math.max(xs[0], xs[1]), 22, zc + 11]], cell: draft ? 1.1 : 0.6 };
          R.bone(id, 0, [[function (x) { return x0 + g - s * x; }, 0]]);
          key('flipSize', 'bands', 'links', 'species');
          var near = [n - 1, n, n + 1, n + 2, n + 3].filter(function (j) { return j < L.links.length; }).map(function (i) { return ['link' + i, g + (i === n ? 0.2 : 1.7)]; });
          R.add(id, id, function (x, y, z) { return limb(s * x, y, z); }, paint('flip'), Object.assign({ avoid: near, add: function (x, y, z) { return Math.max(axle(s * x, Math.hypot(y - AXLE, z - zc), x0), s * x - x0 - 3); } }, box));
        });

        // ---- head: skull, snout and lower jaw, flat under the chin ----
        var chk = p.cheeks / 100, eg = p.eyeGap / 100, W = 22 * hk, tip = SP.tip * hk, ex = 9.6 * hk * eg, ey = 11.4 * hk, mel = [];
        var parts = [ell([0, 9 * hk, -0.6 * hk], [14.6 * hk, 10.4 * hk, 13 * hk])].concat([-1, 1].map(function (s) { return ell([s * 8.6 * hk, 5.6 * hk, 2 * hk], [(7 + 1.8 * chk) * hk, 6.4 * hk, 9.4 * hk]); }));
        if (sp === 0) parts.push(ell([0, 6 * hk, 13 * hk], [10.6 * hk, 7.2 * hk, 17.6 * hk]), ell([0, 3.8 * hk, 13.6 * hk], [11 * hk, 4.4 * hk, 16 * hk]));
        else if (sp === 1) parts.push(ell([0, 6 * hk, 10 * hk], [9.2 * hk, 6.2 * hk, 11 * hk]), ell([0, 4 * hk, 11 * hk], [9.4 * hk, 4.2 * hk, 9.6 * hk]));
        else parts.push(ell([0, 5.6 * hk, 10 * hk], [7.6 * hk, 5.2 * hk, 10 * hk]), ell([0, 16.2 * hk, 6.8 * hk], [10.4 * hk, 8.2 * hk, 9.6 * hk]));
        var headF = any(parts, 5);
        var wall = L.end - g / 2, sock = around(socket(L.joint0, L.links[0].r, g, true), Math.PI, L.r0), HB = { box: [[-W, 0, -L.end - 2], [W, 27 * hk, tip + 6 * hk]] };
        R.bone('head', 0, [[sock, 0.3], [function (x, y, z) { return -z - wall; }, 0]]);
        key('cheeks', 'eyeGap');
        R.add('head', 'head', function (x, y, z) { return smax(headF(x, y, z), -z - wall + 0.1, 1.4); }, hide, HB);
        var at = R.bones.head.at, thin = { box: HB.box, cell: draft ? 0.9 : 0.5, reach: 1.4 };
        function lip(z) { var u = clamp((tip - z) / (tip + 4 * hk), 0, 1); return (4.2 + 0.4 * Math.sin(u * 9.5) * (1 - u) + 5.2 * Math.pow(u, 3.5)) * hk; } // the mouth line, turning up into a smile
        R.add('head', 'jaw', function (x, y, z) { return Math.max(at(x, y, z) - 0.55, (y - lip(z)) * 0.8); }, tummy, thin);
        function sideAt(z, y) { var x = 26 * hk, v; while (x > 0 && (v = at(x, y, z)) > 0) x -= Math.max(v * 0.6, 0.05); return x; }
        function surf(x, y) { var f = R.front('head', x, y).p; return f; }
        var mouth = Math.round(p.mouth), teeth = [];
        key('cheeks', 'eyeGap', 'species');
        R.add('head', 'mouth', function (x, y, z) { return Math.max(at(x, y, z) - 0.5, Math.abs(y - lip(z)) - 0.5, z - tip + 2.5 * hk); }, '#5b2c2c', thin);
        if (mouth === 1) {
          [0.12, 0.2, 0.28, 0.36, 0.44].forEach(function (u) { [-1, 1].forEach(function (s) { var z = tip - u * (tip + 3 * hk), y = lip(z), x = sideAt(z, y - 1), k = 0.95 * hk, n = Math.max(x, 0.1), m = Math.max(sideAt(z, y - 1.9 * k), 0.1); teeth.push(cap([s * (n + 0.1), y + 0.4, z], [s * (m + 0.5), y - 2.1 * k, z], 1.1 * k, 0.5)); }); });
          key('cheeks', 'eyeGap', 'mouth', 'species');
          R.add('head', 'teeth', any(teeth), '#ffffff', thin);
        } else if (mouth === 2) {
          key('cheeks', 'eyeGap', 'mouth', 'species');
          R.add('head', 'mouth2', R.onFront('head', ell([0, 0, 0], [2.1 * hk, 1.8 * hk, 0.8]), 0, lip(tip) - 1.2 * hk, 0), '#5b2c2c', thin);
        }
        key('cheeks', 'eyeGap', 'species');
        var holes = [];
        if (sp < 2) { var by = 30; while (by > 0 && at(0, by, -1 * hk) > 0) by -= 0.1; holes.push(ell([0, by - 0.1, -1 * hk], [2.6 * hk, 1.3, 1.6 * hk])); }
        if (holes.length) R.add('head', 'blowhole', function (x, y, z) { return Math.max(at(x, y, z) - 0.55, holes[0](x, y, z)); }, mix(hide, '#101020', 0.7), thin);
        if (sp === 0) { // chin bumps and throat grooves of a humpback
          var bl = [[0, 17], [-4, 15.4], [4, 15.4], [0, 13], [-5.4, 11.6], [5.4, 11.6], [0, 9.4], [-3, 7], [3, 7]].map(function (q) { var f = surf(q[0] * hk, q[1] * hk); return ell([f[0], f[1], f[2] - 0.6], [1.5 * hk, 1.5 * hk, 1.3 * hk]); });
          if (p.bumps >= 1) { key('cheeks', 'eyeGap', 'bumps', 'species'); R.add('head', 'bumps', any(bl), hide, thin); }
          if (p.throat >= 1) {
            key('cheeks', 'eyeGap', 'throat', 'species');
            R.add('head', 'throat', function (x, y, z) { var q = Math.abs(((x / hk) % 3.6 + 3.6) % 3.6 - 1.8) - 0.5; return Math.max(at(x, y, z) - 0.45, q * hk, y - lip(z) + 1.2 * hk, z - tip + 4 * hk, -2 * hk - z); }, paint('patch'), thin);
          }
        }
        if (sp === 1 && marks !== 1) { // the white eye patch of an orca
          key('cheeks', 'eyeGap', 'eyes', 'eyeSize', 'species', 'marks');
          var patch = any([-1, 1].map(function (s) { var f = surf(s * (ex + 3.2 * hk), ey + 3.4 * hk); return ell([f[0], f[1], f[2] - 1.5 * hk], [3.6 * hk, 2.5 * hk, 7 * hk]); }));
          R.add('head', 'eyepatch', function (x, y, z) { return Math.max(at(x, y, z) - 0.5, patch(x, y, z)); }, dot, thin);
        }

        // ---- eyes ----
        var es = p.eyeSize / 100 * hk * 0.86, st = Math.round(p.eyes);
        key('eyes', 'eyeSize', 'eyeGap', 'cheeks', 'species');
        var eyes = eyeShapes(R, st, ex, ey, es), eb = { box: [[-W, ey - 9 * es, -4], [W, ey + 9 * es, 24]], cell: draft ? 0.8 : 0.45, reach: 1.2 };
        R.add('head', 'eyes', any(eyes.ink), '#24222c', eb);
        if (eyes.shine.length) R.add('head', 'shine', any(eyes.shine), '#ffffff', eb);
        if (p.blush >= 1) R.add('head', 'blush', any([-1, 1].map(function (s) { return R.onFront('head', ell([0, 0, 0], [2.3 * hk, 1.5 * hk, 0.75]), s * 10.4 * hk, 7.4 * hk, 0); })), '#ff8f9f', thin);

        // ---- wardrobe ----
        function onTop(b, z) { var y = 40; while (y > 0 && R.bones[b].at(0, y, z) > 0) y -= 0.1; return y; }
        var o = { col: col, skin: skin, fine: fine, draft: draft, key: key, onTop: onTop };
        L.eye = [ex, ey]; L.temple = 13 * hk; L.eyeLift = 1;
        wearHead(p, R, L, o);
        key('saddle', 'bands', 'links', 'species');
        var sz = L.chain[seatLink].z - lerp(L.links[seatLink].from, L.links[seatLink].to, 0.5);
        o.seat = { bone: 'link' + seatLink, z: sz, drop: 9, box: [[-24, 2, sz - 16], [24, 52, sz + 16]], avoid: [] };
        var roomy = above(L.links[seatLink], L.links[seatLink].h + 1.2, g);
        R.bones[o.seat.bone].cuts = [R.bones[o.seat.bone].cuts[1], [function (x, y, z) { return roomy(x, y, L.chain[seatLink].z - z); }, 0]];
        if (back && back < 6) backWear(p, R, L, o); else if (back === 7) backWings(p, R, o.seat, o);
        if (p.hold) { var hl = Math.max(last - 1, L.body); key('hold', 'holdSize', 'curl', 'links', 'bands', 'tailSize', 'species'); tailHold(p, R, L, hl, lerp(L.links[hl].from, L.links[hl].to, 0.45), o); }
        return { rig: R, L: L };
      }
