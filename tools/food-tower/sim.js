      // =======================================================================
      // Physics (Rapier, vendor/rapier). The plate top is y = 0. Lengths are millimetres here and PS times smaller in the solver.
      // Every food is a rigid body. Once a food rests it gets sticky (strong damping) so odd leaning piles can hold, and foods
      // further down than `loose` are set solid, which keeps tall towers steady and fast.
      // =======================================================================
      var SINK = 0.55, PS = 0.05, PLATE_R = 36, TABLE_Y = -11;
      var LEVELS = [
        { name: 'Easy', loose: 2, grip: 1.8, stick: 16, splat: 0.15, swing: 0.8, tilt: 0.08, assist: 0.6 },
        { name: 'Normal', loose: 4, grip: 1.4, stick: 11, splat: 0.3, swing: 1, tilt: 0.2, assist: 0.35 },
        { name: 'Wobbly', loose: 7, grip: 1, stick: 5, splat: 0.6, swing: 1.3, tilt: 0.45, assist: 0 }
      ];
      function Sim(R, level) {
        var L = LEVELS[level] || LEVELS[1], world = new R.World({ x: 0, y: -34, z: 0 }), self = this, H = 1 / 120, acc = 0;
        world.timestep = H; world.numSolverIterations = 8;
        var ground = world.createRigidBody(R.RigidBodyDesc.fixed());
        world.createCollider(R.ColliderDesc.cylinder(5.5 * PS, PLATE_R * PS).setTranslation(0, -5.5 * PS, 0).setFriction(1.1), ground);
        world.createCollider(R.ColliderDesc.cuboid(40, 1, 40).setTranslation(0, TABLE_Y * PS - 1, 0).setFriction(0.8), ground);
        self.list = []; self.lost = []; self.world = world;
        self.add = function (item, p, q, v, spin) {
          var b = world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(p[0] * PS, p[1] * PS, p[2] * PS).setRotation({ x: q[0], y: q[1], z: q[2], w: q[3] })
            .setLinvel(v ? v[0] * PS : 0, v ? v[1] * PS : 0, v ? v[2] * PS : 0).setAngvel({ x: spin ? spin[0] : 0, y: spin ? spin[1] : 0, z: spin ? spin[2] : 0 }).setCcdEnabled(true).setAngularDamping(0.6).setLinearDamping(0.05));
          item.body.forEach(function (d) {
            var s = d.s.map(function (n) { return n * PS; }), C = R.ColliderDesc, k, c = d.c;
            if (d.t === 'b') k = C.cuboid(s[0], s[1], s[2]); else if (d.t === 'c') k = C.cylinder(s[1], s[0]); else if (d.t === 'x') k = C.cylinder(s[1], s[0]).setRotation({ x: 0, y: 0, z: Math.SQRT1_2, w: Math.SQRT1_2 }); else if (d.t === 'o') k = C.ball(s[0]);
            else { var e = sub(d.b, d.a), l = Math.hypot(e[0], e[1], e[2]), u = unit(e), ax = [u[2], 0, -u[0]], w = 1 + u[1], n = Math.hypot(ax[0], ax[2], w); c = add(d.a, e, 0.5); k = C.capsule(l / 2 * PS, s[0]).setRotation({ x: ax[0] / n, y: 0, z: ax[2] / n, w: w / n }); }
            world.createCollider(k.setTranslation(c[0] * PS, c[1] * PS, c[2] * PS).setFriction(L.grip).setRestitution(0).setDensity(1), b);
          });
          var o = { item: item, body: b, calm: 0, age: 0, fixed: false, touched: false };
          self.list.push(o); return o;
        };
        // Aim help: a food let go close to the middle of the one on top is pulled part of the way there.
        self.aim = function (x, z) {
          var o = null, best = -1e9; self.list.forEach(function (e) { if (e.touched) { var y = self.span(e)[1]; if (y > best) { best = y; o = e; } } });
          var c = o ? self.pose(o).p : [0, 0, 0], d = Math.hypot(x - c[0], z - c[2]), a = d < 16 ? L.assist : 0; return [x + (c[0] - x) * a, z + (c[2] - z) * a, d, c[0], c[2]];
        };
        self.pose = function (o) { var t = o.body.translation(), r = o.body.rotation(); return { p: [t.x / PS, t.y / PS, t.z / PS], q: [r.x, r.y, r.z, r.w] }; };
        self.speed = function (o) { if (o.fixed) return 0; var v = o.body.linvel(), w = o.body.angvel(); return Math.hypot(v.x, v.y, v.z) + 0.7 * Math.hypot(w.x, w.y, w.z); };
        function touching(o) { var hit = false; for (var i = 0; i < o.body.numColliders() && !hit; i++) world.contactPairsWith(o.body.collider(i), function (c) { if (!hit) world.contactPair(o.body.collider(i), c, function (m) { if (m.numContacts() > 0) hit = true; }); }); return hit; }
        // Lowest and highest point of a food as it lies.
        self.span = function (o) { var s = self.pose(o), lo = 1e9, hi = -1e9; o.item.pts.forEach(function (p) { var y = rot(s.q, p)[1] + s.p[1]; if (y < lo) lo = y; if (y > hi) hi = y; }); return [lo, hi]; };
        self.top = function () { var t = 0; self.list.forEach(function (o) { if (o.touched) t = Math.max(t, o.topY === undefined || !o.fixed ? (o.topY = self.span(o)[1]) : o.topY); }); return t; };
        self.remove = function (o) { world.removeRigidBody(o.body); self.list.splice(self.list.indexOf(o), 1); };
        self.step = function (dt) {
          acc = Math.min(acc + dt, 0.1);
          while (acc >= H) {
            acc -= H; world.step();
            for (var i = self.list.length - 1; i >= 0; i--) {
              var o = self.list[i]; if (o.fixed) continue;
              var s = self.speed(o), y = o.body.translation().y / PS;
              o.age += H;
              if (!o.touched && touching(o)) { // a soft landing: food splats instead of bouncing
                o.touched = true; var v = o.body.linvel(), w = o.body.angvel();
                o.body.setLinvel({ x: v.x * L.splat, y: v.y * 0.4, z: v.z * L.splat }, true); o.body.setAngvel({ x: w.x * 0.4, y: w.y * 0.4, z: w.z * 0.4 }, true);
              }
              o.calm = s < 0.5 ? o.calm + H : 0;
              // sticky while slow, loose once it really slides or falls
              var damp = o.touched && s < 4 ? L.stick * (1 - s / 4.4) : 0;
              o.body.setLinearDamping(0.05 + damp * 0.6); o.body.setAngularDamping(0.6 + damp);
              if (y < -2 || (o.calm > 0.2 && self.span(o)[0] < -6)) { o.last = self.pose(o); self.remove(o); self.lost.push(o); }
            }
          }
        };
        self.calm = function () { return self.list.every(function (o) { return o.fixed || (o.touched && o.calm > 0.22); }); };
        self.settle = function () { // set solid whatever lies deep enough
          self.list.forEach(function (o, i) { if (!o.fixed && i < self.list.length - L.loose && o.calm > 0.2) { o.fixed = true; o.topY = self.span(o)[1]; o.body.setBodyType(R.RigidBodyType.Fixed, false); } });
        };
        self.sweep = function () { self.list.slice().forEach(function (o) { if (!o.fixed && (!o.touched || self.span(o)[0] < -6)) self.remove(o); }); }; // end of a round: clears whatever is in the air or on the table
        self.save = function () { return self.list.filter(function (o) { return o.touched; }).map(function (o) { var s = self.pose(o), f = function (n) { return function (v) { return Math.round(v * n) / n; }; }; return { k: o.item.kind, s: o.item.seed, p: s.p.map(f(100)), q: s.q.map(f(10000)) }; }); };
        self.free = function () { world.free(); };
      }
      var STEADY = ['pancake', 'toast', 'waffle', 'cookie', 'patty', 'tomato', 'donut', 'melon', 'avocado', 'cheese']; // the first two foods
      // The next food: a weighted random pick that avoids repeats, with a random turn and sometimes a tilt.
      function nextFood(rnd, tag, level, last, n) {
        var pool = KINDS.filter(function (k) { return k !== last && (!tag || FOODS[k].tag.indexOf(tag) >= 0) && (n > 1 || STEADY.indexOf(k) >= 0); }), sum = 0, i, k = pool[0];
        pool.forEach(function (n) { sum += FOODS[n].w; });
        var t = rnd() * sum; for (i = 0; i < pool.length; i++) { t -= FOODS[pool[i]].w; if (t <= 0) { k = pool[i]; break; } }
        var F = FOODS[k], q = qAxis(0, 1, 0, rnd() * TAU), L = LEVELS[level];
        if (F.tip || (F.side && rnd() < L.tilt * 0.6)) q = qMul(q, qAxis(1, 0, 0, Math.PI / 2));
        if (rnd() < L.tilt) { var a = rnd() * TAU; q = qMul(qAxis(Math.cos(a), 0, Math.sin(a), (0.08 + rnd() * 0.32)), q); }
        return { item: makeItem(k, 1 + Math.floor(rnd() * 9999)), q: q };
      }
      function qAxis(x, y, z, a) { var s = Math.sin(a / 2); return [x * s, y * s, z * s, Math.cos(a / 2)]; }
      function qMul(a, b) { return [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]]; }

      // Plays by itself (tools/food-tower/play.mjs): used for the sample stacks and for tests.
      function autoPlay(R, o) {
        var rnd = rng(o.seed), sim = new Sim(R, o.level === undefined ? 1 : o.level), last = '', n, lives = o.lives || 3, log = [], c = [0, 0];
        for (n = 0; n < o.count && lives > 0; n++) {
          var f = nextFood(rnd, o.tag, o.level === undefined ? 1 : o.level, last, n), ang = rnd() * TAU, off = (o.aim === undefined ? 5 : o.aim) * Math.sqrt(-2 * Math.log(1 - rnd() * 0.98)), before = sim.lost.length, t = 0, at = sim.aim(c[0] + Math.cos(ang) * off, c[1] + Math.sin(ang) * off); last = f.item.kind;
          sim.add(f.item, [at[0], sim.top() + 12 + f.item.half[1] * 1.3 + 8, at[1]], f.q, [0, 0, 0], [0, 0, 0]);
          while (t < 5) { sim.step(1 / 60); t += 1 / 60; if (t > 0.5 && sim.calm()) break; }
          sim.settle(); log.push(t);
          if (sim.lost.length > before) lives--;
var at0 = sim.aim(0, 0); c = [at0[3], at0[4]];
        }
        var out = { items: sim.save(), top: sim.top(), lost: sim.lost.map(function (x) { return x.item.kind; }), drops: n, times: log };
        sim.free(); return out;
      }
