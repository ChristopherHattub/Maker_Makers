      // -----------------------------------------------------------------------
      // The page: sliders, looks, reactions and the display / print poses
      // -----------------------------------------------------------------------
      var wear = looksFor(WARDROBE);
      var LOOKS = [
        { label: 'Cosy kitten', values: wear({ hat: 2, neck: 1, saddle: 2, paws: 1, tailwear: 3 }) },
        { label: 'Birthday', values: wear({ hat: 1, neck: 2, neckColor: 8, saddle: 4, tailwear: 1, hold: 3, hatTilt: -8 }) },
        { label: 'Santa paws', values: wear({ hat: 3, neck: 5, paws: 1, pawsColor: 5, tailwear: 4 }) },
        { label: 'Puss in boots', values: wear({ hat: 7, neck: 3, paws: 2, pawsColor: 14, pawsTrim: 15 }) },
        { label: 'Rainy day', values: wear({ hat: 7, hatColor: 1, hatTrim: 11, neck: 1, neckColor: 11, paws: 2 }) },
        { label: 'School run', values: wear({ hat: 10, eyewear: 1, saddle: 3, paws: 1 }) },
        { label: 'Little wizard', values: wear({ hat: 12, eyewear: 1, eyewearColor: 15, neck: 1, neckColor: 9, neckTrim: 15, hold: 4, tailwear: 2 }) },
        { label: 'Garden party', values: wear({ hat: 9, neck: 6, saddle: 5, hold: 1 }) },
        { label: 'Ballerina', values: wear({ hat: 10, neck: 4, saddle: 4, paws: 3, tailwear: 1, tailwearColor: 6 }) },
        { label: 'Royal kitty', values: wear({ hat: 5, neck: 4, neckColor: 15, neckTrim: 5, paws: 3, tailwear: 2 }) },
        { label: 'Black tie', values: wear({ hat: 4, neck: 2, neckColor: 5, paws: 1, pawsColor: 13 }) },
        { label: 'Movie star', values: wear({ eyewear: 4, neck: 4, neckColor: 15, tailwear: 2, saddle: 2, saddleColor: 5, saddleTrim: 15 }) }
      ];
      var FACE = {
        size: 100, headSize: 100, chub: 100, coat: 0, bib: 1, ears: 0, earSize: 100, ruff: 1, cheeks: 50, eyes: 0, eyeSize: 100, eyeGap: 100, brows: 1, mouth: 2, whiskers: 1, blush: 0,
        links: 7, tailSize: 100, tailTip: 0, curl: 100, pawSize: 100, pins: 1, gap: 0.4,
        fur: hue('Chick Yellow'), mark: hue('Tangerine'), nose: hue('Tangerine'), bibColor: hue('Tangerine'), tipColor: hue('Tangerine'), iris: hue('Chick Yellow'), pin: hue('Teal')
      };
      function dye(fur, mark, nose, bib, tip, iris) { return { fur: hue(fur), mark: hue(mark), nose: hue(nose), bibColor: hue(bib), tipColor: hue(tip), iris: hue(iris) }; }
      var DYES = [
        dye('Chick Yellow', 'Tangerine', 'Tangerine', 'Tangerine', 'Tangerine', 'Chick Yellow'), dye('Peach', 'Tangerine', 'Bubblegum', 'Cream', 'Cream', 'Mint'), dye('Silver', 'Licorice', 'Bubblegum', 'Cream', 'Licorice', 'Gold'),
        dye('Cream', 'Cocoa', 'Blush', 'Cream', 'Cocoa', 'Sky'), dye('Licorice', 'Cream', 'Blush', 'Cream', 'Cream', 'Gold'), dye('Lilac', 'Violet', 'Bubblegum', 'Cream', 'Violet', 'Mint'), dye('Bubblegum', 'Cherry', 'Cherry', 'Cream', 'Cream', 'Cream')
      ];
      function kitty(label, dyes, values) { return { label: label, values: Object.assign({}, FACE, DYES[dyes], values) }; }
      var PRESETS = [
        { label: 'Default kitten', values: Object.assign({}, FACE, wear({})) },
        kitty('Ginger tabby', 1, { coat: 1, bib: 3, mouth: 1, tailTip: 2 }),
        kitty('Silver tabby', 2, { coat: 1, bib: 0, ears: 3, tailTip: 1 }),
        kitty('Siamese', 3, { coat: 3, bib: 0, ruff: 0, chub: 92, mouth: 1, tailTip: 1 }),
        kitty('Tuxedo', 4, { coat: 4, bib: 3, mouth: 4, whiskers: 2, brows: 0 }),
        kitty('Calico', 3, { mark: hue('Tangerine'), coat: 2, tipColor: hue('Licorice'), ears: 1, bib: 0, blush: 1, mouth: 3 }),
        kitty('Candy cat', 5, { coat: 5, ears: 4, tailTip: 4, bib: 2, blush: 1, mouth: 3 }),
        kitty('Pudgy fold', 6, { ears: 2, chub: 112, headSize: 110, cheeks: 100, tailTip: 3, links: 4, blush: 1, mouth: 1 })
      ].concat(LOOKS);

      function slotOf(name) { return /^hat/.test(name) ? 'hat' : /^glasses/.test(name) ? 'eyewear' : /^neck/.test(name) ? 'neck' : /^saddle/.test(name) ? 'saddle' : /^paw/.test(name) ? 'paws' : /^tailwear/.test(name) ? 'tailwear' : /^hold/.test(name) ? 'hold' : null; }

      // What to do for each edited setting.
      var REACT = {
        size: 'hop', headSize: 'nod', chub: 'shimmy', coat: 'twirl', bib: 'hop', ears: 'shake', earSize: 'shake', ruff: 'shake', cheeks: 'nod', eyes: 'tilt', eyeSize: 'tilt', eyeGap: 'tilt', brows: 'tilt', mouth: 'nod', whiskers: 'shake', blush: 'tilt',
        links: 'shimmy', tailSize: 'shimmy', tailTip: 'shimmy', curl: 'shimmy', pawSize: 'tap', pins: 'wave', gap: 'shimmy', hatSize: 'nod', hatTilt: 'tilt', holdSize: 'shimmy',
        fur: 'fluffUp', mark: 'fluffUp', nose: 'nod', bibColor: 'hop', tipColor: 'shimmy', iris: 'tilt', pin: 'wave'
      };
      var WEAR = { // slot: [how it arrives, move, sprites, where]
        hat: ['drop', 'nod', ['star', 'spark'], 'head'], eyewear: ['slide', 'shake', ['spark', 'star'], 'head'], neck: ['pop', 'shimmy', ['heart'], 'chest'], saddle: ['drop', 'hop', ['spark', 'star'], 'rump'],
        paws: ['pop', 'wave', ['star'], 'legFR'], tailwear: ['slide', 'shimmy', ['heart', 'spark'], 'link2'], hold: ['pop', 'shimmy', ['heart', 'star'], 'link3']
      };
      // The joints for the stage.
      function skeleton(L, piv, p) {
        var neck = piv(L.jNeck), waist = L.joints.map(piv), tail = L.chain.map(function (c, i) { var a = piv({ c: [c.x, L.links[i].r * 0.7, c.z] }); a.bend = c.bend; return a; });
        function hip(s, hind) { return piv({ c: [s * L.side[hind], hind ? HIP[0] : SHOULDER[0], hind ? HIP[1] : SHOULDER[1]] }); }
        var legs = { legFL: hip(-1, 0), legFR: hip(1, 0), legHL: hip(-1, 1), legHR: hip(1, 1) };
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
            return B;
          }
        };
      }
      var page = petPage({
        pet: 'kitten', wardrobe: WARDROBE, wearLook: wear, looks: LOOKS, face: FACE, paints: ['fur', 'mark', 'nose', 'bibColor', 'tipColor', 'iris', 'pin'], chest: 'chest', build: buildCat, slotOf: slotOf, inPlace: /^(chest|waist|rump|leg|link)/, skeleton: skeleton, react: REACT, wear: WEAR,
        extras: [{ id: 'colors', label: 'Colors', colors: [['Fur', 'fur'], ['Markings', 'mark'], ['Nose, ears and toes', 'nose'], ['Bib', 'bibColor'], ['Tail tip', 'tipColor'], ['Eye rims', 'iris'], ['Joint pins', 'pin']] }],
        shot: function (s) { return { looks: [0, 46, 116], hat: [0, 86, 70], eyewear: [0, 62, 52], neck: [0, 42, 54], saddle: [0, 38, 80], paws: [18, 12, 44], tailwear: [0, 14, 90], hold: [0, 24, 100] }[s]; }, // centre x, y and height
        surprise: function () {
          return Object.assign({}, pick([DYES[0]].concat(DYES)), { coat: pick([0, 1, 1, 2, 3, 4, 5]), ears: pick([0, 0, 1, 2, 3, 4]), bib: pick([0, 1, 1, 2, 3]), tailTip: pick([0, 1, 2, 3, 4]), mouth: pick([1, 2, 2, 3, 4]), ruff: pick([0, 1, 1]), blush: pick([0, 0, 1]) });
        },
        often: { hat: 0.85, eyewear: 0.35, neck: 0.7, saddle: 0.5, paws: 0.5, tailwear: 0.5, hold: 0.35 },
        boop: function (bone) { return { head: 'tilt', chest: 'shimmy', waist: 'shimmy', rump: 'hop', legFR: 'wave', legFL: 'tap', legHL: 'tap', legHR: 'tap' }[bone] || 'shimmy'; }
      });
      var PARTS = Object.assign({
        head: 'Head', earLining: 'Ear lining', headMarks: 'Head markings', eyeWhites: 'Eye rims', eyes: 'Eyes', shine: 'Eye sparkle', brows: 'Brows', nose: 'Nose', mouth: 'Mouth', tongue: 'Tongue', fangs: 'Fangs', whiskers: 'Whiskers', blush: 'Blush',
        chest: 'Chest', waist: 'Waist', rump: 'Rump', bib: 'Bib', chestMarks: 'Chest markings', waistMarks: 'Waist markings', rumpMarks: 'Rump markings'
      }, WORN, legParts({ toes: 'toes', marks: 'leg markings', pin: 'joint pin' }), tailParts(9));
      window.MM_GENERATOR = {
        code: 'MM-172',
        category: 'ARTICULATED // DRESS UP',
        title: 'Articulated Cat',
        fileName: 'flexi-cat',
        customStage: true, viewPosed: true, viewDelay: 900,
        minFrame: 160,
        coloredTabs: ['dress'],
        defaultColor: '#ffd21f',
        palette: COLORS.map(function (c) { return { name: c[0], color: c[1] }; }),
        partNames: PARTS,
        parameters: [
          dial(FACE, 'Body', 'size', 'Size', 80, 180), dial(FACE, 'Body', 'headSize', 'Head size', 88, 118), dial(FACE, 'Body', 'chub', 'Chubbiness', 92, 116), select(FACE, 'Body', 'coat', 'Coat', COATS), select(FACE, 'Body', 'bib', 'Bib', BIBS), select(FACE, 'Body', 'pins', 'Joint pins', ['Off', 'On']),
          select(FACE, 'Ears and cheeks', 'ears', 'Ears', EARS), dial(FACE, 'Ears and cheeks', 'earSize', 'Ear size', 75, 125), select(FACE, 'Ears and cheeks', 'ruff', 'Cheek fluff', ['Off', 'On']), dial(FACE, 'Ears and cheeks', 'cheeks', 'Cheeks', 0, 100),
          select(FACE, 'Face', 'eyes', 'Eyes', EYES), dial(FACE, 'Face', 'eyeSize', 'Eye size', 70, 120), dial(FACE, 'Face', 'eyeGap', 'Eye spacing', 88, 112), select(FACE, 'Face', 'brows', 'Brows', ['Off', 'On']), select(FACE, 'Face', 'mouth', 'Mouth', MOUTHS), select(FACE, 'Face', 'whiskers', 'Whiskers', ['None', 'Fur color', 'White']), select(FACE, 'Face', 'blush', 'Blush', ['Off', 'On']),
          { group: 'Tail', key: 'links', label: 'Tail links', unit: '', min: 4, max: 9, step: 1, value: 7 }, dial(FACE, 'Tail', 'tailSize', 'Tail thickness', 88, 115), dial(FACE, 'Tail', 'curl', 'Tail curl', 0, 100), select(FACE, 'Tail', 'tailTip', 'Tail tip', TAILS),
          dial(FACE, 'Paws', 'pawSize', 'Paw size', 85, 115),
          { group: 'Joints', key: 'gap', label: 'Joint clearance', unit: ' mm', min: 0.3, max: 0.5, step: 0.05, value: 0.4 }
        ].concat(page.fit, page.hidden),
        presets: PRESETS,
        tabs: [page.tab],
        build: page.build,
        buildLater: page.buildLater,
        easyDraw: true,
        // Printed in two pieces: the body with its legs and tail, all joints in place, and the head, which clicks in afterwards.
        printMeshes: function (p, api, built) {
          var view = page.view();
          return plateUp(page.meshes() || built, function (e) { return view.parts[e.name].bone === 'head' ? 'head' : 'body'; }, never);
        },
        onStage: Pet.start,
        onFrame: Pet.frame,
        onPaint: page.onPaint,
        onPick: page.onPick
      };
