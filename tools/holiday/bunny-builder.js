      var FUR = [['#ffffff', '#ffc1d6', '#7cc7f5'], ['#c9a27a', '#fdeedd', '#8fe0c0'], ['#b8bec9', '#ffffff', '#ff8fc0'], ['#8a5a3a', '#f3dcc0', '#ffd23f'], ['#ffc7dc', '#ffffff', '#b79cf0'], ['#4a4d5c', '#b8bec9', '#ffd23f']];
      function buildBunny(p, draft) {
        var C = FUR[p.scheme], F = new Fig(p, draft, [-44, 44, 0, 128, -30, 38], 0.55), k = p.chub / 100, hr = 17 * p.head / 100, bh = 15.5, by = bh * 0.86, hy = by + bh * 0.62 + hr * 0.86, hz = 2, tilt = p.tilt, c = Math.cos(tilt * TAU / 360), s = Math.sin(tilt * TAU / 360);
        function H(f) { return function (x, y, z) { y -= hy; return f(c * x + s * y, c * y - s * x + hy, z); }; } // the head leans to one side
        F.on('body').add('body', any([ell([0, by, 0], [15.5 * k, bh, 14 * k]), ell([0, by * 0.6, 0], [16.5 * k, bh * 0.62, 15 * k])], 4), C[0]);
        F.add('tummy', F.lay(ell([0, 0, 0], [9.4 * k, 10, 2.2]), 0, by * 0.95), C[1], { fine: 0.45 });
        F.add('tail', any([ball([0, 9, -14.5 * k], 5.6), ball([3, 10.5, -15 * k], 3.8), ball([-3, 10.5, -15 * k], 3.8), ball([0, 12.6, -14 * k], 3.8), ball([0, 7, -16.5 * k], 4)], 0.8), p.scheme === 0 ? '#ffffff' : C[1]);
        // Feet with toe beans
        F.on('feet').add('feet', both2(any([ell([8.6 * k, 4.4, 14 * k], [5.6, 5.6, 7.4]), ell([8.6 * k, 4.6, 17 * k], [5.2, 5.4, 4.4])], 2)), C[0]);
        F.add('beans', both2(any([F.lay(ell([0, 0, 0], [2.7, 2.2, 0.8]), 8.6 * k, 4), F.lay(ball([0, 0, 0], 1), 5.9 * k, 7.2), F.lay(ball([0, 0, 0], 1), 8.6 * k, 8.2), F.lay(ball([0, 0, 0], 1), 11.3 * k, 7.2)])), '#ff9dbb', { fine: 0.32 });
        // Head
        F.on('head').add('head', H(any([ell([0, hy, hz], [hr * 1.06, hr * 0.94, hr * 0.92]), both2(ell([hr * 0.36, hy - hr * 0.34, hz + hr * 0.32], [hr * 0.56, hr * 0.42, hr * 0.5]))], 3)), C[0]);
        var ey = hy + hr * 0.08, er = hr * 0.19 * p.eyeSize / 100;
        F.eyes(p.eyes, hr * 0.42, ey, er, { color: p.scheme === 5 ? '#ffffff' : '#2a2530', wink: false });
        F.add('nose', F.lay(ell([0, 0, 0], [hr * 0.115, hr * 0.085, 1.2]), 0, ey - hr * 0.22), '#ff7fa6', { fine: 0.3 });
        F.stroke('mouth', [[-hr * 0.17, ey - hr * 0.37], [-hr * 0.09, ey - hr * 0.43], [0, ey - hr * 0.35], [hr * 0.09, ey - hr * 0.43], [hr * 0.17, ey - hr * 0.37]], 0.55, p.scheme === 5 ? '#ffffff' : '#5a3a44');
        if (p.teeth) F.add('teeth', F.lay(slab(box2(hr * 0.1, hr * 0.085, 0.4), 1, 0.4), 0, ey - hr * 0.52), '#ffffff', { fine: 0.3 });
        F.add('blush', any([-1, 1].map(function (q) { return F.lay(ell([0, 0, 0], [hr * 0.15, hr * 0.1, 0.8]), q * hr * 0.64, ey - hr * 0.24); })), '#ff9dbb', { fine: 0.32 });
        // Ears: 0 up, 1 one flopped, 2 lop (hanging beside the cheeks)
        var el = 17.5 * p.ears / 100, ew = 5.6, top = hy + hr * 0.72;
        function up(q) { return [put(ell([0, el * 0.86, 0], [ew, el, 3.9]), [q * hr * 0.42, top, hz - 1], -q * p.spread), put(ell([0, el * 0.86, 3], [ew * 0.56, el * 0.76, 2.1]), [q * hr * 0.42, top, hz - 1], -q * p.spread)]; }
        function bent(q) { var b = [q * hr * 0.5, top, hz - 1], kx = q * (hr * 0.5 + el * 0.42), ky = top + el * 1.02; var a = path([[b[0], b[1], b[2], 4.6], [q * (hr * 0.5 + el * 0.2), top + el * 0.7, hz, 5.2], [kx, ky, hz + 1, 5]]); var t = cap([kx, ky, hz + 1], [kx + q * el * 0.42, ky - el * 0.62, hz + 3], 5, 2.6); return [any([a, t], 1.5), any([cap([q * (hr * 0.5 + 1), top + 3, hz + 3.6], [kx - q * 1, ky - 1, hz + 4.4], 2.2, 2.4)], 1)]; }
        function lop(q) { var a = put(ell([0, -el * 0.62, 0], [4.4, el * 0.86, ew * 1.1]), [q * hr * 0.9, hy + hr * 0.62, hz], q * 4); return [any([a, ball([q * hr * 0.66, hy + hr * 0.66, hz], 5)], 4), put(ell([q * 2.8, -el * 0.62, 0], [2.4, el * 0.6, ew * 0.65]), [q * hr * 0.9, hy + hr * 0.62, hz], q * 4)]; }
        var L = p.earStyle === 2 ? lop(-1) : up(-1), Rr = p.earStyle === 2 ? lop(1) : p.earStyle === 1 ? bent(1) : up(1);
        F.on('ears').add('ears', H(any([L[0], Rr[0]])), C[0]); F.add('earsInner', H(any([L[1], Rr[1]])), p.scheme === 0 ? C[1] : '#ffb3cc', { fine: 0.45 });
        // Paws, and something to hold
        var hold = p.hold, py = by + 3.4, pz = 13 * k;
        F.on('paws').add('paws', both2(cap([13.4 * k, by + 5.5, 4], [(hold ? 5.4 : 8.8) * k, hold ? py - 1.4 : by - 1, pz + 1.4], 4.2, 3.9)), C[0]);
        if (hold === 1) { F.on('hold').add('carrot', function (x, y, z) { var d = carrotF(x, y, z); return d > 2 ? d : d + 0.35 * Math.pow(Math.abs(Math.sin(y * 1.1)), 8); }, '#ff8a2b', { fine: 0.45 }); F.add('carrotTop', any([-0.4, 0, 0.4].map(function (a) { return cap([0, py + 7, pz + 4.5], [Math.sin(a) * 9, py + 8 + Math.cos(a) * 7, pz + 4.5], 1.4, 1.9); })), '#5fae4a', { fine: 0.45 }); }
        if (hold === 2) { var e = ell([0, py + 1, pz + 4], [7.6, 9.6, 7]); F.on('hold').add('egg', e, C[2]); F.add('eggBand', function (x, y, z) { var a = Math.atan2(x, z - pz - 4); return Math.max(e(x, y, z) - 0.7, -e(x, y, z) - 1.2, Math.abs(Math.abs(y - py - 1) - 3 + 0.8 * Math.sin(a * 9)) - 0.9); }, '#ffffff', { fine: 0.4 }); }
        if (hold === 3) { F.on('hold').add('flowerStem', cap([0, py - 6, pz + 4], [0, py + 5, pz + 4.5], 1.5), '#5fae4a', { fine: 0.45 }); F.add('flower', put(slab(flower2(6, 6.4, 2.4), 1.7), [0, py + 9, pz + 4.5], 0, 1, -18), '#ffd23f', { fine: 0.4 }); F.add('flowerMiddle', ell([0, py + 9.2, pz + 6], [2.4, 2.4, 1.6]), '#ffffff', { fine: 0.4 }); }
        if (hold === 4) { F.on('hold').add('heart', put(pillow(heart2(8), 1.2, 3.2), [0, py + 1.5, pz + 4.4]), '#ff5a7f', { fine: 0.45 }); }
        // Neckwear and hats
        var ny = by + bh * 0.72;
        if (p.neck === 1) F.on('neck').add('bow', any([both2(cap([1.4, ny - 0.5, 11.6 * k], [7.2, ny, 11.2 * k], 1.6, 4)), ball([0, ny - 0.5, 12.4 * k], 2.6)], 0.6), C[2], { fine: 0.45 });
        if (p.neck === 2) { F.on('neck').add('scarf', any([put(torus(10.6 * k, 3), [0, ny, 0.6]), cap([5, ny - 1, 10 * k], [7, ny - 11, 13.4 * k], 2.6, 3.2)], 1), C[2]); }
        if (p.neck === 3) F.on('neck').add('vest', function (x, y, z) { var b = F.R.bones.body.at(x, y, z); return Math.max(b - 1.1 * clamp((y - 5) / 1.5, 0, 1), -b - 1.6, 5 - y, z > 0 ? 2.8 + (y - 5) * 0.24 - Math.abs(x) : -9); }, C[2]);
        var ty = hy + hr * 0.84;
        if (p.hat === 1) { F.on('hat').add('flowerCrown', H(function (x, y, z) { z -= hz; var a = Math.atan2(x, z) * 9 / TAU, u = (a - Math.round(a)) / 9 * TAU, R = hr * 0.72; return Math.hypot(R * Math.sin(u), y - ty + 0.4, Math.hypot(x, z) * Math.cos(u) - R) - 3.4 + 0.5 * Math.cos(Math.atan2(R * Math.sin(u), y - ty + 0.4) * 5); }), '#ff8fc0', { fine: 0.45 }); F.add('flowerDots', H(function (x, y, z) { z -= hz; var a = Math.atan2(x, z) * 9 / TAU, u = (a - Math.round(a)) / 9 * TAU, R = hr * 0.72; return Math.hypot(R * Math.sin(u), y - ty - 0.6, Math.hypot(x, z) * Math.cos(u) - R - 2.9) - 1.3; }), '#ffd23f', { fine: 0.35 }); }
        if (p.hat === 2) { F.on('hat').add('hat', H(put(lathe([[0, -3], [9, -1], [9, 0.8], [6, 1], [6.3, 9.6], [0, 9.6]]), [0, ty + 0.6, hz], 0)), '#33343f', { reach: 1.3 }); F.add('hatBand', H(put(lathe([[0, 0.6], [6.8, 0.6], [6.9, 3.6], [0, 3.6]]), [0, ty + 0.6, hz])), C[2]); }
        return F.done();
        function carrotF(x, y, z) { var t = clamp((y - (py - 9)) / 17, 0, 1), r = 1.6 + 3.6 * Math.pow(t, 0.7); return Math.max(Math.hypot(x, z - pz - 4.5) - r, Math.abs(y - py + 0.5) - 8.6) * 0.95; }
      }
      //#page
      holidayPage({
        code: 'MM-031', category: 'EASTER // BUNNIES', title: 'Bunny Builder', fileName: 'Easter_Bunny', minFrame: 105,
        partNames: { body: 'Body', tummy: 'Tummy', tail: 'Tail', feet: 'Feet', beans: 'Toe beans', head: 'Head', nose: 'Nose', mouth: 'Mouth', teeth: 'Teeth', eyes: 'Eyes', shine: 'Eye sparkle', blush: 'Cheeks', ears: 'Ears', earsInner: 'Inner ears', paws: 'Paws', carrot: 'Carrot', carrotTop: 'Carrot leaves', egg: 'Egg', eggBand: 'Egg bands', flowerStem: 'Stem', flower: 'Flower', flowerMiddle: 'Flower middle', heart: 'Heart', bow: 'Bow', scarf: 'Scarf', vest: 'Vest', flowerCrown: 'Flower crown', flowerDots: 'Crown dots', hat: 'Hat', hatBand: 'Hat band' },
        parameters: [
          opt('Style', 'scheme', 'Colors', ['Snow', 'Honey', 'Silver', 'Cocoa', 'Pink', 'Midnight'], 0), opt('Style', 'hold', 'Holding', ['Nothing', 'Carrot', 'Easter egg', 'Flower', 'Heart'], 2), opt('Style', 'neck', 'Neckwear', ['None', 'Bow tie', 'Scarf', 'Waistcoat'], 1), opt('Style', 'hat', 'On the head', ['Nothing', 'Flower crown', 'Little top hat'], 0), sizeParam(),
          opt('Ears', 'earStyle', 'Ears', ['Straight up', 'One floppy', 'Lop ears'], 0), num('Ears', 'ears', 'Ear length', 75, 140, 100), num('Ears', 'spread', 'Ear spread', 2, 30, 12, '°', 1, function (p) { return p.earStyle < 2; }),
          opt('Face', 'eyes', 'Eyes', EYE_STYLES, 0), num('Face', 'eyeSize', 'Eye size', 70, 140, 110), opt('Face', 'teeth', 'Buck teeth', ['Off', 'On'], 1), num('Face', 'tilt', 'Head tilt', -14, 14, 0, '°', 1),
          num('Body', 'head', 'Head size', 85, 120, 100), num('Body', 'chub', 'Chubbiness', 85, 125, 100)
        ],
        presets: [['Easter bunny', {}], ['Carrot lover', { hold: 1, scheme: 1, earStyle: 1, neck: 0, eyes: 3 }], ['Spring flowers', { scheme: 4, hold: 3, hat: 1, neck: 0 }], ['Cozy lop', { scheme: 2, earStyle: 2, neck: 2, hold: 0, eyes: 2 }], ['White rabbit', { neck: 3, hat: 2, hold: 0, eyes: 4 }], ['Chocolate bunny', { scheme: 3, hold: 4, neck: 1, chub: 120 }], ['Curious tilt', { scheme: 5, tilt: 11, hold: 2, neck: 0, ears: 125 }]]
      }, buildBunny);
