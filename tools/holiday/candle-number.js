      var CAKE = [['#ff8fc0', '#ffffff', '#ffd23f'], ['#7cc7f5', '#ffffff', '#ffd23f'], ['#ffc93f', '#20242e', '#ffffff'], ['#b79cf0', '#fdf1d6', '#ff8fc0'], ['#8fe0c0', '#ffffff', '#ff8fc0'], ['#d7263d', '#ffffff', '#ffd23f']];
      var PAINTS = { cNumber: /^number$/, cBack: /^(back|ribbon)$/, cPattern: /^deco$/ };
      //#sculpts bow hat-top star-puffy unicorn-horn rose
      function buildCandle(p, F) {
        var C = CAKE[p.scheme], S = p.tall, font = FONTS[p.font][0], T = text2(font, [String(p.age)], S, { space: p.spacing / 100, bold: p.stroke }), t = p.thick, i; if (!T) return;
        var words = String(p.words || '').trim(), num2 = baked(T.g, -T.w / 2 - 8, -T.h / 2 - 8, T.w / 2 + 8, T.h / 2 + 8, 0.35), W = Math.max(T.w, words ? S * 0.9 : 0), B = [-W / 2 - 30, -T.h / 2 - 20 - S * 0.4, W / 2 + 30, T.h / 2 + 34], back = p.back ? off2(num2, p.outline) : num2;
        // Candles or a crown on top, sprouting from the tallest part of each digit
        var tops = [], digits = String(p.age).length, base, extras = [];
        for (i = 0; i < digits; i++) { var cx = digits === 1 ? 0 : (i ? 1 : -1) * T.w * 0.26, best = [cx, -BIG]; for (var x = cx - T.w / digits * 0.3; x <= cx + T.w / digits * 0.3; x += 0.5) for (var y = T.h / 2 + 3; y > 0; y -= 0.4) if (num2(x, y) < -1) { if (y > best[1] + 0.8 || (y > best[1] - 0.8 && Math.abs(x - cx) < Math.abs(best[0] - cx))) best = [x, y]; break; } tops.push(best); }
        base = back;
        if (p.top === 1) tops.forEach(function (q) { var h = S * 0.2, w = S * 0.055; extras.push([q[0], q[1] + h, w]); base = union2(base, move2(box2(w + 1.4, h * 0.7, 1), q[0], q[1] + h * 0.45)); });
        // Ribbon with a name or message across the foot
        var ribbon = null, ry = -T.h / 2 - S * 0.06, rw, rh = S * 0.13;
        if (words) { rw = Math.max(T.w * 0.62, S * 0.62); var body = move2(function (x, y) { return Math.max(Math.abs(x) - rw, Math.abs(y - S * 0.05 * (1 - x * x / rw / rw)) - rh); }, 0, ry), tail = function (s) { return move2(poly2([[0, rh], [s * S * 0.2, rh], [s * S * 0.13, 0], [s * S * 0.2, -rh], [0, -rh]]), s * (rw - S * 0.05), ry - S * 0.05); }; ribbon = off2(body, 0.3); base = union2(base, body, tail(1), tail(-1)); F.plate('ribbonEnds', union2(tail(1), tail(-1)), t - 0.6, t + 0.8, mix(C[2], '#000000', 0.18), { box: B, cell: 0.3 }); }
        // Spikes for the cake; two when the topper is wide
        var foot = words ? ry - rh : -T.h / 2;
        if (p.spike) { var xs = W > S * 0.95 || words ? [-W * 0.24, W * 0.24] : [0]; xs.forEach(function (x) { var y = 0; if (!words) { y = foot; for (var q = -T.h / 2 - 2; q < 0; q += 0.4) if (num2(x, q) < -1) { y = q; break; } } else y = ry; base = union2(base, function (a, b) { var d = y + 2 - b, h = p.spikeLen + 2; return Math.max((Math.abs(a - x) - 2.6 * clamp((h - d) / 9, 0.22, 1)) * 0.98, b - y - 2, d - h); }); }); }
        F.plate('back', p.back || p.spike || words || p.top ? base : num2, 0, t, p.back ? C[1] : C[0], { box: [B[0], B[1] - p.spikeLen, B[2], B[3]], cell: 0.3 });
        var hi = t + 1.6;
        F.plate('number', num2, p.back ? t - 0.6 : 0, hi, C[0], { box: B, cell: 0.28, soft: 0.7 });
        // Decoration cut into colours on the face of the number
        var inside = off2(num2, -Math.max(1.4, S * 0.035)), s = S / 48;
        if (p.deco === 1) F.plate('deco', meet2(inside, function (x, y) { var a = (x + y) / 1.414 / (7.2 * s); return (Math.abs(((a % 1) + 1) % 1 - 0.5) - 0.24) * 7.2 * s; }), hi - 0.5, hi + 0.6, C[1] === '#20242e' ? '#ffffff' : C[1], { box: B, cell: 0.24 });
        if (p.deco === 2) F.plate('deco', meet2(off2(num2, -1), function (x, y) { var g = 6.4 * s, r = Math.round(y / g / 0.87), a = x / g - (r & 1) * 0.5; return Math.hypot((a - Math.round(a)) * g, y - r * g * 0.87) - 1.5 * s; }), hi - 0.5, hi + 0.7, C[1] === '#20242e' ? '#ffffff' : C[1], { box: B, cell: 0.22 });
        if (p.deco === 3) { var SP = []; for (i = 0; i < 90; i++) { var a1 = Math.sin(i * 12.9898) * 43758.5453, b1 = Math.sin(i * 78.233) * 12543.123, qx = (a1 - Math.floor(a1) - 0.5) * T.w, qy = (b1 - Math.floor(b1) - 0.5) * T.h; if (num2(qx, qy) > -2.6 * s || SP.some(function (o) { return Math.hypot(o[0] - qx, o[1] - qy) < 5.4 * s; })) continue; SP.push([qx, qy, i * 47 % 180, i % 3]); } [C[1] === '#20242e' ? '#ffffff' : C[1], C[2], '#7cc7f5'].forEach(function (c, k) { var l = SP.filter(function (q, j) { return j % 3 === k; }).map(function (q) { return move2(rod2([-1.5 * s, 0], [1.5 * s, 0], 0.75 * s, 0.75 * s), q[0], q[1], q[2]); }); if (l.length) F.plate('sprinkles' + (k + 1), union2.apply(null, l), hi - 0.5, hi + 0.7, c === C[0] ? '#ff5a7f' : c, { box: B, cell: 0.2 }); }); }
        if (p.deco === 4) F.plate('deco', minus2(inside, off2(inside, -1.1)), hi - 0.5, hi + 0.7, C[1] === '#20242e' ? '#ffffff' : C[1], { box: B, cell: 0.22 });
        if (p.top === 1) extras.forEach(function (q) {
          var w = q[2], h = S * 0.2, x = q[0], y = q[1] - h * 0.55, stick = move2(box2(w, h * 0.72, 0.6), x, y);
          F.plate('candle', minus2(stick, num2), t - 0.6, t + 1.3, C[1] === '#20242e' ? '#ffffff' : C[2], { box: B, cell: 0.22 }); F.plate('candleStripes', meet2(minus2(off2(stick, -0.1), num2), function (a, b) { return Math.abs((((b + (a - x) * 0.7) / (5 * s) % 1) + 1) % 1 - 0.5) * 5 * s - 0.9 * s; }), t + 1, t + 1.8, C[0], { box: B, cell: 0.2 });
          var fl = function (k) { return move2(poly2(curve([[0, 1.9], [0.34, 1.15], [0.62, 0.45], [0.46, -0.28], [0, -0.55], [-0.46, -0.28], [-0.62, 0.45], [-0.24, 1.0]], 6, true).map(function (e) { return [e[0] * w * 2.1 * k, e[1] * w * 2.1 * k]; })), x, y + h * 0.72 + w * 0.7); };
          var fb = [x - w * 2.6, y, x + w * 2.6, y + h * 0.8 + w * 7]; F.plate('flame', fl(1), 0, t + 1, '#ff9a2e', { box: fb, cell: 0.2 }); F.plate('flameCore', fl(0.52), t, t + 1.7, '#ffe27a', { box: fb, cell: 0.18 });
        });
        if (p.top === 2) { var kw = S * 0.24, ky = T.h / 2 - S * 0.03, kr = move2(poly2([[-kw, 0], [kw, 0], [kw * 1.22, kw * 1.05], [kw * 0.56, kw * 0.5], [0, kw * 1.25], [-kw * 0.56, kw * 0.5], [-kw * 1.22, kw * 1.05]]), 0, ky); if (digits > 1) kr = union2.apply(null, tops.map(function (q) { return move2(kr0(), q[0], q[1] - 2); })); else kr = move2(kr0(), tops[0][0], tops[0][1] - 2); F.plate('crown', off2(kr, 0.6), 0, t + 2.4, C[0] === '#ffc93f' ? '#ffffff' : '#ffc93f', { box: B, cell: 0.25 }); var jl = []; tops.forEach(function (q) { [-0.55, 0, 0.55].forEach(function (e) { jl.push(move2(disc2(kw * 0.13), q[0] + e * kw, q[1] - 2 + kw * 0.24)); }); }); F.plate('jewels', union2.apply(null, jl), t + 2, t + 3.2, '#d7263d', { box: B, cell: 0.2 }); }
        function kr0() { var k = S * 0.24; return poly2([[-k, 0], [k, 0], [k * 1.22, k * 1.05], [k * 0.56, k * 0.5], [0, k * 1.25], [-k * 0.56, k * 0.5], [-k * 1.22, k * 1.05]]); }
        // Sculpted toppers, half sunk into the back so that they print lying down
        if (p.top > 2) tops.forEach(function (q, i) {
          if (p.top !== 4 && i) return; var m = S / 52 * (digits > 1 ? 0.8 : 1), f = blend(['bow', 'unicorn-horn', 'hat-top', 'star-puffy', 'rose'][p.top - 3]), x0 = p.top === 4 ? q[0] : digits > 1 ? tops[1][0] : q[0], y0 = (digits > 1 && p.top !== 4 ? tops[1][1] : q[1]) - (p.top === 5 ? 1 : p.top === 4 ? 2 : -3) * m, deep = p.top === 4 || p.top === 5 ? 0.62 : 1;
          F.solid('topper' + i, function (x, y, z) { return f((x - x0) / m, (y - y0) / m, (z - t * 0.7) / m / deep) * m * deep; }, ['#ff5a7f', '#ffd23f', '#20242e', '#ffd23f', '#ff5a7f'][p.top - 3], { box: [x0 - 22 * m, y0 - 14 * m, x0 + 22 * m, y0 + 26 * m], bed: 0, top: t + 13 * m, cell: 0.42 });
          if (p.top === 5) F.solid('band', function (x, y, z) { return Math.max(f((x - x0) / m, (y - y0) / m, (z - t * 0.7) / m / deep) * m * deep - 0.7, Math.abs(y - y0 - 3.4 * m) - 1.7 * m); }, C[0], { box: [x0 - 22 * m, y0 - 14 * m, x0 + 22 * m, y0 + 26 * m], bed: 0, top: t + 13 * m, cell: 0.42 });
        });
        if (p.face) { // on the widest open spot of each number
          var bestF = null; for (var fy = T.h * 0.34; fy > -T.h * 0.4; fy -= T.h * 0.04) for (var fx = -T.w / 2; fx <= T.w / 2; fx += 1) { var room2 = Math.min(-num2(fx, fy), -num2(fx - S * 0.07, fy), -num2(fx + S * 0.07, fy)); if (!bestF || room2 > bestF[2] + 0.15) bestF = [fx, fy, room2]; }
          if (bestF && bestF[2] > 2) F.face(p.face, bestF[0], bestF[1] + S * 0.01, Math.min(bestF[2] * 0.62, S * 0.09), hi + (p.deco === 3 || p.deco === 0 ? 0 : 0.4), C[0] === '#20242e' ? '#ffffff' : null);
        }
        if (words) { F.plate('ribbon', ribbon, t - 0.6, hi + 1, C[2], { box: B, cell: 0.28, soft: 0.5 }); var q = write2(font, words, function (x, y) { return Math.max(Math.abs(x) - rw + 2, Math.abs(y - S * 0.05 * (1 - x * x / rw / rw)) - rh + 1.2); }, 0.2, { most: 1, max: rh * 1.7, y: [0, S * 0.05], bold: 0.12 }); if (q) F.plate('words', move2(q.g, 0, ry), hi + 0.5, hi + 1.9, C[2] === '#ffffff' ? '#20242e' : C[2] === '#ffd23f' ? '#6b4226' : '#ffffff', { box: B, cell: 0.16 }); }
      }
      //#page
      flatPage({
        code: 'MM-037', category: 'BIRTHDAY // CANDLES', title: 'Candle Number Topper', fileName: 'Candle_Number_Topper', minFrame: 80,
        partNames: { back: 'Back and spikes', number: 'Number', deco: 'Pattern', sprinkles1: 'Sprinkles 1', sprinkles2: 'Sprinkles 2', sprinkles3: 'Sprinkles 3', candle: 'Candle', candleStripes: 'Candle stripes', flame: 'Flame', flameCore: 'Flame middle', crown: 'Crown', jewels: 'Jewels', ribbon: 'Ribbon', ribbonEnds: 'Ribbon ends', words: 'Ribbon text', topper0: 'Topper', topper1: 'Second topper', band: 'Hat band', eyes: 'Eyes', shine: 'Eye sparkle', mouth: 'Mouth', blush: 'Cheeks' },
        styles: { hint: 'Pick an age, then decorate it', cats: [{ key: 'top', label: 'On top' }, { key: 'deco', label: 'Patterns' }, { key: 'face', label: 'Faces' }, { key: 'back', label: 'Outline' }, { key: 'font', label: 'Fonts' }, { key: 'scheme', label: 'Colors' }] },
        paints: [['Number', 'cNumber'], ['Outline', 'cBack'], ['Pattern', 'cPattern']],
        texts: [{ key: 'words', label: 'Ribbon text (optional)', value: '', max: 22, hint: 'Name or message' }], phrases: ['Happy Birthday', 'Emma', 'Birthday girl', 'Birthday boy', 'Hooray!', 'Best dad', 'Cheers!'],
        parameters: [
          num('Number', 'age', 'Age', 0, 99, 7, '', 1), fontParam(1), num('Number', 'tall', 'Number height', 30, 90, 52, 'mm', 1), num('Number', 'stroke', 'Extra boldness', 0, 3, 0.8, 'mm', 0.2), num('Number', 'spacing', 'Gap between digits', -10, 20, 0, '%', 1, function (p) { return p.age > 9; }),
          opt('Style', 'scheme', 'Colors', ['Pink', 'Blue', 'Gold and black', 'Lavender', 'Mint', 'Red'], 0), opt('Style', 'deco', 'Pattern', ['Plain', 'Stripes', 'Dots', 'Sprinkles', 'Inner line'], 3), opt('Style', 'top', 'On top', ['Nothing', 'Candle', 'Crown', 'Bow', 'Unicorn horn', 'Top hat', 'Star', 'Rose'], 1), opt('Style', 'face', 'Face', ['None', 'Sparkly', 'Happy', 'Sleepy'], 1), opt('Style', 'back', 'Outline', ['Off', 'On'], 1), num('Style', 'outline', 'Outline width', 1, 6, 2.6, 'mm', 0.2, function (p) { return p.back; }), num('Style', 'thick', 'Thickness', 2.4, 6, 3, 'mm', 0.2),
          opt('Cake', 'spike', 'Spikes', ['Off', 'On'], 1), num('Cake', 'spikeLen', 'Spike length', 15, 70, 38, 'mm', 1, function (p) { return p.spike; })
        ],
        presets: [['Lucky seven', {}], ['First birthday', { age: 1, scheme: 1, deco: 2, words: 'Oliver' }], ['Queen for a day', { age: 5, scheme: 3, top: 2, deco: 4 }], ['Sweet sixteen', { age: 16, scheme: 0, deco: 1, words: 'Sweet Sixteen', font: 1 }], ['Fabulous forty', { age: 40, scheme: 2, deco: 4, top: 1 }], ['Mint eight', { age: 8, scheme: 4, deco: 2 }], ['Unicorn three', { age: 3, top: 4, scheme: 3, deco: 2, face: 3 }], ['Top hat', { age: 30, top: 5, scheme: 2, deco: 0, face: 1 }], ['Desk number', { age: 21, spike: 0, scheme: 5, deco: 3, top: 0 }]]
      }, buildCandle);
