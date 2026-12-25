      // =======================================================================
      // Gravity Walker (source: tools/toys-v2/gravity-walker.js): an animal that shuffles down a gentle ramp. The body has one foot, two rear legs
      // hang on print-in-place hinge pins and swing between two stops. The mechanism (arcs, pins, stops) is the one of the first version, checked by
      // tools/gravity-walker/walk-sim.mjs; the numbers come from the finished meshes (walkProps).
      // In a profile the hinge is the origin and pol(R, t) is a point at angle t from straight down, forward positive. +X is the way it walks.
      // =======================================================================
      var DEG = Math.PI / 180, A_HALF = 20 * DEG, B_HALF = 24 * DEG, PSI_MIN = -16 * DEG, PSI_MAX = 12 * DEG, STOP_AT = 90 * DEG, FLANK = 1.19, DENSITY = 0.35, FLAT = 0.15; // FLAT: the lowest bit of the round soles is cut flat, about what a first layer does anyway
      var BADGES = ['None', 'Star', 'Heart', 'Paw', 'Bolt', 'Flower', 'Moon', 'Leaf'], NECKS = ['None', 'Bow tie', 'Scarf', 'Bell collar', 'Medal'], RAMPS = ['Grass hill', 'Rainbow slide', 'Snow slope', 'Wooden planks', 'Race track', 'Candy lane'], PARTS = ['Walker', 'Walker and ramp', 'Ramp only'], YES = ['Off', 'On'];
      var RAMP_OWN = [[C.moss, C.snow, C.forest], [C.sky, C.rose, C.sunny], [C.snow, C.sky, C.blue], [C.oak, C.walnut, C.walnut], [C.grey, C.red, C.snow], [C.rose, C.snow, C.violet]];
      function pol(R, t) { return [R * Math.sin(t), -R * Math.cos(t)]; }
      function soleArc(R, a, b, n) { return arcPts(R, a, b, n).map(function (q) { return [q[0], Math.max(q[1], FLAT - R)]; }); }
      function arcPts(R, a, b, n) { var o = []; for (var i = 0; i <= n; i++) o.push(pol(R, a + (b - a) * i / n)); return o; }
      function hullOf(pts) {
        pts = pts.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
        function half(l) { var o = []; l.forEach(function (q) { while (o.length > 1) { var a = o[o.length - 2], b = o[o.length - 1]; if ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) > 0) break; o.pop(); } o.push(q); }); o.pop(); return o; }
        return half(pts).concat(half(pts.slice().reverse()));
      }
      function diamond(d, cx, cy) { return [[cx + 0.3, cy - d + 0.3], [cx + d, cy], [cx, cy + d], [cx - d, cy], [cx - 0.3, cy - d + 0.3]]; } // a pin with this section prints lying down without supports
      function walkerModel(p) {
        var r = p.legR, W = p.bodyW, g = p.fit, m = { r: r, W: W, g: g }, i, t;
        m.zIn = W / 2 + g; m.zOut = m.zIn + p.legT; m.zHead0 = m.zOut + g; m.zHead1 = m.zHead0 + 2.4; m.zBlock = m.zOut + p.foot;
        m.d = 3.2; m.ds = 2.2; m.rho = 0.24 * r; m.Rd = m.rho + m.ds + g * Math.SQRT2 + 2.6;
        var Rd = m.Rd, rf = 0.62 * r, bn = 10 * DEG, sy = -0.3 * Rd, yj = (sy / FLANK - Rd) / (1 / FLANK + Math.tan(bn)), right = soleArc(r, 0, B_HALF, 20).concat(arcPts(rf, B_HALF, bn, 8));
        right.push([-yj * Math.tan(bn), yj], [Rd, sy], [Rd, 0]);
        for (i = 1; i < 36; i++) right.push([Rd * Math.cos(Math.PI / 2 * i / 36), Rd * Math.sin(Math.PI / 2 * i / 36)]);
        m.leg = right.concat([[0, Rd]], right.slice(1).map(function (q) { return [-q[0], q[1]]; }).reverse());
        m.rf = rf; m.sole = 0.05 * r;
        m.block = arcPts(r - m.sole, -B_HALF, B_HALF, 40).concat(arcPts(rf, B_HALF, -B_HALF, 30));
        m.soleB = soleArc(r, -B_HALF, B_HALF, 48).concat(arcPts(r - m.sole - 0.3, B_HALF, -B_HALF, 40));
        // hinge hole: a circle with a pointed top; stop slot: the hull of two diamonds, so both ends are pointed
        var s = 40 * DEG, rh = m.d + g, y1 = rh * Math.cos(s) + (rh * Math.sin(s) - 1) * Math.tan(s), hole = [[1, y1], [-1, y1]];
        for (i = 0; i <= 48; i++) { t = 90 * DEG + s + (TAU - 2 * s) * i / 48; hole.push([rh * Math.cos(t), rh * Math.sin(t)]); }
        var D = m.ds + g * Math.SQRT2, slot = [];
        [PSI_MIN, PSI_MAX].forEach(function (a) { var e = pol(m.rho, STOP_AT - a); slot.push([e[0], e[1] + D], [e[0] + D, e[1]], [e[0], e[1] - D], [e[0] - D, e[1]]); });
        m.holes = [hole, hullOf(slot)];
        var pw = pol(0.55 * r, A_HALF), ex = m.ex = 0.4 * r, ya = pw[1] + (ex - pw[0]) * FLANK, top = m.top = p.bodyTop / 100 * r, ys = Math.max(ya + 2, top - 0.55 * ex), tor = [[-pw[0], pw[1]], [pw[0], pw[1]], [ex, ya], [ex, ys]];
        for (i = 1; i < 32; i++) { t = Math.PI * i / 32; tor.push([ex * Math.cos(t), ys + (top - ys) * Math.sin(t)]); }
        tor.push([-ex, ys], [-ex, ya]);
        m.torso = tor; m.ya = ya; m.ys = ys; m.footA = [[0, 0]].concat(arcPts(r - 0.7, -A_HALF, A_HALF, 28));
        m.hr = p.headSize / 100 * r; m.hy = Math.max(top, m.Rd * 0.55) + 0.72 * m.hr;
        return m;
      }
      function badgeOwn(p) { var l = p.cLegs >= 0 ? p.cLegs : p.cSkin >= 0 ? p.cSkin : CRITTER_OWN[Math.round(p.head)][0]; return Math.round(l) === C.sunny || Math.round(l) === C.gold ? C.red : C.sunny; }
      function buildWalker(p) {
        var M = new Model(), m = walkerModel(p), k = Math.round(p.head), own = CRITTER_OWN[k].slice(), key = [p.legR, p.bodyW, p.bodyTop, p.fit, p.foot, p.legT, p.headSize].join(), W = m.W, hr = m.hr, r = m.r, part = Math.round(p.part);
        if (p.cSkin >= 0) own[0] = Math.round(p.cSkin); if (p.cBelly >= 0) own[1] = Math.round(p.cBelly); if (p.cAccent >= 0) own[2] = Math.round(p.cAccent);
        var skin = hex(own[0]), pinC = hex(own[2]), legC = tint(p.cLegs, own[0]), soleC = tint(p.cSoles, k === 0 || k === 5 ? C.ember : own[2]), extra = tint(p.cExtras, [C.red, C.red, C.blue, C.red, C.blue][Math.round(p.neck)]);
        function up(n, bone, c, t) { M.add(n, bone, c, t); }
        function sc(name, f, lo, hi, cell, prop) { return keep(['gw', name, key].join(), function () { return sculpt(f, lo, hi, cell, { prop: prop || 0 }); }); }
        if (part !== 2) {
          // ---- Body: a plump bell over one foot. Its sides stay flat, a clearance away from the legs.
          var g2 = or2(poly2(m.torso), poly2(m.footA)), shape = slab(function (x, y) { return g2(x, y); }, W / 2, 4.5), neck = cap([0, m.top - 4, 0], [0, m.hy, 0], Math.min(W / 2 - 1.5, hr * 0.76), Math.min(W / 2 - 1.5, hr * 0.74)), body = any([shape, neck], 3);
          up('body', 'walker', skin, sc('body', function (x, y, z) { return Math.max(body(x, y, z), Math.abs(z) - W / 2); }, [-m.ex - 1, -r - 1, -W / 2 - 1], [m.ex + 1, m.hy, W / 2 + 1], 0.6));
          var bw = W * 0.36, bh = (m.top - m.ya) * 0.52, by = (m.top + m.ya) / 2 + 0.6;
          up('belly', 'walker', hex(k === 3 || k === 11 ? C.ivory : own[1]), sc('belly', where(grow(shape, 0.5), function (x, y, z) { return x < m.ex * 0.45 ? 1 : ell2([0, 0], [bw, bh])(z, y - by); }), [m.ex * 0.3, by - bh - 2, -bw - 1], [m.ex + 1.5, by + bh + 2, bw + 1], 0.45, 0.85));
          var paw = k === 0 || k === 5 || k === 12 ? [2.6, 5.4, 3.2] : [3.4, 3.4, 3.2], az = W / 2 - 4;
          up('arms', 'walker', skin, sc('arms' + paw, any([-1, 1].map(function (s) { return any([put(ell([0, 0, 0], paw), [m.ex + 0.6, by + 1.5, s * az], 0, 1, s * -14), ball([m.ex - 3, by, s * az], 3)], 1.5); })), [m.ex - 7, by - 9, -W / 2], [m.ex + 5, by + 9, W / 2], 0.45, 0.85));
          // tail, rooted in the back
          var tx = -m.ex, ty = m.ya + 5, tails = { 0: [[tx + 5, ty, 0, 5], [tx - 3, ty + 5, 0, 2]], 2: [[tx + 4, ty, 0, 3], [tx - 6, ty + 8, 0, 2.4], [tx - 6, ty + 19, 0, 2]], 5: [[tx + 5, ty - 2, 0, 5], [tx - 2.5, ty, 0, 2]], 6: [[tx + 4, ty - 1, 0, 4], [tx - 5, ty + 7, 0, 5], [tx - 6, ty + 18, 0, 1.6]], 8: [[tx + 5, ty, 0, 6], [tx - 6, ty + 7, 0, 2]], 9: [[tx + 4, ty, 0, 3], [tx - 5, ty + 5, 0, 4.4], [tx - 7, ty + 13, 0, 1.6]], 11: [[tx + 3, ty + 3, 0, 2.4], [tx - 3, ty + 7, 0, 2], [tx - 4, ty + 12, 0, 1.6]], 13: [[tx + 5, ty, 0, 5], [tx - 6, ty + 8, 0, 2]] }, tail = tails[k];
          if (k !== 10) up('tail', 'walker', k === 9 ? hex(own[1]) : k === 7 ? hex(own[2]) : skin, sc('tail' + k, tail ? path(tail) : ell([tx + 0.5, ty + 2, 0], [k === 3 ? 5 : 4, k === 3 ? 5 : 4, 4.5]), [tx - 13, ty - 9, -8], [tx + 8, ty + 24, 8], 0.45, 0.85));
          critter(k, hr, { own: own }).forEach(function (e) { up(e.name, 'walker', e.color, keep(['gwh', e.name, k, key].join(), function () { return shift(e.tris, [0, m.hy, 0], 0, 90, 0); })); });
          hat(Math.round(p.hat), hr, p.cHat >= 0 ? [Math.round(p.cHat), HAT_OWN[Math.round(p.hat)][1]] : null).forEach(function (e) { up(e.name, 'walker', e.color, keep(['gwt', e.name, p.hat, key].join(), function () { return shift(e.tris, [0, m.hy, 0], 0, 90, 0); })); });
          // something round the neck
          var ny = m.hy - hr * 0.86, nr = hr * 0.74, nk = Math.round(p.neck);
          if (nk) up('neckwear', 'walker', extra, sc('neck' + nk, nk === 1 ? any([-1, 1].map(function (s) { return put(ell([0, 0, 0], [1.6, hr * 0.26, hr * 0.32]), [nr + 1.2, ny, s * hr * 0.34], 0, 1, s * 16); }).concat([ball([nr + 1.4, ny, 0], hr * 0.16), ell([nr - 2, ny, 0], [4, 2.2, 3])]), 0.6)
            : any([function (x, y, z) { var q = Math.hypot(x, z) - nr; return (Math.hypot(q * 0.85, y - ny) - (nk === 2 ? hr * 0.25 : hr * 0.12)); }].concat(nk === 2 ? [cap([nr * 0.8, ny, hr * 0.36], [m.ex * 0.98, ny - hr * 0.95, hr * 0.5], 2, 2.4)] : [cap([nr - 1, ny, 0], [Math.max(nr, m.ex * 0.9), ny - hr * 0.42, 0], 1.4, 1.2)]), 0.8), [-nr - 5, ny - hr * 1.5, -nr - 5], [m.ex + 5, ny + hr * 0.6, nr + 5], 0.4, 0.85));
          if (nk > 2) up('charm', 'walker', hex(C.gold), sc('charm' + nk, nk === 3 ? ball([Math.max(nr, m.ex * 0.9) + 0.6, ny - hr * 0.45, 0], hr * 0.25) : put(slab(or2(disc2(hr * 0.3), star2(5, hr * 0.42, hr * 0.26)), 1.5, 0.4), [Math.max(nr, m.ex * 0.9) + 1.2, ny - hr * 0.5, 0], 0, 1, 0, -90), [0, ny - hr * 1.1, -hr * 0.5], [m.ex + 5, ny + hr * 0.1, hr * 0.5], 0.35, 0.85));
          // ---- Hinge pins, stops and the two rear legs
          var badge = Math.round(p.badge), sg = [null, SIGNS.Star, SIGNS.Heart, SIGNS.Paw, SIGNS.Bolt, fan2(6, at2(disc2(0.3), 0, 0.6)), SIGNS.Moon, SIGNS.Leaf][badge], rb = 0.15 * r, cy = -(m.rf + r - m.sole) / 2;
          [-1, 1].forEach(function (s) {
            var n = s < 0 ? 'l_' : 'r_';
            function side(t) { return s > 0 ? t : outward(bend(t, function (x, y, z) { return [x, y, -z]; })); }
            up(n + 'pins', 'walker', pinC, keep(['gwp', n, key].join(), function () {
              var sp = pol(m.rho, STOP_AT), dh = m.d + 2.6;
              return side(merge([plank(diamond(m.d, 0, 0), [], W / 2 - 1.5, m.zHead0 + 0.5), plank(diamond(dh, 0, dh - m.d), [], m.zHead0, m.zHead1, 0.6, 0), plank(diamond(m.ds, sp[0], sp[1]), [], W / 2 - 1.5, m.zOut + 0.6)]));
            }));
            up(n + 'leg', 'legs', legC, keep(['gwl', n, key].join(), function () { return side(merge([plank(m.leg, m.holes, m.zIn, m.zOut), plank(m.block, [], m.zOut - 0.5, m.zBlock, 1.6, 0)])); }));
            up(n + 'sole', 'legs', soleC, keep(['gws', n, key].join(), function () { return side(plank(m.soleB, [], m.zIn + 0.02, m.zBlock + 0.6, 0.6, 0)); }));
            if (badge) up(n + 'badge', 'legs', tint(p.cBadge, badgeOwn(p)), keep(['gwb', n, key, badge].join(), function () { return side(bothEnds(cutout(at2(sg, 0, cy, 0, rb), [-rb * 1.1, cy - rb * 1.1], [rb * 1.1, cy + rb * 1.1], 0.25, { exact: true }), m.zBlock - 0.4, m.zBlock + 0.8, 0.2, 0)); }));
          });
          up('body_sole', 'walker', soleC, keep(['gwbs', key].join(), function () { return plank(soleArc(r, -A_HALF, A_HALF, 40).concat(arcPts(r - m.sole - 0.3, A_HALF, -A_HALF, 40)), [], -W / 2 + 0.4, W / 2 - 0.4, 1, 1); }));
        }
        // ---- Rocking stand: holds up the round soles while printing, 0.25 mm away from them, and is a display stand afterwards
        if (part !== 2 && p.stand) up('stand', 'stand', tint(p.cStand, C.oak), keep(['gwst', key].join(), function () {
          var gap = 0.2, x0 = Math.sqrt(2 * r * 0.47), xe = r * Math.sin(B_HALF), w = m.zBlock + 1.4, pts = [[x0, 0]], i, x;
          for (i = 0; i <= 24; i++) { x = x0 + (xe + 0.2 - x0) * i / 24; pts.push([x, Math.max(0.24, r - Math.sqrt(r * r - x * x) - FLAT - gap)]); }
          pts.push([xe + 0.8, pts[pts.length - 1][1] + 1.4], [xe + 3.4, pts[pts.length - 1][1] + 1.4], [xe + 5, 0]);
          var back = pts.map(function (q) { return [-q[0], q[1]]; }), rail = [[-xe - 4, 0], [xe + 4, 0], [xe + 3, 3], [-xe - 3, 3]];
          return shift(merge([plank(pts, [], -w - 2.4, w + 2.4), plank(back, [], -w - 2.4, w + 2.4), plank(rail, [], w, w + 2.4), plank(rail, [], -w - 2.4, -w)]), [0, FLAT - r, 0]);
        }));
        // ---- Ramp
        var L = p.rampLen, tg = Math.tan(p.slope * DEG), h0 = 5 + L * tg, half = Math.max(m.zHead1, m.zBlock) + 3.6, rs = Math.round(p.ramp), ro = RAMP_OWN[rs], hz = part ? h0 : 0, ZR = 0;
        function surf(x) { return h0 - (x + L / 2) * tg; }
        if (part) {
          var deckC = tint(p.cRamp, ro[0]), railC = tint(p.cRails, ro[1]);
          up('ramp', 'ramp', deckC, keep(['gwr', p.slope, L, half].join(), function () { return plank([[-L / 2, 0], [L / 2, 0], [L / 2, surf(L / 2)], [-L / 2, h0]], [], -half - 3, half + 3); }));
          var railTop = function (x) { // height over the deck
            var u = x + L / 2, f = ((u / 9) % 1 + 1) % 1, e;
            if (rs === 0) return f < 0.62 ? 6.5 + 4 * Math.max(0, 1 - Math.abs(f - 0.31) / 0.31) : 4.6;
            if (rs === 1) return 8; if (rs === 2) return 5.5 + 3.2 * Math.abs(Math.sin(u / 14 * Math.PI)); if (rs === 3) return f < 0.5 ? 9 : 6.4;
            if (rs === 4) return 6; e = ((u / 12) % 1 + 1) % 1 - 0.5; return 5 + Math.sqrt(Math.max(0, 0.25 - e * e)) * 9;
          };
          up('rails', 'ramp', railC, keep(['gwra', p.slope, L, half, rs].join(), function () {
            var pts = [[-L / 2, surf(-L / 2) - 1], [L / 2, surf(L / 2) - 1]], n = Math.round(L * 1.6), i, x; for (i = 0; i <= n; i++) { x = L / 2 - L * i / n; pts.push([x, surf(x) + railTop(x)]); }
            pts = simple(pts, 0.05); return merge([plank(pts, [], half, half + 3, 0.5), plank(pts, [], -half - 3, -half, 0.5)]);
          }));
          up('stripes', 'ramp', hex(ro[2]), keep(['gwrs', p.slope, L, half, rs].join(), function () { // thin colour on the deck, no higher than 0.4 mm, so the feet never notice
            var l = [], i, n, w = half - 3, th = 0.4;
            function bar(x0, x1, z0, z1) { l.push(plank([[x0, surf(x0) - 0.5], [x1, surf(x1) - 0.5], [x1, surf(x1) + th], [x0, surf(x0) + th]], [], z0, z1)); }
            if (rs === 4) for (i = 0; i < 2; i++) for (n = 0; n < 6; n++) bar(L / 2 - 12 + i * 5, L / 2 - 7.02 + i * 5, -w + (2 * n + (i % 2)) * w / 6, -w + (2 * n + 1 + (i % 2)) * w / 6 - 0.05);
            if (rs === 4) for (n = 0, i = -L / 2 + 8; i < L / 2 - 26; i += 16) bar(i, i + 8, -1.2, 1.2);
            if (rs === 3) for (i = -L / 2 + 12; i < L / 2 - 4; i += 12) bar(i, i + 1, -w, w);
            if (rs === 1) for (n = 0; n < 5; n += 2) bar(-L / 2 + 2, L / 2 - 2, -w + n * w * 0.4, -w + (n + 1) * w * 0.4 - 0.1);
            if (rs === 5) for (i = -L / 2 + 6; i < L / 2 - 8; i += 18) bar(i, i + 8, -w, w);
            if (rs === 0 || rs === 2) { var rnd = rng(4 + rs); for (i = 0; i < L / 9; i++) { var x = (rnd() - 0.5) * (L - 16), z = (rnd() * 2 - 1) * (w - 4), q = 1.2 + 1.8 * rnd(); bar(x - q, x + q, z - q * 0.5, z + q * 0.5); } }
            return l.length ? merge(l) : new Float32Array(0);
          }));
        }
        // On screen the walker stands at the top of the ramp; on the print plate everything stands side by side.
        var si = Math.sin(p.slope * DEG), co = Math.cos(p.slope * DEG), xs = -L / 2 + 0.55 * r, at = part === 1 ? [-r * si - xs, -r * co - surf(xs), 0] : [0, -r, 0];
        M.entries.forEach(function (e) {
          if (e.bone === 'ramp') e.tris = shift(e.tris, at);
          if (e.bone === 'stand' && part === 1) e.tris = shift(e.tris, [at[0] + L * 0.2, at[1] + r - FLAT, -half - m.zBlock - 16]);
        });
        M.L = { r: r, slope: p.slope, part: part, run: part === 1 ? L - 1.35 * r : r * 1.8, print: { walker: [[0, r - FLAT, 0]], legs: [[0, r - FLAT, 0]], stand: part === 1 ? [[-at[0] - L * 0.2, -at[1], half + m.zBlock + 16]] : [[0, r - FLAT, 0]], ramp: [[-at[0], -at[1], part === 1 ? half + m.zBlock + 14 : 0]] } };
        return M;
      }
//#page
      // -----------------------------------------------------------------------
      // The page: tap the walker and it shuffles off
      // -----------------------------------------------------------------------
      VIEW_YAW = 40;
      var walk = { t: -1 };
      function go() { if (!Stage.lively() || walk.t >= 0) return false; walk.t = 0; Stage.knock([330, 392, 440]); return true; }
      function shuffle(B, t, dt, rig, M) {
        var L = rig.L, T = Stage.env().THREE, span = L.part === 1 ? L.run / 26 : 2.6, x = 0, y = 0, a = 0, s = L.part === 1 ? L.slope * DEG : 0, pin = rig.off, hide = 1;
        if (walk.t < 0 || !B.walker) return false;
        var was = Math.floor(walk.t * 1.9); walk.t += dt;
        if (walk.t < span) {
          var d = L.run * walk.t / span, k = Math.min(1, walk.t * 3, (span - walk.t) * 3); if (Math.floor(walk.t * 1.9) !== was) Stage.knock([was % 2 ? 300 : 250]);
          x = d * Math.cos(s); y = -d * Math.sin(s); a = Math.sin(walk.t * 1.9 * Math.PI) * 13 * DEG * k; hide = Math.max(0.02, 1 - walk.t * 6);
        } else { var u = Math.min(1, (walk.t - span) / 0.8); x = L.run * Math.cos(s) * (1 - Stage.ease(u)); y = -L.run * Math.sin(s) * (1 - Stage.ease(u)) + L.r * 1.1 * Math.sin(Math.PI * u); hide = Math.max(0.02, u * u); if (u >= 1) { walk.t = -1; Stage.burst(['star', 'heart'], 'walker', 6); } }
        B.walker.copy(Stage.turn(new T.Matrix4(), pin, { x: x, y: y, roll: a })); B.legs.copy(Stage.turn(new T.Matrix4(), pin, { x: x, y: y, roll: -a }));
        if (B.stand && L.part !== 1) B.stand.copy(Stage.turn(new T.Matrix4(), [pin[0], 0, pin[2]], { s: hide }));
        return true;
      }
      function massOf(list, keep) { // planar mass numbers of the closed shells, about the hinge, in cm and g
        var q = { m: 0, x: 0, y: 0, J: 0 };
        list.forEach(function (e) {
          if (!keep(e)) return;
          var t = e.tris, i;
          for (i = 0; i < t.length; i += 9) {
            var a = [t[i] / 10, t[i + 1] / 10, t[i + 2] / 10], b = [t[i + 3] / 10, t[i + 4] / 10, t[i + 5] / 10], c = [t[i + 6] / 10, t[i + 7] / 10, t[i + 8] / 10];
            var v = DENSITY * (a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0])) / 6;
            q.m += v; q.x += v * (a[0] + b[0] + c[0]) / 4; q.y += v * (a[1] + b[1] + c[1]) / 4;
            [0, 1].forEach(function (k) { q.J += v * (a[k] * a[k] + b[k] * b[k] + c[k] * c[k] + a[k] * b[k] + b[k] * c[k] + a[k] * c[k]) / 10; });
          }
        });
        var x = q.x / q.m, y = q.y / q.m, c2 = x * x + y * y;
        return { m: q.m, c: Math.sqrt(c2), beta: Math.atan2(x, -y), I: q.J - q.m * c2 };
      }
      function walkProps(p) {
        var l = buildWalker(Object.assign({}, p, { part: 0, stand: 0 })).entries, solid = /^(body|tail|head|ears|hat|arms|beak|mane|horn|antenna|._pins|._leg|._sole|._badge)$/;
        var A = massOf(l, function (e) { return e.bone === 'walker' && solid.test(e.name); }), B = massOf(l, function (e) { return e.bone === 'legs' && solid.test(e.name); }), slack = p.fit * Math.SQRT2 / (0.24 * p.legR);
        return { r: p.legR / 10, mA: A.m, cA: A.c, betaA: A.beta, IA: A.I, mB: B.m, cB: B.c, betaB: B.beta, IB: B.I, winA: [-A_HALF, A_HALF], winB: [-B_HALF, B_HALF], psiMin: PSI_MIN - slack, psiMax: PSI_MAX + slack };
      }
      var BASE = { head: 0, hat: 0, neck: 0, badge: 1, part: 0, ramp: 0, stand: 1, legR: 50, bodyW: 32, bodyTop: 6, headSize: 19, fit: 0.3, foot: 12, legT: 2.4, slope: 8.5, rampLen: 170, cSkin: -1, cBelly: -1, cAccent: -1, cLegs: -1, cSoles: -1, cBadge: -1, cHat: -1, cExtras: -1, cRamp: -1, cRails: -1, cStand: -1 };
      function look(label, v) { return { label: label, values: Object.assign({}, BASE, v) }; }
      function ramped(p) { return p.part > 0; }
      function walks(p) { return p.part < 2; }
      window.MM_GENERATOR = tabletopPage({
        build: buildWalker, code: 'MM-122', category: 'TOYS // ACTION', title: 'Gravity Walker', fileName: 'Gravity_Walker', minFrame: 120, tilt: 12, view: [52, 14], table: 1.5, openGroups: ['Walker'], hint: 'Tap the walker to send it off', idle: null, plate: true, confetti: ['star', 'heart', 'spark'],
        partNames: { body: 'Body', belly: 'Belly', head: 'Head', ears: 'Ears', arms: 'Arms', tail: 'Tail', beak: 'Beak', eyes: 'Eyes', glints: 'Eye glints', l_leg: 'Left leg', r_leg: 'Right leg', l_sole: 'Left sole', r_sole: 'Right sole', body_sole: 'Middle sole', l_pins: 'Left pins', r_pins: 'Right pins', l_badge: 'Left badge', r_badge: 'Right badge', stand: 'Rocking stand', ramp: 'Ramp', rails: 'Ramp rails', stripes: 'Ramp markings', neckwear: 'Neckwear', hat: 'Hat', hat_trim: 'Hat trim' },
        parameters: [
          choice('Walker', 'part', 'What to print', PARTS), choice('Walker', 'head', 'Animal', CRITTERS), choice('Walker', 'hat', 'Hat', HATS, 0, { showIf: walks }), choice('Walker', 'neck', 'Neckwear', NECKS, 0, { showIf: walks }), choice('Walker', 'badge', 'Shoe badge', BADGES, 1, { showIf: walks }), choice('Walker', 'stand', 'Rocking stand (holds up the round soles while printing)', YES, 1, { showIf: walks }), choice('Ramp', 'ramp', 'Ramp style', RAMPS, 0, { showIf: ramped }),
          slider('Walker', 'legR', 'Leg length', ' mm', 42, 64, 1, 50), slider('Walker', 'bodyW', 'Body width', ' mm', 24, 40, 1, 32), slider('Walker', 'bodyTop', 'Body above hinge (% of leg)', '%', 4, 10, 1, 6), slider('Walker', 'headSize', 'Head size (% of leg)', '%', 16, 22, 1, 19),
          slider('Print in place', 'fit', 'Clearance (loose ↔ tight)', ' mm', 0.2, 0.5, 0.05, 0.3), slider('Print in place', 'foot', 'Foot weight (rear legs)', ' mm', 8, 16, 1, 12), slider('Print in place', 'legT', 'Rear leg thickness', ' mm', 2.4, 4, 0.2, 2.4),
          slider('Ramp', 'slope', 'Ramp slope', '°', 5, 12, 0.5, 8.5, { showIf: ramped }), slider('Ramp', 'rampLen', 'Ramp length', ' mm', 100, 220, 5, 170, { showIf: ramped })
        ],
        looks: [
          look('Rubber duck', {}), look('Party bear', { head: 1, hat: 1, neck: 1, badge: 2, cLegs: C.red, cSoles: C.ivory }), look('Rainy frog', { head: 4, hat: 0, neck: 2, badge: 7, cExtras: C.sunny, cLegs: C.forest, cSoles: C.sunny }), look('Snow penguin', { head: 5, hat: 3, neck: 2, badge: 0, cExtras: C.red, part: 1, ramp: 2 }), look('Unicorn dream', { head: 9, badge: 1, cLegs: C.lilac, cSoles: C.gold, neck: 4 }), look('Dino stomp', { head: 8, badge: 3, cLegs: C.teal, cSoles: C.violet }),
          look('Robot racer', { head: 10, badge: 4, cLegs: C.midnight, cSoles: C.gold, part: 1, ramp: 4 }), look('Bunny hop', { head: 3, neck: 1, badge: 5, cLegs: C.rose, cSoles: C.snow, cExtras: C.sky }), look('Royal cat', { head: 2, hat: 2, neck: 3, badge: 3, cLegs: C.violet, cSoles: C.gold }), look('Sly fox', { head: 6, neck: 2, badge: 7, cExtras: C.forest, cLegs: C.onyx, cSoles: C.ivory }), look('Panda magic', { head: 7, hat: 4, badge: 6, cLegs: C.onyx, cSoles: C.red, neck: 1 }), look('Little monster', { head: 13, badge: 4, cLegs: C.teal, cSoles: C.sunny }),
          look('Wizard owl', { head: 12, hat: 5, badge: 6, cLegs: C.violet, cSoles: C.gold }), look('Piggy parade', { head: 11, hat: 7, badge: 2, cLegs: C.wine, cSoles: C.rose, part: 1, ramp: 0 })
        ],
        cats: [
          { key: 'part', label: 'What to print', items: PARTS }, { key: 'head', label: 'Animal', items: CRITTERS, with: { stand: 0 }, show: walks }, { key: 'hat', label: 'Hat', items: HATS, with: { head: 1, stand: 0 }, only: /^(head|ears|inner_ears|eyes|glints|muzzle|nose|hat|hat_trim)$/, show: walks }, { key: 'neck', label: 'Neckwear', items: NECKS, with: { head: 1, stand: 0 }, only: /^(head|ears|inner_ears|eyes|glints|muzzle|nose|neckwear|charm|body|belly|arms)$/, show: walks },
          { key: 'badge', label: 'Shoe badge', items: BADGES, with: { stand: 0 }, only: /^r_/, view: [8, 6], show: walks }, { key: 'ramp', label: 'Ramp style', items: RAMPS, with: { part: 2 }, view: [30, 34], show: ramped }, { key: 'stand', label: 'Rocking stand (holds up the soles while printing)', items: YES, show: walks }
        ],
        paints: [['Fur', 'cSkin'], ['Belly', 'cBelly'], ['Accents and pins', 'cAccent'], ['Legs', 'cLegs'], ['Soles', 'cSoles'], ['Badge', 'cBadge'], ['Hat', 'cHat'], ['Neckwear', 'cExtras'], ['Ramp', 'cRamp'], ['Rails', 'cRails'], ['Stand', 'cStand']],
        own: function (p, k) { var o = CRITTER_OWN[p.head], r = RAMP_OWN[p.ramp]; return { cSkin: o[0], cBelly: o[1], cAccent: o[2], cLegs: o[0], cSoles: p.head === 0 || p.head === 5 ? C.ember : o[2], cBadge: badgeOwn(p), cHat: HAT_OWN[p.hat][0], cExtras: C.red, cRamp: r[0], cRails: r[1], cStand: C.oak }[k]; },
        react: { head: ['hop', null, ['heart'], 0], hat: ['hop', null, ['star'], 0], neck: ['swell', null, ['heart'], 0], badge: ['hop', null, ['spark'], 0], legR: ['swell', null, null, 0], bodyW: ['swell', null, null, 0], headSize: ['swell', null, null, 0], fit: ['swell', null, null, 0], ramp: ['hop', /ramp/, ['leaf']], part: ['hop', null, ['star'], 0] },
        tap: go, tick: shuffle, surprise: function () { return { part: 0, stand: 1, ramp: Math.floor(Math.random() * 6) }; }, extra: { walkProps: walkProps, printCheckOptions: { bridgeGap: 0.45 } }
      });
