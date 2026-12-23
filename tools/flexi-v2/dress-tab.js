      // =======================================================================
      // Dress Up tab (source: tools/flexi-v2/dress-tab.js): category pills, picture cards rendered from the real pieces, colours.
      // Everything it changes is a normal parameter, so presets, the Workshop and the print check all see it.
      // =======================================================================
      // o: { wardrobe, colors, looks, extras: colour-only categories, shot(slot): camera frame, picture(params): entries, base(): params, surprise(), bare() }
      function dressTab(o) {
        var api = null, open = 'looks', nodes = {}, pics = {}, queue = [], shooter = null, sync = function () {};
        function el(tag, cls, text, on) {
          var n = document.createElement(tag);
          if (cls) n.className = cls;
          if (text) n.textContent = text;
          if (tag === 'button') n.type = 'button';
          if (on) n.addEventListener('click', on);
          return n;
        }
        // ---- pictures ----
        function shoot(params, f) {
          var T = api.THREE;
          if (!shooter) {
            shooter = { r: new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }), c: new T.OrthographicCamera(-1, 1, 1, -1, 1, 900) };
            shooter.r.setSize(168, 168);
          }
          var s = new T.Scene(), l = new T.DirectionalLight(0xffffff, 0.4);
          l.position.set(-40, 80, 90); s.add(l); s.add(new T.HemisphereLight(0xffffff, 0xcfe0f2, 0.78));
          o.picture(params).forEach(function (e) {
            var g = new T.BufferGeometry(), p = e.tris, ids = new Map(), idx = [], pos = [];
            for (var i = 0; i < p.length; i += 3) { // weld, for smooth shading
              var k = Math.round(p[i] * 500) + ',' + Math.round(p[i + 1] * 500) + ',' + Math.round(p[i + 2] * 500), id = ids.get(k);
              if (id === undefined) { id = pos.length / 3; ids.set(k, id); pos.push(p[i], p[i + 1], p[i + 2]); }
              idx.push(id);
            }
            g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
            s.add(new T.Mesh(g, new T.MeshStandardMaterial({ color: e.color, roughness: 0.8 })));
          });
          var c = shooter.c, h = f[2] / 2;
          c.left = -h; c.right = h; c.top = h; c.bottom = -h; c.updateProjectionMatrix();
          var z = f[3] === undefined ? 10 : f[3], v = f[4] || [60, 40, 260 - z]; // f: x and y of the middle, height, then optionally its z and the way to the camera
          c.position.set(f[0] + v[0], f[1] + v[1], z + v[2]); c.lookAt(f[0], f[1], z);
          shooter.r.render(s, c);
          var url = shooter.r.domElement.toDataURL('image/png');
          s.traverse(function (m) { if (m.geometry) { m.geometry.dispose(); m.material.dispose(); } });
          return url;
        }
        function want(key, img, params, f) {
          if (pics[key]) { img.src = pics[key]; return; }
          queue.push({ key: key, img: img, params: params, f: f });
          if (queue.length === 1) setTimeout(work, 60);
        }
        function work() {
          var q = queue[0];
          if (!q) return;
          if (!pics[q.key]) { try { pics[q.key] = shoot(q.params, q.f); } catch (e) { pics[q.key] = 'data:,'; } }
          q.img.src = pics[q.key];
          queue.shift();
          if (queue.length) setTimeout(work, 12);
        }
        // ---- pieces of the panel ----
        function card(label, key, params, f, on, pressed) {
          var b = el('button', 'mm-dress-card', '', on), img = el('img');
          img.alt = ''; b.appendChild(img); b.appendChild(el('span', '', label));
          b.setAttribute('aria-pressed', 'false');
          b.sync = function () { b.setAttribute('aria-pressed', String(pressed())); };
          want(key, img, params, f);
          return b;
        }
        function dots(title, key, own) {
          var w = el('div', 'mm-dress-colors'), row = el('div', 'mm-dress-dots');
          w.appendChild(el('span', 'mm-dress-label', title));
          o.colors.forEach(function (c, i) {
            var b = el('button', 'mm-dress-dot', '', function () { var v = {}; v[key] = i; api.setParams(v); });
            b.style.background = c[1]; b.title = c[0]; b.setAttribute('aria-label', title + ': ' + c[0]);
            b.sync = function () { var v = api.params[key]; b.setAttribute('aria-pressed', String((v < 0 ? own() : v) === i)); };
            row.appendChild(b);
          });
          w.appendChild(row);
          return w;
        }
        function each(root, fn) { Array.prototype.forEach.call(root.querySelectorAll('button'), fn); }
        function draw() {
          var box = nodes.box, w = o.wardrobe.filter(function (x) { return x.id === open; })[0];
          queue = []; box.innerHTML = '';
          var grid = el('div', 'mm-dress-grid');
          if (open === 'looks') {
            grid.className += ' mm-dress-grid--big';
            o.looks.forEach(function (l) {
              grid.appendChild(card(l.label, 'look-' + l.label, Object.assign(o.base(), l.values), o.shot('looks'), function () { api.setParams(l.values); },
                function () { return Object.keys(l.values).every(function (k) { return api.params[k] === l.values[k]; }); }));
            });
            box.appendChild(grid);
          } else if (w) {
            w.items.forEach(function (it, i) {
              var v = o.base(); v[w.id] = i;
              grid.appendChild(card(it[0], w.id + i, v, o.shot(w.id), function () {
                var n = {}; n[w.id] = i; if (api.params[w.id] !== i) n[w.id + 'Color'] = n[w.id + 'Trim'] = -1; // a new item starts in its own colours
                api.setParams(n);
              }, function () { return Math.round(api.params[w.id]) === i; }));
            });
            box.appendChild(grid);
            var own = function (k) { return function () { var it = w.items[Math.round(api.params[w.id])]; return o.colorIndex(it[k]); }; };
            nodes.colors = el('div'); nodes.colors.appendChild(dots('Main colour', w.id + 'Color', own(1))); nodes.colors.appendChild(dots('Trim colour', w.id + 'Trim', own(2)));
            box.appendChild(nodes.colors);
          } else {
            o.extras.forEach(function (x) { if (x.id === open) x.colors.forEach(function (c) { box.appendChild(dots(c[0], c[1], function () { return 0; })); }); });
          }
          sync();
        }
        sync = function () {
          if (!nodes.box) return;
          each(nodes.pills, function (b) { b.setAttribute('aria-pressed', String(b.name === open)); });
          each(nodes.box, function (b) { if (b.sync) b.sync(); });
          if (nodes.colors) nodes.colors.hidden = o.wardrobe.some(function (x) { return x.id === open; }) && !Math.round(api.params[open]);
        };
        return {
          tab: { id: 'dress', label: 'Dress Up', hint: 'Tap an outfit piece to change it, tap your ' + (o.pet || 'pet') + ' to say hi',
            mount: function (container, a) {
              api = a;
              var top = el('div', 'mm-dress-actions');
              top.appendChild(el('button', 'mm-btn mm-btn--solid', 'Surprise me!', function () { api.setParams(o.surprise()); }));
              top.appendChild(el('button', 'mm-btn', 'Undress', function () { api.setParams(o.bare()); }));
              container.appendChild(top);
              nodes.pills = el('div', 'mm-dress-pills');
              [{ id: 'looks', label: 'Looks' }].concat(o.wardrobe, o.extras).forEach(function (c) {
                var b = el('button', 'mm-dress-pill', c.label, function () { open = c.id; draw(); }); b.name = c.id; nodes.pills.appendChild(b);
              });
              container.appendChild(nodes.pills);
              nodes.box = el('div', 'mm-dress-box'); container.appendChild(nodes.box);
              var foot = el('div', 'mm-dress-actions');
              function toggle(label, get, set) {
                var b = el('button', 'mm-btn', '', function () { set(!get()); show(); });
                function show() { b.textContent = label + (get() ? ': on' : ': off'); b.setAttribute('aria-pressed', String(get())); }
                show(); foot.appendChild(b);
              }
              toggle('Dancing', Pet.dancing, Pet.dancing); toggle('Chirps', Pet.sound, function (v) { Pet.sound(v); if (v) Pet.chirp([1500, 2000]); });
              container.appendChild(foot);
              // the pictures wait until the tab is first opened
              var btn = document.getElementById('mm-tab-dress'), first = true;
              if (btn) btn.addEventListener('click', function () { if (first) { first = false; draw(); } });
              sync();
            } },
          sync: function () { sync(); },
          show: function (slot) { if (slot !== open && o.wardrobe.some(function (x) { return x.id === slot; })) { open = slot; draw(); } }
        };
      }
