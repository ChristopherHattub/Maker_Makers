      // -----------------------------------------------------------------------
      // The page: sliders, looks, reactions and the display / print poses
      // -----------------------------------------------------------------------
      var wear = looksFor(WARDROBE);
      var LOOKS = [
        { label: 'Birthday', values: wear({ hat: 1, neck: 2, neckColor: 8, hatTilt: -8 }) },
        { label: 'Santa fish', values: wear({ hat: 3, neck: 1, saddle: 4, saddleColor: 5, saddleTrim: 13 }) },
        { label: 'Cool shades', values: wear({ eyewear: 4, neck: 4, tailwear: 2 }) },
        { label: 'Fancy dinner', values: wear({ hat: 4, neck: 2, neckColor: 5, tailwear: 1, tailwearColor: 17 }) },
        { label: 'Fish chef', values: wear({ hat: 6, neck: 3 }) },
        { label: 'Little wizard', values: wear({ hat: 12, eyewear: 1, eyewearColor: 15, neck: 1, neckColor: 9, neckTrim: 15 }) },
        { label: 'Pirate cove', values: wear({ hat: 7, neck: 3, tailwear: 4 }) },
        { label: 'Garden party', values: wear({ hat: 9, neck: 6, saddle: 5, tailwear: 1 }) },
        { label: 'Royal fish', values: wear({ hat: 5, neck: 4, tailwear: 2, tailwearColor: 15 }) },
        { label: 'Party lights', values: wear({ hat: 10, eyewear: 3, saddle: 4, saddleColor: 6, saddleTrim: 10 }) },
        { label: 'Cosy jumper', values: wear({ hat: 2, neck: 1, saddle: 1 }) },
        { label: 'Butterfly', values: wear({ hat: 9, hatColor: 8, saddle: 2, tailwear: 1, tailwearColor: 8 }) }
      ];
      var FACE = {
        kind: 0, size: 100, headSize: 100, chub: 100, tall: 100, links: 0, tailSize: 100, dorsal: 0, tail: 0, pectoral: 0, pattern: 0,
        cheeks: 50, eyes: 0, eyeSize: 100, eyeGap: 100, mouth: 0, blush: 0, gap: 0.4,
        skin: hue('Tangerine'), mark: hue('Cream'), mark2: hue('Navy'), fin: hue('Tangerine'), tailHue: hue('Tangerine'), edge: hue('Navy')
      };
      function dye(skin, mark, mark2, fin, tail, edge) { return { skin: hue(skin), mark: hue(mark), mark2: hue(mark2), fin: hue(fin), tailHue: hue(tail), edge: hue(edge) }; }
      // One preset for each species: its colours, and nothing else, so the sliders keep whatever they were set to.
      var DYES = [
        dye('Tangerine', 'Cream', 'Navy', 'Tangerine', 'Tangerine', 'Navy'), dye('Ocean', 'Navy', 'Teal', 'Teal', 'Chick Yellow', 'Navy'), dye('Violet', 'Orchid', 'Cherry', 'Violet', 'Violet', 'Carrot'),
        dye('Chick Yellow', 'Tangerine', 'Cream', 'Tangerine', 'Tangerine', 'Chick Yellow'), dye('Chick Yellow', 'Teal', 'Tangerine', 'Chick Yellow', 'Chick Yellow', 'Tangerine'), dye('Cream', 'Tangerine', 'Gold', 'Cream', 'Cream', 'Tangerine'),
        dye('Ocean', 'Chick Yellow', 'Sky', 'Ocean', 'Ocean', 'Chick Yellow'), dye('Chick Yellow', 'Tangerine', 'Gold', 'Chick Yellow', 'Carrot', 'Carrot'), dye('Chick Yellow', 'Carrot', 'Cream', 'Teal', 'Teal', 'Carrot')
      ];
      function species(i, values) { return { label: KIND_NAMES[i], values: Object.assign({}, FACE, DYES[i], { kind: i }, values) }; }
      var PRESETS = [
        { label: 'Default fish', values: Object.assign({}, FACE, wear({})) },
        species(0, {}), species(1, {}), species(2, {}), species(3, {}), species(4, {}), species(5, {}), species(6, { size: 90 }), species(7, {}), species(8, {}),
        { label: 'Reef pair (blue clown)', values: Object.assign({}, FACE, DYES[6], { kind: 0, pattern: 3, blush: 1, mouth: 1 }) },
        { label: 'Long koi', values: Object.assign({}, FACE, DYES[5], { kind: 5, links: 6, tail: 4 }) },
        { label: 'Round goldfish', values: Object.assign({}, FACE, DYES[3], { kind: 3, chub: 112, tall: 108, headSize: 110, eyeSize: 110, cheeks: 100, blush: 1, mouth: 2 }) },
        { label: 'Slim swordfish', values: Object.assign({}, FACE, DYES[8], { kind: 8, links: 5, chub: 92, mouth: 0 }) },
        { label: 'Tiny tang', values: Object.assign({}, FACE, DYES[1], { kind: 1, size: 85, headSize: 115, eyeSize: 112, blush: 1, mouth: 2 }) }
      ].concat(LOOKS);

      function slotOf(name) { return /^hat/.test(name) ? 'hat' : /^glasses/.test(name) ? 'eyewear' : /^neck/.test(name) ? 'neck' : /^saddle/.test(name) ? 'saddle' : /^tailwear/.test(name) ? 'tailwear' : null; }

      // What to do for each edited setting.
      var REACT = {
        kind: 'party', size: 'hop', headSize: 'nod', chub: 'shimmy', tall: 'shimmy', links: 'shimmy', tailSize: 'wave', dorsal: 'shimmy', tail: 'wave', pectoral: 'shimmy', pattern: 'shimmy', cheeks: 'nod', eyes: 'tilt', eyeSize: 'tilt', eyeGap: 'tilt', mouth: 'nod', blush: 'tilt', gap: 'shimmy',
        hatSize: 'nod', hatTilt: 'tilt', skin: 'fluffUp', mark: 'shimmy', mark2: 'shimmy', fin: 'wave', tailHue: 'wave', edge: 'wave'
      };
      var WEAR = { // slot: [how it arrives, move, sprites, where]
        hat: ['drop', 'nod', ['star', 'spark'], 'head'], eyewear: ['slide', 'shake', ['spark', 'star'], 'head'], neck: ['pop', 'shimmy', ['heart'], 'link0'], saddle: ['drop', 'shimmy', ['spark', 'star'], 'link2'],
        tailwear: ['slide', 'wave', ['heart', 'spark'], 'link4']
      };
      // The joints for the stage: the printed pose is straight; on screen it swims.
      function skeleton(L, piv, p) {
        var J = chainJoints(piv, L.chain, L.links), n = J.length, k = p.size / 100, root = Math.floor(n / 2);
        var wingJoints = (L.wings || []).map(function (q) { return chainJoints(piv, q.chain, L.wing); });
        function rest(i) { return L.wings ? 0 : -0.34 / n; } // the tail swings a little towards the viewer
        var span = chainSpan(J, root, rest, L.reach * k, -0.8, 4 * k, null);
        return {
          chain: true, off: [span.x, 0, 0], stand: span.z, turn: span.turn, podium: Math.max((span.reach + 10 * k) / 60, 0.7),
          pose: function (o, root0, about, t) {
            var live = Pet.dancing() ? 1 : 0, sway = clamp(o.waist, -0.4, 0.4), flick = Math.max(o.wingR, 0) + Math.max(o.wing, 0) * 0.5, B = {};
            var M = poseChain(J, root, root0, about, function (i) {
              var u = i / n;
              return rest(i) + live * 0.07 * Math.sin(t * 2.2 - i * 0.9) * (0.4 + u) + sway * 0.1 * Math.sin(i * 0.7) + (i === 0 ? -o.yawHead * 0.4 - o.head * 0.4 : 0) + (i > n - 3 ? 0.35 * flick * Math.sin(t * 18) : 0);
            }, null);
            for (var i = 0; i < n; i++) B['link' + i] = M[i];
            B.head = M[-1].clone(); about(B.head, J[0].p, 0, 0, o.head * 0.5);
            (L.wings || []).forEach(function (q, j) { // the manta flaps
              poseLimb(wingJoints[j], B.head, about, function () { return 0; }, function (i) { return 0.1 + live * 0.12 * Math.sin(t * 2.2 - i * 0.8) + Math.max(q.s < 0 ? o.wingL : o.wingR, 0) * 0.2; }).forEach(function (m, i) { B[q.id + '_' + i] = m; });
            });
            return B;
          }
        };
      }
      var page = petPage({
        pet: 'fish', wardrobe: WARDROBE, wearLook: wear, looks: LOOKS, face: FACE, paints: ['skin', 'mark', 'mark2', 'fin', 'tailHue', 'edge'], chest: 'link2', build: buildFish, slotOf: slotOf, inPlace: /./, skeleton: skeleton, react: REACT, wear: WEAR,
        extras: [{ id: 'colors', label: 'Colors', colors: [['Body', 'skin'], ['Markings', 'mark'], ['Marking edges', 'mark2'], ['Fins', 'fin'], ['Tail', 'tailHue'], ['Fin edges', 'edge']] }],
        shot: function (s) { return { looks: [0, 16, 104, -26, [130, 60, 90]], hat: [2, 24, 52, 0, [60, 36, 110]], eyewear: [2, 16, 46, 2, [50, 26, 110]], neck: [0, 15, 54, -8, [90, 46, 100]], saddle: [0, 15, 84, -28, [120, 60, 80]], tailwear: [0, 13, 66, -36, [120, 60, 50]] }[s]; }, // centre x, y, height, z and the way to the camera (build coordinates: the head is at z = 0, the tail behind it)
        surprise: function () {
          var kk = Math.floor(Math.random() * KINDS.length);
          return Object.assign({ kind: kk }, DYES[kk], { pattern: pick([0, 0, 1, 2, 3, 4, 5, 6, 7]), blush: pick([0, 0, 1]), mouth: pick([0, 0, 1, 2]) });
        },
        often: { hat: 0.85, eyewear: 0.35, neck: 0.7, saddle: 0.4, tailwear: 0.5 },
        boop: function (bone) { return bone === 'head' ? 'tilt' : +bone.slice(4) > 3 ? 'wave' : 'shimmy'; }
      });
      var PARTS = Object.assign({
        head: 'Head', whiskers: 'Whiskers', bill: 'Bill', mouth: 'Mouth', eyes: 'Eyes', shine: 'Eye sparkle', blush: 'Blush', headMark: 'Head marking', headEdge: 'Head marking edge', pect: 'Side fins', pectRim: 'Side fin edges', tail: 'Tail fin', tailRim: 'Tail fin edge', wingLpart1: 'Left wing, inner', wingLpart2: 'Left wing, tip', wingRpart1: 'Right wing, inner', wingRpart2: 'Right wing, tip'
      }, WORN, linkParts(9, { mark: 'Marking', markB: 'Marking edge', dorsal: 'Dorsal fin', rim: 'Dorsal fin edge' }));
      window.MM_GENERATOR = {
        code: 'MM-178',
        category: 'ARTICULATED // DRESS UP',
        title: 'Articulated Fish',
        fileName: 'flexi-fish',
        supportAdvice: 'The fish prints straight as shown, in one piece. Some outfits overhang a little: if you add supports, use tree supports set to "on build plate only", so that none end up inside the joints. Red dots in the Print tab show where.',
        customStage: true, viewPosed: true, viewDelay: 900,
        minFrame: 150,
        coloredTabs: ['dress'],
        defaultColor: '#ff9232',
        palette: COLORS.map(function (c) { return { name: c[0], color: c[1] }; }),
        partNames: PARTS,
        parameters: [
          select(FACE, 'Species', 'kind', 'Species', KIND_NAMES),
          dial(FACE, 'Body', 'size', 'Size', 80, 180), dial(FACE, 'Body', 'headSize', 'Head size', 88, 120), dial(FACE, 'Body', 'chub', 'Chubbiness', 85, 118), dial(FACE, 'Body', 'tall', 'Body height', 80, 118),
          { group: 'Body', key: 'links', label: 'Body links (0 = species)', unit: '', min: 0, max: 8, step: 1, value: 0, format: function (v) { return v ? String(v) : 'Species'; } },
          select(FACE, 'Fins', 'dorsal', 'Back fin', DORSALS), select(FACE, 'Fins', 'tail', 'Tail', TAILS), dial(FACE, 'Fins', 'tailSize', 'Tail size', 70, 130), select(FACE, 'Fins', 'pectoral', 'Side fins', FIN_SIDES),
          select(FACE, 'Markings', 'pattern', 'Pattern', PATTERNS),
          select(FACE, 'Face', 'eyes', 'Eyes', EYES), dial(FACE, 'Face', 'eyeSize', 'Eye size', 75, 120), dial(FACE, 'Face', 'eyeGap', 'Eye spacing', 88, 106), dial(FACE, 'Face', 'cheeks', 'Cheeks', 0, 100), select(FACE, 'Face', 'mouth', 'Mouth', MOUTHS), select(FACE, 'Face', 'blush', 'Blush', ['Off', 'On']),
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
