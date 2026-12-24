      // =======================================================================
      // Chess Piece Set (source: tools/tabletop-v2/chess-set.js): eight themes over one set of turned bodies, heads and horses.
      // =======================================================================
      var THEMES = ['Classic', 'Modern', 'Minimal', 'Gothic', 'Crystal', 'Little heroes', 'Castle', 'Elven spiral'];
      var PIECES = ['pawn', 'rook', 'knight', 'bishop', 'queen', 'king'];
      var LOOK_OF = [ // main, trim, accent of each theme
        [C.ivory, C.gold, C.wine], [C.teal, C.snow, C.ember], [C.sand, C.onyx, C.onyx], [C.midnight, C.silver, C.red], [C.sky, C.violet, C.snow], [C.blue, C.gold, C.red], [C.grey, C.walnut, C.red], [C.forest, C.gold, C.mint]];
      var SIZE = { pawn: [10.4, 24, 4.3], rook: [11.8, 29, 6.6], knight: [12.4, 9, 8], bishop: [11.6, 36, 4.4], queen: [13, 44, 4.8], king: [13.8, 47, 5.4] }; // foot radius, neck height, neck radius at king height 72
      function chessColor(p, i) { return tint([p.cMain, p.cTrim, p.cAccent][i], LOOK_OF[p.style][i]); }

      function foot(p, kind, n, mod, draft) { // the turned body up to the neck, and where the neck ends
        var s = SIZE[kind], R = s[0] * p.baseScale / 100, h = s[1], r = s[2], t = p.style, k = kind === 'knight', pts;
        if (k) pts = t === 1 ? [[R, 0, 1], [R, 3], [R * 0.86, 6.4], [r * 1.2, h, 1]] : t === 2 ? [[R, 0, 1], [R, 4, 1], [R * 0.84, 5.6, 1], [R * 0.84, h, 1]] : [[R, 0, 1], [R, 2, 1], [R * 0.97, 3.4], [R * 0.84, 4.8, 1], [R * 0.86, 6], [r * 1.24, h, 1]];
        else if (t === 1) pts = [[R, 0, 1], [R, 2.6], [R * 0.86, 5.4], [r * 1.35, h * 0.45], [r, h * 0.82], [r * 1.02, h, 1]];
        else if (t === 2) pts = [[R, 0, 1], [R, 4, 1], [R * 0.72, 6.6, 1], [r * 1.25, h, 1]];
        else if (t === 3) pts = [[R, 0, 1], [R, 2.4, 1], [R * 0.86, 3.8, 1], [R * 0.86, 5.4, 1], [R * 0.7, 7, 1], [r * 1.3, h * 0.42], [r * 0.95, h, 1]];
        else if (t === 4) pts = [[R, 0, 1], [R * 1.04, 3.4, 1], [R * 0.74, 7.4, 1], [r * 0.95, h * 0.62, 1], [r * 1.25, h, 1]];
        else if (t === 6) pts = [[R, 0, 1], [R, 2.6, 1], [R * 0.86, 4, 1], [r * 1.5, 6.6, 1], [r * 1.12, h, 1]];
        else if (t === 7) pts = [[R, 0, 1], [R, 1.8, 1], [R * 0.86, 4.4], [r * 1.3, 7.6], [r * 1.42, h * 0.45], [r, h, 1]];
        else pts = [[R, 0, 1], [R, 1.8, 1], [R * 0.99, 3], [R * 0.88, 4.7], [R * 0.8, 5.2, 1], [R * 0.82, 6.4], [R * 0.68, 7.6, 1], [r * 1.42, h * 0.42], [r * 1.02, h * 0.76], [r, h, 1]];
        return turnedPiece(pts, n, mod, draft ? 1.4 : 0.6);
      }
      function modOf(p, kind, y1) { // what the theme does to a round stem
        if (p.style === 4) return polygonal(8, 0);
        if (p.style === 3) return fluted(8, 1.5, 0, 6.4, y1);
        if (p.style === 7) return fluted(5, 2, 0.13, 6, y1);
        if (p.style === 6) return every(0.42, function (r, y, a) { // courses of bricks
          var row = (y - 5.4) / 2.6, i = Math.floor(row), f = row - i, w = (a / TAU * 10 + (i % 2) * 0.5) % 1;
          return y < 5.4 || y > y1 - 0.4 ? r : r - (f < 0.17 || w < 0.09 ? 0.5 : 0);
        });
        return null;
      }
      function ringAt(r, y, h, n, mod, sharp, stem) { // a collar whose underside slopes back to the stem
        var a = Math.min(stem || r - h, r - h), y0 = y - (r - a) * 1.02;
        return hoop(sharp ? [[a, y0, 1], [r, y, 1], [r - h * 0.7, y + h * 0.7, 1]] : [[a, y0, 1], [r - h * 0.25, y - h * 0.3], [r, y + h * 0.2], [r - h * 0.35, y + h * 0.7], [r - h, y + h * 0.85, 1]], n, mod);
      }
      function hoop(pts, n, mod) { // the same as a turned piece, but open in the middle: a profile from the inner edge out, up and back
        var prof = curve(pts, 0.35);
        prof.push([pts[0][0], prof[prof.length - 1][1]]);
        return loft(prof.map(function (q) { var o = []; for (var i = 0; i < n; i++) { var a = i / n * TAU, w = mod ? mod(q[0], q[1], a) : q[0]; o.push([w * Math.cos(a), q[1], -w * Math.sin(a)]); } return o; }), true);
      }

      // Returns [name, colour, triangles] for one piece in its own units, foot on 0.
      function chessPiece(p, kind, draft) {
        var t = p.style, n = draft ? 32 : p.facets >= 64 ? 128 : t === 6 ? 200 : Math.max(8, Math.round(p.facets * (t === 3 || t === 7 ? 3 : 1.5) / 40) * 40), s = SIZE[kind], h = s[1], r = s[2], hs = p.headScale / 100, col = [0, 1, 2].map(function (i) { return chessColor(p, i); }), out = [], c = cellOf(draft);
        if (p.facets < 24) n = Math.round(p.facets);
        if (t === 4) n = 8 * (draft ? 3 : 6);
        var mod = modOf(p, kind, h), top = p.kingTop, tag = [t, kind, p.baseScale, hs, p.collars, n, draft].join();
        function add(name, i, key, make) { out.push([kind + name, col[i], keep('chess' + key + tag, make)]); }
        function sculpted(name, i, key, f, lo, hi, opt) { add(name, i, key, function () { return shift(sculpt(f, lo, hi, opt && opt.cell && !draft ? opt.cell : c, opt), [0, h, 0], 0, 0, 0, hs); }); }
        function head(name, i, key, pts, m) { add(name, i, key, function () { return shift(turnedPiece(pts, n, m, 0.5), [0, h, 0], 0, 0, 0, hs); }); }

        if (t === 5) { // little heroes on a round foot
          var who = { pawn: [2, 0, 0], rook: [8, 0, 3], bishop: [6, 2, 2], queen: [4, 0, 0], king: [3, 0, 1] }[kind], big = { pawn: 0.78, rook: 0.98, bishop: 1.02, queen: 1.16, king: 1.24 }[kind];
          var R = { pawn: 10.6, rook: 13.4, knight: 12.8, bishop: 13.4, queen: 13, king: 14.4 }[kind] * p.baseScale / 100;
          add('Base', 1, 'heroBase', function () { return turnedPiece([[R, 0, 1], [R, 1.6], [R * 0.95, 3, 1]], 72, null, 0.4); });
          if (kind === 'knight') return out.concat(moved(steed(p.knight === 1 ? 0 : [0, 0, 1, 2, 3][p.knight], { body: col[0], trim: col[1], accent: col[2], ink: '#2b2431' }, draft, true), 2.6, 1.04 * hs, kind));
          return out.concat(moved(hero({ hat: who[0], face: who[1], hold: who[2], beard: kind === 'king', skin: '#f3c9a5', robe: col[0], hatC: kind === 'bishop' ? '#ffffff' : kind === 'pawn' ? '#c3cbd6' : kind === 'rook' ? '#8d94a3' : col[0], trim: col[1], accent: col[2], hair: { queen: '#a8553a', king: '#e9dcc9', bishop: '#d8c8b2' }[kind] || '#6d442b' }, draft, 0.52), 2.6, big * hs, kind));
        }
        add('', 0, 'foot', function () { return foot(p, kind, n, mod, draft); });
        // collars and the band on the foot
        var rings = p.collars === 0 ? [2, 0, 1, 2, 1, 0, 1, 1][t] : p.collars - 1, sharp = t === 3 || t === 4, turnR = t === 4 ? polygonal(8, 0) : null;
        add('Trim', 1, 'rings', function () {
          var l = [], q = foot(p, kind, 8, null, true), R = s[0] * p.baseScale / 100, y;
          if (kind !== 'knight') for (var i = 0; i < rings; i++) l.push(ringAt(r * (1.75 - i * 0.35), h + 0.4 - i * 2.6, i ? 1.1 : 1.7, n, turnR, sharp, r * 0.8));
          y = { 0: 5, 2: 4.8, 3: 4.6, 4: 3.4, 6: 3.3, 7: 2.6 }[t]; // a coloured line around the foot
          q = R * { 0: 0.87, 2: 1, 3: 0.93, 4: 1.08, 6: 1, 7: 1.03 }[t];
          if (y) l.push(ringAt(q, y, 0.8, n, turnR, sharp, Math.max(R * 0.78, q - y + 1.2))); // its sloped underside stays above the table
          return l.length ? merge(l) : new Float32Array(0);
        });

        if (kind === 'pawn') {
          if (t === 2) head('Head', 0, 'head', [[r * 1.25, -0.4, 1], [r * 1.5, 0.6, 1], [r * 1.5, 7.6, 1], [r * 1.2, 9, 1], [0.05, 9, 1]]);
          else if (t === 3) head('Head', 0, 'head', [[r * 0.9, -0.6, 1], [r * 1.35, 2.6], [r * 1.42, 5.2], [r * 0.7, 9.4], [0.05, 13.4, 1]], fluted(8, 0.9, 0, -1, 13));
          else if (t === 4) head('Head', 0, 'head', [[r * 0.8, -0.4, 1], [r * 1.6, 5, 1], [r * 0.9, 9.4, 1], [0.05, 9.4, 1]], turnR);
          else if (t === 6) { head('Head', 0, 'head', [[r, -0.4, 1], [r * 1.34, 1.2, 1], [r * 1.34, 4.6, 1], [0.05, 4.6, 1]]); head('Roof', 2, 'roof', [[r * 1.5, 4.2, 1], [r * 1.62, 4.8, 1], [0.05, 12.6, 1]]); }
          else if (t === 7) { head('Head', 0, 'head', [[r * 0.8, -0.4], [r * 1.36, 4], [r * 1.1, 7.6], [0.4, 12.4], [0.05, 12.8, 1]], fluted(5, 1.6, 0.13, -2, 13)); }
          else head('Head', 0, 'head', [[r * 0.8, -0.6], [r * 1.5, 3.8], [r * 1.56, 6], [r * 1.1, 10], [0.05, 11.6, 1]]);
        } else if (kind === 'rook') {
          var w = r * 1.42, flare = t === 1 ? 1.5 : 0.4;
          head('Head', 0, 'head', t === 1 ? [[r, -0.4, 1], [w * 0.98, 4], [w * 1.06, 8, 1], [0.05, 8, 1]] : [[r * 1.05, -0.6, 1], [w * 0.98, 2.4, 1], [w, 6.6, 1], [0.05, 6.6, 1]], turnR || (t === 6 ? every(0.42, function (q, y, a) { var i = Math.floor(y / 2.2), v = (a / TAU * 10 + (i % 2) * 0.5) % 1; return y < 0 || y > 6.4 || q < 2 ? q : q - (y / 2.2 - i < 0.2 || v < 0.09 ? 0.45 : 0); }) : null));
          add('Crown', t === 2 ? 0 : 1, 'crown', function () { return shift(crownRing(t === 1 ? w * 1.06 : w, w + flare, t === 1 ? 7.8 : 6.4, 5.6, 2.6, draft ? 60 : 240, t === 2 ? function () { return 0.8; } : t === 3 || t === 7 ? points(8, 0.4) : battlement(t === 1 ? 4 : 6)), [0, h, 0], 0, 0, 0, hs); });
          if (t === 6 || t === 3) head('Roof', 2, 'roof', [[w - 2.4, 6.4, 1], [w - 2.4, 8, 1], [0.05, 16, 1]]);
        } else if (kind === 'bishop') {
          var drop = turnedAt(-0.6, t === 2 ? [[4.6, 0], [5.8, 3], [5.8, 8], [0.4, 14]] : t === 4 ? [[3.6, 0], [6.6, 5], [0.4, 15.4]] : t === 3 || t === 7 ? [[3.4, 0], [6, 4], [5.6, 7], [3, 12], [0.4, 18]] : [[3.4, 0], [5.6, 2.6], [6.3, 5.4], [5.7, 8.4], [3.6, 11.8], [1.4, 14]], t === 3 || t === 7 ? 18 : t === 4 ? 15.4 : 14);
          var slit = function (x, y, z) { var a = (x - 1.6) * 0.8 - (y - 9.6) * 0.6; return Math.max(Math.abs(a) - 0.75, -(x - 1.6) * 0.6 - (y - 9.6) * 0.8 - 1.4); };
          if (t === 4) head('Head', 0, 'head', [[r * 0.8, -0.4, 1], [6.8, 6, 1], [0.05, 17, 1]], turnR);
          else sculpted('Head', 0, 'head', less(drop, slit), [-8, -0.8, -8], [8, 18.5, 8]);
          if (t !== 4 && t !== 3 && t !== 7) head('Tip', 1, 'tip', [[0.9, 12, 1], [1.9, 14.2], [0.05, 16.4, 1]]);
          else head('Tip', 1, 'tip', t === 4 ? [[0.6, 15.6, 1], [1.8, 17.6, 1], [0.05, 21, 1]] : [[0.5, 15.6, 1], [1.7, 18], [0.05, 20.6, 1]], turnR);
        } else if (kind === 'queen' || kind === 'king') {
          var K = kind === 'king', a = K ? 6 : 5.4, b = K ? 8.8 : 8.4, H = K ? 9 : 8, k = K ? 6 : 8;
          if (t === 2) head('Head', 0, 'head', [[r * 1.25, -0.4, 1], [b * 0.92, 5, 1], [b * 0.92, 7.4, 1], [0.05, K ? 9 : 7.4, 1]]);
          else {
            head('Head', 0, 'head', [[r * 0.9, -0.6, 1], [a, 2, 1], [b - 1.6, H - 3, 1], [0.05, H - 3, 1]], turnR || (t === 7 ? fluted(5, 1, 0.13, -1, 6) : t === 3 ? fluted(8, 1, 0, -1, 6) : null));
            add('Crown', 1, 'crown', function () { return shift(crownRing(a + 0.9, b + 0.9, 2.2, H, 1.9, draft ? 64 : 192, t === 1 ? function () { return 0.86; } : t === 6 ? battlement(k) : points(k, t === 0 && K ? 0.72 : 0.5)), [0, h, 0], 0, 0, 0, hs); });
            if (t !== 1) add('Jewels', 2, 'jewels', function () { return merge(beads(k, b + 0.1, H + 2.6, K ? 1 : 1.25).map(function (q) { return shift(q, [0, h, 0], 0, 0, 0, hs); })); });
          }
          if (!K) head('Tip', t === 2 ? 1 : 2, 'tip', t === 2 ? [[1.4, 7, 1], [3, 9.6], [0.05, 12.8, 1]] : [[b - 2.4, H - 3.4, 1], [b - 2.8, H - 1.4], [2.6, H + 1.6], [2.9, H + 3.6], [0.05, H + 6, 1]], turnR);
          else {
            head('Dome', t === 2 ? 0 : 2, 'dome', [[b - 2.4, H - 3.4, 1], [b - 2.6, H - 1], [3, H + 2.4], [1.6, H + 3.4, 1], [0.05, H + 3.4, 1]], turnR);
            if (top === 0) sculpted('Cross', 1, 'cross', put(slab(function (x, y) { var u = Math.abs(x), v = Math.abs(y - 6.4); return Math.min(Math.max(u - 1.2 - (t === 1 || t === 2 ? 0 : 0.14 * v), v - 6), Math.max(v - 1.1 - 0.2 * Math.pow(Math.max(0, 4.4 - u), 2), u - 4.4)); }, 1.4, 0.4), [0, H + 2.6, 0]), [-6, H + 2.8, -3], [6, H + 16, 3], { cell: 0.34, prop: 0.7 });
            else if (top === 1) head('Cross', 1, 'orb', [[1.2, H + 3, 1], [3.4, H + 6.4], [3.4, H + 8], [1.2, H + 10.8], [1.2, H + 12], [0.05, H + 13.4, 1]], turnR);
            else head('Cross', 1, 'spire', [[1.6, H + 3, 1], [2.9, H + 5, 1], [1, H + 8], [0.5, H + 15.6], [0.05, H + 16, 1]], turnR);
          }
        } else {
          out = out.concat(moved(p.knight === 1 ? flatHorse(col, draft) : steed([0, 0, 1, 2, 3][p.knight], { body: col[0], trim: col[1], accent: col[2], ink: '#2b2431' }, draft), h - 0.6, 0.96 * hs, null));
        }
        return out;
      }
      function moved(list, y, k, kind) { return list.map(function (e) { return [kind && !/^knight/.test(e[0]) && kind !== 'knight' ? kind + e[0].charAt(0).toUpperCase() + e[0].slice(1) : e[0], e[1], shift(e[2], [0, y, 0], 0, 0, 0, k)]; }); }
      function flatHorse(col, draft) { // the simple silhouette, a slab cut from the side view
        var shape = poly2([[-9, 0], [9, 0], [8, 6], [4, 13], [6, 15.4], [12.6, 12.4], [15, 15.4], [13, 19], [6, 28], [3, 31], [2.4, 35.6], [-1, 31.6], [-6, 29], [-10, 22], [-11.6, 12]]);
        return [['knight', col[0], keep('flatHorse' + draft, function () { return sculpt(less(slab(function (x, y) { return shape(x, y) - 0.6; }, 5, 1.2), function (x, y, z) { return Math.max(Math.hypot(x - 5, y - 24.4) - 1.2, 3.8 - Math.abs(z)); }), [-14, 0, -6], [17, 38, 6], cellOf(draft), { prop: 0.7 }); })]];
      }
      function buildChess(p, draft) {
        var M = new Model(), one = p.piece > 0, list = one ? [PIECES[p.piece - 1]] : PIECES, k = p.kingH / 72, gap = 4, x = 0;
        p.style = Math.round(p.style);
        list.forEach(function (kind) {
          var R = Math.max(SIZE[kind][0] * p.baseScale / 100, p.style === 5 ? 13.4 : 0, kind === 'knight' ? 13 : 0) * k;
          if (x) x += gap;
          chessPiece(p, kind, draft).forEach(function (e) { M.add(e[0], kind, e[1], shift(e[2], [x + R, 0, 0], 0, 0, 0, k)); });
          x += R * 2;
        });
        if (p.weight >= 1) M.entries.forEach(function (e) { // hollow the foot: swap the flat underside for one with a pocket
          var foot = e.name === e.bone && e.bone !== 'knight' || /Base$/.test(e.name);
          if (foot) e.tris = pocketed(e.tris, p.pocketDia / 2, p.pocketDepth);
        });
        return M;
      }
      // Cuts a round pocket with a 45 degree roof into the flat underside of a turned piece whose bottom is a fan around its middle.
      function pocketed(t, r, depth) {
        var y0 = BIG, i, rim = [], keepT = [], cx = 0, cz = 0;
        for (i = 1; i < t.length; i += 3) y0 = Math.min(y0, t[i]);
        for (i = 0; i < t.length; i += 9) {
          if (t[i + 1] - y0 < 1e-4 && t[i + 4] - y0 < 1e-4 && t[i + 7] - y0 < 1e-4) { cx = t[i]; cz = t[i + 2]; rim.push([t[i + 6], t[i + 8]]); } else for (var c = 0; c < 9; c++) keepT.push(t[i + c]);
        }
        if (rim.length < 3) return t;
        var R = Math.hypot(rim[0][0] - cx, rim[0][1] - cz), k = Math.min(r, R * 0.72) / R;
        function ringOf(s, y) { return rim.map(function (q) { return [cx + (q[0] - cx) * s, y0 + y, cz + (q[1] - cz) * s]; }); }
        var walls = [ringOf(0.02, depth + k * R * 1.15), ringOf(k, depth), ringOf(k, 0), ringOf(1, 0)], n = rim.length, top = [cx, y0 + depth + k * R * 1.18, cz];
        function push(a, b, d) { keepT.push(a[0], a[1], a[2], b[0], b[1], b[2], d[0], d[1], d[2]); }
        for (i = 0; i < n; i++) {
          var j = (i + 1) % n;
          push(top, walls[0][j], walls[0][i]);
          for (var q = 0; q < 3; q++) { push(walls[q][i], walls[q][j], walls[q + 1][j]); push(walls[q][i], walls[q + 1][j], walls[q + 1][i]); }
        }
        return new Float32Array(keepT);
      }
//#page
      // -----------------------------------------------------------------------
      // The page
      // -----------------------------------------------------------------------
      var KNIGHTS = ['Horse', 'Flat silhouette', 'Unicorn', 'Dragon', 'Sea horse'], TOPS = ['Cross', 'Orb', 'Spire'];
      function set(v) { return Object.assign({ piece: 0, style: 0, headScale: 100, collars: 0, kingTop: 0, knight: 0, kingH: 72, baseScale: 100, cMain: -1, cTrim: -1, cAccent: -1 }, v); }
      window.MM_GENERATOR = tabletopPage({
        build: buildChess, code: 'MM-074', category: 'TABLETOP // CHESS', title: 'Chess Piece Set', fileName: 'Chess_Set', minFrame: 150, view: [20, 14], table: 1.12, openGroups: ['Style', 'Set'], hint: 'Tap a piece to make a move', idle: ['hop', 'wobble', 'spin'], jump: 0.5, lookOnly: /^(knight|mane|horn|bridle|belly|bishop|queen)/,
        partNames: (function () {
          var o = { mane: 'Knight mane', knightEyes: 'Knight eyes', horn: 'Knight horn', bridle: 'Knight bridle', belly: 'Knight belly' };
          PIECES.forEach(function (k) {
            var K = k.charAt(0).toUpperCase() + k.slice(1); o[k] = K;
            [['Trim', 'rings'], ['Head', 'head'], ['Crown', 'crown'], ['Jewels', 'jewels'], ['Tip', 'tip'], ['Dome', 'dome'], ['Cross', 'top'], ['Roof', 'roof'], ['Base', 'foot'], ['Body', 'robe'], ['Hands', 'hands'], ['Sash', 'hem'], ['Eyes', 'eyes'], ['Cheeks', 'cheeks'], ['Hair', 'hair'], ['Hat', 'hat'], ['HatTrim', 'hat trim'], ['Hold', 'held item'], ['HoldTrim', 'held item trim']].forEach(function (q) { o[k + q[0]] = K + ' ' + q[1]; });
          });
          return o;
        })(),
        parameters: [
          choice('Style', 'style', 'Theme', THEMES), slider('Style', 'headScale', 'Head size', '%', 80, 125, 5, 100), choice('Style', 'collars', 'Collar rings', ['Theme default', 'None', 'One', 'Two'], 0, { showIf: function (p) { return p.style !== 5; } }),
          choice('Style', 'kingTop', 'King top', TOPS, 0, { showIf: function (p) { return p.style !== 5; } }), choice('Style', 'knight', 'Knight', KNIGHTS),
          choice('Set', 'piece', 'Pieces', ['All six', 'Pawn', 'Rook', 'Knight', 'Bishop', 'Queen', 'King']), slider('Set', 'kingH', 'King height', ' mm', 50, 110, 1, 72), slider('Set', 'baseScale', 'Base size', '%', 70, 130, 5, 100),
          slider('Set', 'facets', 'Facets (smooth ↔ faceted)', ' sides', 6, 72, 2, 72, { format: function (v) { return v >= 64 ? 'Very smooth' : v + ' sides'; }, showIf: function (p) { return p.style !== 4 && p.style !== 5; } }),
          choice('Weight', 'weight', 'Underside', ['Solid', 'Weight pocket']), slider('Weight', 'pocketDia', 'Pocket diameter', ' mm', 8, 24, 1, 14, { showIf: function (p) { return p.weight > 0; } }), slider('Weight', 'pocketDepth', 'Pocket depth', ' mm', 1, 5, 0.5, 3, { showIf: function (p) { return p.weight > 0; } })
        ],
        presets: [{ label: 'Just the knight', values: { piece: 3 } }],
        looks: [
          { label: 'Classic Staunton-style', values: set({}) }, { label: 'Ebony and gold', values: set({ cMain: C.onyx, cTrim: C.gold, cAccent: C.red }) }, { label: 'Modern', values: set({ style: 1 }) }, { label: 'Minimal', values: set({ style: 2, kingH: 70 }) },
          { label: 'Gothic night', values: set({ style: 3, kingH: 80, kingTop: 2, knight: 3 }) }, { label: 'Crystal', values: set({ style: 4, knight: 2 }) }, { label: 'Little heroes', values: set({ style: 5 }) }, { label: 'Rival heroes', values: set({ style: 5, cMain: C.red, cTrim: C.onyx, cAccent: C.sunny, knight: 3 }) },
          { label: 'Castle siege', values: set({ style: 6 }) }, { label: 'Elven court', values: set({ style: 7, knight: 2 }) }, { label: 'Under the sea', values: set({ style: 7, knight: 4, cMain: C.teal, cTrim: C.ivory, cAccent: C.rose }) }, { label: 'Travel size', values: set({ style: 2, kingH: 52, cMain: C.red }) }
        ],
        cats: [
          { key: 'style', label: 'Themes', items: THEMES, view: [20, 12], with: { piece: 6 } }, { key: 'knight', label: 'Knights', items: KNIGHTS, with: { piece: 3 }, view: [24, 14] },
          { key: 'kingTop', label: 'King tops', items: TOPS, with: { piece: 6 }, only: /^king(Head|Crown|Jewels|Dome|Cross)/, show: function (p) { return p.style !== 5; }, view: [20, 12] }, { key: 'piece', label: 'Pieces', items: ['All six', 'Pawn', 'Rook', 'Knight', 'Bishop', 'Queen', 'King'], view: [20, 12] }
        ],
        paints: [['Pieces', 'cMain'], ['Rings and crowns', 'cTrim'], ['Jewels and details', 'cAccent']],
        own: function (p, k) { return LOOK_OF[Math.round(p.style)][{ cMain: 0, cTrim: 1, cAccent: 2 }[k]]; },
        react: { style: ['party', null, ['star', 'spark'], 0.09], headScale: ['nod'], collars: ['swell', null, ['spark']], kingTop: ['spin', /^king$/, ['star']], knight: ['hop', /^knight$/, ['heart', 'star']], piece: ['drop', null, ['star'], 0.1], kingH: ['hop'], baseScale: ['wobble'], facets: ['spin'], weight: ['flip'], pocketDia: ['wobble'], pocketDepth: ['wobble'] },
        tap: function (b) { Stage.play({ pawn: 'hop', rook: 'slide', knight: 'flip', bishop: 'wobble', queen: 'spin', king: 'nod' }[b], [b]); Stage.burst([{ queen: 'heart', king: 'star', knight: 'star' }[b] || 'spark'], b, 5); Stage.knock([520, 430]); return true; },
        surprise: function () { return { piece: 0 }; }
      });
