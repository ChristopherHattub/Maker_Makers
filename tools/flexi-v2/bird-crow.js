      // -----------------------------------------------------------------------
      // Articulated Crow & Raven: five dress-up corvids from one body (crow, raven, jackdaw, magpie, jay)
      // -----------------------------------------------------------------------
      var WARDROBE = birdWardrobe();
      var SPECIES = {
        crests: ['None', 'Plume', 'Brow tufts', 'Mohawk'],
        base: {
          neck: { y: 55, z: 3, r: 13 }, trunk: [[55, 3, 13], [43, 4, 16.6], [35, -2, 15.6], [33, -19, 11.4], [31, -31, 7]],
          rows: { n: 4, high: 6.4, count: 17, deep: 1.7, sharp: 0.55, back: 0.6 }, ruff: { n: 2, high: 5.4, count: 15, deep: 1.5 },
          eye: { x: 9.4, y: 2.4, size: 0.6, ring: 5.2 }, earFluff: 1,
          beak: { len: 17, w: 4.5, up: 5.8, down: 4, arch: 2.3, drop: 3.4, hook: 0, y: -1.8, smile: 1.2, gape: 0.36, tip: 0.13, pad: 0.4 },
          tail: { way: 'down', n: 5, len: 45, w: 3.3, spread: 0.26, fork: 0.08, cover: 3 },
          wing: { len: 56, wide: 23, turn: 48, y: 10.5, small: 1, rows: [[6, 0.62, 1, 3], [5, 0.5, 0.74, 2.8], [5, 0.38, 0.5, 2.7]], paint: [[1, 0, 5, 'tip'], [2, 0, 5, 'accent', 1]] },
          foot: { len: 13, r: 1.9, claw: 1.9, shank: 2.2 }, pants: { r: 4.2, low: 16, rows: 2 }, hip: 28,
          colors: { fur: '#33343b', wing: '#4d515b', belly: '#33343b', accent: '#f0a030', tip: '#3a3c44', beakColor: '#666b77', feetColor: '#3c3e46', comb: '#2f9c95', eyeRing: '#f4a030', tail: '#42454e' }
        },
        kinds: [
          { name: 'Crow' },
          { name: 'Raven', look: [0.95, 0.2], neck: { r: 15.4 }, trunk: [[55, 3, 15.4], [43, 4, 18.4], [35, -2, 17], [33, -19, 12.4], [31, -31, 7.2]], head: { y: 76.8, z: 5.4, r: [11.8, 11.4, 13.2] }, brow: 0.8,
            rows: { n: 5, high: 5.6, count: 21, deep: 2, sharp: 0.75, back: 1 }, ruff: { n: 3, high: 5.2, count: 19, deep: 1.9 },
            beak: { len: 19, w: 4.8, up: 6.4, down: 4.2, arch: 2.5, drop: 3.6, hook: 0.9, y: -1.8, gape: 0, tip: 0, pad: 0.46 }, eye: { x: 9.6, y: 2, ring: 5.1, size: 0.6 },
            tail: { len: 45, w: 3.6, spread: 0.3 }, wing: { len: 57, wide: 26, turn: 32, y: 10, small: 2, rows: [[6, 0.6, 1, 3.2], [6, 0.48, 0.76, 2.9], [6, 0.36, 0.52, 2.7]], paint: [] },
            colors: { fur: '#2c2936', wing: '#322f42', belly: '#2c2936', accent: '#f0a030', tip: '#3a3550', beakColor: '#34313f', feetColor: '#2f2c3a', comb: '#2d2a3a', eyeRing: '#f4a030', tail: '#34314a' } },
          { name: 'Jackdaw', head: { y: 76, r: [12, 11.8, 12] }, marks: ['hood', 'face'], beak: { len: 10, w: 3.6, up: 4, down: 2.8, drop: 1.8, gape: 0, tip: 0, pad: 0.36 }, eye: { size: 0.74, ring: 5.5 },
            tail: { len: 42 }, wing: { len: 51, turn: 36, paint: [[1, 0, 5, 'tip']] },
            colors: { fur: '#33363f', wing: '#3f434d', belly: '#33363f', accent: '#9aa5b4', tip: '#33363f', beakColor: '#2f323a', feetColor: '#2f323a', comb: '#2f323a', eyeRing: '#e8f0f8', tail: '#33363f' } },
          { name: 'Magpie', belly: 2.4, beak: { len: 12, w: 3.8, up: 4.4, down: 3, drop: 2, gape: 0, tip: 0 }, eye: { ring: 5 },
            tail: { len: 47, w: 3, spread: 0.16, fork: 0.24 }, wing: { len: 54, turn: 36, paint: [[1, 0, 5, 'tip']] },
            colors: { fur: '#24222c', wing: '#2a5a9a', belly: '#fffaf0', accent: '#fffaf0', tip: '#fffaf0', beakColor: '#24222c', feetColor: '#24222c', comb: '#24222c', eyeRing: '#6b4a2a', tail: '#22566e' } },
          { name: 'Blue jay', belly: 2, set: { crest: 1 }, marks: ['collar'], beak: { len: 11.5, w: 3.8, up: 4.2, down: 3, drop: 1.6, gape: 0, tip: 0, pad: 0 }, eye: { ring: 5 },
            tail: { len: 45, spread: 0.24, tip: 0.2 }, wing: { len: 54, turn: 34, paint: [[1, 0, 5, 'tip', 1], [2, 0, 5, 'accent', 1]] },
            colors: { fur: '#4f7fd0', wing: '#3f6fe0', belly: '#f4f6fa', accent: '#24222c', tip: '#fffaf0', beakColor: '#24222c', feetColor: '#4a4d57', comb: '#24222c', eyeRing: '#24222c', tail: '#3f6fe0' } }
        ]
      };
