      // Spinners: the middle is a cap that prints inside a ring with a V groove (so it cannot fall out), or a seat for a 608 bearing.
      var SPIN = [['#2f5bd8', '#ffffff', '#ffd23f'], ['#ffffff', '#2f5bd8', '#7cc7f5'], ['#ffd23f', '#2f5bd8', '#ffffff'], ['#ff8fc0', '#ffffff', '#ffd23f'], ['#b79cf0', '#ffd23f', '#ffffff'], ['#8fe0c0', '#ffffff', '#ff8fc0'], ['#d99a52', '#ff8fc0', '#ffffff']];
      var PAINTS = { cBody: /^(body|ring|dough)$/, cCap: /^(cap|pads)$/, cPictures: /^(pictures|icing|frosting)$/ };
      //#sculpts star-david dove
      var WHIZ = { v: 0, a: 0 };
      function buildSpinner(p, F) {
        var C = SPIN[p.scheme], deep = p.middle === 1 || (p.ends === 1 && p.pocket > 21), T = deep ? Math.max(p.thick, 8.6) : p.thick, bearing = p.middle === 1, H = p.hub, V = 1.6, seat = 11 + p.fit, Rc = bearing ? seat + 3 : H + V + 3, N = p.style === 2 ? 6 : p.arms, R = Math.max(p.radius, Rc + (p.style === 2 ? 18 : 14)), lr = Math.min(p.lobe / 2, (R - Rc) * 0.62), at = R - lr, room, i, g, disc = disc2(Rc + 2.4);
        function around(f, r) { return function (x, y) { var a = Math.atan2(x, y), s = TAU / N, q = a - Math.round(a / s) * s, l = Math.hypot(x, y); return f(l * Math.sin(q), l * Math.cos(q) - r); }; }
        function soft(a, b, k) { return function (x, y) { var u = a(x, y), v = b(x, y), h = Math.max(k - Math.abs(u - v), 0) / k; return Math.min(u, v) - h * h * k / 4; }; }
        room = lr - 1.8;
        if (p.style === 1) { lr = Math.min(R / (1 + 1 / Math.sin(Math.PI / Math.max(N, 4))) * 1.12, R - Rc + 4); at = R - lr; room = Math.min(lr, R - Rc - 1) - 2.4; g = soft(disc2(at), around(disc2(lr), at), 2); }
        else if (p.style === 2) { at = R * 0.68; room = R * 0.16 - 1; g = off2(david2(R - 2), 1.6); }
        else if (p.style === 3) { at = (R + Rc) / 2; room = (R - Rc) / 2 - 2; g = function (x, y) { return (Math.hypot(x, y) - R + 2 - 2 * clamp(Math.cos(Math.atan2(x, y) * N * 4) * 2.4, -1, 1)) * 0.8; }; }
        else if (p.style === 4) { var blade = around(function (x, y) { return rod2([0, 0], [0, at], Rc * 0.9, lr * 0.8)(x, y); }, 0); g = soft(disc, function (x, y) { var l = Math.hypot(x, y), a = clamp((l - Rc) / (R - Rc), 0, 1.1) * 0.9, c = Math.cos(a), s = Math.sin(a); return blade(c * x - s * y, s * x + c * y) * 0.75; }, 5); room = lr * 0.8 - 1.8; }
        else if (p.style === 5) { at = (R + Rc) / 2; room = (R - Rc) / 2 - 2.4; g = disc2(R); }
        else if (p.style === 6) { var dr = (R - Rc) * 0.62; at = R - dr; room = dr * 0.42; g = soft(disc, around(function (x, y) { return dreidel2(dr)(x, -y) - 0.8; }, at - 0.8), 3); }
        else if (p.style === 7) { at = R - lr * 1.3; room = lr * 0.55; g = soft(disc, around(off2(move2(drop2(lr * 1.5), 0, 0), 1), at), 6); }
        else g = soft(disc, soft(around(disc2(lr), at), around(function (x, y) { return Math.max(Math.abs(x) - lr * 0.62, Math.abs(y + at / 2) - at / 2); }, at), 5), 9);
        var e = R + 6, box = [-e, -e, e, e], twist = p.style === 4 ? clamp((at - Rc) / (R - Rc), 0, 1.1) * 0.9 : 0; g = baked(g, -e - 1, -e - 1, e + 1, e + 1, 0.3);
        var spots = []; for (i = 0; i < N; i++) { var a = TAU / 4 - i * TAU / N - twist; spots.push([at * Math.cos(a), at * Math.sin(a), a]); }
        // Room for coins or weights in the arms
        var pr = Math.min(p.pocket / 2, room + (p.style === 0 ? 0 : 0.4)), pits = p.ends && pr >= 3 ? spots.slice(0, p.style === 3 || p.style === 5 ? N : N) : [], hole = function (x, y) { var d = 99; for (var i = 0; i < pits.length; i++) d = Math.min(d, Math.hypot(x - pits[i][0], y - pits[i][1]) - pr); return d; };
        var solid = minus2(g, disc2(Rc - 0.4)), open = pits.length ? minus2(solid, hole) : solid, o = { box: box, cell: 0.32 }, name = p.style === 5 ? 'dough' : 'body';
        F.plate(name, off2(p.ends === 2 ? open : solid, -0.45), 0, 0.5, C[0], o); if (pits.length && p.ends === 1) F.plate(name, solid, 0.4, 1.3, C[0], o); F.plate(name, open, pits.length && p.ends === 1 ? 1.2 : 0.4, T, C[0], { box: box, cell: 0.32, soft: 1 });
        // The ring round the middle, and what turns in it
        var y1 = Math.max(0.6, Math.min(1.6, (T - 2 * V - 1.6) / 2)), inner = bearing ? [[9, 0], [9, 0.8], [seat, 0.8], [seat, T - 0.4], [seat + 0.4, T]] : [[H + 0.4, 0], [H, 0.4], [H, y1], [H + V, y1 + V], [H + V, T - y1 - V], [H, T - y1], [H, T - 0.4], [H + 0.4, T]];
        F.hoop('ring', [[Rc, T], [Rc, 0]].concat(inner), C[0]);
        var top = T;
        if (bearing) [-1, 1].forEach(function (s) { F.turned('pads', [[7.2, 0], [7.8, 0.6], [7.8, 1.6], [3.9, 1.6], [3.9, 5.2], [3.4, 5.8]], s * 10, R + 14, C[1], 64); });
        else {
          var c = p.gap, u = c * (Math.SQRT2 - 1), rh = H - c, rm = H + V - c, prof = [[rh - 0.4, 0], [rh, 0.4], [rh, y1 + u], [rm, y1 + V + u], [rm, T - y1 - V - u], [rh, T - y1 - u], [rh, T - 0.4], [rh - 0.4, T]], w;
          if (p.cap === 1) for (w = 1; w <= 8; w++) prof.push([(rh - 1.2) * (1 - w / 8.5), T + 1.6 * (1 - (1 - w / 8) * (1 - w / 8))]);
          if (p.cap === 0) { // a dish for the fingertip
            F.hoop('cap', [[0.001, 0]].concat(prof, [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (w) { var r = (rh - 1.4) * (1 - w / 8); return [Math.max(r, 0.001), T - 1.3 * (1 - (1 - w / 8) * (1 - w / 8))]; })), C[1]);
          } else F.turned('cap', prof, 0, 0, C[1], 96);
          if (p.cap === 2) F.face(1, 0, rh * 0.12, rh * 0.36, T); if (p.cap === 3) F.plate('pictures', baked(davidLine2(rh * 0.82, rh * 0.15), -rh, -rh, rh, rh, 0.12), T - 0.4, T + 0.8, C[2], { box: [-rh, -rh, rh, rh], cell: 0.18 }); if (p.cap === 4) F.plate('flame', baked(drop2(rh * 0.78), -rh, -rh, rh, rh, 0.12), T - 0.4, T + 1.2, '#ffb02e', { box: [-rh, -rh, rh, rh], cell: 0.18, soft: 0.6 });
        }
        // Icing for the donut, and one picture on every arm
        if (p.style === 5) { F.plate('icing', minus2(function (x, y) { return (Math.hypot(x, y) - R + 4 - 1.5 * Math.sin(Math.atan2(y, x) * 9)) * 0.9; }, off2(union2(disc2(Rc - 0.2), pits.length ? hole : disc2(1)), 1)), T - 0.6, T + 0.9, C[1], { box: box, cell: 0.3, soft: 0.8 }); top = T + 0.9; }
        if (p.marks && !pits.length) {
          var letters = p.marks === 1 ? 'NGHS' : (p.words || '').replace(/\s/g, ''), k = Math.max(room, 3);
          spots.forEach(function (s, i) {
            var B = [s[0] - k * 1.5, s[1] - k * 1.5, s[0] + k * 1.5, s[1] + k * 1.5], turn = s[2] * 360 / TAU - 90, q = null, y = top - 0.4, hi = top + p.raise;
            if (p.marks === 1) q = heb2(letters[i % 4], k * 1.45); if (p.marks === 2 && letters.length) { var word = text2(FONTS[p.font][0], [letters[i % letters.length]], k * 1.4, {}); if (word) q = word.g; }
            if (p.marks === 3) q = baked(star2(5, k * 0.95, k * 0.5), -k * 1.5, -k * 1.5, k * 1.5, k * 1.5, 0.15); if (p.marks === 4) q = baked(davidLine2(k, k * 0.2), -k * 1.5, -k * 1.5, k * 1.5, k * 1.5, 0.12);
            if (q) F.plate('pictures', move2(q, s[0], s[1], turn), y, hi, C[2], { box: B, cell: 0.2, soft: Math.min(0.4, p.raise / 2) });
            if (p.marks === 5) { var c = Math.cos(turn * TAU / 360), z = Math.sin(turn * TAU / 360); Flat.prototype.face.call({ plate: function (n, f, a, b, col, o2) { F.plate(n, function (x, y) { x -= s[0]; y -= s[1]; return f(c * x + z * y, c * y - z * x); }, a, b, col, { box: B, cell: o2.cell }); } }, 1 + i % 3, 0, k * 0.2, k * 0.5, top); }
          });
        }
      }
      //#page
      flatPage({
        code: 'MM-159', category: 'HANUKKAH // FIDGET', title: 'Hanukkah Fidgets', fileName: 'Hanukkah_Spinner', minFrame: 70, idle: ['hop'],
        partNames: { body: 'Spinner', dough: 'Donut', ring: 'Ring', cap: 'Turning cap', pads: 'Bearing caps', pictures: 'Pictures', icing: 'Icing', flame: 'Flame', eyes: 'Eyes', shine: 'Eye sparkle', mouth: 'Mouth', blush: 'Cheeks' },
        styles: { hint: 'Tap the spinner to give it a spin', cats: [{ key: 'style', label: 'Spinners' }, { key: 'marks', label: 'On the arms', with: { ends: 0 } }, { key: 'cap', label: 'Middle cap' }, { key: 'ends', label: 'Arm ends' }, { key: 'scheme', label: 'Colors' }] },
        texts: [{ key: 'words', label: 'Name (one letter on each arm)', value: 'LEO', max: 8, hint: 'Your name', showIf: function (p) { return p.marks === 2; } }],
        paints: [['Spinner', 'cBody'], ['Cap', 'cCap'], ['Pictures', 'cPictures']],
        parameters: [opt('Style', 'style', 'Spinner', ['Round arms', 'Flower', 'Star of David', 'Gear', 'Swirl', 'Donut', 'Dreidels', 'Flames'], 0), opt('Style', 'marks', 'On the arms', ['Nothing', 'Dreidel letters', 'Your name', 'Stars', 'Stars of David', 'Faces'], 1, function (p) { return p.ends === 0; }), opt('Style', 'cap', 'Cap', ['Finger dish', 'Dome', 'Face', 'Star of David', 'Flame'], 3, function (p) { return p.middle === 0; }), opt('Style', 'ends', 'Arm ends', ['Closed', 'Coin pockets', 'Holes'], 0), opt('Style', 'middle', 'Middle', ['Prints in place', '608 bearing'], 0), opt('Style', 'scheme', 'Colors', ['Blue', 'White', 'Gold', 'Pink', 'Lavender', 'Mint', 'Donut'], 0), fontParam(0, function (p) { return p.marks === 2; }),
          num('Shape', 'arms', 'Arms', 2, 8, 4, '', 1, function (p) { return p.style !== 2; }), num('Shape', 'radius', 'Spinner radius', 28, 60, 38, ' mm', 1), num('Shape', 'thick', 'Thickness', 6, 12, 7.4, ' mm', 0.2), num('Shape', 'lobe', 'Arm width', 12, 34, 21, ' mm', 1, function (p) { return p.style === 0 || p.style === 4 || p.style === 7; }), num('Shape', 'pocket', 'Pocket width (a US penny is 19.1)', 6, 26, 19.6, ' mm', 0.1, function (p) { return p.ends > 0; }), num('Shape', 'raise', 'Picture height', 0.4, 1.6, 0.8, ' mm', 0.1),
          num('Fit', 'hub', 'Cap radius', 8, 14, 10, ' mm', 0.5, function (p) { return p.middle === 0; }), num('Fit', 'gap', 'Gap round the cap', 0.25, 0.6, 0.35, ' mm', 0.05, function (p) { return p.middle === 0; }), num('Fit', 'fit', 'Extra room for the bearing', 0, 0.3, 0.1, ' mm', 0.05, function (p) { return p.middle === 1; })],
        presets: [['Dreidel letters', {}], ['Star of David', { style: 2, scheme: 2, marks: 0, cap: 2, radius: 40 }], ['Smiley flower', { style: 1, scheme: 3, marks: 5, arms: 5, cap: 2, radius: 40 }], ['Jelly donut', { style: 5, scheme: 6, marks: 3, arms: 6, cap: 1 }], ['Dreidel trio', { style: 6, arms: 3, scheme: 1, marks: 4, radius: 46 }], ['Ring of fire', { style: 7, arms: 6, scheme: 2, marks: 0, cap: 4, radius: 42, lobe: 16 }], ['Swirl', { style: 4, arms: 3, scheme: 4, marks: 3, cap: 1 }], ['Penny weights', { ends: 1, arms: 3, radius: 44, lobe: 25, scheme: 0, cap: 3 }], ['Bearing spinner', { middle: 1, style: 0, arms: 3, scheme: 5, marks: 5 }], ['Name spinner', { marks: 2, arms: 3, style: 1, scheme: 4, cap: 2 }]],
        tap: function () { WHIZ.v = 16; Stage.knock([520, 660, 820]); return true; },
        tick: function (B, t, dt, rig, M) { if (!WHIZ.v) return false; WHIZ.a += WHIZ.v * dt; WHIZ.v *= Math.exp(-dt * 0.45); if (WHIZ.v < 0.6) { WHIZ.v = 0; WHIZ.a = 0; return false; } var b = rig.box.ring, z = (b[2] + b[5]) / 2, x = (b[0] + b[3]) / 2; Object.keys(B).forEach(function (n) { if (n === 'pads' || n === 'cap') return; B[n].multiply(M.b.makeTranslation(x, 0, z)); B[n].multiply(M.b.makeRotationY(WHIZ.a)); B[n].multiply(M.b.makeTranslation(-x, 0, -z)); }); return true; }
      }, buildSpinner);
