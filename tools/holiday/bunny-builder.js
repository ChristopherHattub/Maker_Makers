      var FUR = [['#ffffff', '#ffc1d6', '#7cc7f5'], ['#c9a27a', '#fdeedd', '#8fe0c0'], ['#b8bec9', '#ffffff', '#ff8fc0'], ['#8a5a3a', '#f3dcc0', '#ffd23f'], ['#ffc7dc', '#ffffff', '#b79cf0'], ['#4a4d5c', '#b8bec9', '#ffd23f'], ['#f7d9a8', '#fff6e6', '#ff8a5c'], ['#c9e8f7', '#ffffff', '#ff8fc0']];
      var PAINTS = { cFur: /^(body|feet|head|ears|paws)$/, cWear: /^(bow|scarf|vest|overalls)$/, cHold: /^(egg|flower|heart|gift|basket)$/ };
      //#sculpts bunny-body bunny-head bunny-ear paw bow scarf carrot tulip daisy blossom gift hat-top hat-straw basket star-puffy
      function buildBunny(p, draft) {
        var C = FUR[p.scheme], F = new Fig(p, draft, [-44, 44, 0, 128, -30, 38], 0.55), k = p.chub / 100, hr = 17 * p.head / 100, bh = 15.5, by = bh * 0.86, hy = by + bh * 0.62 + hr * 0.86, hz = 2, tilt = p.tilt, c = Math.cos(tilt * TAU / 360), s = Math.sin(tilt * TAU / 360);
        function H(f) { return function (x, y, z) { y -= hy; return f(c * x + s * y, c * y - s * x + hy, z); }; } // the head leans to one side
        F.on('body').add('body', model('bunny-body', [0, 0, 0], [k, 1, k]), C[0], { foot: 0.8 });
        F.add('tummy', F.lay(ell([0, 0, 0], [9.4 * k, 8.8, 2.2]), 0, by * 1.06), C[1], { fine: 0.45 });
        F.add('tail', any([ball([0, 9, -14.5 * k], 5.6), ball([3, 10.5, -15 * k], 3.8), ball([-3, 10.5, -15 * k], 3.8), ball([0, 12.6, -14 * k], 3.8), ball([0, 7, -16.5 * k], 4)], 0.8), p.scheme === 0 ? '#ffffff' : C[1]);
        // Feet with toe beans
        F.on('feet').add('feet', both2(any([put(blend('paw'), [8.8 * k, -0.6, 15 * k], -6, 0.84), ell([8.6 * k, 4.2, 12 * k], [5.2, 5, 7])], 2)), C[0]);
        F.add('beans', both2(any([F.lay(ell([0, 0, 0], [2.7, 2.4, 0.8]), 8.9 * k, 4.4), F.lay(ball([0, 0, 0], 1), 8.9 * k - 2.3, 9.2), F.lay(ball([0, 0, 0], 1), 8.9 * k + 0.7, 9.8), F.lay(ball([0, 0, 0], 1), 8.9 * k + 3.5, 8.8)])), '#ff9dbb', { fine: 0.32 });
        // Head
        F.on('head').add('head', H(put(blend('bunny-head'), [0, hy, hz - 0.6], 0, hr / 17)), C[0]);
        var ey = hy + hr * 0.08, er = hr * 0.19 * p.eyeSize / 100;
        F.eyes(p.eyes, hr * 0.42, ey, er, { color: p.scheme === 5 ? '#ffffff' : '#2a2530', wink: false });
        F.add('nose', F.lay(ell([0, 0, 0], [hr * 0.115, hr * 0.085, 1.2]), 0, ey - hr * 0.22), '#ff7fa6', { fine: 0.3 });
        F.stroke('mouth', [[-hr * 0.17, ey - hr * 0.37], [-hr * 0.09, ey - hr * 0.43], [0, ey - hr * 0.35], [hr * 0.09, ey - hr * 0.43], [hr * 0.17, ey - hr * 0.37]], 0.55, p.scheme === 5 ? '#ffffff' : '#5a3a44');
        if (p.teeth) F.add('teeth', F.lay(slab(box2(hr * 0.1, hr * 0.085, 0.4), 1, 0.4), 0, ey - hr * 0.52), '#ffffff', { fine: 0.3 });
        F.add('blush', any([-1, 1].map(function (q) { return F.lay(ell([0, 0, 0], [hr * 0.15, hr * 0.1, 0.8]), q * hr * 0.64, ey - hr * 0.24); })), '#ff9dbb', { fine: 0.32 });
        // Ears: 0 up, 1 one flopped, 2 lop (hanging beside the cheeks)
        var el = 17.5 * p.ears / 100, ew = 5.6, top = hy + hr * 0.72;
        function up(q) { var e = el / 17.5; return [model('bunny-ear', [q * hr * 0.42, top - 1, hz - 1], [1, e, 1.15], -q * p.spread), put(ell([0, el * 0.98, 1], [ew * 0.58, el * 0.76, 1.7]), [q * hr * 0.42, top, hz - 1], -q * p.spread)]; }
        function bent(q) { var b = [q * hr * 0.5, top, hz - 1], kx = q * (hr * 0.5 + el * 0.42), ky = top + el * 1.02; var a = path([[b[0], b[1], b[2], 4.6], [q * (hr * 0.5 + el * 0.2), top + el * 0.7, hz, 5.2], [kx, ky, hz + 1, 5]]); var t = cap([kx, ky, hz + 1], [kx + q * el * 0.42, ky - el * 0.62, hz + 3], 5, 2.6); return [any([a, t], 1.5), any([cap([q * (hr * 0.5 + 1), top + 3, hz + 3.6], [kx - q * 1, ky - 1, hz + 4.4], 2.2, 2.4)], 1)]; }
        function lop(q) { var a = put(ell([0, -el * 0.62, 0], [4.4, el * 0.86, ew * 1.1]), [q * hr * 0.9, hy + hr * 0.62, hz], q * 4); return [any([a, ball([q * hr * 0.66, hy + hr * 0.66, hz], 5)], 4), put(ell([q * 2.8, -el * 0.62, 0], [2.4, el * 0.6, ew * 0.65]), [q * hr * 0.9, hy + hr * 0.62, hz], q * 4)]; }
        var L = p.earStyle === 2 ? lop(-1) : up(-1), Rr = p.earStyle === 2 ? lop(1) : p.earStyle === 1 ? bent(1) : up(1);
        F.on('ears').add('ears', H(any([L[0], Rr[0]])), C[0], { reach: 0.8 }); F.add('earsInner', H(any([L[1], Rr[1]])), p.scheme === 0 ? C[1] : '#ffb3cc', { fine: 0.45 });
        // Paws, and something to hold
        var hold = p.hold, py = by + 3.4, pz = 13 * k;
        F.on('paws').add('paws', both2(cap([13.4 * k, by + 5.5, 4], [(hold ? 5.4 : 8.8) * k, hold ? py - 1.4 : by - 1, pz + 1.4], 4.2, 3.9)), C[0]);
        var hz2 = pz + 4, low = { fine: 0.45, reach: 0.8, drop: 7 };
        if (hold) F.on('hold');
        if (hold === 1) { F.add('carrot', put(blend('carrot'), [0, py + 7, hz2 + 0.4], 0, 1.35, 90), '#ff8a2b', low); F.add('carrotTop', any([-0.5, 0, 0.5].map(function (a) { return cap([0, py + 5.6, hz2 + 0.5], [Math.sin(a) * 9, py + 7 + Math.cos(a) * 7, hz2 + 0.5], 1.4, 2.1); })), '#5fae4a', { fine: 0.45 }); }
        if (hold === 2) { var e = ell([0, py + 1, hz2], [7.6, 9.6, 7]); F.add('egg', e, C[2], { reach: 0.8 }); F.add('eggBand', function (x, y, z) { var d = e(x, y, z); if (Math.abs(d) > 3) return 3; var a = Math.atan2(x, z - hz2), v = y - py - 1; return Math.max(d - 0.7, -d - 1.2, Math.min(Math.abs(Math.abs(v) - 3.4 + 0.9 * Math.abs(((a / TAU * 9 + 9) % 1) * 2 - 1)) - 0.8, Math.hypot((a / TAU * 9 - Math.round(a / TAU * 9)) / 9 * TAU * 7, v) - 1.1)); }, '#ffffff', { fine: 0.38 }); }
        if (hold === 3 || hold === 5) { F.add('flowerStem', cap([0, py - 7, hz2], [0, py + 6, hz2 + 0.4], 1.6), '#5fae4a', { fine: 0.45 }); if (hold === 5) F.add('flower', put(blend('tulip'), [0, py + 3, hz2 + 0.3], 0, 0.95), '#ff6f9c', low); else { F.add('flower', put(blend('daisy'), [0, py + 9, hz2 + 0.4], 0, 0.86, -14), '#ffffff', low); F.add('flowerMiddle', put(ell([0, 0, 1.6], [2.6, 2.6, 1.7]), [0, py + 9, hz2 + 0.4], 0, 1, -14), '#ffd23f', { fine: 0.38 }); } }
        if (hold === 4) F.add('heart', put(pillow(heart2(8), 1.2, 3.2), [0, py + 1.5, hz2 + 0.4]), '#ff5a7f', { fine: 0.45, reach: 0.8 });
        if (hold === 6) { F.add('gift', put(blend('gift'), [0, py - 6.4, hz2 + 1.6], 0, 0.86), C[2], low); F.add('ribbon', any([put(slab(box2(1.3, 6, 0.3), 7.3, 0.4), [0, py - 0.6, hz2 + 1.6]), put(blend('bow'), [0, py + 6.2, hz2 + 4], 0, 0.56, -22)]), '#ffffff', { fine: 0.4, drop: 5 }); }
        if (hold === 7) { F.add('basket', put(blend('basket'), [0, py - 6.4, hz2 + 1.4], 0, 0.8), '#c98a45', low); [[-3.6, C[2]], [3.6, '#ffd23f'], [0, '#8fe0c0']].forEach(function (q, i) { F.add('basketEgg' + (i + 1), ell([q[0], py + 3.4 + (i === 2 ? 1 : 0), hz2 + (i === 2 ? 3.4 : 0.4)], [3, 3.8, 3]), q[1], { fine: 0.42 }); }); }
        // Neckwear and hats
        var ny = by + bh * 0.72;
        if (p.neck === 1) F.on('neck').add('bow', put(blend('bow'), [0, ny - 0.6, 9.8 * k], 0, 0.74, -8), C[2], { fine: 0.42, reach: 0.8 });
        if (p.neck === 2) { F.on('neck').add('scarf', model('scarf', [0, ny - 0.4, 0.4], [1.24 * k, 1.1, 1.16 * k]), C[2], { fine: 0.45, reach: 0.8, drop: 10 }); }
        if (p.neck === 3) F.on('neck').add('vest', function (x, y, z) { var b = F.R.bones.body.at(x, y, z); return Math.max(b - 1.1 * clamp((y - 5) / 1.5, 0, 1), -b - 1.6, 5 - y, z > 0 ? 2.8 + (y - 5) * 0.24 - Math.abs(x) : -9); }, C[2]);
        if (p.neck === 4) { var bibs = function (x, y, z) { var b = F.R.bones.body.at(x, y, z), up = z > 0 ? Math.max(y - 25.5, Math.abs(x) - 6.4) : 9; return Math.max(b - 1.2, -b - 1.6, 3.4 - y, Math.min(y - 14, up, Math.max(Math.abs(Math.abs(x) - 5.6) - 1.7, 14 - y))); }; F.on('neck').add('overalls', bibs, '#5b8fd6'); F.R.bones.neck.at = bibs; F.add('button', any([-1, 1].map(function (q) { return F.lay(ell([0, 0, 0], [1.5, 1.5, 1]), q * 5.2, 23.4); })), '#ffd23f', { fine: 0.35 }); }
        var ty = hy + hr * 0.7, ks = hr / 17;
        if (p.hat) { F.on('hat'); var lay = function (f) { return H(put(f, [p.hat === 2 ? 1.5 : 0, ty, hz - 1], p.hat === 2 ? -9 : 0, (p.hat === 2 ? 0.74 : p.hat === 3 ? 0.84 : 0.96) * ks)); };
          if (p.hat < 5) hatOn(F, ['', 'flowers', 'top', 'party', 'straw'][p.hat], lay, p.hat === 2 ? ['#33343f', C[2]] : p.hat === 3 ? [C[2], '#ffffff', '#ffd23f'] : p.hat === 4 ? ['#e6c069', C[2]] : [C[2], '#ffd23f', '#ffffff']);
          else F.add('hatBow', H(put(blend('bow'), [hr * 0.42, hy + hr * 0.86, hz + 4], -16, 0.82 * ks, -20)), C[2], { fine: 0.42, reach: 0.8, drop: 7 });
        }
        F.on('body'); F.R.bones.body.at = any([F.R.bones.body.at, F.R.bones.head.at]); stickOn(F, p, F.R.bones.body.at);
        return F.done();
      }
      //#page
      holidayPage({
        code: 'MM-031', category: 'EASTER // BUNNIES', title: 'Bunny Builder', fileName: 'Easter_Bunny', minFrame: 105,
        partNames: { body: 'Body', tummy: 'Tummy', tail: 'Tail', feet: 'Feet', beans: 'Toe beans', head: 'Head', nose: 'Nose', mouth: 'Mouth', teeth: 'Teeth', eyes: 'Eyes', shine: 'Eye sparkle', blush: 'Cheeks', ears: 'Ears', earsInner: 'Inner ears', paws: 'Paws', carrot: 'Carrot', carrotTop: 'Carrot leaves', egg: 'Egg', eggBand: 'Egg bands', flowerStem: 'Stem', flower: 'Flower', flowerMiddle: 'Flower middle', heart: 'Heart', gift: 'Present', ribbon: 'Ribbon', basket: 'Basket', basketEgg1: 'Basket egg 1', basketEgg2: 'Basket egg 2', basketEgg3: 'Basket egg 3', bow: 'Bow', scarf: 'Scarf', vest: 'Vest', overalls: 'Overalls', button: 'Buttons', hat: 'Hat', hatBrim: 'Hat brim', hatBand: 'Hat band', hatPom: 'Hat trim', hatBow: 'Hair bow' },
        styles: { view: [18, 8], hint: 'Pick the ears, an outfit and something to hold', cats: [{ key: 'earStyle', label: 'Ears', with: { hat: 0 } }, { key: 'hold', label: 'Holding' }, { key: 'neck', label: 'Outfits', with: { hold: 0 } }, { key: 'hat', label: 'Hats' }, { key: 'eyes', label: 'Faces' }, { key: 'scheme', label: 'Fur' }] },
        paints: [['Fur', 'cFur'], ['Outfit', 'cWear'], ['Holding', 'cHold']],
        stickers: { on: /./, sizes: [4, 18, 9], shapes: [['heart', 'Heart'], ['star', 'Star'], ['flower', 'Flower'], ['dot', 'Dot']] },
        tap: function () { Stage.knock([659, 784, 988]); Stage.burst(['heart', 'leaf'], undefined, 9); return false; },
        parameters: [
          opt('Style', 'scheme', 'Colors', ['Snow', 'Honey', 'Silver', 'Cocoa', 'Pink', 'Midnight', 'Butterscotch', 'Sky'], 0), opt('Style', 'hold', 'Holding', ['Nothing', 'Carrot', 'Easter egg', 'Daisy', 'Heart', 'Tulip', 'Present', 'Egg basket'], 2), opt('Style', 'neck', 'Neckwear', ['None', 'Bow tie', 'Scarf', 'Waistcoat', 'Overalls'], 1), opt('Style', 'hat', 'On the head', ['Nothing', 'Flower crown', 'Little top hat', 'Party hat', 'Straw hat', 'Hair bow'], 0), sizeParam(),
          opt('Ears', 'earStyle', 'Ears', ['Straight up', 'One floppy', 'Lop ears'], 0), num('Ears', 'ears', 'Ear length', 75, 140, 100), num('Ears', 'spread', 'Ear spread', 2, 30, 12, '°', 1, function (p) { return p.earStyle < 2; }),
          opt('Face', 'eyes', 'Eyes', EYE_STYLES, 0), num('Face', 'eyeSize', 'Eye size', 70, 140, 110), opt('Face', 'teeth', 'Buck teeth', ['Off', 'On'], 1), num('Face', 'tilt', 'Head tilt', -14, 14, 0, '°', 1),
          num('Body', 'head', 'Head size', 85, 120, 100), num('Body', 'chub', 'Chubbiness', 85, 125, 100)
        ],
        presets: [['Easter bunny', {}], ['Carrot lover', { hold: 1, scheme: 1, earStyle: 1, neck: 0, eyes: 3 }], ['Spring flowers', { scheme: 4, hold: 3, hat: 1, neck: 0 }], ['Cozy lop', { scheme: 2, earStyle: 2, neck: 2, hold: 0, eyes: 2 }], ['White rabbit', { neck: 3, hat: 2, hold: 0, eyes: 4 }], ['Chocolate bunny', { scheme: 3, hold: 4, neck: 1, chub: 120 }], ['Curious tilt', { scheme: 5, tilt: 11, hold: 2, neck: 0, ears: 125 }], ['Egg hunter', { scheme: 6, neck: 4, hold: 7, hat: 4, earStyle: 2 }], ['Birthday bunny', { scheme: 7, hold: 6, hat: 3, neck: 1, eyes: 3 }], ['Tulip girl', { scheme: 0, hold: 5, hat: 5, neck: 0, eyes: 3 }]]
      }, buildBunny);
