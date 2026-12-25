      // =======================================================================
      // Holiday kit, Thanksgiving (source: tools/holiday/harvest.js): garden things sculpted in Blender, and little faces for them. Every
      // piece stands on the bed or on what is under it.
      // =======================================================================
      // A little face on the front of the place in use, around (x, y); r: about half as wide as the thing it is on.
      function faceOn(F, style, x, y, r, dark) { // 1 sparkly, 2 happy, 3 sleepy
        if (!style) return;
        var e = r * 0.17, o = r * 0.36, at = function (f, a, b) { return F.lay(f, x + a, y + b); }, both = function (f) { return any([-1, 1].map(f)); };
        dark = dark || '#33241a';
        if (style === 1) { F.add('eyes', both(function (s) { return at(ell([0, 0, 0], [e * 0.85, e, e * 0.5]), s * o, 0); }), dark, { fine: 0.3 }); F.add('shine', both(function (s) { return at(ball([0, 0, e * 0.32], e * 0.34), s * o - e * 0.25, e * 0.36); }), '#ffffff', { fine: 0.25 }); }
        else { var q = style === 2 ? 1 : -1, w = Math.max(0.5, r * 0.042); F.add('eyes', both(function (s) { return at(path([[-e, -e * 0.4 * q, 0, w], [0, e * 0.4 * q, 0, w], [e, -e * 0.4 * q, 0, w]]), s * o, 0); }), dark, { fine: 0.3 }); }
        F.smile(x, y - r * 0.2, r * 0.17, r * 0.1, Math.max(0.5, r * 0.045), dark);
        F.add('blush', both(function (s) { return at(ell([0, 0, 0], [e * 0.8, e * 0.55, 0.7]), s * r * 0.58, -r * 0.2); }), '#f0907c', { fine: 0.3 });
      }
      // A pumpkin of radius r standing at c (its foot), with a stem
      function pumpkinAt(F, name, c, r, color, stem) {
        F.on(name).add(name, model('pumpkin-squat', c, r / 33.4), color, { foot: c[1] < 1 ? 1 : 0, reach: 0.8 });
        F.add('stems', model('stem-curly', [c[0], c[1] + r * 0.92, c[2]], r / 26), stem || '#5f8a3c', { fine: 0.4, drop: 5 });
      }
      // Corn standing on its end at c, scale k
      function cornAt(F, c, k, rx, ry) {
        F.on('corn').add('corn', model('corn-cob', c, k, 0, rx, ry), '#ffd23f', { fine: 0.42, reach: 0.8 });
        F.add('husk', model('corn-husk', c, k, 0, rx, ry), '#8fbf5a', { fine: 0.42, reach: 0.8 });
      }
      // A crow sitting at c, scale k, turned ry
      function crowAt(F, c, k, ry) {
        function at(f) { return put(f, c, 0, k, 0, ry || 0); }
        F.on('crow').add('crow', at(blend('crow')), '#2b2e3a', { fine: 0.42, reach: 0.8, drop: 8 });
        F.add('crowBeak', at(cap([0, 10.6, 5], [0, 9.8, 9], 1.7, 0.6)), '#ffb52e', { fine: 0.3, reach: 0.7, drop: 4 });
        F.add('crowEyes', at(both2(ball([1.9, 11.9, 4.9], 1.05))), '#ffffff', { fine: 0.25 }); F.add('crowPupils', at(both2(ball([1.95, 11.9, 5.75], 0.52))), '#20242e', { fine: 0.22 });
      }
      // A robin sitting at c, scale k, turned ry
      function robinAt(F, c, k, ry, foot) {
        function at(f) { return put(f, c, 0, k, 0, ry || 0); }
        var bird = blend('robin'), chest = ball([0, 7, 5.2], 4.6);
        F.on('robin').add('robin', at(bird), '#8a5a3a', { fine: 0.45, reach: 0.8, drop: 8, foot: foot ? 1 : 0 });
        F.add('robinBelly', at(function (x, y, z) { var d = chest(x, y, z); return d > 2 ? d : Math.max(bird(x, y, z) - 0.4, -bird(x, y, z) - 1.2, d); }), '#e8623a', { fine: 0.36, reach: 0.8, drop: 3 });
        F.add('robinEyes', at(both2(ball([2, 10.7, 4.5], 0.8))), '#20242e', { fine: 0.25 });
        F.add('robinBeak', at(cap([0, 9.8, 5], [0, 9.6, 7.4], 1.35, 0.5)), '#ffb52e', { fine: 0.28, reach: 0.7, drop: 3 });
      }
      // Pictures for flat pages, sculpted in Blender and pressed into a relief. spots: [[x, y, turn], ...]; k: scale (about 26 mm tall at 1);
      // top: the height they lie on.
      var RELIEFS = ['Maple leaf', 'Acorn', 'Pumpkin', 'Turkey', 'Heart', 'Wheat', 'No picture', 'Sunflower', 'Corn', 'Apple', 'Mushroom', 'Robin', 'Ladybug', 'Pie', 'Grapes'];
      function reliefOn(F, kind, spots, k, top) {
        var x0 = BIG, x1 = -BIG, y0 = BIG, y1 = -BIG;
        spots.forEach(function (s) { x0 = Math.min(x0, s[0] - 16 * k); x1 = Math.max(x1, s[0] + 16 * k); y0 = Math.min(y0, s[1] - 16 * k); y1 = Math.max(y1, s[1] + 16 * k); });
        function lay(name, f, color, tall, fine) { F.solid(name, any(spots.map(function (s) { return put(f, [s[0], s[1], top], s[2] || 0, k); })), color, { box: [x0, y0, x1, y1], top: top + (tall || 6) * k, bed: top - 0.5, cell: clamp((fine || 0.3) * k, 0.22, 0.34) }); }
        function press(name, mid, q, s, x) { var f = blend(name); s = s || 1; q = (q || 0.5) / s; return function (a, b, c) { return f((a - (x || 0)) / s, b / s + mid, c / s / (q * s)) * Math.min(s, q * s * s); }; } // a standing sculpt, flattened
        if (kind === 0) lay('leaf', press('leaf-maple', 9.3, 0.9), '#e0601f', 5);
        if (kind === 1) { lay('nut', press('acorn', 11, 0.5, 1.15), '#c98a45', 6); lay('nutCap', press('acorn-cap', 11, 0.55, 1.15), '#6b4226', 7); lay('nutLeaf', put(press('leaf-oak', 0, 0.8), [-1, 6.6, 0], 62, 0.5), '#6cae4a', 4); }
        if (kind === 2) { lay('pumpkin', press('pumpkin-squat', 21, 0.2, 0.4), '#f28c28', 9); lay('pumpkinStem', press('stem-curly', -10, 0.4, 0.62), '#4f8a3a', 5); }
        if (kind === 3) {
          var fan = blend('tail-feather'), feathers = function (odd) { return function (a, b, c) { b += 5; var an = Math.atan2(a, b), i = Math.round((an / 0.36 - odd) / 2) * 2 + odd, t = clamp(i, -5 + (odd ? 0 : 1), 5 - (odd ? 0 : 1)) * 0.36, s = Math.sin(t), q = Math.cos(t); return fan((a * q - b * s) / 0.5, (a * s + b * q) / 0.4, c / 0.6) * 0.4; }; };
          lay('feathers', feathers(1), '#d7431f', 4); lay('feathers2', feathers(0), '#f2b01e', 4);
          lay('turkey', any([ell([0, -6, 0], [6.6, 7, 4.4]), ell([0, 2, 0.6], [4.4, 4.6, 4.8])], 1.2), '#7a4a2a', 6);
          lay('turkeyFace', any([cap([0, 1.6, 5], [0, 0, 6.6], 1.5, 0.6), cap([-2.6, -12.6, 0.6], [-2.6, -12.6, 1.4], 1.5), cap([2.6, -12.6, 0.6], [2.6, -12.6, 1.4], 1.5)]), '#ffb52e', 9, 0.26); lay('snood', cap([1, 0.4, 5.4], [1.4, -3, 4.4], 0.9, 1.3), '#e2374b', 8, 0.26);
          lay('eyes', both2(ell([1.9, 3.4, 4.6], [0.8, 1, 0.9])), '#20242e', 7, 0.24);
        }
        if (kind === 4) lay('heart', puffed(heart2(11.5), 0, 4, 6), '#d7263d', 5);
        if (kind === 5) lay('wheat', any([-1, 0, 1].map(function (i) { return put(blend('wheat'), [i * 1.4, i ? -1.5 : 0, 0.3], -i * 17, 0.86); })), '#d9ab3c', 4);
        if (kind === 7) { lay('flower', put(blend('sunflower'), [0, 0, 0.6]), '#ffc93c', 6); lay('flowerHeart', ell([0, 0, 1.6], [4.9, 4.9, 3.2]), '#6b4226', 6); }
        if (kind === 8) { var cob = blend('corn-cob'), husk = blend('corn-husk'), up = function (f, z) { return function (a, b, c) { return f(a / 1.05, c / 0.62, (z - b) / 0.76) * 0.62; }; }; lay('corn', up(cob, 3), '#ffd23f', 5, 0.28); lay('husk', up(husk, 3), '#7fb04f', 5); }
        if (kind === 9) { lay('apple', press('apple', 7, 0.5, 1.55), '#d7263d', 7); lay('stems', cap([0, 6.4, 0.6], [1.6, 12, 0.8], 1.1, 0.9), '#6b4226', 4, 0.26); lay('leaves', put(blend('leaf-plain'), [1.4, 8, 0.4], -62, 0.4), '#5fae4a', 4, 0.26); }
        if (kind === 10) { lay('mushroom', function (a, b, c) { return Math.max(press('mushroom', 9, 0.5, 1.25)(a, b, c), b - 0.6); }, '#fdf1d6', 8); lay('mushroomCap', function (a, b, c) { return Math.max(press('mushroom', 9, 0.5, 1.25)(a, b, c) - 0.3, 0.5 - b); }, '#d7263d', 8); lay('mushroomDots', any([[-5, 5, 4.6], [1, 8, 4.8], [6, 4, 5], [0.4, 3, 6.4]].map(function (s) { return ell(s, [1.9, 1.7, 1.2]); })), '#ffffff', 9, 0.26); }
        if (kind === 11) { var bird = function (a, b, c) { return blend('robin')(c / 0.55, b / 1.3 + 6.6, a / 1.3) * 0.55; }; lay('robin', bird, '#8a5a3a', 6); lay('robinBelly', function (a, b, c) { return Math.max(bird(a, b, c) - 0.35, Math.hypot(a - 7.4, b + 1.2, c) - 6.4); }, '#e8623a', 6); lay('robinEyes', ball([5.4, 5.2, 2.2], 0.95), '#20242e', 5, 0.24); lay('robinBeak', cap([7.4, 4.2, 0.6], [11, 3.8, 0.4], 1.5, 0.6), '#ffb52e', 4, 0.26); }
        if (kind === 12) { var shell = ell([0, -1, 0], [8.6, 9.4, 5.4]); lay('ladybug', function (a, b, c) { return Math.max(shell(a, b, c), 0.35 - Math.abs(a) - Math.max(0, 3 - c)); }, '#d7263d', 7); lay('ladybugDots', any([both2(ell([4, 2.4, 4.2], [1.7, 1.8, 1.2])), both2(ell([4.2, -4, 4], [1.8, 1.9, 1.2])), ell([0, 8.6, 0], [5, 4, 3.8]), both2(cap([1.6, 11, 0.8], [4, 14.4, 0.6], 0.7, 1))]), '#20242e', 7); lay('eyes', both2(ball([2, 10, 3], 1)), '#ffffff', 6, 0.24); }
        if (kind === 13) { var tri = poly2([[0, -11], [9.6, 6.4], [-9.6, 6.4]]); lay('pie', puffed(tri, 0, 2.6, 2), '#e07b24', 4); lay('pieCrust', any([-4, -2, 0, 2, 4].map(function (i) { return ball([i * 2.2, 7.6 - Math.abs(i) * 0.12, 0.4], 2.9); }), 0.5), '#d99a4e', 5); lay('cream', any([ell([0, 0, 2], [4, 3.8, 2.2]), ball([0, 0.2, 4], 2.3)], 0.8), '#fffaf0', 8); }
        if (kind === 14) { lay('grapes', press('grapes', 7, 0.45, 1.35), '#7b3fa0', 7); lay('leaves', put(blend('leaf-plain'), [0.6, 7, 0.6], -58, 0.5), '#5fae4a', 4, 0.26); }
      }
      var RELIEF_PARTS = { leaf: 'Maple leaf', nut: 'Acorn', nutCap: 'Acorn cap', nutLeaf: 'Acorn leaf', pumpkin: 'Pumpkin', pumpkinStem: 'Pumpkin stem', feathers: 'Feathers', feathers2: 'Feathers, second color', turkey: 'Turkey', turkeyFace: 'Turkey beak and feet', snood: 'Turkey wattle', heart: 'Heart', wheat: 'Wheat', flower: 'Sunflower', flowerHeart: 'Sunflower middle', corn: 'Corn', husk: 'Corn husk', apple: 'Apple', stems: 'Stem', leaves: 'Leaf', mushroom: 'Mushroom', mushroomCap: 'Mushroom cap', mushroomDots: 'Mushroom dots', robin: 'Robin', robinBelly: 'Robin belly', robinEyes: 'Robin eye', robinBeak: 'Robin beak', ladybug: 'Ladybug', ladybugDots: 'Ladybug dots', pie: 'Pie', pieCrust: 'Pie crust', cream: 'Cream', grapes: 'Grapes', eyes: 'Eyes', shine: 'Eye sparkle', mouth: 'Smile', blush: 'Cheeks' };
