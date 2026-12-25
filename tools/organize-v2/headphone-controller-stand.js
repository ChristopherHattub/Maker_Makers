      // =======================================================================
      // Headphone & Controller Stand (source: tools/organize-v2/headphone-controller-stand.js): flat figures 30 to 50 mm thick, printed on their side so the layers run along the
      // load, that plug into sockets in a patterned base. The hooks for a wall or a desk are made the same way, with their plate.
      // =======================================================================
      var SETUPS = ['Headphones', 'Controllers', 'Headphones + controllers', 'Wall hook', 'Under-desk hook', 'Wall controller rest'];
      var FIGURES = ['Arch', 'Ring', 'Hexagon', 'Tree', 'Wave', 'Bolt', 'Cactus', 'Truss', 'Heart', 'Head', 'Skull', 'Honeycomb'], RESTS = ['Curved', 'Angular', 'Swan'];
      var PLUG = 11; // how deep a figure goes into the base
      function strokes(pts, r0, r1) { var l = []; for (var i = 0; i < pts.length - 1; i++) l.push(rod2(pts[i], pts[i + 1], lerp(r0, r1, i / (pts.length - 1)), lerp(r0, r1, (i + 1) / (pts.length - 1)))); return union2(l); }
      function frame2(f, t) { return function (u, v) { var d = f(u, v); return Math.max(d, -d - t); }; }
      // The figure that carries the headband: top at height h, no wider than 2 * hw, t: thickness of its lines
      function figureOf(k, h, hw, t) {
        var rc = Math.max(hw + 2, 60), cy = h - rc, a1 = Math.asin(Math.min(1, (hw - t / 2) / (rc - t / 2))), e = [(rc - t / 2) * Math.sin(a1), cy + (rc - t / 2) * Math.cos(a1)];
        var arc = union2([function (u, v) { return Math.max(Math.abs(Math.hypot(u, v - cy) - rc + t / 2) - t / 2, Math.abs(u) - e[0], cy - v); }, at2(disc2(t / 2), e[0], e[1]), at2(disc2(t / 2), -e[0], e[1])]), stem = function (w0, w1, y) { return poly2([[-w0, -1], [w0, -1], [w1, y], [-w1, y]]); };
        var cap = function (u, v) { return v > cy ? Math.max(Math.hypot(u, v - cy) - rc, Math.abs(u) - hw) : Math.abs(u) - hw; };
        if (k === 0) return frame2(function (u, v) { return Math.max(cap(u, v), -v - 1); }, t);
        if (k === 1) { var r = Math.min(hw, (h - 30) / 2); return union2([arc, at2(ring2(r - t / 2, t / 2), 0, h - r), stem(16, 9, h - 2 * r + t * 0.7)]); }
        if (k === 2) { r = Math.min(hw * 0.98, (h - 34) / 2); return union2([arc, at2(frame2(poly2(ngon(6, r, TAU / 4)), t), 0, h - r - t * 0.35), stem(17, 10, h - 2 * r + t)]); }
        if (k === 3) return union2([arc, stem(15, 8, h * 0.55), rod2([0, h * 0.42], [e[0] * 0.9, e[1] - 1], t * 0.62, t * 0.42), rod2([0, h * 0.52], [-e[0] * 0.9, e[1] - 1], t * 0.62, t * 0.42), rod2([0, h * 0.5], [0, h - t], t * 0.7, t * 0.45), rod2([0, h * 0.26], [hw * 0.62, h * 0.44], t * 0.5, t * 0.36), rod2([0, h * 0.34], [-hw * 0.6, h * 0.5], t * 0.5, t * 0.36), at2(disc2(t * 1.15), hw * 0.66, h * 0.46), at2(disc2(t * 1.15), -hw * 0.64, h * 0.52), at2(disc2(t * 0.9), hw * 0.44, h * 0.52)]);
        if (k === 4) { var W = []; for (var i = 0; i <= 28; i++) W.push([Math.sin(i / 28 * TAU) * hw * 0.52 * Math.min(1, i / 5, (28 - i) / 5), i / 28 * (h - t)]); return union2([arc, strokes(W, t * 1.05, t * 0.62), stem(16, 10, 12)]); }
        if (k === 5) return union2([arc, poly2([[-hw * 0.15, -1], [hw * 0.16, -1], [hw * 0.78, h * 0.53], [hw * 0.2, h * 0.5], [hw * 0.55, h - t * 0.9], [-hw * 0.42, h - t * 0.8], [-hw * 0.72, h * 0.36], [-hw * 0.08, h * 0.4]])]);
        if (k === 6) return union2([arc, rod2([0, 0], [0, h - 15], 15, 14.9), strokes([[0, h * 0.3], [hw * 0.62, h * 0.33], [hw * 0.68, h * 0.4], [hw * 0.68, h * 0.62]], 9, 8.5), strokes([[0, h * 0.42], [-hw * 0.6, h * 0.45], [-hw * 0.66, h * 0.52], [-hw * 0.66, h * 0.7]], 9, 8)]);
        if (k === 7) { var T = [], m = 4, wa = hw * 0.62, wb = hw * 0.42, w = function (y) { return lerp(wa, wb, y / (h - t)); }; for (i = 0; i < m; i++) { var y0 = i / m * (h - t * 0.9), y1 = (i + 1) / m * (h - t * 0.9), s = i % 2 ? 1 : -1; T.push(rod2([s * w(y0), y0 + (i ? 0 : 2)], [-s * w(y1), y1], t * 0.4, t * 0.4)); if (i) T.push(rod2([-w(y0), y0], [w(y0), y0], t * 0.34, t * 0.34)); } return union2([arc, rod2([-wa, 0], [-wb, h - t], t * 0.55, t * 0.5), rod2([wa, 0], [wb, h - t], t * 0.55, t * 0.5), rod2([-wa, t * 0.3], [wa, t * 0.3], t * 0.5, t * 0.5)].concat(T)); }
        if (k === 8) { r = hw * 0.92; var hy = h - t * 0.7 - r * 0.98; return union2([arc, at2(frame2(heart2(r), t), 0, hy), rod2([0, hy + r * 0.45], [0, h - t], t * 0.5, t * 0.5), stem(16, 9, hy - r * 0.72)]); }
        if (k === 9 || k === 10) { // both heads fill the headband
          var head = union2([cut2(function (u, v) { return (Math.hypot(u / (hw * 0.96), (v - h + hw * 1.25) / (hw * 1.25)) - 1) * hw * 0.95; }, function () { return 9; }), cut2(at2(box2(hw, rc, 1), 0, cy + rc), function (u, v) { return -Math.max(cap(u, v), h - hw * 0.8 - v); })]), base = Math.max(h - hw * 2.4, 20);
          if (k === 9) return union2([head, poly2([[-hw * 0.4, base + hw * 0.6], [-hw * 0.4, base * 0.6], [-hw * 0.95, base * 0.32], [-hw, -1], [hw, -1], [hw * 0.95, base * 0.32], [hw * 0.4, base * 0.6], [hw * 0.4, base + hw * 0.6]])]);
          var jaw = at2(box2(hw * 0.58, hw * 0.42, 7), 0, h - hw * 2.25), eye = function (s) { return at2(function (u, v) { return Math.hypot(u, v * 1.1) - hw * 0.25; }, s * hw * 0.42, h - hw * 1.3); };
          return union2([cut2(union2([head, jaw]), union2([eye(-1), eye(1), at2(poly2([[-hw * 0.13, -hw * 0.1], [hw * 0.13, -hw * 0.1], [0, hw * 0.2]]), 0, h - hw * 1.78)].concat([-1, 0, 1].map(function (i) { return at2(box2(1.3, hw * 0.2, 1), i * hw * 0.27, h - hw * 2.4); })))), stem(18, 13, h - hw * 2.3)]);
        }
        var sh = function (u, v) { return Math.max(cap(u, v), -v - 1); }, gr = gridOf(1, 22, hw - t * 0.7, h / 2 - t - 6); // honeycomb panel
        return gr ? cut2(sh, at2(gr, 0, (h - t) / 2 + 2)) : sh;
      }
      // A controller rest from the side: a leaning trough on a stem. q points to the front. sh: height of the trough, dp: how deep, a: lean
      function restOf(k, sh, dp, t, a, foot) {
        var e = [-Math.sin(a), Math.cos(a)], n = [Math.cos(a), Math.sin(a)], o = [-dp * 0.45 + (k === 2 ? 4 : 0), sh], P = function (x, y) { return [o[0] + n[0] * x + e[0] * y, o[1] + n[1] * x + e[1] * y]; }, l = [], g = t / 2;
        l.push(rod2(P(-g, -g), P(-g, 50), g, g * 0.8), rod2(P(-g, -g), P(dp + g, -g), g, g), rod2(P(dp + g, -g), P(dp + g, 11), g, g * 0.85));
        if (k === 0) l.push(strokes([[0, 0], [dp * 0.16, sh * 0.35], [dp * 0.1, sh * 0.7], P(dp * 0.45, -g - 1)], Math.max(t * 0.95, 8), t * 0.5));
        else if (k === 1) l.push(poly2([[-foot / 2, -1], [foot / 2, -1], P(dp * 0.9, -g), P(0, -g)]));
        else { var c = [], i; for (i = 0; i <= 20; i++) { var s = i / 20; c.push([Math.sin(s * TAU * 0.5) * dp * 0.55 + lerp(0, P(dp * 0.3, -g - 1)[0], s), s * P(dp * 0.3, -g - 1)[1]]); } l.push(strokes(c, Math.max(t, 8.5), t * 0.5)); }
        return { f: union2(l), at: P };
      }
      function controllerIn(list, at, a, w, x, z, y, bone, c) { // a pad of w mm deep in a trough: a body and two grips that hang down on both sides
        var body = brickOf(150, 62, w - 1.2, 9), grip = [-1, 1].map(function (s) { return shift(lathe([[0.5, 0], [9, 2.5], [13, 12], [15, 40], [12, 62], [0.5, 64]], 24), [s * 63, -54, 0], 0, 0, s * 12); }), o = at(w / 2, 0.35);
        var deg = -a / TAU * 360, m = shift(merge([body].concat(grip)), [x, y + o[1], z + o[0]], deg, 0, 0), up = [[0, 28 * Math.cos(a), -28 * Math.sin(a)], [0, 40, 100]];
        list.push(thing('Controller', COLORS[c][1], m, up, { g: 280, bone: bone }));
        var b = [-1, 1].map(function (s) { return shift(can(8.5, 6, 1), [s * 27, 20, w / 2 - 1.5], 90, 0, 0); }), k = [[0, 9], [0, -9], [9, 0], [-9, 0]].map(function (q) { return shift(can(3.4, 3, 0.6), [54 + q[0], 41 + q[1], w / 2 - 1], 90, 0, 0); });
        list.push(thing('Sticks', '#20242c', shift(merge(b), [x, y + o[1], z + o[0]], deg, 0, 0), null, { deco: true, bone: bone }), thing('Buttons', COLORS[C.coral][1], shift(merge(k), [x, y + o[1], z + o[0]], deg, 0, 0), null, { deco: true, bone: bone }));
      }
      function phonesOn(list, h, y, z, bone, wide, turn) { // headphones over an arc whose top is at y + h
        var ri = 72, cy = h - ri + 0.4, band = function (u, v) { v -= cy; return v > 0 ? Math.abs(Math.hypot(u, v) - ri - 4) - 4 : Math.max(Math.abs(Math.abs(u) - ri - 4) - 4, -v - 62); };
        var t = [upright(prism(band, [-82, cy - 64], [82, h + 10], -wide / 2, wide / 2, { cell: 1, low: 2, high: 2 }))], pads = [];
        [-1, 1].forEach(function (s) { t.push(shift(can(37, 20, 4), [s * 72, cy - 62, 0], 0, 0, s * -90)); pads.push(shift(can(35, 11, 4), [s * 62, cy - 62, 0], 0, 0, s * -90)); });
        list.push(thing('Headphones', COLORS[C.graphite][1], shift(merge(t), [0, y, z], 0, turn || 0, 0), [0, 90, 0], { g: 260, bone: bone }), thing('Ear pads', COLORS[C.coral][1], shift(merge(pads), [0, y, z], 0, turn || 0, 0), [0, 90, 0], { g: 40, bone: bone }));
      }
      function buildStand(p, draft) {
        var M = new Model(), body = tint(p.cBody, C.chalk), trim = tint(p.cTrim, C.oak), inner = tint(p.cIn, C.oat), k = p.setup, T = p.thick, t = p.line, cell = draft ? 1 : 0.5, things = [], checks = [], turn = {}, a = p.lean / 360 * TAU, dp = p.pad + 1.5, cut = { cell: cell, low: 0.6, high: 0.6 };
        if (k < 3) {
          var phones = k !== 1, pads = k === 0 ? 0 : p.pads, H = p.hgt, parts = [], f = p.fit, foot = 34, step = draft ? 2 : 0.8, deep = p.skin ? p.deep : 0;
          if (phones) { var fg = figureOf(p.fig, p.tall, p.wide / 2, t), sp = p.wide / 2 + 6; while (sp > 0 && fg(sp, 1) > 0 && fg(-sp, 1) > 0) sp -= 1; parts.push({ bone: 'post', z: 0, w: p.wide >= 80 ? 46 : 36, d: T, span: Math.max(sp, p.wide >= 80 ? 31 : 26) }); }
          for (var i = 0; i < pads; i++) parts.push({ bone: 'rest' + i, z: (phones ? 44 + dp * 0.45 + 50 * Math.sin(a) + t : 0) + i * (dp + 2 * t + 50 * Math.sin(a) + 8), w: Math.min(T, 46), d: foot, pad: pads - 1 - i });
          var z0 = Math.min.apply(null, parts.map(function (q) { return q.z - q.d / 2; })) - 12 - (phones ? 14 : 16), z1 = Math.max.apply(null, parts.map(function (q) { return q.z + q.d / 2; })) + 12 + (pads ? 16 : 14);
          var D = Math.max(z1 - z0, p.baseD) + 2 * deep, mid = (z0 + z1) / 2, W = p.baseW, cr = Math.min(p.corner, W / 2 - 1, D / 2 - 1), O = shapeOf(p.shape, W, D, cr, step), y0 = H, plugs = [], sign = null, zf = D / 2;
          function insideAll() { // every socket needs 3 mm of base around it
            var I = O.inset(3.2).P; return parts.every(function (q) { return [[1, 1], [1, -1], [-1, 1], [-1, -1]].every(function (s) { return inside2([s[0] * Math.max(q.w / 2 + f, q.span || q.w / 2 + 6), -(q.z - mid) + s[1] * (q.d / 2 + f)], I); }); });
          }
          for (i = 0; i < 14 && !insideAll(); i++) { W += 8; D += 8; O = shapeOf(p.shape, W, D, cr, step); zf = D / 2; }
          parts.forEach(function (q) { q.z -= mid; plugs.push({ rings: pocket(moved(rounded(rect(q.w + 2 * f, q.d + 2 * f), 0.9, 6, 0.4), 0, -q.z), H, H - PLUG - 0.6, 0.6, 0) }); });
          if ([0, 3, 4, 5].indexOf(p.shape) >= 0 && p.sign) sign = signOn({ kind: p.sign, text: readName(p), font: p.font, h: p.signH, room: [p.shape === 0 ? W - 2 * cr : p.shape === 4 ? W * 0.5 : p.shape === 3 ? Math.max(0, W - D) : W - Math.min(W, D) * 0.58, H - 1 - (p.rim ? 4 : 0)], at: [0, H / 2 - (p.rim ? 1.5 : 0), zf], draft: draft });
          M.add('base', 'base', body, shell({ O: O, H: H, skin: p.skin, deep: deep, size: p.size, pockets: plugs, draft: draft, calm: function (i, y) { var P = O.P[i]; return sign && sign.w && -P[1] > zf - 1 ? smooth(0, 1.2, Math.max(Math.abs(P[0]) - sign.w / 2 - (p.sign === 4 ? 6 : 0), Math.abs(y - H / 2) - sign.h / 2)) : 1; } }));
          if (p.rim) M.add('rim', 'base', trim, rimOf(p.rim, O, H, deep, 3));
          if (p.foot) M.add('foot', 'base', trim, plinth(O, 5, deep));
          if (sign) M.add('plate', 'base', trim, sign.plate).add('text', 'base', p.sign < 5 ? body : trim, sign.text);
          parts.forEach(function (q) {
            if (q.bone === 'post') {
              var h = p.tall, hw = p.wide / 2, F = figureOf(p.fig, h, hw, t), g = union2([F, at2(box2(q.w / 2 + 8, 7, 3), 0, 6)]), whole = function (u, v) { return Math.min(Math.max(g(u, v), -v), at2(box2(q.w / 2, PLUG / 2 + 1, 1), 0, 1 - PLUG / 2)(u, v)); };
              M.add('post', 'post', trim, shift(upright(prism(whole, [-hw - 14, -PLUG - 1], [hw + 14, h + 1], -T / 2, T / 2, cut)), [0, H + 0.02, q.z])); turn.post = [90, 0, 0];
              phonesOn(things, h, H, q.z, 'post', Math.min(T - 4, 34));
              checks.push(['room for the ear pads', hw < 58, (62 - hw).toFixed(0) + ' mm on each side']);
            } else {
              var sh = 72 + q.pad * p.rise, R = restOf(p.rest, sh, dp, t, a, foot), gr = union2([R.f, at2(box2(foot / 2 + 5, 5, 3), 0, 4)]), side = function (u, v) { return Math.min(Math.max(gr(-u, v), -v), at2(box2(q.d / 2, PLUG / 2 + 1, 1), 0, 1 - PLUG / 2)(u, v)); };
              M.add('rest', q.bone, inner, shift(edgewise(prism(side, [-dp - 40, -PLUG - 1], [90, sh + 90], -q.w / 2, q.w / 2, cut)), [0, H, q.z])); turn[q.bone] = [0, 0, 90];
              controllerIn(things, R.at, a, p.pad, 0, q.z, H, q.bone, q.pad ? C.denim : C.chalk);
            }
          });
          M.L.parts = true;
        } else { // hooks: the profile lies on the bed with its plate standing beside it, the screw holes are pointed at the top
          var hook = p.hookD, lip = p.lip, pt = Math.max(5, t * 0.6), Tw = T, r = p.screw / 2 + 0.3, chop = function (a, b) { var f = box2(a, b, 0.5); return function (u, v) { return Math.max(f(u, v), (Math.abs(u) + Math.abs(v) - a - b + 7) * Math.SQRT1_2); }; }, tear = function (u, v) { return teardrop(r)(v, u); }, pts, pl, seat = 0;
          if (k === 3) { // from the side: q is the distance from the wall
            pl = [-34 - t, 46]; var U = strokes([[0, -t * 0.5], [hook, -t * 0.5], [hook + t * 0.5, 2], [hook + t * 0.62, lip]], t / 2, t * 0.42), gs = poly2([[-1, -t * 0.6], [hook * 0.7, -t * 0.6], [-1, -t - 26]].reverse());
            pts = union2([U, frame2(gs, t * 0.8), at2(disc2(t * 0.62), hook + t * 0.62, lip)]);
          } else if (k === 5) {
            pl = [-46, 58]; var R5 = restOf(1, 0, dp, t, a, 20), shiftQ = -Math.min(R5.at(-t, 50)[0], R5.at(-t, 0)[0]) + 1, e5 = R5.at(dp * 0.8, -t * 0.5);
            var bend = [rod2(R5.at(-t / 2, -t / 2), R5.at(-t / 2, 50), t / 2, t * 0.4), rod2(R5.at(-t / 2, -t / 2), R5.at(dp + t / 2, -t / 2), t / 2, t / 2), rod2(R5.at(dp + t / 2, -t / 2), R5.at(dp + t / 2, 11), t / 2, t * 0.42), cut2(rod2([-shiftQ, e5[1] - 38], R5.at(dp * 0.7, -t / 2), t * 0.45, t * 0.45), function (u, v) { return -(Math.cos(a) * (v - R5.at(0, 0)[1]) - Math.sin(a) * (u - R5.at(0, 0)[0]) + t * 0.3); }), rod2([-shiftQ - 1, R5.at(0, 0)[1] + 2], R5.at(-t / 2, 0), t * 0.5, t * 0.5)];
            pts = at2(union2(bend), shiftQ, 0);
          } else { // under a desk: v = 0 is the desk, the headband lies in the trough below it
            pl = null; var dr = p.drop; pts = union2([strokes([[4, 0], [4, -dr + 10], [8, -dr], [hook + 6, -dr], [hook + 8 + t * 0.5, -dr + 3], [hook + 8 + t * 0.5, -dr + lip]], t / 2, t * 0.42), at2(disc2(t * 0.6), hook + 8 + t * 0.5, -dr + lip), poly2([[4, 1], [4, -16], [20, 1]])]);
          }
          var prof = function (u, v) { return k === 4 ? Math.max(pts(-u, v), v) : Math.max(pts(-u, v), u); };
          M.add('hook', 'hook', trim, edgewise(prism(prof, [-hook - dp - 40, -120], [6, 90], -Tw / 2, Tw / 2, cut)));
          if (k === 4) { var pw = Tw / 2, l0 = -26, l1 = hook + 22; M.add('mount', 'hook', body, prism(function (u, v) { return Math.max(chop(pw, (l1 - l0) / 2)(u, v + (l0 + l1) / 2), -tear(u, v - 16), -tear(u, v + hook + 11)); }, [-pw, -l1], [pw, -l0], 0, pt, cut)); M.entries.forEach(function (e) { if (e.name === 'mount') e.tris = shift(e.tris, [0, -0.6, 0]); }); }
          else M.add('mount', 'hook', body, shift(upright(prism(function (u, v) { return Math.max(at2(chop(Tw / 2, (pl[1] - pl[0]) / 2), 0, (pl[0] + pl[1]) / 2)(u, v), -tear(u, v - pl[1] + 11), k === 3 ? -9 : -tear(u, v - pl[1] + 26)); }, [-Tw / 2, pl[0]], [Tw / 2, pl[1]], -pt / 2, pt / 2, cut)), [0, 0, -pt / 2 + 0.6]));
          turn.hook = [0, 0, 90];
          var arm = k === 5 ? dp + 20 : hook, sig = 60 * arm / (Tw * t * t / 6); checks.push(['a 6 kg pull on the hook', sig < 25, sig.toFixed(0) + ' MPa along the layers (PLA holds about 50)']);
          var sag = 72 - Math.sqrt(72 * 72 - Tw * Tw / 4); if (k === 3) phonesOn(things, 0, sag, hook * 0.5 + 1, 'hook', Math.min(hook - 9, 34)); if (k === 4) phonesOn(things, 0, -p.drop + t * 0.5 + sag, hook * 0.5 + 8, 'hook', Math.min(hook - 10, 34));
          if (k === 5) controllerIn(things, function (x, y) { var q = R5.at(x, y); return [q[0] + shiftQ, q[1]]; }, a, p.pad, 0, 0, 0, 'hook', C.chalk);
          if (k === 4) things.forEach(function (o) { o.out = [[0, lip + 6, 0], [0, 0, 90]]; });
          var wood = k === 4 ? shift(brickOf(150, 18, 130, 1), [0, pt - 0.5, 10]) : shift(brickOf(150, 170, 8, 1), [0, -90, -pt - 3.45]); things.push(thing(k === 4 ? 'Desk' : 'Wall', COLORS[k === 4 ? C.oak : C.oat][1], wood, null, { deco: true, bone: 'hook' }));
          M.L.fixed = true;
        }
        M.L.things = things; M.L.checks = checks; plateUp(M, turn, null);
        return M;
      }
//#page
      function setups() { var l = [].slice.call(arguments); return function (p) { return l.indexOf(p.setup) >= 0; }; }
      window.MM_GENERATOR = organizePage({
        build: buildStand, code: 'MM-119', category: 'HOME // DESK and GAMING', title: 'Headphone & Controller Stand', fileName: 'Headphone_Stand', minFrame: 260, tilt: 10, view: [30, 14], table: 1.3, name: 'PLAYER 1', plate: true, start: { rim: 1, signH: 11 }, hint: 'Tap a piece to make it hop',
        partNames: { base: 'Base', rim: 'Rim', foot: 'Foot ring', post: 'Headphone figure', rest: 'Controller rest', hook: 'Hook', mount: 'Mounting plate', plate: 'Name plate', text: 'Name' },
        parameters: [
          choice('Stand', 'setup', 'What it holds', SETUPS, 0), choice('Stand', 'fig', 'Figure', FIGURES, 0, { showIf: setups(0, 2) }), choice('Stand', 'rest', 'Controller rest', RESTS, 0, { showIf: setups(1, 2) }), choice('Stand', 'pads', 'Controllers', ['One', 'Two'], 0, { min: 1, max: 2, value: 1, showIf: setups(1, 2) }),
          slider('Headphones', 'tall', 'Height of the figure', ' mm', 190, 250, 1, 230, { showIf: setups(0, 2) }), slider('Headphones', 'wide', 'Width of the figure', ' mm', 70, 114, 1, 96, { showIf: setups(0, 2) }), slider('Headphones', 'hookD', 'Hook depth (headband width + 10)', ' mm', 30, 70, 1, 46, { showIf: setups(3, 4) }), slider('Headphones', 'lip', 'Lip of the hook', ' mm', 6, 26, 1, 14, { showIf: setups(3, 4) }), slider('Headphones', 'drop', 'Hangs below the desk', ' mm', 34, 80, 1, 50, { showIf: setups(4) }),
          slider('Controllers', 'pad', 'Controller thickness in the middle', ' mm', 26, 60, 1, 42, { showIf: setups(1, 2, 5) }), slider('Controllers', 'lean', 'Leans back', '\u00b0', 8, 32, 1, 20, { showIf: setups(1, 2, 5) }), slider('Controllers', 'rise', 'Second one sits higher by', ' mm', 40, 110, 1, 78, { showIf: function (p) { return (p.setup === 1 || p.setup === 2) && p.pads === 2; } }),
          slider('Strength', 'thick', 'Depth of the figure', ' mm', 30, 50, 1, 42), slider('Strength', 'line', 'Thickness of its lines', ' mm', 7, 16, 0.5, 10), slider('Strength', 'screw', 'Screw size', ' mm', 3, 6, 0.5, 4, { showIf: setups(3, 4, 5) }), slider('Strength', 'fit', 'Play in the sockets', ' mm', 0.1, 0.5, 0.05, 0.2, { showIf: setups(0, 1, 2) }),
          choice('Base', 'shape', 'Base shape', SHAPES, 0, { showIf: setups(0, 1, 2) }), slider('Base', 'baseW', 'Base width', ' mm', 100, 220, 1, 140, { showIf: setups(0, 1, 2) }), slider('Base', 'baseD', 'Base depth at least', ' mm', 80, 220, 1, 116, { showIf: setups(0, 1, 2) }), slider('Base', 'hgt', 'Base height', ' mm', 15, 40, 1, 20, { showIf: setups(0, 1, 2) }), slider('Base', 'corner', 'Corner roundness', ' mm', 2, 50, 1, 18, { showIf: setups(0, 1, 2) }), choice('Base', 'foot', 'Foot ring', ['None', 'Coloured'], 0, { showIf: setups(0, 1, 2) })
        ],
        looks: [
          look('Scandi arch', 0, { fig: 0 }), look('Terracotta cactus', 1, { fig: 6, shape: 2, cTrim: C.forest }), look('Midnight ring', 2, { fig: 1, shape: 2, rim: 2, foot: 1 }), look('Garden tree', 3, { fig: 3, shape: 2, cTrim: C.walnut }), look('Candy heart', 4, { fig: 8, shape: 1 }), look('Gamer hex', 5, { setup: 2, fig: 2, shape: 5, rim: 2, corner: 5 }),
          look('Rattan truss', 6, { fig: 7, shape: 1, rim: 4 }), look('Honeycomb', 7, { fig: 11, shape: 4, corner: 8, baseW: 170 }), look('Lightning', 2, { fig: 5, shape: 5, cBody: C.graphite, cTrim: C.butter }), look('Wave rider', 9, { setup: 2, fig: 4, rest: 2, shape: 3, sign: 0 }), look('Skull', 5, { fig: 10, shape: 2, cTrim: C.chalk, skin: 11 }), look('Mannequin', 1, { fig: 9, shape: 2, skin: 1 }),
          look('Two player dock', 11, { setup: 1, pads: 2, rest: 1, sign: 1, hgt: 24 }), look('Full battle station', 8, { setup: 2, pads: 2, fig: 1, rest: 0, baseW: 160 }), look('Wall hook', 0, { setup: 3 }), look('Under-desk hook', 5, { setup: 4 }), look('Wall controller rest', 9, { setup: 5 })
        ],
        cats: [
          { key: 'setup', label: 'What it holds', items: SETUPS, view: [36, 16] }, { key: 'fig', label: 'Figure', items: FIGURES, with: { setup: 0, hgt: 15 }, view: [0, 4], show: setups(0, 2) }, { key: 'rest', label: 'Controller rest', items: RESTS, with: { setup: 1, pads: 1, hgt: 15 }, view: [84, 6], show: setups(1, 2) },
          { key: 'shape', label: 'Base shape', items: SHAPES, with: { setup: 0 }, view: [0, 60], show: setups(0, 1, 2) }
        ],
        flat: { setup: 0, hgt: 40, tall: 190 }, signOn: { hgt: 40, signH: 16 }
      });
