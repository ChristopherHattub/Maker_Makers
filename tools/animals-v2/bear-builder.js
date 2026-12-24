      // -----------------------------------------------------------------------
      // Bear Builder: brown, polar, panda and koala bears
      // -----------------------------------------------------------------------
      var WARDROBE = [RACK.hat, RACK.eyewear, RACK.neck, UP_BACK, RACK.paws, RACK.hold];
      var PAINTS = { fur: ['Fur', ['Cocoa', 'Cream', 'Cream', 'Silver']], mark: ['Ears, arms and patches', ['Cocoa', 'Cream', 'Liquorice', 'Silver']], belly: ['Tummy and muzzle', ['Peach', 'Cream', 'Cream', 'Cream']], pads: ['Ear lining and pads', ['Peach', 'Blush', 'Silver', 'Blush']], nose: ['Nose', 'Liquorice'], iris: ['Eye rims', ['Cocoa', 'Cream', 'Liquorice', 'Silver']] };
      function buildBear(p, draft) {
        var kind = Math.round(p.species), pose = ['teddy', 'beg', 'teddy', 'stand', 'curl'][Math.round(p.pose)];
        return figure(p, draft, PAINTS, kind, WARDROBE, function (c) {
          var k = c.k, w = c.w, q = quad(pose, { w: w * 1.04, r: 1.12, foot: 1.04, arm: Math.round(p.pose) === 2 ? 'wave' : '' }), Y = q.chin[0], Z = q.chin[1], koala = kind === 3, panda = kind === 2, sn = p.snout / 100, ek = p.earSize / 100 * k, et = Math.round(p.ears), dark = c.paint('mark'), e, my = Y + 8 * k;
          var big = et === 2 || (koala && et === 0), er = (big ? 11 : et === 1 ? 6.2 : 8) * ek, pos = big ? [20 * k, Y + 25 * k, Z - 1] : [15 * k, Y + 31 * k, Z - 1];
          e = earPair({ out: et === 3 ? grow2(EAR.cat, 2) : disc2(er), in: et === 3 ? null : disc2(er * 0.62), at: pos, tilt: et === 3 ? -22 : 0, k: et === 3 ? ek * 0.8 : 1, half: 3.4 });
          var fluff = big ? [mirror(any([0.2, 0.9, 1.6, 2.3].map(function (a) { return ball([pos[0] + er * 0.86 * Math.sin(a), pos[1] + er * 0.86 * Math.cos(a), Z - 1], 3.4 * ek); })))] : [];
          var headF = any([ell([0, Y + 18 * k, Z], [20.6 * k, 17 * k, 16.8 * k]), ell([0, Y + 11.4 * k, Z + 1], [20.4 * k, 12 * k, 15.6 * k])], 5), muz = ell([0, my + 1.4 * k, Z + 14 * k], [8.8 * k, 6.8 * k, 7.2 * k * sn]);
          var small = q.upright ? [[0, 8, -17 * w, 5.6], [0, 9, -21 * w, 5.8]] : pose === 'stand' ? [[0, 27, -34 * w, 5.4], [0, 27, -37 * w, 5.6]] : [[0, 9, -26 * w, 5.4], [0, 9, -31 * w, 5.8]];
          var ey = Y + 17 * k;
          return {
            q: q, head: [headF, muz], headK: 2, tail: small, legColor: panda ? function () { return dark; } : null, tailColor: panda ? dark : null,
            more: [{ id: 'ears', f: any([e.f].concat(fluff), 1.5), k: 1.2, color: panda ? dark : c.paint('mark') }],
            face: { ex: (panda ? 9.4 : 9) * k, ey: ey, es: koala ? 0.9 : 0.94, my: my - 2 * k, mw: 4.6, cat: true, nose: koala ? ['oval', my + 5 * k, 1.35] : ['oval', my + 4.6 * k, 0.95], noseColor: c.paint('nose'), iris: panda ? null : c.paint('iris'), blush: [14.4 * k, Y + 9.6 * k] },
            after: function (R) {
              R.add('ears', 'earLining', e.lining, c.paint('pads'), { drop: 5, reach: 1 });
              R.patch('muzzle', function (x, y, z) { return Math.max(ell([0, my + 1.4 * k, Z + 15 * k], [9.4 * k, 7.4 * k, 9 * k * sn])(x, y, z), Z + 9 * k - z); }, c.paint('belly'), ['head'], 0.65);
              if (panda) R.patch('marksHead', mirror(function (x, y, z) { var a = x - 9.8 * k, b = y - ey + 0.6 * k, u = a * 0.86 + b * 0.5, v = b * 0.86 - a * 0.5; return Math.max(ell2([0, 0], [6 * k, 7.6 * k])(u, v), Z - z); }), dark, ['head']);
              if (panda) R.patch('marks', function (x, y, z) { return Math.max(Math.abs(y - (q.upright ? q.neckY - 7 : q.neckY - 8) + (q.upright ? 0 : 0.25 * z)) - 6, q.upright ? -9 : -4 - z); }, dark, ['body'], 0.5);
              var pt = Math.round(p.patch), s = p.patchSize / 100, m;
              if (pt && q.belly && !panda) {
                m = pt === 1 ? tummy(q, s) : pt === 2 ? function (x, y, z) { return Math.max(heart2(10 * s * w)(x, y - q.belly[0]), -1 - z); } : function (x, y, z) { return Math.max(Math.hypot(x, y - q.belly[0]) - 10.4 * s * w, -1 - z); };
                R.patch('belly', m, c.paint('belly'), ['body'], 0.7);
              }
              if (q.pose === 'teddy') q.paws.forEach(function (a) { if (a.hind) R.add(a.id, 'toes' + a.id.charAt(0).toUpperCase() + a.id.slice(1), any([[0, 6.6, 3.7, 3.2], [-3.4, 11.4, 1.5, 1.5], [0, 12.7, 1.6, 1.6], [3.4, 11.4, 1.5, 1.5]].map(function (t) { var h = R.hit([a.s * a.px + t[0], t[1], 12], [0, 0, 1], a.id); return ell([h.p[0], h.p[1], h.p[2]], [t[2], t[3], 0.8]); })), c.paint('pads'), { drop: 4, reach: 1 }); });
            },
            toes: q.pose === 'teddy' ? null : [c.paint('pads'), 'toe', 4], hc: [0, Y + 18 * k, Z], hr: [21 * k, 17 * k, 17 * k], turns: { ears: { p: q.pivot, kind: 'head' } }, stage: { wide: 42, turn: q.upright ? -0.3 : -0.5, mid: q.upright ? 2 : -7 }
          };
        });
      }
