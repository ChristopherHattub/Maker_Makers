      // =======================================================================
      // Strawberry & Berries (source: tools/food-v2/berry-patch.js): six berries that stand on a flat foot, with faces, hats and a chocolate dip.
      // =======================================================================
      var FRUITS = ['Strawberry', 'Raspberry', 'Blackberry', 'Blueberry', 'Cherries', 'Grapes'];
      var LEAVES = ['No leaves', 'Leafy cap', 'Star cap', 'Long and droopy', 'Tiny cap'], DIPS = ['Plain', 'Milk chocolate', 'White chocolate', 'Pink icing', 'Dotted chocolate'], BITES = ['Whole', 'One bite', 'Two bites'];
      var FRUIT_OWN = [[C.red, C.leaf, C.lemon], [C.pink, C.leaf, C.lemon], [C.grape, C.leaf, C.lemon], [C.blue, C.leaf, C.lemon], [C.cherry, C.leaf, C.cocoa], [C.grape, C.leaf, C.cocoa]];
      function berryShape(k, H, plump, point) { // [skin, radius, height] of one berry
        if (k === 0) {
          var foot = lerp(0.52, 0.3, point), R = H * 0.49 * plump, P = [[0, foot], [0.14, lerp(0.76, 0.55, point)], [0.34, lerp(0.93, 0.8, point)], [0.56, 1], [1, 1]];
          var f = turned(function (y) { return R * profile(P, y / H, 1); }, H, H * 0.03);
          var low = f, up = ell([0, H * 0.56, 0], [R, H * 0.44, R]); f = function (x, y, z) { return y > H * 0.56 ? up(x, y, z) : low(x, y, z); };
          return [function (x, y, z) { return f(x, y, z) * 0.9 - 0.02 * R * Math.cos(3 * Math.atan2(x, z)) * clamp(y / H, 0, 1); }, R, H];
        }
        if (k === 3) return [ell([0, H * 0.45, 0], [H * 0.56 * plump, H * 0.52, H * 0.56 * plump]), H * 0.56 * plump, H * 0.97];
        return [null, H * 0.42 * plump, H];
      }
      function bumpy(H, R, n, size, long) { // round drupelets on an egg-shaped core
        var cy = H * 0.46, ry = H * 0.52, core = ell([0, cy, 0], [R * 0.84, ry * 0.86, R * 0.84]), l = [];
        for (var i = 0; i < n; i++) {
          var u = lerp(-0.93, 0.98, (i + 0.5) / n), a = i * GOLDEN, q = Math.sqrt(1 - u * u), r = R * size * Math.sqrt(62 / n) * lerp(0.86, 1, q);
          l.push(long ? ell([Math.sin(a) * q * R * 0.84, cy + u * ry * 0.84, Math.cos(a) * q * R * 0.84], [r, r * 1.08, r]) : ball([Math.sin(a) * q * R * 0.84, cy + u * ry * 0.84, Math.cos(a) * q * R * 0.84], r));
        }
        var c = herd(l, 0.5);
        return function (x, y, z) { return smin(core(x, y, z), c(x, y, z), 0.5); };
      }
      function calyx(f, y, len, kind) { // leaves lying on the shoulders of a berry, seen from above
        var n = [0, 7, 5, 6, 6][kind], low = [0, 0.42, 0.34, 0.3, 0.5][kind], reach = len * [0, 1, 1.12, 1.2, 0.6][kind];
        var g = polar2(function (a) { return reach * (low + (1 - low) * Math.pow(1 - saw(a / TAU * n + 0.25), kind === 2 ? 1.15 : 0.8) * (0.86 + 0.14 * Math.cos(a * 2 + 1))); }, 0.7);
        return function (x, yy, z) { var r = Math.hypot(x, z), a = Math.atan2(-z, x), v = saw(a / TAU * n + 0.25); return Math.max(Math.abs(f(x, yy, z) - 0.35) - 1.15 + 0.5 * Math.max(0, 1 - v * 4) * 0.5, g(x, -z), y - yy) * 0.9; };
      }
      function buildBerry(p, draft) {
        var M = new Model(), k = Math.round(p.fruit), H = p.size, s = H / 55, cook = new Cook(M, draft, H * 1.05), own = FRUIT_OWN[k], main = tint(p.cMain, own[0]), leafC = tint(p.cLeaf, own[1]), seedC = tint(p.cSeed, own[2]);
        var B = berryShape(k, H, p.plump, p.point), R = B[1], foot = Math.max(R * (k > 3 ? 1.9 : 1.15), 10), lift = cook.plate(p.plate, foot, p.cPlate), key = [k, H, p.plump, p.point].join(), leaves = Math.round(p.leaves);
        cook.at = [0, lift, 0];
        var fs = R * 0.36 * p.faceSize, dip = Math.round(p.dip), dipC = ['', hex(C.cocoa), hex(C.cream), hex(C.pink), hex(C.cocoa)][dip], bites = Math.round(p.bite);
        function dress(f, F, r, top, kk) { // face, hat, arms and feet
          cook.face('fruit', f, F, fs, p.face, kk, { deep: F.deep, reach: F.reach });
        }
        function dipped(bone, f, r, h, kk, tag) {
          if (!dip) return;
          var run = wavy(9, 5, h * 0.12);
          var bowl = function (x, y, z) { return Math.max(f(x, y, z) - 1, y - h * 0.3 - run(Math.atan2(x, z) + 3) * 0.9) * 0.92; };
          cook.add('dip' + (tag || ''), bone, dipC, [kk, dip === 4].join(), bowl, [-r - 3, 0, -r - 3], [r + 3, h * 0.5, r + 3]);
          if (dip < 4) return;
          var dots = []; for (var j = 0; j < 30; j++) { var a = j * GOLDEN, y = h * (0.07 + 0.2 * (j + 0.5) / 30), d = r * 1.3; for (var t = 0; t < 40; t++) { var e = f(Math.sin(a) * d, y, Math.cos(a) * d) - 1; if (e < 0.03) break; d -= e * 0.7; } dots.push(ball([Math.sin(a) * d, y, Math.cos(a) * d], 1.15 * s)); }
          cook.add('dots' + (tag || ''), bone, hex(C.cream), [kk, 'dots'].join(), herd(dots), [-r - 4, 0, -r - 4], [r + 4, h * 0.4, r + 4], { prop: 0.8, cell: 0.4 });
        }
        if (k === 0) {
          var body = B[0], eyeY = H * 0.5, F = { at: [0, eyeY, frontAt(body, 0, eyeY)], tilt: 4 }, N = Math.round(p.seeds), spots = [], i, yMax = leaves ? 0.8 : 0.93, r0 = 0.95 * s * p.seedSize;
          var bite = bites ? chomp([R * 0.86, H * 0.86, R * 0.3], R * 0.5) : null; if (bites > 1) { var b1 = bite, b2 = chomp([-R * 0.95, H * 0.8, R * 0.05], R * 0.42); bite = function (u, v, y) { return Math.min(b1(u, v, y), b2(u, v, y)); }; }
          for (i = 0; i < N; i++) {
            var y = H * lerp(0.07, yMax, Math.pow((i + 0.5) / N, 0.92)), a = i * GOLDEN, c = Math.sin(a), d = Math.cos(a), q = R * 1.2, t;
            for (t = 0; t < 40; t++) { var e = body(c * q, y, d * q); if (e < 0.02) break; q -= Math.max(e * 0.8, 0.03); }
            if (p.face > 0 && d > 0 && Math.abs(c * q) < fs * 2.25 && y > eyeY - fs * 1.35 && y < eyeY + fs * 0.95) continue;
            if (bite && bite(c * q, -d * q, y) < 1.6) continue;
            spots.push([c * q, y, d * q, a]);
          }
          var skinKey = [key, N, p.seedSize, bites, p.face > 0, fs, leaves > 0].join();
          cook.add('fruit', 'fruit', main, skinKey, later(function () { var pits = spots.length ? herd(spots.map(function (q) { return ell([q[0], q[1], q[2]], [r0 * 1.55, r0 * 2, r0 * 1.55]); }), 0.3) : null; return without(pits ? function (x, y, z) { var d = body(x, y, z); return d < -1.9 || d > 1.2 ? d : smax(d, -0.75 - pits(x, y, z) * 0.8, 0.5); } : body, bite, 0.5); }), [-R * 1.1, 0, -R * 1.1], [R * 1.1, H + 1, R * 1.1]);
          if (spots.length) cook.add('seeds', 'fruit', seedC, skinKey, later(function () { return herd(spots.map(function (q) { return put(ell([0, 0, 0], [r0 * 0.82, r0 * 1.3, r0 * 0.75]), [q[0] * 0.985, q[1], q[2] * 0.985], 0, 1, 0, 0); })); }), [-R * 1.15, 0, -R * 1.15], [R * 1.15, H, R * 1.15], { prop: 0, cell: 0.36 });
          if (bite) cook.add('flesh', 'fruit', '#ffd3cf', [key, bites].join(), without(grow(body, -1.6), bite), [-R * 1.1, 0, -R * 1.1], [R * 1.1, H + 1, R * 1.1]);
          if (leaves) {
            cook.add('leaves', 'fruit', leafC, [key, leaves, bites].join(), without(calyx(body, H * 0.5, R * 0.86, leaves), bite, 0.8), [-R * 1.35, H * 0.5, -R * 1.35], [R * 1.35, H + 4, R * 1.35]);
            if (!(p.hat > 0)) cook.add('stem', 'fruit', leafC, [key, 's'].join(), cap([0, H - 3 * s, 0], [1.6 * s, H + 6 * s, 0], 1.9 * s, 1.5 * s), [-5 * s, H - 3 * s, -4 * s], [6 * s, H + 9 * s, 4 * s]);
          }
          dipped('fruit', without(body, bite, 0.2), R * 1.1, H, [key, bites].join());
          dress(body, F, R, H, key);
          cook.hat('fruit', grow(body, leaves ? 1.4 : 0), [0, 0], R * 0.5 * p.hatSize, p.hat, key + (leaves > 0), { spread: R * 0.5, ear: main });
          cook.limbs('fruit', body, H * 0.4, 3.6 * s, p.limbs, leafC, key, { stance: R * 0.42 });
        } else if (k === 1 || k === 2) {
          var hh = H * (k === 2 ? 1.02 : 0.94), n = Math.round(p.bumps), f = later(function () { return bumpy(hh, R, n, 0.25 * p.seedSize, k === 2); }), env = ell([0, hh * 0.46, 0], [R * 0.98, hh * 0.52, R * 0.98]);
          var bb = f.make(), kk = [key, n, p.seedSize].join(), yy = hh * 0.48;
          cook.add('fruit', 'fruit', main, kk, f, [-R * 1.3, 0, -R * 1.3], [R * 1.3, H * 1.1, R * 1.3]);
          if (leaves) {
            var cy = env; cook.add('leaves', 'fruit', leafC, [kk, leaves].join(), calyx(grow(env, 0.6), hh * 0.5, R * 0.8, leaves), [-R * 1.35, hh * 0.52, -R * 1.35], [R * 1.35, H + 4, R * 1.35]);
            if (!(p.hat > 0)) cook.add('stem', 'fruit', leafC, [kk, 's'].join(), cap([0, hh - 4 * s, 0], [1.6 * s, hh + 5 * s, 0], 1.9 * s, 1.5 * s), [-5 * s, hh - 4 * s, -4 * s], [6 * s, hh + 9 * s, 4 * s]);
          }
          dipped('fruit', bb, R * 1.25, hh, kk);
          dress(grow(env, 1.1 * s), { at: [0, yy, frontAt(env, 0, yy)], tilt: 2, deep: 3.4 * s }, R, H, kk);
          cook.hat('fruit', grow(env, 1.2), [0, 0], R * 0.52 * p.hatSize, p.hat, kk, { spread: R * 0.5, ear: main });
          cook.limbs('fruit', env, hh * 0.4, 3.6 * s, p.limbs, leafC, kk, { stance: R * 0.42 });
        } else if (k === 3) {
          var one = B[0], cnt = Math.round(p.count), top = B[2];
          for (i = 0; i < cnt; i++) {
            var g = [1, 0.72, 0.62, 0.55, 0.5][i], pos = [[0, 0], [1.5, 0.35], [-1.42, 0.5], [0.55, 1.45], [-0.5, 1.4]][i], b = 'fruit' + i, sm = i ? shiftScale(one, g) : one, r2 = R * g, h2 = top * g, hatted = p.hat > 0, id = [key, i, !i && hatted].join();
            cook.at = [pos[0] * R * 0.96, lift, pos[1] * R * 0.96];
            cook.add('fruit' + i, b, main, id, later((function (sm, r2, h2) { return function () { return hatted && r2 === R ? sm : less(sm, function (x, y, z) { return Math.hypot(x, y - h2 - r2 * 0.1, z) - r2 * 0.36; }); }; })(sm, r2, h2)), [-r2 * 1.1, 0, -r2 * 1.1], [r2 * 1.1, h2 + 3, r2 * 1.1]);
            cook.add('leaves' + i, b, p.cLeaf < 0 ? '#3d4f9e' : leafC, id, crownOf(h2, r2), [-r2 * 0.8, h2 * 0.8, -r2 * 0.8], [r2 * 0.8, h2 + r2 * 0.4, r2 * 0.8]);
            cook.face(b, sm, { at: [0, h2 * 0.47, frontAt(sm, 0, h2 * 0.47)], tilt: 2 }, fs * g, i && p.face > 0 ? [0, 3, 1, 2, 6][i] : p.face, id);
            if (!i) { cook.hat(b, one, [0, 0], R * 0.5 * p.hatSize, p.hat, id, { spread: R * 0.55, ear: main }); cook.limbs(b, one, H * 0.38, 3.8 * s, p.limbs, hex(C.ink), id, { stance: R * 0.42 }); }
          }
          return layOut(M, [0, 1, 2, 3, 4].slice(0, cnt).map(function (i) { return ['fruit' + i]; }), lift, cnt > 1 ? R * 2.4 : foot);
        } else if (k === 4) {
          var r = H * 0.27 * p.plump, gap = r * 1.12, tall = r * 1.72 + p.stem * s, ch = function (x, y, z) { var u = Math.hypot(x, z) / r; return ell([0, r * 0.8, 0], [r * 1.02, r * 0.95, r])(x, y, z) + r * 0.17 * Math.exp(-u * u * 9) * (y > r ? 1 : 0); }, joint = [0, tall, 0];
          [-1, 1].forEach(function (d, i) {
            var id = [key, 'c'].join(); cook.at = [d * gap, lift, 0];
            cook.add('fruit' + i, 'fruit', main, id, ch, [-r * 1.1, 0, -r * 1.1], [r * 1.1, r * 2, r * 1.1]);
            dipped('fruit', ch, r * 1.1, r * 1.75, id, i);
            cook.face('fruit', ch, { at: [0, r * 0.88, frontAt(ch, 0, r * 0.88)], tilt: 3 }, r * 0.36 * p.faceSize, p.face, id);
            M.entries.forEach(function (e) { if (/^face_\w+$/.test(e.name) && !/\d$/.test(e.name)) e.name += i; });
            cook.limbs('fruit' + i, ch, r * 0.6, 2.9 * s, p.limbs === 3 ? (i ? 3 : 2) : p.limbs, hex(C.cocoa), id, { stance: r * 0.4 });
          });
          M.entries.forEach(function (e) { e.bone = e.bone === 'plate' ? 'plate' : 'fruit'; });
          cook.at = [0, lift, 0];
          var w = 1.45 * s * 1.1;
          cook.add('stem', 'fruit', tint(p.cSeed, C.leaf), [key, p.stem].join(), any([mirrorX(path([[gap, r * 1.4, 0, w * 1.1], [gap * 0.86, lerp(r * 1.5, tall, 0.4), 0, w], [gap * 0.46, lerp(r * 1.5, tall, 0.78), 0, w], [0, tall, 0, w * 1.15]])), ell(joint, [w * 2.1, w * 1.6, w * 1.7])], 1), [-gap - 4, r * 1.4, -5], [gap + 4, tall + 5, 5]);
          if (leaves) cook.add('leaves', 'fruit', leafC, [key, leaves, p.stem].join(), leafOn(tall, r * [0, 1.15, 1, 1.5, 0.75][leaves], leaves === 1 || leaves === 3), [-r * 2.4, tall - 1, -r], [r * 2.4, tall + r * 2, r], { prop: 0.8 });
          cook.hat('fruit', any([ell(joint, [w * 2.4, w * 1.9, w * 2.4])]), [0, 0], r * 0.5 * p.hatSize, leaves ? 0 : p.hat, key, { spread: r * 0.4, ear: main });
          return layOut(M, [['fruit']], lift, foot);
        } else { // grapes: a bunch that stands on its smallest rows
          var gr = H * 0.128 * p.plump * 1.1, list = [], rows = [[0, 1], [1, 5], [1.72, 9], [2.05, 11], [1.55, 8], [0.55, 3]], id2 = [key, 'g'].join();
          rows.forEach(function (q, j) { for (var i = 0; i < q[1]; i++) { var a = i / q[1] * TAU + j * 0.45; list.push(ball([Math.sin(a) * q[0] * gr * 1.02, gr * (0.72 + j * 1.24), Math.cos(a) * q[0] * gr * 1.02], gr * 1.03)); } });
          var bunch = any([herd(list, 0.35), path([[0, gr, 0, gr * 0.8], [0, gr * 5.4, 0, gr * 1.6], [0, gr * 7, 0, gr * 0.6]])]), hG = gr * 7.9, env2 = turned(function (y) { return gr * profile([[0, 0.9], [2, 2.55], [4.4, 3.12], [6, 2.9], [7.6, 1.2]], y / gr, 1); }, gr * 7.6, 1.2), yG = gr * 4.7;
          cook.add('fruit', 'fruit', main, id2, bunch, [-gr * 3.4, 0, -gr * 3.4], [gr * 3.4, hG, gr * 3.4]);
          dipped('fruit', bunch, gr * 3.3, hG, id2);
          dress(env2, { at: [0, yG, frontAt(env2, 0, yG)], tilt: 0, deep: gr * 0.95 }, gr * 3, H, id2);
          cook.add('stem', 'fruit', tint(p.cSeed, C.cocoa), id2, cap([0, hG - gr * 1.4, 0], [gr * 0.4, hG + gr * 0.9, 0], gr * 0.34, gr * 0.42), [-gr, hG - gr * 1.4, -gr], [gr * 1.5, hG + gr * 2, gr]);
          if (leaves) cook.add('leaves', 'fruit', leafC, [id2, leaves].join(), calyx(any([ell([0, gr * 4.6, 0], [gr * 3.1, gr * 3.05, gr * 3.1])]), gr * 5.4, gr * 2.1, leaves), [-gr * 4.6, gr * 5.4, -gr * 4.6], [gr * 4.6, hG + 3, gr * 4.6]);
          cook.hat('fruit', ell([0, gr * 4.6, 0], [gr * 3.2, gr * 3.3, gr * 3.2]), [0, 0], gr * 1.3 * p.hatSize, p.hat, id2, { spread: gr * 1.6, ear: main });
          cook.limbs('fruit', env2, gr * 2.6, 3.4 * s, p.limbs, leafC, id2, { stance: gr * 1.1 });
        }
        return layOut(M, [['fruit']], lift, foot);
      }
      function chomp(c, r) { // a round bite with tooth marks, as a function of (x, -z, y)
        var l = [ball([0, 0, 0], r * 0.9)], i;
        for (i = 0; i < 26; i++) { var u = 1 - 2 * (i + 0.5) / 26, q = Math.sqrt(1 - u * u); l.push(ball([q * Math.cos(i * GOLDEN) * r * 0.78, u * r * 0.78, q * Math.sin(i * GOLDEN) * r * 0.78], r * 0.3)); }
        var f = any(l); return function (x, v, y) { x -= c[0]; y -= c[1]; v = -v - c[2]; var far = Math.sqrt(x * x + y * y + v * v) - r * 1.1; return far > 1 ? far : f(x, y, v); };
      }
      function crownOf(h, r) { return function (x, y, z) { var a = Math.atan2(z, x), q = Math.hypot(x, z), R = r * (0.38 + 0.13 * (1 - saw(a / TAU * 5) * 1)); return Math.max(Math.abs(q - R - (y - h) * 0.25) - r * 0.085, y - h - r * (0.02 + 0.2 * (1 - saw(a / TAU * 5)))) * 0.85; }; }
      function leafOn(y, L, two) { // cherry leaves standing out from the joint
        var leaf = function (u, v) { return Math.max(Math.hypot(u, v - L * 0.75) - L * 0.86 + 0, Math.hypot(u - L * 0.42, v - L * 0.5) - L * 0.72, Math.hypot(u + L * 0.42, v - L * 0.5) - L * 0.72); };
        var one = put(slab(function (u, v) { return Math.min(leaf(u, v), 1e3); }, 1.5, 0.8), [0, y - 0.5, 0], -36);
        return two ? mirrorX2(one, 0) : one;
      }
//#page
      // -----------------------------------------------------------------------
      // The page
      // -----------------------------------------------------------------------
      function is() { var l = arguments; return function (p) { return Array.prototype.indexOf.call(l, Math.round(p.fruit)) >= 0; }; }
      var PARAMS = [
        choice('Fruit', 'fruit', 'Fruit', FRUITS), slider('Fruit', 'size', 'Size', ' mm', 30, 100, 1, 55), slider('Fruit', 'plump', 'Plumpness', '×', 0.8, 1.2, 0.02, 1), slider('Fruit', 'point', 'Tip (round ↔ pointy)', '', 0, 1, 0.05, 0.65, { showIf: is(0) }), slider('Fruit', 'count', 'Berries', '', 1, 5, 1, 3, { slider: true, showIf: is(3) }),
        choice('Fruit', 'face', 'Face', FACES, 1), slider('Fruit', 'faceSize', 'Face size', '×', 0.7, 1.3, 0.05, 1, { showIf: hasFace }), choice('Fruit', 'hat', 'Hat', HATS), slider('Fruit', 'hatSize', 'Hat size', '×', 0.7, 1.4, 0.05, 1, { showIf: function (p) { return p.hat > 0; } }), choice('Fruit', 'limbs', 'Arms and feet', LIMBS, 1),
        choice('Fruit', 'bite', 'Bite', BITES, 0, { showIf: is(0) }), choice('Fruit', 'dip', 'Dip', DIPS, 0, { showIf: is(0, 1, 2, 4, 5) }), choice('Leaves', 'leaves', 'Leaves', LEAVES, 1, { showIf: is(0, 1, 2, 4, 5) }), slider('Leaves', 'stem', 'Stem length', ' mm', 14, 34, 1, 22, { showIf: is(4) }),
        slider('Seeds and bumps', 'seeds', 'Seeds', '', 0, 160, 2, 74, { showIf: is(0) }), slider('Seeds and bumps', 'bumps', 'Bumps', '', 36, 110, 2, 62, { showIf: is(1, 2) }), slider('Seeds and bumps', 'seedSize', 'Seed and bump size', '×', 0.8, 1.35, 0.05, 1, { showIf: is(0, 1, 2) }), choice('Fruit', 'plate', 'Served on', PLATES)
      ], PAINTS = [['Fruit', 'cMain'], ['Leaves', 'cLeaf'], ['Seeds and stem', 'cSeed'], ['Plate', 'cPlate']];
      window.MM_GENERATOR = foodPage({
        build: buildBerry, tilt: 14, code: 'MM-141', category: 'FOOD // FRUIT', title: 'Strawberry & Berries', fileName: 'Berry', view: [16, 12], pieces: 5, openGroups: ['Fruit', 'Seeds and bumps'], hint: 'Tap the berry to make it hop', words: ['Berry good!', 'So sweet!', 'Yum!', 'Juicy!', 'Pick me!'],
        partNames: { fruit: 'Berry', leaves: 'Leaves', stem: 'Stem', seeds: 'Seeds', flesh: 'Bitten inside', dip: 'Dip', dots: 'Dots' }, parameters: PARAMS, paints: PAINTS,
        looks: looksOf(PARAMS, PAINTS, [['Sweet strawberry', {}], ['Chef strawberry', { hat: 3, face: 4, limbs: 2 }], ['Choc-dipped', { dip: 1, face: 7, limbs: 0, plate: 1 }], ['Raspberry', { fruit: 1, face: 3 }], ['Blackberry bow', { fruit: 2, hat: 1, face: 5 }], ['Blueberry family', { fruit: 3, count: 3 }], ['Cherry twins', { fruit: 4, face: 2 }], ['Grape party', { fruit: 5, hat: 5, leaves: 0, face: 2, limbs: 2 }],
          ['Pineberry', { cMain: C.cream, cSeed: C.red, face: 10, leaves: 2 }], ['Golden raspberry', { fruit: 1, cMain: C.orange, leaves: 2, face: 1, hat: 0 }], ['Berry queen', { hat: 4, face: 9, limbs: 3, plump: 1.1 }], ['Blueberry cat', { fruit: 3, count: 1, hat: 9, face: 5, size: 50 }], ['Green grapes', { fruit: 5, cMain: C.lime, face: 6, leaves: 3 }], ['Bitten berry', { bite: 1, face: 6, limbs: 0, plate: 2 }], ['Plain strawberry', { face: 0, limbs: 0, seeds: 100, point: 1 }], ['Cool cherries', { fruit: 4, face: 12, dip: 0, limbs: 2, leaves: 3 }]]),
        cats: [{ key: 'fruit', label: 'Fruits', items: FRUITS }, { key: 'leaves', label: 'Leaves', items: LEAVES, show: is(0, 1, 2, 4, 5), view: [16, 34], with: { face: 0, limbs: 0 } }, { key: 'dip', label: 'Dipped in', items: DIPS, show: is(0, 1, 2, 4, 5) }, { key: 'bite', label: 'Bites', items: BITES, show: is(0) }],
        own: function (p, k) { var l = FRUIT_OWN[Math.round(p.fruit)]; return { cMain: l[0], cLeaf: l[1], cSeed: l[2] }[k]; },
        react: { fruit: ['drop', null, ['star', 'heart'], 0.1], leaves: ['wobble', null, ['leaf']], dip: ['spin', null, ['drop']], bite: ['wobble', null, ['heart']], count: ['drop', null, ['star'], 0.1], plump: ['swell'], point: ['swell'], stem: ['hop'], seeds: ['spin'], bumps: ['spin'], seedSize: ['spin'] },
        surprise: function (v) { return { hat: Math.random() < 0.45 ? 0 : v.hat, dip: Math.random() < 0.6 ? 0 : v.dip, bite: Math.random() < 0.75 ? 0 : v.bite, plate: Math.random() < 0.5 ? 0 : v.plate, face: Math.max(1, v.face), cPlate: -1, cLeaf: -1 }; }
      });
