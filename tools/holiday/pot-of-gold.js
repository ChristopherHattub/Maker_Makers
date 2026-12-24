      var KETTLES = [['#2d323e', '#ffd23f'], ['#2f7d43', '#ffd23f'], ['#8a5a2e', '#ffd23f'], ['#6d3fb0', '#ffd23f'], ['#b8bec9', '#ffd23f']], BOW = ['#e5383b', '#ff9f1c', '#ffd23f', '#3fa85a', '#3a86e8', '#8a4fc8'];
      function buildGold(p, draft) {
        var C = KETTLES[p.scheme], F = new Fig(p, draft, [-72, 72, 0, 110, -48, 50], 0.55), R = 29 * p.width / 100, H = 42 * p.height / 100, rim = R * 0.8, i, gold = '#ffc93f', deep = '#e8a51e', back = p.rainbow ? -R * 0.5 : 0;
        var prof = [[0, 0], [R * 0.56, 0], [R * 0.84, H * 0.16], [R, H * 0.42], [R * 0.95, H * 0.66], [rim, H * 0.88], [rim * 0.98, H * 0.92]], soft = curve(prof, 5); soft.push([0, H * 0.92]);
        var body = lathe(soft);
        F.on('pot').add('pot', body, C[0]);
        F.add('rim', lathe([[0, H * 0.84], [rim, H * 0.84], [rim + 3.6, H * 0.93], [rim + 3.6, H * 0.99], [rim + 2.6, H * 1.02], [0, H * 1.02]]), mix(C[0], '#ffffff', 0.14));
        F.add('feet', spin(any([cap([0, 1.6, R * 0.55], [0, 5, R * 0.72], 4.2, 4.6)], 1), 3, Math.PI), mix(C[0], '#000000', 0.1));
        if (p.handles) F.add('handles', both2(put(function (x, y, z) { var q = Math.hypot(x, y) - 5.2; return Math.hypot(q, z) - 1.9; }, [R * 1.0, H * 0.66, 0])), mix(C[0], '#ffffff', 0.14));
        if (p.front === 1 || p.front === 3) {
          var by = H * 0.4, bh = 3.4;
          F.add('belt', function (x, y, z) { var d = body(x, y, z); return Math.max(Math.abs(y - by) - bh, d - clamp((y - by + bh) / 1.4, 0, 1), -d - 1) * 0.9; }, p.scheme === 1 ? '#20242e' : '#2f7d43', { fine: 0.45 });
          F.R.bones.pot.at = (function (f) { return function (x, y, z) { return f(x, y, z) - 1; }; })(body);
        }
        if (p.front === 1) F.add('buckle', F.lay(slab(function (x, y) { var a = Math.max(Math.abs(x) - 6.4, Math.abs(y) - 5.4); return Math.max(a, -a - 2.2); }, 1.3, 0.5), 0, H * 0.4), gold, { fine: 0.35 });
        if (p.front >= 2 && p.front < 4) { var cl = clover2(p.front === 3 ? 4 : p.leaves + 3, R * 0.3), st = cloverStem(R * 0.3, 1.3); F.add('clover', F.lay(slab(function (x, y) { return Math.min(cl(x, y), st(x, y)); }, 1.4, 0.6), 0, H * 0.44), '#4fbf5f', { fine: 0.35 }); }
        if (p.front === 4) { F.eyes(p.eyes, R * 0.33, H * 0.5, R * 0.115, { color: p.scheme === 4 ? '#20242e' : '#ffffff' }); F.smile(0, H * 0.42, R * 0.13, R * 0.09, 0.7, p.scheme === 4 ? '#20242e' : '#ffffff'); F.add('blush', any([-1, 1].map(function (s) { return F.lay(ell([0, 0, 0], [R * 0.11, R * 0.075, 0.9]), s * R * 0.54, H * 0.4); })), '#ff8fa8', { fine: 0.32 }); }
        // Coins: a heap built ring by ring, each coin leaning on the slope, plus a few that rolled away
        var heap = 13 * p.heap / 100, cr = 6 * p.coin / 100, base = H * 0.95, coin = function (x, y, z) { var r = Math.sqrt(x * x + z * z), a = Math.max(r - cr, Math.abs(y) - 1.15), dish = Math.max(r - cr * 0.74, 0.75 - Math.abs(y)); return Math.max(a, -dish) * 0.9; };
        var emb = baked(p.stamp === 1 ? clover2(4, cr * 0.44) : p.stamp === 2 ? star2(5, cr * 0.56, cr * 0.26) : function () { return 9; }, -cr, -cr, cr, cr, 0.15), face = function (x, y, z) { return Math.max(emb(x, -z), Math.abs(y) - 1.1); }, full = p.stamp ? function (x, y, z) { return Math.min(coin(x, y, z), face(x, y, z)); } : coin;
        F.on('mound').add('mound', function (x, y, z) { var r = Math.sqrt(x * x + z * z) / (rim - 1); return Math.max(y - base - heap * (1 - r * r) + 0.8, r * (rim - 1) - rim + 1, H * 0.86 - y) * 0.6; }, deep);
        var A = [], B = [], k = 0;
        [0.78, 0.44, 0.02].forEach(function (f, row) { var m = row === 2 ? 1 : Math.max(3, Math.round(TAU * f * rim / (cr * 1.75))); for (var i = 0; i < m; i++) { var a = (i + row * 0.5) / m * TAU, r = f * rim, y = base + heap * (1 - f * f) + 0.5, sl = Math.atan(2 * heap * f / rim) * 360 / TAU * 0.85, v = Math.sin(k * 7.7 + 1.3); (k % 3 === 1 ? B : A).push([put(put(full, [0, 0, 0], 0, 1, sl + v * 7), [Math.sin(a) * r, y + v * 0.4, Math.cos(a) * r], 0, 1, 0, a * 360 / TAU), [Math.sin(a) * r, y, Math.cos(a) * r], cr + 1.5]); k++; } });
        F.on('coins').add('coins', crowd(A), gold, { fine: 0.45, reach: 1 }); if (B.length) F.add('coinsB', crowd(B), '#ffe07a', { fine: 0.45, reach: 1 });
        var S = []; for (i = 0; i < p.spill; i++) { var sa = [-0.62, 0.7, 0.18, -1.15, 1.2, -0.2, 0.95, -0.9][i], sr = R + cr * (i < 2 ? 1.0 : i < 5 ? 1.3 : 2.2); var sc = [Math.sin(sa) * sr, 1.15, Math.cos(sa) * sr]; S.push([put(full, sc), sc, cr + 1.5]); }
        if (S.length) F.on('spill').add('spill', crowd(S), gold, { fine: 0.4 });
        // Rainbow: a filled half disc standing behind the pot, with a cloud at each foot
        if (p.rainbow) {
          var Ro = (R + 22) * p.arch / 100, bw = Ro * 0.082, zb = back - R * 0.56;
          var slabby = function (f, half) { return function (x, y, z) { return Math.max(f(Math.sqrt(x * x + y * y)), Math.abs(z - zb) - half, -y); }; };
          BOW.forEach(function (c, i) { var a = Ro - i * bw, half = 4.6 - (i % 2) * 0.55; F.on('bow' + (i + 1)).add('bow' + (i + 1), slabby(function (r) { return Math.abs(r - a + bw / 2) - bw / 2 - 0.12; }, half), c, { box: [-Ro - 3, Ro + 3, 0, Ro + 3, zb - 6, zb + 6] }); });
          F.on('sky').add('sky', slabby(function (r) { return r - Ro + 6 * bw - 0.1; }, 3.4), '#cfeaff', { box: [-Ro - 3, Ro + 3, 0, Ro + 3, zb - 6, zb + 6] });
          if (p.rainbow === 2) F.on('clouds').add('clouds', both2(any([[0, 5.6, 1, 7.4], [-8, 4.6, 2, 6.2], [8.4, 4.4, 0.5, 6], [-3, 11, 0, 5.6], [4, 10, 1.4, 5.2]].map(function (q) { return ball([Ro - bw * 3 + q[0], q[1], zb + q[2] + 2], q[3]); }), 1.6)), '#ffffff');
        }
        return F.done();
      }
      //#page
      holidayPage({
        code: 'MM-051', category: "ST PATRICK'S // GOLD", title: 'Pot of Gold', fileName: 'Pot_of_Gold', minFrame: 100,
        partNames: { pot: 'Pot', rim: 'Pot rim', feet: 'Feet', handles: 'Handles', belt: 'Belt', buckle: 'Buckle', clover: 'Clover', eyes: 'Eyes', shine: 'Eye sparkle', mouth: 'Smile', blush: 'Cheeks', mound: 'Gold heap', coins: 'Coins', coinsB: 'Shiny coins', spill: 'Spilled coins', bow1: 'Rainbow red', bow2: 'Rainbow orange', bow3: 'Rainbow yellow', bow4: 'Rainbow green', bow5: 'Rainbow blue', bow6: 'Rainbow purple', sky: 'Sky', clouds: 'Clouds' },
        parameters: [
          opt('Pot', 'scheme', 'Pot color', ['Iron black', 'Irish green', 'Copper', 'Purple', 'Silver'], 0), opt('Pot', 'front', 'Front', ['Plain', 'Belt and buckle', 'Clover', 'Belt and lucky clover', 'Face'], 2), opt('Pot', 'leaves', 'Clover leaves', ['Three', 'Four'], 0, function (p) { return p.front === 2; }), opt('Pot', 'eyes', 'Eyes', EYE_STYLES, 1, function (p) { return p.front === 4; }), opt('Pot', 'handles', 'Handles', ['Off', 'On'], 1), num('Pot', 'width', 'Pot width', 80, 130, 100), num('Pot', 'height', 'Pot height', 80, 140, 100), sizeParam(),
          num('Gold', 'heap', 'Heap', 50, 130, 100), num('Gold', 'coin', 'Coin size', 80, 140, 100), opt('Gold', 'stamp', 'Coin stamp', ['Plain', 'Clover', 'Star'], 2), num('Gold', 'spill', 'Spilled coins', 0, 8, 4, '', 1),
          opt('Rainbow', 'rainbow', 'Rainbow', ['None', 'Rainbow', 'Rainbow and clouds'], 2), num('Rainbow', 'arch', 'Rainbow size', 90, 130, 100, '%', 5, function (p) { return p.rainbow; })
        ],
        presets: [['End of the rainbow', {}], ['Lucky kettle', { rainbow: 0, front: 3, scheme: 1 }], ['Just the gold', { rainbow: 0, front: 1, heap: 130, spill: 8 }], ['Smiling pot', { front: 4, rainbow: 2, scheme: 3, eyes: 1 }], ['Copper pot', { scheme: 2, rainbow: 0, front: 2, leaves: 1, stamp: 1, coin: 125 }], ['Simple rainbow', { rainbow: 1, handles: 0, front: 0, spill: 0, arch: 115 }]]
      }, buildGold);
