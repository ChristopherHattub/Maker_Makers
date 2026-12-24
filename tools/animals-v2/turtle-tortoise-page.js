      figurePage({
        code: 'MM-082', title: 'Turtle & Tortoise', fileName: 'turtle-tortoise', pet: 'turtle', category: 'ANIMALS // WILDLIFE', build: buildTurtle, wardrobe: WARDROBE, paints: PAINTS, kinds: 'kind', face: { brows: 0 },
        params: [
          select({}, 'Turtle', 'kind', 'Kind', ['Turtle', 'Tortoise', 'Sea turtle'], { first: true }), select({}, 'Shell', 'dish', 'Shell', ['Solid', 'Open trinket dish (no back wear)'], { first: true }),
          dial({}, 'Shell', 'shellL', 'Shell length', 80, 130), dial({}, 'Shell', 'shellW', 'Shell width', 85, 130), dial({}, 'Shell', 'shellH', 'Shell height', 70, 140), select({ pattern: 1 }, 'Shell', 'pattern', 'Shell pattern', ['Plain', 'Plates', 'Dots', 'Hearts', 'Swirl']),
          { group: 'Head', key: 'neckUp', label: 'Neck height', unit: ' mm', min: 0, max: 16, step: 1, value: 6 }, select({}, 'Body', 'spots', 'Skin spots', ['Off', 'On']), dial({}, 'Tail', 'tail', 'Tail length', 60, 170)
        ],
        dyes: [{}, { fur: 'Mint', shell: 'Teal', mark: 'Mint', rim: 'Cream' }, { fur: 'Peach', shell: 'Tangerine', mark: 'Butter', rim: 'Cream' }, { fur: 'Lilac', shell: 'Violet', mark: 'Bubblegum', rim: 'Cream' }, { fur: 'Blush', shell: 'Cherry', mark: 'Bubblegum', rim: 'Cream' }, { fur: 'Sky', shell: 'Blueberry', mark: 'Butter', rim: 'Cream' }],
        presets: [['Default turtle', {}], ['Tall tortoise', { kind: 1, neckUp: 14 }], ['Sea turtle', { kind: 2, spots: 1 }], ['Baby turtle', { size: 70, headSize: 116, eyeSize: 114, mouth: 2, fur: 'Mint', shell: 'Teal', mark: 'Butter', rim: 'Butter' }], ['Trinket dish', { dish: 1, shellW: 112, shellL: 112 }], ['Big trinket dish', { dish: 1, size: 140, shellW: 125, shellL: 125, kind: 1 }], ['Love turtle', { pattern: 3, fur: 'Blush', shell: 'Bubblegum', mark: 'Cherry', rim: 'Cream', spot: 'Bubblegum', spots: 1 }], ['Snoozing tortoise', { kind: 1, eyes: 2, neckUp: 0, pattern: 4 }]],
        surprise: function (pick) { return { kind: pick([0, 0, 1, 2]), pattern: pick([1, 1, 2, 3, 4]), spots: pick([0, 1]), neckUp: pick([2, 6, 12]), dish: 0 }; },
        parts: { shell: 'Shell', rim: 'Shell rim', marks: 'Shell pattern', marksLegs: 'Leg spots' }, shots: { looks: [0, 30, 100, 0], hat: [0, 46, 66, 14], eyewear: [0, 34, 52, 16], neck: [0, 20, 52, 14], saddle: [0, 22, 84, -14, [-130, 110, 190]] }
      });
