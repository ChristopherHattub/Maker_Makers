      // -----------------------------------------------------------------------
      // Horse Builder: horse, pony, unicorn, zebra
      // -----------------------------------------------------------------------
      var WARDROBE = [RACK.hat, RACK.eyewear, RACK.neck, RACK.saddle, Object.assign({}, RACK.paws, { label: 'Hooves', items: [['Bare hooves']].concat(RACK.paws.items.slice(1)) }), RACK.tailwear, RACK.hold];
      var PAINTS = { fur: ['Coat', ['Tangerine', 'Peach', 'Cream', 'Cream']], mane: ['Mane and tail', ['Cocoa', 'Cream', 'Bubblegum', 'Liquorice']], mane2: ['Second mane colour', ['Cocoa', 'Cream', 'Lilac', 'Liquorice']], muzzle: ['Muzzle and ear lining', ['Peach', 'Cream', 'Blush', 'Silver']], mark: ['Markings', ['Cream', 'Cocoa', 'Lilac', 'Liquorice']], hoof: ['Hooves', ['Cocoa', 'Cocoa', 'Gold', 'Liquorice']], horn: ['Horn', 'Gold'], iris: ['Eye rims', 'Cream'] };
      function buildHorse(p, draft) {
        var kind = Math.round(p.kind);
        return figure(p, draft, PAINTS, kind, WARDROBE, function (c) {
          var k = c.k, w = c.w, pose = ['stand', 'lie', 'beg', 'sit'][Math.round(p.pose)], pony = kind === 1, q = quad(pose, { w: w * (pony ? 1.04 : 0.96), r: pony ? 1 : 0.88, foot: 0.92, up: (pony ? 3 : 9) * p.legs / 100, neck: (pony ? 2 : 6) * p.neckLen / 100 + (pose === 'lie' ? 3 : 0) });
          var Y = q.chin[0], Z = q.chin[1], ey = Y + 19 * k, mk = p.maneSize / 104, wav = Math.round(p.maneStyle), y0 = q.tail[1], z0 = q.tail[2], tl = p.tail / 100, i, sz = Z + 11.6 * k;
          var headF = any([ell([0, Y + 19.4 * k, Z], [16.8 * k, 16 * k, 15.6 * k]), ell([0, Y + 13 * k, Z + 5 * k], [13.4 * k, 11 * k, 12 * k])], 5), muz = ell([0, Y + 8.6 * k, sz], [10.4 * k, 8.2 * k, 9.6 * k]);
          var ear = earPair({ out: grow2(EAR.leaf, 0.4), at: [9.6 * k, Y + 31 * k, Z - 3 * k], tilt: -14, k: k });
          // mane: locks from the forehead over the crown and down one side of the neck
          var locks = [[], []], n = 8, bot = pose === 'lie' || pose === 'sit' ? q.neckY - 4 : q.neckY - 8;
          for (i = 0; i < n - 1; i++) {
            var t = i / (n - 1), a = lerp(0.35, -2.1, Math.min(t * 1.5, 1)), yy = t < 0.62 ? Y + 19 * k + 16.4 * k * Math.cos(a) : lerp(Y + 9 * k, bot, (t - 0.62) / 0.38), zz = t < 0.62 ? Z + 15 * k * Math.sin(a) : lerp(Z - 14 * k, Z - 11, (t - 0.62) / 0.38), r = 5 * mk * (1 - 0.3 * Math.abs(t - 0.5)), s = wav === 1 ? (i % 2 ? 1 : -1) : 1;
            if (wav === 2) locks[i % 2].push(slabLock([0, yy, zz], r));
            else locks[i % 2].push(any([ell([s * 1.6, yy, zz], [5.4 * mk, r * 0.94, r]), cap([s * 3, yy, zz], [s * (8.6 + 2 * Math.sin(i * 2)) * mk, yy - 7 * mk, zz - 1.4], r * 0.8, r * 0.42)], 2));
          }
          function slabLock(o, r) { return ell(o, [2.7, r * 1.25, r * 1.25]); } // a cropped, upright mane
          if (wav !== 2) { locks[0].push(rope(curve([[2, Y + 34.4 * k, Z + 5 * k, 4.6 * mk], [6 * k, Y + 31 * k, Z + 12.6 * k, 3.8 * mk], [9.4 * k, Y + 26 * k, Z + 13.4 * k, 2 * mk]], 4))); locks[1].push(rope(curve([[0, Y + 34.4 * k, Z + 5 * k, 4.6 * mk], [-4 * k, Y + 31.4 * k, Z + 13 * k, 3.6 * mk], [-7.4 * k, Y + 28 * k, Z + 13.6 * k, 1.8 * mk]], 4))); }
          var tail = curve(pose === 'stand' ? [[0, y0 + 3, z0 + 5, 4.6], [0, y0 + 3, z0 - 5, 5.6], [2, y0 * 0.55, z0 - 9 * tl, 6.8 * tl], [4, 8, z0 - 10 * tl, 5.4 * tl], [7, 4, z0 - 15 * tl, 2.8]] : pose === 'beg' ? [[0, y0 + 8, z0 + 5, 5], [0, y0 + 4, z0 - 6, 6.4], [3, 6.4, z0 - 14 * tl, 6.4 * tl], [9, 4.4, z0 - 22 * tl, 3]] : [[0, y0 + 2, z0 + 5, 5], [5, 7, z0 - 6, 6.2 * tl], [18, 6, z0 - 7, 6.2 * tl], [29 * tl, 4, z0 + 2, 3]], 5);
          return {
            q: q, head: [headF, muz], headK: 5, tail: tail, tailColor: c.paint('mane'),
            more: [{ id: 'ears', f: ear.f, k: 1.2, color: c.paint('fur') }, { id: 'mane', f: any(locks[0]), k: 0.6, color: c.paint('mane') }, { id: 'mane2', f: any(locks[1]), k: 0.6, color: c.paint('mane2') }],
            face: { ex: 10 * k, ey: ey, es: 1.02, my: Y + 5.4 * k, mw: 5, nose: ['holes', Y + 11.4 * k, 1.1, 3.6], noseColor: mix(c.paint('muzzle'), '#3a1c14', 0.5), iris: c.paint('iris'), blush: [12.6 * k, Y + 11 * k] },
            hc: [0, Y + 19.4 * k, Z], hr: [17.4 * k, 16 * k, 15.6 * k], turns: { ears: { p: q.pivot, kind: 'head' }, mane: { p: q.pivot, kind: 'head' }, mane2: { p: q.pivot, kind: 'head' }, horn: { p: q.pivot, kind: 'head' } }, stage: { turn: -0.62, mid: q.upright ? 1 : -8 },
            after: function (R) {
              var m = Math.round(p.marks), mc = c.paint('mark');
              R.add('ears', 'earLining', ear.lining, c.paint('muzzle'), { drop: 5, reach: 1 });
              R.patch('muzzle', function (x, y, z) { return ell([0, Y + 7.6 * k, sz + 2 * k], [12 * k, 8.4 * k, 11 * k])(x, y, z); }, c.paint('muzzle'), ['head'], 0.65);
              c.legs.forEach(function (id) { if (q.upright && id.charAt(3) === 'F') return; R.key = R.shape; var f = R.own[id].f, a = q.paws.filter(function (v) { return v.id === id; })[0]; R.add(id, 'toes' + id.charAt(0).toUpperCase() + id.slice(1), function (x, y, z) { return Math.max(f(x, y, z) - 0.8, y - 5.4, a.pz - 5 - z); }, c.paint('hoof'), { reach: 0.9 }); });
              if (kind === 2) { var h = p.hornLen, o = [0, Y + 33 * k, Z + 8 * k], tip = [0, o[1] + h * 0.94, o[2] + h * 0.34]; R.ghost('hornSkin', 'horn', none); R.add('hornSkin', 'horn', function (x, y, z) { var u = clamp((y - o[1]) / (tip[1] - o[1]), 0, 1), d = cap(o, tip, 4.4 * k, 0.9)(x, y, z); return d > 3 ? d : d + 0.45 * Math.cos((u * h / 4.2 - Math.atan2(x, z - lerp(o[2], tip[2], u)) / TAU) * TAU); }, c.paint('horn'), { drop: 6 }); }
              if (m === 1 || m === 4) R.patch('marksHead', function (x, y, z) { return m === 1 ? Math.max(Math.abs(x) - (2.6 + 0.14 * Math.max(0, y - ey)) * k, Y + 13 * k - y, y - Y - 33 * k, Z - z) : 9; }, mc, ['head'], 0.55);
              if (m === 2) R.patch('marks', function (x, y, z) { return Math.min(ell([13, q.back[1] + 6, q.back[2]], [8, 9, 11])(x, y, z), ell([-12, q.back[1] + 2, q.back[2] + 14], [8, 8, 9])(x, y, z), ell([-10, q.back[1] + 9, q.back[2] - 7], [9, 8, 7])(x, y, z)); }, mc, ['body', 'legHL', 'legHR', 'legFL', 'legFR']);
              if (m === 3) {
                R.patch('marks', function (x, y, z) { return Math.max(Math.abs((((q.upright || pose === 'sit' ? y : z) + 0.35 * Math.abs(x)) / 9 % 1 + 1) % 1 - 0.5) * 9 - 1.9, 8 - y); }, mc, ['body', 'legHL', 'legHR', 'legFL', 'legFR']);
                R.patch('marksHead', function (x, y, z) { var a = Math.abs(x); return Math.max(Math.abs(((y + 0.5 * a) / 6.4 % 1 + 1) % 1 - 0.5) * 6.4 - 1.2, Math.min(9 * k - a + (z > Z + 8 ? 9 : 0), y - Y > 26 * k ? -9 : 9), Y + 8 * k - y); }, mc, ['head']);
              }
              if (m === 4) { var st = [[0, 0, 6], [9, 7, 3], [-8, 8, 3.4]]; R.patch('marks', function (x, y, z) { var d = 9; st.forEach(function (v) { d = Math.min(d, star2(5, v[2], v[2] * 0.5)(z - q.back[2] - v[0], y - q.back[1] - v[1])); }); return Math.max(d, 5 - Math.abs(x)); }, mc, ['body', 'legHL', 'legHR']); }
            }
          };
        });
      }
