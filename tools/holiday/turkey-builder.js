      var FEATHERS = [['#b5472a', '#f28c28', '#ffd23f', '#8b5a2b', '#a86f3a'], ['#2f7f86', '#7cc7b5', '#fdf1d6', '#6b4a86', '#8a68a8'], ['#ff8fc0', '#ffd23f', '#8fe0c0', '#f6d9b8', '#fdeedd'], ['#6b4226', '#fdf1d6', '#c98a45', '#5a3a22', '#7a5232'], ['#d7263d', '#ffffff', '#2f5bd8', '#c98a45', '#deab6b']];
      var PAINTS = { cFan: /^feather(s|Web)$/, cMid: /^featherMid$/, cBody: /^(body|fanRoot|wings)$/, cHat: /^(hat|leafCrown)$/ };
      //#sculpts turkey-body turkey-wing tail-feather wattle beak hat-pilgrim hat-top hat-cowboy hat-straw blossom pumpkin-squat stem-curly corn-cob corn-husk apple leaf-plain
      function buildTurkey(p, draft) {
        var C = FEATHERS[p.scheme], F = new Fig(p, draft, [-66, 66, 0, 112, -30, 40], 0.55), k = p.plump / 100, rb = 19 * k, hb = 17 * k + 2, hr = 9.6 * p.head / 100;
        var body = model('turkey-body', [0, 0, 0], [k, (hb * 2 + 2) / 37, k]), hy = hb * 2 + 1 + p.neck, hz = 7 * k, dark = '#20242e';
        // Tail fan: three rows of round-ended feathers, standing on the bed behind the body
        function fan(n, len, wide, spread) {
          var l = [], pivot = 13 * k;
          for (var i = 0; i < n; i++) { var a = n === 1 ? 0 : lerp(-spread, spread, i / (n - 1)) * TAU / 360; l.push([Math.sin(a), Math.cos(a)]); }
          return function (x, y) { var d = BIG; y -= pivot; for (var i = 0; i < l.length; i++) { var s = l[i], v = x * s[0] + y * s[1], u = x * s[1] - y * s[0], t = clamp(v / len, 0, 1), w = lerp(2.4, wide, t); d = Math.min(d, Math.hypot(u, v - clamp(v, 0, len - wide)) - w); } return d; };
        }
        var n = p.feathers, L = 46 * p.fan / 100, wide = Math.min(Math.PI * 2 * p.spread / 360 * L / n * 0.98, 13), T = 5, zf = -15 * k;
        // One feather sculpted in Blender, set out n times; only the two nearest ones are looked at
        function plumes(n, len, wd, spread, z0, deep) {
          var f = blend('tail-feather'), pivot = 13 * k, a = wd / 6, b = len / 44, m = Math.min(a, b, deep), step = 2 * spread / (n - 1), turn = [];
          for (var i = 0; i < n; i++) { var t = (-spread + i * step) * TAU / 360; turn.push([Math.sin(t), Math.cos(t)]); }
          return function (x, y, z) {
            y -= pivot; if (z < z0 - 6 || z > z0 + 14) return 6;
            var at = (Math.atan2(x, y) * 360 / TAU + spread) / step, j = clamp(Math.floor(at), 0, n - 2), d = BIG;
            for (var i = j; i < j + 2; i++) { var s = turn[i]; d = Math.min(d, f((x * s[1] - y * s[0]) / a, (x * s[0] + y * s[1]) / b, (z - z0) / deep) * m); }
            return d;
          };
        }
        function row(g, z0, z1, name, color, cell) { var b = baked(g, -62, -14, 62, 92, 0.45); F.on('fan').add(name, function (x, y, z) { return smax(b(x, y), Math.max(z - z1, z0 - z), 1.6); }, color, { fine: cell }); }
        var sa = p.spread * TAU / 360, tx = (L - 3) * Math.sin(sa), tyy = 13 * k + (L - 3) * Math.cos(sa) - wide * 0.5, web = poly2([[0, 0], [Math.max(tx - Math.max(tyy, 0), 6), 0], [tx, Math.max(tyy, 0.1)], [0, 13 * k]]), outer = fan(n, L, wide, p.spread); // the web holds up feathers that stick out sideways
        row(tyy > 0 ? function (x, y) { return Math.min(outer(x, y), web(Math.abs(x), y) + 0.6); } : outer, zf - T, zf + 0.4, 'featherWeb', C[0]);
        F.add('feathers', plumes(n, L, wide, p.spread, zf - 1, 1), C[0], { reach: 0.8 });
        var inner = Math.min(p.spread, 84);
        if (p.rows > 0) F.add('featherMid', plumes(n, L * 0.8, wide * 0.8, inner, zf + 0.6, 1.1), C[1], { fine: 0.45, reach: 0.8 });
        if (p.rows > 1) F.add('featherInner', plumes(n, L * 0.6, wide * 0.62, Math.min(inner, 72), zf + 2.2, 1.1), C[2], { fine: 0.45, reach: 0.8 });
        F.on('body').add('body', body, C[3]);
        F.add('fanRoot', cap([0, 13 * k, zf - 1], [0, 13 * k, 0], 9 * k), C[3]);
        // Belly feathers: rows of scallops
        if (p.belly) F.add('belly', function (x, y, z) {
          var d = body(x, y, z); if (z < 2 || d > 3 || d < -3) return Math.max(3, Math.abs(d)); var r = 5.2, v = (y - 3) / r, best = -BIG;
          var rowi = Math.floor(v), u = x / (r * 1.5) + (rowi % 2) * 0.5, c = (u - Math.round(u)) * r * 1.5, f = Math.hypot(c, (v - rowi - 0.75) * r) - r * 0.82;
          return Math.max(d - 0.55 - 0.65 * clamp(-f / 1.6, 0, 1), -d - 1.6, Math.hypot(x / (11.5 * k), (y - hb * 0.92) / (hb * 0.82)) * 8 - 8);
        }, C[4], { fine: 0.4 });
        F.on('wings').add('wings', both2(p.wings ? model('turkey-wing', [rb * 0.84, hb * 1.36, 0], k, 138) : model('turkey-wing', [rb * 0.9, hb * 1.3, -1], [k, k * 1.05, k], -4)), C[3], { fine: 0.45, reach: 0.8 });
        var foot = any([cap([0, 1.4, 0], [0, 1.2, 8.5], 1.9, 1.7), cap([0, 1.4, 0], [4.6, 1.2, 7], 1.9, 1.7), cap([0, 1.4, 0], [-4.6, 1.2, 7], 1.9, 1.7)], 0.8);
        F.on('feet').add('feet', both2(function (x, y, z) { return foot(x - 8.5 * k, y, z - 12 * k); }), '#f2a02b', { fine: 0.4 });
        // Head
        F.on('head').add('head', any([ell([0, hy, hz], [hr * 1.02, hr, hr * 0.96]), cap([0, hb * 1.3, 4 * k], [0, hy, hz], 8 * k, hr * 0.72)], 4), C[4]);
        F.eyes(p.eyes, hr * 0.42, hy + hr * 0.2, hr * 0.24);
        var b0 = F.front(0, hy - hr * 0.16);
        F.add('beak', model('beak', [0, b0[1], b0[2] - 0.6], hr / 14.5, 0, -6), '#ffb52e', { fine: 0.32, reach: 0.7, drop: 4 });
        F.add('snood', model('wattle', [0, b0[1] - hr * 0.1, b0[2] + hr * 0.12], hr / 13), '#e2374b', { fine: 0.32, reach: 0.8, drop: 5 });
        F.add('blush', any([-1, 1].map(function (s) { return F.lay(ell([0, 0, 0], [1.9, 1.3, 0.7]), s * hr * 0.66, hy - hr * 0.22); })), '#ff8f8f', { fine: 0.32 });
        var ty = hy + hr * 0.74;
        function at(f) { return function (x, y, z) { return f(x, y - ty, z - hz); }; }
        var kind = [0, 'pilgrim', 'beanie', 0, 'straw', 'cowboy', 'top', 'crown', 'flowers', 'party'][p.hat];
        if (kind) hatOn(F.on('hat'), kind, function (f) { return put(f, [0, hy + hr * 0.76, hz], 0, hr / 13.8, -7); }, [0, 0, ['#2b2e3a', '#fdf1d6'], ['#c43b2f', '#fdf1d6']][p.hat + 1] || [C[0] === '#6b4226' ? '#c98a45' : undefined]);
        if (p.hat === 3) F.on('hat').add('leafCrown', at(function (x, y, z) { var a = Math.atan2(x, z) * 9 / TAU, u = a - Math.round(a), r = Math.hypot(x, z) - hr * 0.72 - y * 0.35; return Math.max(Math.abs(r) - 1.1, y - 6.5 + Math.abs(u) * 11, -2.6 - y) * 0.8; }), '#e0662a', { fine: 0.4 });
        if (p.neckwear) { var ny = hy - hr * 0.98; F.on('neck').add('scarf', any([put(torus(8.4 * k, 2.6), [0, ny, hz * 0.82])].concat(p.neckwear === 1 ? [cap([-4, ny - 1, 8.4 * k + hz * 0.8], [-6, ny - 12, 9 * k + hz], 2.5, 3)] : []), 0.8), '#3f7f9b'); if (p.neckwear === 2) F.add('bow', any([both2(cap([1, ny - 1, 8.4 * k + hz + 1], [6.2, ny - 1, 8 * k + hz + 1], 1.4, 3.4)), ball([0, ny - 1, 8.4 * k + hz + 1.8], 2)], 0.4), '#ffd23f', { fine: 0.35 }); }
        // A friend for the table
        var side = rb + 11, front = 13 * k;
        if (p.friend === 1) pumpkinAt(F, 'pumpkin', [side, 0, front], 10.5, '#f28c28');
        if (p.friend === 2) { cornAt(F, [side - 2, 20.5, front], 0.88, 90); F.add('cornFoot', put(lathe([[0, 0], [5.4, 0], [4.6, 3], [0, 4]]), [side - 2, 0, front]), '#8fbf5a'); }
        if (p.friend === 3) { F.on('apple').add('apple', model('apple', [side, 0, front], 1.15), '#d7263d', { foot: 1 }); F.add('stems', cap([side, 11, front], [side + 1, 17.5, front], 1.1, 1), '#6b4226', { fine: 0.35 }); F.add('leaves', model('leaf-plain', [side + 0.6, 15, front], 0.36, -62), '#5fae4a', { fine: 0.35, drop: 4 }); }
        if (p.friend && p.friendFace) { F.on(['', 'pumpkin', 'corn', 'apple'][p.friend]); faceOn(F, 1, side - (p.friend === 2 ? 2 : 0), [0, 6.4, 27, 8.6][p.friend], [0, 10, 8, 9][p.friend]); }
        F.on('body'); stickOn(F, p, any([body, F.R.bones.head.at]));
        return F.done();
      }
      //#page
      holidayPage({
        code: 'MM-017', category: 'FALL // FIGURES', title: 'Turkey Builder', fileName: 'Turkey_Builder', minFrame: 100,
        partNames: { body: 'Body', fanRoot: 'Tail root', belly: 'Belly feathers', head: 'Head', feathers: 'Tail feathers', featherWeb: 'Back of the tail', featherMid: 'Middle feather row', featherInner: 'Inner feather row', wings: 'Wings', feet: 'Feet', beak: 'Beak', snood: 'Wattle', eyes: 'Eyes', shine: 'Eye sparkle', blush: 'Cheeks', hat: 'Hat', hatBrim: 'Hat brim', hatBand: 'Hat band', hatPom: 'Hat trim', hatBuckle: 'Hat buckle', pumpkin: 'Pumpkin', corn: 'Corn', husk: 'Corn husk', cornFoot: 'Corn foot', apple: 'Apple', stems: 'Stems', leaves: 'Leaves', mouth: 'Smile', leafCrown: 'Leaf crown', scarf: 'Scarf', bow: 'Bow' },
        styles: { view: [16, 10], hint: 'Pick the feathers, a hat and a friend', cats: [{ key: 'scheme', label: 'Colors' }, { key: 'wings', label: 'Wings' }, { key: 'friend', label: 'Next to the turkey' }, { key: 'hat', label: 'Hats', view: [14, 12] }, { key: 'neckwear', label: 'Neckwear', view: [14, 12] }, { key: 'eyes', label: 'Eyes', view: [8, 6] }] },
        paints: [['Tail feathers', 'cFan'], ['Middle feathers', 'cMid'], ['Body', 'cBody'], ['Hat', 'cHat']],
        stickers: { on: /./, sizes: [4, 18, 8], shapes: [['heart', 'Heart'], ['star', 'Star'], ['flower', 'Flower'], ['dot', 'Dot']] },
        tap: function () { Stage.knock([392, 523, 440, 587]); Stage.burst(['leaf', 'heart'], undefined, 9); return false; },
        parameters: [
          opt('Style', 'scheme', 'Colors', ['Harvest', 'Teal and plum', 'Candy', 'Wild turkey', 'Red, white and blue'], 0), opt('Style', 'hat', 'Hat', ['None', 'Pilgrim hat', 'Knit beanie', 'Leaf crown', 'Straw hat', 'Cowboy hat', 'Top hat', 'Crown', 'Flower crown', 'Party hat'], 1), opt('Style', 'wings', 'Wings', ['Folded', 'Waving'], 0), opt('Style', 'friend', 'Next to the turkey', ['Nothing', 'Pumpkin', 'Corn', 'Apple'], 0), opt('Style', 'friendFace', 'Face on the friend', ['Off', 'On'], 1, function (p) { return p.friend; }), opt('Style', 'neckwear', 'Neckwear', ['None', 'Scarf', 'Bow tie'], 0), sizeParam(),
          num('Body', 'plump', 'Plumpness', 85, 120, 100), opt('Body', 'belly', 'Belly feathers', ['Off', 'On'], 1), num('Body', 'head', 'Head size', 80, 140, 115), num('Body', 'neck', 'Neck length', 0, 14, 4, ' mm'), opt('Body', 'eyes', 'Eyes', EYE_STYLES, 0),
          num('Tail fan', 'feathers', 'Feathers', 5, 17, 11, ''), num('Tail fan', 'fan', 'Feather length', 80, 125, 100), num('Tail fan', 'spread', 'Spread each side', 70, 115, 110, '°', 5), opt('Tail fan', 'rows', 'Feather rows', ['One', 'Two', 'Three'], 2)
        ],
        presets: [['Pilgrim tom', {}], ['Cozy turkey', { hat: 2, neckwear: 1, eyes: 3, plump: 110 }], ['Fancy bird', { scheme: 1, hat: 0, neckwear: 2, feathers: 15, fan: 115 }], ['Candy turkey', { scheme: 2, hat: 3, head: 130 }], ['Wild turkey', { scheme: 3, hat: 0, neck: 12, head: 90, fan: 120, feathers: 17 }], ['Sleepy after dinner', { hat: 0, eyes: 2, plump: 120, neckwear: 1 }], ['Parade float', { scheme: 4, hat: 6, neckwear: 2, wings: 1 }], ['Farm hand', { hat: 4, friend: 2, neckwear: 1 }], ['Pumpkin pal', { friend: 1, hat: 0, wings: 1, scheme: 3 }], ['Flower child', { scheme: 1, hat: 8, friend: 3, eyes: 3 }], ['Party bird', { hat: 9, wings: 1, scheme: 2, eyes: 3 }]]
      }, buildTurkey);
