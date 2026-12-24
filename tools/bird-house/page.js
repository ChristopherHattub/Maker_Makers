      // =======================================================================
      // The page (source: tools/bird-house/page.js): sliders, presets, build() and the print plates.
      // =======================================================================
      function param(group, key, label, unit, min, max, step, value, more) { var q = { group: group, key: key, label: label, unit: unit, min: min, max: max, step: step, value: value }; Object.keys(more || {}).forEach(function (k) { q[k] = more[k]; }); return q; }
      // Every option has picture cards, drawn from the real model at one scale. The slider under them is for sizes in between.
      function cards(key, list, scene) {
        return { cards: list.map(function (q) { return { value: q[0], label: q[1] }; }), cardPic: function (node, c) { waiting.push([key + c.value, node, Object.assign({ kind: 'option', key: key, value: c.value }, scene)]); } };
      }
      var waiting = []; // pictures are drawn when the tab is opened for the first time
      function drawWaiting() { waiting.splice(0).forEach(function (q) { Pics.want(q[0], q[1], q[2]); }); }
      function sample(o) { return function () { var a = addBlock('room', 1, 1, { skin: 'siding' }); addBit('hole_round', onWall(a, 0, 0, 0.44), { size: 90 }); if (!o || !o.open) addRoof('gable', 1, 1, { color: '#d9483f', turn: o && o.turn }); }; }
      function besideIt(p) { return partMesh(PART.bluebird).map(function (g) { return { pos: g.pos, nor: g.nor, color: g.c, at: [-28 + p.cell / 2 + 16, 0, 34] }; }); } // a bird of one size, to compare with
      function cross(value) { // a cut through a wall and the groove above it, with the gap drawn four times as wide
        var g = value * 4, at = function (x, y, z) { return [x, y, z]; };
        return [{ color: '#f59ab8', pos: concat([box(at, -13, 6, 0, -4 - g, 22, 12), box(at, 4 + g, 6, 0, 13, 22, 12), box(at, -13, 21, 0, 13, 30, 12)]) }, { color: '#7cc05f', pos: concat([box(at, -13, -12, 0, 13, 5, 12), box(at, -4, 4, 0, 4, 19, 12)]) }];
      }
      var SCALE = { from: [330, 230, 700], half: 66, at: [-24, 44, 4] };
      var PARAMS = [
        param('Starter houses', 'starter', 'Pick a house. It replaces yours', '', 0, STARTERS.length - 1, 1, 0, { options: STARTERS.map(function (s) { return s.name; }), cards: STARTERS.map(function (s, i) { return { value: i, label: s.name }; }),
          cardPic: function (node, c) { waiting.push(['start' + c.value, node, { kind: 'start', type: c.value, stay: 1 }]); }, onCard: function (c) { Game.begin(c.value); } }),
        param('Rooms and roofs', 'inside', 'Inside', '', 0, 1, 1, 0, Object.assign({ options: ['One big room', 'Separate rooms'] }, cards('inside', [[0, 'One big room'], [1, 'Separate rooms']], { floor: '#fff8e2', view: { from: [0, 700, 70], half: 62, cut: 22 }, make: function () { [['room', 1, 1], ['room', 2, 1], ['tower', 1, 0]].forEach(function (q) { addBlock(q[0], q[1], q[2], { skin: 'plain', color: '#4f86d9' }); }); } }))),
        param('Rooms and roofs', 'cell', 'Block size', ' mm', 48, 72, 1, UNIT, Object.assign({ fine: true }, cards('cell', [[48, 'Small'], [56, 'Standard'], [64, 'Large'], [72, 'Nest size']], { view: SCALE, make: sample(), more: besideIt }))),
        param('Rooms and roofs', 'height', 'Room height', ' mm', 52, 76, 1, 58, Object.assign({ fine: true }, cards('height', [[52, 'Low'], [58, 'Standard'], [67, 'Tall'], [76, 'Extra tall']], { view: SCALE, make: sample(), more: besideIt }))),
        param('Rooms and roofs', 'eave', 'Roof overhang', ' mm', 2, 14, 1, 7, Object.assign({ fine: true }, cards('eave', [[2, 'Trim'], [7, 'Standard'], [10, 'Wide'], [14, 'Extra wide']], { view: { from: [150, 90, 700], half: 58, at: [-28, 48, 0] }, make: sample() }))),
        param('Rooms and roofs', 'base', 'Garden plate', '', 0, 1, 1, 1, Object.assign({ options: ['Only if needed', 'Always'] }, cards('base', [[0, 'Only if needed'], [1, 'Always']], { view: { from: [330, 260, 700], half: 66, at: [-28, 38, 0] }, make: sample() }))),
        param('Print fit', 'wall', 'Wall thickness', ' mm', 3, 5, 0.2, 3, Object.assign({ fine: true }, cards('wall', [[3, 'Standard'], [4, 'Strong'], [5, 'Extra strong']], { floor: '#fff3c4', view: { from: [40, 700, 60], half: 17, at: [-10, 58, 14] }, make: function () { addBlock('room', 1, 1, { skin: 'plain', color: '#f59ab8' }); } }))),
        param('Print fit', 'fit', 'Click-together gap', ' mm', 0.15, 0.45, 0.05, 0.3, Object.assign({ fine: true, fineLabel: 'Exact (higher = looser)' }, cards('fit', [[0.15, 'Tight'], [0.3, 'Standard'], [0.45, 'Loose']], { view: { from: [170, 120, 700], half: 24 }, make: cross }))),
        param('Print fit', 'drain', 'Drain holes in the floor', '', 0, 1, 1, 1, Object.assign({ options: ['Off', 'On'] }, cards('drain', [[0, 'None'], [1, 'Drain holes']], { view: { from: [60, 660, 330], half: 42 }, make: function () { addBlock('room', 1, 1, { skin: 'plain', color: '#c79a6b' }); } })))
      ];
      var DEFAULTS = {}; PARAMS.forEach(function (q) { DEFAULTS[q.key] = q.value; });
      function presetFor(i) { var v = {}, s = STARTERS[i]; Object.keys(DEFAULTS).forEach(function (k) { v[k] = DEFAULTS[k]; }); v.starter = i; v.base = s.base; v.inside = s.inside || 0; return v; }

      var loaded = -1, plan = null, platePick = 0, bed = 0;
      function loadStarter(i) { clearAll(); STARTERS[i].make(); loaded = i; }
      function current(p) { // the plan for these settings, made once per change
        if (Math.round(p.starter) !== loaded) loadStarter(Math.round(p.starter));
        return assemble(p);
      }
      function meshOf(pos, nor) {
        var lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], i, k, idx = new Uint32Array(pos.length / 3);
        for (i = 0; i < pos.length; i += 3) { idx[i / 3] = i / 3; for (k = 0; k < 3; k++) { if (pos[i + k] < lo[k]) lo[k] = pos[i + k]; if (pos[i + k] > hi[k]) hi[k] = pos[i + k]; } }
        return { position: pos, normal: nor, index: idx, lo: lo, hi: hi, mid: [0, 1, 2].map(function (q) { return (lo[q] + hi[q]) / 2; }) };
      }
      function build(p, api) {
        T3 = api.THREE;
        plan = current(p);
        var out = [], names = {};
        plan.info = {};
        plan.pieces.forEach(function (pc) {
          pc.entries.forEach(function (e) {
            if (!e.pos.length) return;
            var id = e.pos.key || (e.pos.key = 'g' + (meshOf.n = (meshOf.n || 0) + 1));
            var m = memo('mesh' + id + pc.at.map(function (v) { return v.toFixed(3); }), function () { return meshOf(shifted(e.pos, pc.at[0], pc.at[1], pc.at[2]), e.nor || normalsOf(e.pos, 38)); });
            names[e.name] = labelFor(e, pc);
            plan.info[e.name] = { entry: e, piece: pc };
            out.push({ name: e.name, color: e.color, positions: m.position, mesh: m });
          });
        });
        forget();
        out.standing = true;
        cfg.partNames = names;
        Game.built(plan);
        return out;
      }
      function labelFor(e, pc) {
        if (e.bit) return (CUTS[e.bit.type] || PART[e.bit.type]).name;
        if (e.roof) return pc.name + (/_tiles$/.test(e.name) ? ' tiles' : /_trim$/.test(e.name) ? ' trim' : /_ends$/.test(e.name) ? ' ends' : '');
        if (e.reg) return BLOCKS[e.reg.kind].name + (/_cover$/.test(e.name) ? ' trim' : /_floor$/.test(e.name) ? ' floor' : /_tube$/.test(e.name) ? ' seed tube' : /_slope$/.test(e.name) ? ' seed slope' : '');
        return 'Garden';
      }

      // ---- print plates: every piece on its flat bottom, packed onto as many beds as it takes ----
      function layout(size) {
        var gap = 6, items = plan.pieces.map(function (pc) {
          var lo = [1e9, 1e9], hi = [-1e9, -1e9];
          pc.entries.forEach(function (e) { for (var i = 0; i < e.pos.length; i += 3) { if (e.pos[i] < lo[0]) lo[0] = e.pos[i]; if (e.pos[i] > hi[0]) hi[0] = e.pos[i]; if (e.pos[i + 2] < lo[1]) lo[1] = e.pos[i + 2]; if (e.pos[i + 2] > hi[1]) hi[1] = e.pos[i + 2]; } });
          return { pc: pc, lo: lo, w: hi[0] - lo[0], d: hi[1] - lo[1] };
        }).filter(function (q) { return q.w > 0; }).sort(function (a, b) { return b.d - a.d; });
        var plates = [], max = size - 8;
        items.forEach(function (it) {
          var i, spot = null;
          for (i = 0; i < plates.length && !spot; i++) spot = fits(plates[i], it, max, gap);
          if (!spot) { plates.push({ shelves: [], used: 0, items: [] }); spot = fits(plates[plates.length - 1], it, Math.max(max, it.w, it.d), gap); }
        });
        return plates;
      }
      function fits(pl, it, max, gap) {
        var i, s;
        for (i = 0; i < pl.shelves.length; i++) { s = pl.shelves[i]; if (s.w + gap + it.w <= max && it.d <= s.d + 0.01) { pl.items.push({ it: it, x: s.w + gap, z: s.z }); s.w += gap + it.w; return true; } }
        var z = pl.shelves.length ? pl.used + gap : 0;
        if (z + it.d > max || it.w > max) return false;
        pl.shelves.push({ z: z, d: it.d, w: it.w }); pl.used = z + it.d; pl.items.push({ it: it, x: 0, z: z });
        return true;
      }
      var plates = [], BEDS = [184, 256, 350];
      function bedSize() { return bed || 256; }
      function printMeshes(p, api) {
        T3 = api.THREE;
        if (!plan) build(p, api);
        plates = layout(bedSize());
        var out = [], x0 = 0, list = platePick > 0 && platePick <= plates.length ? [plates[platePick - 1]] : plates;
        list.forEach(function (pl) {
          var w = 0; pl.shelves.forEach(function (s) { w = Math.max(w, s.w); });
          pl.items.forEach(function (q) { q.it.pc.entries.forEach(function (e) { out.push({ name: e.name, piece: q.it.pc.id, positions: shifted(e.pos, x0 + q.x - q.it.lo[0], 0, q.z - q.it.lo[1]) }); }); });
          x0 += w + 14;
        });
        return out;
      }

      function printPanel(box, api) { // which plate, and how big the bed is
        function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; if (tag === 'button') n.type = 'button'; return n; }
        var beds = el('div', 'mm-chips'), chips = el('div', 'mm-chips'), note = el('p', 'mm-note');
        box.appendChild(el('p', 'mm-note', 'The house prints as pieces that stand flat on the bed and click together, with no supports. Export what you see: everything at once, or one plate at a time.'));
        box.appendChild(el('b', '', 'Bed size')); box.appendChild(beds); box.appendChild(el('b', '', 'Plates')); box.appendChild(chips); box.appendChild(note);
        function chip(row, label, on, pick) { var b = el('button', 'mm-chip', label); b.setAttribute('aria-pressed', String(on)); b.addEventListener('click', pick); row.appendChild(b); }
        function show() { api.rebuild(); draw(); setTimeout(function () { api.centerCamera('iso'); }, 90); }
        function names(items) { var n = {}; items.forEach(function (q) { var k = q.it.pc.name.toLowerCase(); n[k] = (n[k] || 0) + 1; }); return Object.keys(n).map(function (k) { return n[k] > 1 ? n[k] + ' x ' + k : k; }).join(', '); }
        function draw() {
          if (!plan) return;
          var list = layout(bedSize()), k;
          if (platePick > list.length) platePick = 0;
          beds.innerHTML = ''; chips.innerHTML = '';
          [['A1 mini, 180 mm', 184], ['P1, X1, A1, 256 mm', 256], ['350 mm', 350]].forEach(function (q) { chip(beds, q[0], bedSize() === q[1], function () { bed = q[1]; platePick = 0; show(); }); });
          chip(chips, 'All ' + plan.pieces.length + ' pieces', !platePick, function () { platePick = 0; show(); });
          for (k = 1; k <= list.length && list.length > 1; k++) (function (n) { chip(chips, 'Plate ' + n, platePick === n, function () { platePick = n; show(); }); })(k);
          var big = list.filter(function (pl) { return pl.items.some(function (q) { return q.it.w > bedSize() || q.it.pc.id && q.it.d > bedSize(); }); }).length;
          note.textContent = (platePick ? 'On this plate: ' + names(list[platePick - 1].items) + '.' : list.length > 1 ? 'Needs ' + list.length + ' plates.' : 'Fits on one plate.') + (big ? ' One piece is wider than this bed: make the blocks smaller or pick a bigger bed.' : '') + ' Outdoors, PETG or ASA lasts longer than PLA.';
        }
        document.addEventListener('click', function (e) { if (e.target && e.target.id === 'mm-tab-print') draw(); }, true);
        setTimeout(draw, 0);
      }

      var cfg = window.MM_GENERATOR = {
        code: 'MM-123', category: 'GARDEN // BUILDER', title: 'Bird House', fileName: 'Bird_House',
        palette: COLORS.map(function (c) { return { name: c[0], color: c[1] }; }),
        partNames: {}, parameters: PARAMS, presets: STARTERS.map(function (s, i) { return { label: s.name, values: presetFor(i) }; }).slice(0, -1),
        build: build, printMeshes: printMeshes, printPanel: printPanel, easyDraw: true, customStage: true, tabsFirst: true, hidePresets: true, openGroups: ['Starter houses', 'Rooms and roofs', 'Print fit'], tabs: [Game.tab], coloredTabs: ['build'], minFrame: 150,
        onPaint: Game.paint, embedState: Game.state,
        onStage: function (env) {
          Stage.setup(env); Game.onStage(env);
          document.getElementById('mm-tab-model').addEventListener('click', function () { setTimeout(drawWaiting, 30); });
        },
        onFrame: function () { var t = document.getElementById('mm-tab-build'); Game.setActive(!t || t.getAttribute('aria-selected') === 'true'); return Stage.tick(); }
      };
