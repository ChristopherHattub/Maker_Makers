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
        size: 100, headSize: 112, chub: 100, links: 30, snout: 100, cheeks: 50, crest: 2, eyes: 0, eyeSize: 100, eyeGap: 100, mouth: 0, blush: 0, pattern: 0, gems: 1, scales: 0, tailTip: 0, body: 1, ridge: 1, fin: 0, fins: 2, coil: 100, rear: 100, gap: 0.4,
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
        horse('Pygmy', 1, { links: 22, snout: 60, headSize: 120, eyeSize: 112, chub: 96, body: 3, crest: 4, ridge: 2, fin: 3, fins: 2, mouth: 3, blush: 1, tailTip: 4 }),
        horse('Spiky', 2, { body: 2, crest: 1, ridge: 1, fin: 2, links: 34, snout: 120, tailTip: 1, gems: 0, mouth: 1 }),
        horse('Fancy fan', 3, { crest: 2, body: 0, ridge: 0, fin: 1, fins: 2, links: 32, pattern: 2, tailTip: 3, snout: 90 }),
        horse('Unicorn', 4, { crest: 3, body: 1, ridge: 2, fin: 0, pattern: 4, tailTip: 2, blush: 1, mouth: 1, snout: 80 }),
        horse('Pot belly', 5, { chub: 112, headSize: 114, body: 0, crest: 0, ridge: 0, pattern: 6, links: 28, snout: 90, fin: 1 }),
        horse('Leafy', 6, { crest: 2, body: 3, ridge: 1, fin: 1, pattern: 5, links: 34, snout: 110, tailTip: 0, gems: 0, scales: 1 }),
        horse('Big eyes', 7, { eyeSize: 115, headSize: 120, snout: 70, crest: 0, body: 1, ridge: 2, fin: 0, fins: 2, pattern: 5, blush: 1, mouth: 2 })
      ].concat(LOOKS);

      function slotOf(name) { return /^hat/.test(name) ? 'hat' : /^glasses/.test(name) ? 'eyewear' : /^neck/.test(name) ? 'neck' : /^saddle/.test(name) ? 'saddle' : /^tailwear/.test(name) ? 'tailwear' : /^hold/.test(name) ? 'hold' : null; }

      // What to do for each edited setting.
      var REACT = {
        size: 'hop', headSize: 'nod', chub: 'shimmy', links: 'shimmy', snout: 'nod', cheeks: 'nod', crest: 'nod', eyes: 'tilt', eyeSize: 'tilt', eyeGap: 'tilt', mouth: 'nod', blush: 'tilt', pattern: 'shimmy', gems: 'shimmy', scales: 'shimmy', body: 'shimmy', ridge: 'shimmy', fin: 'wave', fins: 'wave', tailTip: 'wave', coil: 'shimmy', rear: 'nod', gap: 'shimmy',
        hatSize: 'nod', hatTilt: 'tilt', holdSize: 'wave', skin: 'fluffUp', mark: 'shimmy', tummy: 'nod', gemA: 'shimmy', gemB: 'shimmy'
      };
      var WEAR = { // slot: [how it arrives, move, sprites, where]
        hat: ['drop', 'nod', ['star', 'spark'], 'head'], eyewear: ['slide', 'shake', ['spark', 'star'], 'head'], neck: ['pop', 'shimmy', ['heart'], 'link1'], saddle: ['drop', 'shimmy', ['spark', 'star'], 'link5'],
        tailwear: ['slide', 'wave', ['heart', 'spark'], 'link20'], hold: ['pop', 'wave', ['heart', 'star'], 'link22']
      };
      // The joints for the stage: the tail coiled flat on the floor (the other way round from the print), the torso standing up out of its middle, the head level.
      function skeleton(L, piv, p) {
        var J = chainJoints(piv, L.chain, L.links), n = J.length, k = p.size / 100, up = p.rear / 100, R = 18 * p.chub / 100, lane = (15 * p.chub / 100 + 2.4), bends = [], i;
        for (i = 0; i < n; i++) { // from the inside out
          var b = i ? L.links[i - 1].next / R : 0;
          bends.push(i < TORSO + 1 ? 0 : -Math.min(b, 0.42) * p.coil / 100);
          if (i >= TORSO + 1) R += lane * b / TAU;
        }
        function rest(i) { return bends[i]; }
        function lift(i) { return ([-1.05, -0.12, -0.1, -0.06, 0.06, 0.16, 0.36, 0.42, 0.42, 0.3][i] || 0) * up; }
        var span = chainSpan(J, TORSO + 1, rest, 16 * k, 0.42, 6 * k, lift);
        return {
          chain: true, off: [span.x, 0, 0], stand: span.z, turn: span.turn, podium: Math.max((span.reach + 10 * k) / 60, 0.7),
          pose: function (o, root, about, t) {
            var live = Pet.dancing() ? 1 : 0, sway = clamp(o.waist, -0.4, 0.4), rattle = Math.max(o.wingR, 0) + Math.max(o.wing, 0) * 0.5, B = {};
            var M = poseChain(J, TORSO + 1, root, about, function (i) {
              if (i === 0) return rest(0) - o.yawHead * 0.5 - o.head * 0.4;
              if (i <= TORSO + 1) return rest(i) - (i === 3 ? 0.3 * o.yawHead : 0) + sway * 0.1 + live * 0.02 * Math.sin(t * 1.2 - i * 0.6);
              return rest(i) + live * 0.035 * Math.sin(t * 1.5 - i * 0.75) + sway * 0.1 * Math.sin(i * 0.8) + (i > n - 5 ? 0.3 * rattle * Math.sin(t * 24) : 0);
            }, function (i) { return lift(i) + (i === 0 ? -o.nod * 0.8 : i < TORSO ? 0.012 * live * Math.sin(t * 1.3 + i * 0.5) + 0.03 * (o.y > 0 ? 1 : 0) : i > n - 5 ? Math.min(rattle * 0.3, 0.16) : 0); });
            for (var i = 0; i < n; i++) B['link' + i] = M[i];
            B.head = M[-1].clone(); about(B.head, J[0].p, 0, 0, o.head * 0.6);
            return B;
          }
        };
      }
      var page = petPage({
        pet: 'seahorse', wardrobe: WARDROBE, wearLook: wear, looks: LOOKS, face: FACE, paints: ['skin', 'mark', 'tummy', 'gemA', 'gemB'], chest: 'link4', build: buildSeahorse, slotOf: slotOf, inPlace: /./, skeleton: skeleton, react: REACT, wear: WEAR,
        extras: [{ id: 'colors', label: 'Colours', colors: [['Skin', 'skin'], ['Markings', 'mark'], ['Belly', 'tummy'], ['Spots, upper', 'gemA'], ['Spots, lower', 'gemB']] }],
        shot: function (s) { return { looks: [-50, 8, 200, -40, [20, 170, 60]], hat: [0, 13, 54, 7, [45, 40, 120]], eyewear: [0, 13, 46, 9, [45, 40, 120]], neck: [0, 10, 56, -17, [70, 55, 110]], saddle: [-7, 8, 104, -61, [80, 120, 90]], tailwear: [-79, 6, 46, -5, [10, 90, 60]], hold: [-67, 12, 58, -3, [40, 70, 110]] }[s]; }, // centre x, y and height, then z of the centre and the way to the camera, all in the printed layout before it is centred on the bed
        surprise: function () {
          return Object.assign({}, pick([DYES[0]].concat(DYES)), { pattern: pick([0, 0, 1, 2, 3, 4, 5, 6]), crest: pick([0, 1, 2, 3, 4]), body: pick([0, 1, 1, 2, 3]), ridge: pick([0, 1, 2]), fin: pick([0, 0, 1, 2, 3]), tailTip: pick([0, 0, 1, 2, 3, 4]), mouth: pick([0, 1, 2, 3]), blush: pick([0, 0, 1]), gems: pick([0, 1, 1]), snout: pick([70, 85, 100, 100, 120]) });
        },
        often: { hat: 0.85, eyewear: 0.35, neck: 0.7, saddle: 0.6, tailwear: 0.5, hold: 0.35 },
        boop: function (bone) { return bone === 'head' ? 'tilt' : +bone.slice(4) > 30 ? 'wave' : 'shimmy'; }
      });
      var PARTS = Object.assign({
        head: 'Head', crown: 'Crest', sidefins: 'Cheek fins', mouth: 'Mouth', eyes: 'Eyes', shine: 'Eye sparkle', blush: 'Blush'
      }, WORN, linkParts(54, { belly: 'Belly plate', mark: 'Marking', gemA: 'Upper spots', gemB: 'Lower spots', scales: 'Scales', ridge: 'Back crest', fin: 'Dorsal fin' }));
      window.MM_GENERATOR = {
        code: 'MM-177',
        category: 'FLEXI // DRESS UP',
        title: 'Flexi Seahorse',
        fileName: 'flexi-seahorse',
        customStage: true,
        minFrame: 150,
        coloredTabs: ['dress'],
        defaultColor: '#ffd84d',
        palette: COLORS.map(function (c) { return { name: c[0], color: c[1] }; }),
        partNames: PARTS,
        parameters: [
          dial(FACE, 'Body', 'size', 'Size', 80, 180), dial(FACE, 'Body', 'chub', 'Chubbiness', 90, 115), { group: 'Body', key: 'links', label: 'Links', unit: '', min: 20, max: 40, step: 2, value: 30 },
          select(FACE, 'Body', 'body', 'Body style', BODIES), select(FACE, 'Body', 'ridge', 'Back crest', RIDGES), select(FACE, 'Body', 'fin', 'Dorsal fin', FINS), select(FACE, 'Body', 'tailTip', 'Tail tip', TAILS),
          select(FACE, 'Markings', 'pattern', 'Pattern', PATTERNS), select(FACE, 'Markings', 'gems', 'Side spots', ['Off', 'On']), select(FACE, 'Markings', 'scales', 'Scales', ['Off', 'On']),
          dial(FACE, 'Head', 'headSize', 'Head size', 95, 130), dial(FACE, 'Head', 'snout', 'Snout length', 50, 130), select(FACE, 'Head', 'crest', 'Crest', CRESTS), select(FACE, 'Head', 'fins', 'Cheek fins', ['Off', 'Small', 'Big']), dial(FACE, 'Head', 'cheeks', 'Cheeks', 0, 100),
          select(FACE, 'Face', 'eyes', 'Eyes', EYES), dial(FACE, 'Face', 'eyeSize', 'Eye size', 75, 125), dial(FACE, 'Face', 'eyeGap', 'Eye spacing', 88, 106), select(FACE, 'Face', 'mouth', 'Mouth', MOUTHS), select(FACE, 'Face', 'blush', 'Blush', ['Off', 'On']),
          dial(FACE, 'Pose on screen', 'coil', 'Coil', 30, 100), dial(FACE, 'Pose on screen', 'rear', 'Raised body', 0, 100),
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
