      // =======================================================================
      // Pottery Wheel (source: tools/craft-v2/pottery-wheel.js): a lump of clay that is shaped by hand on the turning wheel, then glazed, painted and
      // given a face, ears, a handle or paws. Colours are thin skins a little prouder than the clay, so each one is a piece of its own.
      // The wall never leans more than about 45 degrees, inside or out, so any pot prints without supports.
      // =======================================================================
      var LUMPS = ['Fresh clay', 'Vase', 'Bowl', 'Mug', 'Bottle', 'Jug', 'Dish', 'Bud vase', 'Round pot', 'Planter', 'Tumbler', 'Gourd'];
      var CLAY = [ // natural height, then [height 0..1, radius in mm]
        [70, [[0, 34], [1, 34]]], [100, [[0, 24], [0.3, 36], [0.5, 35], [0.8, 19], [0.92, 18], [1, 24]]], [55, [[0, 22], [0.3, 38], [0.7, 50], [1, 56]]], [88, [[0, 35], [0.08, 37], [0.5, 37.5], [1, 38]]], [130, [[0, 26], [0.35, 30], [0.55, 27], [0.7, 12], [0.86, 8.5], [0.97, 9.5], [1, 11]]],
        [110, [[0, 28], [0.45, 38], [0.75, 28], [0.9, 24], [1, 28]]], [28, [[0, 40], [1, 64]]], [90, [[0, 24], [0.25, 32], [0.5, 25], [0.78, 11], [0.92, 11], [1, 16]]], [80, [[0, 26], [0.22, 40], [0.5, 46], [0.78, 40], [1, 29]]], [84, [[0, 32], [0.8, 43], [0.82, 46], [1, 47]]], [96, [[0, 27], [1, 35]]], [116, [[0, 27], [0.25, 38], [0.5, 27], [0.68, 25], [0.84, 26], [1, 18]]]
      ];
      var SKINS = ['Smooth', 'Throwing rings', 'Spiral rings', 'Flutes', 'Swirl flutes', 'Flat sides', 'Twisted sides', 'Wobbly', 'Thumb dimples', 'Hammered'], RIMS = ['Round', 'Wavy', 'Pie crust', 'Pouring lip'];
      var GLAZES = ['Bare clay', 'Dipped', 'Drips', 'Long drips', 'Clouds', 'Waves', 'Two bands', 'Dipped foot', 'Slanted dip'], HANDLES = ['None', 'Mug handle', 'Two ears', 'Big handle', 'Cat tail'], FEET = ['None', 'Foot ring', 'Little paws'];
      var NS = 60, MIN_R = 7, MAX_R = 75;
      function frac(x) { return x - Math.floor(x); }
      function fromPoints(pts) { // a smooth line through [height, radius]
        var out = [], j = 0;
        for (var i = 0; i <= NS; i++) {
          var t = i / NS; while (j < pts.length - 2 && t > pts[j + 1][0]) j++;
          var a = pts[j], b = pts[j + 1], o = pts[j - 1], n = pts[j + 2], dt = b[0] - a[0], u = (t - a[0]) / dt, m0 = o ? (b[1] - o[1]) / (b[0] - o[0]) * dt : b[1] - a[1], m1 = n ? (n[1] - a[1]) / (n[0] - a[0]) * dt : b[1] - a[1], u2 = u * u, u3 = u2 * u;
          out.push((2 * u3 - 3 * u2 + 1) * a[1] + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * b[1] + (u3 - u2) * m1);
        }
        return out;
      }
      // The hand-shaped clay is kept as text, "lump|radius,radius,..." from the foot to the rim. Picking another lump sets it aside.
      function clayOf(p) {
        var s = String(p.clay || '').split('|'), l = s.length === 2 && +s[0] === Math.round(p.lump) ? s[1].split(',').map(Number) : [];
        return l.length === NS + 1 && l.every(isFinite) ? l : fromPoints(CLAY[Math.round(p.lump)][1]);
      }
      function tallOf(p) { return clamp(CLAY[Math.round(p.lump)][0] * p.tall / 100, 20, 200); }
      function potOf(p, draft) { // the wall as a grid of radii
        var H = tallOf(p), W = p.wall, m = Math.max(12, Math.round(H / (draft ? 2.2 : 1))), h = H / m, prof = clayOf(p), k = Math.round(p.skin), n = Math.round(p.marks), flat = k === 5 || k === 6 ? clamp(n, 3, 16) : 0, D = p.deep, i, j, trimmed = 0;
        var seg = flat ? flat * Math.ceil((draft ? 72 : 216) / flat) : draft ? 72 : 216, lim = Math.tan(41 * TAU / 360) * h, B = [], tw = clamp(p.twist, -H * 1.4, H * 1.4) * TAU / 360;
        for (j = 0; j <= m; j++) { var f = j / m * NS, a = Math.min(NS - 1, Math.floor(f)), r = clamp(lerp(prof[a], prof[a + 1], f - a) * p.wide / 100, MIN_R + W * 0.5, MAX_R); B.push(j ? clamp(r, B[j - 1] - lim, B[j - 1] + lim) : r); if (Math.abs(B[j] - r) > 0.3) trimmed++; }
        var out = [], inn = [], lip = Math.round(p.rim) === 3, mean = B.reduce(function (x, y) { return x + y; }) / B.length;
        for (j = 0; j <= m; j++) {
          var t = j / m, y = j * h, env = smooth(0, 0.1, t) * smooth(1, 0.9, t), o = new Float32Array(seg), q = new Float32Array(seg);
          for (i = 0; i < seg; i++) {
            var an = i / seg * TAU, b = B[j], c = 0, s;
            if (k === 1 || k === 2) b += Math.min(D, H / n * 0.14) * env * Math.sin(TAU * n * t + (k === 2 ? an : 0));
            if (k === 3 || k === 4) c = -Math.min(D, W - 1.4) * env * (0.5 + 0.5 * Math.cos(n * an + (k === 4 ? n * tw * t : 0)));
            if (flat) { s = TAU / flat; b *= Math.cos(s / 2) / Math.cos(frac((an + (k === 6 ? tw * t : 0)) / s) * s - s / 2); }
            if (k === 7) b += D * 0.8 * env * (0.6 * Math.sin(3 * an + t * 7) + 0.4 * Math.sin(5 * an - t * 4.5));
            if (k === 8) { var u = TAU * mean / n, v = Math.round(y / u - 0.5), w = frac(an / TAU * n + (v & 1) * 0.5) - 0.5, z = y / u - 0.5 - v; s = 1 - (w * w + z * z) / 0.16; c = -Math.min(D, W - 1.4) * env * (s > 0 ? Math.sqrt(s) : 0); }
            if (k === 9) { var cx = noise2(Math.cos(an) * 6 + 20, Math.sin(an) * 6 + 20 + y / 5, 3) - 0.5; c = -Math.min(D, W - 1.4) * env * (0.5 + cx); }
            if (lip) { s = Math.atan2(Math.sin(an - Math.PI), Math.cos(an - Math.PI)); b += Math.min(9, H * 0.12) * Math.exp(-s * s / 0.07 * Math.max(0.35, B[m] / 34)) * smooth(H - Math.min(26, H * 0.6), H + 6, y) * 1.35; }
            if (j) { b = clamp(b, inn[j - 1][i] - lim * 1.02, inn[j - 1][i] + lim * 1.02); }
            q[i] = b; o[i] = j ? Math.min(b + c, out[j - 1][i] + lim * 1.02) : b + c;
          }
          out.push(o); inn.push(q);
        }
        function at(g, y, an) { var v = clamp(y / h, 0, m), a = Math.min(m - 1, Math.floor(v)), f = v - a, u = frac(an / TAU) * seg, i = Math.floor(u) % seg, e = u - Math.floor(u), l = (i + 1) % seg; return lerp(lerp(g[a][i], g[a][l], e), lerp(g[a + 1][i], g[a + 1][l], e), f); }
        var rim = Math.round(p.friend) ? 0 : Math.round(p.rim), A = rim === 1 || rim === 2 ? Math.min(H * 0.1, 2 + B[m] * 0.09) * (rim === 2 ? 0.7 : 1) : 0, rk = rim === 2 ? Math.max(8, Math.round(B[m] * TAU / 9)) : Math.max(4, Math.round(B[m] / 6)), y0 = H - 2.2 * A;
        function lift(y, a) { return !A || y <= y0 ? y : y - A * (1 - (rim === 1 ? 0.5 + 0.5 * Math.cos(a * rk) : Math.abs(Math.cos(a * rk / 2)))) * (y - y0) / (H - y0); }
        function thick(j) { var s = (B[Math.min(j + 1, m)] - B[Math.max(j - 1, 0)]) / ((Math.min(j + 1, m) - Math.max(j - 1, 0)) * h); return Math.min(W * 1.5, W * Math.sqrt(1 + s * s)); }
        return { H: H, W: W, B: B, m: m, h: h, seg: seg, out: out, trimmed: trimmed, R: function (y, a) { return at(out, y, a); }, inner: function (y, a) { var v = clamp(y / h, 0, m), j = Math.min(m - 1, Math.floor(v)); return Math.max(3, at(inn, y, a) - lerp(thick(j), thick(j + 1), v - j)); }, lift: lift,
          ring: function (y, f) { var o = []; for (var i = 0; i < seg; i++) { var a = i / seg * TAU, yy = typeof y === 'function' ? y(a, i) : y, r = f(yy, a, i); o.push([r * Math.cos(a), lift(yy, a), -r * Math.sin(a)]); } return o; } };
      }
      // Lower and upper edge of a glaze as functions of the angle; an upper edge of null goes over the rim
      function glazeEdges(k, P, hair) {
        var H = P.H, big = P.B[Math.round(P.m * 0.6)], n = clamp(Math.round(big / 3.6), 5, 16);
        function drops(a, base, len, every) { // long rounded drops of different lengths
          var u = a / TAU * every, i = Math.floor(u), f = u - i - 0.5, l = len * (0.35 + 0.65 * hash2((i + every) % every, 3, 11)), w = 0.3, d = Math.abs(f) < w ? l * Math.sqrt(1 - f * f / (w * w)) : -len * 0.12 * Math.sin((Math.abs(f) - w) / (0.5 - w) * Math.PI / 2);
          return base - d;
        }
        function low(y) { return Math.min(hair ? Math.max(y, H * 0.76) : Math.max(y, 3), H - 11); }
        switch (k) {
          case 1: return [[function () { return low(H * 0.52); }, null]];
          case 2: return [[function (a) { return low(drops(a, H * 0.74, H * 0.2, n)); }, null]];
          case 3: return [[function (a) { return low(drops(a, H * 0.72, H * 0.5, Math.round(n * 0.8))); }, null]];
          case 4: return [[function (a) { return low(H * 0.62 - H * 0.09 * Math.abs(Math.cos(a * n / 2))); }, null]];
          case 5: return [[function (a) { return low(H * 0.55 + H * 0.05 * Math.sin(a * Math.round(n / 2) + 1)); }, null]];
          case 6: return hair ? [[function () { return H * 0.8; }, function () { return H * 0.9; }]] : [[function () { return H * 0.16; }, function () { return H * 0.27; }], [function () { return H * 0.72; }, function () { return H * 0.83; }]];
          case 7: return [[null, function (a) { return hair ? H * 0.2 : H * 0.32 + H * 0.02 * Math.sin(a * 5); }]];
          case 8: return [[function (a) { return low(H * 0.52 + H * 0.2 * Math.sin(a + 0.6)); }, null]];
        }
        return [];
      }
      function buildPot(p, draft) {
        var M = new Model(), P = potOf(p, draft), H = P.H, W = P.W, floor = Math.min(p.floor, H - 8), friend = Math.round(p.friend), own = FRIEND_OWN[friend], clay = tint(p.cClay, own[0]), glaze = tint(p.cGlaze, own[1]), kg = Math.round(p.glaze), i, j;
        var e = Math.min(W * 0.45, 1.6), step = draft ? 2 : 1, l = [P.ring(0, function (y, a) { return P.R(0, a) - 0.3; }), P.ring(0.4, function (y, a) { return P.R(0.4, a); })];
        for (j = 1; j <= P.m; j++) if (j * P.h > 1 && j * P.h < H - e - 0.1) l.push(P.ring(j * P.h, function (y, a, i) { return P.out[j][i]; }));
        for (i = 0; i <= 6; i++) { var th = i / 6 * Math.PI; l.push(P.ring(H - e + e * Math.sin(th), function (y, a) { var o = P.R(H - e, a), n = P.inner(H - e, a); return (o + n) / 2 + (o - n) / 2 * Math.cos(th); })); }
        for (j = P.m; j > 0; j -= step) if (j * P.h < H - e - 0.1 && j * P.h > floor + 0.3) l.push(P.ring(j * P.h, P.inner));
        l.push(P.ring(floor, P.inner));
        M.add('pot', 'pot', clay, outward(loft(l)));
        // Glaze: a skin 0.8 mm proud of the clay, with a tapered lower edge
        var G = 0.8, over = false;
        glazeEdges(kg, P, friend > 0).forEach(function (g, ix) {
          var lo = g[0], hi = g[1], n = draft ? 18 : 60, l = [], top = hi ? null : H - e;
          if (!hi) over = true;
          function up(u) { return function (a) { var y0 = lo ? lo(a) : 0, y1 = hi ? hi(a) : top; return lerp(y0, y1, u); }; }
          function flare(a) { var y = up(0)(a); return 1 + 2 * clamp((P.R(y + 3, a) - P.R(y, a)) / 3, 0, 1); } // where the wall leans out the edge is longer and gentler
          function rim(d, off) { return P.ring(function (a) { return up(0)(a) + d * (d > 0 ? flare(a) : 1); }, function (y, a) { return P.R(y, a) + off; }); }
          if (lo) l.push(rim(-0.5, -0.4), rim(0.1, G * 0.45), rim(0.9, G * 0.8), rim(1.4, G)); else l.push(P.ring(0, function (y, a) { return P.R(0, a) - 0.4; }), P.ring(1.2, function (y, a) { return P.R(1.2, a) + G; }));
          for (i = 1; i < n; i++) l.push(P.ring(function (a) { var y0 = up(0)(a) + (lo ? 1.4 * flare(a) : 1.2), y1 = up(1)(a) - (hi ? 0.8 : 0); return lerp(y0, y1, i / n); }, function (y, a) { return P.R(y, a) + G; }));
          if (hi) l.push(P.ring(function (a) { return hi(a) - 0.6; }, function (y, a) { return P.R(y, a) + G; }), P.ring(hi, function (y, a) { return P.R(y, a) - 0.4; }), P.ring(hi, function (y, a) { return P.R(y, a) - 1.1; }));
          else {
            for (i = 0; i <= 6; i++) { var th = i / 6 * Math.PI; l.push(P.ring(top + (e + G) * Math.sin(th), function (y, a) { var o = P.R(top, a) + G, n = P.inner(top, a) - 0.45; return (o + n) / 2 + (o - n) / 2 * Math.cos(th); })); }
            var dip = Math.min(H * 0.14, 9, (H - floor) * 0.5); // the same colour runs a little way down the inside
            for (i = 1; i <= 4; i++) l.push(P.ring(top - dip * i / 4, function (y, a) { return P.inner(y, a) - (i === 4 ? -0.4 : 0.45); }));
            for (i = 0; i < 2; i++) l.push(P.ring(top - dip * (i ? 0.5 : 0.9), function (y, a) { return (P.inner(y, a) + P.R(y, a)) / 2; }));
          }
          for (i = n; i >= 0; i -= draft ? 6 : 4) l.push(P.ring(function (a) { var y0 = up(0)(a) + (lo ? 0 : 0.6), y1 = hi ? hi(a) - 0.6 : top - (i > n - 1 ? 0.8 : 0) - Math.min(H * 0.14, 9) * 0.5; return Math.max(y0, Math.min(lerp(y0, y1, i / n), y1)); }, function (y, a) { return P.R(y, a) - 1.1; }));
          M.add('glaze' + ix, 'pot', glaze, tubeOf(l));
        });
        var skin = { M: M, bone: 'pot', R: P.R, H: H, W: W, top: H - e, draft: draft, clay: clay, rim: over ? glaze : clay, over: over, thick: kg ? 1.5 : 0.8, friend: friend, yc: H * 0.44, s: Math.min(P.R(H * 0.44, -TAU / 4) * 0.95, H * 0.34) * p.faceSize / 100, paint: Math.round(p.paint), size: p.paintSize, rows: p.paintRows, gap: p.paintGap, cPaint: p.cPaint, clear: p.handle ? 1 : 0 };
        befriend(skin); paintAround(skin);
        var cell = draft ? 0.7 : 0.35, ink = hex(C.charcoal), kf = friend;
        // Handles: a flat drawing in the plane through the middle, x from the axis outward. The wall counts as a support, then it is cut away.
        var kh = Math.round(p.handle);
        if (kh) {
          var th2 = clamp(H * 0.06, 3.4, 7) * p.handleFat / 100, reach = clamp(H * 0.27, 11, 30) * p.handleOut / 100, wide = clamp(H * 0.085, 5, 9) * p.handleFat / 100, hf, hs = kh === 2 ? 0.7 : kh === 3 ? 1.5 : 1;
          var RW = function (y) { return P.R(y, 0); }, y1 = H * (kh === 1 ? 0.86 : 0.93) - th2, y2 = kh === 2 ? H * 0.5 : kh === 3 ? H * 0.08 : H * 0.2, ym = (y1 + y2) / 2, xm = Math.max(RW(y1), RW(y2), RW(ym)) - 1;
          // The arm leaves the wall going up steeply and comes back to it the same way, so nothing hangs
          reach = Math.min(reach * hs, (y1 - y2) * 0.38); var k0 = 1.2, xo = xm + reach, rd = Math.min(4, reach * 0.3), D1 = fat2(poly2([[xm - 20, y2 - 20 * k0 + rd * 1.6], [xo - rd, y2 + (reach - rd) * k0 + rd * 1.6], [xo - rd, y1 - (reach - rd) * k0 - rd * 1.6], [xm - 20, y1 + 20 * k0 - rd * 1.6]]), rd);
          if (kh <= 3) hf = cut2(D1, fat2(D1, -th2));
          else {
            var x0 = Math.max(RW(H * 0.2), RW(H * 0.35)), tr = th2 * 0.8, line = curve([[RW(H * 0.1) - 4, H * 0.1 - 2], [x0 + reach * 0.55, H * 0.32], [x0 + reach * 0.85, H * 0.5], [x0 + reach * 0.6, H * 0.7], [x0 + reach * 0.72, H * 0.86]], 4);
            hf = function (x, y) { var d = 1e9; for (var i = 1; i < line.length; i++) d = Math.min(d, rod2(line[i - 1], line[i], tr, tr)(x, y)); return d; };
          }
          var XR = MAX_R + 80, hx = [[4, -1], [XR, H + 4]]; for (i = P.m, XR = 0; i >= 0; i--) XR = Math.max(XR, P.B[i]); hx[1][0] = XR + reach * 2 + 30;
          var hc = tint(p.cHandle, over && kh !== 4 ? own[1] : own[0]), H2 = cutout(function (x, y) { return Math.max(Math.min(hf(x, y), x - RW(y) + 1.7), -y); }, hx[0], hx[1], cell, { tol: 0.03, exact: true, prop: kh === 4 ? 1 : 0, trim: function (x, y) { return Math.max(RW(y) - 1.3 - x, 0.05 - y); }, min: 4 });
          var piece = shift(upright(prism(H2, -wide / 2, wide / 2, 0.9), 0), [0, 0, 0]);
          M.add('handle', 'pot', hc, kh === 2 ? [piece, shift(piece, [0, 0, 0], 0, 180)] : piece);
        }
        var kt = Math.round(p.feet), r0 = P.B[0];
        if (kt === 1) M.add('foot', 'pot', tint(p.cHandle, own[1]), tubeOf([[r0 + 2.4, 0], [r0 + 3.4, 1], [r0 + 3.4, 2.6], [Math.max(P.B[Math.min(P.m, 5)], r0) + 0.6, 5], [r0 - W, 5], [r0 - W, 0]].map(function (q) { return atY(circle(q[0], 96), q[1]); })));
        if (kt === 2) { var f1 = clamp(r0 * 0.3, 6, 12); M.add('paws', 'pot', kf === 4 ? ink : clay, [-1, 1].map(function (d) { return shift(sculpt(function (x, y, z) { return Math.max(Math.hypot(x / f1, y / (f1 * 0.72), z / (f1 * 1.25)) - 1, 0) * f1 * 0.7 + Math.min(Math.hypot(x / f1, y / (f1 * 0.72), z / (f1 * 1.25)) - 1, 0) * f1 * 0.7; }, [-f1 - 1, 0, -f1 * 1.3 - 1], [f1 + 1, f1, f1 * 1.3 + 1], draft ? 1.6 : 0.8, { prop: 0 }), [d * r0 * 0.5, 0, r0 * 0.86]); })); }
        var ml = 0; for (j = 0; j < P.m; j++) if (j * P.h > floor) ml += Math.PI * Math.pow(P.inner(j * P.h, 0), 2) * P.h / 1000;
        M.L.pot = { H: H, ml: ml, wide: 2 * Math.max.apply(null, P.B), trimmed: P.trimmed, r0: r0, mouth: P.inner(H - e, 0) };
        return M;
      }
//#page
      // -----------------------------------------------------------------------
      // The page: hands on the clay
      // -----------------------------------------------------------------------
      (function () { // a wheel head with a splash pan in place of the table
        var was = Stage.start;
        Stage.start = function (e) {
          was(e);
          var T = e.THREE, table = e.scene.children[e.scene.children.length - 1];
          table.children.slice().forEach(function (m) { table.remove(m); m.geometry.dispose(); m.material.dispose(); });
          function add(g, c, y, o) { var m = new T.Mesh(g, new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.8 }, o))); m.position.y = y; table.add(m); return m; }
          add(new T.CylinderGeometry(72, 66, 8, 96, 1, true), '#8fc3c0', -4, { side: T.DoubleSide }); add(new T.CylinderGeometry(66, 66, 1, 96), '#6fa9a7', -7.6);
          var r = add(new T.TorusGeometry(72, 1.8, 14, 120), '#a9d6d2', 0); r.rotation.x = Math.PI / 2;
          var head = new T.Group(); table.add(head); wheel.head = head;
          function on(g, c, y, o) { var m = add(g, c, y, o); head.add(m); return m; }
          on(new T.CylinderGeometry(58, 58, 2.6, 96), '#e9dfd2', -1.35); r = on(new T.TorusGeometry(57.6, 1.2, 12, 120), '#c9b7a2', -1); r.rotation.x = Math.PI / 2;
          [22, 32, 42, 52].forEach(function (q) { var m = on(new T.TorusGeometry(q, 0.24, 8, 100), '#cdbba6', 0); m.rotation.x = Math.PI / 2; });
          for (var i = 0; i < 12; i++) { var m = on(new T.SphereGeometry(i % 3 ? 1.1 : 1.9, 14, 10), i % 3 ? '#c9b7a2' : '#e58f8b', 0.1), a = i / 12 * TAU; m.position.x = 54 * Math.cos(a); m.position.z = 54 * Math.sin(a); m.scale.y = 0.4; }
          setupHands(e);
        };
      })();
      var wheel = { angle: 0, speed: 0, head: null }, hands = null, holdRough = null, api0 = null, history = [], tool = 'shape', toolBtns = {};
      var TOOLS = [
        { id: 'shape', key: 's', name: 'Shape', hint: 'Press the pot and drag outward or inward: the wall follows your finger', icon: '<path d="M7 20c0-6 3-9 6-9s5 3 5 9v6"/><path d="M18 24h6c3 0 4-3 2-5"/>' },
        { id: 'pinch', key: 'p', name: 'Pinch', hint: 'Hold on the pot to squeeze it narrower', icon: '<path d="M4 8l8 8M28 8l-8 8M4 26l8-8M28 26l-8-8"/>' },
        { id: 'swell', key: 'w', name: 'Swell', hint: 'Hold on the pot to push it wider', icon: '<path d="M12 16H4M20 16h8M16 12V4M16 20v8"/><circle cx="16" cy="16" r="3"/>' },
        { id: 'smooth', key: 'm', name: 'Smooth', hint: 'Rub to even out bumps', icon: '<rect x="5" y="10" width="22" height="12" rx="6"/><path d="M10 15h.01M16 15h.01M22 15h.01"/>' },
        { id: 'lift', key: 'u', name: 'Pull up', hint: 'Drag up to pull the clay taller, down to squash it', icon: '<path d="M16 27V6M8 14l8-8 8 8"/>' }
      ];
      function button(cls, name, title, inside, on) { var b = document.createElement('button'); b.type = 'button'; b.className = cls; b.title = title; b.setAttribute('aria-label', name); b.innerHTML = inside; b.addEventListener('click', on); return b; }
      function pack0(prof) { return Math.round(api0.params.lump) + '|' + prof.map(function (r) { return Math.round(r * 10) / 10; }).join(','); }
      function remember() { history.push({ clay: api0.params.clay || '', tall: api0.params.tall, lump: api0.params.lump }); if (history.length > 40) history.shift(); }
      function undo() { var h = history.pop(); if (!h) { api0.toast('Nothing to undo'); return; } api0.setParams(h); }
      function pickTool(t) { tool = t.id; TOOLS.forEach(function (q) { toolBtns[q.id].setAttribute('aria-pressed', String(q.id === tool)); }); api0.toast(t.name + ': ' + t.hint); }
      function mold(prof, x, y, dt) { // x: distance from the axis, y: height, in mm
        var p = api0.params, H = tallOf(p), ws = p.wide / 100, ic = y / H * NS, sig = Math.max(1.4, p.brush / H * NS * 0.6), press = p.press / 100, was = prof.slice(), target = clamp(x / ws, MIN_R, MAX_R);
        if (y < -p.brush * 0.3 || y > H + p.brush * 0.5) return;
        for (var i = 0; i <= NS; i++) {
          var w = Math.exp(-Math.pow((i - ic) / sig, 2)) * press; if (w < 0.004) continue;
          if (tool === 'shape') prof[i] += (target - prof[i]) * Math.min(1, w * 0.5 * dt); else if (tool === 'pinch') prof[i] -= 0.5 * w * dt; else if (tool === 'swell') prof[i] += 0.5 * w * dt;
          else if (tool === 'smooth') prof[i] += ((was[Math.max(0, i - 1)] + was[Math.min(NS, i + 1)] + was[Math.max(0, i - 3)] + was[Math.min(NS, i + 3)]) / 4 - prof[i]) * Math.min(1, w * 0.9 * dt);
          prof[i] = clamp(prof[i], MIN_R / ws, MAX_R / ws);
        }
      }
      function setupHands(env) {
        var T = env.THREE, cvs = env.renderer.domElement, ray = new T.Raycaster(), ndc = new T.Vector2(), viewport = document.querySelector('.mm-viewport'), drag = null, last = performance.now(), said = '';
        var bar = document.createElement('div'), stat = document.createElement('div'), finger = document.createElement('div');
        bar.className = 'pw-tools'; bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', 'Clay tools'); stat.className = 'mm-overlay pw-stat'; finger.className = 'pw-finger';
        function icon(i, n) { return '<svg viewBox="0 0 32 32" aria-hidden="true">' + i + '</svg><span>' + n + '</span>'; }
        TOOLS.forEach(function (t) { var b = toolBtns[t.id] = button('pw-tool', t.name, t.name + ' (' + t.key.toUpperCase() + '): ' + t.hint, icon(t.icon, t.name), function () { pickTool(t); }); b.setAttribute('aria-pressed', String(t.id === tool)); bar.appendChild(b); });
        bar.appendChild(button('pw-tool', 'Undo', 'Undo the last touch (Ctrl+Z)', icon('<path d="M9 12h11a6 6 0 010 12h-6"/><path d="M13 7l-5 5 5 5"/>', 'Undo'), undo));
        viewport.appendChild(bar); viewport.appendChild(stat); env.container.appendChild(finger);
        function open() { return !!api0 && ['mm-tab-color', 'mm-tab-print', 'mm-tab-sculpt'].every(function (n) { var b = document.getElementById(n); return !b || b.getAttribute('aria-selected') !== 'true'; }); }
        function perMM() { return env.container.clientHeight / (2 * env.camera.position.distanceTo(env.controls.target) * Math.tan(env.camera.fov * Math.PI / 360)); }
        function where(e) { // the touched spot: distance from the axis, seen from the camera, and the height
          var r = cvs.getBoundingClientRect(), off = hands ? hands.off : [0, 0, 0], c = env.camera.position, cx = c.x - off[0], cz = c.z - off[2], l = Math.hypot(cx, cz) || 1, P;
          ndc.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(ndc, env.camera);
          var hit = env.modelGroup.visible && ray.intersectObjects(env.modelGroup.children, false)[0];
          if (hit) P = hit.point; else { var o = ray.ray.origin, d = ray.ray.direction, nx = cx / l, nz = cz / l, den = d.x * nx + d.z * nz; if (Math.abs(den) < 1e-6) return null; P = o.clone().addScaledVector(d, -((o.x - off[0]) * nx + (o.z - off[2]) * nz) / den); }
          return { x: (P.x - off[0]) * cz / l - (P.z - off[2]) * cx / l, y: P.y - off[1], hit: !!hit, px: e.clientX - r.left, py: e.clientY - r.top };
        }
        function show(s) { if (!s) { finger.style.display = 'none'; return; } var d = api0.params.brush * perMM(); finger.style.cssText = 'display:block;width:' + d + 'px;height:' + d + 'px;transform:translate(' + (s.px - d / 2) + 'px,' + (s.py - d / 2) + 'px)'; finger.classList.toggle('on', !!drag); }
        function release() {
          if (!drag) return;
          if (drag.moved) { if (holdRough) holdRough(false); } else history.pop();
          drag = null; env.controls.enabled = true; finger.style.display = 'none';
        }
        env.container.addEventListener('pointerdown', function (e) {
          if (drag) { release(); return; } // a second finger zooms and turns the view
          if (!open() || (e.pointerType === 'mouse' && e.button !== 0)) return;
          var s = where(e); if (!s || !s.hit) return;
          env.controls.enabled = false; remember();
          var p = api0.params, side = s.x < -2 ? -1 : 1, wall = potOf(p, true).R(s.y, 0); // the finger holds the wall: away from the middle is wider, towards it narrower
          drag = { id: e.pointerId, side: side, add: wall - side * s.x, x: s.x, y: s.y, lx: s.x, ly: s.y, sx: e.clientX, sy: e.clientY, cy: e.clientY, prof: clayOf(api0.params), tall: api0.params.tall, t: performance.now(), moved: false };
          show(s); e.preventDefault();
        }, true);
        window.addEventListener('pointermove', function (e) {
          if (drag) { if (e.pointerId !== drag.id) return; var s = where(e); if (s) { drag.x = s.x; drag.y = s.y; show(s); } drag.cy = e.clientY; if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 5) drag.go = true; }
          else if (e.pointerType === 'mouse' && e.target === cvs && open() && !(e.buttons & 7)) { var h = where(e); show(h && h.hit ? h : null); }
        });
        ['pointerup', 'pointercancel'].forEach(function (n) { window.addEventListener(n, function (e) { if (drag && e.pointerId === drag.id) release(); }); });
        cvs.addEventListener('pointerleave', function () { if (!drag) finger.style.display = 'none'; });
        document.addEventListener('keydown', function (e) {
          var tg = e.target && e.target.tagName, k = e.key.toLowerCase(); if (!open() || /INPUT|TEXTAREA|SELECT/.test(tg) || e.altKey || e.metaKey) return;
          if (e.ctrlKey) { if (k === 'z') { e.preventDefault(); undo(); } return; }
          var t = TOOLS.filter(function (q) { return q.key === k; })[0]; if (t) { e.preventDefault(); pickTool(t); }
          if (k === '[' || k === ']') api0.setParams({ brush: clamp(api0.params.brush + (k === ']' ? 2 : -2), 4, 40) });
        });
        env.container.style.touchAction = cvs.style.touchAction = 'none';
        hands = { off: [0, 0, 0], frame: function (L) {
          var now = performance.now(), dt = Math.min(2.5, (now - last) / 16.7), on = open(); last = now;
          bar.style.display = on ? '' : 'none'; stat.style.display = on ? '' : 'none';
          if (!on) finger.style.display = 'none';
          if (drag && !drag.moved && (drag.go || (tool !== 'shape' && tool !== 'lift' && now - drag.t > 260))) { drag.moved = true; if (holdRough) holdRough(true); }
          if (drag && drag.moved) {
            if (tool === 'lift') { var v = Math.round(clamp(drag.tall + (drag.sy - drag.cy) / perMM() / CLAY[Math.round(api0.params.lump)][0] * 100, 40, 200)); if (v !== api0.params.tall) api0.setParams({ tall: v }); }
            else {
              var dx = drag.x - drag.lx, dy = drag.y - drag.ly, n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / Math.max(2, api0.params.brush / 3)));
              for (var k = 1; k <= n; k++) mold(drag.prof, Math.max(0, drag.side * (drag.lx + dx * k / n) + drag.add), drag.ly + dy * k / n, dt / n);
              drag.lx = drag.x; drag.ly = drag.y;
              var c = pack0(drag.prof); if (c !== api0.params.clay) api0.setParams({ clay: c });
            }
          }
          if (L) { var s = Math.round(L.H) + ' mm tall, ' + Math.round(L.wide) + ' mm wide, holds about ' + Math.round(L.ml) + ' ml' + (L.trimmed > 3 ? '. Very flat parts are kept steep enough to print' : ''); if (s !== said) stat.textContent = said = s; }
          return !!drag;
        } };
      }
      function turnWheel(B, t, dt, rig, M) { // the wheel turns while the clay is touched, then coasts until the front faces you again
        hands.off = rig.off;
        var touched = hands.frame(rig.L.pot), top = 7, busy = true;
        if (touched) wheel.speed = Math.min(top, wheel.speed + dt * 14);
        else if (wheel.speed > 0) { var left = (TAU - wheel.angle % TAU) % TAU; if (wheel.speed > 2.2) wheel.speed -= dt * 6; else { wheel.speed = Math.min(2.2, 0.25 + left * 1.6); if (left < 0.02 || left > TAU - 0.02) { wheel.speed = 0; wheel.angle = 0; } } } else busy = false;
        wheel.angle = (wheel.angle + wheel.speed * dt) % TAU;
        if (wheel.head) wheel.head.rotation.y = wheel.angle;
        if (B.pot && wheel.angle) { M.a.makeRotationY(wheel.angle); M.b.makeTranslation(-rig.off[0], 0, -rig.off[2]); M.a.multiply(M.b); M.b.makeTranslation(rig.off[0], 0, rig.off[2]); M.b.multiply(M.a); B.pot.premultiply(M.b); }
        return busy || touched;
      }
      var BASE = { lump: 1, clay: '', tall: 100, wide: 100, wall: 3.2, floor: 4, skin: 0, marks: 12, deep: 1.4, twist: 90, rim: 0, glaze: 2, friend: 0, faceSize: 100, paint: 0, paintSize: 8, paintRows: 1, paintGap: 135, handle: 0, handleOut: 100, handleFat: 100, feet: 0, cClay: -1, cGlaze: -1, cPaint: -1, cHandle: -1 };
      function look(label, lump, v) { return { label: label, values: Object.assign({}, BASE, { lump: LUMPS.indexOf(lump) }, v) }; }
      function marked(p) { return p.skin > 0 && p.skin !== 7 && p.skin !== 9; }
      function painted(p) { return p.paint > 0; }
      function handled(p) { return p.handle > 0; }
      window.MM_GENERATOR = noteBox(tabletopPage({
        build: buildPot, code: 'MM-015', category: 'POTTERY // WHEEL', title: 'Pottery Wheel', fileName: 'Pottery_Wheel', minFrame: 120, tilt: 14, view: [16, 16], table: 1.75, jump: 0.35, openGroups: ['Pot', 'Hands'], hint: 'Press the pot and drag to shape it', confetti: ['drop', 'heart', 'spark'], defaultColor: '#d0694a',
        partNames: { pot: 'Clay', glaze0: 'Glaze', glaze1: 'Second glaze band', paint: 'Painting', paint2: 'Painted details', handle: 'Handle', foot: 'Foot ring', paws: 'Paws', eyes: 'Eyes', mouth: 'Mouth', cheeks: 'Cheeks', shine: 'Eye shine', ear0: 'Left ear', ear1: 'Right ear', earin0: 'Inside of the left ear', earin1: 'Inside of the right ear', tuft: 'Feathers' }, extra: { sculpt: false },
        parameters: [
          choice('Pot', 'lump', 'Start from', LUMPS, 1), choice('Pot', 'friend', 'Make it a friend', FRIENDS), choice('Pot', 'glaze', 'Glaze', GLAZES, 2), choice('Pot', 'paint', 'Painting', PAINTS), choice('Pot', 'handle', 'Handle', HANDLES), choice('Pot', 'skin', 'Surface', SKINS), choice('Pot', 'rim', 'Rim', RIMS, 0, { showIf: function (p) { return !p.friend; } }), choice('Pot', 'feet', 'Feet', FEET),
          slider('Pot', 'tall', 'Height', ' %', 40, 200, 1, 100), slider('Pot', 'wide', 'Width', ' %', 60, 140, 1, 100), slider('Pot', 'wall', 'Wall thickness', ' mm', 2.4, 6, 0.2, 3.2), slider('Pot', 'floor', 'Floor thickness', ' mm', 2, 10, 0.5, 4),
          slider('Hands', 'brush', 'Finger size', ' mm', 4, 40, 1, 16), slider('Hands', 'press', 'Pressure', ' %', 20, 100, 5, 60),
          slider('Surface', 'marks', 'How many marks', '', 3, 30, 1, 12, { showIf: marked }), slider('Surface', 'deep', 'How deep', ' mm', 0.3, 3, 0.1, 1.4, { showIf: function (p) { return p.skin > 0 && p.skin !== 5 && p.skin !== 6; } }), slider('Surface', 'twist', 'Twist', '°', -180, 180, 5, 90, { showIf: function (p) { return p.skin === 4 || p.skin === 6; } }),
          slider('Painting', 'paintSize', 'Picture size', ' mm', 4, 20, 0.5, 8, { showIf: painted }), slider('Painting', 'paintRows', 'Rows', '', 1, 4, 1, 1, { showIf: painted }), slider('Painting', 'paintGap', 'Spacing', ' %', 110, 300, 5, 135, { showIf: painted }), slider('Face', 'faceSize', 'Face size', ' %', 60, 130, 5, 100, { showIf: function (p) { return p.friend > 0; } }),
          slider('Handle', 'handleOut', 'Reach', ' %', 70, 140, 5, 100, { showIf: handled }), slider('Handle', 'handleFat', 'Handle thickness', ' %', 70, 150, 5, 100, { showIf: handled })
        ],
        looks: [
          look('Drippy vase', 'Vase', { cGlaze: C.teal }), look('Kitty mug', 'Mug', { friend: 1, glaze: 0, handle: 4 }), look('Strawberry bowl', 'Bowl', { cClay: C.porcelain, glaze: 0, paint: 10, paintSize: 9, rim: 1 }), look('Frog planter', 'Planter', { friend: 5, glaze: 0, feet: 2 }),
          look('Honey jug', 'Jug', { glaze: 3, cClay: C.linen, cGlaze: C.honey, handle: 1, rim: 3 }), look('Bunny pot', 'Round pot', { friend: 2, glaze: 0, feet: 2 }), look('Heart mug', 'Mug', { glaze: 0, cClay: C.snow, paint: 1, paintSize: 7, paintRows: 2, handle: 3, cHandle: C.poppy }), look('Starry bottle', 'Bottle', { glaze: 0, cClay: C.navy, paint: 2, paintSize: 6, paintRows: 3 }),
          look('Panda pot', 'Round pot', { friend: 4, glaze: 0, feet: 2 }), look('Swirl vase', 'Vase', { skin: 4, marks: 10, deep: 1.8, glaze: 8, cClay: C.blush, cGlaze: C.plum }), look('Dino planter', 'Planter', { friend: 8, glaze: 0, handle: 4 }), look('Toadstool tumbler', 'Tumbler', { glaze: 4, cClay: C.linen, cGlaze: C.sage, paint: 6, paintSize: 10 }),
          look('Thrown bowl', 'Bowl', { skin: 2, marks: 8, deep: 0.8, glaze: 5, cGlaze: C.cobalt, cClay: C.linen, feet: 1 }), look('Piggy pot', 'Round pot', { friend: 6, glaze: 0, handle: 0, feet: 2 }), look('Bear cup', 'Tumbler', { friend: 3, glaze: 0, handle: 1 }), look('Faceted gem', 'Gourd', { skin: 6, marks: 7, twist: 60, glaze: 1, cClay: C.sky, cGlaze: C.cobalt }),
          look('Little fish dish', 'Dish', { glaze: 0, cClay: C.snow, paint: 7, paintSize: 8, rim: 2 }), look('Chick egg cup', 'Bud vase', { friend: 7, glaze: 0, tall: 70, wide: 110 }), look('Sleepy cloud', 'Round pot', { friend: 9, glaze: 4, feet: 0 }), look('Butterfly amphora', 'Gourd', { glaze: 6, cClay: C.linen, cGlaze: C.fern, paint: 9, paintSize: 9, handle: 2 })
        ],
        cats: [
          { key: 'lump', label: 'Start from', items: LUMPS, with: { glaze: 0, friend: 0, paint: 0, handle: 0, skin: 0, feet: 0 } }, { key: 'friend', label: 'Make it a friend', items: FRIENDS, view: [0, 14], with: { lump: 8, glaze: 0, paint: 0, handle: 0, skin: 0 } }, { key: 'glaze', label: 'Glaze', items: GLAZES, with: { friend: 0, paint: 0, skin: 0 } }, { key: 'paint', label: 'Painting', items: PAINTS, view: [0, 12], with: { friend: 0, glaze: 0, lump: 0, paintSize: 15, cClay: C.linen, handle: 0, skin: 0 } },
          { key: 'handle', label: 'Handle', items: HANDLES, view: [6, 12], with: { friend: 0, paint: 0, lump: 3 } }, { key: 'skin', label: 'Surface', items: SKINS, with: { friend: 0, glaze: 0, paint: 0, handle: 0, lump: 8, deep: 2 } }, { key: 'rim', label: 'Rim', items: RIMS, show: function (p) { return !p.friend; }, view: [-30, 34], with: { lump: 3, handle: 0, paint: 0 } }, { key: 'feet', label: 'Feet', items: FEET, view: [10, 14], with: { lump: 8, glaze: 0 } }
        ],
        paints: [['Clay', 'cClay'], ['Glaze', 'cGlaze'], ['Painting', 'cPaint'], ['Handle and foot', 'cHandle']], own: function (p, k) { var o = FRIEND_OWN[Math.round(p.friend)]; return { cClay: o[0], cGlaze: o[1], cPaint: C.poppy, cHandle: o[0] }[k]; },
        react: { lump: ['drop', null, ['drop']], friend: ['wobble', null, ['heart', 'star']], glaze: ['swell', null, ['drop']], paint: ['spin', null, ['spark']], handle: ['wobble'], clay: ['swell'], tall: ['swell'], skin: ['spin'], feet: ['hop'] },
        tap: function () { Stage.burst(['drop', 'heart'], 'pot', 6); Stage.play('wobble', ['pot']); Stage.knock([392]); return true; }, tick: turnWheel, hold: function (f) { holdRough = f; },
        surprise: function () { var f = Math.random() < 0.5 ? 1 + Math.floor(Math.random() * 9) : 0; return { clay: '', friend: f, paint: f || Math.random() < 0.5 ? 0 : 1 + Math.floor(Math.random() * 11), glaze: Math.random() < 0.4 ? 0 : 1 + Math.floor(Math.random() * 8), skin: Math.random() < 0.6 ? 0 : 1 + Math.floor(Math.random() * 9), wide: 90 + Math.floor(Math.random() * 25), tall: 85 + Math.floor(Math.random() * 40) }; }
      }), 'Press the pot in the picture and drag to shape it. Drag beside it to look around.');
      (function () { // the way back to an untouched lump, and the page's handle for the hands
        var tab = window.MM_GENERATOR.tabs[0], was = tab.mount, cfg = window.MM_GENERATOR, later = cfg.buildLater, build = cfg.build;
        cfg.buildLater = function (p, api, done) { api0 = api; return later(p, api, done); };
        cfg.build = function (p, api) { api0 = api || api0; return build(p, api); };
        tab.mount = function (container, api) {
          api0 = api; was(container, api);
          var row = document.createElement('div'); row.className = 'mm-dress-actions';
          row.appendChild(button('mm-btn', 'Smooth all over', 'Even out every bump', 'Smooth all over', function () { remember(); var q = clayOf(api.params); for (var n = 0; n < 4; n++) q = q.map(function (r, i) { return i && i < NS ? (q[i - 1] + 2 * r + q[i + 1]) / 4 : r; }); api.setParams({ clay: pack0(q) }); }));
          row.appendChild(button('mm-btn', 'Start over', 'Back to the untouched lump', 'Start over', function () { remember(); api.setParams({ clay: '', tall: 100, wide: 100 }); }));
          container.insertBefore(row, container.children[2] || null);
        };
      })();
