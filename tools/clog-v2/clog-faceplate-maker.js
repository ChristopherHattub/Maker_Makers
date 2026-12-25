      // =======================================================================
      // Clog Faceplate Maker (source: tools/clog-v2/clog-faceplate-maker.js): a character plate for the top of a clog. 21 Blender faces with loose
      // eyes, mouths, hats and a name ribbon. The plate lies on the shoe; two snap buttons come up through the holes and the eyes click onto them.
      // =======================================================================
      var FACES = MODELS.names.plate, EYES = MODELS.names.eye, FACE_HATS = ['None'].concat(MODELS.names.hat.map(function (h) { return h[1]; })), MOUTHS = ['Smile', 'Grin', 'Tongue out', 'Oh!', 'Grumpy', 'None'], MOUTH_KEYS = ['smile', 'grin', 'tongue', 'oh', 'frown', ''];
      var SIZES = ['Kids small', 'Kids big', 'Adult small', 'Adult medium', 'Adult large', 'My own'], STEPS = [14, 16.5, 17.5, 19, 21]; // mm from one hole to the next: estimates
      var CANDY = ['#ff6f91', '#ff9a4d', '#ffcf3f', '#5cc98a', '#4db3f0', '#9a7bea'];
      function faceOf(p) { return MODELS.plate[FACES[Math.round(p.face)][0]]; }
      function eyeOf(p) { return MODELS.eye[EYES[Math.round(p.eyes)][0]]; }
      function faceHat(p) { var h = Math.round(p.hat); return h ? MODELS.hat[MODELS.names.hat[h - 1][0]] : null; }
      function hasMouth(p) { return faceOf(p).parts.some(function (q) { return q.k.indexOf('@') > 0; }); }
      function between(p) { var z = Math.round(p.size); return z > 4 ? p.apart : STEPS[z] * 2; } // the eyes sit two holes apart
      function footOf(m, half) { opened(m); var y = 1e9; for (var i = 0; i < m.P.length; i += 3) if (Math.abs(m.P[i]) < half) y = Math.min(y, m.P[i + 1]); return y; }
      function ribbon(M, p, s, foot) { // a name on a ribbon that hangs from the chin
        var text = spell(p.name).slice(0, 10), k = 0.36 * s, x = 0, H = 11.6 * s, T = 3 * s, set = [];
        if (!text.trim()) return;
        text.trim().split('').forEach(function (c) { if (c === ' ') { x += 7 * k; return; } var d = MODELS.letter[c]; set.push([c, d, x + d.w * k / 2]); x += d.w * k + 0.5 * s; });
        x -= 0.5 * s; var W = Math.max(x + 9 * s, 26 * s), y = foot + 2.4 * s - H / 2;
        M.add('ribbon', 'plate', own(p.rainbow >= 1 ? '#ffffff' : '#ff6f91', p.cRibbon), keep(['ribbon', W, H, T, y].join(), function () {
          var o = outline(rect(W, H), H * 0.32, 0.8);
          return shift(loft([o.push(0, -0.4), o.push(0.4, 0), o.push(T - 0.7, 0), o.push(T, -0.7)]), [0, y, 0], 90);
        }));
        M.add('ribbon ends', 'plate', own(p.rainbow >= 1 ? '#f4ead4' : '#d94a70', p.cRibbon), keep(['ends', W, H, y].join(), function () {
          var E = [[W / 2 - 4 * s, -H * 0.62], [W / 2 + 6 * s, -H * 0.62], [W / 2 + 3 * s, -H * 0.2], [W / 2 + 6 * s, H * 0.24], [W / 2 - 4 * s, H * 0.24]], T2 = T * 0.62;
          var one = shift(loft([atY(E, 0), atY(E, T2)]), [0, y, 0], 90); return merge([one, mirror(one)]);
        }));
        set.forEach(function (q, i) { M.add('name ' + (i + 1), 'plate', own(p.rainbow >= 1 ? CANDY[i % CANDY.length] : '#ffffff', p.cName), keep(['name', q[0], k, q[2], x, y, T].join(), function () { return placed(q[1].parts[0].m, [q[2] - x / 2, y - 0.9 * s, T - 0.2], k, k * 0.62, 0); })); });
      }
      function buildFace(p, draft) {
        var M = new Model(), fit = { gap: p.gap, snap: p.snap };
        if (Math.round(p.make) === 1) return fitTest(M, p, fit);
        var s = between(p) / 38, d = faceOf(p), E = eyeOf(p), mouth = MOUTH_KEYS[Math.round(p.mouth)], show = Math.round(p.show), hat = faceHat(p), key = [Math.round(p.face), s].join(), floor = d.floor * s, hole = PEG + fit.gap + fit.snap + 0.25;
        d.parts.forEach(function (q) {
          var a = q.k.indexOf('@'), name = a > 0 ? q.k.slice(0, a) : q.k;
          if (a > 0 && q.k.slice(a + 1) !== mouth) return;
          if (name === 'blush' && Math.round(p.cheeks) === 1) return;
          M.add(name, 'plate', name === 'body' ? own(q.c, p.cMain) : q.c, keep([key, q.k, q.m.r && q.m.r.length ? hole : 0].join(), function () { return placed(q.m, [0, 0, 0], s, s, 0, through(hole)); }));
        });
        if (hat) hat.parts.forEach(function (q, i) { M.add('hat ' + q.k, 'plate', i ? q.c : own(q.c, p.cHat), keep([key, 'hat', p.hat, q.k].join(), function () { return placed(q.m, [d.hat[0] * s, d.hat[1] * s, 0], d.hat[2] * s, d.hat[2] * s * 1.25, d.hat[3]); })); });
        ribbon(M, p, s, footOf(d.parts[0].m, 10) * s);
        var b = reachOf(M.entries.map(function (e) { return e.tris; })), but = button({ hole: p.hole, shoe: p.shoe, more: floor }, fit), gx = 19 * s, gy = d.ey * s, R = 7.7 * s, up = show === 2 ? 26 : 0, D = but.disc, wide = Math.max(R, D) * 2 + 3;
        M.L.print = { plate: [[0, 0, 0], -90] }; M.L.shoe = show < 2 ? show === 0 : false;
        [-1, 1].forEach(function (side, i) {
          var n = i ? 'right' : 'left', eb = 'eye' + i, bb = 'button' + i, ex = side * gx, ez = floor + up, bz = show === 2 ? -20 : 0, front = -b[1] + 5, px = side * wide / 2;
          E.parts.forEach(function (q, j) { M.add(n + ' ' + q.k, eb, j ? q.c : own(q.c, p.cEyes), keep(['eye', p.eyes, q.k, s, ex, gy, ez, fit.gap, fit.snap].join(), function () { return placed(q.m, [ex, gy, ez], s, s, 0, q.m.r && q.m.r.length ? socket(fit) : null); })); });
          M.add('button ' + (i + 1), bb, own('#ffffff', p.cButton), keep(['but', ex, gy, bz, p.hole, p.shoe, floor, fit.gap, fit.snap].join(), function () { return shift(but.t, [ex, gy, bz]); }));
          M.L.print[eb] = [[px - ex, -ez, front + R + gy], -90]; M.L.print[bb] = [[px - ex, -but.low - bz, front + R * 2 + 3 + D + gy], -90];
        });
        M.L.at = [0, gy]; M.L.k = s;
        return p.card ? backdrop(M, p, gy, s) : M;
      }

      //#page
      var FACE_LOOKS = [
        { label: 'Frog pal', values: { face: 0, eyes: 0, mouth: 0 } },
        { label: 'Cool cat', values: { face: 1, eyes: 7, mouth: 0, hat: 7, shoeColor: 4 } },
        { label: 'Birthday bear', values: { face: 2, eyes: 0, mouth: 1, hat: 3, name: 'YAY!', shoeColor: 1 } },
        { label: 'Panda chef', values: { face: 3, eyes: 0, mouth: 0, hat: 9, shoeColor: 0, cEyes: -1 } },
        { label: 'Duck with a name', values: { face: 6, eyes: 0, name: 'MIA', shoeColor: 2 } },
        { label: 'Dizzy monster', values: { face: 12, eyes: 8, mouth: 1, shoeColor: 6 } },
        { label: 'Star struck robot', values: { face: 13, eyes: 4, mouth: 1, shoeColor: 6 } },
        { label: 'Santa penguin', values: { face: 9, eyes: 0, hat: 6, shoeColor: 1 } },
        { label: 'Unicorn', values: { face: 10, eyes: 2, mouth: 0, shoeColor: 4 } },
        { label: 'Spooky ghost', values: { face: 14, eyes: 1, mouth: 3, hat: 8, name: 'BOO', shoeColor: 7 } },
        { label: 'Sleepy cloud', values: { face: 20, eyes: 3, mouth: 0, shoeColor: 2 } },
        { label: 'Love heart', values: { face: 17, eyes: 5, mouth: 2, hat: 1, shoeColor: 5 } }
      ].map(function (l) { l.values = Object.assign({ mouth: 0, hat: 0, name: '', make: 0, cMain: -1, cEyes: -1, cHat: -1, cRibbon: -1, cName: -1, shoeColor: 0 }, l.values); return l; });
      function made(p) { return Math.round(p.make) === 0; }
      var names = function (l) { return l.map(function (q) { return q[1]; }); }, CARD = { show: 1 }, ONLY = /^(?!.*button)/;
      window.MM_GENERATOR = copies(wordsBox(tabletopPage({
        build: buildFace, code: 'MM-162', category: 'Jewelry & Accessories', title: 'Clog Faceplate Maker', fileName: 'clog_faceplate', plate: true, minFrame: 135, table: 1.1, tilt: 14, jump: 0.3, view: [14, 12],
        hint: 'Tap the eyes to play with them', lookOnly: ONLY, confetti: ['heart', 'star', 'spark'], extra: { printCheckOptions: { bedGap: DEEP + 0.8 } },
        parameters: [
          { group: 'Show', key: 'card', label: 'Card picture', unit: '', min: 0, max: 3, step: 1, value: 0, showIf: never }, { group: 'Show', key: 'many', label: 'Card copies', unit: '', min: 1, max: 4, step: 1, value: 1, showIf: never },
          choice('Face', 'face', 'Character', names(FACES)), choice('Face', 'eyes', 'Eyes', names(EYES)), choice('Face', 'mouth', 'Mouth', MOUTHS), choice('Face', 'cheeks', 'Cheeks', ['Rosy', 'Plain']), choice('Face', 'hat', 'Hat', FACE_HATS),
          { group: 'Face', key: 'name', label: 'Name', unit: '', min: 0, max: 0, step: 1, value: '', showIf: never }, choice('Face', 'rainbow', 'Name colours', ['One colour', 'Rainbow']),
          choice('Size', 'size', 'Shoe', SIZES, 3), slider('Size', 'apart', 'Between the two eye holes', 'mm', 26, 46, 0.5, 38, { showIf: function (p) { return Math.round(p.size) === 5; } }),
          slider('Fit on the shoe', 'hole', 'Hole in the shoe', 'mm', 8, 13, 0.5, 10), slider('Fit on the shoe', 'shoe', 'Thickness of the shoe there', 'mm', 2, 8, 0.5, 4),
          slider('Fit on the shoe', 'gap', 'Room around the peg', 'mm', 0.05, 0.4, 0.05, 0.15), slider('Fit on the shoe', 'snap', 'How firmly it clicks', 'mm', 0.1, 0.5, 0.05, 0.25),
          choice('Print', 'copies', 'How many', ['One', 'A pair']), choice('Print', 'make', 'Print', ['The faceplate', 'Fit test first']),
          choice('Show', 'show', 'Show it', ['On the shoe', 'On the podium', 'Taken apart']), choice('Show', 'shoeColor', 'Shoe colour (only for show)', SHOES.map(function (c) { return c[0]; }))
        ],
        looks: FACE_LOOKS,
        cats: [
          { key: 'face', label: 'Character', items: names(FACES), show: made, with: CARD, only: ONLY },
          { key: 'eyes', label: 'Eyes', items: names(EYES), show: made, with: CARD, only: /^left/, view: [10, 6] },
          { key: 'mouth', label: 'Mouth', items: MOUTHS, show: function (p) { return made(p) && hasMouth(p); }, with: Object.assign({ face: 20 }, CARD), only: ONLY },
          { key: 'cheeks', label: 'Cheeks', items: ['Rosy', 'Plain'], show: made, with: Object.assign({ face: 2 }, CARD), only: ONLY },
          { key: 'hat', label: 'Hat', items: FACE_HATS, show: made, with: Object.assign({ face: 2 }, CARD), only: ONLY },
          { key: 'rainbow', label: 'Name colours', items: ['One colour', 'Rainbow'], show: function (p) { return made(p) && !!spell(p.name).trim(); }, with: Object.assign({ name: 'MIA' }, CARD), only: ONLY },
          { key: 'size', label: 'Shoe size', items: SIZES, show: made, with: { card: 2 }, view: [0, 8], only: ONLY },
          { key: 'copies', label: 'How many', items: ['One', 'A pair'], show: made, only: ONLY, with: function (i) { return { card: 3, many: i + 1 }; } },
          { key: 'make', label: 'Print', items: ['The faceplate', 'Fit test first'], with: CARD },
          { key: 'show', label: 'Show it', items: ['On the shoe', 'On the podium', 'Taken apart'], show: made, view: [34, 16], with: function (i) { return { card: i ? 0 : 1 }; } },
          { key: 'shoeColor', label: 'Shoe colour (only for show)', items: SHOES.map(function (c) { return c[0]; }), show: function (p) { return made(p) && Math.round(p.show) === 0; }, with: { card: 1 }, only: ONLY }
        ],
        paints: [['Face', 'cMain'], ['Eyes', 'cEyes'], ['Hat', 'cHat'], ['Ribbon', 'cRibbon'], ['Name', 'cName'], ['Buttons', 'cButton']],
        own: function (p, k) {
          if (k === 'cMain') return nearest(made(p) ? faceOf(p).parts[0].c : '#ffd84d');
          if (k === 'cEyes') return nearest(eyeOf(p).parts[0].c);
          if (k === 'cHat') return faceHat(p) ? nearest(faceHat(p).parts[0].c) : -1;
          return k === 'cRibbon' && !(p.rainbow >= 1) ? nearest('#ff6f91') : 23;
        },
        surprise: function () { return { make: 0, show: 0, copies: 0, size: 3, hat: Math.random() < 0.4 ? 0 : 1 + Math.floor(Math.random() * 10), mouth: Math.floor(Math.random() * 5), cheeks: 0, cMain: -1, cEyes: -1, cHat: -1, cButton: -1 }; },
        react: { face: ['pop', null, ['heart', 'star']], eyes: ['spin', /eye/, ['star']], mouth: ['wobble', /plate|eye/, ['heart'], 0], hat: ['swell', /plate/, ['star']], name: ['swell', /plate/, ['spark']], size: ['swell', null, [], 0], snap: ['hop', /button/, ['spark']], show: ['swell', null, []], shoeColor: ['swell', /plate/, ['spark']] },
        idle: ['swell'],
        tap: function (b, api, view) { if (/eye/.test(b)) { Stage.play('spin', [b]); Stage.burst(['star'], b, 5); } else { Stage.play('wobble', Object.keys(view.box).filter(function (n) { return !/button/.test(n); }), 0); Stage.burst(['heart'], b, 5); } Stage.knock([560, 700]); return true; },
        tick: function (B, t, dt, rig) { var p = rig.p, k = rig.L.k || 1, at = rig.L.at || [0, 0]; turnView(Math.round(p.show) === 2 && made(p) ? 42 : 14); showShoe(!!rig.L.shoe, Math.round(p.shoeColor), [rig.off[0], rig.off[1] + at[1], rig.off[2]], k); }
      }), { key: 'name', label: 'Name on a ribbon (leave empty for none)', max: 10, placeholder: 'MIA', note: 'A to Z, 0 to 9, ! ? & + and <3 for a heart, * for a star.', show: made }),
      function (p) { return made(p) && Math.round(p.copies) === 1 ? 2 : 1; }, 4);
