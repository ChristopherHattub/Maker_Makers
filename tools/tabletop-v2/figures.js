      // =======================================================================
      // Figures (source: tools/tabletop-v2/figures.js), shared by the chess set and the game pawn: little heroes, hats, crowns and horses.
      // Everything is modelled in its own units (a hero is about 33 high) and scaled when it is placed, so sizes never need a new sculpt.
      // =======================================================================
      var FINE = 0.42, ROUGH = 0.85;
      function cellOf(draft) { return draft ? ROUGH : FINE; }
      function both3(f) { return function (x, y, z) { return f(Math.abs(x), y, z); }; } // mirrored left and right
      function frontOf(f, x, y, from) { // z of the surface seen from the front
        var z = from || 40, i;
        for (i = 0; i < 80; i++) { var d = f(x, y, z); if (d < 0.02) break; z -= Math.max(d * 0.8, 0.02); }
        return z;
      }
      // Turned pieces print without supports when nothing sticks out more than it rises: fill in below wherever it does.
      function selfSupporting(prof) {
        var o = prof.map(function (q) { return q.slice(); });
        for (var j = o.length - 2; j >= 0; j--) o[j][0] = Math.max(o[j][0], o[j + 1][0] - (o[j + 1][1] - o[j][1]) * 1.02);
        return o;
      }
      function turnedPiece(pts, n, mod, step) {
        var prof = curve(pts, step || 0.7);
        if (mod && mod.fine) prof = prof.reduce(function (o, q, i) { // a pattern along the height needs rows to show in
          if (i) { var a = prof[i - 1], m = Math.ceil((q[1] - a[1]) / mod.fine); for (var k = 1; k < m; k++) o.push([lerp(a[0], q[0], k / m), lerp(a[1], q[1], k / m)]); }
          o.push(q); return o;
        }, []);
        return lathe(selfSupporting(prof), n, mod);
      }
      function every(step, f) { f.fine = step; return f; }
      function polygonal(k, twist) { // makes a turned piece k-sided, turning by twist rad per mm
        return every(twist ? 0.8 : 9, function (r, y, a) { var w = TAU / k, b = a + (twist || 0) * y; b = b - Math.floor(b / w) * w - w / 2; return r * Math.cos(w / 2) / Math.cos(b); });
      }
      function fluted(k, depth, twist, y0, y1) { return every(0.8, function (r, y, a) { var s = smooth(y0, y0 + 3, y) * (1 - smooth(y1 - 3, y1, y)); return r - depth * s * (0.5 + 0.5 * Math.cos(k * (a + (twist || 0) * y))) * Math.min(1, r / 5); }); }

      // ---- Crowns and battlements: rings whose top edge goes up and down ----
      // top(a): 0..1 height of the rim at angle a. r0 at the foot, r1 at the rim, w: thickness.
      function crownRing(r0, r1, y0, h, w, n, top) {
        function ring(r, y, k) { var o = []; for (var i = 0; i < n; i++) { var a = i / n * TAU, t = k ? top(a) : 0, q = k ? lerp(r, r + (k > 0 ? r1 - r0 : r1 - r0), t) : r; o.push([q * Math.cos(a), y + (k ? h * t : 0), -q * Math.sin(a)]); } return o; }
        return loft([ring(r0 - w + 0.1, y0 - w, 0), ring(r0, y0, 0), ring(r0, y0 + 0.01, 1), ring(r0 - w, y0 + 0.01, -1), ring(r0 - w, y0 - w, 0)], true); // the foot slopes in, so it needs no supports
      }
      function battlement(k) { return function (a) { var t = a * k / TAU; t -= Math.floor(t); return t < 0.56 ? 1 : 0.52; }; }
      function points(k, low) { return function (a) { var t = a * k / TAU; t = Math.abs(t - Math.floor(t) - 0.5) * 2; return lerp(low === undefined ? 0.45 : low, 1, Math.pow(t, 1.3)); }; }
      function beads(k, r, y, size) { var l = [], b = lathe(selfSupporting(curve([[0.05, -size], [size * 0.8, -size * 0.6], [size, 0], [size * 0.7, size * 0.7], [0.05, size]], size / 3)), 14); for (var i = 0; i < k; i++) l.push(shift(b, [r * Math.cos(i / k * TAU), y, -r * Math.sin(i / k * TAU)])); return l; }

      // ---- Heroes: a bell-shaped body and a big head, 0 at the feet ----
      var HEAD = { y: 22.6, r: [10.6, 9.6, 9.9], top: 32.2 };
      var HATS = ['Hair', 'Wizard hat', 'Knight helmet', 'Royal crown', 'Tiara', 'Rogue hood', 'Mitre', 'Horned helmet', 'Tower hat', 'Cat ears', 'Party hat', 'Bald'];
      var HOLDS = ['Nothing', 'Sword', 'Staff', 'Shield', 'Potion', 'Banner'];
      var FACES = ['Happy', 'Cheeky', 'Sleepy', 'Fierce'];
      var headBall = ell([0, HEAD.y, 0], HEAD.r);
      function star3(r, at, rx) { return put(slab(star2(5, r, r * 0.48), 0.9, 0.3), at, 0, 1, rx || 0); }
      // o: { hat, face, hold, beard, skin, robe, hatC, trim, accent, hair, girth } colours as #hex. Returns [name, colour, triangles] lists.
      function hero(o, draft, coarse) {
        var c = draft ? ROUGH : coarse || FINE, out = [], g = o.girth || 1, tag = [c, o.hat, o.face, o.hold, o.beard, g].join();
        function put3(name, color, key, f, lo, hi, opt) { out.push([name, color, keep('hero' + key + '|' + tag, function () { return sculpt(f, lo, hi, opt && opt.cell ? opt.cell * c / FINE : c, opt); })]); }
        // body: a robe with a hem, sleeves and hands
        var robe = turned(function (y) { return (9.7 - 3.6 * smooth(0, 17, y) + 0.5 * Math.exp(-y * y / 3)) * g; }, 17, 1.2);
        var sleeves = both3(cap([6.4 * g, 13.4, 0.5], [9 * g, 7.6, 2.4], 2, 2.7));
        put3('body', o.robe, 'body', any([robe, sleeves], 0.8), [-14 * g, 0, -12 * g], [14 * g, 17.5, 12 * g]);
        put3('hands', o.skin, 'hands', both3(ball([9.3 * g, 6.3, 3.4], 2.1)), [-13 * g, 2, -1], [13 * g, 9, 8]);
        put3('sash', o.trim, 'sash', less(function (x, y, z) { return Math.max(robe(x, y, z) - 0.55, Math.abs(y - 1.6) - 1.1); }, function (x, y, z) { return robe(x, y, z) + 1.2; }), [-12 * g, 0, -12 * g], [12 * g, 3, 12 * g], { cell: 0.42 });
        put3('head', o.skin, 'head', headBall, [-12, 11, -12], [12, 33, 12], { prop: 0.75 });
        // face
        var eyes = [], ex = 4.1, ey = HEAD.y - 0.6, z = frontOf(headBall, ex, ey);
        if (o.face === 2) eyes.push(path([[ex - 1.7, ey, z + 0.1, 0.5], [ex, ey - 0.8, z + 0.3, 0.55], [ex + 1.7, ey, z - 0.4, 0.5]])); else eyes.push(ell([ex, ey, z], [1.45, 2.05, 0.9]));
        if (o.face === 3) eyes.push(cap([ex - 2, ey + 2.4, z + 0.4], [ex + 2, ey + 3.9, z - 0.7], 0.65, 0.55));
        eyes = [both3(any(eyes))];
        var my = HEAD.y - 4.6, mz = frontOf(headBall, 0, my);
        if (!o.beard) eyes.push(o.face === 1 ? path([[-2, my, mz - 0.1, 0.45], [0.4, my - 0.6, mz + 0.1, 0.5], [2.4, my + 0.9, mz - 0.1, 0.45]]) : o.face === 3 ? path([[-1.9, my - 0.7, mz - 0.1, 0.5], [0, my, mz + 0.2, 0.5], [1.9, my - 0.7, mz - 0.1, 0.5]]) : path([[-1.8, my + 0.4, mz, 0.45], [0, my - 0.5, mz + 0.1, 0.5], [1.8, my + 0.4, mz, 0.45]]));
        put3('eyes', o.ink || '#2b2431', 'eyes', any(eyes), [-9, 14, 2], [9, 28, 13], { cell: 0.3 });
        put3('cheeks', '#ff9d94', 'cheeks', both3(ell([6.7, HEAD.y - 3.4, frontOf(headBall, 6.7, HEAD.y - 3.4) - 0.15], [1.7, 1.1, 0.7])), [-10, 16, 2], [10, 22, 12], { cell: 0.3 });
        if (o.beard) put3('hair', o.hair, 'beard', any([ell([0, HEAD.y - 7.6, 5], [7.2, 6, 5.4]), both3(cap([0.8, my + 1.8, mz + 0.8], [4.8, my + 0.1, mz - 0.1], 1.3, 0.6))], 0.2), [-9, 9, -2], [9, 21, 14]);
        // hair and hats
        var hat = o.hat, up = [-16, 20, -16], over = [16, 56, 16], skull = grow(headBall, 1.1);
        if (hat !== 11 && hat !== 5 && hat !== 2) {
          var bangs = function (x, y, z) { return Math.max(skull(x, y, z), 4.4 - (y - HEAD.y) - (z > 0 ? 0 : 9 * smooth(0, 5, -z)) + 1.1 * Math.cos(x * 1.1 + 0.6) * (z > 0 ? 1 : 0)); };
          put3('hair', o.hair, 'hair', hat === 0 ? any([bangs, ball([0, HEAD.top + 1.5, -1.5], 3), cap([3, HEAD.top - 1, 6], [-4, HEAD.top - 1.6, 8], 2.4, 1.2)], 1) : bangs, [-13, 12, -13], [13, 38, 13], { prop: 0.75 });
        }
        if (hat === 1) {
          put3('hat', o.hatC, 'hat', any([turnedAt(HEAD.y + 4.2, [[13.6, 0], [13.2, 1.2], [9.2, 2.4], [8, 6], [5, 12], [3, 17]], 17), path([[0, HEAD.y + 18, 0, 3.6], [0.8, HEAD.y + 23, -0.6, 2.2], [3.6, HEAD.y + 26.4, -1, 1.1]])], 1.4), up, over);
          put3('hatTrim', o.trim, 'hatT', any([less(function (x, y, z) { return Math.max(Math.hypot(x, z) - 9.4 + 0.25 * (y - HEAD.y - 6.6), Math.abs(y - HEAD.y - 7.6) - 1.1); }, function (x, y, z) { return Math.hypot(x, z) - 6; }), star3(2.6, [0, HEAD.y + 12.6, 5.6], -18)]), up, over, { cell: 0.36 });
        } else if (hat === 2) {
          var helm = less(any([grow(headBall, 1.5), slabRidge()], 0.6), function (x, y, z) { return Math.max(Math.min(Math.max(Math.abs(y - HEAD.y + 0.6) - 3.1, Math.abs(x) - 7.6), Math.max(Math.abs(x) - 0.75, y - HEAD.y - 0.5, HEAD.y - 9 - y)), 2 - z); });
          put3('hat', o.hatC, 'hat', helm, [-13, 11.5, -13], [13, 37, 13], { prop: 0.75 });
          put3('hatTrim', o.trim, 'hatT', any([path([[0, HEAD.top + 1, 3, 1.6], [0, HEAD.top + 6, 0.5, 2.7], [0, HEAD.top + 5, -5, 2.6], [0, HEAD.top - 2, -10.4, 2], [0, HEAD.top - 8, -12.4, 1]]), both3(ell([11.6, HEAD.y - 0.6, 0], [1.3, 2.3, 2.3]))]), [-15, 18, -17], [15, 45, 8]);
        } else if (hat === 3 || hat === 4) {
          var q = hat === 3, y0 = HEAD.y + (q ? 5.6 : 6.4), r0 = q ? 8.6 : 7.4;
          out.push(['hat', o.trim, keep('crown' + tag, function () { return merge([crownRing(r0, r0 + 1.6, y0, q ? 8 : 6.4, 1.6, draft ? 60 : 120, points(q ? 5 : 7, 0.42)), lathe([[r0 + 0.2, y0 - 0.4], [r0 + 0.9, y0 + 0.4], [r0 + 0.9, y0 + 1.6], [r0 + 0.2, y0 + 2.4]], 60)]); })]);
          out.push(['hatTrim', o.accent, keep('jewels' + tag, function () {
            var l = beads(q ? 5 : 7, r0 + 1, y0 + (q ? 8 : 6.4) + 0.5, q ? 1.35 : 1).concat(beads(q ? 5 : 7, r0 + 0.5, y0 + 1.2, 0.9));
            if (q) l.push(lathe(selfSupporting(curve([[r0 - 1.2, y0], [r0 - 1, y0 + 3], [4.6, y0 + 6.4], [0.05, y0 + 7.4]], 0.6)), 40)); // the cap inside
            return merge(l);
          })]);
        } else if (hat === 5) {
          var face = ell([0, HEAD.y - 0.8, 9], [8.2, 7.6, 9]);
          put3('hat', o.hatC, 'hat', less(any([grow(headBall, 1.7), cap([0, HEAD.y + 6, -5], [0, HEAD.y + 12, -9.6], 6, 1.4), ell([0, 14.6, 0], [9.4 * g, 4.4, 8.6 * g])], 1.6), face), [-14, 9, -15], [14, 40, 14], { prop: 0.75 });
          put3('hatTrim', o.trim, 'hatT', any([ball([0, 12.4, 9 * g], 1.7), star3(1.6, [0, 12.4, 10.6 * g])]), [-3, 9, 4], [3, 15, 13], { cell: 0.32 });
        } else if (hat === 6) {
          var mitre = less(function (x, y, z) { var t = clamp((y - HEAD.y - 4) / 17, 0, 1), w = 9 * (1 + 0.16 * Math.sin(t * Math.PI)) * Math.sqrt(1 - Math.pow(t, 2.4)); return Math.max(Math.hypot(x, z * (1 + 0.5 * t)) - w, HEAD.y + 4 - y) * 0.8; }, function (x, y, z) { return Math.max(Math.abs(z) - 0.9, HEAD.y + 12.5 - y); });
          put3('hat', o.hatC, 'hat', mitre, up, over);
          put3('hatTrim', o.trim, 'hatT', any([less(function (x, y, z) { return Math.max(Math.hypot(x, z) - 10.1, Math.abs(y - HEAD.y - 5.6) - 1.2); }, function (x, y, z) { return Math.hypot(x, z) - 6; }), function (x, y, z) { return Math.max(mitre(x, y, z) - 0.7, Math.min(Math.max(Math.abs(x) - 1, HEAD.y + 5 - y), Math.max(Math.abs(y - HEAD.y - 11.4) - 1, Math.abs(x) - 3.6)), y - HEAD.y - 16, -z); }]), up, over, { cell: 0.36 });
        } else if (hat === 7) {
          put3('hat', o.hatC, 'hat', function (x, y, z) { return Math.max(grow(headBall, 1.8)(x, y, z), HEAD.y + 3.4 - y); }, up, over);
          put3('hatTrim', o.trim, 'hatT', any([both3(path([[9, HEAD.y + 5, 0, 2.8], [12.6, HEAD.y + 10, 0, 2.2], [13.8, HEAD.y + 14.4, 0, 1.4], [12.8, HEAD.y + 17.6, 0, 0.7]])), less(function (x, y, z) { return Math.max(headBall(x, y, z) - clamp(y - HEAD.y - 2, 1, 2.4), Math.abs(y - HEAD.y - 4.2) - 1.1); }, headBall)]), [-18, 20, -14], [18, 42, 14]);
        } else if (hat === 8) {
          out.push(['hat', o.hatC, keep('tower' + tag, function () { return merge([lathe(selfSupporting([[7.4, HEAD.y + 5], [8.4, HEAD.y + 6.5], [7.6, HEAD.y + 7.4], [7.6, HEAD.y + 11], [9.6, HEAD.y + 13.2], [9.6, HEAD.y + 15], [0.05, HEAD.y + 15]]), 72), crownRing(9.6, 9.6, HEAD.y + 14, 5, 2.4, draft ? 60 : 180, battlement(6))]); })]);
          out.push(['hatTrim', o.trim, keep('towerT' + tag, function () { return lathe([[7.7, HEAD.y + 6.4], [8.3, HEAD.y + 7], [8.3, HEAD.y + 8.4], [7.7, HEAD.y + 9]], 72); })]);
        } else if (hat === 9) {
          var earF = function (k) { return both3(put(slab(function (x, y) { return poly2([[-4.6, -3], [4.6, -3], [0.4, 7.4]])(x, y) - 0.9 + k; }, 1.7 - k * 0.4, 0.8), [6.8, HEAD.y + 9, k ? 0.9 : 0], -20)); };
          put3('hat', o.hair, 'hat', earF(0), up, over); put3('hatTrim', '#ff9fb0', 'hatT', earF(1.7), up, over, { cell: 0.34 });
        } else if (hat === 10) {
          put3('hat', o.hatC, 'hat', turnedAt(HEAD.y + 6.4, [[7.6, 0], [7, 1.4], [0.9, 15]], 15), up, over);
          put3('hatTrim', o.trim, 'hatT', any([ball([0, HEAD.y + 21.6, 0], 2.4), less(function (x, y, z) { var r = Math.hypot(x, z), a = Math.atan2(z, x), t = (y - HEAD.y - 7) / 13.6; return Math.max(r - lerp(8, 1.6, t), Math.abs(((a / TAU * 2 + t * 2.2) % 1 + 1) % 1 - 0.5) * 8 - 1.3, HEAD.y + 7.4 - y); }, function (x, y, z) { return Math.hypot(x, z) - lerp(6.6, 0.3, (y - HEAD.y - 7) / 13.6); })]), up, over, { cell: 0.36, prop: 0 });
        }
        function slabRidge() { return function (x, y, z) { return Math.max(Math.abs(x) - 0.9, Math.hypot(y - HEAD.y, z) - 12.2, HEAD.y - 1 - y); }; }
        // things to hold, all standing on the ground beside the right hand
        var X = 11.4 * g, Z = 4.4, w = o.hold, zone = [[X - 9, 0, Z - 7], [X + 10, 46, Z + 8]];
        if (w === 1) {
          put3('hold', '#d3dae4', 'hold', put(function (x, y, z) { return Math.max((Math.abs(x) + Math.abs(z) * 2.2 - 2.3) * 0.5, y - 14, -y); }, [X, 0, Z]), zone[0], zone[1], { cell: 0.36 });
          put3('holdTrim', o.trim, 'holdT', any([cap([X - 3.6, 14.4, Z], [X + 3.6, 14.4, Z], 1.15), cap([X, 14, Z], [X, 19.4, Z], 1.1), ball([X, 20.4, Z], 1.8)]), [X - 6, 10, Z - 3], [X + 6, 24, Z + 3], { cell: 0.34 });
        } else if (w === 2) {
          put3('hold', '#8a5a3a', 'hold', path([[X, 0, Z, 1.35], [X, 27, Z, 1.2], [X - 2.4, 30, Z, 1], [X - 1.8, 33.6, Z, 0.9]]), zone[0], zone[1], { cell: 0.36 });
          put3('holdTrim', o.accent, 'holdT', ell([X + 0.6, 31.4, Z], [2.4, 3.2, 2.4]), [X - 4, 26, Z - 4], [X + 5, 36, Z + 4], { cell: 0.32 });
        } else if (w === 3) {
          var sh = function (x, y) { return poly2([[-5.4, 6.4], [0, 7.4], [5.4, 6.4], [5, -0.6], [3, -4.6], [0, -7.4], [-3, -4.6], [-5, -0.6]])(x, y) - 0.4; };
          put3('hold', o.hatC, 'hold', put(slab(sh, 1.2, 0.5), [X - 2.4, 8, 8.6]), [X - 11, 0, 5], [X + 6, 18, 12], { cell: 0.36 });
          put3('holdTrim', o.trim, 'holdT', put(slab(function (x, y) { return Math.min(Math.max(sh(x, y), -sh(x, y) - 1.1), Math.max(Math.min(Math.abs(x), Math.abs(y - 1)) - 0.7, sh(x, y))); }, 0.8, 0.3), [X - 2.4, 8, 9.6]), [X - 11, 0, 7], [X + 6, 18, 13], { cell: 0.32 });
        } else if (w === 4) {
          put3('hold', o.accent, 'hold', any([ball([X + 1.4, 4, Z + 1], 4), cap([X + 1.4, 7, Z + 1], [X + 1.4, 10.4, Z + 1], 1.7)], 1), [X - 6, 0, Z - 6], [X + 8, 11, Z + 8], { cell: 0.36, prop: 0.75 });
          put3('holdTrim', '#c99559', 'holdT', any([cap([X + 1.4, 10, Z + 1], [X + 1.4, 12.4, Z + 1], 1.3), torusAt(X + 1.4, 9.6, Z + 1, 1.9, 0.7)]), [X - 3, 8, Z - 4], [X + 6, 15, Z + 6], { cell: 0.32 });
        } else if (w === 5) {
          put3('hold', '#8a5a3a', 'hold', any([cap([X, 0, Z], [X, 34, Z], 1.2), ball([X, 35, Z], 1.7)]), zone[0], zone[1], { cell: 0.36 });
          put3('holdTrim', o.accent, 'holdT', function (x, y, z) { return Math.max(poly2([[X - 1, 33], [X + 9, 33 - 1.2], [X + 9, 21.4], [X + 5, 19.4 - 0.6], [X - 1, 13]])(x, y), Math.abs(z - Z - 0.7 * Math.sin((x - X) * 0.8)) - 0.85) * 0.9; }, [X - 3, 10, Z - 4], [X + 11, 36, Z + 4], { cell: 0.36 });
        }
        return out;
      }
      function torusAt(x0, y0, z0, R, r) { var t = torus(R, r); return function (x, y, z) { return t(x - x0, y - y0, z - z0); }; }
      function turnedAt(y0, pts, h) { // solid of revolution standing at height y0: pts [radius, height] joined by straight lines
        var f = turned(function (v) { for (var i = 1; i < pts.length; i++) if (v <= pts[i][1] || i === pts.length - 1) { var a = pts[i - 1], b = pts[i]; return lerp(a[0], b[0], clamp((v - a[1]) / (b[1] - a[1]), 0, 1)); } }, h, 0.5);
        return function (x, y, z) { return f(x, y - y0, z); };
      }

      // ---- Horses, unicorns and dragons: a bust facing +x on a round foot of radius about 9, 0 at the foot ----
      var STEEDS = ['Horse', 'Unicorn', 'Dragon', 'Sea horse'];
      function steed(kind, col, draft, soft) { // col: { body, trim, accent, ink }. soft: rounder, for the cute set
        var c = cellOf(draft), out = [], W = soft ? 0.95 : 0.78, dragon = kind === 2, sea = kind === 3;
        function flat(f) { return function (x, y, z) { return f(x, y, z / W) * 0.86; }; }
        function add(name, color, f, lo, hi, opt) { out.push([name, color, keep(['steed', name, kind, soft, draft].join(), function () { return sculpt(f, lo, hi, opt && opt.cell ? opt.cell * (draft ? 1.7 : 1) : c, opt); })]); }
        var neck = path([[-0.6, -2, 0, 8.8], [-3.2, 7, 0, 8], [-4, 15, 0, 6.8], [-1.4, 23, 0, 5.8], [1.6, 27, 0, 5.4]]), chest = ell([3.4, 4, 0], [6, 8, 6.4]);
        var skull = dragon ? any([cap([1.4, 27.4, 0], [6.4, 24.4, 0], 5.4, 4.2), cap([6.4, 24.2, 0], [13.4, 18.4, 0], 3.7, 2.9), ell([13.2, 19.8, 0], [2.8, 2.2, 2.9])], 1.2)
          : sea ? any([cap([1.4, 27.4, 0], [5, 25, 0], 5.6, 4), cap([5, 25, 0], [14.6, 19, 0], 2.8, 2), ball([14.8, 18.8, 0], 2.5)], 1.6)
            : any([cap([1.6, 27, 0], [5.6, 23, 0], 5.5, 4.9), cap([5.6, 23, 0], [soft ? 9.4 : 10.8, soft ? 18 : 16.2, 0], soft ? 4.8 : 4.1, soft ? 4.2 : 3.3)], 1.4);
        var jaw = dragon ? cap([5, 21, 0], [11.6, 15.8, 0], 2.6, 1.7) : ell([4.4, 21.4, 0], [4, 4, 4.6]), ears = dragon ? null : both3z(sea ? cap([-1, 30, 2.4], [-3, 35, 3.6], 1.5, 0.6) : any([cap([0.2, 30.4, 2.9], [-0.8, 37, 3.4], 2.1, 0.5)]));
        var head = any([skull, jaw], dragon ? 0.8 : 1.6), throat = dragon ? cap([6.4, 20, 0], [3.4, 11, 0], 2, 4) : cap([5.4, 18.6, 0], [3, 11, 0], 3, 4.4), base = any([neck, chest, throat, head], 2.6), body = flat(ears ? any([base, ears], 0.7) : base);
        var nx = dragon ? 14.4 : soft ? 11.6 : 12.6, ny = dragon ? 20.6 : soft ? 18.4 : 16.4;
        var cuts = both3z(any([ell([nx, ny, 2.3], [1.1, 0.8, 1.1])].concat(dragon ? [cap([15.6, 17.2, 2.6], [7, 21.4, 4], 0.45)] : sea ? [] : [cap([soft ? 11.6 : 13, soft ? 14.8 : 13.6, 2.4], [soft ? 7.4 : 8.6, soft ? 16.4 : 16, 3.6], 0.45), ell([0.6, 32.4, 4.5], [0.9, 2.4, 1])])));
        add('knight', col.body, less(body, flat(cuts)), [-15, 0, -10], [20, 39, 10], { prop: 0.75 });
        // eyes and brow
        var ex = dragon ? 5.4 : 5, ey = dragon ? 26 : 25.4, ez = 0; for (var i = 9; i > 0; i -= 0.05) if (body(ex, ey, i) < 0) { ez = i; break; }
        add('knightEyes', col.ink, both3z(ell([ex, ey, ez - 0.1], soft ? [1.6, 2, 0.8] : [1.35, 1.35, 0.7])), [2, 21, -9], [9, 30, 9], { cell: 0.28, prop: 0 });
        // mane, fins or spikes
        var crest = [], line = curve([[4, 31.6], [-1.2, 32.2], [-5.6, 29.8], [-8.6, 25.4], [-10.4, 20], [-11.6, 14], [-11.4, 7.5]], 1), locks = dragon ? 7 : 11;
        for (i = 0; i < locks; i++) {
          var q = line[Math.round(i / (locks - 1) * (line.length - 1))], t = i / (locks - 1), e = dragon ? 1 : 0.8 + 0.35 * Math.sin(t * Math.PI);
          crest.push(dragon ? cap([q[0] + 2.4, q[1] - 1.2, 0], [q[0] - 1.6 - 3 * t, q[1] + 3.4 - 1.6 * t, 0], 2.6, 0.5) : sea ? cap([q[0] + 2.2, q[1] - 1, 0], [q[0] - 1.6 - 2 * t, q[1] + 1.2, 0], 2.4, 0.7) : cap([q[0] + 2.6, q[1] - 0.4, 0], [q[0] - (0.8 + 1.2 * Math.sin(t * 3)) * e, q[1] - 0.4 - 1.6 * t, 0], 3.1 * e * (1 - 0.35 * t * t), 1.2));
        }
        if (kind < 2) crest.push(cap([4.4, 31.4, 0], [8, 28.2, 0], 2.2, 1.1)); // forelock
        add('mane', col.trim, function (x, y, z) { return any(crest, dragon ? 0.2 : 0.5)(x, y, z / 0.72) * 0.8; }, [-19, 0, -6], [12, 40, 6], { prop: 0.75 });
        // what makes each one special, or a bridle
        if (kind === 1) add('horn', col.accent, function (x, y, z) { var t = clamp(((x - 4) * 6.4 + (y - 30) * 11) / 162, 0, 1), dx = x - 4 - 6.4 * t, dy = y - 30 - 11 * t, a = Math.atan2(z, dx * 0.86 - dy * 0.5); return (Math.hypot(dx, dy, z) - lerp(2, 0.5, t) - 0.22 * Math.sin(a + t * 26)) * 0.8; }, [0, 27, -4], [14, 44, 4], { cell: 0.3, prop: 0.7 });
        if (dragon) {
          add('horn', col.accent, both3z(path([[-0.6, 30, 3, 1.7], [-4.4, 34, 4, 1.4], [-6.6, 38, 4.4, 0.6]])), [-9, 26, -7], [3, 41, 7], { cell: 0.32, prop: 0.7 });
          add('belly', col.accent, function (x, y, z) { return Math.max(body(x, y, z) - 0.5, Math.abs(z) - 3.6, 3 - x - 0.1 * y, y - 17, 0.62 - Math.abs(y - Math.round(y / 2.6) * 2.6)); }, [0, 0, -5], [13, 18, 5], { cell: 0.34 });
        } else if (!sea) {
          var strap = function (px, py, dx, dy, w) { return function (x, y) { return Math.abs((x - px) * dx + (y - py) * dy) - w; }; }, nose = strap(9, 19.4, 0.66, -0.75, 0.75), cheek = strap(2.6, 26, 0.96, 0.28, 0.7);
          add('bridle', col.accent, function (x, y, z) { return Math.max(flat(head)(x, y, z) - 0.55, -flat(head)(x, y, z) - 0.8, Math.min(nose(x, y), Math.max(cheek(x, y), 17 - y)), z > -9 ? -9 : 0); }, [-5, 13, -8], [15, 34, 8], { cell: 0.36, prop: 0 });
        } else add('horn', col.accent, both3z(function (x, y, z) { return Math.max(Math.hypot((x + 3) / 1.1, y - 11) - 4.6, Math.abs(z - 6.4 - 0.5 * Math.cos(Math.atan2(y - 11, x + 3) * 7)) - 1) * 0.8; }), [-10, 4, -9], [4, 17, 9], { cell: 0.36 });
        return out;
      }
      function both3z(f) { return function (x, y, z) { return f(x, y, Math.abs(z)); }; }
