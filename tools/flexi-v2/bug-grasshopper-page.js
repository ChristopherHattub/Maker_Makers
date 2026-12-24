      // The grasshopper page's own data: colours, presets and settings. The rest of the page is in bug-page.js.
      var wear = looksFor(WARDROBE);
      var FACE = {
        size: 100, headSize: 100, chub: 100, cheeks: 50, marks: 0, eyes: 0, eyeSize: 100, eyeGap: 100, mouth: 0, blush: 0,
        antSize: 100, tips: 1, wings: 1, legLength: 100, pawSize: 100, feet: 0, knees: 1, links: 4, tailSize: 100, tailTip: 0, ridges: 0, rear: 0, gap: 0.4,
        skin: hue('Chick Yellow'), accent: hue('Tangerine'), mark: hue('Leaf'), wing: hue('Leaf'), vein: hue('Lime'), pinA: hue('Chick Yellow'), pinB: hue('Chick Yellow'), pinC: hue('Tangerine'), pinD: hue('Teal')
      };
      function dye(skin, accent, mark, wing, a, b, c) { return { skin: hue(skin), accent: hue(accent), mark: hue(mark), wing: hue(wing), vein: hue(mark), pinA: hue(a), pinB: hue(b), pinC: hue(c) }; }
      var DYES = [
        Object.assign(dye('Chick Yellow', 'Tangerine', 'Leaf', 'Leaf', 'Chick Yellow', 'Chick Yellow', 'Tangerine'), { vein: hue('Lime') }), dye('Cocoa', 'Gold', 'Butter', 'Peach', 'Butter', 'Butter', 'Butter'), dye('Leaf', 'Chick Yellow', 'Lime', 'Mint', 'Tangerine', 'Tangerine', 'Tangerine'), dye('Bubblegum', 'Violet', 'Cream', 'Lilac', 'Sky', 'Mint', 'Butter'),
        dye('Liquorice', 'Gold', 'Gold', 'Blueberry', 'Cherry', 'Cherry', 'Cherry'), dye('Sky', 'Blueberry', 'Cream', 'Mint', 'Chick Yellow', 'Chick Yellow', 'Chick Yellow'), dye('Coral', 'Cocoa', 'Butter', 'Peach', 'Teal', 'Teal', 'Teal'), dye('Lilac', 'Orchid', 'Butter', 'Bubblegum', 'Mint', 'Mint', 'Sky')
      ];
      function hopper(label, dyes, values) { return { label: label, values: Object.assign({}, FACE, DYES[dyes], values) }; }
      var KINDS = [
        { label: 'Default grasshopper', values: Object.assign({}, FACE, wear({})) },
        hopper('Cricket', 1, { wings: 2, antSize: 115, marks: 1, mouth: 1, tips: 3 }),
        hopper('Meadow locust', 2, { wings: 1, marks: 1, tailTip: 1, mouth: 2, chub: 108 }),
        hopper('Sweetheart', 3, { wings: 1, marks: 3, tailTip: 2, tips: 2, mouth: 1, blush: 1, feet: 1 }),
        hopper('Midnight cricket', 4, { wings: 2, marks: 4, mouth: 2, antSize: 110, tips: 1 }),
        hopper('Sky hopper', 5, { wings: 1, marks: 2, tips: 1, mouth: 1, blush: 1 }),
        hopper('Long jumper', 6, { legLength: 125, antSize: 110, wings: 0, marks: 1, tailTip: 3 }),
        hopper('Chunky hopper', 7, { chub: 110, headSize: 108, tailSize: 112, links: 5, legLength: 85, feet: 1, mouth: 1, cheeks: 100, antSize: 95 })
      ];
      var BUG_PAGE = {
        pet: 'grasshopper', code: 'MM-185', title: 'Flexi Grasshopper', file: 'flexi-grasshopper', podium: 1.5, droop: 0, // droop: how the links sag on the stage, in radians each
        bow: [[0.5, -1.15, 0.3, 0.35], [0.5, -1.15, 0.3, 0.35], [0.85, -1.85, 0.7, 0.3]], swing: [0, 0, 0.4],
        colors: [['Body', 'skin'], ['Mouth, ankles and antenna rings', 'accent'], ['Abdomen stripes and markings', 'mark'], ['Wings and thighs', 'wing'], ['Wing veins', 'vein'], ['Knees, front pair', 'pinA'], ['Knees, middle pair', 'pinB'], ['Knees, back pair', 'pinC']],
        sliders: [{ group: 'Abdomen', key: 'links', label: 'Abdomen links', unit: '', min: 3, max: 6, step: 1, value: 4 }, select(FACE, 'Abdomen', 'wings', 'Wings', WINGS), dial(FACE, 'Abdomen', 'tailSize', 'Abdomen size', 90, 112), select(FACE, 'Abdomen', 'tailTip', 'Abdomen tip', TAILS), select(FACE, 'Abdomen', 'ridges', 'Abdomen bumps', ['Off', 'On'])]
      };
