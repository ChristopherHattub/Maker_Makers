      // -----------------------------------------------------------------------
      // Crab & Lobster
      // -----------------------------------------------------------------------
      var WARDROBE = [RACK.hat, RACK.eyewear, RACK.neck, Object.assign({}, RACK.paws, { id: 'paws', label: 'Claws', items: [['Bare claws'], ['Striped socks', 'Mint', 'Cream'], ['Mittens', 'Sky', 'Butter'], ['Bangles', 'Gold', 'Cherry']] }), RACK.hold];
      WARDROBE.shape = function (p) { return '|' + (Math.round(p.hat) === 9 ? 2 : p.hat ? 1 : 0) + (p.eyewear ? 1 : 0); }; // the eye stalks make room for these
      var PAINTS = { fur: ['Shell', ['Coral', 'Cherry', 'Peach']], belly: ['Tummy', ['Peach', 'Blush', 'Cream']], claw: ['Claws', ['Coral', 'Cherry', 'Peach']], limb: ['Legs', ['Tangerine', 'Coral', 'Tangerine']], mark: ['Shell markings', ['Tangerine', 'Coral', 'Cocoa']], home: ['Hermit shell', 'Lilac'], swirl: ['Hermit shell swirl', 'Violet'], iris: ['Eye rims', 'Cream'] };
      function buildCrab(p, draft) {
        return figure(p, draft, PAINTS, p.kind, WARDROBE, function (c) {
          var k = c.k, w = c.w, kind = Math.round(p.kind), n = Math.round(p.legs), more = [], turns = {}, Y = kind === 1 ? 5 : 4, Z = kind === 0 ? 2 : 10, sw = p.wide / 100 * w, ck = p.clawSize / 100, bal = p.balance / 100, pose = Math.round(p.clawPose), tail = null, tip = null, i, eyeY = Y + 25 * k, stalk = p.hat ? 0.4 : p.stalks / 100;
          var body, headF;
          if (kind === 0) { body = any([ell([0, 9, -3], [22 * sw, 10, 17]), ell([0, 3.4, -2], [18 * sw, 5.6, 15])], 4); headF = any([ell([0, Y + 11 * k, Z - 1], [23 * k * p.wide / 100, 12.4 * k, 17 * k]), ell([0, Y + 6 * k, Z + 1], [19 * k * p.wide / 100, 6.6 * k, 15 * k])], 5); }
          else { body = any([ell([0, 9, -4], [14 * w, 10, 18]), ell([0, 3.4, -4], [12.6 * w, 5.4, 17])], 4); headF = any([ell([0, Y + 11 * k, Z], [17 * k, 12.4 * k, 15.4 * k]), ell([0, Y + 6 * k, Z + 1], [14.6 * k, 6.6 * k, 13.6 * k])], 5); }
          var ex = (kind === 0 ? 10 : 8.6), er = 7.6 * k, eyes = mirror(cap([ex * 0.86 * k, Y + 15 * k, Z + 4 * k], [ex * k, eyeY + 6 * (stalk - 0.4) * k, Z + 5 * k], 5.6 * k, er)), ey = eyeY + 6 * (stalk - 0.4) * k;
          if (p.eyewear || (p.hat && Math.round(p.hat) !== 9)) eyes = any([eyes, cap([-ex * k, ey - 1, Z + 4.4 * k], [ex * k, ey - 1, Z + 4.4 * k], 5.6 * k), ell([0, Y + 17 * k, Z + 3 * k], [ex * k, 11 * k, 7 * k])], 2); // something for glasses and hats to sit on
          // legs: bent rods with their tips on the bed
          function legs(s) {
            var l = [];
            for (var i = 0; i < n; i++) { var u = n > 1 ? i / (n - 1) : 0.5, a = lerp(kind === 0 ? 0.28 : 0.34, kind === 0 ? -0.85 : -0.6, u), x0 = (kind === 0 ? 15 * sw : 10 * w), z0 = lerp(6, -14, u), L = (kind === 0 ? 1 : 0.86) * p.legLen / 100; l.push(rope(curve([[x0, 5, z0, 4.2], [x0 + 11 * L * Math.cos(a), 3.6, z0 + 11 * L * Math.sin(a), 3.7], [x0 + 18 * L * Math.cos(a - 0.1), 2.6, z0 + 18 * L * Math.sin(a - 0.1), 3.2], [x0 + 22 * L * Math.cos(a - 0.2), 1.7, z0 + 22 * L * Math.sin(a - 0.2) - 1.6, 2.4]], 3))); }
            return s < 0 ? side(any(l, 0.6), -1) : any(l, 0.6);
          }
          if (n) more.push({ id: 'legsL', f: legs(-1), k: 1.6, color: c.paint('limb') }, { id: 'legsR', f: legs(1), k: 1.6, color: c.paint('limb') });
          turns.legsL = { p: [-14, 6, -4], kind: 'arms', n: 0 }; turns.legsR = { p: [14, 6, -4], kind: 'arms', n: 2 };
          // a claw: a round fist with two fingers, drawn pointing away from the body along +z, standing at the origin
          var open = pose === 3 ? 0.35 : 1;
          var fist = any([ell([0, 0, 1], [8, 7.4, 8.6]), rope([[4, 0, 5, 5.4], [7.4 + open * 2.4, 0, 12, 4.4], [2.6 + open * 4, 0, 19, 2]]), rope([[-3.4, 0, 5, 4.4], [-5.8 - open * 2, 0, 11.6, 3.6], [-2 - open * 3.4, 0, 17.4, 1.8]])], 1.2), claws = {}, paws = [], limbs = {};
          function arm(s) {
            var g = ck * (s > 0 ? bal : 2 - bal), up = pose === 2 && s > 0 || pose === 4, x0 = (kind === 0 ? 18 * sw : 10 * w), hand, f, pt, r = 4.4;
            if (up) { hand = [x0 + 13, 27, Z + 5]; f = any([rope([[x0 - 2, 8, Z + 2, r + 0.6], [x0 + 7, 12, Z + 6, r], [hand[0], hand[1] - 4, hand[2], r]]), put(function (x, y, z) { return fist(x, -z, y); }, hand, -8, g)], 1.6); pt = rope([[x0 - 2, 8, Z + 2, r + 0.6], [x0 + 7, 12, Z + 6, r], [hand[0], hand[1] - 4, hand[2], r]]); }
            else { var sp = pose === 1, tu = sp ? 24 : -14; hand = sp ? [x0 + 15, 5.6 * g, Z + 14] : [x0 + (kind === 0 ? 10 : 15), 5.6 * g, Z + 15]; pt = rope([[x0 - 3, 8, Z - 1, r + 0.6], [x0 + (sp ? 9 : 10), 7.4, Z + 4, r], [hand[0], hand[1], hand[2] - 3, r]]); f = any([pt, put(fist, hand, 0, g, 0, tu)], 1.6); }
            var id = s < 0 ? 'legFL' : 'legFR'; claws[id] = s < 0 ? side(f, -1) : f;
            turns[id] = { p: [s * x0, 8, Z], kind: up ? 'arm' : 'arms', n: s };
            paws.push({ id: id, s: s, hind: false, px: hand[0], pz: hand[2], top: 20 * g, fk: 1.2 * g, up: up });
          }
          arm(-1); arm(1);
          if (kind === 1) { // the tail: overlapping bands, then a fan
            var t = Math.round(p.segments), l = [];
            for (i = 0; i < t; i++) { var v = i / t, r = lerp(12.6, 8, v) * w; l.push(ell([0, r * 0.56, -16 - i * 7.2], [r, r * 0.86, 6.4])); }
            var ez = -16 - (t - 1) * 7.2; more.push({ id: 'tail', f: any(l, 0.6), k: 2, color: c.paint('fur') }); turns.tail = { p: [0, 5, -14], kind: 'tail' };
            more.push({ id: 'tailTip', f: any([-2, -1, 0, 1, 2].map(function (q) { return function (x, y, z) { var a = q * 0.52, X = x * Math.cos(a) + (z - ez + 3) * Math.sin(a), Zz = -x * Math.sin(a) + (z - ez + 3) * Math.cos(a); return ell([0, 2.4, -10], [5, 3, 9.4])(X, y, Zz); }; }), 0.4), k: 1, color: c.paint('limb') }); turns.tailTip = { p: [0, 5, -14], kind: 'tail' };
          }
          if (kind === 2) { // the hermit's borrowed house: a cone that winds up to a tip
            var hs = p.homeSize / 100, house = function (x, y, z) { x /= hs; y /= hs; z /= hs; return function (yy) { var a = Math.atan2(x, z + 17), r = Math.hypot(x, z + 17), turn = yy / 9.4 - a / TAU, b = Math.abs((turn % 1 + 1) % 1 - 0.5) * 2, R0 = 20.4 - Math.max(0, yy - 6) * 0.52; return smax((r - R0 - 1.7 * Math.sqrt(Math.max(1 - b * b, 0))) * 0.82, yy - 43, 4) * hs; }(y); };
            more.push({ id: 'house', f: house, k: 0.8, color: c.paint('home') }); turns.house = { p: [0, 0, 0], kind: 'still' };
          }
          var q = { body: body, legs: claws, paws: paws, pose: 'lie', chin: [Y, Z], neckY: Y + 2, tail: [0, 5, -14], seat: null, hand: [(kind === 0 ? 24 : 21) * w, Z + 28], belly: null, back: [0, 14, -8], pivot: [0, 5, Z - 6] };
          var up = p.hat && Math.round(p.hat) !== 9; // a hat rests on top of both eyes, a flower crown on the shell
          return {
            q: q, head: [headF, eyes], headK: 1.6, neckK: 5, more: more, turns: turns, legColor: function () { return c.paint('claw'); },
            face: { ex: ex * k, ey: ey, es: 0.98, my: Y + 6.4 * k, mw: 7, iris: c.paint('iris'), blush: [13.4 * k * (kind ? 0.86 : 1), Y + 8.6 * k] },
            hc: up ? [0, Y + 19 * k, Z - 1 * k] : [0, Y + 11 * k, Z - 3], hr: up ? [(ex + 6.6) * k, 13.4 * k, 11.6 * k] : [16 * k, 12.6 * k, 14 * k], hatK: kind === 0 ? 0.84 : 0.78, stage: { turn: -0.36, mid: kind === 1 ? -8 : 2, wide: kind === 1 ? 52 : 50, temple: (ex + 7) * k },
            fit: { paws: paws.map(function (a) { return a; }), neck: { y: Y + 3.4, z: Z, at: napeOf(any([body, headF], 4), Z - 20) } },
            after: function (R) {
              var mk = c.paint('mark'), m = Math.round(p.texture), b = c.paint('belly');
              R.patch('belly', function (x, y, z) { return Math.max(y - Y - 4.4 * k + 0.006 * x * x, Z + 3 - z); }, b, ['head'], 0.4);
              if (m === 1) { R.patch('marksHead', speckle(R, 13, [0, Y + 8 * k, Z - 4], [22, 20], 2.4 * k), mk, ['head']); }
              if (m === 2) R.patch('marksHead', function (x, y, z) { var a = Math.abs(x) / k, v = (y - Y) / k - 21 + a * 0.24 * 0; return Math.max(Math.abs(Math.hypot(a * 0.8, (z - Z) / k * 1 + 16) - 13.6) * k - 1.4, Y + 9 * k - y); }, mk, ['head']);
              if (m === 3) { var l = []; for (i = 0; i < 9; i++) { var a = lerp(-1.25, 1.25, i / 8), h = R.hit([0, Y + 9 * k, Z - 4], [Math.sin(a), 0.72 + 0.1 * Math.cos(a), -Math.cos(a) * 0.72], 'head').p; l.push(cap([h[0], h[1] - 1, h[2]], [h[0] * 1.06, h[1] + 4.4 * k, h[2] - 1.4], 2.5 * k, 0.8)); } R.add('head', 'spikes', any(l), mk, { drop: 6 }); }
              if (m === 4) R.patch('marksHead', function (x, y, z) { return Math.max(heart2(8 * k)(x, -(z - Z + 7 * k)), Y + 10 * k - y); }, mk, ['head']);
              if (kind === 1 && m) R.patch('marksTail', function (x, y, z) { return Math.max(Math.abs(((z + 19.6) / 7.2 % 1 + 1) % 1 - 0.5) * 7.2 - 1, 4 - y); }, mk, ['tail'], 0.5);
              if (kind === 2) R.patch('swirl', function (x, y, z) { var a = Math.atan2(x / (p.homeSize / 100), z / (p.homeSize / 100) + 17), t = y / (p.homeSize / 100) / 9.4 - a / TAU; return Math.abs((t % 1 + 1) % 1 - 0.0 - 0.5) * -9.4 + 3.5; }, c.paint('swirl'), ['house'], 0.4);
              if (p.feelers >= 1) { // two feelers that sweep up and back
                var fl = p.feelerLen / 100; R.add('head', 'feelers', mirror(rope(curve([[3.4 * k, Y + 17 * k, Z + 8 * k, 1.9], [5.6 * k, Y + (24 + 3 * fl) * k, Z + 8 * k, 1.8], [(9 + 9 * fl) * k * 1.4, Y + (28 + 16 * fl) * k + 6 * stalk, Z + 5 * k, 1.6], [(13 + 15 * fl) * k * 1.3, Y + (30 + 20 * fl) * k + 6 * stalk, Z + 3 * k, 2.2]], 4))), c.paint('limb'), { drop: 6 });
              }
              if (kind === 1) R.add('head', 'horn', (function () { var h = R.front('head', 0, Y + 18 * k).p; return cap([0, h[1], h[2] - 2], [0, h[1] + 3.4 * k, h[2] + 1], 2.6 * k, 1); })(), c.paint('fur'), { drop: 6 });
            }
          };
        });
      }
