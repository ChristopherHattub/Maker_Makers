      var KETTLES = [['#2d323e', '#ffd23f'], ['#2f7d43', '#ffd23f'], ['#8a5a2e', '#ffd23f'], ['#6d3fb0', '#ffd23f'], ['#b8bec9', '#ffd23f'], ['#ff8fc0', '#ffd23f'], ['#3f7fd9', '#ffd23f']], BOW = ['#e5383b', '#ff9f1c', '#ffd23f', '#3fa85a', '#3a86e8', '#8a4fc8'];
      var PAINTS = { cPot: /^(pot|rim|feet|handles)$/, cBelt: /^(belt|clover)$/, cGold: /^(coins|coinsB|mound|spill)$/, cHat: /^(hat|hatBrim)$/ };
      //#sculpts cloud-puff clover-three clover-four imp-head full-beard curly-moustache hat-leprechaun hat-top
      function buildGold(p, draft) {
        var C = KETTLES[p.scheme], F = new Fig(p, draft, [-72, 72, 0, 110, -48, 50], 0.55), R = 29 * p.width / 100, H = 42 * p.height / 100, rim = R * 0.8, i, gold = '#ffc93f', deep = '#e8a51e', back = p.rainbow ? -R * 0.5 : 0, empty = p.inside === 1;
        var prof = [[0, 0], [R * 0.56, 0], [R * 0.84, H * 0.16], [R, H * 0.42], [R * 0.95, H * 0.66], [rim, H * 0.88], [rim * 0.98, H * 0.92]], soft = curve(prof, 5); soft.push([0, H * 0.92]);
        var body = lathe(soft);
        var shaft = lathe(soft.slice(0, -1).concat([[rim * 0.98, H * 1.4], [0, H * 1.4]])), room = function (x, y, z) { return Math.max(shaft(x, y, z) + 3.2, 3 - y); }, tub = function (f) { return empty ? function (x, y, z) { return Math.max(f(x, y, z), -room(x, y, z)); } : f; };
        F.on('pot').add('pot', tub(body), C[0]);
        F.R.bones.pot.at = body;
        F.add('rim', tub(lathe([[0, H * 0.84], [rim, H * 0.84], [rim + 3.6, H * 0.93], [rim + 3.6, H * 0.99], [rim + 2.6, H * 1.02], [0, H * 1.02]])), mix(C[0], '#ffffff', 0.14));
        F.add('feet', tub(spin(any([cap([0, 1.6, R * 0.55], [0, 5, R * 0.72], 4.2, 4.6)], 1), 3, Math.PI)), mix(C[0], '#000000', 0.1));
        if (p.handles) F.add('handles', tub(both2(put(function (x, y, z) { var q = Math.hypot(x, y) - 5.2; return Math.hypot(q, z) - 1.9; }, [R * 1.0, H * 0.66, 0]))), mix(C[0], '#ffffff', 0.14));
        if (p.front === 1 || p.front === 3) {
          var by = H * 0.4, bh = 3.4;
          F.add('belt', function (x, y, z) { var d = body(x, y, z); return Math.max(Math.abs(y - by) - bh, d - clamp((y - by + bh) / 1.4, 0, 1), -d - 1) * 0.9; }, p.scheme === 1 ? '#20242e' : '#2f7d43', { fine: 0.45 });
          F.R.bones.pot.at = (function (f) { return function (x, y, z) { return f(x, y, z) - 1; }; })(body);
        }
        if (p.front === 1) F.add('buckle', F.lay(slab(function (x, y) { var a = Math.max(Math.abs(x) - 6.4, Math.abs(y) - 5.4); return Math.max(a, -a - 2.2); }, 1.3, 0.5), 0, H * 0.4), gold, { fine: 0.35 });
        if (p.front >= 2 && p.front < 4) { var four = p.front === 3 || p.leaves, st = cloverStem(R * 0.3, 1.3); F.add('clover', F.lay(any([put(blend(four ? 'clover-four' : 'clover-three'), [0, 0, 0.3], 0, R * 0.036), slab(st, 1.2, 0.5)]), 0, H * 0.44), '#4fbf5f', { fine: 0.35 }); }
        if (p.front === 4) { F.eyes(p.eyes, R * 0.33, H * 0.5, R * 0.115, { color: p.scheme === 4 ? '#20242e' : '#ffffff' }); F.smile(0, H * 0.42, R * 0.13, R * 0.09, 0.7, p.scheme === 4 ? '#20242e' : '#ffffff'); F.add('blush', any([-1, 1].map(function (s) { return F.lay(ell([0, 0, 0], [R * 0.11, R * 0.075, 0.9]), s * R * 0.54, H * 0.4); })), '#ff8fa8', { fine: 0.32 }); }
        F.on('pot'); F.R.bones.pot.at = body; stickOn(F, p, body);
        if (empty) return backdrop();
        // Coins: a heap built ring by ring, each coin leaning on the slope, plus a few that rolled away
        var heap = 13 * p.heap / 100, cr = 6 * p.coin / 100, base = H * 0.95, coin = function (x, y, z) { var r = Math.sqrt(x * x + z * z), a = Math.max(r - cr, Math.abs(y) - 1.15), dish = Math.max(r - cr * 0.74, 0.75 - Math.abs(y)); return Math.max(a, -dish) * 0.9; };
        var emb = baked(p.stamp === 1 ? clover2(4, cr * 0.44) : p.stamp === 2 ? star2(5, cr * 0.56, cr * 0.26) : function () { return 9; }, -cr, -cr, cr, cr, 0.15), face = function (x, y, z) { return Math.max(emb(x, -z), Math.abs(y) - 1.1); }, full = p.stamp ? function (x, y, z) { return Math.min(coin(x, y, z), face(x, y, z)); } : coin;
        F.on('mound').add('mound', function (x, y, z) { var r = Math.sqrt(x * x + z * z) / (rim - 1); return Math.max(y - base - heap * (1 - r * r) + 0.8, r * (rim - 1) - rim + 1, H * 0.86 - y) * 0.6; }, deep);
        var A = [], B = [], k = 0;
        [0.78, 0.44, 0.02].forEach(function (f, row) { var m = row === 2 ? 1 : Math.max(3, Math.round(TAU * f * rim / (cr * 1.75))); for (var i = 0; i < m; i++) { var a = (i + row * 0.5) / m * TAU, r = f * rim, y = base + heap * (1 - f * f) + 0.5, sl = Math.atan(2 * heap * f / rim) * 360 / TAU * 0.85, v = Math.sin(k * 7.7 + 1.3); (k % 3 === 1 ? B : A).push([put(put(full, [0, 0, 0], 0, 1, sl + v * 7), [Math.sin(a) * r, y + v * 0.4, Math.cos(a) * r], 0, 1, 0, a * 360 / TAU), [Math.sin(a) * r, y, Math.cos(a) * r], cr + 1.5]); k++; } });
        F.on('coins').add('coins', crowd(A), gold, { fine: 0.45, reach: 1 }); if (B.length) F.add('coinsB', crowd(B), '#ffe07a', { fine: 0.45, reach: 1 });
        var S = []; for (i = 0; i < p.spill; i++) { var sa = [-0.62, 0.7, 0.18, -1.15, 1.2, -0.2, 0.95, -0.9][i], sr = R + cr * (i < 2 ? 1.0 : i < 5 ? 1.3 : 2.2); var sc = [Math.sin(sa) * sr, 1.15, Math.cos(sa) * sr]; S.push([put(full, sc), sc, cr + 1.5]); }
        if (S.length) F.on('spill').add('spill', crowd(S), gold, { fine: 0.4 });
        // Someone or something in the gold
        var ty = base + heap;
        if (p.peek === 1) { // a leprechaun
          var hk = R / 29 * 1.02, hy = ty + 9.5 * hk; F.on('imp').add('skin', put(blend('imp-head'), [0, hy, 0], 0, hk), '#ffd0ae', { reach: 0.8 });
          F.eyes(p.eyes, 4 * hk, hy + 1.7 * hk, 1.8 * hk, { color: '#2a2530' }); F.add('cheeks', both2(F.lay(ell([0, 0, 0], [1.7 * hk, 1.1 * hk, 0.8]), 6.4 * hk, hy - 1.8 * hk)), '#ff9d9d', { fine: 0.32 });
          F.add('beard', put(blend('full-beard'), [0, hy - 2.2 * hk, 0], 0, hk), '#e8702a', { reach: 0.8, fine: 0.45 }); F.add('moustache', put(blend('curly-moustache'), [0, hy - 4.4 * hk, 10.4 * hk], 0, hk * 0.62), '#ff9150', { fine: 0.38, reach: 0.8, drop: 4 });
          hatOn(F.on('hat'), 'leprechaun', function (f) { return put(f, [0, hy + 7 * hk, -0.6], -4, hk * 0.92, -7); }, []);
        }
        if (p.peek === 2) { F.on('imp').add('bigClover', any([put(blend('clover-four'), [0, ty + 14, 0], 0, 1.35), put(function (x, y, z) { return blend('clover-four')(x, y, -z); }, [0, ty + 14, 0], 0, 1.35), cap([0, ty - 3, 0], [0, ty + 14, 0], 2.2)]), '#4fbf5f', { reach: 0.8, drop: 18 }); }
        if (p.peek === 3) hatOn(F.on('imp'), 'crown', function (f) { return put(f, [0, ty + 0.4, 0], -7, 1.05); }, ['#ffe07a', '#e2374b', '#ffffff']);
        if (p.peek === 4) { F.on('imp').add('gems', any([[0, 0, 7.4, 0], [-9, 6, 5, 0.5], [8, 8, 5.6, 1.1]].map(function (g) { var gy = ty + g[2] * 0.7 - 0.02 * (g[0] * g[0] + g[1] * g[1]) * heap / 13 * 1.2; return function (x, y, z) { x -= g[0]; z -= g[1]; y -= gy; var a = Math.atan2(x, z) + g[3], w = TAU / 8, r = Math.hypot(x, z); a -= Math.round(a / w) * w; r *= Math.cos(a); return Math.max(y > 0 ? r * 0.72 + y * 0.9 - g[2] * 0.95 : r * 0.78 - y * 0.62 - g[2] * 0.78, y - g[2] * 0.62) * 0.95; }; })), '#ff5fa2', { fine: 0.42, reach: 1 }); }
        return backdrop();
        // Rainbow: a filled half disc standing behind the pot, with a cloud at each foot
        function backdrop() {
        if (p.rainbow) {
          var Ro = (R + 22) * p.arch / 100, bw = Ro * 0.082, zb = back - R * 0.56;
          var slabby = function (f, half) { return function (x, y, z) { return Math.max(f(Math.sqrt(x * x + y * y)), Math.abs(z - zb) - half, -y); }; };
          BOW.forEach(function (c, i) { var a = Ro - i * bw, half = 4.6 - (i % 2) * 0.55; F.on('bow' + (i + 1)).add('bow' + (i + 1), slabby(function (r) { return Math.abs(r - a + bw / 2) - bw / 2 - 0.12; }, half), c, { box: [-Ro - 3, Ro + 3, 0, Ro + 3, zb - 6, zb + 6] }); });
          F.on('sky').add('sky', slabby(function (r) { return r - Ro + 6 * bw - 0.1; }, 3.4), '#cfeaff', { box: [-Ro - 3, Ro + 3, 0, Ro + 3, zb - 6, zb + 6] });
          if (p.rainbow === 2) F.on('clouds').add('clouds', both2(put(blend('cloud-puff'), [Ro - bw * 3, 0, zb + 2.4], 0, 0.92)), '#ffffff');
        }
        return F.done();
        }
      }
      //#page
      holidayPage({
        code: 'MM-051', category: "ST PATRICK'S // GOLD", title: 'Pot of Gold', fileName: 'Pot_of_Gold', minFrame: 100,
        partNames: { pot: 'Pot', rim: 'Pot rim', feet: 'Feet', handles: 'Handles', belt: 'Belt', buckle: 'Buckle', clover: 'Clover', eyes: 'Eyes', shine: 'Eye sparkle', mouth: 'Smile', blush: 'Cheeks', mound: 'Gold heap', coins: 'Coins', coinsB: 'Shiny coins', spill: 'Spilled coins', bow1: 'Rainbow red', bow2: 'Rainbow orange', bow3: 'Rainbow yellow', bow4: 'Rainbow green', bow5: 'Rainbow blue', bow6: 'Rainbow purple', sky: 'Sky', clouds: 'Clouds', skin: 'Leprechaun', cheeks: 'Leprechaun cheeks', beard: 'Beard', moustache: 'Moustache', hat: 'Hat', hatBand: 'Hat band', hatBuckle: 'Hat buckle', bigClover: 'Big clover', hatPom: 'Crown tips', gems: 'Gems' },
        styles: { view: [16, 12], hint: 'Fill the pot and pick who guards it', cats: [{ key: 'front', label: 'Pots' }, { key: 'peek', label: 'In the gold', show: function (p) { return p.inside === 0; } }, { key: 'rainbow', label: 'Rainbow' }, { key: 'stamp', label: 'Coins', show: function (p) { return p.inside === 0; }, view: [16, 46] }, { key: 'eyes', label: 'Eyes', show: function (p) { return p.front === 4 || p.peek === 1; } }, { key: 'inside', label: 'Gold or a candy bowl' }, { key: 'scheme', label: 'Pot colors' }] },
        paints: [['Pot', 'cPot'], ['Belt and clover', 'cBelt'], ['Gold', 'cGold'], ['Hat', 'cHat']],
        stickers: { on: /./, sizes: [5, 26, 12], shapes: [['clover', 'Clover'], ['star', 'Star'], ['heart', 'Heart'], ['moon', 'Moon'], ['dot', 'Dot']] },
        tap: function () { Stage.knock([1319, 1568, 2093]); Stage.burst(['star', 'leaf'], undefined, 11); return false; },
        parameters: [
          opt('Pot', 'scheme', 'Pot color', ['Iron black', 'Irish green', 'Copper', 'Purple', 'Silver', 'Pink', 'Blue'], 0), opt('Pot', 'front', 'Front', ['Plain', 'Belt and buckle', 'Clover', 'Belt and lucky clover', 'Face'], 2), opt('Pot', 'leaves', 'Clover leaves', ['Three', 'Four'], 0, function (p) { return p.front === 2; }), opt('Pot', 'eyes', 'Eyes', EYE_STYLES, 1, function (p) { return p.front === 4 || p.peek === 1; }), opt('Pot', 'inside', 'Inside', ['Gold', 'Empty (a candy bowl)'], 0), opt('Pot', 'handles', 'Handles', ['Off', 'On'], 1), num('Pot', 'width', 'Pot width', 80, 130, 100), num('Pot', 'height', 'Pot height', 80, 140, 100), sizeParam(),
          opt('Gold', 'peek', 'In the gold', ['Just coins', 'Leprechaun', 'Four-leaf clover', 'Crown', 'Gems'], 1, function (p) { return p.inside === 0; }), num('Gold', 'heap', 'Heap', 50, 130, 100), num('Gold', 'coin', 'Coin size', 80, 140, 100), opt('Gold', 'stamp', 'Coin stamp', ['Plain', 'Clover', 'Star'], 2), num('Gold', 'spill', 'Spilled coins', 0, 8, 4, '', 1),
          opt('Rainbow', 'rainbow', 'Rainbow', ['None', 'Rainbow', 'Rainbow and clouds'], 2), num('Rainbow', 'arch', 'Rainbow size', 90, 130, 100, '%', 5, function (p) { return p.rainbow; })
        ],
        presets: [['End of the rainbow', {}], ['Gold and clover', { peek: 2, scheme: 1, front: 1, rainbow: 0 }], ['Candy bowl', { inside: 1, front: 4, rainbow: 0, scheme: 5, width: 120, eyes: 3 }], ['Royal treasure', { peek: 3, scheme: 3, front: 3, rainbow: 0, spill: 6 }], ['Gem hoard', { peek: 4, scheme: 6, front: 4, rainbow: 2, stamp: 1 }], ['Lucky kettle', { peek: 0, rainbow: 0, front: 3, scheme: 1 }], ['Just the gold', { peek: 0, rainbow: 0, front: 1, heap: 130, spill: 8 }], ['Smiling pot', { peek: 0, front: 4, rainbow: 2, scheme: 3, eyes: 1 }], ['Copper pot', { peek: 0, scheme: 2, rainbow: 0, front: 2, leaves: 1, stamp: 1, coin: 125 }], ['Simple rainbow', { peek: 0, rainbow: 1, handles: 0, front: 0, spill: 0, arch: 115 }]]
      }, buildGold);
