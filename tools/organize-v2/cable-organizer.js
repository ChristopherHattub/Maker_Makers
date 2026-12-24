      // =======================================================================
      // Cable Organizer (source: tools/organize-v2/cable-organizer.js): six ways to keep cables where you want them. Every slot is the same snap seat (snapSlot in kit.js).
      // =======================================================================
      var TYPES = ['Desk pal', 'Desk edge clamp', 'Under-desk tray', 'Clip strip', 'Single clips', 'Cable winders'];
      var PALS = ['Block', 'Hill', 'Cloud', 'Cat', 'Sausage dog', 'Whale', 'Dino', 'Caterpillar', 'Skyline', 'Crown', 'Books'];
      var GRIDS = ['Solid', 'Honeycomb', 'Slats', 'Diamonds', 'Leaves', 'Raindrops'], ENDS = ['Closed ends', 'Open for plugs'], MOUNTS = ['Screws', 'Sticky tape'];
      var FEET = ['Circle', 'Square', 'Hexagon', 'Flower', 'Heart', 'Cloud', 'Star'], WINDERS = ['Dog bone', 'Flowers', 'Hearts', 'Stars', 'Hexagons', 'Candy', 'Fish'];
      function union2(l) { return function (u, v) { var d = 1e9; for (var i = 0; i < l.length; i++) d = Math.min(d, l[i](u, v)); return d; }; }
      function flower2(r) { return union2([disc2(r * 0.6)].concat([0, 1, 2, 3, 4, 5].map(function (i) { return at2(disc2(r * 0.36), r * 0.64 * Math.cos(i / 6 * TAU), r * 0.64 * Math.sin(i / 6 * TAU)); }))); }
      function star5(r) { var V = []; for (var i = 0; i < 10; i++) { var q = i % 2 ? r * 0.52 : r * 0.9; V.push([q * Math.cos(i / 10 * TAU + TAU / 4), q * Math.sin(i / 10 * TAU + TAU / 4)]); } var f = poly2(V); return function (u, v) { return f(u, v) - r * 0.1; }; }
      function footShape(i, r) {
        return i === 1 ? box2(r * 0.92, r * 0.92, 3) : i === 2 ? poly2(ngon(6, r * 1.06, 0)) : i === 3 ? flower2(r * 1.05) : i === 4 ? at2(heart2(r * 1.05), 0, 0) : i === 5 ? union2([at2(disc2(r * 0.62), -r * 0.5, -r * 0.1), at2(disc2(r * 0.72), r * 0.1, r * 0.25), at2(disc2(r * 0.55), r * 0.62, -r * 0.15), at2(box2(r * 0.7, r * 0.35, 2), 0, -r * 0.35)]) : i === 6 ? star5(r * 1.2) : disc2(r);
      }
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
      // A figure to cut slots into: { f, x0, x1, deco: [[color, f, lo, hi]] }. n slots at pitch s around 0, h high; heads and tails stand beside the slots.
      function palOf(kind, n, s, h, solid) { // solid: no arch between the legs, for a name plate
        var a = n * s / 2 + 2, l = [], x0 = -a, x1 = a, deco = [], i, r;
        function add(f) { l.push(f); }
        function box(u0, u1, v0, v1, q) { return at2(box2((u1 - u0) / 2, (v1 - v0) / 2, q || 0.5), (u0 + u1) / 2, (v0 + v1) / 2); }
        function mark(c, f, lo, hi) { deco.push([c, f, lo, hi]); }
        function dot(c, u, v, q) { mark(c, at2(disc2(q), u, v), [u - q - 1, v - q - 1], [u + q + 1, v + q + 1]); }
        function gate(k) { k = Math.max(5, Math.min(k, a * 0.4)); return solid || a < 22 ? function () { return 9; } : poly2([[-k, -5], [k, -5], [k, 0], [0, k * 1.05], [-k, 0]]); }
        function tri(u, v, w, t) { return poly2([[u - w, v], [u + w, v], [u, v + t]]); }
        if (kind === 1) { r = Math.max(h * 0.5, 14); x0 -= r; x1 += r; var ea = a + r; add(function (u, v) { return (Math.pow(Math.pow(Math.abs(u) / ea, 3) + Math.pow(Math.max(v, 0) / h, 3), 1 / 3) - 1) * h * 0.9; }); }
        else if (kind === 2) { r = h * 0.42; add(box(-a - r * 0.4, a + r * 0.4, -5, h * 0.6, 4)); for (i = 0; i <= n; i++) add(at2(disc2(Math.max(s * 0.56, h * 0.26)), (i - n / 2) * s, h - Math.max(s * 0.56, h * 0.26) + (i % 2 ? 0 : -h * 0.05))); add(at2(disc2(r), -a - r * 0.2, r * 0.7)); add(at2(disc2(r * 0.9), a + r * 0.3, r * 0.62)); x0 -= r * 1.3; x1 += r * 1.3; }
        else if (kind === 3) { // cat
          r = Math.max(h * 0.36, 11); var cx = -a - r * 0.75, cy = Math.max(h * 0.62, r * 0.75);
          add(box(-a - r * 1.2, a + 3, -8, h * 0.98, 7)); add(at2(disc2(r), cx, cy)); add(box(cx - r * 0.72, cx + r, -6, cy, 3)); add(tri(cx - r * 0.55, cy + r * 0.28, r * 0.4, r * 1.2)); add(tri(cx + r * 0.55, cy + r * 0.28, r * 0.4, r * 1.2));
          add(poly2([[a - 2, -1], [a + r * 0.9, -1], [a + r * 0.9, h * 0.5], [a + r * 0.9 + 4, h * 0.5 + 6], [a + r * 0.9 + 3, h * 1.05], [a + r * 0.9 - 3, h * 1.05], [a + r * 0.4, h * 0.42], [a - 2, h * 0.3]]));
          dot('in', cx - r * 0.4, cy + r * 0.12, r * 0.14); dot('in', cx + r * 0.4, cy + r * 0.12, r * 0.14); mark('trim', at2(tri(0, 0, r * 0.16, -r * 0.16), cx, cy - r * 0.12), [cx - r * 0.3, cy - r * 0.4], [cx + r * 0.3, cy + r * 0.1]);
          x0 = cx - r; x1 = a + r + 5;
        } else if (kind === 4) { // sausage dog: head low in front, short legs with pointed arches between them
          r = Math.max(h * 0.27, 9); cx = -a - r * 0.9; cy = h * 0.72;
          var body = box(-a - r * 0.5, a + r * 0.4, -8, h, Math.min(10, h * 0.25));
          add(cut2(body, gate(h * 0.24))); add(at2(disc2(r), cx, cy)); add(poly2([[cx - r * 1.5, cy - r * 0.35], [cx, cy - r * 2.05], [cx + r, cy - r * 2], [cx + r, cy + r * 0.3], [cx - r * 1.35, cy + r * 0.25]])); add(poly2([[cx, -1], [-a + 4, -1], [-a + 4, h * 0.6], [cx, cy - r * 1.9]]));
          add(poly2([[a - 2, h * 0.98 - r * 1.75], [a, h * 0.98 - r * 1.75], [a + r * 1.7, h * 1.02], [a + r * 1.25, h * 1.1], [a, h * 0.92]]));
          mark('trim', at2(function (u, v) { return (Math.hypot(u / 0.62, v) - 1) * r * 0.42; }, cx + r * 0.62, cy - r * 0.1, 8, r * 0.85), [cx - r, cy - r * 1.4], [cx + r * 1.6, cy + r * 1.1]); dot('in', cx - r * 0.25, cy + r * 0.3, r * 0.15); dot('in', cx - r * 1.38, cy + r * 0.02, r * 0.17);
          x0 = cx - r * 1.7; x1 = a + r * 1.9;
        } else if (kind === 5) { // whale
          r = h * 0.62; add(box(-a - 3, a + 3, -9, h, 8)); add(at2(disc2(r), -a - 1, r * 0.6)); add(box(-a, 0, h * 0.4, h, 0.5)); add(poly2([[a, -1], [a + r * 0.55, -1], [a + r * 1.15, h * 0.6], [a + r * 0.85, h * 0.8], [a, h * 0.85]]));
          var fx = a + r * 0.88, fy = h * 0.6; add(poly2([[fx - 1.5, fy], [fx + 1.5, fy], [fx + r * 0.62, fy + r * 0.6], [fx + r * 0.5, fy + r * 0.84], [fx, fy + r * 0.52], [fx - r * 0.5, fy + r * 0.84], [fx - r * 0.62, fy + r * 0.6]]));
          dot('in', -a - r * 0.3, r * 0.75, h * 0.045 + 0.6); mark('trim', cut2(union2(l.slice()), function (u, v) { return v - h * 0.27 - 2 * Math.sin(u / 9); }), [-a - r - 2, 0.5], [a + r * 1.3, h * 0.27 + 3]);
          x0 = -a - r - 2; x1 = a + r * 1.7;
        } else if (kind === 6) { // dino: plates between the slots
          r = Math.max(h * 0.2, 7); add(cut2(box(-a - 2, a + 2, -8, h * 0.86, 9), gate(h * 0.2)));
          cx = -a - r * 1.5; cy = h * 0.62; add(at2(disc2(r), cx, cy)); add(poly2([[cx - r * 1.2, cy - r * 0.4], [cx + r * 0.4, cy - r * 2.1], [cx + r * 0.4, -1], [-a + 3, -1], [-a + 3, h * 0.8], [cx, cy + r * 0.9], [cx - r * 1.2, cy + r * 0.25]]));
          add(poly2([[a - 3, -1], [a + r * 3.4, -1], [a + r * 4.2, h * 0.17], [a + r * 1.8, h * 0.32], [a - 3, h * 0.8]])); dot('in', cx - r * 0.15, cy + r * 0.3, r * 0.19);
          for (i = 0; i <= n; i++) { var w = Math.min(s * 0.42, 9), pu = (i - n / 2) * s, top = h * 0.8, f = poly2([[pu - w, top - 6], [pu + w, top - 6], [pu + w, top + 2], [pu, h * 1.12], [pu - w, top + 2]]); add(f); mark('trim', f, [pu - w - 1, top - 7], [pu + w + 1, h * 1.12 + 1]); }
          x0 = cx - r * 1.4; x1 = a + r * 4.4;
        } else if (kind === 7) { // caterpillar
          for (i = 0; i <= n; i++) { r = Math.max(s * 0.6, h * 0.4); pu = (i - n / 2) * s; add(at2(box2(s * 0.56, h / 2 + 4, Math.min(s * 0.5, 9)), pu, h / 2 - 4)); if (i % 2) mark('trim', cut2(at2(box2(s * 0.56 - 1, h / 2 + 3, Math.min(s * 0.48, 8)), pu, h / 2 - 4), function (u, v) { return v - h * 0.2; }), [pu - s, 1], [pu + s, h * 0.24]); }
          r = Math.max(h * 0.34, 10); cx = -a - r * 0.6; cy = r * 0.7 + h * 0.18; add(at2(disc2(r), cx, cy)); add(poly2([[cx - r * 0.7, -1], [cx + r, -1], [cx + r, cy], [cx - r * 0.71, cy - r * 0.7]]));
          [-0.45, 0.35].forEach(function (q) { add(rod2([cx + q * r * 0.6, cy], [cx + q * r * 1.6, cy + r * 1.5], 1.8, 1.6)); add(at2(disc2(2.2), cx + q * r * 1.62, cy + r * 1.55)); });
          dot('in', cx - r * 0.4, cy + r * 0.15, r * 0.13); dot('in', cx + r * 0.3, cy + r * 0.15, r * 0.13); mark('trim', cut2(at2(ring2(r * 0.42, r * 0.07), cx - r * 0.05, cy), function (u, v) { return v - cy + r * 0.18; }), [cx - r, cy - r], [cx + r, cy]); x0 = cx - r - 4; x1 = a + s * 0.2;
        } else if (kind === 8) { // skyline
          add(box(x0 -= 9, x1 += 9, -4, h * 0.45, 0.5));
          for (i = -1; i <= n + 1; i++) { pu = clamp((i - n / 2) * s, x0 + 4.5, x1 - 4.5); w = i < 0 || i > n ? 4.5 : s * 0.5; top = h * (1 + 0.2 * (hash2(i + 9, n, 5) - 0.4)); add(box(pu - w, pu + w, -4, top, 0.3)); if (hash2(i + 9, 3, 1) > 0.55) add(tri(pu, top - 0.5, w * 0.8, w * 0.9)); }
          var gx = Math.max(5, s / 3); mark('trim', cut2(function (u, v) { var p = u - Math.round(u / gx) * gx, q = v - 4 - Math.round((v - 4) / 6.5) * 6.5; return Math.max(Math.abs(p) - 1.1, Math.abs(q) - 1.5, 5 - v, v - h * 0.42); }, function () { return 1; }), [x0 + 2.5, 3], [x1 - 2.5, h * 0.42]);
        } else if (kind === 9) { // crown
          add(box(x0 -= 3, x1 += 3, -4, h * 0.6, 0.5)); for (i = 0; i <= n; i++) { pu = (i - n / 2) * s; var pk = Math.max(pu - s * 0.5, x0), pq = Math.min(pu + s * 0.5, x1); add(poly2([[pk, h * 0.55], [pq, h * 0.55], [pq, h * 0.75], [pu + 2, h * 1.02], [pu - 2, h * 1.02], [pk, h * 0.75]])); add(at2(disc2(3.1), pu, h * 1.04)); if (i % 2 === 0) dot('in', pu, h * 0.3, 2.6); }
          mark('trim', box(x0, x1, 0.6, h * 0.12, 0.3), [x0, 0], [x1, h * 0.14]); mark('trim', box(x0, x1, h * 0.44, h * 0.54, 0.3), [x0, h * 0.4], [x1, h * 0.56]);
        } else if (kind === 10) { // books
          for (i = 0; i <= n; i++) { pu = (i - n / 2) * s; top = h * (1 + 0.1 * (hash2(i, n, 8) - 0.5)); add(box(pu - s * 0.5 - 0.1, pu + s * 0.5 + 0.1, -4, top, 1.2)); mark(i % 2 ? 'in' : 'trim', box(pu - s * 0.5 + 1, pu + s * 0.5 - 1, h * 0.12, h * 0.19, 0.3), [pu - s, h * 0.1], [pu + s, h * 0.2]); mark(i % 2 ? 'in' : 'trim', box(pu - s * 0.5 + 1, pu + s * 0.5 - 1, h * 0.25, h * 0.32, 0.3), [pu - s, h * 0.22], [pu + s, h * 0.33]); }
          x0 -= s * 0.4; x1 += s * 0.4;
        } else { add(box(x0 -= 4, x1 += 4, -10, h, Math.min(8, h * 0.25))); }
        return { f: union2(l), x0: x0 - 3, x1: x1 + 3, deco: deco };
      }
      function buildCables(p, draft) {
        var M = new Model(), body = tint(p.cBody, C.chalk), trim = tint(p.cTrim, C.oak), inner = tint(p.cIn, C.oat), things = [], checks = [], d = p.cable + 0.3, mouth = d * (1 - p.grip / 100), n = p.slots, pitch = Math.max(p.gap, 3) + d, cell = draft ? 0.7 : 0.35, i, j;
        var deep = d * 1.75 + 1.5, need = deep + 6;
        function slot(top) { return snapSlot(d, mouth, deep); }
        function cable(x, y, z, len, out) { var c = COLORS[[C.graphite, C.coral, C.denim, C.mustard, C.plum][things.length % 5]][1], at = [x, y + d / 2, z - len / 2]; things.push(thing('Cable', c, shift(can(p.cable / 2, len, 0.4), at, 90, 0, 0), out || [0, 40, 0], { slim: shift(can(mouth / 2 - 0.12, len, 0.2), at, 90, 0, 0) })); }
        function figure(bone, T, zf, floor) { // a pal with its slots, T thick, its front face at z = zf. Returns the seats
          var h = Math.max(p.hgt, need + floor), P = palOf(p.pal, n, pitch, h, p.sign > 0), seats = [], cuts = [];
          for (var i = 0; i < n; i++) {
            var x = (i - (n - 1) / 2) * pitch, top = [-1, 1].map(function (s) { for (var v = h * 1.3; v > 0; v -= 0.25) if (P.f(x + s * (mouth / 2 + 0.8), v) < 0) return v; return 0; }), y = Math.max(floor + 3, Math.min(top[0], top[1]) - deep);
            seats.push([x, y]); cuts.push(at2(slot(), x, y));
          }
          var all = union2(cuts), g = cut2(P.f, all), full = function (u, v) { return Math.max(g(u, v), -v); };
          return { f: full, P: P, seats: seats, h: h, cuts: all, deco: function (z) { P.deco.forEach(function (q) { var f = q[1]; M.add('face', bone, q[0] === 'in' ? inner : trim, shift(prism(function (u, v) { return Math.max(f(u, v), g(u, v) + 0.7, 0.6 - v); }, q[2], q[3], -0.8, 0.8, { cell: cell, low: 0, high: 0.8 }), [0, 0, z], 90, 0, 0)); }); } };
        }
        function words2(w, h, at) { if (!p.sign) return; var s = signOn({ kind: p.sign, text: readName(p), font: p.font, h: p.signH, room: [w, h], at: at, draft: draft }); M.add('plate', 'main', trim, s.plate).add('text', 'main', p.sign < 5 ? inner : trim, s.text); }
        if (p.type === 0) {
          var T = p.thick, F = figure('main', T, T / 2, 0), low = Math.min.apply(null, F.seats.map(function (s) { return s[1]; }));
          M.add('body', 'main', body, upright(prism(F.f, [F.P.x0, -1], [F.P.x1, F.h * 1.4], -T / 2, T / 2, { cell: cell, low: 0.5, high: 0.5 })));
          F.deco(T / 2); words2(n * pitch, low - 1, [0, low / 2 + 0.5, T / 2]);
          F.seats.forEach(function (s) { cable(s[0], s[1], 0, T + 26); });
        } else if (p.type === 1) { // one plate with two arms; it prints lying on its front, arms up
          var tp = p.plate, D = p.desk, L = p.arm, ta = 5, give = Math.min(p.pinch, 2 * 0.007 * L * L / (1.5 * ta)), dl = give / 2, G = figure('main', tp, tp, ta + 1), W = Math.max(n * pitch + 4, 26), dn = D + 10;
          var foot = at2(box2(W / 2, (dn + 12) / 2, 4), 0, (12 - dn) / 2), whole = cut2(function (u, v) { return Math.min(v > -0.5 ? Math.max(G.P.f(u, v), -v) : 9, foot(u, v)); }, G.cuts);
          M.add('body', 'main', body, shift(upright(prism(whole, [Math.min(G.P.x0, -W / 2 - 1), -dn - 1], [Math.max(G.P.x1, W / 2 + 1), G.h * 1.4], -tp / 2, tp / 2, { cell: cell, low: 0.6, high: 0.6 })), [0, 0, tp / 2]));
          var arms = union2([poly2([[-1.5, 0], [2, 0], [L - 2, -dl], [L, 1.5 - dl], [L, 3 - dl], [L - 1, ta * 0.8 - dl], [6, ta], [0, ta + 5], [-1.5, ta + 5]].reverse()), poly2([[-1.5, -D], [2, -D], [L - 2, -D + dl], [L, -D + dl - 1.5], [L, -D + dl - 3], [L - 1, -D + dl - ta * 0.85], [9, -D - ta], [0, -D - 9.6], [-1.5, -D - 9.6]])]);
          var lowSeat = Math.min.apply(null, G.seats.map(function (s) { return s[1]; })); // the upper arm stays below the cables
          M.add('arms', 'main', trim, edgewise(prism(function (u, v) { return Math.max(arms(u, v), v - lowSeat + 0.6); }, [-2, -D - 12], [L + 1, 14], -W / 2 + 3, W / 2 - 3, { cell: cell, low: 0.8, high: 0.8 })));
          G.seats.forEach(function (s) { cable(s[0], s[1], 0, 70); });
          things.push(thing('Desk', COLORS[C.oak][1], shift(brickOf(W + 90, D - 0.1, 70, 1), [0, -D + 0.05, -35.05]), null, { press: give, touch: W * L * 0.6 + 40 }));
          var strain = 1.5 * ta * dl / (L * L) * 100; checks.push(['clamp arms bend by', strain <= 0.8, strain.toFixed(2) + '% (up to 0.8% is safe for PLA across the layers)']);
          M.L.fixed = true; M.L.print = { main: [[0, tp, 0], 90, 0, 0] };
        } else if (p.type === 2) { // hangs open side up from four screw posts, so nothing can fall out
          var Lt = p.trayL, Wt = p.trayW, wt = 2.6, Ht = Math.max(p.trayH, deep + 8), Hc = Ht + p.air;
          function holes(f, a, b, x, y) { var g = gridOf(p.grid, p.gridA, a, b); return g ? cut2(f, at2(g, x, y)) : f; }
          M.add('floor', 'main', trim, prism(holes(box2(Lt / 2, Wt / 2, 4), Lt / 2 - 8, Wt / 2 - 8, 0, 0), [-Lt / 2, -Wt / 2], [Lt / 2, Wt / 2], 0, 2.6, { cell: cell * 1.3, low: 0.4, high: 0.4 }));
          var Lr = Lt - 36, step = Lr / n, tray = []; // the slots stay between the posts
          if (step < d + 4) { n = Math.max(1, Math.floor(Lr / (d + 4))); step = Lr / n; }
          var cutsT = union2(Array.apply(null, Array(n)).map(function (q, i) { return at2(slot(), (i + 0.5) * step - Lr / 2, Ht - deep); })), plain = at2(box2(Lt / 2, Ht / 2, 1), 0, Ht / 2), open = Ht - deep - 4;
          [1, -1].forEach(function (s) { var g = s > 0 && p.sign ? plain : holes(plain, Lt / 2 - 14, (open - 5) / 2, 0, (open + 5) / 2); tray.push(shift(upright(prism(cut2(g, cutsT), [-Lt / 2, 0], [Lt / 2, Ht], -wt / 2, wt / 2, { cell: cell, low: 0.5, high: 0.5 })), [0, 0, s * (Wt - wt) / 2])); });
          var side = at2(box2(Wt / 2 - 0.4, Ht / 2, 1), 0, Ht / 2), wide = Math.min(Wt / 2 - 9, 34), end = p.ends ? cut2(side, at2(box2(wide, Ht, 6), 0, Ht + 7)) : holes(side, Wt / 2 - 9, (Ht - 11) / 2, 0, Ht / 2);
          [1, -1].forEach(function (s) { tray.push(edgewise(prism(end, [-Wt / 2, 0], [Wt / 2, Ht], -wt / 2, wt / 2, { cell: cell, low: 0.5, high: 0.5 }), s * (Lt - wt) / 2)); });
          M.add('body', 'main', body, tray);
          M.add('posts', 'main', trim, [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(function (q) { // the screw goes in from below: a long hole for the head, closed by a 45 degree cone
            var o = moved(soft([[0, 0]], 7, 1), q[0] * (Lt / 2 - 9), q[1] * (Wt / 2 + 4.6)), h = moved(soft([[0, 0]], p.screw / 2 + 0.25, 0.6), q[0] * (Lt / 2 - 9), q[1] * (Wt / 2 + 4.6)), k = Math.min(p.screw * 0.5 + 0.5, 3.4);
            return block([o.push(0, -0.6), o.push(0.6, 0), o.push(Hc - 0.6, 0), o.push(Hc, -0.6)], [{ rings: [h.push(Hc, 0), h.push(Hc - 3.5, 0), h.push(Hc - 3.5 - k, k), h.push(0, k)], through: true }]);
          }));
          words2(Lt - 50, Ht - deep - 1, [0, (Ht - deep) / 2 + 0.5, Wt / 2]);
          for (i = 0; i < n; i += Math.max(1, Math.floor(n / 4))) cable((i + 0.5) * step - Lr / 2, Ht - deep, 0, Wt + 40);
          var sh = Math.min(32, Ht - deep - 4); if (sh > 14) things.push(thing('Power strip', COLORS[C.chalk][1], shift(brickOf(Lt * 0.7, sh, Math.min(Wt - 14, 52), 5), [0, 2.7, 0]), [0, 80, 0]));
          M.L.fixed = true;
        } else if (p.type === 3 || p.type === 4) {
          var wall = Math.max(2, Math.min(3.2, 1.6 + d * 0.12)), r = d / 2, base = 2.8, Tc = p.clipT, hTop = Math.min(deep, d * 1.35 + 1.5), sl = snapSlot(d, mouth, hTop);
          var clip = function (u, v) { v -= base; return cut2(function (a, b) { return Math.max(Math.min(Math.hypot(a, b - r) - r - wall, Math.max(Math.abs(a) - r - wall, b - r, -b - 1.2)), b - hTop, -b - 1.2); }, sl)(u, v); };
          function oneClip(x, z) { return shift(upright(prism(clip, [-r - wall - 1, 0], [r + wall + 1, base + hTop + 1], -Tc / 2, Tc / 2, { cell: cell, low: 0.5, high: 0.5 })), [x, 0, z]); }
          if (p.type === 3) {
            var st = Math.max(pitch, d + 2 * wall + 2), ends = p.mount ? 4 : 17, Ls = n * st + 2 * ends, Ws = Tc + 6, bar = rounded(rect(Ls, Ws), Ws / 2 - 0.5, 1), hs = [];
            if (!p.mount) [-1, 1].forEach(function (s) { var h = moved(soft([[0, 0]], p.screw / 2 + 0.25, 0.6), s * (Ls / 2 - 8), 0), k = Math.min(p.screw * 0.5, base - 0.8, Ws / 2 - p.screw / 2 - 1.6); hs.push({ rings: [h.push(base, k), h.push(base - k, 0), h.push(0, 0)], through: true }); });
            M.add('strip', 'main', trim, block([bar.push(0, -0.5), bar.push(0.5, 0), bar.push(base - 0.6, 0), bar.push(base, -0.6)], hs)); var cl = [];
            for (i = 0; i < n; i++) { cl.push(oneClip((i - (n - 1) / 2) * st, 0)); cable((i - (n - 1) / 2) * st, base, 0, 60); }
            M.add('body', 'main', body, cl);
          } else {
            var R = Math.max(r + wall + 4, Tc / 2 + 4, 10), cols = Math.ceil(Math.sqrt(n)), rows = Math.ceil(n / cols), gap = R * 2.5 + 4;
            for (i = 0; i < n; i++) {
              var x = (i % cols - (cols - 1) / 2) * gap, z = (Math.floor(i / cols) - (rows - 1) / 2) * gap, one = 'clip' + i;
              M.add('strip', one, trim, shift(keep('clipfoot' + [p.foot, R, cell], function () { return prism(footShape(p.foot, R), [-R * 1.35, -R * 1.35], [R * 1.35, R * 1.35], 0, base, { cell: cell, low: 0.4, high: 0.7 }); }), [x, 0, z])); M.add('body', one, body, oneClip(x, z)); if (i % 2 === 0) { cable(x, base, z, R * 2 + 8); things[things.length - 1].bone = one; }
            }
          }
          M.L.fixed = true;
        } else {
          var Tw = p.flatT, hn = Math.max(p.neck / 2, 5), Rw = Math.max(p.wing / 2, d * 1.1 + 5, hn + 3), Lw = p.coil, cu = Lw / 2 + Rw * 0.72, k = p.winder, g0 = k === 1 ? flower2(Rw * 1.05) : k === 2 ? heart2(Rw * 1.08) : k === 3 ? star5(Rw * 1.25) : k === 4 ? poly2(ngon(6, Rw * 1.12, 0)) : k === 5 ? poly2([[-Rw * 0.95, -Rw * 0.35], [Rw * 0.8, -Rw], [Rw * 0.8, Rw], [-Rw * 0.95, Rw * 0.35]]) : k === 6 ? null : sym0(at2(disc2(Rw * 0.62), 0, Rw * 0.42)), right = at2(g0 || poly2([[-Rw * 0.9, -4], [Rw * 0.75, -Rw], [Rw * 0.4, 0], [Rw * 0.75, Rw], [-Rw * 0.9, 4]]), cu, 0), left = g0 ? at2(k === 5 ? function (u, v) { return g0(-u, v); } : g0, -cu, 0) : at2(function (u, v) { return (Math.hypot(u / 1.25, v) - Rw) * 0.85; }, -cu - 1, 0), lob = at2(box2(Lw / 2 + 3, hn, 0.5), 0, 0);
          var nw = Math.min(n, 6), ex = Rw * (k === 6 ? 0.5 : 0.35), notch = union2([-1, 1].map(function (s) { return union2([at2(disc2(d / 2), s * (cu + ex * 0.4), 0), at2(box2(Rw, mouth / 2, 0.1), s * (cu + ex * 0.4 + Rw), 0), at2(poly2(s > 0 ? [[0, -mouth / 2], [6, -mouth / 2 - 6], [6, mouth / 2 + 6], [0, mouth / 2]] : [[0, mouth / 2], [-6, mouth / 2 + 6], [-6, -mouth / 2 - 6], [0, -mouth / 2]]), s * (edgeOf(s) - 1.6 * 1), 0)]); }));
          function edgeOf(s) { var f = s > 0 ? right : left; for (var u = Rw * 2.2; u > 0; u -= 0.25) if (f(s * (cu + u), mouth / 2 + 0.4) < 0) return cu + u; return cu; }
          var shape = cut2(union2([lob, right, left]), notch), gapZ = Rw * 2.35 + 4, mesh = prism(shape, [-cu - Rw * 1.5, -Rw * 1.4], [cu + Rw * 1.5, Rw * 1.4], 0, Tw, { cell: cell, low: 0.6, high: 0.8 });
          for (i = 0; i < nw; i++) {
            var cz = (i % 3 - (Math.min(nw, 3) - 1) / 2) * gapZ, ux = nw > 3 ? (i < 3 ? -1 : 1) * (cu + Rw * 1.35 + 3) : 0, b1 = 'w' + i;
            M.add('body', b1, i % 2 ? trim : body, shift(mesh, [ux, 0, cz]));
            if (k === 6) M.add('face', b1, inner, shift(prism(at2(disc2(1.7), -cu - Rw * 0.35, Rw * 0.42), [-cu - Rw, 0], [-cu + Rw, Rw], Tw - 0.8, Tw + 0.8, { cell: cell, low: 0, high: 0.6 }), [ux, 0, cz]));
            if (i % 2 === 0) { // a coil around the neck, only to look at
              var O = rounded(rect(Tw + 2, 2 * hn + 2), 2, 1.5), prof = [0, 1, 2, 3, 4, 5, 6, 7].map(function (q) { return [p.cable / 2 + p.cable / 2 * Math.cos(q / 8 * TAU) - 0.8, p.cable / 2 * Math.sin(q / 8 * TAU)]; }), coil = [], turns = Math.floor((Lw - 2) / p.cable);
              for (j = 0; j < turns; j++) coil.push(hoop(O, (j - (turns - 1) / 2) * p.cable, prof));
              if (coil.length) things.push(thing('Coil', COLORS[C.graphite][1], shift(shift(merge(coil), [0, 0, 0], 0, 0, 90), [ux, Tw / 2, cz]), null, { deco: true, bone: b1 }));
            }
          }
          M.L.fixed = true;
        }
        function sym0(f) { return function (u, v) { return f(u, Math.abs(v)); }; }
        if (!M.L.print) { M.L.print = {}; M.entries.forEach(function (e) { M.L.print[e.bone] = [[0, 0, 0]]; }); }
        M.L.things = things; M.L.checks = checks;
        return M;
      }
//#page
      function types() { var l = [].slice.call(arguments); return function (p) { return l.indexOf(p.type) >= 0; }; }
      window.MM_GENERATOR = organizePage({
        build: buildCables, code: 'MM-117', category: 'HOME // CABLES', title: 'Cable Organizer', fileName: 'Cable_Organizer', minFrame: 110, tilt: 18, view: [26, 22], name: 'CABLES', noSkin: true, noRim: true, plate: true, hint: 'Tap the organizer to make it hop',
        partNames: { body: 'Body', face: 'Details', arms: 'Clamp arms', floor: 'Tray floor', posts: 'Screw posts', strip: 'Base', plate: 'Name plate', text: 'Name' },
        parameters: [
          choice('Cables', 'type', 'Organizer', TYPES, 0), choice('Cables', 'pal', 'Shape', PALS, 4, { showIf: types(0, 1) }), slider('Cables', 'slots', 'Slots or pieces', '', 1, 8, 1, 4), slider('Cables', 'cable', 'Cable thickness', ' mm', 2, 14, 0.5, 5), slider('Cables', 'grip', 'Snap-in grip', '%', 0, 35, 1, 20), slider('Cables', 'gap', 'Space between slots', ' mm', 3, 24, 0.5, 8, { showIf: types(0, 1, 3) }),
          slider('Size', 'hgt', 'Height', ' mm', 16, 80, 1, 34, { showIf: types(0, 1) }), slider('Size', 'thick', 'Thickness (more is heavier and steadier)', ' mm', 12, 70, 1, 28, { showIf: types(0) }),
          slider('Desk clamp', 'desk', 'Desk thickness', ' mm', 10, 60, 0.5, 25, { showIf: types(1) }), slider('Desk clamp', 'arm', 'Arm length', ' mm', 20, 60, 1, 38, { showIf: types(1) }), slider('Desk clamp', 'pinch', 'Pinch', ' mm', 0, 3, 0.1, 1, { showIf: types(1) }), slider('Desk clamp', 'plate', 'Plate thickness', ' mm', 3, 8, 0.2, 5, { showIf: types(1) }),
          choice('Tray', 'grid', 'Cut-outs', GRIDS, 1, { showIf: types(2) }), choice('Tray', 'ends', 'Ends', ENDS, 1, { showIf: types(2) }), slider('Tray', 'trayL', 'Tray length', ' mm', 90, 250, 1, 190, { showIf: types(2) }), slider('Tray', 'trayW', 'Tray width', ' mm', 40, 150, 1, 74, { showIf: types(2) }), slider('Tray', 'trayH', 'Tray depth', ' mm', 20, 80, 1, 44, { showIf: types(2) }), slider('Tray', 'air', 'Gap under the desk', ' mm', 4, 40, 1, 14, { showIf: types(2) }), slider('Tray', 'gridA', 'Cut-out size', ' mm', 7, 24, 0.5, 13, { showIf: types(2) }),
          choice('Clips', 'mount', 'Fixing', MOUNTS, 0, { showIf: types(3) }), choice('Clips', 'foot', 'Foot', FEET, 3, { showIf: types(4) }), slider('Clips', 'clipT', 'Clip width', ' mm', 6, 24, 1, 10, { showIf: types(3, 4) }), slider('Clips', 'screw', 'Screw size', ' mm', 2.5, 5, 0.5, 4, { showIf: types(2, 3) }),
          choice('Winders', 'winder', 'Winder', WINDERS, 0, { showIf: types(5) }), slider('Winders', 'coil', 'Room for the coil', ' mm', 14, 80, 1, 30, { showIf: types(5) }), slider('Winders', 'neck', 'Neck height', ' mm', 10, 50, 1, 18, { showIf: types(5) }), slider('Winders', 'wing', 'End size', ' mm', 20, 70, 1, 36, { showIf: types(5) }), slider('Winders', 'flatT', 'Winder thickness', ' mm', 2.4, 8, 0.2, 4, { showIf: types(5) })
        ],
        looks: [
          look('Sausage dog', 10, { pal: 4 }), look('Cloud cables', 0, { pal: 2, cTrim: C.sky, cIn: C.denim }), look('Sleepy cat', 5, { pal: 3, slots: 3 }), look('Blue whale', 9, { pal: 5, cBody: C.denim, cTrim: C.chalk, cIn: C.navy, slots: 3, hgt: 38 }), look('Stego', 3, { pal: 6, cBody: C.sage, cTrim: C.terracotta }), look('Caterpillar', 7, { pal: 7, cBody: C.teal, cTrim: C.butter, slots: 5 }),
          look('Night skyline', 2, { pal: 8, slots: 5, hgt: 44 }), look('Book row', 6, { pal: 10, slots: 5, cBody: C.berry, cTrim: C.brass, cIn: C.oat, hgt: 40 }), look('Desk edge crown', 4, { type: 1, pal: 9, slots: 3, hgt: 30 }), look('Plain desk clamp', 5, { type: 1, pal: 0, slots: 4, hgt: 26 }), look('Honeycomb tray', 7, { type: 2, grid: 1, slots: 5 }), look('Leafy tray', 3, { type: 2, grid: 4, slots: 4, ends: 0, trayL: 160 }),
          look('Clip strip', 0, { type: 3, slots: 5 }), look('Flower clips', 4, { type: 4, foot: 3, slots: 6, cable: 4 }), look('Dog bone winders', 1, { type: 5, winder: 0, slots: 3, cable: 3.5 }), look('Fish winders', 11, { type: 5, winder: 6, slots: 4, cable: 3.5 })
        ],
        cats: [
          { key: 'type', label: 'Organizer', items: TYPES, with: { slots: 3, pal: 2 }, view: [28, 30] }, { key: 'pal', label: 'Shape', items: PALS, with: { slots: 3 }, view: [14, 12], show: types(0, 1) }, { key: 'grid', label: 'Cut-outs', items: GRIDS, with: { trayL: 110 }, view: [20, 40], show: types(2) }, { key: 'ends', label: 'Ends', items: ENDS, with: { trayL: 110 }, view: [60, 30], show: types(2) },
          { key: 'mount', label: 'Fixing', items: MOUNTS, with: { slots: 2 }, view: [16, 40], show: types(3) }, { key: 'foot', label: 'Foot', items: FEET, with: { slots: 1 }, view: [0, 60], show: types(4) }, { key: 'winder', label: 'Winder', items: WINDERS, with: { slots: 1 }, view: [0, 70], show: types(5) }
        ],
        flat: { type: 0, pal: 0, slots: 2, hgt: 40, cable: 3 }
      });
