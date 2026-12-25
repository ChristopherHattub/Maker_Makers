      // =======================================================================
      // Organize v2 page (source: tools/organize-v2/page.js): tabletopPage() with the choices every organizer has, the name box and the example items.
      // =======================================================================
      // The room the model stands in: a wooden table with a round mat. stage.js calls this in place of its game table.
      function STAGE_SET(table, T) {
        function mat(c) { return new T.MeshStandardMaterial({ color: c, roughness: 0.92 }); }
        function disc(r0, r1, h, y, c) { var m = new T.Mesh(new T.CylinderGeometry(r0, r1, h, 96), mat(c)); m.position.y = y; table.add(m); }
        disc(54, 54.6, 1, -0.55, '#f3eee3'); disc(70, 68.5, 4, -3.05, '#cfa06d'); disc(68.5, 60, 4, -7.05, '#a97a4c');
        [57.5, 61.5, 65.6].forEach(function (r) { var m = new T.Mesh(new T.TorusGeometry(r, 0.12, 6, 120), mat('#b98a58')); m.rotation.x = Math.PI / 2; m.position.y = -1.05; table.add(m); });
      }
      var LOOK_BASE = {};
      function look(label, s, v) { var o = { label: label }; Object.defineProperty(o, 'values', { enumerable: true, get: function () { return Object.assign({}, LOOK_BASE, set(s), v); } }); return o; }
      // o: as for tabletopPage, plus name: the word in the name box ('' for none), flat: settings that show a surface well, noSkin, noRim, noSign
      function organizePage(o) {
        var P = o.parameters, on = function (k) { return function (p) { return p[k] > 0; }; };
        if (!o.noSkin) P.push(choice('Surface', 'skin', 'Surface', SKINS, 0), slider('Surface', 'deep', 'Pattern depth', ' mm', 0.4, 2.4, 0.1, 1.2, { showIf: on('skin') }), slider('Surface', 'size', 'Pattern size', ' x', 0.6, 2, 0.05, 1, { showIf: on('skin') }));
        if (!o.noRim) P.push(choice('Surface', 'rim', 'Rim', RIMS, 0));
        if (!o.noSign) P.push(choice('Name', 'sign', 'Name plate', PLATES, 0), choice('Name', 'font', 'Letters', FONT_NAMES, 1, { showIf: on('sign') }), slider('Name', 'signH', 'Letter height', ' mm', 6, 40, 1, 12, { showIf: on('sign') }));
        P.forEach(function (p) { if (o.start && o.start[p.key] !== undefined) p.value = o.start[p.key]; LOOK_BASE[p.key] = p.value; });
        var nv = nameValues(o.name || '');
        if (!o.noSign) for (var i = 0; i < NAME_LEN; i++) P.push({ group: 'Name', tab: 'styles', key: 't' + i, label: 'Letter ' + (i + 1), unit: '', min: 0, max: LETTER_CHARS.length + 1, step: 1, value: nv['t' + i], showIf: never });
        var small = o.flat || {}, cats = o.cats || [];
        if (!o.noSkin) cats.push({ key: 'skin', label: 'Surface', items: SKINS, with: Object.assign({}, small, { deep: 1.6 }), view: [28, 14] });
        if (!o.noRim) cats.push({ key: 'rim', label: 'Rim', items: RIMS, with: Object.assign({}, small), view: [28, 14] });
        if (!o.noSign) cats.push({ key: 'sign', label: 'Name plate', items: PLATES, with: Object.assign({}, small, o.signOn), view: [16, 10] }, { key: 'font', label: 'Letters', items: FONT_NAMES, with: Object.assign({ sign: 5 }, small, o.signOn), view: [10, 8], show: on('sign') });
        var cfg = tabletopPage(Object.assign({
          openGroups: ['Size'], idle: [], confetti: ['star', 'spark', 'leaf'], react: {}, paints: [['Main', 'cBody'], ['Trim', 'cTrim'], ['Inside', 'cIn']],
          own: function (p, k) { return { cBody: C.chalk, cTrim: C.oak, cIn: C.oat }[k]; }, tick: showThings
        }, o, { parameters: P, cats: cats }));
        var tab = cfg.tabs[0], mount = tab.mount, input = null, sync = null;
        tab.mount = function (box, api) {
          mount(box, api);
          var top = box.firstChild, b = document.createElement('button');
          b.type = 'button'; b.className = 'mm-btn';
          var say = function () { b.textContent = 'Example items: ' + (THINGS.on ? 'on' : 'off'); b.setAttribute('aria-pressed', String(THINGS.on)); };
          b.addEventListener('click', function () { THINGS.on = !THINGS.on; THINGS.key = null; say(); api.rebuild(); }); say(); top.appendChild(b);
          if (o.noSign) return;
          var w = document.createElement('label'); w.className = 'mm-org-name'; w.innerHTML = '<span class="mm-dress-label">Name on the plate</span>';
          input = document.createElement('input'); input.type = 'text'; input.maxLength = NAME_LEN; input.className = 'mm-org-input'; input.autocomplete = 'off'; input.spellcheck = false; input.value = readName(api.params);
          input.addEventListener('input', function () { var v = nameValues(input.value); if (input.value && !api.params.sign) v.sign = 1; api.setParams(v); });
          w.appendChild(input); top.parentNode.insertBefore(w, top.nextSibling);
          sync = function (p) { if (document.activeElement !== input && input.value !== readName(p)) input.value = readName(p); };
        };
        var later = cfg.buildLater; cfg.buildLater = function (p, api, done) { if (sync) sync(p); return later(p, api, done); };
        window.MM_THINGS = function (p, draft) { return o.build(p, draft).L; }; // both for tools/organize-v2/fit.mjs
        window.MM_PIECES = function (p) { return o.build(p, true).entries; };
        return cfg;
      }
      // ---- The example items on the stage ---- They follow the piece they lie in and are never exported.
      var THINGS = { on: true, key: null };
      function showThings(B, t, dt, rig) {
        var G = Stage.props(), T = Stage.env().THREE, L = rig.L.things || [];
        if (THINGS.key !== rig) {
          THINGS.key = rig;
          G.children.slice().forEach(function (m) { G.remove(m); m.geometry.dispose(); m.material.dispose(); });
          if (THINGS.on) L.forEach(function (o) {
            var d = drawable(o.tris), g = new T.BufferGeometry();
            g.setAttribute('position', new T.BufferAttribute(d.position, 3)); g.setAttribute('normal', new T.BufferAttribute(d.normal, 3)); g.setIndex(new T.BufferAttribute(d.index, 1));
            var m = new T.Mesh(g, new T.MeshStandardMaterial({ color: o.color, roughness: 0.6, transparent: !!o.glass, opacity: o.glass || 1 })); m.matrixAutoUpdate = false; m.userData.bone = o.bone || Object.keys(rig.box)[0]; G.add(m);
          });
        }
        G.children.forEach(function (m) { m.matrix.makeTranslation(rig.off[0], rig.off[1], rig.off[2]); if (B[m.userData.bone]) m.matrix.premultiply(B[m.userData.bone]); });
        return false;
      }
