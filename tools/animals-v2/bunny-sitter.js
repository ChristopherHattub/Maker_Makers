      // -----------------------------------------------------------------------
      // Bunny & Hare Sitter: cottontail, lop, hare and lionhead
      // -----------------------------------------------------------------------
      var WARDROBE = [RACK.hat, RACK.eyewear, RACK.neck, RACK.saddle, RACK.paws, RACK.hold];
      var PAINTS = { fur: ['Coat', ['Peach', 'Silver', 'Cocoa', 'Butter']], belly: ['Muzzle, tummy and tail', 'Cream'], mark: ['Markings and mane', ['Cocoa', 'Slate', 'Espresso', 'Tangerine']], pads: ['Ear lining', ['Blush', 'Blush', 'Peach', 'Blush']], nose: ['Nose', ['Bubblegum', 'Bubblegum', 'Espresso', 'Coral']], iris: ['Eye rims', ['Cocoa', 'Cream', 'Gold', 'Sky']], snack: ['Treat', 'Carrot'], green: ['Leaves and basket', 'Leaf'] };
      function bunnyLoaf(w) { // paws tucked in
        return {
          body: any([ell([0, 13, -9], [18.6 * w, 17, 21]), ell([0, 11, 6], [14.6 * w, 13, 13]), ell([0, 5, -4], [16.6 * w, 7, 22])], 5), legs: { legFL: ell([-6 * w, 3, 17], [4.8, 4.2, 6]), legFR: ell([6 * w, 3, 17], [4.8, 4.2, 6]) },
          paws: [-1, 1].map(function (s) { return { id: s < 0 ? 'legFL' : 'legFR', s: s, hind: false, px: 6 * w, pz: 18, top: 5, fk: 0.8 }; }),
          pose: 'lie', chin: [17, 7], neckY: 17, tail: [0, 8, -31], seat: { z: -13, drop: 3, front: -3 }, hand: [19 * w, 20], belly: null, back: [0, 14, -14], pivot: [0, 15, 5]
        };
      }
      function buildBunny(p, draft) {
        return figure(p, draft, PAINTS, p.species, WARDROBE, function (c) {
          var k = c.k, w = c.w, kind = Math.round(p.species), hare = kind === 2, pose = ['sit', 'loaf', 'beg', 'stand', 'curl'][Math.round(p.pose)];
          var q = pose === 'loaf' ? bunnyLoaf(w) : quad(pose, { w: w * (hare ? 0.9 : 1), r: hare ? 0.9 : 1, foot: hare ? 1.1 : 1.04, up: (hare ? 6 : -4) * p.legs / 100, neck: hare && pose !== 'curl' ? 3 : 0 }), Y = q.chin[0], Z = q.chin[1], ey = Y + 16.6 * k, my = Y + 7.4 * k, sn = p.snout / 100, el = p.earLen / 100 * (hare ? 1.24 : kind === 3 ? 0.8 : 1), ek = 0.98 * k, et = Math.round(p.ears), mark = c.paint('mark'), belly = c.paint('belly'), dark = Math.round(p.marks) === 3;
          var headF = any([ell([0, Y + 17.6 * k, Z], [17.6 * k, 16.4 * k, 16 * k]), ell([0, Y + 10 * k, Z + 1.4 * k], [18.4 * k, 10.8 * k, 14.4 * k])], 5), puffs = any([mirror(ell([3.8 * k, my + 1.4 * k, Z + (12 + 3.4 * sn) * k], [5.4 * k, 4.6 * k, 4.6 * k])), ell([0, my + 3 * k, Z + (11 + 3.6 * sn) * k], [5 * k, 5 * k, 5 * k])], 2);
          // ears: a rounded leaf, standing, hanging, or one of each
          function up(tilt, lean) { var L = 27 * el, o = grow2(any2d([rod2([0, -4], [0, 4], 3, 3.8), rod2([0, 4], [0.6, L - 8], 4.6, 3.6)], 3), 1.4), g = [[8.2 * k, Y + 30 * k, Z - 1.6 * k], tilt, ek, lean || 0, 0]; return { f: put(slab(o, 2.7, 2), g[0], g[1], g[2], g[3], 0), in: put(function (x, y, z) { return Math.max(slab(rod2([0.1, 5], [0.6, L - 8.6], 2.9, 2), 3.2, 0.5)(x, y, z), 1 - z); }, g[0], g[1], g[2], g[3], 0) }; }
          function flop() { var L = 25 * el, g = [[15.4 * k, Y + 28.6 * k, Z - 1], 11, ek, 0, 12]; return { f: put(any([ell([0.4, -L * 0.46, 0], [6.6, L * 0.62, 3.8]), ell([-3, 1.4, 0], [6, 5, 4.4])], 3), g[0], g[1], g[2], 0, g[4]), in: none }; }
          var a = [up(-8), flop(), up(-6), up(-30), up(-14, -34)][et], b = et === 2 ? flop() : a, ears = any([side(b.f, -1), a.f]), lining = function (x, y, z) { return Math.min(a.in(x, y, z), b.in(-x, y, z)); };
          var tk = p.tail / 100, t0 = { sit: [0, 12, -31 * w], loaf: [0, 11, -30], beg: [0, 8, -17 * w], stand: [0, q.tail[1] + 1, -35 * w], curl: [0, 10, -30] }[pose], ts = Math.round(p.tailStyle), tailF = ts === 2 ? cap(t0, [0, t0[1] + 9 * tk, t0[2] - 5 * tk], 5.6 * tk, 3.6 * tk) : ell(t0, [7.6 * tk, 7.4 * tk, 7 * tk]);
          if (ts === 1) tailF = blob(tailF, 0.8, 1.5);
          var more = [{ id: 'ears', f: ears, k: 1.2, color: dark ? mark : c.fur || c.paint('fur') }, { id: 'puff', f: tailF, k: 1.4, color: dark ? mark : belly }], mane = p.mane >= 1;
          if (mane) more.push({ id: 'mane', f: (function (f) { return function (x, y, z) { return Math.max(f(x, y, z), (z - Z - 5 * k) * 0.8 - 1.4 * Math.abs(Math.cos(Math.atan2(x, y - Y - 14 * k) * 7))); }; })(shaggy(ell([0, Y + 14 * k, Z - 1], [22.6 * k, 19 * k, 14 * k]), 2.8, 16, 6, Z)), k: 0.8, color: kind === 3 && p.mark < 0 ? mix(c.paint('fur'), mark, 0.45) : mark });
          return {
            reach: 0.7, q: q, head: [headF, puffs], headK: 1.6, more: more, legColor: dark ? function () { return mark; } : null,
            face: { ex: 9 * k, ey: ey, es: 1.02, my: my - 1.2 * k, mw: 4.4, cat: true, nose: ['tri', my + 4.8 * k, 0.86], noseColor: c.paint('nose'), iris: c.paint('iris'), blush: [13.6 * k, Y + 9.4 * k] },
            hc: [0, Y + 17.6 * k, Z], hr: [18 * k, 16.6 * k, 16.4 * k], toes: [mix(c.paint('fur'), '#3a1c14', 0.25), 'toe', 3],
            turns: { ears: { p: q.pivot, kind: 'head' }, mane: { p: q.pivot, kind: 'head' }, puff: { p: t0, kind: 'tail' } }, stage: { turn: q.upright ? -0.32 : -0.52, mid: q.upright ? 1 : -7, wide: 42 },
            after: function (R) {
              var mk = Math.round(p.marks), tr = Math.round(p.treat), leaf = c.paint('green'), h, tc = c.paint('snack');
              if (et !== 1) R.add('ears', 'earLining', lining, c.paint('pads'), { drop: 5, reach: 1 });
              R.patch('muzzle', function (x, y, z) { return Math.max(ell([0, my + 1 * k, Z + 13 * k], [9.8 * k, 6.8 * k, 12 * k])(x, y, z), Y + 1.4 * k - y); }, belly, ['head'], 0.28);
              if (p.teeth >= 1) R.add('head', 'teeth', R.onFront('head', function (x, y, z) { return Math.max(slab(box2(2.5, 2, 0.8), 1.1, 0.4)(x, y, z), z > 0.4 ? 0.35 - Math.abs(x) : -9); }, 0, my - 3.2 * k, 0, k), '#ffffff', { drop: 4, reach: 1 });
              if (p.bib >= 1 && q.belly) R.patch('belly', pose === 'sit' ? function (x, y, z) { return Math.max(ell2([0, 25], [9 * w, 17])(x, y), -z); } : tummy(q, 0.92), belly, ['body'], 0.6);
              if (mk === 1) { // Dutch: a dark saddle and eye patches with a white blaze
                R.patch('marksHead', function (x, y, z) { return Math.max(3.4 * k + Math.max(ey - 2 * k - y, 0) * 0.7 - Math.abs(x), Y + 7 * k - y, -9); }, mark, ['head'], 0.45);
                R.patch('marks', function (x, y, z) { return z - q.back[2] - 4 + 1 * Math.cos(y * 0.5); }, mark, ['body', 'legHL', 'legHR'], 0.5);
              }
              if (mk === 2) { R.patch('marks', speckle(R, 16, q.back, [14, 20], 3), mark, ['body', 'legHL', 'legHR']); R.patch('marksHead', function (x, y, z) { return Math.max(Math.min(Math.hypot(x - 10 * k, (y - ey) * 0.86) - 7.8 * k, Math.hypot(x + 6 * k, y - Y - 30 * k) - 3 * k), Z - 2 - z); }, mark, ['head']); }
              if (mk === 3) R.patch('marksHead', function (x, y, z) { return Math.max(ell2([0, my + 5 * k], [7 * k, 5.6 * k])(x, y), Z - z, my - 0.4 * k - y); }, mark, ['head'], 0.75);
              if (p.tips >= 1 && et !== 1) R.patch('marksEars', function (x, y, z) { return Y + (30 + 19 * el * (et === 3 ? 0.86 : 1)) * k - y + 0.8 * Math.cos(x * 1.6); }, mark, ['ears'], 0.5);
              if (tr === 1) { // a carrot in front of the paws
                var cz = q.upright && pose === 'beg' ? 20 : R.hit([0, 3.4, 0], [0, 0, 1]).p[2] + 2.4; cz = Math.max(cz, (q.paws[0].pz || 14) + 7);
                h = rope([[-15, 3.4, cz + 1, 1.4], [-2, 4.2, cz, 3.8], [9, 4.8, cz, 4.8]]);
                R.add('body', 'treat', function (x, y, z) { return h(x, y, z) + 0.35 * Math.max(Math.cos(x * 1.5) - 0.7, 0) * 2; }, tc, { drop: 6 });
                R.add('body', 'treatLeaf', any([-1, 0, 1].map(function (t) { return rope([[11, 4.4, cz, 2], [17, 4 + Math.abs(t) * -0.6, cz + t * 3.6, 2.4], [21 - Math.abs(t) * 2, 3, cz + t * 5.4, 1.4]]); }), 0.8), leaf, { drop: 6 });
              }
              if (tr === 2) { // an egg basket beside the paw
                var bx = -q.hand[0] - 3, bz = q.hand[1], rim = function (y) { return 7.4 + y * 0.2; };
                R.add('body', 'treatLeaf', any([function (x, y, z) { var r = Math.hypot(x - bx, z - bz), t = Math.atan2(x - bx, z - bz); return Math.max(r - rim(y) - 0.4 * Math.cos(t * 9 + (Math.floor(y / 3) % 2) * Math.PI), y - 9, -y); }, shift(torus(9.2, 1.3), [bx, 9, bz]), function (x, y, z) { return Math.hypot(Math.max(Math.abs(Math.hypot(x - bx, (y - 9) * 0.86) - 8.8) - 1.3, 0), Math.max(Math.abs(z - bz) - 1.6, 0)) - 0.4 + (y < 9 ? 9 : 0); }], 0.5), leaf, { drop: 12 });
                R.add('body', 'treat', any([[-4, 0, 3], [4, 0, 3], [0, 0, -4]].map(function (t) { return ell([bx + t[0], 10.4, bz + t[2]], [3.4, 4.6, 3.4]); })), tc, { drop: 4 });
              }
              if (tr === 3) { // clover
                var kx = -q.hand[0] - 1, kz = q.hand[1] + 1, top = 15;
                R.add('body', 'treatLeaf', any([cap([kx, 0, kz], [kx, top, kz], 1.9), ell([kx, 1.4, kz], [6, 2.6, 6])].concat([[-4.4, 2.6, 72], [4.4, 2.6, -72], [0, 7.4, 0]].map(function (t) { return put(slab(heart2(5.4), 1.9, 1), [kx + t[0], top + t[1], kz], t[2]); })), 0.6), leaf, { drop: 14 });
              }
            }
          };
        });
      }
