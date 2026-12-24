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
        size: 100, headSize: 100, chub: 100, coat: 0, belly: 1, ears: 0, earSize: 100, face: 0, tuft: 1, cheeks: 40, eyes: 0, eyeSize: 118, eyeGap: 100, mouth: 1, blush: 0,
        links: 8, tailSize: 100, tailTip: 0, curl: 100, pawSize: 100, gap: 0.4,
        fur: hue('Tangerine'), mark: hue('Chick Yellow'), nose: hue('Tangerine'), stripe: hue('Cocoa'), tipColor: hue('Tangerine'), iris: hue('Chick Yellow')
      };
      function dye(fur, mark, nose, stripe, tip) { return { fur: hue(fur), mark: hue(mark), nose: hue(nose), stripe: hue(stripe), tipColor: hue(tip), iris: hue(mark) }; } // the eye rims match the face, so only the dark eye shows
      var DYES = [
        dye('Tangerine', 'Chick Yellow', 'Tangerine', 'Cocoa', 'Tangerine'), dye('Cocoa', 'Cream', 'Peach', 'Liquorice', 'Liquorice'), dye('Liquorice', 'Peach', 'Cocoa', 'Cocoa', 'Liquorice'),
        dye('Silver', 'Blush', 'Cherry', 'Liquorice', 'Silver'), dye('Gold', 'Butter', 'Peach', 'Tangerine', 'Tangerine'), dye('Cocoa', 'Cream', 'Cherry', 'Cherry', 'Cream'),
        dye('Bubblegum', 'Butter', 'Cherry', 'Violet', 'Violet'), dye('Peach', 'Butter', 'Tangerine', 'Cocoa', 'Cocoa')
      ];
      function monkey(label, dyes, values) { return { label: label, values: Object.assign({}, FACE, DYES[dyes], values) }; }
      var PRESETS = [
        { label: 'Default monkey', values: Object.assign({}, FACE, wear({})) },
        monkey('Capuchin', 1, { coat: 3, belly: 3, face: 2, ears: 2, tuft: 0, tailTip: 1, mouth: 1 }),
        monkey('Spider monkey', 2, { face: 1, belly: 0, ears: 2, tuft: 0, links: 9, tailSize: 92, tailTip: 1, eyeSize: 118, mouth: 1 }),
        monkey('Snow monkey', 3, { face: 1, belly: 0, ears: 1, tuft: 0, mouth: 2, blush: 1, chub: 108, tailTip: 3, links: 5 }),
        monkey('Golden tamarin', 4, { face: 2, belly: 1, ears: 3, tuft: 3, cheeks: 80, tailTip: 2, links: 9 }),
        monkey('Sock monkey', 5, { coat: 1, belly: 0, face: 2, ears: 1, tuft: 2, tailTip: 4, mouth: 1, eyes: 1 }),
        monkey('Candy monkey', 6, { coat: 2, belly: 2, ears: 1, tuft: 2, tailTip: 4, blush: 1, mouth: 3 }),
        monkey('Chunky baby', 7, { chub: 114, headSize: 112, eyeSize: 140, cheeks: 100, links: 5, tailTip: 3, blush: 1, mouth: 1, earSize: 110 })
      ].concat(LOOKS);

      function slotOf(name) { return /^hat/.test(name) ? 'hat' : /^glasses/.test(name) ? 'eyewear' : /^neck/.test(name) ? 'neck' : /^saddle/.test(name) ? 'saddle' : /^paw/.test(name) ? 'paws' : /^tailwear/.test(name) ? 'tailwear' : /^hold/.test(name) ? 'hold' : null; }

      // What to do for each edited setting.
      var REACT = {
        size: 'hop', headSize: 'nod', chub: 'shimmy', coat: 'twirl', belly: 'hop', ears: 'shake', earSize: 'shake', face: 'tilt', tuft: 'nod', cheeks: 'nod', eyes: 'tilt', eyeSize: 'tilt', eyeGap: 'tilt', mouth: 'nod', blush: 'tilt',
        links: 'shimmy', tailSize: 'shimmy', tailTip: 'shimmy', curl: 'shimmy', pawSize: 'tap', gap: 'shimmy', hatSize: 'nod', hatTilt: 'tilt', holdSize: 'shimmy',
        fur: 'fluffUp', mark: 'fluffUp', nose: 'nod', stripe: 'hop', tipColor: 'shimmy', iris: 'tilt'
      };
      var WEAR = { // slot: [how it arrives, move, sprites, where]
        hat: ['drop', 'nod', ['star', 'spark'], 'head'], eyewear: ['slide', 'shake', ['spark', 'star'], 'head'], neck: ['pop', 'shimmy', ['heart'], 'chest'], saddle: ['drop', 'hop', ['spark', 'star'], 'rump'],
        paws: ['pop', 'wave', ['star'], 'legFR_1'], tailwear: ['slide', 'shimmy', ['heart', 'spark'], 'link2'], hold: ['pop', 'shimmy', ['heart', 'star'], 'link3']
      };
      // The joints for the stage.
      function skeleton(L, piv, p) {
        var neck = piv(L.jNeck), waist = L.joints.map(piv), tail = L.chain.map(function (c, i) { var a = piv({ c: [c.x, L.links[i].r * 0.7, c.z] }); a.bend = c.bend; return a; });
        function hip(s, hind) { return piv({ c: [s * L.side[hind], hind ? HIP[0] : SHOULDER[0], hind ? HIP[1] : SHOULDER[1]] }); }
        var legs = { legFL: hip(-1, 0), legFR: hip(1, 0), legHL: hip(-1, 1), legHR: hip(1, 1) };
        var limbs = {};
        Object.keys(L.limbs).forEach(function (k) { limbs[k] = L.limbs[k].chain.map(function (c) { return piv({ c: [c.x, 2.3, c.z] }); }); });
        return {
          stand: piv({ c: [0, 0, -12] })[2], turn: -0.72,
          pose: function (o, root, about, t) {
            var B = { chest: root }, bend = clamp(o.waist, -0.2, 0.2), sway = clamp(o.waist + o.yawHead * 0.4, -0.5, 0.5), live = Pet.dancing() ? 1 : 0;
            B.head = about(root.clone(), neck, o.nod * 0.7, o.yawHead + 0.3, o.head * 0.7 + 0.06);
            B.waist = about(root.clone(), waist[0], 0, bend * 0.35, 0);
            B.rump = about(B.waist.clone(), waist[1], 0, bend * 0.35, 0);
            var m = B.rump;
            tail.forEach(function (c, i) { m = about(m.clone(), c, 0, (i ? -0.46 * p.curl / 100 - c.bend : -0.2) + sway * 0.1 + live * 0.05 * Math.sin(t * 1.6 - i * 0.7) + o.wing * 0.08, 0); B['link' + i] = m; });
            B.legFL = about(root.clone(), legs.legFL, -Math.max(o.footL, 0) * 0.8, 0, 0);
            B.legFR = about(root.clone(), legs.legFR, -Math.max(o.footR, o.wingR * 1.6, 0) * 0.8, 0, 0);
            B.legHL = about(B.rump.clone(), legs.legHL, -Math.max(o.footR, 0) * 0.35, 0, 0);
            B.legHR = about(B.rump.clone(), legs.legHR, -Math.max(o.footL, 0) * 0.35, 0, 0);
            // elbows and wrists lift the hands, knees and ankles bring the feet round to the front
            [['FL', o.footL, -1], ['FR', Math.max(o.footR, o.wingR * 1.6), 1]].forEach(function (q) {
              var up = Math.max(q[1], 0), e = B['leg' + q[0] + '_0'] = about(B['leg' + q[0]].clone(), limbs[q[0]][0], -0.12 - up * 0.2, -q[2] * 0.12, 0);
              B['leg' + q[0] + '_1'] = about(e.clone(), limbs[q[0]][1], 0.12 + live * 0.14 * Math.sin(t * 3 + q[2]), -q[2] * 0.12, 0);
            });
            [['HL', -1], ['HR', 1]].forEach(function (q) {
              var e = B['leg' + q[0] + '_0'] = about(B['leg' + q[0]].clone(), limbs[q[0]][0], 0, -q[1] * 0.3, 0);
              B['leg' + q[0] + '_1'] = about(e.clone(), limbs[q[0]][1], 0, -q[1] * (0.3 + live * 0.12 * Math.sin(t * 2.4)), 0);
            });
            return B;
          }
        };
      }
      var page = petPage({
        pet: 'monkey', wardrobe: WARDROBE, wearLook: wear, looks: LOOKS, face: FACE, paints: ['fur', 'mark', 'nose', 'stripe', 'tipColor', 'iris'], chest: 'chest', build: buildMonkey, slotOf: slotOf, inPlace: /^(chest|waist|rump|leg|link)/, skeleton: skeleton, react: REACT, wear: WEAR,
        extras: [{ id: 'colors', label: 'Colours', colors: [['Fur', 'fur'], ['Face, belly, hands and feet', 'mark'], ['Nose', 'nose'], ['Stripes and patches', 'stripe'], ['Tail tip', 'tipColor'], ['Eye rims', 'iris']] }],
        shot: function (s) { return { looks: [0, 46, 124], hat: [0, 82, 74], eyewear: [0, 58, 50], neck: [0, 40, 54], saddle: [0, 36, 80], paws: [18, 8, 44], tailwear: [0, 14, 100], hold: [0, 24, 110] }[s]; }, // centre x, y and height
        surprise: function () {
          return Object.assign({}, pick([DYES[0]].concat(DYES)), { coat: pick([0, 0, 1, 2, 3]), ears: pick([0, 0, 1, 2, 3]), belly: pick([0, 1, 1, 2, 3]), face: pick([0, 0, 1, 2]), tuft: pick([0, 1, 1, 2, 3]), tailTip: pick([0, 1, 2, 3, 4]), mouth: pick([1, 2, 2, 3]), blush: pick([0, 0, 1]) });
        },
        often: { hat: 0.85, eyewear: 0.35, neck: 0.7, saddle: 0.5, paws: 0.5, tailwear: 0.5, hold: 0.35 },
        boop: function (bone) { return { head: 'tilt', chest: 'shimmy', waist: 'shimmy', rump: 'hop', legFR: 'wave', legFL: 'tap', legHL: 'tap', legHR: 'tap' }[bone.split('_')[0]] || 'shimmy'; }
      });
      var PARTS = Object.assign({
        head: 'Head', earLining: 'Ear lining', face: 'Face patch', headMarks: 'Head markings', eyeWhites: 'Eye rims', eyes: 'Eyes', shine: 'Eye sparkle', nose: 'Nose', mouth: 'Mouth', tongue: 'Tongue', blush: 'Blush',
        chest: 'Chest', waist: 'Waist', rump: 'Rump', belly: 'Belly patch', chestMarks: 'Chest markings', waistMarks: 'Waist markings', rumpMarks: 'Rump markings'
      }, WORN, legParts({ _0: 'forearm or shin', _1: 'hand or foot' }), tailParts(10));
      window.MM_GENERATOR = {
        code: 'MM-176',
        category: 'FLEXI // DRESS UP',
        title: 'Flexi Monkey',
        fileName: 'flexi-monkey',
        customStage: true,
        minFrame: 160,
        coloredTabs: ['dress'],
        defaultColor: '#ff9232',
        palette: COLORS.map(function (c) { return { name: c[0], color: c[1] }; }),
        partNames: PARTS,
        parameters: [
          dial(FACE, 'Body', 'size', 'Size', 80, 180), dial(FACE, 'Body', 'headSize', 'Head size', 88, 118), dial(FACE, 'Body', 'chub', 'Chubbiness', 92, 116), select(FACE, 'Body', 'coat', 'Coat', COATS), select(FACE, 'Body', 'belly', 'Belly patch', BELLIES),
          select(FACE, 'Head', 'face', 'Face patch', FACES), select(FACE, 'Head', 'ears', 'Ears', EARS), dial(FACE, 'Head', 'earSize', 'Ear size', 75, 125), select(FACE, 'Head', 'tuft', 'Hair tuft', TUFTS), dial(FACE, 'Head', 'cheeks', 'Cheeks', 0, 100),
          select(FACE, 'Face', 'eyes', 'Eyes', EYES), dial(FACE, 'Face', 'eyeSize', 'Eye size', 90, 150), dial(FACE, 'Face', 'eyeGap', 'Eye spacing', 88, 112), select(FACE, 'Face', 'mouth', 'Mouth', MOUTHS), select(FACE, 'Face', 'blush', 'Blush', ['Off', 'On']),
          { group: 'Tail', key: 'links', label: 'Tail links', unit: '', min: 4, max: 10, step: 1, value: 8 }, dial(FACE, 'Tail', 'tailSize', 'Tail thickness', 88, 115), dial(FACE, 'Tail', 'curl', 'Tail curl', 0, 100), select(FACE, 'Tail', 'tailTip', 'Tail tip', TAILS),
          dial(FACE, 'Hands and feet', 'pawSize', 'Hand and foot size', 85, 115),
          { group: 'Joints', key: 'gap', label: 'Joint clearance', unit: ' mm', min: 0.3, max: 0.5, step: 0.05, value: 0.4 }
        ].concat(page.fit, page.hidden),
        presets: PRESETS,
        tabs: [page.tab],
        build: page.build,
        buildLater: page.buildLater,
        easyDraw: true,
        // Printed in two pieces: the body with its arms, legs and tail, all joints in place, and the head, which clicks in afterwards.
        printMeshes: function (p, api, built) {
          var view = page.view();
          return plateUp(page.meshes() || built, function (e) { return view.parts[e.name].bone === 'head' ? 'head' : 'body'; }, never);
        },
        onStage: Pet.start,
        onFrame: Pet.frame,
        onPaint: page.onPaint,
        onPick: page.onPick
      };
