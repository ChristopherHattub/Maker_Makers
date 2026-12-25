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

      var TAU = Math.PI * 2, PI = Math.PI;
      var state = { note: '' };
      var noteEl = null;

      // Gear outline around the origin: involute flanks, flat tips, rounded roots. Tooth centres sit at
      // angle phi + i * 2pi/z. Returns [u, v] points counter-clockwise.
      function gearOutline(z, mod, phi, backlash) {
        var rp = mod * z / 2, ra = rp + mod, rd = Math.max(rp - 1.25 * mod, rp * 0.45);
        var rb = rp * Math.cos(20 * PI / 180);
        var inv = function (a) { return Math.tan(a) - a; };
        var thP = PI / (2 * z) - backlash / (4 * rp);
        var half = function (r) {
          if (r <= rb) return thP + inv(20 * PI / 180);
          return thP - (inv(Math.acos(rb / r)) - inv(20 * PI / 180));
        };
        var radii = [rd];
        var r0 = Math.max(rd, rb), k;
        for (k = 0; k <= 5; k++) radii.push(r0 + (ra - r0) * k / 5);
        var pts = [], pitch = TAU / z, i;
        for (i = 0; i < z; i++) {
          var c = phi + i * pitch;
          for (k = 0; k < radii.length; k++) { var a = c - half(radii[k]); pts.push([radii[k] * Math.cos(a), radii[k] * Math.sin(a)]); }
          for (k = radii.length - 1; k >= 0; k--) { var b = c + half(radii[k]); pts.push([radii[k] * Math.cos(b), radii[k] * Math.sin(b)]); }
          var rs = c + half(rd), re = c + pitch - half(rd);
          for (k = 1; k <= 2; k++) { var t = rs + (re - rs) * k / 3; pts.push([rd * Math.cos(t), rd * Math.sin(t)]); }
        }
        return pts;
      }

      // ---- plan helpers: loops are [u, v]; the XZ plane gets (u, -v)
      function toXZ(l) { return l.map(function (q) { return [q[0], -q[1]]; }); }
      function dedupe(l) {
        var o = [];
        l.forEach(function (q) { var b = o[o.length - 1]; if (!b || Math.abs(b[0] - q[0]) + Math.abs(b[1] - q[1]) > 1e-4) o.push(q); });
        while (o.length > 2 && Math.abs(o[0][0] - o[o.length - 1][0]) + Math.abs(o[0][1] - o[o.length - 1][1]) <= 1e-4) o.pop();
        return o;
      }
      function ex(out, loop, holes, y0, y1) { K.extrude(out, dedupe(toXZ(loop)), (holes || []).map(function (h) { return dedupe(toXZ(h)); }), y0, y1); }
      function mvuv(l, du, dv) { return l.map(function (q) { return [q[0] + du, q[1] + dv]; }); }
      function arc(cx, cy, r, a0, a1, n) {
        var pts = [], i;
        for (i = 0; i <= n; i++) { var a = a0 + (a1 - a0) * i / n; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
        return pts;
      }
      // Outline of the union of two overlapping circles (CCW).
      function unionCircles(a, ra, b, rb, n) {
        var dx = b[0] - a[0], dy = b[1] - a[1], d = Math.sqrt(dx * dx + dy * dy), tb = Math.atan2(dy, dx);
        var x = (d * d + ra * ra - rb * rb) / (2 * d), y = Math.sqrt(Math.max(0, ra * ra - x * x));
        var al = Math.atan2(y, x), be = Math.atan2(y, d - x);
        var A = arc(a[0], a[1], ra, tb + al, tb + TAU - al, n), B = arc(b[0], b[1], rb, tb + PI + be, tb + PI + TAU - be, n);
        A.pop(); B.pop();
        return A.concat(B);
      }
      function sectorBand(rIn, rOut, a0, a1, n) {
        var o = arc(0, 0, rOut, a0, a1, n), i = arc(0, 0, rIn, a1, a0, n);
        return o.concat(i);
      }
      // Flame outline (teardrop with a point on top), centred on (cx, cy), width w, height h.
      function flameLoop(cx, cy, w, h) {
        var pts = [], i, N = 14, r = w / 2;
        // round bottom half
        for (i = 0; i <= N; i++) { var a = PI + PI * i / N; pts.push([cx + r * Math.cos(a), cy - h / 2 + r + r * Math.sin(a)]); }
        // right side up to the tip
        for (i = 1; i <= 8; i++) { var t = i / 9, xx = r * Math.pow(1 - t, 1.6), yy = (-h / 2 + r) + (h - r) * (t * 0.5 + 0.5 * t * t); pts.push([cx + xx, cy + yy]); }
        pts.push([cx, cy + h / 2]);
        for (i = 8; i >= 1; i--) { var t2 = i / 9, xx2 = r * Math.pow(1 - t2, 1.6), yy2 = (-h / 2 + r) + (h - r) * (t2 * 0.5 + 0.5 * t2 * t2); pts.push([cx - xx2, cy + yy2]); }
        return pts;
      }
      function strokeLoops(segs, w) {
        var out = [], seen = {};
        segs.forEach(function (s) {
          out.push(K.strokeQuad(s[0], s[1], w, false));
          [s[0], s[1]].forEach(function (q) { var k = q[0].toFixed(3) + ',' + q[1].toFixed(3); if (!seen[k]) { seen[k] = 1; out.push(K.circle(q[0], q[1], w / 2, 10, 0.23)); } });
        });
        return out;
      }
      function polySegs(pts) { var s = []; for (var i = 0; i + 1 < pts.length; i++) s.push([pts[i], pts[i + 1]]); return s; }

      // Fixed layout (mm): wheel 56 teeth, module 2 (pitch radius 56), pinion 14 teeth (ratio 4:1).
      var MOD = 2, NW = 56, NP = 14, RF = 46, STEP = 20, MARG = 6;
      var RW = MOD * NW / 2, RP = MOD * NP / 2, TIPW = RW + MOD, TIPP = RP + MOD;
      var PINV = -(RW + RP);                       // pinion centre v
      var TG = 2.4, ZG = 0.4;                      // gear thickness, gap above the gears
      function windowAngles() { var a = []; for (var k = 0; k < 8; k++) a.push((20 + k * STEP) * PI / 180); return a; }

      // Is flame window k lit when the wheel has turned `theta` radians from its printed (night 0) position?
      // Returns the fraction of sampled window points that fall inside the gold band.
      function litFraction(k, theta, G0, G1, rIn, rOut, fw, fh) {
        var phi = windowAngles()[k], cx = RF * Math.cos(phi), cy = RF * Math.sin(phi), inside = 0, tot = 0;
        var loop = flameLoop(cx, cy, fw, fh), pts = [];
        [1, 0.7, 0.4].forEach(function (f) { loop.forEach(function (q) { pts.push([cx + (q[0] - cx) * f, cy + (q[1] - cy) * f]); }); });
        pts.forEach(function (q) {
          var r = Math.sqrt(q[0] * q[0] + q[1] * q[1]), a = Math.atan2(q[1], q[0]) - theta;
          var rel = ((a - G0) % TAU + TAU) % TAU;
          tot++;
          if (r >= rIn && r <= rOut && rel <= (G1 - G0)) inside++;
        });
        return inside / tot;
      }

      function buildToy(p) {
        var clr = p.clear, back = p.backlash, wt = p.skin, knobR = p.knob;
        var fw = 7.2 * p.flame, fh = 11 * p.flame;
        var armStyle = Math.round(p.arms), numbers = Math.round(p.numbers) === 1;
        var y2 = TG + ZG;                          // underside of the top plate
        var yTop = y2 + wt;                        // top of the plate
        state.note = '';

        // ---- wheel (night 0 state). Gold band: world angles [G0, G1] with G1 just below window 1.
        var mAng = 9 * PI / 180;
        var G1 = windowAngles()[0] - mAng, G0 = G1 - 168 * PI / 180;
        var rIn = RF - 8, rOut = RF + 6.8;
        var wheel = [], gold = [], pinion = [], knob = [], plate = [], post = [], arms = [], shamash = [], digits = [];

        var wOut = gearOutline(NW, MOD, 0, back);
        var hubHole = K.circle(0, 0, 3.2 + clr, 40);
        ex(wheel, wOut, [hubHole], 0, TG - 0.2);
        ex(gold, sectorBand(rIn, rOut, G0, G1, 90), null, 1.0, TG);

        // ---- pinion + shaft + thumb wheel
        var pPhi = 15 * PI / 180;                  // tooth centres at 15, 45, 75, ... so a gap faces the wheel at 90 degrees
        var pOut = mvuv(gearOutline(NP, MOD, pPhi, back), 0, PINV);
        ex(pinion, pOut, null, 0, TG - 0.2);
        var s0 = pinion.length;
        K.lathe(pinion, [[0, 0.5], [3.2, 0.5], [3.2, yTop + ZG + 0.5], [0, yTop + ZG + 0.5]], 40, 0, -PINV);
        // thumb wheel: scalloped disc with a 45 degree underside
        var yk = yTop + ZG;                        // underside of the knob at the shaft
        var scal = [], i;
        for (i = 0; i < 96; i++) { var an = i / 96 * TAU; scal.push([(knobR - 0.9 * (0.5 - 0.5 * Math.cos(10 * an))) * Math.cos(an), (knobR - 0.9 * (0.5 - 0.5 * Math.cos(10 * an))) * Math.sin(an)]); }
        var kc = K.circle(0, 0, 3.2, 96), kf = scal.map(function (q) { return [q[0] * 0.5, q[1] * 0.5]; });
        var kLoops = [{ p: toXZ(mvuv(kc, 0, PINV)), y: yk }, { p: toXZ(mvuv(scal.map(function (q) { return [q[0] * 1.0, q[1] * 1.0]; }), 0, PINV)), y: yk + (knobR - 3.2) }, { p: toXZ(mvuv(scal, 0, PINV)), y: yk + (knobR - 3.2) + 1.6 }];
        K.rings(knob, kLoops);

        // ---- static plate: top skin with flame windows, and a filler layer with the two pockets
        var W = 128, Ht = 72, Hb = -88;
        var outline = [[-W / 2, Hb], [W / 2, Hb], [W / 2, Ht], [-W / 2, Ht]];
        var rr = K.rrect(0, (Ht + Hb) / 2, W, Ht - Hb, 9, 8);
        var holes = [], wa = windowAngles();
        wa.forEach(function (phi) { holes.push(flameLoop(RF * Math.cos(phi), RF * Math.sin(phi), fw, fh)); });
        holes.push(K.circle(0, PINV, 3.2 + clr, 40));
        ex(plate, rr, holes, y2, yTop);
        var fill = [];
        ex(fill, K.inset(rr, 0.3), [unionCircles([0, 0], TIPW + 0.6, [0, PINV], TIPP + 0.6, 100)], 0, y2 + 0.2);
        K.lathe(post, [[0, 0], [3.2, 0], [3.2, y2 + 0.4], [0, y2 + 0.4]], 40, 0, 0);

        // ---- raised decoration on the plate: arms, base, hub ring, shamash flame, night numbers
        var seg = [], aw = 3.2, base = yTop - 0.3, topY = yTop + 0.8;
        var r4 = RF * Math.sin(70 * PI / 180);
        if (armStyle === 0) {
          [10, 30, 50, 70].forEach(function (deg) {
            var r = RF * Math.sin(deg * PI / 180), vEnd = RF * Math.cos(deg * PI / 180) * 0 + RF * Math.sin((90 - deg) * PI / 180) - 8;
            // window k at angle 90 - deg (right) has v = RF * sin(...)
            var pts = [[-r, vEnd], [-r, 0]];
            var a2 = arc(0, 0, r, PI, TAU, 24); a2.shift(); a2.pop();
            pts = pts.concat(a2, [[r, 0], [r, vEnd]]);
            seg = seg.concat(polySegs(pts));
          });
        } else {
          wa.forEach(function (phi) { seg.push([[9 * Math.cos(phi), 9 * Math.sin(phi)], [(RF - 8) * Math.cos(phi), (RF - 8) * Math.sin(phi)]]); });
        }
        seg.push([[0, -r4], [0, RF + 7]]);                     // stem
        seg.push([[-34, -r4 - 4], [34, -r4 - 4]]);             // base bar
        seg = seg.map(function (s, si) { return [[s[0][0] + si * 0.0017, s[0][1] + si * 0.0013], [s[1][0] + si * 0.0017, s[1][1] + si * 0.0013]]; });
        var armLoops = strokeLoops(seg, aw), qn = 0;
        armLoops.forEach(function (l) { ex(arms, l, null, base + (qn % 50) * 0.002, topY - (qn % 7) * 0.003); qn++; });
        // hub ring on the wheel centre
        ex(arms, K.circle(0, 0, 8.5, 48), [K.circle(0, 0, 5.2, 48)], base + 0.001, topY);
        // shamash flame
        ex(shamash, flameLoop(0, RF + 15.5, fw * 1.1, fh * 1.25), null, base, topY);
        if (numbers) {
          for (var k = 0; k < 8; k++) {
            var phi = wa[k], cx = (RF + 12.5) * Math.cos(phi), cy = (RF + 12.5) * Math.sin(phi);
            var ns = K.numberStrokes(String(k + 1), 5.2, false);
            ns.segs.forEach(function (sg) {
              var a = [cx + sg[0][0], cy + sg[0][1]], b = [cx + sg[1][0], cy + sg[1][1]];
              ex(digits, K.strokeQuad(a, b, 0.9, true), null, base + (qn++ % 40) * 0.002, topY - 0.2 - (qn % 9) * 0.002);
            });
          }
        }

        // ---- verify the reveal logic (the same test the node check runs)
        var ok = true;
        for (var n = 0; n <= 8; n++) {
          var th = n * STEP * PI / 180;
          for (var q = 0; q < 8; q++) {
            var f = litFraction(q, th, G0, G1, rIn, rOut, fw, fh), want = q < n;
            if (want ? f < 0.999 : f > 0.001) ok = false;
          }
        }
        if (!ok) state.note = 'At this flame size the gold band does not cleanly light one flame per night: use a smaller flame size.';
        if (noteEl) noteEl.textContent = state.note;

        return [
          { name: 'plate', positions: K.f32(plate.concat(fill, post)), color: '#cfd6df' },
          { name: 'arms', positions: K.f32(arms), color: '#2f5fd0' },
          { name: 'shamash', positions: K.f32(shamash), color: '#e3b23c' },
          { name: 'wheel', positions: K.f32(wheel), color: '#2f5fd0' },
          { name: 'band', positions: K.f32(gold), color: '#e3b23c' },
          { name: 'crank', positions: K.f32(pinion.concat(knob)), color: '#f4f7fb' }
        ].concat(digits.length ? [{ name: 'numbers', positions: K.f32(digits), color: '#2f5fd0' }] : []);
      }

      var D = { clear: 0.45, backlash: 0.4, skin: 2.0, knob: 9, flame: 1, arms: 0, numbers: 1 };
      function V(o) { var r = {}; Object.keys(D).forEach(function (k) { r[k] = D[k]; }); Object.keys(o).forEach(function (k) { r[k] = o[k]; }); return r; }

      
