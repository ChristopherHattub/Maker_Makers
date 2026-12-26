      // =======================================================================
      // The lab (source: tools/monster-mixer/lab.js): puts the Blender models of m_lab.py (set.*) together as the stage of the game.
      // =======================================================================
      var LAB = { V: '#8b74dc', Q: '#4b3598', G: '#3f2d85', Y: '#ffbe2e', C: '#fff3d6', D: '#211a3d', R: '#f0483e', T: '#2fae7a', O: '#a8683c', E: '#8dff9a', H: '#ff7eb6', B: '#4fb2ff', S: '#8f98bd', N: '#1b1550', W: '#ffffff', F: '#c9a878' };
      var METAL = { Y: { metalness: 0.55, roughness: 0.3, envMapIntensity: 1.25 }, S: { metalness: 0.6, roughness: 0.3, envMapIntensity: 1.2 }, D: { roughness: 0.4 } }, GLOW = { E: 0.75, N: 0.25 };
      function labMat(k) {
        var L = env.labMats || (env.labMats = {}), T = env.T, c = linear(T, LAB[k]); if (L[k]) return L[k];
        L[k] = vinyl(T, env.room, c, METAL[k]); if (k === 'Q') { L[k].envMapIntensity = 0.4; L[k].roughness = 0.6; } if (GLOW[k]) { L[k].emissive = c.clone(); L[k].emissiveIntensity = GLOW[k]; } return L[k];
      }
      function setPiece(name, to, x, y, z, k, turnY) { // a baked model as a group
        var T = env.T, g = new T.Group(); model(name).forEach(function (s) { var m = new T.Mesh(s.geo || (s.geo = meshGeo(T, s.m)), labMat(s.c)); m.userData.key = s.c; g.add(m); });
        g.position.set(x || 0, y || 0, z || 0); g.scale.setScalar(k || 1); g.rotation.y = turnY || 0; to.add(g); return g;
      }
      function many(name, places) { // the same model at many places, drawn in one go
        var T = env.T, M = new T.Matrix4(); model(name).forEach(function (s) { var m = new T.InstancedMesh(s.geo || (s.geo = meshGeo(T, s.m)), labMat(s.c), places.length); places.forEach(function (p, i) { m.setMatrixAt(i, M.makeTranslation(p[0], p[1], p[2])); }); m.frustumCulled = false; m.receiveShadow = true; env.world.add(m); });
      }
      function shadows(g, cast, take) { g.traverse(function (m) { if (m.isMesh) { m.castShadow = cast; m.receiveShadow = take; } }); return g; }
      function buildLab() {
        var T = env.T, i, places = [], j;
        // floor: glossy tiles, darker towards the wall
        var cv = document.createElement('canvas'); cv.width = cv.height = 256; var c = cv.getContext('2d');
        c.fillStyle = '#2f2169'; c.fillRect(0, 0, 256, 256);
        [[0, 0], [1, 1], [0, 1], [1, 0]].forEach(function (q, n) { var x = q[0] * 128, y = q[1] * 128, g = c.createLinearGradient(x, y, x + 128, y + 128); g.addColorStop(0, n < 2 ? '#4f3a97' : '#5f48ab'); g.addColorStop(1, n < 2 ? '#44318a' : '#543e9e'); c.fillStyle = g; c.fillRect(x + 2, y + 2, 124, 124); c.strokeStyle = 'rgba(255,255,255,0.1)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 4, y + 123); c.lineTo(x + 4, y + 4); c.lineTo(x + 123, y + 4); c.stroke(); });
        var tex = new T.CanvasTexture(cv); tex.encoding = T.sRGBEncoding; tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(14, 15); tex.anisotropy = 8;
        var floor = new T.Mesh(new T.PlaneGeometry(700, 750), new T.MeshStandardMaterial({ map: tex, roughness: 0.42, envMap: env.room, envMapIntensity: 0.35 })); floor.rotation.x = -Math.PI / 2; floor.position.set(0, -0.2, 225); floor.receiveShadow = true; env.world.add(floor);
        // wall
        for (i = -5; i <= 5; i++) for (j = 0; j < 4; j++) places.push([i * 100, j * 120, -150]); many('set.panel', places);
        places = []; for (i = -5; i <= 5; i++) places.push([i * 100, 0, -149]); many('set.skirt', places);
        places = []; for (i = -9; i <= 9; i++) places.push([i * 40, 0, 0]); many('set.rail', places);
        env.windowSet = setPiece('set.window', env.world, -64, 128, -148, 1.05);
        env.gauges = [[62, 150, 1], [98, 118, 0.8]].map(function (q) { return setPiece('set.gauge', env.world, q[0], q[1], -146, q[2]); });
        env.needles = env.gauges.map(function (g) { return setPiece('set.needle', g, 0, 0, 0); });
        env.shelves = [setPiece('set.shelf', env.world, 176, 78, -149, 1.15), setPiece('set.shelf', env.world, -178, 70, -149, 1.15)]; env.shelves[1].scale.x *= -1;
        [[-214, -92, 1.35], [214, -92, 1.35]].forEach(function (q) { setPiece('set.coil', env.world, q[0], 0, q[1], q[2]); });
        // glass jars with something in them
        env.bubbles = []; env.floats = [];
        [[-86, '#5ef2a0', 1, 'item.eye', 0.86], [-124, '#ff8ad0', 0.86, 'head.brain', 0.52], [90, '#59d8ff', 0.95, 'arm.tentacle', 0.6], [128, '#ffd257', 0.8, 'head.skull', 0.5]].forEach(function (q, n) {
          var g = new T.Group(), col = linear(T, q[1]); g.position.set(q[0], 0, -66); g.scale.setScalar(q[2]); env.world.add(g); setPiece('set.jar', g);
          var pet = new T.Group(), P = COLORS.slice(n * 5, n * 5 + 5), key = { 1: P[3], 2: P[1], M: P[3], A: P[4], B: P[2], C: P[0], N: P[1], I: P[4], W: '#ffffff', K: '#24222c', P: '#e8403f' }; model(q[3]).forEach(function (s) { pet.add(new T.Mesh(s.geo || (s.geo = meshGeo(T, s.m)), vinyl(T, env.room, linear(T, key[s.c] || '#ffffff')))); });
          var b = new T.Box3().setFromObject(pet), m = b.getCenter(new T.Vector3()), v = b.getSize(new T.Vector3()), k = 19 / Math.max(v.x, v.z, v.y * 0.62); pet.children.forEach(function (o) { o.position.sub(m); }); pet.scale.setScalar(k); pet.position.y = 33; g.add(pet); env.floats.push(pet);
          var fluid = new T.Mesh(new T.CylinderGeometry(12.6, 12.6, 43, 32), new T.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.3, roughness: 0.2, transparent: true, opacity: 0.4, depthWrite: false })); fluid.position.y = 31; fluid.renderOrder = 1; g.add(fluid);
          var glass = new T.Mesh(new T.CylinderGeometry(13.4, 13.4, 48, 40, 1, true), glassMat('#ffffff', 0.04, 0.5)); glass.position.y = 33; glass.renderOrder = 2; g.add(glass);
          for (var j = 0; j < 6; j++) { var o = new T.Mesh(env.ballGeo, new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.75, roughness: 0.1, envMap: env.room })); o.scale.setScalar(0.8 + j % 3 * 0.6); o.position.set(Math.sin(j * 2.1) * 8.6, 10 + j * 7, 5 + Math.cos(j * 2.1) * 4); g.add(o); env.bubbles.push(o); }
        });
        // pipes and the cart
        env.pipes = []; for (i = 0; i < LANES; i++) env.pipes.push(shadows(setPiece('set.pipe', env.world), false, false));
        env.cart = new T.Group(); env.world.add(env.cart); setPiece('set.cart', env.cart);
        env.wheels = []; [-14, 14].forEach(function (x) { [-14, 14].forEach(function (z) { var w = setPiece('set.wheel', env.cart, x, 2.9, z, 0.78); if (z < 0) w.scale.z = -0.78; env.wheels.push(w); }); });
        shadows(env.cart, true, true);
      }
      // Glass for the screen: clear in the middle, bright round the rim, with the glint of a window.
      function glassMat(c, body, rim, o) {
        var T = env.T; return new T.ShaderMaterial(Object.assign({ transparent: true, depthWrite: false, uniforms: { tint: { value: new T.Color(c) }, body: { value: body }, rim: { value: rim } },
          vertexShader: 'varying vec3 n; varying vec3 v; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); n = normalize(normalMatrix * normal); v = normalize(-p.xyz); gl_Position = projectionMatrix * p; }',
          fragmentShader: 'varying vec3 n; varying vec3 v; uniform vec3 tint; uniform float body; uniform float rim; void main() { vec3 m = normalize(n); float f = pow(1.0 - abs(dot(m, normalize(v))), 2.6), g = smoothstep(0.93, 0.97, dot(m, normalize(vec3(-0.5, 0.62, 0.6)))) + 0.5 * smoothstep(0.985, 0.992, dot(m, normalize(vec3(0.55, -0.5, 0.67)))); gl_FragColor = vec4(mix(tint, vec3(1.0), min(1.0, g + f * 0.35)), clamp(body + rim * f + 0.75 * g, 0.0, 1.0)); }' }, o));
      }
