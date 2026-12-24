      figurePage({
        code: 'MM-124', title: 'Bear Builder', fileName: 'bear-builder', pet: 'bear', category: 'ANIMALS // CUDDLY', build: buildBear, wardrobe: WARDROBE, paints: PAINTS, kinds: 'species',
        params: [
          { group: 'Bear', key: 'species', label: 'Bear', unit: '', min: 0, max: 3, step: 1, value: 0, options: ['Brown', 'Polar', 'Panda', 'Koala'], first: true },
          { group: 'Bear', key: 'pose', label: 'Pose', unit: '', min: 0, max: 4, step: 1, value: 0, options: ['Sitting', 'Standing', 'Waving', 'On all fours', 'Asleep'], first: true },
          select({ patch: 1 }, 'Body', 'patch', 'Tummy patch', ['None', 'Oval', 'Heart', 'Round']), dial({}, 'Body', 'patchSize', 'Patch size', 60, 120),
          dial({}, 'Head', 'snout', 'Snout', 70, 130), select({}, 'Ears', 'ears', 'Ears', ['Round', 'Small', 'Big fluffy', 'Pointy']), dial({}, 'Ears', 'earSize', 'Ear size', 70, 130)
        ],
        dyes: [{}, { fur: 'Peach', mark: 'Peach', belly: 'Cream', pads: 'Bubblegum' }, { fur: 'Gold', mark: 'Gold', belly: 'Butter', pads: 'Peach' }, { fur: 'Bubblegum', mark: 'Bubblegum', belly: 'Cream', pads: 'Cherry' }, { fur: 'Lilac', mark: 'Violet', belly: 'Cream', pads: 'Bubblegum' }, { fur: 'Sky', mark: 'Blueberry', belly: 'Cream', pads: 'Blush' }],
        presets: [['Default brown bear', {}], ['Polar bear', { species: 1, pose: 3, patch: 0, ears: 1 }], ['Panda', { species: 2 }], ['Koala', { species: 3 }], ['Standing bear', { pose: 1, patch: 2, fur: 'Gold', mark: 'Gold', belly: 'Butter', iris: 'Gold' }], ['Waving bear', { pose: 2, patch: 2, mouth: 2 }], ['Bear on all fours', { pose: 3, patch: 0 }],
          ['Sleepy cub', { pose: 4, eyes: 2, size: 80, headSize: 112, fur: 'Peach', mark: 'Peach', belly: 'Cream', iris: 'Peach' }], ['Bubblegum bear', { patch: 2, ears: 2, mouth: 3, fur: 'Bubblegum', mark: 'Bubblegum', belly: 'Cream', pads: 'Cherry', iris: 'Bubblegum' }]],
        surprise: function (pick) { return { species: pick([0, 0, 1, 2, 3]), pose: pick([0, 0, 1, 2, 3]), patch: pick([1, 1, 2, 3]) }; },
        parts: { ears: 'Ears', muzzle: 'Muzzle' }
      });
