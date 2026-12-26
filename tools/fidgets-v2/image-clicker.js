      // =======================================================================
      // Image Clicker (source: tools/fidgets-v2/image-clicker.js): a picture as the button of a real keyboard switch. Built-in drawings, or the
      // visitor's own picture in up to four colours, which is read in the browser and never leaves it.
      // =======================================================================
      function eyes2(x, y, r) { return sym2(at2(ell2([0, 0], [r * 0.85, r * 1.1]), x, y)); }
      function smile2(y, r, w) { return arc2(0, y, r, 210, 330, w || 0.45); }
      function strokes(l, w) { return or2.apply(null, l.map(function (s) { return rod2(s[0], s[1], w); })); }
      var HEAD = smile2(-1.6, 1.8), CHEEK = function (x, y) { return sym2(at2(ell2([0, 0], [1.5, 0.95]), x, y)); };
      var ARTS = [ // [name, colour of the button, outline, layers [colour, drawing]], drawn about 20 wide
        ['Heart', C.cherry, at2(heart2(10), 0, 0.4), [[C.pink, at2(ell2([0, 0], [1.6, 2.6]), -5, 4, -35)], [C.ink, or2(eyes2(2.7, 1.8, 0.95), HEAD)]]],
        ['Star', C.lemon, in2(star2(5, 10, 6), -1), [[C.ink, or2(eyes2(2.4, 1.6, 0.95), HEAD)], [C.orange, CHEEK(4.6, -0.6)]]],
        ['Kitty', C.orange, shape2(6, 10.5), [[C.cream, at2(ell2([0, 0], [4, 2.9]), 0, -5)], [C.pink, or2(sym2(poly2([[4.4, 4.6], [7.4, 2.8], [7.4, 7]])), poly2([[-1, -2.9], [1, -2.9], [0, -4.1]]))], [C.ink, or2(eyes2(3.8, -0.4, 1.1), sym2(arc2(1.1, -4.2, 1.1, 180, 350, 0.35)), sym2(rod2([6, -2.8], [9, -2.2], 0.32)), sym2(rod2([6, -4.4], [8.8, -4.8], 0.32)))]]],
        ['Panda', C.snow, shape2(7, 10.5), [[C.ink, or2(sym2(at2(disc2(2.5), 6.5, 5.7)), sym2(at2(ell2([0, 0], [2.1, 2.8]), 3.7, -0.2, 28)), at2(ell2([0, 0], [1.3, 0.9]), 0, -3.2), smile2(-3.6, 1.6, 0.35))], [C.pink, CHEEK(6.6, -3.6)]]],
        ['Frog', C.lime, shape2(9, 10.5), [[C.snow, sym2(at2(disc2(2.6), 5, 4.3))], [C.ink, or2(sym2(at2(disc2(1.5), 5, 4.1)), arc2(0, 1.2, 5.4, 215, 325, 0.45))], [C.pink, CHEEK(7.2, -1.8)]]],
        ['Bunny', C.snow, shape2(8, 11.5), [[C.pink, or2(sym2(rod2([3.6, 3], [4.5, 8.4], 1)), CHEEK(6.2, -5.6), poly2([[-0.9, -4], [0.9, -4], [0, -5]]))], [C.ink, or2(eyes2(3.4, -2.8, 1), sym2(arc2(1, -5, 1, 180, 350, 0.35)))]]],
        ['Paw', C.caramel, disc2(10.4), [[C.cream, paw2(8)]]],
        ['Flower', C.pink, petals2(6, 11), [[C.lemon, disc2(4.6)], [C.ink, or2(eyes2(1.7, 0.7, 0.75), smile2(-0.6, 1.4, 0.36))]]],
        ['Rainbow cloud', C.sky, blend2([cloud2(10.5), at2(disc2(6.2), 0, 1.5)], 1), [[C.cherry, and2(at2(cut2(disc2(6.9), disc2(5.5)), 0, 0), function (x, y) { return -y - 0.4; })], [C.lemon, and2(cut2(disc2(5.1), disc2(3.7)), function (x, y) { return -y - 0.4; })], [C.snow, or2(sym2(at2(disc2(2.3), 6.2, -2.4)), sym2(at2(disc2(1.9), 3.6, -3.2)))]]],
        ['Mushroom', C.cherry, blend2([at2(cut2(disc2(9.8), function (x, y) { return y + 1; }), 0, -0.5), at2(box2(4.6, 5, 2.4), 0, -4)], 1), [[C.cream, at2(box2(3.9, 4, 1.9), 0, -5)], [C.snow, or2(at2(disc2(2.1), 0, 5), sym2(at2(disc2(1.6), 5.6, 2.2)), sym2(at2(disc2(0.9), 3, 1)))], [C.ink, or2(eyes2(1.8, -4.2, 0.7), smile2(-5, 1.2, 0.33))]]],
        ['Strawberry', C.cherry, blend2([at2(ell2([0, 0], [8, 7]), 0, 1), rod2([0, 0], [0, -7], 5, 2.6)], 3), [[C.leaf, at2(spin2(5, poly2([[-1.5, 0], [0, 5.4], [1.5, 0]]), 36), 0, 6)], [C.lemon, or2(sym2(at2(ell2([0, 0], [0.5, 0.8]), 4.6, 1.6)), sym2(at2(ell2([0, 0], [0.5, 0.8]), 2.6, -5.4)), at2(ell2([0, 0], [0.5, 0.8]), 0, -8))], [C.ink, or2(eyes2(2.3, -0.4, 0.85), smile2(-1.7, 1.5, 0.38))]]],
        ['Donut', C.caramel, disc2(10.2), [[C.pink, cut2(function (x, y) { return Math.hypot(x, y) - 8.6 - 0.5 * Math.sin(Math.atan2(y, x) * 7); }, disc2(3.2))], [C.ink, disc2(2.2)], [C.lemon, spin2(5, at2(rod2([-0.7, 0], [0.7, 0.5], 0.42), 0, 6))], [C.sky, spin2(5, at2(rod2([-0.6, 0.6], [0.6, 0], 0.42), 0, 5.4), 36)]]],
        ['Fried egg', C.snow, blend2([disc2(7.5), at2(disc2(4.5), 5.4, 2), at2(disc2(4.2), -4.6, -4.4), at2(disc2(3.4), -4, 5.6)], 2.5), [[C.lemon, disc2(4.9)], [C.ink, or2(eyes2(1.7, 0.8, 0.75), smile2(-0.5, 1.4, 0.36))]]],
        ['Pizza', C.caramel, in2(poly2([[-8, 7], [8, 7], [0, -9]]), -1.6), [[C.lemon, in2(poly2([[-6.6, 4.8], [6.6, 4.8], [0, -8.4]]), -0.4)], [C.cherry, or2(at2(disc2(1.6), -2.8, 2.6), at2(disc2(1.6), 3, 2), at2(disc2(1.3), 0, -3.6))]]],
        ['Ghost', C.snow, blend2([at2(disc2(8.4), 0, 2), at2(box2(8.4, 5.4, 1), 0, -3.4), at2(disc2(2.6), -5.6, -8.4), at2(disc2(2.6), 0, -8.4), at2(disc2(2.6), 5.6, -8.4)], 0.8), [[C.ink, or2(eyes2(3, 2.6, 1.2), at2(ell2([0, 0], [1.1, 1.5]), 0, -1))], [C.pink, CHEEK(5.6, 0)]]],
        ['Planet', C.navy, disc2(10.4), [[C.orange, cut2(disc2(5.6), at2(ell2([0, 0], [9.6, 2.9]), 0, 0, 20))], [C.lemon, or2(at2(cut2(ell2([0, 0], [9, 2.2]), ell2([0, 0], [6.9, 0.9])), 0, 0, 20), at2(star2(5, 1.5, 0.7), -4.4, 7), at2(star2(5, 1.3, 0.6), 5.6, -6.4))]]],
        ['Lightning', C.grape, disc2(10.4), [[C.lemon, at2(poly2([[1.2, 8], [-5, -1], [-0.6, -1], [-1.8, -8], [5, 1.6], [0.8, 1.6], [4, 8]]), 0, 0)]]],
        ['Cassette', C.teal, box2(11, 7.4, 1.8), [[C.cream, at2(box2(9, 3.6, 1), 0, 1.8)], [C.ink, or2(at2(box2(6.6, 2.2, 2.1), 0, 1.4), poly2([[-6, -7], [6, -7], [4.8, -4], [-4.8, -4]]))], [C.lemon, sym2(at2(cut2(disc2(1.5), disc2(0.6)), 4, 1.4))]]],
        ['Game over', C.ink, box2(10, 10, 3), [[C.lime, (function () { var a = ['0011100', '0111110', '1101011', '1111111', '1011101', '0101010', '1000001']; return function (x, y) { var d = 9; a.forEach(function (row, j) { for (var i = 0; i < 7; i++) if (row[i] === '1') d = Math.min(d, Math.max(Math.abs(x - (i - 3) * 2.2), Math.abs(y - (3 - j) * 2.2)) - 1.12); }); return d; }; })()]]],
        ['My picture', C.snow, box2(10, 8.6, 2), [[C.sky, box2(8.4, 7, 1)], [C.leaf, and2(box2(8.4, 7, 1), or2(poly2([[-10, -8], [-3.4, 1.6], [3.4, -8]]), poly2([[-2, -8], [4, -0.6], [10, -8]])))], [C.lemon, at2(disc2(1.9), 4.4, 3.4)]]] // until a picture is chosen
      ], ART_NAMES = ARTS.map(function (a) { return a[0]; }), HOUSINGS = ['Hugging', 'Round', 'Squircle', 'Cloud', 'Flower', 'Hexagon'], LOOPS = ['None', 'Keyring loop'];
      // The visitor's picture travels as text: "width,height,colour,colour...|A12B3..." (letters: A empty, B first colour; numbers: how many)
      function unpack(s) {
        var a = String(s || '').split('|'), h = a[0].split(','), w = +h[0], t = +h[1], cols = h.slice(2), px = new Uint8Array(w * t || 0), at = 0;
        if (!cols.length || !px.length) return null;
        (a[1].match(/[A-F]\d+/g) || []).forEach(function (r) { var n = +r.slice(1); px.fill(r.charCodeAt(0) - 65, at, at + n); at += n; });
        return { w: w, h: t, cols: cols, px: px };
      }
      function field(I, want) { // a smooth drawing of the pixels that `want` picks, in pixels, y up from the middle
        var w = I.w + 4, h = I.h + 4, f = new Float32Array(w * h), g, i, x, y, pass;
        for (y = 0; y < I.h; y++) for (x = 0; x < I.w; x++) if (want(I.px[y * I.w + x])) f[(y + 2) * w + x + 2] = 1;
        for (pass = 0; pass < 2; pass++) { g = new Float32Array(w * h); for (y = 1; y < h - 1; y++) for (x = 1; x < w - 1; x++) { i = y * w + x; g[i] = (4 * f[i] + 2 * (f[i - 1] + f[i + 1] + f[i - w] + f[i + w]) + f[i - w - 1] + f[i - w + 1] + f[i + w - 1] + f[i + w + 1]) / 16; } f = g; }
        return function (u, v) { u += I.w / 2 + 1.5; v = I.h / 2 + 1.5 - v; if (u < 0 || v < 0 || u >= w - 1 || v >= h - 1) return 2; var a = Math.floor(u), b = Math.floor(v), p = u - a, q = v - b, k = b * w + a; return (0.5 - (f[k] * (1 - p) + f[k + 1] * p) * (1 - q) - (f[k + w] * (1 - p) + f[k + w + 1] * p) * q) * 2.4; };
      }
      function scaled(g, k) { return function (x, y) { return g(x / k, y / k) * k; }; }
      function grown(I, k, by) { // the picture's outline moved out by `by` mm, from a true distance to its pixels
        var g = field(I, function (v) { return v > 0; }), pts = [];
        cutout(scaled(g, k), [-I.w * k / 2 - 1, -I.h * k / 2 - 1], [I.w * k / 2 + 1, I.h * k / 2 + 1], 0.5, { tol: 0.05 }).forEach(function (s) { var l = s.outer; l.forEach(function (q, i) { pts.push([q, l[(i + 1) % l.length]]); }); });
        return function (x, y) { var d = 1e9, i, inside = false; for (i = 0; i < pts.length; i++) { var a = pts[i][0], b = pts[i][1], ex = b[0] - a[0], ey = b[1] - a[1], t = clamp(((x - a[0]) * ex + (y - a[1]) * ey) / (ex * ex + ey * ey || 1), 0, 1), px = x - a[0] - ex * t, py = y - a[1] - ey * t; d = Math.min(d, px * px + py * py); if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside; } return (inside ? -1 : 1) * Math.sqrt(d) - by; };
      }
      function buildImage(p, draft) {
        var M = new Model(); M.L.print = {};
        var art = Math.round(p.art), I = art === ARTS.length - 1 ? unpack(p.mine) : null, A = ARTS[art], cell = draft ? 0.5 : 0.28, frame = Math.round(p.frame), id = I ? 'mine' + p.mine : A[0], S = p.size, k, base, layers, own;
        function sized() {
          if (I) { k = (S - 2.4) / Math.max(I.w, I.h); base = keep(['grown', id, S].join(), function () { return grown(I, k, 1.2); }); own = C.snow; layers = I.cols.map(function (c, i) { return ['#' + c, scaled(field(I, function (v) { return v === i + 1; }), k)]; }); }
          else { k = S / 21; base = scaled(A[2], k); own = A[1]; layers = A[3].map(function (l) { return [hex(l[0]), scaled(l[1], k)]; }); }
          return frame ? [HOLLOW + SKIN, 0] : keep(['spot', id, S].join(), function () { return roomIn(base, S / 2); });
        }
        var q = sized(), want = HOLLOW + SKIN + 0.3;
        if (q[0] < want) { S = Math.min(S * 1.6, S * want / Math.max(q[0], 1)); q = sized(); } // slim pictures grow until the switch fits
        // A frame behind the picture, or the picture's own outline; always with room for the switch around the best spot
        var cx = 0, cy = q[1], g = base;
        if (frame) g = shape2([0, 0, 1, 10, 5, 2][frame], S / 2 * (I ? 1.28 : [1, 1.16, 1.14, 1.5, 1.24, 1.2][frame]));
        g = blend2([g, at2(box2(HOLLOW + SKIN + 0.3, HOLLOW + SKIN + 0.3, 3), cx, cy)], 1.5);
        var c2 = function (x, y) { return g(x + cx, y + cy); }, R = S * 0.9 + 16, tag = ['pic', id, S, frame, cell].join(), loop = keep(tag, function () { return solidLoop(c2, R, cell); }), well = keep(tag + 'w', function () { return solidLoop(in2(c2, -PLAY), R, cell); });
        // Body
        var wall = PLAY + p.margin, hs = Math.round(p.housing), far = loop.reduce(function (a, q) { return Math.max(a, Math.hypot(q[0], q[1])); }, 0), top = 0, body = in2(c2, -wall);
        if (hs) body = or2(body, shape2([0, 0, 1, 10, 5, 2][hs], (far + wall) * [1, 1, 1.02, 1.55, 1.12, 1.12][hs]));
        var through = [], E = R + 22 + far * 0.6;
        if (p.loop > 0.5) { for (top = E; top > 0 && body(0, top) > 0; top -= 0.25); var ly = top + 2.2; while (c2(0, ly) < 5) ly += 0.5; body = blend2([body, rod2([0, top - 4], [0, ly], 5.6)], 1.5); through = [moved2(ringPts(2.6, 28), 0, ly)]; }
        M.add('body', 'body', tint(p.cBody, C.lilac), keep(['house', tag, hs, wall, p.loop].join(), function () { return seatBody(solidLoop(body, E, cell * 1.3), [{ x: 0, y: 0, well: well }], through); }));
        // Button and picture
        var h = p.height, y = CAPS_FROM + h;
        M.add('cap', 'k0', tint(p.cCap, frame ? C.lemon : own), shift(merge(buttonOf(loop, h, p.fit, 0.8)), [0, CAPS_FROM, 0]));
        if (frame && !I) { layers = [[hex(own), in2(base, 0.01)]].concat(layers); }
        layers.forEach(function (l, i) {
          var up = I ? 0.8 : 0.7 + (i + (frame ? 0 : 1)) * 0.2, room = in2(c2, 0.9), d = I && !frame ? l[1] : function (x, y) { return Math.max(l[1](x, y), room(x - cx, y - cy)); };
          var t = keep(['layer', tag, i, cy, y].join(), function () { return plate('', d, S * 0.8 + 4, y - 0.4 - i * 0.02, y + up, { cell: draft ? 0.4 : I ? 0.3 : 0.2, top: 0.2, min: 0.5, at: [-cx, -cy] }); });
          if (t.length) M.add('layer' + i, 'k0', l[0], t);
        });
        switchAt(M, 0, 0, 0);
        var lo = loop.reduce(function (a, q) { return Math.max(a, q[1]); }, 0);
        M.L.print.body = [[0, 0, 0]]; M.L.print.k0 = [[0, -CAPS_FROM, solidReach(body, E) + lo + 5]];
        return M;
      }
      function solidReach(g, E) { var m = 0; for (var x = -E; x <= E; x += 1) for (var y = -E; y < -m; y += 0.5) if (g(x, y) < 0) { m = -y; break; } return m; } // how far a drawing reaches down
//#page
      var push = { t: 9 };
      function click1() { push.t = 0; Stage.knock([1500, 700]); return true; }
      function clicking(B, t, dt, rig, M) { if (push.t > 0.4) return false; push.t += dt; var a = push.t < 0.07 ? push.t / 0.07 : push.t < 0.14 ? 1 : Math.max(0, 1 - (push.t - 0.14) / 0.1); ['k0', 'stem0'].forEach(function (b) { if (B[b]) nudge(B[b], M, 0, -TRAVEL * a, 0); }); return true; }
      window.MM_PIECES = function (p) { return buildImage(p, true).entries.filter(function (e) { return !/^stem/.test(e.name); }); };
      window.MM_POSES = function () { return [0, -2, -TRAVEL].map(function (y) { return { name: 'pressed ' + -y, move: { k0: moveBy(0, y, 0) } }; }); };
      function look(label, v) { return { label: label, values: Object.assign({ art: 0, frame: 0, housing: 0, loop: 1, size: 34, margin: 3, cBody: -1, cCap: -1 }, v) }; }
      var MINE = ART_NAMES.length - 1;
      window.MM_GENERATOR = tabletopPage({
        build: buildImage, code: 'MM-012', category: 'DESK // CLICKERS', title: 'Image Clicker', fileName: 'Image_Clicker', tilt: 50, minFrame: 70, view: [-12, 48], openGroups: ['Button'], hint: 'Tap the picture to click it', idle: ['swell'],
        partNames: Object.assign({ body: 'Body', cap: 'Button', switch0: 'Switch (not printed)', stem0: 'Switch stem (not printed)' }, numbered2('layer', 'Picture color', 6)),
        parameters: [
          choice('Button', 'art', 'Picture', ART_NAMES), choice('Button', 'frame', 'Button shape', ['Cut to the picture'].concat(HOUSINGS.slice(1))), slider('Button', 'size', 'Picture size (grows if the switch needs more room)', ' mm', 26, 70, 1, 34), slider('Button', 'height', 'Button height', ' mm', 11.4, 15, 0.2, 11.6),
          choice('Body', 'housing', 'Body', HOUSINGS), slider('Body', 'margin', 'Wall round the button', ' mm', 2, 8, 0.2, 3), choice('Body', 'loop', 'Keyring', LOOPS, 1), choice('Fit', 'fit', 'Switch stem fit', FIT_NAMES, 1)
        ],
        plate: true, extra: { embedPrint: true, params: { mine: '' } },
        looks: [
          look('Sweetheart', { cBody: C.pink }), look('Kitty', { art: 2, cBody: C.sky }), look('Panda', { art: 3, cBody: C.mint }), look('Frog', { art: 4, cBody: C.leaf }), look('Donut', { art: 11, cBody: C.berry }), look('Rainbow cloud', { art: 8, cBody: C.blue }), look('Strawberry', { art: 10, cBody: C.leaf }), look('Good egg', { art: 12, cBody: C.ink }),
          look('Boo', { art: 14, cBody: C.grape }), look('Flower', { art: 7, housing: 4, cBody: C.leaf }), look('Space', { art: 15, housing: 1, cBody: C.grape }), look('Arcade', { art: 18, housing: 2, cBody: C.cherry }), look('Mix tape', { art: 17, housing: 2, cBody: C.orange, loop: 0 }), look('Star badge', { art: 1, frame: 1, cCap: C.navy, cBody: C.lemon }), look('Mushroom', { art: 9, cBody: C.lime }), look('Power up', { art: 16, housing: 5, cBody: C.lemon })
        ],
        cats: [{ key: 'art', label: 'Pictures', items: ART_NAMES, view: [0, 64], only: /^(cap|layer)/ }, { key: 'frame', label: 'Button shapes', items: ['Cut to the picture'].concat(HOUSINGS.slice(1)), view: [0, 64], only: /^(cap|layer)/ }, { key: 'housing', label: 'Bodies', items: HOUSINGS, view: [-10, 56] }, { key: 'loop', label: 'Keyring', items: LOOPS, view: [0, 64] }],
        paints: [['Body', 'cBody'], ['Button', 'cCap']],
        own: function (p, k) { return k === 'cBody' ? C.lilac : p.frame ? C.lemon : ARTS[p.art][1]; },
        react: { art: ['drop', /k0/, ['star', 'heart']], frame: ['drop', /k0/, ['star']], housing: ['hop', null, ['star']], size: ['swell'] },
        tap: click1, tick: clicking, surprise: function () { return { art: Math.floor(Math.random() * MINE), cBody: -1, cCap: -1, size: 34 }; }
      });
      // ---- Your own picture ---- cut out, reduced to a few colours and packed as text, all on this page
      function readPicture(img, tones) {
        var N = 96, k = N / Math.max(img.width, img.height), w = Math.max(4, Math.round(img.width * k)), h = Math.max(4, Math.round(img.height * k)), cv = document.createElement('canvas'), x = cv.getContext('2d'), i, j, n = w * h, idx = new Uint8Array(n).fill(1);
        cv.width = w; cv.height = h; x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, w, h);
        var d = x.getImageData(0, 0, w, h).data, clear = 0, rim = [];
        for (i = 0; i < n; i++) if (d[i * 4 + 3] < 128) { idx[i] = 0; clear++; }
        function off(a, c) { return Math.abs(d[a * 4] - c[0]) + Math.abs(d[a * 4 + 1] - c[1]) + Math.abs(d[a * 4 + 2] - c[2]); }
        if (clear < n * 0.02) { // no see-through parts: a plain background is taken away from the edges inwards
          for (i = 0; i < w; i++) rim.push(i, (h - 1) * w + i); for (i = 0; i < h; i++) rim.push(i * w, i * w + w - 1);
          var mean = [0, 1, 2].map(function (c) { var l = rim.map(function (a) { return d[a * 4 + c]; }).sort(function (a, b) { return a - b; }); return l[l.length >> 1]; }), like = rim.filter(function (a) { return off(a, mean) < 70; });
          if (like.length > rim.length * 0.6) { var stack = like.slice(); stack.forEach(function (a) { idx[a] = 0; }); while (stack.length) { var a = stack.pop(), ax = a % w; [ax ? a - 1 : -1, ax < w - 1 ? a + 1 : -1, a - w, a + w].forEach(function (b) { if (b >= 0 && b < n && idx[b] && off(b, mean) < 90) { idx[b] = 0; stack.push(b); } }); } }
        }
        var seen = []; for (i = 0; i < n; i++) if (idx[i]) seen.push(i);
        if (seen.length < 30) return null;
        var flat = seen.filter(function (a) { var x0 = a % w; return x0 && x0 < w - 1 && a >= w && a < n - w && [a - 1, a + 1, a - w, a + w].every(function (b) { return idx[b] && off(b, [d[a * 4], d[a * 4 + 1], d[a * 4 + 2]]) < 60; }); }); // blurred edges don't count as colours
        if (flat.length < seen.length * 0.15) flat = seen;
        var mid = [flat[flat.length >> 1]], cent; // k-means, started from colours far apart
        while (mid.length < tones) { var far = 0, pick = flat[0]; for (i = 0; i < flat.length; i++) { var m = 1e9; mid.forEach(function (q) { m = Math.min(m, off(flat[i], [d[q * 4], d[q * 4 + 1], d[q * 4 + 2]])); }); if (m > far) { far = m; pick = flat[i]; } } mid.push(pick); }
        cent = mid.map(function (q) { return [d[q * 4], d[q * 4 + 1], d[q * 4 + 2]]; });
        for (j = 0; j < 12; j++) {
          var sum = cent.map(function () { return [0, 0, 0, 0]; });
          (j < 11 ? flat : seen).forEach(function (a) { var b = 0, m = 1e9; cent.forEach(function (c, q) { var e = off(a, c); if (e < m) { m = e; b = q; } }); idx[a] = b + 1; var s = sum[b]; s[0] += d[a * 4]; s[1] += d[a * 4 + 1]; s[2] += d[a * 4 + 2]; s[3]++; });
          cent = cent.map(function (c, q) { var s = sum[q]; return s[3] ? [s[0] / s[3], s[1] / s[3], s[2] / s[3]] : c; });
        }
        for (j = 0; j < 2; j++) { // specks and thin fringes take the colour around them
          var next = idx.slice();
          seen.forEach(function (a) { var c = [0, 0, 0, 0, 0, 0], x0 = a % w, best; for (var v = -1; v < 2; v++) for (var u = -1; u < 2; u++) { var b = a + v * w + u; if (x0 + u >= 0 && x0 + u < w && b >= 0 && b < n && idx[b]) c[idx[b]] += u || v ? 1 : 1.5; } best = c.indexOf(Math.max.apply(null, c)); if (best) next[a] = best; });
          idx = next;
        }
        var out = '', run = 0; for (i = 0; i <= n; i++) { if (i && (i === n || idx[i] !== idx[i - 1])) { out += String.fromCharCode(65 + idx[i - 1]) + run; run = 0; } run++; }
        return [w, h].concat(cent.map(function (c) { return c.map(function (v) { return ('0' + Math.round(v).toString(16)).slice(-2); }).join(''); })).join(',') + '|' + out;
      }
      (function (cfg) {
        var tab = cfg.tabs[0], was = tab.mount, picture = null, tones = 3;
        tab.mount = function (container, api) {
          was(container, api);
          var box = document.createElement('section'), title = document.createElement('p'), file = document.createElement('input'), go = document.createElement('button'), row = document.createElement('div'), note = document.createElement('p');
          box.className = 'mm-dress-sec'; title.className = 'mm-dress-label'; title.textContent = 'Your own picture'; note.className = 'mm-note'; note.textContent = 'Logos, drawings and stickers work best. The picture stays on this device. You also need one MX-style keyboard switch.';
          file.type = 'file'; file.accept = 'image/png,image/jpeg,image/svg+xml,image/webp,image/gif'; file.hidden = true; go.type = 'button'; go.className = 'mm-btn mm-btn--solid mm-btn--block'; go.textContent = 'Upload a picture'; row.className = 'mm-chips'; row.style.marginTop = '0.7rem';
          function use() { if (!picture) return; var s = readPicture(picture, tones); if (s) api.setParams({ mine: s, art: MINE }); else api.toast('There is nothing to print in that picture. Try one with a clear shape.'); }
          function open(f) { if (!f) return; var url = URL.createObjectURL(f), img = new Image(); img.onload = function () { if (!img.width) img.width = img.height = 512; picture = img; use(); URL.revokeObjectURL(url); }; img.onerror = function () { URL.revokeObjectURL(url); api.toast('Could not read that picture. Try a PNG, JPG or SVG.'); }; img.src = url; }
          [1, 2, 3, 4].forEach(function (n) { var b = document.createElement('button'); b.type = 'button'; b.className = 'mm-chip'; b.textContent = n === 1 ? '1 color' : n + ' colors'; b.setAttribute('aria-pressed', String(n === tones)); b.addEventListener('click', function () { tones = n; Array.prototype.forEach.call(row.children, function (q) { q.setAttribute('aria-pressed', String(q === b)); }); use(); }); row.appendChild(b); });
          go.addEventListener('click', function () { file.click(); }); file.addEventListener('change', function () { open(file.files[0]); file.value = ''; });
          box.addEventListener('dragover', function (e) { e.preventDefault(); }); box.addEventListener('drop', function (e) { e.preventDefault(); open(e.dataTransfer.files[0]); });
          [title, go, file, row, note].forEach(function (e) { box.appendChild(e); });
          container.insertBefore(box, container.children[1] || null);
        };
      })(window.MM_GENERATOR);
