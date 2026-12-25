      // =======================================================================
      // Spirograph Art Plate (source: tools/craft-v2/spirograph-plate.js): nested gear-toy curves raised on a plate. Every curve is drawn on a
      // fine grid and cut out as one clean shape, so it never crosses itself in the mesh. Flat on the bed, no supports.
      // =======================================================================
      var PLATES = ['Circle', 'Scallops', 'Hexagon', 'Star', 'Heart', 'Flower', 'Square', 'Cloud', 'Cat', 'Bear', 'Egg', 'Apple'];
      var CURVES = ['Wheel inside', 'Wheel outside', 'Rose', 'String star', 'Ripples', 'Loops on a heart', 'Loops on a square', 'Loops on a triangle', 'Butterfly', 'Ribbon knot'];
      var GROUNDS = ['Plain', 'Sun rays', 'Dots', 'Stars', 'Rings', 'Checks', 'Hearts'], BORDERS = ['Rim', 'Beads', 'Rope', 'Hearts', 'Dashes', 'None'], MOUNTS = ['Hanging hole', 'Two ribbon holes', 'Desk stand', 'Flat'];
      var MOODS = ['Candy', 'Night sky', 'Garden', 'Sunset', 'Ocean', 'Berry', 'Chalkboard', 'Rainbow', 'Gold leaf', 'Paper'];
      var MOOD_OWN = [ // plate, ground pattern, border, line 1, line 2, line 3
        [C.porcelain, C.blush, C.poppy, C.poppy, C.sky, C.honey], [C.navy, C.cobalt, C.brass, C.brass, C.porcelain, C.sky], [C.sage, C.linen, C.fern, C.fern, C.poppy, C.honey], [C.honey, C.terracotta, C.poppy, C.wine, C.poppy, C.snow], [C.sky, C.porcelain, C.cobalt, C.navy, C.teal, C.snow],
        [C.blush, C.lilac, C.plum, C.wine, C.plum, C.snow], [C.charcoal, C.slate, C.oak, C.snow, C.honey, C.blush], [C.snow, C.linen, C.charcoal, C.poppy, C.teal, C.plum], [C.charcoal, C.navy, C.brass, C.brass, C.honey, C.linen], [C.linen, C.porcelain, C.walnut, C.cobalt, C.terracotta, C.fern]
      ];
      function plateOf(p) { // { f: outline, r: radius left for the curve, y: middle of the curve }
        var R = p.size / 2, k = Math.round(p.shape), n = Math.round(p.points), c = p.corner / 100;
        function named(name, s, r, y) { return { f: drawnAs(name, R * s), r: R * r, y: R * y }; }
        switch (k) {
          case 1: var q = R * Math.sin(Math.PI / (n * 2)) * 1.12; return { f: or2(fan2(n * 2, at2(disc2(q), 0, R - q)), disc2((R - q) * Math.cos(Math.PI / n / 2) + q * 0.3)), r: (R - q) * 1.0 + q * 0.2, y: 0 };
          case 2: var a = R * 0.3 * c + 0.5; return { f: fat2(poly2(ngon(6, (R - a) / Math.cos(Math.PI / 6), 0)), a), r: R, y: 0 };
          case 3: var e = 3 + R * 0.08 * c, b = R * p.depth / 100; return { f: fat2(star2(n, R - e, Math.max(b - e * 0.6, R * 0.3)), e), r: b + e * 0.2, y: 0 };
          case 4: return { f: fat2(at2(heart2(R * 0.94), 0, 0), R * 0.05), r: R * 0.66, y: R * 0.08 };
          case 5: var m = Math.max(5, Math.min(n, 8)), w = R * Math.sin(Math.PI / m) / (1 + Math.sin(Math.PI / m)) * 1.06; return { f: or2(fan2(m, at2(disc2(w), 0, R - w)), disc2(R - w)), r: (R - w) + w * 0.42, y: 0 };
          case 6: return { f: box2(R, R, R * 0.6 * c + 0.6), r: R, y: 0 };
          case 7: return named('Cloud', 1.02, 0.44, 0.06);
          case 8: return named('Cat', 1.02, 0.78, -0.12);
          case 9: return named('Bear', 1.04, 0.8, -0.1);
          case 10: return named('Egg', 1, 0.72, -0.12);
          case 11: return named('Apple', 1.1, 0.68, -0.1);
        }
        return { f: disc2(R), r: R, y: 0 };
      }
      function gcd(a, b) { while (b) { var t = a % b; a = b; b = t; } return a; }
      // One closed curve inside a circle of radius 1. n: how often it repeats around, m: turns before it closes, pen: 0..1.
      function curvePoints(kind, ring, wheel, pen) {
        var out = [], g = gcd(ring, wheel), n = ring / g, m = wheel / g, i, t, N = clamp(Math.round(90 * n), 900, 7000), big = 0;
        function guide(f) { // loops along a closed line f(t)
          var l = clamp(Math.round(n), 5, 90), h = [], len = 0, j, k = 2400; for (j = 0; j <= k; j++) { h.push(f(j / k)); if (j) len += Math.hypot(h[j][0] - h[j - 1][0], h[j][1] - h[j - 1][1]); h[j].push(len); }
          var r = Math.min(0.42, len / l * (0.35 + pen * 0.9)); for (i = 0, j = 0; i < N; i++) { var s = i / N * len; while (h[j + 1][2] < s) j++; t = (s - h[j][2]) / (h[j + 1][2] - h[j][2]); var w = i / N * TAU * (l + 1); out.push([lerp(h[j][0], h[j + 1][0], t) + r * Math.cos(w), lerp(h[j][1], h[j + 1][1], t) - r * Math.sin(w)]); }
        }
        if (kind === 0 || kind === 1) { var d = kind ? ring + wheel : ring - wheel, k = d / wheel, q = pen * wheel; for (i = 0; i < N; i++) { t = i / N * TAU * m; out.push(kind ? [d * Math.cos(t) - q * Math.cos(k * t), d * Math.sin(t) - q * Math.sin(k * t)] : [d * Math.cos(t) + q * Math.cos(k * t), d * Math.sin(t) - q * Math.sin(k * t)]); } }
        else if (kind === 2) for (i = 0; i < N; i++) { t = i / N * TAU * m; var e = 1 - pen; out.push([(e + pen * Math.cos(n / m * t)) * Math.cos(t), (e + pen * Math.cos(n / m * t)) * Math.sin(t)]); }
        else if (kind === 3) { var hop = clamp(Math.round(n * (0.15 + 0.33 * pen)), 1, Math.floor((n - 1) / 2) || 1); while (gcd(n, hop) > 1) hop--; for (i = 0; i < n; i++) for (var u = 0; u < 24; u++) { var a = i * hop / n * TAU, b = (i + 1) * hop / n * TAU; out.push([lerp(Math.cos(a), Math.cos(b), u / 24), lerp(Math.sin(a), Math.sin(b), u / 24)]); } }
        else if (kind === 4) for (i = 0; i < N; i++) { t = i / N * TAU; out.push([(1 + 0.32 * pen * Math.cos(n * t)) * Math.cos(t), (1 + 0.32 * pen * Math.cos(n * t)) * Math.sin(t)]); }
        else if (kind === 5) guide(function (s) { var a = s * TAU, q = Math.sin(a); return [0.8 * q * q * q, 0.8 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a) + 2.5) / 16]; });
        else if (kind === 6 || kind === 7) { var v = kind === 6 ? 4 : 3; guide(function (s) { var a = s * TAU + Math.PI / 2 + Math.PI / 4 * (v === 4), w = TAU / v, b = ((a - Math.PI / 2 - (v === 4 ? Math.PI / 4 : 0)) % w + w) % w - w / 2, z = 0.5 / Math.max(Math.cos(b), 0.05); z = 0.86 * z / Math.pow(1 + Math.pow(z / 0.78, 8), 1 / 8); return [z * Math.cos(a), z * Math.sin(a)]; }); }
        else if (kind === 8) for (i = 0; i < 2600; i++) { t = i / 2600 * TAU * 6; e = Math.exp(Math.cos(t)) - (1 + pen) * Math.cos(4 * t) + Math.pow(Math.sin(t / 12), 5); out.push([Math.sin(t) * e, Math.cos(t) * e - 0.35]); }
        else for (i = 0; i < N; i++) { t = i / N * TAU; var z = clamp(n % 9 + 2, 2, 9); out.push([(1 + 0.45 * pen * Math.cos((2 * z + 1) * t / 1)) * Math.cos(2 * t), (1 + 0.45 * pen * Math.cos((2 * z + 1) * t)) * Math.sin(2 * t)]); }
        if (kind === 8) { var box = [9, 9, -9, -9]; out.forEach(function (q) { box = [Math.min(box[0], q[0]), Math.min(box[1], q[1]), Math.max(box[2], q[0]), Math.max(box[3], q[1])]; }); out = out.map(function (q) { return [q[0] - (box[0] + box[2]) / 2, q[1] - (box[1] + box[3]) / 2]; }); }
        out.forEach(function (q) { big = Math.max(big, Math.hypot(q[0], q[1])); });
        return out.map(function (q) { return [q[0] / big, q[1] / big]; });
      }
      function strokeField(pts, w, R, c) { // distance to a closed line, minus w: a ready grid that cutout() can look up
        var n = Math.ceil((2 * R + 4) / c) + 1, o = -(n - 1) / 2 * c, v = new Float32Array(n * n).fill(3), far = w + 2.2 * c;
        for (var i = 0; i < pts.length; i++) {
          var a = pts[i], b = pts[(i + 1) % pts.length], dx = b[0] - a[0], dy = b[1] - a[1], q = 1 / (dx * dx + dy * dy || 1), i0 = Math.max(0, Math.ceil((Math.min(a[0], b[0]) - far - o) / c)), i1 = Math.min(n - 1, Math.floor((Math.max(a[0], b[0]) + far - o) / c)), j0 = Math.max(0, Math.ceil((Math.min(a[1], b[1]) - far - o) / c)), j1 = Math.min(n - 1, Math.floor((Math.max(a[1], b[1]) + far - o) / c));
          for (var j = j0; j <= j1; j++) for (var k = i0; k <= i1; k++) { var x = o + k * c - a[0], y = o + j * c - a[1], t = clamp((x * dx + y * dy) * q, 0, 1), d = Math.hypot(x - dx * t, y - dy * t) - w; if (d < v[j * n + k]) v[j * n + k] = d; }
        }
        return function (x, y) { var a = clamp((x - o) / c, 0, n - 1.001), b = clamp((y - o) / c, 0, n - 1.001), i = a | 0, j = b | 0, p = j * n + i; a -= i; b -= j; return (v[p] * (1 - a) + v[p + 1] * a) * (1 - b) + (v[p + n] * (1 - a) + v[p + n + 1] * a) * b; };
      }
      function groundOf(k, R, y0) { // the pattern behind the curves
        var s = R * 0.2;
        function grid(f, d) { return function (x, y) { var j = Math.round(y / (d * 0.866)), o = (j & 1) * 0.5, i = Math.round(x / d - o); return f(x - (i + o) * d, y - j * d * 0.866); }; }
        if (k === 1) return function (x, y) { y -= y0; var q = Math.hypot(x, y); return Math.max((Math.abs(((Math.atan2(x, y) / TAU * 16) % 1 + 1) % 1 - 0.5) - 0.25) * TAU / 16 * q, R * 0.06 - q); };
        if (k === 2) return grid(disc2(s * 0.24), s);
        if (k === 3) return grid(star2(5, s * 0.36, s * 0.16), s * 1.3);
        if (k === 4) return function (x, y) { var q = Math.hypot(x, y - y0), w = R * 0.13; return Math.abs(q - (Math.floor(q / w / 2) + 0.5) * w * 2) - w / 2; };
        if (k === 5) return function (x, y) { var a = s * 0.8, i = Math.floor(x / a), j = Math.floor(y / a); return (i + j) & 1 ? 0.4 : Math.max(Math.abs(x - (i + 0.5) * a), Math.abs(y - (j + 0.5) * a)) - a / 2 + 0.06; };
        return grid(heart2(s * 0.3), s * 1.25);
      }
      function buildSpiro(p, draft) {
        var M = new Model(), S = plateOf(p), T = p.thick, E = p.size / 2 * 1.3, own = MOOD_OWN[Math.round(p.mood)], cell = draft ? 0.6 : 0.3, border = Math.round(p.border), W = border === 5 ? 0.8 : p.rimW, H = p.lineH, n = Math.round(p.layers), mount = Math.round(p.mount), i;
        var plate = tint(p.cPlate, own[0]), trim = tint(p.cBorder, own[2]), inks = [tint(p.cA, own[3]), tint(p.cB, own[4]), tint(p.cC, own[5])], id = [p.shape, p.size, p.corner, p.points, p.depth, draft].join(), rough = draft ? 0.08 : 0.025;
        function flat(key, f, y0, y1, c) { return keep([key, id, y0, y1].join(), function () { var s = cutout(f, [-E, -E], [E, E], c || cell * 1.2, { tol: rough, min: 0.5 }); return s.length ? prism(s, y0, y1) : new Float32Array(0); }); }
        var parts = [], room = S.r - W - (border === 5 ? 1 : 1.2);
        function put(name, bone, color, t) { if (t.length) parts.push([name, bone, color, t]); }
        put('plate', 'plate', plate, flat('plate', S.f, 0, T));
        if (Math.round(p.ground)) put('ground', 'plate', tint(p.cGround, own[1]), flat('ground' + p.ground + W, (function (g) { return function (x, y) { return Math.max(g(x, y), S.f(x, y) + W + 0.6); }; })(groundOf(Math.round(p.ground), S.r, S.y)), T - 0.3, T + 0.4));
        if (border === 0) put('border', 'plate', trim, flat('rim' + W, function (x, y) { var d = S.f(x, y); return Math.max(d + 0.02, -d - W); }, T - 0.3, T + p.rimH));
        else if (border < 5) put('border', 'plate', trim, keep(['border', border, W, p.rimH, T, id].join(), function () {
          var r = W * 0.46, h = [], c = circle(r, 20), a; for (a = 0; a < 24; a++) { var t = a / 24 * TAU, q = Math.sin(t); h.push([-r * 1.1 * q * q * q, r * 1.1 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t) + 1) / 16]); }
          var g = p.rimH / 2 + 0.4, slant = [[-r * 1.25, -r * 0.95], [-r * 0.1, -r * 0.95], [r * 1.25, r * 0.95], [r * 0.1, r * 0.95]], dash = [[-W * 0.7, -r * 0.6], [W * 0.7, -r * 0.6], [W * 0.7, r * 0.6], [-W * 0.7, r * 0.6]];
          return prism(alongEdge(S.f, E, W * 0.5 + 0.3, [0, W * 1.25, W * 0.95, W * 1.5, W * 2.1][border], function (x, y, t) { return border === 3 ? shapeAt(h, x, y, 0) : shapeAt([0, c, slant, 0, dash][border], x, y, t); }), T - 0.3, T + p.rimH, Math.min(0.25, p.rimH * 0.4));
        }));
        // The curves
        M.L.lines = [];
        for (i = 0; i < n; i++) {
          var frac = n > 1 ? 1 - (1 - p.inner / 100) * i / (n - 1) : 1, ring = Math.round(p.ring), wheel = Math.max(2, Math.round(p.wheel) + Math.round(p.ratioStep) * i), kind = Math.round(p.curve); if (kind === 0) wheel = clamp(wheel, 2, ring - 1);
          var pts = curvePoints(kind, ring, wheel, clamp(p.pen + p.penStep * i, 10, 95) / 100), k = Math.max(3, room * frac - p.lineW / 2), a = (90 + p.twist * i) * TAU / 360, up = kind >= 5 && kind <= 8, cs = up ? Math.cos(a - TAU / 4) : Math.cos(a), sn = up ? Math.sin(a - TAU / 4) : Math.sin(a), y0 = S.y;
          pts = pts.map(function (q) { return [k * (q[0] * cs - q[1] * sn), y0 + k * (q[0] * sn + q[1] * cs)]; });
          var few = [], skip = Math.max(1, Math.floor(pts.length / 700)); for (var j = 0; j < pts.length; j += skip) few.push(pts[j]);
          M.L.lines.push({ pts: few, color: inks[i % 3] });
          put('line' + i, 'line' + i, inks[i % 3], keep(['line', i, pts.length, pts[7].join(), pts[60].join(), k, p.lineW, H, T, draft].join(), (function (pts, i) { return function () { var ink = strokeField(pts, p.lineW / 2, S.r + Math.abs(S.y) + 2, cell); return prism(cutout(function (x, y) { return Math.max(ink(x, y), S.f(x, y) + W + 0.4); }, [-S.r - 1, S.y - S.r - 1], [S.r + 1, S.y + S.r + 1], cell, { tol: draft ? 0.05 : 0.02, exact: true, min: 0.35 }), T - 0.3, T + H + i * 0.14); }; })(pts, i)));
        }
        // Hanging, or standing on a desk
        var hr = p.holeD / 2, lr = hr + 2.8;
        function topAt(x) { var y = E; while (y > 0 && S.f(x, y) > 0) y -= 0.2; return y; }
        if (mount < 2) (mount ? [-0.34, 0.34] : [0]).forEach(function (q, i) {
          var x = q * p.size, y = topAt(x) + hr + 0.6, dip = Math.round(p.shape) === 4 && !mount ? 3 : 0; y += dip * 0.3;
          put('lug' + i, 'plate', trim, keep(['lug', x, y, hr, T, id].join(), function () { return prism(cutout(function (a, b) { var d = Math.hypot(a - x, b - y); return Math.max(Math.min(d - lr, Math.max(Math.abs(a - x) - lr * 0.86, b - y, y - lr - 5 - b, S.f(a, b) - 6)), hr - d, -S.f(a, b) - 2.4); }, [x - lr - 1, y - lr - 8], [x + lr + 1, y + lr + 1], 0.25, { tol: 0.02, exact: true }), 0, T - 0.06); }));
        });
        M.L.print = {};
        var bump = Math.max(border === 5 ? 0 : p.rimH, 0.4), turn = 0, at = [0, 0, 0];
        if (mount === 2) {
          var lean = 13, la = lean * TAU / 360, gap = T + bump + 0.6, low = E, y; for (var x1 = -p.size * 0.3; x1 <= p.size * 0.3; x1 += 1) { y = -E; while (y < 0 && S.f(x1, y) > 0) y += 0.2; low = Math.min(low, y); } if (low > -5) low = -p.size / 2;
          turn = 90 - lean; var b0 = 5, c = [0, (T + bump) / 2, -low + 0.1], th = turn * TAU / 360; at = [0, b0 - (Math.cos(th) * c[1] - Math.sin(th) * c[2]), -(Math.sin(th) * c[1] + Math.cos(th) * c[2])];
          var hgt = 15, deep = 21, sx = Math.sin(la), cx = Math.cos(la), wide = clamp(p.size * 0.56, 40, 84), nx = [cx, sx], topX = function (s) { var X = s * gap / 2 * nx[0], Y = b0 + s * gap / 2 * nx[1], t = (hgt - Y) / cx; return [X - sx * t, hgt]; };
          var prof = [[-deep, 0], [deep * 0.8, 0], [deep * 0.8, 6], [topX(1)[0] + 4, hgt], topX(1), [gap / 2 * nx[0], b0 + gap / 2 * nx[1]], [-gap / 2 * nx[0], b0 - gap / 2 * nx[1]], topX(-1), [topX(-1)[0] - 4, hgt], [-deep, 6]];
          var body = keep(['stand', wide, gap].join(), function () { return bend(prism([{ outer: prof, holes: [] }], -wide / 2, wide / 2, 0.8), function (x, y, z) { return [y, -z, x]; }); });
          M.add('stand', 'stand', trim, body); M.L.print.stand = [[0, 0, p.size / 2 + deep + 12]];
        }
        parts.forEach(function (q) { M.add(q[0], q[1], q[2], turn ? shift(q[3], at, turn) : q[3]); });
        if (turn) { var t0 = -turn * TAU / 360, back = [0, -(Math.cos(t0) * at[1] - Math.sin(t0) * at[2]), -(Math.sin(t0) * at[1] + Math.cos(t0) * at[2])]; parts.forEach(function (q) { M.L.print[q[1]] = [back, -turn]; }); }
        M.L.place = [at, turn]; M.L.top = T + H; M.L.w = p.lineW;
        return M;
      }
//#page
      // -----------------------------------------------------------------------
      // The page: tap to watch crayons draw the curves again
      // -----------------------------------------------------------------------
      var sketch = { u: 2 };
      function redraw() { if (!Stage.lively()) return false; sketch.u = 0; Stage.knock([523, 659]); return true; }
      function crayons(B, t, dt, rig) { // only for show
        if (sketch.u >= 1.08) { if (Stage.props()) Stage.props().visible = false; return false; }
        sketch.u += dt / 6;
        var L = rig.L, u = clamp(sketch.u, 0, 1), G = showOnly(JSON.stringify([L.lines[0].pts[3], L.lines.length, L.place, L.lines.map(function (l) { return l.color; }), L.lines[0].pts.length]), function (G, T) {
          var flat = new T.Group(); G.add(flat); G.userData.flat = flat; G.userData.pens = [];
          L.lines.forEach(function (l) {
            var c = new T.CatmullRomCurve3(l.pts.map(function (q) { return new T.Vector3(q[0], L.top, -q[1]); }), true), n = l.pts.length, g = new T.TubeGeometry(c, n, L.w * 0.5, 6, true), m = plain(T, g, l.color), pen = new T.Group();
            var s = rig.span * 0.05, tip = plain(T, new T.ConeGeometry(s * 0.55, s * 1.4, 20), l.color), body = plain(T, new T.CylinderGeometry(s * 0.8, s * 0.8, s * 5, 24), l.color), wrap = plain(T, new T.CylinderGeometry(s * 0.84, s * 0.84, s * 3.2, 24), '#fff7ea');
            tip.rotation.x = Math.PI; tip.position.y = s * 0.7; body.position.y = s * 3.9; wrap.position.y = s * 4; pen.add(tip, body, wrap); flat.add(m, pen); G.userData.pens.push({ c: l.pts, m: m, n: g.index.count, pen: pen });
          });
        });
        G.visible = true; G.position.set(rig.off[0], rig.off[1], rig.off[2]);
        G.userData.flat.position.set(L.place[0][0], L.place[0][1], L.place[0][2]); G.userData.flat.rotation.x = L.place[1] * TAU / 360;
        G.userData.pens.forEach(function (q, i) {
          var k = q.c.length, f = u * k, a = q.c[Math.floor(f) % k], b = q.c[(Math.floor(f) + 1) % k], w = f - Math.floor(f);
          q.m.geometry.setDrawRange(0, Math.floor(q.n * u / 3) * 3); q.pen.visible = u < 1; q.pen.position.set(lerp(a[0], b[0], w), L.top, -lerp(a[1], b[1], w)); q.pen.rotation.set(0.35, 0, -0.35 + 0.12 * Math.sin(t * 13 + i));
        });
        Object.keys(B).forEach(function (b) { if (/^line/.test(b)) Stage.turn(B[b], [0, 0, 0], { s: 0.0001 }); });
        if (sketch.u >= 1.08) { G.visible = false; Object.keys(B).forEach(function (b) { if (/^line/.test(b)) B[b].identity(); }); Stage.burst(['star', 'spark', 'heart'], 'plate', 12); Stage.knock([523, 659, 784, 1047]); }
        return true;
      }
      var BASE = { shape: 0, size: 110, corner: 40, points: 8, depth: 68, thick: 3, border: 0, rimW: 4, rimH: 1.4, curve: 0, ring: 105, wheel: 40, pen: 72, layers: 3, lineW: 1.6, lineH: 1.2, inner: 45, penStep: -8, ratioStep: 0, twist: 9, ground: 0, mount: 0, holeD: 5, mood: 0, cPlate: -1, cGround: -1, cBorder: -1, cA: -1, cB: -1, cC: -1 };
      function look(label, v) { return { label: label, values: Object.assign({}, BASE, v) }; }
      function pointy(p) { return [1, 3, 5].indexOf(p.shape) >= 0; }
      window.MM_GENERATOR = tabletopPage({
        build: buildSpiro, code: 'MM-134', category: 'HOME // WALL ART', title: 'Spirograph Art Plate', fileName: 'Spirograph_Art_Plate', minFrame: 110, tilt: 50, view: [0, 74], table: 1.3, jump: 0.4, plate: true, openGroups: ['Gears'], hint: 'Tap the plate and crayons draw it again', idle: ['swell'], confetti: ['star', 'heart', 'spark'],
        partNames: { plate: 'Plate', ground: 'Background pattern', border: 'Border', lug0: 'Hanging hole', lug1: 'Second hole', stand: 'Desk stand', line0: 'Line 1 (outer)', line1: 'Line 2', line2: 'Line 3', line3: 'Line 4', line4: 'Line 5', line5: 'Line 6 (inner)' },
        parameters: [
          choice('Gears', 'curve', 'Curve', CURVES), choice('Plate', 'shape', 'Plate', PLATES), choice('Plate', 'ground', 'Behind the curve', GROUNDS), choice('Plate', 'border', 'Border', BORDERS), choice('Plate', 'mount', 'Show it', MOUNTS), choice('Plate', 'mood', 'Colours together', MOODS),
          slider('Gears', 'ring', 'Teeth of the big ring', '', 30, 150, 1, 105), slider('Gears', 'wheel', 'Teeth of the small wheel', '', 6, 120, 1, 40), slider('Gears', 'pen', 'Pen hole (middle to edge of the wheel)', '%', 10, 95, 1, 72),
          slider('Lines', 'layers', 'Nested lines', '', 1, 6, 1, 3), slider('Lines', 'lineW', 'Line width', ' mm', 1, 4, 0.1, 1.6), slider('Lines', 'lineH', 'Line height', ' mm', 0.8, 3, 0.1, 1.2), slider('Lines', 'inner', 'Size of the innermost line', '%', 15, 95, 1, 45), slider('Lines', 'penStep', 'Pen moves for each line', '%', -20, 20, 1, -8), slider('Lines', 'ratioStep', 'Extra wheel teeth for each line', '', -6, 6, 1, 0), slider('Lines', 'twist', 'Turn for each line', '°', 0, 90, 1, 9),
          slider('Size', 'size', 'Size across', ' mm', 70, 160, 1, 110), slider('Size', 'thick', 'Plate thickness', ' mm', 2, 6, 0.2, 3), slider('Size', 'points', 'Points or lobes', '', 5, 12, 1, 8, { showIf: pointy }), slider('Size', 'depth', 'Star depth (spiky to round)', '%', 55, 85, 1, 68, { showIf: function (p) { return p.shape === 3; } }), slider('Size', 'corner', 'Round corners', '%', 0, 100, 1, 40, { showIf: function (p) { return p.shape === 2 || p.shape === 3 || p.shape === 6; } }),
          slider('Size', 'rimW', 'Border width', ' mm', 2, 8, 0.5, 4, { showIf: function (p) { return p.border !== 5; } }), slider('Size', 'rimH', 'Border height', ' mm', 0.6, 3, 0.2, 1.4, { showIf: function (p) { return p.border !== 5; } }), slider('Size', 'holeD', 'Hole', ' mm', 3, 12, 0.5, 5, { showIf: function (p) { return p.mount < 2; } })
        ],
        looks: [
          look('Candy wheel', {}), look('Night bloom', { curve: 1, ring: 64, wheel: 40, pen: 55, inner: 35, penStep: 5, twist: 15, mood: 1, ground: 3, border: 1 }), look('Love loops', { shape: 4, curve: 5, ring: 40, wheel: 7, pen: 60, mood: 5, border: 3, inner: 30, twist: 0 }), look('Garden rose', { shape: 5, curve: 2, ring: 45, wheel: 20, pen: 60, mood: 2, border: 1, points: 8 }),
          look('Sunset star', { shape: 3, size: 125, curve: 0, ring: 75, wheel: 35, pen: 75, mood: 3, ground: 1, border: 4, rimW: 3, twist: 12 }), look('Kitty spiro', { shape: 8, curve: 0, ring: 96, wheel: 36, pen: 80, mood: 0, border: 0, cPlate: C.blush, cC: C.plum }), look('Ocean knot', { curve: 9, ring: 60, wheel: 7, layers: 4, penStep: 3, twist: 22, mood: 4, border: 2, lineW: 2 }), look('Chalk strings', { shape: 6, curve: 3, ring: 48, wheel: 5, pen: 90, layers: 2, inner: 55, mood: 6, border: 0, lineW: 1.2 }),
          look('Rainbow lace', { shape: 1, points: 9, curve: 0, layers: 6, lineW: 1.2, ring: 120, wheel: 56, pen: 60, inner: 22, penStep: 5, twist: 6, mood: 7, border: 1, rimW: 3 }), look('Golden medal', { curve: 4, ring: 36, wheel: 5, layers: 5, pen: 85, penStep: 0, inner: 30, twist: 5, mood: 8, border: 2 }), look('Teddy rings', { shape: 9, curve: 0, ring: 90, wheel: 33, pen: 70, mood: 9, ground: 2, border: 5, cPlate: C.oak, cGround: C.linen }), look('Butterfly', { shape: 10, size: 120, curve: 8, layers: 1, pen: 70, lineW: 1.8, mood: 2, border: 4 })
        ],
        cats: [
          { key: 'curve', label: 'Curve', items: CURVES, with: { layers: 1, mount: 3, lineW: 2.2, ring: 60, wheel: 25 } }, { key: 'shape', label: 'Plate', items: PLATES, with: { layers: 1, lineW: 2.4, ring: 60, wheel: 25, mount: 3 } }, { key: 'ground', label: 'Behind the curve', items: GROUNDS, only: /plate|ground|border/, with: { mount: 3, mood: 4 } }, { key: 'border', label: 'Border', items: BORDERS, only: /plate|border/, with: { mount: 3, rimW: 7, size: 80 } },
          { key: 'mood', label: 'Colours together', items: MOODS, with: { ground: 1, mount: 3, ring: 60, wheel: 25 } }, { key: 'mount', label: 'Show it', items: MOUNTS, with: { size: 80, layers: 1, lineW: 2, ring: 60, wheel: 25 }, view: [22, 44] }
        ],
        paints: [['Plate', 'cPlate'], ['Behind the curve', 'cGround'], ['Border and stand', 'cBorder'], ['Lines 1 and 4', 'cA'], ['Lines 2 and 5', 'cB'], ['Lines 3 and 6', 'cC']], own: function (p, k) { return MOOD_OWN[Math.round(p.mood)][['cPlate', 'cGround', 'cBorder', 'cA', 'cB', 'cC'].indexOf(k)]; },
        react: { shape: ['swell', null, ['heart']], mood: ['swell', null, ['spark']], mount: ['hop'] },
        tap: redraw, tick: crayons,
        surprise: function () { return { curve: Math.floor(Math.random() * 10), ring: 6 * (6 + Math.floor(Math.random() * 15)), wheel: 7 + Math.floor(Math.random() * 50), pen: 50 + Math.floor(Math.random() * 45), layers: 1 + Math.floor(Math.random() * 4), lineW: 1.6, twist: Math.floor(Math.random() * 20) }; }
      });
