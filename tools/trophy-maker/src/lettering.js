      // ---- lettering: glyph outlines to closed solids (shared with the Text Generator) ----
      function tri(m, a, b, c) {
        // Skip zero-area triangles (poles of a lathe share one point).
        if ((a[0] === b[0] && a[1] === b[1] && a[2] === b[2]) || (b[0] === c[0] && b[1] === c[1] && b[2] === c[2]) ||
            (a[0] === c[0] && a[1] === c[1] && a[2] === c[2])) return;
        m.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
      }

      function quad(m, a, b, c, d) { tri(m, a, b, c); tri(m, a, c, d); }

      function v3(p, y) { return [p[0], y, -p[1]]; }

      function area2(poly) {
        var s = 0, i, a, b;
        for (i = 0; i < poly.length; i++) { a = poly[i]; b = poly[(i + 1) % poly.length]; s += a[0] * b[1] - b[0] * a[1]; }
        return s / 2;
      }
      function bbox(poly) {
        var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, i;
        for (i = 0; i < poly.length; i++) {
          x0 = Math.min(x0, poly[i][0]); x1 = Math.max(x1, poly[i][0]);
          y0 = Math.min(y0, poly[i][1]); y1 = Math.max(y1, poly[i][1]);
        }
        return [x0, y0, x1, y1];
      }
      function inPoly(pt, poly) {
        var inside = false, i, j, a, b;
        for (i = 0, j = poly.length - 1; i < poly.length; j = i++) {
          a = poly[i]; b = poly[j];
          if ((a[1] > pt[1]) !== (b[1] > pt[1]) && pt[0] < (b[0] - a[0]) * (pt[1] - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        return inside;
      }

      // A loop counts as inside when most of its vertices and edge midpoints are (corners may touch the outline).
      function mostlyInside(loop, poly) {
        var inside = 0, total = 0, i, a, b;
        for (i = 0; i < loop.length; i++) {
          a = loop[i]; b = loop[(i + 1) % loop.length];
          total += 2;
          if (inPoly(a, poly)) inside++;
          if (inPoly([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], poly)) inside++;
        }
        return inside * 2 > total;
      }

      // Remove repeated and collinear points so triangulation never meets zero-area slivers.
      function cleanLoop(pts) {
        var out = [], i, prev, cur, next, n, changed = true, guard = 0;
        for (i = 0; i < pts.length; i++) {
          if (!out.length || Math.abs(pts[i][0] - out[out.length - 1][0]) + Math.abs(pts[i][1] - out[out.length - 1][1]) > 1e-4) out.push(pts[i]);
        }
        if (out.length > 1 && Math.abs(out[0][0] - out[out.length - 1][0]) + Math.abs(out[0][1] - out[out.length - 1][1]) <= 1e-4) out.pop();
        while (changed && guard++ < 4) {
          changed = false;
          for (i = 0; i < out.length && out.length > 3; i++) {
            n = out.length; prev = out[(i + n - 1) % n]; cur = out[i]; next = out[(i + 1) % n];
            var cr = (cur[0] - prev[0]) * (next[1] - cur[1]) - (cur[1] - prev[1]) * (next[0] - cur[0]);
            var dt = (cur[0] - prev[0]) * (next[0] - cur[0]) + (cur[1] - prev[1]) * (next[1] - cur[1]);
            if (Math.abs(cr) < 1e-5 && dt > 0) { out.splice(i, 1); i--; changed = true; }
          }
        }
        return out;
      }

      // -----------------------------------------------------------------------
      // Triangulation: holes are bridged into the outline, then ears are clipped.
      // outer is CCW, holes are CW. Returns { pts, tris } with indices into pts.
      // -----------------------------------------------------------------------
      function triangulate(outer, holes) {
        var pts = outer.slice(), poly, i, k;
        var holeStart = [];
        holes.forEach(function (h) { holeStart.push(pts.length); for (i = 0; i < h.length; i++) pts.push(h[i]); });
        poly = []; for (i = 0; i < outer.length; i++) poly.push(i);

        var order = holes.map(function (h, hi) {
          var mx = -Infinity, mi = 0;
          for (var j = 0; j < h.length; j++) if (h[j][0] > mx) { mx = h[j][0]; mi = j; }
          return { hi: hi, mi: mi, mx: mx };
        }).sort(function (a, b) { return b.mx - a.mx; });

        order.forEach(function (o) {
          var h = holes[o.hi], base = holeStart[o.hi], M = h[o.mi], mi = base + o.mi;
          var best = Infinity, bi = -1, ix = 0, a, b, ia, ib, t, x, pi;
          for (i = 0; i < poly.length; i++) {
            ia = poly[i]; ib = poly[(i + 1) % poly.length]; a = pts[ia]; b = pts[ib];
            if ((a[1] <= M[1] && b[1] >= M[1] && a[1] !== b[1]) || (b[1] <= M[1] && a[1] >= M[1] && a[1] !== b[1])) {
              t = (M[1] - a[1]) / (b[1] - a[1]); x = a[0] + t * (b[0] - a[0]);
              if (x >= M[0] - 1e-9 && x - M[0] < best) { best = x - M[0]; ix = x; bi = a[0] > b[0] ? i : (i + 1) % poly.length; }
            }
          }
          if (bi < 0) { bi = 0; ix = pts[poly[0]][0]; }
          var P = pts[poly[bi]], bestAng = Infinity;
          // reflex vertices inside triangle (M, I, P) block the view: take the one with the flattest angle
          for (i = 0; i < poly.length; i++) {
            var q = pts[poly[i]];
            if (q === P) continue;
            if (q[0] >= Math.min(M[0], P[0]) && q[0] <= Math.max(ix, P[0]) && pointInTri(M[0], M[1], ix, M[1], P[0], P[1], q[0], q[1])) {
              var ang = Math.abs(q[1] - M[1]) / Math.max(1e-9, q[0] - M[0]);
              if (ang < bestAng || (ang === bestAng && q[0] < pts[poly[bi]][0])) { bestAng = ang; bi = i; }
            }
          }
          // the bridge vertex may already appear twice (earlier bridges): use the occurrence whose corner faces the hole
          var occ = [], np2 = poly.length;
          for (i = 0; i < np2; i++) if (poly[i] === poly[bi]) occ.push(i);
          if (occ.length > 1) {
            for (k = 0; k < occ.length; k++) {
              if (inCone(pts[poly[(occ[k] + np2 - 1) % np2]], pts[poly[occ[k]]], pts[poly[(occ[k] + 1) % np2]], M)) { bi = occ[k]; break; }
            }
          }
          pi = poly[bi];
          var ring = [];
          for (k = 0; k <= h.length; k++) ring.push(base + (o.mi + k) % h.length);
          ring.push(pi);
          poly = poly.slice(0, bi + 1).concat(ring, poly.slice(bi + 1));
        });

        var tris = [], list = poly.slice(), guard = 0, n, found, ia2, ib2, ic2, A, B, C, j2;
        while (list.length > 3 && guard++ < 100000) {
          n = list.length; found = -1;
          for (i = 0; i < n && found < 0; i++) {
            ia2 = list[(i + n - 1) % n]; ib2 = list[i]; ic2 = list[(i + 1) % n];
            A = pts[ia2]; B = pts[ib2]; C = pts[ic2];
            if ((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]) <= 1e-9) continue;
            var ok = true;
            for (j2 = 0; j2 < n; j2++) {
              var id = list[j2];
              if (id === ia2 || id === ib2 || id === ic2) continue;
              var Q = pts[id];
              if ((Q[0] === A[0] && Q[1] === A[1]) || (Q[0] === B[0] && Q[1] === B[1]) || (Q[0] === C[0] && Q[1] === C[1])) continue;
              if (pointInTri(A[0], A[1], B[0], B[1], C[0], C[1], Q[0], Q[1])) { ok = false; break; }
            }
            if (ok) found = i;
          }
          if (found < 0) found = 0; // degenerate input: clip anyway so the loop ends
          n = list.length;
          ia2 = list[(found + n - 1) % n]; ib2 = list[found]; ic2 = list[(found + 1) % n];
          A = pts[ia2]; B = pts[ib2]; C = pts[ic2];
          if (Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0])) > 1e-9) tris.push(ia2, ib2, ic2);
          list.splice(found, 1);
        }
        if (list.length === 3) {
          A = pts[list[0]]; B = pts[list[1]]; C = pts[list[2]];
          if (Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0])) > 1e-9) tris.push(list[0], list[1], list[2]);
        }
        return { pts: pts, tris: tris };
      }
      function cross3(o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }
      // Is target t inside the interior wedge at corner c of a CCW polygon (prev p, next n)?
      function inCone(p, c, n, t) {
        if (cross3(p, c, n) >= 0) return cross3(c, n, t) >= 0 && cross3(c, t, p) >= 0;
        return cross3(c, n, t) >= 0 || cross3(c, t, p) >= 0;
      }
      function pointInTri(ax, ay, bx, by, cx, cy, px, py) {
        var d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
        var d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
        var d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
        var neg = d1 < -1e-9 || d2 < -1e-9 || d3 < -1e-9, pos = d1 > 1e-9 || d2 > 1e-9 || d3 > 1e-9;
        return !(neg && pos);
      }

      // A shape = { outer (CCW), holes (CW), pts, tris } with triangles cached.
      function makeShape(outer, holes) {
        var s = { outer: outer, holes: holes };
        var t = triangulate(outer, holes);
        s.pts = t.pts; s.tris = t.tris;
        s.box = bbox(outer);
        return s;
      }

      // Closed prism of a shape between y0 and y1, moved by (dx, dy) in the plan.
      function extrude(out, s, dx, dy, y0, y1) {
        var loops = [s.outer].concat(s.holes), li, i, a, b, n, L;
        for (li = 0; li < loops.length; li++) {
          L = loops[li]; n = L.length;
          for (i = 0; i < n; i++) {
            a = L[i]; b = L[(i + 1) % n];
            quad(out, v3([a[0] + dx, a[1] + dy], y0), v3([b[0] + dx, b[1] + dy], y0), v3([b[0] + dx, b[1] + dy], y1), v3([a[0] + dx, a[1] + dy], y1));
          }
        }
        var P = s.pts, T = s.tris, p0, p1, p2;
        for (i = 0; i < T.length; i += 3) {
          p0 = P[T[i]]; p1 = P[T[i + 1]]; p2 = P[T[i + 2]];
          var q0 = [p0[0] + dx, p0[1] + dy], q1 = [p1[0] + dx, p1[1] + dy], q2 = [p2[0] + dx, p2[1] + dy];
          tri(out, v3(q0, y1), v3(q1, y1), v3(q2, y1));
          tri(out, v3(q0, y0), v3(q2, y0), v3(q1, y0));
        }
      }

      // -----------------------------------------------------------------------
      // Outline offset (material on the left of every loop). d > 0 shrinks the material.
      // -----------------------------------------------------------------------
      function offsetLoop(pts, d) {
        var n = pts.length, out = [], i, p, a, b, e1x, e1y, e2x, e2y, l1, l2, n1x, n1y, n2x, n2y, mx, my, den, k;
        for (i = 0; i < n; i++) {
          p = pts[i]; a = pts[(i + n - 1) % n]; b = pts[(i + 1) % n];
          e1x = p[0] - a[0]; e1y = p[1] - a[1]; l1 = Math.sqrt(e1x * e1x + e1y * e1y) || 1;
          e2x = b[0] - p[0]; e2y = b[1] - p[1]; l2 = Math.sqrt(e2x * e2x + e2y * e2y) || 1;
          n1x = -e1y / l1; n1y = e1x / l1; n2x = -e2y / l2; n2y = e2x / l2; // left normals
          mx = n1x + n2x; my = n1y + n2y;
          den = 1 + n1x * n2x + n1y * n2y;
          k = d / Math.max(0.4, den);
          out.push([p[0] + mx * k, p[1] + my * k]);
        }
        return out;
      }

      // Largest offset that keeps strokes from folding: a ray from every vertex into the material (or out of it).
      function probe(shape, sign, collect) {
        var loops = [shape.outer].concat(shape.holes), best = Infinity, li, i, n, L, p, a, b, nx, ny, mx, my, ml;
        var edges = [], lj, e;
        loops.forEach(function (Lp, idx) { for (var q = 0; q < Lp.length; q++) edges.push([Lp[q], Lp[(q + 1) % Lp.length], idx, q]); });
        for (li = 0; li < loops.length; li++) {
          L = loops[li]; n = L.length;
          for (i = 0; i < n; i++) {
            p = L[i]; a = L[(i + n - 1) % n]; b = L[(i + 1) % n];
            var e1x = p[0] - a[0], e1y = p[1] - a[1], e2x = b[0] - p[0], e2y = b[1] - p[1];
            var l1 = Math.sqrt(e1x * e1x + e1y * e1y) || 1, l2 = Math.sqrt(e2x * e2x + e2y * e2y) || 1;
            mx = -e1y / l1 - e2y / l2; my = e1x / l1 + e2x / l2; ml = Math.sqrt(mx * mx + my * my);
            if (ml < 1e-6) continue;
            nx = sign * mx / ml; ny = sign * my / ml;
            var vmin = Infinity;
            for (e = 0; e < edges.length; e++) {
              var E = edges[e];
              if (E[2] === li && (E[3] === i || E[3] === (i + n - 1) % n)) continue;
              var ex = E[1][0] - E[0][0], ey = E[1][1] - E[0][1], det = nx * ey - ny * ex;
              if (Math.abs(det) < 1e-9) continue;
              var wx = E[0][0] - p[0], wy = E[0][1] - p[1];
              var t = (wx * ey - wy * ex) / det, s = (wx * ny - wy * nx) / det;
              if (t > 1e-6 && s >= 0 && s <= 1) { if (t < best) best = t; if (t < vmin) vmin = t; }
            }
            if (collect && isFinite(vmin)) collect.push(vmin);
          }
        }
        return best;
      }
      // Typical thinnest stroke of a shape: the 10th percentile of the wall-to-wall distance at its vertices (ignores sharp tips).
      function strokeEstimate(shape) {
        if (shape._thick === undefined) {
          var list = [];
          probe(shape, 1, list);
          list.sort(function (a, b) { return a - b; });
          shape._thick = list.length ? list[Math.floor(list.length * 0.1)] : 99;
        }
        return shape._thick;
      }
      function safeOffset(shape, d) {
        if (d === 0) return 0;
        var lim = shape._lim || (shape._lim = [probe(shape, 1), probe(shape, -1)]);
        var room = d > 0 ? lim[0] : lim[1];
        return d > 0 ? Math.min(d, room * 0.45) : -Math.min(-d, room * 0.45);
      }
      // True when no two edges of the loops cross or touch (offsets that fold over themselves fail this).
      function loopsSimple(loops) {
        var edges = [], li, i, n, L, e, f;
        for (li = 0; li < loops.length; li++) { L = loops[li]; n = L.length; for (i = 0; i < n; i++) edges.push([L[i], L[(i + 1) % n], li, i, n]); }
        for (e = 0; e < edges.length; e++) {
          for (f = e + 1; f < edges.length; f++) {
            var A = edges[e], B = edges[f];
            if (A[2] === B[2] && (B[3] === A[3] + 1 || (A[3] === 0 && B[3] === B[4] - 1))) continue;
            if (Math.max(A[0][0], A[1][0]) < Math.min(B[0][0], B[1][0]) - 1e-6 || Math.max(B[0][0], B[1][0]) < Math.min(A[0][0], A[1][0]) - 1e-6) continue;
            if (Math.max(A[0][1], A[1][1]) < Math.min(B[0][1], B[1][1]) - 1e-6 || Math.max(B[0][1], B[1][1]) < Math.min(A[0][1], A[1][1]) - 1e-6) continue;
            if (segHit(A[0], A[1], B[0], B[1])) return false;
          }
        }
        return true;
      }
      function segHit(p1, p2, p3, p4) {
        var d1 = (p4[0] - p3[0]) * (p1[1] - p3[1]) - (p4[1] - p3[1]) * (p1[0] - p3[0]);
        var d2 = (p4[0] - p3[0]) * (p2[1] - p3[1]) - (p4[1] - p3[1]) * (p2[0] - p3[0]);
        var d3 = (p2[0] - p1[0]) * (p3[1] - p1[1]) - (p2[1] - p1[1]) * (p3[0] - p1[0]);
        var d4 = (p2[0] - p1[0]) * (p4[1] - p1[1]) - (p2[1] - p1[1]) * (p4[0] - p1[0]);
        var e = 1e-7;
        return ((d1 > e && d2 < -e) || (d1 < -e && d2 > e)) && ((d3 > e && d4 < -e) || (d3 < -e && d4 > e));
      }
      // An inset of a tight curve folds into small reversed loops: cut those out, keeping the part that still has the right turning direction.
      function fixLoop(pts, sign) {
        var iter, n, i, j, A, B, a, b, c, d, den, t, P, aa, ab, found;
        for (iter = 0; iter < 60; iter++) {
          n = pts.length; found = false;
          for (i = 0; i < n && !found; i++) {
            a = pts[i]; b = pts[(i + 1) % n];
            for (j = i + 2; j < n && !found; j++) {
              if (i === 0 && j === n - 1) continue;
              c = pts[j]; d = pts[(j + 1) % n];
              if (!segHit(a, b, c, d)) continue;
              den = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]);
              if (Math.abs(den) < 1e-12) continue;
              t = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / den;
              P = [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
              A = [P].concat(pts.slice(i + 1, j + 1));
              B = pts.slice(0, i + 1).concat([P], pts.slice(j + 1));
              aa = area2(A) * sign; ab = area2(B) * sign;
              pts = (ab > 0 && (aa <= 0 || ab >= aa)) ? B : A;
              found = true;
            }
          }
          if (!found) break;
        }
        return cleanLoop(pts);
      }
      // Outer CCW, holes CW, holes inside the outer, nothing crossing.
      function validLoops(outer, holes) {
        if (outer.length < 3 || area2(outer) <= 1e-4) return false;
        var i;
        for (i = 0; i < holes.length; i++) {
          if (holes[i].length < 3 || area2(holes[i]) >= -1e-4 || !inPoly(holes[i][0], outer)) return false;
        }
        if (!loopsSimple([outer].concat(holes))) return false;
        if (pinches(outer)) return false;
        for (i = 0; i < holes.length; i++) if (pinches(holes[i]) || loopGap(outer, holes[i]) < 0.05) return false;
        return true;
      }
      // A loop whose far sides touch (a stroke inset to nothing) has a vertex on a non-neighbouring edge.
      function pinches(L) {
        var n = L.length, i, j, p, q, r, dx, dy, t, d;
        for (i = 0; i < n; i++) {
          p = L[i];
          for (j = 0; j < n; j++) {
            if (j === i || (j + 1) % n === i) continue;
            q = L[j]; r = L[(j + 1) % n];
            if ((j + 1) % n === (i + n - 1) % n || j === (i + 1) % n) continue;
            dx = r[0] - q[0]; dy = r[1] - q[1];
            t = clamp(((p[0] - q[0]) * dx + (p[1] - q[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
            d = Math.sqrt(Math.pow(p[0] - q[0] - t * dx, 2) + Math.pow(p[1] - q[1] - t * dy, 2));
            if (d < 0.04) return true;
          }
        }
        return false;
      }
      // Smallest distance from the vertices of loop a to the edges of loop b (and back), so rings never pinch to a point.
      function loopGap(a, b) {
        var best = Infinity, pass, L, M, i, j, p, q, r, dx, dy, t, d;
        for (pass = 0; pass < 2; pass++) {
          L = pass ? b : a; M = pass ? a : b;
          for (i = 0; i < L.length; i++) {
            p = L[i];
            for (j = 0; j < M.length; j++) {
              q = M[j]; r = M[(j + 1) % M.length];
              dx = r[0] - q[0]; dy = r[1] - q[1];
              t = clamp(((p[0] - q[0]) * dx + (p[1] - q[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
              d = Math.sqrt(Math.pow(p[0] - q[0] - t * dx, 2) + Math.pow(p[1] - q[1] - t * dy, 2));
              if (d < best) best = d;
            }
          }
        }
        return best;
      }
      // Offset a shape by d, easing back toward 0 until the result is a clean outline (returns the shape itself if none is).
      var offsetCache = {};
      function offsetShape(shape, d, key) {
        if (Math.abs(d) < 1e-4) return shape;
        var k = key ? key + '|' + d.toFixed(3) : null;
        if (k && offsetCache[k]) return offsetCache[k];
        var res = shape, f, dd, o, hs;
        for (f = 0; f < 4; f++) {
          dd = d * [1, 0.6, 0.35, 0.15][f];
          o = fixLoop(offsetLoop(shape.outer, dd), 1);
          hs = shape.holes.map(function (h) { return fixLoop(offsetLoop(h, dd), -1); });
          if (validLoops(o, hs)) { res = makeShape(o, hs); break; }
        }
        if (k) offsetCache[k] = res;
        return res;
      }
      // A ring (wall) around a loop: offset the loop by d, keep it only if both loops are clean.
      function ringFor(loop, isHole, d, minD) {
        var f, dd, other, outer, inner;
        for (f = 0; f < 4; f++) {
          dd = d * [1, 0.7, 0.5, 0.3][f];
          if (minD && dd < minD) break;
          other = fixLoop(offsetLoop(loop, dd), isHole ? -1 : 1);
          outer = isHole ? other : loop;
          inner = isHole ? loop : other;
          if (isHole) outer = outer.slice().reverse(); else inner = inner.slice().reverse();
          if (validLoops(outer, [inner])) return makeShape(outer, [inner]);
        }
        return null;
      }

      // -----------------------------------------------------------------------
      // Glyphs: font units -> shapes in millimetres
      // -----------------------------------------------------------------------
      var parsedGlyphs = {};
      function glyphContours(fontId, ch) {
        var key = fontId + '|' + ch;
        if (parsedGlyphs[key] !== undefined) return parsedGlyphs[key];
        var g = FONTDATA[fontId].g[ch], res = null;
        if (g) {
          res = { adv: g[0], loops: [] };
          var cur = null, x = 0, y = 0, m, re = /([mlqz])|(-?\d+)/g, tok = [], op = null, nums = [];
          function flush() {
            if (op === 'm') { cur = [{ t: 'm', x: nums[0], y: nums[1] }]; x = nums[0]; y = nums[1]; res.loops.push(cur); }
            else if (op === 'l') { x += nums[0]; y += nums[1]; cur.push({ t: 'l', x: x, y: y }); }
            else if (op === 'q') { cur.push({ t: 'q', cx: x + nums[0], cy: y + nums[1], x: x + nums[2], y: y + nums[3] }); x += nums[2]; y += nums[3]; }
            nums = [];
          }
          while ((m = re.exec(g[1])) !== null) {
            if (m[1]) { flush(); op = m[1]; if (op === 'z') op = null; } else nums.push(parseInt(m[2], 10));
          }
          flush();
        }
        parsedGlyphs[key] = res;
        return res;
      }

      var shapeCache = {};
      function glyphShapes(fontId, ch, scale, bold) {
        var key = fontId + '|' + ch + '|' + scale.toFixed(4) + '|' + bold.toFixed(3);
        if (shapeCache[key]) return shapeCache[key];
        var gd = glyphContours(fontId, ch), res = { adv: gd ? gd.adv * scale : 0, shapes: [], key: key };
        if (gd) {
          var loops = gd.loops.map(function (segs) {
            var pts = [], i, s, prev, q, n, t, len;
            for (i = 0; i < segs.length; i++) {
              s = segs[i];
              if (s.t === 'q') {
                prev = segs[i - 1];
                len = (Math.abs(s.cx - prev.x) + Math.abs(s.cy - prev.y) + Math.abs(s.x - s.cx) + Math.abs(s.y - s.cy)) * scale;
                n = clamp(Math.ceil(len / 1.1), 2, 9);
                for (q = 1; q <= n; q++) {
                  t = q / n;
                  pts.push([((1 - t) * (1 - t) * prev.x + 2 * (1 - t) * t * s.cx + t * t * s.x) * scale,
                            ((1 - t) * (1 - t) * prev.y + 2 * (1 - t) * t * s.cy + t * t * s.y) * scale]);
                }
              } else pts.push([s.x * scale, s.y * scale]);
            }
            return cleanLoop(pts);
          }).filter(function (L) { return L.length >= 3 && Math.abs(area2(L)) > 1e-4; });
          if (loops.length) {
            var big = loops.reduce(function (a, b) { return Math.abs(area2(b)) > Math.abs(area2(a)) ? b : a; });
            var sgn = area2(big) > 0 ? 1 : -1;
            var outers = [], holes = [];
            loops.forEach(function (L) {
              var a = area2(L);
              if (a * sgn > 0) outers.push(a > 0 ? L : L.slice().reverse());
              else holes.push(a < 0 ? L : L.slice().reverse());
            });
            var groups = outers.map(function (o) { return { outer: o, holes: [], area: Math.abs(area2(o)) }; });
            holes.forEach(function (h) {
              var host = null;
              groups.forEach(function (g) { if (mostlyInside(h, g.outer) && (!host || g.area < host.area)) host = g; });
              if (host) host.holes.push(h); else groups.push({ outer: h.slice().reverse(), holes: [], area: 0 });
            });
            groups.forEach(function (g) {
              // holes come out CCW from the sort above; the shape wants them CW
              var hs = g.holes.map(function (h) { return area2(h) > 0 ? h.slice().reverse() : h; });
              // pixel-style fonts let a counter touch the outline at a corner: pull those corners in a hair
              hs = hs.map(function (h) {
                var cx = 0, cy = 0;
                h.forEach(function (q) { cx += q[0]; cy += q[1]; });
                cx /= h.length; cy /= h.length;
                return h.map(function (q) {
                  for (var o = 0; o < g.outer.length; o++) {
                    if (Math.abs(g.outer[o][0] - q[0]) < 1e-3 && Math.abs(g.outer[o][1] - q[1]) < 1e-3) {
                      var dx = cx - q[0], dy = cy - q[1], dl = Math.sqrt(dx * dx + dy * dy) || 1;
                      return [q[0] + dx / dl * 0.02, q[1] + dy / dl * 0.02];
                    }
                  }
                  return q;
                });
              });
              var sh = makeShape(g.outer, hs);
              if (bold !== 0) sh = offsetShape(sh, safeOffset(sh, -bold), null);
              res.shapes.push(sh);
            });
          }
        }
        shapeCache[key] = res;
        return res;
      }

      // -----------------------------------------------------------------------
      // Plate outlines (CCW) and key ring helpers
      // -----------------------------------------------------------------------

      function layoutText(text, fontId, o) {
        var font = FONTDATA[fontId] || FONTDATA[FONT_IDS[0]];
        var t = String(text || '').replace(/\r/g, '');
        if (o.caps === 1) t = t.toUpperCase();
        if (o.caps === 2) t = t.toLowerCase();
        var lines = t.split('\n').slice(0, 4);
        while (lines.length > 1 && !lines[lines.length - 1].trim()) lines.pop();
        if (!lines.join('').trim()) lines = [o.fallback || 'Name'];
        var placed = [], widths = [], y = 0, li, ci, x, ch, gs, items, hLine, sc;
        lines.forEach(function (line, li2) {
          hLine = o.height * (li2 === 0 ? 1 : o.sub);
          sc = hLine / font.cap;
          if (li2 > 0) y -= hLine * 1.45;
          x = 0; items = [];
          var chars = Array.from(line);
          for (ci = 0; ci < chars.length; ci++) {
            ch = chars[ci];
            gs = glyphShapes(fontId, ch, sc, 0);
            if (!gs.shapes.length && ch !== ' ' && !font.g[ch]) gs = glyphShapes(fontId, '?', sc, 0);
            var it0 = { gs: gs, x: x, y: y };
            if (o.separate && items.length) { // engraved letters must not overlap: push each one clear of the last
              var prev = items[items.length - 1], prevMax = -Infinity, curMin = Infinity;
              prev.gs.shapes.forEach(function (s) { prevMax = Math.max(prevMax, s.box[2] + prev.x); });
              gs.shapes.forEach(function (s) { curMin = Math.min(curMin, s.box[0] + it0.x); });
              if (isFinite(prevMax) && isFinite(curMin) && curMin < prevMax + 0.5) it0.x += prevMax + 0.5 - curMin;
            }
            items.push(it0);
            x = it0.x + gs.adv + o.spacing;
          }
          widths.push(x - o.spacing);
          placed.push(items);
        });
        var maxW = Math.max.apply(null, widths), inst = [], x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        placed.forEach(function (items2, i) {
          var off = (maxW - widths[i]) / 2;
          items2.forEach(function (it) {
            it.x += off;
            it.gs.shapes.forEach(function (s) {
              x0 = Math.min(x0, s.box[0] + it.x); x1 = Math.max(x1, s.box[2] + it.x);
              y0 = Math.min(y0, s.box[1] + it.y); y1 = Math.max(y1, s.box[3] + it.y);
            });
            inst.push(it);
          });
        });
        if (!isFinite(x0)) { x0 = 0; x1 = 10; y0 = 0; y1 = 10; }
        var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
        inst.forEach(function (it) { it.x -= cx; it.y -= cy; });
        return { inst: inst, W: x1 - x0, H: y1 - y0 };
      }

      function textSolid(inst, y0, y1) { // raised lettering, local plan coordinates
        var out = [];
        inst.forEach(function (it) { it.gs.shapes.forEach(function (s) { extrude(out, s, it.x, it.y, y0, y1); }); });
        return out;
      }
