      // =======================================================================
      // Audio Box Figure (source: tools/toys-v2/audio-box-figure.js): a character on a base that hides a magnet and, if wanted, an NFC tag.
      //  - Pockets are columns of round steps, each narrower and deeper than the one below. A cone roof closes a magnet pocket without a bridge;
      //    the round stage under the character is as high as that cone needs.
      //  - Open pockets are glued in from below. Sealed pockets start on a 0.6 mm floor: pause the print, drop the parts in, go on.
      // Sizes come from community models and are not measured on a real figure. Front is +z, printed standing, no supports.
      // =======================================================================
      var MAGNETS = [[6, 2], [8, 2], [10, 2], [10, 3], [12, 2], [12, 3], [15, 2], [20, 3]], TAGS = [20, 25, 30, 35], FLOOR = 0.6;
      var SHAPES = ['Round', 'Rounded square', 'Hexagon', 'Octagon', 'Scalloped', 'Cog', 'Flower', 'Star', 'Cloud'], HOLDS = ['Nothing', 'Heart', 'Star', 'Music note', 'Book', 'Flower', 'Guitar', 'Cookie', 'Gift'], NECKS = ['None', 'Scarf', 'Bow tie', 'Bell', 'Cape', 'Pearls'];
      var RIMS = ['None', 'Ring', 'Beads', 'Double ring'], DECOS = ['None', 'Stars', 'Hearts', 'Music notes', 'Dots', 'Flowers'], MOODS = ['Bright eyes', 'Smiling eyes', 'Wink', 'Asleep'];
      var note2 = or2(at2(ell2([0, 0], [0.42, 0.32]), -0.42, -0.62, 18), at2(ell2([0, 0], [0.42, 0.32]), 0.56, -0.44, 18), rod2([-0.08, -0.6], [-0.08, 0.72], 0.11), rod2([0.88, -0.42], [0.88, 0.9], 0.11), poly2([[-0.19, 0.42], [0.99, 0.6], [0.99, 1], [-0.19, 0.82]]));
      function shape2(k, r) { // outline of the base, r is about the distance to the nearest edge
        return [disc2(r), box2(r, r, r * 0.34), poly2(ngon(6, r * 1.13, 0)), poly2(ngon(8, r * 1.07, PI / 8)), or2(disc2(r), fan2(12, at2(disc2(r * 0.2), 0, r * 0.93))), or2(disc2(r), fan2(12, poly2([[-r * 0.13, 0], [r * 0.13, 0], [r * 0.09, r * 1.12], [-r * 0.09, r * 1.12]]))), or2(disc2(r * 0.95), fan2(7, at2(disc2(r * 0.4), 0, r * 0.74))), function (x, y) { return smax(star2(5, r * 1.6, r * 1.12)(x, y), disc2(r * 1.36)(x, y), 3); }, or2(disc2(r * 0.97), fan2(5, at2(disc2(r * 0.5), 0, r * 0.7)), at2(disc2(r * 0.4), r * 0.7, -r * 0.4))][k];
      }
      function magnet(p) { var m = MAGNETS[Math.round(p.magSize)]; return m ? { d: m[0], t: m[1] } : { d: p.magDia, t: p.magThick }; }
      function pocketsOf(p, inr) { // [{ x, z, steps: [{ r, depth }] }]
        var l = [], max = inr - 2, tag = { d: TAGS[Math.round(p.tagSize)] || p.tagDia, t: p.tagThick }, m = magnet(p), tr = Math.min(max, (tag.d + p.tagGap) / 2), td = tag.t + 0.2, mr = Math.min(max, (m.d + p.magGap) / 2), md = m.t + 0.2, nfc = p.nfc >= 1, n = [0, 1, 2, 4][Math.round(p.magnets)];
        function column(x, z, under) { var s = under && under.r > mr + 0.05 ? [under] : [], top = md + (under ? under.depth : 0); s.push({ r: mr, depth: top }); if (p.roof >= 1) for (var k = 1; mr - 0.4 * k > 0.8; k++) s.push({ r: mr - 0.4 * k, depth: top + 0.44 * k }); l.push({ x: x, z: z, flat: top, steps: s }); }
        var T = nfc ? { r: tr, depth: td } : null; if (n > 1) { var ring = Math.max(p.magRing, n === 2 ? mr + 0.8 : (2 * mr + 1) / Math.SQRT2, nfc ? tr + mr + 1.2 : 0); if (ring + mr > max + 0.01) n = 1; else { if (T) l.push({ x: 0, z: 0, flat: td, steps: [T] }); for (var k = 0; k < n; k++) { var a = n === 2 ? PI / 2 + k * PI : (k + 0.5) * PI / 2; column(ring * Math.cos(a), ring * Math.sin(a), null); } } }
        if (n === 1) column(0, 0, T); if (!n && T) l.push({ x: 0, z: 0, flat: td, steps: [T] });
        return l;
      }
      function plan(p) { // all heights in one place
        var r = p.baseDia / 2, l = pocketsOf(p, r), up = p.access >= 1 ? FLOOR : 0, deep = function (c) { return c.steps[c.steps.length - 1].depth + up + 1.2; }, H = p.baseH, tall = 0;
        l.forEach(function (c) { if (Math.hypot(c.x, c.z) > 1) H = Math.max(H, deep(c)); else { H = Math.max(H, c.flat + up + 1); tall = Math.max(tall, deep(c)); } });
        return { r: r, cols: l, up: up, H: H, stage: Math.max(H + 1.6, tall), pause: up + l.reduce(function (m, c) { return Math.max(m, c.flat); }, 0) };
      }
      function hollow(f, e, y0, y1, d, top) { // the outline f from y0 to y1 with the pockets of plan d
        var cuts = [y0, y1], i; d.cols.forEach(function (c) { if (d.up) cuts.push(d.up); c.steps.forEach(function (s) { cuts.push(s.depth + d.up); }); }); cuts = cuts.filter(function (y) { return y >= y0 && y <= y1; }).sort(function (a, b) { return a - b; }).filter(function (y, j, l) { return !j || y - l[j - 1] > 0.04; });
        var out = [];
        for (i = 0; i + 1 < cuts.length; i++) (function (a, b, last) {
          var holes = []; d.cols.forEach(function (c) { if (a < d.up - 0.01) return; var s = c.steps.filter(function (q) { return q.depth + d.up > a + 0.02; })[0]; if (s) holes.push(circle(s.r, 48).map(function (q) { return [c.x + q[0], -c.z + q[1]]; }).reverse()); });
          var s = cutout(f, [-e, -e], [e, e], 0.5, { tol: 0.03 }); s[0].holes = s[0].holes.concat(holes); out.push(prism(s, a, last ? b : b + 0.03, last && top ? top : 0));
        })(cuts[i], cuts[i + 1], i === cuts.length - 2);
        return merge(out);
      }
      function holdParts(k, own) { // in units of the head's radius, held in front of the belly
        var at = [0, k === 4 ? 0.39 : k === 8 ? 0.36 : 0.74, 0.98], root = ell([0, 0.6, 0.64], [0.44, 0.38, 0.27]), l = [];
        function add(n, c, f, w, h, d) { l.push([n, c, f, [at[0] - w, at[1] - h, 0.3], [at[0] + w, at[1] + h, at[2] + d]]); }
        function sl(g, t, e) { return put(slab(g, t, e || 0.04), at); }
        if (k === 1) add('held', C.red, any([sl(heart2(0.42), 0.17, 0.13), root], 0.04), 0.55, 0.55, 0.3);
        if (k === 2) add('held', C.sunny, any([sl(star2(5, 0.45, 0.24), 0.15, 0.08), root], 0.04), 0.6, 0.6, 0.3);
        if (k === 3) add('held', C.violet, any([sl(at2(note2, 0, 0, 0, 0.46), 0.12), root], 0.03), 0.6, 0.6, 0.3);
        if (k === 4) { add('held', C.blue, any([sl(box2(0.5, 0.39, 0.05), 0.13), root]), 0.6, 0.5, 0.3); add('held_trim', C.snow, sl(or2(at2(star2(5, 0.2, 0.09), 0, 0.02), rod2([-0.4, -0.24], [0.4, -0.24], 0.03)), 0.17, 0.01), 0.55, 0.4, 0.3); }
        if (k === 5) { add('held', C.rose, any([sl(fan2(6, at2(disc2(0.17), 0, 0.27)), 0.12, 0.08), root], 0.03), 0.6, 0.6, 0.3); add('held_trim', C.sunny, put(ell([0, 0, 0.08], [0.17, 0.17, 0.14]), at), 0.3, 0.3, 0.3); }
        if (k === 6) { var g = function (f) { return at2(f, 0, 0, -58); }; add('held', C.ember, any([sl(g(or2(at2(disc2(0.29), 0, -0.3), at2(disc2(0.23), 0, 0.02), at2(box2(0.14, 0.2, 0.04), 0, -0.14))), 0.13, 0.05), root], 0.03), 1, 0.7, 0.3); add('held_trim', C.walnut, sl(g(or2(rod2([0, 0.05], [0, 0.74], 0.055), at2(box2(0.1, 0.11, 0.04), 0, 0.8), at2(disc2(0.1), 0, -0.14), at2(box2(0.14, 0.035, 0), 0, -0.42))), 0.17, 0.01), 1.05, 0.75, 0.3); }
        if (k === 7) { add('held', C.oak, any([sl(disc2(0.4), 0.13, 0.09), root], 0.03), 0.5, 0.5, 0.3); add('held_trim', C.walnut, sl(many2([[0.12, 0.2], [-0.2, 0.13], [0.02, -0.06], [0.24, -0.08], [-0.17, -0.2], [0.08, -0.27]].map(function (q) { return at2(disc2(0.065), q[0], q[1]); })), 0.17, 0.03), 0.45, 0.45, 0.3); }
        if (k === 8) { add('held', C.teal, any([put(rounded3(0.36, 0.32, 0.26, 0.05), [0, 0.345, 0.86])]), 0.5, 0.5, 0.3); add('held_trim', C.sunny, any([put(rounded3(0.075, 0.345, 0.285, 0.02), [0, 0.345, 0.86]), twin(put(ell([0, 0, 0], [0.17, 0.1, 0.1]), [0.15, 0.745, 0.88], 24)), ball([0, 0.69, 0.88], 0.09)]), 0.5, 0.55, 0.3); }
        return l;
      }
      function many2(l) { return function (x, y) { var d = 1e9; for (var i = 0; i < l.length; i++) d = Math.min(d, l[i](x, y)); return d; }; }
      function neckParts(k) {
        var N = [0, 1.2, 0];
        if (k === 1) return [['neck', C.red, any([function (x, y, z) { var q = Math.hypot(x, z) - 0.6, a = Math.atan2(z, x); return Math.hypot(q, (y - 1.2 - 0.03 * Math.sin(a * 3)) * 0.9) - 0.19; }, path([[0.36, 1.15, 0.62, 0.15], [0.44, 0.85, 0.82, 0.15], [0.46, 0.55, 0.86, 0.14]])], 0.05), [-0.85, 0.3, -0.85], [0.85, 1.45, 1.1]], ['neck_trim', C.snow, any([path([[0.45, 0.62, 0.855, 0.165], [0.45, 0.54, 0.865, 0.165]])]), [0.2, 0.3, 0.5], [0.7, 0.85, 1.1]]];
        if (k === 2) return [['neck', C.red, any([put(twin(slab(poly2([[0, 0.07], [0.4, 0.24], [0.4, -0.24], [0, -0.07]]), 0.11, 0.05)), [0, 1.13, 0.76]), put(ball([0, 0, 0], 0.14), [0, 1.13, 0.8]), cap([0, 1.13, 0.4], [0, 1.13, 0.78], 0.18, 0.13)], 0.03), [-0.5, 0.8, 0.3], [0.5, 1.45, 1.05]]];
        if (k === 3) return [['neck', C.red, put(torus(0.62, 0.12), N), [-0.8, 1, -0.8], [0.8, 1.4, 0.8]], ['neck_trim', C.gold, any([ball([0, 1.06, 0.78], 0.18), put(torus(0.18, 0.03), [0, 1.06, 0.78]), cap([0, 1.1, 0.4], [0, 1.08, 0.7], 0.14, 0.1)]), [-0.3, 0.8, 0.3], [0.3, 1.35, 1.05]]];
        if (k === 4) return [['neck', C.red, any([put(torus(0.62, 0.13), N), function (x, y, z) { var t = clamp((1.25 - y) / 1.25, 0, 1), r = 0.68 + 0.33 * t, a = Math.atan2(x, -z), q = Math.hypot(x, z * 0.96) - r - 0.03 * Math.cos(a * 9) * t; return Math.max(Math.abs(q) * 0.9 - 0.075, Math.abs(a) * r * 0.8 - 1.02 * r, y - 1.25, -y); }]), [-1.4, 0, -1.4], [1.4, 1.45, 0.85]], ['neck_trim', C.gold, any([put(slab(star2(5, 0.17, 0.08), 0.1, 0.03), [0, 1.15, 0.74]), cap([0, 1.15, 0.4], [0, 1.15, 0.7], 0.13, 0.08)]), [-0.25, 0.9, 0.3], [0.25, 1.4, 1]]];
        if (k === 5) return [['neck', C.snow, any([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map(function (i) { var a = i / 14 * TAU; return ball([0.66 * Math.sin(a), 1.16, 0.7 * Math.cos(a)], 0.155); })), [-0.9, 0.95, -0.95], [0.9, 1.4, 0.95]]];
        return [];
      }
      function buildFigure(p) {
        var M = new Model(), d = plan(p), kind = Math.round(p.style), own = ZOO_OWN[kind], sh = Math.round(p.baseShape), f = shape2(sh, d.r), e = d.r * 1.45 + 2, name = String(p.name || '').trim(), back = name ? 0.13 * d.r : 0, R = Math.min(p.figHeight / 3.02, (d.r - back - 1.6) / 1.12), key = ['abf', sh, p.baseDia, p.baseH, p.magnets, p.magSize, p.magDia, p.magThick, p.magGap, p.magRing, p.roof, p.access, p.nfc, p.tagSize, p.tagDia, p.tagThick, p.tagGap].join(), rr = Math.max(R * 1.12, 7), O2 = [0, 0, -back], own2 = [tint(p.cSkin, own[0]), tint(p.cBelly, own[1])];
        function add(n, bone, c, k, make) { M.add(n, bone, c, keep([key, n, k].join(), make)); }
        add('base', 'base', tint(p.cBase, C.sky), '', function () { return hollow(f, e, 0, d.H, d, 0.6); });
        if (d.stage > d.H + 0.1) add('stage', 'base', tint(p.cStage, C.snow), [rr, back].join(), function () { return hollow(at2(disc2(rr), 0, back), rr + back + 2, d.H - 0.8 > d.up ? d.H - 0.8 : d.H - 0.2, d.stage, d, 0.7); });
        var rim = Math.round(p.rim), rs = p.textRaise;
        if (rim) add('trim', 'base', tint(p.cTrim, C.sunny), [rim, rs].join(), function () { var g = rim === 1 ? function (x, y) { return Math.abs(f(x, y) + 1.7) - 0.75; } : rim === 3 ? function (x, y) { var v = f(x, y); return Math.min(Math.abs(v + 1.35) - 0.42, Math.abs(v + 2.65) - 0.42); } : null; if (!g) { var n = Math.round(TAU * (d.r - 1.8) / 2.9), l = []; for (var i = 0; i < n; i++) { var a = i / n * TAU, lo = 0, hi = d.r * 1.6; for (var q = 0; q < 24; q++) { var m = (lo + hi) / 2; if (f(m * Math.sin(a), m * Math.cos(a)) < -1.8) lo = m; else hi = m; } l.push(at2(disc2(1.05), lo * Math.sin(a), lo * Math.cos(a))); } g = many2(l); } return prism(cutout(g, [-e, -e], [e, e], 0.35, { tol: 0.03, exact: true }), d.H - 0.4, d.H + rs, 0.2); });
        // The name along the front, and little shapes everywhere else
        var ti = p.textH, r0 = d.r - (rim ? 3.2 : 1.6) - ti / 2, room = Math.max(0, r0 - ti / 2 - (rr - back)), half = 0;
        if (name) { var fit = room < 0 ? 0 : Math.min(ti, d.r - (rim ? 3.2 : 1.6) - rr + back + 0.2), sz = Math.max(2.2, fit), r1 = d.r - (rim ? 3.1 : 1.6) - sz / 2, sp = letters(name, sz, r1 * 2.5); half = (sp.w || r1) / 2 / r1 + 0.16; add('name', 'base', tint(p.cName, C.midnight), [name, sz, rs, rim].join(), function () { return prism(sp.map(function (s) { function go(l) { return l.map(function (q) { var a = q[0] / r1, r = r1 - q[1]; return [r * Math.sin(a), -r * Math.cos(a)]; }); } return { outer: go(s.outer), holes: s.holes.map(go) }; }), d.H - 0.4, d.H + rs); }); }
        var dk = Math.round(p.deco); if (dk) add('deco', 'base', tint(p.cDeco, C.rose), [dk, rs, half.toFixed(2), rim, rr].join(), function () { var g = [null, star2(5, 1.05, 0.5), heart2(0.95), note2, disc2(0.8), fan2(5, at2(disc2(0.44), 0, 0.6))][dk], l = [], s = Math.min(2.8, Math.max(1.6, (d.r - (rim ? 3.4 : 1.8) - rr + back) / 2.1)), r = d.r - (rim ? 3 : 1.6) - s, n = Math.floor(TAU * r / (s * 3.7)); for (var i = 0; i < n; i++) { var a = (i + 0.5) / n * TAU, x = r * Math.sin(a), z = r * Math.cos(a); if (Math.abs(a > PI ? a - TAU : a) < half + s / r || Math.hypot(x, z + back) < rr + s + 0.2) continue; l.push(at2(function (u, v) { return g(u / s, v / s) * s; }, x, -z, 180 + a / TAU * 360)); } return l.length ? prism(cutout(many2(l), [-d.r, -d.r], [d.r, d.r], 0.28, { tol: 0.025, exact: true, min: 0.4 }), d.H - 0.4, d.H + rs) : new Float32Array(0); });
        // The character
        var y = d.stage - 0.35, at = [0, y, -back], fk = [R.toFixed(2), y.toFixed(2), back.toFixed(2), p.mood].join(), u = clamp(0.045, 0.32 / R, 0.6 / R), hR = kind === 10 ? R * 1.13 : kind < 14 ? R : R * 0.88;
        mood = Math.round(p.mood);
        buddy(kind, R, { hat: Math.round(p.hat) }).forEach(function (q) { var c = q.color === hex(own[0]) ? own2[0] : q.color === hex(own[1]) && q.color !== hex(C.snow) ? own2[1] : q.name === 'belly' ? own2[1] : q.color; add(q.name === 'hat' ? 'hat_' : q.name, 'figure', c, [kind, p.hat, fk].join(), function () { return shift(q.tris, at); }); });
        mood = 0;
        neckParts(Math.round(p.neck)).concat(holdParts(Math.round(p.hold))).forEach(function (q) { add(q[0], 'figure', /_trim/.test(q[0]) ? hex(q[1]) : tint(/held/.test(q[0]) ? p.cHeld : p.cNeck, q[1]), [p.neck, p.hold, fk].join(), function () { return shift(sculpt(q[2], [q[3][0], Math.max(q[3][1], 0), q[3][2]], q[4], u * 0.85, { prop: 1 }), at, 0, 0, 0, R); }); });
        if (p.phones) {
          var yc = 2.05 * R, cup = twin(any([put(ell([0, 0, 0], [0.2, 0.36, 0.36]), [1.02, 0, 0])])), band = both(function (x, Y, z) { return Math.hypot(Math.hypot(x, Y) - 1.03, z) - 0.115; }, function (x, Y) { return -Y; });
          add('phones', 'figure', tint(p.cPhones, C.violet), fk + kind, function () { return shift(sculpt(any([band, twin(cap([0.6, -0.05, 0], [1.02, 0, 0], 0.26))]), [-1.2, -0.7, -0.3], [1.2, 1.2, 0.3], u, { prop: 1 }), [0, y + yc, -back + 0.04 * R], 0, 0, 0, hR); });
          add('phones_cups', 'figure', tint(p.cNeck, C.sunny), fk + kind, function () { return shift(sculpt(cup, [-1.3, -0.8, -0.45], [1.3, 0.45, 0.45], u, { prop: 1 }), [0, y + yc, -back + 0.04 * R], 0, 0, 0, hR); });
        }
        M.L = { p: p, R: R, y: y };
        return M;
      }
      function pauseText(p) {
        var d = plan(p), tag = p.nfc >= 1; if (!d.cols.length) return 'There are no pockets in this base.';
        return p.access >= 1 ? 'Sealed pockets: pause the print at ' + d.pause.toFixed(1) + ' mm, before the layer that starts to cover them. Drop in the ' + (p.magnets ? 'magnet' : 'tag') + (p.magnets && tag ? ' and tag' : '') + ' and go on. Nothing can come out, which is safer for small children.' : 'Open pockets: glue the ' + (p.magnets ? 'magnet' : 'tag') + (p.magnets && tag ? ' and tag' : '') + ' in from below after printing and cover the opening with a sticker. For young children, sealed pockets are safer.';
      }
//#page
      // -----------------------------------------------------------------------
      // The page: tap the figure and it plays a little tune
      // -----------------------------------------------------------------------
      var song = { on: false, t: 0, n: -1 }, TUNES = [[523, 523, 784, 784, 880, 880, 784], [659, 587, 523, 587, 659, 659, 659], [523, 587, 659, 523, 523, 587, 659, 523]], pick = 0;
      function tapFigure(b) { if (!Stage.lively()) return false; if (!song.on) pick = (pick + 1) % TUNES.length; song.on = true; song.t = 0; song.n = -1; return true; }
      function dance(B, t, dt, rig) {
        var T = Stage.env().THREE, o = rig.off, L = rig.L; if (!song.on || !B.figure) return false; song.t += dt; var tune = TUNES[pick], beat = 0.36, i = Math.floor(song.t / beat), u = song.t / beat - i;
        if (i >= tune.length) { song.on = false; return true; } if (i !== song.n) { song.n = i; Stage.knock([tune[i]]); if (i % 2 === 0) Stage.burst(['heart', 'star', 'spark'], 'figure', 3); }
        B.figure.copy(Stage.turn(new T.Matrix4(), [o[0], o[1] + L.y, o[2]], { y: Math.sin(u * PI) * L.R * 0.16, roll: (i % 2 ? 1 : -1) * 0.13 * Math.sin(u * PI), yaw: 0.35 * Math.sin(song.t * 4.4), fat: 0.05 * Math.cos(u * TAU) })); return true;
      }
      var has = function (k) { return function (p) { return p[k] > 0; }; }, pockets = function (p) { return p.magnets > 0 || p.nfc > 0; };
      var BASE = { style: 1, mood: 0, hat: 0, neck: 0, hold: 0, phones: 0, baseShape: 0, rim: 1, deco: 1, figHeight: 48, baseDia: 57, baseH: 4.5, magnets: 1, magSize: 3, magDia: 10, magThick: 3, magGap: 0.3, magRing: 12, roof: 1, access: 0, nfc: 0, tagSize: 1, tagDia: 25, tagThick: 1, tagGap: 0.4, textH: 4.2, textRaise: 0.8, name: '', cSkin: -1, cBelly: -1, cNeck: -1, cHeld: -1, cPhones: -1, cBase: -1, cStage: -1, cTrim: -1, cDeco: -1, cName: -1 };
      function look(label, kind, v) { return { label: label, values: Object.assign({}, BASE, { style: ZOO.indexOf(kind) }, v) }; }
      window.MM_GENERATOR = wordsBox(tabletopPage({
        build: buildFigure, code: 'MM-160', category: 'TOYS // AUDIO FIGURES', title: 'Audio Box Figure', fileName: 'Audio_Box_Figure', minFrame: 105, tilt: 12, view: [22, 14], table: 1.7, openGroups: ['Size', 'Magnet'], hint: 'Tap the figure and it plays a little tune', idle: null, confetti: ['heart', 'star', 'spark'],
        partNames: { base: 'Base', stage: 'Stage', trim: 'Rim', deco: 'Decorations', name: 'Name', body: 'Body', belly: 'Belly', arms: 'Arms', feet: 'Feet', tail: 'Tail', head: 'Head', neck: 'Neckwear', held: 'Held thing', phones: 'Headphones', phones_cups: 'Ear cups', hat_: 'Hat', hat_trim: 'Hat trim' },
        parameters: [
          choice('Look', 'style', 'Character', ZOO, 1), choice('Look', 'mood', 'Eyes', MOODS), choice('Look', 'hat', 'Hat', HATS), choice('Look', 'phones', 'Headphones', ['Off', 'On']), choice('Look', 'neck', 'Around the neck', NECKS), choice('Look', 'hold', 'Holding', HOLDS), choice('Look', 'baseShape', 'Base', SHAPES), choice('Look', 'rim', 'Rim', RIMS, 1), choice('Look', 'deco', 'Around the base', DECOS, 1),
          slider('Size', 'figHeight', 'Figure height (kept inside the base)', ' mm', 30, 80, 1, 48), slider('Size', 'baseDia', 'Base width', ' mm', 38, 70, 0.5, 57), slider('Size', 'baseH', 'Base thickness (grows to fit the pockets)', ' mm', 3, 10, 0.5, 4.5), slider('Size', 'textH', 'Letter height', ' mm', 2.5, 8, 0.1, 4.2, { showIf: function (p) { return !!p.name; } }), slider('Size', 'textRaise', 'Letters and rim stand up', ' mm', 0.4, 1.6, 0.1, 0.8),
          choice('Magnet', 'magnets', 'Magnets', ['None', 'One, in the middle', 'Two', 'Four'], 1), choice('Magnet', 'magSize', 'Magnet size', MAGNETS.map(function (m) { return m[0] + ' x ' + m[1] + ' mm'; }).concat(['Custom size']), 3, { showIf: has('magnets') }), slider('Magnet', 'magDia', 'Custom magnet width', ' mm', 4, 25, 0.5, 10, { showIf: function (p) { return p.magnets > 0 && p.magSize > 7; } }), slider('Magnet', 'magThick', 'Custom magnet thickness', ' mm', 1, 6, 0.5, 3, { showIf: function (p) { return p.magnets > 0 && p.magSize > 7; } }), slider('Magnet', 'magGap', 'Room around the magnet', ' mm', 0.1, 0.6, 0.05, 0.3, { showIf: has('magnets') }), slider('Magnet', 'magRing', 'Distance from the middle', ' mm', 6, 24, 0.5, 12, { showIf: function (p) { return p.magnets > 1; } }), choice('Magnet', 'roof', 'Pocket roof', ['Flat (prints as a bridge)', 'Cone (no bridge)'], 1, { showIf: has('magnets') }),
          choice('NFC tag', 'nfc', 'Pocket for an NFC tag', ['No', 'Yes']), choice('NFC tag', 'tagSize', 'Tag size', ['20 mm', '25 mm', '30 mm', '35 mm', 'Custom size'], 1, { showIf: has('nfc') }), slider('NFC tag', 'tagDia', 'Custom tag width', ' mm', 10, 40, 0.5, 25, { showIf: function (p) { return p.nfc > 0 && p.tagSize > 3; } }), slider('NFC tag', 'tagThick', 'Tag thickness', ' mm', 0.3, 2.5, 0.1, 1, { showIf: has('nfc') }), slider('NFC tag', 'tagGap', 'Room around the tag', ' mm', 0.2, 1, 0.05, 0.4, { showIf: has('nfc') }),
          choice('Pockets', 'access', 'Pockets', ['Open from below (glue in)', 'Sealed inside (pause the print)'], 0, { showIf: pockets })
        ],
        looks: [
          look('Bear singer', 'Bear', { phones: 1, hold: 3 }), look('Bedtime bunny', 'Bunny', { mood: 3, hold: 4, deco: 1, baseShape: 8, cBase: C.midnight }), look('Party dino', 'Dino', { hat: 1, neck: 2, deco: 4, hold: 8 }), look('Unicorn star', 'Unicorn', { hold: 2, deco: 1, baseShape: 6, cBase: C.lilac, rim: 2 }), look('Rock fox', 'Fox', { hold: 6, neck: 1, deco: 3, cBase: C.forest }), look('Hero panda', 'Panda', { neck: 4, mood: 2, baseShape: 7, cBase: C.red }), look('Wizard owl', 'Owl', { hat: 5, hold: 4, cBase: C.violet }), look('Frog prince', 'Frog', { hat: 2, hold: 1, baseShape: 6, cBase: C.moss, deco: 2 }),
          look('Winter penguin', 'Penguin', { hat: 3, neck: 1, deco: 0, rim: 2 }), look('Robot DJ', 'Robot', { phones: 1, baseShape: 5, cBase: C.grey, deco: 3 }), look('Little giraffe', 'Giraffe', { neck: 2, hold: 5, cBase: C.moss, deco: 5 }), look('Puppy love', 'Puppy', { hold: 1, neck: 3, deco: 2, cBase: C.rose, cDeco: C.red }), look('Friendly ghost', 'Ghost', { mood: 1, hat: 4, cBase: C.midnight }), look('Dragon', 'Dragon', { hold: 2, baseShape: 2, cBase: C.grey, deco: 0 }), look('Llama pearls', 'Llama', { neck: 5, hat: 7, baseShape: 4, cBase: C.teal, deco: 5 }), look('Monster snack', 'Monster', { hold: 7, hat: 8, cBase: C.sunny, cTrim: C.violet })
        ],
        cats: [
          { key: 'style', label: 'Character', items: ZOO, only: /^(?!base|stage|trim|deco|name)/ }, { key: 'mood', label: 'Eyes', items: MOODS, only: /^(?!base|stage|trim|deco|name|body|belly|arms|feet)/, view: [0, 4] }, { key: 'hat', label: 'Hat', items: HATS, only: /^(?!base|stage|trim|deco|name|body|belly|arms|feet)/ }, { key: 'phones', label: 'Headphones', items: ['Off', 'On'], only: /^(?!base|stage|trim|deco|name|body|belly|arms|feet)/ }, { key: 'neck', label: 'Around the neck', items: NECKS, only: /^(?!base|stage|trim|deco|name)/ }, { key: 'hold', label: 'Holding', items: HOLDS, only: /^(?!base|stage|trim|deco|name)/ },
          { key: 'baseShape', label: 'Base', items: SHAPES, only: /^(base|stage|trim)/, view: [20, 50] }, { key: 'rim', label: 'Rim', items: RIMS, only: /^(base|stage|trim)/, with: { deco: 0 }, view: [20, 50] }, { key: 'deco', label: 'Around the base', items: DECOS, only: /^(base|stage|trim|deco)/, view: [20, 50] }
        ],
        paints: [['Skin', 'cSkin'], ['Belly', 'cBelly'], ['Neckwear', 'cNeck'], ['Held thing', 'cHeld'], ['Headphones', 'cPhones'], ['Base', 'cBase'], ['Stage', 'cStage'], ['Rim', 'cTrim'], ['Decorations', 'cDeco'], ['Name', 'cName']],
        own: function (p, k) { var o = ZOO_OWN[Math.round(p.style)], n = neckParts(Math.round(p.neck))[0], h = holdParts(Math.round(p.hold))[0]; return { cSkin: o[0], cBelly: o[1], cNeck: n ? n[1] : C.sunny, cHeld: h ? h[1] : C.red, cPhones: C.violet, cBase: C.sky, cStage: C.snow, cTrim: C.sunny, cDeco: C.rose, cName: C.midnight }[k]; },
        react: { style: ['hop', /figure/, ['heart']], mood: ['swell', /figure/, ['spark'], 0], hat: ['hop', /figure/, ['star'], 0], phones: ['swell', /figure/, ['star'], 0], neck: ['swell', /figure/, ['heart'], 0], hold: ['hop', /figure/, ['heart'], 0], baseShape: ['swell', /base/, ['leaf']], rim: ['swell', /base/, null], deco: ['swell', /base/, null] },
        tap: tapFigure, tick: dance, surprise: function () { return { magnets: 1, nfc: 0 }; }, extra: {
          extrasTitle: 'Magnet and tag', mount: function (container, api) { var n = document.createElement('p'); n.className = 'mm-note'; container.appendChild(n); setInterval(function () { var t = pauseText(api ? api.params : BASE); if (n.textContent !== t) n.textContent = t; }, 500); }
        }
      }), { key: 'name', label: 'Name on the base', max: 14, placeholder: 'Type a name', note: 'It curves along the front. A wider base leaves room for bigger letters. Fits audio boxes that hold figures with a magnet; not made or endorsed by any of their makers.' });
