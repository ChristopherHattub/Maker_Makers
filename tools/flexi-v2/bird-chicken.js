      // -----------------------------------------------------------------------
      // Articulated Chicken: four grown hens and roosters from one body (hen, rooster, silkie, speckled hen)
      // -----------------------------------------------------------------------
      var WARDROBE = birdWardrobe();
      var SPECIES = {
        crests: ['None', 'Comb', 'Big comb', 'Rose comb', 'Pompom', 'Mohawk'],
        base: {
          neck: { y: 53, z: 4, r: 15.4 }, trunk: [[53, 4, 15.4], [38, 4.4, 21.4], [37, -4, 21], [39, -20, 17], [42, -30, 10.8]], head: { y: 76, z: 6, r: [12, 11.6, 11.8] },
          rows: { n: 2, high: 8.6, count: 13, deep: 1.7, sharp: 0.1, back: 0 }, ruff: { n: 1, high: 6, count: 13, deep: 1.5 },
          eye: { x: 9, y: 1.2, size: 0.68, ring: 0 },
          beak: { len: 8.6, w: 5, up: 4.4, down: 3, arch: 1.5, drop: 1.6, hook: 0, y: -2.2, smile: 0.5 },
          tail: { way: 'up', n: 5, len: 40, w: 5.4, th: 1.5, tip: 0, cover: 3 },
          wing: { len: 41, wide: 26, turn: 34, y: 11.5, pad: 1.7, small: 0, lift: 2, rows: [[4, 0.72, 1, 3.6]] },
          foot: { len: 12.6, r: 2.1, claw: 1.2, shank: 2.5, z: -1.4 }, pants: { r: 5, low: 14.5, rows: 1 }, hip: 25, x0: 8,
          marks: [], wattle: 1, belly: 0,
          colors: { fur: '#ffd23a', wing: '#ffd23a', belly: '#fff0a8', accent: '#e8372f', tip: '#e8372f', beakColor: '#ff8a26', feetColor: '#f47a1e', comb: '#e2322f', eyeRing: '#f4bd2c', tail: '#ffd23a' }
        },
        kinds: [
          { name: 'Hen', set: { crest: 1 }, tail: { tip: 0.05 } },
          { name: 'Rooster', set: { crest: 2 }, wattle: 1.35, ruff: { n: 2, sharp: 0.5 }, rows: { sharp: 0.5 }, beak: { len: 9.2 }, tail: { n: 6, len: 40, w: 3.8, tip: 0.3 }, wing: { len: 45, paint: [[0, 0, 4, 'accent', 1]] }, foot: { len: 13.4, claw: 1.7 },
            colors: { fur: '#e3702a', wing: '#9a4a24', belly: '#f4a030', accent: '#f4bd2c', tip: '#2d8a70', beakColor: '#f4bd2c', feetColor: '#f4bd2c', comb: '#d62f3f', eyeRing: '#ec3b4f', tail: '#1f5a4c' } },
          { name: 'Silkie', set: { crest: 4, fluff: 100 }, wattle: 0, rows: { n: 4, high: 6, deep: 2.1 }, ruff: { n: 2, deep: 2 }, beak: { len: 6.6, w: 3.4, up: 3.2 }, eye: { size: 0.68 },
            tail: { n: 4, len: 22, w: 5 }, wing: { len: 36, pad: 1.8 }, foot: { len: 11, r: 2.3 }, pants: { r: 5.4, rows: 2 },
            colors: { fur: '#fffaf0', wing: '#f4efe4', belly: '#fffaf0', accent: '#2d2a3a', tip: '#fffaf0', beakColor: '#4a4d57', feetColor: '#4a4d57', comb: '#8a5be0', eyeRing: '#2d2a3a', tail: '#fffaf0' } },
          { name: 'Speckled hen', set: { crest: 3 }, wattle: 0.8, marks: ['collar'], wing: { paint: [[0, 0, 4, 'accent', 1]] }, tail: { tip: 0.18 },
            colors: { fur: '#a8683e', wing: '#8a4f2c', belly: '#c88a58', accent: '#fff0a8', tip: '#fff0a8', beakColor: '#f4bd2c', feetColor: '#f4bd2c', comb: '#d62f3f', eyeRing: '#f4bd2c', tail: '#8a4f2c' } }
        ]
      };
