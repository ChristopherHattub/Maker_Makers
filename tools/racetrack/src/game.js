      // ======================================================================================================
      // TRY IT OUT: a race on the track exactly as it lies on the table. Cars, camera, controls, sound and the race itself.
      // ======================================================================================================
      var car = { id: 'comet', color: '#e23b3b' }, rivals = 2, G = null, gm = {}, input = { gas: 0, brake: 0, left: 0, right: 0, nitro: 0 }, touchPlay = false, BEST = 'mm-racetrack-best', sound = null, soundOn = true;
      var PAINTS = [['#e23b3b', 'Red'], ['#2f8fe6', 'Blue'], ['#ffc53a', 'Yellow'], ['#3fae5a', 'Green'], ['#ff7fae', 'Pink'], ['#8f7bf0', 'Purple'], ['#ff8a2b', 'Orange'], ['#23283a', 'Black']];
      var LEFT_PIC = '<path d="M15 5 8 12l7 7"/>', RIGHT_PIC = '<path d="m9 5 7 7-7 7"/>';

      // ---- sound: a small synthesizer, no files ----
      function audio() {
        if (sound || !soundOn) return sound;
        var A = window.AudioContext || window.webkitAudioContext;
        if (!A) return null;
        try {
          var x = new A(), out = x.createGain(), o1 = x.createOscillator(), o2 = x.createOscillator(), f = x.createBiquadFilter(), g = x.createGain(), n = x.createBufferSource(), nb = x.createBuffer(1, x.sampleRate, x.sampleRate), nf = x.createBiquadFilter(), ng = x.createGain(), d = nb.getChannelData(0), i;
          for (i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
          out.gain.value = 0.5; out.connect(x.destination);
          o1.type = 'sawtooth'; o2.type = 'square'; f.type = 'lowpass'; f.frequency.value = 500; g.gain.value = 0;
          o1.connect(f); o2.connect(f); f.connect(g); g.connect(out); o1.start(); o2.start();
          n.buffer = nb; n.loop = true; nf.type = 'bandpass'; nf.frequency.value = 1500; ng.gain.value = 0; n.connect(nf); nf.connect(ng); ng.connect(out); n.start();
          sound = { x: x, out: out, o1: o1, o2: o2, f: f, g: g, ng: ng, nf: nf, nb: nb };
        } catch (e) { sound = null; }
        return sound;
      }
      function tone(fr, len, type, vol, slide, when) {
        var S = sound; if (!S || !soundOn) return;
        var t = S.x.currentTime + (when || 0), o = S.x.createOscillator(), g = S.x.createGain();
        o.type = type || 'triangle'; o.frequency.setValueAtTime(fr, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + len);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.2, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
        o.connect(g); g.connect(S.out); o.start(t); o.stop(t + len + 0.03);
      }
      function hiss(len, fr, vol) {
        var S = sound; if (!S || !soundOn) return;
        var t = S.x.currentTime, n = S.x.createBufferSource(), f = S.x.createBiquadFilter(), g = S.x.createGain();
        n.buffer = S.nb; f.type = 'lowpass'; f.frequency.setValueAtTime(fr, t); f.frequency.exponentialRampToValueAtTime(fr * 0.25, t + len);
        g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
        n.connect(f); f.connect(g); g.connect(S.out); n.start(t, Math.random() * 0.5); n.stop(t + len);
      }
      function hush() { if (sound) { sound.g.gain.value = 0; sound.ng.gain.value = 0; } }
      var FX = { star: function () { tone(880, 0.12, 'triangle', 0.2); tone(1320, 0.2, 'triangle', 0.2, 0, 0.08); }, boost: function () { tone(220, 0.35, 'sawtooth', 0.12, 700); }, rail: function () { hiss(0.12, 2600, 0.22); }, knock: function () { tone(180, 0.16, 'square', 0.16, 70); hiss(0.1, 1800, 0.2); }, crash: function () { tone(120, 0.25, 'square', 0.2, 45); hiss(0.25, 1400, 0.4); }, oil: function () { tone(700, 0.5, 'sine', 0.14, 180); }, splash: function () { hiss(0.7, 2400, 0.5); tone(300, 0.4, 'sine', 0.14, 90); }, land: function () { tone(110, 0.12, 'sine', 0.3, 50); }, lap: function () { [660, 880, 1100].forEach(function (f, i) { tone(f, 0.14, 'triangle', 0.18, 0, i * 0.08); }); }, bump: function () { tone(150, 0.1, 'square', 0.12, 80); }, win: function () { [523, 659, 784, 1047, 784, 1047].forEach(function (f, i) { tone(f, 0.2, 'triangle', 0.2, 0, i * 0.13); }); } };

      // ---- the scene: the track as one mesh, a desk around it, cars and dust ----
      function mergeTrack(live) { // everything that stands still, in the colours of the theme
        var L = [], nv = 0, ni = 0, g = new T.BufferGeometry(), a = 0, b = 0;
        table.updateMatrixWorld(true);
        var inv = new T.Matrix4().copy(table.matrixWorld).invert(), take = function (m) { var S = m.geometry; m.updateMatrixWorld(true); L.push([S, new T.Matrix4().multiplyMatrices(inv, m.matrixWorld)]); nv += S.attributes.position.count; ni += S.index.count; };
        Object.keys(views).forEach(function (u) { var v = views[u]; v.h = v.vz = 0; v.wait = 0; v.g.visible = true; v.g.position.set(v.it.x * HALF, v.it.y * HALF, v.it.z * LEVEL); v.g.updateMatrixWorld(true); v.g.children.forEach(take); Object.keys(v.props).forEach(function (k) { v.props[k].m.scale.setScalar(1); if (!live[u + k]) take(v.props[k].m); }); });
        legs.forEach(take);
        var P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = new Float32Array(nv * 3), I = new Uint32Array(ni), v3 = new T.Vector3(), nm = new T.Matrix3(), i;
        L.forEach(function (q) {
          var S = q[0], p = S.attributes.position, n = S.attributes.normal, idx = S.index.array;
          nm.setFromMatrix4(q[1]);
          for (i = 0; i < p.count; i++) { v3.fromBufferAttribute(p, i).applyMatrix4(q[1]).toArray(P, (a + i) * 3); v3.fromBufferAttribute(n, i).applyMatrix3(nm).toArray(N, (a + i) * 3); }
          C.set(S.attributes.color.array, a * 3);
          for (i = 0; i < idx.length; i++) I[b + i] = idx[i] + a;
          a += p.count; b += idx.length;
        });
        g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setIndex(new T.BufferAttribute(I, 1));
        g.computeBoundingSphere();
        var m = new T.Mesh(g, material('base')); m.castShadow = m.receiveShadow = true;
        return m;
      }
      function canvasTex(w, h, fn) { var c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return new T.CanvasTexture(c); }
      function makeDesk(r) { // r: the mat, [x0, y0, x1, y1]. A child's desk at dusk: wood, pencils, a mug, a ruler, an eraser and books
        var D = new T.Group(), M = function (c, ro) { return new T.MeshStandardMaterial({ color: c, roughness: ro === undefined ? 0.6 : ro }); }, add = function (g, m, x, y, z, rx, ry, rz, to) { var o = new T.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx || 0, ry || 0, rz || 0); o.castShadow = o.receiveShadow = true; (to || D).add(o); return o; };
        var wood = canvasTex(1024, 512, function (g, w, h) { var i; g.fillStyle = '#b5794a'; g.fillRect(0, 0, w, h); for (i = 0; i < 4; i++) { g.fillStyle = ['#b87c4c', '#ad7143', '#bd8455', '#b07546'][i]; g.fillRect(0, i * h / 4, w, h / 4); g.fillStyle = 'rgba(70,35,15,.55)'; g.fillRect(0, i * h / 4, w, 3); } for (i = 0; i < 230; i++) { g.strokeStyle = 'rgba(90,48,20,' + (0.05 + (i * 37 % 10) / 90) + ')'; g.lineWidth = 1 + i % 3; var y = (i * 71.7) % h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + (i % 7) - 3, w * 0.7, y - (i % 5) + 2, w, y); g.stroke(); } });
        wood.wrapS = wood.wrapT = T.RepeatWrapping; wood.repeat.set(1 / 1500, 1 / 1000); wood.anisotropy = 4;
        var X0 = r[0] - 900, X1 = r[2] + 900, Y0 = r[1] - 700, Y1 = r[3] + 900, s = new T.Shape(), top;
        s.moveTo(X0, Y0); s.lineTo(X1, Y0); s.lineTo(X1, Y1); s.lineTo(X0, Y1); s.closePath();
        top = new T.ExtrudeGeometry(s, { depth: 70, bevelEnabled: false });
        add(top, new T.MeshStandardMaterial({ map: wood, roughness: 0.62 }), 0, 0, -78.5);
        // pencils along the mat
        var pencil = function (x, y, a, c) {
          var p = new T.Group(), R = 34, hex = new T.CylinderGeometry(R, R, 900, 6); p.position.set(x, y, R - 9); p.rotation.z = a; D.add(p);
          add(hex, M(c, 0.4), 0, 0, 0, 0, 0, 0, p); add(new T.CylinderGeometry(R * 0.98, R * 0.98, 70, 24), M('#c9d3df', 0.3), 0, -485, 0, 0, 0, 0, p); add(new T.CylinderGeometry(R * 0.95, R * 0.95, 60, 24), M('#ff8fa8'), 0, -548, 0, 0, 0, 0, p);
          add(new T.CylinderGeometry(9, R, 120, 24), M('#f0cf9e'), 0, 510, 0, 0, 0, 0, p); add(new T.CylinderGeometry(0.5, 9, 34, 16), M(c, 0.4), 0, 587, 0, 0, 0, 0, p);
        };
        pencil((r[0] + r[2]) / 2 - 300, r[3] + 160, PI / 2 + 0.09, '#ffc53a'); pencil((r[0] + r[2]) / 2 + 60, r[3] + 270, PI / 2 - 0.06, '#e2483b'); pencil(r[2] + 180, (r[1] + r[3]) / 2 - 200, 0.12, '#3f8fe0');
        // ruler in front
        var ruler = canvasTex(2048, 128, function (g, w, h) { var i; g.fillStyle = '#ffd85e'; g.fillRect(0, 0, w, h); g.fillStyle = '#5a3a10'; for (i = 0; i <= 150; i++) g.fillRect(14 + i * (w - 28) / 150, 0, 3, i % 10 ? (i % 5 ? 26 : 40) : 58); g.font = 'bold 34px sans-serif'; g.textAlign = 'center'; for (i = 0; i <= 15; i++) g.fillText(String(i), 24 + i * (w - 60) / 15, 100); });
        var rb = new T.BoxGeometry(1800, 180, 10), rm = [M('#e0b53c'), M('#e0b53c'), M('#e0b53c'), M('#e0b53c'), new T.MeshStandardMaterial({ map: ruler, roughness: 0.5 }), M('#e0b53c')];
        add(rb, rm, (r[0] + r[2]) / 2 + 80, r[1] - 190, -3, 0, 0, 0.03);
        // mug
        var mug = new T.Group(), prof = [[0, 0], [150, 0], [162, 12], [162, 330], [156, 340], [146, 334], [146, 40], [0, 34]].map(function (p) { return new T.Vector2(p[0], p[1]); });
        add(new T.LatheGeometry(prof, 48), new T.MeshStandardMaterial({ color: '#ff6b5e', roughness: 0.35, side: 2 }), 0, 0, 0, PI / 2, 0, 0, mug); add(new T.TorusGeometry(88, 22, 14, 36, PI * 1.1), M('#ff6b5e', 0.35), 150, 0, 170, PI / 2, 0, -PI * 0.55, mug); add(new T.CylinderGeometry(146, 146, 4, 40), M('#4a2a1a', 0.3), 0, 0, 262, PI / 2, 0, 0, mug);
        mug.position.set(r[2] + 330, r[3] + 160, -8); mug.rotation.z = -0.7; D.add(mug);
        // books
        [['#2f6fb8', 560, 400, 78], ['#e8a13a', 520, 370, 62], ['#4fa36a', 470, 350, 70]].reduce(function (z, b, i) { var o = add(new T.BoxGeometry(b[1], b[2], b[3]), M(b[0], 0.7), r[0] - 420, r[3] + 120, z + b[3] / 2, 0, 0, 0.2 - i * 0.16); add(new T.BoxGeometry(b[1] - 14, b[2] + 1, b[3] - 18), M('#fff6e2', 0.9), 8, -5, 0, 0, 0, 0, o); return z + b[3]; }, -8);
        // eraser
        add(new T.BoxGeometry(230, 120, 70), M('#fafafa'), r[0] - 190, r[1] + 220, 27, 0, 0, 0.5); add(new T.BoxGeometry(150, 124, 74), M('#2f8fe6'), r[0] - 172, r[1] + 230, 27, 0, 0, 0.5);
        // the room: a dusk sky with soft lights
        var sky = canvasTex(1024, 512, function (g, w, h) { var a = g.createLinearGradient(0, 0, 0, h), i; a.addColorStop(0, '#0b1c40'); a.addColorStop(0.34, '#1b3f7c'); a.addColorStop(0.5, '#4f7fc0'); a.addColorStop(0.56, '#6f95c6'); a.addColorStop(1, '#20304f'); g.fillStyle = a; g.fillRect(0, 0, w, h); for (i = 0; i < 46; i++) { var x = (i * 197.3) % w, y = h * (0.14 + ((i * 53) % 100) / 280), R = 9 + (i * 29) % 26, c = ['255,214,140', '120,230,255', '255,160,190'][i % 3], q = g.createRadialGradient(x, y, R * 0.5, x, y, R); q.addColorStop(0, 'rgba(' + c + ',.17)'); q.addColorStop(0.85, 'rgba(' + c + ',.24)'); q.addColorStop(1, 'rgba(' + c + ',0)'); g.fillStyle = q; g.fillRect(x - R, y - R, R * 2, R * 2); } });
        var dome = new T.Mesh(new T.SphereGeometry(6500, 32, 20), new T.MeshBasicMaterial({ map: sky, side: 1, depthWrite: false })); dome.rotation.x = PI / 2; D.add(dome);
        return D;
      }
      function makeCar(id, color) {
        var g = new T.Group(), body = new T.Group(), M = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.05 }), W = [];
        var b = new T.Mesh(geometryOf(shapeOf('car', id), { body: color }), M); b.castShadow = true; body.add(b);
        CARS[id].wheels.forEach(function (w) { [1, -1].forEach(function (s) { var m = new T.Mesh(geometryOf(shapeOf('wheel', id)), M), h = new T.Group(); m.scale.set(w[2], w[3], w[2]); if (s < 0) m.rotation.z = PI; h.position.set(w[0], w[1] * s, w[2]); m.castShadow = true; h.add(m); g.add(h); W.push({ h: h, m: m, r: w[2], s: s, front: w[0] > 0 }); }); });
        g.add(body);
        var s = new T.Shape(); s.absellipse(0, 0, 27, 14, 0, TAU);
        if (!mats.blob) mats.blob = new T.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.22, depthWrite: false });
        var blob = new T.Mesh(new T.ShapeGeometry(s, 20), mats.blob); // where a flying car comes down
        table.add(g); table.add(blob);
        return { g: g, body: body, wheels: W, blob: blob, roll: 0 };
      }
      var dust = null;
      function puff(x, y, z, c, r, life, vx, vy, vz, fall) { if (calm && c !== 'star') return; var p = dust.list[dust.next = (dust.next + 1) % dust.list.length]; p.x = x; p.y = y; p.z = z; p.c = c; p.r = r; p.t = 0; p.life = life; p.vx = vx || 0; p.vy = vy || 0; p.vz = vz || 0; p.g = fall || 0; p.on = true; }
      function dustStep(dt) {
        var m4 = new T.Matrix4(), col = new T.Color();
        dust.list.forEach(function (p, i) {
          var k = 0;
          if (p.on) { p.t += dt; k = p.t / p.life; if (k >= 1) { p.on = false; k = 0; } else { p.vz -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z = Math.max(1, p.z + p.vz * dt); k = p.r * (p.g ? 1 - k * 0.7 : 0.5 + k) * (k > 0.7 ? (1 - k) / 0.3 : 1); } }
          m4.makeScale(k || 1e-6, k || 1e-6, k || 1e-6); m4.setPosition(p.x || 0, p.y || 0, p.z || 0); dust.m.setMatrixAt(i, m4);
          if (p.on) { col.set(p.c); dust.m.setColorAt(i, col); }
        });
        dust.m.instanceMatrix.needsUpdate = true; if (dust.m.instanceColor) dust.m.instanceColor.needsUpdate = true;
      }

      // ---- the game's own controls and cards over the view ----
      function buildGame(c) {
        gm.root = el('div', 'mm-game rt-game'); gm.root.hidden = true;
        gm.stats = el('div', 'mm-game-stats');
        gm.num = {};
        [['pos', 'Place'], ['lap', 'Lap'], ['time', 'Time'], ['best', 'Best lap']].forEach(function (s) { var d = el('div', 'mm-game-stat' + (s[0] === 'best' ? ' mm-game-stat--best' : ''), s[1] + ' '), b = el('strong'); d.appendChild(b); gm.num[s[0]] = b; gm[s[0] + 'Box'] = d; gm.stats.appendChild(d); });
        gm.big = el('div', 'rt-big'); gm.big.setAttribute('aria-live', 'polite');
        gm.dash = el('div', 'rt-dash'); gm.speed = el('b', 'rt-speed', '0'); gm.nitro = el('i'); var nb = el('span', 'rt-nitro'); nb.appendChild(gm.nitro); gm.dash.appendChild(gm.speed); gm.dash.appendChild(el('small', '', 'km/h')); gm.dash.appendChild(nb);
        gm.map = el('div', 'rt-map');
        gm.leave = el('button', 'rt-leave', '', function () { if (G && G.phase === 'pause') resume(); else pause(); }); gm.leave.innerHTML = svg('<path d="M8 5v14M16 5v14"/>'); gm.leave.setAttribute('aria-label', 'Pause');
        gm.mute = el('button', 'mm-game-sound', '', function () { soundOn = !soundOn; gm.mute.setAttribute('aria-pressed', String(soundOn)); gm.mute.title = soundOn ? 'Sound on' : 'Sound off'; if (soundOn) audio(); else hush(); drawMute(); });
        var drawMute = function () { gm.mute.innerHTML = svg('<path class="mm-fill" d="M4 9.500h3.500L12 6v12l-4.500-3.500H4z"/>' + (soundOn ? '<path d="M15 9.500a4 4 0 0 1 0 5M17.500 7a7.500 7.500 0 0 1 0 10"/>' : '<path d="m16 10 4.500 4.500M20.500 10 16 14.500"/>')); };
        gm.mute.setAttribute('aria-label', 'Sound'); gm.mute.setAttribute('aria-pressed', 'true'); drawMute();
        gm.pad = el('div', 'rt-pad');
        var pad = function (k, cls, html, label) { var b = el('button', 'rt-key ' + cls); b.innerHTML = html; b.setAttribute('aria-label', label); var on = function (e) { e.preventDefault(); if (b.setPointerCapture && e.pointerId !== undefined) try { b.setPointerCapture(e.pointerId); } catch (x) { /* pointer already gone */ } input[k] = 1; b.classList.add('is-down'); }, off = function () { input[k] = 0; b.classList.remove('is-down'); }; b.addEventListener('pointerdown', on); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { b.addEventListener(n, off); }); b.addEventListener('contextmenu', function (e) { e.preventDefault(); }); return b; };
        var L = el('div', 'rt-pads'), Rr = el('div', 'rt-pads');
        L.appendChild(pad('left', 'rt-steer', svg(LEFT_PIC), 'Steer left')); L.appendChild(pad('right', 'rt-steer', svg(RIGHT_PIC), 'Steer right'));
        Rr.appendChild(pad('brake', 'rt-brake', '<span>Brake</span>', 'Brake')); Rr.appendChild(pad('nitro', 'rt-boost', '<span>Boost</span>', 'Boost'));
        gm.pad.appendChild(L); gm.pad.appendChild(Rr);
        gm.card = el('div', 'mm-game-card rt-card2');
        [gm.leave, gm.stats, gm.mute, gm.map, gm.big, gm.dash, gm.pad, gm.card].forEach(function (n) { gm.root.appendChild(n); });
        c.appendChild(gm.root);
        var KEY = { ArrowUp: 'gas', KeyW: 'gas', ArrowDown: 'brake', KeyS: 'brake', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Space: 'nitro', ShiftLeft: 'nitro' };
        window.addEventListener('keydown', function (e) {
          if (!racing || !G || e.ctrlKey || e.metaKey || e.altKey) return;
          if (e.key === 'Escape' || e.code === 'KeyP') { e.preventDefault(); if (G.phase === 'pause') resume(); else if (G.phase === 'race' || G.phase === 'count') pause(); else if (G.phase === 'card' || G.phase === 'result') endGame(); return; }
          var k = KEY[e.code]; if (!k || G.phase === 'card' || G.phase === 'result' || G.phase === 'pause') return;
          e.preventDefault(); input[k] = 1; if (touchPlay) { touchPlay = false; gm.root.classList.remove('is-touch'); }
        });
        window.addEventListener('keyup', function (e) { var k = KEY[e.code]; if (k) input[k] = 0; });
        window.addEventListener('pagehide', function () { wholeScreen(false); });
        window.addEventListener('blur', function () { Object.keys(input).forEach(function (k) { input[k] = 0; }); if (racing && G && G.phase === 'race') pause(); });
        document.addEventListener('visibilitychange', function () { if (document.hidden) { if (racing && G && G.phase === 'race') pause(); hush(); } });
        gm.root.addEventListener('pointerdown', function (e) { if (e.pointerType === 'touch' && !touchPlay) { touchPlay = true; gm.root.classList.add('is-touch'); } }, true);
      }
      function cardFill(title, text, acts, extra) {
        gm.card.innerHTML = ''; gm.card.hidden = false;
        gm.card.appendChild(el('h2', 'mm-game-title', title));
        if (text) gm.card.appendChild(el('p', 'mm-game-text', text));
        if (extra) gm.card.appendChild(extra);
        var a = el('div', 'mm-game-acts'); acts.forEach(function (q, i) { var b = el('button', 'mm-btn' + (i ? '' : ' mm-btn--solid'), q[0], q[1]); a.appendChild(b); }); gm.card.appendChild(a);
        if (!touchPlay) a.firstChild.focus({ preventScroll: true });
      }

      // ---- the race ----
      function trackKey() { var s = (opt.lanes === 2 ? '' : opt.lanes + ':') + items.map(function (i) { return [i.id, i.x, i.y, i.z, i.r].join(); }).sort().join(';'), h = 7, i; for (i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h.toString(36); }
      function bestOf(k, v) {
        try { var d = JSON.parse(localStorage.getItem(BEST) || '{}'); if (v === undefined) return d[k] || 0; if (!d[k] || v < d[k]) { delete d[k]; d[k] = v; var L = Object.keys(d); while (L.length > 40) delete d[L.shift()]; localStorage.setItem(BEST, JSON.stringify(d)); } return d[k]; } catch (e) { return v || 0; }
      }
      function clock(t) { var m = Math.floor(t / 60), s = t - m * 60; return (m ? m + ':' + (s < 10 ? '0' : '') : '') + s.toFixed(2); }
      // On a phone the site shows this page in a frame under its own header: the race takes the whole window, so that the buttons stay in reach.
      var frameCss = null;
      function wholeScreen(on) {
        try {
          var F = window.frameElement, P = window.parent;
          if (!F || (on && P.innerWidth > 860 && P.innerHeight > 560)) return;
          if (on && frameCss === null) { frameCss = F.style.cssText; F.style.cssText += ';position:fixed;inset:0;width:100%;height:100%;z-index:99999;background:#06152d'; } else if (!on && frameCss !== null) { F.style.cssText = frameCss; frameCss = null; }
        } catch (e) { /* framed by another site */ }
      }
      function startGame() {
        var R = route();
        if (R.length < 600) { say('Add a few more pieces first, then take it for a spin'); return; }
        sel = null; armed = ''; showGhost(''); racing = true; camWant = null; marksNow(); tools(); highlight(); refresh();
        try { touchPlay = window.matchMedia('(pointer: coarse)').matches; } catch (e) { touchPlay = false; }
        ui.over.hidden = true; gm.root.hidden = false; gm.root.classList.toggle('is-touch', touchPlay);
        document.body.classList.add('mm-game-full', 'rt-racing');
        window.dispatchEvent(new Event('resize'));
        wholeScreen(true); window.dispatchEvent(new Event('resize'));
        var C = buildCourse(R), live = {};
        G = { C: C, phase: 'card', live: [], t: 0, laps: C.closed ? clamp(Math.round(15000 / C.length), 3, 8) : 1, key: trackKey(), cam: { p: S3.camera.position.clone(), l: S3.controls.target.clone() }, home: [S3.camera.position.clone(), S3.controls.target.clone()], shake: 0 };
        G.best = bestOf(G.key); G.gates = [];
        items.forEach(function (it) { propsOf(it).forEach(function (q) { if (q.slot[0] === 'o') G.gates.push(placeOf(it, q.slot)); }); });
        C.props.forEach(function (P) { if (P.act === 'star' || P.act === 'knock') { live[P.u + P.slot] = 1; G.live.push({ P: P, m: views[P.u].props[P.slot].m, p0: views[P.u].props[P.slot].m.position.clone(), a0: views[P.u].props[P.slot].m.rotation.z }); } });
        G.track = mergeTrack(live); table.add(G.track);
        Object.keys(views).forEach(function (u) { views[u].g.visible = false; Object.keys(views[u].props).forEach(function (k) { views[u].props[k].m.visible = !!live[u + k]; }); });
        legs.forEach(function (m) { m.visible = false; });
        G.desk = makeDesk(layMat()); table.add(G.desk);
        if (!dust) { var im = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.MeshBasicMaterial({ transparent: true, opacity: 0.85 }), 140), i; im.frustumCulled = false; dust = { m: im, list: [], next: 0 }; for (i = 0; i < 140; i++) { dust.list.push({}); im.setColorAt(i, new T.Color('#fff')); } }
        table.add(dust.m);
        if (!C.closed) { // a sprint gets its own finish line
          var fl = sampleAt(C, C.finish, {}), tx = canvasTex(128, 32, function (g) { for (var a = 0; a < 16; a++) for (var b = 0; b < 4; b++) { g.fillStyle = (a + b) % 2 ? '#fff' : '#111'; g.fillRect(a * 8, b * 8, 8, 8); } }), fm = new T.Mesh(new T.PlaneGeometry(HW * 2 - 8, 17), new T.MeshBasicMaterial({ map: tx }));
          fm.position.set(fl.x, fl.y, fl.z + 0.9); fm.rotation.z = fl.a - PI / 2; table.add(fm); G.line = fm;
        }
        S3.controls.enabled = false; S3.camera.fov = 58; S3.camera.near = 6; S3.camera.updateProjectionMatrix();
        drawMap(); grid(); startCard();
      }
      function drawMap() {
        var C = G.C, i, d = '', x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
        for (i = 0; i <= C.n; i += 4) { d += (i ? 'L' : 'M') + C.x[i].toFixed(0) + ' ' + (-C.y[i]).toFixed(0); x0 = Math.min(x0, C.x[i]); x1 = Math.max(x1, C.x[i]); y0 = Math.min(y0, -C.y[i]); y1 = Math.max(y1, -C.y[i]); }
        if (C.closed) d += 'Z';
        var w = Math.max(x1 - x0, y1 - y0) / 14 + 1;
        gm.map.innerHTML = '<svg viewBox="' + [x0 - w * 1.6, y0 - w * 1.6, x1 - x0 + w * 3.2, y1 - y0 + w * 3.2].join(' ') + '" aria-hidden="true"><path d="' + d + '" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="' + w * 0.8 + '" stroke-linejoin="round"/></svg>';
        G.dots = []; G.dotR = w * 0.95;
      }
      function gridLane(k) { return opt.lanes === 2 ? (k % 2 ? 14 : -14) : 33.6 * (k % opt.lanes - (opt.lanes - 1) / 2) * 0.8; }
      function grid() { // cars on their marks
        var C = G.C, n = C.closed ? rivals : Math.min(rivals, 1), others = Object.keys(CARS).filter(function (k) { return k !== car.id; }), cols = PAINTS.map(function (p) { return p[0]; }).filter(function (c) { return c !== car.color; }), i, svgBox = gm.map.firstChild;
        (G.cars || []).forEach(function (c) { table.remove(c.look.g); table.remove(c.look.blob); });
        G.dots.forEach(function (d) { svgBox.removeChild(d); });
        G.dots = []; G.cars = [];
        for (i = 0; i <= n; i++) {
          var id = i ? others[(i - 1) % 2] : car.id, slot = i ? i - 1 : n, c = newCar(C, id, wrapS(C, (C.closed ? 62 : 74) - slot * 27), clamp(gridLane(slot), -EDGE, EDGE), 0);
          c.run = -slot * 27; c.mood = Math.random(); c.me = !i; c.look = makeCar(id, i ? cols[i * 2 % cols.length] : car.color); c.color = i ? cols[i * 2 % cols.length] : car.color;
          G.cars.push(c);
          var d = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); d.setAttribute('r', G.dotR * (i ? 0.85 : 1.25)); d.setAttribute('fill', c.color); d.setAttribute('stroke', i ? '#06152d' : '#fff'); d.setAttribute('stroke-width', G.dotR * 0.35); G.dots.push(d);
        }
        G.dots.slice().reverse().forEach(function (d) { svgBox.appendChild(d); });
        G.C.props.forEach(function (P) { P.off = 0; }); G.live.forEach(function (q) { q.m.position.copy(q.p0); q.m.rotation.set(0, 0, q.a0); q.m.visible = true; q.fly = null; });
        G.me = G.cars[0]; G.t = 0; G.order = [];
        G.cars.forEach(function (c) { showCar(c, 0.016, true); });
        hud();
      }
      function startCard() {
        G.phase = 'card'; gm.root.dataset.phase = 'idle'; hush();
        var box = el('div', 'rt-picks'), row = el('div', 'rt-cars'), pal = el('div', 'rt-paints'), riv = el('div', 'rt-riv');
        Object.keys(CARS).forEach(function (id) { var b = el('button', 'rt-car', '', function () { car.id = id; marksOn(); grid(); save(); }), i = el('img'); i.src = CARS[id].pic; i.alt = ''; b.appendChild(i); b.appendChild(el('span', '', CARS[id].name)); b.dataset.v = id; row.appendChild(b); });
        PAINTS.forEach(function (p) { var b = el('button', 'rt-paint', '', function () { car.color = p[0]; marksOn(); grid(); save(); }); b.style.setProperty('--c', p[0]); b.title = p[1]; b.setAttribute('aria-label', p[1]); b.dataset.v = p[0]; pal.appendChild(b); });
        (G.C.closed ? [[0, 'Time trial'], [1, '1 rival'], [2, '2 rivals'], [3, '3 rivals']] : [[0, 'Time trial'], [1, '1 rival']]).forEach(function (r) { var b = el('button', 'rt-rival', r[1], function () { rivals = r[0]; marksOn(); grid(); save(); }); b.dataset.v = r[0]; riv.appendChild(b); });
        var marksOn = function () { [[row, car.id], [pal, car.color], [riv, String(G.C.closed ? rivals : Math.min(1, rivals))]].forEach(function (q) { q[0].querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === q[1])); }); }); };
        box.appendChild(row); box.appendChild(pal); box.appendChild(riv); marksOn();
        cardFill('Pick your racer', (G.C.closed ? G.laps + ' laps. ' : 'Your track is still open, so this is a sprint to its end. ') + (opt.lanes === 1 ? 'On one lane the cars pass through each other. ' : '') + (touchPlay ? 'The car speeds up by itself. Steer on the left, brake and boost on the right.' : 'Arrow keys or WASD to drive, Space to boost, Esc to pause.'), [['Race!', countdown], ['Keep building', endGame]], box);
      }
      function countdown() {
        audio(); if (sound && sound.x.state === 'suspended') sound.x.resume();
        gm.card.hidden = true; gm.root.dataset.phase = 'play'; grid(); G.phase = 'count'; G.count = 3.2; G.said = 0; G.snap = true;
        if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      }
      function pause() { if (!G || (G.phase !== 'race' && G.phase !== 'count')) return; G.was = G.phase; G.phase = 'pause'; hush(); cardFill('Paused', '', [['Go on', resume], ['Start again', countdown], ['Keep building', endGame]]); }
      function resume() { if (!G || G.phase !== 'pause') return; G.phase = G.was; gm.card.hidden = true; if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); }
      function finishRace() {
        var me = G.me, place = G.order.indexOf(me) + 1, best = me.laps.length && G.C.closed ? Math.min.apply(null, me.laps) / PACE : me.t / PACE, old = G.best, rec = !old || best < old - 0.004;
        G.phase = 'done'; G.wait = 2.2; G.place = place; G.lapBest = best; G.record = rec; if (rec) G.best = bestOf(G.key, best);
        G.total = me.t / PACE;
        big(G.cars.length === 1 ? 'Finish!' : place === 1 ? 'You win!' : ['', '', '2nd', '3rd', '4th'][place] + ' place');
        if (place === 1) { FX.win(); for (var i = 0; i < 60; i++) puff(me.pos.x + Math.random() * 60 - 30, me.pos.y + Math.random() * 60 - 30, me.pos.z + 30, PAINTS[i % 6][0], 2.4, 1.6, Math.random() * 200 - 100, Math.random() * 200 - 100, 120 + Math.random() * 160, 260); }
      }
      function resultCard() {
        G.phase = 'result'; gm.root.dataset.phase = 'result'; hush();
        var t = el('div', 'rt-result'), add = function (k, v) { var d = el('div'); d.appendChild(el('span', '', k)); d.appendChild(el('b', '', v)); t.appendChild(d); };
        if (G.cars.length > 1) add('Place', G.place + ' of ' + G.cars.length);
        add('Time', clock(G.total)); if (G.C.closed) add('Best lap', clock(G.lapBest)); add('Stars', String(G.me.stars));
        cardFill(G.cars.length === 1 ? 'Nice run!' : G.place === 1 ? 'You win!' : 'Good race!', G.record ? 'New record for this track.' : 'Your record here is ' + clock(G.best) + '.', [['Race again', countdown], ['Change car', function () { grid(); startCard(); }], ['Keep building', endGame]], t);
      }
      function endGame() {
        if (!G) return;
        hush(); racing = false;
        (G.cars || []).forEach(function (c) { table.remove(c.look.g); table.remove(c.look.blob); c.look.body.children[0].geometry.dispose(); });
        table.remove(G.track); G.track.geometry.dispose(); table.remove(G.desk); if (G.line) table.remove(G.line); table.remove(dust.m); dust.list.forEach(function (p) { p.on = false; });
        G.desk.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(function (m) { if (m.map) m.map.dispose(); m.dispose(); }); });
        G.live.forEach(function (q) { q.m.position.copy(q.p0); q.m.rotation.set(0, 0, q.a0); });
        Object.keys(views).forEach(function (u) { views[u].g.visible = true; Object.keys(views[u].props).forEach(function (k) { views[u].props[k].m.visible = true; }); });
        legs.forEach(function (m) { m.visible = true; });
        gm.root.hidden = true; ui.over.hidden = false; document.body.classList.remove('mm-game-full', 'rt-racing'); wholeScreen(false);
        Object.keys(input).forEach(function (k) { input[k] = 0; });
        S3.controls.enabled = true; S3.camera.fov = S3.fovHome; S3.camera.near = 4; S3.camera.up.set(0, 1, 0); S3.camera.position.copy(G.home[0]); S3.controls.target.copy(G.home[1]); S3.camera.updateProjectionMatrix(); S3.controls.update();
        G = null; window.dispatchEvent(new Event('resize')); marksNow(); refresh(); touch(1500);
      }
      function big(t) { gm.big.textContent = t; gm.big.classList.remove('is-on'); void gm.big.offsetWidth; if (t) gm.big.classList.add('is-on'); }
      function hud() {
        var me = G.me, n = G.cars.length, sorted = G.cars.slice().sort(function (a, b) { return rank(b) - rank(a); });
        gm.num.pos.textContent = (sorted.indexOf(me) + 1) + '/' + n; gm.posBox.hidden = n < 2;
        gm.num.lap.textContent = clamp(me.lap, 1, G.laps) + '/' + G.laps; gm.lapBox.hidden = !G.C.closed;
        gm.num.time.textContent = clock(me.t / PACE); gm.num.best.textContent = G.best ? clock(G.best) : '-'; gm.bestBox.firstChild.textContent = G.C.closed ? 'Best lap ' : 'Best ';
        gm.speed.textContent = Math.round(Math.abs(me.v) * 0.46); gm.nitro.style.transform = 'scaleX(' + me.nitro.toFixed(3) + ')';
        G.cars.forEach(function (c, i) { var o = sampleAt(G.C, c.s, tmpA); G.dots[i].setAttribute('cx', o.x); G.dots[i].setAttribute('cy', -o.y); });
      }
      function rank(c) { var i = G.order.indexOf(c); return i >= 0 ? 1e9 - i : c.run; }
      function showCar(c, dt, snap) { // put the model where the car is
        var C = G.C, o = sampleAt(C, c.s, {}), v = c.look, f, u, l, h = c.y - o.z, a = o.a + c.psi;
        if (o.loop) {
          var q = sampleAt(C, c.s + 4, {}), p0 = sampleAt(C, c.s - 4, {}), n = new T.Vector3(o.nx, o.ny, o.nz).normalize(), t = new T.Vector3(q.x - p0.x, q.y - p0.y, q.z - p0.z).normalize(); l = new T.Vector3().crossVectors(n, t).normalize(); f = t.clone().applyAxisAngle(n, c.psi); u = n;
          c.pos = new T.Vector3(o.x, o.y, o.z).addScaledVector(l, c.d); c.dir = t;
        } else {
          var tilt, roll = -Math.atan(o.k);
          if (c.air) tilt = clamp(Math.atan2(c.vy, Math.max(120, c.v)) * 0.6, -0.4, 0.5);
          else { var g1 = inGap(C, c.s + 12) ? c.y : ground(C, c.s + 12, c.d), g0 = inGap(C, c.s - 12) ? c.y : ground(C, c.s - 12, c.d); tilt = clamp(Math.atan2(g1 - g0, 24), -0.7, 0.7); }
          c.pitch += (tilt - c.pitch) * (snap ? 1 : Math.min(1, dt * (c.air ? 5 : 22)));
          c.pos = new T.Vector3(o.x - Math.sin(o.a) * c.d, o.y + Math.cos(o.a) * c.d, c.y); c.dir = new T.Vector3(Math.cos(o.a), Math.sin(o.a), 0);
          a += c.spin > 0 ? c.spun : 0;
          f = new T.Vector3(Math.cos(a) * Math.cos(c.pitch), Math.sin(a) * Math.cos(c.pitch), Math.sin(c.pitch));
          l = new T.Vector3(-Math.sin(a) * Math.cos(roll), Math.cos(a) * Math.cos(roll), Math.sin(roll)); u = new T.Vector3().crossVectors(f, l).normalize();
        }
        l = new T.Vector3().crossVectors(u, f).normalize();
        v.g.matrixAutoUpdate = false; v.g.matrix.makeBasis(f, l, u).setPosition(c.pos); v.g.matrixWorldNeedsUpdate = true;
        v.roll += (clamp(c.steer * c.v / 500, -1, 1) * 0.09 - v.roll) * Math.min(1, dt * 9); v.body.rotation.x = v.roll; v.body.position.z = Math.abs(v.roll) * 5;
        v.wheels.forEach(function (w) { w.m.rotation.y = 0; w.turn = ((w.turn || 0) + c.v * dt / w.r) % TAU; w.m.rotation.set(0, w.turn * w.s, w.s < 0 ? PI : 0, 'ZYX'); w.h.rotation.z = w.front ? c.steer * 0.42 : 0; });
        v.blob.visible = c.air && h > 5 && !inGap(C, c.s); if (v.blob.visible) { v.blob.position.set(c.pos.x, c.pos.y, ground(C, c.s, c.d) + 0.8); v.blob.rotation.z = a; }
        v.g.visible = !(c.safe > 0 && Math.floor(c.safe * 12) % 2);
        if (c.safe > 0) c.safe -= dt;
      }
      // How high the camera must be to see the car over the road behind it, such as the outer edge of a banked curve.
      function clearView(C, me, dx, dy, back, up) {
        var need = 0;
        for (var i = 0; i < C.n; i += 4) { // the road just driven may be a whole hill higher; anything else that high is a bridge to look under
          var x = me.pos.x - C.x[i], y = me.pos.y - C.y[i], t = (x * dx + y * dy) / back, h;
          if (t < 0.14 || t > 1.2 || Math.abs(x * dy - y * dx) > HW + 8 || C.loop[i]) continue;
          h = C.z[i] - me.pos.z + HW * Math.abs(C.k[i]) + 9;
          if (h > 4 && (h < 56 || (h < 150 && wrapS(C, me.s - i * C.step) < 330))) need = Math.max(need, 8 + (h - 2) / t);
        }
        for (i = 0; need < 46 && i < G.gates.length; i++) { // under a gate: duck below its beam
          var q = G.gates[i]; x = me.pos.x - q.x; y = me.pos.y - q.y; t = (x * dx + y * dy) / back;
          if (t > -0.3 && t < 1.25 && Math.abs(x * dy - y * dx) < HW + 2 && Math.abs(q.z - me.pos.z) < 40) return 38;
        }
        return Math.min(Math.max(up, need), 160);
      }
      function chase(dt) { // behind the car; beside the loop while it is in one; a slow circle over the track on the start card
        var K = S3.camera, C = G.C, me = G.me, want, lookAt, k, narrow = K.aspect < 0.8;
        if (G.phase === 'card') {
          G.spin = (G.spin || 0) + dt * 0.45; var p = me.pos, R = narrow ? 215 : 160, a = sampleAt(C, me.s, tmpA).a + PI * 0.74 + (calm ? 0 : 0.4 * Math.sin(G.spin)); // behind the car, so that no gate stands in between
          want = new T.Vector3(p.x + Math.cos(a) * R, p.y + Math.sin(a) * R, p.z + (narrow ? 105 : 72)); lookAt = new T.Vector3(p.x, p.y, p.z + 6); k = Math.min(1, dt * 3.4);
          lookAt.z -= narrow ? 72 : S3.container.clientHeight < 430 ? 0 : 44; // leave room for the card (it stands on the right on a phone on its side)
        } else {
          var ahead = sampleAt(C, me.s + 70, {}), o = sampleAt(C, me.s, {});
          if (o.loop && Math.abs(o.nz) < 0.985) {
            if (!G.loop) { var dir = G.lastDir || me.dir, side = new T.Vector3(-dir.y, dir.x, 0); G.loop = me.pos.clone().addScaledVector(dir, -150).addScaledVector(side, -215); G.loop.z += 95; }
            want = G.loop; lookAt = me.pos.clone(); k = Math.min(1, dt * 4.5);
          } else {
            G.loop = null; G.lastDir = me.dir.clone();
            var back = narrow ? 128 : 106, up = narrow ? 74 : 54, dx = Math.cos(o.a + me.psi * 0.45), dy = Math.sin(o.a + me.psi * 0.45);
            if (me.sink > 0) { back = 190; up = 110; }
            else up = clearView(C, me, dx, dy, back, up);
            want = new T.Vector3(me.pos.x - dx * back, me.pos.y - dy * back, me.pos.z * 0.75 + o.z * 0.25 + up); lookAt = new T.Vector3(me.pos.x * 0.45 + ahead.x * 0.55, me.pos.y * 0.45 + ahead.y * 0.55, (me.pos.z + ahead.z) / 2 + 10); k = Math.min(1, dt * 7.5);
            if (G.phase === 'done' || G.phase === 'result') { G.spin = (G.spin || 0) + dt * 0.5; want.set(me.pos.x + Math.cos(o.a + 2.4 + G.spin * 0.4) * 170, me.pos.y + Math.sin(o.a + 2.4 + G.spin * 0.4) * 170, me.pos.z + 85); lookAt.copy(me.pos); k = Math.min(1, dt * 3); }
          }
        }
        if (G.snap) { k = 1; G.snap = false; }
        var W = function (v) { return new T.Vector3(v.x, v.z, -v.y); };
        G.cam.p.lerp(W(want), k); G.cam.l.lerp(W(lookAt), Math.min(1, k * 1.7));
        K.position.copy(G.cam.p); K.up.set(0, 1, 0);
        if (G.shake > 0 && !calm) { G.shake -= dt; K.position.y += Math.sin(performance.now() / 14) * G.shake * 9; }
        K.lookAt(G.cam.l);
        var fov = (narrow ? 66 : 58) + clamp((me.v - 420) / 340, 0, 1) * (calm ? 0 : 12);
        if (Math.abs(K.fov - fov) > 0.05) { K.fov += (fov - K.fov) * Math.min(1, dt * 5); K.updateProjectionMatrix(); }
        S3.controls.target.copy(G.cam.l);
      }
      function events(c) {
        var p = c.pos, i, mine = c.me;
        c.ev.forEach(function (e) {
          if (mine && FX[e]) FX[e]();
          if (e === 'splash') for (i = 0; i < 22; i++) puff(p.x, p.y, Math.max(8, p.z), i % 3 ? '#7fd0ff' : '#ffffff', 3 + Math.random() * 4, 0.9, Math.random() * 160 - 80, Math.random() * 160 - 80, 90 + Math.random() * 130, 330);
          else if (e === 'rail') for (i = 0; i < 7; i++) puff(p.x, p.y, p.z + 6, '#ffd23f', 1.5, 0.4, Math.random() * 180 - 90, Math.random() * 180 - 90, 60 + Math.random() * 90, 300);
          else if (e === 'star') for (i = 0; i < 12; i++) puff(p.x, p.y, p.z + 14, '#ffc53a', 2.2, 0.6, Math.random() * 160 - 80, Math.random() * 160 - 80, 60 + Math.random() * 120, 220);
          else if (e === 'land') for (i = 0; i < 10; i++) puff(p.x, p.y, p.z + 2, '#dfe8f5', 3.5, 0.5, Math.random() * 120 - 60, Math.random() * 120 - 60, 10);
          else if (e === 'nitro') puff(p.x - c.dir.x * 26, p.y - c.dir.y * 26, p.z + 8, Math.random() < 0.5 ? '#5ff0ff' : '#ffffff', 3.2, 0.25, -c.dir.x * 60, -c.dir.y * 60, 8);
          else if (e === 'boost' && !mine) return;
          if (!mine) return;
          if (e === 'crash' || e === 'splash' || e === 'land') G.shake = 0.35;
          if (e === 'splash') big('Splash!'); if (e === 'jump' && c.airT < 0.3) big('Air!');
          if (e === 'lap' && c.lap > 1 && c.lap <= G.laps && G.C.closed) big(c.lap === G.laps ? 'Last lap!' : 'Lap ' + c.lap);
        });
        c.ev = [];
      }
      function gameFrame(dt) {
        if (!G) return;
        var C = G.C, me = G.me, ph = G.phase;
        dt = Math.min(dt, 0.034);
        if (ph === 'count') {
          G.count -= dt; var n = Math.ceil(G.count - 0.2);
          if (n !== G.said) { G.said = n; if (n > 0 && n <= 3) { big(String(n)); tone(440, 0.16, 'square', 0.12); } }
          if (G.count <= 0.2) { G.phase = ph = 'race'; big('Go!'); tone(880, 0.4, 'square', 0.14); }
        }
        if (ph === 'race' || ph === 'done' || ph === 'result') {
          var steps = Math.ceil(dt * PACE / 0.0085), h = dt * PACE / steps, i;
          for (i = 0; i < steps; i++) {
            G.cars.forEach(function (c) {
              var over = c.lap > G.laps || (!C.closed && c.lap > 0), w;
              if (c.me && !over) w = { gas: touchPlay ? !input.brake : input.gas, brake: input.brake, steer: input.left - input.right, nitro: input.nitro };
              else { // rivals stay in touch with the player: quicker behind, calmer in front
                var lead = (c.run - me.run) / 900, pace = -0.05 + c.mood * 0.05 - clamp(lead, -1, 1) * 0.07;
                w = think(C, c, G.cars, h, over ? -0.35 : pace);
                if (over && !C.closed) { w.gas = false; w.brake = c.v > 20; w.nitro = false; } else if (over) w.nitro = false;
              }
              drive(C, c, w, h);
              if (G.order.indexOf(c) < 0 && (C.closed ? c.lap > G.laps : c.lap > 0)) { G.order.push(c); if (c.me) finishRace(); }
            });
            bumpCars(C, G.cars, h);
          }
          C.props.forEach(function (P) { if (P.off > 0) P.off -= dt; });
          G.live.forEach(function (q) {
            var P = q.P, m = q.m;
            if (P.act === 'star') { m.visible = !(P.off > 0); if (!calm) m.rotation.z += dt * 2.6; return; }
            if (P.hit) { var o = sampleAt(C, P.s, tmpA); q.fly = { x: Math.cos(o.a) * P.hit.v * 0.7 - Math.sin(o.a) * P.hit.side * 90, y: Math.sin(o.a) * P.hit.v * 0.7 + Math.cos(o.a) * P.hit.side * 90, z: 190, r: 9 }; P.hit = null; }
            if (q.fly) { q.fly.z -= 640 * dt; m.position.x += q.fly.x * dt; m.position.y += q.fly.y * dt; m.position.z = Math.max(1, m.position.z + q.fly.z * dt); if (m.position.z <= 1) { q.fly.x *= 0.9; q.fly.y *= 0.9; q.fly.z = Math.abs(q.fly.z) * 0.35; q.fly.r *= 0.7; } m.rotation.y += q.fly.r * dt; m.rotation.x += q.fly.r * 0.6 * dt; if (P.off <= 0.1) { q.fly = null; m.position.copy(q.p0); m.rotation.set(0, 0, q.a0); } }
          });
          if (ph === 'done') { G.wait -= dt; if (G.wait <= 0) resultCard(); }
        }
        G.cars.forEach(function (c) {
          showCar(c, ph === 'pause' ? 0 : dt * PACE);
          if (c.ev.length) events(c);
          if (ph !== 'pause' && !c.air && c.sink <= 0 && (c.slide > 0.12 || (c.rub && c.v > 120) || (c.me && input.brake && c.v > 160)) && Math.random() < 0.5) puff(c.pos.x - c.dir.x * 18, c.pos.y - c.dir.y * 18, c.pos.z + 2, c.rub ? '#ffd98a' : '#dfe8f5', c.rub ? 1.6 : 3.4, 0.45, 0, 0, 14);
        });
        if (ph !== 'pause') dustStep(dt);
        chase(dt); hud();
        light(me.pos.x + me.dir.x * 160, -(me.pos.y + me.dir.y * 160), 520);
        if (sound && (ph === 'race' || ph === 'count' || ph === 'done')) {
          var S = sound, r = ph === 'count' ? 0.12 : Math.abs(me.v) / 520, gear = r * 3.2 % 1, on = soundOn ? 1 : 0, f = 58 + r * 120 + gear * 46 + (me.boost > 0 ? 34 : 0);
          S.o1.frequency.value += (f - S.o1.frequency.value) * 0.3; S.o2.frequency.value = S.o1.frequency.value * 0.5; S.f.frequency.value = 340 + r * 1300; S.g.gain.value = on * (0.05 + Math.min(r, 1.2) * 0.06) * (me.sink > 0 ? 0.2 : 1);
          S.ng.gain.value = on * (me.slide > 0.1 && !me.air ? 0.07 * me.slide : me.rub && me.v > 100 ? 0.05 : 0);
        }
      }
