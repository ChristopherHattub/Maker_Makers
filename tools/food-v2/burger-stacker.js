      // =======================================================================
      // Burger Stacker (source: tools/food-v2/burger-stacker.js): burgers built from layers, in one piece or as a stacking toy with a peg,
      // with fries and a drink. In the toy every layer is flat underneath and has a hole that slides over the peg of the bottom bun.
      // =======================================================================
      var BUNS = ['Sesame', 'Brioche', 'Dark rye', 'Charcoal', 'Pink', 'Pretzel', 'Bear bun'], CHEESES = ['None', 'Melted cheddar', 'Swiss', 'Pink cheese'], GREENS = ['None', 'Lettuce', 'Big ruffles', 'Red cabbage'], WAYS = ['One piece', 'Stacking toy'], ASIDE = ['None', 'Fries', 'Drink', 'Fries and drink'];
      var BURGERS = [['Cheeseburger', 'pctg'], ['Double stack', 'pcpctg'], ['Garden', 'vctogk'], ['Crispy chicken', 'hkg'], ['Breakfast', 'pceb'], ['Fish fillet', 'fkgc'], ['Bacon tower', 'pcbpcbtg'], ['The works', 'pctogkeb'], ['Triple cheese', 'pcpcpc'], ['Plain', 'p']];
      var BURGER_NAMES = BURGERS.map(function (b) { return b[0]; });
      var BUN_COLORS = [C.golden, C.golden, C.cocoa, C.ink, C.pink, C.toast, C.toast];
      function smoothDisc(R, h, e, wob) { return function (x, y, z) { var a = Math.max(Math.hypot(x, z) - R - (wob ? wob(Math.atan2(z, x), y) : 0) + e, 0), b = Math.abs(y - h / 2) - h / 2 + e; b = Math.max(b, 0); return Math.sqrt(a * a + b * b) - e; }; }
      function buildBurger(p, draft) {
        var M = new Model(), R = p.size / 2, s = R / 36, cook = new Cook(M, draft, p.size * 1.15), toy = Math.round(p.way) === 1, bunK = Math.round(p.bun), order = BURGERS[Math.round(p.recipe)][1], bunC = tint(p.cBun, BUN_COLORS[bunK]), dark = (bunK === 3 && p.cBun < 0) || p.cBun === C.ink || p.cBun === C.nori;
        var area = R * 1.28, side = Math.round(p.side), lift = cook.plate(p.plate, area, p.cPlate), y = 0, bones = [], peg = Math.max(4, 5 * s), fit = 0.35, stack = [], i;
        function piece(name, color, key, f, lo, hi, o) { cook.add(name, bone, color, [R, toy, key].join(), toy && bone !== 'bottom' ? drilled(f) : f, lo, hi, o); }
        function drilled(f) { return function (x, yy, z) { return Math.max(f(x, yy, z), peg + fit - Math.hypot(x, z)); }; }
        function B(k, h, down) { return [[-R * k, -Math.min(down || 0, y - 1.03 * s), -R * k], [R * k, h, R * k]]; }
        var bone = 'bottom', hb = 9.5 * s * p.bunH, q;
        cook.at = [0, lift, 0];
        // bottom bun
        q = [[-R * 1.1, 0, -R * 1.1], [R * 1.1, hb + 1, R * 1.1]]; var heel = smoothDisc(R, hb, hb * 0.42);
        cook.add('bunBottom', bone, bunC, [R, hb, bunK].join(), heel, q[0], q[1]);
        bones.push([bone]); y = hb;
        var apart = toy ? 3.4 * s : 0, up = 0; // on screen the toy's layers float a little, so you can see how they go together
        function layer(n) { bone = 'layer' + n; up += apart; cook.at = [0, lift + y + up, 0]; bones.push([bone, [0, -y - up, 0]]); }
        function counted(ch, i) { return order.slice(0, i).split(ch).length - 1; }
        var under = toy ? 0 : 10.37 * s; // in one piece every layer gets a sloped underside where it sticks out over the one below
        function slices(name, color, key, g, y0, y1, e) { if (toy) cook.flat(name, bone, color, key, g, R * 1.28, y0, y1, e); else cook.add(name, bone, color, key, flatly(g, y0, y1, e), [-R * 1.28, -Math.min(under, y - 1.03 * s), -R * 1.28], [R * 1.28, y1 + 0.5, R * 1.28], { cell: Math.min(cook.cell, 0.6), prop: 0.6 }); }
        order.split('').forEach(function (ch, i) {
          layer(i); var h, f, k = i + ch;
          if (ch === 'p' || ch === 'v' || ch === 'h' || ch === 'f') { // the thing in the middle
            h = 7.4 * s * p.pattyT;
            var rp = R * p.pattyW * (ch === 'f' ? 1 : 1), bump = function (a, yy) { return 0.55 * s * Math.sin(a * 11 + yy * 0.9 + i) + 0.4 * s * Math.sin(a * 23 - yy * 1.3); }, crumbs = ch === 'h' || ch === 'f';
            f = ch === 'f' ? function (x, yy, z) { var a = Math.max(Math.hypot(Math.max(Math.abs(x) - R * 0.98 + 17 * s, 0), Math.max(Math.abs(z) - R * 0.92 + 17 * s, 0)) - 14.4 * s, 0), c = Math.max(Math.abs(yy - h / 2) - h / 2 + 2.4 * s, 0); return Math.sqrt(a * a + c * c) - 2.6 * s; } : smoothDisc(rp * (crumbs ? 1.04 : 1), h, 2.6 * s, crumbs ? function (a) { return R * 0.05 * Math.sin(a * 3 + 1) + 0.7 * s * Math.sin(a * 13); } : bump);
            var skin = f; f = function (x, yy, z) { var d = skin(x, yy, z); return d > 2 || d < -2 ? d : d - 0.45 * s * Math.sin(x * 1.1 / s + 2 * Math.sin(z * 0.8 / s)) * Math.sin(z * 1.2 / s + 1.7 * Math.sin(x * 0.7 / s)); };
            q = B(1.14, h + 1.5, under); piece('patty' + i, { p: tint(p.cPatty, C.cocoa), v: '#8fae4a', h: '#e8a54a', f: '#f0b85c' }[ch], [h, p.pattyW, ch, i].join(), f, q[0], q[1]);
            if (crumbs) { var cr = []; for (var c = 0; c < 60; c++) { var ca = c * GOLDEN, cy = h * (0.2 + 0.6 * ((c * 0.37) % 1)), cx = Math.sin(ca), cz = Math.cos(ca), cq = R * 1.5; for (var t = 0; t < 30; t++) { var e = f(cx * cq, cy, cz * cq); if (e < 0.02) break; cq -= Math.max(e * 0.7, 0.03); } cr.push(ell([cx * cq, cy, cz * cq], [0.9 * s, 0.75 * s, 0.9 * s])); } q = B(1.25, h); cook.add('crumbs' + i, bone, '#ffd07a', [h, ch, i, R].join(), herd(cr), q[0], q[1], { cell: 0.42, prop: 0 }); }
            y += h - 0.4 * s;
          } else if (ch === 'c') { // a square slice that melts over the edge
            var ck = Math.round(p.cheese); if (!ck) { bones.pop(); up -= apart; return; }
            h = 1.9 * s; var prev = order[i - 1], rad = prev === 'p' || prev === 'v' ? R * p.pattyW : R * 0.98, turn = counted('c', i) * 32 + 22, cs = Math.cos(turn * DEG), sn = Math.sin(turn * DEG), half = R * 0.86, melt = toy ? 0 : p.melt, cc = ck === 3 ? hex(C.pink) : ck === 2 ? '#fbe48c' : tint(p.cCheese, C.custard);
            f = function (x, yy, z) { // unrolled: what hangs down counts as further out
              var r = Math.hypot(x, z) || 1e-6, far = r > rad ? rad + Math.max(0, h * 0.5 - yy) + (r - rad) * 0.35 : r, u = x / r * far, v = z / r * far, a = Math.abs(u * cs + v * sn), b = Math.abs(v * cs - u * sn), sq = Math.hypot(Math.max(a - half + 2 * s, 0), Math.max(b - half + 2 * s, 0)) - 2 * s;
              if (!melt) return Math.max(Math.hypot(Math.max(Math.abs(x * cs + z * sn) - half + 2 * s, 0), Math.max(Math.abs(z * cs - x * sn) - half + 2 * s, 0)) - 2 * s, Math.abs(yy - h / 2) - h / 2);
              var shell = r > rad - 1.4 * s ? Math.abs(Math.hypot(Math.max(r - rad + 1.4 * s, 0), Math.max(yy + 1.4 * s, 0) * (yy > -1.4 * s ? 1 : 0)) - 1.4 * s - h / 2) - h / 2 : Math.abs(yy - h / 2) - h / 2;
              return Math.max(sq * 0.8, shell, -yy - 7.2 * s * p.pattyT * melt) - 0.1;
            };
            if (ck === 2) { var F2 = f; f = function (x, yy, z) { var d = F2(x, yy, z); if (d > 2) return d; for (var j = 0; j < 7; j++) { var ha = j * 0.9 + 0.3; d = Math.max(d, 2.3 * s - Math.hypot(x - Math.sin(ha) * half * 0.98, z - Math.cos(ha) * half * 0.98)); } return d; }; }
            q = B(1.3, h + 0.6, Math.max(under, melt ? 8 * s * p.pattyT : 0)); piece('cheese' + i, cc, [i, ck, melt, rad, p.pattyT].join(), f, q[0], q[1], { prop: toy ? 0 : 0.26, cell: Math.min(cook.cell, 0.5) });
            y += h - 0.25 * s;
          } else if (ch === 'g') { // lettuce: a disc whose rim ripples
            var gk = Math.round(p.greens); if (!gk) { bones.pop(); up -= apart; return; }
            var amp = (gk === 2 ? 2.6 : 1.6) * s, waves = gk === 2 ? 11 : 14, rg = R * (gk === 2 ? 1.1 : 1.06); h = 2.2 * s;
            f = function (x, yy, z) { var r = Math.hypot(x, z), a = Math.atan2(z, x), w = Math.pow(clamp(r / rg, 0, 1), 5), lift2 = w * amp * (toy ? 1 + Math.sin(a * waves + 0.8 * Math.sin(a * 3)) : Math.sin(a * waves + 0.8 * Math.sin(a * 3)) - 0.35); return Math.max(r - rg - 0.7 * s * Math.sin(a * 5 + 1), Math.abs(yy - h / 2 - lift2) - h / 2 + 0.2, toy ? -yy : -99) * 0.62; };
            q = B(1.26, h + amp * 2.2, under); piece('lettuce' + i, tint(p.cGreen, gk === 3 ? C.grape : C.lime), [gk].join(), f, q[0], q[1], { prop: 0.29 });
            y += h - 0.4 * s;
          } else { // slices on a spread of sauce, so nothing above them hangs in the air
            h = 2.8 * s; var ks = [], two = null, col, col2, wide = 0;
            var sauce = { t: '#fff0c9', o: '#fff0c9', k: '#f0533f', e: '#fff7e2', b: '#b5472f' }[ch], sr = R * 0.9;
            if (ch === 't') { col = '#f0503f'; col2 = '#ff9a80'; for (q = 0; q < 3; q++) ks.push([Math.sin(q * TAU / 3 + 0.4) * R * 0.5, Math.cos(q * TAU / 3 + 0.4) * R * 0.5]); f = or2(ks.map(function (c) { return at2(disc2(R * 0.5), c[0], c[1]); })); two = or2(ks.map(function (c) { return at2(function (u, v) { return Math.max(Math.abs(Math.hypot(u, v) - R * 0.27) - R * 0.1, 0.16 - Math.abs(((Math.atan2(v, u) / TAU * 5) % 1 + 1) % 1 - 0.5) * 1.2); }, c[0], c[1]); })); }
            if (ch === 'o') { col = '#efe0f7'; col2 = '#b887d6'; for (q = 0; q < 4; q++) ks.push([Math.sin(q * TAU / 4) * R * 0.52, Math.cos(q * TAU / 4) * R * 0.52]); f = or2(ks.map(function (c) { return at2(disc2(R * 0.45), c[0], c[1]); })); two = or2(ks.map(function (c) { return at2(function (u, v) { var r = Math.hypot(u, v); return Math.min(Math.abs(r - R * 0.42), Math.abs(r - R * 0.26)) - 0.6 * s; }, c[0], c[1]); })); }
            if (ch === 'k') { col = '#8fb84a'; col2 = '#c3dd84'; for (q = 0; q < 6; q++) ks.push([Math.sin(q * TAU / 6 + 0.3) * R * 0.7, Math.cos(q * TAU / 6 + 0.3) * R * 0.7]); f = or2(ks.map(function (c) { return at2(polar2(function (a) { return R * (0.31 + 0.014 * Math.cos(a * 12)); }), c[0], c[1]); })); two = or2(ks.map(function (c) { return at2(disc2(R * 0.2), c[0], c[1]); })); }
            if (ch === 'e') { col = '#ffffff'; sauce = null; f = polar2(function (a) { return R * (1.02 + 0.06 * Math.sin(a * 5 + 1) + 0.03 * Math.sin(a * 8)); }); col2 = '#ffb52e'; h = 2.4 * s; }
            if (ch === 'b') { col = '#c2493a'; col2 = '#ffc9a8'; f = or2([-0.42, 0.02, 0.46].map(function (o, j) { return at2(function (u, v) { return Math.max(Math.abs(v - 1.3 * s * Math.sin(u / (4.2 * s) + j)) - R * 0.17, Math.abs(u) - R * 1.13) * 0.85; }, 0, o * R, 8 - j * 6); })); f = (function (g) { return function (u, v) { return Math.max(g(u, v), Math.hypot(u, v) - R * 1.13); }; })(f); two = or2([-0.42, 0.02, 0.46].map(function (o, j) { return at2(function (u, v) { return Math.max(Math.abs(v - 1.3 * s * Math.sin(u / (4.2 * s) + j)) - R * 0.045, Math.abs(u) - R * 0.98) * 0.85; }, 0, o * R, 8 - j * 6); })); }
            var name = { t: 'tomato', o: 'onion', k: 'pickles', e: 'egg', b: 'bacon' }[ch] + i, dn = toy ? 0 : -0.5 * s, bore = toy ? function (g) { return function (u, v) { return Math.max(g(u, v), peg + fit - Math.hypot(u, v)); }; } : function (g) { return g; };
            if (sauce) slices('sauce' + i, sauce, [R, toy, ch].join(), bore(function (u, v) { return Math.hypot(u, v) - sr - 0.8 * s * Math.sin(Math.atan2(v, u) * 7); }), dn, h - 0.1 * s, 0.3);
            slices(name, col, [R, toy].join(), bore(f), toy ? 0.01 : dn + 0.05, h, 0.5 * s);
            if (two) cook.flat(name.replace(/\d+$/, 'Two') + i, bone, col2, [R, toy].join(), bore(two), R * 1.28, h * 0.5, h + 0.35, 0.15);
            if (ch === 'e') { var yolk = R * (toy ? 0.52 : 0.5), last = i === order.length - 1; cook.add('eggTwo' + i, bone, col2, [R, toy, 'y'].join(), (toy ? drilled : function (g) { return g; })(function (x, yy, z) { return Math.max(ell([0, 0, 0], [yolk, 3.6 * s, yolk])(x, yy, z), -yy); }), [-yolk - 2, h * 0.5, -yolk - 2], [yolk + 2, 5 * s, yolk + 2]); if (toy) h += 0.01; }
            y += h - 0.2 * s;
          }
        });
        // the peg of the toy reaches into the top bun
        var hd = R * 0.72 * p.dome, inTop = toy ? Math.min(hd * 0.45, 11 * s) : 0;
        if (toy) { cook.at = [0, lift, 0]; cook.M.add('peg', 'bottom', bunC, cook.set(keep(['peg', peg, y, inTop].join(), function () { return lathe([[peg, hb * 0.4], [peg, y + inTop - 1.6], [peg - 1.6, y + inTop - 0.2], [0.02, y + inTop - 0.2]], 48); }))); }
        // top bun
        bone = 'top'; up += apart; cook.at = [0, lift + y + up, 0]; bones.push([bone, [0, -y - up, 0]]);
        var cap2 = domed(turned(function (yy) { var t = clamp(yy / hd, 0, 1); return R * (t < 0.24 ? 0.965 + 0.035 * Math.sin(t / 0.24 * Math.PI / 2) : Math.sqrt(Math.max(1 - Math.pow((t - 0.24) / 0.765, 2.25), 0.0004))); }, hd, 1.4 * s), R, hd, 0.24, 2.25);
        if (bunK === 5) { var plain = cap2; cap2 = function (x, yy, z) { var d = plain(x, yy, z); if (d > 3 || yy < hd * 0.5) return d; var g = Math.min(Math.abs(x), Math.abs(z)); return smax(d, 1.3 * s - Math.hypot(g, Math.max(0, d + 1.9 * s) * 0.55), 0.6); }; }
        var bored = toy ? function (x, yy, z) { var r = Math.hypot(x, z); return Math.max(cap2(x, yy, z), Math.min(peg + fit - r, inTop + 0.4 + (peg + fit - r) * 1.1 - yy)); } : cap2;
        q = B(1.08, hd + 1.5, under); cook.add('bunTop', bone, bunC, [R, hd, bunK, toy, inTop].join(), bored, q[0], q[1]);
        var fy = hd * 0.4, fs = R * 0.21 * p.faceSize, F = { at: [0, fy, frontAt(cap2, 0, fy)], tilt: 14 }, face = Math.round(p.face);
        cook.face(bone, cap2, F, fs, face, [R, hd, bunK].join(), { light: dark });
        if (bunK === 0 || bunK === 3 || bunK === 4 || p.seeds > 60) {
          var sd = strew(cap2, R, R, Math.round(p.seeds), 4.2 * s, 5, function (x, yy, z) { return yy > hd * 0.42 && !(face && z > 0 && Math.abs(x) < fs * 2.2 && yy < fy + fs * 1.2) && !(p.hat > 0 && p.hat < 9 && Math.hypot(x, z) < R * 0.4 * p.hatSize); }, 1.3);
          if (sd.length) cook.add('seeds', bone, bunK === 3 ? hex(C.custard) : hex(C.cream), [R, hd, sd.length, face > 0, fs, p.hat > 0, p.hatSize].join(), later(function () { return herd(sd.map(function (q) { var a = q[4] * TAU, dx = Math.sin(a) * s, dz = Math.cos(a) * s, y1 = topOf(cap2, q[0] + dx, q[2] + dz), y2 = topOf(cap2, q[0] - dx, q[2] - dz); return cap([q[0] + dx, y1 + 0.1, q[2] + dz], [q[0] - dx, y2 + 0.1, q[2] - dz], 0.95 * s, 0.7 * s); })); }), [-R, hd * 0.3, -R], [R, hd + 2, R], { prop: 0, cell: 0.38 });
        }
        if (bunK === 6) { // round ears and a pale muzzle
          var ey = topOf(cap2, R * 0.6, 0); q = B(1.2, hd + R * 0.4); cook.add('ears', bone, bunC, [R, hd].join(), mirrorX(put(ell([0, 0, 0], [R * 0.27, R * 0.27, R * 0.17]), [R * 0.64, ey + R * 0.06, 0])), [-R * 1.05, ey - R * 0.3, -R * 0.3], [R * 1.05, ey + R * 0.42, R * 0.3]);
          cook.add('earsIn', bone, hex(C.dough), [R, hd].join(), mirrorX(ell([R * 0.64, ey + R * 0.06, R * 0.12], [R * 0.16, R * 0.16, R * 0.1])), [-R, ey - R * 0.2, 0], [R, ey + R * 0.3, R * 0.3], { prop: 0.8 });
        }
        cook.hat(bone, cap2, [0, 0], R * 0.4 * p.hatSize, p.hat, [R, hd, bunK].join(), { spread: R * 0.55, ear: bunC });
        bone = 'bottom'; cook.at = [0, lift, 0];
        cook.limbs(bone, smoothDisc(R, hb, hb * 0.42), hb * 0.62, 3.9 * s, p.limbs, dark ? hex(C.salmon) : hex(C.toast), [R, hb].join(), { stance: R * 0.4 });
        // fries and a drink
        var far = p.plate > 0 ? area * (p.plate >= 5 ? 1.2 : 1.12) + 9 : area + 2, k2 = p.size / 72, x0;
        if (side === 1 || side === 3) {
          x0 = far + 15 * k2; bone = 'fries'; bones.push([bone, [0, lift, 0]]); cook.at = [x0, 0, 4 * k2];
          var box = function (x, yy, z) { var g = 1 + yy / (30 * k2) * 0.2, a = Math.max(Math.abs(x) - 12.5 * k2 * g + 2, 0), b = Math.max(Math.abs(z) - 6.6 * k2 * g + 2, 0); return Math.max(Math.hypot(a, b) - 2, yy - 27 * k2 - (z < 0 ? 5 * k2 : -3.4 * k2 * (1 - Math.pow(x / (14 * k2), 2)))) * 0.95; };
          cook.add('fryBox', bone, tint(p.cBox, C.red), ['box', k2].join(), box, [-18 * k2, 0, -11 * k2], [18 * k2, 34 * k2, 11 * k2]);
          var st = []; for (i = 0; i < 15; i++) { var c = i % 5, r = (i / 5) | 0, fx = (c - 2) * 5.1 * k2 + (r % 2 ? 1.2 : 0) * k2, fz = (r - 1) * 3.9 * k2, tall = (13 + 9 * ((i * 0.618) % 1) + (r === 0 ? 5 : 0)) * k2; st.push(put(block(1.85 * k2, tall + 9 * k2, 1.85 * k2, 0.5 * k2), [fx, 20 * k2, fz], -(c - 2) * 5, 1, (r - 1) * 5)); }
          cook.add('fries', bone, hex(C.custard), ['fries', k2].join(), any(st), [-22 * k2, 19 * k2, -14 * k2], [22 * k2, 58 * k2, 14 * k2], { cell: 0.45 });
          cook.face(bone, box, { at: [0, 13 * k2, frontAt(box, 0, 13 * k2)], tilt: -4 }, 4.7 * k2 * p.faceSize, face ? (face === 2 ? 1 : 2) : 0, ['fb', k2].join());
        }
        if (side === 2 || side === 3) {
          x0 = side === 3 ? -far - 13 * k2 : far + 13 * k2; bone = 'drink'; bones.push([bone, [0, lift, 0]]); cook.at = [x0, 0, 4 * k2];
          var cup = turned(function (yy) { return (9.2 + 2.6 * yy / (34 * k2)) * k2; }, 34 * k2, 1);
          cook.add('cup', bone, tint(p.cBox, C.sky), ['cup', k2].join(), cup, [-14 * k2, 0, -14 * k2], [14 * k2, 35 * k2, 14 * k2]);
          cook.add('lid', bone, hex(C.sugar), ['lid', k2].join(), any([put(turned(function () { return 12.9 * k2; }, 3.4 * k2, 1), [0, 33 * k2, 0]), put(turned(function (yy) { return (10.6 - 0.9 * yy / k2) * k2; }, 5 * k2, 1), [0, 33.6 * k2, 0])], 0.5), [-15 * k2, 31.5 * k2, -15 * k2], [15 * k2, 40 * k2, 15 * k2]);
          cook.add('straw', bone, hex(C.red), ['straw', k2].join(), cap([2 * k2, 35 * k2, 0], [6 * k2, 56 * k2, 0], 1.75 * k2), [-2 * k2, 35 * k2, -4 * k2], [10 * k2, 60 * k2, 4 * k2], { cell: 0.42 });
          cook.face(bone, cup, { at: [0, 17 * k2, frontAt(cup, 0, 17 * k2)], tilt: -4 }, 4.7 * k2 * p.faceSize, face ? (face === 4 ? 1 : 4) : 0, ['cf', k2].join());
        }
        M.L.print = {}; M.L.lift = lift;
        // on the bed: one piece keeps its shape, the toy's layers lie next to each other
        if (toy) {
          var step = R * 2.3 + 2, cols = Math.ceil(Math.sqrt(bones.length)), n = 0;
          bones.forEach(function (b) { var dy = (b[1] || [0, 0, 0])[1]; if (b[0] === 'fries' || b[0] === 'drink') { M.L.print[b[0]] = [[0, 0, -R * 1.4 - 24 * k2]]; return; } M.L.print[b[0]] = [[(n % cols) * step, dy - lift, Math.floor(n / cols) * step]]; n++; });
          M.L.print.plate = [[-R * 2.7 - 30, 0, (side ? 1 : 0) * R * 1.6]];
        } else {
          bones.forEach(function (b) { M.L.print[b[0]] = [[0, b[0] === 'fries' || b[0] === 'drink' ? 0 : -lift, 0]]; });
          M.L.print.plate = [[0, 0, area * 2.2 + 26]];
        }
        return M;
      }
//#page
      function has(ch) { return function (p) { return BURGERS[Math.round(p.recipe)][1].indexOf(ch) >= 0; }; }
      var PARAMS = [
        choice('Burger', 'recipe', 'Burger', BURGER_NAMES), choice('Burger', 'way', 'Put together', WAYS), slider('Burger', 'size', 'Size', ' mm', 45, 110, 1, 72), choice('Burger', 'face', 'Face', FACES, 1), slider('Burger', 'faceSize', 'Face size', '×', 0.7, 1.25, 0.05, 1, { showIf: hasFace }), choice('Burger', 'hat', 'Hat', HATS), slider('Burger', 'hatSize', 'Hat size', '×', 0.7, 1.4, 0.05, 1, { showIf: function (p) { return p.hat > 0; } }), choice('Burger', 'limbs', 'Arms and feet', LIMBS),
        choice('Bun', 'bun', 'Bun', BUNS), slider('Bun', 'dome', 'Dome', '×', 0.75, 1.3, 0.05, 1), slider('Bun', 'bunH', 'Bottom bun', '×', 0.8, 1.4, 0.05, 1), slider('Bun', 'seeds', 'Sesame seeds', '', 0, 90, 2, 44, { showIf: function (p) { return [0, 3, 4].indexOf(Math.round(p.bun)) >= 0; } }),
        slider('Fillings', 'pattyT', 'Patty thickness', '×', 0.7, 1.5, 0.05, 1), slider('Fillings', 'pattyW', 'Patty width', '×', 0.96, 1.08, 0.01, 1), choice('Fillings', 'cheese', 'Cheese', CHEESES, 1, { showIf: has('c') }), slider('Fillings', 'melt', 'Cheese melt', '×', 0, 1, 0.05, 0.9, { showIf: function (p) { return has('c')(p) && p.cheese > 0 && !p.way; } }), choice('Fillings', 'greens', 'Greens', GREENS, 1, { showIf: has('g') }), choice('Burger', 'side', 'On the side', ASIDE), choice('Burger', 'plate', 'Served on', PLATES)
      ], PAINTS = [['Bun', 'cBun'], ['Patty', 'cPatty'], ['Cheese', 'cCheese'], ['Greens', 'cGreen'], ['Fry box and cup', 'cBox'], ['Plate', 'cPlate']];
      window.MM_GENERATOR = foodPage({
        build: buildBurger, tilt: 16, code: 'MM-145', category: 'FOOD // BURGERS', title: 'Burger Stacker', fileName: 'Burger', view: [14, 14], faceView: [4, 8], pieces: 9, table: 1.5, openGroups: ['Burger', 'Bun'], hint: 'Tap the burger to stack it up', words: ['Bun-derful!', 'Order up!', 'Stacked!', 'Yum!', 'Extra cheese!'],
        partNames: { bunTop: 'Top bun', bunBottom: 'Bottom bun', peg: 'Peg', patty: 'Patty', crumbs: 'Crumbs', cheese: 'Cheese', lettuce: 'Lettuce', tomato: 'Tomato', tomatoTwo: 'Tomato inside', onion: 'Onion', onionTwo: 'Onion rings', pickles: 'Pickles', picklesTwo: 'Pickle inside', egg: 'Egg', eggTwo: 'Egg yolk', bacon: 'Bacon', baconTwo: 'Bacon stripes', sauce: 'Sauce', seeds: 'Sesame seeds', ears: 'Ears', earsIn: 'Inner ears', fryBox: 'Fry box', fries: 'Fries', cup: 'Cup', lid: 'Lid', straw: 'Straw' }, parameters: PARAMS, paints: PAINTS,
        looks: looksOf(PARAMS, PAINTS, [['Cheeseburger', {}], ['Burger and fries', { side: 3, face: 2 }], ['Stacking toy', { way: 1, recipe: 2, face: 1 }], ['Bear burger', { bun: 6, face: 1, recipe: 1, limbs: 2 }], ['Bacon tower', { recipe: 6, face: 9 }], ['Chef burger', { hat: 3, face: 4, limbs: 3 }], ['Kitty burger', { bun: 4, hat: 9, face: 5, cheese: 3 }], ['Night burger', { bun: 3, face: 12, recipe: 1 }],
          ['Garden burger', { recipe: 2, bun: 2, greens: 2, face: 3 }], ['Crispy chicken', { recipe: 3, bun: 1, face: 8 }], ['Good morning', { recipe: 4, bun: 1, face: 3, plate: 1 }], ['Fish fillet', { recipe: 5, bun: 1, face: 6 }], ['Pretzel burger', { bun: 5, recipe: 0, face: 10 }], ['Party burger', { hat: 5, face: 2, recipe: 7, plate: 4, limbs: 2 }], ['Triple cheese', { recipe: 8, face: 7 }], ['Plain burger', { face: 0, recipe: 0, seeds: 70 }]]),
        cats: [{ key: 'recipe', label: 'Burgers', items: BURGER_NAMES }, { key: 'way', label: 'Put together', items: WAYS, view: [20, 24], with: { recipe: 2 } }, { key: 'bun', label: 'Buns', items: BUNS }, { key: 'cheese', label: 'Cheese', items: CHEESES, show: has('c'), with: { recipe: 1, face: 0 } }, { key: 'greens', label: 'Greens', items: GREENS, show: has('g'), with: { face: 0 } }, { key: 'side', label: 'On the side', items: ASIDE }],
        own: function (p, k) { return { cBun: BUN_COLORS[Math.round(p.bun)], cPatty: C.cocoa, cCheese: Math.round(p.cheese) === 3 ? C.pink : C.custard, cGreen: Math.round(p.greens) === 3 ? C.grape : C.lime, cBox: Math.round(p.side) === 2 ? C.sky : C.red }[k]; },
        tap: function (b, api, view) { if (!/^(bottom|top|layer)/.test(b)) { Stage.play('hop', [b]); Stage.burst(['heart', 'star'], b, 6); Stage.knock([520, 660]); return true; } var l = Object.keys(view.box).filter(function (q) { return /^(bottom|top|layer)/.test(q); }); Stage.play('drop', l, 0.09); Stage.burst(['star', 'heart'], 'top', 8); Stage.knock(l.map(function (_, i) { return 330 + i * 50; })); setTimeout(function () { Stage.say(pickOne(['Bun-derful!', 'Order up!', 'Stacked!']), 'top'); }, 900); return true; },
        idle: ['nod', 'wobble'], react: { recipe: ['drop', /^(layer|top)/, ['star', 'heart'], 0.08], way: ['drop', /^(layer|top|bottom)/, ['star'], 0.12], bun: ['hop', /^(top|bottom)/, ['heart']], cheese: ['wobble', /^layer/, ['drop']], greens: ['wobble', /^layer/, ['leaf']], side: ['drop', /^(fries|drink)/, ['star']], face: ['nod', /^top/, ['heart']], hat: ['nod', /^top/, ['star']], dome: ['swell', /^top/], bunH: ['swell', /^bottom/], pattyT: ['swell', /^layer/], pattyW: ['swell', /^layer/], seeds: ['nod', /^top/, ['spark']], melt: ['wobble', /^layer/] },
        surprise: function (v) { return { hat: Math.random() < 0.5 ? 0 : v.hat, way: Math.random() < 0.8 ? 0 : 1, plate: Math.random() < 0.5 ? 0 : v.plate, face: Math.max(1, v.face), cheese: Math.max(1, v.cheese), cBun: -1, cPatty: -1, cCheese: -1, cGreen: -1, cPlate: -1 }; }
      });
