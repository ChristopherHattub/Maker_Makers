      var CROW = [['#c0392b', '#3f6fa8', '#c98a45', '#ffd23f'], ['#3f9b4e', '#6b4226', '#8a5a2e', '#f28c28'], ['#7c5fe0', '#33343f', '#33264f', '#ffd23f'], ['#ff8fc0', '#7cc7f5', '#f6d9b8', '#8fe0c0'], ['#2f5bd8', '#c98a45', '#6b4226', '#d7263d']];
      function buildScarecrow(p, draft) {
        var C = CROW[p.scheme], F = new Fig(p, draft, [-48, 48, 0, 118, -26, 30], 0.55), k = p.chub / 100, W = 12.5 * k, D = 9.5 * k, hr = 13 * p.head / 100, L = p.legs, y0 = 5 + L, yS = y0 + 21, hy = yS + hr * 0.86, straw = '#f0c95a', skin = p.face === 3 ? '#f28c28' : '#f3d9a4';
        // Hay bale to stand on, or a mound
        if (p.base === 1) { var bale = slabBox([0, 4, 0], [25, 6, 14], 2.5); F.on('base').add('hay', function (x, y, z) { var b = bale(x, y, z); return b > 3 ? b : b - 0.55 * Math.sin(z * 1.3 + Math.sin(x * 0.35) * 2) * Math.sin(y * 2 + x * 0.12); }, straw), F.add('twine', function (x, y, z) { return Math.max(bale(x, y, z) - 0.9, Math.abs(Math.abs(x) - 14) - 1.2); }, '#c0392b'); }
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
        var dir = [Math.cos(ang), Math.sin(ang)], hand = [];
        for (var i = 0; i < 7; i++) { var a = ang + (i - 3) * 0.19, z = [0, 1.7, -1.7][i % 3]; hand.push(cap([e0[0], e0[1], z * 0.6], [e0[0] + Math.cos(Math.max(a, 0.72)) * (8.8 - Math.abs(i - 3) * 0.6), e0[1] + Math.sin(Math.max(a, 0.72)) * (8.8 - Math.abs(i - 3) * 0.6), z * 1.8], 2, 1)); }
        F.on('hands').add('hands', U(both2(any(hand))), straw, { fine: 0.4 });
        F.on('body');
        var cuff = cap(s0, e0, 5.1, 5.7);
        F.add('cuffs', U(both2(function (x, y, z) { var v = (x - e0[0]) * dir[0] + (y - e0[1]) * dir[1]; return Math.max(cuff(x, y, z), Math.abs(v + 0.4) - 1.6); })), C[3]);
        if (p.outfit === 1) { // dungarees
          var bibShape = box2(W * 0.62, 6.5, 1.5);
          F.add('bib', U(function (x, y, z) { var d = sh(x, y, z); return z < 0 || d > 4 ? 4 : Math.max(d - 1, -d - 1.5, bibShape(x, y - y0 - 6.5)); }), C[1], { fine: 0.45 });
          F.add('straps', U(function (x, y, z) { var d = sh(x, y, z); return d > 4 ? 4 : Math.max(d - 1, -d - 1.5, Math.abs(Math.abs(x) - W * 0.44) - 1.5, y0 + 11 - y); }), C[1], { fine: 0.45 });
          F.add('buttons', U(both2(function (x, y, z) { var d = sh(x, y, z); return z < 0 || d > 4 ? 4 : Math.max(d - 1.9, -d - 1, Math.hypot(x - W * 0.44, y - y0 - 11) - 1.7); })), '#ffd23f', { fine: 0.32 });
        }
        if (p.outfit === 2) F.add('vest', U(function (x, y, z) { var d = sh(x, y, z); return d > 4 ? d - 1 : Math.max(d - 1.1, -d - 1.5, z > 0 ? 3.6 + (y - y0) * 0.16 - Math.abs(x) : -5, y0 + 1 - y); }), C[1]);
        if (p.outfit < 2) { var sq = box2(2.7, 2.7, 0.4); F.add('patches', U(any([[-W * 0.5, y0 + 13, 12], [W * 0.55, y0 + 2.5, -10]].map(function (q) { var g = put(slab(sq, 20), [q[0], q[1], 0], q[2]); return function (x, y, z) { var d = sh(x, y, z); return z < 0 || d > 4 ? 4 : Math.max(d - 1, -d - 1.4, g(x, y, 0)); }; }))), C[3], { fine: 0.35 }); }
        // Head: a stitched sack, or a pumpkin
        var hc = [0, hy, 0], pump = ell(hc, [hr * 1.06, hr * 0.92, hr]), head = p.face === 3 ? function (x, y, z) { var a = Math.atan2(x, z), d = pump(x, y, z); return d > 4 ? d : d + 1.1 * Math.pow(Math.abs(Math.cos(a * 5)), 6) - 0.3; } : ell(hc, [hr * 1.02, hr, hr * 0.95]);
        F.on('neck').add('ruffle', U(function (x, y, z) { var a = Math.atan2(x, z), r = Math.hypot(x, z); return Math.max(r - W * 0.98 - 0.9 * Math.sin(a * 13), Math.abs(y - yS - 0.6 + (r - 6) * 0.2) - 1.8) * 0.7; }), straw, { fine: 0.45 });
        F.on('head').add('head', U(head), skin);
        var ey = hy + up + hr * 0.12, dk = '#33241a';
        if (p.face === 1) F.add('eyes', any([-1, 1].map(function (s) { return F.lay(any([cap([-2, -2, 0], [2, 2, 0], 0.75), cap([-2, 2, 0], [2, -2, 0], 0.75)]), s * hr * 0.4, ey); })), dk, { fine: 0.3 });
        else if (p.face === 3) { var tri = slab(poly2([[-3, -2], [3, -2], [0, 3.2]]), 1.4, 0.4); F.add('eyes', any([F.lay(tri, hr * 0.4, ey, -8), F.lay(tri, -hr * 0.4, ey, 8), F.lay(tri, 0, ey - hr * 0.36, 0, 0.5)]), dk, { fine: 0.3 }); }
        else F.eyes(p.eyes, hr * 0.38, ey, hr * 0.17, { color: dk });
        if (p.face !== 3) { F.add('nose', F.lay(slab(poly2([[-2, -1.4], [2, -1.4], [0, 2.2]]), 1.6, 0.6), 0, ey - hr * 0.26), '#f28c28', { fine: 0.3 }); F.add('blush', any([-1, 1].map(function (s) { return F.lay(ell([0, 0, 0], [2.3, 1.7, 0.7]), s * hr * 0.6, ey - hr * 0.3); })), '#f08a78', { fine: 0.32 }); }
        F.smile(0, ey - hr * 0.42, hr * 0.44, hr * 0.17, 0.75, dk);
        var st = []; for (i = -2; i <= 2; i++) { var sx = i * hr * 0.18, sy = ey - hr * 0.42 - hr * 0.17 * (1 - Math.pow(i * 0.18 / 0.44, 2)); st.push(F.lay(cap([0, -1.5, 0], [0, 1.5, 0], 0.55), sx, sy)); }
        F.add('stitches', any(st), dk, { fine: 0.28 });
        // Straw hair poking out below the hat
        var ty = hy + hr * 0.62; F.add('hair', U(function (x, y, z) { var a = Math.atan2(x, z), r = Math.hypot(x, z); return Math.max(r - hr * 0.95 - 0.7 * Math.sin(a * 17), Math.abs(y - ty + 1.8) - 2.6 - 1.4 * Math.sin(a * 11 + 1) - (z < 0 ? 2 : 0)) * 0.6; }), straw, { fine: 0.45 });
        function hat(f) { return U(function (x, y, z) { return f(x, y - ty, z); }); }
        var hb = hr * 1.42 * p.brim / 100;
        if (p.hat === 0) { F.on('hat').add('hat', hat(lathe([[0, -4], [hr * 0.9, -2.6], [hb, 1.6], [hb, 3], [hr * 0.82, 2], [hr * 0.66, hr * 0.85], [0, hr * 0.98]])), C[2], { reach: 1.5 }); }
        if (p.hat === 1) F.on('hat').add('hat', hat(any([lathe([[0, -4], [hr * 0.9, -2.6], [hb * 0.94, 1], [hb * 0.94, 2.3], [hr * 0.8, 2]]), path([[0, 0, 0, hr * 0.8], [0, hr * 0.7, 0, hr * 0.52], [hr * 0.16, hr * 1.25, 0, hr * 0.26], [hr * 0.6, hr * 1.7, 0, hr * 0.12]])], 1.5)), C[2], { reach: 1.5 });
        if (p.hat === 2) F.on('hat').add('hat', hat(lathe([[0, -4], [hr * 0.9, -2.4], [hb * 0.86, 0.6], [hb * 0.86, 2], [hr * 0.74, 2], [hr * 0.8, hr * 1.1], [0, hr * 1.12]])), C[2], { reach: 1.5 });
        if (p.hat < 3) { F.add('hatBand', hat(lathe([[0, 1.6], [hr * 0.88, 1.6], [hr * 0.84, 4.8], [0, 4.8]])), C[3]); if (p.flower) F.add('flower', hat(put(any([slab(flower2(6, 4, 1.5), 1.3), ball([0, 0, 1], 1.6)]), [hr * 0.36, 3.6, hr * 0.82], 0, 1, 0, 22)), '#fffaf0', { fine: 0.35 }); }
        // A crow friend
        if (p.crow) { var q = [p.crow === 1 ? 17 : 0, 0, 0], cx = p.crow === 1 ? e0[0] - 4.6 : 0, cyy = p.crow === 1 ? e0[1] + up + 6 : hy + up + hr * 0.62 + (p.hat === 3 ? 4 : hr * (p.hat === 1 ? 0.9 : 1.05)) + 3; if (p.crow === 1) { cx = 19; cyy = p.base === 0 ? 5 : 15; } q = [cx, cyy, p.crow === 1 ? 6 : 0];
          F.on('crow').add('crow', any([ell(q, [4.6, 5, 5.2]), ball([q[0], q[1] + 5.4, q[2] + 2], 3.7), cap([q[0], q[1] + 0.6, q[2] - 3], [q[0], q[1] + 2.8, q[2] - 9.4], 2.4, 1.2)], 1.4), '#2b2e3a', { fine: 0.4 }); F.add('crowBeak', cap([q[0], q[1] + 5.2, q[2] + 5], [q[0], q[1] + 4.6, q[2] + 8.4], 1.5, 0.5), '#ffb52e', { fine: 0.3 }); F.add('crowEyes', any([-1, 1].map(function (s) { return ball([q[0] + s * 2, q[1] + 6.4, q[2] + 4.6], 0.95); })), '#ffffff', { fine: 0.25 }); }
        return F.done();
      }
      function slabBox(c, r, e) { return function (x, y, z) { var a = Math.abs(x - c[0]) - r[0] + e, b = Math.abs(y - c[1]) - r[1] + e, d = Math.abs(z - c[2]) - r[2] + e; return Math.min(Math.max(a, b, d), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(d, 0)) - e; }; }
      //#page
      holidayPage({
        code: 'MM-022', category: 'FALL // FIGURES', title: 'Scarecrow Stacker', fileName: 'Scarecrow_Stacker', minFrame: 110,
        partNames: { hay: 'Hay bale', twine: 'Twine', ground: 'Ground', sprouts: 'Sprouts', pants: 'Trousers', cuffStraw: 'Straw feet', shirt: 'Shirt', sleeves: 'Sleeves', hands: 'Straw hands', cuffs: 'Cuffs', bib: 'Bib', straps: 'Straps', buttons: 'Buttons', vest: 'Vest', patches: 'Patches', ruffle: 'Straw collar', head: 'Head', eyes: 'Eyes', shine: 'Eye sparkle', nose: 'Nose', blush: 'Cheeks', mouth: 'Smile', stitches: 'Stitches', hair: 'Straw hair', hat: 'Hat', hatBand: 'Hat band', flower: 'Flower', crow: 'Crow', crowBeak: 'Crow beak', crowEyes: 'Crow eyes' },
        styles: { cats: [{ key: 'scheme', label: 'Colors' }, { key: 'outfit', label: 'Outfits' }, { key: 'hat', label: 'Hats', view: [12, 10] }, { key: 'face', label: 'Heads', view: [10, 8] }, { key: 'crow', label: 'Crow' }, { key: 'base', label: 'Stands on' }] },
        parameters: [
          opt('Style', 'scheme', 'Colors', ['Farmyard', 'Autumn green', 'Halloween', 'Pastel', 'Blue jeans'], 0), opt('Style', 'outfit', 'Outfit', ['Shirt with patches', 'Dungarees', 'Vest'], 1), opt('Style', 'hat', 'Hat', ['Straw hat', 'Floppy hat', 'Top hat', 'None'], 0), opt('Style', 'flower', 'Hat flower', ['Off', 'On'], 1, function (p) { return p.hat < 3; }), opt('Style', 'crow', 'Crow friend', ['None', 'Beside the feet', 'On the head'], 1), sizeParam(),
          opt('Face', 'face', 'Head', ['Friendly sack', 'Cross-stitch eyes', 'Plain sack', 'Pumpkin head'], 0), opt('Face', 'eyes', 'Eyes', EYE_STYLES, 0, function (p) { return p.face === 0 || p.face === 2; }), num('Face', 'head', 'Head size', 80, 130, 105),
          num('Body', 'chub', 'Body width', 85, 125, 100), num('Body', 'legs', 'Leg length', 4, 22, 10, ' mm'), num('Body', 'arms', 'Arm angle (raised)', 45, 75, 48, '°'), num('Body', 'armLen', 'Arm length', 70, 130, 100), num('Body', 'brim', 'Hat brim', 80, 120, 100, '%', 5, function (p) { return p.hat < 3; }),
          opt('Base', 'base', 'Stands on', ['Nothing', 'Hay bale', 'Ground with sprouts'], 1)
        ],
        presets: [['Farm friend', {}], ['Patchwork', { outfit: 0, scheme: 4, face: 1, crow: 2, hat: 1 }], ['Pumpkin head', { face: 3, scheme: 2, outfit: 2, hat: 1, flower: 0, base: 2 }], ['Top hat gent', { hat: 2, outfit: 2, scheme: 1, flower: 0 }], ['Pastel cutie', { scheme: 3, head: 125, legs: 5, eyes: 3 }], ['Tall and skinny', { legs: 22, chub: 85, armLen: 125, face: 1, outfit: 0 }], ['Bare head with crow', { hat: 3, crow: 2, scheme: 1, outfit: 1 }]]
      }, buildScarecrow);
