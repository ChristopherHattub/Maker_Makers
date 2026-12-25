      // =======================================================================
      // Organize v2 kit (source: tools/organize-v2/kit.js): exact solids for things that have to fit. Everything returns closed triangle
      // shells in mm, y up. Flat outlines use (u, v) seen from above, counter-clockwise: u is x, v is -z.
      //   soft / contour    outlines that can be pushed in and out by an exact distance
      //   block             a body with pockets, pockets in pockets and holes, as one shell
      //   prism             a flat 2D distance function cut out like a cookie, with bevelled edges and holes
      //   threadRod / nut   45 degree screw threads that print standing up
      // =======================================================================
      COLORS = [['Chalk', '#f6f3ec'], ['Oat', '#e8dcc6'], ['Sand', '#d9c19a'], ['Butter', '#f7dc8c'], ['Mustard', '#dda63a'], ['Brass', '#c9a227'], ['Peach', '#f6b48f'], ['Terracotta', '#c96f4a'],
        ['Rust', '#9c4a2f'], ['Blush', '#f3c6c6'], ['Coral', '#ee7f6d'], ['Berry', '#a63d5e'], ['Lilac', '#c9b6e4'], ['Plum', '#5f4270'], ['Sky', '#a9d3ec'], ['Denim', '#4f7cac'],
        ['Navy', '#27365c'], ['Sea glass', '#a8d8c8'], ['Teal', '#2a8c8c'], ['Sage', '#a9bd9a'], ['Forest', '#3f6b4f'], ['Oak', '#c2925a'], ['Walnut', '#70492f'], ['Graphite', '#3a3f4a']];
      C = {}; COLORS.forEach(function (c, i) { C[c[0].toLowerCase().replace(' ', '')] = i; });

      // ---- Outlines ----
      function clipHalf(V, nx, ny, c) { // the part of a convex polygon where nx * u + ny * v <= c
        var o = [], n = V.length;
        for (var i = 0; i < n; i++) {
          var a = V[i], b = V[(i + 1) % n], da = nx * a[0] + ny * a[1] - c, db = nx * b[0] + ny * b[1] - c, t;
          if (da <= 0) o.push(a);
          if ((da < 0 && db > 0) || (da > 0 && db < 0)) { t = da / (da - db); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
        }
        return o;
      }
      function tidy(V, e) { return V.filter(function (p, i) { var q = V[(i + 1) % V.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > (e || 0.02); }); }
      function erode(V, r) { // a convex polygon r mm smaller, empty when nothing is left
        var K = V, n = V.length;
        for (var i = 0; i < n && K.length; i++) { var a = V[i], b = V[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 1e-6) continue; var x = (b[1] - a[1]) / l, y = (a[0] - b[0]) / l; K = clipHalf(K, x, y, x * a[0] + y * a[1] - r); }
        return K.length < 3 ? [] : tidy(K);
      }
      function finish(o, make) { // running length and the two ways to use an outline
        var s = 0; o.S = [];
        o.P.forEach(function (p, i) { if (i) s += Math.hypot(p[0] - o.P[i - 1][0], p[1] - o.P[i - 1][1]); o.S.push(s); });
        o.L = s + Math.hypot(o.P[0][0] - o.P[o.P.length - 1][0], o.P[0][1] - o.P[o.P.length - 1][1]);
        o.inset = make;
        o.push = function (y, by) { return o.P.map(function (p, i) { var d = typeof by === 'function' ? by(i) : by || 0; return [p[0] + o.N[i][0] * d, typeof y === 'function' ? y(p[0], p[1], i) : y, -p[1] - o.N[i][1] * d]; }); };
        o.lo = [1e9, 1e9]; o.hi = [-1e9, -1e9];
        o.P.forEach(function (p) { for (var c = 0; c < 2; c++) { o.lo[c] = Math.min(o.lo[c], p[c]); o.hi[c] = Math.max(o.hi[c], p[c]); } });
        return o;
      }
      // A convex kernel K blown up by r: exact at every inset smaller than r. One corner makes a circle, two a pill.
      function soft(K, r, step, arc) {
        var n = K.length, E = [], sides = [], arcs = [], i;
        for (i = 0; i < n; i++) { var a = K[i], b = K[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); E.push([Math.atan2(b[1] - a[1], b[0] - a[0]), l]); sides.push(n > 1 ? Math.max(1, Math.round(l / step)) : 0); }
        for (i = 0; i < n; i++) { var w = n === 1 ? TAU : ((E[(i + 1) % n][0] - E[i][0]) % TAU + TAU) % TAU; if (n > 1 && w > TAU * 0.95) w = 0; arcs.push([w, Math.max(1, Math.ceil(w / (arc || 0.2)), Math.ceil(r * w / Math.max(step, 0.5)))]); }
        function shrink(e) { // every side of the kernel pushed in by e
          return K.map(function (p, i) { var a = E[(i + n - 1) % n][0], w = arcs[(i + n - 1) % n][0], m = a + w / 2 + TAU / 4, l = e / Math.cos(w / 2); return [p[0] + Math.cos(m) * l, p[1] + Math.sin(m) * l]; });
        }
        function make(t) {
          var o = { P: [], N: [], side: [], t: [], lens: [], r: r - t }, q = r - t, Q = K, k; // r: the radius that is left, so also how far it can still be pushed in
          if (q < 0.2 && t > 0 && n > 2) { Q = shrink(0.2 - q); q = 0.2; } // past the corner radius the corners stay sharp
          for (i = 0; i < n; i++) {
            var A = Q[i], B = Q[(i + 1) % n], g = E[i][0] - TAU / 4, x = Math.cos(g), y = Math.sin(g), m = sides[i];
            o.lens.push(E[i][1]);
            for (k = 0; k <= m && n > 1; k++) { o.P.push([lerp(A[0], B[0], k / m) + x * q, lerp(A[1], B[1], k / m) + y * q]); o.N.push([x, y]); o.side.push(i); o.t.push(k / m); }
            for (k = 1; k < arcs[i][1] + (n === 1 ? 1 : 0); k++) { var h = g + arcs[i][0] * k / arcs[i][1]; o.P.push([B[0] + Math.cos(h) * q, B[1] + Math.sin(h) * q]); o.N.push([Math.cos(h), Math.sin(h)]); o.side.push(-1); o.t.push(k / arcs[i][1]); }
          }
          return finish(o, function (d) { return make(t + d); });
        }
        return make(0);
      }
      function rounded(V, r, step, arc) { // a convex polygon with its corners rounded to r, or as round as it can be
        var K = erode(V, r);
        while (!K.length && r > 0.05) { r *= 0.8; K = erode(V, r); }
        return K.length ? soft(K, r, step, arc) : soft(V, 0.01, step, arc);
      }
      function contour(P) { // any smooth closed outline: pushed in along its own normals
        var n = P.length, N = P.map(function (p, i) { var a = P[(i + n - 1) % n], b = P[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, (a[0] - b[0]) / l]; });
        function make(t) { return finish({ P: P.map(function (p, i) { return [p[0] - N[i][0] * t, p[1] - N[i][1] * t]; }), N: N, side: P.map(function () { return 0; }), t: P.map(function (p, i) { return i / n; }), lens: [0] }, function (d) { return make(t + d); }); }
        return make(0);
      }
      function polar(f, n) { var P = []; for (var i = 0; i < n; i++) { var a = i / n * TAU, r = f(a); P.push([r * Math.cos(a), r * Math.sin(a)]); } return contour(P); }
      function moved(o, u, v) { // the same outline somewhere else
        return finish({ P: o.P.map(function (p) { return [p[0] + u, p[1] + v]; }), N: o.N, side: o.side, t: o.t, lens: o.lens, r: o.r }, function (d) { return moved(o.inset(d), u, v); });
      }

      function boxed(w, d, front, back, step) { // a w x d rectangle whose front (low v) and back corners have their own radius
        var V = [], a = w / 2, b = d / 2;
        [[-1, -1, front], [1, -1, front], [1, 1, back], [-1, 1, back]].forEach(function (c, k) {
          var r = Math.min(c[2], a - 0.5, d - 1), m = r > 0.8 ? 8 : 0;
          if (!m) V.push([c[0] * a, c[1] * b]);
          else for (var i = 0; i <= m; i++) { var t = TAU / 4 * (k + 2 + i / m); V.push([c[0] * (a - r) + r * Math.cos(t), c[1] * (b - r) + r * Math.sin(t)]); }
        });
        return rounded(tidy(V), 0.9, step); // 0.9: the top edge is bevelled by 0.6
      }
      function held(o, test) { // pushing hardly moves the points where test(u, v) holds: for a side that is buried in another body
        o.N = o.N.map(function (n, i) { return test(o.P[i][0], o.P[i][1]) ? [n[0] * 0.02, n[1] * 0.02] : n; });
        return o;
      }
      function spun(o, a) { // the same outline turned by a (radians)
        var c = Math.cos(a), s = Math.sin(a), f = function (p) { return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
        return finish({ P: o.P.map(f), N: o.N.map(f), side: o.side, t: o.t, lens: o.lens, r: o.r }, function (d) { return spun(o.inset(d), a); });
      }

      // ---- Flat faces ----
      // Fills loops[0] minus the other loops with triangles that use every point, so a face always closes against its walls.
      function fill(loops) {
        for (var k = 0; k < 5; k++) { // now and then a bridge and a triangle edge fall on the same line: looking from another side avoids it
          var t = fillFrom(loops, 0.3217 + k * 0.83), used = {}, ok = true;
          for (var i = 0; i < t.length && ok; i++) { var e = t[i] * 65536 + t[i - i % 3 + (i + 1) % 3]; if (used[e]) ok = false; used[e] = 1; }
          if (ok) break;
        }
        return t;
      }
      function fillFrom(loops, turn) {
        var P = [], R = [], seen = {}, co = Math.cos(turn), si = Math.sin(turn);
        loops.forEach(function (l, k) {
          var ids = [], a = 0;
          l.forEach(function (p, i) {
            var q = l[(i + 1) % l.length], key = Math.round(p[0] * 1e5) + ',' + Math.round(p[1] * 1e5); a += p[0] * q[1] - q[0] * p[1];
            if (seen[key] === undefined) seen[key] = P.length; // the same place twice is one point
            if (seen[key] !== ids[ids.length - 1] && seen[key] !== ids[0]) ids.push(seen[key]);
            P.push([p[0] * co - p[1] * si, p[0] * si + p[1] * co]);
          });
          if ((a > 0) === (k > 0)) ids.reverse();
          R.push(ids);
        });
        function cross(a, b, c) { return (P[b][0] - P[a][0]) * (P[c][1] - P[a][1]) - (P[b][1] - P[a][1]) * (P[c][0] - P[a][0]); }
        var ring = R[0], far = function (l) { var m = 0; l.forEach(function (i, k) { if (P[i][0] > P[l[m]][0]) m = k; }); return m; };
        R.slice(1).sort(function (a, b) { return P[b[far(b)]][0] - P[a[far(a)]][0]; }).forEach(function (h) { // join each hole to what lies to its right
          var m = far(h), M = P[h[m]], best = Infinity, at = -1, i, n = ring.length;
          for (i = 0; i < n; i++) {
            var a = P[ring[i]], b = P[ring[(i + 1) % n]];
            if ((a[1] > M[1]) === (b[1] > M[1])) continue;
            var x = a[0] + (M[1] - a[1]) / (b[1] - a[1]) * (b[0] - a[0]);
            if (x >= M[0] - 1e-9 && x < best && b[1] > a[1]) { best = x; at = a[0] > b[0] ? i : (i + 1) % n; }
          }
          if (at < 0) return;
          var I = [best, M[1]], Q = P[ring[at]], slope = Math.abs(Q[1] - M[1]) / Math.max(Q[0] - M[0], 1e-9), s = Q[1] > M[1] ? 1 : -1, pick = at;
          for (i = 0; i < n; i++) { // a corner in the way: take the one closest to the ray
            var c = P[ring[i]];
            if (c[0] < M[0] || c[0] > Math.max(Q[0], I[0]) || (c[0] === Q[0] && c[1] === Q[1])) continue;
            var A = (I[0] - M[0]) * (c[1] - M[1]) * s, B = (Q[0] - I[0]) * (c[1] - I[1]) * s - (Q[1] - I[1]) * (c[0] - I[0]) * s, D = (M[0] - Q[0]) * (c[1] - Q[1]) * s - (M[1] - Q[1]) * (c[0] - Q[0]) * s;
            if (A < 0 || B < 0 || D < 0) continue;
            if (cross(ring[(i + n - 1) % n], ring[i], ring[(i + 1) % n]) > 0) continue;
            var k = Math.abs(c[1] - M[1]) / Math.max(c[0] - M[0], 1e-9);
            if (k < slope - 1e-12) { slope = k; pick = i; }
          }
          // a point that is there twice (an earlier bridge): use the copy that can see the hole
          for (i = 0; i < n; i++) if (ring[i] === ring[pick]) { var pa = ring[(i + n - 1) % n], pb = ring[i], pc = ring[(i + 1) % n], v = h[m], l1 = cross(pa, pb, v) > 0, l2 = cross(pb, pc, v) > 0; if (cross(pa, pb, pc) >= 0 ? l1 && l2 : l1 || l2) { pick = i; break; } }
          ring = ring.slice(0, pick + 1).concat(h.slice(m), h.slice(0, m + 1), ring.slice(pick));
        });
        var n = ring.length, next = [], prev = [], out = [], i, left = n, idle = 0, sharp = [];
        for (i = 0; i < n; i++) { next.push((i + 1) % n); prev.push((i + n - 1) % n); }
        function reflex(i) { return cross(ring[prev[i]], ring[i], ring[next[i]]) <= 1e-12; }
        for (i = 0; i < n; i++) sharp.push(reflex(i));
        function ear(i, loose) {
          var a = ring[prev[i]], b = ring[i], c = ring[next[i]], w = cross(a, b, c);
          if (w <= (loose ? -1e-9 : 1e-9)) return false;
          if (loose) return true;
          var A = P[a], B = P[b], D = P[c], x0 = Math.min(A[0], B[0], D[0]), x1 = Math.max(A[0], B[0], D[0]), y0 = Math.min(A[1], B[1], D[1]), y1 = Math.max(A[1], B[1], D[1]);
          for (var j = next[next[i]]; j !== prev[i]; j = next[j]) {
            var id = ring[j];
            if (id === a || id === b || id === c) { // the other side of a bridge starts at this corner: it must not run through the triangle
              var y = id === a ? b : id === b ? c : a, z = id === a ? c : id === b ? a : b, r = ring[prev[j]], s = ring[next[j]];
              if ((cross(id, y, r) > 1e-9 && cross(id, r, z) > 1e-9) || (cross(id, y, s) > 1e-9 && cross(id, s, z) > 1e-9)) return false;
              continue;
            }
            if (!sharp[j]) continue;
            var q = P[id];
            if (q[0] < x0 || q[0] > x1 || q[1] < y0 || q[1] > y1) continue;
            if ((B[0] - A[0]) * (q[1] - A[1]) - (B[1] - A[1]) * (q[0] - A[0]) >= -1e-10 && (D[0] - B[0]) * (q[1] - B[1]) - (D[1] - B[1]) * (q[0] - B[0]) >= -1e-10 && (A[0] - D[0]) * (q[1] - D[1]) - (A[1] - D[1]) * (q[0] - D[0]) >= -1e-10) return false;
          }
          return true;
        }
        i = 0;
        while (left > 3) {
          if (ear(i, idle > left)) {
            out.push(ring[prev[i]], ring[i], ring[next[i]]);
            next[prev[i]] = next[i]; prev[next[i]] = prev[i]; left--; idle = 0;
            var p = prev[i], q = next[i]; sharp[p] = reflex(p); sharp[q] = reflex(q); i = next[q];
          } else { i = next[i]; if (++idle > left * 2 + 2) { out.push(ring[prev[i]], ring[i], ring[next[i]]); next[prev[i]] = next[i]; prev[next[i]] = prev[i]; left--; idle = 0; i = next[i]; } }
        }
        out.push(ring[prev[i]], ring[i], ring[next[i]]);
        return out;
      }
      function face(rings, up) { // a flat (or evenly sloping) face between rings of [x, y, z] points: rings[0] outside, the rest are holes
        var all = [].concat.apply([], rings), t = fill(rings.map(function (r) { return r.map(function (p) { return [p[0], -p[2]]; }); })), o = new Float32Array(t.length * 3);
        for (var i = 0; i < t.length; i++) { var j = up ? i : i - i % 3 + 2 - i % 3; var p = all[t[j]]; o[i * 3] = p[0]; o[i * 3 + 1] = p[1]; o[i * 3 + 2] = p[2]; }
        return o;
      }
      function band(rings) { // walls between rings of equally many points, going up the outside (or down a hole)
        var n = rings[0].length, o = [], i, j;
        function same3(a, b) { return a[0] === b[0] && a[1] === b[1] && a[2] === b[2]; } // exactly the same: a thin triangle that is left out would leave a slit
        function tri(a, b, c) { if (!same3(a, b) && !same3(b, c) && !same3(a, c)) o.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); }
        for (j = 0; j < rings.length - 1; j++) for (i = 0; i < n; i++) { var a = rings[j], b = rings[j + 1], k = (i + 1) % n; if ((i + j) % 2) { tri(a[i], a[k], b[k]); tri(a[i], b[k], b[i]); } else { tri(a[i], a[k], b[i]); tri(a[k], b[k], b[i]); } }
        return new Float32Array(o);
      }
      // One shell: outer walls (rings from the bed up) and pockets { rings: from the rim down, holes: pockets in its floor, through: true to reach the bed }
      function block(outer, pockets) {
        var out = [band(outer)], under = [outer[0]];
        function dig(top, list) {
          out.push(face([top].concat(list.map(function (h) { return h.rings[0]; })), true));
          list.forEach(function (h) { var end = h.rings[h.rings.length - 1]; if (h.rings.length > 1) out.push(band(h.rings)); if (h.through) under.push(end); else dig(end, h.holes || []); });
        }
        dig(outer[outer.length - 1], pockets || []);
        out.push(face(under, false));
        return merge(out);
      }
      // The rings of a pocket from its rim to a floor at y0. top: height or function(u, v); lip: bevel at the rim; bowl: radius between wall and floor
      function pocket(o, top, y0, lip, bowl) {
        var y = typeof top === 'function' ? top : function () { return top; }, l = lip || 0, r = Math.max(bowl || 0, 0), rings = [], i, m = Math.max(3, Math.round(r / 1.2));
        if (l) rings.push(o.push(y, l));
        rings.push(o.push(function (u, v) { return y(u, v) - l; }, 0));
        if (r > 0.3) for (i = 0; i <= m; i++) { var a = i / m * TAU / 4; rings.push(o.inset(r * (1 - Math.cos(a))).push(y0 + r * (1 - Math.sin(a)), 0)); }
        else rings.push(o.push(y0, 0));
        return rings;
      }

      // ---- Flat figures ---- distance functions, next to those of the articulated kit and emblems.js
      function union2(l) { return function (u, v) { var d = 1e9; for (var i = 0; i < l.length; i++) d = Math.min(d, l[i](u, v)); return d; }; }
      function flower2(r) { return union2([disc2(r * 0.6)].concat([0, 1, 2, 3, 4, 5].map(function (i) { return at2(disc2(r * 0.36), r * 0.64 * Math.cos(i / 6 * TAU), r * 0.64 * Math.sin(i / 6 * TAU)); }))); }
      function star5(r) { var V = []; for (var i = 0; i < 10; i++) { var q = i % 2 ? r * 0.52 : r * 0.9; V.push([q * Math.cos(i / 10 * TAU + TAU / 4), q * Math.sin(i / 10 * TAU + TAU / 4)]); } var f = poly2(V); return function (u, v) { return f(u, v) - r * 0.1; }; }

      // ---- Cut-outs ----
      // The zero line of a 2D distance function as closed loops: outsides counter-clockwise, holes clockwise.
      function trace(f, lo, hi, c) {
        var nx = Math.ceil((hi[0] - lo[0]) / c) + 3, ny = Math.ceil((hi[1] - lo[1]) / c) + 3, x0 = lo[0] - c * 1.137, y0 = lo[1] - c * 1.093, v = new Float32Array(nx * ny), i, j, pts = {}, to = {};
        var far = f.exact ? new Map() : null, B = 8; // true distances: whole blocks that lie away from the line are not measured point by point
        function at(i, j) {
          if (!far) return f(x0 + i * c, y0 + j * c);
          var k = Math.floor(j / B) * nx + Math.floor(i / B), q = far.get(k);
          if (q === undefined) { q = f(x0 + (Math.floor(i / B) + 0.5) * B * c, y0 + (Math.floor(j / B) + 0.5) * B * c); far.set(k, q); }
          return Math.abs(q) > B * c * 0.75 ? q : f(x0 + i * c, y0 + j * c);
        }
        for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) { var d = i && j && i < nx - 1 && j < ny - 1 ? at(i, j) : Math.max(at(i, j), c * 0.5); v[j * nx + i] = d === 0 ? 1e-5 : d; }
        function onX(i, j) { var k = (j * nx + i) * 2; if (!pts[k]) { var a = v[j * nx + i], b = v[j * nx + i + 1]; pts[k] = [x0 + (i + clamp(a / (a - b), 0.01, 0.99)) * c, y0 + j * c]; } return k; }
        function onY(i, j) { var k = (j * nx + i) * 2 + 1; if (!pts[k]) { var a = v[j * nx + i], b = v[j * nx + nx + i]; pts[k] = [x0 + i * c, y0 + (j + clamp(a / (a - b), 0.01, 0.99)) * c]; } return k; }
        for (j = 0; j < ny - 1; j++) for (i = 0; i < nx - 1; i++) {
          var s = (v[j * nx + i] < 0 ? 1 : 0) + (v[j * nx + i + 1] < 0 ? 2 : 0) + (v[j * nx + nx + i + 1] < 0 ? 4 : 0) + (v[j * nx + nx + i] < 0 ? 8 : 0);
          if (!s || s === 15) continue;
          var B = s & 1 ? !(s & 2) : !!(s & 2), S = [function () { return onX(i, j); }, function () { return onY(i + 1, j); }, function () { return onX(i, j + 1); }, function () { return onY(i, j); }]; // bottom, right, top, left
          var full = (s === 5 || s === 10) && f(x0 + (i + 0.5) * c, y0 + (j + 0.5) * c) < 0, L = { 1: [[0, 3]], 2: [[1, 0]], 3: [[1, 3]], 4: [[2, 1]], 6: [[2, 0]], 7: [[2, 3]], 8: [[3, 2]], 9: [[0, 2]], 11: [[1, 2]], 12: [[3, 1]], 13: [[0, 1]], 14: [[3, 0]], 5: full ? [[0, 1], [2, 3]] : [[0, 3], [2, 1]], 10: full ? [[3, 0], [1, 2]] : [[1, 0], [3, 2]] }[s];
          L.forEach(function (e) { to[S[e[0]]()] = S[e[1]](); });
        }
        var loops = [];
        Object.keys(to).forEach(function (k) {
          if (to[k] === undefined) return;
          var l = [], q = k;
          while (to[q] !== undefined) { l.push(pts[q]); var w = to[q]; to[q] = undefined; q = w; }
          l = tidy(thin(l, Math.min(0.02, c * 0.05)), 0.03);
          if (l.length > 2 && Math.abs(area2(l)) > c * c) loops.push(l);
        });
        return loops;
      }
      function area2(l) { var a = 0; l.forEach(function (p, i) { var q = l[(i + 1) % l.length]; a += p[0] * q[1] - q[0] * p[1]; }); return a / 2; }
      function thin(l, tol) { // drops points that lie on the line between their neighbours
        var n = l.length, far = 0, keepIt = l.map(function () { return false; }), i;
        for (i = 0; i < n; i++) if (Math.hypot(l[i][0] - l[0][0], l[i][1] - l[0][1]) > Math.hypot(l[far][0] - l[0][0], l[far][1] - l[0][1])) far = i;
        var stack = [[0, far], [far, n]]; keepIt[0] = keepIt[far] = true;
        while (stack.length) {
          var s = stack.pop(), a = l[s[0]], b = l[s[1] % n], m = -1, w = tol, L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-9;
          for (i = s[0] + 1; i < s[1]; i++) { var d = Math.abs((b[0] - a[0]) * (l[i][1] - a[1]) - (b[1] - a[1]) * (l[i][0] - a[0])) / L; if (d > w) { w = d; m = i; } }
          if (m > 0) { keepIt[m] = true; stack.push([s[0], m], [m, s[1]]); }
        }
        return l.filter(function (p, i) { return keepIt[i]; });
      }
      function untwist(l, b) { // a bevel makes the outline cross itself in tight corners: pull each little loop together to the crossing
        if (!b) return l;
        var n = l.length;
        for (var pass = 0; pass < 3; pass++) for (var i = 0; i < n; i++) for (var s = Math.min(16, Math.ceil(n / 2) - 1); s > 1; s--) {
          var a = l[i], q = l[(i + 1) % n], c = l[(i + s) % n], d = l[(i + s + 1) % n], ux = q[0] - a[0], uy = q[1] - a[1], vx = d[0] - c[0], vy = d[1] - c[1], w = ux * vy - uy * vx;
          if (Math.abs(w) < 1e-12) continue;
          var t = ((c[0] - a[0]) * vy - (c[1] - a[1]) * vx) / w, k = ((c[0] - a[0]) * uy - (c[1] - a[1]) * ux) / w;
          if (t <= 0 || t >= 1 || k <= 0 || k >= 1) continue;
          var X = [a[0] + t * ux, a[1] + t * uy], far = 0, j;
          for (j = 1; j <= s; j++) far = Math.max(far, Math.hypot(l[(i + j) % n][0] - X[0], l[(i + j) % n][1] - X[1]));
          if (far > b * 5) continue;
          for (j = 1; j <= s; j++) l[(i + j) % n] = X;
          break;
        }
        return l;
      }
      function inside2(p, l) { for (var i = 0, j = l.length - 1, c = false; i < l.length; j = i++) if ((l[i][1] > p[1]) !== (l[j][1] > p[1]) && p[0] < (l[j][0] - l[i][0]) * (p[1] - l[i][1]) / (l[j][1] - l[i][1]) + l[i][0]) c = !c; return c; }
      // Cut f(u, v) < 0 out of a plate lying from y0 to y1. o: { cell, low, high: bevel at the lower and upper edge }
      function prism(f, lo, hi, y0, y1, o) {
        o = o || {};
        var c = o.cell || 0.6, loops = trace(f, lo, hi, c), out = [], low = o.low === undefined ? 0.4 : o.low, high = o.high === undefined ? 0.6 : o.high;
        var holes = loops.filter(function (l) { return area2(l) < 0; });
        function rings(l) {
          var N = l.map(function (p) { var e = c * 0.6, x = f(p[0] + e, p[1]) - f(p[0] - e, p[1]), y = f(p[0], p[1] + e) - f(p[0], p[1] - e), q = Math.hypot(x, y) || 1; return [x / q, y / q]; }), r = [];
          function fit2(b) { var a = Math.abs(area2(l)); while (b > 0.05 && area2(l) * area2(l.map(function (p, i) { return [p[0] - N[i][0] * b, p[1] - N[i][1] * b]; })) < a * a * 0.12) b *= 0.7; return b; } // a bevel never eats a small shape
          function at(y, b) { b = fit2(b); r.push(untwist(l.map(function (p, i) { return [p[0] - N[i][0] * b, p[1] - N[i][1] * b]; }), b).map(function (p) { return [p[0], y, -p[1]]; })); }
          if (low) at(y0, low);
          at(y0 + low, 0); at(y1 - high, 0);
          if (high) at(y1, high);
          return r;
        }
        loops.forEach(function (l) {
          if (area2(l) < 0) return;
          var mine = holes.filter(function (h) { return inside2(h[0], l) && !loops.some(function (m) { return m !== l && area2(m) > 0 && area2(m) < area2(l) && inside2(h[0], m); }); }), R = [l].concat(mine).map(rings);
          R.forEach(function (r) { out.push(band(r)); });
          out.push(face(R.map(function (r) { return r[r.length - 1]; }), true), face(R.map(function (r) { return r[0]; }), false));
        });
        return out.length ? merge(out) : new Float32Array(0);
      }
      function upright(t, z) { return shift(t, [0, 0, z || 0], 90, 0, 0); } // a prism stood on its lower edge: (u, v) become (x, y), its thickness runs along z
      function edgewise(t, x) { return shift(upright(t), [x || 0, 0, 0], 0, 90, 0); } // the same, seen from the side: (u, v) become (-z, y), its thickness runs along x

      // ---- Screw threads ---- Radius at angle a and height y; 45 degree flanks, so both sides print standing up.
      function screw(r, pitch, deep, a, y) { var t = ((y / pitch - a / TAU) % 1 + 1) % 1, w = (pitch - 2 * deep) / 2 / pitch, k = deep / pitch; return r + deep * (t < k ? t / k : t < k + w ? 1 : t < 2 * k + w ? 1 - (t - k - w) / k : 0); }
      // Both threads are rings of the round outline O, so they join other rings of it. r: core radius, y = at: where the thread's turn starts, the same for both halves.
      function threadRing(O, y, r) { return O.push(y, function (i) { return r(Math.atan2(O.N[i][1], O.N[i][0])) - O.r; }); }
      function threadRows(y0, y1, pitch) { var o = [], m = Math.max(2, Math.ceil((y1 - y0) / (pitch / 10))); for (var i = 0; i <= m; i++) o.push(lerp(y0, y1, i / m)); return o; }
      function threadUp(O, r, pitch, deep, y0, y1, at) { // the male thread from y0 up, with a tapered tip
        return threadRows(y0, y1, pitch).map(function (y) { return threadRing(O, y, function (a) { return Math.min(screw(r, pitch, deep, a, y - at), r + Math.max(0, Math.min(deep, y1 - y - 0.4)), r + Math.max(0, Math.min(deep, y - y0))); }); });
      }
      function threadHole(O, r, pitch, deep, y0, y1, gap, at) { // the hole for it, open below at y0, closed above y1 by a 45 degree cone. From the opening up
        var R = r + gap, l = threadRows(y0, y1, pitch).map(function (y) { return threadRing(O, y, function (a) { return Math.max(screw(R, pitch, deep, a, y - at), R + deep + 0.5 - (y - y0)); }); });
        l.push(threadRing(O, y1 + R - 1, function () { return 1; }));
        return l;
      }

      // ---- Snap slots ---- A cable seat of width d under a mouth: seat bottom at v = 0. Lips close at 45 degrees, so it prints upright.
      function snapSlot(d, mouth, top) { // distance function of the empty space, up to the height top
        var r = d / 2, h = r + r * Math.SQRT1_2 + (r * Math.SQRT1_2 - mouth / 2), lead = Math.min(d * 0.35, 3);
        var tear = poly2([[-r * Math.SQRT1_2, r + r * Math.SQRT1_2], [-mouth / 2, h], [-mouth / 2, top - lead], [-mouth / 2 - lead, top + 0.01], [-mouth / 2 - lead, top + 40], [mouth / 2 + lead, top + 40], [mouth / 2 + lead, top + 0.01], [mouth / 2, top - lead], [mouth / 2, h], [r * Math.SQRT1_2, r + r * Math.SQRT1_2], [0, r]].reverse());
        return function (u, v) { return Math.min(Math.hypot(u, v - r) - r, tear(u, v)); };
      }
      function teardrop(r) { return function (u, v) { return Math.min(Math.hypot(u, v) - r, Math.max(Math.abs(u) * 0.8 + v * 0.6 - r, -v)); }; } // a hole through a standing wall, pointed at the top
