      // =======================================================================
      // Prop Maker page (source: tools/props/page.js). ?item=<id> opens it with one prop; in the Workshop (?embed=workshop&item=<id>) only that prop's
      // controls are shown.
      // =======================================================================
      var ASKED = typeof location !== 'undefined' && (/[?&]item=([\w-]+)/.exec(location.search) || [])[1], PROP_LOCK = typeof location !== 'undefined' && /[?&]embed=workshop\b/.test(location.search) && ITEM_AT[ASKED] !== undefined;
      var STAGE_SET = function (table, T) { // a little prop shop: a round wooden stage with a rug and brass bulbs
        function add(g, c, y, r) { var m = new T.Mesh(g, new T.MeshStandardMaterial({ color: c, roughness: r || 0.9 })); m.position.y = y; table.add(m); return m; }
        add(new T.CylinderGeometry(70, 70, 4, 128), '#c98f5a', -2.3); add(new T.CylinderGeometry(74, 74, 3, 128), '#f3c969', -5.6, 0.5); add(new T.CylinderGeometry(72, 66, 8, 128), '#8c4a5e', -11);
        for (var i = -7; i <= 7; i++) add(new T.BoxGeometry(2 * Math.sqrt(70 * 70 - i * i * 84), 0.06, 0.34), '#a87043', -0.3).position.z = i * 9.17;
        [[48, '#fff3de', -0.26], [45, '#d9566f', -0.2], [40.5, '#fff3de', -0.14], [39, '#e8788c', -0.08]].forEach(function (r) { add(new T.CylinderGeometry(r[0], r[0], 0.1, 96), r[1], r[2]); });
        for (i = 0; i < 26; i++) { var a = i / 26 * TAU, b = add(new T.SphereGeometry(1.6, 14, 10), i % 2 ? '#fff2c4' : '#ffd76a', -5.6, 0.4); b.position.x = 74 * Math.sin(a); b.position.z = 74 * Math.cos(a); }
      };
      function named(it, values) { var v = {}; Object.keys(values || {}).forEach(function (k) { v[k.length === 2 && k.charAt(0) === 'c' && /[ABC]/.test(k.charAt(1)) || k === 'size' ? k : it.id + '_' + k] = values[k]; }); return v; }
      var PARAMS = [choice('Item', 'item', 'Item', ITEMS.map(function (i) { return i.name; }), ASKED && ITEM_AT[ASKED] !== undefined ? ITEM_AT[ASKED] : 0), slider('Size', 'size', 'Overall size', '%', 40, 300, 5, 100)], PRESETS = [];
      ITEMS.forEach(function (it, n) {
        function mine(show) { return function (p) { return Math.round(p.item) === n && (!show || !!show(settings(it, p))); }; }
        Object.keys(it.slide).forEach(function (k) { var d = it.slide[k]; PARAMS.push(slider('Shape', it.id + '_' + k, d[0], d[1], d[2], d[3], d[4], d[5], { showIf: mine(d[6]) })); });
        Object.keys(it.pick).forEach(function (k) { var d = it.pick[k]; PARAMS.push(choice('Options', it.id + '_' + k, d[0], d[1], d[2] || 0, { showIf: mine(d[3]) })); });
        PRESETS.push({ label: it.name, values: { item: n } });
        it.looks.forEach(function (l) { PRESETS.push({ label: it.name + ': ' + l[0], values: Object.assign({ item: n }, named(it, l[1])) }); });
      });
      function surprise() { // new options for the prop that is shown
        var it = itemOf(Stage.live() ? window.MM_PROP.params : { item: 0 }), v = {};
        Object.keys(it.pick).forEach(function (k) { v[k] = Math.floor(Math.random() * it.pick[k][1].length); });
        Object.keys(it.slide).forEach(function (k) { var d = it.slide[k], q = (d[5] + (Math.random() - 0.5) * (d[3] - d[2]) * 0.5); v[k] = clamp(Math.round(q / d[4]) * d[4], d[2], d[3]); });
        PAINT.forEach(function (c) { v[c] = Math.random() < 0.6 ? -1 : Math.floor(Math.random() * COLORS.length); });
        return named(it, v);
      }
      window.MM_GENERATOR = (function () {
        var kinds = { Food: ['heart', 'star'], Hats: ['star', 'spark'], Adventure: ['spark', 'star'], Nature: ['leaf', 'spark'], Gadgets: ['spark', 'star'], Sports: ['star', 'spark'], Vehicles: ['spark', 'star'] };
        var cfg = tabletopPage({
          build: buildProp, code: 'MM-203', category: 'TOYS // PROPS', title: 'Prop Maker', fileName: 'prop', plate: true, minFrame: 60, table: 1.5, tilt: 24, far: 4.2, jump: 0.45, view: [26, 20],
          hint: 'Tap the item to play with it', parameters: PARAMS, looks: [], presets: PRESETS, cats: [], paints: [['Main', 'cA'], ['Second', 'cB'], ['Third', 'cC']], ownColours: true,
          own: function () { return -1; }, react: { item: ['pop', null, ['star', 'spark']] }, idle: ['wobble', 'swell'], openGroups: ['Size', 'Shape'],
          tap: function (b) { var it = itemOf(window.MM_PROP.params); Stage.play(pickOne(['wobble', 'spin', 'hop', 'swell']), [b]); Stage.burst(kinds[it.set] || ['star'], b, 6); Stage.knock([520, 660]); return true; },
          extra: { embedPrint: true, printPose: true, partNames: {}, printActive: function (p) { return !!itemOf(p).lays; } },
          tick: function (B, t, dt, rig) { window.MM_PROP = { params: rig.p }; }
        });
        window.MM_PROP = { params: { item: PARAMS[0].value } };
        return cfg;
      })();
