      // -----------------------------------------------------------------------
      // Articulated Falcon: four birds of prey from one body (falcon, kestrel, bald eagle, owl)
      // -----------------------------------------------------------------------
      var WARDROBE = birdWardrobe();
      var SPECIES = {
        crests: ['None', 'Tuft', 'Ear tufts', 'Brow tufts', 'Mohawk'],
        base: {
          neck: { y: 59, z: 2.5, r: 14 }, trunk: [[59, 2.5, 14], [47, 3.6, 17], [38, -1.5, 16], [35, -19, 11.8], [32, -31, 7.2]], head: { y: 77, z: 4.4, r: [12.2, 11.4, 12.2] },
          rows: { n: 5, high: 6, count: 15, deep: 1.8, sharp: 0.35, back: 0.8 }, ruff: { n: 1, high: 5.6, count: 15, deep: 1.7 },
          eye: { x: 8.4, y: 1.6, size: 0.72, ring: 5.1 }, brow: 1.7,
          beak: { len: 10.4, w: 5.4, up: 5.6, down: 3, arch: 2.2, drop: 3.2, hook: 1.9, y: -1.4, smile: 1.4, tip: 0.3, tipPaint: 'tail', cere: 0 },
          tail: { way: 'down', n: 5, len: 47, w: 3.3, spread: 0.24, tip: 0.16, cover: 3 },
          wing: { len: 62, wide: 25, turn: 38, y: 10.5, small: 3, rows: [[6, 0.6, 1, 3], [6, 0.52, 0.8, 2.8], [6, 0.42, 0.58, 2.7]], paint: [[1, 0, 6, 'accent', 1], [0, 0, 6, 'tail'], [0, 0, 6, 'accent', 1]] },
          foot: { len: 13.4, r: 2.2, claw: 1.9, shank: 2.7 }, pants: { r: 4.8, low: 14.5, rows: 3, taper: 0.95 }, pantsPaint: 'belly', hip: 30, x0: 7.8,
          marks: ['cheek', 'throat', 'breast'], belly: 0,
          colors: { fur: '#5a7699', wing: '#5a7699', belly: '#ffd23a', accent: '#ee7424', tip: '#3f4650', beakColor: '#f08030', feetColor: '#f0701e', comb: '#f0701e', eyeRing: '#f0701e', tail: '#3b4656' }
        },
        kinds: [
          { name: 'Falcon', set: { crest: 1 } },
          { name: 'Kestrel', marks: ['cap', 'breast', 'throat'], beak: { len: 8.8, tipPaint: 'tip' }, tail: { tip: 0.2 }, wing: { len: 59, paint: [[1, 0, 6, 'tip', 1], [0, 0, 6, 'tip']] },
            colors: { fur: '#c8643a', wing: '#c8643a', belly: '#f4d6a0', accent: '#8f9cb0', tip: '#2d2a3a', beakColor: '#8b93a3', feetColor: '#f4bd2c', comb: '#f4bd2c', eyeRing: '#f4bd2c', tail: '#8f9cb0' } },
          { name: 'Bald eagle', marks: ['hood'], pantsPaint: 'fur', head: { y: 77.4, r: [12.4, 11.6, 13] }, eye: { ring: 0, size: 0.72 }, brow: 1.4,
            beak: { len: 12.4, w: 5, up: 5.8, down: 3.8, drop: 3.6, hook: 2.3, tip: 0 }, tail: { len: 45, w: 3.7, tip: 0 }, wing: { len: 63, paint: [[0, 0, 6, 'tip']] }, foot: { r: 2.5, claw: 2.2 },
            colors: { fur: '#4a3426', wing: '#5a4030', belly: '#4a3426', accent: '#fffaf0', tip: '#3a281d', beakColor: '#f4bd2c', feetColor: '#f4bd2c', comb: '#f4bd2c', eyeRing: '#f4bd2c', tail: '#fffaf0' } },
          { name: 'Owl', set: { crest: 2 }, neck: { r: 15 }, trunk: [[59, 2.5, 15], [46, 3, 18.4], [37, -1.5, 17], [34, -19, 12.6], [31, -30, 7.4]], head: { y: 75.6, z: 3.6, r: [15, 12.6, 12.4] }, marks: ['disc'], belly: 2.2, pantsPaint: 'fur',
            eye: { x: 6.4, y: 0.6, size: 1.12, ring: 5.2 }, brow: 0.7, beak: { len: 6, w: 2.8, up: 3, down: 2.2, drop: 2.6, hook: 1.4, y: -3, tip: 0 },
            tail: { len: 40, w: 3.8, tip: 0 }, wing: { len: 54, wide: 26, turn: 40, paint: [[1, 0, 6, 'tip', 1]] }, foot: { len: 11, r: 2.5, claw: 1.7 },
            colors: { fur: '#a9794b', wing: '#8f6038', belly: '#f4e6c8', accent: '#f4e6c8', tip: '#fffaf0', beakColor: '#4a4d57', feetColor: '#e0c9a0', comb: '#4a4d57', eyeRing: '#f4bd2c', tail: '#8f6038' } }
        ]
      };
