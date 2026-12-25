      // =======================================================================
      // Holiday kit, bridge (source: tools/holiday/adapt.js): turns what the holiday builders return (a Fig or a Flat) into the pieces the tabletop
      // mesher packs, applies the size and the visitor's own colours, and reads the Blender sculpts.
      // =======================================================================
      var COLORS = [['Snow white', '#ffffff'], ['Cream', '#fdf1d6'], ['Sunny yellow', '#ffd23f'], ['Gold', '#e0a82e'], ['Pumpkin', '#f28c28'], ['Berry red', '#d7263d'], ['Candy pink', '#ff8fc0'], ['Blush', '#ffc9d9'], ['Lavender', '#b79cf0'], ['Grape', '#6d3fb0'],
        ['Sky blue', '#7cc7f5'], ['Royal blue', '#2f5bd8'], ['Teal', '#1f9aa3'], ['Mint', '#8fe0c0'], ['Leaf green', '#3f9b4e'], ['Forest', '#24613b'], ['Sand', '#e6cc96'], ['Caramel', '#c98a45'], ['Chocolate', '#6b4226'], ['Silver', '#b8bec9'], ['Stone', '#8d94a3'], ['Midnight', '#20242e']];
      function hex(i) { return COLORS[i][1]; }
      // Turn (degrees, about x, then y, then z), scale and move triangles.
      function shift(t, at, rx, ry, rz, k) {
        k = k || 1;
        var D = TAU / 360, a = Math.cos((rx || 0) * D), b = Math.sin((rx || 0) * D), c = Math.cos((ry || 0) * D), d = Math.sin((ry || 0) * D), e = Math.cos((rz || 0) * D), f = Math.sin((rz || 0) * D), o = new Float32Array(t.length);
        for (var i = 0; i < t.length; i += 3) {
          var x = t[i] * k, y = t[i + 1] * k, z = t[i + 2] * k, q = a * y - b * z; z = b * y + a * z; y = q;
          q = c * x + d * z; z = c * z - d * x; x = q;
          q = e * x - f * y; y = f * x + e * y; x = q;
          o[i] = x + at[0]; o[i + 1] = y + at[1]; o[i + 2] = z + at[2];
        }
        return o;
      }
      // PAINTS (in a generator's shapes part): { cHat: /^hat$/, ... } lets the visitor recolour those pieces; -1 keeps the look's own colour.
      function finish(made, p) {
        var list = made.rig ? made.rig.entries : made, k = (p.size || 100) / 100, L = made.L || {};
        if (L.print && k !== 1) { L = Object.assign({}, L, { print: Object.assign({}, L.print) }); Object.keys(L.print).forEach(function (b) { var m = L.print[b]; if (m) L.print[b] = [m[0].map(function (v) { return v * k; })].concat(m.slice(1)); }); }
        return { L: L, entries: list.map(function (e) {
          var c = e.color, t = e.tris || e.positions;
          if (PAINTS) Object.keys(PAINTS).forEach(function (q) { if (p[q] >= 0 && PAINTS[q].test(e.name)) c = hex(Math.round(p[q])); });
          if (k !== 1) { var s = new Float32Array(t.length); for (var i = 0; i < t.length; i++) s[i] = t[i] * k; s.idx = t.idx; t = s; }
          return { name: e.name, bone: e.bone || e.name, color: c, tris: t };
        }) };
      }
      // Ready to draw: a grid's mesh already knows which corners are one point (idx) and is shaded softly; anything else keeps its crisp edges.
      var softly = new WeakMap();
      function drawable(t) {
        if (!t.idx) return drawableCrisp(t);
        var m = softly.get(t), idx = t.idx, n = 0, i, a, b, c;
        if (m) return m;
        for (i = 0; i < idx.length; i++) if (idx[i] >= n) n = idx[i] + 1;
        var P = new Float32Array(n * 3), N = new Float32Array(n * 3);
        for (i = 0; i < idx.length; i++) { a = idx[i] * 3; P[a] = t[i * 3]; P[a + 1] = t[i * 3 + 1]; P[a + 2] = t[i * 3 + 2]; }
        for (i = 0; i < t.length; i += 9) {
          var ux = t[i + 3] - t[i], uy = t[i + 4] - t[i + 1], uz = t[i + 5] - t[i + 2], wx = t[i + 6] - t[i], wy = t[i + 7] - t[i + 1], wz = t[i + 8] - t[i + 2], x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx;
          a = idx[i / 3] * 3; b = idx[i / 3 + 1] * 3; c = idx[i / 3 + 2] * 3;
          N[a] += x; N[a + 1] += y; N[a + 2] += z; N[b] += x; N[b + 1] += y; N[b + 2] += z; N[c] += x; N[c + 1] += y; N[c + 2] += z;
        }
        for (i = 0; i < N.length; i += 3) { var l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; }
        softly.set(t, m = { position: P, normal: N, index: idx });
        return m;
      }
      // ---- Blender sculpts ---- BLEND[name] = { o: corner, n: nodes, c: cell in mm, v: packed distances }. blend(name) is a shape function like any
      // other: put(), any(), less() and the props under overhangs all work on it. See tools/holiday/blender/kit.py for the packing.
      var blended = {};
      function blend(name) {
        if (blended[name]) return blended[name];
        var B = BLEND[name], bin = atob(B.v), nx = B.n[0], ny = B.n[1], nz = B.n[2], v = new Float32Array(nx * ny * nz), lim = B.c * 2, at = 0, i = 0, L = nx * ny;
        while (i < bin.length) { // a byte 0..250 is a distance; 254 and 255 start a run of far inside / far outside, with its length in the next two bytes
          var b = bin.charCodeAt(i++);
          if (b >= 254) { var n = bin.charCodeAt(i++); n += bin.charCodeAt(i++) << 8; v.fill(b === 254 ? -lim : lim, at, at + n); at += n; } else v[at++] = (b - 125) / 125 * lim;
        }
        // Only the skin is stored: walk outwards from it (and inwards) to fill in the rest, three axes there and back, good to a few percent.
        var da = B.c, db = B.c * 1.41, dc = B.c * 1.73, step = Int32Array.of(1, nx, L, 1 + nx, 1 + L, nx + L, nx - 1, L - 1, L - nx, 1 + nx + L, nx + L - 1, 1 + L - nx, L - 1 - nx), cost = Float32Array.of(da, da, da, db, db, db, db, db, db, dc, dc, dc, dc), N = v.length, edge = lim * 0.999, skin = new Uint8Array(N), n, q, w, u, best, e, m;
        for (n = 0; n < N; n++) { w = v[n]; if (w < edge && w > -edge) skin[n] = 1; else v[n] = w > 0 ? 1e3 : -1e3; }
        for (n = 0; n < N; n++) if (!skin[n]) { w = v[n]; best = Math.abs(w); for (m = 0; m < 13; m++) { q = n - step[m]; if (q < 0) continue; u = v[q]; if (u > 0 !== w > 0) continue; e = (u > 0 ? u : -u) + cost[m]; if (e < best) best = e; } v[n] = w > 0 ? best : -best; }
        for (n = N - 1; n >= 0; n--) if (!skin[n]) { w = v[n]; best = Math.abs(w); for (m = 0; m < 13; m++) { q = n + step[m]; if (q >= N) continue; u = v[q]; if (u > 0 !== w > 0) continue; e = (u > 0 ? u : -u) + cost[m]; if (e < best) best = e; } v[n] = w > 0 ? best : -best; }
        var x0 = B.o[0], y0 = B.o[1], z0 = B.o[2], q = 1 / B.c, X = nx - 1.001, Y = ny - 1.001, Z = nz - 1.001, c = B.c, mx = x0 + (nx - 1) * c / 2, my = y0 + (ny - 1) * c / 2, mz = z0 + (nz - 1) * c / 2;
        var f = function (x, y, z) {
          var a = (x - x0) * q, b = (y - y0) * q, d = (z - z0) * q, ex = a < 0 ? -a : a > X ? a - X : 0, ey = b < 0 ? -b : b > Y ? b - Y : 0, ez = d < 0 ? -d : d > Z ? d - Z : 0, out = ex + ey + ez > 0 ? Math.sqrt(ex * ex + ey * ey + ez * ez) * c : 0;
          if (out > B.c * 6) return out;
          if (a < 0) a = 0; else if (a > X) a = X; if (b < 0) b = 0; else if (b > Y) b = Y; if (d < 0) d = 0; else if (d > Z) d = Z;
          var i = a | 0, j = b | 0, k = d | 0, p = i + nx * j + L * k; a -= i; b -= j; d -= k;
          var e = (v[p] * (1 - a) + v[p + 1] * a) * (1 - b) + (v[p + nx] * (1 - a) + v[p + nx + 1] * a) * b; p += L;
          return (e * (1 - d) + ((v[p] * (1 - a) + v[p + 1] * a) * (1 - b) + (v[p + nx] * (1 - a) + v[p + nx + 1] * a) * b) * d) + out;
        };
        f.lo = B.o; f.hi = [x0 + (nx - 1) * c, y0 + (ny - 1) * c, z0 + (nz - 1) * c]; f.mid = [mx, my, mz];
        return blended[name] = f;
      }
      // A sculpt placed: at [x, y, z], scale k (a number, or [x, y, z] for a stretch), turned rz, rx, ry degrees as in put().
      function model(name, at, k, rz, rx, ry) {
        var f = blend(name), g = f;
        if (Array.isArray(k)) { var a = k[0], b = k[1], c = k[2], m = Math.min(a, b, c); g = function (x, y, z) { return f(x / a, y / b, z / c) * m; }; k = 1; }
        return put(g, at || [0, 0, 0], rz, k, rx, ry);
      }
