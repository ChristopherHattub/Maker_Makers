      // -----------------------------------------------------------------------
      // Fox & Wolf: red fox, grey wolf, arctic fox and fennec, from curled up asleep to howling at the moon
      // -----------------------------------------------------------------------
      var WARDROBE = [RACK.hat, RACK.eyewear, RACK.neck, RACK.saddle, RACK.paws, RACK.tailwear, RACK.hold];
      var PAINTS = { fur: ['Coat', ['Tangerine', 'Silver', 'Cream', 'Butter']], belly: ['Cheeks, chest and tail tip', ['Cream', 'Cream', 'Cream', 'Cream']], sock: ['Socks', ['Espresso', 'Slate', 'Aqua', 'Peach']], ear: ['Ear backs', ['Espresso', 'Slate', 'Cream', 'Butter']], pads: ['Ear lining', ['Cream', 'Blush', 'Blush', 'Peach']], mark: ['Markings', ['Espresso', 'Slate', 'Aqua', 'Peach']], nose: ['Nose', 'Liquorice'], iris: ['Eye rims', ['Gold', 'Gold', 'Sky', 'Cocoa']], stand: ['Bust stand and moon', ['Cocoa', 'Cocoa', 'Sky', 'Coral']] };
      function buildFox(p, draft) {
        return figure(p, draft, PAINTS, p.species, WARDROBE, function (c) {
          var k = c.k, w = c.w, kind = Math.round(p.species), wolf = kind === 1, ps = Math.round(p.pose), howl = ps === 1 || (ps === 6 && p.bustHowl >= 1), bust = ps === 6, pose = ['sit', 'sit', 'stand', 'lie', 'beg', 'curl', 'bust'][ps];
          var q = bust ? foxBust(w) : quad(pose, { w: w * (wolf ? 1.04 : 0.95), r: wolf ? 1.04 : 0.9, foot: wolf ? 1.06 : 0.94, up: wolf ? 3 : 1 }), Y = q.chin[0], Z = q.chin[1], sn = p.snout / 100, fl = p.ruff / 100, ek = p.earSize / 100 * k, et = Math.round(p.ears), ey = Y + 16.4 * k, my = Y + 7.6 * k, tl = p.tail / 100, tf = p.fluff / 100;
          if (howl) { Y -= 1; }
          // a wide face that narrows to a slim snout, with a fan of cheek fur on either side
          var zs = Z + (11 + 8 * sn) * k, headF = any([ell([0, Y + 18 * k, Z], [19 * k, 15.4 * k, 15.6 * k]), ell([0, Y + 10.6 * k, Z + 1.4 * k], [18.4 * k, 10 * k, 13.6 * k])], 5), snout = any([ell([0, my + 1.4 * k, zs - 3 * k], [8.4 * k, 6.4 * k, 9 * k]), ell([0, my + 1.2 * k, zs + (3.4 + 3 * sn) * k], [4.9 * k, 4.4 * k, 5 * k])], 4);
          var fan = mirror(any([[13.6, 25.5, 0, 0.9], [9.2, 24.4, -1.4, 1], [4.4, 21, -2.4, 0.86]].map(function (t) { return rope([[12.6 * k, Y + 12 * k, Z - 1, 5.2 * k], [lerp(16.4, t[1], fl) * k, Y + t[0] * k, Z - 2, 2 * k]]); }), 1.6));
          var plate = [grow2(poly2([[-6, -5], [6, -5], [6.4, 3], [4, 12], [0.6, 19], [-3.4, 11.4], [-6.4, 2]]), 1.8), grow2(poly2([[-6, -5], [6, -5], [6.4, 2.6], [3.4, 10], [0.4, 12.6], [-3.6, 9.4], [-6.2, 2]]), 2.4), grow2(poly2([[-5.4, -5], [6, -5], [9.6, 6], [9.4, 17], [3.4, 29], [-3.4, 18], [-6.6, 4]]), 2)][et], e = earPair({ out: plate, at: [[11.6, 11.4, 12.4][et] * k, Y + 28.6 * k, Z - 1.6 * k], tilt: [-12, -12, -24][et], k: ek * 0.94, half: 2.6 });
          var y0 = q.tail[1], z0 = q.tail[2], pts = null, r = 7.4 * tf, tk = Math.round(p.tailPose);
          if (pose === 'curl') pts = curve([[4, 6, z0 + 6, 4.4], [27 * w, 6.4, -21, 6.4 * tf], [35 * w, 7, 0, r + 0.6], [31 * w, 6, 21 * tl, 6.4 * tf], [21, 3.4, 33 * tl, 2.4]], 5);
          else if (!bust && tk === 1) pts = curve([[0, y0 + 3, z0 + 6, 4.6], [3, y0 + 10, z0 - 6, 5.4], [8, y0 + 23 * tl, z0 - 12, r], [11, y0 + 36 * tl, z0 - 10, 6.4 * tf], [9, y0 + 47 * tl, z0 - 6, 2]], 6); // held high
          else if (!bust) pts = curve(pose === 'stand' ? [[0, y0, z0 + 5, 5], [2, y0 - 11, z0 - 7, 5.8], [8, 9, z0 - 15 * tl, r], [21 * tl, 7, z0 - 18 * tl, r - 0.4], [35 * tl, 3.6, z0 - 11 * tl, 2.2]] : [[0, 9, z0 + 7, 5], [8, 7.4, z0 - 5, 6.4 * tf], [24 * tl, 7.6, z0 - 6 * tl, r + 0.6], [36 * tl, 7, z0 + 8 * tl, r - 0.4], [38 * tl, 3.6, z0 + 27 * tl, 2.2]], 6);
          var belly = c.paint('belly'), sock = c.paint('sock'), more = [{ id: 'ears', f: e.f, k: 1, color: c.paint('ear') }], moon = p.moon >= 1 && !bust && pose !== 'curl';
          if (bust) more.push({ id: 'stand', f: turnedAt(29 * w, 7), k: 0.5, color: c.paint('stand') });
          if (moon) more.push({ id: 'moon', f: crescent([-5, z0 - 13], 40), k: 0.8, color: c.paint('stand') });
          return {
            reach: 0.7, q: q, head: [headF, snout, fan], headK: 2, tail: pts, tilt: howl ? leanBack(p.howl, [0, Y + 2, Z - 2], ['head', 'ears']) : null, more: more,
            face: { ex: 8.6 * k, ey: ey, es: 0.98, my: my - 2 * k, mw: 4.2, cat: true, nose: ['oval', my + 4 * k, 0.82], noseColor: c.paint('nose'), iris: c.paint('iris'), blush: [14.4 * k, Y + 9.6 * k] },
            hc: [0, Y + 18 * k, Z], hr: [19.4 * k, 15.6 * k, 16 * k], turns: { ears: { p: q.pivot, kind: 'head' }, stand: { p: [0, 0, 0], kind: 'still' }, moon: { p: [0, 0, 0], kind: 'still' } }, stage: { turn: pose === 'sit' ? -0.55 : -0.46, mid: bust ? 0 : q.upright ? 1 : -7, wide: 44 },
            toes: bust ? null : [mix(sock, '#ffffff', 0.35), 'toe', 4],
            after: function (R) {
              var m = c.paint('mark'), mk = Math.round(p.marks);
              R.add('ears', 'earLining', e.lining, c.paint('pads'), { drop: 5, reach: 1 });
              if (p.mask >= 1) R.patch('muzzle', function (x, y, z) { // white cheeks that meet under the eyes, leaving a dark bridge along the nose
                var a = Math.abs(x), edge = Y + 9.4 * k + 0.62 * Math.max(a - 5 * k, 0) - 2.2 * Math.max(3.6 * k - a, 0); return Math.max((y - edge) * 0.8, Z - 9 - z);
              }, belly, ['head'], 0.4);
              if (p.bib >= 1 && q.bib !== false) R.patch('belly', pose === 'sit' ? function (x, y, z) { return Math.max(ell2([0, 28], [9 * w, 17])(x, y) + 0.8 * Math.cos(x * 1.4), 1 - z); } : bust ? function (x, y, z) { return Math.max(ell2([0, 26], [11.4 * w, 17])(x, y) + 0.8 * Math.cos(x * 1.4), 1 - z); } : q.belly ? tummy(q, 0.9) : none, belly, ['body'], 0.7);
              if (p.socks >= 1 && !bust) R.patch('marksLegs', function (x, y) { return y - 8.4 - 0.9 * Math.cos(x * 1.5); }, sock, c.legs);
              if (pts && p.tip >= 1) { var u = pts[Math.round(pts.length * 0.7)], v = pts[Math.min(Math.round(pts.length * 0.7) + 2, pts.length - 1)], d = [v[0] - u[0], v[1] - u[1], v[2] - u[2]], l = Math.hypot(d[0], d[1], d[2]); R.patch('marksTail', function (x, y, z) { x -= u[0]; y -= u[1]; z -= u[2]; return Math.max(-(x * d[0] + y * d[1] + z * d[2]) / l + 1.1 * Math.cos((x + y + z) * 1.2), Math.hypot(x - 6 * d[0] / l, y - 6 * d[1] / l, z - 6 * d[2] / l) - 24); }, belly, ['tail'], 0.6); }
              if (mk === 1) R.patch('marksHead', function (x, y, z) { var a = Math.abs(x); return Math.max(ey + 2 + 7.4 * k * Math.cos(a / (5.6 * k)) - y, -9); }, m, ['head']); // widow's peak
              if (mk === 1 && !bust) R.patch('marks', function (x, y, z) { return Math.max(q.back[1] + 5 + 1.6 * Math.sin(z * 0.7) - y, z + 1 - 1.4 * Math.cos(x * 0.8)); }, m, ['body', 'legHL', 'legHR']);
              if (mk === 2) R.patch('marksHead', function (x, y, z) { var a = Math.abs(x); return Math.max(Math.min(Math.abs(a - 5.4 * k) - 1.1 * k, a - 1.2 * k), ey + 6.4 * k - y, Z - z); }, m, ['head']);
              if (mk === 2 && !bust) R.patch('marks', function (x, y, z) { return Math.max(Math.abs(((z + 0.4 * Math.abs(x)) / 9 % 1 + 1) % 1 - 0.5) * 9 - 1.6, q.back[1] - 4 - y, z - 2); }, m, ['body', 'legHL', 'legHR']);
              if (mk === 3) R.add('head', 'charm', R.onFront('head', slab(any2d([function (x, y) { return Math.max(Math.hypot(x, y) - 3.6, 3 - Math.hypot(x - 1.7, y - 0.8)); }], 0.1), 0.8, 0.3), 0, Y + 27 * k, 0, k), m, { drop: 4, reach: 1 }); // a moon on the brow
            }
          };
        });
      }
      function turnedAt(r, h) { return function (x, y, z) { var a = Math.hypot(x, z), rr = r - 3 * clamp((y - h * 0.45) / h, 0, 1); return smax(a - rr, y - h, 2); }; }
      // Head and shoulders on a round stand.
      function foxBust(w) {
        return {
          body: any([ell([0, 16, -1], [21 * w, 17, 17 * w]), cap([0, 24, -1], [0, 42, 1], 14.4 * w, 11), ell([0, 27, 6 * w], [12 * w, 13, 10 * w])], 4),
          legs: {}, paws: [], pose: 'beg', upright: true, chin: [43, 2], neckY: 40, tail: [0, 7, -16], hand: [25 * w, 10], belly: [24, 15, 18], back: [0, 26, -12], waist: 16, pivot: [0, 40, 0]
        };
      }
