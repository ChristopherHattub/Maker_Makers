      // =======================================================================
      // Page kit (source: tools/tabletop-v2/page-kit.js): puts a generator page together from its shapes, looks and reactions.
      // =======================================================================
      function pickOne(l) { return l[Math.floor(Math.random() * l.length)]; }
      function never() { return false; }
      function slider(group, key, label, unit, min, max, step, value, extra) { return Object.assign({ group: group, key: key, label: label, unit: unit, min: min, max: max, step: step, value: value }, extra); }
      function choice(group, key, label, options, value, extra) { return Object.assign({ group: group, key: key, label: label, unit: '', min: 0, max: options.length - 1, step: 1, value: value || 0, options: options }, extra); }
      // o: { build, code, category, title, fileName, defaultColor, partNames, parameters, presets: extra ones, looks, cats, paints, own, view, hint, minFrame, openGroups,
      //   react: { setting: [move, bones (RegExp or function(params)), sprites, order] }, idle: moves, tap(bone, api, view), tick: Stage.onTick handler,
      //   plate: true when the print layout differs (L.print from build), pieces: true to print check each of them on its own fine grid, surprise(): values, table: size factor, ownColours: true when the page shows its colours itself, styled(style tab): called once, tilt: degrees the front view looks down, far: how far away it then starts at least, in largest sizes of the model, extra: more config fields }
      function tabletopPage(o) {
        var state = null, pending = [], view = null, cache = null, defaults = {}, style, started = null, dragging = false;
        // Every option list gets picture cards in the Styles tab (the ones without a hand-made entry in o.cats are added here) and leaves the Parametric tab, which keeps only the sliders.
        var cats = o.cats.slice(), carded = {};
        cats.forEach(function (c) { carded[c.key] = true; });
        o.parameters.forEach(function (p) { if (p.options && !carded[p.key]) { carded[p.key] = true; cats.push({ key: p.key, label: p.label, items: p.options, show: p.showIf }); } });
        var shaped = o.parameters.map(function (p) { if (!carded[p.key]) return p; return Object.assign({}, p, { showIf: never }); });
        var params = shaped.concat(o.paints.map(function (c) { return { group: 'Colors', tab: 'styles', key: c[1], label: c[0], unit: '', min: -1, max: COLORS.length - 1, step: 1, value: -1, showIf: never }; }));
        params.forEach(function (p) { defaults[p.key] = p.value; });
        function bonesOf(which) { var l = Object.keys(view.box); if (typeof which === 'function') which = which(state); return which ? l.filter(function (b) { return which.test(b); }) : l; }
        function react(p) { // edits never move the model: the reactions wait until the visitor has stopped editing
          var old = state;
          state = Object.assign({}, p);
          if (!old || !Stage.live()) return;
          var changed = Object.keys(state).filter(function (k) { return state[k] !== old[k]; });
          if (!changed.length) return;
          changed.forEach(function (k) { if (pending.indexOf(k) < 0) pending.push(k); });
          Stage.editing(settled);
        }
        function settled() {
          var keys = pending; pending = [];
          if (dragging) { pending = keys; Stage.editing(settled); return; }
          if (!keys.length || !view) return;
          if (keys.length > 2) { Stage.play('party', bonesOf(), 0.05); Stage.burst(o.confetti || ['star', 'd20', 'spark'], bonesOf()[0], 16); Stage.knock([520, 620, 780]); return; }
          keys.forEach(function (k) {
            var r = o.react[k] || (/^c[A-Z]/.test(k) ? ['swell', null, ['spark']] : ['hop']), b = bonesOf(r[1]);
            if (!b.length) b = bonesOf();
            Stage.play(r[0], b, r[3]);
            if (r[2]) Stage.burst(r[2], b[0], 7);
            Stage.knock([420 + Math.random() * 120]);
          });
        }
        function adopt(r) { // takes a packed model as the shown one and returns the engine's mesh list
          var box = {}, bone = {}, all = [BIG, BIG, BIG, -BIG, -BIG, -BIG];
          function note(b, q) { for (var c = 0; c < 3; c++) { b[c] = Math.min(b[c], q[c]); b[c + 3] = Math.max(b[c + 3], q[c + 3]); } }
          var out = r.entries.map(function (e) {
            note(box[e.bone] || (box[e.bone] = [BIG, BIG, BIG, -BIG, -BIG, -BIG]), e.box); note(all, e.box); bone[e.name] = e.bone;
            return lazyPositions({ name: e.name, color: e.color, singlePart: true, bone: e.bone, mesh: e.mesh || placedMesh(e.tris, r.off) });
          });
          out.standing = true;
          var reach = Math.hypot(Math.max(-all[0], all[3]), Math.max(-all[2], all[5]));
          view = { box: box, bone: bone, all: all, off: r.off, L: r.L, p: r.p, span: Math.max(all[3] - all[0], all[4] - all[1], all[5] - all[2]) * (o.jump || 0.6), table: Math.max(reach * (o.table || 1.25), 24), idle: o.idle, tilt: o.tilt, far: o.far };
          Stage.setRig(view);
          react(r.p);
          return cache = out;
        }
        // In the browser two background builders do the work: one makes the finished model, the other quick rough ones while a slider is held.
        var asked0 = 0, slow = 0, fine = null, rough = null, later = null, seq = 0, shown = { seq: 0, key: '', draft: true };
        var asking = '', paintKeys = o.paints.map(function (c) { return c[1]; });
        function probe(p) { // colour rows of pieces this model does not have are hidden
          var v = Object.assign({}, p); paintKeys.forEach(function (k) { delete v[k]; });
          var key = JSON.stringify(v);
          if (!rough || !paintKeys.length || key === asking || dragging) return;
          asking = key; rough.ask({ probe: paintKeys, key: key, p: p });
        }
        function got(r) {
          if (r.used) { if (r.key === asking) style.used(r.used); return; }
          if (!r.draft && r.seq === seq) slow = performance.now() - asked0; // models that take long show a rough one first
          if (r.seq < shown.seq || (r.seq === shown.seq && !shown.draft)) return; // something newer or better is on screen
          shown = { seq: r.seq, key: JSON.stringify(r.p), draft: r.draft };
          later(adopt(r), r.seq === seq && !r.draft);
          if (r.seq === seq && !r.draft) probe(r.p);
        }
        function failed() { if (fine || rough) { fine = rough = null; shown.draft = true; started.rebuild(); } } // from now on it is built on the page
        function buildLater(p, api, done) {
          if (!started) {
            started = api; fine = builder(o.build, got, failed); rough = fine && builder(o.build, got, failed);
            document.addEventListener('pointerdown', function (e) { if (e.target && e.target.type === 'range') dragging = true; }, true);
            ['pointerup', 'pointercancel'].forEach(function (n) { window.addEventListener(n, function () { if (dragging) { dragging = false; api.rebuild(); } }, true); });
          }
          later = done;
          var key = JSON.stringify(p);
          if (!fine || !rough || (key === shown.key && !shown.draft)) return false;
          var q = { seq: ++seq, p: JSON.parse(key), draft: false };
          style.sync();
          if (!dragging) { asked0 = performance.now(); }
          if (dragging || !shown.seq || slow > 1300) rough.ask(Object.assign({}, q, { draft: true }));
          if (!dragging) fine.ask(q);
          return true;
        }
        function build(p) { // on the page itself: for the check scripts, for browsers without workers and for an export that cannot wait
          var key = JSON.stringify(p);
          if (cache && key === shown.key && !shown.draft) return cache;
          shown = { seq: ++seq, key: key, draft: false };
          var r = pack(o.build(p, false)); r.p = Object.assign({}, p);
          adopt(r); style.sync();
          return cache;
        }
        var drawer = null, asked = null; // the builder for pictures that are not on the sheet
        style = styleTab({
          looks: o.looks, cats: cats, paints: o.ownColours ? [] : o.paints, own: o.own, hint: o.hint, view: o.view, lookOnly: o.lookOnly, cardColors: o.cardColors, sheet: '../assets/style-cards/' + PAGE + '.webp',
          base: function () { return Object.assign({}, defaults); },
          picture: function (p, got) { // without got: at once and in full detail, for the sheet
            var here = function (draft) { var r = pack(o.build(p, draft)); r.entries.forEach(function (e) { e.mesh = placedMesh(e.tris, r.off); }); return r; };
            if (!got) return here(false);
            asked = { n: asked ? asked.n + 1 : 1, got: got, here: here };
            if (drawer === null) drawer = builder(o.build, function (r) { if (r.seq === asked.n) asked.got(r); }, function () { drawer = false; asked.got(asked.here(true)); }) || false;
            if (drawer) drawer.ask({ seq: asked.n, p: p, draft: true }); else got(here(true));
          },
          surprise: function () {
            var v = {};
            cats.forEach(function (c) { v[c.key] = Math.floor(Math.random() * c.items.length); });
            o.paints.forEach(function (c) { v[c[1]] = Math.random() < 0.5 ? -1 : Math.floor(Math.random() * COLORS.length); });
            return Object.assign(v, o.surprise ? o.surprise(v) : {});
          }
        });
        function tap(hit, api) {
          var b = view && view.bone[hit.meshName];
          if (!b) return;
          if (o.tap && o.tap(b, api, view, hit) === true) return;
          Stage.play('hop', [b]); Stage.burst(['star'], b, 5); Stage.knock([520]);
        }
        style.tab.onPick = tap;
        if (o.styled) o.styled(style);
        if (o.tick) Stage.onTick(o.tick);
        if (o.hold) o.hold(function (on) { if (dragging === on) return; dragging = on; if (!on && started) started.rebuild(); }); // for a page with a drag of its own: rough models while it lasts
        window.MM_STYLE_CARDS = style.cards; // for tools/tabletop-v2/cards.mjs
        var cfg = {
          code: o.code, category: o.category, title: o.title, fileName: o.fileName, printerLink: '../index.html#map-screen', customStage: true, easyDraw: true, minFrame: o.minFrame || 90, coloredTabs: ['styles'], tabsFirst: true, modelSecond: true, hidePresets: true,
          defaultColor: o.defaultColor || COLORS[0][1], palette: COLORS.map(function (c) { return { name: c[0], color: c[1] }; }), partNames: o.partNames, parameters: params, creaseShading: 38,
          presets: [{ label: 'Default', values: defaults }].concat(o.presets || [], o.looks.map(function (l) { return { label: l.label, values: l.values }; })),
          tabs: [style.tab], build: build, buildLater: buildLater, onStage: Stage.start, onFrame: Stage.frame, onPick: tap,
          onPaint: function (part) { var b = view && view.bone[part.kind]; if (b) { pending.push('c'); Stage.editing(function () { pending = []; Stage.play('swell', [b]); Stage.burst(['spark'], b, 6); Stage.knock([600]); }); } }
        };
        var groups = [];
        params.forEach(function (p) { if (!p.tab && p.showIf !== never && groups.indexOf(p.group) < 0) groups.push(p.group); });
        cfg.openGroups = (o.openGroups || []).filter(function (g) { return groups.indexOf(g) >= 0; });
        if (!cfg.openGroups.length) cfg.openGroups = groups.slice(0, 1);
        if (o.plate) cfg.printMeshes = function (p, api, built) { // every piece the way it lies on the bed
          var list = cache || built, to = view.L.print, off = view.off;
          return list.filter(function (e) { return to[e.bone] !== null; }).map(function (e) { // null: left out of this print
            var m = to[e.bone] || [[0, 0, 0]], t = e.positions.slice();
            for (var i = 0; i < t.length; i += 3) { t[i] -= off[0]; t[i + 1] -= off[1]; t[i + 2] -= off[2]; } // back to build() coordinates
            return Object.assign({ name: e.name, positions: shift(t, m[0], m[1], m[2], m[3]) }, o.pieces && { piece: e.bone });
          });
        };
        return Object.assign(cfg, o.extra);
      }
