      var K = (function () {
        var TAU = Math.PI * 2;

        function area2(p) {
          var s = 0;
          for (var i = 0; i < p.length; i++) { var a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; }
          return s;
        }
        // Outer loops have area2 < 0 (their top cap faces up); holes have area2 > 0.
        function orient(p, outer) { return (area2(p) < 0) === outer ? p : p.slice().reverse(); }
        function push(out, a, b, c) { out.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); }
        function cross(a, b, c) { return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); }
        function same(a, b) { return Math.abs(a[0] - b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9; }

        function segHit(p1, p2, p3, p4) {
          if (same(p1, p3) || same(p1, p4) || same(p2, p3) || same(p2, p4)) return false;
          var d1 = cross(p3, p4, p1), d2 = cross(p3, p4, p2), d3 = cross(p1, p2, p3), d4 = cross(p1, p2, p4);
          return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
        }

        // Join each hole to the outer loop with a zero-width bridge so one ear-clipping pass handles it.
        function bridge(poly, holes) {
          var hs = holes.slice().sort(function (a, b) { return maxX(b) - maxX(a); });
          var all = hs.slice();
          hs.forEach(function (h, hi) {
            var mi = 0;
            for (var i = 1; i < h.length; i++) if (h[i][0] > h[mi][0]) mi = i;
            var M = h[mi];
            var order = poly.map(function (p, i) { return i; }).sort(function (a, b) {
              return dist2(poly[a], M) - dist2(poly[b], M);
            });
            var pick = -1;
            for (var k = 0; k < order.length && pick < 0; k++) {
              var V = poly[order[k]];
              var ok = true;
              for (var e = 0; e < poly.length && ok; e++) if (segHit(M, V, poly[e], poly[(e + 1) % poly.length])) ok = false;
              for (var q = 0; q < all.length && ok; q++) {
                var L = all[q];
                for (var f = 0; f < L.length && ok; f++) if (segHit(M, V, L[f], L[(f + 1) % L.length])) ok = false;
              }
              if (ok) pick = order[k];
            }
            if (pick < 0) pick = order[0];
            var rot = h.slice(mi).concat(h.slice(0, mi));
            poly = poly.slice(0, pick + 1).concat(rot, [rot[0]], [poly[pick]], poly.slice(pick + 1));
          });
          return poly;
        }
        function maxX(p) { var m = -Infinity; for (var i = 0; i < p.length; i++) if (p[i][0] > m) m = p[i][0]; return m; }
        function dist2(a, b) { var x = a[0] - b[0], z = a[1] - b[1]; return x * x + z * z; }

        // Ear clipping for a loop with area2 < 0. Returns triangles [a, b, c] of [x, z] points facing up.
        function earClip(poly) {
          var idx = poly.map(function (p, i) { return i; });
          var tris = [];
          var i = 0, guard = 0, limit = poly.length * poly.length * 3 + 50;
          while (idx.length > 3 && guard++ < limit) {
            var m = idx.length;
            i = i % m;
            var a = poly[idx[(i + m - 1) % m]], b = poly[idx[i]], c = poly[idx[(i + 1) % m]];
            var cr = cross(a, b, c);
            var ear = false;
            if (cr <= 1e-12) {
              ear = true;
              if (cr < -1e-12) {
                for (var k = 0; k < m && ear; k++) {
                  var q = poly[idx[k]];
                  if (same(q, a) || same(q, b) || same(q, c)) continue;
                  if (cross(a, b, q) <= 1e-12 && cross(b, c, q) <= 1e-12 && cross(c, a, q) <= 1e-12) ear = false;
                }
              }
            }
            if (ear) { tris.push([a, b, c]); idx.splice(i, 1); } else i++;
          }
          if (idx.length === 3) tris.push([poly[idx[0]], poly[idx[1]], poly[idx[2]]]);
          else if (guard >= limit) {
            // numerical trouble: fan the rest so the surface stays closed
            for (var j = 1; j + 1 < idx.length; j++) tris.push([poly[idx[0]], poly[idx[j]], poly[idx[j + 1]]]);
          }
          return tris;
        }

        function triangulate(outer, holes) {
          var poly = outer;
          if (holes && holes.length) poly = bridge(outer, holes);
          return earClip(poly);
        }

        function wallStrip(out, a, b, y0, y1) {
          push(out, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]]);
          push(out, [a[0], y0, a[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]);
        }
        function walls(out, loop, y0, y1) {
          for (var i = 0; i < loop.length; i++) wallStrip(out, loop[i], loop[(i + 1) % loop.length], y0, y1);
        }
        function cap(out, tris, y, up) {
          tris.forEach(function (t) {
            if (up) push(out, [t[0][0], y, t[0][1]], [t[1][0], y, t[1][1]], [t[2][0], y, t[2][1]]);
            else push(out, [t[0][0], y, t[0][1]], [t[2][0], y, t[2][1]], [t[1][0], y, t[1][1]]);
          });
        }

        // Straight extrusion of a loop (with optional holes) from y0 to y1.
        function extrude(out, outer, holes, y0, y1) {
          outer = orient(outer, true);
          holes = (holes || []).map(function (h) { return orient(h, false); });
          var tris = triangulate(outer, holes);
          cap(out, tris, y1, true);
          cap(out, tris, y0, false);
          walls(out, outer, y0, y1);
          holes.forEach(function (h) { walls(out, h, y0, y1); });
        }

        // A stack of loops with the same point count joined by wall strips (bevels, tapers, domes).
        // rings: [{ p: loop, y }], bottom to top. Holes pass straight through.
        function rings(out, rs, holes) {
          holes = (holes || []).map(function (h) { return orient(h, false); });
          var ps = rs.map(function (r) { return orient(r.p, true); });
          var y0 = rs[0].y, y1 = rs[rs.length - 1].y;
          cap(out, triangulate(ps[0], holes), y0, false);
          cap(out, triangulate(ps[ps.length - 1], holes), y1, true);
          for (var r = 0; r + 1 < rs.length; r++) {
            var A = ps[r], B = ps[r + 1], n = A.length;
            for (var i = 0; i < n; i++) {
              var j = (i + 1) % n;
              push(out, [A[i][0], rs[r].y, A[i][1]], [A[j][0], rs[r].y, A[j][1]], [B[j][0], rs[r + 1].y, B[j][1]]);
              push(out, [A[i][0], rs[r].y, A[i][1]], [B[j][0], rs[r + 1].y, B[j][1]], [B[i][0], rs[r + 1].y, B[i][1]]);
            }
          }
          holes.forEach(function (h) { walls(out, h, y0, y1); });
        }

        function box(out, x0, y0, z0, x1, y1, z1) {
          extrude(out, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], null, y0, y1);
        }

        // Revolve a profile [[r, y], ...] (bottom to top) around the Y axis. r = 0 makes a pole,
        // r > 0 at either end gets a flat cap. Optional cuts split the result into several lists.
        function lathe(out, prof, seg, cx, cz, open0, open1) {
          cx = cx || 0; cz = cz || 0;
          var m = prof.length;
          function pt(i, j) {
            var a = (j % seg) / seg * TAU;
            return [cx + prof[i][0] * Math.cos(a), prof[i][1], cz + prof[i][0] * Math.sin(a)];
          }
          var pole = function (i) { return prof[i][0] < 1e-9; };
          var c0 = [cx, prof[0][1], cz], c1 = [cx, prof[m - 1][1], cz];
          if (!pole(0) && !open0) for (var j = 0; j < seg; j++) push(out, c0, pt(0, j), pt(0, j + 1));
          if (!pole(m - 1) && !open1) for (var j2 = 0; j2 < seg; j2++) push(out, c1, pt(m - 1, j2 + 1), pt(m - 1, j2));
          for (var i = 0; i + 1 < m; i++) {
            if (pole(i) && pole(i + 1)) continue;
            for (var k = 0; k < seg; k++) {
              if (pole(i)) push(out, [cx, prof[i][1], cz], pt(i + 1, k), pt(i + 1, k + 1));
              else if (pole(i + 1)) push(out, pt(i, k), [cx, prof[i + 1][1], cz], pt(i, k + 1));
              else {
                push(out, pt(i, k), pt(i + 1, k + 1), pt(i, k + 1));
                push(out, pt(i, k), pt(i + 1, k), pt(i + 1, k + 1));
              }
            }
          }
        }

        // ---- loops
        function circle(cx, cz, r, n, ph) {
          var p = [];
          for (var i = 0; i < n; i++) { var a = (ph || 0) + i / n * TAU; p.push([cx + r * Math.cos(a), cz + r * Math.sin(a)]); }
          return p;
        }
        function ellipse(cx, cz, rx, rz, n, ph) {
          var p = [];
          for (var i = 0; i < n; i++) { var a = (ph || 0) + i / n * TAU; p.push([cx + rx * Math.cos(a), cz + rz * Math.sin(a)]); }
          return p;
        }
        function rrect(cx, cz, w, d, r, seg) {
          r = Math.max(0.01, Math.min(r, w / 2 - 0.01, d / 2 - 0.01));
          seg = seg || 6;
          var p = [];
          var cs = [[w / 2 - r, d / 2 - r, 0], [-(w / 2 - r), d / 2 - r, 90], [-(w / 2 - r), -(d / 2 - r), 180], [w / 2 - r, -(d / 2 - r), 270]];
          cs.forEach(function (c) {
            for (var i = 0; i <= seg; i++) {
              var a = (c[2] + i / seg * 90) * Math.PI / 180;
              p.push([cx + c[0] + r * Math.cos(a), cz + c[1] + r * Math.sin(a)]);
            }
          });
          return p;
        }
        function rect(cx, cz, w, d) { return [[cx - w / 2, cz - d / 2], [cx + w / 2, cz - d / 2], [cx + w / 2, cz + d / 2], [cx - w / 2, cz + d / 2]]; }
        // Thick line from a to b (2D) as a 4-point loop, ends extended by half the width.
        function strokeQuad(a, b, w, ext) {
          var dx = b[0] - a[0], dz = b[1] - a[1], l = Math.sqrt(dx * dx + dz * dz) || 1e-6;
          dx /= l; dz /= l;
          var e = ext ? w / 2 : 0, nx = -dz * w / 2, nz = dx * w / 2;
          var ax = a[0] - dx * e, az = a[1] - dz * e, bx = b[0] + dx * e, bz = b[1] + dz * e;
          return [[ax + nx, az + nz], [bx + nx, bz + nz], [bx - nx, bz - nz], [ax - nx, az - nz]];
        }
        // Convex loop moved inwards by d (negative d grows it).
        function inset(p, d) {
          var n = p.length, s = area2(p) > 0 ? 1 : -1, out = [];
          for (var i = 0; i < n; i++) {
            var a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n];
            var e0 = unit(b[0] - a[0], b[1] - a[1]), e1 = unit(c[0] - b[0], c[1] - b[1]);
            var n0 = [-e0[1] * s, e0[0] * s], n1 = [-e1[1] * s, e1[0] * s];
            var k = d / Math.max(0.2, 1 + n0[0] * n1[0] + n0[1] * n1[1]);
            out.push([b[0] + (n0[0] + n1[0]) * k, b[1] + (n0[1] + n1[1]) * k]);
          }
          return out;
        }
        function unit(x, z) { var l = Math.sqrt(x * x + z * z) || 1e-9; return [x / l, z / l]; }
        function inside(p, x, z) {
          var s = area2(p) > 0 ? 1 : -1;
          for (var i = 0; i < p.length; i++) {
            var a = p[i], b = p[(i + 1) % p.length];
            if (((b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0])) * s < 0) return false;
          }
          return true;
        }
        function centroid(p) {
          var x = 0, z = 0;
          p.forEach(function (q) { x += q[0]; z += q[1]; });
          return [x / p.length, z / p.length];
        }
        function xf(p, fn) { return p.map(function (q) { return fn(q); }); }
        function rotate2(p, ang, cx, cz) {
          var c = Math.cos(ang), s = Math.sin(ang);
          return p.map(function (q) { var x = q[0] - (cx || 0), z = q[1] - (cz || 0); return [(cx || 0) + x * c - z * s, (cz || 0) + x * s + z * c]; });
        }

        // ---- transforms on a flat triangle array, from index `from` on
        function map(out, from, fn) {
          for (var i = from; i < out.length; i += 3) {
            var r = fn(out[i], out[i + 1], out[i + 2]);
            out[i] = r[0]; out[i + 1] = r[1]; out[i + 2] = r[2];
          }
        }
        function move(out, from, dx, dy, dz) { map(out, from, function (x, y, z) { return [x + dx, y + dy, z + dz]; }); }
        function spinY(out, from, ang) {
          var c = Math.cos(ang), s = Math.sin(ang);
          map(out, from, function (x, y, z) { return [x * c + z * s, y, -x * s + z * c]; });
        }
        // Move local (x, y, z) into the frame o + x*ex + y*ey + z*ez (ex, ey, ez right-handed).
        function place(out, from, o, ex, ey, ez) {
          map(out, from, function (x, y, z) {
            return [o[0] + ex[0] * x + ey[0] * y + ez[0] * z, o[1] + ex[1] * x + ey[1] * y + ez[1] * z, o[2] + ex[2] * x + ey[2] * y + ez[2] * z];
          });
        }
        // Stand a flat build (polygon in x/z, thickness in y) upright: (x, y, z) -> (x, -z, y), polygon z becomes -height.
        function standUp(out, from) { map(out, from, function (x, y, z) { return [x, -z, y]; }); }
        function f32(a) { return new Float32Array(a); }

        function rng(seed) {
          var s = seed >>> 0;
          return function () {
            s = (s + 0x6D2B79F5) >>> 0;
            var t = s;
            t = Math.imul(t ^ (t >>> 15), t | 1);
            t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
          };
        }

        // Stroke font for digits, unit box 0..0.6 wide, 0..1 high.
        var DIGITS = {
          '0': [[[0, .15], [0, .85], [.1, 1], [.5, 1], [.6, .85], [.6, .15], [.5, 0], [.1, 0], [0, .15]]],
          '1': [[[.08, .78], [.3, 1], [.3, 0]]],
          '2': [[[0, .85], [.1, 1], [.5, 1], [.6, .85], [.6, .6], [0, 0], [.6, 0]]],
          '3': [[[0, .9], [.1, 1], [.5, 1], [.6, .9], [.6, .62], [.45, .52], [.2, .52]], [[.45, .52], [.6, .4], [.6, .1], [.5, 0], [.1, 0], [0, .1]]],
          '4': [[[.45, 0], [.45, 1], [0, .32], [.6, .32]]],
          '5': [[[.55, 1], [.05, 1], [0, .55], [.4, .6], [.55, .5], [.6, .2], [.5, 0], [.1, 0], [0, .1]]],
          '6': [[[.55, 1], [.15, .8], [0, .4], [0, .12], [.1, 0], [.5, 0], [.6, .12], [.6, .4], [.5, .52], [.1, .52], [0, .4]]],
          '7': [[[0, 1], [.6, 1], [.2, 0]]],
          '8': [[[.3, .52], [.05, .62], [.05, .9], [.15, 1], [.45, 1], [.55, .9], [.55, .62], [.3, .52], [.0, .4], [0, .1], [.1, 0], [.5, 0], [.6, .1], [.6, .4], [.3, .52]]],
          '9': [[[.05, 0], [.45, .2], [.6, .6], [.6, .88], [.5, 1], [.1, 1], [0, .88], [0, .6], [.1, .48], [.5, .48], [.6, .6]]]
        };
        // Strokes of a whole number: list of [[x0, y0], [x1, y1]] in a box of the given height, centred on 0, 0.
        function numberStrokes(text, height, underline) {
          var s = String(text), adv = 0.8, w = (s.length - 1) * adv + 0.6, segs = [];
          for (var i = 0; i < s.length; i++) {
            (DIGITS[s.charAt(i)] || []).forEach(function (pl) {
              for (var k = 0; k + 1 < pl.length; k++) {
                segs.push([[(pl[k][0] + i * adv - w / 2) * height, (pl[k][1] - 0.5) * height], [(pl[k + 1][0] + i * adv - w / 2) * height, (pl[k + 1][1] - 0.5) * height]]);
              }
            });
          }
          if (underline) segs.push([[-w / 2 * height, -0.62 * height], [w / 2 * height, -0.62 * height]]);
          return { segs: segs, width: w * height };
        }

        return {
          TAU: TAU, area2: area2, orient: orient, push: push, extrude: extrude, rings: rings, box: box, lathe: lathe,
          circle: circle, ellipse: ellipse, rrect: rrect, rect: rect, strokeQuad: strokeQuad, inset: inset, inside: inside,
          centroid: centroid, xf: xf, rotate2: rotate2, map: map, move: move, spinY: spinY, place: place, standUp: standUp,
          f32: f32, rng: rng, triangulate: triangulate, cap: cap, walls: walls, numberStrokes: numberStrokes, DIGITS: DIGITS
        };
      })();

      // ---- extra kit: sweeps along a curve that lies in the XY plane (z = 0)
      K.volume = function (out, from) {
        var v = 0;
        for (var i = from; i < out.length; i += 9) {
          v += out[i] * (out[i + 4] * out[i + 8] - out[i + 5] * out[i + 7]) - out[i + 1] * (out[i + 3] * out[i + 8] - out[i + 5] * out[i + 6]) + out[i + 2] * (out[i + 3] * out[i + 7] - out[i + 4] * out[i + 6]);
        }
        return v;
      };
      // Make the triangles from index `from` on face outwards (flip them when the signed volume is negative).
      K.fixWinding = function (out, from) {
        if (K.volume(out, from) >= 0) return;
        for (var i = from; i < out.length; i += 9) {
          for (var k = 0; k < 3; k++) { var t = out[i + 3 + k]; out[i + 3 + k] = out[i + 6 + k]; out[i + 6 + k] = t; }
        }
      };
      // Round tube along a polyline pts [[x, y], ...] in the XY plane. rad(t) gives the radius at t in 0..1.
      K.tube = function (out, pts, rad, seg) {
        var from = out.length, n = pts.length, rings = [], i, k;
        for (i = 0; i < n; i++) {
          var a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
          var tx = b[0] - a[0], ty = b[1] - a[1], l = Math.sqrt(tx * tx + ty * ty) || 1e-9; tx /= l; ty /= l;
          var nx = -ty, ny = tx, r = typeof rad === 'function' ? rad(i / (n - 1)) : rad, ring = [];
          for (k = 0; k < seg; k++) {
            var an = k / seg * K.TAU, cs = Math.cos(an) * r, sn = Math.sin(an) * r;
            ring.push([pts[i][0] + nx * cs, pts[i][1] + ny * cs, sn]);
          }
          rings.push(ring);
        }
        for (i = 0; i + 1 < n; i++) {
          for (k = 0; k < seg; k++) {
            var k2 = (k + 1) % seg;
            K.push(out, rings[i][k], rings[i + 1][k], rings[i + 1][k2]);
            K.push(out, rings[i][k], rings[i + 1][k2], rings[i][k2]);
          }
        }
        var c0 = [pts[0][0], pts[0][1], 0], c1 = [pts[n - 1][0], pts[n - 1][1], 0];
        for (k = 0; k < seg; k++) {
          var j = (k + 1) % seg;
          K.push(out, c0, rings[0][k], rings[0][j]);
          K.push(out, c1, rings[n - 1][j], rings[n - 1][k]);
        }
        K.fixWinding(out, from);
      };

      // Hebrew block letters as stroke polylines in a box 0..0.6 wide, 0..1 high (y up). Drawn here, not
      // from a font (the site loads no fonts). Keys: N nun, G gimel, H hey, S shin, P pe, C chet, Y yod.
      var HEB = {
        N: [[[0, .72], [.1, .92], [.6, .92], [.6, 0], [.22, 0]]],
        G: [[[0, .72], [.1, .92], [.45, .92], [.56, .8], [.56, .5], [.08, 0]], [[.2, 0], [.6, 0]]],
        H: [[[0, .92], [.6, .92], [.6, 0]], [[.02, .66], [.02, 0]]],
        S: [[[0, .92], [.02, .15], [.15, 0], [.45, 0], [.6, .12], [.6, .92]], [[.3, .92], [.3, 0]]],
        P: [[[.6, .92], [.1, .92], [0, .8], [0, .1], [.1, 0], [.6, 0], [.6, .45]], [[.3, 0], [.3, .45], [.6, .45]]],
        C: [[[0, 0], [0, .92], [.6, .92], [.6, 0]], [[.3, .92], [.3, .5]]],
        Y: [[[.16, .92], [.46, .92], [.46, .56]]]
      };
      var HEB_NAMES = { N: 'Nun', G: 'Gimel', H: 'Hey', S: 'Shin', P: 'Pe', C: 'Chet', Y: 'Yod' };
      // Stroke quads (2D loops) of one letter in a box of height h centred on (cx, cy), stroke width sw.
      // The loops use z = -height so K.standUp puts the letter upright. A small round joint at each bend keeps corners from notching. Each loop is a closed convex piece.
      function hebQuads(ch, h, sw, cx, cy) {
        var g = HEB[ch] || [], out = [], seen = {}, x0 = (cx || 0) - 0.3 * h, y0 = (cy || 0) - 0.5 * h;
        g.forEach(function (pl) {
          var pts = pl.map(function (q) { return [x0 + q[0] * h, -(y0 + q[1] * h)]; });
          for (var k = 0; k + 1 < pts.length; k++) out.push(K.strokeQuad(pts[k], pts[k + 1], sw, false));
          for (var j = 0; j < pts.length; j++) if (!seen[pts[j].join(',')]) { seen[pts[j].join(',')] = 1; out.push(K.circle(pts[j][0], pts[j][1], sw / 2, 10, 0.21)); }
        });
        return out;
      }

      var TAU = Math.PI * 2;
      var DESIGNS = ['Star of David', 'Menorah', 'Dreidel', 'Hebrew letters', 'Chai', 'Mixed set', 'Blank'];
      var SHAPES = ['Round', 'Reeded edge', 'Scalloped edge', 'Hexagon'];
      var LINKS = ['Bar', 'Dog-bone'];
      var LOOPS = ['None', 'Left end', 'Both ends'];
      var LETTERS = 'NGHSP';
      var state = { note: '' };
      var noteEl = null;

      function stad(ax, az, bx, bz, r, n) {
        // stadium loop around the segment a-b, radius r, n points per end cap
        var dx = bx - ax, dz = bz - az, ang = Math.atan2(dz, dx), pts = [], i;
        for (i = 0; i <= n; i++) { var t = ang - Math.PI / 2 + Math.PI * i / n; pts.push([bx + r * Math.cos(t), bz + r * Math.sin(t)]); }
        for (i = 0; i <= n; i++) { var t2 = ang + Math.PI / 2 + Math.PI * i / n; pts.push([ax + r * Math.cos(t2), az + r * Math.sin(t2)]); }
        return pts;
      }
      // Convex hull (monotone chain) of a point list, counter-clockwise.
      function hull(pts) {
        var P = pts.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }), H = [], i, lo;
        function cr(o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }
        for (i = 0; i < P.length; i++) { while (H.length >= 2 && cr(H[H.length - 2], H[H.length - 1], P[i]) <= 0) H.pop(); H.push(P[i]); }
        lo = H.length + 1;
        for (i = P.length - 2; i >= 0; i--) { while (H.length >= lo && cr(H[H.length - 2], H[H.length - 1], P[i]) <= 0) H.pop(); H.push(P[i]); }
        H.pop();
        return H;
      }
      // A lug outline: a wide round end at the pin tapering to a narrow neck at the coin.
      function lugShape(x0, x1, rNeck, rEnd) {
        return hull(K.circle(x0, 0, rNeck, 14, 0.09).concat(K.circle(x1, 0, rEnd, 28, 0.05)));
      }
      function rot(p, a) { var c = Math.cos(a), s = Math.sin(a); return p.map(function (q) { return [q[0] * c - q[1] * s, q[0] * s + q[1] * c]; }); }
      function mv(p, x, z) { return p.map(function (q) { return [q[0] + x, q[1] + z]; }); }

      // Coin outline radius function and loop
      function coinLoop(shape, R, N) {
        var pts = [], i;
        for (i = 0; i < N; i++) {
          var a = i / N * TAU, r = R;
          if (shape === 1) r = R * (1 - 0.014 * (0.5 + 0.5 * Math.cos(48 * a)));
          else if (shape === 2) r = R - 0.9 * (0.5 - 0.5 * Math.cos(14 * a)) * 1.0;
          else if (shape === 3) { var s = Math.PI / 3, m = (((a + s / 2) % s) + s) % s - s / 2; r = Math.min(R, R * Math.cos(Math.PI / 6) / Math.cos(m) * 1.0); }
          pts.push([r * Math.cos(a), r * Math.sin(a)]);
        }
        return pts;
      }
      function shrink(p, f) { return p.map(function (q) { return [q[0] * f, q[1] * f]; }); }

      // ---- emblem loops, in coin units (u right, v up), converted to z = -v at the end
      function strokeSet(segs, w) {
        var out = [], seen = {};
        segs.forEach(function (s) {
          out.push(K.strokeQuad(s[0], s[1], w, false));
          [s[0], s[1]].forEach(function (q) { var k = q[0].toFixed(3) + ',' + q[1].toFixed(3); if (!seen[k]) { seen[k] = 1; out.push(K.circle(q[0], q[1], w / 2, 10, 0.23)); } });
        });
        return out;
      }
      function polyline(pts) { var s = []; for (var i = 0; i + 1 < pts.length; i++) s.push([pts[i], pts[i + 1]]); return s; }
      function flipV(loops) { return loops.map(function (l) { return l.map(function (q) { return [q[0], -q[1]]; }); }); }

      function emblem(kind, R, w, letter, index) {
        var loops = [], s = R * 0.58, i, k;
        if (kind === 0) {
          var tri = function (a0) { var v = []; for (var j = 0; j < 3; j++) { var a = (a0 + j * 120) * Math.PI / 180; v.push([s * Math.cos(a), s * Math.sin(a)]); } return v; };
          [tri(90), tri(270)].forEach(function (v) { loops = loops.concat(strokeSet([[v[0], v[1]], [v[1], v[2]], [v[2], v[0]]], w)); });
        } else if (kind === 1) {
          var segs = [], u = s * 1.9;
          var y0 = -0.08 * u, top = 0.36 * u;
          segs.push([[0, -0.62 * u], [0, top]]);
          segs.push([[-0.3 * u, -0.62 * u], [0.3 * u, -0.62 * u]]);
          var flames = [[0, top + w * 0.9]];
          for (k = 1; k <= 4; k++) {
            var r = k * 0.125 * u;
            [1, -1].forEach(function (sg) {
              var pts = [], steps = 10;
              for (i = 0; i <= steps; i++) { var t = i / steps * Math.PI / 2; pts.push([sg * r * Math.sin(t), y0 - r * Math.cos(t)]); }
              pts.push([sg * r, top]);
              segs = segs.concat(polyline(pts));
              flames.push([sg * r, top + w * 0.9]);
            });
          }
          loops = strokeSet(segs, w);
          flames.forEach(function (f) { loops.push(K.circle(f[0], f[1], w * 0.62, 10, 0.4)); });
        } else if (kind === 2) {
          var d = s * 1.5;
          var sil = [[-0.06, 0.85], [0.06, 0.85], [0.06, 0.58], [0.4, 0.42], [0.4, -0.08], [0, -0.7], [-0.4, -0.08], [-0.4, 0.42], [-0.06, 0.58]].map(function (q) { return [q[0] * d, q[1] * d - 0.08 * d]; });
          var sg2 = []; for (i = 0; i < sil.length; i++) sg2.push([sil[i], sil[(i + 1) % sil.length]]);
          loops = strokeSet(sg2, w);
          loops = loops.concat(hebQuads('N', 0.42 * d, w, 0, 0.12 * d).map(function (l) { return l.map(function (q) { return [q[0], -q[1]]; }); }));
        } else if (kind === 3) {
          loops = flipV(hebQuads(LETTERS.charAt(letter % 5), R * 0.95, w * 1.15, 0, 0));
          return loops;
        } else if (kind === 4) {
          var hh = R * 0.85;
          loops = loops.concat(hebQuads('C', hh, w * 1.15, R * 0.34, 0), hebQuads('Y', hh, w * 1.15, -R * 0.32, 0));
          return loops;
        }
        return flipV(loops);
      }

      function buildGelt(p) {
        var n = Math.round(p.count), R = p.diameter / 2, T = p.thick, shape = Math.round(p.shape);
        var Re = shape === 3 ? R * Math.cos(Math.PI / 6) : R;
        var pr = 2.0, clr = p.clear, hr = pr + clr, zg = 0.4, lk = 1.4, rEnd = hr + 3.0;
        var lugT = T - (lk + zg);
        var a = rEnd + 0.6;                    // pin distance beyond the coin edge
        var Ld = p.linkLen;                    // distance between the two pins of a link
        var bend = p.bend * Math.PI / 180;
        var designKind = Math.round(p.design), rimW = p.rim, eh = p.emblem, sw = p.stroke;
        var coin = [], rims = [], design = [], links = [];
        state.note = '';
        if (lugT < 0.9) { lugT = 0.9; state.note = 'The coin is too thin for the print-in-place lugs: raise the thickness.'; }
        var h = -bend * (n - 1) / 2, P = [0, 0];
        var loopsN = Math.round(p.loops);

        for (var c = 0; c < n; c++) {
          var dir = [Math.cos(h), Math.sin(h)];
          var cx = P[0], cz = P[1];
          // outline in coin frame, rotated by the heading
          var base = coinLoop(shape, R, 180);
          var chf = 0.45;
          var o1 = rot(base, h), o0 = rot(shrink(base, 1 - chf / R), h);
          K.rings(coin, [{ p: mv(o0, cx, cz), y: 0 }, { p: mv(o1, cx, cz), y: chf }, { p: mv(o1, cx, cz), y: T }]);
          var s0 = 0;
          // lugs and pins on both sides
          [1, -1].forEach(function (sg) {
            if ((sg === 1 && c >= n - 1) || (sg === -1 && c === 0)) return;   // only where a link attaches
            var fromC = [sg * (Re - 7), 0], toC = [sg * (Re + a), 0];
            var lugLoop = rot(sg > 0 ? lugShape(fromC[0], toC[0], 3.2, rEnd) : lugShape(fromC[0], toC[0], 3.2, rEnd), h);
            var lug = mv(lugLoop, cx, cz);
            K.extrude(coin, lug, null, T - lugT, T);
            var pc = [cx + dir[0] * sg * (Re + a), cz + dir[1] * sg * (Re + a)];
            var q0 = coin.length;
            K.lathe(coin, [[0, 0], [pr, 0], [pr, T - lugT + 0.5], [0, T - lugT + 0.5]], 32, pc[0], pc[1]);
          });
          // hanging loops on the end coins
          var wantLoop = (loopsN === 1 && c === 0) || (loopsN === 2 && (c === 0 || c === n - 1));
          if (wantLoop) {
            var sgn = c === 0 ? -1 : 1;
            if (n === 1) sgn = -1;
            var tab = rot(stad(sgn * (Re - 3), 0, sgn * (Re + 7.5), 0, 6, 12), h);
            var hole = rot(K.circle(sgn * (Re + 6.2), 0, 2.5, 24), h);
            K.extrude(coin, mv(tab, cx, cz), [mv(hole, cx, cz)], 0, T);
          }
          // rim ring and emblem
          var kind = designKind === 5 ? [0, 1, 2, 4][c % 4] : designKind === 6 ? -1 : designKind;
          var rimOut = rot(shrink(base, 1 - 0.7 / R), h), rimIn = rot(shrink(base, 1 - (0.7 + rimW) / R), h);
          if (rimW > 0.3) K.extrude(rims, mv(rimOut, cx, cz), [mv(rimIn, cx, cz)], T - 0.2, T + eh);
          if (kind >= 0) {
            emblem(kind, R, sw, c, c).forEach(function (l, li) {
              var lp = mv(rot(l, h), cx, cz);
              K.extrude(design, lp, null, T - 0.2, T + eh + (li % 9) * 0.0021);
            });
          }
          // link to the next coin
          if (c < n - 1) {
            var hl = h + bend / 2, hn = h + bend;
            var A = [cx + dir[0] * (Re + a), cz + dir[1] * (Re + a)];
            var B = [A[0] + Math.cos(hl) * Ld, A[1] + Math.sin(hl) * Ld];
            // outline: waist shaped stadium between A and B
            var wm = Math.round(p.linkStyle) === 1 ? 4.2 : rEnd * 2;
            var top = [], bot = [], N = 14, i2;
            var along = [Math.cos(hl), Math.sin(hl)], norm = [-along[1], along[0]];
            var pts = [];
            for (i2 = 0; i2 <= 10; i2++) { var t = hl - Math.PI / 2 + Math.PI * i2 / 10; pts.push([B[0] + rEnd * Math.cos(t), B[1] + rEnd * Math.sin(t)]); }
            for (i2 = N - 1; i2 >= 1; i2--) { var u = i2 / N, hw = rEnd - (rEnd - wm / 2) * Math.pow(Math.sin(Math.PI * u), 2); pts.push([A[0] + along[0] * Ld * u + norm[0] * hw, A[1] + along[1] * Ld * u + norm[1] * hw]); }
            for (i2 = 0; i2 <= 10; i2++) { var t3 = hl + Math.PI / 2 + Math.PI * i2 / 10; pts.push([A[0] + rEnd * Math.cos(t3), A[1] + rEnd * Math.sin(t3)]); }
            for (i2 = 1; i2 <= N - 1; i2++) { var u2 = i2 / N, hw2 = rEnd - (rEnd - wm / 2) * Math.pow(Math.sin(Math.PI * u2), 2); pts.push([A[0] + along[0] * Ld * u2 - norm[0] * hw2, A[1] + along[1] * Ld * u2 - norm[1] * hw2]); }
            K.extrude(links, pts, [K.circle(A[0], A[1], hr, 32), K.circle(B[0], B[1], hr, 32, 0.1)], 0, lk);
            P = [B[0] + Math.cos(hn) * (Re + a), B[1] + Math.sin(hn) * (Re + a)];
            h = hn;
          }
        }
        var out = [{ name: 'coins', positions: K.f32(coin), color: '#e3b23c' }];
        if (rims.length) out.push({ name: 'rim', positions: K.f32(rims), color: '#f1c75b' });
        if (design.length) out.push({ name: 'design', positions: K.f32(design), color: '#f6d98a' });
        if (links.length) out.push({ name: 'links', positions: K.f32(links), color: '#cfd6df' });
        if (noteEl) noteEl.textContent = state.note;
        return out;
      }

      var D = { count: 3, diameter: 32, thick: 3.2, shape: 1, design: 0, rim: 1.4, emblem: 0.8, stroke: 1.6, linkLen: 9, linkStyle: 0, bend: 0, clear: 0.45, loops: 2 };
      function V(o) { var r = {}; Object.keys(D).forEach(function (k) { r[k] = D[k]; }); Object.keys(o).forEach(function (k) { r[k] = o[k]; }); return r; }

      
