      // =======================================================================
      // Arcade stage (source: tools/item-clicker/stage.js): the glowing pedestal, the button that really clicks, fidget pieces that
      // really turn, sounds and sparkles. Only what is on screen moves; exports come from build() and printMeshes().
      // =======================================================================
      var Arcade = (function () {
        var env = null, T = null, rig = null, M = null, last = 0, bits = [], pad = null, inside = null, tex = {}, audio = null, still = false, wide = 0, hopT = -9, tickAt = {};
        var lively = !(typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches), sound = true, peek = 0, peekTo = 0;
        var cap = { at: 0, to: 0, release: 0 }, spin = {}, onScore = null, KEYS = ['clicky', 'tactile', 'linear'], feel = 'clicky';
        function now() { return performance.now() / 1000; }
        function back(t) { t = clamp(t, 0, 1) - 1; return 1 + 2.7 * t * t * t + 1.7 * t * t; }
        // ---- Sounds, made on the spot: a short burst of noise and a low knock ----
        function noise(when, long, freq, loud, low) {
          var n = Math.ceil(audio.sampleRate * long), b = audio.createBuffer(1, n, audio.sampleRate), d = b.getChannelData(0), s = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain();
          for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
          s.buffer = b; f.type = low ? 'lowpass' : 'bandpass'; f.frequency.value = freq; f.Q.value = low ? 0.4 : 1.6; g.gain.value = loud;
          s.connect(f); f.connect(g); g.connect(audio.destination); s.start(when);
        }
        function tone(f, when, long, loud, kind) {
          var o = audio.createOscillator(), g = audio.createGain();
          o.type = kind || 'triangle'; o.frequency.setValueAtTime(f, when); o.frequency.exponentialRampToValueAtTime(f * 0.7, when + long);
          g.gain.setValueAtTime(loud, when); g.gain.exponentialRampToValueAtTime(0.0001, when + long);
          o.connect(g); g.connect(audio.destination); o.start(when); o.stop(when + long + 0.01);
        }
        function play(what) {
          if (!sound) return;
          try {
            audio = audio || new (window.AudioContext || window.webkitAudioContext)();
            if (audio.state === 'suspended') audio.resume();
            var t = audio.currentTime + 0.001;
            if (what === 'down') { if (feel === 'clicky') { noise(t, 0.012, 4200, 1.1); noise(t + 0.016, 0.03, 1500, 0.7); } else noise(t, 0.03, feel === 'linear' ? 700 : 1300, 0.6); tone(170, t + 0.012, 0.06, 0.22); }
            else if (what === 'up') { if (feel === 'clicky') noise(t, 0.01, 5200, 0.8); noise(t + 0.004, 0.024, 1100, 0.45, true); }
            else if (what === 'tick') noise(t, 0.008, 3000, 0.35);
            else if (what === 'snap') { noise(t, 0.012, 2600, 0.8); tone(520, t + 0.01, 0.07, 0.14); tone(780, t + 0.07, 0.09, 0.12); }
            else if (what === 'nope') { tone(190, t, 0.09, 0.14, 'square'); tone(140, t + 0.1, 0.13, 0.12, 'square'); }
            else if (what === 'pick') { tone(440, t, 0.06, 0.12, 'square'); tone(660, t + 0.06, 0.09, 0.1, 'square'); }
            else if (what === 'win') [523, 659, 784, 1047].forEach(function (f, i) { tone(f, t + i * 0.07, 0.12, 0.1, 'square'); });
          } catch (e) { sound = false; }
        }
        // ---- Sprites ----
        function draw(kind) {
          var c = document.createElement('canvas'), x = c.getContext('2d'), i, a, r;
          c.width = c.height = 64;
          if (kind[0] === '#') { x.fillStyle = kind; x.fillRect(12, 12, 40, 40); x.fillStyle = 'rgba(255,255,255,0.45)'; x.fillRect(12, 12, 40, 8); x.fillRect(12, 12, 8, 40); } // a pixel
          else { x.translate(32, 32); x.fillStyle = '#fff27a'; x.beginPath(); for (i = 0; i < 10; i++) { a = -Math.PI / 2 + i * Math.PI / 5; r = i % 2 ? 12 : 28; x.lineTo(r * Math.cos(a), r * Math.sin(a)); } x.closePath(); x.fill(); }
          return new T.CanvasTexture(c);
        }
        function label(text) {
          var c = document.createElement('canvas'), x = c.getContext('2d');
          c.width = 256; c.height = 128; x.font = '700 92px Fredoka, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 16; x.lineJoin = 'round'; x.strokeStyle = '#2a1148'; x.strokeText(text, 128, 66); x.fillStyle = '#e4ff4f'; x.fillText(text, 128, 66);
          return new T.CanvasTexture(c);
        }
        function sprite(map, at, v, life, size, w, own) {
          var s = new T.Sprite(new T.SpriteMaterial({ map: map, transparent: true, depthWrite: false, depthTest: !own }));
          s.position.set(at[0], at[1], at[2]); s.scale.set(0.01, 0.01, 1); env.scene.add(s);
          bits.push({ s: s, t: now(), v: v, life: life, size: size, w: w || 1, own: own, spin: own ? 0 : Math.random() * 6 - 3 });
        }
        function burst(at, n, kinds) {
          if (!env || !lively) return;
          kinds = kinds || ['star', '#e4ff4f', '#ff5db1', '#43e8ff', '#ffb52e'];
          for (var i = 0; i < n; i++) { var k = kinds[i % kinds.length], a = Math.random() * TAU, v = 22 + Math.random() * 26; sprite(tex[k] || (tex[k] = draw(k)), at, [Math.cos(a) * v, 26 + Math.random() * 34, Math.sin(a) * v], 0.6 + Math.random() * 0.5, 2.6 + Math.random() * 2.4); }
        }
        function top() { var b = rig.box.cap; return [(b[0] + b[3]) / 2, b[4], (b[2] + b[5]) / 2]; }
        // ---- The button ----
        function press() { if (cap.to) return; cap.to = 1; cap.release = 0; play('down'); }
        function lift() { if (!cap.to) return; cap.to = 0; play('up'); if (onScore) { var n = onScore(); if (lively && rig) { sprite(label('+1'), top(), [Math.random() * 8 - 4, 22, 0], 0.7, 9, 2, true); if (n % 25 === 0) { burst(top(), 26); play('win'); } else burst(top(), 4); } } }
        function click() { press(); cap.release = now() + 0.1; }
        // ---- Pieces: `turn` adds speed (radians a second), `nudge` moves by an amount ----
        function piece(b) { return spin[b] || (spin[b] = { a: 0, v: 0, x: 0, to: 0 }); }
        function flick(b, v) { var q = piece(b.replace(/b$/, '')); q.v = clamp(q.v + v, -40, 40); if (!q.to) q.to = 1; q.to = -q.to; }
        function nudge(b, d) { var q = piece(b.replace(/b$/, '')); q.a += d; q.v = 0; }
        function conv(v) { return new T.Vector3(v[0], v[2], -v[1]); }
        function toPage(v) { return [v[0] + rig.off[0], v[2] + rig.off[1], -v[1] + rig.off[2]]; }
        function toPrint(p) { return [p.x - rig.off[0], -(p.z - rig.off[2]), p.y - rig.off[1]]; }
        function around(m, at, axis, angle, move) { // m = turn about an axis through a point, then a shift along `move`
          m.makeRotationAxis(axis, angle); M.b.makeTranslation(-at.x, -at.y, -at.z); m.multiply(M.b);
          M.b.makeTranslation(at.x + (move ? move.x : 0), at.y + (move ? move.y : 0), at.z + (move ? move.z : 0)); return m.premultiply(M.b);
        }
        function poses(t, dt) {
          var out = { body: new T.Matrix4(), cap: new T.Matrix4() }, going = false, step = dt / 0.045;
          if (cap.release && t > cap.release) { cap.release = 0; lift(); }
          if (cap.at !== cap.to) { cap.at += clamp(cap.to - cap.at, -step * 0.6, step); going = true; }
          if (Math.abs(peek - peekTo) > 0.002) { peek += (peekTo - peek) * Math.min(1, dt * 7); going = true; } else peek = peekTo;
          out.cap.makeTranslation(0, -TRAVEL * cap.at + 26 * peek, 0);
          rig.L.seats.forEach(function (S) {
            var b = 'f' + S.id, q = piece(b), n = conv(S.n), at = conv(S.o).add(new T.Vector3(rig.off[0], rig.off[1], rig.off[2])), K = S.k, kick = Math.abs(q.v) > 0.02;
            if (kick) {
              var was = Math.floor(q.a / 0.42); q.a += q.v * dt; q.v *= Math.exp(-dt * (K === 'spinner' ? 0.7 : K === 'roller' ? 1.4 : 2.6)); going = true;
              if (Math.floor(q.a / 0.42) !== was && K !== 'spinner' && t - (tickAt[b] || 0) > 0.03) { tickAt[b] = t; play('tick'); }
            } else q.v = 0;
            if (K === 'roller') { out[b] = new T.Matrix4(); out[b + 'b'] = around(new T.Matrix4(), at.clone().addScaledVector(n, 11.7), conv(S.u), q.a); }
            else if (K === 'slider') { var goal = 3.5 * (q.to || 0); if (Math.abs(goal - q.x) > 0.02) { q.x += (goal - q.x) * Math.min(1, dt * 14); going = true; } out[b] = new T.Matrix4(); out[b + 'b'] = new T.Matrix4().makeTranslation(S.u[0] * q.x, S.u[2] * q.x, -S.u[1] * q.x); }
            else if (K === 'bolt') { var lim = TAU * 0.75; if (q.a < 0) { q.a = 0; q.v = Math.abs(q.v) * 0.3; } if (q.a > lim) { q.a = lim; q.v = -Math.abs(q.v) * 0.3; } out[b] = new T.Matrix4(); out[b + 'b'] = around(new T.Matrix4(), at, n, q.a, n.clone().multiplyScalar(q.a / TAU * 2.5)); }
            else out[b] = around(new T.Matrix4(), at, n, q.a);
          });
          var hop = (t - hopT) / 0.42; // a new clicker drops onto the pedestal
          if (lively && hop < 1) { going = true; var y = 14 * (1 - hop) * Math.abs(Math.cos(hop * Math.PI * 1.5)); M.a.makeTranslation(0, y, 0); Object.keys(out).forEach(function (k) { out[k].premultiply(M.a); }); }
          return [out, going];
        }
        function picked(id) { var b = document.getElementById(id); return b && b.getAttribute('aria-selected') === 'true'; }
        function raise(now) { // flat things are better seen from above: the front view opens looking down
          var c = env.camera.position, o = env.controls.target, z = c.z - o.z, y = c.y - o.y;
          if (!now && (Math.abs(c.x - o.x) > 1e-6 || Math.abs(y - 0.2 * z) > Math.abs(z) * 1e-5)) return;
          var d = Math.hypot(y, z), a = 50 / 360 * TAU, s = 14 / 360 * TAU;
          c.set(o.x + d * Math.cos(a) * Math.sin(-s), o.y + d * Math.sin(a), o.z + d * Math.cos(a) * Math.cos(s)); env.controls.update();
        }
        function frame() {
          if (!env || !rig) return false;
          var t = now(), dt = Math.min(0.05, t - last), i, printing = !env.modelGroup.visible || picked('mm-tab-print'), was = still;
          last = t; raise();
          pad.visible = !printing; env.plateMesh.parent.visible = printing;
          env.hemi.groundColor.set(printing ? '#1e293b' : '#b79be0');
          var lit = document.getElementById('mm-light-modes'), disp = document.getElementById('mm-view-modes');
          still = printing || (lit && lit.value === 'flat') || (disp && disp.value !== 'solid'); // outlines need the resting pose
          var goal = Math.max(rig.reach * 1.16, 34), busy = Math.abs(goal - wide) > 0.05;
          wide += (goal - wide) * (wide ? Math.min(1, dt * 7) : 1); pad.scale.set(wide / 40, 1, wide / 40);
          var q = poses(t, dt);
          env.modelGroup.children.forEach(function (m) { if (!m.isMesh) return; m.matrixAutoUpdate = false; var p = !still && q[0][rig.bone[m.name]]; if (p) m.matrix.copy(p); else m.matrix.identity(); });
          if (inside) { inside.visible = !still && peek > 0.01 && env.modelGroup.visible; inside.position.set(rig.off[0], rig.off[1] + PLATE + 13 * peek, rig.off[2]); }
          for (i = bits.length - 1; i >= 0; i--) {
            var b = bits[i], u = (t - b.t) / b.life;
            if (u >= 1) { env.scene.remove(b.s); if (b.own) b.s.material.map.dispose(); b.s.material.dispose(); bits.splice(i, 1); continue; }
            if (!b.own) b.v[1] -= 90 * dt;
            b.s.position.x += b.v[0] * dt; b.s.position.y += b.v[1] * dt; b.s.position.z += b.v[2] * dt;
            var z = b.size * back(u * 6); b.s.scale.set(z * b.w, z, 1); b.s.material.opacity = u > 0.6 ? (1 - u) / 0.4 : 1; b.s.material.rotation += b.spin * dt;
          }
          return (!still && q[1]) || busy || bits.length > 0 || was !== still;
        }
        function geometry(t) { var d = drawable(t), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(d.position, 3)); g.setAttribute('normal', new T.BufferAttribute(d.normal, 3)); g.setIndex(new T.BufferAttribute(d.index, 1)); return g; }
        function start(e) {
          env = e; T = e.THREE; last = now(); M = { a: new T.Matrix4(), b: new T.Matrix4() };
          e.plateMesh.material.color.set('#3a2360');
          pad = new T.Group();
          function mat(c, glow) { return new T.MeshStandardMaterial({ color: c, roughness: 0.55, emissive: glow ? c : '#000000', emissiveIntensity: glow || 0 }); }
          function disc(r0, r1, h, y, c, glow) { var m = new T.Mesh(new T.CylinderGeometry(r0, r1, h, 96), mat(c, glow)); m.position.y = y; m.receiveShadow = true; pad.add(m); }
          function ring(r, w, c, y) { var m = new T.Mesh(new T.TorusGeometry(r, w, 10, 120), mat(c, 0.9)); m.rotation.x = Math.PI / 2; m.position.y = y; m.scale.z = 0.5; pad.add(m); }
          disc(40, 40, 1.6, -0.9, '#8a55d6'); disc(43, 46, 4, -3.8, '#4b2391'); disc(49, 52, 3, -7.3, '#33166b');
          ring(41.4, 0.7, '#e4ff4f', -1.6); ring(47.6, 0.5, '#ff5db1', -5.6); ring(33, 0.22, '#c9a4ff', -0.05); ring(25, 0.14, '#b98cf7', -0.05);
          for (var i = 0; i < 16; i++) { var a = i / 16 * TAU, s = new T.Mesh(new T.SphereGeometry(0.9, 12, 8), mat(i % 2 ? '#43e8ff' : '#ffb52e', 0.9)); s.position.set(50 * Math.sin(a), -6, 50 * Math.cos(a)); pad.add(s); }
          e.scene.add(pad);
          inside = new T.Group(); inside.visible = false;
          [['mx_housing', '#2f3547'], ['mx_stem', '#4aa3ff']].forEach(function (q) { var t = baked(q[0]), o = new Float32Array(t.length); for (var i = 0; i < t.length; i += 3) { o[i] = t[i]; o[i + 1] = t[i + 2]; o[i + 2] = -t[i + 1]; } inside.add(new T.Mesh(geometry(o), mat(q[1]))); });
          e.scene.add(inside);
          var front = document.querySelector('.mm-view-buttons button'); if (front) front.addEventListener('click', function () { if (!picked('mm-tab-print')) raise(true); });
        }
        return {
          start: start, frame: frame, press: press, lift: lift, click: click, flick: flick, nudge: nudge, burst: burst, play: play, toPage: function (v) { return toPage(v); }, toPrint: toPrint, conv: conv, geometry: geometry,
          env: function () { return env; }, rig: function () { return rig; }, setRig: function (r) { rig = r; }, hop: function () { hopT = now(); }, onScore: function (f) { onScore = f; }, top: top, moving: function () { return still; },
          release: function () { cap.to = 0; }, // lets the button up without counting it
          peek: function (v) { if (v !== undefined) peekTo = v ? 1 : 0; return !!peekTo; },
          feel: function (v) { if (v !== undefined) feel = KEYS[v]; return KEYS.indexOf(feel); },
          lively: function (v) { if (v !== undefined) lively = v; return lively; },
          sound: function (v) { if (v !== undefined) sound = v; return sound; }
        };
      })();
