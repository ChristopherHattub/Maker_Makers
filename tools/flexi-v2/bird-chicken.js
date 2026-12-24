      // -----------------------------------------------------------------------
      // Flexi Chicken: four grown hens and roosters from one body (hen, rooster, silkie, speckled hen)
      // -----------------------------------------------------------------------
      var WARDROBE = birdWardrobe();
      var SPECIES = {
        crests: ['None', 'Comb', 'Big comb', 'Rose comb', 'Pompom', 'Mohawk'],
        base: {
          hd: 1.0, chub: 1.06, bib: 2, bibTop: 35, bibStep: 6, bibDepth: 2.1,
          eye: { x: 1.0, y: 0, size: 1.05, ring: 0 },
          beak: { len: 6.8, w: 4.8, h: 3.6, drop: 1.0, hook: 0.2, lower: 0.78, y: -0.4, gape: 2.2 },
          tail: { n: 5, len: 31, wid: 7.4, th: 1.7, spread: 0.62, pitch: 0.95, up: true, y: 31, fork: 0, tip: 0 },
          wing: { len: 15, rows: 3, h: 11, cover: 1.15, point: 0 },
          foot: { toes: 3, len: 11, r: 2.5, claw: 1.0, back: 1 },
          marks: [], wattle: 1, belly: 0, 
          colors: { fur: '#ffd84d', wing: '#f6c63a', belly: '#fff0a8', accent: '#ec3b4f', tip: '#ec3b4f', beakColor: '#ff9232', feetColor: '#f0701e', comb: '#ec3b4f', eyeRing: '#f4bd2c' }
        },
        kinds: [
          { name: 'Hen', set: { crest: 1 } },
          { name: 'Rooster', hh: 1.04, chub: 1.1, bib: 3, bibDepth: 2.4, set: { crest: 2 }, wattle: 1.5, beak: { len: 7.6, h: 3.9 },
            tail: { n: 7, len: 38, wid: 5.6, spread: 0.7, pitch: 1.05, fork: -0.5, tip: 0.35 }, wing: { len: 18, rows: 3, h: 12 }, marks: ['wingedge', 'tailtip'], foot: { len: 12.5, r: 2.8, claw: 1.6 },
            colors: { fur: '#e3702a', wing: '#9a4a24', belly: '#f4a030', accent: '#f4bd2c', tip: '#1f6f5a', beakColor: '#f4bd2c', feetColor: '#f4bd2c', comb: '#d62f3f', eyeRing: '#ec3b4f' } },
          { name: 'Silkie', hw: 1.06, hh: 1.04, chub: 1.16, bib: 3, bibDepth: 2.8, wattle: 0, set: { crest: 4, fluff: 100 }, beak: { len: 6, h: 3.4, w: 4.2 }, eye: { size: 0.9 },
            tail: { n: 5, len: 20, wid: 6.6, spread: 0.7, pitch: 0.8 }, wing: { len: 13, rows: 3, h: 11, cover: 1.25 }, foot: { len: 9.5, r: 3.0, claw: 0.6 },
            colors: { fur: '#fffaf0', wing: '#f4efe4', belly: '#fffaf0', accent: '#2d2a3a', tip: '#ec3b4f', beakColor: '#4a4d57', feetColor: '#4a4d57', comb: '#8a5be0', eyeRing: '#2d2a3a' } },
          { name: 'Speckled hen', set: { crest: 3 }, wattle: 0.8, marks: ['wingbars', 'collar'], bib: 3,
            colors: { fur: '#a8683e', wing: '#8a4f2c', belly: '#c88a58', accent: '#fff0a8', tip: '#fff0a8', beakColor: '#f4bd2c', feetColor: '#f4bd2c', comb: '#d62f3f', eyeRing: '#f4bd2c' } }
        ]
      };
