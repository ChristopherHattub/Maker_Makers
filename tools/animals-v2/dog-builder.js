      // -----------------------------------------------------------------------
      // Dog Builder
      // -----------------------------------------------------------------------
      var WARDROBE = [RACK.hat, RACK.eyewear, RACK.neck, RACK.saddle, RACK.paws, RACK.tailwear, RACK.hold];
      var PAINTS = { fur: ['Coat', 'Peach'], mark: ['Markings', 'Cocoa'], ear: ['Ears', 'Cocoa'], belly: ['Chest and muzzle', 'Cream'], nose: ['Nose', 'Liquorice'], iris: ['Eye rims', 'Cream'] };
      function buildDog(p, draft) {
        return figure(p, draft, PAINTS, 0, WARDROBE, function (c) {
          var k = c.k, w = c.w, pose = ['sit', 'stand', 'lie', 'beg', 'curl'][Math.round(p.pose)], q = quad(pose, { w: w, r: 1.02, foot: 1.02, up: p.legs - 6 }), Y = q.chin[0], Z = q.chin[1], sn = p.snout / 100, my = Y + 7.6 * k, ek = p.earSize / 106 * k, et = Math.round(p.ears), coat = Math.round(p.coat), ey = Y + 17.4 * k, tl = p.tail / 100, tk = Math.round(p.tailKind), e;
          var headF = any([ell([0, Y + 18.4 * k, Z], [18.8 * k, 16.4 * k, 16.4 * k]), ell([0, Y + 10.4 * k, Z + 1], [17.6 * k, 11 * k, 14.6 * k])], 5), zs = Z + (12 + 7 * sn) * k, muz = any([ell([0, my + 2.2 * k, zs], [8.2 * k, 6.4 * k, (7 + 3 * sn) * k]), mirror(ell([3.6 * k, my + 0.6 * k, zs + (2 + 2 * sn) * k], [4.8 * k, 4.4 * k, 4.6 * k]))], 2);
          if (et === 0) e = { f: mirror(put(any([ell([0, -8, 0], [6, 11.6, 3.4]), ell([-2, 1, 0], [5, 4.4, 4])], 3), [18.4 * k, Y + 27 * k, Z - 1], 14, ek, 0, 14)) };
          else if (et === 1) e = earPair({ out: grow2(EAR.cat, 2), at: [12.4 * k, Y + 29 * k, Z - 2 * k], tilt: -14, k: ek * 0.98 });
          else if (et === 2) e = { f: mirror(put(any([slab(grow2(poly2([[-5, -4], [5, -4], [5.4, 2], [0.6, 7], [-5, 3]]), 2), 2.6, 1.7), put(ell([1, 3.6, 3], [6, 4.4, 2.6]), [0, 0, 0], -10)], 1.4), [13 * k, Y + 30 * k, Z - 2 * k], -20, ek)) };
          else e = { f: mirror(put(any([ell([0, -13, 0], [5.6, 17, 3.6]), ell([-2, 1, 0], [5, 4.4, 4])], 3), [18.4 * k, Y + 27 * k, Z - 1], 12, ek, 0, 10)) };
          var y0 = q.tail[1], z0 = q.tail[2], pts;
          if (tk === 1) pts = [[0, y0 + 2, z0 + 4, 5.4], [0, y0 + 8, z0 - 3, 5]]; // stub
          else if (tk === 2) pts = curve([[0, y0 + 4, z0 + 5, 5.6], [0, y0 + 14, z0 - 5, 5.4], [2, y0 + 23, z0 - 4, 5.2], [4, y0 + 25, z0 + 3, 4.8], [5, y0 + 19, z0 + 5, 4.2]], 4); // curled over the back
          else if (pose === 'curl') pts = curve([[8, 5, z0 + 4, 5.4], [27 * w, 5, -20, 5.2], [33 * w, 5, -2, 4.8], [30, 4.6, 16 * tl, 4]], 5);
          else pts = curve([[0, y0 + 2, z0 + 6, 5.6], [2, y0 + 8, z0 - 5, 5.2], [6, y0 + 19 * tl, z0 - 13 * tl, 4.7], [9, y0 + 31 * tl, z0 - 15 * tl, 3.6]], 5); // wagging
          return {
            q: q, head: [headF, muz], headK: 2.4, tail: pts, more: [{ id: 'ears', f: e.f, k: 1, color: c.paint('ear') }],
            face: { ex: 8.8 * k, ey: ey, es: 0.96, my: my - 1.6 * k, mw: 5, cat: true, nose: ['oval', my + 5.4 * k, 1.05], noseColor: c.paint('nose'), iris: c.paint('iris'), blush: [13.4 * k, Y + 10 * k] },
            toes: [c.paint('belly'), 'toe', 4], hc: [0, Y + 18.4 * k, Z], hr: [19.4 * k, 16.4 * k, 16.4 * k], turns: { ears: { p: q.pivot, kind: 'head' } }, stage: { turn: pose === 'sit' ? -0.55 : -0.48, mid: q.upright ? 1 : -7 },
            after: function (R) {
              var m = c.paint('mark'), b = c.paint('belly');
              if (e.lining) R.add('ears', 'earLining', e.lining, b, { drop: 5, reach: 1 });
              if (p.muzzle >= 1) R.patch('muzzle', function (x, y, z) { return Math.min(ell([0, my + 1.6 * k, zs + 2 * k], [9.4 * k, 7.6 * k, (10 + 3 * sn) * k])(x, y, z), p.muzzle >= 2 ? Math.max(Math.abs(x) - 2.4 * k - Math.max(0, y - Y - 26 * k) * 0.25, my - y, Z - z) : 9); }, b, ['head'], 0.65);
              if (p.bib >= 1) R.patch('belly', pose === 'sit' ? function (x, y, z) { return Math.max(ell2([0, 26], [8.8 * w, 17])(x, y), -z); } : q.belly ? tummy(q, 0.9) : none, b, ['body'], 0.6);
              if (coat === 1) R.patch('marksHead', function (x, y, z) { return Math.max(Math.hypot(x - 10 * k, (y - ey) * 0.86, 0) - 8.4 * k, Z - 2 - z); }, m, ['head']);
              if (coat === 1 || coat === 2) R.patch('marks', function (x, y, z) { return coat === 2 ? Math.max(ell([0, q.back[1] + 10, q.back[2]], [40, 14, 19])(x, y, z), z + 1) : Math.hypot(x - 11, y - q.back[1] - 8, z - q.back[2] + 2) - 11; }, m, ['body', 'legHL', 'legHR']);
              if (coat === 3) R.patch('marksHead', function (x, y, z) { var a = Math.abs(x); return Math.max(ey + 1 + 7 * k * Math.cos(a / (5.4 * k)) - y, Math.abs(z - Z) < 40 ? -9 : 9); }, m, ['head']);
              if (coat === 3) R.patch('marks', function (x, y, z) { return Math.max(q.back[1] + 4 + 1.4 * Math.sin(z * 0.7) - y, z - 3); }, m, ['body', 'legHL', 'legHR', 'tail']);
              if (coat === 4) { R.patch('marks', speckle(R, 22, q.back, [14, 20], 2.6), m, ['body', 'legHL', 'legHR', 'tail']); R.patch('marksHead', function (x, y, z) { var d = 9; [[-8, 29, 2.4], [3, 31, 2], [13, 25, 1.8], [-15, 21, 1.8], [9.6, 32, 1.4]].forEach(function (s) { d = Math.min(d, Math.hypot(x - s[0] * k, y - Y - s[1] * k) - s[2] * k); }); return Math.max(d, Z - z); }, m, ['head']); }
              if (coat === 5) R.patch('marksLegs', function (x, y) { return y - 7.6; }, b, c.legs);
            }
          };
        });
      }
