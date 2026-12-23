      // -----------------------------------------------------------------------
      // The page: sliders, looks, reactions and the display / print poses
      // -----------------------------------------------------------------------
      var NOPE = { hat: 0, eyewear: 0, neck: 0, outfit: 0, hold: 0, shoes: 0 };
      function wear(v) { // a whole look: anything not named comes off, colours go back to each item's own
        var r = Object.assign({ hatSize: 100, hatTilt: 0, holdSize: 100 }, NOPE);
        WARDROBE.forEach(function (w) { r[w.id + 'Color'] = r[w.id + 'Trim'] = -1; });
        return Object.assign(r, v);
      }
      var LOOKS = [
        { label: 'Birthday', values: wear({ hat: 1, neck: 2, neckColor: 8, hold: 3, hatTilt: -8 }) },
        { label: 'Santa chick', values: wear({ hat: 3, neck: 5, outfit: 1, outfitColor: 5, shoes: 1, shoesColor: 17, shoesTrim: 2 }) },
        { label: 'Snow day', values: wear({ hat: 2, neck: 1, outfit: 1, outfitColor: 10, shoes: 1, shoesColor: 5 }) },
        { label: 'Just hatched', values: wear({ hat: 11, outfit: 4 }) },
        { label: 'Garden party', values: wear({ hat: 9, neck: 4, outfit: 3, hold: 1, shoes: 3 }) },
        { label: 'Cowpoke', values: wear({ hat: 7, neck: 3, outfit: 2 }) },
        { label: 'Little wizard', values: wear({ hat: 12, eyewear: 1, eyewearColor: 15, neck: 1, neckColor: 9, neckTrim: 15, hold: 4 }) },
        { label: 'Black tie', values: wear({ hat: 4, neck: 2, neckColor: 5, outfit: 6 }) },
        { label: 'Royal', values: wear({ hat: 5, neck: 4, neckColor: 15, neckTrim: 5, outfit: 5, outfitColor: 9, outfitTrim: 15, hold: 4 }) },
        { label: 'Little chef', values: wear({ hat: 6, neck: 3, hold: 5, outfit: 5 }) },
        { label: 'Easter', values: wear({ hat: 8, neck: 2, neckColor: 8, hold: 6, shoes: 3 }) },
        { label: 'Pool party', values: wear({ eyewear: 4, neck: 6, hold: 5, hat: 9, hatColor: 3 }) }
      ];
      var FACE = { headSize: 100, chub: 100, cheeks: 50, fluff: 60, tuft: 1, tuftSize: 100, eyes: 0, eyeSize: 100, eyeGap: 100, beak: 0, beakSize: 100, blush: 0, belly: 0, wingSize: 100, footSize: 100, waist: 1, gap: 0.4, size: 100, fur: 0, beakColor: 4, feetColor: 18 };
      var PRESETS = [
        { label: 'Default chick', values: Object.assign({}, FACE, wear({})) },
        { label: 'Round baby', values: Object.assign({}, FACE, { headSize: 112, chub: 112, cheeks: 100, tuft: 3, eyeSize: 112, blush: 1 }) },
        { label: 'Sleepyhead', values: Object.assign({}, FACE, { eyes: 2, fluff: 90, fur: 1, tuft: 2, belly: 1, blush: 1 }) },
        { label: 'Chirpy', values: Object.assign({}, FACE, { beak: 1, eyes: 1, tuft: 4, fur: 7, wingSize: 110 }) }
      ].concat(LOOKS);

      var state = null, view = null, cache = null;
      function slotOf(name) { return /^hat/.test(name) ? 'hat' : /^glasses/.test(name) ? 'eyewear' : /^neck/.test(name) ? 'neck' : /^(top|middle|bottoms)/.test(name) ? 'outfit' : /^hold/.test(name) ? 'hold' : /^shoes/.test(name) ? 'shoes' : null; }

      // What to do for each edited setting.
      var REACT = {
        headSize: 'nod', cheeks: 'nod', chub: 'fluffUp', fluff: 'fluffUp', size: 'hop', tuft: 'shake', tuftSize: 'nod', eyes: 'tilt', eyeSize: 'tilt', eyeGap: 'tilt', beak: 'nod', beakSize: 'nod', blush: 'tilt',
        belly: 'shimmy', feetColor: 'tap', wingSize: 'flap', footSize: 'tap', waist: 'shimmy', gap: 'shimmy', hatSize: 'nod', hatTilt: 'tilt', holdSize: 'wave', fur: 'fluffUp', beakColor: 'nod'
      };
      var WEAR = { // slot: [how it arrives, move, sprites, where]
        hat: ['drop', 'nod', ['star', 'spark'], 'head'], eyewear: ['slide', 'shake', ['spark', 'star'], 'head'], neck: ['pop', 'shimmy', ['heart'], 'chest'],
        outfit: ['pop', 'twirl', ['spark', 'heart', 'star'], 'chest'], hold: ['pop', 'wave', ['heart', 'star'], 'wingR'], shoes: ['drop', 'hop', ['star'], 'footR']
      };
      function react(p) {
        var old = state, slots = 0;
        state = Object.assign({}, p);
        if (!old || !Pet.live()) return;
        var changed = Object.keys(state).filter(function (k) { return state[k] !== old[k]; });
        if (!changed.length) return;
        WARDROBE.forEach(function (w) {
          if (changed.indexOf(w.id) < 0) return;
          slots++;
          if (state[w.id]) Pet.drop(w.id, WEAR[w.id][0]);
        });
        if (slots > 1) { // a whole outfit
          Pet.play('party'); Pet.burst(['heart', 'star', 'spark'], 'chest', 18, 46); Pet.chirp([1500, 1900, 2300, 2800]);
          return;
        }
        changed.forEach(function (k) {
          var w = WEAR[k], base = k.replace(/(Color|Trim)$/, '');
          if (w) {
            if (state[k]) { Pet.play(w[1]); Pet.burst(w[2], w[3], 9); Pet.chirp([1700, 2300]); } else { Pet.play('shake'); Pet.chirp([1900, 1400]); }
          } else if (WEAR[base] && state[base]) { Pet.play(WEAR[base][1] === 'twirl' ? 'shimmy' : WEAR[base][1]); Pet.burst(['spark'], WEAR[base][3], 4, 18); }
          else if (REACT[k]) {
            Pet.play(REACT[k]);
            if (k === 'fur' || k === 'fluff') Pet.burst(['feather'], 'chest', 5, 30);
            if (k === 'beak') { Pet.burst(['note'], 'head', 4); Pet.chirp([1800, 2400, 2100]); }
          }
        });
        Pet.bump(1.5);
      }

      // The mesh list, standing up: scaled, feet on the ground, centred.
      function assemble(p) {
        var made = buildChick(p, dragging && Pet.live()), k = p.size / 100, lo = [BIG, BIG, BIG], hi = [-BIG, -BIG, -BIG], i, c;
        var list = made.rig.entries;
        list.forEach(function (e) { for (i = 0; i < e.tris.length; i++) { c = i % 3; if (e.tris[i] < lo[c]) lo[c] = e.tris[i]; if (e.tris[i] > hi[c]) hi[c] = e.tris[i]; } });
        var off = [-(lo[0] + hi[0]) / 2 * k, -lo[1] * k, -(lo[2] + hi[2]) / 2 * k], parts = {}, mid = {}, slotMid = {}, bodies = window.MM_FLEXI_BODIES = {}, L = made.L, box = {};
        function note(key, q) { var b = box[key] || (box[key] = [BIG, BIG, BIG, -BIG, -BIG, -BIG]); for (var a = 0; a < 3; a++) { if (q[a] < b[a]) b[a] = q[a]; if (q[a] > b[a + 3]) b[a + 3] = q[a]; } }
        var out = list.map(function (e) {
          var t = new Float32Array(e.tris.length), slot = slotOf(e.name);
          for (i = 0; i < t.length; i += 3) { t[i] = e.tris[i] * k + off[0]; t[i + 1] = e.tris[i + 1] * k + off[1]; t[i + 2] = e.tris[i + 2] * k + off[2]; }
          for (i = 0; i < t.length; i += 90) { var q = [t[i], t[i + 1], t[i + 2]]; note('b' + e.bone, q); if (slot) note('s' + slot + (e.bone === 'footL' ? 'L' : ''), q); }
          if (/^(chest|tummy|tail|wing)/.test(e.bone)) (bodies[e.bone] = bodies[e.bone] || []).push(t);
          parts[e.name] = { bone: e.bone, slot: slot };
          return { name: e.name, positions: t, color: e.color, singlePart: true, bone: e.bone };
        });
        // MM_FLEXI_BODIES (above) lists the pieces that print in place, for tools/flexi/check-flexi.mjs
        Object.keys(box).forEach(function (n) { var b = box[n]; (n[0] === 'b' ? mid : slotMid)[n.slice(1)] = [(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, n[0] === 'b' ? b[5] : (b[2] + b[5]) / 2]; });
        function piv(j) { return [j.c[0] * k + off[0], j.c[1] * k + off[1], j.c[2] * k + off[2]]; }
        function hook(s) { return piv({ c: [s * L.pin[0], L.pin[1], L.pin[2]] }); }
        view = { off: off, k: k, parts: parts, mid: mid, slotMid: slotMid, eyeY: L.eye[1] * k + off[1], holding: Math.round(p.hold) > 0,
          pivots: { neck: piv(L.jNeck), waist: p.waist >= 1 ? piv(L.jWaist) : null, tail: p.waist >= 1 ? piv(L.jTail) : null, wingL: hook(-1), wingR: hook(1), footL: piv(L.jFoot[0]), footR: piv(L.jFoot[1]) } };
        return out;
      }

      // While a slider is held the chick is built coarsely so it keeps up; letting go builds the real one.
      var dragging = false;
      function watchSliders(api) {
        document.addEventListener('pointerdown', function (e) { if (e.target && e.target.type === 'range') dragging = true; }, true);
        ['pointerup', 'pointercancel'].forEach(function (n) { window.addEventListener(n, function () { if (dragging) { dragging = false; api.rebuild(); } }, true); });
      }

      function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
      var dress = dressTab({
        wardrobe: WARDROBE, colors: COLORS, looks: LOOKS, colorIndex: hue,
        extras: [{ id: 'feathers', label: 'Feathers', colors: [['Feathers', 'fur'], ['Beak and comb', 'beakColor'], ['Feet', 'feetColor']] }],
        shot: function (s) { return { looks: [0, 54, 122], hat: [0, 84, 64], eyewear: [0, 61, 50], neck: [0, 38, 50], outfit: [0, 28, 66], hold: [27, 42, 72], shoes: [0, 9, 44] }[s]; }, // centre x, y and height
        picture: function (p) { return buildChick(p, true).rig.entries; },
        base: function () { return Object.assign({}, FACE, wear({})); },
        bare: function () { return wear({}); },
        surprise: function () {
          var v = wear({ fur: pick([0, 0, 0, 1, 2, 3, 7, 8, 10, 12]), hatTilt: pick([-12, -6, 0, 0, 6, 12]), eyes: pick([0, 0, 0, 1, 3]) });
          WARDROBE.forEach(function (w) {
            var often = { hat: 0.95, eyewear: 0.4, neck: 0.75, outfit: 0.7, hold: 0.6, shoes: 0.6 }[w.id];
            if (Math.random() > often) return;
            v[w.id] = 1 + Math.floor(Math.random() * (w.items.length - 1));
            if (Math.random() < 0.6) { v[w.id + 'Color'] = Math.floor(Math.random() * COLORS.length); v[w.id + 'Trim'] = pick([2, 1, 15, 7, 5].filter(function (c) { return c !== v[w.id + 'Color']; })); }
          });
          return v;
        }
      });

      function never() { return false; }
      function dial(group, key, label, min, max, extra) { return Object.assign({ group: group, key: key, label: label, unit: '%', min: min, max: max, step: 5, value: FACE[key] === undefined ? 100 : FACE[key] }, extra); }
      function select(group, key, label, options, extra) { return Object.assign({ group: group, key: key, label: label, unit: '', min: 0, max: options.length - 1, step: 1, value: FACE[key] || 0, options: options }, extra); }
      var hidden = [];
      WARDROBE.forEach(function (w) {
        hidden.push({ group: 'Wardrobe', tab: 'dress', key: w.id, label: w.label, unit: '', min: 0, max: w.items.length - 1, step: 1, value: 0, showIf: never });
        ['Color', 'Trim'].forEach(function (c) { hidden.push({ group: 'Wardrobe', tab: 'dress', key: w.id + c, label: w.label + ' ' + c.toLowerCase(), unit: '', min: -1, max: COLORS.length - 1, step: 1, value: -1, showIf: never }); });
      });
      ['fur', 'beakColor', 'feetColor'].forEach(function (k) { hidden.push({ group: 'Wardrobe', tab: 'dress', key: k, label: k, unit: '', min: 0, max: COLORS.length - 1, step: 1, value: FACE[k], showIf: never }); });

      function boop(hit, inDress) {
        var info = view && view.parts[hit.meshName];
        if (!info) return;
        if (inDress && info.slot) dress.show(info.slot);
        Pet.play({ head: 'tilt', chest: 'shimmy', tummy: 'hop', tail: 'shimmy', wingL: 'flap', wingR: 'wave', footL: 'tap', footR: 'tap' }[info.bone] || 'nod');
        Pet.burst(['heart'], info.bone, 5); Pet.bump(2); Pet.chirp([1800, 2400]);
      }

      window.MM_GENERATOR = {
        code: 'MM-166',
        category: 'FLEXI // DRESS UP',
        title: 'Flexi Baby Chick',
        fileName: 'flexi-baby-chick',
        customStage: true,
        minFrame: 172,
        coloredTabs: ['dress'],
        defaultColor: '#ffd84d',
        palette: COLORS.map(function (c) { return { name: c[0], color: c[1] }; }),
        partNames: {
          head: 'Head', chest: 'Chest', tummy: 'Middle', tail: 'Rump and tail', comb: 'Comb', wingL: 'Left wing', wingR: 'Right wing', footL: 'Left foot', footR: 'Right foot', eyes: 'Eyes', shine: 'Eye sparkle', beak: 'Beak', mouth: 'Mouth', blush: 'Blush', belly: 'Belly patch',
          hat: 'Hat', hatTrim: 'Hat trim', glasses: 'Glasses', glassesLens: 'Lenses', neck: 'Neckwear', neckTrim: 'Neckwear trim', top: 'Top', topTrim: 'Top trim', middle: 'Outfit middle', middleTrim: 'Outfit middle trim', bottoms: 'Outfit back', bottomsTrim: 'Outfit back trim',
          hold: 'Held item', holdTrim: 'Held item trim', holdStick: 'Stick', shoesL: 'Left shoe', shoesLTrim: 'Left shoe trim', shoesR: 'Right shoe', shoesRTrim: 'Right shoe trim'
        },
        parameters: [
          dial('Body', 'size', 'Size', 80, 180), dial('Body', 'headSize', 'Head size', 80, 125), dial('Body', 'chub', 'Chubbiness', 85, 125), dial('Body', 'cheeks', 'Cheeks', 0, 100), dial('Body', 'fluff', 'Fluff', 0, 100),
          select('Body', 'belly', 'Belly patch', ['Off', 'On']),
          select('Face', 'eyes', 'Eyes', EYES), dial('Face', 'eyeSize', 'Eye size', 70, 135), dial('Face', 'eyeGap', 'Eye spacing', 80, 125), select('Face', 'beak', 'Beak', ['Closed', 'Chirping']), dial('Face', 'beakSize', 'Beak size', 70, 140), select('Face', 'blush', 'Blush', ['Off', 'On']),
          select('Comb', 'tuft', 'Comb or tuft', TUFTS), dial('Comb', 'tuftSize', 'Comb size', 70, 140, { showIf: function (p) { return p.tuft > 0; } }),
          dial('Wings and feet', 'wingSize', 'Wing size', 80, 130), dial('Wings and feet', 'footSize', 'Foot size', 80, 125, { showIf: function (p) { return !p.shoes; } }),
          select('Joints', 'waist', 'Wiggly body', ['Off', 'On']), { group: 'Joints', key: 'gap', label: 'Joint clearance', unit: ' mm', min: 0.3, max: 0.6, step: 0.05, value: 0.4 },
          dial('Fit', 'hatSize', 'Hat size', 80, 125, { tab: 'dress', showIf: function (p) { return p.hat > 0; } }),
          { group: 'Fit', tab: 'dress', key: 'hatTilt', label: 'Hat tilt', unit: '°', min: -25, max: 25, step: 1, value: 0, showIf: function (p) { return p.hat > 0 && p.hat !== 9; } },
          dial('Fit', 'holdSize', 'Held item size', 80, 125, { tab: 'dress', showIf: function (p) { return p.hold > 0; } })
        ].concat(hidden),
        presets: PRESETS,
        tabs: [dress.tab],
        build: function (p, api) {
          if (!state && document.addEventListener) watchSliders(api);
          react(p);
          cache = assemble(p);
          Pet.setRig(view);
          dress.sync();
          return cache;
        },
        // Printed standing up, in four pieces side by side: the body with its wings (all joints in place), the head and the two
        // legs, which click in afterwards. Nothing needs supports.
        printMeshes: function (p, api, built) {
          var list = cache || built, gap = 6, groups = { head: null, body: null, footL: null, footR: null };
          function group(e) { var b = view.parts[e.name].bone; return b === 'head' || b === 'footL' || b === 'footR' ? b : 'body'; }
          list.forEach(function (e) {
            var n = group(e), b = groups[n] || (groups[n] = { lo: [BIG, BIG, BIG], hi: [-BIG, -BIG, -BIG] });
            for (var i = 0; i < e.positions.length; i++) { var c = i % 3; if (e.positions[i] < b.lo[c]) b.lo[c] = e.positions[i]; if (e.positions[i] > b.hi[c]) b.hi[c] = e.positions[i]; }
          });
          function span(b, c) { return b.hi[c] - b.lo[c]; }
          function lay(b, x, z) { b.at = [x - b.lo[0], -b.lo[1], z - b.lo[2]]; } // left edge at x, back edge at z
          var H = groups.head, B = groups.body, l = groups.footL, r = groups.footR, legs = span(l, 0) + gap + span(r, 0), col = Math.max(span(H, 0), legs);
          var deep = span(H, 2) + gap + Math.max(span(l, 2), span(r, 2)), wide = col + gap + span(B, 0), zl = span(H, 2) + gap - deep / 2;
          lay(H, -wide / 2 + (col - span(H, 0)) / 2, -deep / 2); // the head behind the two legs, the body beside them
          lay(l, -wide / 2 + (col - legs) / 2, zl); lay(r, -wide / 2 + (col - legs) / 2 + span(l, 0) + gap, zl);
          lay(B, -wide / 2 + col + gap, -span(B, 2) / 2);
          return list.map(function (e) {
            var at = groups[group(e)].at, t = new Float32Array(e.positions.length);
            for (var i = 0; i < t.length; i += 3) { t[i] = e.positions[i] + at[0]; t[i + 1] = e.positions[i + 1] + at[1]; t[i + 2] = e.positions[i + 2] + at[2]; }
            return { name: e.name, positions: t };
          });
        },
        onStage: Pet.start,
        onFrame: Pet.frame,
        onPaint: function (part) { var i = view && view.parts[part.kind]; Pet.play('fluffUp'); Pet.burst(['spark', 'heart'], i ? i.bone : 'chest', 7); Pet.chirp([2000, 2500]); },
        onPick: function (hit) { boop(hit, false); }
      };
      dress.tab.onPick = function (hit) { boop(hit, true); };
