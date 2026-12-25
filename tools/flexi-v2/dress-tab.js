      // =======================================================================
      // Dress Up tab (source: tools/flexi-v2/dress-tab.js): category pills, picture cards, colours.
      // Everything it changes is a normal parameter, so presets, the Workshop and the print check all see it.
      // =======================================================================
      // o: { options: more pictures for the sheet, [[key, params, frame], ...], drawn with want(key, node) wherever the page shows them, wardrobe, colors, looks, extras: colour-only categories, shot(slot): camera frame, sheet: url of the ready-made pictures, picture(params, got): packed model for a picture, base(): params, surprise(), bare() }
      function dressTab(o) {
        var api = null, open = 'looks', nodes = {}, pics = {}, queue = [], waiting = [], shooter = null, sync = function () {};
        function el(tag, cls, text, on) {
          var n = document.createElement(tag);
          if (cls) n.className = cls;
          if (text) n.textContent = text;
          if (tag === 'button') n.type = 'button';
          if (on) n.addEventListener('click', on);
          return n;
        }
        // ---- pictures ----
        // They always show the default animal, so they ship as one sheet (tools/flexi-v2/cards.html draws it with cards() below). Without the
        // sheet, as in the standalone download, each picture is drawn from the real pieces when its card is shown.
        var SIDE = 176, COLS = 8, sheet = null, list = null; // sheet: null until asked for, then 'wait', an image, or false
        function every() { // [key, params, camera frame] in the order of the sheet
          if (list) return list;
          list = o.looks.map(function (l) { return ['look-' + l.label, Object.assign(o.base(), l.values), o.shot('looks')]; });
          o.wardrobe.forEach(function (w) { w.items.forEach(function (it, i) { var v = o.base(); v[w.id] = i; list.push([w.id + i, v, o.shot(w.id)]); }); });
          (o.options || []).forEach(function (q) { list.push([q[0], Object.assign(o.base(), q[1]), q[2]]); });
          list.forEach(function (c) { c[1].size = 100; });
          return list;
        }
        function shoot(r, f, T) { // r: a packed model with welded meshes
          if (!shooter) {
            shooter = { r: new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }), c: new T.OrthographicCamera(-1, 1, 1, -1, 1, 900) };
            shooter.r.setSize(SIDE, SIDE);
          }
          var s = new T.Scene(), l = new T.DirectionalLight(0xffffff, 0.4);
          l.position.set(-40, 80, 90); s.add(l); s.add(new T.HemisphereLight(0xffffff, 0xcfe0f2, 0.78));
          r.entries.forEach(function (e) {
            var g = new T.BufferGeometry(), m;
            g.setAttribute('position', new T.BufferAttribute(e.mesh.position, 3)); g.setAttribute('normal', new T.BufferAttribute(e.mesh.normal, 3)); g.setIndex(new T.BufferAttribute(e.mesh.index, 1));
            m = new T.Mesh(g, new T.MeshStandardMaterial({ color: e.color, roughness: 0.8 }));
            m.position.set(-r.off[0], -r.off[1], -r.off[2]); s.add(m);
          });
          var c = shooter.c, h = f[2] / 2;
          c.left = -h; c.right = h; c.top = h; c.bottom = -h; c.updateProjectionMatrix();
          var z = f[3] === undefined ? 10 : f[3], v = f[4] || [60, 40, 260 - z]; // f: x and y of the middle, height, then optionally its z and the way to the camera
          c.position.set(f[0] + v[0], f[1] + v[1], z + v[2]); c.lookAt(f[0], f[1], z);
          shooter.r.render(s, c);
          s.traverse(function (m) { if (m.geometry) { m.geometry.dispose(); m.material.dispose(); } });
          return shooter.r.domElement;
        }
        function cards(T) { // the whole sheet, in full detail
          var all = every(), n = document.createElement('canvas'), x = n.getContext('2d');
          n.width = COLS * SIDE; n.height = Math.ceil(all.length / COLS) * SIDE;
          all.forEach(function (q, i) { x.drawImage(shoot(o.picture(q[1]), q[2], T), i % COLS * SIDE, Math.floor(i / COLS) * SIDE, SIDE, SIDE); });
          return n;
        }
        function paint(c) {
          var i = every().map(function (q) { return q[0]; }).indexOf(c.key), rows = Math.ceil(every().length / COLS);
          if (pics[c.key]) c.pic.style.backgroundImage = 'url(' + pics[c.key] + ')';
          else if (sheet && sheet.src) {
            c.pic.style.backgroundImage = 'url("' + sheet.src + '")'; c.pic.style.backgroundSize = COLS * 100 + '% ' + rows * 100 + '%';
            c.pic.style.backgroundPosition = i % COLS / (COLS - 1) * 100 + '% ' + (rows > 1 ? Math.floor(i / COLS) / (rows - 1) * 100 : 0) + '%';
          } else if (sheet === false) { queue.push({ key: c.key, pic: c.pic, keep: c.keep, params: every()[i][1], f: every()[i][2] }); if (queue.length === 1) setTimeout(work, 60); }
          else waiting.push(c);
        }
        function want(key, pic, keep) { // keep: shown outside this tab, so opening another category does not call it off
          if (sheet === null) {
            var img = new Image(), done = function (ok) { sheet = ok ? img : false; waiting.splice(0).forEach(paint); };
            sheet = 'wait';
            img.onload = function () { done(img.naturalWidth === COLS * SIDE && img.naturalHeight === Math.ceil(every().length / COLS) * SIDE); }; // another size: an old sheet
            img.onerror = function () { done(false); };
            img.src = o.sheet;
          }
          paint({ key: key, pic: pic, keep: keep });
        }
        function work() {
          var q = queue[0];
          if (!q) return;
          function next() { q.pic.style.backgroundImage = 'url(' + pics[q.key] + ')'; if (queue[0] !== q) return; queue.shift(); if (queue.length) setTimeout(work, 12); }
          if (pics[q.key]) { next(); return; }
          o.picture(q.params, function (r) { try { pics[q.key] = shoot(r, q.f, api.THREE).toDataURL('image/png'); } catch (e) { pics[q.key] = 'data:,'; } next(); });
        }
        // ---- pieces of the panel ----
        function card(label, key, on, pressed) {
          var b = el('button', 'mm-dress-card', '', on), pic = el('i', 'mm-dress-pic');
          b.appendChild(pic); b.appendChild(el('span', '', label));
          b.setAttribute('aria-pressed', 'false');
          b.sync = function () { b.setAttribute('aria-pressed', String(pressed())); };
          want(key, pic);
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
        function kept(q) { return q.keep; }
        function each(root, fn) { Array.prototype.forEach.call(root.querySelectorAll('button'), fn); }
        function draw() {
          var box = nodes.box, w = o.wardrobe.filter(function (x) { return x.id === open; })[0];
          var busy = queue.length; queue = queue.filter(kept); waiting = waiting.filter(kept); box.innerHTML = '';
          if (busy && queue.length) setTimeout(work, 60);
          var grid = el('div', 'mm-dress-grid');
          if (open === 'looks') {
            grid.className += ' mm-dress-grid--big';
            o.looks.forEach(function (l) {
              grid.appendChild(card(l.label, 'look-' + l.label, function () { api.setParams(l.values); },
                function () { return Object.keys(l.values).every(function (k) { return api.params[k] === l.values[k]; }); }));
            });
            box.appendChild(grid);
          } else if (w) {
            w.items.forEach(function (it, i) {
              grid.appendChild(card(it[0], w.id + i, function () {
                var n = {}; n[w.id] = i; if (api.params[w.id] !== i) n[w.id + 'Color'] = n[w.id + 'Trim'] = -1; // a new item starts in its own colours
                api.setParams(n);
              }, function () { return Math.round(api.params[w.id]) === i; }));
            });
            box.appendChild(grid);
            var own = function (k) { return function () { var it = w.items[Math.round(api.params[w.id])]; return o.colorIndex(it[k]); }; };
            nodes.colors = el('div'); nodes.colors.appendChild(dots('Main colour', w.id + 'Color', own(1))); nodes.colors.appendChild(dots('Trim colour', w.id + 'Trim', own(2)));
            box.appendChild(nodes.colors);
          } else {
            o.extras.forEach(function (x) { if (x.id === open) x.colors.forEach(function (c) { box.appendChild(dots(c[0], c[1], function () { return c[2] ? c[2](api.params) : 0; })); }); });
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
          sync: function () { sync(); }, cards: cards, want: want,
          show: function (slot) { if (slot !== open && o.wardrobe.some(function (x) { return x.id === slot; })) { open = slot; draw(); } }
        };
      }
