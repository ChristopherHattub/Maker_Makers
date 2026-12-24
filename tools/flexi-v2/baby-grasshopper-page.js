      // -----------------------------------------------------------------------
      // The page: sliders, looks, reactions and the display / print poses
      // -----------------------------------------------------------------------
      var wear = looksFor(WARDROBE);
      var LOOKS = [
        { label: 'Desert cowpoke', values: wear({ hat: 7, neck: 3, saddle: 1, paws: 2, pawsColor: 14, pawsTrim: 15 }) },
        { label: 'Birthday', values: wear({ hat: 1, neck: 2, neckColor: 8, saddle: 4, hold: 3, hatTilt: -8, tailwear: 1 }) },
        { label: 'Snug bug', values: wear({ hat: 2, neck: 1, saddle: 6, paws: 1, tailwear: 3 }) },
        { label: 'Santa ant', values: wear({ hat: 3, neck: 5, saddle: 2, saddleColor: 5, paws: 2, pawsColor: 17, pawsTrim: 2, tailwear: 4 }) },
        { label: 'Garden party', values: wear({ hat: 9, neck: 6, saddle: 5, hold: 1, tailwear: 1, tailwearColor: 6 }) },
        { label: 'Butterfly', values: wear({ hat: 9, hatColor: 8, neck: 4, saddle: 7, paws: 3 }) },
        { label: 'Little wizard', values: wear({ hat: 12, eyewear: 1, eyewearColor: 15, neck: 1, neckColor: 9, neckTrim: 15, hold: 4, tailwear: 2 }) },
        { label: 'School run', values: wear({ hat: 10, eyewear: 1, saddle: 3, paws: 1, pawsColor: 10 }) },
        { label: 'Royal ant', values: wear({ hat: 5, neck: 4, neckColor: 15, neckTrim: 5, saddle: 2, saddleColor: 9, saddleTrim: 15, paws: 3, tailwear: 2 }) },
        { label: 'Ice cream stand', values: wear({ hat: 6, neck: 2, neckColor: 5, hold: 5, paws: 1, pawsColor: 6 }) },
        { label: 'Beach day', values: wear({ eyewear: 4, neck: 6, neckColor: 4, hold: 5, tailwear: 2 }) },
        { label: 'Black tie', values: wear({ hat: 4, neck: 2, neckColor: 5, paws: 2, pawsColor: 17, pawsTrim: 16 }) }
      ];
      var FACE = {
        size: 100, headSize: 100, chub: 100, cheeks: 50, marks: 0, eyes: 0, eyeSize: 100, eyeGap: 100, mouth: 0, blush: 0,
        antSize: 130, tips: 0, wings: 1, legLength: 100, pawSize: 100, feet: 0, knees: 1, links: 4, tailSize: 100, tailTip: 0, ridges: 0, rear: 20, gap: 0.4,
        skin: hue('Chick Yellow'), accent: hue('Tangerine'), mark: hue('Gold'), wing: hue('Leaf'), pinA: hue('Lilac'), pinB: hue('Cherry'), pinC: hue('Lime'), pinD: hue('Teal')
      };
      function dye(skin, accent, mark, wing, a, b, c) { return { skin: hue(skin), accent: hue(accent), mark: hue(mark), wing: hue(wing), pinA: hue(a), pinB: hue(b), pinC: hue(c) }; }
      var DYES = [
        dye('Chick Yellow', 'Tangerine', 'Leaf', 'Leaf', 'Lilac', 'Cherry', 'Teal'), dye('Cocoa', 'Gold', 'Butter', 'Peach', 'Butter', 'Butter', 'Butter'), dye('Leaf', 'Chick Yellow', 'Lime', 'Mint', 'Tangerine', 'Tangerine', 'Tangerine'), dye('Bubblegum', 'Violet', 'Cream', 'Lilac', 'Sky', 'Mint', 'Butter'),
        dye('Liquorice', 'Gold', 'Gold', 'Blueberry', 'Cherry', 'Cherry', 'Cherry'), dye('Sky', 'Blueberry', 'Cream', 'Mint', 'Chick Yellow', 'Chick Yellow', 'Chick Yellow'), dye('Coral', 'Cocoa', 'Butter', 'Peach', 'Teal', 'Teal', 'Teal'), dye('Lilac', 'Orchid', 'Butter', 'Bubblegum', 'Mint', 'Mint', 'Sky')
      ];
      function hopper(label, dyes, values) { return { label: label, values: Object.assign({}, FACE, DYES[dyes], values) }; }
      var PRESETS = [
        { label: 'Default grasshopper', values: Object.assign({}, FACE, wear({})) },
        hopper('Cricket', 1, { wings: 2, antSize: 160, marks: 1, mouth: 1, tips: 3 }),
        hopper('Meadow locust', 2, { wings: 1, marks: 1, tailTip: 1, mouth: 2, chub: 108 }),
        hopper('Sweetheart', 3, { wings: 1, marks: 3, tailTip: 2, tips: 2, mouth: 1, blush: 1, feet: 1 }),
        hopper('Midnight cricket', 4, { wings: 2, marks: 4, mouth: 2, antSize: 150, tips: 1 }),
        hopper('Sky hopper', 5, { wings: 1, marks: 2, tips: 1, mouth: 1, blush: 1 }),
        hopper('Long jumper', 6, { legLength: 125, antSize: 150, wings: 0, marks: 1, tailTip: 3 }),
        hopper('Chunky hopper', 7, { chub: 110, headSize: 108, tailSize: 112, links: 5, legLength: 85, feet: 1, mouth: 1, cheeks: 100, antSize: 110 })
      ].concat(LOOKS);

      function slotOf(name) { return /^hat/.test(name) ? 'hat' : /^glasses/.test(name) ? 'eyewear' : /^neck/.test(name) ? 'neck' : /^saddle/.test(name) ? 'saddle' : /^paw/.test(name) ? 'paws' : /^tailwear/.test(name) ? 'tailwear' : /^hold/.test(name) ? 'hold' : null; }

      // What to do for each edited setting.
      var REACT = {
        size: 'hop', headSize: 'nod', chub: 'shimmy', cheeks: 'nod', marks: 'shimmy', eyes: 'tilt', eyeSize: 'tilt', eyeGap: 'tilt', mouth: 'nod', blush: 'tilt', antSize: 'wave', tips: 'wave', legLength: 'tap', pawSize: 'tap', feet: 'tap', knees: 'tap',
        links: 'flap', tailSize: 'flap', tailTip: 'flap', ridges: 'flap', rear: 'flap', gap: 'shimmy', hatSize: 'nod', hatTilt: 'tilt', holdSize: 'wave', skin: 'fluffUp', wings: 'flap', wing: 'flap', accent: 'wave', mark: 'shimmy', pinA: 'tap', pinB: 'tap', pinC: 'tap', wing: 'flap', wings: 'flap', pinD: 'tap'
      };
      var WEAR = { // slot: [how it arrives, move, sprites, where]
        hat: ['drop', 'nod', ['star', 'spark'], 'head'], eyewear: ['slide', 'shake', ['spark', 'star'], 'head'], neck: ['pop', 'shimmy', ['heart'], 'link0'], saddle: ['drop', 'hop', ['spark', 'star'], 'link1'],
        paws: ['pop', 'tap', ['star'], 'legR2_3'], tailwear: ['pop', 'flap', ['heart', 'spark'], 'link5'], hold: ['pop', 'wave', ['heart', 'star'], 'legL1_3']
      };
      // The joints for the stage: the body stands on its legs, the abdomen lifts.
      function skeleton(L, piv, p) {
        var J = chainJoints(piv, L.chain, L.links), n = J.length, k = p.size / 100, up = p.rear / 100, B0 = L.bands;
        var legs = L.legs.map(function (q) { return { id: q.id, k: q.k, s: q.s, joints: chainJoints(piv, q.chain, L.leg) }; });
        var arms = L.arms.map(function (q) { return { id: q.id, s: q.s, joints: chainJoints(piv, q.chain, L.arm) }; });
        var bow = [0.45, -1.7, 0.7, 0.3], high = 1.1 * k; // how the knees stand on the stage
        var mid = piv({ c: [0, 0, L.chain[1].z] });
        return {
          chain: true, off: [mid[0], 0, 0], stand: mid[2] + 8 * k, turn: 0.62, podium: Math.max(1.02 * k * (0.5 + 0.5 * p.legLength / 100), 0.7),
          pose: function (o, root, about, t) {
            var live = Pet.dancing() ? 1 : 0, sway = clamp(o.waist + o.yawHead * 0.2, -0.4, 0.4), wag = Math.max(o.wing, 0), B = {};
            var M = poseChain(J, 1, root, about, function (i) {
              if (i < B0) return sway * 0.12;
              return sway * 0.05 * (1 - up) - (1 - up) * 0.24;
            }, function (i) { return i < B0 ? 0 : Math.min(up * (i === B0 ? 0.52 : i < n - 3 ? 0.36 : 0.47) + live * 0.025 * Math.sin(t * 1.5 - i * 0.6) - wag * 0.12 * (0.5 + 0.5 * Math.sin(t * 9 - i * 0.7)), 0.5); });
            for (var i = 0; i < n; i++) B['link' + i] = M[i];
            B.head = about(M[-1].clone(), J[0].p, clamp(o.nod, -0.2, 0.2) * 0.3, o.yawHead * 0.2, clamp(o.head, -0.2, 0.2) * 0.25);
            legs.forEach(function (q, n) {
              var tap = Math.max(q.s < 0 ? o.footL : o.footR, 0) * (q.k % 2 ? 0.5 : 1), wob = live * 0.03 * Math.sin(t * 2.1 + n * 1.3);
              poseLimb(q.joints, q.k ? M[q.k - 1] : B.head, about, function (i) { return i === 0 ? sway * 0.1 + wob * 0.5 : 0; }, function (i) { return bow[i] + (i === 0 ? tap * 0.8 : i === 1 ? -tap * 0.3 : 0); }).forEach(function (m, i) { B[q.id + '_' + i] = m; });
            });
            arms.forEach(function (q) {
              var raise = q.s > 0 ? Math.max(o.wingR, 0) : Math.max(o.wingL, 0), m = poseLimb(q.joints, B.head, about, function (i) { return (i === 0 ? q.s * 0.1 : -q.s * 0.05) + live * 0.03 * Math.sin(t * 1.3 + q.s + i); }, function (i) { return i === 0 ? 0.62 + raise * 0.5 + wag * 0.15 : i === 1 ? raise * 0.2 - 0.12 : 0.18; });
              m.forEach(function (x, i) { B[q.id + '_' + i] = x; });
            });
            return B;
          }
        };
      }
      var page = petPage({
        pet: 'grasshopper', wardrobe: WARDROBE, wearLook: wear, looks: LOOKS, face: FACE, paints: ['skin', 'accent', 'mark', 'wing', 'pinA', 'pinB', 'pinC'], chest: 'link1', build: buildGrasshopper, slotOf: slotOf, inPlace: /./, skeleton: skeleton, react: REACT, wear: WEAR,
        extras: [{ id: 'colors', label: 'Colours', colors: [['Body', 'skin'], ['Abdomen tip, antennae tips and toes', 'accent'], ['Markings', 'mark'], ['Wings', 'wing'], ['Knees, front pair', 'pinA'], ['Knees, middle pair', 'pinB'], ['Knees, back pair', 'pinC']] }],
        shot: function (s) { return { looks: [4, 12, 132, -14, [70, 140, 210]], hat: [0, 22, 66], eyewear: [0, 14, 48], neck: [0, 12, 56, -12, [70, 150, 190]], saddle: [0, 14, 66, -30, [90, 150, 180]], paws: [44, 4, 70, -16, [90, 150, 180]], tailwear: [22, 6, 80, -84, [60, 150, 190]], hold: [-26, 22, 78, 46] }[s]; }, // centre x, y and height
        surprise: function () {
          return Object.assign({}, pick([DYES[0]].concat(DYES)), { marks: pick([0, 1, 2, 3, 4, 5]), tailTip: pick([0, 0, 1, 2, 3]), tips: pick([0, 0, 1, 2, 3]), mouth: pick([0, 0, 1, 2, 3]), feet: pick([0, 0, 1]), blush: pick([0, 0, 1]) });
        },
        often: { hat: 0.85, eyewear: 0.35, neck: 0.7, saddle: 0.6, paws: 0.5, tailwear: 0.5, hold: 0.35 },
        boop: function (bone) { return bone === 'head' ? 'tilt' : /^arm/.test(bone) ? 'wave' : /^leg/.test(bone) ? 'tap' : /^link[01]$/.test(bone) ? 'hop' : 'flap'; }
      });
      var PARTS = Object.assign({
        head: 'Head', headMark: 'Head marking', fangs: 'Mandibles', mouth: 'Mouth', eyes: 'Eyes', shine: 'Eye sparkle', blush: 'Blush'
      }, WORN, linkParts(11, { mark: 'Marking', ridges: 'Abdomen bumps', wing: 'Wing' }));
      [['L', 'Left'], ['R', 'Right']].forEach(function (s) {
        for (var i = 1; i <= 3; i++) {
          var id = s[0] + i, name = s[1] + ' leg ' + i;
          [1, 2, 3].forEach(function (n) { PARTS['leg' + id + 'part' + n] = name + ', part ' + n; });
          PARTS['leg' + id + 'knee'] = name + ' knee'; PARTS['leg' + id + 'foot'] = name + ' toes';
          [2, 3].forEach(function (n) { PARTS['paw' + id + n] = name + ' footwear'; PARTS['paw' + id + n + 'Trim'] = name + ' footwear trim'; });
        }
        [1, 2].forEach(function (n) { PARTS['arm' + s[0] + 'part' + n] = s[1] + ' antenna, part ' + n; });
        PARTS['arm' + s[0] + 'tip'] = s[1] + ' antenna tip';
      });
      window.MM_GENERATOR = {
        code: 'MM-185',
        category: 'FLEXI // DRESS UP',
        title: 'Flexi Grasshopper',
        fileName: 'flexi-grasshopper',
        customStage: true,
        minFrame: 185,
        coloredTabs: ['dress'],
        defaultColor: '#ffd84d',
        palette: COLORS.map(function (c) { return { name: c[0], color: c[1] }; }),
        partNames: PARTS,
        parameters: [
          dial(FACE, 'Body', 'size', 'Size', 80, 160), dial(FACE, 'Body', 'headSize', 'Head size', 94, 112), dial(FACE, 'Body', 'chub', 'Chubbiness', 94, 112), select(FACE, 'Body', 'marks', 'Back markings', MARKS),
          select(FACE, 'Face', 'eyes', 'Eyes', EYES), dial(FACE, 'Face', 'eyeSize', 'Eye size', 75, 125), dial(FACE, 'Face', 'eyeGap', 'Eye spacing', 85, 112), dial(FACE, 'Face', 'cheeks', 'Cheeks', 0, 100), select(FACE, 'Face', 'mouth', 'Mouth', MOUTHS), select(FACE, 'Face', 'blush', 'Blush', ['Off', 'On']),
          dial(FACE, 'Antennae and legs', 'antSize', 'Antenna length', 90, 170), select(FACE, 'Antennae and legs', 'tips', 'Antenna tips', TIPS), dial(FACE, 'Antennae and legs', 'legLength', 'Leg length', 85, 130), dial(FACE, 'Antennae and legs', 'pawSize', 'Toe size', 85, 115), select(FACE, 'Antennae and legs', 'feet', 'Toes', FEET), select(FACE, 'Antennae and legs', 'knees', 'Coloured knees', ['Off', 'On']),
          { group: 'Abdomen', key: 'links', label: 'Abdomen links', unit: '', min: 3, max: 6, step: 1, value: 4 }, select(FACE, 'Abdomen', 'wings', 'Wings', WINGS), dial(FACE, 'Abdomen', 'tailSize', 'Abdomen size', 90, 118), select(FACE, 'Abdomen', 'tailTip', 'Abdomen tip', TAILS), select(FACE, 'Abdomen', 'ridges', 'Abdomen bumps', ['Off', 'On']),
          dial(FACE, 'Pose on screen', 'rear', 'Raised abdomen', 0, 100),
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
