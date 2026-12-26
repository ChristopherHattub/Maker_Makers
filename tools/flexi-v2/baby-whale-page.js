      // -----------------------------------------------------------------------
      // The page: sliders, looks, reactions and the display / print poses
      // -----------------------------------------------------------------------
      var wear = looksFor(WARDROBE);
      var LOOKS = [
        { label: 'Captain', values: wear({ hat: 7, eyewear: 4, neck: 3, saddle: 1, tailwear: 2 }) },
        { label: 'Birthday', values: wear({ hat: 1, neck: 2, neckColor: 5, saddle: 4, tailwear: 1, hold: 3, hatTilt: -8 }) },
        { label: 'Snow day', values: wear({ hat: 2, hatColor: 5, neck: 1, saddle: 6, tailwear: 3, tailwearColor: 5 }) },
        { label: 'Santa whale', values: wear({ hat: 3, neck: 5, saddle: 2, saddleColor: 5, tailwear: 4 }) },
        { label: 'Garden party', values: wear({ hat: 9, neck: 6, saddle: 5, tailwear: 1, tailwearColor: 6, hold: 1 }) },
        { label: 'Little wizard', values: wear({ hat: 12, eyewear: 1, eyewearColor: 15, neck: 1, neckColor: 9, neckTrim: 15, tailwear: 2, hold: 4 }) },
        { label: 'Butterfly', values: wear({ hat: 9, hatColor: 8, saddle: 7, neck: 4, tailwear: 2 }) },
        { label: 'Royal whale', values: wear({ hat: 5, neck: 4, neckColor: 15, neckTrim: 5, saddle: 2, saddleColor: 9, saddleTrim: 15, tailwear: 2 }) },
        { label: 'Pool party', values: wear({ eyewear: 4, neck: 6, neckColor: 4, hold: 5, tailwear: 2 }) },
        { label: 'Baker', values: wear({ hat: 6, neck: 3, neckColor: 5, hold: 2 }) },
        { label: 'Movie star', values: wear({ hat: 4, eyewear: 3, neck: 2, neckColor: 5, tailwear: 2 }) }
      ];
      var FACE = {
        species: 0, size: 100, headSize: 100, chub: 100, bands: 0, cheeks: 50, mouth: 0, eyes: 0, eyeSize: 100, eyeGap: 100, blush: 0, bumps: 1, throat: 1, fin: 0, marks: 0,
        links: 2, tailSize: 100, curl: 60, fluke: 0, flukeSize: 100, flipSize: 100, gap: 0.4,
        skin: hue('Ocean'), tummy: hue('Cream'), patch: hue('Grape'), finPaint: hue('Ocean'), flip: hue('Ocean'), flukePaint: hue('Ocean'), edge: hue('Cream'), flukeEdge: hue('Gold')
      };
      // colours: skin, belly, markings, dorsal fin, flippers, fluke, rim or tips of the flippers, the same for the fluke
      function dye(skin, tummy, patch, fin, flip, fl, edge, rim) { return { skin: hue(skin), tummy: hue(tummy), patch: hue(patch), finPaint: hue(fin || skin), flip: hue(flip || skin), flukePaint: hue(fl || skin), edge: hue(edge || tummy), flukeEdge: hue(rim || edge || tummy) }; }
      var DYES = [
        dye('Ocean', 'Cream', 'Grape', 0, 0, 0, 0, 'Gold'), dye('Licorice', 'Cream', 'Cream', 0, 0, 0, 'Tangerine'), dye('Aqua', 'Cream', 'Teal', 0, 'Cream', 'Cream', 'Aqua'),
        dye('Bubblegum', 'Cream', 'Orchid'), dye('Teal', 'Butter', 'Mint', 0, 'Butter', 'Butter', 'Teal'), dye('Lilac', 'Cream', 'Orchid', 0, 0, 0, 'Blush'), dye('Silver', 'Cream', 'Sky'), dye('Grape', 'Blush', 'Lilac', 0, 0, 0, 'Gold')
      ];
      function whale(label, dyes, values) { return { label: label, values: Object.assign({}, FACE, DYES[dyes], values) }; }
      var PRESETS = [
        { label: 'Humpback', values: Object.assign({}, FACE, DYES[0], wear({})) },
        whale('Orca', 1, { species: 1, bands: 1, bumps: 0, throat: 0 }),
        whale('Beluga', 2, { species: 2, bands: 1, bumps: 0, throat: 0 }),
        whale('Pink humpback', 3, { bumps: 1, throat: 1, blush: 1, fluke: 2 }),
        whale('Baby orca', 1, { species: 1, bumps: 0, throat: 0, headSize: 112, chub: 108, bands: 1, eyeSize: 115, blush: 1, mouth: 0 }),
        whale('Lagoon beluga', 4, { species: 2, bands: 1, bumps: 0, throat: 0, marks: 2, fluke: 1 }),
        whale('Long humpback', 0, { bands: 3, links: 7, flipSize: 110, marks: 3, mouth: 0 }),
        whale('Spotted orca', 7, { species: 1, bands: 1, bumps: 0, throat: 0, marks: 2, fin: 2, fluke: 3, mouth: 2 }),
        whale('Round beluga', 2, { species: 2, bumps: 0, throat: 0, chub: 108, headSize: 108, bands: 1, fluke: 2, blush: 1, mouth: 2 })
      ].concat(LOOKS);

      function slotOf(name) { return /^hat/.test(name) ? 'hat' : /^glasses/.test(name) ? 'eyewear' : /^neck/.test(name) ? 'neck' : /^saddle/.test(name) ? 'saddle' : /^tailwear/.test(name) ? 'tailwear' : /^hold/.test(name) ? 'hold' : null; }

      // What to do for each edited setting.
      var REACT = {
        species: 'hop', size: 'hop', headSize: 'nod', chub: 'shimmy', bands: 'shimmy', cheeks: 'nod', mouth: 'nod', eyes: 'tilt', eyeSize: 'tilt', eyeGap: 'tilt', blush: 'tilt', bumps: 'nod', throat: 'nod', fin: 'shimmy', marks: 'shake',
        links: 'shimmy', tailSize: 'shimmy', curl: 'shimmy', fluke: 'shimmy', flukeSize: 'shimmy', flipSize: 'wave', gap: 'shimmy', hatSize: 'nod', hatTilt: 'tilt', holdSize: 'shimmy',
        skin: 'fluffUp', tummy: 'hop', patch: 'shake', finPaint: 'shimmy', flip: 'wave', flukePaint: 'shimmy', edge: 'wave', flukeEdge: 'shimmy'
      };
      var WEAR = { // slot: [how it arrives, move, sprites, where]
        hat: ['drop', 'nod', ['star', 'spark'], 'head'], eyewear: ['slide', 'shake', ['spark', 'star'], 'head'], neck: ['pop', 'shimmy', ['heart'], 'link0'], saddle: ['drop', 'hop', ['spark', 'star'], 'link2'],
        tailwear: ['slide', 'shimmy', ['heart', 'spark'], 'link5'], hold: ['pop', 'shimmy', ['heart', 'star'], 'link5']
      };
      // The joints for the stage: the body hangs together from the chest, head and tail swing from it.
      function skeleton(L, piv, p) {
        var J = chainJoints(piv, L.chain, L.links), n = J.length, legs = {}, k = p.size / 100;
        [['legFL', -1], ['legFR', 1]].forEach(function (q) { legs[q[0]] = piv({ c: [q[1] * L.flips.side, AXLE, L.flips.z] }); });
        function rest(i) { return i === 0 ? 0.1 : i < L.body ? -0.07 : -0.27 * p.curl / 60 * Math.min(0.5 + (i - L.body) * 0.25, 1); }
        function raise(i) { return i < 1 ? 0 : L.sp.up[1] / (n - 1); } // a humpback holds its fluke up
        var span = chainSpan(J, L.chest, rest, (L.tip + L.r0) * k, -0.98, 20 * k);
        return {
          chain: true, off: [span.x, 0, 0], stand: span.z, turn: span.turn, podium: Math.max((span.reach * 0.7 + 14 * k) / 62, 0.9),
          pose: function (o, root, about, t) {
            var live = Pet.dancing() ? 1 : 0, sway = clamp(o.waist + o.yawHead * 0.3, -0.5, 0.5), wag = Math.max(0, o.wing), B = {};
            var M = poseChain(J, L.chest, root, about, function (i) {
              if (i === 0) return rest(0) - o.yawHead * 0.55 - o.head * 0.3;
              if (i < L.body) return rest(i) + sway * 0.12;
              return rest(i) + sway * 0.14 + live * 0.06 * Math.sin(t * 1.6 - i * 0.7) + wag * 0.08 * Math.sin(t * 8 - i * 0.6);
            }, function (i) { return i === 0 ? clamp(L.sp.up[0] - o.nod * 0.6, 0, 0.22) : raise(i); });
            B.head = M[-1];
            for (var i = 0; i < n; i++) B['link' + i] = M[i];
            var C = L.flips.bone === 'head' ? M[-1] : M[0], fl = live * 0.1 * (1 + Math.sin(t * 2.2)); // the flippers rest low and paddle now and then
            B.legFL = about(C.clone(), legs.legFL, -Math.max(o.footL, 0) * 0.8 - fl, 0, 0);
            B.legFR = about(C.clone(), legs.legFR, -Math.max(o.footR, o.wingR * 1.4, 0) * 0.8 + fl, 0, 0);
            return B;
          }
        };
      }
      var page = petPage({
        pet: 'whale', wardrobe: WARDROBE, wearLook: wear, looks: LOOKS, face: FACE, paints: ['skin', 'tummy', 'patch', 'finPaint', 'flip', 'flukePaint', 'edge', 'flukeEdge'], chest: 'link0', build: buildWhale, slotOf: slotOf, inPlace: /./, skeleton: skeleton, react: REACT, wear: WEAR,
        extras: [{ id: 'colors', label: 'Colors', colors: [['Back', 'skin'], ['Belly and jaw', 'tummy'], ['Markings', 'patch'], ['Dorsal fin', 'finPaint'], ['Flippers', 'flip'], ['Fluke', 'flukePaint'], ['Flipper edges', 'edge'], ['Fluke edges', 'flukeEdge']] }],
        shot: function (s) { return { looks: [0, 10, 156, -42, [150, 130, 170]], hat: [0, 32, 70, -4, [70, 60, 150]], eyewear: [4, 16, 62, 0, [150, 34, 70]], neck: [0, 18, 74, -32, [150, 80, 90]], saddle: [0, 20, 88, -64, [150, 110, 60]], tailwear: [0, 14, 76, -92, [130, 120, -50]], hold: [0, 34, 100, -86, [140, 70, -50]] }[s]; }, // centre x, y and height
        surprise: function () {
          var sp = pick([0, 1, 2]);
          return Object.assign({}, pick(DYES), { species: sp, bands: sp ? 1 : 0, bumps: sp ? 0 : pick([0, 1]), throat: sp ? 0 : pick([0, 1]), marks: pick([0, 0, 1, 2, 3]), fluke: pick([0, 0, 1, 2, 3]), mouth: pick([0, 1, 2]), blush: pick([0, 0, 1]), fin: pick([0, 0, 1, 2, 3]) });
        },
        often: { hat: 0.85, eyewear: 0.35, neck: 0.7, saddle: 0.6, tailwear: 0.5, hold: 0.35 },
        boop: function (bone) { return { head: 'tilt', link0: 'hop', legFR: 'wave', legFL: 'wave' }[bone] || 'shimmy'; }
      });
      var PARTS = Object.assign({
        head: 'Head', jaw: 'Jaw', teeth: 'Teeth', mouth: 'Mouth line', mouth2: 'Mouth', blowhole: 'Blowhole', bumps: 'Head bumps', eyepatch: 'Eye patches', swoosh: 'Head markings', lids: 'Eyelids', eyes: 'Eyes', shine: 'Eye sparkle', blush: 'Blush'
      }, WORN, { legFL: 'Left flipper', legFR: 'Right flipper', legFLTrim: 'Left flipper edge', legFRTrim: 'Right flipper edge', flukeTrim: 'Fluke edge' }, linkParts(15, { belly: 'Belly', fluke: 'Fluke', fin: 'Dorsal fin', finTrim: 'Dorsal fin edge', saddle: 'Saddle patch', marks: 'Markings' }));
      window.MM_GENERATOR = {
        code: 'MM-184',
        category: 'ARTICULATED // DRESS UP',
        title: 'Articulated Whale',
        fileName: 'flexi-whale',
        supportAdvice: 'The whale prints flat as shown, in one piece. Some outfits overhang a little: if you add supports, use tree supports set to "on build plate only", so that none end up inside the joints. Red dots in the Print tab show where.',
        customStage: true, viewPosed: true, viewDelay: 900,
        minFrame: 170,
        coloredTabs: ['dress'],
        defaultColor: '#3f6fe0',
        palette: COLORS.map(function (c) { return { name: c[0], color: c[1] }; }),
        partNames: PARTS,
        parameters: [
          select(FACE, 'Species', 'species', 'Species', KINDS), dial(FACE, 'Body', 'size', 'Size', 80, 180), dial(FACE, 'Body', 'headSize', 'Head size', 88, 118), dial(FACE, 'Body', 'chub', 'Chubbiness', 92, 112), { group: 'Body', key: 'bands', label: 'Body bands', unit: '', min: 0, max: 4, step: 1, value: 0 },
          select(FACE, 'Body', 'fin', 'Dorsal fin', FINS), select(FACE, 'Body', 'marks', 'Markings', MARKS),
          select(FACE, 'Face', 'mouth', 'Mouth', MOUTHS), dial(FACE, 'Face', 'cheeks', 'Cheeks', 0, 100), select(FACE, 'Face', 'eyes', 'Eyes', EYES), dial(FACE, 'Face', 'eyeSize', 'Eye size', 75, 115), dial(FACE, 'Face', 'eyeGap', 'Eye spacing', 90, 110), select(FACE, 'Face', 'blush', 'Blush', ['Off', 'On']),
          select(FACE, 'Face', 'bumps', 'Head bumps (humpback)', ['Off', 'On'], { showIf: function (p) { return p.species === 0; } }), select(FACE, 'Face', 'throat', 'Throat grooves (humpback)', ['Off', 'On'], { showIf: function (p) { return p.species === 0; } }),
          dial(FACE, 'Flippers', 'flipSize', 'Flipper size', 80, 125),
          { group: 'Tail', key: 'links', label: 'Tail links', unit: '', min: 2, max: 9, step: 1, value: 2 }, dial(FACE, 'Tail', 'tailSize', 'Tail thickness', 90, 112), dial(FACE, 'Tail', 'curl', 'Tail curl', 0, 100), select(FACE, 'Tail', 'fluke', 'Fluke shape', FLUKES), dial(FACE, 'Tail', 'flukeSize', 'Fluke size', 80, 120),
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
