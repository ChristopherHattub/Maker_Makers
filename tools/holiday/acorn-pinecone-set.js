      var WOODS = [['#c98a45', '#7a4b26', '#8c5a33', '#fdf1d6'], ['#e8b04a', '#b5472a', '#a8673a', '#fdf1d6'], ['#e8ecf5', '#7cc7f5', '#b8bec9', '#ffffff'], ['#ffd23f', '#c79a1e', '#e0b23a', '#ffffff'], ['#8fbf5a', '#4f7a35', '#6b4226', '#fdf1d6']];
      function buildAcorns(p, draft) {
        var C = WOODS[p.scheme], items = [], i, x = 0;
        for (i = 0; i < Math.max(p.acorns, p.cones); i++) { if (i < p.acorns) items.push(['a', i]); if (i < p.cones) items.push(['c', i]); }
        if (!items.length) items.push(['a', 0]);
        var big = { a: 14.5 * p.acornW / 100, c: 16 * p.coneW / 100 }, total = 0, scale = [1, 0.82, 0.92];
        items.forEach(function (q) { q.r = big[q[0]] * scale[q[1] % 3]; total += q.r * 2 + p.gap; });
        x = -(total - p.gap) / 2;
        var F = new Fig(p, draft, [-total / 2 - 14, total / 2 + 14, 0, 90, -24, 26], 0.55);
        items.forEach(function (q) { q.x = x + q.r; x += q.r * 2 + p.gap; if (q[0] === 'a') acorn(q); else cone(q); });
        function loop(c) { if (p.loop) F.add('loops', function (a, b, d) { var r = Math.hypot(a - c[0], b - c[1] - 3.6) - 3.9; return Math.hypot(r, d - c[2]) - 1.35; }, C[1], { fine: 0.4 }); }
        function acorn(q) {
          var r = q.r, h = r * 1.72 * p.acornH / 100, foot = r * 0.42, cy = h * 0.92, capR = r * 1.1, id = 'acorn' + q[1], cx = q.x;
          function at(f) { return function (a, b, c) { return f(a - cx, b, c); }; }
          // The nut stands on a small flat tip; a smile on the front if wanted
          F.on(id).add('nuts', at(lathe([[0, -1], [foot * 0.7, -0.9], [foot * 1.1, 0.4], [r * 0.82, h * 0.27], [r * 0.99, h * 0.55], [r, cy], [r * 0.8, cy + r * 0.3], [0, cy + r * 0.4]], true)), C[0]);
          if (p.face) face(id, cx, cy * 0.62, r);
          var dome = lathe([[0, cy - 1], [r * 0.92, cy - 1.2], [capR, cy + 1.6], [capR * 0.98, cy + 4], [capR * 0.86, cy + r * 0.5], [capR * 0.55, cy + r * 0.78], [capR * 0.25, cy + r * 0.92], [0, cy + r * 0.95]], false), rows = p.caps;
          F.on(id + 'cap').add('caps', at(function (a, b, c) {
            var d = dome(a, b, c) - 0.6; if (d > 3 || d < -4) return d;
            var t = Math.atan2(a, c), up = (b - cy) / (r * 0.9) * rows, rr = Math.hypot(a, c), n = 18;
            if (p.capStyle === 1) return d - 0.5 * Math.sin(b * 3.4);                                                       // knitted rings
            if (p.capStyle === 2) return d + 0.2;
            var u = t / TAU * n + (Math.floor(up) % 2) * 0.5; u -= Math.round(u); up -= Math.floor(up) + 0.5;                // overlapping scales
            return d + 0.9 * clamp(Math.hypot(u * 1.7, up * 1.5) - 0.45, 0, 0.6) * clamp(rr / 5, 0, 1);
          }), C[1], { fine: 0.45 });
          F.on('stem' + id).add('stems', path([[cx, cy + r * 0.7, 0, 2.3], [cx, cy + r * 1.12, 0, 1.7], [cx + 1.1, cy + r * 1.42, 0, 1.9]]), C[1], { fine: 0.45 });
          loop([cx + (p.loop ? 0.6 : 0), cy + r * 1.42, 0]);
          if (p.leaf) F.add('leaves', any([-1, 1].map(function (s) { return put(function (a, b, c) { var w = ell([5.4, 0, 0], [5.8, 1, 2.8])(a, b, c); return w - 0.35 * Math.cos(a * 1.9); }, [cx, cy + r * 0.92, 0.4], s > 0 ? 40 : 140, 1, 0, 0); })), '#5fae4a', { fine: 0.4 });
        }
        function cone(q) {
          var r = q.r, h = r * 2.35 * p.coneH / 100, id = 'cone' + q[1], cx = q.x, n = p.scales, rowsN = Math.round(h / (5.6 * r / 16));
          function rad(t) { return r * Math.pow(Math.sin(Math.PI * clamp(0.16 + 0.82 * t, 0, 1)), 0.62) * (1.06 - 0.36 * t); }
          var core = lathe((function () { var l = [[0, 0]]; for (var i = 0; i <= 16; i++) l.push([rad(i / 16) * 0.74, h * i / 16]); l.push([0, h + 1.5]); return l; })());
          // Scales: rounded shingles pointing up and out, each row turned half a step
          var tips = [];
          for (var k = 0; k < rowsN; k++) { var t = k / (rowsN - 1); tips.push([h * (0.05 + 0.9 * t), rad(t), (k % 2) * 0.5]); }
          function shingles(grow, tip) { return function (a, b, c) {
            a -= cx; var d = tip ? BIG : core(a, b, c), th = Math.atan2(a, c) / TAU * n, rr = Math.hypot(a, c);
            if (rr > r * 1.4) return rr - r * 1.25;
            for (var k = 0; k < rowsN; k++) {
              var T = tips[k]; if (Math.abs(b - T[0]) > 8) continue;
              var u = th - T[2]; u = (u - Math.round(u)) * TAU / n * Math.max(rr, 2), w = Math.PI / n * T[1] * 0.94;
              var out = rr - T[1] * 0.93, up = b - T[0] - 0.8 * (rr - T[1] * 0.6), e = Math.hypot(u / w, Math.max(out + w * 0.75, 0) / (w * 1.02)) - 1;
              var s = Math.max(e * w * 0.7, Math.abs(up) * 0.8 - 1.2 * r / 16 - 0.3, tip ? T[1] * 0.93 - rr - 1.1 : -9) - grow;
              if (s < d) d = s;
            }
            return d * 0.85;
          }; }
          var w = 0;
          F.on(id).add('pinecones', shingles(0), C[2], { fine: 0.45 });
          if (p.frost) F.add('frost', shingles(0.35, true), C[3], { fine: 0.45 });
          if (p.loop) loop([cx, h + 1, 0]);
        }
        function face(id, cx, y, r) {
          F.on(id); function pt(f, a, b, t) { return F.lay(f, cx + a, b, t); }
          var e = r * 0.17, dark = '#33241a', g = p.face;
          F.add('eyes', any([-1, 1].map(function (s) { return g === 2 ? pt(path([[-e, -e * 0.3, 0, 0.6], [0, e * 0.5, 0, 0.6], [e, -e * 0.3, 0, 0.6]]), s * r * 0.36, y) : pt(ell([0, 0, 0], [e * 0.85, e, e * 0.5]), s * r * 0.36, y); })), dark, { fine: 0.3 });
          if (g === 1) F.add('shine', any([-1, 1].map(function (s) { return pt(ball([0, 0, e * 0.32], e * 0.34), s * r * 0.36 - e * 0.25, y + e * 0.36); })), '#ffffff', { fine: 0.25 });
          F.smile(cx, y - r * 0.2, r * 0.17, r * 0.1, 0.65, dark);
          F.add('blush', any([-1, 1].map(function (s) { return pt(ell([0, 0, 0], [e * 0.8, e * 0.55, 0.7]), s * r * 0.58, y - r * 0.2); })), '#f0907c', { fine: 0.3 });
        }
        return F.done();
      }
      //#page
      holidayPage({
        code: 'MM-021', category: 'FALL // FOREST', title: 'Acorn & Pinecone Set', fileName: 'Acorn_Pinecone', minFrame: 90,
        partNames: { nuts: 'Acorns', caps: 'Acorn caps', stems: 'Stems', leaves: 'Leaves', pinecones: 'Pinecones', frost: 'Frosted tips', loops: 'Hanging loops', eyes: 'Eyes', shine: 'Eye sparkle', mouth: 'Smile', blush: 'Cheeks' },
        styles: { cats: [{ key: 'scheme', label: 'Colors' }, { key: 'face', label: 'Faces', view: [10, 8] }, { key: 'capStyle', label: 'Caps' }, { key: 'frost', label: 'Frost' }] },
        parameters: [
          num('Set', 'acorns', 'Acorns', 0, 3, 2, ''), num('Set', 'cones', 'Pinecones', 0, 3, 1, ''), num('Set', 'gap', 'Space between', 2, 20, 6, ' mm'), opt('Set', 'scheme', 'Colors', ['Forest', 'Autumn', 'Winter', 'Gold', 'Green acorns'], 0), opt('Set', 'loop', 'Hanging loop', ['Off', 'On'], 0), sizeParam(),
          opt('Acorn', 'face', 'Face', ['None', 'Sparkly eyes', 'Happy eyes'], 1), opt('Acorn', 'capStyle', 'Cap', ['Scales', 'Knitted', 'Smooth'], 0), num('Acorn', 'caps', 'Scale rows', 3, 7, 5, ''), num('Acorn', 'acornH', 'Acorn height', 80, 140, 100), num('Acorn', 'acornW', 'Acorn width', 70, 130, 100), opt('Acorn', 'leaf', 'Leaves', ['Off', 'On'], 1),
          num('Pinecone', 'coneH', 'Pinecone height', 75, 140, 100), num('Pinecone', 'coneW', 'Pinecone width', 70, 140, 110), num('Pinecone', 'scales', 'Scales around', 6, 13, 9, ''), opt('Pinecone', 'frost', 'Frosted tips', ['Off', 'On'], 0)
        ],
        presets: [['Forest trio', {}], ['Acorn family', { acorns: 3, cones: 0, face: 2 }], ['Frosty pinecones', { acorns: 0, cones: 3, scheme: 2, frost: 1 }], ['Tree ornaments', { acorns: 1, cones: 1, loop: 1, face: 0, frost: 1 }], ['Knitted caps', { capStyle: 1, scheme: 1, cones: 0 }], ['Golden table set', { scheme: 3, face: 0, acorns: 2, cones: 2 }], ['One big pinecone', { acorns: 0, cones: 1, size: 150, scales: 11 }]]
      }, buildAcorns);
