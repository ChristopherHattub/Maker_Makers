      var SHELLS = [['#fdf1d6', '#ffd23f', '#ff8fc0'], ['#8fd8f5', '#ffe27a', '#ffffff'], ['#ffc1dc', '#fff0a8', '#b79cf0'], ['#c9e8c0', '#ffd23f', '#6b9b5a'], ['#e9ddc8', '#8a5a3a', '#7a5a3a'], ['#c9b3f5', '#ffd23f', '#ff8fc0'], ['#ffd9b8', '#fff0a8', '#ff7a6b']];
      var PAINTS = { cShell: /^(shell|shellHat)$/, cPattern: /^pattern$/, cBaby: /^(baby|wings|ears|tuft)$/ };
      //#sculpts chick-head beak bill wing bunny-ear nest bow blossom tulip daisy hat-top unicorn-horn
      function buildHatch(p, draft) {
        var C = SHELLS[p.scheme], F = new Fig(p, draft, [-46, 46, 0, 108, -34, 38], 0.55), W = 25, H = 60, cut = 4, crack = 15 + p.crack * 0.2, animal = p.animal;
        var prof = [], i; for (i = 0; i <= 24; i++) { var t = i / 24 * Math.PI; prof.push([W * Math.sin(t) * (1 + 0.17 * Math.cos(t)), (1 - Math.cos(t)) / 2 * H - cut]); } prof[0][0] = 0; prof[24][0] = 0;
        var egg = lathe(prof), J = [0, 0.7, -0.4, 0.9, 0.1, 0.8, -0.2, 0.6, -0.6, 1, 0, 0.75, -0.3, 0.55];
        function jag(x, z) { var a = (Math.atan2(x, z) / TAU + 1.5) * J.length % J.length, k = Math.floor(a), f = a - k; return lerp(J[k], J[(k + 1) % J.length], f) * p.jag / 100 * 5.4; }
        var lower = function (x, y, z) { var d = egg(x, y, z); return Math.max(d, y - crack - jag(x, z), y > 8 ? -(d + 2.4) : -9) * 0.85; };
        F.on('shell').add('shell', lower, C[0]);
        // Spots, stripes or hearts on the shell
        if (p.pattern) {
          var hrt = baked(heart2(3.4), -6, -6, 6, 6, 0.2), star = baked(star2(5, 4, 1.8), -6, -6, 6, 6, 0.2);
          F.add('pattern', function (x, y, z) {
            var d = egg(x, y, z); if (Math.abs(d) > 3) return 3; var r = Math.max(Math.hypot(x, z), 1), u = Math.atan2(x, z) / TAU, g;
            if (p.pattern === 4) g = Math.abs(y - 11 + 1.6 * Math.abs(((u * 14 + 99) % 1) * 2 - 1)) - 1.3;
            else { var row = y > 12 ? 1 : 0, n = 8, v = u * n + row * 0.5; v = (v - Math.round(v)) / n * TAU * r; var w = y - (row ? 17.5 : 7); g = p.pattern === 1 ? Math.hypot(v, w) - 2.5 : (p.pattern === 2 ? hrt : star)(v, w); }
            return Math.max(g, d - 0.7, -d - 1, y - crack - jag(x, z) + 1.2) * 0.85;
          }, C[2], { fine: 0.4 });
        }
        // The hatchling fills the shell, so it needs no supports
        var k = p.baby / 100, by = crack - 1, r = 17.4 * k, hy = by + 13 * k + p.rise * 0.12, dark = '#2a2530', bodyC = animal === 0 ? C[1] : ['', '#8fd07a', '#8fbf5a', '#fff6e0', '#ffffff', '#fff4fb', '#6d7ba8', '#c9a27a'][animal];
        var chick = animal === 0 ? null : any([ell([0, hy, 0], [r, r * 0.95, r * 0.93]), both2(ell([r * 0.4, hy - r * 0.28, r * 0.32], [r * 0.56, r * 0.46, r * 0.56]))], 4);
        F.on('baby').add('baby', any([lathe([[0, 5], [15, 7], [20.6, crack * 0.72], [19, by + 2], [12, by + 8], [0, by + 12]], true), animal === 0 ? put(blend('chick-head'), [0, hy, 0], 0, r / 17.4) : chick], 3), bodyC, { reach: 0.8 });
        var ey = hy + r * 0.14;
        F.eyes(p.eyes, r * 0.42, ey, r * 0.17, { color: dark });
        F.add('blush', any([-1, 1].map(function (s) { return F.lay(ell([0, 0, 0], [r * 0.14, r * 0.095, 0.8]), s * r * 0.64, ey - r * 0.28); })), '#ff9f8a', { fine: 0.32 });
        if (animal === 0 || animal === 3 || animal === 6) { var b = F.front(0, ey - r * 0.24); F.add('beak', put(blend(animal === 3 ? 'bill' : 'beak'), [b[0], b[1], b[2] - 0.7], 0, r / 17.4 * (animal === 3 ? 0.86 : 0.95), -6), '#ff9a2e', { fine: 0.34, reach: 0.7, drop: 4 }); }
        else if (animal === 4 || animal === 7) { F.add('nose', F.lay(ell([0, 0, 0], [r * 0.12, r * 0.085, 1.2]), 0, ey - r * 0.22), animal === 7 ? '#4a3428' : '#ff7fa6', { fine: 0.3 }); F.stroke('mouth', [[-r * 0.17, ey - r * 0.37], [-r * 0.09, ey - r * 0.43], [0, ey - r * 0.35], [r * 0.09, ey - r * 0.43], [r * 0.17, ey - r * 0.37]], 0.55, dark); }
        else { F.smile(0, ey - r * 0.26, r * 0.24, r * 0.12, 0.6, dark); F.add('nostrils', any([-1, 1].map(function (s) { return F.lay(ball([0, 0, 0], 0.65), s * 1.7, ey - r * 0.12); })), dark, { fine: 0.28 }); }
        if (animal === 4) { F.on('tuft').add('ears', both2(model('bunny-ear', [r * 0.42, hy + r * 0.7, -1], [0.86, 0.62, 1], -12)), bodyC, { reach: 0.8 }); F.add('earIn', both2(put(ell([0, 11, 1], [2.8, 8, 1.6]), [r * 0.42, hy + r * 0.74, -1], -12)), '#ffb3cc', { fine: 0.4 }); }
        if (animal === 5) { F.on('tuft').add('horn', put(blend('unicorn-horn'), [0, hy + r * 0.8, r * 0.3], 0, 0.7, -14), '#ffd23f', { fine: 0.42 }); F.add('ears', both2(put(ell([0, 4, 0], [2.9, 6, 2.6]), [r * 0.56, hy + r * 0.7, 0], -18)), bodyC); F.add('mane', any([[0, 0.98, 0.42], [-0.2, 1.04, 0.1], [0.05, 1.03, -0.3], [0, 0.8, -0.68], [0, 0.45, -0.88]].map(function (q) { return ball([q[0] * r, hy + q[1] * r * 0.92, q[2] * r], r * 0.25); }), 1), '#ff8fc0', { fine: 0.45 }); }
        if (animal === 6) { F.on('baby').add('facePatch', F.lay(any([ell([-r * 0.3, 0, 0], [r * 0.4, r * 0.46, 1]), ell([r * 0.3, 0, 0], [r * 0.4, r * 0.46, 1])]), 0, ey - r * 0.06), '#ffffff', { fine: 0.42 }); }
        if (animal === 7) { F.on('tuft').add('ears', both2(ball([r * 0.66, hy + r * 0.7, 0], r * 0.3)), bodyC); F.add('earIn', both2(ell([r * 0.66, hy + r * 0.7, r * 0.2], [r * 0.18, r * 0.18, r * 0.17])), '#fdeedd', { fine: 0.4 }); }
        if (animal === 1) { F.on('tuft').add('spikes', any([0, 1, 2, 3].map(function (i) { var a = 0.32 - i * 0.44; return cap([0, hy + Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.86], [0, hy + Math.cos(a) * r * 1.3, Math.sin(a) * r * 1.16], 3.4, 1); })), '#ffb352', { fine: 0.45 }); F.add('horns', both2(cap([r * 0.44, hy + r * 0.76, 0], [r * 0.62, hy + r * 1.22, 0], 2.4, 1.1)), '#fdf1d6', { fine: 0.4 }); }
        if (animal === 2) F.on('tuft').add('spots', function (x, y, z) { var d = F.R.bones.baby.at(x, y, z); if (Math.abs(d) > 3 || y < hy + 1) return 3; var a = BIG; [[0, 1, 0.1], [0.75, 0.62, -0.2], [-0.7, 0.68, -0.25], [0, 0.6, -0.8], [0.45, 0.85, -0.5]].forEach(function (q) { var l = Math.hypot(q[0], q[1], q[2]); a = Math.min(a, Math.hypot(x - q[0] / l * r, y - hy - q[1] / l * r * 0.95, z - q[2] / l * r * 0.93) - 3.4); }); return Math.max(a, d - 0.7, -d - 1); }, '#5f9b45', { fine: 0.4 });
        if (p.wings && crack < 30) F.on('wings').add('wings', both2(put(blend('wing'), [14.6 * k, by + 4.4, 4], 0, 0.86)), bodyC);
        // A piece of shell as a hat, or something nicer
        var ty = hy + r * 0.52;
        if (p.hat === 1) { var hatF = (function () { var e = ell([0, 0, 0], [r * 1.04, r * 1, r * 0.97]), c = Math.cos(0.2), s = Math.sin(0.2); return function (x, y, z) { var a = c * x + s * (y - ty), b = c * (y - ty) - s * x; return Math.max(e(a, b, z), 2.4 - b + 0.55 * jag(a, z)) * 0.85; }; })(); F.on('hat').add('shellHat', hatF, C[0]); }
        if (p.hat === 2) F.on('hat').add('bow', put(blend('bow'), [0, hy + r * 1.02, r * 0.3], 0, 0.86, -18), C[2], { fine: 0.42, reach: 0.8, drop: 7 });
        if (p.hat > 2) hatOn(F.on('hat'), ['party', 'flowers', 'top', 'crown'][p.hat - 3], function (f) { return put(f, [0, hy + r * 0.68, 0], p.hat === 5 ? -9 : 0, (p.hat === 5 ? 0.78 : 0.92) * k); }, p.hat === 3 ? [C[2], '#ffffff', '#ffd23f'] : p.hat === 5 ? ['#33343f', C[2]] : []);
        if (p.nest) { F.on('nest').add('nest', put(blend('nest'), [0, 0.6, 0], 0, 1.18), '#c98a45', { fine: 0.5, reach: 0.8, foot: 1.2 }); if (p.nest === 2) { F.add('nestFlower', put(blend('blossom'), [-14, 9, 25], 0, 0.72, -24, -28), '#ff8fc0', { fine: 0.42, drop: 9 }); F.add('nestDaisy', put(blend('daisy'), [15, 8.4, 25], 0, 0.62, -24, 30), '#ffffff', { fine: 0.42, drop: 9 }); F.add('nestDots', any([put(ell([0, 0, 1.4], [2.2, 2.2, 1.5]), [-14, 9, 25], 0, 1, -24, -28), put(ell([0, 0, 1.4], [1.9, 1.9, 1.5]), [15, 8.4, 25], 0, 1, -24, 30)]), '#ffd23f', { fine: 0.36 }); } }
        F.on('shell'); stickOn(F, p, any([lower, F.R.bones.baby.at]));
        return F.done();
      }
      //#page
      holidayPage({
        code: 'MM-032', category: 'EASTER // HATCHING', title: 'Chick Hatcher', fileName: 'Chick_Hatcher', minFrame: 95,
        partNames: { shell: 'Egg shell', pattern: 'Shell pattern', baby: 'Hatchling', eyes: 'Eyes', shine: 'Eye sparkle', blush: 'Cheeks', beak: 'Beak', mouth: 'Smile', nostrils: 'Nostrils', tuft: 'Head fluff', spikes: 'Back spikes', horns: 'Horns', spots: 'Spots', nose: 'Nose', ears: 'Ears', earIn: 'Inner ears', horn: 'Horn', mane: 'Mane', facePatch: 'Face', wings: 'Wings', shellHat: 'Shell hat', bow: 'Bow', hat: 'Hat', hatBrim: 'Hat brim', hatBand: 'Hat band', hatPom: 'Hat trim', nest: 'Nest', nestFlower: 'Nest blossom', nestDaisy: 'Nest daisy', nestDots: 'Flower middles' },
        styles: { view: [16, 10], hint: 'Pick who hatches, the shell and a hat', cats: [{ key: 'animal', label: 'Who is hatching' }, { key: 'hat', label: 'On the head' }, { key: 'pattern', label: 'Shell pattern', with: { hat: 0 } }, { key: 'nest', label: 'Nest' }, { key: 'eyes', label: 'Faces' }, { key: 'scheme', label: 'Colors' }] },
        paints: [['Shell', 'cShell'], ['Pattern', 'cPattern'], ['Baby', 'cBaby']],
        stickers: { on: /./, sizes: [4, 20, 9], shapes: [['flower', 'Flower'], ['heart', 'Heart'], ['star', 'Star'], ['moon', 'Moon'], ['dot', 'Dot']] },
        tap: function () { Stage.knock([1047, 1319, 1175, 1568]); Stage.burst(['leaf', 'heart'], undefined, 9); return false; },
        parameters: [
          opt('Style', 'animal', 'Who is hatching', ['Chick', 'Baby dino', 'Baby turtle', 'Duckling', 'Bunny', 'Unicorn', 'Penguin', 'Bear cub'], 0), opt('Style', 'scheme', 'Colors', ['Cream', 'Sky', 'Pink', 'Garden', 'Speckled brown', 'Lavender', 'Peach'], 0), opt('Style', 'hat', 'On the head', ['Nothing', 'Shell hat', 'Bow', 'Party hat', 'Flower crown', 'Top hat', 'Crown'], 1), opt('Style', 'pattern', 'Shell pattern', ['Plain', 'Dots', 'Hearts', 'Stars', 'Zigzag'], 1), opt('Style', 'nest', 'Nest', ['None', 'Twig nest', 'Flower nest'], 0), sizeParam(),
          opt('Hatchling', 'eyes', 'Eyes', EYE_STYLES, 0), num('Hatchling', 'baby', 'Hatchling size', 85, 112, 100), num('Hatchling', 'rise', 'Peeking out', 0, 60, 30), opt('Hatchling', 'wings', 'Wings over the edge', ['Off', 'On'], 1),
          num('Shell', 'crack', 'Shell height', 0, 60, 25), num('Shell', 'jag', 'Jagged edge', 30, 140, 100)
        ],
        presets: [['Hello chick', {}], ['Nest baby', { nest: 1, scheme: 4, hat: 0, pattern: 1, animal: 0 }], ['Baby dino', { animal: 1, scheme: 3, hat: 0, pattern: 3 }], ['Baby turtle', { animal: 2, scheme: 1, hat: 1, pattern: 4 }], ['Duckling with bow', { animal: 3, scheme: 2, hat: 2, pattern: 2 }], ['Party chick', { hat: 3, scheme: 5, pattern: 3, eyes: 3 }], ['Sleepyhead', { eyes: 2, rise: 0, crack: 45, wings: 0 }], ['Hatching bunny', { animal: 4, scheme: 2, hat: 0, pattern: 1, nest: 2 }], ['Unicorn egg', { animal: 5, scheme: 5, hat: 0, pattern: 3, eyes: 3 }], ['Penguin surprise', { animal: 6, scheme: 1, hat: 5, pattern: 4 }], ['Honey cub', { animal: 7, scheme: 6, hat: 4, pattern: 2, nest: 1 }]]
      }, buildHatch);
