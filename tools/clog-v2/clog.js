      // =======================================================================
      // Clog kit (source: tools/clog-v2/clog.js): the Blender models of tools/clog-v2/blender, the sockets in them and the snap button that holds
      // them on a shoe. x right, y up, z towards the viewer; z = 0 is the back of a piece, which lies on the shoe and on the print bed.
      // A model may be made larger or smaller. Its round opening stays the size it must be: the baked hole ends in an open rim, and the pocket
      // is made here, in real millimetres, and sewn to that rim.
      // =======================================================================
      var PEG = 2.9, DEEP = 3.4, SNAP_AT = 1.9; // radius of the button's peg, depth of a socket, height of the snap ridge
      var SIX = {}; 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/='.split('').forEach(function (c, i) { SIX[c.charCodeAt(0)] = i & 63; });
      function opened(m) { // the packed bytes of tools/clog-v2/blender/clogkit.py, unpacked once
        if (m.P) return m;
        var s = m.v, at = 0, i, k, q = [0, 0, 0], high = 0, bits = 0, have = 0;
        function byte() { while (have < 8) { bits = (bits << 6 | SIX[s.charCodeAt(at++)]) & 0xffff; have += 6; } have -= 8; return bits >> have & 255; } // base64, also where there is no atob (the check scripts)
        function next() { var x = 0, f = 1, b; do { b = byte(); x += (b & 127) * f; f *= 128; } while (b & 128); return x % 2 ? -(x + 1) / 2 : x / 2; }
        m.P = new Float32Array(m.n * 3); m.T = new Uint32Array(m.t * 3);
        for (i = 0; i < m.n; i++) for (k = 0; k < 3; k++) { q[k] += next(); m.P[i * 3 + k] = q[k] / 100; }
        for (i = 0; i < m.t * 3; i++) { k = high - next(); m.T[i] = k; high = Math.max(high, k + 1); }
        return m;
      }
      // Two rings [[x, y, z], ...] about c, both counter-clockwise by angle, not always with the same number of points, joined by a wall.
      // The wall faces the way that a hole's wall does when a comes first on the way in.
      function band(a, b, c, out) {
        function turnOf(r) { return r.map(function (q) { return Math.atan2(q[1] - c[1], q[0] - c[0]); }); }
        function from(r, a0) { var t = turnOf(r), best = 0, i; t.forEach(function (v, k) { if (gap(v - a0) < gap(t[best] - a0)) best = k; }); for (i = [], v0 = best; i.length < r.length; v0++) i.push(r[v0 % r.length]); return i; }
        function gap(d) { d = Math.abs(d) % TAU; return Math.min(d, TAU - d); }
        var v0, a0 = turnOf(a)[0], B = from(b, a0), ta = unwind(turnOf(a), a0), tb = unwind(turnOf(B), a0), i = 0, j = 0, n = a.length, m = B.length;
        function unwind(t, s) { var l = s; return t.map(function (v, k) { while (v < l - (k ? 1e-6 : Math.PI)) v += TAU; while (!k && v > l + Math.PI) v -= TAU; return l = v; }); }
        ta.push(ta[0] + TAU); tb.push(tb[0] + TAU);
        while (i < n || j < m) {
          if (j >= m || (i < n && ta[i + 1] <= tb[j + 1])) { out.push(a[i % n], B[j % m], a[(i + 1) % n]); i++; } else { out.push(a[i % n], B[j % m], B[(j + 1) % m]); j++; }
        }
      }
      function fan(a, c, out) { a.forEach(function (q, i) { out.push(q, c, a[(i + 1) % a.length]); }); }
      function around(ring, c, r, z) { return ring.map(function (q) { var x = q[0] - c[0], y = q[1] - c[1], l = Math.hypot(x, y); return [c[0] + x / l * r, c[1] + y / l * r, z]; }); }
      // A model scaled by k (kz: thickness), turned by `turn` degrees and moved to at. rims(i, ring, c, out) closes its round openings; without it they are closed flat.
      function placed(m, at, k, kz, turn, rims) {
        opened(m);
        var n = m.n, P = new Float32Array(n * 3), T = m.T, i, c = Math.cos((turn || 0) * TAU / 360), s = Math.sin((turn || 0) * TAU / 360), more = [];
        function put(x, y, z) { return [at[0] + (x * c - y * s) * k, at[1] + (x * s + y * c) * k, at[2] + z * kz]; }
        for (i = 0; i < n; i++) { var q = put(m.P[i * 3], m.P[i * 3 + 1], m.P[i * 3 + 2]); P[i * 3] = q[0]; P[i * 3 + 1] = q[1]; P[i * 3 + 2] = q[2]; }
        var R = (m.r || []).map(function (r) { return { c: put(r[0], r[1], r[3]), ring: r[4].map(function (v) { return [P[v * 3], P[v * 3 + 1], P[v * 3 + 2]]; }) }; });
        if (R.length) { if (rims) rims(R, more); else R.forEach(function (r) { fan(r.ring, r.c, more); }); }
        var out = new Float32Array(T.length * 3 + more.length * 3);
        for (i = 0; i < T.length; i++) { out[i * 3] = P[T[i] * 3]; out[i * 3 + 1] = P[T[i] * 3 + 1]; out[i * 3 + 2] = P[T[i] * 3 + 2]; }
        for (i = 0; i < more.length; i++) { var w = T.length * 3 + i * 3; out[w] = more[i][0]; out[w + 1] = more[i][1]; out[w + 2] = more[i][2]; }
        return out;
      }
      // The pocket that the button's peg snaps into: a groove for its ridge, and a roof that needs no supports.
      function socket(fit) {
        var r = PEG + fit.gap, g = fit.snap + 0.1;
        return function (R, out) {
          R.forEach(function (o) {
            var last = o.ring, z = o.c[2];
            [[r + 0.25, 0], [r, 0.25], [r, SNAP_AT - g - 0.1], [r + g, SNAP_AT - 0.1], [r + g, SNAP_AT + 0.1], [r, SNAP_AT + g + 0.1], [r, DEEP]].forEach(function (q) { var next = around(o.ring, o.c, q[0], z + q[1]); band(last, next, o.c, out); last = next; });
            fan(last, [o.c[0], o.c[1], z + DEEP], out);
          });
        };
      }
      // A plain hole of radius r through a plate, from the rim in its back to the rim in the floor of the eye seat.
      function through(r) {
        return function (R, out) {
          for (var i = 0; i < R.length; i += 2) {
            var a = R[i], b = R[i + 1], p = around(a.ring, a.c, r, a.c[2]), q = around(a.ring, a.c, r, b.c[2]);
            band(a.ring, p, a.c, out); band(p, q, a.c, out); band(q, b.ring, a.c, out);
          }
        };
      }
      // The snap button. z = 0 is the top of the shoe: the disc sits inside the shoe, the neck fills the shoe's hole and the split peg stands out of it.
      // o: { hole: the hole in the shoe, shoe: how thick it is there, more: mm of peg before the socket starts, dots: marks on the disc's edge }
      function button(o, fit) {
        var neck = Math.max(PEG + 0.7, o.hole / 2 - 0.6), disc = o.hole / 2 + 2.8, len = o.shoe + 0.2, T = 2, z0 = -len, peg = o.more || 0, top = peg + DEEP - 0.35, w = 0.75, foot = Math.max(z0 + 0.6, -2.6), out = [];
        var r2 = PEG + fit.gap + fit.snap, ridge = peg + SNAP_AT;
        function up(t) { return shift(t, [0, 0, 0], 90); } // a turned piece is made standing on y
        out.push(up(lathe([[disc - 0.6, z0 - T], [disc, z0 - T + 0.6], [disc, z0 - 0.7], [disc - 0.7, z0], [neck + 0.5, z0], [neck, z0 + 0.5], [neck, foot]], 72, function (r, y, a) {
          if (!o.dots || r < disc - 0.8 || y > z0 + 0.01) return r;
          for (var i = 0; i < o.dots; i++) { var d = Math.abs(a - (i - (o.dots - 1) / 2) * 0.42 - Math.PI / 2); if (d < 0.16) return r - 1.5 * Math.cos(d / 0.16 * Math.PI / 2); }
          return r;
        })));
        // the two halves of the peg, reaching a little into the solid neck
        var prof = [[neck - 0.02, foot - 0.4], [neck - 0.02, -0.35], [neck - 0.35, 0], [PEG, 0], [PEG, ridge - fit.snap - fit.gap], [r2, ridge - 0.08], [r2, ridge + 0.08], [PEG, Math.min(top - 0.5, ridge + fit.snap + fit.gap)], [PEG, top - 0.45], [PEG - 0.6, top]];
        [0, 180].forEach(function (turn) {
          out.push(shift(loft(prof.map(function (q) {
            var a0 = Math.asin(w / q[0]), l = [], i; for (i = 0; i <= 24; i++) { var a = -Math.PI / 2 + a0 + (Math.PI - 2 * a0) * i / 24; l.push([q[0] * Math.cos(a), q[0] * Math.sin(a), q[1]]); } return l;
          })), [0, 0, 0], 0, 0, turn));
        });
        return { t: merge(out), low: z0 - T, top: top, disc: disc };
      }
      function reachOf(l, y) { // the lowest or highest point of triangles, for laying things out
        var b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; l.forEach(function (t) { for (var i = 0; i < t.length; i++) { b[i % 3] = Math.min(b[i % 3], t[i]); b[i % 3 + 3] = Math.max(b[i % 3 + 3], t[i]); } }); return b;
      }
      function nearest(c) { // the paint box colour that is closest to a model's own colour
        function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
        var a = rgb(c), best = 0, d0 = 1e9; COLORS.forEach(function (q, i) { var b = rgb(q[1]), d = (a[0] - b[0]) * (a[0] - b[0]) * 0.8 + (a[1] - b[1]) * (a[1] - b[1]) * 1.4 + (a[2] - b[2]) * (a[2] - b[2]); if (d < d0) { d0 = d; best = i; } }); return best;
      }
      function own(c, v) { return v === undefined || v < 0 ? c : COLORS[Math.round(v)][1]; }
      function spell(v) { return String(v === undefined || v === null ? '' : v).toUpperCase().replace(/<3/g, '\u2665').replace(/\*/g, '\u2605').split('').filter(function (c) { return c === ' ' || MODELS.letter[c]; }).join(''); }
      // The fit test: a small flat puck with the socket of the real thing.
      function puck(fit) {
        var n = 64, ring = circle(7.6, n).map(function (q) { return [q[0], q[1], 0]; }), out = [], T = DEEP + 1.2, last = null;
        [[7.2, 0], [7.6, 0.4], [7.6, T - 0.6], [7, T]].forEach(function (q) { var r = around(ring, [0, 0], q[0], q[1]); if (last) band(r, last, [0, 0, 0], out); else band(r, around(ring, [0, 0], 4.2, 0), [0, 0, 0], out); last = r; });
        var cap = []; fan(last, [0, 0, T], cap); for (var i = 0; i < cap.length; i += 3) out.push(cap[i + 1], cap[i], cap[i + 2]);
        socket(fit)([{ c: [0, 0, 0], ring: around(ring, [0, 0], 4.2, 0) }], out);
        var t = new Float32Array(out.length * 3); out.forEach(function (q, i) { t[i * 3] = q[0]; t[i * 3 + 1] = q[1]; t[i * 3 + 2] = q[2]; }); return t;
      }
      function fitTest(M, p, fit, show) { // three buttons for a hole 1 mm smaller, as set and 1 mm larger, marked with 1, 2 and 3 notches
        M.add('test puck', 'puck', own('#ffd84d', p.cMain), keep('puck' + [fit.gap, fit.snap], function () { return shift(puck(fit), [0, 9, 4]); }));
        M.L.print = { puck: [[0, -4, 9], -90] };
        [-1, 0, 1].forEach(function (d, i) {
          var hole = p.hole + d, b = button({ hole: hole, shoe: p.shoe, dots: i + 1 }, fit), x = (i - 1) * (p.hole + 11);
          M.add('test button ' + (i + 1), 'test' + i, own('#ffffff', p.cButton), shift(b.t, [x, -b.low, 26], -90));
          M.L.print['test' + i] = [[0, 0, 0]];
        });
        M.L.test = true;
        return M;
      }

      // Only for the picture cards (the hidden setting p.card): 1 the shoe behind the piece, 2 a round tray of one size behind plates of every size.
      var SHOES = [['Mint', '#8fe0cb'], ['Pink', '#ffb3ca'], ['Sky', '#8fcdf7'], ['Lemon', '#ffe27a'], ['Lilac', '#cdb6f5'], ['White', '#fbf8f2'], ['Navy', '#40518c'], ['Black', '#3a3d4a']];
      function backdrop(M, p, y, k) {
        if (p.card === 1) SHOE.parts.forEach(function (q) { M.add('shoe ' + q.k, 'shoe', SHOES[Math.round(p.shoeColor)][1], placed(q.m, [0, y, 0], k, k)); });
        if (p.card === 2) M.add('tray', 'tray', '#bfe6dc', shift(lathe([[50, -4], [50, -3]], 96), [0, y - 9, 0], 90));
        if (p.card === 3) for (var i = 1, l = M.entries.slice(), b = reachOf(l.map(function (e) { return e.tris; })); i < p.many; i++) (function (i) { l.forEach(function (e) { M.add(e.name + i, e.bone + i, e.color, shift(e.tris, [(i % 2) * (b[3] - b[0] + 3), -Math.floor(i / 2) * (b[4] - b[1] + 3), 0])); }); })(i);
        return M;
      }
