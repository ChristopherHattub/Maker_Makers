      // =======================================================================
      // Items tab (source: tools/props/props-tab.js): pick a prop, then its looks, picture cards for its options, and its colours. It takes the
      // place of tools/tabletop-v2/style-tab.js. Pictures: assets/prop-cards/items.webp (one of each prop) and <id>.webp (the options of one prop).
      // =======================================================================
      var SETS = ['All'].concat(ITEMS.map(function (i) { return i.set; }).filter(function (s, i, l) { return l.indexOf(s) === i; }));
      function styleTab(o) {
        var api = null, nodes = {}, drawn = null, set = 'All', SIDE = 176, COLS = 8, sheets = {}, shooter = null, queue = [];
        function el(tag, cls, text, on) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; if (tag === 'button') n.type = 'button'; if (on) n.addEventListener('click', on); return n; }
        function every(id) { // [key, params] of every picture on a sheet, in order
          if (id === 'items') return ITEMS.map(function (it, i) { return [it.id, Object.assign(o.base(), { item: i }), it]; });
          var it = ITEMS[ITEM_AT[id]], base = Object.assign(o.base(), { item: ITEM_AT[id] }), l = it.looks.map(function (k, i) { return ['look' + i, Object.assign({}, base, o.named(it, k[1])), it]; });
          Object.keys(it.pick).forEach(function (k) { it.pick[k][1].forEach(function (_, i) { var v = Object.assign({}, base, o.named(it, (it.cards || {})[k])); v[id + '_' + k] = i; l.push([k + i, v, it]); }); });
          return l;
        }
        function shoot(r, it, T) { // r: a packed model
          if (!shooter) { shooter = { r: new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }), c: new T.OrthographicCamera(-1, 1, 1, -1, 1, 4000) }; shooter.r.setSize(SIDE, SIDE); }
          var s = new T.Scene(), l = new T.DirectionalLight(0xffffff, 0.55), v = it.view || [26, 20], a = v[0] * TAU / 360, b = v[1] * TAU / 360, d = [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)], c = shooter.c;
          l.position.set(-40, 80, 70); s.add(l); s.add(new T.HemisphereLight(0xffffff, 0xd9c2a4, 0.68));
          c.position.set(d[0] * 1500, d[1] * 1500, d[2] * 1500); c.lookAt(0, 0, 0); c.updateMatrixWorld();
          var lo = [1e9, 1e9], hi = [-1e9, -1e9], inv = c.matrixWorldInverse, q = new T.Vector3();
          r.entries.forEach(function (e) {
            var g = new T.BufferGeometry(), p = e.mesh.position, i;
            g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(e.mesh.normal, 3)); g.setIndex(new T.BufferAttribute(e.mesh.index, 1));
            s.add(new T.Mesh(g, new T.MeshStandardMaterial({ color: e.color, roughness: 0.75 })));
            for (i = 0; i < p.length; i += 9) { q.set(p[i], p[i + 1], p[i + 2]).applyMatrix4(inv); lo[0] = Math.min(lo[0], q.x); hi[0] = Math.max(hi[0], q.x); lo[1] = Math.min(lo[1], q.y); hi[1] = Math.max(hi[1], q.y); }
          });
          var h = Math.max(hi[0] - lo[0], hi[1] - lo[1], 1) * 0.54, x = (lo[0] + hi[0]) / 2, y = (lo[1] + hi[1]) / 2;
          c.left = x - h; c.right = x + h; c.top = y + h; c.bottom = y - h; c.updateProjectionMatrix();
          shooter.r.render(s, c);
          s.traverse(function (m) { if (m.geometry) { m.geometry.dispose(); m.material.dispose(); } });
          return shooter.r.domElement;
        }
        function cards(T, id) { // a whole sheet, for tools/props/cards.mjs
          var all = every(id), n = document.createElement('canvas'), x = n.getContext('2d');
          n.width = COLS * SIDE; n.height = Math.ceil(all.length / COLS) * SIDE;
          all.forEach(function (q, i) { x.drawImage(shoot(o.picture(q[1]), q[2], T), i % COLS * SIDE, Math.floor(i / COLS) * SIDE, SIDE, SIDE); });
          return n;
        }
        function sheet(id) {
          var s = sheets[id];
          if (s) return s;
          s = sheets[id] = { state: 'wait', list: every(id), waiting: [] };
          var img = new Image();
          function done(ok) { s.state = ok ? 'ok' : 'none'; s.waiting.splice(0).forEach(function (f) { f(); }); }
          img.onload = function () { done(img.naturalWidth === COLS * SIDE && img.naturalHeight === Math.ceil(s.list.length / COLS) * SIDE); }; // another size: an old sheet
          img.onerror = function () { done(false); };
          img.src = s.src = '../assets/prop-cards/' + id + '.webp';
          return s;
        }
        function want(id, key, pic) { // puts a picture of a sheet on a node, or draws it from the models when there is no sheet
          var s = sheet(id), i = s.list.map(function (q) { return q[0]; }).indexOf(key), rows = Math.ceil(s.list.length / COLS);
          if (s.state === 'wait') { s.waiting.push(function () { want(id, key, pic); }); return; }
          if (s.state === 'ok') {
            pic.style.backgroundImage = 'url("' + s.src + '")'; pic.style.backgroundSize = COLS * 100 + '% ' + rows * 100 + '%';
            pic.style.backgroundPosition = i % COLS / (COLS - 1) * 100 + '% ' + (rows > 1 ? Math.floor(i / COLS) / (rows - 1) * 100 : 0) + '%';
            return;
          }
          queue.push([s.list[i], pic]); if (queue.length === 1) setTimeout(work, 60);
        }
        function work() {
          var q = queue[0]; if (!q) return;
          o.picture(q[0][1], function (r) { try { q[1].style.backgroundImage = 'url(' + shoot(r, q[0][2], api.THREE).toDataURL('image/png') + ')'; } catch (e) { /* no picture */ } queue.shift(); if (queue.length) setTimeout(work, 12); });
        }
        function card(label, id, key, on, pressed) {
          var b = el('button', 'mm-dress-card', '', on), pic = el('i', 'mm-dress-pic');
          b.appendChild(pic); b.appendChild(el('span', '', label)); b.sync = function () { b.setAttribute('aria-pressed', String(pressed())); };
          want(id, key, pic); return b;
        }
        function section(title, cls) { var s = el('section', 'mm-dress-sec'), r = el('div', cls || 'mm-dress-row'); if (title) s.appendChild(el('span', 'mm-dress-label', title)); s.appendChild(r); s.row = r; return s; }
        function pickItem(i) { api.clearPaints(); api.setParams({ item: i, size: 100, cA: -1, cB: -1, cC: -1 }); }
        function shelf() { // every prop, filtered by set and by the search box
          var box = nodes.shelf, find = nodes.find.value.trim().toLowerCase();
          Array.prototype.forEach.call(nodes.sets.children, function (b) { b.setAttribute('aria-pressed', String(b.textContent === set)); });
          var n = 0;
          Array.prototype.forEach.call(box.children, function (b) { var it = ITEMS[b.item], on = find ? (it.name + ' ' + it.set + ' ' + (it.words || '')).toLowerCase().indexOf(find) >= 0 : set === 'All' || it.set === set; b.hidden = !on; if (on) n++; });
          nodes.none.hidden = n > 0;
        }
        function dots(title, key) {
          var w = el('div', 'mm-dress-colors'), row = el('div', 'mm-dress-dots');
          w.appendChild(el('span', 'mm-dress-label', title));
          var auto = el('button', 'mm-dress-dot prop-auto', 'A', function () { var v = {}; v[key] = -1; api.setParams(v); });
          auto.title = 'Its own colour'; auto.setAttribute('aria-label', title + ': its own colour'); auto.sync = function () { auto.setAttribute('aria-pressed', String(api.params[key] < 0)); }; row.appendChild(auto);
          COLORS.forEach(function (c, i) {
            var b = el('button', 'mm-dress-dot', '', function () { var v = {}; v[key] = i; api.setParams(v); });
            b.style.background = c[1]; b.title = c[0]; b.setAttribute('aria-label', title + ': ' + c[0]); b.sync = function () { b.setAttribute('aria-pressed', String(api.params[key] === i)); };
            row.appendChild(b);
          });
          w.appendChild(row); return w;
        }
        function draw() { // the looks, options and colours of the prop that is shown
          var it = itemOf(api.params), box = nodes.box;
          drawn = it.id; queue = []; box.innerHTML = '';
          if (!nodes.lock) box.appendChild(el('h3', 'prop-name', it.name));
          if (it.looks.length) {
            var s = section('Ready-made'); box.appendChild(s);
            it.looks.forEach(function (l, i) { s.row.appendChild(card(l[0], it.id, 'look' + i, function () { api.setParams(o.named(it, Object.assign(fresh(it), l[1]))); }, function () { var q = settings(it, api.params); return Object.keys(l[1]).every(function (k) { return (k in q ? q[k] : api.params[k]) === l[1][k]; }); })); });
          }
          Object.keys(it.pick).forEach(function (k) {
            var d = it.pick[k], s = section(d[0]); s.show = d[3]; box.appendChild(s);
            d[1].forEach(function (n, i) { s.row.appendChild(card(n, it.id, k + i, function () { var v = {}; v[it.id + '_' + k] = i; api.setParams(v); }, function () { return settings(it, api.params)[k] === i; })); });
          });
          var col = section('', 'prop-colours'); box.appendChild(col);
          it.paints.forEach(function (n, i) { col.row.appendChild(dots('Colour: ' + n.toLowerCase(), PAINT[i])); });
        }
        function fresh(it) { var q = {}; Object.keys(it.pick).forEach(function (k) { q[k] = it.pick[k][2] || 0; }); Object.keys(it.slide).forEach(function (k) { q[k] = it.slide[k][5]; }); return q; }
        function sync() {
          if (!nodes.box) return;
          var it = itemOf(api.params);
          if (drawn !== it.id) draw();
          var q = settings(it, api.params);
          Array.prototype.forEach.call(nodes.box.children, function (s) { if (s.show) s.hidden = !s.show(q); });
          Array.prototype.forEach.call(nodes.all.querySelectorAll('button'), function (b) { if (b.sync) b.sync(); });
        }
        return {
          tab: { id: 'styles', label: PROP_LOCK ? 'Options' : 'Items', hint: o.hint || 'Tap the model to play with it',
            mount: function (container, a) {
              api = a; nodes.all = container; nodes.lock = !!PROP_LOCK;
              if (!nodes.lock) {
                var find = nodes.find = el('input', 'prop-find'); find.type = 'search'; find.placeholder = 'Search ' + ITEMS.length + ' items'; find.setAttribute('aria-label', 'Search the items'); find.addEventListener('input', shelf); container.appendChild(find);
                nodes.sets = el('div', 'mm-dress-pills'); SETS.forEach(function (s) { nodes.sets.appendChild(el('button', 'mm-dress-pill', s, function () { set = s; nodes.find.value = ''; shelf(); })); }); container.appendChild(nodes.sets);
                nodes.shelf = el('div', 'mm-dress-grid prop-shelf'); container.appendChild(nodes.shelf);
                ITEMS.forEach(function (it, i) { var b = card(it.name, 'items', it.id, function () { pickItem(i); }, function () { return Math.round(api.params.item) === i; }); b.item = i; nodes.shelf.appendChild(b); });
                nodes.none = el('p', 'mm-note', 'Nothing by that name. Try another word.'); container.appendChild(nodes.none); shelf();
              }
              var top = el('div', 'mm-dress-actions'); top.appendChild(el('button', 'mm-btn mm-btn--solid', 'Surprise me!', function () { api.setParams(o.surprise()); })); container.appendChild(top);
              nodes.box = el('div', 'mm-dress-box'); container.appendChild(nodes.box);
              if (!nodes.lock) {
                var foot = el('div', 'mm-dress-actions');
                [['Animation', Stage.lively], ['Sounds', Stage.sound]].forEach(function (t) { var b = el('button', 'mm-btn', '', function () { t[1](!t[1]()); show(); }); function show() { b.textContent = t[0] + (t[1]() ? ': on' : ': off'); b.setAttribute('aria-pressed', String(t[1]())); } show(); foot.appendChild(b); });
                container.appendChild(foot);
              }
              setTimeout(sync, 0);
            } },
          sync: sync, used: function () {}, cards: cards, want: want, el: el
        };
      }
