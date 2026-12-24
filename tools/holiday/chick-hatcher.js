      var SHELLS = [['#fdf1d6', '#ffd23f', '#ff8fc0'], ['#8fd8f5', '#ffe27a', '#ffffff'], ['#ffc1dc', '#fff0a8', '#b79cf0'], ['#c9e8c0', '#ffd23f', '#6b9b5a'], ['#e9ddc8', '#8a5a3a', '#7a5a3a'], ['#c9b3f5', '#ffd23f', '#ff8fc0']];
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
        var k = p.baby / 100, by = crack - 1, r = 17.4 * k, hy = by + 13 * k + p.rise * 0.12, dark = '#2a2530', bodyC = animal === 0 ? C[1] : ['', '#8fd07a', '#8fbf5a', '#fff6e0'][animal];
        F.on('baby').add('baby', any([lathe([[0, 5], [15, 7], [20.6, crack * 0.72], [19, by + 2], [12, by + 8], [0, by + 12]], true), ell([0, hy, 0], [r, r * 0.95, r * 0.93])], 4), bodyC);
        var ey = hy + r * 0.14;
        F.eyes(p.eyes, r * 0.42, ey, r * 0.17, { color: dark });
        F.add('blush', any([-1, 1].map(function (s) { return F.lay(ell([0, 0, 0], [r * 0.14, r * 0.095, 0.8]), s * r * 0.64, ey - r * 0.28); })), '#ff9f8a', { fine: 0.32 });
        if (animal === 0 || animal === 3) { var b = F.front(0, ey - r * 0.2), wide = animal === 3 ? 1.75 : 1; F.add('beak', any([put(ell([0, 0, 1.4], [3.2 * wide, 1.7, 3.7]), b, 0, 1, -8), put(ell([0, 0, 0.4], [2.5 * wide, 1.4, 2.8]), [b[0], b[1] - 1.9, b[2]], 0, 1, 14)]), '#ff9a2e', { fine: 0.32 }); }
        else { F.smile(0, ey - r * 0.26, r * 0.24, r * 0.12, 0.6, dark); F.add('nostrils', any([-1, 1].map(function (s) { return F.lay(ball([0, 0, 0], 0.65), s * 1.7, ey - r * 0.12); })), dark, { fine: 0.28 }); }
        if (animal === 0) F.on('tuft').add('tuft', any([[-0.45, 5], [0, 7.5], [0.45, 5.5]].map(function (q) { return cap([0, hy + r * 0.88, 0], [Math.sin(q[0]) * q[1] * 1.5, hy + r * 0.9 + Math.cos(q[0]) * q[1], -0.5], 2.1, 1); })), C[1], { fine: 0.45 });
        if (animal === 1) { F.on('tuft').add('spikes', any([0, 1, 2, 3].map(function (i) { var a = 0.32 - i * 0.44; return cap([0, hy + Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.86], [0, hy + Math.cos(a) * r * 1.3, Math.sin(a) * r * 1.16], 3.4, 1); })), '#ffb352', { fine: 0.45 }); F.add('horns', both2(cap([r * 0.44, hy + r * 0.76, 0], [r * 0.62, hy + r * 1.22, 0], 2.4, 1.1)), '#fdf1d6', { fine: 0.4 }); }
        if (animal === 2) F.on('tuft').add('spots', function (x, y, z) { var d = F.R.bones.baby.at(x, y, z); if (Math.abs(d) > 3 || y < hy + 1) return 3; var a = BIG; [[0, 1, 0.1], [0.75, 0.62, -0.2], [-0.7, 0.68, -0.25], [0, 0.6, -0.8], [0.45, 0.85, -0.5]].forEach(function (q) { var l = Math.hypot(q[0], q[1], q[2]); a = Math.min(a, Math.hypot(x - q[0] / l * r, y - hy - q[1] / l * r * 0.95, z - q[2] / l * r * 0.93) - 3.4); }); return Math.max(a, d - 0.7, -d - 1); }, '#5f9b45', { fine: 0.4 });
        if (p.wings && crack < 30) F.on('wings').add('wings', both2(any([cap([15 * k, by + 5, 3], [23.5, by + 12.5, 6], 4.6, 3.4)])), bodyC);
        // A piece of shell as a hat, or something nicer
        var ty = hy + r * 0.52;
        if (p.hat === 1) { var hatF = function (x, y, z) { var c = Math.cos(0.2), s = Math.sin(0.2), a = c * x + s * (y - ty), b = c * (y - ty) - s * x; return Math.max(ell([0, 0, 0], [r * 1.02, r * 0.98, r * 0.96])(a, b, z), 2.6 - b + 0.55 * jag(a, z)) * 0.85; }; hatF = (function () { var e = ell([0, 0, 0], [r * 1.02, r * 0.98, r * 0.96]), c = Math.cos(0.2), s = Math.sin(0.2); return function (x, y, z) { var a = c * x + s * (y - ty), b = c * (y - ty) - s * x; return Math.max(e(a, b, z), 2.4 - b + 0.55 * jag(a, z)) * 0.85; }; })(); F.on('hat').add('shellHat', hatF, C[0]); }
        if (p.hat === 2) F.on('hat').add('bow', any([both2(cap([1.6, hy + r * 1.0, 2], [8, hy + r * 1.08, 2], 1.8, 4.2)), ball([0, hy + r * 1, 2.6], 2.7)], 0.6), C[2], { fine: 0.45 });
        if (p.hat === 3) { F.on('hat').add('partyHat', lathe([[0, hy + r * 0.6], [r * 0.56, hy + r * 0.74], [1.2, hy + r * 1.9], [0, hy + r * 1.92]]), C[2]); F.add('pompom', ball([0, hy + r * 1.95, 0], 3), '#ffffff', { fine: 0.45 }); }
        // Nest
        if (p.nest) { F.on('nest').add('nest', function (x, y, z) { var a = Math.atan2(x, z), rr = Math.hypot(x, z), d = Math.hypot((rr - 23) / 1.35, y - 3.4) - 5.8; return d > 3 ? d : d + 0.6 * Math.sin(a * 17 + y * 1.6 + 2 * Math.sin(a * 5)) * Math.cos(rr * 1.4 - a * 6); }, '#c98a45', { fine: 0.5 }); F.add('twigs', spin(any([cap([-4, 6, 25], [5, 9.5, 27.5], 1.3), cap([3, 5, 27], [-4, 9, 29], 1.3)]), 6, 0.3), '#8a5a2e', { fine: 0.45 }); }
        return F.done();
      }
      //#page
      holidayPage({
        code: 'MM-032', category: 'EASTER // HATCHING', title: 'Chick Hatcher', fileName: 'Chick_Hatcher', minFrame: 95,
        partNames: { shell: 'Egg shell', pattern: 'Shell pattern', baby: 'Hatchling', eyes: 'Eyes', shine: 'Eye sparkle', blush: 'Cheeks', beak: 'Beak', mouth: 'Smile', nostrils: 'Nostrils', tuft: 'Head fluff', spikes: 'Back spikes', horns: 'Horns', spots: 'Spots', wings: 'Wings', shellHat: 'Shell hat', bow: 'Bow', partyHat: 'Party hat', pompom: 'Pom-pom', nest: 'Nest', twigs: 'Twigs' },
        parameters: [
          opt('Style', 'animal', 'Who is hatching', ['Chick', 'Baby dino', 'Baby turtle', 'Duckling'], 0), opt('Style', 'scheme', 'Colors', ['Cream', 'Sky', 'Pink', 'Garden', 'Speckled brown', 'Lavender'], 0), opt('Style', 'hat', 'On the head', ['Nothing', 'Shell hat', 'Bow', 'Party hat'], 1), opt('Style', 'pattern', 'Shell pattern', ['Plain', 'Dots', 'Hearts', 'Stars', 'Zigzag'], 1), opt('Style', 'nest', 'Nest', ['Off', 'On'], 0), sizeParam(),
          opt('Hatchling', 'eyes', 'Eyes', EYE_STYLES, 0), num('Hatchling', 'baby', 'Hatchling size', 85, 112, 100), num('Hatchling', 'rise', 'Peeking out', 0, 60, 30), opt('Hatchling', 'wings', 'Wings over the edge', ['Off', 'On'], 1),
          num('Shell', 'crack', 'Shell height', 0, 60, 25), num('Shell', 'jag', 'Jagged edge', 30, 140, 100)
        ],
        presets: [['Hello chick', {}], ['Nest baby', { nest: 1, scheme: 4, hat: 0, pattern: 1, animal: 0 }], ['Baby dino', { animal: 1, scheme: 3, hat: 0, pattern: 3 }], ['Baby turtle', { animal: 2, scheme: 1, hat: 1, pattern: 4 }], ['Duckling with bow', { animal: 3, scheme: 2, hat: 2, pattern: 2 }], ['Party chick', { hat: 3, scheme: 5, pattern: 3, eyes: 3 }], ['Sleepyhead', { eyes: 2, rise: 0, crack: 45, wings: 0 }]]
      }, buildHatch);
