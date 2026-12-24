      // -----------------------------------------------------------------------
      // Seahorse: stands up and prints like that, in one piece. A rigid ringed torso rises from the bed, the head turns on a ball in the neck,
      // and the tail is a chain of links that lies on the bed round it. Only the jaw and snout need supports.
      // -----------------------------------------------------------------------
      var WARDROBE = [RACK.hat, RACK.eyewear, RACK.neck, SLIM_BACK, RACK.tailwear, { id: 'hold', label: 'Tail holds', items: [['Nothing']].concat(RACK.hold.items.slice(1)) }];
      var PATTERNS = ['Plain', 'Patches', 'Diamonds', 'Stripes', 'Hearts', 'Dots', 'Saddles'], CRESTS = ['Coronet', 'Spines', 'Webbed', 'Horns', 'Plain'], MOUTHS = ['Trumpet', 'Smile', 'Open O', 'Plain'];
      var BODIES = ['Smooth', 'Ringed', 'Spiny', 'Knobbly'], FINS = ['Fan', 'Frill', 'Spiky', 'Off'], RIDGES = ['Off', 'Webbed', 'Spikes', 'Bumps'], TAILS = ['Curl', 'Pointed', 'Heart', 'Star', 'Bobble'];
      // The torso from the bed up: z and y of its middle, half depth, half width. RING: mm between two rings, SEAT: where the head sits on the neck, NZ: the neck's axis.
      var SPINE = [[-0.6, -3, 8.6, 7.6], [-0.4, 2, 8.6, 7.6], [0.8, 9, 9.2, 8.2], [4, 16.5, 11.4, 9.7], [8, 24, 13.9, 11.3], [10, 32, 14.8, 12], [9.7, 39.5, 13.9, 11.4], [7, 46.5, 12.1, 10.1], [3.6, 52.5, 9.9, 8.6], [1.6, 57, 7.8, 7.3], [1, 62, 6.4, 6.4], [1, 68, 6, 6]];
      var RING = 6.7, SEAT = 59, NZ = 1, HEAD = [0, 70, 12.5], SKULL = [10.4, 10.8, 12.6];

      // Sizes for the current sliders, in mm at 100% size.
      function layout(p) {
        var g = Math.max(p.gap / (p.size / 100), 0.32), wide = Math.max(g - 0.5, 0), hk = p.headSize / 100, ck = p.chub / 100, L = { g: g, hk: hk, ck: ck, links: [] }, i, l = L.links, n = Math.round(p.links), kind = Math.round(p.tailTip);
        for (i = 0; i < n; i++) { // the tail, thinner towards the tip
          var t = i / Math.max(n - 1, 1), f = 1 - Math.pow(t, 0.85), k = lerp(1, ck, 0.6);
          var a = { r: 3 + 0.8 * wide, w: lerp(5.1, 7.4, f) * k, h: Math.max(lerp(9.4, 12, f) * k, 9.3) + 1.6 * wide, wall: 2.4, slope: 0.4, round: 1, len: kind === 0 ? 17 : kind > 1 && kind < 4 ? 15 : 14 };
          a.w = Math.round(a.w * 20) / 20; a.h = Math.round(a.h * 20) / 20; if (kind === 0 && i === n - 1) a.side = 17; l.push(a);
        }
        sizeLinks(l, g);
        L.at = { x: 1.6, z: -2.6, turn: Math.PI - 0.68 }; // the first ball of the tail, inside the foot of the torso; the tail leaves backwards and to the side
        L.tail = foreLeg(l, g, L.at);
        L.chain = runLinks(l, L.at.x, L.at.z, L.at.turn, function (i) { return -lerp(0.2, 0.23, i / n); });
        L.ball = [0, SEAT + 5.7, NZ]; L.jNeck = ballPin(L.ball, [0, -1, 0], 4.6, 2.4, g, 0.24);
        L.hc = [0, SEAT + (HEAD[1] - SEAT) * hk, NZ + (HEAD[2] - NZ) * hk]; L.hr = [SKULL[0] * hk, SKULL[1] * hk, SKULL[2] * hk]; L.top = L.hc[1] + L.hr[1]; L.chin = SEAT - 8 * hk; L.wreath = true;
        return L;
      }
      // Where a point of the middle plane lies along the torso (s, mm from the foot) and how far in front of its middle line (v), looked up in a table.
      var TORSO = (function () {
        var P = [], i, k, n = SPINE.length;
        for (i = 0; i < n - 1; i++) for (k = 0; k < 8; k++) {
          var a = SPINE[Math.max(i - 1, 0)], b = SPINE[i], c = SPINE[i + 1], d = SPINE[Math.min(i + 2, n - 1)], t = k / 8;
          P.push([0, 1, 2, 3].map(function (q) { return 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t); }));
        }
        P.push(SPINE[n - 1]);
        P[0].push(0); for (i = 1; i < P.length; i++) P[i].push(P[i - 1][4] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
        var Z0 = -20, Y0 = -4, W = 116, H = 156, T = new Float32Array(W * H * 4);
        for (var j = 0; j < H; j++) for (i = 0; i < W; i++) {
          var z = Z0 + i / 2, y = Y0 + j / 2, best = 1e9, o = (i + j * W) * 4;
          for (k = 0; k < P.length - 1; k++) {
            var A = P[k], B = P[k + 1], dz = B[0] - A[0], dy = B[1] - A[1], u = clamp(((z - A[0]) * dz + (y - A[1]) * dy) / (dz * dz + dy * dy), 0, 1), ez = z - A[0] - u * dz, ey = y - A[1] - u * dy, q = ez * ez + ey * ey;
            if (q < best) { best = q; T[o] = lerp(A[4], B[4], u); T[o + 1] = Math.sqrt(q) * (ez * dy - ey * dz < 0 ? -1 : 1); T[o + 2] = lerp(A[2], B[2], u); T[o + 3] = lerp(A[3], B[3], u); }
          }
        }
        var out = [0, 0, 0, 0];
        function look(y, z) { // [s, v, half depth, half width]; the same array every time
          var a = clamp((z - Z0) * 2, 0, W - 1.001), b = clamp((y - Y0) * 2, 0, H - 1.001), i = a | 0, j = b | 0, o = (i + j * W) * 4, f = a - i, h = b - j, w = W * 4;
          for (var q = 0; q < 4; q++) out[q] = (T[o + q] * (1 - f) + T[o + 4 + q] * f) * (1 - h) + (T[o + w + q] * (1 - f) + T[o + w + 4 + q] * f) * h;
          return out;
        }
        return { look: look, long: P[P.length - 1][4], ring: function (n) { // the back of ring n: { z, y } on the middle line's rear, and which way is out
          var s = n * RING, k = 0; while (k < P.length - 2 && P[k + 1][4] < s) k++;
          var A = P[k], B = P[k + 1], u = clamp((s - A[4]) / (B[4] - A[4]), 0, 1), dz = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dz, dy), b = lerp(A[2], B[2], u);
          return { z: lerp(A[0], B[0], u) - b * dy / l, y: lerp(A[1], B[1], u) + b * dz / l, nz: -dy / l, ny: dz / l, mz: lerp(A[0], B[0], u), my: lerp(A[1], B[1], u) };
        } };
      })();
      function slope(t) { return ((t % 1) + 1.5) % 1 - 0.5; } // -0.5..0.5, 0 on every whole number

      function buildSeahorse(p, draft) {
        var L = layout(p), g = L.g, R = new Rig(draft ? 1.3 : 0.6), S = new Rig(draft ? 1.3 : 0.62), fine = draft ? 1 : 0.5, hk = L.hk, ck = L.ck, sn = p.snout / 100, i;
        function paint(k) { return COLORS[Math.round(p[k])][1]; }
        function col(slot, trim) { return itemColor(WARDROBE, p, slot, trim); }
        function skin(b, t) { var at = R.bones[b].at; return function (x, y, z) { return at(x, y, z) - t; }; }
        var base = [p.size, p.gap, p.chub, draft ? 1 : 0].join(','), hide = paint('skin'), mark = paint('mark'), pat = Math.round(p.pattern), last = L.links.length - 1, wear = Math.round(p.saddle), kind = Math.round(p.tailTip);
        var bs = Math.round(p.body), ridgeKind = Math.round(p.ridge), fin = wear === 2 ? 3 : Math.round(p.fin);
        function key() { R.key = [base, p.headSize, p.snout].concat(Array.prototype.slice.call(arguments).map(function (k) { return p[k]; })).join(','); }

        // ---- torso ----
        function hub(x, z) { return Math.hypot(x, z - NZ); }
        function dish(x, y, z) { return (y - SEAT + g - 0.86 * Math.max(hub(x, z) - 3, 0)) * 0.75; }
        // d: distance to the torso; q: where the point is on it: [mm along it, angle round it from the front, how close to an edge, 0 to 1]
        var Q = [0, 0, 0], EDGES = [-0.52, 0.52, 1.86, 2.7, 3.6]; // the angles of its edges: a flat belly, wide sides with the seam down the middle, and a narrow back
        function torso(x, y, z) {
          var t = TORSO.look(y, z), s = t[0], v = t[1], m = 1 + (ck - 1) * clamp((s - 8) / 14, 0, 1) * clamp((62 - s) / 12, 0, 1), B = t[2] * m, A = t[3] * m, ax = Math.abs(x) / A, av = v / B, rho = Math.hypot(ax, av), len = Math.hypot(x, v);
          if (rho > 1.9) return len * (1 - 1.35 / rho);
          var ph = Math.atan2(ax, av), k = ph < EDGES[1] ? 0 : ph < EDGES[2] ? 1 : ph < EDGES[3] ? 2 : 3, mid = (EDGES[k] + EDGES[k + 1]) / 2, half = EDGES[k + 1] - mid, edge = Math.abs(ph - mid) / half;
          var flatness = bs === 0 ? 1 : 0.99 * lerp(1, Math.cos(half) / Math.cos(ph - mid), 0.5);
          Q[0] = s; Q[1] = ph; Q[2] = edge;
          var d = rho > 0.02 ? len * (1 - flatness / rho) : -Math.min(A, B);
          if (bs && d < 4 && d > -4) {
            var ds = slope(s / RING) * RING, on = clamp((s - 3) / 3, 0, 1) * clamp(((bs === 1 ? 61.5 : 57) - s) / 2, 0, 1), c = edge * edge; c *= c;
            var up = Math.exp(-Math.pow(ds / (ds < 0 ? 2 : 0.85), 2)); // a gentle climb below each ring, so that it prints
            d -= on * (bs === 1 ? up * (0.95 + 0.85 * c * edge) - 0.35 : bs === 2 ? up * (0.45 + 2.2 * c * c) - 0.2 : Math.exp(-ds * ds / 3.4) * 1.7 * c - 0.15);
            var w = (ph - 1.16 - 0.04 * Math.sin(s / RING * TAU)) * 12; // the seam between belly and back
            if (w < 3 && w > -3) d += 1.4 * Math.exp(-w * w / 0.4) * clamp((s - 12) / 4, 0, 1) * clamp((58 - s) / 4, 0, 1);
          }
          return d * 0.8;
        }
        function foot(x, y, z) { return smax((Math.hypot(x / 7.6, (z - 0.6) / 10) - 1) * 7.6, y - 4, 4); }
        var bw = 15 * ck + 2, BB = { box: [[-bw, 0, -13], [bw, SEAT + 8, 29 * ck]] };
        R.bone('chest', 0, [[dish, -0.2], L.tail.cuts[0], L.tail.cuts[1]]);
        key('body');
        R.add('chest', 'chest', any([function (x, y, z) { return smax(torso(x, y, z), dish(x, y, z), 1.2); }, foot, L.tail.host], 2), hide, Object.assign({ add: L.jNeck.pin(12), cell: draft ? 1.2 : 0.5 }, BB));
        var chestAt = R.bones.chest.at, skinBox = { box: BB.box, cell: draft ? 1 : 0.5, reach: 1.2 };
        function plate(name, f, half, color, bone, box) { R.add(bone || 'chest', name, function (x, y, z) { return smax(f(z, y), Math.abs(x) - half, 0.6) * 0.9; }, color, { box: box, cell: draft ? 0.8 : 0.42, free: true }); }
        function bar(a, b, r0, r1) { return cap([0, a[1], a[0]], [0, b[1], b[0]], r0, r1); }
        function between(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]; }
        // A web over spines: from start, over each tip with a hollow between them, to end. In the middle plane, [z, y].
        function web(start, tips, end, roots, sag) {
          var o = [start];
          tips.forEach(function (t, i) {
            o.push(t);
            if (i < tips.length - 1) { var m = between(t, tips[i + 1], 0.5), r = between(roots[i], roots[i + 1], 0.5); [0.2, 0.5, 0.8].forEach(function (u) { var q = between(t, tips[i + 1], u); o.push(between(q, r, sag * (u === 0.5 ? 1 : 0.72) * (m ? 1 : 1))); }); }
          });
          return poly2(o.concat([end]));
        }

        // ---- down the back: a webbed crest, then the dorsal fin, then knobs ----
        var SB = [[-3, 0, -24], [3, SEAT + 12, 12]], rings = [8, 7].map(TORSO.ring), low = [3, 2].map(TORSO.ring);
        if (wear !== 1) {
          key('body', 'ridge', 'saddle');
          if (ridgeKind === 1) {
            var tips = [[-12.6, 60.6], [-12.2, 54], [-10.8, 47.4], [-8.8, 41.4]], roots = [[-3, 57], [-3.8, 52.4], [-3, 46.8], [-2.2, 41]];
            plate('ridge', web([-3, 57.6], tips, [0, 36], roots, 0.17), 0.95, mark, 'chest', SB);
            R.add('chest', 'ridgeTip', any(tips.map(function (t) { return ball([0, t[1], t[0] + 0.6], 1.6); })), mark, { box: SB, cell: fine, free: true });
            R.add('chest', 'ridgeSpine', any(tips.map(function (t, i) { return bar(roots[i], between(roots[i], t, 0.74), 1.6, 1.15); })), paint('gemA'), { box: SB, cell: fine, free: true });
          } else if (ridgeKind) R.add('chest', 'ridge', any(rings.map(function (q) { return ridgeKind === 2 ? cap([0, q.y, q.z + 1], [0, q.y + 2.4, q.z - 5], 2, 0.6) : ell([0, q.y, q.z - 0.2], [2.4, 2.3, 2.2]); })), mark, { box: SB, cell: fine, free: true });
          if (ridgeKind) {
            R.add('chest', 'ridgeLow', any(low.map(function (q) { return ball([0, q.y + 1.3, q.z - 1.9], 1.5); })), mark, { box: SB, cell: fine, free: true, avoid: [] });
            R.add('chest', 'ridgeLowBase', any(low.map(function (q) { return cap([0, q.y - 0.4, q.z + 1], [0, q.y + 0.8, q.z - 1.2], 1.9, 1.5); })), paint('gemA'), { box: SB, cell: fine, free: true });
          }
        }
        if (fin < 3) { // stands on the back, its lower edge climbing at 45 degrees so that it prints without supports
          key('body', 'fin');
          var F0 = [-3.4, 32], N = 5, tipsF = [], rootsF = [];
          for (i = 0; i < N; i++) { var an = lerp(0.22, 1.44, i / (N - 1)), len = (fin === 2 ? [11, 13.8, 14.8, 13.6, 10.6] : [13.8, 15.2, 15.6, 14.8, 13])[i]; tipsF.push([F0[0] - len * Math.cos(an), F0[1] + len * Math.sin(an)]); rootsF.push([F0[0] - 2 * Math.cos(an), F0[1] + 2 * Math.sin(an)]); }
          plate('fin', web([2, 16.8], tipsF, [2, 40], rootsF, fin === 0 ? 0.13 : fin === 1 ? -0.1 : 0.45), 0.95, mark, 'chest', SB);
          R.add('chest', 'finRays', any(tipsF.map(function (t, i) { return bar(rootsF[i], between(rootsF[i], t, i % 2 ? 0.66 : 0.52), 1.7, 0.95); }).concat([ell([0, F0[1] + 1, F0[0] + 1], [2.2, 5.4, 3])]), 0.8), hide, { box: SB, cell: draft ? 0.9 : 0.42, free: true });
        }

        // ---- markings: between the rings, on both sides of the belly and the back ----
        var blot = [null, any([disc2(2.5), rod2([-1.6, -1], [1.8, 1.2], 1.7)], 1), poly2([[0, 2.7], [3.1, 0], [0, -2.7], [-3.1, 0]]), null, function (x, y) { return heart2(2.7)(x, y + 0.3); }, disc2(1.5), null][pat];
        if (pat) {
          key('body', 'pattern', 'saddle');
          R.add('chest', 'marks', function (x, y, z) {
            var d = chestAt(x, y, z) - 0.42; if (d > 1.5) return d;
            torso(x, y, z); var s = Q[0], ph = Q[1], m = slope(s / RING - 0.5) * RING, n = Math.round(s / RING - 0.5), e;
            if (pat === 3) e = (n % 2 ? 9 : Math.abs(m) - 1.5);
            else if (pat === 6) e = Math.max(n % 2 ? 9 : Math.abs(m) - 2.2, 1.95 - ph > 0 ? (1.95 - ph) * 9 : -9);
            else e = Math.min(blot((ph - 0.84) * 11, m), blot((ph - 1.85) * 11, m));
            return Math.max(d, e, (9 - s) * 0.7, (s - 56) * 0.7);
          }, mark, skinBox);
        }

        // ---- tail ----
        var tailMark = [null, any([rod2([0, 2.4], [-3, -1.6], 1.7, 1.5), rod2([-3, -1.6], [3, -1.6], 1.5), rod2([3, -1.6], [0, 2.4], 1.5, 1.7), disc2(2.4)], 1), poly2([[0, 3.7], [5, 0], [0, -3.7], [-5, 0]]), null, function (x, y) { return heart2(4)(x, y + 0.4); }, null, any([rod2([-4.6, 0], [4.6, 0], 2.2), disc2(3)], 1)][pat];
        var tint = kind === 0 ? last - 3 : last; // the end of a curled tail is in the marking colour
        buildLinks(S, L.links, {
          g: g, id: 'link', first: false, fine: fine, color: function (i) { return i >= tint && kind !== 1 ? mark : hide; }, key: function (i) { return [base, p.links, i === last ? kind : 0, bs].join(','); },
          same: function (i) { return [i === last, i >= tint, pat === 3 ? i % 2 : '', p.tailwear && i > last - 6 ? i : '', ridgeKind && i < 3 ? i : ''].join(); }, // what a link wears besides its sizes
          sole: function (a, i) { return i >= tint ? null : { y: 0.17 * a.h, name: 'belly' + (i + 1), color: paint('tummy') }; },
          shape: function (a, i, tip) {
            var c = a.from, k = a.w / 4.8, l = [], j, body;
            if (!tip) {
              body = linkBody(a, false, 0.3);
              if (!bs) return body;
              var m = lerp(a.from, a.to, 0.6), high = bs === 2 ? 1.7 : 1, hh = a.h * 0.56;
              return function (x, y, z) { // a raised ring with a point on every edge, and a small button on top
                var d = body(x, y, z); if (d > 4) return d;
                var ph = Math.atan2(x / a.w, (y - a.h * 0.44) / hh), c2 = Math.cos(4 * ph), e = c2 * c2 * c2 * c2; if (Math.abs(ph) > 1.9) e = 0;
                return Math.max(d - (0.35 + high * e) * Math.exp(-Math.pow((z - m) / (z < m ? 1.9 : 1.2), 2)), -y);
              };
            }
            if (kind === 1) return function (x, y, z) { var u = clamp((z - c) / a.len, 0, 1), w = a.w * (1.05 - 0.72 * u), h = a.h * (0.56 - 0.36 * u); return (Math.hypot(x / w, (y - h * 0.78) / h) - 1) * Math.min(w, h) * 0.9; };
            if (kind === 0) { var hx = 0, hz = c + 1.6, hd = 0; for (j = 0; j < 9; j++) { var q = 4.1 - j * 0.24; l.push(put(ell([0, q * 0.86, 0], [q, q, 1.9]), [hx, 0, hz], 0, 1, 0, hd * 360 / TAU)); hd -= 0.36; hx += 2.5 * Math.sin(hd); hz += 2.5 * Math.cos(hd); } return any(l, 0.7); }
            if (kind === 4) return ell([0, 4.2, c + 5], [5, 4.6, 5.4]);
            return any([linkBody(Object.assign({}, a, { to: c + 7 }), true), put(pillow(kind === 2 ? heart2(6) : star2(5, 7.6, 4), 1.2, 1.8), [0, 2.6, c + 7.4], 0, 1, kind === 2 ? 90 : -90)], 1);
          },
          deco: function (a, i, c) {
            if (c.tip) return tailWear(p, S, c.id, i, a, last, { col: col, fine: fine, mid: c.mid, top: c.top(c.mid) });
            var n = i + 1, k = a.w / 7.7, thin = Object.assign({}, c.box, { reach: 1.4, under: 0.1 }), m = c.mid, at = c.at, ty = c.top(m);
            S.key += '|' + [pat, p.gems, bs, ridgeKind].join(',');
            if (pat && i < tint) S.add(c.id, 'mark' + n, function (x, y, z) {
              var d = pat === 3 ? Math.abs(z - m) - 1.9 * k : pat === 5 ? Math.min(Math.hypot(Math.abs(x) - 3.4 * k, z - m), Math.hypot(Math.abs(x) - 6.2 * k, z - m - 0.6 * k) + 0.4) - 1.6 * k : tailMark(x / k, (m - z) / k) * k;
              return Math.max(at(x, y, z) - 0.45, d, a.h * (pat === 3 ? 0.24 : 0.5) - y, a.front(x, y, z) + 0.5);
            }, pat === 3 && i % 2 ? paint('gemB') : mark, thin);
            if (p.gems >= 1 && i < tint) S.add(c.id, 'gemA' + n, any([-1, 1].map(function (s) { var y = a.h * 0.3, x = a.w + 3; while (x > 0 && at(s * x, y, m + 0.6) > 0) x -= 0.1; return ell([s * (x - 0.1), y, m + 0.6], [0.9, Math.max(1.3 * k, 1.1), Math.max(1.3 * k, 1.1)]); })), paint('gemA'), thin);
            if (ridgeKind && i < 3) { // the knobs of the back run on over the first links
              S.add(c.id, 'knob' + n, ball([0, ty + 0.9, m], 1.5 - 0.15 * i), i % 2 ? paint('gemB') : mark, thin);
              S.add(c.id, 'knobBase' + n, cap([0, ty - 1.4, m], [0, ty + 0.1, m], 1.9 - 0.15 * i, 1.6 - 0.15 * i), paint('gemA'), thin);
            }
            if (i > last - 6) tailWear(p, S, c.id, i, a, last, { col: col, fine: fine, mid: m, top: ty });
          }
        });
        placeLinks(R, S, 'link', L.chain);
        L.links.forEach(function (a, i) { shareLink(R, S, 'link' + i, L.chain[i]); });

        // ---- head, drawn at 100% round the neck: a round skull, a long snout that flares at the tip, brows and cheeks ----
        function H1(f) { return function (x, y, z) { return f(x / hk, (y - SEAT) / hk + SEAT, (z - NZ) / hk + NZ) * hk; }; }
        function P1(q) { return [q[0] * hk, SEAT + (q[1] - SEAT) * hk, NZ + (q[2] - NZ) * hk]; }
        function onSkull(az, el, r) { return [HEAD[0] + (SKULL[0] + (r || 0)) * Math.sin(az) * Math.cos(el), HEAD[1] + (SKULL[1] + (r || 0)) * Math.sin(el), HEAD[2] + (SKULL[2] + (r || 0)) * Math.cos(az) * Math.cos(el)]; }
        var chk = p.cheeks / 100, mouth = Math.round(p.mouth), eg = p.eyeGap / 100;
        var sd = [0, -0.36, 0.933], s0 = [0, 64.4, 21.6], sl = 5 + 8.6 * sn, tipC = [0, s0[1] + sd[1] * sl, s0[2] + sd[2] * sl];
        function snoutPart(x, y, z) { // along the snout: u from the head, w off its middle line
          var dy = y - s0[1], dz = z - s0[2], u = dy * sd[1] + dz * sd[2], v = dy * sd[2] - dz * sd[1], w = Math.hypot(x, v), t = clamp(u / sl, 0, 1), r = lerp(5.4, 3.6, Math.sqrt(t)) + (mouth === 3 ? 0 : 1.5 * Math.exp(-Math.pow((u - sl) / 1.7, 2)));
          var d = smax((w - r) * 0.9, u - sl - 1.2, 1.4); d = Math.max(d, -u - 8);
          return mouth === 3 ? d : smax(d, (mouth === 2 ? 2.5 : 1.9) - w - 0.35 * Math.max(sl + 1.2 - u, 0) * 1.6, 0.6); // a round mouth, narrowing inwards
        }
        function nape(x, y, z) { // the rings of the back run on up behind the head
          var q = (Math.hypot(x / 8.2, (y - 69) / 10.5, (z - 0.4) / 9) - 1) * 8, e = slope((y - 63.5) / RING) * RING, w = Math.abs(Math.sin(2 * Math.atan2(x, 1 - z)));
          return q > 4 || q < -4 ? q : q - (0.8 + 0.8 * Math.pow(1 - w, 4)) * Math.exp(-Math.pow(e / (e < 0 ? 2.1 : 0.95), 2)) * clamp((2.6 - z) / 4, 0, 1) * clamp((75 - y) / 4, 0, 1);
        }
        var HF = any([ell(HEAD, SKULL), nape, snoutPart, cap([0, 62, 14], [0, 61.6, 22], 5.8, 4), twin(ell([5.2, 65, 13.6], [4.2 + 1.8 * chk, 5.6, 7.4]))], 3);
        HF = any([HF, ball([0, L.ball[1], NZ], 4.6 + g + 1.8)], 1.5);
        var eye = onSkull(0.94 * eg, 0.16), brow = [];
        for (i = 0; i <= 6; i++) { var ba = lerp(0.2, 1.75, i / 6), bq = onSkull(0.94 * eg, 0.16); brow.push([bq[0] + (Math.cos(ba) * 4.5) * 0.62, bq[1] + 4.9 * Math.sin(ba), bq[2] - Math.cos(ba) * 4.3 * 0.78, 0]); }
        HF = (function (f) { var b = twin(path(brow)), ch = twin(any([[1.62, -0.24], [1.78, -0.4], [1.5, -0.44]].map(function (q) { return ball(onSkull(q[0], q[1], 0.9), 1.05); }), 0.3)); return function (x, y, z) { var d = f(x, y, z); if (d > 4 || d < -4) return d; var q = b(x, y, z) / 1.5; return smin(d - (q < 3 ? 1.5 * Math.exp(-q * q) : 0), ch(x, y, z), 0.5); }; })(HF);
        if (mouth === 1 || mouth === 0) HF = ridge(HF, [twin(onto(HF, [[3.6, 60.4], [5.6, 61], [7.4, 62.6], [8.4, 64.6]]))], mouth === 1 ? -0.9 : -0.7, 0.8);
        // the underside: a cone over the neck, then falling away towards the jaw at 45 degrees
        function under(x, y, z) { var r = hub(x, z); return (SEAT + (r < 7.4 ? Math.max(r - 3, 0) : 4.4 - (r - 7.4) * 1.08) - y) * 0.68; }
        var HB = { box: [P1([-18, SEAT - 10, -17]), P1([18, 92, 41 + 9 * Math.max(sn - 1, 0)])], cell: draft ? 1.1 : 0.5, free: true };
        R.bone('head', L.chin - 2, [[under, -0.2], [L.jNeck.cut, 0.3]]);
        key('cheeks', 'mouth', 'eyeGap');
        R.add('head', 'head', H1(function (x, y, z) { return HF(x, y, z) * 0.85; }), hide, HB);
        var thin = { box: HB.box, cell: draft ? 0.8 : 0.42, free: true };
        function headPlate(name, f, half, color) { R.add('head', name, H1(function (x, y, z) { return smax(f(z, y), Math.abs(x) - half, 0.6) * 0.9; }), color, thin); }

        // ---- crest and cheek fins ----
        var crest = p.hat ? 4 : Math.round(p.crest);
        key('cheeks', 'crest', 'hat');
        if (crest === 2) {
          var ct = [[22.4, 81.6], [15.6, 87.4], [7.2, 87.6], [-1.4, 83.8], [-8.6, 77.4], [-12, 69.6]], cr = [[19, 74], [14.6, 76], [9, 76], [4, 74.6], [-1.6, 72], [-4, 67.8]];
          headPlate('crown', web([23, 74], ct, [-2, 61], cr, 0.17), 1, mark);
          R.add('head', 'crownTip', H1(any(ct.map(function (t) { return ball([0, t[1] - 0.5, lerp(t[0], 6, 0.04)], 1.75); }))), mark, thin);
          R.add('head', 'crownSpine', H1(any(ct.map(function (t, i) { return bar(cr[i], between(cr[i], t, 0.78), 2.4, 1.2); }), 0.4)), hide, thin);
        } else if (crest < 4) {
          var sp = [];
          if (crest === 0) [-2, -1, 0, 1, 2].forEach(function (q) { var a = onSkull(q * 0.5, 1.12 - Math.abs(q) * 0.12, -1.6), y = 9.4 - 1.5 * Math.abs(q); a[2] = HEAD[2] - 1.2; sp.push(cap([q * 3.3, a[1] - Math.abs(q) * 0.8, a[2]], [q * 4.3, a[1] + y - Math.abs(q) * 0.8, a[2] - 1.4], 2.3, 0.7)); });
          else if (crest === 1) [[20, 6], [15.5, 7.6], [10.6, 8.6], [5.8, 7.6], [1.4, 6]].forEach(function (q) { var u = (q[0] - HEAD[2]) / SKULL[2], y = HEAD[1] + SKULL[1] * Math.sqrt(1 - u * u) - 2; sp.push(cap([0, y, q[0]], [0, y + q[1], q[0] - q[1] * 0.5], 2.2, 0.65)); });
          else [-1, 1].forEach(function (s) { sp.push(path([[s * 3.8, 78, 13, 2.7], [s * 6.2, 83.6, 12.2, 1.9], [s * 7.8, 89, 11, 0.8]])); });
          R.add('head', 'crown', H1(any(sp, 0.7)), mark, thin);
        }
        if (p.fins >= 1) { // a fan on each cheek, pointing back and out
          key('cheeks', 'fins');
          var fk = p.fins >= 2 ? 0.92 : 0.74, fc = Math.cos(0.62), fs = Math.sin(0.62), rayT = [], rayR = [];
          for (i = 0; i < 5; i++) { var fa = lerp(-0.12, 1.3, i / 4), fl = [9.8, 11, 11.4, 10.8, 9.2][i] * fk; rayT.push([fl * Math.cos(fa), fl * Math.sin(fa)]); rayR.push([1.4 * Math.cos(fa), 1.4 * Math.sin(fa)]); }
          var fanF = web([-4, -9.4 * fk], rayT, [-4, 8.6 * fk], rayR, 0.16), rays = any(rayT.map(function (t, i) { return cap([rayR[i][0] - 1.6, rayR[i][1], 0], [t[0] * 0.66, t[1] * 0.66, 0], 1.6, 0.85); }), 0.7);
          var place = function (f) { return H1(twin(function (x, y, z) { x -= 7.6; y -= 68; z -= 6.2; return f(x * fs - z * fc, y, x * fc + z * fs); })); }; // the plate runs back and outwards from the cheek
          R.add('head', 'sidefins', place(function (a, b, c) { return smax(fanF(a, b), Math.abs(c) - 0.9, 0.5) * 0.9; }), mark, thin);
          R.add('head', 'sideRays', place(rays), hide, thin);
        }

        // ---- eyes ----
        key('eyes', 'eyeSize', 'eyeGap', 'cheeks', 'mouth');
        var E = P1(eye), ex = E[0], ey = E[1], es = p.eyeSize / 100 * hk * 0.81, eyes = eyeShapes(R, Math.round(p.eyes), ex, ey, es), eb = { box: [[-13 * hk, ey - 8 * es, NZ], [13 * hk, ey + 9 * es, 32 * hk]], cell: draft ? 0.8 : 0.4, free: true };
        R.add('head', 'eyes', any(eyes.ink), '#24222c', eb);
        if (eyes.shine.length) R.add('head', 'shine', any(eyes.shine), '#ffffff', eb);
        if (p.blush >= 1) R.add('head', 'blush', any([-1, 1].map(function (s) { return R.onFront('head', ell([0, 0, 0], [1.9 * hk, 1.3 * hk, 0.75]), s * 6.6 * hk, ey - 6.6 * hk, 0); })), '#ff8f9f', thin);

        // ---- wardrobe ----
        function onTop(b, z) { var y = 95; while (y > 0 && R.bones[b].at(0, y, z) > 0) y -= 0.1; return y; }
        var o = { col: col, skin: skin, fine: fine, draft: draft, key: key, onTop: onTop };
        L.hk = 0.5 * hk; L.eye = [ex, ey]; L.temple = 10 * hk; L.eyeLift = 1;
        wearHead(p, R, L, o);
        key('neck', 'body', 'ridge', 'saddle');
        wearNeck(p, R, { bone: 'chest', y: 50.5, z: 5, lift: 0.8, round: true, box: { box: [[-17, 30, -12], [17, SEAT + 3, 26]], cell: fine, reach: 1.4, avoid: [['head', g + 0.8]] } }, o);
        if (wear) torsoWear(p, R, L, o, { torso: torso, Q: Q, box: BB.box });
        if (p.hold) {
          key('hold', 'holdSize', 'links', 'tailTip', 'coil');
          var held = last; // the end of a long tail lies under the chin: a link further out holds things there
          while (held > 9 && Math.hypot(L.chain[held].x, L.chain[held].z - 8) < 55) held--;
          if (held < last) o.holdAvoid = [['link' + (held - 1), L.g + 1.4], ['link' + (held + 1), L.g + 1.4]];
          tailHold(p, R, L, held, held === last ? L.links[last].from + 5 : lerp(L.links[held].from, L.links[held].to, 0.5), o);
        }
        return { rig: R, L: L };
      }

      // The body slot on a standing torso: a jumper, wings, bows, lights, flowers.
      function torsoWear(p, R, L, o, T) {
        var it = Math.round(p.saddle), c1 = o.col('saddle'), c2 = o.col('saddle', 1), at = R.bones.chest.at, bx = { box: [[T.box[0][0] - 2, 0, -14], [T.box[1][0] + 2, 60, T.box[1][2] + 3]], cell: o.fine, reach: 1.6 };
        o.key('saddle', 'body', 'ridge');
        function along(x, y, z) { T.torso(x, y, z); return T.Q[0]; }
        if (it === 1) {
          R.add('chest', 'saddle', function (x, y, z) { var d = at(x, y, z) - 1.1; if (d > 2) return d; var s = along(x, y, z); return smax(d, Math.max(14 - s, s - 49), 0.8); }, c1, bx);
          R.add('chest', 'saddleTrim', function (x, y, z) { var d = at(x, y, z) - 1.6; if (d > 2) return d; var s = along(x, y, z), m = Math.min(Math.abs(s - 15) - 1.5, Math.abs(s - 48) - 1.5, Math.abs(s - 23) - 1.2, Math.abs(s - 31.5) - 1.2, Math.abs(s - 40) - 1.2); return smax(d, m, 0.6); }, c2, bx);
        } else if (it === 2) {
          var V = leaning(R, 'chest', [0, 36, 2], -1.36), vat = V.bones.chest.at;
          backWings(p, V, { bone: 'chest', z: 2 }, { col: o.col, fine: o.fine, onTop: function (b, z) { var y = 40; while (y > 0 && vat(0, y, z) > 0) y -= 0.1; return y; } }, 0.78, 2);
        } else if (it === 3) {
          var bow = pillow(poly2([[0, 1.4], [5.4, 5.4], [7.8, 4.6], [8.2, 0], [7.8, -4.6], [5.4, -5.4], [0, -1.4], [-5.4, -5.4], [-7.8, -4.6], [-8.2, 0], [-7.8, 4.6], [-5.4, 5.4]]), 1, 1.7), ys = [42, 31, 20.5];
          R.add('chest', 'saddle', any(ys.map(function (y, i) { return R.onFront('chest', bow, 0, y, 0, [0.72, 0.8, 0.66][i], 1.2); })), c1, bx);
          R.add('chest', 'saddleTrim', any(ys.map(function (y, i) { return R.onFront('chest', ell([0, 0, 0.4], [1.7, 1.9, 2.4]), 0, y, 0, 1, 1); })), c2, bx);
        } else if (it === 4) {
          var lights = [[], []];
          R.add('chest', 'saddle', function (x, y, z) { var d = at(x, y, z) - 0.7; if (d > 2) return d; var s = along(x, y, z), w = s - 32 - 3 * Math.cos(3 * T.Q[1]); return Math.max(d, Math.min(Math.abs(w), Math.abs(w - 12), Math.abs(w + 12)) - 0.8); }, '#4fb86a', bx);
          [44, 32, 20].forEach(function (y, i) { [-6.4, 0, 6.4].forEach(function (x, j) { lights[(i + j) % 2].push(R.onFront('chest', ell([0, 0, 0.4], [1.7, 2.3, 1.9]), x, y - (x ? 1.6 : -1.4), 0, 1, 0.6)); }); });
          R.add('chest', 'saddleTrim', any(lights[0]), c1, bx); R.add('chest', 'saddleBulbs', any(lights[1]), c2, bx);
        } else if (it === 5) {
          var spots = [[-6.6, 44], [-3.4, 38], [0.2, 32], [3.8, 26], [6.4, 20]];
          R.add('chest', 'saddle', any(spots.map(function (q, i) { return R.onFront('chest', slab(flower2(5, 4.2, 1.5), 1.4, 0.8), q[0], q[1], i * 20, 1, 0.9); })), c1, bx);
          R.add('chest', 'saddleTrim', any(spots.map(function (q) { return R.onFront('chest', ell([0, 0, 0], [1.5, 1.5, 1.4]), q[0], q[1], 0, 1, 2.2); })), c2, bx);
        }
      }
