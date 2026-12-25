      // =======================================================================
      // Fruit Slices (source: tools/food-v2/fruit-slices.js): twelve fruits as a slice, half slice, wedge, whole or cut open.
      // One drawing per fruit (fruitArt) makes the flat slices, the front of the cut-open fruit and the shape of the whole one.
      // =======================================================================
      var FRUITS = ['Orange', 'Lemon', 'Lime', 'Grapefruit', 'Kiwi', 'Watermelon', 'Apple', 'Strawberry', 'Dragon fruit', 'Pineapple', 'Avocado', 'Peach'], CUTS = ['Slice', 'Half slice', 'Wedge', 'Cut open', 'Whole'], EXTRAS = ['Nothing', 'Ice lolly stick', 'Keyring loop', 'Slot for a glass'];
      // skin, the layer under it, flesh, seeds or pit
      var FRUIT_OWN = [[C.orange, C.cream, C.orange, C.cream], [C.lemon, C.sugar, C.lemon, C.cream], [C.leaf, C.cream, C.lime, C.cream], [C.salmon, C.cream, C.cherry, C.cream], [C.toast, C.lime, C.lime, C.ink], [C.leaf, C.cream, C.red, C.ink], [C.red, C.cream, C.cream, C.cocoa], [C.red, C.pink, C.pink, C.lemon], [C.pink, C.sugar, C.sugar, C.ink], [C.golden, C.lemon, C.lemon, C.cream], [C.leaf, C.lime, C.lemon, C.toast], [C.peach, C.custard, C.custard, C.cocoa]];
      var FLESH_OWN = ['#ffb347', '#fff176', null, '#ff6b6b', null, null, null, null, null, null, '#eef59a', null], SKIN_OWN = [null, null, '#4fae4b', null, '#9a6b42', '#3fa35b', null, null, '#ff5fa2', null, '#3f7d46', '#ff9f80'];
      function fruitOutline(k, R) {
        if (k === 6) return melt2([sym2(at2(ell2([0, 0], [R * 0.6, R * 0.72]), R * 0.38, R * 0.14)), sym2(at2(ell2([0, 0], [R * 0.52, R * 0.6]), R * 0.24, -R * 0.36))], R * 0.12);
        if (k === 7) return melt2([wide2(poly2([[-R * 0.46, R * 0.34], [0, R * 0.26], [R * 0.46, R * 0.34], [0, -R * 0.52]]), R * 0.44)], 0.1);
        if (k === 10) return melt2([at2(disc2(R * 0.72), 0, -R * 0.28), at2(disc2(R * 0.4), 0, R * 0.58)], R * 0.42);
        if (k === 9) return polar2(function (a) { return R * (0.96 + 0.04 * Math.cos(a * 14)); });
        if (k === 8) return ell2([0, 0], [R * 0.86, R]);
        if (k === 11) return melt2([sym2(at2(disc2(R * 0.88), R * 0.1, 0)), disc2(R * 0.6)], R * 0.05);
        return disc2(R);
      }
      // the drawing of the cut side: [name, which colour, outline, height over the skin, bevel, prop]
      function fruitArt(k, R, s, faced) {
        var g = fruitOutline(k, R), l = [], i, inn = function (m) { return wide2(g, -m); };
        if (k < 4) {
          var N = [10, 8, 8, 11][k], half = Math.PI / N, seg = function (u, v) { var r = Math.hypot(u, v), a = Math.atan2(v, u) + Math.PI / 2, b = Math.abs(a - Math.round(a / (2 * half)) * 2 * half), x = r * Math.cos(b), y = r * Math.sin(b), e = 1.6 * s; var side = y * Math.cos(half) - x * Math.sin(half) + R * 0.028 + e, out = r - R * 0.84 + e; return Math.max(Math.min(Math.max(side, out), 0) + Math.hypot(Math.max(side, 0), Math.max(out, 0)) - e, R * 0.1 - r); };
          l.push(['pith', 1, inn(R * 0.075), 0.5 * s, 0.3], ['flesh', 2, seg, 1.7 * s, 0.9 * s]);
        } else if (k === 4) {
          l.push(['flesh', 2, inn(R * 0.07), 0.8 * s, 0.6 * s], ['core', 'cream', polar2(function (a) { return R * (0.3 + 0.05 * Math.cos(a * 14)); }), 1.4 * s, 0.4]);
          l.push(['seeds', 3, or2(range(22).map(function (i) { var a = i / 22 * TAU, r = R * (i % 2 ? 0.44 : 0.53); return at2(ell2([0, 0], [R * 0.055, R * 0.03]), r * Math.cos(a), r * Math.sin(a), a / DEG); })), 1.5 * s, 0.3]);
        } else if (k === 5) {
          l.push(['pith', 1, inn(R * 0.1), 0.5 * s, 0.3], ['flesh', 2, inn(R * 0.17), 1.4 * s, 0.9 * s]);
          l.push(['seeds', 3, or2(range(13).map(function (i) { var o = i < 8, a = (i + 0.5) / (o ? 8 : 5) * TAU + (o ? 0 : 0.3), r = R * (o ? 0.66 : 0.36); return at2(ell2([0, 0], [R * 0.062, R * 0.036]), r * Math.cos(a), r * Math.sin(a), a / DEG); })), 2 * s, 0.4]);
        } else if (k === 6) {
          l.push(['flesh', 2, inn(R * 0.075), 0.9 * s, 0.7 * s]);
          if (!faced) l.push(['core', 'dough', sym2(at2(ell2([0, 0], [R * 0.13, R * 0.24]), R * 0.09, 0, -14)), 1.4 * s, 0.4], ['seeds', 3, sym2(at2(ell2([0, 0], [R * 0.055, R * 0.11]), R * 0.1, 0, -14)), 2.1 * s, 0.4]);
          else l.push(['seeds', 3, sym2(at2(ell2([0, 0], [R * 0.045, R * 0.09]), R * 0.09, R * 0.4, -16)), 1.6 * s, 0.4]);
        } else if (k === 7) {
          l.push(['flesh', 2, inn(R * 0.1), 0.9 * s, 0.7 * s], ['core', 'cream', at2(melt2([sym2(at2(disc2(R * 0.17), R * 0.12, R * 0.12)), at2(disc2(R * 0.08), 0, -R * 0.22)], R * 0.2), 0, faced ? R * 0.46 : R * 0.1, 0, faced ? 0.7 : 1.3), 1.5 * s, 0.5]);
        } else if (k === 8) {
          l.push(['flesh', 2, inn(R * 0.1), 1 * s, 0.7 * s], ['seeds', 3, or2(range(46).map(function (i) { var r = R * 0.72 * Math.sqrt((i + 0.5) / 46), a = i * GOLDEN; return at2(disc2(R * 0.03), r * Math.cos(a) * 0.86, r * Math.sin(a)); })), 1.7 * s, 0.25]);
        } else if (k === 9) {
          l.push(['flesh', 2, inn(R * 0.09), 0.9 * s, 0.6 * s], ['core', 'cream', disc2(R * (faced ? 0.4 : 0.27)), 1.6 * s, 0.6]);
          l.push(['rays', 'custard', or2(range(14).map(function (i) { var a = (i + 0.5) / 14 * TAU; return line2([[Math.cos(a) * R * 0.52, Math.sin(a) * R * 0.52], [Math.cos(a) * R * 0.74, Math.sin(a) * R * 0.74]], R * 0.026); })), 1.6 * s, 0.3]);
        } else if (k === 10) {
          l.push(['pith', 1, inn(R * 0.06), 0.5 * s, 0.3], ['flesh', 2, inn(R * 0.15), 1.1 * s, 0.7 * s], ['pit', 3, at2(disc2(R * 0.38), 0, -R * 0.28), 6 * s, 5.4 * s]);
        } else {
          l.push(['flesh', 2, inn(R * 0.075), 0.9 * s, 0.7 * s], ['core', 'red', polar2(function (a) { return R * (0.49 + 0.03 * Math.cos(a * 16)); }), 1.4 * s, 0.4], ['pit', 3, polar2(function (a) { return R * (0.38 + 0.014 * Math.cos(a * 9)); }), 4.6 * s, 4 * s]);
        }
        return { g: g, l: l, face: k === 10 ? [0, -0.28, 0.17] : k === 11 ? [0, 0, 0.17] : k === 7 ? [0, 0.08, 0.23] : k === 6 ? [0, -0.06, 0.26] : [0, 0, k < 4 ? 0.29 : 0.25] };
      }
      function range(n) { var l = []; for (var i = 0; i < n; i++) l.push(i); return l; }
      function buildFruit(p, draft) {
        var M = new Model(), k = Math.round(p.fruit), cut = Math.round(p.cut), S = p.size / 2, s = S / 30, cook = new Cook(M, draft, p.size * 1.1), own = FRUIT_OWN[k], face = Math.round(p.face), T = p.thick, extra = cut < 3 ? Math.round(p.extra) : 0;
        function paint(i) { return typeof i === 'string' ? hex(C[i]) : i === 0 ? tint(p.cSkin, own[0]) === hex(own[0]) && SKIN_OWN[k] ? SKIN_OWN[k] : tint(p.cSkin, own[0]) : i === 2 ? tint(p.cFlesh, own[2]) === hex(own[2]) && FLESH_OWN[k] ? FLESH_OWN[k] : tint(p.cFlesh, own[2]) : i === 1 ? tint(p.cPith, own[1]) : tint(p.cSeed, own[3]); }
        var lift = cook.plate(p.plate, S * (cut > 2 ? 0.95 : 1.1), p.cPlate), limbC = k === 10 || k === 5 || k === 2 ? hex(C.leaf) : paint(0), leafC = hex(C.leaf), light, F, fs;
        cook.at = [0, lift, 0];
        if (cut < 3) { flat(); return layOut(M, [['fruit']], lift, S * (extra === 1 ? 1.3 : 1.12)); }
        whole(); return layOut(M, [['fruit']], lift, S * 1.05);

        function flat() {
          var scale = [1, 1.22, 1.5][cut], R = S * scale, off = [0, 0.56, 0.76][cut] * R * (cut === 1 && k === 10 ? 0.8 : 1), A = fruitArt(k, R, s, face > 0), h0 = 5.4 * s * T, key = [k, cut, R, T, extra, face > 0].join(), E = S * 1.42;
          var wedge = sector2(270 - 41, 270 + 41), clip = cut === 0 ? null : cut === 1 ? function (u, v) { return v; } : wedge, round = cut ? 2.2 * s : 0;
          var fc = cut === 0 ? A.face : cut === 1 ? (k === 10 ? [0, -0.42, 0.15] : k === 11 ? [0, -0.6, 0.13] : [0, -0.44, 0.2]) : (k === 10 ? [0, -0.5, 0.15] : k === 11 ? [0, -0.66, 0.14] : [0, -0.6, 0.165]), fv = fc[1] * R + off, slot = extra === 3 ? function (u, v) { return Math.max(1.75 - Math.abs(u - (cut ? S * 0.0 : 0)), v - (cut ? -S * 9 : -S * 0.42)); } : null;
          function shape(g, m) { return function (u, v) { v -= off; var d = g(u, v); if (clip) d = smax(d + 0, clip(u, v) + m, round); v += off; if (slot) d = Math.max(d, Math.min(1.75 + m - Math.abs(u), 0) < 0 ? Math.min(1.75 + m - Math.abs(u), -S * 0.42 + m - v) : Math.min(1.75 + m - Math.abs(u), -S * 0.42 + m - v)); return d; }; }
          var base = shape(A.g, 0), sk = k === 8 && !cut ? or2([base, or2(range(9).map(function (i) { var a = (i + 0.5) / 9 * TAU; return at2(poly2([[-R * 0.16, -R * 0.14], [R * 0.16, -R * 0.14], [R * 0.05, R * 0.2]]), Math.cos(a) * R * 0.87, Math.sin(a) * R, a / DEG - 90); }))]) : base;
          cook.add('skin', 'fruit', paint(0), key, function (x, y, z) { var d = flatly(sk, 0, h0, 1.3 * s)(x, y, z); return d > 2 ? d : Math.max(d, (sk(x, -z) + 0.9 * s - y) * 0.707); }, [-E, 0, -E], [E, h0 + 1, E]);
          if (k === 8 && !cut) cook.flat('tips', 'fruit', hex(C.lime), key, or2(range(9).map(function (i) { var a = (i + 0.5) / 9 * TAU; return at2(poly2([[-R * 0.05, 0], [R * 0.09, 0], [R * 0.05, R * 0.15]]), Math.cos(a) * R * 0.87, Math.sin(a) * R, a / DEG - 90); })), E, h0 - 1, h0 + 0.6, 0.2);
          var topH = 0, flesh = 0; A.l.forEach(function (q, i) {
            var o = shape(q[2], (0.7 + 0.55 * i) * s), isSeed = q[0] === 'seeds' || q[0] === 'rays'; if (q[0] === 'flesh') flesh = q[3]; topH = Math.max(topH, q[3]);
            if (isSeed && face) { var o1 = o, f1 = fc[2] * R * p.faceSize; o = function (u, v) { return Math.max(o1(u, v), Math.min(f1 * 2.15 - Math.abs(u), f1 * 0.95 - Math.abs(v - fv + f1 * 0.05))); }; }
            if (q[4] > 2.5 * s) cook.add(q[0], 'fruit', paint(q[1]), key, flatly(o, h0 - 1, h0 + q[3], q[4]), [-E, h0 - 1, -E], [E, h0 + q[3] + 1, E], { prop: 0 });
            else cook.flat(q[0], 'fruit', paint(q[1]), [key, isSeed && p.faceSize].join(), o, E, h0 - 0.97 - i * 0.03, h0 + q[3], q[4], isSeed ? { cell: 0.32 } : null);
          });
          fs = fc[2] * R * p.faceSize; var pitty = k === 10 || (k === 11 && cut < 2), coreF = k === 9 && !cut ? 1.6 * s : k === 4 ? 1.4 * s : flesh, plane = pitty ? flatly(shape(A.l[A.l.length - 1][2], 1.7 * s), h0 - 1, h0 + topH, A.l[A.l.length - 1][4]) : function (x, y) { return y - h0 - coreF; };
          light = pitty && p.cSeed < 0 && k === 11; cook.face('fruit', plane, { at: [0, pitty ? topOf(plane, 0, -fv) : h0 + coreF, -fv], tilt: 90 }, fs, face, key, { light: light, deep: pitty ? 1.1 : 1.9 * s, cheeks: k === 3 || k === 5 || k === 7 ? '#ffb3c6' : undefined });
          var vt = S * 1.5; while (vt > -S && base(0, vt) > 0) vt -= 0.3; var vb = -S * 1.6; while (vb < 0 && base(cut ? 0 : 0, vb) > 0) vb += 0.3;
          if (!cut && (k === 6 || k === 7)) { // stem and leaves
            cook.flat('leaf', 'fruit', leafC, key, k === 7 ? or2([-58, -20, 20, 58].map(function (a) { return at2(ell2([0, R * 0.2], [R * 0.13, R * 0.3]), 0, vt - R * 0.12, -a); })) : at2(ell2([0, R * 0.24], [R * 0.14, R * 0.26]), R * 0.02, vt + R * 0.04, -56), E, 0, h0 + (k === 7 ? 1.9 : 0.4) * s, 0.8 * s);
            cook.flat('stem', 'fruit', k === 7 ? leafC : hex(C.cocoa), key, line2([[0, vt - R * 0.12], [R * 0.04, vt + R * (k === 7 ? 0.2 : 0.26)]], R * 0.055), E, 0, h0 + (k === 7 ? 2.3 : 0.9) * s, 0.6 * s);
          }
          if (extra === 1) cook.flat('stick', 'fruit', tint(p.cStick, C.dough), key, function (u, v) { return Math.max(Math.hypot(Math.max(Math.abs(u) - 1.2 * s, 0), Math.max(Math.abs(v - vb + 9 * s) - 13 * s, 0)) - 3.6 * s, -99); }, S * 2.4, 0, Math.min(3.8 * s, h0 * 0.8), 0.7 * s);
          if (extra === 2) cook.flat('loop', 'fruit', tint(p.cStick, C.dough), key, or2([at2(function (u, v) { return Math.abs(Math.hypot(u, v) - 3.7 * s) - 1.4 * s; }, cut || k !== 6 ? 0 : -R * 0.3, vt + 3.2 * s), at2(box2(2.1 * s, 1.6 * s, 0.4), cut || k !== 6 ? 0 : -R * 0.3, vt - 1.2 * s)]), S * 1.9, 0, 3.3 * s, 0.6);
          cook.hat('fruit', function (x, y, z) { return Math.max(y - h0 - flesh, base(x, -z) + 1); }, [0, -Math.min(fv + fs * 1.9, vt - S * 0.2)], S * 0.3 * p.hatSize, p.hat, key, { spread: S * 0.42, ear: paint(0) });
          if (extra !== 1 && extra !== 3) cook.limbs('fruit', function (x, y, z) { return Math.max(base(x, -z), y - 9 * s); }, 5 * s, 3.8 * s, p.limbs, limbC, key, { stance: S * (k === 7 || k === 9 ? 0.2 : 0.32) });
        }

        function whole() { // stands on a flat foot
          var R = S * 0.94, open = cut === 3, key = ['w', k, open, S].join(), c, H, body, i, top;
          var egg = { 1: [0.8, 1.02], 2: [0.88, 0.96], 4: [0.84, 1], 5: [1, 0.96], 8: [0.82, 1.04], 9: [0.72, 0.98] }[k] || [1, 0.96];
          if (k === 6 || k === 7 || k === 10 || k === 11) { var g0 = fruitOutline(k, R); c = R * [0.72, 0.8, 0, 0, 0.82, 0.72][k - 6]; body = function (x, y, z) { return g0(Math.hypot(x, z), y - c); }; }
          else { var a = R * egg[0], b = R * egg[1]; c = b * 0.76; var E0 = ell([0, c, 0], [a, b, a]); body = k === 1 ? function (x, y, z) { return smin(E0(x, y, z), Math.hypot(x, (y - c - b * 0.92) * 0.8, z) - R * 0.2, R * 0.2); } : E0; }
          var core = body; body = function (x, y, z) { return Math.max(core(x, y, z), -y); };
          if (k === 9) { var plain = body; body = function (x, y, z) { var d = plain(x, y, z); if (d > 3 || d < -3) return d; var q = Math.atan2(z, x) / TAU * 10, v = (y - c) / (R * 0.42), m = Math.min(saw(q + v), saw(q - v)); return d + 1.1 * s * (1 - smooth(0.05, 0.3, m)); }; }
          top = topOf(body, 0, 0); var W = R * 1.12, zc = R * 0.3, hi = [W, top + 1, W], front = open ? function (x, y, z) { return Math.max(body(x, y, z), z - zc); } : body, smoothB = open ? front : k === 9 ? function (x, y, z) { return Math.max(core(x, y, z), -y); } : body;
          cook.add('skin', 'fruit', paint(0), key, front, [-W, 0, -W], hi);
          var fy = c + (k === 10 ? -R * 0.24 : k === 7 ? R * 0.2 : 0.16 * R); fs = R * (k === 9 || k === 1 || k === 8 ? 0.23 : 0.27) * p.faceSize; light = k === 5 || k === 10 || k === 2; if (light && p.cSkin >= 0) light = false;
          function near(q, m) { return face && q[2] > 0 && Math.abs(q[0]) < fs * 2.1 + m && Math.abs(q[1] - fy) < fs * 0.95 + m; }
          if (open) {
            var kr = Math.sqrt(1 - Math.pow(0.3 / (egg[0] === 1 ? 1 : egg[0]), 2)) * 0.985, A = fruitArt(k, R * kr, s, face > 0), oval = k < 6 || k === 9 ? [egg[0], egg[1]] : k === 8 ? [egg[0] / 0.86, egg[1]] : [1, 1], best = null;
            A.l.forEach(function (q, i) {
              var gg = q[2], cy = c, isSeed = q[0] === 'seeds' || q[0] === 'rays', f2 = flatly(function (u, v) { return Math.max(gg(u / oval[0], v / oval[1]) * Math.min(oval[0], oval[1]), 1.6 * s + 0.4 * i - v - cy, isSeed ? Math.min(fs * (face ? 2.15 : -1) - Math.abs(u), fs * 0.95 - Math.abs(v + cy - fc())) : -99); }, -1.1, q[3], q[4]);
              var f3 = function (x, y, z) { return f2(x, z - zc, -(y - cy)); }; if (q[0] === 'flesh' || q[0] === 'pit') best = [f3, q[3], q[0]];
              cook.add(q[0], 'fruit', paint(q[1]), [key, i, isSeed && p.faceSize, face > 0].join(), f3, [-W, 0, zc - 1.1], [W, top, zc + q[3] + 0.6], { cell: isSeed || q[0] === 'core' ? 0.36 : Math.min(cook.cell, 0.5), prop: 0.6 });
            });
            function fc() { return k === 10 ? c - R * 0.26 : c + A.face[1] * R; }
            fs = A.face[2] * R * p.faceSize * (k > 9 ? 1 : 0.95) * Math.min(1, oval[0] + 0.1); var fl = k === 4 ? 1.4 * s : k === 9 ? 1.6 * s : best[1], Pl = best[2] === 'pit' ? best[0] : function (x, y, z) { return z - zc - fl; };
            cook.face('fruit', Pl, { at: [0, fc(), zc + fl], tilt: 0 }, fs, face, key, { light: k === 11 && p.cSeed < 0, deep: k > 9 ? 1.1 : 1.9 * s, cheeks: k === 3 || k === 5 || k === 7 ? '#ffb3c6' : undefined });
          } else cook.face('fruit', smoothB, { at: [0, fy, frontAt(smoothB, 0, fy)], tilt: k === 7 ? -8 : 0 }, fs, face, key, { light: light, cheeks: k === 8 || k === 3 ? '#ff5c86' : undefined, deep: k === 9 ? 2.4 * s : 1.1 });
          // what the skin looks like
          function spots(n, r, m) { var l = []; for (i = 0; i < n; i++) { var y = top * lerp(0.1, 0.9, (i + 0.5) / n), a = i * GOLDEN, d = R * 1.5, sx = Math.sin(a), cz = Math.cos(a); for (var t = 0; t < 40; t++) { var e = body(sx * d, y, cz * d); if (e < 0.03) break; d -= e * 0.8; } var q = [sx * d, y, cz * d, a / DEG]; if (near(q, m) || (open && q[2] > zc - m - r)) continue; l.push(q); } return l; }
          if (k === 5) cook.add('stripes', 'fruit', '#9ed36a', [key, face > 0, fs].join(), function (x, y, z) { var d = front(x, y, z); if (d > 2 || d < -2) return Math.abs(d); var a = Math.atan2(z, x) / TAU * 9 + 0.1 * Math.sin(y / (2.2 * s)) + 0.25; return Math.max(Math.abs(d - 0.05) - 0.5, (Math.abs(((a % 1) + 1) % 1 - 0.5) - 0.13) * Math.max(Math.hypot(x, z), 2) * 0.55, 0.8 - y, open ? z - zc + 1.4 * s : -9, face && !open && z > 0 ? Math.min(fs * 2.15 - Math.abs(x), fs * 0.95 - Math.abs(y - fy)) : -9); }, [-W, 0, -W], [W, top + 1, W], { prop: 0, cell: 0.45 });
          if (k === 7) cook.add('seeds', 'fruit', paint(3), [key, face > 0, fs].join(), herd(spots(60, 1, 1.5 * s).map(function (q) { return ell([q[0], q[1], q[2]], [0.95 * s, 1.5 * s, 0.95 * s]); })), [-W, 0, -W], hi, { prop: 0, cell: 0.38 });
          if (k < 4) cook.add('pores', 'fruit', ['#ff8a1f', '#f5cf2e', '#3f9440', '#f2806a'][k], [key, face > 0, fs].join(), herd(spots(70, 1, 1.5 * s).map(function (q) { return ball([q[0], q[1], q[2]], 0.75 * s); })), [-W, 0, -W], hi, { prop: 0, cell: 0.38 });
          if (k === 4) cook.add('pores', 'fruit', '#7d5230', [key, face > 0, fs].join(), herd(spots(90, 1, 1.5 * s).map(function (q) { return ell([q[0], q[1], q[2]], [0.5 * s, 1.4 * s, 0.5 * s]); })), [-W, 0, -W], hi, { prop: 0, cell: 0.36 });
          if (k === 8) cook.add('tips', 'fruit', hex(C.lime), [key, face > 0, fs].join(), herd(spots(22, 3 * s, 3 * s).map(function (q) { var a = q[3] * DEG, o = 1.6 * s; return cap([q[0] - Math.sin(a) * o, q[1] - 2 * s, q[2] - Math.cos(a) * o], [q[0] + Math.sin(a) * 2.2 * s, q[1] + 5 * s, q[2] + Math.cos(a) * 2.2 * s], 2.7 * s, 0.9 * s); })), [-W * 1.1, 0, -W * 1.1], [W * 1.1, top + 5 * s, open ? zc : W * 1.1], { prop: 0.7, cell: 0.42 });
          // on top
          var ty = top, hatOn = Math.round(p.hat) > 0;
          if (k === 9) {
            var lv = []; [[8, 0.62, 13, 3.4], [6, 0.36, 18, 3.4], [4, 0.14, 23, 3.2]].forEach(function (r, j) { for (i = 0; i < r[0]; i++) { var a = (i + j * 0.5) / r[0] * TAU, sx = Math.sin(a), cz = Math.cos(a), q = R * 0.42; lv.push(path([[sx * q * r[1] * 0.7, ty - 3 * s, cz * q * r[1] * 0.7, r[3] * s], [sx * q * r[1] * 1.15, ty + r[2] * 0.5 * s, cz * q * r[1] * 1.15, r[3] * 0.8 * s], [sx * q * r[1] * 1.9, ty + r[2] * s, cz * q * r[1] * 1.9, 0.9 * s]])); } });
            if (!hatOn) cook.add('leaf', 'fruit', leafC, key, any(lv), [-R * 0.75, ty - 4 * s, -R * 0.75], [R * 0.75, ty + 26 * s, R * 0.75], { prop: 0.8, cell: 0.45 });
          } else if (k === 7) {
            cook.add('leaf', 'fruit', leafC, [key, hatOn].join(), function (x, y, z) { var r = Math.hypot(x, z), a = Math.atan2(z, x), w = R * (0.34 + 0.34 * Math.pow(saw(a / TAU * 6), 0.8)), d = body(x, y, z); return Math.max((r - w) * 0.7, Math.abs(d - 0.5 * s) - 1 * s, c - y, open ? z - zc - 1.2 * s : -9); }, [-R * 0.8, c, -R * 0.8], [R * 0.8, top + 3 * s, R * 0.8], { prop: 0.7, cell: 0.45 });
          } else if (k !== 4 && k !== 8 && k !== 5 && k !== 10 && !hatOn) {
            var leafy = put(slab(at2(function (u, v) { return Math.max(Math.hypot(u - 5 * s, v) - 8.6 * s, Math.hypot(u + 5 * s, v) - 8.6 * s); }, 0, 6 * s), 1.6 * s, 0.9 * s), [1.2 * s, ty + 1.2 * s, 0], 0, 1.15, -52, 0);
            cook.add('leaf', 'fruit', leafC, key, leafy, [-3 * s, ty - 1 * s, -3 * s], [17 * s, ty + 15 * s, 3 * s], { prop: 0.8, cell: 0.42 });
          }
          if (k !== 9 && k !== 8 && !hatOn) cook.add('stem', 'fruit', hex(k === 7 ? C.leaf : C.toast), key, cap([0, ty - 3 * s, 0], [-1.2 * s, ty + 5.5 * s, 0], 1.7 * s, 1.5 * s), [-4 * s, ty - 4 * s, -3 * s], [3 * s, ty + 8 * s, 3 * s], { cell: 0.38 });
          cook.hat('fruit', front, [0, open ? -R * 0.1 : 0], R * 0.42 * p.hatSize, p.hat, key, { spread: R * 0.46, ear: paint(0) });
          cook.limbs('fruit', front, c * 0.78, 4 * s, p.limbs, limbC, key, { stance: R * 0.34 });
        }
      }
//#page
      function flatCut(p) { return Math.round(p.cut) < 3; }
      var PARAMS = [
        choice('Fruit', 'fruit', 'Fruit', FRUITS), choice('Fruit', 'cut', 'How it is cut', CUTS), slider('Fruit', 'size', 'Size', ' mm', 40, 110, 1, 64), slider('Fruit', 'thick', 'Thickness', '×', 0.7, 1.8, 0.05, 1, { showIf: flatCut }), choice('Fruit', 'extra', 'Extra', EXTRAS, 0, { showIf: flatCut }),
        choice('Fruit', 'face', 'Face', FACES, 1), slider('Fruit', 'faceSize', 'Face size', '×', 0.7, 1.15, 0.05, 1, { showIf: hasFace }), choice('Fruit', 'hat', 'Hat', HATS, 0), slider('Fruit', 'hatSize', 'Hat size', '×', 0.7, 1.4, 0.05, 1, { showIf: function (p) { return p.hat > 0; } }), choice('Fruit', 'limbs', 'Arms and feet', LIMBS, 0, { showIf: function (p) { return !flatCut(p) || (Math.round(p.extra) !== 1 && Math.round(p.extra) !== 3); } }), choice('Fruit', 'plate', 'Served on', PLATES)
      ], PAINTS = [['Skin', 'cSkin'], ['Under the skin', 'cPith'], ['Flesh', 'cFlesh'], ['Seeds or pit', 'cSeed'], ['Stick or loop', 'cStick'], ['Plate', 'cPlate']];
      window.MM_GENERATOR = foodPage({
        build: buildFruit, tilt: 50, code: 'MM-149', category: 'FOOD // FRUIT', title: 'Fruit Slices', fileName: 'Fruit', view: [16, 40], faceView: [4, 58], hatView: [12, 34], table: 1.6, minFrame: 60, openGroups: ['Fruit'], hint: 'Tap the fruit to play with it', words: ['Juicy!', 'So fresh!', 'Squeeze me!', 'Fruity!', 'Yum!', 'Vitamin C!'],
        partNames: { skin: 'Skin', pith: 'Under the skin', flesh: 'Flesh', core: 'Middle', seeds: 'Seeds', pit: 'Pit', rays: 'Pineapple lines', tips: 'Leaf tips', leaf: 'Leaves', stem: 'Stem', stripes: 'Stripes', pores: 'Skin dots', stick: 'Stick', loop: 'Loop' }, parameters: PARAMS, paints: PAINTS,
        looks: looksOf(PARAMS, PAINTS, [['Happy orange', {}], ['Watermelon lolly', { fruit: 5, cut: 2, extra: 1, face: 2 }], ['Avo buddy', { fruit: 10, face: 1, limbs: 0 }], ['Whole pineapple', { fruit: 9, cut: 4, face: 12, limbs: 2 }], ['Open kiwi', { fruit: 4, cut: 3, face: 3, limbs: 1 }], ['Lemon slice', { fruit: 1, face: 8, extra: 3 }], ['Strawberry heart', { fruit: 7, face: 7 }], ['Dragon fruit', { fruit: 8, face: 6 }],
          ['Peachy', { fruit: 11, cut: 3, face: 2, limbs: 2 }], ['Teacher\'s apple', { fruit: 6, cut: 4, face: 1, limbs: 2 }], ['Lime wedge', { fruit: 2, cut: 1, face: 4 }], ['Melon party', { fruit: 5, cut: 4, hat: 5, face: 2, limbs: 3 }], ['Grapefruit', { fruit: 3, face: 5 }], ['Orange cat', { cut: 4, hat: 9, face: 5, limbs: 1 }], ['Pineapple ring', { fruit: 9, face: 9, plate: 6 }], ['Just a slice', { fruit: 0, face: 0 }]]),
        cats: [{ key: 'fruit', label: 'Fruits', items: FRUITS }, { key: 'cut', label: 'How it is cut', items: CUTS, view: [18, 30] }, { key: 'extra', label: 'Extras', items: EXTRAS, show: flatCut, view: [10, 56] }],
        own: function (p, k) { var f = FRUIT_OWN[Math.round(p.fruit)]; return { cSkin: f[0], cPith: f[1], cFlesh: f[2], cSeed: f[3], cStick: C.dough }[k]; },
        react: { fruit: ['drop', null, ['star', 'heart'], 0.1], cut: ['spin', null, ['drop']], extra: ['hop', null, ['star']], thick: ['swell'] },
        surprise: function (v) { return { hat: Math.random() < 0.6 ? 0 : v.hat, extra: Math.random() < 0.6 ? 0 : v.extra, plate: Math.random() < 0.6 ? 0 : v.plate, face: Math.max(1, v.face), cSkin: -1, cPith: -1, cFlesh: -1, cSeed: -1, cPlate: -1 }; }
      });
