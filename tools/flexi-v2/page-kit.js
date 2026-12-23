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
          var changed = Object.keys(state).filter(function (k) { return state[k] !== old[k]; });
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

        // The mesh list, standing up: scaled, feet on the ground, centred.
        function assemble(p) {
          var made = o.build(p, dragging && Pet.live()), k = p.size / 100, lo = [BIG, BIG, BIG], hi = [-BIG, -BIG, -BIG], i, c;
          var list = made.rig.entries;
          list.forEach(function (e) { for (i = 0; i < e.tris.length; i++) { c = i % 3; if (e.tris[i] < lo[c]) lo[c] = e.tris[i]; if (e.tris[i] > hi[c]) hi[c] = e.tris[i]; } });
          var off = [-(lo[0] + hi[0]) / 2 * k, -lo[1] * k, -(lo[2] + hi[2]) / 2 * k], parts = {}, mid = {}, slotMid = {}, bodies = window.MM_FLEXI_BODIES = {}, L = made.L, box = {};
          function note(key, q) { var b = box[key] || (box[key] = [BIG, BIG, BIG, -BIG, -BIG, -BIG]); for (var a = 0; a < 3; a++) { if (q[a] < b[a]) b[a] = q[a]; if (q[a] > b[a + 3]) b[a + 3] = q[a]; } }
          var out = list.map(function (e) {
            var t = new Float32Array(e.tris.length), slot = o.slotOf(e.name);
            for (i = 0; i < t.length; i += 3) { t[i] = e.tris[i] * k + off[0]; t[i + 1] = e.tris[i + 1] * k + off[1]; t[i + 2] = e.tris[i + 2] * k + off[2]; }
            for (i = 0; i < t.length; i += 90) { var q = [t[i], t[i + 1], t[i + 2]]; note('b' + e.bone, q); if (slot) note('s' + slot + (e.bone === 'footL' ? 'L' : ''), q); }
            if (o.inPlace.test(e.bone)) (bodies[e.bone] = bodies[e.bone] || []).push(t);
            parts[e.name] = { bone: e.bone, slot: slot };
            return { name: e.name, positions: t, color: e.color, singlePart: true, bone: e.bone };
          });
          // MM_FLEXI_BODIES (above) lists the pieces that print in place, for tools/flexi/check-flexi.mjs
          Object.keys(box).forEach(function (n) { var b = box[n]; (n[0] === 'b' ? mid : slotMid)[n.slice(1)] = [(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, n[0] === 'b' ? b[5] : (b[2] + b[5]) / 2]; });
          function piv(j) { return [j.c[0] * k + off[0], j.c[1] * k + off[1], j.c[2] * k + off[2]]; }
          view = Object.assign({ off: off, k: k, parts: parts, mid: mid, slotMid: slotMid, eyeY: L.eye[1] * k + off[1] }, o.skeleton(L, piv, p));
          return out;
        }

        // While a slider is held the chick is built coarsely so it keeps up; letting go builds the real one.
        var dragging = false;
        function watchSliders(api) {
          document.addEventListener('pointerdown', function (e) { if (e.target && e.target.type === 'range') dragging = true; }, true);
          ['pointerup', 'pointercancel'].forEach(function (n) { window.addEventListener(n, function () { if (dragging) { dragging = false; api.rebuild(); } }, true); });
        }

        dress = dressTab({
          pet: o.pet, wardrobe: o.wardrobe, colors: COLORS, looks: o.looks, colorIndex: hue, extras: o.extras, shot: o.shot,
          picture: function (p) { return o.build(p, true).rig.entries; },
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
          hidden.push({ group: 'Wardrobe', tab: 'dress', key: w.id, label: w.label, unit: '', min: 0, max: w.items.length - 1, step: 1, value: 0, showIf: never });
          ['Color', 'Trim'].forEach(function (c) { hidden.push({ group: 'Wardrobe', tab: 'dress', key: w.id + c, label: w.label + ' ' + c.toLowerCase(), unit: '', min: -1, max: COLORS.length - 1, step: 1, value: -1, showIf: never }); });
        });
        o.paints.forEach(function (k) { hidden.push({ group: 'Wardrobe', tab: 'dress', key: k, label: k, unit: '', min: 0, max: COLORS.length - 1, step: 1, value: o.face[k], showIf: never }); });
        function boop(hit, inDress) {
          var info = view && view.parts[hit.meshName];
          if (!info) return;
          if (inDress && info.slot) dress.show(info.slot);
          Pet.play(o.boop(info.bone));
          Pet.burst(['heart'], info.bone, 5); Pet.bump(2); Pet.chirp([1800, 2400]);
        }
        dress.tab.onPick = function (hit) { boop(hit, true); };
        return {
          hidden: hidden, tab: dress.tab, view: function () { return view; }, meshes: function () { return cache; },
          fit: [dial(o.face, 'Fit', 'hatSize', 'Hat size', 80, 125, { tab: 'dress', showIf: function (p) { return p.hat > 0; } }),
            { group: 'Fit', tab: 'dress', key: 'hatTilt', label: 'Hat tilt', unit: '°', min: -25, max: 25, step: 1, value: 0, showIf: function (p) { return p.hat > 0 && p.hat !== 9; } },
            dial(o.face, 'Fit', 'holdSize', 'Held item size', 80, 125, { tab: 'dress', showIf: function (p) { return p.hold > 0; } })],
          build: function (p, api) {
            if (!state && document.addEventListener) watchSliders(api);
            react(p);
            cache = assemble(p);
            Pet.setRig(view);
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
