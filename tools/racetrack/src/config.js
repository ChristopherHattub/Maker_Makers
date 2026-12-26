      // The whole track in the engine's axes, one mesh per colour (Color tool, Workshop).
      function scaled(S, k) { return k ? { pos: Float32Array.from(S.pos, function (v, i) { return v * k[i % 3]; }), nor: S.nor, idx: S.idx } : S; }
      function layout() { // every part and prop where it lies on the table: [kind, id, x, y, z, turn]
        var L = [], M = endMap(items);
        items.forEach(function (it) {
          partsOf(it, M).forEach(function (q) { var w = toWorld(it, q[1], q[2], q[3]); L.push(['part', q[0], w[0], w[1], w[2], q[4] + it.r * 90]); });
          propsOf(it).forEach(function (q) { var w = placeOf(it, q.slot); L.push(['prop', q.id, w.x, w.y, w.z, w.a]); });
        });
        towers(items).forEach(function (t) { t.parts.forEach(function (q) { var w = spot(t, 0, q[1]); L.push(['part', q[0], w[0], w[1], q[2], t.a + q[3]]); }); });
        return L;
      }
      function assembled() {
        var M = {}, order = [], normal = {}, idx = {};
        function add(kind, id, x, y, z, a, src, k) {
          src = src || meshesOf(kind, id); var c = Math.cos(a * DEG), s = Math.sin(a * DEG);
          Object.keys(src).forEach(function (role) {
            var S = scaled(shade(src[role]), k), base, i, p, n;
            if (!M[role]) { M[role] = []; normal[role] = []; idx[role] = []; order.push(role); }
            p = M[role]; n = normal[role]; base = p.length / 3;
            for (i = 0; i < S.pos.length; i += 3) { p.push(x + c * S.pos[i] - s * S.pos[i + 1], z + S.pos[i + 2], -(y + s * S.pos[i] + c * S.pos[i + 1])); n.push(c * S.nor[i] - s * S.nor[i + 1], S.nor[i + 2], -(s * S.nor[i] + c * S.nor[i + 1])); }
            for (i = 0; i < S.idx.length; i++) idx[role].push(S.idx[i] + base);
          });
        }
        layout().forEach(function (q) { add.apply(null, q); });
        if (tileCar) { // the homepage picture only: a racer, drawn large, on its way into the loop
          var K = CARS.comet, body = meshesOf('car', 'comet'), wheel = meshesOf('wheel', 'comet'), car = { red: body.body };
          Object.keys(body).forEach(function (r) { if (r !== 'body') car[r] = body[r]; });
          add('', '', 48, 0, 4.4, 0, car, [1.45, 1.45, 1.45]);
          K.wheels.forEach(function (w) { [1, -1].forEach(function (s) { add('', '', 48 + w[0] * 1.45, w[1] * 1.45 * s, 4.4 + w[2] * 1.45, s < 0 ? 180 : 0, wheel, [w[2] * 1.45, w[3] * 1.45, w[2] * 1.45]); }); });
        }
        return order.map(function (role) {
          var P = new Float32Array(M[role]), I = new Uint32Array(idx[role]), lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity], i, tri = null;
          for (i = 0; i < P.length; i++) { lo[i % 3] = Math.min(lo[i % 3], P[i]); hi[i % 3] = Math.max(hi[i % 3], P[i]); }
          var e = { name: role, color: colorOf(role), mesh: { position: P, normal: new Float32Array(normal[role]), index: I, lo: lo, hi: hi, mid: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2] } };
          Object.defineProperty(e, 'positions', { enumerable: true, get: function () { if (!tri) { tri = new Float32Array(I.length * 3); for (var k = 0; k < I.length; k++) for (var q = 0; q < 3; q++) tri[k * 3 + q] = P[I[k] * 3 + q]; } return tri; } });
          return e;
        });
      }

      // The track starts as you left it. ?start=<id> opens a ready-made one (homepage pictures); so does the Workshop, which has no table.
      var tileCar = false;
      newTrack();
      (function () {
        var q = typeof location === 'undefined' ? '' : String(location.search || ''), m = /[?&]start=(\w+)/.exec(q), id = m ? m[1] : /[?&]embed=workshop\b/.test(q) ? 'ring' : '';
        if (!id || !readyMade(id)) { if (typeof localStorage === 'undefined' || !load()) newTrack(); }
        repaintKey(); route();
        tileCar = id === 'tile';
      })();
      // every printable part, for the checks (check-mesh.mjs, scripts/ci)
      var laid = ''; // the part on the print bed
      function checkOptions(id) { return { bedGap: /^bank/.test(id) ? 11 : id !== 'tunnel' && PROPS[id] && PROPS[id].kind === 'over' ? 2 : 0 }; }
      var PRINTS = Object.keys(PARTS).map(function (k) { return ['part', k]; }).concat(Object.keys(PROPS).map(function (k) { return ['prop', k]; }));

      // little drawings for the Parametric tab (80 x 80)
      function laneArt(n) { var w = 14 * n + 8, x = 40 - w / 2, s = '<rect x="' + x + '" y="8" width="' + w + '" height="64" rx="2" fill="#3b4460"/><path d="M' + (x + 2) + ' 8v64M' + (x + w - 2) + ' 8v64" stroke="#ff6b2c" stroke-width="4" stroke-dasharray="11 11"/><path d="M' + (x + 2) + ' 19v53M' + (x + w - 2) + ' 19v53" stroke="#fff4e2" stroke-width="4" stroke-dasharray="11 11"/>', i; for (i = 1; i < n; i++) s += '<path d="M' + (x + 4 + 14 * i) + ' 12v58" stroke="#f4f7ff" stroke-width="1.600" stroke-dasharray="8 7"/>'; return s; }
      function railArt(h) { return '<rect x="8" y="50" width="64" height="7" fill="#3b4460"/><rect x="8" y="' + (51 - h) + '" width="7" height="' + h + '" rx="2" fill="#ff6b2c"/><rect x="65" y="' + (51 - h) + '" width="7" height="' + h + '" rx="2" fill="#ff6b2c"/><path d="M8 62h64" stroke="#19a7c9" stroke-width="3"/>'; }
      function legArt(w) { return '<rect x="6" y="18" width="68" height="7" fill="#3b4460"/><path d="M8 16h64" stroke="#ff6b2c" stroke-width="4"/><rect x="' + (22 - w / 2) + '" y="25" width="' + w + '" height="42" fill="#19a7c9"/><rect x="' + (58 - w / 2) + '" y="25" width="' + w + '" height="42" fill="#19a7c9"/><path d="M' + (20 - w / 2) + ' 67h' + (w + 4) + 'M' + (56 - w / 2) + ' 67h' + (w + 4) + '" stroke="#0e7f9b" stroke-width="4"/>'; }

      window.MM_GENERATOR = {
        code: 'MM-202',
        category: 'TOYS // RACETRACKS',
        title: 'Racetrack Builder',
        fileName: 'Racetrack',
        sculpt: false,
        customStage: true,
        easyDraw: true,
        tabsFirst: true,
        modelTitle: 'Track options',
        openGroups: ['Road', 'Bridges and joints'],
        hidePresets: true,
        minFrame: 200, keepView: false,
        palette: [['Asphalt', '#3b4460'], ['Race Orange', '#ff6b2c'], ['Cream', '#fff4e2'], ['Teal', '#19a7c9'], ['Cherry Red', '#e23b3b'], ['Sunny Yellow', '#ffc53a'], ['Grass Green', '#3fae5a'], ['Midnight', '#23283a']].map(function (p) { return { name: p[0], color: p[1] }; }),
        partNames: ROLE_NAMES,
        parameters: [
          { group: 'Road', key: 'lanes', label: 'Lanes', min: 1, max: 4, step: 1, value: 2, tiles: true, cols: 4, choices: [1, 2, 3, 4].map(function (n) { return { label: n === 1 ? '1 lane' : n + ' lanes', value: n, svg: laneArt(n) }; }) },
          { group: 'Road', key: 'rails', label: 'Side rails', min: 0, max: 2, step: 1, value: 1, tiles: true, cols: 3, choices: [['Low', 4], ['Normal', 9], ['High', 17]].map(function (r) { return { label: r[0], svg: railArt(r[1]) }; }) },
          { group: 'Road', key: 'lines', label: 'Road lines', min: 0, max: 1, step: 1, value: 1, options: ['Off', 'On'] },
          { group: 'Bridges and joints', key: 'legs', label: 'Bridge legs', min: 0, max: 2, step: 1, value: 1, tiles: true, cols: 3, choices: [['Slim', 6], ['Normal', 9], ['Strong', 15]].map(function (r) { return { label: r[0], svg: legArt(r[1]) }; }) },
          { group: 'Bridges and joints', key: 'fit', label: 'Joint fit', min: 0, max: 2, step: 1, value: 1, options: ['Snug', 'Normal', 'Loose'] }
        ],
        presets: PRINTS.map(function (p, i) { return { label: (p[0] === 'part' ? PARTS : PROPS)[p[1]].name, values: { part: i } }; }), // for the checks only
        tabs: [{ id: 'build', label: 'Build', hint: '', mount: mount }],
        onStage: onStage,
        onFrame: onFrame,
        onPaint: function (part, color) { look.colors[part.kind] = color; recolor(); save(); return true; },
        onClearPaint: function () { look.colors = {}; recolor(); save(); API.rebuild(); },
        printMeshes: function (params) { var q = pickedPart(), p = !T && PRINTS[Math.round(params.part || 0)] || [q.kind, q.id]; laid = p[1]; return layOut(p[0], p[1]); }, // (the checks look at every part)
        // small pockets just above the bed, held on every side: the puzzle pockets of a banked curve, and the slot beside a gate's foot
        get printCheckOptions() { return checkOptions(laid); },
        printPanel: printPanel,
        onTab: function (tab) { if (tab === 'print') fillKit(); },
        embedState: { get: function () { return { items: JSON.parse(snapshot()), look: look, part: chosen, opt: cleanOpt(opt) }; }, set: function (v) { if (!v || !v.items) return; restore(v.items); if (v.part) chosen = v.part; if (v.look) look = v.look; if (v.opt && API) { savedOpt = cleanOpt(v.opt); useSaved(); } repaintKey(); if (S3 && ui.over) after(false); } },
        testApi: { checkOptions: checkOptions, READY: READY, PIECES: function () { return PIECES; }, PARTS: function () { return PARTS; }, PROPS: PROPS, opt: opt, useKit: useKit, edge: function () { return EDGE; }, canMake: canMake, meshOfShape: meshOfShape, layout: layout, setOptions: function (o) { Object.assign(opt, o); legK = [0.75, 1, 1.5][opt.legs]; reshape(); }, readyMade: readyMade, surprise: surprise, decorate: decorate, connect: connect, whyNot: whyNot, propOk: propOk, propsOf: propsOf, slotsFor: slotsFor, ends: ends, openEnds: openEnds, walk: walk, endMap: endMap, pieceAt: pieceAt, put: put, route: route, towers: towers, kit: kit, layOut: layOut, buildCourse: buildCourse, newCar: newCar, think: think, drive: drive, wrapS: wrapS, sampleAt: sampleAt, STATS: CAR_STATS, PRINTS: PRINTS, newTrack: newTrack, snapshot: snapshot, restore: restore, items: function () { return items; }, step: function (dt) { gameFrame(dt); }, state: function () { return { racing: racing, game: G, active: active, sel: sel, armed: armed, marks: marks, input: input, S3: S3, route: ui.route }; } },
        build: function (params) {
          if (!T) { var p = PRINTS[Math.round(params.part || 0)]; return layOut(p[0], p[1]); } // the checks look at the printed parts
          takeOptions(params);
          return assembled();
        }
      };
