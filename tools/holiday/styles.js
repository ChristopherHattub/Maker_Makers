      // =======================================================================
      // Holiday kit, Styles tab (source: tools/holiday/styles.js): the first tab, a page of picture cards for every look and every choice.
      // It uses the Styles tab of the tabletop kit (tools/tabletop-v2/style-tab.js); everything it changes is a normal parameter,
      // so presets, the Workshop and the print check see it. Pictures come from assets/style-cards/<page>.webp (tools/holiday/cards.mjs).
      // cfg.styles = { cats: [{ key: parameter with options, label, view: [turn, tilt], only: RegExp of the pieces to show }], view, hint }
      // =======================================================================
      var COLORS = HOLIDAY_COLORS;
      function mesh3(positions) { // plain triangles of a flat model as a mesh with flat normals
        var n = positions.length, nor = new Float32Array(n), idx = new Uint32Array(n / 3), i;
        for (i = 0; i < n; i += 9) {
          var ux = positions[i + 3] - positions[i], uy = positions[i + 4] - positions[i + 1], uz = positions[i + 5] - positions[i + 2], wx = positions[i + 6] - positions[i], wy = positions[i + 7] - positions[i + 1], wz = positions[i + 8] - positions[i + 2];
          var x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx, l = Math.hypot(x, y, z) || 1;
          for (var c = 0; c < 3; c++) { nor[i + c * 3] = x / l; nor[i + c * 3 + 1] = y / l; nor[i + c * 3 + 2] = z / l; }
        }
        for (i = 0; i < idx.length; i++) idx[i] = i;
        return { position: positions, normal: nor, index: idx };
      }
      function holidayStyles(cfg, build, flat, texts) {
        var S = cfg.styles, params = cfg.parameters, defaults = {}, byKey = {};
        params.forEach(function (q) { defaults[q.key] = q.value; byKey[q.key] = q; });
        (texts || []).forEach(function (t) { defaults[t.key] = t.value; });
        var cats = S.cats.map(function (c) {
          var q = byKey[c.key];
          return { key: c.key, label: c.label || q.label, items: q.options, view: c.view, only: c.only, show: q.showIf };
        });
        var style = styleTab({
          looks: cfg.presets, cats: cats, paints: [], hint: S.hint || 'Pick a look, then fine-tune it in Parametric', view: S.view || (flat ? [0, 58] : [28, 22]), sheet: '../assets/style-cards/' + PAGE + '.webp',
          base: function () { return Object.assign({}, defaults); },
          picture: function (p, got) {
            var here = function () {
              var q = Object.assign({}, p), made;
              if (flat) { var F = new Flat(THREE); build(q, F); made = F.done(); return { entries: made.map(function (e) { return { name: e.name, color: e.color, mesh: mesh3(e.positions) }; }) }; }
              made = pack(build(q, true), q, true);
              made.entries.forEach(function (e) { e.mesh = weldedMesh(e.tris, made.k, made.off); });
              return made;
            };
            if (!got) return here();
            setTimeout(function () { got(here()); }, 0);
          },
          surprise: function () {
            var v = {};
            cats.forEach(function (c) { v[c.key] = Math.floor(Math.random() * c.items.length); });
            return v;
          }
        });
        cfg.tabs = [style.tab]; cfg.tabsFirst = true; cfg.coloredTabs = ['styles'];
        window.MM_STYLE_CARDS = style.cards; // for tools/holiday/cards.mjs
      }
