      // -----------------------------------------------------------------------
      // Articulated Pigeon: five pigeons and doves from one body (pigeon, street pigeon, white dove, fantail, pouter)
      // -----------------------------------------------------------------------
      var WARDROBE = birdWardrobe();
      var SPECIES = {
        crests: ['None', 'Crest', 'Plume', 'Pompom'],
        base: {
          neck: { y: 54, z: 5, r: 14.6 }, trunk: [[54, 5, 14.6], [40, 5.4, 20], [34, -2, 18], [32, -19, 12.2], [29, -31, 7]], head: { y: 76, z: 8, r: [11.9, 11.7, 12.2] },
          rows: { n: 5, high: 5.6, count: 21, deep: 1.4, sharp: 0.1, back: 0 }, ruff: { n: 1, high: 5, count: 21, deep: 1.4 },
          eye: { x: 10, y: 1, size: 0.68, ring: 0 },
          beak: { len: 9.4, w: 3.7, up: 3.2, down: 3, arch: 1.7, drop: 1.8, hook: 0, y: -2, smile: 0.9, cere: 1.7 },
          tail: { way: 'down', n: 5, len: 43, w: 3.5, spread: 0.3, tip: 0, cover: 4 },
          wing: { len: 57, wide: 28, turn: 27, y: 10, small: 1, rows: [[7, 0.56, 1, 3.2], [6, 0.52, 0.74, 3], [6, 0.38, 0.5, 2.9]], paint: [[1, 0, 4, 'tip']] },
          foot: { len: 12, r: 1.9, claw: 1.3, shank: 2.4 }, pants: { r: 4.4, low: 13.6, rows: 1 }, hip: 25,
          marks: ['mantle', 'collar'], belly: 0,
          colors: { fur: '#fffaf0', wing: '#a9adb8', belly: '#fffaf0', accent: '#ffd84d', tip: '#fffaf0', beakColor: '#f47a2a', feetColor: '#f0621e', comb: '#ffc2cc', eyeRing: '#f0701e', tail: '#a9adb8' }
        },
        kinds: [
          { name: 'Pigeon' },
          { name: 'Street pigeon', marks: ['mantle', 'collar'], tail: { tip: 0.2 }, wing: { paint: [[1, 0, 6, 'tip'], [2, 0, 6, 'tip', 1]] },
            colors: { fur: '#7b8494', wing: '#a7aebb', belly: '#8d96a6', accent: '#6fae8a', tip: '#3a3a46', beakColor: '#4a4d57', feetColor: '#d94f6b', comb: '#e8eef5', eyeRing: '#f0701e', tail: '#7b8494' } },
          { name: 'White dove', marks: [], rows: { n: 3 }, wing: { len: 58, paint: [] }, tail: { n: 7, len: 43, spread: 0.42 }, eye: { size: 0.72 },
            colors: { fur: '#fffaf0', wing: '#fffaf0', belly: '#fffaf0', accent: '#fffaf0', tip: '#fffaf0', beakColor: '#ffb38a', feetColor: '#ff8fa8', comb: '#ffc2d6', eyeRing: '#ffb38a', tail: '#fffaf0' } },
          { name: 'Fantail', marks: [], trunk: [[54, 5, 14.6], [41, 5, 18.8], [36, -2, 17], [35, -19, 13], [37, -29, 8]], tail: { way: 'wheel', n: 9, len: 36, w: 4.2, spread: 1.1, fork: 0 }, wing: { len: 47, paint: [] },
            colors: { fur: '#fffaf0', wing: '#fffaf0', belly: '#fffaf0', accent: '#fffaf0', tip: '#fffaf0', beakColor: '#ffb38a', feetColor: '#ff8fa8', comb: '#ffc2d6', eyeRing: '#ffb38a', tail: '#fffaf0' } },
          { name: 'Pouter', set: { fluff: 100 }, marks: ['mantle'], trunk: [[54, 5, 15], [43, 7.6, 20], [35, -2, 16], [32, -19, 11.8], [29, -31, 7]], neck: { r: 15 }, head: { y: 75.6, r: [11, 10.9, 11.4] }, rows: { n: 5, deep: 1.8 }, beak: { len: 7.4 },
            colors: { fur: '#fffaf0', wing: '#c3a07a', belly: '#fffaf0', accent: '#c3a07a', tip: '#fffaf0', beakColor: '#4a4d57', feetColor: '#f0701e', comb: '#e8eef5', eyeRing: '#f0701e', tail: '#c3a07a' } }
        ]
      };
