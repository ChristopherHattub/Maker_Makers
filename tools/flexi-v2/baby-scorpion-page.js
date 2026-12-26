      // -----------------------------------------------------------------------
      // The page: sliders, looks, reactions and the display / print poses
      // -----------------------------------------------------------------------
      var wear = looksFor(WARDROBE);
      var LOOKS = [
        { label: 'Desert cowpoke', values: wear({ hat: 7, neck: 3, saddle: 1, paws: 2, pawsColor: 14, pawsTrim: 15 }) },
        { label: 'Birthday', values: wear({ hat: 1, neck: 2, neckColor: 8, saddle: 4, hold: 3, hatTilt: -8, tailwear: 1 }) },
        { label: 'Snug bug', values: wear({ hat: 2, neck: 1, saddle: 6, paws: 1, tailwear: 3 }) },
        { label: 'Santa scorpion', values: wear({ hat: 3, neck: 5, saddle: 2, saddleColor: 5, paws: 2, pawsColor: 17, pawsTrim: 2, tailwear: 4 }) },
        { label: 'Garden party', values: wear({ hat: 9, neck: 6, saddle: 5, hold: 1, tailwear: 1, tailwearColor: 6 }) },
        { label: 'Butterfly', values: wear({ hat: 9, hatColor: 8, neck: 4, saddle: 7, paws: 3 }) },
        { label: 'Little wizard', values: wear({ hat: 12, eyewear: 1, eyewearColor: 15, neck: 1, neckColor: 9, neckTrim: 15, hold: 4, tailwear: 2 }) },
        { label: 'School run', values: wear({ hat: 10, eyewear: 1, saddle: 3, paws: 1, pawsColor: 10 }) },
        { label: 'Royal scorpion', values: wear({ hat: 5, neck: 4, neckColor: 15, neckTrim: 5, saddle: 2, saddleColor: 9, saddleTrim: 15, paws: 3, tailwear: 2 }) },
        { label: 'Ice cream stand', values: wear({ hat: 6, neck: 2, neckColor: 5, hold: 5, paws: 1, pawsColor: 6 }) },
        { label: 'Beach day', values: wear({ eyewear: 4, neck: 6, neckColor: 4, hold: 5, tailwear: 2 }) },
        { label: 'Black tie', values: wear({ hat: 4, neck: 2, neckColor: 5, paws: 2, pawsColor: 17, pawsTrim: 16 }) }
      ];
      var FACE = {
        size: 100, headSize: 100, chub: 100, bands: 4, cheeks: 50, marks: 0, eyes: 0, eyeSize: 100, eyeGap: 100, mouth: 0, blush: 0,
        clawSize: 100, pincers: 0, legLength: 100, pawSize: 100, feet: 0, knees: 1, links: 6, tailSize: 100, tailTip: 0, ridges: 1, rear: 100, gap: 0.4,
        skin: hue('Chick Yellow'), accent: hue('Tangerine'), mark: hue('Gold'), pinA: hue('Lilac'), pinB: hue('Cherry'), pinC: hue('Lime'), pinD: hue('Teal')
      };
      function dye(skin, accent, mark, a, b, c, d) { return { skin: hue(skin), accent: hue(accent), mark: hue(mark), pinA: hue(a), pinB: hue(b), pinC: hue(c), pinD: hue(d) }; }
      var DYES = [
        dye('Chick Yellow', 'Tangerine', 'Gold', 'Lilac', 'Cherry', 'Lime', 'Teal'), dye('Teal', 'Coral', 'Mint', 'Butter', 'Butter', 'Butter', 'Butter'), dye('Bubblegum', 'Violet', 'Cream', 'Sky', 'Mint', 'Butter', 'Peach'), dye('Sky', 'Blueberry', 'Cream', 'Chick Yellow', 'Bubblegum', 'Chick Yellow', 'Bubblegum'),
        dye('Licorice', 'Cherry', 'Gold', 'Gold', 'Gold', 'Gold', 'Gold'), dye('Lilac', 'Orchid', 'Butter', 'Mint', 'Mint', 'Sky', 'Sky'), dye('Mint', 'Leaf', 'Cream', 'Tangerine', 'Coral', 'Bubblegum', 'Lilac'), dye('Peach', 'Cocoa', 'Cream', 'Teal', 'Teal', 'Teal', 'Teal')
      ];
      function scorp(label, dyes, values) { return { label: label, values: Object.assign({}, FACE, DYES[dyes], values) }; }
      var PRESETS = [
        { label: 'Default scorpion', values: Object.assign({}, FACE, wear({})) },
        scorp('Tide pool', 1, { marks: 2, pincers: 1, mouth: 1 }),
        scorp('Sweetheart', 2, { marks: 3, tailTip: 1, pincers: 2, mouth: 1, blush: 1, feet: 1 }),
        scorp('Blue bell', 3, { marks: 1, tailTip: 3, mouth: 3, feet: 1 }),
        scorp('Midnight', 4, { marks: 4, mouth: 2, links: 7 }),
        scorp('Disco', 5, { marks: 5, tailTip: 2, pincers: 1, mouth: 1, blush: 1 }),
        scorp('Leafy', 6, { marks: 1, legLength: 115, mouth: 2 }),
        scorp('Chunky', 7, { chub: 110, headSize: 108, clawSize: 115, tailSize: 112, links: 5, bands: 3, legLength: 85, feet: 1, mouth: 1, cheeks: 100 })
      ].concat(LOOKS);

      function slotOf(name) { return /^hat/.test(name) ? 'hat' : /^glasses/.test(name) ? 'eyewear' : /^neck/.test(name) ? 'neck' : /^saddle/.test(name) ? 'saddle' : /^paw/.test(name) ? 'paws' : /^tailwear/.test(name) ? 'tailwear' : /^hold/.test(name) ? 'hold' : null; }

      // What to do for each edited setting.
      var REACT = {
        size: 'hop', headSize: 'nod', chub: 'shimmy', bands: 'shimmy', cheeks: 'nod', marks: 'shimmy', eyes: 'tilt', eyeSize: 'tilt', eyeGap: 'tilt', mouth: 'nod', blush: 'tilt', clawSize: 'wave', pincers: 'wave', legLength: 'tap', pawSize: 'tap', feet: 'tap', knees: 'tap',
        links: 'flap', tailSize: 'flap', tailTip: 'flap', ridges: 'flap', rear: 'flap', gap: 'shimmy', hatSize: 'nod', hatTilt: 'tilt', holdSize: 'wave', skin: 'fluffUp', accent: 'wave', mark: 'shimmy', pinA: 'tap', pinB: 'tap', pinC: 'tap', pinD: 'tap'
      };
      var WEAR = { // slot: [how it arrives, move, sprites, where]
        hat: ['drop', 'nod', ['star', 'spark'], 'head'], eyewear: ['slide', 'shake', ['spark', 'star'], 'head'], neck: ['pop', 'shimmy', ['heart'], 'link0'], saddle: ['drop', 'hop', ['spark', 'star'], 'link1'],
        paws: ['pop', 'tap', ['star'], 'legR2_3'], tailwear: ['pop', 'flap', ['heart', 'spark'], 'link6'], hold: ['pop', 'wave', ['heart', 'star'], 'armL_2']
      };
      // The joints for the stage: the body stands on its legs, the tail curls up over the back.
      function skeleton(L, piv, p) {
        var J = chainJoints(piv, L.chain, L.links), n = J.length, k = p.size / 100, up = p.rear / 100, B0 = L.bands;
        var legs = L.legs.map(function (q) { return { id: q.id, k: q.k, s: q.s, joints: chainJoints(piv, q.chain, L.leg) }; });
        var arms = L.arms.map(function (q) { return { id: q.id, s: q.s, joints: chainJoints(piv, q.chain, L.arm), fingers: q.fingers.map(function (f) { return { q: f.q, joint: chainJoints(piv, [f], [L.finger]) }; }) }; });
        var bow = [0.5, -0.72, -0.22, 0.3], high = 1.1 * k; // how the knees stand on the stage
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
              var raise = q.s > 0 ? Math.max(o.wingR, 0) : Math.max(o.wingL, 0), m = poseLimb(q.joints, B.head, about, function (i) { return (i === 0 ? q.s * 0.1 : -q.s * 0.05) + live * 0.03 * Math.sin(t * 1.3 + q.s + i); }, function (i) { return i === 0 ? 0.03 + raise * 0.7 + wag * 0.15 : i === 1 ? raise * 0.3 - 0.03 : 0; });
              m.forEach(function (x, i) { B[q.id + '_' + i] = x; });
              q.fingers.forEach(function (f) { B[q.id + '_f' + (f.q < 0 ? 'A' : 'B')] = poseLimb(f.joint, m[2], about, function () { return f.q * (0.08 + live * 0.07 * Math.sin(t * 2.3 + q.s) + raise * 0.3 * Math.sin(t * 16)); }, function () { return 0; })[0]; });
            });
            return B;
          }
        };
      }
      var page = petPage({
        pet: 'scorpion', wardrobe: WARDROBE, wearLook: wear, looks: LOOKS, face: FACE, paints: ['skin', 'accent', 'mark', 'pinA', 'pinB', 'pinC', 'pinD'], chest: 'link1', build: buildScorpion, slotOf: slotOf, inPlace: /./, skeleton: skeleton, react: REACT, wear: WEAR,
        extras: [{ id: 'colors', label: 'Colors', colors: [['Body', 'skin'], ['Tail, claws and toes', 'accent'], ['Markings', 'mark'], ['Knees, front pair', 'pinA'], ['Knees, second pair', 'pinB'], ['Knees, third pair', 'pinC'], ['Knees, back pair', 'pinD']] }],
        shot: function (s) { return { looks: [4, 12, 132, -14, [70, 140, 210]], hat: [0, 22, 66], eyewear: [0, 14, 48], neck: [0, 12, 56, -12, [70, 150, 190]], saddle: [0, 14, 66, -30, [90, 150, 180]], paws: [44, 4, 70, -16, [90, 150, 180]], tailwear: [22, 6, 80, -84, [60, 150, 190]], hold: [-26, 22, 78, 46] }[s]; }, // centre x, y and height
        surprise: function () {
          return Object.assign({}, pick([DYES[0]].concat(DYES)), { marks: pick([0, 1, 2, 3, 4, 5]), tailTip: pick([0, 0, 1, 2, 3]), pincers: pick([0, 0, 1, 2]), mouth: pick([0, 0, 1, 2, 3]), feet: pick([0, 0, 1]), blush: pick([0, 0, 1]) });
        },
        often: { hat: 0.85, eyewear: 0.35, neck: 0.7, saddle: 0.6, paws: 0.5, tailwear: 0.5, hold: 0.35 },
        boop: function (bone) { return bone === 'head' ? 'tilt' : /^arm/.test(bone) ? 'wave' : /^leg/.test(bone) ? 'tap' : /^link[01]$/.test(bone) ? 'hop' : 'flap'; }
      });
      var PARTS = Object.assign({
        head: 'Head', headMark: 'Head marking', fangs: 'Mandibles', mouth: 'Mouth', eyes: 'Eyes', shine: 'Eye sparkle', blush: 'Blush'
      }, WORN, linkParts(13, { mark: 'Marking', ridges: 'Tail bumps' }));
      [['L', 'Left'], ['R', 'Right']].forEach(function (s) {
        for (var i = 1; i <= 4; i++) {
          var id = s[0] + i, name = s[1] + ' leg ' + i;
          [1, 2, 3].forEach(function (n) { PARTS['leg' + id + 'part' + n] = name + ', part ' + n; });
          PARTS['leg' + id + 'knee'] = name + ' knee'; PARTS['leg' + id + 'foot'] = name + ' toes';
          [2, 3].forEach(function (n) { PARTS['paw' + id + n] = name + ' footwear'; PARTS['paw' + id + n + 'Trim'] = name + ' footwear trim'; });
        }
        [1, 2].forEach(function (n) { PARTS['arm' + s[0] + 'part' + n] = s[1] + ' arm, part ' + n; });
        PARTS['arm' + s[0] + 'palm'] = s[1] + ' claw'; PARTS['arm' + s[0] + 'fingerA'] = s[1] + ' claw, left finger'; PARTS['arm' + s[0] + 'fingerB'] = s[1] + ' claw, right finger';
      });
      window.MM_GENERATOR = {
        code: 'MM-170',
        category: 'ARTICULATED // DRESS UP',
        title: 'Articulated Scorpion',
        fileName: 'flexi-scorpion',
        customStage: true, viewPosed: true, viewDelay: 900,
        minFrame: 170,
        coloredTabs: ['dress'],
        defaultColor: '#ffd84d',
        palette: COLORS.map(function (c) { return { name: c[0], color: c[1] }; }),
        partNames: PARTS,
        parameters: [
          dial(FACE, 'Body', 'size', 'Size', 80, 160), dial(FACE, 'Body', 'headSize', 'Head size', 94, 112), dial(FACE, 'Body', 'chub', 'Chubbiness', 94, 112), { group: 'Body', key: 'bands', label: 'Body bands', unit: '', min: 3, max: 5, step: 1, value: 4 }, select(FACE, 'Body', 'marks', 'Back markings', MARKS),
          select(FACE, 'Face', 'eyes', 'Eyes', EYES), dial(FACE, 'Face', 'eyeSize', 'Eye size', 75, 125), dial(FACE, 'Face', 'eyeGap', 'Eye spacing', 85, 112), dial(FACE, 'Face', 'cheeks', 'Cheeks', 0, 100), select(FACE, 'Face', 'mouth', 'Mouth', MOUTHS), select(FACE, 'Face', 'blush', 'Blush', ['Off', 'On']),
          dial(FACE, 'Claws and legs', 'clawSize', 'Claw size', 90, 120), select(FACE, 'Claws and legs', 'pincers', 'Pincers', PINCERS), dial(FACE, 'Claws and legs', 'legLength', 'Leg length', 85, 130), dial(FACE, 'Claws and legs', 'pawSize', 'Toe size', 85, 115), select(FACE, 'Claws and legs', 'feet', 'Toes', FEET), select(FACE, 'Claws and legs', 'knees', 'Colored knees', ['Off', 'On']),
          { group: 'Tail', key: 'links', label: 'Tail links', unit: '', min: 4, max: 7, step: 1, value: 6 }, dial(FACE, 'Tail', 'tailSize', 'Tail thickness', 92, 115), select(FACE, 'Tail', 'tailTip', 'Tail tip', TAILS), select(FACE, 'Tail', 'ridges', 'Tail bumps', ['Off', 'On']),
          dial(FACE, 'Pose on screen', 'rear', 'Raised tail (prints the same)', 0, 100),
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
