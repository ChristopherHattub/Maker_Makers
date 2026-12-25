      // -----------------------------------------------------------------------
      // Bat Builder: fruit bat, vampire bat, long-eared bat and white bat
      // -----------------------------------------------------------------------
      var WARDROBE = [RACK.hat, RACK.eyewear, RACK.neck, RACK.hold];
      var PAINTS = { fur: ['Fur', ['Cocoa', 'Liquorice', 'Peach', 'Cream']], ruff: ['Ruff and tummy', ['Tangerine', 'Grape', 'Cream', 'Butter']], wing: ['Wing skin', ['Espresso', 'Grape', 'Cocoa', 'Gold']], bone: ['Wing bones and feet', ['Cocoa', 'Liquorice', 'Espresso', 'Tangerine']], pads: ['Ear lining', ['Peach', 'Orchid', 'Blush', 'Gold']], nose: ['Nose', ['Liquorice', 'Orchid', 'Bubblegum', 'Tangerine']], iris: ['Eye rims', ['Gold', 'Cherry', 'Cream', 'Cocoa']], perchHue: ['Branch and moon', ['Cocoa', 'Butter', 'Cocoa', 'Cocoa']] };
      // One wing for the right side as an outline: where the bones run (from the shoulder over the wrist to every fingertip) and the skin between them.
      function batWing(kind, n, span, deep) {
        var i, tips = [], S, W, skin;
        if (kind === 1) { // raised: the fingers fan out from the wrist, the skin under the lowest one climbs at 45 degrees
          S = [7, 30]; W = [7 + 17 * span, 30 + 19 * span];
          for (i = 0; i < n; i++) { var a = lerp(-0.12, 1.42, n > 1 ? i / (n - 1) : 0.5), r = (32 - 5 * Math.abs(i / Math.max(n - 1, 1) - 0.4)) * span; tips.push([W[0] + r * Math.sin(a), W[1] + r * Math.cos(a)]); }
          skin = [[2, 14], [2, 34], S, W];
          var out = tips.slice(); skin = [[2, 12], [2, 32], W];
          out.forEach(function (t, j) { if (j) scallop(skin, out[j - 1], t, W, deep); skin.push(t); });
          var l = out[n - 1]; scallop(skin, l, [6, l[1] - (l[0] - 6) * 1.06], W, 0.12);
          return { arm: [S, W], tips: tips, skin: poly2(skin.map(function (q) { return [q[0], Math.max(q[1], 1)]; }).reverse()) };
        }
        S = [8, 33]; W = [8 + 23 * span, 33 + 17 * span]; // spread: every fingertip stands on the bed, with pointed arches between them
        for (i = 0; i < n; i++) tips.push([lerp(15, 13 + 43 * span, n > 1 ? i / (n - 1) : 1), 0.6]);
        skin = [[2, 0], [2, 36], S, W];
        var end = tips[n - 1], m = [(W[0] + end[0]) / 2 + 4.6 * span, (W[1] + end[1]) / 2 + 2];
        for (i = 1; i <= 8; i++) { var t = i / 8, u = 1 - t; skin.push([u * u * W[0] + 2 * u * t * (m[0] + 3) + t * t * end[0], u * u * W[1] + 2 * u * t * (m[1] + 3) + t * t * end[1]]); }
        for (i = n - 1; i > 0; i--) { var b = tips[i], q = tips[i - 1], w = b[0] - q[0], h = w * (0.56 + 0.7 * deep); [0.12, 0.3, 0.5, 0.7, 0.88].forEach(function (v) { var e = 1 - Math.abs(2 * v - 1); skin.push([b[0] - w * v, 0.6 + h * Math.pow(e, 1.15)]); }); skin.push(q); }
        return { arm: [S, W], tips: tips, skin: poly2(skin.reverse()) };
      }
      function scallop(l, a, b, c, deep) { for (var i = 1; i < 6; i++) { var t = i / 6, e = 4 * t * (1 - t) * deep; var x = lerp(a[0], b[0], t), y = lerp(a[1], b[1], t); l.push([lerp(x, c[0], e), lerp(y, c[1], e)]); } }
      function buildBat(p, draft) {
        return figure(p, draft, PAINTS, p.species, WARDROBE, function (c) {
          var k = c.k, w = c.w, kind = Math.round(p.species), Y = 33, Z = 1, ey = Y + 15.4 * k, my = Y + 6 * k, wp = Math.round(p.wingPose), wingC = c.paint('wing'), boneC = c.paint('bone'), ruff = c.paint('ruff'), fur = c.paint('fur'), sn = p.snout / 100, ek = p.earSize / 100 * k, et = Math.round(p.ears), st = Math.round(p.perch);
          var trunk = any([ell([0, 18, -1], [15.6 * w, 20, 14.4 * w]), ell([0, 7, 0], [13 * w, 9.4, 12.6 * w]), cap([0, 26, -1], [0, 36, 0], 12 * w, 11)], 4);
          var q = { body: trunk, legs: {}, paws: [], pose: 'beg', upright: true, chin: [Y, Z], neckY: Y - 1, tail: [0, 6, -14], hand: [21 * w, 13], belly: [17, 14 * w, 15], back: [0, 22, -10], waist: 13, pivot: [0, Y - 1, 0] };
          var headF = any([ell([0, Y + 16 * k, Z], [18.8 * k, 15.6 * k, 15.8 * k]), ell([0, Y + 9.4 * k, Z + 1], [18.4 * k, 10 * k, 14.4 * k])], 5), fox = kind === 0 ? 1 : 0, muz = any([ell([0, my + 1.8 * k, Z + (11 + 4 * sn + 2 * fox) * k], [(6.6 - fox) * k, 5.2 * k, (6 + 3 * sn) * k]), mirror(ell([3 * k, my + 1 * k, Z + 13 * k], [4.4 * k, 4 * k, 3.8 * k]))], 2);
          var plate = [grow2(poly2([[-6, -5], [6, -5], [8, 4], [5, 13], [0.6, 18.4], [-4, 11], [-6.6, 2]]), 1.8), grow2(ell2([0, 6], [7.4, 11]), 1), grow2(poly2([[-6, -5], [6, -5], [9.6, 7], [8.6, 18], [2.4, 29], [-4, 17], [-7, 4]]), 1.8), grow2(poly2([[-7, -5], [7, -5], [13, 2], [17.6, 10], [9, 14], [0, 13], [-6, 6]]), 1.4)][et];
          var e = earPair({ out: plate, at: [10.6 * k, Y + 28 * k, Z - 1.4 * k], tilt: [-16, -20, -14, -8][et], k: ek * 0.94, half: 2.6 });
          // wings
          var n = Math.round(p.fingers), sp = p.span / 100, deep = p.scallop / 100, more = [{ id: 'ears', f: e.f, k: 1, color: fur }], bones = {}, turns = { ears: { p: q.pivot, kind: 'head' }, perch: { p: [0, 0, 0], kind: 'still' }, moon: { p: [0, 0, 0], kind: 'still' } }, half = p.skin / 2;
          [-1, 1].forEach(function (s) {
            var id = s < 0 ? 'wingL' : 'wingR', mode = wp === 4 ? (s > 0 ? 1 : 3) : wp, f, b;
            if (mode === 2) { // wrapped round the body like a cloak
              var gap = function (y) { return s * (s > 0 ? -1 : 1) * 0 + 1.4 + 9 * Math.pow(clamp((y - 14) / 18, 0, 1), 1.2); }, at = function (x, y, z) { return trunk(x, Math.max(y, 6), z); };
              var shell = function (x, y, z, t) { var a = Math.atan2(x, z), u = clamp((30 - y) / 30, 0, 1); return Math.max(at(x, y, z) - t - 2.6 * u, y - 33 + 2 * Math.abs(Math.sin(a)), z > 0 ? gap(y) - s * x : -s * x, -at(x, y, z) - 3) * 0.86; };
              f = function (x, y, z) { return shell(x, y, z, 3); };
              b = function (x, y, z) { var a = Math.abs(Math.atan2(x, z)), g = ((a - 0.3) * (n + 1) / 2.8 % 1 + 1) % 1; return Math.max(shell(x, y, z, 4.2), (Math.min(g, 1 - g) * 2.8 / (n + 1)) * Math.hypot(x, z) - 1.3, a < 0.2 || a > 2.9 ? 3 : -9); };
            } else if (mode === 3) { // folded along the sides
              f = side(any([ell([16.4 * w, 20, -2], [4.6, 13.6, 9.4]), cap([16 * w, 26, 1], [17.6 * w, 4, -7], 4.4, 3), cap([16 * w, 30, 0], [18.4 * w, 33, 4], 4, 3)], 2), s);
              b = side(any([rope([[18.4 * w, 32.4, 5, 2.8], [21.6 * w, 22, -1, 1.7], [20.4 * w, 5, -8, 1.6]]), rope([[18.4 * w, 32.4, 5, 2.6], [20.4 * w, 20, 5, 1.6], [18.6 * w, 7, 3, 1.4]])]), s);
            } else {
              var B = batWing(mode, n, sp, deep), tilt = [p.sweep, p.sweep][mode], pl = slab(B.skin, half, Math.min(half * 0.7, 1.2)), rods = [rod2(B.arm[0], B.arm[1], 2.7, 2.4)].concat(B.tips.map(function (t) { return rod2(B.arm[1], t, 2.1, 1.3); })), bn = slab(any2d(rods, 0.6), half + p.rib, 1), th = cap([B.arm[1][0], B.arm[1][1] + 1, 0], [B.arm[1][0] - 1.4, B.arm[1][1] + 6.4, 1.4], 2.4, 0.9), set = function (g) { return side(put(g, [4 * w, 0, -5], 0, 1, 0, tilt), s); };
              f = set(pl); b = set(any([bn, th], 0.8));
            }
            more.push({ id: id, f: f, k: mode === 2 ? 0.6 : 1.2, color: wingC }); bones[id] = b;
            turns[id] = { p: [s * 8 * w, 26, -4], kind: mode === 2 ? 'still' : mode === 3 ? 'arm' : 'wing', s: s, k: mode === 0 ? 0.35 : 0.7 };
          });
          if (st === 1) more.push({ id: 'perch', f: batBranch(sp, wp), k: 0.6, color: c.paint('perchHue') });
          if (st === 2) more.push({ id: 'moon', f: crescent([-4, -21], 38), k: 0.8, color: p.perchHue < 0 ? COLORS[hue('Butter')][1] : c.paint('perchHue') });
          return {
            reach: 0.7, q: q, head: [headF, muz], headK: 2, more: more, cut: st === 1 ? batHoles : null,
            face: { ex: 8.8 * k, ey: ey, es: 1.02, my: my - 1.4 * k, mw: 4.6, cat: true, nose: kind === 1 || kind === 3 ? ['tri', my + 4.2 * k, 0.95] : ['oval', my + 4 * k, 0.8], noseColor: c.paint('nose'), iris: c.paint('iris'), blush: [13.6 * k, Y + 8.6 * k] },
            hc: [0, Y + 16 * k, Z], hr: [19 * k, 15.8 * k, 16.2 * k], turns: turns, stage: { turn: -0.26, mid: 1, wide: wp === 0 ? 34 + 34 * sp : 42 }, fit: { hem: 6, backY: 20 },
            after: function (R) {
              R.add('ears', 'earLining', e.lining, c.paint('pads'), { drop: 5, reach: 1 });
              ['wingL', 'wingR'].forEach(function (id) { R.add(id, id + 'Bones', bones[id], boneC, { drop: 5 }); });
              if (p.bib >= 1) R.patch('belly', function (x, y, z) { return Math.max(ell2([0, 16], [10.4 * w, 15])(x, y) + 0.7 * Math.cos(x * 1.5), 1 - z); }, ruff, ['body'], 0.6);
              if (p.ruffOn >= 1 && !p.neck) R.add('body', 'ruff', (function (f) { return function (x, y, z) { return Math.max(f(x, y, z), y - Y - 5); }; })(shaggy(ell([0, Y - 3, 0.6], [15.4 * w, 7.6, 14.4 * w]), 2.4, 13, 5, 0)), ruff, { drop: 8, reach: 0.9 });
              R.patch('muzzle', function (x, y, z) { return Math.max(ell2([0, my + 0.6 * k], [8 * k, 5.4 * k])(x, y), Z + 6 * k - z, Y + 1 * k - y); }, mix(fur, '#ffffff', kind === 3 ? 0 : 0.42), ['head'], 0.3);
              if (kind === 1 || p.leaf >= 1) R.add('head', 'noseLeaf', R.onFront('head', pillow(poly2([[-1.9, -1], [1.9, -1], [2.5, 1.6], [0, 6], [-2.5, 1.6]]), 0.7, 0.9), 0, my + 5.6 * k, 0, k, 0.2), c.paint('nose'), { drop: 5, reach: 1 });
              // feet: three toes that hook over the branch
              R.add('body', 'feet', any([-1, 1].map(function (s) { return any([-1, 0, 1].map(function (t) { var x = s * 7 * w + t * 3.4, z = 13.2 * w; return st === 1 ? any([cap([x, 11.4, z - 3], [x, 11.6, z + 2], 2.3, 2), cap([x, 11.6, z + 2], [x, 7, z + 6.6], 2, 1.5)], 0.6) : cap([x, 2.4, z - 3], [x * 1.04, 1.9, z + 3.6 - Math.abs(t)], 2.7, 1.7); }), 0.5); })), boneC, { drop: st === 1 ? 8 : 5 });
            }
          };
        });
      }
      function batBranch(sp) { // lies in front under the toes; a string through its two holes hangs the bat upside down
        var bark = function (f) { return function (x, y, z) { var d = f(x, y, z); return d > 2 ? d : d + 0.35 * Math.cos(Math.atan2(y - 5.4, z - 15) * 7 + 0.5 * Math.sin(x * 0.3)); }; };
        return bark(any([cap([-31, 5.4, 15], [31, 5, 15], 6, 5.4), cap([18, 6, 16], [25, 10.4, 20], 3.4, 2.4)], 1.4));
      }
      function batHoles(x, y, z) { return Math.max(Math.hypot(Math.abs(x) - 27, z - 15) - 1.9, y - 20); }
