      // -----------------------------------------------------------------------
      // Dinosaur Builder: T-rex, Stegosaurus, Triceratops and a long-neck
      // -----------------------------------------------------------------------
      var WARDROBE = [RACK.hat, RACK.eyewear, RACK.neck, { id: 'saddle', label: 'Back', items: RACK.saddle.items }, RACK.paws, RACK.tailwear, RACK.hold];
      var PAINTS = { fur: ['Skin', ['Leaf', 'Sky', 'Lilac', 'Mint']], belly: ['Tummy', ['Butter', 'Cream', 'Cream', 'Cream']], plate: ['Plates and spikes', ['Tangerine', 'Tangerine', 'Violet', 'Teal']], mark: ['Markings', ['Teal', 'Blueberry', 'Violet', 'Teal']], bone: ['Horns, teeth and claws', 'Cream'], frill: ['Frill', ['Tangerine', 'Tangerine', 'Bubblegum', 'Teal']], iris: ['Eye rims', 'Cream'] };
      function buildDino(p, draft) {
        return figure(p, draft, PAINTS, p.species, WARDROBE, function (c) {
          var k = c.k, w = c.w, kind = Math.round(p.species), rex = kind === 0, leg = p.legs / 100, len = p.tail / 100, q, headL, fc, more = [], turns = {}, hc, hr, tail, Y, Z;
          if (rex) { // up on two big legs, resting on the tail
            Y = 34 + 8 * (leg - 1); Z = 6;
            var arm = any([cap([12.6 * w, Y - 8, 9], [16.6 * w, Y - 12, 17], 4 * p.arms / 100, 3.4 * p.arms / 100), ball([16.8 * w, Y - 12.4, 18.4], 3.8 * p.arms / 100)], 1.4), hind = any([ell([13 * w, 13 * leg, 1], [8.6, 13.4 * leg, 11.6]), ell([14.6 * w, 3.6, 8], [7.2, 5, 10.4])], 3);
            q = { body: any([ell([0, Y - 14, -1], [16.6 * w, 18, 15.6]), ell([0, 13, -5], [15.6 * w, 13, 16]), cap([0, Y - 8, 2], [0, Y + 2, Z - 1], 12.4 * w, 11.4)], 5), legs: { legFL: side(arm, -1), legFR: arm, legHL: side(hind, -1), legHR: hind }, paws: [], pose: 'beg', upright: true, chin: [Y, Z], neckY: Y - 0.6, seat: null, hand: [23 * w, 20], belly: [Y - 17, 14.4 * w, Y - 21], back: [0, 18, -12], waist: 12, pivot: [0, Y - 1, 2] };
            [-1, 1].forEach(function (s) { q.paws.push({ id: s < 0 ? 'legHL' : 'legHR', s: s, hind: true, px: 14.6 * w, pz: 7, top: 9, fk: 1.14 }); });
            tail = curve([[0, 12, -12, 11.4], [2, 7.6, -26 * len, 7.4], [9, 4.6, -37 * len, 4.4], [18, 2.8, -40 * len - 1, 2.2]], 5);
          } else {
            var r = kind === 1 ? 4 : 0, up = 13 * leg, L = 17; Y = kind === 3 ? up + 34 * p.neckLen / 100 : up + 9; Z = kind === 3 ? 25 : 27;
            var lg = function (z, x) { return any([cap([x * w, up + 3, z], [(x + 1.4) * w, 5.4, z + 1], 7.6, 6.6), ell([(x + 1.4) * w, 3.4, z + 2], [7, 5, 7.8])], 2.4); }, f = lg(11, 10), hi = lg(-14, 10.6);
            q = { body: any([ell([0, up + 8, -3], [17 * w, 15, 24]), ell([0, up + 10 + r * 1.6, -5], [14 * w, 15, 18]), kind === 3 ? cap([0, up + 10, 11], [0, Y + 4, Z - 3], 12, 8.8) : cap([0, up + 9, 10], [0, Y + 5, Z - 5], 12.6, 11.4)], 6), legs: { legFL: side(f, -1), legFR: f, legHL: side(hi, -1), legHR: hi }, paws: [], pose: 'stand', chin: [Y, Z], neckY: Y - 0.6, seat: { z: -6, drop: 0, front: 10 }, hand: [25 * w, 18], belly: null, back: [0, up + 20, -6], pivot: [0, Y - 1, Z - 4] };
            [['F', 11, 11.4], ['H', -14, 12]].forEach(function (v) { [-1, 1].forEach(function (s) { q.paws.push({ id: 'leg' + v[0] + (s < 0 ? 'L' : 'R'), s: s, hind: v[0] === 'H', px: v[2] * w, pz: v[1] + 1.4, top: 10, fk: 1.1 }); }); });
            tail = curve([[0, up + 6, -21, 10.4], [0, up * 0.5 + 3, -31 - 3 * len, 7.4], [4, 5, -34 - 12 * len, 4.6], [11, 3, -34 - 20 * len, 2.4]], 5);
          }
          q.tail = tail[0].slice(0, 3);
          var ey = Y + 15.4 * k, wid = p.snout / 100;
          if (rex) { headL = [any([ell([0, Y + 15 * k, Z - 1], [18.4 * k, 15 * k, 16.4 * k]), ell([0, Y + 9 * k, Z + 9 * k], [15.4 * k * wid, 9.4 * k, 14 * k * wid])], 6), mirror(ell([5 * k, Y + 14.6 * k, Z + 19 * k * wid], [3 * k, 2.6 * k, 2.6 * k]))]; fc = { ex: 11 * k, ey: Y + 17.4 * k, es: 1, my: Y + 6.4 * k, mw: 8, iris: c.paint('iris'), nose: ['holes', Y + 13.6 * k, 0.9, 4.6 * k], blush: [14.4 * k, Y + 9.6 * k] }; }
          else if (kind === 2) { headL = [any([ell([0, Y + 14 * k, Z], [17.6 * k, 14 * k, 15.4 * k]), ell([0, Y + 8 * k, Z + 8 * k], [11.4 * k * wid, 8.4 * k, 11 * k * wid])], 5)]; fc = { ex: 9.6 * k, ey: ey, es: 1, my: Y + 4 * k, mw: 5, iris: c.paint('iris'), blush: [13 * k, Y + 8.4 * k] }; }
          else { headL = [any([ell([0, Y + 13.4 * k, Z], [16.6 * k, 13.6 * k, 15 * k]), ell([0, Y + 8 * k, Z + 6 * k], [13 * k * wid, 8.4 * k, 12 * k * wid])], 5)]; fc = { ex: 9 * k, ey: Y + 14.6 * k, es: 1, my: Y + 5.4 * k, mw: 6, iris: c.paint('iris'), nose: ['holes', Y + 10 * k, 0.8, 2.4], blush: [12.4 * k, Y + 8 * k] }; }
          fc.noseColor = mix(c.paint('fur'), '#1c2a3a', 0.6);
          hc = [0, Y + 14 * k, Z - 1]; hr = [17.4 * k, 14.4 * k, 15.6 * k];
          if (kind === 2) { // the frill stands behind the head, a round plate with a wavy rim
            var fr = 24 * k * p.frillSize / 100, wave = Math.round(p.scallop), fy = Y + 15 * k, fz = Z - 9 * k;
            more.push({ id: 'frill', f: function (x, y, z) { var a = Math.atan2(x, y - fy), r = Math.hypot(x, (y - fy) * 1.02), R0 = fr + (wave ? 1.5 * Math.cos(a * wave) : 0), v = z - fz + r * r * 0.004; return Math.hypot(Math.max(r - R0 + 2.4, 0), Math.max(Math.abs(v) - 0.9, 0)) - 2.4; }, k: 2, color: c.paint('frill') });
            turns.frill = { p: q.pivot, kind: 'head' };
          }
          var body = q.body, sad = Math.round(p.saddle);
          return {
            q: q, head: headL, headK: 1.6, neckK: 5, tail: tail, tailK: 5, more: more, turns: turns, face: fc, toes: [c.paint('bone'), 'toe', 3], hc: hc, hr: hr, hatK: 0.9,
            stage: rex ? { turn: -0.5, mid: -2, wide: 42 } : { turn: -0.72, mid: 0, wide: 46 }, fit: { hem: 12, k: 1, backY: 22, neck: { y: Y - 0.4, z: kind === 3 ? Z - 5 : Z - 5 * (rex ? 0.6 : 1), at: any([body].concat(headL), 3) } },
            after: function (R) {
              var pl = c.paint('plate'), bone = c.paint('bone'), n = Math.round(p.plates), i, m = Math.round(p.marks), mk = c.paint('mark'), hk = p.hornLen / 100;
              if (q.belly) R.patch('belly', tummy(q, 0.9), c.paint('belly'), ['body'], 0.7); else R.patch('belly', function (x, y, z) { return Math.max(ell2([0, 13 * leg + 4], [8.4 * w, 11])(x, y), 6 - z); }, c.paint('belly'), ['body'], 0.6);
              if (m) { var ms = m === 1 ? speckle(R, 15, [0, 22, -4], [18, 30], 3) : function (x, y, z) { var v = ((z + (rex ? y * 0.5 : 0) + 200) / 11) % 1 - 0.5; return Math.max(Math.abs(v) * 11 - 1.9 + 0.06 * Math.abs(x) * 1.4, (rex ? 14 - z * 0 : 16 * leg + 6) - y); }; R.patch('marks', ms, mk, ['body']); R.patch('marksTail', m === 1 ? speckle(R, 9, [0, 9, -34], [9, 14], 2.2) : function (x, y, z) { return Math.max(Math.abs(((z + 200) / 9) % 1 - 0.5) * 9 - 1.6, 5 - y); }, mk, ['tail']); R.patch('marksHead', function (x, y, z) { var d = 9; [[-4, 28, 3], [4, 29, 2.4], [10, 25.6, 2.4], [-11, 25, 2]].forEach(function (v) { d = Math.min(d, Math.hypot(x - v[0] * k, z - Z + 6 * k + v[1] * 0 - (v[2] - 2) * 5) - v[2] * k); }); return Math.max(d, Y + 20 * k - y); }, mk, ['head']); }
              // the row along the back: pointed or rounded plates that follow the skin
              if (n && !(sad > 0)) {
                var size = p.plateSize / 100, two = kind === 1, zA = rex ? -8 : 8, tall = kind === 1 ? 11 : rex ? 8 : 5, list = [], tl = [];
                for (i = 0; i < n; i++) {
                  var u = n > 1 ? i / (n - 1) : 0.5, s = tall * size * (0.62 + 0.55 * Math.sin(Math.PI * (0.18 + 0.72 * u))), pt, rx = 0, onT = false;
                  if (rex) { var a = lerp(0.75, 1.9, u); var h = R.hit([0, Y - 13, -2], [0, Math.cos(a), -Math.sin(a)], 'body').p; pt = [0, h[1], h[2]]; rx = -a / TAU * 360 * 0.8; }
                  else { var z = lerp(zA, -24, u); pt = R.hit([0, 13 * leg + 8, z], [0, 1, 0], 'body').p; rx = -36 * u; }
                  var shp = Math.round(p.plateShape) ? ell2([0, s * 0.42], [s * 0.6, s * 0.66]) : grow2(poly2([[-s * 0.6, -2], [s * 0.6, -2], [s * 0.52, s * 0.42], [0, s * 1.12], [-s * 0.52, s * 0.42]]), 1);
                  list.push(put(slab(shp, 1.5, 1), [two ? (i % 2 ? 2.6 : -2.6) : 0, pt[1] - 0.8, pt[2]], 0, 1, rx, 90));
                }
                R.add('body', 'plates', any(list), pl, { drop: 6 });
              }
              var tip = tail[tail.length - 1], back = tail[tail.length - 4];
              if (p.tailSpikes >= 1) R.add('tail', 'tailSpikes', any([[-1, 0], [1, 0], [-1, 1], [1, 1]].map(function (v) { var o = v[1] ? back : tail[tail.length - 2]; return cap([o[0], o[1], o[2]], [o[0] + v[0] * 6.4, o[1] + 7.4, o[2] - 2], 2.2, 0.8); })), bone, { drop: 6 });
              if (kind === 2) {
                [-1, 1].forEach(function (s) { var b = R.hit([s * 3 * k, Y + 14 * k, Z], [s * 0.42, 0.86, 0.5], 'head').p; if (!p.hat) R.add('head', s < 0 ? 'hornL' : 'hornR', rope([[b[0], b[1] - 1.6, b[2] - 0.6, 3.4 * k], [b[0] + s * 1.6, b[1] + 6 * hk, b[2] + 1.6, 2.6 * k], [b[0] + s * 2, b[1] + 12.6 * hk, b[2] + 1, 0.9]]), bone, { drop: 6 }); });
                var nb = R.front('head', 0, Y + 11 * k).p; R.add('head', 'horn', rope([[0, nb[1] - 1, nb[2] - 1.4, 3 * k], [0, nb[1] + 7 * Math.min(hk, 1.2), nb[2] + 0.6, 0.9]]), bone, { drop: 8 });
                if (p.spots >= 1) R.patch('marksFrill', function (x, y, z) { var a = Math.atan2(x, y - Y - 15 * k), r = Math.hypot(x, y - Y - 15 * k), rr = 24 * k * p.frillSize / 100, st = TAU / 12, b = ((a / st + 0.5) % 1 + 1) % 1 - 0.5; return Math.max(Math.hypot(b * st * rr * 0.86, r - rr * 0.86) - 1.9 * k, Z - 9 * k - 6 - z); }, mk, ['frill']);
              }
              if (rex && p.teeth >= 1 && Math.round(p.mouth) !== 2) R.add('head', 'fang', any([-1, 1].map(function (s) { var h = R.front('head', s * 5.4 * k, Y + 6.6 * k).p; return put(slab(grow2(poly2([[-1.2, 0.6], [1.2, 0.6], [0, -2]]), 0.5), 1.2, 0.8), [h[0], h[1], h[2]], 0, k); })), bone, { drop: 4 });
            }
          };
        });
      }
