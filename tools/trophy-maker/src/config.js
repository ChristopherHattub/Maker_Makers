      // ?start=<look id> opens with a ready-made trophy (the homepage pictures use it), and so does the Workshop, which has no table to build on.
      (function () {
        var q = typeof location === 'undefined' ? '' : String(location.search || ''), m = /[?&]start=([\w-]+)/.exec(q), id = m ? m[1] : /[?&]embed=workshop\b/.test(q) ? 'grand' : '';
        LOOKS.forEach(function (l) { if (l.id === id) l.make(); });
      })();

      window.MM_GENERATOR = {
        code: 'MM-165',
        category: 'AWARDS // TROPHIES',
        title: 'Trophy Maker',
        fileName: 'Trophy',
        sculpt: false,
        minFrame: 140, keepView: false,
        customStage: true,
        easyDraw: true,
        hideModelTab: true,
        palette: Object.keys(FINISH).map(function (k) { return { name: FINISH[k].label, color: FINISH[k].color }; }),
        partNames: Object.keys(FINISH).reduce(function (o, k) { o[k] = FINISH[k].label; return o; }, {}),
        parameters: [],
        presets: LOOKS.map(function (l, i) { return { label: l.label, values: { look: i } }; }), // for the checks; the Build tab shows its own cards
        hidePresets: true,
        tabs: [{ id: 'build', label: 'Build', hint: 'Drag empty space to look around', mount: mount }],
        onStage: onStage,
        onFrame: onFrame,
        embedState: { get: function () { return { items: JSON.parse(snapshot()) }; }, set: function (v) { if (v && v.items) { restore(JSON.stringify(v.items)); if (S3) { sync(); after(); } } } },
        // for the checks (check-mesh, sweep.mjs, looks.mjs)
        testSetup: function (params) { LOOKS[params.look || 0].make(); },
        testApi: { LOOKS: LOOKS, PARTS: PARTS, autoPlace: autoPlace, build: build, check: check, make: make, size: size, settle: settle, remove: remove, items: function () { return items; }, clear: function () { items = []; } },
        build: function () {
          return build().map(function (m) {
            var e = { name: m.name, color: m.color, positions: m.positions };
            if (T) { // ready-shaded surface for the Color and Print tabs: one paintable part per finish
              var s = smooth(m.P, m.I, splitCorners(m.P, m.I, 33)), lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity], i, k;
              for (i = 0; i < m.P.length; i += 3) for (k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], m.P[i + k]); hi[k] = Math.max(hi[k], m.P[i + k]); }
              e.mesh = { position: s.pos, normal: s.nor, index: s.idx, lo: lo, hi: hi, mid: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2] };
            }
            return e;
          });
        }
      };
