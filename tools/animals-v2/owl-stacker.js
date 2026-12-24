      // -----------------------------------------------------------------------
      // Owl Stacker: one owl, or a totem of up to three
      // -----------------------------------------------------------------------
      var WARDROBE = [RACK.hat, RACK.eyewear, RACK.neck, UP_BACK, RACK.hold];
      var PAINTS = { fur: ['Feathers', ['Cocoa', 'Cream', 'Peach', 'Teal']], belly: ['Face and tummy', ['Butter', 'Cream', 'Cream', 'Mint']], wing: ['Wings', ['Cocoa', 'Silver', 'Tangerine', 'Teal']], mark: ['Feather marks', ['Tangerine', 'Silver', 'Tangerine', 'Butter']], beak: ['Beak and feet', 'Gold'], owl2: ['Middle owl', 'Sky'], owl3: ['Bottom owl', 'Lilac'], iris: ['Eye rings', ['Gold', 'Gold', 'Cream', 'Butter']] };
      function buildOwl(p, draft) {
        var n = Math.round(p.owls);
        WORLD[1][1] = n > 1 ? 210 : 150;
        return figure(p, draft, PAINTS, p.kind, WARDROBE, function (c) {
          var k = c.k, w = c.w, kind = Math.round(p.kind), H = 46, sc = [1.12, 1.26], base = n === 1 ? 0 : n === 2 ? H * sc[0] : H * (sc[0] + sc[1]), Y = base + 29, tf = p.tufts / 100 * k, wg = p.wings / 100, open = Math.round(p.wingPose), i;
          function trunk(w) { return any([ell([0, 20, -1], [18.6 * w, 22, 16.6 * w]), ell([0, 7, 0], [15 * w, 10, 14 * w])], 4); }
          function flap(s, up) { return up ? any([ell2z([17 * w, 26, -2], [6, 7, 7]), cap([18 * w, 26, -2], [28 * w, 41, -3], 6.2 * wg, 4 * wg), cap([18 * w, 24, -2], [31 * w, 33.6, -3], 5.4 * wg, 3.4 * wg)], 3) : any([ell([17.6 * w, 22, -2], [5 * wg, 13 * wg, 10.4 * wg]), cap([17.4 * w, 16, -5], [15.6 * w, 7.6, -10], 5 * wg, 2.6 * wg)], 3); }
          function ell2z(a, b) { return ell(a, b); }
          var lift = function (f) { return shift(f, [0, base, 0]); }, flat = kind === 1;
          var headF = any([ell([0, Y + 14.6 * k, 0], [20 * k, 15.6 * k, 16.6 * k]), ell([0, Y + 7 * k, 0], [18.4 * k, 9.6 * k, 15 * k])], 4), tuft = mirror(rope([[11.4 * k, Y + 24 * k, -1, 5 * k], [16 * k, Y + 24 * k + 8 * tf / k * k, -1.4, 3.4 * k], [18.4 * k, Y + 24 * k + 14 * tf / k * k, -2, 1.2]]));
          var q = { body: lift(trunk(w)), legs: {}, paws: [], pose: 'beg', upright: true, chin: [Y, 0], neckY: base + 30, tail: [0, base + 6, -14], hand: [n > 1 ? 27 * w : 22 * w, 10], belly: [base + 17, 17 * w, 15], back: [0, base + 24, -10], waist: base + 13, pivot: [0, base + 30, -1] };
          var more = [{ id: 'wingL', f: lift(side(flap(-1, open === 2), -1)), k: 1.4, color: c.paint('wing') }, { id: 'wingR', f: lift(flap(1, open >= 1)), k: 1.4, color: c.paint('wing') }, { id: 'rear', f: lift(cap([0, 9, -12], [0, 3.4, -22], 7, 3.6)), k: 3, color: c.paint('wing') }];
          var tones = ['owl2', 'owl3'], at = [base - H * sc[0], 0];
          for (i = 0; i < n - 1; i++) (function (i) {
            var s = sc[i], y = at[i], f = function (g) { return put(g, [0, y, 0], 0, s); }, col = c.paint(tones[i]);
            more.push({ id: tones[i], f: f(any([trunk(w), ell([0, 36, 0], [19 * w, 13, 16])], 4)), k: 1.4, color: col }, { id: tones[i] + 'wings', f: f(mirror(flap(1))), k: 1.2, color: mix(col, '#24222c', 0.18) });
          })(i);
          var ey = Y + 14.6 * k;
          return {
            q: q, head: [headF, p.tufts > 5 && !flat ? tuft : none], headK: 3, neckK: 3, more: more,
            face: { ex: 8.8 * k, ey: ey, es: 1.14, my: Y + 3 * k, iris: c.paint('iris'), blush: [15 * k, Y + 7 * k] },
            hc: [0, Y + 14.6 * k, 0], hr: [20 * k, 15.6 * k, 16.6 * k], stage: { turn: -0.32, mid: 0, wide: 38 },
            turns: Object.assign({ wingL: { p: [-17 * w, base + 28, -2], kind: 'arm' }, wingR: { p: [17 * w, base + 28, -2], kind: 'arm' }, rear: { p: [0, base + 6, -12], kind: 'tail' } }, n > 1 ? { owl2: { p: [0, 0, 0], kind: 'still' }, owl2wings: { p: [0, 0, 0], kind: 'still' } } : {}, n > 2 ? { owl3: { p: [0, 0, 0], kind: 'still' }, owl3wings: { p: [0, 0, 0], kind: 'still' } } : {}),
            fit: { neck: { y: base + 30.5, z: 0, at: any([q.body, headF], 3) }, k: 0.92, hem: base + 7, backY: base + 21 },
            after: function (R) {
              var b = c.paint('belly'), m = c.paint('mark'), bk = c.paint('beak'), dec = { drop: 5, reach: 1 }, rows = Math.round(p.feathers);
              R.patch('disc', function (x, y, z) { var a = Math.abs(x); return Math.max(kind === 1 || p.disc >= 1 ? heart2(15.4 * k)(x, y - Y - 11.6 * k) : any2d([ell2([8.4 * k, ey], [9.6 * k, 10 * k]), ell2([0, Y + 8 * k], [8 * k, 6 * k])], 3)(a, y), -z); }, b, ['head']);
              R.patch('belly', function (x, y, z) { return Math.max(ell2([0, base + 16], [12.4 * w, 14.6])(x, y), -z); }, b, ['body'], 0.7);
              if (rows) R.patch('marks', function (x, y, z) { var v = (y - base - 4) / 6.4, r = Math.floor(v), u = ((x / 7 + (r % 2 ? 0.5 : 0)) % 1 + 1) % 1 - 0.5, h = v - r - 0.46; return Math.max(Math.abs(Math.hypot(u * 7, h * 6.4 - 2) - 2.5) - 0.62, h * 6.4 - 2, ell2([0, base + 16], [11.4 * w, 13.6])(x, y), r >= rows ? 9 : -9, -z); }, m, ['body'], 1.05);
              R.add('head', 'beak', beak(R, 'head', Y + 9 * k, k * 1.02, 4.6 * k), bk, dec);
              var wm = Math.round(p.wingMark); if (wm) ['wingL', 'wingR'].forEach(function (id) { R.patch(id === 'wingL' ? 'marksWingL' : 'marksWingR', wm === 1 ? function (x, y, z) { return Math.abs(((y - base + 0.4 * z) / 7 % 1 + 1) % 1 - 0.5) * 7 - 1.3 + (Math.abs(x) < 15 * w ? 4 : 0); } : function (x, y, z) { return Math.hypot((((y - base) / 7) % 1 + 1) % 1 * 7 - 3.5, ((z / 7) % 1 + 1) % 1 * 7 - 3.5) - 1.7; }, m, [id]); });
              function feet(y, s, name, bone) { R.add(bone, name, any([-1, 1].map(function (a) { return any([-1, 0, 1].map(function (t) { return ell([a * 8 * w * s + t * 3.7 * s, y + 2.4 * s, (y ? 13.6 : 14.6) * w * s - Math.abs(t) * 0.6], [2 * s, 2.9 * s, 3.6 * s]); }), 0.5); })), bk, { drop: y ? 16 : 8 }); }
              feet(base, 1, 'feet', 'body');
              for (i = 0; i < n - 1; i++) {
                var s = sc[i], y = at[i], id = tones[i];
                feet(y, s, 'feet' + (i + 2), id); moreEyes(p, R, id, i + 2, 8 * s, y + 35 * s, 0.98 * s, c.paint('iris'));
                R.add(id, 'beak' + (i + 2), beak(R, id, y + 28.4 * s, 0.9 * s, 4 * s), bk, dec);
                (function (id, y, s, t) { R.patch('belly' + t, function (x, yy, z) { return Math.max(ell2([0, y + 13 * s], [11.6 * w * s, 11 * s])(x, yy), -z); }, b, [id], 0.7); })(id, y, s, i + 2);
              }
            }
          };
        });
      }
