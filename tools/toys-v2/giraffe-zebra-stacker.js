      // =======================================================================
      // Animal ring stackers (source: tools/toys-v2/giraffe-zebra-stacker.js): a body with a keyed rod, a neck of loose rings and a head.
      //  - The rod is a circle with a flat at the back, so rings and head only go on facing forward. Rings slide on with an even gap all round.
      //  - The head has the same keyed hole with a steep cone roof, and a thick round foot, so it prints standing up like everything else.
      //  - Assembled on screen; on the print plate the body, the head and every ring lie side by side. No supports.
      // Front is +z.
      // =======================================================================
      var ANIMALS = ['Giraffe', 'Zebra', 'Llama', 'Long-neck dino', 'Dragon', 'Flamingo', 'Snake'].concat(CRITTERS);
      var COATS = ['Spots', 'Stripes', 'Plain', 'Dots', 'Hearts', 'Stars', 'Flowers', 'Scales', 'Diamonds', 'Spiral'], COAT_WRAP = [0, 0, 0, 8, 3, 2, 7, 5, 4, 1];
      var RINGS = ['Barrel', 'Donut', 'Flower', 'Star', 'Cloud', 'Rounded square', 'Gem'], BODIES = ['Animal body', 'Meadow hill', 'Flower', 'Cloud', 'Star', 'Heart', 'Round plate'];
      var BACKS = ['None', 'Mane', 'Spikes', 'Plates'], COLLARS = ['None', 'Bow tie', 'Bell', 'Flower', 'Heart tag', 'Star tag'], MIXES = ['Animal colours', 'Two-tone', 'Rainbow', 'Pastel'];
      //  skin, second (muzzle, belly), accent, coat colour, second ring colour, base
      var OWN = [[C.sunny, C.ivory, C.walnut, C.walnut, C.gold, C.moss], [C.snow, C.grey, C.onyx, C.onyx, C.silver, C.moss], [C.ivory, C.sand, C.oak, C.rose, C.teal, C.moss], [C.mint, C.ivory, C.teal, C.teal, C.moss, C.forest], [C.red, C.sunny, C.gold, C.gold, C.ember, C.grey], [C.rose, C.ivory, C.onyx, C.snow, C.red, C.sky], [C.moss, C.sunny, C.red, C.forest, C.sunny, C.sand]];
      CRITTER_OWN.forEach(function (o) { OWN.push([o[0], o[1], o[2], o[2] === o[0] ? o[1] : o[2], o[1] === o[0] ? o[2] : o[1], C.moss]); });
      var RAINBOWS = [[C.red, C.ember, C.sunny, C.moss, C.teal, C.blue, C.violet], [C.rose, C.sand, C.mint, C.sky, C.lilac]];

      // ---- Seven more heads, in units of the head's radius ----
      function wildHead(kind, own) {
        var l = [], S = own[0], B = own[1], A = own[2], P = pen(l, S), add = P.add, f, sk, m;
        function ears(at, r, tilt, lean) { var e = twin(put(ell([0, 0, 0], r), at, tilt, 1, lean || 0)); add('ears', S, any([e, twin(cap([0.4, 0.35, -0.1], [at[0] * 0.8, at[1] * 0.85, at[2]], 0.2, 0.14))], 0.05), [0, at[1], at[2]], [at[0] + 0.55, 0.62, 0.5]); add('inner_ears', C.rose, twin(put(ell([0, 0, 0], [r[0] * 0.6, r[1] * 0.68, 0.08]), [at[0], at[1], at[2] + r[2] * 0.82], tilt, 1, lean || 0)), [0, at[1], at[2] + 0.15], [at[0] + 0.45, 0.5, 0.3]); }
        function nostrils(x, y, z) { add('nostrils', A === S ? C.onyx : A, twin(ball([x, y, z], 0.065)), [0, y, z], [x + 0.14, 0.13, 0.13]); }
        if (kind < 3) {
          sk = kind === 2 ? ell([0, 0, 0], [0.86, 0.92, 0.84]) : ell([0, 0.02, 0], [0.84, 0.92, 0.88]);
          m = kind === 2 ? ell([0, -0.3, 0.66], [0.42, 0.34, 0.5]) : ell([0, -0.34, 0.72], [kind ? 0.52 : 0.54, 0.42, 0.6]);
          f = any([sk, grow(m, -0.05)], 0.2); P.skin(f, [1, 1.05, 1.35]);
          add('muzzle', B, where(grow(any([sk, m], 0.18), 0.035), function (x, y, z) { return (0.72 - z) * 0.9 + (y + 0.3) * 0.35; }), [0, -0.3, 0.9], [0.68, 0.6, 0.6]);
          nostrils(0.2, -0.16, kind === 2 ? 1.12 : 1.25);
          P.eyes(sk, 0.42, 0.2, 0.19, 18); P.cheeks(sk, 0.62, -0.1, 0.15);
          if (kind === 0) { ears([0.95, 0.7, -0.1], [0.36, 0.2, 0.13], 50); add('horns', A, twin(any([cap([0.3, 0.6, -0.05], [0.38, 1.28, -0.08], 0.13, 0.1), ball([0.39, 1.36, -0.08], 0.19)], 0.04)), [0, 1.05, -0.05], [0.65, 0.58, 0.3]); add('head_spots', own[3], where(grow(sk, 0.04), any([ball([0, 0.85, 0.42], 0.17), twin(ball([0.62, 0.62, -0.38], 0.22)), twin(ball([0.86, -0.02, -0.22], 0.2)), ball([0.2, 0.5, -0.8], 0.24), ball([-0.4, 0.1, -0.85], 0.24), ball([0.34, -0.25, -0.85], 0.2)])), [0, 0.2, 0], [1, 1.1, 1.05]); }
          if (kind === 1) { ears([0.62, 0.98, -0.12], [0.2, 0.4, 0.14], -22); add('head_stripes', own[3], where(grow(sk, 0.04), function (x, y, z) { var a = Math.abs(x); if (z > 0.35) return Math.max(Math.abs(a - 0.02 - (y - 0.45) * 0.36) - 0.055, 0.45 - y); return Math.max(Math.abs(((y * 2.3 + z * 0.9 + 10.1) % 1) - 0.5) * 0.43 - 0.1, z - 0.3, 0.16 - a); }), [0, 0.2, -0.05], [1, 0.95, 1.1]); }
          if (kind === 2) { ears([0.5, 1.08, -0.1], [0.17, 0.44, 0.14], -12); add('wool', C.snow, any([ball([0, 0.88, 0.3], 0.34), ball([0.32, 0.82, 0.16], 0.3), ball([-0.32, 0.82, 0.16], 0.3), ball([0, 1.02, -0.1], 0.36), ball([0.3, 0.8, -0.35], 0.33), ball([-0.3, 0.8, -0.35], 0.33), ball([0, 0.6, -0.68], 0.32)], 0.05), [0, 0.8, -0.15], [0.75, 0.68, 0.95]); }
        } else if (kind < 5) {
          sk = any([ell([0, 0.08, -0.05], [0.84, 0.86, 0.84]), ell([0, -0.24, 0.62], [0.62, 0.42, 0.66])], 0.28); P.skin(sk, [1, 1.1, 1.42]); P.eyes(sk, 0.46, 0.34, 0.2, 24); P.cheeks(sk, 0.62, -0.1, 0.14); nostrils(0.2, -0.02, 1.16);
          add('smile', A === S ? C.onyx : A, where(grow(sk, 0.03), function (x, y, z) { return z < 0.2 ? 1 : Math.max(Math.abs(y + 0.36 - 0.22 * x * x) - 0.04, Math.abs(x) - 0.46); }), [0, -0.3, 0.8], [0.6, 0.2, 0.62]);
          if (kind === 3) add('head_spots', own[3], where(grow(sk, 0.04), any([ball([0, 0.92, 0.1], 0.2), twin(ball([0.5, 0.72, -0.3], 0.2)), twin(ball([0.82, 0.1, -0.3], 0.18)), ball([0, 0.5, -0.8], 0.26)])), [0, 0.4, -0.2], [1, 0.9, 0.95]);
          else { add('horns', A, twin(path([[0.42, 0.62, -0.25, 0.2], [0.58, 1.08, -0.42, 0.14], [0.6, 1.42, -0.42, 0.05]])), [0, 0.98, -0.35], [0.8, 0.62, 0.4]); add('fins', B, twin(path([[0.7, 0.2, -0.3, 0.2], [1.12, 0.42, -0.42, 0.05]])), [0, 0.3, -0.35], [1.3, 0.45, 0.35]); add('crest', A, any([ball([0, 0.92, 0.12], 0.17), ball([0, 0.98, -0.22], 0.2), ball([0, 0.8, -0.58], 0.2)], 0.03), [0, 0.88, -0.2], [0.3, 0.4, 0.75]); }
        } else if (kind === 5) {
          sk = ell([0, 0, 0], [0.82, 0.86, 0.84]); P.skin(sk, [0.95, 1, 0.98]); P.eyes(sk, 0.4, 0.2, 0.19, 14); P.cheeks(sk, 0.58, -0.12, 0.15);
          add('beak', B, path([[0, -0.08, 0.5, 0.4], [0, -0.12, 0.86, 0.3], [0, -0.36, 1.06, 0.24]]), [0, -0.2, 0.75], [0.45, 0.5, 0.65]); add('beak_tip', A, path([[0, -0.38, 1.06, 0.255], [0, -0.68, 1.1, 0.21], [0, -1, 1.02, 0.13]]), [0, -0.6, 1.05], [0.32, 0.5, 0.4]); // the tip reaches the bed, so the beak stands on it
          add('tuft', own[4], any([path([[0, 0.7, 0, 0.18], [0, 1.12, -0.12, 0.13], [0, 1.24, -0.34, 0.05]]), twin(path([[0.08, 0.7, -0.1, 0.15], [0.28, 1.04, -0.24, 0.05]]))], 0.05), [0, 0.92, -0.12], [0.45, 0.5, 0.42]);
        } else {
          sk = any([ell([0, 0, 0], [0.9, 0.78, 0.86]), ell([0, -0.22, 0.42], [0.74, 0.44, 0.62])], 0.2); P.skin(sk, [1.02, 0.95, 1.18]); P.eyes(sk, 0.46, 0.26, 0.21, 22); P.cheeks(sk, 0.62, -0.14, 0.14); nostrils(0.12, -0.02, 0.98);
          add('tongue', A, where(grow(sk, 0.07), function (x, y, z) { return z < 0 ? 1 : Math.min(rod2([0, -0.2], [0, -0.46], 0.085, 0.085)(x, y), rod2([0, -0.46], [0.13, -0.64], 0.07, 0.045)(Math.abs(x), y)); }), [0, -0.42, 0.7], [0.3, 0.34, 0.6]);
          add('head_spots', own[3], where(grow(sk, 0.04), any([put(slab(poly2([[0, 0.34], [0.22, 0], [0, -0.34], [-0.22, 0]]), 2, 0), [0, 0, 0], 0, 1, 90), twin(ball([0.62, 0.36, -0.5], 0.2)), ball([0, 0.3, -0.85], 0.22)])), [0, 0.35, -0.2], [0.95, 0.65, 0.95]);
        }
        return l;
      }

      // ---- Shapes that have to fit: made from exact outlines ----
      var EDGE_N = 96;
      function rows(list, closed) { // list: [r or r(angle), y] going up the outside; angle 0 is the front
        var L = list.map(function (q) { var o = []; for (var i = 0; i < EDGE_N; i++) { var a = i / EDGE_N * TAU, r = typeof q[0] === 'number' ? q[0] : q[0](a); o.push([r * Math.sin(a), q[1], r * Math.cos(a)]); } return o; });
        return closed ? tubeOf(L) : outward(loft(L));
      }
      function keyed(R, f) { return function (a) { var c = -Math.cos(a); return c > f / R ? f / c : R; }; } // round with a flat at the back
      function stackDims(p) {
        var k = p.size / 100, d = { k: k, n: Math.round(p.rings), H: p.ringH * k, gap: p.fit };
        d.rod = Math.max(3.4, 4.2 * k); d.flat = d.rod * 0.8; d.rt = Math.max(p.neckW * k * p.taper / 100, d.rod + d.gap + 3.6); d.rb = Math.max(p.neckW * k, d.rt); d.sd = Math.max(9, 11 * k);
        d.R = Math.max(p.headSize / 100 * 20.5 * k, (d.sd + d.rod + 3) / 0.98); d.seat = p.base ? [0, 9, 5, 6, 5, 5, 4][p.base] * k : Math.max(20, 23 * k); d.top = d.seat + d.n * d.H;
        return d;
      }
      function ringShape(k) { return [function () { return 1; }, function () { return 1; }, function (a) { return 1 + 0.09 * Math.cos(6 * a); }, function (a) { return 1.02 + 0.13 * Math.cos(5 * a); }, function (a) { return 0.94 + 0.17 * Math.abs(Math.cos(3.5 * a)); }, function (a) { var c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a)); return 0.94 / Math.pow(Math.pow(c, 5) + Math.pow(s, 5), 0.2); }, function (a) { var w = TAU / 8, u = a - Math.round(a / w) * w; return 1.04 * Math.cos(w / 2) / Math.cos(u); }][k]; }
      function ringWall(p, d, i) { // radius at angle a and height y inside ring i
        var s = ringShape(Math.round(p.ring)), ch = p.ring === 1 ? d.H * 0.3 : Math.min(1.3, d.H * 0.13), bulge = p.ring === 6 ? 0 : 0.9 * d.k;
        return function (a, y) { var u = clamp(y / d.H, 0, 1), e = Math.min(y, d.H - y), r = (lerp(d.rb, d.rt, (i + u) / d.n) + bulge * Math.sin(PI * u)) * s(a); return e < ch ? r - (p.ring === 1 ? ch * 0.68 * Math.pow(1 - e / ch, 1.35) : (ch - e) * 0.8) : r; };
      }
      function ringBody(p, d, i) {
        var w = ringWall(p, d, i), hole = keyed(d.rod + d.gap, d.flat + d.gap), l = [[hole, 0]], n = p.ring === 1 ? 16 : 10, ch = Math.min(1.3, d.H * 0.13), ys = [0, ch]; for (var j = 1; j < n; j++) ys.push(lerp(ch, d.H - ch, j / n)); ys.push(d.H - ch, d.H);
        if (p.ring === 1) ys = ys.map(function (y, j) { return j / (ys.length - 1) * d.H; });
        ys.forEach(function (y) { l.push([function (a) { return w(a, y); }, y]); }); l.push([hole, d.H]);
        return rows(l, true);
      }
      function coat(k, h, R, seed) { // the pattern round a ring: x along the wall, y from -h to h
        var L = TAU * R, n, m, a, b;
        if (k === 0) { // giraffe patches: cells with even gaps
          n = Math.max(5, Math.round(L / 9.5)); m = Math.max(1, Math.round(2 * h / 7.5)); a = L / n; b = 2 * h / m;
          return function (x, y) { var i0 = Math.round(x / a), j0 = Math.floor((y + h) / b), p1 = null, d1 = 1e9, d2 = 1e9, p2 = null; for (var j = j0 - 1; j <= j0 + 1; j++) for (var i = i0 - 2; i <= i0 + 2; i++) { var q = ((i % n) + n) % n, px = (i + (j & 1) * 0.5 + (hash2(q, j, seed) - 0.5) * 0.5) * a, py = -h + (j + 0.5 + (hash2(q, j, seed + 9) - 0.5) * 0.4) * b, e = (px - x) * (px - x) + (py - y) * (py - y); if (e < d1) { d2 = d1; p2 = p1; d1 = e; p1 = [px, py]; } else if (e < d2) { d2 = e; p2 = [px, py]; } } return 0.85 - (d2 - d1) / (2 * Math.hypot(p1[0] - p2[0], p1[1] - p2[1])); };
        }
        if (k === 1) { n = Math.max(5, Math.round(L / 7)); a = L / n; return function (x, y) { var X = x / a + 0.16 * Math.sin(y / h * 2 + seed), i = Math.round(X), w = 0.27 * (1 - 0.6 * Math.pow(Math.abs(y / h), 2)); return (Math.abs(X - i) - w) * a * 0.9; }; }
        return wrap(COAT_WRAP[k], h, R);
      }
      function ringCoat(p, d, i) {
        var w = ringWall(p, d, i), R = (d.rb + d.rt) / 2, ch = p.ring === 1 ? d.H * 0.16 : Math.min(1.3, d.H * 0.13) + 0.3, h = d.H / 2 - ch, f = coat(Math.round(p.coat), h, R, i + 3), W = TAU * R, m = 8, a = W / m, out = [], free = p.back ? 2.6 * d.k : 0, q;
        for (q = 0; q < m; q++) (function (x0) {
          var s = cutout(function (x, y) { return Math.max(f(x, y), Math.abs(y) - h, Math.abs(x - x0) - a / 2 + 0.02, free ? free - (W / 2 - Math.abs(x)) : -9); }, [x0 - a / 2 - 0.5, -h - 0.8], [x0 + a / 2 + 0.5, h + 0.8], 0.4, { tol: 0.05, min: 1.2 }); if (!s.length) return;
          var t = shift(upright(prism(s, -0.9, 0.7 * p.relief, 0), 0), [0.317, 0, 0]);
          out.push(bend(slices(slices(bend(t, function (x, y, z) { var c = Math.round(x / 2.2) * 2.2, e = Math.round(y / 2.6) * 2.6; return [Math.abs(x - c) < 0.012 ? c : x, Math.abs(y - e) < 0.012 ? e : y, z]; }), 0, 2.2), 1, 2.6), function (x, y, z) { var b = (x - 0.317) / R, r = w(b, y + d.H / 2) + z; return [r * Math.sin(b), y + d.H / 2, r * Math.cos(b)]; }));
        })((q + 0.5) * a - W / 2);
        return out.length ? merge(out) : new Float32Array(0);
      }
      function backFin(p, d, i) { // on the back of ring i; undersides rise at 50 degrees or more
        var w = ringWall(p, d, i), r = Math.min(w(PI, d.H / 2), w(PI, d.H * 0.2) + 1), L = 5 * d.k, H = d.H, k = Math.round(p.back), t = [1.5, 2, 1.5][k - 1] * d.k;
        var g = k === 1 ? [[-1.6, 0.5], [L * 0.8, 0.5 + (L * 0.8 + 1.6) * 1.35], [L * 0.62, H - 0.5], [-1.6, H - 0.5]] : k === 2 ? [[-1.6, 0.5], [L * 0.95, Math.min(H - 0.6, 0.5 + (L * 0.95 + 1.6) * 1.3)], [-1.6, H - 0.4]] : [[-1.6, 0.5], [L * 1.1, 0.5 + (L * 1.1 + 1.6) * 1.05], [L * 0.7, H - 0.5], [-1.6, H - 0.5]];
        g = g.map(function (q) { return [q[0], Math.min(q[1], H - 0.5)]; });
        return bend(prism([{ outer: loop2(g, true), holes: [] }], -t, t, 0.5), function (x, y, z) { return [-y, -z, -(r + x)]; });
      }
      function rodPiece(d) { return rows([[keyed(d.rod, d.flat), d.seat - 2], [keyed(d.rod, d.flat), d.top + d.sd - 2.2], [keyed(d.rod - 1.1, d.flat - 1.1), d.top + d.sd - 1]]); }
      function bodyShape(d) { // chubby body with four feet; the neck sits on its flat top
        var k = d.k, r = d.rb + 1.5, s = d.seat, W = Math.max(17 * k, d.rb + 3), L = Math.max(23 * k, d.rb + 8), low = ell([0, s * 0.42, -4 * k], [W, s * 0.66, L]);
        return both(any([low, turned2(r, r + 1.5, s * 0.45, s), twin(cap([W * 0.66, 2, L * 0.55 - 4 * k], [W * 0.5, s * 0.45, L * 0.4 - 4 * k], 5.4 * k, 6 * k)), twin(cap([W * 0.66, 2, -L * 0.62 - 4 * k], [W * 0.5, s * 0.45, -L * 0.4 - 4 * k], 5.4 * k, 6 * k))], 3 * k), function (x, y) { return Math.max(-y, y - s); });
      }
      function turned2(r1, r0, a, b) { return function (x, y, z) { var t = clamp((y - a) / (b - a), 0, 1); return Math.max((Math.hypot(x, z) - lerp(r0, r1, t)) * 0.95, a - y, y - b); }; }

      function buildStack(p) {
        var M = new Model(), d = stackDims(p), an = Math.round(p.head), S = OWN[an], ct = Math.round(p.coat), B = Math.round(p.base), k = d.k, i, base = [p.size, p.rings, p.ringH, p.neckW, p.taper, p.fit, B].join();
        function add(n, bone, col, key, make) { M.add(n, bone, col, keep(['gz', n, key].join(), make)); }
        // Body or base plate, with the rod
        var skin = tint(p.cSkin, S[0]), mark = tint(p.cCoat, S[3]);
        if (!B) {
          var f = bodyShape(d), W = Math.max(17 * k, d.rb + 3), L = Math.max(23 * k, d.rb + 8), box = [[-W - 7 * k, 0, -L - 12 * k], [W + 7 * k, d.seat + 0.5, L + 6 * k]];
          add('body', 'base', skin, base, function () { return sculpt(f, box[0], box[1], 0.8); });
          if (ct !== 2) add('body_coat', 'base', mark, [base, ct, an === 1].join(), function () { var h; if (ct === 1) h = function (x, y, z) { return Math.max((Math.abs((((z + 40 * k) / (7 * k) + 0.25 * Math.sin(y / 5 / k)) % 1) - 0.5) - 0.2) * 6 * k, 3 * k - y, z - L * 0.42); }; else { var c = crowdSpots(f, d, W, L); h = function (x, y, z) { return c(x, y, z); }; } return sculpt(where(grow(f, 0.7), function (x, y, z) { return Math.max(h(x, y, z), y - d.seat + 2.4 * k, 0.9 - y); }), box[0], box[1], 0.6, { prop: 0 }); });
          add('toes', 'base', tint(p.cAccent, S[2]), base, function () { return sculpt(both(any([twin(ell([W * 0.66, 1.2, L * 0.55 + 1.2 * k], [4.2 * k, 3 * k, 3.4 * k])), twin(ell([W * 0.66, 1.2, -L * 0.62 - 4 * k + 5.2 * k], [4.2 * k, 3 * k, 3.4 * k]))]), function (x, y) { return -y; }), [-W - 7 * k, 0, -L - 8 * k], [W + 7 * k, 5 * k, L + 8 * k], 0.6); });
          add('tail', 'base', skin, base + 't', function () { return sculpt(both(path([[0, 9 * k, -L * 0.8 - 4 * k, 3.4 * k], [0, 6 * k, -L - 7 * k, 2.6 * k]]), function (x, y) { return -y; }), [-5 * k, 0, -L - 13 * k], [5 * k, 15 * k, -L * 0.6], 0.6, { prop: 1 }); });
          add('tail_tip', 'base', tint(p.cAccent, S[2]), base, function () { return sculpt(both(ell([0, 4.4 * k, -L - 10 * k], [3.8 * k, 4.6 * k, 4.4 * k]), function (x, y) { return -y; }), [-5 * k, 0, -L - 15 * k], [5 * k, 10 * k, -L - 5 * k], 0.6); });
        } else {
          var R0 = Math.max(p.baseR * k, d.rb + 6), g = [null, disc2(R0), flower2(7, R0 * 1.1, R0 * 0.2), any2([disc2(R0 * 0.82)].concat([0, 1, 2, 3, 4, 5, 6].map(function (q) { return at2(disc2(R0 * 0.38), R0 * 0.68 * Math.cos(q / 7 * TAU), R0 * 0.68 * Math.sin(q / 7 * TAU)); }))), function (x, y) { return smax(star2(5, R0 * 1.4, R0 * 0.94)(x, y), disc2(R0 * 1.24)(x, y), 3); }, or2(disc2(d.rb + 3), at2(heart2(R0 * 1.12), 0, -R0 * 0.08)), disc2(R0)][B], e = R0 * 1.5 + 2;
          add('body', 'base', tint(p.cBase, S[5]), [base, B, p.baseR].join(), function () { return B === 1 ? lathe(curve([[R0 - 0.6, 0, 1], [R0, 0.8, 1], [R0 * 0.86, d.seat * 0.62], [d.rb + 2, d.seat, 1], [0.01, d.seat]], 1), 96) : B === 6 ? lathe([[R0 - 0.5, 0], [R0, 0.6], [R0, d.seat - 1.4], [R0 - 1.4, d.seat]], 96) : sculpt(both(slab3(g, d.seat, 2.2), function (x, y) { return -y; }), [-e, 0, -e], [e, d.seat + 0.3, e], 0.8, { prop: 0 }); });
          if (B === 1) for (i = 0; i < 5; i++) (function (q) { var a = [0.55, 1.75, 2.75, 3.9, 5.5][q], r = lerp(d.rb + 2, R0, 0.5), e2 = decor(['bush', 'mushroom', 'bush', 'mushroom', 'bush'][q], 0.62 * k); e2.forEach(function (t) { add('decor' + q + '_' + t.name, 'base', t.color, [base, p.baseR].join(), function () { return shift(t.tris, [r * Math.sin(a), d.seat * 0.5, r * Math.cos(a)]); }); }); })(i);
        }
        add('rod', 'base', tint(p.cRod, B ? S[1] : S[1]), base, function () { return rodPiece(d); });
        // Rings
        for (i = 0; i < d.n; i++) (function (q) {
          var y = d.seat + q * d.H, mx = Math.round(p.mix), c = mx === 1 ? (q % 2 ? p.cRing2 >= 0 ? tint(p.cRing2) : hex(S[4]) : skin) : mx > 1 ? hex(RAINBOWS[mx - 2][q % RAINBOWS[mx - 2].length]) : tint(p.cSkin, S[0]), key = [base, p.ring, q].join(), b = 'ring' + q;
          add('ring' + (q + 1), b, c, key, function () { return shift(ringBody(p, d, q), [0, y, 0]); });
          if (ct !== 2) add('coat' + (q + 1), b, mx > 1 ? p.cCoat >= 0 ? mark : hex(C.snow) : mark, [key, ct, p.relief, p.back > 0].join(), function () { return shift(ringCoat(p, d, q), [0, y, 0]); });
          if (p.back) add('back' + (q + 1), b, tint(p.cBack, an === 1 ? C.onyx : S[2]), [key, p.back].join(), function () { return shift(backFin(p, d, q), [0, y, 0]); });
        })(i);
        // Head on its round foot
        var R = d.R, y0 = 0.98, cr = clamp((d.rt + 0.9) / R, 0.66, 0.8), hole = d.rod + d.gap, up = [0, d.top + y0 * R, 0], cell = clamp(R * 0.045, 0.45, 0.75) / R, hk = [an, R.toFixed(2), d.top.toFixed(2), cr.toFixed(3), hole.toFixed(2), d.sd].join();
        var well = function (x, y, z) { var h = (y + y0) * R, r = Math.hypot(x, z) * R; return Math.max(r - hole - 1.1 + Math.max(0, h - d.sd) * 0.66, -9 - h) * 0.8 / R; };
        (an < 7 ? wildHead(an, S) : critterParts(an - 7, CRITTER_OWN[an - 7])).forEach(function (q) {
          var f = q[2], lo = [0, 1, 2].map(function (j) { return q[3][j] - q[4][j]; }), hi = [0, 1, 2].map(function (j) { return q[3][j] + q[4][j]; }), main = q[0] === 'head';
          if (main) { f = any([f, turned2(cr, cr, -y0, -0.2)], 0.12); lo = [Math.min(lo[0], -cr - 0.05), -y0, Math.min(lo[2], -cr - 0.05)]; hi = [Math.max(hi[0], cr + 0.05), hi[1], Math.max(hi[2], cr + 0.05)]; }
          var h = less(both(f, function (x, y) { return -y0 - y; }), well); if (lo[1] < -0.45) lo[1] = -y0; // low parts reach down to the bed, so that nothing stops just above it
         
          var col = main || (/ears|fins/.test(q[0]) && q[1] === S[0]) ? skin : /spots|stripes/.test(q[0]) ? mark : hex(q[1]);
          add('h_' + q[0], 'head', col, hk, function () { return shift(sculpt(h, lo, hi, /eyes|glints|nostrils|nose|smile/.test(q[0]) ? cell * 0.7 : cell, q[0] === 'head_spots' || q[0] === 'head_stripes' ? { prop: 0 } : { prop: main ? 0.85 : 1 }), up, 0, 0, 0, R); });
        });
        add('socket', 'head', skin, hk, function () { var kh = keyed(hole, d.flat + d.gap); return shift(rows([[0.02, d.sd + hole * 1.25], [function (a) { return kh(a) * 0.5; }, d.sd + hole * 0.62], [kh, d.sd], [kh, 0], [hole + 2.4, 0], [hole + 2.4, d.sd], [0.02, d.sd + hole * 1.25 + 3]], true), [0, d.top, 0]); });
        if (p.collar) add('collar', 'head', tint(p.cCollar, [0, C.red, C.gold, C.rose, C.red, C.sunny][Math.round(p.collar)]), [hk, p.collar].join(), function () {
          var c = Math.round(p.collar), z = cr - 0.02, y = -0.78, s = 0.3, f = c === 1 ? any([twin(slab(poly2([[0, 0.06], [0.34, 0.2], [0.34, -0.2], [0, -0.06]]), 0.09, 0.04)), ball([0, 0, 0.04], 0.11)], 0.03) : c === 2 ? any([ball([0, 0, 0.02], 0.17), torus(0.17, 0.03)]) : c === 3 ? any([0, 1, 2, 3, 4].map(function (j) { return ball([0.13 * Math.sin(j / 5 * TAU), 0.13 * Math.cos(j / 5 * TAU), 0], 0.095); })) : slab(c === 4 ? heart2(0.2) : star2(5, 0.22, 0.11), 0.09, 0.03);
          return shift(sculpt(less(both(any([put(f, [0, y, z + 0.06]), cap([0, y, z - 0.2], [0, y, z + 0.02], 0.09)]), function (x, Y) { return -y0 - Y; }), well), [-0.45, -y0, z - 0.32], [0.45, y + s, z + 0.34], cell * 0.7), up, 0, 0, 0, R);
        });
        if (p.hat) hat(Math.round(p.hat), R * (an < 7 ? 0.86 : 0.95)).forEach(function (e) { M.add('hat_' + e.name, 'head', e.color, keep(['gzh', p.hat, e.name, hk].join(), function () { return shift(e.tris, up); })); });
        // Print plate: rows of parts, biggest first
        var bx = {}, plate = {}; M.entries.forEach(function (e) { var b = bx[e.bone] || (bx[e.bone] = [1e9, 1e9, -1e9, -1e9]), t = e.tris; for (var j = 0; j < t.length; j += 3) { b[0] = Math.min(b[0], t[j]); b[1] = Math.min(b[1], t[j + 2]); b[2] = Math.max(b[2], t[j]); b[3] = Math.max(b[3], t[j + 2]); } });
        var x = 0, z = 0, deep = 0, order = Object.keys(bx).sort(function (a, b) { return a === 'base' ? -1 : b === 'base' ? 1 : (bx[b][3] - bx[b][1]) - (bx[a][3] - bx[a][1]); });
        order.forEach(function (n) { var b = bx[n], w = b[2] - b[0] + 5, h = b[3] - b[1] + 5; if (x + w > 150 && x > 0) { x = 0; z += deep; deep = 0; } plate[n] = [[x - b[0], n === 'base' ? 0 : n === 'head' ? -d.top : -(d.seat + (+n.slice(4)) * d.H), z - b[1]]]; x += w; deep = Math.max(deep, h); });
        M.L = { p: p, n: d.n, H: d.H, top: d.top, R: R, reach: Math.max(d.rb * 2.6, 44 * k), rb: d.rb, seat: d.seat, print: plate };
        return M;
      }
      function any2(l) { return function (x, y) { var d = 1e9; for (var i = 0; i < l.length; i++) d = Math.min(d, l[i](x, y)); return d; }; }
      function slab3(g, h, e) { return function (x, y, z) { var a = g(x, -z) + e, b = y - h + e; return Math.min(Math.max(a, b), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0)) - e; }; } // rounded top edge, flat underneath
      function crowdSpots(f, d, W, L) { // round spots over the body
        var l = [], r = rng(5), k = d.k; for (var i = 0; i < 200 && l.length < 14; i++) { var a = r() * PI, z = -4 * k + (r() * 2 - 1) * L * 0.85, x = Math.cos(a) * W, y = 3 * k + Math.sin(a) * d.seat * 0.75; if (l.every(function (q) { return Math.hypot(q[0] - x, q[1] - y, q[2] - z) > 12.5 * k; })) var g = f(x, y, z), c = clamp(Math.hypot(x, y * 0.5) || 1, 1, 99); x -= g * x / c * 0.8; y -= g * y * 0.5 / c; l.push([x, y, z, (3.2 + 1.4 * r()) * k]); }
        return function (x, y, z) { var m = 1e9; for (var i = 0; i < l.length; i++) m = Math.min(m, Math.hypot(x - l[i][0], y - l[i][1], z - l[i][2]) - l[i][3]); return m; };
      }
//#page
      // -----------------------------------------------------------------------
      // The page: tap a ring and it hops, tap the head and the whole toy comes apart and stacks itself again
      // -----------------------------------------------------------------------
      var show = { on: false, t: 0 };
      function tapStack(b) { if (!Stage.lively()) return false; if (b === 'head' || b === 'base') { if (!show.on) { show.on = true; show.t = 0; Stage.knock([523, 440, 392]); } return true; } return false; }
      function playStack(B, t, dt, rig) {
        var L = rig.L, T = Stage.env().THREE, o = rig.off; if (!show.on || !L.n) return false;
        show.t += dt; var N = L.n + 1, step = 0.22, fly = 0.8, away = N * step + fly, all = 2 * away + 0.7; if (show.t > all) { show.on = false; Stage.burst(['heart', 'star'], 'head', 14); Stage.knock([523, 659, 784]); return true; }
        for (var i = 0; i < N; i++) { // the head goes first and comes back last
          var n = i ? 'ring' + (L.n - i) : 'head', y0 = i ? L.seat + (L.n - i) * L.H : L.top, u = clamp((show.t - i * step) / fly, 0, 1), v = clamp((show.t - away - 0.7 - (N - 1 - i) * step) / fly, 0, 1), w = u * (1 - v), a = i / N * TAU + 0.5, r = L.reach + (i % 2) * L.rb * 0.9, s = w * w * (3 - 2 * w);
          var lift = smooth(0, 0.45, w), out = smooth(0.35, 0.9, w), y = lerp(0, L.top - y0 + 26 + (i ? 0 : 12), lift) * (1 - out) + out * (-y0 + 30 * (1 - smooth(0.6, 1, w)));
          if (B[n]) B[n].copy(Stage.turn(new T.Matrix4(), [o[0], o[1] + y0, o[2]], { x: Math.sin(a) * r * out, z: Math.cos(a) * r * out, y: y, yaw: s * 0.6 * (i % 2 ? 1 : -1) }));
        }
        return true;
      }
      var BASE = { head: 0, base: 0, coat: 0, ring: 0, back: 0, collar: 0, hat: 0, mix: 0, rings: 6, ringH: 11, neckW: 15, taper: 72, headSize: 100, baseR: 30, relief: 1, size: 100, fit: 0.4, cSkin: -1, cCoat: -1, cBack: -1, cAccent: -1, cRod: -1, cBase: -1, cRing2: -1, cCollar: -1 };
      function look(label, v) { return { label: label, values: Object.assign({}, BASE, v) }; }
      var parts = { body: 'Body or base', body_coat: 'Body pattern', rod: 'Rod', toes: 'Toes', tail: 'Tail', tail_tip: 'Tail tip', socket: 'Head socket', collar: 'Collar', h_head: 'Head' }; for (var q = 1; q < 13; q++) { parts['ring' + q] = 'Ring ' + q; parts['coat' + q] = 'Pattern ' + q; parts['back' + q] = 'Back ' + q; }
      window.MM_GENERATOR = tabletopPage({
        build: buildStack, code: 'MM-130', category: 'TOYS // STACKERS', title: 'Giraffe & Zebra Stackers', fileName: 'Animal_Ring_Stacker', minFrame: 210, tilt: 12, view: [28, 12], table: 1.7, openGroups: ['Neck', 'Size'], hint: 'Tap a ring to make it hop, tap the head to unstack', idle: null, confetti: ['heart', 'star', 'leaf'], plate: true, partNames: parts,
        parameters: [
          choice('Look', 'head', 'Animal', ANIMALS), choice('Look', 'base', 'Stands on', BODIES), choice('Look', 'coat', 'Pattern', COATS), choice('Look', 'ring', 'Ring shape', RINGS), choice('Look', 'mix', 'Ring colours', MIXES), choice('Look', 'back', 'Down the back', BACKS), choice('Look', 'collar', 'Collar', COLLARS), choice('Look', 'hat', 'Hat', HATS),
          slider('Neck', 'rings', 'Neck rings', '', 3, 12, 1, 6), slider('Neck', 'ringH', 'Ring height', ' mm', 8, 16, 0.5, 11), slider('Neck', 'neckW', 'Neck width at the bottom', ' mm', 11, 18, 0.5, 15), slider('Neck', 'taper', 'Neck width at the top', '%', 55, 100, 1, 72), slider('Neck', 'relief', 'Pattern stands up', '×', 0.6, 1.2, 0.1, 1, { showIf: function (p) { return p.coat !== 2; } }),
          slider('Size', 'size', 'Overall size', '%', 60, 140, 5, 100), slider('Size', 'headSize', 'Head size', '%', 90, 130, 5, 100), slider('Size', 'baseR', 'Plate radius', ' mm', 22, 46, 1, 30, { showIf: function (p) { return p.base > 0; } }), slider('Size', 'fit', 'Ring gap (higher is looser)', ' mm', 0.3, 0.7, 0.05, 0.4)
        ],
        looks: [
          look('Giraffe', {}), look('Zebra', { head: 1, coat: 1, back: 1 }), look('Fancy llama', { head: 2, coat: 8, mix: 3, collar: 2, ring: 4, rings: 5 }), look('Long-neck dino', { head: 3, coat: 3, back: 2, rings: 7 }), look('Fire dragon', { head: 4, coat: 7, back: 2, mix: 1 }), look('Flamingo', { head: 5, coat: 2, base: 3, mix: 1, rings: 7, neckW: 12.5, taper: 85, collar: 1 }), look('Snake', { head: 6, coat: 8, base: 1, mix: 1, taper: 85 }), look('Rainbow unicorn', { head: 16, coat: 5, mix: 2, ring: 4 }),
          look('Party bear', { head: 8, coat: 3, mix: 3, ring: 1, hat: 1, collar: 1, rings: 5 }), look('Bunny garden', { head: 10, coat: 6, base: 1, mix: 3, ring: 2, collar: 3, rings: 5 }), look('Robot tower', { head: 17, coat: 2, base: 6, ring: 6, mix: 1, taper: 90 }), look('Royal cat', { head: 9, coat: 1, mix: 0, hat: 2, collar: 2 }), look('Rainbow rings', { head: 7, coat: 2, base: 2, ring: 1, mix: 2, rings: 7, taper: 60, neckW: 18 }), look('Baby giraffe', { rings: 3, headSize: 120, hat: 7 }), look('Tall giraffe', { rings: 10, ringH: 10, neckW: 16, back: 1 }), look('Star monster', { head: 20, coat: 5, base: 4, ring: 3, mix: 1 })
        ],
        cats: [
          { key: 'head', label: 'Animal', items: ANIMALS, only: /^(h_|socket)/, view: [24, 10] }, { key: 'base', label: 'Stands on', items: BODIES, only: /^(body|toes|tail|decor)/, view: [30, 26] }, { key: 'coat', label: 'Pattern', items: COATS, only: /^(ring|coat)[12]$/ }, { key: 'ring', label: 'Ring shape', items: RINGS, only: /^ring[12]$/, with: { coat: 2, mix: 1 }, view: [20, 40] },
          { key: 'mix', label: 'Ring colours', items: MIXES, with: { coat: 2, ring: 1 }, only: /^ring/ }, { key: 'back', label: 'Down the back', items: BACKS, only: /^(ring|back)[123]$/, view: [120, 14] }, { key: 'collar', label: 'Collar', items: COLLARS, only: /^(h_|socket|collar)/, view: [16, 4] }, { key: 'hat', label: 'Hat', items: HATS, only: /^(h_|socket|hat)/ }
        ],
        paints: [['Skin', 'cSkin'], ['Pattern', 'cCoat'], ['Every other ring', 'cRing2'], ['Mane or spikes', 'cBack'], ['Toes and tail tip', 'cAccent'], ['Rod', 'cRod'], ['Base plate', 'cBase'], ['Collar', 'cCollar']],
        own: function (p, k) { var o = OWN[Math.round(p.head)]; return { cSkin: o[0], cCoat: p.mix > 1 ? C.snow : o[3], cRing2: o[4], cBack: p.head === 1 ? C.onyx : o[2], cAccent: o[2], cRod: o[1], cBase: o[5], cCollar: [0, C.red, C.gold, C.rose, C.red, C.sunny][Math.round(p.collar)] }[k]; },
        react: { head: ['hop', /head/, ['heart'], 0], hat: ['hop', /head/, ['star'], 0], collar: ['hop', /head/, ['spark'], 0], base: ['swell', /base/, ['leaf']], coat: ['swell', /ring/, ['star']], ring: ['hop', /ring/, ['star']], back: ['swell', /ring/, null] },
        tap: tapStack, tick: playStack, surprise: function () { return { size: 100, fit: 0.4 }; }, extra: {}
      });
