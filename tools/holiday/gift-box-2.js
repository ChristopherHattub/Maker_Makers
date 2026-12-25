      var WRAPS = [['#d7263d', '#ffffff', '#ffd23f', '#c01f33'], ['#2f8f4a', '#d7263d', '#ffffff', '#277a3f'], ['#ffffff', '#d7263d', '#e0a82e', '#f1f2f6'], ['#2f5bd8', '#e8eef9', '#ffd23f', '#274cb8'], ['#ff8fc0', '#ffffff', '#b79cf0', '#f57fb2'], ['#c98a45', '#d7263d', '#2f6b4a', '#b87a38'], ['#8fe0c0', '#ff8fc0', '#ffffff', '#7ed3b1']];
      var PAINTS = { cBox: /^(box|pattern0)$/, cLid: /^lid$/, cRibbon: /^(ribbon|lidRibbon|bow|rosette)/, cPattern: /^pattern$/ };
      //#sculpts bow leaf-holly
      // Outlines of the box, `w` and `d` across; every wall is this outline moved in or out
      function boxShape(p) {
        var w = p.boxW / 2, d = p.boxD / 2, r = Math.min(p.corner, w - 1, d - 1), m = Math.min(w, d);
        if (p.shape === 0) return function (x, z) { var a = Math.abs(x) - w + r, b = Math.abs(z) - d + r; return Math.min(Math.max(a, b), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0)) - r; };
        if (p.shape === 1) return function (x, z) { return (Math.hypot(x / w, z / d) - 1) * m; };
        if (p.shape === 2) return function (x, z) { x = Math.abs(x) / w; z = Math.abs(z) / d; return Math.max(z, x * 0.866 + z * 0.5, 0) * m - m * 0.866 * 1.0 - 0 * r; };
        if (p.shape === 3) { var h = baked(function (x, y) { return heart2(22)(x, y + 1.5) - 2; }, -30, -30, 30, 30, 0.4); return function (x, z) { return h(x / w * 24, -z / d * 24) * m / 24; }; }
        var s = baked(function (x, y) { var q = Math.hypot(x, y), a = Math.atan2(x, y) * 5; return (q - 20.5 - 3.5 * Math.cos(a)) * 0.82; }, -30, -30, 30, 30, 0.4); return function (x, z) { return s(x / w * 24, -z / d * 24) * m / 24; };
      }
      function buildGift(p, draft) {
        var C = WRAPS[p.scheme], g = boxShape(p), H = p.boxH, t = p.wall, lh = Math.min(p.lidH, H - 6), gap = p.fit, rw = p.ribbonW / 2, W = p.boxW / 2, D = p.boxD / 2, span = Math.max(W, D) + 26, F = new Fig(p, draft, [-span, span, 0, H + 60, -span, span], 0.55);
        var roof = p.roof, top = H + gap + roof, outer = t + gap, lidBase = top - lh;
        // Ribbon runs over the box both ways, one way, or slanting across a corner
        var strip = p.ribbon === 1 ? function (x, z) { return Math.abs(x) - rw; } : p.ribbon === 2 ? function (x, z) { return Math.min(Math.abs(x), Math.abs(z)) - rw; } : p.ribbon === 3 ? function (x, z) { return Math.abs(x + z) * 0.707 - rw; } : null;
        F.on('box').add('box', function (x, y, z) { var q = g(x, z); return Math.max(q + 0.35 * clamp(1 - y, 0, 1), y - H, -Math.max(q + t, t - y)); }, C[0]);
        var wall = function (x, y, z) { return g(x, z); }, low = lidBase - 1.2;
        if (strip) F.add('ribbon', function (x, y, z) { var q = g(x, z); return Math.max(q - 1.1 * clamp((y + 0.4) / 1.4, 0, 1), -q - 0.8, strip(x, z), y - low); }, C[1], { fine: 0.45 });
        // Paper: a pattern standing 0.6 mm proud of the sides, kept clear of the lid
        if (p.pattern) {
          var run = around(g, Math.hypot(W, D) + 6), per = Math.max(3, Math.round(run(1) / p.patternSize)), Q = p.patternSize, rowH = Q * 0.95, mark = [null, null, function (r) { return disc2(r * 0.62); }, function (r) { return star2(5, r * 0.95, r * 0.44); }, function (r) { return heart2(r * 0.85); }, function (r) { return snow2(r); }, function (r) { return tree2(r); }][p.pattern], m2 = mark && mark(Q * 0.36);
          F.add('pattern', function (x, y, z) {
            var q = g(x, z); if (q > 3 || q < -3) return Math.max(3, Math.abs(q));
            var a = run(Math.atan2(x, z) / TAU) / run(1) * per, d;
            if (p.pattern === 1) d = (Math.abs(a + y / Q * 0.6 - Math.round(a + y / Q * 0.6)) - 0.25) * Q * 0.8;
            else { var j = Math.round((y - rowH * 0.6) / rowH), b = a + (j & 1) * 0.5; d = m2((b - Math.round(b)) * Q, y - rowH * 0.6 - j * rowH); if ((j + 0.95) * rowH > low || j < 0) d = 4; }
            return Math.max(d, q - 0.6, -q - 0.7, y - low + 0.6, 0.6 - y, strip ? 0.6 - strip(x, z) : -9);
          }, C[2], { fine: 0.36, reach: 1 });
        }
        // Lid: a cap that slides over the walls. It prints upside down, so its top is flat and the ribbon is set flush into it.
        var over = function (x, y, z) { return g(x, z) - outer - p.flare * clamp((top - y) / lh, 0, 1); }, hole = 2.15, by = top;
        F.on('lid').add('lid', function (x, y, z) { var q = over(x, y, z); return Math.max(q + 0.5 * clamp(y - top + 1, 0, 1), y - top, lidBase - y, -Math.max(g(x, z) - gap, y - H - gap), p.bow ? hole - Math.hypot(x, z) : -9, strip ? -Math.max(strip(x, z), top - 0.8 - y) : -9); }, C[3], { free: true, drop: 1 });
        if (strip) F.add('lidRibbon', function (x, y, z) { var q = over(x, y, z); return Math.max(strip(x, z), q - 1.1 * clamp((top - y - 0.6) / 1.2, 0, 1) + 0.5 * clamp(y - top + 1, 0, 1), y - top, lidBase - y, -Math.max(q + 0.9, y - top + 0.85), p.bow ? hole - Math.hypot(x, z) : -9); }, C[1], { fine: 0.45, drop: 1 });
        // Bow: prints flat on its back, a little pin holds it on the lid
        var s = p.bowSize / 26, flat = function (f) { return function (x, y, z) { return f(x, -z, y - by); }; }, pinned = function (f) { return function (x, y, z) { return Math.max(f(x, y, z), Math.min(hole - Math.hypot(x, z), by + 3.4 - y), by - y); }; };
        var leaf = p.bow === 3 ? model('leaf-holly', [0, 0, 0], 0.6 * s) : null, model0 = p.bow === 1 ? flat(model('bow', [0, 1.6 * s, 0.9 * s], s)) : null;
        F.on('bow');
        if (p.bow === 1) F.add('bow', pinned(function (x, y, z) { return Math.min(model0(x, y, z), Math.max(Math.hypot(x, z) - 4.6 * Math.max(s, 0.85), y - by - 4.6)); }), C[1], { fine: 0.42, floor: by });
        if (p.bow === 2) { // a rosette of folded loops
          [[8, 13, 0, 4.2], [7, 9.4, 0.4, 7], [5, 5.6, 0.2, 9.4]].forEach(function (r, i) { var loop = put(ell([0, 0, r[1] * 0.56], [3.9, r[3] * 0.62, r[1] * 0.52]), [0, r[3] * 0.32, 0], 0, 1, 0); F.add(i ? 'rosette' + i : 'bow', pinned(put(function (x, y, z) { return Math.max(spin(loop, r[0], r[2])(x, y, z), -y); }, [0, by, 0], 0, s)), i === 1 ? C[2] : C[1], { fine: 0.45, floor: by }); });
        }
        if (p.bow === 3) { F.add('bow', pinned(flat(any([0, 72, 144, 216, 288].map(function (a) { return put(function (x, y, z) { return leaf(x, y - 3 * s, z); }, [0, 0, 1], a, 1); })))), '#2f8f4a', { fine: 0.42, floor: by }); F.add('berries', any([0, 1, 2].map(function (i) { return ball([4.4 * s * Math.sin(i * 2.094), by + 3.4 * s, 4.4 * s * Math.cos(i * 2.094)], 3 * s); }).concat(cap([0, by + 3.4, 0], [0, by + 4, 0], 2.6 * s))), '#d7263d', { fine: 0.4, floor: by }); }
        if (p.bow === 4) F.add('bow', pinned(put(function (x, y, z) { var q = Math.hypot(x, z), a = Math.atan2(x, z); return (Math.hypot(q / 12, y / 12.5) - 1 - 0.035 * Math.sin(a * 11 + y * 1.4) * Math.min(q / 5, 1)) * 10; }, [0, by, 0], 0, s)), '#ffffff', { fine: 0.45, floor: by });
        // A tag with a name, printed flat; hang it on a string or glue it on
        var word = String(p.tag || '').trim(), L = { print: {} };
        if (p.showTag) {
          var tw = 14.5, th = 8, at = [W * 0.35 + 4, H * 0.36, D + outer + p.flare + 3.4], shape = minus2(function (x, y) { return Math.max(box2(tw, th, 2)(x, y), (Math.abs(x + tw) * -0.6 - 0 + Math.abs(y) - th + 3.4)); }, function (x, y) { return Math.hypot(x + tw - 4.4, y) - 1.7; }), ink = write2(FONTS[p.font][0], word || 'For you', function (x, y) { return Math.max(box2(tw - 5, th - 1.6, 1)(x - 2.8, y)); }, 0.2, { most: 2, max: 7, bold: 0, lead: 1.25 });
          var place = function (f) { return put(f, at, -6); };
          F.on('tag').add('tag', place(slab(shape, 1.1, 0.4)), '#fff8e8', { fine: 0.34, free: true });
          if (ink) F.add('tagInk', place(function (x, y, z) { var g2 = move2(ink.g, 2.8, 0); return z < 0 ? 5 : Math.max(g2(x, y), z - 1.8, 0.6 - z); }), C[1] === '#ffffff' || C[1] === '#e8eef9' ? C[0] : C[1], { fine: 0.2, box: [at[0] - 20, at[0] + 20, at[1] - 14, at[1] + 14, at[2] - 1, at[2] + 3] });
        }
        if (p.bow) F.on('pin').add('pin', function (x, y, z) { return Math.max(Math.hypot(x, z) - 1.95 + 0.4 * clamp(Math.abs(y - top - 0.6 + roof / 2 - 0.6) - (roof + 3) / 2 + 1, 0, 1), y - top - 3, top - roof - y); }, C[1], { fine: 0.3, drop: 0, free: true });
        // On the print bed: box, lid upside down, bow, pin and tag side by side
        var row = W + outer + p.flare, bw = 15 * s;
        L.print = { box: [[-(row + 3), 0, 0]], lid: [[row + 3, top, 0], 180], bow: [[-bw - 4, -by, D + outer + p.flare + 17 * s + 3]], pin: [[4, roof - top, D + outer + 12]] };
        if (p.showTag) { var c6 = Math.cos(6 * TAU / 360), s6 = Math.sin(6 * TAU / 360); L.print.tag = [[30 - at[0], 1.1 - at[2], D + outer + p.flare + 18 + at[1]], -90]; }
        L.top = top; L.h = H;
        return F.done(L);
      }
      // Length along an outline up to an angle (a share of the full turn), so patterns keep their shape on flat sides and round corners alike
      function around(g, far) {
        var N = 360, l = [0], last = null;
        for (var i = 0; i <= N; i++) { var a = i / N * TAU, r = far, v; while (r > 1 && (v = g(r * Math.sin(a), r * Math.cos(a))) > 0.01) r -= Math.max(v * 0.8, 0.02); var q = [r * Math.sin(a), r * Math.cos(a)]; if (last) l.push(l[i - 1] + Math.hypot(q[0] - last[0], q[1] - last[1])); last = q; }
        return function (t) { var w = Math.floor(t), u = (t - w) * N, k = Math.min(Math.floor(u), N - 1); return t === 1 ? l[N] : w * l[N] + l[k] + (l[k + 1] - l[k]) * (u - k); };
      }
      function snow2(r) { return function (x, y) { var a = Math.atan2(x, y), w = TAU / 6, q = Math.hypot(x, y); a -= Math.round(a / w) * w; var u = Math.abs(q * Math.sin(a)), v = q * Math.cos(a), t = clamp((u + (v - r * 0.55)) / 2, 0, r * 0.3); return Math.min(Math.max(u - r * 0.13, v - r), Math.hypot(u - t, v - r * 0.55 - t) - r * 0.12); }; }
      function tree2(r) { return function (x, y) { x = Math.abs(x); var d = Math.max(x - r * 0.12, Math.abs(y + r * 0.8) - r * 0.2); [[-0.7, 0.72, 0.8], [-0.2, 0.58, 0.7], [0.25, 0.42, 0.65]].forEach(function (t) { var h = (y - t[0] * r) / (t[2] * r); d = Math.min(d, Math.max((x - t[1] * r * (1 - h)) * 0.75, t[0] * r - y)); }); return d; }; }
      //#page
      var OPEN = { k: 0, want: 0 };
      holidayPage({
        code: 'MM-016', category: 'CHRISTMAS // GIFTS', title: 'Gift Box', fileName: 'Gift_Box', minFrame: 110, print: true,
        partNames: { box: 'Box', ribbon: 'Ribbon on the box', pattern: 'Pattern', lid: 'Lid', lidRibbon: 'Ribbon on the lid', bow: 'Bow', rosette1: 'Bow, second color', rosette2: 'Bow middle', berries: 'Berries', pin: 'Bow pin', tag: 'Tag', tagInk: 'Tag text' },
        styles: { view: [28, 20], hint: 'Tap the box to open it. Mix the cards, then add stickers', cats: [{ key: 'shape', label: 'Boxes', with: { showTag: 0 } }, { key: 'pattern', label: 'Wrapping paper', with: { showTag: 0 } }, { key: 'ribbon', label: 'Ribbons', with: { showTag: 0, bow: 0 }, view: [28, 34] }, { key: 'bow', label: 'On top', with: { showTag: 0 }, view: [28, 34] }, { key: 'showTag', label: 'Name tag' }, { key: 'scheme', label: 'Colors' }] },
        texts: [{ key: 'tag', label: 'Name on the tag', value: 'For you', max: 24, showIf: function (p) { return p.showTag > 0; } }], phrases: ['For you', 'Mom', 'Dad', 'Merry Christmas', 'Open me!', 'With <3'],
        paints: [['Box', 'cBox'], ['Lid', 'cLid'], ['Ribbon', 'cRibbon'], ['Pattern', 'cPattern']],
        parameters: [
          opt('Style', 'shape', 'Box', ['Square', 'Round', 'Hexagon', 'Heart', 'Flower'], 0), opt('Style', 'pattern', 'Paper', ['Plain', 'Stripes', 'Dots', 'Stars', 'Hearts', 'Snowflakes', 'Trees'], 2), opt('Style', 'ribbon', 'Ribbon', ['None', 'One way', 'Cross', 'Slanting'], 2), opt('Style', 'bow', 'On top', ['Nothing', 'Bow', 'Rosette', 'Holly', 'Pompom'], 1), opt('Style', 'showTag', 'Name tag', ['Without', 'With a tag'], 1), opt('Style', 'scheme', 'Colors', ['Santa red', 'Evergreen', 'Peppermint', 'Royal blue', 'Bubblegum', 'Kraft paper', 'Mint'], 0),
          num('Box', 'boxW', 'Width', 30, 90, 56, ' mm', 1), num('Box', 'boxD', 'Depth', 30, 90, 56, ' mm', 1), num('Box', 'boxH', 'Height', 20, 90, 42, ' mm', 1), num('Box', 'corner', 'Rounded corners', 1, 12, 4, ' mm', 0.5, function (p) { return p.shape === 0; }), num('Box', 'wall', 'Wall thickness', 1.6, 5, 2.2, ' mm', 0.2),
          num('Lid', 'lidH', 'Lid depth', 8, 26, 13, ' mm', 1), num('Lid', 'fit', 'Room between box and lid', 0.2, 0.8, 0.35, ' mm', 0.05), num('Lid', 'flare', 'Lid flare', 0, 3, 0.6, ' mm', 0.2), num('Lid', 'roof', 'Lid thickness', 1.6, 4, 2.2, ' mm', 0.2),
          num('Trim', 'ribbonW', 'Ribbon width', 5, 20, 9, ' mm', 1, function (p) { return p.ribbon > 0; }), num('Trim', 'bowSize', 'Bow size', 16, 44, 32, ' mm', 1, function (p) { return p.bow > 0; }), num('Trim', 'patternSize', 'Pattern spacing', 9, 24, 14, ' mm', 1, function (p) { return p.pattern > 0; }), Object.assign(fontParam(0, function (p) { return p.showTag > 0; }), { group: 'Tag', label: 'Tag font' })
        ],
        presets: [['Santa red', {}], ['Peppermint round', { shape: 1, pattern: 1, scheme: 2, bow: 1, ribbon: 0 }], ['Kraft and holly', { shape: 0, pattern: 0, scheme: 5, bow: 3, ribbon: 2 }], ['Snowy hexagon', { shape: 2, pattern: 5, scheme: 3, bow: 2, ribbon: 1 }], ['Sweetheart box', { shape: 3, pattern: 4, scheme: 4, ribbon: 0, bow: 1, boxH: 30, tag: 'Be mine' }], ['Forest box', { shape: 0, pattern: 6, scheme: 1, ribbon: 3, bow: 4 }], ['Starry flower', { shape: 4, pattern: 3, scheme: 6, ribbon: 0, bow: 2, showTag: 0 }], ['Ring box', { shape: 0, boxW: 34, boxD: 34, boxH: 26, lidH: 9, pattern: 0, bow: 1, bowSize: 20, ribbonW: 6, showTag: 0, scheme: 2 }], ['Tall treat tower', { shape: 1, boxH: 80, boxW: 48, boxD: 48, pattern: 2, bow: 2, scheme: 4 }]],
        tap: function (b) { if (b !== 'lid' && b !== 'bow' && b !== 'box' && b !== 'pin') return; OPEN.want = OPEN.want ? 0 : 1; Stage.knock(OPEN.want ? [440, 560, 700] : [320, 240]); Stage.burst(['star', 'spark'], 'box', OPEN.want ? 14 : 4); return true; },
        tick: function (B, t, dt, rig, M) { // the lid, bow and pin lift off together
          var k = OPEN.want - OPEN.k, busy = Math.abs(k) > 0.002; OPEN.k = busy ? OPEN.k + clamp(k, -dt * 1.5, dt * 1.5) : OPEN.want;
          var u = Stage.ease(OPEN.k), h = u * (rig.L.h * 0.5 + 12); ['lid', 'bow', 'pin'].forEach(function (n) { if (B[n]) B[n].premultiply(M.b.makeTranslation(0, h, 0)); });
          return busy;
        }
      }, buildGift);
