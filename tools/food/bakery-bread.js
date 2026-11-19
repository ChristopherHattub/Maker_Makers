      // -----------------------------------------------------------------------
      // Bakery Bread: croissant, pretzel, baguette, round loaf, cinnamon roll or pull-apart rolls, with a
      // darker baked top, score cuts showing the crumb, flour dusting and seed or salt toppings
      // -----------------------------------------------------------------------
      var BREAD_PALETTE = foodPalette([
        ['Golden Crust', '#d99a4e'], ['Pale Dough', '#f0cf8f'], ['Dark Bake', '#8a4a1c'], ['Crumb Cream', '#f3dfb4'],
        ['Icing White', '#fffaf0'], ['Cinnamon', '#7b3f1d'], ['Sesame', '#f1deb0'], ['Poppy Seed', '#2b2b33']
      ]);
      function breadMix(a, b, t) {
        var A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16), out = '#';
        [16, 8, 0].forEach(function (s) { var v = Math.round(lerp((A >> s) & 255, (B >> s) & 255, clamp(t, 0, 1))); out += (v < 16 ? '0' : '') + v.toString(16); });
        return out;
      }
      // ellipsoid distance (same estimate as Sculpt.ell) for local offsets a, b, e and radii rx, ry, rz
      function breadEllD(a, b, e, rx, ry, rz) {
        var u = a / rx, v = b / ry, w = e / rz, k0 = Math.sqrt(u * u + v * v + w * w);
        if (k0 < 1e-4) return -Math.min(rx, ry, rz);
        var k1 = Math.sqrt(u * u / (rx * rx) + v * v / (ry * ry) + w * w / (rz * rz));
        return Math.max(k0 * (k0 - 1) / k1, -Math.max(rx, ry, rz));
      }
      // ellipsoid turned about the up axis by yaw (its rx axis points along [cos yaw, 0, sin yaw])
      function breadEll(S, name, c, r, yaw, color, k) {
        var cs = Math.cos(yaw), sn = Math.sin(yaw), m = Math.max(r[0], r[2]) + 1;
        return S.sdf(name, [c[0] - m, c[1] - r[1], c[2] - m], [c[0] + m, c[1] + r[1], c[2] + m], function (x, y, z) {
          var dx = x - c[0], dz = z - c[2];
          return breadEllD(dx * cs + dz * sn, y - c[1], -dx * sn + dz * cs, r[0], r[1], r[2]);
        }, color, k);
      }
      // distance in plan from (x, z) to a polyline [[x, z], ...]
      function breadSegD(pts, x, z) {
        var best = 1e9;
        for (var i = 0; i < pts.length - 1; i++) {
          var a = pts[i], b = pts[i + 1], ex = b[0] - a[0], ez = b[1] - a[1], t = clamp(((x - a[0]) * ex + (z - a[1]) * ez) / ((ex * ex + ez * ez) || 1), 0, 1);
          best = Math.min(best, Math.hypot(x - a[0] - ex * t, z - a[1] - ez * t));
        }
        return best;
      }

      function buildBread(p, api) {
        var sc = new Scene(), kind = Math.round(p.bread), D = p.size, sz = D / 100, i, k;
        var S = new Sculpt(clamp(D / 85, 0.7, 1.5)).useEdits(api), rnd = foodRng(p.seed);
        var dark = kind === 1, crumb = '#f3dfb4';
        var dough = dark ? breadMix('#d59a58', '#a86a35', p.bake) : breadMix('#f2d49b', '#d39a55', p.bake * 0.8);
        var crust = dark ? breadMix('#9a5420', '#4a230c', p.bake) : breadMix('#e8b468', '#7a3f16', p.bake);
        var late = [], crustLevel = null, lo = [-D, -1, -D], hi = [D, D, D], flourTop = null, scores = [], gw = 1.7 * sz * p.score;
        S.piece('bread');

        if (kind === 0) { // croissant: a crescent of rolled layers, biggest in the middle
          var phi = 0.12 + p.curve * 1.65, Ra = (D / 2) / Math.sin(phi), N = Math.round(p.lobes), Rm = D * 0.19;
          var at = function (t) { var a = phi * (2 * t - 1); return [Ra * Math.sin(a), Ra * Math.cos(a) - Ra * Math.cos(phi) - Ra * (1 - Math.cos(phi)) / 2, a]; };
          var rr = function (t) { return Rm * (0.22 + 0.78 * Math.pow(Math.sin(Math.PI * t), 0.8)); };
          var up = function (t) { return rr(t) * 0.86 * p.puff; };
          var core = [];
          for (i = 0; i <= 16; i++) { var t0 = i / 16, q0 = at(t0); core.push([q0[0], up(t0) * 0.5, q0[1], Math.min(rr(t0), up(t0)) * 0.8]); }
          S.path('bread', core, dough, 2);
          var segLen = (2 * phi * Ra) / N;
          for (i = 0; i < N; i++) {
            var t = (i + 0.5) / N, q = at(t), ry = up(t);
            breadEll(S, 'bread', [q[0], ry * 0.62, q[1]], [segLen * 0.62 + rr(t) * 0.12, ry, rr(t) * 1.02], -q[2], dough, 1.1);
          }
          crustLevel = function (x, z) {
            var a = Math.atan2(x, z + Ra * Math.cos(phi) + Ra * (1 - Math.cos(phi)) / 2), t = clamp((a / phi + 1) / 2, 0, 1);
            return up(t) * 0.95;
          };
        } else if (kind === 1) { // soft pretzel: one rope, twisted once, ends resting on the loop
          var rope = D * 0.07 * p.rope, PZ = [
            [-0.47, 0.06, 0.75, 0.9], [-0.24, -0.18, 0.9, 0.85], [0, -0.33, 1, 0.9], [0.16, -0.44, 1.05, 0.72], [0.31, -0.4, 1.05, 0.72], [0.45, -0.2, 1, 0.72], [0.49, 0.05, 1.05, 0.72],
            [0.42, 0.28, 1.15, 0.72], [0.24, 0.39, 1.25, 0.72], [0.07, 0.33, 1.25, 0.72], [0, 0.28, 1.25, 0.72], [-0.07, 0.33, 1.25, 0.72], [-0.24, 0.39, 1.25, 0.72],
            [-0.42, 0.28, 1.15, 0.72], [-0.49, 0.05, 1.05, 0.72], [-0.45, -0.2, 1, 0.72], [-0.31, -0.4, 1.05, 0.72], [-0.16, -0.44, 1.05, 0.85], [0, -0.33, 1, 1.45], [0.24, -0.18, 0.9, 0.85], [0.47, 0.06, 0.75, 0.9]
          ];
          S.path('bread', PZ.map(function (q) { var r = rope * q[2]; return [q[0] * D, r * q[3], q[1] * D * 0.9, r]; }), dough, 1.5, 5);
          crustLevel = function () { return rope * 0.75; };
        } else if (kind === 2) { // baguette: a long tapered loaf with diagonal score cuts
          var L = D, W = D * 0.17 * p.width, H = W * 0.82 * p.puff, cyb = H * 0.38;
          var prof = function (x) { var u = Math.min(1, Math.abs(x) / (L / 2)); return Math.pow(Math.max(0, 1 - Math.pow(u, 3)), 0.5); };
          var base = function (x, y, z) { var f = Math.max(prof(x), 0.08); return ellDist(Math.abs(z), y - cyb, W / 2 * f, H / 2 * f) + Math.max(0, Math.abs(x) - L / 2); };
          S.sdf('bread', [-L / 2 - 2, -1, -W / 2 - 2], [L / 2 + 2, cyb + H / 2 + 2, W / 2 + 2], base, dough, 2);
          var ns = Math.round(p.scores), span = L * 0.74, len = (span / ns) * 1.35;
          for (i = 0; i < ns; i++) {
            var xs = -span / 2 + (i + 0.5) * (span / ns), ytop = cyb + H / 2 * prof(xs);
            scores.push({ c: [xs, ytop + gw * 0.25, 0], r: [len / 2, gw * 1.1, gw], yaw: 0.32 });
          }
          crustLevel = function (x) { return cyb + H * 0.12 * prof(x); };
          flourTop = function (x) { return cyb + H * 0.3 * prof(x); };
        } else if (kind === 3) { // round loaf (boule) with a scored pattern and flour
          var Rb = D / 2, Hb = D * 0.36 * p.puff, cyl = Hb * 0.22;
          var ys = function (x, z) { var u = Math.hypot(x, z) / Rb; return cyl + Hb * Math.sqrt(Math.max(0, 1 - u * u)); };
          S.sdf('bread', [-Rb - 2, -1, -Rb - 2], [Rb + 2, cyl + Hb + 2, Rb + 2], function (x, y, z) { return ellDist(Math.hypot(x, z), y - cyl, Rb, Hb); }, dough, 2);
          var R6 = Rb * 0.62, lines = [], pat = Math.round(p.pattern);
          if (pat === 0) lines = [[[-R6, 0], [R6, 0]], [[0, -R6], [0, R6]]];
          else if (pat === 1) lines = [[[-R6, -R6 * 0.45], [R6, -R6 * 0.45]], [[-R6, R6 * 0.45], [R6, R6 * 0.45]], [[-R6 * 0.45, -R6], [-R6 * 0.45, R6]], [[R6 * 0.45, -R6], [R6 * 0.45, R6]]];
          else if (pat === 2) {
            lines = [[[0, -R6 * 1.05], [0, R6 * 1.05]]];
            for (k = 0; k < 4; k++) { var zk = -R6 * 0.55 + k * R6 * 0.42; [-1, 1].forEach(function (s) { lines.push([[s * gw * 1.2, zk], [s * R6 * 0.55, zk + R6 * 0.32]]); }); }
          } else { var ring = []; for (k = 0; k <= 48; k++) ring.push([Math.cos(k / 48 * TAU) * R6 * 0.75, Math.sin(k / 48 * TAU) * R6 * 0.75]); lines = [ring]; }
          lines.forEach(function (ln) {
            var pts = [], steps = 10;
            for (var a = 0; a < ln.length - 1; a++) for (var b = 0; b <= steps; b++) {
              if (b === steps && a < ln.length - 2) continue;
              var x = lerp(ln[a][0], ln[a + 1][0], b / steps), z = lerp(ln[a][1], ln[a + 1][1], b / steps);
              pts.push([x, ys(x, z) + gw * 0.35, z, gw]);
            }
            scores.push({ path: pts, plan: ln });
          });
          crustLevel = function (x, z) { return Math.max(cyl, ys(x, z) * 0.62); };
          flourTop = function (x, z) { return ys(x, z) * 0.7; };
        } else if (kind === 4) { // cinnamon roll: a spiral of dough, cinnamon in the grooves, optional icing
          var Rc = D / 2, Hc = D * 0.36 * p.puff, rd = Hc * 0.4, coils = p.coils, pitch = Rc / (coils + 0.35);
          var roll = function (x, y, z) {
            var e = Math.hypot(x, z) - Rc, v = Math.abs(y - Hc / 2 + 0.5) - Hc / 2 - 0.5, qx = e + rd, qy = v + rd;
            return Math.min(Math.max(qx, qy), 0) + Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - rd;
          };
          var groove = function (x, z) { // plan distance to the spiral seam
            var r = Math.hypot(x, z), th = Math.atan2(z, x), ph = (r / pitch - th / TAU) % 1;
            ph = ph < 0 ? ph + 1 : ph;
            return Math.min(ph, 1 - ph) * pitch + (r < pitch * 0.4 ? 99 : 0);
          };
          S.sdf('bread', [-Rc - 2, -1, -Rc - 2], [Rc + 2, Hc + 2, Rc + 2], roll, dough, 2);
          var gwc = 1.2 * sz * p.score, A = Math.min(pitch * 0.32, 3.2 * sz);
          // each turn of dough is a rounded rope: the surface dips to the seam between turns
          S.relief([-Rc - 2, Hc * 0.5, -Rc - 2], [Rc + 2, Hc + 2, Rc + 2], function (x, y, z) {
            var d = Math.min(groove(x, z), pitch / 2), u = 1 - (2 * d) / pitch;
            return A * (1 - Math.sqrt(Math.max(0, 1 - u * u))) * smooth((y - Hc * 0.5) / (Hc * 0.3));
          });
          crustLevel = function () { return Hc * 0.82; };
          var icing = Math.round(p.icing);
          S.paintFn('cinnamon', [-Rc - 2, Hc * 0.72, -Rc - 2], [Rc + 2, Hc + 2, Rc + 2], function (x, y, z) { return Math.max(groove(x, z) - gwc * 1.1, Math.hypot(x, z) - (Rc - rd * 0.6)); }, breadMix('#9a5228', '#5a2a10', p.bake));
          if (icing === 2) late.push(function () {
            S.piece('icing', 'bread');
            var drips = [];
            for (i = 0; i < Math.round(p.drips); i++) drips.push({ a: (i + 0.3 + rnd() * 0.4) / Math.max(1, Math.round(p.drips)) * TAU, w: 0.18 + rnd() * 0.14, l: 0.5 + rnd() * 0.5 });
            var dripAt = function (th) { var best = 0; drips.forEach(function (d) { var da = Math.atan2(Math.sin(th - d.a), Math.cos(th - d.a)) / d.w; if (Math.abs(da) < 1) best = Math.max(best, d.l * Math.pow(Math.cos(da * Math.PI / 2), 0.7)); }); return best; };
            S.sdf('icing', [-Rc - 4, Hc * 0.2, -Rc - 4], [Rc + 4, Hc + 4, Rc + 4], function (x, y, z) {
              return Math.max(roll(x, y, z) - 1.3 * sz * p.icingT, Hc * 0.86 - dripAt(Math.atan2(z, x)) * Hc * 0.45 - y);
            }, '#fffaf0', 0.5);
          });
        } else { // pull-apart rolls: a tray of buns baked into one
          var lay = [[2, 2], [3, 2], [3, 3], [4, 3]][Math.round(p.layout)], nx = lay[0], nz = lay[1], b = D / (2 * nx) * 1.06, ryb = b * 0.9 * p.puff;
          for (i = 0; i < nx; i++) for (k = 0; k < nz; k++) {
            var bx = (i - (nx - 1) / 2) * b * 1.85, bz = (k - (nz - 1) / 2) * b * 1.85;
            S.ell('bread', [bx + (rnd() - 0.5) * b * 0.06, ryb * 0.6, bz + (rnd() - 0.5) * b * 0.06], [b * (1 + (rnd() - 0.5) * 0.06), ryb, b], dough, 2.5);
          }
          S.box('bread', [0, ryb * 0.2, 0], [(nx - 1) / 2 * b * 1.85, ryb * 0.45, (nz - 1) / 2 * b * 1.85], ryb * 0.3, dough, 2);
          crustLevel = function () { return ryb * 1.05; };
          flourTop = function () { return ryb * 1.2; };
        }

        // score cuts (baguette and round loaf): carved grooves with the crumb showing inside
        scores.forEach(function (s) {
          if (s.path) S.path(null, s.path, null, 0.6, 3).carve(0.6);
          else breadEll(S, null, s.c, s.r, s.yaw, null, 0.6).carve(0.6);
        });
        if (crustLevel) S.paintFn('crust', lo, hi, function (x, y, z) { return crustLevel(x, z) - y; }, crust);
        if (flourTop && p.flour > 0) S.paintFn('flour', lo, hi, function (x, y, z) {
          return Math.max(flourTop(x, z) - y, (1 - p.flour * 0.55) - grainBump(x, 0, z, 5 * sz));
        }, '#f6f0e4');
        if (scores.length) S.paintFn('crumb', lo, hi, function (x, y, z) {
          var best = 1e9;
          scores.forEach(function (s) {
            if (s.plan) best = Math.min(best, breadSegD(s.plan, x, z) - gw * 1.25);
            else { var cs = Math.cos(s.yaw), sn = Math.sin(s.yaw), dx = x - s.c[0], dz = z - s.c[2]; best = Math.min(best, breadEllD(dx * cs + dz * sn, y - s.c[1], -dx * sn + dz * cs, s.r[0] + 0.8, s.r[1] + 0.8, s.r[2] + 0.8)); }
          });
          return best;
        }, crumb);
        late.forEach(function (f) { f(); }); // shapes that must keep their own colour (icing) go after the paints
        S.run();
        S.addTo(sc);

        // toppings on the upper surface: coarse salt, sesame, poppy seeds or sugar pearls
        var top = Math.round(p.topping), nTop = Math.round(p.count);
        if (top > 0 && nTop > 0) {
          var tCol = ['', '#ffffff', '#f1deb0', '#2b2b33', '#fffaf0'][top], tName = ['', 'salt', 'sesame', 'poppy', 'pearls'][top];
          foodScatter(S, { n: nTop, seed: p.seed * 5 + 1, lo: [-D * 0.6, -D * 0.6], hi: [D * 0.6, D * 0.6], top: D * 1.5, minUp: 0.62, gap: top === 3 ? 1.4 * sz + 0.6 : 2.2 * sz + 1,
            keep: function (q) { return !crustLevel || q[1] > crustLevel(q[0], q[2]) * 0.9; } })
            .forEach(function (h) {
              var tris = top === 2 ? foodCapsule(h, Math.max(2.4, 2.6 * sz), Math.max(0.75, 0.8 * sz), h.r * TAU, 0.5)
                : top === 1 ? foodDot(h, Math.max(1.1, 1.3 * sz) * (0.8 + h.r2 * 0.5), 52, 0.6)
                : top === 3 ? foodDot(h, 0.9, 55, 0.5)
                : foodDot(h, Math.max(1.4, 1.8 * sz), 55, 0.7);
              sc.add(tName, 'b', tris, tCol);
            });
        }
        if (kind === 4 && Math.round(p.icing) === 1) { // icing drizzle in zigzags across the roll
          var Rd = D / 2 * 0.9;
          for (i = 0; i < 4; i++) {
            var pts = [], z0 = lerp(-Rd * 0.75, Rd * 0.75, (i + 0.5) / 4);
            var nj = Math.max(26, Math.ceil(2 * Rd / 1.6));
            for (var j = 0; j <= nj; j++) {
              var x = lerp(-Rd, Rd, j / nj), z = z0 + Math.sin(j * 26 / nj * 1.4 + i) * Rd * 0.07, h = S.hit([x, D * 0.36 * p.puff + 12, z], [0, -1, 0]);
              if (!h || !isFinite(h.p[1]) || h.n[1] < 0.6 || h.p[1] < D * 0.36 * p.puff * 0.7) { if (pts.length > 2) sc.add('icing', 'b', sweep(pts, { seg: 8, per: 2, floor: 0 }), '#fffaf0'); pts = []; continue; }
              pts.push([h.p[0], h.p[1] - 0.25 * sz, h.p[2], 1.1 * sz * p.icingT]);
            }
            if (pts.length > 2) sc.add('icing', 'b', sweep(pts, { seg: 8, per: 2, floor: 0 }), '#fffaf0');
          }
        }
        return finishSculpt(sc, 1, S);
      }

      var BREAD_PARAMS = [
        { group: 'Bread', key: 'bread', label: 'Bread', unit: '', min: 0, max: 5, step: 1, value: 0, options: ['Croissant', 'Soft pretzel', 'Baguette', 'Round loaf (boule)', 'Cinnamon roll', 'Pull-apart rolls'] },
        { group: 'Bread', key: 'size', label: 'Size', unit: ' mm', min: 40, max: 200, step: 1, value: 110 },
        { group: 'Bread', key: 'puff', label: 'Rise', unit: '×', min: 0.7, max: 1.35, step: 0.01, value: 1 },
        { group: 'Bread', key: 'bake', label: 'Bake (light to dark)', unit: '', min: 0, max: 1, step: 0.05, value: 0.5 },
        { group: 'Shape', key: 'curve', label: 'Crescent curve', unit: '×', min: 0, max: 1, step: 0.05, value: 0.6, showIf: function (q) { return q.bread === 0; } },
        { group: 'Shape', key: 'lobes', label: 'Rolled layers', unit: '', min: 5, max: 11, step: 2, value: 7, slider: true, showIf: function (q) { return q.bread === 0; } },
        { group: 'Shape', key: 'rope', label: 'Rope thickness', unit: '×', min: 0.75, max: 1.4, step: 0.05, value: 1, showIf: function (q) { return q.bread === 1; } },
        { group: 'Shape', key: 'width', label: 'Loaf width', unit: '×', min: 0.7, max: 1.5, step: 0.05, value: 1, showIf: function (q) { return q.bread === 2; } },
        { group: 'Shape', key: 'scores', label: 'Score cuts', unit: '', min: 2, max: 8, step: 1, value: 5, slider: true, showIf: function (q) { return q.bread === 2; } },
        { group: 'Shape', key: 'pattern', label: 'Score pattern', unit: '', min: 0, max: 3, step: 1, value: 0, options: ['Cross', 'Square', 'Wheat leaf', 'Ring'], showIf: function (q) { return q.bread === 3; } },
        { group: 'Shape', key: 'score', label: 'Cut width', unit: '×', min: 0.6, max: 1.6, step: 0.05, value: 1, showIf: function (q) { return q.bread === 2 || q.bread === 3 || q.bread === 4; } },
        { group: 'Shape', key: 'coils', label: 'Spiral turns', unit: '', min: 2, max: 6, step: 0.5, value: 3.5, showIf: function (q) { return q.bread === 4; } },
        { group: 'Shape', key: 'layout', label: 'Rolls', unit: '', min: 0, max: 3, step: 1, value: 1, options: ['2 x 2', '3 x 2', '3 x 3', '4 x 3'], showIf: function (q) { return q.bread === 5; } },
        { group: 'Toppings', key: 'icing', label: 'Icing', unit: '', min: 0, max: 2, step: 1, value: 2, options: ['None', 'Drizzle', 'Glazed top'], showIf: function (q) { return q.bread === 4; } },
        { group: 'Toppings', key: 'icingT', label: 'Icing thickness', unit: '×', min: 0.7, max: 1.6, step: 0.05, value: 1, showIf: function (q) { return q.bread === 4 && q.icing > 0; } },
        { group: 'Toppings', key: 'drips', label: 'Icing drips', unit: '', min: 0, max: 12, step: 1, value: 7, slider: true, showIf: function (q) { return q.bread === 4 && q.icing === 2; } },
        { group: 'Toppings', key: 'flour', label: 'Flour dusting', unit: '×', min: 0, max: 1, step: 0.05, value: 0.5, showIf: function (q) { return q.bread === 2 || q.bread === 3 || q.bread === 5; } },
        { group: 'Toppings', key: 'topping', label: 'Topping', unit: '', min: 0, max: 4, step: 1, value: 0, options: ['None', 'Coarse salt', 'Sesame seeds', 'Poppy seeds', 'Sugar pearls'] },
        { group: 'Toppings', key: 'count', label: 'Topping amount', unit: '', min: 0, max: 220, step: 5, value: 60, showIf: function (q) { return q.topping > 0; } },
        { group: 'Toppings', key: 'seed', label: 'Shuffle', unit: '', min: 1, max: 40, step: 1, value: 3, slider: true }
      ];

      window.MM_GENERATOR = {
        code: 'MM-150',
        category: 'FOOD // BAKERY',
        title: 'Bakery Bread',
        fileName: 'Bread',
        defaultColor: '#d99a4e',
        palette: BREAD_PALETTE,
        partNames: { bread: 'Dough', crust: 'Baked crust', crumb: 'Crumb in the cuts', flour: 'Flour', cinnamon: 'Cinnamon', icing: 'Icing', salt: 'Salt', sesame: 'Sesame', poppy: 'Poppy seeds', pearls: 'Sugar pearls' },
        parameters: BREAD_PARAMS,
        presets: makePresets(BREAD_PARAMS, [
          ['Default butter croissant', {}],
          ['Soft pretzel with salt', { bread: 1, size: 110, bake: 0.6, topping: 1, count: 45 }],
          ['Baguette', { bread: 2, size: 180, scores: 5, flour: 0.35 }],
          ['Sourdough boule (cross)', { bread: 3, size: 110, pattern: 0, flour: 0.7, bake: 0.65 }],
          ['Wheat-scored loaf', { bread: 3, size: 120, pattern: 2, flour: 0.4, score: 0.9 }],
          ['Glazed cinnamon roll', { bread: 4, size: 90, coils: 3.5, icing: 2, drips: 7 }],
          ['Cinnamon roll with drizzle', { bread: 4, size: 90, coils: 4, icing: 1, bake: 0.6 }],
          ['Sesame pull-apart rolls', { bread: 5, size: 120, layout: 1, topping: 2, count: 120, flour: 0 }]
        ]),
        sculpt: sculptModule([{ id: 'bread', label: 'Bread', section: 'Bread' }, { id: 'icing', label: 'Icing', section: 'Bread' }]),
        build: buildBread
      };
