      // -----------------------------------------------------------------------
      // The page: sliders, looks, reactions and the display / print poses
      // -----------------------------------------------------------------------
      var wear = looksFor(WARDROBE);
      var LOOKS = [
        { label: 'Royal ride', values: wear({ hat: 5, saddle: 1, paws: 3, tailwear: 2 }) },
        { label: 'Birthday', values: wear({ hat: 1, neck: 2, neckColor: 8, saddle: 4, tailwear: 1, hold: 3, hatTilt: -8 }) },
        { label: 'Santa dragon', values: wear({ hat: 3, neck: 5, paws: 1, pawsColor: 5, tailwear: 4 }) },
        { label: 'Rainy day', values: wear({ hat: 7, hatColor: 1, hatTrim: 11, paws: 2 }) },
        { label: 'School run', values: wear({ hat: 8, eyewear: 1, saddle: 3, paws: 1 }) },
        { label: 'Little wizard', values: wear({ hat: 12, eyewear: 1, eyewearColor: 15, neck: 1, neckColor: 9, neckTrim: 15, hold: 4, tailwear: 2 }) },
        { label: 'Garden party', values: wear({ hat: 9, neck: 6, saddle: 5, hold: 1 }) },
        { label: 'Snow day', values: wear({ hat: 2, neck: 1, saddle: 2, paws: 1, tailwear: 3 }) },
        { label: 'Ballerina', values: wear({ hat: 10, neck: 4, saddle: 4, paws: 3, tailwear: 1, tailwearColor: 6 }) },
        { label: 'Little chef', values: wear({ hat: 6, neck: 3, hold: 5 }) },
        { label: 'Black tie', values: wear({ hat: 4, neck: 2, neckColor: 5, paws: 1, pawsColor: 13 }) },
        { label: 'Movie star', values: wear({ eyewear: 4, neck: 4, neckColor: 15, tailwear: 2, saddle: 2, saddleColor: 5, saddleTrim: 15 }) }
      ];
      var FACE = {
        size: 100, headSize: 100, chub: 100, horns: 1, hornSize: 100, ears: 1, earSize: 100, crest: 1, cheekSpikes: 1, snout: 0, mouth: 1, eyes: 0, eyeSize: 100, eyeGap: 100, cheeks: 50, blush: 0,
        wings: 1, wingSize: 100, spikes: 1, spikeSize: 100, links: 8, tailSize: 100, tailTip: 0, curl: 100, belly: 1, pattern: 0, scales: 1, claws: 1, pawSize: 100, gap: 0.4,
        skin: hue('Chick Yellow'), tummy: hue('Tangerine'), horn: hue('Tangerine'), wing: hue('Tangerine'), scale: hue('Chick Yellow'), gem: hue('Teal'), iris: hue('Cream')
      };
      function dye(skin, tummy, horn, wing, scale, gem) { return { skin: hue(skin), tummy: hue(tummy), horn: hue(horn), wing: hue(wing), scale: hue(scale), gem: hue(gem), iris: hue('Cream') }; }
      var DYES = [
        dye('Chick Yellow', 'Tangerine', 'Tangerine', 'Tangerine', 'Chick Yellow', 'Teal'), dye('Cherry', 'Butter', 'Licorice', 'Tangerine', 'Coral', 'Gold'), dye('Sky', 'Cream', 'Cream', 'Blueberry', 'Blueberry', 'Silver'),
        dye('Mint', 'Butter', 'Cocoa', 'Teal', 'Teal', 'Gold'), dye('Violet', 'Lilac', 'Gold', 'Orchid', 'Orchid', 'Mint'), dye('Bubblegum', 'Cream', 'Cream', 'Lilac', 'Blush', 'Sky'), dye('Licorice', 'Silver', 'Silver', 'Violet', 'Violet', 'Cherry')
      ];
      function dragon(label, dyes, values) { return { label: label, values: Object.assign({}, FACE, DYES[dyes], values) }; }
      var PRESETS = [
        { label: 'Default dragon', values: Object.assign({}, FACE, wear({})) },
        dragon('Ember', 1, { horns: 2, ears: 2, mouth: 2, spikes: 2, tailTip: 4, pattern: 1 }),
        dragon('Frostbite', 2, { horns: 7, ears: 5, crest: 3, wings: 3, spikes: 5, tailTip: 3, belly: 2, snout: 1 }),
        dragon('Forest', 3, { horns: 6, ears: 4, crest: 0, spikes: 3, wings: 1, tailTip: 1, pattern: 2 }),
        dragon('Galaxy', 4, { horns: 3, ears: 2, crest: 2, wings: 2, tailTip: 3, belly: 3, spikes: 5 }),
        dragon('Candy', 5, { horns: 5, ears: 3, crest: 4, cheekSpikes: 0, wings: 2, spikes: 4, tailTip: 2, belly: 2, blush: 1, mouth: 3, snout: 2 }),
        dragon('Midnight', 6, { horns: 2, ears: 1, crest: 2, spikes: 2, tailTip: 1, mouth: 2, pattern: 1, snout: 1 }),
        dragon('Hatchling', 0, { headSize: 116, chub: 110, horns: 4, crest: 0, cheekSpikes: 0, wings: 4, spikes: 3, links: 5, blush: 1, mouth: 4, snout: 2, cheeks: 100, tummy: hue('Cream') })
      ].concat(LOOKS);

      function slotOf(name) { return /^hat/.test(name) ? 'hat' : /^glasses/.test(name) ? 'eyewear' : /^neck/.test(name) ? 'neck' : /^saddle/.test(name) ? 'saddle' : /^paw/.test(name) ? 'paws' : /^tailwear/.test(name) ? 'tailwear' : /^hold/.test(name) ? 'hold' : null; }

      // What to do for each edited setting.
      var REACT = {
        size: 'hop', headSize: 'nod', chub: 'shimmy', horns: 'shake', hornSize: 'shake', ears: 'shake', earSize: 'shake', crest: 'nod', cheekSpikes: 'tilt', snout: 'nod', mouth: 'tilt', eyes: 'tilt', eyeSize: 'tilt', eyeGap: 'tilt', cheeks: 'nod', blush: 'tilt',
        wings: 'flap', wingSize: 'flap', spikes: 'shimmy', spikeSize: 'shimmy', links: 'shimmy', tailSize: 'shimmy', tailTip: 'shimmy', curl: 'shimmy', belly: 'hop', pattern: 'twirl', scales: 'shimmy', claws: 'wave', pawSize: 'tap', gap: 'shimmy',
        hatSize: 'nod', hatTilt: 'tilt', holdSize: 'shimmy', skin: 'fluffUp', tummy: 'hop', horn: 'shake', wing: 'flap', scale: 'shimmy', gem: 'flap', iris: 'tilt'
      };
      var WEAR = { // slot: [how it arrives, move, sprites, where]
        hat: ['drop', 'nod', ['star', 'spark'], 'head'], eyewear: ['slide', 'shake', ['spark', 'star'], 'head'], neck: ['pop', 'shimmy', ['heart'], 'chest'], saddle: ['drop', 'hop', ['spark', 'star'], 'rump'],
        paws: ['pop', 'wave', ['star'], 'legFR'], tailwear: ['slide', 'shimmy', ['heart', 'spark'], 'link2'], hold: ['pop', 'shimmy', ['heart', 'star'], 'link3']
      };
      // The joints for the stage. The tail prints nearly straight and curls round to the front here.
      function skeleton(L, piv, p) {
        var neck = piv(L.jNeck), waist = piv(L.jWaist), n = L.chain.length, tail = L.chain.map(function (c, i) { var a = piv({ c: [c.x, L.links[i].r * 0.7, c.z] }); a.turn = i ? c.turn - L.chain[i - 1].turn : 0; return a; }); // turn: how far this joint is already bent as printed
        var arms = L.wingFrames.map(function (w) { return piv(w); }), k = p.wingSize / 100 * 1.22, wrists = L.wingFrames.map(function (w) { return piv({ c: [0, 1, 2].map(function (c) { return w.c[c] + 15.5 * k * w.U[c] + 16.5 * k * w.V[c]; }) }); });
        function hip(s, hind) { return piv({ c: [s * L.side[hind], hind ? HIP[0] : SHOULDER[0], hind ? HIP[1] : SHOULDER[1]] }); }
        var legs = { legFL: hip(-1, 0), legFR: hip(1, 0), legHL: hip(-1, 1), legHR: hip(1, 1) };
        return {
          stand: piv({ c: [0, 0, -12] })[2], turn: 0.42,
          pose: function (o, root, about) {
            var B = { chest: root }, bend = clamp(o.waist, -0.2, 0.2), sway = clamp(o.waist + o.yawHead * 0.4, -0.5, 0.5), flap = o.wing;
            B.head = about(root.clone(), neck, o.nod * 0.7, o.yawHead, o.head * 0.7 + 0.04);
            B.rump = about(root.clone(), waist, 0, bend * 0.5, 0);
            var m = B.rump;
            tail.forEach(function (c, i) { m = about(m.clone(), c, 0, (i ? 0.32 * p.curl / 100 - c.turn : 0.06) + sway * 0.1, 0); B['link' + i] = m; });
            arms.forEach(function (a, i) {
              var s = i ? 1 : -1, id = i ? 'R' : 'L', f = flap + (i ? o.wingR : o.wingL);
              B['wing' + id] = about(root.clone(), a, 0, s * f * 0.35, s * f * 0.32);
              B['fan' + id] = about(B['wing' + id].clone(), wrists[i], 0, 0, s * (0.26 + f * 0.1));
            });
            B.legFL = about(root.clone(), legs.legFL, -Math.max(o.footL, 0) * 0.8, 0, 0);
            B.legFR = about(root.clone(), legs.legFR, -Math.max(o.footR, o.wingR * 0.8, 0) * 0.8, 0, 0);
            B.legHL = about(B.rump.clone(), legs.legHL, -Math.max(o.footR, 0) * 0.35, 0, 0);
            B.legHR = about(B.rump.clone(), legs.legHR, -Math.max(o.footL, 0) * 0.35, 0, 0);
            return B;
          }
        };
      }
      var page = petPage({
        pet: 'dragon', wardrobe: WARDROBE, wearLook: wear, looks: LOOKS, face: FACE, paints: ['skin', 'tummy', 'horn', 'wing', 'scale', 'gem', 'iris'], chest: 'chest', build: buildDragon, slotOf: slotOf, inPlace: /^(chest|rump|leg|link|fan)/, skeleton: skeleton, react: REACT, wear: WEAR,
        extras: [{ id: 'colors', label: 'Colors', colors: [['Skin', 'skin'], ['Belly', 'tummy'], ['Horns, spikes and claws', 'horn'], ['Wing skin and tail tip', 'wing'], ['Scales and markings', 'scale'], ['Wing gem', 'gem'], ['Eye rims', 'iris']] }],
        shot: function (s) { return { looks: [0, 46, 124], hat: [0, 84, 66], eyewear: [0, 65, 50], neck: [0, 44, 54], saddle: [0, 38, 80], paws: [22, 12, 44], tailwear: [0, 14, 90], hold: [0, 24, 100] }[s]; }, // centre x, y and height
        surprise: function () {
          return Object.assign({}, pick([DYES[0]].concat(DYES)), {
            horns: pick([1, 1, 2, 3, 4, 5, 6, 7]), ears: pick([1, 1, 2, 3, 4, 5]), crest: pick([0, 1, 2, 3, 4]), wings: pick([1, 1, 1, 2, 3, 4]), spikes: pick([1, 1, 2, 3, 4, 5]), tailTip: pick([0, 1, 2, 3, 4, 5]),
            belly: pick([1, 1, 2, 3]), pattern: pick([0, 0, 1, 2]), snout: pick([0, 0, 1, 2]), mouth: pick([1, 1, 2, 3, 4]), cheekSpikes: pick([0, 1, 1])
          });
        },
        often: { hat: 0.85, eyewear: 0.35, neck: 0.65, saddle: 0.55, paws: 0.5, tailwear: 0.55, hold: 0.4 },
        boop: function (bone) { return { head: 'tilt', chest: 'shimmy', rump: 'hop', wingL: 'flap', wingR: 'flap', fanL: 'flap', fanR: 'flap', legFR: 'wave', legFL: 'tap', legHL: 'tap', legHR: 'tap' }[bone] || 'shimmy'; }
      });
      var PARTS = {
        head: 'Head', horns: 'Horns', ears: 'Ears', earLining: 'Ear lining', crest: 'Crest', cheekSpikes: 'Cheek spikes', browScales: 'Brow scales', eyeWhites: 'Eye rims', eyes: 'Eyes', shine: 'Eye sparkle', nostrils: 'Nostrils', mouth: 'Mouth', fangs: 'Fangs', tongue: 'Tongue', blush: 'Blush',
        chest: 'Chest', rump: 'Rump', belly: 'Belly', chestMarks: 'Chest markings', rumpMarks: 'Rump markings', back1: 'Back spike 1', back2: 'Back spike 2', back3: 'Back spike 3', tailTip: 'Tail tip',
        hat: 'Hat', hatTrim: 'Hat trim', glasses: 'Glasses', glassesLens: 'Lenses', neck: 'Neckwear', neckTrim: 'Neckwear trim', saddle: 'Back item', saddleTrim: 'Back item trim', hold: 'Held item', holdTrim: 'Held item trim', holdStick: 'Stick'
      };
      [['L', 'Left'], ['R', 'Right']].forEach(function (s) {
        PARTS['wing' + s[0]] = s[1] + ' wing arm'; PARTS['fan' + s[0]] = s[1] + ' wing'; PARTS['wing' + s[0] + 'Web'] = PARTS['fan' + s[0] + 'Web'] = s[1] + ' wing skin'; PARTS['wingClaw' + s[0]] = s[1] + ' wing claw'; PARTS['rivet' + s[0]] = s[1] + ' wing gem';
        [['F', ' front'], ['H', ' hind']].forEach(function (h) {
          var id = h[0] + s[0], name = s[1] + h[1];
          PARTS['leg' + id] = name + ' leg'; PARTS['leg' + id + 'claws'] = name + ' claws'; PARTS['leg' + id + 'scales'] = name + ' leg scales'; PARTS['paw' + id] = name + ' pawwear'; PARTS['paw' + id + 'Trim'] = name + ' pawwear trim';
        });
      });
      for (var link = 1; link <= 11; link++) {
        PARTS['link' + (link - 1)] = 'Tail link ' + link; PARTS['spike' + link] = 'Tail spike ' + link; PARTS['marks' + link] = 'Tail marking ' + link; PARTS['tailwear' + link] = 'Tailwear ' + link; PARTS['tailwear' + link + 'Trim'] = 'Tailwear trim ' + link;
      }
      function has(key) { return { showIf: function (p) { return p[key] > 0; } }; }
      window.MM_GENERATOR = {
        code: 'MM-169',
        category: 'ARTICULATED // DRESS UP',
        title: 'Articulated Dragon',
        fileName: 'flexi-dragon',
        customStage: true, viewPosed: true, viewDelay: 900,
        minFrame: 178,
        coloredTabs: ['dress'],
        defaultColor: '#ffd21f',
        palette: COLORS.map(function (c) { return { name: c[0], color: c[1] }; }),
        partNames: PARTS,
        parameters: [
          dial(FACE, 'Body', 'size', 'Size', 80, 180), dial(FACE, 'Body', 'headSize', 'Head size', 85, 120), dial(FACE, 'Body', 'chub', 'Chubbiness', 92, 118), select(FACE, 'Body', 'belly', 'Belly', BELLIES), select(FACE, 'Body', 'pattern', 'Markings', PATTERNS), select(FACE, 'Body', 'scales', 'Little scales', ['Off', 'On']),
          select(FACE, 'Horns and ears', 'horns', 'Horns', HORNS), dial(FACE, 'Horns and ears', 'hornSize', 'Horn size', 70, 140, has('horns')), select(FACE, 'Horns and ears', 'ears', 'Ears', EARS), dial(FACE, 'Horns and ears', 'earSize', 'Ear size', 75, 130, has('ears')),
          select(FACE, 'Horns and ears', 'crest', 'Crest', CRESTS), select(FACE, 'Horns and ears', 'cheekSpikes', 'Cheek spikes', ['Off', 'On']),
          select(FACE, 'Face', 'snout', 'Snout', SNOUTS), select(FACE, 'Face', 'mouth', 'Mouth', MOUTHS), select(FACE, 'Face', 'eyes', 'Eyes', EYES), dial(FACE, 'Face', 'eyeSize', 'Eye size', 70, 120), dial(FACE, 'Face', 'eyeGap', 'Eye spacing', 88, 112), dial(FACE, 'Face', 'cheeks', 'Cheeks', 0, 100), select(FACE, 'Face', 'blush', 'Blush', ['Off', 'On']),
          select(FACE, 'Wings', 'wings', 'Wings', WINGS), dial(FACE, 'Wings', 'wingSize', 'Wing size', 80, 130, has('wings')),
          select(FACE, 'Spikes and tail', 'spikes', 'Back spikes', SPIKES), dial(FACE, 'Spikes and tail', 'spikeSize', 'Spike size', 70, 140), { group: 'Spikes and tail', key: 'links', label: 'Tail links', unit: '', min: 4, max: 11, step: 1, value: 8 },
          dial(FACE, 'Spikes and tail', 'tailSize', 'Tail thickness', 85, 115), dial(FACE, 'Spikes and tail', 'curl', 'Tail curl', 0, 100), select(FACE, 'Spikes and tail', 'tailTip', 'Tail tip', TAILS),
          dial(FACE, 'Paws', 'pawSize', 'Paw size', 85, 115), select(FACE, 'Paws', 'claws', 'Claws', ['Off', 'On']),
          { group: 'Joints', key: 'gap', label: 'Joint clearance', unit: ' mm', min: 0.3, max: 0.5, step: 0.05, value: 0.4 }
        ].concat(page.fit, page.hidden),
        presets: PRESETS,
        tabs: [page.tab],
        build: page.build,
        buildLater: page.buildLater,
        easyDraw: true,
        // Printed in four pieces: the body with its legs and tail standing, all joints in place, the head standing, and the two wings
        // lying flat. Head and wings click in afterwards.
        printMeshes: function (p, api, built) {
          var view = page.view(), frames = layout(p).wingFrames;
          return plateUp(page.meshes() || built, function (e) { var b = view.parts[e.name].bone; return b === 'head' ? b : /^(wing|fan)/.test(b) ? 'wing' + b.slice(-1) : 'body'; }, function (n) {
            if (!/^wing/.test(n)) return false;
            var s = n === 'wingL' ? -1 : 1, w = frames[s < 0 ? 0 : 1];
            return function (q) { // back into the frame the wing was built in, flat on the bed
              var d = [0, 1, 2].map(function (c) { return q[c] - w.c[c]; });
              function along(a) { return d[0] * a[0] + d[1] * a[1] + d[2] * a[2]; }
              return [s * along(w.U), along(w.N) + WING_H, -along(w.V)];
            };
          });
        },
        onStage: Pet.start,
        onFrame: Pet.frame,
        onPaint: page.onPaint,
        onPick: page.onPick
      };
