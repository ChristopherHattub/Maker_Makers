      // =======================================================================
      // Home v2 plates (source: tools/home-v2/plates.js): crisp flat pieces cut from 2D drawings, with few triangles.
      //   cutout(g, lo, hi, cell) follows the edge of a 2D distance function and returns [{ outer, holes }] in (u, v)
      //   prism(shapes, y0, y1)   makes them solid, lying down (v is -z); upright() stands the result up (v becomes y)
      // =======================================================================
      ['Porcelain', 'Charcoal', 'Walnut', 'Oak', 'Brass', 'Pewter', 'Copper', 'Slate', 'Poppy', 'Terracotta', 'Honey', 'Olive', 'Fern', 'Sage', 'Teal', 'Sky', 'Cobalt', 'Navy', 'Plum', 'Lavender', 'Blush', 'Wine', 'Linen', 'Snow'].forEach(function (n, i) { COLORS[i][0] = n; });
      [[0, '#f3ece0'], [1, '#3b3f4a'], [8, '#d5523f'], [9, '#d98056'], [10, '#f2c14e'], [11, '#8f9f55'], [12, '#4a7556'], [13, '#a9c3a4'], [15, '#9cc7e4'], [16, '#3f68b5'], [18, '#7d5a94'], [20, '#f0b3b0'], [22, '#e2d3b8']].forEach(function (c) { COLORS[c[0]][1] = c[1]; });
      C.fern = C.forest; C.sage = C.mint; C.terracotta = C.ember; C.honey = C.sunny; C.olive = C.moss; C.linen = C.sand; C.blush = C.rose; C.charcoal = C.onyx; C.cobalt = C.blue; C.navy = C.midnight; C.plum = C.violet; C.poppy = C.red; C.porcelain = C.ivory; C.brass = C.gold; C.slate = C.grey;

      function area2(l) { for (var s = 0, i = 0, j = l.length - 1; i < l.length; j = i++) s += l[j][0] * l[i][1] - l[i][0] * l[j][1]; return s / 2; }
      function inside2(l, x, y) { for (var c = false, i = 0, j = l.length - 1; i < l.length; j = i++) if ((l[i][1] > y) !== (l[j][1] > y) && x < (l[j][0] - l[i][0]) * (y - l[i][1]) / (l[j][1] - l[i][1]) + l[i][0]) c = !c; return c; }
      // o.prop: the piece will stand up, so every part is widened downward until it rests on something (mm sideways per mm of height).
      // o.carve: the same, but for openings: they are cut on upward to a point where a flat top would sag. o.tol: how closely the edge is followed. o.min: smallest island or hole kept, mm2.
      // o.trim: another outline to cut away after that, such as the wall that a piece leans on.
      function cutout(g, lo, hi, cell, o) {
        o = o || {};
        var nx = Math.ceil((hi[0] - lo[0]) / cell) + 3, ny = Math.ceil((hi[1] - lo[1]) / cell) + 3, x0 = lo[0] - cell, y0 = lo[1] - cell, v = new Float32Array(nx * ny), i, j, p, B = 4, far = cell * 5;
        for (var J = 0; J < ny; J += B) for (var I = 0; I < nx; I += B) { // blocks far from any edge are not measured point by point
          var m = g(x0 + (I + 1.5) * cell, y0 + (J + 1.5) * cell), skip = Math.abs(m) > far && !o.exact;
          for (j = J; j < Math.min(J + B, ny); j++) for (i = I; i < Math.min(I + B, nx); i++) v[j * nx + i] = skip ? m : g(x0 + i * cell, y0 + j * cell);
        }
        for (j = 0; j < ny; j++) { v[j * nx] = Math.max(v[j * nx], cell); v[j * nx + nx - 1] = Math.max(v[j * nx + nx - 1], cell); }
        function rim(j) { for (var i = 0; i < nx; i++) v[j * nx + i] = Math.max(v[j * nx + i], cell); }
        rim(ny - 1);
        if (o.prop) {
          var k = o.prop, d = cell * k;
          for (j = ny - 2; j >= 0; j--) for (i = 1, p = j * nx + 1; i < nx - 1; i++, p++) { var w = Math.min(1, k), q = v[p + nx]; q = Math.max(q + (v[p + nx - 1] - q) * w, q + (v[p + nx + 1] - q) * w, q + d * 0.03); if (q < v[p]) v[p] = q; }
        }
        rim(0);
        if (o.carve) for (j = 2; j < ny - 1; j++) for (i = 1, p = j * nx + 1; i < nx - 1; i++, p++) { var z = v[p - nx], y = Math.min(z, z + (v[p - nx - 1] - z) * Math.min(1, o.carve), z + (v[p - nx + 1] - z) * Math.min(1, o.carve)) - 0.03 * cell * o.carve; if (o.carve > 1) y = Math.min(y, z + (v[p - nx - 2 + (i < 2 ? 1 : 0)] - z) * (o.carve - 1), z + (v[p - nx + 2 - (i > nx - 3 ? 1 : 0)] - z) * (o.carve - 1)); if (j > 2 && y > v[p]) v[p] = y; }
        if (o.trim) { for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) v[j * nx + i] = Math.max(v[j * nx + i], o.trim(x0 + i * cell, y0 + j * cell)); }
        for (i = 0; i < v.length; i++) if (Math.abs(v[i]) < 1e-6) v[i] = 1e-6;
        // Marching squares: links from one crossed grid edge to the next, solid on the left. Edge ids: 2p along x, 2p + 1 along y.
        var next = new Map();
        for (j = 0; j < ny - 1; j++) for (i = 0; i < nx - 1; i++) {
          p = j * nx + i;
          var a = v[p] < 0, b = v[p + 1] < 0, c = v[p + nx + 1] < 0, e = v[p + nx] < 0, code = (a ? 1 : 0) | (b ? 2 : 0) | (c ? 4 : 0) | (e ? 8 : 0);
          if (code === 0 || code === 15) continue;
          var S = 2 * p, E = 2 * (p + 1) + 1, N = 2 * (p + nx), W = 2 * p + 1, mid;
          switch (code) {
            case 1: next.set(S, W); break; case 2: next.set(E, S); break; case 3: next.set(E, W); break; case 4: next.set(N, E); break;
            case 6: next.set(N, S); break; case 7: next.set(N, W); break; case 8: next.set(W, N); break; case 9: next.set(S, N); break;
            case 11: next.set(E, N); break; case 12: next.set(W, E); break; case 13: next.set(S, E); break; case 14: next.set(W, S); break;
            case 5: mid = v[p] + v[p + 1] + v[p + nx] + v[p + nx + 1] < 0; if (mid) { next.set(S, E); next.set(N, W); } else { next.set(S, W); next.set(N, E); } break;
            case 10: mid = v[p] + v[p + 1] + v[p + nx] + v[p + nx + 1] < 0; if (mid) { next.set(W, S); next.set(E, N); } else { next.set(E, S); next.set(W, N); }
          }
        }
        function at(id) { var p = id >> 1, i = p % nx, j = (p - i) / nx, q = id & 1 ? p + nx : p + 1, t = clamp(v[p] / (v[p] - v[q]), 0.02, 0.98); return id & 1 ? [x0 + i * cell, y0 + (j + t) * cell] : [x0 + (i + t) * cell, y0 + j * cell]; }
        var loops = [], seen = new Set();
        next.forEach(function (_, s) {
          if (seen.has(s)) return;
          var l = [], id = s;
          while (!seen.has(id)) { seen.add(id); l.push(at(id)); id = next.get(id); if (id === undefined) return; }
          l = simple(l, o.tol || 0.03);
          if (l.length > 2 && Math.abs(area2(l)) > (o.min || 0.6)) loops.push(l);
        });
        return nested(loops);
      }
      function nested(loops) { // counter-clockwise loops are pieces, clockwise ones are holes in the smallest piece around them
        var out = loops.filter(function (l) { return area2(l) > 0; }).map(function (l) { return { outer: l, holes: [], a: area2(l) }; });
        loops.forEach(function (l) {
          if (area2(l) > 0) return;
          var host = null;
          out.forEach(function (s) { if ((!host || s.a < host.a) && inside2(s.outer, l[0][0], l[0][1])) host = s; });
          if (host) host.holes.push(l);
        });
        return out;
      }
      function simple(l, tol) { // Douglas-Peucker on a closed loop
        var n = l.length, a = 0, b = 0, i, best = -1;
        for (i = 1; i < n; i++) { var d = Math.hypot(l[i][0] - l[0][0], l[i][1] - l[0][1]); if (d > best) { best = d; b = i; } }
        var keep = new Uint8Array(n); keep[0] = keep[b] = 1;
        function cut(s, e) {
          var stack = [[s, e]];
          while (stack.length) {
            var q = stack.pop(), A = l[q[0] % n], B = l[q[1] % n], dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1e-9, m = 0, at = -1;
            for (var k = q[0] + 1; k < q[1]; k++) { var P = l[k % n], h = Math.abs((P[0] - A[0]) * dy - (P[1] - A[1]) * dx) / L; if (h > m) { m = h; at = k; } }
            if (m > tol) { keep[at % n] = 1; stack.push([q[0], at], [at, q[1]]); }
          }
        }
        cut(a, b); cut(b, n);
        return l.filter(function (_, i) { return keep[i]; });
      }
      // Ear clipping with holes. Returns corner triples as indices into pts = outer followed by the holes.
      function ears(outer, holes) {
        var pts = [], out = [];
        function node(i, after) { var q = { i: i, x: pts[i][0], y: pts[i][1], p: null, n: null }; if (after) { q.n = after.n; q.p = after; after.n.p = q; after.n = q; } else q.p = q.n = q; return q; }
        function ring(l) { var last = null, s = pts.length; l.forEach(function (q) { pts.push(q); }); for (var i = s; i < pts.length; i++) last = node(i, last); return last; }
        function area(a, b, c) { return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x); } // positive for a left turn
        function same(a, b) { return a.x === b.x && a.y === b.y; }
        function drop(q) { q.n.p = q.p; q.p.n = q.n; return q; }
        function inTri(a, b, c, q) { return area(a, b, q) >= 0 && area(b, c, q) >= 0 && area(c, a, q) >= 0; }
        function isEar(e) {
          var a = e.p, b = e, c = e.n;
          if (area(a, b, c) <= 0) return false;
          var x0 = Math.min(a.x, b.x, c.x), x1 = Math.max(a.x, b.x, c.x), y0 = Math.min(a.y, b.y, c.y), y1 = Math.max(a.y, b.y, c.y);
          for (var q = c.n; q !== a; q = q.n) if (q.x >= x0 && q.x <= x1 && q.y >= y0 && q.y <= y1 && !same(q, a) && !same(q, c) && inTri(a, b, c, q) && area(q.p, q, q.n) <= 0) return false;
          return true;
        }
        function local(a, b) { return area(a.p, a, a.n) > 0 ? area(a, b, a.n) <= 0 && area(a, a.p, b) <= 0 : area(a, b, a.p) > 0 || area(a, a.n, b) > 0; }
        function split(a, b) { var a2 = { i: a.i, x: a.x, y: a.y }, b2 = { i: b.i, x: b.x, y: b.y }, an = a.n, bp = b.p; a.n = b; b.p = a; a2.n = an; an.p = a2; b2.n = a2; a2.p = b2; bp.n = b2; b2.p = bp; return b2; }
        function bridge(h, list) { // the outer corner that the hole's leftmost corner can see
          var q = list, best = -Infinity, m = null;
          do {
            if (h.y <= q.y !== h.y <= q.n.y || h.y === q.y) {
              if (h.y <= Math.max(q.y, q.n.y) && h.y >= Math.min(q.y, q.n.y) && q.n.y !== q.y) { var x = q.x + (h.y - q.y) * (q.n.x - q.x) / (q.n.y - q.y); if (x <= h.x && x > best) { best = x; m = q.x < q.n.x ? q : q.n; } }
            }
            q = q.n;
          } while (q !== list);
          if (!m) return null;
          var stop = m, mx = m.x, my = m.y, t0 = Infinity; q = m;
          var A = { x: best, y: h.y }, M = { x: mx, y: my };
          do {
            if (h.x >= q.x && q.x >= mx && h.x !== q.x && (area(M, A, h) >= 0 ? inTri(M, A, h, q) || inTri(M, h, A, q) : inTri(M, h, A, q) || inTri(M, A, h, q))) {
              var t = Math.abs(h.y - q.y) / (h.x - q.x);
              if (local(q, h) && (t < t0 || (t === t0 && q.x > m.x))) { m = q; t0 = t; }
            }
            q = q.n;
          } while (q !== stop);
          return m;
        }
        var list = ring(outer), H = holes.map(function (l) { var q = ring(l), b = q, s = q; do { if (q.x < b.x || (q.x === b.x && q.y < b.y)) b = q; q = q.n; } while (q !== s); return b; }).sort(function (a, b) { return a.x - b.x; });
        H.forEach(function (h) { var b = bridge(h, list); if (b) split(b, h); });
        var e = list, stop = list, pass = 0;
        while (e.p !== e.n) {
          var a = e.p, c = e.n;
          if (isEar(e) || (pass === 1 && (level(a, e, c) || (area(a, e, c) > 0 && !crosses(a, c)))) || pass > 1) { out.push(a.i, e.i, c.i); drop(e); e = pass ? c : c.n; stop = e; pass = 0; continue; }
          e = c;
          if (e === stop) pass++;
        }
        function level(a, e, c) { return Math.abs(area(a, e, c)) < 1e-9 && (e.x - a.x) * (c.x - e.x) + (e.y - a.y) * (c.y - e.y) >= 0; } // a corner on a straight line: nothing to cut off
        function crosses(a, c) { for (var q = c.n; q.n !== a; q = q.n) if (area(a, c, q) * area(a, c, q.n) < 0 && area(q, q.n, a) * area(q, q.n, c) < 0) return true; return false; }
        return { pts: pts, tris: out };
      }
      // bevel: the top edge is cut back by this much. draft: mm the sides lean in from bottom to top.
      function prism(shapes, y0, y1, bevel, draft) {
        var parts = shapes.map(function (s) {
          var T = ears(s.outer, s.holes), n = T.pts.length, t = [], loops = [s.outer].concat(s.holes), at = 0, b = bevel || 0, dr = draft || 0;
          var N = [];
          loops.forEach(function (l) { l.forEach(function (q, i) {
            var p = l[(i + l.length - 1) % l.length], r = l[(i + 1) % l.length], a = [q[0] - p[0], q[1] - p[1]], c = [r[0] - q[0], r[1] - q[1]], la = Math.hypot(a[0], a[1]) || 1, lc = Math.hypot(c[0], c[1]) || 1;
            var x = -a[1] / la - c[1] / lc, y = a[0] / la + c[0] / lc, k = x * x + y * y; k = k < 0.5 ? 1 / Math.sqrt(k || 1) : 2 / k; N.push([x * k, y * k]);
          }); });
          function level(y, d) { return T.pts.map(function (q, i) { return [q[0] + N[i][0] * d, y, -q[1] - N[i][1] * d]; }); }
          var rows = b ? [level(y0, 0), level(y1 - b, dr), level(y1, dr + b)] : [level(y0, 0), level(y1, dr)], top = rows[rows.length - 1], i;
          function put(a, b, c) { t.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); }
          for (i = 0; i < T.tris.length; i += 3) { put(top[T.tris[i]], top[T.tris[i + 1]], top[T.tris[i + 2]]); put(rows[0][T.tris[i]], rows[0][T.tris[i + 2]], rows[0][T.tris[i + 1]]); }
          loops.forEach(function (l) {
            for (var k = 0; k < l.length; k++) { var p = at + k, q = at + (k + 1) % l.length; for (var r = 0; r < rows.length - 1; r++) { put(rows[r][p], rows[r][q], rows[r + 1][q]); put(rows[r][p], rows[r + 1][q], rows[r + 1][p]); } }
            at += l.length;
          });
          return new Float32Array(t);
        });
        return parts.length === 1 ? parts[0] : merge(parts);
      }
      function upright(t, z) { return bend(t, function (x, y, w) { return [x, -w, y + (z || 0)]; }); } // stands a prism up: v is now the height, y the depth
      // Cuts long triangles along the lines axis = k * step, so that a flat piece can be bent smoothly.
      function slices(t, axis, step) {
        var out = [], i, c, q;
        function add(P, k) {
          var lo = Math.min(P[0][axis], P[1][axis], P[2][axis]), hi = Math.max(P[0][axis], P[1][axis], P[2][axis]);
          if (k === undefined) k = Math.floor((lo + 1e-4) / step) + 1;
          var h = k * step;
          if (h > hi - 1e-4) { for (c = 0; c < 3; c++) out.push(P[c][0], P[c][1], P[c][2]); return; }
          var up = [], dn = [];
          for (var a = 0; a < 3; a++) {
            var A = P[a], B = P[(a + 1) % 3], da = A[axis] - h, db = B[axis] - h;
            if (Math.abs(da) < 1e-4) { up.push(A); dn.push(A); } else (da > 0 ? up : dn).push(A);
            if (Math.abs(da) >= 1e-4 && Math.abs(db) >= 1e-4 && da * db < 0) { var L = da < 0 ? A : B, H = da < 0 ? B : A, s = (h - L[axis]) / (H[axis] - L[axis]); q = [L[0] + (H[0] - L[0]) * s, L[1] + (H[1] - L[1]) * s, L[2] + (H[2] - L[2]) * s]; q[axis] = h; up.push(q); dn.push(q); }
          }
          for (a = 2; a < dn.length; a++) { for (c = 0; c < 3; c++) out.push(dn[0][c]); for (c = 0; c < 3; c++) out.push(dn[a - 1][c]); for (c = 0; c < 3; c++) out.push(dn[a][c]); }
          for (a = 2; a < up.length; a++) add([up[0], up[a - 1], up[a]], k + 1);
        }
        for (i = 0; i < t.length; i += 9) add([[t[i], t[i + 1], t[i + 2]], [t[i + 3], t[i + 4], t[i + 5]], [t[i + 6], t[i + 7], t[i + 8]]]);
        return new Float32Array(out);
      }
      function tubeOf(rings) { return outward(loft(rings, true)); }
      function outward(t) { // the other way round if a shell came out inside out
        var v = 0, i, c, q;
        for (i = 0; i < t.length; i += 9) v += t[i] * (t[i + 4] * t[i + 8] - t[i + 5] * t[i + 7]) - t[i + 1] * (t[i + 3] * t[i + 8] - t[i + 5] * t[i + 6]) + t[i + 2] * (t[i + 3] * t[i + 7] - t[i + 4] * t[i + 6]);
        if (v < 0) for (i = 0; i < t.length; i += 9) for (c = 0; c < 3; c++) { q = t[i + c]; t[i + c] = t[i + 3 + c]; t[i + 3 + c] = q; }
        return t;
      }
      function boxOf(x0, y0, z0, x1, y1, z1) { return prism([{ outer: [[x0, -z1], [x1, -z1], [x1, -z0], [x0, -z0]], holes: [] }], y0, y1); }

      // ---- Letters: Archivo Black (SIL OFL 1.1), the same outlines as the Text Generator ----
      function plainLetters(s) { return String(s).replace(/ß/g, 'ss').replace(/[æÆ]/g, 'ae').replace(/[œŒ]/g, 'oe').replace(/[øØ]/g, 'o').replace(/[łŁ]/g, 'l').replace(/[đĐ]/g, 'd').normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } // é becomes e: these alphabets have no accents
      function letters(text, size, width) { // [{ outer, holes }] with capitals `size` mm high, centred, shrunk to fit `width`
        var out = [], pen = 0, k;
        plainLetters(text || '').slice(0, 24).split('').forEach(function (ch) {
          var g = FONT.g[ch] || FONT.g[ch.toUpperCase()];
          if (!g) { pen += FONT.cap * 0.4; return; }
          var loops = [], cur = null, x = 0, y = 0;
          (g[1].match(/[mlqz][^mlqz]*/g) || []).forEach(function (s) {
            var op = s[0], n = (s.match(/-?\d+/g) || []).map(Number), i, t;
            if (op === 'm') { cur = [[x = n[0], y = n[1]]]; loops.push(cur); }
            else if (op === 'l') for (i = 0; i < n.length; i += 2) cur.push([x += n[i], y += n[i + 1]]);
            else if (op === 'q') for (i = 0; i < n.length; i += 4) { var ax = x + n[i], ay = y + n[i + 1], bx = x + n[i + 2], by = y + n[i + 3]; for (t = 1; t <= 4; t++) { var f = t / 4, r = 1 - f; cur.push([r * r * x + 2 * r * f * ax + f * f * bx, r * r * y + 2 * r * f * ay + f * f * by]); } x = bx; y = by; }
          });
          loops = loops.map(function (l) { return l.filter(function (q, i) { var n = l[(i + 1) % l.length]; return Math.abs(q[0] - n[0]) + Math.abs(q[1] - n[1]) > 0.01; }); }).filter(function (l) { return l.length > 2; });
          var big = loops.reduce(function (b, l) { return Math.abs(area2(l)) > Math.abs(b) ? area2(l) : b; }, 0);
          if (big < 0) loops.forEach(function (l) { l.reverse(); });
          nested(loops).forEach(function (s) { function mv(l) { return l.map(function (q) { return [q[0] + pen, q[1]]; }); } out.push({ outer: mv(s.outer), holes: s.holes.map(mv) }); });
          pen += g[0];
        });
        if (!out.length) return out;
        k = size / FONT.cap; if (width && pen * k > width) k = width / pen;
        function fit(l) { return l.map(function (q) { return [(q[0] - pen / 2) * k, (q[1] - FONT.cap / 2) * k]; }); }
        out = out.map(function (s) { return { outer: fit(s.outer), holes: s.holes.map(fit) }; });
        out.w = pen * k; out.h = FONT.cap * k;
        return out;
      }
      function moved(shapes, x, y, rot) { var c = Math.cos((rot || 0) * TAU / 360), s = Math.sin((rot || 0) * TAU / 360); function mv(l) { return l.map(function (q) { return [q[0] * c - q[1] * s + x, q[0] * s + q[1] * c + y]; }); } return shapes.map(function (q) { return { outer: mv(q.outer), holes: q.holes.map(mv) }; }); }
      var FONT = {"cap":172,"g":{"0":[167,"m157,86q0,-43,-17,-66q-16,-23,-56,-23q-41,0,-57,23q-17,23,-17,66q0,43,17,66q16,23,57,23q40,0,56,-23q17,-23,17,-66zm60,99l0,-25q0,-23,5,-33q6,-10,19,-10q13,0,18,10q5,10,5,33l0,25q0,23,-5,32q-5,10,-18,10q-13,0,-19,-10q-5,-10,-5,-32z"],"1":[167,"m156,39l0,-39l-130,0l0,39l41,0l0,77l-41,0l0,29q17,1,38,9q21,8,36,18l17,0l0,-133z"],"2":[167,"m153,123q0,-14,-7,-26q-8,-12,-19,-21q-11,-9,-30,-22q-11,-7,-17,-12l75,0l0,-42l-143,0l0,12q0,13,6,24q7,10,18,21q12,10,35,28q18,14,25,22q7,7,7,15q0,7,-5,13q-5,5,-16,5q-11,0,-18,-7q-6,-6,-6,-17l0,-5l-45,0q0,2,0,6q0,27,19,42q19,16,55,16q20,0,35,-6q15,-7,23,-18q8,-12,8,-28z"],"3":[167,"m151,128q0,-13,-7,-23q-7,-10,-18,-15l0,-1q15,-4,22,-15q8,-11,8,-27q-1,-22,-19,-36q-18,-14,-53,-14q-24,0,-41,7q-16,6,-24,17q-8,12,-8,26l0,5l44,0q0,-21,26,-21q26,0,26,23q0,9,-5,14q-5,4,-13,4l-18,0l0,31l14,0q8,0,13,5q5,4,5,13q0,8,-6,14q-6,6,-16,6q-11,0,-17,-6q-6,-5,-6,-13l-42,0l0,6q0,13,8,24q8,11,24,17q16,6,37,6q20,0,35,-6q16,-6,23,-17q8,-11,8,-24z"],"4":[167,"m40,72l50,0l0,36q7,11,15,26q8,15,11,25l21,0l0,-87l24,0l0,-37l-24,0l0,-35l-47,0l0,35l-84,0l0,38q13,19,27,47q13,28,21,55l49,0q-2,-13,-12,-32q-10,-20,-25,-39q-14,-19,-26,-32z"],"5":[167,"m62,130l-2,-26q0,0,5,3q5,3,13,5q8,3,19,3q27,0,43,-16q16,-15,16,-43q0,-16,-8,-30q-9,-13,-25,-21q-16,-8,-37,-8q-37,0,-57,16q-19,16,-19,43l44,0q0,-11,7,-18q7,-6,20,-6q12,0,19,7q7,7,7,18q0,12,-7,19q-7,7,-19,7q-10,0,-15,-3q-4,-3,-7,-6q-2,-3,-2,-4l-40,6l8,96l119,0l0,-42z"],"6":[167,"m154,117l-45,0l0,2q0,10,-6,16q-6,6,-17,6q-12,0,-19,-8q-6,-8,-6,-22l0,-14q7,6,17,10q10,3,19,3q17,0,31,-6q14,-6,22,-18q8,-12,8,-29q0,-28,-20,-44q-19,-16,-53,-16q-38,0,-56,21q-19,20,-19,64q0,49,18,71q19,22,57,22q31,0,50,-15q19,-15,19,-43zm61,55q0,-11,6,-18q6,-6,18,-6q12,0,18,6q7,6,7,18q0,12,-7,18q-6,7,-18,7q-12,0,-18,-7q-6,-6,-6,-18z"],"7":[167,"m95,15l0,-15l-55,0q0,34,14,67q15,33,40,62l-83,0l0,43l145,0l0,-23q-28,-35,-45,-67q-16,-32,-16,-67z"],"8":[167,"m150,124q0,-13,-5,-21q-5,-7,-16,-15l0,-1q14,-8,21,-17q7,-8,7,-23q0,-24,-20,-37q-20,-13,-54,-13q-34,0,-53,13q-20,13,-20,37q0,15,7,23q7,9,21,17l0,1q-11,8,-16,15q-5,8,-5,21q0,16,8,28q9,11,24,17q15,6,34,6q19,0,34,-6q15,-6,24,-17q9,-12,9,-28zm60,122q0,-9,6,-14q7,-4,17,-4q10,0,17,4q7,5,7,14q0,10,-7,15q-6,4,-17,4q-11,0,-17,-4q-6,-5,-6,-15zm60,51q0,-9,6,-15q7,-5,17,-5q11,0,17,5q7,6,7,15q0,10,-7,15q-7,6,-17,6q-10,0,-16,-6q-7,-5,-7,-15z"],"9":[167,"m157,90q0,-49,-19,-71q-18,-22,-56,-22q-31,0,-50,15q-19,15,-19,43l45,0l0,-2q0,-9,6,-16q6,-6,17,-6q12,0,19,8q6,8,6,22l0,14q-7,-6,-17,-9q-10,-4,-19,-4q-17,0,-31,6q-14,7,-22,18q-8,12,-8,29q0,29,20,44q19,16,53,16q38,0,56,-21q19,-20,19,-64zm57,117q0,-12,7,-18q6,-7,18,-7q12,0,18,6q6,7,6,18q0,12,-6,19q-6,6,-18,6q-12,0,-18,-6q-7,-6,-7,-18z"]," ":[83,""],"!":[83,"m26,62l-14,110l60,0l-15,-110zm17,0l0,46l49,0l0,-46z"],"\"":[125,"m44,100l-17,0l-12,35l0,37l41,0l0,-37zm98,100l-17,0l-11,35l0,37l40,0l0,-37z"],"#":[165,"m160,126l0,-28l-28,0l-7,-31l27,0l0,-27l-34,0l-9,-43l-29,0l9,43l-29,0l-9,-43l-30,0l9,43l-25,0l0,27l32,0l7,31l-27,0l0,28l32,0l11,49l31,0l-12,-49l28,0l11,49l30,0l-11,-49zm66,67l29,0l7,31l-29,0z"],"$":[167,"m150,113l-46,0q0,7,-6,10q-5,3,-12,3q-18,0,-18,-9q0,-5,7,-7q6,-2,20,-4q18,-2,29,-6q12,-3,21,-12q9,-8,9,-24q0,-23,-16,-34q-15,-11,-41,-12l2,-35l-28,0l2,35q-24,2,-40,14q-16,11,-16,31l47,0l0,-1q0,-8,7,-12q7,-3,14,-3q21,0,21,10q0,5,-6,7q-7,2,-22,5q-17,3,-29,6q-11,4,-20,12q-8,9,-8,24q0,21,14,31q14,11,38,13l-2,34l28,0l-2,-34q23,-2,38,-12q15,-11,15,-30z"],"%":[250,"m103,130q0,-21,-11,-33q-11,-11,-34,-11q-24,0,-35,11q-11,12,-11,33q0,21,11,33q11,12,35,12q23,0,34,-12q11,-12,11,-33zm58,0l105,172l27,0l-104,-172zm43,134l0,-8q0,-10,3,-16q4,-5,12,-5q14,0,14,21l0,8q0,22,-14,22q-8,0,-12,-6q-3,-6,-3,-16zm236,42q0,-21,-11,-33q-11,-12,-34,-12q-24,0,-35,12q-11,12,-11,33q0,21,11,33q11,12,35,12q23,0,34,-12q11,-12,11,-33zm176,46l0,-8q0,-10,3,-16q4,-6,12,-6q14,0,14,22l0,8q0,22,-14,22q-8,0,-12,-6q-3,-6,-3,-16z"],"&":[222,"m187,128l0,-6l-44,0q0,8,-9,13q-9,5,-26,5q-16,0,-25,-6q-8,-6,-8,-15q0,-8,5,-12q5,-4,13,-4l26,0l0,-31l-32,0q-8,0,-13,-4q-4,-5,-4,-14q0,-10,8,-16q9,-6,28,-6q37,0,37,23l0,48l79,0l0,-31l-34,0l0,-16q0,-28,-20,-44q-20,-15,-62,-15q-44,0,-65,14q-22,14,-22,37q0,15,8,26q8,11,22,15l0,1q-11,4,-18,14q-7,10,-7,22q0,13,9,25q9,11,27,17q19,7,44,7q26,0,45,-6q18,-6,28,-17q10,-11,10,-24z"],"'":[70,"m43,100l-17,0l-12,35l0,37l41,0l0,-37z"],"(":[97,"m56,72q0,-27,9,-58q9,-31,24,-54l-30,0q-22,23,-33,52q-12,30,-12,60q0,31,12,60q11,29,33,52l30,0q-15,-23,-24,-54q-9,-31,-9,-58z"],")":[97,"m84,72q0,-30,-12,-60q-12,-29,-33,-52l-30,0q14,23,24,54q9,31,9,58q0,27,-9,58q-10,31,-24,54l30,0q21,-23,33,-52q12,-29,12,-60z"],"*":[139,"m103,159l12,-20l-28,-13l28,-12l-12,-21l-25,18l3,-30l-23,0l3,30l-25,-18l-12,21l28,12l-28,13l12,20l25,-17l-3,30l23,0l-3,-30z"],"+":[165,"m149,83l0,-33l-50,0l0,-50l-33,0l0,50l-49,0l0,33l49,0l0,49l33,0l0,-49z"],",":[83,"m42,-46l-27,0l21,46l-21,0l0,50l53,0l0,-47z"],"-":[83,"m10,49l0,40l64,0l0,-40z"],".":[83,"m15,0l0,50l53,0l0,-50z"],"/":[70,"m0,-12l40,196l30,0l-40,-196z"],":":[83,"m15,82l0,50l53,0l0,-50zm15,0l0,50l53,0l0,-50z"],";":[83,"m15,82l0,50l53,0l0,-50zm42,-46l-27,0l21,46l-21,0l0,50l53,0l0,-47z"],"<":[165,"m58,65l90,-33l0,-35l-131,50l0,36l131,51l0,-36z"],"=":[165,"m17,78l0,33l132,0l0,-33zm17,21l0,33l132,0l0,-33z"],">":[165,"m148,47l-131,-50l0,35l90,33l-90,33l0,36l131,-51z"],"?":[153,"m142,124q0,-10,-5,-17q-4,-8,-10,-13q-5,-5,-14,-12q-7,-5,-11,-8q-3,-4,-3,-7l0,-5l-43,0l0,12q0,6,4,11q4,5,12,12q8,8,12,13q5,6,5,13q0,7,-5,12q-4,6,-12,6q-16,0,-16,-21q0,-5,0,-7l-46,0q0,2,0,4q-1,2,-1,5q0,16,9,28q9,12,24,19q16,6,36,6q19,0,33,-6q15,-6,23,-18q8,-12,8,-27zm53,0l0,46l50,0l0,-46z"],"@":[185,"m180,81q0,-25,-6,-40q-7,-15,-17,-22q-9,-6,-20,-6q-20,0,-28,13q-6,-6,-14,-10q-8,-3,-19,-3q-36,0,-36,28q0,15,8,23q7,8,21,10q14,3,36,3l0,5q0,6,-3,9q-4,4,-9,4q-5,0,-9,-3q-3,-2,-3,-7l-38,0q0,1,0,2q0,15,13,23q13,9,38,9q22,0,35,-8q14,-8,14,-25l0,-40q0,-7,8,-7q4,0,8,8q4,9,4,34q0,40,-18,60q-18,19,-50,19q-36,0,-54,-24q-19,-23,-19,-70q0,-44,16,-66q16,-22,50,-22q8,0,19,2q11,3,17,6l0,-16q-7,-3,-18,-5q-11,-2,-18,-2q-40,0,-61,25q-22,26,-22,79q0,56,25,82q24,26,65,26q39,0,62,-23q23,-23,23,-71zm78,46q0,-10,11,-10q6,0,11,4q5,5,5,11l0,8q-14,0,-20,-3q-7,-4,-7,-10z"],"A":[195,"m134,0l-7,24l-61,0l-7,-24l-56,0l62,172l65,0l62,-172zm78,63l37,0l-18,61l-1,0z"],"B":[195,"m181,130q0,-32,-29,-40l0,-1q33,-8,33,-43q0,-14,-7,-24q-7,-10,-18,-16q-12,-6,-25,-6l-116,0l0,172l114,0q13,0,24,-5q11,-6,17,-15q7,-10,7,-22zm74,105l38,0q5,0,9,4q4,4,4,10l0,2q0,6,-4,9q-4,4,-9,4l-38,0zm74,40l42,0q5,0,9,4q4,4,4,10l0,2q0,6,-4,10q-4,4,-9,4l-42,0z"],"C":[195,"m183,101l-52,0q0,15,-8,24q-8,9,-23,9q-16,0,-24,-11q-8,-10,-8,-29l0,-16q0,-18,8,-29q8,-11,24,-11q16,0,24,9q8,8,8,23l51,0q0,-35,-21,-54q-22,-19,-61,-19q-44,0,-67,23q-23,22,-23,66q0,44,23,67q23,22,67,22q38,0,60,-19q22,-19,22,-55z"],"D":[195,"m183,86q0,-86,-90,-86l-74,0l0,172l74,0q90,0,90,-86zm74,41l18,0q35,0,35,38l0,15q0,37,-35,37l-18,0z"],"E":[181,"m19,172l148,0l0,-41l-93,0l0,-24l80,0l0,-39l-80,0l0,-27l95,0l0,-41l-150,0z"],"F":[167,"m19,172l139,0l0,-41l-84,0l0,-30l72,0l0,-39l-72,0l0,-62l-55,0z"],"G":[208,"m193,110l-53,0q0,11,-10,17q-9,7,-23,7q-19,0,-29,-11q-10,-10,-10,-29l0,-16q0,-19,10,-29q10,-11,29,-11q14,0,23,7q10,6,10,16l-39,0l0,35l92,0l0,-96l-29,0l-5,17q-24,-20,-62,-20q-43,0,-64,22q-22,23,-22,67q0,44,25,66q24,23,69,23q25,0,45,-7q19,-8,31,-23q12,-14,12,-35z"],"H":[208,"m135,0l0,65l-61,0l0,-65l-55,0l0,172l55,0l0,-63l61,0l0,63l55,0l0,-172z"],"I":[97,"m21,0l0,172l55,0l0,-172z"],"J":[167,"m77,-3q-34,0,-53,15q-18,16,-18,48l0,2l52,0l0,-2q0,-12,4,-17q4,-5,13,-5q9,0,14,5q4,5,4,17l0,112l55,0l0,-112q0,-32,-18,-48q-18,-15,-53,-15z"],"K":[208,"m135,172l69,0l-62,-71l63,-101l-65,0l-36,63l-30,-24l0,-39l-55,0l0,172l55,0l0,-73z"],"L":[167,"m19,172l55,0l0,-128l88,0l0,-44l-143,0z"],"M":[236,"m166,0l0,62q0,12,1,24q1,12,2,20q1,8,1,11l-1,0l-31,-117l-44,0l-32,116l-1,0q1,-2,2,-10q1,-8,2,-20q1,-12,1,-24l0,-62l-51,0l0,172l78,0l26,-99l1,0l26,99l75,0l0,-172z"],"N":[208,"m142,0l-73,84l0,-84l-50,0l0,172l48,0l72,-85l0,85l51,0l0,-172z"],"O":[208,"m197,86q0,-43,-24,-66q-24,-23,-69,-23q-44,0,-69,23q-24,22,-24,66q0,44,24,66q25,23,69,23q45,0,69,-23q24,-22,24,-66zm68,94l0,-16q0,-18,9,-29q9,-11,27,-11q18,0,27,11q10,11,10,29l0,16q0,18,-10,29q-9,11,-27,11q-18,0,-27,-11q-9,-11,-9,-29z"],"P":[181,"m170,116l0,-4q0,-16,-7,-29q-7,-13,-19,-20q-13,-7,-29,-7l-41,0l0,-56l-55,0l0,172l96,0q16,0,29,-7q12,-8,19,-21q7,-12,7,-28zm74,96l23,0q8,0,13,4q4,5,4,13l0,2q0,8,-4,12q-5,4,-13,4l-23,0z"],"Q":[208,"m104,175q45,0,69,-23q24,-22,24,-66q0,-29,-11,-49q-11,-20,-31,-30l39,-40l-66,0l-26,30q-44,1,-67,23q-24,23,-24,66q0,44,24,66q25,23,69,23zm104,134q-18,0,-27,-11q-9,-11,-9,-29l0,-16q0,-18,9,-29q9,-11,27,-11q18,0,27,11q10,11,10,29l0,16q0,18,-10,29q-9,11,-27,11z"],"R":[195,"m149,72l38,-72l-62,0l-31,63l-20,0l0,-63l-55,0l0,172l105,0q18,0,31,-7q14,-7,20,-19q7,-12,7,-27q0,-15,-9,-28q-8,-13,-24,-19zm110,133l-36,0l0,-32l36,0q7,0,11,5q5,4,5,11q0,7,-5,11q-4,5,-11,5z"],"S":[181,"m167,122l0,-3l-52,0l0,1q0,8,-5,13q-6,5,-17,5q-11,0,-17,-4q-6,-3,-6,-8q0,-6,8,-10q8,-3,26,-6q21,-5,34,-9q13,-5,23,-15q10,-11,11,-29q0,-30,-21,-45q-21,-15,-55,-15q-40,0,-63,14q-22,13,-22,47l52,0q0,-13,7,-17q7,-4,21,-4q10,0,17,2q7,2,7,9q0,6,-8,9q-7,4,-24,7q-21,5,-35,9q-14,5,-24,17q-10,11,-10,30q0,28,21,42q22,13,56,13q33,0,54,-13q21,-14,22,-40z"],"T":[181,"m118,128l0,-128l-56,0l0,128l-56,0l0,44l168,0l0,-44z"],"U":[208,"m104,-3q-41,0,-63,19q-22,18,-22,53l0,103l55,0l0,-102q0,-14,8,-23q7,-9,22,-9q15,0,23,9q8,9,8,23l0,102l55,0l0,-103q0,-35,-22,-53q-23,-19,-64,-19z"],"V":[195,"m65,0l-61,172l59,0l35,-115l1,0l35,115l56,0l-61,-172z"],"W":[250,"m148,0l-22,105l-1,0l-23,-105l-60,0l-41,172l58,0l20,-97l1,0l19,97l55,0l20,-97l1,0l19,97l55,0l-40,-172z"],"X":[195,"m195,0l-67,0l-32,54l-1,0l-32,-54l-62,0l62,91l-56,81l67,0l26,-44l1,0l26,44l62,0l-56,-81z"],"Y":[195,"m125,0l-55,0l0,67l-68,105l63,0l33,-57l1,0l33,57l61,0l-68,-105z"],"Z":[181,"m91,41l82,0l0,-41l-167,0l0,18l80,113l-74,0l0,41l159,0l0,-18z"],"[":[97,"m56,159l0,-173l29,0l0,-26l-68,0l0,224l68,0l0,-25z"],"\\":[70,"m39,-12l-39,196l30,0l40,-196z"],"]":[97,"m17,-40l0,26l28,0l0,173l-28,0l0,25l68,0l0,-224z"],"^":[165,"m116,84l-33,53l-33,-53l-36,0l51,88l35,0l51,-88z"],"_":[125,"m0,-31l0,15l125,0l0,-15z"],"`":[83,"m46,148l-40,32l0,1l49,0l23,-33z"],"a":[167,"m149,92l0,-51q0,-5,2,-7q2,-3,6,-3l9,0l0,-29q-1,0,-4,-2q-3,-1,-9,-2q-6,-1,-13,-1q-15,0,-24,4q-10,5,-13,13q-10,-8,-21,-12q-12,-5,-28,-5q-46,0,-46,37q0,19,10,29q10,11,30,14q19,4,51,4l0,7q0,7,-6,11q-5,4,-13,4q-8,0,-14,-2q-5,-3,-5,-9l0,-1l-49,0q-1,1,-1,3q0,19,18,30q18,11,51,11q31,0,50,-10q19,-10,19,-33zm57,41q0,-13,17,-13q10,0,17,5q8,6,8,13l0,12q-21,0,-32,-5q-10,-5,-10,-12z"],"b":[167,"m102,135q27,0,41,-17q15,-18,15,-52q0,-34,-15,-51q-14,-18,-41,-18q-27,0,-42,22l-4,-19l-41,0l0,181l50,0l0,-61q14,15,37,15zm65,70l0,-8q0,-13,5,-20q6,-8,17,-8q21,0,21,25l0,14q0,25,-21,25q-11,0,-17,-8q-5,-7,-5,-20z"],"c":[167,"m156,79l-48,0q0,22,-25,22q-24,0,-24,-28l0,-14q0,-28,25,-28q26,0,26,23l46,0q0,-29,-20,-43q-20,-14,-53,-14q-34,0,-54,18q-20,17,-20,51q0,34,20,52q20,17,54,17q33,0,53,-14q20,-14,20,-42z"],"d":[167,"m111,0l-4,19q-15,-22,-42,-22q-27,0,-41,18q-15,17,-15,51q0,34,15,52q14,17,41,17q23,0,37,-15l0,61l50,0l0,-181zm59,73l0,-14q0,-25,21,-25q11,0,17,8q5,7,5,20l0,8q0,13,-5,20q-6,8,-17,8q-21,0,-21,-25z"],"e":[167,"m158,66l0,-8l-99,0q0,-15,6,-22q7,-7,20,-7q13,0,19,5q6,5,6,14l48,0q0,-24,-18,-37q-19,-14,-54,-14q-36,0,-57,17q-20,17,-20,52q0,34,20,52q20,17,54,17q37,0,56,-17q19,-17,19,-52zm59,81l49,0q0,10,-6,16q-6,6,-17,6q-23,0,-26,-22z"],"f":[97,"m96,180l0,-29l-12,0q-8,0,-11,-3q-3,-3,-3,-11l0,-5l26,0l0,-34l-26,0l0,-98l-49,0l0,98l-19,0l0,34l19,0l0,6q0,25,12,36q13,10,36,10q5,0,14,-1q8,-1,13,-3z"],"g":[167,"m133,121q7,-5,11,-13q5,-7,5,-15q0,-21,-16,-32q-16,-11,-40,-11l-19,0q-16,0,-16,-7q0,-4,4,-6q3,-2,12,-2l45,0q22,0,33,-11q12,-12,12,-31q0,-14,-8,-25q-7,-10,-20,-15q-13,-5,-28,-5l-73,0q-9,0,-17,4q-8,4,-12,11q-5,8,-5,17q0,10,6,17q6,8,15,12q-6,5,-9,11q-4,6,-4,13q0,9,8,17q7,8,18,11q-10,6,-16,14q-6,8,-6,17q0,23,19,33q19,10,49,10q14,0,22,-1q12,7,16,14q4,6,4,9l41,0q0,-15,-8,-24q-8,-8,-23,-12zm62,93q0,-9,5,-13q5,-4,14,-4q9,0,14,4q5,4,5,13q0,8,-5,12q-5,4,-14,4q-8,0,-14,-4q-5,-4,-5,-12zm49,-12q0,-6,3,-9q4,-4,10,-4l39,0q5,0,9,4q4,3,4,9q0,6,-4,9q-4,3,-9,3l-39,0q-6,0,-10,-3q-3,-3,-3,-9z"],"h":[167,"m106,135q23,0,35,-13q11,-12,11,-36l0,-86l-50,0l0,80q0,8,-4,13q-4,5,-12,5q-10,0,-15,-6q-6,-6,-6,-14l0,-78l-50,0l0,181l50,0l0,-63q8,8,19,13q10,4,22,4z"],"i":[83,"m17,148l0,33l50,0l0,-33zm17,0l0,132l50,0l0,-132z"],"j":[83,"m17,148l0,33l50,0l0,-33zm21,-52q-7,0,-16,1q-10,1,-15,3l0,30l13,0q14,0,14,16l0,134l50,0l0,-139q0,-24,-11,-35q-11,-10,-35,-10z"],"k":[167,"m107,132l58,0l-49,-53l50,-79l-56,0l-28,45l-17,-16l0,-29l-50,0l0,182l50,0l0,-100z"],"l":[83,"m17,0l0,181l50,0l0,-181z"],"m":[250,"m235,86l0,-86l-49,0l0,80q0,8,-5,13q-4,5,-11,5q-9,0,-14,-6q-6,-6,-6,-14l0,-78l-50,0l0,80q0,8,-4,13q-4,5,-11,5q-9,0,-15,-6q-5,-6,-5,-14l0,-78l-50,0l0,132l41,0l3,-20q8,11,20,17q12,6,26,6q30,0,40,-23q8,11,20,17q12,6,25,6q23,0,34,-13q11,-13,11,-36z"],"n":[167,"m152,86l0,-86l-50,0l0,80q0,8,-4,13q-4,5,-12,5q-10,0,-15,-6q-6,-6,-6,-14l0,-78l-50,0l0,132l41,0l3,-20q8,11,20,17q13,6,27,6q23,0,35,-13q11,-12,11,-36z"],"o":[167,"m158,66q0,-34,-20,-51q-20,-18,-55,-18q-34,0,-54,18q-20,17,-20,51q0,34,20,52q20,17,54,17q35,0,55,-18q20,-17,20,-51zm59,73l0,-14q0,-28,24,-28q25,0,25,28l0,14q0,28,-25,28q-24,0,-24,-28z"],"p":[167,"m158,66q0,-34,-15,-52q-14,-17,-41,-17q-23,0,-37,15l0,-61l-50,0l0,181l41,0l4,-19q15,22,42,22q27,0,41,-17q15,-18,15,-52zm65,70l0,-8q0,-12,5,-20q6,-8,17,-8q21,0,21,26l0,13q0,25,-21,25q-11,0,-17,-7q-5,-8,-5,-21z"],"q":[167,"m107,113l4,19l41,0l0,-181l-50,0l0,61q-14,-15,-37,-15q-27,0,-41,17q-15,18,-15,52q0,34,15,52q14,17,41,17q27,0,42,-22zm59,73l0,-13q0,-26,21,-26q11,0,17,8q5,8,5,20l0,8q0,13,-5,21q-6,7,-17,7q-21,0,-21,-25z"],"r":[111,"m110,132l0,-41l-16,0q-15,0,-22,-8q-7,-8,-7,-24l0,-59l-50,0l0,132l41,0l3,-20q5,12,14,17q10,6,22,6q6,0,11,-1q4,-1,4,-2z"],"s":[153,"m141,93l-46,0q0,7,-7,10q-4,2,-11,2q-18,0,-18,-8q0,-5,6,-7q7,-2,21,-4q17,-3,29,-6q12,-3,21,-12q8,-9,8,-24q0,-25,-19,-36q-18,-11,-49,-11q-17,0,-33,5q-15,5,-25,15q-10,10,-10,26l46,0l0,-1q1,-8,7,-12q7,-3,15,-3q21,0,21,10q0,5,-7,7q-6,2,-21,5q-18,3,-29,6q-11,4,-20,12q-8,8,-8,23q0,25,18,35q18,10,48,10q26,0,45,-10q18,-11,18,-32z"],"t":[111,"m103,132l0,-34l-28,0l0,-50q0,-9,3,-13q3,-4,11,-4l14,0l0,-29q-6,-2,-15,-4q-10,-1,-17,-1q-22,0,-34,8q-12,8,-12,27l0,66l-18,0l0,34l20,0l11,40l37,0l0,-40z"],"u":[167,"m111,0l-3,20q-8,-11,-21,-17q-12,-6,-26,-6q-23,0,-35,13q-11,13,-11,37l0,85l49,0l0,-79q0,-9,5,-14q4,-5,12,-5q9,0,15,6q6,6,6,15l0,77l50,0l0,-132z"],"v":[153,"m50,0l-50,132l54,0l24,-82l2,0l24,82l49,0l-51,-132z"],"w":[236,"m139,0l-20,74l-1,0l-21,-74l-49,0l-48,132l54,0l20,-78l1,0l21,78l50,0l20,-78l1,0l21,78l48,0l-48,-132z"],"x":[167,"m166,0l-58,0l-25,42l-1,0l-26,-42l-55,0l51,70l-46,62l59,0l21,-35l1,0l21,35l55,0l-47,-63z"],"y":[153,"m39,-52q-16,0,-29,4l0,30l20,0q19,0,23,18l-53,132l54,0l25,-88l2,0l23,88l49,0l-47,-128q-10,-28,-25,-42q-15,-14,-42,-14z"],"z":[139,"m76,34l58,0l0,-34l-129,0l0,16l56,82l-53,0l0,34l124,0l0,-15z"],"{":[97,"m68,150l-2,-51q-1,-25,-25,-25l0,-3q24,0,25,-25l2,-51q1,-10,19,-10l0,-25l-22,0q-15,0,-25,7q-11,8,-11,21l0,61q0,7,-6,10q-6,4,-15,4l0,19q8,0,15,4q6,4,6,11l0,59q0,14,11,21q10,7,25,7l22,0l0,-24q-18,0,-19,-10z"],"|":[70,"m19,-53l0,235l31,0l0,-235z"],"}":[97,"m68,156l0,-59q0,-7,7,-11q6,-4,15,-4l0,-19q-9,0,-16,-4q-6,-3,-6,-10l0,-61q0,-13,-10,-21q-11,-7,-25,-7l-23,0l0,25q19,0,19,10l3,51q1,25,25,25l0,3q-24,0,-25,25l-3,51q0,10,-19,10l0,24l23,0q14,0,25,-7q10,-7,10,-21z"],"~":[165,"m113,50q-7,0,-14,2q-6,2,-16,6q-10,5,-17,7q-6,2,-14,2q-11,0,-20,-5q-10,-4,-16,-9q-6,-6,-6,-6l0,32q0,1,6,6q6,5,16,10q9,4,20,4q7,0,14,-2q7,-2,16,-6q10,-4,17,-7q7,-2,14,-2q11,0,21,5q9,4,15,10q6,5,6,5l0,-32q0,-1,-6,-6q-6,-5,-15,-10q-10,-4,-21,-4z"]}};
