      // -----------------------------------------------------------------------
      // Flexi Falcon: four birds of prey from one body (falcon, kestrel, bald eagle, owl)
      // -----------------------------------------------------------------------
      var WARDROBE = birdWardrobe();
      var SPECIES = {
        crests: ['None', 'Ear tufts', 'Brow tufts', 'Mohawk'],
        base: {
          hw: 0.96, hh: 0.98, hd: 1.04, muzzle: [5.4, 5, 5.5, 0.3], chub: 0.98, bib: 4, bibTop: 39, bibStep: 5.6, bibDepth: 2.4,
          eye: { x: 0.98, y: -0.2, size: 0.95, ring: 3.2 },
          beak: { scale: 1, len: 8.2, w: 4.6, h: 5.2, drop: 3.1, hook: 1.7, lower: 0.72, cere: 1.2, y: 0.2, gape: 2.2 },
          tail: { n: 5, len: 27, wid: 5, th: 1.6, spread: 0.26, pitch: 0.9, y: 37, fork: 0.2, tip: 0.3 },
          wing: { len: 33, rows: 4, h: 13, cover: 0.7, point: 0.5 },
          foot: { toes: 3, len: 12, r: 2.8, claw: 2.6, back: 1 },
          quill: 'beakColor', marks: ['cheek', 'breast', 'wingtip', 'wingedge', 'tailtip'], belly: 0,
          colors: { fur: '#6f87ad', wing: '#6f87ad', belly: '#ffd84d', accent: '#f0701e', tip: '#f0701e', beakColor: '#4a4d57', feetColor: '#f0701e', comb: '#f0701e', eyeRing: '#f0701e' }
        },
        kinds: [
          { name: 'Falcon' },
          { name: 'Kestrel', hh: 1.0, marks: ['cap', 'wingbars', 'tailtip'], belly: 4,
            beak: { len: 7.6, cere: 1.1 }, tail: { len: 29, tip: 0.22 },
            colors: { fur: '#c8643a', wing: '#c8643a', belly: '#f4d6a0', accent: '#8f9cb0', tip: '#2d2a3a', beakColor: '#4a4d57', feetColor: '#f4bd2c', comb: '#f4bd2c', eyeRing: '#f4bd2c' } },
          { name: 'Bald eagle', hw: 1.0, hh: 1.0, chub: 1.04, marks: ['hood', 'tailtip'], belly: 0, bib: 3,
            beak: { len: 10, w: 5.6, h: 6.4, drop: 3.2, hook: 1.8, cere: 0 }, tail: { len: 25, wid: 5.6, tip: 1.0, fork: 0 }, eye: { ring: 0, size: 0.85 }, wing: { len: 35, rows: 4, h: 14 },
            colors: { fur: '#4a3426', wing: '#4a3426', belly: '#4a3426', accent: '#fffaf0', tip: '#fffaf0', beakColor: '#f4bd2c', feetColor: '#f4bd2c', comb: '#f4bd2c', eyeRing: '#f4bd2c' } },
          { name: 'Owl', head: 0.96, hw: 1.08, hh: 0.98, hd: 1.0, muzzle: null, chub: 1.08, marks: ['disc', 'wingbars'], belly: 2, set: { crest: 1 },
            eye: { x: 0.8, y: 0.2, size: 1.28, ring: 4.2 }, beak: { len: 5.4, w: 3.2, h: 3.4, drop: 2, hook: 1.2, cere: 0, y: -1.4, lower: 0.7 },
            tail: { n: 5, len: 17, wid: 5.6, spread: 0.3, pitch: 0.8, y: 35, tip: 0 }, wing: { len: 26, rows: 3, h: 12, cover: 1 }, foot: { len: 9.5, r: 3.3, claw: 1.8 },
            colors: { fur: '#a9794b', wing: '#8f6038', belly: '#f4e6c8', accent: '#f4e6c8', tip: '#fffaf0', beakColor: '#4a4d57', feetColor: '#e0c9a0', comb: '#4a4d57', eyeRing: '#f4bd2c' } }
        ]
      };
