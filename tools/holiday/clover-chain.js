      var GREENS = [['#3f9b4e', '#7cd96a', '#ffd23f'], ['#2f7d43', '#4fbf5f', '#ffffff'], ['#8fd86a', '#3f9b4e', '#ffd23f'], ['#ffc93f', '#fff0a8', '#3f9b4e'], ['#3f9b4e', '#ffffff', '#ff9f1c'], ['#ff8fc0', '#ffc9e1', '#ffffff'], ['#b79cf0', '#8fe0c0', '#ffd23f']];
      var PAINTS = { cClover: /^clover(Top)?$/, cSecond: /^clover[BC](Top)?$/, cMix: /^mix/, cRings: /^(rings|bridges)$/ };
      //#sculpts clover-three clover-four gold-coin star-puffy bow
      function buildChain(p, F) {
        var C = GREENS[p.scheme], n = p.links, s = p.leaf, t = p.thick, step = s * 2.1 + p.bridge, cell = Math.max(0.22, s / 90), rows = p.fold ? Math.ceil((n * step + 16) / 180) : 1, per = Math.ceil(n / rows), i, x, y, row, k, m, far2 = [BIG, BIG, -BIG, -BIG], last = null, strips = [], puffy = {}, far = [BIG, BIG, -BIG, -BIG];
        for (i = 0; i < n; i++) {
          row = Math.floor(i / per); k = i % per; m = Math.min(per, n - row * per); x = ((row % 2 ? m - 1 - k : k) - (per - 1) / 2) * step; y = -row * step;
          var leaves = p.leaves === 2 ? (i % 2 ? 4 : 3) : p.leaves + 3, turn = leaves === 4 ? 45 + p.twist : p.twist + (p.wiggle ? (i % 2 ? 180 : 0) : 0), B = [x - s * 1.5, y - s * 1.5, x + s * 1.5, y + s * 1.5];
          if (p.mixin && i % 2 && n > 1) { // something else between the clovers
            var mg = [null, disc2(s * 0.72), heart2(s * 0.78), star2(5, s * 0.92, s * 0.5), disc2(s * 0.74)][p.mixin], mc = ['', '#ffc93f', '#ff5a7f', '#ffd23f', '#ff9f1c'][p.mixin];
            F.plate('mix', move2(mg, x, y), 0, t, mc, { box: B, cell: cell, soft: Math.min(1.4, t * 0.4) });
            if (p.mixin === 1) { F.plate('mixTop', move2(minus2(disc2(s * 0.62), disc2(s * 0.54)), x, y), t - 0.5, t + 0.6, '#e8a51e', { box: B, cell: 0.24 }); F.plate('mixTop', move2(clover2(4, s * 0.4), x, y), t - 0.5, t + 0.7, '#e8a51e', { box: B, cell: 0.22 }); }
            else if (p.mixin === 4 || p.face) F.face(p.face || 1, x, y + s * 0.06, s * 0.26, t);
            link(); continue;
          }
          var g = clover2(leaves, s), light = p.wiggle && i % 2 && p.scheme !== 4 ? 1 : 0, a = light ? C[1] : C[0], b = light ? C[0] : C[1], id = light ? 'cloverB' : 'clover';
          if (p.scheme === 4) { a = ['#3f9b4e', '#ffffff', '#ff9f1c'][i % 3]; b = ['#7cd96a', '#8fe0a0', '#ffd23f'][i % 3]; id = ['clover', 'cloverB', 'cloverC'][i % 3]; }
          F.plate(id, move2(p.stem && leaves === 3 && !p.wiggle ? union2(g, cloverStem(s, s * 0.12)) : g, x, y, turn), 0, t, a, { box: B, cell: cell, soft: Math.min(1.2, t * 0.35) });
          if (p.veins === 3) { (puffy[id] = puffy[id] || { c: a, l: [] }).l.push([put(blend(leaves === 4 ? 'clover-four' : 'clover-three'), [x, y, t - 0.7], turn + (leaves === 4 ? 45 : 0), s / 10.4), [x, y, t], s * 1.15]); far2 = [Math.min(far2[0], B[0]), Math.min(far2[1], B[1]), Math.max(far2[2], B[2]), Math.max(far2[3], B[3])]; }
          if (p.face && p.face < 4) { F.plate('faceDisc', move2(disc2(s * 0.42), x, y), 0, t + (p.veins === 3 ? s * 0.25 : 1.4), p.scheme === 4 && i % 3 === 1 ? '#fff3d6' : mix(a, '#ffffff', 0.55), { box: B, cell: 0.2, soft: 0.6 }); F.face(p.face, x, y + s * 0.03, s * 0.16, t + (p.veins === 3 ? s * 0.25 : 1.4)); }
          if (p.veins === 1) F.plate(light || id === 'cloverB' ? 'veinsB' : 'veins', move2((function (N) { return function (u, v) { var w = TAU / N, h = Math.atan2(u, v), q = Math.hypot(u, v); h -= Math.round(h / w) * w; var X = Math.abs(q * Math.sin(h)), Y = q * Math.cos(h); return Math.min(Math.hypot(X, Y - clamp(Y, s * 0.2, s * 0.78)) - s * 0.03, rodD(X, Y, s * 0.36, s * 0.2, s * 0.56), rodD(X, Y, s * 0.54, s * 0.22, s * 0.76)); }; })(leaves), x, y, turn), t - 0.6, t + 0.6, b, { box: B, cell: Math.min(cell, 0.22) });
          if (p.veins === 2) F.plate(light || id === 'cloverB' ? 'veinsB' : 'veins', move2(clover2(leaves, s * 0.7), x, y, turn), t - 0.6, t + 0.6, b, { box: B, cell: cell });
          if (p.middle && !p.face) F.plate('middles', move2(disc2(s * 0.15), x, y), t - 0.6, t + (p.veins === 3 ? s * 0.25 : 1.4), C[2], { box: B, cell: 0.22, soft: 0.6 });
          link();
        }
        function link() { // Thin strips that bend, reaching right into both clovers
          if (last) strips.push(rod2(last, [x, y], p.bridgeW / 2, p.bridgeW / 2));
          if (p.rings && (i === 0 || (i === n - 1 && p.rings === 2))) { var side = (i === 0 ? -1 : 1) * (row % 2 ? -1 : 1), R = p.ringR, cx = x + side * (s * 1.02 + R + 2.2); F.plate('rings', union2(move2(ring2(R + 1.1, 2.2), cx, y), rod2([x + side * s * 0.4, y], [cx - side * (R + 1.2), y], p.bridgeW / 2, p.bridgeW / 2)), 0, Math.max(p.bridgeT, t * 0.75), C[0], { box: [Math.min(cx, x) - R - 5, y - R - 5, Math.max(cx, x) + R + 5, y + R + 5], cell: 0.25 }); }
          last = [x, y];
          far = [Math.min(far[0], x - 5), Math.min(far[1], y - 5), Math.max(far[2], x + 5), Math.max(far[3], y + 5)];
        }
        Object.keys(puffy).forEach(function (q) { F.solid(q + 'Top', crowd(puffy[q].l), puffy[q].c, { box: far2, top: t + s * 0.3 + 1, bed: t - 1, cell: Math.max(0.34, s / 55) }); });
        if (strips.length) F.plate('bridges', union2.apply(null, strips), 0, p.bridgeT, C[0], { box: far, cell: 0.35 });
        function rodD(X, Y, y0, x1, y1) { var dx = x1, dy = y1 - y0, q = clamp((X * dx + (Y - y0) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(X - dx * q, Y - y0 - dy * q) - s * 0.024; }
      }
      //#page
      flatPage({
        code: 'MM-054', category: "ST PATRICK'S // LUCKY CHARMS", title: 'Clover Chain', fileName: 'Clover_Chain', minFrame: 90,
        partNames: { clover: 'Clovers', cloverB: 'Clovers, second color', cloverC: 'Clovers, third color', cloverTop: 'Puffy leaves', cloverBTop: 'Puffy leaves, second color', cloverCTop: 'Puffy leaves, third color', mix: 'In between', mixTop: 'Coin stamp', faceDisc: 'Face', eyes: 'Eyes', shine: 'Eye sparkle', mouth: 'Smile', blush: 'Cheeks', veins: 'Leaf veins', veinsB: 'Leaf veins, second color', middles: 'Middles', bridges: 'Bendy strips', rings: 'Rings' },
        styles: { hint: 'Pick the clovers and what hangs between them', cats: [{ key: 'veins', label: 'Leaves', with: { links: 1, rings: 0 } }, { key: 'leaves', label: 'How many leaves', with: { links: 2, rings: 0 } }, { key: 'mixin', label: 'In between', with: { links: 3 } }, { key: 'face', label: 'Faces', with: { links: 1, rings: 0 } }, { key: 'scheme', label: 'Colors' }, { key: 'rings', label: 'Rings' }] },
        paints: [['Clovers', 'cClover'], ['Second color', 'cSecond'], ['In between', 'cMix'], ['Rings and strips', 'cRings']],
        tap: function () { Stage.knock([988, 1319]); Stage.burst(['leaf'], undefined, 11); return false; },
        parameters: [
          num('Chain', 'links', 'Clovers', 1, 12, 4, '', 1), opt('Clover', 'leaves', 'Leaves', ['Three', 'Four', 'Taking turns'], 0), opt('Clover', 'scheme', 'Colors', ['Clover green', 'Deep green', 'Spring', 'Gold', 'Irish flag', 'Pink', 'Pastel'], 0), opt('Clover', 'wiggle', 'Every other one', ['The same', 'Flipped, second color'], 1), num('Clover', 'leaf', 'Clover size', 10, 40, 17, 'mm', 1), num('Clover', 'thick', 'Thickness', 2, 6, 3.4, 'mm', 0.2), num('Clover', 'twist', 'Turn', 0, 60, 0, '°', 5), opt('Clover', 'veins', 'Leaf detail', ['Off', 'Veins', 'Two-tone leaves', 'Puffy'], 3), opt('Clover', 'face', 'Faces', FACES, 0), opt('Chain', 'mixin', 'In between', ['Only clovers', 'Gold coins', 'Hearts', 'Stars', 'Smiley suns'], 0), opt('Clover', 'middle', 'Golden middle', ['Off', 'On'], 0), opt('Clover', 'stem', 'Stems', ['Off', 'On'], 0, function (p) { return !p.wiggle && p.leaves !== 1; }),
          num('Chain', 'bridge', 'Gap between clovers', 2, 24, 4, 'mm', 1), num('Chain', 'bridgeW', 'Strip width', 2, 8, 4, 'mm', 0.5), num('Chain', 'bridgeT', 'Strip thickness', 0.6, 3, 1, 'mm', 0.2), opt('Chain', 'fold', 'Long chains', ['One straight line', 'Fold back to fit the bed'], 1), opt('Chain', 'rings', 'Rings', ['None', 'One end', 'Both ends'], 2), num('Chain', 'ringR', 'Ring size', 2, 8, 3.5, 'mm', 0.5, function (p) { return p.rings; })
        ],
        presets: [['Lucky garland', {}], ['Four-leaf charm', { links: 1, leaves: 1, rings: 1, leaf: 26, veins: 2, thick: 3 }], ['Shamrock keychain', { links: 1, rings: 1, stem: 1, wiggle: 0, leaf: 24, scheme: 1 }], ['Irish flag chain', { links: 3, scheme: 4, wiggle: 0, veins: 2 }], ['Gold and green', { scheme: 3, leaves: 1, middle: 1, links: 4 }], ['Long party garland', { links: 10, leaf: 17, scheme: 2, leaves: 2 }], ['Smiling clovers', { links: 3, face: 1, leaf: 22 }], ['Gold and clover', { links: 5, mixin: 1, leaves: 1, wiggle: 0 }], ['Lucky in love', { links: 5, mixin: 2, scheme: 5, wiggle: 0 }]]
      }, buildChain);
