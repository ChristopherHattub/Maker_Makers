      // -----------------------------------------------------------------------
      // Flexi Pigeon: five pigeons and doves from one body (pigeon, street pigeon, white dove, fantail, pouter)
      // -----------------------------------------------------------------------
      var WARDROBE = birdWardrobe();
      var SPECIES = {
        crests: ['None', 'Crest', 'Plume', 'Pompom'],
        base: {
          hw: 0.95, hh: 0.96, hd: 1.0, chub: 1.04, bib: 4, bibTop: 36, bibStep: 5.4, bibDepth: 2.1,
          eye: { x: 1.1, y: 0, size: 1.0, ring: 0 },
          beak: { len: 6.4, w: 3.8, h: 3.3, drop: 1.0, hook: 0.3, lower: 0.82, cere: 1.7, y: 0.3, gape: 1.8 },
          tail: { n: 5, len: 25, wid: 5.6, th: 1.6, spread: 0.3, pitch: 0.8, y: 36, fork: 0.1, tip: 0.25 },
          wing: { len: 28, rows: 4, h: 12, cover: 0.9, point: 0.2 },
          foot: { toes: 3, len: 10.5, r: 2.2, claw: 1.1, back: 1 },
          marks: ['collar', 'wingbars'], belly: 0,
          colors: { fur: '#fffaf0', wing: '#aab0ba', belly: '#fffaf0', accent: '#ffe066', tip: '#fffaf0', beakColor: '#ff9232', feetColor: '#f0701e', comb: '#ffc2d6', eyeRing: '#f0701e' }
        },
        kinds: [
          { name: 'Pigeon' },
          { name: 'Street pigeon', chub: 1.0, marks: ['collar', 'wingbars', 'tailtip'], tail: { tip: 0.3 },
            colors: { fur: '#7b8494', wing: '#a7aebb', belly: '#8d96a6', accent: '#6fae8a', tip: '#2d2a3a', beakColor: '#4a4d57', feetColor: '#d94f6b', comb: '#e8eef5', eyeRing: '#f0701e' } },
          { name: 'White dove', chub: 1.0, marks: [], bib: 2, tail: { n: 7, len: 27, wid: 5.4, spread: 0.46, pitch: 0.8, tip: 0 }, wing: { len: 30, rows: 4, h: 13, cover: 1.0 }, eye: { size: 1.08 },
            colors: { fur: '#fffaf0', wing: '#fffaf0', belly: '#fffaf0', accent: '#fffaf0', tip: '#fffaf0', beakColor: '#ffb38a', feetColor: '#ff8fa8', comb: '#ffc2d6', eyeRing: '#ffb38a' } },
          { name: 'Fantail', chub: 1.06, marks: [], bib: 3, bibDepth: 2.6, tail: { n: 9, len: 30, wid: 6, spread: 0.95, pitch: 0.9, up: true, y: 30, fork: -0.2, tip: 0 }, wing: { len: 24, rows: 4, h: 12 },
            colors: { fur: '#fffaf0', wing: '#fffaf0', belly: '#fffaf0', accent: '#fffaf0', tip: '#fffaf0', beakColor: '#ffb38a', feetColor: '#ff8fa8', comb: '#ffc2d6', eyeRing: '#ffb38a' } },
          { name: 'Pouter', chub: 1.14, bib: 4, bibTop: 40, bibStep: 5.2, bibDepth: 3.4, hw: 0.9, hh: 0.92, set: { fluff: 100 }, wing: { len: 25, rows: 3, h: 12, cover: 1.1 }, beak: { len: 5.6 },
            colors: { fur: '#fffaf0', wing: '#c3a07a', belly: '#fffaf0', accent: '#c3a07a', tip: '#fffaf0', beakColor: '#4a4d57', feetColor: '#f0701e', comb: '#e8eef5', eyeRing: '#f0701e' } }
        ]
      };
