      // =======================================================================
      // Flip-Flop Flipper (source: tools/fidgets-v2/flipper.js): a ring of six four-sided pieces that turns inside out through four picture
      // sides. Each piece prints standing on its barrel, and pins of 1.75 mm filament join them.
      // =======================================================================
      function sun2(r) { return or2(disc2(r * 0.52), spin2(8, at2(poly2([[-r * 0.17, 0], [r * 0.17, 0], [0, r * 0.34]]), 0, r * 0.62))); }
      function moon2(r) { return cut2(disc2(r * 0.9), at2(disc2(r * 0.76), r * 0.42, r * 0.2)); }
      function bolt2(r) { return poly2([[r * 0.15, r], [-r * 0.62, -r * 0.12], [-r * 0.06, -r * 0.12], [-r * 0.2, -r], [r * 0.62, r * 0.2], [r * 0.08, r * 0.2], [r * 0.5, r]]); }
      function drop2(r) { return or2(at2(disc2(r * 0.6), 0, -r * 0.3), poly2([[-r * 0.52, 0], [r * 0.52, 0], [0, r]])); }
      function flake2(r) { return spin2(6, or2(rod2([0, 0], [0, r * 0.9], r * 0.1), rod2([0, r * 0.5], [r * 0.28, r * 0.74], r * 0.08), rod2([0, r * 0.5], [-r * 0.28, r * 0.74], r * 0.08))); }
      function leaf2(r) { return cut2(and2(at2(disc2(r * 1.25), r * 0.75, 0), at2(disc2(r * 1.25), -r * 0.75, 0)), rod2([0, -r], [0, r * 0.45], r * 0.07)); }
      function planet2(r) { return or2(cut2(disc2(r * 0.58), at2(ell2([0, 0], [r * 1.02, r * 0.36]), 0, 0, 20)), at2(cut2(ell2([0, 0], [r * 0.98, r * 0.3]), ell2([0, 0], [r * 0.72, r * 0.13])), 0, 0, 20)); }
      function ship2(r) { return cut2(or2(ell2([0, 0], [r * 0.38, r * 0.95]), poly2([[-r * 0.25, -r * 0.1], [-r * 0.75, -r * 0.8], [-r * 0.2, -r * 0.62]]), poly2([[r * 0.25, -r * 0.1], [r * 0.75, -r * 0.8], [r * 0.2, -r * 0.62]])), at2(disc2(r * 0.17), 0, r * 0.25)); }
      function spade2(r) { return or2(at2(heart2(r * 0.8), 0, r * 0.12, 180), poly2([[0, 0], [r * 0.34, -r * 0.92], [-r * 0.34, -r * 0.92]])); }
      function club2(r) { return or2(at2(disc2(r * 0.38), 0, r * 0.45), sym2(at2(disc2(r * 0.38), r * 0.42, -r * 0.12)), disc2(r * 0.2), poly2([[0, r * 0.1], [r * 0.32, -r * 0.9], [-r * 0.32, -r * 0.9]])); }
      function bone2(r) { return or2(box2(r * 0.6, r * 0.2, r * 0.05), sym2(at2(disc2(r * 0.27), r * 0.66, r * 0.22)), sym2(at2(disc2(r * 0.27), r * 0.66, -r * 0.22))); }
      function fish2(r) { return cut2(or2(ell2([-r * 0.15, 0], [r * 0.72, r * 0.44]), poly2([[r * 0.38, 0], [r * 0.95, r * 0.46], [r * 0.95, -r * 0.46]])), at2(disc2(r * 0.09), -r * 0.5, r * 0.1)); }
      function flat(g) { return function (r) { return [[C.snow, g(r)]]; }; }
      function mood(k) { return function (r) { var f = face2(k, r * 1.05); return [[C.ink, f[0]], [C.pink, f[1]]]; }; }
      function head(i, col, k) { return function (r) { var f = face2(k, r * 0.68); return [[col, shape2(i, r)], [C.ink, at2(f[0], 0, -r * 0.18), 1]]; }; }
      function sign(ch) { return function () { return ch; }; }
      var PICS = [ // [name, the four pictures]
        ['Moods', [mood(1), mood(2), mood(9), mood(10)]], ['Animal friends', [head(6, C.orange, 5), head(7, C.caramel, 1), head(8, C.snow, 11), head(9, C.lime, 6)]], ['Seasons', [flat(function (r) { return cut2(petals2(6, r), disc2(r * 0.28)); }), flat(sun2), flat(leaf2), flat(flake2)]], ['Space', [flat(function (r) { return star2(5, r, r * 0.5); }), flat(moon2), flat(planet2), flat(ship2)]],
        ['Weather', [flat(sun2), flat(cloud2), flat(bolt2), flat(drop2)]], ['Playing cards', [flat(function (r) { return heart2(r * 0.95); }), flat(spade2), flat(function (r) { return poly2([[0, r], [r * 0.7, 0], [0, -r], [-r * 0.7, 0]]); }), flat(club2)]], ['Pets', [flat(function (r) { return shape2(11, r); }), flat(bone2), flat(fish2), flat(function (r) { return heart2(r * 0.95); })]],
        ['Numbers', [sign('1'), sign('2'), sign('3'), sign('4')]], ['Hearts', [flat(function (r) { return heart2(r * 0.98); }), flat(function (r) { return cut2(heart2(r * 0.98), at2(heart2(r * 0.6), 0, r * 0.03)); }), flat(function (r) { return or2(at2(heart2(r * 0.55), -r * 0.42, r * 0.3), at2(heart2(r * 0.55), r * 0.42, -r * 0.3)); }), mood(9)]], ['Plain', [null, null, null, null]]
      ], PIC_NAMES = PICS.map(function (q) { return q[0]; }), PALETTES = [['Candy', [C.pink, C.sky, C.lemon, C.mint], C.snow], ['Rainbow', [C.cherry, C.orange, C.leaf, C.blue], C.lemon], ['Ocean', [C.teal, C.blue, C.sky, C.navy], C.cream], ['Sunset', [C.orange, C.cherry, C.grape, C.berry], C.lemon], ['Forest', [C.leaf, C.caramel, C.teal, C.cocoa], C.cream], ['Unicorn', [C.lilac, C.pink, C.mint, C.sky], C.cream], ['Night', [C.navy, C.grape, C.blue, C.berry], C.ink], ['Steampunk', [C.gold, C.caramel, C.stone, C.cocoa], C.ink]], PALETTE_NAMES = PALETTES.map(function (q) { return q[0]; });
      // ---- How the ring moves ---- hinge angles a and b go round the closed curve (1 + cos a)(1 + cos b) = 1
      function mul(A, B) { return A.map(function (r) { return [0, 1, 2, 3].map(function (j) { return r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j] + (j === 3 ? r[3] : 0); }); }); } // 3 x 4 matrices
      function use(A, q) { return A.map(function (r) { return r[0] * q[0] + r[1] * q[1] + r[2] * q[2] + r[3]; }); }
      function undo(A) { var R = [0, 1, 2].map(function (i) { return [A[0][i], A[1][i], A[2][i]]; }); return R.map(function (r) { return r.concat([-(r[0] * A[0][3] + r[1] * A[1][3] + r[2] * A[2][3])]); }); }
      function unit3(v) { var l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; }
      function cross3(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
      function dot3(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
      function ringPose(t, d, l, drop) { // where the six pieces are at turn t (radians), the ring lying on y = 0
        var lo = 0, hi = 2.4, i, F = [[[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0]]], j;
        for (i = 0; i < 40; i++) { var r = (lo + hi) / 2; if ((1 + Math.cos(r * Math.cos(t))) * (1 + Math.cos(r * Math.sin(t))) > 1) lo = r; else hi = r; }
        for (i = 0; i < 5; i++) { var a = lo * (i % 2 ? Math.sin(t) : Math.cos(t)), s = i % 2 ? -1 : 1, c = Math.cos(a), q = Math.sin(a); F.push(mul(F[i], [[0, -s * c, s * q, 0], [s, 0, 0, 0], [0, q, c, d]])); }
        var R = F[2], Y = unit3([R[2][1] - R[1][2], R[0][2] - R[2][0], R[1][0] - R[0][1]]), mid = F.map(function (f) { return use(f, [0, 0, d / 2]); }), o = [0, 1, 2].map(function (k) { return mid.reduce(function (s, m) { return s + m[k] / 6; }, 0); });
        var X = mid[0].map(function (v, k) { return v - o[k]; }), h = dot3(X, Y); X = unit3(X.map(function (v, k) { return v - h * Y[k]; }));
        var B = [X, Y, cross3(X, Y)].map(function (r) { return r.concat([-dot3(r, o)]); }), W = F.map(function (f) { return mul(B, f); }), low = 1e9;
        W.forEach(function (w) { [[l, 0, 0], [-l, 0, 0], [0, l, d], [0, -l, d]].forEach(function (v) { low = Math.min(low, use(w, v)[1]); }); });
        W.forEach(function (w) { w[1][3] += drop - low; });
        return W;
      }
      var START = 0.3;
      function buildFlipper(p, draft) {
        var M = new Model(), d = p.size, l = p.ratio * d, L = Math.hypot(d, l), Rb = p.hinge, e = 0.55, g = 0.45, arm = 4, by = l - 0.6 - arm - g, loose = p.pin / 2 + 0.15, snug = p.pin / 2 + 0.04, clear = Rb + 0.55, set = PALETTES[Math.round(p.set)], W0 = ringPose(START, d, l, Rb), j, f;
        // One piece, standing on its barrel: x along the barrel, y up to the fork, whose hinge runs along z
        var tear = or2(disc2(Rb), poly2([[-0.7071 * Rb, -0.7071 * Rb], [0, -1.4142 * Rb], [0.7071 * Rb, -0.7071 * Rb]]));
        function drill(r) { return or2(disc2(r), poly2([[-0.7071 * r, 0.7071 * r], [0.7071 * r, 0.7071 * r], [0, 1.4142 * r]])); } // a hole with a pointed roof
        var holeA = drill(loose), holeB = drill(snug), body = keep(['flip', d, l, Rb, p.pin, draft].join(), function () {
          return sculpt(function (x, y, z) {
            var ax = Math.abs(x), az = Math.abs(z), b = smax((d * az - l * y) / L, (d * ax + l * y - l * d) / L, 1.6) + e, r0 = Math.hypot(z, y), r1 = Math.hypot(x, y - d);
            b = Math.max(b, -Math.max(by - ax, (y - clear - ax + by) * 0.707), -Math.max(az - by - g, r1 - clear)); // room for the neighbours' forks and barrel
            var barrel = Math.max(r0 - Rb, ax - by, -Rb * 0.78 - y), fork = Math.max(tear(x, y - d), az - l + 0.6, by + g - az);
            return Math.max(Math.min(b, barrel, fork), -holeA(z, y), -holeB(x, y - d));
          }, [-l - 1, -Rb * 0.78 - 1, -l - 1], [l + 1, d + Rb + 1, l + 1], draft ? 0.6 : 0.4, { prop: 0 });
        });
        // Picture sides: a frame [origin, across, up, out] for each of the four faces, in the coordinates of the standing piece
        var V = [[0, d / L, l / L], [-l / L, -d / L, 0], [0, d / L, -l / L], [l / L, -d / L, 0]], N = [[0, -l / L, d / L], [-d / L, l / L, 0], [0, -l / L, -d / L], [d / L, l / L, 0]], O = [[0, 0, 0], [0, d, 0], [0, 0, 0], [0, d, 0]];
        V[1] = [l / L, -d / L, 0]; N[1] = [d / L, l / L, 0]; V[3] = [-l / L, -d / L, 0]; N[3] = [-d / L, l / L, 0]; // A+, B+, A-, B-; local y is -z here
        V[0] = [0, d / L, -l / L]; N[0] = [0, -l / L, -d / L]; V[2] = [0, d / L, l / L]; N[2] = [0, -l / L, d / L];
        function lay(t, f) { var U = cross3(V[f], N[f]); return bend(t, function (a, b, c) { return [0, 1, 2].map(function (k) { return O[f][k] + U[k] * a + N[f][k] * b - V[f][k] * c; }); }); }
        var tri = poly2([[-l, 0], [l, 0], [0, L]]), rin = l * L / (l + Math.hypot(l, L)), vm = rin + 1.6, Re = (rin - 3.4) * p.pic / 100;
        function tile(f) { return function (u, v) { return Math.max(smax(tri(u, v) + 2.6, f % 2 ? clear + 1 - v : -99, 2), f % 2 ? -99 : Math.max(Rb - 0.8 - v, (clear + 0.8 + Math.abs(u) - by - v) * 0.707)); }; } // on two faces the tile starts inside the barrel, so that it hangs over nothing
        for (j = 0; j < 6; j++) {
          var bone = 't' + j, P = undo([[1, 0, 0, 0], [0, 0, 1, 0], [0, -1, 0, 0]]), T = mul(W0[j], P), pos = [(j % 3 - 1) * (2 * l + 5), Rb * 0.78, ((j > 2 ? 1 : 0) - 0.5) * (2 * l + 5)];
          var put1 = function (t) { return bend(t, function (a, b, c) { return use(T, [a, b, c]); }); };
          M.add('piece' + j, bone, tint(p.cBody, set[2]), put1(body));
          for (f = 0; f < 4; f++) {
            var side = j % 2 ? (f + 3) % 4 : f, pic = PICS[Math.round(p.pics)][1][side], col = tint(p['c' + 'ABCD'[side]], set[1][side]); // the face of this piece that belongs to picture side `side`
            M.add('tile' + 'ABCD'[side] + j, bone, col, put1(lay(keep(['tile', f % 2, d, l, Rb, draft].join(), function () { return chunk(cutout(tile(f), [-l, 0], [l, L], draft ? 0.4 : 0.25, { tol: 0.03 }), -e - 0.7, -e + 0.5, 0.25); }), f)));
            if (!pic) continue;
            (function () { var q = pic(Re); if (typeof q === 'string') return [[C.snow, null, 0, q]]; return q; })().forEach(function (m, i) {
              if (!m[1] && !m[3]) return;
              var y1 = -e + 0.8 + (m[2] ? 0.35 : 0);
              M.add('mark' + 'ABCD'[side] + (i ? 'b' : '') + j, bone, m[0] === C.snow ? tint(p.cMark, C.snow) : hex(m[0]), put1(lay(shift(m[3] ? chunk(letters(m[3], Re * 1.5), -e + 0.1, y1, 0.28) : plate(['pic', p.pics, side, i, Re].join(), m[1], Re * 1.1, -e + 0.1 - i * 0.03, y1, { cell: 0.22, top: 0.25, min: 0.25 }), [0, 0, -vm]), f)));
            });
          }
          var Q = undo(T), R = Q, D = 360 / TAU; // back from the ring to the bed
          M.L.print = M.L.print || {}; M.L.print[bone] = [[Q[0][3] + pos[0], Q[1][3] + pos[1], Q[2][3] + pos[2]], Math.atan2(R[2][1], R[2][2]) * D, Math.asin(clamp(-R[2][0], -1, 1)) * D, Math.atan2(R[1][0], R[0][0]) * D];
        }
        M.L.go = function (t) { return ringPose(t, d, l, Rb).map(function (w, j) { return mul(w, undo(W0[j])); }); };
        return M;
      }
//#page
      var turn = { t: START, to: START };
      function flipOver() { turn.to += TAU / 4; Stage.knock([420, 560, 700]); return true; }
      function flipping(B, t, dt, rig, M) {
        var left = turn.to - turn.t;
        if (left > 0) turn.t = Math.min(turn.to, turn.t + dt * Math.min(1.5, 0.15 + left * 3));
        if (turn.t === START) return false;
        var G = rig.L.go(turn.t), o = rig.off;
        for (var j = 0; j < 6; j++) { var m = B['t' + j], q = G[j]; if (!m) continue; m.multiply(M.b.makeTranslation(o[0], o[1], o[2])); m.multiply(M.a.set(q[0][0], q[0][1], q[0][2], q[0][3], q[1][0], q[1][1], q[1][2], q[1][3], q[2][0], q[2][1], q[2][2], q[2][3], 0, 0, 0, 1)); m.multiply(M.b.makeTranslation(-o[0], -o[1], -o[2])); }
        return left > 0;
      }
      window.MM_PIECES = function (p) { return buildFlipper(p, true).entries; };
      window.MM_POSES = function (p) { // once round: half a turn covers every pair of neighbours
        var L = buildFlipper(p, true).L, l = [];
        for (var i = 0; i < 8; i++) l.push({ name: 'turn ' + i, between: ['t0', 't1', 't2', 't3'], move: (function (G) { var m = {}; G.forEach(function (q, j) { m['t' + j] = [0, 1, 2, 3].reduce(function (a, c) { return a.concat([q[0][c], q[1][c], q[2][c]]); }, []); }); return m; })(L.go(START + i / 8 * TAU / 2)) });
        return l;
      };
      function look(label, v) { return { label: label, values: Object.assign({ size: 42, ratio: 0.46, pics: 0, set: 0, pic: 100, cBody: -1, cMark: -1, cA: -1, cB: -1, cC: -1, cD: -1 }, v) }; }
      window.MM_GENERATOR = tabletopPage({
        build: buildFlipper, code: 'MM-050', category: 'DESK // FIDGETS', title: 'Flip-Flop Flipper', fileName: 'Flip_Flop_Flipper', tilt: 58, minFrame: 90, view: [10, 62], openGroups: ['Flipper'], hint: 'Tap the ring to turn it inside out', idle: ['swell'],
        partNames: (function () { var o = {}, s = 'ABCD', i, j; for (j = 0; j < 6; j++) { o['piece' + j] = 'Piece ' + (j + 1); for (i = 0; i < 4; i++) { o['tile' + s[i] + j] = 'Side ' + (i + 1) + ', tile ' + (j + 1); o['mark' + s[i] + j] = 'Side ' + (i + 1) + ', picture ' + (j + 1); o['mark' + s[i] + 'b' + j] = 'Side ' + (i + 1) + ', detail ' + (j + 1); } } return o; })(),
        parameters: [
          choice('Flipper', 'pics', 'Pictures', PIC_NAMES), choice('Flipper', 'set', 'Colour set', PALETTE_NAMES), slider('Flipper', 'size', 'Piece length (hinge to hinge)', ' mm', 34, 56, 1, 42), slider('Flipper', 'ratio', 'Slimness (hinge length / length)', '', 0.42, 0.49, 0.01, 0.46, { format: function (v) { return Math.round(v * 100) + '%'; } }), slider('Flipper', 'pic', 'Picture size', '%', 60, 110, 5, 100),
          slider('Hinges', 'hinge', 'Hinge size (radius)', ' mm', 2.8, 4, 0.1, 3.2), slider('Hinges', 'pin', 'Pin (1.75 = a piece of filament)', ' mm', 1.5, 3, 0.05, 1.75)
        ],
        plate: true, extra: { printCheckOptions: { bridgeGap: 0 } },
        looks: [
          look('Moody ring', {}), look('Animal friends', { pics: 1, set: 5 }), look('Four seasons', { pics: 2, set: 1, cA: C.pink, cB: C.orange, cC: C.caramel, cD: C.sky }), look('Space trip', { pics: 3, set: 6, cMark: C.lemon }), look('Weather wheel', { pics: 4, set: 0, cA: C.orange, cB: C.sky, cC: C.grape, cD: C.blue }), look('Card shark', { pics: 5, set: 1, cA: C.cherry, cB: C.ink, cC: C.cherry, cD: C.ink, cBody: C.snow }),
          look('Pet parade', { pics: 6, set: 3 }), look('Counting ring', { pics: 7, set: 1 }), look('Love loop', { pics: 8, set: 3, cA: C.cherry, cB: C.pink, cC: C.berry, cD: C.lilac, cBody: C.snow }), look('Colour magic', { pics: 9, set: 1, cBody: C.ink }), look('Deep sea', { pics: 6, set: 2 }), look('Clockmaker', { pics: 9, set: 7 })
        ],
        cats: [{ key: 'pics', label: 'Pictures', items: PIC_NAMES, view: [10, 66] }, { key: 'set', label: 'Colour sets', items: PALETTE_NAMES, view: [10, 66], with: { pics: 9 } }],
        paints: [['Pieces', 'cBody'], ['Side 1', 'cA'], ['Side 2', 'cB'], ['Side 3', 'cC'], ['Side 4', 'cD'], ['Pictures', 'cMark']],
        own: function (p, k) { var s = PALETTES[p.set]; return k === 'cBody' ? s[2] : k === 'cMark' ? C.snow : s[1]['ABCD'.indexOf(k[1])]; },
        react: { pics: ['swell', null, ['star', 'heart']], set: ['hop', /^t/, ['spark'], 0.05], size: ['swell'] },
        tap: flipOver, tick: flipping, surprise: function () { return { cA: -1, cB: -1, cC: -1, cD: -1, cMark: -1 }; }
      });
