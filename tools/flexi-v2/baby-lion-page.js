      // -----------------------------------------------------------------------
      // The page: sliders, looks, reactions and the display / print poses
      // -----------------------------------------------------------------------
      var wear = looksFor(WARDROBE);
      var LOOKS = [
        { label: 'Cosy cub', values: wear({ hat: 2, neck: 1, saddle: 2, paws: 1, tailwear: 3 }) },
        { label: 'Birthday', values: wear({ hat: 1, neck: 2, neckColor: 8, saddle: 4, tailwear: 1, hold: 3, hatTilt: -8 }) },
        { label: 'Santa paws', values: wear({ hat: 3, neck: 5, paws: 1, pawsColor: 5, tailwear: 4 }) },
        { label: 'Safari ranger', values: wear({ hat: 7, neck: 3, neckColor: 13, paws: 2, pawsColor: 14, pawsTrim: 15, saddle: 3 }) },
        { label: 'Rainy day', values: wear({ hat: 7, hatColor: 1, hatTrim: 11, neck: 1, neckColor: 11, paws: 2 }) },
        { label: 'School run', values: wear({ hat: 10, eyewear: 1, saddle: 3, paws: 1 }) },
        { label: 'Little wizard', values: wear({ hat: 12, eyewear: 1, eyewearColor: 15, neck: 1, neckColor: 9, neckTrim: 15, hold: 4, tailwear: 2 }) },
        { label: 'Garden party', values: wear({ hat: 9, neck: 6, saddle: 5, hold: 1 }) },
        { label: 'Ballerina', values: wear({ hat: 10, neck: 4, saddle: 4, paws: 3, tailwear: 1, tailwearColor: 6 }) },
        { label: 'King of the jungle', values: wear({ hat: 5, neck: 4, neckColor: 15, neckTrim: 5, paws: 3, tailwear: 2, saddle: 1, saddleColor: 5, saddleTrim: 15 }) },
        { label: 'Black tie', values: wear({ hat: 4, neck: 2, neckColor: 5, paws: 1, pawsColor: 13 }) },
        { label: 'Movie star', values: wear({ eyewear: 4, neck: 4, neckColor: 15, tailwear: 2, saddle: 2, saddleColor: 5, saddleTrim: 15 }) }
      ];
      var FACE = {
        size: 100, headSize: 100, chub: 100, coat: 0, mane: 0, maneSize: 100, maneSegs: 3, beard: 1, ears: 0, earSize: 100, ruff: 0, cheeks: 60, eyes: 0, eyeSize: 100, eyeGap: 100, brows: 1, mouth: 1, whiskers: 1, blush: 0, eyeRing: 0, claws: 0,
        links: 8, tailSize: 100, tailTip: 0, curl: 100, pawSize: 100, pins: 2, gap: 0.4,
        fur: hue('Chick Yellow'), mark: hue('Cocoa'), nose: hue('Tangerine'), earIn: hue('Tangerine'), maneColor: hue('Tangerine'), tipColor: hue('Tangerine'), iris: hue('Chick Yellow'), pin: hue('Teal')
      };
      function dye(fur, mark, nose, mane, tip, iris) { return { fur: hue(fur), mark: hue(mark), nose: hue(nose), earIn: hue(nose), maneColor: hue(mane), tipColor: hue(tip), iris: hue(iris) }; }
      var DYES = [
        dye('Chick Yellow', 'Cocoa', 'Tangerine', 'Tangerine', 'Tangerine', 'Chick Yellow'), dye('Gold', 'Cocoa', 'Cocoa', 'Cocoa', 'Cocoa', 'Gold'), dye('Cream', 'Silver', 'Blush', 'Butter', 'Butter', 'Sky'),
        dye('Gold', 'Cocoa', 'Coral', 'Peach', 'Peach', 'Mint'), dye('Butter', 'Gold', 'Blush', 'Cream', 'Cocoa', 'Mint'), dye('Silver', 'Licorice', 'Bubblegum', 'Licorice', 'Licorice', 'Gold'),
        dye('Lilac', 'Violet', 'Bubblegum', 'Bubblegum', 'Bubblegum', 'Mint'), dye('Carrot', 'Licorice', 'Licorice', 'Cream', 'Cream', 'Gold')
      ];
      function lion(label, dyes, values) { return { label: label, values: Object.assign({}, FACE, DYES[dyes], values) }; }
      var PRESETS = [
        { label: 'Default lion cub', values: Object.assign({}, FACE, wear({})) },
        lion('Maned king', 0, { mane: 1, maneSize: 112, beard: 2, headSize: 108, ears: 2, mouth: 4, brows: 1, tailTip: 1 }),
        lion('Jointed mane', 0, { mane: 5, maneSize: 105, beard: 2, ears: 2, mouth: 1 }),
        lion('Lioness', 0, { mane: 4, beard: 0, ruff: 1, ears: 1, cheeks: 80, chub: 94, mouth: 1, tailTip: 0, mark: hue('Cocoa') }),
        lion('White lion', 2, { mane: 0, beard: 1, maneSize: 105, blush: 1 }),
        lion('Spotted cub', 3, { mane: 2, maneSize: 104, beard: 0, coat: 5, ears: 1, ruff: 1, chub: 108, headSize: 110, mouth: 3, blush: 1 }),
        lion('Tiger-striped cub', 7, { mane: 4, beard: 0, coat: 1, ruff: 1, ears: 0, whiskers: 2, mouth: 2, tailTip: 2 }),
        lion('Mohawk punk', 6, { mane: 3, maneSize: 110, beard: 0, ears: 0, brows: 1, mouth: 4, tailTip: 3, eyes: 1 }),
        lion('Barbary lion', 1, { mane: 1, maneSize: 108, beard: 2, coat: 4, mark: hue('Cocoa'), headSize: 104, mouth: 1 }),
        lion('Shadow lion', 5, { mane: 0, maneSize: 108, beard: 1, coat: 3, mark: hue('Licorice'), mouth: 1, iris: hue('Gold') })
      ].concat(LOOKS);

      function slotOf(name) { return /^hat/.test(name) ? 'hat' : /^glasses/.test(name) ? 'eyewear' : /^neck/.test(name) ? 'neck' : /^saddle/.test(name) ? 'saddle' : /^paw/.test(name) ? 'paws' : /^tailwear/.test(name) ? 'tailwear' : /^hold/.test(name) ? 'hold' : null; }

      // What to do for each edited setting.
      var REACT = {
        size: 'hop', headSize: 'nod', chub: 'shimmy', coat: 'twirl', mane: 'shake', maneSize: 'shake', beard: 'nod', ears: 'shake', earSize: 'shake', ruff: 'shake', cheeks: 'nod', eyes: 'tilt', eyeSize: 'tilt', eyeGap: 'tilt', brows: 'tilt', mouth: 'nod', whiskers: 'shake', blush: 'tilt',
        links: 'shimmy', tailSize: 'shimmy', tailTip: 'shimmy', curl: 'shimmy', pawSize: 'tap', pins: 'wave', gap: 'shimmy', hatSize: 'nod', hatTilt: 'tilt', holdSize: 'shimmy',
        fur: 'fluffUp', mark: 'fluffUp', nose: 'nod', maneColor: 'shake', tipColor: 'shimmy', iris: 'tilt', pin: 'wave'
      };
      var WEAR = { // slot: [how it arrives, move, sprites, where]
        hat: ['drop', 'nod', ['star', 'spark'], 'head'], eyewear: ['slide', 'shake', ['spark', 'star'], 'head'], neck: ['pop', 'shimmy', ['heart'], 'chest'], saddle: ['drop', 'hop', ['spark', 'star'], 'rump'],
        paws: ['pop', 'wave', ['star'], 'legFR_1'], tailwear: ['slide', 'shimmy', ['heart', 'spark'], 'link2'], hold: ['pop', 'shimmy', ['heart', 'star'], 'link3']
      };
      // The joints for the stage.
      function skeleton(L, piv, p) {
        var neck = piv({ c: L.ball }), waist = L.joints.map(piv), tail = L.chain.map(function (c, i) { var a = piv({ c: [c.x, L.links[i].r * 0.7, c.z] }); a.bend = c.bend; return a; });
        function hip(s, hind) { return piv({ c: [s * L.side[hind], hind ? HIP[0] : SHOULDER[0], hind ? HIP[1] : SHOULDER[1]] }); }
        var legs = { legFL: hip(-1, 0), legFR: hip(1, 0), legHL: hip(-1, 1), legHR: hip(1, 1) };
        var limbs = {};
        Object.keys(L.limbs).forEach(function (k) { limbs[k] = L.limbs[k].chain.map(function (c) { return piv({ c: [c.x, 2.3, c.z] }); }); });
        return {
          stand: piv({ c: [0, 0, -12] })[2], turn: -0.95,
          pose: function (o, root, about, t) {
            var B = { chest: root }, bend = clamp(o.waist, -0.2, 0.2), sway = clamp(o.waist + o.yawHead * 0.4, -0.5, 0.5), live = Pet.dancing() ? 1 : 0;
            B.head = about(about(about(root.clone(), neck, LEAN, 0, 0), neck, 0, clamp(o.yawHead + 0.75, -0.8, 0.8), 0), neck, o.nod * 0.5 - LEAN, 0, clamp(o.head * 0.7 - 0.36, -0.42, 0.3));
            if (L.mane) ['R', 'L'].forEach(function (k, n) { var m3 = B.head, sg = n ? -1 : 1; L.mane[k].forEach(function (j, i) { m3 = B['mane' + k + '_' + i] = about(m3.clone(), piv(j), 0, sg * (0.03 + o.yawHead * 0.05 * sg + 0.1 * o.wing + live * 0.04 * Math.sin(t * 2.4 - i * 0.8)), -sg * (0.05 * o.wing + live * 0.03 * Math.sin(t * 1.9 - i))); }); });
            B.waist = about(root.clone(), waist[0], 0, bend * 0.35, 0);
            B.rump = about(B.waist.clone(), waist[1], 0, bend * 0.35, 0);
            var m = B.rump;
            tail.forEach(function (c, i) { m = about(m.clone(), c, 0, (i ? -0.46 * p.curl / 100 - c.bend : -0.2) + sway * 0.1 + live * 0.05 * Math.sin(t * 1.6 - i * 0.7) + o.wing * 0.08, 0); B['link' + i] = m; });
            B.legFL = about(root.clone(), legs.legFL, -Math.max(o.footL, 0) * 0.8, 0, 0);
            B.legFR = about(root.clone(), legs.legFR, -Math.max(o.footR, o.wingR * 1.6, 0) * 0.8, 0, 0);
            B.legHL = about(B.rump.clone(), legs.legHL, -Math.max(o.footR, 0) * 0.35, 0, 0);
            B.legHR = about(B.rump.clone(), legs.legHR, -Math.max(o.footL, 0) * 0.35, 0, 0);
            [['FL', o.footL, -1], ['FR', Math.max(o.footR, o.wingR * 1.6), 1], ['HL', o.footR, -1], ['HR', o.footL, 1]].forEach(function (q) { // elbows, wrists and ankles
              var m2 = B['leg' + q[0]], up = Math.max(q[1], 0);
              limbs[q[0]].forEach(function (c, i) { m2 = B['leg' + q[0] + '_' + i] = about(m2.clone(), c, (i ? 0.4 : -0.3) * up + live * 0.08 * Math.sin(t * 3 + q[2]), q[2] * (i ? -0.12 : 0.1), 0); });
            });
            return B;
          }
        };
      }
      var page = petPage({
        pet: 'lion cub', wardrobe: WARDROBE, wearLook: wear, looks: LOOKS, face: FACE, paints: ['fur', 'mark', 'nose', 'earIn', 'maneColor', 'tipColor', 'iris', 'pin'], chest: 'chest', build: buildLion, slotOf: slotOf, inPlace: /^(chest|waist|rump|leg|link|head|mane[RL]_)/, skeleton: skeleton, react: REACT, wear: WEAR,
        extras: [{ id: 'colors', label: 'Colors', colors: [['Fur', 'fur'], ['Markings', 'mark'], ['Nose and claws', 'nose'], ['Inside of the ears', 'earIn'], ['Mane and beard', 'maneColor'], ['Tail tuft', 'tipColor'], ['Eye rims', 'iris'], ['Joint pins', 'pin']] }],
        shot: function (s) { return { looks: [12, 34, 150, -26, [70, 60, 200]], hat: [0, 56, 62, 8], eyewear: [0, 50, 46, 8], neck: [0, 28, 50, 8], saddle: [-6, 18, 100, -32, [130, 100, -170]], paws: [16, 8, 48, 14, [100, 80, 180]], tailwear: [0, 8, 90, -66, [200, 100, -10]], hold: [0, 10, 100, -80, [200, 90, -10]] }[s]; }, // centre x, y and height
        surprise: function () {
          return Object.assign({}, pick([DYES[0]].concat(DYES)), { coat: pick([0, 0, 1, 2, 3, 4, 5]), mane: pick([0, 0, 1, 2, 3, 4]), maneSize: pick([90, 100, 110, 120]), beard: pick([0, 1, 1, 2]), ears: pick([0, 0, 1, 2, 3, 4]), tailTip: pick([0, 0, 1, 2, 3, 4]), mouth: pick([1, 2, 2, 3, 4]), ruff: pick([0, 0, 1]), blush: pick([0, 0, 1]) });
        },
        often: { hat: 0.85, eyewear: 0.35, neck: 0.7, saddle: 0.5, paws: 0.5, tailwear: 0.5, hold: 0.35 },
        boop: function (bone) { return { head: 'tilt', chest: 'shimmy', waist: 'shimmy', rump: 'hop', legFR: 'wave', legFL: 'tap', legHL: 'tap', legHR: 'tap' }[bone.split('_')[0]] || 'shimmy'; }
      });
      var PARTS = Object.assign({
        head: 'Head', earLining: 'Ear lining', headMarks: 'Head markings', eyeWhites: 'Eye rims', eyes: 'Eyes', shine: 'Eye sparkle', brows: 'Brows', nose: 'Nose', mouth: 'Mouth', tongue: 'Tongue', fangs: 'Fangs', whiskers: 'Whiskers', blush: 'Blush',
        ears: 'Ears', chest: 'Chest', waist: 'Waist', rump: 'Rump', mane: 'Mane', beard: 'Beard', chestMarks: 'Chest markings', waistMarks: 'Waist markings', rumpMarks: 'Rump markings'
      }, WORN, legParts({ _0: 'lower leg', _1: 'paw', toes: 'toes', marks: 'leg markings', pin0: 'upper joint pin', pin1: 'lower joint pin' }), tailParts(9));
      ['L', 'R'].forEach(function (s) { for (var i = 0; i < 3; i++) PARTS['mane' + s + '_' + i] = (s === 'L' ? 'Left' : 'Right') + ' mane segment ' + (i + 1); });
      window.MM_GENERATOR = {
        code: 'MM-175',
        category: 'ARTICULATED // DRESS UP',
        title: 'Articulated Lion',
        fileName: 'flexi-lion',
        customStage: true, viewPosed: true, viewDelay: 900,
        minFrame: 160,
        coloredTabs: ['dress'],
        defaultColor: '#ffd84d',
        palette: COLORS.map(function (c) { return { name: c[0], color: c[1] }; }),
        partNames: PARTS,
        parameters: [
          dial(FACE, 'Body', 'size', 'Size', 80, 180), dial(FACE, 'Body', 'headSize', 'Head size', 88, 118), dial(FACE, 'Body', 'chub', 'Chubbiness', 92, 116), select(FACE, 'Body', 'coat', 'Coat', COATS), select(FACE, 'Body', 'pins', 'Joint pins', ['Off', 'One color', 'Green, orange and red']),
          select(FACE, 'Mane', 'mane', 'Mane style', MANES), dial(FACE, 'Mane', 'maneSize', 'Mane size', 80, 130), { group: 'Mane', key: 'maneSegs', label: 'Jointed mane segments per side', unit: '', min: 2, max: 3, step: 1, value: 3, showIf: function (p) { return p.mane === 5; } }, select(FACE, 'Mane', 'beard', 'Chest beard', BEARDS),
          select(FACE, 'Ears and cheeks', 'ears', 'Ears', EARS), dial(FACE, 'Ears and cheeks', 'earSize', 'Ear size', 75, 125), select(FACE, 'Ears and cheeks', 'ruff', 'Cheek fluff', ['Off', 'On'], { showIf: function (p) { return p.mane !== 5; } }), dial(FACE, 'Ears and cheeks', 'cheeks', 'Cheeks', 0, 100),
          select(FACE, 'Face', 'eyes', 'Eyes', EYES), dial(FACE, 'Face', 'eyeSize', 'Eye size', 70, 120), dial(FACE, 'Face', 'eyeGap', 'Eye spacing', 88, 112), select(FACE, 'Face', 'brows', 'Brows', ['Off', 'On']), select(FACE, 'Face', 'mouth', 'Mouth', MOUTHS), select(FACE, 'Face', 'whiskers', 'Whiskers', ['None', 'Dots', 'Dots and white whiskers']), select(FACE, 'Face', 'eyeRing', 'Colored eye rims', ['Off', 'On']), select(FACE, 'Face', 'blush', 'Blush', ['Off', 'On']),
          { group: 'Tail', key: 'links', label: 'Tail links', unit: '', min: 4, max: 9, step: 1, value: 8 }, dial(FACE, 'Tail', 'tailSize', 'Tail thickness', 88, 115), dial(FACE, 'Tail', 'curl', 'Tail curl', 25, 100), select(FACE, 'Tail', 'tailTip', 'Tail end', TAILS),
          dial(FACE, 'Paws', 'pawSize', 'Paw size', 85, 115), select(FACE, 'Paws', 'claws', 'Claws', ['Off', 'On']),
          { group: 'Joints', key: 'gap', label: 'Joint clearance', unit: ' mm', min: 0.4, max: 0.5, step: 0.05, value: 0.4 }
        ].concat(page.fit, page.hidden),
        presets: PRESETS,
        tabs: [page.tab],
        build: page.build,
        buildLater: page.buildLater,
        easyDraw: true,
        supportAdvice: 'The lion prints lying down as shown, in one piece. It needs a small support under the tip of the beard and the chin: use tree supports set to "on build plate only", so that none end up inside the joints. Red dots in the Print tab show where.',
        printMeshes: function (p, api, built) { return plateUp(page.meshes() || built, function () { return 'lion'; }, never); }, // as shown, with every joint straight
        onStage: Pet.start,
        onFrame: Pet.frame,
        onPaint: page.onPaint,
        onPick: page.onPick
      };
