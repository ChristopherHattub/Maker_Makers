      // =======================================================================
      // Macarons & Cookies (source: tools/food-v2/cookie-jar.js): five kinds of cookie in ten shapes, lying flat with the face on top, alone or in a stack.
      // =======================================================================
      var KINDS = ['Macaron', 'Choc chip', 'Sandwich', 'Iced cookie', 'Jam biscuit'], SHAPES = ['Round', 'Heart', 'Star', 'Flower', 'Cat', 'Bear', 'Bunny', 'Cloud', 'Paw', 'Gingerbread'];
      var FLAVOURS = ['Strawberry', 'Pistachio', 'Lemon', 'Blueberry', 'Chocolate', 'Vanilla', 'Lilac', 'Orange'], PATTERNS = ['Plain', 'Stripes', 'Zigzag', 'Dots', 'Hearts', 'Lattice'], NIBBLES = ['Whole', 'One bite', 'Two bites'], STACKS = ['One flavor', 'Rainbow'], LOOPS = ['No loop', 'Hanging loop'];
      var FLAVOUR_OWN = [C.pink, C.lime, C.lemon, C.sky, C.cocoa, C.cream, C.lilac, C.orange], FILL_OWN = [C.cream, C.cream, C.cream, C.cream, C.toast, C.pink, C.cream, C.cream];
      // [outline, where the face goes (u, v), its size], all for radius R
      function cookieShape(k, R) {
        function D(r, u, v) { return at2(disc2(R * r), R * u, R * v); }
        if (k === 1) return [wide2(at2(heart2(R * 0.98), 0, -R * 0.02), R * 0.1), [0, 0.12], 0.26];
        if (k === 2) return [wide2(at2(star2(5, R * 0.9, R * 0.53), 0, -R * 0.04), R * 0.17), [0, -0.03], 0.24];
        if (k === 3) { var l = [D(0.6, 0, 0)]; for (var i = 0; i < 6; i++) l.push(D(0.36, 0.66 * Math.sin(i * TAU / 6), 0.66 * Math.cos(i * TAU / 6))); return [melt2(l, R * 0.05), [0, 0.02], 0.26]; }
        if (k === 4) return [melt2([at2(ell2([0, 0], [R * 0.98, R * 0.8]), 0, -R * 0.14), wide2(sym2(poly2([[R * 0.28, R * 0.4], [R * 0.8, R * 0.1], [R * 0.74, R * 0.8]])), R * 0.09)], R * 0.06), [0, -0.12], 0.29];
        if (k === 5) return [melt2([at2(ell2([0, 0], [R * 0.96, R * 0.82]), 0, -R * 0.12), sym2(D(0.3, 0.66, 0.6))], R * 0.06), [0, -0.12], 0.29];
        if (k === 6) return [melt2([at2(ell2([0, 0], [R * 0.86, R * 0.68]), 0, -R * 0.36), sym2(at2(ell2([0, 0], [R * 0.21, R * 0.52]), R * 0.36, R * 0.56, -9))], R * 0.06), [0, -0.34], 0.27];
        if (k === 7) return [melt2([D(0.46, -0.56, -0.18), D(0.6, 0, 0.08), D(0.44, 0.6, -0.16), at2(box2(R * 0.72, R * 0.3, R * 0.26), 0, -R * 0.32)], R * 0.05), [0, -0.12], 0.25];
        if (k === 8) return [melt2([at2(ell2([0, 0], [R * 0.7, R * 0.56]), 0, -R * 0.38), sym2(D(0.25, 0.27, 0.6)), sym2(D(0.24, 0.74, 0.22))], R * 0.2), [0, -0.34], 0.23];
        if (k === 9) return [melt2([D(0.47, 0, 0.52), at2(box2(R * 0.3, R * 0.42, R * 0.24), 0, -R * 0.22), sym2(line2([[R * 0.2, 0], [R * 0.72, R * 0.06]], R * 0.21)), sym2(line2([[R * 0.18, -R * 0.45], [R * 0.4, -R * 0.84]], R * 0.23))], R * 0.09), [0, 0.52], 0.185];
        return [disc2(R), [0, 0], 0.3];
      }
      function buildCookie(p, draft) {
        var M = new Model(), kind = Math.round(p.kind), sh = Math.round(p.shape), R = p.size / 2, s = R / 28, cook = new Cook(M, draft, p.size), O = cookieShape(sh, R), g = O[0], n = Math.round(p.count), face = Math.round(p.face), nib = Math.round(p.bite), T = p.thick, pat = Math.round(p.pattern), key = [kind, sh, R, T].join(), E = R * 1.32;
        var lift = cook.plate(p.plate, R * 1.12, p.cPlate), y = 0, golden = hex(C.golden), top, skin, i, bone, fl, main, fillC;
        var bite = nib ? biteAt(40, R * 1.02, R * 0.36) : null; if (nib > 1) { var b1 = bite, b2 = biteAt(150, R * 1.04, R * 0.3); bite = function (u, v) { return Math.min(b1(u, v), b2(u, v)); }; }
        function wave(m, d) { return function (u, v) { var a = Math.atan2(v, u); return g(u, v) - d * (0.5 + 0.5 * Math.sin(a * m)) * (0.75 + 0.25 * Math.sin(a * 5 + 1)); }; }
        function puck(q, y0, y1, et, eb) { var f = flatly(q, y0, y1, et); return eb ? function (x, yy, z) { var d = f(x, yy, z); return d > 3 ? d : Math.max(d, (q(x, -z) + eb - (yy - y0)) * 0.707); } : f; }
        function put3(name, color, k, f, y0, y1, o) { cook.add(name + i, bone, color, [key, nib, k].join(), without(f, bite, name === 'filling' ? 0.33 : 0.3), [-E, y0, -E], [E, y1 + 0.6, E], o); }
        for (i = 0; i < n; i++) {
          bone = 'cookie'; cook.at = [0, lift + y, 0]; var last = i === n - 1, dn = i ? 2.63 * s : 0, idx = Math.round(p.mix) === 1 ? (Math.round(p.flavour) + i) % 8 : Math.round(p.flavour), roll = (i * 0.37) % 1;
          main = tint(Math.round(p.mix) === 1 && i ? -1 : p.cMain, FLAVOUR_OWN[idx]); fillC = tint(p.cFill, kind === 4 ? FLAVOUR_OWN[idx] : FILL_OWN[idx]);
          if (kind === 0) {
            var h1 = 5.6 * s * T, h2 = h1 + 3.4 * s * T, foot = wave(sh === 0 ? 34 : 30, (sh === 8 ? 0.6 : 1.5) * s);
            put3('shell', main, 'lo' + (i > 0), any([puck(g, 0, h1 - 0.6 * s, 0.6, i ? 2.2 * s : 1.6 * s), puck(foot, h1 - 2.3 * s, h1, 0.7 * s)]), -dn, h1);
            put3('filling', fillC, 'f', flatly(function (u, v) { return g(u, v) + 0.7 * s; }, h1 - 0.5 * s, h2 + 0.4 * s, 0.3), h1 - 0.5 * s, h2 + 0.4 * s, { prop: 0 });
            top = h2 + 2.1 * s + 5.4 * s * T; skin = any([flatly(foot, h2, h2 + 2.3 * s, 0.7 * s), flatly(g, h2 + 1 * s, top, 3.4 * s)]);
            put3('shellTop', main, 'hi', skin, h2 - 2.41 * s, top, { prop: sh === 8 ? 0.4 : 0.6 });
            var smoothTop = flatly(g, h2 + 1 * s, top, 3.4 * s); skin = smoothTop;
          } else if (kind === 1) {
            top = 8.2 * s * T; var G = function (u, v) { var a = Math.atan2(v, u); return g(u, v) + 0.8 * s - 0.7 * s * Math.sin(a * 5 + i * 2) - 0.4 * s * Math.sin(a * 9 + 1); }, base = puck(G, 0, top, 3.6 * s, 0.8 * s);
            skin = function (x, yy, z) { var d = base(x, yy, z); return d > 3 || d < -4 ? d : d - 0.35 * s * Math.sin(x / (3.3 * s) + 1.4 * Math.sin(z / (4.1 * s) + i)) * Math.sin(z / (2.9 * s) + 1.3 * Math.sin(x / (3.7 * s))); };
            put3('dough', tint(p.cDough, C.golden), ['d', i].join(), skin, i ? -2.4 * s : 0, top + 0.6 * s);
          } else if (kind === 2) {
            var w1 = 4.4 * s * T, w2 = w1 + 3.6 * s * T, rim2 = wave(sh === 0 ? 40 : 34, 0.9 * s); top = w2 + w1;
            put3('shell', main, 'w1', puck(rim2, 0, w1, 0.5, 0.7), i ? -2.4 * s : 0, w1);
            put3('filling', fillC, 'f', flatly(function (u, v) { return g(u, v) + 1.4 * s; }, w1 - 0.5, w2 + 0.45, 0.2), w1 - 0.5, w2 + 0.45, { prop: 0 });
            skin = flatly(rim2, w2, top, 0.7 * s); put3('shellTop', main, 'w2', skin, w2 - 2.9 * s, top);
            if (last) { // pressed pattern: a ring and little dashes along the rim
              cook.add('stamp', bone, main, [key, nib, 'st', face > 0].join(), without(onTop(skin, function (u, v) { var q = -g(u, v), a = Math.atan2(v, u); return Math.min(Math.abs(q - 7.4 * s) - 0.7 * s, Math.max(Math.abs(q - 4 * s) - 1.7 * s, (Math.abs(((a / TAU * 30) % 1 + 1) % 1 - 0.5) - 0.24) * R * 0.18)); }, 0.8 * s, 0.6), bite, 1), [-E, w2, -E], [E, top + 1.4 * s, E], { prop: 0, cell: 0.42 });
            }
          } else if (kind === 3) {
            var c1 = 5 * s * T; top = c1 + 1.7 * s; put3('dough', tint(p.cDough, C.golden), 'd', puck(g, 0, c1, 1.2 * s, i ? 1.4 * s : 0.7), i ? -2.2 * s : 0, c1);
            skin = flatly(function (u, v) { return g(u, v) + 2.6 * s; }, c1 - 0.5, top, 1.1 * s); put3('icing', main, 'i', skin, c1 - 0.5, top, { prop: 0 });
            if (last) cook.add('piping', bone, fillC, [key, nib, 'p'].join(), without(function (x, yy, z) { var q = g(x, -z) + 2.8 * s; return Math.max(Math.hypot(q, yy - c1 - 0.6 * s) - 1.55 * s, c1 - 0.6 - yy); }, bite, 0.6), [-E, c1 - 0.6, -E], [E, top + 1.6 * s, E], { cell: 0.42 });
          } else {
            var j1 = 4 * s * T, j2 = j1 + 1.8 * s, scal = wave(sh === 0 ? 26 : 24, 1.9 * s), win = sh === 7 ? at2(ell2([0, 0], [R * 0.68, R * 0.36]), 0, -R * 0.1) : function (u, v) { return g(u, v) + R * (sh === 9 ? 0.13 : 0.3); }, doughC = tint(p.cDough, C.custard); top = j2 + 3.6 * s * T;
            put3('dough', doughC, 'b1', puck(scal, 0, j1, 0.6, 0.7), i ? -2.4 * s : 0, j1);
            put3('filling', fillC, 'jam', any([flatly(function (u, v) { return g(u, v) + 1.2 * s; }, j1 - 0.5, j2 + 0.4, 0.2), flatly(function (u, v) { return win(u, v) - 0.6; }, j1, top - 1.1 * s, 0.5)]), j1 - 0.5, top, { prop: 0 });
            var lidF = flatly(function (u, v) { return Math.max(scal(u, v), (last ? 1 : 0) * -win(u, v) - (last ? 0 : 99)); }, j2, top, 1 * s);
            put3('doughTop', doughC, 'b2' + last, lidF, j2 - 2.6 * s, top);
            skin = flatly(function (u, v) { return win(u, v) - 0.6; }, j1, top - 1.1 * s, 0.5);
            if (last) { var sug = strew(lidF, R * 1.1, R * 1.1, Math.round(p.sugar), 2.2 * s, 4, function (x, yy, z) { return yy > top - 0.5 && scal(x, -z) < -1.4 * s && win(x, -z) > 1.4 * s && !(bite && bite(x, -z) < 2 * s); }, 1); cook.sprinkle(bone, lidF, sug, sug.length ? 7 : 0, 0.62 * s, [hex(C.sugar)], [key, nib, 'sug'].join()); }
          }
          if (last) break;
          y += top - (kind === 3 ? 0.3 : 0.2) * s;
        }
        // ---- face, pattern, sprinkles on the top one ----
        var fs = R * O[2] * p.faceSize * (kind === 4 && sh !== 9 ? 0.8 : 1), fu = O[1][0] * R, fv = O[1][1] * R, F = { at: [fu, topOf(skin, fu, -fv), -fv], tilt: 90 }, K = [key, nib, i].join(), dark = main === hex(C.cocoa), cover = without(skin, bite, 1), ink = kind === 4 ? fillC : kind === 1 ? '' : main;
        cook.face(bone, kind === 1 ? base : skin, F, fs, face, K, { light: dim(ink || tint(p.cDough, C.golden)), cheeks: ink === hex(C.pink) ? '#ff5c86' : undefined, deep: kind === 1 ? 2 : 1.1 });
        function clear(x, z, m) { return (!face || Math.abs(x - fu) > fs * 2 + m || Math.abs(-z - fv) > fs * 0.95 + m) && (!bite || bite(x, -z) > 1.6 + m); }
        if (pat && (kind === 0 || kind === 3)) {
          var w = 1 * s, P = R * 0.36, line = function (u, v) {
            if (pat === 1) return Math.abs((((u * 0.8 + v * 0.6) / P) % 1 + 1) % 1 - 0.5) * P - w;
            if (pat === 2) return (Math.abs(((v + Math.abs(((u / P) % 2 + 2) % 2 - 1) * P * 0.7) / (P * 1.15) % 1 + 1) % 1 - 0.5) * P * 1.15) * 0.8 - w;
            if (pat === 5) return Math.min(Math.abs((((u + v) / (P * 1.4)) % 1 + 1) % 1 - 0.5), Math.abs((((u - v) / (P * 1.4)) % 1 + 1) % 1 - 0.5)) * P * 1.4 * 0.707 - w;
            var row = Math.round(v / (P * 0.8)), a = u - (row % 2 ? P * 0.5 : 0), cu = a - Math.round(a / P) * P, cv = v - row * P * 0.8; return pat === 3 ? Math.hypot(cu, cv) - 1.9 * s : heart2(2.5 * s)(cu, cv);
          };
          cook.add('pattern', bone, tint(p.cPattern, dark ? C.cream : ink === hex(C.cream) ? C.pink : C.sugar), [K, pat, face > 0, fs].join(), without(onTop(skin, function (u, v) { return Math.max(line(u, v), g(u, v) + (kind === 3 ? 4.6 : 4.2) * s, face ? Math.min(fs * 2.05 - Math.abs(u - fu), fs * 0.95 - Math.abs(v - fv)) : -1); }, 0.8, 0.8), bite, 1), [-E, top - 2, -E], [E, top + 1.4, E], { prop: 0, cell: 0.38 });
        }
        if (kind === 1) { // chocolate chips and coloured candies
          var ch = strew(cover, R, R, Math.round(p.chips), 6.4 * s, 11, function (x, yy, z) { return yy > top * 0.5 && g(x, -z) < -2.4 * s && clear(x, z, 2 * s); }, 1.2), two = [[], []];
          ch.forEach(function (q, j) { two[j % 3 === 1 ? 1 : 0].push(j % 3 === 1 ? ell([q[0], q[1], q[2]], [2.7 * s, 1.7 * s, 2.7 * s]) : put(function (x, yy, z) { return Math.max(ell([0, -0.4 * s, 0], [3 * s, 2.4 * s, 2.8 * s])(x, yy, z), -yy - 2 * s); }, [q[0], q[1], q[2]], (q[4] - 0.5) * 20, 1, 0, q[4] * 360)); });
          if (two[0].length) cook.add('chips', bone, tint(p.cFill, C.cocoa), [K, ch.length, face > 0, fs].join(), herd(two[0]), [-E, top * 0.3, -E], [E, top + 4 * s, E], { prop: 0, cell: 0.42 });
          if (two[1].length) cook.add('candy', bone, main, [K, ch.length, face > 0, fs].join(), herd(two[1]), [-E, top * 0.3, -E], [E, top + 4 * s, E], { prop: 0, cell: 0.42 });
        }
        var sk = Math.round(p.sprinkles); if (sk && kind !== 4) cook.sprinkle(bone, cover, strew(cover, R * 1.1, R * 1.1, Math.round(p.many), 3.3 * s, 7, function (x, yy, z) { return yy > top - 2.6 * s && g(x, -z) < -(kind === 3 ? 5.4 : 3.4) * s && clear(x, z, 1.2); }, 1), sk, 1 * s, sk === 5 ? [hex(C.toast)] : sk === 6 ? [hex(C.sugar)] : sk === 7 ? [hex(C.custard)] : [hex(C.red), hex(C.lemon), ink === hex(C.sky) ? hex(C.sugar) : hex(C.sky)], [K, p.many, face > 0, fs].join());
        if (Math.round(p.loop)) { // a flat ring at the top edge, in the lowest cookie
          var vt = R * 1.5; while (vt > 0 && g(0, vt) > 0) vt -= 0.3; var vc = Math.max(vt + 3.4 * s, sh === 1 || sh === 6 || sh === 8 ? R * 0.92 : 0);
          cook.at = [0, lift, 0]; cook.flat('loop', bone, tint(p.cLoop, C.red), key, or2([function (u, v) { return Math.abs(Math.hypot(u, v - vc) - 3.7 * s) - 1.35 * s; }, function (u, v) { return Math.max(Math.abs(u) - 2.2 * s, v - vc + 2.6 * s, vt - 3 * s - v); }]), R * 1.75, 0, 3.4 * s, 0.6);
        }
        cook.at = [0, lift + y, 0];
        cook.hat(bone, skin, [fu, -Math.min(fv + fs * 1.9, R * 0.66)], R * 0.3 * p.hatSize, sh === 8 ? 0 : p.hat, K, { spread: R * 0.42, ear: ink || golden });
        cook.at = [0, lift, 0]; cook.limbs(bone, puck(g, 0, 9 * s, 1, 0), 5.4 * s, 4 * s, sh === 9 ? 0 : p.limbs, main === hex(C.cream) ? hex(C.pink) : main, key, { stance: R * (sh === 1 || sh === 2 ? 0.2 : 0.36) });
        return layOut(M, [['cookie']], lift, R * 1.12);
      }
//#page
      function is(l) { return function (p) { return l.indexOf(Math.round(p.kind)) >= 0; }; }
      var PARAMS = [
        choice('Cookie', 'kind', 'Kind', KINDS), choice('Cookie', 'shape', 'Shape', SHAPES), choice('Cookie', 'flavour', 'Flavor', FLAVOURS), slider('Cookie', 'size', 'Size', ' mm', 35, 100, 1, 56), slider('Cookie', 'thick', 'Thickness', '×', 0.7, 1.4, 0.05, 1), slider('Cookie', 'count', 'In the stack', '', 1, 5, 1, 1, { slider: true }), choice('Cookie', 'mix', 'Stack', STACKS, 1, { showIf: function (p) { return p.count > 1; } }),
        choice('Cookie', 'face', 'Face', FACES, 1), slider('Cookie', 'faceSize', 'Face size', '×', 0.7, 1.15, 0.05, 1, { showIf: hasFace }), choice('Cookie', 'hat', 'Hat', HATS, 0, { showIf: function (p) { return Math.round(p.shape) !== 8; } }), slider('Cookie', 'hatSize', 'Hat size', '×', 0.7, 1.4, 0.05, 1, { showIf: function (p) { return p.hat > 0; } }), choice('Cookie', 'limbs', 'Arms and feet', LIMBS, 0, { showIf: function (p) { return Math.round(p.shape) !== 9; } }),
        choice('Toppings', 'pattern', 'Icing', PATTERNS, 0, { showIf: is([0, 3]) }), slider('Toppings', 'chips', 'Chips', '', 4, 40, 1, 20, { showIf: is([1]) }), slider('Toppings', 'sugar', 'Sugar pearls', '', 0, 60, 1, 26, { showIf: is([4]) }), choice('Toppings', 'sprinkles', 'Sprinkles', SPRINKLES, 0, { showIf: is([0, 1, 2, 3]) }), slider('Toppings', 'many', 'How many', '', 5, 90, 1, 40, { showIf: function (p) { return p.sprinkles > 0 && p.kind < 4; } }),
        choice('Cookie', 'bite', 'Bites', NIBBLES), choice('Cookie', 'loop', 'Ornament', LOOPS), choice('Cookie', 'plate', 'Served on', PLATES)
      ], PAINTS = [['Shell or icing', 'cMain'], ['Filling, piping or chips', 'cFill'], ['Dough', 'cDough'], ['Icing lines', 'cPattern'], ['Loop', 'cLoop'], ['Plate', 'cPlate']];
      window.MM_GENERATOR = foodPage({
        build: buildCookie, tilt: 52, code: 'MM-148', category: 'FOOD // COOKIES', title: 'Macarons & Cookies', fileName: 'Cookie', view: [16, 46], faceView: [4, 62], hatView: [12, 36], table: 1.6, minFrame: 58, openGroups: ['Cookie', 'Toppings'], hint: 'Tap the cookie to play with it', words: ['Cookie time!', 'Ooh là là!', 'Crumbly!', 'One more!', 'Yum!', 'Fresh baked!'],
        partNames: { shell: 'Bottom shell', shellTop: 'Top shell', filling: 'Filling', dough: 'Cookie', doughTop: 'Top cookie', icing: 'Icing', piping: 'Piping', chips: 'Chocolate chips', candy: 'Candies', stamp: 'Pressed pattern', pattern: 'Icing lines', loop: 'Loop' }, pieces: 5, parameters: PARAMS, paints: PAINTS,
        looks: looksOf(PARAMS, PAINTS, [['Strawberry macaron', {}], ['Macaron tower', { count: 4, face: 3, flavour: 1 }], ['Choc chip', { kind: 1, flavour: 4, face: 2 }], ['Iced star', { kind: 3, shape: 2, flavour: 2, face: 9, sprinkles: 2 }], ['Kitty macaron', { shape: 4, face: 5, flavour: 6 }], ['Midnight sandwich', { kind: 2, flavour: 4, face: 4 }], ['Jammy heart', { kind: 4, shape: 1, flavour: 0, cFill: C.red, face: 7 }], ['Gingerbread friend', { kind: 3, shape: 9, face: 1, flavour: 5, cMain: C.golden, cFill: C.sugar }],
          ['Bear macaron', { shape: 5, flavour: 7, face: 3, sprinkles: 0, limbs: 1 }], ['Flower cookie', { kind: 3, shape: 3, flavour: 6, pattern: 3, face: 0 }], ['Party cookies', { kind: 1, count: 3, flavour: 3, sprinkles: 1, face: 2, hat: 5 }], ['Bunny biscuit', { kind: 3, shape: 6, flavour: 0, face: 8 }], ['Cloud macaron', { shape: 7, flavour: 3, face: 3, sprinkles: 4 }], ['Bitten cookie', { kind: 1, flavour: 0, bite: 1, face: 6 }], ['Heart ornament', { kind: 3, shape: 1, flavour: 0, loop: 1, face: 0, pattern: 4, sprinkles: 0 }], ['Paw cookie', { kind: 3, shape: 8, flavour: 1, face: 10, plate: 2 }]]),
        cats: [{ key: 'kind', label: 'Cookies', items: KINDS }, { key: 'shape', label: 'Shapes', items: SHAPES }, { key: 'flavour', label: 'Flavors', items: FLAVOURS }, { key: 'pattern', label: 'Icing', items: PATTERNS, show: is([0, 3]), with: { face: 0, hat: 0 }, view: [10, 62] }, { key: 'sprinkles', label: 'Sprinkles', items: SPRINKLES, show: is([0, 1, 2, 3]), view: [10, 62] }, { key: 'bite', label: 'Bites', items: NIBBLES }],
        own: function (p, k) { var f = Math.round(p.flavour), q = Math.round(p.kind); return { cMain: FLAVOUR_OWN[f], cFill: q === 1 ? C.cocoa : q === 4 ? FLAVOUR_OWN[f] : FILL_OWN[f], cDough: q === 4 ? C.custard : C.golden, cPattern: f === 4 ? C.cream : f === 5 ? C.pink : C.sugar, cLoop: C.red }[k]; },
        react: { kind: ['drop', null, ['star', 'heart'], 0.1], shape: ['spin', null, ['star']], flavour: ['wobble', null, ['heart']], pattern: ['spin'], sprinkles: ['hop', /^sprinkles/, ['star']], count: ['drop', null, ['star'], 0.05], mix: ['spin'], bite: ['wobble', null, ['heart']], loop: ['hop'], thick: ['swell'], chips: ['hop'], many: ['hop', /^sprinkles/], sugar: ['hop', /^sprinkles/] },
        surprise: function (v) { return { hat: Math.random() < 0.7 ? 0 : v.hat, bite: Math.random() < 0.8 ? 0 : v.bite, loop: 0, plate: Math.random() < 0.6 ? 0 : v.plate, face: Math.max(1, v.face), count: Math.random() < 0.6 ? 1 : 2 + Math.floor(Math.random() * 3), cMain: -1, cFill: -1, cDough: -1, cPattern: -1, cPlate: -1 }; }
      });
