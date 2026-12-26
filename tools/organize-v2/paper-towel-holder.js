      // =======================================================================
      // Paper Towel Holder (source: tools/organize-v2/paper-towel-holder.js): a base or an arm with a thread, a rod in screw-together pieces and a top to choose.
      // =======================================================================
      var KINDS = ['Countertop stand', 'Wall or cabinet arm'], WEIGHTS = ['Fill it with sand', 'Solid'], RODS = ['Smooth', 'Fluted', 'Ripples', 'Rope', 'Bamboo', 'Beads', 'Facets', 'Honeycomb', 'Scales', 'Raindrops'];
      var TOPS = ['Flat cap', 'Ball', 'Cone', 'Acorn', 'Onion dome', 'Beehive', 'Pineapple', 'Tulip', 'Heart', 'Flame', 'Cat', 'Star'], PLATEFUL = ['Everything', 'Base only', 'Cover only', 'Rod and top'];
      var PITCH = 4, TOOTH = 1.3, STUD = 14; // the thread: 45 degree flanks, so both halves print standing up
      function rodSkin(k, s, y, L, H) {
        if (k === 1) return skinOf(1, s, y, L, H, 1.1);
        if (k === 2) return skinOf(3, s, y, L, H, 1);
        if (k === 3) return skinOf(8, s, y, L, H, 1.3);
        if (k === 4) { var h = H / Math.max(1, Math.round(H / 42)), q = Math.min(y % h, h - y % h); return q < 2.2 ? 1 : 0.42 + 0.3 * Math.pow(Math.abs((y % h) / h - 0.5) * 2, 3); }
        if (k === 5) { h = H / Math.max(1, Math.round(H / 19)); return Math.sqrt(Math.max(0, 1 - Math.pow(((y % h) / h - 0.5) * 2, 2) * 0.96)); }
        if (k === 6) return skinOf(7, s, y, L, H, 0.75);
        if (k === 7) return skinOf(5, s, y, L, H, 0.8);
        if (k === 8) return skinOf(10, s, y, L, H, 0.9);
        if (k === 9) return skinOf(13, s, y, L, H, 0.8);
        return 1;
      }
      function topShape(k, R, m) { // the profile of a round top above its 15 mm collar: [radius, y]
        var c = 15, d = m - R;
        return k === 0 ? [[R, c], [m, c + d, 1], [m, c + d + 6, 1], [m - 2.5, c + d + 8.5, 1], [0.5, c + d + 9]] : k === 1 ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (i) { var a = lerp(-Math.acos(Math.min(1, R * 0.96 / m)), TAU / 4, i / 10); return [Math.max(0.4, m * Math.cos(a)), c + m * Math.sin(Math.acos(Math.min(1, R * 0.96 / m))) + m * Math.sin(a)]; })
          : k === 2 ? [[R, c], [m, c + d, 1], [m * 0.94, c + d + 2.5, 1], [1.5, c + d + 40, 1], [0.4, c + d + 40.6]] : k === 3 ? [[R, c], [R + d * 0.7, c + d * 0.9], [m - 1.6, c + 15, 1], [m, c + 16.6, 1], [m, c + 19], [m * 0.8, c + 26], [m * 0.35, c + 30], [2.6, c + 31, 1], [2.2, c + 38, 1], [0.4, c + 38.6]]
          : k === 4 ? [[R * 0.98, c], [m * 0.93, c + 7], [m, c + 13], [m * 0.8, c + 22], [m * 0.36, c + 31], [2, c + 40], [0.4, c + 46]] : k === 5 ? [[R, c], [m, c + 9], [m * 0.96, c + 18], [m * 0.7, c + 29], [m * 0.3, c + 35], [0.4, c + 36.5]]
          : k === 6 ? [[R, c], [m, c + 10], [m * 0.98, c + 22], [m * 0.66, c + 34], [4, c + 38, 1], [4, c + 39, 1], [0.4, c + 39.5]] : [[R * 0.9, c], [m * 0.9, c + 9], [m, c + 18], [m * 0.86, c + 30, 1], [m * 0.6, c + 30.5, 1], [m * 0.5, c + 24, 1], [0.4, c + 21.5]];
      }
      function buildTowels(p, draft) {
        var M = new Model(), step = draft ? 1.8 : 0.8, body = tint(p.cBody, C.chalk), trim = tint(p.cTrim, C.oak), inner = tint(p.cIn, C.oat), things = [], checks = [], stand = p.kind === 0;
        var R = Math.min(p.rodD, p.core - 4) / 2, deep = p.rod ? p.rodDeep : 0, R0 = R - deep, top = p.core / 2 - 1.5, r = Math.min(R0 - 2.8 - TOOTH, 10), gap = p.gap, Q = soft([[0, 0]], R0, draft ? 1.6 : 0.8, 0.2), Y, i;
        function stud(y0, at) { return threadUp(Q, r, PITCH, TOOTH, y0, at + STUD, at); }
        function hole(y0) { return threadHole(Q, r, PITCH, TOOTH, y0, y0 + STUD + 0.6, gap, y0).reverse(); }
        var B = stand ? p.across : 0, w = 3.2, tc = 4.2, H = stand ? p.hgt : p.armT, bd = p.skin && stand ? p.deep : 0;
        Y = H; // where the rod starts
        if (stand) {
          var O = shapeOf(p.shape, B, B * p.ratio / 100, p.corner, step), I = O.inset(w), fill = p.heavy === 0, sign = null, zf = B * p.ratio / 200;
          var flat = [0, 3, 4, 5].indexOf(p.shape) >= 0, face0 = p.shape === 0 ? B - 2 * p.corner : p.shape === 4 ? B * 0.5 : p.shape === 3 ? Math.max(0, B - 2 * zf) : B - Math.min(B, 2 * zf) * 0.58;
          if (flat && p.sign) sign = signOn({ kind: p.sign, text: readName(p), font: p.font, h: p.signH, room: [face0, H - 1 - (p.rim ? 4 : 0)], at: [0, H / 2 - (p.rim ? 1.5 : 0), zf], draft: draft });
          var calm = function (i, y) { var P = O.P[i]; return sign && sign.w && -P[1] > zf - 1 ? smooth(0, 1.2, Math.max(Math.abs(P[0]) - sign.w / 2 - (p.sign === 4 ? 6 : 0), Math.abs(y - H / 2) - sign.h / 2)) : 1; };
          M.add('base', 'base', body, shell({ O: O, H: H, skin: p.skin, deep: bd, size: p.size, calm: calm, draft: draft, pockets: fill ? [{ rings: [I.push(H, 0.4), I.push(H - 0.4, 0), I.push(H - tc, 0), I.push(H - tc, -2.4), I.push(H - tc - 2.4, 0), I.push(2.4, 0)] }] : null }));
          if (p.rim) M.add('rim', 'base', trim, rimOf(p.rim, O, H, bd, w));
          if (p.foot) M.add('foot', 'base', trim, plinth(O, 5, bd));
          if (sign) M.add('plate', 'base', trim, sign.plate).add('text', 'base', p.sign < 5 ? body : trim, sign.text);
          var yS = fill ? H - tc : H; // the cover lies on this shoulder and the rod clamps it down
          M.add('post', 'base', body, loft([Q.push(fill ? 1 : H - 3, 0), Q.push(yS, 0)].concat(stud(yS, H))));
          if (fill) {
            var K = I.inset(0.35), h0 = soft([[0, 0]], r + TOOTH + 0.35, 1);
            M.add('cover', 'cover', inner, block([K.push(H - tc, -0.4), K.push(H - tc + 0.4, 0), K.push(H - 0.8, 0), K.push(H, -0.8)], [{ rings: [h0.push(H, 0), h0.push(H - tc, 0)], through: true }]));
            var sand = 0; I.P.forEach(function (a, i) { var b = I.P[(i + 1) % I.P.length]; sand += (a[0] * b[1] - b[0] * a[1]) / 2; }); sand = Math.max(0, (sand - Math.PI * R0 * R0) * (H - tc - 5)) * 1.5e-3; M.L.mass = [{ w: sand, c: [0, (H - tc) / 2, 0] }];
          }
          M.L.hold = [['rod0', 'base', [0, 2, 0]]];
        } else { // the arm lies on the bed with its thread up; the plate that is screwed to the wall or the cabinet stands on its end
          var Dw = p.rollD / 2 + p.space + p.plateT, pw = p.plateW, hp = p.plateH, Rr = Math.max(R + 7, 22), tp = p.plateT, g = Math.min(p.space + 3, 16);
          var arm = function (u, v) { return Math.max(Math.min(rod2([0, 0], [0, Dw + 4], Rr, pw / 2)(u, v), box2(pw / 2, tp + g + 4, 3)(u, v - Dw)), v - Dw); }, eye = at2(gem2(p.eye, Math.min(Dw * 0.22, pw * 0.26)), 0, Dw * 0.6);
          M.add('base', 'base', body, prism(p.eye ? cut2(arm, eye) : arm, [-Math.max(Rr, pw / 2) - 1, -Rr - 1], [Math.max(Rr, pw / 2) + 1, Dw + 1], 0, H, { cell: draft ? 1 : 0.5, low: 0.6, high: 0.8 }));
          var plate = box2(pw / 2, (hp + 8) / 2, 7), ns = p.screws, holes = [], x0 = pw / 2 - 10, ya = H + 16, yb = hp - 10;
          (ns === 0 ? [[0, ya], [0, yb]] : ns === 1 ? [[-x0, yb], [x0, yb], [0, ya]] : [[-x0, yb], [x0, yb], [-x0, ya], [x0, ya]]).forEach(function (q) { holes.push(at2(teardrop(p.screw / 2 + 0.3), q[0], q[1])); });
          var hs = function (u, v) { var m = 9; holes.forEach(function (f) { m = Math.min(m, f(u, v)); }); return m; };
          M.add('wall', 'base', body, shift(upright(prism(function (u, v) { return Math.max(plate(u, v - hp / 2 + 4), -hs(u, v), -v); }, [-pw / 2, -1], [pw / 2, hp], -tp / 2, tp / 2, { cell: draft ? 0.9 : 0.45, low: 0.5, high: 0.8 })), [0, 0, -Dw + tp / 2]));
          var gus = poly2([[Dw - tp + 1, H - 1], [Dw - tp + 1, H + Math.min(hp - H - 10, g * 1.6)], [Dw - tp, H + Math.min(hp - H - 10, g * 1.6)], [Dw - tp - g, H], [Dw - tp - g, H - 1]].reverse()), gw = edgewise(prism(gus, [Dw - tp - g - 1, H - 2], [Dw, H + g * 2], -2, 2, { cell: draft ? 0.8 : 0.4, low: 0.5, high: 0.5 }));
          M.add('ribs', 'base', trim, [shift(gw, [pw / 2 - 3.2, 0, 0]), shift(gw, [3.2 - pw / 2, 0, 0])]);
          M.add('post', 'base', body, loft([Q.push(H - 3, 0), Q.push(H, 0)].concat(stud(H, H))));
          var kg = Math.PI * (p.rollD * p.rollD - 1600) / 4 * p.rollH * 0.2e-6, N = kg * 9.8 + 15, sigma = N * p.rollH / 2 / (Math.PI * Math.pow(r, 3) / 4), sigmaW = N * p.rollH / 2 / (pw * tp * tp / 6);
          checks.push(['thread of the arm', sigma < 16, sigma.toFixed(1) + ' MPa with the roll and a 15 N pull (PLA holds about 30 across its layers)'], ['foot of the plate', sigmaW < 16, sigmaW.toFixed(1) + ' MPa']);
          M.L.fixed = true; M.L.hold = [['rod0', 'base', [0, 2, 0]]];
        }
        // ---- The rod ---- in pieces no longer than asked for
        var L = p.rollH + 6, n = Math.max(1, Math.ceil(L / (p.piece - STUD))), len = L / n, bones = [];
        for (i = 0; i < n; i++) {
          (function (y0, y1, bone) {
            var rings = hole(y0).concat([Q.push(y0, -0.5)], wallRings(Q, y0 + 0.5, y1 - 0.5, draft ? 1.4 : 0.7, function (j, y) { return deep * rodSkin(p.rod, Q.S[j], y - y0, Q.L, len) * smooth(0, 1.2, y - y0 - 0.5) * smooth(0, 1.6, y1 - 0.5 - y); }), [Q.push(y1, -0.5)], stud(y1, y1));
            M.add(i % 2 && p.twoTone ? 'rod2' : 'rod', bone, i % 2 && p.twoTone ? inner : trim, loft(rings)); bones.push(bone);
            if (i) M.L.hold.push([bone, 'rod' + (i - 1), [0, 2, 0]]);
          })(Y + i * len + i * 0.02, Y + (i + 1) * len + i * 0.02, 'rod' + i); // the pieces stand a hair apart, so their ends do not share edges
        }
        // ---- The top ---- never wider than the core, so the roll slips over it
        var yt = Y + L + n * 0.02, tr = hole(yt).concat([Q.push(yt, -0.5), Q.push(yt + 0.5, 0)]);
        if (p.top < 8) {
          curve(topShape(p.top, R0, top), draft ? 1.6 : 0.8).forEach(function (q) {
            tr.push(Q.push(p.top === 7 ? function (u, v, i) { return yt + q[1] - (q[1] > 33 ? 7 * Math.pow(Math.abs(Math.sin(1.5 * Math.atan2(v, u))), 1.5) * smooth(33, 42, q[1]) : 0); } : yt + q[1], function (i) {
              var f = 1, a = Q.S[i], h = q[1] - 15, e = smooth(1, 4, h) * smooth(R0 * 0.35, R0 * 0.8, q[0]);
              var add = p.top === 5 ? 1.1 * skinOf(3, a, h, Q.L, 36, 0.8) * e : p.top === 6 ? 1.3 * skinOf(4, a, h, Q.L, 36, 0.62) * e : p.top === 3 && h > 1 && h < 17 ? 0.7 * skinOf(10, a, h, Q.L, 36, 0.45) * e : 0;
              return Math.min(q[0], q[0] - (add ? 1 : 0) + add) * f - R0;
            }));
          });
          if (p.top === 6) M.add('leaves', 'top', inner, [0, 1, 2, 3, 4].map(function (k) { return shift(edgewise(prism(poly2([[-1, 0], [4, 0], [7.5, 9], [4.4, 7.6], [2.6, 15], [0.6, 8], [-1, 8]]), [-2, -1], [9, 17], -1.6, 1.6, { cell: draft ? 0.8 : 0.4, low: 0.5, high: 0.5 })), [0, yt + 51, 0], 0, k * 72, 0); }));
        } else {
          var hh = STUD + r + gap + 1.6, s = top * 0.98; tr.push(Q.push(yt + hh + 1, 0), Q.push(yt + hh + 2, -1)); // the collar covers the pointed end of the thread hole
          var f = p.top === 8 ? function (u, v) { return heart2(s)(u, v * 0.84 - s * 0.86); } : p.top === 9 ? at2(sign2('Flame', s * 1.25), 0, s * 1.15) : p.top === 10 ? union2([at2(disc2(s * 0.92), 0, s * 0.72), at2(poly2([[-s * 0.9, s * 0.95], [-s * 0.05, s * 1.4], [-s * 0.72, s * 2.05]].reverse()), 0, 0), at2(poly2([[s * 0.9, s * 0.95], [s * 0.72, s * 2.05], [s * 0.05, s * 1.4]].reverse()), 0, 0)]) : union2([at2(star5b(s * 1.05), 0, s * 0.95), poly2([[-R0 * 0.6, -1], [R0 * 0.6, -1], [s * 0.66, s * 0.62], [-s * 0.66, s * 0.62]])]);
          var th = Math.min(R0 * 0.62, 7);
          M.add('shape', 'top', body, shift(upright(prism(function (u, v) { return Math.max(f(u, v), -v); }, [-s * 1.3, -1], [s * 1.3, s * 2.9], -th, th, { cell: draft ? 0.8 : 0.4, low: 1.4, high: 1.4 })), [0, yt + hh, 0]));
          if (p.top === 10) M.add('leaves', 'top', inner, [[-0.34, 0.86, 0.11], [0.34, 0.86, 0.11], [0, 0.6, 0.09]].map(function (q) { return shift(upright(prism(disc2(q[2] * s + 0.6), [-4, -4], [4, 4], th - 0.8, th + 0.8, { cell: 0.3, low: 0, high: 0.8 })), [q[0] * s, yt + hh + q[1] * s, 0]); }));
        }
        M.add('top', 'top', trim, loft(tr)); M.L.hold.push(['top', bones[n - 1], [0, 2, 0]]);
        function sign2(k, q) { var g = SIGNS[k]; return function (u, v) { return g(u / q, v / q) * q; }; }
        function star5b(q) { var V = []; for (var i = 0; i < 10; i++) { var e = i % 2 ? q * 0.5 : q * 0.92; V.push([e * Math.cos(i / 10 * TAU + TAU / 4), e * Math.sin(i / 10 * TAU + TAU / 4)]); } var g = poly2(V); return function (u, v) { return g(u, v) - q * 0.08; }; }
        // ---- The roll ----
        var o = soft([[0, 0]], p.rollD / 2, 4), h1 = soft([[0, 0]], p.core / 2, 2), lift = p.rollH + 100;
        things.push(thing('Roll', '#fbfaf6', shift(block([o.push(0, -1.5), o.push(1.5, 0), o.push(p.rollH - 1.5, 0), o.push(p.rollH, -1.5)], [{ rings: [h1.push(p.rollH, 0), h1.push(0, 0)], through: true }]), [0, Y + 0.6, 0]), [0, lift, 0], { g: Math.PI * (p.rollD * p.rollD - p.core * p.core) / 4 * p.rollH * 0.2e-3, glass: 0.32 }));
        M.L.things = things; M.L.checks = checks; M.L.parts = true;
        plateUp(M, {}, [null, ['base'], ['cover'], bones.concat(['top'])][stand && p.heavy === 0 || p.plateful !== 2 ? p.plateful : 0]);
        return M;
      }
      function gem2(k, q) { return k === 1 ? heart2(q) : k === 2 ? disc2(q) : k === 3 ? function (u, v) { return (Math.abs(u) + Math.abs(v)) * Math.SQRT1_2 - q * 0.75; } : disc2(0.01); }
//#page
      function isStand(p) { return p.kind === 0; }
      function isArm(p) { return p.kind === 1; }
      window.MM_GENERATOR = organizePage({
        build: buildTowels, code: 'MM-104', category: 'HOME // KITCHEN', title: 'Paper Towel Holder', fileName: 'Paper_Towel_Holder', minFrame: 260, tilt: 14, view: [24, 16], name: 'KITCHEN', plate: true, table: 1.3, start: { rim: 1, deep: 1, sign: 0, signH: 11 }, hint: 'Tap a piece to make it hop',
        partNames: { base: 'Base', post: 'Thread', cover: 'Cover', rim: 'Rim', foot: 'Foot ring', rod: 'Rod', rod2: 'Rod, every second piece', top: 'Top', shape: 'Top figure', leaves: 'Top details', wall: 'Wall plate', ribs: 'Ribs', plate: 'Name plate', text: 'Name' },
        parameters: [
          choice('Holder', 'kind', 'Holder', KINDS, 0), slider('Roll', 'rollD', 'Roll width', ' mm', 90, 170, 1, 125), slider('Roll', 'rollH', 'Roll height', ' mm', 90, 300, 1, 280), slider('Roll', 'core', 'Hole in the roll', ' mm', 34, 50, 1, 40),
          choice('Rod', 'rod', 'Rod surface', RODS, 0), slider('Rod', 'rodD', 'Rod thickness', ' mm', 26, 40, 1, 32), slider('Rod', 'rodDeep', 'Pattern depth on the rod', ' mm', 0.4, 2.4, 0.1, 1.2, { showIf: function (p) { return p.rod > 0; } }), slider('Rod', 'piece', 'Longest rod piece', ' mm', 90, 250, 1, 170), choice('Rod', 'twoTone', 'Second color', ['One color', 'Every other piece'], 0), choice('Rod', 'top', 'Top', TOPS, 1),
          choice('Base', 'heavy', 'Weight', WEIGHTS, 0, { showIf: isStand }), choice('Base', 'shape', 'Base shape', SHAPES, 2, { showIf: isStand }), slider('Base', 'across', 'Base width', ' mm', 120, 220, 1, 160, { showIf: isStand }), slider('Base', 'ratio', 'Base depth', '%', 75, 100, 1, 100, { showIf: isStand }), slider('Base', 'hgt', 'Base height', ' mm', 16, 60, 1, 28, { showIf: isStand }), slider('Base', 'corner', 'Corner roundness', ' mm', 2, 40, 1, 14, { showIf: isStand }), choice('Base', 'foot', 'Foot ring', ['None', 'Colored'], 0, { showIf: isStand }),
          slider('Arm', 'space', 'Space behind the roll', ' mm', 6, 40, 1, 12, { showIf: isArm }), slider('Arm', 'armT', 'Arm thickness', ' mm', 8, 16, 0.5, 10, { showIf: isArm }), slider('Arm', 'plateW', 'Wall plate width', ' mm', 50, 110, 1, 72, { showIf: isArm }), slider('Arm', 'plateH', 'Wall plate height', ' mm', 50, 110, 1, 66, { showIf: isArm }), slider('Arm', 'plateT', 'Wall plate thickness', ' mm', 6, 12, 0.5, 8, { showIf: isArm }), choice('Arm', 'screws', 'Screws', ['Two', 'Three', 'Four'], 1, { showIf: isArm }), slider('Arm', 'screw', 'Screw size', ' mm', 3, 6, 0.5, 4.5, { showIf: isArm }), choice('Arm', 'eye', 'Cut-out', ['None', 'Heart', 'Circle', 'Diamond'], 0, { showIf: isArm }),
          slider('Print', 'gap', 'Thread clearance', ' mm', 0.2, 0.6, 0.05, 0.3), choice('Print', 'plateful', 'What to print (see the Print tab)', PLATEFUL, 0)
        ],
        looks: [
          look('Scandi classic', 0, { top: 1 }), look('Terracotta column', 1, { shape: 1, rod: 1, top: 0, across: 150 }), look('Midnight brass', 2, { shape: 5, rod: 0, top: 4, rim: 2, foot: 1 }), look('Garden tulip', 3, { shape: 2, rod: 9, top: 7, rim: 4 }), look('Candy rope', 4, { shape: 2, rod: 3, top: 8, rodDeep: 1.8 }), look('Cut gem', 5, { shape: 4, rod: 6, top: 2, rim: 2, rodDeep: 1.8, corner: 5 }),
          look('Rattan acorn', 6, { shape: 1, rod: 4, top: 3, rim: 4, rodDeep: 1.8 }), look('Honey pot', 7, { shape: 4, rod: 7, top: 5, corner: 8 }), look('Lilac beads', 8, { shape: 2, rod: 5, top: 9, rodDeep: 2.2, twoTone: 1 }), look('Seaside kitchen', 9, { shape: 0, rod: 2, top: 1, sign: 1, hgt: 34, corner: 12 }), look('Cabin cat', 10, { shape: 5, rod: 4, top: 10, foot: 1 }), look('Mermaid pineapple', 11, { shape: 2, rod: 8, top: 6, rim: 3 }),
          look('Wall arm', 0, { kind: 1, top: 0, eye: 0 }), look('Sweetheart arm', 4, { kind: 1, top: 8, rod: 1, eye: 1 }), look('Toilet roll tower', 9, { rollD: 112, rollH: 290, core: 42, across: 140, top: 11, shape: 2 }), look('Toilet roll arm', 5, { kind: 1, rollD: 112, rollH: 100, core: 42, top: 0, plateH: 56, rod: 0 })
        ],
        cats: [
          { key: 'kind', label: 'Holder', items: KINDS, with: { rollH: 110, top: 0 }, view: [30, 20] }, { key: 'shape', label: 'Base shape', items: SHAPES, with: { rollH: 90, top: 0 }, view: [0, 58], show: isStand }, { key: 'heavy', label: 'Weight', items: WEIGHTS, with: { rollH: 90, top: 0, kind: 0 }, view: [20, 30], show: isStand }, { key: 'foot', label: 'Foot ring', items: ['None', 'Colored'], with: { rollH: 90, top: 0, kind: 0 }, view: [20, 8], show: isStand }, { key: 'screws', label: 'Screws', items: ['Two', 'Three', 'Four'], with: { kind: 1, rollH: 90, top: 0 }, view: [40, 14], show: isArm }, { key: 'eye', label: 'Cut-out', items: ['None', 'Heart', 'Circle', 'Diamond'], with: { kind: 1, rollH: 90, top: 0 }, view: [150, 14], show: isArm }, { key: 'twoTone', label: 'Second color', items: ['One color', 'Every other piece'], with: { kind: 0, piece: 90, rollH: 260, across: 120 }, view: [10, 6] }, { key: 'rod', label: 'Rod surface', items: RODS, with: { rollH: 90, across: 120, hgt: 16, kind: 0, rodDeep: 1.8 }, view: [10, 8] }, { key: 'top', label: 'Top', items: TOPS, with: { rollH: 90, across: 120, hgt: 16, kind: 0 }, view: [16, 8] },
          { key: 'heavy', label: 'Weight', items: WEIGHTS, with: { rollH: 90, top: 0 }, view: [20, 46], show: isStand }, { key: 'eye', label: 'Cut-out', items: ['None', 'Heart', 'Circle', 'Diamond'], with: { rollH: 90 }, view: [0, 60], show: isArm }
        ],
        flat: { kind: 0, rollH: 90, top: 0, across: 130, hgt: 40, shape: 0 }, signOn: { hgt: 44, signH: 16 }
      });
