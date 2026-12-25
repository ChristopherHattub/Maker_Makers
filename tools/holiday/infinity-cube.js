      // Eight cubes in a loop, joined by eight hinges printed in place, so the block folds round and round. The hinge layout was found by a search and checked
      // in simulation (tools/infinity-cube): do not move a hinge. Each hinge is three knuckles on one edge: two of one cube with the pin, one of its neighbour.
      var CUBES = [['#2f5bd8', '#ffffff', '#ffd23f'], ['#ffd23f', '#2f5bd8', '#ffffff'], ['#7cc7f5', '#ffffff', '#2f5bd8'], ['#ff8fc0', '#b79cf0', '#ffffff'], ['#b8bec9', '#2f5bd8', '#ffffff'], ['#8fe0c0', '#ffffff', '#ff8fc0'], ['#8a5a3c', '#fdf1d6', '#ffd23f']];
      var PAINTS = { cOne: /^cubeA/, cTwo: /^cubeB/, cPictures: /^pictures/ };
      var RING = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 1, 1], [1, 1, 1], [1, 0, 1], [0, 0, 1]];
      var HINGES = [[0, 1, 1, [2, 0, 0]], [1, 2, 2, [4, 2, 0]], [2, 3, 1, [2, 0, 0]], [3, 4, 1, [0, 0, 2]], [4, 5, 1, [2, 0, 4]], [5, 6, 2, [4, 2, 0]], [6, 7, 1, [2, 0, 4]], [7, 0, 1, [0, 0, 2]]];
      function buildCube(p, draft) {
        var S = p.cube, G = p.gap, P = S + G, c = p.clear, slide = Math.min(c, G - 0.05), solids = [], F = new Fig(p, draft, [-P - 4, P + 4, 0, 2 * P + 4, -P - 4, P + 4], 0.42), C = CUBES[p.scheme], half = P - G / 2;
        HINGES.forEach(function (h) {
          var ax = h[2], q = [0, 1, 2].filter(function (k) { return k !== ax; }), u = h[3][q[0]] * P / 2, v = h[3][q[1]] * P / 2, lo = RING[h[0]][ax] * P + G / 2, w = (S - 2 * c) / 3;
          function rod(a, b, r, owner, clip) { solids.push({ ax: ax, q: q, u: u, v: v, a: a, b: b, r: r, owner: owner, clip: clip }); }
          rod(lo, lo + w, p.knuckle, h[0], true); rod(lo + w + c, lo + 2 * w + c, p.knuckle, h[1]); rod(lo + 2 * w + 2 * c, lo + S, p.knuckle, h[0], true);
          rod(lo, lo + w + c, p.pin, h[0], true); rod(lo + w + c, lo + 2 * w + c, p.pin, h[0]); rod(lo + 2 * w + c, lo + S, p.pin, h[0], true);
        });
        function rodAt(s, X, more, along) { return Math.max(Math.hypot(X[s.q[0]] - s.u, X[s.q[1]] - s.v) - s.r - more, s.a - along - X[s.ax], X[s.ax] - s.b - along); }
        // The pictures: outlines on a cube face
        var R = S * p.emblem / 100, one = [null, davidLine2(R, R * 0.24), dreidel2(R), menorah2(R * 1.05), drop2(R * 0.95), null, null, null][p.design], letters = ['N', 'G', 'H', 'S'], pick = function (n) {
          if (p.design === 5) return heb2(letters[n % 4], R * 1.6); if (p.design === 6) return smile2(R);
          if (p.design === 7) return [davidLine2(R, R * 0.24), dreidel2(R), smile2(R), drop2(R * 0.95), heb2(letters[(n >> 1) % 4], R * 1.6), menorah2(R * 1.05)][n % 6];
          return one;
        };
        function smile2(r) { var a = disc2(r * 0.17), m = []; for (var i = 0; i < 8; i++) { var f = function (i) { var t = -1.1 + i * 2.2 / 8; return [Math.sin(t) * r * 0.62, 0.1 * r - Math.cos(t) * r * 0.62]; }; m.push(rod2(f(i), f(i + 1), r * 0.1, r * 0.1)); } return function (x, y) { var d = a(Math.abs(x) - r * 0.42, y - r * 0.4); for (var i = 0; i < 8; i++) d = Math.min(d, m[i](x, y)); return d; }; }
        var wide = p.design === 8 ? baked(davidLine2(S * 0.92, S * 0.17), -P - 1, -P - 1, P + 1, P + 1, 0.15) : p.design === 9 ? baked(smile2(S * 0.8), -P - 1, -P - 1, P + 1, P + 1, 0.15) : null, cache = {};
        RING.forEach(function (cell, i) {
          var o = cell.map(function (v) { return v * P + G / 2; }), mid = o.map(function (v) { return v + S / 2; }), own = solids.filter(function (s) { return s.owner === i; }), cuts = solids.filter(function (s) { return s.owner !== i && [0, 1, 2].every(function (k) { var a = k === s.ax ? s.a : (k === s.q[0] ? s.u : s.v) - s.r - 1, b = k === s.ax ? s.b : (k === s.q[0] ? s.u : s.v) + s.r + 1; return b > o[k] - 3 && a < o[k] + S + 3; }); }), X = [0, 0, 0], h = S / 2, ch = p.edge;
          function body(x, y, z) {
            X[0] = x + P; X[1] = y + G / 2; X[2] = z + P;
            var a = Math.abs(X[0] - mid[0]), b = Math.abs(X[1] - mid[1]), e = Math.abs(X[2] - mid[2]), d = Math.max(a, b, e) - h, j, env = Math.max(Math.abs(x), Math.abs(y + G / 2 - P), Math.abs(z)) - half;
            d = Math.max(d, (a + b - 2 * h + ch) * 0.707, (a + e - 2 * h + ch) * 0.707, (b + e - 2 * h + ch) * 0.707); if (d > 3.4 || d < -p.knuckle - 2.4) return d;
            for (j = 0; j < own.length; j++) { var r = rodAt(own[j], X, 0, 0); d = Math.min(d, own[j].clip ? Math.max(r, env) : r); }
            for (j = 0; j < cuts.length; j++) d = Math.max(d, -rodAt(cuts[j], X, c, slide));
            return d;
          }
          var faces = []; for (var a = 0; a < 3; a++) for (var s = 0; s < 2; s++) { var outer = cell[a] === s; if (wide && !outer) continue; faces.push([a, s, wide || (function (n) { var g = pick(n), key = p.design === 7 ? n % 6 + (n % 6 === 4 ? 10 * (n >> 1) : 0) : p.design === 5 ? n % 4 : 0; return cache[key] || (cache[key] = g && baked(g, -h, -h, h, h, 0.12)); })(i + a * 2 + s * 3)]); }
          function ink(x, y, z) { // the pictures, `depth` into the faces
            var best = 9, core = Math.max(Math.abs(x + P - mid[0]), Math.abs(y + G / 2 - mid[1]), Math.abs(z + P - mid[2])) - h; if (!p.design || core < -p.depth - 1.2 || core > 1.4) return 9;
            for (var f = 0; f < faces.length; f++) {
              var a = faces[f][0], s = faces[f][1], q = [x + P, y + G / 2, z + P], dep = s ? o[a] + S - q[a] : q[a] - o[a]; if (dep > p.depth + 1) continue;
              var w = wide ? [q[0] - P, q[1] - P, q[2] - P] : [q[0] - mid[0], q[1] - mid[1], q[2] - mid[2]], u = a === 0 ? (s ? -w[2] : w[2]) : a === 1 ? w[0] : (s ? w[0] : -w[0]), v = a === 1 ? (s ? -w[2] : w[2]) : w[1];
              best = Math.min(best, Math.max(faces[f][2](u, v), dep - p.depth));
            }
            return best;
          }
          F.on('cube'); var box = [o[0] - P - 4, o[0] - P + S + 4, 0, o[1] + S + 4, o[2] - P - 4, o[2] - P + S + 4], odd = (cell[0] + cell[1] + cell[2]) % 2;
          F.add('cube' + (odd ? 'B' : 'A') + i, p.design ? function (x, y, z) { var d = body(x, y, z); return d > 1 ? d : Math.max(d, -ink(x, y, z)); } : body, C[odd], { free: true, fine: 0.4, box: box });
          if (p.design && p.fill === 0) F.add('pictures' + i, function (x, y, z) { var q = ink(x, y, z); return q > 1.6 ? q : Math.max(body(x, y, z), q); }, p.scheme === 0 || p.scheme === 2 ? (odd ? C[0] : C[1]) : C[2], { free: true, fine: 0.4, box: box });
        });
        return F.done();
      }
      //#page
      holidayPage({
        code: 'MM-161', category: 'HANUKKAH // FIDGET', title: 'Hanukkah Infinity Cube', fileName: 'Infinity_Cube', minFrame: 60, extra: { printCheckOptions: { bridgeGap: 0.9 } }, idle: ['hop', 'wobble'],
        partNames: (function () { var o = {}; for (var i = 0; i < 8; i++) { o['cubeA' + i] = 'Cube ' + (i + 1); o['cubeB' + i] = 'Cube ' + (i + 1); o['pictures' + i] = 'Pictures ' + (i + 1); } return o; })(),
        styles: { view: [30, 26], hint: 'Fold it open, and open, and open again', cats: [{ key: 'design', label: 'Pictures' }, { key: 'fill', label: 'Picture style' }, { key: 'scheme', label: 'Colors' }] },
        paints: [['Four cubes', 'cOne'], ['Other four', 'cTwo'], ['Pictures', 'cPictures']],
        parameters: [opt('Style', 'design', 'Pictures', ['Plain', 'Star of David', 'Dreidel', 'Menorah', 'Flame', 'Dreidel letters', 'Smileys', 'A mix', 'One big star', 'One big smile'], 7), opt('Style', 'fill', 'Picture style', ['Flat color', 'Carved in'], 0, function (p) { return p.design > 0; }), opt('Style', 'scheme', 'Colors', ['Blue and white', 'Gold and blue', 'Sky', 'Candy', 'Silver', 'Mint', 'Chocolate'], 0),
          num('Cube', 'cube', 'One cube', 16, 30, 20, ' mm', 1), num('Cube', 'emblem', 'Picture size', 20, 33, 31, ' %', 1, function (p) { return p.design > 0; }), num('Cube', 'depth', 'Picture depth', 0.4, 1.2, 0.6, ' mm', 0.1, function (p) { return p.design > 0; }), num('Cube', 'edge', 'Beveled edges', 0, 1.4, 0.7, ' mm', 0.1),
          num('Hinges', 'knuckle', 'Hinge radius', 2.4, 3.2, 2.6, ' mm', 0.1), num('Hinges', 'pin', 'Pin radius', 0.9, 1.4, 1, ' mm', 0.1), num('Hinges', 'clear', 'Gap in the hinges', 0.35, 0.6, 0.45, ' mm', 0.05), num('Hinges', 'gap', 'Gap between the cubes', 0.4, 0.8, 0.5, ' mm', 0.05)],
        presets: [['Festival mix', {}], ['Star cube', { design: 1, scheme: 1 }], ['Letter blocks', { design: 5, scheme: 2 }], ['Smiley cube', { design: 6, scheme: 3 }], ['Big star', { design: 8, scheme: 4 }], ['Big smile', { design: 9, scheme: 5 }], ['Chocolate', { design: 2, scheme: 6 }], ['One color, carved', { design: 7, fill: 1, scheme: 0 }]],
        tap: function () { Stage.knock([262, 330, 392, 523]); return false; }
      }, buildCube);
