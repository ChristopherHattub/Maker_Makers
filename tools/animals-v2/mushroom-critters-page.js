      figurePage({
        code: 'MM-086', title: 'Mushroom Critters', fileName: 'mushroom-critters', pet: 'critter', category: 'ANIMALS // WOODLAND', build: buildCritter, wardrobe: WARDROBE, paints: PAINTS, kinds: 'species', face: { brows: 0 },
        params: [
          select({}, 'Critter', 'species', 'Critter', ['Mushroom gnome', 'Frog', 'Snail', 'Hedgehog'], { first: true }), select({}, 'Critter', 'capOn', 'Mushroom hat', ['Only the gnome', 'On frog and hedgehog too'], { first: true, showIf: function (p) { return p.species === 1 || p.species === 3; } }),
          dial({}, 'Cap and shell', 'capSize', 'Cap or shell size', 80, 120), dial({}, 'Cap and shell', 'capTall', 'Cap height', 70, 150), { group: 'Cap and shell', key: 'spots', label: 'Cap spots', unit: '', min: 0, max: 14, step: 1, value: 9 }
        ],
        dyes: [{}, { cap: 'Grape', spot: 'Lilac' }, { cap: 'Teal', spot: 'Butter' }, { cap: 'Tangerine', spot: 'Cream' }, { cap: 'Bubblegum', spot: 'Cream' }, { cap: 'Leaf', spot: 'Lime' }],
        presets: [['Default mushroom gnome', {}], ['Tiny toadstool', { size: 70, headSize: 112, capTall: 140, spots: 12, cap: 'Bubblegum', eyeSize: 114 }], ['Frog', { species: 1 }], ['Toadstool frog', { species: 1, capOn: 1, mouth: 2 }], ['Snail', { species: 2 }], ['Berry snail', { species: 2, cap: 'Bubblegum', spot: 'Cherry', fur: 'Cream', mouth: 3 }], ['Hedgehog', { species: 3 }], ['Night mushroom', { eyes: 2, fur: 'Lilac', cap: 'Blueberry', spot: 'Sky', belly: 'Cream', limb: 'Lilac' }]],
        surprise: function (pick) { return { species: pick([0, 0, 1, 2, 3]), capOn: pick([0, 1]), spots: pick([6, 9, 12]), capTall: pick([80, 100, 130]) }; },
        parts: { cap: 'Mushroom cap', shell: 'Shell', coat: 'Spines', legFL: 'Left hand', legFR: 'Right hand', feet: 'Feet', marks: 'Spots', leaf: 'Leaf' },
        shots: { looks: [0, 38, 104], hat: [0, 58, 84], eyewear: [0, 38, 60], neck: [0, 28, 60] }
      });
