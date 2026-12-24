      // -----------------------------------------------------------------------
      // Penguin Pals: a penguin, with a chick beside it if you like
      // -----------------------------------------------------------------------
      var WARDROBE = [RACK.hat, RACK.eyewear, RACK.neck, UP_BACK, RACK.hold];
      var PAINTS = { fur: ['Feathers', ['Blueberry', 'Liquorice', 'Liquorice', 'Sky']], belly: ['Tummy and face', 'Cream'], beak: ['Beak and feet', ['Tangerine', 'Tangerine', 'Carrot', 'Tangerine']], mark: ['Crest and cheek patches', ['Sky', 'Gold', 'Gold', 'Blueberry']], chick: ['Chick', 'Silver'], iris: ['Eye rims', ['Cream', 'Cream', 'Cherry', 'Cream']] };
      function buildPenguin(p, draft) {
        return figure(p, draft, PAINTS, p.kind, WARDROBE, function (c) {
          var k = c.k, w = c.w, kind = Math.round(p.kind), Y = 35, ey = Y + 15 * k, fl = p.flipper / 100, fp = Math.round(p.flipperPose), pal = p.pal >= 1, tall = kind === 1 ? 4 : 0;
          Y += tall; ey += tall;
          var bodyF = any([ell([0, 20 + tall / 2, -1], [19 * w, 22 + tall / 2, 17 * w]), ell([0, 8, 0], [17.4 * w, 10, 16 * w]), cap([0, 28 + tall, -1], [0, Y + 4, 0], 13 * w, 12)], 4), headF = any([ell([0, Y + 15.6 * k, 0], [18.4 * k, 16 * k, 16.4 * k]), ell([0, Y + 9 * k, 0.6], [18 * k, 10.4 * k, 15.4 * k])], 4);
          function flip(pose) { var y = 31 + tall; return pose === 2 ? any([cap([15 * w, y - 2, -1], [25 * w, y + 8 * fl, 0], 5.4, 5), cap([25 * w, y + 8 * fl, 0], [29 * w, y + 19 * fl, 1], 5, 3.4)], 2) : pose === 1 ? any([cap([15 * w, y, -1], [22 * w, y - 9, -1], 5.2, 5), cap([22 * w, y - 9, -1], [27.4 * w, y - 9 - 9 * fl, 0], 5, 2.8)], 2) : any([ell([18.6 * w, y - 11 * fl, -1], [4.4, 13.6 * fl, 8]), ell([15 * w, y - 1, -1], [5, 5, 6])], 3); }
          var q = { body: bodyF, legs: {}, paws: [], pose: 'beg', upright: true, chin: [Y, 0], neckY: Y - 1, tail: [0, 6, -14], hand: [23 * w, 11], belly: [17, 17 * w, 16], back: [0, 24, -10], waist: 13, pivot: [0, Y - 1, -1] };
          var more = [{ id: 'wingL', f: side(flip(fp === 2 ? 2 : fp === 1 ? 0 : fp === 3 ? 1 : 0), -1), k: 1.6, color: c.paint('fur') }, { id: 'wingR', f: flip(fp === 1 || fp === 2 ? 2 : fp === 3 ? 1 : 0), k: 1.6, color: c.paint('fur') }, { id: 'rear', f: cap([0, 8, -12], [0, 3, -21], 6, 2.8), k: 3, color: c.paint('fur') }], px = -34 * w, ps = 0.58;
          if (pal) more.push({ id: 'chick', f: put(any([ell([0, 18, 0], [19, 21, 17]), ell([0, 42, 0], [19, 17, 17]), ell([18, 22, -1], [4.6, 11, 7]), ell([-18, 22, -1], [4.6, 11, 7]), ell([0, 6, 0], [16, 9, 15])], 4), [px, 0, 5], 0, ps), k: 0.5, color: c.paint('chick') });
          return {
            q: q, head: [headF], neckK: 4, more: more,
            face: { ex: 7.6 * k, ey: ey, es: 0.98, my: Y + 2 * k, iris: c.paint('iris'), blush: [12.4 * k, Y + 8.6 * k] },
            hc: [0, Y + 15.6 * k, 0], hr: [18.6 * k, 16 * k, 16.6 * k], stage: { turn: -0.3, mid: 2, wide: pal ? 48 : 38 },
            turns: Object.assign({ wingL: { p: [-16 * w, 30 + tall, -1], kind: 'arm' }, wingR: { p: [16 * w, 30 + tall, -1], kind: 'arm' }, rear: { p: [0, 6, -12], kind: 'tail' } }, pal ? { chick: { p: [px, 0, 5], kind: 'pal' } } : {}),
            fit: { hem: 7, backY: 22, k: 0.95 },
            after: function (R) {
              var b = c.paint('belly'), bk = c.paint('beak'), m = c.paint('mark'), dec = { drop: 6, reach: 1 };
              R.patch('belly', function (x, y, z) { return Math.max(any2d([ell2([0, 16], [14.4 * w, 15]), ell2([0, 27], [11 * w, 12 + tall])], 4)(x, y), -z); }, b, ['body'], 0.6);
              R.patch('disc', function (x, y, z) { var a = Math.abs(x); return Math.max(any2d([ell2([7.4 * k, ey + 0.6 * k], [8.4 * k, 9.4 * k]), ell2([0, Y + 7 * k], [13.6 * k, 9 * k])], 3)(a, y), 1 - z); }, b, ['head'], 0.55);
              R.add('head', 'beak', beak(R, 'head', Y + 10.4 * k, k * 1.02, 6.4 * k), bk, dec);
              R.add('body', 'feet', any([-1, 1].map(function (s) { return any([-1, 0, 1].map(function (t) { return cap([s * 9 * w, 2.6, 8], [s * 9.4 * w + t * 4.6, 2, 19 - Math.abs(t) * 1.4], 3.6, 2.5); }), 1.4); })), bk, { drop: 6 });
              if (kind === 2) R.add('head', 'crest', mirror(any([[14, 3, 0], [17, -1, -2], [17.6, -5, -4]].map(function (v) { return path([[8 * k, ey + 9 * k, 11 * k + v[2]], [13.4 * k, ey + 11 * k + v[1] * 0.6, 8 * k + v[2]], [(v[0] + 6) * k, ey + (15 + v[1]) * k, 5 * k + v[2]]].map(function (u, i) { return u.concat([2, 1.8, 0.8][i]); })); }))), m, { drop: 14 });
              if (kind === 1) { R.patch('marksHead', mirror(function (x, y, z) { return Math.max(ell2([15.6 * k, Y + 8.6 * k], [4 * k, 7.4 * k])(x, y), -5 - z); }), m, ['head'], 0.7); R.patch('marks', function (x, y, z) { return Math.max(ell2([0, Y - 2], [9.4, 7])(x, y), 2 - z); }, m, ['body'], 0.8); }
              if (kind === 3 || kind === 0) R.add('head', 'crest', any([-1, 0, 1].map(function (t) { return path([[t * 1.6, Y + 30 * k, 0, 2.4], [t * 3, Y + 35.4 * k, -0.6, 1.8], [t * 6, Y + (39 - Math.abs(t) * 1.6) * k, -2.4, 0.8]]); })), c.fur, { drop: 8 });
              if (pal) {
                var at = function (x, y, z) { return [px + x * ps, y * ps, 5 + z * ps]; }, f0 = function (y) { return R.hit(at(0, y, 0), [0, 0, 1], 'chick').p[2]; };
                R.patch('chickFace', function (x, y, z) { x = Math.abs(x - px) / ps; y /= ps; return Math.max(any2d([ell2([7.4, 44], [8.4, 9]), ell2([0, 36], [12, 8]), ell2([0, 14], [13, 13])], 3)(x, y) * ps, 5 - z); }, b, ['chick'], 0.55);
                R.add('chick', 'chickBeak', ell([px, 37.4 * ps, f0(37.4) + 1], [2.7, 1.8, 3]), bk, dec);
                R.add('chick', 'chickFeet', any([-1, 1].map(function (s) { return ell([px + s * 5, 1.4, 14.6], [3.4, 2.6, 4.2]); })), bk, dec);
                var ck = R.key; [-1, 1].forEach(function (s) { var h = R.hit(at(s * 7.4, 45, 0), [0, 0, 1], 'chick').p, nm = s < 0 ? '2' : '3', wide = Math.round(p.eyes) !== 2; R.key = ck + wide; R.add('chick', 'eyes' + nm, ell(h, wide ? [2.2, 2.6, 0.9] : [2.4, 0.8, 0.9]), '#24222c', dec); if (wide) R.add('chick', 'shine' + nm, ell([h[0] + 0.4, h[1] + 0.9, h[2] + 0.7], [0.85, 0.9, 0.6]), '#ffffff', dec); });
              }
            }
          };
        });
      }
