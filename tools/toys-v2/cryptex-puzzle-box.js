      // =======================================================================
      // Cryptex Puzzle Box (source: tools/toys-v2/cryptex-puzzle-box.js): a hollow core with a stack of rings, printed in place standing on its cap, no supports.
      //  - Each ring turns freely on the core (0.4 mm gap). Inside it is open wide enough for a lug, with one lip at the bottom that has ONE notch.
      //  - The cap holds a flat bar that lies in a slot of the core, with a lug for every ring. Pull the cap and every lug must pass the notches of the
      //    rings below it: only when all rings show the secret word at the pointer do the notches line up and the cap slides out.
      //  - Gaps between parts are flat 0.4 mm gaps (two layers), the groove ceiling is a 45 degree ramp, the lug undersides are 45 degrees.
      // The cap sits on the bed. The pointer faces the front (+z).
      // =======================================================================
      var DEG = PI / 180, X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], O = [0, 0, 0];
      var SETS = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', '0123456789', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', '0123456789'], ALPHAS = ['Letters', 'Digits', 'Letters and digits', 'Pictures'];
      var PICS = ['Sun', 'Star', 'Heart', 'Moon', 'Bolt', 'Paw', 'Leaf', 'Crown', 'Diamond', 'Club']; // what 0 to 9 stand for on picture rings
      var THEMES = ['Steampunk', 'Pirate', 'Castle', 'Candy', 'Space', 'Wizard', 'Jungle', 'Ocean', 'Desert king', 'Rainbow', 'Royal', 'Robot'], BASES = ['Round', 'Flower', 'Gear', 'Star', 'Heart', 'Paw', 'Cloud'];
      var TOPPERS = ['None', 'Dome', 'Big gem', 'Castle roof', 'Royal crown', 'Star', 'Rocket', 'Mushroom', 'Whale'].concat(CRITTERS);
      //  cap, crown, ring 1, ring 2, letters, trim, crown pattern
      var THEME_OWN = [[C.copper, C.copper, C.walnut, C.oak, C.gold, C.gold, 11], [C.walnut, C.red, C.sand, C.oak, C.onyx, C.gold, 9], [C.grey, C.grey, C.silver, C.sand, C.wine, C.red, 10], [C.rose, C.rose, C.snow, C.mint, C.violet, C.snow, 1], [C.midnight, C.midnight, C.violet, C.blue, C.sunny, C.teal, 2], [C.violet, C.violet, C.midnight, C.lilac, C.gold, C.gold, 2], [C.walnut, C.forest, C.moss, C.mint, C.walnut, C.sunny, 7], [C.sand, C.blue, C.teal, C.sky, C.snow, C.ember, 5], [C.gold, C.gold, C.sand, C.teal, C.midnight, C.red, 4], [C.sky, C.sky, -1, -1, C.snow, C.snow, 3], [C.gold, C.red, C.ivory, C.wine, C.gold, C.gold, 4], [C.blue, C.silver, C.sky, C.snow, C.midnight, C.ember, 11]];
      var RAINBOW = [C.red, C.ember, C.gold, C.moss, C.teal, C.blue, C.violet];
      function secret(p) { var set = SETS[Math.round(p.alpha)], w = String(p.word || 'MAGIC').toUpperCase().split('').filter(function (c) { return /[A-Z0-9]/.test(c); }).map(function (c) { return set.indexOf(c) >= 0 ? c : set.charAt(c.charCodeAt(0) % set.length); }).join('').slice(0, 7); while (w.length < 3) w += set.charAt(0); return w; }
      function tri(m, a, b, c) {
        if ((a[0] === b[0] && a[1] === b[1] && a[2] === b[2]) || (b[0] === c[0] && b[1] === c[1] && b[2] === c[2]) ||
            (a[0] === c[0] && a[1] === c[1] && a[2] === c[2])) return;
        m.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
      }
      function quad(m, a, b, c, d) { tri(m, a, b, c); tri(m, a, c, d); }
      function append(dst, src) { for (var i = 0; i < src.length; i++) dst.push(src[i]); return dst; }
      function volume(m) {
        var v = 0;
        for (var i = 0; i < m.length; i += 9) {
          v += m[i] * (m[i + 4] * m[i + 8] - m[i + 5] * m[i + 7]) - m[i + 1] * (m[i + 3] * m[i + 8] - m[i + 5] * m[i + 6]) + m[i + 2] * (m[i + 3] * m[i + 7] - m[i + 4] * m[i + 6]);
        }
        return v / 6;
      }
      // Turn a closed shell inside out if it came out with negative volume.
      function fix(m) {
        if (volume(m) < 0) {
          for (var i = 0; i < m.length; i += 9) {
            var x = m[i + 3], y = m[i + 4], z = m[i + 5];
            m[i + 3] = m[i + 6]; m[i + 4] = m[i + 7]; m[i + 5] = m[i + 8];
            m[i + 6] = x; m[i + 7] = y; m[i + 8] = z;
          }
        }
        return m;
      }
      // Sweep a convex or axis-touching profile [[r, y], ...] about the Y axis from angle f0 to f1 (x = r cos f, z = r sin f).
      // A full turn makes a lathe solid; a part turn gets flat end caps (the profile must be convex for the caps).
      function sweep(prof, f0, f1, seg) {
        var m = [], np = prof.length, full = (f1 - f0) >= TAU - 1e-9;
        var n = full ? seg : Math.max(2, Math.ceil(seg * (f1 - f0) / TAU)), j, k;
        function P(k, j) {
          if (full && j === n) j = 0;
          var f = f0 + (f1 - f0) * j / n, r = prof[k][0];
          return [r * Math.cos(f), prof[k][1], r * Math.sin(f)];
        }
        for (j = 0; j < n; j++) {
          for (k = 0; k < np; k++) {
            var k2 = (k + 1) % np;
            if (prof[k][0] === 0 && prof[k2][0] === 0) continue;
            quad(m, P(k, j), P(k2, j), P(k2, j + 1), P(k, j + 1));
          }
        }
        if (!full) {
          for (k = 1; k < np - 1; k++) {
            tri(m, P(0, 0), P(k + 1, 0), P(k, 0));
            tri(m, P(0, n), P(k, n), P(k + 1, n));
          }
        }
        return fix(m);
      }

      // Prism of a convex polygon [[a, b], ...] placed with a point = o + a*A + b*B + c*C, for c from c0 to c1.
      function slabOf(poly, o, A, B, C, c0, c1) {
        var m = [], n = poly.length, i;
        function pt(i, c) {
          var q = poly[i];
          return [o[0] + q[0] * A[0] + q[1] * B[0] + c * C[0], o[1] + q[0] * A[1] + q[1] * B[1] + c * C[1], o[2] + q[0] * A[2] + q[1] * B[2] + c * C[2]];
        }
        for (i = 1; i < n - 1; i++) { tri(m, pt(0, c1), pt(i, c1), pt(i + 1, c1)); tri(m, pt(0, c0), pt(i + 1, c0), pt(i, c0)); }
        for (i = 0; i < n; i++) { var j = (i + 1) % n; quad(m, pt(i, c0), pt(j, c0), pt(j, c1), pt(i, c1)); }
        return fix(m);
      }
      function dims(p) {
        var d = {};
        d.word = secret(p); d.n = d.word.length;
        d.set = SETS[Math.round(p.alpha)];
        d.R = p.outerR;
        d.H = p.ringH;
        d.fit = p.fit;
        d.gz = p.fit;                         // vertical gap between parts
        d.emb = p.raise;                      // raised letters
        d.rc = d.R - p.ringW;                 // core radius
        d.coreW = 3.8;
        d.rb = d.rc - d.coreW;                // compartment radius
        d.gd = 2.2;                           // slot depth in the core
        d.bw = 3.4;                           // bar and lug width
        d.lugH = 1.6;                         // how far a lug stands above the core surface
        d.riS = d.rc + d.fit;                 // ring inner radius at the lips
        d.riB = d.rc + d.lugH + d.fit;        // ring inner radius in the groove
        d.lipLo = d.lugH + 1.0;               // each ring has one inner lip at its bottom; its underside is a 45 degree slope
        d.recess = d.H - d.lipLo;             // above the lip the ring is open: the lugs live here
        d.lugHt = Math.max(3.0, Math.min(5.0, d.recess - 3.0));
        d.tc = p.capT;
        d.Rf = d.R + d.emb + 0.2;             // cap and crown flange
        d.y0 = d.tc + d.gz;                   // bottom of the first ring and of the core
        d.pitch = d.H + d.gz;
        d.yTop = d.y0 + d.n * d.H + (d.n - 1) * d.gz;   // top of the last ring
        d.yc = d.yTop + d.gz;                 // underside of the crown
        d.A = p.crownA * DEG;
        d.yApex = d.yc + d.rb * Math.tan(d.A);
        d.yCrownTop = d.yApex + 2.0;
        d.notchW = d.bw + 1.2;
        return d;
      }
      function ringBottom(d, k) { return d.y0 + k * d.pitch; }

      function hash01(seed, k) { var s = Math.sin(seed * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s); }

      // Which character index each ring shows at the pointer, and which one it must show to open.
      function codes(p, d) {
        var word = d.word, sec = [], disp = [], k, idx, off, n = d.set.length;
        for (k = 0; k < d.n; k++) {
          idx = d.set.indexOf(word.charAt(d.n - 1 - k)); // the word reads from the top ring down
          if (idx < 0) idx = 0;
          sec.push(idx);
          if (Math.round(p.start) === 1) disp.push(idx);
          else { off = 1 + Math.floor(hash01(p.seed, k) * (n - 1)); disp.push((idx + off) % n); }
        }
        return { sec: sec, disp: disp };
      }

      // -----------------------------------------------------------------------
      // Parts
      // -----------------------------------------------------------------------
      function capMesh(d, p) {
        var m = [];
        var prof = [[0, 0], [d.Rf - 0.8, 0], [d.Rf, 0.8], [d.Rf, d.tc - 0.6], [d.Rf - 0.6, d.tc], [0, d.tc]];
        append(m, sweep(prof, 0, TAU, SEG));
        // plug: a short guide that stands inside the compartment
        var rp = d.rb - d.fit, hp = p.plugLen;
        append(m, sweep([[0, d.tc - 0.4], [rp, d.tc - 0.4], [rp, d.tc + hp - 1.0], [rp - 1.0, d.tc + hp], [0, d.tc + hp]], 0, TAU, SEG));
        // bar and lugs
        var zin = d.rc - d.gd + d.fit, zout = d.rc - 0.2;
        var yBarTop = barTop(d);
        append(m, slabOf([[zin, d.tc - 0.4], [zout, d.tc - 0.4], [zout, yBarTop], [zin, yBarTop]], O, Z, Y, X, -d.bw / 2, d.bw / 2));
        for (var k = 0; k < d.n; k++) {
          var yl0 = lugBottom(d, k), yl1 = yl0 + d.lugHt, zb = zout - 0.4, zt = d.rc + d.lugH;
          append(m, slabOf([[zb, yl0], [zt, yl0 + (zt - zb)], [zt, yl1], [zb, yl1]], O, Z, Y, X, -d.bw / 2, d.bw / 2));
        }
        return m;
      }
      function lugBottom(d, k) { return ringBottom(d, k) + d.lipLo + 0.8; }
      function barTop(d) { return lugBottom(d, d.n - 1) + d.lugHt + 1.0; }

      function coreMesh(d) {
        var m = [], yTube = d.yc + 0.5;
        var half = (d.notchW / 2) / d.rc, fr = PI / 2;
        // thin inner wall all round
        append(m, sweep([[d.rb, d.y0], [d.rc - d.gd + 0.4, d.y0], [d.rc - d.gd + 0.4, yTube], [d.rb, yTube]], 0, TAU, SEG));
        // outer wall, except the slot
        append(m, sweep([[d.rc - d.gd, d.y0], [d.rc, d.y0], [d.rc, yTube], [d.rc - d.gd, yTube]], fr + half, fr - half + TAU, SEG));
        // slot ceiling: a 45 degree ramp (material above the line from the outer surface to the slot floor)
        var ygt = barTop(d) + 0.4;
        append(m, sweep([[d.rc - d.gd - 0.4, ygt + d.gd + 0.4], [d.rc, ygt], [d.rc, yTube], [d.rc - d.gd - 0.4, yTube]], fr - half, fr + half, 12));
        // crown: closed by a cone roof inside, flat on top
        var cch = d.Rf - d.R + 0.1;          // underside chamfer: the flat ends just inside the ring edge, no flat overhang
        var crown = [[d.rb, d.yc], [d.Rf - cch, d.yc], [d.Rf, d.yc + cch], [d.Rf, d.yCrownTop - 1.0], [d.Rf - 1.0, d.yCrownTop], [0, d.yCrownTop], [0, d.yApex]];
        append(m, sweep(crown, 0, TAU, SEG));
        // collar under the crown: a 45 degree fillet over the gap between the core and the top ring
        var fh = d.lugH;
        append(m, sweep([[d.rc - 0.1, d.yc - fh], [d.rc + fh, d.yc], [d.rc + fh, d.yc + 0.5], [d.rc - 0.1, d.yc + 0.5]], 0, TAU, SEG));
        return m;
      }

      function ringMesh(d, k, notchF) {
        var m = [], yb = ringBottom(d, k), R = d.R;
        var wall = [[d.riB, yb], [R - 0.4, yb], [R, yb + 0.4], [R, yb + d.H - 0.4], [R - 0.4, yb + d.H], [d.riB, yb + d.H]];
        append(m, sweep(wall, 0, TAU, SEG));
        var half = (d.notchW / 2) / d.riS, f0 = notchF + half, f1 = notchF - half + TAU;
        var lo = [[d.riB, yb], [d.riB + 0.4, yb], [d.riB + 0.4, yb + d.lipLo], [d.riS, yb + d.lipLo], [d.riS, yb + d.riB - d.riS]];
        append(m, sweep(lo, f0, f1, SEG));
        return m;
      }

      var OFF = 0.317; // cut lines miss the middle, where letters and arrows have their corners
      function roundRing(t, r0, y0, turn, step) { t = bend(t, function (x, y, z) { var c = Math.round((x + OFF) / step) * step; return [Math.abs(x + OFF - c) < 0.09 ? c : x + OFF, y, z]; }); return bend(slices(t, 0, step), function (x, v, z) { var b = (x - OFF) / r0 + turn, r = r0 + z; return [r * Math.sin(b), y0 + v, r * Math.cos(b)]; }); }
      function glyphs(p, d, c, k) { // the characters of ring k, wrapped round it
        var set = d.set, n = set.length, pics = Math.round(p.alpha) === 3, a = TAU * d.R / n, size = Math.min(p.letterH * (n < 12 ? 1.25 : 1), d.H - 2.2), out = [], i;
        for (i = 0; i < n; i++) {
          var s = pics ? keep('crg' + i + size, function () { var f = SIGNS[PICS[i]], r = size * 0.56; return cutout(function (x, y) { return f(x / r, y / r) * r; }, [-r * 1.2, -r * 1.2], [r * 1.2, r * 1.2], 0.16, { tol: 0.02, exact: true, min: 0.3 }); }) : keep('crl' + set.charAt(i) + size + a.toFixed(2), function () { var l = letters(set.charAt(i), size), q = Math.min(1, a * 0.84 / l.w, 0.92), sq = function (o) { return o.map(function (v) { return [v[0] * q, v[1]]; }); }; return l.map(function (g) { return { outer: sq(g.outer), holes: g.holes.map(sq) }; }); });
          var t = upright(prism(s, -0.7, d.emb, 0), 0), turn = TAU * (i - c.disp[k]) / n;
          out.push(roundRing(t, d.R, ringBottom(d, k) + d.H / 2, turn, 1.7));
        }
        return merge(out);
      }
      function baseShape(k, R) { // the foot of the cap, wide enough to pull it out
        var r = R + 4.5;
        return [disc2(r - 1), or2(disc2(R + 1), fan2(8, at2(disc2(r * 0.3), 0, r * 0.82))), or2(disc2(R + 1.6), fan2(12, poly2([[-3.4, 0], [3.4, 0], [2.3, r + 0.6], [-2.3, r + 0.6]]))), function (x, y) { return smax(star2(5, r * 1.5, r * 1.02)(x, y), disc2(r * 1.34)(x, y), 3); }, or2(disc2(R + 1), at2(heart2(r * 1.18), 0, -r * 0.1)), at2(or2(disc2(R + 1), at2(ell2([0, 0], [r * 0.24, r * 0.3]), -r * 0.86, r * 0.62, 38), at2(ell2([0, 0], [r * 0.24, r * 0.3]), r * 0.86, r * 0.62, -38), at2(ell2([0, 0], [r * 0.24, r * 0.32]), -r * 0.34, r * 1.02, 12), at2(ell2([0, 0], [r * 0.24, r * 0.32]), r * 0.34, r * 1.02, -12)), 0, 0, 180), or2(disc2(R + 1), fan2(6, at2(disc2(r * 0.42), 0, r * 0.76)))][k];
      }
      function topper(k, R) { // stands on the crown, radius R of the flat top
        if (k > 8) return buddy(k - 9, Math.min(7.2, R * 0.44));
        if (k > 5) return decor(['rocket', 'mushroom', 'whale'][k - 6], k === 7 ? 1.5 : 1.45);
        var key = 'crt' + k + R.toFixed(1), l = [];
        function add(n, c, f) { l.push({ name: n, color: hex(c), tris: keep(key + n, f) }); }
        if (k === 1) { add('dome', C.teal, function () { return lathe(curve([[R - 1.5, 0, 1], [R * 0.86, R * 0.42], [R * 0.5, R * 0.74], [0.05, R * 0.84]], 0.8), 96); }); add('knob', C.gold, function () { return lathe(curve([[3, R * 0.78, 1], [2.2, R * 0.92], [3.6, R * 1.12], [2.6, R * 1.3], [0.05, R * 1.36]], 0.5), 40); }); }
        if (k === 2) { add('gem', C.sky, function () { return lathe([[R * 0.44, 1.4], [R * 0.82, R * 0.5], [R * 0.62, R * 0.86], [0.05, R * 0.87]], 8); }); add('claw', C.gold, function () { return lathe([[R * 0.7, 0], [R * 0.7, 1.4], [R * 0.52, 2.8], [R * 0.3, 2.9]], 48); }); }
        if (k === 3) { add('tower', C.grey, function () { var t = R * 0.62, l = [lathe([[t, 0], [t, 7], [t + 2, 9.4], [t + 2, 11]], 64)]; return merge(l); }); add('roof', C.red, function () { return lathe([[R * 0.62 + 2.4, 10.8], [R * 0.62 + 2.4, 11.6], [0.05, 11.6 + R * 1.15]], 64); }); add('window', C.sunny, function () { return merge([0, 1, 2, 3].map(function (i) { return shift(upright(prism(cutout(or2(at2(disc2(1.7), 0, 4.6), at2(box2(1.7, 1.6, 0), 0, 3)), [-3, 0], [3, 8], 0.2, { tol: 0.03, exact: true }), R * 0.62 - 1.2, R * 0.62 + 0.35)), [0, 0, 0], 0, i * 90); })); }); }
        if (k === 4) { add('crown', C.gold, function () { var n = 6, W = TAU * R * 0.7, a = W / n, g = cutout(function (x, y) { var u = (x / a - Math.round(x / a)) * a, s = Math.abs(u) / (a / 2); return Math.max(Math.min((y - 12 + 7 * s) * 0.6, Math.hypot(u, y - 12) - 1.9), -y, Math.abs(x) - W / 2 + 0.01); }, [-W / 2 - 1, -1], [W / 2 + 1, 15], 0.4, { tol: 0.04, exact: true }); return bend(slices(upright(prism(g, -1.4, 1), 0), 0, 1.5), function (x, y, z) { var b = x / (R * 0.7), r = R * 0.7 + z + y * 0.18; return [r * Math.sin(b), y, r * Math.cos(b)]; }); }); add('cushion', C.red, function () { return lathe(curve([[R * 0.66, 0, 1], [R * 0.68, 5], [R * 0.4, 9], [0.05, 10]], 0.8), 64); }); }
        if (k === 5) add('star', C.sunny, function () { return merge([lathe([[R * 0.5, 0], [R * 0.34, 3], [2.4, 3 + R * 0.5]], 48), sculpt(put(slab(star2(5, R * 0.8, R * 0.38), 2.8, 1), [0, R * 0.8 + 3, 0]), [-R, 2, -3.4], [R, R * 1.8 + 4, 3.4], 0.45, { prop: 0.9 })]); });
        return l;
      }
      function buildCryptex(p) {
        var M = new Model(), d = dims(p), c = codes(p, d), th = Math.round(p.theme), S = THEME_OWN[th], T0 = Math.round(p.topper), B0 = Math.round(p.base), key = ['cry', p.outerR, p.ringH, p.ringW, p.capT, p.letterH, p.raise, p.plugLen, p.crownA, p.fit, d.n].join(), k;
        function add(n, bone, col, make, extra) { M.add(n, bone, col, keep([key, n, extra].join(), make)); }
        add('cap', 'cap', tint(p.cCap, S[0]), function () { return new Float32Array(capMesh(d, p)); });
        add('foot', 'cap', tint(p.cFoot, S[5]), function () { var f = baseShape(B0, d.Rf), e = d.Rf * 1.7 + 8; return prism(cutout(f, [-e, -e], [e, e], 0.6, { tol: 0.04 }), 0, d.tc - 0.8, 0.9); }, B0);
        add('crown', 'core', tint(p.cCrown, S[1]), function () { return new Float32Array(coreMesh(d)); });
        for (k = 0; k < d.n; k++) (function (k) {
          var turn = TAU * (c.sec[k] - c.disp[k]) / d.set.length, own = S[2] < 0 ? RAINBOW[k % 7] : S[k % 2 ? 3 : 2];
          add('ring' + (k + 1), 'ring' + k, tint(k % 2 ? p.cRing2 : p.cRing, own), function () { return new Float32Array(ringMesh(d, k, PI / 2 - turn)); }, turn.toFixed(4));
          add('letters' + (k + 1), 'ring' + k, tint(p.cLetters, S[4]), function () { return glyphs(p, d, c, k); }, [p.alpha, c.disp[k]]);
        })(k);
        // Crown trim: a pattern all round, and the arrow that points at the word
        var ya = d.yc + d.Rf - d.R + 0.1 + 0.8, yb = d.yCrownTop - 1.8, mid = (ya + yb) / 2, h = (yb - ya) / 2;
        add('trim', 'core', tint(p.cTrim, S[5]), function () { var f = wrap(S[6], h, d.Rf), W = TAU * d.Rf, m = 8, t = [], a = W / m; for (var q = 0; q < m; q++) (function (x0) { var s = cutout(function (x, y) { return Math.max(f(x, y), Math.abs(y) - h, Math.abs(x - x0) - a / 2 + 0.02, 7.5 - Math.abs(x)); }, [x0 - a / 2 - 0.5, -h - 1], [x0 + a / 2 + 0.5, h + 1], 0.4, { tol: 0.04, exact: true, min: 1 }); if (s.length) t.push(wrapped(s, function () { return d.Rf; }, mid, 0.5, 0)(d.Rf)); })((q + 0.5) * a - W / 2); return t.length ? merge(t) : new Float32Array(0); }, th);
        var arrow = poly2([[-5.4, h], [5.4, h], [5.4, -h + 5.6], [0, -h - 0.6], [-5.4, -h + 5.6]]);
        add('pointer', 'core', tint(p.cPointer, S[4]), function () { return roundRing(upright(prism(cutout(arrow, [-7, -h - 2], [7, h + 1], 0.25, { tol: 0.03, exact: true }), -0.8, 1.1, 0.3), 0), d.Rf, mid, 0, 1.7); });
        add('pointer_low', 'cap', tint(p.cPointer, S[4]), function () { return shift(prism([{ outer: [[-3.6, 0.3], [3.6, 0.3], [0, 4.4]].map(function (q) { return [q[0], -d.Rf - q[1] + 0.8]; }).reverse(), holes: [] }], d.tc - 1, d.tc - 0.2), [0, 0, 0]); });
        if (T0) topper(T0, d.Rf - 1).forEach(function (e) { M.add('top_' + e.name, 'core', e.color, keep([key, 'top', T0, e.name].join(), function () { return shift(e.tris, [0, d.yCrownTop - 0.25, 0]); })); });
        M.L = { p: p, n: d.n, set: d.set, sec: c.sec, disp: c.disp, pull: barTop(d) - d.y0 + 12, key: [d.word, p.alpha, p.start, p.seed].join() };
        return M;
      }
//#page
      // -----------------------------------------------------------------------
      // The page: a working lock. Tap a ring to turn it, or type a guess in the Play tab
      // -----------------------------------------------------------------------
      var lock = { key: '', shown: [], want: [], open: 0, x: 0, L: null };
      function unlocked() { var L = lock.L; return L && lock.want.every(function (w, i) { return ((w % L.set.length) + L.set.length) % L.set.length === L.sec[i]; }); }
      function tryWord(w) { var L = lock.L; if (!L) return; String(w).toUpperCase().split('').forEach(function (ch, i) { var q = L.set.indexOf(ch); i = L.n - 1 - i; if (i >= 0 && q >= 0) { var n = L.set.length, now = lock.want[i], s = ((q - now) % n + n) % n; lock.want[i] = now + (s > n / 2 ? s - n : s); } }); Stage.knock([330, 392]); }
      function tapLock(b, api, view) {
        var m = /^ring(\d)/.exec(b); if (!Stage.lively()) return false;
        if (m) { lock.open = 0; lock.want[+m[1]]++; Stage.knock([360 + 40 * +m[1]]); return true; }
        if (unlocked()) { lock.open = lock.open ? 0 : 1; Stage.knock([523, 659]); return true; }
        lock.x = -0.05; Stage.knock([140]); return true; // it does not budge
      }
      function turnLock(B, t, dt, rig) {
        var L = rig.L, T = Stage.env().THREE, o = rig.off, i, busy = false; if (!L.n) return false;
        if (lock.key !== L.key) { lock.key = L.key; lock.shown = L.disp.slice(); lock.want = L.disp.slice(); lock.open = 0; } lock.L = L;
        for (i = 0; i < L.n; i++) { var e = lock.want[i] - lock.shown[i]; if (Math.abs(e) > 0.002) { busy = true; lock.shown[i] += e * Math.min(1, dt * 9); if (Math.abs(lock.want[i] - lock.shown[i]) <= 0.002) { lock.shown[i] = lock.want[i]; if (unlocked() && lock.shown.every(function (s, j) { return Math.abs(s - lock.want[j]) < 0.01; }) && !lock.open) { lock.open = 1; Stage.burst(['star', 'heart', 'spark'], 'core', 18); Stage.knock([523, 659, 784, 1047]); } } } }
        var g = lock.open - lock.x; if (Math.abs(g) > 0.001) { busy = true; lock.x += g * Math.min(1, dt * 2); } else lock.x = lock.open;
        var x = Math.max(0, lock.x), side = smooth(0.55, 1, x) * 66, up = smooth(0, 0.55, x) * L.pull * (1 - smooth(0.6, 1, x)), jig = lock.x < 0 ? lock.x * 30 : 0;
        for (var k in B) { var m = /^ring(\d)/.exec(k), yaw = m ? -(lock.shown[+m[1]] - L.disp[+m[1]]) * TAU / L.set.length : 0; B[k].copy(Stage.turn(new T.Matrix4(), [o[0], o[1], o[2]], { x: k === 'cap' ? 0 : side, y: k === 'cap' ? 0 : up + (jig ? 0.8 * Math.sin(t * 60) * -jig / 1.5 : 0), yaw: yaw })); }
        return busy;
      }
      var BASE = { theme: 5, topper: 21, base: 1, alpha: 0, start: 0, seed: 4, outerR: 19, ringH: 10, ringW: 5.2, capT: 4, letterH: 5.5, raise: 0.8, plugLen: 10, crownA: 50, fit: 0.4, word: 'MAGIC', cCap: -1, cFoot: -1, cCrown: -1, cRing: -1, cRing2: -1, cLetters: -1, cTrim: -1, cPointer: -1 };
      function look(label, v) { return { label: label, values: Object.assign({}, BASE, v) }; }
      window.MM_GENERATOR = wordsBox(tabletopPage({
        build: buildCryptex, code: 'MM-151', category: 'PUZZLES // SECRET BOXES', title: 'Cryptex Puzzle Box', fileName: 'Cryptex_Puzzle_Box', minFrame: 165, tilt: 14, view: [16, 14], table: 1.7, openGroups: ['Size', 'Letters'], hint: 'Tap a ring to turn it, tap the top to open', idle: null, confetti: ['star', 'heart', 'spark'],
        partNames: { cap: 'Cap, bar and plug', foot: 'Foot of the cap', crown: 'Core and crown', trim: 'Crown pattern', pointer: 'Arrow', pointer_low: 'Lower arrow', ring1: 'Ring 1', ring2: 'Ring 2', ring3: 'Ring 3', ring4: 'Ring 4', ring5: 'Ring 5', ring6: 'Ring 6', ring7: 'Ring 7', letters1: 'Letters 1', letters2: 'Letters 2', letters3: 'Letters 3', letters4: 'Letters 4', letters5: 'Letters 5', letters6: 'Letters 6', letters7: 'Letters 7' },
        parameters: [
          choice('Look', 'theme', 'Style', THEMES, 5), choice('Look', 'topper', 'On top', TOPPERS, 21), choice('Look', 'base', 'Foot', BASES, 1), choice('Look', 'alpha', 'On the rings', ALPHAS), choice('Look', 'start', 'Printed', ['Scrambled', 'Solved (opens at once)']),
          slider('Size', 'outerR', 'Ring radius', ' mm', 15, 24, 0.5, 19), slider('Size', 'ringH', 'Ring height', ' mm', 8, 14, 0.5, 10), slider('Size', 'ringW', 'Ring wall (also sets the compartment size)', ' mm', 4.6, 7.5, 0.1, 5.2), slider('Size', 'capT', 'Cap thickness', ' mm', 3, 7, 0.5, 4), slider('Size', 'plugLen', 'Cap plug length', ' mm', 4, 16, 1, 10), slider('Size', 'crownA', 'Roof angle inside the crown (taller = steeper)', '°', 48, 70, 1, 50),
          slider('Letters', 'letterH', 'Letter height', ' mm', 4, 7, 0.5, 5.5), slider('Letters', 'raise', 'Letters stand up', ' mm', 0.6, 0.9, 0.1, 0.8), slider('Letters', 'seed', 'Scramble pattern', '', 1, 20, 1, 4, { showIf: function (q) { return q.start < 1; } }),
          slider('Fit', 'fit', 'Fit clearance (0.4 = two layers; looser if parts stick)', ' mm', 0.3, 0.6, 0.05, 0.4)
        ],
        looks: [
          look('Wizard secret', {}), look('Pirate chest', { theme: 1, topper: 22, base: 0, word: 'PIRATE' }), look('Steampunk vault', { theme: 0, topper: 1, base: 2, word: 'BRASS' }), look('Knight castle', { theme: 2, topper: 3, base: 0, word: 'KNIGHT' }), look('Candy jar', { theme: 3, topper: 18, base: 6, word: 'SWEET' }), look('Space capsule', { theme: 4, topper: 6, base: 3, word: 'ROCKET' }), look('Jungle temple', { theme: 6, topper: 13, base: 1, word: 'JUNGLE' }), look('Ocean pearl', { theme: 7, topper: 8, base: 6, word: 'WHALE' }), look('Desert tomb', { theme: 8, topper: 2, base: 2, word: 'GOLD' }), look('Rainbow hearts', { theme: 9, topper: 12, base: 4, word: 'BUNNY' }), look('Royal treasure', { theme: 10, topper: 4, base: 1, word: 'CROWN' }), look('Robot safe', { theme: 11, topper: 19, base: 2, alpha: 1, word: '3141' }),
          look('Picture lock', { theme: 9, topper: 10, base: 5, alpha: 3, word: '1250' }), look('Three digits', { theme: 0, topper: 2, base: 2, alpha: 1, word: '724' }), look('Big vault, 7 rings', { theme: 10, topper: 1, base: 0, outerR: 22, ringH: 11, ringW: 6, letterH: 6.5, word: 'SECRETS' }), look('Slim pocket size', { theme: 7, topper: 5, base: 0, outerR: 15.5, ringH: 9, ringW: 4.6, letterH: 5, word: 'STAR' })
        ],
        cats: [
          { key: 'theme', label: 'Style', items: THEMES, with: { topper: 0, base: 0 } }, { key: 'topper', label: 'On top', items: TOPPERS, only: /^(top_|crown|trim|pointer$)/, view: [16, 16] }, { key: 'base', label: 'Foot', items: BASES, only: /^(foot|cap)/, view: [16, 40] },
          { key: 'alpha', label: 'On the rings', items: ALPHAS, with: function (i) { return { word: i === 1 ? '123' : i === 3 ? '125' : 'ABC' }; }, only: /^(ring|letters)/ }, { key: 'start', label: 'Printed', items: ['Scrambled', 'Solved (opens at once)'], with: { word: 'OPEN' }, only: /^(ring|letters)/ }
        ],
        paints: [['Cap', 'cCap'], ['Foot', 'cFoot'], ['Crown', 'cCrown'], ['Rings', 'cRing'], ['Every other ring', 'cRing2'], ['Letters', 'cLetters'], ['Crown pattern', 'cTrim'], ['Arrow', 'cPointer']],
        own: function (p, k) { var o = THEME_OWN[p.theme]; return { cCap: o[0], cFoot: o[5], cCrown: o[1], cRing: o[2] < 0 ? C.red : o[2], cRing2: o[3] < 0 ? C.ember : o[3], cLetters: o[4], cTrim: o[5], cPointer: o[4] }[k]; },
        react: { theme: ['swell', /ring|core/, ['star']], topper: ['swell', /core/, ['heart']], base: ['swell', /cap/, ['spark']] },
        tap: tapLock, tick: turnLock, surprise: function () { return { alpha: 0, start: 0 }; }, extra: { printCheckOptions: { bridgeGap: 0.8 }, geometry: { dims: dims, codes: codes, capMesh: capMesh, ringMesh: ringMesh, coreMesh: coreMesh } }
      }), { key: 'word', label: 'Secret word', max: 7, placeholder: 'MAGIC', note: '3 to 7 letters or digits, one ring for each. On picture rings 0 to 9 are sun, star, heart, moon, bolt, paw, leaf, crown, diamond, clover.', clean: function (t) { return plainLetters(t).toUpperCase().replace(/[^A-Z0-9]/g, '') || 'MAGIC'; } });
      window.MM_GENERATOR.tabs.push({ id: 'play', label: 'Play', hint: 'Tap a ring to turn it, tap the top to open', onPick: window.MM_GENERATOR.onPick, mount: function (container) {
        function el(tag, cls, text) { var n = document.createElement(tag); n.className = cls; if (text) n.textContent = text; container.appendChild(n); return n; }
        el('p', 'mm-note', 'Can a friend crack it? Tap the rings to turn them, or type a guess and watch them turn. The right word opens the box.');
        var i = el('input', 'toy-text'); i.type = 'text'; i.maxLength = 7; i.placeholder = 'Your guess'; i.autocomplete = 'off'; i.spellcheck = false; i.setAttribute('aria-label', 'Your guess');
        [['Try this word', function () { lock.open = 0; tryWord(i.value); }], ['Solve it for me', function () { if (lock.L) tryWord(lock.L.sec.slice().reverse().map(function (q) { return lock.L.set.charAt(q); }).join('')); }], ['Close and scramble', function () { if (lock.L) { lock.open = 0; lock.want = lock.L.disp.map(function (q, k) { return q + 1 + Math.floor(Math.random() * (lock.L.set.length - 1)); }); } }]].forEach(function (q) { var r = el('div', 'mm-export-row'), b = document.createElement('button'); b.className = 'mm-btn'; b.type = 'button'; b.textContent = q[0]; b.addEventListener('click', q[1]); r.appendChild(b); });
        i.addEventListener('keydown', function (e) { if (e.key === 'Enter') { lock.open = 0; tryWord(i.value); } });
      } });
      window.MM_GENERATOR.coloredTabs.push('play');
