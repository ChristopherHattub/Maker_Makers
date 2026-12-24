      var GREENS = [['#3f9b4e', '#7cd96a', '#ffd23f'], ['#2f7d43', '#4fbf5f', '#ffffff'], ['#8fd86a', '#3f9b4e', '#ffd23f'], ['#ffc93f', '#fff0a8', '#3f9b4e'], ['#3f9b4e', '#ffffff', '#ff9f1c']];
      function buildChain(p, F) {
        var C = GREENS[p.scheme], n = p.links, s = p.leaf, t = p.thick, step = s * 2.1 + p.bridge, cell = Math.max(0.22, s / 90), rows = p.fold ? Math.ceil((n * step + 16) / 180) : 1, per = Math.ceil(n / rows), i, last = null, strips = [], far = [BIG, BIG, -BIG, -BIG];
        for (i = 0; i < n; i++) {
          var row = Math.floor(i / per), k = i % per, m = Math.min(per, n - row * per), x = ((row % 2 ? m - 1 - k : k) - (per - 1) / 2) * step, y = -row * step, leaves = p.leaves === 2 ? (i % 2 ? 4 : 3) : p.leaves + 3, turn = leaves === 4 ? 45 + p.twist : p.twist + (p.wiggle ? (i % 2 ? 180 : 0) : 0), B = [x - s * 1.5, y - s * 1.5, x + s * 1.5, y + s * 1.5];
          var g = clover2(leaves, s), light = p.wiggle && i % 2 && p.scheme !== 4 ? 1 : 0, a = light ? C[1] : C[0], b = light ? C[0] : C[1], id = light ? 'cloverB' : 'clover';
          if (p.scheme === 4) { a = ['#3f9b4e', '#ffffff', '#ff9f1c'][i % 3]; b = ['#7cd96a', '#8fe0a0', '#ffd23f'][i % 3]; id = ['clover', 'cloverB', 'cloverC'][i % 3]; }
          F.plate(id, move2(p.stem && leaves === 3 && !p.wiggle ? union2(g, cloverStem(s, s * 0.12)) : g, x, y, turn), 0, t, a, { box: B, cell: cell, soft: Math.min(1.2, t * 0.35) });
          if (p.veins === 1) F.plate(light || id === 'cloverB' ? 'veinsB' : 'veins', move2((function (N) { return function (u, v) { var w = TAU / N, h = Math.atan2(u, v), q = Math.hypot(u, v); h -= Math.round(h / w) * w; var X = Math.abs(q * Math.sin(h)), Y = q * Math.cos(h); return Math.min(Math.hypot(X, Y - clamp(Y, s * 0.2, s * 0.78)) - s * 0.03, rodD(X, Y, s * 0.36, s * 0.2, s * 0.56), rodD(X, Y, s * 0.54, s * 0.22, s * 0.76)); }; })(leaves), x, y, turn), t - 0.6, t + 0.6, b, { box: B, cell: Math.min(cell, 0.22) });
          if (p.veins === 2) F.plate(light || id === 'cloverB' ? 'veinsB' : 'veins', move2(clover2(leaves, s * 0.7), x, y, turn), t - 0.6, t + 0.6, b, { box: B, cell: cell });
          if (p.middle) F.plate('middles', move2(disc2(s * 0.15), x, y), t - 0.6, t + 1.4, C[2], { box: B, cell: 0.22, soft: 0.6 });
          // Thin strips that bend, reaching right into both clovers
          if (last) strips.push(rod2(last, [x, y], p.bridgeW / 2, p.bridgeW / 2));
          if (p.rings && (i === 0 || (i === n - 1 && p.rings === 2))) { var side = (i === 0 ? -1 : 1) * (row % 2 ? -1 : 1), R = p.ringR, cx = x + side * (s * 1.02 + R + 2.2); F.plate('rings', union2(move2(ring2(R + 1.1, 2.2), cx, y), rod2([x + side * s * 0.4, y], [cx - side * (R + 1.2), y], p.bridgeW / 2, p.bridgeW / 2)), 0, Math.max(p.bridgeT, t * 0.75), C[0], { box: [Math.min(cx, x) - R - 5, y - R - 5, Math.max(cx, x) + R + 5, y + R + 5], cell: 0.25 }); }
          last = [x, y];
          far = [Math.min(far[0], x - 5), Math.min(far[1], y - 5), Math.max(far[2], x + 5), Math.max(far[3], y + 5)];
        }
        if (strips.length) F.plate('bridges', union2.apply(null, strips), 0, p.bridgeT, C[0], { box: far, cell: 0.35 });
        function rodD(X, Y, y0, x1, y1) { var dx = x1, dy = y1 - y0, q = clamp((X * dx + (Y - y0) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(X - dx * q, Y - y0 - dy * q) - s * 0.024; }
      }
      //#page
      flatPage({
        code: 'MM-054', category: "ST PATRICK'S // LUCKY CHARMS", title: 'Clover Chain', fileName: 'Clover_Chain', minFrame: 90,
        partNames: { clover: 'Clovers', cloverB: 'Clovers, second color', cloverC: 'Clovers, third color', veins: 'Leaf veins', veinsB: 'Leaf veins, second color', middles: 'Middles', bridges: 'Bendy strips', rings: 'Rings' },
        parameters: [
          num('Chain', 'links', 'Clovers', 1, 12, 4, '', 1), opt('Clover', 'leaves', 'Leaves', ['Three', 'Four', 'Taking turns'], 0), opt('Clover', 'scheme', 'Colors', ['Clover green', 'Deep green', 'Spring', 'Gold', 'Irish flag'], 0), opt('Clover', 'wiggle', 'Every other one', ['The same', 'Flipped, second color'], 1), num('Clover', 'leaf', 'Clover size', 10, 40, 17, 'mm', 1), num('Clover', 'thick', 'Thickness', 2, 6, 3.4, 'mm', 0.2), num('Clover', 'twist', 'Turn', 0, 60, 0, '°', 5), opt('Clover', 'veins', 'Leaf detail', ['Off', 'Veins', 'Two-tone leaves'], 1), opt('Clover', 'middle', 'Golden middle', ['Off', 'On'], 0), opt('Clover', 'stem', 'Stems', ['Off', 'On'], 0, function (p) { return !p.wiggle && p.leaves !== 1; }),
          num('Chain', 'bridge', 'Gap between clovers', 2, 24, 4, 'mm', 1), num('Chain', 'bridgeW', 'Strip width', 2, 8, 4, 'mm', 0.5), num('Chain', 'bridgeT', 'Strip thickness', 0.6, 3, 1, 'mm', 0.2), opt('Chain', 'fold', 'Long chains', ['One straight line', 'Fold back to fit the bed'], 1), opt('Chain', 'rings', 'Rings', ['None', 'One end', 'Both ends'], 2), num('Chain', 'ringR', 'Ring size', 2, 8, 3.5, 'mm', 0.5, function (p) { return p.rings; })
        ],
        presets: [['Lucky garland', {}], ['Four-leaf charm', { links: 1, leaves: 1, rings: 1, leaf: 26, veins: 2, thick: 3 }], ['Shamrock keychain', { links: 1, rings: 1, stem: 1, wiggle: 0, leaf: 24, scheme: 1 }], ['Irish flag chain', { links: 3, scheme: 4, wiggle: 0, veins: 2 }], ['Gold and green', { scheme: 3, leaves: 1, middle: 1, links: 4 }], ['Long party garland', { links: 10, leaf: 17, scheme: 2, leaves: 2 }]]
      }, buildChain);
