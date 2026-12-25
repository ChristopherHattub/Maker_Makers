      // =======================================================================
      // Energy Saber (source: tools/toys-v2/energy-saber.js): a toy saber that slides open like a telescope, printed collapsed in one go.
      // Radii from the tip tube outwards (c = clearance, e = catch overlap, w = wall): every tube has a collar at its bottom (radius + c + e) and a lip at
      // its top (hole = next radius + c); the collar is wider than the hole by e, so it cannot pull out. The hilt is tube 0. Every downward face is a 45 degree
      // cone, so nothing needs supports.
      // =======================================================================
      var SEG = 96, BED = 4, MAX_SLOPE = 0.9; // points round a tube, solid hilt under the tubes, how fast the hilt may widen (42 degrees)
      var HILTS = ['Pillar', 'Spindle', 'Tiered', 'Orbit', 'Hourglass', 'Barrel'], TIPS = ['Rounded', 'Bullet', 'Flat', 'Star', 'Heart', 'Crystal', 'Moon', 'Flower'];
      var WRAPS = ['None', 'Spiral stripes', 'Stars', 'Hearts', 'Diamonds', 'Dragon scales', 'Bolts', 'Flowers', 'Dots', 'Leather wrap', 'Bricks', 'Circuit'];
      var GUARDS = ['None', 'Ring', 'Crown', 'Petals', 'Castle', 'Flames', 'Cloud', 'Wings', 'Cross guard', 'Heart guard', 'Dragon horns'];
      var CHARMS = ['None', 'Gem', 'Star', 'Heart', 'Button', 'Paw', 'Moon', 'Shield'].concat(CRITTERS);
      var BLADES = ['Ice blue', 'Leaf green', 'Ruby', 'Violet', 'Sunset', 'Rainbow', 'Candy', 'Gold', 'Ocean', 'Moonlight'];
      var BLADE_SETS = [[C.blue, C.sky, C.sky, C.snow, C.snow], [C.forest, C.moss, C.moss, C.mint, C.snow], [C.wine, C.red, C.red, C.rose, C.snow], [C.violet, C.violet, C.lilac, C.lilac, C.snow], [C.red, C.ember, C.ember, C.sunny, C.sunny], [C.violet, C.blue, C.moss, C.sunny, C.red], [C.rose, C.snow, C.rose, C.snow, C.rose], [C.gold, C.sunny, C.sunny, C.ivory, C.snow], [C.blue, C.teal, C.teal, C.mint, C.snow], [C.silver, C.silver, C.snow, C.snow, C.snow]];
      var COATS = ['Space grey', 'Royal', 'Candy', 'Forest', 'Dragon', 'Ocean', 'Snow', 'Night', 'Wood', 'Sunshine', 'Robot'];
      //  hilt, rings, pattern, guard, charm
      var COAT_SETS = [[C.onyx, C.silver, C.grey, C.silver, C.sky], [C.violet, C.gold, C.gold, C.gold, C.red], [C.snow, C.red, C.red, C.rose, C.rose], [C.walnut, C.moss, C.moss, C.moss, C.sunny], [C.red, C.gold, C.wine, C.gold, C.sunny], [C.teal, C.sunny, C.sky, C.snow, C.ember], [C.snow, C.sky, C.sky, C.lilac, C.rose], [C.midnight, C.sunny, C.sunny, C.violet, C.sunny], [C.oak, C.walnut, C.walnut, C.silver, C.red], [C.sunny, C.ember, C.ember, C.red, C.snow], [C.silver, C.blue, C.blue, C.ember, C.sunny]];

      function layout(p) {
        var n = Math.round(p.segments), c = p.clearance, e = p.catchOverlap, Lb = p.guide, s = c + e, tipR = p.bladeD / 2, w = Math.min(p.wall, tipR - 1.5), H = Math.max(p.segLen, 2 * Lb + 2 * s + 4), y0 = BED + p.gap, ro = [], k;
        ro[n] = tipR; for (k = n - 1; k >= 1; k--) ro[k] = ro[k + 1] + 2 * c + e + w;
        return { n: n, c: c, e: e, Lb: Lb, s: s, tipR: tipR, w: w, H: H, y0: y0, yT: y0 + H, ro: ro, b0: ro[1] + 2 * c + e, h0: ro[1] + c, hiltH: y0 + H, stroke: H - 2 * Lb - e };
      }
      function tubeLoop(L, k, p) { // outline of blade tube k (1..n, the last one is the tip) as [radius, height], pushed in
        var ro = L.ro[k], b = ro - L.w, f = ro + L.c + L.e, y0 = L.y0, yT = L.yT, s = L.s, Lb = L.Lb, loop = [[b, y0], [f, y0], [f, y0 + Lb], [ro, y0 + Lb + s], [ro, yT]], tip = Math.round(p.tip), j;
        if (k < L.n) { var h = L.ro[k + 1] + L.c; loop.push([h, yT], [h, yT - Lb], [b, yT - Lb - s]); return loop; }
        if (tip > 1) { loop.pop(); loop.push([ro, yT - 1.2], [ro - 1.2, yT], [0, yT]); }
        else for (j = 1; j <= 10; j++) { var a = j / 10 * PI / 2; loop.push([j === 10 ? 0 : ro * Math.cos(a), yT + ro * (tip === 1 ? 2.2 : 0.9) * Math.sin(a)]); }
        loop.push([0, yT - 1], [b, yT - 1 - b]);
        return loop;
      }
      function revolve(loop) { // a closed outline [r, y] turned round the axis
        return clean3(tubeOf(loop.map(function (q) { return atY(circle(q[0], SEG), q[1]); })));
      }
      function clean3(t) { // drops the empty triangles on the axis
        var o = [], i, k; function eq(a, b) { return Math.abs(t[a] - t[b]) < 1e-6 && Math.abs(t[a + 1] - t[b + 1]) < 1e-6 && Math.abs(t[a + 2] - t[b + 2]) < 1e-6; }
        for (i = 0; i < t.length; i += 9) if (!eq(i, i + 3) && !eq(i + 3, i + 6) && !eq(i, i + 6)) for (k = 0; k < 9; k++) o.push(t[i + k]);
        return new Float32Array(o);
      }
      function hiltOutline(L, p) { // the hilt's radius from bottom to top, never widening faster than it can print
        var H = L.hiltH, rmin = L.b0 + 2.2, R = Math.max(p.gripD / 2, rmin), k = Math.round(p.hilt), out = [], prev = rmin - 1.5, y, i;
        for (i = 0; i <= Math.ceil(H); i++) {
          y = Math.min(i, H); var t = y / H, r = [R, R - 3.5 * Math.pow(Math.sin(PI * t), 1.5) + 2 * (1 - smooth(0, 0.1, t)) + 1.5 * smooth(0.88, 1, t), R + (t < 0.2 ? 3 : t < 0.45 ? 1.5 : 0) + (t > 0.9 ? 2.5 : 0), R - 1.5 + 5.5 * Math.exp(-Math.pow((t - 0.11) / 0.065, 2)) + 4 * Math.exp(-Math.pow((t - 0.93) / 0.03, 2)), R - 1.5 + 5 * Math.pow(Math.abs(2 * t - 1), 2.2), R - 1 + 4 * Math.sin(PI * t)][k];
          r = Math.max(r, rmin); r = i ? Math.min(r, prev + MAX_SLOPE * (y - out[i - 1][1])) : Math.min(r, prev); prev = r; out.push([r, y]);
        }
        return out;
      }
      function rAt(o, y) { if (y <= 0) return o[0][0]; for (var i = 1; i < o.length; i++) if (y <= o[i][1]) return lerp(o[i - 1][0], o[i][0], (y - o[i - 1][1]) / ((o[i][1] - o[i - 1][1]) || 1)); return o[o.length - 1][0]; }
      function hiltLoop(L, p, known) { return [[0, 0]].concat(known || hiltOutline(L, p), [[L.h0, L.hiltH], [L.h0, L.hiltH - L.Lb], [L.b0, L.hiltH - L.Lb - L.s], [L.b0, BED], [0, BED]]); }
      function bandLoop(L, o, ya, yb, up) { // a raised ring with 45 degree edges
        var ra = rAt(o, ya), rb = rAt(o, yb), R = Math.min(Math.max(ra, rb) + up, (yb - ya + ra + rb) / 2), q = Math.max(L.b0 + 0.8, Math.min(ra, rb) - 1.2);
        return [[q, ya], [ra, ya], [R, ya + (R - ra)], [R, yb - (R - rb)], [rb, yb], [q, yb]];
      }
      function wrap(k, h, R) { // a pattern on the grip: x along the wall, y from -h to h
        var L = TAU * R, n = Math.max(5, Math.round(L / 13)), a = L / n, m = Math.max(1, Math.round(2 * h / 12)), b = 2 * h / m;
        function tile(f, alt) { return function (x, y) { var j = clamp(Math.floor((y + h) / b), 0, m - 1), X = x / a + (alt && j & 1 ? 0.5 : 0), i = Math.round(X); return f((X - i) * a, y + h - (j + 0.5) * b, i, j); }; }
        var r = Math.min(a, b) * 0.4;
        switch (k) {
          case 1: return function (x, y) { var X = x / L * 4 + y / 30, i = Math.round(X); return (Math.abs(X - i) - 0.25) * L / 4 * 0.75; };
          case 2: return tile(star2(5, r * 1.1, r * 0.5), 1);
          case 3: return tile(heart2(r), 1);
          case 4: return tile(poly2([[0, r * 1.25], [r * 0.9, 0], [0, -r * 1.25], [-r * 0.9, 0]]), 1);
          case 5: return (function () { var sa = L / Math.max(6, Math.round(L / 9)), sb = 6; return function (x, y) { var best = 9, j0 = Math.floor((y + h) / sb), j; for (j = j0; j <= j0 + 1; j++) { var X = x / sa + (j & 1) * 0.5, u = (X - Math.round(X)) * sa, v = y + h - j * sb; best = Math.min(best, Math.max(Math.hypot(u, v * 0.95 - sb * 0.2) - sa * 0.47, v - sb * 0.55 - Math.abs(u) * 0.2)); } return Math.abs(best + 0.6) - 0.55; }; })();
          case 6: return tile(function (x, y) { return SIGNS.Bolt(x / r / 1.1, y / r / 1.1) * r; }, 1);
          case 7: return tile(cut2(fan2(5, at2(disc2(r * 0.42), 0, r * 0.62)), disc2(r * 0.26)), 1);
          case 8: return tile(disc2(r * 0.72), 1);
          case 9: return function (x, y) { var u = x / L * 3 + y / 16, v = x / L * 3 - y / 16; return Math.min(Math.abs(u - Math.round(u)), Math.abs(v - Math.round(v))) * 11 - 1.1; };
          case 10: return function (x, y) { var j = Math.floor((y + h) / 5.5), X = x / a + (j & 1) * 0.5, i = Math.round(X); return Math.max(Math.abs(X - i) * a - a / 2 + 0.75, Math.abs(y + h - (j + 0.5) * 5.5) - 2); };
          case 11: return tile(function (x, y, i, j) { var q = (((i % n) + n) * 7 + j * 5) % 3; return q === 0 ? or2(at2(disc2(2), 0, b * 0.2), rod2([0, b * 0.2], [0, -b * 0.42], 0.75))(x, y) : q === 1 ? or2(at2(box2(a * 0.24, 2.2, 0.5), 0, 0))(x, y) : or2(rod2([-a * 0.36, 0], [a * 0.3, 0], 0.75), at2(disc2(1.7), a * 0.3, 0))(x, y); });
        }
        return function () { return 9; };
      }
      function wrapped(shapes, rad, y0, h, b) { // flat shapes laid round a turned body
        if (!shapes.length) return new Float32Array(0);
        return function (R) { return bend(slices(slices(upright(prism(shapes, -0.8, h, b), 0), 0, 2.4), 1, 4), function (x, v, z) { var a = x / R, r = rad(y0 + v) + z; return [r * Math.sin(a), y0 + v, r * Math.cos(a)]; }); };
      }
      function guardOf(k, L, o) { // around or beside the mouth of the hilt; the blade slides through the middle
        var H = L.hiltH, y0 = H - 12, r0 = rAt(o, y0), R = Math.max(rAt(o, H), r0), W = TAU * R, t = [], n, h, f;
        if (k === 1) return revolve([[L.b0 + 0.9, y0], [r0, y0], [r0 + 6, y0 + 6.4], [r0 + 6, H - 1.6], [r0 + 5, H - 0.6], [L.b0 + 0.9, H - 0.6]]);
        if (k >= 2 && k <= 6) { // a band whose top edge is cut to shape, opening like a cup
          n = [0, 0, 6, 8, 8, 9, 7][k]; h = [0, 0, 15, 17, 11, 16, 11][k]; var a = W / n;
          f = function (x, y) {
            var X = x / a, u = (X - Math.round(X)) * a, s = Math.abs(u) / (a / 2), i = ((Math.round(X) % n) + n) % n, top = k === 2 ? h - 9 * s : k === 3 ? h * Math.sqrt(Math.max(0, 1 - s * s * 0.86)) : k === 4 ? (s < 0.56 ? h : h - 5) : k === 5 ? h * (i % 2 ? 0.76 : 1) - 11 * Math.pow(s, 0.8) + 1.5 * Math.sin(s * 5) : 5 + (h - 5) * Math.sqrt(Math.max(0, 1 - s * s));
            var e = (y - top) * 0.7; if (k === 2) e = Math.min(e, Math.hypot(u, y - h) - 2.3); return Math.max(e, -y);
          };
          for (var q = 0; q < n; q++) (function (x0) {
            var g = wrapped(cutout(function (x, y) { return Math.max(f(x, y), Math.abs(x - x0) - a / 2 + 0.012); }, [x0 - a / 2 - 0.5, -0.5], [x0 + a / 2 + 0.5, h + 3.5], 0.45, { tol: 0.04, exact: true }), function (y) { return Math.max(rAt(o, Math.min(y, H)), r0) + (y - y0) * (k === 4 ? 0.12 : k === 6 ? 0.42 : 0.3) + 0.2; }, y0, 2.4, 0.2);
            t.push(bend(g(R), function (x, y, z) { var r = Math.hypot(x, z), lim = L.h0 + 1; return r < lim ? [x * lim / r, y, z * lim / r] : [x, y, z]; }));
          })((q + 0.5) * a - W / 2);
          t.push(revolve(bandLoop(L, o, y0 - 3, y0 + 3.4, 2.6)));
          return merge(t);
        }
        var e = R - 1.5, base = H - 6; // flat guards to the left and right, their lower edges at 45 degrees or steeper
        f = k === 7 ? or2(poly2([[0, -9], [7, 1], [24, 22], [12, 15], [0, 8]]), poly2([[0, -14], [6, -5], [19, 10], [8, 7], [0, 2]]), poly2([[0, -20], [4, -13], [13, -2], [5, -3], [0, -6]]))
          : k === 8 ? or2(poly2([[0, -18], [14, 0], [17, 2], [17, 8], [0, 8]]), at2(disc2(4.6), 17, 5.4))
          : k === 9 ? or2(at2(heart2(9.5), 9, 3), poly2([[0, -13], [9, -5], [9, 6], [0, 6]])) : or2(poly2([[0, -13], [9, -2], [15, 8], [18, 24], [8, 12], [0, 4]]), poly2([[0, -20], [5, -14], [9, -4], [9, 2], [0, -6]]));
        var side = prop45(cutout(f, [-1, -22], [27, 26], 0.4, { tol: 0.04, prop: 1, exact: true }), e, base);
        return merge([side, mirror(side), revolve(bandLoop(L, o, y0 - 3, y0 + 3.4, 2.4))]);
      }
      function prop45(shapes, e, y) { return shift(bothEnds(shapes.map(function (s) { return { outer: loop2(s.outer, true), holes: s.holes.map(function (h) { return loop2(h, false); }) }; }), -2.6, 2.6, 0.8, 0.8), [e, y, 0]); }
      function charmOf(k, L, o, y) { // on the front of the grip
        var R = 7.4, z = Math.min(rAt(o, y - R), rAt(o, y), rAt(o, y + R)), f = [null, null, star2(5, 8.6, 4.2), heart2(7.4), null, function (x, y) { return SIGNS.Paw(x / 8, y / 8) * 8; }, function (x, y) { return SIGNS.Moon(x / 8, y / 8) * 8; }, function (x, y) { return SIGNS.Shield(x / 8.6, y / 8.6) * 8.6; }][k], list = [];
        function solid(name, c, g, lo, hi, prop) { list.push([name, c, sculpt(g, [lo[0], y + lo[1], z + lo[2]], [hi[0], y + hi[1], z + hi[2]], 0.42, { prop: 0.8 })]); }
        function plate(g, th) { return put(slab(g, th, 0.7), [0, y, z + th - 2.6]); }
        solid('setting', 1, plate(or2(disc2(R + 2.6), poly2([[-7.05, -7.05], [7.05, -7.05], [0, -14.1]])), 1.9), [-11, -16, -2.4], [11, 11, 3]);
        if (k === 1) list.push(['charm', 4, shift(upright(shift(lathe([[5.8, 0], [5.8, 1.6], [3.6, 4.4]], 8), [0, 0, 0], 0, 22.5)), [0, y, z + 0.8])]);
        else if (k === 4) { list.push(['charm', 4, bend(lathe([[5.6, 0], [5.6, 1.6], [4.6, 2.6]], 40), function (a, b, c) { return [a, y - c, z + 0.8 + b]; })]); }
        else solid('charm', 4, put(slab(f, 2.4, 0.7), [0, y, z + 0.9]), [-10, -14, 0.2], [10, 10, 4]);
        return list;
      }
      function buildSaber(p) {
        var M = new Model(), L = layout(p), o = hiltOutline(L, p), H = L.hiltH, S = COAT_SETS[Math.round(p.coat)], B = BLADE_SETS[Math.round(p.blade)], key = ['sab', p.segments, p.segLen, p.bladeD, p.wall, p.clearance, p.catchOverlap, p.guide, p.gap, p.hilt, p.gripD].join(), i, k;
        function add(name, bone, c, make, extra) { M.add(name, bone, c, keep([key, name, extra].join(), make)); }
        add('hilt', 'hilt', tint(p.cHilt, S[0]), function () { return revolve(hiltLoop(L, p, o)); });
        // Rings: with a pattern or a charm they move to the ends of the grip
        var kw = Math.round(p.wrap), ch = Math.round(p.charm), kg = Math.round(p.guard), n = Math.round(p.rings), top = kg ? H - 16 : H - 3, busy = kw > 0 || ch > 0, d = p.ringDepth, w = d * 2 + 1.4, ys = [];
        for (i = 0; i < n; i++) { if (busy) { var low = i < Math.ceil(n / 2), j = low ? i : i - Math.ceil(n / 2); ys.push(low ? 4 + w / 2 + j * (w + 0.6) : top - 1 - w / 2 - j * (w + 0.6)); } else ys.push(4 + (i + 0.5) * (top - 5) / n); }
        ys = ys.filter(function (y, i) { return ys.every(function (q, j) { return j >= i || Math.abs(q - y) > w + 0.2; }) && y > w / 2 + 0.5 && y < H - w / 2 - 0.5; });
        if (ys.length) add('rings', 'hilt', tint(p.cRings, S[1]), function () { return merge(ys.map(function (y) { return revolve(bandLoop(L, o, y - w / 2, y + w / 2, d)); })); }, [ys.join(), d]);
        var lo = 3, hi = top - 1; if (busy) ys.forEach(function (y) { if (y < H / 2) lo = Math.max(lo, y + w / 2 + 1.4); else hi = Math.min(hi, y - w / 2 - 1.4); });
        var mid = (lo + hi) / 2, h = (hi - lo) / 2;
        if (kw && h > 5) add('pattern', 'hilt', tint(p.cPattern, S[2]), function () {
          var R = rAt(o, mid), f = wrap(kw, h, R), W = TAU * R, m = kw === 1 || kw === 5 || kw === 9 ? 8 : 1, a = W / m, t = [];
          for (var q = 0; q < m; q++) (function (x0) { var s = cutout(function (x, y) { return Math.max(f(x, y), Math.abs(y) - h, Math.abs(x - x0) - a / 2 + 0.02, ch ? (ch < 8 ? 11.2 : 1) - Math.hypot(x, y) : -9); }, [x0 - a / 2 - 0.5, -h - 1], [x0 + a / 2 + 0.5, h + 1], 0.42, { tol: 0.04, exact: true, min: 1.2 }); if (s.length) t.push(wrapped(s, function (y) { return rAt(o, y); }, mid, 0.6, 0)(R)); })((q + 0.5) * a - W / 2);
          return t.length ? merge(t) : new Float32Array(0);
        }, [kw, ch > 0, lo.toFixed(1), hi.toFixed(1)]);
        if (kg) add('guard', 'hilt', tint(p.cGuard, S[3]), function () { return guardOf(kg, L, o); }, kg);
        if (ch && ch < 8) ['setting', 'charm'].forEach(function (nm, j) { add(nm, 'hilt', tint(j ? p.cCharm : p.cRings, S[j ? 4 : 1]), function () { return charmOf(ch, L, o, mid)[j][2]; }, [ch, mid.toFixed(1), kg > 0]); });
        else if (ch) { // the head of an animal, on a cone that carries it
          var R = clamp(h * 0.52, 6, 10), z0 = rAt(o, mid), hz = z0 + R * 0.34, boxy = ch === 18;
          add('setting', 'hilt', tint(p.cRings, S[1]), function () { return sculpt(any([cap([0, mid - R * 1.95, z0 - 1.6], [0, mid - R * 0.12, hz - R * 0.18], 1.3, R * 0.87), boxy ? function (x, y, z) { var t = clamp((y - mid + R * 2.3) / (R * 1.5), 0, 1); return Math.max(Math.abs(x) - 1 - R * 1.02 * t, z - z0 - (hz - z0 + R * 0.74) * t, z0 - 2.4 - z, y - mid + R * 0.6, mid - R * 2.3 - y) * 0.8; } : function () { return 9; }], 0), [-R * 1.1, mid - R * 2.5, z0 - 3], [R * 1.1, mid + R, hz + R], 0.42, { prop: 0 }); }, ['c', boxy, R.toFixed(1), mid.toFixed(1), z0.toFixed(1)]);
          critter(ch - 8, R, {}).forEach(function (e) { add('pal_' + e.name, 'hilt', e.color, function () { return shift(e.tris, [0, mid, hz]); }, [ch, R.toFixed(1), mid.toFixed(1), z0.toFixed(1)]); });
        }
        // Blade
        var tip = Math.round(p.tip), at = {};
        for (k = 1; k <= L.n; k++) (function (k) {
          var up = k * L.stroke, bone = 'tube' + k; at[bone] = [[0, -up, 0]];
          var c = k === L.n && L.n > 1 ? B[4] : B[Math.min(3, Math.round((k - 1) * 3 / Math.max(1, L.n - 1)))]; if (Math.round(p.blade) === 5) c = B[(k - 1) % 5];
          add(k === L.n ? 'tip' : 'seg' + k, bone, tint(p.cBlade, c), function () { return shift(revolve(tubeLoop(L, k, p)), [0, up, 0]); }, [k, k === L.n ? tip : '']);
          if (k === L.n && tip > 2) add('tip_top', bone, tint(p.cTip, tip === 3 ? C.sunny : tip === 4 ? C.red : tip === 5 ? C.sky : tip === 6 ? C.sunny : C.rose), function () { return shift(tipTop(tip, L), [0, up, 0]); }, tip);
        })(k);
        at.hilt = [[0, 0, 0]];
        M.L = { p: p, L: L, print: at, glow: hex(B[Math.min(3, 1 + (p.blade === 5 ? 0 : 0))]) };
        return M;
      }
      function tipTop(k, L) {
        var r = L.tipR, y = L.yT, R = clamp(r * 1.9, 9, 14), f;
        if (k === 5) return lathe([[r * 0.72, y - 0.6], [r * 1.25, y + r * 0.62], [r * 1.25, y + r * 1.3], [0.05, y + r * 3.6]], 6);
        f = k === 3 ? star2(5, R, R * 0.47) : k === 4 ? heart2(R * 0.88) : k === 6 ? function (x, y) { return SIGNS.Moon(x / R, y / R) * R; } : or2(fan2(6, at2(disc2(R * 0.34), 0, R * 0.6)), disc2(R * 0.4));
        return merge([sculpt(any([put(slab(f, 3, 1.1), [0, y + R * 1.02 + 1, 0]), cap([0, y - 0.4, 0], [0, y + R * 0.6, 0], r * 0.6, r * 0.4)], 1), [-R - 1, y - 0.8, -r], [R + 1, y + R * 2.2 + 2, r], 0.45, { prop: 0.9 })]);
      }
//#page
      // -----------------------------------------------------------------------
      // The page: tap the hilt to slide the blade in and out, tap the blade to swing it
      // -----------------------------------------------------------------------
      var saber = { x: 1, to: 1, swing: 0, dir: 1 }, hum = null;
      function whoosh(a, b, len) { // a soft hum that slides from a to b hertz
        if (!Stage.sound()) return;
        try { var AC = window.AudioContext || window.webkitAudioContext; hum = hum || new AC(); var t = hum.currentTime, o = hum.createOscillator(), g = hum.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + len * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g); g.connect(hum.destination); o.start(t); o.stop(t + len + 0.05); } catch (err) { /* no sound here */ }
      }
      function tapSaber(b) {
        if (!Stage.lively()) return false;
        if (b === 'hilt') { saber.to = saber.to ? 0 : 1; whoosh(saber.to ? 110 : 330, saber.to ? 330 : 90, 0.7); } else { saber.swing = 1; saber.dir = -saber.dir; whoosh(180, 420, 0.5); Stage.burst(['star', 'spark'], 'tube' + 1, 6); }
        return true;
      }
      function slide(B, t, dt, rig) {
        var L = rig.L.L, o = rig.off, T = Stage.env().THREE, k, busy = Math.abs(saber.x - saber.to) > 1e-4 || saber.swing > 0;
        if (!L) return false;
        var G = showOnly([L.n, L.stroke, L.tipR, rig.L.glow].join(), function (G, T) { // a soft glow round the blade
          for (var k = 1; k <= L.n; k++) { var h = k === L.n ? L.H : L.stroke + L.Lb, m = new T.Mesh(new T.CylinderGeometry(L.ro[k] + 2.6, L.ro[k] + 2.6, h, 40, 1, true), new T.MeshBasicMaterial({ color: rig.L.glow, transparent: true, opacity: 0.2, depthWrite: false, side: T.BackSide })); m.userData.h = h; G.add(m); }
        });
        saber.x += clamp(saber.to - saber.x, -dt * 1.9, dt * 1.9); saber.swing = Math.max(0, saber.swing - dt * 1.1);
        var a = saber.swing > 0 ? saber.dir * 0.75 * Math.sin((1 - saber.swing) * PI) * (1 - 0.15 * Math.sin(saber.swing * 9)) : 0, turn = new T.Matrix4(); Stage.turn(turn, [o[0], o[1], o[2]], { roll: a, yaw: a * 0.5 });
        for (k in B) { var i = /^tube(\d)/.exec(k), up = 0; if (i) { i = +i[1]; for (var j = 1; j <= i; j++) up += (clamp(saber.x * L.n - (L.n - j), 0, 1) - 1) * L.stroke; } B[k].copy(Stage.turn(new T.Matrix4(), [0, 0, 0], { y: up })).premultiply(turn); if (i) { var g = G.children[i - 1]; g.matrixAutoUpdate = false; g.visible = clamp(saber.x * L.n - (L.n - i), 0, 1) > 0.05; g.matrix.copy(turn).multiply(new T.Matrix4().makeTranslation(o[0], o[1] + L.yT + i * L.stroke + up - g.userData.h / 2, o[2])); } }
        return busy;
      }
      var BASE = { hilt: 0, coat: 0, wrap: 8, guard: 1, charm: 1, blade: 0, tip: 0, segments: 3, segLen: 70, bladeD: 11, wall: 1.2, gripD: 36, rings: 4, ringDepth: 1.2, clearance: 0.35, catchOverlap: 1.2, guide: 6, gap: 0.4, cHilt: -1, cRings: -1, cPattern: -1, cGuard: -1, cCharm: -1, cBlade: -1, cTip: -1 };
      function look(label, v) { return { label: label, values: Object.assign({}, BASE, v) }; }
      window.MM_GENERATOR = tabletopPage({
        build: buildSaber, code: 'MM-110', category: 'TOYS // COSPLAY', title: 'Energy Saber', fileName: 'Energy_Saber', minFrame: 330, tilt: 8, view: [18, 10], table: 1.9, openGroups: ['Blade', 'Hilt'], hint: 'Tap the hilt to slide the blade, tap the blade to swing', idle: null, confetti: ['star', 'heart', 'spark'], plate: true,
        partNames: { hilt: 'Hilt', rings: 'Rings', pattern: 'Grip pattern', guard: 'Guard', setting: 'Charm holder', charm: 'Charm', seg1: 'Blade tube 1', seg2: 'Blade tube 2', seg3: 'Blade tube 3', seg4: 'Blade tube 4', tip: 'Blade tip', tip_top: 'Tip ornament' },
        parameters: [
          choice('Look', 'coat', 'Hilt colours', COATS), choice('Look', 'hilt', 'Hilt shape', HILTS), choice('Look', 'wrap', 'Grip pattern', WRAPS, 8), choice('Look', 'guard', 'Guard', GUARDS, 1), choice('Look', 'charm', 'Charm', CHARMS, 1), choice('Look', 'blade', 'Blade colours', BLADES), choice('Look', 'tip', 'Blade tip', TIPS),
          slider('Blade', 'segments', 'Blade tubes (more = longer reach)', '', 2, 5, 1, 3), slider('Blade', 'segLen', 'Tube length', ' mm', 45, 110, 1, 70), slider('Blade', 'bladeD', 'Blade width (tip tube)', ' mm', 8, 20, 1, 11), slider('Blade', 'wall', 'Tube wall', ' mm', 1.2, 2.4, 0.2, 1.2),
          slider('Hilt', 'gripD', 'Grip width (never thinner than the blade fits)', ' mm', 28, 70, 1, 36), slider('Hilt', 'rings', 'Rings', '', 0, 8, 1, 4), slider('Hilt', 'ringDepth', 'Ring depth', ' mm', 0.6, 2, 0.2, 1.2),
          slider('Print fit', 'clearance', 'Slide clearance (sides)', ' mm', 0.2, 0.6, 0.05, 0.35), slider('Print fit', 'catchOverlap', 'Catch overlap (stops a tube pulling out)', ' mm', 0.8, 2, 0.1, 1.2), slider('Print fit', 'guide', 'Guide length (longer = stiffer blade)', ' mm', 4, 10, 1, 6), slider('Print fit', 'gap', 'Gap above the hilt floor (2 layers)', ' mm', 0.2, 0.5, 0.05, 0.4)
        ],
        looks: [
          look('Star ranger', {}), look('Unicorn wand', { coat: 6, hilt: 1, wrap: 2, guard: 6, charm: 17, blade: 5, tip: 3, cPattern: C.sunny }), look('Dragon fire', { coat: 4, hilt: 4, wrap: 5, guard: 10, charm: 16, blade: 4, tip: 1 }), look('Candy cane', { coat: 2, hilt: 0, wrap: 1, guard: 1, charm: 0, rings: 2, blade: 6, tip: 4 }), look('Castle knight', { coat: 8, hilt: 2, wrap: 9, guard: 8, charm: 7, blade: 9, tip: 1 }), look('Royal crown', { coat: 1, hilt: 1, wrap: 4, guard: 2, charm: 1, blade: 7, tip: 5 }), look('Flower fairy', { coat: 3, hilt: 5, wrap: 7, guard: 3, charm: 3, blade: 1, tip: 7, cGuard: C.rose, cPattern: C.rose, cHilt: C.mint }),
          look('Ocean pearl', { coat: 5, hilt: 3, wrap: 5, guard: 6, charm: 13, blade: 8, tip: 0 }), look('Night owl', { coat: 7, hilt: 0, wrap: 2, guard: 7, charm: 20, blade: 3, tip: 6 }), look('Kitty paw', { coat: 9, hilt: 5, wrap: 8, guard: 9, charm: 10, blade: 2, tip: 4 }), look('Robot tech', { coat: 10, hilt: 2, wrap: 11, guard: 1, charm: 18, blade: 0, tip: 2 }), look('Storm bolt', { coat: 7, hilt: 4, wrap: 6, guard: 5, charm: 2, blade: 0, tip: 5 }), look('Castle tower', { coat: 0, hilt: 0, wrap: 10, guard: 4, charm: 7, blade: 2, tip: 1, cHilt: C.grey, cPattern: C.silver, cGuard: C.grey }),
          look('Pocket saber', { coat: 5, segLen: 50, bladeD: 9, gripD: 32, rings: 2, wrap: 0, guard: 1, charm: 9, blade: 1 }), look('Long reach', { segments: 5, segLen: 80, bladeD: 10, gripD: 50, hilt: 2, rings: 4, wrap: 9, charm: 4, coat: 0, blade: 5 }), look('Tight fit', { clearance: 0.25, coat: 10, wrap: 4, blade: 3 })
        ],
        cats: [
          { key: 'coat', label: 'Hilt colours', items: COATS, only: /^(hilt|rings|pattern|guard|setting|charm)/ }, { key: 'hilt', label: 'Hilt shape', items: HILTS, only: /^(hilt|rings)/, with: { wrap: 0, guard: 0, charm: 0, rings: 2 } }, { key: 'wrap', label: 'Grip pattern', items: WRAPS, only: /^(hilt|rings|pattern)/, with: { charm: 0, guard: 0 } }, { key: 'guard', label: 'Guard', items: GUARDS, only: /^(hilt|rings|guard)/, with: { wrap: 0, charm: 0 } },
          { key: 'charm', label: 'Charm', items: CHARMS, only: /^(hilt|rings|setting|charm|pal_)/, with: { wrap: 0, guard: 0 } }, { key: 'blade', label: 'Blade colours', items: BLADES, only: /^(seg|tip)/, with: { segLen: 45, tip: 0 } }, { key: 'tip', label: 'Blade tip', items: TIPS, only: /^tip/, with: { segLen: 45 } }
        ],
        paints: [['Hilt', 'cHilt'], ['Rings', 'cRings'], ['Grip pattern', 'cPattern'], ['Guard', 'cGuard'], ['Charm', 'cCharm'], ['Whole blade', 'cBlade'], ['Tip ornament', 'cTip']],
        own: function (p, k) { var o = COAT_SETS[p.coat]; return { cHilt: o[0], cRings: o[1], cPattern: o[2], cGuard: o[3], cCharm: o[4], cBlade: BLADE_SETS[p.blade][1], cTip: [C.snow, C.snow, C.snow, C.sunny, C.red, C.sky, C.sunny, C.rose][p.tip] }[k]; },
        react: { coat: ['swell', /hilt/, ['spark']], blade: ['swell', /tube/, ['star']], tip: ['swell', /tube/, ['star']] },
        tap: tapSaber, tick: slide,
        extra: { printCheckOptions: { bridgeGap: 0.8 }, layout: layout, hiltLoop: hiltLoop, tubeLoop: tubeLoop } // the tubes float a deliberate 0.2 to 0.5 mm over the hilt floor
      });
