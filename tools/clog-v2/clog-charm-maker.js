      // =======================================================================
      // Clog Charm Maker (source: tools/clog-v2/clog-charm-maker.js): charms for clogs with round holes. 53 Blender sculpts with moods and hats,
      // balloon letters, borders and badges. A charm prints on its back; a snap button goes through the shoe from inside and clicks into it.
      // =======================================================================
      var GROUPS = ['Characters', 'Treats', 'Nature', 'Fun things', 'Letters'], SETS = [
        ['frog', 'cat', 'bear', 'panda', 'bunny', 'fox', 'duck', 'axolotl', 'dino', 'penguin', 'unicorn', 'cow', 'monster', 'robot', 'ghost', 'octopus', 'whale', 'turtle', 'bee', 'ladybug', 'butterfly'],
        ['avocado', 'donut', 'boba', 'icecream', 'watermelon', 'pizza', 'burger', 'egg', 'sushi', 'cupcake', 'strawberry', 'pumpkin'],
        ['daisy', 'sunflower', 'flower', 'mushroom', 'cactus', 'cloud', 'rainbow', 'sun', 'moon'],
        ['smiley', 'heart_', 'star_', 'rocket', 'planet', 'gem', 'gamepad', 'soccer', 'basketball', 'bolt', 'paw']];
      var KEYS = ['animal', 'treat', 'nature', 'fun'], MOODS = ['Happy', 'Sleepy', 'Cheeky', 'In love', 'No face'], MOOD_KEYS = ['happy', 'sleepy', 'cheeky', 'love', ''];
      var BACKINGS = ['None', 'Border'].concat(MODELS.names.back.map(function (b) { return b[1]; })), CHARM_HATS = ['None'].concat(MODELS.names.hat.map(function (h) { return h[1]; }));
      var BACK_OWN = ['#ffd84d', '#8fdcc0', '#ffb3ca', '#7cc4f2', '#ffffff', '#c5a8f2', '#ff9a4d', '#8fdcc0'], CANDY = ['#ff6f91', '#ff9a4d', '#ffcf3f', '#5cc98a', '#4db3f0', '#9a7bea'];
      function whichCharm(p) { var g = Math.round(p.group); return g > 3 ? null : SETS[g][Math.round(p[KEYS[g]])]; }
      function hasFace(p) { var n = whichCharm(p); return !!n && MODELS.charm[n].parts.some(function (q) { return q.k.indexOf('@') > 0; }); }
      function hasHat(p) { var n = whichCharm(p); return !!n && !!MODELS.charm[n].hat; }
      function hatDone(p) { return hasHat(p) && Math.round(p.hat) > 0 ? MODELS.hat[MODELS.names.hat[Math.round(p.hat) - 1][0]] : null; }
      function lettersOf(p) { var w = spell(p.word).replace(/ /g, '').slice(0, 10); return Math.round(p.group) === 4 ? (w || 'A') : ''; }
      // How much smaller a piece must be to stay inside a badge: compared direction by direction, both are measured from their middle.
      function rangeOf(list, f) { // farthest or nearest points in 72 directions; list: [[model, scale, x, y, turn]]
        var o = new Float32Array(72).fill(f > 0 ? 0 : 1e9);
        list.forEach(function (l) {
          var m = opened(l[0]), c = Math.cos((l[4] || 0) * TAU / 360), s = Math.sin((l[4] || 0) * TAU / 360);
          for (var i = 0; i < m.P.length; i += 3) { var a = m.P[i] * l[1], b = m.P[i + 1] * l[1], x = l[2] + a * c - b * s, y = l[3] + a * s + b * c, r = Math.hypot(x, y), k = Math.floor((Math.atan2(y, x) / TAU + 1) * 72) % 72; o[k] = f > 0 ? Math.max(o[k], r) : Math.min(o[k], r); }
        });
        return o;
      }
      function seated(back, list) { // { k, x, y } for list on the badge
        var lo = [1e9, 1e9], hi = [-1e9, -1e9], rim = MODELS.back[back].parts[1].m;
        list.forEach(function (l) { var m = opened(l[0]); for (var i = 0; i < m.P.length; i += 3) for (var c = 0; c < 2; c++) { var v = m.P[i + c] * l[1] + l[2 + c]; lo[c] = Math.min(lo[c], v); hi[c] = Math.max(hi[c], v); } });
        var x = -(lo[0] + hi[0]) / 2, y = -(lo[1] + hi[1]) / 2, a = rangeOf(list.map(function (l) { return [l[0], l[1], l[2] + x, l[3] + y, l[4]]; }), 1), b = rangeOf([[rim, 1, 0, 0]], -1), k = 1.1;
        for (var i = 0; i < 72; i++) if (a[i] > 0) k = Math.min(k, (Math.min(b[i], b[(i + 1) % 72], b[(i + 71) % 72]) - 0.5) / a[i]);
        return { k: k, x: x, y: y };
      }
      function buildCharm(p, draft) {
        var M = new Model(), fit = { gap: p.gap, snap: p.snap }, s = p.size / 30, text = lettersOf(p), show = Math.round(p.show), shoe = show === 0 && text.length < 2;
        M.L.print = {};
        if (Math.round(p.make) === 1) { M.L.shoe = null; return fitTest(M, p, fit); }
        var mood = MOOD_KEYS[Math.round(p.mood)], back = Math.round(p.back), list = text ? text.split('') : [whichCharm(p)], many = list.length, x = 0, row = [];
        if (text && !back) back = 1; // a letter is too thin for a pocket of its own
        var hat = text ? null : hatDone(p), T = 4.4, on = back > 0, lift = on ? T - 0.2 : 0;
        list.forEach(function (n, i) {
          var d = text ? MODELS.letter[n] : MODELS.charm[n], bone = many > 1 ? 'charm' + i : 'charm', pre = many > 1 ? n + (i + 1) + ' ' : '', at = d.at || [0, 0], key = [n, s, back, back > 0 ? 0 : fit.gap + '/' + fit.snap].join(), body = [], k = s, kz = on ? s * 0.72 : s, dx = -at[0] * s, dy = -at[1] * s;
          var badge = back > 1 ? MODELS.names.back[back - 2][0] : null, B = badge && MODELS.back[badge], hp = hat && d.hat;
          if (badge) {
            var l = d.parts.filter(function (q) { return q.k.indexOf('@') < 0; }).map(function (q) { return [q.m, 1, 0, 0]; });
            if (hp) hat.parts.forEach(function (q) { l.push([q.m, hp[2], hp[0], hp[1], hp[3]]); });
            var f = keep(['seat', badge, n, hp ? p.hat : 0].join(), function () { return seated(badge, l); });
            k = s * f.k; dx = f.x * k; dy = f.y * k; kz = s * 0.72 * Math.min(1, 0.35 + f.k * 0.65);
          }
          body.push(1);
          d.parts.forEach(function (q) {
            var a = q.k.indexOf('@'), name = a > 0 ? q.k.slice(0, a) : q.k;
            if (a > 0 && q.k.slice(a + 1) !== mood) return;
            if (name === 'blush' && !mood) return;
            var color = text ? own(CANDY[i % CANDY.length], p.cMain) : name === 'body' ? own(q.c, p.cMain) : q.c;
            if (text) name = 'letter';
            M.add(pre + name, bone, color, keep([key, q.k, k, kz].join(), function () { return placed(q.m, [dx, dy, lift], k, kz, 0, q.m.r && q.m.r.length && !on ? socket(fit) : null); }));
          });
          if (hp) hat.parts.forEach(function (q) { // beside a border the hat stands on the bed itself
            var hk = hp[2] * k, z = back === 1 ? 0 : lift, hz = hp[2] * 1.5 * kz * (back === 1 ? 1.7 : 1);
            M.add('hat ' + q.k, bone, q.k === hat.parts[0].k ? own(q.c, p.cHat) : q.c, keep(['hat', p.hat, q.k, hk, hz, dx + hp[0] * k, dy + hp[1] * k, z].join(), function () { return placed(q.m, [dx + hp[0] * k, dy + hp[1] * k, z], hk, hz, hp[3]); }));
          });
          if (back === 1) M.add(pre + 'border', bone, own('#ffffff', p.cBack), keep(['border', key, fit.gap, fit.snap].join(), function () { return placed(d.border, [dx, dy, 0], s, 1, 0, socket(fit)); }));
          if (B) {
            M.add(pre + 'badge', bone, own(BACK_OWN[back - 2], p.cBack), keep(['badge', badge, s, fit.gap, fit.snap].join(), function () { return placed(B.parts[0].m, [0, 0, 0], s, 1, 0, socket(fit)); }));
            M.add(pre + 'rim', bone, own('#ffffff', p.cRim), keep(['rim', badge, s].join(), function () { return placed(B.parts[1].m, [0, 0, 0], s, 1); }));
          }
          var b = reachOf(M.entries.filter(function (e) { return e.bone === bone; }).map(function (e) { return e.tris; }));
          row.push({ bone: bone, b: b });
        });
        // set out: on the shoe with the button in its hole, or standing on the podium with the buttons in front
        var but = button({ hole: p.hole, shoe: p.shoe }, fit), wide = 0, gap = 3, deep = 0;
        row.forEach(function (r) { wide += r.b[3] - r.b[0] + gap; deep = Math.max(deep, r.b[4] - r.b[1]); }); x = -(wide - gap) / 2;
        var px = x, bw = but.disc * 2 + 3, each = Math.max(1, Math.floor(Math.max(wide, bw + 1) / bw));
        row.forEach(function (r, i) {
          var mx = shoe ? 0 : x - r.b[0], my = shoe ? 0 : -r.b[1], bn = many > 1 ? 'button' + i : 'button', bx, bz;
          M.entries.forEach(function (e) { if (e.bone === r.bone && !e.set) { if (mx || my) e.tris = keep(['set', e.name, mx, my, e.tris.length, e.tris[0], e.tris[1], e.tris[2], e.tris[(e.tris.length >> 1)], e.tris[e.tris.length - 1]].join(), function () { return shift(e.tris, [mx, my, 0]); }); e.set = true; } });
          M.L.print[r.bone] = [[px - r.b[0] - mx, 0, r.b[4] + my], -90]; // the row begins at z = 0
          bx = (i % each - (Math.min(each, many) - 1) / 2) * bw; bz = Math.floor(i / each) * bw;
          M.add(many > 1 ? 'button ' + (i + 1) : 'button', bn, own('#ffffff', p.cButton), shoe ? but.t : shift(but.t, [many > 1 ? bx : r.b[3] + mx + but.disc + 4, -but.low, many > 1 ? but.disc + 20 + bz : but.disc + 1], -90));
          M.L.print[bn] = shoe ? [[bx, -but.low, deep + 4 + but.disc], -90] : [[bx - (many > 1 ? bx : r.b[3] + mx + but.disc + 4), 0, deep + 4 + but.disc + bz - (many > 1 ? but.disc + 20 + bz : but.disc + 1)]];
          x += r.b[3] - r.b[0] + gap; px += r.b[3] - r.b[0] + gap;
        });
        M.L.shoe = shoe;
        return p.card ? backdrop(M, p, 0, 1) : M;
      }

      //#page
      var CHARM_LOOKS = [
        { label: 'Happy cat', values: { group: 0, animal: 1, mood: 0, hat: 0, back: 0 } },
        { label: 'Daisy frog', values: { group: 0, animal: 0, mood: 0, hat: 4, back: 0, shoeColor: 3 } },
        { label: 'Royal cat', values: { group: 0, animal: 1, mood: 2, hat: 2, back: 0 } },
        { label: 'Boba break', values: { group: 1, treat: 2, mood: 0, hat: 0, back: 0, shoeColor: 4 } },
        { label: 'Party penguin', values: { group: 0, animal: 9, mood: 0, hat: 3, back: 2, cBack: 15, shoeColor: 6 } },
        { label: 'Sleepy moon', values: { group: 2, nature: 8, mood: 1, hat: 0, back: 5, cBack: 17, cRim: 10, shoeColor: 2 } },
        { label: 'Love bear', values: { group: 0, animal: 2, mood: 3, hat: 1, back: 4, shoeColor: 1 } },
        { label: 'Donut', values: { group: 1, treat: 1, hat: 0, back: 0, shoeColor: 1 } },
        { label: 'Santa ghost', values: { group: 0, animal: 14, mood: 0, hat: 6, back: 0, shoeColor: 7 } },
        { label: 'Rocket sticker', values: { group: 3, fun: 3, hat: 0, back: 1, shoeColor: 6 } },
        { label: 'Your name', values: { group: 4, word: 'MIA\u2665', back: 1, hat: 0 } },
        { label: 'Letter badge', values: { group: 4, word: 'A', back: 6, hat: 0, cMain: 0, cBack: 20, shoeColor: 0 } },
        { label: 'Wizard duck', values: { group: 0, animal: 6, mood: 2, hat: 8, back: 0, shoeColor: 2 } }
      ].map(function (l) { l.values = Object.assign({ mood: 0, make: 0, cMain: -1, cBack: -1, cRim: -1, cHat: -1, shoeColor: 0 }, l.values); return l; });
      function charmLabel(n) { return MODELS.names.charm[n]; }
      function made(p) { return Math.round(p.make) === 0; }
      function inGroup(g) { return function (p) { return made(p) && Math.round(p.group) === g; }; }
      var CARD = { show: 1 }, ONLY = /^(?!.*button)/;
      window.MM_GENERATOR = copies(wordsBox(tabletopPage({
        build: buildCharm, code: 'MM-189', category: 'Jewelry & Accessories', title: 'Clog Charm Maker', fileName: 'clog_charm', plate: true, minFrame: 70, table: 1.35, tilt: 14, jump: 0.4, view: [16, 12],
        hint: 'Tap the charm to play with it', lookOnly: ONLY, extra: { printCheckOptions: { bedGap: DEEP + 0.8 } }, confetti: ['heart', 'star', 'spark'],
        parameters: [
          { group: 'Show', key: 'card', label: 'Card picture', unit: '', min: 0, max: 3, step: 1, value: 0, showIf: never }, { group: 'Show', key: 'many', label: 'Card copies', unit: '', min: 1, max: 4, step: 1, value: 1, showIf: never },
          choice('Charm', 'group', 'Kind of charm', GROUPS), choice('Charm', 'animal', 'Character', SETS[0].map(charmLabel), 1), choice('Charm', 'treat', 'Treat', SETS[1].map(charmLabel), 1), choice('Charm', 'nature', 'Nature', SETS[2].map(charmLabel), 0),
          choice('Charm', 'fun', 'Fun thing', SETS[3].map(charmLabel), 0), choice('Charm', 'mood', 'Mood', MOODS), choice('Charm', 'hat', 'Hat', CHARM_HATS), choice('Charm', 'back', 'Backing', BACKINGS),
          { group: 'Charm', key: 'word', label: 'Letters', unit: '', min: 0, max: 0, step: 1, value: 'MIA\u2665', showIf: never },
          slider('Size', 'size', 'Charm size (30 is typical)', 'mm', 23, 42, 1, 30),
          slider('Fit on the shoe', 'hole', 'Hole in the shoe', 'mm', 8, 13, 0.5, 10, { showIf: function () { return true; } }), slider('Fit on the shoe', 'shoe', 'Thickness of the shoe there', 'mm', 2, 8, 0.5, 4),
          slider('Fit on the shoe', 'gap', 'Room around the peg', 'mm', 0.05, 0.4, 0.05, 0.15), slider('Fit on the shoe', 'snap', 'How firmly it clicks', 'mm', 0.1, 0.5, 0.05, 0.25),
          choice('Print', 'copies', 'How many', ['One', 'A pair', 'Four']), choice('Print', 'make', 'Print', ['The charm', 'Fit test first']),
          choice('Show', 'show', 'Show it', ['On the shoe', 'On the podium']), choice('Show', 'shoeColor', 'Shoe colour (only for show)', SHOES.map(function (c) { return c[0]; }))
        ],
        looks: CHARM_LOOKS,
        cats: [
          { key: 'group', label: 'Kind of charm', items: GROUPS, show: made, with: function (g) { return Object.assign({ word: 'A', back: g === 4 ? 1 : 0, animal: 1 }, CARD); }, only: ONLY },
          { key: 'animal', label: 'Character', items: SETS[0].map(charmLabel), show: inGroup(0), with: CARD, only: ONLY },
          { key: 'treat', label: 'Treat', items: SETS[1].map(charmLabel), show: inGroup(1), with: Object.assign({ group: 1 }, CARD), only: ONLY },
          { key: 'nature', label: 'Nature', items: SETS[2].map(charmLabel), show: inGroup(2), with: Object.assign({ group: 2 }, CARD), only: ONLY },
          { key: 'fun', label: 'Fun thing', items: SETS[3].map(charmLabel), show: inGroup(3), with: Object.assign({ group: 3 }, CARD), only: ONLY },
          { key: 'mood', label: 'Mood', items: MOODS, show: function (p) { return made(p) && hasFace(p); }, with: Object.assign({ animal: 2 }, CARD), only: ONLY },
          { key: 'hat', label: 'Hat', items: CHARM_HATS, show: function (p) { return made(p) && hasHat(p); }, with: Object.assign({ animal: 2 }, CARD), only: ONLY },
          { key: 'back', label: 'Backing', items: BACKINGS, show: made, with: Object.assign({ animal: 1 }, CARD), only: ONLY },
          { key: 'copies', label: 'How many', items: ['One', 'A pair', 'Four'], show: made, only: ONLY, with: function (i) { return { card: 3, many: [1, 2, 4][i] }; } },
          { key: 'make', label: 'Print', items: ['The charm', 'Fit test first'], with: { show: 1 } },
          { key: 'show', label: 'Show it', items: ['On the shoe', 'On the podium'], show: function (p) { return made(p) && lettersOf(p).length < 2; }, with: function (i) { return { card: i ? 0 : 1 }; } },
          { key: 'shoeColor', label: 'Shoe colour (only for show)', items: SHOES.map(function (c) { return c[0]; }), show: function (p) { return made(p) && Math.round(p.show) === 0 && lettersOf(p).length < 2; }, with: { card: 1 }, only: ONLY }
        ],
        paints: [['Main colour', 'cMain'], ['Hat', 'cHat'], ['Border or badge', 'cBack'], ['Badge rim', 'cRim'], ['Button', 'cButton']],
        own: function (p, k) {
          var n = whichCharm(p), h = hatDone(p), b = Math.round(p.back);
          if (k === 'cMain') return nearest(!made(p) ? '#ffd84d' : n ? MODELS.charm[n].parts[0].c : CANDY[0]);
          if (k === 'cHat') return h ? nearest(h.parts[0].c) : -1;
          return k === 'cBack' && b > 1 ? nearest(BACK_OWN[b - 2]) : 23;
        },
        surprise: function () { var g = Math.floor(Math.random() * 4); return { make: 0, show: 0, copies: 0, group: g, hat: Math.random() < 0.5 ? 0 : 1 + Math.floor(Math.random() * 10), back: Math.random() < 0.5 ? 0 : 1 + Math.floor(Math.random() * 9), cMain: -1, cButton: -1, cHat: -1 }; },
        react: { group: ['pop', /charm/, ['star', 'heart']], animal: ['pop', /charm/, ['heart', 'star']], treat: ['pop', /charm/, ['star']], nature: ['pop', /charm/, ['leaf', 'star']], fun: ['pop', /charm/, ['star']], mood: ['wobble', /charm/, ['heart']], hat: ['swell', /charm/, ['star']],
          back: ['swell', /charm/, ['spark']], word: ['hop', /charm/, ['star']], size: ['swell', /charm/], snap: ['hop', /button/, ['spark']], show: ['swell', null, []], shoeColor: ['swell', /charm/, ['spark']] },
        idle: ['wobble', 'swell'],
        tap: function (b) { Stage.play(pickOne(['wobble', 'spin', 'swell']), [b]); Stage.burst([pickOne(['heart', 'star'])], b, 5); Stage.knock([560, 700]); return true; },
        tick: function (B, t, dt, rig) { var p = rig.p; showShoe(!!rig.L.shoe, Math.round(p.shoeColor), rig.off, 1); }
      }), { key: 'word', label: 'Letters', max: 10, placeholder: 'MIA', note: 'A to Z, 0 to 9, ! ? & + and <3 for a heart, * for a star. Every letter is a charm of its own.', show: function (p) { return made(p) && Math.round(p.group) === 4; } }),
      function (p) { return made(p) ? [1, 2, 4][Math.round(p.copies)] : 1; }, 4);
