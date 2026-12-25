      // =======================================================================
      // Page kit for the dress-up animals (source: tools/flexi-v2/page-kit.js): looks, reactions, the display list and the wardrobe parameters.
      // =======================================================================
      // Returns wear(v), a whole look: anything not named comes off and the colours go back to each item's own.
      function looksFor(wardrobe) {
        return function (v) {
          var r = { hatSize: 100, hatTilt: 0, holdSize: 100 };
          wardrobe.forEach(function (w) { r[w.id] = 0; r[w.id + 'Color'] = r[w.id + 'Trim'] = -1; });
          return Object.assign(r, v);
        };
      }
      function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
      function never() { return false; }
      function dial(face, group, key, label, min, max, extra) { return Object.assign({ group: group, key: key, label: label, unit: '%', min: min, max: max, step: 5, value: face[key] === undefined ? 100 : face[key] }, extra); }
      function select(face, group, key, label, options, extra) { return Object.assign({ group: group, key: key, label: label, unit: '', min: 0, max: options.length - 1, step: 1, value: face[key] || 0, options: options }, extra); }
      // o: { pet: what to call it, wardrobe, wearLook, looks, face: default settings, paints: colour-only settings, extras, shot, chest: bone sparkles come from,
      //   build(p, draft): { rig, L }, slotOf(meshName), inPlace: RegExp of the bones that print joined together,
      //   skeleton(L, piv, p): { stand: z of the feet, pose(o, root, about), ... } for the stage,
      //   react: { setting: move }, wear: { slot: [how it arrives, move, sprites, bone] }, boop: { bone: move }, surprise(v), often: { slot: chance } }
      function petPage(o) {
        var state = null, view = null, cache = null, dress;
        function react(p) {
          var old = state, slots = 0;
          state = Object.assign({}, p);
          if (!old || !Pet.live()) return;
          var changed = Object.keys(state).filter(function (k) { return k !== 'clay' && state[k] !== old[k]; });
          if (!changed.length) return;
          o.wardrobe.forEach(function (w) {
            if (changed.indexOf(w.id) < 0) return;
            slots++;
            if (state[w.id]) Pet.drop(w.id, o.wear[w.id][0]);
          });
          if (slots > 1) { // a whole outfit
            Pet.play('party'); Pet.burst(['heart', 'star', 'spark'], o.chest, 18, 46); Pet.chirp([1500, 1900, 2300, 2800]);
            return;
          }
          changed.forEach(function (k) {
            var w = o.wear[k], base = k.replace(/(Color|Trim)$/, '');
            if (w) {
              if (state[k]) { Pet.play(w[1]); Pet.burst(w[2], w[3], 9); Pet.chirp([1700, 2300]); } else { Pet.play('shake'); Pet.chirp([1900, 1400]); }
            } else if (o.wear[base] && state[base]) { Pet.play(o.wear[base][1] === 'twirl' ? 'shimmy' : o.wear[base][1]); Pet.burst(['spark'], o.wear[base][3], 4, 18); }
            else if (o.react[k]) {
              Pet.play(o.react[k]);
              if (k === 'fur' || k === 'fluff') Pet.burst(['feather'], o.chest, 5, 30);
              if (k === 'beak') { Pet.burst(['note'], 'head', 4); Pet.chirp([1800, 2400, 2100]); }
            }
          });
          Pet.bump(1.5);
        }

        // Takes a packed model (see pack in mesher.js) as the shown one and returns the engine's mesh list.
        function adopt(r) {
          var parts = {}, mid = {}, slotMid = {}, box = {}, L = r.L;
          function note(key, q) { var b = box[key] || (box[key] = [BIG, BIG, BIG, -BIG, -BIG, -BIG]); for (var a = 0; a < 3; a++) { if (q[a] < b[a]) b[a] = q[a]; if (q[a + 3] > b[a + 3]) b[a + 3] = q[a + 3]; } }
          var out = r.entries.map(function (e) {
            var slot = o.slotOf(e.name), n = { name: e.name, color: e.color, singlePart: true, bone: e.bone };
            if (e.piece) { n.sculptPiece = e.piece; if (e.smoothGroup) n.smoothGroup = e.smoothGroup; }
            note('b' + e.bone, e.box); if (slot) note('s' + slot + (e.bone === 'footL' ? 'L' : ''), e.box);
            parts[e.name] = { bone: e.bone, slot: slot };
            if (e.positions) n.positions = e.positions; else { n.mesh = e.mesh; lazyPositions(n); }
            return n;
          });
          out.standing = true; // on the ground and centred already
          Object.keys(box).forEach(function (n) { var b = box[n]; (n[0] === 'b' ? mid : slotMid)[n.slice(1)] = [(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, n[0] === 'b' ? b[5] : (b[2] + b[5]) / 2]; });
          function piv(j) { return [j.c[0] * r.k + r.off[0], j.c[1] * r.k + r.off[1], j.c[2] * r.k + r.off[2]]; }
          view = Object.assign({ off: r.off, k: r.k, parts: parts, mid: mid, slotMid: slotMid, eyeY: L.eye[1] * r.k + r.off[1] }, o.skeleton(L, piv, r.p));
          react(r.p);
          if (o.clay) o.clay.arrived(L.clay || null, r.k, r.off);
          Pet.setRig(view);
          return cache = out;
        }
        // On the page itself, for the check scripts, for browsers without workers and for an export that cannot wait.
        function buildHere(p, draft) {
          var r = pack(o.build(p, draft), p, false), bodies = window.MM_FLEXI_BODIES = {};
          r.p = Object.assign({}, p);
          r.entries.forEach(function (e) { if (o.inPlace.test(e.bone)) (bodies[e.bone] = bodies[e.bone] || []).push(e.positions); }); // the pieces that print in place, for tools/flexi/check-flexi.mjs
          return adopt(r);
        }

        // In the browser two background builders do the work: one makes the finished model, the other quick rough ones to look at meanwhile.
        var fine = null, rough = null, later = null, seq = 0, shown = { seq: 0, key: '', draft: true };
        function got(r) {
          if (r.seq < shown.seq || (r.seq === shown.seq && !shown.draft)) return; // something newer or better is on screen
          shown = { seq: r.seq, key: JSON.stringify(r.p), draft: r.draft };
          var list = adopt(r);
          later(list, r.seq === seq && !r.draft);
        }
        function failed() { if (fine || rough) { fine = rough = null; shown.draft = true; started.rebuild(); } } // from now on it is built on the page
        // The engine's cfg.buildLater: true when the model for p will arrive through done(entries, finished), false to call build() at once.
        var started = null;
        // What the Sculpt tab wants done to the figure travels with the settings, so the background builders and their memory need nothing else.
        function clayed(p) { var c = o.clay && o.clay.spec(); return c ? Object.assign({}, p, { clay: c }) : p; }
        function buildLater(p, api, done) {
          if (!started) { started = api; watchSliders(api); fine = builder(o.build, got, failed); rough = fine && builder(o.build, got, failed); }
          later = done;
          p = clayed(p);
          var key = JSON.stringify(p), old = state;
          if (!fine || !rough || (key === shown.key && !shown.draft)) return false;
          var q = { seq: ++seq, p: JSON.parse(key), draft: false }, live = Pet.live() && old;
          if (live) { dress.sync(); Pet.bump(1); }
          // Clothes and colours take a moment. For anything that changes the body a rough model comes first.
          var body = !old || Object.keys(q.p).some(function (k) { return (k === 'clay' ? JSON.stringify(q.p[k]) !== JSON.stringify(old[k]) : q.p[k] !== old[k]) && !o.wear[k.replace(/(Color|Trim)$/, '')] && o.paints.indexOf(k) < 0; });
          var quick = dragging || (o.clay && o.clay.moving());
          if (!quick) fine.ask(q);
          if (quick || body) rough.ask(Object.assign({}, q, { draft: true }));
          return true;
        }

        // While a slider is held only rough models are built, so it keeps up; letting go builds the real one.
        var dragging = false;
        function watchSliders(api) {
          document.addEventListener('pointerdown', function (e) { if (e.target && e.target.type === 'range') dragging = true; }, true);
          ['pointerup', 'pointercancel'].forEach(function (n) { window.addEventListener(n, function () { if (dragging) { dragging = false; api.rebuild(); } }, true); });
        }

        var drawer = null, asked = null; // the builder for pictures that are not on the sheet
        dress = dressTab({
          pet: o.pet, wardrobe: o.wardrobe, colors: COLORS, looks: o.looks, options: o.options, colorIndex: hue, extras: o.extras, shot: o.shot,
          sheet: '../assets/dress-cards/' + PAGE + '.webp',
          picture: function (p, got) { // without got: at once and in full detail, for the sheet
            var here = function (draft) { var r = pack(o.build(p, draft), p, true); r.entries.forEach(function (e) { e.mesh = weldedMesh(e.tris, r.k, r.off); }); return r; };
            if (!got) return here(false);
            asked = { n: asked ? asked.n + 1 : 1, got: got, here: here };
            if (drawer === null) drawer = builder(o.build, function (r) { if (r.seq === asked.n) asked.got(r); }, function () { drawer = false; asked.got(asked.here(true)); }) || false;
            if (drawer) drawer.ask({ seq: asked.n, p: p, draft: true }); else got(here(true));
          },
          base: function () { return Object.assign({}, o.face, o.wearLook({})); },
          bare: function () { return o.wearLook({}); },
          surprise: function () {
            var v = o.wearLook(Object.assign({ hatTilt: pick([-12, -6, 0, 0, 6, 12]), eyes: pick([0, 0, 0, 1, 3]) }, o.surprise()));
            o.wardrobe.forEach(function (w) {
              if (Math.random() > o.often[w.id]) return;
              v[w.id] = 1 + Math.floor(Math.random() * (w.items.length - 1));
              if (Math.random() < 0.6) { v[w.id + 'Color'] = Math.floor(Math.random() * COLORS.length); v[w.id + 'Trim'] = pick([2, 1, 15, 7, 5].filter(function (c) { return c !== v[w.id + 'Color']; })); }
            });
            return v;
          }
        });
        var hidden = [];
        o.wardrobe.forEach(function (w) {
          hidden.push({ group: 'Wardrobe', tab: 'dress', key: w.id, label: w.label, unit: '', min: 0, max: w.items.length - 1, step: 1, value: o.face[w.id] || 0, showIf: never });
          ['Color', 'Trim'].forEach(function (c) { hidden.push({ group: 'Wardrobe', tab: 'dress', key: w.id + c, label: w.label + ' ' + c.toLowerCase(), unit: '', min: -1, max: COLORS.length - 1, step: 1, value: -1, showIf: never }); });
        });
        o.paints.forEach(function (k) { hidden.push({ group: 'Wardrobe', tab: 'dress', key: k, label: k, unit: '', min: Math.min(0, o.face[k]), max: COLORS.length - 1, step: 1, value: o.face[k], showIf: never }); });
        function boop(hit, inDress) {
          var info = view && view.parts[hit.meshName];
          if (!info) return;
          if (inDress && info.slot) dress.show(info.slot);
          Pet.play(o.boop(info.bone));
          Pet.burst(['heart'], info.bone, 5); Pet.bump(2); Pet.chirp([1800, 2400]);
        }
        window.MM_DRESS_CARDS = dress.cards; // for tools/flexi-v2/cards.html
        dress.tab.onPick = function (hit) { boop(hit, true); };
        return {
          hidden: hidden, tab: dress.tab, picture: function (key, node) { dress.want(key, node, true); }, view: function () { return view; }, meshes: function () { return cache; },
          fit: [dial(o.face, 'Fit', 'hatSize', 'Hat size', 80, 125, { tab: 'dress', showIf: function (p) { return p.hat > 0; } }),
            { group: 'Fit', tab: 'dress', key: 'hatTilt', label: 'Hat tilt', unit: '°', min: -25, max: 25, step: 1, value: 0, showIf: function (p) { return p.hat > 0 && p.hat !== 9; } },
            dial(o.face, 'Fit', 'holdSize', 'Held item size', 80, 125, { tab: 'dress', showIf: function (p) { return p.hold > 0; } })],
          buildLater: buildLater,
          build: function (p) {
            p = clayed(p);
            var key = JSON.stringify(p), draft = dragging && !fine && Pet.live();
            if (cache && !draft && key === shown.key && !shown.draft) return cache;
            shown = { seq: ++seq, key: key, draft: draft }; // answers still on their way are out of date
            buildHere(p, draft);
            dress.sync();
            return cache;
          },
          onPaint: function (part) { var i = view && view.parts[part.kind]; Pet.play('fluffUp'); Pet.burst(['spark', 'heart'], i ? i.bone : o.chest, 7); Pet.chirp([2000, 2500]); },
          onPick: function (hit) { boop(hit, false); }
        };
      }

      // Lays the printed pieces side by side on the bed. list: the display meshes, groupOf(entry): which piece it belongs to,
      // lying(group): true for a piece that prints on its back, or a function that turns a point [x, y, z] into its print pose. Rows fill from the back of the bed, wide enough for a 180 mm one.
      function plateUp(list, groupOf, lying) {
        var groups = {}, order = [], gap = 6, x = 0, z = 0, deep = 0, wide = 0, i, c;
        list = list.map(function (e) {
          var n = groupOf(e), flat = lying(n), t = new Float32Array(e.positions.length), b = groups[n];
          if (!b) { b = groups[n] = { lo: [BIG, BIG, BIG], hi: [-BIG, -BIG, -BIG] }; order.push(b); }
          if (typeof flat === 'function') for (i = 0; i < t.length; i += 3) t.set(flat([e.positions[i], e.positions[i + 1], e.positions[i + 2]]), i);
          else for (i = 0; i < t.length; i += 3) { t[i] = e.positions[i]; t[i + 1] = e.positions[i + (flat ? 2 : 1)]; t[i + 2] = flat ? -e.positions[i + 1] : e.positions[i + 2]; }
          for (i = 0; i < t.length; i++) { c = i % 3; if (t[i] < b.lo[c]) b.lo[c] = t[i]; if (t[i] > b.hi[c]) b.hi[c] = t[i]; }
          return { name: e.name, positions: t, group: b };
        });
        order.sort(function (a, b) { return (b.hi[2] - b.lo[2]) - (a.hi[2] - a.lo[2]); });
        var limit = Math.max(150, order[0].hi[0] - order[0].lo[0]);
        order.forEach(function (b) {
          var w = b.hi[0] - b.lo[0];
          if (x && x + w > limit) { x = 0; z += deep + gap; deep = 0; }
          b.at = [x - b.lo[0], -b.lo[1], z - b.lo[2]];
          x += w + gap; wide = Math.max(wide, x - gap); deep = Math.max(deep, b.hi[2] - b.lo[2]);
        });
        return list.map(function (e) {
          var at = e.group.at, t = e.positions;
          for (i = 0; i < t.length; i += 3) { t[i] += at[0] - wide / 2; t[i + 1] += at[1]; t[i + 2] += at[2] - (z + deep) / 2; }
          return { name: e.name, positions: t };
        });
      }

      // Names for the Color tab that several animals share.
      var WORN = {
        hat: 'Hat', hatTrim: 'Hat trim', glasses: 'Glasses', glassesLens: 'Lenses', neck: 'Neckwear', neckTrim: 'Neckwear trim', saddle: 'Back item', saddleTrim: 'Back item trim', hold: 'Held item', holdTrim: 'Held item trim', holdStick: 'Stick'
      };
      function legParts(extra) { // extra: { name ending: label }
        var o = {};
        [['L', 'Left'], ['R', 'Right']].forEach(function (s) {
          [['F', ' front'], ['H', ' hind']].forEach(function (h) {
            var id = h[0] + s[0], name = s[1] + h[1];
            o['leg' + id] = name + ' leg'; o['paw' + id] = name + ' pawwear'; o['paw' + id + 'Trim'] = name + ' pawwear trim';
            Object.keys(extra).forEach(function (k) { o['leg' + id + k] = name + ' ' + extra[k]; });
          });
        });
        return o;
      }
      function tailParts(n) {
        var o = {};
        for (var i = 1; i <= n; i++) { o['link' + (i - 1)] = 'Tail link ' + i; o['marks' + i] = 'Tail marking ' + i; o['tailwear' + i] = 'Tailwear ' + i; o['tailwear' + i + 'Trim'] = 'Tailwear trim ' + i; }
        return o;
      }

      // ---- Posing a chain of links on the stage ----
      // list: [{ x, z, turn, bend, r }], one per joint, each link hooked to the piece before it. root: the link that stays put.
      function chainJoints(piv, chain, links) { return chain.map(function (c, i) { return { p: piv({ c: [c.x, 0.7 * links[i].r, c.z] }), turn: c.turn, bend: c.bend }; }); }
      // Matrices for the links and for the piece in front of link 0 (key -1). yaw(i): the bend wanted at joint i, lift(i): how far it curls up.
      function poseChain(joints, root, m0, about, yaw, lift) {
        var B = {}, i, m, j, y, l;
        B[root] = m = m0;
        for (i = root + 1; i < joints.length; i++) {
          j = joints[i]; y = yaw(i) - j.bend; l = lift ? lift(i) : 0;
          m = about(m.clone(), j.p, 0, y, 0);
          if (l) { about(m, j.p, 0, j.turn, 0); about(m, j.p, -l, 0, 0); about(m, j.p, 0, -j.turn, 0); }
          B[i] = m;
        }
        for (i = root, m = m0; i >= 0; i--) { // the other way: the piece in front turns against the link behind it
          j = joints[i]; y = yaw(i) - j.bend; l = lift ? lift(i) : 0; m = m.clone();
          if (l) { about(m, j.p, 0, j.turn, 0); about(m, j.p, l, 0, 0); about(m, j.p, 0, -j.turn, 0); }
          B[i - 1] = m = about(m, j.p, 0, -y, 0);
        }
        return B;
      }
      // Where to stand a posed chain on the stage, seen from above. yaw and lift as above, pad: from joint 0 to the front of the head,
      // look: which way the head should face, fwd: mm to bring it towards the viewer.
      function chainSpan(joints, root, yaw, pad, look, fwd, lift) {
        var lo = [BIG, BIG], hi = [-BIG, -BIG], n = joints.length, i, q, t, up = 0;
        function see(q) { for (var a = 0; a < 2; a++) { lo[a] = Math.min(lo[a], q[a]); hi[a] = Math.max(hi[a], q[a]); } }
        function gap(i) { return Math.hypot(joints[i + 1].p[0] - joints[i].p[0], joints[i + 1].p[2] - joints[i].p[2]); }
        q = [joints[root].p[0], joints[root].p[2]]; t = joints[root].turn; see(q);
        for (i = root; i < n - 1; i++) { if (i > root) t += yaw(i); q = [q[0] + gap(i) * Math.sin(t), q[1] + gap(i) * Math.cos(t)]; see(q); }
        q = [joints[root].p[0], joints[root].p[2]]; t = joints[root].turn;
        for (i = root; i >= 0; i--) {
          t -= yaw(i); up += lift ? lift(i) : 0;
          var g = (i ? gap(i - 1) : pad) * Math.cos(up);
          q = [q[0] - g * Math.sin(t), q[1] - g * Math.cos(t)]; see(q);
        }
        var turn = look + Math.PI - t;
        return { x: (lo[0] + hi[0]) / 2 + fwd * Math.sin(turn), z: (lo[1] + hi[1]) / 2 - fwd * Math.cos(turn), turn: turn, reach: Math.max(hi[0] - lo[0], hi[1] - lo[1]) / 2 };
      }
      function linkParts(n, names) { // names: { mesh name before the number: label }
        var o = {};
        for (var i = 1; i <= n; i++) { o['link' + (i - 1)] = 'Link ' + i; Object.keys(names).forEach(function (k) { o[k + i] = names[k] + ' ' + i; }); ['tailwear', 'saddleL'].forEach(function (k) { var t = k === 'tailwear' ? 'Tailwear ' : 'Jumper '; o[k + i] = t + i; o[k + i + 'Trim'] = t + 'trim ' + i; }); }
        return o;
      }
      // The same for a limb that hangs from a piece with matrix m0: yaw and lift are what each joint adds to the printed pose.
      function poseLimb(joints, m0, about, yaw, lift) {
        var m = m0;
        return joints.map(function (j, i) {
          m = about(m.clone(), j.p, 0, yaw(i) + j.turn, 0);
          about(m, j.p, -lift(i), 0, 0); about(m, j.p, 0, -j.turn, 0);
          return m;
        });
      }
