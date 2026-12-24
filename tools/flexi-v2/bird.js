      // =======================================================================
      // Flexi birds (source: tools/flexi-v2/bird.js), shared by the crow, seagull, chicken, falcon and pigeon pages.
      // One body for all of them, built like the chick's: a click-on head, a three-piece wiggly body with a fan of tail feathers,
      // two hinged wings and two click-in legs. A species (SPECIES, set in its own file) changes the proportions, the bill, the tail,
      // the wings, the feet, the crest and the markings. All of it is picked by the `kind` setting plus the sliders.
      // =======================================================================
      var BIRD_BASE = {
        head: 0.82, hw: 1, hh: 1, hd: 1, muzzle: null,                       // head width, height, depth; an extra blob in front of the face: [rx, ry, rz, up]
        chub: 1,                                                 // body width, times the Chubbiness slider
        bib: 1, bibTop: 36, bibStep: 5.6, bibDepth: 2,           // layers of scalloped breast feathers: how many, the top hem's height, the gap between hems, how far they stand out
        eye: { x: 1, y: 0, size: 1, ring: 0 },                   // spacing times, up or down in mm, size times, ring: radius of a coloured ring (mm per eye size)
        beak: { len: 9, w: 5, h: 4.2, drop: 1.5, hook: 0, lower: 0.78, cere: 0, y: 0, gape: 2.2 },
        tail: { n: 5, len: 26, wid: 4.6, th: 1.5, spread: 0.5, pitch: 0.5, up: false, y: 30, tip: 0, fork: 0 },
        wing: { len: 18, rows: 3, h: 11, cover: 1, point: 0, tip: 0 },
        foot: { toes: 3, len: 11, r: 2.6, claw: 1.4, web: 0, back: 1, scale: 0 },
        marks: [], wattle: 0, belly: 1,
        colors: { fur: '#2d2a3a', wing: '#2d2a3a', belly: '#2d2a3a', accent: '#c3cad6', tip: '#2d2a3a', beakColor: '#2d2a3a', feetColor: '#2d2a3a', comb: '#ec3b4f', eyeRing: '#f4bd2c' }
      };
      var PAINTS = ['fur', 'wing', 'belly', 'accent', 'tip', 'beakColor', 'feetColor', 'comb', 'eyeRing'];
      function merged(a, b) { // b over a, one level down for the small tables
        var o = {};
        Object.keys(a).forEach(function (k) { o[k] = a[k]; });
        Object.keys(b || {}).forEach(function (k) { o[k] = (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object' && !Array.isArray(a[k])) ? merged(a[k], b[k]) : b[k]; });
        return o;
      }
      // The species for the current settings: the base, the species' own numbers, then the chosen kind on top.
      function kindOf(p) {
        var k = SPECIES.kinds[Math.max(0, Math.min(SPECIES.kinds.length - 1, Math.round(p.kind || 0)))];
        return merged(merged(BIRD_BASE, SPECIES.base), k);
      }
      function paintOf(K, p, key) { var v = p[key]; return v >= 0 ? COLORS[Math.round(v)][1] : K.colors[key]; }

      // Where a shape is drawn in a plane through `base`: a leaf along direction d (yaw about the vertical, pitch below horizontal; negative is up).
      function leaf(base, yaw, pitch, len, wid, th) {
        var cp = Math.cos(pitch), d = [Math.sin(yaw) * cp, -Math.sin(pitch), -Math.cos(yaw) * cp], t = [Math.cos(yaw), 0, Math.sin(yaw)];
        var v = [d[1] * t[2] - d[2] * t[1], d[2] * t[0] - d[0] * t[2], d[0] * t[1] - d[1] * t[0]], e = ell([len / 2, 0, 0], [len / 2, wid, th]);
        return function (x, y, z) {
          x -= base[0]; y -= base[1]; z -= base[2];
          return e(x * d[0] + y * d[1] + z * d[2], x * v[0] + y * v[1] + z * v[2], x * t[0] + y * t[1] + z * t[2]);
        };
      }
      // A fan of tail feathers rooted in the rump. Returns [shape, reach]: the whole fan and how far back it reaches in mm.
      function tailFan(K, p, tk) {
        var T = K.tail, n = Math.round(T.n), len = T.len * tk, base = [0, T.y, -23], pitch = T.pitch, out = [], i;
        for (i = 0; i < n; i++) {
          var f = n === 1 ? 0 : i / (n - 1) * 2 - 1, yaw = f * T.spread, lenI = len * (1 - 0.18 * Math.abs(f) + T.fork * (Math.abs(f) - 0.5) * 0.5), pi = T.up ? -Math.abs(pitch) - 0.25 * Math.abs(f) : Math.asin(clamp((T.y - BED + 0.6) / lenI, 0.3, 0.9)); // every tip stands on the bed
          out.push(leaf(base, yaw, pi, lenI, T.wid * (1 - 0.12 * Math.abs(f)), T.th));
        }
        return [any(out, 1.2), Math.cos(pitch) * len];
      }

      // The bill, drawn on its own: z out of the face, y up, x across. Two tapering rods, the upper one curving down (and hooking at the tip).
      function bill(B, bs, open) {
        var len = B.len, drop = B.drop, hook = B.hook, jl = len * B.lower, flatten = B.flat || 0.9, i, up = [], lo = [], n = 9;
        function tip(t) { return 0.7 - drop * t * t - hook * 3.2 * Math.pow(Math.max(0, t - 0.72) / 0.28, 2); } // height of the ridge along the bill
        for (i = 0; i < n; i++) {
          var t0 = i / n, t1 = (i + 1) / n, r0 = B.h * (1 - 0.78 * t0), r1 = B.h * (1 - 0.78 * t1);
          up.push(cap([0, tip(t0), -3 + (len + 3) * t0], [0, tip(t1), -3 + (len + 3) * t1], r0, r1));
          var u0 = i / n, u1 = (i + 1) / n, s0 = B.h * 0.66 * (1 - 0.72 * u0), s1 = B.h * 0.66 * (1 - 0.72 * u1), dy = -B.h * 0.72 - B.gape * open;
          lo.push(cap([0, dy - drop * 0.4 * u0 * u0, -2 + (jl + 2) * u0], [0, dy - drop * 0.4 * u1 * u1, -2 + (jl + 2) * u1], s0, s1));
        }
        var sq = (B.w / B.h) * flatten; // the rods are round; squeeze them to the bill's width
        function wide(f) { return function (x, y, z) { return f(x / sq, y, z) * Math.min(sq, 1); }; }
        return { upper: wide(any(up)), lower: wide(any(lo)) };
      }

      // Toes: capsules out from the ankle, with a claw at the tip; or a flat web between them.
      function toes(F, X, Z, s, fk) {
        var l = [], r = F.r * fk, n = F.toes, i;
        if (F.web) { // a flat web between the front toes, with the toes along its edge
          var spread = 0.62, pts = [[0, 0]];
          for (i = 0; i < n; i++) { var a = (i / (n - 1) - 0.5) * 2 * spread; pts.push([Math.sin(a) * F.len * fk, Math.cos(a) * F.len * fk]); }
          var outline = poly2(pts);
          l.push(function (x, y, z) { var w = outline(x - X, z - Z); return Math.max(w, Math.abs(y - 1.2) - 1.15 - 0.5 * Math.max(w, 0)) * 0.9 - 0.05; });
        }
        function lowY(rad) { return Math.max(rad * 0.62, 0.2); } // a rod lying on the bed, sunk in so that its sides start at 45 degrees
        for (i = 0; i < n; i++) {
          var a2 = ((n === 1 ? 0 : i / (n - 1) - 0.5) * 2 * 0.62 + s * 0.12) * (F.web ? 1 : 1.15), len = F.len * fk * (i === (n - 1) / 2 ? 1.06 : 0.92);
          var ex = X + Math.sin(a2) * len, ez = Z + Math.cos(a2) * len, r2 = r * 0.72;
          l.push(cap([X, lowY(r), Z], [ex, lowY(r2), ez], r, r2));
          if (F.claw) l.push(cap([ex, lowY(r2), ez], [ex + Math.sin(a2) * F.claw * 2.4 * fk, lowY(r * 0.2), ez + Math.cos(a2) * F.claw * 2.4 * fk], r2, r * 0.2));
        }
        if (F.back) l.push(cap([X, lowY(r), Z], [X, lowY(r * 0.75), Z - 7 * fk], r, r * 0.75), cap([X, lowY(r * 0.75), Z - 7 * fk], [X, lowY(r * 0.2), Z - 7 * fk - F.claw * 2.2 * fk], r * 0.75, r * 0.2));
        l.push(ell([X, 1.9, Z - 0.5], [r * 1.5, 3.4, r * 1.5]));
        return any(l, 1.1);
      }

      // Crests, drawn on the crown. Each returns { shape, color: a paint, join: true to melt into the head instead of its own piece }.
      function crestOf(name, ty, tz, ts, hk, K) {
        var l = [], i;
        if (name === 'Comb' || name === 'Big comb' || name === 'Rose comb') {
          var n = name === 'Big comb' ? 5 : name === 'Comb' ? 4 : 6, h = name === 'Big comb' ? 10 : name === 'Comb' ? 6.5 : 3.6, wd = name === 'Rose comb' ? 4.4 : 2.1, long = name === 'Big comb' ? 4.6 : name === 'Comb' ? 3.8 : 2.6;
          for (i = 0; i < n; i++) {
            var q = i / (n - 1), z = tz + 3 + (q - 0.55) * long * (n - 1) * 1.7 * ts, hh = h * ts * (0.65 + 0.5 * Math.sin(q * Math.PI)) * (i % 2 ? 0.86 : 1);
            l.push(ell([0, ty + hh * 0.35, z], [wd * ts, hh, long * 0.9 * ts]));
          }
          l.push(ell([0, ty - 1, tz + 2], [wd * 0.9 * ts, 2.2, long * (n - 1) * 0.9 * ts]));
          return { shape: any(l, 1), color: 'comb', box: [-6, ty - 9, tz - 20 * ts, 6, ty + 16 * ts, tz + 20 * ts] };
        }
        if (name === 'Pompom') {
          for (i = 0; i < 9; i++) { var a = i / 9 * TAU; l.push(ball([Math.sin(a) * 5.4 * ts, ty + 4 * ts + (i % 2) * 1.6, tz + Math.cos(a) * 5.4 * ts], 4.4 * ts)); }
          l.push(ball([0, ty + 8 * ts, tz], 5.4 * ts));
          return { shape: any(l, 1.5), color: 'fur', join: true };
        }
        if (name === 'Plume') { // three feathers sweeping back and up, like a jay's crest
          for (i = -1; i <= 1; i++) l.push(path([[i * 2.2, ty - 1, tz - 1 + i * 0.2, 2.8 * ts], [i * 3.4 * ts, ty + 4.6 * ts, tz - 3.4 * ts, 2.5 * ts], [i * 5 * ts, ty + 8 * ts, tz - 8.4 * ts, 1.4 * ts]]));
          return { shape: any(l, 1), color: 'fur', join: true };
        }
        if (name === 'Crest') { // a thin swept crest of long feathers, like a crested pigeon
          for (i = 0; i < 4; i++) l.push(path([[0, ty - 1, tz + 1 - i * 1.3, 1.9 * ts], [0, ty + (6 + i * 0.6) * ts, tz - (3 + i * 2.2) * ts, 1.5 * ts], [0, ty + (7.6 + i * 0.4) * ts, tz - (8 + i * 3.4) * ts, 0.9 * ts]]));
          return { shape: any(l, 0.8), color: 'fur', join: true };
        }
        if (name === 'Ear tufts') {
          [-1, 1].forEach(function (s) { l.push(path([[s * 9 * hk, ty - 3, tz + 1, 3.4 * ts], [s * 11.5 * hk, ty + 5 * ts, tz, 2.8 * ts], [s * 14 * hk, ty + 11 * ts, tz - 1, 1.1 * ts]])); });
          return { shape: any(l, 1), color: 'fur', join: true };
        }
        if (name === 'Mohawk') {
          for (i = -2; i <= 2; i++) l.push(path([[0, ty - 2 - Math.abs(i) * 1.4, tz + i * 4.4, 2.8 * ts], [0, ty + (6 - Math.abs(i) * 1.3) * ts, tz + i * 5.4 - 1, 1.4 * ts]]));
          return { shape: any(l, 1), color: 'fur', join: true };
        }
        if (name === 'Brow tufts') { // a ruffled raised crown
          for (i = -2; i <= 2; i++) l.push(path([[i * 3.4, ty - 2, tz + 3, 2.4 * ts], [i * 4.2 * ts, ty + 3.4 * ts, tz + 1, 1.8 * ts]]));
          return { shape: any(l, 1), color: 'fur', join: true };
        }
        return null;
      }

      // The proportions for the current sliders, in mm at 100% size (the whole bird is scaled at the end). Feet stand on y = 0.
      var BED = 12.5, CHIN = 45; // the heights the body and the head stand on when printed
      function layout(p) {
        var K = kindOf(p), g = p.gap / (p.size / 100), hk = p.headSize / 100 * K.head, ck = p.chub / 100 * K.chub, L = { g: g, hk: hk, ck: ck, chin: CHIN, K: K };
        L.hz = 7;
        L.hr = [19.5 * hk * K.hw, 17.5 * hk * K.hh, 16.5 * hk * K.hd]; L.hc = [0, CHIN + 19.5 * hk * K.hh, L.hz];
        L.top = L.hc[1] + L.hr[1]; L.cc = [0, 27.6, 4];
        L.seam = [-5, -19];
        L.jWaist = hitch(L.seam[0], 4.8, g, BED); L.jTail = hitch(L.seam[1], 4.8, g, BED);
        L.jNeck = snap([0, CHIN + 6.6, L.hz], 5, 3, 11.5, 0.52);
        L.fx = 7.8 * Math.sqrt(ck); L.fz = 1;
        L.jFoot = [-1, 1].map(function (s) { return snap([s * L.fx, BED + 7.5, L.fz], 3.8, 2.4, 8.5, 0.24); });
        L.pin = [16.2 * ck, 34, 8];
        return L;
      }

      // Builds the standing bird. draft: a coarse one for the wardrobe pictures and for while a slider is held.
      function buildBird(p, draft) {
        var L = layout(p), K = L.K, g = L.g, R = new Rig(draft ? 1.5 : 0.8), fine = draft ? 1.1 : 0.6, i, hk = L.hk, ck = L.ck;
        function pc(k) { return paintOf(K, p, k); }
        var waist = p.waist >= 1, fl = p.fluff / 100;
        function col(slot, trim) { return itemColor(WARDROBE, p, slot, trim); }
        function vee(z0, side) { return function (x, y, z) { var w = y - BED - 3.4; return (g / 2 + 0.045 * Math.sqrt(x * x + w * w) - side * (z - z0)) * 0.99; }; }
        function soft(f, cut, k) { return function (x, y, z) { return smax(f(x, y, z), cut(x, y, z) + 0.2, k); }; }
        var base = [p.kind, p.size, p.gap, p.headSize, p.chub, p.cheeks, p.fluff, p.waist, draft ? 1 : 0].join(',');
        function key() { R.key = [base].concat(Array.prototype.slice.call(arguments).map(function (k) { return p[k]; })).join(','); }
        var KC = PAINTS.map(function (k) { return p[k]; }).join(','); // the colours: only the pieces they paint need to know

        // ---- head: a narrow crown melting into wide cheeks, flat under the chin ----
        var chk = p.cheeks / 100, crestName = SPECIES.crests[Math.round(p.crest)] || 'None', ts = p.crestSize / 100 * hk, hatOn = Math.round(p.hat), W = 25 * hk * K.hw + 3;
        var hides = hatOn && [8, 9].indexOf(hatOn) < 0;
        var parts = [ell([0, CHIN + 21 * hk * K.hh, L.hz - 0.5], [18.8 * hk * K.hw, 16 * hk * K.hh, 16.8 * hk * K.hd]), ell([0, CHIN + 10.8 * hk, L.hz], [(17.4 + 3.4 * chk) * hk * K.hw, 16 * hk, (16.6 + chk) * hk * K.hd])];
        if (K.muzzle) parts.push(ell([0, CHIN + (9 + K.muzzle[3]) * hk, L.hz + 12 * hk * K.hd], [K.muzzle[0] * hk, K.muzzle[1] * hk, K.muzzle[2] * hk]));
        var headF = any(parts, 7), crest = !hides && crestName !== 'None' ? crestOf(crestName, L.top - 2.5, L.hz, ts, hk, K) : null;
        if (crest && crest.join) headF = any([headF, crest.shape], 2);
        R.bone('head', CHIN, [[L.jNeck.cut, 0.3]]);
        key('crest', 'crestSize'); R.key += hides + KC;
        R.add('head', 'head', headF, pc('fur'), { box: [[-W, CHIN, L.hz - 21 * hk * K.hd - 2], [W, L.top + 16 * ts + 8, L.hz + 21 * hk * K.hd + 12]] });
        if (crest && !crest.join) { var cb = crest.box; R.add('head', 'comb', crest.shape, pc(crest.color), { box: [[cb[0], cb[1], cb[2]], [cb[3], cb[4], cb[5]]], cell: fine }); }

        // ---- body: one long egg, cut into chest, middle and rump ----
        var pin = L.pin, bw = 21 * ck + 3;
        var egg = any([ell([0, 28.2, 4], [19.8 * ck, 18.6, 20.5]), ell([0, 27, -15], [18 * ck, 17.8, 20.5])], 6);
        var nb = Math.round(K.bib);
        var bibs = function (x, y, z) { // layers of breast feathers, each a slightly raised sheet with a scalloped hem
          var d = egg(x, y, z);
          if (fl < 0.02 || nb < 1 || z < 2 || d > 4 || d < -4) return d;
          var up = 0, side = clamp((16.5 * ck - Math.abs(x)) / 3, 0, 1) * clamp((z - 2) / 4, 0, 1);
          for (var q = 0; q < nb; q++) {
            var hem = K.bibTop - q * K.bibStep - 3.4 * Math.sqrt(Math.abs(Math.cos(x * 0.5 + q * Math.PI / 2))) + 0.012 * x * x;
            up = Math.max(up, K.bibDepth * side * clamp((y - hem) * 1.5, 0, 1) * clamp(1 - (y - hem) / (K.bibStep * 1.9), 0, 1)); // thick at the hem, thin where the row above covers it
          }
          return d - fl * up;
        };
        var notch = pin[0] - 4.2 - g, nw = 2.7 + g;
        function pocket(s) { return function (x, y, z) { return -Math.max(notch - s * x, Math.abs(z - pin[2]) - nw, Math.abs(y - pin[1] + 0.6) - 5 - g); }; }
        var legCuts = L.jFoot.map(function (j) { return [j.cut, 0.3]; }), pockets = [-1, 1].map(function (s) { return [pocket(s), 0.3]; });
        R.bone('chest', BED, (waist ? [[vee(L.seam[0], 1), -0.2]] : []).concat(legCuts, pockets));
        var pegs = [L.jNeck.post(CHIN - 7, 3.7)].concat([-1, 1].map(function (s) { return cap([s * pin[0], pin[1], pin[2] - nw], [s * pin[0], pin[1], pin[2] + nw], 1.75); }));
        if (waist) pegs.push(L.jWaist.peg(9));
        var neckTop = function (x, y) { return y - CHIN + 1; }, room = function (x, y, z) { return -Math.max(41 - y, Math.hypot(x, z - L.hz) - 5.2); };
        R.bones.chest.cuts.push([neckTop, 0.1], [room, 0.3]);
        var tk = p.tailSize / 100, fan = tailFan(K, p, tk);
        function tail(f) { return any([f, fan[0]], 1.2); }
        var low = waist ? 'tummy' : 'chest', rump = waist ? 'tail' : 'chest', bodyBox = function (z0, z1) { return [[-bw - 6, BED, z0], [bw + 6, 64, z1]]; };
        var tailZ = -26 - K.tail.len * tk - 8;
        key('tailSize'); R.key += KC;
        R.add('chest', 'chest', waist ? soft(bibs, vee(L.seam[0], 1), 2.5) : tail(bibs), pc('fur'), { box: [[-bw, BED, waist ? L.seam[0] - 13 : tailZ], [bw, CHIN + 13, 29]], add: any(pegs) });
        if (waist) {
          R.bone('tummy', BED, [[vee(L.seam[0], -1), -0.2], [vee(L.seam[1], 1), -0.2], [L.jWaist.cut, 0.3], [neckTop, 0.1]]);
          R.bone('tail', BED, [[vee(L.seam[1], -1), -0.2], [L.jTail.cut, 0.3]]);
          R.add('tummy', 'tummy', soft(soft(egg, vee(L.seam[0], -1), 2.5), vee(L.seam[1], 1), 2.5), pc('fur'), { box: bodyBox(L.seam[1] - 12, L.seam[0] + 1), add: L.jTail.peg(6) });
          R.add('tail', 'tail', tail(soft(egg, vee(L.seam[1], -1), 2.5)), pc('fur'), { box: bodyBox(tailZ, L.seam[1] + 1) });
        }
        // ---- wings: each hangs by a loop on its pin and swings out ----
        var wk = p.wingSize / 100, fk = p.footSize / 100, tux = Math.round(p.outfit) === 6 ? 1 : 0, shoes = Math.round(p.shoes), WG = K.wing;
        L.wingX = pin[0] + 7.8 * ck + tux * 0.6;
        [-1, 1].forEach(function (s, k) {
          var id = s < 0 ? 'wingL' : 'wingR', X = L.wingX, wy = BED + WG.h * wk;
          function near(x, y, z) { return g + 0.12 + (1.2 + tux * 0.7) * clamp((Math.max(Math.hypot(s * x - pin[0], y - pin[1]) - 5, Math.abs(z - pin[2]) - nw)) / 2, 0, 1); }
          // drawn flat, u along the body (the front is +u) and v up: a shoulder cover over rows of long feathers, each row a little further out
          var feathers = [], rows = Math.round(WG.rows), j;
          var S0 = [2, wy + 3], low0 = -1 - 0.26 * WG.len, far = Math.max(WG.len * (0.9 + 0.12 * WG.point) + low0 - 2, 5); // feathers fan out from the shoulder: the lowest stands on the bed, the tips climb back at 45 degrees
          for (j = 0; j < rows; j++) {
            var f0 = rows === 1 ? 0 : j / (rows - 1);
            feathers.push(put(pillow(rod2([2, wy + 2 + f0 * 4 * wk], [(low0 - f0 * far) * wk, BED + 2.4 + f0 * far * 1.02 * wk], 5.6 * wk, 3 * wk), 1.3, 1.5), [X + (rows - 1 - j) * 0.45, 0, 0], 0, 1, 0, -90));
          }
          feathers.push(put(pillow(rod2([low0 * wk, BED + 2], [(low0 + 7) * wk, BED + 2], 3), 1.3, 1.5), [X + (rows - 1) * 0.45, 0, 0], 0, 1, 0, -90));
          var layers = function (y, z) { // the outside is laid in overlapping rows of feathers, each with a scalloped hem
            var dz = z - S0[0], dy = y - S0[1], a = Math.atan2(dy, -dz), d = Math.hypot(dz, dy) / wk, up = 0;
            for (var q = 1; q <= 3; q++) up += clamp((q * 6 + 3 * Math.sqrt(Math.abs(Math.cos(a * (1 + 2 * q) + q))) - d) * 1.6, 0, 1);
            var u = -a * 7.6, vane = Math.abs(((u % 1) + 1) % 1 - 0.5) * 2; // long flight feathers: a groove between each pair
            return 1.25 * up + 1.1 * clamp((d - 17) / 2, 0, 1) * (1 - Math.pow(vane, 5));
          };
          var cover = any([ell2([2, wy + 1], [(6 + 5 * WG.cover) * wk, (7 + 4 * WG.cover) * wk]), ell2([-6 * wk, wy - 1 * wk], [8 * wk, 4.6 * wk * WG.cover])], 0.5);
          var thin = any(feathers.concat([put(pillow(cover, 1.3, 1), [X + rows * 0.45, 0, 0], 0, 1, 0, -90)]));
          var arm = any([cap([pin[0], pin[1], pin[2]], [pin[0] + 1, pin[1], pin[2]], 4.2), cap([pin[0] + 1, pin[1], pin[2]], [X, wy + 4 * wk, 5.5], 4.2, 3.8)], 0.5);
          var wing = any([thin, arm], 2.5), f = function (x, y, z) { var X1 = s * x, d = wing(X1, y, z); return d > 3 || d < -4 || X1 < X ? d : d - layers(y, z) * clamp((X1 - X) / 1.2, 0, 1); };
          key('wingSize'); R.key += tux + KC;
          R.bone(id, BED, [[function (x, y, z) { return s * x < pin[0] + 3.2 ? Math.abs(z - pin[2]) - 2.7 - Math.max(0, s * x - pin[0] - 1.6) * 2 : -9; }, 0.3]]);
          R.add(id, id, f, pc('wing'), { box: [[Math.min(s * (pin[0] - 6), s * (X + 11)), BED, -(WG.len + 6) * wk - 4], [Math.max(s * (pin[0] - 6), s * (X + 11)), 41, 17 * wk + 6]], reach: 0.62, cell: draft ? 1.3 : 0.7, avoid: [['chest', near], ['tummy', g + 1.3 + tux * 0.7], ['tail', g + 1.3], ['head', g + 1]] });
        });
        // ---- feet: toes with claws, or a web, or a shoe, on a leg that clicks into the chest ----
        [-1, 1].forEach(function (s, k) {
          var fid = s < 0 ? 'footL' : 'footR', X = s * L.fx, Z = L.fz, jf = L.jFoot[k], fb = [[X - 18, 0, Z - 14], [X + 18, BED + 13, Z + 24]];
          key('footSize', 'shoes'); R.key += KC;
          R.bone(fid, 0, [[function (x) { return 0.5 + g / 2 - s * x; }, 0]]);
          var leg = jf.post(2, 3.5);
          if (!shoes) R.add(fid, fid, toes(K.foot, X, Z, s, fk), pc('feetColor'), { box: fb, cell: fine + 0.05, add: leg });
          else wearShoe(p, R, { bone: fid, name: fid === 'footL' ? 'shoesL' : 'shoesR', x: X, z: Z, leg: leg, box: fb }, { col: col, fine: fine });
        });
        // ---- face: eyes, an eye ring, the bill ----
        var ex = 10.4 * hk * K.hw * p.eyeGap / 100 * K.eye.x, ey = CHIN + 17.4 * hk * K.hh + K.eye.y * hk, es = p.eyeSize / 100 * hk * K.eye.size, st = Math.round(p.eyes);
        var fo = function (y0, y1, x) { return { box: [[-(x || W), y0, 2], [x || W, y1, 46], ], cell: draft ? 0.8 : 0.45, reach: 1.4 }; };
        L.eye = [ex, ey];
        var eyes = eyeShapes(R, st, ex, ey, es);
        key('eyes', 'eyeSize', 'eyeGap', 'crest'); R.key += KC;
        var eyeBox = fo(ey - 9 * es, ey + 9 * es, ex + 8 * es);
        if (K.eye.ring) R.add('head', 'eyering', any([-1, 1].map(function (s) { return R.onFront('head', less(ell([0, 0, 0], [K.eye.ring * es + 1.6, K.eye.ring * es * 1.05 + 1.6, 1.3]), ell([0, 0, 0], [4.2 * es, 4.8 * es, 3])), s * ex, ey, 0); })), pc('eyeRing'), fo(ey - 12 * es, ey + 12 * es, ex + 12 * es));
        R.add('head', 'eyes', any(eyes.ink), '#24222c', eyeBox);
        if (eyes.shine.length) R.add('head', 'shine', any(eyes.shine), '#ffffff', eyeBox);
        key('beak', 'beakSize', 'crest'); R.key += KC;
        var B = K.beak, bs = p.beakSize / 100 * hk * (B.scale || 1.25), by = CHIN + 12.2 * hk + B.y * hk, open = Math.round(p.beak), shape = bill(B, bs, open);
        var hang = by - CHIN - 0.9 * bs * Math.max(B.drop + 3.2 * B.hook - 0.7 + 0.22 * B.h, B.h * 0.9 + B.gape * open + 0.4 * B.drop); // a bill that ends just above the bed comes down to it
        if (hang > 0 && hang < 3.5) by -= hang;
        var bx = Math.max(B.w, 6) * bs + 4, bbox = fo(by - 14 * bs, by + 9 * bs, bx + 6);
        if (open) R.add('head', 'mouth', R.onFront('head', ell([0, -B.h * 0.7 - B.gape * 0.4, B.len * 0.3], [B.w * 0.7, B.h * 0.8, B.len * 0.35]), 0, by, 0, bs), '#d94f6b', bbox);
        R.add('head', 'beak', R.onFront('head', any([shape.upper, shape.lower]), 0, by, 0, bs), pc('beakColor'), bbox);
        if (B.cere) R.add('head', 'cere', R.onFront('head', ell([0, B.h * 0.9, 0.5], [B.w * 1.15, B.cere, 3.4]), 0, by, 0, bs), pc('comb'), bbox);
        if (K.wattle) R.add('head', 'wattle', any([-1, 1].map(function (s) { return R.onFront('head', ell([0, -2.4, 1.4], [1.7 * K.wattle, 4.2 * K.wattle, 2]), s * 2.6 * bs, by - 5 * bs - 1.6, 0, 1); })), pc('comb'), fo(by - 20 * bs, by, 10));
        if (p.blush >= 1) R.add('head', 'blush', any([-1, 1].map(function (s) { return R.onFront('head', ell([0, 0, 0], [3.3 * hk, 2.2 * hk, 0.75]), s * 15 * hk * K.hw, CHIN + 10.5 * hk, 0); })), '#ff9fb4', fo(CHIN + 4 * hk, CHIN + 16 * hk));
        key();
        // ---- markings: patches of a second colour laid on the skin ----
        function skin(b, t) { var at = R.bones[b].at; return function (x, y, z) { return at(x, y, z) - t; }; }
        var over = function (z0, z1) { return { box: [[-bw - 8, BED, z0], [bw + 8, 56, z1]], cell: draft ? 1.3 : 0.75 }; };
        var boxes = { chest: over(waist ? L.seam[0] - 1 : -46, 36), tummy: over(L.seam[1] - 1, L.seam[0] + 1), tail: over(-48, L.seam[1] + 1) };
        var hb = { box: [[-W, CHIN, L.hz - 21 * hk * K.hd], [W, L.top + 4, L.hz + 21 * hk * K.hd]], cell: draft ? 1.2 : 0.55 };
        function patch(bone, name, region, color, o) { R.add(bone, name, both(skin(bone, 0.55), region), color, o); }
        R.key = [base, KC, p.hat, p.crest].join(',') + 'm';
        var mk = K.marks.join(' ') + ' ';
        function has(m) { return mk.indexOf(m + ' ') >= 0; }
        if (has('cap')) patch('head', 'cap', function (x, y, z) { return (CHIN + 21.5 * hk * K.hh) - y - 0.18 * z - 0.002 * x * x; }, pc('accent'), hb);
        if (has('hood')) patch('head', 'hood', function (x, y, z) { return Math.max(CHIN + 8.5 * hk - y + 0.12 * Math.max(z - L.hz, 0) * 0 - 0.1 * (z - L.hz), 0); }, pc('accent'), hb);
        if (has('mask')) patch('head', 'mask', function (x, y, z) { var q = Math.abs(x) - ex * 1.0; return Math.max(Math.hypot((x - Math.sign(x) * ex) * 0.7, (y - ey + 4 * hk) * 0.5) - 8 * hk, z - L.hz - 3 < -14 ? 9 : -9) * 1; }, pc('accent'), hb);
        if (has('disc')) patch('head', 'disc', function (x, y, z) { var d = Math.min(Math.hypot((x - 8.5 * hk) * 0.78, (y - ey - 1 * hk) * 0.62), Math.hypot((x + 8.5 * hk) * 0.78, (y - ey - 1 * hk) * 0.62)) - 10.5 * hk; return Math.max(d, L.hz + 3 - z); }, pc('accent'), hb);
        if (has('cheek')) patch('head', 'cheeks', function (x, y, z) { return Math.hypot((Math.abs(x) - 13 * hk * K.hw) * 0.9, (y - (CHIN + 11 * hk)) * 0.6, (z - L.hz - 3) * 0.8) - 6.2 * hk; }, pc('accent'), hb);
        if (has('brow')) patch('head', 'brow', function (x, y, z) { return Math.max(Math.hypot((Math.abs(x) - ex) * 0.5, (y - ey - 5.5 * es) * 1.1) - 3.4 * hk, -z + L.hz + 1); }, pc('accent'), hb);
        if (has('collar')) patch('chest', 'collar', function (x, y, z) { return Math.max(Math.abs(y - 38.6) - 2.3 + 0.0025 * x * x - 0.5 * Math.sin(x * 0.55), -z - 4 + 1, -9); }, pc('accent'), boxes.chest);
        if (has('bib')) patch('chest', 'bib', function (x, y, z) { return Math.max(y - 40, 28 - y + 0.01 * x * x, 2.5 - z, Math.abs(x) - 11 * ck); }, pc('accent'), boxes.chest);
        if (has('breast')) { // a falcon's front: pale above, a warm band of feathers below
          var front = function (x, y, z) { return Math.max(3.5 - z, Math.abs(x) - 14.5 * ck); }, scal = function (x) { return 2.4 * Math.sqrt(Math.abs(Math.cos(x * 0.5))); };
          patch('chest', 'breast', function (x, y, z) { return front(x, y, z); }, pc('belly'), boxes.chest);
          R.add('chest', 'band', both(skin('chest', 0.8), function (x, y, z) { return Math.max(front(x, y, z), y - 28 + scal(x), 18.5 - scal(x + 3) - y); }), pc('accent'), boxes.chest);
        }
        if (K.belly && p.belly >= 1) {
          patch('chest', 'belly', ell([0, 20, 24], [(11.5 + K.belly * 2) * ck, 10 + K.belly * 4, 15 + K.belly * 3]), pc('belly'), boxes.chest);
        }
        if (has('tailtip')) patch(rump, 'tailTip', function (x, y, z) { return Math.max(z + 23 + fan[1] * (1 - K.tail.tip), fan[0](x, y, z) + 0.4); }, pc('tip'), { box: [[-bw - 6, BED, tailZ], [bw + 6, 64, -22]], cell: draft ? 1.3 : 0.6 });
        [-1, 1].forEach(function (s) {
          var id = s < 0 ? 'wingL' : 'wingR', WG = K.wing, wb = { box: [[Math.min(s * (pin[0] - 6), s * (L.wingX + 11)), BED, -(WG.len + 6) * wk - 4], [Math.max(s * (pin[0] - 6), s * (L.wingX + 11)), 41, 17 * wk + 6]], cell: draft ? 1.2 : 0.5 };
          if (has('wingtip')) patch(id, id + 'Tip', function (x, y, z) { return 14.5 * wk + 0.12 * WG.len - Math.hypot(z - 2, y - BED - WG.h * wk - 3); }, pc(K.quill || 'tip'), wb);
          if (has('wingbars')) patch(id, id + 'Bars', function (x, y, z) { var dz = z - 2, dy = y - BED - WG.h * wk - 3, d = Math.hypot(dz, dy) / wk - 2 * Math.sqrt(Math.abs(Math.cos(Math.atan2(dy, -dz) * 8.6 + 4))); return Math.max(Math.min(Math.abs(d - 13.4), Math.abs(d - 20.5)) - 1.7, pin[0] + 4 - s * x); }, pc('tip'), wb);
          if (has('wingedge')) patch(id, id + 'Edge', function (x, y, z) { var dz = z - 2, dy = y - BED - WG.h * wk - 3, d = Math.hypot(dz, dy) / wk; return Math.max(Math.abs(d - 13.6 - 1.6 * Math.sqrt(Math.abs(Math.cos(Math.atan2(dy, -dz) * 6)))) - 0.8, pin[0] + 4 - s * x); }, pc('accent'), wb);
        });
        dressBird(p, R, L, { col: col, skin: skin, fine: fine, low: low, rump: rump, waist: waist, boxes: boxes, draft: draft, key: key });
        return { rig: R, L: L };
      }

      // The wardrobe every bird shares.
      function birdWardrobe() {
        return [RACK.hat, RACK.eyewear, RACK.neck,
          { id: 'outfit', label: 'Outfits', items: [['Just feathers'], ['Striped sweater', 'Mint', 'Cream'], ['Overalls', 'Blueberry', 'Gold'], ['Tutu', 'Blush', 'Bubblegum'], ['Zigzag pants', 'Cream', 'Mint'], ['Heart tee', 'Cream', 'Cherry'], ['Tuxedo', 'Liquorice', 'Cream']] },
          RACK.hold,
          { id: 'shoes', label: 'Shoes', items: [['Bare feet'], ['Rain boots', 'Sky', 'Butter'], ['Sneakers', 'Cherry', 'Cream'], ['Bunny slippers', 'Blush', 'Cream']] }];
      }

      // Wings can be marked once their skin exists, so this runs after the main build for each kind's feather tips.
      function dressBird(p, R, L, o) {
        var key = o.key, g = L.g, outfit = Math.round(p.outfit), hold = Math.round(p.hold), col = o.col, skin = o.skin, K = L.K;
        wearHead(p, R, L, o);
        key('outfit', 'wingSize'); R.key += hold ? 1 : 0;
        var T = 0.7, wings = [['wingL', g + 0.8], ['wingR', g + 0.8]], names = { chest: 'top', tummy: 'middle', tail: 'bottoms' }, hem = 15.5, ck = L.ck;
        function wearOn(b, trim, f, c, extra) { R.add(b, names[b] + (trim ? 'Trim' : ''), f, c, Object.assign({ reach: 0.9, avoid: wings }, o.boxes[b], extra)); }
        function worn(b, t, cloth) { var at = skin(b, t); return function (x, y, z) { var c = cloth(x, y, z); return c > 5 ? c : smax(at(x, y, z), c, 1.4); }; }
        function sheet(t, cloth, trim, extra) { (o.waist ? ['chest', 'tummy', 'tail'] : ['chest']).forEach(function (b) { wearOn(b, trim, worn(b, t, cloth), col('outfit', trim), extra); }); }
        if (outfit === 1) {
          sheet(T, function (x, y, z) { return Math.max(hem - y, y - 42.5, -27 - z); });
          sheet(T + 0.35, function (x, y, z) { return Math.max(hem - y, y - 42.5, Math.min(Math.abs(y - 21) - 1.5, Math.abs(y - 28.5) - 1.5, Math.abs(y - 36) - 1.5)); }, 1);
        } else if (outfit === 2) {
          var bib = slab(box2(8.6 * ck, 7, 1.6), 40), strap = function (x, y, z) { return Math.max(Math.abs(Math.abs(x) - 7 * ck) - 1.6, 30 - y); };
          sheet(T, function (x, y, z) { return Math.min(Math.max(y - 24.5, -30 - z), Math.max(Math.min(bib(x, y - 28, z), strap(x, y, z)), 4 - z), Math.max(strap(x, y, z), z - 6, -30 - z)); });
          var brass = [-1, 1].map(function (s) { return R.onFront('chest', slab(disc2(1.9), 1.7, 0.7), s * 7 * ck, 32.6, 0, 1, 0.4); });
          brass.push(R.onFront('chest', slab(function (x, y) { return Math.abs(box2(5, 3.8, 1.6)(x, y)) - 0.6; }, 1.3, 0.4), 0, 25, 0, 1, 0.3));
          wearOn('chest', 1, any(brass), col('outfit', 1), { cell: o.fine });
        } else if (outfit === 3) {
          var frill = function (z0, out, n, th, ph) {
            return function (x, y, z) {
              var u = x / (18 * ck), q = (y - 27) / 17.8, r = Math.sqrt(u * u + q * q), w = Math.cos(Math.atan2(x, y - 27) * n + ph), t = clamp((r - 0.9) * 3, 0, 1);
              return Math.max(smax((r - 1) * 17.8 - out - w * 0.7, Math.abs(z - z0 + (r - 0.9) * 5 - w * 1.1 * t) - th, 1.2) * 0.75, (0.6 - r) * 12);
            };
          };
          wearOn(o.rump, 0, any([frill(-22.4, 5.4, 9, 1.4, 0), frill(-27, 4.4, 9, 1.4, 3)]), col('outfit'), { cell: o.fine + 0.1, under: 0.1 });
          if (o.waist) wearOn('tummy', 1, worn('tummy', T, function (x, y) { return hem - y; }), col('outfit', 1));
          wearOn('chest', 1, worn('chest', T, function (x, y, z) { return Math.max(hem - y, y - 34 - 0.02 * x * x, o.waist ? -9 : -19 - z); }), col('outfit', 1));
        } else if (outfit === 4) {
          sheet(T + 0.2, function (x, y, z) { var t = Math.abs((Math.atan2(x, z + 6) / TAU * 17 + 17) % 1 - 0.5) * 2; return (y - 19 - t * 5) * 0.7; });
          wearOn('chest', 1, any([[-12, 18, 1.7], [-6, 21, 1.4], [1, 17.6, 1.9], [8, 21, 1.6], [13, 17.5, 1.4]].map(function (q) { return R.onFront('chest', slab(disc2(q[2]), 1.5, 0.6), q[0] * ck, q[1], 0, 1, 0.3); })), col('outfit', 1), { cell: o.fine });
        } else if (outfit === 5) {
          sheet(T, function (x, y, z) { return Math.max(hem + 1 - y, y - 42.5, -19.5 - z); });
          wearOn('chest', 1, R.onFront('chest', slab(heart2(6.4), 1.8, 0.8), 0, 27, 0, 1, 0.5), col('outfit', 1), { cell: o.fine });
        } else if (outfit === 6) {
          var shirt = function (x, y, z) { return z < 6 ? -9 : 1.5 + (y - 17) * 0.34 - Math.abs(x); };
          wearOn('chest', 1, worn('chest', T, function (x, y, z) { return Math.max(hem - 1 - y, 5 - z, y - 43); }), col('outfit', 1), { under: 0.1 });
          sheet(T + 0.6, function (x, y, z) { return Math.max(shirt(x, y, z), hem - y + Math.max(0, -z - 6) * 0.35, y - 43, -29 - z); });
        }
        key('neck', 'outfit', 'wingSize'); R.key += hold ? 1 : 0;
        wearNeck(p, R, { bone: 'chest', y: 38.8, z: L.cc[2], lift: outfit ? 0.5 : 0, box: Object.assign({ reach: 0.9, avoid: wings.concat([['head', g + 1]]) }, o.boxes.chest, { cell: o.fine + 0.1 }) }, o);
        key('hold', 'holdSize', 'wingSize');
        carry(p, R, { bone: 'wingR', bed: BED, x: L.wingX + 3.4, z: 9, lean: 0.16, avoid: [['head', g + 1.8], ['chest', g + 1.2]] }, o);
      }
