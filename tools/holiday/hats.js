      // =======================================================================
      // Holiday kit, hats (source: tools/holiday/hats.js): one wardrobe for every character. A hat is drawn with its rim on y = 0 around a crown
      // 10 mm in radius; `lay` puts a shape where the head is. A page names the sculpts it needs in a "//#sculpts" line.
      // =======================================================================
      function band10(lo, hi, a, b) { return lathe([[0, lo], [a, lo], [b, hi], [0, hi]]); }
      // c: [hat, band, trim] colours, any of them may be left out; c.brim: how wide a witch's brim is
      function hatOn(F, kind, lay, c) {
        c = c || [];
        var r = { reach: 0.75, drop: 9 }, fine = { fine: 0.42, reach: 0.65, drop: 6 }, crisp = { fine: 0.36 };
        // c.under: a brim that grows out of the head at 45 degrees, for a hat high above everything else
        function add(n, f, color, o) {
          if (c.under && (n === 'hatBrim' || n === 'hat' && kind !== 'witch') && /straw|cowboy|witch|top|boater|pilgrim/.test(kind)) { var bare = f, lo = c.under; f = function (x, y, z) { var q = Math.hypot(x, z), slope = ((q - 10) * 0.95 + lo - y) * 0.72; return Math.max(Math.min(bare(x, y, z), Math.max(q - 17, y - 0.4)), slope); }; }
          F.add(n, lay(f), color, o || r);
        }
        if (kind === 'witch') { add('hat', model('hat-crooked', [0, 0.6, 0]), c[0] || '#33264f'); add('hatBrim', model('brim-wavy', [0, 0.6, 0], [c.brim || 0.82, 0.8, c.brim || 0.82]), c[0] || '#33264f'); add('hatBand', band10(1.4, 4.6, 10.9, 10.4), c[1] || '#f28c28'); }
        if (kind === 'party') { // a paper cone with a swirl and a pompom
          add('hat', lathe([[0, -3], [9, -1], [9, 0.6], [0.8, 23], [0, 23.4]]), c[0] || '#ff8fc0');
          add('hatBand', function (x, y, z) { var r = Math.hypot(x, z), a = Math.atan2(x, z) / TAU * 2 + y / 14; return Math.max(Math.abs(a - Math.round(a)) * 14 - 2.2, Math.abs(r - 9.4 + y * 0.367) - 0.9, -y, y - 20) * 0.7; }, c[1] || '#ffd23f', fine);
          add('hatPom', ball([0, 23.6, 0], 3.2), c[2] || '#ffffff', fine);
        }
        if (kind === 'top') { add('hat', model('hat-top'), c[0] || '#2b2e3a'); add('hatBand', band10(1, 5.4, 10.5, 10.1), c[1] || '#d7263d'); }
        if (kind === 'santa') { add('hat', model('hat-santa'), c[0] || '#d7263d'); add('hatBrim', model('hat-fur'), c[1] || '#ffffff', fine); add('hatPom', model('fur-ball', [14.6, 7.6, 1.6], 0.9), c[1] || '#ffffff', fine); }
        if (kind === 'leprechaun') { add('hat', model('hat-leprechaun'), c[0] || '#2f8f4a'); add('hatBand', band10(1, 5, 10.5, 10), c[1] || '#23262f'); add('hatBuckle', put(slab(less2(box2(3.4, 2.7, 0.7), box2(1.9, 1.3, 0.2)), 1.2, 0.5), [0, 3, 10.4], 0, 1, 4), c[2] || '#ffc93c', crisp); }
        if (kind === 'pilgrim') { add('hat', model('hat-pilgrim'), c[0] || '#33302f'); add('hatBand', band10(1, 5, 10.6, 9.9), c[1] || '#f3ead8'); add('hatBuckle', put(slab(less2(box2(3.4, 2.8, 0.6), box2(1.9, 1.4, 0.2)), 1.2, 0.5), [0, 3, 10.4], 0, 1, 8), c[2] || '#e0a82e', crisp); }
        if (kind === 'straw') { add('hat', model('hat-straw'), c[0] || '#e6c069'); add('hatBand', band10(0.6, 4.4, 10.5, 10.1), c[1] || '#c8402f'); }
        if (kind === 'cowboy') { add('hat', model('hat-cowboy'), c[0] || '#a86a35'); add('hatBand', function (x, y, z) { return lathe10(x, y, z / 0.93); }, c[1] || '#5a3420'); }
        if (kind === 'boater') { add('hat', model('hat-flat'), c[0] || '#f3e3b0'); add('hatBand', band10(1, 4.4, 10.5, 10.5), c[1] || '#2f5bd8'); }
        if (kind === 'crown') {
          add('hat', function (x, y, z) { var a = Math.atan2(x, z) / TAU * 5, u = Math.abs(a - Math.round(a)), q = Math.hypot(x, z); return Math.max(Math.abs(q - 9.2 - y * 0.18) - 1.3, -y - 2.5, y - 10.6 + u * 13) * 0.8; }, c[0] || '#ffc93c', { fine: 0.45, reach: 0.8 });
          add('hatBand', spin(ball([0, 1.4, 10.6], 1.5), 5), c[1] || '#e2374b', crisp); add('hatPom', spin(ball([0, 10.6, 11.2], 1.7), 5), c[2] || '#fff4c4', crisp);
        }
        if (kind === 'pumpkin') { add('hat', model('pumpkin-squat', [0, -5, 0], 0.42), '#f28c28', { reach: 0.8, fine: 0.5 }); add('hatBand', model('stem-curly', [0, 7.6, 0], 0.55), '#5f8a3c', fine); }
        if (kind === 'flowers') { // a wreath of blossoms
          var col = c[0] ? c : ['#ff8fc0', '#ffd23f', '#b79cf0'];
          add('hatBrim', spin(function (x, y, z) { return ell([x < 0 ? -3 : 3, 0, 10.2], [3.4, 1.7, 1.9])(x, y, z); }, 9), '#4f9b45', fine);
          [0, 1].forEach(function (k) { add(k ? 'hatPom' : 'hat', wreath(k, 'blossom', 0.4, -0.7), col[k ? 2 : 0], fine); }); add('hatBand', wreath(-1, null, 1.25, 0.1), col[1], crisp);
        }
        if (kind === 'bow') add('bow', model('bow', [0, 3, 0], 0.95), c[0] || '#ff5d8f', fine);
        if (kind === 'ears') { // a headband with bunny ears
          add('hatBrim', function (x, y, z) { return Math.max(Math.hypot(Math.hypot(x, y + 8.2) - 10.6, z) - 1.3, -y - 6); }, c[1] || '#ffffff', fine);
          add('hat', both2(put(ell([0, 9, 0], [3.2, 10.5, 2]), [4.4, 1.4, 0], -9)), c[0] || '#ffffff', fine); add('hatBand', both2(put(ell([0, 9, 1.3], [1.7, 8, 1.2]), [4.4, 1.4, 0], -9)), c[2] || '#ff9dbb', crisp);
        }
        if (kind === 'beanie') { // a knitted cap
          add('hat', function (x, y, z) { var a = Math.atan2(x, z), d = Math.hypot(x, (y + 1) * 0.86, z) - 11.2; return Math.max(d + 0.35 * Math.cos(a * 22), -y - 1) * 0.9; }, c[0] || '#2f9bd1', fine);
          add('hatBrim', function (x, y, z) { var a = Math.atan2(x, z); return (Math.max(Math.abs(Math.hypot(x, z) - 10.9) - 1.5, Math.abs(y - 0.6) - 2.4) - 0.4 + 0.3 * Math.cos(a * 26)) * 0.85; }, c[1] || '#ffffff', fine); add('hatPom', model('fur-ball', [0, 13.6, 0], 0.95), c[1] || '#ffffff', fine);
        }
      }
      function lathe10(x, y, z) { return Math.max(Math.hypot(x, z) - 10.35 + (y - 1) * 0.12, 0.8 - y, y - 4.6) * 0.9; }
      function wreath(k, name, s, lift) {
        var l = [], n = 9, f = name ? model(name, [0, 0, 0], s) : ball([0, 0, 0], s);
        for (var i = 0; i < n; i++) { if (k >= 0 && i % 2 !== k) continue; var a = i / n * TAU; l.push([put(f, [Math.sin(a) * (11.6 + lift), 1.2 + (name ? 0 : 1.2), Math.cos(a) * (11.6 + lift)], 0, 1, -56, a / TAU * 360), [Math.sin(a) * 11.6, 0.6, Math.cos(a) * 11.6], 5.6]); }
        return crowd(l);
      }
