      var GOURD = [['#f28c28', '#d9701a', '#6d8f3c', '#4f7a34'], ['#f6ead0', '#e4d0a4', '#8a7a4c', '#6b8a4a'], ['#7f9f86', '#64856c', '#8a6a42', '#4f7a34'], ['#5b3a86', '#46296e', '#2f2f3d', '#3f9b4e'], ['#ff9fc0', '#ec7fa5', '#5fae7a', '#4f9b5e'], ['#2f3340', '#23262f', '#e0a82e', '#e0a82e']];
      var PAINTS = { cSkin: /^(body|lid)$/, cStem: /^stem$/, cHat: /^(hat|hatBrim|bow)$/ };
      //#sculpts pumpkin-round pumpkin-squat pumpkin-tall pumpkin-swirl pumpkin-gourd stem-curly stem-stump stem-hook
      var GOURDS = [['pumpkin-round', 46.5, 0.13, 21], ['pumpkin-squat', 33.6, 0.2, 15.5], ['pumpkin-tall', 59.4, 0.1, 28], ['pumpkin-swirl', 44.5, 0.14, 20], ['pumpkin-gourd', 61.8, 0.06, 20]], STEMS = ['stem-curly', 'stem-stump', 'stem-hook'];
      // Faces: g(x, y) around the middle of the face, drawn for a pumpkin 30 mm in radius. Every opening is pointed or round at the top, so it prints without supports.
      var FACES = (function () {
        function tri(x, y, a, b, t) { return poly2([[x - a, y], [x + a, y], [x + (t || 0), y + b]]); }
        function grin(w, d, teeth) { return function (x, y) { var o = Math.max(Math.hypot(x / w, y / d) - 1, 0.62 - Math.hypot(x / w, (y - d * 0.62) / d) + 0.22) * Math.min(w, d); o = Math.max(o, y - 1 + Math.abs(x) * 0.12); teeth.forEach(function (t) { o = Math.max(o, -Math.max(Math.abs(x - t[0]) - t[1], t[2] > 0 ? y + d * 0.55 : -y - d * 0.66)); }); return o; }; }
        function pair(g) { return function (x, y) { return g(Math.abs(x), y); }; }
        function all() { var l = arguments; return function (x, y) { var d = BIG; for (var i = 0; i < l.length; i++) d = Math.min(d, l[i](x, y)); return d; }; }
        function eye(x, y, a, b) { return function (u, v) { return (Math.hypot((u - x) / a, (v - y) / b) - 1) * Math.min(a, b); }; }
        function arc(x, y, r, w, up) { return function (u, v) { return Math.max(Math.abs(Math.hypot(u - x, v - y) - r) - w, up ? y - v : v - y); }; }
        return [
          all(pair(tri(10, 3, 5.6, 9.4, -1)), tri(0, -1.6, 2.4, 4), move(grin(17, 11, [[-7, 1.7, 1], [6, 1.7, 1], [0, 1.9, -1]]), 0, -5)),
          all(pair(eye(9.5, 7, 4.2, 6)), move(grin(12, 8, []), 0, -3.4)),
          all(pair(arc(9.5, 4, 4.8, 1.25, true)), move(grin(11, 8.4, [[0, 1.8, 1]]), 0, -2.4)),
          all(pair(function (x, y) { return Math.max(Math.hypot(x - 9.8, y - 6) - 6, y - 6.6 - (x - 9.8) * 0.62); }), move(function (x, y) { var u = x / 4.2, z = Math.abs(u - Math.round(u)) * 8.4 - 2.1; return Math.max(Math.abs(y + 6 - x * x * 0.024 - z) - 2.3, Math.abs(x) - 15); }, 0, 1)),
          all(pair(eye(9.5, 7, 5, 6.2)), eye(0, -7, 5, 7)),
          all(function (x, y) { return x < 0 ? arc(-9.5, 4, 4.8, 1.25, true)(x, y) : eye(9.5, 7, 4.2, 6)(x, y); }, move(grin(12, 8, [[4, 1.7, 1]]), 0, -3.4)),
          all(pair(move2h(9.6, 7.5, 5.6)), move(grin(11, 8, []), 0, -3)),
          all(pair(tri(8.6, 5, 5, 7)), poly2([[-1.8, 0], [1.8, 0], [0, 3.4]]), pair(function (x, y) { return Math.min(rod2([5, -1.4], [18, 1.6], 0.8, 0.5)(x, y), rod2([5, -3.8], [18, -4.2], 0.8, 0.5)(x, y)); }), pair(arc(3.4, -4.6, 3.4, 0.9, false))),
          all(pair(eye(9.8, 7, 5.4, 6.4)), pair(tri(0, 1, 2.6, 4)), function (x, y) { return Math.max(Math.abs(x) - 13, Math.min(Math.abs(y + 6) - 1.1, Math.max(Math.abs(x / 5 - Math.round(x / 5)) * 5 - 0.85, Math.abs(y + 6) - 4))); })
        ];
        function move(g, dx, dy) { return function (x, y) { return g(x - dx, y - dy); }; }
        function move2h(x, y, s) { var h = heart2(s); return function (u, v) { return h(u - x, v - y); }; }
      })();
      function buildPumpkin(p, draft) {
        var C = GOURD[p.scheme], G = GOURDS[p.shape], w = p.width / 100, h = p.height / 100, F = new Fig(p, draft, [-62, 62, 0, 150, -46, 58], 0.6), H = G[1] * h, solid = model(G[0], [0, 0, 0], [w, h, w]);
        var body = p.warts ? function (x, y, z) { var d = solid(x, y, z); if (d > 4 || d < -4) return d; var s = 0; for (var i = 0; i < WARTS.length; i++) { var q = WARTS[i], a = x - q[0] * w, b = y - q[1] * H, c = z - q[2] * w, r = q[3] * (0.5 + p.warts / 100); s = Math.max(s, r - Math.sqrt(a * a + b * b + c * c) * 0.8); } return d - Math.min(s, 1.8); } : solid;
        var wall = p.wall, inner = p.inside ? function (x, y, z) { return body(x, y, z) + wall; } : null, fy = G[3] * h, g = p.face ? FACES[p.face - 1] : null, fs = p.faceSize / 100, own = carved(p, p.inside ? 14 : p.deep);
        // Hollow: the roof of the hole climbs at 45 degrees, so the lid's rim needs no supports. The lid lifts off for an LED tea light.
        var lidY = H * (p.shape === 4 ? 0.8 : 0.76), lidR = 13.5 * w;
        if (g) { // keep the whole face on the pumpkin: a floor of 4 mm under the chin, and clear of the lid
          var lo = 0, hi = 0, room = (p.inside ? lidY - 3 : H * 0.9) - 4;
          for (var gy = -34; gy <= 34; gy += 0.5) for (var gx = -28; gx <= 28; gx += 1) if (g(gx, gy) < 0) { lo = Math.min(lo, gy); hi = Math.max(hi, gy); }
          fs = Math.min(fs, room / (hi - lo)); fy = clamp(fy, 4 - lo * fs, 4 + room - hi * fs);
        }
        function face(x, y) { return g(x / fs, (y - fy) / fs) * fs; }
        function hole(x, y, z) { // what the face and the visitor's own shapes cut away
          var d = g && z > 0 ? face(x, y) : BIG;
          if (own) d = Math.min(d, own(x, y, z));
          return d;
        }
        var any = !!g || !!own;
        function shellCut(d, x, y, z) { // hollow it from below the lid
          if (!inner) return d;
          var r = Math.hypot(x, z), i = Math.max(inner(x, y, z), 2.6 - y, r + y - lidY - lidR + 3.2 - (0)), neck = Math.max(r - lidR + 2.4 - (y - lidY) * 0.55, lidY - 6 - y);
          return Math.max(d, -Math.min(i, neck));
        }
        var cone = function (x, y, z) { return (Math.hypot(x, z) - lidR - (y - lidY) * 0.55) * 0.87; }; // the lid is a plug that widens upwards
        F.on('pumpkin').add('body', function (x, y, z) {
          var d = body(x, y, z);
          if (d > 6) return d;
          d = shellCut(d, x, y, z);
          if (inner) d = Math.max(d, -Math.max(cone(x, y, z) , lidY - 3 - y));
          if (any && d < 3) { var q = hole(x, y, z); d = Math.max(d, p.inside ? -q : -Math.max(q, -solid(x, y, z) - p.deep)); }
          return d;
        }, C[0], { reach: p.inside ? 0.8 : 0.85, fine: any ? 0.5 : undefined });
        if (any && !p.inside) F.add('glow', function (x, y, z) { var d = solid(x, y, z); return d > 1 || d < -p.deep - 4 ? Math.max(Math.abs(d), 3) : Math.max(hole(x, y, z) - 0.3, d + p.deep - 0.25, -d - p.deep - 1.4); }, ['#ffd23f', '#e8731a', '#ffd23f', '#8fe06a', '#a3245c', '#ffb52e'][p.scheme], { fine: 0.45 });
        var ty = H * (1 - G[2]), stemUp = 0;
        F.on('lid');
        if (p.inside) { F.add('lid', function (x, y, z) { var d = body(x, y, z); return d > 6 ? d : Math.max(d, cone(x, y, z) + 0.35, lidY - 1.4 - y, Math.hypot(x, z) - lidR - 9); }, C[0], { free: true, drop: 0, box: [-30, 30, lidY - 3, H + 4, -30, 30] }); }
        var k = p.stemSize / 100 * 1.15;
        var bare = !(p.inside && (p.hat === 1 || p.hat === 2)); // the lid's smaller hat sits where the stem would be
        if (bare) F.add('stem', model(STEMS[p.stem], [0, ty - 1, 0], k, 0, 0, -p.stemTurn), C[2], { fine: 0.42, floor: p.inside ? lidY - 1.4 : undefined });
        var low = p.inside ? lidY - 1.4 : undefined; // nothing on the lid hangs lower than the lid, so it prints flat
        if (p.leaf && bare) { F.add('leaf', put(model('pumpkin-leaf', [0, 0, 0], 0.95 * k), [3 * k, ty + 2.4 * k, 7], -58, 1, -52), C[3], { fine: 0.4, floor: low }); var vine = []; for (var i = 0; i <= 22; i++) { var t = i / 22; vine.push([-5 * k - 15 * t * k, ty + 3.4 * k - 3 * t + Math.sin(t * TAU * 2) * 2.2 * t, 7 + 6 * t + Math.cos(t * TAU * 2) * 2.6 * t, lerp(1.2, 0.8, t)]); } F.add('vine', path(vine), C[3], { fine: 0.4, floor: low }); }
        // Hats
        F.on('hat');
        var hk = w * (p.inside ? 1.02 : 1.5), hy = H * 0.93;
        function hat(f) { return put(f, [0, hy, -1], -6, hk); }
        if (p.hat === 1) { F.add('hat', hat(model('hat-floppy', [0, 0, 0])), '#33264f', { reach: 0.85, floor: low }); F.add('hatBrim', hat(model('brim-wavy', [0, 0, 0], 0.88)), '#33264f', { reach: 0.85, floor: low }); F.add('hatBand', hat(lathe([[0, 0.6], [11.2, 0.6], [10.8, 4], [0, 4]])), '#8fe06a', { floor: low }); }
        if (p.hat === 2) { F.add('hat', hat(lathe([[0, -2], [15.4, -0.6], [15.4, 0.8], [9.6, 0.9], [10.4, 15], [0, 15]])), '#20242e', { reach: 0.85, floor: low }); F.add('hatBand', hat(lathe([[0, 0.8], [10.5, 0.8], [10.7, 4.2], [0, 4.2]])), '#d7263d', { floor: low }); }
        if (p.hat === 3) F.add('bow', put(any2([both2(cap([2, 0, 0], [9, 1, 0], 2.2, 5)), ball([0, 0, 1], 3.2)]), [11 * w, H * 0.93, 12 * w], -22, w), '#ff5d8f', { fine: 0.45, floor: low });
        F.on('friend');
        if (p.friend === 1) { var cx = -30 * w - 9; F.add('cat', model('black-cat', [cx, 0, 16], [-1.05, 1.05, 1.05].map(Math.abs)), '#2b2e3a', { fine: 0.45 }); F.add('catEyes', any3(cx, 1.05), '#ffd23f', { fine: 0.28 }); }
        if (p.friend === 2) { [[33, 14, 0.42, 0], [27, 33, 0.3, 1]].forEach(function (b, i) { F.add('small' + i, model(i ? 'pumpkin-squat' : 'pumpkin-round', [b[0] * w + 4, 0, b[1]], b[2]), i ? '#f6ead0' : C[1], { fine: 0.45 }); F.add('smallStem' + i, model('stem-stump', [b[0] * w + 4, i ? 7.6 : 17.8, b[1]], 0.42), C[2], { fine: 0.4 }); }); }
        if (p.friend) F.add('ground', function (x, y, z) { return Math.max(cap([p.friend === 1 ? -30 * w - 9 : 0, 0, 14], [p.friend === 2 ? 31 * w + 4 : 0, 0, p.friend === 2 ? 22 : 8], p.friend === 2 ? 20 : 13, p.friend === 2 ? 17 : 22)(x, 0, z), -y, y - 1.6); }, '#6f9b4a');
        var made = F.done();
        if (p.inside) { var beside = [[(p.friend === 2 ? -1 : 1) * (30 * w + 24), 1.4 - lidY, -8]]; made.L.print = { lid: beside, hat: beside }; } // the lid prints next to the pumpkin
        return made;
        function any2(l) { return function (x, y, z) { return Math.min(l[0](x, y, z), l[1](x, y, z)); }; }
        function any3(cx, k) { return function (x, y, z) { return ell([2.5 * k, 18.4 * k, 16 + 6.4 * k], [1.5, 1.8, 1.2])(Math.abs(x - cx), y, z); }; }
      }
      var WARTS = (function () { var l = [], i; for (i = 0; i < 26; i++) { var a = i * 2.4, t = (i + 0.5) / 26, y = 0.12 + 0.76 * t, r = 30 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 0.5) / 0.62, 2))) * 0.985; l.push([r * Math.sin(a), y, r * Math.cos(a), 1.6 + (i * 7 % 5) * 0.4]); } return l; })();
      //#page
      var cutting = function (p) { return p.face > 0; };
      holidayPage({
        print: true, extra: { printActive: function (p) { return p.inside > 0; } },
        code: 'MM-002', category: 'SPOOKY // HARVEST', title: 'Pumpkin Plotter', fileName: 'Pumpkin', minFrame: 100,
        partNames: { body: 'Pumpkin', glow: 'Carved glow', lid: 'Lid', stem: 'Stem', leaf: 'Leaf', vine: 'Vine', hat: 'Hat', hatBrim: 'Hat brim', hatBand: 'Hat band', bow: 'Bow', cat: 'Cat', catEyes: 'Cat eyes', small0: 'Small pumpkin', small1: 'Tiny pumpkin', smallStem0: 'Small stem', smallStem1: 'Tiny stem', ground: 'Grass' },
        styles: { view: [12, 12], cats: [{ key: 'face', label: 'Faces', view: [0, 8] }, { key: 'shape', label: 'Pumpkins' }, { key: 'inside', label: 'Inside', view: [0, 34], with: { hat: 0 } }, { key: 'stem', label: 'Stems' }, { key: 'leaf', label: 'Leaf and vine' }, { key: 'hat', label: 'Hats' }, { key: 'friend', label: 'Friends' }, { key: 'scheme', label: 'Colors' }] },
        steady: true, paints: [['Pumpkin', 'cSkin'], ['Stem', 'cStem'], ['Hat', 'cHat']],
        stickers: { id: 'carve', label: 'Carve', colors: false, on: /^(body|glow)$/, sizes: [6, 34, 14], title: 'Pick a shape, then tap the pumpkin to carve it', hint: 'Tap the pumpkin to carve it', shapes: [['eyeTri', 'Triangle eye'], ['eyeRound', 'Round eye'], ['eyeMean', 'Mean eye'], ['nose', 'Nose'], ['grin', 'Toothy grin'], ['smile', 'Smile'], ['star', 'Star'], ['moon', 'Moon'], ['bat', 'Bat'], ['heart', 'Heart'], ['bolt', 'Lightning'], ['dot', 'Dot']] },
        parameters: [
          opt('Style', 'face', 'Face', ['No face', 'Classic grin', 'Happy', 'Giggling', 'Wicked', 'Surprised', 'Winking', 'Love-struck', 'Kitty', 'Skeleton'], 1), opt('Style', 'shape', 'Pumpkin', ['Round', 'Squat', 'Tall', 'Swirly', 'Gourd'], 0), opt('Style', 'inside', 'Inside', ['Solid', 'Hollow with a lid'], 0), opt('Style', 'stem', 'Stem', ['Curly', 'Stump', 'Hook'], 0), opt('Style', 'leaf', 'Leaf and vine', ['Off', 'On'], 1),
          opt('Style', 'hat', 'Hat', ['None', 'Witch hat', 'Top hat', 'Bow'], 0), opt('Style', 'friend', 'Friend', ['Alone', 'Black cat', 'Little pumpkins'], 0), opt('Style', 'scheme', 'Colors', ['Pumpkin', 'Ghost white', 'Dusty green', 'Midnight purple', 'Bubblegum', 'Black and gold'], 0), sizeParam(),
          num('Pumpkin', 'width', 'Width', 75, 140, 100), num('Pumpkin', 'height', 'Height', 75, 130, 100), num('Pumpkin', 'warts', 'Warts', 0, 100, 0), num('Face', 'faceSize', 'Face size', 70, 120, 100, '%', 5, cutting), num('Face', 'deep', 'Carving depth (solid pumpkin)', 1.5, 5, 2.5, ' mm', 0.5, function (p) { return !p.inside; }),
          num('Hollow', 'wall', 'Wall thickness', 2.4, 6, 3.2, ' mm', 0.4, function (p) { return p.inside; }), num('Stem', 'stemSize', 'Stem size', 60, 160, 100), num('Stem', 'stemTurn', 'Turn the stem', 0, 345, 0, '°', 15)
        ],
        presets: [['Classic jack', {}], ['Lantern with lid', { inside: 1, leaf: 0, stem: 1 }], ['Happy witch', { face: 2, hat: 1, leaf: 0 }], ['Wicked swirl', { face: 4, shape: 3, stem: 2, scheme: 3 }], ['Pumpkin patch', { face: 0, friend: 2, stem: 0 }], ['Kitty and cat', { face: 8, shape: 1, friend: 1, scheme: 1, leaf: 0 }], ['Dapper gent', { face: 6, shape: 2, hat: 2, leaf: 0 }], ['Lovely pumpkin', { face: 7, hat: 3, scheme: 4 }], ['Warty gourd', { face: 3, shape: 4, warts: 70, scheme: 2 }], ['Golden skull', { face: 9, scheme: 5, leaf: 0, stem: 1 }]]
      }, buildPumpkin);
