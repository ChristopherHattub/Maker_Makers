      // -----------------------------------------------------------------------
      // Dragon Maker
      // -----------------------------------------------------------------------
      var WARDROBE = [RACK.hat, RACK.eyewear, RACK.neck, RACK.saddle, RACK.paws, RACK.tailwear, RACK.hold];
      var PAINTS = { fur: ['Scales', 'Mint'], belly: ['Tummy plates', 'Butter'], horn: ['Horns and claws', 'Cream'], wing: ['Wing panels', 'Teal'], spike: ['Back spikes', 'Tangerine'], mark: ['Markings and tail tip', 'Teal'], jewel: ['Gem', 'Cherry'], iris: ['Eye rims', 'Cream'] };
      function buildDragon(p, draft) {
        return figure(p, draft, PAINTS, 0, WARDROBE, function (c) {
          var k = c.k, w = c.w, pose = ['sit', 'stand', 'beg', 'curl', 'lie'][Math.round(p.pose)], q = quad(pose, { w: w, r: 1, foot: 1.04, up: 1, neck: pose === 'curl' ? 0 : 2, arm: p.pose === 2 ? 'wave' : '' }), Y = q.chin[0], Z = q.chin[1], ey = Y + 18 * k, hs = p.horns / 100 * k, hk = Math.round(p.hornKind), er = Math.round(p.ears), tl = p.tail / 100, y0 = q.tail[1], z0 = q.tail[2], l = [], sz = Z + 12.6 * k;
          var headF = any([ell([0, Y + 18.6 * k, Z], [18.6 * k, 16.6 * k, 16 * k]), ell([0, Y + 11.4 * k, Z + 2 * k], [16.6 * k, 10.6 * k, 14 * k])], 5), muz = any([ell([0, Y + 9 * k, sz], [11.4 * k, 7.4 * k, 9.4 * k]), mirror(ell([4.2 * k, Y + 13 * k, sz + 5.6 * k], [3.6 * k, 3 * k, 3.4 * k]))], 2), brow = mirror(ell([9 * k, ey + 6.4 * k, Z + 11 * k], [6 * k, 2.8 * k, 4 * k]));
          var ears = none, lining = null;
          if (er === 0) { ears = mirror(put(slab(grow2(poly2([[-2, -4], [16, 5], [9, 7], [11, 13], [3, 9], [-2, 6]]), 1), 1.9, 1.2), [16 * k, Y + 20 * k, Z - 4 * k], 8, k)); lining = mirror(put(function (x, y, z) { return Math.max(slab(grow2(poly2([[1, 0], [11, 5.4], [6, 5.6], [7.4, 9.4], [2.6, 6.6]]), 0.3), 2.4, 0.4)(x, y, z), -z); }, [16 * k, Y + 20 * k, Z - 4 * k], 8, k)); }
          else if (er === 1) { ears = mirror(put(slab(grow2(EAR.leaf, 1), 2.2, 1.4), [14 * k, Y + 25 * k, Z - 3 * k], -44, k)); lining = mirror(put(function (x, y, z) { return Math.max(slab(grow2(EAR.leaf, -1.6), 2.7, 0.4)(x, y, z), -z); }, [14 * k, Y + 25 * k, Z - 3 * k], -44, k)); }
          var pts = curve(pose === 'curl' ? [[8, 7, z0 + 4, 7], [27 * w, 6.4, -20, 6.4], [34 * w, 5.6, 0, 5.6], [30, 4.6, 20 * tl, 4.4], [18, 4, 33 * tl, 3.4]]
            : pose === 'stand' ? [[0, y0 - 1, z0 + 6, 9], [1, y0 - 10, z0 - 7, 7.6], [8, 7, z0 - 16 * tl, 6.2], [21 * tl, 5, z0 - 20 * tl, 5], [33 * tl, 4, z0 - 14 * tl, 3.6]]
            : [[0, 10, z0 + 7, 9], [6, 7.4, z0 - 7, 7.4], [20 * tl, 6, z0 - 11 * tl, 6], [34 * tl, 4.8, z0 - 2, 4.8], [39 * tl, 4, z0 + 13 * tl, 3.6]], 6), e = pts[pts.length - 1], b4 = pts[pts.length - 4], ang = Math.atan2(e[0] - b4[0], e[2] - b4[2]) / TAU * 360, tk = Math.round(p.tailTip);
          var tip = [poly2([[-2.4, -3], [2.4, -3], [8, 3], [0, 13], [-8, 3]]), heart2(8.4), star2(5, 8.8, 4.4), any2d([rod2([0, 0], [0, 10], 5, 1), rod2([0, 2], [5, 7], 4, 1), rod2([0, 2], [-5, 7], 4, 1)], 1)][tk], flatTip = function (x, y, z) { return pillow(tip, 1.5, 2.6)(x, tk === 1 ? 5 - z : z - (tk === 2 ? 6 : 0), y); };
          var turns = { ears: { p: q.pivot, kind: 'head' } };
          return {
            q: q, head: [headF, muz, brow], headK: 2.6, tail: pts, tip: { f: put(flatTip, [e[0], 3, e[2]], 0, 1, 0, -ang), color: c.paint('mark') }, more: er < 2 ? [{ id: 'ears', f: ears, k: 1.4, color: c.fur || c.paint('fur') }] : [],
            face: { ex: 9.8 * k, ey: ey, es: 1.02, my: Y + 6 * k, mw: 6.4, nose: ['holes', Y + 13 * k, 0.9, 4.4], noseColor: mix(c.paint('fur'), '#3a1c14', 0.6), iris: c.paint('iris'), blush: [12.8 * k, Y + 11.4 * k] }, toes: [c.paint('horn'), 'claw', 3],
            hc: [0, Y + 18.6 * k, Z], hr: [18.6 * k, 17 * k, 16 * k], stage: { turn: pose === 'sit' ? -0.5 : -0.45, mid: q.upright ? 0 : -6, wide: 46 }, turns: turns,
            after: function (R) {
              var hc = c.paint('horn'), sp = c.paint('spike'), mk = c.paint('mark'), i;
              if (lining) R.add('ears', 'earLining', lining, c.paint('wing'), { drop: 5, reach: 1 });
              if (hk < 5) {
                var h = [curve([[9 * k, Y + 31 * k, Z - 2, 3.6 * k], [11.6 * k, Y + 31 * k + 9 * hs, Z - 4, 2.9 * k], [10.4 * k, Y + 31 * k + 18 * hs, Z - 7, 1.9 * k], [8.6 * k, Y + 31 * k + 24 * hs, Z - 6, 0.9 * k]], 5), [[8 * k, Y + 31 * k, Z - 1, 3.4 * k], [12 * k, Y + 31 * k + 17 * hs, Z - 9 * hs, 1]], null, [[8.6 * k, Y + 31 * k, Z, 3.6 * k], [9.4 * k, Y + 31 * k + 6 * hs, Z, 3 * k]], null][hk];
                if (hk === 2) h = any([rope([[8 * k, Y + 31 * k, Z - 1, 2.4 * k], [12 * k, Y + 31 * k + 11 * hs, Z - 3, 2], [12 * k, Y + 31 * k + 22 * hs, Z - 4, 1.4]]), rope([[12 * k, Y + 31 * k + 10 * hs, Z - 3, 1.9], [18 * k, Y + 31 * k + 17.6 * hs, Z - 2, 1.4]]), rope([[12 * k, Y + 31 * k + 14 * hs, Z - 3, 1.7], [7.6 * k, Y + 31 * k + 19 * hs, Z - 1, 1.3]])]);
                else if (hk === 4) h = rope([[0, Y + 32 * k, Z + 6 * k, 4 * k], [0, Y + 32 * k + 21 * hs, Z + 12 * k, 1]]); // one horn, like a unicorn
                else { h = rope(h); h = (function (f) { return function (x, y, z) { var d = f(x, y, z); return d > 2 ? d : d + 0.3 * Math.cos(y * 1.9); }; })(h); }
                R.add('head', 'horns', mirror(h), hc, { drop: 8 });
              }
              var sk = Math.round(p.spikes);
              if (sk) {
                var make = [null, function (s) { return cap([0, 0, 0], [0, 6.6 * s, 0], 3.2 * s, 0.8); }, function (s) { return put(slab(poly2([[-4.4, -1], [4.4, -1], [5, 3], [0, 9.6], [-5, 3]]), 1.4, 0.7), [0, 0, 0], 0, s, 0, 90); }, function (s) { return put(slab(heart2(5), 1.6, 0.8), [0, 3.4 * s, 0], 0, s, 0, 90); }, function (s) { return ball([0, 1.4 * s, 0], 3.2 * s); }][sk], s2 = spine(R, q, pts, pose === 'curl' ? 3 : 4, make, p.spikeSize / 100);
                if (s2.body) R.add('body', 'spikes', s2.body, sp, { drop: 14 });
                if (s2.tail) R.add('tail', 'spikesTail', s2.tail, sp, { drop: 6 });
                R.add('head', 'spikesHead', any([[35.4, 1, 0.8], [33.4, -9, 0.85], [25, -15.6, 0.9]].map(function (v, n) { return standOn(make(v[2] * k * p.spikeSize / 100), [0, Y + v[0] * k - 0.8, Z + v[1] * k], [0, [1, 0.8, 0.5][n], [0, -0.5, -0.8][n]]); })), sp, { drop: 10 });
              }
              if (p.plates >= 1 && q.belly) {
                var by = q.belly[0], m = ell2([0, by], [8.8 * w, q.belly[2] + 2]), lines = Math.round(p.plates) === 1;
                R.patch('belly', function (x, y, z) { var u = ((y + 0.055 * x * x) / 6 % 1 + 1) % 1; return Math.max(m(x, y), -1 - z, lines ? 0.55 - u * 6 : -9, 1 - y); }, c.paint('belly'), ['body'], 0.8);
              }
              var mr = Math.round(p.marks);
              if (mr === 1) { R.patch('marks', speckle(R, 18, q.back, [14, 20], 2.1), mk, ['body', 'legHL', 'legHR', 'tail']); R.patch('marksHead', function (x, y, z) { var d = 9; [[0, 29], [-4, 26.6], [4, 26.6], [0, 24.4]].forEach(function (v) { d = Math.min(d, Math.hypot(x - v[0] * k, y - Y - v[1] * k) - 1.5 * k); }); return Math.max(d, Z - z); }, mk, ['head']); }
              if (mr === 2) R.patch('marks', function (x, y, z) { return Math.max(Math.abs(((z + 0.4 * Math.abs(x) - 0.3 * y) / 9 % 1 + 1) % 1 - 0.5) * 9 - 1.7, 9 - y, z - 3); }, mk, ['body', 'legHL', 'legHR']);
              if (p.gem >= 1) R.add('head', 'gem', R.onFront('head', function (x, y, z) { return Math.max(Math.abs(x) * 0.8 + Math.abs(y) * 0.6 + Math.abs(z) * 0.7 - 3 * k, Math.abs(z) - 2); }, 0, Y + 28 * k), c.paint('jewel'), { drop: 5 });
              if (p.wings) { var ws = 1.14 * p.wingSize / 100, at = { sit: [6, 33, -14], stand: [6, 36, -6], beg: [6, 32, -14], curl: [8, 20, -10], lie: [6, 24, -8] }[pose]; addWings(R, turns, Math.round(p.wings) - 1, [at[0] * w, at[1], at[2]], ws, lerp(34, 4, p.spread / 100), c.fur, c.paint('wing'), 26); }
            }
          };
        });
      }
