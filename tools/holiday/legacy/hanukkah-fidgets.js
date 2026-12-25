      // -----------------------------------------------------------------------
      // Geometry kit: watertight solids from polygons (XZ plane, Y up). Triangles go into plain arrays.
      // -----------------------------------------------------------------------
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

      // -----------------------------------------------------------------------
      // Fidget Spinner. Everything lies flat on the bed (Y up, thickness along Y, outline in the XZ plane).
      // The outline is one star-shaped polar curve r(theta), so it can never self-intersect.
      // -----------------------------------------------------------------------
      var TAU = Math.PI * 2;
      var NS = 600;                       // outline samples
      var STYLES = ['Classic lobes', 'Flower', 'Star', 'Gear', 'Blade', 'Disc'];
      var state = { text: 'MAKER', note: '' };
      var noteEl = null;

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

      function hebUp(ch, h, sw) { return hebQuads(ch, h, sw, 0, 0).map(function (l) { return l.map(function (q) { return [q[0], -q[1]]; }); }); }

      // Stroke font: polylines in a box 0..0.6 wide, 0..1 high.
      var FONT = {
        'A': [[[0, 0], [.3, 1], [.6, 0]], [[.1, .35], [.5, .35]]],
        'B': [[[0, 0], [0, 1], [.4, 1], [.55, .9], [.55, .6], [.4, .52], [0, .52]], [[.4, .52], [.6, .4], [.6, .12], [.45, 0], [0, 0]]],
        'C': [[[.6, .85], [.5, 1], [.1, 1], [0, .85], [0, .15], [.1, 0], [.5, 0], [.6, .15]]],
        'D': [[[0, 0], [0, 1], [.35, 1], [.6, .8], [.6, .2], [.35, 0], [0, 0]]],
        'E': [[[.6, 1], [0, 1], [0, 0], [.6, 0]], [[0, .52], [.45, .52]]],
        'F': [[[.6, 1], [0, 1], [0, 0]], [[0, .52], [.45, .52]]],
        'G': [[[.6, .85], [.5, 1], [.1, 1], [0, .85], [0, .15], [.1, 0], [.5, 0], [.6, .15], [.6, .45], [.3, .45]]],
        'H': [[[0, 0], [0, 1]], [[.6, 0], [.6, 1]], [[0, .52], [.6, .52]]],
        'I': [[[.1, 1], [.5, 1]], [[.3, 1], [.3, 0]], [[.1, 0], [.5, 0]]],
        'J': [[[.6, 1], [.6, .15], [.5, 0], [.1, 0], [0, .15]]],
        'K': [[[0, 0], [0, 1]], [[.6, 1], [0, .45]], [[.15, .6], [.6, 0]]],
        'L': [[[0, 1], [0, 0], [.6, 0]]],
        'M': [[[0, 0], [0, 1], [.3, .45], [.6, 1], [.6, 0]]],
        'N': [[[0, 0], [0, 1], [.6, 0], [.6, 1]]],
        'O': [[[.1, 0], [0, .15], [0, .85], [.1, 1], [.5, 1], [.6, .85], [.6, .15], [.5, 0], [.1, 0]]],
        'P': [[[0, 0], [0, 1], [.45, 1], [.6, .88], [.6, .62], [.45, .5], [0, .5]]],
        'Q': [[[.1, 0], [0, .15], [0, .85], [.1, 1], [.5, 1], [.6, .85], [.6, .15], [.5, 0], [.1, 0]], [[.35, .25], [.62, -.05]]],
        'R': [[[0, 0], [0, 1], [.45, 1], [.6, .88], [.6, .62], [.45, .5], [0, .5]], [[.3, .5], [.6, 0]]],
        'S': [[[.6, .88], [.5, 1], [.1, 1], [0, .88], [0, .62], [.1, .52], [.5, .48], [.6, .38], [.6, .12], [.5, 0], [.1, 0], [0, .12]]],
        'T': [[[0, 1], [.6, 1]], [[.3, 1], [.3, 0]]],
        'U': [[[0, 1], [0, .15], [.1, 0], [.5, 0], [.6, .15], [.6, 1]]],
        'V': [[[0, 1], [.3, 0], [.6, 1]]],
        'W': [[[0, 1], [.15, 0], [.3, .55], [.45, 0], [.6, 1]]],
        'X': [[[0, 0], [.6, 1]], [[0, 1], [.6, 0]]],
        'Y': [[[0, 1], [.3, .5], [.6, 1]], [[.3, .5], [.3, 0]]],
        'Z': [[[0, 1], [.6, 1], [0, 0], [.6, 0]]],
        '-': [[[.1, .5], [.5, .5]]],
        '.': [[[.3, 0], [.3, .08]]],
        '!': [[[.3, 1], [.3, .3]], [[.3, 0], [.3, .08]]],
        '+': [[[.3, .2], [.3, .8]], [[.05, .5], [.55, .5]]],
        '<': [[[.3, .05], [.02, .45], [.02, .8], [.15, .95], [.3, .85], [.45, .95], [.58, .8], [.58, .45], [.3, .05]]]
      };
      Object.keys(K.DIGITS).forEach(function (d) { FONT[d] = K.DIGITS[d]; });

      function cleanText(s) {
        return String(s || '').toUpperCase().replace(/[^A-Z0-9.!+<-]/g, '').slice(0, 12);
      }

      // Stroke quads of a string, in local units (x along the baseline, y up), centred on the middle of the text.
      function textQuads(str, h, sw, adv) {
        if (state.heb) return hebUp(str.charAt(0), h, sw * 1.15);
        var out = [], n = str.length, total = (n - 1) * adv * h + 0.6 * h;
        for (var i = 0; i < n; i++) {
          var g = FONT[str.charAt(i)] || [];
          for (var s = 0; s < g.length; s++) {
            var pl = g[s];
            for (var k = 0; k + 1 < pl.length; k++) {
              var a = [(pl[k][0] + i * adv) * h - total / 2, (pl[k][1] - 0.5) * h];
              var b = [(pl[k + 1][0] + i * adv) * h - total / 2, (pl[k + 1][1] - 0.5) * h];
              out.push(K.strokeQuad(a, b, sw, true));
            }
          }
        }
        return out;
      }

      // Profile of one lobe: t in 0..1 across the lobe, w = half width (0.15..0.48). Returns 0..1.
      function lobeShape(style, t, w, wb) {
        var d = Math.abs(t - 0.5);
        if (style === 0) return d < w ? Math.pow(Math.sqrt(1 - (d / w) * (d / w)), 0.9) : 0;
        if (style === 1) { if (d >= w) return 0; var c = Math.cos(Math.PI * d / (2 * w)); return c * c; }
        if (style === 2) return d < w ? 1 - d / w : 0;
        if (style === 3) return d < w ? 1 : 0;
        if (style === 4) {
          if (t < wb) return Math.pow(t / wb, 1.5);
          return Math.max(0, 1 - (t - wb) / 0.07);
        }
        return 1;
      }

      function blur(arr, hw, passes) {
        var n = arr.length, cur = arr;
        if (hw < 1) return arr.slice();
        for (var p = 0; p < passes; p++) {
          var nx = new Array(n);
          for (var i = 0; i < n; i++) {
            var s = 0;
            for (var j = -hw; j <= hw; j++) s += cur[(i + j + n * 4) % n];
            nx[i] = s / (2 * hw + 1);
          }
          cur = nx;
        }
        return cur;
      }

      function revolveLoop(out, loop, seg) {
        var m = loop.length;
        function pt(q, j) { var a = (j % seg) / seg * TAU; return [q[0] * Math.cos(a), q[1], q[0] * Math.sin(a)]; }
        for (var i = 0; i < m; i++) {
          var a = loop[i], b = loop[(i + 1) % m];
          for (var j = 0; j < seg; j++) {
            var v0 = pt(a, j), v1 = pt(b, j), v2 = pt(b, j + 1), v3 = pt(a, j + 1);
            if (Math.abs(a[0] - b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9) continue;
            K.push(out, v0, v1, v2);
            K.push(out, v0, v2, v3);
          }
        }
      }

      function buildSpinner(p) {
        var N = Math.round(p.lobes), style = Math.round(p.style), R = p.size;
        var centre = Math.round(p.centre), ends = Math.round(p.ends), bearing = centre === 1;
        var Rb = 11 + p.bearingFit, Rl = 9, d = 1.6, c = p.gap;
        var needDeep = bearing || (ends === 1 && p.pocketDia >= 21);
        var T = needDeep ? Math.max(p.thick, 8.6) : p.thick;
        var Rh = p.hubSize;
        var Rc = bearing ? Rb + 3 : Rh + d + 3;
        var wLobe = p.lobeWidth / 200, wb = Math.min(0.88, 2 * wLobe * 0.9);
        var rw = Math.max(p.neck, Rc + 2.5);
        if (R < rw + 6) R = rw + 6;
        state.note = '';

        // outline r(theta)
        var rr = [], i, k;
        for (i = 0; i < NS; i++) {
          var a = i / NS * TAU;
          var t = (N * a / TAU + 0.5) % 1;
          var g = lobeShape(style, t, wLobe, wb);
          rr.push(rw + (R - rw) * g);
        }
        var hw = Math.round(p.rounding / 100 * 6 / R / (TAU / NS));
        rr = blur(rr, hw, 2);
        var rMax = 0;
        for (i = 0; i < NS; i++) rMax = Math.max(rMax, rr[i]);
        function loopAt(shift) {
          var lp = [];
          for (var q = 0; q < NS; q++) { var an = q / NS * TAU, rq = rr[q] - shift; lp.push([rq * Math.cos(an), rq * Math.sin(an)]); }
          return lp;
        }
        function radiusAt(x, z) {
          var an = Math.atan2(z, x); if (an < 0) an += TAU;
          var f = an / TAU * NS, i0 = Math.floor(f) % NS, fr = f - Math.floor(f);
          return rr[i0] * (1 - fr) + rr[(i0 + 1) % NS] * fr;
        }
        var outline = loopAt(0);
        function clearance(x, z) {
          var best = 1e9;
          for (var q = 0; q < NS; q++) {
            var A = outline[q], B = outline[(q + 1) % NS];
            var ex = B[0] - A[0], ez = B[1] - A[1], l2 = ex * ex + ez * ez;
            var tt = l2 > 0 ? ((x - A[0]) * ex + (z - A[1]) * ez) / l2 : 0; tt = Math.max(0, Math.min(1, tt));
            var dx = x - (A[0] + ex * tt), dz = z - (A[1] + ez * tt), dd = dx * dx + dz * dz;
            if (dd < best) best = dd;
          }
          return Math.sqrt(best);
        }

        // lobe centres
        var tc = style === 4 ? wb * 0.72 : 0.5;
        var armAng = [];
        for (k = 0; k < N; k++) armAng.push((k + tc - 0.5) * TAU / N);

        // pockets / holes at the lobe ends
        var pr = 0, rcp = 0, pockets = [];
        if (ends > 0) {
          pr = p.pocketDia / 2;
          var found = false, tryR = pr;
          while (!found && tryR >= 3) {
            for (var rc = rMax; rc >= Rc + tryR + 1.2; rc -= 0.5) {
              var cx = rc * Math.cos(armAng[0]), cz = rc * Math.sin(armAng[0]);
              if (clearance(cx, cz) >= tryR + 1.6 && (N < 2 || 2 * rc * Math.sin(Math.PI / N) >= 2 * tryR + 1.2)) { found = true; rcp = rc; break; }
            }
            if (!found) tryR -= 0.5;
          }
          if (found) {
            if (tryR < pr - 0.05) state.note = 'The pockets were shrunk to ' + (tryR * 2).toFixed(1) + ' mm to fit inside the arms. Make the spinner bigger or the lobes wider for the full size.';
            pr = tryR;
            for (k = 0; k < N; k++) pockets.push([rcp * Math.cos(armAng[k]), rcp * Math.sin(armAng[k])]);
          } else {
            state.note = 'The pockets do not fit in this shape: make the spinner bigger, the lobes wider or the pocket smaller.';
            ends = 0;
          }
        }

        var center = K.circle(0, 0, Rc, 96);
        var body = [];
        var chf = 0.5, floor = 1.2;
        var pocketLoops = pockets.map(function (pc) { return K.circle(pc[0], pc[1], pr, 72); });
        (function () {
          // One closed surface: outline walls with a bottom chamfer, a centre hole, and the arm-end holes
          // (through, or stopping at a floor so they are pockets open on top).
          var O0 = K.orient(loopAt(chf), true), O1 = K.orient(loopAt(0), true);
          var cH = K.orient(center, false);
          var pH = pocketLoops.map(function (l) { return K.orient(l, false); });
          K.cap(body, K.triangulate(O1, [cH].concat(pH)), T, true);
          K.cap(body, K.triangulate(O0, [cH].concat(ends === 2 ? pH : [])), 0, false);
          var rs = [{ p: O0, y: 0 }, { p: O1, y: chf }, { p: O1, y: T }];
          for (var r = 0; r + 1 < rs.length; r++) {
            var A = rs[r].p, B = rs[r + 1].p;
            for (var q = 0; q < A.length; q++) {
              var q2 = (q + 1) % A.length;
              K.push(body, [A[q][0], rs[r].y, A[q][1]], [A[q2][0], rs[r].y, A[q2][1]], [B[q2][0], rs[r + 1].y, B[q2][1]]);
              K.push(body, [A[q][0], rs[r].y, A[q][1]], [B[q2][0], rs[r + 1].y, B[q2][1]], [B[q][0], rs[r + 1].y, B[q][1]]);
            }
          }
          K.walls(body, cH, 0, T);
          pH.forEach(function (h, hi) {
            K.walls(body, h, ends === 2 ? 0 : floor, T);
            if (ends === 1) K.cap(body, K.triangulate(K.orient(pocketLoops[hi], true), []), floor, true);
          });
        })();

        // centre: the ring that holds the hub or the bearing
        var core = [], inner;
        if (bearing) {
          inner = [[Rl, 0], [Rl, 0.8], [Rb, 0.8], [Rb, T - 0.4], [Rb + 0.4, T]];
        } else {
          var y1 = Math.max(0.6, Math.min(1.6, (T - 2 * d - 1.6) / 2));
          inner = [[Rh + 0.4, 0], [Rh, 0.4], [Rh, y1], [Rh + d, y1 + d], [Rh + d, T - y1 - d], [Rh, T - y1], [Rh, T - 0.4], [Rh + 0.4, T]];
        }
        var cl = [[Rc, 0], [Rc, T]];
        for (i = inner.length - 1; i >= 0; i--) cl.push(inner[i]);
        revolveLoop(core, cl, 96);

        var out = [{ name: 'body', positions: K.f32(body), color: '#f4f7fb' }, { name: 'core', positions: K.f32(core), color: '#2f5fd0' }];

        // the captive hub
        if (!bearing) {
          var hub = [], e = c * (Math.SQRT2 - 1);
          var yb0 = Math.max(0.6, Math.min(1.6, (T - 2 * d - 1.6) / 2));
          var ya = yb0 + e, yb = yb0 + d + e, rh = Rh - c, rm = Rh + d - c;
          var prof = [[0, 0], [rh - 0.4, 0], [rh, 0.4], [rh, ya], [rm, yb], [rm, T - yb], [rh, T - ya], [rh, T - 0.4], [rh - 0.4, T]];
          var top = Math.round(p.hubTop), n;
          if (top === 0) {
            var dr = rh - 1.6, dep = 1.2;
            prof.push([dr, T]);
            for (n = 1; n <= 8; n++) { var rd = dr * (1 - n / 8); prof.push([rd, T - dep * (1 - (rd / dr) * (rd / dr))]); }
          } else if (top === 2) {
            var dr2 = rh - 1.2, hh = 1.6;
            prof.push([dr2, T]);
            for (n = 1; n <= 8; n++) { var rd2 = dr2 * (1 - n / 8); prof.push([rd2, T + hh * (1 - (rd2 / dr2) * (rd2 / dr2))]); }
          } else {
            prof.push([0, T]);
          }
          K.lathe(hub, prof, 96);
          out.push({ name: 'hub', positions: K.f32(hub), color: '#f4f7fb' });
          var emb = Math.round(p.emblem);
          if (emb > 0 && top === 1) {
            var eg = [], es = Rh * 0.62, el = [];
            if (emb === 1) {
              var d1 = es * 1.15;
              el.push([[-0.07, 0.9], [0.07, 0.9], [0.07, 0.6], [0.45, 0.42], [0.45, -0.1], [0, -0.78], [-0.45, -0.1], [-0.45, 0.42], [-0.07, 0.6]].map(function (q) { return [q[0] * d1, -(q[1] * d1 - 0.05 * d1)]; }));
            } else {
              [90, 270].forEach(function (a0) {
                var tv = []; for (var j = 0; j < 3; j++) { var an = (a0 + j * 120) * Math.PI / 180; tv.push([es * Math.cos(an), es * Math.sin(an)]); }
                var wq = 1.5;
                for (var e2 = 0; e2 < 3; e2++) el.push(K.xf(K.strokeQuad(tv[e2], tv[(e2 + 1) % 3], wq, true), function (q) { return [q[0], -q[1]]; }));
              });
            }
            el.forEach(function (l, li) { K.extrude(eg, l, null, T - 0.2, T + 0.8 + li * 0.002); });
            if (eg.length) out.push({ name: 'emblem', positions: K.f32(eg), color: '#2f5fd0' });
          }
        } else {
          var pads = [];
          var pprof = [[0, 0], [7.2, 0], [7.8, 0.6], [7.8, 1.6], [3.9, 1.6], [3.9, 5.2], [3.4, 5.8], [0, 5.8]];
          var s0 = pads.length; K.lathe(pads, pprof, 64); K.move(pads, s0, -9, 0, R + 10);
          s0 = pads.length; K.lathe(pads, pprof, 64); K.move(pads, s0, 9, 0, R + 10);
          out.push({ name: 'pads', positions: K.f32(pads), color: '#2f5fd0' });
        }

        // name text
        var mode = Math.round(p.textMode), str = cleanText(state.text), text = [];
        state.heb = mode >= 3;
        if (mode === 3) { str = 'NGHS'; mode = 1; } else if (mode === 4) { str = 'NGHP'; mode = 1; }
        if (mode > 0 && str.length) {
          var raise = p.textRaise, sw = p.strokeW, adv = 0.82, qn = 0;
          for (k = 0; k < N; k++) {
            var ak = armAng[k], ux, uz, vx, vz, ch, h, lenL, rIn, rOut, ok = false, tries = 0;
            rIn = Rc + 1.5;
            rOut = ends > 0 ? rcp - pr - 1.2 : radiusAt(Math.cos(ak), Math.sin(ak)) - 1.5;
            var avail = rOut - rIn;
            if (avail < 4) { state.note = (state.note ? state.note + ' ' : '') + 'There is no room for the name on the arms: make the spinner bigger or the pockets smaller.'; break; }
            var rt = (rIn + rOut) / 2;
            if (mode === 1) { ch = str.charAt(k % str.length); lenL = 0.6; } else { ch = str; lenL = (str.length - 1) * adv + 0.6; }
            h = p.textHeight;
            if (mode === 1) h = Math.min(h, avail); else h = Math.min(h, avail / lenL);
            var quads = null;
            while (h >= 5 && !ok && tries < 24) {
              tries++;
              if (mode === 1) { ux = -Math.sin(ak); uz = Math.cos(ak); } else { ux = Math.cos(ak); uz = Math.sin(ak); }
              vx = uz; vz = -ux;
              var ox = rt * Math.cos(ak), oz = rt * Math.sin(ak);
              var sw2 = Math.min(sw, h * 0.22);
              var local = textQuads(ch, h, sw2, adv);
              quads = local.map(function (q) {
                return q.map(function (P) { return [ox + ux * P[0] + vx * P[1], oz + uz * P[0] + vz * P[1]]; });
              });
              ok = true;
              for (var qi = 0; qi < quads.length && ok; qi++) {
                for (var pi2 = 0; pi2 < 4 && ok; pi2++) {
                  var P2 = quads[qi][pi2], rp = Math.sqrt(P2[0] * P2[0] + P2[1] * P2[1]);
                  if (rp > radiusAt(P2[0], P2[1]) - 0.8 || rp < Rc + 0.8) ok = false;
                  for (var pk = 0; pk < pockets.length && ok; pk++) {
                    var ddx = P2[0] - pockets[pk][0], ddz = P2[1] - pockets[pk][1];
                    if (ddx * ddx + ddz * ddz < (pr + 0.8) * (pr + 0.8)) ok = false;
                  }
                }
              }
              if (!ok) h *= 0.93;
            }
            if (!ok) { state.note = (state.note ? state.note + ' ' : '') + 'The name does not fit on the arms at a readable size: use fewer letters or a bigger spinner.'; text = []; break; }
            quads.forEach(function (q) {
              // tiny height offsets keep touching strokes from sharing an exact corner (one clean union in the slicer)
              K.extrude(text, q, null, T - 1.2 + (qn % 300) * 0.0027, T + raise - (qn % 37) * 0.0023);
              qn++;
            });
          }
          if (text.length) out.push({ name: 'text', positions: K.f32(text), color: '#2f5fd0' });
        }
        if (noteEl) noteEl.textContent = state.note;
        // spinners with a centre cap of the pads need to stay centred on the spinner itself
        return out;
      }

      var DEFAULTS = {
        style: 0, lobes: 4, size: 46, thick: 8, lobeWidth: 90, neck: 24, rounding: 75,
        centre: 0, hubSize: 9, gap: 0.35, hubTop: 1, emblem: 1, bearingFit: 0.15,
        ends: 0, pocketDia: 12.4,
        textMode: 3, textHeight: 16, strokeW: 2.2, textRaise: 0.8
      };

      function with_(o) { var r = {}; Object.keys(DEFAULTS).forEach(function (k) { r[k] = DEFAULTS[k]; }); Object.keys(o).forEach(function (k) { r[k] = o[k]; }); return r; }

      
