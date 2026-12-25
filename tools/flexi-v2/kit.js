      // =======================================================================
      // Articulated v2 kit (source: tools/flexi-v2/kit.js), shared by every dress-up articulated animal.
      // Shapes are signed distance functions f(x, y, z) in mm, negative inside. Axes: x right, y up, z out of the face. The animal
      // prints standing up, like it is shown. Every moving piece is a "bone" that rests on the bed at its own height `bed`; `Rig`
      // samples each paintable entry on a grid, props it up from below, cuts the joints and meshes it.
      // Inside a Grid the axes are the printer's: (x, -z, y - bed), so its third axis is always the print height.
      // =======================================================================
      var TAU = Math.PI * 2, BIG = 1e3;
      function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
      function lerp(a, b, t) { return a + (b - a) * t; }
      function smax(a, b, k) { var h = k - Math.abs(a - b); return h > 0 ? Math.max(a, b) + h * h / (4 * k) : Math.max(a, b); }
      function smin(a, b, k) { var h = k - Math.abs(a - b); return h > 0 ? Math.min(a, b) - h * h / (4 * k) : Math.min(a, b); }

      // ---- Primitives ----
      function ell(c, r) {
        var ax = 1 / r[0], ay = 1 / r[1], az = 1 / r[2];
        return function (x, y, z) {
          var a = (x - c[0]) * ax, b = (y - c[1]) * ay, d = (z - c[2]) * az, k0 = Math.sqrt(a * a + b * b + d * d);
          if (k0 < 1e-6) return -Math.min(r[0], r[1], r[2]);
          a *= ax; b *= ay; d *= az;
          return k0 * (k0 - 1) / Math.sqrt(a * a + b * b + d * d);
        };
      }
      function ball(c, r) { return function (x, y, z) { x -= c[0]; y -= c[1]; z -= c[2]; return Math.sqrt(x * x + y * y + z * z) - r; }; }
      function cap(a, b, ra, rb) { // round-ended rod, tapering from ra to rb
        if (rb === undefined) rb = ra;
        var dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], q = 1 / (dx * dx + dy * dy + dz * dz || 1);
        return function (x, y, z) {
          x -= a[0]; y -= a[1]; z -= a[2];
          var t = clamp((x * dx + y * dy + z * dz) * q, 0, 1), u = x - dx * t, v = y - dy * t, w = z - dz * t;
          return Math.sqrt(u * u + v * v + w * w) - (ra + (rb - ra) * t);
        };
      }
      function path(pts) { // chain of rods: [[x, y, z, r], ...]
        var l = [];
        for (var i = 1; i < pts.length; i++) l.push(cap(pts[i - 1], pts[i], pts[i - 1][3], pts[i][3]));
        return any(l);
      }
      // Solid of revolution about the y axis: r(v) is the radius at height v (0..h), rounded by e.
      function turned(rf, h, e) {
        e = e === undefined ? 0.8 : e;
        return function (x, y, z) {
          var r = Math.sqrt(x * x + z * z), a = (r - rf(clamp(y, 0, h))) * 0.9 + e, b = Math.max(-y, y - h) + e;
          return Math.min(Math.max(a, b), 0) + Math.sqrt(Math.max(a, 0) * Math.max(a, 0) + Math.max(b, 0) * Math.max(b, 0)) - e;
        };
      }
      function torus(R, r) { return function (x, y, z) { var q = Math.sqrt(x * x + z * z) - R; return Math.sqrt(q * q + y * y) - r; }; } // around y
      // A flat outline g(x, y) (2D distance) given thickness along z, with rounded edges.
      function slab(g, half, e) {
        e = Math.min(e === undefined ? 0.7 : e, half);
        return function (x, y, z) {
          var a = g(x, y) + e, b = Math.abs(z) - half + e;
          return Math.min(Math.max(a, b), 0) + Math.sqrt(Math.max(a, 0) * Math.max(a, 0) + Math.max(b, 0) * Math.max(b, 0)) - e;
        };
      }
      function pillow(g, h0, h1) { // a flat outline puffed up from h0 half thickness at the rim by h1 in the middle
        return function (x, y, z) {
          var d = g(x, y), t = clamp(-d / 5, 0, 1), a = d + h0, b = Math.abs(z) - h1 * t * (2 - t);
          return (Math.min(Math.max(a, b), 0) + Math.sqrt(Math.max(a, 0) * Math.max(a, 0) + Math.max(b, 0) * Math.max(b, 0)) - h0) * 0.85;
        };
      }
      // ---- 2D outlines ----
      function disc2(r) { return function (x, y) { return Math.sqrt(x * x + y * y) - r; }; }
      function box2(w, h, e) { return function (x, y) { var a = Math.abs(x) - w + e, b = Math.abs(y) - h + e; return Math.min(Math.max(a, b), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0)) - e; }; }
      function poly2(p) {
        return function (x, y) {
          var d = Infinity, s = 1, n = p.length;
          for (var i = 0, j = n - 1; i < n; j = i++) {
            var ex = p[j][0] - p[i][0], ey = p[j][1] - p[i][1], wx = x - p[i][0], wy = y - p[i][1];
            var t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey), 0, 1), bx = wx - ex * t, by = wy - ey * t;
            d = Math.min(d, bx * bx + by * by);
            var c1 = y >= p[i][1], c2 = y < p[j][1], c3 = ex * wy > ey * wx;
            if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
          }
          return s * Math.sqrt(d);
        };
      }
      // Smooth value k of rows sorted by their first number, monotone between them.
      function profile(pts, t, k) {
        var n = pts.length, i = 0;
        if (t <= pts[0][0]) return pts[0][k];
        if (t >= pts[n - 1][0]) return pts[n - 1][k];
        while (t > pts[i + 1][0]) i++;
        function slope(j) {
          if (j <= 0) return (pts[1][k] - pts[0][k]) / (pts[1][0] - pts[0][0]);
          if (j >= n - 1) return (pts[n - 1][k] - pts[n - 2][k]) / (pts[n - 1][0] - pts[n - 2][0]);
          var a = (pts[j][k] - pts[j - 1][k]) / (pts[j][0] - pts[j - 1][0]), b = (pts[j + 1][k] - pts[j][k]) / (pts[j + 1][0] - pts[j][0]);
          return a * b <= 0 ? 0 : (a + b) / 2;
        }
        var a = pts[i], b = pts[i + 1], d = b[0] - a[0], u = (t - a[0]) / d, u2 = u * u, u3 = u2 * u;
        return (2 * u3 - 3 * u2 + 1) * a[k] + (u3 - 2 * u2 + u) * d * slope(i) + (-2 * u3 + 3 * u2) * b[k] + (u3 - u2) * d * slope(i + 1);
      }
      function star2(n, R, r) {
        var p = [];
        for (var i = 0; i < n * 2; i++) { var a = Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r : R; p.push([q * Math.cos(a), q * Math.sin(a)]); }
        return poly2(p);
      }
      function heart2(s) {
        var p = [];
        for (var i = 0; i < 36; i++) {
          var t = i / 36 * TAU, q = Math.sin(t);
          p.push([s * q * q * q, s * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t) + 2.5) / 16]);
        }
        return poly2(p);
      }
      function ell2(c, r) { return function (x, y) { x = (x - c[0]) / r[0]; y = (y - c[1]) / r[1]; var k = Math.sqrt(x * x + y * y), q = Math.hypot(x / r[0], y / r[1]); return q < 1e-6 ? -Math.min(r[0], r[1]) : k * (k - 1) / q; }; }
      function rod2(a, b, ra, rb) { // tapering round-ended stroke
        if (rb === undefined) rb = ra;
        var dx = b[0] - a[0], dy = b[1] - a[1], q = 1 / (dx * dx + dy * dy);
        return function (x, y) { x -= a[0]; y -= a[1]; var t = clamp((x * dx + y * dy) * q, 0, 1); return Math.hypot(x - dx * t, y - dy * t) - ra - (rb - ra) * t; };
      }
      function flower2(n, R, dip) { return function (x, y) { return (Math.sqrt(x * x + y * y) - R + dip * (1 - Math.abs(Math.cos(Math.atan2(y, x) * n / 2)))) * 0.8; }; }

      // ---- Placing and combining ----
      // Rotate (degrees, about z then x then y in the shape's own axes), scale and move a shape.
      function put(f, at, rz, k, rx, ry) {
        k = k || 1;
        var c = Math.cos((rz || 0) * TAU / 360), s = Math.sin((rz || 0) * TAU / 360);
        var cx = Math.cos((rx || 0) * TAU / 360), sx = Math.sin((rx || 0) * TAU / 360), cy = Math.cos((ry || 0) * TAU / 360), sy = Math.sin((ry || 0) * TAU / 360);
        return function (x, y, z) {
          x = (x - at[0]) / k; y = (y - at[1]) / k; z = (z - at[2]) / k;
          var a = c * x + s * y, b = c * y - s * x, t;
          t = cx * b + sx * z; z = cx * z - sx * b; b = t;
          t = cy * a - sy * z; z = cy * z + sy * a;
          return f(t, b, z) * k;
        };
      }
      function any(l, k) { // union, melted together by k mm
        return function (x, y, z) {
          var d = l[0](x, y, z);
          for (var i = 1; i < l.length; i++) d = k ? smin(d, l[i](x, y, z), k) : Math.min(d, l[i](x, y, z));
          return d;
        };
      }
      function both() { var l = arguments; return function (x, y, z) { var d = -BIG; for (var i = 0; i < l.length; i++) d = Math.max(d, l[i](x, y, z)); return d; }; }
      function less(f, g) { return function (x, y, z) { return Math.max(f(x, y, z), -g(x, y, z)); }; }
      function grow(f, t) { return function (x, y, z) { return f(x, y, z) - t; }; }

      // ---- Sculpting ----
      // The skin of f at (x, y), seen from the front.
      function facing(f, x, y) { var z = 40, v; while (z > -20 && (v = f(x, y, z)) > 0.01) z -= Math.max(v * 0.6, 0.02); return z; }
      // Raises (deep < 0: sinks) the skin of f by `deep` along a line of points on it.
      function ridge(f, lines, deep, wide) {
        var near = any(lines);
        return function (x, y, z) { var d = f(x, y, z); if (d > 4 || d < -4 || z < 0) return d; var q = near(x, y, z) / wide; return q > 3 ? d : d - deep * Math.exp(-q * q); };
      }
      function onto(f, pts) { return path(pts.map(function (q) { return [q[0], q[1], facing(f, q[0], q[1]), 0]; })); } // [x, y] points laid on the skin of f
      function twin(f) { return function (x, y, z) { return f(Math.abs(x), y, z); }; } // the same on both sides
      function saw(t) { return Math.abs(((t % 1) + 1) % 1 - 0.5) * 2; } // 0..1..0
      // A closed outline through the points, rounded between them.
      function curve(p) {
        var out = [], n = p.length;
        p.forEach(function (b, i) { var a = p[(i + n - 1) % n], c = p[(i + 1) % n], d = p[(i + 2) % n]; for (var k = 0; k < 5; k++) { var t = k / 5, u = t * t, v = u * t; out.push([0, 1].map(function (q) { return 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * v); })); } });
        return poly2(out);
      }
      // A lock of hair: a leaf with a ridge down its back, along a bent line from a to b (pulled towards m), its flat side facing n. w, h: half width and height at the widest.
      function lock(a, m, b, n, w, h) {
        var N = 6, P = [], i, j, axis = cap(a, b, 0), reach = 0;
        for (i = 0; i <= N; i++) { var t = i / N; P.push([0, 1, 2].map(function (q) { return (1 - t) * (1 - t) * a[q] + 2 * t * (1 - t) * m[q] + t * t * b[q]; })); reach = Math.max(reach, axis(P[i][0], P[i][1], P[i][2])); }
        var S = [];
        for (i = 0; i < N; i++) {
          var p = P[i], d = [P[i + 1][0] - p[0], P[i + 1][1] - p[1], P[i + 1][2] - p[2]], l = Math.hypot(d[0], d[1], d[2]), k = (n[0] * d[0] + n[1] * d[1] + n[2] * d[2]) / l / l, u = [n[0] - k * d[0], n[1] - k * d[1], n[2] - k * d[2]], v = Math.hypot(u[0], u[1], u[2]) || 1;
          S.push([p[0], p[1], p[2], d[0], d[1], d[2], 1 / (l * l), u[0] / v, u[1] / v, u[2] / v]);
        }
        reach += Math.max(w, h);
        return function (x, y, z) {
          var far = axis(x, y, z) - reach; // never more than the real distance
          if (far > 1) return far;
          var best = BIG, bi = 0, bt = 0, bx, by, bz;
          for (j = 0; j < N; j++) { var s = S[j], X = x - s[0], Y = y - s[1], Z = z - s[2], t = clamp((X * s[3] + Y * s[4] + Z * s[5]) * s[6], 0, 1); X -= t * s[3]; Y -= t * s[4]; Z -= t * s[5]; var q = X * X + Y * Y + Z * Z; if (q < best) { best = q; bi = j; bt = t; bx = X; by = Y; bz = Z; } }
          var r = S[bi], up = bx * r[7] + by * r[8] + bz * r[9], side = Math.sqrt(Math.max(best - up * up, 0)), T = (bi + bt) / N, f = T < 0.42 ? 0.72 + 0.28 * Math.sin(T / 0.42 * Math.PI / 2) : Math.max(1 - Math.pow((T - 0.42) / 0.58, 1.3), 0.05);
          var e = side / (w * f), g = Math.abs(up) / (h * f), k = Math.pow(Math.pow(e, 1.12) + Math.pow(g, 1.12), 0.8929);
          return k < 1e-6 ? -Math.min(w, h) * f : (k - 1) * Math.sqrt(best) / k * 0.86;
        };
      }

      // A flat outline looked up from a table of samples 0.5 mm apart, for outlines with many corners. r: how far out it is needed exactly.
      function table2(g, r) {
        var n = Math.ceil(r * 4) + 1, v = new Float32Array(n * n), i, j;
        for (j = 0; j < n; j++) for (i = 0; i < n; i++) v[i + j * n] = g(i / 2 - r, j / 2 - r);
        return function (x, y) {
          var a = clamp((x + r) * 2, 0, n - 1.001), b = clamp((y + r) * 2, 0, n - 1.001), i = a | 0, j = b | 0, p = i + j * n, s = a - i, t = b - j, off = Math.hypot(Math.max(Math.abs(x) - r, 0), Math.max(Math.abs(y) - r, 0));
          return (v[p] + (v[p + 1] - v[p]) * s) * (1 - t) + (v[p + n] + (v[p + n + 1] - v[p + n]) * s) * t + off;
        };
      }
      // Many small shapes joined at once. Each 6 mm cube of space remembers which of them can matter in it.
      function crowd(list, k) {
        var S = 6, seen = new Map();
        return function (x, y, z) {
          var a = Math.floor(x / S), b = Math.floor(y / S), c = Math.floor(z / S), id = (a + 50) * 1e6 + (b + 50) * 1e3 + c + 50, near = seen.get(id), d, e, i;
          if (!near) {
            var v = list.map(function (f) { return f((a + 0.5) * S, (b + 0.5) * S, (c + 0.5) * S); }), m = Math.min.apply(null, v) + 11.5;
            near = list.filter(function (f, n) { return v[n] <= m; }); seen.set(id, near);
          }
          d = near[0](x, y, z);
          for (i = 1; i < near.length; i++) { e = near[i](x, y, z); if (e < d + k) d = smin(d, e, k); else if (e < d) d = e; }
          return d;
        };
      }

      // ---- Marching cubes (case table worked out here instead of typed in) ----
      var CORNER = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]];
      var EDGE = [[0, 1], [1, 2], [3, 2], [0, 3], [4, 5], [5, 6], [7, 6], [4, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
      var FACE = [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [2, 3, 7, 6], [1, 2, 6, 5], [0, 4, 7, 3]]; // counter-clockwise from outside
      var MC = (function () {
        var id = {}, faces = [], table = [];
        EDGE.forEach(function (e, i) { id[e[0] + '_' + e[1]] = id[e[1] + '_' + e[0]] = i; faces.push([]); });
        FACE.forEach(function (f, fi) { for (var k = 0; k < 4; k++) faces[id[f[k] + '_' + f[(k + 1) % 4]]].push(fi); });
        function shareFace(a, b) { return faces[a].some(function (f) { return faces[b].indexOf(f) >= 0; }); }
        for (var m = 0; m < 256; m++) {
          var next = {}, tris = [];
          FACE.forEach(function (f) { // each run of inside corners on a face is cut off on its own, so neighbours always agree
            for (var k = 0; k < 4; k++) {
              var a = f[k], b = f[(k + 1) % 4];
              if ((m >> a & 1) || !(m >> b & 1)) continue; // edge entering a run
              var j = k + 1;
              while (m >> f[(j + 1) % 4] & 1) j++;
              next[id[f[j % 4] + '_' + f[(j + 1) % 4]]] = id[a + '_' + b];
            }
          });
          var seen = {};
          Object.keys(next).forEach(function (s) {
            if (seen[s]) return;
            var loop = [], e = +s;
            while (!seen[e]) { seen[e] = 1; loop.push(e); e = next[e]; }
            var best = 0, bestBad = 99;
            for (var r = 0; r < loop.length; r++) { // fan from the corner whose diagonals stay off the cube's faces
              var bad = 0;
              for (var q = 2; q < loop.length - 1; q++) if (shareFace(loop[r], loop[(r + q) % loop.length])) bad++;
              if (bad < bestBad) { bestBad = bad; best = r; }
            }
            for (var t = 1; t < loop.length - 1; t++) tris.push(loop[best], loop[(best + t + 1) % loop.length], loop[(best + t) % loop.length]);
          });
          table.push(tris);
        }
        return table;
      })();

      // Samples of a shape on a box of nodes. Layers sit half a cell off z = 0, so the bed cut lands exactly on the bed.
      function Grid(lo, hi, c) {
        this.c = c;
        this.o = [Math.floor(lo[0] / c - 2) * c, Math.floor(lo[1] / c - 2) * c, -0.5 * c];
        this.n = [Math.ceil((hi[0] - this.o[0]) / c) + 3, Math.ceil((hi[1] - this.o[1]) / c) + 3, Math.ceil(hi[2] / c) + 4];
        this.v = new Float32Array(this.n[0] * this.n[1] * this.n[2]);
      }
      // Fills the grid with f, or joins f to what is there. Blocks of nodes far outside take the value at their centre.
      Grid.prototype.sample = function (f, join) {
        var n = this.n, o = this.o, c = this.c, v = this.v, B = 5, far = c * 6.5;
        for (var k0 = 0; k0 < n[2]; k0 += B) for (var j0 = 0; j0 < n[1]; j0 += B) for (var i0 = 0; i0 < n[0]; i0 += B) {
          var i1 = Math.min(i0 + B, n[0]), j1 = Math.min(j0 + B, n[1]), k1 = Math.min(k0 + B, n[2]);
          var m = f(o[0] + (i0 + 2) * c, o[1] + (j0 + 2) * c, o[2] + (k0 + 2) * c), skip = m > far;
          if (skip && join) continue;
          for (var k = k0; k < k1; k++) for (var j = j0; j < j1; j++) for (var i = i0, p = i0 + n[0] * (j + n[1] * k); i < i1; i++, p++) {
            var d = skip ? m : f(o[0] + i * c, o[1] + j * c, o[2] + k * c);
            if (!join || d < v[p]) v[p] = d;
          }
        }
        return this;
      };
      // Cuts away wherever one of the functions is positive. A block of nodes only looks at the cuts that come near it.
      Grid.prototype.trim = function (cuts) {
        var n = this.n, o = this.o, c = this.c, v = this.v, B = 5, lim = 2.5 * c;
        for (var k0 = 0; k0 < n[2]; k0 += B) for (var j0 = 0; j0 < n[1]; j0 += B) for (var i0 = 0; i0 < n[0]; i0 += B) {
          var near = null, i1 = Math.min(i0 + B, n[0]), j1 = Math.min(j0 + B, n[1]), k1 = Math.min(k0 + B, n[2]);
          for (var k = k0; k < k1; k++) for (var j = j0; j < j1; j++) for (var i = i0, p = i0 + n[0] * (j + n[1] * k); i < i1; i++, p++) {
            var q = v[p];
            if (q > lim) continue;
            if (!near) near = cuts.filter(function (f) { return f(o[0] + (i0 + 2) * c, o[1] + (j0 + 2) * c, o[2] + (k0 + 2) * c) > -6 * c; });
            for (var s = 0; s < near.length; s++) { var d = near[s](o[0] + i * c, o[1] + j * c, o[2] + k * c); if (d > q) q = d; }
            v[p] = q;
          }
        }
        return this;
      };
      // Closes the shape at the bed and at the edges of the box.
      Grid.prototype.close = function () {
        var n = this.n, v = this.v, p = 0, e = 0.5 * this.c;
        for (var k = 0; k < n[2]; k++) for (var j = 0; j < n[1]; j++) for (var i = 0; i < n[0]; i++, p++) {
          if ((k === 0 || k === n[2] - 1 || j === 0 || j === n[1] - 1 || i === 0 || i === n[0] - 1) && v[p] < e) v[p] = e;
          else if (k === 1 && v[p] < -e) v[p] = -e;
        }
        return this;
      };
      // Props everything up from the bed: a layer has to cover the one above it, less `reach` mm of overhang per mm of height.
      // Each layer is the one above pulled in sideways by that much, looking at the eight nodes around.
      Grid.prototype.prop = function (reach) {
        var w = this.n[0], L = w * this.n[1], v = this.v, d = 0.2 * reach * this.c, s = Math.min(reach, 1), t = Math.min(reach / Math.SQRT2, 1), near = [1, -1, w, -w, w + 1, w - 1, 1 - w, -1 - w];
        for (var i = v.length - L - 1; i >= 0; i--) {
          var u = v[i + L], old = v[i], q = u + d;
          if (q >= old) continue;
          for (var j = 0; j < 8 && q < old; j++) { var e = u + (v[i + L + near[j]] - u) * (j < 4 ? s : t); if (e > q) q = e; }
          if (q < old) v[i] = q;
        }
        return this;
      };
      // A copy with only the part above (side 1) or below (side -1) height h.
      Grid.prototype.slice = function (h, side) {
        var g = Object.create(Grid.prototype), L = this.n[0] * this.n[1], v = this.v.slice();
        g.c = this.c; g.o = this.o; g.n = this.n; g.v = v;
        for (var i = 0; i < v.length; i++) { var d = side * (h - (this.o[2] + Math.floor(i / L) * this.c)); if (d > v[i]) v[i] = d; }
        return g;
      };
      Grid.prototype.at = function (x, y, z) {
        var n = this.n, c = this.c, a = (x - this.o[0]) / c, b = (y - this.o[1]) / c, d = (z - this.o[2]) / c;
        var i = Math.floor(a), j = Math.floor(b), k = Math.floor(d);
        if (i < 0 || j < 0 || i > n[0] - 2 || j > n[1] - 2 || k > n[2] - 2) return 9 + c * (Math.max(-a, a - n[0] + 1, 0) + Math.max(-b, b - n[1] + 1, 0) + Math.max(d - n[2] + 1, 0));
        if (d < 1) { k = 1; d = 1; } // the lowest layer only closes the shape, see close()
        a -= i; b -= j; d -= k;
        var v = this.v, p = i + n[0] * (j + n[1] * k), q = p + n[0], L = n[0] * n[1];
        function row(s) { return v[s] + (v[s + 1] - v[s]) * a; }
        var e = row(p), f = row(p + L);
        return (e + (row(q) - e) * b) * (1 - d) + (f + (row(q + L) - f) * b) * d;
      };
      // The triangles, three corners each. `idx` on the result says which corners are the same point, for smooth shading.
      Grid.prototype.mesh = function () {
        var n = this.n, c = this.c, o = this.o, v = this.v, w = n[0], L = w * n[1], off = [0, 1, 1 + w, w, L, L + 1, L + 1 + w, L + w];
        var here = new Int32Array(L * 3).fill(-1), next = new Int32Array(L * 3).fill(-1), pos = [], out = [], i, j, k, e; // the points on the edges of this layer and the next
        function vert(p, i, j, k, e) {
          var a = EDGE[e][0], b = EDGE[e][1], pa = p + off[a], axis = e >= 8 ? 2 : (e % 4 === 1 || e % 4 === 3) ? 1 : 0, up = pa - k * L >= L, ids = up ? next : here, key = (pa - (up ? k + 1 : k) * L) * 3 + axis, id = ids[key];
          if (id >= 0) return id;
          var va = v[pa], vb = v[p + off[b]], t = clamp(va / (va - vb), 0.03, 0.97), A = CORNER[a], q = [i + A[0], j + A[1], k + A[2]];
          q[axis] += t;
          id = ids[key] = pos.length / 3;
          var z = o[2] + q[2] * c;
          pos.push(o[0] + q[0] * c, o[1] + q[1] * c, z < 0.2 * c ? 0 : z);
          return id;
        }
        for (k = 0; k < n[2] - 1; k++) {
          for (j = 0; j < n[1] - 1; j++) {
            var p = w * (j + n[1] * k), m, r = (v[p] < 0 ? 1 : 0) | (v[p + w] < 0 ? 8 : 0) | (v[p + L] < 0 ? 16 : 0) | (v[p + L + w] < 0 ? 128 : 0); // the four corners shared with the cell before
            for (i = 0; i < w - 1; i++, p++) {
              m = r | (v[p + 1] < 0 ? 2 : 0) | (v[p + 1 + w] < 0 ? 4 : 0) | (v[p + 1 + L] < 0 ? 32 : 0) | (v[p + 1 + L + w] < 0 ? 64 : 0);
              r = (m & 2) >> 1 | (m & 4) << 1 | (m & 32) >> 1 | (m & 64) << 1;
              if (m === 0 || m === 255) continue;
              var t = MC[m];
              for (e = 0; e < t.length; e++) out.push(vert(p, i, j, k, t[e]));
            }
          }
          var was = here; here = next; next = was.fill(-1);
        }
        var tri = new Float32Array(out.length * 3);
        for (i = 0; i < out.length; i++) { tri[i * 3] = pos[out[i] * 3]; tri[i * 3 + 1] = pos[out[i] * 3 + 1]; tri[i * 3 + 2] = pos[out[i] * 3 + 2]; }
        tri.idx = Uint32Array.from(out);
        return tri;
      };

      // ---- Print-in-place ball joint between two body pieces standing on the bed ----
      // z0: the gap plane, R: ball radius, g: clearance, bed: bed height. The piece in front (z > z0) carries the ball. Its centre is
      // 0.7 R up, so ball and stem print straight off the bed; the cavity in the piece behind closes with a 45 degree roof.
      // A ball under 4.5 mm would slip out of a plain round cavity (tools/flexi/check-joints.mjs): its underside tapers at 45 degrees and so
      // does the cavity, which leaves a hole at the bed that is smaller than the ball.
      function hitch(z0, R, g, bed) {
        var K = R < 4.5 ? 0.76 * R : BIG, slack = 1.25 * g, cz = z0 - R - 0.9, h = bed + 0.7 * R, stem = 0.46 * R, Rs = R + g, flare = Math.min(0.87, Math.asin((R - (R < 4.5 ? 0.9 : 0.45)) / (R + g))), widen = R < 4.5 ? clamp((R - 0.3 - stem - g) / Math.sqrt(Rs * Rs - (R - 0.3) * (R - 0.3)), 0.1, 0.36) : 0.4, ca = Math.cos(flare), sa = Math.sin(flare);
        return {
          c: [0, h, cz], R: R,
          peg: function (len) {          // the ball and its stem, reaching len mm forward into its host
            return function (x, y, z) {
              var a = z - cz, w = y - h, wu = Math.max(w, 0), t = clamp(a, 0, len);
              return smin(Math.max(Math.sqrt(a * a + x * x + w * w) - R, (Math.sqrt(a * a + x * x) - w) * 0.7071 - K), Math.sqrt((a - t) * (a - t) + x * x + wu * wu) - stem, 0.8);
            };
          },
          cut: function (x, y, z) {      // cavity and flared mouth, as a bone cut (positive inside)
            var a = z - cz, w = y - h, r = Math.sqrt(a * a + x * x), d = Math.max(Math.sqrt(r * r + w * w) - Rs, (r - w) * 0.7071 - K - slack);
            if (w > 0) d = Math.min(d, Math.max((r + w) * 0.7071 - Rs, w - Rs * 1.36, Rs * 0.7071 - w));    // roof, from where it touches the ball's cavity
            var q = Math.sqrt(x * x + (w > 0 ? w * w : 0));
            return -Math.min(d, Math.max(Math.min(q * ca - a * sa, (q - stem - g - widen * a) * 0.93), -a));    // mouth, with room for the stem down to the bed
          }
        };
      }

      // A ball on a stem. u: from the ball towards the piece it belongs to. The socket closes with a 45 degree roof when it opens downward.
      function ballPin(c, u, R, stem, g, lean) {
        function along(x, y, z) { return (x - c[0]) * u[0] + (y - c[1]) * u[1] + (z - c[2]) * u[2]; }
        function dist(x, y, z) { return Math.hypot(x - c[0], y - c[1], z - c[2]); }
        return {
          c: c, R: R,
          pin: function (len) { var s = cap(c, [c[0] + u[0] * len, c[1] + u[1] * len, c[2] + u[2] * len], stem, stem * 1.12); return function (x, y, z) { return smin(dist(x, y, z) - R, Math.max(s(x, y, z), along(x, y, z) - len), 0.8); }; }, // len: how far the stem goes, from the middle of the ball
          cut: function (x, y, z) {
            var d = dist(x, y, z), t = along(x, y, z), q = Math.sqrt(Math.max(d * d - t * t, 0)), w = y - c[1], s = d - R - g;
            if (u[1] < 0.3 && w > 0) s = Math.min(s, Math.max((Math.hypot(x - c[0], z - c[2]) + w) * 0.7071 - R - g, w - (R + g) * 1.3));
            return -Math.min(s, Math.max((q - stem - g - lean * Math.max(t, 0)) * 0.95, -t));
          }
        };
      }

      // ---- Joints that print hanging free, without support inside ----
      // A pin for sideways wiggle: two cones base to base on an upright axis, on a stem of diamond section, so every face is 45 degrees or steeper.
      // c: its centre, in the piece behind; the stem runs to +z into the piece in front.
      function conePin(c, R, g, flare) { // flare: how fast the mouth widens for the stem, which is also how far it swings
        if (flare === undefined) flare = 0.24;
        var sx = 0.46 * R, sy = 0.74 * R, top = R - 0.9, q = Math.hypot(sx, sy);
        function stem(x, w, e) { return (Math.abs(x) * sy + Math.abs(w) * sx - sx * sy) / q - e; }
        return {
          c: c, R: R,
          pin: function (len) {
            return function (x, y, z) { var w = y - c[1], a = z - c[2], r = Math.hypot(x, a); return smin(Math.max((r + Math.abs(w) - R) * 0.7071, r - R + 0.5, Math.abs(w) - top), Math.max(stem(x, w, 0), -a, a - len), 0.5); };
          },
          cut: function (x, y, z) { // positive inside
            var w = y - c[1], a = z - c[2], r = Math.hypot(x, a);
            return -Math.min(Math.max((r + Math.abs(w) - R) * 0.7071 - g, r - R + 0.5 - g, w - top - g - 0.12, -w - top - 0.56), Math.max(stem(x, w, g + flare * Math.max(a, 0)), -a));
          }
        };
      }

      // A knee that prints lying down: a flat tongue between two cheeks, held by a 45 degree cone on each side. The axis runs along x through (0, yc, 0).
      // The fork belongs to the piece on the -z side and the tongue to the one on the +z side. R: radius of both, t: half the tongue, w: half the whole width.
      function hinge(yc, R, g, t, w, low) { // low: how far the neck of the tongue reaches below the axis (yc takes it down to the bed)
        var rb = 0.54 * R, deep = Math.min(w - t - g, 0.72 * rb), far = R * 1.1 + g; // far: what each side leaves free round the axis, foot of the print included
        function drop(y, z, r) { var v = y - yc; return Math.min(Math.hypot(v, z) - r, Math.max((Math.abs(z) - v - 1.414 * r) * 0.7071, v + 0.7071 * r)); } // a disc that stands on the bed
        return {
          y: yc, R: R, far: far, w: w,
          cheeks: function (x, y, z) { return Math.max(Math.abs(x) - w, drop(y, z, R)); },                       // the round end of the fork
          slot: function (x, y, z) {                                                                             // positive where the fork is open
            var X = Math.abs(x), r = Math.hypot(y - yc, z);
            return -Math.min(Math.max(X - t - g, -far - z), Math.max((r + X - t - rb) * 0.7071 - g, X - t - deep - g, t - X));
          },
          clear: function (x, y, z) { var v = y - yc, u = v > 0.7071 * far ? 1.414 * far - v : Math.sqrt(Math.max(far * far - v * v, 0)); return (u - z) * 0.7071; }, // positive where the piece with the tongue has to stop
          tongue: function (x, y, z) {
            var X = Math.abs(x), r = Math.hypot(y - yc, z);
            var slab = Math.max(X - t, Math.min(drop(y, z, R), Math.max(Math.abs(y - yc) - 0.84 * R, -z, z - far - 0.8), low ? Math.max(Math.abs(y - yc + low / 2) - low / 2, -z, z - far - 0.8) : BIG));
            return Math.min(slab, Math.max((r + X - t - rb) * 0.7071, X - t - deep));
          }
        };
      }
      // One long body cut across into pieces that turn sideways on cone pins. s runs from the nose of the animal to its tail.
      // L: { J: where the pins sit, R: their radii, face: where each cut runs in the middle, mid: heights, crown: the s that is z = 0 for the piece in front }, sl: how much the gap opens to the sides.
      // Piece 0 is the front one, drawn in rig axes (z forwards); piece k hangs on pin k - 1, which is its origin, with its own z towards the tail.
      function slices(L, g, sl) {
        var J = L.J, n = J.length, fk = 1 / Math.sqrt(1 + sl * sl), pins = J.map(function (q, j) { return conePin([0, L.mid[j], 0], L.R[j], Math.min(g, 0.55)); });
        function pinned(f, j) { return function (x, y, s) { return f(x, y, J[j] - s); }; }
        var o = {
          n: n,
          own: function (k, f) { return k ? function (x, y, z) { return f(x, y, J[k - 1] + z); } : function (x, y, z) { return f(-x, y, L.crown - z); }; }, // from (x, y, s) to the axes of piece k
          front: function (k) { var f = L.face[k - 1]; return function (x, y, s) { return (f + g / 2 + sl * Math.abs(x) - s) * fk; }; }, // positive ahead of piece k
          rear: function (k) { var f = L.face[k]; return function (x, y, s) { return s - f + g / 2; }; },                                // positive behind it
          hollow: function (k) { return k ? [[o.own(k, pinned(pins[k - 1].cut, k - 1)), 0.3]] : []; },                                  // room for the pin of the piece in front
          pin: function (k) { return o.own(k, pinned(pins[k].pin(k ? Math.min(L.R[k] + 5.4, J[k] - J[k - 1] - L.R[k - 1] - g - 1) : L.R[k] + 5.4), k)); },
          box: function (k, X, y0, y1, s0, s1, q) { return Object.assign({ box: k ? [[-X, y0, s0 - J[k - 1]], [X, y1, s1 - J[k - 1]]] : [[-X, y0, L.crown - s1], [X, y1, L.crown - s0]] }, q); }
        };
        return o;
      }

      // Solid all round the socket for ball r of joint J, up to the gap plane. A rounded head or stub curves away before it gets there
      // and leaves the ball nothing to hold on to, so its shape needs this added. Drawn like the socket, along +z.
      function cuff(J, r, g, wall, high) { // wall: thickness beside the cavity, high: not taller than this
        var w = r + g + (wall || 2.8), top = Math.min(J.c[1] + 1.36 * (r + g) + 1.4, high || 99), z1 = J.c[2] + r + 0.9 - g / 2;
        return function (x, y, z) { var X = Math.abs(x) / w, Y = Math.max(y, 0) / top; return Math.max((Math.pow(X * X * X * X + Y * Y * Y * Y, 0.25) - 1) * Math.min(w, top) * 0.9, J.c[2] - 2 - z, z - z1); };
      }

      // ---- Click-in ball joint for a piece printed on its own ----
      // c: ball centre, R: ball radius. The ball stands on an upright post and is split, so it squeezes through the socket's lip,
      // which is `bite` mm tighter all round. down: how far the split runs below the centre (longer bends easier).
      function snap(c, R, stem, down, flare) {
        var bite = 0.09 * R, lip = R - bite, drop = Math.sqrt(R * R - lip * lip), Rs = R + 0.12, fc = Math.cos(flare), fs = Math.sin(flare);
        return {
          c: c, R: R,
          post: function (foot, r1) {    // from height foot (radius r1) up to the ball
            return function (x, y, z) {
              x -= c[0]; y -= c[1]; z -= c[2];
              var r = Math.sqrt(x * x + z * z), t = clamp((c[1] - 0.55 * R - (y + c[1])) / Math.max(c[1] - 0.55 * R - foot, 0.1), 0, 1);
              var d = smin(Math.sqrt(r * r + y * y) - R, Math.max(r - lerp(stem, r1, t * t), y, foot - c[1] - y), 1.2);
              d = Math.max(d, Math.abs(z) - R + bite + 0.1);
              return Math.max(d, -Math.max(Math.abs(x) - 0.14 * R, -down - y)); // the split
            };
          },
          cut: function (x, y, z) {      // positive inside the socket, which opens downward
            x -= c[0]; y -= c[1]; z -= c[2];
            var r = Math.sqrt(x * x + z * z), d = Math.sqrt(r * r + y * y) - Rs;
            if (y > 0) d = Math.min(d, Math.max((r + y) * 0.7071 - Rs, y - Rs * 1.36));
            return -Math.min(d, Math.max((r - lip) * fc + (y + drop + 1.4) * fs, y + drop + 1.4), Math.max(r - lip, y)); // flare, then a 1.4 mm deep lip
          }
        };
      }

      // ---- Rig: bones, entries, cuts ----
      // Finished pieces are kept in Rig.memo under `key`, the settings they depend on, so an edit only rebuilds what it touches.
      function Rig(cell) { this.cell = cell; this.bones = {}; this.entries = []; this.key = ''; }
      Rig.memo = new Map();
      // bed: the height this bone stands on when printed.
      // cuts: [f, bias, ...]: f is positive where this bone may not be. The bias is added for wearables: below zero the body stops
      // short and the wearable forms the face (joint gaps), above zero the wearable stops short (sockets), so no two faces coincide.
      // lying: the piece prints on its back, so its height is z and `bed` is the z of its back.
      Rig.prototype.bone = function (id, bed, cuts, lying) { this.bones[id] = { id: id, bed: bed, cuts: cuts || [], lying: !!lying, skin: null, at: null }; return this; };
      // Adds a paintable piece to a bone. o: { box: [lo, hi], reach, cell, add: shape joined after the cuts, avoid: [[bone, mm or
      // function], ...], under: extra mm cut back at the joint faces, for a layer worn beneath another,
      // sole: { y, name, color } makes the part below height y a second paintable piece }
      Rig.prototype.add = function (bone, name, f, color, o) {
        var B = this.bones[bone], self = this, bed = B.bed, lying = B.lying, worn = !!B.skin, id = bone + '|' + name + '|' + this.cell + '|' + this.key + (o.sole ? '|sole' + o.sole.y.toFixed(2) : ''), old = Rig.memo.get(id);
        function print(f) { return lying ? function (a, b, c) { return f(a, b, c + bed); } : function (a, b, c) { return f(a, c + bed, -b); }; }
        function own(g) {
          B.skin = g;
          B.at = lying ? function (x, y, z) { var v = g.at(x, y, Math.max(z, bed) - bed); return z < bed ? Math.hypot(Math.max(v, 0), bed - z) : v; } : function (x, y, z) { var v = g.at(x, -z, Math.max(y, bed) - bed); return y < bed ? Math.hypot(Math.max(v, 0), bed - y) : v; };
        }
        function emit(tris, sole) {
          if (tris.length) self.entries.push({ bone: bone, name: name, tris: tris, color: color });
          if (sole && sole.length) self.entries.push({ bone: bone, name: o.sole.name, tris: sole, color: o.sole.color });
        }
        function skinOf(g) {
          var tris = g.mesh();
          for (var i = 0; i < tris.length; i += 3) { if (lying) tris[i + 2] += bed; else { var b = tris[i + 1]; tris[i + 1] = tris[i + 2] + bed; tris[i + 2] = -b; } }
          return tris;
        }
        if (old) {
          Rig.memo.delete(id); Rig.memo.set(id, old); // most recently used last
          if (!worn) own(old.g);
          emit(old.tris, old.sole);
          return;
        }
        var lo = o.box[0], hi = o.box[1], g = lying ? new Grid([lo[0], lo[1], 0], [hi[0], hi[1], hi[2] - bed], o.cell || this.cell) : new Grid([lo[0], -hi[2], 0], [hi[0], -lo[2], hi[1] - bed], o.cell || this.cell);
        var cuts = B.cuts.map(function (c) { var b = worn ? Math.max(c[1], 0) : Math.max(-c[1], 0); return function (x, y, z) { return c[0](x, y, z) + b + (o.under || 0); }; });
        g.sample(print(f));
        if (!o.free) g.prop(o.reach || 0.9); // free: hangs clear of the bed, as drawn
        (o.avoid || []).forEach(function (a) {
          var at = self.bones[a[0]] && self.bones[a[0]].at;
          if (at) cuts.push(function (x, y, z) { return (typeof a[1] === 'function' ? a[1](x, y, z) : a[1]) - at(x, y, z); });
        });
        g.trim(cuts.map(print));
        if (o.add) g.sample(print(o.add), true);
        g.close();
        if (!worn) own(g);
        var tris, sole = null;
        if (o.sole) { tris = skinOf(g.slice(o.sole.y - bed - 0.25, 1)); sole = skinOf(g.slice(o.sole.y - bed + 0.25, -1)); } // half a millimetre of overlap
        else tris = skinOf(g);
        emit(tris, sole);
        Rig.memo.set(id, { g: worn ? null : g, tris: tris, sole: sole });
        if (Rig.memo.size > 600) Rig.memo.delete(Rig.memo.keys().next().value);
      };
      // The bone's skin seen from the front at (x, y): the point there and the outward normal.
      Rig.prototype.front = function (bone, x, y) {
        var at = this.bones[bone].at, z = 45, v, e = 0.8;
        while (z > -45 && (v = at(x, y, z)) > 0) z -= Math.max(Math.min(v, 6) * 0.6, 0.05);
        var n = [at(x + e, y, z) - at(x - e, y, z), at(x, y + e, z) - at(x, y - e, z), at(x, y, z + e) - at(x, y, z - e)];
        var l = Math.hypot(n[0], n[1], n[2]) || 1;
        return { p: [x, y, z], n: [n[0] / l, n[1] / l, n[2] / l] };
      };
      // Point on a bone's skin at angle th around the upright line through z = zc (0 = front), at height y.
      Rig.prototype.around = function (bone, y, th, zc) {
        var at = this.bones[bone].at, r = 40, v, s = Math.sin(th), c = Math.cos(th);
        while (r > 1 && (v = at(r * s, y, zc + r * c)) > 0) r -= Math.max(Math.min(v, 6) * 0.6, 0.05);
        return { p: [r * s, y, zc + r * c], r: r };
      };
      // Stands a shape (drawn upright around y) at point o along the direction n.
      function standOn(f, o, n) {
        var l = Math.hypot(n[0], n[1], n[2]), nx = n[0] / l, ny = n[1] / l, nz = n[2] / l, q = 1 / (1 + ny);
        return function (x, y, z) { // the shortest turn that takes up to n, undone
          x -= o[0]; y -= o[1]; z -= o[2];
          var a = nx * x + nz * z;
          return f(x - nx * (y + a * q), ny * y + a, z - nz * (y + a * q));
        };
      }
      // Lays a shape (drawn in x/y, thickness z) on the skin at (x, y), turned rz degrees and facing outward.
      Rig.prototype.onFront = function (bone, f, x, y, rz, k, lift) {
        var s = this.front(bone, x, y), n = s.n, l = Math.hypot(n[2], n[0]) || 1, ux = n[2] / l, uz = -n[0] / l; // u = up x n, v = n x u
        var vx = n[1] * uz, vy = n[2] * ux - n[0] * uz, vz = -n[1] * ux, c = Math.cos((rz || 0) * TAU / 360), q = Math.sin((rz || 0) * TAU / 360);
        var o = [s.p[0] + n[0] * (lift || 0), s.p[1] + n[1] * (lift || 0), s.p[2] + n[2] * (lift || 0)];
        k = k || 1;
        return function (x, y, z) {
          x -= o[0]; y -= o[1]; z -= o[2];
          var a = x * ux + z * uz, b = x * vx + y * vy + z * vz, w = x * n[0] + y * n[1] + z * n[2];
          return f((c * a + q * b) / k, (c * b - q * a) / k, w / k) * k;
        };
      };

      // Lets things drawn for an upright neck or a level tail be worn on a leaning one: a look at the rig turned about the x axis. o: origin, a: lean in radians.
      function leaning(R, bone, o, a) {
        var c = Math.cos(a), s = Math.sin(a), V = Object.create(Rig.prototype), at = R.bones[bone].at;
        V.bones = {}; V.bones[bone] = { at: function (x, y, z) { return at(x, o[1] + y * c - z * s, o[2] + y * s + z * c); } };
        Object.defineProperty(V, 'key', { get: function () { return R.key; }, set: function (v) { R.key = v; } });
        V.add = function (b, name, f, color, q) {
          var r = 0; q.box.forEach(function (v) { r = Math.max(r, Math.abs(v[0]), Math.abs(v[1]), Math.abs(v[2])); });
          R.add(b, name, function (x, y, z) { y -= o[1]; z -= o[2]; return f(x, y * c + z * s, z * c - y * s); }, color, Object.assign({}, q, { box: q.world || [[q.box[0][0], Math.max(o[1] - r, R.bones[b].bed), o[2] - r], [q.box[1][0], o[1] + r, o[2] + r]] }));
        };
        return V;
      }

      // ---- Chains of links (arms, tails), printed in place ----
      // A link is drawn on its own with the middle of its inner ball at the origin and the chain running along +z.
      // Its sizes: { r: ball radius, w, h: half width and height (side, top: how far its own shape reaches, if that is further), from: the gap in front, to: the gap at the far end, next: where the next ball sits }.
      // Moves a shape or a triangle list from a link's own frame to its place in the chain.
      // The result is kept with the list, so a link that did not change stays the same array from build to build.
      function placeRing(tris, at) {
        var put = tris.put || (tris.put = new Map()), id = at.x + ',' + at.z + ',' + at.turn;
        if (put.has(id)) return put.get(id);
        if (put.size > 60) put.clear();
        var c = Math.cos(at.turn), s = Math.sin(at.turn), out = new Float32Array(tris.length);
        for (var i = 0; i < tris.length; i += 3) { out[i] = tris[i] * c + tris[i + 2] * s + at.x; out[i + 1] = tris[i + 1]; out[i + 2] = tris[i + 2] * c - tris[i] * s + at.z; }
        out.idx = tris.idx; put.set(id, out);
        return out;
      }
      function around(f, turn, r) { // a function drawn along +z, turned to face a chain and moved r mm out
        var c = Math.cos(turn), s = Math.sin(turn);
        return function (x, y, z) { return f(x * c - z * s, y, x * s + z * c - r); };
      }
      // The socket for the ball of the ring that follows: cavity, mouth, and a slot on top so the chain can curl up, wider towards the mouth for the sideways curl.
      function socket(J, r, g, closed) { // closed: no slot, just the roofed cavity
        var half = 0.46 * r + g + 0.1, c = J.c;
        if (closed) return function (x, y, z) { var ease = (r < 4.5 ? 0.25 : 0.35) * clamp(1.6 - y, 0, 1); return Math.max(J.cut(x, y, z) + 0.4 * ease, J.cut(x, y, z + ease) - Math.max(0, ease - z + c[2]) * 9); };
        return function (x, y, z) {
          var ease = 0.15 + 0.2 * clamp(1.4 - y, 0, 1); // more room at the first layers, which print wide
          return Math.max(J.cut(x, y, z), J.cut(x, y, z + ease) - Math.max(0, ease - z + c[2]) * 9, Math.min(y - c[1], half + 0.3 * Math.max(z - c[2], 0) - Math.hypot(x, Math.min(z - c[2], 0))));
        };
      }
      function mix(a, b, t) { // two '#rrggbb' colours
        var o = '#';
        for (var i = 1; i < 7; i += 2) o += ('0' + Math.round(lerp(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), t)).toString(16)).slice(-2);
        return o;
      }
      // The cuts and the hook of link a, with link b after it (none for the tip). slotted: the sockets are open on top.
      function linkJoint(a, b, g, slotted) {
        var own = hitch(a.from, a.r, g, 0), peg = own.peg(a.from + 1.5 - 0.46 * a.r); // ends inside the wall before the next ball
        var sl = a.slope || 0.33, lift = a.lift || 0, fk = 0.94 / Math.sqrt(1 + Math.max(0, sl * sl + lift * lift - 0.11)); // slope: how far it can curl sideways, lift: how far it can curl up
        var front = function (x, y, z) { return (a.from + g / 2 + sl * Math.hypot(x, (a.ky === undefined ? 0.4 : a.ky) * (y - a.r)) + lift * Math.max(y - a.r, 0) - z) * fk; };
        var fin = function (x, y, z) { // fills the slot above the stem, sloping so the chain can still curl up
          return Math.max(Math.abs(x) - 0.44 * a.r, (y - a.r * 1.25 - (z + 0.2 * a.r) * 1.05) * 0.69, y - a.h * 0.86, -z - 0.2 * a.r, z - a.from - 1.4);
        };
        var cuts = [[front, 0]];
        if (b) cuts.push([socket(hitch(a.next + b.r + 0.9, b.r, g, 0), b.r, g), 0], [function (x, y, z) { return z - a.to + g / 2; }, 0]);
        return { front: front, cuts: cuts, hook: slotted ? any([peg, fin], 0.6) : peg };
      }

      // A leg's axle: a stem that flares at 45 degrees into a double cone, so it prints lying down and cannot pull out. a: distance
      // from the middle of the body, rad: distance from the axle line, x0: the face of the body.
      function axle(a, rad, x0) {
        var am = x0 - 3.2, lim = a < am ? 4.7 - (am - a) : Math.max(2.7, 4.7 - (a - am));
        return Math.max((rad - lim) * 0.7071, am - 3.7 - a);
      }

      // One spike of the back, standing at point o. half: half length of a sail piece.
      function spike(kind, o, k, half) {
        if (kind === 1) return cap([o[0], o[1], o[2]], [o[0], o[1] + 5.6 * k, o[2] - 1 * k], 3.1 * k, 0.9 * k);
        if (kind === 2) return put(slab(poly2([[-4, -1], [4, -1], [5, 3], [0, 9], [-5, 3]]), 1.3, 0.7), o, 0, k, 0, 90);
        if (kind === 3) return ell([o[0], o[1] + 0.6 * k, o[2]], [3.2 * k, 3.4 * k, 3.6 * k]);
        if (kind === 4) return put(slab(heart2(4.6), 1.5, 0.8), [o[0], o[1] + 3.2 * k, o[2]], 0, k, 0, 90);
        return function (x, y, z) { // a sail: a thin wavy-topped fin
          var u = clamp((z - o[2]) / half, -1, 1);
          return Math.max(Math.abs(x - o[0]) - 1.1, Math.abs(z - o[2]) - half, y - o[1] - (5 + 2.4 * Math.cos(u * Math.PI / 2)) * k, o[1] - 2 - y) * 0.9;
        };
      }

      // ---- Whole chains ----
      // Fills in from, next and to. wall: solid length between a link's own ball and the next socket, len: length of the last link.
      function sizeLinks(links, g) {
        links.forEach(function (a, i) {
          var b = links[i + 1];
          a.from = a.r + 0.9; a.next = b ? a.from + (a.wall || 2.4) + b.r + g : 0; a.to = b ? a.next + b.r + 0.9 : a.from + a.len;
        });
        return links;
      }
      // Where each link sits, starting at (x, z) and heading turn. bend(i) is the turn at link i's joint.
      function runLinks(links, x, z, turn, bend) {
        return links.map(function (a, i) {
          if (i) turn += bend(i);
          var at = { x: x, z: z, turn: turn, bend: i ? bend(i) : 0 };
          x += a.next * Math.sin(turn); z += a.next * Math.cos(turn);
          return at;
        });
      }
      function openLink(a, b, g) { return a.h * 0.9 < 0.7 * b.r + 1.36 * (b.r + g) + 1.3; } // too low to roof over the next ball: the socket gets a slot on top
      // The plain body of a link: round on top, flat below, a little narrower where it hooks in. pinch: 0..1.
      function linkBody(a, tip, pinch) {
        var len = a.to - a.from, q = pinch === undefined ? 0.2 : pinch;
        return function (x, y, z) {
          var u = clamp((z - a.from) / len, 0, 1), e = tip ? Math.sqrt(Math.max(1 - Math.pow(clamp((u - 0.2) / 0.8, 0, 1), 2), 0.02)) : 1 - 0.35 * q * u, s = (1 - q + q * Math.sin(clamp(u / 0.4, 0, 1) * Math.PI / 2)) * e, w = a.w * s, h = a.h * (tip ? 0.35 + 0.65 * s : s) * 0.56;
          return (Math.hypot(x / w, (y - h * 0.78) / h) - 1) * Math.min(w, h) * 0.9;
        };
      }
      // Builds every link in its own frame in rig S. o: { g, id: bone name before the number, color(i), key(i), shape(a, i, tip), cuts(a, i), sole(a, i), first: true when the piece in front has a slotted socket,
      // deco(a, i, c) adds what sits on a link; c: { id, tip, at, mid, top(z): height of the skin, box } }
      // same(i): optional; links with the same sizes and the same answer are built once and copied, so whatever o draws has to follow from it.
      function buildLinks(S, links, o) {
        var g = o.g, seen = {};
        links.forEach(function (a, i) {
          var b = links[i + 1], prev = links[i - 1], tip = !b, id = o.id + i, J = linkJoint(a, b, g, prev ? openLink(prev, a, g) : !!o.first), k = tip ? 0.3 : a.round || 1.4;
          if (b && !openLink(a, b, g)) J.cuts[1] = [socket(hitch(a.next + b.r + 0.9, b.r, g, 0), b.r, g, true), 0];
          var shape = o.shape && o.shape(a, i, tip) || linkBody(a, tip), rim = b && b.r < 3.1 && cuff(hitch(a.next + b.r + 0.9, b.r, g, 0), b.r, g, 1.4, 0.88 * a.h);
          if (rim) shape = any([shape, rim], 0.8); // a slim round link has hardly any wall beside the ball near the bed
          var top = function (z, x) { var y = a.h + 4; while (y > 0 && S.bones[id].at(x || 0, y, z) > 0) y -= 0.1; return y; };
          var f = function (x, y, z) { return smax(smax(shape(x, y, z), J.front(x, y, z) + 0.1, 1.4), z - a.to + g / 2 + 0.1, k); };
          var box = { box: [[-a.w - 9, 0, -a.r - 2], [a.w + 9, a.h + 14, a.to + 18]], cell: o.fine };
          a.front = J.front;
          var sig = o.same && [a.r, a.w, a.h, a.next, a.to, a.slope, a.lift, b ? b.r : 0, prev ? openLink(prev, a, g) : '', o.key(i), o.same(i)].join('|'), twin = sig && seen[sig];
          if (twin) {
            S.bones[id] = twin.bone;
            twin.list.forEach(function (e) { S.entries.push({ bone: id, name: e.name === twin.id ? id : e.name.replace(/\d+/, i + 1), tris: e.tris, color: e.color }); });
            return;
          }
          var first = S.entries.length;
          S.key = o.key(i);
          S.bone(id, 0, J.cuts.concat(o.cuts ? o.cuts(a, i) : []));
          S.add(id, id, f, o.color(i), { add: J.hook, box: [[-(a.side || a.w) - 3, 0, -a.r - 2], [(a.side || a.w) + 3, (a.top || a.h) + 3, a.to + (tip ? 3 : 1)]], sole: o.sole && o.sole(a, i) });
          if (o.deco) o.deco(a, i, { id: id, tip: tip, at: S.bones[id].at, mid: lerp(a.from, a.to, tip ? 0.3 : 0.56), top: top, box: box });
          if (sig) seen[sig] = { id: id, bone: S.bones[id], list: S.entries.slice(first) };
        });
      }
      // Copies the finished links into rig R at their places in the chain.
      function placeLinks(R, S, id, chain, rename) {
        S.entries.forEach(function (e) {
          if (e.bone.indexOf(id) !== 0 || isNaN(e.bone.slice(id.length))) return;
          R.entries.push({ bone: rename ? rename(e.bone) : e.bone, name: rename ? rename(e.name) : e.name, tris: placeRing(e.tris, chain[+e.bone.slice(id.length)]), color: e.color });
        });
      }
      // A forearm and hand (or a shin and foot) that lie on the bed in front of an upper leg and hook into it with the same ball joints as a
      // tail, so elbows, wrists, knees and ankles really bend. links: sizes, inner one first. at: { x, z, turn } of the first ball, inside the upper leg.
      // The upper leg needs `host` melted into its shape and `cuts` among its cuts.
      function foreLeg(links, g, at) {
        sizeLinks(links, g);
        var a = links[0], J = hitch(a.from, a.r, g, 0), c = Math.cos(at.turn), s = Math.sin(at.turn);
        function own(f) { return function (x, y, z) { x -= at.x; z -= at.z; return f(x * c - z * s, y, x * s + z * c); }; }
        var w = a.r + g + 2.2;
        return {
          links: links, chain: runLinks(links, at.x, at.z, at.turn, function () { return 0; }), own: own,
          host: own(any([cuff(J, a.r, g, 2.2), cap([0, w * 0.76, -0.6], [0, w * 0.76, a.from - 1], w)], 1)),
          cuts: [[own(socket(J, a.r, g, true)), 0.3], [own(function (x, y, z) { return Math.min(z - a.from + g / 2, (z - a.from + a.h + 1.5 - y) * 0.7071); }), 0]] // above the joint the upper leg may lean out over it
        };
      }
      // For something bigger than its link (a saddle, wings): it may reach past the ends of link a once it is above height y0.
      function above(a, y0, g) { return function (x, y, z) { var past = Math.max(a.front(x, y, z), z - a.to + g / 2); return Math.min(past, y0 + Math.max(past, 0) - y); }; } // the reach slopes up at 45°
      // A fin that slopes from its root down to the tip. Under its rim it narrows at 45 degrees to a keel that stands on the bed, so it needs no support.
      // here(x, z): its outline from above, U(x, z): how far out a point is, len: to the tip, hr: height of the rim at the root, keel(x, z): the strip it stands on.
      function slopingFin(here, U, len, hr, keel, swell) {
        function rim(x, z) { var t = 1 - clamp(U(x, z) / (len * 0.86), 0, 1); return 0.5 + (hr - 0.5) * t * t; }
        return {
          rim: rim,
          at: function (x, y, z) {
            var d = here(x, z), m = rim(x, z);
            return smax(Math.min(Math.max(d, (d + m - y) * 0.7071), Math.max(keel(x, z), y - m)), (y - m - 1.7 - (swell === undefined ? 2.6 : swell) * (1 - Math.exp(Math.min(d, 0) / 4))) * 0.8, 1);
          }
        };
      }
      // A shallow groove all round a shape at the surface where h(x, y, z) = 0.
      function groove(f, h, half, deep) { return function (x, y, z) { var d = f(x, y, z); return Math.max(d, Math.min(half - Math.abs(h(x, y, z)), d + deep)); }; }
      // Makes a placed link known to rig R as well, so that legs can keep clear of it and things can be put on it in the animal's own axes.
      function shareLink(R, S, id, at) {
        var B = S.bones[id], c = Math.cos(at.turn), s = Math.sin(at.turn);
        function own(f) { return function (x, y, z) { x -= at.x; z -= at.z; return f(x * c - z * s, y, x * s + z * c); }; }
        R.bones[id] = { id: id, bed: B.bed, lying: false, skin: B.skin, at: own(B.at), cuts: B.cuts.map(function (q) { return [own(q[0]), q[1]]; }) };
      }
