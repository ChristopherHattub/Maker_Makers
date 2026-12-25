      // -----------------------------------------------------------------------
      // Frog & Toad: tree frog, bullfrog, toad and dart frog
      // -----------------------------------------------------------------------
      var WARDROBE = [RACK.hat, RACK.eyewear, RACK.neck, UP_BACK, RACK.hold];
      var PAINTS = { fur: ['Skin', ['Lime', 'Leaf', 'Peach', 'Blueberry']], belly: ['Tummy and throat', ['Cream', 'Butter', 'Cream', 'Sky']], limb: ['Hands and feet', ['Tangerine', 'Leaf', 'Peach', 'Blueberry']], mark: ['Markings', ['Leaf', 'Teal', 'Cocoa', 'Liquorice']], iris: ['Eye rims', ['Cherry', 'Gold', 'Gold', 'Sky']], pad: ['Lily pad and stone', 'Leaf'], bloom: ['Lotus', 'Bubblegum'], bug: ['Fly', 'Liquorice'], tongueHue: ['Long tongue', 'Bubblegum'] };
      // Bodies: sitting like a frog, cross-legged, upright, flat on the tummy.
      function frogBody(pose, w, leg) {
        var q, hind, front;
        function pairs(id, f) { q.legs['leg' + id + 'L'] = side(f, -1); q.legs['leg' + id + 'R'] = f; }
        function paw(id, px, pz, hind) { [-1, 1].forEach(function (s) { q.paws.push({ id: 'leg' + id + (s < 0 ? 'L' : 'R'), s: s, hind: hind, px: px, pz: pz, top: 7, fk: 1 }); }); }
        if (pose === 'zen') {
          q = { body: any([ell([0, 17, -3], [16.4 * w, 19, 14.6 * w]), cap([0, 28, -2], [0, 36, 0], 12.4 * w, 11.4)], 5), legs: {}, paws: [], pose: 'teddy', upright: true, chin: [34, 1], neckY: 31, hand: [28 * w, 13], belly: [17, 14.6 * w, 16], back: [0, 20, -12], waist: 15 };
          pairs('H', any([rope([[9 * w, 7.4, -1, 7.4 * leg], [21 * w, 6.4, 6, 6.4 * leg], [9 * w, 4.6, 15, 4.8 * leg]]), ell([4.6 * w, 3.8, 17], [6.4, 4.6, 5])], 1.5)); // crossed legs
          pairs('F', any([rope([[12 * w, 29, -1, 5], [19 * w, 21, 3, 4.4], [19 * w, 14, 8, 4]]), ball([19 * w, 13.4, 9], 4.8)], 1.5));
        } else if (pose === 'up') {
          q = { body: any([ell([0, 22, -3], [15.6 * w, 22, 14 * w]), cap([0, 33, -2], [0, 42, 0], 12 * w, 11)], 5), legs: {}, paws: [], pose: 'beg', upright: true, chin: [40, 1], neckY: 37, hand: [20 * w, 12], belly: [22, 14.6 * w, 18], back: [0, 24, -12], waist: 15 };
          pairs('H', any([ell([10 * w, 11, -1], [8 * leg, 11.4, 9.4]), ell([10.6 * w, 3, 8], [6.4, 4.8, 9])], 2)); paw('H', 10.6 * w, 7.6, true);
          pairs('F', any([rope([[12 * w, 34, 0, 5], [19 * w, 27, 3, 4.4], [17.4 * w, 21, 9, 4.2]]), ball([17 * w, 20.4, 10], 4.8)], 1.5));
          q.waveArm = any([rope([[12 * w, 34, 0, 5], [22 * w, 39, 2, 4.6], [26 * w, 49, 4, 4.2]]), ball([26.4 * w, 51, 4], 5)], 1.5);
        } else if (pose === 'flop') {
          q = { body: any([ell([0, 10, -13], [17 * w, 12, 21]), ell([0, 11, 2], [15 * w, 11, 12])], 5), legs: {}, paws: [], pose: 'lie', chin: [9, 9], neckY: 12, hand: [27 * w, 20], belly: null, back: [0, 10, -14], seat: { z: -16, drop: 6, front: -6 } };
          pairs('H', any([rope([[13 * w, 6, -23, 7 * leg], [25 * w, 5, -14, 5.4 * leg], [22 * w, 4, -30, 4.4 * leg]]), ell([23 * w, 2.6, -35], [5.4, 4, 7])], 2)); paw('F', 24 * w, 17, false);
          pairs('F', any([rope([[13 * w, 7, 2, 5], [21 * w, 5, 8, 4.4], [23.4 * w, 3.6, 15, 4]]), ell([24 * w, 2.6, 18], [5, 3.8, 5.6])], 1.6));
        } else {
          q = { body: any([ell([0, 14, -5], [17.4 * w, 16, 17.4]), cap([0, 18, -2], [0, 25, 2], 13 * w, 12)], 5), legs: {}, paws: [], pose: 'beg', upright: true, chin: [23, 3], neckY: 22.4, hand: [22 * w, 16], belly: [14, 15 * w, 13], back: [0, 14, -10], waist: 10 };
          pairs('F', any([rope([[11 * w, 20, 5, 5], [12.6 * w, 11, 10, 4.4], [12 * w, 5, 13, 4.2]]), ell([12.4 * w, 2.6, 15.6], [5.4, 4, 6.2])], 1.6)); paw('F', 12.4 * w, 14, false);
          pairs('H', any([ell([16.4 * w, 10, -8], [7.6 * leg, 11 * leg, 12.8 * leg]), cap([19 * w, 4, -12], [20 * w, 3.4, 3], 4.8 * leg, 4), ell([20 * w, 2.8, 5], [6, 4.2, 8])], 2)); paw('H', 20 * w, 4, true);
        }
        q.pivot = [0, q.chin[0], q.chin[1] - 1]; q.tail = [0, 5, -14];
        return q;
      }
      function buildFrog(p, draft) {
        return figure(p, draft, PAINTS, p.species, WARDROBE, function (c) {
          var k = c.k, w = c.w * [0.94, 1.08, 1.08, 0.94][Math.round(p.species)], kind = Math.round(p.species), ps = Math.round(p.pose), q = frogBody(['sit', 'zen', 'up', 'up', 'flop'][ps], w, p.legs / 100), Y = q.chin[0], Z = q.chin[1], wide = p.headWide / 100, bulge = p.bulge / 100, ex = 11 * k * wide, ey = Y + (17 + 6 * bulge) * k, er = 8.2 * k, my = Y + 7 * k, fur = c.paint('fur'), mark = c.paint('mark'), limb = c.paint('limb'), st = Math.round(p.stand), fly = Math.round(p.fly);
          if (ps === 3) q.legs.legFR = q.waveArm;
          var headF = any([ell([0, Y + 11 * k, Z], [22 * k * wide, 12 * k, 16.6 * k]), ell([0, Y + 6.8 * k, Z + 2], [20.8 * k * wide, 8 * k, 15.6 * k])], 4), eyes = mirror(ball([ex, ey - 1.4 * k, Z + 2], er)), more = [], sac = p.throat / 100;
          if (sac > 0.05) more.push({ id: 'throat', f: ell([0, Y + 2 * k - 2 * sac, Z + 11 * k], [(8 + 6 * sac) * k, (5 + 5 * sac) * k, (5 + 6 * sac) * k]), k: 2, color: c.paint('belly') });
          if (st) more.push({ id: 'stand', f: st === 3 ? frogStone(ps === 4 ? 40 : 31) : lilyPad(ps === 4 ? 40 : 33, ps === 4 ? -5 : 0), k: 0.4, color: st === 3 && p.pad < 0 ? COLORS[hue('Silver')][1] : c.paint('pad') });
          return {
            reach: 0.7, footing: st ? 1.8 : 0, q: q, head: [headF, eyes], headK: 2.4, neckK: 3, more: more, legColor: function (n) { return kind === 0 || p.limb >= 0 ? limb : fur; },
            face: { ex: ex, ey: ey - 0.8 * k, es: 1.02, my: my, mw: 9.4 * wide, nose: ['holes', Y + 12 * k, 0.8, 2.2], noseColor: mix(fur, '#1c3a14', 0.6), iris: c.paint('iris'), blush: [16.4 * k * wide, Y + 8.8 * k] },
            hc: [0, Y + 14.4 * k, Z - 1], hr: [17.4 * k, 12 * k, 14 * k], hatK: 0.84, turns: { throat: { p: q.pivot, kind: 'head' }, stand: { p: [0, 0, 0], kind: 'still' } }, stage: { turn: -0.34, mid: ps === 4 ? -6 : 0, wide: st ? 46 : 40, temple: 18 * k * wide },
            fit: { hem: q.neckY * 0.3, k: 0.86, backY: Math.min(q.neckY * 0.6, 20) },
            after: function (R) {
              var b = c.paint('belly'), mk = Math.round(p.marks), dec = { drop: 8, reach: 1 }, i, l;
              if (q.belly) R.patch('belly', function (x, y, z) { return Math.max(ell2([0, q.belly[0]], [q.belly[1] * 0.7, q.belly[2]])(x, y), -z); }, b, ['body'], 0.6);
              R.patch('jaw', function (x, y, z) { return Math.max(y - my + 0.7 * k + 2.8 * k * wide * (1 - Math.min(x * x / (88 * k * k * wide * wide), 1.2)), Z - 6 - z); }, b, ['head'], 0.4);
              // round finger tips on every foot
              q.paws.forEach(function (a) {
                var t, f = [];
                for (t = -1; t <= 1; t++) { var x = a.s * a.px + t * 4 * a.fk + a.s * 0.6, z = R.hit([x, 2.4, a.pz], [0, 0, 1], a.id).p[2]; f.push(cap([a.s * a.px + t * 2.4, 2.4, z - 4], [x, 2.2, z + 1.4], 1.9, 1.7)); f.push(ell([x, 2.1, z + 2], (kind === 0 ? [2.6, 2.2, 2.6] : [2, 1.9, 2.2]))); }
                R.add(a.id, 'toes' + a.id.charAt(0).toUpperCase() + a.id.slice(1), any(f, 0.6), kind === 0 || p.limb >= 0 ? mix(limb, '#ffffff', 0.18) : mix(fur, '#ffffff', 0.25), { drop: 5, reach: 1 });
              });
              if (mk === 1) { R.patch('marks', speckle(R, 18, [0, q.back[1] + 2, q.back[2]], [14, 16], 2.9), mark, ['body', 'legHL', 'legHR']); R.patch('marksHead', function (x, y, z) { var d = 9; [[0, 21, 2.6], [-6, 16.6, 1.6], [6.6, 17, 1.8], [-1, 15.8, 1.3], [-20, 13, 2.2], [20, 13.4, 1.9]].forEach(function (v) { d = Math.min(d, Math.hypot(x - v[0] * k * wide, y - Y - v[1] * k) - v[2] * k); }); return Math.max(d, Z - 10 - z); }, mark, ['head']); }
              if (mk === 2) { R.patch('marksHead', function (x, y, z) { return Math.max(Math.abs(x) - (1.4 + 0.06 * (Z + 16 * k - z)) * k, Y + 14 * k - y); }, mark, ['head']); R.patch('marks', function (x, y, z) { return Math.max(Math.abs(x) - 3.4, z + 2, 5 - y); }, mark, ['body']); }
              if (mk === 3) { R.patch('marksHead', function (x, y, z) { return Math.max(Y + 9.6 * k + 2 * k * Math.sin(Math.atan2(x, z - Z) * 5) - y, -9); }, mark, ['head'], 0.4); R.patch('marks', function (x, y, z) { return Math.max(z + 3 + 1.6 * Math.sin(y * 0.6), 4 - y); }, mark, ['body', 'legHL', 'legHR'], 0.4); }
              if (mk === 4) R.patch('marks', function (x, y, z) { var a = ((y + 0.4 * z) / 7.4 % 1 + 1) % 1; return Math.max(Math.abs(a - 0.5) * 7.4 - 1.6, 4 - y); }, mark, c.legs);
              var wn = Math.round(p.warts);
              if (wn) {
                l = []; for (i = 0; i < wn; i++) { var a = i * 2.4 + 0.4, u = 0.86 - 0.8 * (i + 0.5) / wn, s = Math.sqrt(1 - u * u), h = R.hit([0, q.back[1], q.back[2]], [s * Math.sin(a), u + 0.1, -Math.abs(s * Math.cos(a)) * 0.8 - 0.1]); l.push(ell(h.p, [1.7 + (i % 3) * 0.5, 1.7 + (i % 3) * 0.5, 1.7 + (i % 3) * 0.5])); }
                R.add('body', 'warts', any(l), mix(fur, mark, 0.45), { drop: 4, reach: 1 });
                l = [[-15.6, 13.6, 1.8], [15.4, 14, 1.6], [0, 20.4, 2], [-3.6, 17.6, 1.4], [4, 18, 1.5], [18.4, 9.8, 1.4], [-18.6, 10, 1.4]].map(function (v) { return R.onFront('head', ball([0, 0, 0], v[2] * k), v[0] * k * wide, Y + v[1] * k); });
                R.add('head', 'wartsHead', any(l), mix(fur, mark, 0.45), dec);
              }
              if (st === 2) { var lx = -26, lz = ps === 4 ? 24 : 17; R.add('stand', 'lotus', any([0, 1].map(function (r) { return any(ring(r ? 5 : 8, 0, 0, function (t) { return put(put(ell([0, 5, 0], [2.6, 6, 1.5]), [0, 0, 0], 0, 1, r ? 16 : 40), [lx + (r ? 1.4 : 3) * Math.sin(t), 2, lz + (r ? 1.4 : 3) * Math.cos(t)], 0, 1, 0, t / TAU * 360); })); })), c.paint('bloom'), { drop: 4 }); R.add('stand', 'lotusHeart', ell([lx, 6, lz], [2.4, 3.6, 2.4]), '#ffd84d', { drop: 5 }); }
              if (fly) {
                var at, hat = p.hat > 0, f0 = R.front('head', 0, Y + 14 * k).p;
                if (fly === 1) at = [0, f0[1] + 1.4 * k, f0[2] + 1]; // sitting on the nose
                else { // on the end of a long tongue that climbs steeply enough to print
                  var m0 = R.front('head', 5 * k, my - 0.6 * k).p, tl = p.tongue / 100;
                  l = curve([[m0[0], m0[1], m0[2] - 3, 3.2], [m0[0] + 1.4, m0[1] + 3.6, m0[2] + 2.4, 3], [m0[0] + 5, m0[1] + 13 * tl, m0[2] + 8, 2.7], [m0[0] + 9, m0[1] + 25 * tl, m0[2] + 11, 2.6]], 6); at = l[l.length - 1].slice(0, 3); at[1] += 3.4;
                  R.add('head', 'longTongue', any([rope(l), ball([at[0], at[1] - 3, at[2]], 3.3)], 1), c.paint('tongueHue'), { drop: 6 });
                }
                var fk = 1.05; R.add('head', 'fly', any([ell([at[0], at[1] + 1.6, at[2]], [2.9 * fk, 2.6 * fk, 3.8 * fk]), ball([at[0], at[1] + 2, at[2] + 3.6], 2.1)], 0.5), c.paint('bug'), { drop: 5, reach: 1 });
                R.add('head', 'flyWings', any([-1, 1].map(function (s) { return put(slab(ell2([0, 4.4], [2.7, 5]), 0.9, 0.5), [at[0] + s * 0.8, at[1] + 2.4, at[2] - 0.8], s * -32); })), '#eaf6ff', { drop: 3, reach: 1 });
              }
            }
          };
        });
      }
      function lilyPad(r, z0) { // a low leaf with a notch and a wavy rim; the feet stand through it
        return function (x, y, z) { z -= z0; var a = Math.atan2(x, z), d = Math.hypot(x, z) - r - 0.9 * Math.cos(a * 7), n = Math.max(Math.abs((a + 2.5) * 1) - 0.2, r * 0.42 - Math.hypot(x, z)) * 10; return smax(smax(d * 0.9, -n, 1), y - 2 - 1.3 * clamp((d + 3) / 3, 0, 1), 0.8); };
      }
      function frogStone(r) { return function (x, y, z) { var a = Math.atan2(x, z), d = Math.hypot(x, z + 2) - r - 1.8 * Math.cos(a * 3 + 1) - 1 * Math.cos(a * 5); return smax(d * 0.86, y - 3.4, 3); }; }
