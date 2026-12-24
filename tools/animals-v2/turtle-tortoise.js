      // -----------------------------------------------------------------------
      // Turtle & Tortoise
      // -----------------------------------------------------------------------
      var WARDROBE = [RACK.hat, RACK.eyewear, RACK.neck, RACK.saddle, RACK.paws, RACK.hold];
      var PAINTS = { fur: ['Skin', ['Lime', 'Butter', 'Teal']], shell: ['Shell', ['Teal', 'Cocoa', 'Blueberry']], mark: ['Shell pattern', ['Leaf', 'Peach', 'Sky']], rim: ['Shell rim', ['Butter', 'Peach', 'Cream']], spot: ['Skin spots', ['Leaf', 'Peach', 'Sky']], nail: ['Toenails', 'Cream'], iris: ['Eye rims', 'Cream'] };
      function buildTurtle(p, draft) {
        if (p.dish >= 1 && p.saddle) p = Object.assign({}, p, { saddle: 0 }); // nothing to sit on
        return figure(p, draft, PAINTS, p.kind, WARDROBE, function (c) {
          var k = c.k, w = c.w * p.shellW / 100, kind = Math.round(p.kind), sea = kind === 2, dish = p.dish >= 1, a = 25 * w, b = 29 * p.shellL / 100, h = [22, 30, 17][kind] * p.shellH / 100, y0 = 9, zc = -14, up = (sea ? 2 : 8) + p.neckUp, Y = y0 + 2 + up, Z = zc + b + 7, ey = Y + 14 * k, i;
          var dome = function (x, y, z) { return y < y0 ? ell2([0, 0], [a, b])(x, z - zc) + (y0 - y) * 0.9 : ell([0, y0, zc], [a, h, b])(x, y, z); }, rimF = function (x, y, z) { var d = ell2([0, 0], [a + 1.6, b + 1.6])(x, z - zc), v = y - y0 - 0.4, u = Math.max(Math.abs(d + 1.4) - 2.8, 0); return Math.hypot(u, v) - 2.8 + (Math.abs(d + 1.4) < 2.8 ? 0 : 0); };
          var bodyF = any([ell([0, 5.6, zc], [a - 1, 8, b - 1]), cap([0, 9, zc + b - 10], [0, Y + 4, Z - 2], 9.4, 9.6 * Math.sqrt(k)), cap([0, 7, Z - 12], [0, Y + 3, Z - 1], 10 * Math.sqrt(k), 11.4 * Math.sqrt(k))], 5), legs = {}, paws = [];
          function pair(id, f, px, pz, top) { [-1, 1].forEach(function (s) { var n = 'leg' + id + (s < 0 ? 'L' : 'R'); legs[n] = side(f, s); paws.push({ id: n, s: s, hind: id === 'H', px: px, pz: pz, top: top, fk: 0.96 }); }); }
          if (sea) {
            pair('F', any([cap([a - 7, 5, zc + b * 0.55], [a + 11, 4, zc + b * 0.5 - 1], 5.4, 5), cap([a + 11, 4, zc + b * 0.5 - 1], [a + 19, 2.6, zc - 6], 5, 2.8)], 4), a + 12, zc + b * 0.4, 7);
            pair('H', any([cap([a - 9, 4.6, zc - b * 0.7], [a - 1, 3.4, zc - b - 5], 5, 3.6)], 2), a - 3, zc - b - 3, 6);
          } else {
            pair('F', any([cap([a - 7, 7.6, zc + b * 0.52], [a - 0.4, 5.4, zc + b * 0.72], 7, 5.8), ell([a + 0.4, 3.2, zc + b * 0.72 + 3], [6, 5, 7])], 2), a + 0.4, zc + b * 0.72 + 1, 9);
            pair('H', any([cap([a - 8, 7, zc - b * 0.5], [a - 2, 5, zc - b * 0.66], 7, 5.6), ell([a - 1.4, 3.2, zc - b * 0.66 + 1.6], [6, 5, 7])], 2), a - 1.4, zc - b * 0.66, 9);
          }
          var tail = curve([[0, 6, zc - b + 4, 4.4], [0, 4.6, zc - b - 5, 3.8], [2, 3, zc - b - 11 * p.tail / 100, 1.8]], 4);
          var q = { body: bodyF, legs: legs, paws: paws, pose: 'lie', chin: [Y, Z], neckY: Y - 0.5, tail: [0, 5, zc - b], seat: { z: zc, drop: Math.max(0, 26 - y0 - h), front: zc + b * 0.62 }, hand: [a + 7, zc + b * 0.72 + 6], belly: null, back: [0, y0, zc], pivot: [0, Y - 2, Z - 2] };
          var headF = any([ell([0, Y + 14 * k, Z], [17.4 * k, 14.6 * k, 15.4 * k]), ell([0, Y + 8.6 * k, Z + 4 * k], [15 * k, 9 * k, 14 * k])], 5);
          var bowl = ell([0, y0 + h + 3, zc], [a * 0.8, h + 0.4, b * 0.8]);
          return {
            q: q, head: [headF], tail: tail, cut: dish ? function (x, y, z) { return Math.max(bowl(x, y, z), 4 - y); } : null, more: [{ id: 'shell', f: dome, k: 0.6, color: c.paint('shell') }, { id: 'rim', f: rimF, k: 0.5, color: c.paint('rim') }],
            face: { ex: 9.4 * k, ey: ey, es: 1, my: Y + 6 * k, mw: 5, nose: ['holes', Y + 10.4 * k, 0.75, 2.2], noseColor: mix(c.paint('fur'), '#3a1c14', 0.6), iris: c.paint('iris'), blush: [12 * k, Y + 8.4 * k] },
            toes: sea ? null : [c.paint('nail'), 'toe', 3], hc: [0, Y + 14 * k, Z], hr: [17.6 * k, 14.8 * k, 15.6 * k], hatK: 0.88, stage: { turn: -0.62, mid: zc + 8, wide: 44 }, turns: { shell: { p: [0, 0, 0], kind: 'still' }, rim: { p: [0, 0, 0], kind: 'still' } },
            fit: { neck: { y: Y - 0.5, z: Z - 2, at: napeOf(any([bodyF, headF], 3), Z - 20) } },
            after: function (R) {
              var m = c.paint('mark'), kd = Math.round(p.pattern), sp = Math.round(p.spots);
              if (kd) {
                var s = 10.4 * Math.sqrt(w), seeds = [[0, 0]], big;
                for (i = 0; i < 6; i++) seeds.push([1.75 * s * Math.sin(i / 6 * TAU), 1.75 * s * Math.cos(i / 6 * TAU) * b / a]);
                for (i = 0; i < 12; i++) seeds.push([3.4 * s * Math.sin((i + 0.5) / 12 * TAU), 3.4 * s * Math.cos((i + 0.5) / 12 * TAU) * b / a]);
                var cells = function (x, z) { var d1 = BIG, d2 = BIG; seeds.forEach(function (v) { var d = Math.hypot(x - v[0], z - zc - v[1]); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; }); return [d1, d2]; };
                if (kd === 1) R.patch('marks', function (x, y, z) { var d = cells(x, z); return Math.max(1.9 - (d[1] - d[0]), y0 + 4 - y); }, m, ['shell'], 1);
                else if (kd === 2) R.patch('marks', function (x, y, z) { var d = cells(x, z); return Math.max(d[0] - 4.6, y0 + 3 - y); }, m, ['shell'], 0.8);
                else if (kd === 3) R.patch('marks', function (x, y, z) { var d = BIG; seeds.slice(0, 7).forEach(function (v, n) { d = Math.min(d, heart2(n ? 4.6 : 6)(x - v[0], -(z - zc - v[1]))); }); return Math.max(d, y0 + 3 - y); }, m, ['shell'], 0.8);
                else R.patch('marks', function (x, y, z) { var r = Math.hypot(x, z - zc), t = Math.atan2(x, z - zc) / TAU + r / 26; return Math.max(Math.abs(((t * 3) % 1 + 1) % 1 - 0.5) * r * 1.5 - 1.6 * r / 7, y0 + 3 - y); }, m, ['shell'], 0.8);
              }
              if (sp) R.patch('marksHead', function (x, y, z) { var d = 9; [[-5, 26, 2], [2, 27.6, 1.6], [8, 25, 1.8], [-12, 21, 1.5], [13.6, 19.6, 1.4]].forEach(function (v) { d = Math.min(d, Math.hypot(x - v[0] * k, y - Y - v[1] * k) - v[2] * k); }); return Math.max(d, Z - z); }, c.paint('spot'), ['head']);
              if (sp) R.patch('marksLegs', function (x, y, z) { return Math.max(Math.hypot(((x / 6.4) % 1 + 1) % 1 * 6.4 - 3.2, ((z / 6.4) % 1 + 1) % 1 * 6.4 - 3.2) - 1.7, 4 - y); }, c.paint('spot'), c.legs);
            }
          };
        });
      }
