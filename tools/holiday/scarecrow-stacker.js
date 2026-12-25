      var CROW = [['#c0392b', '#3f6fa8', '#c98a45', '#ffd23f'], ['#3f9b4e', '#6b4226', '#8a5a2e', '#f28c28'], ['#7c5fe0', '#33343f', '#33264f', '#ffd23f'], ['#ff8fc0', '#7cc7f5', '#f6d9b8', '#8fe0c0'], ['#2f5bd8', '#c98a45', '#6b4226', '#d7263d']];
      var PAINTS = { cShirt: /^(shirt|sleeves)$/, cPants: /^(pants|bib|straps|vest|skirt)$/, cHat: /^hat(Brim)?$/, cHead: /^head$/ };
      //#sculpts hay-bale crow straw-tuft pumpkin-squat pumpkin-round stem-curly sunflower hat-straw hat-crooked brim-wavy hat-top hat-cowboy hat-pilgrim hat-flat corn-cob corn-husk robin broom blossom
      function buildScarecrow(p, draft) {
        var C = CROW[p.scheme], F = new Fig(p, draft, [-54, 54, 0, 132, -30, 34], 0.55), k = p.chub / 100, W = 12.5 * k, D = 9.5 * k, hr = 13 * p.head / 100, L = p.legs, y0 = 5 + L, yS = y0 + 21, hy = yS + hr * 0.86, straw = '#f0c95a', skin = p.face === 3 ? '#f28c28' : '#f3d9a4';
        // Hay bale to stand on, or a mound
        if (p.base === 1) { var bale = model('hay-bale', [0, 0, 0], [1, 10.2 / 11.2, 1]); F.on('base').add('hay', bale, straw, { foot: 1, reach: 0.8 }); F.add('twine', function (x, y, z) { return Math.max(slabBox([0, 4.6, 0], [25, 6.2, 14.2], 2)(x, y, z), Math.abs(Math.abs(x) - 14) - 1.2); }, '#c0392b'); }
        else if (p.base === 3) { F.on('base').add('patch', model('pumpkin-round', [0, 0, 0], [0.72, 0.22, 0.6]), '#f28c28', { foot: 1.4, reach: 0.8 }); }
        else if (p.base === 2) { F.on('base').add('ground', ell([0, 0, 0], [26, 8, 19]), '#7a5232'); F.add('sprouts', spin(any([cap([0, 3, 20], [0, 9, 21], 1.5, 0.7), cap([0, 3, 20], [2.4, 8, 20], 1.3, 0.6), cap([0, 3, 20], [-2.4, 8, 20], 1.3, 0.6)]), 7, 0.4), '#3f9b4e', { fine: 0.4 }); }
        var up = p.base ? 7 : 0; function U(f) { return up ? function (x, y, z) { return f(x, y - up, z); } : f; }
        F.on('legs').add('pants', U(any([both2(cap([W * 0.44, 1, 0], [W * 0.42, y0 + 3, 0], W * 0.44, W * 0.48)), ell([0, y0 + 3, 0], [W, 6, D])], 2)), C[1]);
        F.add('cuffStraw', U(both2(function (x, y, z) { x -= W * 0.48; var a = Math.atan2(x, z), r = Math.hypot(x, z); return Math.max(r - W * 0.5 - 1.6 + y * 0.32 - 0.5 * Math.sin(a * 11), y - 5, -y) * 0.7; })), straw, { fine: 0.45 });
        var shirt = any([lathe([[0, y0], [W * 1.02, y0], [W * 1.12, y0 + 4], [W * 0.98, y0 + 13], [W * 0.68, yS], [0, yS + 1]], false)]);
        var sh = function (x, y, z) { return shirt(x, y, z * W / D) * 0.85; };
        F.on('body').add('shirt', U(sh), C[0]);
        // Arms up and out, so they print without help
        var ang = p.arms * TAU / 360, al = 19 * p.armLen / 100, s0 = [W * 0.6, yS - 6, 0], e0 = [s0[0] + al * Math.cos(ang), s0[1] + al * Math.sin(ang), 0];
        F.add('sleeves', U(both2(cap(s0, e0, 4.4, 5))), C[0]);
        var dir = [Math.cos(ang), Math.sin(ang)], lean = Math.max(p.arms, 50);
        F.on('hands').add('hands', U(both2(model('straw-tuft', [e0[0] + dir[0] * 1.6, e0[1] + dir[1] * 1.6, 0], 0.95, lean - 90))), straw, { fine: 0.4, reach: 0.8, drop: 6 });
        F.on('body');
        var cuff = cap(s0, e0, 5.1, 5.7);
        F.add('cuffs', U(both2(function (x, y, z) { var v = (x - e0[0]) * dir[0] + (y - e0[1]) * dir[1]; return Math.max(cuff(x, y, z), Math.abs(v + 0.4) - 1.6); })), C[3]);
        if (p.outfit === 1) { // dungarees
          var bibShape = box2(W * 0.62, 6.5, 1.5);
          F.add('bib', U(function (x, y, z) { var d = sh(x, y, z); return d > 4 ? 4 : Math.max(d - 1, -d - 1.5, Math.min(z < 0 ? 9 : bibShape(x, y - y0 - 6.5), y - y0 - 4.6)); }), C[1], { fine: 0.45 });
          F.add('straps', U(function (x, y, z) { var d = sh(x, y, z); return d > 4 ? 4 : Math.max(d - 1, -d - 1.5, Math.abs(Math.abs(x) - W * 0.44) - 1.5, y0 + 11 - y); }), C[1], { fine: 0.45 });
          F.add('buttons', U(both2(function (x, y, z) { var d = sh(x, y, z); return z < 0 || d > 4 ? 4 : Math.max(d - 2.3, -d - 1, Math.hypot(x - W * 0.44, y - y0 - 11) - 1.7); })), '#ffd23f', { fine: 0.32 });
        }
        if (p.outfit === 2) F.add('vest', U(function (x, y, z) { var d = sh(x, y, z); return d > 4 ? d - 1 : Math.max(d - 1.1, -d - 1.5, z > 0 ? 3.6 + (y - y0) * 0.16 - Math.abs(x) : -5, y0 + 3.4 - y); }), C[1], { reach: 0.8, drop: 6 });
        if (p.outfit === 3) { F.add('skirt', U(function (x, y, z) { var a = Math.atan2(x, z), r = Math.hypot(x, z * W / D), v = y - y0; return Math.max(r - lerp(W * 1.5, W * 0.96, clamp((v + 6) / 13, 0, 1)) - 0.6 * Math.cos(a * 14), v - 7, -v - 5, -v * 0 + (r < W * 0.5 ? -9 : -9)) * 0.8; }), C[1], { reach: 0.9, drop: 20 }); F.add('sash', U(function (x, y, z) { var d = sh(x, y, z); return d > 4 ? 4 : Math.max(d - 1.2, -d - 1.5, Math.abs(y - y0 - 7.6) - 1.4); }), C[3], { fine: 0.42 }); F.add('heart', U(function (x, y, z) { var d = sh(x, y, z); return z < 0 || d > 4 ? 4 : Math.max(d - 1, -d - 1.2, heart2(3)(x, y - y0 - 14)); }), C[3], { fine: 0.32 }); }
        if (p.outfit < 2) { var sq = box2(2.7, 2.7, 0.4); F.add('patches', U(any([[-W * 0.5, y0 + 13, 12], [W * 0.55, y0 + 2.5, -10]].map(function (q) { var g = put(slab(sq, 20), [q[0], q[1], 0], q[2]); return function (x, y, z) { var d = sh(x, y, z); return z < 0 || d > 4 ? 4 : Math.max(d - 1.6, -d - 1.4, g(x, y, 0)); }; }))), C[3], { fine: 0.35 }); }
        // Head: a stitched sack, or a pumpkin
        var hc = [0, hy, 0], pump = ell(hc, [hr * 1.06, hr * 0.92, hr]), head = p.face === 3 ? model('pumpkin-round', [0, hy - hr * 0.95, 0], [hr * 1.06 / 33, hr * 1.9 / 50, hr / 33]) : ell(hc, [hr * 1.02, hr, hr * 0.95]);
        F.on('neck').add('ruffle', U(function (x, y, z) { var a = Math.atan2(x, z), r = Math.hypot(x, z); return Math.max(r - W * 0.98 - 0.9 * Math.sin(a * 13), Math.abs(y - yS - 0.6 + (r - 6) * 0.2) - 1.8) * 0.7; }), straw, { fine: 0.45 });
        F.on('head').add('head', U(head), skin);
        var ey = hy + up + hr * 0.12, dk = '#33241a';
        if (p.face === 1) F.add('eyes', any([-1, 1].map(function (s) { return F.lay(any([cap([-2, -2, 0], [2, 2, 0], 0.75), cap([-2, 2, 0], [2, -2, 0], 0.75)]), s * hr * 0.4, ey); })), dk, { fine: 0.3 });
        else if (p.face === 3) { var tri = slab(poly2([[-3, -2], [3, -2], [0, 3.2]]), 1.4, 0.4); F.add('eyes', any([F.lay(tri, hr * 0.4, ey, -8), F.lay(tri, -hr * 0.4, ey, 8), F.lay(tri, 0, ey - hr * 0.36, 0, 0.5)]), dk, { fine: 0.3 }); }
        else F.eyes(p.eyes, hr * 0.38, ey, hr * 0.17, { color: dk });
        if (p.face !== 3) { F.add('nose', F.lay(slab(poly2([[-2, -1.4], [2, -1.4], [0, 2.2]]), 1.6, 0.6), 0, ey - hr * 0.26), '#f28c28', { fine: 0.3 }); F.add('blush', any([-1, 1].map(function (s) { return F.lay(ell([0, 0, 0], [2.3, 1.7, 0.7]), s * hr * 0.6, ey - hr * 0.3); })), '#f08a78', { fine: 0.32 }); }
        F.smile(0, ey - hr * 0.42, hr * 0.44, hr * 0.17, 0.75, dk);
        var st = [], i; for (i = -2; i <= 2; i++) { var sx = i * hr * 0.18, sy = ey - hr * 0.42 - hr * 0.17 * (1 - Math.pow(i * 0.18 / 0.44, 2)); st.push(F.lay(cap([0, -1.5, 0], [0, 1.5, 0], 0.55), sx, sy)); }
        F.add('stitches', any(st), dk, { fine: 0.28 });
        // Straw hair poking out below the hat
        var ty = hy + hr * 0.62; F.add('hair', U(function (x, y, z) { var a = Math.atan2(x, z), r = Math.hypot(x, z); return Math.max(r - hr * 0.95 - 0.7 * Math.sin(a * 17), Math.abs(y - ty + 1.8) - 2.6 - 1.4 * Math.sin(a * 11 + 1) - (z < 0 ? 2 : 0)) * 0.6; }), straw, { fine: 0.45 });
        var kind = ['straw', 'witch', 'top', 0, 'cowboy', 'pilgrim', 'boater', 'flowers'][p.hat];
        if (kind) { var hc2 = [C[2]]; hc2.brim = 0.7 * p.brim / 100; hatOn(F.on('hat'), kind, function (f) { return put(f, [0, ty + up + hr * 0.03, -0.4], 0, hr / 12.4); }, p.hat === 7 ? [] : Object.assign([C[2], C[3]], { brim: hc2.brim, under: -6.4 })); }
        if (kind && p.hat < 7 && p.flower) { var lie = function (f) { return put(f, [hr * 0.5, ty + up + 3.4, hr * 0.7], 0, 0.42 * hr / 13, -6, 32); }; F.add('flower', lie(blend('sunflower')), '#ffd23f', { fine: 0.38, reach: 0.7, drop: 5 }); F.add('flowerHeart', lie(ell([0, 0, 2.6], [4.8, 4.8, 2.6])), '#6b4226', { fine: 0.32 }); }
        if (p.face === 3 && !kind) F.on('hat').add('hat', model('stem-curly', [0, hy + up + hr * 0.92, 0], hr / 26), '#5f8a3c', { reach: 0.8, drop: 5 });
        // A crow friend
        if (p.crow) { var q = [p.crow === 1 ? 17 : 0, 0, 0], cx = p.crow === 1 ? e0[0] - 4.6 : 0, cyy = p.crow === 1 ? e0[1] + up + 6 : hy + up + hr * 0.62 + (p.hat === 3 ? 4 : hr * (p.hat === 1 ? 0.9 : 1.05)) + 3; if (p.crow === 1) { cx = 19; cyy = p.base === 0 ? 5 : 15; } q = [cx, cyy, p.crow === 1 ? 6 : 0];
(p.pal === 1 ? robinAt : crowAt)(F, [q[0], q[1] - 5 + (p.crow === 1 ? 0.2 : -0.6), q[2]], 1, p.crow === 1 ? 14 : 0); }
        if (p.side && p.base < 2) { var sx = p.base ? -19 : -20, sy = p.base ? 9.6 : 0; if (p.side === 1) { pumpkinAt(F, 'pumpkin', [sx, sy, 7], 7.4, '#f28c28'); faceOn(F, 1, sx, sy + 4.6, 7.4); } if (p.side === 2) cornAt(F, [sx, sy + 14, 7], 0.6, 90); }
        F.on('body'); stickOn(F, p, any([F.R.bones.body.at, F.R.bones.head.at]));
        return F.done();
      }
      function slabBox(c, r, e) { return function (x, y, z) { var a = Math.abs(x - c[0]) - r[0] + e, b = Math.abs(y - c[1]) - r[1] + e, d = Math.abs(z - c[2]) - r[2] + e; return Math.min(Math.max(a, b, d), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(d, 0)) - e; }; }
      //#page
      holidayPage({
        code: 'MM-022', category: 'FALL // FIGURES', title: 'Scarecrow Stacker', fileName: 'Scarecrow_Stacker', minFrame: 110,
        partNames: { hay: 'Hay bale', twine: 'Twine', ground: 'Ground', sprouts: 'Sprouts', pants: 'Trousers', cuffStraw: 'Straw feet', shirt: 'Shirt', sleeves: 'Sleeves', hands: 'Straw hands', cuffs: 'Cuffs', bib: 'Bib', straps: 'Straps', buttons: 'Buttons', vest: 'Vest', patches: 'Patches', ruffle: 'Straw collar', head: 'Head', eyes: 'Eyes', shine: 'Eye sparkle', nose: 'Nose', blush: 'Cheeks', mouth: 'Smile', stitches: 'Stitches', hair: 'Straw hair', hat: 'Hat', hatBrim: 'Floppy hat brim', hatBand: 'Hat band', hatPom: 'Hat trim', hatBuckle: 'Hat buckle', flower: 'Flower', flowerHeart: 'Flower middle', skirt: 'Skirt', sash: 'Sash', heart: 'Heart', patch: 'Pumpkin base', pumpkin: 'Pumpkin', stems: 'Stem', corn: 'Corn', husk: 'Corn husk', robin: 'Robin', robinBelly: 'Robin belly', robinEyes: 'Robin eyes', robinBeak: 'Robin beak', crowPupils: 'Crow pupils', crow: 'Crow', crowBeak: 'Crow beak', crowEyes: 'Crow eyes' },
        styles: { view: [16, 10], hint: 'Dress the scarecrow and pick its friends', cats: [{ key: 'scheme', label: 'Colors' }, { key: 'outfit', label: 'Outfits' }, { key: 'hat', label: 'Hats', view: [12, 10] }, { key: 'face', label: 'Heads', view: [10, 8] }, { key: 'crow', label: 'Bird friend' }, { key: 'pal', label: 'Which bird', show: function (p) { return p.crow; } }, { key: 'side', label: 'Harvest', show: function (p) { return p.base < 2; } }, { key: 'base', label: 'Stands on' }] },
        paints: [['Shirt', 'cShirt'], ['Trousers', 'cPants'], ['Hat', 'cHat'], ['Head', 'cHead']],
        stickers: { on: /./, sizes: [4, 16, 7], shapes: [['heart', 'Heart'], ['star', 'Star'], ['flower', 'Flower'], ['dot', 'Dot']] },
        tap: function () { Stage.knock([392, 494, 440, 587]); Stage.burst(['leaf', 'star'], undefined, 9); return false; },
        parameters: [
          opt('Style', 'scheme', 'Colors', ['Farmyard', 'Autumn green', 'Halloween', 'Pastel', 'Blue jeans'], 0), opt('Style', 'outfit', 'Outfit', ['Shirt with patches', 'Dungarees', 'Vest', 'Dress'], 1), opt('Style', 'hat', 'Hat', ['Straw hat', 'Floppy hat', 'Top hat', 'None', 'Cowboy hat', 'Pilgrim hat', 'Boater', 'Flower crown'], 0), opt('Style', 'flower', 'Hat flower', ['Off', 'On'], 1, function (p) { return p.hat !== 3 && p.hat < 7; }), opt('Style', 'pal', 'Which bird', ['Crow', 'Robin'], 0, function (p) { return p.crow; }), opt('Style', 'side', 'Harvest', ['None', 'Little pumpkin', 'Corn'], 1, function (p) { return p.base < 2; }), opt('Style', 'crow', 'Bird friend', ['None', 'Beside the feet', 'On the head'], 1), sizeParam(),
          opt('Face', 'face', 'Head', ['Friendly sack', 'Cross-stitch eyes', 'Plain sack', 'Pumpkin head'], 0), opt('Face', 'eyes', 'Eyes', EYE_STYLES, 0, function (p) { return p.face === 0 || p.face === 2; }), num('Face', 'head', 'Head size', 80, 130, 105),
          num('Body', 'chub', 'Body width', 85, 125, 100), num('Body', 'legs', 'Leg length', 4, 22, 10, ' mm'), num('Body', 'arms', 'Arm angle (raised)', 45, 75, 48, '°'), num('Body', 'armLen', 'Arm length', 70, 130, 100), num('Body', 'brim', 'Hat brim', 80, 120, 100, '%', 5, function (p) { return p.hat === 1; }),
          opt('Base', 'base', 'Stands on', ['Nothing', 'Hay bale', 'Ground with sprouts', 'Big pumpkin'], 1)
        ],
        presets: [['Farm friend', {}], ['Patchwork', { outfit: 0, scheme: 4, face: 1, crow: 2, hat: 1 }], ['Pumpkin head', { face: 3, scheme: 2, outfit: 2, hat: 1, flower: 0, base: 2 }], ['Top hat gent', { hat: 2, outfit: 2, scheme: 1, flower: 0 }], ['Pastel cutie', { scheme: 3, head: 125, legs: 5, eyes: 3 }], ['Tall and skinny', { legs: 22, chub: 85, armLen: 125, face: 1, outfit: 0 }], ['Garden girl', { outfit: 3, hat: 7, scheme: 3, eyes: 3, pal: 1, side: 2 }], ['Rodeo hand', { hat: 4, outfit: 2, scheme: 4, base: 3, flower: 0 }], ['Harvest pilgrim', { hat: 5, scheme: 1, outfit: 0, side: 1, eyes: 2 }], ['Bare head with crow', { hat: 3, crow: 2, scheme: 1, outfit: 1 }]]
      }, buildScarecrow);
