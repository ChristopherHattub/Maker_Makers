      var BUNTING = [['#ff5a9e', '#2ea6e6', '#ffc93f'], ['#d7263d', '#3f9b4e', '#ffffff'], ['#2f5bd8', '#d7263d', '#ffffff'], ['#a07fe8', '#4fc7a0', '#fdf1d6'], ['#20242e', '#ffc93f', '#ffffff'], ['#f28c28', '#6d3fb0', '#20242e'], ['#3f9b4e', '#ffc93f', '#ffffff']];
      var PAINTS = { cOne: /^flags1$/, cTwo: /^flags2$/, cThree: /^flags3$/, cLetters: /^letters/ };
      //#sculpts bow star-puffy balloon gift
      function flagShape(kind, w, h) { // hangs down from y = 0
        if (kind === 0) return off2(poly2([[-w / 2 + 1, -1], [w / 2 - 1, -1], [0, -h * 1.08 + 1]]), 1);
        if (kind === 1) return poly2([[-w / 2, 0], [w / 2, 0], [w / 2, -h], [0, -h * 0.8], [-w / 2, -h]]);
        if (kind === 5) return off2(move2(heart2(w * 0.56), 0, -h * 0.46, 0), 1); if (kind === 6) return move2(function (x, y) { return (Math.hypot(x, y * w / h) - w * 0.46 - w * 0.05 * Math.cos(Math.atan2(x, y * w / h) * 8)) * 0.85; }, 0, -h / 2, 0); if (kind === 7) return off2(move2(star2(5, w * 0.62, w * 0.42), 0, -w * 0.56, 0), 1.4);
        if (kind === 2) return union2(move2(box2(w / 2, (h - w / 2) / 2, 0.2), 0, -(h - w / 2) / 2), move2(disc2(w / 2), 0, -h + w / 2));
        if (kind === 4) return union2(move2(box2(w / 2, h * 0.44, 0.2), 0, -h * 0.44), move2(disc2(w / 6), -w / 3, -h * 0.88), move2(disc2(w / 6), 0, -h * 0.88), move2(disc2(w / 6), w / 3, -h * 0.88));
        return move2(box2(w / 2, h / 2, 1.5), 0, -h / 2);
      }
      function buildBanner(p, F) {
        var C = BUNTING[p.scheme], W = p.W, H = p.H, t = p.thick, font = FONTS[p.font][0], up = t - 0.5, hi = t + p.raise, words = String(p.msg || '').replace(/<3/g, '♥').trim().split(/\s+/).filter(Boolean).slice(0, 6), flag = flagShape(p.shape, W, H), str = p.join === 0, step = W + p.gap, y = 0, no = 0, bar = p.ribbon, reach = str ? bar + 1 : 3;
        flag = baked(flag, -W / 2 - 3, -H * 1.1 - 3, W / 2 + 3, 5, 0.25);
        if (!words.length) words = ['♥'];
        words.forEach(function (word) {
          var ch = word.split(''); if (p.ends) ch = ['*'].concat(ch, ['*']);
          var L = ch.length, most = Math.max(1, Math.floor((178 - (str && p.loops ? 14 : 0) + p.gap) / step)), rows = str ? 1 : Math.ceil(L / most), x0;
          for (var r = 0; r < rows; r++) {
            var part = str ? ch : ch.slice(r * most, (r + 1) * most), m = part.length; x0 = -(m - 1) / 2 * step;
            part.forEach(function (c, i) {
              var x = x0 + i * step, k = no++ % (p.alt === 1 ? 2 : p.alt === 2 ? 3 : 1), col = C[k] === C[2] && k === 2 ? C[2] : C[k], ink = k === 2 ? C[0] : C[2], id = 'flags' + (k + 1), B = [x - W / 2 - 4, y - H * 1.12 - 3, x + W / 2 + 4, y + 6], sag = str && p.sag ? -p.sag * (1 - Math.pow((i - (m - 1) / 2) / Math.max(m / 2, 1), 2)) : 0, body = move2(flag, x, y + sag);
              B[1] += sag;
              if (!str) body = minus2(body, union2(move2(box2(1.4, 2.4, 0.8), x - W * 0.32, y - 5), move2(box2(1.4, 2.4, 0.8), x + W * 0.32, y - 5)));
              F.plate(id, body, 0, t, col, { box: B, cell: 0.28 });
              if (p.trim === 1) F.plate('trim' + (k === 2 ? '2' : ''), meet2(minus2(off2(move2(flag, x, y + sag), -1.6), off2(move2(flag, x, y + sag), -2.6)), function (u, v) { return v - y - sag + (str ? bar * 0.5 : 9); }), up, t + 0.7, ink, { box: B, cell: 0.24 });
              if (p.trim === 2) F.plate('trim' + (k === 2 ? '2' : ''), meet2(off2(move2(flag, x, y + sag), -1.2), function (u, v) { var a = (u - x) / 3.6, b = (v - y) / 3.1, q = Math.round(b); a -= (q & 1) / 2; return Math.max(Math.hypot((a - Math.round(a)) * 3.6, (b - q) * 3.1) - 0.72, H * 0.62 + (v - y - sag)); }), up, t + 0.6, ink, { box: B, cell: 0.2 });
              var room = off2(flag, 0), z = p.trim === 1 ? 3.2 : 1.8, sh = p.trim === 2 ? H * 0.38 : 0, topY = str ? -bar * 0.5 - 1.4 : -9, area = function (u, v) { return Math.max(room(u, v), v - topY + z); }, g = null, best = p.shape === 0 ? [-H * 0.5, -H * 0.24] : [-H * 0.62 + sh * 0.5, -H * 0.42 + sh * 0.2];
              if (c === '*') g = move2(p.ends === 1 ? star2(5, W * 0.3, W * 0.13) : move2(heart2(W * 0.24), 0, 0), 0, p.shape === 0 ? -H * 0.33 : -H * 0.5); else { var q = write2(font, c, area, z, { most: 1, max: Math.min(H * 0.62, W * 0.95) * p.lett / 100, y: best, bold: p.bold }); g = q && q.g; }
              if (c === '*' && p.ends > 2) { var fs = W / 20 * (p.ends === 3 ? 0.62 : p.ends === 4 ? 0.95 : 0.7), sf = blend(['balloon', 'bow', 'gift'][p.ends - 3]), sy = y + sag - H * (p.shape === 0 ? 0.33 : 0.5) - (p.ends === 3 ? 9 * fs : p.ends === 5 ? 9 * fs : 0); F.solid('charm' + no, function (u, v, z) { return sf((u - x) / fs, (v - sy) / fs, (z - t + (p.ends === 4 ? 1.4 : 0.3)) / fs) * fs; }, p.ends === 3 ? '#7cc7f5' : p.ends === 4 ? C[2] : '#b79cf0', { box: B, bed: t - 0.4, top: t + 12 * fs, cell: 0.42 }); g = null; }
              if (g) F.plate('letters' + (k === 2 ? '2' : ''), move2(g, x, y + sag), up, hi, c === '*' ? (k === 2 ? C[1] : C[2]) : ink, { box: B, cell: 0.2 });
            });
            if (str) { // one string per word, with loops at the ends
              var x1 = -x0, pts = [], half = L / 2, e = W / 2 + (p.loops ? 6 : 0); for (var s = 0; s <= 24; s++) { var xx = lerp(x0 - e, x1 + e, s / 24), u = xx / step; pts.push([xx, y - (p.sag ? p.sag * Math.max(1 - Math.pow(u / Math.max(half, 1), 2), 0) : 0), bar / 2]); }
              var line = line2(pts), a0 = pts[0], a1 = pts[24], B2 = [x0 - e - 9, y - 12 - p.sag, x1 + e + 9, y + 9]; if (p.loops) line = minus2(union2(line, move2(disc2(4.4), a0[0], a0[1]), move2(disc2(4.4), a1[0], a1[1])), union2(move2(disc2(2), a0[0], a0[1]), move2(disc2(2), a1[0], a1[1])));
              F.plate('string', line, 0, t + 1.2, C[2] === '#ffffff' ? '#ffffff' : C[2], { box: B2, cell: 0.28, soft: 0.6 });
            }
            y -= H * (p.shape === 0 ? 1.08 : 1.02) + (str ? bar / 2 + 6 + p.sag : 5);
          }
        });
      }
      //#page
      flatPage({
        code: 'MM-040', category: 'BIRTHDAY // BANNERS', title: 'Banner Letters', fileName: 'Birthday_Banner', minFrame: 120,
        partNames: { flags1: 'Flags', flags2: 'Flags, second color', flags3: 'Flags, third color', trim: 'Trim', trim2: 'Trim on third flags', letters: 'Letters', letters2: 'Letters on third flags', string: 'String' },
        styles: { hint: 'Type your message, then pick the flags', cats: [{ key: 'shape', label: 'Flags', with: {} }, { key: 'ends', label: 'End flags' }, { key: 'alt', label: 'Flag colors' }, { key: 'trim', label: 'Trims' }, { key: 'join', label: 'Make' }, { key: 'font', label: 'Fonts' }, { key: 'scheme', label: 'Colors' }] },
        paints: [['Flags', 'cOne'], ['Second flags', 'cTwo'], ['Third flags', 'cThree'], ['Letters', 'cLetters']],
        texts: [{ key: 'msg', label: 'Message', value: 'HAPPY BDAY', max: 30, hint: 'Each word gets its own string' }], phrases: ['HAPPY BDAY', 'PARTY', 'CONGRATS', 'WELCOME BABY', 'MERRY XMAS', 'BOO', 'LOVE', 'LUCKY', 'HELLO SPRING'],
        parameters: [
          opt('Flags', 'shape', 'Flag shape', ['Pennant', 'Swallowtail', 'Round', 'Square', 'Scalloped', 'Heart', 'Flower', 'Star'], 1), opt('Flags', 'scheme', 'Colors', ['Party', 'Christmas', 'Red, white and blue', 'Pastel', 'Black and gold', 'Halloween', "St Patrick's"], 0), opt('Flags', 'alt', 'Flag colors', ['All the same', 'Two colors', 'Three colors'], 1), opt('Flags', 'trim', 'Trim', ['None', 'Line', 'Dots at the foot'], 1), opt('Flags', 'ends', 'End flags', ['None', 'Stars', 'Hearts', 'Balloons', 'Bows', 'Gifts'], 0), opt('Flags', 'join', 'Make', ['Joined on a string', 'Loose flags with ribbon slots'], 0), num('Flags', 'W', 'Flag width', 16, 60, 28, 'mm', 1), num('Flags', 'H', 'Flag height', 20, 80, 36, 'mm', 1), num('Flags', 'gap', 'Gap', 0.5, 10, 2.5, 'mm', 0.5), num('Flags', 'thick', 'Thickness', 1.6, 4, 2.2, 'mm', 0.2),
          fontParam(0), num('Text', 'lett', 'Letter size', 60, 130, 100), num('Text', 'bold', 'Extra boldness', 0, 0.8, 0.2, 'mm', 0.1), num('Text', 'raise', 'Letter height', 0.8, 3, 1.2, 'mm', 0.1),
          num('String', 'ribbon', 'String width', 3, 8, 4.4, 'mm', 0.2, function (p) { return !p.join; }), num('String', 'sag', 'Droop', 0, 14, 4, 'mm', 1, function (p) { return !p.join; }), opt('String', 'loops', 'End loops', ['None', 'Loops'], 1, function (p) { return !p.join; })
        ],
        presets: [['Happy birthday', {}], ['Pennant party', { shape: 0, W: 30, H: 38, scheme: 3, alt: 2, msg: 'PARTY' }], ['Big loose flags', { join: 1, W: 54, H: 70, shape: 1, alt: 2, trim: 1, msg: 'CONGRATS', font: 0 }], ['Merry Christmas', { scheme: 1, shape: 4, msg: 'MERRY XMAS', trim: 2 }], ['Boo', { scheme: 5, shape: 0, W: 36, H: 46, msg: 'BOO', alt: 1, ends: 1, font: 1 }], ['Love hearts', { scheme: 0, shape: 2, ends: 2, msg: 'LOVE', trim: 1, font: 1 }], ['Balloon party', { scheme: 3, alt: 2, ends: 3, msg: 'PARTY', shape: 4, trim: 0 }], ['Black and gold', { scheme: 4, shape: 3, msg: 'CHEERS 2027', font: 5, W: 24 }], ['Welcome baby', { scheme: 3, shape: 2, msg: 'HELLO BABY', trim: 2, sag: 8 }]]
      }, buildBanner);
