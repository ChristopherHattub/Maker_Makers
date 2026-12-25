      // The whole track in the engine's axes, one mesh per colour (Color tool, Workshop).
      function scaled(S, k) { return k ? { pos: Float32Array.from(S.pos, function (v, i) { return v * k[i % 3]; }), nor: S.nor, idx: S.idx } : S; }
      function assembled() {
        var M = {}, order = [], normal = {}, idx = {};
        function add(kind, id, x, y, z, a, src, k) {
          src = src || (kind === 'part' ? PARTS : PROPS)[id].mesh; var c = Math.cos(a * DEG), s = Math.sin(a * DEG);
          Object.keys(src).forEach(function (role) {
            var S = scaled(shade(src[role]), k), base, i, p, n;
            if (!M[role]) { M[role] = []; normal[role] = []; idx[role] = []; order.push(role); }
            p = M[role]; n = normal[role]; base = p.length / 3;
            for (i = 0; i < S.pos.length; i += 3) { p.push(x + c * S.pos[i] - s * S.pos[i + 1], z + S.pos[i + 2], -(y + s * S.pos[i] + c * S.pos[i + 1])); n.push(c * S.nor[i] - s * S.nor[i + 1], S.nor[i + 2], -(s * S.nor[i] + c * S.nor[i + 1])); }
            for (i = 0; i < S.idx.length; i++) idx[role].push(S.idx[i] + base);
          });
        }
        items.forEach(function (it) {
          PIECES[it.id].parts.forEach(function (q) { var w = toWorld(it, q[1], q[2], q[3]); add('part', q[0], w[0], w[1], w[2], q[4] + it.r * 90); });
          propsOf(it).forEach(function (q) { var w = placeOf(it, q.slot); add('prop', q.id, w.x, w.y, w.z, w.a); });
        });
        if (tileCar) { // the homepage picture only: a racer, drawn large, on its way into the loop
          var K = CARS.comet, car = { red: K.mesh.body };
          Object.keys(K.mesh).forEach(function (r) { if (r !== 'body') car[r] = K.mesh[r]; });
          add('', '', 48, 0, 4.4, 0, car, [1.45, 1.45, 1.45]);
          K.wheels.forEach(function (w) { [1, -1].forEach(function (s) { add('', '', 48 + w[0] * 1.45, w[1] * 1.45 * s, 4.4 + w[2] * 1.45, s < 0 ? 180 : 0, K.wheel, [w[2] * 1.45, w[3] * 1.45, w[2] * 1.45]); }); });
        }
        towers(items).forEach(function (t) { add('part', 'tower' + t.n, t.x, t.y, 0, t.a); });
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
      var PRINTS = Object.keys(PARTS).map(function (k) { return ['part', k]; }).concat(Object.keys(PROPS).map(function (k) { return ['prop', k]; }));

      window.MM_GENERATOR = {
        code: 'MM-202',
        category: 'TOYS // RACETRACKS',
        title: 'Racetrack Builder',
        fileName: 'Racetrack',
        sculpt: false,
        customStage: true,
        easyDraw: true,
        hideModelTab: true,
        hidePresets: true,
        minFrame: 200,
        palette: [['Asphalt', '#3b4460'], ['Race Orange', '#ff6b2c'], ['Cream', '#fff4e2'], ['Teal', '#19a7c9'], ['Cherry Red', '#e23b3b'], ['Sunny Yellow', '#ffc53a'], ['Grass Green', '#3fae5a'], ['Midnight', '#23283a']].map(function (p) { return { name: p[0], color: p[1] }; }),
        partNames: ROLE_NAMES,
        parameters: [],
        presets: PRINTS.map(function (p, i) { return { label: (p[0] === 'part' ? PARTS : PROPS)[p[1]].name, values: { part: i } }; }), // for the checks only
        tabs: [{ id: 'build', label: 'Build', hint: '', mount: mount }],
        onStage: onStage,
        onFrame: onFrame,
        onPaint: function (part, color) { look.colors[part.kind] = color; recolor(); save(); return true; },
        onClearPaint: function () { look.colors = {}; recolor(); save(); API.rebuild(); },
        printMeshes: function () { var q = pickedPart(); return layOut(q.kind, q.id); },
        printPanel: printPanel,
        onTab: function (tab) { if (tab === 'print') fillKit(); },
        embedState: { get: function () { return { items: JSON.parse(snapshot()), look: look, part: chosen }; }, set: function (v) { if (!v || !v.items) return; restore(v.items); if (v.part) chosen = v.part; if (v.look) look = v.look; repaintKey(); if (S3 && ui.over) after(false); } },
        testApi: { READY: READY, PIECES: PIECES, PARTS: PARTS, PROPS: PROPS, readyMade: readyMade, surprise: surprise, decorate: decorate, connect: connect, whyNot: whyNot, propOk: propOk, propsOf: propsOf, ends: ends, openEnds: openEnds, walk: walk, endMap: endMap, pieceAt: pieceAt, put: put, route: route, towers: towers, kit: kit, layOut: layOut, buildCourse: buildCourse, newCar: newCar, think: think, drive: drive, wrapS: wrapS, sampleAt: sampleAt, STATS: CAR_STATS, PRINTS: PRINTS, newTrack: newTrack, snapshot: snapshot, restore: restore, items: function () { return items; }, step: function (dt) { gameFrame(dt); }, state: function () { return { racing: racing, game: G, active: active, sel: sel, armed: armed, marks: marks, input: input, S3: S3, route: ui.route }; } },
        build: function (params) {
          if (!T) { var p = PRINTS[Math.round(params.part || 0)]; return layOut(p[0], p[1]); } // the checks look at the printed parts
          return assembled();
        }
      };
