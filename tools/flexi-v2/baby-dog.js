      // -----------------------------------------------------------------------
      // Dog: stands on its own four legs and prints like that, in one piece. Chest, one to four waist rings and rump turn on upright cone pins, the legs
      // on axles with a stop, the head on a ball that leans forward, and a linked tail on small balls. Breeds are face shapes, ears, coats and tails.
      // -----------------------------------------------------------------------
      var WARDROBE = [RACK.hat, RACK.eyewear, Object.assign({}, RACK.neck, { items: RACK.neck.items.concat([['Buckle collar', 'Pumpkin', 'Pumpkin'], ['Beaded collar', 'Gold', 'Teal']]) }), RACK.saddle, RACK.paws, RACK.tailwear, { id: 'hold', label: 'Tail holds', items: [['Nothing']].concat(RACK.hold.items.slice(1)) }];
      var FACES = ['Bulldog', 'Pug', 'Corgi', 'Husky', 'Long snout'], EARS = ['Bat', 'Tall', 'Pointed', 'Floppy', 'Folded button'];
      var COATS = ['Plain', 'Muzzle patch', 'Pug mask', 'Corgi blaze', 'Husky mask', 'Spots'], BACKS = ['Plain', 'Rump patch', 'Patches on every ring', 'White belly'], SOCKS = ['None', 'Ankle', 'High'];
      var MOUTHS = ['Closed', 'Tongue out', 'Snaggle tooth'], TAILS = ['Nub', 'Fluffy stub', 'Curl', 'Whip', 'Bushy plume'];
      var LEAN = 38 * TAU / 360, AX = [0, Math.cos(LEAN), Math.sin(LEAN)]; // the way the neck leans, from upright

      // ---- Joints that print hanging free, without support inside ----
      // A pin for sideways wiggle: two cones base to base on an upright axis, on a stem of diamond section, so every face is 45 degrees or steeper.
      // c: its centre, in the piece behind; the stem runs to +z into the piece in front.
      function conePin(c, R, g) {
        var sx = 0.46 * R, sy = 0.74 * R, top = R - 0.9, q = Math.hypot(sx, sy);
        function stem(x, w, e) { return (Math.abs(x) * sy + Math.abs(w) * sx - sx * sy) / q - e; }
        return {
          c: c, R: R,
          pin: function (len) {
            return function (x, y, z) { var w = y - c[1], a = z - c[2], r = Math.hypot(x, a); return smin(Math.max((r + Math.abs(w) - R) * 0.7071, r - R + 0.5, Math.abs(w) - top), Math.max(stem(x, w, 0), -a, a - len), 0.5); };
          },
          cut: function (x, y, z) { // positive inside
            var w = y - c[1], a = z - c[2], r = Math.hypot(x, a);
            return -Math.min(Math.max((r + Math.abs(w) - R) * 0.7071 - g, r - R + 0.5 - g, w - top - g, -w - top - 0.45), Math.max(stem(x, w, g + 0.24 * Math.max(a, 0)), -a));
          }
        };
      }
      // A ball on a stem. u: from the ball towards the piece it belongs to. The socket closes with a 45 degree roof when it opens downward.
      function ballPin(c, u, R, stem, g, lean) {
        function along(x, y, z) { return (x - c[0]) * u[0] + (y - c[1]) * u[1] + (z - c[2]) * u[2]; }
        function dist(x, y, z) { return Math.hypot(x - c[0], y - c[1], z - c[2]); }
        return {
          c: c, R: R,
          pin: function (len) { var s = cap(c, [c[0] + u[0] * len, c[1] + u[1] * len, c[2] + u[2] * len], stem, stem * 1.12); return function (x, y, z) { return smin(dist(x, y, z) - R, Math.max(s(x, y, z), along(x, y, z) - len), 0.8); }; }, // len: how far the stem goes, from the middle of the ball
          cut: function (x, y, z) {
            var d = dist(x, y, z), t = along(x, y, z), q = Math.sqrt(Math.max(d * d - t * t, 0)), w = y - c[1], s = d - R - g;
            if (u[1] < 0.3 && w > 0) s = Math.min(s, Math.max((Math.hypot(x - c[0], z - c[2]) + w) * 0.7071 - R - g, w - (R + g) * 1.3));
            return -Math.min(s, Math.max((q - stem - g - lean * Math.max(t, 0)) * 0.95, -t));
          }
        };
      }

      // Sizes for the current sliders, in mm at 100% size. The paws stand on y = 0, the front axles are at z = 0.
      function layout(p) {
        var g = p.gap / (p.size / 100), hk = p.headSize / 100, ck = p.chub / 100, L = { g: g, hk: hk, ck: ck, links: [] }, i, n = Math.round(p.rings), rl = 16.5 * p.bodyLen / 100;
        L.ay = 25 * p.legLen / 100; L.r = [18.6 * ck, 17.6 * ck]; L.by = L.ay + 9.6 + 17.6 * (ck - 1) * 0.6;
        L.rings = n; L.rl = rl; L.seams = []; for (i = 0; i <= n; i++) L.seams.push(-13.4 - rl * i);
        L.hz = L.seams[n] - 15.6; L.end = L.hz - 12.6; L.side = 9.7 * ck;
        L.pins = L.seams.map(function (z) { return conePin([0, L.by + 0.5, z - 6.3], 5.2, g); });
        L.neck = [0, L.by + 14.4 * ck, 0.6]; // the middle of the neck, where the head turns against the collar
        function up(d) { return [0, L.neck[1] + AX[1] * d, L.neck[2] + AX[2] * d]; }
        L.jNeck = ballPin(up(7.6), [0, -AX[1], -AX[2]], 6.6, 3.3, g, 0.28);
        L.head = up(12.2 * hk); L.head[1] += 1.5 * hk; L.head[2] -= 0.8 * hk; L.hr = [19.4 * hk, 18 * hk, 17 * hk]; L.hc = [0, L.head[1] + 2.4 * hk, L.head[2] - 1.5 * hk]; L.top = L.hc[1] + L.hr[1]; L.chin = L.head[1] - 21 * hk;
        // tail: where it starts on the rump and the way it goes; links stack up along a curve
        var kind = Math.round(p.tail), tk = p.tailSize / 100, m = kind === 3 ? Math.round(p.links) : kind === 4 ? Math.round(p.links) : 0, a = kind === 4 ? 0.8 : 0.95;
        L.root = [0, L.by + 13.6 * ck, L.hz - 8.5];
        var at = [0, L.by + 15.5 * ck, L.hz - 10.2], len = (kind === 4 ? 10.4 : 9) * tk;
        for (i = 0; i <= m && m; i++) { // a: lean back from upright
          var u = [0, Math.cos(a), -Math.sin(a)];
          L.links.push({ c: at, u: u, a: a, w: (kind === 4 ? 8.4 + i * 0.1 : 4.6 - i * 0.08) * tk, len: i === m ? (kind === 4 ? 24 : 13) * tk : len });
          at = [0, at[1] + u[1] * len, at[2] + u[2] * len];
          a -= (kind === 4 ? 0.4 : 0.3) * p.curl / 100;
        }
        return L;
      }
      function ringBones(n) { return ['chest', 'waist', 'waist2', 'waist3', 'waist4'].slice(0, n + 1).concat(['rump']); }
      // The skin of f at (x, y), seen from the front.
      function facing(f, x, y) { var z = 40, v; while (z > -20 && (v = f(x, y, z)) > 0.01) z -= Math.max(v * 0.6, 0.02); return z; }
      // Raises (deep < 0: sinks) the skin of f by `deep` along a line of points on it.
      function ridge(f, lines, deep, wide) {
        var near = any(lines);
        return function (x, y, z) { var d = f(x, y, z); if (d > 4 || d < -4 || z < 0) return d; var q = near(x, y, z) / wide; return q > 3 ? d : d - deep * Math.exp(-q * q); };
      }
      function onto(f, pts) { return path(pts.map(function (q) { return [q[0], q[1], facing(f, q[0], q[1]), 0]; })); } // [x, y] points laid on the skin of f
      function twin(f) { return function (x, y, z) { return f(Math.abs(x), y, z); }; } // the same on both sides
      function saw(t) { return Math.abs(((t % 1) + 1) % 1 - 0.5) * 2; } // 0..1..0
      // Fur: rows of overlapping pointed locks. u runs across, v upward. 0 at the root of a lock, 1 at its tip.
      function locks(u, v, wide, high) {
        var row = Math.floor(v / high), best = 0;
        for (var k = 0; k < 2; k++) { var r = row + k, q = saw(u / wide + (r % 2 ? 0.5 : 0)), low = r * high - (1 - q) * high * -0.1 - q * high * 0.75, h = (r + 1) * high - v; if (v > low) best = Math.max(best, clamp(h / (high * 1.75), 0, 1) * clamp((v - low) / (high * 0.3), 0, 1)); }
        return best;
      }

      // A closed outline through the points, rounded between them.
      function curve(p) {
        var out = [], n = p.length;
        p.forEach(function (b, i) { var a = p[(i + n - 1) % n], c = p[(i + 1) % n], d = p[(i + 2) % n]; for (var k = 0; k < 5; k++) { var t = k / 5, u = t * t, v = u * t; out.push([0, 1].map(function (q) { return 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * v); })); } });
        return poly2(out);
      }
      // The lips of the short-nosed faces from the front, and the fold of skin that rolls round them. f: the head, deep: how proud, wide: how soft on the outside.
      var LIPS = [
        curve([[-12.6, -17], [-15.2, -12.6], [-13.8, -7.4], [-10, -2.4], [-6, 1.4], [-2.4, 3.2], [2.4, 3.2], [6, 1.4], [10, -2.4], [13.8, -7.4], [15.2, -12.6], [12.6, -17], [6.6, -18.6], [0, -18.4], [-6.6, -18.6]]),
        curve([[-12.6, -17], [-15.4, -12], [-14, -6.6], [-10, -1.8], [-6, 1.8], [-2.4, 3.2], [2.4, 3.2], [6, 1.8], [10, -1.8], [14, -6.6], [15.4, -12], [12.6, -17], [6.6, -18.6], [0, -18.4], [-6.6, -18.6]])
      ];
      function fold(f, lips, deep, wide) {
        return function (x, y, z) { var d = f(x, y, z); if (d > 5 || d < -5 || z < 0) return d; var u = lips(x, y) - 1.1, b = u > 0 ? u / wide : u / 1.1; return Math.abs(b) > 2.6 ? d : d - deep * Math.exp(-b * b) * clamp(z / 4, 0, 1) * clamp((y + 19) / 3, 0, 1); };
      }

      // ---- Heads, drawn about the middle of the head at 100% ----
      // c: cheeks 0..1.5, m: muzzle length. Returns { f, eye: [x, y, size], nose: [x, y, size], mouth lines are carved in }.
      function headShape(kind, c, m, folds) {
        var f, z = function (v) { return 10 + (v - 10) * m; }, eye, nose, brow, lines = [], S;
        if (kind === 0) { // French bulldog: a round skull, hanging lips under a fold that arches over the nose
          f = any([ell([0, 4, -1], [19, 15, 16.4]), ell([0, -6, 0], [18.6 + 1.6 * c, 12.6, 15.6]), twin(ell([10.6, -6.4, 5.4], [7.8 + c, 8.6, 9]))], 8);
          S = any([twin(ell([6.6, -9.6, z(12.6)], [8.2, 6.4, 7.4])), ell([0, -3.2, z(12.4)], [6.2, 5.8, 6.6]), ell([0, -14, z(10.4)], [7.4, 3.6, 6.6])], 1.4);
          f = any([f, S], 1.4);
          if (folds) f = fold(f, LIPS[0], 2.4, 1.7);
          f = ridge(f, [onto(f, [[0, -4.4], [0, -10]]), twin(onto(f, [[0, -10], [2.6, -10.8], [5.6, -12.8], [8.8, -15], [11.6, -15.4]]))], -1.7, 0.8);
          if (folds) f = ridge(f, [twin(onto(f, [[4.2, 3.8], [4.2, 7.4], [6, 10], [9.4, 11], [13.4, 9]]))], 1.4, 1.6);
          if (folds) f = ridge(f, [twin(onto(f, [[6.4, -6.4], [9.4, -7.4], [12, -10]])), twin(onto(f, [[6.6, -8.8], [9.6, -9.8], [12.4, -12.6]])), twin(onto(f, [[7.2, -11.2], [9.6, -12.2], [11.6, -14]]))], -0.6, 0.6);
          eye = [11.9, 3.3, 0.9]; nose = [0, -1.4, 0.98];
        } else if (kind === 1) { // pug: flatter, wider lips, a deeper fold and a wrinkled brow
          f = any([ell([0, 4, -1], [19.4, 17, 16.6]), ell([0, -5, 0], [18.8 + 1.4 * c, 13.6, 16]), twin(ell([10, -6, 6], [8 + c, 8.6, 8.4]))], 8);
          S = any([twin(ell([6.5, -8.8, z(14)], [7.8, 6.6, 7])), ell([0, -3.6, z(13)], [7, 5.8, 6.2]), ell([0, -14, z(11)], [8.4, 4, 6])], 1.6);
          f = any([f, S], 1.4);
          if (folds) f = fold(f, LIPS[1], 2.6, 1.9);
          f = ridge(f, [onto(f, [[0, -4.4], [0, -8.8]]), twin(onto(f, [[0, -8.8], [3, -9.4], [6.6, -11.6], [9.8, -15]]))], -2, 0.85);
          if (folds) f = ridge(f, [twin(onto(f, [[2, 7], [2.6, 11], [5, 13.4], [9, 13.6], [13, 11.4]])), twin(onto(f, [[1.6, 13], [4, 16], [8, 17], [12.4, 15.4]])), twin(onto(f, [[5.6, 7.6], [7.4, 10], [10.6, 10]]))], 1.5, 1.05);
          eye = [11.9, 3.6, 1.04]; nose = [0, -1, 1.04];
        } else if (kind === 2 || kind === 3) { // corgi and husky: a wedge with wide furry cheeks and a smile
          var hus = kind === 3;
          f = any([ell([0, 5, -1.5], [18.2, 14.4, 15.6]), ell([0, -6, -1], [17.2 + 1.8 * c, 11.6, 14.4]), twin(ell([9.4, -7, 3], [8 + c, 7.4, 9]))], 8);
          S = any([cap([0, -4, 6], [0, -5.2, z(hus ? 16.6 : 16)], 9.6, hus ? 6 : 5.8), twin(ell([4.2, -8.6, z(14)], [5.6, 4.6, 6])), ell([0, -13, z(11)], [6.2, 3.6, 7])], 3);
          f = any([f, S], 5);
          if (c > 0) f = any([f, fringe(-1, 21.4 + 3.2 * c, 16 + 2.4 * c, hus ? 11 : 13, 2.6 * c, hus), fringe(4.5, 18.6 + 2 * c, 13.6 + 2 * c, hus ? 11 : 13, 2.4 * c, hus)], 1.6);
          f = ridge(f, [onto(f, [[0, -5.4], [0, -8.4]]), twin(onto(f, [[0, -8.4], [2, -10], [4.6, -10.6], [7, -9.6], [8.6, -7.4]]))], -1, 0.8);
          f = ridge(f, [twin(onto(f, [[8.6, -8.6], [9.8, -7], [9.8, -5]]))], 0.8, 1);
          eye = [9.6, 2.4, hus ? 0.9 : 0.82]; nose = [0, -3.2, hus ? 0.92 : 1];
        } else { // dachshund: a small dome and a long snout
          f = any([ell([0, 5.4, -2.4], [16.6, 14.6, 15.6]), ell([0, -4, -2], [14.6 + 1.6 * c, 12, 13.6])], 8);
          S = any([cap([0, -1.6, 6], [0, -6.4, z(21)], 10, 5.8), twin(ell([3, -9, z(17.6)], [4.4, 3.8, 6.2]))], 3);
          f = any([f, S], 6);
          f = ridge(f, [twin(onto(f, [[5.4, 9.6], [7.8, 10.6], [10.4, 9.8]]))], 0.6, 1.5);
          f = ridge(f, [onto(f, [[0, -7.4], [0, -9.6]]), twin(onto(f, [[0, -9.4], [2.4, -10.4], [5.2, -10], [8, -8.4], [10, -6.2], [10.8, -4.6]]))], -0.9, 0.75);
          eye = [8.8, 3.6, 0.8]; nose = [0, -4, 1.2];
        }
        return { f: function (x, y, z) { return f(x, y, z) * 0.75; }, eye: eye, nose: nose }; // the folds are steep: the grid needs the distance on the low side
      }

      // Cheek fur seen from the front: a rim of n points a side from the ears to the chin, standing at depth z0. rx, ry: how far it reaches.
      function fringe(z0, rx, ry, n, depth, sides) {
        return function (x, y, z) {
          var a = Math.atan2(Math.abs(x) / rx, -(y + 3.4) / ry), zc = z0 + 8 * Math.max(Math.cos(a), 0), d = Math.hypot(x, y + 3.4), reach = 1 / Math.hypot(Math.sin(a) / rx, Math.cos(a) / ry), up = clamp((a - 1.8) / 0.6, 0, 1);
          var q = saw(a / Math.PI * n * 1.35 + 0.5);
          if (sides) up += clamp((1 - a) / 0.6, 0, 1); // none under the chin
          var tooth = depth * (1 - q), t = d - reach + 11 * up, w = Math.abs(z - zc + 0.12 * (d - reach));
          return Math.max((t + tooth * 0.3 + 0.7 * w) * 0.6, (t + tooth) * 0.75, w - 4.5);
        };
      }

      // ---- Ears: leaves of a flat outline, bent to a cup. Each comes back as { f, lining } about the middle of the head ----
      function earShape(kind, k) {
        // bend: how far the edges come forward, hollow: how deep the front is scooped out, with a soft rim
        function leaf(outline, half, bend, hollow, lift, inset) {
          return function (x, y, z) {
            var w = z - bend * x * x, d = outline(x, y), t = half + 0.6 * clamp((-1 - y) / 6, 0, 1), q = clamp((-d - 1) / 2.4, 0, 1), front = t - hollow * q * q * (3 - 2 * q);
            if (lift) return Math.max(d + inset, w - front - lift, front - 0.6 - w, 0.5 - y);
            return smax(d, Math.max(-w - t, w - front), 1.8);
          };
        }
        function egg(p, r) { var f = curve(p); return function (x, y) { return f(x, y) - r; }; }
        var out, at, rz, ry = 0, half = 2.1, bend = 0.03, hollow = 2.5;
        if (kind === 0) { out = egg([[-4.6, -5], [-5.4, 3], [-6, 10], [-4.4, 17], [0, 20.4], [4.4, 17.4], [6.4, 11], [6, 4], [4.2, -5]], 2.6); at = [13, 10.6, -3]; rz = -24; ry = 12; }
        else if (kind === 1) { out = egg([[-5.6, -5], [-6, 3], [-4.8, 11], [-2, 17.6], [0.8, 19.6], [3.2, 17.4], [5.2, 11], [5.8, 3], [5.2, -5]], 2.6); at = [12.6, 11.4, -3]; rz = -22; ry = 14; }
        else if (kind === 2) { out = egg([[-6.4, -5], [-6.6, 1], [-4.8, 7.6], [-1.6, 13], [0.8, 13.6], [3.8, 8.6], [6.4, 1], [6, -5]], 2.6); at = [11.8, 12.6, -3]; rz = -14; ry = 14; }
        if (out) {
          return {
            f: put(leaf(out, half, bend, hollow), at, rz, k, 0, ry),
            lining: put(leaf(out, half, bend, hollow, 0.8, 3.3), at, rz, k, 0, ry),
            fluff: put(function (x, y, z) { var w = z - bend * x * x, l = any([rod2([-6, 0], [-1.6, 3], 1.9, 0.5), rod2([-6, 3], [-1.8, 6.4], 1.9, 0.5), rod2([-6, 6], [-2.4, 9.6], 1.6, 0.5)])(x, y); return Math.max(l, Math.abs(w - half + hollow - 0.8) - 1, out(x, y) + 0.8); }, at, rz, k, 0, ry)
          };
        }
        if (kind === 3) { // long flaps, hung high on the side of the head
          out = egg([[-2.6, 2.6], [1.4, 3], [4.8, -3.4], [7.4, -11.4], [6.8, -18.4], [2.4, -22.4], [-2.8, -21], [-5.2, -14], [-4.4, -5]], 2.4);
          return { f: any([put(function (x, y, z) { return smax(out(x, y), Math.abs(z - 1.4 * Math.sin((y + 4) / 9)) - 1.7, 1.8); }, [15.8, 9.4, -1], 12, k, 0, 50), twin(ell([13, 9.4, -1.6], [4.6, 3.6, 4.6]))], 3) };
        }
        out = egg([[-6.4, 1.4], [5.6, 2.2], [7.4, -1], [4.6, -7], [1.6, -11.6], [-0.6, -11.4], [-4.8, -5]], 1.8); // folded over: a soft triangle hanging from the corner of the head
        return { f: any([put(function (x, y, z) { return smax(out(x, y), Math.abs(z - 0.02 * x * x) - 1.6, 1.6); }, [17.4, 13.4, 3.4], 28, k * 0.8, -18, 34), ell([13.4, 14.2, 0], [5, 3.4, 5.4])], 1.6) };
      }

      // Builds the dog as it is shown. draft: a coarse one for the wardrobe pictures and for while a slider is held.
      function buildDog(p, draft) {
        var L = layout(p), g = L.g, R = new Rig(draft ? 1.5 : 0.75), fine = draft ? 1.1 : 0.5, i, hk = L.hk, ck = L.ck, nr = L.rings, B = ringBones(nr), AY = L.ay, BY = L.by, HZ = L.hz, X0 = L.side;
        function paint(k) { return COLORS[Math.round(p[k])][1]; }
        function col(slot, trim) { return itemColor(WARDROBE, p, slot, trim); }
        function skin(b, t) { var at = R.bones[b].at; return function (x, y, z) { return at(x, y, z) - t; }; }
        var base = [p.size, p.gap, p.headSize, p.chub, p.legLen, p.rings, p.bodyLen, draft ? 1 : 0].join(','), coat = Math.round(p.coat), back = Math.round(p.back), fur = paint('fur'), mark = paint('mark'), white = paint('bibColor'), bw = L.r[0] + 5, tail = Math.round(p.tail), tk = p.tailSize / 100;
        function key() { R.key = [base].concat(Array.prototype.slice.call(arguments).map(function (k) { return p[k]; })).join(','); }

        // ---- body: a barrel with rounded ends, cut into rings ----
        var rx = L.r[0], ry = L.r[1], zf = 14.8 * Math.sqrt(ck), ze = L.end;
        function barrel(x, y, z) {
          if (z > -12) z += 0.42 * Math.max(y - BY + 5, 0) * clamp((z + 12) / 12, 0, 1); // the chest leans back towards the neck
          var a = z > zf - 15 ? (z - zf + 15) / 15 : z < ze + 14 ? (ze + 14 - z) / 14 : 0, s = Math.sqrt(Math.max(1 - Math.min(a, 1) * Math.min(a, 1), 0)), t = clamp((z - HZ) / 20, 0, 1), k = 0.95 + 0.05 * t;
          var u = x / (rx * k), v = (y - BY) / (ry * k), q = Math.pow(Math.pow(Math.abs(u), 2.2) + Math.pow(Math.abs(v), 2.2), 1 / 2.2);
          if (!a) return (q - 1) * ry * k * 0.97;
          return (Math.sqrt(q * q + a * a) - 1) * 14.5 * 0.9;
        }
        function onNeck(d) { return [0, L.neck[1] + AX[1] * d, L.neck[2] + AX[2] * d]; }
        function neckRun(y, z) { return (y - L.neck[1]) * AX[1] + (z - L.neck[2]) * AX[2]; } // how far out along the neck
        var NR = 15.4 * Math.sqrt(ck), stub = cap(onNeck(-16), onNeck(-NR * 0.2), NR + 0.6, NR); // the neck stub
        function neckTop(x, y, z) { var a = neckRun(y, z), q = Math.hypot(x, (y - L.neck[1]) * AX[2] - (z - L.neck[2]) * AX[1]); return (a + g / 2 + 0.15 * q) * 0.98; } // falls away, so the head can rock
        function neckSeat(x, y, z) { var a = neckRun(y, z), q = Math.hypot(x, (y - L.neck[1]) * AX[2] - (z - L.neck[2]) * AX[1]); var w = Math.max(0, -8 - a); return (q - NR - 1.1 * w - 0.3 * w * w) / Math.hypot(1, 1.1 + 0.6 * w); } // where the collar sits
        function seam(n, side) { var z0 = L.seams[n]; return function (x, y, z) { return (0.8 + 0.06 * Math.hypot(x, y - BY) - side * (z - z0)) * 0.99; }; }
        // Hollow for a leg: a cup about the axle, open below. r: its radius.
        function hollow(s, c, r) { return function (x, y, z) { var w = y - c[0], d = Math.hypot(w > 0 ? w : w * 0.12, z - c[1]); return (s * x - X0 - 1.1 * Math.max(0, d - r)) * 0.67; }; }
        function bore(s, c) { return function (x, y, z) { return g + 0.12 - axle(s * x, Math.hypot(y - c[0], z - c[1]), X0); }; }
        // The stop: a peg on the leg in a curved pocket of the body, above the axle. Front paws may only swing forward and hind paws only back, so the dog cannot fold up.
        function stopRoom(s, c, way) { return function (x, y, z) { var a = Math.atan2(z - c[1], y - c[0]) * -way, d = Math.hypot(y - c[0], z - c[1]), e = clamp(a, 0, 0.62); return -Math.max((d < 0.1 ? 9 : Math.hypot(d - 6.9, 6.9 * (a - e))) - 1.45 - g * 0.8, X0 + 0.2 - s * x); }; }
        function stopPeg(s, c, X) { return function (x, y, z) { return Math.max(Math.hypot(y - c[0] - 6.9, z - c[1]) - 1.3, X0 + 0.8 - s * x, s * x - X); }; }
        var FRONT = [AY, 0], HIND = [AY, HZ], cuts = {}, shape = {}, rF = 3.6, rH = 5.6;
        function soft(f, list, k) { return function (x, y, z) { var d = f(x, y, z); if (d > 8) return d; for (var i = 0; i < list.length; i++) d = smax(d, list[i](x, y, z), k); return d; }; }
        B.forEach(function (b, k) {
          var hard = [], round = [], last = k === B.length - 1;
          if (k) { round.push(seam(k - 1, -1)); hard.push([seam(k - 1, -1), -0.2], [L.pins[k - 1].cut, 0.3]); }
          if (!last) { round.push(seam(k, 1)); hard.push([seam(k, 1), -0.2]); }
          [-1, 1].forEach(function (s) {
            if (!k) { round.push(hollow(s, FRONT, rF)); hard.push([hollow(s, FRONT, rF), -0.2]); }
            if (last) { round.push(hollow(s, HIND, rH)); hard.push([hollow(s, HIND, rH), -0.2]); }
            if (!k) hard.push([bore(s, FRONT), 0.3], [stopRoom(s, FRONT, 1), 0.3]);
            if (last) hard.push([bore(s, HIND), 0.3], [stopRoom(s, HIND, -1), 0.3]);
          });
          if (!k) { round.push(neckTop, neckSeat); hard.push([neckTop, -0.2]); }
          cuts[b] = hard; shape[b] = soft(k ? barrel : any([barrel, stub], 5), round, 2.4);
        });
        // chest fur
        var bib = Math.round(p.bib);
        function furry(x, y, z) { return locks(Math.atan2(x, z + 4) * 16 + 40, y + 60, 5.4, 5.2); }
        // Chest fur: a jagged ruff round the neck under the collar, and rows of locks down the front.
        function ruff(x, y, z) { var a = neckRun(y, z) + 10, u = (y - L.neck[1]) * AX[2] - (z - L.neck[2]) * AX[1], q = Math.hypot(x, u), e = saw(Math.atan2(x, -u) / TAU * 21), up = clamp((Math.abs(Math.atan2(x, -u)) - 1.5) / 0.6, 0, 1); return (q - NR - 5.6 + 2.2 * (1 - e * e) + 12 * up + 0.9 * Math.abs(a + 0.2 * (q - NR))) * 0.55; }
        if (bib) { var plain = shape.chest; shape.chest = function (x, y, z) { var d = plain(x, y, z); if (d > 6 || d < -3 || y < BY - 15) return d; if (z > -4 && d < 3) d -= 1.3 * furry(x, y, z) * clamp((bibEdge(x, y, z) - 1) / -4, 0, 1); return smin(d, Math.max(ruff(x, y, z), neckRun(y, z) + 8.4), 0.8); }; }
        function bibEdge(x, y, z) { var a = Math.abs(Math.atan2(x, z + 5)) * 17, up = clamp((y - BY + 12) / 24, 0, 1); return Math.max(Math.min(a - (9 + 14 * up) + 2.4 * saw(y / 5.2) - 0.2 * Math.max(y - BY - 6, 0), ruff(x, y, z) - 0.6), neckRun(y, z) + 8.2); }
        var floor = BY - ry - 1.5, stubTail = null;
        B.forEach(function (b, k) { R.bone(b, floor, cuts[b]); });
        // ---- tails that are one with the rump ----
        var T0 = L.root;
        if (tail === 0) stubTail = any([cap([0, T0[1] - 4.4, T0[2] + 3.6], [0, T0[1] + 0.6 * tk, T0[2] - 2.6 * tk], 4 * tk, 2.9 * tk), ell([0, T0[1] + 1.4 * tk, T0[2] - 3.6 * tk], [3.4 * tk, 3.2 * tk, 4.2 * tk]), ball([0.5 * tk, T0[1] + 3 * tk, T0[2] - 5.4 * tk], 2.3 * tk)], 1);
        else if (tail === 1) stubTail = any([cap(T0, [0, T0[1] + 4.6 * tk, T0[2] - 6 * tk], 5.4 * tk, 5.4 * tk)].concat([[0, 10.6, -7.4], [3.6, 9, -9], [-3.6, 9, -9], [2, 6.4, -12.4], [-2, 6.4, -12.4]].map(function (q) { return cap([q[0] * 0.5 * tk, T0[1] + 4.6 * tk, T0[2] - 6 * tk], [q[0] * tk, T0[1] + q[1] * tk, T0[2] + q[2] * tk], 4 * tk, 1.4 * tk); })), 1);
        else if (tail === 2) { // a curl over the back, turned a little to one side
          var ring = [], c0 = [T0[1] + 8.6 * tk, T0[2] - 2.6 * tk]; ring.push([0, T0[1] - 1, T0[2] - 1, 4.2 * tk]);
          for (i = 0; i <= 12; i++) { var th = 3.9 - i * 0.47, rr = 6.3 * tk * (1 - i * 0.012), dz = rr * Math.cos(th), out = (i < 5 ? 0 : i - 4) * 0.7 * tk; ring.push([dz * 0.5 - out * 0.87, c0[0] + rr * Math.sin(th), c0[1] + dz * 0.87 + out * 0.5, (3.9 - i * 0.1) * tk]); }
          stubTail = any(ring.slice(1).map(function (q, n) { return cap(ring[n], q, ring[n][3], q[3]); }), 0.8);
        }
        key('bib', 'tail', 'tailSize', 'links');
        B.forEach(function (b, k) {
          var last = k === B.length - 1, add = [], z0 = last ? L.end - 1 : L.seams[k], z1 = k ? L.seams[k - 1] : zf + 4, f = shape[b], hi = k ? BY + ry + 2 : L.neck[1] + NR + 2;
          if (!k) add.push(L.jNeck.pin(11));
          if (!last) add.push(L.pins[k].pin(k ? Math.min(9.4, L.rl - 6) : 9.4));
          if (last && L.links.length) { // a socket for the first link of the tail
            var J = tailPin(0), body = f, hold = cap([0, J.c[1] - L.links[0].u[1] * 6, J.c[2] - L.links[0].u[2] * 6], J.c, 6.4 * tk, L.links[0].w);
            f = any([body, function (x, y, z) { return smax(hold(x, y, z), tailTop(0)(x, y, z), 1.4); }], 3); R.bones[b].cuts.push([J.cut, 0.3], [tailTop(0), -0.2]); hi = J.c[1] + 8;
          }
          if (last && stubTail) { var trunk = f; f = any([trunk, stubTail], 1.6); hi = T0[1] + 22 * tk; }
          R.add(b, b, f, fur, { free: true, add: add.length ? any(add) : null, box: [[-bw, floor, z0 - (last ? 14 * tk : 13)], [bw, hi, z1 + 1]] });
        });
        function tailPin(n) { var a = L.links[n]; return ballPin(a.c, a.u, (tail === 4 ? 3.6 : 2.8) * tk, (tail === 4 ? 1.9 : 1.4) * tk, Math.min(g, 0.4), 0.22); }
        // The gap in front of link n: a flat face across the tail just above the ball. Positive beyond it.
        function tailTop(n) {
          var a = L.links[n], up = (tail === 4 ? 3.5 : 3.3) * tk, r0 = a.w * 0.5;
          return function (x, y, z) { var t = (y - a.c[1]) * a.u[1] + (z - a.c[2]) * a.u[2] - up, r = Math.hypot(x, (y - a.c[1]) * a.u[2] - (z - a.c[2]) * a.u[1]); return tail === 4 ? (t - Math.max(0, r - r0)) * 0.7071 : t + 0.1 * r; }; // the plume's links sit in each other like cups
        }

        // ---- coat: thin raised layers ----
        function layer(bone, name, m, box, c, t) { var at = R.bones[bone].at; R.add(bone, name, function (x, y, z) { var d = at(x, y, z) - (t || 0.4); return d > 2 ? d : Math.max(d, m(x, y, z)); }, c, Object.assign({ cell: fine + 0.05, free: true }, box)); }
        function bodyBox(k) { return { box: [[-bw, floor, k === B.length - 1 ? L.end - 16 * tk : L.seams[k] - 1], [bw, k ? BY + ry + 24 * tk : L.neck[1] + NR + 2, k ? L.seams[k - 1] + 1 : zf + 5]] }; }
        key('bib', 'back', 'tail', 'tailSize');
        if (bib) layer('chest', 'bib', function (x, y, z) { return Math.max(bibEdge(x, y, z), -9 - z) * 0.7; }, bodyBox(0), white);
        if (back === 3) B.forEach(function (b, k) { if (k) layer(b, b + 'Marks', function (x, y, z) { return y - BY + 11.4 - 1.5 * saw(z / 5.4 + 0.2); }, bodyBox(k), white); });
        else if (back) B.forEach(function (b, k) {
          var last = k === B.length - 1;
          if (back === 1 && !last) return;
          var zc = last ? HZ + 1 : k ? (L.seams[k - 1] + L.seams[k]) / 2 : L.seams[0] + 3.4, blob = any([ell([3.4, BY + ry, zc + 1], [7.2, 9, 5]), ell([8.4, BY + ry - 2, zc - 1], [5.4, 9, 4.2])], 3);
          if (back === 1) blob = any([ell([5, BY + ry - 1, HZ + 3], [8, 9, 6]), ell([10, BY + ry - 5, HZ + 2], [6, 7, 5])], 3);
          layer(b, b + 'Marks', blob, bodyBox(k), mark);
        });
        if (stubTail && tail < 3) layer('rump', 'tailMark', tail === 0 ? function (x, y, z) { return stubTail(x, y, z) - 0.3; } : tail === 1 ? function (x, y, z) { return Math.max(stubTail(x, y, z) - 0.3, (y - T0[1] - 6 * tk) + (z - T0[2] + 9 * tk) * 0.8); } : function (x, y, z) { var e = ring[ring.length - 1], q = ring[ring.length - 3]; return Math.max(stubTail(x, y, z) - 0.3, cap(e, q, 4.4 * tk, 4.4 * tk)(x, y, z)); }, bodyBox(B.length - 1), paint('tipColor'), 0.45);

        // ---- legs ----
        var fk = p.pawSize / 100, boots = Math.round(p.paws) === 2, sock = Math.round(p.socks);
        [['legFL', -1, 0], ['legFR', 1, 0], ['legHL', -1, 1], ['legHR', 1, 1]].forEach(function (q) {
          var id = q[0], s = q[1], hind = q[2], c = hind ? HIND : FRONT, X1 = X0 + g + 0.9, X = X1 + 4.9, px = X + 0.5, pz = hind ? HZ - 1.4 : 3.4, z = c[1], limb, toes = [], tips = [[], []], h = AY / 25;
          if (hind) limb = any([any([ell([X, AY - 0.4, z + 0.2], [5.9, 12, 10]), ell([X - 0.2, AY - 6.4 * h, z + 0.8], [5.4, 7.6, 7.6])], 3), path([[X, AY - 8 * h, z - 2, 4.8], [X + 0.2, 11 * h, z - 5.4, 4.2], [px, 5, pz - 4, 4.9 * fk]]), ball([X + 0.2, 11.4 * h, z - 7.4], 3)], 2);
          else limb = any([ell([X, AY + 0.2, z], [5.8, 9.4, 8.6]), path([[X, AY - 4, z, 6], [X + 0.1, AY * 0.5, z - 0.6, 5.5], [px, 5, pz - 3.4, 5.4 * fk]]), ball([X, AY * 0.56, z - 3], 3)], 3);
          limb = smaxer(limb, function (x, y) { return X1 - x - 0.9 * Math.max(0, 15 - y); }, 2.4); // flat towards the body
          [-1.5, -0.5, 0.5, 1.5].forEach(function (t, n) {
            var tx = px + t * 3.4 * fk, tz = pz + (6.4 - Math.abs(t) * 1.5) * fk;
            toes.push(put(ell([0, 0, 0], [2.25 * fk, 3.7 * fk, 4.6 * fk]), [tx, 3.3 * fk, tz - 1.4 * fk], 0, 1, 14, -t * 7));
            tips[n % 2].push(cap([tx + t * 0.35, 2.6 * fk, tz + 2.75 * fk], [tx + t * 0.35, 0.9 * fk, tz + 2.8 * fk], 0.85, 0.75));
          });
          var paw = any([ell([px, 4 * fk, pz - 2.6 * fk], [6 * fk, 5 * fk, 6.6 * fk])].concat(toes), 0.7), leg = any([limb, paw], 1.6), f = function (x, y, z) { return leg(s * x, y, z); };
          var box = { box: [[Math.min(s * (X0 - 8), s * (X + 12)), 0, z - 17], [Math.max(s * (X0 - 8), s * (X + 12)), AY + 15, z + 19]], cell: draft ? 1.2 : 0.55, free: true };
          R.bone(id, 0, [[function (x, y) { return Math.min(X0 + g * 0.8 - s * x, y - 14); }, 0]]);
          key('pawSize');
          R.add(id, id, f, fur, Object.assign({ avoid: B.map(function (b) { return [b, g + 0.4]; }), add: any([function (x, y, z) { return Math.max(axle(s * x, Math.hypot(y - c[0], z - c[1]), X0), s * x - X1 - 1.5); }, stopPeg(s, c, X1 + 5)]) }, box));
          var at = R.bones[id].at, thin = Object.assign({}, box, { cell: fine, avoid: B.map(function (b) { return [b, g + 0.5]; }) });
          if (sock && !p.paws) { key('pawSize', 'socks', 'nails'); var hs = (sock === 1 ? 0.42 : 0.62) * AY; R.add(id, id + 'marks', function (x, y, z) { return Math.max(at(x, y, z) - 0.4, (y - hs - 1.8 * saw((z + s * x) / 5)) * 0.7); }, white, thin); }
          if (p.nails >= 1 && p.paws !== 1 && !boots) { key('pawSize', 'socks', 'nails'); [0, 1].forEach(function (n) { R.add(id, id + (n ? 'toes2' : 'toes'), function (x, y, z) { return any(tips[n])(s * x, y, z); }, paint(n && p.nails >= 2 ? 'pin' : 'nailColor'), thin); }); }
          key('pawSize', 'paws');
          pawWear(p, R, id, s, { px: px, pz: pz + 0.6, hind: hind, fk: fk * 1.12, box: box, col: col, fine: fine, top: Math.min(12, AY * 0.5), avoid: B.map(function (b) { return [b, g + 0.6]; }) });
        });
        function smaxer(f, c, k) { return function (x, y, z) { return smax(f(x, y, z), c(x, y, z), k); }; }

        // ---- head ----
        var kind = Math.round(p.face), chk = p.cheeks / 100, folds = p.wrinkles >= 1, ear = Math.round(p.ears), H = headShape(kind, chk, p.muzzle / 100, folds), C = L.head, W = 26 * hk;
        function H1(f) { return function (x, y, z) { return f(x / hk, (y - C[1]) / hk, (z - C[2]) / hk) * hk; }; } // from a drawing about the middle of the head
        function neckFace(x, y, z) { return g / 2 - neckRun(y, z); }
        var headF = H1(H.f), earKey = ['face', 'cheeks', 'muzzle', 'wrinkles', 'ears', 'earSize'], low = L.chin - 1;
        R.bone('head', low, [[neckFace, -0.2], [L.jNeck.cut, 0.3]]);
        key('face', 'cheeks', 'muzzle', 'wrinkles');
        var headBox = [[-W, low, C[2] - 19 * hk], [W, C[1] + 22 * hk, C[2] + (12 + 18 * p.muzzle / 100) * hk]];
        R.add('head', 'head', function (x, y, z) { return smax(headF(x, y, z), neckFace(x, y, z), 2.4); }, fur, { box: headBox, cell: draft ? 1.3 : 0.55, free: true });
        var E = earShape(ear, p.earSize / 100), earBox = { box: [[-W - 14, low - 6, C[2] - 20 * hk], [W + 14, C[1] + 46 * hk, C[2] + 24 * hk]], cell: fine + 0.05, free: true };
        key.apply(null, earKey);
        var chestAway = [['chest', g + 0.8], ['waist', g + 0.8], ['legFL', g + 0.8], ['legFR', g + 0.8]];
        R.add('head', 'ears', H1(twin(E.f)), paint('earC'), Object.assign({ avoid: chestAway }, earBox));
        if (E.lining && Math.round(p.earIn) !== Math.round(p.earC)) R.add('head', 'earLining', H1(twin(E.lining)), paint('earIn'), Object.assign({}, earBox, { cell: draft ? 0.9 : 0.45 }));
        if (E.fluff && p.earFluff >= 1) R.add('head', 'earFluff', H1(twin(E.fluff)), paint('fluffColor'), earBox);

        // ---- face ----
        var es = H.eye[2] * p.eyeSize / 100 * hk, ex = H.eye[0] * hk * p.eyeGap / 100, ey = C[1] + H.eye[1] * hk, EX = ex / hk, EY = H.eye[1];
        L.eye = [ex, ey]; L.temple = 17 * hk;
        function near(y0, y1, x) { return { box: [[-(x || W), y0, C[2] - 2], [x || W, y1, C[2] + 36 * hk]], cell: draft ? 0.8 : 0.42, free: true }; }
        var HB = { box: [[-W - 2, low, C[2] - 12 * hk], [W + 2, C[1] + 23 * hk, C[2] + 34 * hk]], cell: draft ? 1 : 0.45 };
        function mask(name, m, c, t) { layer('head', name, H1(m), HB, c, t); }
        function eyeHole(grow) { return function (x, y) { return -(Math.hypot((Math.abs(x) - EX) / 0.9, y - EY) - grow); }; }
        key('face', 'cheeks', 'muzzle', 'wrinkles', 'coat', 'eyeSize', 'eyeGap', 'maskSize', 'ears', 'earSize');
        var ms = p.maskSize / 100, maskC = paint('mask');
        if (coat === 1 || coat === 2) {
          var arch = LIPS[kind === 1 ? 1 : 0];
          var over = coat === 2 ? 3.6 : 0;
          mask('headMask', function (x, y, z) { return Math.max((arch(x / ms, y / ms) + 0.5 - over) * ms, 3 - z); }, maskC, 0.5);
          if (coat === 2) mask('eyePatch', function (x, y, z) { x = Math.abs(x); return Math.max(Math.min(ell2([EX, EY - 0.3], [5.2, 5.6])(x, y), poly2([[EX - 4.8, EY + 2.6], [EX - 3, EY + 7], [EX - 0.4, EY + 4.6]])(x, y) - 0.5), 2 - z); }, maskC, 0.5);
        } else if (coat === 3) {
          var muzzle = function (x, y) { return Math.min(ell2([0, -8.6], [13.4 * ms, 8 * ms])(x, y), ell2([0, -16], [13, 6])(x, y)) + 1 * saw(Math.atan2(x, y + 6) * 3.2) * (y < -9 ? 1 : 0.2); };
          mask('headMask', function (x, y, z) { var w = 2.9 + 0.12 * Math.max(y - 6, 0) + 0.05 * Math.pow(Math.max(5 - y, 0), 2); return Math.max(Math.min(muzzle(x, y), Math.max(Math.hypot(x, Math.max(y - 13.6, 0)) - w * ms, -6 - y)), 1 - z); }, maskC);
          mask('headMarks', function (x, y, z) { x = Math.abs(x); return Math.max(poly2([[9, -2], [13, 0.2], [17, -0.8], [27, -5], [27, -14], [15, -14.6], [11, -12]])(x, y) - 0.6 + 0.8 * saw(y / 3.4), -muzzle(x, y) + 0.05, -5 - z); }, mark);
          mask('browMarks', function (x, y, z) { x = Math.abs(x); return Math.max(ell2([EX - 0.6, EY + 7.2], [2.9, 1.9])(x, y), 2 - z); }, mark, 0.6);
        } else if (coat === 4) {
          mask('headMask', function (x, y, z) {
            var a = Math.abs(x), face = Math.min(ell2([0, -9.6], [17.4 * ms, 9.6 * ms])(a, y), ell2([EX + 3.4, -2.4], [8.4, 5.4])(a, y)) + 0.9 * saw(Math.atan2(a, y + 5) * 3.4) * clamp((a - 8) / 3, 0, 1), eyes = Math.min(ell2([EX - 0.4, EY + 2.6], [5.6, 6.4])(a, y), ell2([EX - 1.6, EY + 7], [3.8, 3.4])(a, y));
            var stripe = Math.max(a - 3, -y - 1.4); // the coat runs down between the eyes
            return Math.max(Math.min(face, Math.max(eyes, 0.6 - a + 2.4)), -stripe, 0 - z);
          }, maskC);
          mask('headMarks', function (x, y, z) { return Math.max(Math.abs(x) - 2 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 12) / 5.4, 2))) , Math.abs(y - 12) - 5.4, 2 - z); }, maskC);
        }
        if (coat === 5) {
          var dots = function (x, y, z) { return (0.84 - Math.cos(0.66 * x + 0.3 * z + 1) * Math.cos(0.55 * y + 0.2 * x) * Math.cos(0.5 * z - 0.3 * y)) * 1.1; };
          mask('headMarks', function (x, y, z) { return Math.max(dots(x * 0.9, y + 2, z + 4), 6.4 - Math.hypot(Math.abs(x) - EX, y - EY), -y - 4, -8 - z); }, mark);
          B.forEach(function (b, k) { layer(b, b + 'Marks', function (x, y, z) { return dots(x, y, z); }, bodyBox(k), mark); });
        }
        key('face', 'cheeks', 'muzzle', 'wrinkles', 'coat', 'eyes', 'eyeSize', 'eyeGap', 'iris', 'eyeRing');
        var st = Math.round(p.eyes), eyes = eyeShapes(R, st, ex, ey, es), eb = near(ey - 9 * es, ey + 10 * es);
        if (p.eyeRing >= 1) { // a coloured iris with a dark lid
          var open = [-1, 1].filter(function (s) { return st === 0 || (st === 3 && s < 0); });
          if (open.length) {
            R.add('head', 'eyeWhites', any(open.map(function (s) { return R.onFront('head', ell([0, -0.2 * es, 0], [4.4 * es, 5 * es, kind === 1 ? 1 : 1.2]), s * ex, ey, 0); })), paint('iris'), eb);
            eyes = eyeShapes(R, st, ex - (kind === 1 ? 0 : 0.2) * es, ey + 0.2 * es, es * (kind === 1 ? 0.94 : 0.86));
            if (kind !== 1) eyes.ink = eyes.ink.concat(open.map(function (s) { var a = [], t; for (t = -5; t <= 5; t++) a.push([4.7 * es * Math.sin(t * 0.25), 5.3 * es * Math.cos(t * 0.25) - 0.2, 0.4, 0.85 - Math.abs(t) * 0.09]); return R.onFront('head', path(a), s * ex, ey, -s * 8); }));
          }
        }
        R.add('head', 'eyes', any(eyes.ink), '#1e1d24', eb);
        if (eyes.shine.length) R.add('head', 'shine', any(eyes.shine), '#ffffff', eb);
        var ns = H.nose[2] * hk, ny = C[1] + H.nose[1] * hk, wide = kind < 2 ? 4.2 : 4;
        var snout = any([ell([0, 0.5, 0.4], [wide, 2.7, 2.6]), ell([0, -1.1, 0.2], [wide * 0.66, 2.3, 2.2])], 1), holes = twin(any([ball([1.8, -0.4, 3], 1.15), cap([2.2, -0.5, 2.8], [3.5, 0.2, 2.2], 0.8, 0.5)])); 
        R.add('head', 'nose', R.onFront('head', less(snout, holes), 0, ny, 0, ns, kind < 2 ? -1.1 : -0.5), paint('nose'), near(ny - 6 * hk, ny + 6 * hk, 8 * hk));
        var mouth = Math.round(p.mouth), mz = ny - (kind < 2 ? 9 : 7.4) * hk;
        if (mouth === 1) R.add('head', 'tongue', R.onFront('head', ell([0, -1.6 * hk, 0.3], [2.5 * hk, 3.8 * hk, 1.3]), 0, mz, 0), '#f2668b', near(mz - 9 * hk, mz + 2 * hk, 6 * hk));
        if (mouth === 2) R.add('head', 'fangs', any([R.onFront('head', cap([0, 0.6 * hk, 0.2], [0, 3 * hk, 0.7], 1.1 * hk, 0.5 * hk), 3.6 * hk, mz - 1.6 * hk, 0)]), '#ffffff', near(mz - 6 * hk, mz + 4 * hk, 8 * hk));
        if (p.blush >= 1) R.add('head', 'blush', any([-1, 1].map(function (s) { return R.onFront('head', ell([0, 0, 0], [2.6 * hk, 1.7 * hk, 0.75]), s * 14 * hk, ey - 7.4 * hk, 0); })), '#ff8f9f', near(ey - 12 * hk, ey));

        // ---- linked tails: every link hangs on a ball in the one below ----
        var last = L.links.length - 1;
        L.links.forEach(function (a, i) {
          var tip = i === last, id = 'link' + i, J = tailPin(i), b = L.links[i + 1], cut = [[function (x, y, z) { return tail === 4 ? 0.75 - tailTop(i)(x, y, z) : 0.6 - tailTop(i)(x, y, z) + 0.24 * Math.hypot(x, (y - a.c[1]) * a.u[2] - (z - a.c[2]) * a.u[1]); }, -0.2]], f, plume = tail === 4;
          function own(f) { return function (x, y, z) { var dy = y - a.c[1], dz = z - a.c[2]; return f(x, dy * a.u[2] - dz * a.u[1], dy * a.u[1] + dz * a.u[2]); }; } // x across, y: towards the back (outer side) of the tail, z along it
          if (b) { cut.push([tailPin(i + 1).cut, 0.3], [tailTop(i + 1), -0.2]); }
          var e = b ? a.len + (plume ? 6.6 : 3.8) * tk : a.len, w = a.w;
          if (!plume) f = tip ? function (x, y, z) { return cap([0, 0, 0], [0, 0, e - w * 0.45], w * 0.98, w * 0.45)(x, y, z); } : function (x, y, z) { return smax(Math.hypot(x, y) - w * (0.86 + 0.14 * clamp((z - 1) / e, 0, 1)), z - e, 1); };
          else if (!tip) f = function (x, y, z) { var r = Math.hypot(x, y), t = clamp(z / e, 0, 1), th = Math.atan2(x, y); return Math.max(r - w * (0.6 + 0.5 * t) + 0.5 * tk * saw(th / TAU * 7) * t, z - e + 3.4 * tk * saw(th / TAU * 7)) * 0.7; };
          else { // the white brush: rows of locks round a pear
            var bend = function (v) { return -7 * v * v * tk; }, tufts = [cap([0, 0, 5 * tk], [0, bend(0.6), 14 * tk], 8 * tk, 6.4 * tk), cap([0, bend(0.6), 14 * tk], [0, bend(1.25), 24 * tk], 6 * tk, 1.4 * tk)];
            for (var j = 0; j < 14; j++) { var h = j * 2.4, v = j / 13, c1 = Math.cos(h), s1 = Math.sin(h), w0 = (5.6 - 2 * v) * tk, l0 = (3 + 9 * v) * tk; tufts.push(cap([c1 * w0, s1 * w0 + bend(v * 0.6), l0], [c1 * (w0 + 2.6 * tk) * (1 - 0.3 * v), s1 * (w0 + 2.6 * tk) * (1 - 0.3 * v) + bend(0.3 + v * 0.7), l0 + 8 * tk], 3.8 * tk, 1.2 * tk)); }
            f = any(tufts, 0.7);
          }
          R.bone(id, a.c[1] - 7 * tk, cut);
          key('tail', 'tailSize', 'links', 'curl'); R.key += '|' + i;
          var lo = [-w - 5, a.c[1] - 5 * tk, a.c[2] - e * Math.max(-a.u[2], 0) - w - 6], hi = [w + 5, a.c[1] + a.u[1] * e + w + 5, a.c[2] + e * Math.max(a.u[2], 0) + w + 6];
          R.add(id, id, own(f), tip ? paint('tipColor') : fur, { free: true, cell: draft ? 1 : 0.45, box: [lo, hi], add: J.pin(Math.min(7 * tk, a.len - J.R - Math.min(g, 0.4) - 0.7 * tk)) });
          if (plume && !tip) R.add(id, 'marks' + (i + 1), own(function (x, y, z) { return Math.max(any([cap([0, w * 0.55, e * 0.2], [0, w * 1.12, e * 0.95], 3 * tk, 1 * tk), cap([2.4 * tk, w * 0.5, e * 0.2], [3.2 * tk, w * 0.98, e * 0.75], 2.6 * tk, 0.9 * tk), cap([-2.4 * tk, w * 0.5, e * 0.2], [-3.2 * tk, w * 0.98, e * 0.75], 2.6 * tk, 0.9 * tk)], 0.6)(x, y, z), z - e + 0.6, 1.4 - z); }), paint('tipColor'), { free: true, cell: fine, box: [lo, hi] });
        });

        // ---- wardrobe ----
        // Lets things drawn for an upright neck or a level tail be worn on a leaning one: a look at the rig turned about the x axis. o: origin, a: lean in radians.
        function leaning(bone, o, a) {
          var c = Math.cos(a), s = Math.sin(a), V = Object.create(Rig.prototype), at = R.bones[bone].at;
          V.bones = {}; V.bones[bone] = { at: function (x, y, z) { return at(x, o[1] + y * c - z * s, o[2] + y * s + z * c); } };
          Object.defineProperty(V, 'key', { get: function () { return R.key; }, set: function (v) { R.key = v; } });
          V.add = function (b, name, f, color, q) {
            var r = 0; q.box.forEach(function (v) { r = Math.max(r, Math.abs(v[0]), Math.abs(v[1]), Math.abs(v[2])); });
            R.add(b, name, function (x, y, z) { y -= o[1]; z -= o[2]; return f(x, y * c + z * s, z * c - y * s); }, color, Object.assign({}, q, { box: q.world || [[q.box[0][0], Math.max(o[1] - r, R.bones[b].bed), o[2] - r], [q.box[1][0], o[1] + r, o[2] + r]] }));
          };
          return V;
        }
        function onTop(b, z) { var y = BY + ry + 8; while (y > 0 && R.bones[b].at(0, y, z) > 0) y -= 0.1; return y; }
        var o = { col: col, skin: skin, fine: fine, draft: draft, key: key, onTop: onTop, seat: { bone: B[1], z: (L.seams[0] + L.seams[1]) / 2, drop: 36 - BY - ry, box: [[-26 * ck, floor, L.seams[1] - 3], [26 * ck, BY + ry + 34, L.seams[0] + 3]], avoid: ['legFL', 'legFR', 'legHL', 'legHR'].map(function (b) { return [b, g + 0.6]; }).concat([['head', 1.4], ['chest', 1], ['rump', 1]]) } };
        L.chinBed = low; var chin = L.chin; L.chin = low; wearHead(p, R, L, o); L.chin = chin;
        if (p.neck) {
          key('neck', 'bib', 'face', 'cheeks', 'muzzle', 'ears', 'earSize');
          var N = leaning('chest', L.neck, LEAN), lift = 0, q0 = NR + 9, nb = { box: [[-q0, -14, -q0], [q0, 3, q0]], world: [[-q0, L.neck[1] - 24, L.neck[2] - 18], [q0, L.neck[1] + 18, L.neck[2] + 24]], cell: fine + 0.05, free: true, avoid: [['head', g + 0.25], ['legFL', g + 0.6], ['legFR', g + 0.6], ['waist', g + 0.6]] };
          var ns2 = function (b, t) { var f = N.bones[b].at; return function (x, y, z) { return f(x, y, z) - t; }; }, nk = Math.round(p.neck);
          if (nk < 7) wearNeck(p, N, { bone: 'chest', y: -5.4, z: 0, lift: lift, box: nb }, Object.assign({}, o, { skin: ns2 }));
          else { // a flat strap right under the head
            var cy = -5.5, at0 = N.bones.chest.at, strap = function (h, t, inner) { return function (x, y, z) { var w = Math.abs(y - cy) - h; return w > 3 ? w : smax(Math.max(at0(x, cy + (y - cy) * 0.4 - 1, z) - t - lift, Math.hypot(x, z) - NR - t - 1.4, NR - (inner || 0.7) - Math.hypot(x, z)), w, 0.6); }; };
            var stuck = function (f, x, rz, k, up) { return N.onFront('chest', f, x, cy, rz, k || 1, up === undefined ? 2.2 : up); };
            N.add('chest', 'neck', strap(2.4, 1.4), col('neck'), Object.assign({}, nb, { avoid: [['head', g + 0.7]].concat(nb.avoid.slice(1)) }));
            if (nk === 7) N.add('chest', 'neckTrim', any([stuck(less(slab(box2(3.6, 3.7, 0.9), 1.3, 0.5), slab(box2(2, 2, 0.4), 3, 0.2)), -1.2), stuck(slab(box2(4.4, 1.9, 1.2), 1.2, 0.5), 4.6), stuck(slab(box2(0.7, 2, 0.4), 1.1, 0.3), -1.4, 90)]), col('neck', 1), nb);
            else [['neckTrim', 0.12, col('neck', 1)], ['neckBead', -0.75, '#ec3b4f'], ['neckBead2', 0.95, '#3f6fe0']].forEach(function (b) { N.add('chest', b[0], function (x, y, z) { var c = Math.cos(b[1]), s = Math.sin(b[1]), u = x * c - z * s, v = x * s + z * c; return Math.max(strap(2.8, 2.4, 0.3)(x, y, z), Math.abs(u) - 1.4, -v); }, b[2], nb); });
          }
        }
        key('saddle', 'tail', 'tailSize', 'bodyLen', 'rings', 'bib');
        backWear(p, R, L, o);
        // the tail's own frame for bows, rings and bells: +z along it, +y away from the ground
        function tailRig(id, c, u) {
          var ang = Math.atan2(u[1], -u[2]), at = R.bones[id].at, cc = Math.cos(ang), ss = Math.sin(ang), V = { bones: {}, get key() { return R.key; }, set key(v) { R.key = v; } }; // local z -> (cos, back), local y -> up
          function out(x, y, z) { return [x, c[1] + z * ss + y * cc, c[2] - z * cc + y * ss]; }
          V.bones[id] = { at: function (x, y, z) { var q = out(x, y, z); return at(q[0], q[1], q[2]); } };
          V.add = function (b, name, f, color, q) { var r = Math.max(q.box[1][0], q.box[1][1], q.box[1][2] + 4); R.add(b, name, function (x, y, z) { y -= c[1]; z -= c[2]; return f(x, y * cc + z * ss, y * ss - z * cc); }, color, { free: true, cell: q.cell, avoid: [], box: [[-r, Math.max(c[1] - r, R.bones[b].bed), c[2] - r], [r, c[1] + r, c[2] + r]] }); };
          return V;
        }
        if (p.tailwear) {
          var lift2 = function (V, id, h) { var f = V.bones[id].at; V.bones[id].at = function (x, y, z) { return f(x, y - h, z); }; var add = V.add; V.add = function (b, n, g2, c, q) { add(b, n, function (x, y, z) { return g2(x, y + h, z); }, c, q); }; };
          if (last >= 0) L.links.forEach(function (a, i) {
            key('tailwear', 'tail', 'tailSize', 'links', 'curl'); var V = tailRig('link' + i, a.c, a.u), e = a.len; lift2(V, 'link' + i, a.w);
            tailWear(p, V, 'link' + i, i, { w: a.w, h: a.w * 2, from: 2.6 * tk, to: 2.6 * tk + e }, last, { col: col, fine: fine, mid: 2.4 * tk + e * 0.5, top: a.w * 2 });
          });
          else { key('tailwear', 'tail', 'tailSize', 'bodyLen'); var dir = tail === 0 ? [0, 0.6, -0.8] : tail === 1 ? [0, 0.65, -0.76] : [0, 0.3, -0.95], V0 = tailRig('rump', T0, dir), tw = (tail === 0 ? 3 : 4.6) * tk; V0.bones.rump.at = (function () { var f = stubTail, c = T0, a = Math.atan2(dir[1], -dir[2]), cc = Math.cos(a), ss = Math.sin(a); return function (x, y, z) { return f(x, c[1] + z * ss + y * cc, c[2] - z * cc + y * ss); }; })(); lift2(V0, 'rump', tw); tailWear(Object.assign({}, p, { tailwear: p.tailwear === 2 || p.tailwear === 3 ? 4 : p.tailwear }), V0, 'rump', 0, { w: tw, h: tw * 2, from: 2, to: 9 }, 0, { col: col, fine: fine, mid: (tail === 0 ? 4.4 : 5.6) * tk, top: tw * 2 }); }
        }
        if (p.hold) {
          var tipB = last >= 0 ? 'link' + last : 'rump', e2 = last >= 0 ? L.links[last] : null, tipAt = e2 ? [0, e2.c[1] + e2.u[1] * e2.len * 0.8, e2.c[2] + e2.u[2] * e2.len * 0.8] : [0, T0[1] + [3.4, 9, 14][tail] * tk, T0[2] - [5, 7, 4][tail] * tk];
          key('hold', 'holdSize', 'curl', 'links', 'tailSize', 'tail');
          R.bones['held'] = R.bones[tipB]; var keep = R.bones[tipB].bed; R.bones[tipB].bed = tipAt[1] - 1;
          carry(p, R, { bone: tipB, bed: tipAt[1] - 1, x: 0, z: tipAt[2], lean: 0, grip: 4, avoid: [] }, o);
          R.bones[tipB].bed = keep; delete R.bones.held;
        }
        return { rig: R, L: L };
      }
