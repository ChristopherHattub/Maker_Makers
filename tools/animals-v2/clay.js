      // =======================================================================
      // Clay (source: tools/animals-v2/clay.js): the figure the Sculpt tab works on. The pieces of an animal, wherever they were moved to, and the
      // shapes the visitor added melt into one closed skin. Colours are cut into that skin, so there are no seams to sculpt across.
      // p.clay, made by shared/sculpt.js: { off: where the figure stands, or null, props: fill overhangs, xf: { piece: matrix }, del: { piece: 1 },
      //   soft: { piece: how softly it melts in }, add: [{ id, kind, of }], links: [[piece, from, to, radius, radius, two points that bend the way]] }
      // A matrix is 12 numbers, three rows of a 3 x 4 matrix, in the units of the animal's own drawing.
      // =======================================================================
      function xfInverse(m) {
        var a = m[0], b = m[1], c = m[2], d = m[4], e = m[5], f = m[6], g = m[8], h = m[9], i = m[10], A = e * i - f * h, B = f * g - d * i, C = d * h - e * g, D = 1 / (a * A + b * B + c * C);
        var r = [A * D, (c * h - b * i) * D, (b * f - c * e) * D, 0, B * D, (a * i - c * g) * D, (c * d - a * f) * D, 0, C * D, (b * g - a * h) * D, (a * e - b * d) * D, 0];
        for (var k = 0; k < 12; k += 4) r[k + 3] = -(r[k] * m[3] + r[k + 1] * m[7] + r[k + 2] * m[11]);
        return r;
      }
      function xfAt(m, x, y, z) { return [m[0] * x + m[1] * y + m[2] * z + m[3], m[4] * x + m[5] * y + m[6] * z + m[7], m[8] * x + m[9] * y + m[10] * z + m[11]]; }
      function xfShape(f, m) { // the shape f, carried along by the matrix m
        if (!m) return f;
        var n = xfInverse(m), s = Math.min(Math.hypot(m[0], m[4], m[8]), Math.hypot(m[1], m[5], m[9]), Math.hypot(m[2], m[6], m[10]));
        return function (x, y, z) { return f(n[0] * x + n[1] * y + n[2] * z + n[3], n[4] * x + n[5] * y + n[6] * z + n[7], n[8] * x + n[9] * y + n[10] * z + n[11]) * s; };
      }
      // The shapes that can be added: drawn standing on the skin at 0 with y pointing outward, the same on both sides of x. [shape, box, colour key or null, melt, where a second, darker colour goes]
      var CLAY_KINDS = {
        ball: [ball([0, 2, 0], 6), [[-7, -5, -7], [7, 9, 7]], null, 3],
        limb: [rope([[0, -3, 0, 5], [0, 8, 0, 4.4], [0, 17, 0, 3.8]]), [[-6, -9, -6], [6, 22, 6]], null, 4],
        horn: [rope(curve([[0, -2, 0, 3.4], [0, 5, -0.8, 2.8], [0, 11, -4, 1.9], [0, 15.4, -9, 0.7]], 4)), [[-4, -6, -11], [4, 17, 4]], 'bone', 1.4],
        spike: [rope([[0, -2, 0, 3.2], [0, 3, 0, 2.3], [0, 10, 0, 0.6]]), [[-4, -6, -4], [4, 11.4, 4]], 'plate', 1.4],
        plate: [function (g) { return function (x, y, z) { return g(z, y, x); }; }(slab(grow2(poly2([[-5, -3], [5, -3], [4.4, 3], [-1, 10], [-4.6, 3]]), 0.8), 1.5, 1.2)), [[-3, -5, -7], [3, 12, 7]], 'plate', 1.2],
        claw: [rope([[0, -1.4, 0, 2], [0, 2.4, 0.8, 1.6], [0, 5, 3, 0.6]]), [[-3, -4, -3], [3, 6.4, 4.6]], 'bone', 0.8],
        wing: function () { // a bat's wing: arm, thumb claw and four long fingers, with a thin skin that billows between them
          function bow(y, z) { // how far the wing bends out of its plane: the whole of it a little, the skin between two fingers more
            var u = y - 30, v = 5 - z, a = Math.atan2(v, u), r = Math.sqrt(u * u + v * v), b = 0, i;
            if (a < -1.6) a += TAU;
            for (i = 0; i < 5; i++) if (a > rays[i] && a < rays[i + 1]) b = 2.6 * Math.sin(Math.PI * (a - rays[i]) / (rays[i + 1] - rays[i])) * Math.min(1, r / 26);
            return b - 0.0022 * y * y;
          }
          var rays = [0.2, 0.77, 1.19, 1.55, 2.02, 2.5], wrist = [0, 30, 5, 2.7];
          var arm = rope(curve([[0, -4, 0, 5.4], [0, 6, -3, 4.2], [0, 16, -6, 3.1], [0, 24, 0, 2.8], wrist], 4)), thumb = rope(curve([[0, 30, 5, 2.4], [0, 34, 10, 1.7], [0, 35, 15, 0.7]], 3));
          var fingers = [[[0, 48, 5.6, 2], [0, 68, -4, 0.8]], [[0, 47, -9, 1.9], [0, 64, -29, 0.8]], [[0, 40, -18, 1.8], [0, 49, -46, 0.8]], [[0, 32, -20, 1.7], [0, 31, -52, 0.8]]].map(function (q) { return rope(curve([wrist].concat(q), 6)); });
          var web = poly2([[0, 6], [-6, 16], [0, 24], [5, 30], [6.4, 40], [5, 50], [1, 59], [-4, 67], [-9.4, 60.4], [-18, 58.4], [-28.6, 63], [-29.6, 55.4], [-35, 49.6], [-45, 48.6], [-41, 42], [-42.4, 36], [-50.6, 31], [-41, 24.6], [-35, 16], [-33, 6], [-26, 0], [-12, -3], [0, -3]]);
          function bones(x, y, z) { var d = Math.min(arm(x, y, z), thumb(x, y, z)); for (var i = 0; i < 4; i++) d = Math.min(d, fingers[i](x, y, z)); return d; }
          return [function (x, y, z) {
            x -= bow(y, z);
            var w = web(z, y), e = Math.abs(x) - 0.8;
            return smin(Math.max(w, e, (w + e) * 0.71 + 0.4) * 0.8, bones(x, y, z), 1.8);
          }, [[-14, -9, -54], [8, 70, 17]], 'plate', 2.4, function (x, y, z) { x -= bow(y, z); return Math.max(web(z, y) + 0.9, 0.7 - bones(x, y, z), Math.abs(x) - 3); }];
        }()
      };
      CLAY_KINDS.fin = [function (g) { return function (x, y, z) { return g(z, y, x); }; }(slab(grow2(poly2([[5, -3], [3.4, 5], [-1, 12], [-3.4, 8.4], [-8, 10], [-8, 5.4], [-12, 4], [-8, -3]]), 0.7), 1.3, 1)), [[-3, -5, -14], [3, 14, 7]], 'plate', 1.4];
      // Where a piece grows out of another: the point deepest inside both, and how deep that is.
      function rootOf2(f, g, box) {
        var best = BIG, at = [0, 0, 0], s = 3, i;
        function look(lo, hi, s) { for (var x = lo[0]; x <= hi[0]; x += s) for (var y = Math.max(lo[1], 0); y <= hi[1]; y += s) for (var z = lo[2]; z <= hi[2]; z += s) { var d = Math.max(f(x, y, z), g(x, y, z)); if (d < best) { best = d; at = [x, y, z]; } } }
        look(box[0], box[1], s);
        for (i = 0; i < 2; i++) { var c = at.slice(); look(c.map(function (v) { return v - s; }), c.map(function (v) { return v + s; }), s / 3); s /= 3; }
        if (f(0, at[1], at[2]) <= best + 0.4 && g(0, at[1], at[2]) <= best + 0.4) at[0] = 0; // a piece in the middle turns about the middle
        return { p: at, r: Math.max(-best, 1) };
      }
      var clayMemo = new Map();
      function remember(key, make) {
        var v = clayMemo.get(key);
        if (v) clayMemo.delete(key); else v = make();
        clayMemo.set(key, v);
        if (clayMemo.size > 160) clayMemo.delete(clayMemo.keys().next().value);
        return v;
      }
      // One shape sampled on the lattice all clay shares: { a: first node, n: nodes, v }.
      function clayField(it, c) {
        return remember('f|' + c + '|' + it.key, function () {
          var lo = [BIG, BIG, BIG], hi = [-BIG, -BIG, -BIG], pad = it.k + 3 * c, i, q, j, k;
          for (i = 0; i < 8; i++) {
            q = [it.box[i & 1][0], it.box[i >> 1 & 1][1], it.box[i >> 2 & 1][2]]; if (it.m) q = xfAt(it.m, q[0], q[1], q[2]);
            for (j = 0; j < 3; j++) { lo[j] = Math.min(lo[j], q[j] - pad); hi[j] = Math.max(hi[j], q[j] + pad); }
          }
          // printer axes: x, -z, y
          var a = [Math.floor(lo[0] / c), Math.floor(-hi[2] / c), Math.max(Math.floor(lo[1] / c), 0)], b = [Math.ceil(hi[0] / c), Math.ceil(-lo[2] / c), Math.max(Math.ceil(hi[1] / c), 1)];
          var n = [b[0] - a[0] + 1, b[1] - a[1] + 1, b[2] - a[2] + 1], v = new Float32Array(n[0] * n[1] * n[2]), f = it.f, B = 5, far = c * 6.5 + it.k;
          for (var k0 = 0; k0 < n[2]; k0 += B) for (var j0 = 0; j0 < n[1]; j0 += B) for (var i0 = 0; i0 < n[0]; i0 += B) {
            var i1 = Math.min(i0 + B, n[0]), j1 = Math.min(j0 + B, n[1]), k1 = Math.min(k0 + B, n[2]), m = f((a[0] + i0 + 2) * c, (a[2] + k0 + 1.5) * c, -(a[1] + j0 + 2) * c), skip = m > far;
            for (k = k0; k < k1; k++) for (j = j0; j < j1; j++) for (i = i0, q = i0 + n[0] * (j + n[1] * k); i < i1; i++, q++) v[q] = skip ? m : f((a[0] + i) * c, (a[2] + k - 0.5) * c, -(a[1] + j) * c);
          }
          return { a: a, n: n, v: v };
        });
      }
      // Cuts the triangles `on` says yes to along the line where the field g (a number per point) is zero. Those on its negative side get the label `to`.
      function clayCut(M, g, on, to) {
        var P = M.p, I = M.i, L = M.l, n = L.length, edges = new Map(), t, k, a, b, val = new Map(), near = new Map();
        function at(v) { var d = val.get(v); if (d === undefined) val.set(v, d = g(P[v * 3], P[v * 3 + 1], P[v * 3 + 2])); return d; }
        for (t = 0; t < n; t++) if (on(L[t])) for (k = 0; k < 3; k++) { // a cut that would pass right beside a point goes through it instead
          a = I[t * 3 + k]; b = I[t * 3 + (k + 1) % 3]; var x = at(a), y = at(b);
          if (x < 0 === y < 0) continue;
          var u = x / (x - y);
          if (u < 0.16) near.set(a, 0); else if (u > 0.84) near.set(b, 0);
        }
        near.forEach(function (z, v) { val.set(v, 0); });
        function mid(a, b) {
          if (a > b) { var s = a; a = b; b = s; }
          var id = a * 4194304 + b, m = edges.get(id);
          if (m === undefined) {
            var x = at(a), y = at(b), u = x / (x - y), q = [0, 1, 2].map(function (k) { return P[a * 3 + k] + (P[b * 3 + k] - P[a * 3 + k]) * u; });
            edges.set(id, m = P.length / 3); P.push(q[0], q[1], q[2]); val.set(m, 0);
          }
          return m;
        }
        var mine = new Uint8Array(n);
        for (t = 0; t < n; t++) {
          if (!on(L[t])) continue;
          mine[t] = 1;
          var v = [I[t * 3], I[t * 3 + 1], I[t * 3 + 2]], s = v.map(function (w) { var d = at(w); return d < 0 ? -1 : d > 0 ? 1 : 0; }), neg = s.indexOf(-1) >= 0, pos = s.indexOf(1) >= 0;
          if (!neg && !pos) { // on the line with all three corners: ask its middle
            if (g((P[v[0] * 3] + P[v[1] * 3] + P[v[2] * 3]) / 3, (P[v[0] * 3 + 1] + P[v[1] * 3 + 1] + P[v[2] * 3 + 1]) / 3, (P[v[0] * 3 + 2] + P[v[1] * 3 + 2] + P[v[2] * 3 + 2]) / 3) < 0) L[t] = to;
            continue;
          }
          if (!pos) { L[t] = to; continue; }
          if (!neg) continue;
          var old = L[t], z = s.indexOf(0), tri = [];
          if (z >= 0) { a = v[(z + 1) % 3]; b = v[(z + 2) % 3]; k = mid(a, b); tri = [[v[z], a, k, s[(z + 1) % 3]], [v[z], k, b, s[(z + 2) % 3]]]; }
          else {
            var one = s[0] === s[1] ? 2 : s[1] === s[2] ? 0 : 1, c = v[one]; a = v[(one + 1) % 3]; b = v[(one + 2) % 3];
            var ca = mid(c, a), cb = mid(c, b);
            tri = [[c, ca, cb, s[one]], [ca, a, b, -s[one]], [ca, b, cb, -s[one]]];
          }
          tri.forEach(function (q, i) { var w = i ? L.length : t; I[w * 3] = q[0]; I[w * 3 + 1] = q[1]; I[w * 3 + 2] = q[2]; L[w] = q[3] < 0 ? to : old; });
        }
        if (edges.size) for (t = 0; t < n; t++) { // a neighbour across the end of the cut shares its new points, or the skin would have cracks
          if (mine[t]) continue;
          var c3 = [I[t * 3], I[t * 3 + 1], I[t * 3 + 2]], ring = [], cut = -1;
          for (k = 0; k < 3; k++) {
            a = c3[k]; b = c3[(k + 1) % 3]; ring.push(a);
            var h = edges.get(a < b ? a * 4194304 + b : b * 4194304 + a);
            if (h !== undefined) { cut = ring.length; ring.push(h); }
          }
          if (cut < 0) continue;
          for (k = 1; k < ring.length - 1; k++) { // a fan from a new point, so that no triangle is flat
            var w = k > 1 ? L.length : t; I[w * 3] = ring[cut]; I[w * 3 + 1] = ring[(cut + k) % ring.length]; I[w * 3 + 2] = ring[(cut + k + 1) % ring.length]; L[w] = L[t];
          }
        }
      }
      // Replaces the figure's own entries by the clay skin and moves what is stuck on it. pieces: as given to fuse(), before the moves.
      function clayFigure(R, pieces, clay, parentOf, tint, o) {
        var c = R.cell, body = pieces[0], xf = clay.xf || {}, del = clay.del || {}, soft = clay.soft || {}, byId = {}, items = [], info = [], still = [], moved = [], i, j, k;
        function sizeUp(q) { return remember('b|' + R.shape + '|' + q.id, function () { var b = boundsOf(q.f, 5) || [[0, 0, 0], [1, 1, 1]]; b[0][1] -= 6; return b; }); }
        pieces.forEach(function (q) {
          byId[q.id] = q;
          var up = q === body ? null : byId[parentOf(q.id)] || body, box = sizeUp(q), at = up ? remember('r|' + R.shape + '|' + q.id, function () { return rootOf2(q.f, up.f, box); }) : { p: [0, (box[0][1] + box[1][1]) / 2 + 3, (box[0][2] + box[1][2]) / 2], r: 10 };
          info.push({ id: q.id, up: up ? up.id : null, p: at.p, r: at.r, k: q === body ? 0 : q.k || 2, melts: true, lo: box[0], hi: box[1] });
          if (!del[q.id]) items.push({ id: q.id, f: xfShape(q.f, xf[q.id]), m: xf[q.id], box: box, k: soft[q.id] || q.k || 2, color: q.color, name: q.name || q.id, key: R.shape + '|' + q.id + '|' + (xf[q.id] || '') });
        });
        (clay.add || []).forEach(function (a) {
          var m = xf[a.id], src = a.kind === 'copy' ? byId[a.of] : null, K = src ? [src.f, sizeUp(src), null, src.k || 2] : CLAY_KINDS[a.kind];
          if (!K || del[a.id]) return;
          items.push({ id: a.id, f: xfShape(K[0], m), m: m || xf0, box: K[1], k: soft[a.id] || K[3], color: a.color || (K[2] && tint(K[2])) || (src || body).color, name: a.id, two: K[4], key: (src ? R.shape + '|' + a.of : '#' + a.kind) + '|' + m });
        });
        (clay.links || []).forEach(function (l) { // the neck that grows when a piece is pulled away
          var host = items.filter(function (q) { return q.id === l[0]; })[0], m = Math.max(l[3], l[4]) + 1, way = [], n = 9, i;
          for (i = 0; i <= n; i++) { var t = i / n, u = 1 - t, w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; way.push([0, 1, 2].map(function (j) { return w[0] * l[1][j] + w[1] * l[5][j] + w[2] * l[6][j] + w[3] * l[2][j]; }).concat(l[3] * u + l[4] * t)); }
          function edge(pick, s) { return [0, 1, 2].map(function (j) { return pick.apply(null, way.map(function (q) { return q[j]; })) + s * m; }); }
          if (host) items.push({ id: l[0], f: rope(way), m: true, box: [edge(Math.min, -1), edge(Math.max, 1)], k: 4, color: host.color, name: host.name, link: true, key: 'link' + l.join() });
        });
        items.forEach(function (it) { if (it.link) { it.boxM = null; } (it.m && !clay.props ? moved : still).push(it); });
        // one grid round everything
        var F = new Map(), lo = [BIG, BIG, BIG], hi = [-BIG, -BIG, -BIG];
        still.concat(moved).forEach(function (it) { var g = clayField(it.link ? Object.assign({}, it, { m: null }) : it, c); F.set(it, g); for (i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], g.a[i]); hi[i] = Math.max(hi[i], g.a[i] + g.n[i]); } });
        var G = Object.create(Grid.prototype); G.c = c; G.o = [(lo[0] - 2) * c, (lo[1] - 2) * c, -0.5 * c]; G.n = [hi[0] - lo[0] + 4, hi[1] - lo[1] + 4, hi[2] + 3]; G.v = new Float32Array(G.n[0] * G.n[1] * G.n[2]).fill(12);
        function melt(it) {
          var g = F.get(it), n = G.n, v = G.v, h = it.k;
          for (k = 0; k < g.n[2]; k++) for (j = 0; j < g.n[1]; j++) {
            var p = g.a[0] - lo[0] + 2 + n[0] * (g.a[1] - lo[1] + 2 + j + n[1] * (g.a[2] + k)), q = g.n[0] * (j + g.n[1] * k);
            for (i = 0; i < g.n[0]; i++, p++, q++) { var a = v[p], b = g.v[q], e = h - Math.abs(a - b); v[p] = e > 0 ? Math.min(a, b) - e * e / (4 * h) : a < b ? a : b; }
          }
        }
        still.forEach(melt);
        G.prop(o.reach || 0.77);
        moved.forEach(melt);
        if (o.cut) G.trim([function (x, y, z) { return -o.cut(x, z, -y); }]);
        G.close();
        // to one list of points and triangles, y up again
        var t = G.mesh(), idx = t.idx, P = [], I = Array.from(idx), L = new Array(idx.length / 3);
        for (i = idx.length - 1; i >= 0; i--) { j = idx[i] * 3; P[j] = t[i * 3]; P[j + 1] = t[i * 3 + 2]; P[j + 2] = -t[i * 3 + 1]; }
        // whose is it: the nearest piece
        function boxed(it) { if (it.w) return it.w; var g = F.get(it); return it.w = [g.a[0] * c, (g.a[2] - 1) * c, -(g.a[1] + g.n[1]) * c, (g.a[0] + g.n[0]) * c, (g.a[2] + g.n[2]) * c, -g.a[1] * c]; }
        function dist(it, x, y, z) { var w = boxed(it); return x < w[0] || y < w[1] || z < w[2] || x > w[3] || y > w[4] || z > w[5] ? 9 : it.f(x, y, z); }
        for (i = 0; i < L.length; i++) {
          var a = I[i * 3] * 3, b = I[i * 3 + 1] * 3, d = I[i * 3 + 2] * 3, x = (P[a] + P[b] + P[d]) / 3, y = (P[a + 1] + P[b + 1] + P[d + 1]) / 3, z = (P[a + 2] + P[b + 2] + P[d + 2]) / 3, best = BIG;
          for (j = 0; j < items.length; j++) { var v = dist(items[j], x, y, z); if (v < best) { best = v; L[i] = items[j].id; } }
        }
        var M = { p: P, i: I, l: L }, labels = {};
        items.forEach(function (it) { if (!labels[it.id]) labels[it.id] = { name: it.name, color: it.color, id: it.id }; });
        var spotted = {};
        (R.patches || []).forEach(function (q) { if (!del[q.name]) spotted[q.bone] = true; });
        function sharp(a, b) { return labels[a].color !== labels[b].color || !!(spotted[a] || spotted[b]); } // a painted belly ends where its piece ends, so that border shows too
        if (!R.draft) Object.keys(labels).forEach(function (id, n, ids) { // clean borders wherever the colour can change
          var mine = items.filter(function (q) { return q.id === id; }), others = items.filter(function (q) { return q.id !== id && sharp(q.id, id); });
          if (!others.length || n === 0) return;
          function diff(x, y, z) { var u = 9, w = 9, q; for (q = 0; q < mine.length; q++) u = Math.min(u, dist(mine[q], x, y, z)); if (u >= 9) return 9; for (q = 0; q < items.length; q++) if (items[q].id !== id) w = Math.min(w, dist(items[q], x, y, z)); return u - w; }
          clayCut(M, diff, function (l) { return l === id || sharp(l, id); }, id);
        });
        (R.patches || []).forEach(function (q) {
          if (del[q.name] || !labels[q.bone]) return;
          labels[q.name] = { name: q.name, color: q.color, id: q.bone };
          clayCut(M, xfShape(q.mask, xf[q.bone]), function (l) { return l === q.bone; }, q.name);
        });
        items.forEach(function (it) {
          if (!it.two || !labels[it.id]) return;
          labels[it.id + ' skin'] = { name: it.id + ' skin', color: mix(it.color, '#7d0f1c', 0.72), id: it.id };
          clayCut(M, xfShape(it.two, it.m), function (l) { return l === it.id; }, it.id + ' skin');
        });
        // entries
        var out = {}, list = [];
        for (i = 0; i < M.l.length; i++) (out[M.l[i]] = out[M.l[i]] || []).push(i);
        Object.keys(labels).forEach(function (id) {
          var f = out[id]; if (!f) return;
          var tr = new Float32Array(f.length * 9), ix = new Uint32Array(f.length * 3), seen = new Map(), q = 0;
          f.forEach(function (t) { for (var k = 0; k < 3; k++, q++) { var v = M.i[t * 3 + k], s = seen.get(v); if (s === undefined) seen.set(v, s = seen.size); ix[q] = s; tr[q * 3] = P[v * 3]; tr[q * 3 + 1] = P[v * 3 + 1]; tr[q * 3 + 2] = P[v * 3 + 2]; } });
          tr.idx = ix;
          list.push({ bone: byId[labels[id].id] ? labels[id].id : 'body', name: labels[id].name, tris: tr, color: labels[id].color, piece: labels[id].id, skin: true });
        });
        // eyes, plates, horns, clothes: moved as they are
        function carried(e, id, m, name, bone) {
          var s = e.tris, r = s;
          if (m) { r = new Float32Array(s.length); for (i = 0; i < s.length; i += 3) { var q = xfAt(m, s[i], s[i + 1], s[i + 2]); r[i] = q[0]; r[i + 1] = Math.max(q[1], 0); r[i + 2] = q[2]; } r.idx = s.idx; }
          list.push({ bone: bone, name: name, tris: r, color: e.color, piece: id });
        }
        R.entries.forEach(function (e) {
          if (byId[e.name] || byId[e.bone] && (byId[e.bone].name || e.bone) === e.name) return;
          var id = '+' + e.name, b = [[BIG, BIG, BIG], [-BIG, -BIG, -BIG]], s = e.tris;
          for (i = 0; i < s.length; i++) { k = i % 3; if (s[i] < b[0][k]) b[0][k] = s[i]; if (s[i] > b[1][k]) b[1][k] = s[i]; }
          info.push({ id: id, up: byId[e.bone] ? e.bone : 'body', p: b[0].map(function (v, i) { return (v + b[1][i]) / 2; }), r: 0, k: 0, name: e.name, lo: b[0], hi: b[1] });
          if (!del[id] && !del[e.bone]) carried(e, id, xf[id] || xf[e.bone], e.name, e.bone);
          (clay.add || []).forEach(function (a) { if (a.kind === 'copy' && a.of === e.bone && !del[a.id] && !del[id]) carried(e, a.id, xf[a.id], e.name + a.id.replace(/^.*~/, '~'), e.bone); });
        });
        R.entries = list;
        return { pieces: info, kinds: Object.keys(CLAY_KINDS).map(function (n) { return { kind: n, k: CLAY_KINDS[n][3], lo: CLAY_KINDS[n][1][0], hi: CLAY_KINDS[n][1][1] }; }) };
      }
      var xf0 = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
