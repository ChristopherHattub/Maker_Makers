      // =======================================================================
      // Holiday kit, page side (source: tools/holiday/page.js): fills in the generator config and builds in the background (see mesher.js).
      // =======================================================================
      function sizeParam(v) { return { group: 'Size', key: 'size', label: 'Size', unit: '%', min: 50, max: 200, step: 5, value: v || 100 }; }
      function opt(group, key, label, options, value, showIf) { var q = { group: group, key: key, label: label, unit: '', min: 0, max: options.length - 1, step: 1, value: value || 0, options: options }; if (showIf) q.showIf = showIf; return q; }
      function num(group, key, label, min, max, value, unit, step, showIf) { var q = { group: group, key: key, label: label, unit: unit === undefined ? '%' : unit, min: min, max: max, step: step || (unit === undefined ? 5 : 1), value: value }; if (showIf) q.showIf = showIf; return q; }
      // Presets name only what differs from the defaults.
      function looks(params, list) {
        return list.map(function (l) { var v = {}; params.forEach(function (q) { v[q.key] = q.value; }); return { label: l[0], values: Object.assign(v, l[1]) }; });
      }
      var HOLIDAY_COLORS = [['Snow White', '#ffffff'], ['Cream', '#fdf1d6'], ['Sunny Yellow', '#ffd23f'], ['Pumpkin', '#f28c28'], ['Berry Red', '#d7263d'], ['Candy Pink', '#ff8fc0'], ['Lavender', '#b79cf0'], ['Grape', '#6d3fb0'],
        ['Sky Blue', '#7cc7f5'], ['Royal Blue', '#2f5bd8'], ['Mint', '#8fe0c0'], ['Leaf Green', '#3f9b4e'], ['Caramel', '#c98a45'], ['Chocolate', '#6b4226'], ['Silver', '#b8bec9'], ['Midnight', '#20242e']];
      function holidayPage(cfg, build) {
        cfg.palette = cfg.palette || HOLIDAY_COLORS.map(function (c) { return { name: c[0], color: c[1] }; });
        cfg.presets = looks(cfg.parameters, cfg.presets);
        cfg.easyDraw = true;
        if (cfg.styles) holidayStyles(cfg, build, false);
        function show(r) {
          var out = r.entries.map(function (e) { var n = { name: e.name, color: e.color, singlePart: true }; if (e.positions) n.positions = e.positions; else { n.mesh = e.mesh; lazyPositions(n); } return n; });
          out.standing = true;
          return out;
        }
        cfg.build = function (p) { return show(pack(build(p, false), p, false)); };
        var fine = null, rough = null, later = null, api0 = null, seq = 0, shown = { seq: 0, key: '', draft: true }, dragging = false;
        function got(r) {
          if (r.seq < shown.seq || (r.seq === shown.seq && !shown.draft)) return;
          shown = { seq: r.seq, key: JSON.stringify(r.p), draft: r.draft };
          later(show(r), r.seq === seq && !r.draft);
        }
        function failed() { if (fine || rough) { fine = rough = null; shown.draft = true; api0.rebuild(); } }
        cfg.buildLater = function (p, api, done) {
          if (!api0) {
            api0 = api; fine = builder(build, got, failed); rough = fine && builder(build, got, failed);
            document.addEventListener('pointerdown', function (e) { if (e.target && e.target.type === 'range') dragging = true; }, true);
            ['pointerup', 'pointercancel'].forEach(function (n) { window.addEventListener(n, function () { if (dragging) { dragging = false; api.rebuild(); } }, true); });
          }
          later = done;
          var key = JSON.stringify(p);
          if (!fine || !rough || (key === shown.key && !shown.draft)) return false;
          var q = { seq: ++seq, p: JSON.parse(key), draft: false };
          if (!dragging) fine.ask(q);
          rough.ask(Object.assign({}, q, { draft: true }));
          return true;
        };
        window.MM_GENERATOR = cfg;
      }
      // Flat models: built straight away, without a worker. cfg.texts = [{ key, label, value, max, hint }] become boxes in the Parametric tab and
      // live in the parameters, so presets and the Workshop carry them; cfg.phrases are one-tap messages for the box last used.
      function flatPage(cfg, build) {
        cfg.palette = cfg.palette || HOLIDAY_COLORS.map(function (c) { return { name: c[0], color: c[1] }; });
        cfg.presets = looks(cfg.parameters, cfg.presets);
        var texts = cfg.texts || [], boxes = {}, last = texts.length ? texts[0].key : '';
        cfg.presets.forEach(function (q) { texts.forEach(function (t) { if (q.values[t.key] === undefined) q.values[t.key] = t.value; }); });
        cfg.creaseShading = 40; // flat faces stay flat
        if (cfg.styles) holidayStyles(cfg, build, true, texts);
        cfg.onStage = function (s) { // start looking down on the plate, so the words can be read
          var t = s.controls.target, d = s.camera.position.distanceTo(t) * 0.96;
          s.camera.position.set(t.x + d * 0.1, t.y + d * 0.84, t.z + d * 0.53);
          s.camera.lookAt(t);
          s.controls.update();
        };
        cfg.build = function (p, api) {
          texts.forEach(function (t) { if (p[t.key] === undefined) p[t.key] = t.value; var b = boxes[t.key]; if (b && b !== document.activeElement) b.value = p[t.key]; });
          var F = new Flat(api.THREE);
          build(p, F);
          return F.done();
        };
        function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }
        if (!texts.length) return void (window.MM_GENERATOR = cfg);
        cfg.extrasTitle = 'Your words';
        cfg.openGroups = ['Your words'];
        cfg.mount = function (box, api) {
          texts.forEach(function (t) {
            var input = el('input'), wrap = el('div', 'mm-slider'), head = el('div', 'mm-slider-head'), label = el('label', '', t.label);
            input.type = 'text'; input.maxLength = t.max || 30; input.autocomplete = 'off'; input.spellcheck = false; input.id = 'mm-text-' + t.key; label.htmlFor = input.id;
            if (api.params[t.key] === undefined) api.params[t.key] = t.value;
            input.value = api.params[t.key]; input.placeholder = t.hint || '';
            input.addEventListener('input', function () { api.params[t.key] = input.value; api.rebuild(); });
            input.addEventListener('focus', function () { last = t.key; });
            head.appendChild(label); wrap.appendChild(head); wrap.appendChild(input); box.appendChild(wrap); boxes[t.key] = input;
          });
          box.appendChild(el('p', 'mm-note', 'Type <3 for a heart. The words shrink and wrap to fit.'));
          if (cfg.phrases) {
            box.appendChild(el('h3', 'mm-group-title', 'Quick words'));
            var row = el('div', 'mm-chips');
            cfg.phrases.forEach(function (q) { var b = el('button', 'mm-chip', q); b.type = 'button'; b.addEventListener('click', function () { api.params[last] = q; boxes[last].value = q; api.rebuild(); }); row.appendChild(b); });
            box.appendChild(row);
          }
        };
        window.MM_GENERATOR = cfg;
      }
      function fontParam(v, showIf) { return opt('Text', 'font', 'Font', FONT_NAMES, v || 0, showIf); }
