      // =======================================================================
      // Fidget Spinner (source: tools/fidgets-v2/fidget-spinner.js): any charm on any number of arms, round a hub that prints in place (a rim
      // with 45 degree flanks in a matching groove) or a 608 bearing with two printed pads.
      // =======================================================================
      var JOINS = ['Smooth', 'Ring', 'Swirl', 'Solid disc', 'Slim arms'], FILLS = ['Plain', 'Happy faces', 'Mixed faces', 'Letters', 'Hearts', 'Stars', 'Flowers', 'Paws', 'Weight pocket', 'Through hole'], TRIMS = ['None', 'Tip plates', 'Centre ring', 'Plates and ring'], HUBS = ['Thumb dish', 'Flat', 'Smiley', 'Kitty', 'Heart', 'Star', 'Flower', 'Paw'];
      function spinnerPlan(p) {
        var bearing = Math.round(p.centre) === 1, fill = Math.round(p.fill), T = bearing ? Math.max(p.thick, 8.6) : p.thick, N = Math.round(p.arms), Rb = 11 + p.bearingFit, Rh = p.hub, d = 1.6, Rc = bearing ? Rb + 3 : Rh + d + 3, sn = Math.sin(Math.PI / N), R = p.size;
        var r = Math.min(p.tipSize / 100 * R * 0.4, R * sn / (1 + sn) * 1.06, (R - Rc + 5) / 2); if (r < 7) { r = 7; R = Math.max(R, Rc + 9, 7 * (1 + sn) / sn); }
        return { bearing: bearing, fill: fill, T: T, N: N, Rb: Rb, Rh: Rh, d: d, Rc: Rc, R: R, r: r, at: R - r, y1: clamp((T - 2 * d - 1.6) / 2, 0.6, 1.6) };
      }
      function outline2(p, S) {
        var tip = at2(shape2(p.tip, S.r), 0, S.at), hubd = disc2(S.Rc + 1.8), tips = spin2(S.N, tip), join = Math.round(p.join), w = clamp(S.r * 0.5, 4, 9);
        if (join === 1) return blend2([hubd, tips, spin2(S.N, rod2([0, 0], [0, S.at], 3.6)), function (x, y) { return Math.abs(Math.hypot(x, y) - S.at) - 2.6; }], 1.2);
        if (join === 2) { var k = 1.1 / S.at; return blend2([hubd, tips, function (x, y) { var q = Math.hypot(x, y), a = Math.atan2(x, y) + (S.at - q) * k, s = TAU / S.N; a -= Math.round(a / s) * s; return Math.max((Math.abs(a) * q - w * 0.8) * 0.7, q - S.at); }], 2.5); }
        if (join === 3) return blend2([disc2(S.at), tips], 2);
        if (join === 4) return blend2([hubd, tips, spin2(S.N, rod2([0, 0], [0, S.at], 3.4))], 1.5);
        return blend2([hubd, tips, spin2(S.N, rod2([0, 0], [0, S.at - S.r * 0.35], S.Rc * 0.8, w * 0.9))], 4);
      }
      // A plate T thick with crisp edges, through holes and pockets that stop at a floor
      function slabWith(s, T, through, pockets, floor) {
        var S = new Sew(), top = 0.8, foot = 0.4, o = s.outer, hs = s.holes.map(function (h) { return h.slice().reverse(); });
        function off(l, d) { return inset(l, d); }
        var hb = s.holes.map(function (h) { return inset(h, 0.4).reverse(); }), ht = s.holes.map(function (h) { return inset(h, 0.5).reverse(); });
        S.floor(o, hs.concat(through), 0, true, [off(o, foot)].concat(hb, through)).wall(off(o, foot), o, 0, foot).wall(o, o, foot, T - top).wall(o, off(o, top), T - top, T);
        hs.forEach(function (h, i) { S.wall(hb[i], h, 0, foot, true).wall(h, h, foot, T - 0.5, true).wall(h, ht[i], T - 0.5, T, true); });
        S.floor(o, hs.concat(through, pockets), T, false, [off(o, top)].concat(ht, through, pockets));
        through.forEach(function (h) { S.wall(h, h, 0, T, true); });
        pockets.forEach(function (h) { S.pocket([[h, T], [h, floor]]); });
        return S.done();
      }
      function buildSpinner(p, draft) {
        var M = new Model(), S = spinnerPlan(p), T = S.T, i, c = p.gap, d = S.d, cell = draft ? 0.5 : 0.28, word = String(p.word === undefined ? 'ABC' : p.word).replace(/\s/g, '') || 'ABC', set = SETS[Math.round(p.set)], tipN = Math.round(p.tip), low = [0, 0, 0, 0.04, 0, 0, -0.14, -0.14, -0.34, -0.18, -0.16, -0.36, 0, 0][tipN] * S.r;
        var pocket = S.fill > 7, hole = Math.min(p.pocket / 2, S.r * [0.84, 0.8, 0.8, 0.55, 0.6, 0.72, 0.6, 0.6, 0.45, 0.55, 0.45, 0.4, 0.76, 0.6][tipN]), sites = [];
        for (i = 0; i < S.N; i++) { var a = -i / S.N * TAU; sites.push({ turn: a * 360 / TAU, at: [-Math.sin(a) * (S.at + low), Math.cos(a) * (S.at + low)] }); }
        var g = outline2(p, S), E = S.R * 1.1 + 2, key = [tipN, S.R, S.r, S.N, S.Rc, p.join, cell].join(), s = keep('spin' + key, function () { return cutout(g, [-E, -E], [E, E], cell, { tol: 0.03 }).sort(function (a, b) { return area2(b.outer) - area2(a.outer); })[0]; });
        var bodyC = tint(p.cBody, set[2]), rings = sites.map(function (q) { return moved2(ringPts(hole, 64), q.at[0], q.at[1]); });
        M.add('body', 'body', bodyC, keep(['slab', key, T, pocket, hole, S.fill].join(), function () { return slabWith(s, T, [ringPts(S.Rc - 0.6, 96)].concat(S.fill === 9 ? rings : []), S.fill === 8 ? rings : [], 1.2); }));
        // ---- The centre ----
        var Rh = S.Rh, y1 = S.y1, inner = S.bearing ? [[9, 0], [9, 0.8], [S.Rb, 0.8], [S.Rb, T - 0.4], [S.Rb + 0.4, T]] : [[Rh + 0.5, 0], [Rh, 0.5], [Rh, y1], [Rh + d, y1 + d], [Rh + d, T - y1 - d], [Rh, T - y1], [Rh, T - 0.4], [Rh + 0.4, T]];
        M.add('core', 'body', bodyC, hoop([[S.Rc, 0.02], [S.Rc, T - 0.02]].concat(inner.slice().reverse()), 96));
        var hubC = tint(p.cHub, S.bearing ? C.pink : C.lemon);
        if (S.bearing) {
          var pad = [[0, 0], [7.7, 0], [8.3, 0.6], [8.3, 1.6], [5.4, 1.6], [5.4, 2.2], [3.93, 2.2], [3.93, 5.1], [3.5, 5.5], [0, 5.5]], G = turnedUp(pad, 64), yt = 7.8 + 2.2, yb = 0.8 - 2.2;
          M.add('padTop', 'padTop', hubC, shift(G, [0, yt, 0], 180)); M.add('padBottom', 'padBottom', hubC, shift(G, [0, yb, 0]));
          M.L.print = { padTop: [[-11, yt, S.R + 14], 180], padBottom: [[11, -yb, S.R + 14]] };
        } else {
          var e = c * (Math.SQRT2 - 1), ya = y1 + e, rh = Rh - c, rm = Rh + d - c, Y = T + 1, top = Math.round(p.hubTop), prof = [[0, 0], [rh - 0.5, 0], [rh, 0.5], [rh, ya], [rm, ya + d], [rm, T - ya - d], [rh, T - ya], [rh, Y - 0.6], [rh - 0.6, Y]];
          if (top === 0) for (i = 0; i <= 8; i++) { var q = (rh - 1.8) * (1 - i / 8); prof.push([q, Y - 1.3 * (1 - Math.pow(1 - i / 8, 2))]); } else prof.push([0, Y]);
          M.add('hub', 'hub', hubC, turnedUp(prof, 96));
          if (top === 2 || top === 3) addFace(M, 'hub', 'Hub', top === 2 ? 1 : 5, rh * 0.86, Y);
          else if (top > 3) M.add('hubMark', 'hub', tint(p.cMark, C.pink), plate(['hub', top, rh].join(), mark2([3, 4, 5, 11][top - 4], rh * 0.72), rh, Y - 0.4, Y + 0.8, { cell: 0.2, top: 0.25 }));
          M.L.print = {};
        }
        // ---- On the arms ----
        var trim = Math.round(p.trim), y = T, plates = (trim === 1 || trim === 3) && !pocket;
        if (trim > 1) M.add('trimRing', 'body', tint(p.cTrim, C.snow), hoop([[S.Rc - 1.2, T - 0.4], [S.Rc + 1, T - 0.4], [S.Rc + 1, T + 0.5], [S.Rc + 0.7, T + 0.8], [S.Rc - 0.9, T + 0.8], [S.Rc - 1.2, T + 0.5]], 96));
        sites.forEach(function (q, i) {
          var col = fromSet(p.set, i, p.cTip), under = bodyC, R = S.r * 0.7, lift = [-Math.sin(-i / S.N * TAU), Math.cos(-i / S.N * TAU)], mid = [lift[0] * S.at, lift[1] * S.at];
          if (plates) { M.add('tip' + i, 'body', col, plate(['tip', tipN, S.r, cell].join(), in2(shape2(tipN, S.r), Math.max(1.6, S.r * 0.13)), S.r, T - 0.4, T + 0.8, { cell: cell, top: 0.3, at: mid, turn: q.turn })); y = T + 0.8; under = col; }
          var dark = [C.ink, C.navy, C.cocoa, C.berry, C.grape, C.blue, C.teal].map(hex).indexOf(under) >= 0, light = [C.snow, C.cream].map(hex).indexOf(under) >= 0;
          if (S.fill === 1 || S.fill === 2) addFace(M, 'body', i, S.fill === 1 ? (tipN === 6 ? 5 : 1) : [1, 2, 6, 3, 9, 4, 11, 7][i % 8], R * 0.94, y, q.at, q.turn, dark ? C.cream : C.ink);
          else if (S.fill === 3) M.add('mark' + i, 'body', tint(p.cMark, dark ? C.cream : C.ink), shift(chunk(letters(word[i % word.length], S.r * 0.86, S.r * 1.05), y - 0.4, y + 0.9, 0.25), [q.at[0], 0, -q.at[1]], 0, q.turn));
          else if (S.fill > 3 && S.fill < 8) M.add('mark' + i, 'body', tint(p.cMark, light ? C.pink : C.snow), plate(['mark', S.fill, S.r].join(), S.fill === 6 ? cut2(petals2(6, R * 0.72), disc2(R * 0.2)) : mark2([3, 4, 5, 11][S.fill - 4], R * 0.72), R, y - 0.4, y + 0.8, { cell: 0.22, top: 0.25, at: q.at, turn: q.turn }));
        });
        return M;
      }
//#page
      var flick = new Whirl(0.42);
      function spin() { flick.push(18); Stage.knock([500, 700]); return true; }
      function spinning(B, t, dt, rig, M) { var go = flick.step(dt); if (B.body) twirl(B.body, M, rig, 0, 0, flick.a); return go; }
      window.MM_PIECES = function (p) { return buildSpinner(p, true).entries; };
      window.MM_POSES = function (p) {
        if (Math.round(p.centre) === 1) return [{ name: 'pads in the bearing', move: {} }];
        return [0, 0.4].map(function (a) { return { name: 'spun ' + a, move: { body: turnAt(0, 0, a) } }; }).concat([1.4, -1.4].map(function (y) { return { name: 'hub moved ' + y, held: true, move: { hub: moveBy(0, y, 0) } }; }));
      };
      function look(label, v) { return { label: label, values: Object.assign({ tip: 0, arms: 3, join: 0, fill: 1, trim: 1, centre: 0, hubTop: 0, size: 40, tipSize: 100, thick: 7, set: 0, word: 'ABC', cBody: -1, cTip: -1, cTrim: -1, cMark: -1, cHub: -1 }, v) }; }
      window.MM_GENERATOR = tabletopPage({
        build: buildSpinner, code: 'MM-114', category: 'FIDGETS // SPINNERS', title: 'Fidget Spinner', fileName: 'Fidget_Spinner', tilt: 58, minFrame: 90, view: [0, 60], openGroups: ['Spinner'], hint: 'Tap the spinner to flick it', idle: ['swell'],
        partNames: Object.assign({ body: 'Spinner', core: 'Centre ring', hub: 'Hub', hubMark: 'Hub picture', padTop: 'Top pad', padBottom: 'Bottom pad', trimRing: 'Trim ring', inkHub: 'Hub face', cheeksHub: 'Hub cheeks', shineHub: 'Hub eye shine' }, numbered2('tip', 'Plate', 8), numbered2('mark', 'Mark', 8), numbered2('ink', 'Face', 8), numbered2('cheeks', 'Cheeks', 8), numbered2('shine', 'Eye shine', 8)),
        parameters: [
          choice('Spinner', 'tip', 'Arm shape', SHAPE_NAMES), slider('Spinner', 'arms', 'Arms', '', 2, 8, 1, 3), choice('Spinner', 'join', 'Joined by', JOINS), choice('Spinner', 'fill', 'On the arms', FILLS, 1), choice('Spinner', 'trim', 'Trim', TRIMS, 1), choice('Spinner', 'set', 'Colour set', SET_NAMES), slider('Spinner', 'size', 'Size (tip radius)', ' mm', 32, 60, 1, 40), slider('Spinner', 'tipSize', 'Arm end size', '%', 70, 120, 5, 100), slider('Spinner', 'thick', 'Thickness (8.6 or more with a bearing)', ' mm', 6, 12, 0.5, 7),
          slider('Spinner', 'pocket', 'Weight pocket (608 bearing = 22.3)', ' mm', 8, 26, 0.1, 18, { showIf: function (p) { return p.fill > 7; } }),
          choice('Centre', 'centre', 'Centre', ['Printed hub', '608 bearing and pads']), choice('Centre', 'hubTop', 'Hub top', HUBS, 0), slider('Centre', 'hub', 'Hub radius', ' mm', 8, 12, 0.5, 9.5, { showIf: function (p) { return p.centre < 1; } }), slider('Centre', 'gap', 'Hub clearance (raise if it sticks)', ' mm', 0.25, 0.6, 0.05, 0.35, { showIf: function (p) { return p.centre < 1; } }), slider('Centre', 'bearingFit', 'Bearing pocket clearance', ' mm', 0, 0.4, 0.05, 0.15, { showIf: function (p) { return p.centre > 0; } })
        ],
        plate: true, extra: { embedPrint: true, params: { word: 'ABC' }, printCheckOptions: { bridgeGap: 0.6 } },
        looks: [
          look('Smiley trio', {}), look('Kitty spin', { tip: 6, set: 5, hubTop: 3 }), look('Flower power', { tip: 5, arms: 5, fill: 6, set: 1, cBody: C.leaf, hubTop: 2 }), look('Love spinner', { tip: 3, arms: 4, fill: 0, set: 6, hubTop: 4, cHub: C.snow }), look('Rainbow burst', { tip: 0, arms: 8, join: 3, fill: 0, trim: 3, hubTop: 5, cBody: C.snow }), look('Name spinner', { tip: 1, fill: 3, set: 2, hubTop: 1 }),
          look('Star ring', { tip: 4, arms: 5, join: 1, fill: 2, set: 3, tipSize: 90, cBody: C.navy }), look('Clockwork', { tip: 12, arms: 3, fill: 9, trim: 2, set: 7, cBody: C.gold, cHub: C.caramel, pocket: 16 }), look('Bear family', { tip: 7, arms: 3, set: 9, fill: 1, hubTop: 4 }), look('Bunny hop', { tip: 8, arms: 4, set: 5, fill: 1, join: 3, cBody: C.lime, size: 46 }), look('Whirlwind', { tip: 13, arms: 6, join: 2, fill: 0, set: 2 }), look('Paw prints', { tip: 0, arms: 4, fill: 7, set: 4, hubTop: 7 }),
          look('Pro (bearing)', { tip: 0, arms: 3, fill: 8, centre: 1, pocket: 22.3, tipSize: 115, thick: 9, trim: 2, cBody: C.grape, size: 44 }), look('Froggy', { tip: 9, arms: 3, fill: 1, cTip: C.lime, cBody: C.leaf, hubTop: 2 })
        ],
        cats: [{ key: 'tip', label: 'Arm shapes', items: SHAPE_NAMES, view: [0, 70], with: { fill: 0 } }, { key: 'join', label: 'Joined by', items: JOINS, view: [0, 70], with: { fill: 0, trim: 0, arms: 4, size: 48, tipSize: 80 } }, { key: 'fill', label: 'On the arms', items: FILLS, view: [0, 70] }, { key: 'trim', label: 'Trims', items: TRIMS, view: [0, 70], with: { fill: 0 } },
          { key: 'hubTop', label: 'Hub tops', items: HUBS, view: [0, 60], only: /^(hub|inkHub|cheeksHub|shineHub)/ }, { key: 'set', label: 'Colour sets', items: SET_NAMES, view: [0, 70], with: { arms: 6, fill: 0, join: 3 } }],
        paints: [['Spinner', 'cBody'], ['Arm plates', 'cTip'], ['Hub or pads', 'cHub'], ['Trim ring', 'cTrim'], ['Letters and marks', 'cMark']],
        own: function (p, k) { var s = SETS[p.set]; return { cBody: s[2], cTip: s[1][0], cHub: p.centre ? C.pink : C.lemon, cTrim: C.snow, cMark: p.fill === 3 ? C.ink : C.snow }[k]; },
        react: { tip: ['hop', null, ['star']], arms: ['swell', /body/, ['spark']], fill: ['swell', /body/, ['heart', 'star']], hubTop: ['drop', /hub/, ['star']] },
        tap: spin, tick: spinning, surprise: function () { return { cBody: -1, cTip: -1, centre: 0, arms: 2 + Math.floor(Math.random() * 5) }; }
      });
      wordsBox(window.MM_GENERATOR, { key: 'word', label: 'Letters (one per arm)', max: 8, placeholder: 'ABC', show: function (p) { return p.fill === 3; } });
