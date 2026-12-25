      // ======================================================================================================
      // DRAG AND DROP: lift a card or a piece or prop that lies on the table, and put it down somewhere else. The ghost snaps to the
      // nearest open end (either way round) or to the grid of the table; red means it can not go there.
      // With a finger, a card is lifted by holding it for a moment, so that the menu still scrolls.
      // ======================================================================================================
      var drag = null, grab = null, noClick = false, HOLD = 190;

      function rayPlane(x, y, z) { // the point of the table's space under the pointer, at height z
        var r = S3.renderer.domElement.getBoundingClientRect();
        ndc.set((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2); caster.setFromCamera(ndc, S3.camera);
        var o = caster.ray.origin, d = caster.ray.direction, t = (z - o.y) / d.y;
        return t > 0 && t < 9000 ? [o.x + d.x * t, -(o.z + d.z * t)] : null;
      }
      function onScreen(p) { // [x, y, z] of the table -> window pixels, and how many pixels 100 mm are there
        var r = S3.renderer.domElement.getBoundingClientRect(), v = new T.Vector3(p[0], p[2], -p[1]), d = v.distanceTo(S3.camera.position), q = v.project(S3.camera);
        return [r.left + (q.x + 1) / 2 * r.width, r.top + (1 - q.y) / 2 * r.height, 100 / d * r.height / 2 / Math.tan(S3.camera.fov * DEG / 2)];
      }
      function middle(id) { var P = PIECES[id].path.length ? PIECES[id].path : PIECES[id].frames, q = P[P.length >> 1]; return [q[0], q[1], q[2]]; }
      function overView(x, y) { var r = S3.renderer.domElement.getBoundingClientRect(), n = document.elementFromPoint(x, y); return x > r.left && x < r.right && y > r.top && y < r.bottom && !!n && (n === S3.renderer.domElement || ui.over.contains(n)); }

      // Every way to click the piece onto an open end: driving in at its start, or the other way round.
      function placesFor(id, u) {
        var keep = items, L = [], seen = {}, p = PIECES[id];
        items = items.filter(function (i) { return i.u !== u; });
        openEnds().forEach(function (e) {
          var r = (e.o + 2 - p.end[2] + 8) % 4, t = turn(r, p.end[0], p.end[1]);
          [pieceAt(id, e), { u: 0, id: id, x: e.x - t[0], y: e.y - t[1], z: e.z - p.end[3], r: r, props: {} }].forEach(function (it) {
            var k = [it.x, it.y, it.z, it.r].join();
            if (seen[k] || it.z < 0 || it.z + p.end[3] < 0) return;
            seen[k] = 1; it.u = u || 0;
            var m = middle(id);
            it.at = onScreen(toWorld(it, m[0], m[1], m[2])); L.push(it);
          });
        });
        items = keep;
        return L;
      }
      function lift(x, y) { // the pointer has moved far enough (or held long enough): take the thing up
        var g = grab, it;
        if (armed) arm('');
        camWant = null; sel = null; active = active || openEnds()[0] || null;
        drag = { kind: g.kind, id: g.id, u: g.u || 0, slot: g.slot, r: 0, touch: g.touch, pid: g.pid, target: null };
        grab = null;
        if (drag.kind === 'piece') {
          it = drag.u && get(drag.u);
          drag.r = it ? it.r : active ? active.o : 0;
          drag.spots = placesFor(drag.id, drag.u);
          if (it) seen(it.u, false);
        } else {
          it = drag.u && get(drag.u);
          if (it) { drag.was = it.props[drag.slot]; views[it.u].props[drag.slot].m.visible = false; }
          drag.spots = propSpots(drag.id, it, drag.slot);
          if (!drag.spots.length) say('No free spot for this one');
        }
        drag.chip = el('div', 'rt-chip'); var i = el('img'); i.src = (drag.kind === 'piece' ? PIECES : PROPS)[drag.id].pic; i.alt = ''; drag.chip.appendChild(i); document.body.appendChild(drag.chip);
        document.body.classList.add('rt-dragging');
        ui.drop.hidden = !drag.u || (drag.kind === 'piece' && drag.id === 'start');
        S3.controls.enabled = false;
        highlight(); tools(); marksNow(); refresh();
        moveDrag(x, y);
      }
      function seen(u, on) { var v = views[u]; if (!v) return; v.g.visible = on; Object.keys(v.props).forEach(function (k) { v.props[k].m.visible = on; }); }
      function propSpots(id, from, slot) {
        var L = [], old = from && from.props[slot];
        if (old) delete from.props[slot];
        items.forEach(function (it) {
          slotsFor(it, id).forEach(function (k) {
            it.props[k] = { id: id, lane: 0 };
            if (propOk({ it: it, slot: k, id: id })) { var w = placeOf(it, k), b = sizeOfProp(id); L.push({ it: it, slot: k, at: onScreen([w.x - Math.sin(w.a * DEG) * (b[1] + b[4]) / 2, w.y + Math.cos(w.a * DEG) * (b[1] + b[4]) / 2, w.z + b[5] / 3]), z: w.z }); }
            delete it.props[k];
          });
        });
        if (old) from.props[slot] = old;
        return L;
      }
      function nearest(x, y, L, reach) {
        var best = null, bd = 1e9;
        L.forEach(function (q) { var d = Math.hypot(q.at[0] - x, q.at[1] - y) / Math.max(48, q.at[2] * reach); if (d < bd) { bd = d; best = q; } });
        return bd < 1 ? best : null;
      }
      function moveDrag(x, y) {
        var D = drag, lift2 = D.touch ? 34 : 0, over = overView(x, y), t = null, key; // with a finger the piece floats a little above it
        D.x = x; D.y = y;
        var bin = !ui.drop.hidden && over && (function () { var r = ui.drop.getBoundingClientRect(); return x > r.left - 6 && x < r.right + 6 && y > r.top - 6 && y < r.bottom + 6; })();
        ui.drop.classList.toggle('is-on', !!bin); D.bin = bin;
        if (over && !bin) t = D.kind === 'piece' ? pieceTarget(x, y - lift2) : propTarget(x, y - lift2);
        D.target = t;
        D.chip.style.transform = 'translate(' + (x - 46) + 'px,' + (y - lift2 - 34) + 'px)'; D.chip.hidden = !!t;
        key = t ? [t.x, t.y, t.z, t.r, t.swap, t.it && t.it.u, t.slot, t.lane].join() : '';
        if (key !== D.key) { D.key = key; drawDrag(); }
      }
      function pieceTarget(x, y) {
        var D = drag, p = PIECES[D.id], h, it, m, q, z, c, best;
        if (!D.u) { // over a piece of the same shape: swap it
          h = pick(x, y, true); it = h && h.u && !h.slot && get(h.u);
          if (it && it.id !== 'start' && it.id !== D.id && PIECES[it.id].fits === p.fits) return { swap: it.u, u: it.u, id: D.id, x: it.x, y: it.y, z: it.z, r: it.r, props: it.props };
        }
        best = nearest(x, y, D.spots.filter(function (s) { if (s.why === undefined) s.why = whyNot(s, D.u); return !s.why; }), 0.95) || nearest(x, y, D.spots, 0.5);
        if (best) return best;
        z = p.end[3] < 0 ? -p.end[3] : 0; m = middle(D.id); q = rayPlane(x, y, z * LEVEL + m[2]);
        if (!q) return null;
        c = turn(D.r, m[0], m[1]);
        return { u: D.u, id: D.id, x: Math.round((q[0] - c[0]) / HALF), y: Math.round((q[1] - c[1]) / HALF), z: z, r: D.r, props: {}, free: true };
      }
      function propTarget(x, y) {
        var s = nearest(x, y, drag.spots, 1.1), P = PROPS[drag.id], q, t;
        if (!s) return null;
        t = { it: s.it, slot: s.slot, lane: 0 };
        if (P.half && s.slot[0] === 'r' && opt.lanes > 1 && (q = rayPlane(x, y, s.z))) { // left or right on the road, where the pointer is
          var k = PIECES[s.it.id].sock[+s.slot.slice(1)], w = toWorld(s.it, k[1], k[2], 0), a = (s.it.r * 90 + k[3]) * DEG;
          t.lane = clamp(Math.round(((q[1] - w[1]) * Math.cos(a) - (q[0] - w[0]) * Math.sin(a)) / LANE_STEP), 1 - opt.lanes, opt.lanes - 1);
        }
        return t;
      }
      function drawDrag() {
        var t = drag.target, m;
        if (ghost) { table.remove(ghost); ghost = null; }
        if (t && drag.kind === 'piece') {
          if (t.why === undefined) t.why = whyNot(t, t.swap || drag.u);
          ghost = pieceGroup(drag.id, t.why ? 'bad' : 'ghost');
          ghost.position.set(t.x * HALF, t.y * HALF, t.z * LEVEL + 1.2); ghost.rotation.z = t.r * PI / 2;
        } else if (t) {
          var old = t.it.props[t.slot]; t.it.props[t.slot] = { id: drag.id, lane: t.lane };
          var w = placeOf(t.it, t.slot);
          if (old) t.it.props[t.slot] = old; else delete t.it.props[t.slot];
          ghost = new T.Group(); m = meshOf('prop', drag.id, w.x, w.y, w.z + 0.6, w.a, 'ghost'); ghost.add(m);
        }
        if (ghost) { ghost.children.forEach(function (c) { c.castShadow = false; }); table.add(ghost); }
        var E = t && drag.kind === 'piece' ? ends(t) : [];
        marks.forEach(function (k) { k.g.visible = !(t && (k.slot ? k.slot.it === t.it && k.slot.slot === t.slot : E.some(function (e) { return e.x === k.end.x && e.y === k.end.y && e.z === k.end.z; }))); });
        ui.hint.textContent = !t ? 'Drop it on the table' : t.why ? t.why : t.swap ? 'Drop to swap this piece' : t.free ? 'Drop it here' + (drag.touch ? ', turn it with the button' : '. R turns it') : 'Drop to click it on';
        touch();
      }
      function turnDrag() { drag.r = (drag.r + 1) % 4; drag.key = 0; moveDrag(drag.x, drag.y); }
      function endDrag(ok) {
        var D = drag, t = D && D.target, it, was;
        if (!D) return;
        drag = null; D.chip.remove(); document.body.classList.remove('rt-dragging'); ui.drop.hidden = true; S3.controls.enabled = true;
        noClick = true; setTimeout(function () { noClick = false; }, 60);
        if (ghost) { table.remove(ghost); ghost = null; }
        if (D.u) { if (D.kind === 'piece') seen(D.u, true); else if (views[D.u].props[D.slot]) views[D.u].props[D.slot].m.visible = true; }
        if (ok && D.bin) { sel = { u: D.u, slot: D.slot }; removeSel(); marksNow(); refresh(); return; }
        if (ok && t && t.why) { say(t.why); ok = false; }
        if (!ok || !t) { highlight(); marksNow(); refresh(); return; }
        was = ui.route.closed;
        if (D.kind === 'piece') {
          change(function () {
            it = get(t.swap || D.u);
            if (!it) { it = pieceAt(D.id, { x: 0, y: 0, z: 0, o: 0 }); it.u = ++uid; items.push(it); }
            it.id = D.id; it.x = t.x; it.y = t.y; it.z = t.z; it.r = t.r;
            tidyProps(it);
            var M = endMap(items), open = ends(it).slice(0, 2).filter(function (e) { return !M[endKey(e, true)]; });
            active = open[open.length - 1] || active;
            if (t.free) sel = { u: it.u }; // its buttons can turn it
          }, !D.u);
        } else {
          change(function () {
            if (D.u) delete get(D.u).props[D.slot];
            t.it.props[t.slot] = { id: D.id, lane: t.lane };
          }, !D.u);
        }
        if (ui.route.closed && !was && !openEnds().length) cheer();
      }
      function tidyProps(it) { // props that have no room any more come off
        var n = 0;
        propsOf(it).forEach(function (q) { var o = it.props[q.slot]; delete it.props[q.slot]; if (slotsFor(it, q.id).indexOf(q.slot) >= 0) { it.props[q.slot] = o; if (propOk(q)) return; delete it.props[q.slot]; } n++; });
        return n;
      }
      function turnPiece() { // the chosen piece, a quarter turn about its middle
        var it = get(sel.u), m = middle(it.id), a = turn(it.r, m[0], m[1]), k, r, b, n, why = '';
        for (k = 1; k < 4; k++) {
          r = (it.r + k) % 4; b = turn(r, m[0], m[1]);
          n = { u: it.u, id: it.id, x: Math.round(it.x + (a[0] - b[0]) / HALF), y: Math.round(it.y + (a[1] - b[1]) / HALF), z: it.z, r: r, props: it.props };
          why = whyNot(n, it.u);
          if (why) continue;
          change(function () { it.x = n.x; it.y = n.y; it.r = n.r; tidyProps(it); }, false);
          return;
        }
        say(why);
      }

      // ---- the pointer: from a card, or from the table ----
      function cardDrag(c, kind, id) {
        c.classList.add('rt-lift');
        c.addEventListener('pointerdown', function (e) {
          if (e.button || drag || (kind === 'piece' && PIECES[id].no)) return;
          var g = grab = { kind: kind, id: id, x: e.clientX, y: e.clientY, pid: e.pointerId, touch: e.pointerType === 'touch' };
          if (g.touch) setTimeout(function () { if (grab === g) { lift(g.x, g.y); if (navigator.vibrate) try { navigator.vibrate(12); } catch (x) { /* not allowed */ } } }, HOLD);
        });
        c.addEventListener('touchmove', function (e) { if (drag && e.cancelable) e.preventDefault(); }, { passive: false }); // no scrolling while a card is up
        c.addEventListener('contextmenu', function (e) { if (drag || grab) e.preventDefault(); });
        c.addEventListener('click', function (e) { if (noClick) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
      }
      function tableDown(e) { // true when a piece or prop was hit, so that the camera stays still
        if (armed || e.button || !press || press.off || drag) return false;
        var h = pick(e.clientX, e.clientY), it = h && !h.mark && h.u && get(h.u);
        if (!it || h.leg) return false;
        grab = { kind: h.slot ? 'prop' : 'piece', id: h.slot ? it.props[h.slot].id : it.id, u: it.u, slot: h.slot, x: e.clientX, y: e.clientY, pid: e.pointerId, touch: e.pointerType === 'touch', table: true };
        S3.controls.enabled = false;
        return true;
      }
      function dragEvents() {
        window.addEventListener('pointermove', function (e) {
          if (drag) { if (e.pointerId === drag.pid) { if (e.pointerType === 'mouse' && !e.buttons) endDrag(false); else moveDrag(e.clientX, e.clientY); } return; }
          if (!grab || grab.pid !== e.pointerId) return;
          var d = Math.hypot(e.clientX - grab.x, e.clientY - grab.y), g = grab;
          if (g.touch && !g.table) { if (d > 9) grab = null; return; } // scrolling the menu
          if (d > (g.touch ? 11 : 6)) { if (press) press.off = 1; lift(e.clientX, e.clientY); drag.pid = e.pointerId; }
        });
        window.addEventListener('pointerup', function (e) { var g = grab; grab = null; if (g && g.table) S3.controls.enabled = !racing; if (drag && drag.pid === e.pointerId) { moveDrag(e.clientX, e.clientY); endDrag(true); } });
        window.addEventListener('pointercancel', function () { if (grab && grab.table) S3.controls.enabled = !racing; grab = null; endDrag(false); });
        window.addEventListener('blur', function () { if (grab && grab.table) S3.controls.enabled = !racing; grab = null; endDrag(false); });
        window.addEventListener('contextmenu', function (e) { if (drag) { e.preventDefault(); if (drag.kind === 'piece') turnDrag(); } });
      }
