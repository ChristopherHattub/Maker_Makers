      var SPARKS = [['#d7263d', '#ffffff', '#2f5bd8', '#ffc93f'], ['#ffc93f', '#ff9a2e', '#ff5a7f', '#ffffff'], ['#b79cf0', '#7cc7f5', '#ff8fc0', '#ffe27a'], ['#3f9b4e', '#ffc93f', '#8fd86a', '#ffffff'], ['#ffc93f', '#ffffff', '#b8bec9', '#ffc93f'], ['#ff5a7f', '#ff9a2e', '#ffd23f', '#7cc7f5'], ['#ff8fc0', '#8fe0c0', '#ffd23f', '#ffffff']];
      var PAINTS = { cTrails: /^trails/, cSparks: /^sparks/, cHub: /^hub/, cEmblem: /^emblem/ };
      //#sculpts eagle-wings eagle-body eagle-head hook-beak rocket-body rocket-trim popsicle torch flame hat-top star-puffy
      function buildBurst(p, F) {
        var C = SPARKS[p.scheme], R = p.radius, n = p.spokes, t = p.thick, B = [-R - 16, -R - 16 - (p.stick ? p.stickLen : 0), R + 16, R + 18], w = p.width / 2, i, k, layers = p.rings, curl = p.curl / 100 * 0.9;
        function at(a, r) { a += curl * r / R; return [Math.sin(a) * r, Math.cos(a) * r]; }
        function tip(kind, s) { return kind === 0 ? disc2(s * 0.72) : kind === 1 ? off2(star2(5, s, s * 0.46), 0.2) : kind === 2 ? star2(4, s * 1.25, s * 0.42) : kind === 3 ? move2(heart2(s * 0.95), 0, 0) : function (x, y) { return Math.max(Math.hypot(x, y + s * 0.2) - s * 0.62, -99) ; }; }
        // Each ring of sparks is turned a little, so the trails of one pass between the sparks of the next
        for (k = 0; k < layers; k++) {
          var r1 = R * [1, 0.74, 0.5][k], trails = [], tips = [], cores = [], col = C[k % 3], h = t + (k === 0 ? 0 : k * 0.9), s = p.tipR * [1, 0.86, 0.72][k], spark = p.tip < 5 ? baked(tip(p.tip, s), -s * 1.6, -s * 1.6, s * 1.6, s * 1.6, s / 40) : null;
          for (i = 0; i < n; i++) {
            var a = (i + (k % 2) / 2) / n * TAU, len = k === 0 && p.alt && i % 2 ? r1 * 0.9 : r1, pts = [], m;
            for (m = 0; m <= 8; m++) { var q = at(a, lerp(R * 0.04, len, m / 8)); pts.push([q[0], q[1], lerp(w * 0.55, w, m / 8)]); }
            var arm = [line2(pts)]; trails.push(arm); tips[i] = []; cores[i] = [];
            if (p.tip < 5) { var e = at(a, len + (p.tip === 4 ? s * 0.1 : 0)), turn = -(a + curl * len / R) * 360 / TAU; tips[i].push(move2(spark, e[0], e[1], turn)); cores[i].push(move2(disc2(s * 0.26), e[0], e[1])); }
            if (p.dots) { var d1 = at(a, len + s * 1.9 + 1); if (k === 0) { arm.push(rod2([e ? e[0] : at(a, len)[0], e ? e[1] : at(a, len)[1]], d1, w * 0.5, w * 0.5)); tips[i].push(move2(disc2(s * 0.34), d1[0], d1[1])); } }
          }
          var box = [-r1 - 14, -r1 - 14, r1 + 14, r1 + 14], all = (function (off) { return function (l) { return function (x, y) { // only the trails next to this spot can be the nearest
            var r = Math.hypot(x, y), at = Math.round((Math.atan2(x, y) - curl * r / R) / TAU * n - off), d = BIG, near = r < w * n / 3 ? n >> 1 : 1; for (var j = -near; j <= near; j++) { var c = l[((at + j) % n + n) % n]; for (var i = 0; i < c.length; i++) { var v = c[i](x, y); if (v < d) d = v; } } return d; }; }; })((k % 2) / 2);
          F.plate('trails' + (k + 1), all(trails), 0, h, p.scheme === 0 && k === 1 ? C[1] : mix(col, '#ffffff', 0.0), { box: box, cell: 0.32 });
          if (p.tip < 5 || (p.dots && k === 0)) { F.plate('sparks' + (k + 1), all(tips), 0, h + 1.4, C[(k + 1) % 3], { box: box, cell: 0.26, soft: 0.6 }); if (p.tip === 0 || p.tip === 4) F.plate('glints', all(cores), h + 1, h + 2.2, C[3], { box: box, cell: 0.22 }); }
        }
        // Rings tie the trails together, so the burst stays stiff
        if (p.ring) F.plate('ring', ring2(R * (layers > 2 ? 0.36 : 0.44), Math.max(2.2, w * 1.4)), 0, t * 0.8, C[3], { box: B, cell: 0.3 });
        var H = p.hub;
        if (p.middle === 0) F.plate('hub', disc2(H), 0, t + 3.4, C[3], { box: B, cell: 0.26, soft: 1.4 });
        if (p.middle === 1) { F.plate('hub', disc2(H * 1.25), 0, t + 2.6, C[2], { box: B, cell: 0.26, soft: 0.6 }); F.plate('hubStar', off2(star2(5, H * 1.02, H * 0.46), 0.3), t + 2, t + 4, C[3], { box: B, cell: 0.2 }); }
        if (p.middle === 2) { var word = String(p.words || '').trim() || '2027', rr = Math.max(H * 1.7, R * 0.3), q3; F.plate('hub', disc2(rr), 0, t + 2.6, C[2], { box: B, cell: 0.28, soft: 0.6 }); F.plate('hubRing', ring2(rr - 1.6, 1.4), t + 2, t + 3.4, C[3], { box: B, cell: 0.24 }); q3 = write2(FONTS[p.font][0], word, disc2(rr - 2.6), 0.3, { most: 3, max: rr, bold: 0.12, lead: 1.25 }); if (q3) F.plate('words', q3.g, t + 2, t + 3.8, '#ffffff' === C[2] ? '#d7263d' : '#ffffff', { box: B, cell: 0.18 }); }
        if (p.middle > 2) { var er = Math.max(H * 1.7, 13); F.plate('hub', p.middle === 3 ? disc2(er) : star2(p.middle % 2 ? 12 : 16, er * 1.12, er * 0.94), 0, t + 2.6, p.middle === 3 ? C[3] : C[2] === '#ffffff' || p.middle === 5 && C[2] === '#2f5bd8' ? C[2] : C[2], { box: B, cell: 0.26, soft: 0.8 }); if (p.middle === 3) F.face(p.face || 1, 0, er * 0.08, er * 0.42, t + 2.6); else emblemOn(F, p.middle - 3, 0, 0, er / 14.5, t + 2.5, true); }
        if (p.loop) { var L = at(0, R * 1), ly = L[1] + p.tipR + 3.2 + (p.dots ? p.tipR * 1.3 : 0), c0 = move2(disc2(4.6), L[0], ly); F.plate('loop', minus2(union2(c0, rod2(L, [L[0], ly - 3], w + 0.6, w + 0.6)), move2(disc2(2.4), L[0], ly)), 0, t, C[3], { box: B, cell: 0.26 }); }
        if (p.stick) F.plate('stick', function (x, y) { var q = (-R * 0.9 - p.stickLen - y) * -1; return Math.max(Math.abs(x) - 2.4 * clamp(q / 9, 0.2, 1), y + R * 0.1, -q); }, 0, t * 0.8, C[1] === '#ffffff' ? '#ffffff' : C[3], { box: B, cell: 0.28 });
      }
      //#page
      flatPage({
        code: 'MM-055', category: 'FOURTH OF JULY // FIREWORKS', title: 'Firework Burst', fileName: 'Firework_Burst', minFrame: 100,
        partNames: Object.assign({}, EMBLEM_PARTS, { trails1: 'Outer trails', trails2: 'Middle trails', trails3: 'Inner trails', sparks1: 'Outer sparks', sparks2: 'Middle sparks', sparks3: 'Inner sparks', glints: 'Glints', ring: 'Ring', hub: 'Middle', hubStar: 'Middle star', hubRing: 'Middle ring', words: 'Middle text', loop: 'Loop', stick: 'Stick' }),
        styles: { hint: 'Pick the sparks and what shines in the middle', cats: [{ key: 'tip', label: 'Sparks' }, { key: 'middle', label: 'In the middle' }, { key: 'face', label: 'Faces', show: function (p) { return p.middle === 3; } }, { key: 'scheme', label: 'Colors' }, { key: 'ring', label: 'Stiffening ring' }, { key: 'loop', label: 'Hanging loop' }, { key: 'stick', label: 'Cake or plant stick' }] },
        paints: [['Trails', 'cTrails'], ['Sparks', 'cSparks'], ['Middle', 'cHub'], ['Emblem', 'cEmblem']],
        tap: function () { Stage.knock([262, 1319, 1760, 2093]); Stage.burst(['star', 'spark'], undefined, 14); return false; },
        texts: [{ key: 'words', label: 'Middle text', value: '2027', max: 16, hint: 'Name, year or wish', on: { middle: 2 } }], phrases: ['2027', 'USA', '4th of July', 'Boom!', 'Hooray', 'Happy New Year'],
        parameters: [
          opt('Burst', 'scheme', 'Colors', ['Red, white and blue', 'Golden glow', 'Pastel sparkle', 'Emerald', 'Gold and silver', 'Sunset', 'Candy'], 0), num('Burst', 'rings', 'Rings of sparks', 1, 3, 3, '', 1), num('Burst', 'spokes', 'Trails in a ring', 6, 20, 12, '', 1), num('Burst', 'curl', 'Swirl', 0, 100, 0), num('Burst', 'radius', 'Radius', 25, 80, 52, 'mm', 1), num('Burst', 'width', 'Trail width', 2, 6, 2.8, 'mm', 0.2), num('Burst', 'thick', 'Thickness', 2, 6, 2.6, 'mm', 0.2), opt('Burst', 'alt', 'Trail length', ['All the same', 'Long and short'], 1), opt('Burst', 'ring', 'Stiffening ring', ['Off', 'On'], 1),
          opt('Sparks', 'tip', 'Sparks', ['Balls', 'Stars', 'Twinkles', 'Hearts', 'Drops', 'None'], 1), num('Sparks', 'tipR', 'Spark size', 3, 9, 5.6, 'mm', 0.2), opt('Sparks', 'dots', 'Outer dots', ['Off', 'On'], 0),
          opt('Middle and holder', 'middle', 'Middle', ['Dome', 'Star', 'Text', 'Smiley', 'Eagle', 'Rocket', 'Patriot hat', 'Popsicle', 'Torch', 'Puffy star'], 1), opt('Middle and holder', 'face', 'Face', FACES, 1, function (p) { return p.middle === 3; }), num('Middle and holder', 'hub', 'Middle size', 5, 16, 8, 'mm', 1), fontParam(0, function (p) { return p.middle === 2; }), opt('Middle and holder', 'loop', 'Hanging loop', ['Off', 'On'], 0), opt('Middle and holder', 'stick', 'Cake or plant stick', ['Off', 'On'], 0), num('Middle and holder', 'stickLen', 'Stick length', 30, 100, 60, 'mm', 5, function (p) { return p.stick; })
        ],
        presets: [['Fourth of July', {}], ['Golden dahlia', { scheme: 1, tip: 0, spokes: 16, tipR: 4.4, middle: 0 }], ['Pastel pinwheel', { scheme: 2, curl: 80, tip: 0, middle: 0 }], ['New Year topper', { scheme: 4, middle: 2, stick: 1, tip: 2, rings: 2 }], ['Love burst', { scheme: 5, tip: 3, spokes: 10, tipR: 6.6 }], ['Tree ornament', { loop: 1, radius: 32, tipR: 4, rings: 2, tip: 2, scheme: 0, spokes: 10 }], ['Simple sparkler', { rings: 1, tip: 1, spokes: 9, scheme: 1, dots: 1, ring: 0 }], ['Freedom eagle', { middle: 4, tip: 1, hub: 10, spokes: 14 }], ['Lift off', { middle: 5, tip: 2, scheme: 5, hub: 10 }], ['Smiley sparkler', { middle: 3, tip: 0, scheme: 6, stick: 1, rings: 2, face: 2 }], ['Popsicle party', { middle: 7, tip: 3, scheme: 2, hub: 10, rings: 2 }]]
      }, buildBurst);
