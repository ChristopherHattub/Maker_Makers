      // =======================================================================
      // Models (source: tools/monster-mixer/models.js): reads the meshes that tools/monster-mixer/blender bakes, moves, mirrors and bends
      // them, and turns them into distances where the print needs them. A mesh is { p: points, n: normals, a: light 0-1, i: triangles }.
      // A shell is { c: colour key, d: 1 for a small detail, m: its mesh, f(x, y, z): signed distance, worked out on first use }.
      // =======================================================================
      var MESHES = {};
      function unpack(o) {
        var s = atob(o.b), at = 0, N = o.n, p = new Float32Array(N * 3), n = new Float32Array(N * 3), a = new Float32Array(N), t = o.t * 3, idx = N < 65536 ? new Uint16Array(t) : new Uint32Array(t), last = [0, 0, 0], i, high = 0;
        function get() { var v = 0, k = 0, b; do { b = s.charCodeAt(at++); v |= (b & 127) << k; k += 7; } while (b > 127); return (v >>> 1) ^ -(v & 1); }
        for (i = 0; i < N * 3; i++) p[i] = (last[i % 3] += get()) / 25;
        for (i = 0; i < N; i++) { var x = s.charCodeAt(at++) / 127.5 - 1, y = s.charCodeAt(at++) / 127.5 - 1, z = 1 - Math.abs(x) - Math.abs(y), q = Math.max(-z, 0), l; x += x > 0 ? -q : q; y += y > 0 ? -q : q; l = Math.hypot(x, y, z) || 1; n[i * 3] = x / l; n[i * 3 + 1] = y / l; n[i * 3 + 2] = z / l; }
        for (i = 0; i < N; i++) a[i] = s.charCodeAt(at++) / 255;
        for (i = 0; i < t; i++) { idx[i] = high - get(); if (idx[i] >= high) high = idx[i] + 1; }
        return { p: p, n: n, a: a, i: idx };
      }
      function model(name) { // the shells of a baked model; they are shared, so nothing may change them
        if (!MESHES[name]) { if (!MODEL_DATA[name]) throw new Error('No model ' + name); MESHES[name] = MODEL_DATA[name].map(function (o) { return shell(o.c, unpack(o), o.d); }); }
        return MESHES[name];
      }
      function lazy(o, key, make) { Object.defineProperty(o, key, { configurable: true, enumerable: true, get: function () { var v = make(); Object.defineProperty(o, key, { value: v, enumerable: true }); return v; } }); return o; }
      function shell(c, m, d) { var s = { c: c, m: m }; if (d) s.d = 1; return lazy(s, 'f', function () { return meshField(m); }); }
      function recolor(l, from, to) { return l.map(function (s) { return s.c === from ? alike(s, { c: to }) : s; }); }
      function alike(s, o) { var q = { c: o.c || s.c, m: s.m }; if (s.d) q.d = 1; return lazy(q, 'f', function () { return s.f; }); }

      // A move: { m: 3 x 3 matrix by rows, t: where the origin goes }.
      function sized(x, y, z, t) { return { m: [x, 0, 0, 0, y === undefined ? x : y, 0, 0, 0, z === undefined ? x : z], t: t || [0, 0, 0] }; }
      function posed(t, rx, ry, rz, k) { // turned round x, then y, then z (degrees), sized k and put at t
        var a = (rx || 0) * TAU / 360, b = (ry || 0) * TAU / 360, c = (rz || 0) * TAU / 360, A = Math.cos(a), B = Math.sin(a), C = Math.cos(b), D = Math.sin(b), E = Math.cos(c), F = Math.sin(c); k = k || 1;
        return { m: [E * C, E * D * B - F * A, E * D * A + F * B, F * C, F * D * B + E * A, F * D * A - E * B, -D, C * B, C * A].map(function (v) { return v * k; }), t: t };
      }
      function standing(p, n, k, roll) { // +y of the model along n
        var l = Math.hypot(n[0], n[1], n[2]) || 1, y = [n[0] / l, n[1] / l, n[2] / l], z = Math.abs(y[2]) > 0.98 ? [0, 1, 0] : [0, 0, 1], x = unit(cross3(y, z)); z = cross3(x, y);
        var a = (roll || 0) * TAU / 360, c = Math.cos(a), s = Math.sin(a), X = [0, 1, 2].map(function (i) { return x[i] * c - z[i] * s; }), Z = [0, 1, 2].map(function (i) { return x[i] * s + z[i] * c; });
        return { m: [X[0] * k, y[0] * k, Z[0] * k, X[1] * k, y[1] * k, Z[1] * k, X[2] * k, y[2] * k, Z[2] * k], t: p };
      }
      function facing(p, n, k, roll) { // +z of the model along n, its +y as upright as possible. k: a size, or one along each axis
        var l = Math.hypot(n[0], n[1], n[2]) || 1, z = [n[0] / l, n[1] / l, n[2] / l], x = unit(cross3([0, 1, 0], z)), y = cross3(z, x), a = (roll || 0) * TAU / 360, c = Math.cos(a), s = Math.sin(a), K = k.length ? k : [k, k, k];
        return { m: [(x[0] * c + y[0] * s) * K[0], (y[0] * c - x[0] * s) * K[1], z[0] * K[2], (x[1] * c + y[1] * s) * K[0], (y[1] * c - x[1] * s) * K[1], z[1] * K[2], (x[2] * c + y[2] * s) * K[0], (y[2] * c - x[2] * s) * K[1], z[2] * K[2]], t: p };
      }
      function cross3(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
      function unit(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
      function inverse(m) { var c = [m[4] * m[8] - m[5] * m[7], m[2] * m[7] - m[1] * m[8], m[1] * m[5] - m[2] * m[4], m[5] * m[6] - m[3] * m[8], m[0] * m[8] - m[2] * m[6], m[2] * m[3] - m[0] * m[5], m[3] * m[7] - m[4] * m[6], m[1] * m[6] - m[0] * m[7], m[0] * m[4] - m[1] * m[3]], d = m[0] * c[0] + m[1] * c[3] + m[2] * c[6]; return { m: c.map(function (v) { return v / d; }), d: d }; }
      function movedMesh(M, T) {
        var m = T.m, t = T.t, V = inverse(m), q = V.m, N = M.p.length, p = new Float32Array(N), n = new Float32Array(N), i, x, y, z, l, idx = M.i;
        for (i = 0; i < N; i += 3) {
          x = M.p[i]; y = M.p[i + 1]; z = M.p[i + 2]; p[i] = m[0] * x + m[1] * y + m[2] * z + t[0]; p[i + 1] = m[3] * x + m[4] * y + m[5] * z + t[1]; p[i + 2] = m[6] * x + m[7] * y + m[8] * z + t[2];
          var a = M.n[i], b = M.n[i + 1], c = M.n[i + 2]; x = q[0] * a + q[3] * b + q[6] * c; y = q[1] * a + q[4] * b + q[7] * c; z = q[2] * a + q[5] * b + q[8] * c; l = Math.hypot(x, y, z) || 1; n[i] = x / l; n[i + 1] = y / l; n[i + 2] = z / l;
        }
        if (V.d < 0) { idx = M.i.slice(); for (i = 0; i < idx.length; i += 3) { x = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = x; } }
        return { p: p, n: n, a: M.a, i: idx };
      }
      function moved(s, T, c) { // the same shell somewhere else
        var q = { c: c || s.c }; if (s.d) q.d = 1; lazy(q, 'm', function () { return movedMesh(s.m, T); });
        return lazy(q, 'f', function () { var f = s.f, m = inverse(T.m).m, t = T.t, M = T.m, k = Math.min(Math.hypot(M[0], M[3], M[6]), Math.hypot(M[1], M[4], M[7]), Math.hypot(M[2], M[5], M[8])); return function (x, y, z) { x -= t[0]; y -= t[1]; z -= t[2]; return f(m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z) * k; }; });
      }
      function moveAll(l, T) { return l.map(function (s) { return moved(s, T); }); }
      function twins(l) { return joined(l.concat(moveAll(l, sized(-1, 1, 1)))); } // the same on the other side
      function joined(l) { // shells of one colour become one
        var by = {}, out = [];
        l.forEach(function (s) { var k = s.c + (s.d || '') + (s.face ? 'f' : ''); if (!by[k]) out.push(by[k] = []); by[k].push(s); });
        return out.map(function (g) {
          if (g.length === 1) return g[0];
          var q = { c: g[0].c }; if (g[0].d) q.d = 1; if (g[0].face) q.face = 1; // an eye or a mouth
          lazy(q, 'm', function () {
            var N = 0, I = 0, at = 0, ai = 0; g.forEach(function (s) { N += s.m.a.length; I += s.m.i.length; });
            var r = { p: new Float32Array(N * 3), n: new Float32Array(N * 3), a: new Float32Array(N), i: N < 65536 ? new Uint16Array(I) : new Uint32Array(I) };
            g.forEach(function (s) { var m = s.m; r.p.set(m.p, at * 3); r.n.set(m.n, at * 3); r.a.set(m.a, at); for (var j = 0; j < m.i.length; j++) r.i[ai++] = m.i[j] + at; at += m.a.length; });
            return r;
          });
          return lazy(q, 'f', function () { var F = g.map(function (s) { return s.f; }); return function (x, y, z) { var d = F[0](x, y, z); for (var i = 1; i < F.length; i++) d = Math.min(d, F[i](x, y, z)); return d; }; });
        });
      }
      function bent(s, fn, c) { // every point goes where fn(x, y, z) says; the normals follow
        return shell(c || s.c, bentMesh(s.m, fn), s.d);
      }
      function bentMesh(M, fn) {
        var N = M.p.length, p = new Float32Array(N), n = new Float32Array(N), i, e = 0.12;
        for (i = 0; i < N; i += 3) { // the normal is carried by two short steps along the skin
          var x = M.p[i], y = M.p[i + 1], z = M.p[i + 2], a = [M.n[i], M.n[i + 1], M.n[i + 2]], u = unit(Math.abs(a[1]) < 0.8 ? cross3([0, 1, 0], a) : cross3([1, 0, 0], a)), v = cross3(a, u), o = fn(x, y, z), b = fn(x + u[0] * e, y + u[1] * e, z + u[2] * e), c = fn(x + v[0] * e, y + v[1] * e, z + v[2] * e);
          var w = unit(cross3([b[0] - o[0], b[1] - o[1], b[2] - o[2]], [c[0] - o[0], c[1] - o[1], c[2] - o[2]])); p[i] = o[0]; p[i + 1] = o[1]; p[i + 2] = o[2]; n[i] = w[0]; n[i + 1] = w[1]; n[i + 2] = w[2];
        }
        return { p: p, n: n, a: M.a, i: M.i };
      }

      // Signed distance to a closed mesh: exact next to the skin, carried on from node to node further out, straight lines beyond the grid.
      // Shells that run through each other count as one solid.
      function meshField(M, cell) {
        var P = M.p, I = M.i, lo = [BIG, BIG, BIG], hi = [-BIG, -BIG, -BIG], i, j, k, c, q;
        for (i = 0; i < P.length; i++) { c = i % 3; if (P[i] < lo[c]) lo[c] = P[i]; if (P[i] > hi[c]) hi[c] = P[i]; }
        var big = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]); c = cell || clamp(big / 64, 0.3, 0.75);
        var pad = Math.min(3.2, Math.max(4 * c, big * 0.1)), O = lo.map(function (v) { return v - pad; }), nx = Math.ceil((hi[0] - lo[0] + 2 * pad) / c) + 1, ny = Math.ceil((hi[1] - lo[1] + 2 * pad) / c) + 1, nz = Math.ceil((hi[2] - lo[2] + 2 * pad) / c) + 1, nxy = nx * ny, n = nxy * nz, D = new Float32Array(n).fill(1e9), who = new Int32Array(n).fill(-1);
        function dist(t, x, y, z) { // squared distance from a point to triangle t
          var a = I[t] * 3, b = I[t + 1] * 3, d = I[t + 2] * 3, ax = P[a], ay = P[a + 1], az = P[a + 2], ux = P[b] - ax, uy = P[b + 1] - ay, uz = P[b + 2] - az, vx = P[d] - ax, vy = P[d + 1] - ay, vz = P[d + 2] - az, px = x - ax, py = y - ay, pz = z - az;
          var d1 = ux * px + uy * py + uz * pz, d2 = vx * px + vy * py + vz * pz, uu = ux * ux + uy * uy + uz * uz, uv = ux * vx + uy * vy + uz * vz, vv = vx * vx + vy * vy + vz * vz, s, w;
          var d3 = d1 - uu, d4 = d2 - uv, d5 = d1 - uv, d6 = d2 - vv, va, vb, vc;
          if (d1 <= 0 && d2 <= 0) s = w = 0; else if (d3 >= 0 && d4 <= d3) { s = 1; w = 0; } else if (d6 >= 0 && d5 <= d6) { s = 0; w = 1; } else {
            vc = d1 * d4 - d3 * d2; vb = d5 * d2 - d1 * d6; va = d3 * d6 - d5 * d4;
            if (vc <= 0 && d1 >= 0 && d3 <= 0) { s = d1 / (d1 - d3); w = 0; } else if (vb <= 0 && d2 >= 0 && d6 <= 0) { s = 0; w = d2 / (d2 - d6); } else if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { w = (d4 - d3) / (d4 - d3 + d5 - d6); s = 1 - w; } else { var e = 1 / (va + vb + vc); s = vb * e; w = vc * e; }
          }
          px -= ux * s + vx * w; py -= uy * s + vy * w; pz -= uz * s + vz * w; return px * px + py * py + pz * pz;
        }
        var turns = new Int8Array(n); // how often a ray from below has gone in, per crossing
        for (var t = 0; t < I.length; t += 3) {
          var A = I[t] * 3, B = I[t + 1] * 3, C = I[t + 2] * 3, x0 = Math.min(P[A], P[B], P[C]), x1 = Math.max(P[A], P[B], P[C]), y0 = Math.min(P[A + 1], P[B + 1], P[C + 1]), y1 = Math.max(P[A + 1], P[B + 1], P[C + 1]), z0 = Math.min(P[A + 2], P[B + 2], P[C + 2]), z1 = Math.max(P[A + 2], P[B + 2], P[C + 2]);
          var i0 = Math.floor((x0 - O[0]) / c), i1 = Math.ceil((x1 - O[0]) / c), j0 = Math.floor((y0 - O[1]) / c), j1 = Math.ceil((y1 - O[1]) / c), k0 = Math.floor((z0 - O[2]) / c), k1 = Math.ceil((z1 - O[2]) / c);
          for (k = k0; k <= k1; k++) for (j = j0; j <= j1; j++) for (i = i0, q = k * nxy + j * nx + i0; i <= i1; i++, q++) { var g = dist(t, O[0] + i * c, O[1] + j * c, O[2] + k * c); if (g < D[q]) { D[q] = g; who[q] = t; } }
          // crossings of upright rays through the nodes, moved by a hair so that they miss the corners
          var ux = P[B] - P[A], uy = P[B + 1] - P[A + 1], vx = P[C] - P[A], vy = P[C + 1] - P[A + 1], det = ux * vy - uy * vx; if (Math.abs(det) < 1e-12) continue;
          for (j = Math.max(j0, 0); j <= j1; j++) for (i = Math.max(i0, 0); i <= i1; i++) {
            var X = O[0] + i * c + 1.37e-4 - P[A], Y = O[1] + j * c + 2.71e-4 - P[A + 1], s = (X * vy - Y * vx) / det, w = (ux * Y - uy * X) / det; if (s < 0 || w < 0 || s + w > 1) continue;
            var h = Math.ceil((P[A + 2] + s * (P[B + 2] - P[A + 2]) + w * (P[C + 2] - P[A + 2]) - O[2]) / c); if (h < nz) turns[h * nxy + j * nx + i] += det < 0 ? 1 : -1;
          }
        }
        for (var pass = 0; pass < 2; pass++) for (var u = 0; u < n; u++) { // hand the nearest triangle on to the neighbours, forth and back
          q = pass ? n - 1 - u : u; i = q % nx; j = Math.floor(q / nx) % ny; k = Math.floor(q / nxy); var S = pass ? 1 : -1, best = D[q], tb = who[q], r = -1;
          for (var a = 0; a < 3; a++) {
            var at = a === 0 ? i + S : a === 1 ? j + S : k + S; if (at < 0 || at >= (a === 0 ? nx : a === 1 ? ny : nz)) continue;
            var o = who[q + S * (a === 0 ? 1 : a === 1 ? nx : nxy)]; if (o < 0 || o === tb || o === r) continue; r = o; var e = dist(o, O[0] + i * c, O[1] + j * c, O[2] + k * c); if (e < best) { best = e; tb = o; }
          }
          D[q] = best; who[q] = tb;
        }
        for (q = 0; q < nxy; q++) { var inn = 0; for (k = 0; k < nz; k++) { var z = q + k * nxy; inn += turns[z]; D[z] = inn > 0 ? -Math.sqrt(D[z]) : Math.sqrt(D[z]); } }
        var f = function (x, y, z) {
          var X = (x - O[0]) / c, Y = (y - O[1]) / c, Z = (z - O[2]) / c, a = X < 0 ? 0 : X > nx - 1.001 ? nx - 1.001 : X, b = Y < 0 ? 0 : Y > ny - 1.001 ? ny - 1.001 : Y, d = Z < 0 ? 0 : Z > nz - 1.001 ? nz - 1.001 : Z;
          var i = a | 0, j = b | 0, k = d | 0, q = i + nx * j + nxy * k, u = a - i, v = b - j, w = d - k, V = (((D[q] * (1 - u) + D[q + 1] * u) * (1 - v) + (D[q + nx] * (1 - u) + D[q + nx + 1] * u) * v) * (1 - w) + ((D[q + nxy] * (1 - u) + D[q + nxy + 1] * u) * (1 - v) + (D[q + nxy + nx] * (1 - u) + D[q + nxy + nx + 1] * u) * v) * w);
          X -= a; Y -= b; Z -= d; return X || Y || Z ? Math.sqrt(V * V + (X * X + Y * Y + Z * Z) * c * c) : V;
        };
        f.lo = lo; f.hi = hi; return f;
      }
      function boxOfMesh(M) { if (!M.box) { var lo = [BIG, BIG, BIG], hi = [-BIG, -BIG, -BIG], P = M.p; for (var i = 0; i < P.length; i++) { var c = i % 3; if (P[i] < lo[c]) lo[c] = P[i]; if (P[i] > hi[c]) hi[c] = P[i]; } M.box = [lo, hi]; } return M.box; }
