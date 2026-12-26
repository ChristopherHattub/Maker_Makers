      // =======================================================================
      // The page (source: tools/item-clicker/page.js): picture menu, drag and drop, and the engine's config.
      // =======================================================================
      var api = null, state = null, view = null, cache = null, sel = 0, clicks = 0, drag = null, ui = { syncs: [] };
      function own(key, label, unit, min, max, step, value, extra) { return Object.assign({ key: key, label: label, unit: unit, min: min, max: max, step: step, value: value }, extra); }
      function never() { return false; }
      var PARAMS = [
        own('item', 'Clicker', '', 0, ITEMS.length - 1, 1, 0, { group: 'Hidden', options: ITEMS.map(function (q) { return q.name; }), showIf: never }),
        own('skin', 'Skin', '', 0, 3, 1, 0, { group: 'Hidden', showIf: never }),
        own('face', 'Face', '', 0, FACES.length - 1, 1, 0, { group: 'Hidden', options: FACES, showIf: never })
      ];
      ITEMS.forEach(function (q, i) { q.own.forEach(function (s) { PARAMS.push(own(q.id + '_' + s[0], s[1], s[2], s[3], s[4], s[5], s[6], Object.assign({ group: 'Shape', showIf: function (p) { return Math.round(p.item) === i; } }, s[7] ? { options: s[7] } : {}))); }); });
      PARAMS.push(
        own('size', 'Size', '%', 90, 130, 1, 100, { group: 'Size and texture' }),
        own('dome', 'Button height', '%', 80, 140, 5, 100, { group: 'Size and texture' }),
        own('texture', 'Texture', '%', 0, 140, 5, 100, { group: 'Size and texture' }),
        own('extras', 'Toppings', '%', 0, 200, 10, 100, { group: 'Size and texture', showIf: function (p) { return ITEMS[Math.round(p.item)].make.length > 2; } }),
        own('stem', 'Switch stem fit', '', 0, 2, 1, 1, { group: 'Fit for your printer', options: ['Snug', 'Normal', 'Loose'] }),
        own('peg', 'Fidget peg fit', ' mm', -0.15, 0.15, 0.05, 0, { group: 'Fit for your printer', format: function (v) { return v < -0.01 ? 'Looser ' + v.toFixed(2) + ' mm' : v > 0.01 ? 'Tighter +' + v.toFixed(2) + ' mm' : 'Normal'; } })
      );
      var BASE = {}; PARAMS.forEach(function (q) { BASE[q.key] = q.value; });
      function el(tag, cls, text, on) {
        var n = document.createElement(tag);
        if (cls) n.className = cls;
        if (text) n.textContent = text;
        if (tag === 'button') n.type = 'button';
        if (on) n.addEventListener('click', on);
        return n;
      }
      var ICONS = {
        sound: 'M4 9v6h4l5 4V5L8 9zM16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12', mute: 'M4 9v6h4l5 4V5L8 9zM16.5 9.5l5 5M21.5 9.5l-5 5', move: 'M12 3l2.2 5.6L20 9l-4.4 3.8L17 19l-5-3.4L7 19l1.4-6.2L4 9l5.8-.4z', dice: 'M5 5h14v14H5zM9 9h.01M15 15h.01M12 12h.01M15 9h.01M9 15h.01',
        peek: 'M4 20h16M6 16h12M8 4h8v5H8zM12 12v-2M10 11.5l2 2 2-2', turn: 'M19 12a7 7 0 1 1-2-4.9M19 4v4h-4', bin: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13'
      };
      function icon(name) { var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', ICONS[name]); s.appendChild(p); return s; }
      function sync() { ui.syncs.forEach(function (f) { f(); }); }

      // ---- Pictures: one sheet with every card, or drawn here from the real models where the sheet is missing ----
      var Pics = (function () {
        var SIDE = 176, COLS = 8, list = [], sheet = null, waiting = [], queue = [], made = {}, gl = null;
        ITEMS.forEach(function (q, i) { list.push({ key: 'item' + i, p: { item: i } }); });
        KINDS.forEach(function (K) { list.push({ key: K.id, k: K, view: K.base ? [205, 38] : null }); });
        FACES.forEach(function (f, i) { list.push({ key: 'face' + i, p: { item: 6, face: i }, only: /^(cap|face)/, view: [0, 62] }); });
        ITEMS.forEach(function (q, i) { q.skins.forEach(function (s, j) { list.push({ key: 'item' + i + 'skin' + j, p: { item: i, skin: j } }); }); });
        function model(c, draft) { // [[drawable, colour], ...]
          if (c.k) return pieceModel(c.k, null, true);
          return build(Object.assign({}, BASE, { pieces: [] }, c.p), draft).entries.filter(function (e) { return !c.only || c.only.test(e.name); }).map(function (e) { return [drawable(e.tris), e.color]; });
        }
        function shoot(c, T, draft) {
          if (!gl) { gl = { r: new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }), c: new T.OrthographicCamera(-1, 1, 1, -1, 1, 4000) }; gl.r.setSize(SIDE, SIDE); }
          var s = new T.Scene(), l = new T.DirectionalLight(0xffffff, 0.55), v = c.view || (c.k ? [28, 34] : [-16, 58]), a = v[0] / 360 * TAU, b = v[1] / 360 * TAU, cam = gl.c, lo = [1e9, 1e9], hi = [-1e9, -1e9], q = new T.Vector3();
          l.position.set(-50, 90, 40); s.add(l); s.add(new T.HemisphereLight(0xffffff, 0xb79be0, 0.72));
          cam.position.set(Math.sin(a) * Math.cos(b) * 1500, Math.sin(b) * 1500, Math.cos(a) * Math.cos(b) * 1500); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
          model(c, draft).forEach(function (e) {
            var g = new T.BufferGeometry(), p = e[0].position;
            g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(e[0].normal, 3)); g.setIndex(new T.BufferAttribute(e[0].index, 1));
            s.add(new T.Mesh(g, new T.MeshStandardMaterial({ color: e[1], roughness: 0.7 })));
            for (var i = 0; i < p.length; i += 9) { q.set(p[i], p[i + 1], p[i + 2]).applyMatrix4(cam.matrixWorldInverse); lo[0] = Math.min(lo[0], q.x); hi[0] = Math.max(hi[0], q.x); lo[1] = Math.min(lo[1], q.y); hi[1] = Math.max(hi[1], q.y); }
          });
          var h = Math.max(hi[0] - lo[0], hi[1] - lo[1], 1) * 0.54, x = (lo[0] + hi[0]) / 2, y = (lo[1] + hi[1]) / 2;
          cam.left = x - h; cam.right = x + h; cam.top = y + h; cam.bottom = y - h; cam.updateProjectionMatrix(); gl.r.render(s, cam);
          s.traverse(function (m) { if (m.geometry) { m.geometry.dispose(); m.material.dispose(); } });
          return gl.r.domElement;
        }
        function paint(key, pic) {
          var i = list.map(function (c) { return c.key; }).indexOf(key), rows = Math.ceil(list.length / COLS);
          if (made[key]) { pic.style.backgroundImage = 'url(' + made[key] + ')'; pic.style.backgroundSize = 'contain'; }
          else if (sheet && sheet.src) { pic.style.backgroundImage = 'url("' + sheet.src + '")'; pic.style.backgroundSize = COLS * 100 + '% ' + rows * 100 + '%'; pic.style.backgroundPosition = i % COLS / (COLS - 1) * 100 + '% ' + Math.floor(i / COLS) / (rows - 1) * 100 + '%'; }
          else if (sheet === false) { queue.push([key, pic, list[i]]); if (queue.length === 1) setTimeout(work, 60); } else waiting.push([key, pic]);
        }
        function work() {
          var q = queue[0]; if (!q) return;
          try { made[q[0]] = made[q[0]] || shoot(q[2], window.THREE, true).toDataURL('image/png'); } catch (e) { made[q[0]] = 'data:,'; }
          paint(q[0], q[1]); queue.shift(); if (queue.length) setTimeout(work, 20);
        }
        return {
          want: function (key, pic) {
            if (sheet === null) {
              var img = new Image(), done = function (ok) { sheet = ok ? img : false; waiting.splice(0).forEach(function (w) { paint(w[0], w[1]); }); };
              sheet = 'wait'; img.onload = function () { done(img.naturalWidth === COLS * SIDE && img.naturalHeight === Math.ceil(list.length / COLS) * SIDE); }; img.onerror = function () { done(false); };
              img.src = '../assets/style-cards/' + PAGE + '.webp';
            }
            paint(key, pic);
          },
          sheet: function (T) { // the whole sheet, for tools/item-clicker/cards.mjs
            var n = document.createElement('canvas'), x = n.getContext('2d');
            n.width = COLS * SIDE; n.height = Math.ceil(list.length / COLS) * SIDE;
            list.forEach(function (c, i) { x.drawImage(shoot(c, T, false), i % COLS * SIDE, Math.floor(i / COLS) * SIDE, SIDE, SIDE); });
            return n;
          }
        };
      })();
      // A piece by itself, as [[drawable, colour], ...]: for its card and for the ghost under the pointer. Printed-in ones come on a small puck.
      function pieceModel(K, colors, puck) {
        var zero = { o: [0, 0, 0], u: [1, 0, 0], w: [0, 1, 0], n: [0, 0, 1], K: K, k: K.id }, l = [];
        if (!K.fused) return K.parts.map(function (q, j) { return [drawable(keep('alone ' + q[0], function () { return stand(zero, baked(q[0]), INSIDE[q[0]]); })), colors && colors[j] || q[2]]; });
        if (K.base) { zero = { o: [0, 0, 0], u: [1, 0, 0], w: [0, 0, 1], n: [0, 1, 0], K: K, k: K.id }; }
        var top = puff(circ(0, 0, 11.5), 0, 6, 1.6), flat = K.base ? function (x, y, z) { return Math.max(hyp(x, y + 12) - 12, z - 6); } : function (x, y, z) { return Math.max(z, hyp(x, y) - 12); };
        var t = keep('alone ' + K.id + (puck ? ' p' : ''), function () { var S = K.base ? zero : Object.assign({}, zero, { o: [0, 0, 6] }), D = { well: -30, smooth: K.base ? flat : function (x, y, z) { return flat(x, y, z - 6); } }; var m = fused(D, S, 0.4); if (!K.base) for (var i = 1; i < m.length; i += 3) m[i] -= 6; return m; });
        l.push([drawable(t), colors && colors[0] || K.parts[0][2]]);
        if (puck) l.push([drawable(keep('puck ' + (K.base ? 'b' : K.deep ? 'd' : ''), function () {
          var c = K.deep ? [function (x, y, z) { return 13 - Math.hypot(x, y, z - 16.4); }] : [];
          var m = toPage(sample(K.base ? function (x, y, z) { return puff(circ(0, -12, 12), 0, 7, 1.6)(x, y, z); } : top, [-14, -26, 0], [14, 14, 8], 0.5, 0, c, 0)); if (!K.base) for (var i = 1; i < m.length; i += 3) m[i] -= 6; return m;
        })), '#cdb6f2']);
        return l;
      }

      // ---- Changing things ----
      function shape() { return design(state || BASE); }
      function changed() { sync(); api.rebuild(); }
      function set(v) { api.setParams(v); }
      function others(skip) { var D = shape(); return settle(D, pieces(D).filter(function (q) { return q.id !== skip; })).good; }
      function add(k, S) {
        var q = { id: ++lastId, k: k, p: S.o.slice(), n: S.n.slice(), turn: S.turn || 0 }; pieces(shape()).push(q); sel = q.id; ui.pop = q.id; Arcade.play('snap'); changed();
      }
      function addFree(k) { // tapped, not dragged: the best free place
        var turn = k === 'roller' ? 90 : 0, l = room(shape(), k, others(), turn);
        if (!l.length) { Arcade.play('nope'); api.toast('No free spot left for a ' + kindOf(k).name.toLowerCase() + '. Remove or move a piece first.'); return; }
        l[0].turn = turn; add(k, l[0]);
      }
      function chosen() { return pieces(shape()).filter(function (q) { return q.id === sel; })[0] || null; }
      function removePiece(id) { var l = pieces(shape()), i = l.map(function (q) { return q.id; }).indexOf(id); if (i < 0) return; l.splice(i, 1); if (sel === id) sel = l.length ? l[l.length - 1].id : 0; Arcade.play('up'); changed(); }
      function turnPiece(by) {
        var q = chosen(); if (!q) return;
        var D = shape(), o = others(q.id), t = q.turn;
        for (var i = 0; i < 24; i++) { t = (t + by + 360) % 360; if (!fits(D, seat(D, { k: q.k, p: q.p, n: q.n, turn: t }), o)) { q.turn = t; Arcade.play('tick'); changed(); return; } }
      }
      function surprise() {
        var v = { item: Math.floor(Math.random() * ITEMS.length), skin: Math.floor(Math.random() * 4), face: Math.random() < 0.5 ? 0 : Math.floor(Math.random() * FACES.length), size: 100, dome: 90 + 5 * Math.floor(Math.random() * 7), texture: 100, extras: 60 + 10 * Math.floor(Math.random() * 10) };
        ITEMS[v.item].own.forEach(function (s) { v[ITEMS[v.item].id + '_' + s[0]] = +(s[3] + Math.round(Math.random() * (s[4] - s[3]) / s[5]) * s[5]).toFixed(3); });
        var D = design(Object.assign({}, state, v)); LOAD[D.item.id] = randomLoadout(D, 2 + Math.floor(Math.random() * 3)); sel = 0;
        Arcade.play('win'); set(v); if (Arcade.rig()) Arcade.burst(Arcade.top(), 22);
      }

      // ---- Drag and drop. The pointer carries a picture until it is over the clicker, then the real piece shows where it would sit. ----
      function boxOf() { return Arcade.env().renderer.domElement.getBoundingClientRect(); }
      function hitAt(x, y, all) {
        var e = Arcade.env(), T = e.THREE, r = boxOf(), c = new T.Raycaster();
        if (x < r.left || x > r.right || y < r.top || y > r.bottom) return null;
        c.setFromCamera(new T.Vector2((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2), e.camera);
        return c.intersectObjects(e.modelGroup.children.filter(function (m) { return m.isMesh && m.visible && (all || view.bone[m.name][0] !== 'f'); }), false)[0] || null;
      }
      function spotAt(k, turn, x, y, set, free) {
        var h = hitAt(x, y), D = shape(), p, up, S, why = 'miss', best = null, near = 64, r = boxOf(), v;
        if (h) {
          p = Arcade.toPrint(h.point); up = view.bone[h.object.name] === 'cap';
          S = seat(D, { k: k, p: up ? [p[0], p[1], TOP] : p, n: up ? [0, 0, 1] : normalAt(D.smooth, p[0], p[1], p[2]), turn: turn });
          if (up) { S.o = [p[0], p[1], p[2]]; S.pts = S.sub = null; }
          S.turn = turn; why = up ? 'zone' : fits(D, S, set);
        }
        if (why && !up) free.forEach(function (F) { // it jumps to a free place that is close on the screen
          v = Arcade.toPage(F.o); v = new (Arcade.env().THREE.Vector3)(v[0], v[1], v[2]).project(Arcade.env().camera);
          var d = Math.hypot((v.x + 1) / 2 * r.width + r.left - x, (1 - v.y) / 2 * r.height + r.top - y) + (F.n[2] < 0.5 && F.n[0] * (Arcade.env().camera.position.x) - F.n[1] * (Arcade.env().camera.position.z) < -30 ? 40 : 0); // rather not on the far side
          if (d < near) { near = d; best = F; }
        });
        if (best) { best.turn = turn; return { S: best, why: '' }; }
        return { S: S, why: why };
      }
      function ghost(K, colors, free) { // the piece, the area it may not enter, and dots where it can go
        var e = Arcade.env(), T = e.THREE, g = new T.Group(), zone = new T.Group(), D = shape(), m = new T.MeshStandardMaterial({ color: '#e4ff4f', emissive: '#e4ff4f', emissiveIntensity: 0.35, transparent: true, opacity: 0.85 });
        pieceModel(K, colors).forEach(function (q) { var b = new T.BufferGeometry(); b.setAttribute('position', new T.BufferAttribute(q[0].position, 3)); b.setAttribute('normal', new T.BufferAttribute(q[0].normal, 3)); b.setIndex(new T.BufferAttribute(q[0].index, 1)); g.add(new T.Mesh(b, m)); });
        var red = new T.MeshBasicMaterial({ color: '#ff3b6b', transparent: true, opacity: 0.28, side: T.DoubleSide, depthWrite: false }), wall = new T.Mesh(new T.CylinderGeometry(D.well + 1.2, D.well + 1.2, 16, 64, 1, true), red), rim = new T.Mesh(new T.TorusGeometry(D.well + 1.2, 0.45, 10, 72), new T.MeshBasicMaterial({ color: '#ff3b6b' }));
        wall.position.y = TOP + 8; rim.rotation.x = Math.PI / 2; rim.position.y = TOP + 0.6; zone.add(wall); zone.add(rim); zone.position.set(view.off[0], view.off[1], view.off[2]);
        var dot = new T.SphereGeometry(1.1, 12, 8), glow = new T.MeshBasicMaterial({ color: '#43e8ff' }), shown = [];
        free.forEach(function (F) { if (shown.some(function (q) { return Math.hypot(q[0] - F.o[0], q[1] - F.o[1], q[2] - F.o[2]) < 9; })) return; shown.push(F.o); var m = new T.Mesh(dot, glow); m.position.set(F.o[0] + F.n[0], F.o[2] + F.n[2], -F.o[1] - F.n[1]); zone.add(m); });
        g.visible = false; e.scene.add(g); e.scene.add(zone);
        return { g: g, m: m, zone: zone };
      }
      function unghost(d) { if (!d.g3) return; [d.g3.g, d.g3.zone].forEach(function (g) { Arcade.env().scene.remove(g); g.traverse(function (m) { if (m.geometry) { m.geometry.dispose(); m.material.dispose(); } }); }); d.g3 = null; }
      function beginDrag(K, piece, x, y, touch) { // piece: null for a new one from the tray
        var tag = el('div'), pic = el('i', 'mm-dress-pic'), say = el('span', '', '');
        Pics.want(K.id, pic); tag.appendChild(pic); tag.appendChild(say); document.body.appendChild(tag);
        drag = { K: K, piece: piece, turn: piece ? piece.turn : K.id === 'roller' ? 90 : 0, tag: tag, say: say, touch: touch, set: Arcade.env() ? others(piece ? piece.id : 0) : [], at: { why: 'miss' } };
        drag.free = Arcade.env() ? room(shape(), K.id, drag.set, drag.turn) : [];
        if (Arcade.env() && view) { drag.g3 = ghost(K, piece && piece.c, drag.free); if (piece) hide(piece.id, true); }
        Arcade.play('tick'); document.body.classList.add('ic-dragging'); moveDrag(x, y);
      }
      function hide(id, on) { Arcade.env().modelGroup.children.forEach(function (m) { if (m.isMesh && new RegExp('^fidget' + id + 'b?$').test(m.name)) m.visible = !on; }); }
      function moveDrag(x, y) {
        var d = drag, T, q;
        d.tag.className = 'ic-ghost'; // the finger hides what is under it, so on a touch screen the piece aims a little higher
        d.tag.style.transform = 'translate(' + x + 'px,' + y + 'px)';
        if (!d.g3) return;
        q = d.at = spotAt(d.K.id, d.turn, x, d.touch ? y - 44 : y, d.set, d.free); T = Arcade.env().THREE;
        d.tag.className = 'ic-ghost' + (d.touch ? ' touch' : '') + (q.S ? ' on-model' : '') + (q.why ? (q.S ? ' bad' : '') : ' good');
        d.say.textContent = q.S ? (q.why ? WHY[q.why] : 'Drop it!') : 'Drag onto the clicker';
        d.g3.g.visible = !!q.S;
        if (q.S) {
          var o = Arcade.toPage(q.S.o); d.g3.g.matrixAutoUpdate = false;
          d.g3.g.matrix.makeBasis(Arcade.conv(q.S.u), Arcade.conv(q.S.n), Arcade.conv(q.S.w).negate()).setPosition(o[0], o[1], o[2]);
          d.g3.m.color.set(q.why ? '#ff3b6b' : '#e4ff4f'); d.g3.m.emissive.set(q.why ? '#ff3b6b' : '#a8d400');
        }
      }
      function endDrag(drop) {
        var d = drag; if (!d) return;
        drag = null; d.tag.remove(); document.body.classList.remove('ic-dragging'); unghost(d);
        if (d.piece) hide(d.piece.id, false);
        if (drop && d.at.S && !d.at.why) {
          if (d.piece) { d.piece.p = d.at.S.o.slice(); d.piece.n = d.at.S.n.slice(); sel = d.piece.id; ui.pop = sel; Arcade.play('snap'); changed(); } else add(d.K.id, d.at.S);
        } else if (drop && d.at.S) { Arcade.play('nope'); api.toast(WHY[d.at.why]); }
      }
      function draggable(card, K) { // a tray card: drag it out, or tap it for the best free place
        var start = null, moved = false;
        card.addEventListener('pointerdown', function (e) { if (e.button) return; start = [e.clientX, e.clientY]; moved = false; try { card.setPointerCapture(e.pointerId); } catch (x) { /* older browsers */ } });
        card.addEventListener('pointermove', function (e) {
          if (!start) return;
          if (!moved && Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 8) { moved = true; beginDrag(K, null, e.clientX, e.clientY, e.pointerType === 'touch'); } else if (moved && drag) moveDrag(e.clientX, e.clientY);
        });
        card.addEventListener('pointerup', function () { if (moved) endDrag(true); start = null; });
        card.addEventListener('pointercancel', function () { if (moved) endDrag(false); start = null; });
        card.addEventListener('click', function () { if (moved) { moved = false; return; } addFree(K.id); });
      }
      // On the model itself: press the button, flick a piece, or (in the Fidgets tab) pick one up.
      function tabOpen(id) { var b = document.getElementById('mm-tab-' + id); return !!b && b.getAttribute('aria-selected') === 'true'; }
      function hands(box) {
        var held = null;
        box.addEventListener('pointerdown', function (e) {
          if (e.button || !view || held || tabOpen('color') || tabOpen('print') || (e.target.tagName !== 'CANVAS')) return;
          var h = hitAt(e.clientX, e.clientY, true), b = h && view.bone[h.object.name];
          if (!b) return;
          if (b === 'cap') { held = { cap: true, x: e.clientX, y: e.clientY }; Arcade.press(); return; }
          var id = +(/^fidget(\d+)/.exec(h.object.name) || [])[1];
          if (!id) return;
          held = { id: id, b: 'f' + id, x: e.clientX, y: e.clientY, px: e.clientX, py: e.clientY, t: performance.now(), v: 0, edit: tabOpen('fidgets') };
          Arcade.env().controls.enabled = false;
        }, true);
        window.addEventListener('pointermove', function (e) {
          if (!held) return;
          var far = Math.hypot(e.clientX - held.x, e.clientY - held.y);
          if (held.cap) { if (far > 10) { held = null; Arcade.release(); } return; } // a swipe that began on the button turns the view
          if (held.edit) { if (drag) moveDrag(e.clientX, e.clientY); else if (far > 6) { var q = pieces(shape()).filter(function (p) { return p.id === held.id; })[0]; if (q) beginDrag(kindOf(q.k), q, e.clientX, e.clientY, e.pointerType === 'touch'); } return; }
          var d = (e.clientX - held.px) + (e.clientY - held.py), t = performance.now();
          Arcade.nudge(held.b, d * 0.045); held.v = d * 0.045 / Math.max((t - held.t) / 1000, 0.008); held.t = t; held.px = e.clientX; held.py = e.clientY; if (far > 6) held.far = true;
        });
        function up(e) {
          if (!held) return;
          var q = held; held = null;
          if (q.cap) { Arcade.lift(); return; }
          Arcade.env().controls.enabled = true;
          if (q.edit) { if (drag) { endDrag(e.type === 'pointerup'); return; } sel = q.id; sync(); }
          Arcade.flick(q.b, q.far ? clamp(q.v, -30, 30) : 9);
        }
        window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
      }

      // ---- The menu ----
      function card(key, label, on, pressed, cls) {
        var b = el('button', 'mm-dress-card ' + (cls || ''), '', on), pic = el('i', 'mm-dress-pic'); b.appendChild(pic); b.appendChild(el('span', '', label)); Pics.want(key, pic);
        if (pressed) { ui.syncs.push(function () { b.setAttribute('aria-pressed', String(!!pressed())); }); }
        return b;
      }
      function head(box, text, note) { var h = el('h3', 'ic-head', text); if (note) h.appendChild(el('small', '', note)); box.appendChild(h); }
      function round(name, label, on, pressed) {
        var b = el('button', 'ic-round', '', on); b.appendChild(icon(typeof name === 'function' ? name() : name)); b.title = label; b.setAttribute('aria-label', label);
        if (pressed) ui.syncs.push(function () { b.setAttribute('aria-pressed', String(!!pressed())); if (typeof name === 'function') { b.innerHTML = ''; b.appendChild(icon(name())); } });
        return b;
      }
      function scoreBar(box) {
        var bar = el('div', 'ic-bar'), lcd = el('button', 'ic-score', '', function () { Arcade.click(); }), n = el('b', '', '0000');
        lcd.appendChild(el('span', '', 'Clicks')); lcd.appendChild(n); lcd.setAttribute('aria-label', 'Press the clicker'); lcd.title = 'Press the clicker';
        ui.syncs.push(function () { n.textContent = ('000' + clicks).slice(-Math.max(4, String(clicks).length)); });
        bar.appendChild(lcd);
        bar.appendChild(round(function () { return Arcade.sound() ? 'sound' : 'mute'; }, 'Sound', function () { Arcade.sound(!Arcade.sound()); Arcade.play('pick'); sync(); }, Arcade.sound));
        bar.appendChild(round('move', 'Animation', function () { Arcade.lively(!Arcade.lively()); sync(); }, Arcade.lively));
        bar.appendChild(round('peek', 'See the switch inside', function () { Arcade.peek(!Arcade.peek()); sync(); }, Arcade.peek));
        bar.appendChild(round('dice', 'Surprise me', surprise));
        box.appendChild(bar);
      }
      function mountPick(box) {
        scoreBar(box);
        head(box, 'Choose your clicker');
        var g = el('div', 'mm-dress-grid ic-roster'); box.appendChild(g);
        ITEMS.forEach(function (q, i) { g.appendChild(card('item' + i, q.name, function () { if (Math.round(state.item) === i) { Arcade.click(); return; } sel = 0; Arcade.play('pick'); Arcade.hop(); set({ item: i, skin: 0 }); }, function () { return state && Math.round(state.item) === i; })); });
        head(box, 'Skin');
        var s = el('div', 'mm-dress-grid ic-skins'), shown = -1; box.appendChild(s);
        ui.syncs.push(function () {
          var i = state ? Math.round(state.item) : 0;
          if (i !== shown) { shown = i; s.innerHTML = ''; ITEMS[i].skins.forEach(function (k, j) { var b = el('button', 'mm-dress-card', '', function () { Arcade.play('pick'); set({ skin: j }); }), pic = el('i', 'mm-dress-pic'); b.appendChild(pic); b.appendChild(el('span', '', k[0])); Pics.want('item' + i + 'skin' + j, pic); s.appendChild(b); }); }
          Array.prototype.forEach.call(s.children, function (b, j) { b.setAttribute('aria-pressed', String(state && Math.round(state.skin) === j)); });
        });
        head(box, 'Face on the button');
        var f = el('div', 'mm-dress-grid ic-faces'); box.appendChild(f);
        FACES.forEach(function (n, i) { f.appendChild(card('face' + i, n, function () { Arcade.play('pick'); set({ face: i }); }, function () { return state && Math.round(state.face) === i; })); });
        head(box, 'Switch sound');
        var w = el('div', 'ic-switches'); box.appendChild(w);
        [['Clicky', '#3f8cff'], ['Tactile', '#b06a3b'], ['Linear', '#ff4d5e']].forEach(function (q, i) {
          var b = el('button', 'ic-switch', '', function () { Arcade.feel(i); Arcade.click(); sync(); }), k = el('i'); k.style.background = q[1]; b.appendChild(k); b.appendChild(el('span', '', q[0])); w.appendChild(b);
          ui.syncs.push(function () { b.setAttribute('aria-pressed', String(Arcade.feel() === i)); });
        });
      }
      function mountFidgets(box) {
        scoreBar(box);
        head(box, 'Your loadout');
        var bar = el('div', 'ic-slots'), edit = el('div', 'ic-edit'); box.appendChild(bar); box.appendChild(edit);
        ui.syncs.push(function () {
          var l = state ? pieces(shape()) : [], bad = {}, i;
          (view && view.L.bad || []).forEach(function (q) { if (l[q[0]]) bad[l[q[0]].id] = q[1]; });
          bar.innerHTML = '';
          l.forEach(function (q) {
            var b = el('button', 'ic-slot' + (bad[q.id] ? ' off' : ''), '', function () { sel = q.id; Arcade.flick('f' + q.id, 9); sync(); }), pic = el('i', 'mm-dress-pic'); Pics.want(q.k, pic); b.appendChild(pic);
            b.title = kindOf(q.k).name + (bad[q.id] ? ': does not fit here now, so it is left out' : ''); b.setAttribute('aria-label', b.title); b.setAttribute('aria-pressed', String(q.id === sel)); bar.appendChild(b);
          });
          for (i = l.length; i < 4; i++) bar.appendChild(el('span', 'ic-slot empty'));
          var q = chosen(); edit.innerHTML = ''; edit.hidden = !q;
          if (!q) return;
          var K = kindOf(q.k), row = el('div', 'ic-row');
          row.appendChild(el('b', '', K.name));
          if (!K.base) row.appendChild(round('turn', 'Turn it', function () { turnPiece(15); }));
          row.appendChild(round('bin', 'Remove it', function () { removePiece(q.id); }));
          edit.appendChild(row);
          if (bad[q.id]) edit.appendChild(el('p', 'mm-note', 'It does not fit here now, so it is left out: ' + WHY[bad[q.id]].toLowerCase() + '. Remove it and add it again.'));
          K.parts.forEach(function (part, j) {
            var d = el('div', 'mm-dress-dots');
            DOTS.forEach(function (c) { var b = el('button', 'mm-dress-dot', '', function () { q.c = q.c || []; q.c[j] = c[1]; changed(); }); b.style.background = c[1]; b.title = part[1] + ': ' + c[0]; b.setAttribute('aria-label', b.title); b.setAttribute('aria-pressed', String((q.c && q.c[j] || part[2]) === c[1])); d.appendChild(b); });
            edit.appendChild(d);
          });
        });
        head(box, 'Fidget pieces', 'Drag one onto the clicker, or tap it');
        var g = el('div', 'mm-dress-grid mm-drag-tray'); box.appendChild(g);
        KINDS.forEach(function (K) { var c = card(K.id, K.name, null, null, 'mm-drag-card'); c.title = K.tip; draggable(c, K); g.appendChild(c); });
        var a = el('div', 'mm-dress-actions');
        a.appendChild(el('button', 'mm-btn mm-btn--solid', 'Random loadout', function () { var D = shape(); LOAD[D.item.id] = randomLoadout(D, 3 + Math.floor(Math.random() * 3)); sel = 0; Arcade.play('win'); changed(); }));
        a.appendChild(el('button', 'mm-btn', 'Starter set', function () { var D = shape(); LOAD[D.item.id] = null; sel = 0; Arcade.play('pick'); changed(); }));
        a.appendChild(el('button', 'mm-btn', 'Clear', function () { LOAD[shape().item.id] = []; sel = 0; Arcade.play('up'); changed(); }));
        box.appendChild(a);
      }
      function mountTune(box, a) {
        scoreBar(box); box.appendChild(a.takeParams());
        Array.prototype.forEach.call(box.querySelectorAll('.mm-section-title'), function (n) { n.remove(); });
        Array.prototype.forEach.call(box.querySelectorAll('.mm-acc'), function (n) { if (/^\s*presets/i.test(n.textContent)) n.remove(); }); // the Pick tab shows them as pictures
      }

      // ---- Building ----
      function job(p) { var D = design(p); return Object.assign({}, p, { pieces: JSON.parse(JSON.stringify(pieces(D))) }); }
      var NAMES = {};
      function adopt(r) { // takes a packed model as the shown one and returns the engine's mesh list
        var box = {}, bone = {}, all = [BIG, BIG, BIG, -BIG, -BIG, -BIG];
        function note(b, q) { for (var c = 0; c < 3; c++) { b[c] = Math.min(b[c], q[c]); b[c + 3] = Math.max(b[c + 3], q[c + 3]); } }
        var out = r.entries.map(function (e) {
          note(box[e.bone] || (box[e.bone] = [BIG, BIG, BIG, -BIG, -BIG, -BIG]), e.box); note(all, e.box); bone[e.name] = e.bone; NAMES[e.name] = r.L.labels[e.name];
          return lazyPositions({ name: e.name, color: e.color, singlePart: true, bone: e.bone, mesh: e.mesh || placedMesh(e.tris, r.off) });
        });
        out.standing = true;
        view = { box: box, bone: bone, off: r.off, L: r.L, p: r.p, reach: Math.hypot(Math.max(-all[0], all[3]), Math.max(-all[2], all[5])) };
        Arcade.setRig(view);
        if (ui.pop) { var b = box['f' + ui.pop] || box.body; if (b && Arcade.env()) Arcade.burst([(b[0] + b[3]) / 2, b[4], (b[2] + b[5]) / 2], 9); Arcade.flick('f' + ui.pop, 14); ui.pop = 0; }
        if (r.L.bad.length && !r.draft && api) api.toast(r.L.bad.length === 1 ? 'One fidget piece does not fit here now and is left out' : r.L.bad.length + ' fidget pieces do not fit here now and are left out');
        return cache = out;
      }
      var asked = 0, slow = 0, fine = null, quick = null, later = null, seq = 0, shown = { seq: 0, key: '', draft: true }, started = false, sliding = false;
      function got(r) {
        if (!r.draft && r.seq === seq) slow = performance.now() - asked;
        if (r.seq < shown.seq || (r.seq === shown.seq && !shown.draft)) return; // something newer or better is on screen
        shown = { seq: r.seq, key: JSON.stringify(r.p), draft: r.draft }; later(adopt(r), r.seq === seq && !r.draft); sync();
      }
      function failed() { if (fine || quick) { fine = quick = null; shown.draft = true; api.rebuild(); } } // from now on it is built on the page
      function buildLater(p, a, done) { // one background builder makes the finished model, the other quick ones while a slider is held
        api = a; state = Object.assign({}, p);
        if (!started) {
          started = true; fine = builder(build, got, failed); quick = fine && builder(build, got, failed);
          document.addEventListener('pointerdown', function (e) { if (e.target && e.target.type === 'range') sliding = true; }, true);
          ['pointerup', 'pointercancel'].forEach(function (n) { window.addEventListener(n, function () { if (sliding) { sliding = false; a.rebuild(); } }, true); });
        }
        later = done;
        var q = job(p), key = JSON.stringify(q); sync();
        if (!fine || !quick || (key === shown.key && !shown.draft)) return false;
        q = { seq: ++seq, p: q, draft: false };
        if (!sliding) asked = performance.now();
        if (sliding || !shown.seq || slow > 700) quick.ask(Object.assign({}, q, { draft: true }));
        if (!sliding) fine.ask(q);
        return true;
      }
      function buildNow(p, a) { // on the page itself: for the check scripts, for browsers without workers and for an export that cannot wait
        if (a && a.toast) api = a;
        state = Object.assign({}, p);
        var q = job(p), key = JSON.stringify(q);
        if (cache && key === shown.key && !shown.draft) return cache;
        shown = { seq: ++seq, key: key, draft: false };
        var r = pack(build(q, false)); r.p = q; adopt(r); sync();
        return cache;
      }
      // Everything the way it lies on the bed: the body face up, the button on its foot, pieces face down with the peg up.
      function plate(p) {
        var list = cache, off = view.off, D = shape(), lo = -off[0], units = [], out = [], b = view.box.body;
        function flat(t, turned, group) { return { t: t, turned: turned, group: group }; }
        list.forEach(function (e) {
          if (e.bone === 'body') { units.push({ n: 'body', l: [[e.name, e.positions]] }); return; }
          if (e.bone === 'cap') { var c = units.filter(function (u) { return u.n === 'cap'; })[0]; if (!c) units.push(c = { n: 'cap', l: [] }); c.l.push([e.name, e.positions]); }
        });
        view.L.seats.forEach(function (S) {
          var K = kindOf(S.k); if (K.fused) return;
          var turned = K.parts.map(function (q, j) { // the slider's pad is printed inside its frame, so both turn over together
            var t = pegFit(baked(q[0]), j ? 0 : p.peg), o = new Float32Array(t.length), over = !INSIDE[q[0]], i;
            for (i = 0; i < t.length; i += 3) { o[i] = t[i]; o[i + 1] = over ? -t[i + 2] : t[i + 2]; o[i + 2] = over ? t[i + 1] : -t[i + 1]; }
            return ['fidget' + S.id + (j ? 'b' : ''), o];
          });
          if (K.id === 'slider') units.push({ n: 'f', l: turned }); else turned.forEach(function (q) { units.push({ n: 'f', l: [q] }); });
        });
        var x = b[0], z = b[5] + 5, deep = 0, wide = Math.max(b[3], b[0] + 80);
        units.forEach(function (u) {
          var min = [BIG, BIG, BIG], max = [-BIG, -BIG, -BIG], i, c;
          u.l.forEach(function (q) { var t = q[1]; for (i = 0; i < t.length; i++) { c = i % 3; if (t[i] < min[c]) min[c] = t[i]; if (t[i] > max[c]) max[c] = t[i]; } });
          var to = [0, -min[1], 0];
          if (u.n !== 'body') { // rows in front of the body
            if (x > b[0] && x + max[0] - min[0] > wide) { x = b[0]; z += deep + 4; deep = 0; }
            to[0] = x - min[0]; to[2] = z - min[2]; x += max[0] - min[0] + 4; deep = Math.max(deep, max[2] - min[2]);
          }
          u.l.forEach(function (q) { out.push({ name: q[0], positions: u.n === 'body' ? q[1] : shift(q[1], to[0], to[1], to[2]) }); });
        });
        return out;
      }
      function shift(t, x, y, z) { var o = new Float32Array(t.length); for (var i = 0; i < t.length; i += 3) { o[i] = t[i] + x; o[i + 1] = t[i + 1] + y; o[i + 2] = t[i + 2] + z; } return o; }
      function printPanel(box) {
        var l = el('ul', 'ic-kit'); box.appendChild(el('h3', 'ic-head', 'You also need')); box.appendChild(l);
        function fill() {
          l.innerHTML = '';
          l.appendChild(el('li', '', 'One MX-style key switch, any color. It clips in from above, then the button pushes onto its stem.'));
          var n = view ? view.L.seats.filter(function (S) { return S.k === 'roller'; }).length : 0;
          if (n) l.appendChild(el('li', '', (n > 1 ? n + ' pieces' : 'A piece') + ' of 1.75 mm filament, 10 mm long, as the axle of ' + (n > 1 ? 'each roller' : 'the roller') + '.'));
          l.appendChild(el('li', '', 'Fidget pieces snap into their sockets. PETG pegs last longer than PLA. Print one first and set Fidget peg fit in the Tune tab.'));
        }
        fill(); ui.syncs.push(fill);
      }
      var DOTS = [['Leaf', '#3f7d3a'], ['Lime', '#b6e04a'], ['Sunny', '#ffd166'], ['Orange', '#ff9f1c'], ['Red', '#ef476f'], ['Pink', '#ff7eb6'], ['Purple', '#7b5cff'], ['Sky', '#4cc9f0'], ['Mint', '#36c9a2'], ['Cocoa', '#8a4a2b'], ['Cream', '#fff1cf'], ['White', '#ffffff'], ['Silver', '#9aa5b1'], ['Slate', '#5c6b8a'], ['Ink', '#2b2233']];
      window.MM_STYLE_CARDS = Pics.sheet; // for tools/item-clicker/cards.mjs
      Arcade.onScore(function () { clicks++; sync(); return clicks; });
      var hint = 'Press the button. Flick the fidgets. Swipe elsewhere to turn the view';
      window.MM_GENERATOR = {
        code: 'MM-163', category: 'DESK // FIDGETS', title: 'Item Clicker', fileName: 'Item_Clicker', printerLink: '../index.html#map-screen',
        customStage: true, easyDraw: true, minFrame: 92, hideModelTab: true, coloredTabs: ['pick', 'fidgets', 'tune'], creaseShading: 38, sculpt: false,
        defaultColor: '#3f7d3a', palette: DOTS.map(function (c) { return { name: c[0], color: c[1] }; }), partNames: NAMES, parameters: PARAMS, openGroups: ['Shape', 'Size and texture', 'Fit for your printer'],
        presets: ITEMS.map(function (q, i) { return { label: q.name, values: Object.assign({}, BASE, { item: i }) }; }),
        tabs: [{ id: 'pick', label: 'Pick', hint: hint, mount: mountPick }, { id: 'fidgets', label: 'Fidgets', hint: 'Drag pieces on, move them, tap one to change it', mount: mountFidgets }, { id: 'tune', label: 'Tune', hint: hint, mount: mountTune }],
        build: buildNow, buildLater: buildLater, printMeshes: plate, printPanel: printPanel,
        onStage: function (e) { Arcade.start(e); hands(e.container); }, onFrame: Arcade.frame,
        embedState: { get: function () { return { load: LOAD, last: lastId }; }, set: function (v) { LOAD = v && v.load || {}; lastId = v && v.last || 0; } }
      };
