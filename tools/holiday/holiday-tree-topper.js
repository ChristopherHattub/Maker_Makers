      // The spinner is the one of the first version, line for line: a socket for the tree tip with a mushroom post, and a bell printed in place around it.
      // Every side that faces down is a cone 36 degrees from upright (M). The star is a separate piece: it prints lying down and pushes on the peg.
      var M = 0.72, K1 = Math.sqrt(1 + M * M), RN = 4, NECK = 3, RH = 6.5, HW = 1.5, LEDGE = 3, PEG = 3.4, PEGH = 13, BACK = 5.2;
      var WINTER = [['#ffd23f', '#d7263d', '#ffffff', '#2f8f4a'], ['#e8f4ff', '#2f5bd8', '#ffffff', '#7cc7f5'], ['#ff8fc0', '#b79cf0', '#ffffff', '#8fe0c0'], ['#e0a82e', '#24613b', '#fdf1d6', '#d7263d'], ['#d7263d', '#ffffff', '#ffd23f', '#2f8f4a'], ['#fdf1d6', '#c98a45', '#ffffff', '#e0a82e']];
      var PAINTS = { cStar: /^star$/, cBell: /^bell$/, cBase: /^socket$/, cTrim: /^(trim|rim)$/ };
      //#sculpts star-puffy snowflake-puffy angel angel-wings ginger-man reindeer bow bell
      function works(p) {
        var g = p.spin ? p.clr : -0.5, gf = p.spin ? p.clr : -0.2, rbB = p.tipD / 2 + 1.5, rbT = Math.max(3.5, rbB - p.depth * 0.16), rc = rbB + 3, Rs = rc + 5;
        var Yn = p.depth + (rbT - RN) / M + 3.6, S0 = RN + M * Yn, Ys = (S0 - (Rs - LEDGE)) / M, Yf = Ys - (Rs - rc) / M, Yh0 = Yn + NECK, P2y = Yh0 + (RH - RN) / M, P1y = P2y + HW, P0y = P1y + RH / M, S0p = S0 + g * K1, yHT = P0y + g * K1 / M, yb = Ys + gf;
        var Sc = Math.max(M * yHT + RH + Math.max(g, 0) + 3.6, S0p + 2.4 * K1 + 2 * LEDGE), top = (Sc - 7) / M, h = g * (K1 - 1) / M;
        return { top: top, Sc: Sc, yb: yb, Rs: Rs, rc: rc, Yf: Yf,
          base: lathe([[rc, 0], [rc, Yf], [Rs, Ys], [RN + M * (Yn - Ys), Ys], [RN, Yn], [RN, Yh0], [RH, P2y], [RH, P1y], [0, P0y]]), bore: lathe([[rbB, -9], [rbB, 0], [rbT, p.depth], [0, p.depth + rbT / M]]),
          room: lathe([[S0p - M * (yb - 6), yb - 6], [RN + g, (S0p - RN - g) / M], [RN + g, Yh0 - h], [RH + g, Yh0 + (RH - RN) / M - h], [RH + g, P1y + h], [0, yHT]]) };
      }
      // Heads, facing +z, about 20 mm: an outline with a height that follows it, or a sculpt pressed flat on its back
      function gem2(x, y) { return poly2([[0, -10], [9.4, 1.6], [5, 7.6], [-5, 7.6], [-9.4, 1.6]])(x, y); }
      function twinkle2(x, y) { x = Math.abs(x); y = Math.abs(y); var a = Math.max(x * 0.94 + y * 0.33 - 3.4, 0), b = Math.max(x * 0.33 + y * 0.94 - 3.4, 0); return Math.min(poly2T(x, y), 9); }
      var poly2T = poly2([[0, 11.5], [2.5, 2.5], [8.6, 0], [2.5, -2.5], [0, -11.5], [-2.5, -2.5], [-8.6, 0], [-2.5, 2.5]]);
      var LOW = [-5.2, -8.6, -8.6, -9.6, 0, -9.4, -6, -5, -7]; // where the neck of the peg meets each head
      function headOf(p) {
        var k = p.starR / 11, b = BACK / k, s = p.head, five = star2(5, 11, 5.4 - p.pointy * 0.028), heart = heart2(9.6), f, puff = 3 + p.puff * 0.035;
        function domed(g, h) { return function (x, y, z) { var d = g(x, y), t = clamp(-d / 4.2, 0, 1); return Math.max(d, (z - h * (0.22 + 0.78 * Math.sqrt(1 - (1 - t) * (1 - t)))) * 0.7); }; }
        function cutGem(g, slope) { return function (x, y, z) { var d = g(x, y); return Math.max(d, (z - 0.9 + d * slope) * 0.8, z - 4.4); }; }
        function pressed(name, at, m) { var q = put(blend(name), at, 0, m); return function (x, y, z) { return q(x, y, Math.max(z, 0)); }; }
        if (s === 0) f = domed(five, puff); if (s === 1) f = cutGem(poly2T, 1.35); if (s === 2) f = domed(heart, puff + 0.6); if (s === 3) f = pressed('snowflake-puffy', [0, 0, 0.4], 1); if (s === 4) f = pressed('angel', [0, -13, 0], 0.68);
        if (s === 5) f = cutGem(gem2, 0.8); if (s === 6) f = pressed('reindeer', [0, -2, 0], 1); if (s === 7) f = pressed('ginger-man', [0, 0, 0.4], 1.05); if (s === 8) f = pressed('bow', [0, 0, 0], 1);
        return { k: k, b: b, f: function (x, y, z) { return Math.max(f(x, y, z), -z - b); }, flat: s === 0 ? five : s === 2 ? heart : s === 1 ? poly2T : s === 5 ? gem2 : null };
      }
      function buildTopper(p, draft) {
        var C = WINTER[p.scheme], F = new Fig(p, draft, [-62, 62, 0, 230, -45, 45], 0.55), L = works(p), top = L.top;
        // Socket and bell keep their shape to a tenth of a millimetre: a finer grid, and no props in the gap
        F.on('base').add('socket', function (x, y, z) { var r = Math.hypot(x, z), ring = p.collar && L.Yf > 14 ? Math.max(r + Math.abs(y - 7) * 0.8 - L.rc - 2.4, r - L.rc - 1.6) : 9; return Math.max(Math.min(L.base(x, y, z), ring), -L.bore(x, y, z), -y); }, C[3], { fine: 0.42, free: true });
        var N = 18, cone = function (x, y, z, up) { return (Math.hypot(x, z) + M * y - L.Sc - (up || 0)) / K1; };
        var skin = function (x, y, z) { var q = cone(x, y, z), t = clamp((top - y) / 22, 0, 1); if (p.bell === 1) q -= 0.9 * t * (1 + Math.cos(Math.atan2(x, z) * N)) / 2; if (p.bell === 2) q -= 1.1 * t * Math.abs(Math.sin(Math.atan2(x, z) * 6)); return q; };
        var bell = function (x, y, z) { var r = Math.hypot(x, z), q = Math.max(skin(x, y, z), y - top, L.yb - y, r - L.Rs - Math.max(0, y - L.yb) * M); return Math.max(q, -L.room(x, y, z)); };
        var peg = function (x, y, z) { return Math.max((Math.abs(x) + Math.abs(z) - PEG + 0.5 * clamp((y - top - PEGH + 2) / 2, 0, 1)) * 0.707, y - top - PEGH, top - 1 - y); };
        F.on('spinner').add('bell', function (x, y, z) { return Math.min(bell(x, y, z), peg(x, y, z)); }, C[1], { fine: 0.42, free: true });
        var hugs = function (x, y, z, up) { return Math.max(skin(x, y, z) - up, -skin(x, y, z) - 0.8, y - top + 0.01, L.yb + 0.8 - y, Math.hypot(x, z) - L.Rs - (y - L.yb) * M * 0.9, -L.room(x, y, z) + 0.6); };
        if (p.trim === 1) F.add('trim', function (x, y, z) { var a = Math.atan2(x, z); return Math.max(hugs(x, y, z, 1), y - top, top - 7 - 4.2 * Math.pow(Math.abs(Math.cos(a * 4.5)), 1.4) - y); }, C[2], { fine: 0.4, drop: 3 });
        if (p.trim === 2) F.add('trim', function (x, y, z) { var a = Math.atan2(x, z) * 8 / TAU + y * 0.045; a = Math.abs(a - Math.floor(a) - 0.5) - 0.25; return Math.max(hugs(x, y, z, 0.7), a * TAU / 8 * Math.hypot(x, z)); }, C[2], { fine: 0.4, drop: 3 });
        if (p.trim >= 3) { var dots = []; [0.24, 0.56].forEach(function (t, j) { var n = j ? 9 : 7, y = top - (top - L.yb) * (0.18 + t); for (var i = 0; i < n; i++) dots.push([(i + j / 2) / n * TAU, y]); }); var form = p.trim === 3 ? disc2(1.9) : p.trim === 4 ? star2(5, 3, 1.4) : STICKERS.snow(3.4); F.add('trim', function (x, y, z) { var r = Math.hypot(x, z), a = Math.atan2(x, z), d = 9; if (Math.abs(cone(x, y, z)) > 5) return 5; dots.forEach(function (q) { var u = a - q[0]; u -= Math.round(u / TAU) * TAU; d = Math.min(d, form(u * r, (y - q[1]) * K1)); }); return Math.max(d, hugs(x, y, z, 0.9)); }, C[2], { fine: 0.34, drop: 3 }); }
        // The head, with a square hole that slips on the peg; the peg stops it from turning, so the whole star spins with the bell
        var H = headOf(p), k = H.k, up = top + 0.4 - LOW[p.head] * k + (p.head === 4 ? 13 * 0.68 * k : 3.2), low = top + 0.4;
        if (p.head === 4) up = low + 13 * k;
        var hole = function (x, y, z) { return Math.max((Math.abs(x) + Math.abs(z) - PEG - p.fit * 1.414) * 0.707, y - low - PEGH - 0.6, low - 2 - y); }, body = function (x, y, z) { return H.f(x / k, (y - up) / k, z / k) * k; };
        var neck = function (x, y, z) { return Math.max(Math.hypot(x, Math.max(z, 0)) - 6.6 + 0.9 * clamp((y - low - PEGH) / 3, 0, 1), Math.abs(x) - 6.2, low - y, y - low - PEGH - 2.6, -z - BACK); };
        F.on('head').add('star', function (x, y, z) { return Math.max(body(x, y, z), -hole(x, y, z), p.head === 4 ? low - y : -9); }, p.head === 7 ? '#b5713a' : p.head === 6 ? '#8a5a3c' : p.head === 4 ? '#ffffff' : C[0], { free: true, fine: 0.45 });
        F.add('neck', function (x, y, z) { return Math.max(neck(x, y, z), -hole(x, y, z), p.head === 4 ? body(x, y, z) - 0.6 : -9); }, p.head === 4 ? '#ffffff' : C[2], { free: true, fine: 0.42 });
        if (p.rim && H.flat) F.add('rim', function (x, y, z) { var d = H.flat(x / k, (y - up) / k) * k, b = body(x, y, z); return Math.max(Math.abs(d + 3.1) - 0.9, b - 0.8, -b - 1.2, -hole(x, y, z), neck(x, y, z) < 0 ? 1 : -9); }, C[2], { free: true, fine: 0.38, box: [-60, 60, 0, 230, 0, 45] });
        var gold = '#e0a82e', dark = '#20242e', free = { free: true, fine: 0.32 };
        function on(list) { return any(list.map(function (q) { return ball([q[0] * k, up + q[1] * k, F.front(q[0] * k, up + q[1] * k)[2] + (q[3] || 0) * k], q[2] * k); })); }
        if (p.head === 4) { // angel: face, hair, wings and halo
          var hy = low + 0.68 * 25 * k, R = 3.7 * k, m = 0.68 * k, skinBall = ball([0, hy, 0], R), flatBack = function (f) { return function (x, y, z) { return Math.max(f(x, y, Math.max(z, 0)), -z - BACK); }; };
          F.add('wings', flatBack(put(blend('angel-wings'), [0, low, -1], 0, m * 1.15)), C[0], { free: true, fine: 0.42 });
          F.on('face').add('skin', flatBack(skinBall), '#f2c9a5', { free: true, fine: 0.4 }); F.add('hair', function (x, y, z) { var q = skinBall(x, y, Math.max(z, 0)) - 0.9 * m; return Math.max(q, -Math.max(Math.hypot(x / 0.95, (y - hy + R * 0.22)) - R * 0.86, 1.2 - z), -z - BACK); }, ['#c98a45', '#fdf1d6', '#6b4226', '#20242e', '#e0a82e', '#6b4226'][p.scheme], { free: true, fine: 0.36 });
          F.add('halo', flatBack(function (x, y, z) { return Math.hypot(Math.hypot(x, y - hy - R * 1.28) - R * 0.62, Math.max(z - 1, 0)) - 0.8 * m; }), gold, { free: true, fine: 0.36 });
          F.eyes(3, R * 0.36, hy - R * 0.2, R * 0.15); F.smile(0, hy - R * 0.44, R * 0.2, R * 0.12, R * 0.05, dark);
        } else if (p.head === 6) { F.add('nose', on([[0, -4.6, 1.15, 0.2]]), '#d7263d', free); F.eyes(0, 2.2 * k, up - 0.6 * k, 0.8 * k); }
        else if (p.head === 7) { F.add('icing', on([[0, 0.8, 0.62], [0, -1.8, 0.62]]), '#ffffff', free); F.eyes(1, 1.35 * k, up + 7.2 * k, 0.55 * k); F.smile(0, up + 6 * k, 1.2 * k, 0.8 * k, 0.24 * k, '#ffffff'); }
        else if (p.face && H.flat) { var fy = up + [0.6, 0.6, 1.6, 0, 0, 1.4, 0, 0, 0][p.head] * k; F.eyes([0, 0, 3, 2][p.face], 1.95 * k, fy, 0.75 * k); if (p.face < 3) F.smile(0, fy - 0.9 * k, 0.9 * k, 0.7 * k, 0.2 * k, dark); F.add('blush', any([-1, 1].map(function (s) { return F.lay(ell([0, 0, 0], [0.8 * k, 0.5 * k, 0.7]), s * 3.1 * k, fy - 1.1 * k); })), '#ff9dbb', free); }
        F.R.entries.forEach(function (e) { if (e.bone === 'face') e.bone = 'head'; });
        return F.done({ print: { head: [[L.Rs + p.starR + 14, BACK, up], -90] }, top: top });
      }
      //#page
      var TWIRL = { v: 0, a: 0 };
      holidayPage({
        code: 'MM-107', category: 'CHRISTMAS // TREE DECOR', title: 'Holiday Tree Topper', fileName: 'Holiday_Tree_Topper', minFrame: 130, print: true,
        partNames: { socket: 'Socket for the tree tip', bell: 'Spinning bell', trim: 'Pattern on the bell', star: 'Star', neck: 'Star foot', rim: 'Star outline', wings: 'Wings', skin: 'Face', hair: 'Hair', halo: 'Halo', nose: 'Nose', icing: 'Icing', eyes: 'Eyes', shine: 'Eye sparkle', mouth: 'Mouth', blush: 'Cheeks' },
        styles: { view: [14, 8], hint: 'Tap the topper to make it spin', cats: [{ key: 'head', label: 'On top' }, { key: 'face', label: 'Faces' }, { key: 'rim', label: 'Outline' }, { key: 'trim', label: 'Bell pattern' }, { key: 'bell', label: 'Bell shape' }, { key: 'scheme', label: 'Colors' }] },
        paints: [['Star', 'cStar'], ['Bell', 'cBell'], ['Pattern', 'cTrim'], ['Socket', 'cBase']],
        parameters: [
          opt('Style', 'head', 'On top', ['Puffy star', 'Crystal twinkle', 'Heart', 'Snowflake', 'Angel', 'Gem', 'Reindeer', 'Gingerbread', 'Bow'], 0), opt('Style', 'face', 'Face', ['None', 'Sparkly smile', 'Happy', 'Sleepy'], 1, function (p) { return [0, 1, 2, 5].indexOf(p.head) >= 0; }), opt('Style', 'rim', 'Outline', ['Off', 'On'], 0, function (p) { return [0, 1, 2, 5].indexOf(p.head) >= 0; }), opt('Style', 'trim', 'Pattern', ['Plain', 'Icing drips', 'Candy stripes', 'Dots', 'Stars', 'Snowflakes'], 1), opt('Style', 'bell', 'Bell', ['Smooth', 'Fluted', 'Petals'], 0), opt('Style', 'scheme', 'Colors', ['Merry gold', 'Winter ice', 'Candy', 'Evergreen', 'Peppermint', 'Gingerbread'], 0),
          num('Star', 'starR', 'Star size (radius)', 24, 52, 36, ' mm', 1), num('Star', 'puff', 'How puffy', 20, 100, 60, '%', 5, function (p) { return p.head === 0 || p.head === 2; }), num('Star', 'pointy', 'Pointed arms', 0, 60, 10, '%', 5, function (p) { return p.head === 0; }), num('Star', 'fit', 'Room around the peg', 0.1, 0.4, 0.2, ' mm', 0.05),
          num('Socket', 'tipD', 'Tree tip width', 10, 30, 18, ' mm', 1), num('Socket', 'depth', 'Socket depth', 30, 70, 38, ' mm', 1), opt('Socket', 'collar', 'Socket collar', ['Plain', 'Ring'], 1), opt('Spinner', 'spin', 'Spins on its socket', ['Fixed', 'Spins'], 1), num('Spinner', 'clr', 'Print clearance', 0.3, 0.6, 0.4, ' mm', 0.05, function (p) { return p.spin === 1; })
        ],
        presets: [['Smiling star', {}], ['Winter snowflake', { head: 3, scheme: 1, trim: 5 }], ['Little angel', { head: 4, scheme: 3, trim: 4, bell: 1 }], ['Candy heart', { head: 2, scheme: 2, trim: 2, face: 2 }], ['Crystal twinkle', { head: 1, scheme: 1, trim: 4, face: 0, rim: 1, bell: 1 }], ['Red-nosed reindeer', { head: 6, scheme: 3, trim: 1 }], ['Gingerbread', { head: 7, scheme: 5, trim: 3, bell: 2 }], ['Big bow', { head: 8, scheme: 4, trim: 2 }], ['Sleepy gem', { head: 5, scheme: 2, face: 3, trim: 3 }], ['Classic gold star', { face: 0, rim: 1, trim: 0, bell: 1, scheme: 3, pointy: 45 }], ['Mini tree', { starR: 26, tipD: 11, depth: 30, spin: 0 }]],
        tap: function (b) { if (b === 'base') return; TWIRL.v = 14; Stage.knock([520, 660, 780, 1040]); Stage.burst(['spark', 'star'], 'head', 10); return true; },
        tick: function (B, t, dt, rig, M) { if (Math.abs(TWIRL.v) < 0.05) { TWIRL.v = 0; TWIRL.a *= 0.9; if (Math.abs(TWIRL.a) < 0.01) { TWIRL.a = 0; return false; } } else { TWIRL.a += TWIRL.v * dt; TWIRL.v *= Math.exp(-dt * 1.1); if (TWIRL.v < 0.4) { TWIRL.a -= Math.round(TWIRL.a / TAU) * TAU; TWIRL.v = 0; } } ['spinner', 'head'].forEach(function (n) { if (B[n]) B[n].premultiply(M.b.makeRotationY(TWIRL.a)); }); return true; }
      }, buildTopper);
