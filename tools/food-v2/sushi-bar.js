      // =======================================================================
      // Sushi Bar (source: tools/food-v2/sushi-bar.js): six kinds of sushi that stand up by themselves, alone or as a set, with chopsticks and sides.
      // =======================================================================
      var SUSHI = ['Nigiri', 'Maki roll', 'Inside-out roll', 'Rice ball', 'Roe boat', 'Hand roll'], SETS = ['One piece', 'A pair', 'Set of four', 'Mixed platter'], FISH = ['Salmon', 'Tuna', 'Shrimp', 'Egg', 'Eel', 'Avocado'];
      var FILLINGS = ['Salmon', 'Cucumber', 'Avocado', 'Egg', 'Trio', 'Heart', 'Flower', 'Star'], COATS = ['Plain', 'Sesame', 'Orange roe', 'Green roe'], SIDES = ['None', 'Chopsticks', 'Soy sauce', 'Wasabi and ginger'];
      var FISH_COLORS = [['#ff8c5f', '#ffd9c4'], ['#e0475a', '#f48b98'], ['#ffa77c', '#fff1e6'], ['#ffd65a', '#f4b63c'], ['#8a4f30', '#5b3020'], ['#a9cf5a', '#dcea9a']];
      function ricy(f, amp, s) { // little grains all over
        var k = 1.75 / s;
        return amp ? function (x, y, z) { var d = f(x, y, z); return d > 2 || d < -2 ? d : d - amp * 0.42 * s * Math.sin(x * k + 2 * Math.sin(z * k * 0.7)) * Math.sin(y * k * 1.2 + 1.6 * Math.sin(x * k * 0.6)) * Math.sin(z * k + 1.8 * Math.sin(y * k * 0.7)); } : f;
      }
      function onePiece(cook, p, kind, n, S, face, flavour, fillK) {
        var s = S / 40, b = 'piece' + n, rice = tint(p.cRice, C.sugar), nori = tint(p.cNori, C.nori), M = cook.M, amp = p.grain, key = [kind, S, amp].join(), light = p.cNori < 0 || p.cNori === C.ink || p.cNori === C.cocoa, fs = S * 0.155 * p.faceSize, F, body, top, fc = FISH_COLORS[flavour], i, W, coat = Math.round(p.coat);
        function add(name, color, k, f, lo, hi, o) { cook.add(name + n, b, color, [key, k].join(), f, lo, hi, o); }
        function pattern(r) { // the filling seen from above: [colour, drawing] list
          if (fillK === 4) return [[FISH_COLORS[0][0], at2(box2(r * 0.42, r * 0.4, r * 0.16), -r * 0.42, r * 0.32)], ['#7cc25a', at2(box2(r * 0.42, r * 0.36, r * 0.16), r * 0.45, r * 0.26)], [FISH_COLORS[3][0], at2(box2(r * 0.5, r * 0.34, r * 0.16), 0, -r * 0.5)]];
          if (fillK === 5) return [['#ff5d7d', at2(wide2(heart2(r * 0.72), r * 0.08), 0, 0)]];
          if (fillK === 6) return [['#ff93b8', polar2(function (a) { return r * (0.68 + 0.2 * Math.cos(a * 5 - Math.PI / 2)); })], ['#ffe15a', disc2(r * 0.27)]];
          if (fillK === 7) return [['#ffcf3f', wide2(star2(5, r * 0.8, r * 0.42), r * 0.08)]];
          if (fillK === 1) return [['#4d9a48', disc2(r * 0.74)], ['#cdeaa6', disc2(r * 0.6)]];
          if (fillK === 2) return [['#6fa83f', at2(ell2([0, 0], [r * 0.82, r * 0.6]), 0, 0)], ['#dcea9a', ell2([0, 0], [r * 0.64, r * 0.42])]];
          return [[FISH_COLORS[fillK === 3 ? 3 : 0][0], box2(r * 0.66, r * 0.58, r * 0.22)], [FISH_COLORS[fillK === 3 ? 3 : 0][1], or2(rod2([-r * 0.4, -r * 0.2], [r * 0.4, r * 0.02], r * 0.05, r * 0.05), rod2([-r * 0.4, r * 0.16], [r * 0.4, r * 0.38], r * 0.05, r * 0.05))]];
        }
        function fillIn(r, y0, y1) { var P = pattern(r); P.forEach(function (q, j) { cook.flat('fill' + (P.length === 3 ? 'abc'[j] : j ? 'Two' : '') + n, b, q[0], [key, fillK, r].join(), q[1], r * 1.1, y0, y1 + (j && P.length === 2 ? 0.7 : 0), 0.5, { cell: 0.3 }); }); }
        if (kind === 0) {
          W = 0.62 * S; var h = 0.52 * S, d = 0.36 * S; body = block(W, h, d, h * 0.42);
          add('rice', rice, 'r', ricy(body, amp, s), [-W - 1, 0, -d - 1], [W + 1, h + 1, d + 1]);
          var bow = function (x) { return -0.5 * Math.pow(Math.abs(x) / W, 2) * S * 0.09; }, th = 0.13 * S, slabF = flap(block(W * 1.12, th * 2, d * 1.14, th * 0.75)); // the topping lies over the rice and hangs down at both ends
          function flap(a) { return function (x, y, z) { return a(x, y - h + th * 0.95 - bow(x), z); }; }
          var fish = flavour === 2 ? function (x, y, z) { return slabF(x, y, z * (1 + 0.35 * Math.max(0, x / W))) - 0.35 * s * Math.cos(x / (3.4 * s)); } : slabF;
          top = h + th;
          add('fish', p.cFish >= 0 ? hex(Math.round(p.cFish)) : fc[0], 'f' + flavour, fish, [-W * 1.25, h - th * 1.9, -d * 1.3], [W * 1.25, top + 3, d * 1.3]);
          var lines = flavour === 3 || flavour === 5 ? null : flavour === 4 ? function (u, v) { return Math.abs((((u * 0.4 + v) / (4.6 * s)) % 1 + 1) % 1 - 0.5) * 4.6 * s - 0.6 * s; } : function (u, v) { return Math.abs((((u + Math.abs(v) * 0.55 * (flavour === 2 ? 0 : 1) + (flavour === 2 ? 0 : v * 0.5)) / (7.4 * s)) % 1 + 1) % 1 - 0.5) * 7.4 * s * 0.8 - 0.85 * s; };
          if (lines) add('fishTwo', fc[1], 'l' + flavour, onTop(fish, function (u, v) { return Math.max(lines(u, v), Math.abs(u) - W * 1.04, Math.abs(v) - d * 1.1); }, 0.5, 0.8), [-W * 1.25, h - th * 0.5, -d * 1.3], [W * 1.25, top + 3, d * 1.3], { prop: 0, cell: 0.36 });
          if (flavour === 2) add('tail', '#ff7a4d', 't', any([cap([W * 0.95, h + th * 0.2, 0], [W * 1.26, h + W * 0.36, -d * 0.55], 1.5 * s, 2.5 * s), cap([W * 0.95, h + th * 0.2, 0], [W * 1.26, h + W * 0.36, d * 0.55], 1.5 * s, 2.5 * s)]), [W * 0.7, h - th, -d], [W * 1.55, h + W * 0.36 + 4 * s, d], { prop: 0.6 });
          if (p.belt >= 1 || flavour === 3 || flavour === 4) add('nori', nori, ['b', flavour].join(), function (x, y, z) { var a = Math.min(body(x, y, z), slabF(x, y, z)); return Math.max(Math.abs(x + W * 0.62) - 0.11 * S, a - 1.1); }, [-W * 0.62 - 0.14 * S, 0, -d * 1.4], [-W * 0.62 + 0.14 * S, top + 3, d * 1.4], { cell: 0.42 });
          var fx = p.belt >= 1 || flavour === 3 || flavour === 4 ? W * 0.17 : 0;
          F = { at: [fx, h * 0.42, frontAt(body, fx, h * 0.42)], tilt: 0 };
          cook.face(b, body, F, fs * 0.92, face, key, { deep: 1.2 });
          cook.hat(b, fish, [0, 0], S * 0.27 * p.hatSize, p.hat, [key, flavour].join(), { spread: W * 0.55, ear: fc[0] });
          cook.limbs(b, body, h * 0.42, 2.7 * s, p.limbs, fc[0], key, { stance: W * 0.42 });
          return;
        }
        if (kind === 1 || kind === 2) {
          var R = 0.5 * S, hh = 0.72 * S, rN = kind === 1 ? R : R * 0.62;
          body = turned(function () { return R; }, hh, kind === 1 ? 1 : R * 0.2);
          if (kind === 1) {
            add('nori', nori, 'n', function (x, y, z) { return Math.max(body(x, y, z), Math.min(0.6 * R - Math.hypot(x, z), y - hh + 4.6 * s)); }, [-R - 1, 0, -R - 1], [R + 1, hh + 1, R + 1]);
            add('rice', rice, 'r', ricy(function (x, y, z) { var q = Math.hypot(x, z); return Math.max(q - R * 0.87, y - hh - 0.9 * s + Math.pow(q / R, 6) * 1.6 * s); }, amp, s), [-R, hh - 5 * s, -R], [R, hh + 2 * s, R], { prop: 0 });
            fillIn(R * 0.52, hh - 4 * s, hh + 2 * s);
          } else {
            add('rice', rice, 'r', ricy(body, amp, s), [-R - 2, 0, -R - 2], [R + 2, hh + 2, R + 2]);
            cook.flat('nori' + n, b, nori, key, function (u, v) { return Math.abs(Math.hypot(u, v) - rN * 0.93) - 0.9 * s; }, rN * 1.2, hh - 3 * s, hh + 0.9 * s, 0.3);
            fillIn(rN * 0.76, hh - 3 * s, hh + 1.5 * s);
            if (coat) { // sesame or roe all around the side, away from the face
              var spots = [], N = coat === 1 ? 74 : 150, rr = coat === 1 ? 0 : 1.35 * s;
              for (i = 0; i < N; i++) { var a = i * GOLDEN, y = hh * lerp(0.1, 0.9, (i + 0.5) / N), X = Math.sin(a) * R, Z = Math.cos(a) * R; if (face && Z > 0 && Math.abs(X) < fs * 2.2 && Math.abs(y - hh * 0.5) < fs * 1.2) continue; spots.push([X, y, Z, a]); }
              add('coat', coat === 1 ? hex(C.custard) : coat === 2 ? hex(C.orange) : hex(C.lime), [coat, face > 0, fs].join(), later(function () { return herd(spots.map(function (q) { return coat === 1 ? put(ell([0, 0, 0], [0.8 * s, 1.35 * s, 0.75 * s]), [q[0], q[1], q[2]], (q[3] * 53) % 50 - 25, 1, 0, q[3] / DEG) : ball([q[0], q[1], q[2]], rr); })); }), [-R - 3, 0, -R - 3], [R + 3, hh, R + 3], { cell: 0.4, prop: 0 });
            }
          }
          F = { at: [0, hh * 0.5, R], tilt: 0 };
          cook.face(b, body, F, fs, face, key, { light: kind === 1 && light });
          cook.hat(b, function (x, y, z) { return Math.max(Math.hypot(x, z) - R, y - hh - 1.5 * s); }, [0, 0], S * 0.27 * p.hatSize, p.hat, key, { spread: R * 0.6, ear: kind === 1 ? nori : rice });
          cook.limbs(b, body, hh * 0.38, 2.7 * s, p.limbs, kind === 1 ? hex(C.salmon) : hex(C.salmon), key, { stance: R * 0.42 });
          return;
        }
        if (kind === 3) {
          var tri = poly2([[-0.34 * S, 0.17 * S], [0.34 * S, 0.17 * S], [0, 0.78 * S]]), D = 0.27 * S; body = slab(function (u, v) { return tri(u, v) - 0.2 * S; }, D, D * 0.62);
          var sheet = grow(body, 0.75), w2 = 0.21 * S;
          add('rice', rice, 'r', ricy(body, amp, s), [-0.6 * S, 0, -D - 2], [0.6 * S, S * 1.04, D + 2]);
          add('nori', nori, 'n', function (x, y, z) { return Math.max(sheet(x, y, z), Math.abs(x) - w2, y - 0.3 * S); }, [-w2 - 1, 0, -D - 3], [w2 + 1, 0.32 * S, D + 3], { cell: 0.42 });
          F = { at: [0, S * 0.5, D], tilt: 0 };
          cook.face(b, body, F, fs * 0.92, face, key);
          cook.hat(b, body, [0, 0], S * 0.27 * p.hatSize, p.hat, key, { spread: S * 0.2, ear: rice });
          cook.limbs(b, body, S * 0.3, 2.9 * s, p.limbs, hex(C.salmon), key, { stance: S * 0.24 });
          return;
        }
        if (kind === 4) {
          var A = 0.6 * S, B = 0.42 * S, H4 = 0.58 * S, o = ell2([0, 0], [A, B]); body = flatly(o, -1, H4, 0.8);
          add('nori', nori, 'n', body, [-A - 1, 0, -B - 1], [A + 1, H4 + 1, B + 1]);
          var roe = [], rc = [hex(C.orange), hex(C.orange), hex(C.orange), hex(C.lime)][coat];
          for (i = 0; i < 44; i++) { var q2 = Math.sqrt((i + 0.5) / 44) * 0.86, a2 = i * GOLDEN; roe.push(ball([Math.cos(a2) * q2 * A, H4 + (1 - q2 * q2) * 0.1 * S, Math.sin(a2) * q2 * B], 0.082 * S)); }
          add('roe', p.cFish >= 0 ? hex(Math.round(p.cFish)) : rc, 'e' + coat, later(function () { return any([herd(roe, 0.2), ell([0, H4 - 0.03 * S, 0], [A * 0.86, 0.12 * S, B * 0.86])]); }), [-A - 2, H4 - 0.07 * S, -B - 2], [A + 2, H4 + 0.22 * S, B + 2], { cell: 0.42 });
          F = { at: [0, H4 * 0.5, B], tilt: 0 };
          cook.face(b, body, F, fs, face, key, { light: light });
          cook.hat(b, ell([0, H4 - 0.03 * S, 0], [A * 0.86, 0.2 * S, B * 0.86]), [0, 0], S * 0.27 * p.hatSize, p.hat, key, { spread: A * 0.6, ear: nori });
          cook.limbs(b, body, H4 * 0.42, 2.7 * s, p.limbs, hex(C.salmon), key, { stance: A * 0.4 });
          return;
        }
        // hand roll: a cone of nori on its flat tip
        var HR = 1.02 * S, R0 = 0.2 * S, R1 = 0.5 * S, prof = function (y) { return lerp(R0, R1, y / HR); }; body = turned(prof, HR, 0.8);
        add('nori', nori, 'n', function (x, y, z) { var a = Math.atan2(x, z), lip = 0.1 * S * Math.cos(a - 0.9); return Math.max(Math.hypot(x, z) - prof(y), y - HR - lip) * 0.92; }, [-R1 - 3, 0, -R1 - 3], [R1 + 3, HR + 0.12 * S, R1 + 3]);
        add('rice', rice, 'r', ricy(ell([0, HR, 0], [R1 * 0.9, 0.2 * S, R1 * 0.9]), amp, s), [-R1, HR - 0.1 * S, -R1], [R1, HR + 0.24 * S, R1]);
        var fm = FILLINGS[fillK], c1 = fillK === 3 ? FISH_COLORS[3][0] : fillK === 2 ? '#a9cf5a' : fillK === 1 ? '#7cc25a' : fillK === 6 ? '#ff93b8' : FISH_COLORS[0][0];
        add('fish', p.cFish >= 0 ? hex(Math.round(p.cFish)) : c1, 's' + fm, put(block(0.1 * S, 0.5 * S, 0.07 * S, 0.03 * S), [-0.14 * S, HR - 0.02 * S, -0.02 * S], 14), [-0.42 * S, HR - 0.05 * S, -0.2 * S], [0.1 * S, HR + 0.55 * S, 0.2 * S]);
        add('fill', '#7cc25a', 'c', put(function (x, y, z) { return Math.max(Math.hypot(x, z) - 0.075 * S, Math.abs(y - 0.24 * S) - 0.24 * S) - 0.4; }, [0.14 * S, HR, 0.03 * S], -12), [0, HR - 0.05 * S, -0.12 * S], [0.4 * S, HR + 0.55 * S, 0.2 * S]);
        add('fillTwo', '#ff5f52', 'k', put(block(0.075 * S, 0.42 * S, 0.06 * S, 0.02 * S), [0, HR, -0.17 * S], 0, 1, -9), [-0.12 * S, HR - 0.05 * S, -0.36 * S], [0.12 * S, HR + 0.5 * S, -0.02 * S]);
        F = { at: [0, HR * 0.62, frontAt(body, 0, HR * 0.62)], tilt: -14 };
        cook.face(b, body, F, fs * 0.9, face, key, { light: light });
        cook.limbs(b, body, HR * 0.42, 2.7 * s, p.limbs, hex(C.salmon), key, { stance: R0 * 0.8 });
      }
      function buildSushi(p, draft) {
        var M = new Model(), S = p.size, cook = new Cook(M, draft, S * 1.25), set = Math.round(p.set), k = Math.round(p.kind), n = [1, 2, 4, 4][set], s = S / 40, g = p.gap, bones = [], i, reach = S * [0.75, 0.55, 0.55, 0.62, 0.65, 0.6][k];
        var dx = set ? (set === 3 ? S * 1.36 : [1.46, 1.06, 1.08, 1.2, 1.3, 1.1][k] * S) + g : 0, dz = n > 2 ? (set === 3 ? S * 1.06 : [0.92, 1.06, 1.08, 0.72, 0.96, 1.1][k] * S) + g : 0, area = set ? Math.hypot(dx / 2 + reach, dz / 2 + S * 0.5) * (n > 2 ? 0.96 : 0.92) : reach * 1.06;
        var side = Math.round(p.side), lift = cook.plate(p.plate, area, p.cPlate);
        for (i = 0; i < n; i++) {
          cook.at = [n > 1 ? (i % 2 ? 0.5 : -0.5) * dx : 0, lift, n > 2 ? (i < 2 ? 0.5 : -0.5) * dz : 0];
          var kind = set === 3 ? [0, 1, 3, 4][i] : k, fl = set === 2 ? (Math.round(p.fish) + i) % 6 : Math.round(p.fish), fi = set === 2 ? (Math.round(p.filling) + i) % 8 : Math.round(p.filling), fc = p.face > 0 && i ? [0, 2, 3, 4][i] === Math.round(p.face) ? 1 : [0, 2, 3, 4][i] : Math.round(p.face);
          onePiece(cook, p, kind, i, S, fc, fl, fi); bones.push(['piece' + i]);
        }
        if (side) {
          var far = p.plate > 0 ? area * (p.plate >= 5 ? 1.24 : 1.18) + 16 : area + 10, z0 = 0; cook.at = [far, 0, 0];
          if (side === 1) {
            var L = Math.max(S * 2.1, 80) / 2;
            [-1, 1].forEach(function (d, j) {
              cook.at = [far + (d + 1) * 4.6, 0, 0];
              cook.add('stick' + (j || ''), 'side', tint(p.cSide, C.red), ['stick', L].join(), cap([0, 1.6, L], [0, 1.1, -L], 2.9, 1.7), [-4, 0, -L - 3], [4, 6, L + 4], { cell: 0.42 });
              cook.add('stickTip' + (j || ''), 'side', hex(C.custard), ['tip', L].join(), function (x, y, z) { return Math.max(cap([0, 1.6, L], [0, 1.1, -L], 3.15, 1.95)(x, y, z), Math.min(Math.abs(z - L * 0.62) - 2.4, Math.abs(z - L * 0.74) - 0.9)); }, [-4, 0, L * 0.5], [4, 6, L * 0.8], { cell: 0.42 });
            });
          } else if (side === 2) {
            var rd = S * 0.42; cook.at = [far + rd * 0.6, 0, 0];
            cook.add('dish', 'side', tint(p.cSide, C.sky), ['dish', S].join(), function (x, y, z) { var a = Math.atan2(z, x), r = Math.hypot(x, z), R = rd * (0.72 + 0.28 * clamp(y / (rd * 0.42), 0, 1)) * (1 + 0.03 * Math.cos(a * 8)); return Math.max((r - R) * 0.85, y - rd * 0.42, Math.min(R - 2.4 - r, y - 2.4)) - 0.2; }, [-rd - 3, 0, -rd - 3], [rd + 3, rd * 0.5, rd + 3]);
            cook.add('soy', 'side', '#5a2f22', ['soy', S].join(), function (x, y, z) { return Math.max(Math.hypot(x, z) - rd * 0.8, y - rd * 0.26); }, [-rd, 1.6, -rd], [rd, rd * 0.3, rd], { prop: 0 });
          } else {
            cook.at = [far + S * 0.1, 0, -S * 0.3];
            var was = any([ell([0, S * 0.06, 0], [S * 0.24, S * 0.17, S * 0.22]), ell([-S * 0.05, S * 0.18, 0], [S * 0.14, S * 0.13, S * 0.14]), ell([S * 0.04, S * 0.27, 0], [S * 0.065, S * 0.08, S * 0.065])], S * 0.06);
            cook.add('wasabi', 'side', hex(C.lime), ['was', S].join(), was, [-S * 0.3, 0, -S * 0.3], [S * 0.3, S * 0.4, S * 0.3]);
            cook.face('side', was, { at: [0, S * 0.09, frontAt(was, 0, S * 0.09)], tilt: 12 }, S * 0.075 * p.faceSize, p.face > 0 ? 1 : 0, ['w', S].join());
            cook.at = [far + S * 0.1, 0, S * 0.3];
            cook.add('ginger', 'side', hex(C.pink), ['gin', S].join(), function (x, y, z) { var r = Math.hypot(x, z), a = Math.atan2(z, x), R = S * 0.27, w = Math.abs((((r / (S * 0.1) - a / TAU) % 1) + 1) % 1 - 0.5) * S * 0.1; return Math.max(r - R - 0.02 * S * Math.cos(a * 6), y - S * (0.2 - 0.16 * r / R) - 1.2 + clamp(2.4 - w * 1.1, 0, 2.4)) * 0.7; }, [-S * 0.33, 0, -S * 0.33], [S * 0.33, S * 0.26, S * 0.33]);
          }
          bones.push(['side', [0, lift, 0]]);
        }
        layOut(M, bones, lift, area + (side ? 0 : 2));
        if (M.L.print.plate && side) { var w = area + 12; M.L.print.plate = [[0, 0, area + w + 14]]; }
        return M;
      }
//#page
      function kinds() { var l = arguments; return function (p) { return Math.round(p.set) === 3 || Array.prototype.indexOf.call(l, Math.round(p.kind)) >= 0; }; }
      var PARAMS = [
        choice('Sushi', 'kind', 'Sushi', SUSHI, 0, { showIf: function (p) { return Math.round(p.set) !== 3; } }), choice('Sushi', 'set', 'How many', SETS), slider('Sushi', 'size', 'Size', ' mm', 28, 70, 1, 42), slider('Sushi', 'gap', 'Space between', ' mm', 1, 14, 1, 5, { showIf: function (p) { return p.set > 0; } }),
        choice('Sushi', 'fish', 'Topping', FISH, 0, { showIf: kinds(0) }), choice('Sushi', 'filling', 'Filling', FILLINGS, 0, { showIf: kinds(1, 2, 5) }), choice('Sushi', 'coat', 'Roe and sesame', COATS, 1, { showIf: kinds(2, 4) }), choice('Sushi', 'belt', 'Seaweed belt', ['Off', 'On'], 0, { showIf: kinds(0) }), slider('Sushi', 'grain', 'Rice grain', '×', 0, 1.6, 0.1, 0.7),
        choice('Sushi', 'face', 'Face', FACES, 1), slider('Sushi', 'faceSize', 'Face size', '×', 0.7, 1.25, 0.05, 1, { showIf: hasFace }), choice('Sushi', 'hat', 'Hat', HATS), slider('Sushi', 'hatSize', 'Hat size', '×', 0.7, 1.4, 0.05, 1, { showIf: function (p) { return p.hat > 0; } }), choice('Sushi', 'limbs', 'Arms and feet', LIMBS, 1), choice('Sushi', 'side', 'On the side', SIDES), choice('Sushi', 'plate', 'Served on', PLATES)
      ], PAINTS = [['Rice', 'cRice'], ['Seaweed', 'cNori'], ['Topping', 'cFish'], ['Chopsticks and dish', 'cSide'], ['Plate', 'cPlate']];
      window.MM_GENERATOR = foodPage({
        build: buildSushi, tilt: 24, code: 'MM-144', category: 'FOOD // SUSHI', title: 'Sushi Bar', fileName: 'Sushi', view: [16, 22], hatView: [14, 14], faceView: [6, 8], pieces: 4, table: 1.55, openGroups: ['Sushi'], hint: 'Tap the sushi to make it hop', words: ['Soy cute!', 'Roll with it!', 'Oishii!', 'Yum!', 'Rice to meet you!'],
        partNames: { rice: 'Rice', nori: 'Seaweed', fish: 'Topping', fishTwo: 'Topping stripes', tail: 'Shrimp tail', fill: 'Filling', fillTwo: 'Filling 2', filla: 'Filling 1', fillb: 'Filling 2', fillc: 'Filling 3', coat: 'Sesame or roe', roe: 'Roe', stick: 'Chopsticks', stickTip: 'Chopstick rings', dish: 'Sauce dish', soy: 'Soy sauce', wasabi: 'Wasabi', ginger: 'Ginger' }, parameters: PARAMS, paints: PAINTS,
        looks: looksOf(PARAMS, PAINTS, [['Salmon nigiri', {}], ['Rice ball', { kind: 3, face: 1, limbs: 2 }], ['Maki roll', { kind: 1, filling: 4, face: 2 }], ['Sesame roll', { kind: 2, filling: 0, face: 5 }], ['Roe boat', { kind: 4, face: 6 }], ['Hand roll', { kind: 5, face: 4, limbs: 3 }], ['Sushi platter', { set: 3, plate: 5, limbs: 0 }], ['Shrimp nigiri', { fish: 2, face: 3 }],
          ['Eggy with a bow', { fish: 3, hat: 1, face: 1 }], ['Rice cat', { kind: 3, hat: 9, face: 5, limbs: 2 }], ['Love rolls', { kind: 1, set: 1, filling: 5, face: 7, plate: 3, limbs: 0 }], ['Flower rolls', { kind: 2, set: 2, filling: 6, coat: 0, face: 1, plate: 2, limbs: 0 }], ['Sushi chef', { hat: 3, face: 4, limbs: 2, side: 1 }], ['Sleepy eel', { fish: 4, face: 3, side: 2 }], ['Green roe', { kind: 4, coat: 3, hat: 2, face: 10 }], ['Nigiri for four', { set: 2, face: 1, side: 1, plate: 5, limbs: 0 }]]),
        cats: [{ key: 'kind', label: 'Sushi', items: SUSHI, show: function (p) { return Math.round(p.set) !== 3; } }, { key: 'set', label: 'How many', items: SETS }, { key: 'fish', label: 'Toppings', items: FISH, show: kinds(0) }, { key: 'filling', label: 'Fillings', items: FILLINGS, show: kinds(1, 2, 5), with: { kind: 1, limbs: 0 }, view: [10, 50] }, { key: 'coat', label: 'Roe and sesame', items: COATS, show: kinds(2, 4), with: { kind: 2 } }, { key: 'side', label: 'On the side', items: SIDES, view: [16, 34] }],
        own: function (p, k) { return { cRice: C.sugar, cNori: C.nori, cFish: Math.round(p.kind) === 4 ? (p.coat === 3 ? C.lime : C.orange) : [C.salmon, C.red, C.peach, C.custard, C.cocoa, C.lime][Math.round(p.fish)], cSide: Math.round(p.side) === 2 ? C.sky : C.red }[k]; },
        react: { kind: ['drop', null, ['star', 'heart']], set: ['drop', null, ['star'], 0.1], fish: ['wobble', null, ['heart']], filling: ['spin', null, ['star']], coat: ['spin', null, ['spark']], side: ['drop', /^side/, ['star']], gap: ['hop'], grain: ['wobble'] },
        surprise: function (v) { return { hat: Math.random() < 0.5 ? 0 : v.hat, set: Math.random() < 0.6 ? 0 : v.set, plate: Math.random() < 0.5 ? 0 : v.plate, side: Math.random() < 0.6 ? 0 : v.side, face: Math.max(1, v.face), cRice: -1, cNori: -1, cFish: -1, cPlate: -1 }; }
      });
