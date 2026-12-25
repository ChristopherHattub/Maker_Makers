      var WOODS = [['#c98a45', '#7a4b26', '#8c5a33', '#fdf1d6'], ['#e8b04a', '#b5472a', '#a8673a', '#fdf1d6'], ['#e8ecf5', '#7cc7f5', '#b8bec9', '#ffffff'], ['#ffd23f', '#c79a1e', '#e0b23a', '#ffffff'], ['#8fbf5a', '#4f7a35', '#6b4226', '#fdf1d6']];
      var PAINTS = { cNut: /^nuts$/, cCap: /^caps$/, cCone: /^pinecones$/ };
      //#sculpts acorn-cap pinecone leaf-oak leaf-holly mushroom robin bow hat-santa fur-ball hat-fur hat-top
      function buildAcorns(p, draft) {
        var C = WOODS[p.scheme], items = [], i, x = 0;
        for (i = 0; i < Math.max(p.acorns, p.cones); i++) { if (i < p.acorns) items.push(['a', i]); if (i < p.cones) items.push(['c', i]); }
        if (!items.length) items.push(['a', 0]);
        var big = { a: 14.5 * p.acornW / 100, c: 16 * p.coneW / 100 }, total = 0, scale = [1, 0.82, 0.92];
        if (p.friend) items.push(['f', 0]); big.f = p.friend === 1 ? 11 : 10; items.forEach(function (q) { q.r = big[q[0]] * scale[q[1] % 3]; total += q.r * 2 + p.gap; });
        x = -(total - p.gap) / 2;
        var F = new Fig(p, draft, [-total / 2 - 14, total / 2 + 14, 0, 104, -28, 30], 0.55);
        items.forEach(function (q) { q.x = x + q.r; x += q.r * 2 + p.gap; if (q[0] === 'a') acorn(q); else if (q[0] === 'c') cone(q); else friend(q); });
        function loop(c) { if (p.loop) F.add('loops', function (a, b, d) { var r = Math.hypot(a - c[0], b - c[1] - 3.6) - 3.9; return Math.hypot(r, d - c[2]) - 1.35; }, C[1], { fine: 0.4 }); }
        function acorn(q) {
          var r = q.r, h = r * 1.72 * p.acornH / 100, foot = r * 0.42, cy = h * 0.92, capR = r * 1.1, id = 'acorn' + q[1], cx = q.x;
          function at(f) { return function (a, b, c) { return f(a - cx, b, c); }; }
          // The nut stands on a small flat tip; a smile on the front if wanted
          F.on(id).add('nuts', at(lathe([[0, -1], [foot * 0.7, -0.9], [foot * 1.1, 0.4], [r * 0.82, h * 0.27], [r * 0.99, h * 0.55], [r, cy], [r * 0.8, cy + r * 0.3], [0, cy + r * 0.4]], true)), C[0]);
          if (p.face) faceOn(F, p.face, cx, cy * 0.62, r);
          var dome = lathe([[0, cy - 1], [r * 0.92, cy - 1.2], [capR, cy + 1.6], [capR * 0.98, cy + 4], [capR * 0.86, cy + r * 0.5], [capR * 0.55, cy + r * 0.78], [capR * 0.25, cy + r * 0.92], [0, cy + r * 0.95]], false), rows = p.caps;
          F.on(id + 'cap').add('caps', at(function (a, b, c) {
            var d = dome(a, b, c) - 0.6; if (d > 3 || d < -4) return d;
            var t = Math.atan2(a, c), up = (b - cy) / (r * 0.9) * rows, rr = Math.hypot(a, c), n = 18;
            if (p.capStyle === 3) return d;
            if (p.capStyle === 1) return d - 0.5 * Math.sin(b * 3.4);                                                       // knitted rings
            if (p.capStyle === 2) return d + 0.2;
            var u = t / TAU * n + (Math.floor(up) % 2) * 0.5; u -= Math.round(u); up -= Math.floor(up) + 0.5;                // overlapping scales
            return d + 0.9 * clamp(Math.hypot(u * 1.7, up * 1.5) - 0.45, 0, 0.6) * clamp(rr / 5, 0, 1);
          }), C[1], { fine: 0.45 });
          if (!p.hat) F.on('stem' + id).add('stems', path([[cx, cy + r * 0.7, 0, 2.3], [cx, cy + r * 1.12, 0, 1.7], [cx + 1.1, cy + r * 1.42, 0, 1.9]]), C[1], { fine: 0.45 });
          if (!p.hat) loop([cx + (p.loop ? 0.6 : 0), cy + r * 1.42, 0]);
          if (p.leaf && !p.hat) F.add('leaves', any([-1, 1].map(function (s) { return model('leaf-oak', [cx + s * 1, cy + r * 0.86, 1.6], 0.52 * r / 14, s * -52, -34); })), p.scheme === 1 ? '#e0902a' : '#5fae4a', { fine: 0.4, reach: 0.8, drop: 4 });
          if (p.hat) hatOn(F.on('hat' + id), [0, 'santa', 'party', 'top', 'beanie'][p.hat], function (f) { return put(f, [cx, cy + r * 0.62, 0], 0, r / 12.5); }, []);
          if (p.bow) F.on(id).add('bow', model('bow', [cx, cy - r * 0.02, r * 0.98], 0.62 * r / 14, 0, 0), '#d7263d', { fine: 0.4, reach: 0.8, drop: 6 });
        }
        function cone(q) {
          var r = q.r, h = r * 2.35 * p.coneH / 100, id = 'cone' + q[1], cx = q.x;
          function tipR(y) { var t = clamp((y - 2.5) / 31, 0, 1); return 10.6 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.3 + 0.68 * t)), 0.8) * (1.06 - 0.2 * t) + 2.4 * (1 - 0.45 * t); } // how far out the snow starts
          var made = model('pinecone', [cx, 0, 0], [r / 14, h / 37, r / 14]);
          F.on(id).add('pinecones', made, C[2], { fine: 0.45, reach: 0.8, foot: 1 });
          if (p.frost) { var tipAt = function (x, y, z) { var d = made(x, y, z); return d > 3 || d < -3 ? Math.abs(d) : Math.max(d - 0.3, -d - 0.8, tipR(y / h * 37) * r / 14 - Math.hypot(x - cx, z)); }; F.add('frost', tipAt, C[3], { fine: 0.45, reach: 0.8, drop: 2 }); }
          if (p.loop) loop([cx, h + 1, 0]);
        }
        function friend(q) {
          if (p.friend === 1) { F.on('mushroom').add('mushroom', put(blend('mushroom'), [q.x, 0, 0], 0, 1.05), '#fdf1d6', { foot: 1, reach: 0.9 }); faceOn(F, p.face || 1, q.x, 5.8, 6.4); F.add('mushroomCap', function (x, y, z) { var d = blend('mushroom')((x - q.x) / 1.05, y / 1.05, z / 1.05); return Math.max(d - 0.35, -d - 1.2, 8.9 - y); }, C[1] === '#7a4b26' ? '#d7263d' : C[1], { fine: 0.45 }); F.add('mushroomDots', function (x, y, z) { var X = (x - q.x) / 1.05, Y = y / 1.05, Z = z / 1.05, d = blend('mushroom')(X, Y, Z), a = BIG; if (Y < 9.6 || d > 3) return 3; [[0, 1, 0.12], [0.62, 0.7, 0.4], [-0.66, 0.66, 0.36], [0.05, 0.42, 1], [-0.5, 0.6, -0.6], [0.55, 0.6, -0.6], [0.95, 0.24, 0.5], [-0.98, 0.2, 0.3]].forEach(function (s, i) { a = Math.min(a, Math.hypot(X - s[0] * 9.4, Y - 9.6 - s[1] * 8, Z - s[2] * 9.2) - 2 - (i % 3) * 0.35); }); return Math.max(a, d - 0.85, -d - 1); }, '#ffffff', { fine: 0.4 }); }
          if (p.friend === 2) robinAt(F, [q.x, 0.4, 0], 1.25, -18, true);
        }
        F.on(items[0][0] === 'a' ? 'acorn0' : items[0][0] === 'c' ? 'cone0' : p.friend === 1 ? 'mushroom' : 'robin'); stickOn(F, p, any(Object.keys(F.R.bones).filter(function (b) { return /^(acorn\d(cap)?|cone\d|mushroom|robin)$/.test(b); }).map(function (b) { return F.R.bones[b].at; })));
        return F.done();
      }
      //#page
      holidayPage({
        code: 'MM-021', category: 'FALL // FOREST', title: 'Acorn & Pinecone Set', fileName: 'Acorn_Pinecone', minFrame: 90,
        partNames: { nuts: 'Acorns', caps: 'Acorn caps', stems: 'Stems', leaves: 'Leaves', pinecones: 'Pinecones', frost: 'Frosted tips', loops: 'Hanging loops', bow: 'Bow', hat: 'Hat', hatBrim: 'Hat brim', hatBand: 'Hat band', hatPom: 'Hat trim', mushroom: 'Mushroom', mushroomCap: 'Mushroom cap', mushroomDots: 'Mushroom dots', robin: 'Robin', robinBelly: 'Robin belly', robinEyes: 'Robin eyes', robinBeak: 'Robin beak', eyes: 'Eyes', shine: 'Eye sparkle', mouth: 'Smile', blush: 'Cheeks' },
        styles: { view: [16, 10], hint: 'Pick the woodland friends, faces and hats', cats: [{ key: 'scheme', label: 'Colors' }, { key: 'friend', label: 'A friend' }, { key: 'hat', label: 'Hats' }, { key: 'bow', label: 'Bow' }, { key: 'face', label: 'Faces', view: [10, 8] }, { key: 'capStyle', label: 'Caps' }, { key: 'frost', label: 'Frost' }] },
        paints: [['Acorns', 'cNut'], ['Caps', 'cCap'], ['Pinecones', 'cCone']],
        stickers: { on: /./, sizes: [4, 16, 7], shapes: [['heart', 'Heart'], ['star', 'Star'], ['flower', 'Flower'], ['dot', 'Dot']] },
        tap: function () { Stage.knock([523, 659, 587, 784]); Stage.burst(['leaf', 'star'], undefined, 9); return false; },
        parameters: [
          num('Set', 'acorns', 'Acorns', 0, 3, 2, ''), num('Set', 'cones', 'Pinecones', 0, 3, 1, ''), num('Set', 'gap', 'Space between', 2, 20, 6, ' mm'), opt('Set', 'scheme', 'Colors', ['Forest', 'Autumn', 'Winter', 'Gold', 'Green acorns'], 0), opt('Set', 'loop', 'Hanging loop', ['Off', 'On'], 0), sizeParam(),
          opt('Acorn', 'face', 'Face', ['None', 'Sparkly eyes', 'Happy eyes', 'Sleepy eyes'], 1), opt('Acorn', 'hat', 'Hat', ['None', 'Santa hat', 'Party hat', 'Top hat', 'Knit beanie'], 0), opt('Acorn', 'bow', 'Bow', ['Off', 'On'], 0), opt('Set', 'friend', 'A friend', ['Nobody', 'Mushroom', 'Robin'], 0), opt('Acorn', 'capStyle', 'Cap', ['Scales', 'Knitted', 'Smooth'], 0), num('Acorn', 'caps', 'Scale rows', 3, 7, 5, ''), num('Acorn', 'acornH', 'Acorn height', 80, 140, 100), num('Acorn', 'acornW', 'Acorn width', 70, 130, 100), opt('Acorn', 'leaf', 'Leaves', ['Off', 'On'], 1),
          num('Pinecone', 'coneH', 'Pinecone height', 75, 140, 100), num('Pinecone', 'coneW', 'Pinecone width', 70, 140, 110), opt('Pinecone', 'frost', 'Frosted tips', ['Off', 'On'], 0)
        ],
        presets: [['Forest trio', {}], ['Acorn family', { acorns: 3, cones: 0, face: 2 }], ['Frosty pinecones', { acorns: 0, cones: 3, scheme: 2, frost: 1 }], ['Tree ornaments', { acorns: 1, cones: 1, loop: 1, face: 0, frost: 1 }], ['Knitted caps', { capStyle: 1, scheme: 1, cones: 0 }], ['Golden table set', { scheme: 3, face: 0, acorns: 2, cones: 2 }], ['Woodland friends', { acorns: 1, cones: 1, friend: 1, face: 2 }], ['Robin in the oak', { friend: 2, cones: 0, scheme: 1 }], ['Christmas acorns', { acorns: 3, cones: 1, hat: 1, scheme: 0, frost: 1, size: 85 }], ['Acorn ball', { acorns: 2, cones: 0, hat: 3, bow: 1, face: 2 }], ['One big pinecone', { acorns: 0, cones: 1, size: 150 }]]
      }, buildAcorns);
