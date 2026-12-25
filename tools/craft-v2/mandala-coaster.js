      // =======================================================================
      // Mandala Coaster (source: tools/craft-v2/mandala-coaster.js): rings of petals around a sign, each ring a layer of its own colour. Every
      // piece is cut straight up from the bed or from the plate, so nothing needs supports.
      // =======================================================================
      var LOOKS = ['Layered', 'Flat inlay', 'Lace'], MODES = ['Coaster', 'Ornament'], STACKS = ['Middle high', 'Middle low'], ALIGN = ['Staggered', 'Lined up'], GROW = ['More outside', 'Same in all'];
      var PETALS = ['Round', 'Leaf', 'Teardrop', 'Arch', 'Fan', 'Lotus', 'Heart', 'Flame', 'Diamond', 'Tulip', 'Pearls', 'Feather'];
      var ALTS = ['All the same', 'Leaves between', 'Pearls between', 'Hearts between', 'Tulips between'], ALT_KIND = [-1, 1, 10, 6, 9];
      var DETAILS = ['Plain', 'Inner petal', 'Rib', 'Dot', 'Outline'], EDGES = ['Round', 'Scallops', 'Petals', 'Points', 'Pearls', 'Waves'];
      var MIDDLES = ['Button', 'Daisy', 'Sun', 'Star', 'Heart', 'Moon', 'Lotus', 'Paw', 'Leaf', 'Smiley', 'Kitten', 'Snowflake'];
      var SCHEMES = ['Lotus pond', 'Sunflower', 'Ocean', 'Berry', 'Forest', 'Desert', 'Candy', 'Midnight', 'Peacock', 'Porcelain'];
      var SCHEME_OWN = [ // plate, first, second and third petal colour, middle
        [C.sage, C.blush, C.porcelain, C.poppy, C.honey], [C.fern, C.honey, C.brass, C.terracotta, C.linen], [C.navy, C.sky, C.porcelain, C.teal, C.honey], [C.plum, C.blush, C.lilac, C.wine, C.porcelain], [C.fern, C.sage, C.olive, C.linen, C.poppy],
        [C.terracotta, C.linen, C.honey, C.copper, C.teal], [C.blush, C.snow, C.sky, C.honey, C.poppy], [C.navy, C.brass, C.lilac, C.cobalt, C.porcelain], [C.teal, C.honey, C.cobalt, C.sage, C.plum], [C.porcelain, C.cobalt, C.sky, C.navy, C.brass]
      ];
      // Half width of a petal, 0..1, from its root (t = 0) to its tip (t = 1).
      function petalWidth(k, t) {
        switch (k) {
          case 0: return Math.sqrt(Math.max(0, 1 - (2 * t - 1) * (2 * t - 1)));
          case 1: return Math.sin(Math.PI * t);
          case 2: return Math.sin(Math.PI * Math.pow(t, 0.6)) * 0.98;
          case 3: return t < 0.14 ? Math.sqrt(1 - Math.pow((0.14 - t) / 0.14, 2)) : t < 0.45 ? 1 : 1 - Math.pow((t - 0.45) / 0.55, 1.7);
          case 4: return Math.pow(t, 0.55) * Math.sqrt(Math.max(0, 1 - Math.pow(t, 6))) * 1.1;
          case 5: return t < 0.55 ? Math.pow(Math.sin(Math.PI / 2 * t / 0.55), 0.8) : Math.pow(Math.cos(Math.PI / 2 * (t - 0.55) / 0.45), 1.35);
          case 7: return Math.pow(Math.sin(Math.PI * Math.pow(t, 0.75)), 1.5);
          case 8: return t < 0.5 ? 2 * t : 2 - 2 * t;
        }
        return Math.sin(Math.PI * t);
      }
      function petalOf(k, y0, y1, w) { // a flat outline standing on the +y axis from y0 to y1, w: half width
        var L = y1 - y0, m = (y0 + y1) / 2, l = [], r = [], i;
        if (k === 6) { var s = Math.min(L * 0.5, w * 1.05); return at2(heart2(s), 0, y1 - s * 0.95); }
        if (k === 9) return or2(poly2([[0, y0], [w * 0.62, y0 + L * 0.34], [w * 0.95, y1], [w * 0.42, y1 - L * 0.26], [0, y1], [-w * 0.42, y1 - L * 0.26], [-w * 0.95, y1], [-w * 0.62, y0 + L * 0.34]]), at2(ell2([0, 0], [w * 0.66, L * 0.36]), 0, y0 + L * 0.38));
        if (k === 10) { var q = Math.min(w * 0.92, L * 0.44); return at2(disc2(q), 0, m); }
        if (k === 11) return or2(at2(ell2([0, 0], [w * 0.4, L * 0.5]), 0, m), at2(ell2([0, 0], [w * 0.4, L * 0.33]), w * 0.42, m - L * 0.1, -18), at2(ell2([0, 0], [w * 0.4, L * 0.33]), -w * 0.42, m - L * 0.1, 18));
        for (i = 0; i <= 14; i++) { var t = (1 - Math.cos(Math.PI * i / 14)) / 2, h = w * petalWidth(k, t); r.push([Math.max(h, 0.02), y0 + t * L]); l.unshift([-Math.max(h, 0.02), y0 + t * L]); }
        var f = poly2(r.concat(l)); return function (x, y) { var b = Math.max(Math.abs(x) - w * 1.15, Math.abs(y - m) - L / 2); return b > 2.5 ? b : f(x, y); }; // the box answers for far points
      }
      function edgeOf(k, R, n) { // the outline of the whole piece, reaching R
        if (k === 0) return disc2(R);
        if (k === 5) return function (x, y) { return (Math.hypot(x, y) - R * (0.955 + 0.045 * Math.cos(Math.atan2(x, y) * n))) * 0.9; };
        if (k === 3) { var h = R * 0.13, w = Math.PI * R / n * 1.1; return or2(disc2(R - h), fan2(n, fat2(poly2([[-w, R - h - 2], [w, R - h - 2], [0, R - 0.8]]), 0.8))); }
        if (k === 4) { var p = Math.max(2.4, Math.PI * R * 0.94 / n * 0.86); return or2(disc2(R - p * 1.3), fan2(n, at2(disc2(p), 0, R - p))); }
        var q = Math.min(R * 0.4, R * Math.sin(Math.PI / n) * (k === 1 ? 1.12 : 1.05)), d = R - q;
        return k === 1 ? or2(disc2(d * Math.cos(Math.PI / n) + q * 0.3), fan2(n, at2(disc2(q), 0, d))) : or2(disc2(R * 0.84), fan2(n, at2(ell2([0, 0], [q * 1.02, R * 0.3]), 0, R * 0.7)));
      }
      function middleOf(k, r) { // the sign in the middle, r: its radius
        if (k === 1) return fan2(8, ell2([0, r * 0.56], [r * 0.19, r * 0.42]));
        if (k === 6) return or2(ell2([0, r * 0.05], [r * 0.24, r * 0.68]), sym2(at2(ell2([0, 0], [r * 0.2, r * 0.62]), r * 0.4, -r * 0.08, -34)), sym2(at2(ell2([0, 0], [r * 0.16, r * 0.5]), r * 0.56, -r * 0.34, -66)));
        if (k === 9) return or2(sym2(at2(ell2([0, 0], [r * 0.12, r * 0.18]), r * 0.32, r * 0.24)), arc2(0, r * 0.02, r * 0.52, 200, 340, r * 0.08));
        if (k === 10) return cut2(drawnAs('Cat', r * 0.94), at2(DRAWN.Cat.d, 0, 0, 0, r * 0.94));
        if (k === 11) return drawnAs('Snowflake', r * 0.98);
        if (k === 0) return disc2(r * 0.55);
        return sign(SIGN_NAMES.indexOf(['', '', 'Sun', 'Star', 'Heart', 'Moon', '', 'Paw', 'Leaf'][k]), r * 0.86);
      }
      function mandalaPlan(p) { // radii, counts and heights of the rings
        var R = p.dia / 2, N = Math.round(p.fold), edge = Math.round(p.edge), en = edge === 0 ? N : Math.max(N, Math.round(N * Math.max(1, Math.round(13 / N)))), depth = [0, 0.09, 0.16, 0.13, 0.1, 0.09][edge] * R;
        if (edge === 1 || edge === 4) { en = N * Math.max(1, Math.round(20 / N)); depth = edge === 1 ? R * Math.sin(Math.PI / en) * 1.12 * 0.75 : Math.max(2.4, Math.PI * R * 0.94 / en * 0.86) * 1.3; }
        var In = R - depth - p.rimW, hub = Math.min(p.hub, In * 0.45), n = Math.round(p.rings), high = Math.round(p.stack) === 0, bw = (In - hub) / n, ov = p.overlap / 100 * bw, L = { R: R, In: In, hub: hub, edge: edge, en: en, rings: [] };
        for (var k = 0; k < n; k++) {
          var a = hub + k * bw, b = a + bw, y0 = k ? high ? a - bw * 0.15 : a - ov : hub * 0.75, y1 = k === n - 1 ? In - 0.3 : high ? b + ov : b + bw * 0.05, m = (y0 + 2 * y1) / 3, c = Math.round(p.growth) ? 1 : Math.max(1, Math.round(m / (hub + bw * 0.7))), alt = ALT_KIND[Math.round(p.alt)], kind = alt >= 0 && k % 2 ? alt : Math.round(p.petal);
          while (c > 1 && TAU * m / (N * c) < 4.4) c--;
          L.rings.push({ y0: y0, y1: y1, n: N * c, w: Math.min((y1 - y0) * 0.8, p.fat / 100 * m * Math.sin(Math.PI / (N * c))), kind: kind, turn: Math.round(p.stagger) === 0 && k % 2 ? 180 / (N * c) : 0, level: high ? n - k : k + 1 });
        }
        return L;
      }
      function buildMandala(p, draft) {
        var M = new Model(), L = mandalaPlan(p), kind = Math.round(p.look), own = SCHEME_OWN[Math.round(p.scheme)], T = p.thick, st = p.layer, n = L.rings.length, cell = draft ? 0.8 : 0.36, E = L.R + 1, lace = kind === 2, inlay = kind === 1, det = Math.round(p.detail);
        var paint = [tint(p.cA, own[1]), tint(p.cB, own[2]), tint(p.cC, own[3])], plate = tint(p.cPlate, own[0]), mid = tint(p.cHub, own[4]), out = edgeOf(L.edge, L.R, L.en), g = 0.12, lw = p.line / 2, id = [kind, p.look, draft].concat(Object.keys(p).filter(function (k) { return !/^c[A-Z]|scheme/.test(k); }).map(function (k) { return p[k]; })).join();
        function flat(name, f, y0, y1, e) { return keep([name, id, y0, y1].join(), function () { e = e || E; var s = cutout(f, [-e, -e], [e, e], cell, { tol: draft ? 0.08 : 0.03, min: 0.8 }); return s.length ? prism(s, y0, y1) : new Float32Array(0); }); }
        function put(name, bone, color, t) { if (t.length) M.add(name, bone, color, t); }
        var shapes = L.rings.map(function (r) { return at2(fan2(r.n, petalOf(r.kind, r.y0, r.y1, r.w)), 0, 0, r.turn); }), hubTop = T + (Math.round(p.stack) === 0 ? n + 1 : 1) * st, rimTop, last = L.rings[n - 1];
        function inner(r, s) { return at2(fan2(r.n, petalOf(r.kind, r.y0 + (r.y1 - r.y0) * s, r.y1 - (r.y1 - r.y0) * s, r.w * (1 - 2 * s))), 0, 0, r.turn); }
        function detailOf(r, i) { // what is drawn on the petals of one ring
          var h = r.y1 - r.y0, f = shapes[i];
          if (det === 1) return r.w > 2.2 ? inner(r, 0.22) : null;
          if (det === 2) return at2(fan2(r.n, rod2([0, r.y0 + h * 0.25], [0, r.y0 + h * 0.72], 0.6)), 0, 0, r.turn);
          if (det === 3) return at2(fan2(r.n, at2(disc2(clamp(r.w * 0.34, 0.8, 2.4)), 0, r.y0 + h * (r.kind === 6 ? 0.66 : 0.58))), 0, 0, r.turn);
          return det === 4 ? function (x, y) { var d = f(x, y); return Math.max(d + 0.05, -d - 0.95); } : null;
        }
        if (lace) { // open rings of outlines, all standing on the bed
          rimTop = T + st + p.rimH;
          put('rim', 'plate', plate, flat('rim', function (x, y) { return Math.max(out(x, y), L.In - Math.hypot(x, y)); }, 0, rimTop));
          var bw = (L.In - L.hub) / n, joints = L.rings.map(function (r, i) { return i === n - 1 ? L.In - lw + 0.4 : L.hub + (i + 1) * bw; }); // circles that hold the rings together
          L.rings.forEach(function (r, i) {
            var f = shapes[i], q = detailOf(r, i), solid = r.w < p.line * 1.4, rib = at2(fan2(r.n, rod2([0, (i ? joints[i - 1] : L.hub) - 0.5], [0, joints[i]], Math.max(0.6, lw * 0.6))), 0, 0, r.turn); // a rib down the middle of every petal reaches both circles
            put('ring' + i, 'ring' + i, paint[i % 3], flat('ring' + i, function (x, y) { var d = f(x, y), a = solid ? d : Math.max(d, -d - p.line); if (q && det < 4) a = Math.min(a, Math.max(q(x, y), d)); return Math.max(Math.min(a, rib(x, y)), Math.hypot(x, y) - L.In - 0.6); }, 0, T + i % 2 * st * 0.5 + i * 0.003));
          });
          put('lines', 'plate', plate, flat('lines', function (x, y) { var d = Math.hypot(x, y), v = 1e3; joints.forEach(function (c) { v = Math.min(v, Math.abs(d - c) - lw); }); return v; }, 0, T * 0.8));
          put('hub', 'hub', plate, flat('hub', disc2(L.hub), 0, T, L.hub + 1));
          put('sign', 'hub', mid, flat('sign', middleOf(Math.round(p.middle), L.hub * 0.86), T - 0.3, T + Math.max(0.8, st), L.hub + 1));
        } else {
          var fl = inlay ? T - Math.min(1, T * 0.4) : T, over = null;
          rimTop = (inlay ? T : T + last.level * st) + p.rimH;
          put('plate', 'plate', plate, flat('plate', out, 0, fl));
          if (p.rimW > 0.4) put('rim', 'plate', plate, flat('rim', function (x, y) { return Math.max(out(x, y), L.In - Math.hypot(x, y)); }, fl - 0.3, rimTop));
          function above(i) { return Math.round(p.stack) === 0 ? shapes.slice(0, i) : shapes.slice(i + 1); }
          L.rings.forEach(function (r, i) {
            var f = shapes[i], top = inlay ? T : T + r.level * st, hide = above(i), q = detailOf(r, i), cap = Math.max(0.5, st * 0.6), far = L.In - 0.15;
            function seen(x, y) { var v = Math.max(f(x, y), Math.hypot(x, y) - far); if (inlay) { v = Math.max(v, L.hub + g - Math.hypot(x, y)); for (var j = 0; j < hide.length; j++) v = Math.max(v, 2 * g - hide[j](x, y)); } return v; }
            put('ring' + i, 'ring' + i, paint[i % 3], flat('ring' + i, inlay && q ? function (x, y) { var v = seen(x, y); return v > 1 ? v : Math.max(v, g - q(x, y)); } : seen, fl - 0.3, top + (inlay ? 0 : i * 0.003)));
            if (q) put('detail' + i, 'ring' + i, paint[(i + 1) % 3], flat('detail' + i, function (x, y) { return Math.max(q(x, y), seen(x, y) + (inlay ? 0 : 0.12)); }, inlay ? fl - 0.3 : top - 0.3, inlay ? T : top + cap));
          });
          if (Math.round(p.lines) && !inlay) put('lines', 'plate', mid, flat('lines', function (x, y) { var d = Math.hypot(x, y), v = 1e3; L.rings.forEach(function (r, i) { if (i) v = Math.min(v, Math.abs(d - r.y0 - (r.y1 - r.y0) * 0.16) - lw * 0.6); }); return v; }, T - 0.3, T + (Math.round(p.stack) === 0 ? n + 0.35 : n + 0.35) * st * 0.5 + 0.21));
          var sgn = middleOf(Math.round(p.middle), L.hub * 0.86), ht = inlay ? T : hubTop;
          put('hub', 'hub', plate, flat('hub', inlay ? function (x, y) { return Math.max(Math.hypot(x, y) - L.hub, g - sgn(x, y)); } : disc2(L.hub), fl - 0.3, ht, L.hub + 1));
          put('sign', 'hub', mid, flat('sign', sgn, inlay ? fl - 0.3 : ht - 0.3, inlay ? T : ht + Math.max(0.8, st * 0.8), L.hub + 1));
        }
        if (Math.round(p.mode)) {
          var hole = p.loopHole / 2, lr = hole + p.loopW, y = L.R + lr - (L.edge ? p.loopW * 0.9 : p.loopW * 0.6) - (L.edge ? L.R * 0.03 : 0), top = Math.max(2.4, lace ? T : fl);
          if (L.edge > 0) y = L.R - Math.max(0, L.R - (L.R + 0)) + hole + p.loopW * 0.35;
          M.add('loop', 'plate', plate, keep(['loop', id].join(), function () { return prism(cutout(function (a, b) { return Math.max(Math.min(Math.hypot(a, b - y) - lr, Math.max(Math.abs(a) - lr * 0.8, y - lr * 0.7 - b - 6, b - y)), hole - Math.hypot(a, b - y)); }, [-lr - 1, L.R - 12], [lr + 1, y + lr + 1], 0.3, { tol: 0.02, exact: true }), 0, top - 0.05); }));
        }
        M.L.n = n;
        return M;
      }
//#page
      // -----------------------------------------------------------------------
      // The page: tap to make the rings dance like a kaleidoscope
      // -----------------------------------------------------------------------
      var bloom = { t: 9 };
      function dance() { if (!Stage.lively()) return false; bloom.t = 0; Stage.burst(['heart', 'leaf', 'spark'], 'hub', 9); Stage.knock([392, 494, 587, 784]); return true; }
      function turnRings(B, t, dt, rig, M4) {
        if (bloom.t > 3.2) return false;
        bloom.t += dt;
        Object.keys(rig.box).forEach(function (b) {
          var m = b.match(/^ring(\d)/), i = m ? +m[1] : b === 'hub' ? -1 : null;
          if (i === null) return;
          var u = clamp((bloom.t - 0.12 * (i + 1)) / 2.3, 0, 1), e = Stage.ease(u), lift = Math.sin(u * Math.PI) * rig.span * 0.05 * (rig.L.n - i);
          Stage.turn(B[b], [rig.off[0], rig.off[1], rig.off[2]], { yaw: e * TAU * (i % 2 ? -0.5 : 0.5) * 2, y: lift });
        });
        return true;
      }
      var BASE = { mode: 0, look: 0, petal: 5, alt: 0, stack: 0, fold: 10, rings: 4, growth: 0, stagger: 0, fat: 96, overlap: 35, detail: 1, lines: 0, dia: 100, thick: 3, layer: 0.8, edge: 0, rimW: 3, rimH: 0.8, hub: 12, line: 2, loopHole: 4.5, loopW: 3, middle: 6, scheme: 0, cPlate: -1, cA: -1, cB: -1, cC: -1, cHub: -1 };
      function look(label, v) { return { label: label, values: Object.assign({}, BASE, v) }; }
      function loose(p) { return p.look === 2; }
      window.MM_GENERATOR = tabletopPage({
        build: buildMandala, code: 'MM-135', category: 'HOME // COASTERS & ORNAMENTS', title: 'Mandala Coaster', fileName: 'Mandala_Coaster', minFrame: 100, tilt: 48, view: [0, 66], table: 1.35, jump: 0.5, openGroups: ['Pattern'], hint: 'Tap the mandala to make it dance', idle: ['swell'], confetti: ['heart', 'leaf', 'spark'],
        partNames: { plate: 'Plate', rim: 'Rim', hub: 'Middle', sign: 'Sign in the middle', lines: 'Ring lines', loop: 'Hanging loop', ring0: 'Petals, ring 1', ring1: 'Petals, ring 2', ring2: 'Petals, ring 3', ring3: 'Petals, ring 4', ring4: 'Petals, ring 5', ring5: 'Petals, ring 6', detail0: 'Details, ring 1', detail1: 'Details, ring 2', detail2: 'Details, ring 3', detail3: 'Details, ring 4', detail4: 'Details, ring 5', detail5: 'Details, ring 6' },
        parameters: [
          choice('Style', 'look', 'Surface', LOOKS), choice('Pattern', 'petal', 'Petals', PETALS, 5), choice('Pattern', 'alt', 'Every other ring', ALTS), choice('Pattern', 'detail', 'On the petals', DETAILS, 1), choice('Pattern', 'middle', 'In the middle', MIDDLES, 6), choice('Style', 'edge', 'Edge', EDGES), choice('Style', 'mode', 'Use as', MODES), choice('Style', 'scheme', 'Colours together', SCHEMES),
          choice('Style', 'stack', 'Layers', STACKS, 0, { showIf: function (p) { return p.look === 0; } }), choice('Pattern', 'stagger', 'Rings', ALIGN), choice('Pattern', 'growth', 'Petals per ring', GROW),
          slider('Pattern', 'fold', 'Petals in the first ring', '', 5, 24, 1, 10), slider('Pattern', 'rings', 'Rings of petals', '', 2, 6, 1, 4), slider('Pattern', 'fat', 'Petal width (slim to touching)', '%', 60, 115, 1, 96), slider('Pattern', 'overlap', 'How far petals overlap', '%', 0, 60, 5, 35), slider('Pattern', 'hub', 'Size of the middle', ' mm', 6, 20, 1, 12),
          slider('Size', 'dia', 'Diameter', ' mm', 70, 130, 1, 100), slider('Size', 'thick', 'Plate thickness', ' mm', 2, 8, 0.5, 3), slider('Size', 'layer', 'Height of each layer', ' mm', 0.4, 2.4, 0.2, 0.8, { showIf: function (p) { return p.look !== 1; } }), slider('Size', 'rimW', 'Rim width', ' mm', 1.6, 8, 0.2, 3), slider('Size', 'rimH', 'Rim height', ' mm', 0, 3, 0.2, 0.8), slider('Size', 'line', 'Line width of the lace', ' mm', 1.6, 4, 0.2, 2, { showIf: loose }),
          slider('Hanging loop', 'loopHole', 'Hole', ' mm', 3, 9, 0.5, 4.5, { showIf: function (p) { return p.mode === 1; } }), slider('Hanging loop', 'loopW', 'Loop wall', ' mm', 2.4, 6, 0.2, 3, { showIf: function (p) { return p.mode === 1; } })
        ],
        looks: [
          look('Lotus pond', {}), look('Sunflower', { petal: 1, fold: 16, rings: 3, scheme: 1, detail: 2, hub: 20, middle: 9, edge: 2, rimW: 2 }), look('Ocean tiles', { look: 1, petal: 3, scheme: 2, fold: 8, detail: 4, middle: 3, edge: 0 }), look('Sweethearts', { petal: 6, alt: 2, scheme: 6, fold: 8, rings: 3, middle: 4, edge: 1, detail: 0, fat: 100 }),
          look('Forest floor', { petal: 11, alt: 1, scheme: 4, fold: 9, rings: 3, middle: 8, edge: 5, detail: 2 }), look('Desert sun', { petal: 8, scheme: 5, fold: 12, rings: 3, middle: 2, edge: 3, detail: 1, hub: 16 }), look('Midnight lace', { look: 2, mode: 1, petal: 5, scheme: 7, fold: 8, rings: 3, dia: 90, middle: 5, edge: 4, detail: 2, thick: 2.5, rimW: 2 }), look('Peacock', { petal: 2, scheme: 8, fold: 12, rings: 4, detail: 3, middle: 6, edge: 1, overlap: 50 }),
          look('Blue porcelain', { look: 1, petal: 9, alt: 2, scheme: 9, fold: 9, rings: 3, middle: 1, detail: 0, edge: 0 }), look('Kitty garden', { petal: 0, scheme: 6, fold: 8, rings: 2, middle: 10, hub: 20, edge: 2, detail: 3, stack: 1 }), look('Berry flames', { petal: 7, scheme: 3, fold: 12, rings: 3, middle: 4, detail: 0, edge: 5, fat: 110 }), look('Snow lace', { look: 2, mode: 1, petal: 8, alt: 2, scheme: 9, fold: 6, rings: 3, dia: 85, middle: 11, edge: 3, detail: 0, thick: 2.5, rimW: 2 })
        ],
        cats: [
          { key: 'look', label: 'Surface', items: LOOKS, view: [18, 48] }, { key: 'petal', label: 'Petals', items: PETALS, with: { rings: 2, hub: 14, fold: 7, detail: 0, fat: 76 } }, { key: 'alt', label: 'Every other ring', items: ALTS, with: { rings: 3, fold: 7, detail: 0, petal: 0, fat: 80 } }, { key: 'detail', label: 'On the petals', items: DETAILS, with: { rings: 2, fold: 6, petal: 3 } },
          { key: 'middle', label: 'In the middle', items: MIDDLES, only: /^(hub|sign)$/, with: { hub: 20 } }, { key: 'edge', label: 'Edge', items: EDGES, with: { rings: 2, rimW: 6 } }, { key: 'scheme', label: 'Colours together', items: SCHEMES }, { key: 'mode', label: 'Use as', items: MODES, with: { edge: 1 } },
          { key: 'stack', label: 'Layers', items: STACKS, view: [20, 24], with: { layer: 2, rings: 3 }, show: function (p) { return p.look === 0; } }
        ],
        paints: [['Plate', 'cPlate'], ['Petals 1', 'cA'], ['Petals 2', 'cB'], ['Petals 3', 'cC'], ['Middle', 'cHub']], own: function (p, k) { return SCHEME_OWN[Math.round(p.scheme)][['cPlate', 'cA', 'cB', 'cC', 'cHub'].indexOf(k)]; },
        react: { petal: ['spin', /ring/, ['leaf']], middle: ['pop', /hub/, ['heart']], scheme: ['swell', null, ['spark']], look: ['hop', null, ['spark']] },
        tap: dance, tick: turnRings,
        surprise: function () { return { mode: 0, look: Math.random() < 0.3 ? 1 : 0, fold: 6 + Math.floor(Math.random() * 9), rings: 2 + Math.floor(Math.random() * 3), growth: 0, hub: 10 + Math.floor(Math.random() * 9) }; }
      });
