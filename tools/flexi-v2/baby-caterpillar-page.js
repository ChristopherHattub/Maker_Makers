      // -----------------------------------------------------------------------
      // The page: sliders, looks, reactions and the display / print poses
      // -----------------------------------------------------------------------
      var wear = looksFor(WARDROBE);
      var LOOKS = [
        { label: 'Cosy caterpillar', values: wear({ hat: 2, neck: 1, saddle: 1, tailwear: 3 }) },
        { label: 'Birthday', values: wear({ hat: 1, neck: 2, neckColor: 8, saddle: 3, hold: 3, hatTilt: -8 }) },
        { label: 'Santa caterpillar', values: wear({ hat: 3, neck: 5, saddle: 4, saddleColor: 5, saddleTrim: 13, tailwear: 4 }) },
        { label: 'Party lights', values: wear({ hat: 10, eyewear: 3, saddle: 4, saddleColor: 6, saddleTrim: 10, tailwear: 1 }) },
        { label: 'Little sultan', values: wear({ hat: 5, neck: 4, neckColor: 15, neckTrim: 9, tailwear: 2 }) },
        { label: 'Garden party', values: wear({ hat: 9, neck: 6, saddle: 5, hold: 1 }) },
        { label: 'Butterfly', values: wear({ hat: 9, hatColor: 8, neck: 4, saddle: 2, tailwear: 1, tailwearColor: 8 }) },
        { label: 'Little wizard', values: wear({ hat: 12, eyewear: 1, eyewearColor: 15, neck: 1, neckColor: 9, neckTrim: 15, hold: 4 }) },
        { label: 'Cowpoke', values: wear({ hat: 7, neck: 3, tailwear: 2, tailwearColor: 14, tailwearTrim: 15 }) },
        { label: 'Black tie', values: wear({ hat: 4, neck: 2, neckColor: 5, tailwear: 1, tailwearColor: 17 }) },
        { label: 'Beach day', values: wear({ eyewear: 4, neck: 6, neckColor: 4, hold: 5 }) },
        { label: 'Just hatched', values: wear({ hat: 11, tailwear: 1, tailwearColor: 12 }) }
      ];
      var FACE = {
        size: 100, headSize: 100, chub: 100, links: 11, feelers: 1, rainbow: 0, cheeks: 50, crown: 0, eyes: 0, eyeSize: 100, eyeGap: 100, mouth: 1, blush: 0, pattern: 0, gems: 0, scales: 0, tailTip: 0, coil: 80, gap: 0.4,
        skin: hue('Chick Yellow'), r0: hue('Pumpkin'), r1: hue('Chick Yellow'), r2: hue('Teal'), r3: hue('Leaf'), r4: hue('Orchid'), mark: hue('Pumpkin'), gemA: hue('Carrot'), gemB: hue('Teal')
      };
      function dye(skin, mark, a, b) { return { skin: hue(skin), mark: hue(mark), gemA: hue(a), gemB: hue(b) }; }
      var DYES = [
        dye('Chick Yellow', 'Pumpkin', 'Carrot', 'Teal'), dye('Leaf', 'Lime', 'Gold', 'Sky'), dye('Bubblegum', 'Cherry', 'Violet', 'Mint'), dye('Sky', 'Blueberry', 'Chick Yellow', 'Bubblegum'),
        dye('Coral', 'Licorice', 'Cream', 'Gold'), dye('Lilac', 'Violet', 'Bubblegum', 'Mint'), dye('Cream', 'Cocoa', 'Tangerine', 'Leaf'), dye('Mint', 'Orchid', 'Coral', 'Blueberry')
      ];
      function noodle(label, dyes, values) { return { label: label, values: Object.assign({}, FACE, DYES[dyes], values) }; }
      var PRESETS = [
        { label: 'Default caterpillar', values: Object.assign({}, FACE, wear({})) },
        noodle('Leaf muncher', 1, { pattern: 2, crown: 4, tailTip: 1, mouth: 2 }),
        noodle('Love bug', 2, { pattern: 4, crown: 2, tailTip: 2, blush: 1, mouth: 1 }),
        noodle('Rain stripes', 3, { pattern: 5, crown: 3, tailTip: 4, mouth: 1 }),
        noodle('Coral bands', 4, { pattern: 3, crown: 4, gems: 0, tailTip: 1, mouth: 2 }),
        noodle('Candy stripe', 5, { pattern: 6, crown: 2, tailTip: 3, blush: 1 }),
        noodle('Hawkmoth', 6, { pattern: 6, crown: 1, tailTip: 1, mouth: 2, links: 15, feelers: 2, rainbow: 1 }),
        noodle('Short and round', 7, { links: 8, chub: 112, headSize: 115, cheeks: 100, pattern: 5, blush: 1, mouth: 3 })
      ].concat(LOOKS);

      function slotOf(name) { return /^hat/.test(name) ? 'hat' : /^glasses/.test(name) ? 'eyewear' : /^neck/.test(name) ? 'neck' : /^saddle/.test(name) ? 'saddle' : /^tailwear/.test(name) ? 'tailwear' : /^hold/.test(name) ? 'hold' : null; }

      // What to do for each edited setting.
      var REACT = {
        size: 'hop', headSize: 'nod', chub: 'shimmy', links: 'shimmy', feelers: 'nod', cheeks: 'nod', crown: 'nod', eyes: 'tilt', eyeSize: 'tilt', eyeGap: 'tilt', mouth: 'nod', blush: 'tilt', pattern: 'shimmy', gems: 'shimmy', scales: 'shimmy', tailTip: 'wave', rainbow: 'shimmy', coil: 'shimmy', gap: 'shimmy',
        hatSize: 'nod', hatTilt: 'tilt', holdSize: 'wave', skin: 'fluffUp', mark: 'shimmy', gemA: 'shimmy', gemB: 'shimmy'
      };
      var WEAR = { // slot: [how it arrives, move, sprites, where]
        hat: ['drop', 'nod', ['star', 'spark'], 'head'], eyewear: ['slide', 'shake', ['spark', 'star'], 'head'], neck: ['pop', 'shimmy', ['heart'], 'link0'], saddle: ['drop', 'shimmy', ['spark', 'star'], 'link3'],
        tailwear: ['slide', 'wave', ['heart', 'spark'], 'link9'], hold: ['pop', 'wave', ['heart', 'star'], 'link10']
      };
      // The joints for the stage: the rings stand on their feet in a curve that comes back towards you.
      function skeleton(L, piv, p) {
        var J = chainJoints(piv, L.chain, L.links), n = J.length, k = p.size / 100, high = 5.6 * k, drop = Math.asin(5.6 / L.shin), bend = -Math.min(0.235, 2.6 / n) * p.coil / 100;
        var legs = L.legs.map(function (q) { return { id: q.id, i: q.i, s: q.s, joints: q.chain.map(function (c) { return { p: piv({ c: [c.x, L.hinge.y, c.z] }), turn: c.turn, bend: 0 }; }) }; });
        function rest(i) { return i ? bend : 0.6 * bend; }
        var span = chainSpan(J, 1, rest, 14 * k, -0.12, 6 * k);
        return {
          chain: true, off: [span.x, 0, 0], stand: span.z, turn: span.turn, podium: Math.max((span.reach + 14 * k) / 60, 0.7),
          pose: function (o, root, about, t) {
            var live = Pet.dancing() ? 1 : 0, sway = clamp(o.waist, -0.4, 0.4), wag = Math.max(o.wingR, 0) + Math.max(o.wing, 0) * 0.5, B = {}, up = root.clone(); up.elements[13] += high;
            var M = poseChain(J, 1, up, about, function (i) {
              if (i < 2) return rest(i) - o.yawHead * 0.2 - o.head * 0.12;
              return rest(i) + live * 0.035 * Math.sin(t * 1.5 - i * 0.75) + sway * 0.1 * Math.sin(i * 0.8) + (i > n - 4 ? 0.1 * wag * Math.sin(t * 20) : 0);
            });
            for (var i = 0; i < n; i++) B['link' + i] = M[i];
            legs.forEach(function (q) {
              var step = Math.max(q.s < 0 ? o.footL : o.footR, 0) * 0.4 * (q.i % 2) + live * 0.08 * Math.max(Math.sin(t * 3 + q.i * 1.3 + (q.s < 0 ? 0 : 3)), 0);
              poseLimb(q.joints, M[q.i], about, function () { return 0; }, function (i) { return q.i < 0 ? -0.45 : i === 0 ? step - drop : drop - step * 0.4; }).forEach(function (m, i) { B[q.id + '_' + i] = m; });
            });
            B.head = M[-1].clone();
            return B;
          }
        };
      }
      var page = petPage({
        pet: 'caterpillar', wardrobe: WARDROBE, wearLook: wear, looks: LOOKS, face: FACE, paints: ['skin', 'mark', 'gemA', 'gemB', 'r0', 'r1', 'r2', 'r3', 'r4'], chest: 'link1', build: buildCaterpillar, slotOf: slotOf, inPlace: /./, skeleton: skeleton, react: REACT, wear: WEAR,
        extras: [{ id: 'colors', label: 'Colors', colors: [['Skin', 'skin'], ['Markings', 'mark'], ['Spots, upper', 'gemA'], ['Spots, lower', 'gemB'], ['Rings 1 and 6', 'r0'], ['Rings 2 and 5', 'r1'], ['Rings 3 and 8', 'r2'], ['Rings 4 and 9', 'r3'], ['Rings 7 and 10', 'r4']] }],
        shot: function (s) { return { looks: [0, 18, 176, -76, [150, 110, 130]], hat: [0, 50, 70], eyewear: [0, 38, 50], neck: [0, 16, 56, -24, [150, 60, 90]], saddle: [0, 16, 128, -80, [160, 110, 60]], tailwear: [0, 14, 84, -146, [140, 100, -40]], hold: [0, 24, 92, -156, [110, 80, -120]] }[s]; }, // centre x, y and height
        surprise: function () {
          return Object.assign({}, pick([DYES[0]].concat(DYES)), { pattern: pick([1, 1, 2, 3, 4, 5, 6]), crown: pick([1, 1, 2, 3, 4]), tailTip: pick([0, 0, 1, 2, 3, 4]), mouth: pick([0, 1, 2, 2, 3]), blush: pick([0, 0, 1]), gems: pick([0, 1, 1]) });
        },
        often: { hat: 0.85, eyewear: 0.35, neck: 0.7, saddle: 0.6, tailwear: 0.5, hold: 0.35 },
        boop: function (bone) { return bone === 'head' ? 'tilt' : /^leg/.test(bone) ? 'tap' : 'shimmy'; }
      });
      var PARTS = Object.assign({
        head: 'Head', crown: 'Head marking', temples: 'Side patches', lips: 'Lip scales', mouth: 'Mouth', tongue: 'Tongue', nostrils: 'Nostrils', eyes: 'Eyes', shine: 'Eye sparkle', blush: 'Blush'
      }, WORN, linkParts(30, { mark: 'Marking', gemA: 'Upper spots', gemB: 'Lower spots', scales: 'Scales' }));
      for (var li = 1; li < 20; li++) [['L', 'left'], ['R', 'right']].forEach(function (sd) { PARTS['leg' + sd[0] + li + 'shin'] = 'Ring ' + li + ', ' + sd[1] + ' leg'; PARTS['leg' + sd[0] + li + 'foot'] = 'Ring ' + li + ', ' + sd[1] + ' foot'; });
      PARTS.armL = 'Left arm'; PARTS.armR = 'Right arm';
      window.MM_GENERATOR = {
        code: 'MM-187',
        category: 'ARTICULATED // DRESS UP',
        title: 'Articulated Caterpillar',
        fileName: 'flexi-caterpillar',
        supportAdvice: 'The caterpillar prints in a straight line as shown, in one piece. Some outfits overhang a little: if you add supports, use tree supports set to "on build plate only", so that none end up inside the joints. Red dots in the Print tab show where.',
        customStage: true, viewPosed: true, viewDelay: 900,
        minFrame: 160,
        coloredTabs: ['dress'],
        defaultColor: '#ffd84d',
        palette: COLORS.map(function (c) { return { name: c[0], color: c[1] }; }),
        partNames: PARTS,
        parameters: [
          dial(FACE, 'Body', 'size', 'Size', 80, 180), dial(FACE, 'Body', 'headSize', 'Head size', 88, 120), dial(FACE, 'Body', 'chub', 'Chubbiness', 90, 115), { group: 'Body', key: 'links', label: 'Rings and tail', unit: '', min: 6, max: 18, step: 1, value: 11 }, select(FACE, 'Body', 'rainbow', 'Ring colors', ['Rainbow', 'Two-tone', 'Plain']), select(FACE, 'Body', 'feelers', 'Antennae', FEELERS), select(FACE, 'Body', 'tailTip', 'Tail tip', TAILS),
          select(FACE, 'Markings', 'pattern', 'Pattern', PATTERNS), select(FACE, 'Markings', 'crown', 'Head marking', CROWNS), select(FACE, 'Markings', 'gems', 'Side spots', ['Off', 'On']), select(FACE, 'Markings', 'scales', 'Scales', ['Off', 'On']),
          select(FACE, 'Face', 'eyes', 'Eyes', EYES), dial(FACE, 'Face', 'eyeSize', 'Eye size', 75, 115), dial(FACE, 'Face', 'eyeGap', 'Eye spacing', 88, 106), dial(FACE, 'Face', 'cheeks', 'Cheeks', 0, 100), select(FACE, 'Face', 'mouth', 'Mouth', MOUTHS), select(FACE, 'Face', 'blush', 'Blush', ['Off', 'On']),
          dial(FACE, 'Pose on screen', 'coil', 'Curve (prints the same)', 0, 100),
          { group: 'Joints', key: 'gap', label: 'Joint clearance', unit: ' mm', min: 0.3, max: 0.5, step: 0.05, value: 0.4 }
        ].concat(page.fit, page.hidden),
        presets: PRESETS,
        tabs: [page.tab],
        build: page.build,
        buildLater: page.buildLater,
        easyDraw: true,
        onStage: Pet.start,
        onFrame: Pet.frame,
        onPaint: page.onPaint,
        onPick: page.onPick
      };
