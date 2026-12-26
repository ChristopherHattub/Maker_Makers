      // =======================================================================
      // Wall Panel Maker (source: tools/home-v2/wall-panel.js). The elements, their print-in-place sections and the drag and drop are the
      // original ones, kept together in Wall; the Styles tab, looks, colours and extra layouts sit around them.
      // =======================================================================
      var DEG = Math.PI / 180;
//#page
      var Wall = (function () {
        // Small drawings for the element tiles
        function drawTile(type) {
          var c = document.createElement('canvas'), x = c.getContext('2d'), ink = '#3f6b52', pale = '#cbdac5', hot = '#d98056'; c.width = c.height = 128; x.lineCap = 'round'; x.lineJoin = 'round';
          function bar(a, b, w, h, f, r) { x.fillStyle = f; x.beginPath(); r = Math.min(r === undefined ? 99 : r, h / 2, w / 2); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.fill(); }
          if (type === 'text') { x.fillStyle = ink; x.font = '700 62px Fredoka, Nunito, sans-serif'; x.textAlign = 'center'; x.fillText('Aa', 64, 86); }
          else if (type === 'checkbox') { bar(16, 42, 96, 44, pale); bar(64, 38, 50, 52, ink, 12); x.strokeStyle = '#fff'; x.lineWidth = 8; x.beginPath(); x.moveTo(76, 64); x.lineTo(86, 75); x.lineTo(103, 53); x.stroke(); }
          else if (type === 'slider') { bar(10, 57, 108, 14, pale); bar(58, 40, 30, 48, ink, 9); }
          else if (type === 'progress') { bar(10, 44, 108, 30, pale, 9); bar(10, 44, 66, 30, hot, 9); for (var i = 0; i < 6; i++) bar(12 + i * 20, 84, 4, 12, ink); }
          else if (type === 'dial') { x.fillStyle = pale; x.beginPath(); x.arc(64, 64, 50, 0, TAU); x.fill(); x.fillStyle = ink; x.beginPath(); x.arc(64, 64, 34, 0, TAU); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 8; x.beginPath(); x.moveTo(64, 64); x.lineTo(83, 45); x.stroke(); }
          else if (type === 'divider') { bar(12, 59, 104, 10, ink); }
          else { x.translate(64, 66); x.fillStyle = hot; x.beginPath(); for (var j = 0; j < 10; j++) { var a = -TAU / 4 + j * TAU / 10, r = j % 2 ? 21 : 48; x[j ? 'lineTo' : 'moveTo'](r * Math.cos(a), r * Math.sin(a)); } x.fill(); }
          return c.toDataURL();
        }
        var SQ2 = Math.SQRT2;
        function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }

        // FONTDATA-BEGIN (subset of the Text Generator fonts, see tools/text-fonts/build.mjs; SIL OFL 1.1, see docs/text-generator.md)
        // FONTDATA lives in shared/fonts-wall.js (loaded above this script).
        // FONTDATA-END

        function v3(p, y) { return [p[0], y, -p[1]]; }
        function tri(out, a, b, c) { out.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); }
        function quad(out, a0, b0, b1, a1) { tri(out, a0, b0, b1); tri(out, a0, b1, a1); }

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
        // Layout: lines of glyph instances, centred on the ink box
        function roundedRect(a, b, r) {
          var pts = [], corners = [[a - r, -(b - r), -90], [a - r, b - r, 0], [-(a - r), b - r, 90], [-(a - r), -(b - r), 180]];
          var steps = r > 0.01 ? 12 : 1;
          corners.forEach(function (c) {
            for (var i = 0; i <= steps; i++) {
              var ang = (c[2] + 90 * i / steps) * DEG;
              pts.push([c[0] + r * Math.cos(ang), c[1] + r * Math.sin(ang)]);
            }
          });
          return pts;
        }
        function circle(cx, cy, r, n) {
          var pts = [];
          for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
          return pts;
        }

        // -----------------------------------------------------------------------
        // Elements
        // -----------------------------------------------------------------------
        var FONT_IDS = Object.keys(FONTDATA);
        var TYPES = [['text', 'Label'], ['checkbox', 'Checkbox'], ['slider', 'Slider'], ['progress', 'Progress bar'], ['dial', 'Dial'], ['divider', 'Divider'], ['icon', 'Icon']];
        var TYPE_NAME = {};
        TYPES.forEach(function (t) { TYPE_NAME[t[0]] = t[1]; });
        var TYPE_HELP = {
          text: 'Raised text. Type your own words, pick a font and size.',
          checkbox: 'A square tile that slides along a short track: tile at the left = not done, slide it to the right = done. Print-in-place.',
          slider: 'A chip that slides along a rail, for levels or counters. Scale marks beside it are optional. Print-in-place.',
          progress: 'A long rail with a scale (like 10 steps) and a sliding chip, for tracking progress. Print-in-place.',
          dial: 'A knob that turns on a pin, with a pointer and scale marks around it. Print-in-place.',
          divider: 'A raised bar to separate sections.',
          icon: 'A raised star, heart or dot.'
        };
        var LAYOUTS = ['To-do list', 'Habit tracker', 'Progress board', 'Dial dashboard', 'Blank panel', 'Week plan', 'Shopping list', 'Welcome sign', 'Kids\' jobs', 'Mood meter', 'Please knock'];
        var STOP = 3, SG = 0.5;          // stop block length and its gap to the chip at both ends of every rail
        var RAIL = { n: 1.0, hN: 1.4, R: 2.0, tH: 0.5 };   // rail section: neck half width, neck height, widest half width, top half width
        var PIN = { n: 2.0, hN: 1.4, R: 3.0, tH: 0.6 };    // dial pin, same idea
        var CHIP_TOP = 1.3;              // solid above the cavity roof

        var items = [], nextId = 1, selId = null, lastLayout = -1, selVer = 0, undoStack = [];
        var ui = null;                   // set by the Elements tab (refresh functions)
        var stageCtx = null;

        function newItem(type, x, y, over) {
          var it = { id: nextId++, type: type, x: x || 0, y: y || 0, angle: 0 };
          var d = { text: { text: 'Label', font: 'tall', size: 7 }, checkbox: { size: 9, len: 11 }, slider: { size: 12, len: 40, ticks: 0 },
            progress: { size: 12, len: 60, ticks: 10 }, dial: { size: 10, ticks: 8 }, divider: { len: 60, size: 1.6 }, icon: { kind: 'star', size: 12 } }[type] || {};
          Object.keys(d).forEach(function (k) { it[k] = d[k]; });
          Object.keys(over || {}).forEach(function (k) { it[k] = over[k]; });
          return it;
        }
        function itemById(id) { for (var i = 0; i < items.length; i++) if (items[i].id === id) return items[i]; return null; }

        // ---- text layout (one line, centred on its ink box) ----
        var layCache = {};
        function textLayout(it, p) {
          var key = [it.font, it.text, it.size, p.bold, p.tracking].join('|');
          if (layCache[key]) return layCache[key];
          if (Object.keys(layCache).length > 300) layCache = {};
          var font = FONTDATA[it.font] || FONTDATA.block, fid = FONTDATA[it.font] ? it.font : 'block';
          var scale = it.size / font.cap, x = 0, inst = [], x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
          Array.from(it.text || '').forEach(function (ch) {
            var gs = glyphShapes(fid, ch, scale, p.bold);
            if (!gs.shapes.length && ch !== ' ' && !font.g[ch]) gs = glyphShapes(fid, '?', scale, p.bold);
            inst.push({ gs: gs, x: x, y: 0 });
            gs.shapes.forEach(function (s) { x0 = Math.min(x0, s.box[0] + x); x1 = Math.max(x1, s.box[2] + x); y0 = Math.min(y0, s.box[1]); y1 = Math.max(y1, s.box[3]); });
            x += gs.adv + p.tracking;
          });
          if (!isFinite(x0)) { x0 = 0; x1 = 4; y0 = 0; y1 = 4; }
          var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
          inst.forEach(function (q) { q.x -= cx; q.y -= cy; });
          var res = { inst: inst, W: x1 - x0, H: y1 - y0 };
          layCache[key] = res;
          return res;
        }

        // ---- item frames: local u runs along the item, v across; both rotate by item.angle in the plan ----
        function toWorld(it, u, v) {
          var a = it.angle * DEG, c = Math.cos(a), s = Math.sin(a);
          return [it.x + u * c - v * s, it.y + u * s + v * c];
        }
        function chipDims(it) {
          var L = it.size, W = it.type === 'checkbox' ? Math.max(it.size, 8) : 8;
          return { L: L, W: W };
        }
        // Footprint (half sizes along u and v, and the v offset of its centre).
        function ext(it, p) {
          var cd;
          if (it.type === 'text') { var l = textLayout(it, p); return { hu: Math.max(l.W, 4) / 2, hv: Math.max(l.H, 4) / 2, ov: 0 }; }
          if (it.type === 'checkbox' || it.type === 'slider' || it.type === 'progress') {
            cd = chipDims(it);
            var ticks = it.type !== 'checkbox' && it.ticks > 0;
            return { hu: (it.len + cd.L) / 2 + SG + STOP, hv: (cd.W + (ticks ? 3.6 : 0)) / 2, ov: ticks ? 1.8 : 0 };
          }
          if (it.type === 'dial') { var r = it.size + (it.ticks > 0 ? 5.5 : 0.5); return { hu: r, hv: r, ov: 0 }; }
          if (it.type === 'divider') return { hu: it.len / 2, hv: Math.max(it.size, 1.6) / 2, ov: 0 };
          return { hu: it.size / 2, hv: it.size / 2, ov: 0 };
        }
        function boxCorners(it, e, grow) {
          var hu = e.hu + grow, hv = e.hv + grow, o = e.ov;
          return [toWorld(it, -hu, o - hv), toWorld(it, hu, o - hv), toWorld(it, hu, o + hv), toWorld(it, -hu, o + hv)];
        }
        function localPoint(it, px, py) {
          var a = -it.angle * DEG, c = Math.cos(a), s = Math.sin(a), dx = px - it.x, dy = py - it.y;
          return [dx * c - dy * s, dx * s + dy * c];
        }
        function hitItem(it, px, py, p, margin) {
          var e = ext(it, p), q = localPoint(it, px, py);
          return Math.abs(q[0]) <= e.hu + margin && Math.abs(q[1] - e.ov) <= e.hv + margin;
        }
        function obbOverlap(a, ea, b, eb, p) {
          var A = boxCorners(a, ea, 0), B = boxCorners(b, eb, 0), k, i, ax, ay, len, mnA, mxA, mnB, mxB, d;
          var polys = [A, B];
          for (k = 0; k < 2; k++) {
            var P = polys[k];
            for (i = 0; i < 2; i++) {
              ax = P[i + 1][0] - P[i][0]; ay = P[i + 1][1] - P[i][1]; len = Math.sqrt(ax * ax + ay * ay) || 1; ax /= len; ay /= len;
              mnA = mnB = Infinity; mxA = mxB = -Infinity;
              A.forEach(function (q) { d = q[0] * ax + q[1] * ay; mnA = Math.min(mnA, d); mxA = Math.max(mxA, d); });
              B.forEach(function (q) { d = q[0] * ax + q[1] * ay; mnB = Math.min(mnB, d); mxB = Math.max(mxB, d); });
              if (mxA <= mnB + 0.2 || mxB <= mnA + 0.2) return false;
            }
          }
          return true;
        }
        function fitItem(it, p) {
          var e = ext(it, p), box = boxCorners(it, e, 0), x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
          box.forEach(function (q) { x0 = Math.min(x0, q[0] - it.x); x1 = Math.max(x1, q[0] - it.x); y0 = Math.min(y0, q[1] - it.y); y1 = Math.max(y1, q[1] - it.y); });
          var m = p.rim + 2.5;
          var lx = p.width / 2 - m, ly = p.height / 2 - m;
          // an element wider than the panel is left where it is (the tab warns about it) instead of being piled on the others
          if (-lx - x0 <= lx - x1) it.x = clamp(it.x, -lx - x0, lx - x1);
          if (-ly - y0 <= ly - y1) it.y = clamp(it.y, -ly - y0, ly - y1);
          // keep every corner of the footprint inside a rounded panel corner: slide the element toward the centre until it is
          var r = Math.min(p.corner, p.width / 2, p.height / 2) - m, n = 0;
          if (r > 0) {
            var cxy = [p.width / 2 - m - r, p.height / 2 - m - r];
            var outside = function () {
              return boxCorners(it, e, 0).some(function (q) {
                var dx = Math.abs(q[0]) - cxy[0], dy = Math.abs(q[1]) - cxy[1];
                return dx > 0 && dy > 0 && dx * dx + dy * dy > r * r;
              });
            };
            while (n++ < 60 && outside()) { it.x *= 0.97; it.y *= 0.97; }
          }
        }

        // ---- mesh helpers in the item frame ----
        function triSafe(out, a, b, c) {
          if ((Math.abs(a[0] - b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9 && Math.abs(a[2] - b[2]) < 1e-9) ||
              (Math.abs(b[0] - c[0]) < 1e-9 && Math.abs(b[1] - c[1]) < 1e-9 && Math.abs(b[2] - c[2]) < 1e-9) ||
              (Math.abs(a[0] - c[0]) < 1e-9 && Math.abs(a[1] - c[1]) < 1e-9 && Math.abs(a[2] - c[2]) < 1e-9)) return;
          tri(out, a, b, c);
        }
        var secCache = {};
        // Prism of a (v, y) section (CCW) along u from u0 to u1; y is measured from the panel top.
        function prism(out, key, poly, u0, u1, it, top) {
          var s = secCache[key] || (secCache[key] = makeShape(poly, []));
          function P(q, u) { var w = toWorld(it, u, q[0]); return [w[0], top + q[1], -w[1]]; }
          var n = poly.length, i, T = s.tris, pp = s.pts;
          for (i = 0; i < n; i++) { var a = poly[i], b = poly[(i + 1) % n]; quad(out, P(a, u0), P(b, u0), P(b, u1), P(a, u1)); }
          for (i = 0; i < T.length; i += 3) {
            tri(out, P(pp[T[i]], u1), P(pp[T[i + 1]], u1), P(pp[T[i + 2]], u1));
            tri(out, P(pp[T[i]], u0), P(pp[T[i + 2]], u0), P(pp[T[i + 1]], u0));
          }
        }
        // Solid of revolution of a closed (r, y) profile (CCW), turning about the item centre.
        function revolve(out, prof, it, top, N) {
          var i, j, p, q, t0, t1, a, b, c, d;
          function pt(rv, th) { return [it.x + rv[0] * Math.cos(th), top + rv[1], -(it.y + rv[0] * Math.sin(th))]; }
          for (i = 0; i < prof.length; i++) {
            p = prof[i]; q = prof[(i + 1) % prof.length];
            for (j = 0; j < N; j++) {
              t0 = j / N * Math.PI * 2; t1 = (j + 1) / N * Math.PI * 2;
              a = pt(p, t0); b = pt(q, t0); c = pt(q, t1); d = pt(p, t1);
              triSafe(out, a, d, c); triSafe(out, a, c, b);
            }
          }
        }
        function planRect(it, u0, u1, v0, v1) { return [toWorld(it, u0, v0), toWorld(it, u1, v0), toWorld(it, u1, v1), toWorld(it, u0, v1)]; }
        function flat(out, poly, y0, y1) { extrude(out, makeShape(poly, []), 0, 0, y0, y1); }
        function strokeRect(it, ax, ay, bx, by, w) {
          var dx = bx - ax, dy = by - ay, l = Math.sqrt(dx * dx + dy * dy), ux = dx / l, uy = dy / l, nx = -uy * w / 2, ny = ux * w / 2, e = w / 2;
          var a0 = [ax - ux * e, ay - uy * e], b0 = [bx + ux * e, by + uy * e];
          return [toWorld(it, a0[0] - nx, a0[1] - ny), toWorld(it, b0[0] - nx, b0[1] - ny), toWorld(it, b0[0] + nx, b0[1] + ny), toWorld(it, a0[0] + nx, a0[1] + ny)];
        }

        // ---- sections: rail, chip, stop (all relative to the panel top) ----
        // The rail is a neck that flares out and closes to a flat top (a mushroom on a stem). Its undercut faces rise at SLOPE (about 50 degrees
        // from flat), so no face is steeper than 40 degrees from vertical. The chip's cavity is the same shape pushed out by the clearance.
        var SLOPE = 1.2;
        function mushroom(S) {
          var yR = S.hN + SLOPE * (S.R - S.n), yT = yR + SLOPE * (S.R - S.tH);
          return [[-S.n, -0.4], [S.n, -0.4], [S.n, S.hN], [S.R, yR], [S.tH, yT], [-S.tH, yT], [-S.R, yR], [-S.n, S.hN]];
        }
        function railSection() { return mushroom(RAIL); }
        function pinProfile() { var m = mushroom(PIN); return [[0, m[0][1]], m[1], m[2], m[3], m[4], [0, m[4][1]]]; }
        // Outline of the cavity: the mushroom pushed outward by c (miter), opened at the bottom. Returns the points from the left neck wall over the top to the right neck wall.
        function cavity(S, c, gap) {
          var o = offsetLoop(mushroom(S), -c);
          return { pts: [[o[7][0], gap], o[7], o[6], o[5], o[4], o[3], o[2], [o[2][0], gap]], roof: o[4][1] };
        }
        function chipTopY(c) { return cavity(RAIL, c, 0).roof + CHIP_TOP; }
        function chipSection(W, c, gap) {
          var cv = cavity(RAIL, c, gap), hTop = cv.roof + CHIP_TOP, ch = 1;
          return [[-W / 2, gap]].concat(cv.pts, [[W / 2, gap], [W / 2, hTop - ch], [W / 2 - ch, hTop], [-W / 2 + ch, hTop], [-W / 2, hTop - ch]]);
        }
        function stopSection(W, h) { return [[-W / 2, -0.4], [W / 2, -0.4], [W / 2, h - 1], [W / 2 - 1, h], [-W / 2 + 1, h], [-W / 2, h - 1]]; }
        function knobProfile(Rk, c, gap) {
          var cv = cavity(PIN, c, gap), hTop = cv.roof + 1.5, ch = 1.2, q = cv.pts;
          return { prof: [[q[7][0], gap], [Rk, gap], [Rk, hTop - ch], [Rk - ch, hTop], [0, hTop], [0, cv.roof], q[4], q[5], q[6]], hTop: hTop };
        }

        // ---- flat shapes: icons, rotated glyphs ----
        function iconLoop(kind, size) {
          var pts = [], i, a, r;
          if (kind === 'heart') {
            for (i = 0; i < 72; i++) {
              a = i / 72 * Math.PI * 2;
              pts.push([16 * Math.pow(Math.sin(a), 3), 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a) + 1.2]);
            }
            pts.reverse();
            return pts.map(function (q) { return [q[0] * size / 34, q[1] * size / 34]; });
          }
          if (kind === 'dot') { for (i = 0; i < 40; i++) { a = i / 40 * Math.PI * 2; pts.push([Math.cos(a) * size / 2, Math.sin(a) * size / 2]); } return pts; }
          var drawn = { moon: 1, sun: 2, bolt: 14, diamond: 16, leaf: 'leaf', flower: 'flower' }[kind];
          if (drawn) { // one closed outline each
            var f = drawn === 'leaf' ? at2(function (x, y) { return Math.max(Math.hypot(x - 0.62, y) - 1.12, Math.hypot(x + 0.62, y) - 1.12); }, 0, 0, 30) : drawn === 'flower' ? or2(fan2(6, at2(disc2(0.36), 0, 0.6)), disc2(0.5)) : drawn === 2 ? or2(disc2(0.56), fan2(10, poly2([[-0.17, 0.4], [0.17, 0.4], [0, 1]]))) : sign(drawn, 1);
            return cutout(f, [-1.1, -1.1], [1.1, 1.1], 0.03, { tol: 0.004, min: 0.05 })[0].outer.map(function (q) { return [q[0] * size / 2, q[1] * size / 2]; });
          }
          for (i = 0; i < 10; i++) {   // star
            a = Math.PI / 2 + i * Math.PI / 5; r = (i % 2 ? 0.42 : 1) * size / 2;
            pts.push([Math.cos(a) * r, Math.sin(a) * r - size * 0.04]);
          }
          return pts;
        }
        function rotShape(s, ang) {
          var k = String(ang);
          s._rot = s._rot || {};
          if (s._rot[k]) return s._rot[k];
          var c = Math.cos(ang * DEG), sn = Math.sin(ang * DEG);
          var rot = function (L) { return L.map(function (q) { return [q[0] * c - q[1] * sn, q[0] * sn + q[1] * c]; }); };
          return (s._rot[k] = makeShape(rot(s.outer), s.holes.map(rot)));
        }

        // -----------------------------------------------------------------------
        // Plate
        // -----------------------------------------------------------------------
        var plateCache = {};
        function keyholeLoop(cx, cy, R, w, len) {
          var h = Math.sqrt(R * R - w * w), a0 = -Math.PI / 2 + Math.asin(w / R), a1 = 1.5 * Math.PI - Math.asin(w / R), pts = [[-w, cy - h - len], [w, cy - h - len], [w, cy - h]], i, n = 36;
          for (i = 0; i <= n; i++) { var a = a0 + (a1 - a0) * i / n; pts.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]); }
          pts.push([-w, cy - h]);
          return pts;
        }
        function plateFor(p) {
          var key = [p.width, p.height, p.corner, p.hang, p.holeD, p.rim].join('|');
          if (plateCache[key]) return plateCache[key];
          plateCache = {};
          var a = p.width / 2, b = p.height / 2, outline = roundedRect(a, b, Math.min(p.corner, a, b)), holes = [], hr = p.holeD / 2;
          if (area2(outline) < 0) outline.reverse();
          if (p.hang === 1) {
            var d = hr + p.rim + 4, r0 = Math.min(p.corner, a, b), hx, hy;
            if (r0 <= d) { hx = a - d; hy = b - d; } else { var k = (r0 - d) * Math.SQRT1_2; hx = a - r0 + k; hy = b - r0 + k; }
            holes.push(circle(-hx, hy, hr, 32).reverse(), circle(hx, hy, hr, 32).reverse());
          } else if (p.hang === 2) {
            var R = p.holeD * 0.9, cy = b - (p.rim + 4 + R);
            holes.push(keyholeLoop(0, cy, R, p.holeD * 0.3, 8).reverse());
          }
          var res = { outline: outline, holes: holes, shape: makeShape(outline, holes), rim: p.rim >= 0.4 ? ringFor(outline, false, p.rim) : null };
          plateCache[key] = res;
          return res;
        }

        // -----------------------------------------------------------------------
        // Build
        // -----------------------------------------------------------------------
        function pushMesh(list, name, arr) { if (arr.length) list.push({ name: name, positions: new Float32Array(arr) }); }

        function addText(B, it, p, top) {
          var lay = textLayout(it, p), ca = Math.cos(it.angle * DEG), sa = Math.sin(it.angle * DEG);
          lay.inst.forEach(function (q) {
            var ox = it.x + q.x * ca - q.y * sa, oy = it.y + q.x * sa + q.y * ca;
            q.gs.shapes.forEach(function (s) { extrude(B.text, it.angle ? rotShape(s, it.angle) : s, ox, oy, top - 0.2, top + p.raise); });
          });
        }

        function addLinear(B, it, p, top) {
          var cd = chipDims(it), c = p.clearance, gap = p.gap, hl = (it.len + cd.L) / 2 + SG + STOP, inner = hl - STOP;
          var cTop = chipTopY(c);
          prism(B.rails, 'rail', railSection(), -(hl - 0.8), hl - 0.8, it, top);
          prism(B.rails, 'stop|' + cd.W + '|' + cTop, stopSection(cd.W, cTop), inner, hl, it, top);
          prism(B.rails, 'stop|' + cd.W + '|' + cTop, stopSection(cd.W, cTop), -hl, -inner, it, top);
          var u0 = -it.len / 2;   // chip centre at the start end
          prism(B.chips, 'chip|' + cd.W + '|' + c + '|' + gap, chipSection(cd.W, c, gap), u0 - cd.L / 2, u0 + cd.L / 2, it, top);
          var y0 = top + cTop - 0.3, y1 = top + cTop + 0.8, i;
          if (it.type === 'checkbox') {
            var s = cd.L;
            flat(B.marks, strokeRect(it, u0 - 0.27 * s, 0.0, u0 - 0.09 * s, -0.2 * s, 1.5), y0, y1);
            flat(B.marks, strokeRect(it, u0 - 0.09 * s, -0.2 * s, u0 + 0.27 * s, 0.24 * s, 1.5), y0, y1);
          } else {
            var cnt = clamp(Math.floor((cd.L - 3) / 2.4), 1, 6), span = (cnt - 1) * 2.4;
            for (i = 0; i < cnt; i++) flat(B.marks, planRect(it, u0 - span / 2 + i * 2.4 - 0.45, u0 - span / 2 + i * 2.4 + 0.45, -(cd.W / 2 - 1.3), cd.W / 2 - 1.3), y0, y1);
            if (it.ticks > 1) {
              var n = Math.round(it.ticks);
              for (i = 0; i < n; i++) {
                var uc = -it.len / 2 + it.len * i / (n - 1);
                flat(B.marks, planRect(it, uc - 0.5, uc + 0.5, cd.W / 2 + 1, cd.W / 2 + 3.6), top - 0.2, top + 0.8);
              }
            }
          }
        }

        function addDial(B, it, p, top) {
          var c = p.clearance, gap = p.gap, kp = knobProfile(it.size, c, gap), i;
          revolve(B.pins, pinProfile(), it, top, 32);
          revolve(B.knobs, kp.prof, it, top, 48);
          var sub = { x: it.x, y: it.y, angle: it.angle + 225 };
          flat(B.marks, planRect(sub, it.size * 0.3, it.size - 2.2, -0.85, 0.85), top + kp.hTop - 0.3, top + kp.hTop + 0.9);
          if (it.ticks > 1) {
            var n = Math.round(it.ticks);
            for (i = 0; i < n; i++) {
              var q = { x: it.x, y: it.y, angle: it.angle + 225 - 270 * i / (n - 1) };
              flat(B.marks, planRect(q, it.size + 1.5, it.size + 4.5, -0.5, 0.5), top - 0.2, top + 0.8);
            }
          }
        }

        function addFlat(B, it, p, top) {
          var loop;
          if (it.type === 'divider') {
            var w = Math.max(it.size, 1.6);
            flat(B.deco, planRect(it, -it.len / 2, it.len / 2, -w / 2, w / 2), top - 0.2, top + 1.0);
          } else {
            loop = iconLoop(it.kind, it.size).map(function (q) { var w2 = toWorld(it, q[0], q[1]); return w2; });
            flat(B.deco, loop, top - 0.2, top + 1.2);
          }
        }

        function picture(p) { // the panel for a style card: leaves the visitor's own elements alone
          var id = nextId, l = makeLayout(p.layout, p);
          nextId = id;
          return solids(p, l);
        }
        function build(p) {
          ensureLayout(p);
          var meshes = solids(p, items);
          if (ui) ui.info(p);
          return meshes;
        }
        function solids(p, items) {
          var top = p.thick, B = { plate: [], rim: [], text: [], deco: [], rails: [], chips: [], pins: [], knobs: [], marks: [] };
          var pl = plateFor(p);
          extrude(B.plate, pl.shape, 0, 0, 0, top);
          if (pl.rim) extrude(B.rim, pl.rim, 0, 0, top - 0.2, top + p.rimH);
          items.forEach(function (it) {
            fitItem(it, p);
            if (it.type === 'text') addText(B, it, p, top);
            else if (it.type === 'checkbox' || it.type === 'slider' || it.type === 'progress') addLinear(B, it, p, top);
            else if (it.type === 'dial') addDial(B, it, p, top);
            else addFlat(B, it, p, top);
          });
          var meshes = [];
          ['plate', 'rim', 'text', 'deco', 'rails', 'chips', 'pins', 'knobs', 'marks'].forEach(function (k) { pushMesh(meshes, k, B[k]); });
          return meshes;
        }

        // -----------------------------------------------------------------------
        // Layouts
        // -----------------------------------------------------------------------
        function leftText(txt, left, y, size, font, p) {
          var it = newItem('text', 0, y, { text: txt, size: size, font: font });
          it.x = left + textLayout(it, p).W / 2;
          return it;
        }
        function makeLayout(idx, p) {
          var W = p.width, H = p.height, top = H / 2 - (p.hang === 2 ? 36 : 28), out = [], i, left = -W / 2 + 14, bottom = -H / 2 + 16;
          var head = function (txt, size) { // as large as asked, or as fits between the borders
            var it = newItem('text', 0, top, { text: txt, size: size || 16, font: 'block' }), w = textLayout(it, p).W; if (w > W - 26) it.size *= (W - 26) / w; out.push(it);
          };
          if (idx === 0) {
            head('TO DO');
            out.push(newItem('divider', 0, top - 15, { len: Math.min(100, W - 40) }));
            var tasks = ['Task one', 'Task two', 'Task three', 'Task four'];
            var y1 = top - 33, s1 = Math.min(22, (y1 - bottom) / 3.9);
            for (i = 0; i < 4; i++) {
              var y = y1 - i * s1;
              out.push(newItem('checkbox', left + 14, y));
              out.push(leftText(tasks[i], left + 36, y, 7, 'tall', p));
            }
            out.push(newItem('progress', 0, y1 - 3.9 * s1, { len: Math.min(70, W - 70), ticks: 5 }));
          } else if (idx === 1) {
            head('HABITS');
            var habits = ['Read', 'Move', 'Water'], s2 = Math.min(34, (top - 24 - bottom) / 2.4);
            for (i = 0; i < 3; i++) {
              var y2 = top - 24 - i * s2;
              out.push(leftText(habits[i], left, y2 + 8, 7, 'tall', p));
              out.push(newItem('progress', 0, y2 - 6, { len: Math.min(70, W - 70), ticks: 7 }));
            }
          } else if (idx === 2) {
            head('GOALS');
            out.push(newItem('divider', 0, top - 15, { len: Math.min(100, W - 40) }));
            var goals = ['Write', 'Build', 'Launch'], s3 = Math.min(32, (top - 30 - bottom) / 2.4);
            for (i = 0; i < 3; i++) {
              var y3 = top - 30 - i * s3;
              out.push(leftText(goals[i], left, y3 + 7, 7, 'tall', p));
              out.push(newItem('slider', 0, y3 - 6, { len: Math.min(76, W - 56), ticks: 10, size: 12 }));
            }
          } else if (idx === 3) {
            head('DASHBOARD', 14);
            var names = ['MOOD', 'ENERGY', 'FOCUS', 'SLEEP'], dx = Math.min(32, W / 4 - 4), s4 = Math.min(58, top - 36 - (-H / 2 + 36));
            for (i = 0; i < 4; i++) {
              var cx = (i % 2 ? 1 : -1) * dx, cy = top - 36 - Math.floor(i / 2) * s4;
              out.push(newItem('dial', cx, cy, { size: 11, ticks: 6 }));
              out.push(newItem('text', cx, cy - 25, { text: names[i], size: 6, font: 'tall' }));
            }
          } else if (idx === 5) {
            head('MY WEEK', 13);
            var days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], s5 = Math.min(18, (top - 22 - bottom) / 6);
            for (i = 0; i < 7; i++) { out.push(newItem('checkbox', left + 12, top - 22 - i * s5)); out.push(leftText(days[i], left + 32, top - 22 - i * s5, 6.5, 'tall', p)); }
            out.push(newItem('icon', W / 2 - 26, top - 26, { kind: 'sun', size: 20 })); out.push(newItem('icon', W / 2 - 26, bottom + 6, { kind: 'star', size: 16 }));
          } else if (idx === 6) {
            head('SHOP', 16);
            out.push(newItem('divider', 0, top - 14, { len: Math.min(90, W - 40) }));
            var food = ['Milk', 'Bread', 'Eggs', 'Fruit', 'Coffee'], s6 = Math.min(22, (top - 30 - bottom) / 4);
            for (i = 0; i < 5; i++) { out.push(newItem('checkbox', left + 12, top - 30 - i * s6)); out.push(leftText(food[i], left + 32, top - 30 - i * s6, 7, 'comic', p)); }
          } else if (idx === 7) {
            var wide = Math.min(1, W / 170);
            out.push(newItem('text', 0, H * 0.2, { text: 'WELCOME', size: 17 * wide, font: 'block' })); out.push(newItem('divider', 0, H * 0.2 - 16, { len: Math.min(110, W - 40) })); out.push(newItem('text', 0, -H * 0.12, { text: 'to our home', size: 9 * wide, font: 'swash' }));
            [-1, 0, 1].forEach(function (q) { out.push(newItem('icon', q * 26, -H * 0.12 - 20, { kind: q ? 'leaf' : 'heart', size: q ? 13 : 12 })); });
          } else if (idx === 8) {
            head('MY JOBS', 14);
            var jobs = ['Make bed', 'Brush teeth', 'Tidy toys', 'Feed the cat'], s8 = Math.min(24, (top - 26 - (bottom + 18)) / 3);
            for (i = 0; i < 4; i++) { out.push(newItem('checkbox', left + 12, top - 26 - i * s8)); out.push(leftText(jobs[i], left + 32, top - 26 - i * s8, 6.5, 'bubble', p)); }
            [-2, -1, 0, 1, 2].forEach(function (q) { out.push(newItem('icon', q * 20, bottom, { kind: 'star', size: 13 })); });
          } else if (idx === 9) {
            head('TODAY I AM', 11);
            out.push(newItem('dial', 0, -4, { size: Math.min(18, W / 8), ticks: 5 }));
            [['Calm', -1, -1], ['Happy', -1, 1], ['Silly', 1, 1], ['Tired', 1, -1]].forEach(function (q) { out.push(newItem('text', q[1] * (W / 2 - 25), -4 + q[2] * 26, { text: q[0], size: 6.5, font: 'comic' })); });
          } else if (idx === 10) {
            out.push(newItem('text', 0, H * 0.18, { text: 'BUSY', size: 15, font: 'block' })); out.push(newItem('slider', 0, -2, { len: Math.min(60, W - 60), size: 14, ticks: 0 })); out.push(newItem('text', 0, -H * 0.2 - 2, { text: 'Please knock', size: 6.5, font: 'tall' })); out.push(newItem('icon', 0, -H * 0.36, { kind: 'moon', size: 13 }));
          } else {
            head('HELLO', 20);
            out.push(newItem('divider', 0, top - 18, { len: Math.min(80, W - 40) }));
            out.push(newItem('icon', 0, top - 40, { kind: 'heart', size: 14 }));
          }
          return out;
        }
        function ensureLayout(p) {
          if (p.layout !== lastLayout) {
            items = makeLayout(p.layout, p);
            lastLayout = p.layout;
            selId = null; undoStack = []; selVer++;
            if (ui) ui.refresh();
          }
        }

        // -----------------------------------------------------------------------
        // Selection ring (hover preview mesh) and the Elements tab
        // -----------------------------------------------------------------------
        function ringFor2(it, p) {
          var e = ext(it, p), o = boxCorners(it, e, 1.4), inn = boxCorners(it, e, 0.6), top = p.thick;
          var out = [];
          extrude(out, makeShape(o, [inn.slice().reverse()]), 0, 0, top + 0.05, top + 0.5);
          return { positions: new Float32Array(out) };
        }

        function snapshot() { return JSON.parse(JSON.stringify({ items: items, nextId: nextId })); }
        function pushUndo() { undoStack.push(snapshot()); if (undoStack.length > 40) undoStack.shift(); if (ui) ui.undoState(); }

        function addItem(type, x, y, api) {
          pushUndo();
          var it = newItem(type, x, y);
          items.push(it);
          selId = it.id; selVer++;
          api.rebuild();
          if (ui) ui.refresh();
          return it;
        }

        function mountTab(container, api) {
          var h = function (tag, attrs, text) {
            var node = document.createElement(tag);
            Object.keys(attrs || {}).forEach(function (k) {
              if (k.indexOf('on') === 0) node.addEventListener(k.slice(2), attrs[k]);
              else node.setAttribute(k, attrs[k]);
            });
            if (text) node.textContent = text;
            return node;
          };
          var P = function () { return api.params; };
          container.appendChild(h('h3', { class: 'mm-group-title' }, 'Add an element (drag onto the panel, or tap)'));
          var tiles = h('div', { class: 'mm-dress-row' });
          TYPES.forEach(function (t) {
            var btn = h('button', { class: 'mm-dress-card', type: 'button', title: TYPE_HELP[t[0]] }), pic = h('i', { class: 'mm-dress-pic' });
            pic.style.backgroundImage = 'url("' + drawTile(t[0]) + '")'; pic.style.backgroundSize = 'contain'; btn.appendChild(pic); btn.appendChild(h('span', {}, t[1]));
            btn.style.touchAction = 'pan-x'; // sideways scrolls the row, up or down picks the tile up
            btn.addEventListener('pointerdown', function (e) { startPaletteDrag(t[0], t[1], e, api); });
            btn.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); addItem(t[0], 0, 0, api); } });
            tiles.appendChild(btn);
          });
          container.appendChild(tiles);
          container.appendChild(h('button', { class: 'mm-btn mm-btn--block', type: 'button', onclick: topView }, 'Look from above'));
          container.appendChild(h('p', { class: 'mm-note' }, 'Drag a tile from here onto the panel to drop it where you want it. Then drag any element on the panel to move it. Sliders, checkboxes and dials print in place and keep moving.'));

          container.appendChild(h('h3', { class: 'mm-group-title' }, 'Selected element'));
          var selBox = h('div', {});
          container.appendChild(selBox);

          var info = h('p', { class: 'mm-note' }, '');
          container.appendChild(info);

          container.appendChild(h('h3', { class: 'mm-group-title' }, 'All elements'));
          var list = h('div', { class: 'mm-chips' });
          container.appendChild(list);

          var undoBtn = h('button', { class: 'mm-btn', type: 'button', onclick: function () {
            var s = undoStack.pop();
            if (!s) return;
            items = s.items; nextId = s.nextId;
            if (!itemById(selId)) selId = null;
            selVer++; api.rebuild(); ui.refresh();
          } }, 'Undo');
          var resetBtn = h('button', { class: 'mm-btn', type: 'button', onclick: function () {
            pushUndo(); items = makeLayout(P().layout, P()); selId = null; selVer++; api.rebuild(); ui.refresh();
          } }, 'Reset to layout');
          var clearBtn = h('button', { class: 'mm-btn', type: 'button', onclick: function () {
            if (!items.length) return;
            pushUndo(); items = []; selId = null; selVer++; api.rebuild(); ui.refresh();
          } }, 'Remove all');
          var row = h('div', { class: 'mm-export-row' });
          row.appendChild(undoBtn); row.appendChild(resetBtn); row.appendChild(clearBtn);
          container.appendChild(row);
          container.appendChild(h('p', { class: 'mm-note' }, 'Panel size, thickness, border and print fit are in the Parametric tab. The Layout pictures in the Styles tab load a starting set of elements.'));

          function sliderRow(label, get, set, min, max, step, unit) {
            var wrap = h('div', { class: 'mm-slider' }), head = h('div', { class: 'mm-slider-head' }), out = h('span', { class: 'mm-slider-value' });
            var input = h('input', { type: 'range', min: String(min), max: String(max), step: String(step) });
            var show = function (v) { out.textContent = (Math.round(v * 100) / 100) + (unit || ''); };
            input.value = get(); show(+input.value);
            var started = false;
            input.addEventListener('pointerdown', function () { started = false; });
            input.addEventListener('input', function () {
              if (!started) { pushUndo(); started = true; }
              var v = +input.value; show(v); set(v); selVer++; api.rebuild();
            });
            input.addEventListener('change', function () { started = false; ui.refresh(true); });
            head.appendChild(h('label', {}, label)); head.appendChild(out);
            wrap.appendChild(head); wrap.appendChild(input);
            return wrap;
          }
          function selectRow(label, options, get, set) {
            var wrap = h('div', { class: 'mm-slider' }), head = h('div', { class: 'mm-slider-head' });
            var sel = h('select', {});
            options.forEach(function (o) { sel.appendChild(h('option', { value: o[0] }, o[1])); });
            sel.value = get();
            sel.addEventListener('change', function () { pushUndo(); set(sel.value); selVer++; api.rebuild(); ui.refresh(true); });
            head.appendChild(h('label', {}, label));
            wrap.appendChild(head); wrap.appendChild(sel);
            return wrap;
          }
          function buildSel() {
            selBox.textContent = '';
            var it = itemById(selId);
            if (!it) { selBox.appendChild(h('p', { class: 'mm-note' }, 'Tap an element on the panel (or in the list below) to edit it. Drag it to move it.')); return; }
            var p = P(), key = function (k) { return function () { return it[k]; }; }, setter = function (k) { return function (v) { it[k] = v; }; };
            selBox.appendChild(h('p', { class: 'mm-note' }, TYPE_NAME[it.type] + ': ' + TYPE_HELP[it.type]));
            if (it.type === 'text') {
              var ti = h('input', { type: 'text', maxlength: '40', spellcheck: 'false', autocomplete: 'off', 'aria-label': 'Text' });
              ti.value = it.text;
              var tstart = false;
              ti.addEventListener('input', function () { if (!tstart) { pushUndo(); tstart = true; } it.text = ti.value; selVer++; api.rebuild(); });
              ti.addEventListener('change', function () { tstart = false; });
              var tw = h('div', { class: 'mm-slider' }), th = h('div', { class: 'mm-slider-head' });
              th.appendChild(h('label', {}, 'Text')); tw.appendChild(th); tw.appendChild(ti);
              selBox.appendChild(tw);
              selBox.appendChild(selectRow('Font', FONT_IDS.map(function (k) { return [k, FONTDATA[k].label]; }), key('font'), setter('font')));
              selBox.appendChild(sliderRow('Letter height', key('size'), setter('size'), 4, 40, 1, ' mm'));
            } else if (it.type === 'checkbox') {
              selBox.appendChild(sliderRow('Tile size', key('size'), setter('size'), 8, 14, 0.5, ' mm'));
              selBox.appendChild(sliderRow('Slide distance', key('len'), setter('len'), 8, 40, 1, ' mm'));
            } else if (it.type === 'slider' || it.type === 'progress') {
              selBox.appendChild(sliderRow('Chip length', key('size'), setter('size'), 9, 24, 1, ' mm'));
              selBox.appendChild(sliderRow('Slide distance', key('len'), setter('len'), 20, 140, 5, ' mm'));
              selBox.appendChild(sliderRow('Scale marks (0 = none)', key('ticks'), setter('ticks'), 0, 20, 1, ''));
            } else if (it.type === 'dial') {
              selBox.appendChild(sliderRow('Knob radius', key('size'), setter('size'), 7, 18, 1, ' mm'));
              selBox.appendChild(sliderRow('Scale marks (0 = none)', key('ticks'), setter('ticks'), 0, 16, 1, ''));
            } else if (it.type === 'divider') {
              selBox.appendChild(sliderRow('Length', key('len'), setter('len'), 10, 180, 5, ' mm'));
              selBox.appendChild(sliderRow('Thickness', key('size'), setter('size'), 1.2, 6, 0.2, ' mm'));
            } else if (it.type === 'icon') {
              selBox.appendChild(selectRow('Shape', [['star', 'Star'], ['heart', 'Heart'], ['dot', 'Dot'], ['moon', 'Moon'], ['sun', 'Sun'], ['leaf', 'Leaf'], ['flower', 'Flower'], ['bolt', 'Bolt'], ['diamond', 'Diamond']], key('kind'), setter('kind')));
              selBox.appendChild(sliderRow('Size', key('size'), setter('size'), 6, 40, 1, ' mm'));
            }
            selBox.appendChild(sliderRow('Rotate', key('angle'), setter('angle'), 0, 345, 15, '°'));
            selBox.appendChild(sliderRow('Move left / right', key('x'), setter('x'), -Math.round(p.width / 2), Math.round(p.width / 2), 1, ' mm'));
            selBox.appendChild(sliderRow('Move up / down', key('y'), setter('y'), -Math.round(p.height / 2), Math.round(p.height / 2), 1, ' mm'));
            var b = h('div', { class: 'mm-export-row' });
            b.appendChild(h('button', { class: 'mm-btn', type: 'button', onclick: function () {
              pushUndo();
              var c2 = JSON.parse(JSON.stringify(it)); c2.id = nextId++; c2.x += 8; c2.y -= 8;
              items.push(c2); selId = c2.id; selVer++; api.rebuild(); ui.refresh();
            } }, 'Duplicate'));
            b.appendChild(h('button', { class: 'mm-btn', type: 'button', onclick: function () { deleteSel(api); } }, 'Delete'));
            selBox.appendChild(b);
          }
          function buildList() {
            list.textContent = '';
            var counts = {};
            items.forEach(function (it) {
              counts[it.type] = (counts[it.type] || 0) + 1;
              var name = TYPE_NAME[it.type] + (it.type === 'text' ? ': ' + (it.text || '').slice(0, 12) : ' ' + counts[it.type]);
              list.appendChild(h('button', { class: 'mm-chip', type: 'button', 'aria-pressed': String(it.id === selId), onclick: function () { selId = it.id; selVer++; ui.refresh(); } }, name));
            });
            if (!items.length) list.appendChild(h('p', { class: 'mm-note' }, 'No elements yet. Add one above.'));
          }
          ui = {
            refresh: function (keepSel) {
              if (!keepSel) buildSel();
              buildList();
              ui.undoState();
            },
            undoState: function () { undoBtn.disabled = !undoStack.length; clearBtn.disabled = !items.length; },
            info: function (p) {
              var msgs = [], i, j, es = items.map(function (it) { return ext(it, p); }), thin = Infinity, moving = 0;
              for (i = 0; i < items.length; i++) for (j = i + 1; j < items.length; j++) {
                if (obbOverlap(items[i], es[i], items[j], es[j], p)) msgs.push(TYPE_NAME[items[i].type] + ' and ' + TYPE_NAME[items[j].type]);
              }
              items.forEach(function (it) {
                if (it.type === 'text') textLayout(it, p).inst.forEach(function (q) { q.gs.shapes.forEach(function (s) { thin = Math.min(thin, strokeEstimate(s)); }); });
                if (it.type === 'checkbox' || it.type === 'slider' || it.type === 'progress' || it.type === 'dial') moving++;
              });
              var off = 0;
              items.forEach(function (it, ix) {
                var e2 = es[ix], c2 = boxCorners(it, e2, 0);
                if (c2.some(function (q) { return Math.abs(q[0]) > p.width / 2 - p.rim || Math.abs(q[1]) > p.height / 2 - p.rim; })) off++;
              });
              var t = items.length + ' elements, ' + moving + ' that move.';
              if (off) t += ' ' + off + (off === 1 ? ' element reaches' : ' elements reach') + ' past the panel edge: make the panel bigger or move or shrink them.';
              if (isFinite(thin) && thin < 0.9) t += ' Thinnest text stroke is about ' + thin.toFixed(1) + ' mm, too fine for a 0.4 mm nozzle: make that text bigger or raise Boldness.';
              if (msgs.length) t += ' Overlapping: ' + msgs.slice(0, 3).join('; ') + '. Move them apart so they print as separate pieces.';
              info.textContent = t;
              info.classList.toggle('mm-slider-alert', !!(msgs.length || off || thin < 0.9)); // a warning box
            }
          };
          ui.refresh();
        }

        function deleteSel(api) {
          var it = itemById(selId);
          if (!it) return;
          pushUndo();
          items = items.filter(function (q) { return q.id !== selId; });
          selId = null; selVer++; api.rebuild(); if (ui) ui.refresh();
        }

        // ---- dragging from the palette onto the panel ----
        var apiRef = null, tabBody = null;
        function tabActive() { return !!(tabBody && tabBody.parentNode && !tabBody.parentNode.hidden); }
        function planePoint(clientX, clientY, y) {
          if (!stageCtx) return null;
          var T = stageCtx.THREE, rect = stageCtx.renderer.domElement.getBoundingClientRect();
          if (clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom) return null;
          var ndc = new T.Vector2(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
          var rc = new T.Raycaster();
          rc.setFromCamera(ndc, stageCtx.camera);
          var pt = rc.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), -y), new T.Vector3());
          return pt ? [pt.x, -pt.z] : null;
        }
        function snapTo(v, p) { return p.snap > 0 ? Math.round(v / p.snap) * p.snap : v; }
        function startPaletteDrag(type, label, e, api) {
          if (e.button !== 0) return;
          e.preventDefault();
          var sx = e.clientX, sy = e.clientY, moved = false, ghost = null, p = api.params;
          var tmp = newItem(type, 0, 0);
          function move(ev) {
            if (!moved && Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) > 8) {
              moved = true;
              ghost = document.createElement('div');
              ghost.textContent = label;
              ghost.setAttribute('style', 'position:fixed;z-index:9999;pointer-events:none;padding:8px 16px;border:2px solid #3f6b52;border-radius:99px;background:#fdfaf1;color:#33483b;font:700 14px Nunito,sans-serif;transform:translate(-50%,-50%)');
              document.body.appendChild(ghost);
            }
            if (!moved) return;
            ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px';
            var pt = planePoint(ev.clientX, ev.clientY, p.thick);
            if (pt) { tmp.x = snapTo(pt[0], p); tmp.y = snapTo(pt[1], p); fitItem(tmp, p); api.setPreview(ringFor2(tmp, p)); }
            else api.setPreview(null);
          }
          function up(ev) {
            window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
            if (ghost && ghost.parentNode) ghost.parentNode.removeChild(ghost);
            api.setPreview(null);
            selVer++;
            if (!moved) { addItem(type, 0, 0, api); return; }
            var pt = planePoint(ev.clientX, ev.clientY, p.thick);
            if (pt && ev.type === 'pointerup') addItem(type, snapTo(pt[0], p), snapTo(pt[1], p), api);
          }
          window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
        }

        // ---- dragging elements on the panel ----
        var drag = null, shown = { active: false, ver: -1 };
        function attachStage(ctx) {
          stageCtx = ctx;
          var parent = ctx.renderer.domElement.parentNode;
          parent.addEventListener('pointerdown', function (e) {
            if (!tabActive() || e.button !== 0 || e.target !== ctx.renderer.domElement || !apiRef) return;
            var p = apiRef.params, pt = planePoint(e.clientX, e.clientY, p.thick);
            if (!pt) return;
            var hit = null, i;
            var cur = itemById(selId);
            if (cur && hitItem(cur, pt[0], pt[1], p, 1)) hit = cur;
            for (i = items.length - 1; i >= 0 && !hit; i--) if (hitItem(items[i], pt[0], pt[1], p, 1)) hit = items[i];
            if (!hit) { if (selId !== null) { selId = null; selVer++; if (ui) ui.refresh(); } return; }
            if (hit.id !== selId) { selId = hit.id; selVer++; if (ui) ui.refresh(); }
            ctx.controls.enabled = false;
            e.stopPropagation();
            drag = { id: hit.id, ox: hit.x - pt[0], oy: hit.y - pt[1], moved: false };
          }, true);
          window.addEventListener('pointermove', function (e) {
            if (!drag || !apiRef) return;
            var p = apiRef.params, it = itemById(drag.id), pt = planePoint(e.clientX, e.clientY, p.thick);
            if (!it || !pt) return;
            var nx = snapTo(pt[0] + drag.ox, p), ny = snapTo(pt[1] + drag.oy, p);
            if (nx === it.x && ny === it.y) return;
            if (!drag.moved) { pushUndo(); drag.moved = true; }
            it.x = nx; it.y = ny; selVer++;
            apiRef.rebuild();
          });
          var end = function () {
            if (!drag) return;
            drag = null; ctx.controls.enabled = true;
            if (ui) ui.refresh();
          };
          window.addEventListener('pointerup', end);
          window.addEventListener('pointercancel', end);
          window.addEventListener('keydown', function (e) {
            if (!tabActive() || !selId || (e.key !== 'Delete' && e.key !== 'Backspace')) return;
            var t = e.target;
            if (t && (t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || (t.tagName === 'INPUT' && t.type !== 'range'))) return;
            e.preventDefault(); deleteSel(apiRef);
          });
        }
        // ---- tap a check or a chip in the 3D view and it slides along its rail, as it will on the wall. On screen only: the model that is saved keeps its chips at the start. ----
        var slides = {}, slidOf = null, slidGroups = [], slidAt = 0;
        function slideTap(point, api) {
          apiRef = apiRef || api;
          var p = apiRef && apiRef.params, i;
          if (!p || tabActive()) return false;
          for (i = items.length - 1; i >= 0; i--) {
            var it = items[i];
            if (!/checkbox|slider|progress/.test(it.type) || !hitItem(it, point.x, -point.z, p, 1)) continue;
            var s = slides[it.id] || (slides[it.id] = { u: 0, to: 0 });
            if (it.type === 'checkbox') s.to = s.to ? 0 : 1;
            else { var q = localPoint(it, point.x, -point.z)[0] / it.len + 0.5; s.to = Math.abs(q - s.to) < 0.12 ? 0 : Math.max(0, Math.min(1, q)); }
            return true;
          }
          return false;
        }
        function slideFrame() { // true while something slides
          var group = stageCtx && stageCtx.modelGroup, now = performance.now(), dt = Math.min(0.05, (now - slidAt) / 1000), moving = false;
          slidAt = now;
          if (!group || !Object.keys(slides).length) return false;
          var chips = group.children.filter(function (m) { return m.name === 'chips'; })[0], fresh = chips && chips.geometry !== slidOf;
          if (!chips) return false;
          if (fresh) { // a new model: find the points of every chip
            slidOf = chips.geometry; slidGroups = [];
            group.children.forEach(function (m) {
              if (m.name !== 'chips' && m.name !== 'marks') return;
              var T = stageCtx.THREE, at = m.geometry.getAttribute('position'), rest = new Float32Array(at.array), of = {};
              m.geometry.setAttribute('position', new T.BufferAttribute(new Float32Array(rest), 3)); // the model itself keeps its own points
              items.forEach(function (it) {
                if (!/checkbox|slider|progress/.test(it.type)) return;
                var cd = chipDims(it), l = of[it.id] = [];
                for (var i = 0; i < rest.length; i += 3) { var q = localPoint(it, rest[i], -rest[i + 2]); if (Math.abs(q[0] + it.len / 2) < cd.L / 2 + 0.05 && Math.abs(q[1]) < cd.W / 2 + 0.6) l.push(i); }
              });
              slidGroups.push({ mesh: m, rest: rest, of: of });
            });
          }
          items.forEach(function (it) {
            var s = slides[it.id];
            if (!s || !s.u && !s.to) return;
            var go = Math.abs(s.to - s.u) > 0.002;
            if (go) { s.u += (s.to - s.u) * Math.min(1, dt * 9); moving = true; } else if (s.u !== s.to) { s.u = s.to; go = true; }
            if (!go && !fresh) return;
            var a = it.angle * DEG, dx = Math.cos(a) * it.len * s.u, dz = -Math.sin(a) * it.len * s.u;
            slidGroups.forEach(function (g) {
              var at = g.mesh.geometry.getAttribute('position'), l = g.of[it.id];
              if (!l || !l.length) return;
              l.forEach(function (i) { at.array[i] = g.rest[i] + dx; at.array[i + 2] = g.rest[i + 2] + dz; });
              at.needsUpdate = true;
            });
          });
          return moving;
        }
        // Camera straight above the panel, the view for placing things. Done once when the Elements tab first opens, and by its button.
        var topShown = false;
        function topView() {
          if (!stageCtx || !apiRef) return;
          var p = apiRef.params, cam = stageCtx.camera, d = Math.max(p.height / 2 * 1.2, p.width / 2 * 1.2 / (cam.aspect || 1)) / Math.tan((cam.fov || 45) * DEG / 2) + 10;
          stageCtx.controls.target.set(0, p.thick, 0);
          stageCtx.camera.position.set(0, p.thick + d, d * 0.001 + 0.01);
          stageCtx.camera.lookAt(0, p.thick, 0);
          stageCtx.controls.update();
        }
        function onFrame() {
          if (!apiRef) return;
          var act = tabActive();
          if (act && !topShown) { topShown = true; topView(); }
          if (act === shown.active && selVer === shown.ver) return;
          shown.active = act; shown.ver = selVer;
          var it = act ? itemById(selId) : null;
          apiRef.setPreview(it ? ringFor2(it, apiRef.params) : null);
        }

        function sampler(p) {
          // check-mesh.mjs: the layout plus one of every element, some rotated, so the checks cover them all.
          // Each extra goes in the first free spot of a coarse grid (overlapping elements are the visitor's own problem and are flagged in the tab).
          var kinds = [['checkbox', 0], ['slider', 90], ['dial', 15], ['icon', 0], ['divider', 45], ['text', 30], ['progress', 180]];
          kinds.forEach(function (q) {
            var it = newItem(q[0], 0, 0);
            if (q[0] === 'icon') it.kind = 'heart';
            if (q[0] === 'progress') { it.ticks = 6; it.len = 30; }
            if (q[0] === 'slider') { it.len = 30; it.ticks = 4; }
            it.angle = q[1];
            var e = ext(it, p), gx, gy, placed = false;
            for (gy = -p.height / 2; gy <= p.height / 2 && !placed; gy += 6) {
              for (gx = -p.width / 2; gx <= p.width / 2 && !placed; gx += 6) {
                it.x = gx; it.y = gy;
                var before = it.x + ',' + it.y;
                fitItem(it, p);
                if (it.x + ',' + it.y !== before) continue;
                var clash = items.some(function (o) { return obbOverlap(it, e, o, ext(o, p), p) || (Math.abs(it.x - o.x) < 1 && Math.abs(it.y - o.y) < 1); });
                if (!clash) placed = true;
              }
            }
            if (placed) items.push(it);
          });
        }

        return {
          LAYOUTS: LAYOUTS, build: build, picture: picture, attach: attachStage, frame: onFrame, slideTap: slideTap, slide: slideFrame, active: tabActive, sections: { rail: railSection, chip: chipSection, pin: pinProfile, knob: knobProfile, chipTopY: chipTopY },
          mount: function (container, api) { apiRef = api; tabBody = container; mountTab(container, api); }, know: function (api) { apiRef = apiRef || api; },
          reset: function () { lastLayout = -1; }, testSetup: function (params) { lastLayout = -1; ensureLayout(params); sampler(params); },
          state: { get: function () { return { items: items, nextId: nextId, layout: lastLayout }; }, set: function (v) {
            if (!v || !v.items) return;
            items = v.items; nextId = v.nextId || 100; lastLayout = v.layout; selId = null; selVer++;
            if (ui) ui.refresh();
          } }
        };
      })();
      // -----------------------------------------------------------------------
      // The page: a Styles tab with pictures, then the settings, then the Elements tab
      // -----------------------------------------------------------------------
      var HANGS = ['No holes', 'Two holes', 'Keyhole'];
      var OWN = { cPanel: C.linen, cRim: C.oak, cText: C.charcoal, cRail: C.oak, cChip: C.fern, cMark: C.porcelain, cDeco: C.terracotta };
      var PART = { plate: 'cPanel', rim: 'cRim', text: 'cText', deco: 'cDeco', rails: 'cRail', pins: 'cRail', chips: 'cChip', knobs: 'cChip', marks: 'cMark' };
      var BASE = { layout: 0, width: 140, height: 170, thick: 3.6, corner: 10, rim: 2, rimH: 1.2, hang: 1, holeD: 5, raise: 1.6, bold: 0, tracking: 0.3, clearance: 0.35, gap: 0.3, snap: 1 };
      Object.keys(OWN).forEach(function (k) { BASE[k] = -1; });
      function look(label, v) { return { label: label, values: Object.assign({}, BASE, v) }; }
      function paintOf(p, name) { return tint(p[PART[name]], OWN[PART[name]]); }
      var LOOKS = [
        look('Oak to-do', {}), look('Forest habits', { layout: 1, cPanel: C.fern, cText: C.porcelain, cRim: C.honey, cRail: C.sage, cChip: C.honey, cMark: C.porcelain }), look('Navy goals', { layout: 2, width: 150, height: 150, cPanel: C.navy, cText: C.porcelain, cRim: C.sky, cRail: C.sky, cChip: C.poppy, cDeco: C.honey }), look('Mission control', { layout: 3, width: 150, height: 160, corner: 22, cPanel: C.charcoal, cText: C.porcelain, cRim: C.slate, cRail: C.slate, cChip: C.poppy, cMark: C.honey }),
        look('Sunny week', { layout: 5, height: 180, cPanel: C.sky, cText: C.navy, cRim: C.porcelain, cRail: C.navy, cChip: C.honey, cMark: C.navy, cDeco: C.honey }), look('Shopping note', { layout: 6, cPanel: C.honey, cText: C.charcoal, cRim: C.honey, rim: 0, corner: 4, cRail: C.walnut, cChip: C.terracotta }), look('Welcome home', { layout: 7, width: 180, height: 110, hang: 1, corner: 30, cPanel: C.porcelain, cText: C.fern, cRim: C.sage, cDeco: C.terracotta }), look('Little helper', { layout: 8, height: 180, corner: 26, cPanel: C.blush, cText: C.plum, cRim: C.plum, cRail: C.plum, cChip: C.teal, cDeco: C.honey }),
        look('Mood meter', { layout: 9, width: 140, height: 140, corner: 40, hang: 2, cPanel: C.lilac, cText: C.navy, cRim: C.plum, cRail: C.plum, cChip: C.honey, cMark: C.navy }), look('Please knock', { layout: 10, width: 110, height: 130, hang: 2, corner: 16, cPanel: C.terracotta, cText: C.porcelain, cRim: C.porcelain, cRail: C.wine, cChip: C.porcelain, cMark: C.terracotta, cDeco: C.honey }), look('Hello keyhole', { layout: 4, width: 120, height: 120, hang: 2, cPanel: C.sage, cText: C.porcelain, cRim: C.fern, cDeco: C.poppy }), look('Pocket to-do', { layout: 0, width: 110, height: 150, corner: 14, cPanel: C.teal, cText: C.porcelain, cRim: C.porcelain, cRail: C.navy, cChip: C.honey })
      ];
      var PAINTS = [['Panel', 'cPanel'], ['Border', 'cRim'], ['Text', 'cText'], ['Moving chips and knobs', 'cChip'], ['Rails', 'cRail'], ['Marks', 'cMark'], ['Dividers and icons', 'cDeco']];
      function sliderNone(v) { return v < 0.4 ? 'None' : v + ' mm'; }
      function sized(p) { // some layouts need more room than others
        return Object.assign(p, { 3: { width: 150, height: 160 }, 5: { height: 180 }, 7: { width: 180, height: 110 }, 8: { height: 180 } }[p.layout]);
      }
      var style = styleTab({
        looks: LOOKS, paints: PAINTS, own: function (p, k) { return OWN[k]; }, hint: 'Tap a check to slide it. Move the pieces in the Elements tab', view: [0, 62], sheet: '../assets/style-cards/' + PAGE + '.webp',
        cats: [{ key: 'layout', label: 'Layout', items: Wall.LAYOUTS }, { key: 'hang', label: 'Hanging', items: HANGS, only: /plate|rim/, with: { height: 120, holeD: 8, cPanel: C.sage } }],
        base: function () { return Object.assign({}, BASE); },
        picture: function (p, got) { var r = { entries: Wall.picture(sized(Object.assign({}, p))).map(function (e) { return { name: e.name, color: paintOf(p, e.name), mesh: placedMesh(e.positions, [0, 0, 0]) }; }) }; if (got) got(r); return r; },
        surprise: function () { var l = LOOKS[Math.floor(Math.random() * LOOKS.length)].values, v = {}; Object.keys(OWN).forEach(function (k) { v[k] = l[k]; }); return Object.assign(v, sized({ width: 140, height: 170, layout: Math.floor(Math.random() * Wall.LAYOUTS.length) }), { corner: Math.floor(Math.random() * 30), hang: 1 + Math.floor(Math.random() * 2) }); }
      });
      style.tab.onPick = function (hit, api) { if (hit && hit.point && Wall.slideTap(hit.point, api)) Stage.knock([520]); };
      window.MM_STYLE_CARDS = style.cards; // for tools/tabletop-v2/cards.mjs
      function build(p) {
        var out = Wall.build(p), w = p.width / 2, h = p.height / 2, all = [-w, 0, -h, w, p.thick + 8, h], bone = {};
        out.forEach(function (e) { e.color = paintOf(p, e.name); bone[e.name] = 'panel'; });
        Stage.setRig({ box: { panel: all }, bone: bone, all: all, off: [0, 0, 0], L: {}, p: p, span: Math.max(w, h) * 0.7, table: Math.hypot(w, h) * 1.2, idle: null, tilt: 58 });
        style.sync();
        return out;
      }
      window.MM_GENERATOR = {
        code: 'MM-116', category: 'HOME // WALL', title: 'Wall Panel Maker', fileName: 'wall-panel', customStage: true, minFrame: 130, coloredTabs: ['styles', 'elements'], tabsFirst: true, modelSecond: true, hidePresets: true,
        defaultColor: COLORS[C.linen][1], palette: COLORS.map(function (c) { return { name: c[0], color: c[1] }; }), sculpt: false,
        partNames: { plate: 'Panel', rim: 'Border', text: 'Text', deco: 'Dividers & icons', rails: 'Slider rails', chips: 'Sliding chips', pins: 'Dial pins', knobs: 'Dial knobs', marks: 'Scale marks & grips' },
        printCheckOptions: { bridgeGap: 0.8 }, openGroups: ['Panel'],
        parameters: [
          choice('Panel', 'layout', 'Layout', Wall.LAYOUTS, 0, { showIf: never }), choice('Panel', 'hang', 'Hanging', HANGS, 1, { showIf: never }),
          slider('Panel', 'width', 'Width', ' mm', 90, 220, 5, 140), slider('Panel', 'height', 'Height', ' mm', 110, 260, 5, 170), slider('Panel', 'thick', 'Panel thickness', ' mm', 2.4, 8, 0.2, 3.6), slider('Panel', 'corner', 'Corner roundness', ' mm', 0, 40, 1, 10), slider('Panel', 'holeD', 'Hanging hole size', ' mm', 3, 9, 0.5, 5, { showIf: function (p) { return p.hang > 0; } }),
          slider('Border', 'rim', 'Border width (0 = none)', ' mm', 0, 5, 0.5, 2, { format: sliderNone }), slider('Border', 'rimH', 'Border height', ' mm', 0.6, 3, 0.2, 1.2),
          slider('Text', 'raise', 'Text height above the panel', ' mm', 0.8, 3, 0.2, 1.6), slider('Text', 'bold', 'Boldness (thickens thin letters)', ' mm', 0, 0.6, 0.05, 0), slider('Text', 'tracking', 'Letter spacing', ' mm', -1, 4, 0.1, 0.3),
          slider('Print fit', 'clearance', 'Slide clearance (sides and top, looser = freer)', ' mm', 0.25, 0.6, 0.05, 0.35), slider('Print fit', 'gap', 'Gap above the panel (1 to 2 layers)', ' mm', 0.2, 0.5, 0.05, 0.3),
          slider('Placing', 'snap', 'Snap to grid (0 = free)', ' mm', 0, 10, 1, 1, { tab: 'elements', format: function (v) { return v === 0 ? 'Free' : v + ' mm'; } })
        ].concat(PAINTS.map(function (c) { return { group: 'Colors', tab: 'styles', key: c[1], label: c[0], unit: '', min: -1, max: COLORS.length - 1, step: 1, value: -1, showIf: never }; })),
        presets: [{ label: 'Default (to-do list)', values: Object.assign({}, BASE) }].concat(LOOKS, [{ label: 'Loose fit', values: Object.assign({}, BASE, { clearance: 0.45, gap: 0.35 }) }]),
        tabs: [style.tab, { id: 'elements', label: 'Elements', hint: 'Drag elements to move them, or drag a tile in from the tab', mount: Wall.mount }],
        onStage: function (e) { Stage.start(e); Wall.attach(e); },
        onFrame: function () { Wall.frame(); var sliding = Wall.slide(), staged = Stage.frame(); return sliding || staged; },
        embedState: Wall.state, testSetup: Wall.testSetup, sections: Wall.sections, // sections: the print-in-place outlines, for the clearance test in docs/wall-panel.md
        build: build
      };
