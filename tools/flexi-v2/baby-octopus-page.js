      // -----------------------------------------------------------------------
      // The page: sliders, looks, reactions and the joints that move on the stage
      // -----------------------------------------------------------------------
      var wear = looksFor(WARDROBE);
      var LOOKS = [
        { label: 'Birthday', values: wear({ hat: 1, neck: 2, neckColor: 8, hold: 3, sleeve: 4, hatTilt: -8 }) },
        { label: 'Little sailor', values: wear({ hat: 2, hatColor: 11, neck: 9, sleeve: 2, sleeveColor: 11 }) },
        { label: 'Pool party', values: wear({ eyewear: 4, neck: 7, hold: 5 }) },
        { label: 'Ballerina', values: wear({ hat: 10, neck: 8, sleeve: 4 }) },
        { label: 'Rainy day', values: wear({ hat: 2, neck: 1, neckColor: 1, sleeve: 3 }) },
        { label: 'Garden party', values: wear({ hat: 9, neck: 4, hold: 1, sleeve: 4 }) },
        { label: 'Little wizard', values: wear({ hat: 12, eyewear: 1, eyewearColor: 15, neck: 1, neckColor: 9, neckTrim: 15, hold: 4 }) },
        { label: 'Black tie', values: wear({ hat: 4, neck: 2, neckColor: 5 }) },
        { label: 'Royal', values: wear({ hat: 5, neck: 4, neckColor: 15, neckTrim: 5, hold: 4, sleeve: 1 }) },
        { label: 'Cowpoke', values: wear({ hat: 7, neck: 3, sleeve: 3, sleeveColor: 14 }) },
        { label: 'Santa', values: wear({ hat: 3, neck: 5, sleeve: 2, sleeveColor: 5 }) },
        { label: 'Island holiday', values: wear({ hat: 9, hatColor: 5, eyewear: 3, neck: 6 }) }
      ];
      var FACE = {
        size: 100, headSize: 100, cheeks: 50, knot: 1, knotSize: 100, spots: 0, eyes: 0, eyeSize: 100, eyeGap: 100, mouth: 0, blush: 0, arms: 8, rings: 6, armSize: 100, tipSize: 100, curl: 100, gap: 0.4,
        skin: hue('Violet'), knotColor: hue('Coral'), armColor: hue('Teal'), midColor: hue('Violet'), tipColor: hue('Orchid'), cupColor: hue('Coral')
      };
      function dye(skin, knot, arm, mid, tip, cup) { return { skin: hue(skin), knotColor: hue(knot), armColor: hue(arm), midColor: hue(mid), tipColor: hue(tip), cupColor: hue(cup) }; }
      var DYES = [
        dye('Violet', 'Coral', 'Teal', 'Violet', 'Orchid', 'Coral'), dye('Sky', 'Butter', 'Blueberry', 'Sky', 'Mint', 'Cream'), dye('Coral', 'Butter', 'Tangerine', 'Coral', 'Orchid', 'Butter'),
        dye('Mint', 'Bubblegum', 'Teal', 'Mint', 'Butter', 'Bubblegum'), dye('Bubblegum', 'Cherry', 'Lilac', 'Bubblegum', 'Peach', 'Cream'), dye('Lilac', 'Mint', 'Grape', 'Lilac', 'Sky', 'Mint')
      ];
      var PRESETS = [
        { label: 'Default octopus', values: Object.assign({}, FACE, wear({})) },
        { label: 'Dumbo', values: Object.assign({}, FACE, DYES[4], { knot: 2, knotSize: 115, headSize: 108, cheeks: 100, mouth: 1, blush: 1, rings: 4 }) },
        { label: 'Space buns', values: Object.assign({}, FACE, DYES[3], { knot: 3, eyes: 1, mouth: 1, blush: 1 }) },
        { label: 'Spotty', values: Object.assign({}, FACE, DYES[1], { knot: 0, spots: 1, mouth: 2 }) },
        { label: 'Long arms', values: Object.assign({}, FACE, DYES[2], { rings: 8, headSize: 90, curl: 100 }) }
      ].concat(LOOKS);

      function slotOf(name) { return /^hat/.test(name) ? 'hat' : /^glasses/.test(name) ? 'eyewear' : /^neck/.test(name) ? 'neck' : /^hold/.test(name) ? 'hold' : /wear\d/.test(name) ? 'sleeve' : null; }

      // What to do for each edited setting.
      var REACT = {
        size: 'hop', headSize: 'nod', cheeks: 'nod', knot: 'shake', knotSize: 'nod', spots: 'fluffUp', eyes: 'tilt', eyeSize: 'tilt', eyeGap: 'tilt', mouth: 'nod', blush: 'tilt',
        arms: 'flap', rings: 'flap', armSize: 'flap', tipSize: 'wave', curl: 'shimmy', gap: 'shimmy', hatSize: 'nod', hatTilt: 'tilt', holdSize: 'wave', skin: 'fluffUp', knotColor: 'nod', armColor: 'flap', midColor: 'flap', tipColor: 'wave', cupColor: 'tap'
      };
      var WEAR = { // slot: [how it arrives, move, sprites, where]
        hat: ['drop', 'nod', ['star', 'spark'], 'head'], eyewear: ['slide', 'shake', ['spark', 'star'], 'head'], neck: ['pop', 'twirl', ['heart', 'spark'], 'head'],
        sleeve: ['drop', 'flap', ['star', 'spark'], 'head'], hold: ['pop', 'wave', ['heart', 'star'], 'head']
      };
      // The joints for the stage: the arms hang off the ground, ring after ring, and the head sways between them.
      function skeleton(L, piv, p) {
        var count = L.arms.length, last = L.rings.length - 1, up = Math.min(2, Math.floor(count / 2) - 1), far = 0;
        var arms = L.arms.map(function (arm, k) {
          var side = arm.a > 0 && arm.a < Math.PI ? 1 : -1, nth = side > 0 ? k : count - 1 - k; // how far back on its side
          return arm.chain.map(function (at, i) {
            far = Math.max(far, Math.hypot(at.x, at.z) + (i === last ? L.rings[i].to : 0));
            return { p: piv({ c: [at.x, 0.7 * L.rings[i].r, at.z] }), turn: at.turn, side: side, nth: nth };
          });
        });
        var foot = piv({ c: [0, 0, 0] });
        return {
          stand: foot[2], turn: 0.42, podium: (far + 4) * p.size / 100 / 62,
          pose: function (o, root, about, t) {
            var B = { head: about(root.clone(), foot, clamp(o.nod, -0.2, 0.2) * 0.35, o.yawHead * 0.25, clamp(o.head, -0.25, 0.25) * 0.35) }, live = Pet.dancing() ? 1 : 0;
            arms.forEach(function (arm, k) {
              var m = root.clone(), a = arm[0], held = p.hold && k === 0, lift = 0, sway = 0;
              if (a.nth === up) lift = live * (0.27 + 0.05 * Math.sin(t * 1.7 + a.side)); // two arms are always up in the air
              lift += Math.max(0, o.wing) * (0.16 + 0.08 * Math.sin(k * 2.4 + t * 9));
              if (a.side > 0 && a.nth <= 1) lift += Math.max(0, o.wingR) * 0.5;
              if (a.nth === 0) lift += Math.max(0, a.side > 0 ? o.footR : o.footL) * 0.7;
              if (held) lift = Math.min(lift * 0.3, 0.05);
              else sway = live * 0.035 * Math.sin(t * 1.5 + k * 1.9) + o.waist * 0.35;
              arm.forEach(function (j, i) {
                about(m, j.p, 0, j.turn + sway * (0.4 + 0.25 * i), 0);
                about(m, j.p, -Math.min(lift * (0.55 + 0.25 * i), 0.5), 0, 0);
                about(m, j.p, 0, -j.turn, 0);
                B['arm' + (k + 1) + '_' + i] = m.clone();
              });
            });
            return B;
          }
        };
      }
      var page = petPage({
        pet: 'octopus', wardrobe: WARDROBE, wearLook: wear, looks: LOOKS, face: FACE, paints: ['skin', 'knotColor', 'armColor', 'midColor', 'tipColor', 'cupColor'], chest: 'head', build: buildOctopus, slotOf: slotOf, inPlace: /./, skeleton: skeleton, react: REACT, wear: WEAR,
        extras: [{ id: 'colors', label: 'Colors', colors: [['Head', 'skin'], ['Topknot and spots', 'knotColor'], ['Arms, near the head', 'armColor'], ['Arms, middle', 'midColor'], ['Arm tips', 'tipColor'], ['Suckers', 'cupColor']] }],
        shot: function (s) { return { looks: [0, 42, 128], hat: [0, 62, 66], eyewear: [0, 32, 52], neck: [0, 20, 72], sleeve: [0, 12, 120], hold: [25, 34, 84] }[s]; }, // centre x, y and height
        surprise: function () { return Object.assign({}, pick(DYES), { knot: pick([1, 1, 2, 3]), mouth: pick([0, 1, 1, 2]) }); },
        often: { hat: 0.85, eyewear: 0.4, neck: 0.75, sleeve: 0.55, hold: 0.45 },
        boop: function (bone) { return bone === 'head' ? pick(['tilt', 'nod', 'hop']) : /^arm1_/.test(bone) ? 'wave' : pick(['flap', 'tap', 'shimmy']); }
      });
      var NAMES = { head: 'Head', knot: 'Topknot beads', spots: 'Spots', eyes: 'Eyes', shine: 'Eye sparkle', mouth: 'Mouth', blush: 'Blush', hat: 'Hat', hatTrim: 'Hat trim', glasses: 'Glasses', glassesLens: 'Lenses', neck: 'Neckwear', neckTrim: 'Neckwear trim', hold: 'Held item', holdTrim: 'Held item trim', holdStick: 'Stick' };
      for (var arm = 1; arm <= 8; arm++) for (var link = 1; link <= 8; link++) {
        NAMES['arm' + arm + 'ring' + link] = 'Arm ' + arm + ', link ' + link; NAMES['arm' + arm + 'ring' + link + 'cup'] = 'Arm ' + arm + ', sucker ' + link;
        NAMES['arm' + arm + 'wear' + link] = 'Arm ' + arm + ' wear ' + link; NAMES['arm' + arm + 'wear' + link + 'Trim'] = 'Arm ' + arm + ' wear trim ' + link;
      }
      window.MM_GENERATOR = {
        code: 'MM-167',
        category: 'ARTICULATED // DRESS UP',
        title: 'Articulated Octopus',
        fileName: 'flexi-octopus',
        customStage: true, viewPosed: true, viewDelay: 900,
        minFrame: 215,
        coloredTabs: ['dress'],
        defaultColor: '#7a54c0',
        palette: COLORS.map(function (c) { return { name: c[0], color: c[1] }; }),
        partNames: NAMES,
        parameters: [
          dial(FACE, 'Body', 'size', 'Size (150 mm across at 100%)', 80, 160), dial(FACE, 'Body', 'headSize', 'Head size', 85, 125), dial(FACE, 'Body', 'cheeks', 'Cheeks', 0, 100),
          select(FACE, 'Body', 'knot', 'On top', KNOTS), dial(FACE, 'Body', 'knotSize', 'Topknot size', 70, 135, { showIf: function (p) { return p.knot > 0; } }), select(FACE, 'Body', 'spots', 'Spots', ['Off', 'On']),
          select(FACE, 'Face', 'eyes', 'Eyes', EYES), dial(FACE, 'Face', 'eyeSize', 'Eye size', 70, 130), dial(FACE, 'Face', 'eyeGap', 'Eye spacing', 80, 115), select(FACE, 'Face', 'mouth', 'Mouth', MOUTHS), select(FACE, 'Face', 'blush', 'Blush', ['Off', 'On']),
          { group: 'Arms', key: 'arms', label: 'Number of arms', unit: '', min: 5, max: 8, step: 1, value: 8 }, { group: 'Arms', key: 'rings', label: 'Links per arm', unit: '', min: 3, max: 8, step: 1, value: 6 },
          dial(FACE, 'Arms', 'armSize', 'Arm thickness', 85, 110), dial(FACE, 'Arms', 'tipSize', 'Tip length', 75, 140), dial(FACE, 'Arms', 'curl', 'Curl on the bed', 0, 100),
          { group: 'Joints', key: 'gap', label: 'Joint clearance', unit: ' mm', min: 0.3, max: 0.6, step: 0.05, value: 0.4 }
        ].concat(page.fit, page.hidden),
        presets: PRESETS,
        tabs: [page.tab],
        build: page.build, // shown as it prints: flat on the bed, all in one go
        buildLater: page.buildLater,
        easyDraw: true,
        onStage: Pet.start,
        onFrame: Pet.frame,
        onPaint: page.onPaint,
        onPick: page.onPick
      };
