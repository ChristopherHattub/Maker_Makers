      // -----------------------------------------------------------------------
      // Macarons & Cookies: macarons, chocolate chip cookies, cream sandwich cookies and iced sugar cookies
      // -----------------------------------------------------------------------
      var COOKIE_PALETTE = foodPalette([
        ['Cookie Dough', '#d8a065'], ['Chocolate Chip', '#4a2a17'], ['Pistachio', '#b9dca0'], ['Rose', '#f7b3c8'],
        ['Lavender', '#cdb8ef'], ['Vanilla Cream', '#fffaf0'], ['Cocoa Wafer', '#3a2418'], ['Royal Icing', '#9fd4f3']
      ]);
      var MAC_COLORS = ['#f7b3c8', '#b9dca0', '#cdb8ef', '#fbd38d', '#f8f1e4', '#8fc9ef'];

      // Outline of a cut-out cookie: 0 round, 1 heart, 2 star, 3 flower, 4 gingerbread person.
      function cookieOutline(kind, R) {
        var out = [], i, n = 96;
        for (i = 0; i < n; i++) {
          var a = (i / n) * TAU, r = R;
          if (kind === 2) { var f = Math.abs(((a / TAU) * 5 + 0.25) % 1 - 0.5) * 2; r = R * (0.55 + 0.45 * Math.pow(f, 1.6)); }
          if (kind === 3) r = R * (0.8 + 0.2 * Math.cos(a * 6));
          out.push([Math.cos(a) * r, Math.sin(a) * r]);
        }
        if (kind === 1) { // heart, pointing down the z axis
          out = [];
          for (i = 0; i < n; i++) { var t = (i / n) * TAU, x = 16 * Math.pow(Math.sin(t), 3), y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t); out.push([x * R / 17, (y + 2) * R / 17]); }
        }
        if (kind === 4) { // gingerbread person built from round parts, traced as one outline
          out = [];
          var parts = [[0, 0.68, 0.27], [0, 0.12, 0.33], [0, -0.18, 0.3], [-0.4, 0.26, 0.17], [0.4, 0.26, 0.17], [-0.64, 0.3, 0.15], [0.64, 0.3, 0.15], [-0.2, -0.48, 0.19], [0.2, -0.48, 0.19], [-0.3, -0.8, 0.17], [0.3, -0.8, 0.17]];
          for (i = 0; i < 180; i++) {
            var a2 = (i / 180) * TAU, best = 0;
            parts.forEach(function (q) { // furthest hit of the ray from the centre on any part circle
              var dx = Math.cos(a2), dy = Math.sin(a2), b = dx * q[0] + dy * q[1], c = q[0] * q[0] + q[1] * q[1] - q[2] * q[2], disc = b * b - c;
              if (disc >= 0) best = Math.max(best, b + Math.sqrt(disc));
            });
            out.push([Math.cos(a2) * best * R, Math.sin(a2) * best * R]);
          }
        }
        return out;
      }
      function inPoly(poly, x, y) {
        var c = false;
        for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) { var a = poly[i], b = poly[j]; if ((a[1] > y) !== (b[1] > y) && x < a[0] + ((y - a[1]) * (b[0] - a[0])) / (b[1] - a[1])) c = !c; }
        return c;
      }
      function insetPoly(poly, d) { // true inset of a star-shaped outline: walk out along each point's ray while still d from the edge
        if (d <= 0) return poly;
        function edgeDist(x, y) {
          var best = 1e9;
          for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
            var a = poly[j], b = poly[i], ex = b[0] - a[0], ey = b[1] - a[1], l2 = ex * ex + ey * ey || 1;
            var t = Math.max(0, Math.min(1, ((x - a[0]) * ex + (y - a[1]) * ey) / l2)), dx = x - a[0] - t * ex, dy = y - a[1] - t * ey;
            best = Math.min(best, dx * dx + dy * dy);
          }
          return Math.sqrt(best);
        }
        return poly.map(function (q) {
          var L = Math.hypot(q[0], q[1]) || 1, ux = q[0] / L, uy = q[1] / L, r = 0, st = L / 60;
          while (r + st < L && edgeDist(ux * (r + st), uy * (r + st)) >= d) r += st;
          for (var k = 0; k < 5; k++) { st /= 2; if (edgeDist(ux * (r + st), uy * (r + st)) >= d) r += st; }
          return [ux * r, uy * r];
        });
      }

      function buildCookie(p, api) {
        var sc = new Scene(), kind = Math.round(p.cookie), D = p.size, R = D / 2, sz = D / 50, i;
        var rnd = foodRng(p.seed), col = MAC_COLORS[Math.round(p.flavor)];
        if (kind === 3) { // iced sugar cookie: crisp flat layers
          var shape = Math.round(p.shape), out = cookieOutline(shape, R), th = 5 * sz * p.thick, it = 1.4 * sz;
          sc.add('cookie', 'b', flatShape(out, 0, 0, 0, 0, th, 1.2 * sz), '#e9c48a');
          if (p.icing > 0) {
            var inner = insetPoly(out, 2.4 * sz * p.icing);
            sc.add('icing', 'b', flatShape(inner, 0, 0, 0, th - 0.4, it + 0.4, 0.5), '#9fd4f3');
            // piped border just inside the icing edge
            if (p.piping > 0) {
              var pipe = insetPoly(out, 2.4 * sz * p.icing + 1.4 * sz).map(function (q) { return [q[0], th + it * 0.45, q[1], 0.95 * sz]; });
              pipe.push(pipe[0].slice());
              // keep only the stretches that stay on the icing (deep notches, like a gingerbread armpit, are skipped)
              var safe = insetPoly(inner, 0.4 * sz), run = [];
              pipe.forEach(function (q, k) {
                var ok = inPoly(safe, q[0], q[2]);
                if (ok) run.push(q);
                if ((!ok || k === pipe.length - 1) && run.length > 3) { sc.add('piping', 'b', sweep(run, { seg: 10, per: 1, floor: 0 }), '#fffaf0'); }
                if (!ok) run = [];
              });
            }
            var ns = Math.round(p.sprinkles), cols = ['#f472b6', '#fde047', '#a78bfa'];
            var spr = insetPoly(inner, 2.5 * sz);
            for (i = 0; i < ns; i++) {
              var a = rnd() * TAU, rr = Math.sqrt(rnd()) * R * 0.62, x = Math.cos(a) * rr, z = Math.sin(a) * rr;
              if (!inPoly(spr, x, z)) continue;
              sc.add('sprinkles' + (i % 3 + 1), 'b', foodCapsule({ p: [x, th + it, z], n: [0, 1, 0] }, 3 * sz, 0.7 * sz, rnd() * TAU, 0.5), cols[i % 3]);
            }
          }
          if (shape === 4 && p.icing > 0) { // gingerbread face buttons
            [[0, 0.68 * R], [0, 0.18 * R], [0, -0.08 * R]].forEach(function (q, k) {
              // a dot sits on the icing where there is icing under it, else straight on the cookie
              var onTop = function (x, z) { return inPoly(insetPoly(inner, 2 * sz), x, z) ? th + it : th; };
              if (k === 0) [-1, 1].forEach(function (s) { var ex = s * R * 0.1, ez = q[1] + R * 0.04; sc.add('piping', 'b', foodDot({ p: [ex, onTop(ex, ez), ez], n: [0, 1, 0] }, 1.4 * sz, 50, 0.6), '#fffaf0'); });
              else sc.add('buttons', 'b', foodDot({ p: [0, onTop(0, q[1]), q[1]], n: [0, 1, 0] }, 2 * sz, 50, 0.6), '#f472b6');
            });
          }
          return sc.entries();
        }
        var S = new Sculpt(clamp(D / 62, 0.55, 1.2)).useEdits(api), y = 0;
        if (kind === 0) { // macaron: two domed shells with ruffled feet around a filling
          var sh = 6.5 * sz * p.thick, fh = 4.5 * sz * p.fillH, ft = 2 * sz;
          S.piece('bottom');
          S.puck('shell', [0, -1, 0], R * 0.95, R * 0.95, sh + 1, sh * 0.55, col, 1);
          S.torus('feet', [0, sh - ft * 0.2, 0], R * 0.93, ft * 0.9, ft * 0.8, col, 0.5, function (a) { return 0.7 * sz * Math.sin(a * 37) + 0.5 * sz * Math.sin(a * 23 + 1); });
          S.relief([-R - 2, sh - ft * 1.5, -R - 2], [R + 2, sh + ft * 0.5, R + 2], function (x, yy, z) { return -0.5 * sz * grainBump(x, yy, z, 1.6 * sz); });
          y = sh;
          S.piece('filling');
          S.puck('filling', [0, y - 0.5, 0], R * 0.87, R * 0.87, fh + 1, Math.min(fh * 0.45, 2.2 * sz), Math.round(p.flavor) === 4 ? '#7b4a2e' : '#fffaf0', 0.5);
          y += fh;
          S.piece('top');
          S.torus('feet', [0, y + ft * 0.3, 0], R * 0.93, ft * 0.9, ft * 0.8, col, 0.5, function (a) { return 0.7 * sz * Math.sin(a * 41 + 2) + 0.5 * sz * Math.sin(a * 19); });
          S.relief([-R - 2, y - ft * 0.5, -R - 2], [R + 2, y + ft * 1.5, R + 2], function (x, yy, z) { return -0.5 * sz * grainBump(x, yy, z, 1.6 * sz); });
          var ty = y + ft * 0.3;
          S.sdf('shell', [-R - 2, ty - 1, -R - 2], [R + 2, ty + sh * 1.5, R + 2], function (x, yy, z) { return Math.max(ellDist(Math.hypot(x, z), Math.max(yy - ty - sh * 0.3, 0), R * 0.96, sh * 0.8), ty - yy); }, col, 1);
          if (p.bite > 0) foodBite(S, [R * 0.95, y, R * 0.2], [-1, 0, -0.2], 13 * sz * p.bite, 2, '#fffaf0');
        } else if (kind === 1) { // chocolate chip cookie: a craggy, bumpy disc with chips
          var ch = 8 * sz * p.thick;
          S.piece('cookie');
          S.sdf('cookie', [-R - 3, -1, -R - 3], [R + 3, ch + 2, R + 3], function (x, yy, z) {
            var a = Math.atan2(z, x), r = Math.hypot(x, z), e = R * (1 + 0.04 * Math.sin(a * 5 + p.seed) + 0.03 * Math.sin(a * 11 + 2 * p.seed) + 0.02 * Math.sin(a * 23));
            var top = ch * (0.75 + 0.25 * Math.sqrt(Math.max(0, 1 - Math.pow(r / e, 2))));
            return ellDist(Math.max(r - e * 0.7, 0), Math.max(yy - top * 0.45, 0) + Math.min(yy, 0), e * 0.3, top * 0.55) * 0.9 + Math.max(0, r - e) * 0.2;
          }, '#d8a065', 1);
          S.relief([-R - 3, ch * 0.3, -R - 3], [R + 3, ch + 3, R + 3], function (x, yy, z) { return -1.4 * sz * grainBump(x * 0.6, 0, z * 0.6, 7 * sz) + 0.5 * sz * grainBump(x * 1.7, yy, z * 1.7, 3); });
          var bites = p.bite > 0 ? foodBite(S, [R * 0.98, ch * 0.5, R * 0.15], [-1, 0, -0.15], 16 * sz * p.bite, 3, '#e7b77c') : null;
        } else { // cream sandwich cookie: two pressed wafers around a thick cream layer
          var wt = 4.5 * sz * p.thick, ct = 4 * sz * p.fillH;
          var emboss = function (x, z) {
            var a = Math.atan2(z, x), r = Math.hypot(x, z) / R;
            var petals = Math.abs(Math.cos(a * 6)) > 0.75 && r > 0.25 && r < 0.72 ? 1 : 0, ring = Math.abs(r - 0.82) < 0.04 ? 1 : 0, dots = Math.abs(Math.cos(a * 24)) > 0.85 && r > 0.88 && r < 0.95 ? 1 : 0, mid = r < 0.16 ? 1 : 0;
            return Math.max(petals, ring, dots, mid);
          };
          S.piece('bottom');
          S.puck('wafer', [0, -1, 0], R, R, wt + 1, 1 * sz, '#3a2418', 0.4, function (a) { return 0.012 * Math.cos(a * 32); });
          S.piece('cream');
          S.puck('cream', [0, wt - 0.4, 0], R * 0.93, R * 0.93, ct + 0.8, ct * 0.35, '#fffaf0', 0.4);
          S.piece('top');
          S.puck('wafer', [0, wt + ct - 0.4, 0], R, R, wt + 0.4, 1 * sz, '#3a2418', 0.4, function (a) { return 0.012 * Math.cos(a * 32); });
          var topY = wt * 2 + ct - 0.4 - 0.4;
          S.relief([-R - 2, topY - 1.6, -R - 2], [R + 2, topY + 2, R + 2], function (x, yy, z) { return yy > topY - 0.8 ? 0.7 * sz * emboss(x, z) : 0; });
          if (p.bite > 0) foodBite(S, [R * 0.96, topY * 0.5, 0], [-1, 0, 0], 13 * sz * p.bite, 2);
        }
        S.run();
        S.addTo(sc);
        if (kind === 1) { // chocolate chips on top and around the edge
          foodScatter(S, { n: Math.round(p.chips), seed: p.seed * 3 + 5, lo: [-R, -R], hi: [R, R], top: 60, minUp: 0.55, gap: 4 * sz, keep: function (q) { return foodClearOfBite(bites, q, 3 * sz); } })
            .forEach(function (h, k) { sc.add('chips', 'b', k % 3 ? foodDot(h, (1.8 + h.r2 * 1.2) * sz, 52, 1) : foodCapsule(h, 3.6 * sz, 1.3 * sz, h.r * TAU, 0.4), '#4a2a17'); });
        }
        return finishSculpt(sc, 1, S);
      }

      var COOKIE_PARAMS = [
        { group: 'Cookie', key: 'cookie', label: 'Cookie', unit: '', min: 0, max: 3, step: 1, value: 0, options: ['Macaron', 'Chocolate chip cookie', 'Cream sandwich cookie', 'Iced sugar cookie'] },
        { group: 'Cookie', key: 'size', label: 'Diameter', unit: ' mm', min: 30, max: 110, step: 1, value: 50 },
        { group: 'Cookie', key: 'thick', label: 'Thickness', unit: '×', min: 0.6, max: 1.6, step: 0.05, value: 1 },
        { group: 'Cookie', key: 'flavor', label: 'Macaron flavour', unit: '', min: 0, max: 5, step: 1, value: 0, options: ['Rose', 'Pistachio', 'Lavender', 'Salted caramel', 'Vanilla', 'Blueberry'], showIf: function (q) { return q.cookie === 0; } },
        { group: 'Cookie', key: 'fillH', label: 'Filling thickness', unit: '×', min: 0.5, max: 1.8, step: 0.05, value: 1, showIf: function (q) { return q.cookie === 0 || q.cookie === 2; } },
        { group: 'Cookie', key: 'chips', label: 'Chocolate chips', unit: '', min: 0, max: 40, step: 1, value: 16, slider: true, showIf: function (q) { return q.cookie === 1; } },
        { group: 'Cookie', key: 'bite', label: 'Bite taken', unit: '×', min: 0, max: 1.3, step: 0.05, value: 0, showIf: function (q) { return q.cookie <= 2; } },
        { group: 'Sugar cookie', key: 'shape', label: 'Shape', unit: '', min: 0, max: 4, step: 1, value: 1, options: ['Round', 'Heart', 'Star', 'Flower', 'Gingerbread person'], showIf: function (q) { return q.cookie === 3; } },
        { group: 'Sugar cookie', key: 'icing', label: 'Icing (0 = none)', unit: '×', min: 0, max: 2, step: 0.05, value: 1, showIf: function (q) { return q.cookie === 3; } },
        { group: 'Sugar cookie', key: 'piping', label: 'Piped border', unit: '', min: 0, max: 1, step: 1, value: 1, options: ['Off', 'On'], showIf: function (q) { return q.cookie === 3; } },
        { group: 'Sugar cookie', key: 'sprinkles', label: 'Sprinkles', unit: '', min: 0, max: 60, step: 1, value: 18, showIf: function (q) { return q.cookie === 3; } },
        { group: 'Sugar cookie', key: 'seed', label: 'Shuffle', unit: '', min: 1, max: 40, step: 1, value: 3, slider: true }
      ];

      window.MM_GENERATOR = {
        code: 'MM-148',
        category: 'FOOD // COOKIES',
        title: 'Macarons & Cookies',
        fileName: 'Cookie',
        defaultColor: '#d8a065',
        palette: COOKIE_PALETTE,
        partNames: { shell: 'Shells', feet: 'Ruffled feet', filling: 'Filling', flesh: 'Bitten filling', cookie: 'Cookie', chips: 'Chocolate chips', wafer: 'Wafers', cream: 'Cream', icing: 'Icing', piping: 'Piping', buttons: 'Buttons', sprinkles1: 'Pink sprinkles', sprinkles2: 'Yellow sprinkles', sprinkles3: 'Purple sprinkles' },
        parameters: COOKIE_PARAMS,
        presets: makePresets(COOKIE_PARAMS, [
          ['Default rose macaron', {}],
          ['Pistachio macaron, bitten', { flavor: 1, bite: 1 }],
          ['Chocolate chip cookie', { cookie: 1, size: 70 }],
          ['Bitten chocolate chip', { cookie: 1, size: 70, bite: 1, chips: 20 }],
          ['Cream sandwich cookie', { cookie: 2 }],
          ['Iced heart cookie', { cookie: 3, shape: 1, size: 70 }],
          ['Star cookie', { cookie: 3, shape: 2, size: 75, sprinkles: 24 }],
          ['Gingerbread person', { cookie: 3, shape: 4, size: 90, sprinkles: 0 }]
        ]),
        sculpt: sculptModule([{ id: 'bottom', label: 'Bottom', section: 'Cookie' }, { id: 'filling', label: 'Filling', section: 'Cookie' }, { id: 'cream', label: 'Cream', section: 'Cookie' }, { id: 'top', label: 'Top', section: 'Cookie' }, { id: 'cookie', label: 'Cookie', section: 'Cookie' }]),
        build: buildCookie
      };
