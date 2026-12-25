      // =======================================================================
      // Gear Train Spinner (source: tools/fidgets-v2/gear-train.js): meshing involute gears that print on their own pins.
      // =======================================================================
      var MAX_GEARS = 7, LAYOUTS = ['Straight line', 'Zigzag', 'Arc', 'Flower', 'Snake'], SIZES = ['All alike', 'Big and small', 'Growing', 'One giant'];
      var BASES = ['Bubbles', 'Cloud', 'Tray with a rim', 'Caterpillar', 'Kitty', 'Leaves'], TOPS = ['Smooth', 'Round holes', 'Heart holes', 'Star holes', 'Bike wheel', 'Smiley', 'Sleepy', 'Mixed faces', 'Donut', 'Flower', 'Pinwheel', 'Ladybug dots'];
      var CRANKS = ['None', 'Knob', 'Mushroom', 'Heart', 'Star'], CAPS = ['Plain'].concat(SHAPE_NAMES.slice(3, 6), 'Paw', FIG_NAMES), CAP_SHAPES = [-1, 3, 4, 5, 11], TB = 2.4;
      // Outline of a gear: involute flanks, flat tips, rounded roots. Tooth centres sit at phi + i * TAU / z.
      function gearLoop(z, mod, phi, play) {
        var rp = mod * z / 2, ra = rp + mod, rd = Math.max(rp - 1.25 * mod, rp * 0.45), rb = rp * Math.cos(TAU / 18), inv = function (a) { return Math.tan(a) - a; }, th = TAU / (4 * z) - play / (4 * rp), i, k;
        function half(r) { return r <= rb ? th + inv(TAU / 18) : th - inv(Math.acos(rb / r)) + inv(TAU / 18); }
        var radii = [rd], r0 = Math.max(rd, rb), pts = [], pitch = TAU / z;
        for (k = r0 - rd > 0.02 ? 0 : 1; k <= 5; k++) radii.push(r0 + (ra - r0) * k / 5);
        for (i = 0; i < z; i++) {
          var c = phi + i * pitch, a = c + half(rd), b = c + pitch - half(rd);
          for (k = 0; k < radii.length; k++) pts.push([radii[k], c - half(radii[k])]);
          for (k = radii.length - 1; k >= 0; k--) pts.push([radii[k], c + half(radii[k])]);
          for (k = 1; k <= 2; k++) pts.push([rd, a + (b - a) * k / 3]);
        }
        return pts.map(function (q) { return [q[0] * Math.cos(q[1]), q[0] * Math.sin(q[1])]; });
      }
      function plan(p) { // where the gears stand: [{ z, x, v, up: the gear it is driven by, phi }]
        var n = Math.round(p.count), Z = [], i, mod = p.module, lay = Math.round(p.layout);
        for (i = 0; i < n; i++) Z.push(Math.max(9, Math.round(p.teeth * [1, i % 2 ? 0.65 : 1, lerp(0.7, 1.2, i / (n - 1)), i ? 0.8 : 1.5][Math.round(p.sizes)])));
        function far(a, b) { return mod * (a + b) / 2; }
        function tryAt(k) {
          var G = [{ z: Z[0], x: 0, v: 0, up: -1 }], ang = 0, ring = lay === 3 ? Math.min(n - 1, 5) : 0, out = 0;
          for (i = 1; i < n; i++) {
            var up = i - 1, a = 0;
            if (lay === 1) a = (i % 2 ? 1 : -1) * 38 * k; else if (lay === 2) a = (i - 1) * 32 * k - (n - 2) * 16 * k; else if (lay === 4) a = [48, 48, -48, -48][(i - 1) % 4] * k;
            if (ring && i <= Math.max(2, Math.round(ring * k))) { up = 0; out = Math.max(2, Math.round(ring * k)); a = 90 + (i - 1) * 360 / Math.min(out, n - 1); }
            else if (ring) { up = i - out; a = 90 + (up - 1) * 360 / out; }
            a *= TAU / 360; var P = G[up], d = far(P.z, Z[i]);
            G.push({ z: Z[i], x: P.x + d * Math.cos(a), v: P.v + d * Math.sin(a), up: up, dir: a });
          }
          G.ok = G.every(function (a, i) { return G.every(function (b, j) { return j <= i || b.up === i || a.up === j || Math.hypot(a.x - b.x, a.v - b.v) > far(a.z, b.z) + 2 * mod + 0.8; }); });
          return G;
        }
        var G, k = 1;
        do { G = tryAt(k); k -= 0.08; } while (!G.ok && k > 0);
        G.forEach(function (g, i) { // every pair really meshes: the phase is handed on from gear to gear
          if (!i) { g.phi = TAU / 4; g.turn = 1; return; }
          var P = G[g.up], q = TAU / P.z, s = ((((g.dir - P.phi) % q) + q) % q) / q; g.phi = g.dir + TAU / 2 - (0.5 - s) * TAU / g.z; g.turn = -P.turn * P.z / g.z;
        });
        return G;
      }
      function noseFace(kind, r, w) { // eyes and a mouth around the pin, which is the nose. r: how far out, w: room there
        var e = Math.min(w * 0.42, 1.9), a = 28 * TAU / 360, x = r * Math.cos(a), y = r * Math.sin(a), eye = ell2([0, 0], [e * 0.85, e]), nap = arc2(0, 0.3 * e, e, 200, 340, 0.45);
        return [or2(at2(kind === 1 ? nap : eye, x, y), at2(kind ? nap : eye, -x, y), arc2(0, 0, r, 236, 304, 0.5)), sym2(at2(ell2([0, 0], [Math.min(1.7, w * 0.4), Math.min(1.2, w * 0.3)]), r * Math.cos(0.35), -r * Math.sin(0.35)))];
      }
      function buildGears(p, draft) {
        var M = new Model(), q = Object.assign({}, p), G = plan(q);
        while (q.count > 3 && Math.max.apply(null, G.map(function (g) { return g.x; })) - Math.min.apply(null, G.map(function (g) { return g.x; })) > 215) { q.count--; G = plan(q); }
        var mod = p.module, tg = p.thickness, y0 = TB + p.zGap, top = y0 + tg, rp0 = mod * Math.min.apply(null, G.map(function (g) { return g.z; })) / 2, pinR = clamp(rp0 * 0.22, 1.7, 3.2), hr = pinR + 1.7, kind = Math.round(p.top), base = Math.round(p.base), set = SETS[Math.round(p.set)];
        var cap = Math.round(p.cap), baseC = tint(p.cBase, set[2]), discs = G.map(function (g) { return [g.x, g.v, mod * g.z / 2 + mod + (base === 2 ? 3.4 : 2.6)]; }), A = discs[0], Z = discs[discs.length - 1], cell = draft ? 0.8 : 0.4;
        // The base: a disc under every gear, melted together
        var back = Math.atan2(A[1] - discs[1][1], A[0] - discs[1][0]), hx = 0, hv = 0, hR = 0, l = discs.map(function (d) { return at2(disc2(d[2]), d[0], d[1]); }), add = [];
        if (base === 1) discs.forEach(function (d) { var n = Math.round(d[2] * 0.62), b = d[2] * TAU / n * 0.36; add.push(at2(spin2(n, at2(disc2(b), 0, d[2] - b * 0.25)), d[0], d[1])); });
        if (base === 3) { hR = A[2] * 0.8 + 2;
          var room = -99; // the head keeps clear of the gears it does not touch
          discs.forEach(function (h, i) { for (var b2 = -15; b2 <= 15; b2++) { var th = back + b2 * 0.2, X = h[0] + Math.cos(th) * (h[2] + hR - 5), V = h[1] + Math.sin(th) * (h[2] + hR - 5), free = Math.min.apply(null, discs.filter(function (d) { return d !== h; }).map(function (d) { return Math.hypot(X - d[0], V - d[1]) - d[2] - hR; })); free = Math.min(free, 3) - Math.abs(b2) * 0.01 - i * 0.5; if (free > room) { room = free; hx = X; hv = V; } } });
          l.push(at2(disc2(hR), hx, hv)); add.push(rod2([hx - hR * 0.4, hv + hR * 0.6], [hx - hR * 0.75, hv + hR * 1.45], 1.6), rod2([hx + hR * 0.4, hv + hR * 0.6], [hx + hR * 0.75, hv + hR * 1.45], 1.6), at2(disc2(3), hx - hR * 0.75, hv + hR * 1.45), at2(disc2(3), hx + hR * 0.75, hv + hR * 1.45)); discs.forEach(function (d) { add.push(at2(disc2(3.4), d[0] - d[2] * 0.4, d[1] - d[2] * 0.96), at2(disc2(3.4), d[0] + d[2] * 0.4, d[1] - d[2] * 0.96)); }); }
        if (base === 4) { add.push(at2(sym2(poly2([[A[2] * 0.3, A[2] * 0.7], [A[2] * 0.96, A[2] * 0.3], [A[2] * 0.86, A[2] * 1.42]])), A[0], A[1])); var o = Math.atan2(Z[1] - discs[discs.length - 2][1], Z[0] - discs[discs.length - 2][0]); add.push(at2(or2(rod2([Z[2] - 3, 0], [Z[2] + 9, 5], 3.2, 2.8), rod2([Z[2] + 9, 5], [Z[2] + 10, 14], 2.8, 2.2)), Z[0], Z[1], o * 360 / TAU)); }
        if (base === 5) discs.forEach(function (d, i) { add.push(at2(function (x, y) { return SIGNS.Leaf(x / 9, y / 9) * 9; }, d[0] - d[2] * 0.72, d[1] - d[2] * 0.9, 140), at2(function (x, y) { return SIGNS.Leaf(x / 9, y / 9) * 9; }, d[0] + d[2] * 0.72, d[1] + d[2] * 0.9, -40)); });
        var hull = blend2(l, 7), ground = add.length ? blend2([hull, or2.apply(null, add)], 1.6) : hull, R = [0, 0];
        discs.concat(hR ? [[hx, hv, hR]] : []).forEach(function (d) { R[0] = Math.max(R[0], Math.abs(d[0]) + d[2] + 17); R[1] = Math.max(R[1], Math.abs(d[1]) + d[2] + 17); });
        var id = JSON.stringify([discs.map(function (d) { return d.map(function (v) { return Math.round(v * 100); }); }), base, cell]);
        M.add('base', 'base', baseC, plate('base' + id, ground, R, 0, TB, { cell: cell, top: 0.5, foot: 0.3 }));
        if (base === 2) M.add('rim', 'base', tint(p.cPin, set[1][0]), plate('rim' + id, function (x, y) { var d = hull(x, y); return Math.max(d + 0.15, -d - 1.75); }, R, TB - 0.4, y0 + tg * 0.55, { cell: cell, top: 0.4 }));
        if (base === 3) addFace(M, 'base', 'Base', 1, hR * 0.82, TB, [hx, hv]);
        M.L.gears = [];
        G.forEach(function (g, i) {
          var rp = mod * g.z / 2, rd = Math.max(rp - 1.25 * mod, rp * 0.45), bone = 'g' + i, r1 = hr + 1, r2 = rd - 0.7, w = r2 - r1, rm = (r1 + r2) / 2, tag = [g.z, mod, p.backlash, tg, pinR, p.pinClear, p.zGap, kind].join(), look = tint(p.cGear, set[1][i % set[1].length]), trim = tint(p.cTrim, set[1][i % set[1].length] === C.snow ? C.pink : C.snow), turn = g.phi * 360 / TAU;
          function spun(t, own) { return shift(t, [g.x, 0, -g.v], 0, own ? 0 : turn); }
          var cut = null, k = Math.max(3, Math.min(8, Math.round(rm * TAU / (w + 1.8)))), h = Math.min(w / 2 - 0.4, 6);
          if (h > 1.4) cut = kind === 1 ? spin2(k, at2(disc2(h), 0, rm)) : kind === 2 ? spin2(k, at2(heart2(h * 1.1), 0, rm)) : kind === 3 ? spin2(k, at2(star2(5, h * 1.25, h * 0.62), 0, rm)) : kind === 4 ? and2(ring2(rm, w / 2 - 0.3), function (x, y) { var a = Math.atan2(y, x), r = Math.hypot(x, y), s = TAU / 6; a -= Math.round(a / s) * s; return 1.1 - Math.abs(r * Math.sin(a)); }) : null;
          M.add('gear' + i, bone, look, spun(keep('gear' + tag, function () {
            var holes = [ringPts(pinR + p.pinClear, 48).reverse()];
            if (cut) cutout(cut, [-r2 - 1, -r2 - 1], [r2 + 1, r2 + 1], 0.3).forEach(function (s) { holes.push(s.outer.slice().reverse()); });
            return chunk([{ outer: gearLoop(g.z, mod, 0, p.backlash), holes: holes }], y0, top, 0.35);
          })));
          function deco(name, f, high, color, own) { M.add(name + i, bone, color, spun(plate(name + tag + (own || ''), f, rd, top - 0.4, top + high, { cell: 0.25, top: 0.25 }), own)); }
          var face = kind === 5 ? 0 : kind === 6 ? 2 : kind === 7 ? i % 3 : -1;
          if (face === 2 && kind === 7) face = 1; else if (face === 1 && kind === 7) face = 2;
          if (face >= 0 && w > 2) { var F = noseFace(face === 2 ? 1 : face === 1 ? 2 : 0, rm, w); if (kind === 6) F = noseFace(1, rm, w); deco('ink', F[0], 0.8, hex(C.ink), 'f' + face); deco('cheeks', F[1], 0.6, hex(C.pink), 'f' + face); }
          if (kind === 8) { deco('icing', function (x, y) { var r = Math.hypot(x, y), a = Math.atan2(y, x), d = Math.min(0.7, w * 0.12) * (Math.sin(a * 7) + 0.6 * Math.sin(a * 11 + 1)); return Math.max(r - r2 + 0.7 + d, r1 + 0.1 - r + d * 0.4) * 0.8; }, 1, trim); deco('sprinkles', spin2(Math.max(6, Math.round(rm * 0.9)), at2(rod2([-0.75, -0.3], [0.75, 0.3], 0.5), 0, rm)), 1.7, hex(C.cherry)); }
          if (kind === 9) deco('petals', function (x, y) { var a = Math.atan2(y, x), r = Math.hypot(x, y); return Math.max(r - r2 + w * 0.42 * (1 - Math.abs(Math.cos(a * 4))), r1 - r) * 0.7; }, 0.9, trim);
          if (kind === 10) deco('blades', function (x, y) { var r = Math.hypot(x, y), a = Math.atan2(y, x) + r * 0.09, s = TAU / 6; a = ((a % s) + s) % s; return Math.max((Math.abs(a - s / 4) - s / 4) * r, r - r2, r1 - r) * 0.8; }, 0.8, trim);
          if (kind === 11) deco('dots', spin2(k, at2(disc2(Math.max(0.8, h * 0.72)), 0, rm)), 0.8, hex(C.ink));
          if (!i && p.crank > 0) {
            var c = Math.round(p.crank), kr = Math.max(1.9, Math.min(w * 0.42, 4.2)), off = Math.max(r2 - kr + 1, hr + 0.7 + kr * 1.08), Y = y0, X = top - 1, H = 8 + kr * 0.6, t = c === 1 ? turnedUp([[kr, Y]].concat(curve([[kr, X, 1], [kr * 0.8, X + H * 0.45], [kr * 1.02, X + H * 0.8], [kr * 0.6, X + H + 1], [0.05, X + H + 1.2, 1]], 0.4)), 40) : turnedUp([[kr * 0.8, Y], [kr * 0.72, X + H * 0.62], [kr * (c === 2 ? 1.45 : 1.15), X + H * 0.62 + kr * (c === 2 ? 0.76 : 0.45)]].concat(c === 2 ? [[kr * 1.3, X + H * 0.95], [kr * 0.8, X + H * 1.12], [0.05, X + H * 1.18]] : [[kr * 1.15, X + H * 0.8]]), 40), P = [g.x + off * Math.cos(g.phi), g.v + off * Math.sin(g.phi)];
            M.add('knob', bone, tint(p.cPin, c === 2 ? C.cherry : C.lemon), shift(t, [P[0], 0, -P[1]]));
            if (c > 2) M.add('knobTop', bone, hex(c === 3 ? C.cherry : C.orange), plate('knob' + c + kr, shape2(c, kr * 1.12), kr * 1.4, X + H * 0.8 - 0.4, X + H * 0.8 + 1, { cell: 0.2, top: 0.3, at: P }));
          }
          var y = top + p.zGap, fig = cap > 4 && (i || !p.crank), fk = clamp(hr / 5.3, 0.62, 1), hw = fig ? Math.max(hr, footOf(cap - 5) * fk + 0.2) : hr, hat = y + hw - pinR + 0.8, pin = tint(p.cPin, set[2] === C.snow ? C.silver : C.snow);
          M.add('pin' + i, 'base', pin, shift(turnedUp([[pinR, TB - 0.5], [pinR, y], [hw, y + hw - pinR], [hw, hat - 0.3], [hw - 0.3, hat]], 40), [g.x, 0, -g.v]));
          if (cap > 0 && cap < 5) M.add('cap' + i, 'base', look, plate('cap' + cap + hr, shape2(CAP_SHAPES[cap], hr * 1.02), hr * 1.3, hat - 0.4, hat + 1, { cell: 0.18, top: 0.3, at: [g.x, g.v] }));
          else if (fig) addFigure(M, 'base', i, cap - 5, fk, [g.x, hat, -g.v], 0, p.cCap, draft);
          M.L.gears.push([g.x, -g.v, g.turn]);
        });
        return M;
      }
//#page
      var gears = new Whirl(0.35);
      function flick(bone, api, view, hit) { var m = /^g(\d)/.exec(bone); gears.push(m && view.L.gears[m[1]][2] < 0 ? -9 : 9); Stage.knock([620, 760]); return true; }
      function turning(B, t, dt, rig, M) { var go = gears.step(dt); rig.L.gears.forEach(function (g, i) { if (B['g' + i]) twirl(B['g' + i], M, rig, g[0], g[1], gears.a * g[2]); }); return go; }
      function look(label, v) { return { label: label, values: Object.assign({ count: 4, teeth: 14, module: 1.6, thickness: 5, layout: 1, sizes: 0, base: 0, top: 0, crank: 1, cap: 0, set: 0, cBase: -1, cGear: -1, cTrim: -1, cPin: -1, cCap: -1 }, v) }; }
      window.MM_PIECES = function (p) { return buildGears(p, true).entries; }; // for check.mjs: the train at several angles
      window.MM_POSES = function (p) { var L = buildGears(p, true).L.gears; return [0.07, 0.19, 0.4].map(function (a) { var m = {}; L.forEach(function (g, i) { m['g' + i] = turnAt(g[0], g[1], a * g[2]); }); return { name: 'turned ' + a, move: m }; }); };
      window.MM_GENERATOR = tabletopPage({
        build: buildGears, code: 'MM-044', category: 'DESK // FIDGETS', title: 'Gear Train Spinner', fileName: 'Gear_Train_Spinner', tilt: 44, minFrame: 90, view: [0, 52], openGroups: ['Gears'], hint: 'Tap a gear to spin the train', idle: ['swell'],
        partNames: Object.assign({ base: 'Base plate', rim: 'Rim', knob: 'Crank knob', knobTop: 'Crank top', inkBase: 'Caterpillar face', cheeksBase: 'Caterpillar cheeks', shineBase: 'Eye shine' }, numbered2('gear', 'Gear', 7), numbered2('pin', 'Pin', 7), numbered2('cap', 'Pin top', 7), numbered2('ink', 'Face', 7), numbered2('cheeks', 'Cheeks', 7), numbered2('icing', 'Icing', 7), numbered2('sprinkles', 'Sprinkles', 7), numbered2('petals', 'Petals', 7), numbered2('blades', 'Pinwheel', 7), numbered2('dots', 'Dots', 7), numbered2('figure', 'Figure', 7)),
        parameters: [
          slider('Gears', 'count', 'Gears (fewer when the set gets wider than a printer)', '', 3, MAX_GEARS, 1, 4), slider('Gears', 'teeth', 'Teeth per gear', '', 12, 24, 1, 14), slider('Gears', 'module', 'Tooth size', ' mm', 1.4, 2.2, 0.1, 1.6), slider('Gears', 'thickness', 'Gear thickness', ' mm', 3, 10, 0.5, 5),
          choice('Gears', 'layout', 'Layout', LAYOUTS, 1), choice('Gears', 'sizes', 'Gear sizes', SIZES), choice('Gears', 'top', 'Gear tops', TOPS, 5), choice('Gears', 'crank', 'Crank', CRANKS, 1), choice('Gears', 'cap', 'Pin tops', CAPS), choice('Gears', 'base', 'Base', BASES, 0), choice('Gears', 'set', 'Colour set', SET_NAMES),
          slider('Fit', 'backlash', 'Tooth play (looser = easier)', ' mm', 0.2, 0.7, 0.05, 0.4), slider('Fit', 'pinClear', 'Pin gap (sideways)', ' mm', 0.25, 0.7, 0.05, 0.4), slider('Fit', 'zGap', 'Gap above and below (height)', ' mm', 0.25, 0.6, 0.05, 0.4)
        ],
        extra: { printCheckOptions: { bridgeGap: 0.7 } },
        looks: [
          look('Smiley train', { top: 5 }), look('Caterpillar', { base: 3, layout: 4, count: 5, top: 11, set: 4, cGear: C.lime, cBase: C.leaf, crank: 0 }), look('Donut shop', { top: 8, set: 1, base: 1, layout: 2, crank: 2 }), look('Clockwork', { top: 4, set: 7, sizes: 1, count: 6, thickness: 4, teeth: 18, module: 1.4 }),
          look('Sunflower', { layout: 3, count: 6, sizes: 3, top: 9, cGear: C.lemon, cTrim: C.orange, cBase: C.leaf, base: 5, crank: 0, cap: 3 }), look('Zoo parade', { top: 1, cap: 5, set: 5, layout: 0, base: 1 }), look('Kitty gears', { base: 4, top: 7, cBase: C.orange, set: 1, count: 3, teeth: 18 }), look('Love machine', { top: 2, set: 6, cap: 1, crank: 3, layout: 2 }),
          look('Starlight', { top: 3, set: 8, crank: 4, cap: 2, layout: 1, count: 5 }), look('Pinwheels', { top: 10, set: 11, base: 2, sizes: 2, count: 4 }), look('Sleepy snake', { top: 6, set: 2, layout: 4, count: 7, teeth: 12, module: 1.4, cap: 0 }), look('Toadstools', { top: 11, set: 4, cap: 16, crank: 2, sizes: 1, count: 5, cGear: C.lime })
        ],
        cats: [{ key: 'top', label: 'Gear tops', items: TOPS, view: [0, 66], with: { count: 3, sizes: 0, crank: 0, teeth: 16 }, only: /^(gear|ink|cheeks|icing|sprinkles|petals|blades|dots|pin)[01]/ }, { key: 'layout', label: 'Layouts', items: LAYOUTS, view: [0, 74], with: { count: 6 } }, { key: 'base', label: 'Bases', items: BASES, view: [0, 66] }, { key: 'cap', label: 'Pin tops', items: CAPS, view: [18, 30], with: { count: 3, crank: 0, top: 0 }, only: /^(gear|pin|cap|figure\w*)1[a-z]?$/ },
          { key: 'crank', label: 'Crank', items: CRANKS, view: [20, 34], with: { count: 3 }, only: /^(gear0|knob|pin0|ink0|cheeks0)/ }, { key: 'sizes', label: 'Gear sizes', items: SIZES, view: [0, 74] }, { key: 'set', label: 'Colour sets', items: SET_NAMES, view: [0, 66] }],
        paints: [['Base', 'cBase'], ['All gears', 'cGear'], ['Gear decoration', 'cTrim'], ['Pins and crank', 'cPin'], ['Figures', 'cCap']],
        own: function (p, k) { var s = SETS[p.set]; return { cBase: s[2], cGear: s[1][0], cTrim: C.snow, cPin: s[2] === C.snow ? C.silver : C.snow, cCap: C.orange }[k]; },
        react: { count: ['pop', /^g/, ['star'], 0.06], top: ['hop', /^g/, ['star', 'heart'], 0.07], set: ['hop', /^g/, ['spark'], 0.06], layout: ['hop', /^g/, ['star'], 0.05], cap: ['swell', null, ['heart']] },
        tap: flick, tick: turning, surprise: function () { return { cGear: -1, count: 3 + Math.floor(Math.random() * 5), teeth: 12 + Math.floor(Math.random() * 7) }; }
      });
