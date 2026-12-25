      // -----------------------------------------------------------------------
      // Articulated Seagull: four webbed-footed shore birds from one body (herring gull, black-headed gull, tern, puffin)
      // -----------------------------------------------------------------------
      var WARDROBE = birdWardrobe();
      var SPECIES = {
        crests: ['None', 'Crest', 'Mohawk'],
        base: {
          neck: { y: 57, z: 6.4, r: 13.6 }, trunk: [[57, 6.4, 13.6], [36, 4.6, 20.4], [34, -3, 19.4], [35, -20, 15], [36, -31, 9]], head: { y: 72, z: 8, r: [14.6, 13.6, 14] },
          rows: { n: 1, drop: 16, high: 6, count: 19, deep: 1.3, sharp: 0.1, back: 0 }, ruff: { n: 0, high: 6, count: 13, deep: 1.2 },
          eye: { x: 9.6, y: 1.8, size: 0.78, ring: 0 },
          beak: { len: 17, w: 7, up: 5.2, down: 3.8, arch: 1.8, drop: 5, hook: 0.6, y: -3.6, smile: 3, tip: 0.1, tipPaint: 'comb' },
          tail: { way: 'level', rise: 0.55, n: 5, len: 21, w: 2.8, spread: 0.3, tip: 0.34, cover: 3 },
          wing: { len: 53, wide: 22, turn: 38, y: 13, pad: 2, small: 0, rows: [[5, 0.74, 1, 3]], paint: [[0, 0, 5, 'accent', 1], [0, 0, 5, 'tip']] },
          foot: { len: 14.6, r: 1.6, claw: 0.5, web: 1, back: 0, shank: 2.7, z: -3.4 }, pants: { r: 3.8, low: 14.5, rows: 1, hem: 0 }, hip: 23,
          marks: [], belly: 0,
          colors: { fur: '#fffaf0', wing: '#7f8a99', belly: '#fffaf0', accent: '#fffaf0', tip: '#3f454f', beakColor: '#ff8a26', feetColor: '#f4701e', comb: '#f4c62c', eyeRing: '#f4bd2c', tail: '#fffaf0' }
        },
        kinds: [
          { name: 'Herring gull' },
          { name: 'Black-headed gull', marks: ['hood'], head: { r: [14, 13, 13.4] }, beak: { len: 11.5, w: 3.9, up: 3.2, down: 2.8, drop: 2.2, hook: 0.3, tip: 0 }, tail: { tip: 0 },
            colors: { fur: '#fffaf0', wing: '#c3cad6', belly: '#fffaf0', accent: '#4a3128', tip: '#2d2a3a', beakColor: '#ec3b4f', feetColor: '#ec3b4f', comb: '#ec3b4f', eyeRing: '#f4bd2c', tail: '#fffaf0' } },
          { name: 'Arctic tern', marks: ['cap'], head: { r: [13.4, 12.2, 13.4] }, eye: { size: 0.72 }, beak: { len: 14.5, w: 3, up: 2.6, down: 2.4, arch: 1.3, drop: 1.6, hook: 0, smile: 1, tip: 0 }, tail: { len: 28, w: 2.3, fork: -0.36, tip: 0 },
            wing: { len: 62, wide: 22, turn: 34, paint: [[0, 0, 5, 'tip', 1]] }, foot: { len: 13, z: -4.6 },
            colors: { fur: '#fffaf0', wing: '#c3cad6', belly: '#fffaf0', accent: '#24222c', tip: '#5a606c', beakColor: '#ec3b4f', feetColor: '#ec3b4f', comb: '#ec3b4f', eyeRing: '#24222c', tail: '#fffaf0' } },
          { name: 'Puffin', marks: ['face'], belly: 2.6, rows: { n: 0 }, head: { r: [14.4, 13.4, 13.6] }, eye: { ring: 5.2, size: 0.7 }, pantsPaint: 'belly',
            beak: { len: 13.5, w: 3.8, up: 7.4, down: 5.4, arch: 1.9, drop: 2.6, hook: 0, y: -2.6, smile: 1, tip: 0.55, tipPaint: 'comb' }, tail: { len: 17, tip: 0 }, wing: { len: 48, paint: [] },
            colors: { fur: '#2d2a3a', wing: '#2d2a3a', belly: '#fffaf0', accent: '#fffaf0', tip: '#2d2a3a', beakColor: '#5a6a86', feetColor: '#ff7a2e', comb: '#ff7a2e', eyeRing: '#ec3b4f', tail: '#2d2a3a' } }
        ]
      };
