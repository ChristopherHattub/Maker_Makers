      // =======================================================================
      // Key Clicker (source: tools/fidgets-v2/key-clicker.js): one to twelve real keyboard switches in a cute body, with printed buttons.
      // =======================================================================
      var MAX_KEYS = 12, LINES = ['One line', 'Two lines', 'Three lines', 'Arrow keys', 'Flower ring'], BODIES = ['Rounded', 'Hugging', 'Cloud', 'Kitty', 'Bear', 'Bunny', 'Frog', 'Game pad', 'Caterpillar'], TOPS = ['Letters', 'Happy faces', 'Mixed faces', 'Arrows', 'Hearts', 'Stars', 'Flowers', 'Paws', 'Plain'], LOOPS = ['None', 'Keyring loop'];
      function spots(line, n) { // key places in units of one key
        var l = [], i, rows = line < 3 ? Math.min(line + 1, n) : 0, cols = Math.ceil(n / (rows || 1));
        if (rows) for (i = 0; i < n; i++) { var r = Math.floor(i / cols), have = Math.min(cols, n - r * cols); l.push([i % cols - (have - 1) / 2, (rows - 1) / 2 - r]); }
        else if (line === 3) { l.push([0, 0.5]); for (i = 1; i < n; i++) l.push([(i - 1) % 3 - 1, -0.5 - Math.floor((i - 1) / 3)]); }
        else { l.push([0, 0]); var m = n - 1, R = m > 1 ? Math.max(1, 0.5 / Math.sin(Math.PI / m)) : 1; for (i = 0; i < m; i++) l.push([R * Math.sin(i / m * TAU), R * Math.cos(i / m * TAU)]); if (m > 6) l[0] = [0, 0]; }
        return l;
      }
      function buildKeys(p, draft) {
        var M = new Model(); M.L.print = {};
        var cell = draft ? 0.5 : 0.3, cap = Math.round(p.cap), n = Math.round(p.count), unit = keep('room' + cap, function () { return roomIn(shape2(cap, 20), 20); }), R = Math.max(p.size / 2, (HOLLOW + SKIN) * 20 / unit[0]), dy = unit[1] * R / 20;
        var g = at2(shape2(cap, R), 0, -dy), loop = keep(['cap', cap, R, cell].join(), function () { return solidLoop(g, R * 1.6, cell); }), well = keep(['well', cap, R, cell].join(), function () { return solidLoop(in2(g, -PLAY), R * 1.6 + 1, cell); }), wide = 0, tall = 0, i;
        loop.forEach(function (a) { for (var i = 0; i < loop.length; i += 3) { wide = Math.max(wide, Math.abs(a[0] - loop[i][0])); tall = Math.max(tall, Math.abs(a[1] - loop[i][1])); } });
        var step = p.gap + 2 * PLAY, px = Math.max(wide + step, 17.6), py = Math.max(tall + step, 17.6), line = Math.round(p.line); if (line > 3) px = py = Math.max(px, py, Math.hypot(wide, tall) * 0.86 + step);
        // Neighbours on a slant (arrow keys, uneven lines, rings) can still meet corner to corner: spread the keys until there is a wall between them
        function tight() { var l = spots(line, n), done = {}; return l.some(function (a, i) { return l.some(function (b, j) { var u = (a[0] - b[0]) * px, v = (a[1] - b[1]) * py, id = u.toFixed(2) + ',' + v.toFixed(2); if (j <= i || done[id] || Math.hypot(u, v) > 3 * R + 6) return false; done[id] = 1; return loop.some(function (q) { return g(q[0] + u, q[1] + v) < 2 * PLAY + 1.2; }); }); }); }
        for (i = 0; i < 40 && tight(); i++) { px += 0.5; py += 0.5; }
        var keys = spots(line, n).map(function (q) { return { x: q[0] * px, y: q[1] * py, well: well }; }), lo = [1e9, 1e9], hi = [-1e9, -1e9];
        keys.forEach(function (k) { loop.forEach(function (q) { lo = [Math.min(lo[0], q[0] + k.x), Math.min(lo[1], q[1] + k.y)]; hi = [Math.max(hi[0], q[0] + k.x), Math.max(hi[1], q[1] + k.y)]; }); });
        // ---- Body ----
        var m = p.margin + PLAY, bs = Math.round(p.body), A = (hi[0] - lo[0]) / 2 + m, B = (hi[1] - lo[1]) / 2 + m, cx = (lo[0] + hi[0]) / 2, cy = (lo[1] + hi[1]) / 2, face = bs > 2 && bs < 7 ? 7.5 : 0, box = at2(box2(A, B + face / 1.0, Math.min(A, B) * 0.45), 0, -face), ear = clamp(A * 0.3, 7, 15), T = B, out;
        if (bs === 0) out = box2(A, B, Math.min(A, B, 14) * 0.6);
        else if (bs === 1) { var hug = keys.map(function (k) { return at2(in2(g, -m - 1), k.x - cx, k.y - cy); }), core = []; keys.forEach(function (a, i) { keys.forEach(function (b, j) { if (j > i && Math.hypot(a.x - b.x, a.y - b.y) < Math.max(px, py) * 1.45) core.push(rod2([a.x - cx, a.y - cy], [b.x - cx, b.y - cy], 9)); }); }); out = blend2(hug.concat(core), 3); }
        else if (bs === 2) { var c = [box2(A, B, 6)], nx = Math.max(2, Math.round(A / 9)), ny = Math.max(1, Math.round(B / 10)); for (i = 0; i <= nx; i++) { var x = (i / nx * 2 - 1) * (A - 4); c.push(at2(disc2(A / nx * 1.05 + (i % 2 ? 1.5 : 0)), x, B - 2), at2(disc2(A / nx * 1.02), x, -B + 3)); } for (i = 0; i <= ny; i++) { var v = (i / ny * 2 - 1) * (B - 5); c.push(sym2(at2(disc2(B / ny * 0.9), A - 2, v))); } out = blend2(c, 1.5); }
        else if (bs === 3) out = blend2([box, sym2(poly2([[A - ear * 2.1, T - 3], [A - 1, T - ear * 0.9], [A - ear * 0.25, T + ear * 1.05]]))], 3);
        else if (bs === 4) out = blend2([box, sym2(at2(disc2(ear * 0.85), A - ear * 0.75, T + ear * 0.1))], 2);
        else if (bs === 5) out = blend2([box, sym2(rod2([Math.min(A * 0.45, ear * 1.3), T - 4], [Math.min(A * 0.55, ear * 1.7), T + ear * 1.9], ear * 0.5, ear * 0.42))], 3);
        else if (bs === 6) out = blend2([box, sym2(at2(disc2(ear * 0.9), Math.max(A * 0.52, ear), T + ear * 0.12))], 2.5);
        else if (bs === 7) out = blend2([box2(A, B, Math.min(A, B) * 0.6), sym2(rod2([A - 3, -B * 0.1], [A + 7, -B - 9], Math.min(B * 0.7, 13), 9))], 8);
        else { var bumps = Math.max(2, Math.round(A / 11)); out = blend2([box2(A, B, 8), repeat2(at2(disc2(A / bumps * 1.02), 0, B - 3), 2 * A / bumps, -A, A), repeat2(at2(disc2(A / bumps * 1.02), 0, -B + 3), 2 * A / bumps, -A, A), at2(disc2(13), -A - 9, 1), rod2([-A - 12, 10], [-A - 16, 21], 1.9), rod2([-A - 5, 10], [-A - 3, 22], 1.9), at2(disc2(3.2), -A - 16, 22), at2(disc2(3.2), -A - 3, 23)], 2); }
        out = blend2([out].concat(keys.map(function (k) { return at2(in2(g, -PLAY - 2.2), k.x - cx, k.y - cy); })), 1); // at least 2.2 mm of wall round every button
        var through = [], left = bs === 8 ? A + 1 : -A, loopY = bs === 8 ? 0 : clamp(B - 9, -B, B);
        if (p.loop > 0.5) { var lx = left + (bs === 8 ? 5 : -(bs === 7 ? 1 : 3)), ly = bs === 1 ? keys[0].y - cy : bs === 7 ? B * 0.4 : loopY; if (bs === 1) lx = keys.reduce(function (a, k) { return Math.abs(k.y - keys[0].y) < 1 ? Math.min(a, k.x - cx) : a; }, 0) - wide / 2 - m - 3; if (bs === 2) lx -= 4; for (i = 0; i < 40 && bs !== 8 && keys.some(function (k) { return g(lx + cx - k.x, ly + cy - k.y) < 5.4; }); i++) lx -= 1; out = blend2([out, rod2([lx + (bs === 8 ? -5 : 5) + (bs === 8 ? 0 : i), ly], [lx, ly], 5.6)], 1.5); through = [ringPts(2.6, 28)].map(function (l) { return moved2(l, lx + cx, ly + cy); }); }
        var E = [A + 34, B + 42], whole = keep(['body', bs, A, B, cap, R, n, line, p.gap, p.loop, cell].join(), function () { return cutout(out, [-E[0], -E[1]], E, cell * 1.3, { tol: 0.04 }).map(function (s) { return s.outer; }).sort(function (a, b) { return area2(b) - area2(a); })[0].map(function (q) { return [q[0] + cx, q[1] + cy]; }); });
        var bodyC = tint(p.cBody, [C.lilac, C.sky, C.snow, C.peach, C.caramel, C.snow, C.lime, C.navy, C.lime][bs]);
        M.add('body', 'body', bodyC, keep(['seat', bs, A, B, cap, R, n, line, p.gap, p.loop, p.margin, cell].join(), function () { return seatBody(whole, keys, through); }));
        if (face) addFace(M, 'body', 'Body', [5, 1, 11, 6][bs - 3], 9.5, TOP, [cx, cy - B - 1.2]);
        if (bs === 8) addFace(M, 'body', 'Body', 1, 10.5, TOP, [cx - A - 9, cy + 1]);
        if (bs === 3 || bs === 5 || bs === 4) M.add('ears', 'body', hex(bs === 4 ? C.cream : C.pink), plate(['ears', bs, A, T, ear, cap, R].join(), cut2(sym2(bs === 3 ? poly2([[A - ear * 1.25, T + 0.5], [A - ear * 0.62, T - ear * 0.1], [A - ear * 0.5, T + ear * 0.5]]) : bs === 4 ? at2(disc2(ear * 0.4), A - ear * 0.72, T + ear * 0.32) : rod2([Math.min(A * 0.47, ear * 1.38), T + 3], [Math.min(A * 0.55, ear * 1.7), T + ear * 1.8], ear * 0.22)), or2.apply(null, keys.map(function (k) { return at2(in2(g, -PLAY - 0.8), k.x - cx, k.y - cy); }))), [A + 10, T + ear * 3], TOP - 0.4, TOP + 0.7, { cell: 0.3, top: 0.25, at: [cx, cy] }));
        // ---- Buttons ----
        var word = String(p.word === undefined ? 'WASD' : p.word).replace(/\s/g, ''), deco = Math.round(p.deco), h = p.height, cut = keep(['button', cap, R, h, p.fit, p.round, cell].join(), function () { return merge(buttonOf(loop, h, p.fit, p.round)); }), away = (hi[1] - lo[1]) / 2 + B + (face ? 16 : 4) + (bs === 7 ? 14 : 0) + p.margin, r = R * unit[0] / 20;
        keys.forEach(function (k, i) {
          var b = 'k' + i, col = p.cCap < 0 || p.cCap === undefined ? fromSet(p.set, i, -1) : tint(p.cCap, 0), dark = [C.ink, C.navy, C.cocoa, C.berry, C.grape, C.blue, C.teal].map(hex).indexOf(col) >= 0, light = [C.snow, C.cream].map(hex).indexOf(col) >= 0, y = CAPS_FROM + h, mark = tint(p.cMark, dark ? C.cream : deco && light ? C.pink : deco ? C.snow : C.ink);
          M.add('cap' + i, b, col, shift(cut, [k.x, CAPS_FROM, -k.y]));
          if (deco === 0) { if (word[i % (word.length || 1)]) M.add('mark' + i, b, mark, shift(chunk(letters(word[i % word.length], r * 1.15, r * 1.6), y - 0.4, y + 0.8, 0.25), [k.x, 0, -k.y])); }
          else if (deco < 3) addFace(M, b, i, deco === 1 ? (cap === 6 ? 5 : 1) : [1, 2, 6, 3, 9, 4, 11, 7, 5, 8, 10][i % 11], r * 0.98, y, [k.x, k.y], 0, dark ? C.cream : C.ink);
          else if (deco < 8) M.add('mark' + i, b, mark, plate(['mark', deco, r].join(), deco === 3 ? poly2([[-0.62 * r, -0.4 * r], [0.62 * r, -0.4 * r], [0, 0.6 * r]]) : deco === 6 ? cut2(petals2(6, r * 0.72), disc2(r * 0.2)) : mark2([3, 4, 5, 11][deco - 4], r * 0.72), r, y - 0.4, y + 0.8, { cell: 0.22, top: 0.25, at: [k.x, k.y], turn: deco === 3 ? [0, 90, 180, 270][i % 4] : 0 }));
          M.L.print[b] = [[-cx, -CAPS_FROM, cy + away + (hi[1] - cy)]];
          switchAt(M, i, k.x, k.y);
        });
        M.L.print.body = [[-cx, 0, cy]];
        M.L.n = n;
        return M;
      }
//#page
      var down = []; for (var di = 0; di < MAX_KEYS; di++) down.push({ v: 0, t: 9 });
      function press(bone) { var m = /^k(\d+)/.exec(bone); if (m) { down[+m[1]].t = 0; Stage.knock([1500, 700]); } else { down.forEach(function (d, i) { d.t = -i * 0.07; }); Stage.knock([1500, 700, 1500, 700]); } return true; }
      function pressing(B, t, dt, rig, M) {
        var busy = false;
        for (var i = 0; i < rig.L.n; i++) { var d = down[i], a, s; if (d.t < 0.4) { d.t += dt; busy = true; } a = d.t < 0 ? 0 : d.t < 0.07 ? d.t / 0.07 : d.t < 0.14 ? 1 : Math.max(0, 1 - (d.t - 0.14) / 0.1); s = -TRAVEL * a; if (B['k' + i]) nudge(B['k' + i], M, 0, s, 0); if (B['stem' + i]) nudge(B['stem' + i], M, 0, s, 0); }
        return busy;
      }
      window.MM_PIECES = function (p) { return buildKeys(p, true).entries.filter(function (e) { return !/^stem/.test(e.name); }); };
      window.MM_POSES = function (p) { return [0, -2, -TRAVEL].map(function (y) { var m = {}; for (var i = 0; i < p.count; i++) m['k' + i] = moveBy(0, y, 0); return { name: 'pressed ' + -y, move: m }; }); };
      function look(label, v) { return { label: label, values: Object.assign({ count: 4, line: 0, cap: 1, body: 0, deco: 0, set: 1, size: 20, loop: 0, word: 'WASD', gap: 3, margin: 4, cBody: -1, cCap: -1, cMark: -1 }, v) }; }
      window.MM_GENERATOR = tabletopPage({
        build: buildKeys, code: 'MM-010', category: 'DESK // CLICKERS', title: 'Key Clicker', fileName: 'Key_Clicker', tilt: 46, minFrame: 90, view: [-14, 44], openGroups: ['Keys'], hint: 'Tap a button to click it', idle: ['swell'],
        partNames: Object.assign({ body: 'Body', ears: 'Ears', inkBody: 'Body face', cheeksBody: 'Body cheeks', shineBody: 'Body eye shine' }, numbered2('cap', 'Button', 12), numbered2('mark', 'Mark', 12), numbered2('ink', 'Face', 12), numbered2('cheeks', 'Cheeks', 12), numbered2('shine', 'Eye shine', 12), numbered2('switch', 'Switch (not printed)', 12), numbered2('stem', 'Switch stem (not printed)', 12)),
        parameters: [
          slider('Keys', 'count', 'Number of buttons', '', 1, MAX_KEYS, 1, 4), choice('Keys', 'cap', 'Button shape', SHAPE_NAMES, 1), choice('Keys', 'deco', 'On the buttons', TOPS), choice('Keys', 'line', 'Arrangement', LINES), choice('Keys', 'set', 'Colour set', SET_NAMES, 1),
          slider('Keys', 'size', 'Button size (grows if the switch needs more room)', ' mm', 20, 36, 1, 20), slider('Keys', 'height', 'Button height', ' mm', 11.4, 15, 0.2, 11.6), slider('Keys', 'round', 'Top edge rounding', ' mm', 0.4, 1.6, 0.1, 1), slider('Keys', 'gap', 'Wall between buttons', ' mm', 1.6, 8, 0.2, 3),
          choice('Body', 'body', 'Body', BODIES), slider('Body', 'margin', 'Border round the buttons', ' mm', 2.4, 10, 0.2, 4), choice('Body', 'loop', 'Keyring', LOOPS), choice('Fit', 'fit', 'Switch stem fit', FIT_NAMES, 1)
        ],
        plate: true, extra: { embedPrint: true, params: { word: 'WASD' } },
        looks: [
          look('Candy keys', {}), look('Kitty pad', { body: 3, count: 3, cap: 11, deco: 8, set: 5, cCap: C.pink }), look('Arrow keys', { line: 3, deco: 3, set: 2, cBody: C.navy, cCap: C.sky }), look('Mood board', { count: 6, line: 1, cap: 0, deco: 2, set: 0, cBody: C.snow }), look('Flower ring', { count: 7, line: 4, cap: 0, deco: 6, set: 1, body: 1, cBody: C.leaf }), look('Froggy', { body: 6, count: 2, cap: 0, deco: 4, set: 4, cCap: C.lemon }),
          look('Bear hug', { body: 4, count: 1, cap: 3, deco: 8, cCap: C.cherry, size: 28 }), look('Bunny pair', { body: 5, count: 2, cap: 5, deco: 1, set: 5 }), look('Cloud nine', { body: 2, count: 3, cap: 4, deco: 1, set: 11, cCap: C.lemon, cBody: C.sky }), look('Game night', { body: 7, count: 4, cap: 0, deco: 0, word: 'ABXY', set: 0, line: 1 }), look('Number pad', { count: 9, line: 2, deco: 0, word: '123456789', set: 9, cBody: C.cocoa }), look('Caterpillar', { body: 8, count: 4, cap: 0, deco: 5, set: 0 }),
          look('Name tag', { count: 5, deco: 0, word: 'MAKER', set: 0, loop: 1, cBody: C.ink }), look('Pocket heart', { count: 1, cap: 3, body: 1, deco: 1, loop: 1, cCap: C.pink, cBody: C.berry }), look('Hex tiles', { count: 6, line: 1, cap: 2, deco: 8, set: 7, body: 1, cBody: C.ink })
        ],
        cats: [{ key: 'body', label: 'Bodies', items: BODIES, view: [-10, 56], with: { count: 3, deco: 8 } }, { key: 'cap', label: 'Button shapes', items: SHAPE_NAMES, view: [-10, 60], only: /^cap/, with: { count: 1 } }, { key: 'deco', label: 'On the buttons', items: TOPS, view: [0, 64], only: /^(cap|mark|ink\d|cheeks\d|shine\d)/, with: { count: 1, word: 'A' } }, { key: 'line', label: 'Arrangements', items: LINES, view: [0, 64], with: { count: 7, deco: 8, body: 1 } }, { key: 'loop', label: 'Keyring', items: LOOPS, view: [0, 64], with: { count: 1, body: 1 } }, { key: 'set', label: 'Colour sets', items: SET_NAMES, view: [-10, 56], with: { count: 6, line: 1, deco: 8 } }],
        paints: [['Body', 'cBody'], ['All buttons', 'cCap'], ['Letters and marks', 'cMark']],
        own: function (p, k) { return { cBody: [C.lilac, C.sky, C.snow, C.peach, C.caramel, C.snow, C.lime, C.navy, C.lime][p.body], cCap: SETS[p.set][1][0], cMark: p.deco ? C.snow : C.ink }[k]; },
        react: { cap: ['drop', /^k/, ['star'], 0.05], deco: ['swell', /^k/, ['heart', 'star'], 0.05], body: ['hop', null, ['star']], count: ['pop', /^k/, ['spark'], 0.05], set: ['hop', /^k/, ['spark'], 0.05] },
        tap: press, tick: pressing, surprise: function () { return { cBody: -1, cCap: -1, cMark: -1, count: 1 + Math.floor(Math.random() * 6) }; }
      });
      wordsBox(window.MM_GENERATOR, { key: 'word', label: 'Letters (one per button)', max: MAX_KEYS, placeholder: 'WASD', note: 'You need one MX-style keyboard switch per button. They press into the body from above.', show: function (p) { return p.deco === 0; } });
