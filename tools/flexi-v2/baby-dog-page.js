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
        size: 100, headSize: 100, chub: 100, legLen: 100, rings: 1, bodyLen: 100, coat: 0, back: 0, bib: 0, socks: 0, nails: 0, face: 2, ears: 1, earSize: 100, earFluff: 0, cheeks: 50, muzzle: 100, maskSize: 100, wrinkles: 0,
        eyes: 0, eyeSize: 100, eyeGap: 100, eyeRing: 0, mouth: 0, blush: 0, tail: 0, links: 3, tailSize: 100, curl: 100, pawSize: 100, gap: 0.4,
        fur: hue('Chick Yellow'), mark: hue('Tangerine'), mask: hue('Tangerine'), earC: hue('Tangerine'), earIn: hue('Tangerine'), fluffColor: hue('Gold'), nose: hue('Tangerine'), bibColor: hue('Cream'), tipColor: hue('Tangerine'), nailColor: hue('Tangerine'), iris: hue('Sky'), pin: hue('Teal')
      };
      function dye(fur, mark, mask, ear, lining, nose, bib, tip) { return { fur: hue(fur), mark: hue(mark), mask: hue(mask), earC: hue(ear), earIn: hue(lining), nose: hue(nose), bibColor: hue(bib), tipColor: hue(tip) }; }
      var DYES = [
        dye('Gold', 'Pumpkin', 'Pumpkin', 'Pumpkin', 'Pumpkin', 'Pumpkin', 'Cream', 'Pumpkin'), // 0 french bulldog
        dye('Carrot', 'Gold', 'Cream', 'Carrot', 'Gold', 'Carrot', 'Cream', 'Gold'), // 1 corgi
        dye('Gold', 'Pumpkin', 'Pumpkin', 'Pumpkin', 'Pumpkin', 'Pumpkin', 'Cream', 'Pumpkin'), // 2 dachshund
        dye('Slate', 'Cream', 'Cream', 'Slate', 'Cream', 'Licorice', 'Cream', 'Cream'), // 3 husky
        dye('Gold', 'Pumpkin', 'Espresso', 'Pumpkin', 'Pumpkin', 'Licorice', 'Cream', 'Pumpkin'), // 4 pug
        dye('Cream', 'Licorice', 'Licorice', 'Licorice', 'Licorice', 'Licorice', 'Cream', 'Licorice'), // 5 dalmatian
        dye('Bubblegum', 'Cherry', 'Cream', 'Cherry', 'Blush', 'Cherry', 'Cream', 'Cream'), // 6 candy
        dye('Cocoa', 'Peach', 'Cream', 'Cocoa', 'Peach', 'Licorice', 'Cream', 'Cream') // 7 brown and white
      ];
      var BREEDS = [
        { face: 0, ears: 0, coat: 1, back: 1, nails: 2, wrinkles: 1, tail: 0, neck: 7, cheeks: 50 },
        { face: 2, ears: 1, earSize: 112, earFluff: 1, coat: 3, back: 3, bib: 1, socks: 1, cheeks: 100, tail: 1, legLen: 88, chub: 102, bodyLen: 104, headSize: 104, neck: 8 },
        { face: 4, ears: 3, back: 2, rings: 4, bodyLen: 94, headSize: 98, legLen: 84, chub: 92, pawSize: 92, cheeks: 20, tail: 3, links: 3, neck: 7 },
        { face: 3, ears: 2, earSize: 100, headSize: 106, pawSize: 96, earFluff: 1, coat: 4, back: 3, bib: 1, socks: 2, cheeks: 100, tail: 4, links: 3, legLen: 112, chub: 94, eyeRing: 1, iris: hue('Lagoon'), neck: 7, neckColor: hue('Gold'), neckTrim: hue('Tangerine') },
        { face: 1, ears: 4, coat: 2, wrinkles: 1, tail: 2, headSize: 106, chub: 104, legLen: 96, neck: 7, cheeks: 50, eyeRing: 1, iris: hue('Silver') }
      ];
      function dog(label, dyes, breed, values) { return { label: label, values: Object.assign({}, PLAIN, wear({}), DYES[dyes], BREEDS[breed], values) }; }
      var PLAIN = Object.assign({}, FACE);
      Object.assign(FACE, DYES[0], BREEDS[0]);
      var PRESETS = [
        { label: 'French bulldog', values: Object.assign({}, FACE, wear({ neck: 7 })) },
        dog('Corgi', 1, 1), dog('Dachshund', 2, 2), dog('Husky', 3, 3), dog('Pug', 4, 4),
        dog('Dalmatian', 5, 4, { coat: 5, back: 0, bib: 0, face: 4, ears: 3, tail: 3, rings: 1, wrinkles: 0, headSize: 100, legLen: 112, neckColor: hue('Cherry'), neckTrim: hue('Gold') }),
        dog('Candy pup', 6, 1, { coat: 5, back: 0, mouth: 1, blush: 1, rings: 2, bodyLen: 92 }),
        dog('Brown and white', 7, 3, { ears: 3, eyeRing: 0, mouth: 1, tail: 4, neckColor: hue('Sky'), neckTrim: hue('Cream') })
      ].concat(LOOKS);

      function slotOf(name) { return /^hat/.test(name) ? 'hat' : /^glasses/.test(name) ? 'eyewear' : /^neck/.test(name) ? 'neck' : /^saddle/.test(name) ? 'saddle' : /^paw/.test(name) ? 'paws' : /^tailwear/.test(name) ? 'tailwear' : /^hold/.test(name) ? 'hold' : null; }

      // What to do for each edited setting.
      var REACT = {
        size: 'hop', headSize: 'nod', chub: 'shimmy', legLen: 'tap', coat: 'twirl', back: 'twirl', bib: 'hop', socks: 'wave', nails: 'wave', face: 'nod', ears: 'shake', earSize: 'shake', earFluff: 'shake', cheeks: 'nod', muzzle: 'nod', maskSize: 'nod', wrinkles: 'nod', rings: 'shimmy', bodyLen: 'shimmy', eyes: 'tilt', eyeSize: 'tilt', eyeGap: 'tilt', eyeRing: 'tilt', mouth: 'nod', blush: 'tilt',
        tail: 'shimmy', links: 'shimmy', tailSize: 'shimmy', curl: 'shimmy', pawSize: 'tap', gap: 'shimmy', hatSize: 'nod', hatTilt: 'tilt', holdSize: 'shimmy',
        fur: 'fluffUp', mark: 'fluffUp', mask: 'nod', earC: 'shake', earIn: 'shake', fluffColor: 'shake', nose: 'nod', bibColor: 'hop', tipColor: 'shimmy', nailColor: 'tap', iris: 'tilt', pin: 'wave'
      };
      var WEAR = { // slot: [how it arrives, move, sprites, where]
        hat: ['drop', 'nod', ['star', 'spark'], 'head'], eyewear: ['slide', 'shake', ['spark', 'star'], 'head'], neck: ['pop', 'shimmy', ['heart'], 'chest'], saddle: ['drop', 'hop', ['spark', 'star'], 'rump'],
        paws: ['pop', 'wave', ['star'], 'legFR'], tailwear: ['slide', 'shimmy', ['heart', 'spark'], 'rump'], hold: ['pop', 'shimmy', ['heart', 'star'], 'rump']
      };
      // The joints for the stage.
      function skeleton(L, piv, p) {
        var neck = piv(L.jNeck), joints = L.pins.map(piv), tail = L.links.map(piv), nr = L.rings;
        function hip(s, z) { return piv({ c: [s * L.side, L.ay, z] }); }
        var legs = { legFL: hip(-1, 0), legFR: hip(1, 0), legHL: hip(-1, L.hz), legHR: hip(1, L.hz) }, pug = Math.round(p.face) === 1, side = pug ? -1 : 1, cock = pug ? 0.2 : 0.53; // the pug looks the other way, with its head cocked
        return {
          stand: piv({ c: [0, 0, L.hz * 0.5] })[2], turn: -0.8 * side, podium: Math.max(1, (12 - L.end) / 74),
          pose: function (o, root, about, t) {
            var B = { chest: root }, sway = clamp(o.waist, -0.16, 0.16), live = Pet.dancing() ? 1 : 0, names = ['chest', 'waist', 'waist2', 'waist3', 'waist4'], m = root, k, a = LEAN;
            var h = about(root.clone(), neck, a, 0, 0), turn = side * 0.75 + clamp(o.yawHead, -0.5, 0.5); // it turns about the leaning line of the neck
            about(h, neck, 0, turn, 0); about(h, neck, -a, 0, 0);
            B.head = about(h, neck, clamp(o.nod * 0.5, -0.1, 0.1), 0, clamp(o.head * 0.5 - turn * cock, -0.4, 0.4)); // and rocks a little on the ball
            for (k = 0; k <= nr; k++) { m = about(m.clone(), joints[k], 0, sway * 0.7 / Math.sqrt(nr + 1), 0); B[k < nr ? names[k + 1] : 'rump'] = m; }
            tail.forEach(function (c, i) { m = about(m.clone(), c, 0.03 * live * Math.sin(t * 2 - i), 0, sway * 0.5 + live * 0.06 * Math.sin(t * 3.2 - i * 0.6) + o.wing * 0.05); B['link' + i] = m; });
            B.legFL = about(root.clone(), legs.legFL, -clamp(o.footL, 0, 0.6), 0, 0);
            B.legFR = about(root.clone(), legs.legFR, -clamp(Math.max(o.footR, o.wingR * 1.2), 0, 0.6), 0, 0);
            B.legHL = about(B.rump.clone(), legs.legHL, clamp(o.footR, 0, 0.6) * 0.7, 0, 0);
            B.legHR = about(B.rump.clone(), legs.legHR, clamp(o.footL, 0, 0.6) * 0.7, 0, 0);
            return B;
          }
        };
      }
      var page = petPage({
        pet: 'puppy', wardrobe: WARDROBE, wearLook: wear, looks: LOOKS, face: FACE, paints: ['fur', 'mark', 'mask', 'earC', 'earIn', 'fluffColor', 'nose', 'bibColor', 'tipColor', 'nailColor', 'iris', 'pin'], chest: 'chest', build: buildDog, slotOf: slotOf, inPlace: /^(chest|waist|rump|leg|link|head)/, skeleton: skeleton, react: REACT, wear: WEAR,
        extras: [{ id: 'colors', label: 'Colors', colors: [['Fur', 'fur'], ['Patches, cheeks and brows', 'mark'], ['Face mask and blaze', 'mask'], ['Ears', 'earC'], ['Ear lining', 'earIn'], ['Ear fluff', 'fluffColor'], ['Nose', 'nose'], ['Chest, belly and socks', 'bibColor'], ['Tail tip', 'tipColor'], ['Nails', 'nailColor'], ['Second nail color', 'pin'], ['Eye color', 'iris']] }],
        shot: function (s) { return { looks: [0, 50, 140], hat: [0, 88, 70], eyewear: [0, 62, 56], neck: [0, 44, 60], saddle: [0, 46, 84, -20, [140, 70, -50]], paws: [16, 12, 46], tailwear: [0, 48, 56, -52, [120, 40, -100]], hold: [0, 70, 92, -54, [110, 40, -120]] }[s]; }, // centre x, y and height
        surprise: function () {
          return Object.assign({}, PLAIN, pick(DYES), pick(BREEDS), { neck: 0, coat: pick([0, 1, 2, 3, 4, 5]), back: pick([0, 1, 2, 3]), tail: pick([0, 1, 2, 3, 4]), mouth: pick([0, 0, 1, 2]), blush: pick([0, 0, 1]), rings: pick([1, 1, 2, 3]), eyeRing: pick([0, 0, 1]) });
        },
        often: { hat: 0.85, eyewear: 0.35, neck: 0.7, saddle: 0.5, paws: 0.5, tailwear: 0.5, hold: 0.35 },
        boop: function (bone) { return { head: 'tilt', chest: 'shimmy', waist: 'shimmy', rump: 'hop', legFR: 'wave', legFL: 'tap', legHL: 'tap', legHR: 'tap' }[bone] || 'shimmy'; }
      });
      var PARTS = Object.assign({
        head: 'Head', headMarks: 'Head markings', browMarks: 'Brow spots', headMask: 'Face mask', eyePatch: 'Eye patches', ears: 'Ears', earLining: 'Ear lining', earFluff: 'Ear fluff', eyeWhites: 'Eye color', eyes: 'Eyes', shine: 'Eye sparkle', nose: 'Nose', tongue: 'Tongue', fangs: 'Fangs', blush: 'Blush',
        chest: 'Chest', waist: 'Waist', waist2: 'Waist 2', waist3: 'Waist 3', waist4: 'Waist 4', rump: 'Rump', bib: 'Chest fur', chestMarks: 'Chest markings', waistMarks: 'Waist markings', waist2Marks: 'Waist 2 markings', waist3Marks: 'Waist 3 markings', waist4Marks: 'Waist 4 markings', rumpMarks: 'Rump markings', tailMark: 'Tail tip', neckBead: 'Collar bead', neckBead2: 'Collar bead 2'
      }, WORN, legParts({ toes: 'nails', toes2: 'nails 2', marks: 'socks' }), tailParts(6));
      window.MM_GENERATOR = {
        code: 'MM-174',
        category: 'ARTICULATED // DRESS UP',
        title: 'Articulated Dog',
        fileName: 'flexi-dog',
        customStage: true, viewPosed: true, viewDelay: 900,
        minFrame: 150,
        coloredTabs: ['dress'],
        defaultColor: '#ffd21f',
        palette: COLORS.map(function (c) { return { name: c[0], color: c[1] }; }),
        partNames: PARTS,
        parameters: [
          select(FACE, 'Head', 'face', 'Face shape', FACES), dial(FACE, 'Head', 'headSize', 'Head size', 90, 115), dial(FACE, 'Head', 'muzzle', 'Muzzle length', 80, 125), dial(FACE, 'Head', 'cheeks', 'Cheeks and cheek fur', 0, 120), select(FACE, 'Head', 'wrinkles', 'Folds and wrinkles', ['Off', 'On']), select(FACE, 'Head', 'mouth', 'Mouth', MOUTHS),
          select(FACE, 'Ears', 'ears', 'Ears', EARS), dial(FACE, 'Ears', 'earSize', 'Ear size', 80, 125), select(FACE, 'Ears', 'earFluff', 'Ear fluff', ['Off', 'On']),
          select(FACE, 'Eyes', 'eyes', 'Eyes', EYES), dial(FACE, 'Eyes', 'eyeSize', 'Eye size', 80, 120), dial(FACE, 'Eyes', 'eyeGap', 'Eye spacing', 90, 112), select(FACE, 'Eyes', 'eyeRing', 'Colored eyes', ['Off', 'On']), select(FACE, 'Eyes', 'blush', 'Blush', ['Off', 'On']),
          select(FACE, 'Coat', 'coat', 'Face markings', COATS), dial(FACE, 'Coat', 'maskSize', 'Face marking size', 85, 115), select(FACE, 'Coat', 'back', 'Body markings', BACKS), select(FACE, 'Coat', 'bib', 'Fluffy chest', ['Off', 'On']), select(FACE, 'Coat', 'socks', 'Socks', SOCKS), select(FACE, 'Coat', 'nails', 'Nails', ['None', 'One color', 'Two colors']),
          dial(FACE, 'Body', 'size', 'Size', 80, 180), dial(FACE, 'Body', 'chub', 'Chubbiness', 90, 112), { group: 'Body', key: 'rings', label: 'Waist rings', unit: '', min: 1, max: 4, step: 1, value: 1 }, dial(FACE, 'Body', 'bodyLen', 'Ring length', 90, 126, { step: 2 }), dial(FACE, 'Body', 'legLen', 'Leg length', 80, 120, { step: 4 }), dial(FACE, 'Body', 'pawSize', 'Paw size', 88, 112, { step: 4 }),
          select(FACE, 'Tail', 'tail', 'Tail', TAILS), { group: 'Tail', key: 'links', label: 'Tail links', unit: '', min: 2, max: 4, step: 1, value: 3, showIf: function (p) { return p.tail > 2; } }, dial(FACE, 'Tail', 'tailSize', 'Tail size', 90, 120), dial(FACE, 'Tail', 'curl', 'Tail curve', 0, 120, { showIf: function (p) { return p.tail > 2; } }),
          { group: 'Joints', key: 'gap', label: 'Joint clearance', unit: ' mm', min: 0.35, max: 0.5, step: 0.05, value: 0.4 }
        ].concat(page.fit, page.hidden),
        presets: PRESETS,
        tabs: [page.tab],
        build: page.build,
        buildLater: page.buildLater,
        easyDraw: true,
        supportAdvice: 'The dog prints standing up, in one piece. It needs small supports under the belly rings and the chin: use tree supports set to "on build plate only", so that none end up inside the joints. Red dots in the Print tab show where.',
        printMeshes: function (p, api, built) { return plateUp(page.meshes() || built, function () { return 'dog'; }, never); }, // as shown, with every joint straight
        onStage: Pet.start,
        onFrame: Pet.frame,
        onPaint: page.onPaint,
        onPick: page.onPick
      };
