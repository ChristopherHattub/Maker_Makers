      // =======================================================================
      // Spinner Ring (source: tools/fidgets-v2/spinner-ring.js): a finger ring whose outer band spins on a V rib. The two bands print in place,
      // standing on the bed. The pictures are a second shell in the band, whose sides slope at 45 degrees, so they need no supports.
      // =======================================================================
      var GLYPHS = { 'A': '01110,10001,10001,11111,10001,10001,10001', 'B': '11110,10001,10001,11110,10001,10001,11110', 'C': '01110,10001,10000,10000,10000,10001,01110', 'D': '11110,10001,10001,10001,10001,10001,11110', 'E': '11111,10000,10000,11110,10000,10000,11111', 'F': '11111,10000,10000,11110,10000,10000,10000', 'G': '01110,10001,10000,10111,10001,10001,01111', 'H': '10001,10001,10001,11111,10001,10001,10001', 'I': '01110,00100,00100,00100,00100,00100,01110', 'J': '00111,00010,00010,00010,00010,10010,01100', 'K': '10001,10010,10100,11000,10100,10010,10001', 'L': '10000,10000,10000,10000,10000,10000,11111', 'M': '10001,11011,10101,10101,10001,10001,10001', 'N': '10001,11001,10101,10011,10001,10001,10001', 'O': '01110,10001,10001,10001,10001,10001,01110', 'P': '11110,10001,10001,11110,10000,10000,10000', 'Q': '01110,10001,10001,10001,10101,10010,01101', 'R': '11110,10001,10001,11110,10100,10010,10001', 'S': '01111,10000,10000,01110,00001,00001,11110', 'T': '11111,00100,00100,00100,00100,00100,00100', 'U': '10001,10001,10001,10001,10001,10001,01110', 'V': '10001,10001,10001,10001,10001,01010,00100', 'W': '10001,10001,10001,10101,10101,10101,01010', 'X': '10001,10001,01010,00100,01010,10001,10001', 'Y': '10001,10001,01010,00100,00100,00100,00100', 'Z': '11111,00001,00010,00100,01000,10000,11111', '0': '01110,10001,10011,10101,11001,10001,01110', '1': '00100,01100,00100,00100,00100,00100,01110', '2': '01110,10001,00001,00010,00100,01000,11111', '3': '11110,00001,00001,01110,00001,00001,11110', '4': '00010,00110,01010,10010,11111,00010,00010', '5': '11111,10000,11110,00001,00001,10001,01110', '6': '00110,01000,10000,11110,10001,10001,01110', '7': '11111,00001,00010,00100,01000,01000,01000', '8': '01110,10001,10001,01110,10001,10001,01110', '9': '01110,10001,10001,01111,00001,00010,01100', '+': '00000,00100,00100,11111,00100,00100,00000', '-': '00000,00000,00000,11111,00000,00000,00000', '=': '00000,00000,11111,00000,11111,00000,00000', '*': '00000,10101,01110,11111,01110,10101,00000', '/': '00001,00001,00010,00100,01000,10000,10000', '!': '00100,00100,00100,00100,00100,00000,00100', '?': '01110,10001,00001,00010,00100,00000,00100', '#': '01010,01010,11111,01010,11111,01010,01010', '.': '00000,00000,00000,00000,00000,01100,01100', '<': '00010,00100,01000,10000,01000,00100,00010', '>': '01000,00100,00010,00001,00010,00100,01000', '^': '00100,01010,10001,00000,00000,00000,00000', '♥': '01010,11111,11111,11111,01110,00100,00000', '★': '00100,00100,11111,01110,01110,11011,10001', '☺': '00000,01010,01010,00000,10001,01110,00000' };
      var FONT_IDS = ['pixel'].concat(Object.keys(FONTDATA)), FONT_LABELS = FONT_IDS.map(function (id) { return id === 'pixel' ? 'Pixel dots' : FONTDATA[id].label; });
      var DECOS = ['Plain', 'Word', 'Hearts', 'Stars', 'Flowers', 'Paws', 'Kitties', 'Bears', 'Bunnies', 'Frogs', 'Smileys', 'Moons', 'Clouds', 'Dots', 'Confetti', 'Waves', 'Zigzag', 'Honeycomb', 'Dragon scales', 'Weave', 'Rosettes', 'Maze'], FORMS = ['Smooth', 'Gear teeth', 'Soft lobes', 'Gem', 'Star points', 'Twisted flutes', 'Ripples'], EDGES = ['None', 'Lines', 'Beads'], MIXES = ['One color', 'Rainbow', 'Pastel', 'Candy'];
      var MIX_SETS = [null, [C.cherry, C.lemon, C.leaf, C.sky], [C.pink, C.lilac, C.sky, C.mint], [C.cherry, C.snow, C.pink, C.snow]];
      // Mechanism, fixed on purpose so that every ring comes off the bed working: gap, bed chamfer, groove depth, bearing land, relief between the lands, room under the rib
      var GAP = 0.4, CH = 0.3, GD = 1.6, LAND = 1.5, REL = 0.3, DROOP = 0.2, SHEAR = 1.25, EMBED = 0.6;
      function bandShell(rows, n) { // a closed ring from rows [radius or function(angle), height] going round its section
        return outward(loft(rows.map(function (q) { var l = []; for (var i = 0; i < n; i++) { var a = i / n * TAU, r = typeof q[0] === 'number' ? q[0] : q[0](a, i); l.push([r * Math.sin(a), q[1], r * Math.cos(a)]); } return l; }), true));
      }
      function headWith(i) { return function (r) { var y = -r * (i === 8 ? 0.34 : 0.14); return cut2(shape2(i, r * 1.04), sym2(at2(disc2(r * 0.17 + 0.12), r * 0.36, y)), at2(disc2(r * 0.09 + 0.12), 0, y - r * 0.2)); }; } // eyes and nose are holes
      var TILES = { 2: function (r) { return heart2(r * 0.98); }, 3: function (r) { return star2(5, r * 1.02, r * 0.52); }, 4: function (r) { return cut2(petals2(5, r), disc2(r * 0.26)); }, 5: function (r) { return paw2( r); }, 6: headWith(6), 7: headWith(7), 8: headWith(8), 9: headWith(9), 10: function (r) { return cut2(disc2(r), sym2(at2(disc2(r * 0.15 + 0.12), r * 0.36, r * 0.22)), arc2(0, 0, r * 0.52, 215, 325, r * 0.07 + 0.12)); }, 11: function (r) { return cut2(disc2(r * 0.95), at2(disc2(r * 0.8), r * 0.42, r * 0.18)); }, 12: function (r) { return shape2(10, r); }, 13: function (r) { return disc2(r * 0.72); } };
      // The picture round the band as a flat drawing: s(x, y) < 0 where it stands out, x round the band (C long), y from the middle. Returns { s, n: tiles }
      function around2(kind, C1, H, k, four) {
        var step, n, lw = 1.3;
        function tiles(want) { n = Math.max(3, Math.round(C1 / want)); if (four) n = Math.max(4, Math.round(n / 4) * 4); return step = C1 / n; }
        function near(x) { var i = Math.round(x / step); return x - i * step; }
        if (TILES[kind]) { var r = Math.min(H / 2 * k, H / 2); tiles(r * 2.25); var g = TILES[kind](Math.min(r, step * 0.48)); return { n: n, s: function (x, y) { return g(near(x), y); } }; }
        var z = 5.5 * k;
        if (kind === 14) { tiles(z * 0.8); return { n: n, s: function (x, y) { var d = 9; for (var j = -2; j <= 2; j++) { var i = Math.round(x / step), dx = x - i * step, off = (hash2(((i % n) + n) % n, j, 5) - 0.5) * 1.6, dy = y - j * z * 0.62 - off, a = hash2(((i % n) + n) % n, j, 9) * 3, u = dx * Math.cos(a) + dy * Math.sin(a), v = dy * Math.cos(a) - dx * Math.sin(a); d = Math.min(d, Math.max(Math.abs(u) - 1.15, Math.abs(v) - 0.65)); } return d; } }; }
        if (kind === 15) { tiles(z * 1.6); return { n: n, s: function (x, y) { var q = y - H * 0.13 * Math.sin(x / step * TAU), w = H / 3; q -= Math.round(q / w) * w; return (Math.abs(q) - lw * 0.55) * 0.85; } }; }
        if (kind === 16) { tiles(z * 1.3); return { n: n, s: function (x, y) { var q = y - (Math.abs(near(x)) * 4 / step - 1) * H * 0.16, w = H / 2.6; q -= Math.round(q / w) * w; return (Math.abs(q) - lw * 0.75) * 0.75; } }; }
        if (kind === 17) { tiles(z); return { n: n, s: function (x, y) { var R = step / Math.sqrt(3), rowH = 1.5 * R, j0 = Math.round(y / rowH), bd = 1e9, qx, qy; for (var j = j0 - 1; j <= j0 + 1; j++) { var off = (j & 1) ? step / 2 : 0, dx = x - off - Math.round((x - off) / step) * step, dy = y - j * rowH; if (dx * dx + dy * dy < bd) { bd = dx * dx + dy * dy; qx = dx; qy = dy; } } return Math.max(Math.abs(qx), Math.abs(0.5 * qx + 0.866 * qy), Math.abs(0.866 * qy - 0.5 * qx)) - step / 2 + lw * 0.5; } }; }
        if (kind === 18) { tiles(z * 1.1); return { n: n, s: function (x, y) { var R = step / 2 * 1.08, rp = R * 0.62; for (var k = Math.ceil((-y - R) / rp); k <= (-y + R) / rp; k++) { var off = (k & 1) ? step / 2 : 0, dx = x - off - Math.round((x - off) / step) * step, d = Math.hypot(dx, y + k * rp); if (d < R) return Math.max(d - R + 0.75, 0.3 - Math.abs(d - R * 0.42)); } return 1; } }; }
        if (kind === 19) { tiles(z * 1.2); return { n: n, s: function (x, y) { var a = (x + y) / step, b = (x - y) / step, ra = Math.round(a), rb = Math.round(b), q = step * 0.7071, dA = Math.abs(a - ra) * q - q * 0.33, dB = Math.abs(b - rb) * q - q * 0.33, over = ((ra + rb) & 1) === 0; return over ? Math.min(dA, Math.max(dB, 0.45 - dA)) : Math.min(dB, Math.max(dA, 0.45 - dB)); } }; }
        if (kind === 20) { tiles(Math.min(H, z * 1.5)); var big = or2(cut2(petals2(8, step * 0.47), petals2(8, step * 0.3)), disc2(step * 0.14)); return { n: n, s: function (x, y) { return Math.min(big(near(x), y), Math.hypot(Math.abs(near(x)) - step / 2, Math.abs(y) - step / 2) - step * 0.13); } }; }
        tiles(z * 0.9); return { n: n, s: function (x, y) { var i = Math.floor(x / step), j = Math.floor(y / step), u = x - i * step, v = y - j * step, o = hash2(((i % n) + n) % n, j, 7) < 0.5, h = step / 2; if (o) u = step - u; return Math.min(Math.abs(Math.hypot(u, v) - h), Math.abs(Math.hypot(step - u, step - v) - h)) - lw * 0.5; } };
      }
      function formOf(p, Wb) { // how much the band bulges: 0..1 at angle a and height y, and by how many mm
        var f = Math.round(p.form), n = Math.round(p.count), amp = f ? p.bulge : 0, tw = Math.min(1.05, 0.8 * Wb / Math.max(0.3, amp * n)), rip = Math.max(2, Math.round(Wb / 4));
        if (f === 6) amp = Math.min(amp, 0.8 * Wb / (TAU * rip));
        return { amp: amp, at: function (a, y) {
          if (f === 1) return clamp(0.5 + 1.1 * Math.cos(n * a), 0, 1);
          if (f === 2) return 0.5 + 0.5 * Math.cos(n * a);
          if (f === 3) { var c = Math.cos(Math.PI / n), q = ((a * n / TAU) % 1 - 0.5) * TAU / n; return clamp((c / Math.cos(q) - c) / (1 - c), 0, 1); }
          if (f === 4) return 1 - Math.abs(((a * n / TAU + 0.5) % 1) - 0.5) * 2;
          if (f === 5) return 0.5 + 0.5 * Math.cos(n * a + tw * (y / Wb - 0.5));
          return 0.5 - 0.5 * Math.cos(TAU * rip * y / Wb);
        } };
      }
      function finer(t, most) { // splits every triangle in four until none is longer than `most` along the band
        for (var pass = 0; pass < 3; pass++) {
          var long = 0, i, o = [];
          for (i = 0; i < t.length; i += 9) long = Math.max(long, Math.abs(t[i] - t[i + 3]), Math.abs(t[i + 3] - t[i + 6]), Math.abs(t[i + 6] - t[i]));
          if (long <= most) break;
          for (i = 0; i < t.length; i += 9) { var a = [t[i], t[i + 1], t[i + 2]], b = [t[i + 3], t[i + 4], t[i + 5]], c = [t[i + 6], t[i + 7], t[i + 8]], ab = mean3(a, b), bc = mean3(b, c), ca = mean3(c, a); put3(o, a, ab, ca); put3(o, ab, b, bc); put3(o, ca, bc, c); put3(o, ab, bc, ca); }
          t = new Float32Array(o);
        }
        return t;
      }
      function mean3(a, b) { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; }
      function wordRound(p, rb, Wb, bev) { // raised letters that lean up, so that every underside rises at 38 degrees from the vertical
        var str = String(p.word === undefined ? 'MAKER' : p.word).slice(0, 16).trim(), id = FONT_IDS[Math.round(p.font)], D = p.relief, lo = 0.3 + SHEAR * EMBED, hi = Wb - bev - 0.1 - SHEAR * D, H = (hi - lo) * p.scale / 100, most = (TAU - 0.4) * rb, shapes, w, i, j, t = [];
        if (!str) return null;
        H = Math.min(H, hi - lo);
        if (id === 'pixel') {
          w = 6 * str.length - 1; var px = Math.min(H / 7, most / w);
          str.toUpperCase().split('').forEach(function (ch, c) { var g = GLYPHS[ch]; if (g) g.split(',').forEach(function (row, r) { for (var q = 0; q < 5; q++) if (row.charAt(q) === '1') { var x = (c * 6 + q - w / 2) * px, y = (2.5 - r) * px; t.push(boxOf(x - 0.02, -EMBED, -y - px - 0.02, x + px + 0.02, D, -y + 0.02)); } }); });
          w *= px;
        } else {
          var was = FONT; FONT = FONTDATA[id]; shapes = letters(str, H); FONT = was;
          var y0 = 1e9, y1 = -1e9; shapes.forEach(function (s) { s.outer.forEach(function (q) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }); });
          var k = Math.min(1, H / (y1 - y0), most / shapes.w), my = (y0 + y1) / 2; w = shapes.w * k;
          shapes.forEach(function (s, i) { function fit(l) { return l.map(function (q) { return [q[0] * k + (i % 7) * 0.011, (q[1] - my) * k + (i % 5) * 0.007]; }); } t.push(chunk([{ outer: fit(s.outer), holes: s.holes.map(fit) }], -EMBED, D)); });
        }
        if (!t.length) return null;
        var flat = finer(merge(t), 2.4), out = [], copies = Math.max(1, Math.min(4, Math.floor(TAU * rb / (w + 5)))), mid = (lo + hi) / 2;
        for (i = 0; i < copies; i++) (function (a0) { out.push(outward(bend(flat, function (x, d, z) { var a = a0 + x / rb, R = rb + d; return [R * Math.sin(a), mid - z + SHEAR * d, R * Math.cos(a)]; }))); })(i / copies * TAU);
        return out;
      }
      function buildRing(p, draft) {
        var M = new Model(), ri = p.size / 2, Wb = p.width, ym = Wb / 2, c = GAP, r1 = ri + 3, roi = r1 + c, k2 = 0.414 * c, tip = r1 - GD + 1.414 * c, rout = roi + p.thick, bev = Math.min(0.9, p.thick / 3), deco = Math.round(p.deco), word = deco === 1, F = formOf(word ? Object.assign({}, p, { form: 0 }) : p, Wb), i;
        var inner = [[ri, 0], [r1 - CH, 0], [r1, CH], [r1, LAND], [r1 - REL, LAND + REL], [r1 - REL, ym - GD + REL], [r1 - GD, ym], [r1 - REL, ym + GD - REL], [r1 - REL, Wb - LAND - REL], [r1, Wb - LAND], [r1, Wb], [ri + 0.5, Wb], [ri, Wb - 0.5]];
        M.add('inner', 'inner', tint(p.cInner, C.lemon), hoop(inner, 128));
        function base(y) { return function (a) { return rout + F.amp * F.at(a, y) - Math.max(0, y - Wb + bev); }; }
        var rows = [[roi + CH, 0]], n = F.amp ? 240 : 128, form = Math.round(p.form), many = F.amp && form > 4 ? Math.ceil(Wb / 0.5) : 1;
        for (i = 0; i <= many; i++) rows.push([base((Wb - bev) * i / many), (Wb - bev) * i / many]);
        rows.push([base(Wb), Wb], [roi, Wb], [roi, ym + GD - k2], [tip, ym], [tip + DROOP, ym], [roi, ym - GD + k2 + DROOP], [roi, CH]);
        M.add('outer', 'outer', tint(p.cOuter, C.pink), bandShell(rows, n));
        if (word) { var w = wordRound(p, rout, Wb, bev); if (w) M.add('word', 'outer', tint(p.cRelief, C.snow), w); }
        var edge = Math.round(p.edge), y0 = 0.35, y1 = Wb - bev - 0.1, h = (y1 - y0) / 2, mid = (y0 + y1) / 2, sunk = 0.5, D = p.relief, top = h - (edge ? 1.75 : 0.15) - 0.45, C1 = TAU * (rout + F.amp / 2);
        if (edge && word) edge = 0;
        if ((deco > 1) || edge) {
          var mix = TILES[deco] ? MIX_SETS[Math.round(p.mix)] : null, P = deco > 1 ? around2(deco, C1, top * 2, p.scale / 100, mix) : { n: 1, s: function () { return 9; } }, cell = draft ? 0.4 : 0.24, N = Math.ceil(C1 / cell), rowsN = Math.ceil(2 * h / cell), beads = Math.round(C1 / 2.6);
          var shell = function (keepTile, rims) {
            var list = [];
            for (var j = 0; j <= rowsN; j++) (function (y) {
              var b = base(y), v = y - mid;
              list.push([function (a, i) {
                var x = a / TAU * C1, s = Math.max(P.s(x, v), Math.abs(v) - top);
                if (keepTile >= 0 && ((Math.round(x / C1 * P.n) % 4) + 4) % 4 !== keepTile) s = 9;
                if (rims && edge) { var e = h - 1 - Math.abs(v); s = Math.min(s, edge === 1 ? Math.abs(e) - 0.42 : Math.hypot((x / C1 * beads - Math.round(x / C1 * beads)) * C1 / beads, e) - 0.75); }
                return b(a) - sunk + clamp(sunk - s * 0.95, 0, sunk + D);
              }, y]);
            })(y0 + (y1 - y0) * j / rowsN);
            list.push([function (a) { return base(y1)(a) - 1; }, y1], [function (a) { return base(y0)(a) - 1; }, y0]);
            return bandShell(list, N);
          };
          if (mix) for (i = 0; i < 4; i++) M.add('relief' + i, 'outer', hex(mix[i]), shell(i, i === 0)); else M.add('relief', 'outer', tint(p.cRelief, C.snow), shell(-1, true));
        }
        return M;
      }
//#page
      var flick = new Whirl(0.45);
      function spin() { flick.push(17); Stage.knock([900, 1200]); return true; }
      function spinning(B, t, dt, rig, M) { var go = flick.step(dt); if (B.outer) twirl(B.outer, M, rig, 0, 0, flick.a); return go; }
      window.MM_PIECES = function (p) { return buildRing(p, true).entries.filter(function (e) { return e.name === 'inner' || e.name === 'outer'; }); };
      window.MM_POSES = function () { return [{ name: 'spun', move: { outer: turnAt(0, 0, 0.3) } }].concat([1.3, -1.3].map(function (y) { return { name: 'pulled ' + y, held: true, move: { outer: moveBy(0, y, 0) } }; })); };
      function look(label, v) { return { label: label, values: Object.assign({ size: 18.5, width: 10, thick: 3, deco: 2, form: 0, edge: 0, mix: 0, scale: 100, relief: 0.7, font: 1, count: 10, bulge: 1.2, word: 'MAKER', cInner: -1, cOuter: -1, cRelief: -1 }, v) }; }
      function worded(p) { return p.deco === 1; }
      window.MM_GENERATOR = tabletopPage({
        build: buildRing, code: 'MM-046', category: 'WEARABLE // FIDGETS', title: 'Spinner Ring', fileName: 'Spinner_Ring', tilt: 24, minFrame: 42, view: [14, 24], openGroups: ['Ring'], hint: 'Tap the ring to spin its band', idle: ['swell'],
        partNames: { inner: 'Inner band', outer: 'Spinning band', word: 'Word', relief: 'Pictures', relief0: 'Pictures 1', relief1: 'Pictures 2', relief2: 'Pictures 3', relief3: 'Pictures 4' },
        parameters: [
          slider('Ring', 'size', 'Finger diameter', ' mm', 14, 24, 0.5, 18.5), slider('Ring', 'width', 'Band width', ' mm', 8, 16, 0.5, 10), slider('Ring', 'thick', 'Spinning band thickness', ' mm', 2.75, 5, 0.25, 3),
          choice('Pictures', 'deco', 'On the band', DECOS, 2), choice('Pictures', 'font', 'Lettering', FONT_LABELS, 1, { showIf: worded }), choice('Pictures', 'edge', 'Edges', EDGES), choice('Pictures', 'mix', 'Picture colors', MIXES), slider('Pictures', 'scale', 'Picture size', '%', 60, 100, 5, 100, { showIf: function (p) { return p.deco > 0; } }), slider('Pictures', 'relief', 'Height off the band', ' mm', 0.4, 1.2, 0.1, 0.7),
          choice('Shape', 'form', 'Band shape', FORMS), slider('Shape', 'count', 'Teeth, lobes or facets', '', 5, 16, 1, 10, { showIf: function (p) { return p.form > 0 && p.form < 6; } }), slider('Shape', 'bulge', 'Shape depth', ' mm', 0.4, 2.5, 0.1, 1.2, { showIf: function (p) { return p.form > 0; } })
        ],
        extra: { params: { word: 'MAKER' }, printCheckOptions: { bridgeGap: 0.7 } },
        looks: [
          look('Sweetheart', {}), look('My name', { deco: 1, cOuter: C.sky, cInner: C.snow, cRelief: C.navy }), look('Rainbow stars', { deco: 3, mix: 1, cOuter: C.navy, cInner: C.lemon }), look('Kitty parade', { deco: 6, mix: 2, cOuter: C.snow, cInner: C.pink, width: 11 }), look('Flower crown', { deco: 4, mix: 2, cOuter: C.leaf, cInner: C.lime, edge: 2 }), look('Dragon scales', { deco: 18, cOuter: C.navy, cRelief: C.teal, cInner: C.gold, width: 12 }),
          look('Ocean waves', { deco: 15, cOuter: C.blue, cRelief: C.sky, cInner: C.snow }), look('Honey bee', { deco: 17, cOuter: C.ink, cRelief: C.gold, cInner: C.gold }), look('Gem band', { deco: 0, form: 3, count: 8, bulge: 1.5, cOuter: C.teal, cInner: C.silver }), look('Clockwork', { deco: 0, form: 1, count: 12, cOuter: C.gold, cInner: C.cocoa, edge: 0 }), look('Twister', { deco: 0, form: 5, count: 6, bulge: 1.3, cOuter: C.grape, cInner: C.lilac }), look('Smiley band', { deco: 10, cOuter: C.ink, cRelief: C.lemon, cInner: C.lemon }),
          look('Night sky', { deco: 11, edge: 1, cOuter: C.navy, cRelief: C.lemon, cInner: C.silver, width: 11 }), look('Party confetti', { deco: 14, cOuter: C.pink, cRelief: C.lemon, cInner: C.mint }), look('Bunny hop', { deco: 8, cOuter: C.mint, cInner: C.snow, width: 12 }), look('Retro script', { deco: 1, font: 7, cOuter: C.cherry, cInner: C.cream, width: 12, word: 'Lucky' })
        ],
        cats: [{ key: 'deco', label: 'On the band', items: DECOS, view: [0, 14] }, { key: 'font', label: 'Lettering', items: FONT_LABELS, show: worded, view: [0, 8], with: { deco: 1, word: 'Abc' } }, { key: 'form', label: 'Band shapes', items: FORMS, view: [14, 40], with: { deco: 0 } }, { key: 'edge', label: 'Edges', items: EDGES, view: [0, 14] }, { key: 'mix', label: 'Picture colors', items: MIXES, view: [0, 14] }],
        paints: [['Spinning band', 'cOuter'], ['Pictures or word', 'cRelief'], ['Inner band', 'cInner']],
        own: function (p, k) { return { cOuter: C.pink, cRelief: C.snow, cInner: C.lemon }[k]; },
        react: { deco: ['swell', /outer/, ['heart', 'star']], form: ['hop', null, ['star']], size: ['swell'] },
        tap: spin, tick: spinning
      });
      wordsBox(window.MM_GENERATOR, { key: 'word', label: 'Name or word (up to 16 letters)', max: 16, placeholder: 'MAKER', show: function (p) { return p.deco === 1; } });
