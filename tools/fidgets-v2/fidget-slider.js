      // =======================================================================
      // Fidget Slider (source: tools/fidgets-v2/fidget-slider.js): a rider on a dovetail that clicks along a track. The slider prints captured in
      // its track. Two standing spring blades ride over ridges on the track walls: that is the click.
      // =======================================================================
      var BODIES = ['Pill', 'Bone', 'Cloud', 'Sausage dog', 'Caterpillar', 'Crocodile', 'Rocket', 'Pencil', 'Hot dog'], EDGES = ['Plain', 'Road', 'Rails', 'Waves', 'Dots', 'Candy stripes', 'Hearts', 'Stars', 'Flowers', 'Bricks'];
      var RIDERS = ['Grip', 'Smiley', 'Heart', 'Star'].concat(FIG_NAMES), DEEP = 0.8;
      // [track, edge, rider pad] in each body's own colours
      var BODY_OWN = [[C.sky, C.snow, C.lemon], [C.cream, C.pink, C.sky], [C.snow, C.sky, C.pink], [C.caramel, C.cocoa, C.cherry], [C.lime, C.lemon, C.orange], [C.leaf, C.lime, C.lemon], [C.silver, C.cherry, C.sky], [C.lemon, C.orange, C.pink], [C.caramel, C.cherry, C.lemon]];
      function buildSlider(p, draft) {
        var M = new Model(), travel = p.travel, sp = p.spacing, hn = p.width / 2, c = p.gap, bh = p.click, hc = hn + 3, fl = 2, hv = 4.6, yv = fl + hv, yn = yv + 3, H = yn + 2.2, W = hc + 3, Ls = p.length, Ll = 10, e = 3.5, n = Math.floor(travel / sp) + 1, L = 2 * e + n * sp + Ls + Ll + 2 * c, x0 = -L / 2, cell = draft ? 0.6 : 0.35, s, i;
        var body = Math.round(p.body), edge = Math.round(p.edge), rider = Math.round(p.rider), own = BODY_OWN[body], bodyC = tint(p.cBody, own[0]), edgeC = tint(p.cEdge, own[1]), h2 = L / 2;
        // ---- The track: any outline around the channel, sewn in one piece ----
        var core = function (x, y) { return Math.hypot(Math.max(Math.abs(x) - h2 + 4, 0), Math.max(Math.abs(y) - W + 4, 0)) - 4; }, pill = rod2([-h2 + 2, 0], [h2 - 2, 0], W + 0.4), g = pill, head = null, X = h2 + W;
        if (body === 1) g = blend2([core, sym2(at2(disc2(W * 0.78), h2 + 1, W * 0.72)), sym2(at2(disc2(W * 0.78), h2 + 1, -W * 0.72))], 3);
        if (body === 2) g = blend2([pill, repeat2(at2(disc2(W * 0.62), 0, W * 0.75), W * 1.05, -h2, h2), repeat2(at2(disc2(W * 0.5), 0, -W * 0.8), W * 0.9, -h2, h2)], 2);
        if (body === 3) { head = [-h2 - W * 0.72, W * 0.3, W * 1.02, 1]; g = or2(blend2([pill, at2(disc2(W * 1.05), head[0], head[1]), rod2([h2 + 2, W * 0.3], [h2 + W * 1.5, W * 1.1], 3.2, 2.2), rod2([-h2 + 6, -W], [-h2 + 6, -W - 5], 4), rod2([-h2 + 17, -W], [-h2 + 17, -W - 5], 4), rod2([h2 - 6, -W], [h2 - 6, -W - 5], 4), rod2([h2 - 17, -W], [h2 - 17, -W - 5], 4)], 2.4), at2(ell2([0, 0], [W * 0.42, W * 0.86]), head[0] - W * 1.02, head[1] - W * 0.2, -14), at2(ell2([0, 0], [W * 0.42, W * 0.86]), head[0] + W * 0.96, head[1] + W * 0.2, 14)); }
        if (body === 4) { head = [-h2 - W * 0.8, 0, W * 1.04, 1]; g = blend2([pill, repeat2(disc2(W * 1.18), W * 1.7, -h2 - 2, h2 + 4), at2(disc2(W * 1.2), head[0], 0), rod2([head[0] - 4, W], [head[0] - 8, W * 1.8], 1.7), rod2([head[0] + 3, W], [head[0] + 3, W * 1.9], 1.7), at2(disc2(3), head[0] - 8, W * 1.9), at2(disc2(3), head[0] + 3, W * 1.95)], 1.6); }
        if (body === 5) { head = [-h2 - W * 0.5, W * 0.25, W * 0.9, 1]; g = blend2([pill, box2(1, 1, 0.5), at2(box2(W * 1.5, W * 0.62, 5), -h2 - W * 1.1, -W * 0.2), sym2(at2(disc2(0.1), 0, 0)), at2(disc2(W * 0.42), -h2 - W * 0.85, W * 0.7), at2(disc2(W * 0.42), -h2 + W * 0.05, W * 0.85), poly2([[h2, W * 0.9], [h2 + W * 2.6, W * 0.2], [h2, -W * 0.9]]), repeat2(at2(poly2([[-4, -3], [4, -3], [0, 4.5]]), 0, W + 1.4), 9, -h2 + 12, h2 + 4), at2(box2(4, 4, 2), -h2 + 14, -W - 2), at2(box2(4, 4, 2), h2 - 10, -W - 2)], 1.4); }
        if (body === 6) g = blend2([core, poly2([[h2 - 5, W], [h2 + W * 0.9, W * 0.62], [h2 + W * 1.7, 0], [h2 + W * 0.9, -W * 0.62], [h2 - 5, -W]]), poly2([[-h2 + 16, W - 2], [-h2 - 6, W + 9], [-h2 - 6, W - 6]]), poly2([[-h2 + 16, -W + 2], [-h2 - 6, -W - 9], [-h2 - 6, -W + 6]]), at2(box2(4, W * 0.5, 2), -h2 - 3, 0)], 1.2);
        if (body === 7) g = or2(at2(box2(h2 + W * 0.3, W, 2.4), -W * 0.3, 0), poly2([[h2 - 1, W - 0.6], [h2 + W * 1.7, 0], [h2 - 1, -W + 0.6]]));
        if (body === 8) g = blend2([pill, rod2([-h2 - W * 0.7, 0], [h2 + W * 0.7, 0], W * 0.62)], 2);
        X += W * 2.2 + 6;
        var id = [body, L, W, cell].join(), loops = keep('track' + id, function () { return cutout(g, [-X, -W * 2.6], [X, W * 2.6], cell, { tol: 0.03 }); }), out = loops.reduce(function (a, b) { return area2(b.outer) > area2(a.outer) ? b : a; }).outer;
        function slot(w) { return [[x0 + e, -w], [x0 + L - e, -w], [x0 + L - e, w], [x0 + e, w]]; }
        function shrunk(d) { return inset(out, d); }
        M.add('track', 'track', bodyC, keep(['sewn', id, hn].join(), function () {
          var S = new Sew(), o1 = shrunk(0.4), o2 = shrunk(0.8);
          return S.floor(out, [], 0, true, [o1]).wall(o1, out, 0, 0.4).wall(out, out, 0.4, H - 0.8).wall(out, o2, H - 0.8, H).floor(out, [slot(hn)], H, false, [o2, slot(hn)]).pocket([[slot(hn), H], [slot(hn), yn], [slot(hc), yv], [slot(hc), fl]]).done();
        }));
        if (head && head[3]) addFace(M, 'track', 'Track', head[3], head[2] * 0.86, H, [head[0], head[1]]);
        // Ridges on both walls of the channel, one every `spacing` mm
        var xs = x0 + e + c + sp * 0.5, zo = hc - bh - c, xn = xs + Ls + Ll - 2.2, r0 = x0 + e + c + Ls + Ll - 2.2, bw = bh * 2 + 0.8, ridges = [], blades = [];
        function wedge(l) { return [{ outer: area2(l) > 0 ? l : l.reverse(), holes: [] }]; }
        for (i = 0; i < n; i++) for (s = -1; s <= 1; s += 2) { var xb = r0 + i * sp; ridges.push(prism(wedge([[xb - bw / 2, s * (hc + 0.4)], [xb + bw / 2, s * (hc + 0.4)], [xb + 0.3, s * (hc - bh)], [xb - 0.3, s * (hc - bh)]]), fl - 0.3, fl + hv - 0.2)); }
        M.add('ridges', 'track', bodyC, ridges);
        // ---- What lies along both edges of the track ----
        var mid = (hn + W) / 2, w = (W - hn) / 2 - 0.9, d = null, step = 7, a = -h2 + 1.5, b = h2 - 1.5;
        if (edge === 1) { d = box2(2.6, 0.75, 0.3); step = 9; } else if (edge === 2) { d = box2(1.1, w, 0.3); step = 5; } else if (edge === 4) { d = disc2(w * 0.8); step = w * 3; } else if (edge === 5) { d = function (x, y) { return Math.max(Math.abs(x - y * 0.7) * 0.82 - 1.3, Math.abs(y) - w); }; step = 6.2; }
        else if (edge === 6) { d = at2(heart2(w * 1.05), 0, 0.1); step = w * 3; } else if (edge === 7) { d = star2(5, w * 1.2, w * 0.58); step = w * 3.1; } else if (edge === 8) { d = cut2(petals2(5, w * 1.12), disc2(w * 0.3)); step = w * 3.1; } else if (edge === 9) { d = box2(2.5, w, 0.4); step = 5.9; }
        if (d || edge === 3) {
          var line = edge === 3 ? function (x, y) { return Math.max((Math.abs(y - Math.sin(x * TAU / 9) * w * 0.55) - 0.8) * 0.75, Math.abs(x) - h2 + 1.5); } : repeat2(d, step, a, b), pair = function (x, y) { return Math.min(line(x, y - mid), line(x, y + mid)); };
          M.add('edge', 'track', edgeC, plate(['edge', edge, L, hn].join(), pair, [h2 + 1, W + 1], H - 0.4, H + DEEP, { cell: draft ? 0.4 : 0.26, top: 0.25 }));
        }
        // ---- The slider: dovetail, neck, blades ----
        var yb = fl + c, k = 0.414 * c, Y = H + DEEP + 0.5, half = [[zo, yb + 0.3], [zo, yv - k + bh], [hn - c, yn - k], [hn - c, Y + 1]], prof = [[zo - 0.3, yb]].concat(half); // narrow enough below to pass between the ridges
        prof = prof.concat(prof.slice().reverse().map(function (q) { return [-q[0], q[1]]; }));
        var padC = tint(p.cPad, own[2]);
        M.add('slide', 'slider', padC, along([{ outer: prof, holes: [] }], xs, xs + Ls, 0.2, 0.2));
        for (s = -1; s <= 1; s += 2) {
          var za = Math.min(s * zo, s * (zo - 1)), zb = Math.max(s * zo, s * (zo - 1));
          blades.push(boxOf(xs + Ls - 1.3, yb, za, xs + Ls + Ll, fl + hv - 0.3, zb), prism(wedge([[xn - 0.9, s * (zo - 0.3)], [xn + 0.9, s * (zo - 0.3)], [xn, s * (hc - 0.25)]]), yb + 0.3, fl + hv - 0.6));
        }
        M.add('blades', 'slider', padC, blades);
        // ---- The pad and the rider on it ----
        var K = p.size / 100, fig = rider > 3, foot = fig ? footOf(rider - 4) * K + 0.6 : 0, px = Math.max(Ls / 2, foot, rider ? hn + 3 : 0), pz = Math.max(hn + 2.6, foot), f = Math.max(px - Ls / 2, pz - hn + c, 1.6) * (rider === 2 || rider === 3 ? 1.25 : 1), xm = xs + Ls / 2, top = Y + f + (fig ? 1.2 : Math.max(p.knob - f, 1.6)), pad = fig || rider === 0 ? box2(px, pz, Math.min(px, pz) * (fig ? 0.9 : 0.35)) : shape2(rider === 1 ? 0 : rider === 2 ? 3 : 4, Math.max(px, pz) * (rider === 1 ? 1 : 1.3));
        if (rider === 2 || rider === 3) pad = or2(pad, box2(Ls / 2, hn, 2));
        var PR = Math.max(px, pz) * 1.45 + 1, ease = rider === 2 || rider === 3 ? 0.8 : 1, flare = f + 0.4;
        M.add('pad', 'slider', padC, shift(keep(['pad', rider, px, pz, flare, top - Y, cell].join(), function () { return sculpt(function (x, y, z) { var q = pad(x, -z), u = y < flare ? q + (flare - y) * ease : q, v = y - (top - Y); u += 0.9; v += 0.9; return Math.max(Math.min(Math.max(u, v), 0) + Math.hypot(Math.max(u, 0), Math.max(v, 0)) - 0.9, (q + (flare - y) * ease) * 0.707); }, [-PR, 0, -PR], [PR, top - Y + 0.5, PR], draft ? 0.6 : 0.4, { prop: 0 }); }), [xm, Y, 0]));
        if (rider === 0) M.add('grip', 'slider', edgeC, [-2, -1, 0, 1, 2].filter(function (j) { return Math.abs(j) * 3.2 < px - 2; }).map(function (j) { return plate('grip' + pz, box2(0.7, pz - 2, 0.6), pz, top - 0.5, top + 1, { cell: 0.25, top: 0.4, at: [xm + j * 3.2, 0] }); }));
        else if (rider < 4) addFace(M, 'slider', 'Rider', 1, rider === 1 ? px * 0.86 : px * 0.8, top, [xm, rider === 2 ? 0.8 : 0]);
        else addFigure(M, 'slider', '', rider - 4, K, [xm, top, 0], RIDERS[rider] === 'Race car' ? 90 : 0, p.cRider, draft);
        M.L = { n: n, step: sp };
        return M;
      }
//#page
      var ride = { at: 0, to: 0, x: 0 };
      function push() { ride.go = true; ride.wait = 0; return true; }
      function riding(B, t, dt, rig, M) {
        var n = rig.L.n - 1, sp = rig.L.step;
        if (ride.at > n) ride.at = ride.x = 0;
        if (ride.go) { ride.wait -= dt; if (ride.wait <= 0) { if (ride.dir === undefined || ride.at >= n) ride.dir = ride.at >= n ? -1 : 1; if (ride.at + ride.dir < 0) { ride.dir = 1; ride.go = false; } else { ride.at += ride.dir; ride.wait = 0.11; Stage.knock([980]); if (ride.at === n || ride.at === 0) { ride.go = false; ride.dir = ride.at ? -1 : 1; } } } }
        var d = ride.at - ride.x; ride.x = Math.abs(d) < 0.01 ? ride.at : ride.x + d * Math.min(1, dt * 22);
        if (B.slider) nudge(B.slider, M, ride.x * sp, 0, 0);
        return !!ride.go || ride.x !== ride.at;
      }
      window.MM_PIECES = function (p) { return buildSlider(p, true).entries; };
      window.MM_POSES = function (p) { var L = buildSlider(p, true).L; return [0, Math.floor((L.n - 1) / 2), L.n - 1].map(function (i) { return { name: 'click ' + i, move: { slider: moveBy(i * L.step, 0, 0) } }; }).concat([{ name: 'lifted out', held: true, move: { slider: moveBy(0, 3, 0) } }]); }; // resting between two ridges
      function look(label, v) { return { label: label, values: Object.assign({ travel: 44, spacing: 5.5, width: 10, length: 18, knob: 5.5, body: 0, edge: 0, rider: 4, size: 100, cBody: -1, cEdge: -1, cPad: -1, cRider: -1 }, v) }; }
      window.MM_GENERATOR = tabletopPage({
        build: buildSlider, code: 'MM-045', category: 'DESK // FIDGETS', title: 'Fidget Slider', fileName: 'Fidget_Slider', tilt: 34, minFrame: 90, view: [-20, 36], openGroups: ['Track'], hint: 'Tap the rider to click it along the track', idle: ['swell'],
        partNames: { track: 'Track', ridges: 'Click ridges', edge: 'Track edge', slide: 'Slider', blades: 'Click springs', pad: 'Rider pad', grip: 'Grip ridges', figure: 'Rider', inkTrack: 'Track face', cheeksTrack: 'Track cheeks', shineTrack: 'Track eye shine', inkRider: 'Rider face', cheeksRider: 'Rider cheeks', shineRider: 'Rider eye shine' },
        parameters: [
          slider('Track', 'travel', 'Travel', ' mm', 20, 90, 1, 44), slider('Track', 'spacing', 'Click spacing', ' mm', 4, 12, 0.5, 5.5), slider('Track', 'width', 'Slot width', ' mm', 8, 16, 1, 10), choice('Track', 'body', 'Track', BODIES), choice('Track', 'edge', 'Track edge', EDGES), choice('Slider', 'rider', 'Rider', RIDERS, 4),
          slider('Slider', 'length', 'Slider length', ' mm', 12, 32, 1, 18), slider('Slider', 'size', 'Figure size', '%', 70, 130, 5, 100, { showIf: function (p) { return p.rider > 3; } }), slider('Slider', 'knob', 'Knob height', ' mm', 4, 9, 0.5, 5.5, { showIf: function (p) { return p.rider < 4; } }),
          slider('Slider', 'click', 'Click strength (ridge height)', ' mm', 0.6, 1.2, 0.05, 0.9), slider('Fit', 'gap', 'Gap around slider', ' mm', 0.3, 0.6, 0.05, 0.4)
        ],
        extra: { printCheckOptions: { bridgeGap: 0.7 } },
        looks: [
          look('Kitty ride', { edge: 6, cBody: C.pink, cEdge: C.snow, cPad: C.lilac }), look('Sausage dog', { body: 3, rider: 9, edge: 0 }), look('Race day', { rider: 19, edge: 1, cBody: C.ink, cEdge: C.lemon, cPad: C.silver, travel: 60 }), look('Caterpillar', { body: 4, edge: 4, rider: 15 }),
          look('Cloud hopper', { body: 2, rider: 16, edge: 7, cEdge: C.lemon }), look('Swamp taxi', { body: 5, rider: 7, edge: 0, travel: 55 }), look('Moon shot', { body: 6, rider: 18, edge: 7, cBody: C.navy, cEdge: C.lemon, cPad: C.grape }), look('Duck pond', { rider: 9, edge: 3, cBody: C.blue, cEdge: C.sky, cPad: C.sky }),
          look('Pencil pusher', { body: 7, rider: 1, edge: 5 }), look('Hot dog', { body: 8, rider: 0, edge: 3, cPad: C.cherry, cEdge: C.lemon }), look('Good boy bone', { body: 1, rider: 5, edge: 4 }), look('Candy lane', { edge: 5, rider: 17, cBody: C.mint, cEdge: C.cherry, cPad: C.snow }), look('Night train', { edge: 2, rider: 14, cBody: C.cocoa, cEdge: C.silver, cPad: C.grape }), look('Flower bed', { edge: 8, rider: 6, cBody: C.leaf, cEdge: C.pink, cPad: C.lemon })
        ],
        cats: [{ key: 'rider', label: 'Riders', items: RIDERS, view: [20, 28], only: /^(pad|grip|figure|ink(Rider)?$|cheeksRider|shineRider)/ }, { key: 'body', label: 'Tracks', items: BODIES, view: [0, 58] }, { key: 'edge', label: 'Track edges', items: EDGES, view: [0, 72], only: /^(track|edge)$/, with: { travel: 20 } }],
        paints: [['Track', 'cBody'], ['Track edge', 'cEdge'], ['Slider', 'cPad'], ['Rider', 'cRider']],
        own: function (p, k) { var o = BODY_OWN[p.body]; return k === 'cRider' ? (p.rider > 3 ? FIGS[p.rider - 4].own[0] : o[2]) : { cBody: o[0], cEdge: o[1], cPad: o[2] }[k]; },
        react: { rider: ['drop', /slider/, ['star', 'heart']], size: ['swell', /slider/], body: ['hop', null, ['star']], edge: ['swell', /track/, ['spark']] },
        tap: push, tick: riding
      });
