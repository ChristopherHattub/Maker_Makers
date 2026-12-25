      var GHOST = [['#eef1fb', '#ff9dbb', '#20242e'], ['#c9f2a5', '#7cc268', '#24401f'], ['#d9c8f7', '#ff9dd0', '#3b2566'], ['#ffb066', '#ff7a4d', '#4a2410'], ['#3a3f63', '#8a7be0', '#f6f0ff'], ['#ffd0e0', '#ff7fa8', '#6b2340']];
      var PAINTS = { cSheet: /^sheet$/, cHat: /^(hat|hatBrim)$/, cMark: /^mark$/ };
      //#sculpts ghost-classic ghost-chubby ghost-boo ghost-cat
      var GHOSTS = [['ghost-classic', 54, 18, 73, 0], ['ghost-chubby', 41, 24, 62, 0], ['ghost-boo', 56, 17, 74, 2], ['ghost-cat', 47, 19, 64, 0]]; // eye height, head radius, top of the head, z of the head
      function pailOn(F, at, k, face) { // a jack-o'-lantern bucket
        var f = model('candy-pail', at, k);
        F.add('pail', f, '#f28c28', { fine: 0.4 });
        F.add('pailHandle', put(function (x, y, z) { return Math.max(Math.hypot(Math.hypot(x, y) - 4.6, z) - 0.8, -y); }, [at[0], at[1] + 9.2 * k, at[2]], 0, k), '#20242e', { fine: 0.35 });
        var eye = poly2([[-1, -0.7], [1, -0.7], [0, 1]]), g = function (x, y) { x = (x - at[0]) / k; y = (y - at[1]) / k - 5.4; return Math.min(eye(Math.abs(x) - 2, y - 1) * k, Math.max(Math.hypot(x, y + 0.2) - 2.6, -Math.hypot(x, y - 1) + 2.4) * k); };
        if (face) F.add('pailFace', function (x, y, z) { var d = f(x, y, z); return z < at[2] || d > 3 || d < -3 ? Math.max(3, Math.abs(d)) : Math.max(d - 0.5, -d - 1, g(x, y)); }, '#20242e', { fine: 0.3 });
      }
      function buildGhost(p, draft) {
        var C = GHOST[p.scheme], G = GHOSTS[p.body], sx = p.width / 100, sy = p.height / 100, base = [0, 7.4, 0, 0][p.base], F = new Fig(p, draft, [-66, 66, 0, 150, -60, 66], 0.6);
        var lean = Math.tan(p.lean * TAU / 360), raw = model(G[0], [0, base - 0.9, 0], [sx, sy, sx]), body = function (x, y, z) { return raw(x - Math.max(y - base, 0) * lean, Math.max(y, base + 1.5), z) * 0.94; }; // the hem goes straight down into the bed
        var ey = base + G[1] * sy, R = G[2] * sx, ex = (ey - base) * lean, top = base + G[3] * sy;
        F.on('ghost').add('sheet', body, C[0], { reach: 0.62 });
        function on(x, y) { return [x + (y - base) * lean, y]; }
        // Face: dark patches that follow the sheet
        function skin(name, g, color, up, fine) { F.add(name, function (x, y, z) { var d = body(x, y, z); return z < 0 || d > 3 || d < -3 ? Math.max(3, Math.abs(d)) : Math.max(d - up, -d - 1.2, g(x - (y - base) * lean, y) * 0.9); }, color, { fine: fine || 0.32 }); }
        var e = p.eyeSize / 100, q = R * 0.36, r = R * 0.17 * e, dark = C[2];
        function pair(g) { return function (x, y) { return g(Math.abs(x) - q, y - ey, x < 0 ? -1 : 1); }; }
        function oval(a, b) { return function (x, y) { return (Math.hypot(x / a, y / b) - 1) * Math.min(a, b); }; }
        var arc = function (up) { return function (x, y) { return Math.max(Math.abs(Math.hypot(x, y + up * r * 0.5) - r * 1.05) - r * 0.24, -up * (y + up * r * 0.35)); }; };
        var smile = function (w, up) { return function (x, y) { return Math.max(Math.abs(Math.hypot(x, y - ey + R * 0.16) - w) - R * 0.045, y - ey + R * 0.22); }; };
        var face = p.face;
        if (face === 0) skin('face', function (x, y) { return Math.min(pair(oval(r, r * 1.5))(x, y), oval(r * 0.95, r * 1.25)(x, y - ey + R * 0.5)); }, dark, 0.7);
        if (face === 1) skin('face', function (x, y) { return Math.min(pair(oval(r * 0.95, r * 1.35))(x, y), smile(R * 0.2)(x, y)); }, dark, 0.7);
        if (face === 2) skin('face', function (x, y) { return Math.min(pair(arc(1))(x, y), Math.max(Math.hypot(x, y - ey + R * 0.2) - R * 0.24, y - ey + R * 0.2)); }, dark, 0.7);
        if (face === 3) skin('face', function (x, y) { return Math.min(pair(arc(-1))(x, y), oval(r * 0.5, r * 0.6)(x, y - ey + R * 0.36)); }, dark, 0.7);
        if (face === 4) skin('face', function (x, y) { return Math.min(pair(function (a, b, s) { return Math.max(oval(r * 1.15, r * 1.3)(a, b), b - r * 0.45 - a * 0.5); })(x, y), Math.max(Math.abs(Math.hypot(x, y - ey + R * 0.62) - R * 0.2) - R * 0.045, -(y - ey + R * 0.55))); }, dark, 0.7);
        if (face === 5) skin('face', function (x, y) { return Math.min(x < 0 ? pair(arc(1))(x, y) : pair(oval(r, r * 1.4))(x, y), smile(R * 0.2)(x, y)); }, dark, 0.7);
        if (face === 6) skin('face', function (x, y) { var u = (x + R * 0.5) / (R * 0.143), z = Math.abs(u - Math.round(u)) * R * 0.143; return Math.min(pair(oval(r * 1.25, r * 1.5))(x, y), poly2([[-r * 0.4, ey - r * 2], [r * 0.4, ey - r * 2], [0, ey - r * 1.2]])(x, y), Math.max(Math.abs(x) - R * 0.38, Math.min(Math.abs(y - ey + R * 0.48) - R * 0.03, Math.max(z - R * 0.02, Math.abs(y - ey + R * 0.48) - R * 0.09)))); }, dark, 0.7);
        if (face < 2 || face === 5) skin('shine', function (x, y) { return face === 5 && x < 0 ? 5 : pair(function (a, b, s) { return Math.hypot(a * s + r * 0.25, b - r * 0.55) - r * 0.36; })(x, y); }, '#ffffff', 1.2, 0.28);
        if (p.blush) skin('blush', function (x, y) { return oval(R * 0.13, R * 0.085)(Math.abs(x) - R * 0.62, y - ey + R * 0.3); }, C[1], 0.6);
        // Print on the sheet
        var my = base + (ey - base) * 0.42, w = R * 0.42 * p.markSize / 100, g = null;
        if (p.mark === 1) g = star2(5, w, w * 0.46);
        if (p.mark === 2) g = heart2(w * 0.95);
        if (p.mark === 3) g = function (x, y) { return Math.max(Math.hypot(x, y) - w * 0.95, w * 0.82 - Math.hypot(x - w * 0.42, y - w * 0.1)); };
        if (p.mark === 4) g = poly2([[-w * 0.15, w * 1.1], [w * 0.55, w * 1.1], [w * 0.14, w * 0.25], [w * 0.6, w * 0.25], [-w * 0.35, -w * 1.15], [-w * 0.05, -w * 0.1], [-w * 0.55, -w * 0.1]]);
        if (p.mark === 5) { var bat = [[0, 0.32], [0.14, 0.55], [0.24, 0.34], [0.45, 0.38], [0.72, 0.66], [1.1, 0.6], [1.02, 0.14], [0.86, -0.1], [0.68, 0], [0.54, -0.28], [0.32, -0.14], [0.12, -0.42], [0, -0.45]]; g = poly2(bat.concat(bat.slice(1, -1).reverse().map(function (b) { return [-b[0], b[1]]; })).map(function (b) { return [b[0] * w, b[1] * w]; })); }
        if (g) skin('mark', function (x, y) { return g(x, y - my); }, C[1], 0.8);
        if (p.mark === 6) { var spots = []; for (var i = 0; i < 26; i++) { var a = i * 2.399, h = base + 6 + (ey - base - R * 0.9) * ((i + 0.5) / 26); spots.push([a, h, 1.6 + (i % 3) * 0.5]); } F.add('mark', function (x, y, z) { var d = body(x, y, z); if (d > 3 || d < -3) return Math.max(3, Math.abs(d)); var m = BIG, a = Math.atan2(x, z), r = Math.hypot(x, z); spots.forEach(function (s) { var t = a - s[0]; t -= Math.round(t / TAU) * TAU; m = Math.min(m, Math.hypot(t * r, y - s[1]) - s[2] * p.markSize / 100); }); return Math.max(m * 0.8, d - 0.8, -d - 1.2); }, C[1], { fine: 0.4 }); }
        stickOn(F, p, body);
        // Hats sit on the crown of the head
        var hx = (top - base) * lean, k = R / 14, hy = top - R * 0.32, tilt = -7 - p.lean;
        function hat(f, dy) { return put(f, [hx, hy + (dy || 0), G[4]], tilt, k); }
        F.on('hat');
        if (p.hat === 1) { F.add('hat', hat(model('hat-crooked', [0, 0.6, 0])), '#33264f', { reach: 0.8 }); F.add('hatBrim', hat(model('brim-wavy', [0, 0.6, 0], 0.82)), '#33264f', { reach: 0.8 }); F.add('hatBand', hat(lathe([[0, 1.4], [10.9, 1.4], [10.4, 4.6], [0, 4.6]])), '#f28c28'); }
        if (p.hat === 2) { F.add('hat', hat(lathe([[0, -3], [9, -1], [9, 0.6], [0.8, 23], [0, 23.4]])), '#ff8fc0', { reach: 0.8 }); F.add('hatBand', hat(function (x, y, z) { var r = Math.hypot(x, z), a = Math.atan2(x, z) / TAU * 2 + y / 14; return Math.max(Math.abs(a - Math.round(a)) * 14 - 2.2, Math.abs(r - 9.4 + y * 0.367) - 0.9, -y, y - 20) * 0.7; }), '#ffd23f', { fine: 0.4 }); F.add('hatPom', hat(ball([0, 23.6, 0], 3.2)), '#ffffff', { fine: 0.4 }); }
        if (p.hat === 3) F.add('bow', put(any([both2(cap([2, 0, 0], [8.4, 1, 0], 2, 4.8)), ball([0, 0, 1], 3)], 0.8), [hx + R * 0.45, top - R * 0.1, G[4] + 2], -20, k), '#ff5d8f', { fine: 0.45 });
        if (p.hat === 4) { F.add('hat', hat(model('pumpkin-squat', [0, -5, 0], 0.42)), '#f28c28', { reach: 0.8, fine: 0.5 }); F.add('hatStem', hat(model('stem-curly', [0, 7.6, 0], 0.55)), '#5f8a3c', { fine: 0.45 }); }
        if (p.hat === 5) { F.add('hat', hat(function (x, y, z) { var a = Math.atan2(x, z) / TAU * 5, u = Math.abs(a - Math.round(a)), r = Math.hypot(x, z); return Math.max(Math.abs(r - 9.2 - y * 0.18) - 1.2, -y - 2.5, y - 10 + u * 13) * 0.8; }), '#ffc93c', { fine: 0.45, reach: 0.8 }); F.add('hatBand', hat(spin(ball([0, 1.6, 10.4], 1.5), 5)), '#e2374b', { fine: 0.35 }); }
        // In front, beside and under
        F.on('treat');
        var fz = (p.body === 1 ? 32 : 26) * sx;
        if (p.hold === 1) pailOn(F, [ex * 0.3, base + 9 * sy, fz + 2], 1.15, true);
        if (p.hold === 2) F.add('heart', put(pillow(heart2(9), 1.2, 4.2), [ex * 0.3, base + 15 * sy, fz + 1]), '#ff4d6d', { fine: 0.4 });
        if (p.hold === 3) { F.add('candy', put(any([ball([0, 0, 0], 5.6), both2(put(function (x, y, z) { return Math.max(Math.hypot(y, z) - 0.8 - x * 0.62, -x, x - 6.4); }, [4.6, 0, 0]))]), [ex * 0.3, base + 13 * sy, fz + 2], 20), '#ffd23f', { fine: 0.4 }); F.add('candyStripe', put(function (x, y, z) { var d = Math.hypot(x, y, z) - 6.1, a = Math.atan2(y, z) / TAU * 5 + x * 0.09; return Math.max(d, -d - 1.4, (Math.abs(a - Math.round(a)) - 0.22) * 6); }, [ex * 0.3, base + 13 * sy, fz + 2], 20), '#d7263d', { fine: 0.35 }); }
        F.on('friend');
        var bx = 40 * sx + 8;
        if (p.friend === 1) { F.add('cat', model('black-cat', [bx, 0, 12]), '#2b2e3a', { fine: 0.45 }); F.add('catEyes', any([-1, 1].map(function (s) { return ell([bx + s * 2.5, 18.4, 18.4], [1.5, 1.7, 1.2]); })), '#ffd23f', { fine: 0.28 }); F.add('catPupils', any([-1, 1].map(function (s) { return ell([bx + s * 2.4, 18.4, 19.3], [0.6, 1.3, 0.7]); })), '#20242e', { fine: 0.25 }); }
        if (p.friend === 2) { F.add('pumpkin', model('pumpkin-round', [bx + 3, 0, 14], 0.4), '#f28c28', { fine: 0.45 }); F.add('pumpkinStem', model('stem-curly', [bx + 3, 17.4, 14], 0.5), '#5f8a3c', { fine: 0.4 }); }
        if (p.friend === 3) { F.add('stone', model('tombstone', [bx + 4, 0, 2], 1.35), '#8f93a6', { fine: 0.5 }); }
        if (p.friend) F.add('ground', function (x, y, z) { return Math.max(Math.min(Math.hypot(x / 1.1, z) - 30 * sx, cap([0, 0, 6], [bx + 3, 0, 9], p.friend === 3 ? 15 : 13)(x, 0, z)), -y, y - 1.6); }, '#6f9b4a');
        F.on('base');
        if (p.base === 1) F.add('cloud', model('cloud-base', [0, 0, 0], [1.5 * sx, 1, 1.5 * sx]), '#e6ecfb');
        return F.done();
      }
      //#page
      holidayPage({
        code: 'MM-001', category: 'SPOOKY // FIGURES', title: 'Ghost Builder', fileName: 'Ghost', minFrame: 110,
        partNames: { sheet: 'Sheet', face: 'Face', shine: 'Eye sparkle', blush: 'Cheeks', mark: 'Print on the sheet', hat: 'Hat', hatBrim: 'Hat brim', hatBand: 'Hat band', hatPom: 'Pompom', hatStem: 'Pumpkin stem', bow: 'Bow', pail: 'Candy pail', pailHandle: 'Pail handle', pailFace: 'Pail face', heart: 'Heart', candy: 'Candy', candyStripe: 'Candy stripes', cat: 'Cat', catEyes: 'Cat eyes', catPupils: 'Cat pupils', pumpkin: 'Pumpkin', pumpkinStem: 'Stem', stone: 'Tombstone', ground: 'Grass', cloud: 'Cloud' },
        styles: { view: [14, 12], cats: [{ key: 'body', label: 'Ghosts', only: /sheet|face|shine|blush/ }, { key: 'face', label: 'Faces', only: /sheet|face|shine|blush/, view: [0, 6] }, { key: 'hat', label: 'Hats' }, { key: 'hold', label: 'Holding' }, { key: 'mark', label: 'Print on the sheet', view: [0, 6], with: { hold: 0 } }, { key: 'friend', label: 'Friends' }, { key: 'base', label: 'Floating on' }, { key: 'scheme', label: 'Colors' }] },
        paints: [['Sheet', 'cSheet'], ['Hat', 'cHat'], ['Print', 'cMark']],
        stickers: { on: /^(sheet|mark|face|blush|sticker)/, sizes: [5, 24, 12], shapes: [['star', 'Star'], ['heart', 'Heart'], ['moon', 'Moon'], ['bat', 'Bat'], ['bolt', 'Lightning'], ['flower', 'Flower'], ['dot', 'Dot']] },
        parameters: [
          opt('Style', 'body', 'Ghost', ['Classic', 'Chubby', 'Reaching out', 'Kitty ears'], 0), opt('Style', 'face', 'Face', ['Boo!', 'Friendly', 'Giggling', 'Sleepy', 'Grumpy', 'Winking', 'Skeleton'], 1), opt('Style', 'hat', 'Hat', ['None', 'Witch hat', 'Party hat', 'Bow', 'Pumpkin cap', 'Crown'], 1),
          opt('Style', 'hold', 'Holding', ['Nothing', 'Candy pail', 'Heart', 'Wrapped candy'], 1), opt('Style', 'mark', 'Print', ['Plain', 'Star', 'Heart', 'Moon', 'Lightning', 'Bat', 'Dots'], 0), opt('Style', 'friend', 'Friend', ['Alone', 'Black cat', 'Pumpkin', 'Tombstone'], 0), opt('Style', 'base', 'Base', ['The floor', 'A cloud'], 0), opt('Style', 'scheme', 'Colors', ['Sheet white', 'Slime green', 'Lilac', 'Pumpkin', 'Midnight', 'Bubblegum'], 0), sizeParam(),
          num('Ghost', 'height', 'Height', 80, 135, 100), num('Ghost', 'width', 'Width', 80, 125, 100), num('Ghost', 'lean', 'Swoop to the side', -14, 14, 0, '°'), num('Face', 'eyeSize', 'Eye size', 70, 140, 105), opt('Face', 'blush', 'Rosy cheeks', ['Off', 'On'], 1), num('Print', 'markSize', 'Print size', 60, 150, 100, '%', 5, function (p) { return p.mark > 0; })
        ],
        presets: [['Little witch', {}], ['Trick or treater', { body: 1, face: 0, hat: 0, hold: 1, friend: 2 }], ['Party ghost', { body: 0, face: 2, hat: 2, hold: 3, mark: 6, scheme: 2 }], ['Boo to you', { body: 2, face: 0, hat: 0, hold: 0, height: 110 }], ['Kitty ghost', { body: 3, face: 2, hat: 3, hold: 2, scheme: 5 }], ['Cloud nap', { body: 1, face: 3, hat: 0, hold: 0, base: 1, mark: 3, scheme: 0 }], ['Graveyard gang', { body: 0, face: 6, hat: 0, hold: 0, friend: 3, scheme: 1 }], ['Midnight king', { body: 2, face: 4, hat: 5, hold: 0, mark: 4, scheme: 4 }], ['Pumpkin head', { body: 1, face: 1, hat: 4, hold: 0, friend: 1, scheme: 3 }], ['Swooping spook', { body: 0, face: 5, hat: 1, hold: 0, lean: 11, mark: 5, scheme: 0 }]]
      }, buildGhost);
