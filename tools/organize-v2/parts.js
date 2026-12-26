      // =======================================================================
      // Organize v2 parts (source: tools/organize-v2/parts.js): the look every organizer shares, so a whole desk can match.
      // =======================================================================
      var SKINS = ['Smooth', 'Fluted', 'Reeded', 'Ripples', 'Quilted', 'Honeycomb', 'Basket weave', 'Gem facets', 'Twist', 'Shiplap', 'Scales', 'Bricks', 'Waves', 'Raindrops'];
      function saw(x, p) { return Math.abs(((x / p) % 1 + 1) % 1 - 0.5) * 2; } // 1 at the joints, 0 half way
      // How far the wall stands out, 0 to 1, at s mm around (of L) and y mm up (of H). The growth going up is limited in wallRings, so no pattern needs supports.
      function skinOf(kind, s, y, L, H, size) {
        function per(w) { return L / Math.max(3, Math.round(L / (w * size))); }
        var a, b, d, h;
        if (kind === 1) { a = saw(s, per(7)); return Math.sqrt(Math.max(0, 1 - a * a)); }
        if (kind === 2) { a = saw(s, per(3.2)); return 1 - a * a; }
        if (kind === 3) { h = H / Math.max(2, Math.round(H / (6.5 * size))); return 0.5 - 0.5 * Math.cos(y / h * TAU); }
        if (kind === 4) { b = per(12); a = Math.min(1 - saw(s + y, b), 1 - saw(s - y, b)); return Math.pow(clamp(a * 1.5, 0, 1), 0.6); }
        if (kind === 5) { return smooth(0.3, 1.1, honey(s, y, per(9))); }
        if (kind === 6) { b = per(16); h = b * 0.36; d = Math.floor(y / h); a = Math.sin((s / b + (d & 1) * 0.5) * TAU); return (0.5 + 0.5 * a) * Math.sqrt(Math.max(0, 1 - Math.pow(saw(y, h), 4))); }
        if (kind === 7) { b = per(20); h = b * 0.9; d = Math.floor(y / h); a = 1 - saw(s + (d & 1) * b / 2, b); return clamp(1 - Math.abs(a - (y / h - d)) * 1.1, 0, 1); }
        if (kind === 8) { a = saw(s + y * 0.7, per(8)); return Math.sqrt(Math.max(0, 1 - a * a)); }
        if (kind === 9) { h = H / Math.max(2, Math.round(H / (11 * size))); return smooth(0, 0.8, (1 - saw(y + h / 2, h)) * h / 2); }
        if (kind === 10) return scales2(s, y, per(9));
        if (kind === 11) { b = per(15); h = 6.4 * size; d = Math.floor(y / h); a = Math.min((1 - saw(s + (d & 1) * b / 2 + b / 2, b)) * b, (1 - saw(y + h / 2, h)) * h) / 2; return smooth(0.35, 0.9, a) * (0.6 + 0.4 * hash2(Math.floor(((s / b + (d & 1) * 0.5) % Math.round(L / b))), d, 3)); }
        if (kind === 12) { b = per(26); return 0.5 + 0.5 * Math.sin((y / (7 * size) + 0.35 * Math.sin(s / b * TAU)) * TAU); }
        if (kind === 13) { b = per(10); d = Math.floor(y / b); a = Math.hypot((((s / b + (d & 1) * 0.5) % 1 + 1) % 1 - 0.5) * b, (y / b - d - 0.5) * b); return Math.sqrt(Math.max(0, 1 - Math.pow(a / (b * 0.36), 2))); }
        return 0;
      }
      function honey(x, y, a) { var b = a * 1.7320508, p = [x - Math.round(x / a) * a, y - Math.round(y / b) * b], q = [x + a / 2 - Math.round((x + a / 2) / a) * a, y + b / 2 - Math.round((y + b / 2) / b) * b]; if (q[0] * q[0] + q[1] * q[1] < p[0] * p[0] + p[1] * p[1]) p = q; return a / 2 - Math.max(Math.abs(p[0]), Math.abs(p[0]) * 0.5 + Math.abs(p[1]) * 0.866); }

      // Rings of a patterned wall from y0 up to top (height or function(u, v)). d(i, y): mm outward at point i.
      function wallRings(O, y0, top, step, d) {
        var n = O.P.length, T = O.P.map(function (p) { return typeof top === 'function' ? top(p[0], p[1]) : top; }), hi = Math.max.apply(null, T), m = Math.max(1, Math.ceil((hi - y0) / step)), rows = [], i, j;
        for (j = 0; j <= m; j++) {
          var r = [new Float32Array(n), new Float32Array(n)], was = rows[j - 1];
          for (i = 0; i < n; i++) { var y = y0 + (hi - y0) * j / m; if (y > T[i] - 0.03) y = T[i]; var v = d(i, y); if (was) v = Math.min(v, was[0][i] + (y - was[1][i]) * 0.8); if (was && y === was[1][i]) v = was[0][i]; r[0][i] = v; r[1][i] = y; } // past the top the point stays where it is
          rows.push(r);
        }
        var out = [], last = 0;
        for (j = 0; j <= m; j++) {
          var need = j === 0 || j === m;
          for (i = 0; i < n && !need; i++) { var A = rows[last], B = rows[j + 1], w = B[1][i] - A[1][i], t = w > 1e-6 ? (rows[j][1][i] - A[1][i]) / w : 0; if (Math.abs(lerp(A[0][i], B[0][i], t) - rows[j][0][i]) > 0.006) need = true; }
          if (need) { last = j; (function (q) { out.push(O.push(function (u, v, i) { return q[1][i]; }, function (i) { return q[0][i]; })); })(rows[j]); }
        }
        return out;
      }
      // A patterned body. o: { O: outline, H: height or function(u, v), y0, skin, deep, size, pockets, calm(i, y): 0 where the wall must stay flat, foot: rings below y0, draft }
      function shell(o) {
        var y0 = o.y0 || 0, H = o.H, O = o.O, tall = typeof H === 'function' ? Math.max.apply(null, O.P.map(function (p) { return H(p[0], p[1]); })) : H, cap = 0.8;
        function near(u, v) { return (typeof H === 'function' ? H(u, v) : H) - cap; }
        var rings = o.foot || [O.push(y0, -0.6)];
        rings = rings.concat(wallRings(O, y0 + 0.6, near, o.draft ? 1.4 : 0.7, function (i, y) {
          if (!o.skin || !o.deep) return 0;
          var t = typeof H === 'function' ? H(O.P[i][0], O.P[i][1]) : H;
          return o.deep * skinOf(o.skin, O.S[i], y - y0, O.L, tall - y0, o.size || 1) * smooth(0.6, 1.8, y - y0) * smooth(0.8, 2.6, t - y) * (o.calm ? o.calm(i, y) : 1);
        }));
        rings.push(O.push(H, -cap * 0.75));
        return block(rings, o.pockets);
      }
      // A band around an outline: prof = [[mm out, mm up from y], ...] going up the outside.
      function hoop(O, y, prof) {
        var f = typeof y === 'function' ? y : function () { return y; };
        return outward(loft(prof.map(function (q) { return O.push(function (u, v) { return f(u, v) + q[1]; }, q[0]); }), true));
      }
      function outward(t) { // the other way round if a shell came out inside out
        var v = 0, i, c, q;
        for (i = 0; i < t.length; i += 9) v += t[i] * (t[i + 4] * t[i + 8] - t[i + 5] * t[i + 7]) - t[i + 1] * (t[i + 3] * t[i + 8] - t[i + 5] * t[i + 6]) + t[i + 2] * (t[i + 3] * t[i + 7] - t[i + 4] * t[i + 6]);
        if (v < 0) for (i = 0; i < t.length; i += 9) for (c = 0; c < 3; c++) { q = t[i + c]; t[i + c] = t[i + 3 + c]; t[i + 3 + c] = q; }
        return t;
      }
      var RIMS = ['Plain', 'Bead', 'Band', 'Double bead', 'Rolled'];
      function rimOf(kind, O, top, deep, wall) { // the coloured edge; it stays clear of the pocket and starts from the wall at 45 degrees
        var a = Math.max(deep, 0) + 0.9, i = -Math.min(1, wall * 0.5), l = [], k;
        function bead(y, r) { var p = [[i, y - 1.42 * r - (a - 0.9 - i) * 1.05]]; for (k = -3; k <= 6; k++) { var w = k / 6 * TAU / 4; p.push([a - 0.9 + r * Math.cos(w), y + r * Math.sin(w)]); } p.push([i, y + r]); return hoop(O, top, p); }
        if (kind === 1) l.push(bead(-1.1, 1.5));
        if (kind === 2) l.push(hoop(O, top, [[i, -7 - a + i], [a, -7], [a, -0.4], [a - 0.7, 0.3], [i, 0.3]]));
        if (kind === 3) l.push(bead(-1.1, 1.5), bead(-6.4, 1.3));
        if (kind === 4) { var p = [[i, -4 - a + i], [a + 0.6, -3.4]]; for (k = 0; k <= 6; k++) { var w = k / 6 * TAU / 4; p.push([a - 1.4 + 2 * Math.cos(w), -1.6 + 2 * Math.sin(w)]); } p.push([i, 0.4]); l.push(hoop(O, top, p)); }
        return l;
      }
      function plinth(O, h, deep) { return hoop(O, 0, [[-1.2, 0], [deep + 0.5, 0], [deep + 1.1, 0.6], [deep + 1.1, h - 1], [deep + 0.3, h], [-1.2, h]]); }

      // Cut-outs for a field of half size w x h around 0: the distance to the nearest hole. Whole holes only, every edge 45 degrees or steeper, so they also print in a standing wall.
      function gridOf(kind, a, w, h) {
        var hole, tall, row, r = a / 2 - 1;
        if (kind === 1) { tall = (a / 2 - 0.77) / 0.495; row = a * 1.516; hole = function (x, y) { return Math.max(x - a / 2 + 1.1, (x * 0.5 + Math.abs(y) * 0.495 - a / 2) / 0.704 + 1.1); }; } // a honeycomb, stretched
        else if (kind === 2) { var l = a * 1.06 - 1.1, t = a * 0.3535 - 1.1; tall = (l + t) * Math.SQRT1_2; row = a * 1.5; hole = function (x, y, s) { return Math.max(Math.abs(s + y) * Math.SQRT1_2 - l, Math.abs(s - y) * Math.SQRT1_2 - t); }; }
        else if (kind === 3) { tall = a / 2 - 1.5; row = a / 2; hole = function (x, y) { return (x + Math.abs(y) - tall) * Math.SQRT1_2; }; }
        else if (kind === 4) { tall = r * 2.4; row = a * 1.6; hole = function (x, y) { return Math.hypot(x + r * 2.4, y) - r * 3.4; }; }
        else if (kind === 5) { tall = r * 1.2; row = a * 1.25; hole = function (x, y) { return teardrop(r * 0.92)(x, y + r * 0.25); }; }
        else return null;
        var rows = Math.floor((h - tall) * 2 / row) + 1, reach = kind === 2 ? tall : a / 2;
        if (rows < 1 || w < reach) return a > 7 ? gridOf(kind, a * 0.85, w, h) : null;
        return function (u, v) {
          var y0 = (rows - 1) / 2, m = 9, at = v / row + y0;
          for (var j = Math.max(0, Math.floor(at)); j <= Math.min(rows - 1, Math.floor(at) + 1); j++) {
            var o = (j & 1) * a / 2, q = Math.floor((u + o) / a);
            for (var k = q; k <= q + 1; k++) { var c = k * a - o; if (Math.abs(c) + reach > w + 0.01) continue; m = Math.min(m, hole(Math.abs(u - c), v - (j - y0) * row, u - c)); }
          }
          return m;
        };
      }

      // ---- Outlines to choose from ---- all convex, so they can be cut into cells
      var SHAPES = ['Rectangle', 'Soft square', 'Oval', 'Pill', 'Hexagon', 'Octagon', 'Half moon', 'Leaf'];
      function shapeOf(kind, w, d, r, step) {
        var a = w / 2, b = d / 2, i, V = [], q;
        if (kind === 1 || kind === 2) { q = kind === 1 ? 3.6 : 2; for (i = 0; i < 96; i++) { var t = i / 96 * TAU, c = Math.cos(t), s = Math.sin(t); V.push([a * Math.sign(c) * Math.pow(Math.abs(c), 2 / q), b * Math.sign(s) * Math.pow(Math.abs(s), 2 / q)]); } return contour(resample(V, step)); }
        if (kind === 3) { q = Math.min(a, b); return soft(a > b ? [[-(a - q), 0], [a - q, 0]] : a < b ? [[0, -(b - q)], [0, b - q]] : [[0, 0]], q, step); }
        if (kind === 4) { V = [[-a, 0], [-a * 0.5, -b], [a * 0.5, -b], [a, 0], [a * 0.5, b], [-a * 0.5, b]]; return rounded(V, r, step); }
        if (kind === 5) { q = Math.min(a, b) * 0.58; V = [[-a + q, -b], [a - q, -b], [a, -b + q], [a, b - q], [a - q, b], [-a + q, b], [-a, b - q], [-a, -b + q]]; return rounded(V, r, step); }
        if (kind === 6) { for (i = 0; i <= 40; i++) V.push([a * Math.cos(i / 40 * Math.PI + Math.PI), b + d * Math.sin(i / 40 * Math.PI + Math.PI)]); return rounded(V, r, step); }
        if (kind === 7) { q = (a * a - b * b) / (2 * b); var R = Math.hypot(a, q), w0 = Math.atan2(q, a); if (b >= a * 0.98) return shapeOf(2, w, d, r, step); for (i = 0; i < 30; i++) V.push([R * Math.cos(lerp(Math.PI + w0, TAU - w0, i / 30)), q + R * Math.sin(lerp(Math.PI + w0, TAU - w0, i / 30))]); for (i = 0; i < 30; i++) V.push([R * Math.cos(lerp(w0, Math.PI - w0, i / 30)), -q + R * Math.sin(lerp(w0, Math.PI - w0, i / 30))]); return rounded(tidy(V), r, step); }
        return rounded(rect(w, d), r, step);
      }
      function resample(V, step) { // evenly spaced points on a closed smooth outline
        var S = [0], n = V.length, i, j = 0, o = [];
        for (i = 0; i < n; i++) S.push(S[i] + Math.hypot(V[(i + 1) % n][0] - V[i][0], V[(i + 1) % n][1] - V[i][1]));
        var m = Math.max(48, Math.round(S[n] / step));
        for (i = 0; i < m; i++) { var s = S[n] * i / m; while (S[j + 1] < s) j++; var t = (s - S[j]) / (S[j + 1] - S[j]), a = V[j], b = V[(j + 1) % n]; o.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t)]); }
        return o;
      }

      // ---- Words ---- A name is kept in twelve hidden number settings (t0..t11), so looks, undo and the Workshop carry it like any other setting.
      var NAME_LEN = 12;
      function readName(p) { var s = ''; for (var i = 0; i < NAME_LEN; i++) { var c = Math.round(p['t' + i] || 0); if (!c) break; s += LETTER_CHARS[c - 1] || ' '; } return s.replace(/\s+$/, ''); }
      function plainLetters(s) { return String(s).replace(/ß/g, 'ss').replace(/[æÆ]/g, 'ae').replace(/[œŒ]/g, 'oe').replace(/[øØ]/g, 'o').replace(/[łŁ]/g, 'l').replace(/[đĐ]/g, 'd').normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } // é becomes e: these alphabets have no accents
      function nameValues(s) { s = plainLetters(s); var v = {}; for (var i = 0; i < NAME_LEN; i++) { var c = i < s.length ? LETTER_CHARS.indexOf(s[i]) : -2; v['t' + i] = c >= 0 ? c + 1 : c === -1 ? LETTER_CHARS.length + 1 : 0; } return v; }
      function words(text, font, h, maxW) { // { f, w, h } a flat outline centred on 0, cap height h or smaller to fit maxW
        var k = h / 100, x = 0, loops = [], lo = 1e9, hi = -1e9;
        text.split('').forEach(function (ch) {
          var g = LETTERS[font][LETTER_CHARS.indexOf(ch)];
          if (!g) { x += 38; return; }
          g.slice(1).forEach(function (l) { loops.push(l.map(function (v, i) { if (i % 2) return v; lo = Math.min(lo, v + x); hi = Math.max(hi, v + x); return v + x; })); });
          x += g[0];
        });
        if (!loops.length) return null;
        if ((hi - lo) * k > maxW) k = maxW / (hi - lo);
        var f = manyLoops(loops), m = (lo + hi) / 2;
        var g = function (a, b) { return f(a / k + m, b / k + 50) * k; }; g.exact = true;
        return { f: g, w: (hi - lo) * k, h: 100 * k };
      }
      function manyLoops(loops) { // distance to closed loops with holes, skipping loops that are too far away to matter
        var box = loops.map(function (p) { var b = [1e9, 1e9, -1e9, -1e9]; for (var i = 0; i < p.length; i += 2) { b[0] = Math.min(b[0], p[i]); b[1] = Math.min(b[1], p[i + 1]); b[2] = Math.max(b[2], p[i]); b[3] = Math.max(b[3], p[i + 1]); } return b; });
        return function (x, y) {
          var d = 1e12, inside = false;
          for (var l = 0; l < loops.length; l++) {
            var b = box[l], gx = Math.max(b[0] - x, 0, x - b[2]), gy = Math.max(b[1] - y, 0, y - b[3]);
            if (gx * gx + gy * gy > d) continue;
            var p = loops[l], n = p.length;
            for (var i = 0, j = n - 2; i < n; j = i, i += 2) {
              var ex = p[j] - p[i], ey = p[j + 1] - p[i + 1], wx = x - p[i], wy = y - p[i + 1], q = ex * ex + ey * ey;
              if (!q) continue;
              var t = clamp((wx * ex + wy * ey) / q, 0, 1), e = Math.pow(wx - ex * t, 2) + Math.pow(wy - ey * t, 2);
              if (e < d) d = e;
              if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
            }
          }
          return inside ? -Math.sqrt(d) : Math.sqrt(d);
        };
      }
      var PLATES = ['None', 'Rounded', 'Pill', 'Ticket', 'Banner', 'Letters only'];
      // A name sign standing on a wall that faces +z at height y. o: { kind, text, font, h: letter height, room: [w, h], at: [x, y, z], draft }
      // Returns { plate, text }: lists of shells. Sloping edges, so it prints standing up.
      function signOn(o) {
        var out = { plate: [], text: [], w: 0, h: 0 };
        if (!o.kind || !o.text || o.room[0] < 20 || o.room[1] < 14) return out;
        var w = words(o.text, o.font, Math.min(o.h, o.room[1] - 9), o.room[0] - 12), a, b, f, c = o.draft ? 0.6 : 0.3;
        if (!w) return out;
        a = w.w / 2 + 6; b = w.h / 2 + 4.5; out.w = a * 2; out.h = b * 2;
        if (o.kind < 5) {
          f = o.kind === 2 ? box2(a, b, b - 0.1) : o.kind === 3 ? cut2(box2(a, b, 0.6), sym2(at2(disc2(2.4), a, 0))) : o.kind === 4 ? cut2(box2(a + 5, b, 0.4), sym2(poly2([[a + 5.1, -b * 0.7], [a + 5.1, b * 0.7], [a + 1.5, 0]]))) : box2(a, b, 2.5);
          out.plate.push(shift(prism(f, [-a - 6, -b], [a + 6, b], -1.6, 1.4, { cell: o.draft ? 1 : 0.5, low: 0, high: 1.4 }), o.at, 90, 0, 0));
        }
        out.text.push(shift(prism(w.f, [-w.w / 2, -w.h * 0.8], [w.w / 2, w.h * 0.9], o.kind < 5 ? 0.9 : -0.8, o.kind < 5 ? 2.3 : 1, { cell: c, low: 0, high: 0.35 }), o.at, 90, 0, 0));
        return out;
      }

      // Lays the pieces out on the print bed in rows. turn[bone]: [rx, ry, rz] for the ones that do not print the way they stand; only: these bones and nothing else
      function plateUp(M, turn, only, wide) {
        var B = {}, order = [], P = {}, x = 0, z = 0, deep = 0, rows = [[]], gap = 5;
        M.entries.forEach(function (e) {
          var t = turn[e.bone] ? shift(e.tris, [0, 0, 0], turn[e.bone][0], turn[e.bone][1], turn[e.bone][2]) : e.tris, b = B[e.bone];
          if (!b) { b = B[e.bone] = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; order.push(e.bone); }
          for (var i = 0; i < t.length; i++) { var c = i % 3; if (t[i] < b[c]) b[c] = t[i]; if (t[i] > b[c + 3]) b[c + 3] = t[i]; }
        });
        order.forEach(function (k) {
          if (only && only.indexOf(k) < 0) { P[k] = null; return; }
          var b = B[k], w = b[3] - b[0], d = b[5] - b[2], t = turn[k] || [0, 0, 0];
          if (x && x + w > (wide || 245)) { rows.push([]); z += deep + gap; x = deep = 0; }
          P[k] = [[x - b[0], -b[1], z - b[2]], t[0], t[1], t[2]]; rows[rows.length - 1].push(k); x += w + gap; deep = Math.max(deep, d);
        });
        rows.forEach(function (r) { var l = 1e9, h = -1e9; r.forEach(function (k) { l = Math.min(l, P[k][0][0] + B[k][0]); h = Math.max(h, P[k][0][0] + B[k][3]); }); r.forEach(function (k) { P[k][0][0] -= (l + h) / 2; P[k][0][2] -= (z + deep) / 2; }); });
        M.L.print = P;
      }

      // ---- Things that are only there for show, and that the fit test (fit.mjs) really puts in ----
      // tris: the object where it sits in use; out: the way it leaves, mm; press: mm it may push into the print (snap fits)
      function thing(name, color, tris, out, extra) { return Object.assign({ name: name, color: color, tris: tris, out: out || null }, extra); }
      function can(r, h, bevel) { var b = bevel || 0.8; return lathe([[r - b, 0], [r, b], [r, h - b], [r - b, h]], 40); } // standing on y = 0
      function brickOf(w, h, d, r) { var o = rounded(rect(w, d), Math.min(r || 3, w / 2 - 0.1, d / 2 - 0.1), 20, 0.3); return loft([o.push(0, -1), o.push(1, 0), o.push(h - 1, 0), o.push(h, -1)]); }

      // The biggest box up to w x d that stands in a pocket a x b with corner radius r and a floor rounded by k: { w, d, r, up: how high the round floor holds it }
      function sit(a, b, r, k, w, d) {
        w = Math.min(w, a - 3); d = Math.min(d, b - 3);
        for (var q = 0; q < 40; q++) {
          var e = Math.max(1, Math.min(5, w / 2 - 0.2, d / 2 - 0.2)), x = Math.max(0, r - (a - w) / 2 - e), y = Math.max(0, r - (b - d) / 2 - e), g = Math.min((a - w) / 2, (b - d) / 2, r - Math.hypot(x, y) - e);
          if (r < e || g > 0.6 || w < 8 || d < 5) break;
          w -= 0.5; d -= 0.5;
        }
        g = Math.max(0.4, Math.min(g, (a - w) / 2, (b - d) / 2));
        return { w: w, d: d, r: e, up: g < k ? k - Math.sqrt(k * k - (k - g) * (k - g)) : 0 };
      }

      // A remote control standing on y = 0 at (x, z), turned by a degrees, with its buttons
      function remoteAt(list, w, h, d, x, y, z, a, color) {
        list.push(thing('Remote', color, shift(brickOf(w, h, d, Math.min(5, d / 2 - 0.2)), [x, y, z], 0, a || 0, 0), [0, h + 20, 0], { g: 110 }));
        var b = [], q = Math.min(w / 5.2, 6.5);
        for (var j = 0; j < 6; j++) for (var i = -1; i <= 1; i++) if (j < 5 || !i) b.push(shift(can(q * (j === 5 ? 1.15 : 0.62), 1, 0.3), [i * q * 1.75, h - 14 - (5 - j) * q * 1.9, d / 2 - 0.2], 90, 0, 0));
        list.push(thing('Buttons', '#e9edf0', shift(merge(b), [x, y, z], 0, a || 0, 0), null, { deco: true }));
      }

      // Matching colour sets, the same for every organizer: [name, surface, main, trim, inside]
      var SETS = [['Scandi', 0, C.chalk, C.oak, C.oat], ['Terracotta', 1, C.terracotta, C.oat, C.rust], ['Midnight brass', 2, C.navy, C.brass, C.denim], ['Sage garden', 13, C.sage, C.chalk, C.forest], ['Candy', 3, C.blush, C.coral, C.chalk], ['Graphite', 7, C.graphite, C.teal, C.sky],
        ['Woven', 6, C.sand, C.walnut, C.oat], ['Honey', 5, C.butter, C.mustard, C.chalk], ['Lilac haze', 8, C.lilac, C.plum, C.chalk], ['Seaside', 12, C.seaglass, C.denim, C.chalk], ['Cabin', 9, C.walnut, C.sand, C.forest], ['Mermaid', 10, C.teal, C.seaglass, C.navy]];
      function set(i) { return { skin: SETS[i][1], cBody: SETS[i][2], cTrim: SETS[i][3], cIn: SETS[i][4] }; }
