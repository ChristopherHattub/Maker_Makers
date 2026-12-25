      // =======================================================================
      // Toys v2 playroom (source: tools/toys-v2/playroom.js): a round rug on a wooden floor in place of the game table, and small helpers for
      // the things that are only there for show (rolling marbles, a turning drum, a slope).
      // =======================================================================
      (function () {
        var was = Stage.start;
        Stage.start = function (e) {
          was(e);
          var T = e.THREE, table = e.scene.children[e.scene.children.length - 1];
          table.children.slice().forEach(function (m) { table.remove(m); m.geometry.dispose(); m.material.dispose(); });
          function add(g, c, y) { var m = new T.Mesh(g, new T.MeshStandardMaterial({ color: c, roughness: 0.95 })); m.position.y = y; table.add(m); return m; }
          add(new T.CylinderGeometry(76, 75, 4, 128), '#e3b57c', -3.1); add(new T.CylinderGeometry(74, 68, 5, 128), '#c08f58', -7.4);
          [[64, '#7cc8f7'], [56, '#fffaf0'], [48, '#ffd76a'], [40, '#fffaf0'], [32, '#ff9dbf'], [24, '#fffaf0'], [16, '#a99bf0']].forEach(function (r, i) { add(new T.CylinderGeometry(r[0], r[0], 1, 96), r[1], -0.62 + i * 0.012).material.setValues({ polygonOffset: true, polygonOffsetFactor: -i, polygonOffsetUnits: -8 * i }); });
          for (var i = 0; i < 20; i++) { var a = i / 20 * TAU, b = add(new T.SphereGeometry(2.1, 14, 10), ['#ff6b6b', '#ffd24d', '#4fc38a', '#5b9cf5'][i % 4], -0.3); b.position.x = 65.5 * Math.cos(a); b.position.z = 65.5 * Math.sin(a); b.scale.y = 0.6; } // pompoms
        };
      })();
      // The front view turned by VIEW_YAW degrees, for toys that walk to the right: a page sets it before tabletopPage().
      var VIEW_YAW = 0;
      (function () {
        var was = Stage.frame;
        Stage.frame = function () {
          var r = was.apply(null, arguments), e = Stage.env();
          if (!VIEW_YAW || !e || !Stage.live()) return r;
          var c = e.camera.position, o = e.controls.target, d = c.z - o.z, a = VIEW_YAW * TAU / 360;
          if (Math.abs(c.x - o.x) > 1e-6 || d < 1) return r;
          c.set(o.x + d * Math.sin(a), c.y, o.z + d * Math.cos(a)); e.controls.update();
          return true;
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
      function plain(T, g, color, o) { return new T.Mesh(g, new T.MeshStandardMaterial(Object.assign({ color: color, roughness: 0.7 }, o))); }
      // A text box in the Styles tab, kept as params[key]. The words travel with the other settings to the builders, presets and the Workshop.
      function wordsBox(cfg, o) { // o: { key, label, max, placeholder, note, clean(text), show(params) }
        var tab = cfg.tabs[0], was = tab.mount;
        tab.mount = function (container, api) {
          was(container, api);
          var box = document.createElement('section'), l = document.createElement('label'), i = document.createElement('input'), timer = null;
          box.className = 'mm-dress-sec'; l.className = 'mm-dress-label'; l.textContent = o.label; l.htmlFor = i.id = 'toy-' + o.key;
          i.className = 'toy-text'; i.type = 'text'; i.maxLength = o.max || 16; i.placeholder = o.placeholder || ''; i.spellcheck = false; i.autocomplete = 'off'; i.value = api.params[o.key] || '';
          i.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(function () { var v = {}; v[o.key] = o.clean ? o.clean(i.value) : i.value; api.setParams(v); }, 250); });
          box.appendChild(l); box.appendChild(i);
          if (o.note) { var n = document.createElement('p'); n.className = 'mm-note'; n.textContent = o.note; box.appendChild(n); }
          container.insertBefore(box, container.children[1] || null);
          setInterval(function () { var v = api.params[o.key] || ''; if (document.activeElement !== i && i.value !== v) i.value = v; box.hidden = !!o.show && !o.show(api.params); }, 400);
        };
        return cfg;
      }
