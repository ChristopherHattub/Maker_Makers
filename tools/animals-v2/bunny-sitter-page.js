      figurePage({
        code: 'MM-126', title: 'Bunny & Hare Sitter', fileName: 'bunny-sitter', pet: 'bunny', category: 'ANIMALS // CUDDLY', build: buildBunny, wardrobe: WARDROBE, paints: PAINTS, kinds: 'species', cards: true, face: { brows: 0 },
        params: [
          select({}, 'Bunny', 'species', 'Animal', ['Cottontail', 'Lop bunny', 'Hare', 'Lionhead'], { first: true }), select({}, 'Bunny', 'pose', 'Pose', ['Sitting', 'Loaf', 'Standing tall', 'On all fours', 'Asleep'], { first: true }),
          select({}, 'Bunny', 'treat', 'Treat', ['None', 'Carrot', 'Egg basket', 'Clover'], { first: true }),
          select({}, 'Ears', 'ears', 'Ears', ['Upright', 'Lop', 'One flopped', 'Spread', 'Swept back']), dial({}, 'Ears', 'earLen', 'Ear length', 65, 135), select({}, 'Ears', 'tips', 'Dark ear tips', ['Off', 'On']),
          { group: 'Head', key: 'snout', label: 'Muzzle length', unit: '%', min: 0, max: 100, step: 5, value: 30 }, select({}, 'Head', 'mane', 'Fluffy mane', ['Off', 'On']), select({ teeth: 1 }, 'Head', 'teeth', 'Front teeth', ['Off', 'On']),
          select({}, 'Body', 'marks', 'Markings', ['None', 'Dutch', 'Spots', 'Dark points']), select({ bib: 1 }, 'Body', 'bib', 'Tummy patch', ['Off', 'On']), dial({}, 'Legs', 'legs', 'Leg length (on all fours)', 50, 150),
          select({}, 'Tail', 'tailStyle', 'Tail', ['Cotton ball', 'Fluffy', 'Perky']), dial({}, 'Tail', 'tail', 'Tail size', 70, 130)
        ],
        dyes: [{}, { fur: 'Cream', mark: 'Silver', pads: 'Bubblegum', iris: 'Bubblegum' }, { fur: 'Cocoa', mark: 'Espresso', iris: 'Gold' }, { fur: 'Lilac', mark: 'Violet', pads: 'Bubblegum' }, { fur: 'Bubblegum', mark: 'Orchid', pads: 'Cream' }, { fur: 'Sky', mark: 'Blueberry', pads: 'Blush' }, { fur: 'Liquorice', mark: 'Slate', pads: 'Blush', iris: 'Gold' }, { fur: 'Mint', mark: 'Teal', pads: 'Blush' }],
        presets: [['Default bunny', {}], ['Lop with a carrot', { species: 1, ears: 1, treat: 1 }], ['Standing hare', { species: 2, pose: 2, tips: 1, snout: 80, earLen: 110 }], ['Lionhead', { species: 3, mane: 1, pose: 1 }], ['Dutch bunny', { marks: 1, fur: 'Cream', mark: 'Liquorice', ears: 0, treat: 3 }], ['Bunny loaf', { pose: 1, eyes: 1, ears: 4, fur: 'Butter' }], ['Easter bunny', { treat: 2, fur: 'Cream', pads: 'Bubblegum', neck: 2, neckColor: 8 }],
          ['Baby bunny', { size: 72, headSize: 116, eyeSize: 114, earLen: 80, tail: 125, fur: 'Lilac', mark: 'Violet' }], ['Sleepy bunny', { pose: 4, eyes: 2, ears: 1, marks: 2, fur: 'Cream', mark: 'Cocoa' }], ['Alert hare', { species: 2, pose: 3, ears: 3, tips: 1, snout: 80 }]],
        surprise: function (pick) { var s = pick([0, 0, 1, 2, 3]); return { species: s, pose: pick([0, 0, 1, 2, 3]), ears: s === 1 ? 1 : pick([0, 0, 2, 3, 4]), mane: s === 3 ? 1 : 0, treat: pick([0, 1, 2, 3]), marks: pick([0, 0, 1, 2, 3]), tips: pick([0, 0, 1]), tailStyle: pick([0, 0, 1, 2]) }; },
        parts: { ears: 'Ears', muzzle: 'Muzzle', puff: 'Tail', mane: 'Mane', teeth: 'Front teeth', marksEars: 'Ear tips', treat: 'Treat', treatLeaf: 'Treat leaves or basket' },
        cardShots: { pose: [0, 42, 116], species: [0, 42, 116], ears: [0, 62, 84], tips: [0, 66, 76], treat: [0, 34, 104], tailStyle: [0, 18, 76, -16, [-190, 60, -140]], marks: [0, 40, 108], mane: [0, 58, 84], teeth: [2, 54, 44], bib: [0, 30, 70] }, cardBase: { mane: { species: 3 }, tips: { species: 2 } }
      });
