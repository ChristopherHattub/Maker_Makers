      // =======================================================================
      // Monster Mixer parts (source: tools/monster-mixer/parts.js): how the Blender models (tools/monster-mixer/blender, read by models.js)
      // become bodies, heads, limbs, tails, backs and hats. A part is a list of shells { c, d, m, f }, see models.js: c is a colour key, d
      // marks a small detail that is stuck on (the rest melts into the monster). The first shell is the part's skin. Axes: x right, y up,
      // z out of the face, in mm. The seed sets the size, the colours, the markings and the face.
      // Colour keys: 1 the part's own colour, 2 its second colour (both picked from the monster's colours by the seed), M the skin, N the tummy,
      // A B C accents, W white, K ink, P mouth red. In the models of eyes and mouths, L is the skin round them and I the iris.
      // =======================================================================
      function rng(seed) {
        var s = (seed * 2654435761) >>> 0 || 1;
        return function () { s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      }
      function oneOf(r, l) { return l[Math.min(l.length - 1, Math.floor(r() * l.length))]; }
      function near(r, k) { return 1 + (r() - 0.5) * 2 * k; } // 1, give or take k

      // The skin of a model as something to look at and put things on. It is kept per model at a coarse step; w, h, d stretch it (w < 0: mirrored).
      var SKINS = {};
      function skinOf(name, w, h, d) {
        var g = SKINS[name] || (SKINS[name] = meshField(model(name)[0].m, 1.3)), k = Math.min(Math.abs(w), h, d);
        return skinFrom(function (x, y, z) { return g(x / w, y / h, z / d) * k; });
      }
      function skinFrom(skin) {
        var S = { skin: skin };
        S.hit = function (c, u) { // the outermost skin seen from the point c along u
          var l = Math.hypot(u[0], u[1], u[2]) || 1, a = u[0] / l, b = u[1] / l, e = u[2] / l, t = 60, v, i; for (i = 0; i < 90 && t > 0; i++) { v = S.skin(c[0] + a * t, c[1] + b * t, c[2] + e * t); if (v < 0.02) break; t -= Math.max(v * 0.8, 0.05); }
          var p = [c[0] + a * t, c[1] + b * t, c[2] + e * t]; return { p: p, n: slope(p) };
        };
        function slope(p) { var q = 1.1, f = S.skin; return unit([f(p[0] + q, p[1], p[2]) - f(p[0] - q, p[1], p[2]), f(p[0], p[1] + q, p[2]) - f(p[0], p[1] - q, p[2]), f(p[0], p[1], p[2] + q) - f(p[0], p[1], p[2] - q)]); }
        S.front = function (x, y) { // a point beside or above the shape slides in until it is over the skin, so no eye floats next to a head
          for (var i = 0; i < 40; i++) {
            var z = 48, v; while (z > -20 && (v = S.skin(x, y, z)) > 0.01) z -= Math.max(Math.min(v, 9) * 0.7, 0.04);
            if (z > -19.5) break;
            y += y > 12 ? -0.7 : 0.7; x -= clamp(x, -0.25, 0.25);
          }
          return { p: [x, y, z], n: slope([x, y, z]) };
        };
        return S;
      }
      // A map of the face, a little smoothed: mouths are bent over it.
      function faceMap(S, x0, x1, y0, y1) {
        var st = 1.2, nx = Math.ceil((x1 - x0) / st) + 1, ny = Math.ceil((y1 - y0) / st) + 1, Z = [], i, j, k, W;
        for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) { var q = S.front(x0 + i * st, y0 + j * st).p; Z.push(Math.max(q[2], -4) - Math.hypot(q[0] - x0 - i * st, q[1] - y0 - j * st) * 1.2); }
        for (k = 0; k < 2; k++) { W = Z.slice(); for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) { var at = function (a, b) { return W[clamp(b, 0, ny - 1) * nx + clamp(a, 0, nx - 1)]; }; Z[j * nx + i] = Math.max((at(i, j) * 4 + at(i - 1, j) * 2 + at(i + 1, j) * 2 + at(i, j - 1) * 2 + at(i, j + 1) * 2 + at(i - 1, j - 1) + at(i + 1, j + 1) + at(i - 1, j + 1) + at(i + 1, j - 1)) / 16, W[j * nx + i] - 0.15); } }
        function cubic(a, b, c, d, t) { return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))); }
        function height(x, y) { var a = clamp((x - x0) / st, 0, nx - 1.001), b = clamp((y - y0) / st, 0, ny - 1.001), i = a | 0, j = b | 0, r = []; for (var v = -1; v < 3; v++) { var o = clamp(j + v, 0, ny - 1) * nx; r.push(cubic(Z[o + Math.max(i - 1, 0)], Z[o + i], Z[o + i + 1], Z[o + Math.min(i + 2, nx - 1)], a - i)); } return cubic(r[0], r[1], r[2], r[3], b - j); }
        return function (x, y, z) { var h = height(x, y), n = unit([height(x - 0.6, y) - height(x + 0.6, y), height(x, y - 0.6) - height(x, y + 0.6), 1.2]); return [x + n[0] * z, y + n[1] * z, h + n[2] * z]; };
      }

      // ---- Bodies: bottom at y = 0. Gives the skin, its height and half width, the shoulder height and markings of its own ----
      // o: { h, w: size of the model, sh: shoulder height, marks: it can wear markings }
      function body(name, key, o) {
        return { name: name, make: function (r) {
          var w = near(r, 0.1), h = near(r, 0.12), T = sized(w, h, w), id = 'body.' + key, S = skinOf(id, w, h, w), list = moveAll(model(id), T), kind = Math.floor(r() * 7);
          return { S: S, h: o.h * h, w: o.w * w, sh: o.sh || 0.62, list: joined(o.marks ? list.concat(moveAll(model('mark.' + key + '.' + kind), T)) : list), bare: list.filter(function (s, i) { return !i || !s.d; }) };
        } };
      }
      var BODIES = {
        blob: body('Blob', 'blob', { h: 32, w: 18, marks: true }), pear: body('Pear', 'pear', { h: 36, w: 16, sh: 0.7, marks: true }), egg: body('Hatching egg', 'egg', { h: 34, w: 15 }), robot: body('Robot box', 'robot', { h: 32, w: 15 }),
        grub: body('Grub', 'grub', { h: 36, w: 14, sh: 0.55 }), fluff: body('Fluffball', 'fluff', { h: 31, w: 17 }), barrel: body('Barrel', 'barrel', { h: 32, w: 15.4 }), cactus: body('Cactus', 'cactus', { h: 32.4, w: 15.4 }),
        dino: body('Dino tummy', 'dino', { h: 36, w: 15, sh: 0.7 }), slime: body('Slime', 'slime', { h: 31, w: 15, marks: true }), pumpkin: body('Pumpkin', 'pumpkin', { h: 28, w: 18 }), crystal: body('Crystal', 'crystal', { h: 32, w: 15 }),
        bot: body('Tin can', 'bot', { h: 30.6, w: 14.6 }), heart: body('Heart', 'heart', { h: 28, w: 17, sh: 0.66, marks: true })
      };

      // ---- Faces ----
      var LAYOUT = [null, [[0, 1.6, 1.36]], [[6.4, 0, 1.06]], [[7.2, -1.2, 0.88], [0, 5.8, 0.88]], [[5, -1, 0.78], [12, 3, 0.64]], [[5.4, -1.8, 0.7], [11.8, 1.6, 0.58], [0, 5.6, 0.7]], [[4.6, -2.4, 0.62], [10.8, 0, 0.58], [5.4, 6.4, 0.58]]];
      var EYES = ['round', 'round', 'round', 'wide', 'sleepy', 'angry', 'dot', 'cat', 'dizzy', 'spiral', 'star', 'happy'];
      var MOUTHS = { smile: 'Smile', fangs: 'Fangs', chomp: 'Chompers', tongue: 'Tongue', zigzag: 'Zigzag grin', buck: 'Buck teeth', under: 'Underbite', oh: 'Oh!', stitch: 'Stitches', wobble: 'Wobbly lip' };
      function mouthOn(S, kind, my, mw, lid, lift) { // the flat model of a mouth, bent over the skin; mw: half its width
        var k = mw / 6.4, at = faceMap(S, -7.4 * k, 7.4 * k, my - 9.5 * k, my + 5.5 * k); return recolor(model('mouth.' + kind), 'L', lid).map(function (s) { var q = bent(s, function (x, y, z) { return at(x * k, my + y * k, z * k + (lift || 0)); }); q.d = 1; return q; });
      }
      // q: { y: eye height, k: eye size, gap, my: mouth height, mw: half its width, n: eyes, style, mouth, lid: colour of the lids and lips, iris, lift: how far the face lies over the skin }
      function faceOn(S, q) {
        var out = [];
        (q.n ? LAYOUT[Math.min(q.n, 6)] : []).forEach(function (g) {
          (g[0] ? [-1, 1] : [1]).forEach(function (s) {
            var p = S.front(s * g[0] * q.gap, q.y + g[1] * q.k), k = 0.94 * g[2] * q.k, n = unit([p.n[0] * 0.8, p.n[1] * 0.7, Math.max(p.n[2], 0.35)]), L = q.lift || 0; // the eyes look ahead more than the skin does
            recolor(recolor(model('eye.' + q.style), 'L', q.lid), 'I', q.iris).forEach(function (e) { var m = moved(e, facing([p.p[0] + n[0] * L, p.p[1] + n[1] * L, p.p[2] + n[2] * L], n, [(g[0] ? s : 1) * k, k, k])); m.d = 1; out.push(m); });
          });
        });
        if (q.mouth) out = out.concat(mouthOn(S, q.mouth, q.my, q.mw, q.lid, q.lift));
        out.forEach(function (s) { s.face = 1; });
        return joined(out);
      }

      // ---- Heads: the neck is at the origin. o: { ey, ek, gap: eyes, my, mw: mouth, top, half: height and half width where hats go, style, mouth: false or a choice, n, c: skin } ----
      function head(name, key, o) {
        return { name: name, make: function (r, add) { // add: { eyes: extra ones caught, mouth }
          var k = near(r, 0.08), w = near(r, 0.1), flip = o.flip && r() < 0.5 ? -1 : 1, id = 'head.' + key, S = skinOf(id, w * k * flip, k, k), n = (o.n !== undefined ? o.n : oneOf(r, [2, 2, 2, 1, 3, 4])) + (add && add.eyes || 0);
          var mouth = add && add.mouth || (o.mouth === false ? '' : oneOf(r, o.mouth || Object.keys(MOUTHS)));
          var face = { y: o.ey * k, k: (o.ek || 1) * k * near(r, 0.08), gap: (o.gap || 1) * w, my: o.my * k, mw: o.mw || 6, n: n, lid: o.lid || o.c || '1', iris: '2', lift: o.lift, style: oneOf(r, o.style || EYES), mouth: mouth };
          return { list: joined(moveAll(model(id), sized(w * k * flip, k, k)).concat(faceOn(S, face))), S: S, top: o.top * k, half: o.half * w, eyes: Math.max(1, Math.min(n, 6)) };
        } };
      }
      var HEADS = {
        round: head('Round head', 'round', { ey: 16, my: 8.8, mw: 6.4, top: 28.4, half: 16 }), egg: head('Tall head', 'egg', { ey: 19.4, my: 8.4, gap: 0.96, top: 33.8, half: 12 }), brain: head('Big brain', 'brain', { ey: 13.4, ek: 1.04, my: 5.4, mw: 4.6, gap: 0.86, top: 33.4, half: 16, n: 2 }),
        frog: head('Frog head', 'frog', { n: 2, ey: 20, ek: 1.12, gap: 1.28, my: 9, mw: 9, top: 20.6, half: 9, style: ['round', 'sleepy', 'cat', 'wide'] }), box: head('Robot head', 'box', { ey: 16.6, my: 6.2, ek: 0.86, mw: 6.4, top: 26, half: 14, mouth: ['stitch', 'zigzag', 'smile'], style: ['wide', 'round', 'star', 'spiral', 'dizzy'] }),
        shark: head('Shark head', 'shark', { n: 2, ey: 20.4, ek: 0.78, gap: 1.36, my: 8, mw: 7.4, top: 26.4, half: 12, mouth: ['chomp', 'chomp', 'zigzag'], style: ['angry', 'round', 'dot'] }), duck: head('Bird head', 'duck', { ey: 19, my: 4.4, mw: 3, top: 28.4, half: 14, gap: 0.96, mouth: false }),
        shroom: head('Mushroom head', 'shroom', { c: 'W', ey: 8, ek: 0.8, my: 3, mw: 4, gap: 0.86, top: 31, half: 15 }), onion: head('Drip head', 'onion', { ey: 14.8, my: 7, top: 25, half: 12 }), skull: head('Skull', 'skull', { c: 'W', lid: 'K', n: 2, ey: 16.4, ek: 0.68, gap: 1.03, my: 4, mw: 5.4, mouth: false, style: ['wide', 'round', 'star', 'spiral'], top: 30.4, half: 14 }),
        cat: head('Kitty head', 'cat', { ey: 16.4, my: 5.8, mw: 4.4, top: 26.2, half: 7, mouth: ['smile', 'fangs', 'tongue', 'wobble'] }), fluff: head('Furry head', 'fluff', { ey: 15.4, my: 7.8, mw: 5, top: 27, half: 14, lid: 'N', lift: 1.3 }), moon: head('Bean head', 'moon', { flip: true, ey: 15.4, my: 6.8, gap: 0.94, mw: 5, top: 32.4, half: 9 }),
        pumpkin: head('Pumpkin head', 'pumpkin', { ey: 15.8, my: 7.8, mw: 8, mouth: ['chomp', 'zigzag', 'fangs'], top: 24.6, half: 14 }), eyeball: head('Eyeball head', 'eyeball', { c: 'W', n: 0, ey: 4, ek: 0.6, my: 3.8, mw: 4, mouth: ['smile', 'wobble', 'fangs'], style: ['dot'], top: 29.4, half: 13 }), jar: head('Cookie jar head', 'jar', { ey: 15, my: 7.6, mw: 5, top: 26.8, half: 11 })
      };

      // ---- Arms: the shoulder is at the origin, x points outward. Drawn for the right side, mirrored for the left ----
      function arm(name, key) { return { name: name, make: function (r) { var o = near(r, 0.1), h = near(r, 0.12), d = near(r, 0.06); return { list: moveAll(model('arm.' + key), sized(o, h, d)) }; } }; }
      var ARMS = {
        mitten: arm('Mitten arm', 'mitten'), claw: arm('Claw arm', 'claw'), tentacle: arm('Tentacle', 'tentacle'), glove: arm('Boxing glove', 'glove'), gripper: arm('Robot gripper', 'gripper'), chickwing: arm('Feather wing', 'chickwing'), branch: arm('Twig arm', 'branch'),
        paw: arm('Bear paw', 'paw'), pincer: arm('Crab pincer', 'pincer'), drill: arm('Drill arm', 'drill'), hook: arm('Pirate hook', 'hook'), mace: arm('Spiky mace', 'mace'), flytrap: arm('Flytrap', 'flytrap'), flipper: arm('Flipper', 'flipper'), snake: arm('Snake arm', 'snake'),
        hand: arm('Long fingers', 'hand'), lolly: arm('Magic wand', 'lolly'), cannon: arm('Bubble cannon', 'cannon')
      };

      // ---- Legs: the foot is at the origin on the ground, the leg goes up to height H. What is above the ankle is stretched to fit ----
      function leg(name, key, tall, ankle) {
        return { name: name, tall: tall, make: function (r, H) {
          var k = (H + 5 - ankle) / (tall + 5 - ankle), w = near(r, 0.07);
          return { list: model('leg.' + key).map(function (s) { return Math.abs(k - 1) < 0.01 || boxOfMesh(s.m)[1][1] <= ankle ? moved(s, sized(w, 1, w)) : bent(s, function (x, y, z) { return [x * w, y <= ankle ? y : ankle + (y - ankle) * k, z * w]; }); }) };
        } };
      }
      var LEGS = {
        stubby: leg('Stubby leg', 'stubby', 7, 7), bigfoot: leg('Big foot', 'bigfoot', 8, 8), chicken: leg('Chicken leg', 'chicken', 13, 4), robot: leg('Robot leg', 'robot', 10, 7.6), tentacles: leg('Squid legs', 'tentacles', 9, 4), hoof: leg('Hoof', 'hoof', 11, 9.4), wheel: leg('Wheel', 'wheel', 13, 14),
        spring: leg('Spring leg', 'spring', 13, 6.4), boot: leg('Boot', 'boot', 9, 11), frog: leg('Frog foot', 'frog', 8, 4.4), lizard: leg('Lizard leg', 'lizard', 9, 5.4), bunny: leg('Bunny slipper', 'bunny', 8, 10.4), stump: leg('Tree root', 'stump', 8, 4), peg: leg('Peg leg', 'peg', 13, 4)
      };

      // ---- Tails: the root is at the origin, on the back of the body, -z points away from it ----
      function tail(name, key) { return { name: name, make: function (r) { return { list: moveAll(model('tail.' + key), sized(near(r, 0.05), near(r, 0.08), near(r, 0.1))) }; } }; }
      var TAILS = {
        curly: tail('Curly tail', 'curly'), dino: tail('Dino tail', 'dino'), devil: tail('Devil tail', 'devil'), scorpion: tail('Scorpion stinger', 'scorpion'), fish: tail('Fish tail', 'fish'), pom: tail('Pompom tail', 'pom'), bolt: tail('Lightning tail', 'bolt'), fox: tail('Fluffy tail', 'fox'),
        club: tail('Spiky club', 'club'), leaf: tail('Leaf tail', 'leaf'), flame: tail('Flame tail', 'flame'), snake: tail('Snake tail', 'snake')
      };

      // ---- Backs: put on the body's own skin. B: { S, h: height, w: half width } ----
      function back(name, make) { return { name: name, make: function (r, B) { return { list: make(B, near(r, 0.08), r) }; } }; }
      function details(l) { return l.map(function (s) { return alike(s, {}); }).map(function (s) { s.d = 1; return s; }); }
      function wings(key) { return function (B, k) { var y = B.h * 0.59, p = B.S.hit([0, y, 0], [0, 0, -1]).p; return details(moveAll(model('back.' + key), sized(k, k, k, [0, y, p[2]]))); }; }
      // A strip that lies along the spine: y of the model is the height over the skin, -z (0 to -30) runs from the shoulders down the back.
      function along(key, y0, y1) {
        return function (B, k) {
          var c = [0, B.h * 0.5, 0], N = 16, P = [], i; for (i = 0; i <= N; i++) { var a = lerp(y0, y1, i / N), q = B.S.hit(c, [0, Math.cos(a), -Math.sin(a)]); P.push([q.p[1], q.p[2], a]); }
          return model('back.' + key).map(function (s) {
            return bent(s, function (x, y, z) { var t = clamp(-z / 30, -0.1, 1.1) * N, i = clamp(Math.floor(t), 0, N - 1), u = t - i, a = P[i], b = P[i + 1], e = Math.max(lerp(a[2], b[2], u) * 0.72, 0.2); return [x * k, lerp(a[0], b[0], u) + y * k * Math.cos(e), lerp(a[1], b[1], u) - y * k * Math.sin(e)]; }); // the tips point up more than the skin does, for the print
          });
        };
      }
      function planted(key, spots) { return function (B, k) { var out = []; spots.forEach(function (q) { var h = B.S.hit([q[0], B.h * 0.5, 0], [q[0] * 0.05, q[1], -1]); out = out.concat(moveAll(model('back.' + key), standing(h.p, [h.n[0] * 0.6 + q[0] * 0.03, Math.max(h.n[1], 0) + 1, h.n[2] * 0.8], q[2] * k, q[3]))); }); return joined(out); }; }
      function hung(key, h, sink) { return function (B, k) { var y = B.h * h, p = B.S.hit([0, y, 0], [0, 0, -1]).p; return moveAll(model('back.' + key), sized(k, k, k, [0, y, p[2] + sink])); }; }
      var BACKS = {
        bat: back('Bat wings', wings('bat')), angel: back('Angel wings', wings('angel')), butterfly: back('Butterfly wings', wings('butterfly')), bee: back('Bug wings', wings('bee')),
        spikes: back('Back spikes', along('spikes', 0.62, 1.75)), plates: back('Stego plates', along('plates', 0.62, 1.75)), sail: back('Sail fin', along('sail', 0.6, 1.75)),
        shell: back('Snail shell', hung('shell', 0.52, 1.5)), jetpack: back('Jetpack', hung('jetpack', 0.42, 0.6)), key: back('Wind-up key', hung('key', 0.55, 0.4)),
        crystals: back('Crystals', planted('crystal', [[0, 0.75, 1.3, 0], [-7, 0.4, 0.95, 70], [7, 0.5, 1.05, 160], [-3.4, 0, 0.8, 250], [4.4, -0.1, 0.72, 20], [-1, 1.5, 0.75, 120]])),
        shrooms: back('Back mushrooms', planted('shroom', [[0, 0.7, 1.2, 0], [-8, 0.35, 0.9, 40], [7, 0.2, 1, 100], [-1, -0.1, 0.72, 200], [6, 0.9, 0.6, 10]]))
      };

      // ---- Hats, horns and ears: put on a head. H: { S, top, half } ----
      function onHead(H, x) { return H.S.hit([x, 0.5 * H.top, 0], [0, 1, 0]).p; } // the skin straight above
      function pairAt(key, share, lift) { return function (H, k) { var p = onHead(H, H.half * share); return twins(moveAll(model('top.' + key), sized(k, k, k, [p[0], p[1] + (lift || 0), p[2]]))); }; }
      function middle(key, lift) { return function (H, k) { return moveAll(model('top.' + key), sized(k, k, k, [0, onHead(H, 0)[1] + (lift || 0), 0])); }; }
      function fitted(key) { // drawn on a ball of radius 14.6, which is bent to the head
        return function (H, k) {
          var c = [0, H.top * 0.52, 0], N = 20, M = 40, R = [], i, j;
          for (i = 0; i <= N; i++) for (j = 0; j < M; j++) { var a = i / N * 2.0, b = j / M * TAU, u = [Math.sin(a) * Math.sin(b), Math.cos(a), Math.sin(a) * Math.cos(b)], p = H.S.hit(c, u).p; R.push(Math.hypot(p[0], p[1] - c[1], p[2])); }
          return model('top.' + key).map(function (s) {
            return bent(s, function (x, y, z) { var r = Math.hypot(x, y, z) || 1, a = clamp(Math.acos(clamp(y / r, -1, 1)) / 2.0 * N, 0, N - 0.001), b = (Math.atan2(x, z) / TAU + 1) % 1 * M, i = a | 0, j = Math.floor(b) % M, u = a - i, v = b - Math.floor(b), J = (j + 1) % M, q = lerp(lerp(R[i * M + j], R[i * M + J], v), lerp(R[i * M + M + j], R[i * M + M + J], v), u), g = (q + (r - 14.6) * (r > 14.6 ? k : 1)) / r; return [x * g, c[1] + y * g, z * g]; });
          });
        };
      }
      function topper(name, make) { return { name: name, make: function (r, H) { return { list: make(H, near(r, 0.12), r) }; } }; }
      var TOPS = {
        horns: topper('Devil horns', pairAt('horns', 0.56)), bull: topper('Bull horns', pairAt('bull', 0.66)), unicorn: topper('Unicorn horn', middle('unicorn')), antennae: topper('Antennae', pairAt('antennae', 0.34)), cat: topper('Cat ears', pairAt('cat', 0.56)), bunny: topper('Bunny ears', pairAt('bunny', 0.36)), bear: topper('Round ears', pairAt('bear', 0.62)),
        mohawk: topper('Mohawk', fitted('mohawk')), crown: topper('Crown', middle('crown', -0.6)), shroom: topper('Mushroom hat', middle('shroom')), flower: topper('Flower', middle('flower')), sprout: topper('Sprout', middle('sprout')), antlers: topper('Antlers', pairAt('antlers', 0.45)), stalks: topper('Eye stalks', pairAt('stalks', 0.42)),
        party: topper('Party hat', middle('party', -0.6)), propeller: topper('Propeller cap', fitted('propeller')), flame: topper('Flame hair', middle('flame', -0.6)), tuft: topper('Wild hair', fitted('tuft')), spiral: topper('Ram horns', pairAt('spiral', 0.6)), saucer: topper('Little ghost', middle('saucer', 0.4))
      };
      var SETS = { body: BODIES, head: HEADS, arm: ARMS, leg: LEGS, tail: TAILS, back: BACKS, top: TOPS };
