      // -----------------------------------------------------------------------
      // Flexi Seagull: four webbed-footed shore birds from one body (herring gull, black-headed gull, tern, puffin)
      // -----------------------------------------------------------------------
      var WARDROBE = birdWardrobe();
      var SPECIES = {
        crests: ['None', 'Crest', 'Mohawk'],
        base: {
          hw: 1.0, hd: 1.02, chub: 1.04, bib: 1, bibTop: 33, bibStep: 6, bibDepth: 1.8,
          eye: { x: 1.0, y: 0, size: 1.12, ring: 0 },
          beak: { len: 10.5, w: 5.4, h: 4.5, drop: 1.9, hook: 1.0, lower: 0.86, y: 0, gape: 2.2 },
          tail: { n: 5, len: 18, wid: 5, th: 1.6, spread: 0.32, pitch: 0.8, y: 35, fork: 0, tip: 0.3 },
          wing: { len: 25, rows: 3, h: 12, cover: 0.9, point: 0.4 },
          foot: { toes: 3, len: 11.5, r: 1.9, claw: 0.4, web: 1, back: 0 },
          marks: ['wingtip', 'tailtip'], belly: 0,
          colors: { fur: '#fffaf0', wing: '#9aa0ad', belly: '#fffaf0', accent: '#9aa0ad', tip: '#2d2a3a', beakColor: '#ff9232', feetColor: '#f0701e', comb: '#ec3b4f', eyeRing: '#f4bd2c' }
        },
        kinds: [
          { name: 'Herring gull' },
          { name: 'Black-headed gull', marks: ['hood', 'wingtip'], beak: { len: 10, h: 4, w: 4.6, hook: 0.5 }, tail: { tip: 0 },
            colors: { fur: '#fffaf0', wing: '#c3cad6', belly: '#fffaf0', accent: '#4a3128', tip: '#2d2a3a', beakColor: '#ec3b4f', feetColor: '#ec3b4f', comb: '#ec3b4f', eyeRing: '#f4bd2c' } },
          { name: 'Arctic tern', hw: 0.96, hd: 1.0, chub: 0.94, marks: ['cap', 'tailtip'], beak: { len: 12.5, w: 3.8, h: 3.4, drop: 0.6, hook: 0, lower: 0.92 },
            tail: { n: 5, len: 26, wid: 3.6, spread: 0.3, pitch: 0.6, fork: 1.2, tip: 0 }, wing: { len: 33, rows: 3, h: 12, cover: 0.6, point: 0.9 }, foot: { len: 9, r: 1.6 },
            colors: { fur: '#fffaf0', wing: '#c3cad6', belly: '#fffaf0', accent: '#24222c', tip: '#24222c', beakColor: '#ec3b4f', feetColor: '#ec3b4f', comb: '#ec3b4f', eyeRing: '#24222c' } },
          { name: 'Puffin', chub: 1.1, hd: 1.06, bib: 0, marks: ['cheek', 'hood'], belly: 2, set: { chub: 108 },
            beak: { len: 12, w: 7.2, h: 7.4, drop: 2.2, hook: 0.2, lower: 0.9, y: -0.6, flat: 0.55 }, eye: { size: 0.9, ring: 3.2 }, tail: { n: 4, len: 13, wid: 5, spread: 0.3, tip: 0 }, wing: { len: 21, rows: 3, h: 12, cover: 1.1, point: 0.1 }, foot: { len: 10.5 },
            colors: { fur: '#fffaf0', wing: '#2d2a3a', belly: '#fffaf0', accent: '#2d2a3a', tip: '#2d2a3a', beakColor: '#ff7a2e', feetColor: '#ff7a2e', comb: '#f4bd2c', eyeRing: '#ec3b4f' } }
        ]
      };
