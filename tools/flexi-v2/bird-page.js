      // -----------------------------------------------------------------------
      // The page for the articulated birds: sliders, looks, reactions and the print layout. The species' own data is SPECIES_PAGE (bird-<name>-page.js).
      // -----------------------------------------------------------------------
      var wear = looksFor(WARDROBE);
      var KIND_NAMES = SPECIES.kinds.map(function (k) { return k.name; });
      var FACE = { size: 100, headSize: 100, chub: 100, cheeks: 50, fluff: 70, tailSize: 100, kind: 0, crest: 0, crestSize: 100, eyes: 0, eyeSize: 100, eyeGap: 100, beak: 0, beakSize: 100, blush: 0, bib: 1, wingSize: 100, footSize: 100, waist: 1, gap: 0.4 };
      PAINTS.forEach(function (k) { FACE[k] = -1; });
      Object.assign(FACE, SPECIES.kinds[0].set || {}); // the first kind's own start values, such as a comb
      function kindValues(i) { return Object.assign({}, FACE, wear({}), { kind: i }, SPECIES.kinds[i].set || {}); }
      var PRESETS = SPECIES.kinds.map(function (k, i) { return { label: k.name, values: kindValues(i) }; });
      var LOOKS = SPECIES_PAGE.looks.map(function (l) { return { label: l.label, values: wear(l.values) }; });
      PRESETS = PRESETS.concat(LOOKS);
      (SPECIES_PAGE.presets || []).forEach(function (q) { PRESETS.push({ label: q.label, values: Object.assign(kindValues(q.kind || 0), wear(q.wear || {}), q.values) }); });

      function slotOf(name) { return /^hat/.test(name) ? 'hat' : /^glasses/.test(name) ? 'eyewear' : /^neck/.test(name) ? 'neck' : /^(top|middle|bottoms)/.test(name) ? 'outfit' : /^hold/.test(name) ? 'hold' : /^shoes/.test(name) ? 'shoes' : null; }
      var REACT = {
        headSize: 'nod', cheeks: 'nod', chub: 'fluffUp', fluff: 'fluffUp', size: 'hop', kind: 'shake', crest: 'shake', crestSize: 'nod', eyes: 'tilt', eyeSize: 'tilt', eyeGap: 'tilt', beak: 'nod', beakSize: 'nod', blush: 'tilt',
        bib: 'shimmy', wingSize: 'flap', tailSize: 'shimmy', footSize: 'tap', waist: 'shimmy', gap: 'shimmy', hatSize: 'nod', hatTilt: 'tilt', holdSize: 'wave'
      };
      PAINTS.forEach(function (k) { REACT[k] = k === 'feetColor' ? 'tap' : k === 'beakColor' ? 'nod' : k === 'wing' ? 'flap' : 'fluffUp'; });
      var WEAR = {
        hat: ['drop', 'nod', ['star', 'spark'], 'head'], eyewear: ['slide', 'shake', ['spark', 'star'], 'head'], neck: ['pop', 'shimmy', ['heart'], 'chest'],
        outfit: ['pop', 'twirl', ['spark', 'heart', 'star'], 'chest'], hold: ['pop', 'wave', ['heart', 'star'], 'wingR'], shoes: ['drop', 'hop', ['star'], 'footR']
      };
      function skeleton(L, piv, p) {
        var waist = p.waist >= 1, neck = piv(L.jNeck), mid = piv(L.pins[0]), tail = piv(L.pins[1]), look = kindOf(p).look || SPECIES_PAGE.look;
        var hips = [-1, 1].map(function (s) { return piv({ c: [s * L.x0, L.hip, 0] }); }), wings = [-1, 1].map(function (s) { return piv({ c: [s * L.wing.x, L.wing.y, L.wing.z] }); });
        return {
          stand: piv({ c: [0, 0, -3] })[2], turn: look[0],
          pose: function (o, root, about) {
            var B = { chest: root }, bend = clamp(o.waist, -0.12, 0.12);
            B.tummy = waist ? about(root.clone(), mid, 0, bend, 0) : root;
            B.tail = waist ? about(B.tummy.clone(), tail, 0, bend * 1.2, 0) : root;
            B.head = about(root.clone(), neck, clamp(o.nod * 0.5, -0.1, 0.1), look[1] + clamp(o.yawHead, -0.9, 0.9), clamp(o.head * 0.4, -0.1, 0.1));
            B.wingL = about(root.clone(), wings[0], 0, 0, -Math.max(o.wing + o.wingL, 0));
            B.wingR = about(root.clone(), wings[1], 0, 0, Math.max(o.wing * (p.hold ? 0.4 : 1) + o.wingR, 0));
            B.footL = about(root.clone(), hips[0], clamp(-o.footL * 0.6, -0.2, 0.2), 0, 0);
            B.footR = about(root.clone(), hips[1], clamp(-o.footR * 0.6, -0.2, 0.2), 0, 0);
            return B;
          }
        };
      }
      var NATURAL = function () { return -2; }; // no colour dot lit: the bird is in its natural colours
      var page = petPage({
        pet: SPECIES_PAGE.pet, wardrobe: WARDROBE, wearLook: wear, looks: LOOKS, face: FACE, paints: PAINTS, chest: 'chest', build: buildBird, slotOf: slotOf, inPlace: /./, skeleton: skeleton, react: REACT, wear: WEAR,
        extras: [{ id: 'feathers', label: 'Feathers', colors: [['Body', 'fur', NATURAL], ['Wings', 'wing', NATURAL], ['Chest patch', 'belly', NATURAL], ['Markings', 'accent', NATURAL], ['Feather tips', 'tip', NATURAL], ['Beak', 'beakColor', NATURAL], ['Feet', 'feetColor', NATURAL], ['Comb, wattle, cere', 'comb', NATURAL], ['Eye ring', 'eyeRing', NATURAL], ['Tail', 'tail', NATURAL]] }],
        shot: function (s) { return { looks: [0, 46, 112], hat: [0, 86, 50], eyewear: [0, 76, 40], neck: [0, 49, 46], outfit: [0, 38, 58], hold: [24, 48, 78], shoes: [0, 9, 40] }[s]; },
        surprise: function () { var v = { kind: Math.floor(Math.random() * SPECIES.kinds.length) }; if (Math.random() < 0.4 && SPECIES.crests.length > 1) v.crest = 1 + Math.floor(Math.random() * (SPECIES.crests.length - 1)); if (Math.random() < 0.3) { v.fur = Math.floor(Math.random() * COLORS.length); v.wing = pick([-1, v.fur]); } return v; },
        often: { hat: 0.95, eyewear: 0.4, neck: 0.75, outfit: 0.7, hold: 0.6, shoes: 0.6 },
        boop: function (bone) { return { head: 'tilt', chest: 'shimmy', tummy: 'hop', tail: 'shimmy', wingL: 'flap', wingR: 'wave', footL: 'tap', footR: 'tap' }[bone] || 'nod'; }
      });
      var paintHidden = PAINTS.map(function (k) { return { group: 'Wardrobe', tab: 'dress', key: k, label: k, unit: '', min: -1, max: COLORS.length - 1, step: 1, value: -1, showIf: never }; });
      var NAMES = {
        head: 'Head', chest: 'Chest', tummy: 'Middle', tail: 'Rump', fan: 'Tail feathers', comb: 'Comb', beakTip: 'Beak tip', bristles: 'Beak bristles', throat: 'Throat', disc: 'Face', mantle: 'Mantle', tummyMantle: 'Mantle, middle', tailMantle: 'Mantle, rump', footLThigh: 'Left thigh', footRThigh: 'Right thigh', wingL: 'Left wing', wingR: 'Right wing', footL: 'Left foot', footR: 'Right foot', eyes: 'Eyes', eyering: 'Eye rings', shine: 'Eye sparkle', beak: 'Beak', mouth: 'Mouth', blush: 'Blush', belly: 'Chest patch',
        cere: 'Cere', wattle: 'Wattle', cap: 'Cap', hood: 'Hood', mask: 'Face mask', cheeks: 'Cheek patches', brow: 'Brows', collar: 'Neck ring', bib: 'Throat patch', breast: 'Breast', band: 'Breast band', tailTip: 'Tail tips',
        wingLTip: 'Left wing tip', wingRTip: 'Right wing tip', wingLBars: 'Left wing bars', wingRBars: 'Right wing bars', wingLEdge: 'Left wing edge', wingREdge: 'Right wing edge', wingLMore: 'Left feather edges', wingRMore: 'Right feather edges',
        hat: 'Hat', hatTrim: 'Hat trim', glasses: 'Glasses', glassesLens: 'Lenses', neck: 'Neckwear', neckTrim: 'Neckwear trim', top: 'Top', topTrim: 'Top trim', middle: 'Outfit middle', middleTrim: 'Outfit middle trim', bottoms: 'Outfit back', bottomsTrim: 'Outfit back trim',
        hold: 'Held item', holdTrim: 'Held item trim', holdStick: 'Stick', shoesL: 'Left shoe', shoesLTrim: 'Left shoe trim', shoesR: 'Right shoe', shoesRTrim: 'Right shoe trim'
      };
      var P = SPECIES_PAGE;
      window.MM_GENERATOR = {
        code: P.code,
        category: 'ARTICULATED // DRESS UP',
        title: P.title,
        fileName: P.fileName,
        customStage: true, viewPosed: true, viewDelay: 900,
        minFrame: 172,
        coloredTabs: ['dress'],
        defaultColor: P.defaultColor,
        palette: COLORS.map(function (c) { return { name: c[0], color: c[1] }; }),
        partNames: NAMES,
        parameters: [
          dial(FACE, 'Body', 'size', 'Size', 80, 180), dial(FACE, 'Body', 'headSize', 'Head size', 80, 125), dial(FACE, 'Body', 'chub', 'Chubbiness', 85, 112), dial(FACE, 'Body', 'cheeks', 'Cheeks', 0, 100), dial(FACE, 'Body', 'fluff', 'Feather layers', 0, 100),
          select(FACE, 'Body', 'bib', 'Chest patch', ['Off', 'On'], { showIf: function (p) { return !!kindOf(p).belly; } }),
          select(FACE, 'Style', 'kind', P.styleLabel || 'Style', KIND_NAMES),
          select(FACE, 'Style', 'crest', P.crestLabel || 'Crest', SPECIES.crests, { showIf: function () { return SPECIES.crests.length > 1; } }),
          dial(FACE, 'Style', 'crestSize', 'Crest size', 70, 140, { showIf: function (p) { return p.crest > 0; } }),
          select(FACE, 'Face', 'eyes', 'Eyes', EYES), dial(FACE, 'Face', 'eyeSize', 'Eye size', 70, 135), dial(FACE, 'Face', 'eyeGap', 'Eye spacing', 80, 125), select(FACE, 'Face', 'beak', 'Beak', ['Closed', 'Open']), dial(FACE, 'Face', 'beakSize', 'Beak size', 70, 140), select(FACE, 'Face', 'blush', 'Blush', ['Off', 'On']),
          dial(FACE, 'Wings, tail and feet', 'wingSize', 'Wing size', 80, 130), dial(FACE, 'Wings, tail and feet', 'tailSize', 'Tail length', 70, 135), dial(FACE, 'Wings, tail and feet', 'footSize', 'Foot size', 80, 125, { showIf: function (p) { return !p.shoes; } }),
          select(FACE, 'Joints', 'waist', 'Wiggly body', ['Off', 'On']), { group: 'Joints', key: 'gap', label: 'Joint clearance', unit: ' mm', min: 0.4, max: 0.6, step: 0.05, value: 0.4 }
        ].concat(page.fit, page.hidden.filter(function (h) { return PAINTS.indexOf(h.key) < 0; }), paintHidden),
        presets: PRESETS,
        tabs: [page.tab],
        build: page.build,
        buildLater: page.buildLater,
        easyDraw: true,
        supportAdvice: 'The bird prints standing up as shown, in one piece. It needs small supports under the belly, the wing tips and the bill: use tree supports set to "on build plate only", so that none end up inside the joints. Red dots in the Print tab show where.',
        printMeshes: function (p, api, built) { return plateUp(page.meshes() || built, function () { return 'bird'; }, never); }, // as shown, with every joint straight
        onStage: Pet.start,
        onFrame: Pet.frame,
        onPaint: page.onPaint,
        onPick: page.onPick
      };
