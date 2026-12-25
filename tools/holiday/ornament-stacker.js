      var CHILL = [['#ffffff', '#d7263d', '#2b2e3a', '#2f8f4a'], ['#eaf4ff', '#2f5bd8', '#2b2e3a', '#ffd23f'], ['#ffffff', '#ff8fc0', '#6d3fb0', '#8fe0c0'], ['#fff6e6', '#2f8f4a', '#6b4226', '#d7263d'], ['#e9e3ff', '#6d3fb0', '#20242e', '#ff9d3c'], ['#ffd9ea', '#1f9aa3', '#4c1a2b', '#ffd23f']];
      var PAINTS = { cSnow: /^(snow|mound)$/, cScarf: /^(scarf|muff|bowtie)$/, cHat: /^(hat|hatBrim)$/, cArms: /^arms$/ };
      //#sculpts snowball snow-mound twig carrot scarf broom robin mitten hat-top hat-santa hat-fur fur-ball hat-leprechaun hat-straw hat-cowboy hat-crooked brim-wavy blossom gift bow ginger-man leaf-holly star-puffy tree-classic
      CHARMS.button = [[null, function (u, v, w) { var r = Math.hypot(u, v), e = Math.max(r - 6, w - (r > 4.4 ? 2.8 : 2)); return Math.max(e, 1.1 - Math.hypot(Math.abs(u) - 1.7, Math.abs(v) - 1.7)); }]];
      CHARMS.coal = [[null, ball([0, 0, 0], 6)]];
      CHARMS.gem = [[null, function (u, v, w) { return Math.max(Math.max(Math.abs(u), Math.abs(v) * 0.5 + Math.abs(u) * 0.87) - 6, w - 4, (Math.hypot(u, v) + w * 1.1 - 8.2) * 0.7); }]];
      CHARMS.holly = [['#2f8f4a', function (x, y, z) { return any([put(blend('leaf-holly'), [0.6, 0.6, 0.9], 78, 0.56), put(blend('leaf-holly'), [-0.6, 0.6, 0.9], -78, 0.56)])(x, y, z); }], [null, any([ball([0, 1.4, 2.2], 2), ball([-1.8, -1.2, 2], 2), ball([1.8, -1.2, 2], 2)])]];
      CHARMS.bow = [[null, function (x, y, z) { return blend('bow')(x / 0.76, (y - 1) / 0.76, (z - 0.8) / 0.76) * 0.76; }]];
      CHARMS.star3 = [[null, function (x, y, z) { return blend('star-puffy')(x, y, z - 1); }]];
      CHARMS.ginger = [['#b5713a', function (x, y, z) { return blend('ginger-man')(x, y, z); }], ['#ffffff', any([ball([-1.3, 6.9, 2], 0.62), ball([1.3, 6.9, 2], 0.62), ball([0, 1.6, 2], 0.8), ball([0, -1, 2], 0.8), cap([-1.4, 4.9, 2], [1.4, 4.9, 2], 0.42)])]];
      var HATS_ON = ['', 'top', 'santa', 'beanie', 'leprechaun', 'party', 'cowboy', 'straw', 'crown', 'flowers', 'witch'], TALL = [0, 17.5, 13, 11, 15.6, 18, 11, 11.6, 3, 1, 9];
      function buildSnowman(p, draft) {
        var C = CHILL[p.scheme], n = p.balls + 2, r = [], y = [], i, up = p.mound ? 3.4 : 0, F = new Fig(p, draft, [-66, 66, 0, 235, -46, 50], 0.6);
        for (i = 0; i < n; i++) { r[i] = p.baseR * Math.pow(p.taper / 100, i) * (i === n - 1 && n > 2 ? 1.08 : 1); y[i] = i ? y[i - 1] + (r[i - 1] + r[i]) * 0.8 : up + r[0] * 0.8; }
        var wide = [1, 1.12, 0.94][p.shape], tall = [1, 0.9, 1.08][p.shape], lean = p.shape === 2 ? 0.9 : 0, H = n - 1, R = r[H], cx = [], cy = y;
        for (i = 0; i < n; i++) { cx[i] = lean * (i % 2 ? 1.6 : -0.8); if (p.shape && i) cy[i] = cy[i - 1] + (r[i - 1] + r[i]) * 0.8 * tall; }
        // Snowballs, melted together a little where they touch
        var balls = r.map(function (q, i) { return model('snowball', [cx[i], cy[i], 0], [q / 10 * wide, q / 10 * tall, q / 10 * wide], 0, 0, i * 77); }), snow = any(balls, 2.6), foot = Math.max(up, 1.4);
        F.on('snowman').add('snow', function (x, y, z) { return snow(x, Math.max(y, foot), z); }, C[0], { reach: 0.8 });
        var hy = cy[H], hx = cx[H], k = R / 14;
        // Face
        F.on('head').add('headSkin', balls[H], C[0], { box: [hx - R - 3, hx + R + 3, hy - R - 3, hy + R + 3, -R - 3, R + 3] });
        F.R.entries.pop(); // only a surface to put the face on
        F.eyes(p.eyes, R * 0.36 + 0, hy + R * 0.2, R * 0.15, { color: '#20242e' });
        if (p.mouth === 0) F.add('mouth', any([-3, -2, -1, 0, 1, 2, 3].map(function (i) { return F.lay(ball([0, 0, 0], R * 0.068), hx + i * R * 0.15, hy - R * 0.42 + i * i * R * 0.028); })), '#20242e', { fine: 0.32 });
        if (p.mouth === 1) F.smile(hx, hy - R * 0.3, R * 0.34, R * 0.2, R * 0.05, '#20242e');
        if (p.mouth === 2) F.add('mouth', F.lay(function (x, y, z) { return Math.max(Math.hypot(x, y) - R * 0.24, y, Math.abs(z) - 1.1); }, hx, hy - R * 0.3), '#20242e', { fine: 0.32 });
        if (p.blush) F.add('blush', any([-1, 1].map(function (s) { return F.lay(ell([0, 0, 0], [R * 0.15, R * 0.1, 0.9]), hx + s * R * 0.58, hy - R * 0.14); })), '#ff9dbb', { fine: 0.35 });
        var nz = F.front(hx, hy - R * 0.06);
        if (p.nose === 0) F.add('nose', put(blend('carrot'), [nz[0], nz[1], nz[2] - 0.6], 0, 0.92 * k, 24), '#f28c28', { fine: 0.36 });
        if (p.nose === 1) F.add('nose', ball([nz[0], nz[1], nz[2] + 0.4], R * 0.14), '#d7263d', { fine: 0.34 });
        if (p.nose === 2) F.add('nose', ell([nz[0], nz[1], nz[2] + 0.2], [R * 0.13, R * 0.1, R * 0.16]), '#20242e', { fine: 0.34 });
        if (p.brows) F.add('brows', any([-1, 1].map(function (s) { return F.lay(cap([-R * 0.13, 0, 0.2], [R * 0.13, s * R * -0.05, 0.2], R * 0.045), hx + s * R * 0.36, hy + R * 0.5); })), '#6b4226', { fine: 0.32 });
        // Neck: where the head meets the ball below
        var ny = cy[H] - R * 0.76 * tall, nk = 0.96 * k * wide;
        F.on('neck');
        if (p.neck === 1) { F.add('scarf', put(blend('scarf'), [hx, ny, 0], 0, nk * 1.05), C[1], { fine: 0.42 }); }
        if (p.neck === 2) F.add('bowtie', put(blend('bow'), [hx, ny - 0.6, F.R.around('snowman', ny - 1, 0, 0).p[2] + 0.4], 0, 0.72 * k, -10), C[1], { fine: 0.38 });
        if (p.neck === 3) { F.add('garland', crowd(wreathOf(16, R * 0.98, ny - 1.6, function () { return ell([0, 0, 0], [2.9 * k, 2 * k, 2 * k]); })), '#2f8f4a', { fine: 0.42 }); F.add('berries', crowd(wreathOf(8, R * 1.1, ny - 1.2, function () { return ball([0, 0, 0], 1.35 * k); })), '#d7263d', { fine: 0.36 }); }
        function wreathOf(m, q, h, f) { var l = []; for (var i = 0; i < m; i++) { var a = i / m * TAU, at = [hx + q * Math.sin(a), h, q * Math.cos(a)]; l.push([put(f(i), at, 0, 1, 0, a / TAU * 360), at, 3.4 * k]); } return l; }
        // Buttons down the front
        var B = H - 1, items = [], shapes = ['', 'coal', 'button', 'star3', 'heart', 'gem'], picks = [0, 21, 5, 2, 5, 11];
        F.on('front');
        if (p.buttons) for (i = 0; i < (n > 3 ? 4 : 3); i++) { var ball0 = n > 3 && i > 1 ? B - 1 : B, by = cy[ball0] + r[ball0] * [0.38, -0.04, 0.4, 0][n > 3 ? i : i] * 1 - (n > 3 || i < 2 ? 0 : r[ball0] * 0.86), q = F.R.around('snowman', by, 0, 0); items.push(stuckAt(shapes[p.buttons], (R * 0.42).toFixed(1), 0, picks[p.buttons], [q.p[0], q.p[1], q.p[2] - 0.3], [0, 0.15, 1])); }
        stickOn(F, { stuck: items.join(';') + (p.stuck ? ';' + p.stuck : '') }, snow);
        // Arms from the ball under the head
        var ay = cy[B] + r[B] * 0.2, ax = r[B] * 0.86 * wide, ak = p.armLen / 100 * p.baseR / 20, turn = [0, 14, 44, 14][p.arms], hands = [];
        F.on('arms');
        if (p.arms) {
          var arm = put(blend('twig'), [ax, ay, 2], turn, ak, 0, 0), left = p.arms === 3 ? put(blend('twig'), [ax, ay, 2], 44, ak) : arm;
          F.add('arms', function (x, y, z) { return x - cx[B] > 0 ? arm(x - cx[B], y, z) : left(-(x - cx[B]), y, z); }, '#7a4e30', { fine: 0.4, reach: 0.95 });
          [turn, p.arms === 3 ? 44 : turn].forEach(function (t, i) { var a = t * TAU / 360, u = 16.4 * ak, v = 10 * ak; hands.push([(i ? -1 : 1) * (ax + u * Math.cos(a) - v * Math.sin(a)) + cx[B], ay + u * Math.sin(a) + v * Math.cos(a), 2, (i ? -1 : 1) * -(t < 30 ? 38 : 8)]); });
          if (p.mittens) F.add('mittens', any(hands.map(function (h, i) { return put(function (x, y, z) { return blend('mitten')(i ? x : -x, y, z); }, [h[0], h[1] - 2 * ak, h[2]], h[3], 0.95 * ak); })), C[3], { fine: 0.4 });
        }
        // Beside the snowman
        F.on('friend');
        var side = r[0] * wide + 9;
        if (p.friend === 1) { F.add('broom', model('broom', [-side + 1, 0, 6], Math.min(1.15, (cy[B] + 12) / 50)), '#e6c069', { fine: 0.42 }); }
        if (p.friend === 2) { var bird = model('robin', [side + 3, 1, 8], 1.05, 0, 0, 28), chest = put(ball([0, 7, 5.2], 4.6), [side + 3, 1, 8], 0, 1.05, 0, 28); F.add('bird', bird, '#8a5a3c', { fine: 0.4 }); F.add('birdFront', function (x, y, z) { return Math.max(bird(x, y, z) - 0.35, chest(x, y, z)); }, '#e2563d', { fine: 0.36 }); F.add('birdEyes', any([-1, 1].map(function (s) { return put(ball([s * 2, 10.7, 4.5], 0.75), [side + 3, 1, 8], 0, 1.05, 0, 28); })), '#20242e', { fine: 0.28 }); }
        if (p.friend === 3) { var X = side + 6, two = any([model('snowball', [X, 7.6, 7], 0.96), model('snowball', [X, 21.4, 7], 0.72)], 1.5); F.add('small', function (x, y, z) { return two(x, Math.max(y, 1.4), z); }, C[0], { fine: 0.45 }); F.add('smallHat', put(lathe([[0, -2], [6.6, -0.6], [6.6, 0.8], [4.4, 0.9], [4.8, 7], [0, 7]]), [X, 27.4, 7], -6), C[1], { fine: 0.4 }); F.add('smallFace', any([ball([X - 2.2, 22.6, 13.6], 0.85), ball([X + 2.2, 22.6, 13.6], 0.85)]), '#20242e', { fine: 0.3 }); F.add('smallNose', cap([X, 20.6, 13.4], [X, 21.6, 18], 1.2, 0.5), '#f28c28', { fine: 0.3 }); }
        if (p.friend === 4) [[side + 3, 10, 0.95, 20, 0], [side - 2, 24, 0.66, -16, 1]].forEach(function (g) { F.add('gift' + g[4], put(blend('gift'), [g[0], 0, g[1]], 0, g[2], 0, g[3]), g[4] ? C[3] : C[1], { fine: 0.45 }); F.add('giftRibbon' + g[4], put(function (x, y, z) { return Math.max(Math.min(Math.abs(x), Math.abs(z)) - 1.5, Math.max(Math.abs(x), Math.abs(z)) - (y > 9 ? 8.7 : 7.9), y - 14.2, -y); }, [g[0], 0, g[1]], 0, g[2], 0, g[3]), '#ffd23f', { fine: 0.42 }); });
        if (p.friend === 5) F.add('pine', function (x, y, z) { return blend('tree-classic')((x - side - 8) / 0.42, Math.max(y - 1, 0.6) / 0.46 + 2, (z + 2) / 0.42) * 0.42; }, '#2f8f4a', { fine: 0.45, reach: 0.8 });
        F.on('ground');
        var reach = p.friend ? side + 6 : 0, dir = p.friend === 1 ? -1 : 1;
        if (p.mound) F.add('mound', any([model('snow-mound', [0, 0, 0], [p.baseR * wide / 21, 0.85, p.baseR * wide / 21])].concat(reach ? [model('snow-mound', [dir * reach * 0.86, 0, 9], [0.62, 0.5, 0.62])] : []), 1.5), C[0]);
        else if (reach) F.add('mound', function (x, y, z) { return Math.max(cap([0, 0, 0], [dir * reach, 0, 10], r[0] * 0.8, 13)(x, 0, z), -y, y - 1.6); }, C[0]);
        // Hats, as high as you like
        F.on('hat');
        var hatY = hy + R * 0.7 * tall, hk = R / 14 * 1.02;
        for (i = 0; i < (p.hat ? p.stack : 0); i++) {
          var kind = i ? 1 + (p.hat + i * 2 - 1) % 7 : p.hat, tint = i ? [[C[3], '#ffffff'], [C[2], C[1]], [C[1], C[3]]][i - 1] : [null, null, [C[1], '#ffffff'], [C[1], '#ffffff'], null, [C[1], C[3]], null, null, null, null, null][kind], before = F.R.entries.length;
          (function (h, s) { hatOn(F, HATS_ON[kind], function (f) { return put(f, [hx, h, -0.5], i ? 0 : -5, s); }, Object.assign((tint || []).slice(), { brim: 0.74 })); })(hatY, hk);
          if (i) for (var e = before; e < F.R.entries.length; e++) F.R.entries[e].name += i + 1;
          hatY += TALL[kind] * hk; hk *= 0.86;
        }
        if (p.loop) F.add('loop', function (x, y, z) { return Math.min(Math.hypot(Math.hypot(x - hx, y - hatY - 3.2) - 3.4, z) - 1.4, cap([hx, hatY - 6, 0], [hx, hatY - 0.4, 0], 1.8)(x, y, z)); }, '#e0a82e', { fine: 0.36 });
        return F.done();
      }
      //#page
      holidayPage({
        code: 'MM-013', category: 'CHRISTMAS // SNOWMEN', title: 'Snowman Builder', fileName: 'Snowman', minFrame: 110,
        partNames: { snow: 'Snow', mound: 'Snow on the ground', eyes: 'Eyes', shine: 'Eye sparkle', eyeWhites: 'Eye whites', brows: 'Eyebrows', mouth: 'Mouth', blush: 'Cheeks', nose: 'Nose', scarf: 'Scarf', bowtie: 'Bow tie', garland: 'Garland', berries: 'Berries', arms: 'Arms', mittens: 'Mittens', broom: 'Broom', bird: 'Robin', birdFront: 'Red breast', birdEyes: 'Robin eyes', small: 'Little snowman', smallHat: 'Little hat', smallFace: 'Little eyes', smallNose: 'Little nose', gift0: 'Gift', gift1: 'Second gift', giftRibbon0: 'Ribbon', giftRibbon1: 'Second ribbon', pine: 'Pine tree', hat: 'Hat', hatBrim: 'Hat brim', hatBand: 'Hat band', hatPom: 'Hat trim', hatBuckle: 'Buckle', hat2: 'Second hat', hat3: 'Third hat', hatBrim2: 'Second brim', hatBrim3: 'Third brim', hatBand2: 'Second band', hatBand3: 'Third band', loop: 'Hanging loop' },
        styles: { view: [12, 8], hint: 'Mix the cards, or add your own bits in the Decorate tab', cats: [{ key: 'hat', label: 'Hats' }, { key: 'neck', label: 'Round the neck' }, { key: 'arms', label: 'Arms' }, { key: 'friend', label: 'Next to the snowman' }, { key: 'eyes', label: 'Eyes', view: [0, 4], with: { hat: 0, arms: 0, neck: 0, balls: 0, mound: 0 } }, { key: 'nose', label: 'Noses', view: [26, 4], with: { hat: 0, arms: 0, neck: 0, balls: 0, mound: 0 } }, { key: 'mouth', label: 'Mouths', view: [0, 0], with: { hat: 0, arms: 0, neck: 0, balls: 0, mound: 0 } }, { key: 'buttons', label: 'Buttons', view: [0, 6], with: { neck: 0 } }, { key: 'shape', label: 'Snowballs', with: { hat: 0, neck: 0, arms: 0 } }, { key: 'scheme', label: 'Colors' }] },
        paints: [['Snow', 'cSnow'], ['Scarf', 'cScarf'], ['Hat', 'cHat'], ['Arms', 'cArms']],
        stickers: { id: 'decorate', label: 'Decorate', title: 'Pick something, then tap the snowman', hint: 'Pick something, then tap the snowman', on: /./, sizes: [4, 20, 9], shapes: [['button', 'Button', 5], ['coal', 'Coal', 21], ['gem', 'Gem', 11], ['star3', 'Star', 2], ['heart', 'Heart', 6], ['holly', 'Holly', 5], ['bow', 'Bow', 5], ['ginger', 'Gingerbread'], ['snow', 'Snowflake', 10], ['flower', 'Flower', 8]] },
        parameters: [
          opt('Style', 'hat', 'Hat', ['Bare head', 'Top hat', 'Santa hat', 'Knitted cap', 'Leprechaun hat', 'Party hat', 'Cowboy hat', 'Straw hat', 'Crown', 'Flower wreath', 'Witch hat'], 1), num('Style', 'stack', 'Hats on top of each other', 1, 3, 1, '', 1, function (p) { return p.hat > 0; }), opt('Style', 'neck', 'Neck', ['Nothing', 'Scarf', 'Bow tie', 'Holly garland'], 1), opt('Style', 'arms', 'Arms', ['None', 'Out to the sides', 'Up in the air', 'Waving'], 3), opt('Style', 'mittens', 'Mittens', ['Off', 'On'], 0),
          opt('Style', 'friend', 'Company', ['Alone', 'A broom', 'A robin', 'A little snowman', 'Gifts', 'A pine tree'], 0), opt('Face', 'eyes', 'Eyes', EYE_STYLES, 1), opt('Face', 'nose', 'Nose', ['Carrot', 'Red button', 'Coal'], 0), opt('Face', 'mouth', 'Mouth', ['Pebbles', 'Smile', 'Laughing'], 0), opt('Face', 'blush', 'Rosy cheeks', ['Off', 'On'], 1), opt('Face', 'brows', 'Eyebrows', ['Off', 'On'], 0), opt('Style', 'buttons', 'Buttons', ['None', 'Coal', 'Coat buttons', 'Stars', 'Hearts', 'Gems'], 1), opt('Style', 'scheme', 'Colors', ['Classic', 'Icy blue', 'Candy', 'Woodland', 'Twilight', 'Sorbet'], 0), sizeParam(),
          opt('Snowballs', 'balls', 'Snowballs', ['Two', 'Three', 'Four'], 1), opt('Snowballs', 'shape', 'Shape', ['Round', 'Chubby', 'Wobbly stack'], 0), num('Snowballs', 'baseR', 'Bottom ball size', 14, 30, 21, ' mm', 1), num('Snowballs', 'taper', 'Each ball next to the one below', 60, 90, 76), opt('Snowballs', 'mound', 'Snow mound', ['Off', 'On'], 1), num('Snowballs', 'armLen', 'Arm length', 60, 130, 90, '%', 5, function (p) { return p.arms > 0; }), opt('Snowballs', 'loop', 'Ornament loop on top', ['Off', 'On'], 0)
        ],
        presets: [['Frosty friend', {}], ['Santa\'s helper', { hat: 2, neck: 3, buttons: 2, friend: 4, arms: 1, mittens: 1 }], ['Cozy knit', { hat: 3, neck: 1, scheme: 1, shape: 1, eyes: 3, mouth: 1, friend: 3, buttons: 0 }], ['Sweeping up', { hat: 7, neck: 1, friend: 1, scheme: 3, arms: 1, brows: 1 }], ['Birthday snowman', { hat: 5, neck: 2, buttons: 4, scheme: 2, mouth: 2, arms: 2, mittens: 1 }], ['Snow queen', { hat: 8, neck: 0, buttons: 5, scheme: 4, eyes: 0, mouth: 1, nose: 2, friend: 0 }], ['Cowboy snow', { hat: 6, neck: 1, scheme: 3, arms: 1, brows: 1, buttons: 3 }], ['Melting smile', { balls: 0, hat: 9, neck: 0, scheme: 5, shape: 1, eyes: 0, mouth: 1, buttons: 0, arms: 2 }], ['Hat seller', { hat: 1, stack: 3, arms: 3, neck: 2 }], ['Bird watcher', { hat: 1, friend: 2, balls: 2, taper: 80, baseR: 19 }], ['Little ornament', { size: 60, loop: 1, mound: 0, hat: 2, arms: 0, neck: 3, balls: 0 }]]
      }, buildSnowman);
