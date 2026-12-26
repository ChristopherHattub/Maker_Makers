      // -----------------------------------------------------------------------
      // The page: sliders, looks, reactions and the display / print poses
      // -----------------------------------------------------------------------
      var wear = looksFor(WARDROBE);
      var LOOKS = [
        { label: 'Jungle explorer', values: wear({ hat: 7, neck: 3, saddle: 3, paws: 2 }) },
        { label: 'Birthday', values: wear({ hat: 1, neck: 2, neckColor: 8, saddle: 4, tailwear: 1, hold: 3, hatTilt: -8 }) },
        { label: 'Santa monkey', values: wear({ hat: 3, neck: 5, paws: 1, pawsColor: 5, tailwear: 4 }) },
        { label: 'Little king', values: wear({ hat: 5, neck: 4, neckColor: 15, neckTrim: 5, paws: 3, tailwear: 2 }) },
        { label: 'Beach day', values: wear({ hat: 9, eyewear: 4, neck: 6, paws: 3, hold: 5 }) },
        { label: 'School run', values: wear({ hat: 10, eyewear: 1, saddle: 3, paws: 1 }) },
        { label: 'Little wizard', values: wear({ hat: 12, eyewear: 1, eyewearColor: 15, neck: 1, neckColor: 9, neckTrim: 15, hold: 4, tailwear: 2 }) },
        { label: 'Banana snack', values: wear({ hat: 2, hatColor: 13, hatTrim: 2, neck: 1, hold: 7, tailwear: 3 }) },
        { label: 'Chef', values: wear({ hat: 6, neck: 3, neckColor: 2, neckTrim: 5, paws: 1, pawsColor: 2 }) },
        { label: 'Ballerina', values: wear({ hat: 10, neck: 4, saddle: 4, paws: 3, tailwear: 1, tailwearColor: 6 }) },
        { label: 'Rainy day', values: wear({ hat: 2, hatColor: 0, neck: 1, neckColor: 11, paws: 2 }) },
        { label: 'Black tie', values: wear({ hat: 4, neck: 2, neckColor: 5, paws: 1, pawsColor: 13 }) },
        { label: 'Movie star', values: wear({ eyewear: 4, neck: 4, neckColor: 15, tailwear: 2, saddle: 2, saddleColor: 5, saddleTrim: 15 }) }
      ];
      var FACE = {
        size: 100, headSize: 100, chub: 100, coat: 0, belly: 1, ears: 0, earSize: 100, face: 0, tuft: 1, cheeks: 40, eyes: 0, eyeSize: 100, eyeGap: 100, mouth: 1, blush: 0, eyeRing: 0,
        links: 7, tailSize: 100, tailTip: 0, curl: 100, pawSize: 100, gap: 0.4,
        fur: hue('Tangerine'), mark: hue('Chick Yellow'), nose: hue('Tangerine'), stripe: hue('Cocoa'), tipColor: hue('Tangerine'), iris: hue('Chick Yellow')
      };
      function dye(fur, mark, nose, stripe, tip) { return { fur: hue(fur), mark: hue(mark), nose: hue(nose), stripe: hue(stripe), tipColor: hue(tip), iris: hue(mark) }; } // the eye rims match the face, so only the dark eye shows
      var DYES = [
        dye('Tangerine', 'Chick Yellow', 'Tangerine', 'Cocoa', 'Tangerine'), dye('Cocoa', 'Cream', 'Peach', 'Licorice', 'Licorice'), dye('Licorice', 'Peach', 'Cocoa', 'Cocoa', 'Licorice'),
        dye('Silver', 'Blush', 'Cherry', 'Licorice', 'Silver'), dye('Gold', 'Butter', 'Peach', 'Tangerine', 'Tangerine'), dye('Cocoa', 'Cream', 'Cherry', 'Cherry', 'Cream'),
        dye('Bubblegum', 'Butter', 'Cherry', 'Violet', 'Violet'), dye('Peach', 'Butter', 'Tangerine', 'Cocoa', 'Cocoa')
      ];
      function monkey(label, dyes, values) { return { label: label, values: Object.assign({}, FACE, DYES[dyes], values) }; }
      var PRESETS = [
        { label: 'Default monkey', values: Object.assign({}, FACE, wear({})) },
        monkey('Capuchin', 1, { coat: 3, belly: 3, face: 2, ears: 2, tuft: 0, tailTip: 1, mouth: 1 }),
        monkey('Spider monkey', 2, { face: 1, belly: 0, ears: 2, tuft: 0, links: 9, tailSize: 92, tailTip: 1, mouth: 1 }),
        monkey('Snow monkey', 3, { face: 1, belly: 0, ears: 1, tuft: 0, mouth: 2, blush: 1, chub: 108, tailTip: 3, links: 5 }),
        monkey('Golden tamarin', 4, { face: 2, belly: 1, ears: 3, tuft: 3, cheeks: 80, tailTip: 2, links: 9 }),
        monkey('Sock monkey', 5, { coat: 1, belly: 0, face: 2, ears: 1, tuft: 2, tailTip: 4, mouth: 1, eyes: 1 }),
        monkey('Candy monkey', 6, { coat: 2, belly: 2, ears: 1, tuft: 2, tailTip: 4, blush: 1, mouth: 3 }),
        monkey('Chunky baby', 7, { chub: 114, headSize: 112, eyeSize: 116, cheeks: 100, links: 5, tailTip: 3, blush: 1, mouth: 1, earSize: 110 })
      ].concat(LOOKS);

      function slotOf(name) { return /^hat/.test(name) ? 'hat' : /^glasses/.test(name) ? 'eyewear' : /^neck/.test(name) ? 'neck' : /^saddle/.test(name) ? 'saddle' : /^paw/.test(name) ? 'paws' : /^tailwear/.test(name) ? 'tailwear' : /^hold/.test(name) ? 'hold' : null; }

      // What to do for each edited setting.
      var REACT = {
        size: 'hop', headSize: 'nod', chub: 'shimmy', coat: 'twirl', belly: 'hop', ears: 'shake', earSize: 'shake', face: 'tilt', tuft: 'nod', cheeks: 'nod', eyes: 'tilt', eyeSize: 'tilt', eyeGap: 'tilt', mouth: 'nod', blush: 'tilt',
        links: 'shimmy', tailSize: 'shimmy', tailTip: 'shimmy', curl: 'shimmy', pawSize: 'tap', gap: 'shimmy', hatSize: 'nod', hatTilt: 'tilt', holdSize: 'shimmy',
        fur: 'fluffUp', mark: 'fluffUp', nose: 'nod', stripe: 'hop', tipColor: 'shimmy', iris: 'tilt'
      };
      var WEAR = { // slot: [how it arrives, move, sprites, where]
        hat: ['drop', 'nod', ['star', 'spark'], 'head'], eyewear: ['slide', 'shake', ['spark', 'star'], 'head'], neck: ['pop', 'shimmy', ['heart'], 'chest'], saddle: ['drop', 'hop', ['spark', 'star'], 'chest'],
        paws: ['pop', 'wave', ['star'], 'legFR_1'], tailwear: ['slide', 'shimmy', ['heart', 'spark'], 'link2'], hold: ['pop', 'shimmy', ['heart', 'star'], 'link3']
      };
      // The joints for the stage.
      function skeleton(L, piv, p) {
        var neck = piv({ c: L.ball }), tail = L.chain.map(function (c, i) { var a = piv({ c: [c.x, L.links[i].r * 0.7, c.z] }); a.bend = c.bend; return a; }), A = L.arm;
        function at(s, c) { return piv({ c: [s * c[0], c[1], c[2]] }); }
        var arms = [['FL', -1], ['FR', 1]].map(function (q) { return [q[0], q[1], at(q[1], [L.side, SHOULDER[0], SHOULDER[1]]), at(q[1], A.elbow), at(q[1], A.wrist)]; });
        var legs = [['HL', -1], ['HR', 1]].map(function (q) { return [q[0], q[1], L.limbs[q[0]].chain.map(function (c) { return piv({ c: [c.x, 2.5, c.z] }); })]; });
        return {
          stand: piv({ c: [0, 0, 4] })[2], turn: -0.46,
          pose: function (o, root, about, t) {
            var B = { chest: root }, sway = clamp(o.waist + o.yawHead * 0.4, -0.5, 0.5), live = Pet.dancing() ? 1 : 0, m = root;
            B.head = about(root.clone(), neck, o.nod * 0.5, o.yawHead + 0.4, clamp(o.head * 0.7 - 0.1, -0.16, 0.16));
            tail.forEach(function (c, i) { m = about(m.clone(), c, 0, (i ? -0.42 * p.curl / 100 - c.bend : -0.5) + sway * 0.1 + live * 0.05 * Math.sin(t * 1.6 - i * 0.7) + o.wing * 0.08, 0); B['link' + i] = m; });
            arms.forEach(function (q) { // the hands come up in front of the belly
              var lift = Math.max(q[1] > 0 ? Math.max(o.footR, o.wingR * 1.6) : o.footL, 0) + o.wing * 0.3, e;
              B['leg' + q[0]] = about(root.clone(), q[2], -0.85 - lift * 0.9, 0, 0);
              e = B['leg' + q[0] + '_0'] = about(B['leg' + q[0]].clone(), q[3], -0.5 - lift * 0.2, 0, -q[1] * 0.3);
              B['leg' + q[0] + '_1'] = about(e.clone(), q[4], 1.25 + live * 0.1 * Math.sin(t * 3 + q[1]), -q[1] * (A.turn - 0.5), 0); // printed pointing outward, turned forward here
            });
            legs.forEach(function (q) {
              var up = Math.max(q[1] > 0 ? o.footL : o.footR, 0), e = root;
              q[2].forEach(function (c, i) { e = B['leg' + q[0] + '_' + i] = about(e.clone(), c, i ? 0 : -up * 0.4, q[1] * (i ? -0.05 : 0.06) + live * 0.05 * Math.sin(t * 2.4 + q[1]) * (i === 2 ? 1 : 0), 0); });
            });
            return B;
          }
        };
      }
      var page = petPage({
        pet: 'monkey', wardrobe: WARDROBE, wearLook: wear, looks: LOOKS, face: FACE, paints: ['fur', 'mark', 'nose', 'stripe', 'tipColor', 'iris'], chest: 'chest', build: buildMonkey, slotOf: slotOf, inPlace: /^(chest|leg|link|head)/, skeleton: skeleton, react: REACT, wear: WEAR,
        extras: [{ id: 'colors', label: 'Colors', colors: [['Fur', 'fur'], ['Face, belly, hands and feet', 'mark'], ['Nose', 'nose'], ['Stripes and patches', 'stripe'], ['Tail tip', 'tipColor'], ['Eye rims', 'iris']] }],
        shot: function (s) { return { looks: [0, 46, 124], hat: [0, 82, 74], eyewear: [0, 58, 50], neck: [0, 40, 54], saddle: [0, 38, 84, -10, [90, 60, -150]], paws: [18, 8, 44], tailwear: [22, 8, 62, -72, [110, 90, -110]], hold: [42, 24, 76, -84, [110, 60, -110]] }[s]; }, // centre x, y and height
        surprise: function () {
          return Object.assign({}, pick([DYES[0]].concat(DYES)), { coat: pick([0, 0, 1, 2, 3]), ears: pick([0, 0, 1, 2, 3]), belly: pick([0, 1, 1, 2, 3]), face: pick([0, 0, 1, 2]), tuft: pick([0, 1, 1, 2, 3]), tailTip: pick([0, 1, 2, 3, 4]), mouth: pick([1, 2, 2, 3]), blush: pick([0, 0, 1]) });
        },
        often: { hat: 0.85, eyewear: 0.35, neck: 0.7, saddle: 0.5, paws: 0.5, tailwear: 0.5, hold: 0.35 },
        boop: function (bone) { return { head: 'tilt', chest: 'shimmy', waist: 'shimmy', rump: 'hop', legFR: 'wave', legFL: 'tap', legHL: 'tap', legHR: 'tap' }[bone.split('_')[0]] || 'shimmy'; }
      });
      var PARTS = Object.assign({
        head: 'Head', ears: 'Ears', earLining: 'Ear lining', face: 'Face patch', headMarks: 'Head markings', eyeWhites: 'Eye rims', eyes: 'Eyes', shine: 'Eye sparkle', nose: 'Nose', mouth: 'Mouth', tongue: 'Tongue', blush: 'Blush',
        chest: 'Body', belly: 'Belly patch', chestMarks: 'Body markings'
      }, WORN, legParts({ _0: 'forearm or thigh', _1: 'hand or shin', _2: 'foot' }), tailParts(10));
      window.MM_GENERATOR = {
        code: 'MM-176',
        category: 'ARTICULATED // DRESS UP',
        title: 'Articulated Monkey',
        fileName: 'flexi-monkey',
        customStage: true, viewPosed: true, viewDelay: 900,
        minFrame: 160,
        coloredTabs: ['dress'],
        defaultColor: '#ff9232',
        palette: COLORS.map(function (c) { return { name: c[0], color: c[1] }; }),
        partNames: PARTS,
        parameters: [
          dial(FACE, 'Body', 'size', 'Size', 80, 180), dial(FACE, 'Body', 'headSize', 'Head size', 88, 118), dial(FACE, 'Body', 'chub', 'Chubbiness', 92, 116), select(FACE, 'Body', 'coat', 'Coat', COATS), select(FACE, 'Body', 'belly', 'Belly patch', BELLIES),
          select(FACE, 'Head', 'face', 'Face patch', FACES), select(FACE, 'Head', 'ears', 'Ears', EARS), dial(FACE, 'Head', 'earSize', 'Ear size', 75, 125), select(FACE, 'Head', 'tuft', 'Hair tuft', TUFTS), dial(FACE, 'Head', 'cheeks', 'Cheeks', 0, 100),
          select(FACE, 'Face', 'eyes', 'Eyes', EYES), dial(FACE, 'Face', 'eyeSize', 'Eye size', 75, 125), dial(FACE, 'Face', 'eyeGap', 'Eye spacing', 88, 112), select(FACE, 'Face', 'mouth', 'Mouth', MOUTHS), select(FACE, 'Face', 'eyeRing', 'Colored eye rims', ['Off', 'On']), select(FACE, 'Face', 'blush', 'Blush', ['Off', 'On']),
          { group: 'Tail', key: 'links', label: 'Tail links', unit: '', min: 4, max: 10, step: 1, value: 7 }, dial(FACE, 'Tail', 'tailSize', 'Tail thickness', 88, 115), dial(FACE, 'Tail', 'curl', 'Tail curl', 0, 100), select(FACE, 'Tail', 'tailTip', 'Tail tip', TAILS),
          dial(FACE, 'Hands and feet', 'pawSize', 'Hand and foot size', 85, 115),
          { group: 'Joints', key: 'gap', label: 'Joint clearance', unit: ' mm', min: 0.35, max: 0.5, step: 0.05, value: 0.4 }
        ].concat(page.fit, page.hidden),
        presets: PRESETS,
        tabs: [page.tab],
        build: page.build,
        buildLater: page.buildLater,
        easyDraw: true,
        supportAdvice: 'The monkey prints sitting up as shown, in one piece. Only the chin and the undersides of the ears overhang a little: if you add supports, use tree supports set to "on build plate only", so that none end up inside the joints. Red dots in the Print tab show where.',
        printMeshes: function (p, api, built) { return plateUp(page.meshes() || built, function () { return 'monkey'; }, never); }, // as shown, with every joint straight
        onStage: Pet.start,
        onFrame: Pet.frame,
        onPaint: page.onPaint,
        onPick: page.onPick
      };
