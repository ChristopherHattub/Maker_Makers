      // =======================================================================
      // Around the house (source: tools/bird-house/stage.js): sounds, the meadow, a bird that drops by, little puffs, and the pictures on the cards.
      // Nothing here is part of the model.
      // =======================================================================
      var Sound = (function () {
        var on = true, ctx = null;
        function tone(f0, f1, at, len, gain, type) {
          var o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
          o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len);
          g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
          o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + len + 0.03);
        }
        var TUNES = {
          tick: function () { tone(900, 700, 0, 0.05, 0.05); }, grab: function () { tone(340, 620, 0, 0.09, 0.08); },
          pop: function () { tone(420, 980, 0, 0.1, 0.12); tone(900, 1300, 0.05, 0.07, 0.05); },
          thud: function () { tone(190, 85, 0, 0.17, 0.26, 'triangle'); tone(520, 330, 0.01, 0.06, 0.07); },
          splash: function () { tone(1300, 500, 0, 0.12, 0.07); tone(700, 1500, 0.06, 0.1, 0.05); },
          poof: function () { tone(500, 120, 0, 0.18, 0.12, 'triangle'); }, no: function () { tone(210, 170, 0, 0.13, 0.08, 'triangle'); }, undo: function () { tone(640, 420, 0, 0.09, 0.08); },
          chirp: function () { [0, 0.11, 0.2].forEach(function (t, i) { tone(2300 + 250 * i, 3300 + 200 * i, t, 0.07, 0.05); }); },
          fanfare: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, f * 1.01, i * 0.08, 0.16, 0.09, 'triangle'); }); }
        };
        return {
          on: function (v) { if (v !== undefined) on = v; return on; },
          play: function (n) { if (!on || typeof window.AudioContext !== 'function') return; try { ctx = ctx || new window.AudioContext(); if (ctx.state === 'suspended') ctx.resume(); TUNES[n](); } catch (e) { /* no sound here */ } }
        };
      })();

      var Stage = (function () {
        var env = null, T = null, world = null, plot = null, frameBox = null, glow = null, anims = [], bits = [], guest = null, visits = true, next = 0, last = 0, hold = null, calm = false;
        function mat(c, o) { return new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.95, metalness: 0 }, o || {})); }
        function setup(e) {
          env = e; T = e.THREE; T3 = T; world = new T.Group(); e.scene.add(world);
          calm = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
          // a round meadow with hills behind it
          var lawn = new T.Mesh(new T.CircleGeometry(430, 72), mat('#a6dc84')); lawn.rotation.x = -Math.PI / 2; lawn.position.y = -0.6; world.add(lawn);
          var ring = new T.Mesh(new T.CircleGeometry(215, 72), mat('#b8e698')); ring.rotation.x = -Math.PI / 2; ring.position.y = -0.4; world.add(ring);
          [[-330, -250, 150, 0.42, '#94cf76'], [-130, -345, 190, 0.36, '#a0d781'], [120, -350, 170, 0.46, '#90cb74'], [330, -240, 160, 0.38, '#9dd580'], [-400, 30, 120, 0.4, '#9dd580'], [405, 40, 130, 0.38, '#94cf76']].forEach(function (h) { var m = new T.Mesh(new T.SphereGeometry(h[2], 28, 14, 0, TAU, 0, Math.PI / 2), mat(h[4])); m.scale.y = h[3]; m.position.set(h[0], -1, h[1]); world.add(m); });
          var r = rand(21), i, trunk = mat('#a57a52'), leaf = [mat('#6fb75c'), mat('#7fc46a'), mat('#5fa858')];
          for (i = 0; i < 15; i++) { var a = Math.PI * (0.88 + 1.24 * i / 14) + r() * 0.1, d = 285 + r() * 70, g = new T.Group(), s = 0.8 + r() * 0.7, st = new T.Mesh(new T.CylinderGeometry(3, 4, 18, 8), trunk), c1 = new T.Mesh(i % 3 ? new T.SphereGeometry(16, 12, 9) : new T.ConeGeometry(15, 40, 12), leaf[i % 3]); st.position.y = 9; c1.position.y = i % 3 ? 28 : 34; g.add(st); g.add(c1); g.scale.setScalar(s); g.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); world.add(g); }
          for (i = 0; i < 70; i++) { var fa = r() * TAU, fd = 150 + r() * 170, f = new T.Mesh(new T.SphereGeometry(1.5, 6, 5), mat(['#ffffff', '#ffe07a', '#f7a8c4'][i % 3])); f.position.set(Math.cos(fa) * fd, 0.6, Math.sin(fa) * fd); world.add(f); }
          e.grid.visible = false; e.plateMesh.material.color.set('#f4ecd8'); e.plateMesh.material.roughness = 0.9; e.plateMesh.material.metalness = 0; // the bed in the Print tab
          e.scene.children.forEach(function (g) { if (g.children && g.children.indexOf(e.grid) >= 0) hold = g; });
          // the building plot, shown while a room is in the hand
          plot = new T.Group(); world.add(plot);
          for (i = 0; i < GRID.x * GRID.z; i++) { var pm = new T.Mesh(new T.PlaneGeometry(0.94, 0.94), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.34, depthWrite: false })); pm.rotation.x = -Math.PI / 2; pm.position.set(i % GRID.x - (GRID.x - 1) / 2, 0, Math.floor(i / GRID.x) - (GRID.z - 1) / 2); plot.add(pm); }
          frameBox = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1, 1, 1)), new T.LineBasicMaterial({ color: '#ff7ab0' })); frameBox.visible = false; world.add(frameBox);
          glow = new T.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.85, emissive: 0xff86b8, emissiveIntensity: 0.12 });
          next = Date.now() + 5000; last = Date.now();
        }
        function middle(kind, item) { // where a thing stands, in the finished house
          var P = plan, f, pc, i;
          if (!P) return null;
          if (kind === 'bit') {
            f = P.frames[item.id]; if (!f) return null;
            if (f.piece === 'level') return [f.p[0], f.p[1] + P.base + f.level * P.p.height, f.p[2]];
            if (f.piece === 'base') return [f.p[0], f.p[1] + 8, f.p[2]];
            for (i = 0; i < P.pieces.length; i++) if (P.pieces[i].id === f.piece) { pc = P.pieces[i].at; return [f.p[0] + pc[0], f.p[1] + pc[1], f.p[2] + pc[2]]; }
            return null;
          }
          if (kind === 'roof') { var q = P.roofs[item.id]; return q ? [q.c[0], q.y, q.c[1]] : null; }
          var c = P.centre(item.x, item.z); return [c[0], P.base + (P.level[item.id] || 0) * P.p.height, c[1]];
        }
        function screen(bit) {
          var m = middle('bit', bit), v, r;
          if (!m) return null;
          v = new T.Vector3(m[0], bit.at === 'ground' ? m[1] - 8 : m[1], m[2]).project(env.camera); r = env.renderer.domElement.getBoundingClientRect();
          return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height };
        }
        function pop(kind, item) { if (calm || !env) return; var name = kind === 'all' ? /./ : kind === 'bit' ? new RegExp('^part' + item.id + '(_|$)') : kind === 'roof' ? new RegExp('^roof' + item.id + '(_|$)') : null; anims.push({ t: Date.now(), name: name, kind: kind, item: item, len: kind === 'all' ? 520 : 340 }); }
        function puff(kind, item) { var m = middle(kind, item); if (m) burst(m, '#ffffff', 11, kind === 'bit' ? 14 : 34); }
        function burst(m, c, n, wide) {
          if (calm || !env) return;
          for (var i = 0; i < n; i++) { var s = new T.Mesh(new T.SphereGeometry(1, 8, 6), new T.MeshBasicMaterial({ color: c, transparent: true })); var a = TAU * i / n; s.position.set(m[0], m[1] + 4, m[2]); world.add(s); bits.push({ m: s, t: Date.now(), v: [Math.cos(a) * wide, (0.4 + (i % 3) * 0.4) * wide, Math.sin(a) * wide], from: s.position.clone(), r: wide / 7 }); }
        }
        function sparkle(cx, cy, c) { var r = env.renderer.domElement.getBoundingClientRect(), k = new T.Raycaster(); k.setFromCamera({ x: (cx - r.left) / r.width * 2 - 1, y: 1 - (cy - r.top) / r.height * 2 }, env.camera); var h = k.intersectObjects(env.modelGroup.children, false)[0]; if (h) burst([h.point.x, h.point.y - 4, h.point.z], c, 9, 16); }
        function frame() { // look at the house from a little to the right and above
          if (!env || !plan) return;
          setTimeout(function () {
            var b = new T.Box3().setFromObject(env.modelGroup), c, s, w = env.container.clientWidth, h = env.container.clientHeight, d;
            if (b.isEmpty()) b.set(new T.Vector3(-90, 0, -70), new T.Vector3(90, 90, 70));
            c = b.getCenter(new T.Vector3()); s = b.getSize(new T.Vector3());
            d = Math.max(s.y * 1.75 + 60, (s.x + s.z * 0.45) * 1.62 / Math.min(1.25, w / h), 210);
            env.controls.target.set(c.x, c.y * 0.95, c.z);
            env.camera.position.set(c.x + d * 0.4, c.y + d * 0.33, c.z + d * 0.87); env.camera.far = 3000; env.camera.updateProjectionMatrix(); env.controls.update();
          }, 40);
        }

        var glide = null;
        function follow() { // step back when the house has outgrown the view
          if (!env) return;
          setTimeout(function () {
            var b = new T.Box3().setFromObject(env.modelGroup), i, v, most = 0, d = env.camera.position.clone().sub(env.controls.target);
            if (b.isEmpty() || glide) return;
            for (i = 0; i < 8; i++) { v = new T.Vector3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).project(env.camera); most = Math.max(most, Math.abs(v.x) / 1.05, v.y / 0.86, -v.y / 1.1); }
            if (most <= 1) return;
            var to = b.getCenter(new T.Vector3()); to.y *= 0.95;
            glide = { t: Date.now(), a: env.controls.target.clone(), b: env.controls.target.clone().lerp(to, 0.8), d: d.length(), e: Math.min(850, d.length() * Math.min(1.7, most * 1.05)), dir: d.clone().normalize() };
          }, 60);
        }
        function low(kind, item) { var m = middle(kind, item), v; if (!m) return false; v = new T.Vector3(m[0], m[1], m[2]).project(env.camera); return v.y < 0.1; }

        // ---- a visiting bird ----
        function makeGuest() {
          var g = new T.Group(), k = ['bluebird', 'robin', 'canary'][Math.floor(Math.random() * 3)], wings = [];
          partMesh(PART[k]).forEach(function (q) { var b = new T.BufferGeometry(); b.setAttribute('position', new T.BufferAttribute(q.pos, 3)); b.setAttribute('normal', new T.BufferAttribute(q.nor, 3)); g.add(new T.Mesh(b, mat(q.c))); });
          [-1, 1].forEach(function (s) { var w = new T.Group(), m = new T.Mesh(new T.SphereGeometry(1, 12, 8), mat(PART[k].g[0].c)); m.scale.set(6, 0.9, 3.8); m.position.x = s * 5.4; w.add(m); w.position.set(s * 4.4, 9.8, -1); w.side = s; g.add(w); wings.push(w); });
          g.scale.setScalar(0.72); g.wings = wings; world.add(g);
          return g;
        }
        function landing() { // somewhere nice to sit: a perch, a roof, a bird bath, the lawn
          var P = plan, l = [];
          S.bits.forEach(function (b) { var m = P.frames[b.id] && middle('bit', b); if (!m) return; if (b.type === 'perch') l.push([m[0] + (P.frames[b.id].n || [0, 0, 1])[0] * 14 * b.size / 100, m[1] + 2.5, m[2] + (P.frames[b.id].n || [0, 0, 1])[2] * 14 * b.size / 100]); if (P.frames[b.id].deck) l.push([m[0] + P.frames[b.id].n[0] * 8, m[1] - 6 + FLOOR, m[2] + P.frames[b.id].n[2] * 8]); if (b.type === 'birdbath' && b.at === 'ground') l.push([m[0], P.base + 17 * scaleOf(P.p, b), m[2]]); });
          S.roofs.forEach(function (r) { var q = P.roofs[r.id]; if (q && q.level > 0) { var k = r.style === 'castle' || q.shape.flat ? 0 : 0.7, x = q.shape.gable && q.shape.gable.along === 'x' ? (Math.random() - 0.5) * (q.shape.hi[0] - q.shape.lo[0]) * k : 0, z = q.shape.gable && q.shape.gable.along === 'z' ? (Math.random() - 0.5) * (q.shape.hi[1] - q.shape.lo[1]) * k : 0; l.push([q.c[0] + x, q.y + q.shape.surf(x, z).y + (q.shape.gable ? 1.6 : 0), q.c[1] + z]); } });
          l = l.filter(function (q) { return !S.bits.some(function (b) { var m = P.frames[b.id] && b.at === 'roof' && middle('bit', b); return m && Math.hypot(m[0] - q[0], m[2] - q[2]) < 13; }); });
          return l.length ? l[Math.floor(Math.random() * l.length)] : null;
        }
        function visit(now) {
          if (!guest) {
            if (!visits || calm || now < next || !Game.active() || Game.busy()) return false;
            var to = landing(); next = now + 9000 + Math.random() * 9000;
            if (!to) return false;
            var a = Math.random() < 0.5 ? -1 : 1;
            guest = { g: makeGuest(), t: now, from: [a * 260, 190, -120 + Math.random() * 120], to: to, out: [-a * 280, 210, -100], stay: 4500 + Math.random() * 3500, face: (Math.random() - 0.3) * 0.9, sang: 0, plan: plan };
          }
          var q = guest, s = (now - q.t) / 1000, g = q.g, FLY = 2.1, p, k, flap = 0, dir;
          if (q.plan !== plan && s < FLY + q.stay / 1000) { q.stay = Math.max(0, (now - q.t) - FLY * 1000); q.plan = plan; } // the house changed under it: off it goes
          if (s < FLY || s > FLY + q.stay / 1000) {
            k = s < FLY ? s / FLY : (s - FLY - q.stay / 1000) / FLY; if (s < FLY) k = 1 - Math.pow(1 - k, 2); else k = k * k;
            if (s > FLY && k >= 1) { world.remove(g); g.traverse(function (m) { if (m.geometry) { m.geometry.dispose(); m.material.dispose(); } }); guest = null; return true; }
            var A = s < FLY ? q.from : q.to, B = s < FLY ? q.to : q.out;
            p = [0, 1, 2].map(function (i) { return A[i] + (B[i] - A[i]) * k + (i === 1 ? Math.sin(k * Math.PI) * 26 : 0); });
            dir = Math.atan2(B[0] - A[0], B[2] - A[2]); flap = Math.sin(now / 38) * 0.75;
            g.rotation.set(0, dir, 0); g.position.set(p[0], p[1], p[2]);
          } else {
            k = s - FLY; var hop = Math.max(0, Math.sin(k * 7)) * (Math.sin(k * 1.3) > 0.72 ? 3 : 0);
            g.position.set(q.to[0], q.to[1] + hop, q.to[2]); g.rotation.set(Math.sin(k * 5) > 0.86 ? 0.28 : 0, q.face + Math.round(Math.sin(k * 1.1) * 1.6) * 0.4, 0);
            if (k > 0.7 && q.sang < 1 || k > 3 && q.sang < 2) { q.sang++; if (q.quiet !== true && document.visibilityState !== 'hidden') Sound.play('chirp'); }
          }
          var resting = s >= FLY && s <= FLY + q.stay / 1000;
          g.wings.forEach(function (w) { w.visible = !resting; w.rotation.z = w.side * flap; });
          return true;
        }
        function poke(cx, cy) { // tap the visitor to say hello
          if (!guest) return false;
          var r = env.renderer.domElement.getBoundingClientRect(), v = guest.g.position.clone(); v.y += 7; v.project(env.camera);
          if (Math.hypot(r.left + (v.x + 1) / 2 * r.width - cx, r.top + (1 - v.y) / 2 * r.height - cy) > 26) return false;
          Sound.play('chirp'); burst([guest.g.position.x, guest.g.position.y + 12, guest.g.position.z], '#ff7ab0', 7, 11); return true;
        }

        function tick() {
          if (!env) return false;
          var now = Date.now(), moving = false, print = !env.modelGroup.visible, mark = Game.marked(), kids = env.modelGroup.children, p = plan && plan.p;
          world.visible = !print; if (hold) hold.visible = print;
          if (print) { env.key.intensity = 0.42; env.hemi.intensity = 0.4; env.rim.intensity = 0.1; } // the light colours wash out under the usual studio lamps
          plot.visible = Game.building() || !S.blocks.length;
          if (p) { plot.scale.set(p.cell, 1, p.cell); plot.position.y = (plan.base || 0) + 0.25; }
          kids.forEach(function (m) { var on = mark && mark.test.test(m.name); if (on && m.material !== glow) { m.back = m.material; m.material = glow; } else if (!on && m.material === glow && m.back) m.material = m.back; });
          if (mark) { glow.emissive.set(mark.bad ? 0xff3030 : 0xff86b8); glow.emissiveIntensity = calm ? 0.16 : 0.14 + 0.07 * Math.sin(now / 170); moving = !calm; }
          var b = mark && mark.block && byId(S.blocks, mark.block);
          frameBox.visible = !!b;
          if (b && p) { var c = plan.centre(b.x, b.z); frameBox.scale.set(p.cell + 1.5, p.height + 0.6, p.cell + 1.5); frameBox.position.set(c[0], plan.base + (plan.level[b.id] + 0.5) * p.height, c[1]); }
          anims = anims.filter(function (a) {
            var t = (now - a.t) / a.len, m, room = a.kind === 'block' && plan && plan.regionOf[a.item.id], test = a.name || (room && new RegExp('^room' + room.id + '(_|$)')), done = t >= 1, k = done ? 1 : 1 + Math.pow(2, -8 * t) * Math.sin((t * 8 - 0.7) * TAU / 3.2) * 0.6;
            if (!test) return false;
            m = a.kind === 'all' ? [0, 0, 0] : middle(a.kind, a.item); if (!m) return false;
            kids.forEach(function (o) {
              if (!test.test(o.name)) return;
              var x = a.kind === 'bit' ? k : a.kind === 'all' ? 1 : 1 + (1 - k) * 0.35, y = k;
              o.scale.set(x, y, x); o.position.set(m[0] * (1 - x), m[1] * (1 - y), m[2] * (1 - x));
            });
            moving = true; return !done;
          });
          bits = bits.filter(function (q) { var t = (now - q.t) / 520; if (t >= 1) { world.remove(q.m); q.m.geometry.dispose(); q.m.material.dispose(); return false; } q.m.position.set(q.from.x + q.v[0] * t, q.from.y + q.v[1] * t, q.from.z + q.v[2] * t); q.m.scale.setScalar(q.r * (1 - t) + 0.01); q.m.material.opacity = 1 - t; moving = true; return true; });
          if (glide) {
            var gt = calm ? 1 : Math.min(1, (now - glide.t) / 450), ge = 1 - Math.pow(1 - gt, 3);
            env.controls.target.copy(glide.a).lerp(glide.b, ge); env.camera.position.copy(env.controls.target).addScaledVector(glide.dir, glide.d + (glide.e - glide.d) * ge);
            moving = true; if (gt >= 1) glide = null;
          }
          if (!print && visit(now)) moving = true;
          last = now;
          return moving;
        }
        return { setup: setup, tick: tick, pop: pop, puff: puff, sparkle: sparkle, screen: screen, poke: poke, frame: frame, follow: follow, low: low, visits: function (v) { if (v !== undefined) { visits = v; if (v) next = 0; } return visits; } };
      })();

      // Pictures for the cards, drawn from the real pieces the first time a card is shown.
      var Pics = (function () {
        var SIDE = 168, pics = {}, queue = [], shot = null, timer = 0;
        function look(entries, view) { // view: { from: [x, y, z], half: how many mm fit, at: [x, y, z] } for pictures that must be to scale
          if (!shot) { shot = { r: new T3.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }), c: new T3.OrthographicCamera(-1, 1, 1, -1, 1, 3000) }; shot.r.setSize(SIDE, SIDE); }
          var s = new T3.Scene(), l = new T3.DirectionalLight(0xffffff, 0.4), box = new T3.Box3(), c = shot.c, right, up, w = 0, h = 0, m, i;
          l.position.set(-40, 80, 90); s.add(l); s.add(new T3.HemisphereLight(0xffffff, 0xd8e6cf, 0.78));
          entries.forEach(function (e) { var g = new T3.BufferGeometry(); g.setAttribute('position', new T3.BufferAttribute(e.pos, 3)); g.setAttribute('normal', new T3.BufferAttribute(e.nor || normalsOf(e.pos, 38), 3)); m = new T3.Mesh(g, new T3.MeshStandardMaterial({ color: e.color, roughness: 0.85, side: view && view.cut ? 2 : 0 })); if (e.at) m.position.set(e.at[0], e.at[1], e.at[2]); s.add(m); box.expandByObject(m); });
          m = box.getCenter(new T3.Vector3()); c.position.set(m.x + 330, m.y + 260, m.z + 700); c.lookAt(m); c.updateMatrixWorld();
          for (i = 0; i < 8; i++) { var v = new T3.Vector3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).applyMatrix4(c.matrixWorldInverse); w = Math.max(w, Math.abs(v.x)); h = Math.max(h, Math.abs(v.y)); }
          w = Math.max(w, h) * 1.04; c.left = c.bottom = -w; c.right = c.top = w; c.updateProjectionMatrix();
          if (view) {
            if (view.at) m = new T3.Vector3(view.at[0], view.at[1], view.at[2]);
            c.position.set(m.x + view.from[0], m.y + view.from[1], m.z + view.from[2]); c.lookAt(m); c.left = c.bottom = -view.half; c.right = c.top = view.half; c.updateProjectionMatrix();
          }
          shot.r.clippingPlanes = view && view.cut ? [new T3.Plane(new T3.Vector3(0, -1, 0), view.cut)] : []; // cut the top off to look inside
          shot.r.render(s, c);
          s.traverse(function (q) { if (q.geometry) { q.geometry.dispose(); q.material.dispose(); } });
          return shot.r.domElement.toDataURL('image/png');
        }
        function scene(t) { // a tiny house that shows the card's thing
          var keepS = S, p = Object.assign({}, DEFAULTS), was = loaded, out = [], P, only = null, d;
          if (t.kind === 'option' && t.key === 'fit') return t.make(t.value);
          if (t.kind === 'bit' && PART[t.type] && !isDeck(t.type)) return partMesh(PART[t.type]).map(function (g) { return { pos: g.pos, nor: g.nor, color: g.c }; });
          try {
            S = { blocks: [], roofs: [], bits: [], bare: {}, next: 1 };
            if (t.kind === 'option') { p.base = 0; p[t.key] = t.value; t.make(p); }
            else if (t.kind === 'start') { STARTERS[t.type].make(); p.base = 1; p.inside = STARTERS[t.type].inside || 0; if (!S.blocks.length) return [{ pos: plate(rectWalk(-80, -56, 80, 56, 14, 8).map(function (q) { return [q[0], q[1]]; }), [], 0, 3), color: '#8fd06a' }]; }
            else {
              p.base = 0; d = addBlock(t.kind === 'block' ? t.type : t.kind === 'roof' && /witch|dome|onion|toadstool/.test(t.type) ? 'tower' : 'room', 1, 1, { skin: t.kind === 'skin' ? t.type : t.kind === 'block' ? null : 'plain' });
              if (t.kind === 'roof') { addRoof(t.type, 1, 1); only = /^roof/; }
              if (isDeck(t.type)) { d.skin = 'siding'; addBit(t.type, onWall(d, 0, 0, 0)); addBit('hole_arch', onWall(d, 0, 0, 0.4), { size: 90, color: '#4f86d9' }); }
              else if (t.kind === 'bit') addBit(t.type, onWall(d, 0, 0, 0.45), { size: 130, color: t.type === 'hole_heart' ? null : '#d9483f' });
              if (t.kind === 'skin') d.color2 = null;
            }
            P = assemble(p);
            P.pieces.forEach(function (pc) { pc.entries.forEach(function (e) { if (e.pos.length && (!only || only.test(e.name))) out.push({ pos: e.pos, nor: e.nor, color: e.color, at: pc.at, floor: /_floor$/.test(e.name) }); }); });
          } finally { S = keepS; loaded = was; }
          if (t.floor) out.forEach(function (e) { if (e.floor) e.color = t.floor; });
          if (t.more) out = out.concat(t.more(p));
          return out;
        }
        function work() {
          var q = queue[0];
          if (!q) return;
          if (!pics[q.key]) { try { pics[q.key] = look(scene(q.t), q.t.view); } catch (e) { pics[q.key] = 'data:,'; } }
          q.node.style.backgroundImage = 'url(' + pics[q.key] + ')';
          if (queue[0] === q) queue.shift();
          clearTimeout(timer); if (queue.length) timer = setTimeout(work, 8);
        }
        return { clear: function () { queue = queue.filter(function (q) { return q.t.kind === 'option' || q.t.stay; }); }, want: function (key, node, t) { if (pics[key]) { node.style.backgroundImage = 'url(' + pics[key] + ')'; return; } queue.push({ key: key, node: node, t: t }); clearTimeout(timer); timer = setTimeout(work, 20); } };
      })();
