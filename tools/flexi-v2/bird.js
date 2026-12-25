      // =======================================================================
      // Articulated birds (source: tools/flexi-v2/bird.js), shared by the crow, seagull, chicken, falcon and pigeon pages.
      // One body for all of them, printed standing in one piece: the head turns on a ball in the neck, the body is cut into chest, middle and
      // rump, the wings hang on a loop at the shoulder and the legs swing on axles at the hip. A species (SPECIES, in its own file) gives the
      // proportions, the bill, the feathers and the colours. All of it is picked by the `kind` setting plus the sliders.
      // All sizes are mm at 100%, feet on y = 0, facing +z.
      // =======================================================================
      var BIRD_BASE = {
        neck: { y: 54, z: 2.5, r: 11.4 },                        // the ring where the head turns on the body
        trunk: [[54, 2.5, 11.4], [42, 4, 15], [35, -2, 14.6], [31, -19, 10.6], [27, -31, 6.6]], wide: 1, // the body from the neck to the tail root: [y, z, radius], and its width
        head: { y: 76.5, z: 5, r: [11.6, 11.6, 12.4] }, cheek: 1,  // middle and radii of the skull, how full the cheeks are
        hip: 27, x0: 7.6,                                        // height of the hip axles, half width of the body between the thighs
        pants: { r: 4.1, low: 15, hem: 1 },                      // the feathered thigh: how thick, how far down, a jagged hem
        rows: { n: 4, high: 6, count: 17, deep: 1.5, sharp: 0.4, back: 0 }, // breast feathers: rows, their height, feathers round the body, how proud, pointed (1) or round (0), rows on the back too
        ruff: { n: 1, high: 6, count: 15, deep: 1.3 },            // feathers on the neck, above the joint
        eye: { x: 9.2, y: 1.6, size: 0.72, ring: 0 }, brow: 0,     // from the middle of the head, ring: radius of a coloured ring
        beak: { len: 13, w: 4, up: 4.4, down: 3.6, arch: 1.9, drop: 2.4, hook: 0, y: -2.4, smile: 1, gape: 0, tip: 0, tipPaint: 'eyeRing', cere: 0, pad: 0 },
        tail: { way: 'down', n: 5, len: 34, w: 3.2, th: 1.4, spread: 0.3, tip: 0, cover: 3 },
        wing: { lean: 0, tip: 0.1, len: 44, wide: 20, turn: 33, y: 11, pad: 1, small: 2, rows: [[6, 0.66, 1, 2.9], [5, 0.44, 0.68, 2.8], [5, 0.3, 0.42, 2.7]] }, // turn: degrees below level, y: mm below the neck ring; rows: [feathers, shortest, longest (parts of len), half width]
        foot: { toes: 3, len: 12.4, r: 1.9, claw: 1.6, web: 0, back: 1, shank: 2.2 },
        marks: [], wattle: 0, belly: 0, pantsPaint: 'fur',
        colors: { fur: '#2d2a3a', wing: '#2d2a3a', belly: '#2d2a3a', accent: '#c3cad6', tip: '#2d2a3a', beakColor: '#2d2a3a', feetColor: '#2d2a3a', comb: '#ec3b4f', eyeRing: '#f4bd2c', tail: '#2d2a3a' }
      };
      var PAINTS = ['fur', 'wing', 'belly', 'accent', 'tip', 'beakColor', 'feetColor', 'comb', 'eyeRing', 'tail'];
      function merged(a, b) { // b over a, one level down for the small tables
        var o = {};
        Object.keys(a).forEach(function (k) { o[k] = a[k]; });
        Object.keys(b || {}).forEach(function (k) { o[k] = (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object' && !Array.isArray(a[k])) ? merged(a[k], b[k]) : b[k]; });
        return o;
      }
      // The species for the current settings: the base, the species' own numbers, then the chosen kind on top.
      function kindOf(p) {
        var k = SPECIES.kinds[Math.max(0, Math.min(SPECIES.kinds.length - 1, Math.round(p.kind || 0)))];
        return merged(merged(BIRD_BASE, SPECIES.base), k);
      }
      function paintOf(K, p, key) { var v = p[key]; return v >= 0 ? COLORS[Math.round(v)][1] : K.colors[key]; }

      // ---- feathers ----
      function frac(t) { return t - Math.floor(t); }
      function lobe(t, sharp) { t = Math.abs(frac(t) - 0.5) * 2; t = 1 - t; return lerp(Math.sqrt(Math.max(1 - t * t, 0)), 1 - Math.pow(t, 1.15), sharp); } // 1 at the tip of a feather, 0 where two meet
      // Rows of overlapping feathers. u: along the row, in feathers. v: mm up from the bottom of row 0, which lies on top. Row r hangs down to hem(r).
      function hemOf(F, r, u) { return -r * F.high - F.high * 0.62 * lobe(u + (r % 2 ? 0.5 : 0), F.sharp || 0); }
      function plumage(F, u, v) { // 0..1: how far the feathers stand out here, thick at the hem and thin where the row above covers them
        var best = 0, r0 = Math.max(0, Math.floor(-v / F.high) - 1);
        for (var r = r0; r <= r0 + 2 && r < F.n; r++) {
          var h = v - hemOf(F, r, u);
          if (h > 0) best = Math.max(best, Math.min(h / 1.1, 1) * clamp(1 - h / (F.high * 1.75), 0, 1) * (F.even ? 1 : 1 - 0.7 * r / F.n));
        }
        return best;
      }

      // A wing seen from the side, as a height map: u mm from the shoulder towards the tip, v mm across (towards the back edge). items: feathers
      // [u0, v0, u1, v1, half width at each end, base height, how domed]. Returns look(u, v): [height, distance to the outline].
      function heightMap(items, top) {
        var U0 = -16, V0 = -20, CS = 0.32, W = 272, H = 126, T = new Float32Array(W * H * 2), i, j, k;
        for (j = 0; j < H; j++) for (i = 0; i < W; i++) {
          var u = U0 + i * CS, v = V0 + j * CS, h = 0, d = 99;
          for (k = 0; k < items.length; k++) {
            var q = items[k], du = q[2] - q[0], dv = q[3] - q[1], t = clamp(((u - q[0]) * du + (v - q[1]) * dv) / (du * du + dv * dv), 0, 1), r = lerp(q[4], q[5], t), x = u - q[0] - t * du, y = v - q[1] - t * dv, e = Math.hypot(x, y);
            d = Math.min(d, e - r);
            if (e < r && (q[8] !== 2 || (e > r - 1.15 && t > 0.985))) { var side = (x * dv - y * du) / Math.hypot(du, dv), n = e / r; h = Math.max(h, q[6] + q[7] * Math.sqrt(1 - n * n) + (q[8] === 1 ? 0.25 * side / r - 0.8 * (1 - t) - 0.4 * Math.exp(-side * side / 0.2) * clamp((r - e) / 0.8, 0, 1) : 0)); }
          }
          if (top) h = top(u, v, h);
          if (d < 0 && d > -5.4) h = Math.min(h, 0.7 + Math.sqrt(29.2 - (5.4 + d) * (5.4 + d))); // round towards the outline
          T[(i + j * W) * 2] = h; T[(i + j * W) * 2 + 1] = d;
        }
        var out = [0, 0];
        return function (u, v) {
          var a = clamp((u - U0) / CS, 0, W - 1.001), b = clamp((v - V0) / CS, 0, H - 1.001), i = a | 0, j = b | 0, f = a - i, g = b - j, o = (i + j * W) * 2, w = W * 2;
          for (var q = 0; q < 2; q++) out[q] = (T[o + q] * (1 - f) + T[o + 2 + q] * f) * (1 - g) + (T[o + w + q] * (1 - f) + T[o + w + 2 + q] * f) * g;
          return out;
        };
      }
      // The feathers of a wing, seen from the side as a long drop: rows of feathers that start at the shoulder and end along a slanting line, short
      // at the front edge and longest at the back edge, each row half covering the one below, under a rounded shoulder.
      function wingFeathers(WG, wk) {
        var out = { all: [], rows: [] }, len = WG.len * wk, wd = WG.wide * wk, step = 1.5;
        WG.rows.forEach(function (q, r) {
          var l = [], n = q[0], base = 0.7 + r * step;
          for (var i = 0; i < n; i++) {
            var f = n > 1 ? i / (n - 1) : 1, w = q[3] * wk, reach = len * lerp(q[1], q[2], Math.pow(f, 0.85)), back = lerp(0.46, WG.tip, reach / len) * wd - w * 0.7;
            l.push([3 * wk, lerp(-0.28, 0.3, f) * wd, reach - w, lerp(-0.5 * wd + w * 0.8, back, f), w * 0.95, w, base + 0.07 * i, 0.6, 1]);
          }
          out.rows.push(l); out.all = out.all.concat(l);
        });
        var b = 0.7 + WG.rows.length * step, pr = wd * 0.47, k, f2;
        out.pad = [[0.5 * wk, 0, len * 0.08 * WG.pad, 0, pr, pr * 0.92, b - 0.4, 1.9, 0]];
        if (!WG.small) for (k = 0; k < 4; k++) { f2 = k / 3; out.pad.push([2, lerp(-0.2, 0.24, f2) * wd, len * lerp(0.3, 0.42, Math.sin(f2 * 2.4)), lerp(-0.36, 0.38, f2) * wd, pr * 0.42, pr * 0.32, b - 0.9 + 0.12 * k, 1.2, 0]); } // a plain wing: the shoulder ends in big round lobes
        out.all = out.all.concat(out.pad);
        out.top = !WG.small ? null : function (u, v, h) { // small feathers over the shoulder, in rows across it
          var F = { n: WG.small + 1, high: 4.2 * wk, sharp: 0.1, even: true }, e = plumage(F, v / (4.4 * wk) + 0.25, len * 0.08 * WG.pad + pr * 0.92 - (WG.small * 4.2 + 2) * wk - u - 0.022 * v * v);
          return h > b - 0.3 ? h + 1.2 * e - 0.5 : h;
        };
        out.high = b;
        return out;
      }

      // The bill, drawn on its own: z out of the face, y up, x across. A wedge with a curved ridge, a hooked tip and the line of the mouth.
      function bill(B, open) {
        var L = B.len;
        function ends(z) { var t = clamp(z / L, 0, 1), s = Math.pow(t, B.arch); return [B.up * (1 - s) - B.drop * t * t, -B.down * (1 - Math.pow(t, 1.25)) - B.drop * t * t, (B.w - 0.8) * Math.pow(1 - Math.pow(t, 1.5), 0.85) + 0.8]; }
        function mouthLine(z) { var t = z / L; return t < 0 ? -B.down * 0.3 + B.smile * t * t * 9 : lerp(-B.down * 0.3, -B.drop + 0.05, Math.pow(Math.min(t, 1), 1.5)) + B.smile * 0.45 * Math.pow(1 - Math.min(t, 1), 3); }
        function wedge(x, y, z) {
          var e = ends(z), hh = (e[0] - e[1]) / 2 + 0.6, q = Math.hypot(x / e[2], (y - (e[0] + e[1]) / 2) / hh), d = (q - 1) * Math.min(e[2], hh) * 0.9;
          return smax(d, z - L, 1.2);
        }
        var tipHook = B.hook ? cap([0, -B.drop + 0.6, L - 1.6], [0, -B.drop - B.hook, L - 0.3], 1.7, 0.6) : null;
        function upper(x, y, z) { var d = tipHook ? smin(wedge(x, y, z), tipHook(x, y, z), 1) : wedge(x, y, z), w = y - mouthLine(z), n = Math.hypot((Math.abs(x) - B.w * 0.6) * 0.7, (y - B.up * 0.42) * 1.2, (z - L * 0.28) * 0.75) - 0.85; return Math.max(d, -n * 0.8, open ? -w + 0.1 : -9) + (open || z > L - 0.8 ? 0 : 0.55 * Math.exp(-w * w / 0.09)); }
        var c = Math.cos(0.34), s = Math.sin(0.34);
        function lower(x, y, z) { y += 1; var a = y * c + z * s, b = z * c - y * s; return Math.max(wedge(x, a, b), a - mouthLine(b) + 0.1); }
        return { shape: open ? any([upper, lower]) : upper, ends: ends, mouth: mouthLine };
      }

      // A foot lying flat on the bed: toes with knuckles and claws, or a web between them.
      function toes(F, X, Z, s, fk) {
        var l = [], r = F.r * fk, n = F.toes, i, len = F.len * fk;
        function low(q) { return q * 0.62; } // rods sunk into the bed, so that their sides start at 45 degrees
        function toe(a, size) {
          var c = Math.cos(a), q = Math.sin(a), at = function (t) { return [X + q * t, 0, Z + c * t]; }, e = len * size, A, B;
          function rod(t0, t1, r0, r1, up) { A = at(t0); B = at(t1); l.push(cap([A[0], low(r0) + (up || 0), A[2]], [B[0], low(r1), B[2]], r0, r1)); }
          rod(0, e * 0.5, r * 1.16, r, 1); rod(e * 0.5, e, r, r * 0.9);
          [0.5, 0.94].forEach(function (t) { A = at(e * t); l.push(ball([A[0], low(r) + 0.35, A[2]], r * 1.16)); });
          if (F.claw) { A = at(e + r * 0.5); B = at(e + r * 0.5 + F.claw * 2 * fk); l.push(cap([A[0], low(r) + 0.7, A[2]], [B[0], 0.3, B[2]], r * 0.86, r * 0.3)); }
        }
        for (i = 0; i < n; i++) { var f = i / (n - 1) * 2 - 1; toe(f * 0.62 + s * 0.14, f ? 0.9 : 1); }
        if (F.back) toe(Math.PI - s * 0.14, 0.52);
        if (F.web) {
          var pts = [[0, -1]];
          for (i = 0; i < n; i++) { var a = (i / (n - 1) * 2 - 1) * 0.62 + s * 0.14, e = len * (i === 1 ? 1 : 0.9); pts.push([Math.sin(a) * e, Math.cos(a) * e]); if (i < n - 1) { var b = a + 0.31, m = len * 0.84; pts.push([Math.sin(b) * m, Math.cos(b) * m]); } }
          var outline = poly2(pts);
          l.push(function (x, y, z) { var w = outline(x - X, z - Z), h = 1.5 + 2.4 * Math.max(0, 1 - Math.hypot(x - X, z - Z) / (len * 0.6)); return smax(w, y - h, 0.8) * 0.8; });
        }
        l.push(ell([X, 1.6, Z], [r * 1.7, 4.6, r * 1.7]));
        return any(l, 0.9);
      }

      // Crests, drawn on the crown at 100%. c, r: middle and radii of the skull. Each returns { shape, color: a paint, join: true to melt into the head }.
      function crestOf(name, c, r, ts, K) {
        var l = [], i, ty = c[1] + r[1], tz = c[2];
        function on(a, up) { return [0, c[1] + (r[1] + (up || 0)) * Math.cos(a), c[2] + (r[2] + (up || 0)) * Math.sin(a)]; } // on the middle line of the crown, a: radians forward of the top
        if (name === 'Comb' || name === 'Big comb') { // fingers in the middle plane, down to the bill in front
          var big = name === 'Big comb', n = big ? 6 : 5;
          for (i = 0; i < n; i++) {
            var q = i / (n - 1), a = lerp(0.98, big ? -0.75 : -0.34, q), o = on(a, -1.2), h = (big ? 9.4 : 7.4) * ts * (0.62 + 0.52 * Math.sin(Math.PI * Math.pow(q, 0.85))), b = lerp(0.62, -0.62, q);
            l.push(cap(o, [0, o[1] + h * Math.cos(b * 0.6), o[2] + h * Math.sin(b)], 2.5 * ts, 1.9 * ts));
            if (i) l.push(cap(on(a, 0.2 + 1.6 * ts), on(lerp(0.98, big ? -0.75 : -0.34, (i - 1) / (n - 1)), 0.2 + 1.6 * ts), 2.2 * ts, 2.2 * ts));
          }
          return { shape: any(l, 0.7), color: 'comb' };
        }
        if (name === 'Rose comb') {
          for (i = 0; i < 7; i++) { var p0 = on(lerp(1, -0.5, i / 6), 0.6); l.push(ell([(i % 2 ? 1.1 : -1.1) * ts, p0[1], p0[2]], [2.6 * ts, 2.4 * ts, 2.2 * ts])); }
          return { shape: any(l, 0.8), color: 'comb' };
        }
        if (name === 'Pompom') {
          for (i = 0; i < 9; i++) { var w = i / 9 * TAU; l.push(ball([Math.sin(w) * 4.2 * ts, ty + 1.8 * ts + (i % 2) * 1.2, tz + Math.cos(w) * 4.2 * ts], 3.5 * ts)); }
          l.push(ball([0, ty + 5 * ts, tz], 4.4 * ts));
          return { shape: any(l, 1), color: 'fur', join: true };
        }
        if (name === 'Plume') { // feathers sweeping back and up, like a jay's crest
          for (i = -1; i <= 1; i++) l.push(path([[i * 1.6, ty - 2, tz + 3, 2.4 * ts], [i * 2 * ts, ty + 3.6 * ts, tz - 2.6 * ts, 2.4 * ts], [i * 2.6 * ts, ty + 8.4 * ts, tz - 9 * ts, 0.9 * ts]]));
          return { shape: any(l, 1), color: 'fur', join: true };
        }
        if (name === 'Tuft') { // two or three small feathers on the crown, as on the falcon
          l = [cap([0, ty - 1.6, tz - 2], [0.4, ty + 3 * ts, tz - 5 * ts], 1.6 * ts, 0.8 * ts), cap([1, ty - 2.4, tz - 5], [1.6, ty + 0.8 * ts, tz - 8.4 * ts], 1.6 * ts, 0.8 * ts)];
          return { shape: any(l, 0.6), color: 'fur', join: true };
        }
        if (name === 'Crest') { // long thin feathers swept back, like a crested pigeon
          for (i = 0; i < 4; i++) l.push(path([[0, ty - 1.6, tz + 1 - i * 1.2, 1.6 * ts], [0, ty + (4.4 + i * 0.5) * ts, tz - (2.6 + i * 1.9) * ts, 1.25 * ts], [0, ty + (6.6 + i * 0.3) * ts, tz - (6 + i * 2.8) * ts, 0.75 * ts]]));
          return { shape: any(l, 0.8), color: 'fur', join: true };
        }
        if (name === 'Ear tufts') {
          l = [twin(path([[r[0] * 0.5, ty - 3.4, tz + 1, 2.9 * ts], [r[0] * 0.66, ty + 2.4 * ts, tz, 2.3 * ts], [r[0] * 0.86, ty + 7.4 * ts, tz - 1, 0.9 * ts]]))];
          return { shape: l[0], color: 'fur', join: true };
        }
        if (name === 'Mohawk') {
          for (i = 0; i < 5; i++) { var a1 = lerp(0.75, -0.9, i / 4), s0 = on(a1, -1.6), s1 = on(a1 - 0.14, (6.4 - Math.abs(i - 1.6) * 0.9) * ts); l.push(cap(s0, s1, 2 * ts, 0.8 * ts)); }
          return { shape: any(l, 0.8), color: 'fur', join: true };
        }
        if (name === 'Brow tufts') { // a ruffled raised crown
          for (i = -2; i <= 2; i++) l.push(cap([i * 2.2, ty - 2.2 - Math.abs(i) * 0.5, tz + 2], [i * 2.7 * ts, ty + (2.8 - Math.abs(i) * 0.5) * ts, tz - 2.4], 1.7 * ts, 0.9 * ts));
          return { shape: any(l, 0.8), color: 'fur', join: true };
        }
        return null;
      }

      // The proportions for the current sliders. g: the joint gap at 100%, never so small that the mesh of a big bird closes it.
      function layout(p) {
        var K = kindOf(p), g = Math.max(p.gap / (p.size / 100), 0.32), hk = p.headSize / 100, ck = p.chub / 100, L = { g: g, k: hk, ck: ck, K: K }, N = K.neck;
        L.N = N; L.rise = 0.92; L.seat = N.y - L.rise * (N.r - 3);
        L.jNeck = ballPin([0, L.seat + 5.8, N.z], [0, -1, 0], 4.4, 2.4, g, 0.2);
        L.hc = [0, N.y + (K.head.y - N.y) * hk, N.z + (K.head.z - N.z) * hk]; L.hr = K.head.r.map(function (r) { return r * hk; });
        L.top = L.hc[1] + L.hr[1]; L.chin = L.seat - 1; L.hk = 0.056 * L.hr[0]; L.temple = L.hr[0] * 0.97; L.wreath = true;
        L.trunk = K.trunk.map(function (q, i) { return [q[0], q[1], i ? q[2] * lerp(1, ck, i > 3 ? 0.4 : 1) : q[2]]; });
        L.x0 = Math.max(K.x0 * lerp(1, ck, 0.6), 7.6); /* narrower, and the ends of the two hip axles would meet */ L.hip = K.hip; L.low = Math.min.apply(null, L.trunk.map(function (q) { return q[0] - q[2] * 1.1; })) - 1; L.bottom = L.trunk[2][0] - L.trunk[2][2];
        // where the body is cut: planes across it, and the upright cone pins behind them
        var ends = K.trunk[K.trunk.length - 1];
        L.seams = [-8.4, -21.6];
        L.pins = L.seams.map(function (z, i) { return conePin([0, i ? midOf(L, z - 5.2) + 0.4 : Math.max(midOf(L, z - 5.2) + 1, K.hip + 8.7), z - 5.2], 4.1, Math.min(g, 0.55)); });
        L.back = ends[1] - ends[2];
        L.wing = { y: N.y - K.wing.y, z: 3.4 }; L.wing.x = halfAt(L, L.wing.y, L.wing.z) - 2.6;
        return L;
      }
      function midOf(L, z) { var T = L.trunk, i = 1; while (i < T.length - 2 && T[i + 1][1] > z) i++; var t = clamp((T[i][1] - z) / (T[i][1] - T[i + 1][1]), 0, 1); return lerp(T[i][0], T[i + 1][0], t); } // height of the body's middle line
      function halfAt(L, y, z) { var f = trunkOf(L), x = 0; while (x < 40 && f(x, y, z) < 0) x += 0.2; return x; }
      function trunkOf(L) {
        var l = [], w = L.K.wide, i, T = L.trunk;
        for (i = 0; i < T.length - 1; i++) l.push(cap([0, T[i][0], T[i][1]], [0, T[i + 1][0], T[i + 1][1]], T[i][2], T[i + 1][2]));
        var f = any(l, 3), q = Math.min(w, 1);
        return function (x, y, z) { // the belly narrows to a blunt keel, so that its sides print without supports
          var c = midOf(L, z), a = Math.abs(x / w), b = (c - y) * 1.3;
          if (b <= 0) return f(a, y, z) * q;
          if (b > a) a = b = lerp(Math.hypot(a, b) * 0.7071, (a + b) / 2, 0.75 + 0.25 * clamp(a / 4, 0, 1));
          return f(a, c - b, z) * q * 0.93;
        };
      }

      // Builds the standing bird. draft: a coarse one for the wardrobe pictures and for while a slider is held.
      function buildBird(p, draft) {
        var L = layout(p), K = L.K, g = L.g, R = new Rig(draft ? 1.4 : 0.62), fine = draft ? 1 : 0.5, i, hk = L.k, ck = L.ck, N = L.N, X0 = L.x0, HY = L.hip;
        function pc(k) { return paintOf(K, p, k); }
        var waist = p.waist >= 1, fl = p.fluff / 70;
        function col(slot, trim) { return itemColor(WARDROBE, p, slot, trim); }
        function skin(b, t) { var at = R.bones[b].at; return function (x, y, z) { return at(x, y, z) - t; }; }
        var base = [p.kind, p.size, p.gap, p.headSize, p.chub, p.fluff, p.waist, draft ? 1 : 0].join(',');
        var KC = PAINTS.map(function (k) { return p[k]; }).join(','); // the colours: only the pieces they paint need to know
        function key() { R.key = [base, KC].concat(Array.prototype.slice.call(arguments).map(function (k) { return p[k]; })).join(','); }

        // ---- body ----
        var trunk = trunkOf(L), F = Object.assign({}, K.rows, { deep: K.rows.deep * fl }), bw = Math.max.apply(null, L.trunk.map(function (q) { return q[2]; })) * K.wide + 3, zb = L.trunk[1][1] - 3;
        function hub(x, z) { return Math.hypot(x, z - N.z); }
        function dish(x, y, z) { return (y - L.seat + g / 2 - L.rise * Math.max(hub(x, z) - 3, 0) + 0.03 * hub(x, z)) * 0.73; } // the chest ends in a dish
        function chestUV(x, y, z) { return [Math.atan2(x, z - zb) / TAU * F.count, y + 0.34 * (z - zb) - N.y - 3.4 + (F.drop || 0)]; } // breast feathers: rows that hang lower in front
        function backUV(x, y, z) { return [Math.atan2(x, y - midOf(L, z) + 2) / TAU * F.count, (z + 6) * 0.9]; } // on the back they point to the tail
        function feathered(f, back) {
          return function (x, y, z) {
            var d = f(x, y, z); if (d > 3 || d < -3 || F.deep < 0.05 || !F.n) return d;
            var q, m;
            if (back) { q = backUV(x, y, z); m = clamp((y - midOf(L, z) - 1) / 4, 0, 1) * F.back; return m ? d - F.deep * 0.85 * m * plumage({ n: 9, high: F.high, sharp: F.sharp }, q[0], q[1]) : d; }
            q = chestUV(x, y, z); m = lerp(F.back, 1, clamp((z - zb + 5) / 5, 0, 1)) * clamp((N.y - 0.5 - y) / 3, 0, 1); // none at the rim, which lies under the neck feathers
            return d - F.deep * m * plumage(F, q[0], q[1]);
          };
        }
        function seam(n, side) { // the first cut leans back at the top, so that the whole neck ring stays on the chest
          var z0 = L.seams[n], c = midOf(L, z0), y0 = n ? 999 : N.y - 13;
          return function (x, y, z) { return (g / 2 + 0.2 + 0.045 * Math.hypot(x, y - c) - side * (z - z0 + 0.6 * Math.max(y - y0, 0))) * 0.86; };
        }
        function soft(f, list, k) { return function (x, y, z) { var d = f(x, y, z); if (d > 8) return d; for (var i = 0; i < list.length; i++) d = smax(d, list[i](x, y, z), list[i].k || k); return d; }; } // list: cuts with rounded edges, k: how round
        // hips: a hollow for the thigh, open below, a bore for the axle and a pocket for the peg that stops the leg from folding
        var HR = K.pants.r + 3.6;
        function hollow(s) { return function (x, y, z) { var w = y - HY, d = Math.hypot(w > 0 ? w : w * 0.1, z); return (s * x - X0 - 1.05 * Math.max(0, d - HR)) * 0.68; }; }
        function bore(s) { return function (x, y, z) { return g + 0.12 - axle(s * x, Math.hypot(y - HY, z), X0); }; }
        function stopRoom(s) { return function (x, y, z) { var a = Math.atan2(z, y - HY), d = Math.hypot(y - HY, z), e = clamp(a, -0.24, 0.24); return -Math.max((d < 0.1 ? 9 : Math.hypot(d - 6.6, 6.6 * (a - e))) - 1.35 - g * 0.8, X0 - 1.9 - s * x); }; }
        function stopPeg(s, X) { return function (x, y, z) { return Math.max(Math.hypot(y - HY - 6.6, z) - 1.25, X0 - 1.4 - s * x, s * x - X); }; }
        // shoulders: a notch in the body with an upright-roofed pocket, and a pin across it for the loop of the wing
        var S = L.wing, notch = S.x - 4.2 - g, nw = 2.6 + g;
        function pocket(s) { return function (x, y, z) { return -Math.max(notch - s * x, Math.abs(z - S.z) - nw, S.y - 5.4 - g - y, (y - S.y - 2.6 - g - 0.9 * Math.max(s * x - notch, 0)) * 0.75); }; }
        var hard = [[dish, -0.2], [function (x, y, z) { return Math.min(y - N.y - 0.2, N.r + 7 - hub(x, z)); }, 0]],  round = [],
          rim = function (x, y, z) { return Math.min(Math.max(dish(x, y, z), y - N.y - 0.2), N.r + 7 - hub(x, z)); }, front = waist ? L.seams[0] - 1 : L.back - 60;
        rim.k = 0.9; round.push(rim);
        [-1, 1].forEach(function (s) { round.push(hollow(s)); hard.push([hollow(s), -0.2], [bore(s), 0.3], [stopRoom(s), 0.3], [pocket(s), 0.3]); });
        if (waist) { round.push(seam(0, 1)); hard.push([seam(0, 1), -0.2]); }
        var tk = p.tailSize / 100, fan = tailFan(K, L, tk), rump = waist ? 'tail' : 'chest', low = waist ? 'tummy' : 'chest', zt = L.back - 4, bed = Math.min(L.low, 14);
        function rumped(f) { return any([f].concat(fan.coverts), 0.8); }
        R.bone('chest', bed, hard);
        key('tailSize');
        var breast = feathered(trunk), rear = feathered(trunk, 1);
        function whole(x, y, z) { return z > -7 ? breast(x, y, z) : rear(x, y, z); }
        R.add('chest', 'chest', soft(waist ? breast : rumped(whole), round, 1.6), pc('fur'), { box: [[-bw, bed, waist ? L.seams[0] - 11 : fan.z], [bw, N.y + 12, L.trunk[1][1] + L.trunk[1][2] + 4]], free: true,
          add: any([L.jNeck.pin(13)].concat([-1, 1].map(function (s) { return cap([s * S.x, S.y, S.z - nw - 1], [s * S.x, S.y, S.z + nw + 1], 1.75, 1.75); }), waist ? [L.pins[0].pin(9.4)] : [])) });
        if (waist) {
          R.bone('tummy', bed, [[seam(0, -1), -0.2], [L.pins[0].cut, 0.3], [seam(1, 1), -0.2]]);
          R.add('tummy', 'tummy', soft(rear, [seam(0, -1), seam(1, 1)], 1.6), pc('fur'), { box: [[-bw, bed, L.seams[1] - 11], [bw, N.y + 6, L.seams[0] + 1]], free: true, add: L.pins[1].pin(8.2) });
          R.bone('tail', 0, [[seam(1, -1), -0.2], [L.pins[1].cut, 0.3]]);
          R.add('tail', 'tail', rumped(soft(rear, [seam(1, -1)], 1.6)), pc('fur'), { box: [[-bw, 0, fan.z], [bw, fan.top, L.seams[1] + 1]], free: true });
        }
        var fanBox = { box: [[-fan.x, 0, fan.z], [fan.x, fan.top, L.back + 14]], cell: draft ? 1 : 0.5, free: true };
        R.add(rump, 'fan', fan.shape, pc('tail'), fanBox);
        if (K.tail.tip) R.add(rump, 'tailTip', fan.tips, pc('tip'), fanBox);

        // ---- legs ----
        var fk = p.footSize / 100, shoes = Math.round(p.shoes), PT = K.pants, X1 = X0 + g + 0.9, LX = X1 + PT.r - 0.4, FX = LX - 1.8, FZ = 1 + (K.foot.z || 0); // foot.z: feet set further back, under the weight of a bird whose tail is in the air
        var bodies = [['chest', g + 0.4], ['tummy', g + 0.6], ['tail', g + 0.6]];
        [-1, 1].forEach(function (s) {
          var id = s < 0 ? 'footL' : 'footR', box = { box: [[Math.min(s * (X0 - 8), s * (LX + 14)), 0, -14 * fk], [Math.max(s * (X0 - 8), s * (LX + 14)), HY + 12, 20 * fk]], free: true };
          var top = any([ell([LX, HY + 0.4, 0], [PT.r, 8.4, PT.r + 3]), cap([LX, HY - 3, 0], [LX - 0.6, PT.low + 3, -0.6], PT.r + 0.4, PT.r * (PT.taper || 0.8))], 2.5);
          var P = { n: PT.rows || 1, high: 4.6, sharp: K.rows.sharp }, thigh = function (x, y, z) { // ends below in a jagged hem, on a 45 degree cone
            var x1 = s * x, d = top(x1, y, z); if (d > 4) return d;
            var a = Math.atan2(x1 - LX, z) / TAU * 9, cone = (Math.hypot(x1 - FX - 0.8, z + 0.4) - 2 - (y - PT.low + 3.4 * PT.hem * lobe(a, K.rows.sharp)) * 1.0) * 0.6;
            return smax(d - (PT.rows > 1 ? 0.8 * plumage(P, a, y - PT.low - (PT.rows - 0.6) * 4.6) : 0), cone, 0.6);
          };
          var flat = function (x) { return X1 - s * x; };
          R.bone(id, 0, [[function (x, y) { return Math.min(X0 + g * 0.8 - s * x, y - PT.low + 2); }, 0]]);
          key();
          R.add(id, id + 'Thigh', function (x, y, z) { return smax(thigh(x, y, z), flat(x), 1.6); }, pc(K.pantsPaint), Object.assign({ cell: fine + 0.05, avoid: bodies, add: any([function (x, y, z) { return Math.max(axle(s * x, Math.hypot(y - HY, z), X0), s * x - X1 - 1.5); }, stopPeg(s, X1 + 1.6)]) }, box));
          var sr = K.foot.shank, shank = function (x, y, z) { var t = clamp((y - 2) / (PT.low - 1), 0, 1), cx = s * lerp(FX, FX + 0.7, t), cz = lerp(FZ - 0.6, -0.5, t), d = Math.hypot(x - cx, z - cz) - sr - 0.22 * Math.max(0, Math.cos(y * 2.5)) * (K.foot.web ? 0 : 1) - 0.5 * (1 - t); return Math.max(d, y - PT.low - 4, 1 - y); };
          key('footSize', 'shoes');
          if (!shoes) R.add(id, id, any([toes(K.foot, s * FX, FZ, s, fk), shank], 1.6), pc('feetColor'), Object.assign({ cell: fine }, box));
          else wearShoe(p, R, { bone: id, name: s < 0 ? 'shoesL' : 'shoesR', x: s * FX, z: FZ, leg: shank, box: box.box, drop: 11 }, { col: col, fine: fine });
        });

        // ---- wings: each hangs by a loop on its pin and swings out ----
        var WG = K.wing, wk = p.wingSize / 100, WF = wingFeathers(WG, wk), th = WG.turn / 360 * TAU, cT = Math.cos(th), sT = Math.sin(th), IN = K.wing.lean, wy = S.y - 1.6, wz = S.z - 1.2, WX = S.x + 4.9;
        for (i = 0; i < 24; i++) WX = Math.max(WX, halfAt(L, S.y - 4 - 3.5 * (i % 6), S.z + 4 - 5 * Math.floor(i / 6)) + F.deep * 0.6 + g + 1.9); // clear of the widest part of the body
        var wingMap = heightMap(WF.all, WF.top), reach = WG.len * wk + 4;
        var hold = [9 * cT, 9 * sT + 2]; // where the wing holds things: on the shoulder, a little below the pin
        L.wingAt = [wy - hold[1], wz - hold[0]]; L.wingX = WX + wingMap(hold[0] * cT + hold[1] * sT, hold[0] * sT - hold[1] * cT)[0] - 0.4;
        function wingBase(a, b) { return WX - IN * Math.max(a, 0) - (a < 0 ? 0.034 : 0.0004) * a * a - 0.0012 * b * b; } // where the wing's front face starts, a mm behind and b mm below its middle
        // The space to keep free round a wing: its shape grown by r mm on every side. The height map alone reads too far from the wing next to
        // its steep outline, so clothes measured with it ended up touching the shoulder.
        function wingRoom(r) {
          var U0 = -17, V0 = -21, CS = 0.5, W = 176, H = 84, n = Math.ceil(r / CS) + 2, lo = new Float32Array(W * H).fill(99), hi = new Float32Array(W * H).fill(-99), i, j, di, dj;
          for (j = 0; j < H; j++) for (i = 0; i < W; i++) {
            var u = U0 + i * CS, v = V0 + j * CS, q = wingMap(u, v), b = wingBase(u * cT + v * sT, u * sT - v * cT);
            if (q[1] > 0) continue;
            for (dj = -n; dj <= n; dj++) for (di = -n; di <= n; di++) {
              var k = i + di + (j + dj) * W, e = Math.sqrt(Math.max(r * r - (di * di + dj * dj) * CS * CS, 0));
              if (i + di < 0 || i + di >= W || j + dj < 0 || j + dj >= H) continue;
              if (b + q[0] + e > hi[k]) hi[k] = b + q[0] + e;
              if (b - 1.7 - e < lo[k]) lo[k] = b - 1.7 - e;
            }
          }
          return function (x1, y, z) { // mm outside that space
            var a = wz - z, b = wy - y, u = a * cT + b * sT, v = a * sT - b * cT, out = wingMap(u, v)[1] - r;
            if (out > 3) return out;
            var k = clamp(Math.round((u - U0) / CS), 0, W - 1) + clamp(Math.round((v - V0) / CS), 0, H - 1) * W;
            return Math.max(out, x1 - hi[k], lo[k] - x1);
          };
        }
        // For the avoid list of what the body wears: stay r mm away from both wings.
        L.offWings = function (r) {
          var room = null;
          return [-1, 1].map(function (s) {
            var id = s < 0 ? 'wingL' : 'wingR';
            return [id, function (x, y, z) { room = room || wingRoom(r); return r + Math.max(0, R.bones[id].at(x, y, z) - r - room(s * x, y, z)); }];
          });
        };
        // A layer of the wing from a height map, extra mm further out than the map says.
        function sheetOf(map, s, extra, back) { // back: mm behind the front face where the layer ends
          return function (x, y, z) {
            var a = wz - z, b = wy - y, u = a * cT + b * sT, v = a * sT - b * cT, q = map(u, v), xp = wingBase(a, b), x1 = s * x;
            return smax(smax((x1 - xp - q[0] - extra) * 0.72, q[1], 0.7), xp - back - x1, 0.7);
          };
        }
        var away = [['chest', near], ['tummy', g + 1], ['tail', g + 1], ['footL', g + 0.9], ['footR', g + 0.9]];
        function near(x, y, z) { return g + 0.12 + 0.9 * clamp((Math.max(Math.hypot(Math.abs(x) - S.x, y - S.y) - 5, Math.abs(z - S.z) - nw)) / 2, 0, 1); }
        [-1, 1].forEach(function (s) {
          var id = s < 0 ? 'wingL' : 'wingR', arm = any([cap([S.x, S.y, S.z], [S.x + 1, S.y, S.z], 4.2, 4.2), cap([S.x + 1, S.y, S.z], [WX + Math.min(0.2, WF.high - 3.6), wy - 1, wz], 4, 3.4)], 0.5), plate = sheetOf(wingMap, s, 0, 1.7);
          var wb = { box: [[Math.min(s * (S.x - 6), s * (WX + 9)), 0, wz - reach], [Math.max(s * (S.x - 6), s * (WX + 9)), S.y + 13 * wk, wz + 14 * wk]], cell: draft ? 1.1 : 0.48, free: true };
          key('wingSize');
          R.bone(id, 4, [[function (x, y, z) { return s * x < S.x + 3 ? Math.abs(z - S.z) - 2.6 - Math.max(0, s * x - S.x - 1.4) * 2 : -9; }, 0.3]]);
          R.add(id, id, function (x, y, z) { return smin(plate(x, y, z), arm(s * x, y, z), 1.4); }, pc('wing'), Object.assign({ avoid: away }, wb));
          (WG.paint || []).forEach(function (q, n) { // coloured feathers: [row, from, to, colour, edge only]
            var l = WF.rows[q[0]].slice(q[1], q[2]).map(function (f) { var c = f.slice(); if (q[4]) { c[4] += 0.7; c[5] += 0.7; c[6] += 0.7; c[7] = 0; c[8] = 2; } else { c[4] -= 0.1; c[5] -= 0.1; } return c; });
            R.add(id, id + ['Bars', 'Edge', 'Tip', 'More'][n], sheetOf(heightMap(l), s, q[4] ? 0 : 0.22, -0.3), pc(q[3]), Object.assign({ avoid: away.map(function (a) { return typeof a[1] === 'number' ? [a[0], a[1] + 0.1] : [a[0], function (x, y, z) { return near(x, y, z) + 0.1; }]; }) }, wb));
          });
        });

        // ---- head and neck, drawn at 100% round the neck ----
        function H1(f) { return function (x, y, z) { return f(x / hk, (y - N.y) / hk + N.y, (z - N.z) / hk + N.z) * hk; }; }
        var HC = [0, K.head.y, K.head.z], HR3 = K.head.r, chk = p.cheeks / 50 * K.cheek, B = Object.assign({}, K.beak), bs = p.beakSize / 100, open = Math.round(p.beak);
        ['len', 'w', 'up', 'down', 'drop', 'hook', 'cere', 'smile'].forEach(function (k) { B[k] *= bs; });
        var skull = any([ell(HC, HR3), twin(ell([HR3[0] * 0.42, HC[1] - HR3[1] * 0.36, HC[2] + HR3[2] * 0.24], [HR3[0] * (0.5 + 0.1 * chk), HR3[1] * 0.5, HR3[2] * (0.6 + 0.05 * chk)])), cap([0, N.y - 1, N.z], [0, HC[1] - 3, HC[2] - 1.5], N.r / hk, HR3[0] * 0.9)], 4);
        var face = HC[2] + HR3[2] - 1.4, by = HC[1] + B.y, BL = bill(B, open), RF = K.ruff;
        skull = any([skull, ell([0, by - 0.4, face - 4], [B.w * 1.25, (B.up + B.down) * 0.62, 6])], 3.4); // the face runs out to the bill
        var headF = function (x, y, z) {
          var d = skull(x, y, z); if (d > 3 || d < -3) return d;
          if (RF.n && y < N.y + RF.n * RF.high + 8) d -= RF.deep * fl * plumage({ n: RF.n, high: RF.high, sharp: K.rows.sharp }, Math.atan2(x, z - N.z) / TAU * RF.count, y - N.y - (RF.n - 1) * RF.high - RF.high * 0.7) * clamp((N.y + RF.n * RF.high + 6 - y) / 6, 0, 1);
          return d;
        };
        var EX = K.eye.x * p.eyeGap / 100, EY = HC[1] + K.eye.y;
        if (K.brow) { // a frown: a ridge from the bill up over each eye
          headF = ridge(headF, [twin(onto(headF, [[K.eye.x * 0.4, EY + 1.6], [K.eye.x * 0.75, EY + 3.6], [Math.min(K.eye.x * 1.12, HR3[0] * 0.95), EY + 3.4]]))], 1.5 * K.brow, 1.5);
        }
        if (K.earFluff) { // small feathers over the ears
          var plain = headF, ear = { n: 4, high: 3, sharp: 0.7 };
          headF = function (x, y, z) { var d = plain(x, y, z); if (d > 2 || d < -2) return d; var a = z - HC[2], b = y - HC[1] + 3.4, m = 1 - Math.hypot((a + 0.6) / 7, b / 5.6); return m > 0 ? d - 0.9 * Math.min(m * 4, 1) * plumage(ear, b / 3.1, a + 5) : d; };
        }
        var crestName = SPECIES.crests[Math.round(p.crest)] || 'None', ts = p.crestSize / 100, hatOn = Math.round(p.hat), hides = hatOn && [8, 9].indexOf(hatOn) < 0;
        var crest = !hides && crestName !== 'None' ? crestOf(crestName, HC, HR3, ts, K) : null;
        if (crest && crest.join) headF = any([headF, crest.shape], 1.4);
        var W = (HR3[0] + 5) * hk, hb = { box: [[-W, L.chin, L.hc[2] - 19 * hk], [W, L.top + (crest ? 20 * ts * hk : 3), L.hc[2] + HR3[2] * hk + 4]], cell: draft ? 1.1 : 0.5, free: true };
        function under(x, y, z) { var r = hub(x, z); return Math.min((L.seat + g / 2 + (L.rise + 0.03) * Math.max(r - 3, 0) - y) * 0.73, N.r + 4 - r); } // stops short of the bill
        R.bone('head', L.chin, [[under, -0.2], [L.jNeck.cut, 0.3]]);
        key('cheeks', 'crest', 'crestSize', 'eyeGap', 'beakSize'); R.key += hides;
        R.add('head', 'head', H1(headF), pc('fur'), hb);
        if (crest && !crest.join) R.add('head', 'comb', H1(crest.shape), pc(crest.color), Object.assign({}, hb, { cell: fine }));

        // ---- face: eyes, an eye ring, the bill ----
        var ex = EX * hk, ey = N.y + (EY - N.y) * hk, es = p.eyeSize / 100 * hk * K.eye.size, st = Math.round(p.eyes);
        function fo(y0, y1, x) { return { box: [[-x, y0, L.hc[2] - 4], [x, y1, L.hc[2] + (HR3[2] + B.len + 6) * hk]], cell: draft ? 0.8 : 0.38, free: true }; }
        L.eye = [ex, ey];
        var eyes = eyeShapes(R, st, ex, ey, es), eyeBox = fo(ey - 7 * es, ey + 7 * es, W + 3);
        key('eyes', 'eyeSize', 'eyeGap', 'crest', 'cheeks', 'beakSize');
        if (K.eye.ring && (st === 0 || st === 3)) R.add('head', 'eyering', any([-1, 1].filter(function (s) { return st === 0 || s < 0; }).map(function (s) { return R.onFront('head', any([ell([0, 0, 0], [K.eye.ring * es, K.eye.ring * 1.1 * es, 0.95]), K.eye.corner ? put(slab(poly2([[0, 2], [4, 0], [0, -2]]), 0.7, 0.3), [K.eye.ring * 0.8 * es * s, 0, 0], s < 0 ? 180 : 0, es) : ball([0, 0, 0], 0.5)]), s * ex, ey, 0); })), pc('eyeRing'), eyeBox);
        R.add('head', 'eyes', any(eyes.ink), '#24222c', eyeBox);
        if (eyes.shine.length) R.add('head', 'shine', any(eyes.shine), '#ffffff', eyeBox);
        key('beak', 'beakSize', 'crest');
        function onFace(f) { return H1(function (x, y, z) { return f(x, y - by, z - face); }); }
        var bb = fo(N.y + (by - B.down - B.drop - B.hook - 7 - N.y) * hk, N.y + (by + B.up + 5 - N.y) * hk, (B.w + 5) * hk), bill1 = onFace(BL.shape);
        R.add('head', 'beak', bill1, pc('beakColor'), bb);
        if (open) R.add('head', 'mouth', onFace(ell([0, BL.mouth(B.len * 0.2) - 0.8, B.len * 0.2], [B.w * 0.75, 1.6, B.len * 0.42])), '#d94f6b', bb);
        if (B.tip || B.gape) R.add('head', 'beakTip', function (x, y, z) { var d = bill1(x, y, z) - 0.22; if (d > 2) return d; var a = (z - N.z) / hk + N.z - face, b = (y - N.y) / hk + N.y - by; return Math.max(d, Math.min(B.tip ? B.len * (1 - B.tip) - a : 9, B.gape ? Math.max(a - B.len * B.gape, b - BL.mouth(a) - 0.7, -2.2 + BL.mouth(a) - b) : 9)); }, pc(B.tipPaint), bb);
        if (B.cere) R.add('head', 'cere', onFace(twin(ell([1.3 * bs, B.up * 0.86, 0.6], [2.2 * bs, B.cere * 0.8, 2.8 * bs]))), pc('comb'), bb);
        if (B.pad) R.add('head', 'bristles', onFace(function (x, y, z) { return ell([0, B.up * 0.62, 1.2], [B.w * 0.98, B.up * 0.74, B.len * B.pad])(x, y, z) - 0.16 * Math.cos((y + z * 0.4) * 5); }), pc('fur'), bb);
        if (K.wattle) R.add('head', 'wattle', H1(twin(any([ell([2.5, by - B.down - 4 * K.wattle, face + 0.2], [2.3 * K.wattle, 3.6 * K.wattle, 2.4]), cap([1.6, by - B.down + 1.4, face + 1.6], [2.3, by - B.down - 3 * K.wattle, face + 0.2], 1.3, 1.9 * K.wattle)], 1))), pc('comb'), fo(N.y + (by - 18 - N.y) * hk, N.y + (by + 2 - N.y) * hk, 9 * hk));
        if (p.blush >= 1) R.add('head', 'blush', any([-1, 1].map(function (s) { return R.onFront('head', ell([0, 0, 0], [2 * hk, 1.4 * hk, 0.75]), s * EX * 0.86 * hk, ey - 5.6 * hk, 0); })), '#ff9fb4', eyeBox);

        // ---- markings: patches of a second colour laid on the skin ----
        key('hat', 'crest', 'crestSize', 'cheeks', 'eyeGap', 'beakSize', 'bib', 'outfit', 'wingSize'); R.key += 'm';
        function patch(bone, name, region, color, o, t) { // on the chest it stays clear of the shoulder joints, and of the hips when clothes end there
          var at = R.bones[bone].at, clear = bone === 'chest', dressed = p.outfit > 0, hollows = [hollow(-1), hollow(1)];
          R.add(bone, name, function (x, y, z) { var d = at(x, y, z) - (t || 0.4); return d > 2 ? d : Math.max(d, region(x, y, z), clear ? Math.max(Math.min(6.4 - Math.hypot(y - S.y, z - S.z), Math.abs(x) - notch + 1.5), dressed ? hollows[x < 0 ? 0 : 1](x, y, z) + 0.7 : -9) : d); }, color, clear ? Object.assign({ avoid: L.offWings(g + 0.15) }, o) : o);
        }
        function onHead(f) { return H1(function (x, y, z) { return f((x) / HR3[0], (y - HC[1]) / HR3[1], (z - HC[2]) / HR3[2], x, y, z) * 6; }); } // a region in head radii
        var hp = Object.assign({}, hb, { cell: draft ? 1 : 0.42 }), mk = K.marks.join(' ') + ' ';
        function has(m) { return mk.indexOf(m + ' ') >= 0; }
        function jag(a, n) { return 0.09 * lobe(a * n, K.rows.sharp); }
        if (has('cap')) patch('head', 'cap', onHead(function (a, b, c) { return 0.2 - 0.12 * c - b; }), pc('accent'), hp);
        if (has('hood')) patch('head', 'hood', onHead(function (a, b, c, x, y, z) { return -0.86 - jag(Math.atan2(x, z - N.z), 2.4) - b; }), pc('accent'), hp);
        if (has('throat')) patch('head', 'throat', onHead(function (a, b, c, x, y, z) { var w = Math.abs(Math.atan2(x, z - N.z)); var q = (Math.abs(a) - 0.52) / 0.2; return Math.max(b + 0.6 + 0.42 * Math.exp(-q * q) * clamp(c * 2, 0, 1), (w - 1.45) * 0.8); }), pc('belly'), hp, 0.55);
        if (has('cheek')) patch('head', 'cheeks', onHead(function (a, b, c) { var u = c + 0.06, v = b + 0.42 - 0.5 * u, w = Math.atan2(-u, v + 0.2); return Math.hypot(u / 0.82, v / 1.2) - 0.33 - 0.07 * lobe(w * 1.3, 0.3) * clamp(w + 0.6, 0, 1); }), pc('accent'), hp, 0.55);
        if (has('disc')) patch('head', 'disc', onHead(function (a, b, c) { return Math.max(Math.min(Math.hypot((a - 0.42) / 0.62, (b - 0.02) / 0.78), Math.hypot((a + 0.42) / 0.62, (b - 0.02) / 0.78)) * 0.7 - 0.62, 0.1 - c); }), pc('accent'), hp);
        if (has('face')) patch('head', 'disc', onHead(function (a, b, c) { return Math.max(Math.hypot((Math.abs(a) - 0.75) / 0.8, (b + 0.12) / 0.8, (c - 0.35) / 0.9) - 0.72, b - 0.55); }), pc('belly') === pc('fur') ? pc('fur') : pc('belly'), hp, 0.6);
        var skinCell = draft ? 1.1 : 0.55, boxes = { chest: { box: [[-bw - 6, bed, waist ? L.seams[0] - 11 : L.back - 2], [bw + 6, N.y + 6, L.trunk[1][1] + L.trunk[1][2] + 6]], cell: skinCell, free: true }, tummy: { box: [[-bw - 6, bed, L.seams[1] - 1], [bw + 6, N.y + 4, L.seams[0] + 1]], cell: skinCell, free: true }, tail: { box: [[-bw - 6, bed, L.back - 3], [bw + 6, N.y + 4, L.seams[1] + 1]], cell: skinCell, free: true } };
        function az(x, z) { return Math.abs(Math.atan2(x, z - zb)); }
        function edge(r) { return function (x, y, z) { var q = chestUV(x, y, z); return (q[1] - hemOf(F, r, q[0])) * 0.75; }; } // positive above the hem of row r
        if (has('breast')) { var e1 = edge(1), e2 = edge(3), side = function (x, y, z) { return (az(x, z) - 1.32) * 12; };
          patch('chest', 'breast', function (x, y, z) { return side(x, y, z); }, pc('belly'), boxes.chest);
          patch('chest', 'band', function (x, y, z) { return Math.max(side(x, y, z), e1(x, y, z), -e2(x, y, z)); }, pc('accent'), boxes.chest, 0.62);
        }
        if (has('collar')) { var e0 = edge(0); patch('chest', 'collar', function (x, y, z) { return Math.max(-e0(x, y, z), (az(x, z) - 2.2) * 9); }, pc('accent'), boxes.chest, 0.55); }
        if (has('mantle')) { var m0 = edge(0); // a coloured back that comes forward over the shoulders
          patch('chest', 'mantle', function (x, y, z) { return Math.max((1.16 + 0.12 * Math.cos(y * 0.9) - az(x, z)) * 11, K.neck.y - 24 - y - z * 0.4, m0(x, y, z)); }, pc('wing'), boxes.chest);
          if (waist) ['tummy', 'tail'].forEach(function (b) { patch(b, b + 'Mantle', function (x, y, z) { return midOf(L, z) - 1 - y; }, pc('wing'), boxes[b]); });
        }
        if (K.belly && p.bib >= 1) patch('chest', 'belly', function (x, y, z) { return Math.max((az(x, z) - 0.5 - 0.22 * K.belly) * 12, y - N.y + 6 - K.belly); }, pc('belly'), boxes.chest);
        dressBird(p, R, L, { col: col, skin: skin, fine: fine, low: low, rump: rump, waist: waist, boxes: boxes, draft: draft, key: key });
        return { rig: R, L: L };
      }

      // Tail feathers: a fan that slopes down to the bed ('down'), stands up on edge like a hen's ('up'), points back ('level') or opens as a wheel ('wheel').
      function tailFan(K, L, tk) {
        var T = K.tail, n = Math.round(T.n), len = T.len * tk, e = K.trunk[K.trunk.length - 1], base = [0, e[0] - 0.5, e[1] + 1], l = [], tips = [], cov = [], i, top = base[1] + 14, xs = 14, zs = 6;
        function feather(o, d, t, v, len, w, lift, list, color) { // d: along, t: across, v: thickness
          var shape = rod2([w, 0], [len - w, 0], w * 0.86, w);
          function f(x, y, z) {
            x -= o[0]; y -= o[1]; z -= o[2];
            var a = x * d[0] + y * d[1] + z * d[2], b = x * t[0] + y * t[1] + z * t[2], c = x * v[0] + y * v[1] + z * v[2] - lift, r = shape(a, b);
            return smax(r, Math.abs(c) - T.th - 0.4 * clamp(-r / w, 0, 1) + (a > w * 1.4 ? 0.4 * Math.exp(-b * b / 0.14) : 0), 0.8) * 0.9;
          }
          list.push(f);
          if (color) tips.push(function (x, y, z) { var a = (x - o[0]) * d[0] + (y - o[1]) * d[1] + (z - o[2]) * d[2]; return Math.max(f(x, y, z) - 0.25, (len * (1 - T.tip) - a) * 0.8); });
          top = Math.max(top, o[1] + d[1] * len + w + 2); xs = Math.max(xs, Math.abs(o[0] + d[0] * len) + w + 2); zs = Math.max(zs, base[2] - o[2] - d[2] * len + w);
        }
        function sweep(f, len, w, lift, list, color) {
          var yaw = f * T.spread, pitch, o = [f * 3.4, base[1] - Math.abs(f) * 0.6, base[2] + 2], d, t, v;
          if (T.way === 'up') { // fanned in the middle plane, side by side
            pitch = lerp(0.68, 1.42, (f + 1) / 2); d = [0.05 * f, Math.sin(pitch), -Math.cos(pitch)]; t = [0, Math.cos(pitch), Math.sin(pitch)];
            return feather([(n % 2 ? 1 : -1) * 0, base[1] + 1, base[2] + 5], d, t, [1, 0, 0], len, w, (Math.round((f + 1) / 2 * (n - 1)) % 2 ? 0.8 : -0.8), list, color);
          }
          if (T.way === 'wheel') { // fanned across, leaning back a little
            yaw = f * T.spread; d = [Math.sin(yaw), Math.cos(yaw) * 0.88, -Math.cos(yaw) * 0.47]; t = [Math.cos(yaw), -Math.sin(yaw) * 0.88, Math.sin(yaw) * 0.47]; v = [0, 0.47, 0.88];
            return feather([0, base[1] + 1, base[2] + 4], d, t, v, len, w, 0.7 * (1 - Math.abs(f)), list, color);
          }
          pitch = T.way === 'down' ? Math.asin(clamp((o[1] - 0.9) / len, 0.2, 0.9)) : -(T.rise || 0.5); // down: every tip lies on the bed
          var cp = Math.cos(pitch); d = [Math.sin(yaw) * cp, -Math.sin(pitch), -Math.cos(yaw) * cp]; t = [Math.cos(yaw), 0, Math.sin(yaw)]; v = [d[1] * t[2] - d[2] * t[1], d[2] * t[0] - d[0] * t[2], d[0] * t[1] - d[1] * t[0]];
          feather(o, d, t, v, len, w, (v[1] > 0 ? 1 : -1) * (0.8 - 1.5 * Math.abs(f)), list, color);
        }
        for (i = 0; i < n; i++) { var f = n > 1 ? i / (n - 1) * 2 - 1 : 0; sweep(f, len * (1 - (T.fork === undefined ? 0.12 : T.fork) * Math.abs(f)) * (T.way === 'up' ? 1 - 0.1 * Math.abs(f) : 1), T.w, 0, l, T.tip); }
        var m = T.cover; // short feathers over the root, in the colour of the body
        for (i = 0; i < m; i++) { var q = m > 1 ? i / (m - 1) * 2 - 1 : 0, keep = l.length; sweep(q * 0.86, len * 0.42, T.w * 1.12, 0, cov, 0); }
        return { shape: any(l), tips: tips.length ? any(tips) : null, coverts: cov.map(function (f) { return function (x, y, z) { return f(x, y, z) - 0.7; }; }), top: Math.max(top, L.N.y), x: xs + 2, z: base[2] - zs - 4 };
      }

      // The wardrobe every bird shares.
      function birdWardrobe() {
        return [RACK.hat, RACK.eyewear, RACK.neck,
          { id: 'outfit', label: 'Outfits', items: [['Just feathers'], ['Striped sweater', 'Mint', 'Cream'], ['Overalls', 'Blueberry', 'Gold'], ['Tutu', 'Blush', 'Bubblegum'], ['Zigzag pants', 'Cream', 'Mint'], ['Heart tee', 'Cream', 'Cherry'], ['Tuxedo', 'Liquorice', 'Cream']] },
          RACK.hold,
          { id: 'shoes', label: 'Shoes', items: [['Bare feet'], ['Rain boots', 'Sky', 'Butter'], ['Sneakers', 'Cherry', 'Cream'], ['Bunny slippers', 'Blush', 'Cream']] }];
      }

      function dressBird(p, R, L, o) {
        var key = o.key, g = L.g, outfit = Math.round(p.outfit), hold = Math.round(p.hold), col = o.col, skin = o.skin, K = L.K, N = L.N, low = L.bottom;
        wearHead(p, R, L, o);
        key('outfit', 'wingSize', 'tailSize'); R.key += hold ? 1 : 0;
        var T = 0.7, wings = L.offWings(g + 1.6).concat([['footL', g + 0.6], ['footR', g + 0.6]]), names = { chest: 'top', tummy: 'middle', tail: 'bottoms' }, hem = 15.5, ck = L.trunk[1][2] * K.wide / 19.5;
        function up(y) { return 12.5 + (y - low) / (N.y - low) * 32.5; } // clothes are drawn on a body from 12.5 to 45 mm high
        function real(y) { return low + (y - 12.5) / 32.5 * (N.y - low); }
        function wearOn(b, trim, f, c, extra) { R.add(b, names[b] + (trim ? 'Trim' : ''), f, c, Object.assign({ avoid: wings.concat(b === 'chest' ? [['head', g + 0.8]] : []) }, o.boxes[b], extra)); }
        function worn(b, t, cloth) { var at = skin(b, t); return function (x, y, z) { var d = at(x, y, z); if (d > 3) return d; var c = cloth(x, up(y), z); return c > 5 ? c : smax(d, c, 1.4); }; }
        function sheet(t, cloth, trim, extra) { (o.waist ? ['chest', 'tummy', 'tail'] : ['chest']).forEach(function (b) { wearOn(b, trim, worn(b, t, cloth), col('outfit', trim), extra); }); }
        if (outfit === 1) {
          sheet(T, function (x, y, z) { return Math.max(hem - y, y - 42.5, -27 - z); });
          sheet(T + 0.35, function (x, y, z) { return Math.max(hem - y, y - 42.5, Math.min(Math.abs(y - 21) - 1.5, Math.abs(y - 28.5) - 1.5, Math.abs(y - 36) - 1.5)); }, 1);
        } else if (outfit === 2) {
          var bib = slab(box2(8.6 * ck, 7, 1.6), 40), strap = function (x, y, z) { return Math.max(Math.abs(Math.abs(x) - 7 * ck) - 1.6, 30 - y); };
          sheet(T, function (x, y, z) { return Math.min(Math.max(y - 24.5, -30 - z), Math.max(Math.min(bib(x, y - 28, z), strap(x, y, z)), 4 - z), Math.max(strap(x, y, z), z - 6, -30 - z)); });
          var brass = [-1, 1].map(function (s) { return R.onFront('chest', slab(disc2(1.9), 1.7, 0.7), s * 7 * ck, real(32.6), 0, 1, 0.4); });
          brass.push(R.onFront('chest', slab(function (x, y) { return Math.abs(box2(5, 3.8, 1.6)(x, y)) - 0.6; }, 1.3, 0.4), 0, real(25), 0, 1, 0.3));
          wearOn('chest', 1, any(brass), col('outfit', 1), { cell: o.fine });
        } else if (outfit === 3) {
          var frill = function (z0, out, n, th, ph) { // a wavy skirt round the rump
            var cy = midOf(L, z0), rr = 0; while (rr < 30 && trunkOf(L)(rr, cy, z0) < 0) rr += 0.3;
            return function (x, y, z) {
              var u = x / rr, q = (y - cy) / rr, e = Math.sqrt(u * u + q * q), w = Math.cos(Math.atan2(x, y - cy) * n + ph), t = clamp((e - 0.9) * 3, 0, 1);
              return Math.max(smax((e - 1) * rr - out - w * 0.7, Math.abs(z - z0 + (e - 0.9) * 5 - w * 1.1 * t) - th, 1.2) * 0.75, (0.6 - e) * 12);
            };
          };
          wearOn(o.rump, 0, any([frill(-22.6, 5, 9, 1.4, 0), frill(-26.4, 4, 9, 1.4, 3)]), col('outfit'), { cell: o.fine + 0.1, under: 0.1 });
          if (o.waist) wearOn('tummy', 1, worn('tummy', T, function (x, y) { return hem - y; }), col('outfit', 1));
          wearOn('chest', 1, worn('chest', T, function (x, y, z) { return Math.max(hem - y, y - 34 - 0.02 * x * x, o.waist ? -9 : -19 - z); }), col('outfit', 1));
        } else if (outfit === 4) {
          sheet(T + 0.2, function (x, y, z) { var t = Math.abs((Math.atan2(x, z + 6) / TAU * 17 + 17) % 1 - 0.5) * 2; return (y - 19 - t * 5) * 0.7; });
          wearOn('chest', 1, any([[-12, 18, 1.7], [-6, 21, 1.4], [1, 17.6, 1.9], [8, 21, 1.6], [13, 17.5, 1.4]].map(function (q) { return R.onFront('chest', slab(disc2(q[2]), 1.5, 0.6), q[0] * ck, real(q[1]), 0, 1, 0.3); })), col('outfit', 1), { cell: o.fine });
        } else if (outfit === 5) {
          sheet(T, function (x, y, z) { return Math.max(hem + 1 - y, y - 42.5, -19.5 - z); });
          wearOn('chest', 1, R.onFront('chest', slab(heart2(6.4), 1.8, 0.8), 0, real(28), 0, 1, 0.5), col('outfit', 1), { cell: o.fine });
        } else if (outfit === 6) {
          var shirt = function (x, y, z) { return z < 6 ? -9 : 1.5 + (y - 17) * 0.34 - Math.abs(x); };
          wearOn('chest', 1, worn('chest', T, function (x, y, z) { return Math.max(hem - 1 - y, 5 - z, y - 43); }), col('outfit', 1), { under: 0.1 });
          sheet(T + 0.6, function (x, y, z) { return Math.max(shirt(x, y, z), hem - y + Math.max(0, -z - 6) * 0.35, y - 43, -29 - z); });
        }
        key('neck', 'outfit', 'wingSize'); R.key += hold ? 1 : 0;
        wearNeck(p, R, { bone: 'chest', y: N.y - 5, z: N.z, lift: outfit ? 0.5 : 0, box: Object.assign({}, o.boxes.chest, { avoid: L.offWings(g + 1.8).concat([['footL', g + 1.4], ['footR', g + 1.4], ['head', g + 0.9]]), cell: o.fine }) }, o);
        key('hold', 'holdSize', 'wingSize');
        var bed = hold === 6 ? Math.max(4, L.wingAt[0] - 9.3 * p.holdSize / 100 - 8) : 4; // an egg has no stick, so it goes up against the wing
        carry(p, R, { bone: 'wingR', bed: bed, grip: L.wingAt[0] - bed, x: L.wingX + 0.7, z: L.wingAt[1], lean: 0.05, avoid: [['head', g + 1.8], ['chest', g + 1.2], ['footR', g + 0.8]] }, o);
      }
