      figurePage({
        code: 'MM-078', title: 'Cat Sculptor', fileName: 'cat-sculptor', pet: 'cat', category: 'ANIMALS // PETS', build: buildCat, wardrobe: WARDROBE, paints: PAINTS,
        face: { mouth: 2 },
        params: [
          { group: 'Pose', key: 'pose', label: 'Pose', unit: '', min: 0, max: 3, step: 1, value: 0, options: ['Sitting', 'Loaf', 'Curled up', 'Standing'], first: true },
          select({}, 'Body', 'coat', 'Coat', COATS), select({ bib: 1 }, 'Body', 'bib', 'Bib', ['None', 'Fluffy', 'Heart', 'Long']),
          select({}, 'Ears', 'ears', 'Ears', EARS), dial({}, 'Ears', 'earSize', 'Ear size', 70, 130), select({ ruff: 1 }, 'Head', 'ruff', 'Cheek fluff', ['Off', 'On']), dial({ cheeks: 50 }, 'Head', 'cheeks', 'Cheeks', 0, 100), select({ whiskers: 1 }, 'Head', 'whiskers', 'Whiskers', ['None', 'Fur colour', 'White']),
          dial({}, 'Tail', 'tail', 'Tail length', 80, 115), dial({}, 'Tail', 'tailSize', 'Tail thickness', 80, 130), select({}, 'Tail', 'tailUp', 'Tail held', ['Down', 'Up']), select({}, 'Tail', 'tailTip', 'Tail tip', ['Rounded', 'Plume', 'Pompom', 'Heart'])
        ],
        dyes: [{ fur: 'Chick Yellow', mark: 'Tangerine', nose: 'Tangerine', bibColor: 'Tangerine', tipColor: 'Tangerine', iris: 'Chick Yellow' }, { fur: 'Peach', mark: 'Tangerine', nose: 'Bubblegum', bibColor: 'Cream', tipColor: 'Cream', iris: 'Mint' }, { fur: 'Silver', mark: 'Liquorice', nose: 'Bubblegum', bibColor: 'Cream', tipColor: 'Liquorice', iris: 'Gold' },
          { fur: 'Cream', mark: 'Cocoa', nose: 'Blush', bibColor: 'Cream', tipColor: 'Cocoa', iris: 'Sky' }, { fur: 'Liquorice', mark: 'Cream', nose: 'Blush', bibColor: 'Cream', tipColor: 'Cream', iris: 'Gold' }, { fur: 'Lilac', mark: 'Violet', nose: 'Bubblegum', bibColor: 'Cream', tipColor: 'Violet', iris: 'Mint' }],
        presets: [
          ['Default cat', {}],
          ['Chubby loaf', { pose: 1, chub: 112, coat: 1, bib: 0, mouth: 1, fur: 'Peach', mark: 'Tangerine', nose: 'Bubblegum', tipColor: 'Cream', iris: 'Mint' }],
          ['Sleeping curl', { pose: 2, eyes: 2, mouth: 1, coat: 2, bib: 0, fur: 'Cream', mark: 'Tangerine', nose: 'Blush', tipColor: 'Liquorice', iris: 'Cream' }],
          ['Kitten', { size: 75, headSize: 115, earSize: 85, eyeSize: 115, fur: 'Silver', nose: 'Bubblegum', bibColor: 'Cream', tipColor: 'Cream', iris: 'Sky' }],
          ['Siamese', { coat: 3, bib: 0, ruff: 0, chub: 92, mouth: 1, tailTip: 0, fur: 'Cream', mark: 'Cocoa', nose: 'Cocoa', tipColor: 'Cocoa', iris: 'Sky' }],
          ['Tuxedo', { pose: 3, tailUp: 1, coat: 4, bib: 3, mouth: 4, whiskers: 2, brows: 0, blush: 0, fur: 'Liquorice', mark: 'Cream', nose: 'Blush', bibColor: 'Cream', tipColor: 'Cream', iris: 'Gold' }],
          ['Candy cat', { coat: 5, tailTip: 3, bib: 2, mouth: 3, fur: 'Lilac', mark: 'Violet', nose: 'Bubblegum', bibColor: 'Cream', tipColor: 'Violet', iris: 'Mint' }]
        ],
        surprise: function (pick) { return { pose: pick([0, 0, 1, 2, 3]), coat: pick([0, 1, 1, 2, 3, 4, 5]), ears: pick([0, 0, 1, 2, 3]), bib: pick([0, 1, 1, 2, 3]), tailTip: pick([0, 1, 2, 3]), mouth: pick([1, 2, 2, 3, 4]) }; },
        parts: { tailTip: 'Tail tip', belly: 'Bib', marksLegs: 'Socks' }
      });
