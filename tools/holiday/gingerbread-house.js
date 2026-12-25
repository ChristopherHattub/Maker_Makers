      // dough, roof, icing, sweets, door
      var DOUGH = [['#b5713a', '#8a4b24', '#ffffff', '#d7263d', '#d7263d'], ['#c98a45', '#d7263d', '#ffffff', '#2f8f4a', '#2f8f4a'], ['#f5b8cf', '#6b4226', '#ffffff', '#8fe0c0', '#6b4226'], ['#6b4226', '#ffffff', '#ffc9d9', '#ff8fc0', '#ff8fc0'], ['#e6cc96', '#2f8f4a', '#ffffff', '#d7263d', '#6b4226'], ['#8fe0c0', '#ff8fc0', '#ffffff', '#b79cf0', '#b79cf0'], ['#b5713a', '#2f5bd8', '#e8f4ff', '#7cc7f5', '#2f5bd8']];
      var PAINTS = { cDough: /^walls$/, cRoof: /^roof$/, cIcing: /^(icing|piping|drips|snow)$/, cDoor: /^door$/ };
      //#sculpts snow-mound gift ginger-man tree-classic tree-swirl snowball carrot fur-ball
      function housePlan(p) {
        var s = p.shape, D = TAU / 360, long = s === 1, round = s === 3, hw = (long ? 21 : s === 2 ? 27 : round ? 23 : 25) * p.width / 100, hd = (long ? 32 : 23) * p.depth / 100, H = s === 2 ? 5 : (round ? 42 : long ? 27 : 30) * p.tall / 100, a = (s === 2 ? Math.max(58, p.pitch + 10) : round ? Math.max(56, p.pitch) : p.pitch) * D, T = Math.tan(a), c = Math.cos(a), b = 3;
        function u(x, z) { return round ? Math.hypot(x, z) : Math.abs(long ? z : x); }
        function v(x, z) { return round ? -9 : Math.abs(long ? x : z) - hd; }
        function gable(x, y, z, off) { return Math.max(u(x, z) - hw - off, v(x, z) - off, (y - b - H - (hw - u(x, z)) * T) * c - off); }
        var top = b + H + hw * T, front = long ? hw : round ? hw : hd;
        return { long: long, round: round, hw: hw, hd: hd, H: H, T: T, c: c, b: b, u: u, v: v, gable: gable, top: top, front: front, half: long ? hd : hw, deep: long ? hw : round ? hw : hd };
      }
      var PANE = [null, function (x, y) { return Math.max(Math.abs(x) - 4.6, Math.abs(y) - 5, Math.abs(x) + y - 6.6); }, function (x, y) { return Math.hypot(x, y) - 4.9; }, function (x, y) { return heart2(5.6)(x, y); }, function (x, y) { return star2(5, 6.4, 3.4)(x, y); }];
      function buildHouse(p, draft) {
        var C = DOUGH[p.scheme], L = housePlan(p), F = new Fig(p, draft, [-62, 62, 0, 140, -56, 62], 0.6), b = L.b, t = 2.6, u = L.u, v = L.v, T = L.T, c = L.c, rt = 3.4, eave = L.round ? 4.5 : 4, over = 3.4, white = C[2];
        var pane = PANE[p.windows] && baked(PANE[p.windows], -9, -9, 9, 9, 0.2), wins = [], doorH = p.shape === 2 ? 17 : 19, doorW = 6.6;
        // Windows: [x, y, z, side] with side 0 for front and back, 1 for left and right
        if (pane) {
          var wy = b + L.H * 0.56;
          if (p.shape === 0) { wins.push([-16.6 * p.width / 100, wy, 0], [16.6 * p.width / 100, wy, 0], [0, b + L.H + L.hw * T * 0.34, 0], [0, wy, 1]); }
          if (p.shape === 1) wins.push([-L.hd * 0.62, wy, 0], [L.hd * 0.62, wy, 0], [0, wy + 2, 1], [0, b + L.H + 6, 1]);
          if (p.shape === 2) wins.push([0, b + 30, 0]);
          if (p.shape === 3) wins.push([0, b + 32 * p.tall / 100, 0], [0, wy - 4, 1]);
        }
        function openings(x, y, z) { var d = 9; for (var i = 0; i < wins.length; i++) { var w = wins[i], a = w[3] ? z : x, q = w[3] ? x : z; if (L.round && q < 0 && !w[3]) continue; var m = Math.max(Math.abs(a - w[0]), Math.abs(y - w[1])) - 7; d = Math.min(d, m > 2.6 ? m : Math.max(pane(a - w[0], y - w[1]), 4 - Math.abs(q))); } return d; }
        function bars(x, y, z) { var d = 9; for (var i = 0; i < wins.length; i++) { var w = wins[i], a = (w[3] ? z : x) - w[0], e = y - w[1]; if (Math.abs(a) < 7 && Math.abs(e) < 7) d = Math.min(d, Math.min(Math.abs(a), Math.abs(e)) - 0.8); } return d; }
        var shell = function (x, y, z) { return Math.max(L.gable(x, y, z, 0), b - 1 - y); }, room = function (x, y, z) { return Math.max(L.gable(x, y, z, -t), -y); };
        // Walls, hollow, with room for a small light under the roof
        F.on('house').add('walls', function (x, y, z) { var q = shell(x, y, z); if (q > 3) return q; var r = room(x, y, z); if (r < -2) return -r; q = Math.max(q, -r); return Math.max(q, -openings(x, y, z)); }, C[0], { free: true });
        if (pane) F.add('panes', function (x, y, z) { var o = openings(x, y, z); if (o > 3) return o; var q = L.gable(x, y, z, 0); if (q > 2 || q < -t - 2) return Math.max(q, -q - t); return Math.max(q + 0.7, -q - t + 0.5, o - 0.4, p.light ? bars(x, y, z) : -9); }, p.light ? white : '#ffd23f', { fine: 0.5, free: true });
        // Roof: a slab along the slope, its underside is the slope itself
        var slope = function (x, y, z) { return (y - b - L.H - (L.hw - u(x, z)) * T) * c; }, lip = function (x, y, z, g) { return Math.max(u(x, z) - L.hw - eave - (g || 0), v(x, z) - over - (g || 0)); };
        // The eaves stand on a 42 degree slope that grows out of the wall, so nothing hangs in the air
        var foot = b + L.H - eave * T - 1.1 * eave + 0.55 * rt / c, rise = function (x, y, z) { return (foot + 1.1 * (u(x, z) - L.hw) - y) * 0.67; };
        var slab3 = function (x, y, z) { var s = slope(x, y, z), k = u(x, z) - L.hw; return Math.max(s - rt, k > -0.6 ? Math.max(rise(x, y, z), -k - 0.6) : -s - 0.02, lip(x, y, z)); };
        var far = 1 / c, run = function (x, z) { return (L.hw + eave - u(x, z)) / c; }; // how far up the slope from the eave
        var along = function (x, z) { return L.round ? Math.atan2(x, z) * Math.max(8, Math.hypot(x, z)) : L.long ? x : z; };
        F.on('roof').add('roof', function (x, y, z) {
          var d = slab3(x, y, z); if (d > 3 || d < -3) return d;
          if (p.roof === 0) { var r = run(x, z) / 7, row = Math.floor(r), n = L.round ? Math.max(5, Math.round(16 - row * 2.2)) : 0, w = L.round ? Math.atan2(x, z) / TAU * n + row * 0.5 : along(x, z) / 7.6 + row * 0.5; w = (w - Math.floor(w) - 0.5) * 2; d -= 1.1 * clamp((1 - (r - row)) * 1 + 0.12 - 0.5 * w * w * 0, 0, 1) * clamp((r - row - 0.34 * w * w) * 9, 0, 1); }
          if (p.roof === 2) { var g = Math.abs((run(x, z) / 8.4) % 1 - 0.5), h = along(x, z) / 8.4; h = Math.abs(h - Math.floor(h) - 0.5); d += 1.1 * clamp((0.34 - Math.max(g, h)) * 8, 0, 1) * (slope(x, y, z) > 1 ? 1 : 0); }
          return d;
        }, C[1], { reach: 0.9, drop: 5 });
        if (p.roof === 1) F.add('stripes', function (x, y, z) { var s = slope(x, y, z), a = L.round ? Math.atan2(x, z) / TAU * 10 : along(x, z) / 9.6; a = (Math.abs(a - Math.floor(a) - 0.5) - 0.25) * (L.round ? 6.283 / 10 * Math.max(2, Math.hypot(x, z)) : 9.6); return Math.max(a, s - rt - 0.7, rt - 0.8 - s, lip(x, y, z, 0.1)); }, white, { fine: 0.42, drop: 3 });
        if (p.roof === 3) F.add('snow', function (x, y, z) { var s = slope(x, y, z), e = along(x, z), drip = 3.2 + 2.6 * Math.sin(e * 0.42) + 1.2 * Math.sin(e * 0.9 + 1); return Math.max((s - rt - 2 + 1.2 * clamp(1 - (run(x, z) - drip) / 3, 0, 1)) * 0.9, rt - 0.8 - s, lip(x, y, z, 0.2), drip - run(x, z), rise(x, y, z)) * 0.9; }, white, { fine: 0.45, drop: 4 });
        // Icing along the edges, and drips down the walls under it
        if (p.icing) {
          F.add('icing', function (x, y, z) { var s = slope(x, y, z), e = along(x, z), wave = 0.7 * Math.sin(e * 1.05), edge = Math.min(run(x, z) - 2.4 - wave, L.round ? 9 : over - 1.4 - v(x, z) - 2 * over + 5); return Math.max(edge, s - rt - (p.roof === 3 ? 2.3 : 1.5), 0.6 - s, lip(x, y, z, 0.8), rise(x, y, z) - 0.1); }, white, { fine: 0.45, reach: 0.9, drop: 4 });
          var drop = function (e) { var k = e / 5.2, f = Math.abs(k - Math.floor(k) - 0.5) * 2, n = Math.floor(k), l = [6.4, 3.4, 5, 7.6, 4, 5.8][((n % 6) + 6) % 6]; return 1.4 + (l * p.drip / 100) * Math.pow(1 - f, 0.55); };
          F.add('drips', function (x, y, z) { var s = slope(x, y, z), q = L.gable(x, y, z, 0), under = L.round || Math.abs(v(x, z)) > 2.4 ? (s < 0 ? L.b + L.H - y : 0) : -s / c * 0.9; return Math.max(q - 1.5, -q - 0.8, s, (Math.abs(v(x, z)) > 2.4 && !L.round && L.u(x, z) < L.hw - 2 ? 9 : under - drop(L.round ? Math.atan2(x, z) * L.hw : Math.abs(v(x, z)) > 2.4 ? (L.long ? x : z) : (L.long ? z : x)))) * 0.8; }, white, { fine: 0.42, reach: 0.85, drop: 3 });
        }
        // Piped icing up the corners and along the foot
        if (p.piping) {
          var beads = [], n, i, W = L.half, Z = L.deep;
          function bead(x, y, z, r) { if (p.door < 3 && y < b + 2 && z > 4 && Math.abs(x) < 9) return; beads.push([ball([x, y, z], r), [x, y, z], r]); }
          if (!L.round) [-1, 1].forEach(function (s) { [-1, 1].forEach(function (q) { for (var y = b + 1.4; y < b + L.H - 1; y += 2.9) bead(s * W, y, q * Z, 1.9); }); });
          if (L.round) for (i = 0; i < 44; i++) bead(L.hw * Math.sin(i / 44 * TAU), b + 0.8, L.hw * Math.cos(i / 44 * TAU), 1.9);
          else { n = Math.round(W * 2 / 3); for (i = 0; i <= n; i++) { bead(-W + 2 * W * i / n, b + 0.8, Z, 1.9); bead(-W + 2 * W * i / n, b + 0.8, -Z, 1.9); } n = Math.round(Z * 2 / 3); for (i = 1; i < n; i++) { bead(W, b + 0.8, -Z + 2 * Z * i / n, 1.9); bead(-W, b + 0.8, -Z + 2 * Z * i / n, 1.9); } }
          F.on('house').add('piping', crowd(beads), white, { fine: 0.42, drop: 3 });
        }
        // Window frames and the door
        F.on('house');
        if (pane) F.add('frames', function (x, y, z) { var o = openings(x, y, z); if (o > 5) return o - 1.9; var q = L.gable(x, y, z, 0); if (q > 2 || q < -2) return Math.abs(q); var d = 9; wins.forEach(function (w) { var a = w[3] ? z : x, e = w[3] ? x : z; if (L.round && e < 0 && !w[3] || Math.abs(e) < 6) return; var g = pane(a - w[0], y - w[1]); d = Math.min(d, Math.max(g - 1.9, -g + 0.1)); }); return Math.max(d, q - 1.1, -q - 0.8); }, white, { fine: 0.5, drop: 3 });
        var fz = L.front, door2 = p.door === 1 ? function (x, y) { return Math.max(Math.hypot(x, y - b - 8) - 8.4, b - y); } : function (x, y) { return Math.max(Math.abs(x) - doorW, b - y, y > b + doorH - doorW ? Math.hypot(x, y - b - doorH + doorW) - doorW : -9); };
        var onWall = function (g, up, down) { return function (x, y, z) { if (z < 4) return 9; var q = L.gable(x, y, z, 0); return Math.max(g(x, y), q - up, -q - (down || 1)); }; };
        if (p.door < 2) {
          F.add('door', onWall(door2, 1.2), C[4], { fine: 0.42, drop: 3 }); F.add('knob', any([ball([3.6, b + 8, zAt(3.6, b + 8) + 1.2], 1.1)]), '#ffd23f', { fine: 0.3, drop: 3 });
          F.add('doorFrame', onWall(function (x, y) { var d = door2(x, y); return Math.max(d - 2, 0.1 - d); }, 1.8), white, { fine: 0.42, drop: 3 });
        } else if (p.door === 2) { F.add('door', onWall(function (x, y) { return door2(x, y); }, 1.2), C[4], { fine: 0.42, drop: 3 }); F.add('doorFrame', onWall(function (x, y) { var d = door2(x, y), a = Math.atan2(x, y - b - doorH + doorW) * 7 + (y < b + doorH - doorW ? (y - b) : 12) * 1; return Math.max(d - 2.4, 0.1 - d); }, 2.2), white, { fine: 0.4, drop: 3 }); F.add('caneFrame', onWall(function (x, y) { var d = door2(x, y), a = (y + Math.abs(x) * 0.7) / 5; return Math.max(d - 2.5, 0 - d, (Math.abs(a - Math.floor(a) - 0.5) - 0.25) * 4); }, 2.7), '#d7263d', { fine: 0.36, drop: 3 }); F.add('knob', ball([3.6, b + 8, zAt(3.6, b + 8) + 1.2], 1.1), '#ffd23f', { fine: 0.3, drop: 3 }); }
        function zAt(x, y) { return skinAt(function (a, h, d) { return L.gable(a, h, d, 0); }, Math.atan2(x, fz), y)[0][2]; }
        // Chimney with a puff of smoke
        if (p.chimney) {
          var cx = L.long ? L.hd * 0.5 : L.hw * 0.48, cz = L.long ? 0 : -L.hd * 0.3, ch = b + L.H + (L.hw - u(cx, cz)) * T + 13;
          if (L.long) cz = -L.hw * 0.42; ch = b + L.H + (L.hw - u(cx, cz)) * T + 12;
          F.on('roof').add('chimney', function (x, y, z) { return Math.max(box2(4.6, 4.6, 0.8)(x - cx, z - cz), y - ch, -(slope(x, y, z) - 1)); }, C[0], { free: true }); F.add('chimneyIcing', function (x, y, z) { var a = Math.atan2(x - cx, z - cz); return Math.max(box2(5.4, 5.4, 1.4)(x - cx, z - cz), y - ch - 1.6, ch - 2.4 - 1.1 * Math.sin(a * 7) - y); }, white, { fine: 0.42, drop: 3 });
          if (p.chimney === 2) F.add('smoke', any([[0, 3.6, 3.4], [1.4, 8, 3.7], [-0.2, 12.4, 3]].map(function (q) { return ball([cx + q[0], ch + q[1], cz], q[2]); }), 1.2), white, { fine: 0.45, drop: 3 });
        }
        // Sweets on the roof and the walls
        var items = [], sweets = { 1: ['gumdrop'], 2: ['mint'], 3: ['heart', 'heart'], 4: ['gumdrop', 'mint', 'star', 'wrapped', 'button', 'jelly'] }[p.sweets], tint = [5, 14, 2, 6, 10, 8], q0 = 0, lift = rt + (p.roof === 3 ? 1.8 : p.roof === 0 ? 0.6 : 0);
        function put3(kind, size, x, z, col, up) { var ux = L.round ? x / Math.hypot(x, z) : L.long ? 0 : Math.sign(x), uz = L.round ? z / Math.hypot(x, z) : L.long ? Math.sign(z) : 0, s = Math.sqrt(1 - c * c), y = b + L.H + (L.hw - u(x, z)) * T; items.push(stuckAt(kind, size, 0, col, [x + ux * s * lift, y + c * lift, z + uz * s * lift], [ux * s, c, uz * s])); }
        if (sweets) {
          var rows = L.round ? 3 : 2;
          for (var j = 0; j < rows; j++) { var uu = L.hw * (L.round ? [0.92, 0.62, 0.34][j] : [0.72, 0.36][j]), m = L.round ? [9, 6, 4][j] : L.long ? 5 : 4; for (i = 0; i < m; i++) (L.round ? [1] : [-1, 1]).forEach(function (s) { var g = L.round ? 0 : (i + 0.5) / m * 2 - 1, A = (i + j * 0.5) / m * TAU, x = L.round ? uu * Math.sin(A) : L.long ? g * L.hd * 0.98 : s * uu, z = L.round ? uu * Math.cos(A) : L.long ? s * uu : g * L.hd * 0.98; if (p.chimney && Math.hypot(x - cx, z - cz) < 9) return; put3(sweets[(i + j * 3) % sweets.length], p.sweets === 4 ? 7.4 : 6.6, x, z, tint[(i + j * 2 + (s > 0 ? 1 : 0)) % 6]); }); }
        }
        if (p.top && !L.round) { var N = Math.round(L.hd * 2 / 7.4); for (i = 0; i <= N; i++) { var g = -L.hd - over + 3.4 + (2 * (L.hd + over) - 6.8) * i / N; F.on('roof'); items.push(stuckAt(p.top === 1 ? 'gumdrop' : p.top === 2 ? 'mint' : 'star', p.top === 1 ? 7 : 7.4, 0, tint[i % 6], [L.long ? g : 0, L.top + rt / c - 2.2 + (p.top > 1 ? 1.4 : 0), L.long ? 0 : g], p.top === 1 ? [0, 1, 0] : [L.long ? 0.001 : 0, p.top > 1 ? 0.0 : 1, 1])); } }
        if (L.round && p.top) items.push(stuckAt('star', 11, 0, 2, [0, L.top + rt + 3, -0.8], [0, 0, 1]));
        // The yard
        F.on('yard');
        var yx = L.half + 15, yz = L.deep + 13, hole = p.light ? function (x, z) { return Math.max(Math.hypot(x, z) - Math.min(19.5, Math.min(L.half, L.deep) - 4.4), -9); } : null;
        if (p.yard >= 0) F.add('snow', function (x, y, z) { var a = Math.atan2(x / yx, z / yz), r = Math.hypot(x / yx, z / yz) * (1 + 0.025 * Math.sin(a * 7) + 0.02 * Math.sin(a * 11 + 1)), d = (Math.pow(Math.pow(Math.abs(x / yx), 3) + Math.pow(Math.abs(z / yz), 3), 1 / 3) * (r / Math.max(Math.hypot(x / yx, z / yz), 0.01)) - 1) * Math.min(yx, yz); d = Math.max(d + 0.7 * clamp(y - b + 1.4, 0, 2), y - b, -y); return hole ? Math.max(d, -hole(x, z)) : d; }, white);
        var P = L.front + 4;
        if (p.path) F.add('path', function (x, y, z) { var d = 9; for (var i = 0; i < 3; i++) d = Math.min(d, Math.hypot((x - [0.6, -1.2, 0.8][i]) / 1.35, z - P - 0.6 - i * 3.8) - 1.9); return Math.max(d * 0.9, y - b - 1, b - 0.8 - y); }, C[3], { fine: 0.42 });
        if (p.yard === 1) [-1, 1].forEach(function (s, i) { var x = s * 12.5, z = P + 1.4, stick = function (x1, y, z1) { x1 = (x1 - x) * -s; return Math.min(cap([0, b - 1, 0], [0, b + 14, 0], 2)(x1, y, z1 - z), Math.max(Math.hypot(Math.hypot(x1 - 4, y - b - 14) - 4, z1 - z) - 2, b + 13.6 - y)); }; F.add('cane' + i, stick, '#ffffff', { fine: 0.4, drop: 5 }); F.add('caneStripe' + i, function (a, y, e) { var q = stick(a, y, e), h = (y + (a - x) * 0.8) / 5.4; return Math.max(q - 0.3, -q - 0.8, (Math.abs(h - Math.floor(h) - 0.5) - 0.24) * 4, b - y); }, '#d7263d', { fine: 0.34, drop: 1 }); });
        if (p.yard === 2) F.add('trees', any([[-L.half - 7, 6, 0.44], [L.half + 7, 9, 0.36], [L.half + 6, -10, 0.5]].map(function (q) { return model('tree-swirl', [q[0], b - 1.6, q[1]], q[2]); })), '#2f8f4a', { fine: 0.45 });
        if (p.yard === 3) { var gx = L.half * 0.62 + 4, gz = P + 4, kid = put(blend('ginger-man'), [gx, b + 7.8, gz], 0, 0.88); F.add('kid', function (x, y, z) { return Math.min(kid(x, y, z), Math.max(ell([gx, b - 0.4, gz], [6, 2, 4])(x, y, z), b - 1 - y)); }, '#8a4b24', { fine: 0.4, reach: 0.8, drop: 12 }); F.on('kid').add('kidIcing', any([[-1.2, 6, 0.6], [1.2, 6, 0.6], [0, 1, 0.75], [0, -1.4, 0.75], [-1, 4.3, 0.45], [0, 3.9, 0.45], [1, 4.3, 0.45]].map(function (q) { return ball([gx + q[0] * 0.88, b + 7.8 + q[1] * 0.88, gz + 1.8], q[2] * 1.1); })), white, { fine: 0.28, drop: 2 }); F.add('gift', put(blend('gift'), [-gx, b - 0.4, gz], 0, 0.6, 0, 18), C[3], { fine: 0.42 }); }
        if (p.yard === 4) { var gum = []; for (i = 0; i < 26; i++) { var A = i / 26 * TAU, gx2 = Math.sin(A), gz2 = Math.cos(A), sc = Math.pow(Math.pow(Math.abs(gx2), 3) + Math.pow(Math.abs(gz2), 3), -1 / 3); if (Math.abs(gx2) < 0.3 && gz2 > 0) continue; items.push(stuckAt('gumdrop', 7.6, 0, tint[i % 6], [gx2 * sc * (yx - 5), b - 0.2, gz2 * sc * (yz - 5)], [0, 1, 0])); } }
        if (p.yard === 5) { var sx = -L.half - 5, sz = P - 1, m2 = any([model('snowball', [sx, b + 5.6, sz], 0.74), model('snowball', [sx, b + 15.6, sz], 0.54)], 1.2); F.add('snowman', function (x, y, z) { return Math.max(m2(x, y, z), b - 1 - y); }, white, { fine: 0.45 }); F.on('snowman2').add('smEyes', any([ball([sx - 1.7, b + 16.8, sz + 5], 0.75), ball([sx + 1.7, b + 16.8, sz + 5], 0.75), ball([sx, b + 8, sz + 7.2], 0.85), ball([sx, b + 5, sz + 7.4], 0.85)]), '#20242e', { fine: 0.28, drop: 2 }); F.add('smNose', cap([sx, b + 15.2, sz + 4.8], [sx, b + 15.8, sz + 8.4], 1, 0.45), '#f28c28', { fine: 0.28, drop: 3 }); F.add('smHat', lathe2(sx, b + 20, sz), C[3], { fine: 0.4 }); F.add('trees', model('tree-swirl', [L.half + 7, b - 1.6, 4], 0.44), '#2f8f4a', { fine: 0.45 }); }
        function lathe2(x, y, z) { return put(lathe([[0, -2], [5, -0.6], [5, 0.6], [3.4, 0.7], [3.6, 5.6], [0, 5.6]]), [x, y, z], 0); }
        var all = function (x, y, z) { var s = slab3(x, y, z), w = shell(x, y, z); return Math.min(s, w); };
        F.on('sweets'); stickOn(F, { stuck: items.concat(p.stuck ? [p.stuck] : []).join(';') }, all);
        return F.done();
      }
      //#page
      holidayPage({
        code: 'MM-113', category: 'CHRISTMAS // SWEET HOMES', title: 'Gingerbread House', fileName: 'Gingerbread_House', minFrame: 130,
        partNames: { walls: 'Walls', panes: 'Windows', frames: 'Window frames', roof: 'Roof', stripes: 'Roof stripes', snow: 'Snow', icing: 'Icing on the roof edge', drips: 'Icing drips', piping: 'Piped icing', door: 'Door', doorFrame: 'Door frame', caneFrame: 'Candy cane frame', knob: 'Door knob', chimney: 'Chimney', chimneyIcing: 'Chimney icing', smoke: 'Smoke', path: 'Path', cane0: 'Left candy cane', cane1: 'Right candy cane', caneStripe0: 'Left cane stripes', caneStripe1: 'Right cane stripes', trees: 'Trees', kid: 'Gingerbread kid', kidIcing: 'Icing on the kid', gift: 'Gift', snowman: 'Snowman', smEyes: 'Snowman buttons', smNose: 'Snowman nose', smHat: 'Snowman hat' },
        styles: { view: [28, 14], hint: 'Mix the cards, then tap on more sweets in the Decorate tab', cats: [{ key: 'shape', label: 'Houses', with: { yard: 0 } }, { key: 'roof', label: 'Roofs', with: { sweets: 0, yard: 0 }, view: [34, 30] }, { key: 'sweets', label: 'Sweets on the roof', with: { yard: 0 }, view: [34, 26] }, { key: 'top', label: 'Along the top', with: { yard: 0, sweets: 0 } }, { key: 'windows', label: 'Windows', with: { yard: 0 }, view: [10, 6] }, { key: 'door', label: 'Doors', with: { yard: 0 }, view: [10, 6] }, { key: 'yard', label: 'In the yard' }, { key: 'chimney', label: 'Chimney', with: { yard: 0, sweets: 0 } }, { key: 'scheme', label: 'Colors', with: { yard: 0 } }] },
        paints: [['Walls', 'cDough'], ['Roof', 'cRoof'], ['Icing', 'cIcing'], ['Door', 'cDoor']],
        stickers: { id: 'decorate', label: 'Decorate', title: 'Pick a sweet, then tap the house', hint: 'Pick a sweet, then tap the house', on: /./, sizes: [4, 20, 9], shapes: [['gumdrop', 'Gumdrop', 5], ['mint', 'Peppermint', 5], ['cane', 'Candy cane', 5], ['ginger', 'Gingerbread'], ['lolly', 'Lollipop', 6], ['wrapped', 'Wrapped sweet', 10], ['jelly', 'Jelly bean', 14], ['corn', 'Candy corn'], ['bear', 'Gummy bear', 5], ['choc', 'Chocolate', 18], ['sprinkles', 'Sprinkles'], ['cookie', 'Cookie'], ['button', 'Button', 5], ['star', 'Star', 2], ['flake', 'Snowflake', 0], ['heart', 'Heart', 5], ['holly', 'Holly', 5], ['bow', 'Bow', 5], ['bell', 'Bell', 3], ['bauble', 'Bauble', 5], ['sock', 'Stocking', 5], ['deer', 'Reindeer'], ['snowcap', 'Icing blob', 0]] },
        parameters: [
          opt('Style', 'shape', 'House', ['Cottage', 'Long house', 'Tent house', 'Round tower'], 0), opt('Style', 'roof', 'Roof', ['Cookie shingles', 'Candy stripes', 'Waffle', 'Snowed in', 'Smooth'], 0), opt('Style', 'sweets', 'Sweets', ['None', 'Gumdrops', 'Peppermints', 'Hearts', 'Everything'], 1), opt('Style', 'top', 'Along the top', ['Nothing', 'Gumdrops', 'Peppermints', 'Stars'], 1), opt('Style', 'windows', 'Windows', ['None', 'Pointed', 'Round', 'Hearts', 'Stars'], 1), opt('Style', 'door', 'Door', ['Arched', 'Round', 'Candy cane frame', 'None'], 2), opt('Style', 'chimney', 'Chimney', ['None', 'Chimney', 'With smoke'], 1), opt('Style', 'yard', 'Yard', ['Just snow', 'Candy canes', 'Cookie trees', 'Gingerbread kid', 'Gumdrop fence', 'Snowman'], 3), opt('Style', 'scheme', 'Colors', ['Gingerbread', 'Merry', 'Strawberry', 'Chocolate', 'Evergreen', 'Bonbon', 'Frosty'], 0), sizeParam(),
          opt('Icing', 'icing', 'Icing on the edges', ['Off', 'On'], 1), num('Icing', 'drip', 'Drip length', 40, 150, 100, '%', 5, function (p) { return p.icing > 0; }), opt('Icing', 'piping', 'Piped corners', ['Off', 'On'], 1), opt('Icing', 'path', 'Stepping stones', ['Off', 'On'], 1),
          num('House', 'width', 'Width', 80, 130, 100), num('House', 'depth', 'Depth', 80, 130, 100), num('House', 'tall', 'Wall height', 80, 150, 100), num('House', 'pitch', 'Roof slope', 46, 62, 50, '°', 1), opt('House', 'light', 'For a small LED light', ['Closed floor', 'Open floor and windows'], 0)
        ],
        presets: [['Sweet cottage', {}], ['Merry long house', { shape: 1, scheme: 1, roof: 3, sweets: 4, yard: 1, top: 0, chimney: 2, door: 0 }], ['Forest tent', { shape: 2, scheme: 4, roof: 1, yard: 2, sweets: 0, top: 2, windows: 4, chimney: 0, door: 0 }], ['Candy tower', { shape: 3, scheme: 5, roof: 0, sweets: 2, yard: 4, windows: 2, chimney: 0 }], ['Strawberry cake', { scheme: 2, roof: 3, sweets: 3, windows: 3, door: 1, yard: 4, chimney: 0 }], ['Chocolate chalet', { scheme: 3, roof: 2, sweets: 0, yard: 5, windows: 3, chimney: 2, top: 2 }], ['Frosty lodge', { scheme: 6, shape: 1, roof: 0, yard: 5, windows: 4, top: 3, sweets: 0 }], ['Lantern house', { light: 1, sweets: 1, yard: 0, windows: 4, chimney: 0 }], ['Decorate it yourself', { sweets: 0, top: 0, yard: 0, roof: 4, windows: 2, door: 0, chimney: 0 }]]
      }, buildHouse);
