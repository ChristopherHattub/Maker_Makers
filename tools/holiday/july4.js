      // =======================================================================
      // Holiday kit, Fourth of July (source: tools/holiday/july4.js): little reliefs sculpted in Blender that lie on a flat plate. (x, y) is
      // the middle, k the scale (about 26 mm wide at 1), top the height they lie on.
      // =======================================================================
      var EMBLEMS = ['None', 'Eagle', 'Rocket', 'Patriot hat', 'Popsicle', 'Torch', 'Puffy star'];
      function emblemOn(F, kind, x, y, k, top, wide) { // wide: the eagle's wings reach past the plate, so they stand on the bed
        var B = [x - 19 * k, y - 19 * k, x + 19 * k, y + 22 * k];
        function lay(name, f, color, tall, fine) { F.solid(name, put(f, [x, y, top], 0, k), color, { box: B, top: top + tall * k, bed: top - 0.5, cell: Math.max(0.24, (fine || 0.3) * Math.min(1.2, k)) }); }
        if (kind === 1) {
          var W = model('eagle-wings', [0, 0, 0], [0.76, 0.92, 1]), f = put(function (a, b, c) { return W(a, b, Math.max(c, 0.2)); }, [x, y, top], 0, k); F.solid('wings', f, '#7a4b2a', { box: [x - 21 * k, y - 13 * k, x + 21 * k, y + 11 * k], top: top + 6 * k, bed: wide ? 0 : top - 0.5, cell: 0.34 }); lay('emblem', blend('eagle-body'), '#5f3820', 8); lay('emblemTop', blend('eagle-head'), '#ffffff', 10);
          lay('beak', put(blend('hook-beak'), [0, 6.6, 7]), '#ffb52e', 14); lay('eyes', both2(ell([2.5, 8.8, 7.6], [0.95, 1.15, 0.8])), '#20242e', 11, 0.24);
          lay('brows', both2(cap([1.2, 9.6, 8], [3.9, 10.8, 6.9], 0.6)), '#ffffff', 11, 0.24);
        }
        if (kind === 2) { lay('emblem', blend('rocket-body'), '#ffffff', 7); lay('emblemTop', blend('rocket-trim'), '#d7263d', 8); lay('window', ell([0, 1.4, 5.2], [2.4, 2.4, 1]), '#4fb3ea', 8, 0.26); lay('flame', put(function (a, b, c) { return blend('flame')(a, -b, c); }, [0, -9, 0.8], 0, 0.95), '#ff9a2e', 6); }
        if (kind === 3) { var flat = function (f) { return function (a, b, c) { return f(a, b + 7, c / 0.42) * 0.42; }; }; lay('emblem', flat(model('hat-top', [0, 0, 0], [0.86, 0.92, 0.86])), '#ffffff', 9, 0.32); lay('hatBand', flat(lathe([[0, 0.8], [9.2, 0.8], [8.9, 5], [0, 5]])), '#2f5bd8', 9); lay('emblemTop', flat(function (a, b, c) { var r = Math.hypot(a, c), u = Math.atan2(a, c) / TAU * 12; return Math.max(r - 9.6 - (b - 5) * 0.03, 5.6 - b, b - 17.2, (Math.abs(u - Math.round(u)) - 0.25) * r * 0.5) * 0.9; }), '#d7263d', 9); lay('window', put(slab(star2(5, 2.1, 0.95), 0.9, 0.3), [0, -4.1, 3.9]), '#ffffff', 9, 0.22); }
        if (kind === 4) { var pop = blend('popsicle'), third = function (lo, hi) { return function (a, b, c) { return Math.max(pop(a, b - 3, c), lo - b, b - hi); }; }; lay('emblem', third(4, 20), '#d7263d', 6); lay('emblemTop', third(-1.4, 4.02), '#ffffff', 6); lay('window', third(-12, -1.38), '#2f5bd8', 6); lay('stick', cap([0, -6, 0.4], [0, -14, 0.4], 1.7), '#e0b070', 4); }
        if (kind === 5) { lay('emblem', blend('torch'), '#4fae9b', 7); lay('flame', put(blend('flame'), [0, 5, 1.2], 0, 1.05), '#ff9a2e', 7); }
        if (kind === 6) lay('emblem', put(blend('star-puffy'), [0, -1, 0.4], 0, 1.1), '#ffd23f', 9);
      }
      var EMBLEM_PARTS = { emblem: 'Emblem', emblemTop: 'Emblem, second color', wings: 'Wings', beak: 'Beak', brows: 'Brows', window: 'Emblem detail', flame: 'Flame', hatBand: 'Hat band', stick: 'Stick', eyes: 'Eyes', shine: 'Eye sparkle', mouth: 'Smile', blush: 'Cheeks' };
