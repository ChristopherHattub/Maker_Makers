      // =======================================================================
      // Rattle Ball Cage (source: tools/fidgets-v2/rattle-ball.js): a ball printed inside a cage. No bar leans out more than 43 degrees, so the
      // cage needs no supports, and the ball stands on a pedestal with a thin neck that snaps with a twist.
      // =======================================================================
      var STEEP = Math.tan(47 * TAU / 360), CAGES = ['Lantern', 'Egg', 'Bird cage', 'Rocket', 'Bell', 'Crystal', 'Onion dome', 'Pumpkin'], WEAVES = ['Bars', 'Swirl', 'Diamonds', 'Waves'], TOPS = ['Knob', 'Loop', 'Stem', 'Spike'].concat(FIG_NAMES), FLOORS = ['Round', 'Flower', 'Cloud', 'Cog', 'Star', 'Paw'], FLOOR_FORM = [0, 5, 10, 12, 4, 11], FLOOR_GROW = [3, 6, 8, 5, 12, 12];
      function dome(t, a) { t = clamp((t - a) / (1 - a), 0, 1); return Math.sqrt(1 - t * t); }
      function spanned(p, t) { for (var i = 1; i < p.length; i++) if (t <= p[i][0]) return lerp(p[i - 1][1], p[i][1], (t - p[i - 1][0]) / (p[i][0] - p[i - 1][0])); return 0; }
      var OUTLINES = [ // how wide the cage is from the floor (0) to the top (1), and how tall it wants to be
        [2.3, function (t) { return spanned([[0, 0.76], [0.3, 1], [0.6, 0.78], [1, 0]], t); }], [2.3, function (t) { return t < 0.38 ? 0.66 + 0.34 * Math.sin(t / 0.38 * TAU / 4) : dome(t, 0.38); }], [2.2, function (t) { return t < 0.5 ? 0.94 : 0.94 * dome(t, 0.5); }],
        [3, function (t) { return t < 0.25 ? 0.84 + 0.16 * Math.sin(t / 0.25 * TAU / 4) : Math.pow(dome(t, 0.25), 1.35); }], [2.3, function (t) { return t < 0.25 ? 1 - 0.55 * t : 0.8625 * Math.pow(dome(t, 0.25), 0.9); }], [2.4, function (t) { return spanned([[0, 0.58], [0.36, 1], [1, 0]], t); }],
        [2.7, function (t) { return t < 0.34 ? 0.72 + 0.28 * Math.sin(t / 0.34 * TAU / 4) : Math.pow(0.5 + 0.5 * Math.cos((t - 0.34) / 0.66 * TAU / 2), 0.8); }], [1.9, function (t) { return t < 0.45 ? 0.6 + 0.4 * Math.sin(t / 0.45 * TAU / 4) : dome(t, 0.45); }]
      ];
      // ---- The balls ---- drawn at a radius of 10 mm: [name, own colours, layers(sphere)]. A layer is [colour, shape].
      var ORB = ball([0, 0, 0], 10);
      function coat(where, up) { return function (x, y, z) { var r = Math.hypot(x, y, z); if (r < 8 || r > 12) return 2; return Math.max(r - 10 - clamp((y + 5.6) * 0.5, 0, up || 0.35) * (y < 0 ? 0.75 : 1), 9 - r, -5.6 - y, where(x / r * 10, y / r * 10, z / r * 10)); }; } // painted on the ball, 0.35 mm thick
      function smile(kind, y, R) { return face2(kind, R || 6.2).slice(0, 2).map(function (g, i) { return g && [i ? 'p' : 'i', onFront(ORB, g, y === undefined ? 0.6 : y, i ? 0.4 : 0.5)]; }).filter(Boolean); }
      function on2(g, y) { return function (x, v, z) { return z < 0 ? 5 : g(x, v - (y || 0)); }; }
      var BALLS = [
        ['Gem', [C.sky]], ['Plain ball', [C.sky]], ['Smiley', [C.lemon], function () { return smile(1); }],
        ['Kitty', [C.orange, C.pink], function () { return smile(5).concat([[0, sides(cap([4.8, 6.6, 0], [6.2, 11, 0], 3, 0.7))], [1, sides(cap([5, 7.8, 1.6], [6, 10, 1], 1.5, 0.5))]]); }],
        ['Bear', [C.caramel, C.cream], function () { return smile(1).concat([[0, sides(ball([6, 8, 0], 2.9))], [1, sides(ball([6.1, 8.1, 1.9], 1.6))]]); }], ['Bunny', [C.snow, C.pink], function () { return smile(11).concat([[0, sides(cap([3, 9, 0], [4.2, 15, -0.6], 2.1, 1.6))], [1, sides(cap([3.1, 10, 1.5], [4.1, 14.4, 0.7], 1.1, 0.8))]]); }],
        ['Frog', [C.lime, C.lemon], function () { return smile(6).concat([[0, sides(ball([4.6, 8.8, 1], 2.8))], [1, sides(ball([4.7, 9.2, 2.7], 1.6))]]); }], ['Panda', [C.snow, C.ink], function () { return smile(2).concat([[1, sides(ball([6, 8, 0], 2.9))]]); }],
        ['Chick', [C.lemon, C.orange], function () { return [[1, ell([0, -0.6, 9.8], [2, 1.2, 1.8])], ['i', onFront(ORB, sym2(at2(disc2(1), 3.4, 0)), 1.6, 0.5)], ['p', onFront(ORB, sym2(at2(ell2([0, 0], [1.2, 0.8]), 5.4, 0)), -0.6, 0.4)], [0, cap([0, 9.4, 0], [0.8, 12.6, -0.6], 1.3, 0.8)]]; }],
        ['Pumpkin', [C.orange, C.caramel, C.leaf], function () { return [[1, coat(function (x, y, z) { return (Math.abs(Math.cos(Math.atan2(z, x) * 4)) - 0.2) * Math.hypot(x, z) * 0.22; }, 0.3)], [2, cap([0, 9, 0], [0.9, 12.4, 0], 1.7, 1.2)], ['i', coat(on2(or2(sym2(at2(poly2([[-1.5, -1.2], [1.5, -1.2], [0, 1.6]]), 3.3, 2.4)), arc2(0, 0.8, 4.2, 215, 325, 0.75))), 0.6)]]; }],
        ['Skull', [C.snow], function () { return [['i', coat(on2(or2(sym2(at2(ell2([0, 0], [1.9, 2.3]), 3.4, 1.4)), at2(poly2([[-0.8, -0.8], [0.8, -0.8], [0, 0.9]]), 0, -1.4), rod2([-2.6, -3.7], [2.6, -3.7], 0.35), rod2([-1.3, -4.5], [-1.3, -2.9], 0.3), rod2([1.3, -4.5], [1.3, -2.9], 0.3))), 0.5)]]; }],
        ['Eyeball', [C.snow, C.sky], function () { return [[1, coat(on2(disc2(4.8), 0.6), 0.4)], ['i', coat(on2(disc2(2.4), 0.6), 0.75)], ['s', coat(on2(at2(disc2(0.8), 1.2, 1.4), 0.6), 1.05)]]; }],
        ['Eight ball', [C.ink, C.snow], function () { return [[1, coat(on2(disc2(4.6), 0.8), 0.4)], ['i', coat(on2(or2(arc2(0, 1.25, 1.1, 0, 359.9, 0.42), arc2(0, -1.3, 1.4, 0, 359.9, 0.42)), 0.8), 0.8)]]; }],
        ['Basketball', [C.orange], function () { return [['i', coat(function (x, y, z) { return Math.min(Math.abs(x), Math.abs(y - 0.5), Math.abs(Math.hypot(Math.abs(x) - 11.5, z) - 8.2) * 0.8) - 0.4; })]]; }],
        ['Earth', [C.blue, C.leaf, C.snow], function () { return [[1, coat(function (x, y, z) { return y > 7.6 ? 1 : (0.53 - fbm(x * 0.17 + 9, y * 0.2 + z * 0.16 + 5, 4)) * 9; }, 0.4)], [2, coat(function (x, y) { return 8 - y; }, 0.4)]]; }],
        ['Candy', [C.snow, C.cherry], function () { return [[1, coat(function (x, y, z) { return Math.sin(Math.atan2(z, x) * 3 + y * 0.18) * Math.hypot(x, z) * 0.3; })]]; }],
        ['Watermelon', [C.leaf, C.lime], function () { return [[1, coat(function (x, y, z) { return (Math.abs(Math.sin(Math.atan2(z, x) * 4 + Math.sin(y * 1.3) * 0.25)) - 0.32) * Math.hypot(x, z) * 0.24; })]]; }],
        ['Disco ball', [C.grape, C.silver], function () { return [[1, coat(function (x, y, z) { var la = Math.asin(clamp(y / 10, -1, 1)) * 10, r = Math.hypot(x, z), n = Math.max(6, Math.round(r * TAU / 2.6)), a = Math.atan2(z, x) / TAU * n; return Math.max(Math.abs(a - Math.round(a)) * r * TAU / n - 0.95, Math.abs(la / 2.6 - Math.round(la / 2.6)) * 2.6 - 0.95); }, 0.35)]]; }]
      ], BALL_NAMES = BALLS.map(function (b) { return b[0]; });
      var EARS = { Kitty: [6.2, 11, 0.7], Bear: [6, 8, 2.9], Panda: [6, 8, 2.9], Bunny: [4.2, 15, 1.6], Frog: [4.6, 8.8, 2.8], Chick: [0.8, 12.6, 0.8], Pumpkin: [0.9, 12.4, 1.2] }; // what sticks out: distance from the axis, height, radius
      function ballSide(gem, f) { // profile of a ball of radius 1 whose underside is a 41 degree cone down to the flat of radius f it stands on
        if (gem) return [[0, (f - 1) * 1.15], [f, (f - 1) * 1.15], [1, 0], [0.62, 0.52], [0, 0.52]];
        var a = 40 * TAU / 360, c = Math.cos(a), s = Math.sin(a), yb = -s - (c - f) / s * c, p = [[0, yb], [f, yb], [c, -s]], i;
        for (i = 1; i <= 24; i++) { var b = -a + (TAU / 4 + a) * i / 24; p.push([i === 24 ? 0 : Math.cos(b), Math.sin(b)]); }
        return p;
      }
      // The widest ball that can leave a cage of bars (point lists) of radius r from c: a flood fill through a distance field, 0.8 mm cells.
      function wayOut(bars, r, c, ext, cap) {
        var cs = 0.8, n = Math.ceil(ext * 2 / cs) + 3, o = c.map(function (v) { return v - ext; }), N = n * n * n, f = new Float64Array(N).fill(1e12), i, ax;
        function at(q) { var x = Math.round((q[0] - o[0]) / cs), y = Math.round((q[1] - o[1]) / cs), z = Math.round((q[2] - o[2]) / cs); return x < 0 || y < 0 || z < 0 || x >= n || y >= n || z >= n ? -1 : (z * n + y) * n + x; }
        bars.forEach(function (b) { for (var k = 1; k < b.length; k++) { var p = b[k - 1], q = b[k], m = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / 0.28) || 1; for (var j = 0; j <= m; j++) { var w = at([lerp(p[0], q[0], j / m), lerp(p[1], q[1], j / m), lerp(p[2], q[2], j / m)]); if (w >= 0) f[w] = 0; } } });
        var S = [1, n, n * n], v = new Int32Array(n), z = new Float64Array(n + 1), g = new Float64Array(n);
        for (ax = 0; ax < 3; ax++) for (var a = 0; a < n; a++) for (var b = 0; b < n; b++) { // exact distance transform, one axis at a time
          var base = a * S[(ax + 1) % 3] + b * S[(ax + 2) % 3], st = S[ax], k = 0, q, s;
          for (q = 0; q < n; q++) g[q] = f[base + q * st];
          v[0] = 0; z[0] = -1e12; z[1] = 1e12;
          for (q = 1; q < n; q++) { do { s = (g[q] + q * q - g[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k]); if (s <= z[k]) k--; else break; } while (k >= 0); k++; v[k] = q; z[k] = k > 0 ? s : -1e12; z[k + 1] = 1e12; }
          for (k = 0, q = 0; q < n; q++) { while (z[k + 1] < q) k++; f[base + q * st] = (q - v[k]) * (q - v[k]) + g[v[k]]; }
        }
        var start = at(c), stack = new Int32Array(N), seen = new Uint8Array(N), D = [1, -1, n, -n, n * n, -n * n];
        function leaves(R) {
          var lim = Math.pow((R + r) / cs, 2), sp = 0; seen.fill(0); stack[sp++] = start; seen[start] = 1;
          while (sp) { var u = stack[--sp], x = u % n, y = Math.floor(u / n) % n, w = Math.floor(u / n / n); if (!x || !y || !w || x === n - 1 || y === n - 1 || w === n - 1) return true; for (var d = 0; d < 6; d++) { var m = u + D[d]; if (!seen[m] && f[m] > lim) { seen[m] = 1; stack[sp++] = m; } } }
          return false;
        }
        var lo = 0.5, hi = cap; if (leaves(hi)) return hi;
        for (i = 0; i < 8; i++) { var mid = (lo + hi) / 2; if (leaves(mid)) lo = mid; else hi = mid; }
        return hi + 0.4;
      }
      // The cage as centre lines, and the size and place of the ball in it.
      function cagePlan(p, grown) {
        var o = OUTLINES[Math.round(p.cage)], weave = Math.round(p.weave), R = p.size, rb = p.strut, N = Math.round(p.sides), K = 40, bars = [], i, k, y0 = 1.8;
        var sets = weave === 2 ? [1, -1] : [1], n = weave === 2 ? Math.max(4, Math.round(N * 0.7)) : N;
        function bend1(t) { return [0, 1.5 * t, TAU / n * 1.5 * t, 0.28 * Math.sin(t * TAU * 2.5) * (1 - t)][weave]; }
        var line = [], y = y0 - 0.9;
        for (k = 0; k <= K; k++) { var t = k / K, r = R * o[1](t), a = bend1(t), q = line[k - 1]; if (q) y += Math.max(R * o[0] / K, Math.hypot(r * Math.cos(a) - q[0] * Math.cos(q[2]), r * Math.sin(a) - q[0] * Math.sin(q[2])) * STEEP); line.push([r, y, a]); }
        sets.forEach(function (s) { for (i = 0; i < n; i++) bars.push(line.map(function (q) { var a = i / n * TAU + s * q[2] + TAU / 4 + TAU / n / 2; return [q[0] * Math.cos(a), q[1], q[0] * Math.sin(a)]; })); });
        var gem = Math.round(p.ball) === 0, side = function (Rb) { return ballSide(gem, 2 / Rb); }, stand = y0 + 3.2;
        function centre(Rb) { return stand - side(Rb)[0][1] * Rb; }
        function room(Rb) { var c = centre(Rb), m = 1e9; var e = EARS[BALL_NAMES[Math.round(p.ball)]], k = Rb / 10; line.forEach(function (q) { m = Math.min(m, Math.hypot(q[0], q[1] - c)); if (e) m = Math.min(m, Rb + Math.hypot(q[0] - e[0] * k, q[1] - c - e[1] * k) - e[2] * k); }); return Math.max(3, m - rb - p.gap - 0.4); }
        var hi = 5; for (i = 0; i < 12; i++) hi = (hi + room(hi)) / 2;
        var c = centre(hi), ext = 6; line.forEach(function (q) { ext = Math.max(ext, q[0] + 4, Math.abs(q[1] - c) + 4); });
        var disc = []; for (i = 0; i <= 8; i++) { var w = []; for (k = 0; k <= 24; k++) w.push([line[0][0] * i / 8 * Math.cos(k / 24 * TAU), y0, line[0][0] * i / 8 * Math.sin(k / 24 * TAU)]); disc.push(w); } // the floor is closed
        var lo = wayOut(bars.concat(disc), rb, [0, c, 0], ext, hi + 3) + 1;
        if (hi < lo + 0.2 && (grown || 0) < 5) return cagePlan(Object.assign({}, p, { size: p.size * 1.06, sides: p.sides + (grown % 2 ? 1 : 0) }), (grown || 0) + 1); // a ball that fits could slip out: a little wider, then one more bar
        var Rb = lerp(lo, Math.max(hi, lo), p.fill);
        return { line: line, bars: bars, rb: rb, n: n, Rb: Rb, y: centre(Rb), stand: stand, prof: side(Rb), gem: gem, top: line[K][1], r0: line[0][0], held: hi >= lo, room: Math.max(0.3, room(Rb) + p.gap + 0.4 - Rb) };
      }
      function tubeAlong(pts, r) { // a round bar along a list of points, in one shell
        return outward(loft(pts.map(function (q, i) {
          var a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(u[0], u[1], u[2]); u = u.map(function (v) { return v / l; });
          var h = Math.hypot(u[0], u[1]) || 1, e = [u[1] / h, -u[0] / h, 0], f = [u[1] * e[2] - u[2] * e[1], u[2] * e[0] - u[0] * e[2], u[0] * e[1] - u[1] * e[0]], o = [];
          for (var k = 0; k < 10; k++) { var c = r * Math.cos(k / 10 * TAU), s = r * Math.sin(k / 10 * TAU); o.push([q[0] + e[0] * c + f[0] * s, q[1] + e[1] * c + f[1] * s, q[2] + e[2] * c + f[2] * s]); }
          return o;
        })));
      }
      function buildRattle(p, draft) {
        var M = new Model(), P = keep(['plan', p.cage, p.weave, p.size, p.strut, p.sides, p.gap, p.fill, p.ball].join(), function () { return cagePlan(p); }), cageC = tint(p.cCage, C.lilac), i;
        P.bars.forEach(function (b, i) { M.add('bar' + i, 'cage', p.stripe > 0.5 ? tint(-1, RAINBOW[i % P.n % RAINBOW.length]) : cageC, tubeAlong(b, P.rb).map(function (v, i) { return i % 3 === 1 ? Math.max(v, 0.3) : v; })); });
        // Floor, and the hub where the bars meet, which carries whatever stands on top
        var fl = Math.round(p.floor), Rf = P.r0 + P.rb, form = FLOOR_FORM[fl], sole = fl ? or2(disc2(Rf + 0.8), shape2(form, Rf + FLOOR_GROW[fl])) : disc2(Rf + 3);
        M.add('floor', 'cage', tint(p.cFloor, C.mint), plate(['floor', fl, Rf.toFixed(2), draft].join(), sole, Rf + 14, 0, 1.8, { cell: draft ? 0.6 : 0.35, top: 0.5, foot: 0.3 }));
        var top = Math.round(p.top), fig = top > 3, K = p.topSize / 100, hr = fig ? Math.max(3, footOf(top - 4) * K + 0.3) : 3.4, y = P.top - P.rb * 0.5, h2 = y + hr + 1.2, topC = tint(p.cTop, top === 2 ? C.leaf : top === 1 ? C.gold : C.pink);
        M.add('hub', 'cage', cageC, turnedUp(top === 0 ? [[0, y], [hr, y + hr], [hr, h2 - 0.4], [hr - 0.4, h2]] : [[0, y], [hr, y + hr], [hr, h2 - 0.5], [hr - 0.5, h2]], 48));
        if (fig) addFigure(M, 'cage', '', top - 4, K, [0, h2, 0], 0, p.cTop, draft);
        else if (top === 1) M.add('loop', 'cage', topC, upright(chunk(cutout(cut2(or2(at2(disc2(5.2), 0, 6.2), poly2([[-3.7, 2.5], [-1.2, 0], [1.2, 0], [3.7, 2.5]])), or2(at2(disc2(2.8), 0, 6.2), poly2([[-1.98, 8.18], [1.98, 8.18], [0, 10.16]]))), [-6, 0], [6, 12], 0.25), -1.7, 1.7, 0.4, 0.4), 0).map(function (v, i) { return i % 3 === 1 ? v + h2 - 0.2 : v; }));
        else if (top === 2) M.add('stem', 'cage', topC, tubeAlong([[0, h2 - 0.5, 0], [0, h2 + 1.5, 0], [0.5, h2 + 3.5, 0], [1.6, h2 + 5.4, 0], [3, h2 + 7, 0]], 2.1));
        else if (top === 3) M.add('spike', 'cage', topC, turnedUp([[2.6, h2 - 0.3], [2.6, h2], [1, h2 + 6], [3, h2 + 8], [0.4, h2 + 14]], 40));
        else M.add('knob', 'cage', topC, turnedUp([[2.4, h2 - 0.4], [4, h2 + 1.2], [4.6, h2 + 3], [4, h2 + 4.8], [2.4, h2 + 6], [0.4, h2 + 6.4]], 48));
        // The ball at its spot, and the pedestal under it
        var B = BALLS[Math.round(p.ball)], k = P.Rb / 10, own = B[1], ballC = tint(p.cBall, own[0]);
        M.add('ball', 'ball', ballC, shift(turnedUp(P.prof.map(function (q) { return [q[0] * P.Rb, q[1] * P.Rb]; }), P.gem ? 8 : 64), [0, P.y, 0]));
        if (B[2]) B[2]().forEach(function (l, i) {
          var c = l[0] === 'i' ? hex(C.ink) : l[0] === 'p' ? hex(C.pink) : l[0] === 's' ? hex(C.snow) : l[0] === 0 ? ballC : hex(own[l[0]]);
          M.add('orb' + i, 'ball', c, shift(keep(['orb', B[0], i, draft].join(), function () { return sculpt(l[1], [-13, -7, -12], [13, 19, 12.5], draft ? 0.5 : 0.3, { prop: 0 }); }), [0, P.y, 0], 0, 0, 0, k));
        });
        M.add('pin', 'pin', cageC, turnedUp([[3.4, 1.4], [3.4, P.stand - 1.6], [1.7, P.stand + 0.3], [1.5, P.stand + 0.4]], 24));
        M.L = { room: P.room, held: P.held, up: Math.max(1, P.room) };
        return M;
      }
//#page
      var pop = { x: 0, z: 0, y: 0, vx: 0, vy: 0, vz: 0, a: 0, w: 0, on: false };
      function shake() { var a = Math.random() * TAU; pop.on = true; pop.vx = 60 * Math.cos(a); pop.vz = 60 * Math.sin(a); pop.vy = 70; pop.w = Math.random() < 0.5 ? 9 : -9; pop.left = 1.6; return true; }
      function rattling(B, t, dt, rig, M) {
        if (pop.on) {
          pop.left -= dt; pop.vy -= 420 * dt; pop.x += pop.vx * dt; pop.y += pop.vy * dt; pop.z += pop.vz * dt; pop.a += pop.w * dt; pop.w *= Math.exp(-dt);
          var r = Math.hypot(pop.x, pop.z), R = rig.L.room, hit = 0;
          if (r > R) { var nx = pop.x / r, nz = pop.z / r, v = pop.vx * nx + pop.vz * nz; if (v > 0) { pop.vx -= 1.8 * v * nx; pop.vz -= 1.8 * v * nz; hit = v; } pop.x = nx * R; pop.z = nz * R; }
          if (pop.y < 0) { hit = Math.max(hit, -pop.vy * 0.5); pop.y = 0; pop.vy = pop.left > 0 ? -pop.vy * 0.75 : 0; }
          if (pop.y > rig.L.up) { pop.y = rig.L.up; pop.vy = -Math.abs(pop.vy) * 0.7; hit = Math.max(hit, 20); }
          if (hit > 14) Stage.knock([760 + Math.random() * 300]);
          if (pop.left <= 0) { var k = Math.exp(-6 * dt); pop.x *= k; pop.z *= k; pop.vx *= k; pop.vz *= k; if (Math.hypot(pop.x, pop.z) + pop.y < 0.05) pop.on = false; }
        }
        if (B.ball) { nudge(B.ball, M, pop.x, pop.y, pop.z); twirl(B.ball, M, rig, 0, 0, pop.a); }
        return pop.on;
      }
      window.MM_PIECES = function (p) { return buildRattle(p, true).entries; };
      window.MM_POSES = function (p) { if (!buildRattle(p, true).L.held) throw new Error('the ball can slip out of the cage'); return [0, 0.35, 0.8].map(function (a) { return { name: 'turned ' + a, between: ['cage', 'ball'], move: { ball: turnAt(0, 0, a) } }; }); };
      function look(label, v) { return { label: label, values: Object.assign({ cage: 0, weave: 0, sides: 7, size: 22, strut: 1.7, stripe: 0, ball: 2, fill: 0.5, floor: 0, top: 0, topSize: 90, cCage: -1, cFloor: -1, cBall: -1, cTop: -1 }, v) }; }
      window.MM_GENERATOR = tabletopPage({
        build: buildRattle, code: 'MM-048', category: 'DESK // FIDGETS', title: 'Rattle Ball Cage', fileName: 'Rattle_Ball_Cage', tilt: 14, minFrame: 80, view: [14, 12], openGroups: ['Cage'], hint: 'Tap the cage to rattle the ball', idle: ['swell'],
        partNames: Object.assign({ floor: 'Floor', hub: 'Hub', knob: 'Knob', loop: 'Loop', stem: 'Stem', spike: 'Spike', figure: 'Figure', ball: 'Ball', pin: 'Snap-off pedestal' }, numbered2('bar', 'Bar', 24), numbered2('orb', 'Ball detail', 6)),
        parameters: [
          choice('Cage', 'cage', 'Cage shape', CAGES), choice('Cage', 'weave', 'Bars', WEAVES), choice('Cage', 'top', 'On top', TOPS), choice('Cage', 'floor', 'Floor', FLOORS), slider('Cage', 'sides', 'Number of bars', '', 5, 10, 1, 7), slider('Cage', 'size', 'Cage radius (grows a little if the ball would not fit)', ' mm', 16, 28, 1, 22), slider('Cage', 'strut', 'Bar thickness (radius)', ' mm', 1.3, 2.5, 0.1, 1.7),
          choice('Cage', 'stripe', 'Rainbow bars', ['Off', 'On']), slider('Cage', 'topSize', 'Figure size', '%', 60, 130, 5, 90, { showIf: function (p) { return p.top > 3; } }),
          choice('Ball', 'ball', 'Ball', BALL_NAMES, 2), slider('Ball', 'fill', 'Ball size (small to large)', '', 0, 1, 0.05, 0.5, { format: function (v) { return Math.round(v * 100) + '%'; } }), slider('Ball', 'gap', 'Rattle room around the ball', ' mm', 0.4, 1.5, 0.1, 0.6)
        ],
        looks: [
          look('Jail bird', { cage: 2, ball: 8, cCage: C.gold, cFloor: C.pink, top: 1 }), look('Pumpkin patch', { cage: 7, ball: 9, cCage: C.orange, cFloor: C.leaf, top: 2 }), look('Kitty lantern', { weave: 2, ball: 3, cCage: C.sky, cFloor: C.lemon, floor: 5 }), look('Dragon gem', { cage: 6, weave: 1, ball: 0, cCage: C.gold, cFloor: C.grape, cBall: C.cherry, top: 3 }),
          look('Space capsule', { cage: 3, ball: 14, cCage: C.silver, cFloor: C.navy, floor: 4, top: 18 }), look('Rainbow swirl', { cage: 1, weave: 1, stripe: 1, sides: 8, ball: 2, cFloor: C.snow, floor: 1, top: 17 }), look('Bunny hutch', { cage: 4, ball: 5, cCage: C.lime, cFloor: C.leaf, floor: 1, cTop: C.pink }), look('Spooky skull', { cage: 0, weave: 3, ball: 10, cCage: C.grape, cFloor: C.ink, top: 14 }),
          look('Frog bell', { cage: 4, weave: 2, ball: 6, cCage: C.leaf, cFloor: C.blue, floor: 1, top: 15 }), look('Disco time', { cage: 5, ball: 17, cCage: C.ink, cFloor: C.pink, floor: 4, top: 1 }), look('Candy crystal', { cage: 5, weave: 2, ball: 15, cCage: C.pink, cFloor: C.mint, floor: 3 }), look('Bear hug', { cage: 7, weave: 3, ball: 4, cCage: C.peach, cFloor: C.cocoa, top: 5 }),
          look('Slam dunk', { cage: 2, weave: 2, ball: 13, cCage: C.snow, cFloor: C.cherry, top: 1 }), look('Watching you', { cage: 1, ball: 11, cCage: C.teal, cFloor: C.lilac, floor: 2, top: 7 })
        ],
        cats: [{ key: 'ball', label: 'Balls', items: BALL_NAMES, view: [16, 14], only: /^(ball|orb)/ }, { key: 'cage', label: 'Cage shapes', items: CAGES, view: [14, 8], only: /^(bar|floor|hub|knob)/, with: { top: 0 } }, { key: 'weave', label: 'Bars', items: WEAVES, view: [14, 8], only: /^(bar|floor|hub|knob)/, with: { cage: 1, top: 0 } },
          { key: 'top', label: 'On top', items: TOPS, view: [18, 16], only: /^(hub|knob|loop|stem|spike|figure)/ }, { key: 'floor', label: 'Floors', items: FLOORS, view: [0, 60], only: /^floor$/ }],
        paints: [['Bars', 'cCage'], ['Floor', 'cFloor'], ['Ball', 'cBall'], ['Top', 'cTop']],
        own: function (p, k) { return { cCage: C.lilac, cFloor: C.mint, cBall: BALLS[p.ball][1][0], cTop: p.top > 3 ? FIGS[p.top - 4].own[0] : [C.pink, C.gold, C.leaf, C.pink][p.top] }[k]; },
        react: { ball: ['drop', /ball/, ['star', 'spark']], cage: ['hop', null, ['star']], weave: ['swell', /cage/], top: ['swell', /cage/, ['heart', 'star']] },
        tap: shake, tick: rattling
      });
