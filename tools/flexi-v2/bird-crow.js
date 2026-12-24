      // -----------------------------------------------------------------------
      // Flexi Crow & Raven: five dress-up corvids from one body (crow, raven, jackdaw, magpie, jay)
      // -----------------------------------------------------------------------
      var WARDROBE = birdWardrobe();
      var SPECIES = {
        crests: ['None', 'Plume', 'Brow tufts', 'Mohawk'],
        base: {
          hw: 0.93, hh: 0.93, hd: 1.08, muzzle: [6.4, 6, 7, 0.6], chub: 0.97, bib: 5, bibTop: 38, bibStep: 5.2, bibDepth: 2.2,
          eye: { x: 1.22, y: -0.6, size: 0.76, ring: 3.6 },
          beak: { len: 14, w: 5.4, h: 5.4, drop: 2.6, hook: 0.7, lower: 0.82, y: 0.6, gape: 2.4 },
          tail: { n: 5, len: 30, wid: 5.2, th: 1.7, spread: 0.36, pitch: 0.75, y: 36, fork: 0.3, tip: 0 },
          wing: { len: 30, rows: 4, h: 13, cover: 0.6, point: 0.3 },
          foot: { toes: 3, len: 11.5, r: 2.4, claw: 1.8, back: 1 },
          marks: ['wingedge'], belly: 0,
          colors: { fur: '#3b3d45', wing: '#4a4d57', belly: '#3b3d45', accent: '#f0a030', tip: '#4a4d57', beakColor: '#6b6f7b', feetColor: '#4a4d57', comb: '#f4a030', eyeRing: '#f4bd2c' }
        },
        kinds: [
          { name: 'Crow', beak: { w: 5.6 } },
          { name: 'Raven', hd: 1.16, bib: 5, bibTop: 41, bibDepth: 2.8, chub: 1.02, muzzle: [7.4, 6.8, 7.6, 0.6],
            beak: { len: 16.5, w: 6.4, h: 6.4, drop: 3.1, hook: 1.0, y: 0.8 }, tail: { len: 33, wid: 5.6, fork: -0.5 }, wing: { len: 33, rows: 4 }, marks: [],
            colors: { fur: '#2a2733', wing: '#2e2a3d', belly: '#2a2733', accent: '#f0a030', tip: '#3a3550', beakColor: '#2d2a3a', feetColor: '#2d2a3a', comb: '#2d2a3a', eyeRing: '#f4a030' } },
          { name: 'Jackdaw', hd: 1.0, hw: 1.04, bib: 2, muzzle: [5.4, 5, 5.2, 0.4], chub: 0.94,
            eye: { size: 0.98, ring: 3.6 }, beak: { len: 8.6, w: 4.2, h: 4.3, drop: 1.6, hook: 0.3, y: 0.4 }, tail: { n: 5, len: 20, fork: 0.5 }, wing: { len: 20, rows: 3 }, marks: ['cheek', 'hood'],
            colors: { fur: '#33363f', wing: '#3b3e48', belly: '#33363f', accent: '#a8b2c0', tip: '#3b3e48', beakColor: '#2f323a', feetColor: '#2f323a', comb: '#2f323a', eyeRing: '#e8f0f8' } },
          { name: 'Magpie', hd: 1.05, bib: 2, belly: 3, chub: 0.95, beak: { len: 11, w: 4.2, h: 4.4, drop: 1.8, hook: 0.4 },
            tail: { n: 5, len: 40, wid: 4.2, spread: 0.2, pitch: 0.55, y: 36, fork: -0.3, tip: 0.35 }, wing: { len: 26, rows: 4, point: 0.6 }, marks: ['wingtip'],
            colors: { fur: '#24222c', wing: '#2a5a9a', belly: '#fffaf0', accent: '#fffaf0', tip: '#fffaf0', beakColor: '#24222c', feetColor: '#24222c', comb: '#24222c', eyeRing: '#6b4a2a' } },
          { name: 'Blue jay', hd: 1.05, chub: 1.0, bib: 2, belly: 2, set: { crest: 1 },
            beak: { len: 10.5, w: 4.4, h: 4.4, drop: 1.4, hook: 0.2 }, eye: { ring: 3.4 }, tail: { n: 5, len: 30, spread: 0.3, pitch: 0.7, fork: 0.2, tip: 0.3 }, wing: { len: 22, rows: 4 }, marks: ['collar', 'wingbars', 'tailtip'],
            colors: { fur: '#4f7fd0', wing: '#3f6fe0', belly: '#f4f6fa', accent: '#24222c', tip: '#fffaf0', beakColor: '#24222c', feetColor: '#4a4d57', comb: '#24222c', eyeRing: '#24222c' } }
        ]
      };
