      figurePage({
        code: 'MM-125', title: 'Frog & Toad', fileName: 'frog-toad', pet: 'frog', category: 'ANIMALS // POND', build: buildFrog, wardrobe: WARDROBE, paints: PAINTS, kinds: 'species', cards: true, without: ['brows'],
        params: [
          select({}, 'Frog', 'species', 'Kind', ['Tree frog', 'Bullfrog', 'Toad', 'Dart frog'], { first: true }), select({}, 'Frog', 'pose', 'Pose', ['Sitting', 'Meditating', 'Standing', 'Waving', 'Belly flop'], { first: true }),
          select({}, 'Frog', 'stand', 'Sits on', ['Nothing', 'Lily pad', 'Pad and lotus', 'Stone'], { first: true }), select({}, 'Frog', 'fly', 'Fly', ['None', 'On its nose', 'On its tongue'], { first: true }),
          dial({}, 'Frog', 'tongue', 'Tongue length', 80, 130, { showIf: function (p) { return p.fly === 2; } }),
          dial({}, 'Head', 'headWide', 'Head width', 88, 112), dial({}, 'Head', 'bulge', 'Eyes stick out', 60, 130), { group: 'Head', key: 'throat', label: 'Puffed-up throat', unit: '%', min: 0, max: 130, step: 5, value: 0 },
          select({}, 'Body', 'marks', 'Markings', ['None', 'Spots', 'Back stripe', 'Dark back', 'Striped legs']), { group: 'Body', key: 'warts', label: 'Warts', unit: '', min: 0, max: 24, step: 1, value: 0 }, dial({}, 'Legs', 'legs', 'Leg size', 85, 115)
        ],
        dyes: [{}, { fur: 'Leaf', limb: 'Lime', mark: 'Teal' }, { fur: 'Tangerine', limb: 'Cherry', mark: 'Liquorice', belly: 'Butter' }, { fur: 'Bubblegum', limb: 'Orchid', mark: 'Orchid', iris: 'Cream' }, { fur: 'Mint', limb: 'Teal', mark: 'Teal', iris: 'Gold' }, { fur: 'Chick Yellow', limb: 'Liquorice', mark: 'Liquorice', belly: 'Butter' }, { fur: 'Lilac', limb: 'Violet', mark: 'Violet', iris: 'Butter' }],
        presets: [['Default tree frog', {}], ['Bullfrog on a lily pad', { species: 1, stand: 1, throat: 100, headWide: 110, marks: 1 }], ['Warty toad', { species: 2, warts: 20, stand: 3, marks: 0, bulge: 80 }], ['Dart frog', { species: 3, marks: 1 }], ['Fly catcher', { fly: 2, mouth: 2, stand: 1 }], ['Zen frog', { pose: 1, eyes: 2, stand: 2 }], ['Waving frog', { pose: 3, mouth: 2, fur: 'Mint', limb: 'Teal' }],
          ['Belly flop', { species: 1, pose: 4, eyes: 1, stand: 1, fur: 'Lime', marks: 2 }], ['Froglet', { size: 70, headSize: 114, eyeSize: 114, fly: 1, fur: 'Bubblegum', limb: 'Orchid', iris: 'Cream' }]],
        surprise: function (pick) { var s = pick([0, 0, 1, 2, 3]); return { species: s, pose: pick([0, 0, 1, 2, 3, 4]), stand: pick([0, 1, 2, 3]), fly: pick([0, 0, 1, 2]), warts: s === 2 ? 18 : 0, throat: s === 1 ? pick([0, 100]) : 0, marks: pick([0, 1, 2, 3, 4]) }; },
        parts: { throat: 'Throat', jaw: 'Jaw', stand: 'Lily pad or stone', lotus: 'Lotus', lotusHeart: 'Lotus heart', warts: 'Warts', wartsHead: 'Head warts', fly: 'Fly', flyWings: 'Fly wings', longTongue: 'Long tongue' },
        shots: { looks: [0, 34, 102], hat: [0, 50, 76], eyewear: [0, 40, 62], neck: [0, 26, 60], saddle: [0, 24, 84, -10, [-150, 110, -170]], hold: [10, 26, 80] },
        cardShots: { fly: [2, 40, 84], stand: [0, 26, 96], marks: [0, 26, 84, 0, [-150, 150, 90]] }
      });
