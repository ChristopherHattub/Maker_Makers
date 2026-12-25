      // =======================================================================
      // Shoe shop (source: tools/shoe-v2/shop.js): a round shop podium, the first view and prints of two or four.
      // =======================================================================
      var STAGE_SET = function (table, T) {
        function add(r0, r1, h, y, c) { var m = new T.Mesh(new T.CylinderGeometry(r0, r1, h, 128), new T.MeshStandardMaterial({ color: c, roughness: 0.85 })); m.position.y = y; table.add(m); return m; }
        add(62, 62, 3, -1.5, '#fff6ea'); add(66, 66, 4, -5, '#ff9fb6'); add(74, 74, 5, -9.5, '#fff6ea'); add(80, 78, 6, -15, '#7ccfc0');
        for (var i = 0; i < 30; i++) { var a = i / 30 * TAU, b = new T.Mesh(new T.SphereGeometry(1.7, 14, 10), new T.MeshStandardMaterial({ color: ['#ffd24d', '#ffffff'][i % 2], roughness: 0.6 })); b.position.set(70 * Math.cos(a), -6.6, 70 * Math.sin(a)); table.add(b); }
      };
      // The front view a little from the side, so that a piece shows how thick it is.
      var shopYaw = 14, turnView = function (deg) { // turns the camera round the model when a page wants to be seen from another side
        var e = Stage.env(), c = e.camera.position, o = e.controls.target, a = (deg - shopYaw) * TAU / 360, x = c.x - o.x, z = c.z - o.z;
        if (deg === shopYaw) return;
        shopYaw = deg; c.set(o.x + x * Math.cos(a) - z * Math.sin(a), c.y, o.z + x * Math.sin(a) + z * Math.cos(a)); e.controls.update();
      };
      (function () {
        var was = Stage.frame;
        Stage.frame = function () {
          var r = was.apply(null, arguments), e = Stage.env();
          if (!e || !Stage.live()) return r;
          var c = e.camera.position, o = e.controls.target, d = c.z - o.z, a = shopYaw * TAU / 360;
          if (Math.abs(c.x - o.x) > 1e-6 || d < 1) return r;
          c.set(o.x - d * Math.sin(a), c.y, o.z + d * Math.cos(a)); e.controls.update();
          return true;
        };
      })();
      function copies(cfg, count, gap) { // prints a pair or more: the whole plate again, beside itself
        var was = cfg.printMeshes;
        cfg.printMeshes = function (p, api, built) {
          var l = was(p, api, built), n = count(p), b = reachOf(l.map(function (e) { return e.positions; })), W = b[3] - b[0] + gap, D = b[5] - b[2] + gap, across = n > 1 && W < D ? n > 2 ? 2 : n : n > 2 ? 2 : 1, out = [];
          for (var i = 0; i < n; i++) l.forEach(function (e) { out.push({ name: e.name + (i ? ' ' + (i + 1) : ''), positions: i ? shift(e.positions, [(i % across) * W, 0, Math.floor(i / across) * D]) : e.positions }); });
          return out;
        };
        return cfg;
      }
