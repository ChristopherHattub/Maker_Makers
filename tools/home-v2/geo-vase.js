      // =======================================================================
      // Geo Vase (source: tools/home-v2/geo-vase.js): fourteen shapes, sixteen surfaces, coloured bands, handles and a foot. Every wall, inside
      // and out, is kept within 45 degrees of upright, so any mix of settings prints without supports.
      // =======================================================================
      var FORMS = ['Classic', 'Amphora', 'Bottle', 'Bud vase', 'Ball', 'Tulip', 'Column', 'Gourd', 'Hourglass', 'Bowl', 'Urn', 'Cone', 'Lantern', 'Trumpet'];
      var SHAPES = [ // [height 0..1, radius 0..1]
        [[0, 0.68], [0.42, 1], [0.8, 0.6], [1, 0.66]], [[0, 0.42], [0.55, 1], [0.8, 0.52], [0.9, 0.44], [1, 0.56]], [[0, 0.9], [0.36, 1], [0.58, 0.6], [0.72, 0.36], [1, 0.36]], [[0, 0.8], [0.24, 1], [0.5, 0.62], [0.8, 0.4], [1, 0.52]],
        [[0, 0.55], [0.25, 0.92], [0.5, 1], [0.75, 0.88], [1, 0.52]], [[0, 0.55], [0.3, 0.95], [0.55, 1], [0.8, 0.86], [1, 0.98]], [[0, 0.96], [0.1, 1], [0.5, 0.98], [0.9, 1], [1, 0.96]], [[0, 0.72], [0.26, 1], [0.52, 0.56], [0.72, 0.7], [0.88, 0.54], [1, 0.5]],
        [[0, 0.98], [0.2, 0.92], [0.5, 0.58], [0.8, 0.88], [1, 0.96]], [[0, 0.46], [0.35, 0.8], [0.7, 0.97], [1, 1]], [[0, 0.56], [0.08, 0.5], [0.55, 1], [0.76, 0.94], [0.92, 0.7], [1, 0.8]], [[0, 0.98], [0.06, 1], [0.6, 0.66], [1, 0.42]],
        [[0, 0.62], [0.16, 0.96], [0.5, 1], [0.84, 0.96], [1, 0.62]], [[0, 0.62], [0.2, 0.52], [0.55, 0.56], [0.82, 0.76], [1, 1]]
      ];
      var SKINS = ['Smooth', 'Soft flutes', 'Sharp ridges', 'Scallops', 'Flat facets', 'Origami folds', 'Honeycomb', 'Basket weave', 'Fish scales', 'Knitted', 'Ripples', 'Dunes', 'Hobnail', 'Leaves', 'Bamboo', 'Bricks'];
      var GLAZES = ['One colour', 'Dipped foot', 'Dipped rim', 'Half and half', 'Two bands', 'Stripes', 'Sunset fade'], RIMS = ['Straight', 'Wavy', 'Petals', 'Crown'], HANDLES = ['None', 'Two ears', 'Jug handle'], FEET = ['None', 'Foot ring', 'Plinth'];
      var GLAZE_OWN = [[C.porcelain, C.terracotta], [C.porcelain, C.cobalt], [C.sage, C.porcelain], [C.terracotta, C.linen], [C.linen, C.teal], [C.snow, C.navy], [C.honey, C.poppy]];
      function wave(x) { return 0.5 + 0.5 * Math.cos(x * TAU); }
      function frac(x) { return x - Math.floor(x); }
      function mixed(a, b, t) { function ch(h, i) { return parseInt(h.substr(1 + i * 2, 2), 16); } var o = '#'; for (var i = 0; i < 3; i++) o += ('0' + Math.round(lerp(ch(a, i), ch(b, i), t)).toString(16)).slice(-2); return o; }
      // The raised pattern, 0..1. s: turns of the pattern around the vase, v: height in the same units, n: repeats around.
      function skinAt(k, s, v, n) {
        var i, j, a, b, q;
        switch (k) {
          case 1: return wave(s);
          case 2: return 1 - 2 * Math.abs(frac(s) - 0.5);
          case 3: return 1 - Math.abs(Math.cos(s * Math.PI));
          case 5: a = s * 2; b = v * 1.5; i = Math.floor(a); j = Math.floor(b); a -= i; b -= j; if ((i + j) & 1) a = 1 - a; return b < 0.5 ? (a + b < 1 ? 1 - a - b : a + b - 1) : (a + b < 1 ? 1 - a - b : a + b - 1); // every other corner of the lattice stands out
          case 6: j = Math.round(v / 0.866); q = 0; var d1 = 9, d2 = 9; for (b = j - 1; b <= j + 1; b++) for (i = -1; i <= 1; i++) { a = Math.round(s - (b & 1) * 0.5) + i + (b & 1) * 0.5; q = Math.hypot(s - a, v - b * 0.866); if (q < d1) { d2 = d1; d1 = q; } else if (q < d2) d2 = q; } return smooth(0.06, 0.24, d2 - d1);
          case 7: i = Math.floor(s * 2); j = Math.floor(v * 2.6); a = frac(s * 2); b = frac(v * 2.6); q = Math.sin(b * Math.PI); return (i + j) & 1 ? Math.pow(q, 0.6) * (0.55 + 0.45 * Math.sin(a * Math.PI)) : Math.pow(q, 0.6) * 0.45 * (1 - Math.sin(a * Math.PI) * 0.7);
          case 8: return scales2(s, v, 1);
          case 9: a = frac(s) - 0.5; b = frac(v * 1.35 - Math.abs(a) * 0.95); return Math.pow(Math.sin(b * Math.PI), 0.7) * Math.pow(Math.abs(Math.cos((Math.abs(a) - 0.25) * TAU)), 0.6);
          case 10: return wave(v * 1.2);
          case 11: return wave(v * 0.9 + 0.32 * Math.sin(s * TAU));
          case 12: j = Math.round(v / 0.866); a = s - (j & 1) * 0.5; a -= Math.round(a); q = 1 - (a * a + Math.pow(v - j * 0.866, 2)) / 0.17; return q > 0 ? Math.sqrt(q) : 0;
          case 13: j = Math.floor(v / 0.8); q = 0; for (b = j; b >= j - 1; b--) { a = s - (b & 1) * 0.5; a = Math.abs(a - Math.round(a)); var h = (v - b * 0.8) / 1.5, w = 0.52 * Math.pow(Math.sin(Math.PI * Math.pow(clamp(h, 0, 1), 0.75)), 0.8); if (a < w) { q = 0.45 + 0.55 * h - 0.4 * a / w - (a < 0.035 ? 0.18 : 0); } } return clamp(q, 0, 1);
          case 14: b = frac(v * 0.55); return 0.55 * Math.pow(Math.abs(b - 0.5) * 2, 6) + 0.45 * (0.5 + 0.5 * Math.abs(Math.sin(s * Math.PI)));
          case 15: j = Math.floor(v * 2.4); b = frac(v * 2.4); a = frac(s + (j & 1) * 0.5); return smooth(0, 0.09, Math.min(a, 1 - a)) * smooth(0, 0.2, Math.min(b, 1 - b)) * (0.8 + 0.2 * hash2(((Math.floor(s + (j & 1) * 0.5) % n) + n) % n, j, 5));
        }
        return 0;
      }
      function buildVase(p, draft) {
        var M = new Model(), H = p.height, R = p.belly / 2, kind = p.skin, w = p.wall, n = Math.round(kind === 4 ? clamp(p.ribs, 4, 20) : p.ribs), D = kind === 0 || kind === 4 ? 0 : p.ribDepth;
        var h = draft ? 2.4 : kind === 0 ? 1.6 : 1, m = Math.round(H / h), prof = curve(SHAPES[p.form].map(function (q) { return [q[1] * 100, q[0] * 200]; }), 2), i, j, at = 0; h = H / m;
        function form(t) { t *= 200; while (at < prof.length - 2 && prof[at + 1][1] < t) at++; while (at > 0 && prof[at][1] > t) at--; var a = prof[at], b = prof[at + 1]; return lerp(a[0], b[0], clamp((t - a[1]) / ((b[1] - a[1]) || 1), 0, 1)) / 100; }
        var B = [], steep = 0.97 * h;
        for (j = 0; j <= m; j++) {
          var t = j / m, r = R * form(t) * lerp(p.base / 100, 1, smooth(0, 0.4, t)) * lerp(1, p.neck / 100, smooth(0.5, 0.95, t)) + p.lip * smooth(0.86, 1, t);
          r = Math.max(r, w + 5);
          B.push(j ? clamp(r, B[j - 1] - steep, B[j - 1] + steep) : r);
        }
        var big = Math.max.apply(null, B), mean = B.reduce(function (a, b) { return a + b; }) / B.length, unit = TAU * mean / n, tw = p.twist * TAU / 360, lim = 0.85 * H / (big + D);
        tw = clamp(tw, -lim, lim);
        var seg = kind === 4 ? n * Math.ceil((draft ? 60 : 120) / n) : kind === 0 || kind === 10 ? (draft ? 72 : 144) : n * Math.max(draft ? 8 : 12, Math.ceil((draft ? 110 : 220) / n)), rows = [], last = null, fade = p.ribFade / 100;
        function flat(a) { if (kind !== 4) return 1; var s = TAU / n; a = frac(a / s) * s - s / 2; return Math.cos(s / 2) / Math.cos(a); } // a polygon instead of a circle
        for (j = 0; j <= m; j++) {
          var row = new Float32Array(seg), y = j * h, soft = 1 - fade * (1 - Math.min(smooth(0, 0.22, j / m), 1 - smooth(0.78, 1, j / m)));
          for (i = 0; i < seg; i++) {
            var q = B[j] * flat(i / seg * TAU) + (D ? D * soft * skinAt(kind, i / seg * n, y / unit, n) : 0);
            row[i] = last ? Math.min(q, last[i] + 1.02 * h) : q;
          }
          rows.push(row); last = row;
        }
        var A = p.rim ? Math.min(H * 0.12, 4 + big * 0.12) : 0, k = Math.max(3, Math.round(p.rim === 1 ? 5 : p.rim === 2 ? 7 : 9)), y0 = H - 2.2 * A;
        function lift(y, a) { // the rim's outline: the top of the wall is pushed down between the waves
          if (!A || y <= y0) return y;
          var c = a * k, f = p.rim === 1 ? 0.5 + 0.5 * Math.cos(c) : p.rim === 2 ? Math.abs(Math.cos(c / 2)) : 1 - Math.abs(frac(c / TAU) * 2 - 1);
          return y - A * (1 - f) * (y - y0) / (H - y0);
        }
        function ring(y, f) { var o = [], turn = tw * y / H; for (var i = 0; i < seg; i++) { var a = i / seg * TAU, r = f(i, a); a += turn; o.push([r * Math.cos(a), lift(y, a), -r * Math.sin(a)]); } return o; }
        function outer(j, d) { return ring(j * h, function (i) { return rows[j][i] - (d || 0); }); }
        function thick(j) { var s = (B[Math.min(j + 1, m)] - B[Math.max(j - 1, 0)]) / (2 * h); return w * Math.sqrt(1 + s * s); }
        function innerAt(y, d) { var j = clamp(y / h, 0, m), a = Math.floor(j), b = Math.min(a + 1, m), f = j - a, r = lerp(B[a] - thick(a), B[b] - thick(b), f); return ring(y, function (i, a) { return Math.max(r * flat(a) + (d || 0), 2); }); }
        // Colour bands: pieces of the wall stacked on top of each other, each with a tongue into the next
        var own = GLAZE_OWN[p.glaze], one = tint(p.cBody, own[0]), two = tint(p.cBand, own[1]), cuts = [[[1, one]], [[0.3, two], [1, one]], [[0.74, one], [1, two]], [[0.5, two], [1, one]], [[0.3, one], [0.4, two], [0.6, one], [0.7, two], [1, one]],
          [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (i) { return [(i + 1) / 9, i & 1 ? two : one]; }), [0, 1, 2, 3].map(function (i) { return [(i + 1) / 4, mixed(two, one, i / 3)]; })][p.glaze], from = 0;
        var key = [p.form, H, p.belly, p.base, p.neck, p.lip, w, p.floor, kind, n, D, fade, tw, p.rim, draft].join();
        cuts.forEach(function (c, ix) {
          var to = ix === cuts.length - 1 ? m : Math.round(c[0] * m), a = from; from = to;
          M.add('band' + ix, 'vase', c[1], keep(['vase', key, a, to].join(), function () {
            var l = [], j, e = Math.min(0.6, w * 0.3), end = to === m, top = to * h, low = a * h, step = Math.max(1, Math.round(2 / h));
            for (j = a; j < to; j++) l.push(outer(j));
            if (end) { l.push(ring(H - e, function (i) { return rows[m][i]; }), ring(H, function (i) { return rows[m][i] - e; }), innerAt(H, e), innerAt(H - e)); } else l.push(outer(to), outer(to, 0.12), ring(top + 0.4, function (i) { return Math.min(rows[to][i], lerp(rows[to][i], rows[to + 1][i], 0.4 / h)) - 0.15; }), innerAt(top + 0.4, 0.15), innerAt(top, 0.12), innerAt(top));
            for (j = to - step; j * h > Math.max(low, a ? 0 : p.floor) + 0.3; j -= step) l.push(innerAt(j * h));
            l.push(innerAt(a ? low : p.floor));
            return outward(loft(l, a > 0));
          }));
        });
        var trim = tint(p.cTrim, p.glaze ? own[1] : C.oak);
        if (p.foot) M.add('foot', 'vase', trim, keep(['foot', key, p.foot].join(), function () {
          var y = p.foot === 1 ? 4 : 8, r = 0, j; for (j = 0; j * h <= y + 0.5; j++) r = Math.max(r, B[j] + D);
          var o = r + (p.foot === 1 ? 3 : 7), c = Math.max(3, B[0] * (kind === 4 ? 0.8 : 1) - w - 1), N = p.foot === 1 ? [[o - 0.8, 0], [o, 0.8], [o, 2.6], [o - 1.4, y]] : [[o - 0.8, 0], [o, 0.8], [o, 3.4], [o - 1, 4.4], [o - 3, 4.4], [o - 3, 6.6], [o - 4.4, y]];
          return tubeOf(N.concat([[Math.min(c + 3, r - 1), y], [c, 0.4], [c, 0]]).map(function (q) { return atY(circle(q[0], 120), q[1]); }));
        }));
        if (p.handles) M.add('handles', 'vase', trim, keep(['handles', key, p.handles].join(), function () {
          var yt = H * 0.9 - 2.2 * A * 0.8, yb = Math.max(H * 0.42, 10), out = big + D + clamp(R * 0.35, 8, 18), N = 48, l = [], th = clamp(R * 0.16, 5, 8), wide = clamp(R * 0.12, 3.6, 6);
          function R0(y) { return B[clamp(Math.round(y / h), 0, m)] * (kind === 4 ? Math.cos(Math.PI / n) : 1); }
          for (var i = 0; i <= N; i++) {
            var y = lerp(yb, yt, i / N), xo = smin(smin(R0(yb) - 0.2 + (y - yb) * 0.95, out, 14), R0(yt) + 0.6 + th * 0.8 + (yt - y) * 0.95, 14), xi = Math.max(Math.min(xo - th, R0(yt) - 0.9 + (yt - y) * 0.95), R0(y) - Math.min(1.3, w * 0.6));
            xo = Math.max(xo, xi + 0.6);
            l.push(circle(1, 28).map(function (q) { return [(xo + xi) / 2 + q[0] * (xo - xi) / 2, y, -q[1] * wide * Math.min(1, 0.35 + (xo - xi) / th * 0.65)]; }));
          }
          var one = outward(loft(l));
          return p.handles === 1 ? merge([one, shift(one, [0, 0, 0], 0, 180)]) : one;
        }));
        M.L.mouth = [B[m] - w, H - A]; M.L.H = H;
        return M;
      }
//#page
      // -----------------------------------------------------------------------
      // The page: tap to arrange flowers
      // -----------------------------------------------------------------------
      var bunch = { want: 0, open: 0 };
      function arrange() { if (!Stage.lively()) return false; bunch.want = 1 - bunch.want; Stage.burst(['leaf', 'heart'], 'vase', 9); Stage.knock(bunch.want ? [440, 550, 660] : [440, 330]); return true; }
      function flowers(B, t, dt, rig) { // only for show
        var k = bunch.want - bunch.open, busy = Math.abs(k) > 0.002; bunch.open = busy ? bunch.open + clamp(k, -dt * 2.5, dt * 1.3) : bunch.want;
        if (!bunch.want && !busy) { if (Stage.props()) Stage.props().visible = false; return false; }
        var L = rig.L, r = L.mouth[0], H = L.H, G = showOnly(['flowers', Math.round(r), Math.round(H)].join(), function (G, T) {
          var petals = ['#f0788c', '#ffd15c', '#fff6e6', '#c39be0', '#ff9a5c'], stem = '#5f8a4e', rnd = rng(7), s = clamp(H * 0.075, 6, 14), many = clamp(Math.round(r / 3.4), 3, 9);
          for (var i = 0; i < many; i++) {
            var g = new T.Group(), a = i * 2.4, lean = many < 4 ? 0.12 + 0.1 * i : 0.12 + 0.42 * Math.sqrt(i / many), len = H * (0.62 + 0.3 * rnd()) + 20, c = plain(T, new T.CylinderGeometry(s * 0.07, s * 0.09, len, 8), stem); c.position.y = len / 2; g.add(c);
            var f = new T.Group(), col = petals[i % 5]; f.position.y = len; f.rotation.x = 0.5;
            for (var j = 0; j < 9; j++) { var q = plain(T, new T.SphereGeometry(s * 0.42, 16, 12), col); q.scale.set(0.62, 0.24, 1.15); var b = j / 9 * TAU; q.position.set(Math.sin(b) * s * 0.55, 0, Math.cos(b) * s * 0.55); q.rotation.y = b; q.rotation.x = -0.3; f.add(q); }
            var m = plain(T, new T.SphereGeometry(s * 0.34, 16, 12), i % 5 === 1 ? '#8a5a3a' : '#f2b53a'); m.scale.y = 0.6; f.add(m); g.add(f);
            for (j = 0; j < 2; j++) { var l = plain(T, new T.SphereGeometry(s * 0.5, 14, 10), '#7fae62'); l.scale.set(0.42, 0.1, 1.25); l.position.set(0, len * (0.72 + 0.14 * j), s * 0.5 * (j ? -1 : 1)); l.rotation.x = j ? 0.6 : -0.6; g.add(l); }
            g.position.y = Math.max(4, H * 0.3); g.rotation.order = 'YXZ'; g.rotation.y = a; g.rotation.x = Math.min(lean, Math.atan(r * 0.7 / (H * 0.7))); g.userData.i = i; G.add(g);
          }
        });
        G.visible = true;
        G.children.forEach(function (g) { var u = clamp(bunch.open * 1.8 - g.userData.i * 0.09, 0, 1); g.scale.setScalar(Math.max(0.001, Stage.back(u))); });
        return busy;
      }
      var BASE = { form: 0, height: 140, belly: 80, base: 100, neck: 100, lip: 0, skin: 1, ribs: 16, ribDepth: 3, ribFade: 40, twist: 0, wall: 2.4, floor: 3, glaze: 0, rim: 0, handles: 0, foot: 0, cBody: -1, cBand: -1, cTrim: -1 };
      function look(label, v) { return { label: label, values: Object.assign({}, BASE, v) }; }
      function patterned(p) { return p.skin !== 0; }
      window.MM_GENERATOR = tabletopPage({
        build: buildVase, code: 'MM-057', category: 'HOME // VASES', title: 'Geo Vase', fileName: 'Geo_Vase', minFrame: 130, tilt: 14, view: [24, 16], table: 1.7, openGroups: ['Shape'], hint: 'Tap the vase to arrange flowers', idle: ['swell', 'wobble'], confetti: ['leaf', 'heart', 'spark'],
        partNames: { band0: 'Vase', band1: 'Band 2', band2: 'Band 3', band3: 'Band 4', band4: 'Band 5', band5: 'Band 6', band6: 'Band 7', band7: 'Band 8', band8: 'Band 9', foot: 'Foot', handles: 'Handles' },
        parameters: [
          choice('Shape', 'form', 'Shape', FORMS, 0), slider('Shape', 'height', 'Height', ' mm', 60, 240, 1, 140), slider('Shape', 'belly', 'Widest part', ' mm', 40, 160, 1, 80), slider('Shape', 'base', 'Base width', '%', 70, 150, 1, 100), slider('Shape', 'neck', 'Opening width', '%', 60, 160, 1, 100), slider('Shape', 'lip', 'Lip flare', ' mm', 0, 14, 0.5, 0),
          choice('Surface', 'skin', 'Surface', SKINS, 1), slider('Surface', 'ribs', 'Pattern repeats around', '', 4, 36, 1, 16, { showIf: function (p) { return p.skin !== 0 && p.skin !== 10; } }), slider('Surface', 'ribDepth', 'Pattern depth', ' mm', 0.5, 8, 0.1, 3, { showIf: function (p) { return p.skin !== 0 && p.skin !== 4; } }), slider('Surface', 'ribFade', 'Fade at foot and rim', '%', 0, 100, 5, 40, { showIf: patterned }), slider('Surface', 'twist', 'Twist (limited on short, wide vases)', '°', -360, 360, 5, 0, { showIf: patterned }),
          choice('Details', 'glaze', 'Glaze', GLAZES), choice('Details', 'rim', 'Rim', RIMS), choice('Details', 'handles', 'Handles', HANDLES), choice('Details', 'foot', 'Foot', FEET),
          slider('Walls', 'wall', 'Wall thickness', ' mm', 1.6, 6, 0.2, 2.4), slider('Walls', 'floor', 'Floor thickness', ' mm', 2, 8, 0.5, 3)
        ],
        looks: [
          look('Fluted classic', { glaze: 0, cBody: C.porcelain }), look('Greek amphora', { form: 1, height: 170, belly: 96, skin: 0, glaze: 4, cBody: C.terracotta, cBand: C.charcoal, handles: 1, foot: 1 }), look('Origami bottle', { form: 2, height: 170, skin: 5, ribs: 9, ribDepth: 5, cBody: C.sage }), look('Honeycomb ball', { form: 4, height: 110, belly: 110, skin: 6, ribs: 14, ribDepth: 2.6, cBody: C.honey }),
          look('Tulip petals', { form: 5, height: 120, belly: 96, skin: 13, ribs: 7, ribDepth: 5, ribFade: 10, rim: 2, cBody: C.blush }), look('Low-poly gem', { form: 12, height: 130, belly: 100, skin: 4, ribs: 7, twist: 60, cBody: C.teal }), look('Knitted jumper', { form: 0, skin: 9, ribs: 18, ribDepth: 3, glaze: 5, cBody: C.linen, cBand: C.poppy }), look('Mermaid', { form: 13, height: 160, belly: 92, skin: 8, ribs: 16, ribDepth: 4, glaze: 6, cBody: C.lilac, cBand: C.teal }),
          look('Farmhouse jug', { form: 7, height: 160, belly: 104, skin: 0, glaze: 1, handles: 2, cBody: C.porcelain, cBand: C.cobalt, cTrim: C.porcelain }), look('Bamboo grove', { form: 6, height: 190, belly: 56, skin: 14, ribs: 12, ribDepth: 4, ribFade: 0, cBody: C.olive }), look('Hobnail bud', { form: 3, height: 120, belly: 70, skin: 12, ribs: 14, ribDepth: 3.4, cBody: C.sky }), look('Twisted tower', { form: 6, height: 200, belly: 66, skin: 1, ribs: 7, ribDepth: 7, ribFade: 0, twist: 180, cBody: C.plum }),
          look('Desert dunes', { form: 10, height: 150, belly: 104, skin: 11, ribs: 5, ribDepth: 3.4, glaze: 6, cBody: C.honey, cBand: C.terracotta }), look('Woven basket', { form: 9, height: 95, belly: 130, skin: 7, ribs: 16, ribDepth: 3, ribFade: 10, cBody: C.oak }), look('Royal urn', { form: 10, height: 180, belly: 110, skin: 3, ribs: 18, ribDepth: 3, handles: 1, foot: 2, cBody: C.navy, cTrim: C.brass }), look('Brick chimney', { form: 11, height: 160, belly: 90, skin: 15, ribs: 14, ribDepth: 1.6, ribFade: 0, rim: 3, cBody: C.terracotta })
        ],
        cats: [
          { key: 'form', label: 'Shape', items: FORMS, with: { skin: 0 } }, { key: 'skin', label: 'Surface', items: SKINS, with: { form: 12, ribs: 12, ribDepth: 4, ribFade: 0 } }, { key: 'glaze', label: 'Glaze', items: GLAZES, with: { skin: 0 } }, { key: 'rim', label: 'Rim', items: RIMS, with: { form: 5, skin: 0, height: 110 }, view: [24, 30] },
          { key: 'handles', label: 'Handles', items: HANDLES, with: { form: 1, skin: 0 }, view: [10, 14] }, { key: 'foot', label: 'Foot', items: FEET, with: { skin: 0 }, view: [24, 10] }
        ],
        paints: [['Vase', 'cBody'], ['Bands', 'cBand'], ['Handles and foot', 'cTrim']], own: function (p, k) { var o = GLAZE_OWN[p.glaze]; return { cBody: o[0], cBand: o[1], cTrim: p.glaze ? o[1] : C.oak }[k]; },
        react: { form: ['pop', null, ['leaf']], height: ['swell'], belly: ['swell'], skin: ['spin', null, ['spark']], ribs: ['wobble'], twist: ['spin'], glaze: ['hop', null, ['drop']], rim: ['swell', null, ['heart']], handles: ['wobble', null, ['spark']], foot: ['hop'] },
        tap: arrange, tick: flowers,
        surprise: function () { return { ribs: 6 + Math.floor(Math.random() * 16), ribDepth: 2 + Math.random() * 4, twist: Math.random() < 0.6 ? 0 : Math.round(Math.random() * 24 - 12) * 10, handles: Math.random() < 0.7 ? 0 : 1, foot: Math.random() < 0.6 ? 0 : 1, rim: Math.random() < 0.6 ? 0 : 2 }; }
      });
