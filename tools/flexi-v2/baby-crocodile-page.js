      // -----------------------------------------------------------------------
      // The page: sliders, looks, reactions and the display / print poses
      // -----------------------------------------------------------------------
      var wear = looksFor(WARDROBE);
      var LOOKS = [
        { label: 'Swamp explorer', values: wear({ hat: 7, neck: 3, saddle: 3, paws: 2, pawsColor: 14, pawsTrim: 15 }) },
        { label: 'Birthday', values: wear({ hat: 1, neck: 2, neckColor: 5, saddle: 4, tailwear: 1, hold: 3, hatTilt: -8 }) },
        { label: 'Snow day', values: wear({ hat: 2, hatColor: 5, neck: 1, saddle: 6, paws: 1, pawsColor: 5, tailwear: 3, tailwearColor: 5 }) },
        { label: 'Santa croc', values: wear({ hat: 3, neck: 5, saddle: 2, saddleColor: 5, paws: 2, pawsColor: 17, pawsTrim: 2, tailwear: 4 }) },
        { label: 'Garden party', values: wear({ hat: 9, neck: 6, saddle: 5, tailwear: 1, tailwearColor: 6, hold: 1 }) },
        { label: 'Little wizard', values: wear({ hat: 12, eyewear: 1, eyewearColor: 15, neck: 1, neckColor: 9, neckTrim: 15, tailwear: 2, hold: 4 }) },
        { label: 'Butterfly', values: wear({ hat: 9, hatColor: 8, saddle: 7, neck: 4, paws: 3, tailwear: 2 }) },
        { label: 'Royal croc', values: wear({ hat: 5, neck: 4, neckColor: 15, neckTrim: 5, saddle: 2, saddleColor: 9, saddleTrim: 15, paws: 3, tailwear: 2 }) },
        { label: 'Pony ride', values: wear({ hat: 7, hatColor: 5, neck: 3, neckColor: 11, saddle: 1, tailwear: 1 }) },
        { label: 'Pool party', values: wear({ eyewear: 4, neck: 6, neckColor: 4, hold: 5, tailwear: 2 }) },
        { label: 'Baker', values: wear({ hat: 6, neck: 3, neckColor: 5, hold: 2, paws: 1, pawsColor: 2, pawsTrim: 5 }) },
        { label: 'Movie star', values: wear({ hat: 4, eyewear: 3, neck: 2, neckColor: 5, paws: 3, tailwear: 2 }) }
      ];
      var FACE = {
        size: 100, headSize: 100, chub: 100, bands: 3, snout: 0, cheeks: 50, mouth: 0, eyes: 0, eyeSize: 100, eyeGap: 100, blush: 0, spikes: 1, rows: 0, spikeSize: 100, side: 1, cheekGems: 1, scales: 1,
        links: 9, tailSize: 100, tailTip: 0, curl: 100, pawSize: 100, claws: 0, gap: 0.4,
        skin: hue('Leaf'), tummy: hue('Gold'), spike: hue('Carrot'), gemA: hue('Sky'), gemB: hue('Lime'), scale: hue('Leaf'), claw: hue('Cream')
      };
      function dye(skin, tummy, spike, a, b, claw) { return { skin: hue(skin), tummy: hue(tummy), spike: hue(spike), gemA: hue(a), gemB: hue(b), scale: hue(skin), claw: hue(claw || 'Cream') }; }
      var DYES = [
        dye('Leaf', 'Gold', 'Carrot', 'Sky', 'Lime'), dye('Teal', 'Butter', 'Coral', 'Chick Yellow', 'Mint'), dye('Blueberry', 'Sky', 'Chick Yellow', 'Mint', 'Bubblegum'),
        dye('Bubblegum', 'Cream', 'Violet', 'Sky', 'Butter'), dye('Lilac', 'Blush', 'Orchid', 'Mint', 'Butter'), dye('Lime', 'Butter', 'Grape', 'Orchid', 'Sky'), dye('Silver', 'Cream', 'Licorice', 'Cherry', 'Gold'), dye('Cocoa', 'Peach', 'Leaf', 'Gold', 'Tangerine')
      ];
      function croc(label, dyes, values) { return { label: label, values: Object.assign({}, FACE, DYES[dyes], values) }; }
      var PRESETS = [
        { label: 'Default croc', values: Object.assign({}, FACE, wear({})) },
        croc('Lagoon', 1, { spikes: 3, side: 3, cheekGems: 0, tailTip: 1 }),
        croc('Night swim', 2, { spikes: 2, rows: 1, side: 2, mouth: 1 }),
        croc('Bubblegum gator', 3, { snout: 1, spikes: 4, blush: 1, mouth: 2, tailTip: 2 }),
        croc('Flower crocodile', 4, { spikes: 5, blush: 1, mouth: 3, tailTip: 3 }),
        croc('Lime zinger', 5, { rows: 2, side: 1, claws: 1 }),
        croc('Stubby', 0, { snout: 2, bands: 2, links: 6, headSize: 114, tailSize: 110, chub: 108, mouth: 1 }),
        croc('Long river croc', 7, { bands: 5, links: 12, side: 2, spikeSize: 85, claws: 1 })
      ].concat(LOOKS);

      function slotOf(name) { return /^hat/.test(name) ? 'hat' : /^glasses/.test(name) ? 'eyewear' : /^neck/.test(name) ? 'neck' : /^saddle/.test(name) ? 'saddle' : /^paw/.test(name) ? 'paws' : /^tailwear/.test(name) ? 'tailwear' : /^hold/.test(name) ? 'hold' : null; }

      // What to do for each edited setting.
      var REACT = {
        size: 'hop', headSize: 'nod', chub: 'shimmy', bands: 'shimmy', snout: 'nod', cheeks: 'nod', mouth: 'nod', eyes: 'tilt', eyeSize: 'tilt', eyeGap: 'tilt', blush: 'tilt', spikes: 'shimmy', rows: 'shimmy', spikeSize: 'shimmy', side: 'shake', cheekGems: 'shake', scales: 'shimmy',
        links: 'shimmy', tailSize: 'shimmy', tailTip: 'shimmy', curl: 'shimmy', pawSize: 'tap', claws: 'tap', gap: 'shimmy', hatSize: 'nod', hatTilt: 'tilt', holdSize: 'shimmy',
        skin: 'fluffUp', tummy: 'hop', spike: 'shimmy', gemA: 'shake', gemB: 'shake', scale: 'shimmy', claw: 'tap'
      };
      var WEAR = { // slot: [how it arrives, move, sprites, where]
        hat: ['drop', 'nod', ['star', 'spark'], 'head'], eyewear: ['slide', 'shake', ['spark', 'star'], 'head'], neck: ['pop', 'shimmy', ['heart'], 'link0'], saddle: ['drop', 'hop', ['spark', 'star'], 'link3'],
        paws: ['pop', 'wave', ['star'], 'legFR'], tailwear: ['slide', 'shimmy', ['heart', 'spark'], 'link8'], hold: ['pop', 'shimmy', ['heart', 'star'], 'link10']
      };
      // The joints for the stage: the body hangs together from the chest, head and tail swing from it.
      function skeleton(L, piv, p) {
        var J = chainJoints(piv, L.chain, L.links), n = J.length, legs = {}, k = p.size / 100;
        [['legFL', -1, L.chest], ['legFR', 1, L.chest], ['legHL', -1, L.hip], ['legHR', 1, L.hip]].forEach(function (q) { legs[q[0]] = piv({ c: [q[1] * L.side[q[2]], AXLE, L.chain[q[2]].z - L.legAt[q[2]]] }); });
        function rest(i) { return i === 0 ? 0.14 : i < L.body ? -0.05 : -0.38 * p.curl / 100 * Math.min(0.5 + (i - L.body) * 0.25, 1); }
        var span = chainSpan(J, L.chest, rest, 42 * L.hk * k, -0.59, 20 * k);
        return {
          chain: true, off: [span.x, 0, 0], stand: span.z, turn: span.turn, podium: Math.max((span.reach + 14 * k) / 62, 0.9),
          pose: function (o, root, about, t) {
            var live = Pet.dancing() ? 1 : 0, sway = clamp(o.waist + o.yawHead * 0.3, -0.5, 0.5), wag = Math.max(0, o.wing), B = {};
            var M = poseChain(J, L.chest, root, about, function (i) {
              if (i === 0) return rest(0) - o.yawHead * 0.55 - o.head * 0.3;
              if (i < L.body) return rest(i) + sway * 0.12;
              return rest(i) + sway * 0.14 + live * 0.05 * Math.sin(t * 1.6 - i * 0.7) + wag * 0.08 * Math.sin(t * 8 - i * 0.6);
            }, function (i) { return i === 0 ? clamp(0.13 - o.nod * 0.6, 0, 0.22) : 0; });
            B.head = M[-1];
            for (var i = 0; i < n; i++) B['link' + i] = M[i];
            var C = M[L.chest], H = M[L.hip];
            B.legFL = about(C.clone(), legs.legFL, -Math.max(o.footL, 0) * 0.8, 0, 0);
            B.legFR = about(C.clone(), legs.legFR, -Math.max(o.footR, o.wingR * 1.4, 0) * 0.8, 0, 0);
            B.legHL = about(H.clone(), legs.legHL, -Math.max(o.footR, 0) * 0.6, 0, 0);
            B.legHR = about(H.clone(), legs.legHR, -Math.max(o.footL, 0) * 0.6, 0, 0);
            return B;
          }
        };
      }
      var page = petPage({
        pet: 'croc', wardrobe: WARDROBE, wearLook: wear, looks: LOOKS, face: FACE, paints: ['skin', 'tummy', 'spike', 'gemA', 'gemB', 'scale', 'claw'], chest: 'link1', build: buildCrocodile, slotOf: slotOf, inPlace: /./, skeleton: skeleton, react: REACT, wear: WEAR,
        extras: [{ id: 'colors', label: 'Colors', colors: [['Skin', 'skin'], ['Jaw and belly', 'tummy'], ['Spikes', 'spike'], ['Spots, upper', 'gemA'], ['Spots, lower', 'gemB'], ['Scales', 'scale'], ['Claws', 'claw']] }],
        shot: function (s) { return { looks: [6, 10, 118, -38, [190, 110, 170]], hat: [0, 22, 62], eyewear: [0, 17, 52], neck: [0, 12, 54, -10, [190, 110, 150]], saddle: [0, 14, 74, -46, [180, 130, 150]], paws: [22, 8, 60, -26, [180, 110, 170]], tailwear: [22, 8, 88, -122, [120, 140, 190]], hold: [34, 18, 96, -128, [120, 110, 200]] }[s]; }, // centre x, y and height
        surprise: function () {
          return Object.assign({}, pick([DYES[0]].concat(DYES)), { snout: pick([0, 0, 1, 2]), spikes: pick([1, 1, 2, 3, 4, 5]), rows: pick([0, 0, 1, 2]), side: pick([0, 1, 1, 2, 3]), tailTip: pick([0, 1, 2, 3]), mouth: pick([0, 0, 1, 2, 3]), blush: pick([0, 0, 1]), claws: pick([0, 0, 1]) });
        },
        often: { hat: 0.85, eyewear: 0.35, neck: 0.7, saddle: 0.6, paws: 0.5, tailwear: 0.5, hold: 0.35 },
        boop: function (bone) { return { head: 'tilt', link1: 'hop', legFR: 'wave', legFL: 'tap', legHL: 'tap', legHR: 'tap' }[bone] || 'shimmy'; }
      });
      var PARTS = Object.assign({
        head: 'Head', jaw: 'Jaw', teeth: 'Teeth', nostrils: 'Nostrils', cheekA: 'Cheek spots', cheekB: 'Cheek spots, lower', eyes: 'Eyes', shine: 'Eye sparkle', blush: 'Blush'
      }, WORN, legParts({ claws: 'claws', scales: 'leg scales' }), linkParts(18, { belly: 'Belly plate', spike: 'Spikes', ridges: 'Ridges', gemA: 'Upper spots', gemB: 'Lower spots', marks: 'Markings' }));
      window.MM_GENERATOR = {
        code: 'MM-173',
        category: 'ARTICULATED // DRESS UP',
        title: 'Articulated Crocodile',
        fileName: 'flexi-crocodile',
        customStage: true, viewPosed: true, viewDelay: 900,
        minFrame: 170,
        coloredTabs: ['dress'],
        defaultColor: '#4fb86a',
        palette: COLORS.map(function (c) { return { name: c[0], color: c[1] }; }),
        partNames: PARTS,
        parameters: [
          dial(FACE, 'Body', 'size', 'Size', 80, 180), dial(FACE, 'Body', 'headSize', 'Head size', 88, 118), dial(FACE, 'Body', 'chub', 'Chubbiness', 92, 112), { group: 'Body', key: 'bands', label: 'Body bands', unit: '', min: 2, max: 5, step: 1, value: 3 },
          select(FACE, 'Spikes and scales', 'spikes', 'Spikes', SPIKES), select(FACE, 'Spikes and scales', 'rows', 'Spike rows', ROWS, { showIf: function (p) { return p.spikes > 0; } }), dial(FACE, 'Spikes and scales', 'spikeSize', 'Spike size', 75, 125, { showIf: function (p) { return p.spikes > 0; } }), select(FACE, 'Spikes and scales', 'side', 'Side markings', SIDES), select(FACE, 'Spikes and scales', 'cheekGems', 'Cheek spots', ['Off', 'On']), select(FACE, 'Spikes and scales', 'scales', 'Scales and ridges', ['Off', 'On']),
          select(FACE, 'Face', 'snout', 'Snout', SNOUTS), dial(FACE, 'Face', 'cheeks', 'Cheeks', 0, 100), select(FACE, 'Face', 'mouth', 'Teeth', MOUTHS), select(FACE, 'Face', 'eyes', 'Eyes', EYES), dial(FACE, 'Face', 'eyeSize', 'Eye size', 75, 115), dial(FACE, 'Face', 'eyeGap', 'Eye spacing', 90, 110), select(FACE, 'Face', 'blush', 'Blush', ['Off', 'On']),
          { group: 'Tail', key: 'links', label: 'Tail links', unit: '', min: 5, max: 12, step: 1, value: 9 }, dial(FACE, 'Tail', 'tailSize', 'Tail thickness', 90, 112), dial(FACE, 'Tail', 'curl', 'Tail curl', 0, 100), select(FACE, 'Tail', 'tailTip', 'Tail tip', TAILS),
          dial(FACE, 'Feet', 'pawSize', 'Foot size', 85, 115), select(FACE, 'Feet', 'claws', 'Colored claws', ['Off', 'On']),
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
