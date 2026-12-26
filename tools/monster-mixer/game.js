      // =======================================================================
      // The game (source: tools/monster-mixer/game.js): parts fall out of the pipes of a monster lab. The visitor slides a body on a cart
      // under the ones they want; the side a part lands on is the side it grows on. The finished monster is the model of the other tab.
      // =======================================================================
      var EMBED = typeof location !== 'undefined' && /[?&]embed=workshop\b/.test(location.search);
      var env = null, ui = null, G = { phase: 'idle', t: 0 }, BEST = 'mm-monster-mixer-score', MUTE = 'mm-monster-mixer-mute';
      var SPEEDS = [{ name: 'Fast', time: 60, fall: 74, every: 0.74, bomb: 0.08 }, { name: 'Frantic', time: 50, fall: 108, every: 0.48, bomb: 0.16 }]; // seconds, mm/s, seconds between parts, share of bombs
      var LANES = 7, COMBO_TIME = 2.6, GOLD = 0.08, GOLD_TIME = 3, GOLD_MAX = 5, CALM = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
      var OPT = { speed: 0, pal: 0, sound: true }; // picked on the start screen
      var CART = 7, PIPE_Y = 168, SPITS = 3, MORE_TIME = 20; // height of the cart's plate, where parts drop from, take-backs per game, seconds that Keep mixing adds
      function h(tag, attrs, kids) {
        var n = document.createElement(tag);
        Object.keys(attrs || {}).forEach(function (k) { if (k.indexOf('on') === 0) n.addEventListener(k.slice(2), attrs[k]); else n.setAttribute(k, attrs[k]); });
        [].concat(kids || []).forEach(function (c) { n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
        return n;
      }
      function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
      function save(k, v) { try { localStorage.setItem(k, String(v)); } catch (e) { /* storage blocked */ } }
      function copy(o) { return JSON.parse(JSON.stringify(o)); }
      function seedNow() { return 1 + Math.floor(Math.random() * 1e9); }

      // ---- little sounds, made on the spot ----
      var audio = null;
      function blip(f0, f1, len, vol, type, wait) {
        if (!OPT.sound) return;
        try {
          audio = audio || new (window.AudioContext || window.webkitAudioContext)();
          var o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + (wait || 0);
          o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len);
          g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
          o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + len);
        } catch (e) { /* no sound here */ }
      }

      // ---- stage: a purple lab with pipes in the ceiling and jars on the floor ----
      function onStage(e) {
        var T = e.THREE, i; env = e; env.T = T;
        e.plateMesh.parent.visible = false; e.controls.maxDistance = 900;
        env.world = new T.Group(); e.scene.add(env.world);
        function std(c, o) { return new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.7 }, o)); }
        function put3(geo, mat, x, y, z, to) { var m = new T.Mesh(geo, mat); m.position.set(x, y, z); (to || env.world).add(m); return m; }
        var cv = document.createElement('canvas'); cv.width = cv.height = 64; var c = cv.getContext('2d'); c.fillStyle = '#7a5bc0'; c.fillRect(0, 0, 64, 64); c.fillStyle = '#6a4cb0'; c.fillRect(0, 0, 32, 32); c.fillRect(32, 32, 32, 32);
        var tex = new T.CanvasTexture(cv); tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(14, 15); tex.anisotropy = 4;
        var floor = put3(new T.PlaneGeometry(700, 750), std(0xffffff, { map: tex, roughness: 1 }), 0, -0.2, 225); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
        env.wall = put3(new T.PlaneGeometry(1400, 700), std(0x4b3391, { roughness: 1 }), 0, 300, -150);
        put3(new T.BoxGeometry(1400, 10, 6), std(0x9a7be0), 0, 5, -147);
        // a round window with a moon, and gauges
        var win = new T.Group(); win.position.set(-58, 128, -146); env.world.add(win);
        put3(new T.CircleGeometry(30, 48), new T.MeshBasicMaterial({ color: 0x1d1650 }), 0, 0, 1, win); put3(new T.TorusGeometry(31, 3.4, 12, 48), std(0xffc83d), 0, 0, 2, win);
        put3(new T.CircleGeometry(11, 32), new T.MeshBasicMaterial({ color: 0xfff0b8 }), 9, 7, 2, win);
        for (i = 0; i < 9; i++) put3(new T.CircleGeometry(0.9, 8), new T.MeshBasicMaterial({ color: 0xffffff }), Math.cos(i * 2.4) * (8 + i * 2), Math.sin(i * 2.4) * (8 + i * 2), 1.6, win);
        [[70, 122, 0x35d6a6], [96, 100, 0xff6f91]].forEach(function (q) { put3(new T.CylinderGeometry(12, 12, 4, 32), std(0xf4efff), q[0], q[1], -145).rotation.x = Math.PI / 2; put3(new T.TorusGeometry(12, 2, 10, 32), std(q[2]), q[0], q[1], -143); var n = put3(new T.BoxGeometry(1.8, 10, 1), std(0x24222c), q[0], q[1] + 3, -142); env.needles = (env.needles || []).concat(n); });
        // glass jars that bubble
        env.bubbles = [];
        [[-86, 0x5ef2a0, 1], [-118, 0xff8ad0, 0.8], [88, 0x59d8ff, 0.95], [120, 0xffd257, 0.75]].forEach(function (q) {
          var g = new T.Group(); g.position.set(q[0], 0, -62); g.scale.setScalar(q[2]); env.world.add(g);
          put3(new T.CylinderGeometry(15, 16, 7, 28), std(0x2f2263), 0, 3.5, 0, g); put3(new T.CylinderGeometry(15, 13, 6, 28), std(0x2f2263), 0, 62, 0, g);
          put3(new T.CylinderGeometry(12.4, 12.4, 46, 28), std(q[1], { transparent: true, depthWrite: false, opacity: 0.55, emissive: q[1], emissiveIntensity: 0.35 }), 0, 30, 0, g);
          put3(new T.CylinderGeometry(13.4, 13.4, 53, 28, 1, true), std(0xffffff, { transparent: true, depthWrite: false, opacity: 0.16 }), 0, 33, 0, g);
          for (var j = 0; j < 4; j++) { var b = put3(new T.SphereGeometry(1.2 + j % 3 * 0.7, 10, 8), std(0xffffff, { transparent: true, opacity: 0.7 }), Math.sin(j * 2.1) * 7, 10 + j * 10, 6 + Math.cos(j * 2.1) * 3, g); env.bubbles.push(b); }
        });
        // pipes
        env.pipes = []; var pm = std(0x8f7bd8, { roughness: 0.4 }), rm = std(0xffc83d, { roughness: 0.4 });
        for (i = 0; i < LANES; i++) { var p = new T.Group(); env.world.add(p); put3(new T.CylinderGeometry(8, 8, 60, 24), pm, 0, 36, 0, p); put3(new T.CylinderGeometry(9.6, 11, 9, 24), rm, 0, 4, 0, p); put3(new T.CircleGeometry(9.4, 24), new T.MeshBasicMaterial({ color: 0x1d1440 }), 0, -0.6, 0, p).rotation.x = Math.PI / 2; env.pipes.push(p); }
        // the cart
        env.cart = new T.Group(); env.world.add(env.cart);
        put3(new T.CylinderGeometry(25, 23, 3.4, 48), std(0xffc83d, { roughness: 0.5 }), 0, CART - 1.8, 0, env.cart); put3(new T.CylinderGeometry(20, 20, 1, 48), std(0xfff2c9), 0, CART - 0.4, 0, env.cart);
        env.wheels = [-14, 14].map(function (x) { var w = put3(new T.CylinderGeometry(3, 3, 34, 20), std(0x24222c), x, 3, 0, env.cart); w.rotation.x = Math.PI / 2; return w; });
        env.pet = new T.Group(); env.pet.position.y = CART; env.cart.add(env.pet); env.cart.traverse(function (m) { if (m.isMesh) m.castShadow = m.receiveShadow = true; });
        env.mats = {}; ['M', 'N', 'A', 'B', 'C', 'W', 'K', 'P'].forEach(function (k) { env.mats[k] = std(FIXED[k] || '#ffffff', { roughness: 0.55, side: T.DoubleSide }); });
        env.glass = new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.2, roughness: 0.1, depthWrite: false }); env.ballGeo = new T.SphereGeometry(1, 32, 24);
        env.goldGlass = new T.MeshStandardMaterial({ color: 0xffd23f, emissive: 0xffb300, emissiveIntensity: 0.7, transparent: true, opacity: 0.45, roughness: 0.1, depthWrite: false });
        env.spotGeo = new T.CircleGeometry(1, 28); env.haloGeo = new T.RingGeometry(0.8, 1, 40); env.props = {}; env.pet.rotation.order = 'ZYX'; // turns first, then leans
        env.ring = new T.Mesh(new T.TorusGeometry(5, 0.9, 8, 28), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, depthTest: false })); env.ring.renderOrder = 6; env.ring.visible = false; env.world.add(env.ring);
        env.bits = []; env.nodes = new Map(); env.show = null;
        env.container.style.background = 'linear-gradient(#3a2578,#7a5bc0)';
        OPT.sound = read(MUTE) !== '1';
        if (!EMBED) { hud(); idle(); }
        bindInput();
      }

      // ---- the monster on the cart: one group per part, so that each can move ----
      function toGeo(t) {
        var T = env.T, w = weld(t), n = w.first.length, p = new Float32Array(n * 3); for (var i = 0; i < n; i++) for (var j = 0; j < 3; j++) p[i * 3 + j] = t[w.first[i] * 3 + j];
        var g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(w.normal, 3)); g.setIndex(new T.BufferAttribute(w.index, 1)); return g;
      }
      function shellGeo(s) { return s.geo || (s.geo = toGeo(shellTris(s, s.d ? 1 : 1.25))); }
      function dress(group, list, tint) { list.forEach(function (s) { var g = shellGeo(s); if (!g.index || !g.index.count) return; var m = new env.T.Mesh(g, env.mats[tint[s.c] || s.c]); m.castShadow = true; group.add(m); }); return group; }
      function paint(M) { var C = colorsOf(M); Object.keys(env.mats).forEach(function (k) { env.mats[k].color.set(C[k]); }); }
      function showMonster(M, fresh) { // fresh: ids that pop up
        var A = layout(M), now = new Map(); env.show = M; env.shape = A; paint(M);
        A.nodes.forEach(function (o) {
          var key = o.id + '|' + o.key + '|' + o.tint[1] + o.tint[2], was = env.nodes.get(o.id), g = was && was.key === key ? was : null;
          if (g) env.nodes.delete(o.id); else { g = { key: key, g: dress(new env.T.Group(), o.list, o.tint), pop: 0 }; env.pet.add(g.g); }
          if (!fresh || fresh === o.id) g.pop = 1; g.o = o; now.set(o.id, g);
        });
        env.nodes.forEach(function (n) { env.pet.remove(n.g); var m = now.get(n.o.id); if (m && n.gain && !m.gain) m.gain = n.gain; }); env.nodes = now;
        var T = env.T, box = new T.Box3(), one = new T.Box3(); now.forEach(function (n) { placePart(n, 1); n.g.updateMatrix(); n.g.children.forEach(function (m) { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); one.copy(m.geometry.boundingBox).applyMatrix4(n.g.matrix); box.union(one); }); });
        env.tall = box.max.y; env.wide = 2 * Math.max(box.max.x, -box.min.x, 26);
      }
      function placePart(n, b) { var o = n.o; n.g.position.set(o.p[0], o.p[1], o.p[2]); n.g.rotation.set(0, 0, o.rz * Math.PI / 180); n.g.scale.set((o.flip ? -1 : 1) * o.k * b, o.k * b, o.k * b); }
      function animate(dt, lean, joy) { // breathing, waving, wobbling, and a show-off move for a new part
        var t = G.t, sway = Math.sin(t * 2.6);
        env.pet.position.y = CART + (joy ? Math.abs(Math.sin(t * 5)) * 5 * joy : G.hop || 0); env.pet.rotation.z = lean + (joy ? Math.sin(t * 5) * 0.05 : 0); var q = joy ? 0 : G.squash || 0; env.pet.scale.set(1 + q * 0.5, 1 - q, 1 + q * 0.5);
        env.nodes.forEach(function (n) {
          var o = n.o, g = n.g, s = o.flip ? -1 : 1, b = 1; n.pop = Math.max(0, n.pop - dt * 2.4); if (n.pop) b = 1 + Math.sin(n.pop * Math.PI * 2.4) * 0.45 * n.pop - 0.5 * Math.max(0, n.pop - 0.75) * 4 * 0.5;
          placePart(n, b);
          if (o.t === 'arm') g.rotation.z += s * (sway * 0.07 + (joy ? Math.sin(t * 9 + s) * 0.16 : 0)) + lean * 0.5; else if (o.t === 'head' || o.t === 'top') g.rotation.z += Math.sin(t * 2.1 + o.p[0]) * 0.035 + lean * 0.4;
          else if (o.t === 'tail') g.rotation.y = Math.sin(t * 3.4) * 0.2; else if (o.t === 'back') g.rotation.y = sway * 0.02; else if (o.t === 'body') { g.scale.set(b * (1 - sway * 0.008), b * (1 + sway * 0.012), b); }
          if (n.gain) { n.gain.t += dt; if (n.gain.t >= SHOW) n.gain = null; else flaunt(g, o, n.gain, s); }
        });
      }

      // What a new part does to show itself off. Everything fades in and out with `e`, so that the part ends where it belongs.
      var SHOW = 1.25;
      function flaunt(g, o, gain, s) {
        var p = gain.t / SHOW, e = Math.sin(Math.PI * Math.min(1, p * 1.02)), w = Math.sin(gain.t * 19), kind = gain.kind, big = 1 + e * (o.t === 'body' ? 0.1 : 0.34);
        g.scale.multiplyScalar(big);
        if (kind === 'arm') { g.rotation.z += s * (e * 0.25 + w * 0.42 * e); g.position.z += e * 5; } // a big wave
        else if (kind === 'leg') { g.rotation.x -= Math.max(0, w) * 0.75 * e; g.position.z += Math.max(0, w) * 7 * e; } // kicks
        else if (kind === 'tail') { g.rotation.y += w * 0.55 * e; g.rotation.z += w * 0.2 * e; } // wags, while the monster turns its back
        else if (kind === 'back') { g.scale.x *= 1 + w * 0.22 * e; g.position.y += e * 4; } // flaps
        else if (kind === 'top') { g.position.y += Math.abs(Math.sin(gain.t * 5)) * 15 * (1 - p); g.rotation.y += TAU * ease(p); } // tossed up, comes down spinning
        else if (kind === 'head') { g.rotation.y += Math.sin(gain.t * 10) * 0.75 * e; g.position.y += e * 5; } // looks left and right
        else { g.position.z += e * 9; g.rotation.z += w * 0.13 * e; } // an eye or a mouth: the face comes closer
      }
      function ease(p) { p = clamp(p, 0, 1); return p * p * (3 - 2 * p); }
      // Turning round: a full spin now and then while it rolls, and a look at its back when a tail or a back part arrives.
      function spin(look, dir) { if (G.spin && G.spin.look && !look) return; G.spin = { t: 0, look: look, dur: look ? 1.5 : 0.95, dir: dir || 1 }; G.nextSpin = G.t + 4.5 + Math.random() * 3; }
      function turning(dt) {
        G.face = lerp(G.face || 0, clamp(G.v / 300, -1, 1) * 0.7, Math.min(1, dt * 6));
        var q = G.spin, a = 0, p; if (!q && Math.abs(G.v) > 80 && G.t > G.nextSpin) { spin(false, G.v > 0 ? 1 : -1); q = G.spin; }
        if (q) { q.t += dt; p = q.t / q.dur; if (p >= 1) G.spin = null; else a = !q.look ? ease(p) * TAU : p < 0.24 ? ease(p / 0.24) * Math.PI : p < 0.74 ? Math.PI + Math.sin((p - 0.24) * 25) * 0.28 : Math.PI + ease((p - 0.74) / 0.26) * Math.PI; a *= q.dir; }
        env.pet.rotation.y = a + G.face * (q ? 0.3 : 1);
      }

      // ---- things that fall ----
      function fallShape(it) { return it.t === 'bomb' || it.t === 'paint' || it.t === 'eye' || it.t === 'mouth' ? env.props[it.t + it.k] || (env.props[it.t + it.k] = makeShape(it)) : makeShape(it); }
      function makeShape(it) { // the shells of a falling thing in its own axes; parts share their meshes with the monster that catches them
        var key = it.t + it.k + it.s + (it.t === 'head' ? 'e0' : ''), m = layout.memo[key], S, b;
        if (it.t === 'bomb') return { list: [{ f: ball([0, 0, 0], 9), c: 'K' }, { f: rope([[0, 8, 0, 3.4], [0, 11, 0, 3]]), c: 'N' }, { f: rope(curve([[0, 11, 0, 1], [2, 15, 0, 1], [5, 16, 0, 1]], 4)), c: 'W' }, { f: ball([6, 16.4, 0], 2.4), c: 'P' }].concat(faceOn(S = skinOf(ball([0, 0, 0], 9)), { y: 1.6, k: 0.7, gap: 0.6, my: -3.4, mw: 3.6, n: 2, style: 'angry', lid: 'K', mouth: 'zigzag' }).map(function (s) { return { f: s.f, c: s.c === 'K' ? 'W' : s.c, d: 1 }; })) };
        if (it.t === 'paint') return { list: [{ f: rope([[0, -4, 0, 8.4], [0, 6, 0, 3.6], [0, 13, 0, 0.8]]), c: 'A' }, { f: skinOf(ball([0, -4, 0], 8.4)).onFront('head', ell([0, 0, 0], [2, 3.2, 0.8]), -3.6, -2, 0), c: 'W', d: 1 }] };
        if (it.t === 'eye') { b = ball([0, 0, 0], 8); return { list: [{ f: b, c: 'W' }, { f: patchOn(b, function (x, y, z) { return Math.max(Math.hypot(x, y) - 4.8, -z); }, 0.4), c: '1', d: 1 }, { f: patchOn(b, function (x, y, z) { return Math.max(Math.hypot(x, y) - 2.8, -z); }, 0.8), c: 'K', d: 1 }] }; }
        if (it.t === 'mouth') { b = ell([0, 0, 0], [11, 8, 5]); return { list: [{ f: b, c: '1' }].concat(faceOn(skinOf(b), { y: 0, k: 1, gap: 1, my: 0.6, mw: 6.4, n: 0, mouth: it.k, lid: '1' })) }; }
        if (!m) { m = shapeOf(it.t, it.k, it.s); if (it.t === 'arm' || it.t === 'tail' || it.t === 'head') { if (++layout.count > 400) { layout.memo = {}; layout.count = 0; } layout.memo[key] = m; } }
        return m;
      }
      // Items are drawn one shell a frame while they wait, so that no frame is held up.
      function queueUp() { var it = nextItem(G.M, G.rnd, G.bag); G.count++; G.bag.push(it); if (G.bag.length > 6) G.bag.shift(); it.list = fallShape(it).list; it.ready = 0; G.queue.push(it); }
      function bombItem() { var it = { t: 'bomb', k: '', s: 1 }; it.list = fallShape(it).list; it.ready = it.list.length; return it; }
      function prepare(q) { var it = q.filter(function (i) { return i.ready < i.list.length; })[0]; if (it) { shellGeo(it.list[it.ready++]); return true; } return false; }
      function release(it) { // picks a pipe, which rattles for a moment before the part drops
        var n = env.lanes, lane, tries = 0; do { lane = Math.floor(G.rnd() * n); } while ((lane === G.lane || G.coming.some(function (c) { return c.lane === lane; })) && ++tries < 9);
        G.lane = lane; G.coming.push({ it: it, lane: lane, wait: 0.3 });
      }
      function drop(it, lane) {
        var T = env.T, g = new T.Group(), body = new T.Group(), L = SPEEDS[G.speed], bomb = it.t === 'bomb';
        dress(body, it.list, it.t === 'eye' || it.t === 'mouth' ? { 1: 'N' } : bomb || it.t === 'paint' ? {} : tints(it.s));
        var box = new T.Box3().setFromObject(body), m = box.getCenter(new T.Vector3()), r = box.getSize(new T.Vector3()).length() / 2, k = Math.min(1, 19 / r); body.position.copy(m).multiplyScalar(-1);
        var spin = new T.Group(); spin.add(body); spin.scale.setScalar(k); g.add(spin); it.gold = !bomb && G.golds < GOLD_MAX && G.rnd() < GOLD;
        if (!bomb) { var s = new T.Mesh(env.ballGeo, it.gold ? env.goldGlass : env.glass); s.scale.setScalar(Math.max(13, r * k * 1.04)); s.renderOrder = 3; g.add(s); }
        it.x0 = laneX(lane); g.position.set(it.x0, env.pipeY - 6, 0); env.world.add(g); it.g = g; it.spin = spin; it.r = Math.max(11, r * k); it.drift = G.rnd() < 0.3 ? (G.rnd() < 0.5 ? -1 : 1) * Math.min(13, env.gap * 0.35) : 0;
        it.v = L.fall * env.pipeY / PIPE_Y * (0.85 + G.rnd() * 0.35) * pace() * reach(); it.t0 = G.t; G.items.push(it);
        // a spot on the floor shows where it comes down
        it.spot = new T.Mesh(env.spotGeo, new T.MeshBasicMaterial({ color: bomb ? 0xff3b30 : it.gold ? 0xffd23f : 0xffffff, transparent: true, opacity: 0.3, depthWrite: false })); it.spot.rotation.x = -Math.PI / 2; it.spot.position.set(it.x0, 0.3, 0); env.world.add(it.spot);
        env.pipes[lane].pop = 1; blip(bomb ? 150 : it.gold ? 900 : 300, bomb ? 90 : it.gold ? 1500 : 190, 0.09, it.gold ? 0.08 : 0.04, 'triangle');
      }
      function pace() { return 1 + 0.3 * clamp(1 - G.left / G.total, 0, 1) + (G.event === 'rush' ? 0.12 : 0); }
      function reach() { return 1 + (LANES - env.lanes) * 0.22; } // a narrow screen has less way to go, so parts fall faster there // it gets faster towards the end
      function take(it) { G.items.splice(G.items.indexOf(it), 1); env.world.remove(it.g); env.world.remove(it.spot); it.spot.material.dispose(); }
      function laneX(i) { return (i - (env.lanes - 1) / 2) * (env.gap || 40); }
      function sideOf(it) { var d = it.g.position.x - G.x; return it.t === 'arm' || it.t === 'leg' ? (d < 0 ? -1 : 1) : d < -7 ? -1 : d > 7 ? 1 : 0; }
      function goal(it) { // the height at which it is caught
        var A = env.shape; if (it.t === 'leg' || it.t === 'tail') return CART + A.by + A.h * 0.45; if (it.t === 'arm' || it.t === 'back') return CART + A.by + A.h * 0.8; return CART + A.by + A.h + (G.M.heads.length ? 22 : 6);
      }
      function caught(it) {
        var side = sideOf(it), before = copy(G.M), at = it.g.position.clone(), id, n; take(it);
        if (it.t === 'bomb') {
          id = losePart(G.M, G.rnd); burst(at, 34, [0x24222c, 0xff7a3d, 0xffd23f]); halo(at, 0xff7a3d); blip(190, 40, 0.5, 0.25, 'sawtooth'); G.shake = CALM ? 0 : 1; G.v += (at.x > G.x ? -1 : 1) * 260; G.hopV = 60;
          n = id && env.nodes.get(id); if (id) { if (n) throwOff(n); G.undo = before; showMonster(G.M, 'none'); } pop(at, n ? 'Lost: ' + partName(n.o).toLowerCase() : 'Boom!', 'bad'); say('Boom!');
          G.combo = 0; G.comboLeft = 0; return stats();
        }
        id = addPart(G.M, it, side); G.undo = before; G.caught++; G.combo++; G.comboLeft = COMBO_TIME; showMonster(G.M, id || 'body');
        var name = it.t === 'paint' ? 'New colors' : it.t === 'eye' ? 'One more eye' : it.t === 'mouth' ? MOUTHS[it.k] : SETS[it.t][it.k].name, mult = Math.min(5, 1 + Math.floor(G.combo / 3)), pts = (it.gold ? 50 : 10) * mult; G.score += pts;
        // the new part shows itself off
        (it.t === 'leg' && JSON.stringify(G.M.legs.L) === JSON.stringify(G.M.legs.R) ? ['legL', 'legR'] : [id || 'body']).forEach(function (q, i) { var m = env.nodes.get(q); if (m) { m.pop = 1; m.gain = { t: -i * 0.16, kind: it.t }; } });
        if (it.t === 'tail' || it.t === 'back') spin(true, G.x > 0 ? -1 : 1); else if (it.t === 'paint') spin(false, 1);
        if (G.hop < 6) G.hopV = it.t === 'leg' ? 95 : 62; G.punch = CALM ? 0 : 1;
        burst(at, it.gold ? 30 : 14, it.gold ? [0xffd23f, 0xfff2b0, 0xffa800] : [0xffffff, 0xd9c8ff, 0xffe27a]); halo(at, it.gold ? 0xffd23f : 0xffffff); blip(420 + Math.min(G.combo, 14) * 45, 900 + Math.min(G.combo, 14) * 60, 0.16, 0.13);
        if (it.gold) { G.left += GOLD_TIME; G.golds++; [880, 1175, 1568].forEach(function (f, i) { blip(f, f, 0.14, 0.09, 'triangle', i * 0.07); }); }
        pop(at, name + '! +' + pts, it.gold ? 'gold' : ''); say(it.gold ? 'Golden bubble: ' + GOLD_TIME + ' more seconds' : name + '!');
        if (G.combo % 8 === 0) { G.magnet = 3; shout('Magnet!'); blip(300, 1400, 0.4, 0.12, 'sawtooth'); } else if (G.combo % 3 === 0 && mult <= 5 && G.combo <= 12) shout('Combo x' + mult);
        stats();
      }
      function missed(it) { // it bounces off the floor once and is gone
        var p = it.g.position.clone(), dx = Math.abs(p.x - G.x), bomb = it.t === 'bomb'; take(it);
        if (bomb) { burst(p, 16, [0x24222c, 0xff7a3d, 0xffd23f]); blip(120, 50, 0.2, 0.08, 'sawtooth'); if (dx < 48) { G.score += 20; pop(p, 'Dodged! +20', 'gold'); stats(); } return; }
        it.spin.position.copy(p); env.world.add(it.spin); env.bits.push({ m: it.spin, v: [(p.x < G.x ? -1 : 1) * (30 + Math.random() * 40), 85, 30], t: 0, part: true });
        burst(p, 7, [0xffffff, 0xd9c8ff]); blip(210, 120, 0.1, 0.05); if (dx < 44) { pop(p, 'So close!', 'bad'); }
      }
      function halo(p, color) { var m = new env.T.Mesh(env.haloGeo, new env.T.MeshBasicMaterial({ color: color, transparent: true, depthTest: false, side: env.T.DoubleSide })); m.position.copy(p); m.renderOrder = 7; env.world.add(m); env.bits.push({ m: m, t: 0, halo: true }); }
      function partName(o) { return o.t === 'neck' ? 'neck' : SETS[o.t][o.kind].name; }
      function throwOff(n) { env.pet.remove(n.g); n.g.position.set(G.x + n.o.p[0], CART + n.o.p[1], n.o.p[2]); env.world.add(n.g); env.bits.push({ m: n.g, v: [(n.o.p[0] >= 0 ? 1 : -1) * 70, 120, 40], t: 0, part: true }); env.nodes.delete(n.o.id); }
      function burst(p, n, colors) {
        for (var i = 0; i < n; i++) { var m = new env.T.Mesh(env.ballGeo, new env.T.MeshBasicMaterial({ color: colors[i % colors.length], transparent: true })), a = Math.random() * TAU, s = 25 + Math.random() * 50; m.scale.setScalar(1 + Math.random() * 1.4); m.position.copy(p); env.world.add(m); env.bits.push({ m: m, v: [Math.cos(a) * s, 20 + Math.sin(a) * s, Math.random() * 40], t: 0, k: m.scale.x }); }
      }
      function flyBits(dt) {
        for (var i = env.bits.length - 1; i >= 0; i--) { var b = env.bits[i]; b.t += dt; if (b.halo) { b.m.scale.setScalar(12 + b.t * 95); b.m.material.opacity = Math.max(0, 0.9 - b.t * 2.2); if (b.t > 0.42) { env.world.remove(b.m); b.m.material.dispose(); env.bits.splice(i, 1); } continue; } b.v[1] -= 190 * dt; b.m.position.x += b.v[0] * dt; b.m.position.y += b.v[1] * dt; b.m.position.z += b.v[2] * dt; if (b.part) b.m.rotation.z += dt * 7; else { b.m.material.opacity = Math.max(0, 1 - b.t * 1.4); } if (b.t > (b.part ? 1.6 : 0.8)) { env.world.remove(b.m); if (!b.part) b.m.material.dispose(); env.bits.splice(i, 1); } }
      }

      // ---- heads-up display ----
      function hud() {
        var S = {}, b = function (id, label, cls, fn, title) { return (S[id] = h('button', { type: 'button', class: 'mm-btn ' + (cls || ''), title: title || label, onclick: function (e) { e.stopPropagation(); fn(); S[id].blur(); } }, label)); };
        var stat = function (id, label) { S[id] = h('strong', {}, ''); return h('span', { class: 'mm-game-stat mm-game-stat--' + id }, [label + ' ', S[id]]); };
        S.stats = h('div', { class: 'mm-game-stats', 'aria-live': 'off' }, [stat('time', 'Time'), stat('score', 'Score'), stat('weird', 'Weird'), stat('best', 'Best')]);
        S.name = h('span', { 'aria-live': 'polite' }, ''); S.fuse = h('i', {}); S.next = h('div', { class: 'mm-game-next' }, [S.name, h('div', { class: 'mm-game-fuse' }, S.fuse)]);
        S.bar = h('div', { class: 'mm-game-bar' }, [b('spit', 'Spit out', '', spit, 'Take back the last catch (S)'), b('stop', 'Finish', 'mm-btn--green', finish, 'Stop here and keep this monster')]);
        S.title = h('h2', { class: 'mm-game-title' }, ''); S.text = h('p', { class: 'mm-game-text' }, ''); S.acts = h('div', { class: 'mm-game-acts' });
        S.picks = h('div', { class: 'mm-game-picks' }, [picker('Speed', 'speed', SPEEDS.map(function (l) { return l.name; })), picker('Colors', 'pal', PALETTES.map(function (l) { return l.name; }))]);
        S.card = h('div', { class: 'mm-game-card', role: 'dialog', 'aria-label': 'Monster Mixer' }, [S.title, S.text, S.picks, S.acts]);
        S.root = h('div', { class: 'mm-game', 'data-phase': 'idle' }, [S.stats, S.next, S.bar, S.card]);
        env.container.parentNode.appendChild(S.root); env.container.parentNode.appendChild(soundButton()); env.hud = S;
      }
      // Words that fly: over the catch, and big ones across the screen.
      function word(cls, text) { var d = h('div', { class: cls, 'aria-hidden': 'true' }, text); d.addEventListener('animationend', function () { d.remove(); }); env.hud.root.appendChild(d); return d; }
      function shout(text) { [].forEach.call(env.hud.root.querySelectorAll('.mm-game-shout'), function (d) { d.remove(); }); word('mm-game-shout', text); }
      function pop(p, text, kind) { var old = env.hud.root.querySelectorAll('.mm-game-pop'); if (old.length > 2) old[0].remove(); var v = new env.T.Vector3(p.x, p.y + 12, 0).project(env.camera), d = word('mm-game-pop' + (kind ? ' is-' + kind : ''), text); d.style.left = clamp((v.x + 1) * 50, 18, 82) + '%'; d.style.top = clamp((1 - v.y) * 50, 16, 80) + '%'; }
      function soundButton() {
        var b = h('button', { type: 'button', class: 'mm-game-sound', 'aria-label': 'Sound', onclick: function (e) { e.stopPropagation(); OPT.sound = !OPT.sound; save(MUTE, OPT.sound ? '0' : '1'); show(); blip(520, 780, 0.12, 0.1); b.blur(); } });
        function show() {
          b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="mm-fill" d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/>' + (OPT.sound ? '<path d="M15.2 9.2a4 4 0 0 1 0 5.6M17.8 6.6a7.6 7.6 0 0 1 0 10.8"/>' : '<path d="M15.5 9.5l5 5M20.5 9.5l-5 5"/>') + '</svg>';
          b.title = OPT.sound ? 'Sound is on' : 'Sound is off'; b.setAttribute('aria-pressed', String(OPT.sound));
        }
        show(); return b;
      }
      function speedPic(n) { // falling bubbles: two slow ones or a shower
        var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">', P = n ? [[9, 12, 4], [20, 7, 4], [31, 13, 4], [14, 24, 4], [27, 26, 4]] : [[13, 13, 6], [27, 25, 6]];
        P.forEach(function (p, i) { s += '<path d="M' + p[0] + ' ' + (p[1] - p[2] - 1) + 'v-' + (n ? 5 : 3) + '" stroke="#b79cf5" stroke-width="1.6" stroke-linecap="round"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[2] + '" fill="' + ['#ff7eb6', '#6fdcc6', '#ffd84d', '#4fb2ff', '#9b7bff'][i] + '"/>'; });
        return s + '<rect x="11" y="34" width="18" height="3.4" rx="1.7" fill="#ffc83d"/></svg>';
      }
      function palettePic(l) { // a little one-eyed monster in the set's colours
        var c = l.c; return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><path d="M12 13L8 4M28 13l4-9" stroke="' + c[2] + '" stroke-width="3.4" stroke-linecap="round"/><path d="M8 26l-5-7M32 26l5-7" stroke="' + c[3] + '" stroke-width="4" stroke-linecap="round"/><ellipse cx="14" cy="36" rx="5" ry="3" fill="' + c[4] + '"/><ellipse cx="26" cy="36" rx="5" ry="3" fill="' + c[4] + '"/><rect x="7" y="9" width="26" height="27" rx="12" fill="' + c[0] + '"/><ellipse cx="20" cy="29" rx="7" ry="5.4" fill="' + c[1] + '"/><circle cx="20" cy="17" r="5.4" fill="#fff"/><circle cx="20.6" cy="17.4" r="2.6" fill="#24222c"/></svg>';
      }
      function picker(title, key, names) {
        var btns = names.map(function (n, i) {
          var pic = h('span', { class: 'mm-pick-pic', style: 'background-image:url("data:image/svg+xml,' + encodeURIComponent(key === 'speed' ? speedPic(i) : palettePic(PALETTES[i])) + '")' });
          return h('button', { type: 'button', class: 'mm-pick', 'aria-pressed': String(OPT[key] === i), onclick: function (e) { e.stopPropagation(); OPT[key] = i; btns.forEach(function (b, j) { b.setAttribute('aria-pressed', String(j === i)); }); blip(500, 640, 0.07, 0.06); if (key === 'pal' && G.phase === 'idle' && env.show) { env.show.pal = i; paint(env.show); } } }, [pic, h('span', {}, n), h('i', {})]);
        });
        return h('div', { class: 'mm-pick-group', role: 'group', 'aria-label': title }, [h('strong', {}, title), h('div', { class: 'mm-pick-row' }, btns)]);
      }
      function card(title, text, acts, picks) {
        var S = env.hud; S.picks.hidden = !picks; S.title.textContent = title; S.text.textContent = text; S.acts.innerHTML = '';
        acts.forEach(function (a) { S.acts.appendChild(h('button', { type: 'button', class: a[2] === 'mm-print-btn' ? a[2] : 'mm-btn ' + (a[2] || ''), onclick: function (e) { e.stopPropagation(); a[1](); } }, a[0])); }); S.card.hidden = false;
      }
      function phase(p) { G.phase = p; if (env.hud) env.hud.root.setAttribute('data-phase', p); document.body.classList.toggle('mm-playing', p === 'play'); }
      function say(s) { G.said = s; G.saidAt = G.t; }
      function countParts(M) { return 1 + M.heads.length + M.heads.filter(function (q) { return q.top; }).length + (M.top ? 1 : 0) + M.arms.L.length + M.arms.R.length + (M.legs.L ? 2 : 0) + (M.tail ? 1 : 0) + (M.back ? 1 : 0); }
      function stats() {
        var S = env.hud, w = weirdness(G.M); S.score.textContent = String(G.score); S.weird.textContent = w + '%'; S.best.textContent = String(+read(BEST) || 0);
        S.spit.textContent = 'Spit out (' + G.spits + ')'; S.spit.disabled = !G.undo || !G.spits;
      }

      // ---- round ----
      function idle() { phase('idle'); clear(); G.x = 0; G.idleNext = 0; card('Monster Mixer', 'Skid under the parts you want before they hit the floor. They grow on the side they land on. Quick catches build a combo, golden bubbles add time, bombs knock a part off.', [['Start mixing', start, 'mm-btn--solid']], true); }
      function clear() { (G.items || []).slice().forEach(take); G.items = []; G.queue = []; G.coming = []; G.spin = null; G.magnet = 0; G.event = ''; G.hop = G.hopV = G.squash = G.squashV = G.tilt = G.tiltV = G.punch = 0; G.v = G.face = 0; G.nextSpin = G.t + 3; env.pet.scale.set(1, 1, 1); wall(); }
      function start() {
        clear(); G.speed = OPT.speed; G.rnd = rng(seedNow()); G.M = newMonster(G.rnd, OPT.pal); G.x = G.want = 0; G.bag = []; G.count = 0; G.caught = 0; G.score = 0; G.golds = 0; G.combo = 0; G.comboLeft = 0; G.beat = 0; G.beatAt = 0; G.spits = SPITS; G.undo = null; G.left = G.total = SPEEDS[G.speed].time; G.wait = 0.3; G.saved = ''; G.plan = plan(G.total); shellsOf(bombItem());
        env.pet.rotation.y = 0; showMonster(G.M); phase('play'); env.hud.card.hidden = true; shout('Catch!'); say('Your body: ' + BODIES[G.M.body.k].name); stats(); blip(420, 840, 0.18, 0.12);
      }
      function more() { clear(); G.left = G.total = MORE_TIME; G.wait = 0.3; G.combo = 0; G.plan = plan(MORE_TIME); env.pet.rotation.y = 0; phase('play'); env.hud.card.hidden = true; shout('Go!'); say('Twenty more seconds'); stats(); }
      // Things happen at set times: a shower of parts, a round of bombs, and a rush at the end.
      function plan(total) { return [{ at: total * 0.74, kind: 'shower', len: 5, text: 'Part shower!' }, { at: total * 0.45, kind: 'bombs', len: 4.5, text: 'Bomb alert!' }, { at: 10, kind: 'rush', len: 99, text: 'Final rush!' }].filter(function (e) { return total > 30 || e.kind !== 'bombs'; }); }
      function shellsOf(it) { it.list.forEach(shellGeo); }
      function wall() { if (env.wall) env.wall.material.color.set({ shower: '#2b6fb0', bombs: '#8f2350', rush: '#a8472a' }[G.event] || '#4b3391'); }
      function events(dt) {
        var e = G.plan[0]; if (e && G.left <= e.at) { G.plan.shift(); G.event = e.kind; G.eventLeft = e.len; shout(e.text); wall(); blip(e.kind === 'bombs' ? 220 : 440, e.kind === 'bombs' ? 160 : 880, 0.35, 0.12, 'square'); }
        if (G.event && (G.eventLeft -= dt) <= 0) { G.event = ''; wall(); }
      }
      function beat() { // a quiet bass line that speeds up
        if (G.t < G.beatAt) return; G.beatAt = G.t + 0.23 / pace(); var n = [98, 0, 98, 117, 0, 98, 147, 131][G.beat++ % 8] * (Math.floor(G.beat / 32) % 2 ? 1.122 : 1); if (n) blip(n, n * 0.98, 0.13, 0.05, 'triangle'); if (G.beat % 4 === 1) blip(110, 45, 0.09, 0.07);
      }
      function spit() { if (G.phase !== 'play' || !G.undo || !G.spits) return; G.M = G.undo; G.undo = null; G.spits--; G.combo = 0; showMonster(G.M, 'body'); burst(env.cart.position.clone().setY(60), 10, [0xb7f34a, 0x6dbb3c]); blip(300, 90, 0.25, 0.14, 'square'); say('Ptooey!'); stats(); }
      function finish() {
        if (G.phase !== 'play') return; clear(); env.ring.visible = false; phase('result'); env.pet.rotation.y = 0;
        var w = weirdness(G.M), old = +read(BEST) || 0, total = G.score + w * 5; if (total > old) save(BEST, total);
        var M = copy(G.M), key = JSON.stringify(M), name = monsterName(M);
        if (key !== G.saved) { G.saved = key; shuffles = 0; myMonster = M; plaqueName = cleanName(name); if (ui.nameInput) ui.nameInput.value = plaqueName; fileName(name); ui.api.lockModel(false); ui.api.rebuild(); }
        [523, 659, 784, 1046].forEach(function (f, i) { blip(f, f * 1.01, 0.22, 0.12, 'triangle', i * 0.11); });
        card(name + ' ' + monsterTitle(M), (total > old && old ? 'New best score: ' : 'Score: ') + total + '. Weirdness ' + w + '%, ' + countParts(M) + ' parts, one of a kind. Print it now, or pick its base, colors and name first.',
          [['Print', ui.api.print, 'mm-print-btn'], ['Edit monster', function () { document.getElementById('mm-tab-model').click(); }], ['Keep mixing', more], ['New monster', idle]]);
      }

      function fileName(n) { var f = document.getElementById('mm-file-name'); if (f && n) f.value = n; } // the download is named after the monster

      // ---- input: the cart follows the mouse, a finger dragged anywhere, or the arrow keys ----
      var KEY = { left: false, right: false };
      function bindInput() {
        var el = env.renderer.domElement, last = null;
        function playing() { return G.phase === 'play' && onPlayTab(); }
        el.addEventListener('pointerdown', function (e) { if (playing()) { last = e.clientX; if (e.pointerType === 'mouse') follow(e); else { G.keys = false; G.want = G.x; } } });
        window.addEventListener('pointermove', function (e) {
          if (!playing()) return;
          if (e.pointerType === 'mouse') { if (e.target === el || last !== null) follow(e); } else if (last !== null) { G.want = clamp(G.want + (e.clientX - last) / env.pxPerMm * 1.5, -env.half, env.half); last = e.clientX; }
        });
        ['pointerup', 'pointercancel'].forEach(function (n) { window.addEventListener(n, function () { last = null; }); });
        function follow(e) { var b = el.getBoundingClientRect(); G.keys = false; G.want = clamp((e.clientX - b.left - b.width / 2) / env.pxPerMm, -env.half, env.half); }
        function key(down) {
          return function (e) {
            var k = e.key.toLowerCase(), left = k === 'arrowleft' || k === 'a', right = k === 'arrowright' || k === 'd'; if (!down) { if (left) KEY.left = false; if (right) KEY.right = false; return; }
            if (!playing() || /INPUT|SELECT|TEXTAREA/.test((e.target || {}).tagName || '') || document.getElementById('mm-consent')) return;
            if (left) KEY.left = true; else if (right) KEY.right = true; else if (k === 's') { if (!e.repeat) spit(); } else return; if (left || right) G.keys = true; e.preventDefault();
          };
        }
        window.addEventListener('keydown', key(true)); window.addEventListener('keyup', key(false)); window.addEventListener('blur', function () { KEY.left = KEY.right = false; });
      }
      function onPlayTab() { var b = document.getElementById('mm-body-play'); return !!b && !b.hidden; }

      // ---- camera and light ----
      function frameGame() {
        var c = env.camera, w = env.container.clientWidth || 600, hh = env.container.clientHeight || 450, k = 2 * Math.tan(c.fov * Math.PI / 360), S = env.hud, d, y, x;
        if (G.phase === 'play') {
          if (c.view && c.view.enabled) c.clearViewOffset();
          var low = Math.min(0.2, 70 / hh), top = Math.min(0.2, 84 / hh), fit = 1 - low - top * 0.75, span = Math.max((PIPE_Y + 8) / fit, 158 / (w / hh)); d = span / k; env.pipeY = span * fit - 8; y = span * (0.5 - low);
          env.pxPerMm = hh / span; var wide = w / env.pxPerMm; env.lanes = clamp(Math.floor((wide - 8) / 30), 4, LANES); env.gap = Math.min(46, (wide - 8) / env.lanes); env.half = Math.min((env.lanes - 1) / 2 * env.gap + 8, wide / 2 - 22); d *= 1 - 0.035 * G.punch;
          c.position.set(0, y + d * 0.1, d); c.lookAt(0, y, 0); x = G.shake > 0 ? Math.sin(G.t * 70) * G.shake * 2.4 : 0; c.position.x += x;
        } else {
          var h0 = Math.max(70, env.tall || 80), cardH = S.card.hidden ? 0 : (S.card.offsetHeight + 18) / hh, free = Math.max(0.22, 1 - cardH - 0.03); d = Math.max((h0 + 26) / (free * k), (env.wide + 16) / (w / hh * k)); y = (CART + h0) / 2; env.pipeY = Math.max(PIPE_Y, h0 + 60);
          c.position.set(0, y + d * 0.13, d); c.lookAt(0, y, 0); c.setViewOffset(w, hh, 0, hh * cardH / 2, w, hh); env.lanes = LANES; env.gap = 46;
        }
        env.pipes.forEach(function (p, i) { p.visible = i < env.lanes; p.position.set(laneX(i), env.pipeY, 0); });
        env.controls.target.set(0, y, 0);
      }
      function frameModel() { // the finished figure on the Edit tab
        env.camera.clearViewOffset(); var T = env.T, b = new T.Box3().setFromObject(env.modelGroup); if (b.isEmpty()) return false; var m = b.getCenter(new T.Vector3()), v = b.getSize(new T.Vector3()), k = 2 * Math.tan(env.camera.fov * Math.PI / 360), w = env.container.clientWidth / Math.max(1, env.container.clientHeight), d = Math.max(v.y * 1.3, v.x * 1.25 / w) / k + v.z / 2;
        env.camera.position.set(m.x + d * 0.3, m.y + d * 0.36, m.z + d * 0.88); env.controls.target.copy(m); env.controls.update(); return true;
      }
      function light(on) {
        var e = env; if (on === env.lit && !on) return;
        if (on) {
          if (!e.renderer.shadowMap.enabled) { e.renderer.shadowMap.enabled = true; e.scene.traverse(function (o) { if (o.material) [].concat(o.material).forEach(function (m) { m.needsUpdate = true; }); }); }
          e.key.castShadow = true; e.key.intensity = 0.55; e.hemi.intensity = 0.42; e.key.position.set(50, 190, 130); e.key.target.position.set(0, 40, 0); e.key.target.updateMatrixWorld();
        } else { e.key.position.set(85, 165, 125); e.key.target.position.set(0, 0, 0); e.key.target.updateMatrixWorld(); e.key.castShadow = false; e.key.intensity = 0; e.hemi.intensity = 0.65; }
        env.lit = on;
      }

      // ---- every frame ----
      function onFrame() {
        if (!env || EMBED) { if (env) env.world.visible = false; return true; }
        var now = performance.now(), dt = env.last ? Math.min(0.05, (now - env.last) / 1000) : 0; env.last = now; step(dt); return true;
      }
      function step(dt) {
        var on = onPlayTab(), play = G.phase === 'play' && on;
        env.hud.root.hidden = !on; env.world.visible = on; env.modelGroup.visible = !on; env.controls.enabled = !on;
        document.body.classList.toggle('mm-playing', play); document.body.classList.toggle('mm-game-full', on);
        var marks = env.scene.getObjectByName('print-marks'); if (marks) marks.visible = !on;
        if (on || env.lit) light(on);
        if (!on) { if (env.wasOn !== false || env.unframed) env.unframed = !frameModel(); env.wasOn = false; return; }
        env.wasOn = true; G.t += dt; if (G.shake) G.shake = Math.max(0, G.shake - dt * 2.5);
        flyBits(dt);
        env.bubbles.forEach(function (b, i) { b.position.y += dt * (6 + i % 5); if (b.position.y > 50) b.position.y = 9; }); env.needles.forEach(function (n, i) { n.rotation.z = Math.sin(G.t * (2 + i)) * 0.9; });
        env.pipes.forEach(function (p) { p.pop = Math.max(0, (p.pop || 0) - dt * 4); p.scale.set(1 + p.pop * 0.22, 1 - p.pop * 0.06, 1 + p.pop * 0.18); });
        if (play) playFrame(dt); else restFrame(dt);
        frameGame();
      }
      function restFrame(dt) { // start screen: a new random monster every few seconds. Result: the finished one dances and turns
        env.cart.position.x = 0; env.cart.rotation.z = 0; env.pet.rotation.y += dt * (G.phase === 'idle' ? 0.5 : 0.75);
        if (G.phase === 'idle' && G.t > G.idleNext) {
          if (!G.soon) { var r = rng(seedNow()), M = randomMonster(seedNow(), 9 + Math.floor(r() * 9), OPT.pal), A = layout(M); G.soon = { M: M, q: [{ ready: 0, list: [].concat.apply([], A.nodes.map(function (n) { return n.list; })) }] }; }
          if (!prepare(G.soon.q)) { G.soon.M.pal = OPT.pal; showMonster(G.soon.M); G.soon = null; G.idleNext = G.t + 4; env.pet.rotation.y = -0.6; }
        }
        animate(dt, 0, G.phase === 'result' ? 1 : 0.25);
      }
      // The cart skids: it is pulled towards the pointer like on ice and overshoots, the arrow keys only push, and it bounces off the ends.
      function slide(dt) {
        var half = env.half || 80, push = clamp(half * 11.5, 700, 1700), dir = (KEY.right ? 1 : 0) - (KEY.left ? 1 : 0), a = G.keys ? dir * 950 - G.v * (dir ? 2 : 2.4) : clamp((G.want - G.x) * 46, -push, push) - G.v * 6.4, x0 = G.x;
        G.v = clamp(G.v + a * dt, -420, 420); G.x += G.v * dt; if (G.keys) G.want = G.x;
        if (Math.abs(G.x) > half) { var side = G.x > 0 ? 1 : -1; G.x = side * half; if (G.v * side > 60) { blip(130, 70, 0.12, 0.12, 'square'); burst(new env.T.Vector3(G.x + side * 24, 6, 6), 8, [0xffd23f, 0xffffff]); G.hopV = Math.max(G.hopV, 40); } G.v *= -0.5; }
        if (Math.abs(G.v) > 130 && a * G.v < 0 && G.t > (G.dustAt || 0)) { G.dustAt = G.t + 0.07; burst(new env.T.Vector3(G.x + (G.v > 0 ? 18 : -18), 3, 14), 2, [0xe8dcff, 0xffe27a]); }
        if (G.magnet > 0 && G.t > (G.starAt || 0)) { G.starAt = G.t + 0.06; burst(new env.T.Vector3(G.x + Math.random() * 40 - 20, 12 + Math.random() * 70, 10), 1, [0xffd23f, 0xff7eb6, 0x59d8ff]); }
        // the monster is loose on it: it leans against the push, hops and squashes when it lands
        var real = dt ? clamp((G.v - (G.v1 || 0)) / dt, -2600, 2600) : 0; G.v1 = G.v; G.tiltV += (real * 0.016 - G.tilt * 95 - G.tiltV * 6.5) * dt; G.tilt = clamp(G.tilt + G.tiltV * dt, -0.4, 0.4);
        if (G.hopV || G.hop > 0) { G.hop += G.hopV * dt; G.hopV -= 420 * dt; if (G.hop <= 0) { G.squashV += Math.min(4, -G.hopV * 0.035); G.hop = G.hopV = 0; } }
        G.squashV += (-G.squash * 240 - G.squashV * 13) * dt; G.squash = clamp(G.squash + G.squashV * dt, -0.16, 0.24);
        env.cart.position.x = G.x; env.cart.rotation.z = -G.tilt * 0.16; env.wheels.forEach(function (w) { w.rotation.y -= (G.x - x0) / 3; });
      }
      function playFrame(dt) {
        var S = env.hud, L = SPEEDS[G.speed], i, it, c;
        G.left -= dt; G.punch = Math.max(0, G.punch - dt * 5); G.magnet = Math.max(0, G.magnet - dt); if (G.combo && (G.comboLeft -= dt) <= 0) G.combo = 0;
        slide(dt); turning(dt); animate(dt, G.tilt, 0); events(dt); beat();
        if (G.queue.length < 4) queueUp(); prepare(G.queue);
        if ((G.wait -= dt) <= 0 && G.left > 1 && env.lanes) {
          c = G.event === 'shower' ? 0 : G.event === 'bombs' ? 0.5 : G.count > 7 ? L.bomb : 0;
          if (G.rnd() < c) release(bombItem()); else if (G.queue[0].ready >= G.queue[0].list.length) release(G.queue.shift()); else G.wait = 0;
          if (G.wait <= 0 && G.coming.length && G.coming[G.coming.length - 1].wait === 0.3) G.wait = L.every * (0.75 + G.rnd() * 0.5) / pace() * (G.event === 'shower' ? 0.55 : G.event === 'bombs' ? 0.75 : 1);
        }
        for (i = G.coming.length - 1; i >= 0; i--) { c = G.coming[i]; c.wait -= dt; env.pipes[c.lane].position.x += Math.sin(G.t * 75) * 1.3; if (c.wait <= 0) { G.coming.splice(i, 1); drop(c.it, Math.min(c.lane, env.lanes - 1)); } }
        var aim = null;
        for (i = G.items.length - 1; i >= 0; i--) {
          it = G.items[i]; var p = it.g.position, y0 = goal(it), age = G.t - it.t0, bomb = it.t === 'bomb'; it.v *= 1 + 0.22 * dt; p.y -= it.v * dt; if (it.drift) p.x = it.x0 + Math.sin(age * 3.4) * it.drift;
          if (G.magnet > 0 && !bomb && Math.abs(p.x - G.x) < 75) it.x0 += clamp(G.x - it.x0, -95 * dt, 95 * dt); if (!it.drift) p.x = it.x0;
          it.spin.rotation.y = age * (bomb ? 3 : 1.8); it.spin.rotation.z = Math.sin(age * 4) * 0.22; it.spot.position.x = p.x; it.spot.scale.setScalar(5 + 11 * clamp(1 - p.y / env.pipeY, 0, 1)); it.spot.material.opacity = 0.12 + 0.4 * clamp(1 - p.y / env.pipeY, 0, 1);
          var dx = Math.abs(p.x - G.x), low = p.y - it.r * 0.5;
          if (dx < (bomb ? 17 : 14 + env.lanes) && low < y0 && low > y0 - 26) { caught(it); continue; }
          if (!bomb && dx < 34 && low > y0 && (!aim || p.y < aim.g.position.y)) aim = it;
          if (p.y < it.r * 0.6) missed(it);
        }
        env.ring.visible = !!aim; if (aim) ringAt(aim);
        var left = Math.max(0, G.left); S.time.textContent = Math.ceil(left) + ' s'; S.fuse.style.transform = 'scaleX(' + Math.min(1, left / G.total).toFixed(3) + ')'; S.next.classList.toggle('is-late', left < 10); S.name.textContent = G.t - G.saidAt < 1 ? G.said : aim ? KIND_NAME[aim.t] + (aim.t === 'arm' || aim.t === 'head' || aim.t === 'leg' ? [' on the left', ' in the middle', ' on the right'][sideOf(aim) + 1] : '') : G.combo > 1 ? G.combo + ' in a row' : 'Slide to catch';
        if (left < 5.5 && Math.ceil(left) !== G.tick) { G.tick = Math.ceil(left); blip(880, 860, 0.06, 0.08, 'square'); }
        if (G.left <= 0) finish();
      }
      function ringAt(it) { // shows where the part under way would grow
        var A = env.shape, s = sideOf(it), y = A.by + A.h * 0.6, x = 0, t = it.t; if (t === 'arm') x = s * A.w; else if (t === 'leg') { x = s * 9; y = 3; } else if (t === 'tail') { y = A.by + 9; } else if (t === 'back') { y = A.by + A.h * 0.6; } else if (t === 'head') { x = G.M.heads.length ? s * 16 : 0; y = A.by + A.h + 8; } else { var hd = nearestHead(G.M, s); x = hd && G.M.heads.length > 1 ? hd.at * 13 : 0; y = A.by + A.h + (hd ? t === 'top' ? 26 : 14 : 0); }
        env.ring.position.set(G.x + x, CART + y, 26); env.ring.scale.setScalar(1 + Math.sin(G.t * 9) * 0.14);
      }

      // ---- the finished model, built in the background ----
      var SAMPLE = randomMonster(8, 13, 2), myMonster = null, plaqueName = 'GLORP', partNames = {}, fine = null, rough = null, later = null, seq = 0, shown = { seq: 0, key: '', draft: true }, cache = null, shuffles = 0;
      function wanted(p) { var M = copy(myMonster || SAMPLE); if (p.colors) M.pal = p.colors - 1; M.mix = (M.mix + shuffles * 37) % 120; return { size: p.size, base: p.base, plaque: p.base ? p.plaque : 0, name: plaqueName, monster: M }; }
      function adopt(r) {
        cache = r.entries.map(function (e) {
          var id = e.name.split('_'), t = id[0].replace(/[LR]?-?\d*$/, '').replace(/[LR]$/, ''), side = /^(arm|leg)L/.test(id[0]) ? 'Left ' : /^(arm|leg)R/.test(id[0]) ? 'Right ' : '', n = { name: e.name, color: e.color };
          partNames[e.name] = { base: 'Base', plaque: 'Name plaque', letters: 'Letters', core: 'Inside' }[e.name] || (side ? side + PIECE[t].toLowerCase() : PIECE[t] || e.name) + (id[1] ? ' detail ' + id[1] : '');
          if (e.positions) n.positions = e.positions; else { n.mesh = e.mesh; lazyPositions(n); } return n;
        });
        cache.standing = true; return cache;
      }
      function build(p) {
        var q = wanted(p), key = JSON.stringify(q); if (cache && key === shown.key && !shown.draft) return cache;
        shown = { seq: ++seq, key: key, draft: false }; return adopt(pack(buildMonster(q, false), q, false));
      }
      function got(r) {
        if (r.seq < shown.seq || (r.seq === shown.seq && !shown.draft)) return;
        shown = { seq: r.seq, key: JSON.stringify(r.p), draft: r.draft }; later(adopt(r), r.seq === seq && !r.draft);
      }
      function buildLater(p, api, done) {
        if (!ui) ui = {}; ui.api = api;
        if (!later) { var fail = function () { if (fine || rough) { fine = rough = null; shown.draft = true; api.rebuild(); } }; fine = builder(buildMonster, got, fail); rough = fine && builder(buildMonster, got, fail); }
        later = done; var q = wanted(p), key = JSON.stringify(q); if (!fine || !rough || (key === shown.key && !shown.draft)) return false;
        seq++; rough.ask({ seq: seq, p: JSON.parse(key), draft: true }); fine.ask({ seq: seq, p: JSON.parse(key), draft: false }); return true;
      }

      // ---- the side panel ----
      function mountPlay(box, api) { ui = ui || {}; ui.api = api; api.lockModel(true); }
      function mountEdit(box, api) {
        ui = ui || {}; ui.api = api;
        var inp = h('input', { type: 'text', maxlength: '10', value: plaqueName, spellcheck: 'false', 'aria-label': 'Name of the monster' });
        inp.addEventListener('input', function () { plaqueName = cleanName(inp.value); api.rebuild(); }); ui.nameInput = inp;
        box.appendChild(h('label', { class: 'mm-file-field' }, ['Name on the plaque, up to 10 letters', inp]));
        box.appendChild(h('button', { type: 'button', class: 'mm-btn', onclick: function () { shuffles++; api.rebuild(); } }, 'Shuffle colors'));
      }
      var SVG = { none: '<path d="M10 30h20" stroke-dasharray="2 4"/>', round: '<ellipse cx="20" cy="24" rx="15" ry="6"/><path d="M5 24v4c0 3 7 6 15 6s15-3 15-6v-4"/>', stone: '<path d="M12 18h16l7 6-7 6H12l-7-6zM5 24v4l7 6h16l7-6v-4"/>', gear: '<path d="M17 8h6l1 4 4 2 4-2 3 5-3 3v4l3 3-3 5-4-2-4 2-1 4h-6l-1-4-4-2-4 2-3-5 3-3v-4l-3-3 3-5 4 2 4-2z"/><circle cx="20" cy="22" r="4"/>', plaque: '<rect x="4" y="13" width="32" height="15" rx="3"/><path d="M10 24v-7l5 7v-7M20 24l2.5-7 2.5 7M31 17v7"/>', asis: '<path d="M20 8c5 7 8 11 8 16a8 8 0 0 1-16 0c0-5 3-9 8-16z"/>' };
      function dotsOf(l) { return l.map(function (c, i) { return '<circle cx="' + [12, 28, 20, 11, 29][i] + '" cy="' + [13, 13, 21, 29, 29][i] + '" r="5.6" fill="' + c + '" stroke="none"/>'; }).join(''); }
      window.MM_GENERATOR = {
        code: 'MM-201',
        category: 'GAMES // CREATURES',
        title: 'Monster Mixer',
        fileName: 'Monster',
        defaultColor: PALETTES[2].c[0],
        palette: PALETTES[0].c.concat(PALETTES[1].c.slice(0, 1), '#ffffff', '#24222c').map(function (c, i) { return { name: ['Bubblegum', 'Mint', 'Lemon', 'Grape', 'Sky', 'Slime', 'White', 'Ink'][i], color: c }; }),
        partNames: partNames,
        creaseShading: 40,
        sculpt: false,
        customStage: true,
        minFrame: 90,
        openGroups: ['Size', 'Colors', 'Base', 'Name'],
        extrasTitle: 'Name',
        modelTabLabel: 'Edit monster',
        modelTitle: 'Your monster',
        modelLockedHint: 'Finish a game first',
        hideColorTab: true,
        printButton: true,
        parameters: [
          { group: 'Size', key: 'size', label: 'Print size', unit: '%', min: 70, max: 200, step: 5, value: 100 },
          { group: 'Colors', key: 'colors', label: 'Color set', unit: '', min: 0, max: 4, step: 1, value: 0, dots: true, choices: [{ label: 'As caught', svg: SVG.asis }].concat(PALETTES.map(function (l) { return { label: l.name, svg: dotsOf(l.c) }; })) },
          { group: 'Base', key: 'base', label: 'Base', unit: '', min: 0, max: 3, step: 1, value: 1, dots: true, choices: [{ label: 'None', svg: SVG.none }, { label: 'Round', svg: SVG.round }, { label: 'Stone', svg: SVG.stone }, { label: 'Gear', svg: SVG.gear }] },
          { group: 'Base', key: 'plaque', label: 'Name plaque', unit: '', min: 0, max: 1, step: 1, value: 1, dots: true, showIf: function (p) { return p.base > 0; }, choices: [{ label: 'None', svg: SVG.round }, { label: 'Name', svg: SVG.plaque }] }
        ],
        tabs: EMBED ? [] : [{ id: 'play', label: 'Back to game', hint: 'Catch parts to build a monster', mount: mountPlay }],
        tabsFirst: !EMBED,
        coloredTabs: ['play', 'model'],
        mount: mountEdit,
        embedState: {
          get: function () { return { monster: myMonster, name: plaqueName, shuffles: shuffles }; },
          set: function (s) { if (!s) return; var m = s.monster && validMonster(s.monster); if (m) myMonster = m; shuffles = Math.abs(Math.floor(+s.shuffles)) || 0; if (typeof s.name === 'string') { plaqueName = cleanName(s.name); if (ui && ui.nameInput) ui.nameInput.value = plaqueName; } }
        },
        onStage: onStage,
        onFrame: onFrame,
        buildLater: buildLater,
        build: build
      };
