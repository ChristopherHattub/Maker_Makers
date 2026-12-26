      // =======================================================================
      // Figure page (source: tools/animals-v2/figure-page.js): turns an animal's description into its whole page.
      // =======================================================================
      // o: { kinds: the setting that picks the species, code, title, fileName, pet, category, build, wardrobe, params: [...], face: default settings, paints: { key: [label, colour name] }, dyes, presets: [[label, values, look?], ...],
      //   cards: true for picture cards instead of menus in the Parametric tab, cardShots: { setting: frame }, cardBase: { setting: values the picture needs },
      //   looks: [[label, wardrobe values], ...], parts: extra part names, shots: { slot: frame }, surprise(), often }
      function figurePage(o) {
        var SCULPT = null; // the Sculpt tab, handed over by the engine
        var W = o.wardrobe, wear = looksFor(W), F = Object.assign({ size: 100, headSize: 100, chub: 100, eyes: 0, eyeSize: 100, eyeGap: 100, brows: 1, mouth: 1, blush: 1 }, o.face), paints = Object.keys(o.paints);
        paints.forEach(function (k) { F[k] = -1; });
        o.params.forEach(function (q) { if (o.paints[q.key] || o.wardrobe.some(function (w) { return w.id === q.key; })) throw new Error('setting and color share the name ' + q.key); if (F[q.key] === undefined) F[q.key] = q.value; else q.value = F[q.key]; });
        (o.without || []).forEach(function (k) { delete F[k]; });
        function tint(v) { var r = {}; Object.keys(v).forEach(function (k) { r[k] = typeof v[k] === 'string' ? hue(v[k]) : v[k]; }); return r; } // colours may be given by name
        var has = {}; W.forEach(function (w) { has[w.id] = w; });
        var LOOKS = (o.looks || (has.saddle === UP_BACK ? LOOK_BOOK_UP : LOOK_BOOK)).map(function (l) { var v = {}; Object.keys(l[1]).forEach(function (k) { if (has[k.replace(/(Color|Trim)$/, '')] || k === 'hatTilt') v[k] = l[1][k]; }); return { label: l[0], values: wear(v) }; });
        var presets = o.presets.map(function (q) { return { label: q[0], values: Object.assign({}, F, wear({}), tint(q[1])) }; });
        var REACT = { size: 'hop', headSize: 'nod', chub: 'shimmy', eyes: 'tilt', eyeSize: 'tilt', eyeGap: 'tilt', brows: 'tilt', mouth: 'nod', blush: 'tilt', hatSize: 'nod', hatTilt: 'tilt', holdSize: 'shimmy', pose: 'twirl', species: 'party', kind: 'party' };
        o.params.forEach(function (q) { if (!REACT[q.key]) REACT[q.key] = { Head: 'nod', Ears: 'shake', Face: 'tilt', Tail: 'shimmy', Wings: 'flap', Legs: 'tap', Shell: 'hop' }[q.group] || 'fluffUp'; });
        paints.forEach(function (k, i) { REACT[k] = i ? 'shimmy' : 'fluffUp'; });
        var WEAR = {
          hat: ['drop', 'nod', ['star', 'spark'], 'head'], eyewear: ['slide', 'shake', ['spark', 'star'], 'head'], neck: ['pop', 'shimmy', ['heart'], 'body'], saddle: ['drop', 'hop', ['spark', 'star'], 'body'],
          paws: ['pop', 'tap', ['star'], 'body'], tailwear: ['slide', 'shimmy', ['heart', 'spark'], 'tail'], hold: ['pop', 'wave', ['heart', 'star'], 'body']
        };
        function slotOf(n) { return /^hat/.test(n) ? 'hat' : /^glasses/.test(n) ? 'eyewear' : /^neck/.test(n) ? 'neck' : /^saddle/.test(n) ? 'saddle' : /^paw/.test(n) ? 'paws' : /^tailwear/.test(n) ? 'tailwear' : /^hold/.test(n) ? 'hold' : null; }
        // The figure is solid; on the stage its pieces lean a little where they meet.
        function skeleton(L, piv) {
          var J = Object.keys(L.turns).map(function (id) { var t = L.turns[id]; return { id: id, p: piv({ c: t.p }), kind: t.kind || id, on: t.on, s: t.s || (/L$/.test(id) ? -1 : 1), k: t.k === undefined ? 1 : t.k, n: t.n || 0 }; });
          return {
            stand: piv({ c: [0, 0, L.mid || 0] })[2], turn: L.turn === undefined ? -0.42 : L.turn, podium: Math.max(0.8, (L.wide || 46) * L.size / 52),
            pose: function (o, root, about, t) {
              var B = { body: root }, live = Pet.dancing() ? 1 : 0;
              if (L.clay) return B; // sculpted: one skin, which moves as a whole
              J.forEach(function (j) {
                var m = (B[j.on] || root).clone(), k = j.k, a = clamp(o.waist, -0.2, 0.2);
                if (j.kind === 'head') about(m, j.p, clamp(o.nod, -0.2, 0.2) * 0.4 * k, clamp(o.yawHead, -0.4, 0.4) * 0.45 * k, clamp(o.head, -0.25, 0.25) * 0.36 * k);
                else if (j.kind === 'tail') about(m, j.p, 0, (0.1 * live * Math.sin(t * 2.4 + j.n) + a * 0.9 + o.wing * 0.08) * k, 0);
                else if (j.kind === 'wing') about(m, j.p, 0, j.s * (0.5 * Math.min(o.wing, 1.1) - 0.05) * k, 0);
                else if (j.kind === 'arm') about(m, j.p, -0.28 * Math.min(o.wing + (j.s > 0 ? o.wingR * 1.5 : 0), 1.1) * k, 0, j.s * 0.25 * Math.min(o.wing + (j.s > 0 ? o.wingR * 1.5 : 0), 1) * k);
                else if (j.kind === 'foot') about(m, j.p, -0.5 * Math.max(j.s < 0 ? o.footL : o.footR, j.s > 0 && j.id.charAt(3) === 'F' ? o.wingR * 0.8 : 0, 0) * k, 0, 0);
                else if (j.kind === 'pal') about(m, j.p, 0, 0.16 * live * Math.sin(t * 1.1), 0.05 * live * Math.sin(t * 2.6));
                else if (j.kind === 'trunk') about(m, j.p, -0.22 * Math.min(o.wing + o.wingR, 1) * k - 0.05 * live * Math.sin(t * 1.7) * k, 0, 0.12 * live * Math.sin(t * 1.3) * k);
                else if (j.kind === 'arms') about(m, j.p, 0, (0.09 * live * Math.sin(t * 1.9 + j.n * 1.3) + 0.12 * o.waist + 0.1 * o.wing) * k, 0); // a tentacle
                B[j.id] = m;
              });
              return B;
            }
          };
        }
        var shots = Object.assign({ looks: [0, 40, 112], hat: [0, 78, 74], eyewear: [0, 62, 56], neck: [0, 42, 58], saddle: [0, 30, 88, -14, [-150, 110, -170]], paws: [0, 10, 62], tailwear: [0, 14, 84, -20, [-190, 90, -120]], hold: [10, 26, 80] }, o.shots);
        var faces = [select(F, 'Face', 'eyes', 'Eyes', EYES), dial(F, 'Face', 'eyeSize', 'Eye size', 70, 120), dial(F, 'Face', 'eyeGap', 'Eye spacing', 88, 112), select(F, 'Face', 'mouth', 'Mouth', MOUTHS), select(F, 'Face', 'brows', 'Brows', ['Off', 'On']), select(F, 'Face', 'blush', 'Blush', ['Off', 'On'])].filter(function (q) { return !(o.without || []).some(function (k) { return k === q.key; }); });
        var carded = o.cards ? o.params.concat(faces).filter(function (q) { return q.options; }) : [], options = [];
        carded.forEach(function (q) {
          var f = (o.cardShots || {})[q.key] || { Head: shots.hat, Ears: shots.hat, Face: shots.eyewear, Tail: shots.tailwear }[q.group] || shots.looks;
          q.cards = q.options.map(function (label, i) { var v = Object.assign({}, tint((o.cardBase || {})[q.key] || {})); v[q.key] = i; options.push(['opt-' + q.key + i, v, f]); return { value: i, label: label }; });
          q.cardPic = function (node, c) { page.picture('opt-' + q.key + c.value, node); };
        });
        var page = petPage({
          clay: { spec: function () { return SCULPT && SCULPT.claySpec(); }, moving: function () { return !!SCULPT && SCULPT.state.draft; }, arrived: function (c, k, off) { if (SCULPT) SCULPT.clayArrived(c, k, off); } },
          options: options, pet: o.pet, wardrobe: W, wearLook: wear, looks: LOOKS, face: F, paints: paints, chest: 'body', build: o.build, slotOf: slotOf, inPlace: /^$/, skeleton: skeleton, react: REACT, wear: WEAR,
          extras: [{ id: 'colors', label: 'Colors', colors: paints.map(function (k) { return [o.paints[k][0], k, function (p) { return naturalHue(o.paints, k, p[o.kinds]); }]; }) }],
          shot: function (s) { return shots[s]; },
          surprise: function () { return Object.assign({}, tint(pick(o.dyes)), o.surprise ? o.surprise(pick) : {}); },
          often: Object.assign({ hat: 0.85, eyewear: 0.35, neck: 0.7, saddle: 0.5, paws: 0.45, tailwear: 0.4, hold: 0.35 }, o.often),
          boop: function (b) { return b === 'head' ? 'tilt' : /^leg/.test(b) ? 'tap' : /^wing/.test(b) ? 'flap' : b === 'tail' ? 'shimmy' : pick(['hop', 'shimmy', 'fluffUp']); }
        });
        var parts = Object.assign({
          body: 'Body', head: 'Head', tail: 'Tail', belly: 'Tummy', earLining: 'Ear lining', eyeWhites: 'Eye rims', eyes: 'Eyes', shine: 'Eye sparkle', brows: 'Brows', nose: 'Nose', mouth: 'Mouth', tongue: 'Tongue', fangs: 'Fangs', whiskers: 'Whiskers', blush: 'Blush',
          marks: 'Markings', marksHead: 'Head markings', marksTail: 'Tail markings', toes: 'Toes', wingL: 'Left wing', wingR: 'Right wing', tailwear: 'Tailwear', tailwearTrim: 'Tailwear trim'
        }, WORN, legParts({ toes: 'toes' }), o.parts);
        ['FL', 'FR', 'HL', 'HR'].forEach(function (q) { parts['marksLeg' + q] = parts['leg' + q] + ' markings'; parts['toesLeg' + q] = parts['leg' + q] + ' toes'; });
        window.MM_GENERATOR = {
          sculpt: { kit: 'clay', start: function (s) { SCULPT = s; } }, // pieces that can be moved and melt back together, see clay.js
          code: o.code, category: o.category + ' // DRESS UP', title: o.title, fileName: o.fileName, customStage: true, minFrame: 150, viewPosed: true, viewDelay: 900, coloredTabs: ['dress'],
          defaultColor: COLORS[naturalHue(o.paints, paints[0], 0)][1], palette: COLORS.map(function (c) { return { name: c[0], color: c[1] }; }), partNames: parts,
          parameters: o.params.filter(function (q) { return q.first; }).concat([dial(F, 'Body', 'size', 'Size', 60, 180), dial(F, 'Body', 'chub', 'Chubbiness', 88, 118), dial(F, 'Head', 'headSize', 'Head size', 85, 120)],
            o.params.filter(function (q) { return !q.first; }),
            faces, page.fit.filter(function (q) { return has[q.key === 'holdSize' ? 'hold' : 'hat']; }), page.hidden),
          presets: presets.concat(LOOKS), tabs: [page.tab], build: page.build, buildLater: page.buildLater, easyDraw: true, onStage: Pet.start, onFrame: Pet.frame, onPaint: page.onPaint, onPick: page.onPick
        };
      }
      var LOOK_BOOK = [
        ['Cosy winter', { hat: 2, neck: 1, saddle: 2, paws: 1, tailwear: 3 }], ['Birthday', { hat: 1, neck: 2, neckColor: 8, saddle: 4, tailwear: 1, hold: 3, hatTilt: -8 }], ['Santa', { hat: 3, neck: 5, paws: 2, pawsColor: 17, pawsTrim: 2, tailwear: 4 }],
        ['Cowboy', { hat: 7, neck: 3, saddle: 1, paws: 2, pawsColor: 14, pawsTrim: 15 }], ['School run', { hat: 10, eyewear: 1, saddle: 3, paws: 1 }], ['Little wizard', { hat: 12, eyewear: 1, eyewearColor: 15, neck: 1, neckColor: 9, neckTrim: 15, hold: 4, tailwear: 2 }],
        ['Garden party', { hat: 9, neck: 6, saddle: 5, hold: 1 }], ['Easter', { hat: 8, neck: 2, neckColor: 12, hold: 6 }], ['Royal', { hat: 5, neck: 4, neckColor: 15, neckTrim: 5, saddle: 2, saddleColor: 5, saddleTrim: 15, paws: 3 }],
        ['Black tie', { hat: 4, neck: 2, neckColor: 5, paws: 1, pawsColor: 2 }], ['Movie star', { eyewear: 4, neck: 4, neckColor: 15, tailwear: 2 }], ['Sweet tooth', { hat: 6, eyewear: 2, neck: 3, neckColor: 6, hold: 5 }]
      ];
      var LOOK_BOOK_UP = [ // for figures that wear outfits instead of saddles
        ['Cosy winter', { hat: 2, neck: 1, saddle: 4, paws: 1 }], ['Birthday', { hat: 1, neck: 2, neckColor: 8, hold: 3, hatTilt: -8 }], ['Santa', { hat: 3, neck: 5, saddle: 4, saddleColor: 5, paws: 2, pawsColor: 17, pawsTrim: 2 }],
        ['Superhero', { eyewear: 4, saddle: 1, paws: 2, pawsColor: 5, pawsTrim: 15 }], ['School run', { hat: 2, hatColor: 11, eyewear: 1, saddle: 2, paws: 1 }], ['Little wizard', { hat: 12, eyewear: 1, eyewearColor: 15, saddle: 1, saddleColor: 9, saddleTrim: 15, hold: 4 }],
        ['Garden fairy', { hat: 9, neck: 6, saddle: 3, hold: 1 }], ['Easter', { hat: 8, neck: 2, neckColor: 12, hold: 6 }], ['Royal', { hat: 5, neck: 4, neckColor: 15, neckTrim: 5, saddle: 1, paws: 3 }],
        ['Black tie', { hat: 4, neck: 2, neckColor: 5 }], ['Ballerina', { hat: 10, neck: 4, saddle: 5, paws: 1, pawsColor: 6 }], ['Sweet tooth', { hat: 6, eyewear: 2, neck: 3, neckColor: 6, hold: 5 }]
      ];
