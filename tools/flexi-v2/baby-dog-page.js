      // -----------------------------------------------------------------------
      // The page: sliders, looks, reactions and the display / print poses
      // -----------------------------------------------------------------------
      var wear = looksFor(WARDROBE);
      var LOOKS = [
        { label: 'Cosy pup', values: wear({ hat: 2, neck: 1, saddle: 2, paws: 1, tailwear: 3 }) },
        { label: 'Birthday', values: wear({ hat: 1, neck: 2, neckColor: 8, saddle: 4, tailwear: 1, hold: 3, hatTilt: -8 }) },
        { label: 'Santa paws', values: wear({ hat: 3, neck: 5, paws: 1, pawsColor: 5, tailwear: 4 }) },
        { label: 'Pup in boots', values: wear({ hat: 7, neck: 3, paws: 2, pawsColor: 14, pawsTrim: 15 }) },
        { label: 'Rainy day', values: wear({ hat: 7, hatColor: 1, hatTrim: 11, neck: 1, neckColor: 11, paws: 2 }) },
        { label: 'School run', values: wear({ hat: 10, eyewear: 1, saddle: 3, paws: 1 }) },
        { label: 'Little wizard', values: wear({ hat: 12, eyewear: 1, eyewearColor: 15, neck: 1, neckColor: 9, neckTrim: 15, hold: 4, tailwear: 2 }) },
        { label: 'Garden party', values: wear({ hat: 9, neck: 6, saddle: 5, hold: 1 }) },
        { label: 'Ballerina', values: wear({ hat: 10, neck: 4, saddle: 4, paws: 3, tailwear: 1, tailwearColor: 6 }) },
        { label: 'Royal pup', values: wear({ hat: 5, neck: 4, neckColor: 15, neckTrim: 5, paws: 3, tailwear: 2 }) },
        { label: 'Black tie', values: wear({ hat: 4, neck: 2, neckColor: 5, paws: 1, pawsColor: 13 }) },
        { label: 'Movie star', values: wear({ eyewear: 4, neck: 4, neckColor: 15, tailwear: 2, saddle: 2, saddleColor: 5, saddleTrim: 15 }) }
      ];
      var FACE = {
        size: 100, headSize: 100, chub: 100, rings: 1, bodyLen: 100, coat: 0, bib: 0, pins: 1, ears: 0, earSize: 100, ruff: 0, cheeks: 50, muzzle: 100, muzzleW: 100, maskSize: 100, wrinkles: 0,
        eyes: 0, eyeSize: 100, eyeGap: 100, brows: 0, mouth: 1, blush: 0, links: 5, tailSize: 100, tailTip: 0, curl: 100, pawSize: 100, gap: 0.4,
        fur: hue('Chick Yellow'), mark: hue('Tangerine'), mask: hue('Tangerine'), earC: hue('Tangerine'), earIn: hue('Peach'), nose: hue('Liquorice'), bibColor: hue('Cream'), tipColor: hue('Tangerine'), iris: hue('Chick Yellow'), pin: hue('Teal')
      };
      function dye(fur, mark, mask, ear, lining, nose, bib, tip, iris) { return { fur: hue(fur), mark: hue(mark), mask: hue(mask), earC: hue(ear), earIn: hue(lining), nose: hue(nose), bibColor: hue(bib), tipColor: hue(tip), iris: hue(iris) }; }
      var DYES = [
        dye('Chick Yellow', 'Tangerine', 'Tangerine', 'Tangerine', 'Peach', 'Cocoa', 'Cream', 'Tangerine', 'Chick Yellow'), // 0 frenchie
        dye('Carrot', 'Gold', 'Cream', 'Carrot', 'Gold', 'Carrot', 'Cream', 'Gold', 'Chick Yellow'), // 1 corgi
        dye('Chick Yellow', 'Tangerine', 'Tangerine', 'Tangerine', 'Peach', 'Tangerine', 'Chick Yellow', 'Tangerine', 'Chick Yellow'), // 2 dachshund
        dye('Slate', 'Cream', 'Cream', 'Slate', 'Cream', 'Liquorice', 'Cream', 'Cream', 'Sky'), // 3 husky
        dye('Chick Yellow', 'Liquorice', 'Liquorice', 'Tangerine', 'Peach', 'Cocoa', 'Chick Yellow', 'Chick Yellow', 'Cocoa'), // 4 pug
        dye('Cream', 'Liquorice', 'Liquorice', 'Liquorice', 'Blush', 'Liquorice', 'Cream', 'Liquorice', 'Cream'), // 5 dalmatian
        dye('Bubblegum', 'Cherry', 'Cream', 'Cherry', 'Blush', 'Cherry', 'Cream', 'Cream', 'Cream'), // 6 candy
        dye('Cocoa', 'Cream', 'Cream', 'Cocoa', 'Peach', 'Liquorice', 'Cream', 'Cream', 'Chick Yellow') // 7 brown and white
      ];
      function dog(label, dyes, values) { return { label: label, values: Object.assign({}, FACE, DYES[dyes], values) }; }
      var PRESETS = [
        { label: 'Default pup', values: Object.assign({}, FACE, wear({})) },
        dog('French bulldog', 0, { neck: 7, ears: 1, earSize: 104, muzzle: 40, muzzleW: 118, headSize: 108, chub: 108, coat: 1, maskSize: 100, wrinkles: 2, mouth: 0, links: 3, tailSize: 100, tailTip: 0, cheeks: 80, eyeSize: 112, eyeGap: 110, pawSize: 100, bodyLen: 98 }),
        dog('Corgi', 1, { neck: 7, neckColor: hue('Gold'), neckTrim: hue('Teal'), ears: 0, earSize: 118, muzzle: 100, muzzleW: 96, headSize: 104, chub: 108, coat: 3, bib: 1, ruff: 1, mouth: 1, links: 3, tailTip: 3, tailSize: 95, brows: 0, bodyLen: 104, cheeks: 70 }),
        dog('Dachshund', 2, { neck: 7, ears: 2, earSize: 104, muzzle: 135, muzzleW: 88, headSize: 98, chub: 92, rings: 3, bodyLen: 96, coat: 4, mouth: 1, links: 7, tailTip: 1, tailSize: 92, cheeks: 30, eyeGap: 96 }),
        dog('Husky', 3, { neck: 7, neckColor: hue('Gold'), neckTrim: hue('Tangerine'), ears: 0, earSize: 106, muzzle: 108, muzzleW: 96, headSize: 106, chub: 104, coat: 2, bib: 1, ruff: 1, mouth: 1, links: 5, tailTip: 2, tailSize: 106, eyes: 0, brows: 0, cheeks: 75, maskSize: 104 }),
        dog('Pug', 4, { neck: 7, ears: 3, earSize: 105, muzzle: 34, muzzleW: 108, headSize: 112, chub: 110, coat: 1, maskSize: 106, wrinkles: 2, mouth: 0, links: 3, tailTip: 4, tailSize: 105, eyeSize: 122, eyeGap: 106, cheeks: 90, bodyLen: 100 }),
        dog('Dalmatian', 5, { ears: 2, earSize: 100, muzzle: 118, headSize: 100, coat: 5, mouth: 3, links: 6, tailTip: 1, blush: 1 }),
        dog('Candy pup', 6, { ears: 4, earSize: 112, muzzle: 90, coat: 5, mouth: 3, links: 4, tailTip: 3, bib: 2, blush: 1, rings: 2, bodyLen: 96 }),
        dog('Brown and white', 7, { ears: 4, earSize: 108, muzzle: 104, coat: 2, bib: 3, ruff: 1, mouth: 3, links: 5, tailTip: 2, maskSize: 96 })
      ].concat(LOOKS);

      function slotOf(name) { return /^hat/.test(name) ? 'hat' : /^glasses/.test(name) ? 'eyewear' : /^neck/.test(name) ? 'neck' : /^saddle/.test(name) ? 'saddle' : /^paw/.test(name) ? 'paws' : /^tailwear/.test(name) ? 'tailwear' : /^hold/.test(name) ? 'hold' : null; }

      // What to do for each edited setting.
      var REACT = {
        size: 'hop', headSize: 'nod', chub: 'shimmy', coat: 'twirl', bib: 'hop', ears: 'shake', earSize: 'shake', ruff: 'shake', cheeks: 'nod', muzzle: 'nod', muzzleW: 'nod', maskSize: 'nod', wrinkles: 'nod', rings: 'shimmy', bodyLen: 'shimmy', eyes: 'tilt', eyeSize: 'tilt', eyeGap: 'tilt', brows: 'tilt', mouth: 'nod', blush: 'tilt',
        links: 'shimmy', tailSize: 'shimmy', tailTip: 'shimmy', curl: 'shimmy', pawSize: 'tap', pins: 'wave', gap: 'shimmy', hatSize: 'nod', hatTilt: 'tilt', holdSize: 'shimmy',
        fur: 'fluffUp', mark: 'fluffUp', mask: 'nod', earC: 'shake', earIn: 'shake', nose: 'nod', bibColor: 'hop', tipColor: 'shimmy', iris: 'tilt', pin: 'wave'
      };
      var WEAR = { // slot: [how it arrives, move, sprites, where]
        hat: ['drop', 'nod', ['star', 'spark'], 'head'], eyewear: ['slide', 'shake', ['spark', 'star'], 'head'], neck: ['pop', 'shimmy', ['heart'], 'chest'], saddle: ['drop', 'hop', ['spark', 'star'], 'rump'],
        paws: ['pop', 'wave', ['star'], 'legFR'], tailwear: ['slide', 'shimmy', ['heart', 'spark'], 'link2'], hold: ['pop', 'shimmy', ['heart', 'star'], 'link3']
      };
      // The joints for the stage.
      function skeleton(L, piv, p) {
        var neck = piv(L.jNeck), joints = L.joints.map(piv), tail = L.chain.map(function (c, i) { var a = piv({ c: [c.x, L.links[i].r * 0.7, c.z] }); a.bend = c.bend; return a; }), nr = L.rings;
        function hip(s, hind) { return piv({ c: [s * L.side[hind], hind ? L.hip[0] : SHOULDER[0], hind ? L.hip[1] : SHOULDER[1]] }); }
        var legs = { legFL: hip(-1, 0), legFR: hip(1, 0), legHL: hip(-1, 1), legHR: hip(1, 1) };
        return {
          stand: piv({ c: [0, 0, -L.z1 * 0.5 - 2] })[2], turn: -0.72,
          pose: function (o, root, about, t) {
            var B = { chest: root }, bend = clamp(o.waist, -0.2, 0.2), sway = clamp(o.waist + o.yawHead * 0.4, -0.5, 0.5), live = Pet.dancing() ? 1 : 0, names = ['chest', 'waist', 'waist2', 'waist3'], m = root, k;
            B.head = about(root.clone(), neck, o.nod * 0.7, o.yawHead + 0.18, o.head * 0.7 + 0.04);
            for (k = 0; k <= nr; k++) { m = about(m.clone(), joints[k], 0, bend * 0.5 / (nr + 0.5), 0); B[k < nr ? names[k + 1] : 'rump'] = m; }
            tail.forEach(function (c, i) { m = about(m.clone(), c, i < 3 ? 0.34 : 0, (i ? -0.3 * p.curl / 100 - c.bend : -0.15) + sway * 0.1 + live * 0.05 * Math.sin(t * 1.6 - i * 0.7) + o.wing * 0.08, 0); B['link' + i] = m; });
            B.legFL = about(root.clone(), legs.legFL, -Math.max(o.footL, 0) * 0.8, 0, 0);
            B.legFR = about(root.clone(), legs.legFR, -Math.max(o.footR, o.wingR * 1.6, 0) * 0.8, 0, 0);
            B.legHL = about(B.rump.clone(), legs.legHL, -Math.max(o.footR, 0) * 0.35, 0, 0);
            B.legHR = about(B.rump.clone(), legs.legHR, -Math.max(o.footL, 0) * 0.35, 0, 0);
            return B;
          }
        };
      }
      var page = petPage({
        pet: 'puppy', wardrobe: WARDROBE, wearLook: wear, looks: LOOKS, face: FACE, paints: ['fur', 'mark', 'mask', 'earC', 'earIn', 'nose', 'bibColor', 'tipColor', 'iris', 'pin'], chest: 'chest', build: buildDog, slotOf: slotOf, inPlace: /^(chest|waist|rump|leg|link)/, skeleton: skeleton, react: REACT, wear: WEAR,
        extras: [{ id: 'colors', label: 'Colours', colors: [['Fur', 'fur'], ['Patches and spots', 'mark'], ['Face mask and blaze', 'mask'], ['Ears', 'earC'], ['Ear lining', 'earIn'], ['Nose and toes', 'nose'], ['Chest and socks', 'bibColor'], ['Tail tip', 'tipColor'], ['Eye rims', 'iris'], ['Joint pins', 'pin']] }],
        shot: function (s) { return { looks: [0, 38, 120], hat: [0, 68, 62], eyewear: [0, 57, 50], neck: [0, 36, 54], saddle: [0, 34, 80], paws: [18, 10, 44], tailwear: [0, 14, 90], hold: [0, 24, 100] }[s]; }, // centre x, y and height
        surprise: function () {
          return Object.assign({}, pick(DYES), { coat: pick([0, 1, 1, 2, 3, 4, 5]), ears: pick([0, 1, 2, 3, 4]), bib: pick([0, 1, 1, 2, 3]), tailTip: pick([0, 1, 2, 3, 4]), mouth: pick([1, 2, 2, 3, 4]), ruff: pick([0, 1, 1]), blush: pick([0, 0, 1]), muzzle: pick([40, 70, 100, 100, 130]), rings: pick([1, 1, 2, 3]), wrinkles: pick([0, 0, 1, 2]) });
        },
        often: { hat: 0.85, eyewear: 0.35, neck: 0.7, saddle: 0.5, paws: 0.5, tailwear: 0.5, hold: 0.35 },
        boop: function (bone) { return { head: 'tilt', chest: 'shimmy', waist: 'shimmy', rump: 'hop', legFR: 'wave', legFL: 'tap', legHL: 'tap', legHR: 'tap' }[bone] || 'shimmy'; }
      });
      var PARTS = Object.assign({
        head: 'Head', earLining: 'Ear lining', headMarks: 'Head markings', headMask: 'Face mask', ears: 'Ears', wrinkles: 'Wrinkles', eyeWhites: 'Eye rims', eyes: 'Eyes', shine: 'Eye sparkle', brows: 'Brows', nose: 'Nose', mouth: 'Mouth', tongue: 'Tongue', fangs: 'Fangs', blush: 'Blush',
        chest: 'Chest', waist: 'Waist', waist2: 'Waist 2', waist3: 'Waist 3', rump: 'Rump', bib: 'Bib', chestMarks: 'Chest markings', waistMarks: 'Waist markings', waist2Marks: 'Waist 2 markings', waist3Marks: 'Waist 3 markings', rumpMarks: 'Rump markings'
      }, WORN, legParts({ toes: 'toes', marks: 'socks', pin: 'joint pin' }), tailParts(9));
      window.MM_GENERATOR = {
        code: 'MM-174',
        category: 'FLEXI // DRESS UP',
        title: 'Flexi Dog',
        fileName: 'flexi-dog',
        customStage: true,
        minFrame: 160,
        coloredTabs: ['dress'],
        defaultColor: '#ffd21f',
        palette: COLORS.map(function (c) { return { name: c[0], color: c[1] }; }),
        partNames: PARTS,
        parameters: [
          dial(FACE, 'Body', 'size', 'Size', 80, 180), dial(FACE, 'Body', 'chub', 'Chubbiness', 90, 118), dial(FACE, 'Body', 'bodyLen', 'Ring length', 96, 125), { group: 'Body', key: 'rings', label: 'Waist rings', unit: '', min: 1, max: 3, step: 1, value: 1 },
          select(FACE, 'Body', 'coat', 'Coat', COATS), select(FACE, 'Body', 'bib', 'Chest fluff', BIBS), select(FACE, 'Body', 'pins', 'Joint pins', ['Off', 'On']), dial(FACE, 'Body', 'pawSize', 'Paw size', 85, 115),
          dial(FACE, 'Head', 'headSize', 'Head size', 88, 118), dial(FACE, 'Head', 'muzzle', 'Muzzle length', 30, 150), dial(FACE, 'Head', 'muzzleW', 'Muzzle width', 85, 120), dial(FACE, 'Head', 'cheeks', 'Cheeks', 0, 100), select(FACE, 'Head', 'wrinkles', 'Wrinkles', WRINKLES), dial(FACE, 'Head', 'maskSize', 'Face mask size', 70, 130),
          select(FACE, 'Ears', 'ears', 'Ears', EARS), dial(FACE, 'Ears', 'earSize', 'Ear size', 75, 135), select(FACE, 'Ears', 'ruff', 'Cheek fluff', ['Off', 'On']),
          select(FACE, 'Face', 'eyes', 'Eyes', EYES), dial(FACE, 'Face', 'eyeSize', 'Eye size', 70, 130), dial(FACE, 'Face', 'eyeGap', 'Eye spacing', 88, 114), select(FACE, 'Face', 'brows', 'Brows', ['Off', 'On']), select(FACE, 'Face', 'mouth', 'Mouth', MOUTHS), select(FACE, 'Face', 'blush', 'Blush', ['Off', 'On']),
          { group: 'Tail', key: 'links', label: 'Tail links', unit: '', min: 3, max: 9, step: 1, value: 5 }, dial(FACE, 'Tail', 'tailSize', 'Tail thickness', 88, 115), dial(FACE, 'Tail', 'curl', 'Tail curl', 0, 100), select(FACE, 'Tail', 'tailTip', 'Tail tip', TAILS),
          { group: 'Joints', key: 'gap', label: 'Joint clearance', unit: ' mm', min: 0.35, max: 0.5, step: 0.05, value: 0.4 }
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
