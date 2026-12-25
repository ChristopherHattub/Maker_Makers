      // =======================================================================
      // Battery Dispenser (source: tools/organize-v2/battery-dispenser.js): one to four gravity lanes in one print. The lowest battery rolls to a lip; lift it over and the next one follows.
      // =======================================================================
      var CELLS = [['AA', 14.5, 50.5, 23, C.brass], ['AAA', 10.5, 44.5, 11.5, C.denim], ['C', 26.2, 50, 66, C.terracotta], ['D', 34.2, 61.5, 140, C.teal], ['CR123', 17, 34.5, 16.5, C.lilac], ['18650', 18.6, 69, 48, C.seaglass]]; // name, width, length, grams, colour
      var CELL_NAMES = CELLS.map(function (c) { return c[0]; });
      var CRESTS = ['None', 'Arch', 'Battery', 'Bolt', 'Cat', 'Robot', 'House', 'Cloud', 'Crown'], STANDS = ['Stands on a foot', 'Screws to the wall'];
      var SLOPE = 8, POCKET = 6.5, EXIT_GAP = 1.6, ARCH = 1.1; // ramp angle, how far the first battery sits in front of the stack (AA), the room above it as it is lifted, and how steeply the front strips start
      function poly3(V) { return poly2(area2(V) < 0 ? V.slice().reverse() : V); }
      function laneOf(p, cell) { // everything about one lane, q is the distance from the back wall
        var d = cell[1], l = cell[2], r = d / 2, cl = Math.min(p.clear, d * 0.055), sc = Math.min(d / 14.5, 1.5), g = { d: d, l: l, r: r, cl: cl, w: d + 2 * cl, wide: l + 2 * cl, name: cell[0], cell: cell }, t = Math.tan(SLOPE / 360 * TAU), co = Math.cos(SLOPE / 360 * TAU);
        g.tan = t; g.cos = co; g.lip = g.w + POCKET * sc; g.edge = g.lip + p.shelf; g.low = p.front; g.top = g.low + p.lip * sc;
        var q = g.lip, y = 0;
        for (; q > r; q -= 0.01) { y = g.low + t * (g.lip - q) + r / co; if ((g.lip - q) * (g.lip - q) + (y - g.top) * (y - g.top) >= r * r) break; } // battery 1 touches the ramp and the corner of the lip
        g.q1 = q; g.y1 = y; g.q2 = r; g.y2 = y + Math.sqrt(Math.max(d * d - (q - r) * (q - r), 0));
        g.strip = Math.min(l * 0.24, 13); g.yS = g.top + d + EXIT_GAP; // the strips begin here
        return g;
      }
      function laneCheck(g, n) { // can the next battery slip out past the first, and does the stack push the first one over the lip?
        var yE = g.yS + ARCH * 2 * g.cl, hit = 99, dq, a;
        for (dq = 0; dq <= g.d && hit > 98; dq += 0.02) for (a = 0; a < TAU; a += 0.03) if (g.q2 + dq + g.r * Math.cos(a) >= g.w && g.y2 + g.r * Math.sin(a) >= yE) { hit = dq; break; }
        var s = Math.min((g.q1 - g.q2) / g.d, 0.999), tp = s / Math.sqrt(1 - s * s), Ex = (n - 1) * tp, Ey = -n, ux = (g.q1 - g.lip) / g.r, uy = (g.y1 - g.top) / g.r, nx = Math.sin(SLOPE / 360 * TAU), ny = Math.cos(SLOPE / 360 * TAU);
        return { hold: hit, ramp: (-Ex * uy + Ey * ux) / (nx * uy - ny * ux) };
      }
      function crestOf(k, a, h) { // standing on v = 0, a: half width
        function box(u0, u1, v0, v1, q) { return at2(box2((u1 - u0) / 2, (v1 - v0) / 2, q || 1), (u0 + u1) / 2, (v0 + v1) / 2); }
        var e = Math.min(a * 0.62, h * 0.9);
        return k === 1 ? function (u, v) { return (Math.pow(Math.pow(Math.abs(u) / a, 2.6) + Math.pow(Math.max(v, 0) / h, 2.6), 1 / 2.6) - 1) * h * 0.9; }
          : k === 2 ? union2([box(-a, a, -4, h * 0.72, 5), box(-a * 0.36, a * 0.36, 0, h, 2.5)]) : k === 3 ? union2([box(-a, a, -4, h * 0.3, 4), at2(disc2(h * 0.5), 0, h * 0.5), poly3([[-h * 0.75, 0], [h * 0.75, 0], [h * 0.45, h * 0.35], [-h * 0.45, h * 0.35]])])
          : k === 4 ? union2([box(-a, a, -6, h * 0.62, 7), poly3([[-a, h * 0.2], [-a + e, h * 0.2], [-a + e * 0.7, h * 0.62], [-a + e * 0.18, h]]), poly3([[a, h * 0.2], [a - e, h * 0.2], [a - e * 0.7, h * 0.62], [a - e * 0.18, h]])])
          : k === 5 ? union2([box(-a * 0.8, a * 0.8, -4, h * 0.74, 6), box(-a, a, -4, h * 0.2, 3), box(-1.6, 1.6, h * 0.6, h * 0.92, 0.4), at2(disc2(3.2), 0, h * 0.93)]) : k === 6 ? union2([poly3([[-a, -1], [a, -1], [a, h * 0.18], [0, h], [-a, h * 0.18]]), box(a * 0.42, a * 0.62, h * 0.2, h * 0.92, 0.5)])
          : k === 7 ? union2([box(-a, a, -8, h * 0.42, 9), at2(disc2(h * 0.4), -a * 0.42, h * 0.42), at2(disc2(h * 0.5), a * 0.08, h * 0.5), at2(disc2(h * 0.34), a * 0.55, h * 0.42)]) : k === 8 ? union2([box(-a, a, -2, h * 0.4, 0.6)].concat([-2, -1, 0, 1, 2].map(function (i) { var u = i * a * 0.42, w = a * 0.21; return poly3([[Math.max(-a, u - w), h * 0.36], [Math.min(a, u + w), h * 0.36], [clamp(u + 2, -a, a), h * 0.94], [clamp(u - 2, -a, a), h * 0.94]]); }))) : function () { return 9; };
      }
      function buildBatteries(p, draft) {
        var M = new Model(), body = tint(p.cBody, C.chalk), trim = tint(p.cTrim, C.oak), inner = tint(p.cIn, C.oat), t = p.wall, back2 = p.crest > 1 && p.crest < 6 && !p.sign || p.sign ? 2.4 : 0, tb = 3.2 + back2, things = [], checks = [], cell = draft ? 0.8 : 0.4, lanes = [], W = t, i, k, deep = p.skin ? p.deep : 0;
        for (i = 0; i < p.lanes; i++) { var g = laneOf(p, CELLS[p['b' + i]]); g.x = W + g.wide / 2; W += g.wide + t; lanes.push(g); }
        var H = Math.max(p.hgt, Math.max.apply(null, lanes.map(function (g) { return g.y2 + g.d; }))), front = Math.max.apply(null, lanes.map(function (g) { return g.edge; })), z0 = -(front + tb) / 2 + tb, wall = p.stand === 1;
        lanes.forEach(function (g) { g.x -= W / 2; });
        function side(pts) { return poly3(pts.map(function (q) { return [-(z0 + q[0]), q[1]]; })); }
        function slab(f, x, w, q0, q1, y0, y1) { return edgewise(prism(f, [-(z0 + q1) - 1, y0 - 1], [-(z0 + q0) + 1, y1 + 1], -w / 2, w / 2, { cell: cell, low: 0.4, high: 0.4 }), x); }
        // walls between the lanes, as deep as the deeper lane beside them
        var walls = [];
        for (i = 0; i <= lanes.length; i++) {
          var A = lanes[i - 1] || lanes[i], B = lanes[i] || A, w = Math.max(A.w, B.w), e = Math.max(A.edge, B.edge), yk = Math.max(A.top + A.r, B.top + B.r), x = i < lanes.length ? B.x - B.wide / 2 - t / 2 : A.x + A.wide / 2 + t / 2;
          walls.push(slab(side([[-1, 0], [e, 0], [e, yk], [w + 2.6, yk + (e - w - 2.6) * 1.1], [w + 2.6, H], [-1, H]]), x, t, -1, e, 0, H));
        }
        M.add('body', 'main', body, walls);
        // the back wall, with the crest and the screw holes above the lanes
        var hc = p.crest ? p.crestH : wall ? 20 : 0, crest = crestOf(p.crest, W / 2, p.crestH), back = at2(box2(W / 2, (H + 8) / 2, 1), 0, (H - 8) / 2), band = wall ? at2(box2(W / 2, 12, 4), 0, H + 8) : function () { return 9; }, holes = wall ? union2([-1, 1].map(function (s) { return at2(teardrop(p.screw / 2 + 0.3), s * Math.max(W / 2 - 12, 9), H + 9); })) : function () { return 9; };
        var f = function (u, v) { return Math.max(Math.min(back(u, v), Math.max(crest(u, v - H), H - 3 - v), band(u, v)), -v); };
        M.add('back', 'main', body, shift(upright(prism(function (u, v) { return Math.max(f(u, v), -holes(u, v)); }, [-W / 2, 0], [W / 2, H + Math.max(hc, 20) + 2], -1.6, 1.6, { cell: cell, low: 0.5, high: 0.5 })), [0, 0, z0 - tb + 1.6]));
        if (back2) M.add('back', 'main', body, shift(upright(prism(function (u, v) { return Math.max(back(u, v), v - H + 1, -v); }, [-W / 2, 0], [W / 2, H], -back2 / 2 - 0.4, back2 / 2, { cell: cell, low: 0, high: 0.4 })), [0, 0, z0 - back2 / 2])); // the crest stands back, so its letters are not in the way of a battery
        var face = z0 - back2, sign = signOn({});
        if (p.sign && hc > 14) { sign = signOn({ kind: p.sign, text: readName(p), font: p.font, h: p.signH, room: [W * (p.crest === 6 || p.crest === 1 ? 0.7 : p.crest === 3 ? 0.5 : 0.86) - (wall ? 24 : 0), (p.crest === 8 || p.crest === 7 ? 0.5 : p.crest === 6 ? 0.45 : 0.66) * hc + 5], at: [0, H + hc * (p.crest === 8 ? 0.2 : p.crest === 6 ? 0.24 : wall && !p.crest ? 0.4 : 0.34) + 2, face], draft: draft }); M.add('plate', 'main', trim, sign.plate).add('text', 'main', p.sign < 5 ? body : trim, sign.text); }
        if (!sign.w && (p.crest === 3 || p.crest === 2)) { var bs = p.crest === 3 ? p.crestH * 0.36 : p.crestH * 0.26, bolt = SIGNS.Bolt || SIGNS.Star; M.add('crest', 'main', trim, shift(upright(prism(function (u, v) { return bolt(u / bs, v / bs) * bs; }, [-bs, -bs * 1.05], [bs, bs * 1.05], -0.8, 1, { cell: draft ? 0.5 : 0.3, low: 0, high: 1 })), [0, H + p.crestH * (p.crest === 3 ? 0.5 : 0.38), face])); }
        if (!sign.w && (p.crest === 4 || p.crest === 5)) M.add('crest', 'main', trim, [-1, 1].map(function (s) { return shift(upright(prism(p.crest === 4 ? disc2(p.crestH * 0.07 + 0.6) : box2(p.crestH * 0.11, p.crestH * 0.11, 1), [-8, -8], [8, 8], -0.8, 1, { cell: 0.3, low: 0, high: 1 })), [s * W * (p.crest === 4 ? 0.16 : 0.2), H + p.crestH * 0.42, face]); }));
        // patterned side panels
        if (p.skin) { var pd = lanes[0].w + 2.2, Oa = rounded(rect(3, 10), 1, 1); [[lanes[0], -1], [lanes[lanes.length - 1], 1]].forEach(function (q) { var dq = q[0].w + 2.4 + tb, O = moved(rounded(rect(3, dq), 1.2, draft ? 1.6 : 0.7), q[1] * Math.max(W / 2 - 1, W / 2 - t + 1.9), -(z0 - tb + dq / 2)); M.add('panel', 'main', trim, shell({ O: O, H: H - 0.6, skin: p.skin, deep: deep, size: p.size, draft: draft, calm: function (i) { return Math.abs(O.N[i][0]) > 0.9 && O.N[i][0] * q[1] > 0 ? 1 : 0; } })); }); }
        lanes.forEach(function (g, i) {
          // ramp and lips; the middle stays low, for a fingertip
          var pocket = side([[-0.4, 0], [g.edge - 0.4, 0], [g.edge - 0.4, g.low], [g.lip, g.low], [-0.4, g.low + g.tan * (g.lip + 0.4)]]);
          M.add('ramp', 'main', inner, slab(pocket, g.x, g.wide + 0.8, -0.4, g.edge, 0, g.low + 9));
          var lw = g.wide * 0.3, lipf = side([[g.lip, g.low - 1.5], [g.edge - 0.4, g.low - 1.5], [g.edge - 0.4, g.top - 0.6], [g.edge - 1, g.top], [g.lip, g.top]]);
          M.add('ramp', 'main', inner, [-1, 1].map(function (s) { return edgewise(prism(lipf, [-(z0 + g.edge) - 1, 0], [-(z0 + g.lip) + 1, g.top + 1], -lw / 2 - 0.2, lw / 2 + 0.2, { cell: draft ? 0.5 : 0.25, low: 0, high: 0 }), g.x + s * (g.wide / 2 - lw / 2 + 0.2)); }));
          // front strips: they hold the ends of the batteries, the middle stays open to see how many are left
          M.add('strips', 'main', trim, [-1, 1].map(function (s) {
            var a = g.wide / 2, st = poly3([[s * (a + t * 0.45), g.yS - ARCH * t * 0.45], [s * (a - g.strip), g.yS + ARCH * g.strip], [s * (a - g.strip), H - 3], [s * (a - g.strip + 3), H], [s * (a + t * 0.45), H]]);
            return shift(upright(prism(st, [-a - t, g.yS - t * 2], [a + t, H + 1], -1.2, 1.2, { cell: draft ? 0.6 : 0.3, low: 0, high: 0.6 })), [g.x, 0, z0 + g.w + 1.2]);
          }));
          if (p.labels) { var lh = Math.min(g.low - 4.5, 10), wd = words(g.name, p.font, lh, g.wide - 4); if (wd && lh > 3.5) M.add('label', 'main', trim, shift(upright(prism(wd.f, [-wd.w / 2, -lh * 0.7], [wd.w / 2, lh * 0.8], -0.6, 0.9, { cell: draft ? 0.5 : 0.25, low: 0, high: 0.4 })), [g.x, g.low / 2 + 1, z0 + g.edge - 0.4])); }
          // ---- the batteries ---- as they settle: the first in the pocket, the others from wall to wall
          var n = 2, y = g.y2, q = g.q2, pos = [[g.q1, g.y1], [g.q2, g.y2]], dy = Math.sqrt(g.d * g.d - 4 * g.cl * g.cl);
          while (y + dy + g.r < H + g.r * 0.2) { y += dy; q = q === g.q2 ? g.w - g.r : g.q2; pos.push([q, y]); n++; }
          pos.forEach(function (c, k) {
            var tr = merge([shift(can(g.r - 0.06, g.l - 1.6, 0.6), [-g.l / 2, 0, 0], 0, 0, -90), shift(can(g.r * 0.36, 1.7, 0.3), [g.l / 2 - 1.7, 0, 0], 0, 0, -90)]);
            var ramp = g.low + g.tan * (g.lip - g.q2) + g.r / g.cos, lift = g.top - (c[1] - g.r) + 0.6;
            things.push(thing(g.name + (k ? '' : ' first'), COLORS[g.cell[4]][1], shift(tr, [g.x, c[1] + 0.07, z0 + c[0] + (k ? (c[0] === g.q2 ? 0.05 : -0.05) : -0.04)]), k === 0 ? [[0, lift, 0], [0, 0, g.d + 30]] : k === 1 ? [[0, ramp - c[1] + 0.05, 0], [0, g.y1 - ramp, g.q1 - g.q2 - 0.1]] : [0, H - c[1] + 30, 0], { g: g.cell[3] }));
          });
          var ck = laneCheck(g, n); g.n = n;
          checks.push([g.name + ' lane holds the next battery', ck.hold < 2.6, 'moves ' + ck.hold.toFixed(1) + ' mm before the strips stop it'], [g.name + ' stack does not push the first one out', ck.ramp > 0.2, ck.ramp.toFixed(2) + ' battery weights on the ramp']);
        });
        // the foot reaches far enough for the loaded dispenser to lean 10 degrees
        if (!wall) { var half = Math.max((front + tb) / 2 + p.foot, (H * 0.5 + hc * 0.2) * Math.tan(12 / 360 * TAU) + 3), fo = rounded(rect(W + Math.max(6, p.foot), half * 2), 6, 1.5); M.add('foot', 'main', trim, loft([fo.push(0, -0.6), fo.push(0.6, 0), fo.push(2.2, 0), fo.push(3.2, -1)])); }
        M.L.fixed = wall; M.L.things = things; M.L.checks = checks; M.L.count = lanes.map(function (g) { return g.n; });
        return M;
      }
//#page
      function has(n) { return function (p) { return p.lanes > n; }; }
      window.MM_GENERATOR = organizePage({
        build: buildBatteries, code: 'MM-111', category: 'HOME // DRAWER and WORKSHOP', title: 'Battery Dispenser', fileName: 'Battery_Dispenser', minFrame: 170, tilt: 14, view: [26, 16], name: 'POWER', noRim: true, start: { signH: 14 }, hint: 'Tap the dispenser to make it hop',
        partNames: { body: 'Walls', back: 'Back', ramp: 'Ramps and lips', strips: 'Front strips', label: 'Lane labels', panel: 'Side panels', crest: 'Crest detail', foot: 'Foot', plate: 'Name plate', text: 'Name' },
        parameters: [
          slider('Lanes', 'lanes', 'Lanes', '', 1, 4, 1, 2), choice('Lanes', 'b0', 'First lane', CELL_NAMES, 0), choice('Lanes', 'b1', 'Second lane', CELL_NAMES, 1, { showIf: has(1) }), choice('Lanes', 'b2', 'Third lane', CELL_NAMES, 0, { showIf: has(2) }), choice('Lanes', 'b3', 'Fourth lane', CELL_NAMES, 1, { showIf: has(3) }),
          slider('Size', 'hgt', 'Height of the stack', ' mm', 60, 230, 1, 130), slider('Size', 'wall', 'Wall thickness', ' mm', 2, 5, 0.2, 2.8), slider('Size', 'front', 'Height of the front', ' mm', 3, 20, 0.5, 12), slider('Size', 'shelf', 'Shelf in front of the lip', ' mm', 3, 14, 0.5, 5),
          choice('Top', 'crest', 'Crest', CRESTS, 1), slider('Top', 'crestH', 'Crest height', ' mm', 18, 60, 1, 32, { showIf: function (p) { return p.crest > 0; } }), choice('Top', 'stand', 'Stand or wall', STANDS, 0), slider('Top', 'screw', 'Screw size', ' mm', 3, 5, 0.5, 4, { showIf: function (p) { return p.stand === 1; } }), slider('Top', 'foot', 'Foot sticks out', ' mm', 0, 30, 1, 4, { showIf: function (p) { return p.stand === 0; } }), choice('Top', 'labels', 'Lane labels', ['Off', 'On'], 1),
          slider('Fit', 'clear', 'Room around the batteries', ' mm', 0.3, 0.8, 0.05, 0.5), slider('Fit', 'lip', 'Lip height', ' mm', 3, 4.5, 0.1, 3.6)
        ],
        looks: [
          look('Scandi duo', 0, { crest: 1, sign: 5 }), look('Terracotta trio', 1, { lanes: 3, b2: 4, crest: 6 }), look('Midnight power', 2, { lanes: 2, crest: 3, crestH: 44 }), look('Garden shed', 3, { lanes: 3, b0: 0, b1: 1, b2: 2, crest: 6, sign: 5, crestH: 46 }), look('Candy cloud', 4, { crest: 7, crestH: 38 }), look('Gamer cell', 5, { lanes: 1, b0: 0, crest: 5, hgt: 150 }),
          look('Rattan pantry', 6, { lanes: 4, crest: 0, hgt: 110 }), look('Honey crown', 7, { crest: 8 }), look('Lilac cat', 8, { crest: 4 }), look('Seaside wall rack', 9, { stand: 1, lanes: 3, crest: 0, sign: 1, signH: 10 }), look('Cabin big cells', 10, { lanes: 2, b0: 3, b1: 2, crest: 2, hgt: 150 }), look('Mermaid flashlight', 11, { lanes: 2, b0: 5, b1: 4, crest: 1, sign: 4 })
        ],
        cats: [
          { key: 'crest', label: 'Crest', items: CRESTS, with: { lanes: 2, hgt: 70, sign: 0 }, view: [0, 6] }, { key: 'stand', label: 'Stand or wall', items: STANDS, with: { lanes: 1, hgt: 80, crest: 0 }, view: [30, 14] }, { key: 'b0', label: 'First lane', items: CELL_NAMES, with: { lanes: 1, hgt: 80, crest: 0 }, view: [16, 14] },
          { key: 'b1', label: 'Second lane', items: CELL_NAMES, with: { lanes: 2, hgt: 80, crest: 0 }, view: [16, 14], show: has(1) }, { key: 'b2', label: 'Third lane', items: CELL_NAMES, with: { lanes: 3, hgt: 80, crest: 0 }, view: [16, 14], show: has(2) }, { key: 'b3', label: 'Fourth lane', items: CELL_NAMES, with: { lanes: 4, hgt: 80, crest: 0 }, view: [16, 14], show: has(3) }
        ],
        flat: { lanes: 1, hgt: 80, crest: 0 }, signOn: { crest: 2, crestH: 40, lanes: 2 }
      });
