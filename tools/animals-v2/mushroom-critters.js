      // -----------------------------------------------------------------------
      // Mushroom Critters: a mushroom gnome, a frog, a snail and a hedgehog
      // -----------------------------------------------------------------------
      var WARDROBE = [RACK.hat, RACK.eyewear, RACK.neck, UP_BACK, RACK.hold];
      var PAINTS = { fur: ['Skin', ['Cream', 'Leaf', 'Peach', 'Peach']], cap: ['Mushroom cap, shell and spines', ['Cherry', 'Cherry', 'Tangerine', 'Cocoa']], spot: ['Spots and swirl', ['Cream', 'Cream', 'Butter', 'Cream']], belly: ['Tummy', ['Butter', 'Lime', 'Cream', 'Cream']], limb: ['Hands and feet', ['Peach', 'Leaf', 'Peach', 'Peach']], leaf: ['Leaves', 'Leaf'], iris: ['Eye rims', 'Cream'] };
      function buildCritter(p, draft) {
        return figure(p, draft, PAINTS, p.species, WARDROBE, function (c) {
          var k = c.k, w = c.w, kind = Math.round(p.species), cap1 = Math.round(p.capOn), capped = kind === 0 || (cap1 === 1 && kind !== 2), ck = p.capSize / 100, ct = p.capTall / 100, q, headF, headL, hc, hr, more = [], fc, turns = {}, Y, Z = 0, tail, ey, cy, cr, stage = { turn: -0.32, mid: 0, wide: 40 }, seat = null;
          function arms(x, y, z, r, up) { return any([cap([x, y, z], [x + 6, y - 7, z + 4], r, r * 0.86), ball([x + 6.4, y - 8, z + 5], r * 1.05)], 1.4); }
          if (kind === 0) {
            Y = 26; ey = Y + 9 * k;
            q = { body: any([ell([0, 14, 0], [16 * w, 17, 15 * w]), ell([0, 6, 0], [14.4 * w, 8, 13.4 * w])], 4), legs: {}, paws: [], pose: 'beg', upright: true, chin: [Y, 0], neckY: Y - 0.4, hand: [22 * w, 9], belly: [13, 15 * w, 12], back: [0, 16, -8], waist: 9, pivot: [0, Y, 0] };
            headL = [any([ell([0, Y + 9 * k, 0], [16.6 * k, 12 * k, 15.4 * k]), cap([0, Y + 6 * k, 0], [0, Y + 22 * k, 0], 14 * k, 12 * k)], 4)];
            more.push({ id: 'legFL', f: side(arms(14 * w, 21, 2, 4.2), -1), k: 1.2, color: c.paint('limb') }, { id: 'legFR', f: arms(14 * w, 21, 2, 4.2), k: 1.2, color: c.paint('limb') }, { id: 'feet', f: mirror(ell([8 * w, 3.4, 11.4 * w], [6, 5, 7.6])), k: 1, color: c.paint('limb') });
            fc = { ex: 7.4 * k, ey: ey, es: 0.94, my: Y + 4.4 * k, mw: 4.4, blush: [12 * k, Y + 5.6 * k] }; cy = Y + 18 * k; cr = 29 * ck * k;
            turns.legFL = { p: [-14 * w, 22, 1], kind: 'arm' }; turns.legFR = { p: [14 * w, 22, 1], kind: 'arm' };
          } else if (kind === 1) {
            Y = 21; Z = 3; ey = Y + 23 * k;
            q = { body: any([ell([0, 13, -5], [17 * w, 15, 17]), cap([0, 17, -2], [0, 23, 2], 13 * w, 12)], 5), legs: {}, paws: [], pose: 'beg', upright: true, chin: [Y, Z], neckY: Y - 0.4, hand: [21 * w, 16], belly: [13, 15 * w, 12], back: [0, 14, -10], waist: 9, pivot: [0, Y, 0] };
            headL = [any([ell([0, Y + 10.4 * k, Z], [21.4 * k, 11.6 * k, 16.4 * k]), ell([0, Y + 6.4 * k, Z + 2], [20 * k, 7.6 * k, 15.4 * k])], 4), mirror(ball([10.6 * k, Y + 21 * k, Z + 2], 8 * k))];
            q.legs.legFL = side(any([cap([11 * w, 18, 6], [12 * w, 5, 13], 4.8, 4.2), ell([12.4 * w, 2.6, 15.6], [5.4, 4, 6.6])], 1.6), -1); q.legs.legFR = side(q.legs.legFL, -1);
            q.legs.legHL = side(any([ell([16 * w, 9.6, -7], [7.6, 10.6, 12.4]), ell([19.4 * w, 2.8, 4], [6.4, 4.2, 8.4])], 2), -1); q.legs.legHR = side(q.legs.legHL, -1);
            [['F', 12.4, 14], ['H', 19.4, 3]].forEach(function (v) { [-1, 1].forEach(function (s) { q.paws.push({ id: 'leg' + v[0] + (s < 0 ? 'L' : 'R'), s: s, hind: v[0] === 'H', px: v[1] * w, pz: v[2], top: 7, fk: 1 }); }); });
            fc = { ex: 10.6 * k, ey: ey - 0.6 * k, es: 0.98, my: Y + 6.4 * k, mw: 9.4, nose: ['holes', Y + 11.6 * k, 0.8, 2], noseColor: mix(c.paint('fur'), '#1c3a14', 0.6), blush: [16 * k, Y + 9 * k] }; cy = Y + 25.4 * k; cr = 24 * ck * k; hc = [0, Y + 15 * k, Z - 3]; hr = [17 * k, 11 * k, 14 * k];
          } else if (kind === 2) {
            Y = 23; Z = 17; ey = Y + 13.4 * k;
            var foot = function (x, y, z) { return ell([0, 2.4, -6], [12 * w, 6.4, 34])(x, y, z); };
            q = { body: any([foot, cap([0, 7, 10], [0, 26, 16], 9.6 * w, 9)], 6), legs: {}, paws: [], pose: 'lie', chin: [Y, Z], neckY: Y - 1.4, hand: [15 * w, 18], belly: null, back: [0, 20, -12], pivot: [0, Y - 1, Z - 1] };
            headL = [any([ell([0, Y + 12 * k, Z], [16.4 * k, 13.4 * k, 14.6 * k]), ell([0, Y + 7.4 * k, Z + 1], [14.8 * k, 8 * k, 13 * k])], 4), mirror(rope([[7 * k, Y + 22 * k, Z - 1, 3.2 * k], [9 * k, Y + 31 * k, Z, 2.6 * k], [10 * k, Y + 36 * k, Z + 1, 4 * k]]))];
            var r0 = 20 * ck, sy = 5 + r0 * 0.98, sz = -11;
            more.push({ id: 'shell', f: function (x, y, z) { var u = y - sy, v = z - sz, r = Math.hypot(u, v), a = Math.atan2(u, v); return Math.hypot(Math.max(Math.abs(x) - 3 - 4 * (1 - clamp(r / r0, 0, 1)), 0) * 1.08, r) - r0 + 0.9 * Math.cos(a + 0) * 0 ; }, k: 1, color: c.paint('cap') });
            turns.shell = { p: [0, 5, sz], kind: 'still' };
            fc = { ex: 8.4 * k, ey: ey, es: 0.96, my: Y + 5.6 * k, mw: 5, blush: [12 * k, Y + 7 * k] }; stage = { turn: -0.75, mid: -6, wide: 38 }; hc = [0, Y + 12 * k, Z]; hr = [16.6 * k, 13.4 * k, 14.8 * k]; seat = { z: sz, drop: 0, front: 4 };
          } else {
            Y = 27; ey = Y + 14 * k;
            q = { body: any([ell([0, 15, -2], [17 * w, 17, 16 * w]), ell([0, 7, 0], [15 * w, 9, 14 * w])], 4), legs: {}, paws: [], pose: 'beg', upright: true, chin: [Y, 0], neckY: Y, hand: [21 * w, 10], belly: [14, 16 * w, 13], back: [0, 18, -9], waist: 10, pivot: [0, Y, 0] };
            headL = [any([ell([0, Y + 13.4 * k, 0], [18 * k, 14 * k, 16 * k]), ell([0, Y + 8.6 * k, 9 * k], [10 * k, 7.4 * k, 10 * k]), ell([0, Y + 9 * k, 17 * k], [4.4 * k, 4 * k, 5 * k])], 5), mirror(ell([14 * k, Y + 23 * k, 4], [5 * k, 5.4 * k, 3 * k]))];
            var hair = any([ell([0, Y + 15 * k, -5 * k], [20.4 * k, 16 * k, 15.6 * k]), ell([0, 16, -7], [19.6 * w, 18, 15 * w])], 5); // the coat of spines, a bumpy hood
            more.push({ id: 'coat', f: (function (f) { return function (x, y, z) { return Math.max(f(x, y, z), (z + 1) * 0.8 - 1.6 * Math.abs(Math.cos(y * 0.55))); }; })(shaggy(hair, 2.6, 14, 6, -4)), k: 0.5, color: c.paint('cap') }, { id: 'legFL', f: side(arms(13 * w, 23, 5, 4), -1), k: 1.2, color: c.paint('limb') }, { id: 'legFR', f: arms(13 * w, 23, 5, 4), k: 1.2, color: c.paint('limb') }, { id: 'feet', f: mirror(ell([8.4 * w, 3.4, 11.4 * w], [6, 5, 7.4])), k: 1, color: c.paint('limb') });
            turns.coat = { p: [0, 0, 0], kind: 'still' }; turns.legFL = { p: [-13 * w, 24, 4], kind: 'arm' }; turns.legFR = { p: [13 * w, 24, 4], kind: 'arm' };
            fc = { ex: 8.8 * k, ey: ey, es: 0.96, my: Y + 4.6 * k, mw: 4, nose: ['oval', Y + 9.6 * k, 0.9], noseColor: '#2d2a3a', blush: [13 * k, Y + 8 * k] }; cy = Y + 21 * k; cr = 25 * ck * k;
          }
          var bell = none;
          if (kind === 0 || kind === 1 || kind === 3) { q.tail = [0, 5, -14]; }
          if (capped) { // the underside climbs at 45 degrees from the head to the rim
            var h = 19 * ct * ck * k, cz = kind === 1 ? Z - 3 : kind === 3 ? -2 : 0, in0 = kind === 0 ? 13 * k : 12 * k, low = cy - (kind === 0 ? 3 : 0);
            bell = function (x, y, z) { var r = Math.hypot(x, z - cz), dome = y > cy + 3 ? ell([0, cy + 3, cz], [cr, h, cr])(x, y, z) : r - cr + 0.1 * (cy + 3 - y), under = (r - in0 - (y - low + (cr - in0) * 0.02) * 1.02) * 0.7; return smax(dome, under, 4); };
            more.push({ id: 'cap', f: bell, k: 0.6, color: c.paint('cap') }); turns.cap = { p: q.pivot, kind: 'head' };
            hc = [0, cy + 3 + h - 14 * k, cz]; hr = [17 * k, 14.4 * k, 15 * k];
          }
          hc = hc || [0, Y + 13.4 * k, 0]; hr = hr || [18 * k, 14 * k, 16 * k]; fc.iris = c.paint('iris');
          if (kind === 2 || kind === 3) tail = null;
          return {
            q: q, head: headL, headK: 1.6, neckK: 3, more: more, face: fc, hc: hc, hr: hr, hatK: 0.94, legColor: function () { return c.paint('limb'); },
            stage: Object.assign(stage, { temple: (kind === 1 ? 17 : 15.6) * k }), turns: turns, fit: Object.assign({ seat: seat, hem: 6, k: 0.86, backY: 15 }, kind === 2 ? { trunk: q.body } : {}),
            after: function (R) {
              var sp = c.paint('spot'), n = Math.round(p.spots), i, l = [];
              if (q.belly) R.patch('belly', kind === 1 ? function (x, y, z) { return Math.max(ell2([0, 13], [11 * w, 12])(x, y), -z); } : tummy(q, 0.86), c.paint('belly'), ['body'], 0.6);
              if (capped && n) { for (i = 0; i < n; i++) { var a = i * 2.4 + 0.5, u = i / n, h2 = R.hit([0, cy + 2, 0], [Math.sin(a) * (0.3 + 0.9 * u), 0.95 - 0.55 * u, Math.cos(a) * (0.3 + 0.9 * u)], 'cap').p; l.push([h2[0], h2[1], h2[2], (5 - 2.2 * ((i * 5) % 7) / 7) * ck * k]); } R.patch('marks', function (x, y, z) { var d = 9; l.forEach(function (v) { d = Math.min(d, Math.hypot(x - v[0], y - v[1], z - v[2]) - v[3]); }); return d; }, sp, ['cap'], 0.9); }
              if (kind === 2) {
                R.patch('marks', function (x, y, z) { var u = y - sy, v = z - sz, r = Math.hypot(u, v), a = Math.atan2(u, v) / TAU * (x < 0 ? 1 : 1), t = r / (r0 * 0.36) - a; return Math.max(Math.abs((t % 1 + 1) % 1 - 0.5) * r0 * 0.36 - 1.5, 3 - r + 1.4, r - r0 * 0.95, 2 - Math.abs(x)); }, sp, ['shell'], 0.9);
                R.patch('belly', function (x, y, z) { return y - 2.4; }, c.paint('belly'), ['body'], 0.4);
              }
              if (kind === 0) { R.add('body', 'leaf', mirror(put(slab(grow2(poly2([[0, -1], [5, -2.4], [9, 2.4], [4, 3]]), 1), 1.2, 0.8), [1, Y - 2, R.front('body', 0, Y - 5).p[2] + 0.4], -14)), c.paint('leaf'), { drop: 8 }); }
              if (kind === 3 && p.capOn < 1) R.add('head', 'leaf', any([put(slab(grow2(poly2([[0, 0], [6, 3], [10, 10], [3, 7]]), 1), 1.5, 0.9), [1, Y + 29 * k, -2]), put(slab(grow2(poly2([[0, 0], [-6, 3], [-10, 9], [-3, 7]]), 1), 1.5, 0.9), [-1, Y + 29 * k, -2])]), c.paint('leaf'), { drop: 6 });
            }
          };
        });
      }
