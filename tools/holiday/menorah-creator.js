      var LIGHTS = [['#2f5bd8', '#ffd23f', '#ffffff', '#7cc7f5'], ['#ffffff', '#2f5bd8', '#7cc7f5', '#2f5bd8'], ['#e0a82e', '#fdf1d6', '#2f5bd8', '#ffffff'], ['#3f9b4e', '#6b4226', '#e0a82e', '#fdf1d6'], ['#b79cf0', '#ff8fc0', '#ffd23f', '#ffffff'], ['#c98a45', '#6b4226', '#fdf1d6', '#ffffff'], ['#b8bec9', '#2f5bd8', '#ffffff', '#7cc7f5']];
      var PAINTS = { cArms: /^(arms|dog|rail|trunk)$/, cCups: /^(cups|icing)$/, cBase: /^base$/, cCandles: /^candles$/ };
      //#sculpts star-david dove oil-jug donut-round donut-icing flame leaf-plain bow
      function buildMenorah(p, draft) {
        var C = LIGHTS[p.scheme], F = new Fig(p, draft, [-92, 92, 0, 190, -48, 48], 0.62), P = Math.max(p.pitch, p.hole + 6), b = p.baseH, H = p.height, ho = p.hole / 2, cr = ho + p.wall, ch = p.holeDepth + 3, holders = [], i, s, wide = p.style >= 3, arms = p.style < 3;
        // Where the nine holders stand: [x, z, height of the rim]; the middle one (the shamash, which lights the others) stands higher
        if (arms) { H = Math.max(H, 4 * P * 1.12 + 26 + b); for (i = -4; i <= 4; i++) holders.push([i * P, 0, i ? H : H + p.lift]); }
        else for (i = 0; i < 8; i++) { var gap = p.style === 5 ? i : i < 4 ? i - 4 : i - 3; holders.push([p.style === 5 ? (i - 4.6) * P : gap * P, 0, 0]); }
        var cupAt = function (h) { return function (x, y, z) { return cup(x - h[0], y - h[2], z - h[1]); }; }, cyl = Math.PI;
        function cup(x, y, z) { // the rim at y = 0, the hole from above, a 45 degree foot below
          var r = Math.hypot(x, z), a = Math.atan2(x, z), R = cr, t = clamp(1 + y / ch, 0, 1);
          if (p.cup === 1) R += 1.6 * t * t + 0.7 * t * Math.cos(a * 6); if (p.cup === 2) R += 0.8 * Math.cos(a * 10); if (p.cup === 3) R += 1.7 * Math.max(0, 1 - Math.abs(y + 2.4) / 2.4) + 1.2 * Math.max(0, 1 - Math.abs(y + ch - 1) / 2.2);
          if (p.cup === 4) r = Math.max(Math.abs(x) * 0.866 + Math.abs(z) * 0.5, Math.abs(z)) * 1.04;
          return Math.max(r - R + Math.max(0, -y - ch + 1) * 1.05, y - (p.cup === 1 ? 1.2 * Math.cos(a * 6) * 0.5 : 0), -y - ch - cr) * 0.8;
        }
        function hole(list) { return function (x, y, z) { var d = 9; for (var i = 0; i < list.length; i++) { var h = list[i], r = Math.hypot(x - h[0], z - h[1]) - ho; if (r < d) d = Math.min(d, Math.max(r - Math.max(0, y - h[2] + 1.2) * 0.6, h[2] - p.holeDepth - y)); } return d; }; }
        var all = null, baseR = p.baseSize / 2;
        F.on('menorah');
        if (arms) {
          all = hole(holders); var rods = [], leaves = [], berries = [], k = p.arm;
          rods.push([cap([0, b - 1, 0], [0, H + p.lift - ch - 2, 0], k * 1.2, k * 1.1), [0, (H + b) / 2, 0], H]);
          for (i = 1; i <= 4; i++) for (s = -1; s <= 1; s += 2) {
            var X = i * P, top = H - ch - cr * 0.6, y0 = top - X * (p.style === 1 ? 1.06 : 1.12) - (p.style === 1 ? 0 : 5), pts = [];
            for (var j = 0; j <= 12; j++) { var t = j / 12; if (p.style === 0) pts.push([s * X * (t - 0.12 * Math.sin(TAU * t) * 0.5) / 1, y0 + (top - y0) * t + 0, 0, k]); else if (p.style === 1) pts.push([s * X * t, y0 + (top - y0) * t, 0, k]); else { var w = Math.sin(t * Math.PI) * 1.4 * (j % 2 ? 1 : -1); pts.push([s * X * t, y0 + (top - y0) * t, 0, k * (1.25 - 0.4 * t)]); } }
            for (j = 1; j < pts.length; j++) rods.push(limb(pts[j - 1].slice(0, 3), pts[j].slice(0, 3), pts[j - 1][3], pts[j][3]));
            if (p.style === 2) for (j = 3; j < 12; j += 2) { var q = pts[j], turn = s * (j % 4 === 3 ? -4 : -86); leaves.push([put(blend('leaf-plain'), [q[0], q[1], k * 0.6], turn, 0.52, 8), [q[0], q[1] + 3, 1], 9]); if (j === 5) berries.push([ball([q[0] - s * 1.6, q[1] - 0.4, k + 0.6], 2), [q[0], q[1], k], 3.4]); }
          }
          F.add('arms', function () { var c = crowd(rods.slice(1).map(function (r) { return r; })), m = rods[0][0]; return function (x, y, z) { return Math.max(Math.min(c(x, y, z), m(x, y, z)), b - 1.5 - y, -all(x, y, z)); }; }(), p.style === 2 ? C[1] : C[0], { reach: 0.95 });
          if (leaves.length) { F.add('leaves', crowd(leaves), '#3f9b4e', { fine: 0.46, reach: 0.95, drop: 16 }); F.add('olives', crowd(berries), '#8fae3a', { fine: 0.42, drop: 4 }); }
          F.add('cups', function (x, y, z) { var i = clamp(Math.round(x / P), -4, 4) + 4; return Math.max(Math.min(cup(x - holders[i][0], y - holders[i][2], z), 9), -all(x, y, z)); }, C[1], { fine: 0.5, reach: 0.95, drop: 6 });
        }
        if (p.style === 3) { // a row of jelly donuts on a tray, the shamash on a stack of three
          var ds = Math.max(1, (P - 0.4) / 20), dk = Math.min(ds, 1.1), y1 = b - 0.6, dh = 11 * dk;
          var spots = holders.map(function (h) { return [h[0], y1, 0]; }).concat([[0, y1, 0], [0, y1 + dh - 1.4, 0], [0, y1 + 2 * dh - 2.8, 0]]);
          holders = holders.map(function (h) { return [h[0], 0, y1 + dh + 2.6]; }).concat([[0, 0, y1 + 3 * dh - 0.4]]); all = hole(holders);
          var dn = blend('donut-round'), di = blend('donut-icing'), near = function (f) { return crowd(spots.map(function (q, i) { return [put(f, q, 0, dk, 0, i * 67), [q[0], q[1] + 6 * dk, 0], 12.4 * dk]; })); }, both = near(dn), ice = near(di);
          F.add('dough', function (x, y, z) { return Math.max(both(x, y, z), -all(x, y, z)); }, '#d99a52', { fine: 0.52, drop: 4 }); F.add('icing', function (x, y, z) { return Math.max(ice(x, y, z), -all(x, y, z)); }, C[1] === '#6b4226' ? '#ffffff' : C[1], { fine: 0.46, drop: 3 });
          F.add('cups', function (x, y, z) { var d = 9; for (var i = 0; i < 9; i++) { var h = holders[i], r = Math.hypot(x - h[0], z); d = Math.min(d, Math.max(r - ho - 1.7, y - h[2], h[2] - p.holeDepth - 1.4 - y)); } return Math.max(d, -all(x, y, z)); }, C[2], { fine: 0.45, drop: 2 });
          var seeds = []; spots.forEach(function (q, i) { for (var j = 0; j < 9; j++) { var a = j / 9 * TAU + i, r = (7.2 + (j % 3) * 0.7) * dk, sk = skinAt(put(di, q, 0, dk, 0, i * 67), a, q[1] + (8.6 + (j * 7 % 5) * 0.28) * dk, 14, q[0], 0), v = [Math.cos(j * 2.4), 0.2, Math.sin(j * 2.4)]; seeds.push(limb([sk[0][0] - v[0], sk[0][1], sk[0][2] - v[2]], [sk[0][0] + v[0], sk[0][1] + 0.2, sk[0][2] + v[2]], 0.62)); } }); F.add('sprinkles', crowd(seeds), C[0], { fine: 0.32, drop: 2 });
        }
        if (p.style === 4) { // blocks: dreidels in a row on a long rail
          var bw = P / 2 - 1.1, bh = p.holeDepth + 11; holders = holders.map(function (h) { return [h[0], 0, b + bh]; }).concat([[0, 0, b + bh + p.lift]]); all = hole(holders);
          F.add('arms', function (x, y, z) { var d = 9; for (var i = 0; i < 9; i++) { var h = holders[i], u = x - h[0]; if (Math.abs(u) > P) continue; d = Math.min(d, Math.max(box2(bw, bw + 1.4, 2)(u, z) + Math.max(0, y - h[2] + 1.6) * 0.7, y - h[2], b - 1 - y)); } return Math.max(d, -all(x, y, z)); }, C[0], { fine: 0.5 });
          var glyph = 'NGHSNGHSX'.split('').map(function (g) { return g === 'X' ? baked(davidLine2(6.6, 1.5), -9, -9, 9, 9, 0.12) : heb2(g, Math.min(11.5, bw * 1.5)); }); F.add('cups', function (x, y, z) { var d = 9; for (var i = 0; i < 9; i++) { var h = holders[i]; if (Math.abs(x - h[0]) > P * 0.6) continue; d = Math.min(d, Math.max(glyph[i](x - h[0], y - b - (i === 8 ? bh + p.lift : bh) / 2), Math.abs(z - bw - 1.4) - 0.9)); } return d; }, C[1], { fine: 0.32, reach: 0.9, drop: 2 });
        }
        var L2 = 4 * P + 14;
        if (p.style === 5) { // a very long dachshund, its head holds the shamash
          var by = b + cr + 2.2, x0 = holders[0][0] - 4, x1 = holders[7][0] + 6, hx = x1 + 13, br = cr + 3.4;
          holders = holders.map(function (h) { return [h[0], 0, by + br + 4]; }).concat([[hx, 0, by + br + p.lift + 4]]); all = hole(holders);
          var hy = holders[8][2] - 13, body = path([[x0, by, 0, br * 0.96], [(x0 + x1) / 2, by - 0.6, 0, br], [x1, by, 0, br * 1.05]]), head = any([cap([x1, by + 2, 0], [hx, hy, 0], br * 0.86, br * 0.94), ball([hx, hy, 0], cr + 4.4)], 3), legs = any([[x0 + 2, 1], [x0 + 2, -1], [x1 - 1, 1], [x1 - 1, -1]].map(function (q) { return any([cap([q[0], by - 5, q[1] * 5.4], [q[0], b, q[1] * 6], 5, 4.6), ell([q[0] + 1.6, b, q[1] * 6.2], [6.4, 4.4, 5])], 1.5); })), snout = ell([hx + 9, hy - 2.4, 0], [8.6, 5, 5.4]), tail = path([[x0 - br * 0.7, by + 3, 0, 3], [x0 - br - 5, by + 9, 0, 2.4], [x0 - br - 7, by + 16, 0, 1.6]]), dogD = any([body, head, legs, snout, tail], 2.4);
          F.add('dog', function (x, y, z) { return Math.max(dogD(x, y, z), b - 1 - y, -all(x, y, z)); }, C[0] === '#2f5bd8' ? '#c98a45' : C[0], { reach: 0.92, drop: 30 });
          F.add('ears', any([-1, 1].map(function (s) { return put(ell([0, -6, 0], [4.4, 7.6, 1.9]), [hx - 2, hy + 3, s * (cr + 4.6)], 8, 1, s * -8); })), '#8a5a3c', { fine: 0.46, drop: 9 });
          F.add('eyes', any([-1, 1].map(function (s) { return ball([hx + 6.4, hy + 2.6, s * 6.2], 1.5); })), '#20242e', { fine: 0.32, drop: 3 }); F.add('nose', ell([hx + 17, hy - 1, 0], [2, 1.7, 2.2]), '#20242e', { fine: 0.32, drop: 4 });
          F.add('scarf', function (x, y, z) { var q = head(x, y, z); return Math.max(q - 1.5, -q - 1, Math.abs((x - x1 - 5) * 0.8 + (y - by - 3) * 0.6) - 2.6); }, C[0] === '#2f5bd8' ? C[0] : C[2], { fine: 0.46, drop: 4 });
          F.add('cups', function (x, y, z) { var d = 9; for (var i = 0; i < 9; i++) { var h = holders[i], r = Math.hypot(x - h[0], z); d = Math.min(d, Math.max(r - cr, y - h[2], h[2] - p.holeDepth - 2 - y)); } return Math.max(d, -all(x, y, z)); }, C[1], { fine: 0.5, drop: 5 });
        }
        // Base
        var star = baked(david2(baseR * 1.12), -baseR * 1.3, -baseR * 1.3, baseR * 1.3, baseR * 1.3, 0.4), long = !arms, xm = p.style === 5 ? (holders[0][0] + holders[8][0]) / 2 + 2 : 0, lx = p.style === 5 ? (holders[8][0] - holders[0][0]) / 2 + 13 : L2, lz = Math.min(baseR * 0.6, 22);
        var plan = long ? function (x, z) { x -= xm; if (p.base === 1) return (Math.hypot(Math.max(Math.abs(x) - lx + lz, 0), z) - lz) + 1.1 * Math.cos(x * 0.42); if (p.base === 2) return Math.max(Math.abs(x) - lx, Math.abs(z) - lz, Math.abs(x) * 0.7 + Math.abs(z) * 0.7 - (lx + lz) * 0.7 + 7); return Math.hypot(Math.max(Math.abs(x) - lx + lz, 0), z) - lz; } : [function (x, z) { return Math.hypot(x, z) - baseR; }, function (x, z) { return (Math.hypot(x, z) - baseR + 1.8 - 1.8 * Math.cos(Math.atan2(x, z) * 10)) * 0.85; }, function (x, z) { return Math.max(Math.abs(x) * 0.866 + Math.abs(z) * 0.5, Math.abs(z)) - baseR * 0.94; }, function (x, z) { return star(x, z) - 2; }][p.base];
        F.on('base').add('base', function (x, y, z) { var d = plan(x, z); return Math.max(d + 0.9 * Math.max(0, y - b + 1.6), y - b, d + 0.6 * Math.max(0, 0.6 - y), -y); }, C[2] === '#ffffff' && C[0] === '#ffffff' ? C[3] : C[2]);
        if (p.border) F.add('border', function (x, y, z) { var d = plan(x, z); return Math.max(Math.abs(d + 5) - 0.9, y - b - 0.9, b - 0.8 - y); }, C[1], { fine: 0.42, drop: 2 });
        // An ornament in front of the stem
        if (p.charm && arms) { var oy = b + H * 0.36, oz = p.arm * 0.75, M2 = ['', 'star-david', 'dove', 'oil-jug', 'bow'][p.charm], m = 0.86; F.on('charm').add('charm', put(blend(M2), [0, p.charm === 3 ? b - 0.5 : oy, p.charm === 3 ? 14 : oz], 0, p.charm === 3 ? 1 : m), p.charm === 2 ? '#ffffff' : p.charm === 3 ? '#e0a82e' : C[1], { fine: 0.42, reach: 0.95, drop: 34 }); }
        // Candles to push in: as many as the night asks for, and the shamash
        var L = { print: {}, n: p.night };
        if (p.candles) {
          var cl = p.candleLen, rr = ho - 0.25, order = holders.length === 9 && arms ? [8, 7, 6, 5, 3, 2, 1, 0] : [7, 6, 5, 4, 3, 2, 1, 0], sham = arms ? 4 : 8, lit = [sham].concat(order.slice(0, p.night)), mid = [0, 0, 0];
          lit.forEach(function (n, j) { var h = holders[n], y0 = h[2] - p.holeDepth + 0.3, len = p.holeDepth + cl, tint = p.candles === 2 ? ['#ff8fc0', '#ffd23f', '#7cc7f5', '#8fe0c0', '#b79cf0', '#f28c28'][j % 6] : j ? C[3] : '#ffffff';
            F.on('candle' + j).add('candle' + j, function (x, y, z) { x -= h[0]; var a = Math.atan2(x, z), g = y > h[2] + 0.6 ? 0.55 * (1 + Math.cos(3 * a + y * 0.42)) * 0.8 : 0; return Math.max(Math.hypot(x, z) - rr + g + Math.max(0, y - y0 - len + 1) * 0.6, y0 - y, y - y0 - len) * 0.88; }, tint, { free: true, fine: 0.42 });
            F.add('flame' + j, put(blend('flame'), [h[0], y0 + len - 0.8, 0], 0, 0.95), '#ffb02e', { fine: 0.4, reach: 0.9, floor: y0 + len - 1.4 });
            L.print['candle' + j] = [[(j - 4) * (p.hole + 6) - h[0], -y0, 48 + (long ? lz - 20 : 0) - h[1]]];
          });
        }
        return F.done(L);
      }
      //#page
      holidayPage({
        code: 'MM-156', category: 'HANUKKAH // DECOR', title: 'Menorah Creator', fileName: 'Menorah', minFrame: 150, print: true,
        partNames: Object.assign({ arms: 'Menorah', leaves: 'Olive leaves', olives: 'Olives', cups: 'Candle cups', dough: 'Donuts', icing: 'Icing', sprinkles: 'Sprinkles', dog: 'Dog', ears: 'Ears', eyes: 'Eyes', nose: 'Nose', scarf: 'Scarf', base: 'Base', border: 'Line on the base', charm: 'Ornament' }, (function () { var o = {}; for (var i = 0; i < 9; i++) { o['candle' + i] = i ? 'Candle ' + i : 'Shamash candle'; o['flame' + i] = i ? 'Flame ' + i : 'Shamash flame'; } return o; })()),
        styles: { view: [16, 12], hint: 'Pick a menorah, then light it night by night', cats: [{ key: 'style', label: 'Menorahs' }, { key: 'cup', label: 'Candle cups', with: { candles: 0 }, view: [16, 20] }, { key: 'candles', label: 'Candles' }, { key: 'charm', label: 'In front' }, { key: 'base', label: 'Bases', with: { candles: 0 }, view: [20, 40] }, { key: 'scheme', label: 'Colors' }] },
        paints: [['Menorah', 'cArms'], ['Cups', 'cCups'], ['Base', 'cBase']],
        parameters: [
          opt('Style', 'style', 'Menorah', ['Classic arms', 'Straight arms', 'Olive tree', 'Donuts', 'Dreidel blocks', 'Long dachshund'], 0), opt('Style', 'cup', 'Cups', ['Plain', 'Tulip', 'Fluted', 'Rings', 'Six sides'], 1, function (p) { return p.style < 3; }), opt('Style', 'charm', 'In front', ['Nothing', 'Star of David', 'Dove', 'Oil jug', 'Bow'], 1, function (p) { return p.style < 3; }), opt('Style', 'base', 'Base', ['Round', 'Cloud', 'Six sides', 'Star of David'], 0), opt('Style', 'border', 'Line on the base', ['Off', 'On'], 1), opt('Style', 'scheme', 'Colors', ['Blue and gold', 'White', 'Gold', 'Olive', 'Lavender', 'Wood', 'Silver'], 0),
          opt('Candles', 'candles', 'Toy candles', ['None (use real ones)', 'Twisted', 'Rainbow'], 1), num('Candles', 'night', 'Night', 1, 8, 8, '', 1, function (p) { return p.candles > 0; }), num('Candles', 'candleLen', 'Candle length', 12, 50, 24, ' mm', 1, function (p) { return p.candles > 0; }),
          num('Cups', 'hole', 'Candle hole width', 5, 14, 10.4, ' mm', 0.2), num('Cups', 'holeDepth', 'Hole depth', 8, 20, 11, ' mm', 1), num('Cups', 'wall', 'Cup wall', 1.6, 3.4, 2, ' mm', 0.2), num('Cups', 'pitch', 'Candle spacing', 14, 20, 17.4, ' mm', 0.2),
          num('Shape', 'height', 'Height (grows with the spacing)', 90, 150, 104, ' mm', 1, function (p) { return p.style < 3; }), num('Shape', 'lift', 'Shamash stands higher by', 8, 34, 16, ' mm', 1, function (p) { return p.style !== 3; }), num('Shape', 'arm', 'Arm thickness', 2.6, 5, 3.4, ' mm', 0.2, function (p) { return p.style < 3; }), num('Shape', 'baseSize', 'Base size', 60, 120, 80, ' mm', 2), num('Shape', 'baseH', 'Base height', 5, 16, 7, ' mm', 1)
        ],
        presets: [['Classic blue', {}], ['Olive tree', { style: 2, scheme: 3, base: 1, charm: 2, cup: 0 }], ['Jelly donuts', { style: 3, scheme: 4, candles: 2, base: 1 }], ['Dachshund', { style: 5, scheme: 0, candles: 2 }], ['Dreidel row', { style: 4, scheme: 0 }], ['White tulips', { style: 0, scheme: 1, cup: 1, charm: 0, base: 1 }], ['Golden star', { style: 1, scheme: 2, base: 3, cup: 3, baseSize: 90 }], ['Silver rings', { style: 1, scheme: 6, cup: 4, charm: 4, base: 2 }], ['First night', { night: 1, scheme: 5, charm: 3 }], ['For birthday candles', { hole: 5.2, pitch: 14, candles: 0, style: 0, height: 90, scheme: 4 }]],
        tap: function () { Stage.knock([392, 494, 587, 784]); Stage.burst(['flame', 'star'], 'menorah', 14); return true; }
      }, buildMenorah);
