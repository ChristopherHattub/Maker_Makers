      // =======================================================================
      // The game: a chef's hat swings a food over the tower, a tap lets it go. Three dropped foods end the round, or the player
      // stops whenever they like. The finished pile becomes the model of every other tab.
      // =======================================================================
      var EMBED = typeof location !== 'undefined' && /[?&]embed=workshop\b/.test(location.search);
      var env = null, ui = null, G = { phase: 'idle', t: 0 }, BEST = 'mm-food-tower-best', MUTE = 'mm-food-tower-mute';
      var DROP_TIME = 4; // seconds a food hangs before it falls by itself
      var OPT = { level: 0, menu: 0, sound: true }; // picked on the start screen; the sound button is always in view
      var MENUS = ['Everything', 'Sweets', 'Savoury', 'Fruit and veg'];
      var TAGS = ['', 's', 'v', 'f'];
      function h(tag, attrs, kids) {
        var n = document.createElement(tag);
        Object.keys(attrs || {}).forEach(function (k) { if (k.indexOf('on') === 0) n.addEventListener(k.slice(2), attrs[k]); else n.setAttribute(k, attrs[k]); });
        [].concat(kids || []).forEach(function (c) { n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
        return n;
      }
      function readBest() { try { return +localStorage.getItem(BEST) || 0; } catch (e) { return 0; } }
      function readMute() { try { return localStorage.getItem(MUTE) === '1'; } catch (e) { return false; } }
      function saveMute(v) { try { localStorage.setItem(MUTE, v ? '1' : '0'); } catch (e) { /* storage blocked */ } }
      function saveBest(v) { try { localStorage.setItem(BEST, String(v)); } catch (e) { /* storage blocked */ } }
      function cm(mm) { return (mm / 10).toFixed(1) + ' cm'; }

      // Physics engine: 2 MB, so it is fetched when the visitor first presses Start. A standalone file has it inlined.
      var enginePromise = null;
      function engine() {
        if (!enginePromise) enginePromise = new Promise(function (ok, no) {
          if (window.RAPIER) return ok();
          var s = document.createElement('script'); s.src = '../vendor/rapier/rapier3d.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s);
        }).then(function () { return window.RAPIER.init(); }).then(function () { return window.RAPIER; });
        enginePromise.catch(function () { enginePromise = null; });
        return enginePromise;
      }

      // ---- little sounds, made on the spot ----
      var audio = null;
      function blip(f0, f1, len, vol, type) {
        if (!OPT.sound) return;
        try {
          audio = audio || new (window.AudioContext || window.webkitAudioContext)();
          var o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
          o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len);
          g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
          o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + len);
        } catch (e) { /* no sound here */ }
      }

      // ---- stage ----
      function onStage(e) {
        var T = e.THREE; env = e; env.T = T;
        e.plateMesh.parent.visible = false;
        e.controls.maxDistance = 1100;
        env.decor = new T.Group(); e.scene.add(env.decor);
        env.world = new T.Group(); env.world.position.y = -TABLE_Y; env.world.visible = false; e.scene.add(env.world);
        // table with a gingham cloth
        var cv = document.createElement('canvas'); cv.width = cv.height = 64; var c = cv.getContext('2d');
        c.fillStyle = '#fffaf0'; c.fillRect(0, 0, 64, 64); c.fillStyle = 'rgba(86,176,196,0.45)'; c.fillRect(0, 0, 32, 64); c.fillRect(0, 0, 64, 32);
        var tex = new T.CanvasTexture(cv); tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(14, 14); tex.anisotropy = 4;
        var cloth = new T.Mesh(new T.CircleGeometry(190, 72), new T.MeshStandardMaterial({ map: tex, roughness: 1 })); cloth.rotation.x = -Math.PI / 2; cloth.position.y = -0.25; cloth.receiveShadow = true; env.decor.add(cloth);
        var rim = new T.Mesh(new T.CylinderGeometry(190, 186, 9, 72, 1, true), new T.MeshStandardMaterial({ color: 0xc98a52, roughness: 0.9 })); rim.position.y = -4.9; env.decor.add(rim);
        // things to pass on the way up: clouds, a balloon, stars, a planet
        env.sky = new T.Group(); env.decor.add(env.sky);
        var white = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0x8899aa, emissiveIntensity: 0.25 }), r = rng(77), i, j;
        for (i = 0; i < 16; i++) {
          var g = new T.Group(), a = r() * TAU, d = 170 + r() * 160;
          for (j = 0; j < 5; j++) { var m = new T.Mesh(new T.SphereGeometry(13 + r() * 9, 14, 10), white); m.position.set((j - 2) * 15, r() * 8 - (j === 0 || j === 4 ? 5 : 0), r() * 10); m.scale.y = 0.72; g.add(m); }
          g.position.set(Math.cos(a) * d, 190 + i * 24 + r() * 20, Math.sin(a) * d); g.rotation.y = -a + Math.PI / 2; env.sky.add(g);
        }
        var pts = []; for (i = 0; i < 260; i++) { var b = r() * TAU, q = 420 + r() * 250; pts.push(Math.cos(b) * q, 480 + r() * 1100, Math.sin(b) * q); }
        var sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(pts, 3)); env.sky.add(new T.Points(sg, new T.PointsMaterial({ color: 0xfff3c4, size: 5 })));
        var planet = new T.Mesh(new T.SphereGeometry(46, 32, 24), new T.MeshStandardMaterial({ color: 0xffb36b, roughness: 0.9, emissive: 0x552200, emissiveIntensity: 0.4 })); planet.position.set(-250, 760, -260); env.sky.add(planet);
        var ring = new T.Mesh(new T.TorusGeometry(72, 5, 8, 60), new T.MeshStandardMaterial({ color: 0xffe2b0, roughness: 0.9 })); ring.scale.z = 0.25; ring.rotation.x = 1.2; planet.add(ring);
        // chef's hat on a string
        env.hat = new T.Group(); env.world.add(env.hat);
        var wm = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 }), band = new T.Mesh(new T.CylinderGeometry(11, 10, 9, 30), wm); env.hat.add(band);
        for (i = 0; i < 6; i++) { var p = new T.Mesh(new T.SphereGeometry(8, 18, 12), wm), t = i / 5 * TAU; p.position.set(i < 5 ? Math.cos(t) * 8 : 0, i < 5 ? 9 : 13, i < 5 ? Math.sin(t) * 8 : 0); env.hat.add(p); }
        var str = new T.Mesh(new T.CylinderGeometry(0.5, 0.5, 400, 6), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 })); str.position.y = 215; env.hat.add(str);
        // where the food would land
        env.mark = new T.Group(); env.world.add(env.mark);
        var mk = new T.MeshBasicMaterial({ color: 0xff4d6d, transparent: true, opacity: 0.85, depthTest: false }); env.markMat = mk;
        var rg = new T.Mesh(new T.RingGeometry(6.4, 8, 40), mk); rg.rotation.x = -Math.PI / 2; rg.renderOrder = 5; env.mark.add(rg);
        var dot = new T.Mesh(new T.CircleGeometry(1.6, 20), mk); dot.rotation.x = -Math.PI / 2; dot.renderOrder = 5; env.mark.add(dot);
        env.beam = new T.Mesh(new T.CylinderGeometry(0.35, 0.35, 1, 6), new T.MeshBasicMaterial({ color: 0xff4d6d, transparent: true, opacity: 0.35 })); env.world.add(env.beam);
        env.mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0 });
        env.bits = []; env.vec = new T.Vector3();
        paintSky(0);
        if (!EMBED) hud();
        bindInput();
      }
      var SKY = [[0, [255, 226, 178], [255, 190, 150]], [170, [168, 222, 250], [255, 236, 214]], [380, [92, 160, 232], [190, 226, 250]], [620, [38, 44, 104], [128, 110, 190]], [950, [10, 12, 34], [44, 34, 92]]];
      function paintSky(y) {
        var i = 0; while (i < SKY.length - 2 && y > SKY[i + 1][0]) i++;
        var a = SKY[i], b = SKY[i + 1], t = clamp((y - a[0]) / (b[0] - a[0]), 0, 1), f = function (n) { return 'rgb(' + a[n].map(function (v, k) { return Math.round(lerp(v, b[n][k], t)); }).join(',') + ')'; };
        var css = 'linear-gradient(' + f(1) + ',' + f(2) + ')'; if (css !== env.css) { env.css = css; env.container.style.background = css; }
      }
      function shaded(shells) { // one coloured geometry for a food, with crisp edges over 40 degrees
        var T = env.T, n = 0, o = 0; shells.forEach(function (s) { n += s.p.length; });
        var P = new Float32Array(n), N = new Float32Array(n), C = new Float32Array(n);
        shells.forEach(function (s) {
          var p = s.p, tc = p.length / 9, fn = new Float32Array(tc * 3), at = new Map(), c = new T.Color(COL[s.c] || s.c), t, v, k;
          var key = function (i) { return Math.round(p[i] * 200) + '_' + Math.round(p[i + 1] * 200) + '_' + Math.round(p[i + 2] * 200); }, keys = [];
          for (t = 0; t < tc; t++) { var b = t * 9, u = cross([p[b + 3] - p[b], p[b + 4] - p[b + 1], p[b + 5] - p[b + 2]], [p[b + 6] - p[b], p[b + 7] - p[b + 1], p[b + 8] - p[b + 2]]); u = unit(u); fn.set(u, t * 3); for (v = 0; v < 3; v++) { k = key(b + v * 3); keys.push(k); var l = at.get(k); if (l) l.push(t); else at.set(k, [t]); } }
          for (t = 0; t < tc; t++) for (v = 0; v < 3; v++) {
            var x = 0, y = 0, z = 0, l2 = at.get(keys[t * 3 + v]); for (k = 0; k < l2.length; k++) { var w = l2[k] * 3; if (fn[t * 3] * fn[w] + fn[t * 3 + 1] * fn[w + 1] + fn[t * 3 + 2] * fn[w + 2] > 0.76) { x += fn[w]; y += fn[w + 1]; z += fn[w + 2]; } }
            var q = o + t * 9 + v * 3, d = Math.hypot(x, y, z) || 1; N[q] = x / d; N[q + 1] = y / d; N[q + 2] = z / d; C[q] = c.r; C[q + 1] = c.g; C[q + 2] = c.b;
          }
          P.set(p, o); o += p.length;
        });
        var g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3)); return g;
      }
      function mesh(item) { if (!item.geo) item.geo = shaded(item.shells); var m = new env.T.Mesh(item.geo, env.mat); m.castShadow = m.receiveShadow = true; env.world.add(m); return m; }

      // ---- heads-up display over the 3D view ----
      function hud() {
        var S = {}, b = function (id, label, cls, fn, title) { return (S[id] = h('button', { type: 'button', class: 'mm-btn ' + (cls || ''), title: title || label, onclick: function (e) { e.stopPropagation(); fn(); } }, label)); };
        var stat = function (id, label) { S[id] = h('strong', {}, ''); return h('span', { class: 'mm-game-stat mm-game-stat--' + id }, [label + ' ', S[id]]); };
        S.stats = h('div', { class: 'mm-game-stats', 'aria-live': 'off' }, [stat('height', 'Height'), stat('foods', 'Foods'), stat('lives', 'Lives'), stat('best', 'Best')]);
        S.name = h('span', {}, ''); S.fuse = h('i', {}); S.next = h('div', { class: 'mm-game-next' }, [S.name, h('div', { class: 'mm-game-fuse' }, S.fuse)]);
        S.bar = h('div', { class: 'mm-game-bar' }, [b('turn', 'Turn', '', function () { spinHeld(); }, 'Turn the food (A)'), b('drop', 'Drop', 'mm-btn--solid mm-game-drop', drop, 'Let go (Space, or tap the view)'), b('swap', 'Swap', '', swap, 'Trade this food for another, once per drop (D)'), b('stop', 'Finish', 'mm-btn--green', function () { finish(false); }, 'Stop here and keep this tower')]);
        S.title = h('h2', { class: 'mm-game-title' }, ''); S.text = h('p', { class: 'mm-game-text' }, ''); S.acts = h('div', { class: 'mm-game-acts' }); S.picks = h('div', { class: 'mm-game-picks' }, [picker('Difficulty', 'level', LEVELS.map(function (l) { return l.name; })), picker('Menu', 'menu', MENUS)]);
        S.card = h('div', { class: 'mm-game-card', role: 'dialog', 'aria-label': 'Food Tower' }, [S.title, S.text, S.picks, S.acts]);
        S.root = h('div', { class: 'mm-game', 'data-phase': 'idle' }, [S.stats, S.next, S.bar, S.card]);
        env.container.parentNode.appendChild(S.root); env.container.parentNode.appendChild(soundButton()); env.hud = S; intro(); setTimeout(pictures, 30);
      }
      function soundButton() {
        var b = h('button', { type: 'button', class: 'mm-game-sound', onclick: function (e) { e.stopPropagation(); OPT.sound = !OPT.sound; saveMute(!OPT.sound); show(); blip(520, 780, 0.12, 0.1); b.blur(); } });
        function show() {
          b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="mm-fill" d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/>' + (OPT.sound ? '<path d="M15.2 9.2a4 4 0 0 1 0 5.6M17.8 6.6a7.6 7.6 0 0 1 0 10.8"/>' : '<path d="M15.5 9.5l5 5M20.5 9.5l-5 5"/>') + '</svg>';
          b.title = OPT.sound ? 'Sound is on' : 'Sound is off'; b.setAttribute('aria-label', 'Sound'); b.setAttribute('aria-pressed', String(OPT.sound));
        }
        OPT.sound = !readMute(); show(); return b;
      }
      function picker(title, key, names) { // square pictures, the picked one gets a green circle like the plaque choices
        var btns = names.map(function (n, i) { return h('button', { type: 'button', class: 'mm-pick', 'data-pic': key + i, 'aria-pressed': String(OPT[key] === i), onclick: function (e) { e.stopPropagation(); OPT[key] = i; btns.forEach(function (b, j) { b.setAttribute('aria-pressed', String(j === i)); }); blip(500, 640, 0.07, 0.06); } }, [h('span', { class: 'mm-pick-pic' }), h('span', {}, n), h('i', {})]); });
        return h('div', { class: 'mm-pick-group', role: 'group', 'aria-label': title }, [h('strong', {}, title), h('div', { class: 'mm-pick-row' }, btns)]);
      }
      // The start screen pictures are little renders of the real foods: [kind, sideways, tilt] from the bottom up.
      var PICS = {
        level0: [['cake', 0, 0], ['cheese', 0, 0], ['burger', 0, 0], ['donut', 0, 0]], level1: [['cake', 0, 0], ['cheese', 7, -0.1], ['burger', -5, 0.16], ['donut', 7, -0.3]],
        menu0: [['melon', 0, 0], ['burger', 0, 0], ['donut', 0, 0]], menu1: [['cake', 0, 0], ['macaron', 0, 0], ['donut', 0, 0]], menu2: [['pizza', 0, 0], ['swiss', 0, 0], ['burger', 0, 0]], menu3: [['melon', 0, 0], ['avocado', 0, 0], ['kiwi', 0, 0]]
      };
      function pictures() {
        var T = env.T, R;
        try { R = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); } catch (e) { return; } // the labels still say it
        R.setSize(176, 176, false); R.outputEncoding = env.renderer.outputEncoding;
        Object.keys(PICS).forEach(function (id) {
          var sc = new T.Scene(), y = 0, sun = new T.DirectionalLight(0xffffff, 0.55); sun.position.set(3, 6, 5); sc.add(sun); sc.add(new T.HemisphereLight(0xffffff, 0xffd9b8, 0.62));
          PICS[id].forEach(function (f, i) { var it = makeItem(f[0], 11 + i), m = new T.Mesh(shaded(it.shells), env.mat); m.position.set(f[1], y + it.half[1], 0); m.rotation.set(0, 0.5, f[2]); y += it.half[1] * 2 + Math.abs(f[2]) * 14; sc.add(m); });
          var cam = new T.PerspectiveCamera(24, 1, 1, 900), d = Math.max(y, 46) * 3.1; cam.position.set(0, y / 2 + d * 0.32, d * 0.95); cam.lookAt(0, y / 2, 0); R.render(sc, cam);
          env.hud.root.querySelector('[data-pic="' + id + '"] .mm-pick-pic').style.backgroundImage = 'url(' + R.domElement.toDataURL() + ')';
          sc.children.forEach(function (o) { if (o.geometry) o.geometry.dispose(); });
        });
        R.dispose(); R.forceContextLoss();
      }
      function card(title, text, acts, picks) {
        var S = env.hud; S.picks.hidden = !picks; S.title.textContent = title; S.text.textContent = text; S.acts.innerHTML = '';
        acts.forEach(function (a) { S.acts.appendChild(h('button', { type: 'button', class: a[2] === 'mm-print-btn' ? a[2] : 'mm-btn ' + (a[2] || ''), onclick: function (e) { e.stopPropagation(); a[1](); } }, a[0])); }); S.card.hidden = false;
      }
      function intro() {
        phase('idle'); card('Food Tower', 'Let go when the hat is over the plate. After ' + DROP_TIME + ' seconds the food drops by itself. Three on the table and the game ends.', [['Start stacking', start, 'mm-btn--solid']], true);
        if (env.framed) { G.turnBy = 0; showTower(); }
      }
      function phase(p) { G.phase = p; if (env.hud) env.hud.root.setAttribute('data-phase', p); document.body.classList.toggle('mm-playing', p === 'play'); }
      function stats() {
        var S = env.hud; if (!S) return;
        S.height.textContent = cm(G.top || 0); S.foods.textContent = String(G.sim ? G.sim.list.length - (G.flying ? 1 : 0) : 0); S.lives.textContent = '\u2665'.repeat(Math.max(0, G.lives)) + '\u2661'.repeat(Math.max(0, 3 - G.lives)); S.best.textContent = cm(Math.max(readBest(), G.top || 0));
        S.next.hidden = !G.held; S.name.textContent = G.held ? G.held.item.name : ''; S.swap.disabled = !!G.swapped || !G.held; S.drop.disabled = !G.held; S.stop.disabled = !G.sim || !G.sim.list.length;
      }

      // Fits the finished tower into the part of the view that the card leaves free.
      function showTower() {
        var T = env.T, c = env.controls, b = new T.Box3().setFromObject(env.modelGroup); if (b.isEmpty()) return;
        var el = env.container, H = el.clientHeight || 480, wide = (el.clientWidth || 600) / H, S = env.hud, low = onPlayTab() && S && !S.card.hidden ? (S.card.offsetHeight + 22) / H : 0;
        var m = b.getCenter(new T.Vector3()), v = b.getSize(new T.Vector3()), k = 2 * Math.tan(env.camera.fov * Math.PI / 360), free = Math.max(0.2, 1 - low), d = Math.max((v.y * 0.97 + 36) / (free * 0.84 * k), 105 / (wide * k)) + 40;
        env.camera.position.set(m.x + d * 0.5, m.y + d * 0.38, m.z + d * 0.78); env.camera.lookAt(m); env.camera.updateMatrix();
        var up = new T.Vector3().setFromMatrixColumn(env.camera.matrix, 1).multiplyScalar(-d * k * low / 2); // the free part is above the card
        c.target.copy(m).add(up); env.camera.position.add(up); c.update();
      }

      // ---- round ----
      function start() {
        if (G.loading) return; G.loading = true;
        card('Setting the table', 'Loading the physics.', []);
        engine().then(function (R) {
          G.loading = false; clearWorld();
          G.R = R; G.level = OPT.level; G.sim = new Sim(R, G.level); G.lives = 3; G.top = 0; G.turn = 0; G.meshes = new Map(); G.flying = null; G.last = ''; G.camY = 0; G.t = 0; G.rnd = rng(1 + Math.floor(Math.random() * 1e9)); G.combo = 0; G.lostSeen = 0; G.saved = '';
          phase('play'); env.hud.card.hidden = true; frameCamera(); give(); stats(); blip(420, 840, 0.18, 0.12);
        }).catch(function (e) { G.loading = false; card('No physics', 'The physics engine could not load. Check the connection and try again.', [['Try again', start, 'mm-btn--solid']]); if (window.console) console.error(e); });
      }
      function clearWorld() {
        if (G.meshes) G.meshes.forEach(function (m) { env.world.remove(m); });
        if (G.held) env.world.remove(G.held.mesh); G.held = null; G.meshes = null; env.bits.forEach(function (b) { env.world.remove(b.m); }); env.bits = [];
        if (G.sim) { G.sim.free(); G.sim = null; }
      }
      function playedBase() { // the plate under the tower
        if (env.base) env.world.remove(env.base); var g = shaded(makeBase()); env.base = new env.T.Mesh(g, env.mat); env.base.castShadow = env.base.receiveShadow = true; env.world.add(env.base);
      }
      function frameCamera() {
        var c = env.controls, cam = env.camera, w = env.container.clientWidth / Math.max(1, env.container.clientHeight), d = w < 0.8 ? 345 : w < 1.1 ? 270 : 225;
        playedBase(); c.target.set(0, 38, 0); cam.position.set(d * 0.42, 38 + d * 0.36, d * 0.84); c.update(); G.camY = 38;
      }
      function give() {
        var f = nextFood(G.rnd, TAGS[OPT.menu], G.level, G.last, G.sim.list.length); G.last = f.item.kind;
        if (G.held) env.world.remove(G.held.mesh);
        G.held = { item: f.item, q: f.q, mesh: mesh(f.item), born: G.t }; G.held.shown = f.q.slice(); G.held.low = lowest(f.item, f.q); G.held.tick = 2; stats();
      }
      function lowest(item, q) { var lo = 1e9; item.pts.forEach(function (p) { lo = Math.min(lo, rot(q, p)[1]); }); return lo; }
      function spinHeld() {
        if (G.phase !== 'play' || !G.held) return; var H = G.held; H.q = qMul(qAxis(0, 1, 0, Math.PI / 4), H.q); blip(500, 640, 0.07, 0.06);
      }
      function swap() { if (G.phase !== 'play' || !G.held || G.swapped) return; G.swapped = true; give(); blip(700, 380, 0.12, 0.08, 'triangle'); }
      function heldAt() { // the hat's path: a new one every food, a little wider and faster as the tower grows
        var L = LEVELS[G.level], y = G.top + 26 - G.held.low;
        if (!G.sim.list.length) return [0, y, 0]; // the first food hangs still over the plate, so every tower gets a firm base
        var s = (1.15 + Math.min(G.turn, 30) * 0.03) * L.swing, a = 30 + Math.min(G.turn, 20) * 0.7, t = (G.t - G.held.born) * s, k = G.turn % 4, cx = G.mid ? G.mid[0] : 0, cz = G.mid ? G.mid[1] : 0;
        if (k === 0) return [cx - Math.cos(t) * a, y, cz]; if (k === 1) return [cx, y, cz - Math.cos(t) * a];
        if (k === 2) return [cx - Math.cos(t) * a * 0.8, y, cz - Math.sin(t * 2) * a * 0.35]; return [cx - Math.cos(t) * a * 0.75, y, cz - Math.cos(t) * a * 0.55];
      }
      function drop() {
        if (G.phase !== 'play' || !G.held || G.t - G.held.born < 0.15) return;
        var H = G.held, p = heldAt(), at = G.sim.aim(p[0], p[2]);
        G.flying = G.sim.add(H.item, [at[0], p[1], at[1]], H.q, [0, -40, 0], [0, 0, 0]); G.meshes.set(G.flying, H.mesh); G.flying.t0 = G.t; G.flying.off = at[2];
        G.held = null; G.swapped = false; G.turn++; G.lostSeen = G.sim.lost.length; stats(); blip(620, 260, 0.2, 0.08);
      }
      function landed() {
        var o = G.flying, lost = G.sim.lost.length > G.lostSeen; G.flying = null; G.sim.settle(); G.top = G.sim.top();
        var at = G.sim.aim(0, 0); G.mid = [clamp(at[3], -45, 45), clamp(at[4], -45, 45)];
        if (lost) { G.lives--; G.combo = 0; blip(220, 70, 0.4, 0.16, 'sawtooth'); if (G.lives > 0) ui.api.toast(G.lives === 1 ? 'Oops! One life left' : 'Oops! ' + G.lives + ' lives left'); }
        else if (o.off < 3.5 && G.sim.list.length > 1) { G.combo++; ui.api.toast(G.combo > 1 ? 'Perfect x' + G.combo + '!' : 'Perfect!'); blip(660, 1320, 0.22, 0.12); crumbs(G.sim.pose(o).p, 14, true); } else G.combo = 0;
        if (G.lives <= 0) return finish(true);
        give(); stats();
      }
      function crumbs(p, n, gold) {
        for (var i = 0; i < n; i++) {
          var c = gold ? 0xffd54a : [0xff9ac2, 0xffcf3f, 0x74bf4b, 0xe8463f, 0xffffff][i % 5], m = new env.T.Mesh(env.bitGeo || (env.bitGeo = new env.T.BoxGeometry(2.4, 2.4, 2.4)), new env.T.MeshBasicMaterial({ color: c, transparent: true })), a = Math.random() * TAU, s = 25 + Math.random() * 45;
          m.position.set(p[0], p[1], p[2]); env.world.add(m); env.bits.push({ m: m, v: [Math.cos(a) * s, 40 + Math.random() * 60, Math.sin(a) * s], t: 0 });
        }
      }
      // Hands the pile over to the model tabs. Runs when a round ends.
      function commit() {
        if (!G.sim) return false; var items = G.sim.save(), key = JSON.stringify(items); if (!items.length) return false;
        if (key !== G.saved) { G.saved = key; myStack = items; ui.api.lockModel(false); ui.api.rebuild(); }
        return true;
      }
      function finish(over) {
        if (G.phase !== 'play') return;
        if (G.held) { env.world.remove(G.held.mesh); G.held = null; }
        for (var i = 0; i < 360 && !G.sim.calm(); i++) G.sim.step(1 / 60);
        G.sim.sweep();
        G.flying = null; G.top = G.sim.top(); var n = G.sim.save().length, old = readBest(), record = G.top > old && n > 0; if (record) saveBest(Math.round(G.top));
        stats(); G.over = over; phase('result');
        serve(over, record, n);
      }
      function serve(over, record, n) {
        if (!commit()) return card('Nothing on the plate', 'Every food rolled off the table. Have another go.', [['Try again', start, 'mm-btn--solid']]);
        blip(520, 1040, 0.5, 0.14); setTimeout(function () { showTower(); G.turnBy = 0; }, 60);
        var acts = [['Print', ui.api.print, 'mm-print-btn'], ['Edit tower', function () { document.getElementById('mm-tab-model').click(); }], ['Play again', intro]];
        if (!over) acts.push(['Keep stacking', resume]);
        card((record ? 'New best: ' : over ? 'Time to serve: ' : 'Order up: ') + cm(G.top), n + (n === 1 ? ' food' : ' foods') + ' stacked, and nobody else has this exact tower. Print it now, or set its size and plaque first.', acts);
      }
      function resume() { if (!G.sim) return start(); phase('play'); env.hud.card.hidden = true; frameCamera(); give(); stats(); }

      // ---- input: tap or click the view, or the keyboard. Dragging still turns the view. ----
      function bindInput() {
        var el = env.renderer.domElement, down = null;
        el.addEventListener('pointerdown', function (e) { down = [e.clientX, e.clientY, e.button]; });
        el.addEventListener('pointerup', function (e) { if (!down || down[2] !== 0) return; var far = Math.hypot(e.clientX - down[0], e.clientY - down[1]); down = null; if (onPlayTab() && far < 8) drop(); });
        window.addEventListener('keydown', function (e) {
          if (G.phase !== 'play' || !onPlayTab() || /INPUT|SELECT|TEXTAREA/.test((e.target || {}).tagName || '') || document.getElementById('mm-consent')) return;
          var k = e.key.toLowerCase(); if (k === ' ' || k === 'enter') { if (e.repeat) return e.preventDefault(); if (k === 'enter' && (e.target || {}).tagName === 'BUTTON') return; drop(); } else if (k === 'a') spinHeld(); else if (k === 'd') swap(); else return; e.preventDefault();
        });
        window.addEventListener('keyup', function (e) { if (e.key === ' ' && G.phase === 'play' && (e.target || {}).tagName === 'BUTTON') e.preventDefault(); });
      }
      function onPlayTab() { var b = document.getElementById('mm-body-play'); return !!b && !b.hidden; }

      function light(on) { // sun and shadows while playing; the engine puts its own light back on the next tab change
        var e = env, y = G.camY || 0; if (on === env.lit && !on) return;
        if (on) {
          if (!e.renderer.shadowMap.enabled) { e.renderer.shadowMap.enabled = true; e.scene.traverse(function (o) { if (o.material) [].concat(o.material).forEach(function (m) { m.needsUpdate = true; }); }); }
          e.key.castShadow = true; e.key.intensity = 0.42; e.hemi.intensity = 0.36; e.key.position.set(70, y + 170, 95); e.key.target.position.set(0, y - 20, 0); e.key.target.updateMatrixWorld();
        } else { e.key.position.set(85, 165, 125); e.key.target.position.set(0, 0, 0); e.key.target.updateMatrixWorld(); e.key.castShadow = e.renderer.shadowMap.enabled; e.key.intensity = 0; e.hemi.intensity = 0.65; }
        env.lit = on;
      }
      function onFrame() {
        if (!env) return true;
        var now = performance.now(), dt = env.last ? Math.min(0.05, (now - env.last) / 1000) : 0, on = onPlayTab(), play = G.phase === 'play' && on; env.last = now;
        if (env.hud) env.hud.root.hidden = !on;
        document.body.classList.toggle('mm-playing', play);
        document.body.classList.toggle('mm-game-full', on && !EMBED); // no side panel around the game, only while editing the tower
        if (env.wasOn !== undefined && env.wasOn !== on && !play) { env.modelGroup.rotation.y = 0; showTower(); }
        env.wasOn = on;
        env.world.visible = play; env.modelGroup.visible = !play;
        var marks = env.scene.getObjectByName('print-marks'); if (marks) marks.visible = !on; env.sky.visible = on;
        if (play !== !!env.lit || play) { if (play || env.lit) light(play); }
        if (on && !play && !env.framed && env.modelGroup.children.length) { env.framed = true; showTower(); }
        if (!play) {
          paintSky(on ? 40 : 0);
          if (on && G.turnBy !== undefined) env.modelGroup.rotation.y = (G.turnBy += dt * 0.35); else if (env.modelGroup.rotation.y) env.modelGroup.rotation.y = 0;
          return true;
        }
        env.modelGroup.rotation.y = 0; G.t += dt;
        frame(dt); return true;
      }
      function frame(dt) {
        var S = G.sim, i;
        S.step(dt);
        while (G.handled !== S && (G.handled = S) && (G.seen = 0)) { /* new round */ }
        for (; (G.seen || 0) < S.lost.length; G.seen = (G.seen || 0) + 1) { var o = S.lost[G.seen], m = G.meshes.get(o); if (m) { env.bits.push({ m: m, v: [0, -10, 0], t: 0, food: true }); G.meshes.delete(o); crumbs(o.last.p, 8); } }
        G.meshes.forEach(function (m, o) { if (S.list.indexOf(o) < 0) return; var p = S.pose(o); m.position.set(p.p[0], p.p[1], p.p[2]); m.quaternion.set(p.q[0], p.q[1], p.q[2], p.q[3]); if (o.touched && !o.thud) { o.thud = true; blip(170, 80, 0.12, 0.2); o.squash = 1; } if (o.squash) { o.squash = Math.max(0, o.squash - dt * 4); var k = Math.sin(o.squash * Math.PI) * 0.09; m.scale.set(1 + k, 1 - k, 1 + k); } });
        for (i = env.bits.length - 1; i >= 0; i--) { var b = env.bits[i]; b.t += dt; b.v[1] -= 160 * dt; if (!b.food) { b.m.position.x += b.v[0] * dt; b.m.position.y += b.v[1] * dt; b.m.position.z += b.v[2] * dt; b.m.rotation.x += dt * 6; b.m.material.opacity = 1 - b.t; } else { var s = Math.max(0.001, 1 - b.t * 1.6); b.m.scale.set(s, s, s); } if (b.t > (b.food ? 0.6 : 1)) { env.world.remove(b.m); env.bits.splice(i, 1); } }
        if (G.flying) { var F = G.flying, age = G.t - F.t0, gone = S.list.indexOf(F) < 0; if ((age > 0.35 && (gone || S.calm())) || age > 4) landed(); if (G.phase !== 'play') return; }
        // hat, food in hand, landing mark
        var H = G.held; env.hat.visible = env.mark.visible = env.beam.visible = !!H;
        if (H) {
          var left = DROP_TIME - (G.t - H.born); if (left <= 0) return drop(); // out of time: it falls where it hangs
          env.hud.fuse.style.transform = 'scaleX(' + (left / DROP_TIME).toFixed(3) + ')'; env.hud.next.classList.toggle('is-late', left < 1.5); if (left < H.tick * 0.75) { H.tick--; blip(880, 860, 0.05, 0.07, 'square'); }
          var p2 = heldAt(), grow = clamp((G.t - H.born) / 0.18, 0.05, 1); for (i = 0; i < 4; i++) H.shown[i] += (H.q[i] - H.shown[i]) * Math.min(1, dt * 16); var l = Math.hypot(H.shown[0], H.shown[1], H.shown[2], H.shown[3]) || 1;
          H.mesh.position.set(p2[0], p2[1], p2[2]); H.mesh.quaternion.set(H.shown[0] / l, H.shown[1] / l, H.shown[2] / l, H.shown[3] / l); H.mesh.scale.setScalar(grow);
          var hi = -1e9; H.item.pts.forEach(function (q) { hi = Math.max(hi, rot(H.q, q)[1]); }); env.hat.position.set(p2[0], p2[1] + hi + 5, p2[2]);
          var y0 = p2[1] + H.low, hit = S.world.castRay(new G.R.Ray({ x: p2[0] * PS, y: (y0 - 1) * PS, z: p2[2] * PS }, { x: 0, y: -1, z: 0 }), 100, true), d = hit ? (hit.timeOfImpact !== undefined ? hit.timeOfImpact : hit.toi) / PS : 40, ly = y0 - 1 - d;
          env.mark.position.set(p2[0], ly + 0.6, p2[2]); env.beam.position.set(p2[0], (y0 + ly) / 2, p2[2]); env.beam.scale.y = Math.max(0.1, y0 - ly); env.markMat.color.set(ly < TABLE_Y + 2 ? 0x8b93a7 : 0xff4d6d);
        }
        var want = Math.max(38, G.top - TABLE_Y + 4), dy = (want - G.camY) * Math.min(1, dt * 2.6); G.camY += dy; env.controls.target.y += dy; env.camera.position.y += dy; paintSky(G.camY - 38);
      }

      function mountPlay(box, api) { // the game fills the view, so its tab has nothing in the side panel
        ui = ui || {}; ui.api = api; api.lockModel(true);
      }
      function mountPlaque(box, api) {
        if (!ui) ui = { api: api };
        var inp = h('input', { type: 'text', maxlength: '10', value: plaqueName, spellcheck: 'false', 'aria-label': 'Name on the plaque' });
        inp.addEventListener('input', function () { plaqueName = cleanName(inp.value); api.rebuild(); });
        box.appendChild(h('label', { class: 'mm-file-field' }, ['Up to 10 letters', inp])); ui.nameInput = inp; ui.nameBox = box.closest('.mm-acc'); ui.nameBox.hidden = api.params.label !== 1;
      }

      var PLAQUE_ICON = '<rect x="4" y="11" width="32" height="19" rx="3"/>';
      window.MM_GENERATOR = {
        code: 'MM-200',
        category: 'GAMES // STACKING',
        title: 'Food Tower',
        fileName: 'Food_Tower',
        defaultColor: COL.G,
        creaseShading: 40,
        sculpt: false,
        customStage: true,
        minFrame: 110,
        vendorScripts: ['../vendor/rapier/rapier3d.js'],
        palette: [
          { name: 'Golden Crust', color: COL.G }, { name: 'Cocoa', color: COL.C }, { name: 'Cream', color: COL.W }, { name: 'Tomato Red', color: COL.R },
          { name: 'Strawberry Icing', color: COL.P }, { name: 'Lettuce Green', color: COL.L }, { name: 'Cheddar', color: COL.Y }, { name: 'Tangerine', color: COL.O }
        ],
        partNames: partNames,
        openGroups: ['Tower size', 'Plaque', 'Name on the plaque'],
        extrasTitle: 'Name on the plaque',
        modelTabLabel: 'Edit tower',
        modelTitle: 'Your tower',
        modelLockedHint: 'Finish a game first',
        hideColorTab: true,
        printButton: true,
        parameters: [
          { group: 'Tower size', key: 'scale', label: 'Print size', unit: '%', min: 40, max: 150, step: 5, value: 100 },
          { group: 'Tower size', key: 'maxH', label: 'Shrink tower to fit height', unit: ' mm', min: 80, max: 320, step: 5, value: 175 },
          { group: 'Plaque', key: 'label', label: 'Plaque text', unit: '', min: 0, max: 3, step: 1, value: 0, dots: true, choices: [
            { label: 'None', svg: '<ellipse cx="20" cy="22" rx="15" ry="7"/><ellipse cx="20" cy="21" rx="9" ry="3.6"/>' },
            { label: 'Name', svg: PLAQUE_ICON + '<path d="M10 26l3.2-9 3.2 9M11 23.5h4.4M20 17v9M20 17h2.6a2.2 2.2 0 0 1 0 4.4H20h3a2.3 2.3 0 0 1 0 4.6h-3M31 18.6a3.4 3.4 0 0 0-2.4-1.1c-4 0-4 8.2 0 8.2a3.4 3.4 0 0 0 2.4-1.1"/>' },
            { label: 'Foods', svg: PLAQUE_ICON + '<path d="M9.5 19l2.5-2v9M17 18.5c1-2.5 5-1.8 5 .8 0 2-3 3.7-5 6.7h5M26 17.5h4.5l-2.6 3.3c4 0 3.6 5.2 0 5.2-1.2 0-2-.6-2.4-1.4"/>' },
            { label: 'Height', svg: '<path d="M13 5h14v30H13zM13 11h5M13 17h8M13 23h5M13 29h8"/>' }
          ] }
        ],
        tabs: EMBED ? [] : [{ id: 'play', label: 'Back to game', hint: 'Stack the food as high as you can', mount: mountPlay }],
        tabsFirst: !EMBED,
        coloredTabs: ['play'],
        mount: mountPlaque,
        embedState: {
          get: function () { return { stack: myStack, name: plaqueName }; },
          set: function (s) { if (!s) return; if (Array.isArray(s.stack)) myStack = s.stack.filter(function (i) { return i && FOODS[i.k] && isFinite(i.s) && Array.isArray(i.p) && Array.isArray(i.q); }).slice(0, 200); if (typeof s.name === 'string') { plaqueName = cleanName(s.name); if (ui && ui.nameInput) ui.nameInput.value = plaqueName; } }
        },
        onStage: onStage,
        onFrame: onFrame,
        build: function (p) { if (ui && ui.nameBox) ui.nameBox.hidden = p.label !== 1; return build(p); } // the name field shows only while the plaque carries a name
      };
