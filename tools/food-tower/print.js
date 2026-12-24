      // =======================================================================
      // The printed model: the foods as they came to rest, a base, a name plaque, and syrup drips under everything that hangs
      // over, so the stack prints as one piece without supports.
      // =======================================================================
      var CELL = 1, DRIP_MIN = 5, SLOPE = 0.9; // mm grid for the drips; specks of up to DRIP_MIN cells are left out
      // Convex outline [x, z] of a set of points, and the signed distance of a point to it: { d (positive outside), x, z (nearest) }.
      function hull(pts) {
        var P = pts.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }), half = function (L) { var o = []; L.forEach(function (p) { while (o.length > 1 && (o[o.length - 1][0] - o[o.length - 2][0]) * (p[1] - o[o.length - 2][1]) - (o[o.length - 1][1] - o[o.length - 2][1]) * (p[0] - o[o.length - 2][0]) <= 1e-6) o.pop(); o.push(p); }); o.pop(); return o; };
        return half(P).concat(half(P.reverse()));
      }
      function outside(H, x, z) {
        var best = 1e9, out = false, nx = x, nz = z;
        for (var i = 0; i < H.length; i++) {
          var a = H[i], b = H[(i + 1) % H.length], ex = b[0] - a[0], ez = b[1] - a[1], t = clamp(((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez), 0, 1), px = a[0] + ex * t, pz = a[1] + ez * t, d = Math.hypot(x - px, z - pz);
          if (d < best) { best = d; nx = px; nz = pz; } if (ex * (z - a[1]) - ez * (x - a[0]) < 0) out = true;
        }
        return { d: out ? best : -best, x: nx, z: nz };
      }
      // The foods as they came to rest. Where a food sticks out past the top of the one below, its own underside is drawn in to a
      // 45 degree slope that starts at that top. So the foods hold each other up without extra material between them.
      function placeItems(items) { // -> [{ kind, name, c, p }], one entry per colour of each food
        var out = [], under = null;
        items.forEach(function (s, n) {
          if (!FOODS[s.k]) return;
          var it = makeItem(s.k, s.s), by = {}, low = 1e9, top = -1e9, rim = [];
          var shells = it.shells.map(function (sh) {
            var p = sh.p, o = new Float64Array(p.length);
            for (var i = 0; i < p.length; i += 3) { var v = rot(s.q, [p[i], p[i + 1], p[i + 2]]); for (var j = 0; j < 3; j++) o[i + j] = v[j] + s.p[j]; if (!sh.soft) { low = Math.min(low, o[i + 1]); top = Math.max(top, o[i + 1]); } }
            return { c: sh.c, soft: sh.soft, p: o };
          });
          if (under && Math.abs(low - under.top) < 4) shells.forEach(function (sh) {
            var p = sh.p; for (var i = 0; i < p.length; i += 3) {
              var h = outside(under.rim, p[i], p[i + 2]), may = Math.max(0, p[i + 1] - under.top) * SLOPE + 0.3; if (h.d <= may) continue;
              var f = (may + (h.d - may) * 0.03) / h.d; p[i] = h.x + (p[i] - h.x) * f; p[i + 2] = h.z + (p[i + 2] - h.z) * f; // the 0.03 keeps points apart
            }
          });
          shells.forEach(function (sh) { var o = by[sh.c] || (by[sh.c] = []); for (var i = 0; i < sh.p.length; i += 3) { o.push(sh.p[i], sh.p[i + 1], sh.p[i + 2]); if (!sh.soft && sh.p[i + 1] > top - 0.8) rim.push([sh.p[i], sh.p[i + 2]]); } });
          under = { top: top, rim: hull(rim) };
          Object.keys(by).forEach(function (c) { out.push({ name: 'food' + (n + 1) + c, label: (n + 1) + '. ' + it.name + ' (' + COLNAME[c] + ')', c: COL[c], p: by[c] }); });
        });
        return out;
      }

      var FONT = { A: '0E11111F111111', B: '1E11111E11111E', C: '0E11101010110E', D: '1E11111111111E', E: '1F10101E10101F', F: '1F10101E101010', G: '0E11101713110F', H: '1111111F111111', I: '0E04040404040E', J: '0702020202120C', K: '11121418141211', L: '1010101010101F', M: '111B1515111111', N: '11111915131111', O: '0E11111111110E', P: '1E11111E101010', Q: '0E11111115120D', R: '1E11111E141211', S: '0F10100E01011E', T: '1F040404040404', U: '1111111111110E', V: '11111111110A04', W: '11111115151B11', X: '11110A040A1111', Y: '1111110A040404', Z: '1F01020408101F',
        0: '0E11131519110E', 1: '040C040404040E', 2: '0E11010204081F', 3: '1F02040201110E', 4: '02060A121F0202', 5: '1F101E0101110E', 6: '0608101E11110E', 7: '1F010204080808', 8: '0E11110E11110E', 9: '0E11110F01020C', '-': '0000001F000000', '.': '00000000000C0C', '!': '04040404040004', '&': '0C12140815120D', "'": '0C040800000000', '+': '0004041F040400' };
      function plaqueText(p) { return p.label === 1 ? cleanName(plaqueName) : p.label === 2 ? p.count + (p.count === 1 ? ' FOOD' : ' FOODS') : p.label === 3 ? p.tall + ' MM' : ''; }
      function cleanName(s) { return String(s || '').toUpperCase().replace(/[^A-Z0-9 .!&'+-]/g, '').slice(0, 10); }
      function makePlaque(text) { // a block at the front of the base with raised letters
        if (!text.trim()) return [];
        var px = 1.12, w = (text.length * 6 - 1) * px, z = 42.5, y0 = TABLE_Y + 1.6, out = [], i, r, c;
        for (i = 0; i < text.length; i++) {
          var g = FONT[text[i]]; if (!g) continue;
          for (r = 0; r < 7; r++) {
            var bits = parseInt(g.substr(r * 2, 2), 16);
            for (c = 0; c < 5; c++) {
              if (!(bits >> (4 - c) & 1)) continue;
              var e = c; while (e < 4 && (bits >> (3 - e) & 1)) e++;
              var x0 = -w / 2 + (i * 6 + c) * px, x1 = -w / 2 + (i * 6 + e + 1) * px;
              out = out.concat(box([(x0 + x1) / 2, y0 + (6.5 - r) * px, z], [(x1 - x0) / 2 + 0.03, px / 2 + 0.04 + (c + r) % 2 * 0.01, 0.8]));
              c = e;
            }
          }
        }
        return [
          { name: 'plaque', label: 'Name plaque', c: COL.C, p: box([0, TABLE_Y + 5.45, 33], [w / 2 + 4, 5.45, 9]) },
          { name: 'letters', label: 'Letters', c: COL.W, p: out }
        ];
      }
      function makeBase(kind) {
        var y = TABLE_Y, i, out = [];
        if (kind === 1) { // wooden board
          var o = rounded([[-42, -34], [42, -34], [42, 34], [-42, 34]], 9, 7, 6);
          out.push({ name: 'base', label: 'Wooden board', c: COL.G, p: slab(o, edge(y, 0, 1.2, 1.4)) });
        } else if (kind === 2) { // picnic cloth on a round table
          out.push({ name: 'base', label: 'Round table', c: COL.R, p: slab(circle(40, 90, function (a) { return 1.6 * Math.sin(a * 15); }), edge(y, 0, 0.6, 2)) });
          out.push({ name: 'trim', label: 'Table trim', c: COL.W, p: slab(circle(35.6, 72), edge(-2, 0.3, 0.3, 0.3)) });
        } else {
          out.push({ name: 'base', label: 'Plate', c: COL.W, p: lathe([[31, y], [31.6, y + 0.6], [39, -1.2], [39, -0.4], [38.4, 0]], 90) });
          out.push({ name: 'trim', label: 'Plate rim', c: COL.P, p: hoop(function () { return [[33.4, -0.8], [36.6, -0.8], [36.4, 0.4], [33.6, 0.4]]; }, 90) });
        }
        return out;
      }

      // Which cells of a grid are inside the model: vertical rays, shells joined.
      function voxels(list, c, same) { // same: an earlier grid to reuse the bounds of
        var lo = [1e9, TABLE_Y, 1e9], hi = [-1e9, -1e9, -1e9];
        list.forEach(function (e) { for (var i = 0; i < e.p.length; i += 3) { lo[0] = Math.min(lo[0], e.p[i]); hi[0] = Math.max(hi[0], e.p[i]); hi[1] = Math.max(hi[1], e.p[i + 1]); lo[2] = Math.min(lo[2], e.p[i + 2]); hi[2] = Math.max(hi[2], e.p[i + 2]); } });
        var x0 = lo[0] - 3 * c, z0 = lo[2] - 3 * c, y0 = lo[1], nx = Math.ceil((hi[0] - x0) / c) + 3, nz = Math.ceil((hi[2] - z0) / c) + 3, ny = Math.ceil((hi[1] - y0) / c) + 2;
        if (same) { x0 = same.x0; z0 = same.z0; nx = same.nx; ny = same.ny; nz = same.nz; }
        var S = new Uint8Array(nx * ny * nz), cols = {};
        list.forEach(function (e) {
          var p = e.p;
          for (var i = 0; i < p.length; i += 9) {
            var ax = p[i], ay = p[i + 1], az = p[i + 2], bx = p[i + 3], by = p[i + 4], bz = p[i + 5], cx = p[i + 6], cy = p[i + 7], cz = p[i + 8], up = (bz - az) * (cx - ax) - (bx - ax) * (cz - az);
            if (!up) continue;
            var i0 = Math.ceil((Math.min(ax, bx, cx) - x0) / c - 0.501), i1 = Math.floor((Math.max(ax, bx, cx) - x0) / c - 0.499), k0 = Math.ceil((Math.min(az, bz, cz) - z0) / c - 0.501), k1 = Math.floor((Math.max(az, bz, cz) - z0) / c - 0.499);
            for (var k = k0; k <= k1; k++) for (var q = i0; q <= i1; q++) {
              var x = x0 + (q + 0.5) * c + 0.000137, z = z0 + (k + 0.5) * c + 0.000091;
              var w0 = (bx - ax) * (z - az) - (bz - az) * (x - ax), w1 = (cx - bx) * (z - bz) - (cz - bz) * (x - bx), w2 = (ax - cx) * (z - cz) - (az - cz) * (x - cx);
              if (!((w0 >= 0 && w1 >= 0 && w2 >= 0) || (w0 <= 0 && w1 <= 0 && w2 <= 0))) continue;
              var id = k * nx + q; (cols[id] || (cols[id] = [])).push([(w1 * ay + w2 * by + w0 * cy) / (w0 + w1 + w2), up > 0 ? -1 : 1]);
            }
          }
        });
        Object.keys(cols).forEach(function (id) {
          var h = cols[id].sort(function (a, b) { return a[0] - b[0]; }), w = 0, s = 0; id = +id;
          h.forEach(function (v) { var was = w; w += v[1]; if (was <= 0 && w > 0) s = v[0]; else if (was > 0 && w <= 0) for (var y = Math.max(0, Math.ceil((s - y0) / c - 0.5)), e = Math.ceil((v[0] - y0) / c - 0.5); y < e && y < ny; y++) S[y * nx * nz + id] = 1; });
        });
        return { S: S, nx: nx, ny: ny, nz: nz, x0: x0, y0: y0, z0: z0, c: c };
      }

      // Signed distance (in cells, positive inside) to the zero line of u, one layer at a time: exact next to the line, then swept.
      // Cells more than rim outside the shape are left at -99.
      function distance(u, nx, nz, rim) {
        var A = nx * nz, D = new Float32Array(A).fill(99), fix = new Uint8Array(A), i, x, z, p, x0 = nx, x1 = 0, z0 = nz, z1 = 0;
        for (z = 1; z < nz - 1; z++) for (x = 1; x < nx - 1; x++) if (u[z * nx + x] > 0) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; z1 = z; }
        x0 = Math.max(1, x0 - rim); z0 = Math.max(1, z0 - rim); x1 = Math.min(nx - 2, x1 + rim); z1 = Math.min(nz - 2, z1 + rim);
        for (z = z0; z <= z1; z++) for (x = x0; x <= x1; x++) {
          i = z * nx + x; var a = u[i], h = 99, v = 99, e = u[i + 1], w = u[i - 1], c = u[i + nx], t = u[i - nx];
          if (a > 0 ? e <= 0 : e > 0) h = a / (a - e);
          if (a > 0 ? w <= 0 : w > 0) h = Math.min(h, a / (a - w));
          if (a > 0 ? c <= 0 : c > 0) v = a / (a - c);
          if (a > 0 ? t <= 0 : t > 0) v = Math.min(v, a / (a - t));
          if (h < 99 || v < 99) { D[i] = h === 99 ? v : v === 99 ? h : h * v / (Math.sqrt(h * h + v * v) || 1); fix[i] = 1; }
        }
        for (p = 0; p < 4; p++) {
          var dx = p & 2 ? -1 : 1;
          for (z = z0; z <= z1; z++) for (x = x0, i = (p & 1 ? z0 + z1 - z : z) * nx + (dx > 0 ? x0 : x1); x <= x1; x++, i += dx) {
            if (fix[i]) continue;
            var m = D[i - 1] < D[i + 1] ? D[i - 1] : D[i + 1], n = D[i - nx] < D[i + nx] ? D[i - nx] : D[i + nx], g = m - n, d = g >= 1 ? n + 1 : g <= -1 ? m + 1 : (m + n + Math.sqrt(2 - g * g)) / 2;
            if (d < D[i]) D[i] = d;
          }
        }
        for (i = 0; i < A; i++) if (!(u[i] > 0)) D[i] = -D[i];
        return D;
      }

      // Drips. Going down layer by layer, everything above is continued a bit smaller (slope cells per layer), which makes a smooth
      // fillet under every ledge. Where a low corner or the tip of a fillet would end in the air, a strand runs on from it and leans
      // toward the tower.
      function dripsAt(list, slope) {
        var g = voxels(list, CELL), S = g.S, B = voxels(list.filter(function (e) { return e.name === 'base' || e.name === 'trim'; }), CELL, g).S, nx = g.nx, nz = g.nz, ny = g.ny, A = nx * nz;
        var f = new Float32Array(S.length).fill(-9), M = new Uint8Array(S.length), strands = [], any = false, i, x, z, y, n;
        for (y = ny - 2; y >= 0; y--) {
          var o = y * A, u = o + A, up = new Float32Array(A).fill(-1), here = new Float32Array(A).fill(-1), D;
          for (z = 1; z < nz - 1; z++) for (x = 1; x < nx - 1; x++) {
            i = z * nx + x; // the outline of the foods, softened from cells to a smooth line
            var s = function (q) { return (4 * S[q] + 2 * (S[q - 1] + S[q + 1] + S[q - nx] + S[q + nx]) + S[q - nx - 1] + S[q - nx + 1] + S[q + nx - 1] + S[q + nx + 1]) / 8 - 1; };
            up[i] = B[u + i] && (y + 2 >= ny || B[u + i + A]) ? -1 : Math.max(B[u + i] ? -1 : s(u + i), f[u + i]);
            here[i] = s(o + i);
          }
          D = distance(up, nx, nz, 3);
          for (i = 0; i < A; i++) { f[o + i] = Math.max(-9, D[i] - slope); here[i] = Math.max(here[i], f[o + i]); }
          // what the layer above has here with nothing under it
          var need = {}, E = null;
          for (z = 2; z < nz - 2; z++) for (x = 2; x < nx - 2; x++) {
            i = z * nx + x; if (!(up[i] > 0)) continue;
            for (n = 0; n < 9; n++) if (here[i + (n % 3 - 1) + ((n / 3 | 0) - 1) * nx] > 0) break;
            if (n === 9) need[i] = 1;
          }
          strands.forEach(function (t) { for (var k in need) if (Math.hypot(k % nx - t.x, (k / nx | 0) - t.z) < 2.6) delete need[k]; });
          for (var k in need) { // one strand every few cells
            if (!need[k]) continue; var kx = k % nx, kz = k / nx | 0, m = 0, sx = 0, sz = 0;
            for (var j in need) if (need[j] && Math.hypot(j % nx - kx, (j / nx | 0) - kz) < 2.6) { m++; sx += j % nx; sz += j / nx | 0; need[j] = 0; }
            strands.push({ x: sx / m, z: sz / m, r: 0.9 });
          }
          if (strands.length) E = distance(here, nx, nz, 60);
          strands = strands.filter(function (t, a) {
            var c = Math.round(t.z) * nx + Math.round(t.x), gx = (E[c + 1] - E[c - 1]) / 2, gz = (E[c + nx] - E[c - nx]) / 2, l = Math.hypot(gx, gz), q, w;
            if (E[c] > 1.8) return false; // inside the tower
            for (q = 0; q < a; q++) if (Math.hypot(strands[q].x - t.x, strands[q].z - t.z) < 0.8 && !strands[q].gone) { t.gone = true; return false; }
            if (l > 0.3 && E[c] > -60) { t.x = Math.max(4, Math.min(nx - 5, t.x + gx / l * 0.55)); t.z = Math.max(4, Math.min(nz - 5, t.z + gz / l * 0.55)); }
            t.r = Math.min(1.7, t.r + 0.08);
            for (q = -3; q <= 3; q++) for (w = -3; w <= 3; w++) { var h = (Math.round(t.z) + w) * nx + Math.round(t.x) + q, d = t.r - Math.hypot(Math.round(t.x) + q - t.x, Math.round(t.z) + w - t.z); if (d > f[o + h]) f[o + h] = d; }
            return true;
          });
        }
        // keep what shows outside the foods, without specks, and let it reach two cells into them so everything fuses
        var seen = new Uint8Array(S.length);
        for (i = A; i < S.length - A; i++) {
          if (seen[i] || S[i] || !(f[i] > 0)) continue; var st = [i], comp = [], most = 0; seen[i] = 1;
          while (st.length) { n = st.pop(); comp.push(n); most = Math.max(most, f[n]); [n - 1, n + 1, n - nx, n + nx, n - A, n + A].forEach(function (q) { if (q >= 0 && q < S.length && !seen[q] && !S[q] && f[q] > 0) { seen[q] = 1; st.push(q); } }); }
          if (comp.length >= DRIP_MIN) { any = true; comp.forEach(function (q) { M[q] = 1; }); }
        }
        if (!any) return null;
        for (n = 0; n < 2; n++) { var N = M.slice(); for (i = A + nx + 1; i < M.length - A - nx - 1; i++) if (S[i] && !M[i] && ((f[i] > 0 && (M[i - 1] || M[i + 1] || M[i - nx] || M[i + nx] || M[i + A])) || M[i - A])) N[i] = 1; M = N; }
        return blockMesh(M, g, f);
      }

      // The result is gridded once more, and if anything is still in the air, stouter (steeper) drips are tried. The cleanest version wins.
      function makeDrips(list) {
        var best = null, least = 1e9, tries = [0.55, 0.35], t;
        for (t = 0; t < tries.length && least > 3; t++) {
          var d = dripsAt(list, tries[t]); if (!d) return null;
          var h = hanging(list.concat([{ p: d }])); if (h < least) { least = h; best = d; }
        }
        return best;
      }
      function hanging(list) { // square millimetres of model with nothing under it, single cells left out
        var c = 0.8, v = voxels(list, c), V = v.S, W = v.nx, L = W * v.nz, x, y, z, i, d, hit = new Set(), sum = 0;
        for (y = 1; y < v.ny; y++) for (z = 1; z < v.nz - 1; z++) for (x = 1; x < W - 1; x++) {
          i = y * L + z * W + x; d = i - L;
          if (!V[i] || V[d] || V[d - 1] || V[d + 1] || V[d - W] || V[d + W] || V[d - W - 1] || V[d - W + 1] || V[d + W - 1] || V[d + W + 1] || (y > 1 && V[d - L])) continue;
          hit.add(i);
        }
        hit.forEach(function (n) { if (!hit.has(n)) return; var st = [n], k = 0; hit.delete(n); while (st.length) { var m = st.pop(); k++; for (var a = -3; a <= 3; a++) for (var b = -3; b <= 3; b++) for (var e = -1; e <= 1; e++) { var q = m + a + b * W + e * L; if (hit.has(q)) { hit.delete(q); st.push(q); } } } if (k * c * c >= 2) sum += k * c * c; });
        return sum;
      }

      // Closed, smooth surface around the filled cells: the outside faces of the cells with shared corners, then relaxed.
      function blockMesh(M, g, F) {
        var nx = g.nx, ny = g.ny, nz = g.nz, A = nx * nz, i, x, y, z, more = true, guard = 0;
        function at(X, Y, Z) { return X < 0 || Y < 0 || Z < 0 || X >= nx || Y >= ny || Z >= nz ? 0 : M[Y * A + Z * nx + X]; }
        while (more && guard++ < 30) { // no two cells may touch only along an edge or at a corner, or the surface would pinch
          more = false;
          for (y = 0; y < ny - 1; y++) for (z = 0; z < nz - 1; z++) for (x = 0; x < nx - 1; x++) {
            i = y * A + z * nx + x;
            var a = M[i], b = M[i + 1], c = M[i + nx], d = M[i + nx + 1], e = M[i + A], f = M[i + A + 1], h = M[i + A + nx], k = M[i + A + nx + 1], s = a + b + c + d + e + f + h + k;
            if (s < 2 || s > 7) continue;
            if (a && d && !b && !c) { M[i + 1] = 1; more = true; } else if (b && c && !a && !d) { M[i] = 1; more = true; }
            if (e && k && !f && !h) { M[i + A + 1] = 1; more = true; } else if (f && h && !e && !k) { M[i + A] = 1; more = true; }
            if (a && f && !b && !e) { M[i + 1] = 1; more = true; } else if (b && e && !a && !f) { M[i] = 1; more = true; }
            if (c && k && !d && !h) { M[i + nx + 1] = 1; more = true; } else if (d && h && !c && !k) { M[i + nx] = 1; more = true; }
            if (a && h && !c && !e) { M[i + nx] = 1; more = true; } else if (c && e && !a && !h) { M[i] = 1; more = true; }
            if (b && k && !d && !f) { M[i + nx + 1] = 1; more = true; } else if (d && f && !b && !k) { M[i + 1] = 1; more = true; }
            if (s === 2 && ((a && k) || (b && h) || (c && f) || (d && e))) { M[i] = M[i + 1] = M[i + nx + 1] = M[i + A + nx + 1] = 1; more = true; }
            if (s === 6 && ((!a && !k) || (!b && !h) || (!c && !f) || (!d && !e))) { M[i] = M[i + 1] = M[i + nx] = M[i + nx + 1] = M[i + A] = M[i + A + 1] = M[i + A + nx] = M[i + A + nx + 1] = 1; more = true; }
          }
        }
        var ids = new Map(), V = [], Q = [], W = nx + 1, D = nz + 1;
        function v(X, Y, Z) { var id = (Y * D + Z) * W + X, n = ids.get(id); if (n === undefined) { n = V.length / 3; ids.set(id, n); V.push(X, Y, Z); } return n; }
        for (y = 0; y < ny; y++) for (z = 0; z < nz; z++) for (x = 0; x < nx; x++) {
          if (!M[y * A + z * nx + x]) continue;
          if (!at(x + 1, y, z)) Q.push(v(x + 1, y, z), v(x + 1, y + 1, z), v(x + 1, y + 1, z + 1), v(x + 1, y, z + 1));
          if (!at(x - 1, y, z)) Q.push(v(x, y, z), v(x, y, z + 1), v(x, y + 1, z + 1), v(x, y + 1, z));
          if (!at(x, y + 1, z)) Q.push(v(x, y + 1, z), v(x, y + 1, z + 1), v(x + 1, y + 1, z + 1), v(x + 1, y + 1, z));
          if (!at(x, y - 1, z)) Q.push(v(x, y, z), v(x + 1, y, z), v(x + 1, y, z + 1), v(x, y, z + 1));
          if (!at(x, y, z + 1)) Q.push(v(x, y, z + 1), v(x + 1, y, z + 1), v(x + 1, y + 1, z + 1), v(x, y + 1, z + 1));
          if (!at(x, y, z - 1)) Q.push(v(x, y, z), v(x, y + 1, z), v(x + 1, y + 1, z), v(x + 1, y, z));
        }
        var n = V.length / 3, P = new Float32Array(V), T = new Float32Array(V.length), C = new Float32Array(n), it, q;
        for (it = 0; it < 12; it++) {
          T.fill(0); C.fill(0);
          for (q = 0; q < Q.length; q += 4) for (i = 0; i < 4; i++) { var u = Q[q + i], w = Q[q + (i + 1) % 4]; T[u * 3] += P[w * 3]; T[u * 3 + 1] += P[w * 3 + 1]; T[u * 3 + 2] += P[w * 3 + 2]; C[u]++; }
          var L = it % 2 ? -0.52 : 0.5;
          for (i = 0; i < n; i++) for (q = 0; q < 3; q++) { if (q === 1 && V[i * 3 + 1] === 0) continue; P[i * 3 + q] += (T[i * 3 + q] / C[i] - P[i * 3 + q]) * L; }
        }
        // then settle the skin on the zero line of f, where the cells came from
        for (i = 0; i < F.length; i++) if (F[i] > 2) F[i] = 2; else if (F[i] < -2) F[i] = -2;
        function field(X, Y, Z) {
          X -= 0.5; Y -= 0.5; Z -= 0.5; var a = Math.floor(X), b = Math.floor(Y), c = Math.floor(Z), j = b * A + c * nx + a, X1, Y1, Z1;
          if (a < 0 || b < 0 || c < 0 || a > nx - 2 || b > ny - 2 || c > nz - 2) return -2;
          X -= a; Y -= b; Z -= c; X1 = 1 - X; Y1 = 1 - Y; Z1 = 1 - Z;
          return Y1 * (Z1 * (F[j] * X1 + F[j + 1] * X) + Z * (F[j + nx] * X1 + F[j + nx + 1] * X)) + Y * (Z1 * (F[j + A] * X1 + F[j + A + 1] * X) + Z * (F[j + A + nx] * X1 + F[j + A + nx + 1] * X));
        }
        for (it = 0; it < 3; it++) for (i = 0; i < n; i++) {
          x = P[i * 3]; y = P[i * 3 + 1]; z = P[i * 3 + 2];
          var f0 = field(x, y, z); if (Math.abs(f0) > 1.2) continue;
          var gx = field(x + 0.5, y, z) - field(x - 0.5, y, z), gy = field(x, y + 0.5, z) - field(x, y - 0.5, z), gz = field(x, y, z + 0.5) - field(x, y, z - 0.5), g2 = Math.max(0.5, gx * gx + gy * gy + gz * gz), mv = Math.max(-0.35, Math.min(0.35, (0.18 - f0) / g2));
          P[i * 3] += gx * mv; P[i * 3 + 2] += gz * mv; if (V[i * 3 + 1] !== 0) P[i * 3 + 1] += gy * mv;
        }
        var out = [], cc = g.c, O = [g.x0, g.y0, g.z0];
        function put(j) { out.push(P[j * 3] * cc + O[0], P[j * 3 + 1] * cc + O[1], P[j * 3 + 2] * cc + O[2]); }
        for (q = 0; q < Q.length; q += 4) { put(Q[q]); put(Q[q + 1]); put(Q[q + 2]); put(Q[q]); put(Q[q + 2]); put(Q[q + 3]); }
        return out;
      }

      // ---- build(): the finished stack at print size ----
      var plaqueName = 'CHEF', myStack = null, solidCache = { key: '' }, partNames = { base: 'Base', trim: 'Base trim', drips: 'Syrup drips', plaque: 'Name plaque', letters: 'Letters' };
      function stackFor(p) { return p.stack === 0 ? (myStack && myStack.length ? myStack : SAMPLES[0]) : SAMPLES[p.stack - 1] || SAMPLES[0]; }
      function build(p) {
        var items = stackFor(p), key = JSON.stringify([items, p.base, p.drips]), C = solidCache;
        if (C.key !== key) {
          C = solidCache = { key: key, list: placeItems(items).concat(makeBase(p.base)), drip: null };
          if (p.drips) C.drip = makeDrips(C.list);
          C.top = 0; C.list.forEach(function (e) { for (var i = 1; i < e.p.length; i += 3) if (e.p[i] > C.top) C.top = e.p[i]; });
        }
        var tall = C.top - TABLE_Y, s = Math.min(p.scale / 100, p.maxH / tall), list = C.list.slice();
        if (C.drip) list.push({ name: 'drips', label: 'Syrup drips', c: [COL.C, COL.Y, COL.P, COL.W][p.syrup], p: C.drip });
        if (p.label) list = list.concat(makePlaque(plaqueText({ label: p.label, count: items.length, tall: Math.round(tall * s) })));
        return list.map(function (e) {
          var o = new Float32Array(e.p.length); for (var i = 0; i < o.length; i += 3) { o[i] = e.p[i] * s; o[i + 1] = (e.p[i + 1] - TABLE_Y) * s; o[i + 2] = e.p[i + 2] * s; }
          partNames[e.name] = e.label;
          return { name: e.name, positions: o, color: e.c.toLowerCase() };
        });
      }
