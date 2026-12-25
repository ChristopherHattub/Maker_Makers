      // =======================================================================
      // Loadouts (source: tools/item-clicker/loadout.js): which fidget pieces sit where. Every clicker remembers its own.
      // =======================================================================
      // Starters: [kind, x, y, direction in degrees] looks from (x, y) towards the side; [kind, x, y] stands on the face.
      var STARTERS = {
        avocado: [['dial', 0, 0, 90], ['dial', 0, 0, 270], ['dial', 0, 24, 0], ['roller', 0, -3.5, 330]],
        burger: [['gear', 0, 0, 180], ['joystick', 0, 0, 0], ['loop', 0, 0, 90]],
        donut: [['spinner', 0, 0, 0], ['flower', 0, 0, 180], ['bubbles', 0, 0, 270]],
        cupcake: [['flower', 0, -24, 0], ['dial', 0, -24, 180], ['bubbles', 0, -27]],
        icecream: [['slider', 0, 0, 180], ['ridges', 0, -31], ['loop', 0, 0, 90]],
        softserve: [['spinner', 0, -4, 180], ['dial', 0, -4, 0], ['loop', 0, 0, 270]],
        egg: [['slider', 0, 0, 270], ['bolt', 0, 0, 0], ['bubbles', -18, 18]],
        maki: [['roller', 0, 0, 180], ['roller', 0, 0, 0], ['ridges', 0, 0, 270]],
        strawberry: [['joystick', 0, 0, 190], ['gear', 0, 0, 350], ['loop', 0, 0, 270]],
        pizza: [['bolt', 0, 26, 180], ['gear', 0, 26, 0], ['bubbles', 0, -27]],
        mushroom: [['dial', 0, -28, 270], ['gear', 0, 0, 180], ['bubbles', 0, -27]],
        paw: [['flower', 0, -4, 195], ['spinner', 0, -4, 345], ['ridges', 0, 0, 270]]
      };
      var LOAD = {}, lastId = 0;
      function sideAt(D, x, y, deg) { // the point on the side seen from (x, y) in a direction, and which way the side faces there
        var a = deg / 360 * TAU, c = Math.cos(a), s = Math.sin(a), t = 0, d;
        while (t < 90 && (d = D.out(x + c * t, y + s * t)) < -0.05) t += Math.max(-d * 0.7, 0.05);
        var p = [x + c * t, y + s * t, 9], n = normalAt(D.smooth, p[0] - c, p[1] - s, 11);
        return { p: p, n: [n[0], n[1], 0] };
      }
      function put2(D, k, spot, turn) { var S = seat(D, { k: k, p: spot.p, n: spot.n, turn: turn }); return S; }
      function starter(D) {
        return STARTERS[D.item.id].map(function (q) {
          var s = q.length > 3 ? sideAt(D, q[1], q[2], q[3]) : { p: [q[1], q[2], TOP], n: [0, 0, 1] };
          return { id: ++lastId, k: q[0], p: s.p, n: s.n, turn: q[0] === 'roller' ? 90 : 0 };
        });
      }
      function pieces(D) { return LOAD[D.item.id] || (LOAD[D.item.id] = starter(D)); }
      function spots(D) { // places worth trying: all round the side, along long items, and on the face
        var l = [], i, j;
        [0, D.lo[1] * 0.55, D.hi[1] * 0.55].forEach(function (y) { for (i = 0; i < 24; i++) if (D.out(0, y) < 0) l.push(sideAt(D, 0, y, i * 15)); });
        for (i = 0; i < 12; i++) for (j = 0; j < 3; j++) { var r = [24, 30, 38][j], a = i * TAU / 12; l.push({ p: [r * Math.cos(a), r * Math.sin(a), TOP], n: [0, 0, 1], top: true }); }
        for (j = 24; j < 56; j += 4) l.push({ p: [0, j, TOP], n: [0, 0, 1], top: true }, { p: [0, -j, TOP], n: [0, 0, 1], top: true });
        return l;
      }
      function room(D, k, others, turn) { // every free place for a piece, the one farthest from the others first
        var side = /roller|slider|bolt|loop/.test(k), l = [];
        spots(D).forEach(function (q) {
          var S = put2(D, k, q, turn);
          if (fits(D, S, others)) return;
          var far = others.reduce(function (m, O) { return Math.min(m, Math.hypot(O.o[0] - S.o[0], O.o[1] - S.o[1], O.o[2] - S.o[2])); }, 60);
          l.push([far + (q.top ? (side ? -20 : 6) : 0) - S.o[1] * 0.02, S]);
        });
        return l.sort(function (a, b) { return b[0] - a[0]; }).map(function (q) { return q[1]; });
      }
      function randomLoadout(D, n) {
        var set = [], out = [], tries = 0;
        while (out.length < n && tries++ < n * 3) {
          var k = KINDS[Math.floor(Math.random() * KINDS.length)].id, turn = k === 'roller' ? 90 : 0, l = room(D, k, set, turn);
          if (!l.length || out.some(function (q) { return q.k === k; })) continue;
          var S = l[Math.floor(Math.random() * Math.min(l.length, 6))];
          set.push(S); out.push({ id: ++lastId, k: k, p: S.o, n: S.n, turn: turn });
        }
        return out;
      }
