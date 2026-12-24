      // -----------------------------------------------------------------------
      // Elephant Builder
      // -----------------------------------------------------------------------
      var WARDROBE = [RACK.hat, RACK.eyewear, RACK.neck, RACK.saddle, RACK.paws, RACK.tailwear, RACK.hold];
      var PAINTS = { fur: ['Skin', ['Silver', 'Cocoa']], ear: ['Ears', ['Silver', 'Cocoa']], lining: ['Ear lining', 'Blush'], tusk: ['Tusks', 'Cream'], nail: ['Toenails', 'Cream'], mark: ['Markings', ['Sky', 'Peach']], iris: ['Eye rims', 'Cream'] };
      function buildElephant(p, draft) {
        return figure(p, draft, PAINTS, p.kind, WARDROBE, function (c) {
          var k = c.k, w = c.w, mam = Math.round(p.kind) === 1, pose = ['stand', 'sit', 'lie'][Math.round(p.pose)], q = quad(pose, { w: w * 1.12, r: 1.2 * p.legs / 100, foot: 1.12, up: 1 }), Y = q.chin[0], Z = q.chin[1], ek = p.ears / 100 * k * (mam ? 0.62 : 1), tw = p.trunkW / 100, tr = Math.round(p.trunk), ts = p.tusks / 100, low = Y < 30 ? 5 : 0, pts, y0 = q.tail[1], z0 = q.tail[2];
          var headF = any([ell([0, Y + 18 * k, Z], [19.4 * k, 17.4 * k, 16.4 * k]), ell([0, Y + 10 * k, Z + 2], [16.4 * k, 11 * k, 14 * k])].concat(mam ? [ell([0, Y + 32 * k, Z - 1], [10 * k, 9 * k, 9.6 * k])] : []), 6), fz = Z + 15 * k;
          if (tr === 0) pts = [[0, Y + 11 * k, fz - 4, 7.6], [0, Y + 5 * k, fz + 3, 7.2], [0, Y - 6, fz + 6, 6.4], [0, Math.max(Y * 0.36, 9), fz + 7, 5.8], [0, 5.4, fz + 9, 5.2], [0, 4.8, fz + 16, 4.8]];
          else if (tr === 1) pts = [[0, Y + 11 * k, fz - 4, 7.6], [0, Y + 9 * k, fz + 4, 7], [0, Y + 13 * k, fz + 12, 6.2], [0, Y + 22 * k, fz + 16, 5.4], [0, Y + 31 * k, fz + 15, 5], [0, Y + 36 * k, fz + 18, 5.2]];
          else pts = [[0, Y + 11 * k, fz - 4, 7.6], [0, Y + 5 * k, fz + 3, 7.2], [0, Y - 3, fz + 5, 6.4], [0, Y - 9 + low, fz + 9, 5.6], [0, Y - 8 + low, fz + 15, 5], [0, Y - 1 + low, fz + 17, 4.6]];
          pts = curve(pts, 5).map(function (v) { return [v[0], v[1], v[2], v[3] * tw * (0.5 + 0.5 * k)]; });
          var trunkF = rope(pts), folds = function (x, y, z) { var d = trunkF(x, y, z); return d > 3 ? d : d + 0.35 * Math.cos((tr === 1 ? y : y - z * 0.7) * 1.7); };
          var outE = grow2(any2d([ell2([9, 3], [12, 14]), ell2([4, -7], [8, 8]), rod2([4, -7], [-4, -11], 5, 3)], 5), 0), ear = mirror(put(slab(outE, 2.3, 1.9), [15 * k, Y + 20 * k, Z - 3 * k], 4, ek, 0, -20)), lin = mirror(put(function (x, y, z) { return Math.max(slab(grow2(outE, -2.6), 3.2, 0.5)(x, y, z), 1 - z); }, [15 * k, Y + 20 * k, Z - 3 * k], 4, ek, 0, -20));
          var tail = curve(pose === 'stand' ? [[0, y0 + 3, z0 + 5, 3.6], [0, y0 - 2, z0 - 4, 3.2], [1, 13, z0 - 6, 2.9], [3, 4.4, z0 - 8, 3.4]] : [[0, y0 + 1, z0 + 5, 3.8], [4, 4, z0 - 6, 3.4], [12, 3.6, z0 - 9, 3.2], [20, 3.8, z0 - 6, 3.6]], 4), e = tail[tail.length - 1];
          var tooth = mirror(rope(curve([[8.4 * k, Y + 7 * k, Z + 10 * k, 3], [9.6 * k, Y + 7 * k, Z + 10 * k + 9 * ts, 2.8], [9.6 * k, Y + 7 * k + 7 * ts * (mam ? 1.7 : 1), Z + 10 * k + 15 * ts, 1.7]], 4)));
          return {
            q: q, head: [headF], tail: tail, tip: { f: any([ell(e, [3.8, 3.8, 4.6])]), color: c.paint('mark') },
            more: [{ id: 'ears', f: ear, k: 6, color: c.paint('ear') }, { id: 'trunk', f: folds, k: 6, color: c.fur || c.paint('fur') }],
            face: { ex: 11.4 * k, ey: Y + 19 * k, es: 0.94, my: Y + 5 * k, iris: c.paint('iris'), blush: [14 * k, Y + 11 * k] },
            toes: [c.paint('nail'), 'toe', 3], hc: [0, Y + (mam ? 21 : 18) * k, Z], hr: [20 * k, (mam ? 20 : 17.4) * k, 16.4 * k], stage: { turn: -0.6, mid: pose === 'stand' ? -4 : -3 },
            turns: { ears: { p: q.pivot, kind: 'head' }, trunk: { p: [0, Y + 8 * k, Z + 12 * k], kind: 'trunk', on: 'head', k: tr === 0 ? 0.25 : 1 } },
            after: function (R) {
              R.add('ears', 'earLining', lin, c.paint('lining'), { drop: 5, reach: 1 });
              if (ts > 0.05) R.add('head', 'tusks', tooth, c.paint('tusk'), { drop: 30 });
              var m = Math.round(p.marks), mk = c.paint('mark');
              if (mam) R.add('head', 'marksHead', blob(any([-1, 0, 1].map(function (t) { return cap([t * 4 * k, Y + 39 * k, Z + 1], [t * 6.4 * k, Y + 31 * k, Z + 10 * k], 4 * k, 2 * k); }), 1), 0.4, 1), mk, { drop: 8 });
              if (m === 1) R.patch('marks', speckle(R, 16, q.back, [14, 20], 2.8), mk, ['body', 'legHL', 'legHR']);
              if (m === 2) R.patch('marks', (function (s) { return function (x, y, z) { var d = 9; s.forEach(function (v) { d = Math.min(d, Math.hypot(heart2(4.4)(x - v[0], y - v[1]), 0) * (heart2(4.4)(x - v[0], y - v[1]) < 0 ? -1 : 1)); }); return Math.max(d, z - 3); }; })([[0, 40], [0, 30], [-9, 26], [9, 26]]), mk, ['body', 'legHL', 'legHR']);
              if (m === 3) R.patch('marksHead', function (x, y, z) { return Math.max(Math.min(Math.max(flower2(6, 5.4 * k, 2 * k)(x, y - Y - 28 * k), 1.2 * k - Math.hypot(x, y - Y - 28 * k)), Math.hypot(x, y - Y - 20.6 * k) - 1.3 * k, Math.hypot(Math.abs(x) - 7 * k, y - Y - 28 * k) - 1.2 * k), Z - z); }, mk, ['head']);
            }
          };
        });
      }
