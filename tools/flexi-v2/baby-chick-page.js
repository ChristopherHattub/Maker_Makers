      // -----------------------------------------------------------------------
      // The page: sliders, looks, reactions and the display / print poses
      // -----------------------------------------------------------------------
      var wear = looksFor(WARDROBE);
      var LOOKS = [
        { label: 'Birthday', values: wear({ hat: 1, neck: 2, neckColor: 8, hold: 3, hatTilt: -8 }) },
        { label: 'Santa chick', values: wear({ hat: 3, neck: 5, outfit: 1, outfitColor: 5, shoes: 1, shoesColor: 17, shoesTrim: 2 }) },
        { label: 'Snow day', values: wear({ hat: 2, neck: 1, outfit: 1, outfitColor: 10, shoes: 1, shoesColor: 5 }) },
        { label: 'Just hatched', values: wear({ hat: 11, outfit: 4 }) },
        { label: 'Garden party', values: wear({ hat: 9, neck: 4, outfit: 3, hold: 1, shoes: 3 }) },
        { label: 'Cowpoke', values: wear({ hat: 7, neck: 3, outfit: 2 }) },
        { label: 'Little wizard', values: wear({ hat: 12, eyewear: 1, eyewearColor: 15, neck: 1, neckColor: 9, neckTrim: 15, hold: 4 }) },
        { label: 'Black tie', values: wear({ hat: 4, neck: 2, neckColor: 5, outfit: 6 }) },
        { label: 'Royal', values: wear({ hat: 5, neck: 4, neckColor: 15, neckTrim: 5, outfit: 5, outfitColor: 9, outfitTrim: 15, hold: 4 }) },
        { label: 'Little chef', values: wear({ hat: 6, neck: 3, hold: 5, outfit: 5 }) },
        { label: 'Easter', values: wear({ hat: 8, neck: 2, neckColor: 8, hold: 6, shoes: 3 }) },
        { label: 'Pool party', values: wear({ eyewear: 4, neck: 6, hold: 5, hat: 9, hatColor: 3 }) }
      ];
      var FACE = { headSize: 100, chub: 100, cheeks: 50, fluff: 60, tuft: 1, tuftSize: 100, eyes: 0, eyeSize: 100, eyeGap: 100, beak: 0, beakSize: 100, blush: 0, belly: 0, wingSize: 100, footSize: 100, waist: 1, gap: 0.4, size: 100, fur: 0, beakColor: 4, feetColor: 18 };
      var PRESETS = [
        { label: 'Default chick', values: Object.assign({}, FACE, wear({})) },
        { label: 'Round baby', values: Object.assign({}, FACE, { headSize: 112, chub: 112, cheeks: 100, tuft: 3, eyeSize: 112, blush: 1 }) },
        { label: 'Sleepyhead', values: Object.assign({}, FACE, { eyes: 2, fluff: 90, fur: 1, tuft: 2, belly: 1, blush: 1 }) },
        { label: 'Chirpy', values: Object.assign({}, FACE, { beak: 1, eyes: 1, tuft: 4, fur: 7, wingSize: 110 }) }
      ].concat(LOOKS);

      function slotOf(name) { return /^hat/.test(name) ? 'hat' : /^glasses/.test(name) ? 'eyewear' : /^neck/.test(name) ? 'neck' : /^(top|middle|bottoms)/.test(name) ? 'outfit' : /^hold/.test(name) ? 'hold' : /^shoes/.test(name) ? 'shoes' : null; }

      // What to do for each edited setting.
      var REACT = {
        headSize: 'nod', cheeks: 'nod', chub: 'fluffUp', fluff: 'fluffUp', size: 'hop', tuft: 'shake', tuftSize: 'nod', eyes: 'tilt', eyeSize: 'tilt', eyeGap: 'tilt', beak: 'nod', beakSize: 'nod', blush: 'tilt',
        belly: 'shimmy', feetColor: 'tap', wingSize: 'flap', footSize: 'tap', waist: 'shimmy', gap: 'shimmy', hatSize: 'nod', hatTilt: 'tilt', holdSize: 'wave', fur: 'fluffUp', beakColor: 'nod'
      };
      var WEAR = { // slot: [how it arrives, move, sprites, where]
        hat: ['drop', 'nod', ['star', 'spark'], 'head'], eyewear: ['slide', 'shake', ['spark', 'star'], 'head'], neck: ['pop', 'shimmy', ['heart'], 'chest'],
        outfit: ['pop', 'twirl', ['spark', 'heart', 'star'], 'chest'], hold: ['pop', 'wave', ['heart', 'star'], 'wingR'], shoes: ['drop', 'hop', ['star'], 'footR']
      };
      // The joints for the stage. The chest is the root: the head, wings and legs hang off it, the middle and rump trail behind.
      function skeleton(L, piv, p) {
        var waist = p.waist >= 1, neck = piv(L.jNeck), mid = piv(L.jWaist), tail = piv(L.jTail), feet = L.jFoot.map(piv), wings = [-1, 1].map(function (s) { return piv({ c: [s * L.pin[0], L.pin[1], L.pin[2]] }); });
        return {
          stand: feet[0][2], turn: 0.35,
          pose: function (o, root, about) {
            var B = { chest: root }, bend = clamp(o.waist, -0.12, 0.12);
            B.tummy = waist ? about(root.clone(), mid, 0, bend, 0) : root;
            B.tail = waist ? about(B.tummy.clone(), tail, 0, bend * 1.2, 0) : root;
            B.head = about(root.clone(), neck, o.nod, o.yawHead, o.head - 0.1);
            B.wingL = about(root.clone(), wings[0], 0, 0, -(o.wing + o.wingL));
            B.wingR = about(root.clone(), wings[1], 0, 0, o.wing * (p.hold ? 0.4 : 1) + o.wingR);
            B.footL = about(root.clone(), feet[0], 0, 0, -o.footL);
            B.footR = about(root.clone(), feet[1], 0, 0, o.footR);
            return B;
          }
        };
      }
      var page = petPage({
        pet: 'chick', wardrobe: WARDROBE, wearLook: wear, looks: LOOKS, face: FACE, paints: ['fur', 'beakColor', 'feetColor'], chest: 'chest', build: buildChick, slotOf: slotOf, inPlace: /^(chest|tummy|tail|wing)/, skeleton: skeleton, react: REACT, wear: WEAR,
        extras: [{ id: 'feathers', label: 'Feathers', colors: [['Feathers', 'fur'], ['Beak and comb', 'beakColor'], ['Feet', 'feetColor']] }],
        shot: function (s) { return { looks: [0, 54, 122], hat: [0, 84, 64], eyewear: [0, 61, 50], neck: [0, 38, 50], outfit: [0, 28, 66], hold: [27, 42, 72], shoes: [0, 9, 44] }[s]; }, // centre x, y and height
        surprise: function () { return { fur: pick([0, 0, 0, 1, 2, 3, 7, 8, 10, 12]) }; },
        often: { hat: 0.95, eyewear: 0.4, neck: 0.75, outfit: 0.7, hold: 0.6, shoes: 0.6 },
        boop: function (bone) { return { head: 'tilt', chest: 'shimmy', tummy: 'hop', tail: 'shimmy', wingL: 'flap', wingR: 'wave', footL: 'tap', footR: 'tap' }[bone] || 'nod'; }
      });
      window.MM_GENERATOR = {
        code: 'MM-166',
        category: 'ARTICULATED // DRESS UP',
        title: 'Articulated Chick',
        fileName: 'flexi-chick',
        customStage: true, viewPosed: true, viewDelay: 900,
        minFrame: 172,
        coloredTabs: ['dress'],
        defaultColor: '#ffd84d',
        palette: COLORS.map(function (c) { return { name: c[0], color: c[1] }; }),
        partNames: {
          head: 'Head', chest: 'Chest', tummy: 'Middle', tail: 'Rump and tail', comb: 'Comb', wingL: 'Left wing', wingR: 'Right wing', footL: 'Left foot', footR: 'Right foot', eyes: 'Eyes', shine: 'Eye sparkle', beak: 'Beak', mouth: 'Mouth', blush: 'Blush', belly: 'Belly patch',
          hat: 'Hat', hatTrim: 'Hat trim', glasses: 'Glasses', glassesLens: 'Lenses', neck: 'Neckwear', neckTrim: 'Neckwear trim', top: 'Top', topTrim: 'Top trim', middle: 'Outfit middle', middleTrim: 'Outfit middle trim', bottoms: 'Outfit back', bottomsTrim: 'Outfit back trim',
          hold: 'Held item', holdTrim: 'Held item trim', holdStick: 'Stick', shoesL: 'Left shoe', shoesLTrim: 'Left shoe trim', shoesR: 'Right shoe', shoesRTrim: 'Right shoe trim'
        },
        parameters: [
          dial(FACE, 'Body', 'size', 'Size', 80, 180), dial(FACE, 'Body', 'headSize', 'Head size', 80, 125), dial(FACE, 'Body', 'chub', 'Chubbiness', 85, 125), dial(FACE, 'Body', 'cheeks', 'Cheeks', 0, 100), dial(FACE, 'Body', 'fluff', 'Fluff', 0, 100),
          select(FACE, 'Body', 'belly', 'Belly patch', ['Off', 'On']),
          select(FACE, 'Face', 'eyes', 'Eyes', EYES), dial(FACE, 'Face', 'eyeSize', 'Eye size', 70, 135), dial(FACE, 'Face', 'eyeGap', 'Eye spacing', 80, 125), select(FACE, 'Face', 'beak', 'Beak', ['Closed', 'Chirping']), dial(FACE, 'Face', 'beakSize', 'Beak size', 70, 140), select(FACE, 'Face', 'blush', 'Blush', ['Off', 'On']),
          select(FACE, 'Comb', 'tuft', 'Comb or tuft', TUFTS), dial(FACE, 'Comb', 'tuftSize', 'Comb size', 70, 140, { showIf: function (p) { return p.tuft > 0; } }),
          dial(FACE, 'Wings and feet', 'wingSize', 'Wing size', 80, 130), dial(FACE, 'Wings and feet', 'footSize', 'Foot size', 80, 125, { showIf: function (p) { return !p.shoes; } }),
          select(FACE, 'Joints', 'waist', 'Wiggly body', ['Off', 'On']), { group: 'Joints', key: 'gap', label: 'Joint clearance', unit: ' mm', min: 0.3, max: 0.6, step: 0.05, value: 0.4 }
        ].concat(page.fit, page.hidden),
        presets: PRESETS,
        tabs: [page.tab],
        build: page.build,
        buildLater: page.buildLater,
        easyDraw: true,
        // Printed standing up, in four pieces side by side: the body with its wings (all joints in place), the head and the two
        // legs, which click in afterwards. Nothing needs supports.
        printMeshes: function (p, api, built) {
          var list = page.meshes() || built, view = page.view(), gap = 6, groups = { head: null, body: null, footL: null, footR: null };
          function group(e) { var b = view.parts[e.name].bone; return b === 'head' || b === 'footL' || b === 'footR' ? b : 'body'; }
          list.forEach(function (e) {
            var n = group(e), b = groups[n] || (groups[n] = { lo: [BIG, BIG, BIG], hi: [-BIG, -BIG, -BIG] });
            for (var i = 0; i < e.positions.length; i++) { var c = i % 3; if (e.positions[i] < b.lo[c]) b.lo[c] = e.positions[i]; if (e.positions[i] > b.hi[c]) b.hi[c] = e.positions[i]; }
          });
          function span(b, c) { return b.hi[c] - b.lo[c]; }
          function lay(b, x, z) { b.at = [x - b.lo[0], -b.lo[1], z - b.lo[2]]; } // left edge at x, back edge at z
          var H = groups.head, B = groups.body, l = groups.footL, r = groups.footR, legs = span(l, 0) + gap + span(r, 0), col = Math.max(span(H, 0), legs);
          var deep = span(H, 2) + gap + Math.max(span(l, 2), span(r, 2)), wide = col + gap + span(B, 0), zl = span(H, 2) + gap - deep / 2;
          lay(H, -wide / 2 + (col - span(H, 0)) / 2, -deep / 2); // the head behind the two legs, the body beside them
          lay(l, -wide / 2 + (col - legs) / 2, zl); lay(r, -wide / 2 + (col - legs) / 2 + span(l, 0) + gap, zl);
          lay(B, -wide / 2 + col + gap, -span(B, 2) / 2);
          return list.map(function (e) {
            var at = groups[group(e)].at, t = new Float32Array(e.positions.length);
            for (var i = 0; i < t.length; i += 3) { t[i] = e.positions[i] + at[0]; t[i + 1] = e.positions[i + 1] + at[1]; t[i + 2] = e.positions[i + 2] + at[2]; }
            return { name: e.name, positions: t };
          });
        },
        onStage: Pet.start,
        onFrame: Pet.frame,
        onPaint: page.onPaint,
        onPick: page.onPick
      };
