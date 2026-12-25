      // Turn the knob: a 14-tooth gear drives a 56-tooth wheel, and a coloured band on the wheel comes up behind one more flame window every 20 degrees.
      // Gears, clearances and the band are worked out together (see docs/hanukkah.md): change them only with care.
      var TOY = [['#2f5bd8', '#ffd23f', '#ffffff', '#7cc7f5'], ['#ffffff', '#ffb02e', '#2f5bd8', '#2f5bd8'], ['#c98a45', '#ffd23f', '#6b4226', '#fdf1d6'], ['#b79cf0', '#ffd23f', '#ff8fc0', '#ffffff'], ['#1f3a7a', '#ff9a3c', '#ffd23f', '#7cc7f5'], ['#8fe0c0', '#ff8fc0', '#ffffff', '#ffd23f']];
      var PAINTS = { cFront: /^plate$/, cLight: /^band$/, cDrawing: /^(drawing|numbers)$/, cKnob: /^knob/ };
      //#sculpts star-david dove oil-jug donut-round
      var MOD = 2, NW = 56, NP = 14, RF = 46, STEP = 20 * TAU / 360, RW = MOD * NW / 2, RP = MOD * NP / 2, PINY = -(RW + RP), TG = 2.4, ZG = 0.4;
      var NIGHT = { a: 0, want: 0 };
      function gear(z, phi, play, cx, cy) { // involute flanks, flat tips
        var rp = MOD * z / 2, ra = rp + MOD, rd = Math.max(rp - 1.25 * MOD, rp * 0.45), slant = 20 * TAU / 360, rb = rp * Math.cos(slant), inv = function (a) { return Math.tan(a) - a; }, th = Math.PI / (2 * z) - play / (4 * rp), pts = [], radii = [rd], r0 = Math.max(rd, rb), k, i;
        function half(r) { return r <= rb ? th + inv(slant) : th - (inv(Math.acos(rb / r)) - inv(slant)); }
        function add(r, a) { pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
        for (k = r0 === rd ? 1 : 0; k <= 5; k++) radii.push(r0 + (ra - r0) * k / 5);
        for (i = 0; i < z; i++) {
          var c = phi + i * TAU / z; radii.forEach(function (r) { add(r, c - half(r)); }); radii.slice().reverse().forEach(function (r) { add(r, c + half(r)); });
          var a = c + half(rd), b = c + TAU / z - half(rd); for (k = 1; k <= 2; k++) add(rd, a + (b - a) * k / 3);
        }
        return pts;
      }
      function ringPts(r, n, cx, cy) { var l = []; for (var i = 0; i < n; i++) l.push([(cx || 0) + r * Math.cos(i / n * TAU), (cy || 0) + r * Math.sin(i / n * TAU)]); return l; }
      function buildToy(p, F) {
        var C = TOY[p.scheme], g = p.clear, under = TG + ZG, top = under + p.skin, k, i, box = [-74, -92, 74, 84], W = [];
        for (k = 0; k < 8; k++) W.push((20 + k * 20) * TAU / 360);
        // The wheel, printed at "no lights yet": the band waits just below the first window
        var g1 = W[0] - 9 * TAU / 360, g0 = g1 - 168 * TAU / 360, band = [];
        F.cut('wheel', gear(NW, 0, p.backlash, 0, 0), [ringPts(3.2 + g, 40)], 0, TG - 0.2, C[2] === '#ffffff' ? C[0] : C[2] === C[1] ? C[0] : C[2]);
        for (i = 0; i <= 90; i++) band.push([(RF + 6.8) * Math.cos(g0 + (g1 - g0) * i / 90), (RF + 6.8) * Math.sin(g0 + (g1 - g0) * i / 90)]); for (i = 90; i >= 0; i--) band.push([(RF - 8) * Math.cos(g0 + (g1 - g0) * i / 90), (RF - 8) * Math.sin(g0 + (g1 - g0) * i / 90)]);
        F.cut('band', band, [], 1, TG, C[1]);
        // The small gear, its shaft up through the front and the thumb wheel on top
        F.cut('knob', gear(NP, 15 * TAU / 360, p.backlash, 0, PINY), [], 0, TG - 0.2, C[3]); F.turned('knob', [[3.2, 0.5], [3.2, top + ZG + 0.6]], 0, -PINY, C[3], 40);
        var R = p.knob, y0 = top + ZG, edge = p.handle === 1 ? function (x, y) { return (Math.hypot(x, y) - R * (0.9 + 0.1 * Math.cos(5 * Math.atan2(x, y)))) * 0.9; } : p.handle === 2 ? baked(off2(david2(R - 1), 0.8), -R - 1, -R - 1, R + 1, R + 1, 0.2) : p.handle === 3 ? disc2(R) : function (x, y) { return Math.hypot(x, y) - R + 0.5 - 0.5 * Math.cos(10 * Math.atan2(y, x)); };
        var tall = R - 3.2; F.solid('knobTop', function (x, y, z) { y -= PINY; var d = edge(x, y); return Math.max(Math.max(d, Math.hypot(x, y) - 3.2 - (z - y0)), y0 - z, z - y0 - tall - 2.2, (d + z - y0 - tall - 1.4) * 0.72); }, C[3], { box: [-R - 2, PINY - R - 2, R + 2, PINY + R + 2], bed: y0 - 0.6, top: y0 + tall + 3, cell: 0.4, free: true });
        var kt = y0 + tall + 2.2;
        if (p.handle === 3) { F.plate('icing', function (x, y) { y -= PINY; return Math.max(Math.hypot(x, y) - R * 0.82 - R * 0.07 * Math.sin(7 * Math.atan2(y, x)), R * 0.24 - Math.hypot(x, y)); }, kt - 0.4, kt + 1, '#ff8fc0', { box: [-R, PINY - R, R, PINY + R], cell: 0.25, soft: 0.6 }); var sp = []; for (i = 0; i < 9; i++) sp.push(move2(box2(0.85, 0.3, 0.3), R * 0.54 * Math.cos(i * TAU / 9), PINY + R * 0.54 * Math.sin(i * TAU / 9), i * 77)); F.plate('sprinkles', union2.apply(null, sp), kt + 0.6, kt + 1.5, '#ffffff', { box: [-R, PINY - R, R, PINY + R], cell: 0.15 }); }
        else F.face(1, 0, PINY + R * 0.12, R * 0.34, kt);
        // The front: any outline that holds both gears, with the eight windows
        var body = p.shape === 1 ? union2(function (x, y) { return y > 0 ? Math.hypot(x, y) - 68 : Math.abs(x) - 68; }, function () { return 99; }) : p.shape === 2 ? function (x, y) { return Math.min(Math.hypot(x, y) - 67 + 1.6 * Math.cos(Math.atan2(y, x) * 16), Math.hypot(x, y - PINY) - 21); } : p.shape === 3 ? function (x, y) { return Math.max(Math.abs(x) - 66, Math.abs(x) * 0.707 + y * 0.707 - 78, y - 72, -99); } : box2(64, 80, 9);
        if (p.shape === 0) body = move2(body, 0, -8); else if (p.shape !== 2) { var raw = body; body = function (x, y) { return Math.max(raw(x, y), -88 - y, Math.abs(x) * 0.707 - y * 0.707 - (p.shape === 3 ? 101 : 104)); }; }
        else body = function (a) { return function (x, y) { var w = 21 + clamp((y - PINY) / 40, 0, 1) * 34; return Math.min(a(x, y), Math.max(Math.abs(x) - w, PINY - y, y + 10)); }; }(body);
        body = baked(body, box[0] - 1, box[1] - 1, box[2] + 1, box[3] + 1, 0.5);
        var fw = 7.2 * p.flame, fh = 11 * p.flame, one = p.window === 1 ? baked(star2(5, fw * 0.62, fw * 0.32), -8, -8, 8, 8, 0.15) : p.window === 2 ? disc2(fw * 0.55) : p.window === 3 ? baked(david2(fw * 0.62), -8, -8, 8, 8, 0.15) : baked(move2(drop2(fh * 0.6), 0, -fh * 0.06), -8, -8, 8, 8, 0.12);
        var spots = W.map(function (a) { return [RF * Math.cos(a), RF * Math.sin(a)]; });
        function each(f, r) { return function (x, y) { var d = 9; for (var i = 0; i < 8; i++) { var u = x - spots[i][0], v = y - spots[i][1]; if (Math.abs(u) + Math.abs(v) < r) d = Math.min(d, f(u, v)); } return d; }; }
        var holes = each(one, 16), shaft = move2(disc2(3.2 + g), 0, PINY), pocket = union2(disc2(RW + MOD + 0.6), move2(disc2(RP + MOD + 0.6), 0, PINY));
        F.plate('plate', minus2(body, pocket), 0, under + 0.2, C[0], { box: box, cell: 0.34 }); F.plate('plate', minus2(minus2(body, holes), shaft), under, top, C[0], { box: box, cell: 0.3, soft: 0.6 });
        F.turned('plate', [[3.2, 0], [3.2, under + 0.4]], 0, 0, C[0], 40);
        // Drawn on the front
        var ink = p.scheme === 1 ? C[2] : C[2], y = top - 0.4, hi = top + 0.9, o = { box: box, cell: 0.32, soft: 0.5 }, shapes = [], w = 1.7;
        F.plate('frames', minus2(each(off2(one, 1.5), 18), each(off2(one, 0.3), 18)), y, hi, C[1], { box: box, cell: 0.22 });
        if (p.picture < 2) {
          if (p.picture === 0) [10, 30, 50, 70].forEach(function (d) { var r = RF * Math.sin(d * TAU / 360), e = RF * Math.cos(d * TAU / 360) - 9; shapes.push(function (x, y) { x = Math.abs(x); return y > 0 ? Math.hypot(x - r, Math.max(y - e, 0)) - w : Math.abs(Math.hypot(x, y) - r) - w; }); });
          else W.forEach(function (a) { shapes.push(rod2([0, -26], [(RF - 9) * Math.cos(a), (RF - 9) * Math.sin(a)], w, w)); });
          shapes.push(rod2([0, p.picture ? -48 : -46], [0, RF + 6], w * 1.1, w * 1.1), move2(box2(26, 2.4, 2.4), 0, -48), move2(box2(17, 2, 2), 0, -45.4)); F.plate('drawing', union2.apply(null, shapes), y, hi, ink, o);
        } else F.plate('drawing', rod2([0, RF - 11], [0, RF + 6], w * 1.1, w * 1.1), y, hi, ink, o);
        if (p.picture === 2) { F.plate('sunny', disc2(24), y, top + 1.6, C[1], { box: [-26, -26, 26, 26], cell: 0.3, soft: 1 }); F.face(1, 0, 2, 9, top + 1.6); }
        function big(name, at, m, color, tall) { var f = blend(name); F.solid('picture', function (x, y, z) { return f((x - at[0]) / m, (y - at[1]) / m, (z - top) / m) * m; }, color, { box: [-32, -34, 32, 32], bed: top - 0.3, top: top + tall * m, cell: 0.5, reach: 1 }); }
        if (p.picture === 3) big('star-david', [0, 0], 2.6, ink, 3.4); if (p.picture === 4) big('dove', [2, -8], 2.3, '#ffffff', 5); if (p.picture === 5) big('oil-jug', [0, -24], 1.9, '#e0a82e', 9);
        F.plate('shamash', move2(drop2(fh * 0.72), 0, RF + 14.5), y, hi + 0.6, C[1], { box: [-9, RF + 4, 9, RF + 28], cell: 0.2, soft: 0.7 });
        if (p.numbers) for (k = 0; k < 8; k++) { var word = text2('tall', [String(k + 1)], 6.4, {}); if (word) F.plate('numbers', move2(word.g, (RF + 11.6) * Math.cos(W[k]), (RF + 11.6) * Math.sin(W[k]), 0), y, hi, ink, { box: [spots[k][0] * 1.25 - 6, spots[k][1] * 1.25 - 6, spots[k][0] * 1.25 + 6, spots[k][1] * 1.25 + 6], cell: 0.2 }); }
      }
      //#page
      flatPage({
        code: 'MM-158', category: 'HANUKKAH // TOY', title: 'Menorah Gear Toy', fileName: 'Menorah_Gear_Toy', minFrame: 140, extra: { printCheckOptions: { bridgeGap: 0.9 } }, idle: ['hop'],
        partNames: { plate: 'Front', wheel: 'Big gear', band: 'Light band', knob: 'Small gear', knobTop: 'Knob', icing: 'Icing', sprinkles: 'Sprinkles', drawing: 'Drawing', frames: 'Window frames', numbers: 'Numbers', shamash: 'Shamash flame', sunny: 'Sun', picture: 'Picture', eyes: 'Eyes', shine: 'Eye sparkle', mouth: 'Mouth', blush: 'Cheeks' },
        styles: { hint: 'Tap it to light the next night', cats: [{ key: 'picture', label: 'Pictures' }, { key: 'shape', label: 'Shapes' }, { key: 'window', label: 'Windows' }, { key: 'handle', label: 'Knobs' }, { key: 'scheme', label: 'Colors' }] },
        paints: [['Front', 'cFront'], ['Lights', 'cLight'], ['Drawing', 'cDrawing'], ['Knob', 'cKnob']],
        parameters: [opt('Style', 'picture', 'Picture', ['Curved menorah', 'Straight menorah', 'Smiling sun', 'Star of David', 'Dove', 'Oil jug'], 0), opt('Style', 'shape', 'Shape', ['Rounded', 'Arch', 'Cloud', 'House'], 1), opt('Style', 'window', 'Windows', ['Flames', 'Stars', 'Dots', 'Stars of David'], 0), opt('Style', 'handle', 'Knob', ['Scalloped', 'Flower', 'Star of David', 'Donut'], 0), opt('Style', 'numbers', 'Night numbers', ['Off', 'On'], 1), opt('Style', 'scheme', 'Colors', ['Blue and gold', 'White', 'Wood', 'Lavender', 'Midnight', 'Mint'], 0),
          num('Parts', 'flame', 'Window size', 0.7, 1.15, 1, ' x', 0.05), num('Parts', 'knob', 'Knob radius', 8, 13, 11, ' mm', 0.5), num('Parts', 'skin', 'Front thickness', 1.4, 3, 2, ' mm', 0.2), num('Fit', 'clear', 'Gap round the shafts', 0.3, 0.7, 0.45, ' mm', 0.05), num('Fit', 'backlash', 'Play between the teeth', 0.2, 0.8, 0.4, ' mm', 0.05)],
        presets: [['Eight nights', {}], ['Smiling sun', { picture: 2, shape: 2, window: 1, scheme: 4, handle: 1 }], ['Star window', { picture: 3, shape: 0, window: 3, scheme: 1, handle: 2 }], ['Peace dove', { picture: 4, shape: 2, scheme: 5 }], ['Donut knob', { picture: 1, shape: 1, handle: 3, scheme: 3, window: 2 }], ['Oil jug', { picture: 5, shape: 3, scheme: 2 }], ['Little house', { picture: 0, shape: 3, scheme: 0, handle: 1 }]],
        tap: function () { NIGHT.want = NIGHT.want >= 8 ? 0 : NIGHT.want + 1; Stage.knock([330 + NIGHT.want * 40, 392 + NIGHT.want * 44]); return true; },
        tick: function (B, t, dt, rig, M) {
          if (!NIGHT.want && NIGHT.a < 0.004) return false;
          var d = NIGHT.want - NIGHT.a; NIGHT.a += Math.sign(d) * Math.min(Math.abs(d), dt * (d < 0 ? 6 : 1.4));
          function spin(names, z, a) { names.forEach(function (n) { if (!B[n]) return; B[n].multiply(M.b.makeTranslation(0, 0, z)); B[n].multiply(M.b.makeRotationY(a)); B[n].multiply(M.b.makeTranslation(0, 0, -z)); }); }
          var w = rig.box.wheel, c = w ? (w[2] + w[5]) / 2 : 0, cx = w ? (w[0] + w[3]) / 2 : 0; if (Math.abs(cx) < 0.5) { spin(['wheel', 'band'], c, NIGHT.a * STEP); spin(['knob', 'knobTop', 'icing', 'sprinkles', 'eyes', 'shine', 'mouth', 'blush'].slice(0, rig.box.sunny ? 4 : 8), c - PINY * (w[3] - w[0]) / (2 * (RW + MOD)), -NIGHT.a * STEP * NW / NP); }
          return Math.abs(d) > 0.001 || true;
        }
      }, buildToy);
