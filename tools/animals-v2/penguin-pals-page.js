      figurePage({
        code: 'MM-084', title: 'Penguin Pals', fileName: 'penguin-pals', pet: 'penguin', category: 'ANIMALS // BIRDS', build: buildPenguin, wardrobe: WARDROBE, paints: PAINTS, kinds: 'kind', without: ['mouth'], face: { brows: 0 },
        params: [
          select({}, 'Penguin', 'kind', 'Kind', ['Little blue', 'Emperor', 'Rockhopper', 'Sky fairy'], { first: true }), select({ pal: 1 }, 'Penguin', 'pal', 'Chick', ['No chick', 'With chick'], { first: true }),
          select({}, 'Wings', 'flipperPose', 'Flippers', ['By the side', 'Waving', 'Both up', 'Held out']), dial({}, 'Wings', 'flipper', 'Flipper size', 75, 120)
        ],
        dyes: [{}, { fur: 'Liquorice' }, { fur: 'Grape', chick: 'Lilac' }, { fur: 'Teal', chick: 'Mint' }, { fur: 'Bubblegum', chick: 'Blush' }, { fur: 'Cocoa', chick: 'Peach' }],
        presets: [['Default penguin', {}], ['Emperor and chick', { kind: 1 }], ['Rockhopper', { kind: 2, pal: 0, flipperPose: 3 }], ['Waving penguin', { flipperPose: 1, pal: 0 }], ['Hooray penguin', { flipperPose: 2, kind: 3, chick: 'Butter' }], ['Sleepy pair', { eyes: 2, fur: 'Grape', chick: 'Lilac' }], ['Bubblegum penguin', { fur: 'Bubblegum', chick: 'Blush', mark: 'Cherry', pal: 0, chub: 112 }]],
        surprise: function (pick) { return { kind: pick([0, 0, 1, 2, 3]), pal: pick([0, 1]), flipperPose: pick([0, 1, 2, 3]) }; },
        parts: { wingL: 'Left flipper', wingR: 'Right flipper', disc: 'Face', beak: 'Beak', feet: 'Feet', rear: 'Tail', crest: 'Crest', marks: 'Neck patch', chick: 'Chick', chickFace: 'Chick face', chickBeak: 'Chick beak', chickFeet: 'Chick feet', eyes2: 'Chick left eye', eyes3: 'Chick right eye', shine2: 'Chick left sparkle', shine3: 'Chick right sparkle' },
        shots: { hat: [0, 68, 76] }
      });
