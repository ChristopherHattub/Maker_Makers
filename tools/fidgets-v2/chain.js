      // =======================================================================
      // Chain-Link Fidget Chain (source: tools/fidgets-v2/chain.js): charms joined in place. A closed tunnel at the end of each charm runs
      // around the bar of the next one. The bar is eight-sided, so it turns freely in its tunnel, and the tunnel roof closes at 45 degrees.
      // =======================================================================
      var MAX_LINKS = 10, CHARMS = SHAPE_NAMES.concat(['Animal mix', 'Shape mix']), MIXES = [[6, 7, 8, 9], [3, 4, 5, 10, 0, 13]], DECOS = ['Plain', 'Happy faces', 'Mixed faces', 'Letters', 'Hearts', 'Stars', 'Flowers', 'Paws', 'Dots', 'Rings'], ENDS = ['None', 'Key ring', 'Big heart ring'];
      function wordOf(p) { return String(p.word === undefined ? 'MAKER' : p.word).replace(/\s/g, '').slice(0, MAX_LINKS) || 'HI'; }
      function reach(g, band, s) { var m = 0; for (var v = -band; v <= band + 1e-6; v += band / 6) for (var x = 0; x < 30; x += 0.1) if (g(s * x, v) < 0) m = Math.max(m, x); return m; } // how far a charm sticks out where the joint is
      function buildChain(p, draft) {
        var M = new Model(), letter = Math.round(p.deco) === 3, word = wordOf(p), n = letter ? word.length : Math.round(p.links), c = p.gap, s = p.slack, R = p.size, tb = 2.6, low = 1.2 + c, h = low + tb, tw = p.wall, Wt = tb / 2 + s / 2 + c, Wo = Wt + tw, rail = 2.4, Wi = p.width - 2 * rail, zt = Wi - 2 * c - 0.6, x = 0, i, J = [], links = [], cell = draft ? 0.45 : 0.28;
        for (i = 0; i < n; i++) {
          var k = Math.round(p.charm), form = k < SHAPES.length ? k : MIXES[k - SHAPES.length][i % MIXES[k - SHAPES.length].length], g = shape2(form, R), xr = reach(g, p.width / 2, 1), xl = reach(g, p.width / 2, -1);
          if (i) { x += Wo + s / 2 + c + 0.8 + xl; }
          links.push({ x: x, form: form, xl: xl, xr: xr }); x += xr + Wo - 0.3; J.push(x);
        }
        var mid = (links[0].x + links[n - 1].x) / 2, D = p.thick, yi = h + c, ya = yi + Wt, yt = ya + 1;
        function rect2(x0, z0, x1, z1) { return [{ outer: [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], holes: [] }]; }
        links.forEach(function (l, i) {
          var b = 'l' + i, at = l.x - mid, col = p.paint < 0 || p.paint === undefined ? fromSet(p.set, i, -1) : tint(p.paint, 0), dark = [C.ink, C.navy, C.cocoa, C.berry, C.grape, C.blue, C.teal].map(hex).indexOf(col) >= 0, deco = Math.round(p.deco), bits = [];
          M.add('charm' + i, b, col, shift(plate(['charm', l.form, R, D, cell].join(), shape2(l.form, R), R * 1.15, 0, D, { cell: cell, top: 0.8, foot: 0.3 }), [at, 0, 0]));
          if (i) { // the bar for the tunnel before it, held by two rails
            var j = J[i - 1] - mid, o = 0.75;
            bits.push(bend(chunk([{ outer: [[-tb / 2 + o, low], [tb / 2 - o, low], [tb / 2, low + o], [tb / 2, h - o], [tb / 2 - o, h], [-tb / 2 + o, h], [-tb / 2, h - o], [-tb / 2, low + o]], holes: [] }], -p.width / 2 + 0.6, p.width / 2 - 0.6), function (a, b, c) { return [j + a, -c, b]; }));
            [-1, 1].forEach(function (e) { bits.push(chunk(rect2(j - tb / 2, Math.min(e * Wi / 2, e * p.width / 2), at - l.xl + R * 0.5, Math.max(e * Wi / 2, e * p.width / 2)), 0, h, 0.4, 0.3)); });
          }
          if (i < n - 1) { // its own tunnel
            var q = J[i] - mid, prof = [[-Wo, 0], [Wo, 0], [Wo, yi + 0.6], [Wo - (yt - yi - 0.6), yt], [-Wo + (yt - yi - 0.6), yt], [-Wo, yi + 0.6]];
            bits.push(bend(chunk([{ outer: prof, holes: [[[-Wt, 1.2], [-Wt, yi], [0, ya], [Wt, yi], [Wt, 1.2]]] }], -zt / 2, zt / 2, 0.2, 0.2), function (a, b, c) { return [q + a, -c, b]; }), chunk(rect2(at, -zt / 2 + 0.5, q - Wt - 0.2, zt / 2 - 0.5), 0, Math.min(D - 0.4, 4), 0, 0.3));
          }
          M.add('joint' + i, b, col, bits);
          if (deco === 1 || deco === 2) addFace(M, b, i, deco === 1 ? (l.form === 6 ? 5 : 1) : [1, 2, 6, 3, 9, 4, 11, 7, 5, 8][i % 10], R * 0.72, D, [at, [0, 0, 0, 0.5, 0, 0, -1.2, -1.2, -2.6, -1.4, -1.6, -2.8, 0, 0][l.form] * R / 9], 0, dark ? C.cream : C.ink);
          else if (deco === 3) M.add('mark' + i, b, tint(p.cMark, dark ? C.cream : C.ink), shift(chunk(letters(word[i], R * 0.98, R * 1.2), D - 0.4, D + 0.9, 0.25), [at, 0, [6, 7, 8, 9, 10, 11].indexOf(l.form) >= 0 ? R * 0.2 : 0]));
          else if (deco > 3) {
            var r = R * 0.5, m = [heart2(r * 1.1), star2(5, r * 1.15, r * 0.55), cut2(petals2(6, r * 1.15), disc2(r * 0.35)), paw2( r * 1.1), spin2(5, at2(disc2(r * 0.22), 0, r * 0.75)), cut2(disc2(r * 1.05), disc2(r * 0.6))][deco - 4];
            M.add('mark' + i, b, tint(p.cMark, dark ? C.cream : C.snow === undefined ? 0 : (col === hex(C.snow) || col === hex(C.cream) ? C.pink : C.snow)), plate(['mark', deco, R].join(), m, R, D - 0.4, D + 0.8, { cell: 0.22, top: 0.25, at: [at, [6, 7, 8, 9, 10, 11].indexOf(l.form) >= 0 ? -R * 0.2 : 0] }));
          }
        });
        var end = Math.round(p.end);
        if (end) {
          var Re = end === 1 ? 8 : 11, ex = -links[0].xl - mid + links[0].x - Re + 2.2, ring = end === 1 ? cut2(disc2(Re), disc2(Re - 3.2)) : cut2(at2(heart2(Re), 0, 0, 90), at2(heart2(Re - 4), -0.6, 0, 90));
          M.add('ring', 'l0', tint(p.cRing, end === 1 ? C.gold : C.pink), [plate(['end', end].join(), ring, Re * 1.15, 0, 4, { cell: 0.25, top: 0.7, foot: 0.3, at: [ex, 0] }), chunk(rect2(ex + Re - 3, -2.4, links[0].x - mid - links[0].xl + R * 0.4, 2.4), 0, 3.6, 0.4, 0.3)]);
        }
        M.L.J = J.map(function (v) { return v - mid; }); M.L.n = n; M.L.play = s / 2 + c; M.L.y = low + tb / 2; M.L.print = {};
        var long = x - 0 + (end ? 24 : 0) + R * 2 > 225; // laid corner to corner when it is long
        M.L.long = long; for (i = 0; i < n; i++) M.L.print['l' + i] = [[0, 0, 0], 0, long ? 45 : 0];
        return M;
      }
//#page
      var wave = { t: 9 };
      function ripple() { wave.t = 0; Stage.knock([620, 740, 880]); return true; }
      function waving(B, t, dt, rig, M) {
        var L = rig.L; if (wave.t > 3) return false; wave.t += dt;
        function up(x) { var d = (x + 130 - wave.t * 130) / 34; return 13 * Math.exp(-d * d); }
        for (var i = 0; i < L.n; i++) {
          if (!B['l' + i]) continue;
          var a = i ? L.J[i - 1] : L.J[0] - 26, b = i < L.n - 1 ? L.J[i] : (i ? L.J[i - 1] : a) + 26, ya = up(a), yb = up(b), m = B['l' + i], x = a + rig.off[0];
          m.multiply(M.b.makeTranslation(x, ya, 0)); m.multiply(M.a.makeRotationZ(Math.atan2(yb - ya, b - a))); m.multiply(M.b.makeTranslation(-x, 0, 0));
        }
        return wave.t <= 3;
      }
      function tilted(x, y, a) { var c = Math.cos(a), s = Math.sin(a); return [c, s, 0, -s, c, 0, 0, 0, 1, x - c * x + s * y, y - s * x - c * y]; }
      window.MM_PIECES = function (p) { return buildChain(p, true).entries; };
      window.MM_POSES = function (p) { // every other link tilted about its bar, and the whole chain pulled tight or pushed together
        var L = buildChain(p, true).L, l = [];
        if (L.n < 2) return l;
        [0.95, -0.95].forEach(function (k) { var m = {}; for (var i = 0; i < L.n; i++) m['l' + i] = moveBy(k * L.play * i, 0, 0); l.push({ name: k > 0 ? 'pulled' : 'pushed', move: m }); });
        [0.21, -0.5].forEach(function (a) { l.push({ name: 'bent ' + a, between: ['l0', 'l1'], move: { l1: tilted(L.J[0], L.y, a).concat([0]) } }); });
        [[4, 0], [-4, 0], [0, 4], [0, -4]].forEach(function (d) { l.push({ name: 'off by ' + d, held: true, between: ['l0', 'l1'], move: { l1: moveBy(d[0], d[1], 0) } }); });
        return l;
      };
      function look(label, v) { return { label: label, values: Object.assign({ links: 6, charm: 3, deco: 1, end: 1, set: 1, size: 9, word: 'MAKER', cMark: -1, cRing: -1, paint: -1 }, v) }; }
      window.MM_GENERATOR = tabletopPage({
        build: buildChain, code: 'MM-049', category: 'DESK // FIDGETS', title: 'Chain-Link Fidget Chain', fileName: 'Fidget_Chain', tilt: 40, minFrame: 90, view: [-14, 44], openGroups: ['Chain'], hint: 'Tap the chain to send a wave along it', idle: ['swell'],
        partNames: Object.assign({ ring: 'End ring' }, numbered2('charm', 'Charm', MAX_LINKS), numbered2('joint', 'Joint', MAX_LINKS), numbered2('mark', 'Mark', MAX_LINKS), numbered2('ink', 'Face', MAX_LINKS), numbered2('cheeks', 'Cheeks', MAX_LINKS), numbered2('shine', 'Eye shine', MAX_LINKS)),
        parameters: [
          slider('Chain', 'links', 'Charms (long chains print corner to corner)', '', 2, MAX_LINKS, 1, 6, { showIf: function (p) { return p.deco !== 3; } }), choice('Chain', 'charm', 'Charm', CHARMS, 3), choice('Chain', 'deco', 'On the charms', DECOS, 1), choice('Chain', 'end', 'End', ENDS, 1), choice('Chain', 'set', 'Colour set', SET_NAMES, 1),
          slider('Chain', 'size', 'Charm size (radius)', ' mm', 7.5, 13, 0.5, 9), slider('Chain', 'thick', 'Charm thickness', ' mm', 4, 6, 0.5, 5),
          slider('Joints', 'width', 'Joint width', ' mm', 11, 16, 0.5, 12), slider('Joints', 'wall', 'Tunnel wall', ' mm', 1.4, 2.4, 0.2, 1.6), slider('Joints', 'slack', 'Slack (wiggle)', ' mm', 0.4, 1.6, 0.1, 0.8), slider('Joints', 'gap', 'Gap around bars', ' mm', 0.3, 0.6, 0.05, 0.4)
        ],
        plate: true, extra: { embedPrint: true, params: { word: 'MAKER' } },
        looks: [
          look('Happy hearts', {}), look('Name chain', { charm: 0, deco: 3, set: 0 }), look('Animal friends', { charm: 14, deco: 2, set: 9, links: 5 }), look('Flower garland', { charm: 5, deco: 1, set: 5 }), look('Star string', { charm: 4, deco: 2, set: 0, size: 10, links: 7 }), look('Paw patrol', { charm: 0, deco: 7, set: 4 }),
          look('Cloudy day', { charm: 10, deco: 2, set: 2, size: 10, end: 2 }), look('Clockwork', { charm: 12, deco: 9, set: 7, end: 1 }), look('Mood swings', { charm: 1, deco: 2, set: 11, links: 8, size: 8.5 }), look('Love letter', { charm: 3, deco: 3, set: 6, word: 'LOVE', size: 10, end: 2 }), look('Lucky charms', { charm: 15, deco: 0, set: 1, links: 6 }), look('Froggy hop', { charm: 9, deco: 1, set: 4, links: 5, paint: C.lime })
        ],
        cats: [{ key: 'charm', label: 'Charms', items: CHARMS, view: [-10, 50], with: { links: 4, end: 0 } }, { key: 'deco', label: 'On the charms', items: DECOS, view: [0, 58], with: { links: 2, end: 0, charm: 0, word: 'AB' } }, { key: 'end', label: 'End', items: ENDS, view: [0, 58], with: { links: 2 } }, { key: 'set', label: 'Colour sets', items: SET_NAMES, view: [-10, 50], with: { links: 6, charm: 0, deco: 0, end: 0 } }],
        paints: [['All charms', 'paint'], ['Letters and marks', 'cMark'], ['End ring', 'cRing']],
        own: function (p, k) { return { paint: SETS[p.set][1][0], cMark: p.deco === 3 ? C.ink : C.snow, cRing: p.end === 2 ? C.pink : C.gold }[k]; },
        react: { links: ['pop', /^l/, ['star'], 0.05], charm: ['hop', /^l/, ['heart', 'star'], 0.05], deco: ['swell', /^l/, ['heart'], 0.05], set: ['hop', /^l/, ['spark'], 0.05] },
        tap: ripple, tick: waving, surprise: function () { return { paint: -1, links: 4 + Math.floor(Math.random() * 4) }; }
      });
      wordsBox(window.MM_GENERATOR, { key: 'word', label: 'Name or word (one letter per charm)', max: MAX_LINKS, placeholder: 'MAKER', show: function (p) { return p.deco === 3; } });
