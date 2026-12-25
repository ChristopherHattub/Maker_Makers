      // =======================================================================
      // Pizza Party (source: tools/food-v2/pizza-party.js): puffy pizzas in five shapes, whole, sliced or by the slice, with twelve recipes.
      // =======================================================================
      var PIZZAS = ['Round', 'Square', 'Heart', 'Cat', 'Star'], CUTS = ['Whole pizza', 'Cut in slices', 'One slice'], CRUSTS = ['Classic', 'Thin', 'Extra puffy', 'Sesame', 'Cheese bites'], SAUCES = ['Tomato', 'Pesto', 'White', 'BBQ', 'Chocolate'];
      var TOPPINGS = ['pepperoni', 'mushroom', 'olive', 'pepper', 'basil', 'tomato', 'ham', 'pineapple', 'egg', 'mozzarella', 'shrimp', 'strawberry', 'marshmallow', 'heart', 'corn', 'bacon'];
      var TOP_COLORS = { pepperoni: '#d23c33', mushroom: '#ead8bb', olive: '#3d3446', pepper: '#58b04c', basil: '#3e9142', tomato: '#f0533f', ham: '#ff9fae', pineapple: '#ffdb4d', egg: '#ffffff', mozzarella: '#fffdf4', shrimp: '#ff9a78', strawberry: '#ec4453', marshmallow: '#ffd3e2', heart: '#d23c33', corn: '#ffd23f', bacon: '#c2493a' };
      var SECOND = { pepperoni: '#b02a2c', egg: '#ffb52e', tomato: '#ffb89d', shrimp: '#ffd9c7', mushroom: '#c9ab84', strawberry: '#ffd9d6', bacon: '#ffc9a8', heart: '#b02a2c', basil: '#2f7434' };
      var RECIPES = [['Pepperoni', { pepperoni: 9 }], ['Margherita', { mozzarella: 6, basil: 6, tomato: 4 }], ['Veggie', { pepper: 6, olive: 7, tomato: 4, mushroom: 4 }], ['Hawaiian', { ham: 7, pineapple: 8 }], ['Mushroom', { mushroom: 9, basil: 4 }], ['Supreme', { pepperoni: 5, mushroom: 4, olive: 5, pepper: 4 }], ['Breakfast', { egg: 3, bacon: 5, corn: 8 }], ['Seafood', { shrimp: 7, olive: 4, basil: 3 }], ['Love', { heart: 9 }], ['Sweet tooth', { strawberry: 6, marshmallow: 9 }], ['Just cheese', {}], ['Garden', { corn: 12, tomato: 5, basil: 6 }]];
      var RECIPE_NAMES = RECIPES.map(function (r) { return r[0]; });
      // Each topping lies on y = 0, about 5 units in radius: [[part, shape, half width, height], ...]. Part 2 has the second colour.
      function toppingShapes(k) {
        var D = function (r, h) { return function (x, y, z) { return Math.max(ell([0, 0, 0], [r, h, r])(x, y, z), -y); }; };
        if (k === 'pepperoni' || k === 'heart') { var o = k === 'heart' ? wide2(heart2(4.6), 0.5) : disc2(5); return [[1, flatly(o, -1, 1.7, 0.6), 6, 3], [2, flatly(k === 'heart' ? or2(at2(disc2(0.7), -1.6, 1.2), at2(disc2(0.6), 1.7, 1.6), at2(disc2(0.6), 0.2, -1.6)) : or2(at2(disc2(0.8), -1.7, 1.3), at2(disc2(0.65), 1.9, 1.7), at2(disc2(0.75), 1.1, -1.8), at2(disc2(0.55), -1.9, -1.6)), 0.8, 2.15, 0.25), 4, 3]]; }
        if (k === 'mushroom') { var cap2 = melt2([function (u, v) { return Math.max(ell2([0, 0.6], [4.8, 3.8])(u, v), 0 - v); }, box2(1.5, 3.8, 0.9)], 0.6), m = cap2; return [[1, flatly(m, -1, 1.9, 0.6), 6, 3], [2, flatly(sym2(arc2(0, 0.2, 2.5, 20, 72, 0.35)), 1, 2.3, 0.2), 5, 3]]; }
        if (k === 'olive') return [[1, function (x, y, z) { return Math.max(Math.hypot(Math.hypot(x, z) - 2.2, (y - 0.5) * 0.9) - 1.35, -1 - y); }, 4.4, 2.6]];
        if (k === 'pepper') return [[1, flatly(melt2([arc2(0, -1.6, 3.6, 10, 90, 0.95), arc2(0, -1.6, 3.6, 90, 170, 0.95), arc2(-2.2, 1.6, 1.1, 60, 200, 0.7)], 0.4), -1, 2, 0.7), 5.5, 3]];
        if (k === 'basil') { var L = function (u, v) { return Math.max(Math.hypot(u, v - 3.4) - 5.4, Math.hypot(u, v + 3.4) - 5.4); }; return [[1, function (x, y, z) { return Math.max(flatly(L, -1, 1.5 + 0.5 * Math.min(1, Math.abs(z) / 2), 0.5)(x, y, z), -1 - y); }, 5.5, 3], [2, flatly(rod2([-4.4, 0], [3.2, 0], 0.32, 0.2), 0.6, 1.95, 0.15), 5.5, 3]]; }
        if (k === 'tomato') return [[1, flatly(disc2(4.4), -1, 1.7, 0.5), 5.4, 3], [2, flatly(or2([0, 120, 240].map(function (a) { return at2(ell2([0, 1.95], [1.35, 1.1]), 0, 0, a); })), 0.9, 2.15, 0.3), 5, 3]];
        if (k === 'ham') return [[1, flatly(box2(3.1, 3.1, 0.7), -1, 2.5, 0.6), 4.4, 3.6]];
        if (k === 'pineapple') return [[1, flatly(wide2(cut2(cut2(at2(disc2(6.2), 0, -3.2), at2(disc2(2.1), 0, -3.2)), function (u, v) { return Math.max(-(v + 1.6 - Math.abs(u) * 0.75), -9); }), -0.1), -1, 2.2, 0.6), 6, 3.4]];
        if (k === 'egg') return [[1, flatly(polar2(function (a) { return 6.6 + 0.8 * Math.sin(a * 3 + 1) + 0.45 * Math.sin(a * 5); }), -1, 1.4, 0.6), 9, 3], [2, D(2.9, 3.1), 4, 4]];
        if (k === 'mozzarella') return [[1, D(4.6, 2.2), 5.5, 3]];
        if (k === 'shrimp') return [[1, path([[2.9, 0.5, -2.2, 1.1], [0.6, 0.6, -3.1, 1.7], [-2, 0.6, -2, 1.9], [-2.9, 0.6, 0.4, 1.75], [-1.7, 0.6, 2.6, 1.4], [0.6, 0.5, 3.2, 1]]), 5.5, 3.2], [2, any([cap([0.6, 0.5, 3.2], [2.8, 0.4, 2.2], 0.6, 1), cap([0.6, 0.5, 3.2], [2.6, 0.4, 4.4], 0.6, 1)]), 5.8, 3]];
        if (k === 'strawberry') { var S = function (u, v) { return Math.max(heart2(4.2)(u, v), -9) - 0.5; }; return [[1, flatly(S, -1, 1.7, 0.6), 6, 3], [2, flatly(at2(wide2(heart2(1.9), 0.4), 0, 0.1), 0.9, 2.15, 0.25), 4, 3]]; }
        if (k === 'marshmallow') return [[1, function (x, y, z) { return dome(2.7, 3.2, 0.9)(x, y + 0.2, z); }, 3.6, 4]];
        if (k === 'corn') return [[1, ell([0, 0.3, 0], [1.7, 1.6, 1.3]), 2.6, 3]];
        var wv = function (u, v) { return Math.max(Math.abs(v - 0.9 * Math.sin(u * 0.9)) - 1.6, Math.abs(u) - 6); };
        return [[1, flatly(wv, -1, 1.8, 0.5), 7.4, 3], [2, flatly(function (u, v) { return Math.max(Math.abs(v - 0.9 * Math.sin(u * 0.9)) - 0.4, Math.abs(u) - 5.6); }, 1, 2.2, 0.2), 7.2, 3]]; // bacon
      }
      var REACH = { pepperoni: 5, mushroom: 4.8, olive: 3.7, pepper: 4.7, basil: 4.4, tomato: 4.5, ham: 4, pineapple: 5, egg: 7.4, mozzarella: 4.7, shrimp: 4.6, strawberry: 5, marshmallow: 2.8, heart: 5, corn: 1.8, bacon: 6 };
      function pizzaEdge(k, R) {
        if (k === 1) return box2(R * 0.9, R * 0.9, R * 0.24);
        if (k === 2) return at2(wide2(heart2(R * 0.93), R * 0.1), 0, -R * 0.04);
        if (k === 3) return melt2([ell2([0, -R * 0.1], [R * 0.98, R * 0.86]), sym2(wide2(poly2([[R * 0.22, R * 0.3], [R * 0.86, R * 0.05], [R * 0.72, R * 0.86]]), R * 0.09))], R * 0.08);
        if (k === 4) return polar2(function (a) { return R * (0.9 + 0.15 * Math.sin(a * 5)); }, 0.88);
        return disc2(R);
      }
      function buildPizza(p, draft) {
        var M = new Model(), R = p.size / 2, s = R / 60, one = Math.round(p.mode) === 2, cut = Math.round(p.mode) === 1, k = one ? 0 : Math.round(p.shape), N = Math.round(p.slices), crust = Math.round(p.crust), cook = new Cook(M, draft, p.size * 0.95), g = pizzaEdge(k, R);
        var rr = R * [0.085, 0.06, 0.12, 0.09, 0.085][crust] * p.rim, base = p.base, H = base + rr * 0.9, sauceY = base + 0.7, cheeseY = sauceY + p.cheese, in0 = rr * 1.75, face = Math.round(p.face), key = [k, R, N, p.mode, crust, p.rim, base].join(), sauce = Math.round(p.sauce);
        var out = one ? R * 0.62 : R, lift = cook.plate(p.plate, one ? R * 0.56 : R * (k === 2 ? 1.08 : 1.02), p.cPlate), cc = tint(p.cCrust, C.golden), sc = tint(p.cSauce, [C.red, C.leaf, C.cream, C.cocoa, C.cocoa][sauce]), chc = tint(p.cCheese, sauce === 4 ? C.pink : sauce === 2 ? C.cream : C.custard);
        var wob = function (u, v) { var a = Math.atan2(v, u); return 0.7 * s * Math.sin(a * 9 + p.seed) + 0.5 * s * Math.sin(a * 17 + 2 * p.seed); };
        var span = 360 / N, A0 = 270 - span / 2, list = [], i;
        if (one) list.push(null); else if (cut) for (i = 0; i < N; i++) list.push(i); else list.push(-1);
        // one big slice: its tip points at you
        var half = one ? clamp(180 / N, 16, 30) : 0, shiftV = one ? R * 0.58 : 0;
        function wedge(i) { return i === null ? sector2(90 - half, 90 + half) : i < 0 ? null : sector2(A0 + i * span, A0 + (i + 1) * span); }
        function only(f2, W, t) { return W ? function (u, v) { return Math.max(f2(u, v), W(u, v) + t); } : f2; }
        // toppings are strewn over the whole pizza, then each one stays on its own slice
        var recipe = RECIPES[Math.round(p.recipe)][1], F = rng(Math.round(p.seed) * 13 + 5), spots = [], order = [], ts = 1.5 * s * p.topSize * (one ? 0.95 : 1);
        TOPPINGS.forEach(function (t) { var n = Math.round((recipe[t] || 0) * p.many * (one ? 0.45 : 0.85) + (one && recipe[t] ? 0.5 : 0)); for (var j = 0; j < n; j++) order.push([j / n + F() * 0.05, t]); });
        order.sort(function (a, b) { return a[0] - b[0]; });
        var fs = (one ? R * 0.125 : R * 0.25) * p.faceSize, fu = 0, fv = one ? R * 0.68 : k === 2 ? R * 0.08 : k === 3 ? -R * 0.12 : 0, bones = [];
        if (cut && face) { fv = -R * 0.6; fs = Math.min(R * 0.12 * p.faceSize, R * 0.6 * Math.tan(span / 2 * DEG) * 0.4); } // on the slice in front
        order.forEach(function (o) {
          var r = REACH[o[1]] * ts, best = null, room = -1, found = 0;
          for (var t = 0; t < 260 && found < 14; t++) {
            var a = (F() * 2 - 1) * R, b = one ? F() * R : (F() * 2 - 1) * R;
            if (g(a, b) > -(in0 + r + 2.6 * s)) continue;
            if (face && Math.abs(a - fu) < fs * 2.05 + r && Math.abs(b - fv + fs * 0.12) < fs * 0.8 + r) continue;
            var who = -1;
            if (one) { if (wedge(null)(a, b) > -r - 0.9) continue; }
            else if (cut) { var an = ((Math.atan2(b, a) / DEG - A0) % 360 + 360) % 360; who = Math.floor(an / span); if (wedge(who)(a, b) > -r - 0.9) continue; }
            var near = R * 0.5; spots.forEach(function (q) { near = Math.min(near, Math.hypot(q[0] - a, q[1] - b) - q[2] - r); });
            if (near < 0.5) continue;
            found++; if (near > room) { room = near; best = [a, b, r, o[1], who, F() * 360]; } // the roomiest of a few good places
          }
          if (best) spots.push(best);
        });
        list.forEach(function (i, n) {
          var W = wedge(i), bone = 'slice' + n, id = cut ? n : '', mid = (A0 + (n + 0.5) * span) * DEG, gap = cut ? p.gap / 2 / Math.sin(span / 2 * DEG) : 0, E = R * 1.13;
          var lo = [-E, 0, -E], hi = [E, H + 2, E];
          if (one) { var w = Math.sin(half * DEG) * R * 1.05 + 3; lo = [-w, 0, -R - 2]; hi = [w, H + 2, 3]; }
          else if (cut) { // only the part of the box around this slice
            var c0 = (A0 + n * span) * DEG, c1 = (A0 + (n + 1) * span) * DEG, xs = [0], zs = [0]; for (var q = 0; q <= 8; q++) { var an2 = lerp(c0, c1, q / 8); xs.push(Math.cos(an2) * E * 1.12); zs.push(-Math.sin(an2) * E * 1.12); }
            lo = [Math.max(-E, Math.min.apply(null, xs)) - 2, 0, Math.max(-E, Math.min.apply(null, zs)) - 2]; hi = [Math.min(E, Math.max.apply(null, xs)) + 2, H + 2, Math.min(E, Math.max.apply(null, zs)) + 2];
          }
          cook.at = [cut ? Math.cos(mid) * gap : 0, lift, one ? shiftV : cut ? -Math.sin(mid) * gap : 0];
          bones.push([bone]);
          function box(y0, y1) { return [[lo[0], y0, lo[2]], [hi[0], y1, hi[2]]]; }
          var B = box(0, H + 2);
          cook.add('crust' + id, bone, cc, [key, id].join(), function (x, y, z) {
            var d = g(x, -z), a = d + rr, bumps = crust === 4 ? 0.13 * rr * Math.cos(Math.atan2(z, x) * 26) : 0.05 * rr * Math.sin(Math.atan2(z, x) * 7 + 1), ring = Math.hypot(a, (y - H + rr) * 0.98) - rr - bumps, floor = Math.max(d + rr * 0.45, y - base);
            var f = Math.min(smin(ring, floor, 1.2 * s), Math.max(Math.abs(a) - rr * 0.82, y - H + rr)); return W ? smax(f, W(x, -z), 0.8) : f;
          }, B[0], B[1]);
          if (crust === 3) { var seeds = strew(function (x, y, z) { return Math.max(Math.hypot(g(x, -z) + rr, y - H + rr) - rr, W ? W(x, -z) + 1.4 : -1); }, E, E, cut ? Math.round(110 / N) : one ? 26 : 110, 3 * s, 4, function (x, y, z) { return y > H - rr * 0.45; }); if (seeds.length) cook.add('seeds' + id, bone, hex(C.cream), [key, id].join(), later(function () { return herd(seeds.map(function (q) { return put(ell([0, 0, 0], [0.8 * s + 0.1, 0.7, 1.35 * s + 0.1]), [q[0], q[1], q[2]], 0, 1, 0, q[4] * 360); })); }), [lo[0], H - rr, lo[2]], [hi[0], H + 2, hi[2]], { prop: 0, cell: 0.36 }); }
          cook.flat('sauce' + id, bone, sc, [key, id, p.seed].join(), only(function (u, v) { return g(u, v) + in0 * 0.82; }, W, 0.45), R * 1.12, base - 0.6, sauceY, 0.3);
          var y0 = sauceY - 0.5;
          cook.add('cheese' + id, bone, chc, [key, id, p.seed, p.cheese, spots.length].join(), function (x, y, z) { var u = x, v = -z, d = g(u, v) + in0 + 2.1 * s + wob(u, v), top = cheeseY + 0.28 * s * Math.sin(u / (4.1 * s) + 1) * Math.sin(v / (4.6 * s)); if (W) d = Math.max(d, W(u, v) + 0.25); return smax(d, y - top, 1.6); }, [lo[0], y0, lo[2]], [hi[0], cheeseY + 2, hi[2]], { cell: Math.max(0.5, cook.cell) });
          if (one || cut) { // melted cheese running over the cut edge
            var dr = [], G2 = rng(n * 5 + 3); (one ? [0.42, 0.7] : [0.5]).forEach(function (t) { [90 - half, 90 + half].forEach(function (an, j) { if (cut) an = A0 + (n + j) * span; var X = Math.cos(an * DEG) * R * (t + 0.06 * G2()), V = Math.sin(an * DEG) * R * (t + 0.06 * G2()); dr.push(cap([X, cheeseY - 1.2, -V], [X, Math.max(1.4 * s, cheeseY * (0.25 + 0.3 * G2())), -V], 1.5 * s, 1.75 * s)); }); });
            if (one) dr.push(cap([0, cheeseY - 1.4 * s, 0], [0, cheeseY * 0.35, 0.8 * s], 1.8 * s, 2 * s));
            if (one || p.gap > 5 * s) cook.add('drips' + id, bone, chc, [key, id, p.cheese].join(), any(dr), [lo[0] - 3, 0, lo[2] - 3], [hi[0] + 3, cheeseY + 1, hi[2] + 3], { cell: 0.45 });
          }
          var kinds = {};
          spots.forEach(function (q) { if (q[4] === (cut ? n : -1)) (kinds[q[3]] = kinds[q[3]] || []).push(q); });
          Object.keys(kinds).forEach(function (t) {
            toppingShapes(t).forEach(function (part) {
              var w = part[2], tri = cook.shape(['top', t, part[0], ts.toFixed(2)].join(), later(function () { return shiftScale(part[1], ts); }), [-w * ts, -0.9 * ts, -w * ts], [w * ts, part[3] * ts, w * ts], { cell: Math.max(0.36, 0.42 * Math.min(ts, 1.4)), prop: 0 });
              M.add(t + (part[0] > 1 ? 'Two' : '') + id, bone, part[0] > 1 ? SECOND[t] : t === 'pepperoni' || t === 'heart' ? (p.cTop >= 0 ? hex(Math.round(p.cTop)) : TOP_COLORS[t]) : TOP_COLORS[t], cook.set(copies(tri, kinds[t].map(function (q) { return [q[0], cheeseY - 0.35, -q[1], t === 'egg' || t === 'heart' || t === 'strawberry' ? (q[5] - 180) * 0.12 : q[5]]; }))));
            });
          });
          if (face && (one || !cut || i === 0)) {
            var fx = 0, fz = -fv; if (cut) { fx = Math.cos(mid) * R * 0.6; fz = -Math.sin(mid) * R * 0.6; }
            cook.face(bone, function (x, y) { return y - cheeseY; }, { at: [fx, cheeseY, fz], tilt: 90 }, fs, face, [key, p.cheese, 'f'].join());
          }
        });
        return layOut(M, bones, lift, one ? R * 0.5 : R * 1.05 + (cut ? p.gap : 0));
      }
//#page
      function whole(p) { return Math.round(p.mode) !== 2; }
      var PARAMS = [
        choice('Pizza', 'recipe', 'Recipe', RECIPE_NAMES), choice('Pizza', 'mode', 'How it is served', CUTS), choice('Pizza', 'shape', 'Shape', PIZZAS, 0, { showIf: whole }), slider('Pizza', 'size', 'Diameter', ' mm', 70, 200, 2, 120), slider('Pizza', 'slices', 'Slices', '', 4, 12, 1, 6, { slider: true, showIf: function (p) { return p.mode > 0; } }), slider('Pizza', 'gap', 'Space between slices', ' mm', 1, 14, 0.5, 5, { showIf: function (p) { return Math.round(p.mode) === 1; } }),
        choice('Pizza', 'face', 'Face', FACES, 1), slider('Pizza', 'faceSize', 'Face size', '×', 0.7, 1.25, 0.05, 1, { showIf: hasFace }), choice('Crust', 'crust', 'Crust', CRUSTS), slider('Crust', 'rim', 'Crust rim', '×', 0.75, 1.3, 0.05, 1), slider('Crust', 'base', 'Base thickness', ' mm', 2.4, 8, 0.2, 3.6),
        choice('Toppings', 'sauce', 'Sauce', SAUCES), slider('Toppings', 'cheese', 'Cheese thickness', ' mm', 1, 4, 0.2, 1.8), slider('Toppings', 'many', 'How many toppings', '×', 0.4, 1.8, 0.1, 1), slider('Toppings', 'topSize', 'Topping size', '×', 0.75, 1.3, 0.05, 1), slider('Toppings', 'seed', 'Shuffle', '', 1, 40, 1, 7, { slider: true }), choice('Pizza', 'plate', 'Served on', PLATES)
      ], PAINTS = [['Crust', 'cCrust'], ['Sauce', 'cSauce'], ['Cheese', 'cCheese'], ['Pepperoni', 'cTop'], ['Plate', 'cPlate']];
      window.MM_GENERATOR = foodPage({
        build: buildPizza, tilt: 46, code: 'MM-143', category: 'FOOD // PIZZA', title: 'Pizza Party', fileName: 'Pizza', view: [0, 52], tilt: 50, faceView: [0, 62], pieces: 12, minFrame: 100, table: 1.45, jump: 0.35, openGroups: ['Pizza', 'Toppings'], hint: 'Tap a slice to make it hop', words: ['Pizza time!', 'Cheesy!', 'Mamma mia!', 'One more slice!', 'Extra cheese!'],
        partNames: (function () { var o = { crust: 'Crust', seeds: 'Sesame', sauce: 'Sauce', cheese: 'Cheese', drips: 'Melted cheese' }; TOPPINGS.forEach(function (t) { o[t] = t[0].toUpperCase() + t.slice(1); if (SECOND[t]) o[t + 'Two'] = o[t] + ' details'; }); return o; })(), parameters: PARAMS, paints: PAINTS,
        looks: looksOf(PARAMS, PAINTS, [['Pepperoni pizza', {}], ['One big slice', { mode: 2 }], ['Cat pizza', { shape: 3, recipe: 10, face: 5, many: 1 }], ['Heart pizza', { shape: 2, recipe: 8, face: 7, plate: 2 }], ['Margherita', { recipe: 1, crust: 2, face: 3 }], ['Pizza to share', { mode: 1, recipe: 5, slices: 8, face: 0 }], ['Hawaiian slice', { mode: 2, recipe: 3, face: 12 }], ['Breakfast pizza', { recipe: 6, face: 6, plate: 5 }],
          ['Garden pizza', { shape: 1, recipe: 2, sauce: 1, face: 4 }], ['Sweet star', { shape: 4, recipe: 9, sauce: 4, face: 9 }], ['Seafood', { recipe: 7, sauce: 2, crust: 3, face: 8 }], ['Mushroom slice', { mode: 2, recipe: 4, face: 10, crust: 2 }], ['Family of slices', { mode: 1, slices: 6, face: 2, gap: 9 }], ['Plain and simple', { recipe: 0, face: 0, plate: 5 }]]),
        cats: [{ key: 'recipe', label: 'Recipes', items: RECIPE_NAMES, with: { face: 0 } }, { key: 'mode', label: 'Whole or sliced', items: CUTS }, { key: 'shape', label: 'Shapes', items: PIZZAS, show: whole }, { key: 'crust', label: 'Crust', items: CRUSTS, with: { mode: 2, face: 0 }, view: [24, 36] }, { key: 'sauce', label: 'Sauce', items: SAUCES, with: { recipe: 10 } }],
        own: function (p, k) { var s = Math.round(p.sauce); return { cCrust: C.golden, cSauce: [C.red, C.leaf, C.cream, C.cocoa, C.cocoa][s], cCheese: s === 4 ? C.pink : s === 2 ? C.cream : C.custard, cTop: C.red }[k]; },
        react: { recipe: ['hop', null, ['star', 'heart'], 0.05], mode: ['slide', null, ['star'], 0.06], shape: ['drop', null, ['heart']], crust: ['swell'], sauce: ['spin', null, ['drop']], cheese: ['swell'], slices: ['hop', null, ['star'], 0.05], gap: ['hop'], many: ['wobble'], topSize: ['swell'] },
        surprise: function (v) { return { plate: Math.random() < 0.6 ? 0 : v.plate, sauce: Math.random() < 0.6 ? 0 : v.sauce, cCrust: -1, cSauce: -1, cCheese: -1, cTop: -1, cPlate: -1 }; }
      });
