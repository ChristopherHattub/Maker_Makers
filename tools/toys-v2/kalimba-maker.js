      // =======================================================================
      // Kalimba Maker (source: tools/toys-v2/kalimba-maker.js): a thumb piano whose tines are cut into the playing board, so the whole instrument
      // prints in place with no supports, playing face down on the bed. The walls grow up from the board and lean in at 42 degrees to an open sound hole.
      // Plan coordinates: u to the right, v towards the head of the animal. The tines root at v = 0 and reach to -v. Depth is measured from the playing face.
      // =======================================================================
      var NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
      var SCALES = [[0, 2, 4, 5, 7, 9, 11], [0, 2, 3, 5, 7, 8, 10], [0, 2, 4, 7, 9], [0, 3, 5, 7, 10], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]], SCALE_NAMES = ['Major', 'Natural minor', 'Major pentatonic', 'Minor pentatonic', 'Chromatic'];
      var PLA_C = 1581, INK = 0.6, MIN_TINE = 12, SLOPE = 0.86, TAB = 5; // speed of sound in printed PLA (m/s), depth of the coloured inlays, shortest tine, roof inset per mm (41 degrees), root of a tine under the bar
      var BODIES = ['Classic', 'Bear', 'Cat', 'Bunny', 'Frog', 'Panda', 'Pig', 'Owl', 'Unicorn', 'Monster', 'Robot', 'Dino', 'Strawberry', 'Cloud', 'Flower'];
      var PICTURES = ['None', 'Hearts', 'Stars', 'Flowers', 'Moon and stars', 'Leaves', 'Music notes', 'Waves', 'Dots'], TINES = ['Rainbow', 'Pastel', 'Two colours', 'Gold', 'Silver', 'Sunset', 'Ocean', 'Forest'];
      var TINE_SETS = [[C.red, C.ember, C.sunny, C.moss, C.sky, C.blue, C.violet], [C.rose, C.sunny, C.mint, C.sky, C.lilac], [C.snow, C.sunny], [C.gold], [C.silver], [C.sunny, C.ember, C.red, C.wine], [C.mint, C.teal, C.sky, C.blue], [C.sand, C.moss, C.forest]];
      //  board, body, ink (letters), inlays 1 to 4
      var BODY_OWN = [[C.oak, C.walnut, C.walnut, C.ivory, C.red, C.sunny, C.onyx], [C.oak, C.walnut, C.walnut, C.ivory, C.onyx, C.rose, C.snow], [C.grey, C.silver, C.onyx, C.rose, C.onyx, C.snow, C.snow], [C.snow, C.rose, C.rose, C.rose, C.onyx, C.rose, C.snow], [C.moss, C.forest, C.forest, C.snow, C.onyx, C.rose, C.snow], [C.snow, C.onyx, C.onyx, C.onyx, C.onyx, C.rose, C.snow], [C.rose, C.wine, C.wine, C.lilac, C.onyx, C.red, C.snow], [C.walnut, C.oak, C.sand, C.ivory, C.onyx, C.ember, C.snow],
        [C.snow, C.lilac, C.violet, C.sunny, C.onyx, C.rose, C.lilac], [C.violet, C.midnight, C.lilac, C.snow, C.onyx, C.moss, C.sunny], [C.sky, C.blue, C.blue, C.midnight, C.mint, C.red, C.sunny], [C.mint, C.teal, C.teal, C.violet, C.onyx, C.rose, C.snow], [C.red, C.wine, C.snow, C.moss, C.onyx, C.rose, C.sunny], [C.snow, C.sky, C.blue, C.sky, C.onyx, C.rose, C.snow], [C.sunny, C.ember, C.walnut, C.rose, C.onyx, C.ember, C.snow]];

      // The tines from left to right: { name, oct, midi, f, L }. Free length from beam theory: f = 0.16155 t c / L^2 for a flat tine of thickness t.
      function tuning(p) {
        var n = Math.round(p.tines), S = SCALES[Math.round(p.scale)], notes = [], c = PLA_C * Math.sqrt(p.stiff / 100), k, j, pos = new Array(n), mid = Math.floor(n / 2);
        for (k = 0; k < n; k++) {
          var midi = 12 * (Math.round(p.octave) + 1) + Math.round(p.key) + S[k % S.length] + 12 * Math.floor(k / S.length), f = 440 * Math.pow(2, (midi - 69) / 12);
          notes.push({ name: NAMES[midi % 12], oct: Math.floor(midi / 12) - 1, midi: midi, rank: k, f: f, L: Math.max(MIN_TINE, 1000 * Math.sqrt(0.16155 * (p.thick / 1000) * c / f)) });
        }
        if (Math.round(p.layout) === 1) return notes;
        pos[mid] = notes[0]; // the traditional order: lowest in the middle, then left and right in turn
        for (j = 1; j <= mid; j++) pos[mid - j] = notes[2 * j - 1];
        for (j = 1; j <= n - 1 - mid; j++) pos[mid + j] = notes[2 * j];
        return pos;
      }
      function rrect(cu, cv, a, b, r, n) { // rounded rectangle, n + 1 points in every corner, counter-clockwise
        r = Math.max(0.05, Math.min(r, a - 0.01, b - 0.01)); var o = [], i, k;
        for (i = 0; i < 4; i++) for (k = 0; k <= n; k++) { var t = (i + k / n) * PI / 2; o.push([cu + (i === 0 || i === 3 ? a - r : r - a) + r * Math.cos(t), cv + (i < 2 ? b - r : r - b) + r * Math.sin(t)]); }
        return o;
      }
      // What a body adds to the rounded box: { extra: outline or null, ink: [[inlay colour 0-3, outline]] }. w: half width of the box, e: half height of the forehead, (0, c): its middle, T: the top edge, B: the bottom edge.
      function character(k, w, e, c, T, B) {
        var extra = [], ink = [], ex = Math.min(w * 0.44, e * 2.1), i;
        function A(f) { extra.push(f); } function I(col, f) { ink.push([col, f]); }
        function pair(f, x, y, rot, s) { return sym2(at2(f, x, y, rot, s)); }
        function smile(x, y, r, th) { return at2(cut2(ring2(r, th), at2(box2(r * 2, r, 0), 0, r * 0.72)), x, y); }
        function eyes(r, dx, dy) { var x = dx || ex, y = c + (dy || 0); I(1, sym2(at2(ell2([0, 0], [r, r * 1.18]), x, y))); I(3, or2(at2(disc2(r * 0.36), x + r * 0.32, y + r * 0.45), at2(disc2(r * 0.36), -x + r * 0.32, y + r * 0.45))); }
        function cheeks(col) { I(col, sym2(at2(ell2([0, 0], [e * 0.3, e * 0.2]), ex + e * 0.62, c - e * 0.42))); }
        function feet() { A(sym2(at2(ell2([0, 0], [Math.min(w * 0.3, 16), 9]), w * 0.55, B + 1))); }
        var er = clamp(w * 0.3, 11, 19);
        if (k === 1 || k === 5) { A(pair(disc2(er), w * 0.72, T - 1)); if (k === 1) I(0, pair(disc2(er * 0.56), w * 0.72, T + 1)); else { I(0, pair(disc2(er * 0.72), w * 0.72, T)); I(0, pair(ell2([0, 0], [e * 0.62, e * 0.72]), ex, c - e * 0.06, 28)); } if (k === 1) I(0, at2(ell2([0, 0], [e * 0.95, e * 0.62]), 0, c - e * 0.3)); if (k === 5) I(3, pair(disc2(e * 0.36), ex, c)); I(1, at2(ell2([0, 0], [e * 0.3, e * 0.2]), 0, c - e * 0.06)); I(1, or2(smile(-e * 0.22, c - e * 0.42, e * 0.22, 0.55), smile(e * 0.22, c - e * 0.42, e * 0.22, 0.55))); if (k === 1) eyes(e * 0.26, ex, e * 0.06); else { I(1, pair(disc2(e * 0.24), ex - e * 0.04, c + e * 0.02)); I(3, or2(at2(disc2(e * 0.09), ex + e * 0.05, c + e * 0.1), at2(disc2(e * 0.09), -ex + e * 0.13, c + e * 0.1))); } cheeks(2); feet(); }
        else if (k === 2) { var ear = poly2([[-er * 0.95, -er], [er * 0.95, -er], [er * 0.25, er * 1.15], [-er * 0.05, er * 1.15]]); A(pair(ear, w * 0.66, T + er * 0.4, -10)); I(0, pair(ear, w * 0.66, T + er * 0.15, -10, 0.55)); eyes(e * 0.28); I(0, at2(poly2([[-e * 0.2, e * 0.1], [e * 0.2, e * 0.1], [0, -e * 0.14]]), 0, c - e * 0.12)); I(1, or2(smile(-e * 0.2, c - e * 0.34, e * 0.2, 0.55), smile(e * 0.2, c - e * 0.34, e * 0.2, 0.55))); I(1, sym2(or2(rod2([ex + e * 0.75, c - e * 0.24], [ex + e * 1.5, c - e * 0.12], 0.6), rod2([ex + e * 0.75, c - e * 0.52], [ex + e * 1.45, c - e * 0.62], 0.6)))); I(1, or2(rod2([0, T - 7], [0, T - 2.6], 0.9), sym2(rod2([5, T - 6.2], [5.8, T - 2.8], 0.8)))); feet(); }
        else if (k === 3) { A(pair(ell2([0, 0], [er * 0.62, er * 1.7]), w * 0.42, T + er * 1.25, -10)); I(0, pair(ell2([0, 0], [er * 0.32, er * 1.25]), w * 0.42, T + er * 1.35, -10)); eyes(e * 0.27); I(2, at2(ell2([0, 0], [e * 0.2, e * 0.14]), 0, c - e * 0.1)); I(1, or2(smile(-e * 0.2, c - e * 0.4, e * 0.2, 0.55), smile(e * 0.2, c - e * 0.4, e * 0.2, 0.55))); cheeks(2); feet(); }
        else if (k === 4) { A(pair(disc2(er * 0.95), w * 0.52, T + er * 0.1)); I(0, pair(disc2(er * 0.68), w * 0.52, T + er * 0.16)); I(1, pair(disc2(er * 0.4), w * 0.5, T + er * 0.12)); I(3, or2(at2(disc2(er * 0.13), w * 0.5 + er * 0.14, T + er * 0.28), at2(disc2(er * 0.13), -w * 0.5 + er * 0.14, T + er * 0.28))); I(1, smile(0, c + e * 1.7, e * 2.3, 0.7)); I(1, pair(disc2(0.9), e * 0.3, c + e * 0.35)); cheeks(2); feet(); }
        else if (k === 6) { A(pair(poly2([[-er * 0.9, -er * 0.8], [er * 0.9, -er * 0.8], [er * 0.62, er * 0.8], [er * 0.1, er * 0.95]]), w * 0.7, T + er * 0.3, -16)); I(0, pair(poly2([[-er * 0.9, -er * 0.8], [er * 0.9, -er * 0.8], [er * 0.62, er * 0.8], [er * 0.1, er * 0.95]]), w * 0.7, T + er * 0.15, -16, 0.5)); I(0, at2(ell2([0, 0], [e * 0.72, e * 0.52]), 0, c - e * 0.14)); I(1, pair(ell2([0, 0], [e * 0.13, e * 0.2]), e * 0.28, c - e * 0.14)); eyes(e * 0.25, ex, e * 0.1); cheeks(2); feet(); }
        else if (k === 7) { A(pair(poly2([[-er * 0.8, -er], [er * 0.9, -er], [er * 0.9, er * 0.9]]), w * 0.62, T + er * 0.45)); I(0, pair(disc2(e * 0.72), Math.min(ex, e * 0.95), c)); I(1, pair(disc2(e * 0.42), Math.min(ex, e * 0.95), c)); I(3, or2(at2(disc2(e * 0.13), Math.min(ex, e * 0.95) + e * 0.15, c + e * 0.17), at2(disc2(e * 0.13), -Math.min(ex, e * 0.95) + e * 0.15, c + e * 0.17))); I(2, at2(poly2([[-e * 0.24, e * 0.12], [e * 0.24, e * 0.12], [0, -e * 0.42]]), 0, c - e * 0.22)); I(0, sym2(or2.apply(null, [0, 1, 2].map(function (j) { return smile(w - 9 - j * 8, c + e * (0.75 - (j % 2) * 0.3), 2.6, 0.6); })))); feet(); }
        else if (k === 8) { A(at2(poly2([[-e * 0.42, 0], [e * 0.42, 0], [0, e * 2.1]]), 0, T - 2)); I(0, at2(poly2([[-e * 0.3, 0], [e * 0.3, 0], [0, e * 1.6]]), 0, T)); A(pair(poly2([[-er * 0.6, -er], [er * 0.6, -er], [er * 0.2, er * 0.8]]), w * 0.68, T + er * 0.4, -14)); I(2, pair(poly2([[-er * 0.6, -er], [er * 0.6, -er], [er * 0.2, er * 0.8]]), w * 0.68, T + er * 0.2, -14, 0.5)); [[-0.5, 2], [-0.26, 3], [0.26, 2], [0.5, 3]].forEach(function (q) { I(q[1], at2(ell2([0, 0], [e * 0.34, e * 0.46]), q[0] * e * 2.1, T - e * 0.42, q[0] * 40)); }); I(1, pair(cut2(ring2(e * 0.26, 0.7), at2(box2(e, e * 0.3, 0), 0, -e * 0.22)), ex, c - e * 0.28)); cheeks(2); I(1, smile(0, c - e * 0.3, e * 0.26, 0.6)); feet(); }
        else if (k === 9) { A(pair(poly2([[-er * 0.5, -er], [er * 0.6, -er], [er * 0.85, er * 0.8]]), w * 0.6, T + er * 0.5)); I(3, pair(poly2([[-er * 0.5, -er], [er * 0.6, -er], [er * 0.85, er * 0.8]]), w * 0.6 + 1, T + er * 0.72, 0, 0.55)); I(0, at2(disc2(e * 0.72), 0, c + e * 0.12)); I(2, at2(disc2(e * 0.46), 0, c + e * 0.1)); I(1, at2(disc2(e * 0.27), 0, c + e * 0.1)); I(1, smile(ex + e * 0.6, c + e * 0.1, e * 0.5, 0.9)); I(0, at2(poly2([[-1.6, 0], [1.6, 0], [0, -3.4]]), ex + e * 0.6, c - e * 0.38)); I(2, or2(at2(disc2(3), -w + 9, c), at2(disc2(1.9), -w + 15, c - e * 0.6), at2(disc2(2.2), -w + 14, c + e * 0.55))); feet(); }
        else if (k === 10) { A(or2(at2(box2(2.4, 7, 0.5), 0, T + 5), at2(disc2(5.6), 0, T + 14))); I(2, at2(disc2(3.6), 0, T + 14)); A(sym2(at2(box2(5, 9, 2), w + 2, c))); I(3, sym2(at2(box2(1.7, 5, 1), w + 3.6, c))); var pw = Math.min(w - 8, e * 3); I(0, at2(box2(pw, e * 0.82, 3.4), 0, c)); I(1, pair(box2(e * 0.24, e * 0.34, 1.6), pw * 0.5, c + e * 0.12)); I(1, or2(at2(box2(e * 0.5, 0.8, 0.4), 0, c - e * 0.36), pair(box2(0.8, e * 0.16, 0.4), e * 0.5, c - e * 0.24))); feet(); }
        else if (k === 11) { for (i = 0; i < 5; i++) { var x = (i - 2) * Math.min(w * 0.36, 17), q = 1 - Math.abs(i - 2) * 0.16; A(at2(poly2([[-9 * q, -4], [9 * q, -4], [0, 15 * q]]), x, T)); I(0, at2(poly2([[-6 * q, -1], [6 * q, -1], [0, 10.6 * q]]), x, T)); } eyes(e * 0.28); I(1, pair(disc2(1), e * 0.28, c - e * 0.12)); I(1, smile(0, c + e * 0.1, e * 0.7, 0.65)); cheeks(2); I(0, sym2(or2(at2(disc2(2.4), w - 7, B + 9), at2(disc2(1.7), w - 13, B + 6)))); feet(); }
        else if (k === 12) { for (i = 0; i < 5; i++) { var a = (i - 2) * 27; A(at2(ell2([0, 0], [6.6, 15]), (i - 2) * Math.min(w * 0.3, 14), T + 2, a)); I(0, at2(ell2([0, 0], [5, 13]), (i - 2) * Math.min(w * 0.3, 14), T + 2.4, a)); } A(at2(box2(2.6, 9, 1.5), 1, T + 13, 12)); I(0, at2(box2(1.4, 7, 1), 1, T + 14, 12)); eyes(e * 0.25, ex, -e * 0.22); I(1, smile(0, c - e * 0.1, e * 0.4, 0.65)); cheeks(2); I(3, sym2(or2.apply(null, [[w - 6, B + 12], [w - 8, B + 28], [w - 5.4, B + 44], [w * 0.42, B + 4.2]].map(function (q) { return at2(ell2([0, 0], [1.1, 2]), q[0], q[1], 12); })))); }
        else if (k === 13) { [[0, T + 1, 0.42], [0.52, T - 3, 0.34], [0.95, T - 14, 0.24]].forEach(function (q, j) { A(j ? pair(disc2(w * q[2]), w * q[0], q[1]) : at2(disc2(w * q[2]), 0, q[1])); }); A(pair(disc2(w * 0.24), w * 0.95, (T + B) / 2 - 4)); A(pair(disc2(w * 0.22), w * 0.9, B + 12)); I(0, sym2(or2(at2(smile(0, 0, w * 0.2, 1.1), w * 0.5, T + 4, 180), at2(smile(0, 0, w * 0.12, 1), w * 0.94, c, 90)))); eyes(e * 0.28); I(1, smile(0, c, e * 0.42, 0.65)); cheeks(2); }
        else if (k === 14) { var n = 14, H = (T - B) / 2, m = (T + B) / 2; for (i = 0; i < n; i++) { var t = (i + 0.5) / n * TAU, px = Math.cos(t), py = Math.sin(t), s = 1 / Math.pow(Math.pow(Math.abs(px), 5) + Math.pow(Math.abs(py), 5), 0.2); A(at2(ell2([0, 0], [w * 0.2, w * 0.2]), px * s * w, m + py * s * H)); I(0, at2(ell2([0, 0], [w * 0.15, w * 0.15]), px * s * (w + 3), m + py * s * (H + 3))); } eyes(e * 0.27); I(1, smile(0, c, e * 0.42, 0.65)); cheeks(2); }
        return { extra: extra.length ? or2.apply(null, extra) : null, ink: ink };
      }
      function emblem(k, w, e, c) { // the picture row of the classic box
        var n = Math.max(1, Math.floor(w * 2 / (e * 2.6))), l = [], m = [], i, r = e * 0.62;
        for (i = 0; i < n; i++) {
          var x = (i - (n - 1) / 2) * e * 2.5, o = i % 2;
          if (k === 1) (o ? m : l).push(at2(heart2(r * 0.95), x, c)); else if (k === 2) (o ? m : l).push(at2(star2(5, r * 1.15, r * 0.54), x, c)); else if (k === 3) { l.push(at2(fan2(6, at2(ell2([0, 0], [r * 0.34, r * 0.46]), 0, r * 0.7)), x, c)); m.push(at2(disc2(r * 0.38), x, c)); }
          else if (k === 4) (o ? m : l).push(o || n === 1 ? at2(cut2(disc2(r), at2(disc2(r * 0.86), r * 0.5, r * 0.26)), x, c) : at2(star2(5, r * 0.85, r * 0.38), x, c)); else if (k === 5) (o ? m : l).push(at2(function (x, y) { return SIGNS.Leaf(x / r, y / r) * r; }, x, c, o ? 50 : -30));
          else if (k === 6) (o ? m : l).push(at2(or2(at2(ell2([0, 0], [r * 0.42, r * 0.32]), -r * 0.4, -r * 0.7, -20), rod2([-r * 0.06, -r * 0.62], [-r * 0.06, r * 0.8], 0.8), rod2([-r * 0.06, r * 0.8], [r * 0.62, r * 0.36], 1.3)), x, c)); else if (k === 8) (o ? m : l).push(at2(disc2(r * 0.6), x, c));
        }
        if (k === 7) { l = [function (x, y) { return Math.max(Math.abs(y - c - e * 0.35 - e * 0.25 * Math.sin(x / e * 1.6)) - e * 0.16, Math.abs(x) - w + 7); }]; m = [function (x, y) { return Math.max(Math.abs(y - c + e * 0.35 - e * 0.25 * Math.sin(x / e * 1.6)) - e * 0.16, Math.abs(x) - w + 7); }]; }
        return [l.length ? [1, or2.apply(null, l)] : null, m.length ? [2, or2.apply(null, m)] : null].filter(Boolean);
      }
      // A plate from depth 0 (the playing face, up) to t: cut: loops right through it, pits: shapes sunk by d. One closed surface.
      function pitted(outer, cut, pits, d, t, H) {
        var o = [];
        function lid(loop, holes, depth, up) { var T = ears(loop, holes); for (var i = 0; i < T.tris.length; i += 3) { var q = [T.tris[i], T.tris[up ? i + 1 : i + 2], T.tris[up ? i + 2 : i + 1]]; q.forEach(function (j) { o.push(T.pts[j][0], H - depth, -T.pts[j][1]); }); } }
        function side(l, a, b) { for (var i = 0; i < l.length; i++) { var p = l[i], q = l[(i + 1) % l.length]; o.push(p[0], H - b, -p[1], q[0], H - b, -q[1], q[0], H - a, -q[1], p[0], H - b, -p[1], q[0], H - a, -q[1], p[0], H - a, -p[1]); } } // solid on the left of the loop
        var P = pits.map(function (s) { return loop2(s.outer, false); });
        lid(outer, cut.concat(P), 0, true); lid(outer, cut, t, false); side(outer, 0, t); cut.forEach(function (l) { side(l, 0, t); });
        pits.forEach(function (s, i) { lid(s.outer, s.holes, d, true); side(P[i], 0, d); s.holes.forEach(function (h) { var r = loop2(h, true); lid(r, [], 0, true); side(r, 0, d); }); });
        return new Float32Array(o);
      }
      function layoutK(p) {
        var g = p.gap, w = p.tineW, tn = tuning(p), n = tn.length, pitch = w + g, L = { tn: tn, n: n, pitch: pitch, x: [], Lmax: 0, t: p.thick }, i, j, k, body = Math.round(p.body);
        for (i = 0; i < n; i++) { L.x.push((i - (n - 1) / 2) * pitch); L.Lmax = Math.max(L.Lmax, tn[i].L); }
        var mode = Math.round(p.labels), top = 0, put = []; L.labels = [];
        if (mode) for (i = 0; i < n; i++) { // every name sits past the tip of its tine, clear of the slits and of the other names
          var s = letters(tn[i].name + (mode === 2 ? tn[i].oct : ''), p.labelSize, 2 * pitch - 1.2), a = L.x[i] - s.w / 2, b = L.x[i] + s.w / 2, near = 0, z;
          for (j = 0; j < n; j++) if (L.x[j] + w / 2 + g > a && L.x[j] - w / 2 - g < b) near = Math.max(near, tn[j].L);
          z = near + g + 1.2;
          for (k = 0; k < 8; k++) { var hop = false; put.forEach(function (r) { if (a < r[1] + 0.6 && b > r[0] - 0.6 && z < r[3] + 0.8 && z + s.h > r[2] - 0.8) { z = r[3] + 0.8; hop = true; } }); if (!hop) break; }
          put.push([a, b, z, z + s.h]); top = Math.max(top, z + s.h); L.labels.push([s, L.x[i], -(z + s.h / 2)]);
        }
        L.head = body ? clamp(p.head, 20, 60) : Math.max(p.head * 0.62, 17);
        L.wl = p.wall; L.a = (n * w + (n + 1) * g) / 2 + p.margin + p.wall; L.top = L.head + p.wall; L.bottom = -(L.Lmax + g + Math.max(9, top + 1.6 - L.Lmax - g)) - p.wall;
        L.b = (L.top - L.bottom) / 2; L.cv = (L.top + L.bottom) / 2; L.r = clamp(body === 10 ? Math.min(p.corner, 10) : body ? Math.max(p.corner, 22) : p.corner, 2, Math.min(L.a, L.b) - 1);
        L.y0 = p.thick + Math.max(p.hold, 3); var c = 1 / Math.sqrt(1 + SLOPE * SLOPE); L.whs = p.wall / c; L.dmax = Math.max(0.6, L.b - p.hole / 2 - L.whs); if (L.a - L.whs - L.dmax < p.hole / 2) L.dmax = Math.max(0.6, L.a - p.hole / 2 - L.whs);
        L.H = L.y0 + L.dmax / SLOPE; L.lift = L.H;
        return L;
      }
      function buildKalimba(p) {
        var M = new Model(), L = layoutK(p), n = L.n, w = p.tineW, g = p.gap, t = p.thick, H = L.H, body = Math.round(p.body), O = BODY_OWN[body], key = ['kal', p.body, p.picture, p.key, p.scale, p.octave, p.tines, p.layout, p.labels, p.labelSize, w, g, t, p.stiff, p.wall, p.hold, p.hole, p.corner, p.margin, p.head, p.barD, p.barH].join(), d = Math.min(INK, t * 0.4);
        function make(name, f) { return keep(key + name, f); }
        var core = function (x, y) { return at2(box2(L.a, L.b, L.r), 0, L.cv)(x, y); }, e = (L.head - TAB) / 2 + 0.4, fc = (L.top + TAB) / 2 + 0.4, ch = character(body, L.a, e, fc, L.top, L.bottom), ink = body ? ch.ink : emblem(Math.round(p.picture), L.a - 8, (L.top - TAB) / 2 - 0.6, fc);
        var far = [[-L.a - 45, L.bottom - 45], [L.a + 45, L.top + 62]], sil = ch.extra ? or2(core, ch.extra) : core;
        // The hole in the board: the field of the tines with a tab above every one
        var field = [], i, hw = w / 2;
        for (i = 0; i <= n; i++) { // along the tips
          var a = i ? L.x[i - 1] + hw : L.x[0] - hw - g, b = i < n ? L.x[i] - hw : L.x[n - 1] + hw + g, s = Math.max(i ? L.tn[i - 1].L : 0, i < n ? L.tn[i].L : 0) + g;
          field.push([a, -s], [b, -s]); if (i < n) field.push([b, -L.tn[i].L - g], [b + w, -L.tn[i].L - g]);
        }
        field.push([L.x[n - 1] + hw + g, 0]);
        for (i = n - 1; i >= 0; i--) field.push([L.x[i] + hw, 0], [L.x[i] + hw, TAB], [L.x[i] - hw, TAB], [L.x[i] - hw, 0]);
        field.push([L.x[0] - hw - g, 0]);
        field = simple(loop2(field, false), 0.0005);
        var board = tint(p.cBoard, O[0]), shell = tint(p.cBody, O[1]);
        function edge() { return keep(key + 'sil', function () { return cutout(sil, far[0], far[1], 0.7, { tol: 0.04 }); }); }
        var room = function (x, y) { return Math.max(sil(x, y) + 1.4, TAB + 1.2 - y - (Math.abs(x) > L.x[n - 1] + hw + g + 1 ? 999 : 0)); }; // inlays stay on the board
        var mask = ink.length ? function (x, y) { for (var m = 99, j = 0; j < ink.length; j++) m = Math.min(m, ink[j][1](x, y)); return Math.max(m, room(x, y)); } : null;
        var names = L.labels.reduce(function (l, q) { return l.concat(moved(q[0], q[1], q[2])); }, []);
        M.add('board', 'body', board, make('board', function () { var S = edge(), pits = mask ? cutout(mask, far[0], far[1], 0.4, { tol: 0.025, min: 0.8 }) : []; return pitted(S[0].outer, [field], pits.concat(names), d, t, H); }));
        for (i = 0; i < 4; i++) (function (c) {
          if (!ink.some(function (q) { return q[0] === c; })) return;
          M.add('inlay' + (c + 1), 'body', tint(p['cInk' + (c + 1)], O[3 + c]), make('ink' + c, function () { var s = cutout(function (x, y) { for (var m = 99, j = 0; j < ink.length; j++) { var v = ink[j][1](x, y); m = ink[j][0] === c ? Math.min(m, v) : Math.max(m, -v); } return Math.max(m, room(x, y)); }, far[0], far[1], 0.4, { tol: 0.025, min: 0.8 }); return s.length ? prism(s, H - d, H) : new Float32Array(0); }));
        })(i);
        if (names.length) M.add('names', 'body', tint(p.cNames, O[2]), make('names', function () { return prism(names, H - d, H); }));
        // Tines, each one its own part so that it can have its own colour and swing
        var set = TINE_SETS[Math.round(p.tineSet)];
        L.tn.forEach(function (q, i) {
          var c = Math.min(w * 0.36, 2.2), l = [[L.x[i] - hw, TAB], [L.x[i] - hw, c - q.L], [L.x[i] - hw + c * 0.4, c * 0.4 - q.L], [L.x[i] - hw + c, -q.L], [L.x[i] + hw - c, -q.L], [L.x[i] + hw - c * 0.4, c * 0.4 - q.L], [L.x[i] + hw, c - q.L], [L.x[i] + hw, TAB]];
          M.add('tine' + (i + 1), 'tine' + i, tint(p.cTines, set[(set.length < 3 ? i : q.rank) % set.length]), make('t' + i, function () { return prism([{ outer: l, holes: [] }], H - t, H); }));
        });
        // The bar over the roots, and the resonator: one closed surface from the board down to the sound hole and back up inside
        M.add('bridge', 'body', shell, make('bar', function () { var top = t + Math.min(p.barH, Math.max(p.hold, 3) - 1.3); return prism(cutout(function (x, y) { return Math.max(core(x, y) + L.wl / 2, 0.5 - y, y - Math.max(p.barD, TAB + 2)); }, [-L.a, -1], [L.a, 40], 0.5, { tol: 0.03, exact: true }), H - top, H - t + 0.8); }));
        M.add('body', 'body', shell, make('body', function () {
          var N = 10, S = clamp(Math.ceil(L.dmax / 1.8), 4, 24), out = [], inn = [], k = L.y0 - (L.whs - L.wl) / SLOPE, j;
          function ring(o, y) { return atY(rrect(0, L.cv, L.a - o, L.b - o, L.r - o, N), H - y); }
          out.push(ring(0, t), ring(0, L.y0)); inn.push(ring(L.wl, t), ring(L.wl, k));
          for (j = 1; j <= S; j++) { out.push(ring(L.dmax * j / S, L.y0 + L.dmax / SLOPE * j / S)); inn.push(ring(L.wl + (L.dmax + L.whs - L.wl) * j / S, k + (L.y0 + L.dmax / SLOPE - k) * j / S)); }
          return tubeOf(out.concat(inn.reverse()));
        }));
        if (ch.extra) M.add('ears', 'body', board, make('ears', function () { // the parts outside the box get a rounded back, 8 mm thick in all
          return shift(prism(cutout(function (x, y) { return Math.max(sil(x, y), -core(x, y) - 0.8); }, far[0], far[1], 0.7, { tol: 0.04, min: 4 }), t - 0.4, Math.min(8, L.y0), 1.2).map(function (v, i) { return i % 3 === 2 ? -v : v; }), [0, H, 0], 180);
        }));
        M.L = { p: p, n: n, tn: L.tn, x: L.x, H: H, print: { body: [[0, H, 0], 180] } };
        for (i = 0; i < n; i++) M.L.print['tine' + i] = [[0, H, 0], 180];
        return M;
      }
//#page
      // -----------------------------------------------------------------------
      // The page: tap a tine to hear it, or let the kalimba play a tune
      // -----------------------------------------------------------------------
      var audio = null, swing = {}, tune = { list: null, at: 0, next: 0 };
      function pluck(f) { // the note of the formula, with a faint, short second bending mode at 6.27 times the pitch
        try {
          var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
          if (!audio) audio = new AC(); if (audio.state === 'suspended') audio.resume();
          var now = audio.currentTime, master = audio.createGain(); master.gain.value = 0.3; master.connect(audio.destination);
          [[1, 0.7, 1.8], [6.267, 0.12, 0.25]].forEach(function (m) {
            if (f * m[0] > 12000) return;
            var o = audio.createOscillator(), a = audio.createGain(); o.type = 'sine'; o.frequency.value = f * m[0];
            a.gain.setValueAtTime(0.0001, now); a.gain.exponentialRampToValueAtTime(m[1], now + 0.004); a.gain.exponentialRampToValueAtTime(0.0001, now + m[2]);
            o.connect(a); a.connect(master); o.start(now); o.stop(now + m[2] + 0.05);
          });
        } catch (err) { /* no audio here: the model still works */ }
      }
      function strike(i, L) { swing[i] = 1; pluck(L.tn[i].f); Stage.burst(['star', 'heart', 'spark'], 'tine' + i, 3); }
      var TUNES = [['Twinkle, twinkle', '1 1 5 5 6 6 5- 4 4 3 3 2 2 1- 5 5 4 4 3 3 2- 5 5 4 4 3 3 2- 1 1 5 5 6 6 5- 4 4 3 3 2 2 1-'], ['Ode to Joy', '3 3 4 5 5 4 3 2 1 1 2 3 3. 2, 2- 3 3 4 5 5 4 3 2 1 1 2 3 2. 1, 1-'], ['Jingle Bells', '3 3 3- 3 3 3- 3 5 1. 2, 3- 0 4 4 4. 4, 4 3 3 3, 3, 3 2 2 3 2- 5-'], ['Mary had a little lamb', '3 2 1 2 3 3 3- 2 2 2- 3 5 5- 3 2 1 2 3 3 3 3 2 2 3 2 1-'], ['London Bridge', '5. 6, 5 4 3 4 5- 2 3 4- 3 4 5- 5. 6, 5 4 3 4 5- 2- 5- 3 1-'], ['Up and down', 'scale']];
      function playTune(i, L) {
        var order = L.tn.map(function (q, k) { return k; }).sort(function (a, b) { return L.tn[a].rank - L.tn[b].rank; }), low = L.tn[order[0]].midi, list = [];
        if (TUNES[i][1] === 'scale') order.concat(order.slice(0, -1).reverse()).forEach(function (k) { list.push([k, 0.24]); });
        else TUNES[i][1].split(' ').forEach(function (s) { // the nearest tine for every note of the major scale
          var deg = parseInt(s, 10), len = /-/.test(s) ? 2 : /\./.test(s) ? 1.5 : /,/.test(s) ? 0.5 : 1, m = low + [0, 0, 2, 4, 5, 7, 9][deg], best = 0;
          order.forEach(function (k) { if (Math.abs(L.tn[k].midi - m) < Math.abs(L.tn[best].midi - m)) best = k; });
          list.push([deg ? best : -1, len * 0.4]);
        });
        tune = { list: list, at: 0, next: 0 };
      }
      function ring(B, t, dt, rig) {
        var L = rig.L, busy = false, T = Stage.env().THREE, o = rig.off, i;
        if (tune.list) { busy = true; tune.next -= dt; if (tune.next <= 0) { var q = tune.list[tune.at++]; if (!q) tune.list = null; else { if (q[0] >= 0 && q[0] < L.n) strike(q[0], L); tune.next += q[1]; } } }
        for (i in swing) { if (!B['tine' + i] || swing[i] < 0.01) { delete swing[i]; continue; } busy = true; swing[i] *= Math.exp(-dt * 3.2); B['tine' + i].copy(Stage.turn(new T.Matrix4(), [o[0], o[1] + L.H, o[2]], { pitch: 0.13 * swing[i] * Math.sin(t * 46) })); }
        return busy;
      }
      function tapTine(b, api, view) { var m = /^tine(\d+)$/.exec(b); if (!m) return false; tune.list = null; strike(+m[1], view.L); lastL = view.L; return true; }
      var lastL = null;
      var BASE = { body: 1, picture: 3, tineSet: 0, key: 0, scale: 0, octave: 4, tines: 10, layout: 0, labels: 1, labelSize: 4, tineW: 7, gap: 1.4, thick: 2.4, stiff: 100, wall: 2, hold: 6, hole: 26, corner: 16, margin: 7, head: 32, barD: 9, barH: 5, cBoard: -1, cBody: -1, cTines: -1, cNames: -1, cInk1: -1, cInk2: -1, cInk3: -1, cInk4: -1 };
      function look(label, v) { return { label: label, values: Object.assign({}, BASE, v) }; }
      window.MM_GENERATOR = tabletopPage({
        build: buildKalimba, code: 'MM-120', category: 'MUSIC // INSTRUMENTS', title: 'Kalimba Maker', fileName: 'Kalimba', minFrame: 130, tilt: 52, view: [0, 58], table: 1.25, openGroups: ['Notes', 'Tines'], hint: 'Tap a tine to play it', idle: null, confetti: ['star', 'heart', 'spark'], plate: true,
        partNames: Object.assign({ board: 'Playing board', body: 'Resonator', bridge: 'Root bar', ears: 'Ears and feet', names: 'Note names', inlay1: 'Picture, colour 1', inlay2: 'Picture, colour 2', inlay3: 'Picture, colour 3', inlay4: 'Picture, colour 4' }, (function () { var o = {}; for (var i = 1; i < 22; i++) o['tine' + i] = 'Tine ' + i; return o; })()),
        parameters: [
          choice('Look', 'body', 'Body', BODIES, 1), choice('Look', 'picture', 'Pictures', PICTURES, 3, { showIf: function (q) { return !q.body; } }), choice('Look', 'tineSet', 'Tine colours', TINES),
          choice('Sound', 'key', 'Key', NAMES), choice('Sound', 'scale', 'Scale', SCALE_NAMES), choice('Sound', 'layout', 'Order of the tines', ['Low in the middle', 'Low to high']), choice('Sound', 'labels', 'Note names on the board', ['Off', 'Names', 'Names and octave'], 1),
          slider('Notes', 'tines', 'How many tines', '', 5, 21, 1, 10), slider('Notes', 'octave', 'Lowest note octave (4 = middle C)', '', 2, 5, 1, 4), slider('Notes', 'labelSize', 'Size of the note names', ' mm', 3, 6, 0.2, 4, { showIf: function (q) { return q.labels > 0; } }),
          slider('Tines', 'tineW', 'Tine width', ' mm', 4, 9, 0.5, 7), slider('Tines', 'gap', 'Slit between tines (under 1.2 mm may fuse at the bed)', ' mm', 0.8, 2, 0.1, 1.4), slider('Tines', 'thick', 'Tine thickness (thicker = longer tines, louder)', ' mm', 1.6, 3.6, 0.2, 2.4), slider('Tines', 'stiff', 'Material stiffness (tines print flat? lower this)', '%', 50, 150, 5, 100),
          slider('Body', 'head', 'Forehead height', ' mm', 20, 50, 1, 32), slider('Body', 'margin', 'Side margin', ' mm', 4, 16, 1, 7), slider('Body', 'corner', 'Corner roundness', ' mm', 4, 30, 1, 16), slider('Body', 'wall', 'Wall thickness', ' mm', 1.6, 3.2, 0.4, 2), slider('Body', 'hold', 'Straight wall height', ' mm', 4, 30, 1, 6), slider('Body', 'hole', 'Sound hole width (smaller = taller roof)', ' mm', 10, 60, 1, 26), slider('Body', 'barD', 'Root bar depth', ' mm', 7, 20, 1, 9), slider('Body', 'barH', 'Root bar height', ' mm', 2, 12, 0.5, 5)
        ],
        looks: [
          look('Bear cub', {}), look('Kitty', { body: 2, tineSet: 1 }), look('Bunny', { body: 3, tineSet: 1 }), look('Frog', { body: 4, tineSet: 7, cBody: C.sunny }), look('Panda', { body: 5 }), look('Piggy', { body: 6, tineSet: 2, cInk4: C.snow }), look('Night owl', { body: 7, tineSet: 5 }), look('Unicorn', { body: 8 }), look('One-eyed monster', { body: 9, tineSet: 6 }), look('Robot', { body: 10, tineSet: 4 }), look('Dino', { body: 11 }), look('Strawberry', { body: 12, tineSet: 2 }), look('Rainbow cloud', { body: 13 }), look('Sunflower', { body: 14, tineSet: 5 }),
          look('Classic 17 keys', { body: 0, tines: 17, tineW: 5.5, labelSize: 3.6, picture: 3, tineSet: 3, head: 28 }), look('Pocket 8 keys', { body: 1, scale: 2, tines: 8, tineW: 7, labels: 2, head: 28, hole: 22, cBoard: C.sand }), look('Lullaby in A minor', { body: 13, key: 9, scale: 3, tines: 10, tineW: 6.5, tineSet: 6 }), look('Deep 15 keys', { body: 0, octave: 3, tines: 15, thick: 3, tineW: 6.5, barD: 11, barH: 6, picture: 7, tineSet: 6, cBoard: C.sand, cBody: C.blue }), look('Chromatic 13 keys', { body: 0, scale: 4, tines: 13, layout: 1, labels: 2, picture: 6, cBoard: C.snow, cBody: C.onyx }), look('Stiff PETG 17 keys', { body: 0, tines: 17, tineW: 5.5, labelSize: 3.6, stiff: 70, thick: 2.6, picture: 2 })
        ],
        cats: [{ key: 'body', label: 'Body', items: BODIES, with: { labels: 0 } }, { key: 'picture', label: 'Pictures', items: PICTURES, with: { body: 0, labels: 0 }, show: function (p) { return !p.body; } }, { key: 'tineSet', label: 'Tine colours', items: TINES, only: /^tine/ },
          { key: 'key', label: 'Key', items: NAMES, only: /^(names|tine)/, with: { tines: 5, labelSize: 6 } }, { key: 'scale', label: 'Scale', items: SCALE_NAMES, only: /^(names|tine)/, with: { layout: 1, tines: 8, labelSize: 5 } }, { key: 'layout', label: 'Order of the tines', items: ['Low in the middle', 'Low to high'], only: /^tine/ }, { key: 'labels', label: 'Note names on the board', items: ['Off', 'Names', 'Names and octave'], only: /^(names|tine)/, with: { tines: 5, labelSize: 5 } }],
        paints: [['Board', 'cBoard'], ['Resonator', 'cBody'], ['All tines', 'cTines'], ['Note names', 'cNames'], ['Picture 1', 'cInk1'], ['Picture 2', 'cInk2'], ['Picture 3', 'cInk3'], ['Picture 4', 'cInk4']],
        own: function (p, k) { var o = BODY_OWN[p.body]; return { cBoard: o[0], cBody: o[1], cNames: o[2], cInk1: o[3], cInk2: o[4], cInk3: o[5], cInk4: o[6], cTines: TINE_SETS[p.tineSet][0] }[k]; },
        react: { body: ['swell', /body/, ['heart']], picture: ['swell', /body/, ['star']], tineSet: ['swell', /tine/, ['spark']] },
        surprise: function () { return { labels: 1, layout: 0, key: 0, scale: 0 }; },
        tap: tapTine, tick: function (B, t, dt, rig) { lastL = rig.L; return ring(B, t, dt, rig); }
      });
      window.MM_GENERATOR.tabs.push({ id: 'play', label: 'Play', hint: 'Tap a tine to play it', onPick: window.MM_GENERATOR.onPick, mount: function (container) {
        var note = document.createElement('p'); note.className = 'mm-note'; note.textContent = 'Tap the tines, or let the kalimba play. The tine lengths come from a formula for PLA: print one, tap the longest tine next to a tuner app, and move the stiffness slider if it is flat or sharp (about 12 percent for a semitone).'; container.appendChild(note);
        TUNES.concat([['Stop']]).forEach(function (q, i) { var row = document.createElement('div'), b = document.createElement('button'); row.className = 'mm-export-row'; b.className = 'mm-btn'; b.type = 'button'; b.textContent = q[0]; b.addEventListener('click', function () { if (!q[1]) tune.list = null; else if (lastL) { if (!Stage.lively()) Stage.lively(true); playTune(i, lastL); } }); row.appendChild(b); container.appendChild(row); });
      } });
      window.MM_GENERATOR.coloredTabs.push('play');
