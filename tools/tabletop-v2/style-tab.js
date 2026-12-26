      // =======================================================================
      // Styles tab (source: tools/tabletop-v2/style-tab.js): looks, a page of picture cards for every choice, and colours.
      // Everything it changes is a normal parameter, so presets, the Workshop and the print check all see it.
      // =======================================================================
      // o: { looks: [{ label, values }], cats: [{ key, label, items, show(params), only: RegExp of the pieces to draw, with: extra params, view }],
      //      paints: [[label, param key]], own(params, key): colour index of the style itself, base(): params, picture(params, got), sheet: url, surprise() }
      function styleTab(o) {
        var api = null, live = null, nodes = {}, pics = {}, queue = [], waiting = [], shooter = null;
        var SIDE = 176, COLS = 8, sheet = null, list = null; // sheet: null until asked for, then 'wait', an image, or false
        function el(tag, cls, text, on) {
          var n = document.createElement(tag);
          if (cls) n.className = cls;
          if (text) n.textContent = text;
          if (tag === 'button') n.type = 'button';
          if (on) n.addEventListener('click', on);
          return n;
        }
        function every() { // [key, params, category] in the order of the sheet
          if (list) return list;
          list = o.looks.map(function (l) { return ['look-' + l.label, Object.assign(o.base(), l.values), { only: o.lookOnly }]; });
          o.cats.forEach(function (w) { w.items.forEach(function (it, i) { var v = Object.assign(o.base(), typeof w.with === 'function' ? w.with(i) : w.with); v[w.key] = i; list.push([w.key + i, v, w]); }); });
          return list;
        }
        function shoot(r, cat, T) { // r: a packed model
          if (!shooter) { shooter = { r: new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }), c: new T.OrthographicCamera(-1, 1, 1, -1, 1, 4000) }; shooter.r.setSize(SIDE, SIDE); }
          var s = new T.Scene(), l = new T.DirectionalLight(0xffffff, 0.5), v = cat.view || o.view || [30, 26], a = v[0] * TAU / 360, b = v[1] * TAU / 360, d = [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)], c = shooter.c;
          l.position.set(-40, 80, 70); s.add(l); s.add(new T.HemisphereLight(0xffffff, 0xe6d6ba, 0.72));
          c.position.set(d[0] * 1500, d[1] * 1500, d[2] * 1500); c.lookAt(0, 0, 0); c.updateMatrixWorld();
          var lo = [1e9, 1e9], hi = [-1e9, -1e9], inv = c.matrixWorldInverse, q = new T.Vector3();
          r.entries.forEach(function (e) {
            if (cat.only && !cat.only.test(e.name)) return;
            var g = new T.BufferGeometry(), p = e.mesh.position, i;
            g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(e.mesh.normal, 3)); g.setIndex(new T.BufferAttribute(e.mesh.index, 1));
            var own = o.cardColors && o.cardColors(e, r); // a page may colour the dots of a piece itself, such as a lithophane lit from behind
            if (own) g.setAttribute('color', new T.BufferAttribute(own, 3));
            s.add(new T.Mesh(g, own ? new T.MeshBasicMaterial({ vertexColors: true }) : new T.MeshStandardMaterial({ color: e.color, roughness: 0.8 })));
            for (i = 0; i < p.length; i += 9) { q.set(p[i], p[i + 1], p[i + 2]).applyMatrix4(inv); lo[0] = Math.min(lo[0], q.x); hi[0] = Math.max(hi[0], q.x); lo[1] = Math.min(lo[1], q.y); hi[1] = Math.max(hi[1], q.y); }
          });
          var h = Math.max(hi[0] - lo[0], hi[1] - lo[1], 1) * 0.54, x = (lo[0] + hi[0]) / 2, y = (lo[1] + hi[1]) / 2;
          c.left = x - h; c.right = x + h; c.top = y + h; c.bottom = y - h; c.updateProjectionMatrix();
          shooter.r.render(s, c);
          s.traverse(function (m) { if (m.geometry) { m.geometry.dispose(); m.material.dispose(); } });
          return shooter.r.domElement;
        }
        function cards(T) { // the whole sheet, for tools/tabletop-v2/cards.mjs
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
          } else if (sheet === false) { queue.push({ key: c.key, pic: c.pic, params: every()[i][1], cat: every()[i][2] }); if (queue.length === 1) setTimeout(work, 60); }
          else waiting.push(c);
        }
        function want(key, pic) {
          if (sheet === null) {
            var img = new Image(), done = function (ok) { sheet = ok ? img : false; waiting.splice(0).forEach(paint); };
            sheet = 'wait';
            img.onload = function () { done(img.naturalWidth === COLS * SIDE && img.naturalHeight === Math.ceil(every().length / COLS) * SIDE); }; // another size: an old sheet
            img.onerror = function () { done(false); };
            img.src = o.sheet;
          }
          paint({ key: key, pic: pic });
        }
        function work() { // no sheet, as in the standalone download: draw the pictures from the real pieces, one at a time
          var q = queue[0];
          if (!q) return;
          function next() { q.pic.style.backgroundImage = 'url(' + pics[q.key] + ')'; if (queue[0] !== q) return; queue.shift(); if (queue.length) setTimeout(work, 12); }
          if (pics[q.key]) { next(); return; }
          o.picture(q.params, function (r) { try { pics[q.key] = shoot(r, q.cat, api.THREE).toDataURL('image/png'); } catch (e) { pics[q.key] = 'data:,'; } next(); });
        }
        function card(label, key, on, pressed) {
          var b = el('button', 'mm-dress-card', '', on), pic = el('i', 'mm-dress-pic');
          b.appendChild(pic); b.appendChild(el('span', '', label));
          b.sync = function () { b.setAttribute('aria-pressed', String(pressed())); };
          want(key, pic);
          return b;
        }
        function dots(title, key) {
          var w = el('div', 'mm-dress-colors'), row = el('div', 'mm-dress-dots');
          w.appendChild(el('span', 'mm-dress-label', title));
          COLORS.forEach(function (c, i) {
            var b = el('button', 'mm-dress-dot', '', function () { var v = {}; v[key] = i; api.setParams(v); });
            b.style.background = c[1]; b.title = c[0]; b.setAttribute('aria-label', title + ': ' + c[0]);
            b.sync = function () { var v = api.params[key]; b.setAttribute('aria-pressed', String((v < 0 ? o.own(api.params, key) : v) === i)); };
            row.appendChild(b);
          });
          w.appendChild(row);
          return w;
        }
        function each(root, fn) { Array.prototype.forEach.call(root.querySelectorAll('button'), fn); }
        function shown(c) { return !c.show || c.show(api.params); }
        function row(title, cat) { // a heading and one scrolling row of cards, about three and a half in view
          var sec = el('section', 'mm-dress-sec'), strip = el('div', 'mm-dress-row');
          sec.appendChild(el('span', 'mm-dress-label', title)); sec.appendChild(strip); sec.cat = cat; nodes.secs.push(sec); nodes.box.appendChild(sec);
          return strip;
        }
        function drawBox() {
          var box = nodes.box;
          queue = []; waiting = []; nodes.secs = []; box.innerHTML = '';
          var strip = row('Looks', null);
          o.looks.forEach(function (l) {
            strip.appendChild(card(l.label, 'look-' + l.label, function () { api.setParams(l.values); }, function () { return Object.keys(l.values).every(function (k) { return api.params[k] === l.values[k]; }); }));
          });
          o.cats.forEach(function (w) {
            var s = row(w.label, w);
            w.items.forEach(function (it, i) { s.appendChild(card(it, w.key + i, function () { var n = {}; n[w.key] = i; if (w.key === 'scheme') o.paints.forEach(function (c) { n[c[1]] = -1; }); api.setParams(n); }, function () { return Math.round(api.params[w.key]) === i; })); });
          });
          if (o.paints && o.paints.length) { // pages without per-part colours (the holiday kit) have no Colours section
            var col = el('section', 'mm-dress-sec');
            col.appendChild(el('span', 'mm-dress-label', 'Colors'));
            col.appendChild(el('button', 'mm-btn mm-btn--block', 'Use the style\'s own colors', function () { var v = {}; o.paints.forEach(function (c) { v[c[1]] = -1; }); api.setParams(v); }));
            var sp = el('div'); sp.style.height = '0.8rem'; col.appendChild(sp);
            nodes.paints = o.paints.map(function (c) { var d = dots(c[0], c[1]); d.key = c[1]; col.appendChild(d); return d; });
            box.appendChild(col);
          }
          sync();
        }
        function sync() {
          if (!nodes.box) return;
          (nodes.secs || []).forEach(function (s) { s.hidden = !!s.cat && !shown(s.cat); });
          each(nodes.box, function (b) { if (b.sync) b.sync(); });
          (nodes.paints || []).forEach(function (d) { d.hidden = !!live && live.indexOf(d.key) < 0; });
        }
        return {
          tab: { id: 'styles', label: 'Styles', hint: o.hint || 'Tap the model to play with it',
            mount: function (container, a) {
              api = a;
              var top = el('div', 'mm-dress-actions');
              top.appendChild(el('button', 'mm-btn mm-btn--solid', 'Surprise me!', function () { api.setParams(o.surprise()); }));
              container.appendChild(top);
              nodes.box = el('div', 'mm-dress-box'); container.appendChild(nodes.box);
              var foot = el('div', 'mm-dress-actions');
              function toggle(label, f) {
                var b = el('button', 'mm-btn', '', function () { f(!f()); show(); });
                function show() { b.textContent = label + (f() ? ': on' : ': off'); b.setAttribute('aria-pressed', String(f())); }
                show(); foot.appendChild(b);
              }
              if (typeof Stage !== 'undefined') { toggle('Animation', Stage.lively); toggle('Sounds', function (v) { var r = Stage.sound(v); if (v) Stage.knock([520, 390]); return r; }); container.appendChild(foot); } // pages without the game stage have no toggles
              var btn = document.getElementById('mm-tab-styles'), first = true; 
              function open1() { if (first) { first = false; drawBox(); } }
              setTimeout(open1, 0); if (btn) btn.addEventListener('click', open1); // the first tab: drawn as the page opens
              sync();
            } },
          sync: sync, used: function (keys) { live = keys; sync(); }, cards: cards, want: want // want(key, node): puts a picture of the sheet on a node of the page's own
        };
      }
