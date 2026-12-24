      figurePage({
        code: 'MM-088', title: 'Elephant Builder', fileName: 'elephant-builder', pet: 'elephant', category: 'ANIMALS // WILDLIFE', build: buildElephant, wardrobe: WARDROBE, paints: PAINTS, kinds: 'kind', without: ['mouth'],
        params: [
          { group: 'Elephant', key: 'kind', label: 'Kind', unit: '', min: 0, max: 1, step: 1, value: 0, options: ['Elephant', 'Woolly mammoth'], first: true }, { group: 'Elephant', key: 'pose', label: 'Pose', unit: '', min: 0, max: 2, step: 1, value: 0, options: ['Standing', 'Sitting', 'Lying down'], first: true },
          dial({}, 'Legs', 'legs', 'Leg thickness', 85, 118), select({}, 'Body', 'marks', 'Markings', ['None', 'Spots', 'Hearts', 'Festival']),
          dial({}, 'Ears', 'ears', 'Ear size', 70, 118), select({ trunk: 1 }, 'Head', 'trunk', 'Trunk', ['Resting on the bed', 'Raised', 'Curled']), dial({}, 'Head', 'trunkW', 'Trunk thickness', 80, 125), dial({ tusks: 60 }, 'Head', 'tusks', 'Tusks', 0, 150)
        ],
        dyes: [{}, { fur: 'Sky', ear: 'Sky', lining: 'Blush', mark: 'Blueberry' }, { fur: 'Blush', ear: 'Bubblegum', lining: 'Cream', mark: 'Cherry' }, { fur: 'Lilac', ear: 'Lilac', lining: 'Bubblegum', mark: 'Violet' }, { fur: 'Mint', ear: 'Teal', lining: 'Butter', mark: 'Teal' }],
        presets: [['Default elephant', {}], ['Happy trunk-up', { trunk: 1, marks: 2, fur: 'Sky', ear: 'Sky', mark: 'Bubblegum' }], ['Baby elephant', { size: 75, headSize: 115, tusks: 0, trunk: 2, pose: 1 }], ['Big tusker', { trunk: 0, tusks: 140, ears: 112, chub: 110 }], ['Woolly mammoth', { kind: 1, trunk: 0, tusks: 140 }], ['Festival elephant', { marks: 3, fur: 'Silver', mark: 'Cherry', lining: 'Gold', nail: 'Gold' }], ['Sleepy elephant', { pose: 2, eyes: 2, trunk: 0, tusks: 0, fur: 'Lilac', ear: 'Lilac' }]],
        surprise: function (pick) { return { pose: pick([0, 0, 1, 2]), trunk: pick([0, 1, 1, 2]), marks: pick([0, 0, 1, 2, 3]), tusks: pick([0, 60, 100]) }; },
        parts: { ears: 'Ears', trunk: 'Trunk', tusks: 'Tusks', tailTip: 'Tail tuft' }
      });
