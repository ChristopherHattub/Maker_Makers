      // -----------------------------------------------------------------------
      // Octopus & Squid
      // -----------------------------------------------------------------------
      var WARDROBE = [RACK.hat, RACK.eyewear, RACK.neck, Object.assign({}, RACK.tailwear, { label: 'Arms', items: [['Bare arms']].concat(RACK.tailwear.items.slice(1)) }), RACK.hold];
      var PAINTS = { fur: ['Skin', ['Coral', 'Orchid', 'Lilac']], belly: ['Underside and suckers', ['Peach', 'Blush', 'Cream']], mark: ['Markings', ['Tangerine', 'Violet', 'Violet']], fin: ['Fins', ['Coral', 'Violet', 'Bubblegum']], iris: ['Eye rims', 'Cream'] };
      function buildOctopus(p, draft) {
        return figure(p, draft, PAINTS, p.kind, WARDROBE, function (c) {
          var k = c.k, w = c.w, kind = Math.round(p.kind), n = Math.round(p.arms), Y = 10, i, more = [], limbs = [], turns = {}, legs = [], len = p.length / 100 * (kind === 1 ? 0.9 : 1), cu = p.curl / 100, tk = p.armSize / 100 * Math.min(1.1, Math.sqrt(8 / n)), ey = Y + (kind === 1 ? 16 : 17) * k, pick = [];
          for (i = 0; i < n; i++) {
            var a = (i + 0.5) / n * TAU, s = a < Math.PI ? 1 : -1, pts = [], ang = a, x = 11 * w * Math.sin(a), z = 11 * w * Math.cos(a), steps = 14, step = 2.9 * len; // each arm walks out from the skirt and curls towards its tip
            for (var j = 0; j <= steps; j++) { var t = j / steps, r = lerp(7.4, 2.5, Math.pow(t, 0.8)) * tk; pts.push([x, Math.max(r * 0.8, lerp(9, r * 0.8, Math.min(t * 3.4, 1))) + (p.lift ? 9 * p.lift / 100 * Math.pow(Math.max(0, t - 0.45) / 0.55, 2) * 1.4 : 0), z, r]); ang += s * cu * 0.36 * Math.pow(t, 1.3) * 1.5 * (i % 2 ? 1 : -0.72); x += step * Math.sin(ang); z += step * Math.cos(ang); }
            more.push({ id: 'arm' + (i + 1), f: rope(pts), k: i ? 2.4 : 2.4, color: c.paint('fur') }); legs.push(pts);
            turns['arm' + (i + 1)] = { p: [10 * w * Math.sin(a), 4, 10 * w * Math.cos(a)], kind: 'arms', n: i };
            if (Math.abs(Math.abs(((a + Math.PI) % TAU) - Math.PI) - 0.7) < 0.42) pick.push(i);
          }
          pick.slice(0, 3).forEach(function (i) { limbs.push({ bone: 'arm' + (i + 1), pts: legs[i].slice(3) }); });
          var headF, hc, hr, H = p.tall / 100;
          if (kind === 1) { headF = any([ell([0, Y + 14 * k, 0], [16.4 * k, 15 * k, 15.4 * k]), cap([0, Y + 20 * k, 0], [0, Y + 44 * k * H, -2], 14.6 * k, 6 * k), ell([0, Y + 6 * k, 1], [15 * k, 9 * k, 14 * k])], 5); hc = [0, Y + 38 * k * H, -1.6]; hr = [11 * k, 12 * k, 11 * k]; }
          else { headF = any([ell([0, Y + 21 * k * H, -1.4], [21 * k, 19 * k * H, 19.6 * k]), ell([0, Y + 7 * k, 1], [16.6 * k, 10 * k, 15.4 * k])], 6); hc = [0, Y + 21 * k * H, -1.4]; hr = [21 * k, 19.4 * k * H, 19.6 * k]; }
          if (kind === 1 || kind === 2) { var fz = -1.6, fy = kind === 1 ? Y + 34 * k * H : Y + 30 * k * H, fin = kind === 1 ? mirror(put(slab(grow2(poly2([[-8, -13], [3, -8], [14, 3], [9, 10], [-8, 13]]), 1.4), 2.2, 1.5), [9 * k, fy, fz], 0, k)) : mirror(put(any([ell([2, 4, 0], [5.4, 9.4, 5])]), [17 * k, fy, fz], -34, k)); more.push({ id: 'fins', f: fin, k: 1.6, color: c.paint('fin') }); turns.fins = { p: [0, Y + 2, 0], kind: 'head' }; }
          var q = { body: any([ell([0, 8, 0], [15.4 * w, 9.6, 14.8 * w])]), legs: {}, paws: [], pose: 'beg', chin: [Y, 0], neckY: Y + 1.5, tail: [0, 5, 0], hand: [21 * w, 17 * w], back: [0, Y + 24 * k, -4], pivot: [0, Y, 0] };
          return {
            q: q, head: [headF], neckK: 5, more: more,
            face: { ex: (kind === 1 ? 8.6 : 9.6) * k, ey: ey, es: 1.08, my: Y + 8.4 * k, mw: 4.6, iris: c.paint('iris'), blush: [13.6 * k, Y + 10.4 * k] }, hc: hc, hr: hr, hatK: kind === 1 ? 0.74 : 1, stage: { turn: -0.28, mid: 0, wide: 52, temple: (kind === 1 ? 15.6 : 18.6) * k }, turns: turns,
            fit: { limbs: limbs, neck: { y: Y + 2.4, z: 0, at: any([q0(w), headF], 5) } },
            after: function (R) {
              var m = Math.round(p.marks), mk = c.paint('mark'), b = c.paint('belly');
              legs.forEach(function (pts, i) {
                R.key = R.shape;
                var id = 'arm' + (i + 1);
                R.patch('sole' + (i + 1), function (x, y, z) { return y - 1.3; }, b, [id], 0.3);
                if (p.suckers >= 1) { var l = []; for (var j = 6; j < pts.length - 1; j += 2) { var u = pts[j], v = pts[j + 1], d = Math.hypot(v[0] - u[0], v[2] - u[2]) || 1; [-1, 1].forEach(function (s) { l.push(ball([u[0] - s * (v[2] - u[2]) / d * u[3] * 0.93, Math.max(u[1] * 0.9, 2), u[2] + s * (v[0] - u[0]) / d * u[3] * 0.93], u[3] * 0.32)); }); } R.add(id, 'suckers' + (i + 1), any(l), b, { drop: 5 }); }
              });
              if (m === 1 || m === 3) R.patch('marksHead', m === 1 ? speckle(R, 13, [0, Y + 20 * k, -1], [18, 18], 2.7 * k) : function (x, y, z) { var d = 9; [[-8, 33, 5], [6, 35, 4], [15, 29, 3], [-17, 26, 3]].forEach(function (v) { d = Math.min(d, heart2(v[2] * k)(x - v[0] * k, y - Y - v[1] * k)); }); return Math.max(d, -z); }, mk, ['head']);
              if (m === 2) R.patch('marksHead', function (x, y, z) { return Math.max(Math.abs(((y - Y) / (7.4 * k) % 1 + 1) % 1 - 0.5) * 7.4 * k - 1.5, Y + 27 * k - y); }, mk, ['head']);
              if (p.frill >= 1) R.add('body', 'frill', function (x, y, z) { var a = Math.atan2(x, z), r = Math.hypot(x, z), R0 = 16.4 * w + 1.4 * Math.cos(a * n); return Math.hypot((r - R0) * 0.8, y - 9.4) - 2.6; }, c.paint('fin'), { drop: 12 });
            }
          };
          function q0(w) { return ell([0, 8, 0], [15.4 * w, 9.6, 14.8 * w]); }
        });
      }
