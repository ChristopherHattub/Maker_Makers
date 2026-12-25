      // ======================================================================================================
      // THE BUILDER: the drafting table, the glowing ends, tapping pieces and props, the toolbar and the Build tab.
      // Everything inside `table` uses the models' coordinates (z up); the group is turned to three.js's y up.
      // ======================================================================================================
      var T, S3, API, table, views = {}, sel = null, active = null, armed = '', ghost = null, undoL = [], redoL = [], ui = {}, lane = null, camWant = null, tabOn = null, busyUntil = 0, dirty = 0, buildT = 0, saveT = 0, calm = false, mats = {}, marks = [], legs = [], sparks = [], racing = false, STORE = 'mm-racetrack', embedded = false;
      try { calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; embedded = /[?&]embed=workshop\b/.test(location.search); } catch (e) { calm = false; }
      function el(tag, cls, text, on) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; if (tag === 'button') n.type = 'button'; if (on) n.addEventListener('click', on); return n; }
      function svg(d) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>'; }
      var ICON = {
        undo: '<path d="M8 5 3.500 9.500 8 14M4 9.500h10a5.500 5.500 0 0 1 0 11h-4"/>', redo: '<path d="m16 5 4.500 4.500L16 14M20 9.500H10a5.500 5.500 0 0 0 0 11h4"/>', fit: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>', bin: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
        left: '<path d="M14 6l-6 6 6 6"/>', right: '<path d="m10 6 6 6-6 6"/>', close: '<path d="m6 6 12 12M18 6 6 18"/>', flag: '<path d="M6 21V4M6 5h13l-3 4 3 4H6"/>', dice: '<rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="9" cy="9" r="1"/><circle cx="15" cy="15" r="1"/><circle cx="15" cy="9" r="1"/><circle cx="9" cy="15" r="1"/>', fresh: '<path d="M12 5v14M5 12h14"/>', link: '<path d="M9 15 15 9M8 11l-2 2a4 4 0 0 0 5.700 5.700l2-2M16 13l2-2a4 4 0 0 0-5.700-5.700l-2 2"/>', turn: '<path d="M19 12a7 7 0 1 1-2.200-5.100M19.500 3v5h-5"/>', wand: '<path d="m5 19 9-9M15 4v4M13 6h4M19 10v3M17.500 11.500h3M8 5v2M7 6h2"/>'
      };
      var MENU = [
        { id: 'track', label: 'Track', cards: ['straight', 'left', 'right', 'wideleft', 'wideright', 'cross', 'sl', 'sr'] },
        { id: 'hills', label: 'Ramps', cards: ['steepup', 'hairupleft', 'hairupright', 'up', 'upleft', 'upright', 'steepdown', 'hairdownleft', 'hairdownright', 'down', 'downleft', 'downright', 'hump', 'bankleft', 'bankright'], heads: { steepup: 'Build up', steepdown: 'Come down', hump: 'Humps and banks' } },
        { id: 'stunts', label: 'Stunts', cards: ['jump', 'loop'] },
        { id: 'props', label: 'Props' }, { id: 'ready', label: 'Ready-made' }, { id: 'style', label: 'Style' }
      ];

      function touch(ms) { busyUntil = Math.max(busyUntil, performance.now() + (ms || 700)); }
      function material(kind) {
        if (!mats[kind]) {
          var m = mats[kind] = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.52, metalness: 0 });
          if (kind === 'sel') { m.emissive = new T.Color('#00b8d9'); m.emissiveIntensity = 0.42; }
          if (kind === 'ghost' || kind === 'bad') { m.transparent = true; m.opacity = 0.82; m.emissive = new T.Color(kind === 'bad' ? '#ff2a2a' : '#00e5ff'); m.emissiveIntensity = kind === 'bad' ? 0.8 : 0.35; }
        }
        return mats[kind];
      }
      function meshOf(kind, id, x, y, z, a, mat) {
        var m = new T.Mesh(geometryOf(shapeOf(kind, id)), material(mat || 'base'));
        m.position.set(x, y, z); m.rotation.z = a * DEG; m.castShadow = m.receiveShadow = true;
        return m;
      }
      function pieceGroup(id, mat, parts) {
        var g = new T.Group();
        (parts || PIECES[id].parts).forEach(function (q) { g.add(meshOf('part', q[0], q[1], q[2], q[3], q[4], mat)); });
        return g;
      }

      // ---- keep the 3D table in step with the track ----
      function sync(drop) { // drop: new pieces fall into place one after the other
        var seen = {}, wait = 0, M = endMap(items);
        items.forEach(function (it) {
          var P = partsOf(it, M), v = views[it.u], key = it.id + '/' + it.r, look2 = P[P.length - 1][0] + P[0][0];
          seen[it.u] = 1;
          if (v && v.key !== key) { table.remove(v.g); v = null; }
          if (v && v.look !== look2) { table.remove(v.g); v.g = null; }
          if (!v) {
            v = views[it.u] = { g: null, key: key, props: {}, h: drop && !calm ? 70 : 0, vz: 0, wait: drop ? wait : 0 };
            wait += 0.07;
          }
          if (!v.g) {
            v.g = pieceGroup(it.id, '', P); v.look = look2;
            v.g.rotation.z = it.r * PI / 2;
            v.g.children.forEach(function (m) { m.userData = { u: it.u }; });
            table.add(v.g);
            v.g.visible = !(v.h && v.wait);
          }
          v.it = it;
          var keep = {};
          Object.keys(it.props).forEach(function (k) {
            var q = it.props[k], w = placeOf(it, k), o = v.props[k];
            keep[k] = 1;
            if (o && o.id !== q.id) { table.remove(o.m); o = null; }
            if (!o) { o = v.props[k] = { id: q.id, m: meshOf('prop', q.id, w.x, w.y, w.z, w.a), s: drop && !calm ? 0.01 : 1, vs: 0 }; o.m.userData = { u: it.u, slot: k }; table.add(o.m); }
            o.m.position.set(w.x, w.y, w.z); o.m.rotation.z = w.a * DEG;
          });
          Object.keys(v.props).forEach(function (k) { if (!keep[k]) { table.remove(v.props[k].m); delete v.props[k]; } });
        });
        Object.keys(views).forEach(function (u) { if (!seen[u]) { table.remove(views[u].g); Object.keys(views[u].props).forEach(function (k) { table.remove(views[u].props[k].m); }); delete views[u]; } });
        legs.forEach(function (m) { table.remove(m); });
        legs = [];
        towers(items).forEach(function (t) { t.parts.forEach(function (q) { var w = spot(t, 0, q[1]), m = meshOf('part', q[0], w[0], w[1], q[2], t.a + q[3]); m.userData = { u: t.u, leg: 1 }; table.add(m); legs.push(m); }); });
        highlight();
        touch(1200);
      }
      function highlight() {
        Object.keys(views).forEach(function (u) {
          var v = views[u], on = sel && sel.u === v.it.u;
          v.g.children.forEach(function (m) { m.material = material(on && !sel.slot ? 'sel' : 'base'); });
          Object.keys(v.props).forEach(function (k) { v.props[k].m.material = material(on && sel.slot === k ? 'sel' : 'base'); });
        });
        touch();
      }
      function recolor() { // the theme changed: refill the colours of every shape on the table
        repaintKey();
        Object.keys(shapes).forEach(function (k) { if (shapes[k].geo) geometryOf(shapes[k]); });
        touch();
      }

      // ---- glowing ends and prop spots ----
      var markGeo = null;
      function plusMark(big) {
        if (!markGeo) {
          var s = new T.Shape(), a = 5, b = 17;
          [[a, a], [a, b], [-a, b], [-a, a], [-b, a], [-b, -a], [-a, -a], [-a, -b], [a, -b], [a, -a], [b, -a], [b, a]].forEach(function (p, i) { s[i ? 'lineTo' : 'moveTo'](p[0], p[1]); });
          markGeo = { plus: new T.ExtrudeGeometry(s, { depth: 3, bevelEnabled: false }), disc: new T.CylinderGeometry(27, 29, 4, 40), ring: new T.RingGeometry(31, 36, 48), dot: new T.CylinderGeometry(13, 14.5, 4, 28), dotRing: new T.RingGeometry(16, 19, 36), hit: new T.CylinderGeometry(38, 38, 26, 16), hitS: new T.CylinderGeometry(21, 21, 30, 12) };
          ['disc', 'dot', 'hit', 'hitS'].forEach(function (k) { markGeo[k].rotateX(PI / 2); });
          mats.on = new T.MeshBasicMaterial({ color: '#00e5ff' }); mats.off = new T.MeshBasicMaterial({ color: '#3f6ea8' }); mats.go = new T.MeshBasicMaterial({ color: '#00ff9d' }); mats.ink = new T.MeshBasicMaterial({ color: '#06152d' }); mats.glow = new T.MeshBasicMaterial({ color: '#00e5ff', transparent: true, opacity: 0.6, side: 2, depthWrite: false }); mats.glowGo = new T.MeshBasicMaterial({ color: '#00ff9d', transparent: true, opacity: 0.6, side: 2, depthWrite: false }); mats.none = new T.MeshBasicMaterial({ visible: false });
        }
        var g = new T.Group(), d = new T.Mesh(big ? markGeo.disc : markGeo.dot, mats.on), p = new T.Mesh(markGeo.plus, mats.ink), r = new T.Mesh(big ? markGeo.ring : markGeo.dotRing, mats.glow), h = new T.Mesh(big ? markGeo.hit : markGeo.hitS, mats.none);
        if (!big) { p.scale.set(0.48, 0.48, 1); }
        p.position.z = 1.6; r.position.z = 0.6; h.position.z = 8;
        g.add(d, p, r, h); g.userData = { disc: d, ring: r, hit: h };
        return g;
      }
      function spotMark(w, k) { // a green spot for a prop
        var g = plusMark(false), y = k[0] === 'r' || k[0] === 'o' ? 0 : 17, a = w.a * DEG;
        g.position.set(w.x - Math.sin(a) * y, w.y + Math.cos(a) * y, w.z + (k[0] === 'r' ? 4 : k[0] === 'o' ? 10 : 3));
        g.userData.disc.material = mats.go; g.userData.ring.material = mats.glowGo;
        g.userData.hit.userData = { mark: marks.length };
        table.add(g);
        return g;
      }
      function editOn() { var b = document.getElementById('mm-body-model'); return !b || b.hidden; } // the Parametric tab shows the track, but only the Build tab changes pieces
      function marksNow() {
        var it;
        marks.forEach(function (m) { table.remove(m.g); });
        marks = [];
        if (racing || embedded || !editOn()) return;
        if (drag && drag.kind === 'prop') { // where it can go
          drag.spots.forEach(function (q) { it = q.it; var old = it.props[q.slot], g; it.props[q.slot] = { id: drag.id, lane: 0 }; g = spotMark(placeOf(it, q.slot), q.slot); if (old) it.props[q.slot] = old; else delete it.props[q.slot]; marks.push({ g: g, slot: q }); });
        } else if (armed) {
          items.forEach(function (it) {
            slotsFor(it, armed).forEach(function (k) {
              var q = { it: it, slot: k, id: armed }, w, g;
              it.props[k] = { id: armed, lane: 0 };
              var ok = propOk(q); w = placeOf(it, k);
              delete it.props[k];
              if (!ok) return;
              g = spotMark(w, k);
              marks.push({ g: g, slot: q });
            });
          });
        } else {
          var all = items;
          if (drag) items = items.filter(function (i) { return i.u !== drag.u; }); // the ends as they are without the lifted piece
          var E = openEnds(); items = all;
          E.forEach(function (e) {
            var g = plusMark(true), on = drag || (active && endKey(active) === endKey(e));
            g.position.set(e.x * HALF + COS[e.o] * 42, e.y * HALF + SIN[e.o] * 42, e.z * LEVEL + 4);
            g.userData.disc.material = on ? mats.on : mats.off; g.userData.ring.visible = !!on;
            if (!on || drag) g.scale.setScalar(0.72);
            g.userData.hit.userData = { mark: marks.length };
            marks.push({ g: g, end: e, on: on }); table.add(g);
          });
        }
        touch();
      }
      function showGhost(id) { // what a card would add (or swap)
        if (ghost) { table.remove(ghost); ghost = null; }
        if (id && !racing) {
          var sw = swapFor(id), it = sw || (active && pieceAt(id, active));
          if (it) {
            ghost = pieceGroup(id, whyNot(it, sw ? sel.u : 0) ? 'bad' : 'ghost');
            ghost.position.set(it.x * HALF, it.y * HALF, it.z * LEVEL + 1.2); ghost.rotation.z = it.r * PI / 2;
            ghost.children.forEach(function (m) { m.castShadow = false; });
            table.add(ghost);
          }
        }
        touch();
      }

      // ---- changing the track ----
      function change(fn, drop) {
        var before = snapshot(), r = fn();
        if (r === false || snapshot() === before) return r;
        undoL.push(before); if (undoL.length > 100) undoL.shift(); redoL = [];
        after(drop === undefined ? true : drop);
        return r;
      }
      function travel(a, b) { if (!a.length) return; b.push(snapshot()); restore(a.pop()); sel = null; active = null; after(true); }
      function after(drop) {
        if (sel && !get(sel.u)) sel = null;
        if (sel && sel.slot && !get(sel.u).props[sel.slot]) sel = null;
        var R = route(), O = openEnds();
        ui.route = R;
        if (active) active = O.filter(function (e) { return endKey(e) === endKey(active); })[0] || null;
        if (!active && O.length) active = O[O.length - 1];
        showGhost(''); sync(drop); marksNow(); refresh(); tools(); frame(false);
        clearTimeout(buildT); dirty = 1; buildT = setTimeout(flush, 900);
        clearTimeout(saveT); saveT = setTimeout(save, 400);
      }
      function flush() { clearTimeout(buildT); if (dirty && API) { dirty = 0; API.rebuild(); } }
      function save() { try { localStorage.setItem(STORE, JSON.stringify({ items: JSON.parse(snapshot()), look: look, car: car, rivals: rivals, opt: opt })); } catch (e) { /* storage blocked: the track just is not kept */ } }
      function load() {
        try {
          var d = JSON.parse(localStorage.getItem(STORE) || 'null');
          if (!d || !d.items || !d.items.length) return false;
          restore(d.items);
          if (d.look && THEMES.some(function (t) { return t.id === d.look.theme; })) look = { theme: d.look.theme, colors: d.look.colors || {} };
          if (d.car && CARS[d.car.id]) car = d.car;
          savedOpt = cleanOpt(d.opt);
          if (typeof d.rivals === 'number') rivals = d.rivals;
          return items.some(function (i) { return i.id === 'start'; });
        } catch (e) { return false; }
      }
      function swapFor(id) { // the chosen piece as another piece of the same shape, or null
        var it = sel && !sel.slot && get(sel.u);
        if (!it || it.id === 'start' || it.id === id || PIECES[id].fits !== PIECES[it.id].fits) return null;
        return { u: it.u, id: id, x: it.x, y: it.y, z: it.z, r: it.r, props: it.props };
      }
      function addPiece(id) {
        var sw = swapFor(id), why, it;
        if (armed) arm('');
        if (sw) {
          why = whyNot(sw, sel.u);
          if (why) { say(why); return; }
          change(function () { it = get(sel.u); it.id = id; Object.keys(it.props).forEach(function (k) { var q = it.props[k]; delete it.props[k]; if (slotsFor(it, q.id).indexOf(k) >= 0) it.props[k] = q; }); });
          return;
        }
        if (!active) { say(ui.route.closed ? 'The circuit is closed. Tap a piece to swap or remove it' : 'Tap a glowing end first'); return; }
        it = pieceAt(id, active); why = whyNot(it);
        if (why) { say(why); return; }
        change(function () {
          var e = active; sel = null;
          it.u = ++uid; items.push(it);
          active = walk(ends(it)[1], endMap(items)); // through a crossing that was already there
          if (active && endKey(active) === endKey(e)) active = null;
        });
        if (ui.route.closed && !openEnds().length) cheer();
      }
      function removeSel() {
        if (!sel) return;
        var it = get(sel.u), s = sel;
        if (!s.slot && it.id === 'start') { say('Every track keeps its start line'); return; }
        if (!s.slot && !towersClash(items) && towersClash(items.filter(function (q) { return q.u !== s.u; }))) { say('This piece holds up the road above it. Take that off first'); return; }
        change(function () {
          if (s.slot) { delete it.props[s.slot]; return; }
          var back = ends(it)[0];
          items = items.filter(function (q) { return q.u !== s.u; });
          var m = endMap(items)[endKey(back, true)];
          active = m || null;
        }, false);
        sel = null; highlight(); tools(); refresh();
      }
      function chainEnds() { // the open end in use and the other end of the same run
        var e = active, M = endMap(items);
        if (!e) return null;
        var b = walk(ends(get(e.u))[THROUGH[e.n]], M);
        return b && endKey(b) !== endKey(e) ? [e, b] : null;
      }
      function closeLoop() {
        var c = chainEnds();
        if (!c) { say('Nothing to close here'); return; }
        var L = connect(c[0], c[1]) || connect(c[0], c[1], { hills: true, limit: 16000 });
        if (!L) { say('No room to close it from here. Take a piece off, or go on from the other end'); return; }
        change(function () { L.forEach(function (q) { q.u = ++uid; items.push(q); }); active = null; sel = null; });
        if (ui.route.closed) cheer();
      }
      function cheer() { say('Circuit closed! Press "Try it out!"', 'good'); if (!calm) { ui.go.classList.remove('rt-hop'); void ui.go.offsetWidth; ui.go.classList.add('rt-hop'); } }
      function arm(id) {
        armed = armed === id ? '' : id; sel = null; highlight(); tools(); marksNow(); refresh();
        if (armed && !marks.length) say('No free spot for this one. ' + (PROPS[armed].kind === 'road' && !PROPS[armed].half ? 'It needs a straight piece' : 'Add a few more pieces'));
      }
      function placeProp(q) {
        var good = armed;
        change(function () { q.it.props[q.slot] = { id: q.id, lane: 0 }; });
        armed = good; marksNow(); refresh();
      }

      // ---- pointer ----
      var caster, ndc, press = null;
      function pick(x, y, pieces) { // pieces: look past the marks
        var r = S3.renderer.domElement.getBoundingClientRect(), L = [], h;
        ndc.set((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2); caster.setFromCamera(ndc, S3.camera);
        h = !pieces && caster.intersectObjects(marks.map(function (m) { return m.g.userData.hit; }), false)[0];
        if (h) return { mark: marks[h.object.userData.mark] };
        Object.keys(views).forEach(function (u) { if (views[u].g.visible) L = L.concat(views[u].g.children); Object.keys(views[u].props).forEach(function (k) { L.push(views[u].props[k].m); }); });
        h = caster.intersectObjects(L.concat(legs), false)[0];
        return h ? h.object.userData : null;
      }
      function tap(x, y) {
        var h = pick(x, y);
        if (!h) { if (sel) { sel = null; highlight(); tools(); refresh(); } return; }
        if (h.mark) {
          if (h.mark.slot) placeProp(h.mark.slot); else { active = h.mark.end; sel = null; highlight(); tools(); marksNow(); refresh(); }
          return;
        }
        if (armed) return;
        sel = sel && sel.u === h.u && sel.slot === h.slot ? null : { u: h.u, slot: h.slot };
        highlight(); tools(); refresh();
        if (sel && !sel.slot) showSwaps();
      }
      function showSwaps() { // open the menu page that can swap this piece
        var it = get(sel.u);
        if (it.id === 'start') return;
        var here = MENU.filter(function (m) { return m.id === ui.page; })[0], hit = function (m) { return m.cards && m.cards.some(function (c) { return c !== it.id && PIECES[c].fits === PIECES[it.id].fits; }); };
        if (here && here.cards && !hit(here)) { var m = MENU.filter(hit)[0]; if (m) showPage(m.id); }
      }
      function tools() { // the little bar at the chosen piece or prop
        var bar = ui.bar, it = sel && get(sel.u);
        bar.innerHTML = '';
        if (!it) { bar.hidden = true; return; }
        bar.hidden = false;
        var P = sel.slot ? PROPS[it.props[sel.slot].id] : PIECES[it.id], add = function (icon, label, fn) { var b = el('button', 'rt-tool', '', fn); b.innerHTML = svg(ICON[icon]); b.title = label; b.setAttribute('aria-label', label); bar.appendChild(b); return b; };
        bar.appendChild(el('span', 'rt-toolname', P.name));
        if (!sel.slot) add('turn', 'Turn', turnPiece);
        if (sel.slot && sel.slot[0] === 'r' && P.half && opt.lanes > 1) {
          var step2 = function (d) { return function () { var q = it.props[sel.slot], n = clamp((q.lane || 0) + d, 1 - opt.lanes, opt.lanes - 1); if (n !== q.lane) change(function () { q.lane = n; }, false); }; };
          add('left', 'Other lane, left', step2(1)); add('right', 'Other lane, right', step2(-1));
        }
        if (sel.slot || it.id !== 'start') add('bin', 'Remove', removeSel);
        add('close', 'Done', function () { sel = null; highlight(); tools(); refresh(); });
      }
      function placeBar() {
        var it = sel && get(sel.u);
        if (!it) return;
        var w = sel.slot ? placeOf(it, sel.slot) : (function () { var P = PIECES[it.id], q = (P.frames || P.path)[((P.frames || P.path).length / 2) | 0], c = toWorld(it, q[0], q[1], q[2]); return { x: c[0], y: c[1], z: c[2] }; })();
        var v = new T.Vector3(w.x, w.z + (sel.slot ? 30 : 22), -w.y).project(S3.camera), c = S3.container, W = c.clientWidth, H = c.clientHeight, b = ui.bar;
        var x = clamp((v.x + 1) / 2 * W - b.offsetWidth / 2, 6, W - b.offsetWidth - 6), y = clamp((1 - v.y) / 2 * H - b.offsetHeight - 26, 46, H - b.offsetHeight - 60);
        b.style.transform = 'translate(' + x.toFixed(0) + 'px,' + y.toFixed(0) + 'px)';
      }
      var sayT = 0;
      function say(t, kind) { ui.toast.textContent = t; ui.toast.className = 'rt-say is-on' + (kind ? ' is-' + kind : ''); clearTimeout(sayT); sayT = setTimeout(function () { ui.toast.className = 'rt-say'; }, 3600); }

      // ---- the Parametric tab: the whole track in another make ----
      var savedOpt = null, loading = 0, before = null; // before: the track as it was before a wider road pushed props off it
      function cleanOpt(o) { o = o || {}; var n = function (k, a, b, d) { return clamp(Math.round(typeof o[k] === 'number' ? o[k] : d), a, b); }; return { lanes: n('lanes', 1, 4, 2), rails: n('rails', 0, 2, 1), lines: n('lines', 0, 1, 1), legs: n('legs', 0, 2, 1), fit: n('fit', 0, 2, 1) }; }
      function useSaved() { if (savedOpt && JSON.stringify(savedOpt) !== JSON.stringify(cleanOpt(opt))) { API.setParams(savedOpt); } else savedOpt = null; }
      function getKit(n) { // the parts for another road width are a file of their own
        if (loading === n) return;
        loading = n; say('Fetching the ' + (n === 1 ? 'one' : n) + '-lane parts');
        var s = document.createElement('script');
        s.src = 'shared/models-racetrack-' + n + '.js';
        s.onload = function () { loading = 0; ui.toast.className = 'rt-say'; API.rebuild(); };
        s.onerror = function () { loading = 0; s.remove(); savedOpt = null; API.setParams({ lanes: opt.lanes }); say('The parts for this road width did not load. Check your connection and try again'); };
        document.head.appendChild(s);
      }
      function takeOptions(params) { // called with every build: has something in the Parametric tab changed?
        var want = cleanOpt(params), was = cleanOpt(opt), trust = !!savedOpt, off = 0, bad = '', now;
        if (JSON.stringify(want) === JSON.stringify(was)) return;
        if (!kitOf(want.lanes)) { getKit(want.lanes); return; }
        now = snapshot();
        if (before && before.after === now) restore(before.items); else before = null; // back to the full track first
        var full = snapshot(), set = function (o) { if (o.lanes !== opt.lanes) useKit(o.lanes); Object.assign(opt, o); legK = [0.75, 1, 1.5][opt.legs]; reshape(); };
        set(want);
        if (!trust && (want.lanes !== was.lanes || want.legs !== was.legs)) {
          items.some(function (it) { var pr = it.props, w; it.props = {}; w = PIECES[it.id].no ? PIECES[it.id].name + ' only works with up to ' + PIECES[it.id].no + ' lanes' : ''; it.props = pr; bad = w; return w; });
          if (!bad) { var P = items.map(function (it) { var q = it.props; it.props = {}; return q; }); items.some(function (it) { bad = whyNot(it); return bad; }); items.forEach(function (it, i) { it.props = P[i]; }); if (bad) bad = 'The track is too tight for that: ' + bad.charAt(0).toLowerCase() + bad.slice(1); }
          if (bad) { set(was); restore(now); API.setParams(was); say(bad); return; }
          items.forEach(function (it) { off += tidyProps(it); });
        }
        savedOpt = null;
        before = off ? { items: full, after: snapshot() } : null;
        if (off) { undoL.push(now); redoL = []; say(off === 1 ? 'One prop had no room and came off' : off + ' props had no room and came off'); }
        Object.keys(views).forEach(function (u) { table.remove(views[u].g); Object.keys(views[u].props).forEach(function (k) { table.remove(views[u].props[k].m); }); }); views = {};
        after(false); dirty = 0; clearTimeout(buildT);
      }

      // ---- the Build tab ----
      function card(label, img, on) {
        var b = el('button', 'mm-gcard rt-card', '', on), p = el('span', 'mm-gcard-ico');
        if (img.charAt(0) === '<') p.innerHTML = img; else { var i = el('img', 'rt-pic'); i.src = img; i.alt = ''; i.draggable = false; p.appendChild(i); }
        b.appendChild(p); b.appendChild(el('span', 'mm-gcard-name', label));
        b.setAttribute('aria-pressed', 'false');
        return b;
      }
      function showPage(id) {
        ui.page = id;
        MENU.forEach(function (m) { ui.pages[m.id].hidden = m.id !== id; ui.rail[m.id].setAttribute('aria-selected', String(m.id === id)); });
        if (id !== 'props' && armed) arm('');
        if (id === 'ready') readyCards();
      }
      function mount(box, api) {
        API = api;
        var root = el('div', 'mm-garage rt'), head = el('div', 'mm-garage-head'), rail = el('div', 'mm-garage-rail'), acts = el('div', 'rt-acts');
        ui.title = el('div', 'mm-garage-title', 'RACETRACK'); head.appendChild(ui.title); ui.stat = {};
        [['pieces', 'Pieces'], ['length', 'Length'], ['size', 'Table'], ['high', 'Height']].forEach(function (s) {
          var r = el('div', 'mm-stat'), b = el('span', 'mm-stat-bar'), f = el('i'), v = el('b');
          b.appendChild(f); r.appendChild(el('span', '', s[1])); r.appendChild(b); r.appendChild(v); head.appendChild(r); ui.stat[s[0]] = [f, v];
        });
        ui.hint = el('div', 'rt-hint'); ui.hint.setAttribute('role', 'status'); head.appendChild(ui.hint);
        [['close', 'link', 'Close the loop', closeLoop], ['deco', 'wand', 'Add props for me', function () { var n = 0; change(function () { n = decorate(); return n > 0; }); if (!n) say('Every spot is taken or too tight'); }], ['dice', 'dice', 'Surprise me', function () { var ok; change(function () { ok = surprise(); active = null; sel = null; return ok; }); if (ok) { frame(true); cheer(); } }], ['fresh', 'fresh', 'New track', function () { change(function () { newTrack(); active = ends(items[0])[1]; sel = null; armed = ''; }); frame(true); showPage('track'); }]].forEach(function (a) {
          var b = el('button', 'rt-act', '', a[3]); b.innerHTML = svg(ICON[a[1]]); b.appendChild(el('span', '', a[2])); ui[a[0]] = b; acts.appendChild(b);
        });
        rail.setAttribute('role', 'tablist');
        ui.pages = {}; ui.rail = {}; ui.cards = {}; ui.props = {}; ui.themes = {};
        MENU.forEach(function (m) {
          var b = ui.rail[m.id] = el('button', 'mm-grail-btn', m.label, function () { showPage(m.id); }), p = ui.pages[m.id] = el('div', 'mm-garage-page');
          b.setAttribute('role', 'tab'); rail.appendChild(b);
          var grid = function (cls) { var g = el('div', 'mm-gcards' + (cls || '')); p.appendChild(g); return g; }, g;
          if (m.cards) {
            g = m.heads ? null : grid();
            m.cards.forEach(function (id) {
              if (m.heads && m.heads[id]) { p.appendChild(el('h3', 'mm-garage-sec', m.heads[id])); g = grid(); }
              var c = ui.cards[id] = card(PIECES[id].name, PIECES[id].pic, function () { if (c.dataset.why && !swapFor(id)) { say(c.dataset.why); return; } addPiece(id); });
              c.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') showGhost(id); });
              c.addEventListener('pointerleave', function () { if (!drag) showGhost(''); });
              cardDrag(c, 'piece', id);
              g.appendChild(c);
            });
          } else if (m.id === 'props') {
            [['road', 'On the road'], ['over', 'Over the road'], ['side', 'Beside the road']].forEach(function (k) {
              p.appendChild(el('h3', 'mm-garage-sec', k[1])); g = grid();
              Object.keys(PROPS).forEach(function (id) { if (PROPS[id].kind === k[0]) { ui.props[id] = card(PROPS[id].name, PROPS[id].pic, function () { arm(id); }); cardDrag(ui.props[id], 'prop', id); g.appendChild(ui.props[id]); } });
            });
          } else if (m.id === 'ready') {
            g = grid(' rt-two');
            ui.ready = {};
            READY.forEach(function (r) { if (r.hidden) return; var c = ui.ready[r.id] = card(r.name, plan(r.id), function () { if (c.classList.contains('is-off')) { say('This one does not work with ' + opt.lanes + ' lanes'); return; } change(function () { readyMade(r.id); active = null; sel = null; }); frame(true); }); c.appendChild(el('span', 'rt-note', r.note)); g.appendChild(c); });
          } else {
            g = grid(' rt-two');
            THEMES.forEach(function (t) {
              var c2 = function (r) { return t.c[r] || COLORS[r]; }, s = '<svg viewBox="0 0 90 34" aria-hidden="true"><rect x="3" y="4" width="84" height="26" rx="3" fill="' + c2('support') + '"/><rect x="3" y="6" width="84" height="19" fill="' + c2('road') + '"/><g fill="' + c2('railA') + '"><rect x="3" y="4" width="84" height="4"/><rect x="3" y="23" width="84" height="4"/></g><g fill="' + c2('railB') + '">' + [17, 45, 73].map(function (x) { return '<rect x="' + x + '" y="4" width="14" height="4"/><rect x="' + (x - 14) + '" y="23" width="14" height="4"/>'; }).join('') + '</g><g fill="' + c2('line') + '"><rect x="9" y="14.500" width="14" height="2"/><rect x="38" y="14.500" width="14" height="2"/><rect x="67" y="14.500" width="14" height="2"/></g></svg>';
              ui.themes[t.id] = card(t.name, s, function () { look = { theme: t.id, colors: {} }; recolor(); refresh(); dirty = 1; clearTimeout(buildT); buildT = setTimeout(flush, 500); save(); });
              g.appendChild(ui.themes[t.id]);
            });
            p.appendChild(el('p', 'mm-note', 'Single colors can be changed in the Color tool.'));
          }
          root.appendChild(p);
        });
        root.insertBefore(rail, root.firstChild); root.insertBefore(acts, rail); root.insertBefore(head, acts);
        box.appendChild(root);
        showPage('track');
      }
      function readyCards() { // which ready-made tracks work with this number of lanes
        if (ui.readyFor === opt.lanes + '/' + opt.legs) return;
        ui.readyFor = opt.lanes + '/' + opt.legs;
        Object.keys(ui.ready).forEach(function (id) { ui.ready[id].classList.toggle('is-off', !canMake(id)); });
      }
      function plan(id) { // a ready-made track from above, as a line drawing
        var keep = snapshot(), u = uid, d = '', b, R, over = '';
        readyMade(id); R = route(); b = bounds();
        R.list.forEach(function (q) {
          var P = PIECES[q.it.id].path.length ? PIECES[q.it.id].path : PIECES[q.it.id].frames, L = P.filter(function (z, k) { return k % 4 === 0 || k === P.length - 1; }).map(function (z) { var w = toWorld(q.it, z[0], z[1], z[2]); return w; }), h = q.it.z > 0 || PIECES[q.it.id].end[3] ? 1 : 0;
          if (q.from) L.reverse();
          var s = L.map(function (w, k) { return (k ? 'L' : 'M') + w[0].toFixed(0) + ' ' + (-w[1]).toFixed(0); }).join('');
          if (h) over += s; else d += s;
        });
        var g = function (s) { return s ? '<path d="' + s + '" fill="none" stroke="#00e5ff" stroke-width="66" stroke-linecap="round" stroke-linejoin="round"/><path d="' + s + '" fill="none" stroke="#123463" stroke-width="46" stroke-linecap="round" stroke-linejoin="round"/>' : ''; };
        var out = '<svg class="rt-plan" viewBox="' + [b.x0 - 10, -b.y1 - 10, b.x1 - b.x0 + 20, b.y1 - b.y0 + 20].map(Math.round).join(' ') + '" aria-hidden="true">' + g(d) + g(over) + '<path d="M75 -34V34" stroke="#fff" stroke-width="20" stroke-dasharray="14 9"/></svg>';
        restore(keep); uid = u;
        return out;
      }
      function refresh() {
        if (!ui.title) return;
        var R = ui.route || route(), b = bounds(), sx = Math.round(b.x1 - b.x0) / 10, sy = Math.round(b.y1 - b.y0) / 10, open = openEnds().length, chosen = sel && !sel.slot && get(sel.u);
        ui.stat.pieces[0].style.width = clamp(items.length / 40, 0.03, 1) * 100 + '%'; ui.stat.pieces[1].textContent = items.length;
        ui.stat.length[0].style.width = clamp(R.length / 6000, 0.03, 1) * 100 + '%'; ui.stat.length[1].textContent = (R.length / 1000).toFixed(1) + ' m';
        ui.stat.size[0].style.width = clamp(Math.max(sx, sy) / 200, 0.03, 1) * 100 + '%'; ui.stat.size[1].textContent = Math.round(sx) + 'x' + Math.round(sy) + ' cm';
        ui.stat.high[0].style.width = clamp(b.h / 400, 0.03, 1) * 100 + '%'; ui.stat.high[1].textContent = Math.round(b.h / 10) + ' cm';
        ui.title.textContent = R.closed ? 'CIRCUIT' : 'RACETRACK';
        ui.hint.textContent = armed ? 'Tap a green spot to place it' : chosen && chosen.id !== 'start' ? 'Pick a lit card to swap this piece, or drag it somewhere else' : R.closed && !open ? 'The circuit is closed. Try it out, or add props' : items.length < 2 ? 'Tap a piece to click it onto the glowing end, or drag it onto the table' : active && active.z ? 'You are on level ' + active.z + ' of ' + TOP_LEVEL + '. The towers stand themselves under the road' : 'Keep going from the glowing end, or close the loop';
        ui.close.disabled = !chainEnds() || items.length < 2;
        Object.keys(ui.cards).forEach(function (id) {
          var c = ui.cards[id], sw = swapFor(id), why = sw ? whyNot(sw, sel.u) : active ? whyNot(pieceAt(id, active)) : 'The circuit is closed. Tap a piece to swap or remove it';
          c.dataset.why = why; c.classList.toggle('is-off', !!why); c.classList.toggle('is-swap', !!sw && !why); c.title = why || PIECES[id].name;
          c.setAttribute('aria-pressed', String(!!(chosen && chosen.id === id)));
        });
        Object.keys(ui.props).forEach(function (id) { ui.props[id].setAttribute('aria-pressed', String(armed === id)); });
        Object.keys(ui.themes).forEach(function (id) { ui.themes[id].setAttribute('aria-pressed', String(look.theme === id && !Object.keys(look.colors).length)); });
        ui.undo.disabled = !undoL.length; ui.redo.disabled = !redoL.length;
        ui.go.classList.toggle('is-dim', R.list.length < 2);
      }

      // ---- camera ----
      function frame(all) { // glide so that the whole track is in view (all), or only when the working end is out of view
        if (!S3 || racing) return;
        var b = bounds(), cam = S3.camera, c = S3.controls, e = active;
        if (e) { b.x0 = Math.min(b.x0, e.x * HALF + COS[e.o] * 110); b.x1 = Math.max(b.x1, e.x * HALF + COS[e.o] * 110); b.y0 = Math.min(b.y0, e.y * HALF + SIN[e.o] * 110); b.y1 = Math.max(b.y1, e.y * HALF + SIN[e.o] * 110); }
        var pts = [], i;
        for (i = 0; i < 8; i++) pts.push(new T.Vector3(i & 1 ? b.x1 : b.x0, i & 4 ? b.h : 0, -(i & 2 ? b.y1 : b.y0)));
        var low = S3.container.clientHeight < 430 ? -0.62 : -0.95;
        if (!all && pts.every(function (p) { var q = p.clone().project(cam); return Math.abs(q.x) < 0.97 && q.y < 0.95 && q.y > low && q.z < 1; })) return;
        var mid = new T.Vector3((b.x0 + b.x1) / 2, 0, -(b.y0 + b.y1) / 2), back = cam.position.clone().sub(c.target).normalize(), right = new T.Vector3().crossVectors(new T.Vector3(0, 1, 0), back).normalize(), up = new T.Vector3().crossVectors(back, right), small = S3.container.clientHeight < 430, t = Math.tan(cam.fov * DEG / 2) * (small ? 0.72 : 0.86), a = cam.aspect, need = 470;
        pts.forEach(function (p) { p.sub(mid); need = Math.max(need, Math.abs(p.dot(right)) / (t * a) + p.dot(back), Math.abs(p.dot(up)) / t + p.dot(back)); });
        if (small) mid.addScaledVector(up, -need * 0.07); // clear of the buttons
        mid.y = Math.max(-60, mid.y);
        camWant = { t: mid, d: need };
        touch(1500);
      }
      function moveCamera(dt) {
        if (!camWant) return false;
        var c = S3.controls, cam = S3.camera, k = calm ? 1 : 1 - Math.exp(-5.5 * dt), dir = cam.position.clone().sub(c.target), d = dir.length();
        c.target.lerp(camWant.t, k);
        cam.position.copy(c.target).addScaledVector(dir.normalize(), d + (camWant.d - d) * k);
        if (Math.abs(camWant.d - d) < 0.5 && c.target.distanceTo(camWant.t) < 0.5) camWant = null;
        return true;
      }

      // ---- stage ----
      function gridTexture() {
        var c = document.createElement('canvas'), g = c.getContext('2d'), i;
        c.width = c.height = 512; g.fillStyle = '#0b2856'; g.fillRect(0, 0, 512, 512);
        g.strokeStyle = 'rgba(0,229,255,0.10)'; g.lineWidth = 2;
        for (i = 1; i < 6; i++) { g.beginPath(); g.moveTo(i * 512 / 6, 0); g.lineTo(i * 512 / 6, 512); g.moveTo(0, i * 512 / 6); g.lineTo(512, i * 512 / 6); g.stroke(); }
        g.strokeStyle = 'rgba(0,229,255,0.42)'; g.lineWidth = 5; g.strokeRect(0, 0, 512, 512);
        var t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8;
        return t;
      }
      function layMat() { // the blueprint mat grows with the track, in whole 150 mm squares
        var b = bounds(), n = function (v) { return (Math.ceil(Math.abs(v) / 150) + 2) * 150; }, w = [-Math.max(900, n(b.x0)), -Math.max(750, n(b.y0)), Math.max(1200, n(b.x1)), Math.max(900, n(b.y1))], key = w.join();
        if (ui.mat && ui.mat.key === key) return w;
        if (ui.mat) { table.remove(ui.mat.m); ui.mat.m.geometry.dispose(); }
        var s = new T.Shape(), r = 40, g, p, i, uv, m;
        s.moveTo(w[0] + r, w[1]); s.lineTo(w[2] - r, w[1]); s.quadraticCurveTo(w[2], w[1], w[2], w[1] + r); s.lineTo(w[2], w[3] - r); s.quadraticCurveTo(w[2], w[3], w[2] - r, w[3]); s.lineTo(w[0] + r, w[3]); s.quadraticCurveTo(w[0], w[3], w[0], w[3] - r); s.lineTo(w[0], w[1] + r); s.quadraticCurveTo(w[0], w[1], w[0] + r, w[1]);
        g = new T.ExtrudeGeometry(s, { depth: 8, bevelEnabled: false, curveSegments: 10 }); g.translate(0, 0, -8.15);
        p = g.attributes.position; uv = g.attributes.uv;
        for (i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 150, p.getY(i) / 150 + 0.5);
        if (!mats.mat) { mats.mat = new T.MeshStandardMaterial({ map: gridTexture(), roughness: 0.93 }); mats.matEdge = new T.MeshStandardMaterial({ color: '#00a9c4', roughness: 0.8 }); }
        m = new T.Mesh(g, [mats.mat, mats.matEdge]); m.receiveShadow = true; table.add(m);
        ui.mat = { m: m, key: key, w: w };
        return w;
      }
      function onStage(stage) {
        T = stage.THREE; S3 = stage; caster = new T.Raycaster(); ndc = new T.Vector2();
        table = new T.Group(); table.rotation.x = -PI / 2; stage.scene.add(table);
        S3.scene.add(S3.key.target); S3.keyHome = S3.key.position.clone(); S3.farHome = S3.camera.far; S3.fovHome = S3.camera.fov;
        repaintKey();
        var c = stage.container, dom = stage.renderer.domElement;
        ui.over = el('div', 'rt-over');
        ui.bar = el('div', 'rt-bar'); ui.bar.hidden = true;
        ui.toast = el('div', 'rt-say'); ui.toast.setAttribute('role', 'status');
        ui.corner = el('div', 'rt-corner');
        [['undo', 'Undo', function () { travel(undoL, redoL); }], ['redo', 'Redo', function () { travel(redoL, undoL); }], ['fit', 'See the whole track', function () { frame(true); }]].forEach(function (a) { var b = ui[a[0]] = el('button', 'rt-tool', '', a[2]); b.innerHTML = svg(ICON[a[0]]); b.title = a[1]; b.setAttribute('aria-label', a[1]); ui.corner.appendChild(b); });
        ui.go = el('button', 'rt-go', '', function () { startGame(); });
        ui.go.innerHTML = svg(ICON.flag) + '<span>Try it out!</span>';
        ui.drop = el('div', 'rt-drop'); ui.drop.innerHTML = svg(ICON.bin) + '<span>Drop here to remove</span>'; ui.drop.hidden = true;
        [ui.bar, ui.drop, ui.toast, ui.corner, ui.go].forEach(function (n) { ui.over.appendChild(n); });
        c.appendChild(ui.over);
        c.addEventListener('pointerdown', function (e) { if (e.target !== dom || !tabOn || racing) return; if (press) { press = { off: 1 }; if (grab || drag) { grab = null; endDrag(false); S3.controls.enabled = true; } } else press = { x: e.clientX, y: e.clientY, id: e.pointerId }; camWant = null; if (editOn()) tableDown(e); }, true);
        window.addEventListener('pointerup', function (e) { var p = press; press = null; if (p && !p.off && tabOn && !racing && p.id === e.pointerId && Math.hypot(e.clientX - p.x, e.clientY - p.y) < (e.pointerType === 'touch' ? 11 : 6) && editOn()) tap(e.clientX, e.clientY); });
        dragEvents();
        window.addEventListener('pointercancel', function () { press = null; });
        dom.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' && !e.buttons && tabOn && !racing && editOn()) { var h = pick(e.clientX, e.clientY); dom.style.cursor = !h || (armed && !h.mark) ? 'default' : h.mark || h.leg ? 'pointer' : 'grab'; } });
        dom.addEventListener('wheel', function () { camWant = null; }, { passive: true });
        ['mm-tab-color', 'mm-tab-print'].forEach(function (i) { var n = document.getElementById(i); if (n) n.addEventListener('click', flush, true); });
        window.addEventListener('keydown', keys);
        buildGame(c);
        setTimeout(function () { useSaved(); S3.camera.position.set(-260, 620, 520); S3.controls.target.set(150, 0, 0); after(false); undoL = []; redoL = []; refresh(); frame(true); }, 0);
      }
      function keys(e) {
        if (drag) { if (e.key === 'Escape') { e.preventDefault(); endDrag(false); } else if (/^r$/i.test(e.key) && drag.kind === 'piece') { e.preventDefault(); turnDrag(); } return; }
        if (!tabOn || racing || !editOn() || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '') || document.getElementById('mm-consent')) return;
        if ((e.ctrlKey || e.metaKey) && /^[zy]$/i.test(e.key)) { e.preventDefault(); if (/y/i.test(e.key) || e.shiftKey) travel(redoL, undoL); else travel(undoL, redoL); } else if ((e.key === 'Delete' || e.key === 'Backspace') && sel) { e.preventDefault(); removeSel(); } else if (/^r$/i.test(e.key) && sel && !sel.slot && !e.ctrlKey && !e.metaKey) { e.preventDefault(); turnPiece(); } else if (e.key === 'Escape') { if (armed) arm(''); else if (sel) { sel = null; highlight(); tools(); refresh(); } }
      }
      function light(x, z, half) { // sun over the point (x, z) of the table, with shadows for half mm around
        var K = S3.key, s = K.shadow, size = racing && S3.container.clientWidth < 700 ? 1024 : 2048;
        S3.renderer.shadowMap.enabled = true; K.castShadow = true;
        if (s.mapSize.width !== size) { s.mapSize.set(size, size); if (s.map) { s.map.dispose(); s.map = null; } }
        if (s.half !== half) { s.half = half; s.camera.left = s.camera.bottom = -half; s.camera.right = s.camera.top = half; s.camera.near = 50; s.camera.far = half * 3 + 1200; s.camera.updateProjectionMatrix(); s.bias = -0.0006; s.normalBias = half / 700; }
        K.position.set(x - half * 0.55, half + 420, z + half * 0.6); K.target.position.set(x, 0, z); K.target.updateMatrixWorld();
        if (K.intensity !== 0.6) {
          S3.scene.traverse(function (o) { if (o.isAmbientLight) o.intensity = 0.1; if (o.isDirectionalLight) o.intensity = 0.08; if (o.material) [].concat(o.material).forEach(function (m) { m.needsUpdate = true; }); });
          S3.hemi.intensity = 0.42; K.intensity = 0.6; S3.rim.intensity = 0.16;
        }
      }
      var lastT = 0, stowed = [];
      function onFrame() {
        if (!S3 || !ui.over) return true;
        var now = performance.now(), dt = Math.min(0.04, (now - (lastT || now)) / 1000), body = document.getElementById('mm-body-build'), pm = document.getElementById('mm-body-model'), on = (!body || !body.hidden || (!!pm && !pm.hidden)) && !embedded, edit = editOn();
        lastT = now;
        if (on !== tabOn) {
          tabOn = on; table.visible = on; ui.over.hidden = !on;
          document.body.classList.toggle('rt-build', on);
          if (!on) { var pr = document.getElementById('mm-body-print'); stowed.forEach(function (o) { o.visible = !(o === S3.modelGroup && pr && !pr.hidden); }); /* the Print tab shows single parts */ stowed = []; sel = null; if (armed) arm(''); S3.key.position.copy(S3.keyHome); S3.key.target.position.set(0, 0, 0); S3.key.target.updateMatrixWorld(); S3.key.shadow.half = 0; S3.camera.far = 6000; S3.camera.updateProjectionMatrix(); S3.controls.maxDistance = 5000; } else { S3.controls.maxDistance = 6000; S3.camera.near = 4; S3.camera.far = 14000; S3.camera.updateProjectionMatrix(); if (ui.route) { highlight(); tools(); marksNow(); refresh(); S3.camera.position.set(-260, 620, 520); S3.controls.target.set(150, 0, 0); frame(true); } }
        }
        if (on && edit !== ui.edit) { // Build and Parametric both show the table
          ui.edit = edit; ui.over.classList.toggle('is-look', !edit); sel = null; if (armed) armed = '';
          if (ui.route) { highlight(); tools(); marksNow(); refresh(); }
        }
        if (!on) return false;
        S3.scene.children.forEach(function (o) { if (o.visible && o !== table && !o.isLight && !o.isCamera && o !== S3.key.target) { o.visible = false; stowed.push(o); } }); // the engine's own model, plate and print marks
        if (racing) { gameFrame(dt); return true; }
        var busy = now < busyUntil, b = bounds();
        Object.keys(views).forEach(function (u) {
          var v = views[u], it = v.it;
          if (v.wait > 0) { v.wait -= dt; busy = true; if (v.wait <= 0) v.g.visible = true; }
          if (v.wait <= 0 && (v.h || v.vz)) { v.vz -= 900 * dt; v.h += v.vz * dt; if (v.h <= 0) { v.h = 0; v.vz = v.vz < -90 ? -v.vz * 0.28 : 0; } busy = true; }
          v.g.position.set(it.x * HALF, it.y * HALF, it.z * LEVEL + v.h);
          Object.keys(v.props).forEach(function (k) { var o = v.props[k]; if (o.s !== 1 || o.vs) { if (v.wait <= 0 && !v.h) { o.vs += ((1 - o.s) * 260 - o.vs * 18) * dt; o.s = Math.max(0.01, o.s + o.vs * dt); if (Math.abs(1 - o.s) < 0.004 && Math.abs(o.vs) < 0.05) { o.s = 1; o.vs = 0; } } o.m.scale.setScalar(o.s); busy = true; } });
        });
        marks.forEach(function (m) { if (m.on || m.slot) { var q = (now / 900) % 1; m.g.userData.ring.scale.setScalar(calm ? 1 : 1 + q * 0.4); m.g.userData.disc.scale.setScalar(calm ? 1 : 1 + 0.05 * Math.sin(now / 160)); if (!calm) busy = true; } });
        mats.glow && (mats.glow.opacity = mats.glowGo.opacity = calm ? 0.6 : 0.7 * (1 - (now / 900) % 1));
        layMat();
        light((b.x0 + b.x1) / 2, -(b.y0 + b.y1) / 2, Math.max(420, Math.hypot(b.x1 - b.x0, b.y1 - b.y0) / 2 + 90));
        busy = moveCamera(dt) || busy;
        placeBar();
        return busy;
      }
