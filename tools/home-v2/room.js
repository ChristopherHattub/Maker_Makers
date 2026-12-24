      // =======================================================================
      // Home v2 room (source: tools/home-v2/room.js): an oak side table with a woven mat in place of the game table, and small helpers for
      // the things that are only there for show (flowers, light, a photo, books).
      // =======================================================================
      (function () {
        var was = Stage.start;
        Stage.start = function (e) {
          was(e);
          var T = e.THREE, table = e.scene.children[e.scene.children.length - 1];
          table.children.slice().forEach(function (m) { table.remove(m); m.geometry.dispose(); m.material.dispose(); });
          function add(g, c, y, k) { var m = new T.Mesh(g, new T.MeshStandardMaterial({ color: c, roughness: 0.9 })); m.position.y = y; if (k) m.scale.z = k; table.add(m); return m; }
          add(new T.CylinderGeometry(72, 71, 3.4, 128), '#c99a63', -2.4); add(new T.CylinderGeometry(70.4, 64, 5, 128), '#a87a49', -6.6);
          for (var i = -6; i <= 6; i++) add(new T.BoxGeometry(2 * Math.sqrt(71.4 * 71.4 - i * i * 118), 0.06, 0.28), '#b38552', -0.69).position.z = i * 10.86; // planks
          add(new T.CylinderGeometry(54, 54, 0.64, 128), '#eee6d2', -0.34);
          [[52.5, '#9fb795'], [49.6, '#9fb795'], [40, '#ddd0b2'], [30, '#ddd0b2'], [20, '#ddd0b2']].forEach(function (r) { var m = add(new T.TorusGeometry(r[0], 0.5, 8, 128), r[1], -0.06, 0.3); m.rotation.x = Math.PI / 2; });
          for (i = 0; i < 72; i++) { var a = i / 72 * TAU, f = add(new T.BoxGeometry(3.4, 0.3, 0.5), '#eee6d2', -0.5); f.position.x = 55.4 * Math.cos(a); f.position.z = 55.4 * Math.sin(a); f.rotation.y = -a; } // fringe
        };
      })();
      function showOnly(key, make) { // Stage.props with one named thing in it, made again when key changes
        var G = Stage.props();
        if (G.userData.key !== key) {
          G.userData.key = key;
          G.children.slice().forEach(function (c) { G.remove(c); c.traverse(function (m) { if (m.geometry) m.geometry.dispose(); }); });
          make(G, Stage.env().THREE);
        }
        return G;
      }
      function plain(T, g, color, o) { return new T.Mesh(g, new T.MeshStandardMaterial(Object.assign({ color: color, roughness: 0.85 }, o))); }
      // A text box in the Styles tab, kept as params[key]. The words travel with the other settings to the builders, presets and the Workshop.
      function wordsBox(cfg, o) { // o: { key, label, max, value, note, show(params) }
        var tab = cfg.tabs[0], was = tab.mount;
        tab.mount = function (container, api) {
          was(container, api);
          var box = document.createElement('section'), l = document.createElement('label'), i = document.createElement('input'), timer = null;
          box.className = 'mm-dress-sec'; l.className = 'mm-dress-label'; l.textContent = o.label; l.htmlFor = i.id = 'home-' + o.key;
          i.className = 'home-text'; i.type = 'text'; i.maxLength = o.max || 16; i.placeholder = o.placeholder || ''; i.value = api.params[o.key] || '';
          i.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(function () { var v = {}; v[o.key] = i.value; api.setParams(v); }, 250); });
          box.appendChild(l); box.appendChild(i);
          if (o.note) { var n = document.createElement('p'); n.className = 'mm-note'; n.textContent = o.note; box.appendChild(n); }
          container.insertBefore(box, container.children[1] || null);
          setInterval(function () { var v = api.params[o.key] || ''; if (document.activeElement !== i && i.value !== v) i.value = v; box.hidden = !!o.show && !o.show(api.params); }, 400);
        };
        return cfg;
      }
