      // =======================================================================
      // Donut Shop (source: tools/food-v2/donut-shop.js): seven donuts lying on the table, with glaze, sprinkles, a face and animal ears.
      // =======================================================================
      var DONUTS = ['Ring', 'Filled', 'French cruller', 'Long john', 'Heart', 'Flower', 'Star'], FLAVOURS = ['Strawberry', 'Chocolate', 'Vanilla', 'Blueberry', 'Matcha', 'Lemon', 'Caramel', 'Lilac'];
      var GLAZES = ['Drippy', 'Wavy', 'Smooth', 'Dipped deep', 'No glaze'], FRIENDS = ['Just a donut', 'Cat', 'Bear', 'Bunny', 'Frog', 'Unicorn'], DRIZZLES = ['None', 'Zigzag', 'Stripes', 'Spiral', 'Lattice'], NIBBLES = ['Whole', 'One bite', 'Two bites'];
      var FLAVOUR_OWN = [C.pink, C.cocoa, C.cream, C.blue, C.lime, C.lemon, C.toast, C.lilac];
      function donutOutline(k, R, hole) { // [2D distance, how far in the dough curves]
        var h = R * hole;
        if (k === 1) return [disc2(R * 0.92), R * 0.55];
        if (k === 3) return [box2(R * 1.12, R * 0.46, R * 0.46), R * 0.44];
        if (k === 4) { var H = heart2(R * 0.98), o = wide2(H, R * 0.09), i = at2(heart2(h * 0.9), 0, R * 0.05), w = R * (1 - hole) * 0.42; return [function (u, v) { return smax(o(u, v), h * 0.12 - i(u, v), 2); }, w]; }
        if (k === 5) { var l = [], n = 8, q = R * 0.72; for (var j = 0; j < n; j++) l.push(at2(disc2(R * 0.3), q * Math.cos(j / n * TAU), q * Math.sin(j / n * TAU))); return [melt2(l, 1.6), R * 0.29]; }
        if (k === 6) { var st = polar2(function (a) { return R * (0.9 + 0.13 * Math.sin(a * 5)); }, 0.9); return [function (u, v) { return Math.max(st(u, v), h - Math.hypot(u, v)); }, R * (1 - hole) * 0.4]; }
        return [function (u, v) { return Math.abs(Math.hypot(u, v) - (R + h) / 2) - (R - h) / 2; }, (R - h) / 2];
      }
      function buildDonut(p, draft) {
        var M = new Model(), k = Math.round(p.shape), R = p.size / 2, s = R / 38, cook = new Cook(M, draft, p.size * 1.05), O = donutOutline(k, R, p.hole), g = O[0], r = O[1], ry = Math.min(r, R * 0.34) * p.puff, cy = ry * 0.72, top = cy + ry, friend = Math.round(p.friend), glaze = Math.round(p.glaze), key = [k, R, p.hole, p.puff].join();
        var lift = cook.plate(p.plate, R * (k === 3 ? 1.2 : friend ? 1.2 : 1.04), p.cPlate), dough = tint(p.cDough, C.golden), gc = tint(p.cGlaze, FLAVOUR_OWN[Math.round(p.flavour)]), dark = Math.round(p.flavour) === 1 || p.cGlaze === C.cocoa;
        cook.at = [0, lift, 0];
        var body = puff(g, r, ry, cy);
        if (k === 2) { var ring = body; body = function (x, y, z) { var d = ring(x, y, z); if (d > 5 || d < -6) return d; var q = Math.hypot(x, z) - (R + R * p.hole) / 2, a = Math.atan2(y - cy, q), b = Math.atan2(z, x); return d + 1.5 * s * (0.5 - 0.5 * Math.cos(a * 3 + b * 9)) - 0.2; }; }
        var nib = Math.round(p.bite), br = R * 0.36, bite = nib ? biteAt(k === 3 ? 0 : 38, R * (k === 3 ? 1.16 : k === 4 ? 1.02 : 1.05), br) : null;
        if (nib > 1) { var first = bite, second = biteAt(k === 3 ? 180 : 148, R * (k === 3 ? 1.18 : k === 4 ? 1.04 : 1.07), br * 0.85); bite = function (u, v) { return Math.min(first(u, v), second(u, v)); }; }
        key += [nib].join();
        var B = R * (k === 3 ? 1.2 : 1.12), lo = [-B, 0, -B], hi = [B, top + 1, B];
        cook.add('dough', 'donut', dough, key, without(body, bite, 0.5), lo, hi);
        if (bite) { cook.add('flesh', 'donut', hex(C.cream), key, without(grow(body, -1.7), bite), lo, hi); }
        if (k === 1 && nib) cook.add('jam', 'donut', tint(p.cJam, C.red), key, without(puff(wide2(g, -R * 0.3), r * 0.7, ry * 0.5, cy + ry * 0.05), bite, -0.7), [-B, cy - ry * 0.6, -B], [B, top, B], { prop: 0 });
        var gt = p.glazeT, coat = grow(body, gt), run = wavy(glaze === 0 ? Math.round(p.drips) : 9, Math.round(p.seed) + 3, (glaze === 0 ? 0.95 : 0.34) * ry * p.dripLen), line0 = cy + ry * [0.5, 0.34, 0.3, -0.25][Math.min(glaze, 3)];
        function edge(x, z) { return glaze > 1 ? line0 : line0 - run(Math.atan2(z, x) + 4) * (Math.hypot(x, z) < R * 0.52 ? 0.4 : 1); }
        if (glaze !== 4) cook.add('glaze', 'donut', gc, [key, glaze, gt, p.drips, p.dripLen, glaze < 2 ? p.seed : 0].join(), without(function (x, y, z) { var d = coat(x, y, z); return d > 3 ? d : smax(d, (edge(x, z) - y) * 0.75, 1.2); }, bite, 0.3), [-B - 2, 0, -B - 2], [B + 2, top + gt + 1, B + 2]);
        var skin = without(glaze !== 4 ? coat : body, bite, 1), on = glaze !== 4 ? gt : 0;
        // the face sits on the front of the ring
        var fz = { 0: (R + R * p.hole) / 2, 2: (R + R * p.hole) / 2, 1: R * 0.12, 3: R * 0.02, 4: R * 0.42, 5: R * 0.74, 6: (R + R * p.hole) / 2 * 0.86 }[k], fs = R * [0.215, 0.3, 0.2, 0.25, 0.2, 0.125, 0.18][k] * p.faceSize, F = { at: [0, topOf(skin, 0, fz), fz], tilt: 90 }, face = p.face > 0;
        cook.face('donut', k === 2 || k === 5 ? grow(puff(g, r, ry, cy), on + (k === 5 ? 0 : 0.2)) : skin, F, fs, p.face, [key, glaze === 4, on].join(), { light: dim(glaze === 4 ? dough : gc), cheeks: Math.round(p.flavour) === 0 && p.cGlaze < 0 ? '#ff5c86' : undefined, deep: k === 2 || k === 5 ? 2.2 : 1.1 });
        function clear(x, z, m) { return (!face || Math.abs(x) > fs * 2.1 + m || Math.abs(z - fz + fs * 0.12) > fs * 0.9 + m) && (!bite || bite(x, -z) > 1.6 + m); }
        var dz = Math.round(p.drizzle), kind = Math.round(p.sprinkles);
        if (dz) {
          var w = 1.15 * s, wave = function (u, v) { // distance to the lines
            if (dz === 1) return (Math.abs(((v + Math.abs(((u / (R * 0.42)) % 2 + 2) % 2 - 1) * R * 0.34) / (R * 0.36) % 1 + 1) % 1 - 0.5) * R * 0.36) * 0.8 - w;
            if (dz === 2) return Math.abs((((u + v * 0.55) / (R * 0.3)) % 1 + 1) % 1 - 0.5) * R * 0.3 * 0.88 - w;
            if (dz === 3) return Math.abs(((Math.hypot(u, v) / (R * 0.27) + Math.atan2(v, u) / TAU) % 1 + 1) % 1 - 0.5) * R * 0.27 - w;
            return Math.min(Math.abs((((u + v) / (R * 0.44)) % 1 + 1) % 1 - 0.5), Math.abs((((u - v) / (R * 0.44)) % 1 + 1) % 1 - 0.5)) * R * 0.44 * 0.707 - w;
          };
          cook.add('drizzle', 'donut', tint(p.cDrizzle, dark ? C.cream : C.cocoa), [key, dz, on, face, fs, glaze].join(), without(onTop(skin, function (u, v) { return Math.max(wave(u, v), face ? Math.min(fs * 2.15 - Math.abs(u), fs * 0.95 - Math.abs(-v - fz + fs * 0.12)) : -1); }, 0.8, 1), null), [-B - 2, cy + ry * 0.62, -B - 2], [B + 2, top + on + 1.4, B + 2], { prop: 0, cell: 0.42 });
        }
        if (kind) {
          var sp = strew(skin, B, B, Math.round(p.count), 3.1 * p.sprSize, Math.round(p.seed), function (x, y, z) { return y > cy + ry * 0.45 && y > edge(x, z) + 2 && clear(x, z, 1.2); }, 1);
          cook.sprinkle('donut', skin, sp, kind, 1.05 * p.sprSize, kind === 5 ? [hex(C.cocoa)] : kind === 6 ? [hex(C.sugar)] : kind === 7 ? [hex(C.custard)] : [tint(p.cSprA, C.sky), hex(C.lemon), hex(C.mint)], [key, on, face, fs, p.seed, p.count, glaze].join());
        }
        if (friend) {
          var ec = glaze === 4 ? dough : gc, eh = top * 0.8, L = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5 }[friend], ea = friend === 3 ? 66 : friend === 4 ? 58 : 52, d0 = 0, t, ca = Math.cos(ea * DEG), sa = Math.sin(ea * DEG);
          for (t = R * 1.7; t > 0; t -= 0.4) if (g(ca * t, sa * t) < 0) { d0 = t; break; } // the dough's edge in that direction
          var ex = ca * d0, ev = sa * d0, ear, inner;
          if (L === 1 || L === 5) { ear = wide2(at2(poly2([[-R * 0.27, -R * 0.2], [R * 0.27, -R * 0.2], [R * 0.04, R * 0.33]]), ex, ev, L === 5 ? -24 : -30), R * 0.05); inner = wide2(ear, -R * 0.09); }
          else if (L === 2) { ear = at2(disc2(R * 0.25), ex + ca * R * 0.1, ev + sa * R * 0.1); inner = wide2(ear, -R * 0.09); }
          else if (L === 3) { ear = at2(ell2([0, 0], [R * 0.17, R * 0.46]), ex + ca * R * 0.28, ev + sa * R * 0.3, -14); inner = wide2(ear, -R * 0.075); }
          else { ear = at2(disc2(R * 0.24), ex, ev); inner = wide2(ear, -R * 0.07); }
          var ef = puff(sym2(ear), R * 0.12, eh * 0.55, eh * 0.4), ek = [key, friend, glaze].join(), E = R * 1.8;
          cook.add('ears', 'donut', ec, ek, without(ef, function (u, v) { return g(u, v) + r * 0.5; }, 0), [-E, 0, -E], [E, eh + 1, 0]);
          cook.flat('earsIn', 'donut', L === 4 ? hex(C.sugar) : L === 2 ? hex(C.cream) : hex(p.cGlaze < 0 && Math.round(p.flavour) === 0 ? C.sugar : C.pink), ek, cut2(sym2(inner), function (u, v) { return g(u, v) - 1; }), E, eh * 0.5, eh * 0.95 + 0.75, 0.3);
          if (L === 4) cook.flat('eyesUp', 'donut', hex(C.ink), ek, sym2(at2(disc2(R * 0.095), ex - R * 0.02, ev)), E, eh * 0.5, eh * 0.95 + 1.6, 0.4);
          if (L === 5) { var hv = R * 1.02, horn = function (u, v) { return Math.max(Math.abs(u) - R * 0.15 * (1 - (v - hv + R * 0.2) / (R * 0.95)), hv - R * 0.2 - v) * 0.98; }; cook.add('horn', 'donut', hex(C.custard), ek, function (x, y, z) { return puff(horn, R * 0.12, eh * 0.55, eh * 0.4)(x, y, z) + 0.6 * s * (0.5 - 0.5 * Math.cos((-z / R * 6 + x / R * 2) * TAU)); }, [-R * 0.3, 0, -R * 1.9], [R * 0.3, eh + 1, -R * 0.75]); }
        }
        return layOut(M, [['donut']], lift, R * (k === 3 ? 1.2 : 1.1));
      }
//#page
      function glazed(p) { return Math.round(p.glaze) !== 4; }
      var PARAMS = [
        choice('Donut', 'shape', 'Donut', DONUTS), slider('Donut', 'size', 'Size', ' mm', 45, 120, 1, 75), slider('Donut', 'hole', 'Hole size', '×', 0.18, 0.42, 0.01, 0.27, { showIf: function (p) { return [0, 2, 4, 6].indexOf(Math.round(p.shape)) >= 0; } }), slider('Donut', 'puff', 'Puffiness', '×', 0.7, 1.15, 0.01, 0.95),
        choice('Donut', 'face', 'Face', FACES, 1), slider('Donut', 'faceSize', 'Face size', '×', 0.7, 1.25, 0.05, 1, { showIf: hasFace }), choice('Donut', 'friend', 'Animal ears', FRIENDS), choice('Donut', 'bite', 'Bite', NIBBLES),
        choice('Glaze', 'flavour', 'Glaze flavor', FLAVOURS, 0, { showIf: glazed }), choice('Glaze', 'glaze', 'Glaze', GLAZES), slider('Glaze', 'glazeT', 'Glaze thickness', ' mm', 0.8, 2.4, 0.1, 1.4, { showIf: glazed }), slider('Glaze', 'drips', 'Drips', '', 4, 14, 1, 9, { slider: true, showIf: function (p) { return Math.round(p.glaze) === 0; } }), slider('Glaze', 'dripLen', 'Drip length', '×', 0.3, 1.2, 0.05, 1, { showIf: function (p) { return Math.round(p.glaze) < 2; } }),
        choice('Toppings', 'sprinkles', 'Sprinkles', SPRINKLES, 1), slider('Toppings', 'count', 'Sprinkle count', '', 10, 200, 5, 90, { showIf: function (p) { return p.sprinkles > 0; } }), slider('Toppings', 'sprSize', 'Sprinkle size', '×', 0.8, 1.6, 0.05, 1, { showIf: function (p) { return p.sprinkles > 0; } }), choice('Toppings', 'drizzle', 'Drizzle', DRIZZLES), slider('Toppings', 'seed', 'Shuffle', '', 1, 40, 1, 3, { slider: true }), choice('Donut', 'plate', 'Served on', PLATES)
      ], PAINTS = [['Glaze', 'cGlaze'], ['Dough', 'cDough'], ['Drizzle', 'cDrizzle'], ['Sprinkles', 'cSprA'], ['Jam', 'cJam'], ['Plate', 'cPlate']];
      window.MM_GENERATOR = foodPage({
        build: buildDonut, tilt: 46, code: 'MM-142', category: 'FOOD // DONUTS', title: 'Donut Shop', fileName: 'Donut', view: [0, 52], tilt: 48, faceView: [0, 62], pieces: 0, openGroups: ['Donut', 'Glaze'], hint: 'Tap the donut to spin it', words: ['Donut worry!', 'Sweet!', 'Glazed!', 'Yum!', 'Hole-y tasty!'],
        partNames: { dough: 'Dough', glaze: 'Glaze', jam: 'Jam', flesh: 'Bitten inside', drizzle: 'Drizzle', ears: 'Ears', earsIn: 'Inner ears', eyesUp: 'Frog eyes', horn: 'Horn' }, parameters: PARAMS, paints: PAINTS,
        looks: looksOf(PARAMS, PAINTS, [['Strawberry sprinkle', {}], ['Choc cat', { friend: 1, flavour: 1, face: 5, sprinkles: 0, drizzle: 0 }], ['Bear donut', { friend: 2, flavour: 6, face: 1, sprinkles: 0 }], ['Bunny donut', { friend: 3, flavour: 2, face: 10, sprinkles: 3 }], ['Matcha frog', { friend: 4, flavour: 4, face: 2, sprinkles: 0, glaze: 2 }], ['Unicorn', { friend: 5, flavour: 7, face: 3, sprinkles: 4 }],
          ['Heart donut', { shape: 4, face: 7, sprinkles: 7, count: 45, plate: 3 }], ['Flower donut', { shape: 5, flavour: 5, face: 1, sprinkles: 0, glaze: 1 }], ['Star donut', { shape: 6, flavour: 3, face: 9, sprinkles: 4 }], ['Jelly filled', { shape: 1, flavour: 2, glaze: 1, sprinkles: 0, bite: 1, face: 8, drizzle: 0 }], ['French cruller', { shape: 2, flavour: 6, glaze: 2, sprinkles: 0, face: 0 }], ['Maple long john', { shape: 3, flavour: 6, drizzle: 1, sprinkles: 0, face: 4 }],
          ['Cookie crumbs', { flavour: 2, sprinkles: 5, face: 6, count: 120 }], ['Choc drizzle', { flavour: 1, drizzle: 2, sprinkles: 0, face: 0, plate: 1 }], ['Birthday donut', { flavour: 3, sprinkles: 1, count: 150, face: 2, plate: 2 }], ['Bitten', { bite: 2, flavour: 1, sprinkles: 2, face: 6 }]]),
        cats: [{ key: 'shape', label: 'Donuts', items: DONUTS }, { key: 'friend', label: 'Animal ears', items: FRIENDS }, { key: 'flavour', label: 'Flavors', items: FLAVOURS, show: glazed }, { key: 'glaze', label: 'Glaze', items: GLAZES, with: { sprinkles: 0 }, view: [0, 34] }, { key: 'sprinkles', label: 'Sprinkles', items: SPRINKLES }, { key: 'drizzle', label: 'Drizzle', items: DRIZZLES, with: { sprinkles: 0 } }, { key: 'bite', label: 'Bites', items: NIBBLES }],
        own: function (p, k) { var f = Math.round(p.flavour); return { cGlaze: FLAVOUR_OWN[f], cDough: C.golden, cDrizzle: f === 1 ? C.cream : C.cocoa, cSprA: C.sky, cJam: C.red }[k]; },
        react: { shape: ['drop', null, ['star', 'heart']], friend: ['wobble', null, ['heart']], flavour: ['spin', null, ['drop']], glaze: ['wobble', null, ['drop']], sprinkles: ['hop', null, ['star', 'spark']], drizzle: ['spin'], bite: ['wobble', null, ['heart']], hole: ['swell'], puff: ['swell'] },
        surprise: function (v) { return { drizzle: Math.random() < 0.7 ? 0 : v.drizzle, bite: Math.random() < 0.8 ? 0 : v.bite, plate: Math.random() < 0.5 ? 0 : v.plate, glaze: v.glaze === 4 ? 0 : v.glaze, cGlaze: -1, cDough: -1, cJam: -1, cPlate: -1 }; }
      });
