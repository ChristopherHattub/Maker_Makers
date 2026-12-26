      // -----------------------------------------------------------------------
      // The page: sliders, looks, reactions and the display / print poses
      // -----------------------------------------------------------------------
      var wear = looksFor(WARDROBE);
      var LOOKS = [
        { label: 'Cosy seahorse', values: wear({ hat: 2, neck: 1, saddle: 1, tailwear: 3 }) },
        { label: 'Birthday', values: wear({ hat: 1, neck: 2, neckColor: 8, saddle: 3, hold: 3, hatTilt: -8 }) },
        { label: 'Santa seahorse', values: wear({ hat: 3, neck: 5, saddle: 4, saddleColor: 5, saddleTrim: 13, tailwear: 4 }) },
        { label: 'Party lights', values: wear({ hat: 10, eyewear: 3, saddle: 4, saddleColor: 6, saddleTrim: 10, tailwear: 1 }) },
        { label: 'Sea captain', values: wear({ hat: 5, neck: 4, neckColor: 15, neckTrim: 9, tailwear: 2 }) },
        { label: 'Garden party', values: wear({ hat: 9, neck: 6, saddle: 5, hold: 1 }) },
        { label: 'Butterfly', values: wear({ hat: 9, hatColor: 8, neck: 4, saddle: 2, tailwear: 1, tailwearColor: 8 }) },
        { label: 'Little wizard', values: wear({ hat: 12, eyewear: 1, eyewearColor: 15, neck: 1, neckColor: 9, neckTrim: 15, hold: 4 }) },
        { label: 'Cowpoke', values: wear({ hat: 7, neck: 3, tailwear: 2, tailwearColor: 14, tailwearTrim: 15 }) },
        { label: 'Black tie', values: wear({ hat: 4, neck: 2, neckColor: 5, tailwear: 1, tailwearColor: 17 }) },
        { label: 'Beach day', values: wear({ eyewear: 4, neck: 6, neckColor: 4, hold: 5 }) },
        { label: 'Just hatched', values: wear({ hat: 11, tailwear: 1, tailwearColor: 12 }) }
      ];
      var FACE = {
        size: 100, headSize: 100, chub: 100, links: 20, snout: 100, cheeks: 50, crest: 2, eyes: 0, eyeSize: 100, eyeGap: 100, mouth: 0, blush: 0, pattern: 0, gems: 1, tailTip: 0, body: 1, ridge: 1, fin: 0, fins: 2, coil: 100, gap: 0.4,
        skin: hue('Chick Yellow'), mark: hue('Tangerine'), tummy: hue('Tangerine'), gemA: hue('Teal'), gemB: hue('Bubblegum')
      };
      function dye(skin, mark, tummy, a, b) { return { skin: hue(skin), mark: hue(mark), tummy: hue(tummy), gemA: hue(a), gemB: hue(b) }; }
      var DYES = [
        dye('Chick Yellow', 'Tangerine', 'Tangerine', 'Teal', 'Bubblegum'), dye('Sky', 'Blueberry', 'Cream', 'Chick Yellow', 'Bubblegum'), dye('Coral', 'Gold', 'Cream', 'Cream', 'Sky'), dye('Mint', 'Orchid', 'Butter', 'Coral', 'Blueberry'),
        dye('Lilac', 'Violet', 'Blush', 'Bubblegum', 'Mint'), dye('Cocoa', 'Gold', 'Peach', 'Tangerine', 'Cream'), dye('Leaf', 'Lime', 'Butter', 'Gold', 'Sky'), dye('Bubblegum', 'Cherry', 'Cream', 'Violet', 'Mint')
      ];
      function horse(label, dyes, values) { return { label: label, values: Object.assign({}, FACE, DYES[dyes], values) }; }
      var PRESETS = [
        { label: 'Sunny seahorse', values: Object.assign({}, FACE, wear({})) },
        horse('Pygmy', 1, { links: 14, snout: 60, headSize: 110, eyeSize: 112, chub: 96, body: 3, crest: 4, ridge: 3, fin: 3, fins: 2, mouth: 3, blush: 1, tailTip: 4 }),
        horse('Spiky', 2, { body: 2, crest: 1, ridge: 2, fin: 2, links: 24, snout: 120, tailTip: 1, gems: 0, mouth: 1 }),
        horse('Fancy fan', 3, { crest: 2, body: 0, ridge: 0, fin: 1, fins: 2, links: 22, pattern: 2, tailTip: 3, snout: 90 }),
        horse('Unicorn', 4, { crest: 3, body: 1, ridge: 3, fin: 0, pattern: 4, tailTip: 2, blush: 1, mouth: 1, snout: 80 }),
        horse('Pot belly', 5, { chub: 112, headSize: 106, body: 0, crest: 0, ridge: 0, pattern: 6, links: 18, snout: 90, fin: 1 }),
        horse('Leafy', 6, { crest: 2, body: 3, ridge: 1, fin: 1, pattern: 5, links: 24, snout: 110, tailTip: 0, gems: 0 }),
        horse('Big eyes', 7, { eyeSize: 115, headSize: 110, snout: 70, crest: 0, body: 1, ridge: 3, fin: 0, fins: 2, pattern: 5, blush: 1, mouth: 2 })
      ].concat(LOOKS);

      function slotOf(name) { return /^hat/.test(name) ? 'hat' : /^glasses/.test(name) ? 'eyewear' : /^neck/.test(name) ? 'neck' : /^saddle/.test(name) ? 'saddle' : /^tailwear/.test(name) ? 'tailwear' : /^hold/.test(name) ? 'hold' : null; }

      // What to do for each edited setting.
      var REACT = {
        size: 'hop', headSize: 'nod', chub: 'shimmy', links: 'shimmy', snout: 'nod', cheeks: 'nod', crest: 'nod', eyes: 'tilt', eyeSize: 'tilt', eyeGap: 'tilt', mouth: 'nod', blush: 'tilt', pattern: 'shimmy', gems: 'shimmy', body: 'shimmy', ridge: 'shimmy', fin: 'wave', fins: 'wave', tailTip: 'wave', coil: 'shimmy', gap: 'shimmy',
        hatSize: 'nod', hatTilt: 'tilt', holdSize: 'wave', skin: 'fluffUp', mark: 'shimmy', tummy: 'nod', gemA: 'shimmy', gemB: 'shimmy'
      };
      var WEAR = { // slot: [how it arrives, move, sprites, where]
        hat: ['drop', 'nod', ['star', 'spark'], 'head'], eyewear: ['slide', 'shake', ['spark', 'star'], 'head'], neck: ['pop', 'shimmy', ['heart'], 'chest'], saddle: ['drop', 'shimmy', ['spark', 'star'], 'chest'],
        tailwear: ['slide', 'wave', ['heart', 'spark'], 'link14'], hold: ['pop', 'wave', ['heart', 'star'], 'link16']
      };
      // The joints for the stage: shown as printed, with the tail wound closer round the foot.
      function skeleton(L, piv, p) {
        var J = chainJoints(piv, L.chain, L.links), n = J.length, neck = piv({ c: L.ball }), k = p.size / 100, long = Math.max(n / 20, 1), wide = 0.28 * Math.pow(long, -1.6), much = 2 * Math.pow(long, 1.5);
        function rest(i) { return i ? -lerp(0.2, wide + (0.65 - wide) * Math.pow(i / n, much), p.coil / 100) : -0.1 * p.coil / 100; } // winds inwards, so that the tip ends up inside the ring
        return {
          off: [3 * k, 0, 0], stand: piv({ c: [0, 0, 10] })[2], turn: -1.02, podium: 0.8,
          pose: function (o, root, about, t) {
            var live = Pet.dancing() ? 1 : 0, sway = clamp(o.waist, -0.4, 0.4), rattle = Math.max(o.wingR, 0) + Math.max(o.wing, 0) * 0.5, B = {};
            var M = poseChain(J, -1, root, about, function (i) { return rest(i) + live * 0.035 * Math.sin(t * 1.5 - i * 0.75) + sway * 0.1 * Math.sin(i * 0.8) + (i > n - 5 ? 0.3 * rattle * Math.sin(t * 24) : 0); }, function (i) { return i > n - 5 ? Math.min(rattle * 0.3, 0.16) : 0; });
            for (var i = 0; i < n; i++) B['link' + i] = M[i];
            B.chest = root; B.head = about(root.clone(), neck, clamp(o.nod * 0.5, -0.16, 0.16), clamp(o.yawHead + 0.14, -0.8, 0.8), clamp(o.head * 0.4, -0.14, 0.14));
            return B;
          }
        };
      }
      var page = petPage({
        pet: 'seahorse', wardrobe: WARDROBE, wearLook: wear, looks: LOOKS, face: FACE, paints: ['skin', 'mark', 'tummy', 'gemA', 'gemB'], chest: 'chest', build: buildSeahorse, slotOf: slotOf, inPlace: /./, skeleton: skeleton, react: REACT, wear: WEAR,
        extras: [{ id: 'colors', label: 'Colors', colors: [['Skin', 'skin'], ['Markings', 'mark'], ['Belly', 'tummy'], ['Spots and spines', 'gemA'], ['Second spot color', 'gemB']] }],
        shot: function (s) { return { looks: [30, 42, 150, 20, [-70, 60, 150]], hat: [0, 82, 50, 10, [-60, 40, 120]], eyewear: [0, 71, 42, 14, [-80, 30, 110]], neck: [0, 51, 46, 6, [-70, 25, 110]], saddle: [0, 32, 76, 4, [-90, 30, 90]], tailwear: [42, 6, 60, 62, [10, 90, 60]], hold: [22, 20, 66, 66, [-30, 60, 120]] }[s]; }, // centre x, y and height, then z of the centre and the way to the camera, all in the printed layout before it is centred on the bed
        surprise: function () {
          return Object.assign({}, pick([DYES[0]].concat(DYES)), { pattern: pick([0, 0, 1, 2, 3, 4, 5, 6]), crest: pick([0, 1, 2, 3, 4]), body: pick([0, 1, 1, 2, 3]), ridge: pick([0, 1, 2]), fin: pick([0, 0, 1, 2, 3]), tailTip: pick([0, 0, 1, 2, 3, 4]), mouth: pick([0, 1, 2, 3]), blush: pick([0, 0, 1]), gems: pick([0, 1, 1]), snout: pick([70, 85, 100, 100, 120]) });
        },
        often: { hat: 0.85, eyewear: 0.35, neck: 0.7, saddle: 0.6, tailwear: 0.5, hold: 0.35 },
        boop: function (bone) { return bone === 'head' ? 'tilt' : +bone.slice(4) > 14 ? 'wave' : 'shimmy'; }
      });
      var PARTS = Object.assign({
        head: 'Head', chest: 'Body', crown: 'Crest', crownTip: 'Crest tips', crownSpine: 'Crest spines', sidefins: 'Cheek fins', sideRays: 'Cheek fin rays', ridge: 'Back crest', ridgeTip: 'Back crest tips', ridgeSpine: 'Back crest spines', ridgeLow: 'Back knobs', ridgeLowBase: 'Back knob rings', fin: 'Dorsal fin', finRays: 'Dorsal fin rays', marks: 'Body markings', saddleBulbs: 'More lights', mouth: 'Mouth', eyes: 'Eyes', shine: 'Eye sparkle', blush: 'Blush'
      }, WORN, linkParts(54, { belly: 'Belly plate', mark: 'Marking', gemA: 'Spots', knob: 'Knob', knobBase: 'Knob ring' }));
      window.MM_GENERATOR = {
        code: 'MM-177',
        category: 'ARTICULATED // DRESS UP',
        title: 'Articulated Seahorse',
        fileName: 'flexi-seahorse',
        customStage: true, viewPosed: true, viewDelay: 900,
        minFrame: 150,
        coloredTabs: ['dress'],
        defaultColor: '#ffd84d',
        palette: COLORS.map(function (c) { return { name: c[0], color: c[1] }; }),
        partNames: PARTS,
        parameters: [
          dial(FACE, 'Body', 'size', 'Size', 80, 180), dial(FACE, 'Body', 'chub', 'Chubbiness', 90, 115), { group: 'Body', key: 'links', label: 'Tail links', unit: '', min: 12, max: 26, step: 1, value: 20 },
          select(FACE, 'Body', 'body', 'Body style', BODIES), select(FACE, 'Body', 'ridge', 'Back crest', RIDGES), select(FACE, 'Body', 'fin', 'Dorsal fin', FINS), select(FACE, 'Body', 'tailTip', 'Tail tip', TAILS),
          select(FACE, 'Markings', 'pattern', 'Pattern', PATTERNS), select(FACE, 'Markings', 'gems', 'Side spots', ['Off', 'On']),
          dial(FACE, 'Head', 'headSize', 'Head size', 90, 115), dial(FACE, 'Head', 'snout', 'Snout length', 50, 130), select(FACE, 'Head', 'crest', 'Crest', CRESTS), select(FACE, 'Head', 'fins', 'Cheek fins', ['Off', 'Small', 'Big']), dial(FACE, 'Head', 'cheeks', 'Cheeks', 0, 100),
          select(FACE, 'Face', 'eyes', 'Eyes', EYES), dial(FACE, 'Face', 'eyeSize', 'Eye size', 75, 125), dial(FACE, 'Face', 'eyeGap', 'Eye spacing', 88, 110), select(FACE, 'Face', 'mouth', 'Mouth', MOUTHS), select(FACE, 'Face', 'blush', 'Blush', ['Off', 'On']),
          dial(FACE, 'Pose on screen', 'coil', 'Coil (prints the same)', 30, 100),
          { group: 'Joints', key: 'gap', label: 'Joint clearance', unit: ' mm', min: 0.35, max: 0.5, step: 0.05, value: 0.4 }
        ].concat(page.fit, page.hidden),
        presets: PRESETS,
        supportAdvice: 'The seahorse prints standing up as shown, in one piece. Only the jaw and the snout need support: use tree supports set to "on build plate only", so that none end up inside the joints. Red dots in the Print tab show where.',
        printMeshes: function (p, api, built) { return plateUp(page.meshes() || built, function () { return 'seahorse'; }, never); }, // as shown, with the tail in a wide curve
        tabs: [page.tab],
        build: page.build,
        buildLater: page.buildLater,
        easyDraw: true,
        onStage: Pet.start,
        onFrame: Pet.frame,
        onPaint: page.onPaint,
        onPick: page.onPick
      };
