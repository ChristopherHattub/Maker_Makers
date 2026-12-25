      // =======================================================================
      // Taco Builder (source: tools/food-v2/taco-builder.js): tacos that stand on their fold, burritos and a taco holder.
      // =======================================================================
      var WRAPS = ['Crunchy taco', 'Soft taco', 'Puffy taco', 'Burrito', 'Quesadilla'], SHELLS = ['Corn', 'Flour', 'Blue corn', 'Spinach', 'Chilli red', 'Pink'], RECIPES = ['Classic beef', 'Chicken', 'Fish', 'Veggie', 'Shrimp', 'Breakfast', 'Fruity dessert', 'Everything'], STANDS = ['None', 'Taco holder', 'Paper boat'], COUNTS = ['One', 'Two', 'Three'];
      var SHELL_COLORS = [C.custard, C.dough, C.blue, C.lime, C.red, C.pink];
      // filling, greens, bits on top: [colour, kind of shape]
      var STUFF = [{ meat: '#8a4b2d', green: '#8ccf52', bits: ['tomato', 'cheese', 'cream'] }, { meat: '#e8bd80', green: '#8ccf52', bits: ['cheese', 'tomato', 'lime'] }, { meat: '#f0b85c', green: '#a97fd0', bits: ['lime', 'cream', 'tomato'] }, { meat: '#5b3f38', green: '#5fb552', bits: ['corn', 'tomato', 'avocado'] }, { meat: '#ffa77c', green: '#8ccf52', bits: ['shrimp', 'lime', 'cream'] }, { meat: '#ffe27a', green: '#5fb552', bits: ['egg', 'cheese', 'tomato'] }, { meat: '#fff1d6', green: '#ffb3cc', bits: ['berry', 'cream', 'choc'] }, { meat: '#8a4b2d', green: '#8ccf52', bits: ['tomato', 'cheese', 'cream', 'corn', 'avocado'] }];
      var BIT_COLORS = { tomato: '#f0503f', cheese: '#ffc53d', cream: '#ffffff', lime: '#7cc25a', corn: '#ffd23f', avocado: '#a9cf5a', shrimp: '#ff8f6b', egg: '#ffffff', berry: '#ec4453', choc: '#6b3d28' };
      function buildTaco(p, draft) {
        var M = new Model(), kind = Math.round(p.kind), R = p.size / 2, s = R / 42, cook = new Cook(M, draft, p.size), n = kind === 4 ? 1 : Math.round(p.count) + 1, stand = kind < 3 ? Math.round(p.stand) : 0, st = STUFF[Math.round(p.recipe)], face = Math.round(p.face), bones = [];
        var shellC = tint(p.cShell, SHELL_COLORS[Math.round(p.shell)]), rf = (kind === 2 ? 9 : 7.6) * s * p.fold, th = (kind === 0 ? 2.1 : kind === 1 ? 2.6 : 4.2) * s, lean = kind === 0 ? 0.13 : 0.16, H = R * 1.02 * p.tall, wide = rf + th + lean * H, gap = wide * 2 + p.gap, row = kind === 3 ? R * 0.92 + p.gap : gap;
        var area = kind === 4 ? R * 1.02 : kind === 3 ? Math.max((n - 1) * row / 2 + R * 0.5, R * 0.5) : Math.hypot(R * 0.92, (n - 1) * row / 2 + wide * 0.7), lift0 = cook.plate(p.plate, area, p.cPlate), base = stand === 1 ? 2.6 * s : stand === 2 ? 2 * s : 0, lift = lift0 + base;
        // ---- shapes: x along the fold, y up, z across ----
        var fold = function (y, z) { z = Math.abs(z); return y < rf + th ? Math.hypot(z, y - rf - th) - rf - th / 2 : (z - rf - th / 2 - lean * (y - rf - th)) * 0.99; }; // 0 in the middle of the shell
        var rimY = 6 * s, disc = function (x, y, k) { return (Math.pow(Math.pow(Math.abs(x) / (R * k), 2.3) + Math.pow(Math.max(y, 0) / (H * k), 2.1), 1 / 2.2) - 1) * Math.min(R, H) * 0.9; };
        function taco(j) {
          var b = 'taco' + j, key = [kind, R, H, rf, th].join(), W = wide + 4 * s, bumpy2 = kind === 0 ? function (x, y) { return 0.32 * s * Math.sin(x / (2.6 * s)) * Math.sin(y / (2.9 * s)); } : kind === 1 ? function () { return 0; } : function (x, y) { return 1.1 * s * Math.sin(x / (5.5 * s) + 1) * Math.sin(y / (6 * s) + j); };
          cook.at = [0, lift, (j - (n - 1) / 2) * -row]; bones.push([b]);
          var shell = function (x, y, z) { var f = Math.abs(fold(y, z)) - th / 2 - bumpy2(x, y), e = disc(x, y, 1) + (kind === 2 ? 0 : 0.8 * s * Math.sin(x / (7 * s))) * 0.6; return smax(f, e, th * 0.7); };
          cook.add('shell' + j, b, shellC, [key, kind > 1 ? j : ''].join(), shell, [-R * 1.08, 0, -W], [R * 1.08, H * 1.06, W]);
          if (kind === 0 || kind === 1) { // toasted freckles
            var G = rng(j + 4), fr = [], outer = function (x, y, z) { return fold(y, z) - th / 2; }; for (var q = 0; q < 26; q++) { var fx = (G() * 2 - 1) * R * 0.8, fy = H * (0.12 + G() * 0.72), sd = G() < 0.5 ? -1 : 1, rr = (0.9 + G() * 1.2) * s; if (disc(fx, fy, 1) > -4 * s || (face && sd > 0 && Math.abs(fx) < R * 0.52 && Math.abs(fy - H * 0.42) < R * 0.24)) continue; fr.push(ell([fx, fy, sd * (rf + th + lean * Math.max(fy - rf - th, 0) - (fy < rf + th ? rf + th - Math.sqrt(Math.max((rf + th) * (rf + th) - Math.pow(rf + th - fy, 2), 0)) : 0))], [rr, rr * 0.85, 0.7])); }
            cook.add('freckles' + j, b, tint(p.cShell, SHELL_COLORS[Math.round(p.shell)]) === hex(C.dough) ? '#dba866' : [ '#e8ae3a', '#dba866', '#3f55a8', '#7fae3c', '#b93644', '#ff6f9d'][Math.round(p.shell)], [key, j, face > 0].join(), herd(fr), [-R, 0, -W], [R, H, W], { prop: 0, cell: 0.4 });
          }
          // filling: a solid core that everything on top stands on
          var top = H * (0.62 + 0.2 * p.fill), inside = function (x, y, z) { return Math.max(fold(y, z) + th * 0.2, disc(x, y, 0.93)); }, rough = function (x, z) { return 0.9 * s * Math.sin(x / (2.3 * s) + j) * Math.sin(z / (1.9 * s) + 2) + 0.7 * s * Math.sin(x / (4.1 * s) + 2 * j); }, low = function (x) { return top * Math.pow(Math.max(1 - Math.pow(Math.abs(x) / (R * 0.97), 2.4), 0), 0.42); }, hatted = p.hat > 0, crown = function (x) { return low(x) + (hatted ? Math.max(H * 0.97 - top, 0) * Math.exp(-Math.pow(x / (R * 0.4), 4)) : 0); };
          key = [key, hatted].join();
          cook.add('meat' + j, b, st.meat, [key, p.fill, j].join(), function (x, y, z) { return Math.max(inside(x, y, z), (y - crown(x) - rough(x, z)) * 0.7); }, [-R, th * 0.5, -W], [R, H * 1.1, W]);
          var zt = rf + lean * top, gw = zt * 0.7;
          if (p.greens > 0) { // two ruffles along the shell
            cook.add('greens' + j, b, tint(p.cGreens, C.lime) === hex(C.lime) ? st.green : tint(p.cGreens, C.lime), [key, p.fill, p.greens, j].join(), function (x, y, z) {
              var a = Math.abs(z), w = 1.8 * s * Math.sin(x / (2.5 * s) + (z > 0 ? 0 : 1.7) + j) + 0.8 * s * Math.sin(x / (1.3 * s)), c = low(x * 0.98) + 5.2 * s * p.greens, mid = zt * 0.88 + (y - top) * 0.12 + w * clamp((y - low(x) + 3 * s) / (6 * s), 0, 1);
              return Math.max(Math.abs(a - mid) - 1.35 * s, y - c - 0.9 * s * Math.sin(x / (3.1 * s)), Math.abs(x) - R * 0.9, low(x) - 5 * s - y, (fold(y, z) + th * 0.25) * 1.5) * 0.66; }, [-R, th, -W - 2 * s], [R, H * 1.25, W + 2 * s], { cell: 0.45, prop: 0.9 });
          }
          // bits lie on the filling
          var pile = function (x, y, z) { return Math.max(Math.abs(z) - zt * 0.85, (y - crown(x) - rough(x, z)) * 0.7); }, F = rng(j * 3 + Math.round(p.seed)), lots = {}, N = Math.round(p.bits), taken = [];
          for (var i = 0; i < N; i++) { var t = st.bits[i % st.bits.length], x = lerp(-0.74, 0.74, (i + 0.5 + (F() - 0.5) * 0.5) / N) * R, z = (F() * 2 - 1) * gw * 0.62; (lots[t] = lots[t] || []).push([x, topOf(pile, x, z), z, F()]); }
          Object.keys(lots).forEach(function (t) {
            var l = [], yolk = []; lots[t].forEach(function (q) {
              var c = [q[0], q[1] + 1.4 * s, q[2]], a = q[3] * 180, u = 3.5 * s;
              if (t === 'tomato' || t === 'avocado') l.push(put(block(u * 0.8, u * 1.5, u * 0.8, 0.9 * s), [c[0], c[1] - 2.2 * s, c[2]], 12, 1, 14, a));
              else if (t === 'cheese') { for (var k = 0; k < 3; k++) l.push(put(cap([-5 * s, 0, 0], [5 * s, 0.8 * s, 0], 1.15 * s), [c[0] + (k - 1) * 1.8 * s, c[1] - 0.5 * s, c[2] + (k - 1) * 1.6 * s], (q[3] - 0.5) * 24, 1, 0, a * 0.5 + k * 38)); }
              else if (t === 'cream') l.push(any([ell(c, [4.6 * s, 2.7 * s, 4 * s]), ell([c[0], c[1] + 2.4 * s, c[2]], [2.4 * s, 2 * s, 2.2 * s])], s));
              else if (t === 'lime') l.push(put(slab(function (U, V) { return Math.max(Math.hypot(U, V) - 5.4 * s, -V); }, 1.3 * s, 0.5), [c[0], c[1] - 1.5 * s, c[2]], 0, 1, 0, a * 0.4 - 30));
              else if (t === 'corn') l.push(ell(c, [2 * s, 1.8 * s, 1.6 * s]), ell([c[0] + 3 * s, c[1] - 0.6 * s, c[2] + 1.4 * s], [1.7 * s, 1.7 * s, 1.9 * s]));
              else if (t === 'shrimp') l.push(put(path([[-3.6 * s, 0, 0, 1.3 * s], [-2.6 * s, 2.6 * s, 0, 2 * s], [0, 4 * s, 0, 2.2 * s], [2.7 * s, 2.6 * s, 0, 2 * s], [3.4 * s, 0, 0, 1.6 * s]]), [c[0], c[1] - 0.6 * s, c[2]], 0, 1, 0, a * 0.3));
              else if (t === 'egg') { l.push(ell(c, [5.6 * s, 1.9 * s, 5 * s])); yolk.push(ell([c[0], c[1] + 1 * s, c[2]], [2.6 * s, 2.3 * s, 2.6 * s])); }
              else if (t === 'berry') l.push(ell([c[0], c[1] + 0.6 * s, c[2]], [3.3 * s, 4 * s, 3.3 * s]));
              else l.push(put(block(1.3 * s, 6.5 * s, 1.3 * s, 0.4 * s), [c[0], c[1] - 2 * s, c[2]], 14, 1, 10, a));
            });
            var box = [[-R, top * 0.3, -W - 2], [R, H * 1.2 + 10 * s, W + 2]];
            cook.add('bit_' + t + j, b, BIT_COLORS[t], [key, p.fill, N, j, p.seed, p.recipe].join(), herd(l, 0), box[0], box[1], { cell: 0.45, prop: t === 'cheese' ? 0.45 : 0.9 });
            if (yolk.length) cook.add('bit_yolk' + j, b, '#ffb52e', [key, p.fill, N, j, p.seed].join(), herd(yolk, 0), box[0], box[1], { cell: 0.42, prop: 0.9 });
          });
          var fy = H * 0.42, skin = function (x, y, z) { return fold(y, z) - th / 2 - (kind === 2 ? bumpy2(x, y) : 0); };
          cook.face(b, skin, { at: [0, fy, rf + th + lean * (fy - rf - th)], tilt: -8 }, R * 0.2 * p.faceSize, j && face ? [0, 2, 3][j] === face ? 1 : [0, 2, 3][j] : face, key, { light: Math.round(p.shell) === 2 && p.cShell < 0 });
          if (p.hat > 0) { var hk = Math.round(p.hat); cook.hat(b, function (x, y, z) { return Math.max(Math.hypot(x * 0.8, z) - zt * 1.4, y - crown(x) - 0.5 * s); }, [0, 0], R * 0.26 * p.hatSize, hk, [key, p.fill].join(), { spread: R * 0.32, ear: shellC }); }
          if (!stand) cook.limbs(b, function (x, y, z) { return Math.max(fold(y, z) - th / 2, disc(x, y, 1)); }, H * 0.3, 3.5 * s, p.limbs, st.meat === '#fff1d6' ? hex(C.toast) : st.meat, key, { stance: R * 0.34 });
        }
        function burrito(j) {
          var b = 'taco' + j, r = R * 0.42, h = R * 1.75 * p.tall, key = ['bur', r, h].join(), open = h - 3 * s, body = turned(function (y) { return r * (1 - 0.06 * Math.pow(1 - y / h, 3)); }, h, 2.4 * s);
          cook.at = [(j - (n - 1) / 2) * row, lift, 0]; bones.push([b]);
          var lap = function (x, y, z) { var a = Math.atan2(x, z); return 1.3 * s * smooth(0, 0.1, a - 0.55 + 0.25 * y / h) * (1 - smooth(2.2, 3, a)); };
          cook.add('shell' + j, b, shellC, key, function (x, y, z) { var d = body(x, y, z); return d > 3 ? d : Math.max(d - lap(x, y, z), Math.min(r - 3.2 * s - Math.hypot(x, z), y - h + 7 * s)) * 0.92; }, [-r - 3 * s, 0, -r - 3 * s], [r + 3 * s, h + 1, r + 3 * s]);
          cook.add('meat' + j, b, st.meat, [key, j].join(), function (x, y, z) { return Math.max(Math.hypot(x, z) - r + 2.6 * s, y - h - 0.5 * s - 0.9 * s * Math.sin(x / (2 * s) + j) * Math.sin(z / (1.8 * s))) * 0.8; }, [-r, h - 9 * s, -r], [r, h + 3 * s, r], { prop: 0 });
          if (p.greens > 0) cook.add('greens' + j, b, st.green, [key, j, p.greens].join(), function (x, y, z) { var q = Math.hypot(x, z), a = Math.atan2(z, x); return Math.max(Math.abs(q - r * 0.68 - 1.6 * s * Math.sin(a * 7 + j)) - 1.4 * s, y - h - 4.4 * s * p.greens - 0.8 * s * Math.sin(a * 11)) * 0.66; }, [-r, h - 4 * s, -r], [r, h + 9 * s, r], { cell: 0.45 });
          var lots = {}, N = 7, F = rng(j + 2 + Math.round(p.seed)); for (var i = 0; i < N; i++) { var t = st.bits[i % st.bits.length], a = i * GOLDEN, q = r * 0.5 * Math.sqrt(i / N); (lots[t] = lots[t] || []).push([Math.cos(a) * q, h + 1.2 * s, Math.sin(a) * q]); }
          Object.keys(lots).forEach(function (t) { cook.add('bit_' + t + j, b, BIT_COLORS[t], [key, j, p.recipe].join(), any(lots[t].map(function (q, k) { return put(t === 'cheese' ? cap([-4 * s, 0, 0], [4 * s, 0, 0], 1.3 * s) : t === 'cream' || t === 'berry' || t === 'egg' ? ell([0, 0, 0], [3.6 * s, 3 * s, 3.4 * s]) : put(block(2.5 * s, 5.4 * s, 2.5 * s, 0.9 * s), [0, -2.4 * s, 0]), q, 8, 1, 10, k * 50); })), [-r, h - 3 * s, -r], [r, h + 9 * s, r], { cell: 0.42 }); });
          var foilH = h * 0.36, foil = function (x, y, z) { var a = Math.atan2(z, x); return body(x, y, z) - 2.7 * s - 0.5 * s * Math.sin(a * 9 + y / (2.6 * s)); };
          cook.add('foil' + j, b, tint(p.cStand, C.sky) === hex(C.sky) ? '#cfdbe6' : tint(p.cStand, C.sky), key, function (x, y, z) { var a = Math.atan2(z, x); return Math.max(foil(x, y, z), y - foilH - 2.6 * s * (saw(a / TAU * 9) - 0.5)) * 0.8; }, [-r - 5 * s, 0, -r - 5 * s], [r + 5 * s, foilH + 4 * s, r + 5 * s]);
          var fy = h * 0.62; cook.face(b, function (x, y, z) { return body(x, y, z) - lap(x, y, z); }, { at: [0, fy, r], tilt: 0 }, r * 0.4 * p.faceSize, j && face ? [0, 2, 3][j] === face ? 1 : [0, 2, 3][j] : face, key, { light: Math.round(p.shell) === 2 && p.cShell < 0 });
          cook.hat(b, function (x, y, z) { return Math.max(Math.hypot(x, z) - r * 0.8, y - h - 2.4 * s); }, [0, 0], r * 0.55 * p.hatSize, p.hat, key, { spread: r * 0.5, ear: shellC });
          cook.limbs(b, body, h * 0.44, 3.5 * s, p.limbs, shellC, key, { stance: r * 0.42 });
        }
        function quesadilla() { // two wedges lying on each other's plate, cheese running out
          var tri = function (k) { return function (u, v) { return Math.max(Math.hypot(u, v) - R * 1.5, sector2(62, 118)(u, v)) - k; }; }, key = ['ques', R].join(), b = 'taco0', h1 = 4.4 * s, zc = R * 0.86, F = rng(3);
          cook.at = [0, lift, zc]; bones.push([b]);
          var E = R * 1.6, one = function (g, y0, y1, e) { return flatly(g, y0, y1, e); }, lo = [-E, 0, -E], hi = [E, 16 * s * p.tall, 6 * s];
          var out2 = tri(-1.5 * s), tall = p.tall;
          cook.add('shell0', b, shellC, key, one(out2, -1, h1, 1.6 * s), lo, hi);
          cook.add('cheese0', b, hex(C.custard), key, function (x, y, z) { var g = out2(x, -z) + 0.4 * s - 1.5 * s * Math.sin(x / (4.2 * s)) * Math.sin(z / (4.8 * s) + 1); return Math.max(g * 0.85, y - h1 - 2.6 * s * tall); }, [-E, h1 * 0.4, -E], [E, h1 + 4 * s, 6 * s]);
          cook.add('meat0', b, st.meat, key, function (x, y, z) { return Math.max(out2(x, -z) + 0.8 * s - 0.9 * s * Math.sin(x / (2.1 * s) + z / (2.4 * s)), y - h1 - 4 * s * tall) * 0.85; }, [-E, h1, -E], [E, h1 + 6 * s, 6 * s]);
          var y1 = h1 + 3.6 * s * tall, y2 = y1 + 4.2 * s, lid = one(out2, y1, y2, 1.8 * s);
          cook.add('shellTop0', b, shellC, [key, tall].join(), lid, [-E, y1 - 3 * s, -E], [E, y2 + 1, 6 * s]);
          cook.flat('freckles0', b, ['#e8ae3a', '#dba866', '#3f55a8', '#7fae3c', '#b93644', '#ff6f9d'][Math.round(p.shell)], [key, face > 0].join(), or2([[-0.25, 1.25, 4], [0.28, 1.3, 3.4], [0.02, 1.38, 2.6], [0.1, 0.42, 3], [-0.06, 0.62, 2.2], [0.42, 1.1, 2.4], [-0.45, 1.12, 2.6]].map(function (q) { return at2(ell2([0, 0], [q[2] * s * 1.2, q[2] * s * 0.9]), q[0] * R, q[1] * R, 20); })), E, y2 - 1, y2 + 0.45, 0.2);
          cook.face(b, lid, { at: [0, y2, -R * 0.92], tilt: 90 }, R * 0.19 * p.faceSize, face, [key, tall].join(), { light: Math.round(p.shell) === 2 && p.cShell < 0 });
          var G = R * 0.9; cook.at = [G * 0.92, lift, zc * 0.86]; // a small pot of salsa
          cook.add('pot', 'pot', tint(p.cStand, C.sky), key, function (x, y, z) { var r = Math.hypot(x, z), o = 9.5 * s + 2.4 * s * clamp(y / (9 * s), 0, 1); return Math.max(r - o, y - 9 * s, Math.min(o - 2.2 * s - r, y - 2.4 * s)) - 0.3; }, [-14 * s, 0, -14 * s], [14 * s, 10 * s, 14 * s]);
          cook.add('salsa', 'pot', hex(C.red), key, function (x, y, z) { return Math.max(Math.hypot(x, z) - 10.4 * s, y - 7 * s - 0.6 * s * Math.sin(x / s) * Math.sin(z / s)) * 0.85; }, [-12 * s, 2 * s, -12 * s], [12 * s, 9 * s, 12 * s], { prop: 0 });
          bones.push(['pot']);
        }
        for (var i = 0; i < n; i++) (function (j) { if (kind === 4) quesadilla(); else if (kind === 3) burrito(j); else taco(j); })(i);
        // ---- something to stand in ----
        if (stand) {
          var c = tint(p.cStand, stand === 1 ? C.toast : C.red), D = (n - 1) * row / 2 + wide + 5 * s, L = R * 0.56; cook.at = [0, lift0, 0]; var kk = [stand, R, n, row, rf, th].join();
          if (stand === 1) {
            var grooves = function (y, z) { var d = BIG; for (var j = 0; j < n; j++) d = Math.min(d, fold(y - base, z - (j - (n - 1) / 2) * row) - th / 2 - 0.45); return d; };
            cook.add('stand', 'stand', c, kk, function (x, y, z) { return Math.max(block(L, base + H * 0.22, D, 2.4 * s)(x, y, z), base - 0.1 < y ? -grooves(y, z) : -9) * 0.95; }, [-L - 2, 0, -D - 2], [L + 2, base + H * 0.34, D + 2]);
          } else cook.add('stand', 'stand', c, kk, function (x, y, z) { var g = 1 + 0.1 * clamp(y / (H * 0.3), 0, 1), a = box2(R * 0.96 * g, (D + 1 * s) * g, 7 * s)(x, z); return Math.max(a, y - H * 0.24 - 1.4 * s * Math.abs(Math.sin(x / (6 * s)) * Math.sin(z / (6 * s) + 1)) * 0, Math.min(-a - 2.2 * s, y - base + 0.2)) - 0.2; }, [-R * 1.12, 0, -D * 1.2 - 3 * s], [R * 1.12, H * 0.3, D * 1.2 + 3 * s]);
          bones.push(['stand']);
        }
        layOut(M, bones, lift, area);
        if (stand) { bones.forEach(function (b, j) { if (b[0] === 'stand') M.L.print.stand = [[-R * 1.6 - 10 - (stand === 2 ? R * 0.5 : 0), -lift0, 0]]; }); }
        if (n > 1 && kind < 3) for (i = 0; i < n; i++) M.L.print['taco' + i] = [[0, -lift, (i - (n - 1) / 2) * -Math.max(0, 3)]];
        if (M.L.print.plate) M.L.print.plate = [[area * 2 + R * 0.6 + 18, 0, 0]];
        return M;
      }
//#page
      function taco(p) { return p.kind < 3; }
      var PARAMS = [
        choice('Taco', 'kind', 'Kind', WRAPS), choice('Taco', 'count', 'How many', COUNTS, 0, { showIf: function (p) { return Math.round(p.kind) !== 4; } }), slider('Taco', 'size', 'Size', ' mm', 50, 130, 1, 84), slider('Taco', 'tall', 'Height', '×', 0.85, 1.2, 0.05, 1), slider('Taco', 'fold', 'Fold width', '×', 0.8, 1.4, 0.05, 1, { showIf: taco }), slider('Taco', 'gap', 'Space between', ' mm', 1, 20, 1, 4, { showIf: function (p) { return p.count > 0; } }),
        choice('Taco', 'shell', 'Shell', SHELLS), choice('Taco', 'face', 'Face', FACES, 1), slider('Taco', 'faceSize', 'Face size', '×', 0.7, 1.25, 0.05, 1, { showIf: hasFace }), choice('Taco', 'hat', 'Hat', HATS, 0, { showIf: function (p) { return p.kind < 4; } }), slider('Taco', 'hatSize', 'Hat size', '×', 0.7, 1.4, 0.05, 1, { showIf: function (p) { return p.hat > 0; } }), choice('Taco', 'limbs', 'Arms and feet', LIMBS, 1, { showIf: function (p) { return p.kind < 4 && !(p.stand > 0 && p.kind < 3); } }),
        choice('Fillings', 'recipe', 'Recipe', RECIPES), slider('Fillings', 'fill', 'How full', '×', 0, 1, 0.05, 0.6, { showIf: taco }), slider('Fillings', 'greens', 'Lettuce', '×', 0, 1.5, 0.1, 1, { showIf: function (p) { return p.kind < 4; } }), slider('Fillings', 'bits', 'Bits on top', '', 0, 18, 1, 11, { showIf: taco }), slider('Fillings', 'seed', 'Shuffle', '', 1, 40, 1, 2, { slider: true }), choice('Taco', 'stand', 'Stands in', STANDS, 0, { showIf: taco }), choice('Taco', 'plate', 'Served on', PLATES)
      ], PAINTS = [['Shell', 'cShell'], ['Lettuce', 'cGreens'], ['Holder, foil or pot', 'cStand'], ['Plate', 'cPlate']];
      window.MM_GENERATOR = foodPage({
        build: buildTaco, tilt: 18, code: 'MM-147', category: 'FOOD // TACOS', title: 'Taco Builder', fileName: 'Taco', view: [20, 20], faceView: [6, 8], hatView: [14, 14], pieces: 3, table: 1.5, openGroups: ['Taco', 'Fillings'], hint: 'Tap the taco to make it dance', words: ['Taco time!', 'Olé!', 'Let\'s taco bout it!', 'Crunch!', 'Yum!'],
        partNames: { shell: 'Shell', shellTop: 'Top shell', freckles: 'Toasted spots', meat: 'Filling', greens: 'Lettuce', cheese: 'Cheese', foil: 'Foil', stand: 'Holder', pot: 'Salsa pot', salsa: 'Salsa', bit_tomato: 'Tomato', bit_cheese: 'Grated cheese', bit_cream: 'Sour cream', bit_lime: 'Lime', bit_corn: 'Corn', bit_avocado: 'Avocado', bit_shrimp: 'Shrimp', bit_egg: 'Egg', bit_yolk: 'Egg yolk', bit_berry: 'Strawberries', bit_choc: 'Chocolate' }, parameters: PARAMS, paints: PAINTS,
        looks: looksOf(PARAMS, PAINTS, [['Classic taco', {}], ['Burrito buddy', { kind: 3, face: 1, limbs: 2, shell: 1 }], ['Taco night', { count: 2, stand: 1, face: 2 }], ['Kitty taco', { hat: 9, face: 5, recipe: 4 }], ['Soft shrimp taco', { kind: 1, shell: 1, recipe: 4, face: 3 }], ['Blue corn', { shell: 2, recipe: 3, face: 4, limbs: 2 }], ['Dessert taco', { kind: 2, shell: 5, recipe: 6, face: 7 }], ['Quesadilla', { kind: 4, shell: 1, face: 8 }],
          ['Paper boat', { count: 1, stand: 2, face: 1, recipe: 1 }], ['Party taco', { hat: 5, limbs: 3, face: 2, recipe: 7 }], ['Good morning taco', { kind: 1, shell: 1, recipe: 5, face: 3, plate: 1 }], ['Hot stuff', { shell: 4, face: 11, recipe: 0 }], ['Burrito trio', { kind: 3, count: 2, shell: 3, face: 1, limbs: 1 }], ['Fish taco', { kind: 1, shell: 1, recipe: 2, face: 6, plate: 5 }], ['Just a taco', { face: 0, limbs: 0 }], ['Cool taco', { face: 12, limbs: 2, recipe: 3, shell: 3 }]]),
        cats: [{ key: 'kind', label: 'Tacos and friends', items: WRAPS }, { key: 'recipe', label: 'Recipes', items: RECIPES, with: { face: 0, limbs: 0 }, view: [22, 36] }, { key: 'shell', label: 'Shells', items: SHELLS }, { key: 'count', label: 'How many', items: COUNTS, view: [32, 26], show: function (p) { return Math.round(p.kind) !== 4; } }, { key: 'stand', label: 'Stands in', items: STANDS, show: taco, with: { count: 1, limbs: 0 }, view: [32, 28] }],
        own: function (p, k) { return { cShell: SHELL_COLORS[Math.round(p.shell)], cGreens: C.lime, cStand: Math.round(p.kind) > 2 ? C.sky : Math.round(p.stand) === 2 ? C.red : C.toast }[k]; },
        react: { kind: ['drop', null, ['star', 'heart'], 0.1], recipe: ['wobble', null, ['leaf', 'star']], shell: ['spin'], count: ['drop', null, ['star'], 0.12], stand: ['drop', null, ['star'], 0.08], fill: ['swell'], greens: ['wobble', null, ['leaf']], bits: ['hop', null, ['star']], fold: ['swell'], tall: ['swell'], gap: ['hop'] },
        surprise: function (v) { return { hat: Math.random() < 0.6 ? 0 : v.hat, plate: Math.random() < 0.6 ? 0 : v.plate, face: Math.max(1, v.face), count: Math.random() < 0.6 ? 0 : v.count, cShell: -1, cGreens: -1, cPlate: -1 }; }
      });
