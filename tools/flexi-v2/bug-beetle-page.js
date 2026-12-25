      // The beetle page's own data: colours, presets and settings. The rest of the page is in bug-page.js.
      var wear = looksFor(WARDROBE);
      var FACE = {
        size: 100, headSize: 100, chub: 100, cheeks: 50, marks: 6, eyes: 0, eyeSize: 100, eyeGap: 100, mouth: 0, blush: 0,
        antSize: 100, tips: 3, seam: 1, horn: 0, legLength: 100, pawSize: 100, feet: 0, knees: 1, links: 3, tailSize: 100, tailTip: 0, ridges: 0, rear: 0, gap: 0.4,
        skin: hue('Ocean'), accent: hue('Carrot'), mark: hue('Violet'), pinA: hue('Chick Yellow'), pinB: hue('Chick Yellow'), pinC: hue('Chick Yellow'), pinD: hue('Teal')
      };
      function dye(skin, accent, mark, a, b, c, d) { return { skin: hue(skin), accent: hue(accent), mark: hue(mark), pinA: hue(a), pinB: hue(b), pinC: hue(c), pinD: hue(d) }; }
      var DYES = [
        dye('Ocean', 'Carrot', 'Violet', 'Chick Yellow', 'Chick Yellow', 'Chick Yellow'), dye('Cherry', 'Liquorice', 'Liquorice', 'Cream', 'Cream', 'Cream'), dye('Leaf', 'Gold', 'Lime', 'Tangerine', 'Tangerine', 'Tangerine'), dye('Liquorice', 'Cherry', 'Sky', 'Gold', 'Gold', 'Gold'),
        dye('Teal', 'Gold', 'Mint', 'Lilac', 'Lilac', 'Lilac'), dye('Cocoa', 'Tangerine', 'Butter', 'Peach', 'Peach', 'Peach'), dye('Violet', 'Chick Yellow', 'Orchid', 'Mint', 'Mint', 'Mint'), dye('Bubblegum', 'Cherry', 'Cream', 'Sky', 'Sky', 'Sky')
      ];
      function beetle(label, dyes, values) { return { label: label, values: Object.assign({}, FACE, DYES[dyes], values) }; }
      var KINDS = [
        { label: 'Default beetle', values: Object.assign({}, FACE, wear({})) },
        beetle('Ladybird', 1, { marks: 2, seam: 1, tips: 0, mouth: 1, blush: 1 }),
        beetle('Rhino beetle', 3, { horn: 1, marks: 0, tips: 1, mouth: 2, chub: 108 }),
        beetle('Stag beetle', 5, { horn: 2, marks: 1, tips: 1, mouth: 2 }),
        beetle('Jewel scarab', 4, { marks: 4, tips: 2, seam: 1, mouth: 1 }),
        beetle('Leaf beetle', 2, { marks: 2, horn: 0, tips: 0, mouth: 1, tailTip: 1, links: 4 }),
        beetle('Hercules', 6, { horn: 3, marks: 1, seam: 1, tips: 1, headSize: 104 }),
        beetle('Sweetheart', 7, { marks: 3, tailTip: 2, tips: 2, mouth: 1, blush: 1, feet: 1 })
      ];
      var BUG_PAGE = {
        pet: 'beetle', code: 'MM-186', title: 'Articulated Beetle', file: 'flexi-beetle', podium: 1.3, turn: -0.75,
        high: 15, ankle: 4, tilt: 0.02, droop: 0, thigh: [0.5, 0.5, 0.5], swing: [0, 0, 0], // how it stands on the stage: mm off the ground (the hip, then the ankle), how far the front rises, how far the abdomen hangs, how far each thigh is lifted and swung (radians)
        view: [150, -32, -52], // for the Dress Up pictures: how much to show, its middle and the middle of the abdomen along the body
        colors: [['Shell and legs', 'skin'], ['Shell trim, horn and ankles', 'accent'], ['Head and markings', 'mark'], ['Knees, eye rims and patches', 'pinA'], ['Knees, middle pair', 'pinB'], ['Knees, back pair', 'pinC']],
        sliders: [{ group: 'Shell', key: 'links', label: 'Shell slices', unit: '', min: 3, max: 5, step: 1, value: 3 }, select(FACE, 'Shell', 'seam', 'Shell trim', ['Off', 'On']), select(FACE, 'Shell', 'horn', 'Horn and jaws', HORNS), dial(FACE, 'Shell', 'tailSize', 'Rear size', 90, 112), select(FACE, 'Shell', 'tailTip', 'Rear tip', TAILS), select(FACE, 'Shell', 'ridges', 'Shell bumps', ['Off', 'On'])]
      };
