      // =======================================================================
      // Tabletop v2 stage (source: tools/tabletop-v2/stage.js): a felt game table, reactions to every edit, sparkles and quiet knocks.
      // Only the meshes on screen move. The exported geometry comes from build() and printMeshes() and never changes here.
      // =======================================================================
      var Stage = (function () {
        var env = null, T = null, rig = null, acts = [], bits = [], table = null, tex = {}, lively = true, sound = false, audio = null, last = 0, M = null, idleAt = 6, editAt = -99, quiet = null, wide = 0, still = false, tick = null, extras = null;
        if (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) lively = false;
        function now() { return performance.now() / 1000; }
        function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
        function back(t) { t = clamp(t, 0, 1) - 1; return 1 + 2.7 * t * t * t + 1.7 * t * t; }
        function hump(t) { return Math.sin(clamp(t, 0, 1) * Math.PI); }
        function bounce(t) { // 1 at the top, 0 landed, two small hops
          if (t < 0.5) return 1 - (t / 0.5) * (t / 0.5);
          if (t < 0.78) { t = (t - 0.64) / 0.14; return 0.14 * (1 - t * t); }
          if (t < 1) { t = (t - 0.89) / 0.11; return 0.04 * (1 - t * t); }
          return 0;
        }
        // Each move adds to one piece's pose: x, y, z in units of the model's size, yaw, pitch, roll, s: size, fat: squash
        var MOVES = {
          hop: [0.6, function (o, t) { o.y += 0.24 * hump(t); o.fat += t > 0.85 ? 0.08 * hump((t - 0.85) / 0.15) : -0.05 * hump(t); }],
          drop: [0.85, function (o, t) { o.y += 0.9 * bounce(t); }],
          pop: [0.45, function (o, t) { o.s *= Math.max(0.02, back(t)); }],
          swell: [0.45, function (o, t) { o.s *= 1 + 0.09 * hump(t); }],
          spin: [0.95, function (o, t) { o.yaw += TAU * ease(t); o.y += 0.12 * hump(t); }],
          wobble: [0.9, function (o, t) { o.roll += 0.17 * Math.sin(t * TAU * 2.5) * (1 - t); }],
          nod: [0.8, function (o, t) { o.pitch += 0.16 * Math.sin(t * TAU * 2) * (1 - t); }],
          slide: [0.6, function (o, t) { o.z += 0.7 * (1 - back(t)); }],
          roll: [1.25, function (o, t) { var q = 1 - t; o.y += 0.95 * bounce(t); o.pitch += TAU * 2 * q * q; o.roll += TAU * 1.5 * q * q * (o.dir || 1); o.x += 0.5 * q * q * (o.dir || 1); }],
          flip: [0.9, function (o, t) { o.pitch += TAU * ease(t); o.y += 0.5 * hump(t); }],
          party: [1.3, function (o, t) { o.yaw += TAU * ease(t * 1.2); o.y += 0.22 * Math.abs(Math.sin(t * TAU)); }]
        };
        // Nothing moves while settings are being changed: an edit stops what is playing, and what the edit earned (fn) plays once it has been quiet for a moment.
        function editing(fn) {
          editAt = now(); acts = [];
          bits.forEach(function (b) { b.life = Math.min(b.life, (editAt - b.t) + 0.15); });
          clearTimeout(quiet); quiet = setTimeout(function () { quiet = null; if (fn) fn(); }, 1300);
        }
        function play(move, bones, gap) { // bones: a list, one after the other gap seconds apart
          if (!lively || !rig || !MOVES[move]) return;
          bones.forEach(function (b, i) {
            if (acts.some(function (a) { return a.bone === b && a.move === move && now() - a.t < 0.25; })) return;
            acts = acts.filter(function (a) { return a.bone !== b || a.move !== move; });
            acts.push({ move: move, bone: b, t: now() + i * (gap === undefined ? 0.07 : gap), dir: i % 2 ? -1 : 1 });
          });
        }
        function draw(kind) {
          var c = document.createElement('canvas'), x = c.getContext('2d'), i, a, r;
          c.width = c.height = 64; x.translate(32, 32); x.lineJoin = 'round'; x.lineWidth = 5; x.strokeStyle = '#fffaf0'; x.beginPath();
          if (kind === 'heart') { x.fillStyle = '#e8536b'; x.moveTo(0, 20); x.bezierCurveTo(-34, -4, -18, -28, 0, -12); x.bezierCurveTo(18, -28, 34, -4, 0, 20); }
          else if (kind === 'star') { x.fillStyle = '#f5bd3a'; for (i = 0; i < 10; i++) { a = -Math.PI / 2 + i * Math.PI / 5; r = i % 2 ? 11 : 25; x.lineTo(r * Math.cos(a), r * Math.sin(a)); } x.closePath(); }
          else if (kind === 'd20') { x.fillStyle = '#8a5be0'; for (i = 0; i < 6; i++) { a = Math.PI / 6 + i * Math.PI / 3; x.lineTo(24 * Math.cos(a), 24 * Math.sin(a)); } x.closePath(); }
          else if (kind === 'leaf') { x.fillStyle = '#7fae4d'; x.ellipse(0, 0, 9, 24, 0.6, 0, TAU); }
          else if (kind === 'flame') { x.fillStyle = '#f5822f'; x.moveTo(0, -26); x.bezierCurveTo(22, -4, 20, 22, 0, 24); x.bezierCurveTo(-20, 22, -20, 0, 0, -26); }
          else if (kind === 'drop') { x.fillStyle = '#58aef0'; x.moveTo(0, -24); x.bezierCurveTo(24, 6, 14, 24, 0, 24); x.bezierCurveTo(-14, 24, -24, 6, 0, -24); }
          else { x.fillStyle = '#fff6d0'; for (i = 0; i < 8; i++) { a = i * Math.PI / 4; r = i % 2 ? 5 : 24; x.lineTo(r * Math.cos(a), r * Math.sin(a)); } x.closePath(); x.strokeStyle = '#e0a53a'; }
          x.stroke(); x.fill();
          return new T.CanvasTexture(c);
        }
        function burst(kinds, bone, n) {
          if (!env || !lively || !rig || !kinds.length) return;
          var b = rig.box[bone] || rig.all, S = rig.span;
          for (var i = 0; i < n; i++) {
            var kind = kinds[i % kinds.length], m = new T.SpriteMaterial({ map: tex[kind] || (tex[kind] = draw(kind)), transparent: true, depthWrite: false }), s = new T.Sprite(m), a = Math.random() * TAU, v = S * (0.3 + Math.random() * 0.4);
            s.position.set((b[0] + b[3]) / 2, b[1] + (b[4] - b[1]) * 0.7, b[5]);
            env.scene.add(s);
            bits.push({ s: s, t: now(), life: 0.8 + Math.random() * 0.6, v: [Math.cos(a) * v, Math.abs(Math.sin(a)) * v + S * 0.25, S * (0.1 + Math.random() * 0.2)], size: S * (0.06 + Math.random() * 0.05), spin: Math.random() * 3 - 1.5 });
          }
        }
        function say(text, bone) { // a big label that floats up from a piece
          if (!env || !rig) return;
          var c = document.createElement('canvas'), x = c.getContext('2d'), S = rig.span, b = rig.box[bone] || rig.all;
          c.height = 128; x.font = '700 84px Fredoka, Nunito, sans-serif'; c.width = Math.ceil(x.measureText(text).width) + 90;
          x.font = '700 84px Fredoka, Nunito, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
          x.fillStyle = '#fff6df'; x.strokeStyle = '#b5803c'; x.lineWidth = 8; x.beginPath();
          var w = c.width, r = 56; x.moveTo(8 + r, 8); x.arcTo(w - 8, 8, w - 8, 120, r); x.arcTo(w - 8, 120, 8, 120, r); x.arcTo(8, 120, 8, 8, r); x.arcTo(8, 8, w - 8, 8, r); x.closePath(); x.fill(); x.stroke();
          x.fillStyle = '#6b3f1d'; x.fillText(text, w / 2, 69);
          bits.filter(function (o) { return o.label; }).forEach(function (o) { o.life = 0; });
          var s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, depthTest: false }));
          s.position.set((b[0] + b[3]) / 2, b[4] + S * 0.16, (b[2] + b[5]) / 2); env.scene.add(s);
          bits.push({ s: s, t: now(), life: 2.6, v: [0, S * 0.04, 0], size: S * 0.2, spin: 0, label: true, wide: w / 128 });
        }
        function knock(notes) { // short wooden taps made on the spot
          if (!sound) return;
          try {
            audio = audio || new (window.AudioContext || window.webkitAudioContext)();
            notes.forEach(function (f, i) {
              var o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * 0.09;
              o.type = 'triangle'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.6, t + 0.06);
              g.gain.setValueAtTime(0.16, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
              o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + 0.1);
            });
          } catch (e) { sound = false; }
        }
        function picked(id) { var b = document.getElementById(id); return b && b.getAttribute('aria-selected') === 'true'; }
        var framedSpan = 0; // the size the camera was last set for: several small steps in a row must add up to a refit
        function refit(r) { // one die or a whole set: keep about the same amount of room around it
          var k = r.span / (framedSpan || rig.span), c = env.camera.position, o = env.controls.target, m = [(r.all[0] + r.all[3]) / 2, (r.all[1] + r.all[4]) / 2, (r.all[2] + r.all[5]) / 2];
          if ((k < 1.25 && k > 0.8) || picked('mm-tab-print')) { framedSpan = framedSpan || rig.span; return; }
          framedSpan = r.span;
          c.set(m[0] + (c.x - o.x) * k, m[1] + (c.y - o.y) * k, m[2] + (c.z - o.z) * k); o.set(m[0], m[1], m[2]); env.controls.update();
        }
        function raise() { // flat things are better seen from above: the front view opens tilted by rig.tilt degrees
          var c = env.camera.position, o = env.controls.target, z = c.z - o.z, y = c.y - o.y;
          if (!rig.tilt || Math.abs(c.x - o.x) > 1e-6 || Math.abs(y - 0.2 * z) > z * 1e-5) return;
          framedSpan = rig.span;
          var d = Math.max(Math.hypot(y, z), (rig.far || 0) * rig.span), a = rig.tilt / 360 * TAU;
          c.set(o.x, o.y + d * Math.sin(a), o.z + d * Math.cos(a)); env.controls.update();
        }
        function frame() { // false when nothing moves, so the engine can skip drawing
          if (!env || !rig) return false;
          var t = now(), dt = Math.min(0.05, t - last), i, printing = !env.modelGroup.visible || picked('mm-tab-print'), was = still;
          last = t;
          raise();
          table.visible = !printing; env.plateMesh.parent.visible = printing;
          env.hemi.groundColor.set(printing ? '#1e293b' : '#d9c7a4');
          var lit = document.getElementById('mm-light-modes'), disp = document.getElementById('mm-view-modes');
          still = printing || picked('mm-tab-sculpt') || (lit && lit.value === 'flat') || (disp && disp.value !== 'solid'); // outlines and brushes need the resting pose
          wide += (rig.table - wide) * (wide ? Math.min(1, dt * 7) : 1);
          table.scale.setScalar(wide / 60);
          for (i = acts.length - 1; i >= 0; i--) if (t - acts[i].t > MOVES[acts[i].move][0]) acts.splice(i, 1);
          var busy = acts.length > 0 || Math.abs(rig.table - wide) > 0.05;
          if (lively && !still && !picked('mm-tab-color') && t > idleAt && t - editAt > 3 && !busy) { idleAt = t + 5 + Math.random() * 6; var l = Object.keys(rig.box); if (rig.idle && l.length) play(rig.idle[Math.floor(Math.random() * rig.idle.length)], [l[Math.floor(Math.random() * l.length)]]); }
          var going = pose(t, dt);
          for (i = bits.length - 1; i >= 0; i--) {
            var b = bits[i], q = (t - b.t) / b.life;
            if (q >= 1) { env.scene.remove(b.s); b.s.material.dispose(); bits.splice(i, 1); continue; }
            if (!b.label) b.v[1] -= rig.span * 0.9 * dt;
            b.s.position.x += b.v[0] * dt; b.s.position.y += b.v[1] * dt; b.s.position.z += b.v[2] * dt;
            var z = b.size * back(q * 5); b.s.scale.set(z * (b.wide || 1), z, 1); b.s.material.opacity = 1 - ease(q * 2.2 - 1.2); b.s.material.rotation += b.spin * dt;
          }
          return (!still && (busy || going)) || bits.length > 0 || was !== still;
        }
        function turn(out, p, o, S) { // out = move, then turn and scale about the point p
          M.b.makeTranslation(p[0] + o.x * S, p[1] + o.y * S, p[2] + o.z * S); out.multiply(M.b);
          M.e.set(o.pitch, o.yaw, o.roll, 'YXZ'); M.a.makeRotationFromEuler(M.e); out.multiply(M.a);
          M.a.makeScale(o.s * (1 + o.fat * 0.6), o.s * (1 - o.fat), o.s * (1 + o.fat * 0.6)); out.multiply(M.a);
          M.b.makeTranslation(-p[0], -p[1], -p[2]); return out.multiply(M.b);
        }
        function pose(t, dt) {
          var B = {}, going = false;
          if (extras) extras.visible = !still && env.modelGroup.visible;
          if (!still) {
            Object.keys(rig.box).forEach(function (n) {
              var b = rig.box[n], o = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, s: 1, fat: 0, dir: 1 }, tumble = false;
              acts.forEach(function (a) { if (a.bone !== n) return; var u = (t - a.t) / MOVES[a.move][0]; if (u < 0) { if (a.move === 'pop') o.s = 0.02; return; } o.dir = a.dir; MOVES[a.move][1](o, u); if (/roll|flip/.test(a.move)) tumble = true; });
              B[n] = turn(new T.Matrix4(), [(b[0] + b[3]) / 2, tumble ? (b[1] + b[4]) / 2 : b[1], (b[2] + b[5]) / 2], o, rig.span);
            });
            if (tick) going = tick(B, t, dt, rig, M) === true;
          }
          env.modelGroup.children.forEach(function (m) {
            if (!m.isMesh) return;
            m.matrixAutoUpdate = false;
            var q = B[rig.bone[m.name]];
            if (q) m.matrix.copy(q); else m.matrix.identity();
          });
          return going && lively;
        }
        function start(e) {
          env = e; T = e.THREE; last = now(); idleAt = last + 6;
          M = { a: new T.Matrix4(), b: new T.Matrix4(), e: new T.Euler() };
          e.plateMesh.material.color.set('#5a4a3a');
          table = new T.Group();
          e.scene.add(table);
          if (typeof STAGE_SET === 'function') { STAGE_SET(table, T); return; } // a page with a room of its own (tools/organize-v2)
          function mat(c) { return new T.MeshStandardMaterial({ color: c, roughness: 0.95 }); }
          function disc(r0, r1, h, y, c) { var m = new T.Mesh(new T.CylinderGeometry(r0, r1, h, 96), mat(c)); m.position.y = y; table.add(m); }
          disc(60, 60, 2, -1.05, '#2f7d5b'); disc(71, 69, 6, -4.2, '#8a5a3a'); disc(66, 58, 5, -9.2, '#6d442b');
          function ring(R, r, c, y, flat) { var m = new T.Mesh(new T.TorusGeometry(R, r, 14, 120), mat(c)); m.rotation.x = Math.PI / 2; m.position.y = y; m.scale.z = flat || 1; table.add(m); }
          ring(65, 5.4, '#a56c43', -1, 0.62); ring(55, 0.35, '#e9c766', -0.05, 0.3); ring(52.6, 0.16, '#e9c766', -0.05, 0.3);
          for (var i = 0; i < 24; i++) { var s = new T.Mesh(new T.SphereGeometry(1.15, 14, 10), mat('#f0b93a')); s.position.set(65 * Math.sin(i / 24 * TAU), 2, 65 * Math.cos(i / 24 * TAU)); s.scale.y = 0.6; table.add(s); }
        }
        return {
          start: start, frame: frame, editing: editing, play: play, burst: burst, say: say, knock: knock, live: function () { return !!env && !!rig; }, ease: ease, back: back, bounce: bounce, turn: function (m, p, o) { return turn(m, p, Object.assign({ x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, s: 1, fat: 0 }, o), 1); },
          setRig: function (r) { if (rig && env) refit(r); rig = r; }, onTick: function (f) { tick = f; }, env: function () { return env; },
          props: function () { if (!extras && env) { extras = new T.Group(); env.scene.add(extras); } return extras; }, // things that are only there for show
          lively: function (v) { if (v !== undefined) { lively = v; acts = []; } return lively; },
          sound: function (v) { if (v !== undefined) sound = v; return sound; }
        };
      })();
