      // =======================================================================
      // Twisty Spiral Tower (source: tools/fidgets-v2/spiral-tower.js): tiers that spin on one post. Everything prints in place.
      // =======================================================================
      var MAX_TIERS = 12, FORMS = SHAPES.concat([['Triangle', function (r) { return in2(poly2(ngon(3, r * 0.92, TAU / 4)), -r * 0.08); }], ['Square', function (r) { return in2(poly2(ngon(4, r * 0.94, TAU / 8)), -r * 0.06); }], ['Pentagon', function (r) { return in2(poly2(ngon(5, r * 0.94, TAU / 4)), -r * 0.06); }], ['Octagon', function (r) { return in2(poly2(ngon(8, r * 0.95, TAU / 16)), -r * 0.05); }],
        ['Pinwheel', function (r) { return function (x, y) { var a = Math.atan2(y, x), q = ((a * 6 / TAU) % 1 + 1) % 1; return (Math.hypot(x, y) - r * (0.74 + 0.26 * (q < 0.82 ? q / 0.82 : (1 - q) / 0.18))) * 0.72; }; }], ['Snowflake', function (r) { return or2(disc2(r * 0.52), spin2(6, or2(rod2([0, 0], [0, r * 0.87], r * 0.13), sym2(rod2([0, r * 0.52], [r * 0.26, r * 0.7], r * 0.1))))); }]]);
      var FORM_NAMES = FORMS.map(function (f) { return f[0]; }), LAYERS = ['Plain', 'Two-tone', 'Sandwich', 'Frosting', 'Stripe'], LINES = ['Cone', 'Straight', 'Bell', 'Barrel', 'Hourglass', 'Big and small'];
      var TOPPERS = ['Button', 'Heart', 'Star', 'Flower'].concat(FIG_NAMES), FEET = ['Round', 'Flower', 'Cloud', 'Cog', 'Star', 'Paw'], FOOT_FORM = [0, 5, 10, 12, 4, 11];
      function buildTower(p, draft) {
        var M = new Model(); M.L.print = {}; var n = Math.round(p.tiers), g = p.gap, ht = p.height, pinR = p.post, holeR = pinR + p.pinClear, baseT = 2.4, y = baseT + g, i, form = Math.round(p.form), layer = Math.round(p.layer), set = SETS[Math.round(p.set)], cell = draft ? 0.6 : 0.35, R1 = p.radius, probe = FORMS[form][1](1), inner = 9, sizes = [];
        for (i = 0; i < 48; i++) for (var q = 0.02; q < 1.2; q += 0.02) if (probe(q * Math.cos(i / 48 * TAU), q * Math.sin(i / 48 * TAU)) > 0) { inner = Math.min(inner, q); break; } // how far out the shape is solid all round
        var least = (holeR + 2.2) / inner;
        for (i = 0; i < n; i++) {
          var t = n > 1 ? i / (n - 1) : 0, line = Math.round(p.line), k = [1 - t, 1, 1 - Math.pow(t, 0.55), Math.sin((0.16 + 0.84 * t) * TAU / 2) / 1, Math.abs(1 - 2 * t), i % 2 ? 0 : 1][line], r = Math.max(R1 * lerp(p.taper, 1, line === 3 ? Math.min(1, 0.35 + 0.65 * k) : k), least);
          if (i) r = Math.min(r, sizes[i - 1] + Math.min([ht - 1.2, ht * 0.5, ht * 0.3, ht * 0.5, ht * 0.42][layer] - 0.35, 3)); // a wider tier leans out at 45 degrees at most
          sizes.push(r);
        }
        function tier(r, y0, y1, grow, top, foot, tag) { return keep(['tier', form, r.toFixed(2), y0.toFixed(2), y1, grow, top, foot, holeR, cell, tag].join(), function () {
          var f = FORMS[form][1](r), s = cutout(tag === 'wave' ? function (x, y) { return f(x, y) - 0.35 - 0.45 * Math.sin(Math.atan2(y, x) * Math.round(r * 0.7)); } : in2(f, -grow), [-r * 1.12 - 1, -r * 1.12 - 1], [r * 1.12 + 1, r * 1.12 + 1], cell, { tol: 0.03 }).sort(function (a, b) { return area2(b.outer) - area2(a.outer); })[0];
          return chunk([{ outer: s.outer, holes: [ringPts(holeR, 48).reverse()] }], y0, y1, top, foot);
        }); }
        for (i = 0; i < n; i++) {
          var R = sizes[i], up = i ? Math.max(0, R - sizes[i - 1]) : 0, foot = Math.min(ht - 1, Math.max(Math.min(1.2, ht / 4), up + 0.3)), bone = 't' + i, main = tint(i % 2 ? p.cB : p.cA, set[1][i % set[1].length]), trim = tint(p.cTrim, set[1][i % set[1].length] === C.snow || set[1][i % set[1].length] === C.cream ? C.pink : C.snow), turn = i * p.twist, bev = Math.min(0.8, ht / 5);
          function add(name, color, t) { M.add(name + i, bone, color, shift(t, [0, y, 0], 0, turn)); }
          if (layer === 0) add('tier', main, tier(R, 0, ht, 0, bev, foot));
          else if (layer === 1) { add('tier', main, tier(R, 0, ht * 0.55, 0, 0, Math.min(foot, ht * 0.5))); add('trim', trim, tier(R, ht * 0.55 - 0.1, ht, -0.06, bev, 0)); }
          else if (layer === 2) { add('tier', main, tier(R, 0, ht * 0.34, 0, 0, Math.min(foot, ht * 0.3))); add('trim', trim, tier(R, ht * 0.34 - 0.1, ht * 0.66 + 0.1, -0.7, 0, 0)); add('lid', main, tier(R, ht * 0.66, ht, 0, Math.min(bev, ht * 0.1), 0.75)); }
          else if (layer === 3) { add('tier', main, tier(R, 0, ht * 0.62, 0, 0, Math.min(foot, ht * 0.5))); add('trim', trim, tier(R, ht * 0.5, ht, 0.4, Math.min(1, ht * 0.3), Math.min(0.8, ht * 0.2), 'wave')); }
          else { add('tier', main, tier(R, 0, ht, 0, bev, foot)); add('trim', trim, tier(R, ht * 0.42, ht * 0.42 + Math.max(1.2, ht * 0.26), 0.45, 0.4, 0.4)); }
          M.L.print[bone] = [[0, 0, 0], 0, -turn]; // printed in a straight stack, so that every tier has the one below under it
          y += ht + g;
        }
        // The post: base, shaft and a cone-shaped head that keeps the tiers on
        var top = Math.round(p.topper), fig = top > 3, K = p.topSize / 100, hr = Math.max(pinR + 3, fig ? footOf(top - 4) * K + 0.3 : 0), hat = y + hr - pinR + 1.2, Rb = sizes[0], ff = Math.round(p.foot), sole = ff ? or2(disc2(Rb + 0.6), in2(FORMS[form][1](Rb), 0.5), FORMS[FOOT_FORM[ff]][1](Rb + [0, 5, 7, 4, 9, 9][ff])) : or2(disc2(Rb + 2.5), in2(FORMS[form][1](Rb), 0.5)), postC = tint(p.cPost, set[2]);
        M.add('base', 'post', postC, plate(['sole', ff, Rb, cell].join(), sole, Rb + 11, 0, baseT, { cell: cell, top: 0.6, foot: 0.3 }));
        M.add('post', 'post', postC, turnedUp([[pinR, baseT - 0.6], [pinR, y], [hr, y + hr - pinR], [hr, hat - 0.5], [hr - 0.5, hat]], 64));
        if (fig) addFigure(M, 'post', '', top - 4, K, [0, hat, 0], 0, p.cTop, draft);
        else if (top) M.add('topper', 'post', tint(p.cTop, [0, C.cherry, C.lemon, C.pink][top]), plate('top' + top + hr, shape2(top + 2, hr * 0.98), hr * 1.2, hat - 0.4, hat + 1.6, { cell: 0.2, top: 0.4 }));
        M.L.n = n;
        return M;
      }
//#page
      var tiers = []; for (var ti = 0; ti < MAX_TIERS; ti++) tiers.push(new Whirl(0.55));
      function whirl(bone) { var m = /^t(\d+)/.exec(bone), at = m ? +m[1] : 0; tiers.forEach(function (w, i) { var d = Math.abs(i - at); w.push((at % 2 ? -1 : 1) * 15 * Math.pow(0.8, d)); }); Stage.knock([520, 660, 820]); return true; }
      function whirling(B, t, dt, rig, M) { var go = false; for (var i = 0; i < rig.L.n; i++) { if (tiers[i].step(dt)) go = true; if (B['t' + i]) twirl(B['t' + i], M, rig, 0, 0, tiers[i].a); } return go; }
      window.MM_PIECES = function (p) { return buildTower(p, true).entries; };
      window.MM_POSES = function (p) { return [0.3, 1.1].map(function (a) { var m = {}; for (var i = 0; i < p.tiers; i++) m['t' + i] = turnAt(0, 0, a * (i + 1)); return { name: 'spun ' + a, move: m }; }).concat([{ name: 'lifted off', held: true, between: ['t' + (p.tiers - 1), 'post'], move: (function (m) { m['t' + (p.tiers - 1)] = moveBy(0, 3, 0); return m; })({}) }]); };
      function look(label, v) { return { label: label, values: Object.assign({ tiers: 8, form: 2, radius: 24, taper: 0.5, height: 5, twist: 14, line: 0, layer: 0, topper: 0, topSize: 90, foot: 0, set: 0, cA: -1, cB: -1, cTrim: -1, cPost: -1, cTop: -1 }, v) }; }
      window.MM_GENERATOR = tabletopPage({
        build: buildTower, code: 'MM-047', category: 'DESK // FIDGETS', title: 'Twisty Spiral Tower', fileName: 'Spiral_Tower', tilt: 26, minFrame: 90, view: [16, 26], openGroups: ['Tower'], hint: 'Tap a tier to spin the tower', idle: ['swell'],
        partNames: Object.assign({ base: 'Base', post: 'Post', topper: 'Top', figure: 'Figure' }, numbered2('tier', 'Tier', 12), numbered2('trim', 'Tier trim', 12), numbered2('lid', 'Tier lid', 12)),
        parameters: [
          slider('Tower', 'tiers', 'Tiers', '', 3, MAX_TIERS, 1, 8), slider('Tower', 'radius', 'Widest tier radius', ' mm', 16, 36, 1, 24), slider('Tower', 'taper', 'Smallest tier', '', 0.3, 1, 0.05, 0.5, { format: function (v) { return Math.round(v * 100) + '%'; } }), slider('Tower', 'height', 'Tier thickness', ' mm', 3, 10, 0.5, 5), slider('Tower', 'twist', 'Spiral on screen (prints straight)', '°', 0, 60, 1, 14),
          choice('Tower', 'form', 'Tier shape', FORM_NAMES, 2), choice('Tower', 'line', 'Outline', LINES), choice('Tower', 'layer', 'Tier style', LAYERS), choice('Tower', 'topper', 'On top', TOPPERS), choice('Tower', 'foot', 'Base', FEET), choice('Tower', 'set', 'Colour set', SET_NAMES),
          slider('Tower', 'topSize', 'Figure size', '%', 60, 130, 5, 90, { showIf: function (p) { return p.topper > 3; } }),
          slider('Fit', 'post', 'Post radius', ' mm', 2.5, 5, 0.25, 3.5), slider('Fit', 'gap', 'Gap between tiers (height)', ' mm', 0.25, 0.6, 0.05, 0.35), slider('Fit', 'pinClear', 'Gap around post', ' mm', 0.25, 0.7, 0.05, 0.4)
        ],
        plate: true, extra: { embedPrint: true, printCheckOptions: { bridgeGap: 0.7 } },
        looks: [
          look('Rainbow star', { form: 4, topper: 2, twist: 9 }), look('Birthday cake', { form: 0, layer: 3, tiers: 4, height: 9, set: 1, topper: 14, foot: 1, twist: 0, radius: 28 }), look('Christmas tree', { form: 19, tiers: 9, cA: C.leaf, cB: C.lime, cPost: C.cocoa, topper: 16, twist: 15, taper: 0.3, topSize: 70 }), look('Kitty tower', { form: 6, tiers: 6, topper: 4, set: 5, twist: 0, line: 1, taper: 0.7, radius: 22 }),
          look('Flower power', { form: 5, topper: 3, foot: 1, set: 5, cPost: C.leaf, twist: 15 }), look('Love tower', { form: 3, topper: 1, set: 6, twist: 10 }), look('Cookie stack', { form: 0, layer: 2, tiers: 5, height: 8, set: 9, line: 1, taper: 1, twist: 0, topper: 5 }), look('Steam works', { form: 12, set: 7, line: 5, taper: 0.7, tiers: 7 }),
          look('Cloud castle', { form: 10, set: 5, topper: 6, foot: 2, tiers: 5, height: 6, twist: 20 }), look('Rocket launch', { form: 17, set: 8, topper: 18, foot: 4, line: 2, layer: 4 }), look('Mushroom hill', { form: 0, layer: 4, set: 4, topper: 15, foot: 3, line: 3, tiers: 6 }), look('Whirligig', { form: 18, set: 11, layer: 1, twist: 12 }), look('Bear hug', { form: 7, set: 9, topper: 5, tiers: 5, twist: 0, height: 6 }), look('Lily pads', { form: 9, cA: C.leaf, cB: C.lime, cPost: C.blue, topper: 7, tiers: 5, twist: 25 })
        ],
        cats: [{ key: 'form', label: 'Tier shapes', items: FORM_NAMES, view: [0, 48], with: { topper: 0 } }, { key: 'line', label: 'Outlines', items: LINES, view: [0, 14] }, { key: 'layer', label: 'Tier styles', items: LAYERS, view: [16, 24], with: { tiers: 3, height: 8, form: 0 } }, { key: 'topper', label: 'On top', items: TOPPERS, view: [18, 24], only: /^(post|topper|figure)/, with: { tiers: 3, height: 3 } },
          { key: 'foot', label: 'Bases', items: FEET, view: [0, 60], with: { tiers: 3, topper: 0 } }, { key: 'set', label: 'Colour sets', items: SET_NAMES, view: [16, 24] }],
        paints: [['Tiers 1, 3, 5', 'cA'], ['Tiers 2, 4, 6', 'cB'], ['Tier trim', 'cTrim'], ['Post and base', 'cPost'], ['Top', 'cTop']],
        own: function (p, k) { var s = SETS[p.set]; return { cA: s[1][0], cB: s[1][1], cTrim: C.snow, cPost: s[2], cTop: p.topper > 3 ? FIGS[p.topper - 4].own[0] : [s[2], C.cherry, C.lemon, C.pink][p.topper] }[k]; },
        react: { tiers: ['pop', /^t/, ['star'], 0.05], form: ['hop', /^t/, ['star'], 0.05], set: ['hop', /^t/, ['spark'], 0.05], topper: ['swell', /post/, ['heart', 'star']], twist: ['swell', /^t/, null, 0.04] },
        tap: whirl, tick: whirling, surprise: function () { return { cA: -1, cB: -1, tiers: 4 + Math.floor(Math.random() * 7), twist: Math.floor(Math.random() * 30) }; }
      });
