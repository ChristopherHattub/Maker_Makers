      // -----------------------------------------------------------------------
      // The articulated bug page: sliders, looks, reactions and poses. FACE, PRESETS, BUG_PAGE come from the species' own -page.js file.
      // -----------------------------------------------------------------------

      var LOOKS = [
        { label: 'Desert cowpoke', values: wear({ hat: 7, neck: 3, saddle: 1, paws: 2, pawsColor: 14, pawsTrim: 15 }) },
        { label: 'Birthday', values: wear({ hat: 1, neck: 2, neckColor: 8, saddle: 4, hold: 3, hatTilt: -8, tailwear: 1 }) },
        { label: 'Snug bug', values: wear({ hat: 2, neck: 1, saddle: 6, paws: 1, tailwear: 3 }) },
        { label: 'Santa bug', values: wear({ hat: 3, neck: 5, saddle: 2, saddleColor: 5, paws: 2, pawsColor: 17, pawsTrim: 2, tailwear: 4 }) },
        { label: 'Garden party', values: wear({ hat: 9, neck: 6, saddle: 5, hold: 1, tailwear: 1, tailwearColor: 6 }) },
        { label: 'Butterfly', values: wear({ hat: 9, hatColor: 8, neck: 4, saddle: 7, paws: 3 }) },
        { label: 'Little wizard', values: wear({ hat: 12, eyewear: 1, eyewearColor: 15, neck: 1, neckColor: 9, neckTrim: 15, hold: 4, tailwear: 2 }) },
        { label: 'School run', values: wear({ hat: 10, eyewear: 1, saddle: 3, paws: 1, pawsColor: 10 }) },
        { label: 'Royal bug', values: wear({ hat: 5, neck: 4, neckColor: 15, neckTrim: 5, saddle: 2, saddleColor: 9, saddleTrim: 15, paws: 3, tailwear: 2 }) },
        { label: 'Ice cream stand', values: wear({ hat: 6, neck: 2, neckColor: 5, hold: 5, paws: 1, pawsColor: 6 }) },
        { label: 'Beach day', values: wear({ eyewear: 4, neck: 6, neckColor: 4, hold: 5, tailwear: 2 }) },
        { label: 'Black tie', values: wear({ hat: 4, neck: 2, neckColor: 5, paws: 2, pawsColor: 17, pawsTrim: 16 }) }
      ];
      var PRESETS = KINDS.concat(LOOKS);
      function slotOf(name) { return /^hat/.test(name) ? 'hat' : /^glasses/.test(name) ? 'eyewear' : /^neck/.test(name) ? 'neck' : /^saddle/.test(name) ? 'saddle' : /^paw/.test(name) ? 'paws' : /^tailwear/.test(name) ? 'tailwear' : /^hold/.test(name) ? 'hold' : null; }

      // What to do for each edited setting.
      var REACT = {
        size: 'hop', headSize: 'nod', chub: 'shimmy', cheeks: 'nod', marks: 'shimmy', eyes: 'tilt', eyeSize: 'tilt', eyeGap: 'tilt', mouth: 'nod', blush: 'tilt', antSize: 'wave', tips: 'wave', legLength: 'tap', pawSize: 'tap', feet: 'tap', knees: 'tap',
        links: 'flap', wings: 'flap', wing: 'flap', abdomen: 'flap', tailSize: 'flap', tailTip: 'flap', ridges: 'flap', rear: 'flap', gap: 'shimmy', hatSize: 'nod', hatTilt: 'tilt', holdSize: 'wave', skin: 'fluffUp', seam: 'shimmy', horn: 'nod', accent: 'wave', mark: 'shimmy', pinA: 'tap', pinB: 'tap', pinC: 'tap', pinD: 'tap'
      };
      var WEAR = { // slot: [how it arrives, move, sprites, where]
        hat: ['drop', 'nod', ['star', 'spark'], 'head'], eyewear: ['slide', 'shake', ['spark', 'star'], 'head'], neck: ['pop', 'shimmy', ['heart'], 'link0'], saddle: ['drop', 'hop', ['spark', 'star'], 'link1'],
        paws: ['pop', 'tap', ['star'], 'legR2_3'], tailwear: ['pop', 'flap', ['heart', 'spark'], 'link5'], hold: ['pop', 'wave', ['heart', 'star'], 'legL1_3']
      };
      // The joints for the stage: the bug stands up on its legs. Every hinge bends the way the printed one can.
      function skeleton(L, piv, p) {
        var J = chainJoints(piv, L.chain, L.links), n = J.length, k = p.size / 100, up = p.rear / 100, B0 = L.bands, high = BUG_PAGE.high * k * p.legLength / 100, AX = L.knee.y * k;
        var legs = L.legs.map(function (q) { return { id: q.id, k: q.k, s: q.s, joints: q.chain.map(function (c, i) { return { p: piv({ c: [c.x, q.y[i], c.z] }), turn: c.turn, bend: 0 }; }) }; });
        var mid = piv({ c: [0, 0, L.chain[1].z] }), hinged = L.body.hinge === undefined ? -1 : L.body.hinge, waist = hinged < 0 ? null : piv({ c: [0, 5, L.chain[hinged].z] });
        if (waist) J[hinged].p = waist;
        function height(m, a) { var e = m.elements; return e[1] * a[0] + e[5] * a[1] + e[9] * a[2] + e[13]; } // of point a once it is posed
        // The bend that brings the far end of a link to height y: lifting always raises it, so halve the range until it fits.
        function reach(m, about, j, far, y, lo, hi) {
          for (var i = 0; i < 14; i++) { var mid = (lo + hi) / 2; if (height(lift(m, about, j, mid), far) < y) lo = mid; else hi = mid; }
          return lift(m, about, j, (lo + hi) / 2);
        }
        function lift(m, about, j, a) { m = m.clone(); about(m, j.p, 0, j.turn, 0); about(m, j.p, -a, 0, 0); return about(m, j.p, 0, -j.turn, 0); }
        return {
          chain: true, off: [mid[0], 0, 0], stand: mid[2] + 8 * k, turn: BUG_PAGE.turn, podium: Math.max(BUG_PAGE.podium * k * (0.5 + 0.5 * p.legLength / 100), 0.7),
          pose: function (o, root, about, t) {
            var live = Pet.dancing() ? 1 : 0, sway = clamp(o.waist + o.yawHead * 0.2, -0.4, 0.4), wag = Math.max(o.wing, 0), B = {}, base = root.clone();
            about(base, J[1].p, -BUG_PAGE.tilt, 0, 0);
            var rise = high + live * 0.5 * k * Math.sin(t * 2.2) - height(base, J[1].p) + height(root, J[1].p); base.elements[13] += rise;
            var M = poseChain(J, 1, base, about, function (i) { return i < B0 ? sway * 0.12 : sway * 0.05 + (BUG_PAGE.curl || 0) + live * 0.03 * Math.sin(t * 1.7 - i * 0.7) + wag * 0.05 * Math.sin(t * 9 - i * 0.7); },
              function (i) { return i === hinged ? lerp(BUG_PAGE.droop, 0.35, up) + live * 0.02 * Math.sin(t * 1.5) : 0; });
            for (var i = 0; i < n; i++) B['link' + i] = M[i];
            B.head = about(M[-1].clone(), J[0].p, 0, o.yawHead * 0.2 + clamp(o.head, -0.2, 0.2) * 0.2, 0);
            legs.forEach(function (q, n) {
              var tap = Math.max(q.s < 0 ? o.footL : o.footR, 0) * (q.k % 2 ? 0.5 : 1) * 5 * k, wob = live * 0.03 * Math.sin(t * 2.1 + n * 1.3), j = q.joints, m = M[q.k - 1].clone();
              var swing = BUG_PAGE.swing[q.k - 1] * q.s; // forwards is positive
              m = about(m, j[0].p, 0, -swing + sway * 0.1 + wob * 0.5, 0); B[q.id + '_0'] = m;
              m = lift(m, about, j[1], BUG_PAGE.thigh[q.k - 1] + wob); B[q.id + '_1'] = m;
              m = reach(m, about, j[2], j[3].p, AX + (BUG_PAGE.ankle || 0) * k + tap, -1.75, 0.3); B[q.id + '_2'] = m;
              var a = j[3].p, far = [a[0] + 13 * k * Math.sin(j[3].turn), a[1] - 1.2 * k, a[2] + 13 * k * Math.cos(j[3].turn)];
              B[q.id + '_3'] = reach(m, about, j[3], far, AX - 1.2 * k + tap, -0.15, 1.75); // and the toes touch the ground
            });
            return B;
          }
        };
      }
      var page = petPage({
        pet: BUG_PAGE.pet, wardrobe: WARDROBE, wearLook: wear, looks: LOOKS, face: FACE, paints: BUG_PAGE.colors.map(function (c) { return c[1]; }), chest: 'link1', build: buildBug, slotOf: slotOf, inPlace: /./, skeleton: skeleton, react: REACT, wear: WEAR,
        extras: [{ id: 'colors', label: 'Colors', colors: BUG_PAGE.colors }],
        shot: function (s) { return { looks: [-6, 8, BUG_PAGE.view[0] + 24, BUG_PAGE.view[1], [70, 140, 210]], hat: [0, 30, 72], eyewear: [0, 18, 50], neck: [0, 14, 62, -14, [110, 150, -90]], saddle: [0, 16, 74, -30, [90, 150, 160]], paws: [46, 4, 84, -8, [90, 150, 180]], tailwear: [0, 12, 74, BUG_PAGE.view[2], [90, 150, 160]], hold: [-58, 24, 74, 24] }[s]; }, // centre x, y and height
        surprise: function () {
          return Object.assign({}, pick([DYES[0]].concat(DYES)), { marks: pick([FACE.marks, 0, 1, 2, 3, 4, 5]), tailTip: pick([0, 0, 0, 1, 2, 3]), tips: pick([FACE.tips, 0, 1, 2, 3]), mouth: pick([FACE.mouth, 0, 1, 2, 3]), feet: pick([0, 0, 1]), blush: pick([0, 0, 1]) });
        },
        often: { hat: 0.85, eyewear: 0.35, neck: 0.7, saddle: 0.6, paws: 0.5, tailwear: 0.5, hold: 0.35 },
        boop: function (bone) { return bone === 'head' ? 'tilt' : /^leg/.test(bone) ? 'tap' : /^link[01]$/.test(bone) ? 'hop' : 'flap'; }
      });
      var PARTS = Object.assign({
        head: 'Head', horn: 'Horn', jaws: 'Stag jaws', headMark: 'Head marking', fangs: 'Mandibles', mouth: 'Mouth', antennae: 'Antennae', antBeads: 'Antenna rings', antRings: 'Antenna rings, second color', antTips: 'Antenna tips', eyeRim: 'Eye rims', nose: 'Nostrils', eyes: 'Eyes', shine: 'Eye sparkle', blush: 'Blush'
      }, WORN, linkParts(11, { mark: 'Marking', spot: 'Patches', ridges: 'Bumps', seam: 'Shell trim', shield: 'Neck shield', wing: 'Wing', vein: 'Wing veins' }));
      [['L', 'Left'], ['R', 'Right']].forEach(function (s) {
        for (var i = 1; i <= 3; i++) {
          var id = s[0] + i, name = s[1] + ' leg ' + i;
          [['hip', 'hip'], ['thigh', 'thigh'], ['shin', 'shin'], ['foot', 'foot'], ['toes', 'toes'], ['pin1', 'hip joint'], ['pin2', 'knee joint'], ['pin3', 'ankle joint'], ['chevron', 'pattern'], ['vein', 'pattern lines'], ['cap', 'knee cap'], ['band', 'ring'], ['spines', 'spines']].forEach(function (q) { PARTS['leg' + id + q[0]] = name + ' ' + q[1]; });
          [2, 3].forEach(function (n) { PARTS['paw' + id + n] = name + ' footwear'; PARTS['paw' + id + n + 'Trim'] = name + ' footwear trim'; });
        }
      });
      window.MM_GENERATOR = {
        code: BUG_PAGE.code,
        category: 'ARTICULATED // DRESS UP',
        title: BUG_PAGE.title,
        fileName: BUG_PAGE.file,
        supportAdvice: 'This bug prints flat as shown, in one piece. Some outfits overhang a little: if you add supports, use tree supports set to "on build plate only", so that none end up inside the joints. Red dots in the Print tab show where.',
        customStage: true, viewPosed: true, viewDelay: 900,
        minFrame: 186,
        coloredTabs: ['dress'],
        defaultColor: '#ffd84d',
        palette: COLORS.map(function (c) { return { name: c[0], color: c[1] }; }),
        partNames: PARTS,
        parameters: [
          dial(FACE, 'Body', 'size', 'Size', 80, 160), dial(FACE, 'Body', 'headSize', 'Head size', 94, 112), dial(FACE, 'Body', 'chub', 'Chubbiness', 94, 112), select(FACE, 'Body', 'marks', 'Back markings', MARKS),
          select(FACE, 'Face', 'eyes', 'Eyes', EYES), dial(FACE, 'Face', 'eyeSize', 'Eye size', 75, 125), dial(FACE, 'Face', 'eyeGap', 'Eye spacing', 85, 112), dial(FACE, 'Face', 'cheeks', 'Cheeks', 0, 100), select(FACE, 'Face', 'mouth', 'Mouth', MOUTHS), select(FACE, 'Face', 'blush', 'Blush', ['Off', 'On']),
          dial(FACE, 'Antennae and legs', 'antSize', 'Antenna length', 70, 120), select(FACE, 'Antennae and legs', 'tips', 'Antenna tips', TIPS), dial(FACE, 'Antennae and legs', 'legLength', 'Leg length', 85, 130), dial(FACE, 'Antennae and legs', 'pawSize', 'Toe size', 85, 115), select(FACE, 'Antennae and legs', 'feet', 'Toes', FEET), select(FACE, 'Antennae and legs', 'knees', 'Colored knees', ['Off', 'On']),
        ].concat(BUG_PAGE.sliders, [
          dial(FACE, 'Pose on screen', 'rear', 'Raised abdomen (prints the same)', 0, 100),
          { group: 'Joints', key: 'gap', label: 'Joint clearance', unit: ' mm', min: 0.3, max: 0.5, step: 0.05, value: 0.4 }
        ], page.fit, page.hidden),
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
