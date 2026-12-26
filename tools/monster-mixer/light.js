      // =======================================================================
      // Light and materials of the game (source: tools/monster-mixer/light.js): glossy vinyl lit by soft boxes. The mirror image of the room
      // is drawn once, when the page opens; nothing is loaded.
      // =======================================================================
      function softboxes(T, renderer) { // the room that shines back from every surface
        var s = new T.Scene(), room = new T.Mesh(new T.SphereGeometry(50, 32, 16), new T.MeshBasicMaterial({ side: T.BackSide, vertexColors: true })), P = room.geometry.attributes.position, c = new Float32Array(P.count * 3), i;
        for (i = 0; i < P.count; i++) { var y = P.getY(i) / 50, u = clamp(y * 0.5 + 0.5, 0, 1); c[i * 3] = lerp(0.30, 0.66, u); c[i * 3 + 1] = lerp(0.22, 0.64, u); c[i * 3 + 2] = lerp(0.42, 0.86, u); }
        room.geometry.setAttribute('color', new T.BufferAttribute(c, 3)); s.add(room);
        [[-22, 30, 26, 20, 14, 6.5, 0xffffff], [30, 16, 20, 7, 24, 4.5, 0xfff1dc], [-34, 6, -14, 8, 26, 4, 0xbfd0ff], [20, 26, -28, 18, 8, 5, 0xffd9f2], [0, 46, 0, 24, 24, 2.4, 0xffffff]].forEach(function (q) {
          var m = new T.Mesh(new T.PlaneGeometry(q[3], q[4]), new T.MeshBasicMaterial({ color: new T.Color(q[6]).multiplyScalar(q[5]), side: T.DoubleSide })); m.position.set(q[0], q[1], q[2]); m.lookAt(0, 0, 0); s.add(m);
        });
        var gen = new T.PMREMGenerator(renderer), r = gen.fromScene(s, 0.02).texture; gen.dispose(); return r;
      }
      function vinyl(T, env, color, o) { return new T.MeshPhysicalMaterial(Object.assign({ color: color, vertexColors: true, roughness: 0.5, metalness: 0, clearcoat: 0.55, clearcoatRoughness: 0.22, envMap: env, envMapIntensity: 0.62 }, o)); }
      function linear(T, c) { return new T.Color(c).convertSRGBToLinear(); }
      // A baked or bent mesh for the screen. Dark folds come from its light values.
      function meshGeo(T, m, deep) {
        var g = new T.BufferGeometry(), c = new Float32Array(m.a.length * 3), k = deep === undefined ? 1 : deep; for (var i = 0; i < m.a.length; i++) { var a = lerp(1, Math.pow(m.a[i], 1.25), k); c[i * 3] = Math.pow(a, 0.85); c[i * 3 + 1] = a; c[i * 3 + 2] = Math.pow(a, 0.92); }
        g.setAttribute('position', new T.BufferAttribute(m.p, 3)); g.setAttribute('normal', new T.BufferAttribute(m.n, 3)); g.setAttribute('color', new T.BufferAttribute(c, 3)); g.setIndex(new T.BufferAttribute(m.i, 1)); return g;
      }
