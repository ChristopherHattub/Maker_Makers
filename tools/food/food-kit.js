      // =======================================================================
      // Food kit (shared by the food generators; source: tools/food/food-kit.js)
      // Sits on top of tools/flexi/flexi-lib.js and tools/animals/animal-kit.js. Food is sculpted with the
      // animal kit's Sculpt field (blended forms, painted regions, relief, the 45 degree support trim), plus
      // the extra forms below. Toppings that must stay crisp (sprinkles, seeds, chips) are separate small
      // shells placed on the finished surface with S.hit, and only where the surface faces up enough to print.
      // =======================================================================

      // Seeded random numbers, so a layout only changes when its seed or count changes.
      function foodRng(seed) {
        var s = ((seed | 0) * 2654435761) >>> 0 || 1;
        return function () {
          s = (s + 0x6D2B79F5) | 0;
          var t = Math.imul(s ^ (s >>> 15), 1 | s);
          t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
          return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
      }
      // Approximate distance to an ellipse with radii (a, b), for a point (u, v) in its plane.
      function ellDist(u, v, a, b) {
        var k0 = Math.sqrt((u * u) / (a * a) + (v * v) / (b * b));
        if (k0 < 1e-4) return -Math.min(a, b);
        var k1 = Math.sqrt((u * u) / (a * a * a * a) + (v * v) / (b * b * b * b));
        return Math.max((k0 * (k0 - 1)) / k1, -Math.max(a, b));
      }
      // Any distance function d(x, y, z) (negative inside) as a form, inside the box lo..hi.
      Sculpt.prototype.sdf = function (name, lo, hi, d, color, k) {
        this._name(name, color);
        return this._op({ name: name, k: k === undefined ? 3 : k, lo: lo, hi: hi, d: d });
      };
      // Ring around the up axis: centre c, ring radius R, tube radii r (across) and ry (up).
      Sculpt.prototype.torus = function (name, c, R, r, ry, color, k, wob) {
        var m = R + r + 1;
        return this.sdf(name, [c[0] - m, c[1] - ry, c[2] - m], [c[0] + m, c[1] + ry, c[2] + m], function (x, y, z) {
          var dx = x - c[0], dz = z - c[2], rr = R + (wob ? wob(Math.atan2(dz, dx)) : 0);
          return ellDist(Math.hypot(dx, dz) - rr, y - c[1], r, ry);
        }, color, k);
      };
      // Body of revolution about a unit axis from base, length L, radius rfn(t, th) for t = 0..1 along it and the
      // angle th around it (ribs, lobes). Returns { d, lo, hi, fr, at(t, th) }; the distance is approximate, good
      // enough for blending and meshing.
      function revolveSdf(base, axis, L, rfn, rMax) {
        var a = vnorm(axis), fr = frame(base, a, Math.abs(a[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]), R = rMax || L, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
        [0, L].forEach(function (s) { for (var c = 0; c < 3; c++) { var p = base[c] + a[c] * s; lo[c] = Math.min(lo[c], p - R); hi[c] = Math.max(hi[c], p + R); } });
        return {
          lo: lo, hi: hi, fr: fr, a: a, L: L,
          local: function (x, y, z) {
            var px = x - base[0], py = y - base[1], pz = z - base[2], u = px * a[0] + py * a[1] + pz * a[2];
            var qx = px - a[0] * u, qy = py - a[1] * u, qz = pz - a[2] * u;
            return [u / L, Math.atan2(qx * fr.v[0] + qy * fr.v[1] + qz * fr.v[2], qx * fr.u[0] + qy * fr.u[1] + qz * fr.u[2]), Math.sqrt(qx * qx + qy * qy + qz * qz), u];
          },
          at: function (t, th, off) {
            var r = rfn(t, th) + (off || 0), cs = Math.cos(th), sn = Math.sin(th);
            return [base[0] + a[0] * t * L + (fr.u[0] * cs + fr.v[0] * sn) * r, base[1] + a[1] * t * L + (fr.u[1] * cs + fr.v[1] * sn) * r, base[2] + a[2] * t * L + (fr.u[2] * cs + fr.v[2] * sn) * r];
          },
          d: function (x, y, z) {
            var px = x - base[0], py = y - base[1], pz = z - base[2], u = px * a[0] + py * a[1] + pz * a[2];
            var qx = px - a[0] * u, qy = py - a[1] * u, qz = pz - a[2] * u, rho = Math.sqrt(qx * qx + qy * qy + qz * qz);
            var th = Math.atan2(qx * fr.v[0] + qy * fr.v[1] + qz * fr.v[2], qx * fr.u[0] + qy * fr.u[1] + qz * fr.u[2]);
            var t = clamp(u / L, 0, 1), r = Math.max(rfn(t, th), 0), dr = rho - r;
            var de = u < 0 ? -u : u > L ? u - L : -1e9;
            if (de > -1e8) return dr > 0 ? Math.hypot(dr, de) : de;
            return dr * 0.8;
          }
        };
      }
      Sculpt.prototype.revolve = function (name, base, axis, L, rfn, color, k, rMax) {
        var R = revolveSdf(base, axis, L, rfn, rMax);
        this.sdf(name, R.lo, R.hi, R.d, color, k);
        return R;
      };
      // Rounded elliptical puck standing on y0: radii rx, rz, height h, edge rounding rd.
      Sculpt.prototype.puck = function (name, c, rx, rz, h, rd, color, k, wob) {
        var mid = c[1] + h / 2, m = Math.max(rx, rz) + 2;
        rd = Math.min(rd, h / 2 - 0.01, Math.min(rx, rz) - 0.01);
        return this.sdf(name, [c[0] - m, c[1], c[2] - m], [c[0] + m, c[1] + h, c[2] + m], function (x, y, z) {
          var dx = x - c[0], dz = z - c[2], th = Math.atan2(dz, dx), s = wob ? 1 + wob(th) : 1;
          var e = (Math.hypot(dx / rx, dz / rz) - s) * Math.min(rx, rz), v = Math.abs(y - mid) - h / 2;
          var qx = e + rd, qy = v + rd;
          return Math.min(Math.max(qx, qy), 0) + Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - rd;
        }, color, k);
      };
      // Rounded box around centre c with half sizes hs and rounding rd.
      Sculpt.prototype.box = function (name, c, hs, rd, color, k) {
        return this.sdf(name, [c[0] - hs[0], c[1] - hs[1], c[2] - hs[2]], [c[0] + hs[0], c[1] + hs[1], c[2] + hs[2]], function (x, y, z) {
          var qx = Math.abs(x - c[0]) - hs[0] + rd, qy = Math.abs(y - c[1]) - hs[1] + rd, qz = Math.abs(z - c[2]) - hs[2] + rd;
          return Math.min(Math.max(qx, qy, qz), 0) + Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) - rd;
        }, color, k);
      };
      // Recolours the surface where fn(x, y, z) < 0, inside the box lo..hi (glaze, stripes, crumb).
      Sculpt.prototype.paintFn = function (name, lo, hi, fn, color) {
        this._name(name, color);
        return this._op({ name: name, paint: true, lo: lo, hi: hi, k: 0, d: fn });
      };
      // Bite marks: a row of overlapping round bites carved from the edge, centred on c, facing dir (horizontal).
      // flesh paints the bitten surface (the inside of the food) in that colour.
      function foodBite(S, c, dir, R, n, flesh) {
        var d = vnorm([dir[0], 0, dir[2]]), side = [-d[2], 0, d[0]], k = n || 3, cuts = [];
        for (var i = 0; i < k; i++) {
          var o = (i - (k - 1) / 2) * R * 0.95, w = 1 - Math.abs(o) / (R * 2.4);
          var cc = [c[0] + side[0] * o + d[0] * R * 0.12 * (1 - w), c[1], c[2] + side[2] * o + d[2] * R * 0.12 * (1 - w)], rr = [R * 0.62 * w + R * 0.3, R * 3, R * 0.62 * w + R * 0.3];
          S.ell(null, cc, rr, null, 0).carve(0.8);
          cuts.push([cc, rr]);
        }
        if (flesh) cuts.forEach(function (q) { S.paint('flesh', q[0], [q[1][0] + 0.9, q[1][1], q[1][2] + 0.9], flesh); });
        return cuts;
      }
      // True when point p is clear of every bite cut by margin m (in x and z), so toppings stay off the bitten edge.
      function foodClearOfBite(cuts, p, m) {
        return !(cuts || []).some(function (q) { var u = (p[0] - q[0][0]) / (q[1][0] + m), v = (p[2] - q[0][2]) / (q[1][2] + m); return u * u + v * v < 1; });
      }
      // Points on the finished surface hit from above (top) or from outside toward an axis (side).
      // o.n points, o.seed, o.lo/o.hi bounds in x and z, o.minUp the least upward normal (0.35 by default),
      // o.keep(p, n) an extra filter, o.from(rnd) returns [origin, dir] for side hits.
      function foodScatter(S, o) {
        var rnd = foodRng(o.seed || 1), out = [], tries = 0, n = o.n || 0, minUp = o.minUp === undefined ? 0.35 : o.minUp, minGap = o.gap || 0;
        while (out.length < n && tries++ < n * 12 + 40) {
          // rays from above start just over the sculpted field, so the ray march always reaches the surface
          var ray = o.from ? o.from(rnd) : [[lerp(o.lo[0], o.hi[0], rnd()), Math.min(o.top || 200, S.grid ? S.grid.ny * S.grid.h + 1 : 200), lerp(o.lo[1], o.hi[1], rnd())], [0, -1, 0]];
          if (o.inside && !o.inside(ray[0][0], ray[0][2])) continue;
          var h = S.hit(ray[0], ray[1]);
          if (!h || !isFinite(h.p[1]) || h.p[1] < 0.3 || Math.abs(S.field(h.p[0], h.p[1], h.p[2])) > S.h) continue;
          if (vdot(vsub(h.p, ray[0]), ray[1]) <= 0.01 || vlen(vsub(h.p, ray[0])) > 600) continue;
          if (h.n[1] < minUp) continue;
          if (o.keep && !o.keep(h.p, h.n)) continue;
          if (minGap && out.some(function (q) { return vlen(vsub(q.p, h.p)) < minGap; })) continue;
          h.r = rnd();
          h.r2 = rnd();
          out.push(h);
        }
        return out;
      }
      // A small capsule lying on the surface at hit h (a sprinkle, a sesame seed, a grain of rice).
      function foodCapsule(h, len, r, ang, sinkK) {
        var n = h.n, t0 = vnorm(vcross(Math.abs(n[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], n)), t1 = vcross(n, t0);
        var t = vadd(vmul(t0, Math.cos(ang)), vmul(t1, Math.sin(ang))), c = vsub(h.p, vmul(n, r * (sinkK === undefined ? 0.35 : sinkK)));
        var a = vsub(c, vmul(t, len / 2)), b = vadd(c, vmul(t, len / 2));
        return sweep([[a[0], a[1], a[2], r], [b[0], b[1], b[2], r]], { seg: 8, per: 2, floor: 0 });
      }
      // A flat chip, drop or bead pressed into the surface at hit h: a short dome meeting it at about 45 degrees.
      function foodDot(h, r, ang, sink) {
        return dome(h.p, h.n, r, { angle: ang || 45, seg: 14, sink: sink === undefined ? Math.max(0.8, r * 0.6) : sink });
      }
      // Palette helper: eight named colours.
      function foodPalette(list) { return list.map(function (q) { return { name: q[0], color: q[1] }; }); }

      // ---- Flat foods (pizza, fruit slices, cookies) are crisp closed shells instead of a sculpted field ----
      // Closed solid over a polar patch centred on (cx, cz): angles a0..a1 (a full turn wraps), outer radius Rfn(a),
      // flat bottom at y0 and top height top(r, a, f) with f = r / Rfn(a). rings sets the radial steps (fractions 0..1,
      // first 0 is the centre). A sector gets flat side walls; the centre is a single vertical edge.
      function polarSolid(cx, cz, Rfn, a0, a1, y0, top, rings, na) {
        var full = a1 - a0 > TAU - 1e-6, nj = full ? na : na + 1, pos = [], idx = [], i, j, nr = rings.length - 1;
        function put(x, y, z) { pos.push(x, y, z); return pos.length / 3 - 1; }
        var at = [], Tc = put(cx, top(0, a0, 0), cz), Bc = put(cx, y0, cz), T = [], B = [];
        for (j = 0; j < nj; j++) at.push(a0 + ((a1 - a0) * j) / na);
        for (i = 1; i <= nr; i++) {
          T[i] = []; B[i] = [];
          for (j = 0; j < nj; j++) {
            var a = at[j], R = Rfn(a), f = rings[i], r = R * f, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
            T[i][j] = put(x, Math.max(top(r, a, f), y0 + 0.05), z);
            B[i][j] = put(x, y0, z);
          }
        }
        T[0] = []; B[0] = [];
        for (j = 0; j < nj; j++) { T[0][j] = Tc; B[0][j] = Bc; }
        var segs = full ? na : na;
        for (j = 0; j < segs; j++) {
          var j1 = (j + 1) % nj;
          idx.push(Tc, T[1][j1], T[1][j]);
          idx.push(Bc, B[1][j], B[1][j1]);
          for (i = 1; i < nr; i++) {
            idx.push(T[i][j], T[i + 1][j1], T[i + 1][j], T[i][j], T[i][j1], T[i + 1][j1]);
            idx.push(B[i][j], B[i + 1][j], B[i + 1][j1], B[i][j], B[i + 1][j1], B[i][j1]);
          }
          idx.push(B[nr][j], T[nr][j1], B[nr][j1], B[nr][j], T[nr][j], T[nr][j1]);
        }
        if (!full) {
          var e = nj - 1;
          for (i = 0; i < nr; i++) {
            if (i === 0) { idx.push(Bc, T[1][0], B[1][0], Bc, Tc, T[1][0]); idx.push(Bc, B[1][e], T[1][e], Bc, T[1][e], Tc); continue; }
            idx.push(B[i][0], T[i + 1][0], B[i + 1][0], B[i][0], T[i][0], T[i + 1][0]);
            idx.push(B[i][e], B[i + 1][e], T[i + 1][e], B[i][e], T[i + 1][e], T[i][e]);
          }
        }
        return expandTris(new Float32Array(pos), idx);
      }
      // Even ring fractions, with extra rings packed toward the edge (dense = 0..1).
      function foodRings(n, dense) {
        var out = [];
        for (var i = 0; i <= n; i++) { var t = i / n; out.push(lerp(t, 1 - Math.pow(1 - t, 2.2), dense || 0)); }
        return out;
      }
      // Flat ring (olive slice, onion ring) on the bed plane at y0, rounded on top by `round` mm.
      function annulusSolid(cx, cz, r0, r1, y0, y1, seg, wob) {
        var prof = [[r0, y0], [r1, y0], [r1, y1 - (y1 - y0) * 0.35], [lerp(r0, r1, 0.75), y1], [lerp(r0, r1, 0.25), y1], [r0, y1 - (y1 - y0) * 0.35]];
        var pos = [], idx = [], n = prof.length, j, i;
        for (j = 0; j < seg; j++) {
          var a = (j / seg) * TAU, k = wob ? 1 + wob(a) : 1;
          prof.forEach(function (q) { pos.push(cx + Math.cos(a) * q[0] * k, q[1], cz + Math.sin(a) * q[0] * k); });
        }
        for (j = 0; j < seg; j++) {
          var j1 = (j + 1) % seg;
          for (i = 0; i < n; i++) {
            var i1 = (i + 1) % n;
            idx.push(j * n + i, j1 * n + i, j1 * n + i1, j * n + i, j1 * n + i1, j * n + i1);
          }
        }
        return expandTris(new Float32Array(pos), idx);
      }
      // Flat cut-out shape (leaf, pepper strip, mushroom slice) lying on y0, thickness t, chamfered top edge.
      function flatShape(poly, x, z, yaw, y0, t, ch) {
        return flatSlab(poly, [x, y0, z], yaw, t, ch === undefined ? Math.min(0.5, t * 0.35) : ch);
      }
      // Circle / oval outline with n points.
      function ovalPoly(rx, rz, n, wob) {
        var out = [];
        for (var i = 0; i < n; i++) { var a = (i / n) * TAU, k = wob ? 1 + wob(a) : 1; out.push([Math.cos(a) * rx * k, Math.sin(a) * rz * k]); }
        return out;
      }
      // Grainy bumps (rice, crumbs, sugar): 0..1, highest at the centre of a grain. Grains are oval, about `size` mm long,
      // one per cell of a jittered grid, each turned its own way.
      function foodHash(i, j, k) { var h = Math.imul(i | 0, 374761393) + Math.imul(j | 0, 668265263) + Math.imul(k | 0, 2147483647); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
      function grainBump(x, y, z, size) {
        var g = size * 0.85, ix = Math.floor(x / g), iy = Math.floor(y / g), iz = Math.floor(z / g), best = 0, a, b, c;
        for (a = -1; a <= 1; a++) for (b = -1; b <= 1; b++) for (c = -1; c <= 1; c++) {
          var I = ix + a, J = iy + b, K = iz + c, h1 = foodHash(I, J, K), h2 = foodHash(I + 17, J - 5, K + 3), h3 = foodHash(I - 9, J + 11, K - 7);
          var px = (I + h1) * g - x, py = (J + h2) * g - y, pz = (K + h3) * g - z, ang = h1 * TAU;
          var u = (px * Math.cos(ang) + pz * Math.sin(ang)) / (size * 0.5), v = (-px * Math.sin(ang) + pz * Math.cos(ang)) / (size * 0.3), w = py / (size * 0.3);
          var d = u * u + v * v + w * w;
          if (d < 1) best = Math.max(best, 1 - d);
        }
        return best;
      }
