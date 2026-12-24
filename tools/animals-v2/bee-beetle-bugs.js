      // -----------------------------------------------------------------------
      // Bee & Beetle Bugs
      // -----------------------------------------------------------------------
      var WARDROBE = [RACK.hat, RACK.eyewear, RACK.neck, RACK.paws, RACK.hold];
      var PAINTS = { fur: ['Body', ['Chick Yellow', 'Cherry', 'Cocoa', 'Teal', 'Sky', 'Lime']], face: ['Head', ['Chick Yellow', 'Liquorice', 'Cocoa', 'Teal', 'Sky', 'Lime']], mark: ['Stripes and spots', ['Liquorice', 'Liquorice', 'Tangerine', 'Mint', 'Blueberry', 'Leaf']], wing: ['Wings', ['Cream', 'Cream', 'Peach', 'Sky', 'Violet', 'Mint']], wing2: ['Wing pattern', ['Sky', 'Sky', 'Tangerine', 'Cream', 'Bubblegum', 'Leaf']], limb: ['Legs and antennae', ['Liquorice', 'Liquorice', 'Tangerine', 'Blueberry', 'Blueberry', 'Leaf']], cheek: ['Face patch', ['Butter', 'Cream', 'Peach', 'Mint', 'Cream', 'Butter']], iris: ['Eye rims', 'Cream'] };
      function buildBug(p, draft) {
        return figure(p, draft, PAINTS, p.bug, WARDROBE, function (c) {
          var k = c.k, w = c.w, kind = Math.round(p.bug), Y = 9, Z = 17, len = p.abdomen / 100, ws = Math.round(p.wings), st = ws === 0 ? [3, 0, 0, 5, 2, 3][kind] : ws === 1 ? 0 : ws - 1 + 1, more = [], turns = {}, legs = {}, paws = [], tail = null, i, n = Math.round(p.legPairs), body, back = -10 - 16 * len, dome = kind === 1 || kind === 2, slim = kind === 3 || kind === 5;
          if (dome) body = any([ell([0, 7, -8], [(kind === 1 ? 20 : 17) * w, 7, 17 + 6 * len]), cap([0, 8, 6], [0, 10, 12], 11 * w, 10)], 3);
          else if (slim) body = any([ell([0, 11, -2], [13.6 * w, 12, 16]), ell([0, 6, -3], [11 * w, 6, 14])], 3);
          else body = any([ell([0, 12, 0], [14.6 * w, 13, 13]), ell([0, 12.4, -10 - 6 * len], [(kind === 0 ? 17 : 13) * w, 13.4, 13 + 5 * len]), ell([0, 6, -7], [12 * w, 6, 18 + 4 * len])], 3);
          var L = -15 - 8 * len, shell = dome ? function (x, y, z) { return y < 7 ? ell2([0, 0], [(kind === 1 ? 21.4 : 18.4) * w, 17.6 + 6 * len])(x, z + 9) + (7 - y) * 0.9 : ell([0, 7, -9], [(kind === 1 ? 21.4 : 18.4) * w, kind === 1 ? 20 : 17, 17.6 + 6 * len])(x, y, z); } : null;
          if (dome) { more.push({ id: 'shell', f: carve(shell, function (x, y, z) { return Math.max(Math.abs(x) - 0.55 - Math.max(0, -z - 16) * (kind === 1 ? 0.16 : 0.06), -shell(x, y, z) - 1.2); }), k: 0.5, color: c.paint('fur') }); turns.shell = { p: [0, 0, 0], kind: 'still' }; }
          if (slim) { var td = 24 + 20 * len; tail = kind === 3 ? curve([[0, 9, -12, 7.4], [0, 7, -14 - td * 0.4, 5.4], [1, 5.4, -14 - td * 0.75, 4.8], [2, 5, -14 - td, 5]], 5) : curve([[0, 11, -12, 11], [0, 9.6, -24 * 1, 9.4], [0, 8, -20 - td * 0.55, 7.4], [0, 5, -20 - td * 0.8, 4]], 5); }
          // stubby legs
          [-1, 1].forEach(function (s) { for (var j = 0; j < n; j++) { var u = n > 1 ? j / (n - 1) : 0, z = lerp(8, slim ? -12 : -16 - 3 * len, u), x = (dome ? (kind === 1 ? 17 : 14.6) : slim ? 11 : 12) * w * (1 - 0.18 * Math.abs(u - 0.4)), f = any([cap([x - 3, 7, z], [x + 3.4, 3.8, z + (0.5 - u) * 4], 4.6, 4), ell([x + 4.4, 3, z + 1 + (0.5 - u) * 4], [4.6, 4.2, 5.4])], 1.4), id = j === 0 ? 'leg' + (s < 0 ? 'FL' : 'FR') : j === n - 1 ? 'leg' + (s < 0 ? 'HL' : 'HR') : 'legs' + j + (s < 0 ? 'L' : 'R'); if (j === 0 || j === n - 1) legs[id] = s < 0 ? side(f, -1) : f; else more.push({ id: id, f: s < 0 ? side(f, -1) : f, k: 2, color: c.paint('limb') }); paws.push({ id: id, s: s, hind: j === n - 1, px: x + 4.4, pz: z + 1 + (0.5 - u) * 4, top: 7, fk: 0.84 }); } });
          var cy = Y + 14 * k, headF = any([ell([0, cy, Z], [18.4 * k, 14.6 * k, 15.4 * k]), ell([0, Y + 7.4 * k, Z + 1], [15.6 * k, 8.4 * k, 13.6 * k])], 5);
          var q = { body: body, legs: legs, paws: paws, pose: 'lie', chin: [Y, Z], neckY: Y + 0.4, tail: [0, 8, -14], seat: null, hand: [23 * w, 25], belly: null, back: [0, 20, -6], pivot: [0, 7, 9] };
          return {
            q: q, head: [headF], headColor: c.paint('face'), neckK: 3, tail: tail, more: more, turns: turns, legColor: function () { return c.paint('limb'); },
            face: { ex: (kind === 3 ? 10.4 : 9) * k, ey: cy + 0.6 * k, es: kind === 3 ? 1.16 : 1.02, my: Y + 5.6 * k, mw: 5.4, iris: c.paint('iris'), dark: kind === 1 && p.face < 0 ? '#7a2f2a' : mix(c.paint('face'), '#3a1c14', 0.6), blush: [13.6 * k, Y + 8 * k] },
            hc: [0, cy, Z], hr: [18.4 * k, 14.6 * k, 15.4 * k], hatK: 0.9, stage: { turn: -0.62, mid: -2, wide: 44 },
            fit: { neck: { y: Y + 0.6, z: Z - 3, at: napeOf(any([body, headF], 3), Z - 20) } },
            after: function (R) {
              var mk = c.paint('mark'), m = Math.round(p.pattern), nat = m === 0 ? [1, 2, 0, 1, 0, 2][kind] : m - 1, on = dome ? ['shell'] : ['body'], i;
              if (nat === 1) { R.patch('marks', function (x, y, z) { return Math.max(Math.abs(((z + 200.4) / 11 % 1 + 1) % 1 - 0.5) * 11 - 2.7, z + 2, 3 - y); }, mk, on, 0.7); if (tail) R.patch('marksTail', function (x, y, z) { return Math.max(Math.abs(((z + 200) / 9 % 1 + 1) % 1 - 0.5) * 9 - 2, 2 - y); }, mk, ['tail'], 0.6); }
              if (nat === 2) { var dots = [[0, 3, 5.6], [9, -4, 4.2], [11, -17, 4.2], [5.4, -26, 3.6], [3.4, -12, 2.6]]; R.patch('marks', dome ? function (x, y, z) { var a = Math.abs(x), d = 9; dots.forEach(function (v) { d = Math.min(d, Math.hypot(a - v[0] * w, z - v[1]) - v[2]); }); return Math.max(d, 9 - y); } : speckle(R, 11, [0, 14, -8], [16, 26], 2.6), mk, on, 0.7); if (tail) R.patch('marksTail', function (x, y, z) { return Math.max(Math.hypot(x, ((z + 200) / 10 % 1 - 0.5) * 10) - 2.4, 6 - y); }, mk, ['tail'], 0.6); }
              if (nat === 3) R.patch('marks', dome ? function (x, y, z) { var a = Math.abs(x); return Math.max(Math.min(heart2(6.6)(a - 9.6 * w, -(z + 9)), 9), 9 - y); } : function (x, y, z) { return Math.max(heart2(7.4)(x, -(z + 12)), 14 - y); }, mk, on, 0.7);
              if (kind === 1 || p.mask >= 1) R.patch('cheeks', function (x, y, z) { return Math.max(any2d([ell2([8.4 * k, cy], [8.4 * k, 9 * k]), ell2([0, Y + 6.4 * k], [9.6 * k, 5 * k])], 3)(Math.abs(x), y), -z); }, c.paint('cheek'), ['head'], 0.5);
              if (st) { // raised wings, steep enough to print
                var wk = 0.96 * p.wingSize / 100, at = dome ? [6 * w, 23, -8] : slim ? [5 * w, 20, -1] : [5.4 * w, 22, -4];
                addWings(R, turns, st === 5 ? 3 : st, at, wk, st === 5 ? -26 : -34, c.paint('wing'), c.paint('wing2'), 24);
              }
              // feelers with round tips
              if (p.antenna > 3 && !p.hat) { var al = p.antenna / 20; R.add('head', 'feelers', mirror((function () { var h = R.hit([0, cy, Z], [0.42, 0.9, 0.2], 'head').p, e = [h[0] + 6 * al, h[1] + 13 * al * k, h[2] + 2 * al]; return any([rope([[h[0] - 0.6, h[1] - 1.6, h[2], 2 * k], [h[0] + 1.6 * al, h[1] + 7 * al * k, h[2] + 0.6, 1.8 * k], e.concat(1.8 * k)]), ball(e, 3.4 * k)], 0.8); })()), c.paint('limb'), { drop: 6 }); }
              // jaws: they rest on the bed and curve in
              if (p.jaw > 0 && kind === 2) { var jl = p.jaw / 100; R.add('head', 'jaws', mirror((function () { var z = R.front('head', 9 * k, Y + 3 * k).p[2]; return any([rope(curve([[9 * k, 5, z - 4, 4.4], [13 * k, 4.4, z + 6 * jl, 3.8], [11 * k, 3.6, z + 14 * jl, 3], [5 * k, 3, z + 19 * jl, 1.9]], 4)), cap([12 * k, 4, z + 8 * jl], [7 * k, 3, z + 9 * jl], 2.6, 1.6)], 1); })()), c.paint('limb'), { drop: 8 }); }
              if (kind === 2 && !p.hat) R.add('head', 'horn', (function () { var h = R.hit([0, cy, Z], [0, 0.8, 0.62], 'head').p; return rope([[0, h[1] - 1.6, h[2] - 1, 3.6 * k], [0, h[1] + 6 * k, h[2] + 2, 2.6 * k], [0, h[1] + 12 * k, h[2] + 1, 1.2]]); })(), c.paint('limb'), { drop: 8 });
              if (kind === 0 && p.sting >= 1) R.add('body', 'sting', (function () { var h = R.hit([0, 9, -8], [0, 0, -1], 'body').p; return cap([0, 9, h[2] + 2], [0, 10.4, h[2] - 4.4], 3.4, 0.9); })(), c.paint('limb'), { drop: 14 });
              if (kind === 0 && p.fluff >= 1) R.add('body', 'ruff', (function () { var f = shaggy(function (x, y, z) { return Math.max(any([body, headF], 3)(x, y, z) - 1.6, Math.abs(z - 6 + (y - 12) * 0.1) - 4.4); }, 1.6, 14, 9, 6); return f; })(), c.paint('cheek'), { drop: 6 });
            }
          };
        });
      }
