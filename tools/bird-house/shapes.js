      // =======================================================================
      // Shapes (source: tools/bird-house/shapes.js). Millimetres, y up. Every function returns closed shells as flat triangle lists.
      // An outline is a closed walk round the house seen from outside: t points right, n points out, d is depth into the wall.
      // =======================================================================
      var TAU = Math.PI * 2, DEG = Math.PI / 180, T3 = null;
      var SIDES = [{ n: [0, 1], t: [1, 0] }, { n: [1, 0], t: [0, -1] }, { n: [0, -1], t: [-1, 0] }, { n: [-1, 0], t: [0, 1] }]; // front, right, back, left
      function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
      function concat(list) {
        var n = 0, i, out, at = 0;
        for (i = 0; i < list.length; i++) n += list[i].length;
        out = new Float32Array(n);
        for (i = 0; i < list.length; i++) { out.set(list[i], at); at += list[i].length; }
        return out;
      }
      function tri(o, a, b, c) { o.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); }
      function quad(o, a, b, c, d) { tri(o, a, b, c); tri(o, a, c, d); }
      function orient(pos) { // turn a closed shell right side out
        var v = 0, i, t, s;
        for (i = 0; i < pos.length; i += 9) {
          v += pos[i] * (pos[i + 4] * pos[i + 8] - pos[i + 5] * pos[i + 7]) - pos[i + 1] * (pos[i + 3] * pos[i + 8] - pos[i + 5] * pos[i + 6]) + pos[i + 2] * (pos[i + 3] * pos[i + 7] - pos[i + 4] * pos[i + 6]);
        }
        if (v < 0) for (i = 0; i < pos.length; i += 9) for (t = 0; t < 3; t++) { s = pos[i + 3 + t]; pos[i + 3 + t] = pos[i + 6 + t]; pos[i + 6 + t] = s; }
        return pos;
      }
      function shifted(pos, dx, dy, dz) {
        var out = new Float32Array(pos.length), i;
        for (i = 0; i < pos.length; i += 3) { out[i] = pos[i] + dx; out[i + 1] = pos[i + 1] + dy; out[i + 2] = pos[i + 2] + dz; }
        return out;
      }

      // ---- outlines ----
      // cells: [[x, z], ...] on a grid of size C, joined into one outline (or several, for a ring of rooms). A run is one straight stretch of wall.
      function runsOf(cells, C, centre) {
        var has = {}, edges = [], byStart = {}, loops = [];
        cells.forEach(function (c) { has[c[0] + ',' + c[1]] = true; });
        cells.forEach(function (c) {
          var m = centre(c[0], c[1]);
          SIDES.forEach(function (s, k) {
            if (has[(c[0] + s.n[0]) + ',' + (c[1] + s.n[1])]) return;
            var e = { cell: c, side: k, a: [m[0] + (s.n[0] - s.t[0]) * C / 2, m[1] + (s.n[1] - s.t[1]) * C / 2], b: [m[0] + (s.n[0] + s.t[0]) * C / 2, m[1] + (s.n[1] + s.t[1]) * C / 2] };
            var key = e.a[0].toFixed(2) + ',' + e.a[1].toFixed(2);
            (byStart[key] = byStart[key] || []).push(e); edges.push(e);
          });
        });
        edges.forEach(function (first) {
          if (first.used) return;
          var loop = [], e = first;
          while (e && !e.used) {
            e.used = true; loop.push(e);
            var next = byStart[e.b[0].toFixed(2) + ',' + e.b[1].toFixed(2)].filter(function (q) { return !q.used; }), own = next.filter(function (q) { return q.cell === e.cell; });
            e = own[0] || next[0];
          }
          var i = 0; // start at a corner
          while (i < loop.length && loop[i].side === loop[(i + loop.length - 1) % loop.length].side) i++;
          loop = loop.slice(i).concat(loop.slice(0, i));
          var runs = [];
          loop.forEach(function (q) {
            var r = runs[runs.length - 1];
            if (!r || r.side !== q.side) { r = { side: q.side, a: q.a, len: 0, edges: [] }; runs.push(r); }
            r.edges.push({ cell: q.cell, off: r.len + C / 2 }); r.len += C;
          });
          loops.push(runs);
        });
        return loops;
      }
      // Points along one loop of runs. extra[i]: distances along run i that must be points too (edges of holes, joints of a pattern).
      function walk(runs, R, grow, extra) {
        var out = [], N = runs.length;
        runs.forEach(function (r, i) {
          var s = SIDES[r.side], nx = SIDES[runs[(i + 1) % N].side], pv = SIDES[runs[(i + N - 1) % N].side];
          function convex(a, b) { return a.t[0] * b.n[0] + a.t[1] * b.n[1] > 0; }
          var cv0 = convex(pv, s), cv1 = convex(s, nx), r0 = R, r1 = R, us = [r0, r.len - r1], k, a, j;
          (extra && extra[i] || []).forEach(function (u) { if (u > r0 + 0.02 && u < r.len - r1 - 0.02) us.push(u); });
          us.sort(function (p, q) { return p - q; });
          us = us.filter(function (u, k2) { return !k2 || u - us[k2 - 1] > 1e-3; });
          us.forEach(function (u) { out.push({ x: r.a[0] + s.t[0] * u + s.n[0] * grow, z: r.a[1] + s.t[1] * u + s.n[1] * grow, nx: s.n[0], nz: s.n[1], run: i, u: u }); });
          var ex = r.a[0] + s.t[0] * r.len, ez = r.a[1] + s.t[1] * r.len, sg = cv1 ? 1 : -1, c = [ex - s.t[0] * R - sg * s.n[0] * R, ez - s.t[1] * R - sg * s.n[1] * R];
          for (k = 1; k < 6; k++) {
            a = k / 6 * Math.PI / 2;
            j = [s.n[0] * Math.cos(a) + sg * s.t[0] * Math.sin(a), s.n[1] * Math.cos(a) + sg * s.t[1] * Math.sin(a)];
            out.push({ x: c[0] + j[0] * (sg * R + grow), z: c[1] + j[1] * (sg * R + grow), nx: j[0], nz: j[1], run: -1, u: 0 });
          }
        });
        return out;
      }
      function circleWalk(cx, cz, r, n, extra, from) { // u runs once round the tower, 0 at the front. from: where the seam is (default: the back)
        var us = [], i, half = Math.PI * r;
        if (from === undefined) from = -half;
        for (i = 0; i < n; i++) us.push(from + 2 * half * i / n);
        (extra || []).forEach(function (u) { us.push(u); });
        us.sort(function (a, b) { return a - b; });
        var keep = {}; (extra || []).forEach(function (u) { keep[u] = true; });
        us = us.filter(function (u, k) { return keep[u] ? (!k || u - us[k - 1] > 1e-3 || !keep[us[k - 1]]) : (!k || u - us[k - 1] > 0.4) && (k === us.length - 1 || us[k + 1] - u > 0.4); });
        return us.map(function (u) { var a = u / r; return { x: cx + r * Math.sin(a), z: cz + r * Math.cos(a), nx: Math.sin(a), nz: Math.cos(a), run: 0, u: u }; });
      }
      function rectWalk(x0, z0, x1, z1, r, k) { // rounded rectangle, the same number of points for every size
        var out = [], c = [[x1 - r, z1 - r, 0], [x1 - r, z0 + r, 1], [x0 + r, z0 + r, 2], [x0 + r, z1 - r, 3]], i, q, a;
        for (q = 0; q < 4; q++) for (i = 0; i <= k; i++) { a = (q + i / k) * Math.PI / 2; out.push([c[q][0] + r * Math.sin(a), c[q][1] + r * Math.cos(a), Math.sin(a), Math.cos(a)]); }
        return out;
      }
      function inside(w, d) { return w.map(function (p) { return [p.x - p.nx * d, p.z - p.nz * d]; }); }

      // ---- solids ----
      // A flat plate: outline and holes as [x, z] points, from y0 to y1.
      function plate(outer, holes, y0, y1) {
        var v2 = function (p) { return new T3.Vector2(p[0], p[1]); }, o = [];
        function area(l) { var s = 0, i; for (i = 0; i < l.length; i++) { var a = l[i], b = l[(i + 1) % l.length]; s += a[0] * b[1] - b[0] * a[1]; } return s; }
        function clean(l) { // earcut leaves out points on a straight line, which would open the seam to the side wall
          return l.filter(function (p, i) {
            var a = l[(i + l.length - 1) % l.length], b = l[(i + 1) % l.length];
            return Math.abs((p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0])) > 1e-4;
          });
        }
        outer = clean(outer); if (area(outer) < 0) outer = outer.slice().reverse();
        holes = (holes || []).map(function (h) { h = clean(h); return area(h) > 0 ? h.slice().reverse() : h; });
        var f = T3.ShapeUtils.triangulateShape(outer.map(v2), holes.map(function (h) { return h.map(v2); })), all = outer.concat.apply(outer, holes);
        f.forEach(function (t) {
          var a = all[t[0]], b = all[t[1]], c = all[t[2]];
          tri(o, [a[0], y0, a[1]], [b[0], y0, b[1]], [c[0], y0, c[1]]); tri(o, [a[0], y1, a[1]], [c[0], y1, c[1]], [b[0], y1, b[1]]);
        });
        [outer].concat(holes).forEach(function (l) {
          l.forEach(function (a, i) { var b = l[(i + 1) % l.length]; quad(o, [a[0], y0, a[1]], [a[0], y1, a[1]], [b[0], y1, b[1]], [b[0], y0, b[1]]); });
        });
        return orient(new Float32Array(o));
      }
      function disc(cx, cz, r, n) { var o = [], i; for (i = 0; i < n; i++) o.push([cx + r * Math.sin(TAU * (i + 0.25) / n), cz + r * Math.cos(TAU * (i + 0.25) / n)]); return o; }

      // The house wall: a closed walk, thick by `thick`, from y0 to y1, with real holes through it.
      // holes: { run, u0, u1, lo(u), hi(u) }, whose u0, u1 and points in between must be in the walk. relief(point, y): how far the outside stands out.
      function wall(w, y0, y1, thick, holes, relief, breaks) {
        var N = w.length, o = [], cols = [], i;
        holes = holes || [];
        function find(run, u) { var b = -1, bd = 0.02, k; for (k = 0; k < N; k++) if (w[k].run === run && Math.abs(w[k].u - u) < bd) { b = k; bd = Math.abs(w[k].u - u); } return b; }
        holes = holes.map(function (h) { return { i0: find(h.run, h.u0), i1: find(h.run, h.u1), h: h }; }).filter(function (h) { return h.i0 >= 0 && h.i1 > h.i0; });
        for (i = 0; i < N; i++) {
          var ys = [y0, y1], here = [];
          holes.forEach(function (q) { if (i >= q.i0 && i <= q.i1) { var a = q.h.lo(w[i].u), b = Math.max(a, q.h.hi(w[i].u)); here.push([a, b]); ys.push(a, b); } });
          (breaks || []).forEach(function (y) { if (y > y0 + 0.1 && y < y1 - 0.1 && !here.some(function (q) { return Math.abs(y - q[0]) < 0.12 || Math.abs(y - q[1]) < 0.12; })) ys.push(y); });
          ys.sort(function (a, b) { return a - b; });
          ys = ys.filter(function (y, k) { return !k || y - ys[k - 1] > 1e-3; });
          cols.push(ys.map(function (y) {
            var r = relief ? relief(w[i], y) : 0, p = w[i];
            return { y: y, o: [p.x + p.nx * r, y, p.z + p.nz * r], i: [p.x - p.nx * thick, y, p.z - p.nz * thick] };
          }));
        }
        function solid(strip) { // solid stretches between column `strip` and the next, as pairs of y at both ends
          var j = (strip + 1) % N, cut = [];
          holes.forEach(function (q) { if (strip >= q.i0 && strip + 1 <= q.i1) cut.push([q.h.lo(w[strip].u), q.h.hi(w[strip].u), q.h.lo(w[j].u), q.h.hi(w[j].u)]); });
          cut.sort(function (a, b) { return a[0] + a[2] - b[0] - b[2]; });
          var out = [], a = y0, b = y0;
          cut.forEach(function (c) { out.push([a, Math.max(c[0], a), b, Math.max(c[2], b)]); a = Math.max(c[1], c[0]); b = Math.max(c[3], c[2]); });
          out.push([a, y1, b, y1]);
          return out;
        }
        function part(col, a, b) { return col.filter(function (p) { return p.y > a - 1.5e-3 && p.y < b + 1.5e-3; }); }
        var spans = []; for (i = 0; i < N; i++) spans.push(solid(i));
        for (i = 0; i < N; i++) {
          var A = cols[i], B = cols[(i + 1) % N];
          spans[i].forEach(function (s) {
            var L = part(A, s[0], s[1]), M = part(B, s[2], s[3]), a = 0, b = 0;
            if (!L.length || !M.length) return;
            while (a < L.length - 1 || b < M.length - 1) {
              if (b === M.length - 1 || (a < L.length - 1 && L[a + 1].y <= M[b + 1].y)) { tri(o, L[a].o, M[b].o, L[a + 1].o); tri(o, L[a].i, L[a + 1].i, M[b].i); a++; }
              else { tri(o, L[a].o, M[b].o, M[b + 1].o); tri(o, L[a].i, M[b + 1].i, M[b].i); b++; }
            }
            quad(o, M[0].o, L[0].o, L[0].i, M[0].i);
            var l = L[L.length - 1], m = M[M.length - 1];
            quad(o, l.o, m.o, m.i, l.i);
          });
          // upright edges of holes: solid on one side of this column only
          var P = (i + N - 1) % N, k;
          for (k = 0; k < A.length - 1; k++) {
            var ym = (A[k].y + A[k + 1].y) / 2;
            var left = spans[P].some(function (s) { return ym > s[2] && ym < s[3]; }), right = spans[i].some(function (s) { return ym > s[0] && ym < s[1]; });
            if (left && !right) quad(o, A[k + 1].o, A[k].o, A[k].i, A[k + 1].i);
            else if (right && !left) quad(o, A[k].o, A[k + 1].o, A[k + 1].i, A[k].i);
          }
        }
        return orient(new Float32Array(o));
      }

      // Stacked rings with the same number of points, closed at both ends.
      function loft(rings) {
        var o = [], n = rings[0].length, i, j, k;
        for (k = 0; k < rings.length - 1; k++) for (i = 0; i < n; i++) { j = (i + 1) % n; quad(o, rings[k][i], rings[k][j], rings[k + 1][j], rings[k + 1][i]); }
        [[rings[0], 1], [rings[rings.length - 1], 0]].forEach(function (e) {
          var c = [0, 0, 0]; e[0].forEach(function (p) { c[0] += p[0] / n; c[1] += p[1] / n; c[2] += p[2] / n; });
          for (i = 0; i < n; i++) { j = (i + 1) % n; if (e[1]) tri(o, c, e[0][j], e[0][i]); else tri(o, c, e[0][i], e[0][j]); }
        });
        return orient(new Float32Array(o));
      }
      // A closed band: loops of points joined in a circle (a frame round a hole).
      function band(loops) {
        var o = [], n = loops[0].length, m = loops.length, i, j, k;
        for (k = 0; k < m; k++) for (i = 0; i < n; i++) { j = (i + 1) % n; quad(o, loops[k][i], loops[k][j], loops[(k + 1) % m][j], loops[(k + 1) % m][i]); }
        return orient(new Float32Array(o));
      }
      // An outline in one upright plane pushed along the other axis. at(a, y, w) gives the point.
      function pushed(poly, w0, w1, at) {
        var v2 = poly.map(function (p) { return new T3.Vector2(p[0], p[1]); }), o = [], n = poly.length;
        if (T3.ShapeUtils.area(v2) < 0) { poly = poly.slice().reverse(); v2.reverse(); }
        T3.ShapeUtils.triangulateShape(v2, []).forEach(function (t) {
          var q = t.map(function (k) { return poly[k]; });
          tri(o, at(q[0][0], q[0][1], w0), at(q[2][0], q[2][1], w0), at(q[1][0], q[1][1], w0)); tri(o, at(q[0][0], q[0][1], w1), at(q[1][0], q[1][1], w1), at(q[2][0], q[2][1], w1));
        });
        poly.forEach(function (a, i) { var b = poly[(i + 1) % n]; quad(o, at(a[0], a[1], w0), at(b[0], b[1], w0), at(b[0], b[1], w1), at(a[0], a[1], w1)); });
        return orient(new Float32Array(o));
      }
      // A grid of points bent into a closed tile: rows[k][i], first row to last row, joined round.
      function tile(rows) {
        var o = [], n = rows[0].length, m = rows.length, i, k;
        for (k = 0; k < m; k++) for (i = 0; i < n - 1; i++) quad(o, rows[k][i], rows[k][i + 1], rows[(k + 1) % m][i + 1], rows[(k + 1) % m][i]);
        for (k = 1; k < m - 1; k++) { tri(o, rows[0][0], rows[k][0], rows[k + 1][0]); tri(o, rows[0][n - 1], rows[k + 1][n - 1], rows[k][n - 1]); }
        return orient(new Float32Array(o));
      }
      function box(at, x0, y0, z0, x1, y1, z1, ease) { // at(x, y, z) places it; the outer face (z1) can be a little smaller
        var e = ease || 0, p = function (x, y, z) { return at(x, y, z); };
        return tile([[p(x0, y0, z0), p(x1, y0, z0)], [p(x0 + e, y0 + e, z1), p(x1 - e, y0 + e, z1)], [p(x0 + e, y1 - e, z1), p(x1 - e, y1 - e, z1)], [p(x0, y1, z0), p(x1, y1, z0)]]);
      }

      // Normals for drawing: smooth across gentle bends, crisp over edges.
      function normalsOf(p, deg) {
        var n = p.length, fn = new Float32Array(n / 3), out = new Float32Array(n), cos = Math.cos(deg * DEG), map = new Map(), i, k, f;
        for (i = 0, f = 0; i < n; i += 9, f += 3) {
          var ux = p[i + 3] - p[i], uy = p[i + 4] - p[i + 1], uz = p[i + 5] - p[i + 2], vx = p[i + 6] - p[i], vy = p[i + 7] - p[i + 1], vz = p[i + 8] - p[i + 2];
          fn[f] = uy * vz - uz * vy; fn[f + 1] = uz * vx - ux * vz; fn[f + 2] = ux * vy - uy * vx;
          for (k = 0; k < 9; k += 3) {
            var key = (Math.round(p[i + k] * 50) + 32768) * 4294967296 + (Math.round(p[i + k + 1] * 50) + 32768) * 65536 + (Math.round(p[i + k + 2] * 50) + 32768), l = map.get(key);
            if (l) l.push(f); else map.set(key, [f]);
          }
        }
        for (i = 0, f = 0; i < n; i += 9, f += 3) {
          var ax = fn[f], ay = fn[f + 1], az = fn[f + 2], al = Math.sqrt(ax * ax + ay * ay + az * az) || 1;
          for (k = 0; k < 9; k += 3) {
            var list = map.get((Math.round(p[i + k] * 50) + 32768) * 4294967296 + (Math.round(p[i + k + 1] * 50) + 32768) * 65536 + (Math.round(p[i + k + 2] * 50) + 32768)), x = 0, y = 0, z = 0, q;
            for (q = 0; q < list.length; q++) {
              var g = list[q], bl = Math.sqrt(fn[g] * fn[g] + fn[g + 1] * fn[g + 1] + fn[g + 2] * fn[g + 2]) || 1;
              if ((ax * fn[g] + ay * fn[g + 1] + az * fn[g + 2]) / (al * bl) >= cos) { x += fn[g]; y += fn[g + 1]; z += fn[g + 2]; }
            }
            var len = Math.sqrt(x * x + y * y + z * z);
            if (len < 1e-9) { x = ax; y = ay; z = az; len = al; }
            out[i + k] = x / len; out[i + k + 1] = y / len; out[i + k + 2] = z / len;
          }
        }
        return out;
      }
