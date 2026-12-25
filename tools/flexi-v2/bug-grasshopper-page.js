      // The grasshopper page's own data: colours, presets and settings. The rest of the page is in bug-page.js.
      var wear = looksFor(WARDROBE);
      var FACE = {
        size: 100, headSize: 100, chub: 100, cheeks: 50, marks: 0, eyes: 0, eyeSize: 100, eyeGap: 100, mouth: 0, blush: 0,
        antSize: 100, tips: 1, wings: 1, legLength: 100, pawSize: 100, feet: 0, knees: 1, links: 5, tailSize: 100, tailTip: 0, ridges: 0, rear: 0, gap: 0.4,
        skin: hue('Chick Yellow'), accent: hue('Carrot'), mark: hue('Leaf'), wing: hue('Leaf'), vein: hue('Lime'), pinA: hue('Carrot'), pinB: hue('Carrot'), pinC: hue('Carrot'), pinD: hue('Teal')
      };
      function dye(skin, accent, mark, wing, a, b, c) { return { skin: hue(skin), accent: hue(accent), mark: hue(mark), wing: hue(wing), vein: hue(mark), pinA: hue(a), pinB: hue(b), pinC: hue(c) }; }
      var DYES = [
        Object.assign(dye('Chick Yellow', 'Carrot', 'Leaf', 'Leaf', 'Carrot', 'Carrot', 'Carrot'), { vein: hue('Lime') }), dye('Cocoa', 'Gold', 'Butter', 'Peach', 'Butter', 'Butter', 'Butter'), dye('Leaf', 'Chick Yellow', 'Lime', 'Mint', 'Tangerine', 'Tangerine', 'Tangerine'), dye('Bubblegum', 'Violet', 'Cream', 'Lilac', 'Sky', 'Mint', 'Butter'),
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
        pet: 'grasshopper', code: 'MM-185', title: 'Articulated Grasshopper', file: 'flexi-grasshopper', podium: 1.5, turn: -0.8,
        high: 12, tilt: 0.06, droop: 0, thigh: [0.35, 0.35, 0.95], swing: [0, 0, -0.3], // how it stands on the stage: mm off the ground, how far the front rises, how far the abdomen hangs, how far each thigh is lifted and swung (radians)
        view: [176, -56, -84], // for the Dress Up pictures: how much to show, its middle and the middle of the abdomen along the body
        colors: [['Body', 'skin'], ['Hips, feet and antenna rings', 'accent'], ['Green stripes and markings', 'mark'], ['Wing cells and thigh pattern', 'wing'], ['Wings and light stripes', 'vein'], ['Knees, front pair', 'pinA'], ['Knees, middle pair', 'pinB'], ['Knees, back pair', 'pinC']],
        sliders: [{ group: 'Abdomen', key: 'links', label: 'Abdomen links', unit: '', min: 3, max: 6, step: 1, value: 5 }, select(FACE, 'Abdomen', 'wings', 'Wings', WINGS), dial(FACE, 'Abdomen', 'tailSize', 'Abdomen size', 90, 112), select(FACE, 'Abdomen', 'tailTip', 'Abdomen tip', TAILS), select(FACE, 'Abdomen', 'ridges', 'Abdomen bumps', ['Off', 'On'])]
      };
