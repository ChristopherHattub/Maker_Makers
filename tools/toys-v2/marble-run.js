      // =======================================================================
      // Marble Run (source: tools/toys-v2/marble-run.js): marbles roll down sloped tracks, drop through a gap onto the next one and collect in a
      // ramp in the base. Every track has a 45 degree underside, so the tower prints standing with no supports. Eight little worlds to pick from.
      // The Simulate tab drops balls through the same layout (a small 2D physics model, only for show).
      // =======================================================================
      var BOARD = 4, POST = 4.5, FLOOR = 3, LIP_W = 2.4, BASE_H = 6, FOOT_BACK = 14, FOOT_FRONT = 24, MARGIN = 2.5, G = 9810; // mm, mm/s2
      var WORLDS = ['Treehouse', 'Castle', 'Candy land', 'Outer space', 'Ocean', 'Circus', 'Toy blocks', 'Winter'], LIPS = ['Plain', 'Scallops', 'Pickets', 'Battlements', 'Waves', 'Bumps'], BADGE = ['None', 'Dots', 'Stars', 'Hearts', 'Diamonds', 'Stripes', 'Flowers'], TOPS = ['None'].concat(CRITTERS), RAINBOWS = ['World colours', 'Rainbow', 'Sunset', 'Sea', 'Sorbet', 'Forest'], ON = ['Off', 'On'];
      var TRACKS = [null, [C.red, C.ember, C.sunny, C.moss, C.sky, C.blue, C.violet], [C.wine, C.red, C.ember, C.sunny], [C.midnight, C.blue, C.teal, C.sky, C.mint], [C.rose, C.sunny, C.mint, C.lilac, C.sky], [C.forest, C.moss, C.sand, C.oak, C.walnut]];
      //            board, posts, base, collector, picture on the board, its second colour, tracks, things on the base, post top
      var WORLD = [{ c: [C.sky, C.walnut, C.moss, C.oak, C.snow, C.forest], t: [C.oak, C.red, C.moss, C.sunny], d: ['mushroom', 'bush'], top: 'mushroom', lip: 2, badge: 6 }, { c: [C.sand, C.grey, C.forest, C.teal, C.grey, C.red], t: [C.red, C.blue, C.sunny, C.violet], d: ['bush', 'pine'], top: 'turret', lip: 3, badge: 4 }, { c: [C.rose, C.snow, C.mint, C.violet, C.snow, C.sunny], t: [C.mint, C.sunny, C.lilac, C.sky], d: ['gumdrop', 'lollipop'], top: 'gumdrop', lip: 1, badge: 1 },
        { c: [C.midnight, C.silver, C.violet, C.teal, C.sunny, C.ember], t: [C.ember, C.teal, C.lilac, C.sunny], d: ['rock', 'rocket'], top: 'star', lip: 0, badge: 2 }, { c: [C.sky, C.oak, C.sand, C.blue, C.snow, C.teal], t: [C.teal, C.sunny, C.blue, C.ember], d: ['coral', 'boat'], top: 'star', lip: 4, badge: 0 }, { c: [C.ivory, C.red, C.red, C.blue, C.red, C.sunny], t: [C.blue, C.sunny, C.red, C.teal], d: ['beachball', 'cube'], top: 'beachball', lip: 1, badge: 2 },
        { c: [C.sunny, C.red, C.forest, C.blue, C.snow, C.ember], t: [C.red, C.blue, C.moss, C.ember], d: ['cube', 'cube'], top: 'cube', lip: 5, badge: 0 }, { c: [C.blue, C.snow, C.snow, C.sky, C.snow, C.sky], t: [C.red, C.snow, C.forest, C.sky], d: ['snowman', 'pine'], top: 'pine', lip: 4, badge: 1 }];
      function layout(p) {
        var d = p.ball, r = d / 2, c = p.clear, D = d + 2 * c, K = D + LIP_W;
        var s = Math.tan(p.slope * Math.PI / 180);
        var W = p.width, gap = d + 4, n = p.levels;
        var ct = FLOOR + K - D / 2;           // underside thickness at the ball plane (45 degree chamfer)
        var hl = Math.max(3, d * p.lip / 100); // front lip height
        var levels = [], i;
        function mk(i, isRamp) {
          var dir = i % 2 === 0 ? 1 : -1;
          var len = isRamp ? W : W - gap;
          var xs = -dir * W / 2;
          return { i: i, dir: dir, ramp: isRamp, len: len, xs: xs, xe: xs + dir * len, drop: len * s, yc: 0 };
        }
        for (i = 0; i <= n; i++) levels.push(mk(i, i === n));
        function floorY(lv, x) { return lv.yc + lv.drop / 2 - lv.drop * ((x - lv.xs) * lv.dir / lv.len); }
        var ramp = levels[n];
        ramp.yc = BASE_H + 3 + ramp.drop / 2;
        for (i = n - 1; i >= 0; i--) {
          var up = levels[i], low = levels[i + 1], need = -1e9, k, x, lo, hi;
          lo = Math.max(Math.min(up.xs, up.xe), Math.min(low.xs, low.xe));
          hi = Math.min(Math.max(up.xs, up.xe), Math.max(low.xs, low.xe));
          up.yc = 0;
          for (k = 0; k <= 40; k++) {
            x = lo + (hi - lo) * k / 40;
            need = Math.max(need, floorY(low, x) + d + MARGIN + ct - floorY(up, x));
          }
          up.yc = need;
        }
        var top = levels[0];
        var H = top.yc + top.drop / 2 + d + 16;
        var L = { d: d, r: r, c: c, D: D, K: K, W: W, s: s, gap: gap, n: n, ct: ct, hl: hl, levels: levels, H: H, zc: D / 2,
          floorY: floorY, zMin: -(BOARD + FOOT_BACK), zMax: K + FOOT_FRONT };
        L.zOff = -(L.zMin + L.zMax) / 2;
        // Collision segments for the ball plane: [x1, y1, x2, y2]
        var segs = [];
        for (i = 0; i <= n; i++) {
          var lv = levels[i], ys = floorY(lv, lv.xs), ye = floorY(lv, lv.xe);
          segs.push([lv.xs, ys, lv.xe, ye]);
          if (!lv.ramp) {
            segs.push([lv.xs, ys - ct, lv.xe, ye - ct]);
            segs.push([lv.xe, ye, lv.xe, ye - ct]);
          }
        }
        segs.push([-W / 2, 0, -W / 2, H], [W / 2, 0, W / 2, H]);
        L.segs = segs;
        return L;
      }

      function skyline(k, w, H) { // the outline of the back board: its top edge
        function bumps(n, r) { return function (x, y) { var a = 2 * w / n, u = x + w, i = clamp(Math.floor(u / a), 0, n - 1); return Math.hypot(u - (i + 0.5) * a, (y - H) * (a / 2) / r) - a / 2; }; }
        var box = function (x, y) { return Math.max(Math.abs(x) - w, y - H, -y); };
        if (k === 0) return or2(box, bumps(5, w * 0.22), at2(disc2(w * 0.3), -w * 0.2, H + 2), at2(disc2(w * 0.26), w * 0.36, H));
        if (k === 1) return or2(box, function (x, y) { var u = ((x + w) / (2 * w) * 6.5) % 1; return Math.max(u < 0.62 && u >= 0 ? -1 : 1, y - H - 7, H - 1 - y, Math.abs(x) - w); }, at2(box2(w * 0.24, 16, 0.2), 0, H), function (x, y) { var u = ((x / (w * 0.24) * 1.25 + 0.5) % 1 + 1) % 1; return Math.max(Math.abs(x) - w * 0.24, Math.abs(u - 0.5) - 0.3, y - H - 21, H - y); });
        if (k === 2) return or2(box, bumps(7, 9)); if (k === 3) return or2(box, at2(ell2([0, 0], [w * 0.8, 20]), 0, H - 1)); if (k === 4) return or2(box, function (x, y) { return Math.max(y - H - 5 - 5 * Math.sin(x / w * 7), Math.abs(x) - w, H - 1 - y); });
        if (k === 5) return or2(box, poly2([[-w, H - 0.5], [w, H - 0.5], [w * 0.12, H + 26], [-w * 0.12, H + 26]])); if (k === 6) return or2(box, function (x, y) { var u = ((x + w) / (2 * w) * 6) % 1; return Math.max(Math.abs(u - 0.5) * w / 3 - w * 0.095, Math.abs(x) - w, y - H - 5, H - 1 - y); });
        return or2(box, poly2([[-w, H - 0.5], [w, H - 0.5], [w * 0.62, H + 16], [w * 0.3, H + 5], [-w * 0.2, H + 25], [-w * 0.62, H + 6], [-w * 0.8, H + 12]]));
      }
      function boardArt(k, w, H) { // flat pictures on the board: [first colour, second colour]
        var F = rng(k * 5 + 2), n = Math.round(w * H / 900), i, a = [], b = [];
        function spot() { return [(F() * 1.7 - 0.85) * w, H * (0.12 + 0.84 * F())]; }
        function each(m, l, f) { for (i = 0; i < m; i++) l.push(f(spot(), i)); }
        function cl(q, r) { return or2(at2(disc2(r), q[0], q[1]), at2(disc2(r * 0.72), q[0] - r, q[1] - r * 0.25), at2(disc2(r * 0.75), q[0] + r, q[1] - r * 0.2)); }
        if (k === 0) { each(n * 0.5, a, function (q) { return cl(q, 5); }); b.push(function (x, y) { return H * 0.93 + 3 * Math.sin(x / 5) - y; }); each(n * 0.5, b, function (q, i) { return at2(SIGNS.Leaf, q[0], q[1], i * 50, 5); }); }
        else if (k === 1) { a.push(function (x, y) { var r = Math.floor(y / 9), u = ((x / 18 + (r & 1) * 0.5) % 1 + 1) % 1, v = y / 9 - r; return hash2(Math.floor(x / 18 + (r & 1) * 0.5), r, 4) < 0.62 ? 1 : Math.max(Math.abs(u - 0.5) * 18 - 7.6, Math.abs(v - 0.5) * 9 - 3.1); }); b.push(at2(SIGNS.Shield, 0, H + 6, 0, w * 0.13)); }
        else if (k === 2) { each(n, a, function (q, i) { return at2(rod2([-3, 0], [3, 0], 1.3), q[0], q[1], i * 40); }); each(n, b, function (q, i) { return at2(rod2([-3, 0], [3, 0], 1.3), q[0], q[1], i * 67 + 20); }); }
        else if (k === 3) { each(n * 1.3, a, function (q, i) { return at2(star2(5, 2.6 + 1.6 * (i % 3), 1.4 + 0.6 * (i % 3)), q[0], q[1], i * 20); }); b.push(at2(or2(disc2(8), ell2([0, 0], [14, 2.4])), w * 0.35, H * 0.93, 18), at2(disc2(6), -w * 0.5, H * 0.42)); }
        else if (k === 4) { each(n * 0.9, a, function (q, i) { return at2(ring2(2.2 + i % 3, 0.8), q[0], q[1]); }); each(n * 0.45, b, function (q, i) { var f = i % 2 ? 1 : -1; return at2(function (x, y) { x *= f; return or2(ell2([0, 0], [6, 3.6]), poly2([[-4.6, 0], [-9, 3.6], [-9, -3.6]]))(x, y); }, q[0], q[1]); }); }
        else if (k === 5) { a.push(function (x, y) { var u = ((x / w * 3.5 + 0.5) % 1 + 1) % 1; return (Math.abs(u - 0.5) - 0.25) * w / 3.5; }); b.push(at2(star2(5, 9, 4), 0, H + 11)); }
        else if (k === 6) { each(n * 0.7, a, function (q, i) { return at2([box2(4, 4, 0.8), disc2(4.4), poly2([[-5, -4], [5, -4], [0, 5]])][i % 3], q[0], q[1], i * 15); }); each(n * 0.7, b, function (q, i) { return at2([disc2(4), poly2([[-5, -4], [5, -4], [0, 5]]), box2(4, 4, 0.8)][i % 3], q[0], q[1], i * 25); }); }
        else { each(n, a, function (q, i) { return at2(or2(fan2(6, or2(rod2([0, 0], [0, 4.6], 0.65), sym2(rod2([0, 2.6], [1.7, 4], 0.55)))), disc2(1)), q[0], q[1], i * 13, 0.8 + 0.25 * (i % 3)); }); each(n, b, function (q) { return at2(disc2(1.3), q[0], q[1]); }); }
        return [or2.apply(null, a), or2.apply(null, b)];
      }
      function postTop(kind) {
        if (kind === 'star') return [{ name: 'star', color: hex(C.sunny), tris: keep('ptstar', function () { return merge([lathe([[4, 0], [2, 3.4], [2, 6]], 32), sculpt(put(slab(star2(5, 9.4, 4.6), 2.2, 0.8), [0, 12, 0]), [-10, 3, -3], [10, 22.4, 3], 0.45, { prop: 1 })]); }) }];
        if (kind === 'turret') return [{ name: 'turret', color: hex(C.grey), tris: keep('pttu', function () { return lathe([[6, 0], [6, 9], [7.4, 10.6], [7.4, 12.4]], 40); }) }, { name: 'roof', color: hex(C.red), tris: keep('pttr', function () { return lathe([[7.6, 12.2], [7.6, 12.8], [0.05, 27]], 40); }) }];
        return decor(kind, kind === 'pine' ? 0.9 : 1);
      }
      function buildRun(p) {
        var M = new Model(), L = layout(p), k = Math.round(p.world), wd = WORLD[k], n = L.n, W = L.W, K = L.K, D = L.D, H = L.H, o = W / 2 + POST, lip = p.lipStyle < 0 ? wd.lip : Math.round(p.lipStyle), key = [p.ball, p.clear, p.levels, p.width, p.slope, p.lip].join(), i, col = function (v, j) { return tint(v, wd.c[j]); };
        function add(name, c, make) { M.add(name.replace(/_\d$/, ''), 'run', c, keep(['mrun', name, key].join(), make)); }
        // Back board with its pictures, 0.35 mm proud: far less than the room the marble has
        var sky = skyline(k, o, H);
        add('board' + k, col(p.cBoard, 0), function () { return upright(prism(cutout(sky, [-o - 1, 0], [o + 1, H + 32], 0.7, { tol: 0.05, exact: true }), -BOARD, 0, 0)); });
        if (p.art) { var art = boardArt(k, o, H); [0, 1].forEach(function (j) { add('art' + j + k, col(j ? p.cArt2 : p.cArt, 4 + j), function () { var g = cutout(function (x, y) { return Math.max(art[j](x, y), sky(x, y) + 1.2, BASE_H + 1 - y, j ? -99 : 0.4 - art[1](x, y)); }, [-o - 1, 0], [o + 1, H + 32], 0.55, { tol: 0.06, exact: true, min: 3 }); return g.length ? upright(prism(g, -0.5, 0.35, 0)) : new Float32Array(0); }); }); }
        // Posts with a flared head that carries a figure
        add('posts', col(p.cPosts, 1), function () {
          var zm = (K - BOARD) / 2, hz = (K + BOARD) / 2 + 0.4;
          function r(hx, z, y) { return [[-hx, y, z], [hx, y, z], [hx, y, -z], [-hx, y, -z]]; }
          return [-1, 1].map(function (s) { return shift(outward(loft([r(POST / 2, hz, 0), r(POST / 2, hz, H - 7), r(7.6, Math.max(hz, 7.6), H - 1.4), r(7.6, Math.max(hz, 7.6), H + 0.8), r(7, Math.max(hz, 7.6) - 0.6, H + 1.4)])), [s * (W / 2 + POST / 2), 0, zm]); });
        });
        // Base
        add('base', col(p.cBase, 2), function () { var q = outline([[-o - 10, -L.zMax], [o + 10, -L.zMax], [o + 10, -L.zMin], [-o - 10, -L.zMin]], 9, 8); return merge([prism([{ outer: q.P, holes: [] }], 0, BASE_H, 1.4)]); });
        // Tracks. A front rail in the next colour carries the pattern.
        var pal = Math.round(p.colours) ? TRACKS[Math.round(p.colours)] : wd.t;
        function rail(u) { var f, e; // extra height above the lip
          if (lip === 1) { e = ((u / 10) % 1 + 1) % 1 - 0.5; return Math.sqrt(Math.max(0, 0.25 - e * e)) * 6; } f = ((u / 8) % 1 + 1) % 1; if (lip === 2) return f < 0.62 ? 1.6 + 3 * Math.max(0, 1 - Math.abs(f - 0.31) / 0.31) : 0; if (lip === 3) return f < 0.55 ? 3 : 0; if (lip === 4) return 1.4 + 1.4 * Math.sin(u / 12 * TAU); if (lip === 5) { f = ((u / 14) % 1 + 1) % 1; return f < 0.5 ? 2.4 : 0; } return 0; }
        for (i = 0; i <= n; i++) (function (i) {
          var lv = L.levels[i], x0 = Math.min(lv.xs, lv.xe), x1 = Math.max(lv.xs, lv.xe), c1 = lv.ramp ? tint(p.cTray, wd.c[3]) : hex(pal[i % pal.length]), c2 = lv.ramp ? tint(p.cBadge, C.snow) : hex(pal[(i + 1) % pal.length] === pal[i % pal.length] ? C.snow : pal[(i + 1) % pal.length]);
          if (lv.dir > 0 || lv.ramp) x0 -= 1; if (lv.dir < 0 || lv.ramp) x1 += 1;
          var fy = function (x) { return L.floorY(lv, x); }, low = lv.ramp ? BASE_H - 1 : null, nm = lv.ramp ? 'collector' : 'level' + (i + 1);
          add(nm + '_' + lip, c1, function () {
            function ring(x) { var y = fy(x); return (low !== null ? [[-1, low], [K - 0.4, low], [K - 0.4, y], [-1, y]] : [[-1, y - FLOOR - K - 1], [K - 0.03, y - FLOOR], [K - 0.03, y], [-1, y]]).map(function (q) { return [x, q[1], q[0]]; }); }
            var pts = [[x0, low === null ? fy(x0) - FLOOR : low], [x1, low === null ? fy(x1) - FLOOR : low]], m = Math.round((x1 - x0) * 2), j, x;
            for (j = 0; j <= m; j++) { x = x1 - (x1 - x0) * j / m; pts.push([x, fy(x) + L.hl + rail(x - lv.xs)]); }
            return [outward(loft([ring(x0), ring(x1)])), plank(simple(pts, 0.05), [], D, K, 0, 0)];
          });
          var bd = p.badge < 0 ? wd.badge : Math.round(p.badge);
          if (bd) add(nm + '_badges' + bd, c2, function () {
            var h = L.hl + FLOOR, r = Math.min(h * 0.36, 3.8), f = [null, disc2(r * 0.8), star2(5, r * 1.15, r * 0.55), heart2(r * 0.95), poly2([[0, r * 1.1], [r * 0.85, 0], [0, -r * 1.1], [-r * 0.85, 0]]), at2(box2(r * 0.42, h * 0.46, 0.3), 0, 0, -20), cut2(fan2(5, at2(disc2(r * 0.42), 0, r * 0.68)), disc2(r * 0.3))][bd], a = Math.max(r * 2.9, 9), m = Math.floor((x1 - x0 - 6) / a), l = [], g = cutout(f, [-r * 1.3, -h / 2], [r * 1.3, h / 2], 0.22, { tol: 0.03, exact: true });
            for (var j = 0; j <= m; j++) { var x = (x0 + x1) / 2 + (j - m / 2) * a; l.push(shift(upright(prism(g, K - 0.5, K + 0.3, 0.3)), [x, fy(x) + (L.hl - FLOOR) / 2, 0])); }
            return l;
          });
        })(i);
        // Figures: an animal on the post where the marble starts, something from this world on the other post and on the base
        function stand(list, tag, x, y, z, ry) { list.forEach(function (e) { M.add(tag + e.name, 'run', e.color, keep(['mrf', tag, e.name, k, p.topper, p.hat, key].join(), function () { return shift(e.tris, [x, y, z], 0, ry || 0); })); }); }
        var tp = Math.round(p.topper), zc = (K - BOARD) / 2, side = -1;
        if (tp) { var R = 6.6; stand(buddy(tp - 1, R, { hat: Math.round(p.hat) }), 'pal_', side * (W / 2 + POST / 2), H + 1.1, zc - 0.5, 14); }
        stand(postTop(wd.top), 'top_', W / 2 + POST / 2, H + 1.1, zc); if (!tp) stand(postTop(wd.top), 'top2_', -W / 2 - POST / 2, H + 1.1, zc);
        if (p.props) [[-0.98, 0, 1], [-0.7, 1, 0.8], [0.7, 0, 0.8], [0.98, 1, 1]].forEach(function (q, j) { stand(decor(wd.d[q[1]], q[2]), 'prop' + j + '_', q[0] * W / 2, BASE_H - 0.2, K + 12 + (j % 3 ? 3 : -1)); });
        M.L = { p: p };
        return M;
      }
//#page
      // -----------------------------------------------------------------------
      // The page: balls rolling through the same layout, in two dimensions. Only for show, never exported.
      // -----------------------------------------------------------------------
      function newSim() { return { sig: '', L: null, balls: [], delivered: 0, feed: false, feedT: 0, seq: 0 }; }
      var sim = newSim();
      var BALL_COLORS = ['#e5484d', '#f5b83d', '#3d9be9', '#46b96b', '#a35be0', '#ff8a3d'];
      var MAX_BALLS = 12;

      function segContact(b, s, r, dt) {
        var ax = s[0], ay = s[1], dx = s[2] - ax, dy = s[3] - ay;
        var t = clamp(((b.x - ax) * dx + (b.y - ay) * dy) / (dx * dx + dy * dy), 0, 1);
        var nx = b.x - (ax + dx * t), ny = b.y - (ay + dy * t), d2 = nx * nx + ny * ny;
        if (d2 >= r * r || d2 < 1e-12) return;
        var dist = Math.sqrt(d2);
        nx /= dist; ny /= dist;
        b.x += nx * (r - dist); b.y += ny * (r - dist);
        var vn = b.vx * nx + b.vy * ny;
        if (vn < 0) {
          var e = -vn > 80 ? 0.3 : 0;
          b.vx -= (1 + e) * vn * nx; b.vy -= (1 + e) * vn * ny;
        }
        if (ny > 0.2) {
          // rolling, not sliding: a solid ball picks up only 5/7 of the slope's pull
          var tx = -ny, ty = nx, gt = -G * ty;
          b.vx -= (2 / 7) * gt * dt * tx; b.vy -= (2 / 7) * gt * dt * ty;
          var damp = 1 - 0.25 * dt;
          b.vx *= damp; b.vy *= damp;
        }
      }

      function simStep(S, dt) {
        var L = S.L, r = L.r, i, j, k, b;
        for (i = 0; i < S.balls.length; i++) {
          b = S.balls[i];
          b.vy -= G * dt;
          var sp = Math.sqrt(b.vx * b.vx + b.vy * b.vy);
          if (sp > 2500) { b.vx *= 2500 / sp; b.vy *= 2500 / sp; }
          b.x += b.vx * dt; b.y += b.vy * dt;
          for (k = 0; k < L.segs.length; k++) segContact(b, L.segs[k], r, dt);
          if (!b.done && b.y < L.levels[L.n].yc + L.levels[L.n].drop / 2 + r) { b.done = true; S.delivered++; }
        }
        for (i = 0; i < S.balls.length; i++) {
          for (j = i + 1; j < S.balls.length; j++) {
            var a = S.balls[i], c = S.balls[j], dx = c.x - a.x, dy = c.y - a.y, d2 = dx * dx + dy * dy;
            if (d2 >= 4 * r * r || d2 < 1e-9) continue;
            var dist = Math.sqrt(d2), nx = dx / dist, ny = dy / dist, ov = (2 * r - dist) / 2;
            a.x -= nx * ov; a.y -= ny * ov; c.x += nx * ov; c.y += ny * ov;
            var vn = (c.vx - a.vx) * nx + (c.vy - a.vy) * ny;
            if (vn < 0) {
              var jn = -(1 + 0.4) * vn / 2;
              a.vx -= jn * nx; a.vy -= jn * ny; c.vx += jn * nx; c.vy += jn * ny;
            }
          }
        }
      }

      function simAdvance(S, seconds) {
        var steps = Math.max(1, Math.ceil(seconds / (1 / 960))), dt = seconds / steps, i;
        for (i = 0; i < steps; i++) simStep(S, dt);
      }

      function dropAt(S, x, y) {
        if (!S.L || S.balls.length >= MAX_BALLS) return false;
        for (var i = 0; i < S.balls.length; i++) {   // never drop into another ball
          var q = S.balls[i], dx = q.x - x, dy = q.y - y;
          if (dx * dx + dy * dy < 4.4 * S.L.r * S.L.r) return false;
        }
        S.balls.push({ x: x, y: y, vx: 0, vy: 0, c: S.seq++ % BALL_COLORS.length, done: false });
        return true;
      }
      function dropTop(S, rnd) {
        var L = S.L, lv = L.levels[0], x = lv.xs + lv.dir * (L.r + 3 + rnd * (lv.len * 0.35));
        return dropAt(S, x, L.floorY(lv, x) + L.r + 10 + rnd * 6);
      }
      // Drop where the visitor clicked: onto the track nearest below that point.
      function dropNear(S, x, y) {
        var L = S.L, best = null, i;
        for (i = 0; i <= L.n; i++) {
          var lv = L.levels[i], lo = Math.min(lv.xs, lv.xe) + L.r, hi = Math.max(lv.xs, lv.xe) - L.r;
          var cx = clamp(x, lo, hi), fy = L.floorY(lv, cx);
          if (fy <= y + 6 && (!best || fy > best.fy)) best = { x: cx, fy: fy };
        }
        if (!best) return dropTop(S, 0.2);
        return dropAt(S, best.x, best.fy + L.r + 1.5);
      }

      // Headless check used by scripts (check-mesh.mjs does not call it): drop balls on a fresh layout.
      function simTest(p, count, seconds) {
        var S = newSim(), i, t = 0;
        S.L = layout(p);
        for (i = 0; i < count; i++) dropTop(S, (i * 0.37) % 1);
        var frames = Math.ceil(seconds * 60), maxOut = 0;
        for (i = 0; i < frames; i++) {
          simAdvance(S, 1 / 60); t += 1 / 60;
          S.balls.forEach(function (b) {
            if (Math.abs(b.x) > S.L.W / 2 + 0.01 || b.y < -1 || b.y > S.L.H + 40) maxOut++;
          });
        }
        return { delivered: S.delivered, outside: maxOut, balls: S.balls.map(function (b) { return [Math.round(b.x), Math.round(b.y)]; }) };
      }

      var ui = null, shown = [];
      function mountSim(container, api) {
        var h = function (tag, attrs, text) {
          var node = document.createElement(tag);
          Object.keys(attrs || {}).forEach(function (k) {
            if (k.indexOf('on') === 0) node.addEventListener(k.slice(2), attrs[k]);
            else node.setAttribute(k, attrs[k]);
          });
          if (text) node.textContent = text;
          return node;
        };
        var status = h('p', { class: 'mm-note' }, '0 balls, 0 collected');
        var feedBtn;
        var row1 = h('div', { class: 'mm-export-row' });
        row1.appendChild(h('button', { class: 'mm-btn mm-btn--green', type: 'button', onclick: function () { dropTop(sim, Math.random()); } }, 'Drop a ball'));
        row1.appendChild(h('button', { class: 'mm-btn', type: 'button', onclick: function () {
          var k; for (k = 0; k < 5; k++) { var q = k; setTimeout(function () { dropTop(sim, Math.random() * 0.9); }, q * 450); }
        } }, 'Drop 5 balls'));
        var row2 = h('div', { class: 'mm-export-row' });
        feedBtn = h('button', { class: 'mm-btn', type: 'button', 'aria-pressed': 'false', onclick: function () {
          sim.feed = !sim.feed; sim.feedT = 0;
          feedBtn.setAttribute('aria-pressed', String(sim.feed));
          feedBtn.textContent = sim.feed ? 'Auto-feed: on' : 'Auto-feed: off';
        } }, 'Auto-feed: off');
        row2.appendChild(feedBtn);
        row2.appendChild(h('button', { class: 'mm-btn', type: 'button', onclick: function () { sim.balls = []; sim.delivered = 0; } }, 'Clear balls'));
        container.appendChild(h('p', { class: 'mm-note' }, 'Balls roll through the same tracks you are about to print. The simulation is a flat 2D model, so real marbles and printed surfaces will differ a little. The balls are not part of the export.'));
        container.appendChild(row1); container.appendChild(row2); container.appendChild(status);
        container.appendChild(speedRow(h, api));
        ui = { status: status, api: api, speed: 1 };
      }

      function speedRow(h) {
        var row = h('div', { class: 'mm-export-row' });
        [[0.5, 'Slow motion'], [1, 'Normal speed']].forEach(function (q) { row.appendChild(h('button', { class: 'mm-btn', type: 'button', onclick: function () { ui.speed = q[0]; } }, q[1])); });
        return row;
      }
      function roll(B, t, dt, rig) {
        var p = rig.L.p, sig = [p.ball, p.clear, p.levels, p.width, p.slope, p.lip].join('|'), G3 = Stage.props(), T = Stage.env().THREE, i;
        if (sig !== sim.sig) { sim.sig = sig; sim.balls = []; sim.delivered = 0; } sim.L = layout(p);
        if (sim.feed) { sim.feedT -= dt; if (sim.feedT <= 0) sim.feedT = dropTop(sim, Math.random()) ? 1.6 : 0.5; }
        if (sim.balls.length) { var was = sim.delivered; simAdvance(sim, dt * ((ui && ui.speed) || 1)); if (sim.delivered > was) { Stage.knock([523, 659, 784]); }
          sim.balls.forEach(function (b) { b.rest = b.done || Math.hypot(b.vx, b.vy) > 12 ? 0 : (b.rest || 0) + dt; if (b.rest > 1.5) { b.rest = 0; b.vx += (Math.random() - 0.5) * 260; b.vy += 160; } }); } // two marbles that wedge each other get a little shake
        while (shown.length < sim.balls.length) { var m = plain(T, new T.SphereGeometry(1, 28, 20), BALL_COLORS[shown.length % 6], { roughness: 0.15, metalness: 0.15 }); G3.add(m); shown.push(m); }
        shown.forEach(function (m, i) { var b = sim.balls[i]; m.visible = !!b; if (b) { m.material.color.set(BALL_COLORS[b.c]); m.scale.setScalar(sim.L.r); m.position.set(b.x + rig.off[0], b.y + rig.off[1], sim.L.zc + rig.off[2]); } });
        if (ui && ui.status) { var txt = sim.balls.length + (sim.balls.length === 1 ? ' ball, ' : ' balls, ') + sim.delivered + ' collected'; if (ui.status.textContent !== txt) ui.status.textContent = txt; }
        return sim.balls.length > 0 || sim.feed;
      }
      function pour(b, api, view, hit) { if (!Stage.lively() || !sim.L) return false; if (hit && hit.point) dropNear(sim, hit.point.x - view.off[0], hit.point.y - view.off[1]); else dropTop(sim, 0.2); Stage.knock([440, 660]); return true; }
      var BASE = { world: 0, topper: 2, hat: 0, colours: 0, lipStyle: -1, badge: -1, art: 1, props: 1, ball: 12, clear: 1, levels: 3, width: 120, slope: 5, lip: 45, cBoard: -1, cPosts: -1, cBase: -1, cTray: -1, cArt: -1, cArt2: -1, cBadge: -1 };
      function look(label, v) { return { label: label, values: Object.assign({}, BASE, { lipStyle: WORLD[v.world || 0].lip, badge: WORLD[v.world || 0].badge }, v) }; }
      BASE.lipStyle = WORLD[0].lip; BASE.badge = WORLD[0].badge;
      window.MM_GENERATOR = tabletopPage({
        build: buildRun, code: 'MM-109', category: 'TOYS // KINETIC', title: 'Marble Run', fileName: 'marble-run', minFrame: 170, tilt: 10, view: [24, 14], table: 1.05, openGroups: ['Marble', 'Tower'], hint: 'Tap a track to drop a marble there', idle: null, confetti: ['star', 'heart', 'spark'],
        partNames: { posts: 'Posts', base: 'Base plate', collector: 'Collector ramp', level1: 'Track 1', level2: 'Track 2', level3: 'Track 3', level4: 'Track 4', level5: 'Track 5', level6: 'Track 6', level7: 'Track 7', level8: 'Track 8', level9: 'Track 9', level10: 'Track 10' },
        parameters: [
          choice('Look', 'world', 'World', WORLDS), choice('Look', 'topper', 'Animal on the post', TOPS, 2), choice('Look', 'hat', 'Hat', HATS, 0, { showIf: function (p) { return p.topper > 0; } }), choice('Look', 'colours', 'Track colours', RAINBOWS), choice('Look', 'lipStyle', 'Track rail', LIPS, WORLD[0].lip), choice('Look', 'badge', 'Rail pattern', BADGE, WORLD[0].badge), choice('Look', 'art', 'Pictures on the board', ON, 1), choice('Look', 'props', 'Things on the base', ON, 1),
          slider('Marble', 'ball', 'Marble diameter', ' mm', 8, 20, 1, 12), slider('Marble', 'clear', 'Clearance each side (more = freer roll)', ' mm', 0.6, 2, 0.1, 1),
          slider('Tower', 'levels', 'Tracks', '', 3, 10, 1, 3), slider('Tower', 'width', 'Track length (width between posts)', ' mm', 80, 200, 5, 120), slider('Tower', 'slope', 'Track slope', '°', 3, 9, 0.5, 5), slider('Tower', 'lip', 'Front lip height (% of marble)', '%', 30, 60, 5, 45)
        ],
        looks: [
          look('Treehouse', {}), look('Royal castle', { world: 1, topper: 3, hat: 2 }), look('Candy land', { world: 2, topper: 10 }), look('Outer space', { world: 3, topper: 11 }), look('Ocean waves', { world: 4, topper: 5 }), look('Circus tent', { world: 5, topper: 14, hat: 1 }), look('Toy blocks', { world: 6, topper: 9 }), look('Winter peak', { world: 7, topper: 6, hat: 3 }),
          look('Rainbow rush', { world: 6, colours: 1, levels: 5, width: 110, topper: 10, lipStyle: 1, badge: 2, cBoard: C.snow, cArt: C.sky }), look('Steel balls 10 mm', { world: 3, topper: 11, ball: 10, clear: 0.8, levels: 4, width: 100 }), look('Glass marbles 16 mm', { world: 4, topper: 1, ball: 16, clear: 1.2, levels: 3, width: 150, lip: 40 }), look('Tall and gentle', { world: 0, topper: 4, ball: 12, levels: 6, width: 110, slope: 4 })
        ],
        cats: [
          { key: 'world', label: 'World', items: WORLDS, with: function (i) { return { topper: 0, lipStyle: WORLD[i].lip, badge: WORLD[i].badge }; } }, { key: 'topper', label: 'Animal on the post', items: TOPS, only: /^(pal_|top2?_)/, with: { world: 0 }, view: [14, 10] }, { key: 'hat', label: 'Hat', items: HATS, only: /^pal_/, view: [14, 10], show: function (p) { return p.topper > 0; } },
          { key: 'colours', label: 'Track colours', items: RAINBOWS, only: /^(level|coll)/ }, { key: 'lipStyle', label: 'Track rail', items: LIPS, with: { badge: 0 }, only: /^level1/, view: [30, 14] }, { key: 'badge', label: 'Rail pattern', items: BADGE, with: { lipStyle: 0 }, only: /^level1/, view: [30, 14] }, { key: 'art', label: 'Pictures on the board', items: ON }, { key: 'props', label: 'Things on the base', items: ON }
        ],
        paints: [['Board', 'cBoard'], ['Posts', 'cPosts'], ['Base', 'cBase'], ['Collector', 'cTray'], ['Pictures', 'cArt'], ['Second pictures', 'cArt2'], ['Collector pattern', 'cBadge']],
        own: function (p, k) { var o = WORLD[p.world].c; return { cBoard: o[0], cPosts: o[1], cBase: o[2], cTray: o[3], cArt: o[4], cArt2: o[5], cBadge: C.snow }[k]; },
        react: { world: ['swell', null, ['star']], topper: ['swell', null, ['heart']], hat: ['swell', null, ['star']], colours: ['swell', null, ['spark']] },
        tap: pour, tick: roll, extra: { simTest: simTest }
      });
      window.MM_GENERATOR.tabs.push({ id: 'sim', label: 'Play', hint: 'Tap a track to drop a marble there', mount: mountSim, onPick: function (hit) { if (hit && sim.L) dropNear(sim, hit.point.x - Stage.off()[0], hit.point.y - Stage.off()[1]); } });
      window.MM_GENERATOR.coloredTabs.push('sim');
