      // -----------------------------------------------------------------------
      // Fish: nine species in one page. A big-eyed head, a straight chain of body links printed in place (belly on the bed, so the
      // chain wiggles from side to side like a swimming fish), fins that stand on the links, and a tail fin on the last link.
      // The species only differ in their numbers: the body profile, the head, which fins and what markings (see KINDS).
      // -----------------------------------------------------------------------
      var WARDROBE = [RACK.hat, RACK.eyewear, RACK.neck, SLIM_BACK, RACK.tailwear];
      var KIND_NAMES = ['Clownfish', 'Blue tang', 'Betta', 'Goldfish', 'Angelfish', 'Koi', 'Manta ray', 'Hammerhead', 'Swordfish'];
      var PATTERNS = ['Species pattern', 'Plain', 'Bands', 'Stripes', 'Patches', 'Spots', 'Swoosh', 'Dark back'];
      var DORSALS = ['Species fin', 'None', 'Low ridge', 'Tall sail', 'Swept spike', 'Flowing'];
      var TAILS = ['Species tail', 'Round fan', 'Forked', 'Crescent', 'Flowing veil', 'Swept fork', 'Sickle', 'Whip'];
      var MOUTHS = ['Little mouth', 'Big smile', 'Surprised'];
      var FIN_SIDES = ['Species fins', 'None', 'Small', 'Big'];

      // prof: [t, height of the back, half width] along the body from the head (0) to the end of the tail stalk (1).
      // head: c, r: the main ellipsoid, more: [[centre, radii]], r0: how deep the first ball sits, ex, ey, es: eyes, my: mouth height, tag: extras.
      // fin: [dorsal kind, from t, to t, height], tail: kind, pat: pattern, bands/patches: where the markings go.
      var KINDS = [
        { n: 6, wall: 2.4, tip: 9, prof: [[0, 21, 8.8], [0.3, 25.5, 9.6], [0.62, 20.5, 7.8], [0.85, 14.5, 6.2], [1, 11.5, 5.6]],
          head: { c: [0, 11.5, 0.5], r: [9.6, 11, 10], more: [[[0, 8, 8], [6.2, 6, 5]]], r0: 6.8, ex: 6.8, ey: 14.4, es: 1, my: 6.6 },
          dorsal: [2, 0.05, 0.72, 4.5], tail: 1, pect: 2, pat: 1, bands: [0.1, 0.46, 0.84] },
        { n: 6, wall: 2.4, tip: 9, prof: [[0, 24, 7.4], [0.35, 30, 8], [0.7, 22, 6.8], [1, 13, 5.4]],
          head: { c: [0, 13, 0], r: [7.6, 12.5, 9.5], more: [[[0, 9.5, 8], [4.6, 5, 5]]], r0: 6.6, ex: 5.4, ey: 16.6, es: 0.9, my: 7.4 },
          dorsal: [3, 0, 0.9, 9], tail: 2, pect: 2, pat: 5 },
        { n: 7, wall: 2.4, tip: 9, prof: [[0, 16, 6.5], [0.4, 18, 6.6], [0.8, 13, 5.8], [1, 10, 5.2]],
          head: { c: [0, 9.5, 0], r: [7, 9, 9.5], more: [[[0, 7.2, 8.5], [4.2, 4.2, 4.5]]], r0: 6.4, ex: 5, ey: 12, es: 0.85, my: 5.6 },
          dorsal: [5, 0.3, 0.97, 14], tail: 4, pect: 3, pat: 6 },
        { n: 5, wall: 2.4, tip: 9, prof: [[0, 22.5, 9.2], [0.4, 27, 10.2], [0.75, 20, 8.2], [1, 13, 6]],
          head: { c: [0, 12, 0], r: [10, 12, 10], more: [[[0, 8, 8.5], [6.4, 6, 5.5]]], r0: 6.8, ex: 6.8, ey: 15.2, es: 1, my: 7 },
          dorsal: [5, 0.08, 0.72, 9], tail: 4, pect: 3, pat: 0 },
        { n: 5, wall: 2.4, tip: 9, prof: [[0, 26, 6.4], [0.4, 37, 6.8], [0.75, 25, 6.2], [1, 13, 5.6]],
          head: { c: [0, 17, 0], r: [6.8, 15.5, 9], more: [[[0, 13.5, 8], [4, 5, 5]]], r0: 6.6, ex: 5.1, ey: 21, es: 0.85, my: 11 },
          dorsal: [4, 0.15, 0.96, 16], tail: 5, pect: 2, pat: 2 },
        { n: 8, wall: 2.4, tip: 9, prof: [[0, 15.5, 8], [0.5, 18, 8.6], [1, 10.5, 5.4]],
          head: { c: [0, 9, 0], r: [8.6, 9, 10.5], more: [[[0, 6.8, 9], [5.8, 4.8, 6.5]]], r0: 6.8, ex: 6.4, ey: 11.6, es: 0.95, my: 5.2, tag: 'whiskers' },
          dorsal: [2, 0.25, 0.6, 5], tail: 2, pect: 2, pat: 3, patches: [[0.12, 0.75, 4], [0.3, 0.7, 5], [0.46, 0.8, 4], [0.64, 0.72, 3.6], [0.82, 0.7, 3]] },
        { n: 7, wall: 2.4, tip: 30, prof: [[0, 10, 21], [0.22, 11.5, 24], [0.42, 9, 15], [0.58, 7.6, 6.5], [0.66, 6, 5], [1, 4, 1.8]],
          head: { c: [0, 5.5, 0], r: [20, 5.5, 9], more: [[[-11, 4.6, 10.5], [3.4, 2.6, 5.5]], [[11, 4.6, 10.5], [3.4, 2.6, 5.5]]], r0: 6.6, ex: 14, ey: 7.4, es: 0.8, my: 3.4, tag: 'flat' },
          dorsal: [1, 0, 0, 0], tail: 7, pect: 0, pat: 5 },
        { n: 7, wall: 2.4, tip: 9, prof: [[0, 15, 8.2], [0.35, 18, 8.8], [0.7, 12, 6.4], [1, 9, 4.8]],
          head: { c: [0, 6.6, 3], r: [22, 6.4, 7], more: [[[0, 8.5, -2], [9.5, 8.5, 9]]], r0: 6.8, ex: 18.2, ey: 7.4, es: 0.8, my: 3.8, tag: 'hammer' },
          dorsal: [3, 0.05, 0.5, 12], tail: 6, pect: 2, pat: 6 },
        { n: 7, wall: 2.4, tip: 9, prof: [[0, 16, 7.6], [0.45, 19, 8.4], [1, 9, 4.8]],
          head: { c: [0, 9.5, 0], r: [7.8, 9, 10], more: [[[0, 7.5, 8], [5, 5, 6]]], r0: 6.6, ex: 5.8, ey: 12.2, es: 0.9, my: 5, tag: 'bill' },
          dorsal: [4, 0.2, 0.55, 13], tail: 3, pect: 2, pat: 6 }
      ];

      // Smooth value k (1 = height, 2 = half width) of a profile at t, monotone between its points.
      function curve(pts, t, k) {
        var n = pts.length, i = 0;
        if (t <= pts[0][0]) return pts[0][k];
        if (t >= pts[n - 1][0]) return pts[n - 1][k];
        while (t > pts[i + 1][0]) i++;
        function slope(j) {
          if (j <= 0) return (pts[1][k] - pts[0][k]) / (pts[1][0] - pts[0][0]);
          if (j >= n - 1) return (pts[n - 1][k] - pts[n - 2][k]) / (pts[n - 1][0] - pts[n - 2][0]);
          var a = (pts[j][k] - pts[j - 1][k]) / (pts[j][0] - pts[j - 1][0]), b = (pts[j + 1][k] - pts[j][k]) / (pts[j + 1][0] - pts[j][0]);
          return a * b <= 0 ? 0 : (a + b) / 2;
        }
        var a = pts[i], b = pts[i + 1], d = b[0] - a[0], u = (t - a[0]) / d, u2 = u * u, u3 = u2 * u;
        return (2 * u3 - 3 * u2 + 1) * a[k] + (u3 - 2 * u2 + u) * d * slope(i) + (-2 * u3 + 3 * u2) * b[k] + (u3 - u2) * d * slope(i + 1);
      }

      function kindOf(p) { return KINDS[clamp(Math.round(p.kind), 0, KINDS.length - 1)]; }
      // The fins in use: the choice made on the page, or the species' own.
      var DORSAL_DEFAULT = [null, null, [0.05, 0.78, 5], [0.05, 0.8, 10], [0.15, 0.95, 15], [0.3, 0.97, 14]]; // from, to, height for each kind of fin
      function finsOf(p, K) {
        var d = Math.round(p.dorsal), q = Math.round(p.pectoral), t = Math.round(p.tail), idx = d || K.dorsal[0], o = {}, spec = idx === K.dorsal[0] ? [K.dorsal[1], K.dorsal[2], K.dorsal[3]] : DORSAL_DEFAULT[idx];
        o.dorsal = idx - 1; // 0 none, 1 ridge, 2 sail, 3 swept, 4 flowing
        if (spec) { o.dFrom = spec[0]; o.dTo = spec[1]; o.dH = spec[2]; }
        o.tail = t || K.tail;
        o.pect = q ? (q === 1 ? 0 : q === 2 ? 1 : 3) : K.pect; // 0 none, 1 small, 2 medium, 3 big
        return o;
      }
      // The tail fan: Lr length, Hh half height, rh half height of the root, sp how fast it opens, f(u): length at u in -1..1 (bottom to top), as a fraction of Lr.
      var TAIL_SHAPES = [null,
        { Lr: 15, Hh: 10, rh: 3.4, sp: 1, f: function (u) { return Math.pow(Math.max(0, 1 - u * u), 0.45); } },
        { Lr: 19, Hh: 12, rh: 3.4, sp: 1, f: function (u) { return 0.4 + 0.6 * Math.abs(u); } },
        { Lr: 21, Hh: 16, rh: 3.2, sp: 1, f: function (u) { return 0.22 + 0.78 * Math.pow(Math.abs(u), 1.5); } },
        { Lr: 28, Hh: 20, rh: 3.4, sp: 1, f: function (u) { return Math.pow(Math.max(0, 1 - u * u), 0.35); } },
        { Lr: 19, Hh: 15, rh: 3.4, sp: 1, f: function (u) { return 0.34 + 0.66 * Math.pow(Math.abs(u), 0.85); } },
        { Lr: 24, Hh: 17, rh: 3.4, sp: 1, f: function (u) { return u > 0 ? 0.3 + 0.7 * u : 0.22 + 0.5 * -u * (1 + u); } },
        null];

      // The sizes for the current sliders, in mm at 100% size. The head sits in front (z > 0); the links run behind it, straight.
      function layout(p) {
        var K = kindOf(p), H = K.head, g = p.gap / (p.size / 100), hk = p.headSize / 100, ck = p.chub / 100, tk = p.tall / 100, i, n = Math.round(p.links) || K.n;
        n = clamp(n, 4, 9);
        var L = { g: g, chin: 0, links: [], K: K, fins: finsOf(p, K), n: n, hk: hk, ck: ck, tk: tk }, l = L.links;
        var tip = K.tip;
        function pw(t) { return curve(K.prof, t, 2) * ck; }
        function ph(t) { return curve(K.prof, t, 1) * tk; }
        for (i = 0; i < n; i++) {
          var tt = clamp((i + 0.5) / n, 0, 1), r = clamp(pw(tt) * 0.37, 2.1, 3.5), tc = i === n - 1;
          l.push({ r: r, w: pw(tt), h: Math.max(ph(Math.min(1, (i + 1) / n)), 7.6), wall: K.wall, slope: 0.2, ky: 0.06, lift: 0, round: 1, len: tc ? tip : 15 });
        }
        sizeLinks(l, g);
        var D = [], acc = 0;
        l.forEach(function (a, j) { D.push(acc); acc += a.next; });
        L.D = D; L.s0 = l[0].from; L.s1 = D[n - 1] + l[n - 1].from + tip; L.tipAt = D[n - 1];
        // the profile in distance along the chain
        L.top = function (s) { return Math.max(ph(clamp((s - L.s0) / (L.s1 - L.s0), 0, 1)), s < L.tipAt ? 8.4 : 3); };
        L.half = function (s) { var w = pw(clamp((s - L.s0) / (L.s1 - L.s0), 0, 1)); return s < L.tipAt ? Math.max(w, 4.8) : w; };
        l.forEach(function (a, j) { a.w = L.half(D[j] + (a.from + a.to) / 2); a.h = Math.max(L.top(D[j] + a.to - 2), 7.6); if (j < n - 1) a.h = Math.max(a.h, 8.4); });
        L.r0 = H.r0 * hk; L.end = L.r0 + l[0].from; L.joint0 = hitch(l[0].from, l[0].r, g, 0);
        L.chain = runLinks(l, 0, -L.r0, Math.PI + (p.__bend0 || 0), function () { return p.__bend || 0; });
        L.hr = [H.r[0] * hk, H.r[1] * hk, H.r[2] * hk]; L.hc = [H.c[0] * hk, H.c[1] * hk, H.c[2] * hk]; if (H.tag === 'hammer') { L.hr = [9.5 * hk, 8.5 * hk, 10 * hk]; L.hc = [0, 8.5 * hk, -2 * hk]; }
        L.topY = L.hc[1] + L.hr[1]; L.hk = 0.66 * Math.max(0.62, H.r[0] > 12 ? 0.72 : H.r[0] / 13.6) * 1.12 * hk; L.wreath = true;
        return L;
      }

      function buildFish(p, draft) {
        var L = layout(p), g = L.g, K = L.K, H = K.head, F = L.fins, hk = L.hk, hs = p.headSize / 100, R = new Rig(draft ? 1.2 : 0.6), S = new Rig(draft ? 1.3 : 0.68), fine = draft ? 1 : 0.55, plate = draft ? 0.8 : 0.4;
        var n = L.n, last = n - 1, D = L.D, kind = Math.round(p.kind);
        function paint(k) { return COLORS[Math.round(p[k])][1]; }
        function col(slot, trim) { return itemColor(WARDROBE, p, slot, trim); }
        function skin(b, t) { var at = R.bones[b].at; return function (x, y, z) { return at(x, y, z) - t; }; }
        var base = [p.size, p.gap, p.chub, p.tall, p.kind, p.links, draft ? 1 : 0].join(','), hide = paint('skin'), mark = paint('mark'), mark2 = paint('mark2'), finC = paint('fin'), tailC = paint('tailHue');
        var pat = Math.round(p.pattern) ? Math.round(p.pattern) - 1 : K.pat, back = Math.round(p.saddle);
        function key() { R.key = [base, p.headSize].concat(Array.prototype.slice.call(arguments).map(function (k) { return p[k]; })).join(','); }
        var dress0 = 1, dress1 = last - 1;

        // ---- markings: [distance along the body, height] -> negative inside the first / second colour ----
        var span = L.s1 - L.s0;
        function sOf(t) { return L.s0 + t * span; }
        var bands = K.bands || [0.2, 0.55, 0.85], patches = K.patches || [[0.2, 0.8, 4.4], [0.45, 0.72, 5], [0.7, 0.8, 4]];
        function mask(s, y, x, which) { // which: 1 first colour, 2 second
          var t = (s - L.s0) / span, hh = L.top(s), yf = y / hh, d = BIG, k, c;
          if (pat === 1) {
            for (k = 0; k < bands.length; k++) { var bi = Math.round(bands[k] * (n - 1)); c = Math.abs(s - (D[bi] + (L.links[bi].from + L.links[bi].to) / 2)); d = Math.min(d, which === 1 ? c - 2.5 : Math.abs(c - 3.5) - 0.6); }
          } else if (pat === 2) {
            for (k = 0; k < 6; k++) { c = Math.abs(s - sOf(0.08 + k * 0.155)); if ((k % 2 === 0) === (which === 1)) d = Math.min(d, c - 1.5 * L.ck); }
          } else if (pat === 3) {
            for (k = 0; k < patches.length; k++) { var q = patches[k], r = q[2] * (which === 1 ? 1 : 0.55) * L.ck; if (which === 2 && k % 2) continue; c = Math.hypot(s - sOf(q[0]) + (which === 2 ? 1.2 : 0), y - q[1] * hh) - r; d = Math.min(d, c); }
            d = Math.max(d, 0.35 * hh - y);
          } else if (pat === 4) {
            for (k = 0; k < 6; k++) for (var j = 0; j < 3; j++) { c = Math.hypot(s - sOf(0.12 + k * 0.15) - (j % 2) * 3.6, y - hh * (0.3 + 0.24 * j)) - (which === 1 ? 1.8 : 0.9); d = Math.min(d, c); }
          } else if (pat === 5 && H.tag === 'flat') {
            var ax = Math.abs(x);
            d = which === 1 ? Math.min(Math.hypot(s - sOf(0.1), ax - 11) - 4.8, Math.hypot(s - sOf(0.27), ax - 15) - 3.8, Math.hypot(s - sOf(0.4), ax - 9) - 2.8) : BIG;
            d = Math.max(d, 0.5 * hh - y);
          } else if (pat === 5) {
            var yc = (0.74 - 0.3 * t) * hh, ht = (0.22 - 0.07 * t) * hh;
            if (which === 1) d = Math.max(Math.abs(y - yc) - ht, t - 0.9, 0.04 - t) * 0.9;
            else d = Math.max(Math.hypot((s - sOf(0.93)) * 0.8, (y - hh * 0.4)) - 4.2, 0.9 * 0 - 1) * 0.9;
          } else if (pat === 6) {
            if (which === 1) d = (0.6 - yf) * hh * 0.8;
            else d = Math.abs(yf - 0.6) * hh - 0.5;
            d = Math.max(d, which === 2 ? (0.46 - yf) * hh : -BIG);
          }
          return d;
        }
        var hasMarks = pat > 0;

        // ---- the fins' outlines, in distance along the body s and height y: negative inside ----
        function dorsalH(v) { // v: 0..1 along the base; the height of the fin above the back
          var f = F.dorsal, q = clamp(v, 0, 1);
          if (f === 1) return F.dH * Math.pow(Math.sin(Math.PI * q), 0.6);
          if (f === 2) return F.dH * (q < 0.28 ? Math.sin(q / 0.28 * Math.PI / 2) : Math.pow((1 - q) / 0.72, 0.8));
          if (f === 3) return F.dH * (q < 0.86 ? 0.05 + 0.95 * Math.pow(q / 0.86, 1.25) : (1 - q) / 0.14);
          if (f === 4) return F.dH * (0.55 + 0.45 * Math.sin(q * Math.PI * 1.4 - 0.25)) * Math.pow(Math.sin(Math.PI * clamp(q * 0.96 + 0.02, 0, 1)), 0.45);
          return 0;
        }
        var dA = sOf(F.dFrom || 0), dB = sOf(Math.min(F.dTo || 0, 0.985));
        function dorsalD(s, y) { // 2D outline of the dorsal fin
          var v = (s - dA) / (dB - dA), top = L.top(s), yt = top + dorsalH(v);
          return Math.max(y - yt, top - 3.2 - y, dA - s, s - dB) * 0.85;
        }

        // ---- the body links ----
        buildLinks(S, L.links, {
          g: g, id: 'link', first: false, fine: fine, color: function () { return hide; }, key: function (i) { return [base, i === last ? [p.tail, p.tailSize].join('/') : 0, p.dorsal, p.pectoral, p.pattern, i === last ? 1 : 0].join(','); },
          same: function (i) { return [i, p.saddle, p.tailwear, i > last - 3 ? 1 : 0].join(); },
          shape: function (a, i, tip) {
            var d0 = D[i], r = function (x, y, z) {
              var s = d0 + z, w = L.half(s), top = L.top(s), hh = top * 0.56;
              if (tip) { var u = clamp((z - a.from) / a.len, 0, 1); w *= 1 - 0.12 * u; }
              return (Math.hypot(x / w, (y - 0.78 * hh) / hh) - 1) * Math.min(w, hh) * 0.9;
            };
            return r;
          },
          deco: function (a, i, c) {
            var nm = i + 1, thin = Object.assign({}, c.box, { reach: 1.4, under: 0.1 }), d0 = D[i], at = c.at, k = a.w / 7.7;
            S.key += '|' + [pat, F.dorsal, F.tail, F.pect, p.saddle].join(',');
            // markings
            if (hasMarks && !c.tip) {
              [1, 2].forEach(function (w) {
                var f = function (x, y, z) { return Math.max(at(x, y, z) - 0.45, mask(d0 + z, y, x, w), a.front(x, y, z) + 0.5); };
                S.add(c.id, (w === 1 ? 'mark' : 'markB') + nm, f, w === 1 ? mark : mark2, thin);
              });
            }
            // dorsal fin: one slice of the fin on every link, clear of its neighbours
            if (F.dorsal && !c.tip) {
              var z0 = a.from + 0.7, z1 = a.to - 0.7 - g / 2, ys = Math.max(L.top(d0 + z0), L.top(d0 + z1)) + 4 + F.dH;
              if (d0 + z1 > dA && d0 + z0 < dB) {
                var sl = slab(function (zz, yy) { return dorsalD(d0 + zz, yy); }, 0.85, 0.6);
                S.add(c.id, 'dorsal' + nm, function (x, y, z) { return Math.max(sl(z, y, x), z0 - z, z - z1); }, finC, { box: [[-3, 0, z0 - 1], [3, ys, z1 + 1]], cell: plate, reach: 0.9 });
              }
            }
            // side fins on the first link
            if (i === 0 && F.pect) {
              var pk = F.pect === 1 ? 0.85 : F.pect === 3 ? 1.45 : 1.15, fz = a.from + 3.2, La = 7.5 * pk, Lb = Math.min(8 * pk, a.to - fz - 1.6), y0 = Math.max(0.46 * a.h, 7.5 * pk * 0.71 + 2.4), cs = Math.SQRT1_2, w0 = a.w * 0.9, lf = ell2([La * 0.42, Lb * 0.46], [La * 0.62, Lb * 0.52]);
              var leaf = slab(function (u, v) { return lf(u, v) * 0.9; }, 0.85, 0.6);
              var one = function (sg) { return function (x, y, z) { var xx = sg * x - w0, yy = y - y0; return leaf((xx - yy) * cs, z - fz, (xx + yy) * cs); }; }, fa = one(1), fb = one(-1);
              S.add(c.id, 'pect', function (x, y, z) { return Math.max(Math.min(fa(x, y, z), fb(x, y, z)), fz - 1 - z, z - a.to + 1.4); }, finC, { box: [[-a.w - 14, 0, fz - 1], [a.w + 14, a.h, a.to]], cell: plate, reach: 0.9 });
            }
            // tail fin and stalk
            if (c.tip) {
              var T = TAIL_SHAPES[F.tail];
              if (T) {
                var tk = p.tailSize / 100, Lr = T.Lr * tk, Hh = T.Hh * tk, zr = a.from + Math.max(2.5, a.len - 6.5), rh = Math.max(T.rh, 0.3 * a.h), yc = Math.min(a.h * 0.5 + 0.4 * rh, Hh + 0.6), HL = yc + 0.5, HU = Hh * (1 + 0.3 * Math.max(0, Hh - yc) / Hh);
                var tailD = function (z, y) {
                  var u = clamp((y - yc) / (y > yc ? HU : HL), -1, 1), dz = z - zr;
                  return Math.max(dz - Lr * T.f(u), -dz, y - yc - HU, yc - y - HL, Math.abs(y - yc) - rh - Math.max(dz, 0) * T.sp) * 0.8;
                };
                var tl = slab(tailD, 0.85, 0.6);
                S.add(c.id, 'tail', function (x, y, z) { return tl(z, y, x); }, tailC, { box: [[-3, 0, zr - 1], [3, yc + HU + 2, zr + Lr + 3]], cell: plate, reach: 0.9 });
              }
              tailWear(p, S, c.id, i, a, last, { col: col, fine: fine, mid: c.mid, top: c.top(c.mid) });
              return;
            }
            if (i === 0) collar(p, S, a, c, { col: col });
            if (back && i >= dress0 && i <= dress1 && back !== 2) slimWear(p, S, a, c, i - dress0, { col: col });
            if (i > last - 4) tailWear(p, S, c.id, i, a, last, { col: col, fine: fine, mid: c.mid, top: c.top(c.mid) });
          }
        });
        placeLinks(R, S, 'link', L.chain);
        L.links.forEach(function (a, i) { shareLink(R, S, 'link' + i, L.chain[i]); });

        // ---- head: the species' ellipsoids, joined to the first link's cross-section ----
        var chk = p.cheeks / 100, eg = p.eyeGap / 100, W = (H.tag === 'hammer' ? 24 : H.tag === 'flat' ? 18 : 12) * hs + 3, ex = H.ex * eg * hs, ey = H.ey * hs, es = p.eyeSize / 100 * H.es * hs;
        function sc(v) { return [v[0] * hs, v[1] * hs, v[2] * hs]; }
        var ells = [ell(sc(H.c), sc(H.r))].concat(H.more.map(function (m) { return ell(sc(m[0]), sc(m[1])); }));
        ells.push(ell([0, 3.6 * hs, -3 * hs], [Math.min(L.links[0].w, H.r[0]) * hs * 0.95, 5.4 * hs, 11 * hs])); // a flat belly so it stands, and meets the neck
        var a0 = L.links[0], d00 = a0.from;
        var neck = function (x, y, z) { var s = d00 - 0.3, w = L.half(s), top = L.top(s), hh = top * 0.56; return Math.max((Math.hypot(x / w, (y - 0.78 * hh) / hh) - 1) * Math.min(w, hh) * 0.9, z + 5 * hs, -z - L.end - 1); };
        var headF = any(ells.concat([neck]), 4.2);
        var wall = L.end - g / 2, sock = around(socket(L.joint0, L.links[0].r, g, true), Math.PI, L.r0), noseZ = H.c[2] * hs + H.r[2] * hs + (H.tag === 'bill' ? 34 : 6);
        var HB = { box: [[-W, 0, -L.end - 2], [W, L.topY + 5, noseZ]] };
        R.bone('head', 0, [[sock, 0.3], [function (x, y, z) { return -z - wall; }, 0]]);
        key('cheeks');
        R.add('head', 'head', function (x, y, z) { return smax(headF(x, y, z), -z - wall + 0.1, 2.4); }, hide, HB);
        var at = R.bones.head.at, thin = { box: HB.box, cell: draft ? 0.8 : 0.45, reach: 1.4 };
        function rim(t, y) { return R.around('head', y, t, 2 * hs).p; }
        var my = H.my * hs;
        if (H.tag === 'bill') { key('cheeks', 'kind'); R.add('head', 'bill', function (x, y, z) { return cap([0, 2.6, 4 * hs], [0, -0.1, 36], 3.6, 0.9)(x, y, z); }, mark2, { box: [[-6, 0, 0], [6, 9, 40]], cell: draft ? 0.8 : 0.45, reach: 0.9 }); }
        if (H.tag === 'whiskers') {
          key('cheeks', 'kind');
          var wh = [-1, 1].map(function (s) { return path([[s * 3.2 * hs, 1.5, 5.5 * hs, 1.45], [s * 4.1 * hs, 1.5, 9.5 * hs, 1.4], [s * 5.2 * hs, 1.5, 13.5 * hs, 1.3]]); });
          R.add('head', 'whiskers', any(wh), hide, { box: [[-12, 0, 4], [12, 5, 18]], cell: draft ? 0.8 : 0.4, reach: 0.9 });
        }
        var mouth = Math.round(p.mouth);
        key('cheeks', 'mouth', 'eyeGap', 'kind');
        function smile(w, up, r) { var l = []; for (var i = -6; i <= 6; i++) { var t = i / 6 * w, q = rim(t, my + up * Math.pow(Math.abs(i / 6), 1.6)); l.push([q[0], q[1], q[2], r]); } l = path(l); return function (x, y, z) { return Math.max(l(x, y, z), at(x, y, z) - 0.2); }; }
        if (H.tag !== 'bill') {
          if (mouth === 1) R.add('head', 'mouth', smile(0.7, 2.2 * hs, 0.85), '#8a3b2e', thin);
          else if (mouth === 2) R.add('head', 'mouth', R.onFront('head', ell([0, 0, 0], [1.8 * hs, 2 * hs, 0.9]), 0, my + 0.4 * hs), '#8a3b2e', thin);
          else R.add('head', 'mouth', smile(0.2, 0.4 * hs, 0.8), '#8a3b2e', thin);
        }
        // ---- eyes ----
        key('eyes', 'eyeSize', 'eyeGap', 'cheeks', 'kind');
        var eyes = eyeShapes(R, Math.round(p.eyes), ex, ey, es), eb = { box: [[-W, 0, -6], [W, ey + 9 * es, 26]], cell: draft ? 0.8 : 0.45, reach: 3 };
        R.add('head', 'eyes', any(eyes.ink), '#24222c', eb);
        if (eyes.shine.length) R.add('head', 'shine', any(eyes.shine), '#ffffff', eb);
        if (p.blush >= 1) R.add('head', 'blush', any([-1, 1].map(function (s) { return R.onFront('head', ell([0, 0, 0], [2 * hs, 1.3 * hs, 0.75]), s * (ex + 0.8) * 1, ey - 5 * hs, 0); })), '#ff8f9f', thin);

        // ---- wardrobe ----
        function onTop(b, z) { var y = 60; while (y > 0 && R.bones[b].at(0, y, z) > 0) y -= 0.1; return y; }
        var o = { col: col, skin: skin, fine: fine, draft: draft, key: key, onTop: onTop };
        L.eye = [ex, ey]; L.temple = Math.max(ex + 3 * hs, L.hr[0] * 0.98); L.eyeLift = 1; L.hk = hk;
        wearHead(p, R, L, o);
        return { rig: R, L: L };
      }
