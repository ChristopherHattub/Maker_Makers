      // =======================================================================
      // Spinner Dial (source: tools/tabletop-v2/spinner-dial.js): a wheel with coloured wedges, a pointer on a pin and a press-on cap.
      // =======================================================================
      var RIMS = ['Classic', 'Beaded', 'Cogwheel', 'Scalloped', 'Castle wall', 'Sun rays', 'Rope'], LABELS = ['Blank', 'Numbers', 'Emblems', 'Card suits', 'Yes and no', 'Dice pips'];
      var ARROWS = ['Arrow', 'Dart', 'Needle', 'Sword', 'Magic wand', 'Rocket', 'Pointing hand', 'Cat paw', 'Bone', 'Dragon', 'Key', 'Lightning'], CAPS = ['Button', 'Gem', 'Star', 'Flower', 'Heart'];
      var SCHEMES = [['Party', [C.red, C.ember, C.sunny, C.moss, C.sky, C.violet]], ['Two-tone', [C.blue, C.snow]], ['Dungeon', [C.grey, C.onyx, C.wine]], ['Candy', [C.rose, C.snow, C.lilac, C.mint]], ['Ocean', [C.sky, C.teal, C.blue, C.mint]], ['Forest', [C.moss, C.forest, C.oak]],
        ['Dragon fire', [C.red, C.ember, C.sunny]], ['Royal', [C.violet, C.gold]], ['Midnight', [C.midnight, C.violet, C.sky]], ['Casino', [C.red, C.onyx]]];
      var ARROW_OWN = [[C.onyx, C.red], [C.wine, C.gold], [C.red, C.snow], [C.silver, C.gold], [C.walnut, C.sunny], [C.snow, C.red], [C.sand, C.blue], [C.ember, C.rose], [C.ivory, C.wine], [C.forest, C.gold], [C.gold, C.wine], [C.sunny, C.ember]];
      var SUITS = [15, 8, 17, 16], PIN = 3.2, HUB = 11;
      function outward(t) { // the other way round if a shell came out inside out
        var v = 0, i, c, q;
        for (i = 0; i < t.length; i += 9) v += t[i] * (t[i + 4] * t[i + 8] - t[i + 5] * t[i + 7]) - t[i + 1] * (t[i + 3] * t[i + 8] - t[i + 5] * t[i + 6]) + t[i + 2] * (t[i + 3] * t[i + 7] - t[i + 4] * t[i + 6]);
        if (v < 0) for (i = 0; i < t.length; i += 9) for (c = 0; c < 3; c++) { q = t[i + c]; t[i + c] = t[i + 3 + c]; t[i + 3 + c] = q; }
        return t;
      }
      function wedgeOf(r0, r1, a0, a1, gap, y0, y1) { // a slab between two spokes, its top edges bevelled
        var b = Math.min(0.5, (y1 - y0) * 0.45), m = Math.max(3, Math.ceil((a1 - a0) * r1 / 1.6)), rings = [];
        function section(t, low) { var y = low ? y1 - b : y1; return [[r0, y0], [r1, y0], [r1, y1 - b], [r1 - b, y], [r0 + b, y], [r0, y1 - b]].map(function (q) { var g = Math.asin(Math.min(gap / 2 / q[0], 0.99)), a = lerp(a0 + g, a1 - g, t); return [q[0] * Math.cos(a), q[1], -q[0] * Math.sin(a)]; }); }
        for (var i = 0; i <= m; i++) { if (i === 1) rings.push(section(b / r1 / (a1 - a0) * 1.4)); if (i === m) rings.push(section(1 - b / r1 / (a1 - a0) * 1.4)); rings.push(section(i / m, i === 0 || i === m)); }
        return outward(loft(rings));
      }
      function ringOf(prof, n, r) { return outward(loft(prof.map(function (q) { var o = []; for (var i = 0; i < n; i++) { var a = i / n * TAU, w = r ? r(q[0], q[1], a) : q[0]; o.push([w * Math.cos(a), typeof q[1] === 'function' ? q[1](a) : q[1], -w * Math.sin(a)]); } return o; }), true)); }
      // Pointer outlines: tip at (0, L), pivot at 0, tail below. Each gives [main, trim laid on top].
      function pointer(s, L) {
        var hub = disc2(PIN + 5), T = -Math.min(18, L * 0.4), w = Math.min(5, L * 0.12), H = L * 0.24, tip;
        if (s === 0) return [or2(hub, poly2([[-w * 0.6, 0], [w * 0.6, 0], [w * 0.6, L - H], [w * 2, L - H], [0, L], [-w * 2, L - H], [-w * 0.6, L - H]]), poly2([[-w * 0.6, 0], [-w * 1.7, T], [0, T + w * 1.2], [w * 1.7, T], [w * 0.6, 0]])), or2(poly2([[-w * 1.3, L - H * 0.86], [w * 1.3, L - H * 0.86], [0, L - H * 0.24]]), rod2([0, 9], [0, L - H * 1.25], w * 0.22), sym2(rod2([w * 0.3, T * 0.55], [w * 0.95, T * 0.86], w * 0.18)))];
        if (s === 1) return [or2(hub, poly2([[-w * 1.5, 0], [0, L], [w * 1.5, 0]]), poly2([[-w * 0.5, 0], [-w * 1.9, T * 0.7], [-w * 1.9, T * 1.2], [0, T * 0.8], [w * 1.9, T * 1.2], [w * 1.9, T * 0.7], [w * 0.5, 0]])), or2(poly2([[-w * 0.55, L * 0.24], [0, L * 0.88], [w * 0.55, L * 0.24]]), sym2(rod2([w * 0.7, T * 0.6], [w * 1.3, T * 0.94], w * 0.2)))];
        if (s === 2) return [or2(hub, poly2([[-w * 1.35, 0], [0, L], [w * 1.35, 0], [0, -L * 0.62]])), poly2([[-w * 1.0, -3], [w * 1.0, -3], [0, -L * 0.54]])];
        if (s === 3) return [or2(hub, poly2([[-w * 0.8, 6], [-w * 0.72, L - w * 2], [0, L], [w * 0.72, L - w * 2], [w * 0.8, 6]]), at2(box2(w * 2.7, w * 0.62, 1), 0, 9), rod2([0, 0], [0, T], w * 0.6), at2(disc2(w), 0, T - 1)), or2(at2(box2(w * 2.4, w * 0.36, 0.6), 0, 9), poly2([[-0.9, 14], [-0.7, L - w * 4], [0, L - w * 3], [0.7, L - w * 4], [0.9, 14]]), at2(disc2(w * 0.55), 0, T - 1))];
        if (s === 4) { tip = at2(star2(5, w * 2.5, w * 1.2), 0, L - w * 2.4); return [or2(hub, rod2([0, T], [0, L - w * 3], w * 0.75, w * 0.5), function (x, y) { return tip(x, y) - 0.8; }), or2(tip, rod2([-w * 0.3, T + 1], [w * 0.3, T + 3.4], w * 0.24), at2(star2(4, w * 0.8, w * 0.3), 0, 12))]; }
        if (s === 5) return [or2(hub, function (x, y) { var a = clamp((y - 4) / (L - 4), 0, 1); return Math.max((Math.abs(x) - w * 1.7 * Math.sqrt(Math.max(1 - Math.pow(a, 2.2), 0)) * (0.72 + 0.6 * a * (1 - a))) * 0.8, y - L, 4 - y); }, sym2(poly2([[w * 0.8, 2], [w * 2.6, T * 0.3], [w * 2.6, T * 0.7], [w * 0.6, T * 0.25]])), poly2([[-w * 0.9, 0], [0, T * 1.3], [w * 0.9, 0]])),
          or2(at2(disc2(w * 0.82), 0, L * 0.56), poly2([[-w * 0.62, L * 0.82], [w * 0.62, L * 0.82], [0, L * 0.965]]), sym2(rod2([w * 1.5, -1], [w * 2.1, T * 0.44], w * 0.26)), poly2([[-w * 0.5, T * 0.5], [0, T * 1.12], [w * 0.5, T * 0.5]]))];
        if (s === 6) { var k = L / 43, palm = at2(box2(7.2 * k, 6.5 * k, 3 * k), 0.6 * k, 17 * k); return [or2(hub, box2(5 * k, 16 * k, 1), palm, rod2([-3.6 * k, 20 * k], [-3.6 * k, L - 2.5 * k], 2.7 * k), rod2([6 * k, 13 * k], [9.6 * k, 19 * k], 2.4 * k), at2(box2(6.6 * k, 3.4 * k, 1), 0, -13 * k)), or2(at2(box2(5.8 * k, 2.4 * k, 0.8), 0, -13 * k), sym2(function () { return 9; }), rod2([1.2 * k, 19 * k], [1.2 * k, 22 * k], 0.5), rod2([4.6 * k, 19 * k], [4.6 * k, 21.6 * k], 0.5), at2(ell2([0, 0], [1.3 * k, 1.8 * k]), -3.6 * k, L - 3.4 * k))]; }
        if (s === 7) { tip = L - w * 2.2; return [or2(hub, rod2([0, 0], [0, tip - 4], w * 1.05), at2(ell2([0, 0], [w * 2.1, w * 2]), 0, tip), sym2(at2(disc2(w * 0.8), w * 0.7, L - w * 0.8)), sym2(at2(disc2(w * 0.75), w * 1.8, L - w * 1.5)), at2(disc2(w * 1.3), 0, T * 0.6)), or2(at2(ell2([0, 0], [w * 1.05, w * 0.8]), 0, tip - w * 0.5), sym2(at2(disc2(w * 0.42), w * 0.62, L - w * 0.9)), sym2(at2(disc2(w * 0.4), w * 1.65, L - w * 1.65)), rod2([-w * 0.7, 13], [w * 0.7, 13], w * 0.2), rod2([-w * 0.7, 17], [w * 0.7, 17], w * 0.2))]; }
        if (s === 8) return [or2(hub, rod2([0, T], [0, L - w * 2.4], w * 0.8), sym2(at2(disc2(w * 1.25), w * 0.95, L - w * 2.6)), at2(poly2([[-w * 0.9, -w], [w * 0.9, -w], [0, w * 1.5]]), 0, L - w * 1.5), sym2(at2(disc2(w * 1.2), w * 0.9, T))), or2(rod2([0, 11], [0, L - w * 5.4], w * 0.22), sym2(at2(ring2(w * 0.5, 0.4), w * 0.95, L - w * 2.7)))];
        if (s === 9) { tip = at2(SIGNS.Dragon, 0, L - w * 2.9, 58, w * 3); return [or2(hub, rod2([0, 0], [0, L - w * 4.4], w * 1.1, w * 1.3), tip, rod2([0, 0], [w * 1.4, T * 0.7], w * 0.9, w * 0.6), rod2([w * 1.4, T * 0.7], [-w * 0.4, T * 1.25], w * 0.6, w * 0.3), at2(poly2([[-w, 0], [0, w * 1.2], [w, 0], [0, -w * 1.2]]), -w * 0.7, T * 1.3)), or2(at2(poly2([[-w * 0.6, 0], [0, w], [w * 0.6, 0]]), 0, 11), at2(poly2([[-w * 0.6, 0], [0, w], [w * 0.6, 0]]), 0, 11 + w * 1.4), at2(poly2([[-w * 0.5, 0], [0, w * 0.9], [w * 0.5, 0]]), 0, 11 + w * 2.8))]; }
        if (s === 10) return [or2(hub, rod2([0, 0], [0, L - 1.5], w * 0.62), at2(box2(w * 1.1, w * 0.6, 0.4), w * 1.3, L - w * 1.1), at2(box2(w * 0.9, w * 0.5, 0.4), w * 1.2, L - w * 3), at2(ring2(w * 1.5, w * 0.55), 0, T - 2), sym2(at2(ring2(w * 1.1, w * 0.5), w * 1.7, T * 0.62)), at2(box2(w * 1.35, w * 0.5, 0.3), 0, 11)), or2(at2(box2(w * 1.15, w * 0.3, 0.3), 0, 11), rod2([0, 14], [0, L - 5], w * 0.18))];
        return [or2(hub, poly2([[-w * 1.7, 0], [w * 0.3, L * 0.5], [-w * 0.8, L * 0.52], [0, L], [w * 1.9, L * 0.42], [w * 0.5, L * 0.43], [w * 1.7, 0], [w * 0.2, T * 1.2]])), poly2([[-0.6, 11], [w * 0.95, L * 0.47], [0.2, L * 0.49], [w * 0.2, L * 0.86], [w * 1.1, L * 0.46], [w * 0.2, L * 0.45], [w * 0.7, 11]])];
      }
      function capShape(s, r) { return [disc2(r), poly2(ngon(8, r * 1.04, Math.PI / 8)), star2(5, r * 1.5, r * 0.92), flower2(6, r * 1.2, r * 0.26), heart2(r * 1.24)][s]; }
      function labelOf(kind, i, n) { return kind === 1 ? String(i + 1) : kind === 2 ? SIGN_NAMES[[0, 3, 4, 7, 8, 9, 2, 6, 11, 12, 1, 14][i]] : kind === 3 ? SIGN_NAMES[SUITS[i % 4]] : kind === 4 ? (i % 2 ? 'No' : 'Yes') : kind === 5 ? String(i % 6 + 1) : 'Wedge ' + (i + 1); }
      function labelShape(kind, i, p, room) { // { f, w, h } within a circle of radius room
        if (kind === 1) { var a = numeral(i + 1, p.font, 10, 0), k = Math.min(2 * room / Math.hypot(a.w, a.h), 0.15 * room * 1.05), q = numeral(i + 1, p.font, 10 * k, 0); return p.wedges > 8 && i === 8 && p.font < 6 || i === 5 && p.wedges > 8 && p.font < 6 ? or2(q.f, rod2([-q.w * 0.3, -q.h * 0.5 - 1.3], [q.w * 0.3, -q.h * 0.5 - 1.3], 0.5)) : q.f; }
        if (kind === 2) return sign(SIGN_NAMES.indexOf(labelOf(2, i)), room);
        if (kind === 3) return sign(SUITS[i % 4], room);
        if (kind === 4) return i % 2 ? or2(rod2([-0.6 * room, -0.6 * room], [0.6 * room, 0.6 * room], room * 0.17), rod2([-0.6 * room, 0.6 * room], [0.6 * room, -0.6 * room], room * 0.17)) : or2(rod2([-0.66 * room, 0], [-0.2 * room, -0.52 * room], room * 0.17), rod2([-0.2 * room, -0.52 * room], [0.72 * room, 0.62 * room], room * 0.17));
        var S = { 1: [[0, 0]], 2: [[-1, 1], [1, -1]], 3: [[-1, 1], [0, 0], [1, -1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[i % 6 + 1];
        return or2.apply(null, S.map(function (q) { return at2(disc2(room * 0.19), q[0] * room * 0.55, q[1] * room * 0.6); }));
      }
      function buildSpinner(p, draft) {
        var M = new Model(), R = p.dia / 2, T = p.plateT, rel = p.relief, N = Math.round(p.wedges), top = T + rel, rim = p.rim, cell = draft ? 0.6 : 0.3, seg = draft ? 96 : 192, ao = ARROW_OWN[p.arrowStyle], own = SCHEMES[p.scheme][1];
        var teeth = Math.round(R * 0.48) * 2, plateC = tint(p.cPlate, [C.ivory, C.walnut, C.copper, C.snow, C.grey, C.gold, C.oak][rim]), rimC = tint(p.cRim, [C.walnut, C.gold, C.copper, C.rose, C.grey, C.ember, C.sand][rim]);
        function edge(r, y, a) { // how the outside of the wheel runs
          if (r < R - 3) return r;
          if (rim === 2) return r + 2.2 * clamp(Math.cos(a * teeth / 2) * 1.8, -1, 1) - 0.6;
          if (rim === 3) return r + 2.6 * Math.abs(Math.cos(a * teeth / 4)) - 1;
          if (rim === 5) return r + 3.4 * (1 - 2 * Math.abs((a * teeth / 2 / TAU) % 1 - 0.5)) - 0.6;
          return r;
        }
        M.add('plate', 'wheel', plateC, keep(['plate', R, T, rim, seg].join(), function () { return lathe([[R - 0.8, 0], [R, 0.8], [R, T - 0.4], [R - 0.4, T]], rim === 2 || rim === 3 || rim === 5 ? seg * 2 : seg, edge); }));
        M.add('rim', 'wheel', rimC, keep(['rim', R, T, rel, rim, seg].join(), function () {
          var w = 2.6, h = top + 0.5, e = rim === 2 || rim === 3 || rim === 5 ? 1.3 : 0.3, a = [ringOf([[R - w, T - 0.3], [R - e, T - 0.3], [R - e, h - 0.6], [R - e - 0.4, h], [R - w + 0.6, h], [R - w, h - 0.6]], seg)], i, n;
          function spot(i, n, r) { var q = i / n * TAU; return [r * Math.cos(q), 0, -r * Math.sin(q)]; }
          if (rim === 1) for (i = 0, n = Math.round(R * 0.7); i < n; i++) a.push(shift(lathe([[1.7, h - 0.8], [1.7, h], [1.5, h + 0.6], [1.1, h + 1.1], [0.5, h + 1.4], [0.05, h + 1.45]], 16), spot(i, n, R - w / 2 - 0.15)));
          if (rim === 4) for (i = 0, n = Math.round(R * 0.5); i < n; i++) a.push(wedgeOf(R - w - 0.5, R - 0.05, i / n * TAU, (i + 0.56) / n * TAU, 0.01, T - 0.3, h + 1.3));
          if (rim === 6) a = [ringOf(circle(1.7, 14).map(function (q) { return [R - 1.75 + q[0], h - 1 + q[1]]; }), seg * 2, function (r, y, a) { return r; })].map(function (t) { // strands twisted along the ring
            return bend(t, function (x, y, z) { var a = Math.atan2(-z, x), r = Math.hypot(x, z), u = r - R + 1.75, v = y - h + 1, q = Math.atan2(v, u), k = 1 + 0.17 * Math.cos(q * 2 + a * Math.round(R * 0.9)); return [(R - 1.75 + u * k) * Math.cos(a), h - 1 + v * k, -(R - 1.75 + u * k) * Math.sin(a)]; }); });
          return merge(a);
        }));
        var rOut = R - 3.6, i, start = Math.PI / 2 - Math.PI / N;
        M.L.wedges = [];
        for (i = 0; i < N; i++) {
          var a0 = start - i / N * TAU, a1 = a0 + TAU / N, mid = (a0 + a1) / 2, bone = 'w' + i, ci = own[i % own.length];
          if (i === N - 1 && i % own.length === 0 && N > 2) ci = own[1 % own.length]; // the last wedge never matches the first
          if (i % 2 === 0 && p.cA >= 0) ci = Math.round(p.cA); if (i % 2 && p.cB >= 0) ci = Math.round(p.cB);
          M.add('wedge' + i, bone, hex(ci), keep(['wedge', R, N, i, T, rel].join(), function () { return wedgeOf(HUB, rOut, a0, a1, 1.3, T - 0.3, top); }));
          M.L.wedges.push(labelOf(p.numbers, i, N));
          if (p.numbers > 0) {
            var half = Math.min(Math.sin(Math.min(Math.PI / N, Math.PI / 2)), 1), rr = Math.min((rOut - 1.4) * half / (1 + half) , (rOut - HUB) * 0.42) * p.numSize / 100, at = Math.min(rOut - rr / Math.max(p.numSize / 100, 0.7) - 1.6, HUB + (rOut - HUB) * 0.66), room = Math.min(rr, (rOut - HUB) / 2 - 0.6);
            var light = [C.snow, C.ivory, C.sunny, C.gold, C.sand, C.mint, C.lilac, C.sky, C.rose, C.moss, C.silver, C.ember, C.oak].indexOf(ci) >= 0;
            M.add('number' + i, bone, tint(p.cNum, light ? C.onyx : C.snow), shift(keep(['label', p.numbers, i, room, p.font, N > 8, rel, T, cell].join(), function () {
              var f = labelShape(p.numbers, i, p, room), b = room * 1.25 + 1.5; f = sampled(f, b, b, cell / 2);
              return raised(f, [-b, -b], [b, b], top - 0.35, top + 0.6, cell * 0.85, 0, 0.12);
            }), [at * Math.cos(mid), 0, -at * Math.sin(mid)], 0, mid * 360 / TAU - 90, 0));
          }
        }
        var y1 = top + 0.9, thick = 3, y2 = y1 + thick + 0.5; // pointer from y1, cap from y2
        M.add('hub', 'wheel', tint(p.cRim, C.gold), keep(['hub', T, rel].join(), function () { return lathe([[HUB - 2.4, T - 0.4], [HUB - 2.4, T + 0.6], [PIN + 2.2, y1 - 0.4], [PIN + 1.8, y1], [PIN, y1], [PIN, y2 + 3.2], [0.6, y2 + 3.2 + PIN - 0.6], [0.05, y2 + 3.2 + PIN - 0.6]], 48); }));
        var L = R * p.arrowLen / 100, shape = pointer(p.arrowStyle, L), W = Math.max(14, L * 0.32), tail = Math.max(L * 0.7, 24), hole = PIN + p.pinGap;
        M.add('arrow', 'arrow', tint(p.cArrow, ao[0]), shift(keep(['arrow', p.arrowStyle, L, p.pinGap, cell].join(), function () { return raised(function (u, v) { return Math.max(shape[0](u, v), hole - Math.hypot(u, v)); }, [-W, -tail], [W, L + 1.5], 0, thick, cell, 0, 0.5); }), [0, y1, 0]));
        M.add('arrowTrim', 'arrow', tint(p.cTip, ao[1]), shift(keep(['arrowTrim', p.arrowStyle, L, cell].join(), function () { return raised(function (u, v) { return Math.max(shape[1](u, v), hole + 1.2 - Math.hypot(u, v)); }, [-W, -tail], [W, L + 1.5], thick - 0.5, thick + 0.7, cell, 0, 0.3); }), [0, y1, 0]));
        M.add('cap', 'cap', tint(p.cCap, ao[1]), shift(keep(['cap', p.cap, cell].join(), function () { // hollow below for the pin, with a cone roof
          var g = capShape(p.cap, 7.4), H = 7.9;
          return sculpt(function (x, y, z) {
            var a = g(x, -z) + 1.6, b = y - H + 1.6, r = Math.hypot(x, z), c = Math.min(Math.max(a, b), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0)) - 1.6;
            return Math.max(c, -Math.max(r - PIN - 0.12, (r + y - 3.3 - PIN) * 0.707));
          }, [-12, 0, -12], [12, H + 0.5, 12], cell, { prop: 0 });
        }), [0, y2, 0]));
        if (p.capSign > 0) M.add('capSign', 'cap', tint(p.cTip, ao[0]), shift(keep(['capSign', p.capSign, cell].join(), function () { return raised(sampled(sign(p.capSign - 1, 4.9), 6, 6, 0.1), [-6, -6], [6, 6], 7.5, 8.7, cell * 0.8, 0, 0.12); }), [0, y2, 0]));
        // on the plate: the pointer lies in front of the wheel, the cap next to it
        var front = R + (rim === 2 || rim === 3 || rim === 5 ? 3 : 0) + W * 0.8 + 3, back = -front / 2 + 4;
        M.L.print = { wheel: [[0, 0, back]], arrow: [[L * 0.12, 0, 0], 0, 0, 0], cap: [[-L * 0.86 - 4, -y2, front + back]] };
        M.L.print.arrow = [[-L * 0.22, -y1, front + back], 0, -90, 0];
        for (i = 0; i < N; i++) M.L.print['w' + i] = [[0, 0, back]];
        M.L.n = N;
        return M;
      }
//#page
      // -----------------------------------------------------------------------
      // The page: tap to spin
      // -----------------------------------------------------------------------
      var dial = { a: 0.35, go: null, lit: -1 };
      function spinIt(bone, api, view) {
        if (!Stage.lively()) return false;
        var turn = TAU * (3 + Math.random() * 2) + Math.random() * TAU;
        dial.go = { t: performance.now() / 1000, from: dial.a, by: turn, n: -1 };
        return true;
      }
      function spinning(B, t, dt, rig, M) {
        var n = rig.L.n, busy = !!dial.go;
        function wedge() { return Math.round((((dial.a % TAU) + TAU) % TAU) / TAU * n) % n; }
        if (dial.go) {
          var u = clamp((t - dial.go.t) / 3.2, 0, 1); dial.a = dial.go.from + dial.go.by * (1 - Math.pow(1 - u, 3));
          var w = wedge();
          if (w !== dial.go.n) { dial.go.n = w; if (u < 0.93) Stage.knock([700]); }
          if (u >= 1) {
            var edge = Math.abs(((dial.a / TAU * n) % 1 + 1) % 1 - 0.5); if (edge < 0.04) dial.a += 0.1 * TAU / n; // never on the line
            w = wedge(); dial.go = null; Stage.play('hop', ['w' + w]); Stage.say(rig.L.wedges[w] + '!', 'w' + w); Stage.burst(['star', 'spark'], 'w' + w, 14); Stage.knock([520, 660, 880]);
          }
        }
        if (B.arrow) B.arrow.multiply(M.a.makeRotationY(-dial.a));
        return busy;
      }
      function look(label, v) { return { label: label, values: Object.assign({ wedges: 8, dia: 100, plateT: 3, relief: 0.8, rim: 0, scheme: 0, numbers: 1, font: 0, numSize: 100, arrowStyle: 0, arrowLen: 86, cap: 0, capSign: 0, cPlate: -1, cRim: -1, cA: -1, cB: -1, cNum: -1, cArrow: -1, cTip: -1, cCap: -1 }, v) }; }
      function numbered(p) { return p.numbers === 1; }
      window.MM_GENERATOR = tabletopPage({
        build: buildSpinner, code: 'MM-073', category: 'TABLETOP // BOARD GAME PARTS', title: 'Spinner Dial', fileName: 'Spinner_Dial', tilt: 50, minFrame: 110, view: [0, 58], table: 1.35, plate: true, openGroups: ['Wheel'], hint: 'Tap the wheel to spin the pointer', idle: ['swell'],
        partNames: (function () { var o = { plate: 'Wheel plate', rim: 'Rim', hub: 'Hub pin', arrow: 'Pointer', arrowTrim: 'Pointer trim', cap: 'Cap', capSign: 'Cap emblem' }; for (var i = 0; i < 12; i++) { o['wedge' + i] = 'Wedge ' + (i + 1); o['number' + i] = 'Label ' + (i + 1); } return o; })(),
        parameters: [
          slider('Wheel', 'wedges', 'Wedges', '', 2, 12, 1, 8, { format: function (v) { return v + ' wedges'; } }), slider('Wheel', 'dia', 'Wheel diameter', ' mm', 70, 140, 1, 100), choice('Wheel', 'rim', 'Rim', RIMS, 1), choice('Wheel', 'scheme', 'Wedge colours', SCHEMES.map(function (s) { return s[0]; })),
          slider('Wheel', 'plateT', 'Plate thickness', ' mm', 2.5, 6, 0.5, 3), slider('Wheel', 'relief', 'Wedge relief', ' mm', 0.4, 1.6, 0.1, 0.8),
          choice('Labels', 'numbers', 'Labels', LABELS, 1), choice('Labels', 'font', 'Numeral style', NUMERALS, 0, { showIf: numbered }), slider('Labels', 'numSize', 'Label size', '%', 50, 130, 5, 100, { showIf: function (p) { return p.numbers > 0; } }),
          choice('Pointer', 'arrowStyle', 'Pointer style', ARROWS), slider('Pointer', 'arrowLen', 'Pointer length', '%', 60, 100, 2, 86), choice('Pointer', 'cap', 'Cap', CAPS), choice('Pointer', 'capSign', 'Cap emblem', ['None'].concat(SIGN_NAMES)), slider('Pointer', 'pinGap', 'Pin clearance', ' mm', 0.1, 0.6, 0.05, 0.3)
        ],
        presets: [look('Eight-way spinner', { scheme: 1 }), look('Six-way (like a d6)', { wedges: 6, dia: 90, numbers: 5, arrowStyle: 2, scheme: 9 }), look('Yes / no coin spinner', { wedges: 2, dia: 80, numbers: 4, arrowStyle: 1, scheme: 3 })],
        looks: [
          look('Party wheel', { rim: 1, wedges: 12, dia: 130, numSize: 90, cap: 2 }), look('Royal joust', { rim: 4, scheme: 7, arrowStyle: 3, cap: 1, capSign: 7, font: 2 }), look('Wizard school', { rim: 5, scheme: 8, arrowStyle: 4, cap: 2, numbers: 2, wedges: 6 }), look('Rocket launch', { rim: 2, scheme: 8, arrowStyle: 5, font: 3, wedges: 10, cPlate: C.silver, cRim: C.sky }),
          look('Dragon lair', { rim: 5, scheme: 6, arrowStyle: 9, cap: 1, capSign: 10, font: 5, cPlate: C.wine }), look('Dungeon master', { rim: 4, scheme: 2, arrowStyle: 8, capSign: 4, numbers: 2 }), look('Candy land', { rim: 3, scheme: 3, arrowStyle: 7, cap: 3, font: 4 }), look('Casino night', { rim: 1, scheme: 9, arrowStyle: 2, numbers: 3, cap: 1, cPlate: C.forest }),
          look('Treasure map', { rim: 6, scheme: 5, arrowStyle: 10, font: 6, capSign: 4 }), look('Sweethearts', { rim: 3, scheme: 3, arrowStyle: 0, cap: 4, numbers: 1, font: 1, cRim: C.red, cArrow: C.wine, cTip: C.rose }), look('Storm chaser', { rim: 2, scheme: 4, arrowStyle: 11, font: 3, capSign: 15 }), look('High five', { rim: 6, scheme: 0, arrowStyle: 6, numbers: 5, wedges: 6, cap: 0 })
        ],
        cats: [
          { key: 'arrowStyle', label: 'Pointers', items: ARROWS, view: [0, 78], only: /^(arrow|cap)/ }, { key: 'scheme', label: 'Wedge colours', items: SCHEMES.map(function (s) { return s[0]; }), view: [0, 70] }, { key: 'rim', label: 'Rims', items: RIMS, view: [0, 58] }, { key: 'numbers', label: 'Labels', items: LABELS, view: [0, 78] },
          { key: 'font', label: 'Numerals', items: NUMERALS, with: { numbers: 1 }, show: numbered, view: [0, 78] }, { key: 'cap', label: 'Caps', items: CAPS, only: /^cap/, view: [0, 50] }, { key: 'capSign', label: 'Cap emblems', items: ['None'].concat(SIGN_NAMES), only: /^cap/, view: [0, 70] }
        ],
        paints: [['Plate', 'cPlate'], ['Rim', 'cRim'], ['Wedges 1, 3, 5', 'cA'], ['Wedges 2, 4, 6', 'cB'], ['Labels', 'cNum'], ['Pointer', 'cArrow'], ['Pointer trim', 'cTip'], ['Cap', 'cCap']],
        own: function (p, k) { var r = p.rim, a = ARROW_OWN[p.arrowStyle], s = SCHEMES[p.scheme][1]; return { cPlate: [C.ivory, C.walnut, C.copper, C.snow, C.grey, C.gold, C.oak][r], cRim: [C.walnut, C.gold, C.copper, C.rose, C.grey, C.ember, C.sand][r], cA: s[0], cB: s[1], cNum: C.snow, cArrow: a[0], cTip: a[1], cCap: a[1] }[k]; },
        react: { wedges: ['pop', /^w\d/, ['star'], 0.05], dia: ['swell'], rim: ['swell', /wheel/, ['spark', 'star']], scheme: ['hop', /^w\d/, ['star', 'heart'], 0.06], plateT: ['swell'], relief: ['hop', /^w\d/, ['spark'], 0.04], numbers: ['hop', /^w\d/, ['star'], 0.06], font: ['hop', /^w\d/, ['spark'], 0.06], numSize: ['hop', /^w\d/, null, 0.03],
          arrowStyle: ['spin', /arrow/, ['star', 'spark']], arrowLen: ['swell', /arrow/], cap: ['drop', /cap/, ['star']], capSign: ['drop', /cap/, ['spark']], pinGap: ['wobble', /arrow/] },
        tap: spinIt, tick: spinning,
        surprise: function () { return { cA: -1, cB: -1, wedges: 4 + Math.floor(Math.random() * 9), numbers: 1 + Math.floor(Math.random() * 5) }; }
      });
