      // =======================================================================
      // Photo Frame Maker (source: tools/home-v2/photo-frame.js): a moulding swept around the photo, a back plate, and a stand or a loop.
      // The frame prints face up. The ledge that holds the photo slopes at 45 degrees underneath, so it needs no supports.
      // =======================================================================
      var SHAPES = ['Square', 'Rounded', 'Cut corners', 'Ticket', 'Oval', 'Arch'], RIMS2 = ['Smooth', 'Scalloped', 'Wavy', 'Pointed'];
      var MOULDS = ['Flat', 'Slope in', 'Slope out', 'Half round', 'Hollow', 'Steps', 'Classic', 'Double bead', 'Ribbed', 'Rope', 'Pearls', 'Basket', 'Hammered', 'Driftwood', 'Quilted'];
      var TRIMS = ['None', 'Inner line', 'Outer line', 'Both lines', 'Middle stripe'], MOTIFS = ['None', 'Hearts', 'Stars', 'Flowers', 'Leaves', 'Dots', 'Moons', 'Paws', 'Bows', 'Diamonds'], SPREADS = ['Corners', 'All around'], BACKS = ['Desk stand', 'Hanging loop', 'Plain back'];
      function mould(k, f, s, v) { // height of the moulding, 0..1; f: 0 at the photo, 1 at the outer edge; s: way round in repeats; v: the same in mm
        function round(a, b) { var q = (f - (a + b) / 2) / ((b - a) / 2); return Math.sqrt(Math.max(0, 1 - q * q)); }
        function bump(x) { return Math.abs(x - Math.round(x)) * 2; } // 0 on a repeat, 1 between two
        if (k === 1) return 0.05 + 0.95 * f;
        if (k === 2) return 1 - 0.95 * f;
        if (k === 3) return 0.1 + 0.9 * round(-0.02, 1.02);
        if (k === 4) return f < 0.08 ? 0.7 : f > 0.9 ? 1 : 1 - 0.85 * Math.sqrt(Math.max(0, 1 - Math.pow((f - 0.08) / 0.82 * 2 - 1, 2))) * (0.55 + 0.45 * (1 - f)) - 0.3 * (1 - (f - 0.08) / 0.82);
        if (k === 5) { var q = f * 4, n = Math.min(3, Math.floor(q)); return (n + smooth(0, 0.22, q - n)) / 4; }
        if (k === 6) return f < 0.16 ? 0.35 + 0.18 * Math.sin(f / 0.16 * Math.PI) : f < 0.6 ? 0.35 + 0.5 * smooth(0.16, 0.6, f) : f < 0.68 ? 0.85 : 0.85 + 0.15 * Math.sin((f - 0.68) / 0.32 * Math.PI) - 0.25 * smooth(0.86, 1, f);
        if (k === 7) return 0.25 + 0.75 * Math.max(round(0, 0.48), round(0.52, 1));
        if (k === 8) return 0.45 + 0.55 * Math.pow(Math.abs(Math.sin(f * Math.PI * 4)), 0.7);
        if (k === 9) return 0.12 + round(0, 1) * (0.55 + 0.33 * Math.pow(1 - bump(s + f * 0.9), 0.6));
        if (k === 10) { var x = bump(s) * 1.06, y = (f - 0.5) * 3, d = x * x + y * y; return Math.max(f < 0.12 || f > 0.88 ? 0.55 : 0.3, 0.3 + 0.7 * Math.sqrt(Math.max(0, 1 - d))); }
        if (k === 11) { var c = f * 3, r = Math.min(2, Math.floor(c)), over = (Math.floor(s) + r) & 1; return 0.4 + 0.6 * (over ? 0.5 + 0.5 * Math.sin((s - Math.floor(s)) * Math.PI) : 0.45 - 0.3 * Math.sin((s - Math.floor(s)) * Math.PI)) * Math.pow(Math.sin(clamp(c - r, 0, 1) * Math.PI), 0.35); }
        if (k === 12) return 0.55 + 0.45 * noise2(f * 5 + 3, s * 2.4 + 5, 4) - 0.25 * Math.pow(Math.abs(2 * f - 1), 4);
        if (k === 13) { var g = f * 5 + 0.7 * noise2(v / 26, 4, 3) + 0.25 * noise2(v / 7, 9, 6); return 0.9 - 0.45 * Math.pow(1 - bump(g * 0.5 + 0.5) * 0.98, 5) - 0.2 * noise2(g * 2, v / 30, 8) - 0.15 * Math.pow(Math.abs(2 * f - 1), 6); }
        if (k === 14) { var u = bump(s + f * 1.5), w = bump(s - f * 1.5); return 0.35 + 0.65 * Math.pow(Math.min(u, w), 0.45); }
        return 1;
      }
      var LIVELY = { 9: 9, 10: 8, 11: 9, 12: 11, 13: 9, 14: 14 }; // mouldings that change along the way: mm per repeat
      function motif2(i, r) {
        return [null, at2(heart2(r * 0.95), 0, 0), star2(5, r, r * 0.48), or2(fan2(5, at2(disc2(r * 0.4), 0, r * 0.56)), disc2(r * 0.4)), or2(at2(function (x, y) { return Math.max(Math.hypot(x - r * 0.62, y) - r * 1.12, Math.hypot(x + r * 0.62, y) - r * 1.12); }, 0, 0, 0)), disc2(r * 0.72), sign(1, r), sign(12, r),
          or2(sym2(poly2([[0, r * 0.12], [r, r * 0.6], [r, -r * 0.36], [0, -r * 0.12]])), disc2(r * 0.26), sym2(poly2([[0, 0], [r * 0.2, 0], [r * 0.62, -r * 0.86], [r * 0.28, -r * 0.8]]))), poly2([[0, r], [r * 0.66, 0], [0, -r], [-r * 0.66, 0]])][i];
      }
      function buildFrame(p, draft) {
        var M = new Model(), k = Math.round(p.shape), hw = p.photoW / 2 - p.lip, hh = p.photoH / 2 - p.lip, B = p.border, kind = Math.round(p.mould), live = LIVELY[kind], back = Math.round(p.back), edgeK = Math.round(p.edge), seat = p.lip + 0.4, base = p.pocket + seat + 0.8, D = Math.max(p.depth, base + (kind ? 2.5 : 0.4));
        var frameC = tint(p.cFrame, C.oak), trimC = tint(p.cTrim, C.brass), motifC = tint(p.cMotif, C.poppy), backC = tint(p.cBack, C.linen), step = draft ? 3 : live ? 1.1 : 2.4;
        var id = [k, hw, hh, B, p.corner, p.pocket, p.lip, D, kind, edgeK, p.edgeSize, p.relief, draft].join();
        // Loops around the photo, d mm out from the opening. Every loop has the same number of corners, so they can be joined up.
        var cm = k === 0 ? 1 : 12, nx = Math.max(4, Math.round(2 * hw / step)), ny = Math.max(4, Math.round(2 * hh / step)), corners = [];
        function radius(d, plain) { if (plain || k === 0) return 0; var f = d / B; return k === 3 ? p.corner * clamp((f - 0.45) / 0.55, 0, 1) : clamp(p.corner - (B - d) * (k === 2 ? 0.586 : 1), 0, 2.5 + Math.max(d, 0) * 1.6); }
        function loop(d, plain) {
          var o = [], a = hw + d, b = hh + d, i, j, r = radius(d, plain), q;
          if (k === 4) { var n = Math.round(TAU * Math.sqrt((hw * hw + hh * hh) / 2) / step / 4) * 4 + 8; if (n % 2) n++; for (i = 0; i < n; i++) { var t = i / n * TAU, nX = Math.cos(t) / hw, nY = Math.sin(t) / hh, L = Math.hypot(nX, nY); o.push([hw * Math.cos(t) + nX / L * d, hh * Math.sin(t) + nY / L * d]); } corners = [n / 8, 3 * n / 8, 5 * n / 8, 7 * n / 8].map(Math.round); return o; }
          if (k === 5) { // straight sides, round top
            var rise = Math.min(hw, hh * 1.3), y0 = hh - rise, m = Math.max(16, Math.round(Math.PI * (hw + rise) / 2 / step / 2) * 2), ns = Math.max(4, Math.round((y0 + hh) / step));
            for (i = 0; i < m; i++) { q = i / m * Math.PI; var ex = Math.cos(q) / hw, ey = Math.sin(q) / rise, el = Math.hypot(ex, ey); o.push([hw * Math.cos(q) + ex / el * d, y0 + rise * Math.sin(q) + ey / el * d]); }
            for (i = 0; i < ns; i++) o.push([-a, lerp(y0, -b, i / ns)]);
            corners = [m / 2, m + ns]; for (i = 0; i < nx; i++) o.push([lerp(-a, a, i / nx), -b]); corners.push(o.length);
            for (i = 0; i < ns; i++) o.push([a, lerp(-b, y0, i / ns)]);
            return o;
          }
          corners = [];
          [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(function (s, c) { // corner, then the straight side after it
            var A = [], len = c % 2 ? ny : nx, w = a - r, h = b - r;
            for (j = 0; j <= (cm > 1 ? cm : 0); j++) { var t = cm > 1 ? j / cm : 0, g = t * Math.PI / 2; A.push(k === 2 ? [a - r * t, b - r * (1 - t)] : k === 3 ? [a - r * Math.sin(g), b - r * Math.cos(g)] : [w + r * Math.cos(g), h + r * Math.sin(g)]); }
            if (c % 2) A.reverse();
            corners.push(o.length + (cm > 1 ? cm / 2 : 0));
            A.forEach(function (q) { o.push([q[0] * s[0], q[1] * s[1]]); });
            var from = o[o.length - 1], to = c === 0 ? [-(a - r), b] : c === 1 ? [-a, -(b - r)] : c === 2 ? [a - r, -b] : [a, b - r];
            for (j = 1; j < len; j++) o.push([lerp(from[0], to[0], j / len), lerp(from[1], to[1], j / len)]);
          });
          return o;
        }
        var mid = loop(B / 2), n = mid.length, S = [0], i;
        for (i = 0; i < n; i++) S.push(S[i] + Math.hypot(mid[(i + 1) % n][0] - mid[i][0], mid[(i + 1) % n][1] - mid[i][1]));
        var per = S[n], reps = Math.max(4, Math.round(per / (live || 9) / 2) * 2), waves = Math.max(8, Math.round(per / Math.max(8, B * 0.75) / 4) * 4), topK = [];
        function high(f, i) { var lo = lerp(base, Math.min(base, D * 0.45), smooth(0.35, 1, f)); return Math.max(lo + 0.02, lerp(D, lerp(lo, D, clamp(mould(kind, f, S[i] / per * reps, S[i]), 0, 1)), p.relief / 100)); }
        function reach(d, i) { // the outer edge can be wavy
          if (!edgeK || d <= B * 0.5) return d;
          var x = S[i] / per * waves, c = Math.abs(x - Math.round(x)) * 2, w = edgeK === 1 ? Math.sqrt(1 - c * c * 0.98) : edgeK === 2 ? 0.5 + 0.5 * Math.cos(c * Math.PI) : 1 - c;
          return d + (w - 1) * p.edgeSize / 100 * B * 0.45 * Math.pow((d / B - 0.5) * 2, 1.5);
        }
        var fine = {};
        function ring(d, y, plain) { // y: height, or a function of the place on the way round
          var key = d.toFixed(3) + (plain ? 'p' : ''), l = fine[key], l2;
          if (!l) { l = loop(d, plain); if (edgeK && d > B * 0.5) { l2 = loop(d - 1, plain); l = l.map(function (q, i) { var e = d - reach(d, i); return [q[0] + (l2[i][0] - q[0]) * e, q[1] + (l2[i][1] - q[1]) * e]; }); } fine[key] = l; }
          return l.map(function (q, i) { return [q[0], typeof y === 'function' ? y(i) : y, -q[1]]; });
        }
        var cuts = kind < 3 ? [0, 1] : [], m = draft ? 14 : kind === 5 ? 28 : 26;
        if (kind > 2) for (i = 0; i <= m; i++) cuts.push(kind === 5 ? (Math.floor(i / 7) + [0, 0.06, 0.11, 0.16, 0.22, 0.5, 0.78][i % 7]) / 4 : i / m);
        cuts = cuts.map(function (f) { return Math.min(f, 1); }).filter(function (f, i, l) { return !i || f > l[i - 1] + 1e-4; });
        var frameT = keep('frame' + id, function () {
          var l = [ring(seat, 0, true), ring(B - 0.6, 0), ring(B, 0.6)], bev = 0.6;
          l.push(ring(B, function (i) { return high(1, i) - bev; }));
          for (var j = cuts.length - 1; j >= 0; j--) (function (f) { l.push(ring(f === 1 ? B - bev : Math.min(f * B, B - bev * 1.1), function (i) { return high(f, i); })); })(cuts[j]);
          l.push(ring(0, base - 0.4), ring(seat, p.pocket, true));
          return tubeOf(l);
        });
        // The lying frame is stood up, leaning back a little
        var lean = back === 0 ? p.lean : 10, rx = 90 - lean, rad = rx * TAU / 360, low = -(hh + B), up = -low * Math.sin(rad), W = hw + B, tall = hh + B;
        function stand(t) { return shift(t, [0, up, 0], rx); }
        var undo = [0, -up * Math.cos(rad), up * Math.sin(rad)]; // the way back to lying down
        M.L.print = { frame: [undo, -rx] };
        M.add('frame', 'frame', frameC, stand(frameT));
        // Coloured lines lie on the moulding
        var lines = [[], [[0.05, 0.17]], [[0.83, 0.94]], [[0.05, 0.17], [0.83, 0.94]], [[0.36, 0.64]]][Math.round(p.trim)];
        lines.forEach(function (q, j) { M.add('trim' + j, 'frame', trimC, stand(keep(['trim', id, q].join(), function () {
          var l = [], c, N = 6, a = q[0] * B, b = q[1] * B;
          function on(f, add) { return function (i) { return high(f, i) + add; }; }
          for (c = 0; c <= N; c++) l.push(ring(lerp(a, b, c / N), on(lerp(q[0], q[1], c / N), -0.5)));
          for (c = N; c >= 0; c--) l.push(ring(lerp(a, b, c / N), on(lerp(q[0], q[1], c / N), c === 0 || c === N ? 0.3 : 0.7)));
          return tubeOf(l);
        }))); });
        // Motifs and words sit on top of the moulding
        function around(x, y, r) { // lowest and highest point of the moulding under a round spot
          var lo = 99, hi = 0; for (var j = 0; j <= 16; j++) { var f = j / 16, l = ring(f * B, 0); for (var i = 0; i < n; i += 1) if (Math.hypot(l[i][0] - x, -l[i][2] - y) < r) { var h = high(f, i); lo = Math.min(lo, h); hi = Math.max(hi, h); } } return hi ? [lo, hi] : [high(0.5, 0), high(0.5, 0)];
        }
        var words = String(p.words || '').trim(), text = words ? letters(words, B * 0.42, 2 * hw * 0.92) : [], bottom = -(hh + B / 2);
        if (text.length) { var hs = [99, 0]; for (var e = -1; e <= 1; e += 0.25) { var h2 = around(text.w / 2 * e, bottom, B * 0.24); hs = [Math.min(hs[0], h2[0]), Math.max(hs[1], h2[1])]; } M.add('words', 'frame', motifC, stand(prism(moved(text, 0, bottom), hs[0] - 0.4, hs[1] + 1, 0.25))); }
        var mk = Math.round(p.motif);
        if (mk) {
          var size = B * 0.34 * p.motifSize / 100, spots = [], g = keep(['motif', mk, size, draft].join(), function () { return cutout(motif2(mk, size), [-size * 1.2, -size * 1.2], [size * 1.2, size * 1.2], Math.max(0.2, size / 24), { tol: 0.03 }); }), all = [];
          if (Math.round(p.spread)) { var many = Math.max(6, Math.round(per / (size * 3.1))); for (i = 0; i < many; i++) { var want = i / many * per, a = 0; while (a < n - 1 && S[a + 1] < want) a++; spots.push(a); } } else spots = corners.slice();
          spots.forEach(function (a) {
            var q = mid[a % n]; if (text.length && Math.abs(q[1] - bottom) < B * 0.3 && Math.abs(q[0]) < text.w / 2 + size * 1.3) return;
            var h = around(q[0], q[1], size), turn = mk === 4 && !Math.round(p.spread) ? (Math.atan2(q[1], q[0]) * 360 / TAU - 90) : 0;
            all.push(prism(moved(g, q[0], q[1], turn), h[0] - 0.4, h[1] + 1, Math.min(0.5, size * 0.12)));
          });
          if (all.length) M.add('motifs', 'frame', motifC, stand(merge(all)));
        }
        if (back === 1) M.add('loop', 'frame', frameC, stand(keep(['loop', id, p.loopR].join(), function () {
          var y0 = hh + B, r = p.loopR; return prism(cutout(cut2(or2(at2(disc2(r + 3), 0, y0 + r * 0.7), at2(box2(r + 3, r * 0.5 + 1.5, 0.5), 0, y0 - 1.5)), at2(disc2(r), 0, y0 + r * 0.9)), [-r - 5, y0 - r - 4], [r + 5, y0 + r * 2 + 6], 0.4), 0, Math.min(5, D * 0.5), 0.5);
        })));
        // Back plate: drops into the pocket behind the photo; small bumps hold it
        var T = Math.min(2.4, p.pocket - 0.6), fit = p.fit, pads = [], legT = 4, rib = 6, finTop = tall * 0.42, panelT = keep(['panel', id, fit, back, T, legT].join(), function () {
          var o = ring(seat - fit, 0, true), l = [o.map(function (q) { return [q[0] * 0.995, 0, q[2] * 0.995]; }), ring(seat - fit, 0.5, true), ring(seat - fit, T, true)], t = [outward(loft(l))];
          [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (s) { var x = s[0] * (hw + seat - fit), y = s[1] * (hh + seat - fit); if (k === 5 && s[1] > 0) return; t.push(outward(loft([[0.6, 0.35], [T - 0.6, 0.35]].map(function (q) { return circle(1, 16).map(function (c) { return [x + c[0] * (s[0] ? fit + 0.25 : 5), q[0], -(y + c[1] * (s[1] ? fit + 0.25 : 5))]; }); })))); });
          if (back === 0) [-1, 1].forEach(function (s) { var x0 = s * (legT / 2 + fit / 2), x1 = s * (legT / 2 + fit / 2 + 2.6); t.push(boxOf(Math.min(x0, x1), -rib, -finTop, Math.max(x0, x1), 0.4, hh - 2)); });
          if (back === 0) t.push(boxOf(-legT / 2 - 1, -rib, -finTop - 2.4, legT / 2 + 1, 0.4, -finTop - 0.0));
          return merge(t);
        });
        M.add('back', 'back', backC, stand(panelT));
        var over = (90 + lean) * TAU / 360;
        M.L.print.back = [[2 * W + 8, T - Math.cos(over) * up, -Math.sin(over) * up], 90 + lean]; // face down, ribs up
        if (back === 0) {
          var foot = Math.max(tall * 0.62, 34), tn = Math.tan(lean * TAU / 360), y1 = -hh + 2.4, fin = keep(['fin', id, foot, lean, legT, finTop, p.finStyle].join(), function () {
            var out = [[0.3, y1], [0.3, finTop - 0.4], [rib + 1, finTop - 0.4], [foot - 7, low + foot * tn + 9], [foot, low + foot * tn], [foot - 14, low + (foot - 14) * tn]], g = poly2(out), c = [foot * 0.36, lerp(y1, finTop, 0.36)];
            var hole = at2(motif2(mk || 1, Math.min(foot * 0.17, (finTop - y1) * 0.16)), c[0], c[1]), scoop = ell2([foot * 0.44, low + foot * 0.44 * tn - 3], [foot * 0.42 - 9, Math.max(4, (y1 - low) + 5)]);
            return prism(cutout(cut2(cut2(g, hole), scoop), [-1, low - 2], [foot + 2, finTop + 2], draft ? 0.8 : 0.4, { tol: 0.03 }), 0, legT, 0.4);
          });
          M.add('fin', 'fin', backC, stand(bend(fin, function (x, y, z) { return [y - legT / 2, -x, z]; })));
          var ph = -rx * TAU / 360, q1 = [0, Math.cos(ph) * up, Math.sin(ph) * up], q2 = [-q1[1], q1[0], q1[2]]; // turned back about x, then about z
          M.L.print.fin = [[W * 3 + 16 - q2[0], legT / 2 - q2[1], -q2[2]], -rx, 0, 90];
        }
        M.L.photo = { w: p.photoW - 0.4, h: p.photoH - 0.4, y: p.pocket - 0.2, rx: rx, up: up, k: k, hw: hw + seat - 0.4, hh: hh + seat - 0.4 };
        return M;
      }
//#page
      // -----------------------------------------------------------------------
      // The page: a picture in the frame, only for show. Tap to change it.
      // -----------------------------------------------------------------------
      var shot = 0;
      function snap() { shot = (shot + 1) % 4; Stage.burst(['spark'], 'frame', 8); Stage.knock([880, 660]); return true; }
      function paintPhoto(w, h, i) { // four little scenes
        var c = document.createElement('canvas'), x = c.getContext('2d'), s = 640 / Math.max(w, h), W = c.width = Math.round(w * s), H = c.height = Math.round(h * s), u = Math.min(W, H) / 100, j;
        function sky(a, b) { var g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, W, H); }
        function oval(cx, cy, rx, ry, f) { x.fillStyle = f; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, TAU); x.fill(); }
        function hill(y, a, f, p) { x.fillStyle = f; x.beginPath(); x.moveTo(0, H); for (var q = 0; q <= 40; q++) x.lineTo(W * q / 40, y + a * Math.sin(q / 40 * 5 + p)); x.lineTo(W, H); x.fill(); }
        var X = W / 2, Y = H / 2;
        if (i === 0) { // a cat in a garden
          sky('#bfe3ee', '#fdf0d0'); oval(W * 0.8, H * 0.18, 9 * u, 9 * u, '#ffd76a'); hill(H * 0.62, 4 * u, '#9cc08a', 0); hill(H * 0.76, 3 * u, '#7aa86c', 2);
          var b = Y + 26 * u; oval(X, b, 21 * u, 25 * u, '#f0a35e'); oval(X, b + 6 * u, 12 * u, 17 * u, '#fff1dc'); x.fillStyle = '#f0a35e'; [-1, 1].forEach(function (q) { x.beginPath(); x.moveTo(X + q * 5 * u, b - 40 * u); x.lineTo(X + q * 21 * u, b - 52 * u); x.lineTo(X + q * 22 * u, b - 28 * u); x.fill(); }); oval(X, b - 27 * u, 23 * u, 19 * u, '#f0a35e'); oval(X, b - 20 * u, 11 * u, 8 * u, '#fff1dc');
          [-1, 1].forEach(function (q) { oval(X + q * 9.5 * u, b - 29 * u, 3.6 * u, 4.4 * u, '#3a2c28'); oval(X + q * 10.6 * u, b - 30.6 * u, 1.2 * u, 1.4 * u, '#fff'); oval(X + q * 16 * u, b - 21 * u, 3.4 * u, 2.2 * u, '#f7b9a0'); }); oval(X, b - 23 * u, 2 * u, 1.4 * u, '#c9605a');
        } else if (i === 1) { sky('#f8b58c', '#fde2b4'); oval(W * 0.5, H * 0.46, 15 * u, 15 * u, '#fff1c0'); hill(H * 0.58, 7 * u, '#b98aa8', 1); hill(H * 0.7, 6 * u, '#7f6a9c', 3); hill(H * 0.84, 4 * u, '#4b4a78', 0); }
        else if (i === 2) { sky('#8fd0e8', '#d8f2f2'); x.fillStyle = '#3f97b5'; x.fillRect(0, H * 0.62, W, H); hill(H * 0.86, 3 * u, '#f3dca6', 1); x.fillStyle = '#8a5a3a'; x.beginPath(); x.moveTo(X - 24 * u, H * 0.63); x.lineTo(X + 24 * u, H * 0.63); x.lineTo(X + 16 * u, H * 0.63 + 9 * u); x.lineTo(X - 16 * u, H * 0.63 + 9 * u); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(X, H * 0.61); x.lineTo(X, H * 0.61 - 42 * u); x.lineTo(X + 23 * u, H * 0.61); x.fill(); x.fillStyle = '#e8705c'; x.beginPath(); x.moveTo(X - 2 * u, H * 0.61); x.lineTo(X - 2 * u, H * 0.61 - 34 * u); x.lineTo(X - 18 * u, H * 0.61); x.fill(); }
        else { sky('#fbe3dc', '#fff6ea'); for (j = 0; j < 7; j++) { var a = j * 2.4, q = (j ? 20 + 3 * j : 0) * u, fx = X + Math.cos(a) * q, fy = Y + Math.sin(a) * q; for (var e = 0; e < 7; e++) oval(fx + Math.cos(e / 7 * TAU) * 6 * u, fy + Math.sin(e / 7 * TAU) * 6 * u, 4.6 * u, 4.6 * u, ['#e87c86', '#f2b35a', '#9a7bc0'][j % 3]); oval(fx, fy, 4 * u, 4 * u, '#fff1c0'); } }
        return c;
      }
      function photo(B, t, dt, rig) {
        var L = rig.L.photo, G = showOnly(['photo', shot, L.w, L.h, L.k, L.hw].join(), function (G, T) {
          var s = new T.Shape(), a = L.w / 2, b = L.h / 2, i;
          if (L.k === 4) for (i = 0; i <= 64; i++) s[i ? 'lineTo' : 'moveTo'](L.hw * Math.cos(i / 64 * TAU), L.hh * Math.sin(i / 64 * TAU));
          else if (L.k === 5) { var r = Math.min(a, b * 1.3); s.moveTo(-a, -b); s.lineTo(a, -b); for (i = 0; i <= 32; i++) s.lineTo(L.hw * Math.cos(i / 32 * Math.PI), b - r + r * Math.sin(i / 32 * Math.PI)); }
          else { s.moveTo(-a, -b); s.lineTo(a, -b); s.lineTo(a, b); s.lineTo(-a, b); }
          var g = new T.ShapeGeometry(s, 8), q = g.attributes.position, uv = g.attributes.uv; for (i = 0; i < q.count; i++) uv.setXY(i, q.getX(i) / L.w + 0.5, q.getY(i) / L.h + 0.5);
          var tx = new T.CanvasTexture(paintPhoto(L.w, L.h, shot)); if (T.sRGBEncoding) tx.encoding = T.sRGBEncoding;
          G.add(new T.Mesh(g, new T.MeshStandardMaterial({ map: tx, roughness: 0.6 })));
        });
        G.visible = true; G.matrixAutoUpdate = false;
        var T = Stage.env().THREE, m = new T.Matrix4().makeRotationX((L.rx - 90) * TAU / 360), a = L.rx * TAU / 360; m.setPosition(rig.off[0], L.up + L.y * Math.cos(a) + rig.off[1], L.y * Math.sin(a) + rig.off[2]);
        if (B.frame) m.premultiply(B.frame); G.matrix.copy(m);
        return false;
      }
      var BASE = { shape: 0, photoW: 102, photoH: 152, lip: 3, pocket: 4.5, corner: 14, border: 18, depth: 14, edge: 0, edgeSize: 60, mould: 6, relief: 100, trim: 1, motif: 0, motifSize: 100, spread: 0, back: 0, lean: 14, loopR: 6, fit: 0.3, words: '', cFrame: -1, cTrim: -1, cMotif: -1, cBack: -1 };
      function look(label, v) { return { label: label, values: Object.assign({}, BASE, v) }; }
      function withMotif(p) { return p.motif > 0; }
      window.MM_GENERATOR = wordsBox(tabletopPage({
        build: buildFrame, code: 'MM-060', category: 'HOME // FRAMES', title: 'Photo Frame Maker', fileName: 'Photo_Frame', minFrame: 150, tilt: 8, view: [20, 12], table: 1.3, plate: true, jump: 0.4, openGroups: ['Photo'], hint: 'Tap the frame to change the picture', idle: ['swell'], confetti: ['heart', 'star', 'spark'],
        partNames: { frame: 'Frame', trim0: 'Line', trim1: 'Second line', motifs: 'Decorations', words: 'Words', loop: 'Hanging loop', back: 'Back plate', fin: 'Stand' },
        parameters: [
          slider('Photo', 'photoW', 'Photo width', ' mm', 50, 220, 1, 102), slider('Photo', 'photoH', 'Photo height', ' mm', 50, 260, 1, 152), slider('Photo', 'lip', 'Overlap on the photo edge', ' mm', 2, 6, 0.5, 3), slider('Photo', 'pocket', 'Pocket for the photo, glass and back plate', ' mm', 3, 8, 0.5, 4.5),
          choice('Frame', 'shape', 'Shape', SHAPES), choice('Frame', 'mould', 'Moulding', MOULDS, 6), choice('Frame', 'edge', 'Outer edge', RIMS2), slider('Frame', 'border', 'Border width', ' mm', 10, 50, 1, 18), slider('Frame', 'depth', 'Frame depth', ' mm', 9, 30, 1, 14), slider('Frame', 'relief', 'Strength of the moulding', '%', 20, 100, 5, 100, { showIf: function (p) { return p.mould > 0; } }), slider('Frame', 'corner', 'Corner size', ' mm', 4, 40, 1, 14, { showIf: function (p) { return p.shape > 0 && p.shape < 4; } }), slider('Frame', 'edgeSize', 'Depth of the outer edge pattern', '%', 10, 100, 5, 60, { showIf: function (p) { return p.edge > 0; } }),
          choice('Decorations', 'trim', 'Coloured lines', TRIMS, 1), choice('Decorations', 'motif', 'Decorations', MOTIFS), choice('Decorations', 'spread', 'Where', SPREADS, 0, { showIf: withMotif }), slider('Decorations', 'motifSize', 'Decoration size', '%', 50, 130, 5, 100, { showIf: withMotif }),
          choice('Back', 'back', 'Back', BACKS), slider('Back', 'lean', 'Leans back by', '°', 6, 25, 1, 14, { showIf: function (p) { return p.back === 0; } }), slider('Back', 'loopR', 'Loop size', ' mm', 3, 12, 0.5, 6, { showIf: function (p) { return p.back === 1; } }), slider('Back', 'fit', 'Fit clearance', ' mm', 0.1, 0.8, 0.05, 0.3)
        ],
        looks: [
          look('Classic oak', {}), look('Sweethearts', { shape: 1, mould: 3, motif: 1, trim: 0, cFrame: C.blush, cMotif: C.poppy, words: 'LOVE' }), look('Royal rope', { mould: 9, trim: 3, border: 20, cFrame: C.navy, cTrim: C.brass }), look('Starry night', { shape: 2, mould: 1, motif: 2, spread: 1, motifSize: 70, trim: 1, cFrame: C.navy, cMotif: C.honey, cTrim: C.sky }),
          look('Pearl oval', { shape: 4, mould: 10, trim: 3, cFrame: C.porcelain, cTrim: C.brass }), look('Garden arch', { shape: 5, mould: 0, motif: 3, spread: 1, trim: 1, cFrame: C.fern, cMotif: C.honey, cTrim: C.linen, depth: 11 }), look('Cookie edge', { shape: 0, edge: 1, mould: 3, trim: 1, cFrame: C.honey, cTrim: C.porcelain }), look('Beach hut', { mould: 13, border: 22, trim: 0, motif: 5, cFrame: C.sky, cMotif: C.porcelain }),
          look('Movie ticket', { shape: 3, corner: 12, mould: 0, trim: 2, depth: 11, cFrame: C.poppy, cTrim: C.honey, words: 'ADMIT ONE', cMotif: C.porcelain, border: 20 }), look('Art deco', { shape: 2, mould: 5, corner: 20, trim: 2, cFrame: C.charcoal, cTrim: C.brass }), look('Woven basket', { shape: 1, mould: 11, trim: 0, border: 22, cFrame: C.oak, motif: 8, cMotif: C.terracotta }), look('Paw prints', { shape: 1, corner: 22, mould: 0, depth: 11, motif: 7, spread: 1, trim: 1, words: 'GOOD DOG', cFrame: C.teal, cMotif: C.porcelain, cTrim: C.honey }),
          look('Quilted plum', { mould: 14, trim: 3, shape: 1, cFrame: C.plum, cTrim: C.blush }), look('Mid-century', { mould: 4, trim: 2, border: 24, cFrame: C.walnut, cTrim: C.teal }), look('Hammered copper', { mould: 12, trim: 1, cFrame: C.copper, cTrim: C.charcoal }), look('Little square', { photoW: 76, photoH: 76, edge: 2, border: 20, mould: 7, trim: 4, cFrame: C.sage, cTrim: C.porcelain })
        ],
        cats: [
          { key: 'mould', label: 'Moulding', items: MOULDS, with: { photoW: 50, photoH: 50, border: 22, trim: 0, back: 1 }, only: /^(frame|loop)$/, view: [28, 26] }, { key: 'shape', label: 'Shape', items: SHAPES, with: { mould: 1, trim: 1, corner: 20 } }, { key: 'edge', label: 'Outer edge', items: RIMS2, with: { photoW: 76, photoH: 76, mould: 3, border: 22 } },
          { key: 'motif', label: 'Decorations', items: MOTIFS, with: { photoW: 60, photoH: 60, border: 24, mould: 0, trim: 0 }, view: [0, 6] }, { key: 'spread', label: 'Where', items: SPREADS, show: withMotif, with: { motif: 2, mould: 0, trim: 0 } }, { key: 'trim', label: 'Coloured lines', items: TRIMS, with: { photoW: 76, photoH: 76, mould: 3, border: 22, cTrim: C.poppy } }, { key: 'back', label: 'Back', items: BACKS, with: { cBack: C.sage }, view: [150, 14] }
        ],
        paints: [['Frame', 'cFrame'], ['Lines', 'cTrim'], ['Decorations and words', 'cMotif'], ['Back and stand', 'cBack']], own: function (p, k) { return { cFrame: C.oak, cTrim: C.brass, cMotif: C.poppy, cBack: C.linen }[k]; },
        react: { shape: ['pop', null, ['heart']], mould: ['swell', /frame/, ['spark']], motif: ['wobble', /frame/, ['star']], trim: ['swell', /frame/], back: ['hop'] },
        tap: snap, tick: photo,
        surprise: function (v) { return { motif: Math.random() < 0.4 ? 0 : 1 + Math.floor(Math.random() * 9), edge: Math.random() < 0.6 ? 0 : v.edge, back: 0, corner: 8 + Math.floor(Math.random() * 20) }; }
      }), { key: 'words', label: 'Words on the frame', max: 16, placeholder: 'For example: SUMMER', note: 'They go on the bottom border and shrink to fit.' });
