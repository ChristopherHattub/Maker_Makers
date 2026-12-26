      // -----------------------------------------------------------------------
      // The page: sliders, looks, reactions and the display / print poses
      // -----------------------------------------------------------------------
      var wear = looksFor(WARDROBE);
      var LOOKS = [
        { label: 'Snow day', values: wear({ hat: 2, neck: 1, outfit: 4, shoes: 1, shoesColor: 5 }) },
        { label: 'Birthday', values: wear({ hat: 1, neck: 2, neckColor: 8, hold: 3, hatTilt: -8 }) },
        { label: 'Santa penguin', values: wear({ hat: 3, neck: 5, outfit: 1, shoes: 1, shoesColor: 17, shoesTrim: 2 }) },
        { label: 'Black tie', values: wear({ hat: 4, neck: 2, neckColor: 5 }) },
        { label: 'Rainy day', values: wear({ hat: 7, hatColor: 1, hatTrim: 11, outfit: 6, shoes: 1, shoesColor: 11 }) },
        { label: 'Pool party', values: wear({ eyewear: 4, outfit: 7, hold: 5 }) },
        { label: 'Ballerina', values: wear({ hat: 10, neck: 4, outfit: 3, shoes: 3 }) },
        { label: 'Little chef', values: wear({ hat: 6, neck: 3, hold: 5, outfit: 5 }) },
        { label: 'Little wizard', values: wear({ hat: 12, eyewear: 1, eyewearColor: 15, neck: 1, neckColor: 9, neckTrim: 15, hold: 4 }) },
        { label: 'Emperor', values: wear({ hat: 5, neck: 4, neckColor: 15, neckTrim: 5, hold: 4 }) },
        { label: 'Garden party', values: wear({ hat: 9, neck: 6, hold: 1, shoes: 2 }) },
        { label: 'Handy penguin', values: wear({ outfit: 2, neck: 3, shoes: 2 }) }
      ];
      var FACE = {
        size: 100, headSize: 100, chub: 110, cheeks: 50, marking: 0, crest: 0, crestSize: 100, eyes: 0, eyeSize: 100, eyeGap: 100, beak: 0, beakSize: 100, blush: 0, wingSize: 100, footSize: 100, gap: 0.4,
        coat: hue('Licorice'), belly: hue('Cream'), accent: hue('Chick Yellow'), beakColor: hue('Tangerine'), feetColor: hue('Tangerine')
      };
      function dye(coat, belly, accent, beak, feet) { return { coat: hue(coat), belly: hue(belly), accent: hue(accent), beakColor: hue(beak), feetColor: hue(feet || beak) }; }
      var DYES = [
        dye('Licorice', 'Cream', 'Chick Yellow', 'Tangerine'), dye('Blueberry', 'Cream', 'Butter', 'Tangerine'), dye('Silver', 'Cream', 'Butter', 'Licorice', 'Licorice'),
        dye('Bubblegum', 'Cream', 'Cherry', 'Chick Yellow'), dye('Teal', 'Cream', 'Peach', 'Coral'), dye('Violet', 'Lilac', 'Gold', 'Gold')
      ];
      var PRESETS = [
        { label: 'Default penguin', values: Object.assign({}, FACE, wear({})) },
        { label: 'Fluffy chick', values: Object.assign({}, FACE, DYES[2], { marking: 1, chub: 108, headSize: 108, cheeks: 100, crest: 1, blush: 1 }) },
        { label: 'Rockhopper', values: Object.assign({}, FACE, { marking: 3, crest: 3, beakColor: hue('Cherry') }) },
        { label: 'Chinstrap', values: Object.assign({}, FACE, { marking: 2, beakColor: hue('Licorice'), eyes: 1 }) },
        { label: 'Gentoo', values: Object.assign({}, FACE, { marking: 4, beakColor: hue('Coral'), beak: 1 }) },
        { label: 'Little blue', values: Object.assign({}, FACE, DYES[1], { chub: 92, crest: 2 }) }
      ].concat(LOOKS);

      function slotOf(name) { return /^hat/.test(name) ? 'hat' : /^glasses/.test(name) ? 'eyewear' : /^neck/.test(name) ? 'neck' : /^(top|middleWear|bottoms)/.test(name) ? 'outfit' : /^hold/.test(name) ? 'hold' : /^shoes/.test(name) ? 'shoes' : null; }

      // What to do for each edited setting.
      var REACT = {
        size: 'hop', headSize: 'nod', chub: 'shimmy', cheeks: 'nod', marking: 'shake', crest: 'shake', crestSize: 'nod', eyes: 'tilt', eyeSize: 'tilt', eyeGap: 'tilt', beak: 'nod', beakSize: 'nod', blush: 'tilt',
        wingSize: 'flap', footSize: 'tap', gap: 'shimmy', hatSize: 'nod', hatTilt: 'tilt', holdSize: 'wave', coat: 'fluffUp', belly: 'shimmy', accent: 'tilt', beakColor: 'nod', feetColor: 'tap'
      };
      var WEAR = { // slot: [how it arrives, move, sprites, where]
        hat: ['drop', 'nod', ['star', 'spark'], 'head'], eyewear: ['slide', 'shake', ['spark', 'star'], 'head'], neck: ['pop', 'shimmy', ['heart'], 'chest'],
        outfit: ['pop', 'twirl', ['spark', 'heart', 'star'], 'middle'], hold: ['pop', 'wave', ['heart', 'star'], 'wingR'], shoes: ['drop', 'hop', ['star'], 'footR']
      };
      // The joints for the stage: the bands stack up from the feet, each one leaning a little more.
      function skeleton(L, piv, p) {
        var low = piv(L.jLow), high = piv(L.jHigh), neck = piv(L.jNeck), feet = L.jFoot.map(piv), pins = [-1, 1].map(function (s) { return piv({ c: [s * L.pin[0], L.pin[1], 0] }); });
        return {
          stand: feet[0][2], turn: -0.35,
          pose: function (o, root, about) {
            var B = { rump: root }, bend = clamp(o.waist, -0.2, 0.2) * 0.5, waddle = clamp(o.footL - o.footR, -0.4, 0.4) * 0.12;
            B.middle = about(root.clone(), low, 0, 0, bend + waddle);
            B.chest = about(B.middle.clone(), high, 0, 0, bend);
            B.head = about(B.chest.clone(), neck, o.nod * 0.8, o.yawHead, o.head * 0.7 - bend);
            B.wingL = about(B.chest.clone(), pins[0], 0, 0, -(o.wing + o.wingL) * 1.1);
            B.wingR = about(B.chest.clone(), pins[1], 0, 0, (o.wing * (p.hold ? 0.4 : 1) + o.wingR) * 1.1);
            B.footL = about(root.clone(), feet[0], 0, 0, -o.footL);
            B.footR = about(root.clone(), feet[1], 0, 0, o.footR);
            return B;
          }
        };
      }
      var page = petPage({
        pet: 'penguin', wardrobe: WARDROBE, wearLook: wear, looks: LOOKS, face: FACE, paints: ['coat', 'belly', 'accent', 'beakColor', 'feetColor'], chest: 'middle', build: buildPenguin, slotOf: slotOf, inPlace: /^(chest|middle|rump|wing)/, skeleton: skeleton, react: REACT, wear: WEAR,
        extras: [{ id: 'colors', label: 'Colors', colors: [['Feathers', 'coat'], ['Face and tummy', 'belly'], ['Gold patches', 'accent'], ['Beak', 'beakColor'], ['Feet', 'feetColor']] }],
        shot: function (s) { return { looks: [0, 49, 112], hat: [0, 82, 64], eyewear: [0, 65, 50], neck: [0, 46, 50], outfit: [0, 28, 66], hold: [30, 34, 70], shoes: [0, 9, 44] }[s]; }, // centre x, y and height
        surprise: function () { return Object.assign({}, pick([DYES[0], DYES[0]].concat(DYES)), { marking: pick([0, 0, 1, 2, 3, 4]), crest: pick([0, 0, 1, 2, 3]) }); },
        often: { hat: 0.9, eyewear: 0.4, neck: 0.75, outfit: 0.65, hold: 0.55, shoes: 0.55 },
        boop: function (bone) { return { head: 'tilt', chest: 'shimmy', middle: 'shimmy', rump: 'hop', wingL: 'flap', wingR: 'wave', footL: 'tap', footR: 'tap' }[bone] || 'nod'; }
      });
      window.MM_GENERATOR = {
        code: 'MM-168',
        category: 'ARTICULATED // DRESS UP',
        title: 'Articulated Penguin',
        fileName: 'flexi-penguin',
        customStage: true, viewPosed: true, viewDelay: 900,
        minFrame: 172,
        coloredTabs: ['dress'],
        defaultColor: '#2b2933',
        palette: COLORS.map(function (c) { return { name: c[0], color: c[1] }; }),
        partNames: {
          head: 'Head', face: 'Face patch', ears: 'Ear patches', brows: 'Brows', chest: 'Chest', middle: 'Middle', rump: 'Rump and tail', bellychest: 'Chest patch', bellymiddle: 'Middle patch', bellyrump: 'Rump patch', bibs: 'Shoulder patches',
          wingL: 'Left flipper', wingR: 'Right flipper', wingLLining: 'Left flipper lining', wingRLining: 'Right flipper lining', footL: 'Left foot', footR: 'Right foot', eyes: 'Eyes', shine: 'Eye sparkle', beak: 'Beak', mouth: 'Mouth', blush: 'Blush',
          hat: 'Hat', hatTrim: 'Hat trim', glasses: 'Glasses', glassesLens: 'Lenses', neck: 'Neckwear', neckTrim: 'Neckwear trim', top: 'Top', topTrim: 'Top trim', middleWear: 'Outfit middle', middleWearTrim: 'Outfit middle trim', bottoms: 'Outfit bottom', bottomsTrim: 'Outfit bottom trim',
          hold: 'Held item', holdTrim: 'Held item trim', holdStick: 'Stick', shoesL: 'Left shoe', shoesLTrim: 'Left shoe trim', shoesR: 'Right shoe', shoesRTrim: 'Right shoe trim'
        },
        parameters: [
          dial(FACE, 'Body', 'size', 'Size', 80, 180), dial(FACE, 'Body', 'headSize', 'Head size', 85, 120), dial(FACE, 'Body', 'chub', 'Chubbiness', 90, 120), dial(FACE, 'Body', 'cheeks', 'Cheeks', 0, 100),
          select(FACE, 'Feathers', 'marking', 'Markings', MARKINGS), select(FACE, 'Feathers', 'crest', 'Crest', CRESTS), dial(FACE, 'Feathers', 'crestSize', 'Crest size', 70, 130, { showIf: function (p) { return p.crest > 0; } }),
          select(FACE, 'Face', 'eyes', 'Eyes', EYES), dial(FACE, 'Face', 'eyeSize', 'Eye size', 70, 125), dial(FACE, 'Face', 'eyeGap', 'Eye spacing', 85, 115), select(FACE, 'Face', 'beak', 'Beak', BILLS), dial(FACE, 'Face', 'beakSize', 'Beak size', 70, 130), select(FACE, 'Face', 'blush', 'Blush', ['Off', 'On']),
          dial(FACE, 'Flippers and feet', 'wingSize', 'Flipper size', 85, 120), dial(FACE, 'Flippers and feet', 'footSize', 'Foot size', 80, 120, { showIf: function (p) { return !p.shoes; } }),
          { group: 'Joints', key: 'gap', label: 'Joint clearance', unit: ' mm', min: 0.3, max: 0.6, step: 0.05, value: 0.4 }
        ].concat(page.fit, page.hidden),
        presets: PRESETS,
        tabs: [page.tab],
        build: page.build,
        buildLater: page.buildLater,
        easyDraw: true,
        // Printed in four pieces: the body with its flippers lying on its back (all joints in place), the head and the two feet
        // standing up. Head and feet click in afterwards.
        printMeshes: function (p, api, built) {
          var view = page.view();
          return plateUp(page.meshes() || built, function (e) { var b = view.parts[e.name].bone; return b === 'head' || b === 'footL' || b === 'footR' ? b : 'body'; }, function (n) { return n === 'body'; });
        },
        onStage: Pet.start,
        onFrame: Pet.frame,
        onPaint: page.onPaint,
        onPick: page.onPick
      };
