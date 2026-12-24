      // The ant page's own data: colours, presets and settings. The rest of the page is in bug-page.js.
      var wear = looksFor(WARDROBE);
      var FACE = {
        size: 100, headSize: 100, chub: 100, cheeks: 50, marks: 0, eyes: 0, eyeSize: 100, eyeGap: 100, mouth: 2, blush: 0,
        antSize: 100, tips: 1, abdomen: 1, legLength: 100, pawSize: 100, feet: 0, knees: 1, links: 3, tailSize: 100, tailTip: 0, ridges: 0, rear: 0, gap: 0.4,
        skin: hue('Tangerine'), accent: hue('Cherry'), mark: hue('Chick Yellow'), pinA: hue('Tangerine'), pinB: hue('Tangerine'), pinC: hue('Tangerine'), pinD: hue('Teal')
      };
      function dye(skin, accent, mark, a, b, c, d) { return { skin: hue(skin), accent: hue(accent), mark: hue(mark), pinA: hue(a), pinB: hue(b), pinC: hue(c), pinD: hue(d) }; }
      var DYES = [
        dye('Tangerine', 'Cherry', 'Chick Yellow', 'Tangerine', 'Tangerine', 'Tangerine', 'Tangerine'), dye('Teal', 'Coral', 'Mint', 'Butter', 'Butter', 'Butter', 'Butter'), dye('Bubblegum', 'Violet', 'Cream', 'Sky', 'Mint', 'Butter', 'Peach'), dye('Sky', 'Blueberry', 'Cream', 'Chick Yellow', 'Bubblegum', 'Chick Yellow', 'Bubblegum'),
        dye('Liquorice', 'Cherry', 'Gold', 'Gold', 'Gold', 'Gold', 'Gold'), dye('Lilac', 'Orchid', 'Butter', 'Mint', 'Mint', 'Sky', 'Sky'), dye('Mint', 'Leaf', 'Cream', 'Tangerine', 'Coral', 'Bubblegum', 'Lilac'), dye('Peach', 'Cocoa', 'Cream', 'Teal', 'Teal', 'Teal', 'Teal')
      ];
      function ant(label, dyes, values) { return { label: label, values: Object.assign({}, FACE, DYES[dyes], values) }; }
      var KINDS = [
        { label: 'Default ant', values: Object.assign({}, FACE, wear({})) },
        ant('Lagoon', 1, { marks: 2, mouth: 1 }),
        ant('Sweetheart', 2, { marks: 3, tailTip: 2, tips: 2, mouth: 1, blush: 1, feet: 1 }),
        ant('Blue bell', 3, { marks: 1, tips: 1, mouth: 3, feet: 1 }),
        ant('Midnight', 4, { marks: 4, mouth: 2, links: 4 }),
        ant('Disco', 5, { marks: 5, tailTip: 3, tips: 2, mouth: 1, blush: 1 }),
        ant('Leafy', 6, { marks: 1, legLength: 115, mouth: 2, tailTip: 1 }),
        ant('Chunky', 7, { chub: 110, headSize: 108, antSize: 110, tailSize: 112, links: 4, legLength: 85, feet: 1, mouth: 1, cheeks: 100 })
      ];
      var BUG_PAGE = {
        pet: 'ant', code: 'MM-188', title: 'Flexi Ant', file: 'flexi-ant', podium: 1.3, droop: 0, // droop: how the links sag on the stage, in radians each
        bow: [[0.55, -1.2, 0.3, 0.35], [0.55, -1.2, 0.3, 0.35], [0.55, -1.2, 0.3, 0.35]], swing: [0, 0, 0],
        colors: [['Body', 'skin'], ['Mandibles and antenna tips', 'accent'], ['Stripes and antenna rings', 'mark'], ['Knees, front pair', 'pinA'], ['Knees, middle pair', 'pinB'], ['Knees, back pair', 'pinC']],
        sliders: [{ group: 'Abdomen', key: 'links', label: 'Abdomen rings', unit: '', min: 2, max: 4, step: 1, value: 3 }, dial(FACE, 'Abdomen', 'tailSize', 'Abdomen size', 90, 118), select(FACE, 'Abdomen', 'tailTip', 'Abdomen tip', TAILS), select(FACE, 'Abdomen', 'abdomen', 'Abdomen colours', ['Two-tone', 'Stripes', 'Plain']), select(FACE, 'Abdomen', 'ridges', 'Abdomen bumps', ['Off', 'On'])]
      };
