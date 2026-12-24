      // =======================================================================
      // Custom Dice (source: tools/tabletop-v2/custom-dice.js): six solids, twelve finishes, eight numeral styles, whole sets.
      // =======================================================================
      var DICE = ['d4', 'd6', 'd8', 'd10', 'd12', 'd20'], PHI = (1 + Math.sqrt(5)) / 2;
      var FINISH = ['Smooth', 'Framed', 'Double line', 'Metal corners', 'Royal medallions', 'Starry', 'Runic ring', 'Dragon scales', 'Dungeon stone', 'Honeycomb', 'Swirls', 'Circuit'];
      var DICE_OWN = [[C.red, C.snow, C.gold], [C.midnight, C.gold, C.gold], [C.forest, C.ivory, C.gold], [C.violet, C.silver, C.silver], [C.wine, C.gold, C.gold], [C.midnight, C.sunny, C.sunny], [C.onyx, C.mint, C.mint], [C.teal, C.gold, C.gold], [C.grey, C.ember, C.ember], [C.sunny, C.walnut, C.ember], [C.rose, C.snow, C.violet], [C.onyx, C.sky, C.sky]];
      var SET = [[0, 1], [1, 1], [2, 1], [3, 1], [3, 10], [4, 1], [5, 1]], RAINBOW = [C.red, C.ember, C.sunny, C.moss, C.teal, C.blue, C.violet];
      function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
      function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
      function sub3(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
      function mul3(a, s) { return [a[0] * s, a[1] * s, a[2] * s]; }
      function unit(a) { return mul3(a, 1 / Math.hypot(a[0], a[1], a[2])); }
      function corners(type) {
        var V = [], a, b, s, i, S = [-1, 1];
        if (type === 0) return [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]];
        if (type === 2) return [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
        if (type === 1 || type === 4) S.forEach(function (a) { S.forEach(function (b) { S.forEach(function (s) { V.push([a, b, s]); }); }); });
        if (type === 4) S.forEach(function (a) { S.forEach(function (b) { V.push([0, a / PHI, b * PHI], [a / PHI, b * PHI, 0], [a * PHI, 0, b / PHI]); }); });
        if (type === 5) S.forEach(function (a) { S.forEach(function (b) { V.push([0, a, b * PHI], [a, b * PHI, 0], [a * PHI, 0, b]); }); });
        if (type === 3) { // two five-sided points joined by a zigzag that keeps the kites flat
          var c = Math.cos(Math.PI / 5), z = (1 - c) / (1 + c);
          for (i = 0; i < 5; i++) { a = i * TAU / 5; b = a + TAU / 10; V.push([Math.cos(a), z, Math.sin(a)], [Math.cos(b), -z, Math.sin(b)]); }
          V.push([0, 1, 0], [0, -1, 0]);
        }
        return V;
      }
      // Faces with their middle, reading direction and value. Face 0 lies on the table with the lowest number, so the highest is on top.
      var SOLIDS = {};
      function solidOf(type) {
        if (SOLIDS[type]) return SOLIDS[type];
        var V = corners(type), F = [], n = V.length, i, j, k;
        for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) for (k = j + 1; k < n; k++) {
          var q = cross(sub3(V[j], V[i]), sub3(V[k], V[i]));
          if (Math.hypot(q[0], q[1], q[2]) < 1e-9) continue;
          q = unit(q);
          var d = dot(q, V[i]), up = 0, down = 0;
          V.forEach(function (v) { var s = dot(q, v) - d; if (s > 1e-6) up++; else if (s < -1e-6) down++; });
          if (up && down) continue;
          if (up) { q = mul3(q, -1); d = -d; }
          if (F.some(function (f) { return dot(f.n, q) > 0.9999; })) continue;
          F.push({ n: q, v: V.filter(function (v) { return Math.abs(dot(q, v) - d) < 1e-6; }), d: d });
        }
        var N = F.length, lo = type === 3 ? 0 : 1, hi = lo + N - 1, val = [];
        if (type) { // opposite faces add up; then swap pairs until every corner has a fair share of high numbers
          var pairs = [], used = {}, near = V.map(function (v) { return F.map(function (f, i) { return i; }).filter(function (i) { return Math.abs(dot(F[i].n, v) - F[i].d) < 1e-6; }); });
          F.forEach(function (f, i) { if (used[i]) return; F.forEach(function (g, j) { if (dot(f.n, g.n) < -0.999) { used[i] = used[j] = 1; pairs.push([i, j]); } }); });
          pairs.forEach(function (p, i) { val[p[0]] = lo + i; val[p[1]] = hi - i; });
          var score = function () { return near.reduce(function (s, l) { var m = l.reduce(function (a, i) { return a + val[i] - (lo + hi) / 2; }, 0) / l.length; return s + m * m; }, 0); }, best = score(), R = rng(5);
          for (i = 0; i < 1500; i++) {
            var a = pairs[1 + Math.floor(R() * (pairs.length - 1))], b = pairs[1 + Math.floor(R() * (pairs.length - 1))], keepV = val.slice(), t;
            if (a === b) { t = val[a[0]]; val[a[0]] = val[a[1]]; val[a[1]] = t; } else { t = val[a[0]]; val[a[0]] = val[b[0]]; val[b[0]] = t; t = val[a[1]]; val[a[1]] = val[b[1]]; val[b[1]] = t; }
            var s = score(); if (s <= best) best = s; else val = keepV;
          }
        } else val = [1, 2, 3, 4]; // d4: the number of a face is the one on the corner opposite it
        // turn face 0 down and the top number (or a side of the d4) to the viewer
        var top = null, y = mul3(F[0].n, -1), z;
        F.forEach(function (f) { if (dot(f.n, F[0].n) < -0.999) top = f; });
        function reading(f) { // towards the farthest corner, or the middle of an edge on a cube
          var m = [0, 0, 0], far = null, l = 0;
          f.v.forEach(function (v) { m = [m[0] + v[0] / f.v.length, m[1] + v[1] / f.v.length, m[2] + v[2] / f.v.length]; });
          if (type === 1) { var o = f.v[0], e = f.v.filter(function (v) { return Math.abs(Math.hypot.apply(null, sub3(v, o)) - 2) < 1e-6; })[0]; far = mul3([o[0] + e[0], o[1] + e[1], o[2] + e[2]], 0.5); }
          else f.v.forEach(function (v) { var r = Math.hypot.apply(null, sub3(v, m)); if (r > l + 1e-6) { l = r; far = v; } });
          return unit(sub3(far, m));
        }
        if (top) z = mul3(reading(top), -1); else { z = F[1].n; z = unit(sub3(z, mul3(y, dot(z, y)))); }
        var x = cross(y, z);
        if (type === 5) { z = unit([0, 1, 2].map(function (c) { return z[c] + x[c] * 0.16; })); x = cross(y, z); } // a slight twist, so its flat undersides do not line up with the layers' edges
        var turn = function (v) { return [dot(x, v), dot(y, v), dot(z, v)]; };
        V = V.map(turn);
        F.forEach(function (f, i) {
          var r = turn(reading(f)), ax = turn(f.n), steps = type === 1 ? 4 : type === 4 ? 5 : type === 3 ? 1 : 3, pickUp = r;
          for (var t = 1; t < steps && f !== top; t++) { var co = Math.cos(t / steps * TAU), si = Math.sin(t / steps * TAU), cr = cross(ax, r), w = [0, 1, 2].map(function (c) { return r[c] * co + cr[c] * si; }); if (w[1] > pickUp[1] + 1e-6) pickUp = w; } // as upright as the face allows
          f.up = pickUp; f.n = turn(f.n); f.v = f.v.map(turn); f.value = val[i]; f.u = cross(f.up, f.n);
          var m = [0, 0, 0]; f.v.forEach(function (v) { m = [m[0] + v[0] / f.v.length, m[1] + v[1] / f.v.length, m[2] + v[2] / f.v.length]; });
          f.rel = f.v.map(function (v) { var r = sub3(v, m); return [dot(r, f.u), dot(r, f.up)]; }).sort(function (a, b) { return Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0]); });
          // the middle of the largest circle in the face
          var edge = poly2(f.rel), c = [0, 0], st = 0.3 * f.d;
          while (st > 1e-4) { var moved = false; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (g) { var q = [c[0] + g[0] * st, c[1] + g[1] * st]; if (edge(q[0], q[1]) < edge(c[0], c[1]) - 1e-7) { c = q; moved = true; } }); if (!moved) st /= 2; }
          f.r = -edge(c[0], c[1]); f.rel = f.rel.map(function (q) { return [q[0] - c[0], q[1] - c[1]]; });
          f.c = [m[0] + f.u[0] * c[0] + f.up[0] * c[1], m[1] + f.u[1] * c[0] + f.up[1] * c[1], m[2] + f.u[2] * c[0] + f.up[2] * c[1]];
        });
        return SOLIDS[type] = { V: V, F: F, rin: F[0].d, rc: Math.hypot.apply(null, V[0]), lo: lo, hi: hi };
      }
      var PIPS = { 1: [[0, 0]], 2: [[-1, 1], [1, -1]], 3: [[-1, 1], [0, 0], [1, -1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
      var PIP_KINDS = ['Round', 'Star', 'Heart', 'Diamond', 'Paw', 'Skull'];
      // Everything written on one face, as a flat outline
      function marks(S, f, type, tens, p, room, k) {
        var l = [], fat = (p.strokeW - 1) * 0.18, h = p.numSize / 100;
        if (type === 0) f.v.forEach(function (v, i) {
          var r = sub3(v, f.c).map(function (q, j) { return q; }), a = [dot(r, f.u) * k, dot(r, f.up) * k], len = Math.hypot(a[0], a[1]), val = 1 + S.V.indexOf(S.V.filter(function (w) { return Math.hypot.apply(null, sub3(w, v)) < 1e-6; })[0]);
          var n = numeral(S.order[val - 1], p.font, room * 0.72 * h, fat), g = p.emblem && S.order[val - 1] === 4 ? sign(p.emblem - 1, room * 0.36 * h) : n.f;
          l.push(at2(g, a[0] / len * room * 0.88, a[1] / len * room * 0.88, Math.atan2(a[1], a[0]) * 360 / TAU - 90));
        });
        else if (p.emblem && f.value === S.hi) l.push(sign(p.emblem - 1, room * 0.86 * h));
        else if (type === 1 && p.d6Style === 0) {
          var r = clamp(room * 0.21 * h * (0.7 + 0.3 * p.strokeW), 0.7, room * 0.3), pip = [disc2(r), star2(5, r * 1.3, r * 0.62), at2(heart2(r * 1.2), 0, 0), poly2([[0, r * 1.3], [r, 0], [0, -r * 1.3], [-r, 0]]), sign(12, r * 1.25), sign(3, r * 1.25)][p.pip];
          PIPS[f.value].forEach(function (q) { l.push(at2(pip, q[0] * room * 0.62, q[1] * room * 0.62)); });
        } else {
          var v = f.value * tens, text = tens > 1 && !v ? '00' : v, n = numeral(text, p.font, 10, 0), s = room * (p.font < 6 ? 2.06 : 1.75) * h / Math.hypot(n.w, n.h) / 10 * 10;
          s = Math.min(s, room * (p.font < 6 ? 1.34 : 1.1) * h / 10); n = numeral(text, p.font, 10 * s, fat);
          var under = p.font < 6 && S.F.length > 8 && /^[69]+0?$|^1[69]$/.test(String(text));
          l.push(at2(n.f, 0, under ? s * 0.9 : 0));
          if (under) l.push(rod2([-n.w * 0.3, -n.h * 0.5 - s * 0.9], [n.w * 0.3, -n.h * 0.5 - s * 0.9], s * 0.5));
        }
        return l.length > 1 ? or2.apply(null, l) : l[0];
      }
      // One die standing on y = 0: { body, trim, marks } triangles
      function makeDie(type, tens, p, draft) {
        var S = solidOf(type), half = p.size / 2 * (type === 0 ? 0.72 : 1), k = half / S.rin, rc = S.rc * k, rs = half + (rc - half) * (1 - p.rounding / 100), fin = p.finish, s = p.size, F = S.F, N = F.length, soft = 0.25 + s * 0.012;
        if (!S.order) S.order = type ? null : S.V.map(function (v) { return v[1] > 0 ? 4 : 0; }).map(function (v, i, l) { return v || 1 + l.slice(0, i).filter(function (q) { return !q; }).length; });
        var frame = fin >= 1 && fin <= 6 || fin >= 9, pr = frame ? Math.min(0.5, s * 0.025) : 0, flat = rs < rc ? Math.sqrt(Math.max(rs * rs - half * half, 0.01)) : 1e9, h = p.numHeight, blank = p.numStyle === 1, inlay = p.numStyle === 2, cut = p.numStyle >= 2;
        var faces = F.map(function (f, i) {
          var fr = Math.min(f.r * k, flat), room = fr * (type === 0 ? 1 : [0.93, 0.84, 0.74, 0.86, 0.84, 0.86, 0.74, 0.95, 0.95, 0.95, 0.95, 0.84][fin]), m = blank ? null : marks(S, f, type, tens, p, room, k), box = fr * 1.5 + 1;
          var o = { n: f.n, c: mul3(f.c, k), u: f.u, up: f.up, r: fr, flat: flat, rel: f.rel.map(function (q) { return [q[0] * k, q[1] * k]; }), m: m && sampled(m, box, box, draft ? 0.25 : 0.12), i: i };
          if (fin >= 3) o.g = trimOf(fin, o, s, i); // the drawing on the face, sampled as well
          if (o.g && o.g.length === 2) { var far = Math.hypot(o.rel[0][0], o.rel[0][1]) + 0.6; o.rel.forEach(function (q) { far = Math.max(far, Math.hypot(q[0], q[1]) + 0.6); }); o.g = sampled(o.g, far, far, draft ? 0.4 : fin >= 7 && !frame ? 0.24 : 0.16); }
          return o;
        });
        // the plain die at (x, y, z): also notes the nearest face and how far its edge is
        var near = null, edge = 0;
        var NX = new Float64Array(N * 3), core = Math.pow(Math.max(half - pr - h - 2.4, 0), 2);
        faces.forEach(function (f, i) { NX.set(f.n, i * 3); });
        function hull(x, y, z) {
          if (x * x + y * y + z * z < core) return -9; // deep inside
          var a = -1e9, b = -1e9, g = 0, q = 0;
          for (var i = 0, k = 0; i < N; i++, k += 3) { var d = NX[k] * x + NX[k + 1] * y + NX[k + 2] * z; if (d > a) { b = a; q = g; a = d; g = i; } else if (d > b) { b = d; q = i; } }
          a -= half; b -= half; near = g = faces[g]; var c = dot(g.n, faces[q].n); edge = (a - b) / Math.sqrt(1 - c * c);
          var t = g.i && q ? Math.max(soft - (a - b), 0) / soft : 0, ball = Math.sqrt(x * x + y * y + z * z) - rs;
          a += t * t * soft * 0.25; t = Math.max(soft - Math.abs(a - ball), 0) / soft;
          return Math.max(a, ball) + t * t * soft * 0.25;
        }
        function mark(x, y, z) { if (!near.m) return 9; var c = near.c; x -= c[0]; y -= c[1]; z -= c[2]; var u = near.u, v = near.up; return near.m(x * u[0] + y * u[1] + z * u[2], x * v[0] + y * v[1] + z * v[2]); }
        function drawn(x, y, z) { // < 0 where the trim is
          var w = s * 0.045, d = fin === 1 ? edge - w * 1.15 : fin === 2 ? Math.min(edge - w * 0.6, Math.abs(edge - w * 2) - w * 0.36) : fin === 3 || fin === 10 ? 9 : edge - w * 0.62;
          if (near.g) { var c = near.c, u = near.u, v = near.up; x -= c[0]; y -= c[1]; z -= c[2]; d = Math.min(d, near.g(x * u[0] + y * u[1] + z * u[2], x * v[0] + y * v[1] + z * v[2])); }
          return d;
        }
        function relief(x, y, z) { // mm the surface sinks, 0 near the edges and around the writing
          var c = near.c, u = near.u, v = near.up; x -= c[0]; y -= c[1]; z -= c[2];
          return near.g(x * u[0] + y * u[1] + z * u[2], x * v[0] + y * v[1] + z * v[2]) * smooth(0, s * 0.025, edge);
        }
        function body(x, y, z) {
          var d = hull(x, y, z);
          if (d > 1.5 || d < -h - pr - 1.6) return d;
          var m = mark(x, y, z), bed = near.i === 0, d0 = d;
          if (frame && !bed) d = d0 + pr;
          else if (fin >= 7 && !bed) d = Math.max(d, d + relief(x, y, z) * smooth(0.25, 1, m)) * 0.8;
          if (m < 1.5 && cut && !bed) d = Math.max(d, Math.min(d0 + pr + h, -m + (near.n[1] < -0.3 ? 1.1 : 0.2) * (d0 + pr)));
          return d;
        }
        var R = Math.min(rc, rs) + 0.4, box = [[-R, -half, -R], [R, R + h, R]], cell = draft ? s / 34 : p.count >= 1 ? 0.3 : clamp(s / 96, 0.2, 0.28), up = [0, half, 0], out = {};
        var loose = function (f) { return shift(sculpt(f, box[0], box[1], cell, { prop: 0 }), up); };
        var bedH = Math.min(h, 0.6); // the face on the bed is all inlay: nothing sticks out and nothing hangs
        out.body = shift(sculpt(body, box[0], box[1], cell, { prop: 0, deep: 1.5, pocket: function (x, y, z) { var d = hull(x, y, z); if (near.i || d > 1) return -9; return Math.max(blank ? -9 : Math.min(d + bedH, -mark(x, y, z)), frame ? Math.min(d + pr, -Math.max(drawn(x, y, z), near.m ? 0.45 - mark(x, y, z) : -9)) : -9); } }), up);
        if (frame) out.trim = loose(function (x, y, z) { var d = hull(x, y, z); if (d > 1.5 || d < -pr - 2) return Math.abs(d); return Math.max(d, -(d + pr + (near.i ? 0.7 : 0.4)), drawn(x, y, z) + (near.i ? 0.7 * Math.max(d + pr, 0) : 0), near.m ? 0.45 - mark(x, y, z) : -9); });
        if (!blank && p.numStyle !== 3) out.marks = loose(function (x, y, z) {
          var d = hull(x, y, z); if (d > h + 1 || d < -h - pr - 2) return Math.abs(d);
          var bed = near.i === 0, m = mark(x, y, z), l = Math.min(0.25, h * 0.4);
          return cut || bed ? Math.max(d + (bed ? 0 : pr + l), -(d + (bed ? 0 : pr) + (bed ? Math.min(h, 0.6) : h) + 0.45), m) : Math.max(d + pr - h, -(d + pr + 0.6), m + 0.25 * Math.max(d + pr, 0));
        });
        return out;
      }
      // What is drawn on a face: trims return a distance (negative inside), reliefs a depth in mm. o.r: radius of the free circle.
      function trimOf(fin, o, s, i) {
        var w = s * 0.045, V = o.rel, R = Math.hypot(V[0][0], V[0][1]);
        function atCorners(t, f) { return or2.apply(null, V.map(function (q) { return at2(f, q[0] * t, q[1] * t, Math.atan2(q[1], q[0]) * 360 / TAU - 90); })); }
        if (fin === 3) return atCorners(1, function (x, y) { return Math.hypot(x, y) - Math.max(s * 0.2, R - o.flat * 0.8) + 0.05 * s * Math.cos(Math.atan2(x, -y) * 4); });
        if (fin === 4) return or2(atCorners(1, function (x, y) { return Math.min(Math.abs(Math.hypot(x, y) - s * 0.2) - w * 0.35, Math.hypot(x, y) - s * 0.12); }));
        if (fin === 5) { var q = rng(i + 3), l = []; V.forEach(function (v, j) { var n = V[(j + 1) % V.length], a = 0.62 + 0.12 * q(); l.push(at2(star2(5, s * 0.052, s * 0.024), v[0] * a, v[1] * a, q() * 72), at2(star2(4, s * 0.036, s * 0.012), (v[0] + n[0]) * 0.41, (v[1] + n[1]) * 0.41, q() * 90)); }); return or2.apply(null, l); }
        if (fin === 6) return or2(ring2(o.r * 0.94 - w * 0.3, w * 0.3), fan2(12, box2(w * 0.22, o.r * 0.94, 0.01)), function () { return 9; }) && (function () { var a = ring2(o.r * 0.9, w * 0.32), b = fan2(16, function (x, y) { return Math.max(Math.abs(x) - w * 0.2, Math.abs(y - o.r * 0.8) - o.r * 0.06); }); return or2(a, b); })();
        if (fin === 11) return or2.apply(null, V.map(function (v, j) { var a = Math.atan2(v[1], v[0]), c = [v[0] * 0.98, v[1] * 0.98], e = [Math.cos(a) * o.r * 1.0, Math.sin(a) * o.r * 1.0], t = a + (j % 2 ? 0.5 : -0.5), g = [e[0] + Math.cos(t) * w, e[1] + Math.sin(t) * w]; return or2(rod2(c, e, w * 0.24), at2(ring2(w * 0.55, w * 0.22), e[0], e[1])); }));
        var deep = Math.min(0.55, s * 0.028);
        if (fin === 7) return function (x, y) { return s * (o.n[1] < -0.3 ? 0.008 : 0.042) * (1 - scales2(x, y, s * 0.21)); };
        if (fin === 8) return function (x, y) { var c = cells(x + i * 40, y, s * 0.24, 9, 0.85); return deep * 1.2 * (1 - smooth(0, s * 0.024, c.d)) + 0.3 * deep * c.id; };
        if (fin === 9) return function (x, y) { // walls of a honeycomb
          var a = s * 0.16, b = a * 1.732, p = [x - Math.round(x / a) * a, y - Math.round(y / b) * b], q = [x + a / 2 - Math.round((x + a / 2) / a) * a, y + b / 2 - Math.round((y + b / 2) / b) * b];
          if (Math.hypot(q[0], q[1]) < Math.hypot(p[0], p[1])) p = q;
          return a / 2 - Math.max(Math.abs(p[0]), Math.abs(p[0]) * 0.5 + Math.abs(p[1]) * 0.866) - w * 0.22;
        };
        return function (x, y) { var r = Math.hypot(x, y), a = Math.atan2(y, x); return Math.max((0.15 - Math.cos(a * 5 + r / s * 9)) * Math.max(r, 0.5) / 6, o.r * 0.25 - r) * 0.9; };
      }
      function buildDice(p, draft) {
        var M = new Model(), all = p.count >= 1, own = DICE_OWN[p.finish], list = all ? SET : [[p.dieType, 1]], gap = p.size * 1.52 + 2;
        M.L.dice = {};
        list.forEach(function (q, i) {
          var type = q[0], S = solidOf(type), bone = 'd' + i, at = all ? [(i < 2 ? i - 0.5 : i < 5 ? i - 3 : i - 5.5) * gap, 0, (i < 2 ? -0.9 : i < 5 ? 0 : 0.9) * gap] : [0, 0, 0];
          var key = ['die', type, q[1], p.size, p.rounding, p.numStyle, type === 1 ? p.d6Style + '/' + p.pip : '', p.font, p.numSize, p.numHeight, p.strokeW, p.finish, p.emblem, draft].join();
          var d = {}, get = function (part) { return keep(key + part, function () { var r = makeDie(type, q[1], p, draft); ['trim', 'marks', 'body'].forEach(function (n) { if (n !== part) keep(key + n, function () { return r[n] || new Float32Array(0); }); }); return r[part] || new Float32Array(0); }); };
          M.add('die' + i, bone, all && p.rainbow >= 1 && p.cMain < 0 ? hex(RAINBOW[i]) : tint(p.cMain, own[0]), shift(get('body'), at));
          ['trim', 'marks'].forEach(function (n) { var t = get(n); if (t.length) M.add((n === 'marks' ? 'numbers' : n) + i, bone, n === 'marks' ? tint(p.cMarks, own[1]) : tint(p.cTrim, own[2]), shift(t, at)); });
          M.L.dice[bone] = { c: [at[0], S.rin * p.size / 2 * (type === 0 ? 0.72 : 1) / S.rin, at[2]], tens: q[1], type: type, faces: S.F.map(function (f) { return { n: f.n, up: f.up, v: f.value }; }) };
        });
        return M;
      }
//#page
      // -----------------------------------------------------------------------
      // The page: tap a die to roll it
      // -----------------------------------------------------------------------
      var throws = {}, rest = {}, setup = '';
      function rollDie(bone, api, view) {
        var d = view.L.dice[bone], T = Stage.env() && Stage.env().THREE;
        if (!d || !T || !Stage.lively()) return false;
        var N = d.faces.length, pick = d.faces[Math.floor(Math.random() * N)], v3 = function (a) { return new T.Vector3(a[0], a[1], a[2]); }, y = v3(pick.n), up, q = new T.Quaternion();
        if (d.type === 0) y.negate(); // a d4 is read at its tip
        q.setFromUnitVectors(y, new T.Vector3(0, 1, 0));
        if (d.type) { up = v3(pick.up).applyQuaternion(q); q.premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), Math.PI - Math.atan2(up.x, up.z) + (Math.random() - 0.5) * 0.5)); }
        var top = d.type === 0 ? [4, 1, 2, 3][d.faces.indexOf(pick)] : pick.v * d.tens;
        if (d.type === 0) top = d4Tip(d, pick);
        throws[bone] = { t: performance.now() / 1000, from: rest[bone] || new T.Quaternion(), to: q, ax: new T.Vector3(Math.random() - 0.5, 0.1, Math.random() - 0.5).normalize(), top: top, best: top === (d.type === 0 ? 4 : d.type === 3 ? 9 * d.tens : N), dir: Math.random() < 0.5 ? -1 : 1, name: d.tens > 1 ? 'd%' : DICE[d.type] };
        Stage.knock([420, 360, 300, 260]);
        return true;
      }
      function d4Tip(d, face) { var S = solidOf(0), i = 0, m = 9; S.V.forEach(function (v, j) { var q = dot(v, face.n); if (q < m) { m = q; i = j; } }); return S.order[i]; }
      function rolling(B, t, dt, rig, M) {
        var T = Stage.env().THREE, busy = false, key = [rig.p.dieType, rig.p.count].join();
        if (key !== setup) { setup = key; throws = {}; rest = {}; }
        Object.keys(rig.L.dice || {}).forEach(function (b) {
          var a = throws[b], c = rig.L.dice[b].c, q = rest[b], y = 0, x = 0;
          if (a && B[b]) {
            var u = clamp((t - a.t) / 1.15, 0, 1), w = Math.pow(1 - u, 2);
            q = a.from.clone().slerp(a.to, Stage.ease(u * 1.15)); q.premultiply(new T.Quaternion().setFromAxisAngle(a.ax, TAU * 2 * w * a.dir * Math.min(1, u * 4)));
            y = rig.span * 0.75 * (u < 0.25 ? Math.sin(u / 0.25 * Math.PI / 2) : Stage.bounce((u - 0.25) / 0.75)); x = rig.span * 0.28 * Math.sin(u * Math.PI) * a.dir;
            busy = true;
            if (u >= 1) { rest[b] = a.to; delete throws[b]; Stage.say(a.best ? a.top + '!' : String(a.top), b); Stage.burst(a.best ? ['star', 'spark', 'd20'] : ['d20'], b, a.best ? 24 : 5); Stage.knock(a.best ? [520, 660, 780, 1040] : [300]); }
          }
          if (!q || !B[b]) return;
          B[b].multiply(M.b.makeTranslation(c[0] + x, c[1] + y, c[2])).multiply(M.a.makeRotationFromQuaternion(q)).multiply(M.b.makeTranslation(-c[0], -c[1], -c[2]));
        });
        return busy;
      }
      function look(label, v) { return { label: label, values: Object.assign({ dieType: 5, count: 0, size: 24, rounding: 30, numStyle: 2, d6Style: 0, pip: 0, font: 0, numSize: 90, numHeight: 0.6, strokeW: 1, finish: 0, emblem: 0, rainbow: 0, cMain: -1, cMarks: -1, cTrim: -1 }, v) }; }
      function single(p) { return p.count < 1; }
      function pips(p) { return (p.dieType === 1 || p.count > 0) && p.d6Style === 0; }
      window.MM_GENERATOR = tabletopPage({
        build: buildDice, code: 'MM-068', category: 'TABLETOP // DICE', title: 'Custom Dice Maker', fileName: 'Custom_Die', tilt: 32, minFrame: 40, view: [0, 42], table: 2, jump: 0.8, openGroups: ['Die'], hint: 'Tap a die to roll it', idle: ['hop', 'wobble'],
        partNames: (function () { var o = {}; SET.forEach(function (q, i) { var n = ' ' + (i === 4 ? 'd%' : DICE[q[0]]); o['die' + i] = i ? 'Die' + n : 'Die'; o['numbers' + i] = i ? 'Numbers' + n : 'Numbers & pips'; o['trim' + i] = i ? 'Trim' + n : 'Trim'; }); return o; })(),
        parameters: [
          choice('Die', 'dieType', 'Die type', DICE, 5, { showIf: single }), choice('Die', 'count', 'How many', ['One die', 'Full set of seven']), slider('Die', 'size', 'Size (face to face)', ' mm', 12, 34, 1, 24), slider('Die', 'rounding', 'Edge rounding (sharp ↔ pebble)', '%', 0, 90, 5, 30),
          choice('Die', 'finish', 'Finish', FINISH, 1), choice('Die', 'rainbow', 'Set colours', ['All the same', 'Rainbow'], 0, { showIf: function (p) { return p.count > 0; } }),
          choice('Numbers', 'numStyle', 'Faces', ['Raised numbers', 'Blank', 'Coloured inlay', 'Engraved'], 2), choice('Numbers', 'font', 'Numeral style', NUMERALS), choice('Numbers', 'd6Style', 'd6 faces', ['Pips', 'Numerals'], 0, { showIf: function (p) { return p.dieType === 1 || p.count > 0; } }), choice('Numbers', 'pip', 'Pip shape', PIP_KINDS, 0, { showIf: pips }),
          choice('Numbers', 'emblem', 'Emblem on the highest face', ['None'].concat(SIGN_NAMES)), slider('Numbers', 'numSize', 'Number size', '%', 50, 100, 5, 90), slider('Numbers', 'numHeight', 'Raise height or depth', ' mm', 0.3, 1.2, 0.1, 0.6), slider('Numbers', 'strokeW', 'Stroke thickness', ' mm', 0.6, 1.6, 0.1, 1)
        ],
        presets: [look('Classic d6 (pips)', { dieType: 1, size: 16, finish: 0 }), look('Sharp d8', { dieType: 2, size: 18, rounding: 0, finish: 1 }), look('Pentagon d10', { dieType: 3, size: 20, finish: 2 }), look('Chunky d12', { dieType: 4, size: 24, rounding: 40, finish: 4 }), look('Blank d6 (for painting)', { dieType: 1, size: 16, rounding: 40, numStyle: 1 })],
        looks: [
          look('Royal d20', { finish: 1 }), look('Dragon hoard', { finish: 7, emblem: 10, font: 2 }), look('Starry night', { finish: 5, emblem: 2, font: 1 }), look('Dungeon stone', { finish: 8, font: 2, emblem: 4, rounding: 20 }), look('Rune stone', { finish: 6, font: 7, emblem: 12 }), look('Honey bee', { finish: 9, font: 1, rounding: 50 }),
          look('Mind flayer', { finish: 3, font: 5, emblem: 12, cMain: C.violet }), look('Cyber d20', { finish: 11, font: 3, emblem: 15 }), look('Candy swirl', { finish: 10, font: 4, emblem: 9, rounding: 55 }), look('Fireball d6', { dieType: 1, finish: 1, cMain: C.red, cMarks: C.sunny, cTrim: C.ember, emblem: 8 }), look('Lucky paws', { dieType: 1, finish: 0, pip: 4, rounding: 45, cMain: C.sky }), look('Sweethearts', { dieType: 1, pip: 2, rounding: 45, cMain: C.rose }),
          look('Caltrop d4', { dieType: 0, finish: 3, cMain: C.onyx, cMarks: C.gold, cTrim: C.gold }), look('Emerald d8', { dieType: 2, finish: 2 }), look('Wizard d12', { dieType: 4, finish: 5, emblem: 1, cMain: C.violet }), look('Roman d10', { dieType: 3, finish: 4, font: 6 }), look('Party set', { count: 1, size: 18, rainbow: 1, finish: 0, font: 1 }), look('Royal set', { count: 1, size: 18, finish: 1, font: 2 })
        ],
        cats: [
          { key: 'finish', label: 'Finishes', items: FINISH }, { key: 'dieType', label: 'Dice', items: DICE, show: single }, { key: 'font', label: 'Numerals', items: NUMERALS, with: function (p) { return p.dieType === 1 ? { d6Style: 1 } : {}; }, view: [0, 74] },
          { key: 'emblem', label: 'Emblems', items: ['None'].concat(SIGN_NAMES), view: [0, 74] }, { key: 'pip', label: 'Pips', items: PIP_KINDS, with: { dieType: 1, d6Style: 0 }, show: pips, view: [20, 40] }, { key: 'numStyle', label: 'Number style', items: ['Raised', 'Blank', 'Inlay', 'Engraved'] }
        ],
        paints: [['Die', 'cMain'], ['Numbers', 'cMarks'], ['Trim', 'cTrim']],
        own: function (p, k) { var l = DICE_OWN[Math.round(p.finish)]; return { cMain: l[0], cMarks: l[1], cTrim: l[2] }[k]; },
        react: { dieType: ['roll', null, ['d20', 'spark']], count: ['roll', null, ['d20'], 0.12], size: ['swell'], rounding: ['wobble'], finish: ['spin', null, ['spark', 'star']], rainbow: ['hop', null, ['spark'], 0.08], numStyle: ['flip', null, ['spark']], font: ['flip', null, ['star']], d6Style: ['flip'], pip: ['roll', null, ['star']], emblem: ['party', null, ['star', 'spark']], numSize: ['swell'], numHeight: ['swell'], strokeW: ['swell'] },
        tap: rollDie, tick: rolling,
        surprise: function () { return { count: 0, numStyle: Math.random() < 0.8 ? 2 : 0, numSize: 90, rounding: Math.round(Math.random() * 10) * 5 }; }
      });
