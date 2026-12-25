      // =======================================================================
      // Friends (source: tools/craft-v2/friends.js): faces, ears and painted pictures wrapped onto the wall of a pot, for the Pottery Wheel and the
      // Self-Watering Planter. o: { M: model, bone, R(y, a): radius of the wall at a height and an angle (the point is r cos a, y, -r sin a; the front is
      // a = -90 degrees), H, W: height and wall, top: where the wall ends and the ears stand up straight, clay, rim: colours, over: glaze on the rim }
      // =======================================================================
      var FRIENDS = ['None', 'Cat', 'Bunny', 'Bear', 'Panda', 'Frog', 'Piggy', 'Chick', 'Dino', 'Sleepy face'], PAINTS = ['None', 'Hearts', 'Stars', 'Flowers', 'Leaves', 'Dots', 'Mushrooms', 'Fish', 'Paws', 'Butterflies', 'Strawberries', 'Snowflakes'];
      var FRIEND_OWN = [[C.terracotta, C.porcelain], [C.honey, C.snow], [C.linen, C.blush], [C.oak, C.walnut], [C.snow, C.charcoal], [C.fern, C.sage], [C.blush, C.poppy], [C.honey, C.snow], [C.teal, C.honey], [C.lilac, C.snow]]; // clay, glaze
      // Halves every edge longer than `long`, in all triangles alike, until a flat piece is fine enough to be wrapped around the wall
      function refine(t, long) {
        var out = [], L = long * long, stack = [], i;
        function far(a, b) { var x = a[0] - b[0], y = a[1] - b[1], z = a[2] - b[2]; return x * x + y * y + z * z > L; }
        function mid(a, b) { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; }
        for (i = 0; i < t.length; i += 9) {
          stack.push([[t[i], t[i + 1], t[i + 2]], [t[i + 3], t[i + 4], t[i + 5]], [t[i + 6], t[i + 7], t[i + 8]]]);
          while (stack.length) {
            var q = stack.pop(), a = q[0], b = q[1], c = q[2], ab = far(a, b), bc = far(b, c), ca = far(c, a);
            if (!ab && !bc && !ca) { out.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); continue; }
            var d = ab && mid(a, b), e = bc && mid(b, c), f = ca && mid(c, a);
            if (d && e && f) stack.push([a, d, f], [d, b, e], [f, e, c], [d, e, f]);
            else if (d && e) stack.push([a, d, c], [d, e, c], [d, b, e]); else if (e && f) stack.push([b, e, a], [e, f, a], [e, c, f]); else if (f && d) stack.push([c, f, b], [f, d, b], [f, a, d]);
            else if (d) stack.push([a, d, c], [d, b, c]); else if (e) stack.push([b, e, a], [e, c, a]); else stack.push([c, f, b], [f, a, b]);
          }
        }
        return out;
      }
      function wrapper(o) {
        // Flat drawings wrapped onto the wall: x along the wall from the angle a0 (0 is the front), y up from yc; past the rim they stand straight up
        function wrap(shapes, a0, yc, d0, d1, draftIn, rr) {
          if (!shapes.length) return new Float32Array(0);
          var r0 = rr || o.R(yc, a0 - TAU / 4), t = refine(upright(prism(shapes, d0, d1, 0, draftIn), 0), o.draft ? 6 : 3);
          return bend(new Float32Array(t), function (x, y, z) { var a = a0 - TAU / 4 + x / r0, up = o.lift && rr ? o.lift * clamp((y + yc - o.top + 5) / 5, 0, 1) : 0, r = o.R(Math.min(y + yc, o.top), a) + z + (z > -0.9 ? up : 0); return [r * Math.cos(a), y + yc, -r * Math.sin(a)]; });
        }
        var cell = o.draft ? 0.7 : 0.35;
        function draw(f, B, min) { return cutout(f, [-B, -B], [B, B], cell, { tol: 0.03, min: min || 0.5 }); }
        return { wrap: wrap, draw: draw, cell: cell };
      }
      function befriend(o) {
        var M = o.M, H = o.H, W = o.W, over = o.over, yc = o.yc, s = o.s, kf = o.friend, w = wrapper(o), wrap = w.wrap, draw = w.draw, cell = w.cell, ink = hex(C.charcoal), i;
        if (kf) {
          var rt = o.R(o.top, -TAU / 4), q = Math.min(rt * 0.62, 26, H * 0.4), earC = o.rim, X = q + 6, sp = Math.min(0.95, 0.62 + 5 / rt), lay = [];
          function ears1(f, f2, c2) { // one ear drawn around its own foot, both sides
            [-1, 1].forEach(function (d, ix) {
              function own1(f) { return function (x, y) { return f(x * d, y); }; }
              var a = cutout(own1(f), [-X, -3.5], [X, X * 1.9], cell, { tol: 0.03, exact: true, prop: 1 });
              M.add('ear' + ix, o.bone, earC, wrap(a, d * sp, H, -W + 0.35, over ? 0.3 : -0.3, 0, rt));
              if (f2) M.add('earin' + ix, o.bone, c2, wrap(cutout(own1(f2), [-X, 0.4], [X, X * 1.9], cell, { tol: 0.03, exact: true }), d * sp, H, -1, over ? 0.9 : 0.4, 0.4, rt));
            });
          }
          var pink = hex(kf === 6 ? C.poppy : C.blush), white = hex(C.snow), eyes = sym2(E(0.44, 0.1, 0.13, 0.16)), shine = or2(D(0.48, 0.17, 0.05), D(-0.4, 0.17, 0.05)), cheeks = sym2(E(0.78, -0.14, 0.14, 0.09)), mouth = smile(0, -0.08, 0.26, 0.045), extra = [];
          switch (kf) {
            case 1: ears1(blob2([[-0.5 * q, -5], [0.55 * q, -5], [0.3 * q, q * 0.95]], 1.2), blob2([[-0.18 * q, -5], [0.32 * q, -5], [0.24 * q, q * 0.6]], 0.8), pink); extra = [[ink, sym2(or2(S2(0.92, 0.06, 1.24, 0.12, 0.035), S2(0.94, -0.3, 1.24, -0.32, 0.035)))], [pink, E(0, 0.02, 0.08, 0.055)]]; break;
            case 2: ears1(at2(E(0, q * 0.8, q * 0.36, q * 1.05), 0, 0, 0), at2(E(0, q * 0.85, q * 0.17, q * 0.72), 0, 0, 0), pink); extra = [[pink, E(0, 0.02, 0.09, 0.065)], [white, at2(box2(0.08, 0.09, 0.02), 0, -0.3)]]; mouth = smile(0, -0.08, 0.24, 0.045); break;
            case 3: case 4: ears1(D(0, q * 0.32, q * 0.52), D(0, q * 0.34, q * 0.27), hex(C.linen)); if (kf === 4) { M.entries = M.entries.filter(function (x) { if (/^ear\d/.test(x.name)) x.color = ink; return !/^earin/.test(x.name); }); extra = [[ink, sym2(E(0.44, 0.08, 0.25, 0.3, 28))]]; } else extra = [[hex(C.linen), E(0, -0.18, 0.36, 0.27)]]; lay = [[ink, E(0, -0.06, 0.12, 0.08)]]; mouth = smile(0, -0.16, 0.22, 0.04); break;
            case 5: ears1(D(0, q * 0.3, q * 0.5), D(0, q * 0.36, q * 0.34), white); [-1, 1].forEach(function (d, ix) { M.add('pupil' + ix, o.bone, ink, wrap(draw(D(0, 0, q * 0.17), q), d * sp, H + q * 0.36, -0.8, over ? 1.5 : 1, 0.3, rt)); }); eyes = shine = null; mouth = arc2(0, 0.42, 0.62, 215, 325, 0.05); break;
            case 6: ears1(blob2([[-0.45 * q, -5], [0.5 * q, -5], [0.34 * q, q * 0.66]], 2), null); extra = [[pink, E(0, -0.12, 0.28, 0.2)]]; lay = [[ink, sym2(E(0.1, -0.12, 0.045, 0.075))]]; mouth = smile(0, -0.4, 0.2, 0.04); break;
            case 7: M.add('tuft', o.bone, hex(C.poppy), wrap(cutout(or2(E(0, q * 0.3, q * 0.16, q * 0.5), E(-q * 0.2, q * 0.2, q * 0.15, q * 0.42, 24), E(q * 0.2, q * 0.2, q * 0.15, q * 0.42, -24)), [-X, -3.5], [X, X * 1.6], cell, { tol: 0.03, exact: true, prop: 1 }), 0, H, -W + 0.35, -0.3, 0, rt)); extra = [[hex(C.poppy), or2(blob2([[-0.18, -0.02], [0.18, -0.02], [0, -0.24]], 0.04))]]; mouth = null; break;
            case 8: var N = Math.max(7, Math.round(rt * TAU / 13)), sw = rt * TAU / N * 0.42; for (i = 0; i < N; i++) M.add('spike' + i, o.bone, hex(C.honey), wrap(cutout(blob2([[-sw, -5], [sw, -5], [0, sw * 1.9]], 0.8), [-sw - 3, -3.5], [sw + 3, sw * 2 + 4], cell, { tol: 0.03, exact: true, prop: 1 }), i / N * TAU, H, -W + 0.35, over ? 0.3 : -0.3, 0, rt)); extra = [[ink, sym2(D(0.09, 0, 0.035))]]; mouth = arc2(0, 0.2, 0.42, 215, 325, 0.045); break;
            case 9: eyes = or2(arc2(-0.44, 0.16, 0.17, 200, 340, 0.045), arc2(0.44, 0.16, 0.17, 200, 340, 0.045)); shine = null; mouth = D(0, -0.2, 0.1); break;
          }
          extra.forEach(function (x, ix) { M.add('mark' + ix, o.bone, x[0], wrap(draw(at2(x[1], 0, 0, 0, s), s * 1.5, 0.3), 0, yc, -0.6, 0.6, 0.25)); });
          lay.forEach(function (x, ix) { M.add('nose' + ix, o.bone, x[0], wrap(draw(at2(x[1], 0, 0, 0, s), s, 0.2), 0, yc, -0.6, 1.1, 0.3)); });
          M.add('cheeks', o.bone, pink, wrap(draw(at2(cheeks, 0, 0, 0, s), s * 1.3, 0.3), 0, yc, -0.6, 0.6, 0.25));
          if (eyes) M.add('eyes', o.bone, kf === 4 ? white : ink, wrap(draw(at2(eyes, 0, 0, 0, kf === 4 ? s : s), s, 0.2), 0, yc, -0.6, 1, 0.3));
          if (shine) M.add('shine', o.bone, kf === 4 ? ink : white, wrap(draw(at2(kf === 4 ? sym2(E(0.44, 0.1, 0.075, 0.1)) : shine, 0, 0, 0, s), s, 0.1), 0, yc, -0.6, 1.4, 0.2));
          if (mouth) M.add('mouth', o.bone, ink, wrap(draw(at2(mouth, 0, 0, 0, s), s, 0.2), 0, yc, -0.6, 0.8, 0.35));
        }
      }
      function paintAround(o) {
        var M = o.M, H = o.H, yc = o.yc, s = o.s, w0 = wrapper(o), wrap = w0.wrap, draw = w0.draw, i, j;
        var kp = o.paint;
        if (kp) {
          var name = [null, 'Heart', 'Star', 'Flower', 'Leaf', null, 'Mushroom', 'Fish', 'Paw', 'Butterfly', null, 'Snowflake'][kp], pc = tint(o.cPaint, [0, C.poppy, C.honey, C.blush, C.olive, C.cobalt, C.poppy, C.cobalt, C.charcoal, C.plum, C.poppy, C.sky][kp]), dc = hex([0, C.blush, C.terracotta, C.honey, C.sage, 0, C.snow, C.snow, C.blush, C.honey, C.fern, C.snow][kp]);
          var ps = clamp(o.size, 2, H * 0.3), rows = Math.min(Math.round(o.rows), Math.max(1, Math.floor((H - (o.low || 0)) * 0.86 / (ps * 2.3)))), thickP = o.thick, A = [], Bd = [], berry = soft2(0.1, D(-0.3, 0.2, 0.42), D(0.3, 0.2, 0.42), D(0, -0.5, 0.26));
          var f = kp === 5 ? disc2(0.62) : kp === 10 ? berry : DRAWN[name].f, d = kp === 5 ? null : kp === 10 ? or2(sym2(blob2([[0, 0.5], [0.5, 0.78], [0.3, 0.42]], 0.05)), S2(0, 0.5, 0, 0.86, 0.09), D(0, 0.1, 0.07), sym2(D(0.3, 0.04, 0.07)), sym2(D(0.16, -0.3, 0.07))) : DRAWN[name].d;
          var slant = o.thick > 1 ? 1.6 : 0.8, shF = [0.45, 0.15, -0.15].map(function (g) { return draw(fat2(at2(f, 0, 0, 0, ps), slant * g), ps * 1.3, 0.5); }), shD = d && ps > 4.5 ? draw(at2(d, 0, 0, 0, ps), ps * 1.2, 0.35) : [];
          for (j = 0; j < rows; j++) {
            var y = lerp(o.low || 0, H, rows === 1 ? 0.46 : lerp(0.2, 0.76, j / (rows - 1))), r = o.R(y, -TAU / 4), nn = Math.max(3, Math.round(TAU * r / (ps * 2 * o.gap / 100)));
            y = clamp(y, (o.low || 0) + ps + 1.5, H - ps - 1.5); var lean1 = 1 - 0.45 * clamp((o.R(y, -TAU / 4) - o.R(y - ps, -TAU / 4)) / ps, 0, 1);
            for (i = 0; i < nn; i++) {
              var a = (i + (j & 1) * 0.5) / nn * TAU, w = Math.atan2(Math.sin(a), Math.cos(a));
              if (o.friend && Math.abs(w) * r < s * 1.35 + ps && Math.abs(y - yc) < s * 0.7 + ps) continue;
              if (o.clear && Math.abs(Math.atan2(Math.sin(a - TAU / 4), Math.cos(a - TAU / 4))) * r < ps + 6) continue;
              shF.forEach(function (l, n) { A.push(wrap(l, a, y, -0.5, thickP * lean1 * (n + 1) / 3, 0)); }); if (shD.length) Bd.push(wrap(shD, a, y, 0, thickP * lean1 + 0.5, 0.15));
            }
          }
          M.add('paint', o.bone, pc, A); M.add('paint2', o.bone, dc, Bd);
        }
      }
