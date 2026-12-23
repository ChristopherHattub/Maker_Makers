      // =======================================================================
      // Flexi v2 stage (source: tools/flexi-v2/stage.js): the pastel set, the idle life and the reactions to every edit.
      // Only the meshes on screen move. The exported geometry comes from build() and printMeshes() and never changes here.
      // =======================================================================
      var Pet = (function () {
        var env = null, T = null, rig = null, acts = [], bits = [], slotFx = {}, sq = 0, sqV = 0, blinkAt = 1.5, last = 0, gaze = [0, 0], look = [0, 0];
        var podium = null, tex = {}, dancing = true, sound = false, audio = null, still = false;
        var TURN = 0.35; // it stands a little sideways, so its body and tail show
        var calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (calm) dancing = false;
        function now() { return performance.now() / 1000; }
        function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
        function back(t) { t = clamp(t, 0, 1) - 1; return 1 + 2.7 * t * t * t + 1.7 * t * t; }
        function bounce(t) { // 1 at the top, 0 landed, two small hops
          if (t < 0.45) return 1 - (t / 0.45) * (t / 0.45);
          if (t < 0.75) { t = (t - 0.6) / 0.15; return 0.16 * (1 - t * t); }
          if (t < 1) { t = (t - 0.875) / 0.125; return 0.04 * (1 - t * t); }
          return 0;
        }
        function hump(t) { return Math.sin(clamp(t, 0, 1) * Math.PI); }

        // ---- little sprites ----
        function drawBit(kind) {
          var c = document.createElement('canvas'), x = c.getContext('2d'), i;
          c.width = c.height = 64; x.translate(32, 32); x.lineJoin = 'round'; x.lineWidth = 5; x.strokeStyle = '#ffffff';
          x.beginPath();
          if (kind === 'heart') { x.fillStyle = '#ff6f9f'; x.moveTo(0, 20); x.bezierCurveTo(-34, -4, -18, -28, 0, -12); x.bezierCurveTo(18, -28, 34, -4, 0, 20); }
          else if (kind === 'star') { x.fillStyle = '#ffc93c'; for (i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 11 : 25; x.lineTo(r * Math.cos(a), r * Math.sin(a)); } x.closePath(); }
          else if (kind === 'note') { x.fillStyle = '#8a5be0'; x.ellipse(-9, 14, 9, 7, -0.3, 0, TAU); x.rect(-3, -20, 4, 34); x.rect(-3, -20, 18, 7); }
          else if (kind === 'feather') { x.fillStyle = '#ffe58a'; x.ellipse(0, 0, 8, 24, 0.5, 0, TAU); }
          else { x.fillStyle = '#ffffff'; for (i = 0; i < 8; i++) { var b = i * Math.PI / 4, q = i % 2 ? 5 : 24; x.lineTo(q * Math.cos(b), q * Math.sin(b)); } x.closePath(); x.strokeStyle = '#ffd1e6'; }
          x.stroke(); x.fill();
          return new T.CanvasTexture(c);
        }
        function burst(kinds, at, n, spread) {
          if (!env || !dancing) return;
          for (var i = 0; i < n; i++) {
            var kind = kinds[i % kinds.length], m = new T.SpriteMaterial({ map: tex[kind] || (tex[kind] = drawBit(kind)), transparent: true, depthWrite: false }), s = new T.Sprite(m);
            var a = Math.random() * TAU, v = spread * (0.5 + Math.random() * 0.6);
            s.position.set(at[0], at[1], at[2] + 6);
            env.scene.add(s);
            bits.push({ s: s, t: now(), life: 0.9 + Math.random() * 0.6, v: [Math.cos(a) * v, Math.abs(Math.sin(a)) * v + 14, 10 + Math.random() * 14], size: 6 + Math.random() * 5, spin: Math.random() * 3 - 1.5, fall: kind === 'feather' ? 10 : 38 });
          }
        }

        // ---- chirps: a few short sine sweeps made on the spot ----
        function chirp(notes) {
          if (!sound) return;
          try {
            audio = audio || new (window.AudioContext || window.webkitAudioContext)();
            notes.forEach(function (f, i) {
              var o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * 0.11;
              o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.5, t + 0.07);
              g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
              o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + 0.12);
            });
          } catch (e) { sound = false; }
        }

        // ---- reactions: each adds to the pose while it runs ----
        var MOVES = {
          nod: [0.7, function (o, t) { o.nod += 0.2 * Math.sin(t * TAU * 1.5) * (1 - t); }],
          shake: [0.8, function (o, t) { o.yawHead += 0.38 * Math.sin(t * TAU * 2.5) * (1 - t); }],
          shimmy: [1, function (o, t) { var s = Math.sin(t * TAU * 3) * hump(t); o.waist += 0.2 * s; o.head -= 0.16 * s; o.wing += 0.3 * hump(t); }],
          twirl: [0.95, function (o, t) { o.yaw += TAU * ease(t); o.y += 9 * hump(t); o.wing += 0.7 * hump(t); }],
          flap: [0.9, function (o, t) { o.wing += (0.45 + 0.45 * Math.sin(t * TAU * 4)) * hump(t); o.y += 5 * hump(t); }],
          tap: [0.9, function (o, t) { o.footL += 0.35 * Math.max(0, Math.sin(t * TAU * 2)); o.footR += 0.35 * Math.max(0, -Math.sin(t * TAU * 2)); o.roll += 0.05 * Math.sin(t * TAU * 2); }],
          hop: [0.75, function (o, t) { o.y += 15 * hump(t); o.footL += 0.3 * hump(t); o.footR += 0.3 * hump(t); o.wing += 0.55 * hump(t); }],
          wave: [1.2, function (o, t) { o.wingR += (0.3 + 0.22 * Math.sin(t * TAU * 3)) * hump(t); o.head -= 0.1 * hump(t); }],
          tilt: [0.9, function (o, t) { o.head += 0.2 * hump(t); o.blink = Math.max(o.blink, t > 0.35 && t < 0.5 ? 1 : 0); }],
          fluffUp: [0.7, function (o, t) { o.yaw += 0.22 * Math.sin(t * TAU * 5) * (1 - t); o.puff += 0.07 * hump(t); }],
          party: [1.5, function (o, t) { o.yaw += TAU * ease(t * 1.25); o.y += 14 * Math.abs(Math.sin(t * Math.PI * 2)); o.wing += 0.5 + 0.4 * Math.sin(t * TAU * 5) - 0.5 * ease(t * 4 - 3); o.head += 0.14 * Math.sin(t * TAU * 3) * (1 - t); }]
        };
        function play(name) {
          if (!dancing) return;
          for (var i = 0; i < acts.length; i++) if (acts[i].name === name && now() - acts[i].t < MOVES[name][0] * 0.6) return;
          acts.push({ name: name, t: now() });
        }
        function bump(v) { if (dancing && Math.abs(sqV) < 3) sqV += v; }
        function drop(slot, how) { if (dancing) slotFx[slot] = { t: now(), how: how }; }
        function where(bone) { // a point in the scene in front of a bone
          var c = rig && rig.mid[bone];
          return c ? [c[0] + env.modelGroup.position.x, c[1], c[2] + env.modelGroup.position.z] : [0, 40, 20];
        }

        // ---- frame ----
        var M = null;
        function about(out, px, py, pz, rx, ry, rz) { // turn about a pivot
          M.e.set(rx, ry, rz); M.a.makeRotationFromEuler(M.e);
          M.b.makeTranslation(px, py, pz); out.multiply(M.b).multiply(M.a); M.b.makeTranslation(-px, -py, -pz); out.multiply(M.b);
          return out;
        }
        function frame() {
          if (!env || !rig) return;
          var t = now(), dt = Math.min(0.05, t - last), i;
          last = t;
          var printing = !env.modelGroup.visible || (document.getElementById('mm-tab-print') || { getAttribute: function () {} }).getAttribute('aria-selected') === 'true';
          podium.visible = !printing; env.plateMesh.parent.visible = printing;
          env.modelGroup.position.set(-rig.off[0], 0, -rig.pivots.footL[2] - (printing ? 0 : 5)); // feet on the middle of the cake
          env.hemi.groundColor.set(printing ? '#1e293b' : '#e8c4d6');
          var lit = document.getElementById('mm-light-modes'), disp = document.getElementById('mm-view-modes');
          still = printing || (lit && lit.value === 'flat') || (disp && disp.value !== 'solid'); // outlines are drawn for the resting pose
          sqV += (-170 * sq - 11 * sqV) * dt; sq = clamp(sq + sqV * dt, -0.2, 0.2);
          var o = { y: 0, yaw: 0, roll: 0, head: 0, yawHead: 0, nod: 0, waist: 0, wing: 0, wingL: 0, wingR: 0, footL: 0, footR: 0, blink: 0, puff: 0 };
          if (dancing) {
            var idle = document.getElementById('mm-tab-color') && document.getElementById('mm-tab-color').getAttribute('aria-selected') === 'true' ? 0.3 : 1; // calmer while painting
            o.head += 0.035 * Math.sin(t * 1.3) * idle; o.waist += 0.03 * Math.sin(t * 1.3 + 1) * idle; o.wing += 0.05 * (1 + Math.sin(t * 2.1)) * idle; o.puff += 0.009 * Math.sin(t * 2.6);
            look[0] += (gaze[0] - look[0]) * Math.min(1, dt * 5); look[1] += (gaze[1] - look[1]) * Math.min(1, dt * 5);
            o.yawHead += look[0] * 0.3 * idle; o.nod += look[1] * 0.14 * idle;
            if (t > blinkAt) { if (t > blinkAt + 0.14) blinkAt = t + 1.8 + Math.random() * 3.2; else o.blink = 1; }
            for (i = acts.length - 1; i >= 0; i--) {
              var u = (t - acts[i].t) / MOVES[acts[i].name][0];
              if (u >= 1) { if (/hop|twirl|party|flap/.test(acts[i].name)) sqV -= 1.6; acts.splice(i, 1); } else MOVES[acts[i].name][1](o, u);
            }
          }
          pose(still ? null : o, t);
          for (i = bits.length - 1; i >= 0; i--) {
            var b = bits[i], q = (t - b.t) / b.life;
            if (q >= 1) { env.scene.remove(b.s); b.s.material.dispose(); bits.splice(i, 1); continue; }
            b.v[1] -= b.fall * dt;
            b.s.position.x += b.v[0] * dt; b.s.position.y += b.v[1] * dt; b.s.position.z += b.v[2] * dt;
            b.s.scale.setScalar(b.size * back(q * 5)); b.s.material.opacity = 1 - ease(q * 2.2 - 1.2); b.s.material.rotation += b.spin * dt;
          }
        }
        function pose(o, t) {
          var P = rig.pivots, B = {}, kids = env.modelGroup.children, bend = P.waist ? clamp(o ? o.waist : 0, -0.12, 0.12) : 0;
          if (o) {
            var root = new T.Matrix4(), sy = 1 + sq + o.puff * 0.4, sx = 1 - sq * 0.55 + o.puff * 0.6;
            root.makeTranslation(0, o.y, 0);
            about(root, rig.off[0], 0, P.footL[2], 0, o.yaw + TURN, o.roll);
            M.b.makeTranslation(rig.off[0], 0, P.footL[2]); root.multiply(M.b); M.b.makeScale(sx, sy, sx); root.multiply(M.b); M.b.makeTranslation(-rig.off[0], 0, -P.footL[2]); root.multiply(M.b);
            B.chest = root;
            B.tummy = P.waist ? about(root.clone(), P.waist[0], P.waist[1], P.waist[2], 0, bend, 0) : root;
            B.tail = P.tail ? about(B.tummy.clone(), P.tail[0], P.tail[1], P.tail[2], 0, bend * 1.2, 0) : root;
            B.head = about(B.chest.clone(), P.neck[0], P.neck[1], P.neck[2], o.nod, o.yawHead, o.head - 0.1);
            B.wingL = about(B.chest.clone(), P.wingL[0], P.wingL[1], P.wingL[2], 0, 0, -(o.wing + o.wingL));
            B.wingR = about(B.chest.clone(), P.wingR[0], P.wingR[1], P.wingR[2], 0, 0, o.wing * (rig.holding ? 0.4 : 1) + o.wingR);
            B.footL = about(root.clone(), P.footL[0], P.footL[1], P.footL[2], 0, 0, -o.footL);
            B.footR = about(root.clone(), P.footR[0], P.footR[1], P.footR[2], 0, 0, o.footR);
          }
          kids.forEach(function (m) {
            var info = rig.parts[m.name];
            if (!info || !m.isMesh) return;
            m.matrixAutoUpdate = false;
            if (!o) { m.matrix.identity(); return; }
            m.matrix.copy(B[info.bone] || B.chest);
            if (o.blink && (m.name === 'eyes' || m.name === 'shine') && rig.eyeY !== null) squeeze(m.matrix, 0, rig.eyeY, 0, 1, 0.12, 1);
            var fx = info.slot && slotFx[info.slot];
            if (!fx) return;
            var u = (t - fx.t) / (fx.how === 'drop' ? 0.75 : 0.55), c = rig.slotMid[info.slot + (info.bone === 'footL' ? 'L' : '')] || rig.slotMid[info.slot];
            if (u >= 1) return;
            if (fx.how === 'drop') { M.b.makeTranslation(0, 46 * bounce(u), 0); m.matrix.multiply(M.b); }
            else if (fx.how === 'slide') { M.b.makeTranslation(0, 0, 40 * (1 - back(u))); m.matrix.multiply(M.b); }
            else { var k = Math.max(0.02, back(u)); squeeze(m.matrix, c[0], c[1], c[2], k, k, k); }
          });
        }
        function squeeze(m, x, y, z, a, b, c) { M.b.makeTranslation(x, y, z); m.multiply(M.b); M.b.makeScale(a, b, c); m.multiply(M.b); M.b.makeTranslation(-x, -y, -z); m.multiply(M.b); }

        function start(e) {
          env = e; T = e.THREE; last = now();
          M = { a: new T.Matrix4(), b: new T.Matrix4(), e: new T.Euler() };
          e.plateMesh.material.color.set('#e9cfdf');
          podium = new T.Group();
          function tier(r0, r1, h, y, color) { var m = new T.Mesh(new T.CylinderGeometry(r0, r1, h, 72), new T.MeshStandardMaterial({ color: color, roughness: 0.95 })); m.position.y = y; podium.add(m); }
          tier(56, 57, 4, -2.3, '#fff6ea'); tier(57.6, 57.6, 1.5, -2.6, '#ff9cc4'); tier(66, 68, 6, -7.4, '#ffd3e4');
          for (var i = 0; i < 20; i++) { var d = new T.Mesh(new T.SphereGeometry(2.1, 14, 10), new T.MeshStandardMaterial({ color: i % 2 ? '#fff6ea' : '#ffe27a', roughness: 0.9 })); d.position.set(62 * Math.sin(i / 20 * TAU), -4, 62 * Math.cos(i / 20 * TAU)); podium.add(d); }
          var c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 128;
          var g = x.createRadialGradient(64, 64, 6, 64, 64, 62); g.addColorStop(0, 'rgba(150,90,120,0.42)'); g.addColorStop(1, 'rgba(150,90,120,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
          var sh = new T.Mesh(new T.PlaneGeometry(66, 34), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.y = -0.2; podium.add(sh);
          e.scene.add(podium);
          window.addEventListener('pointermove', function (ev) {
            var r = e.container.getBoundingClientRect();
            gaze = [clamp((ev.clientX - r.left - r.width / 2) / r.width, -1, 1), clamp((ev.clientY - r.top - r.height / 2) / r.height, -1, 1)];
          }, { passive: true });
        }
        return {
          start: start, frame: frame, play: play, bump: bump, drop: drop, chirp: chirp, live: function () { return !!env; },
          burst: function (kinds, bone, n, spread) { if (env) burst(kinds, where(bone), n, spread || 26); },
          setRig: function (r) { rig = r; },
          dancing: function (v) { if (v !== undefined) { dancing = v; acts = []; slotFx = {}; sq = sqV = 0; } return dancing; },
          sound: function (v) { if (v !== undefined) sound = v; return sound; }
        };
      })();
