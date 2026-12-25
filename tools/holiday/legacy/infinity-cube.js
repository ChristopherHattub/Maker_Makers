      // Ring order 000 100 110 010 011 111 101 001 (cell x,y,z). ax: 0 x, 1 y, 2 z. p: axis point in half-cell units.
      var RING = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 1, 1], [1, 1, 1], [1, 0, 1], [0, 0, 1]];
      var HINGES = [
        { a: 0, b: 1, ax: 1, p: [2, 0, 0] }, { a: 1, b: 2, ax: 2, p: [4, 2, 0] },
        { a: 2, b: 3, ax: 1, p: [2, 0, 0] }, { a: 3, b: 4, ax: 1, p: [0, 0, 2] },
        { a: 4, b: 5, ax: 1, p: [2, 0, 4] }, { a: 5, b: 6, ax: 2, p: [4, 2, 0] },
        { a: 6, b: 7, ax: 1, p: [2, 0, 4] }, { a: 7, b: 0, ax: 1, p: [0, 0, 2] }
      ];
      var FACES = ['Plain', 'Star of David', 'Dreidel diamond'];

      function layout(p) {
        var S = p.size, G = p.gap, P = S + G, c = p.clear, g = c;
        var axialDil = Math.min(c, G - 0.05);
        var solids = [];
        var bodies = RING.map(function (cell, i) {
          return { i: i, cell: cell, o: [cell[0] * P + G / 2, cell[1] * P + G / 2, cell[2] * P + G / 2], own: [] };
        });
        HINGES.forEach(function (h, hi) {
          var A = bodies[h.a], B = bodies[h.b], ax = h.ax;
          var perp = [0, 1, 2].filter(function (k) { return k !== ax; });
          var cx = h.p[perp[0]] * P / 2, cy = h.p[perp[1]] * P / 2;
          var lo = A.o[ax], hi2 = lo + S, w = (S - 2 * g) / 3;
          var segs = [[lo, lo + w, A], [lo + w + g, lo + 2 * w + g, B], [lo + 2 * w + 2 * g, hi2, A]];
          segs.forEach(function (s) {
            var sd = { ax: ax, perp: perp, cx: cx, cy: cy, a0: s[0], a1: s[1], rad: p.knuckle, owner: s[2].i, clip: p.flush > 0 && s[2] === A };
            solids.push(sd); s[2].own.push(sd);
          });
          if (p.flush > 0) {
            // the pin stays full round only where it passes through the partner's middle knuckle
            [[lo, segs[1][0]], [segs[1][1], hi2]].forEach(function (r2) {
              var pc = { ax: ax, perp: perp, cx: cx, cy: cy, a0: r2[0], a1: r2[1], rad: p.pin, owner: A.i, clip: true };
              solids.push(pc); A.own.push(pc);
            });
            var pm = { ax: ax, perp: perp, cx: cx, cy: cy, a0: segs[1][0], a1: segs[1][1], rad: p.pin, owner: A.i };
            solids.push(pm); A.own.push(pm);
          } else {
            var pin = { ax: ax, perp: perp, cx: cx, cy: cy, a0: lo, a1: hi2, rad: p.pin, owner: A.i };
            solids.push(pin); A.own.push(pin);
          }
        });
        return { S: S, G: G, P: P, c: c, ad: axialDil, bodies: bodies, solids: solids, env: [G / 2, 2 * P - G / 2] };
      }

      function inSolid(s, x, y, z, dil, ad) {
        var q = s.ax === 0 ? x : (s.ax === 1 ? y : z);
        if (q < s.a0 - ad || q > s.a1 + ad) return false;
        var u = (s.perp[0] === 0 ? x : (s.perp[0] === 1 ? y : z)) - s.cx;
        var v = (s.perp[1] === 0 ? x : (s.perp[1] === 1 ? y : z)) - s.cy;
        var r = s.rad + dil;
        return u * u + v * v <= r * r;
      }

      function starIn(u, v, R) {
        // two overlapping equilateral triangles, circumradius R
        function tri(sgn) {
          var k = sgn * v;
          if (k < -R / 2 || k > R) return false;
          var half = (R - k) / Math.sqrt(3);
          return Math.abs(u) <= half;
        }
        return tri(1) || tri(-1);
      }

      function faceCut(p, lay, b, x, y, z) {
        // returns true when (x,y,z) lies inside an engraved design on one of the cube's faces (not the underside: it would bridge on the bed)
        var d = p.depth, S = lay.S, R = S * p.emblem / 100;
        var lx = x - b.o[0], ly = y - b.o[1], lz = z - b.o[2];
        var L = [lx, ly, lz], k, a, u, v;
        for (a = 0; a < 3; a++) {
          var near = L[a] < d && a !== 1, far = L[a] > S - d;
          if (!near && !far) continue;
          u = L[(a + 1) % 3] - S / 2; v = L[(a + 2) % 3] - S / 2;
          if (p.face === 1 ? starIn(u, v, R) : (Math.abs(u) + Math.abs(v) <= R * 0.9)) return true;
        }
        return false;
      }

      function bodyOcc(p, lay, b) {
        var S = lay.S, ad = lay.ad, c = lay.c;
        var N = Math.max(40, Math.round(S / p.detail)), h = S / N;
        var lo = [b.o[0], b.o[1], b.o[2]], hi = [b.o[0] + S, b.o[1] + S, b.o[2] + S];
        b.own.forEach(function (s) {
          var rr = s.rad;
          var ext = [[], [], []];
          ext[s.ax] = [s.a0, s.a1];
          ext[s.perp[0]] = [s.cx - rr, s.cx + rr];
          ext[s.perp[1]] = [s.cy - rr, s.cy + rr];
          for (var k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], ext[k][0]); hi[k] = Math.max(hi[k], ext[k][1]); }
        });
        var org = [], n = [];
        for (var k2 = 0; k2 < 3; k2++) {
          var steps0 = Math.ceil((b.o[k2] - lo[k2]) / h - 1e-6);
          var steps1 = Math.ceil((hi[k2] - (b.o[k2] + S)) / h - 1e-6);
          org[k2] = b.o[k2] - steps0 * h;
          n[k2] = N + steps0 + steps1;
        }
        // other bodies' solids that can reach this body
        var cuts = lay.solids.filter(function (s) {
          if (s.owner === b.i) return false;
          var rr = s.rad + c + ad, ok = true;
          var ext = [[], [], []];
          ext[s.ax] = [s.a0 - ad, s.a1 + ad];
          ext[s.perp[0]] = [s.cx - rr, s.cx + rr];
          ext[s.perp[1]] = [s.cy - rr, s.cy + rr];
          for (var k = 0; k < 3; k++) if (ext[k][1] < lo[k] || ext[k][0] > hi[k]) ok = false;
          return ok;
        });
        var nx = n[0], ny = n[1], nz = n[2], occ = new Uint8Array(nx * ny * nz);
        var cubeLo = b.o, cubeHi = [b.o[0] + S, b.o[1] + S, b.o[2] + S];
        var i, j, k3, x, y, z, idx = 0, inside, m;
        for (k3 = 0; k3 < nz; k3++) {
          z = org[2] + (k3 + 0.5) * h;
          for (j = 0; j < ny; j++) {
            y = org[1] + (j + 0.5) * h;
            for (i = 0; i < nx; i++, idx++) {
              x = org[0] + (i + 0.5) * h;
              inside = x > cubeLo[0] && x < cubeHi[0] && y > cubeLo[1] && y < cubeHi[1] && z > cubeLo[2] && z < cubeHi[2];
              if (inside && p.face > 0 && faceCut(p, lay, b, x, y, z)) inside = false;
              if (!inside) for (m = 0; m < b.own.length; m++) if (inSolid(b.own[m], x, y, z, 0, 0)) {
                if (b.own[m].clip && (x < lay.env[0] || x > lay.env[1] || y < lay.env[0] || y > lay.env[1] || z < lay.env[0] || z > lay.env[1])) continue;
                inside = true; break;
              }
              if (inside) for (m = 0; m < cuts.length; m++) if (inSolid(cuts[m], x, y, z, c, ad)) { inside = false; break; }
              occ[idx] = inside ? 1 : 0;
            }
          }
        }
        return { occ: occ, org: org, n: n, h: h };
      }

      function bodyMesh(p, lay, b) {
        var g = bodyOcc(p, lay, b), occ = g.occ, org = g.org, h = g.h, nx = g.n[0], ny = g.n[1], nz = g.n[2];
        var out = [], i, j, k3;
        function at(a, bq, cq) { return (a < 0 || bq < 0 || cq < 0 || a >= nx || bq >= ny || cq >= nz) ? 0 : occ[a + nx * (bq + ny * cq)]; }
        function quad(ax, plane, u0, v0, u1, v1, pos) {
          var u = (ax + 1) % 3, v = (ax + 2) % 3, P0 = [0, 0, 0], P1 = [0, 0, 0], P2 = [0, 0, 0], P3 = [0, 0, 0];
          P0[ax] = P1[ax] = P2[ax] = P3[ax] = plane;
          P0[u] = u0; P0[v] = v0; P1[u] = u1; P1[v] = v0; P2[u] = u1; P2[v] = v1; P3[u] = u0; P3[v] = v1;
          if (pos) out.push(P0[0], P0[1], P0[2], P1[0], P1[1], P1[2], P2[0], P2[1], P2[2], P0[0], P0[1], P0[2], P2[0], P2[1], P2[2], P3[0], P3[1], P3[2]);
          else out.push(P0[0], P0[1], P0[2], P2[0], P2[1], P2[2], P1[0], P1[1], P1[2], P0[0], P0[1], P0[2], P3[0], P3[1], P3[2], P2[0], P2[1], P2[2]);
        }
        var c3 = [0, 0, 0];
        for (k3 = 0; k3 < nz; k3++) for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) {
          if (!occ[i + nx * (j + ny * k3)]) continue;
          c3[0] = i; c3[1] = j; c3[2] = k3;
          for (var a = 0; a < 3; a++) {
            var u2 = (a + 1) % 3, v2 = (a + 2) % 3;
            var u0 = org[u2] + c3[u2] * h, v0 = org[v2] + c3[v2] * h;
            var pl = org[a] + c3[a] * h;
            var q = [i, j, k3]; q[a] += 1;
            if (!at(q[0], q[1], q[2])) quad(a, pl + h, u0, v0, u0 + h, v0 + h, true);
            q[a] -= 2;
            if (!at(q[0], q[1], q[2])) quad(a, pl, u0, v0, u0 + h, v0 + h, false);
          }
        }
        return out;
      }

      function buildCube(p) {
        var lay = layout(p), bluePos = [], whitePos = [];
        lay.bodies.forEach(function (b) {
          var m = bodyMesh(p, lay, b);
          // centre on X/Z, sit on the bed
          var sx = lay.P, sy = lay.G / 2, sz = lay.P, t = ((b.cell[0] + b.cell[1] + b.cell[2]) % 2) ? whitePos : bluePos;
          for (var i = 0; i < m.length; i += 3) t.push(m[i] - sx, m[i + 1] - sy, m[i + 2] - sz);
        });
        window.__IC = { layout: lay, occ: function (b) { return bodyOcc(p, lay, lay.bodies[b]); }, params: p };
        return [
          { name: 'blue', positions: new Float32Array(bluePos), color: '#2f5fd0' },
          { name: 'white', positions: new Float32Array(whitePos), color: '#f4f7fb' }
        ];
      }

      var D = { flush: 1, size: 20, gap: 0.5, clear: 0.45, knuckle: 2.6, pin: 1.0, detail: 0.3, face: 1, depth: 0.6, emblem: 32 };
      function V(o) { var r = {}; Object.keys(D).forEach(function (k) { r[k] = D[k]; }); Object.keys(o).forEach(function (k) { r[k] = o[k]; }); return r; }

      
