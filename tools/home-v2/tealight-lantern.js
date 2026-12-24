      // =======================================================================
      // Tea Light Lantern (source: tools/home-v2/tealight-lantern.js): for battery LED tea lights only. Pierced panels are cut flat and bent onto
      // the body. The cut-outs get pointed tops where a flat one would sag. A roof is a separate piece that sits over the rim.
      // =======================================================================
      var BODIES = ['Straight', 'Tapered', 'Flared', 'Barrel', 'Hourglass', 'Globe'], ROUND = ['Flat sides', 'Round'];
      var PIERCED = ['Stars', 'Hearts', 'Leaves', 'Diamonds', 'Raindrops', 'Flowers', 'Honeycomb', 'Shoji', 'Moroccan', 'Feathers', 'Pebbles', 'Slats', 'Pine forest', 'Mountains', 'Village', 'Gothic window', 'Night sky', 'Tulips'];
      var TOPS = ['Open', 'Rim', 'Castle wall', 'Pointed roof', 'Pagoda roof', 'Onion dome'], KNOBS = ['Ball', 'Hanging ring', 'Star', 'Heart'];
      function bodyAt(k, t, a) { // width at height t, 0..1; a: strength 0..1
        return [1, 1 - 0.4 * a * t, 1 - 0.4 * a * (1 - t), 1 - 0.36 * a * Math.pow(2 * t - 1, 2), 1 - 0.36 * a * (1 - Math.pow(2 * t - 1, 2)), 1 - 0.6 * a * Math.pow(Math.abs(2 * t - 1), 2.6)][k];
      }
      function tree2(x, y, h) { // a fir: three stacked triangles on a trunk, foot at 0
        return or2(poly2([[-h * 0.34, h * 0.14], [h * 0.34, h * 0.14], [0, h * 0.58]]), poly2([[-h * 0.27, h * 0.38], [h * 0.27, h * 0.38], [0, h * 0.8]]), poly2([[-h * 0.19, h * 0.62], [h * 0.19, h * 0.62], [0, h]]), box2(h * 0.05, h * 0.2, 0.1))(x, y);
      }
      // The openings between u = -w..w and v = 0..h, negative where light comes through. s: motif size in %
      function openings(k, w, h, cols, rows, s) {
        var cw = 2 * w / cols, ch = h / rows, q = Math.min(cw, ch) / 2 * s, motif, i;
        function grid(f, brick) { return function (u, v) { // whole motifs in rows and columns
          var j = clamp(Math.floor(v / ch), 0, rows - 1), off = brick && (j & 1) && cols > 1 ? 0.5 : 0, i = clamp(Math.floor((u + w) / cw - off), 0, cols - 1 - (off ? 1 : 0));
          return f(u + w - (i + 0.5 + off) * cw, v - (j + 0.5) * ch, i, j);
        }; }
        if (k < 6) {
          motif = [star2(5, q, q * 0.46), poly2([[0, -q], [q * 0.92, q * 0.02], [q * 0.92, q * 0.42], [q * 0.47, q * 0.9], [0, q * 0.42], [-q * 0.47, q * 0.9], [-q * 0.92, q * 0.42], [-q * 0.92, q * 0.02]]), at2(or2(function (x, y) { return Math.max(Math.hypot(x - q * 0.62, y) - q * 1.12, Math.hypot(x + q * 0.62, y) - q * 1.12); }), 0, 0, 24), poly2([[0, q], [-q * 0.72, 0], [0, -q], [q * 0.72, 0]]),
            or2(at2(disc2(q * 0.52), 0, -q * 0.42), poly2([[0, q], [-q * 0.47, -q * 0.2], [q * 0.47, -q * 0.2]])), or2(fan2(5, function (x, y) { return ell2([0, q * 0.56], [q * 0.29, q * 0.42])(x, y); }), disc2(q * 0.14))][k];
          return k === 2 ? grid(function (x, y, i, j) { return motif((i + j) & 1 ? -x : x, y); }) : grid(motif, k !== 0);
        }
        var c = Math.min(cw, ch) * 0.98, bar = c * (1 - s) * 0.5 + 0.9, low = k < 11 && k !== 7 ? c * 0.2 : 0, Z = at2(box2(w, h / 2 - low / 2, 1), 0, -low / 2); // room for the points at the top
        function lattice(f) { return function (u, v) { return Math.max(f(u, v), Z(u, v - h / 2)); }; }
        if (k === 6) return lattice(function (u, v) { var a = c * 0.62, j0 = Math.round(v / (a * 0.866)), d1 = 9e9, d2 = 9e9; for (var j = j0 - 1; j <= j0 + 1; j++) for (var i = -1; i <= 1; i++) { var o = (j & 1) * 0.5, x = (Math.round(u / a - o) + i + o) * a, d = Math.hypot(u - x, v - j * a * 0.866); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; } return bar * 0.8 - (d2 - d1) / 2 * 1.05; });
        if (k === 7) { var a0 = 2 * w / (cols * 3), b0 = h / Math.max(1, Math.round(rows * 0.75)); return function (u, v) { var x = Math.abs(u + w - (Math.floor((u + w) / a0) + 0.5) * a0), y = Math.abs(v - (Math.floor(v / b0) + 0.5) * b0), r = Math.max(a0 / 2 - bar * 0.55, 0.8); return Math.max(x - r, y - b0 / 2 + bar * 0.3 + 0.4, x + v - (Math.floor(v / b0) + 1) * b0 + bar * 0.3 + 0.4, Z(u, v - h / 2)); }; }
        if (k === 8) return lattice(grid(function (x, y) { // eight-pointed stars with a small diamond between every four
          var r = Math.min(cw, ch) / 2, a = r * 0.66 * (0.55 + 0.45 * s), e = Math.min(box2(a, a, 0.1)(x, y), at2(box2(a, a, 0.1), 0, 0, 45)(x, y)), X = Math.abs(x) - cw / 2, Y = Math.abs(y) - ch / 2;
          return Math.min(e, (Math.abs(X) + Math.abs(Y) - r * 0.44 * s) * 0.7);
        }));
        if (k === 9) return lattice(function (u, v) { // pointed scales; the lower ones lie in front
          var r = c * 0.62, e = r * 2.1, tall = Math.sqrt((r + e) * (r + e) - e * e), H = tall * 0.5, j0 = Math.floor(v / H);
          for (var j = j0 - 2; j <= j0; j++) { var x = Math.abs(u - (Math.round(u / (2 * r) - (j & 1) * 0.5) + (j & 1) * 0.5) * 2 * r), q = Math.hypot(x + e, v - j * H) - e - r; if (q < 0) return q + bar * 0.95; }
          return 1; });
        if (k === 10) return lattice(function (u, v) { return bar * 0.7 - cells(u + 200, v + 200, c * 0.62, 5, 0.75).d; });
        if (k === 11) { var n = cols * 3, sw = 2 * w / n; return function (u, v) { var x = Math.abs(u + w - (clamp(Math.floor((u + w) / sw), 0, n - 1) + 0.5) * sw), r = sw / 2 * s; return Math.max(x - r, x + Math.abs(v - h / 2) - h / 2); }; }
        var l = [], F;
        if (k === 12) { [[-0.62, 0.02, 0.62], [0.56, 0.02, 0.72], [0, 0.04, 0.94], [-0.3, 0, 0.36], [0.32, 0, 0.4]].forEach(function (t, i) { var H = Math.min(h * t[2], w * 2.1 * t[2]) * (0.75 + 0.25 * s); if (i < 3) l.push(function (x, y) { return tree2(x - t[0] * w, y - t[1] * h, H); }); }); l.push(at2(cut2(disc2(w * 0.2), at2(disc2(w * 0.17), w * 0.09, w * 0.05)), -w * 0.55, h * 0.86)); }
        if (k === 13) { l.push(at2(disc2(w * 0.2), w * 0.5, h * 0.84)); [[-0.35, 0.72, 0.62], [0.42, 0.52, 0.55]].forEach(function (t) { var H = Math.min(h * t[1], w * 2 * t[1]); l.push(cut2(poly2([[(t[0] - t[2]) * w, 0], [(t[0] + t[2]) * w, 0], [t[0] * w, H]]), function (x, y) { var yy = (y - H * 0.62) / H; return Math.abs(yy - 0.05 * Math.abs(((x / w * 5) % 1 + 1) % 1 - 0.5) * 2) * H - 0.8; })); }); }
        if (k === 14) { [[-0.64, 0.46, 0.32], [0, 0.66, 0.32], [0.64, 0.4, 0.32]].forEach(function (t) { var W = w * t[2] * 0.86, H = Math.min(h * t[1], w * 1.8 * t[1]), X = t[0] * w; l.push(cut2(poly2([[X - W, 0], [X + W, 0], [X + W, H * 0.62], [X, H], [X - W, H * 0.62]]), or2(at2(box2(W * 0.62, 0.55, 0.1), X, H * 0.6), at2(box2(0.55, H * 0.32, 0.1), X, H * 0.3)))); }); l.push(at2(star2(5, w * 0.17, w * 0.075), -w * 0.5, h * 0.84)); l.push(at2(star2(5, w * 0.12, w * 0.055), w * 0.55, h * 0.72)); }
        if (k === 15) { var g = w * 0.44 * (0.8 + 0.2 * s); function lancet(x0, r, y0, y1) { return function (x, y) { x -= x0; return Math.max(y0 - y, y < y1 ? Math.abs(x) - r : Math.hypot(Math.abs(x) + r, y - y1) - 2 * r); }; } l.push(lancet(-w * 0.5, g, h * 0.02, h * 0.52), lancet(w * 0.5, g, h * 0.02, h * 0.52)); l.push(at2(fan2(4, ell2([0, w * 0.17], [w * 0.13, w * 0.17])), 0, Math.min(h * 0.86, h * 0.56 + w * 1.05))); }
        if (k === 16) { F = rng(4); l.push(at2(cut2(disc2(w * 0.42), at2(disc2(w * 0.36), w * 0.2, w * 0.1)), -w * 0.1, h * 0.66)); for (i = 0; i < 11; i++) { var R = w * (0.08 + 0.09 * F()) * (0.6 + 0.5 * s), x = (F() * 1.7 - 0.85) * w, y = h * (0.05 + 0.9 * F()); if (Math.hypot(x + w * 0.1, y - h * 0.66) > w * 0.6 && l.every(function (f) { return f(x, y) > R + 1.4; })) l.push(at2(star2(5, R, R * 0.46), x, y, F() * 20)); } }
        if (k === 17) [[-0.6, 0.6], [0, 0.9], [0.6, 0.66]].forEach(function (t) { var H = Math.min(h * t[1], w * 2.3 * t[1]), r = w * 0.25; l.push(at2(or2(poly2([[-r, r * 1.2], [-r * 0.5, r * 0.3], [0, 0], [r * 0.5, r * 0.3], [r, r * 1.2], [r * 0.5, r * 0.85], [0, r * 1.5], [-r * 0.5, r * 0.85]])), t[0] * w, H - r * 1.5)); l.push(at2(box2(0.9, (H - r * 1.5) / 2 - 1.2, 0.4), t[0] * w, (H - r * 1.5) / 2 - 0.8)); l.push(at2(ell2([0, 0], [r * 0.28, r * 0.85]), t[0] * w + r * 0.62, H * 0.24, -32)); });
        F = or2.apply(null, l);
        return function (u, v) { return Math.max(F(u, v), Z(u, v - h / 2)); };
      }
      function lanternDims(p) {
        var N = p.round ? Math.max(4, Math.round(p.sides)) : Math.round(p.sides), H = p.height, seat = p.tealD / 2 + 0.3, half = Math.PI / N, a = p.lean / 100, low = 1, i;
        for (i = 0; i <= 20; i++) low = Math.min(low, bodyAt(p.shape, i / 20, a) / 1);
        var ap = (seat + 1.6 + p.gap + p.wall) / bodyAt(p.shape, 0.02, a); // the tea light has to fit at the bottom
        ap = Math.max(ap, (seat + 1 + p.wall) / low); // and has to go in through the top
        var wide = [], h = H / 80; // never more than about 43 degrees off upright
        for (i = 0; i <= 80; i++) { var r = ap * bodyAt(p.shape, i / 80, a); wide.push(i ? clamp(r, wide[i - 1] - 0.92 * h, wide[i - 1] + 0.92 * h) : r); }
        return { N: N, H: H, seat: seat, half: half, ap: ap, U: p.round ? ap * half : ap * Math.tan(half), at: function (y) { y = clamp(y / h, 0, 80); var i = Math.min(79, Math.floor(y)); return lerp(wide[i], wide[i + 1], y - i); } };
      }
      function ringAt(D, p, r, y, d) { // the body's outline with apothem r, d mm further out
        var o = [], n = p.round ? 96 : D.N * 8, i;
        for (i = 0; i < n; i++) { var a = i / n * TAU, q = r + (d || 0), s; if (!p.round) { s = a - Math.round(a / (2 * D.half)) * 2 * D.half; var k = i % 8, t = Math.tan(D.half) * (k <= 4 ? k / 4 : (k - 8) / 4); a = Math.round(a / (2 * D.half) - (k === 4 ? 0.01 : 0)) * 2 * D.half + Math.atan(t); q = q / Math.cos(Math.atan(t)); } o.push([q * Math.sin(a), y, q * Math.cos(a)]); }
        return o;
      }
      function onWall(D, p, t, side) { // from a flat panel (x along, y up, z out of the wall) to its place on the body
        var th = side * 2 * D.half, c = Math.cos(th), s = Math.sin(th);
        return bend(t, function (u, y, z) { var r = D.at(y), k = r / D.ap, x, w, a; if (p.round) { a = u / D.ap; x = (r + z) * Math.sin(a); w = (r + z) * Math.cos(a); } else { x = u * k; w = r + z; } return [x * c + w * s, y, w * c - x * s]; });
      }
      function bendable(p, t) { if (p.round) t = slices(t, 0, 2.5); return p.shape > 2 ? slices(t, 1, 3) : t; }
      function stampShapes(st) { return st.type === 'text' ? letters(st.text, st.size) : cutout(sign(SIGN_NAMES.indexOf(st.type), st.size / 2), [-st.size * 0.6, -st.size * 0.6], [st.size * 0.6, st.size * 0.6], 0.35); }
      function stampSpot(st, D, p) { // where a stamp ends up, kept on its panel
        var s = stampShapes(st), w = 0, h = 0; s.forEach(function (q) { q.outer.forEach(function (c) { w = Math.max(w, Math.abs(c[0])); h = Math.max(h, Math.abs(c[1])); }); });
        if (!w) return null;
        var room = D.U * 0.92 - 1.5, k = Math.min(1, room / w); w *= k; h *= k;
        return { k: k, w: w, h: h, u: clamp(st.u, w - room, room - w), y: clamp(st.y, p.base + h + 2, D.H - h - 3), s: s };
      }
      function buildLantern(p, draft) {
        var M = new Model(), D = lanternDims(p), H = D.H, N = D.N, w = p.wall, b = p.base, roof = p.top > 2, wallC = tint(p.cWall, C.porcelain), frameC = tint(p.cFrame, C.walnut), roofC = tint(p.cRoof, p.cFrame < 0 ? C.terracotta : p.cFrame), stamps = [];
        try { stamps = p.stamps ? JSON.parse(p.stamps) : []; } catch (e) { stamps = []; }
        var id = [p.shape, p.round, N, H, D.ap, p.lean, w, b].join();
        // Base: a plate with a seat for the tea light and a hole to push it out
        M.add('base', 'body', frameC, keep('base' + id + D.seat, function () {
          var R0 = D.at(0), hole = Math.max(4, Math.min(D.seat - 7, 11)), n = p.round ? 96 : N * 8;
          function c(r, y) { var o = []; for (var i = 0; i < n; i++) { var a = i / n * TAU; o.push([r * Math.sin(a), y, r * Math.cos(a)]); } return o; }
          return merge([tubeOf([ringAt(D, p, R0, 0, 1.4), ringAt(D, p, R0, 1, 2.4), ringAt(D, p, R0, b, 2.4), ringAt(D, p, R0, b + 1.2, 1.2), ringAt(D, p, R0, b + 1.2, -0.4), ringAt(D, p, R0, b, -w - 0.3), c(hole, b), c(hole, 0)]),
            tubeOf([c(D.seat + 1.6, b - 0.4), c(D.seat + 1.6, b + 2.6), c(D.seat + 1.2, b + 3), c(D.seat + 0.5, b + 3), c(D.seat, b + 2.5), c(D.seat, b - 0.4)])]);
        }));
        // Panels
        var f = p.frame, zw = D.U - f * (p.round ? 0.55 : 1), z0 = b + 1.2 + f * 0.6, z1 = H - f - (p.top === 2 ? 8 : p.top ? 5 : 1), teeth = p.top === 2, holes = openings(p.pattern, Math.max(zw, 3), Math.max(z1 - z0, 8), Math.round(p.cols), Math.round(p.rows), p.fill / 100);
        // Every opening a stamp touches is closed completely: half an opening would leave a flat roof that sags.
        function underStamps(mine) {
          var c = 0.5, nu = Math.ceil(2 * D.U / c) + 1, nv = Math.ceil(H / c) + 1, seen = new Uint8Array(nu * nv), todo = [], i, j, k;
          for (j = 0; j < nv; j++) for (i = 0; i < nu; i++) {
            var u = i * c - D.U, v = j * c;
            if (holes(u, v - z0) < 0 && mine.some(function (q) { return Math.abs(u - q.u) < q.w + 1.9 && Math.abs(v - q.y) < q.h + 1.9; })) { seen[j * nu + i] = 1; todo.push(j * nu + i); }
          }
          while (todo.length) {
            k = todo.pop(); i = k % nu; j = (k - i) / nu;
            [[i - 1, j], [i + 1, j], [i, j - 1], [i, j + 1]].forEach(function (n) {
              var m = n[1] * nu + n[0];
              if (n[0] >= 0 && n[0] < nu && n[1] >= 0 && n[1] < nv && !seen[m] && holes(n[0] * c - D.U, n[1] * c - z0) < 0) { seen[m] = 1; todo.push(m); }
            });
          }
          return function (u, v) {
            var a = Math.round((u + D.U) / c), b = Math.round(v / c), x, y;
            for (y = Math.max(0, b - 1); y <= Math.min(nv - 1, b + 1); y++) for (x = Math.max(0, a - 1); x <= Math.min(nu - 1, a + 1); x++) if (seen[y * nu + x]) return true;
            return false;
          };
        }
        function panel(mine) {
          var U = D.U + (p.round ? 0.06 : 0), closed = mine.length ? underStamps(mine) : null;
          return bendable(p, upright(prism(cutout(function (u, v) {
            var hole = holes(u, v - z0);
            if (closed && closed(u, v)) hole = Math.max(hole, 1.3);
            var top = teeth && Math.abs(((u + D.U) / (D.U * 2 / 3) % 1 + 1) % 1 - 0.5) > 0.27 ? H - 5 : H;
            return Math.max(Math.abs(u) - U, b - 0.4 - v, v - top, -hole);
          }, [-U, b - 0.4], [U, H], draft ? 0.9 : 0.5, { carve: 0.78, exact: true, tol: 0.035 }), 0, w), -w));
        }
        var plainPanel = keep(['panel', id, p.pattern, p.cols, p.rows, p.fill, f, p.top === 2, z1, draft].join(), function () { return panel([]); });
        for (var i = 0; i < N; i++) (function (i) {
          var mine = stamps.filter(function (s) { return ((s.side % N) + N) % N === i; }), spots = mine.map(function (s) { return stampSpot(s, D, p); }).filter(Boolean);
          M.add('wall' + i, 'body', wallC, keep(['wall', id, i, JSON.stringify(mine), p.pattern, p.cols, p.rows, p.fill, f, p.top === 2, z1, draft].join(), function () { return onWall(D, p, spots.length ? panel(spots) : plainPanel, i); }));
          spots.forEach(function (q, j) { M.add('stamp' + i + '_' + j, 'body', tint(p.cStamp, C.brass), onWall(D, p, bendable(p, upright(prism(moved(q.s.map(function (s) { function g(l) { return l.map(function (c) { return [c[0] * q.k, c[1] * q.k]; }); } return { outer: g(s.outer), holes: s.holes.map(g) }; }), q.u, q.y), 0, mine[j].raise + 0.7, 0.4), -0.7)), i)); });
        })(i);
        // Corner posts hide the joints between flat panels; on a round body they are slim ribs
        M.add('posts', 'body', p.round ? wallC : frameC, keep(['posts', id, p.top].join(), function () {
          var l = [], cs = p.round ? 1 : Math.cos(D.half), sink = p.round ? w * 0.5 : w * 0.45, r = p.round ? w * 0.5 + 0.35 : w * 0.62 + 0.9, top = H + (p.top === 2 ? 1.5 : roof ? -0.02 : 0.6);
          for (var i = 0; i < N; i++) {
            var a = (2 * i + 1) * D.half, rows = [], m = p.shape > 2 ? 24 : 1;
            for (var j = 0; j <= m; j++) { var y = lerp(b - 0.5, top - 0.8, j / m), q = (D.at(y) - sink) / cs; rows.push(circle(r, 16).map(function (c) { return [q * Math.sin(a) + c[0], y, q * Math.cos(a) - c[1]]; })); }
            q = (D.at(top) - sink) / cs; rows.push(circle(r - 0.7, 16).map(function (c) { return [q * Math.sin(a) + c[0], top, q * Math.cos(a) - c[1]]; }));
            l.push(outward(loft(rows)));
          }
          return merge(l);
        }));
        var T = D.at(H);
        if (p.top === 1 || roof) M.add('rim', 'body', frameC, keep(['rim', id, p.top].join(), function () { return tubeOf([ringAt(D, p, D.at(H - 5), H - 5, -w * 0.6), ringAt(D, p, D.at(H - 5), H - 5, 0.05), ringAt(D, p, Math.min(T, D.at(H - 5) + 1.2), H - 2, 1.7), ringAt(D, p, T, H - 0.05, 1.7), ringAt(D, p, T, H + 0.55, 1.1), ringAt(D, p, T, H + 0.55, -w * 0.6)]); }));
        if (roof) {
          var tol = p.fit, inR = T + 1.7 + tol, y1 = H - 1.6, drop = p.top === 4 ? 1 : 1, wall = 2, apex = inR + 4;
          M.add('roof', 'roof', roofC, keep(['roof', id, p.top, tol].join(), function () {
            var out = [], inn = [], y, top = inR * 1.09 + 5.6 + (p.top === 4 ? inR * 0.25 : p.top === 5 ? inR * 0.55 : 0), n = 40;
            function skin(y) { // how far the inside is from the middle at this height
              var r = Math.min(inR, inR - (y - 3.2) * 0.92); return r < 4 ? 4 - (4 - r) * 0.6 : r; // a steeper tip, where the walls meet
            }
            if (p.top === 5) { // bulges out, then draws in to a point
              var prof = curve([[inR + wall, 0, 1], [inR + wall, 2.4, 1], [inR * 1.12 + wall, inR * 0.34 + 2], [inR * 0.92 + wall, inR * 0.9 + 2], [inR * 0.32 + wall, inR * 1.45 + 2], [2.6, inR * 1.95 + 3]], 1.6), last = inR;
              prof.forEach(function (q, i) { var r = q[0]; if (i) r = Math.min(r, out[i - 1][0] + 0.85 * (q[1] - out[i - 1][1])); out.push([r, q[1]]); });
              out.forEach(function (q, i) { var thin = q[0]; for (var j = i; j < out.length && out[j][1] < q[1] + 3; j++) thin = Math.min(thin, out[j][0]); var r = q[1] <= 3.4 ? inR : Math.min(thin - wall * 1.25, last + (i ? q[1] - out[i - 1][1] : 0)), low = last - (i ? 0.95 * (q[1] - out[i - 1][1]) : 0); if (q[1] > 3.4) r = Math.max(r, low); last = r; if (r > 0.8 && r < thin - 1.2) inn.push([r, q[1]]); });
              top = out[out.length - 1][1];
            } else {
              out.push([inR + 5.2, 0], [inR + 6, 0.8], [inR + 6, 2]);
              for (var i = 1; i <= n; i++) { y = 2 + (top - 2) * i / n; var s = i / n, fan = p.top === 4 ? (inR + 6) * Math.pow(1 - s, 1.7) : (inR + 6) * (1 - s); out.push([Math.max(fan, skin(y) + wall * 1.3, 2.6), y]); }
              inn.push([inR, 0], [inR, 3.2]); for (y = 4.2; skin(y) > 0.5; y += 0.5) inn.push([skin(y), y]);
            }
            M.L.roofTop = top;
            var rings = out.map(function (q) { return ringAt(D, p, q[0], q[1]); }); inn.reverse().forEach(function (q) { rings.push(ringAt(D, p, q[0], q[1])); });
            var tip = inn[0], a = rings.slice(0, out.length), c = rings.slice(out.length);
            return outward(loft([ringAt(D, p, 0.02, tip[1] + 0.9)].concat(c).concat(a).concat([ringAt(D, p, 0.02, top)])));
          }));
          apex = p.top === 5 ? inR * 1.95 + 3 : inR * 1.09 + 5.6 + (p.top === 4 ? inR * 0.25 : 0);
          var S = clamp(inR * 0.2, 5, 9);
          M.add('knob', 'roof', frameC, keep(['knob', id, p.top, p.handle, tol].join(), function () {
            if (p.handle === 0) return shift(lathe(curve([[2.6, -1.5, 1], [2.2, 0.4, 1], [S * 0.72, S * 0.85], [S * 0.74, S * 1.35], [S * 0.3, S * 1.95], [0.4, S * 2.2, 1]], 0.7), 40), [0, apex, 0]);
            var g = p.handle === 1 ? cut2(at2(disc2(S * 1.25), 0, S * 1.2), at2(disc2(S * 0.72), 0, S * 1.25)) : p.handle === 2 ? or2(at2(star2(5, S * 1.35, S * 0.62), 0, S * 1.6), at2(box2(2.4, S * 0.6, 0.2), 0, S * 0.6)) : at2(heart2(S * 1.1), 0, S * 1.1);
            return shift(upright(prism(cutout(or2(g, at2(box2(2.4, 2, 0.2), 0, 0)), [-S * 1.6, -1.8], [S * 1.6, S * 3], 0.35, { prop: 1 }), 0, 4, 0.5), -2), [0, apex, 0]);
          }));
          var beside = (D.at(0) + D.ap) / 2 * 1.05 + inR + 16;
          M.L.print = { roof: [[beside + (p.round ? 0 : inR * (1 / Math.cos(D.half) - 1)), 0, 0]] };
          M.entries.forEach(function (e) { if (e.bone === 'roof') e.tris = shift(e.tris, [0, y1, 0]); });
          M.L.print.roof[0][1] = -y1;
        } else M.L.print = {};
        M.L.glow = [b + 9, D.seat]; M.L.p = { p: p, D: { ap: D.ap, U: D.U } };
        return M;
      }
//#page
      // -----------------------------------------------------------------------
      // The page: tap to light it, a Stamps tab for words and signs on the walls
      // -----------------------------------------------------------------------
      var light = { want: 0, open: 0, base: null }, now = null, stampKind = 'text', stampWords = 'HOME', countStamps = null;
      function flick(bone) { if (bone === 'roof') Stage.play('hop', ['roof']); if (!Stage.lively()) return false; light.want = 1 - light.want; Stage.knock(light.want ? [660, 880] : [440, 330]); return true; }
      function lampOff() { var e = Stage.env(); if (light.base === null || !e) return; e.hemi.intensity = light.base; e.modelGroup.children.forEach(function (m) { if (m.material && m.material.emissive) m.material.emissive.setRGB(0, 0, 0); }); }
      function glow(B, t, dt, rig) { // only for show
        now = rig;
        var k = light.want - light.open, busy = Math.abs(k) > 0.002, e = Stage.env();
        light.open = busy ? light.open + clamp(k, -dt * 3, dt * 2) : light.want;
        if (light.base === null) light.base = e.hemi.intensity;
        var y = rig.L.glow[0], r = rig.L.glow[1], G = showOnly(['led', y, r].join(), function (G, T) {
          var c = plain(T, new T.CylinderGeometry(r - 0.5, r - 0.5, 14, 48), '#fffaf0'); c.position.y = y - 2; G.add(c);
          var f = plain(T, new T.SphereGeometry(4.2, 20, 16), '#ffb648', { emissive: '#ff9a2e' }); f.scale.y = 1.9; f.position.y = y + 10; G.add(f);
          var l = new T.PointLight('#ffb765', 0, rig.span * 9, 1.4); l.position.y = y + 16; G.add(l); G.userData.l = l; G.userData.f = f;
        });
        G.visible = true; G.position.set(rig.off[0], 0, rig.off[2]);
        var q = light.open * (light.want && !busy ? 0.93 + 0.05 * Math.sin(t * 9) + 0.03 * Math.sin(t * 23) : 1);
        G.userData.l.intensity = 2.6 * q; G.userData.f.material.emissiveIntensity = q; e.hemi.intensity = light.base * (1 - 0.5 * light.open);
        e.modelGroup.children.forEach(function (m) { if (m.material && m.material.emissive && /^(wall|stamp)/.test(m.name)) { m.material.emissive.setRGB(0.42 * q, 0.2 * q, 0.05 * q); } });
        return busy || light.want === 1;
      }
      (function () { var was = Stage.frame; Stage.frame = function () { var r = was(), G = Stage.env() && Stage.props(); if (G && !G.visible) lampOff(); return r; }; })();
      function stampList(api) { try { return api.params.stamps ? JSON.parse(api.params.stamps) : []; } catch (e) { return []; } }
      function setStamps(api, l) { api.setParams({ stamps: l.length ? JSON.stringify(l) : '' }); if (countStamps) countStamps(); }
      function wallSpot(hit, p) { // which panel was tapped, and where on it
        if (!hit || !now || !/^(wall|stamp|posts)/.test(hit.meshName || '')) return null;
        var D = lanternDims(p), c = Stage.env().camera.position, x, y, z, a, side, d;
        for (var i = 0; i <= 400; i++) { // from the eye towards the tap, up to the outside: a tap can go through an opening and land on the far wall
          var q = i / 400; x = lerp(c.x, hit.point.x, q) - now.off[0]; y = lerp(c.y, hit.point.y, q); z = lerp(c.z, hit.point.z, q) - now.off[2];
          a = Math.atan2(x, z); side = Math.round(a / (2 * D.half)); d = a - side * 2 * D.half;
          if (y < D.H && Math.hypot(x, z) * (p.round ? 1 : Math.cos(d)) <= D.at(y) + 0.6) break;
        }
        if (y < p.base) return null;
        return { side: ((side % D.N) + D.N) % D.N, u: p.round ? d * D.ap : Math.tan(d) * D.ap, y: y };
      }
      var stampTab = { id: 'stamp', label: 'Stamps', hint: 'Tap a wall to put the stamp there',
        mount: function (container, api) {
          function el(tag, cls, text, on) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; if (tag === 'button') n.type = 'button'; if (on) n.addEventListener('click', on); return n; }
          var row = el('div', 'mm-dress-row'), input = el('input', 'home-text'), cards = [], note = el('p', 'mm-note'), acts = el('div', 'mm-dress-actions');
          function picture(shapes) { // the outline drawn on a card
            var c = document.createElement('canvas'), x = c.getContext('2d'), m = 1; c.width = c.height = 120;
            shapes.forEach(function (s) { s.outer.forEach(function (q) { m = Math.max(m, Math.abs(q[0]), Math.abs(q[1])); }); });
            x.translate(60, 60); x.scale(46 / m, -46 / m); x.fillStyle = '#3f6b52'; x.beginPath();
            shapes.forEach(function (s) { [s.outer].concat(s.holes).forEach(function (l) { l.forEach(function (q, i) { x[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); x.closePath(); }); });
            x.fill('evenodd'); return c.toDataURL();
          }
          container.appendChild(el('span', 'mm-dress-label', 'Stamp (tap a wall to place it)'));
          [['text', 'Words', letters('Abc', 20)]].concat(SIGN_NAMES.map(function (n, i) { return [n, n, cutout(sign(i, 10), [-12, -12], [12, 12], 0.4)]; })).forEach(function (s) {
            var b = el('button', 'mm-dress-card', '', function () { stampKind = s[0]; cards.forEach(function (c) { c.setAttribute('aria-pressed', String(c === b)); }); input.hidden = stampKind !== 'text'; }), i = el('i', 'mm-dress-pic');
            i.style.backgroundImage = 'url(' + picture(s[2]) + ')'; i.style.backgroundSize = 'contain'; b.appendChild(i); b.appendChild(el('span', '', s[1])); b.setAttribute('aria-pressed', String(s[0] === stampKind)); cards.push(b); row.appendChild(b);
          });
          container.appendChild(row);
          input.type = 'text'; input.maxLength = 12; input.value = stampWords; input.setAttribute('aria-label', 'Stamp words'); input.addEventListener('input', function () { stampWords = input.value; }); container.appendChild(input);
          container.appendChild(note);
          acts.appendChild(el('button', 'mm-btn', 'Undo last stamp', function () { setStamps(api, stampList(api).slice(0, -1)); })); acts.appendChild(el('button', 'mm-btn', 'Clear stamps', function () { setStamps(api, []); })); container.appendChild(acts);
          countStamps = function () { var n = stampList(api).length; note.textContent = (n === 1 ? '1 stamp' : n + ' stamps') + ' placed. Cut-outs that a stamp touches are closed, and long words shrink to fit the wall.'; };
          countStamps();
        },
        onPick: function (hit, api) {
          var s = wallSpot(hit, api.params);
          if (!s) { api.toast('Tap the outside of a lantern wall to place a stamp'); return; }
          if (stampKind === 'text' && !stampWords.trim()) { api.toast('Type some words first'); return; }
          setStamps(api, stampList(api).concat([Object.assign(s, { type: stampKind, text: stampWords, size: api.params.stampSize, raise: api.params.stampRaise })]));
        } };
      var BASE = { shape: 0, round: 0, lean: 50, sides: 6, height: 90, tealD: 38, gap: 7, wall: 2.4, base: 3, pattern: 0, cols: 1, rows: 3, fill: 86, frame: 4, top: 1, handle: 0, fit: 0.4, stamps: '', cWall: -1, cFrame: -1, cRoof: -1, cStamp: -1 };
      function look(label, v) { return { label: label, values: Object.assign({}, BASE, v) }; }
      function roofed(p) { return p.top > 2; }
      function lattice(p) { return p.pattern < 12; }
      window.MM_GENERATOR = tabletopPage({
        build: buildLantern, code: 'MM-058', category: 'HOME // LIGHTING', title: 'Tea Light Lantern', fileName: 'Tea_Light_Lantern', minFrame: 110, tilt: 14, view: [24, 18], table: 1.7, plate: true, openGroups: ['Body'], hint: 'Tap the lantern to light it', idle: ['swell'], confetti: ['star', 'spark'],
        partNames: (function () { var o = { base: 'Base and tea light seat', posts: 'Corner posts', rim: 'Rim', roof: 'Roof', knob: 'Knob' }; for (var i = 0; i < 12; i++) { o['wall' + i] = 'Wall ' + (i + 1); for (var j = 0; j < 6; j++) o['stamp' + i + '_' + j] = 'Stamp on wall ' + (i + 1); } return o; })(),
        parameters: [
          choice('Body', 'shape', 'Body', BODIES), choice('Body', 'round', 'Sides', ROUND), slider('Body', 'sides', 'Number of panels', '', 3, 12, 1, 6), slider('Body', 'height', 'Height', ' mm', 50, 160, 1, 90), slider('Body', 'lean', 'How strongly the body is shaped', '%', 10, 100, 5, 50, { showIf: function (p) { return p.shape > 0; } }), slider('Body', 'tealD', 'Tea light width (measure yours)', ' mm', 30, 50, 0.5, 38), slider('Body', 'gap', 'Space around the tea light', ' mm', 3, 20, 1, 7), slider('Body', 'wall', 'Wall thickness', ' mm', 1.6, 4, 0.2, 2.4), slider('Body', 'base', 'Base thickness', ' mm', 2, 6, 0.5, 3),
          choice('Cut-outs', 'pattern', 'Cut-outs', PIERCED), slider('Cut-outs', 'cols', 'Columns on each panel', '', 1, 4, 1, 1, { showIf: lattice }), slider('Cut-outs', 'rows', 'Rows', '', 1, 8, 1, 3, { showIf: lattice }), slider('Cut-outs', 'fill', 'Opening size', '%', 40, 95, 1, 86), slider('Cut-outs', 'frame', 'Solid frame around the cut-outs', ' mm', 3, 12, 0.5, 4),
          choice('Top', 'top', 'Top', TOPS, 1), choice('Top', 'handle', 'Knob on the roof', KNOBS, 0, { showIf: roofed }), slider('Top', 'fit', 'Roof clearance', ' mm', 0.2, 1, 0.05, 0.4, { showIf: roofed }),
          slider('Stamp', 'stampSize', 'Stamp height', ' mm', 6, 50, 1, 14, { tab: 'stamp' }), slider('Stamp', 'stampRaise', 'Stands out from the wall by (over 1 mm may sag)', ' mm', 0.6, 3, 0.1, 0.8, { tab: 'stamp' })
        ],
        looks: [
          look('Starry hexagon', { cFrame: C.navy }), look('Moroccan palace', { shape: 0, sides: 8, height: 110, pattern: 8, cols: 1, rows: 5, top: 5, cWall: C.brass, cFrame: C.teal, cRoof: C.teal, handle: 1 }), look('Pine cabin', { sides: 4, pattern: 12, height: 80, gap: 10, top: 3, cWall: C.oak, cFrame: C.walnut, cRoof: C.fern, handle: 2 }), look('Japanese andon', { sides: 4, pattern: 7, cols: 2, rows: 4, height: 110, top: 1, cWall: C.linen, cFrame: C.charcoal }),
          look('Pagoda', { shape: 1, lean: 40, sides: 6, pattern: 7, cols: 1, rows: 4, height: 90, top: 4, cWall: C.poppy, cFrame: C.charcoal, cRoof: C.charcoal }), look('Castle tower', { round: 1, sides: 6, pattern: 15, height: 100, top: 2, cWall: C.slate }), look('Honeycomb drum', { round: 1, sides: 6, pattern: 6, cols: 2, rows: 5, top: 0, cWall: C.honey, cFrame: C.oak }), look('Mountain night', { sides: 5, pattern: 13, height: 95, cWall: C.navy, cFrame: C.sky }),
          look('Little village', { sides: 6, pattern: 14, height: 80, gap: 10, top: 3, cWall: C.porcelain, cFrame: C.poppy, cRoof: C.poppy }), look('Sweetheart', { shape: 3, round: 1, sides: 6, pattern: 1, cols: 1, rows: 3, cWall: C.blush, cFrame: C.wine }), look('Leafy globe', { shape: 5, round: 1, sides: 7, pattern: 2, rows: 4, height: 90, top: 0, cWall: C.sage, cFrame: C.fern }), look('Teal feathers', { round: 1, sides: 5, pattern: 9, cols: 2, rows: 5, top: 1, cWall: C.teal, cFrame: C.snow }),
          look('Tulip garden', { sides: 5, pattern: 17, height: 85, shape: 2, lean: 40, cWall: C.lavender === undefined ? C.lilac : C.lavender, cFrame: C.fern }), look('Moon and stars', { round: 1, sides: 4, pattern: 16, height: 100, gap: 9, top: 5, cWall: C.midnight, cFrame: C.brass, cRoof: C.brass, handle: 2 }), look('River pebbles', { shape: 4, round: 1, sides: 5, pattern: 10, cols: 2, rows: 5, height: 100, cWall: C.linen, cFrame: C.slate }), look('Modern slats', { round: 1, sides: 8, pattern: 11, fill: 60, height: 110, top: 1, cWall: C.charcoal, cFrame: C.copper })
        ],
        cats: [
          { key: 'pattern', label: 'Cut-outs', items: PIERCED, with: function (i) { return { sides: 4, cols: 2, rows: 4, gap: 8, cWall: [C.navy, C.wine, C.fern, C.teal, C.cobalt, C.plum, C.honey, C.linen, C.teal, C.cobalt, C.slate, C.charcoal, C.fern, C.navy, C.terracotta, C.slate, C.midnight, C.plum][i] }; }, view: [0, 6], only: /^(wall0|posts|rim)$/ }, { key: 'shape', label: 'Body', items: BODIES, with: { lean: 80, round: 1, pattern: 4, rows: 4 } }, { key: 'round', label: 'Sides', items: ROUND, view: [24, 40] }, { key: 'top', label: 'Top', items: TOPS },
          { key: 'handle', label: 'Knob', items: KNOBS, show: roofed, with: { top: 3 }, only: /^(roof|knob)/, view: [20, 12] }
        ],
        paints: [['Walls', 'cWall'], ['Base, posts and rim', 'cFrame'], ['Roof', 'cRoof'], ['Stamps', 'cStamp']], own: function (p, k) { return { cWall: C.porcelain, cFrame: C.walnut, cRoof: p.cFrame < 0 ? C.terracotta : p.cFrame, cStamp: C.brass }[k]; },
        react: { pattern: ['spin', /body/, ['star']], top: ['drop', /roof/, ['spark']], handle: ['hop', /roof/, ['star']], shape: ['swell'], stamps: ['wobble', /body/, ['spark']] },
        tap: flick, tick: glow,
        surprise: function (v) { return { sides: 4 + Math.floor(Math.random() * 5), cols: 1 + Math.floor(Math.random() * 2), rows: 3 + Math.floor(Math.random() * 3), fill: 70 + Math.floor(Math.random() * 25) }; },
        extra: { coloredTabs: ['styles', 'stamp'], exportWarning: {
          title: 'Fire safety warning',
          paragraphs: [
            'This lantern is made for battery powered LED (electric) tea lights only. Never put a real candle, tea light or any flame inside it: common filaments such as PLA soften at around 55 to 60 C and can melt, drip and burn.',
            'Use only LED tea lights that match the width you set. Keep the lantern away from heaters, ovens, hot lamps and sunny car windows. Do not leave it near curtains or paper. Replace swollen or leaking batteries, keep button batteries away from small children, and follow the instructions that came with your LED lights.'
          ],
          agree: 'I understand this lantern is for electric tea lights only.'
        } }
      });
      window.MM_GENERATOR.tabs.push(stampTab);
      window.MM_GENERATOR.presets.push({ label: 'Stamped lantern', values: Object.assign({}, BASE, { pattern: 3, cols: 2, rows: 4, stamps: JSON.stringify([{ type: 'text', text: 'HOME', size: 14, raise: 0.8, side: 0, u: 0, y: 48 }, { type: 'Heart', size: 16, raise: 0.8, side: 1, u: 0, y: 48 }]) }) });
