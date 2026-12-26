      // =======================================================================
      // Key Clicker (source: tools/fidgets-v2/key-clicker.js): one to twelve real keyboard switches in a cute body, with printed buttons.
      // =======================================================================
      var MAX_KEYS = 12, LINES = ['One line', 'Two lines', 'Three lines', 'Arrow keys', 'Flower ring'], BODIES = ['Rounded', 'Hugging', 'Cloud', 'Kitty', 'Bear', 'Bunny', 'Frog', 'Game pad', 'Caterpillar'], LOOPS = ['None', 'Keyring loop'], BODY_COLOURS = [C.lilac, C.sky, C.snow, C.peach, C.caramel, C.snow, C.lime, C.navy, C.lime];
      function spots(line, n) { // key places in units of one key
        var l = [], i, rows = line < 3 ? Math.min(line + 1, n) : 0, cols = Math.ceil(n / (rows || 1));
        if (rows) for (i = 0; i < n; i++) { var r = Math.floor(i / cols), have = Math.min(cols, n - r * cols); l.push([i % cols - (have - 1) / 2, (rows - 1) / 2 - r]); }
        else if (line === 3) { l.push([0, 0.5]); for (i = 1; i < n; i++) l.push([(i - 1) % 3 - 1, -0.5 - Math.floor((i - 1) / 3)]); }
        else { l.push([0, 0]); var m = n - 1, R = m > 1 ? Math.max(1, 0.5 / Math.sin(Math.PI / m)) : 1; for (i = 0; i < m; i++) l.push([R * Math.sin(i / m * TAU), R * Math.cos(i / m * TAU)]); if (m > 6) l[0] = [0, 0]; }
        return l;
      }
      // Where the buttons go: K are the buttons with their outlines, extra: mm added between them
      function layKeys(K, line, step, extra) {
        var n = K.length, wide = 0, tall = 0;
        K.forEach(function (k) { wide = Math.max(wide, k.box[2] - k.box[0]); tall = Math.max(tall, k.box[3] - k.box[1]); });
        if (line > 2) {
          var px = Math.max(wide + step, 17.6), py = Math.max(tall + step, 17.6);
          if (line > 3) px = py = Math.max(px, py, Math.hypot(wide, tall) * 0.86 + step);
          return spots(line, n).map(function (q) { return [q[0] * (px + extra), q[1] * (py + extra)]; });
        }
        var cols = Math.ceil(n / Math.min(line + 1, n)), out = [], y = 0; // rows: every button takes the room it needs
        for (var a = 0; a < n; a += cols) {
          var row = K.slice(a, a + cols), x = [0], i, mid;
          for (i = 1; i < row.length; i++) x.push(x[i - 1] + Math.max(row[i - 1].box[2] - row[i].box[0] + step, 17.6) + extra);
          mid = (x[0] + row[0].box[0] + x[row.length - 1] + row[row.length - 1].box[2]) / 2;
          if (a) y -= Math.max(Math.max.apply(null, row.map(function (k) { return k.box[3]; })) - Math.min.apply(null, K.slice(a - cols, a).map(function (k) { return k.box[1]; })) + step, 17.6) + extra;
          x.forEach(function (v) { out.push([v - mid, y]); });
        }
        return out;
      }
      function buildKeys(p, draft) {
        var M = new Model(); M.L.print = {};
        var cell = draft ? 0.5 : 0.3, n = Math.round(p.count), line = Math.round(p.line), all = readCaps(p.caps), i;
        var keys = []; for (i = 0; i < n; i++) keys.push(outlined(capOf(p, i, all)));
        function outlined(k) {
          var unit = keep('room' + k.s, function () { return roomIn(shape2(k.s, 20), 20); }), R = Math.max(k.z / 2, (HOLLOW + SKIN) * 20 / unit[0]), id = [k.s, R, cell].join();
          k.R = R; k.id = id; k.r = R * unit[0] / 20; k.g = at2(shape2(k.s, R), 0, -unit[1] * R / 20);
          k.loop = keep('cap' + id, function () { return solidLoop(k.g, R * 1.6, cell); }); k.well = keep('well' + id, function () { return solidLoop(in2(k.g, -PLAY), R * 1.6 + 1, cell); });
          k.box = [1e9, 1e9, -1e9, -1e9]; k.loop.forEach(function (q) { k.box = [Math.min(k.box[0], q[0]), Math.min(k.box[1], q[1]), Math.max(k.box[2], q[0]), Math.max(k.box[3], q[1])]; });
          return k;
        }
        // Neighbours on a slant (arrow keys, uneven lines, rings) can still meet corner to corner: spread the keys until there is a wall between them
        function put(extra) { layKeys(keys, line, p.gap + 2 * PLAY, extra).forEach(function (q, i) { keys[i].x = q[0]; keys[i].y = q[1]; }); }
        function tight() {
          var done = {};
          return keys.some(function (a, i) { return keys.some(function (b, j) {
            var u = a.x - b.x, v = a.y - b.y, id = [a.id, b.id, u.toFixed(2), v.toFixed(2)].join();
            if (j === i || done[id] || Math.hypot(u, v) > 1.5 * (a.R + b.R) + 6) return false;
            done[id] = 1; return a.loop.some(function (q) { return b.g(q[0] + u, q[1] + v) < 2 * PLAY + 1.2; });
          }); });
        }
        put(0); for (i = 1; i <= 80 && tight(); i++) put(i * 0.5);
        var lo = [1e9, 1e9], hi = [-1e9, -1e9], sig = keys.map(function (k) { return [k.id, k.x.toFixed(2), k.y.toFixed(2)].join(); }).join(';');
        keys.forEach(function (k) { lo = [Math.min(lo[0], k.x + k.box[0]), Math.min(lo[1], k.y + k.box[1])]; hi = [Math.max(hi[0], k.x + k.box[2]), Math.max(hi[1], k.y + k.box[3])]; });
        function links() { // pairs of buttons to join: the shortest tree that reaches all of them, and close neighbours
          var l = [], near = 1e9, seen = [0], i, j;
          while (seen.length < n) { var best = [1e9]; seen.forEach(function (i) { for (j = 0; j < n; j++) if (seen.indexOf(j) < 0) { var d = Math.hypot(keys[i].x - keys[j].x, keys[i].y - keys[j].y); if (d < best[0] - 1e-6) best = [d, i, j]; } }); seen.push(best[2]); l.push([best[1], best[2]]); near = Math.min(near, best[0]); }
          for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) if (Math.hypot(keys[i].x - keys[j].x, keys[i].y - keys[j].y) < near * 1.45) l.push([i, j]);
          return l;
        }
        // ---- Body ----
        var m = p.margin + PLAY, bs = Math.round(p.body), A = (hi[0] - lo[0]) / 2 + m, B = (hi[1] - lo[1]) / 2 + m, cx = (lo[0] + hi[0]) / 2, cy = (lo[1] + hi[1]) / 2, face = bs > 2 && bs < 7 ? 7.5 : 0, box = at2(box2(A, B + face / 1.0, Math.min(A, B) * 0.45), 0, -face), ear = clamp(A * 0.3, 7, 15), T = B, out;
        if (bs === 0) out = box2(A, B, Math.min(A, B, 14) * 0.6);
        else if (bs === 1) { var hug = keys.map(function (k) { return at2(in2(k.g, -m - 1), k.x - cx, k.y - cy); }), core = links().map(function (q) { var a = keys[q[0]], b = keys[q[1]]; return rod2([a.x - cx, a.y - cy], [b.x - cx, b.y - cy], 9); }); out = blend2(hug.concat(core), 3); }
        else if (bs === 2) { var c = [box2(A, B, 6)], nx = Math.max(2, Math.round(A / 9)), ny = Math.max(1, Math.round(B / 10)); for (i = 0; i <= nx; i++) { var x = (i / nx * 2 - 1) * (A - 4); c.push(at2(disc2(A / nx * 1.05 + (i % 2 ? 1.5 : 0)), x, B - 2), at2(disc2(A / nx * 1.02), x, -B + 3)); } for (i = 0; i <= ny; i++) { var v = (i / ny * 2 - 1) * (B - 5); c.push(sym2(at2(disc2(B / ny * 0.9), A - 2, v))); } out = blend2(c, 1.5); }
        else if (bs === 3) out = blend2([box, sym2(poly2([[A - ear * 2.1, T - 3], [A - 1, T - ear * 0.9], [A - ear * 0.25, T + ear * 1.05]]))], 3);
        else if (bs === 4) out = blend2([box, sym2(at2(disc2(ear * 0.85), A - ear * 0.75, T + ear * 0.1))], 2);
        else if (bs === 5) out = blend2([box, sym2(rod2([Math.min(A * 0.45, ear * 1.3), T - 4], [Math.min(A * 0.55, ear * 1.7), T + ear * 1.9], ear * 0.5, ear * 0.42))], 3);
        else if (bs === 6) out = blend2([box, sym2(at2(disc2(ear * 0.9), Math.max(A * 0.52, ear), T + ear * 0.12))], 2.5);
        else if (bs === 7) out = blend2([box2(A, B, Math.min(A, B) * 0.6), sym2(rod2([A - 3, -B * 0.1], [A + 7, -B - 9], Math.min(B * 0.7, 13), 9))], 8);
        else { var bumps = Math.max(2, Math.round(A / 11)); out = blend2([box2(A, B, 8), repeat2(at2(disc2(A / bumps * 1.02), 0, B - 3), 2 * A / bumps, -A, A), repeat2(at2(disc2(A / bumps * 1.02), 0, -B + 3), 2 * A / bumps, -A, A), at2(disc2(13), -A - 9, 1), rod2([-A - 12, 10], [-A - 16, 21], 1.9), rod2([-A - 5, 10], [-A - 3, 22], 1.9), at2(disc2(3.2), -A - 16, 22), at2(disc2(3.2), -A - 3, 23)], 2); }
        out = blend2([out].concat(keys.map(function (k) { return at2(in2(k.g, -PLAY - 2.2), k.x - cx, k.y - cy); })), 1); // at least 2.2 mm of wall round every button
        var through = [], left = bs === 8 ? A + 1 : -A, loopY = bs === 8 ? 0 : clamp(B - 9, -B, B);
        if (p.loop > 0.5) { var lx = left + (bs === 8 ? 5 : -(bs === 7 ? 1 : 3)), ly = bs === 1 ? keys[0].y - cy : bs === 7 ? B * 0.4 : loopY; if (bs === 1) lx = keys.reduce(function (a, k) { return Math.abs(k.y - keys[0].y) < 1 ? Math.min(a, k.x - cx + k.box[0]) : a; }, 0) - m - 3; if (bs === 2) lx -= 4; for (i = 0; i < 40 && bs !== 8 && keys.some(function (k) { return k.g(lx + cx - k.x, ly + cy - k.y) < 5.4; }); i++) lx -= 1; out = blend2([out, rod2([lx + (bs === 8 ? -5 : 5) + (bs === 8 ? 0 : i), ly], [lx, ly], 5.6)], 1.5); through = [ringPts(2.6, 28)].map(function (l) { return moved2(l, lx + cx, ly + cy); }); }
        var E = [A + 34, B + 42], whole = keep(['body', bs, A, B, p.loop, cell, sig].join(), function () { return cutout(out, [-E[0], -E[1]], E, cell * 1.3, { tol: 0.04 }).map(function (s) { return s.outer; }).sort(function (a, b) { return area2(b) - area2(a); })[0].map(function (q) { return [q[0] + cx, q[1] + cy]; }); });
        var bodyC = tint(p.cBody, BODY_COLOURS[bs]);
        M.add('body', 'body', bodyC, keep(['seat', bs, A, B, p.loop, p.margin, cell, sig].join(), function () { return seatBody(whole, keys, through); }));
        if (face) addFace(M, 'body', 'Body', [5, 1, 11, 6][bs - 3], 9.5, TOP, [cx, cy - B - 1.2]);
        if (bs === 8) addFace(M, 'body', 'Body', 1, 10.5, TOP, [cx - A - 9, cy + 1]);
        if (bs === 3 || bs === 5 || bs === 4) M.add('ears', 'body', hex(bs === 4 ? C.cream : C.pink), plate(['ears', bs, A, T, ear, sig].join(), cut2(sym2(bs === 3 ? poly2([[A - ear * 1.25, T + 0.5], [A - ear * 0.62, T - ear * 0.1], [A - ear * 0.5, T + ear * 0.5]]) : bs === 4 ? at2(disc2(ear * 0.4), A - ear * 0.72, T + ear * 0.32) : rod2([Math.min(A * 0.47, ear * 1.38), T + 3], [Math.min(A * 0.55, ear * 1.7), T + ear * 1.8], ear * 0.22)), or2.apply(null, keys.map(function (k) { return at2(in2(k.g, -PLAY - 0.8), k.x - cx, k.y - cy); }))), [A + 10, T + ear * 3], TOP - 0.4, TOP + 0.7, { cell: 0.3, top: 0.25, at: [cx, cy] }));
        // ---- Buttons ----
        var away = (hi[1] - lo[1]) / 2 + B + (face ? 16 : 4) + (bs === 7 ? 14 : 0) + p.margin;
        keys.forEach(function (k, i) {
          var b = 'k' + i, top = KEY_TOPS[k.t], y = CAPS_FROM + k.h;
          var cut = keep(['button', k.id, k.h, p.fit, k.t || p.round, k.t].join(), function () { return merge(buttonOf(k.loop, k.h, p.fit, p.round, top.rings && topRings(k.loop, k.g, k.h, top))); });
          M.add('cap' + i, b, hex(k.c), shift(cut, [k.x, CAPS_FROM, -k.y]));
          dressKey(M, b, i, k, k.r - (top.less || 0), y, [k.x, k.y], draft);
          M.L.print[b] = [[-cx, -CAPS_FROM, cy + away + (hi[1] - cy)]];
          switchAt(M, i, k.x, k.y);
        });
        M.L.print.body = [[-cx, 0, cy]];
        M.L.n = n; M.L.keys = keys.map(function (k) { return { x: k.x, y: k.y, loop: k.loop }; });
        return M;
      }
//#page
      var down = [], lift = []; for (var di = 0; di < MAX_KEYS; di++) { down.push({ v: 0, t: 9 }); lift.push(0); }
      function click(i) { down[i].t = 0; Stage.knock([1500, 700]); }
      function press(bone) { // a tap on the model: the button clicks and opens in the editor, the body opens its own settings
        var m = /^(?:k|switch|stem)(\d+)$/.exec(bone);
        if (m) { click(+m[1]); Editor.open(+m[1]); } else Editor.open('body');
        return true;
      }
      function pressing(B, t, dt, rig, M) {
        var busy = Editor.tick(dt, rig);
        for (var i = 0; i < rig.L.n; i++) {
          var d = down[i], a, s, up = Editor.at() === i ? 1.4 : 0;
          if (d.t < 0.4) { d.t += dt; busy = true; }
          if (Math.abs(up - lift[i]) > 0.01) { lift[i] += (up - lift[i]) * Math.min(1, dt * 12); busy = true; }
          a = d.t < 0 ? 0 : d.t < 0.07 ? d.t / 0.07 : d.t < 0.14 ? 1 : Math.max(0, 1 - (d.t - 0.14) / 0.1); s = -TRAVEL * a;
          if (B['k' + i]) nudge(B['k' + i], M, 0, s + lift[i] * (1 - a), 0);
          if (B['stem' + i]) nudge(B['stem' + i], M, 0, s, 0);
        }
        return busy;
      }

      // ---- The editor: a window over the 3D view for the tapped button or the body. On a phone and in the Workshop it takes the place of the panel's contents. ----
      var Editor = (function () {
        var api = null, sheet = null, box = null, sel = null, over = null, page = 'on', kind = 'letter', live = [], slide = 0, shownAt = '', glow = null, glowAt = '', masks = {};
        var KINDS = [['letter', 'Letters'], ['face', 'Faces'], ['sign', 'Symbols'], ['figure', 'Figures'], ['blank', 'Blank']], PAGES = [['on', 'On top'], ['shape', 'Shape'], ['colour', 'Colour']];
        function el(tag, cls, text, on) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; if (tag === 'button') n.type = 'button'; if (on) n.addEventListener('click', on); return n; }
        function add(to, n) { to.appendChild(n); return n; }
        function docked() { return document.body.classList.contains('mm-embed') || matchMedia('(max-width: 860px)').matches; }
        function count() { return Math.round(api.params.count); }
        function key() { return capOf(api.params, sel); }
        function save(all, more) { api.setParams(Object.assign({ caps: Object.keys(all).length ? JSON.stringify(all) : '' }, more)); }
        function change(v) { // new values for the open button; undefined goes back to what all buttons have
          var all = Object.assign({}, readCaps(api.params.caps)), o = Object.assign({}, all[sel], v);
          Object.keys(o).forEach(function (k) { if (o[k] === undefined) delete o[k]; });
          if (Object.keys(o).length) all[sel] = o; else delete all[sel];
          save(all); sync();
        }
        function toAll() { // this page's settings for every button
          var k = key(), all = {}, old = readCaps(api.params.caps), pick = page === 'on' ? { on: k.on, q: k.q } : page === 'shape' ? { s: k.s, t: k.t, z: k.z, h: k.h } : { c: k.c, m: k.m };
          for (var i = 0; i < count(); i++) all[i] = Object.assign({}, old[i], pick);
          save(all); sync(); api.toast('Copied to all ' + count() + ' keycaps');
        }
        function frozen() { // every button written out in full, so that one can go or come without changing the others
          var l = [], old = readCaps(api.params.caps);
          for (var i = 0; i < count(); i++) { var k = capOf(api.params, i, old); l.push(Object.assign({}, old[i], { on: k.on, c: k.c })); }
          return l;
        }
        function removeKey() { var l = frozen(); if (l.length < 2) return; l.splice(sel, 1); save(Object.assign({}, l), { count: l.length }); open(Math.min(sel, l.length - 1)); }
        function addKey() { var l = frozen(); if (l.length >= MAX_KEYS) return; l.splice(sel + 1, 0, Object.assign({}, l[sel])); save(Object.assign({}, l), { count: l.length }); open(sel + 1); }

        // Pictures: symbols as stencils that take the button's colour, faces drawn, the rest from the sheet of the Styles tab
        function drawn(id, layers) { // layers: [[drawing in a circle of radius 1, [r, g, b]]]
          if (masks[id]) return masks[id];
          var S = 72, c = document.createElement('canvas'), x = c.getContext('2d'), d, i, j;
          c.width = c.height = S; d = x.createImageData(S, S);
          layers.forEach(function (l) { if (l[0]) for (j = 0; j < S; j++) for (i = 0; i < S; i++) {
            var a = clamp(0.5 - l[0]((i + 0.5) / S * 2.3 - 1.15, 1.15 - (j + 0.5) / S * 2.3) * S / 2.3, 0, 1), p = (j * S + i) * 4, was = d.data[p + 3] / 255, all = a + was * (1 - a);
            if (a) { for (var q = 0; q < 3; q++) d.data[p + q] = (l[1][q] * a + d.data[p + q] * was * (1 - a)) / all; d.data[p + 3] = all * 255; }
          } });
          x.putImageData(d, 0, 0);
          return masks[id] = 'url(' + c.toDataURL() + ')';
        }
        function card(to, label, cls, on, pressed) {
          var b = add(to, el('button', 'mm-dress-card ' + cls, '', on)), pic = add(b, el('i', 'mm-dress-pic'));
          b.title = label; add(b, el('span', '', label));
          live.push(function () { b.setAttribute('aria-pressed', String(!!pressed())); });
          return pic;
        }
        function heading(to, text) { return add(to, el('span', 'mm-dress-label', text)); }
        function grid(to) { return add(to, el('div', 'kc-grid')); }
        function fromSheet(to, names, id, on, pressed) { var g = grid(to); names.forEach(function (n, i) { sheet.want(id + i, card(g, n, '', function () { on(i, n); sync(); }, function () { return pressed(i, n); })); }); }
        function range(to, label, unit, lo, hi, step, get, set) {
          var w = add(to, el('div', 'mm-slider')), head = add(w, el('div', 'mm-slider-head')), l = add(head, el('label', '', label)), v = add(head, el('span', 'mm-slider-value')), i = add(w, el('input'));
          i.type = 'range'; i.min = lo; i.max = hi; i.step = step; i.id = 'kc-' + label.toLowerCase().replace(/\W+/g, '-'); l.htmlFor = i.id;
          i.addEventListener('input', function () { set(+i.value); });
          live.push(function () { if (document.activeElement !== i || +i.value !== get()) i.value = get(); v.textContent = +get().toFixed(1) + unit; });
        }
        function dots(to, label, get, set, own, ownText) {
          heading(to, label);
          var row = add(to, el('div', 'mm-dress-dots'));
          COLORS.forEach(function (c, i) {
            var b = add(row, el('button', 'mm-dress-dot', '', function () { set(i); sync(); }));
            b.style.background = c[1]; b.title = c[0]; b.setAttribute('aria-label', label + ': ' + c[0]);
            live.push(function () { b.setAttribute('aria-pressed', String(get() === i)); });
          });
          var a = add(to, el('button', 'mm-btn kc-own', ownText, function () { set(undefined); sync(); }));
          live.push(function () { a.hidden = own(); });
        }

        function onPage(to) {
          var pills = add(to, el('div', 'mm-dress-pills kc-kinds'));
          KINDS.forEach(function (k) {
            var b = add(pills, el('button', 'mm-dress-pill', k[1], function () { kind = k[0]; if (kind === 'blank') change({ on: 'blank' }); if (kind === 'letter' && key().kind !== 'letter') change({ on: 'letter:' + firstLetter() }); draw(true); }));
            b.setAttribute('aria-pressed', String(kind === k[0]));
          });
          if (kind === 'letter') {
            var l = heading(to, 'Type a letter or a short word'), i = add(to, el('input', 'home-text kc-text')), chips = add(to, el('div', 'mm-dress-pills kc-chips'));
            i.type = 'text'; i.maxLength = 5; i.id = 'kc-text'; i.setAttribute('aria-label', l.textContent); i.autocomplete = 'off'; i.spellcheck = false;
            i.addEventListener('input', function () { change({ on: 'letter:' + i.value }); });
            i.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); open((sel + 1) % count()); } });
            live.push(function () { var k = key(); if (document.activeElement !== i) i.value = k.kind === 'letter' ? k.what : ''; });
            ['Esc', 'Tab', 'Ctrl', 'Alt', 'Shift', 'Del', 'Fn', 'OK', 'GG', '?', '!', '#', '@', '&'].forEach(function (w) { add(chips, el('button', 'mm-dress-pill', w, function () { change({ on: 'letter:' + w }); i.value = w; })); });
          } else if (kind === 'face') {
            var g = grid(to), rosy = cheeksOn(key().c);
            FACES.forEach(function (n, f) { if (f) { var d = face2(f, 10).map(function (q) { return q && scaled2(q, 0.1); }); card(g, n, 'kc-key', function () { change({ on: 'face:' + f }); }, function () { return key().on === 'face:' + f; }).style.backgroundImage = drawn('face' + f + '/' + rosy, [[d[0], [51, 41, 63]], [d[1], rosy === C.pink ? [255, 146, 189] : [232, 69, 90]]]); } });
          } else if (kind === 'sign') Object.keys(KEY_SIGNS).forEach(function (group) {
            heading(to, group); var g = grid(to);
            Object.keys(KEY_SIGNS[group]).forEach(function (n) { var u = drawn(n, [[KEY_SIGNS[group][n], [0, 0, 0]]]), pic = card(g, n, 'kc-key kc-sign', function () { change({ on: 'sign:' + n }); }, function () { return key().on === 'sign:' + n; }); pic.style.webkitMaskImage = pic.style.maskImage = u; });
          });
          else if (kind === 'figure') fromSheet(to, FIG_NAMES, 'figure', function (i, n) { change({ on: 'figure:' + n }); }, function (i, n) { return key().on === 'figure:' + n; });
          else add(to, el('p', 'mm-note', 'This keycap stays plain. Pick another kind above to put something on it.'));
          if (kind !== 'blank') add(to, el('button', 'mm-btn kc-own', 'Turn it a quarter', function () { change({ q: (key().q + 1) % 4 || undefined }); }));
        }
        function firstLetter() { var w = String(api.params.word === undefined ? 'WASD' : api.params.word).replace(/\s/g, ''); return w ? w[sel % w.length] : 'A'; }
        function shapePage(to) {
          heading(to, 'Outline'); fromSheet(to, SHAPE_NAMES, 'cap', function (i) { change({ s: i }); }, function (i) { return key().s === i; });
          heading(to, 'Top'); fromSheet(to, KEY_TOP_NAMES, 'top', function (i) { change({ t: i }); }, function (i) { return key().t === i; });
          range(to, 'Size', ' mm', KEY_SMALL, KEY_BIG, 1, function () { return key().z; }, function (v) { change({ z: v }); });
          range(to, 'Height', ' mm', KEY_LOW, KEY_HIGH, 0.2, function () { return key().h; }, function (v) { change({ h: v }); });
          add(to, el('p', 'mm-note', 'Some outlines stay larger than the size you set, because the switch needs the room.'));
        }
        function colourPage(to) {
          function has(f) { return function () { return (readCaps(api.params.caps)[sel] || {})[f] === undefined; }; }
          dots(to, 'Keycap', function () { return key().c; }, function (i) { change({ c: i }); }, has('c'), 'Use the colour set');
          dots(to, 'Letter, symbol or figure', function () { return key().m; }, function (i) { change({ m: i }); }, has('m'), 'Choose it for me');
        }
        function bodyPage(to) {
          function set(k) { return function (v) { var o = {}; o[k] = v === undefined ? -1 : v; api.setParams(o); }; }
          heading(to, 'Body'); fromSheet(to, BODIES, 'body', set('body'), function (i) { return Math.round(api.params.body) === i; });
          heading(to, 'Keyring'); fromSheet(to, LOOPS, 'loop', set('loop'), function (i) { return Math.round(api.params.loop) === i; });
          range(to, 'Border', ' mm', 2.4, 10, 0.2, function () { return api.params.margin; }, set('margin'));
          range(to, 'Wall between keycaps', ' mm', 1.6, 8, 0.2, function () { return api.params.gap; }, set('gap'));
          dots(to, 'Colour', function () { return api.params.cBody < 0 ? BODY_COLOURS[Math.round(api.params.body)] : api.params.cBody; }, set('cBody'), function () { return api.params.cBody < 0; }, 'Use the body\'s own colour');
        }
        function draw(keepFocus) {
          var body = sel === 'body', head, main, foot, at = 0;
          if (!box) { box = el('section', 'kc-edit'); box.setAttribute('role', 'dialog'); }
          var tag = [body, page, kind].join(), old = box.querySelector('.kc-main');
          if (old && tag === shownAt) at = old.scrollTop;
          shownAt = tag; live = []; box.innerHTML = '';
          box.setAttribute('aria-label', body ? 'Edit the body' : 'Edit keycap ' + (sel + 1));
          head = add(box, el('div', 'kc-head'));
          function step(d, text, label) { var b = add(head, el('button', 'kc-round', text, function () { open((sel + d + count()) % count()); })); b.setAttribute('aria-label', label); }
          if (!body && count() > 1) step(-1, '\u2039', 'Previous keycap');
          add(head, el('strong', '', body ? 'Body' : 'Keycap ' + (sel + 1) + ' of ' + count()));
          if (!body && count() > 1) step(1, '\u203a', 'Next keycap');
          var x = add(head, el('button', 'kc-round kc-close', docked() ? 'Done' : '\u00d7', function () { close(); })); x.setAttribute('aria-label', 'Close the editor');
          if (!body) {
            var tabs = add(box, el('div', 'kc-tabs')); tabs.setAttribute('role', 'tablist');
            PAGES.forEach(function (q) { var b = add(tabs, el('button', '', q[1], function () { page = q[0]; draw(); })); b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(page === q[0])); });
          }
          main = add(box, el('div', 'kc-main'));
          if (body) bodyPage(main); else if (page === 'on') onPage(main); else if (page === 'shape') shapePage(main); else colourPage(main);
          if (!body) {
            foot = add(box, el('div', 'kc-foot'));
            var all = add(foot, el('button', 'mm-btn mm-btn--solid', { on: 'Put this on all keycaps', shape: 'Use this shape on all', colour: 'Use these colours on all' }[page], toAll)), pair = add(foot, el('div', 'kc-pair')), more = add(pair, el('button', 'mm-btn', 'Add a keycap', addKey)), less = add(pair, el('button', 'mm-btn', 'Remove this', removeKey));
            all.hidden = count() < 2; more.disabled = count() >= MAX_KEYS; less.disabled = count() < 2;
          }
          place(); sync(); main.scrollTop = at;
          var text = box.querySelector('.kc-text');
          if (text && matchMedia('(pointer: fine)').matches) { text.focus({ preventScroll: true }); text.select(); }
          else if (keepFocus) { var b = box.querySelector('.kc-main [aria-pressed="true"]'); if (b) b.focus({ preventScroll: true }); }
        }
        function place() {
          var panel = document.getElementById('mm-body-styles'), dock = docked(), home = dock ? panel : document.querySelector('.mm-viewport');
          if (dock) { var tab = document.getElementById('mm-tab-styles'); if (tab.getAttribute('aria-selected') !== 'true') tab.click(); }
          if (box.parentNode !== home) home.appendChild(box);
          box.classList.toggle('kc-docked', dock); panel.classList.toggle('kc-only', dock);
          if (dock) panel.scrollTop = 0;
        }
        function sync() {
          if (!box || sel === null) return;
          if (sel !== 'body') { if (sel >= count()) { close(); return; } var k = key(); box.style.setProperty('--kc-cap', hex(k.c)); box.style.setProperty('--kc-mark', hex(k.m)); }
          live.forEach(function (f) { f(); });
        }
        function open(i) {
          if (!api) return;
          var fresh = sel === null;
          sel = i;
          if (i !== 'body') { var k = key(); if (fresh || page === 'on') kind = k.kind; if (fresh) page = 'on'; }
          draw(); wake();
        }
        function close() { if (sel === null) return; sel = null; if (box.parentNode) box.parentNode.removeChild(box); document.getElementById('mm-body-styles').classList.remove('kc-only'); wake(); }
        // The engine draws only while something changes, and the flat light has no animation: settle the view after a moment in any case.
        function wake() { window.dispatchEvent(new Event('change')); setTimeout(function () { slide = goal(); view(); window.dispatchEvent(new Event('change')); }, 700); }
        function goal() { return sel !== null && !docked() ? 1 : 0; }
        var viewed = '', fits = 1, fitted = '';
        function view() { // makes room for the window: the model moves to the left and gets a little smaller
          var env = Stage.env(); if (!env) return;
          var w = env.container.clientWidth, h = env.container.clientHeight, cam = env.camera, side = slide * Math.min(352, w * 0.5), id = [side.toFixed(2), w, h, fits.toFixed(3)].join();
          if (id === viewed) return;
          viewed = id; cam.zoom = 1 + (fits - 1) * slide;
          if (side > 0.1) cam.setViewOffset(w, h, side / 2, 0, w, h); else { cam.zoom = 1; cam.clearViewOffset(); }
          cam.updateProjectionMatrix();
        }
        function fit(rig) { // how much smaller the model has to be drawn to fit beside the window, seen from where the camera is now
          var env = Stage.env(), cam = env.camera, b = rig.all, w = env.container.clientWidth, was = cam.zoom, q = new env.THREE.Vector3(), x = 0;
          cam.clearViewOffset(); cam.zoom = 1; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
          for (var i = 0; i < 8; i++) { q.set(b[i & 1 ? 3 : 0], b[i & 2 ? 4 : 1], b[i & 4 ? 5 : 2]).project(cam); x = Math.max(x, Math.abs(q.x)); }
          cam.zoom = was; viewed = '';
          fits = clamp((1 - Math.min(352, w * 0.5) / w) * 0.95 / x, 0.3, 1);
        }
        function ring(L, i, soft) { // a band on the body round button i
          var T = Stage.env().THREE, k = L.keys[i], a = inset(k.loop, -1), b = inset(k.loop, -2.3), v = [], y = TOP + 0.9, n = a.length;
          for (var q = 0; q < n; q++) { var r = (q + 1) % n; [a[q], b[q], b[r], a[q], b[r], a[r]].forEach(function (c) { v.push(k.x + c[0], y, -k.y - c[1]); }); }
          var g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(v), 3));
          return new T.Mesh(g, new T.MeshBasicMaterial({ color: soft ? '#ffffff' : '#6a45c9', side: T.DoubleSide, transparent: true, opacity: soft ? 0.85 : 1 }));
        }
        function tick(dt, rig) {
          var to = goal(), busy = Math.abs(to - slide) > 0.002, id = [typeof sel === 'number' ? sel : '', over === sel ? '' : over].join('/'), props = Stage.props();
          if (to) { var size = [rig.all.map(Math.round), Stage.env().container.clientWidth].join(); if (size !== fitted) { fitted = size; fit(rig); busy = true; } } else fitted = '';
          slide = busy ? slide + (to - slide) * Math.min(1, dt * 11) : to; view();
          if (glow !== rig || glowAt !== id) {
            glow = rig; glowAt = id; busy = true;
            props.children.slice().forEach(function (m) { props.remove(m); m.geometry.dispose(); m.material.dispose(); });
            [[sel, false], [over === sel ? null : over, true]].forEach(function (q) { if (typeof q[0] === 'number' && q[0] < rig.L.n) props.add(ring(rig.L, q[0], q[1])); });
            props.position.set(rig.off[0], rig.off[1], rig.off[2]);
          }
          return busy;
        }
        function hover(hit) { var m = hit && /^(?:cap|mark|ink|cheeks|shine|figure(?:Ink|Cheeks)?)(\d+)/.exec(hit.meshName || ''); over = m && matchMedia('(hover: hover)').matches ? +m[1] : null; }

        // ---- The Styles tab keeps what is about the whole clicker: a word over all buttons, their number, looks, arrangement and colour set ----
        function sidebar(container) {
          var sec = el('section', 'mm-dress-sec'), l = add(sec, el('label', 'mm-dress-label', 'Spell a word, one letter per keycap')), i = add(sec, el('input', 'home-text')), row, less, more, shown;
          i.type = 'text'; i.maxLength = MAX_KEYS; i.placeholder = 'WASD'; l.htmlFor = i.id = 'kc-word';
          i.addEventListener('input', function () {
            var w = i.value.replace(/\s/g, ''), all = Object.assign({}, readCaps(api.params.caps));
            Object.keys(all).forEach(function (k) { all[k] = Object.assign({}, all[k]); delete all[k].on; delete all[k].q; });
            save(all, { word: w, deco: 0, count: Math.max(count(), w.length) }); if (sel !== null && sel !== 'body') { kind = 'letter'; page = 'on'; } sync();
          });
          row = add(sec, el('div', 'kc-count')); add(row, el('span', '', 'Keycaps'));
          less = add(row, el('button', 'kc-round', '\u2212', function () { api.setParams({ count: Math.max(1, count() - 1) }); })); less.setAttribute('aria-label', 'One keycap less');
          shown = add(row, el('strong'));
          more = add(row, el('button', 'kc-round', '+', function () { api.setParams({ count: Math.min(MAX_KEYS, count() + 1) }); })); more.setAttribute('aria-label', 'One more keycap');
          add(sec, el('p', 'mm-note', 'Tap a keycap on the model to choose its letter, shape and colours. Tap the body to change the body. You need one MX-style keyboard switch per keycap.'));
          container.insertBefore(sec, container.children[1] || null);
          setInterval(function () { var l = readCaps(api.params.caps), w = api.params.deco === 0 && !Object.keys(l).some(function (k) { return l[k] && l[k].on; }) ? api.params.word || '' : ''; if (document.activeElement !== i && i.value !== w) i.value = w; shown.textContent = count(); less.disabled = count() < 2; more.disabled = count() >= MAX_KEYS; }, 200);
        }
        function listen() {
          document.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('.mm-tab'); if (t && sel !== null && (docked() || !/styles|model/.test(t.id))) { if (docked() && t.id === 'mm-tab-styles') return; close(); slide = 0; view(); } }, true);
          document.addEventListener('keydown', function (e) {
            if (sel === null || document.querySelector('.mm-modal')) return;
            if (e.key === 'Escape') { close(); return; }
            if (sel === 'body' || e.key.length !== 1 || e.key === ' ' || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
            e.preventDefault(); page = 'on'; kind = 'letter'; change({ on: 'letter:' + e.key }); draw(); // typing with a button selected writes on it
            var text = box.querySelector('.kc-text'); text.setSelectionRange(text.value.length, text.value.length);
          });
          window.addEventListener('resize', function () { if (sel !== null) place(); });
        }
        function start(cfg) {
          var tab = cfg.tabs[0], was = tab.mount;
          tab.mount = function (container, given) {
            api = Object.assign(Object.create(given), { setParams: function (v) { // a new colour set colours every button again; a change from the side panel shows in an open window
              if (v.set !== undefined && v.caps === undefined && api.params.caps) { var all = readCaps(api.params.caps), l = {}; Object.keys(all).forEach(function (k) { l[k] = Object.assign({}, all[k]); delete l[k].c; delete l[k].m; }); v = Object.assign({ caps: JSON.stringify(l), cCap: -1, cMark: -1 }, v); }
              given.setParams(v);
              if (sel !== null && box && !box.contains(document.activeElement)) { if (sel !== 'body' && sel >= count()) close(); else if (sel !== 'body' && page === 'on' && key().kind !== kind) { kind = key().kind; draw(); } else sync(); }
            } });
            was(container, api); sidebar(container); listen();
          };
          tab.onHover = cfg.onHover = hover; tab.onPickEmpty = cfg.onPickEmpty = close;
          return cfg;
        }
        return { open: open, tick: tick, start: start, at: function () { return sel; }, styled: function (s) { sheet = s; } };
      })();

      window.MM_PIECES = function (p) { return buildKeys(p, true).entries.filter(function (e) { return !/^stem/.test(e.name); }); };
      window.MM_POSES = function (p) { return [0, -2, -TRAVEL].map(function (y) { var m = {}; for (var i = 0; i < p.count; i++) m['k' + i] = moveBy(0, y, 0); return { name: 'pressed ' + -y, move: m }; }); };
      window.MM_VARIANTS = function (rnd) { // for check.mjs: every single thing on every top, then random mixes of different buttons
        var l = [], things = FIG_NAMES.map(function (n) { return 'figure:' + n; }).concat(FACES.slice(1).map(function (n, i) { return 'face:' + (i + 1); }), ['letter:Esc', 'letter:Shift', 'letter:@', 'letter:gy&']), i, j;
        Object.keys(KEY_SIGNS).forEach(function (g) { Object.keys(KEY_SIGNS[g]).forEach(function (n) { things.push('sign:' + n); }); });
        function any(n) { return Math.floor(rnd() * n); }
        function keysOf(list) { return { count: list.length, caps: JSON.stringify(Object.assign({}, list)) }; }
        for (i = 0; i < things.length; i += 6) l.push(['things ' + i, Object.assign({ line: 1 }, keysOf(things.slice(i, i + 6).map(function (t, j) { return { on: t, t: (i / 6 + j) % KEY_TOPS.length, q: j % 4 }; })))]);
        SHAPES.forEach(function (s, i) { [20, 36].forEach(function (z) { l.push(['tops ' + s[0] + ' ' + z, Object.assign({ line: 1 }, keysOf(KEY_TOPS.map(function (t, j) { return { s: i, t: j, z: z, h: j % 2 ? KEY_LOW : KEY_HIGH, on: 'blank' }; })))]); }); });
        for (i = 0; i < 60; i++) { var K = []; for (j = 1 + any(MAX_KEYS); j > 0; j--) K.push({ s: any(SHAPES.length), t: any(KEY_TOPS.length), z: rnd() < 0.6 ? 20 : 20 + any(17), h: KEY_LOW + any(20) * 0.2, q: any(4), on: things[any(things.length)] }); l.push(['mix ' + i, Object.assign({ line: any(5), body: any(9), loop: any(2), gap: [1.6, 3][any(2)], margin: [2.4, 4, 10][any(3)] }, keysOf(K))]); }
        return l;
      };
      function look(label, v) { return { label: label, values: Object.assign({ count: 4, line: 0, cap: 1, top: 0, body: 0, deco: 0, set: 1, size: 20, height: 11.6, loop: 0, word: 'WASD', gap: 3, margin: 4, cBody: -1, cCap: -1, cMark: -1, caps: '' }, v) }; }
      function mix(label, keys, v) { return look(label, Object.assign({ count: keys.length, caps: JSON.stringify(Object.assign({}, keys)) }, v)); } // every button its own
      function shape(n) { return SHAPE_NAMES.indexOf(n); }
      function anyOne(kinds) { // something to put on a button
        var k = pickOne(kinds), g = k === 'sign' ? KEY_SIGNS[pickOne(['Cute', 'Games'])] : null;
        return k === 'face' ? 'face:' + (1 + Math.floor(Math.random() * (FACES.length - 1))) : k === 'figure' ? 'figure:' + pickOne(FIG_NAMES) : k === 'sign' ? 'sign:' + pickOne(Object.keys(g)) : 'letter:' + pickOne('ABCDEFGHJKLMNPRSTUVWXYZ'.split(''));
      }
      var hidden = { showIf: never };
      window.MM_GENERATOR = Editor.start(tabletopPage({
        build: buildKeys, code: 'MM-010', category: 'DESK // CLICKERS', title: 'Key Clicker', fileName: 'Key_Clicker', tilt: 46, minFrame: 90, view: [-14, 44], openGroups: ['Keys'], hint: 'Tap a keycap to edit it', idle: ['swell'], ownColours: true, styled: Editor.styled,
        partNames: Object.assign({ body: 'Body', ears: 'Ears', inkBody: 'Body face', cheeksBody: 'Body cheeks', shineBody: 'Body eye shine' }, numbered2('cap', 'Button', 12), numbered2('mark', 'Mark', 12), numbered2('ink', 'Face', 12), numbered2('cheeks', 'Cheeks', 12), numbered2('shine', 'Eye shine', 12), numbered2('figure', 'Figure', 12), numbered2('figureInk', 'Figure face', 12), numbered2('figureCheeks', 'Figure cheeks', 12), numbered2('switch', 'Switch (not printed)', 12), numbered2('stem', 'Switch stem (not printed)', 12)),
        parameters: [
          slider('Keys', 'count', 'Number of buttons', '', 1, MAX_KEYS, 1, 4), choice('Keys', 'cap', 'Button shape', SHAPE_NAMES, 1), choice('Keys', 'top', 'Top', KEY_TOP_NAMES), slider('Keys', 'deco', 'On all buttons', '', 0, 8, 1, 0, hidden), choice('Keys', 'line', 'Arrangement', LINES), choice('Keys', 'set', 'Colour set', SET_NAMES, 1),
          slider('Keys', 'size', 'Button size', ' mm', KEY_SMALL, KEY_BIG, 1, 20, hidden), slider('Keys', 'height', 'Button height', ' mm', KEY_LOW, KEY_HIGH, 0.2, 11.6, hidden), slider('Keys', 'round', 'Edge rounding of flat tops', ' mm', 0.4, 1.6, 0.1, 1), slider('Keys', 'gap', 'Wall between buttons', ' mm', 1.6, 8, 0.2, 3),
          choice('Body', 'body', 'Body', BODIES), slider('Body', 'margin', 'Border round the buttons', ' mm', 2.4, 10, 0.2, 4), choice('Body', 'loop', 'Keyring', LOOPS), choice('Fit', 'fit', 'Switch stem fit', FIT_NAMES, 1)
        ],
        plate: true, pieces: true, extra: { embedPrint: true },
        looks: [
          look('Candy keys', {}),
          mix('Mix and match', [{ on: 'letter:A', t: 3 }, { s: shape('Heart'), on: 'face:1', c: C.pink }, { s: shape('Round'), on: 'figure:Cat', c: C.mint }, { s: shape('Star'), on: 'blank', c: C.lemon, t: 2 }], { set: 1 }),
          mix('Macro pad', ['letter:Esc', 'sign:Undo', 'sign:Save', 'sign:Mail', 'sign:Speaker', 'sign:Play'].map(function (o, i) { return { on: o, t: 3, c: [C.cherry, C.snow, C.snow, C.snow, C.sky, C.lemon][i], m: C.ink }; }), { line: 1, cBody: C.ink }),
          mix('Little zoo', ['Bunny', 'Frog', 'Fox', 'Panda'].map(function (f, i) { return { on: 'figure:' + f, s: shape(['Flower', 'Round', 'Squircle', 'Cloud'][i]), c: [C.pink, C.leaf, C.lemon, C.sky][i] }; }), { body: 1, cBody: C.cream }),
          mix('Big red button', [{ s: 0, z: 30, t: 1, on: 'letter:OK', c: C.cherry, m: C.snow }, { on: 'sign:Heart', c: C.pink }, { on: 'sign:Star', c: C.lemon, m: C.ink }], { cBody: C.navy }),
          look('Kitty pad', { body: 3, count: 3, cap: 11, deco: 8, set: 5, cCap: C.pink }), look('Arrow keys', { line: 3, deco: 3, set: 2, top: 3, cBody: C.navy, cCap: C.sky }), look('Mood board', { count: 6, line: 1, cap: 0, deco: 2, set: 0, cBody: C.snow }), look('Flower ring', { count: 7, line: 4, cap: 0, deco: 6, set: 1, body: 1, cBody: C.leaf }), look('Froggy', { body: 6, count: 2, cap: 0, deco: 4, set: 4, cCap: C.lemon }),
          look('Bear hug', { body: 4, count: 1, cap: 3, top: 1, deco: 8, cCap: C.cherry, size: 28 }), look('Bunny pair', { body: 5, count: 2, cap: 5, deco: 1, set: 5 }), look('Cloud nine', { body: 2, count: 3, cap: 4, deco: 1, set: 11, cCap: C.lemon, cBody: C.sky }), look('Game night', { body: 7, count: 4, cap: 0, deco: 0, word: 'ABXY', set: 0, line: 1 }), look('Number pad', { count: 9, line: 2, deco: 0, word: '123456789', set: 9, top: 3, cBody: C.cocoa }), look('Caterpillar', { body: 8, count: 4, cap: 0, deco: 5, set: 0 }),
          look('Name tag', { count: 5, deco: 0, word: 'MAKER', set: 0, loop: 1, cBody: C.ink }), look('Pocket heart', { count: 1, cap: 3, body: 1, deco: 1, loop: 1, cCap: C.pink, cBody: C.berry }), look('Gem tiles', { count: 6, line: 1, cap: 2, top: 2, deco: 8, set: 7, body: 1, cBody: C.ink })
        ],
        cats: [{ key: 'line', label: 'Arrangements', items: LINES, view: [0, 64], with: { count: 7, deco: 8, body: 1 } }, { key: 'set', label: 'Colour sets', items: SET_NAMES, view: [-10, 56], with: { count: 6, line: 1, deco: 8 } },
          // the editor's pictures: on the sheet, but not in the panel
          { key: 'body', label: 'Bodies', items: BODIES, show: never, view: [-10, 56], with: { count: 3, deco: 8 } }, { key: 'loop', label: 'Keyring', items: LOOPS, show: never, view: [0, 64], with: { count: 1, body: 1 } }, { key: 'cap', label: 'Button shapes', items: SHAPE_NAMES, show: never, view: [-10, 60], only: /^cap/, with: { count: 1, deco: 8 } }, { key: 'top', label: 'Tops', items: KEY_TOP_NAMES, show: never, view: [-24, 34], only: /^cap/, with: { count: 1, deco: 8, cCap: C.sky } },
          { key: 'figure', label: 'Figures', items: FIG_NAMES, show: never, view: [-16, 20], only: /^figure/, with: function (i) { return { count: 1, caps: JSON.stringify({ 0: { on: 'figure:' + FIG_NAMES[i] } }) }; } }],
        paints: [['Body', 'cBody'], ['All buttons', 'cCap'], ['Letters and marks', 'cMark']],
        react: { caps: ['swell', function () { return typeof Editor.at() === 'number' ? new RegExp('^k' + Editor.at() + '$') : /^k/; }, ['star']], cap: ['drop', /^k/, ['star'], 0.05], deco: ['swell', /^k/, ['heart', 'star'], 0.05], body: ['hop', null, ['star']], count: ['pop', /^k/, ['spark'], 0.05], set: ['hop', /^k/, ['spark'], 0.05] },
        tap: press, tick: pressing,
        surprise: function (v) { // most buttons differ, but share one or two outlines
          var n = 1 + Math.floor(Math.random() * 6), l = [], cut = [pickOne([0, 1, 2, 3, 5, 6, 7, 9, 11]), 1], kinds = pickOne([['face'], ['sign'], ['figure', 'sign'], ['face', 'sign', 'letter'], ['figure']]), top = pickOne([0, 0, 1, 2, 3, 4, 5]);
          delete v.figure;
          for (var i = 0; i < n; i++) l.push({ s: cut[i % 2], t: top, on: anyOne(kinds) });
          return { cBody: -1, cCap: -1, cMark: -1, count: n, deco: 0, word: 'WASD', top: 0, line: n > 3 ? v.line : 0, size: 20, height: 11.6, caps: JSON.stringify(Object.assign({}, l)) };
        }
      }));
