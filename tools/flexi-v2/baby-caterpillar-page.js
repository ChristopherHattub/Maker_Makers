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
        size: 100, headSize: 100, chub: 100, links: 12, feelers: 1, rainbow: 0, cheeks: 50, crown: 1, eyes: 0, eyeSize: 100, eyeGap: 100, mouth: 0, blush: 0, pattern: 1, gems: 1, scales: 1, tailTip: 0, coil: 35, rear: 100, gap: 0.4,
        skin: hue('Chick Yellow'), r0: hue('Tangerine'), r1: hue('Chick Yellow'), r2: hue('Teal'), r3: hue('Leaf'), r4: hue('Orchid'), r5: hue('Coral'), mark: hue('Tangerine'), tummy: hue('Peach'), gemA: hue('Carrot'), gemB: hue('Teal')
      };
      function dye(skin, mark, tummy, a, b) { return { skin: hue(skin), mark: hue(mark), tummy: hue(tummy), gemA: hue(a), gemB: hue(b) }; }
      var DYES = [
        dye('Chick Yellow', 'Tangerine', 'Peach', 'Carrot', 'Teal'), dye('Leaf', 'Lime', 'Butter', 'Gold', 'Sky'), dye('Bubblegum', 'Cherry', 'Cream', 'Violet', 'Mint'), dye('Sky', 'Blueberry', 'Cream', 'Chick Yellow', 'Bubblegum'),
        dye('Coral', 'Liquorice', 'Cream', 'Cream', 'Gold'), dye('Lilac', 'Violet', 'Blush', 'Bubblegum', 'Mint'), dye('Cream', 'Cocoa', 'Peach', 'Tangerine', 'Leaf'), dye('Mint', 'Orchid', 'Butter', 'Coral', 'Blueberry')
      ];
      function noodle(label, dyes, values) { return { label: label, values: Object.assign({}, FACE, DYES[dyes], values) }; }
      var PRESETS = [
        { label: 'Default caterpillar', values: Object.assign({}, FACE, wear({})) },
        noodle('Leaf muncher', 1, { pattern: 2, crown: 4, tailTip: 1, mouth: 2 }),
        noodle('Love bug', 2, { pattern: 4, crown: 2, tailTip: 2, blush: 1, mouth: 1 }),
        noodle('Rain stripes', 3, { pattern: 5, crown: 3, tailTip: 4, mouth: 1 }),
        noodle('Coral bands', 4, { pattern: 3, crown: 4, gems: 0, tailTip: 1, mouth: 2 }),
        noodle('Candy stripe', 5, { pattern: 6, crown: 2, tailTip: 3, blush: 1 }),
        noodle('Hawkmoth', 6, { pattern: 6, crown: 1, tailTip: 1, mouth: 2, links: 22, feelers: 2, rainbow: 1 }),
        noodle('Short and round', 7, { links: 12, chub: 112, headSize: 115, cheeks: 100, pattern: 5, blush: 1, mouth: 3 })
      ].concat(LOOKS);

      function slotOf(name) { return /^hat/.test(name) ? 'hat' : /^glasses/.test(name) ? 'eyewear' : /^neck/.test(name) ? 'neck' : /^saddle/.test(name) ? 'saddle' : /^tailwear/.test(name) ? 'tailwear' : /^hold/.test(name) ? 'hold' : null; }

      // What to do for each edited setting.
      var REACT = {
        size: 'hop', headSize: 'nod', chub: 'shimmy', links: 'shimmy', feelers: 'nod', cheeks: 'nod', crown: 'nod', eyes: 'tilt', eyeSize: 'tilt', eyeGap: 'tilt', mouth: 'nod', blush: 'tilt', pattern: 'shimmy', gems: 'shimmy', scales: 'shimmy', tailTip: 'wave', rainbow: 'shimmy', coil: 'shimmy', rear: 'nod', gap: 'shimmy',
        hatSize: 'nod', hatTilt: 'tilt', holdSize: 'wave', skin: 'fluffUp', mark: 'shimmy', tummy: 'nod', gemA: 'shimmy', gemB: 'shimmy'
      };
      var WEAR = { // slot: [how it arrives, move, sprites, where]
        hat: ['drop', 'nod', ['star', 'spark'], 'head'], eyewear: ['slide', 'shake', ['spark', 'star'], 'head'], neck: ['pop', 'shimmy', ['heart'], 'link1'], saddle: ['drop', 'shimmy', ['spark', 'star'], 'link10'],
        tailwear: ['slide', 'wave', ['heart', 'spark'], 'link12'], hold: ['pop', 'wave', ['heart', 'star'], 'link13']
      };
      // The joints for the stage: coiled the other way round from the print, with the head raised out of the middle.
      function skeleton(L, piv, p) {
        var J = chainJoints(piv, L.chain, L.links), legs = L.legs.map(function (q) { return { id: q.id, i: q.i, joints: chainJoints(piv, q.chain, L.leg) }; }), n = J.length, k = p.size / 100, up = p.rear / 100, R = 19 * p.chub / 100, lane = (15.4 * p.chub / 100 + 2.6), bends = [], i;
        for (i = 0; i < n; i++) { // from the inside out
          var b = i ? L.links[i - 1].next / R : 0;
          bends.push(i < NECK ? 0 : -Math.min(b, 0.42) * p.coil / 100);
          if (i >= NECK) R += lane * b / TAU;
        }
        function rest(i) { return bends[i]; }
        function lift(i) { return (i === 0 ? -0.74 : i === 1 ? -0.16 : i <= NECK ? 0.2 : 0) * up; }
        var span = chainSpan(J, NECK, rest, 14 * k, 0.42, 6 * k, lift);
        return {
          chain: true, off: [span.x, 0, 0], stand: span.z, turn: span.turn, podium: Math.max((span.reach + 10 * k) / 60, 0.7),
          pose: function (o, root, about, t) {
            var live = Pet.dancing() ? 1 : 0, sway = clamp(o.waist, -0.4, 0.4), rattle = Math.max(o.wingR, 0) + Math.max(o.wing, 0) * 0.5, B = {};
            var M = poseChain(J, NECK, root, about, function (i) {
              if (i === 0) return rest(0) - o.yawHead * 0.5 - o.head * 0.4;
              if (i <= NECK) return rest(i) - (i === NECK ? 0.3 * o.yawHead : 0) + sway * 0.12 + live * 0.02 * Math.sin(t * 1.2 - i * 0.6);
              return rest(i) + live * 0.035 * Math.sin(t * 1.5 - i * 0.75) + sway * 0.1 * Math.sin(i * 0.8) + (i > n - 5 ? 0.3 * rattle * Math.sin(t * 24) : 0);
            }, function (i) { return lift(i) + (i === 0 ? -o.nod * 0.8 : i < NECK ? 0.012 * live * Math.sin(t * 1.3 + i * 0.5) + 0.03 * (o.y > 0 ? 1 : 0) : i > n - 5 ? Math.min(rattle * 0.3, 0.16) : 0); });
            for (var i = 0; i < n; i++) B['link' + i] = M[i];
            legs.forEach(function (q, j) {
              poseLimb(q.joints, M[q.i], about, function () { return live * 0.05 * Math.sin(t * 2 + j); }, function (i) { return i === 0 ? -1.2 : -0.5; }).forEach(function (m, i) { B[q.id + '_' + i] = m; });
            });
            B.head = M[-1].clone(); about(B.head, J[0].p, 0, 0, o.head * 0.6);
            return B;
          }
        };
      }
      var page = petPage({
        pet: 'caterpillar', wardrobe: WARDROBE, wearLook: wear, looks: LOOKS, face: FACE, paints: ['skin', 'mark', 'tummy', 'gemA', 'gemB', 'r0', 'r1', 'r2', 'r3', 'r4', 'r5'], chest: 'link6', build: buildCaterpillar, slotOf: slotOf, inPlace: /./, skeleton: skeleton, react: REACT, wear: WEAR,
        extras: [{ id: 'colors', label: 'Colours', colors: [['Skin', 'skin'], ['Markings', 'mark'], ['Belly', 'tummy'], ['Spots, upper', 'gemA'], ['Spots, lower', 'gemB'], ['Segments 1, 7, 13', 'r0'], ['Segments 2, 8, 14', 'r1'], ['Segments 3, 9, 15', 'r2'], ['Segments 4, 10, 16', 'r3'], ['Segments 5, 11, 17', 'r4'], ['Segments 6, 12, 18', 'r5']] }],
        shot: function (s) { return { looks: [-40, 4, 128, -42, [40, 170, 190]], hat: [0, 16, 56], eyewear: [0, 14, 46], neck: [0, 8, 50, -14, [150, 130, 110]], saddle: [-40, 4, 124, -46, [40, 170, 190]], tailwear: [-52, 4, 76, -50, [40, 170, 190]], hold: [-52, 14, 90, -50, [40, 120, 200]] }[s]; }, // centre x, y and height
        surprise: function () {
          return Object.assign({}, pick([DYES[0]].concat(DYES)), { pattern: pick([1, 1, 2, 3, 4, 5, 6]), crown: pick([1, 1, 2, 3, 4]), tailTip: pick([0, 0, 1, 2, 3, 4]), mouth: pick([0, 1, 2, 2, 3]), blush: pick([0, 0, 1]), gems: pick([0, 1, 1]) });
        },
        often: { hat: 0.85, eyewear: 0.35, neck: 0.7, saddle: 0.6, tailwear: 0.5, hold: 0.35 },
        boop: function (bone) { return bone === 'head' ? 'tilt' : +bone.slice(4) > 30 ? 'wave' : 'shimmy'; }
      });
      var PARTS = Object.assign({
        head: 'Head', crown: 'Head marking', temples: 'Side patches', lips: 'Lip scales', mouth: 'Mouth', tongue: 'Tongue', nostrils: 'Nostrils', eyes: 'Eyes', shine: 'Eye sparkle', blush: 'Blush'
      }, WORN, linkParts(30, { belly: 'Belly plate', mark: 'Marking', gemA: 'Upper spots', gemB: 'Lower spots', scales: 'Scales' }));
      for (var li = 0; li < 30; li++) [['L', 'left'], ['R', 'right']].forEach(function (sd) { PARTS['leg' + sd[0] + li + 'part1'] = 'Segment ' + (li + 1) + ', ' + sd[1] + ' leg, upper'; PARTS['leg' + sd[0] + li + 'foot'] = 'Segment ' + (li + 1) + ', ' + sd[1] + ' leg, foot'; });
      window.MM_GENERATOR = {
        code: 'MM-187',
        category: 'FLEXI // DRESS UP',
        title: 'Flexi Caterpillar',
        fileName: 'flexi-caterpillar',
        customStage: true,
        minFrame: 160,
        coloredTabs: ['dress'],
        defaultColor: '#ffd84d',
        palette: COLORS.map(function (c) { return { name: c[0], color: c[1] }; }),
        partNames: PARTS,
        parameters: [
          dial(FACE, 'Body', 'size', 'Size', 80, 180), dial(FACE, 'Body', 'headSize', 'Head size', 88, 120), dial(FACE, 'Body', 'chub', 'Chubbiness', 90, 115), { group: 'Body', key: 'links', label: 'Links', unit: '', min: 12, max: 24, step: 2, value: 12 }, select(FACE, 'Body', 'rainbow', 'Segment colours', ['Rainbow', 'Two-tone', 'Plain']), select(FACE, 'Body', 'feelers', 'Antennae', FEELERS), select(FACE, 'Body', 'tailTip', 'Tail tip', TAILS),
          select(FACE, 'Markings', 'pattern', 'Pattern', PATTERNS), select(FACE, 'Markings', 'crown', 'Head marking', CROWNS), select(FACE, 'Markings', 'gems', 'Side spots', ['Off', 'On']), select(FACE, 'Markings', 'scales', 'Scales', ['Off', 'On']),
          select(FACE, 'Face', 'eyes', 'Eyes', EYES), dial(FACE, 'Face', 'eyeSize', 'Eye size', 75, 115), dial(FACE, 'Face', 'eyeGap', 'Eye spacing', 88, 106), dial(FACE, 'Face', 'cheeks', 'Cheeks', 0, 100), select(FACE, 'Face', 'mouth', 'Mouth', MOUTHS), select(FACE, 'Face', 'blush', 'Blush', ['Off', 'On']),
          dial(FACE, 'Pose on screen', 'coil', 'Coil', 30, 100), dial(FACE, 'Pose on screen', 'rear', 'Raised head', 0, 100),
          { group: 'Joints', key: 'gap', label: 'Joint clearance', unit: ' mm', min: 0.3, max: 0.6, step: 0.05, value: 0.4 }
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
