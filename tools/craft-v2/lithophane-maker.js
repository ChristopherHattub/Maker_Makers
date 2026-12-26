      // =======================================================================
      // Lithophane Maker (source: tools/craft-v2/lithophane-maker.js): a picture becomes a relief that glows when lit from behind (thin is bright,
      // thick is dark), with frames, toppers and stands. Fifteen pictures are painted by code; the visitor's own stays in the browser.
      // The smooth side is the plan curve itself; the relief stands out toward the viewer (outward on lamps). Going up, the relief may grow
      // by at most 42 degrees, so upright prints need no supports.
      // =======================================================================
      var SCENES = ['Moon cat', 'Mountain sunrise', 'Star whale', 'Meadow bunny', 'Winter fox', 'Balloons', 'Night cottage', 'Dino sunset', 'Little owl', 'Fish reef', 'Glowing hearts', 'Butterflies', 'Rocket', 'Snowman', 'Toadstool', 'Gray steps'];
      var FORMS = ['Panel', 'Curved panel', 'Round lamp', 'Lantern'], LAYOUTS = ['Standing', 'Leaning back', 'Flat, no stand', 'Hanging ornament'], WINDOWS = ['Square corners', 'Rounded', 'Oval', 'Heart', 'Arch'];
      var FRAMES = ['Plain', 'Band', 'Dots', 'Hearts', 'Stars', 'Scallops'], TOPS = ['None', 'Cat ears', 'Bunny ears', 'Bear ears', 'Crown', 'Heart', 'Star', 'Moon', 'Cloud'], BASES = ['Plain', 'Scallops', 'Pearls', 'Two steps'];
      // One grey value, 0 dark to 1 bright; x: -1.33..1.33, y: -1..1 (up). Lying shapes get soft edges, which print as rounded reliefs.
      function sceneAt(k, x, y) {
        function sky(a, b) { return lerp(a, b, clamp(y * 0.5 + 0.5, 0, 1)); }
        function stars(v, n) { var g = 0.16, i = Math.floor(x / g), j = Math.floor(y / g), h = hash2(i, j, n); if (h > 0.72) { var d = Math.hypot(x - (i + 0.2 + 0.6 * hash2(i, j, n + 5)) * g, y - (j + 0.2 + 0.6 * hash2(j, i, n + 9)) * g); v += (0.4 + 0.6 * h) * Math.exp(-Math.pow(d / 0.014, 2)); } return v; }
        function lay(v, d, lum, round, by) { var w = smooth(0.012, -0.012, d); if (w <= 0) return v; return lerp(v, lum + (round || 0) * (smooth(0, by || 0.25, -d) - 0.5), w); } // paint a shape over v
        function pic(v, name, s, X, Y, lum, round, ink, turn) { var c = Math.cos((turn || 0) * TAU / 360), q = Math.sin((turn || 0) * TAU / 360), u = (x - X) / s, w = (y - Y) / s, a = c * u + q * w, b = c * w - q * u, D = DRAWN[name], d = Math.abs(a) > 1.3 || Math.abs(b) > 1.3 ? 1 : D.f(a, b) * s; if (d > 0.013) return v; v = lay(v, d, lum, round, s * 0.45); return ink === undefined ? v : lay(v, Math.max(D.d(a, b) * s, d), ink); }
        function hill(v, h, lum) { return lay(v, y - h, lum, 0.12, 0.3); }
        function glow(v, X, Y, r, a) { return v + a * Math.exp(-Math.pow(Math.max(0, Math.hypot(x - X, y - Y) - r) / 0.18, 1.2)); }
        var v, i, d, t;
        switch (k) {
          case 0: v = stars(sky(0.16, 0.05), 3); v = glow(v, 0, 0.05, 0.74, 0.22); d = Math.hypot(x, y - 0.05) - 0.74; v = lay(v, d, 0.86, 0.16, 0.5); [[-0.3, 0.36, 0.13], [0.34, 0.42, 0.09], [0.42, -0.02, 0.12], [-0.46, -0.02, 0.08]].forEach(function (c) { v = lay(v, Math.max(Math.hypot(x - c[0], y - c[1]) - c[2], d), 0.7, -0.1, 0.1); });
            v = lay(v, soft2(0.05, E(0, -0.42, 0.27, 0.34), S2(0.22, -0.66, 0.5, -0.34, 0.06, 0.045))(x, y), 0.16, 0.1); return pic(v, 'Cat', 0.3, 0, 0, 0.2, 0.1, 0.75);
          case 1: v = 0.95 - 0.28 * (y + 1); v = glow(v, 0.42, -0.12, 0.26, 0.25); v = lay(v, Math.hypot(x - 0.42, y + 0.12) - 0.26, 1); v = hill(v, -0.02 + 0.34 * Math.max(0, 1 - Math.abs(x + 0.5) * 1.6) + 0.03 * Math.sin(x * 19), 0.55); v = hill(v, -0.28 + 0.26 * Math.max(0, 1 - Math.abs(x - 0.75) * 1.5) + 0.025 * Math.sin(x * 23 + 1), 0.4); v = hill(v, -0.55 + 0.08 * Math.sin(x * 3), 0.24); return hill(v, -0.78 + 0.07 * Math.sin(x * 4 + 2) + 0.05 * Math.abs(Math.sin(x * 22)), 0.08);
          case 2: v = stars(sky(0.34, 0.08), 8); v = lay(v, Math.hypot(x - 0.9, y - 0.62) - 0.2, 0.95); v = pic(v, 'Whale', 0.72, -0.05, 0.08, 0.62, 0.34, 0.15); v = pic(v, 'Star', 0.12, -0.34, 0.72, 0.95, 0, undefined, 12); v = pic(v, 'Cloud', 0.34, -0.85, -0.68, 0.8, 0.2); v = pic(v, 'Cloud', 0.42, 0.1, -0.86, 0.85, 0.2); return pic(v, 'Cloud', 0.34, 0.92, -0.66, 0.78, 0.2);
          case 3: v = sky(0.95, 0.68); v = pic(v, 'Cloud', 0.24, -0.86, 0.62, 1, 0.1); v = pic(v, 'Cloud', 0.2, 0.9, 0.42, 1, 0.1); v = hill(v, -0.2 + 0.1 * Math.sin(x * 2.2 + 1), 0.52); v = lay(v, E(0, -0.58, 0.4, 0.42)(x, y), 0.72, 0.3); v = pic(v, 'Bunny', 0.62, 0, 0.1, 0.76, 0.34, 0.12); v = hill(v, -0.72 + 0.05 * Math.sin(x * 5) + 0.05 * Math.abs(Math.sin(x * 26)), 0.26); for (i = 0; i < 7; i++) v = pic(v, 'Flower', 0.11, -1.14 + i * 0.38, -0.76 + 0.09 * (i % 2), 0.92, 0.2, 0.3); return v;
          case 4: v = sky(0.72, 0.42); for (i = 0; i < 6; i++) v = pic(v, 'Christmas tree', 0.42 + 0.1 * (i % 2), -1.2 + i * 0.48, -0.02 + 0.1 * (i % 2), 0.3, 0.1); v = hill(v, -0.42 + 0.06 * Math.sin(x * 3), 0.92); v = pic(v, 'Fox', 0.52, 0, -0.2, 0.44, 0.3, 0.06); v = lay(v, sym2(blob2([[0.12, -0.52], [0.4, -0.18], [0.1, -0.3]], 0.02))(x, y), 0.88, 0.05); for (i = 0; i < 26; i++) v = lay(v, Math.hypot(x - (hash2(i, 1, 4) * 2.6 - 1.3), y - (hash2(i, 2, 4) * 2 - 1)) - 0.022, 1); return v;
          case 5: v = 0.94 - 0.2 * (y + 1); v = pic(v, 'Cloud', 0.3, 0.1, -0.6, 1, 0.1); v = pic(v, 'Cloud', 0.24, 1.02, 0.66, 1, 0.1); [[-0.62, 0.22, 0.46, 0.3], [0.6, 0.02, 0.36, 0.5], [0.04, 0.62, 0.24, 0.4]].forEach(function (b) { var X = (x - b[0]) / b[2], Y = (y - b[1]) / b[2], e = smin(Math.hypot(X, Y) - 1, blob2([[-0.72, -0.6], [0.72, -0.6], [0.2, -1.35], [-0.2, -1.35]], 0.05)(X, Y), 0.1) * b[2]; v = lay(v, e, b[3] + 0.34 * (Math.floor((X / Math.sqrt(Math.max(0.05, 1.2 - Y * Y * 0.55)) + 1) * 2.5) & 1), 0.12, 0.15); v = lay(v, at2(box2(0.2, 0.16, 0.05), 0, -1.72)(X, Y) * b[2], 0.14); v = lay(v, sym2(S2(0.18, -1.3, 0.18, -1.6, 0.02))(X, Y) * b[2], 0.14); }); return v;
          case 6: v = stars(sky(0.3, 0.07), 12); v = lay(v, cut2(D(-0.8, 0.6, 0.2), D(-0.7, 0.66, 0.17))(x, y), 0.95); v = hill(v, -0.5 + 0.08 * Math.sin(x * 2.4), 0.6); v = pic(v, 'Christmas tree', 0.5, -0.9, -0.22, 0.16, 0.08); v = pic(v, 'Christmas tree', 0.42, 0.95, -0.3, 0.16, 0.08); v = pic(v, 'House', 0.62, 0.04, -0.14, 0.26, 0.05); v = lay(v, at2(box2(0.1, 0.17, 0.09), 0.04, -0.5)(x, y), 0.95); v = lay(v, at2(sym2(at2(box2(0.09, 0.09, 0.02), 0.235, -0.33)), 0.04, 0)(x, y), 1); v = lay(v, at2(heart2(0.1), 0.04, 0.08)(x, y), 1); for (i = 0; i < 3; i++) v = lay(v, Math.hypot(x - 0.34 - i * 0.05, y - 0.5 - i * 0.14) - 0.06 - i * 0.02, 0.5, 0.2); return v;
          case 7: v = 0.98 - 0.3 * (y + 1); v = lay(v, Math.hypot(x - 0.55, y + 0.05) - 0.4, 1); v = hill(v, -0.3 + 0.36 * Math.max(0, 1 - Math.abs(x - 0.95) * 2.4), 0.5); v = hill(v, -0.5 + 0.05 * Math.sin(x * 4), 0.38); v = pic(v, 'Dinosaur', 0.66, -0.2, 0.06, 0.22, 0.26, 0.78); v = hill(v, -0.66 + 0.06 * Math.sin(x * 3 + 1), 0.14); return v;
          case 8: v = stars(sky(0.42, 0.16), 21); v = lay(v, Math.hypot(x - 0.62, y - 0.42) - 0.4, 0.95, 0.06); v = lay(v, or2(S2(-1.5, -0.62, 1.5, -0.5, 0.075, 0.05), S2(0.7, -0.52, 1.1, -0.2, 0.04, 0.025), S2(-0.9, -0.6, -1.2, -0.3, 0.04, 0.025))(x, y), 0.1); v = pic(v, 'Leaf', 0.16, 1.14, -0.08, 0.2, 0.1, undefined, -30); v = pic(v, 'Leaf', 0.16, -1.2, -0.16, 0.2, 0.1, undefined, 30); return pic(v, 'Owl', 0.64, -0.16, 0, 0.6, 0.36, 0.08);
          case 9: v = sky(0.34, 0.92); v += 0.08 * Math.sin(x * 5 + y * 3) * smooth(-0.2, 1, y); v = pic(v, 'Fish', 0.44, -0.4, 0.22, 0.5, 0.36, 0.1); v = pic(v, 'Fish', 0.3, 0.66, -0.1, 0.72, 0.3, 0.12); v = pic(v, 'Fish', 0.2, 0.5, 0.6, 0.45, 0.2, 0.1); for (i = 0; i < 9; i++) { d = 0.04 + 0.03 * hash2(i, 3, 2); v = lay(v, Math.abs(Math.hypot(x + 0.95 - 0.06 * (i % 3), y - i * 0.2 + 0.7) - d) - 0.012, 1); } v = hill(v, -0.74 + 0.05 * Math.sin(x * 4), 0.2); for (i = 0; i < 6; i++) { t = -1.1 + i * 0.44; v = lay(v, S2(t, -0.95, t + 0.07 * Math.sin(y * 9 + i), -0.55 + 0.16 * (i % 2), 0.055, 0.03)(x, y), 0.12); } return v;
          case 10: v = 0.14 + 0.1 * Math.sin(x * 2) * Math.sin(y * 2); v = glow(v, 0, 0, 0.5, 0.3); v = lay(v, at2(heart2(0.66), 0, 0)(x, y), 0.72, 0.5, 0.4); [[-0.95, 0.5, 0.17], [0.96, 0.44, 0.2], [-0.98, -0.42, 0.2], [0.9, -0.52, 0.15], [-0.62, 0.82, 0.09], [0.6, 0.84, 0.1], [0.56, -0.82, 0.09], [-0.58, -0.8, 0.11]].forEach(function (c, i) { v = lay(v, at2(heart2(c[2]), c[0], c[1], i % 2 ? 14 : -14)(x, y), 0.72, 0.4, 0.12); }); return v;
          case 11: v = 0.95 - 0.12 * (y + 1); v = pic(v, 'Butterfly', 0.42, -0.45, 0.3, 0.46, 0.34, 0.08, 16); v = pic(v, 'Butterfly', 0.3, 0.6, 0.48, 0.5, 0.3, 0.1, -20); v = hill(v, -0.62 + 0.05 * Math.sin(x * 4), 0.5); for (i = 0; i < 6; i++) { t = -1.08 + i * 0.43; d = -0.38 + 0.2 * (i % 2) - (i === 3 ? 0.06 : 0); v = lay(v, S2(t, -1, t, d, 0.022)(x, y), 0.26); v = pic(v, 'Leaf', 0.13, t + 0.09, d - 0.34, 0.26, 0.1, undefined, -50); v = pic(v, 'Flower', 0.21, t, d, 0.62, 0.3, 0.16, i * 20); } return v;
          case 12: v = stars(sky(0.05, 0.14), 31); v = lay(v, Math.hypot(x + 0.86, y - 0.5) - 0.3, 0.6, 0.34); v = lay(v, line2(E(-0.86, 0.5, 0.52, 0.12, 18), 0.022)(x, y), 0.82); v = lay(v, at2(blob2([[-0.13, 0], [0.13, 0], [0, -0.62]], 0.05), 0.08, -0.46, -20)(x, y), 1); v = pic(v, 'Rocket', 0.62, 0.24, 0.02, 0.62, 0.36, 0.1, -20); v = lay(v, Math.hypot(x - 0.95, y + 1) - 0.52, 0.72, 0.3); [[0.8, -0.72, 0.08], [1.1, -0.7, 0.06], [0.94, -0.9, 0.07]].forEach(function (c) { v = lay(v, Math.hypot(x - c[0], y - c[1]) - c[2], 0.5, -0.1, 0.06); }); return v;
          case 13: v = sky(0.6, 0.3); for (i = 0; i < 40; i++) v = lay(v, Math.hypot(x - (hash2(i, 1, 9) * 2.6 - 1.3), y - (hash2(i, 2, 9) * 2 - 1)) - 0.015 - 0.015 * hash2(i, 3, 9), 0.95); v = pic(v, 'Christmas tree', 0.6, -0.86, -0.02, 0.18, 0.08, 0.6); v = pic(v, 'Christmas tree', 0.46, 0.92, -0.14, 0.2, 0.08, 0.6); v = hill(v, -0.52 + 0.05 * Math.sin(x * 3), 0.9); return lay(pic(v, 'Snowman', 0.74, 0.04, 0, 0.82, 0.3, 0.12), at2(or2(at2(box2(0.4, 0.07, 0.05), 0, 0.62), at2(box2(0.25, 0.2, 0.05), 0, 0.8)), 0.04, 0, 0, 0.74)(x, y), 0.16);
          case 14: v = sky(0.88, 0.6); v = glow(v, 0, 0.1, 0.5, 0.12); v = hill(v, -0.36 + 0.08 * Math.sin(x * 2.6), 0.5); v = pic(v, 'Mushroom', 0.44, -0.84, -0.4, 0.36, 0.2, 0.86); v = lay(v, at2(blob2([[-0.24, 0], [0.24, 0], [0.3, -0.78], [-0.3, -0.78]], 0.12), 0.14, -0.02, 0, 0.8)(x, y), 0.8, 0.12); v = lay(v, at2(cut2(E(0, 0.06, 0.95, 0.82), function (a, b) { return b + 0.04; }), 0.14, -0.02, 0, 0.8)(x, y), 0.28, 0.24); v = lay(v, at2(or2(D(-0.42, 0.34, 0.15), D(0.18, 0.56, 0.13), D(0.56, 0.22, 0.12), D(0, 0.2, 0.09)), 0.14, -0.02, 0, 0.8)(x, y), 0.95, 0.05); v = lay(v, at2(box2(0.1, 0.17, 0.09), 0.14, -0.52)(x, y), 0.18); return hill(v, -0.72 + 0.04 * Math.sin(x * 5) + 0.05 * Math.abs(Math.sin(x * 24)), 0.2);
        }
        return y > -0.2 ? Math.min(7, Math.floor((x + 1.334) / 2.667 * 8)) / 7 : (x + 1.333) / 2.667;
      }
      function levelsOf(lum) { // the darkest and brightest 1 % are left out
        var h = new Float64Array(256), n = lum.length, i, a = 0, lo = 0, hi = 1; for (i = 0; i < n; i++) h[clamp(Math.floor(lum[i] * 255.99), 0, 255)]++;
        for (i = 0; i < 256; i++) { a += h[i]; if (a >= n * 0.01) { lo = i / 255; break; } } for (a = 0, i = 255; i >= 0; i--) { a += h[i]; if (a >= n * 0.01) { hi = i / 255; break; } }
        return hi - lo < 0.08 ? [0, 1] : [lo, hi];
      }
      var painted = {}, own1 = { key: '' };
      function picked(p) { // { w, h, lum, lo, hi }
        var q = unpackPicture(p.pic), k = Math.round(p.sample), lum, i, l;
        if (q) { if (own1.key !== p.pic) { lum = new Float32Array(q.v.length); for (i = 0; i < lum.length; i++) lum[i] = q.v[i] / 255; l = levelsOf(lum); own1 = { key: p.pic, w: q.w, h: q.h, lum: lum, lo: l[0], hi: l[1] }; } return own1; }
        if (!painted[k]) { var w = 280, h = 210; lum = new Float32Array(w * h); for (i = 0; i < lum.length; i++) lum[i] = clamp(sceneAt(k, ((i % w) + 0.5 - w / 2) / (h / 2), (h / 2 - Math.floor(i / w) - 0.5) / (h / 2)), 0, 1); l = levelsOf(lum); painted[k] = { w: w, h: h, lum: lum, lo: l[0], hi: l[1] }; }
        return painted[k];
      }
      function heartF(X, Y) { var a = X * X + Y * Y - 1; return a * a * a - X * X * Y * Y * Y; }
      function bilinear(src, x, y) {
        var w = src.w, h = src.h;
        x = clamp(x, 0, w - 1); y = clamp(y, 0, h - 1);
        var x0 = Math.floor(x), y0 = Math.floor(y), x1 = Math.min(w - 1, x0 + 1), y1 = Math.min(h - 1, y0 + 1), fx = x - x0, fy = y - y0, L = src.lum;
        var a = L[y0 * w + x0] * (1 - fx) + L[y0 * w + x1] * fx, b = L[y1 * w + x0] * (1 - fx) + L[y1 * w + x1] * fx;
        return a * (1 - fy) + b * fy;
      }
      function makeSampler(src, rotQ, mirror, zoom, panX, panY, A) {
        var rw = (rotQ % 2) ? src.h : src.w, rh = (rotQ % 2) ? src.w : src.h, cw, ch;
        if (rw / rh > A) { ch = rh; cw = rh * A; } else { cw = rw; ch = rw / A; }
        cw /= zoom; ch /= zoom;
        var cx = rw / 2 + panX * (rw - cw) / 2, cy = rh / 2 - panY * (rh - ch) / 2;
        return function (a, b) {
          if (mirror) a = 1 - a;
          var rx = cx - cw / 2 + a * cw, ry = cy - ch / 2 + (1 - b) * ch, sx, sy;
          if (rotQ === 0) { sx = rx; sy = ry; }
          else if (rotQ === 1) { sx = ry; sy = src.h - rx; }
          else if (rotQ === 2) { sx = src.w - rx; sy = src.h - ry; }
          else { sx = src.w - ry; sy = rx; }
          return bilinear(src, sx - 0.5, sy - 0.5);
        };
      }
      function boxBlur(L, nc, ny, r) {
        var tmp = new Float32Array(L.length), i, j, k, s, cnt;
        for (i = 0; i < nc; i++) for (j = 0; j < ny; j++) {
          s = 0; cnt = 0;
          for (k = -r; k <= r; k++) { var jj = j + k; if (jj >= 0 && jj < ny) { s += L[i * ny + jj]; cnt++; } }
          tmp[i * ny + j] = s / cnt;
        }
        for (i = 0; i < nc; i++) for (j = 0; j < ny; j++) {
          s = 0; cnt = 0;
          for (k = -r; k <= r; k++) { var ii = i + k; if (ii >= 0 && ii < nc) { s += tmp[ii * ny + j]; cnt++; } }
          L[i * ny + j] = s / cnt;
        }
      }

      // Window outlines (signed distance in mm, negative inside) around the window centre
      var heartBox = (function () {
        var x0 = 9, x1 = -9, y0 = 9, y1 = -9, xi, yi;
        for (yi = -200; yi <= 200; yi += 2) for (xi = -200; xi <= 200; xi += 2) {
          if (heartF(xi / 100, yi / 100) < 0) { x0 = Math.min(x0, xi / 100); x1 = Math.max(x1, xi / 100); y0 = Math.min(y0, yi / 100); y1 = Math.max(y1, yi / 100); }
        }
        return { x0: x0, x1: x1, y0: y0, y1: y1 };
      })();
      function outlineSD(shape, px, py, hw, hh) {
        var qx, qy, r;
        if (shape === 1) {
          r = Math.min(hw, hh) * 0.2; qx = Math.abs(px) - (hw - r); qy = Math.abs(py) - (hh - r);
          return Math.sqrt(Math.pow(Math.max(qx, 0), 2) + Math.pow(Math.max(qy, 0), 2)) + Math.min(Math.max(qx, qy), 0) - r;
        }
        if (shape === 2) {
          return (Math.sqrt((px / hw) * (px / hw) + (py / hh) * (py / hh)) - 1) * Math.min(hw, hh);
        }
        if (shape === 3) {
          var bw = heartBox.x1 - heartBox.x0, bh = heartBox.y1 - heartBox.y0, s = Math.min(2 * hw / bw, 2 * hh / bh);
          var X = px / s + (heartBox.x0 + heartBox.x1) / 2, Y = py / s + (heartBox.y0 + heartBox.y1) / 2, f = heartF(X, Y), e = 0.01;
          var gx = (heartF(X + e, Y) - heartF(X - e, Y)) / (2 * e), gy = (heartF(X, Y + e) - heartF(X, Y - e)) / (2 * e);
          return clamp(f / (Math.sqrt(gx * gx + gy * gy) + 1e-6), -3, 3) * s;
        }
        if (shape === 4) {
          var yb = py + hh, yc = 2 * hh - hw;
          if (yb <= yc) return Math.max(Math.abs(px) - hw, -yb);
          return Math.sqrt(px * px + (yb - yc) * (yb - yc)) - hw;
        }
        return Math.max(Math.abs(px) - hw, Math.abs(py) - hh);
      }

      function volumeOf(a) {
        var v = 0, i;
        for (i = 0; i < a.length; i += 9) {
          v += a[i] * (a[i + 4] * a[i + 8] - a[i + 5] * a[i + 7]) - a[i + 1] * (a[i + 3] * a[i + 8] - a[i + 5] * a[i + 6]) + a[i + 2] * (a[i + 3] * a[i + 7] - a[i + 4] * a[i + 6]);
        }
        return v / 6;
      }
      function facingOut(a) {
        if (volumeOf(a) >= 0) return a;
        var i, t;
        for (i = 0; i < a.length; i += 9) {
          t = a[i + 3]; a[i + 3] = a[i + 6]; a[i + 6] = t;
          t = a[i + 4]; a[i + 4] = a[i + 7]; a[i + 7] = t;
          t = a[i + 5]; a[i + 5] = a[i + 8]; a[i + 8] = t;
        }
        return a;
      }
      function buildLitho(p, draft) {
        var M = new Model(), PI = Math.PI, DEG = PI / 180;
        var form = Math.round(p.form), layout = form === 0 ? Math.round(p.layout) : 0;
        var lying = form === 0 && layout >= 2, leaning = form === 0 && layout === 1, hanging = form === 0 && layout === 3;
        var H = p.height, tmin = p.minT, tmax = Math.max(p.maxT, p.minT + 0.4), frameT = tmax;
        var nF = 1, faceLen = p.width, closed = false, alpha = p.curve * DEG;
        if (form === 2) { nF = Math.round(p.repeat); faceLen = PI * p.diameter / nF; closed = true; }
        else if (form === 3) { nF = Math.round(p.sides); closed = true; }
        var pitch = Math.max(draft ? 1.5 : p.detail, Math.sqrt(nF * faceLen * H / 40000));
        var perFace = Math.max(2, Math.ceil(faceLen / pitch));
        var nc = closed ? nF * perFace : perFace + 1;
        var ny = Math.max(3, Math.ceil(H / pitch) + 1), dy = H / (ny - 1);

        // plan curve: one entry per column
        var cu = new Float32Array(nc), cx = new Float32Array(nc), cz = new Float32Array(nc), cnx = new Float32Array(nc), cnz = new Float32Array(nc), cm = new Float32Array(nc);
        var i, j, k, m, phi;
        var R = 0, apothem = 0, Rv = 0, halfTurn = PI / nF;
        if (form === 1) R = faceLen / alpha;
        if (form === 2) R = p.diameter / 2;
        if (form === 3) { apothem = faceLen / (2 * Math.tan(halfTurn)); Rv = apothem / Math.cos(halfTurn); }
        for (i = 0; i < nc; i++) {
          cm[i] = 1;
          if (closed) { k = Math.floor(i / perFace); m = i % perFace; } else { k = 0; m = i; }
          cu[i] = m / perFace * faceLen;
          if (form === 0) { cx[i] = cu[i] - faceLen / 2; cz[i] = 0; cnx[i] = 0; cnz[i] = 1; }
          else if (form === 1) {
            phi = (cu[i] / faceLen - 0.5) * alpha;
            cx[i] = R * Math.sin(phi); cz[i] = R * Math.cos(phi) - R; cnx[i] = Math.sin(phi); cnz[i] = Math.cos(phi);
          } else if (form === 2) {
            phi = -PI / nF + TAU * i / nc;
            cx[i] = R * Math.sin(phi); cz[i] = R * Math.cos(phi); cnx[i] = Math.sin(phi); cnz[i] = Math.cos(phi);
          } else {
            var t0 = -halfTurn + TAU * k / nF, t1 = t0 + TAU / nF, tt = m / perFace;
            var ax = Rv * Math.sin(t0), az = Rv * Math.cos(t0), bx = Rv * Math.sin(t1), bz = Rv * Math.cos(t1);
            cx[i] = ax + (bx - ax) * tt; cz[i] = az + (bz - az) * tt;
            if (m === 0) { cnx[i] = Math.sin(t0); cnz[i] = Math.cos(t0); cm[i] = 1 / Math.cos(halfTurn); }
            else { cnx[i] = Math.sin(t0 + halfTurn); cnz[i] = Math.cos(t0 + halfTurn); }
          }
        }

        // window (the picture area) on each face
        var f = p.frame;
        var fs = form === 3 ? Math.max(f, 1.2) : f, fb = f, ft = hanging ? Math.max(f, 7) : form === 0 && Math.round(p.top) ? Math.max(f, 4.5) : f;
        fs = Math.min(fs, (faceLen - 10) / 2); fb = Math.min(fb, (H - 10) / 2); ft = Math.min(ft, H - fb - 10);
        var wx0 = fs, wx1 = faceLen - fs, wy0 = fb, wy1 = H - ft, ww = wx1 - wx0, wh = wy1 - wy0;
        var wcx = (wx0 + wx1) / 2, wcy = (wy0 + wy1) / 2, hw = ww / 2, hh = wh / 2, shape = Math.round(p.outline);

        // picture -> grey grid
        var src = picked(p);
        var sampler = makeSampler(src, Math.round(p.rotate), Math.round(p.mirror) === 1, p.zoom / 100, p.panX / 100, p.panY / 100, ww / wh);
        var L = new Float32Array(nc * ny), T = new Float32Array(nc * ny);
        for (i = 0; i < nc; i++) for (j = 0; j < ny; j++) {
          L[i * ny + j] = sampler(clamp((cu[i] - wx0) / ww, 0, 1), clamp((j * dy - wy0) / wh, 0, 1));
        }
        var rpx = Math.round(p.smooth / pitch);
        if (rpx > 0) boxBlur(L, nc, ny, Math.min(rpx, 8));
        var lo = Math.round(p.levels) === 0 ? src.lo : 0, hi = Math.round(p.levels) === 0 ? src.hi : 1, inv = Math.round(p.invert) === 1;
        for (i = 0; i < nc; i++) for (j = 0; j < ny; j++) {
          var b = clamp((L[i * ny + j] - lo) / (hi - lo), 0, 1);
          b = clamp(b + p.bright / 100, 0, 1);
          if (inv) b = 1 - b;
          var picT = tmin + (tmax - tmin) * Math.pow(1 - b, p.gamma);
          var sd = outlineSD(shape, cu[i] - wcx, j * dy - wcy, hw, hh) - 0.5 * pitch;
          var mk = clamp(0.5 - sd / pitch, 0, 1);
          T[i * ny + j] = frameT + (picT - frameT) * mk;
        }
        // support-free: the relief may grow going up by at most about 42 degrees
        var leanDeg = leaning ? p.lean : 0;
        if (!lying && Math.round(p.steep) === 0) {
          var slope = Math.tan(42 * DEG);
          // the frame along the top starts its slope a little early, so that it is at full thickness where the topper stands on it
          for (i = 0; i < nc; i++) for (j = 0; j < ny; j++) T[i * ny + j] = Math.max(T[i * ny + j], Math.min(frameT, frameT - slope * (H - ft - j * dy)));
          for (i = 0; i < nc; i++) for (j = 1; j < ny; j++) {
            var lim = T[i * ny + j - 1] + slope * dy;
            if (T[i * ny + j] > lim) T[i * ny + j] = lim;
          }
        }

        // vertices: smooth side (called front below) and relief side (called back below)
        var NV = 2 * nc * ny, V = new Float32Array(NV * 3);
        for (i = 0; i < nc; i++) for (j = 0; j < ny; j++) {
          var fi = (i * ny + j) * 3, bi = (nc * ny + i * ny + j) * 3, tt2 = T[i * ny + j] * cm[i];
          V[fi] = cx[i]; V[fi + 1] = j * dy; V[fi + 2] = cz[i];
          V[bi] = cx[i] + cnx[i] * tt2; V[bi + 1] = j * dy; V[bi + 2] = cz[i] + cnz[i] * tt2;
        }

        // placement: lean (shear), lie down, or lift onto the base
        var baseT = 0;
        if (!lying) baseT = form === 0 || form === 1 ? Math.max(p.baseT, 1.5) : p.baseT;
        var tanL = Math.tan(leanDeg * DEG);
        function place(x, y, z) {
          if (lying) return [x, y, z]; // drawn upright, laid down for the print below
          if (leaning) z -= y * tanL;
          return [x, y + baseT, z];
        }
        for (i = 0; i < NV; i++) {
          var pp = place(V[i * 3], V[i * 3 + 1], V[i * 3 + 2]);
          V[i * 3] = pp[0]; V[i * 3 + 1] = pp[1]; V[i * 3 + 2] = pp[2];
        }

        var out = [];
        function tri(a, b, c) {
          out.push(V[a * 3], V[a * 3 + 1], V[a * 3 + 2], V[b * 3], V[b * 3 + 1], V[b * 3 + 2], V[c * 3], V[c * 3 + 1], V[c * 3 + 2]);
        }
        function quad(a, b, c, d) { tri(a, b, c); tri(a, c, d); }
        function F(i2, j2) { return i2 * ny + j2; }
        function B(i2, j2) { return nc * ny + i2 * ny + j2; }
        var iEnd = closed ? nc : nc - 1;
        // front
        if (form === 1) {
          for (i = 0; i < iEnd; i++) for (j = 0; j < ny - 1; j++) quad(F(i, j), F(i + 1, j), F(i + 1, j + 1), F(i, j + 1));
        } else if (closed) {
          for (i = 0; i < nc; i++) { var i1 = (i + 1) % nc; quad(F(i, 0), F(i1, 0), F(i1, ny - 1), F(i, ny - 1)); }
        } else {
          // flat smooth side: long strips between the two side columns (few triangles), fanned at the bottom and top rows
          var ytop = ny - 1;
          for (i = 0; i < nc - 1; i++) tri(F(i, 0), F(i + 1, 0), F(0, 1));
          tri(F(nc - 1, 0), F(nc - 1, 1), F(0, 1));
          for (j = 1; j < ytop - 1; j++) quad(F(0, j), F(nc - 1, j), F(nc - 1, j + 1), F(0, j + 1));
          tri(F(0, ytop - 1), F(nc - 1, ytop - 1), F(nc - 1, ytop));
          for (i = nc - 1; i > 0; i--) tri(F(0, ytop - 1), F(i, ytop), F(i - 1, ytop));
        }
        // back
        for (i = 0; i < iEnd; i++) {
          var i2 = (i + 1) % nc;
          for (j = 0; j < ny - 1; j++) quad(B(i, j), B(i, j + 1), B(i2, j + 1), B(i2, j));
        }
        // bottom and top walls
        for (i = 0; i < iEnd; i++) {
          var i3 = (i + 1) % nc;
          quad(F(i, 0), B(i, 0), B(i3, 0), F(i3, 0));
          quad(F(i, ny - 1), F(i3, ny - 1), B(i3, ny - 1), B(i, ny - 1));
        }
        // side walls (open forms only)
        if (!closed) {
          for (j = 0; j < ny - 1; j++) {
            quad(F(0, j), F(0, j + 1), B(0, j + 1), B(0, j));
            quad(F(nc - 1, j), B(nc - 1, j), B(nc - 1, j + 1), F(nc - 1, j + 1));
          }
        }
        var cream = tint(p.cPanel, C.snow), wood = tint(p.cBase, C.oak), deco = tint(p.cTrim, C.blush), lower = lying ? 0 : baseT;
        M.add('panel', 'panel', cream, new Float32Array(facingOut(out)));
        function onPanel(shapes, z0, z1, draft1) { return bend(upright(prism(shapes, z0, z1, 0, draft1), 0), function (x, y, z) { return place(x, y, z); }); } // drawn on the panel: x from its middle, y from its foot
        var stands = form === 0 && !lying, rise = H;
        if (form === 0) {
          var top = Math.round(p.top), s = Math.min(faceLen * 0.5, 44), topF = null;
          if (top) {
            topF = [null, sym2(blob2([[s * 0.42, -4], [s * 0.98, -4], [s * 0.92, s * 0.5]], 1.4)), sym2(at2(ell2([0, 0], [s * 0.17, s * 0.62]), s * 0.42, s * 0.42, -9)), sym2(at2(disc2(s * 0.36), s * 0.7, s * 0.1)), drawnAs('Crown', s * 0.42, 0, s * 0.27), at2(heart2(s * 0.36), 0, s * 0.3), at2(fat2(star2(5, s * 0.4, s * 0.2), 1), 0, s * 0.3), drawnAs('Moon', s * 0.4, 0, s * 0.36), drawnAs('Cloud', s * 0.5, 0, s * 0.18)][top];
            var kx = faceLen / 2 + 8, shapeT = cutout(function (x, y) { return Math.max(topF(x, y - H), H - 1.5 - y, top < 4 ? Math.abs(x) - faceLen / 2 : -99); }, [-kx, H - 4], [kx, H + s * 1.1 + 4], draft ? 0.7 : 0.35, { tol: 0.03, exact: true, prop: lying ? 0 : 1 });
            var t0 = Math.min(1.2, frameT * 0.3);
            M.add('topper', 'panel', deco, onPanel(shapeT, 0.12, frameT - 0.12));
            if (top < 4) { var inside = [0, 0.5, 0.5, 0.52][top], cy = [0, s * 0.08, s * 0.42, s * 0.12][top]; M.add('topper_in', 'panel', cream, onPanel(cutout(function (x, y) { return top === 1 ? topF(x, y - H) + 3.4 : top === 2 ? sym2(at2(ell2([0, 0], [s * 0.085, s * 0.44]), s * 0.42, s * 0.42, -9))(x, y - H) : sym2(at2(disc2(s * 0.19), s * 0.7, s * 0.12))(x, y - H) + inside * 0 + cy * 0; }, [-kx, H + 0.6], [kx, H + s * 1.1 + 4], 0.35, { tol: 0.03, exact: true, prop: lying ? 0 : 1 }), frameT - 0.4, frameT + 0.6, stands ? 0.5 : 0)); }
            for (rise = H + s * 1.2; rise > H && topF(0, rise - H) > 0; ) rise -= 0.3;
          }
          var trim = Math.round(p.trim), band = Math.min(fs, fb, ft);
          if (trim && band >= 2.5) {
            var r = Math.min(band * 0.3, 3), win = function (x, y) { return outlineSD(shape, x, y - wcy, hw, hh); }, edge = function (x, y) { return Math.max(Math.abs(x) - faceLen / 2, Math.abs(y - H / 2) - H / 2); }, BE = Math.max(faceLen, H) / 2 + 2, hs = [];
            for (k = 0; k < 24; k++) { var a = k / 24 * TAU, q = Math.sin(a); hs.push([-r * 1.25 * q * q * q, r * 1.25 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a) + 1) / 16]); }
            var st5 = []; for (k = 0; k < 10; k++) st5.push([(k % 2 ? 0.55 : 1.25) * r * Math.cos(TAU / 4 + k * TAU / 10), (k % 2 ? 0.55 : 1.25) * r * Math.sin(TAU / 4 + k * TAU / 10)]);
            var list = trim === 1 ? cutout(function (x, y) { var d = win(x, y); return Math.max(Math.abs(d - band * 0.5) - band * 0.24, edge(x, y) + 0.5); }, [-BE, -2], [BE, H + 2], draft ? 0.7 : 0.35, { tol: 0.03, exact: true })
              : alongEdge(function (x, y) { return win(x, y + wcy); }, BE + 12, -band * 0.5, r * (trim === 5 ? 1.9 : 3.4), function (x, y) { return shapeAt(trim === 2 || trim === 5 ? circle(r, 20) : trim === 3 ? hs : st5, x, y + wcy, 0); });
            list = list.filter(function (l) { return l.outer.every(function (q) { return edge(q[0], q[1]) < -0.2; }); });
            if (list.length) M.add('trim', 'panel', deco, onPanel(list, frameT - 0.4, frameT + 0.7, stands ? 0.45 : 0));
          }
        }
        if (!lying && (baseT > 0.05 || !closed)) { // the stand
          var by1 = baseT + 0.6, style = Math.round(p.base), f0, x0, z0 = 0, hole = null, B0 = 0;
          if (form === 0) { var back = 10 + (leaning ? 0.55 * H * tanL : 0), front = tmax + 9; z0 = (front - back) / 2; f0 = box2(faceLen / 2 + 6, (front + back) / 2, 4); B0 = faceLen / 2 + 14 + back; }
          else if (form === 1) { var xa = 1e9, xb = -1e9, za = 1e9, zb = -1e9; for (i = 0; i < nc; i++) { xa = Math.min(xa, cx[i], cx[i] + cnx[i] * tmax); xb = Math.max(xb, cx[i], cx[i] + cnx[i] * tmax); za = Math.min(za, cz[i], cz[i] + cnz[i] * tmax); zb = Math.max(zb, cz[i], cz[i] + cnz[i] * tmax); } z0 = (za + zb) / 2; f0 = box2((xb - xa) / 2 + 7, (zb - za) / 2 + 7, 8); B0 = Math.max(xb - xa, zb - za) / 2 + 20; }
          else if (form === 2) { f0 = disc2(R + tmax + 3.5); hole = Math.max(6, R - 3.5); B0 = R + tmax + 14; }
          else { var poly = []; for (k = 0; k < nF; k++) { var an = -halfTurn + TAU * k / nF; poly.push([(apothem + tmax + 3.5) / Math.cos(halfTurn) * Math.sin(an), -(apothem + tmax + 3.5) / Math.cos(halfTurn) * Math.cos(an)]); } if (area2(poly) < 0) poly.reverse(); f0 = poly2(poly); hole = Math.max(4, apothem - 3.5); B0 = Rv + tmax + 24; }
          x0 = form === 2 || form === 3 ? 0 : (form === 1 ? (xa + xb) / 2 : 0);
          var grow1 = [0, 0, 0, 2.5][style], cs = draft ? 0.7 : 0.4, plan = function (x, y) { return Math.max(f0(x - x0, y + z0) - grow1, hole ? hole - Math.hypot(x, y) : -99); };
          var foot = function (f, a, b, bev) { var e = B0 + 4; return prism(cutout(f, [x0 - e, -z0 - e], [x0 + e, -z0 + e], cs, { tol: 0.03, exact: true }), a, b, bev); };
          M.add('base', 'base', wood, foot(plan, 0, style === 3 ? by1 * 0.55 : by1, 0.4));
          if (style === 3) M.add('base2', 'base', wood, foot(function (x, y) { return Math.max(f0(x - x0, y + z0) + 0.5, hole ? hole + 0.2 - Math.hypot(x, y) : -99); }, 0.2, by1, 0.4));
          if (style === 1 || style === 2) { var rr = style === 1 ? 4.6 : 2.3; M.add('beads', 'base', deco, prism(alongEdge(function (x, y) { return f0(x, y); }, B0 + 4, style === 1 ? 1.2 : 0.4, rr * (style === 1 ? 2.02 : 2.3), function (x, y) { return shapeAt(circle(rr, 24), x + x0, y - z0, 0); }), 0, by1 + (style === 1 ? -0.5 : 1), 0.5)); }
        }
        if (hanging) M.add('loop', 'panel', deco, bend(upright(prism(cutout(function (x, y) { var d = Math.hypot(x, y - rise - 1.6); return Math.max(Math.min(d - 5, Math.max(Math.abs(x) - 4, y - rise, rise - 4 - y)), 2.2 - d); }, [-6, rise - 5], [6, rise + 8], 0.25, { tol: 0.02, exact: true }), 0.06, frameT - 0.06), 0), function (x, y, z) { return place(x, y, z); }));
        M.L.print = {}; if (lying) M.L.print = { panel: [[0, 0, H / 2], -90] };
        M.L.lit = { form: form, R: R, apothem: apothem, n: nF, half: halfTurn, H: H, tan: tanL, by: baseT, lo: tmin, hi: tmax };
        return M;
      }
      // How bright a point of the panel glows with a lamp behind it, worked out from its place: warm white where thin, deep amber where thick.
      function glowColors(pos, off, L) {
        var o = new Float32Array(pos.length);
        for (var i = 0; i < pos.length; i += 3) {
          var x = pos[i] - off[0], y = pos[i + 1] - off[1], z = pos[i + 2] - off[2], t;
          if (L.form === 0) t = z + (y - L.by) * L.tan; else if (L.form === 1) t = Math.hypot(x, z + L.R) - L.R; else if (L.form === 2) t = Math.hypot(x, z) - L.R;
          else { var a = Math.atan2(x, z), k = Math.round(a / (2 * L.half)) * 2 * L.half; t = x * Math.sin(k) + z * Math.cos(k) - L.apothem; }
          var u = clamp((t - L.lo) / (L.hi - L.lo), 0, 1); u = t < L.lo * 0.5 ? 1 : 1 - u; u = u * u * 0.72 + u * 0.28; o[i] = 0.16 + 0.84 * Math.pow(u, 0.6); o[i + 1] = 0.07 + 0.87 * u; o[i + 2] = 0.05 + 0.66 * Math.pow(u, 1.5);
        }
        return o;
      }
//#page
      // -----------------------------------------------------------------------
      // The page: tap to switch the lamp on
      // -----------------------------------------------------------------------
      var lamp = { want: 1, on: 0, was: null };
      function flick() { lamp.want = 1 - lamp.want; Stage.knock(lamp.want ? [880] : [440]); if (lamp.want) Stage.burst(['spark', 'star'], 'panel', 8); return true; }
      function shine(B, t, dt, rig) { // only for show
        var env = Stage.env(), k = lamp.want - lamp.on, busy = Math.abs(k) > 0.004; lamp.on = busy ? lamp.on + clamp(k, -dt * 3, dt * 2) : lamp.want;
        if (!lamp.was) lamp.was = [env.hemi, env.key, env.rim].map(function (l) { return l.intensity; });
        [env.hemi, env.key, env.rim].forEach(function (l, i) { l.intensity = lamp.was[i] * (1 - 0.72 * lamp.on); });
        env.container.classList.toggle('lights-out', lamp.want === 1);
        if (!lamp.want && !busy) { if (Stage.props()) Stage.props().visible = false; return false; }
        var m = env.modelGroup.children.filter(function (c) { return c.name === 'panel'; })[0];
        if (!m) return busy;
        var g = m.geometry, G = showOnly(g.uuid, function (G, T) {
          var c = new T.BufferGeometry(); c.setAttribute('position', g.attributes.position.clone()); c.setIndex(g.index); c.setAttribute('color', new T.BufferAttribute(glowColors(g.attributes.position.array, rig.off, rig.L.lit), 3));
          var q = new T.Mesh(c, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })); G.add(q); G.userData.m = q;
        });
        G.visible = true; G.userData.m.matrixAutoUpdate = false; G.userData.m.matrix.copy(B.panel); G.userData.m.material.opacity = Stage.ease(lamp.on) * (0.97 + 0.03 * Math.sin(t * 3));
        return busy;
      }
      var BASE = { sample: 0, form: 0, layout: 0, outline: 1, trim: 0, top: 1, base: 1, rotate: 0, mirror: 0, zoom: 100, panX: 0, panY: 0, width: 100, height: 78, diameter: 62, repeat: 2, sides: 4, curve: 140, lean: 18, frame: 5, baseT: 3, minT: 0.8, maxT: 3.2, gamma: 1, bright: 0, levels: 0, invert: 0, smooth: 0.4, steep: 0, detail: 0.6, cPanel: -1, cTrim: -1, cBase: -1 };
      function look(label, scene, v) { return { label: label, values: Object.assign({}, BASE, { sample: SCENES.indexOf(scene) }, v) }; }
      function flat0(p) { return p.form === 0; }
      function standing(p) { return !(p.form === 0 && p.layout >= 2); }
      window.MM_GENERATOR = pictureBox(tabletopPage({
        build: buildLitho, code: 'MM-152', category: 'PHOTO // LITHOPHANES', title: 'Lithophane Maker', fileName: 'Lithophane', minFrame: 110, tilt: 10, view: [18, 12], plate: true, table: 1.5, jump: 0.4, openGroups: ['Picture'], hint: 'Tap the picture to switch the lamp off and on', idle: ['swell'], confetti: ['star', 'heart', 'spark'], defaultColor: '#ffffff',
        partNames: { panel: 'Picture', topper: 'Topper', topper_in: 'Inside of the ears', trim: 'Frame decoration', base: 'Stand', base2: 'Upper step', beads: 'Stand decoration', loop: 'Hanging eyelet' }, extra: { sculpt: false, printCheckOptions: { bridgeGap: 0.8, cell: 0.6 } },
        parameters: [
          choice('Picture', 'sample', 'Picture', SCENES), choice('Form', 'form', 'Form', FORMS), choice('Form', 'layout', 'How it stands', LAYOUTS, 0, { showIf: flat0 }), choice('Frame', 'outline', 'Window', WINDOWS, 1), choice('Frame', 'trim', 'Frame', FRAMES, 0, { showIf: flat0 }), choice('Frame', 'top', 'On top', TOPS, 1, { showIf: flat0 }), choice('Frame', 'base', 'Stand', BASES, 1, { showIf: standing }),
          choice('Picture', 'rotate', 'Turn the picture', ['As it is', 'Right', 'Upside down', 'Left']), choice('Picture', 'mirror', 'Direction', ['As it is', 'Mirrored']), choice('Picture', 'invert', 'Light and dark', ['As it is', 'Negative']),
          slider('Picture', 'zoom', 'Zoom in', ' %', 100, 300, 5, 100), slider('Picture', 'panX', 'Move left or right', ' %', -100, 100, 5, 0), slider('Picture', 'panY', 'Move down or up', ' %', -100, 100, 5, 0), slider('Picture', 'bright', 'Brightness', ' %', -50, 50, 5, 0), slider('Picture', 'gamma', 'Middle grays (lighter to darker)', '', 0.6, 2, 0.05, 1), slider('Picture', 'smooth', 'Soften', ' mm', 0, 2, 0.1, 0.4),
          slider('Size', 'width', 'Width (along the curve, or of one side)', ' mm', 40, 220, 1, 100, { showIf: function (p) { return p.form !== 2; } }), slider('Size', 'height', 'Height', ' mm', 30, 200, 1, 78), slider('Size', 'diameter', 'Lamp width', ' mm', 40, 140, 1, 62, { showIf: function (p) { return p.form === 2; } }), slider('Size', 'repeat', 'Pictures around the lamp', '', 1, 4, 1, 2, { showIf: function (p) { return p.form === 2; } }), slider('Size', 'sides', 'Sides of the lantern', '', 3, 8, 1, 4, { showIf: function (p) { return p.form === 3; } }), slider('Size', 'curve', 'Curve', '°', 60, 300, 10, 140, { showIf: function (p) { return p.form === 1; } }), slider('Size', 'lean', 'Lean back', '°', 8, 30, 1, 18, { showIf: function (p) { return p.form === 0 && p.layout === 1; } }), slider('Size', 'frame', 'Frame width', ' mm', 0, 15, 0.5, 5), slider('Size', 'baseT', 'Stand thickness', ' mm', 1.5, 6, 0.5, 3, { showIf: standing }),
          slider('Thickness', 'minT', 'Thinnest (bright parts)', ' mm', 0.6, 1.6, 0.1, 0.8), slider('Thickness', 'maxT', 'Thickest (dark parts)', ' mm', 2, 5, 0.1, 3.2), slider('Thickness', 'detail', 'Detail (smaller is finer and slower)', ' mm', 0.3, 1, 0.05, 0.6), slider('Thickness', 'levels', 'Contrast', '', 0, 1, 1, 0, { format: function (v) { return v < 0.5 ? 'Stretched' : 'As the picture is'; } }), slider('Thickness', 'steep', 'Steep edges', '', 0, 1, 1, 0, { showIf: standing, format: function (v) { return v < 0.5 ? 'No supports' : 'Full detail, may need supports'; } })
        ],
        looks: [
          look('Moon kitty', 'Moon cat', {}), look('Whale lamp', 'Star whale', { form: 2, outline: 0, frame: 3, diameter: 74, height: 84, base: 1, cBase: C.cobalt, cTrim: C.sky }), look('Bunny ears', 'Meadow bunny', { top: 2, trim: 2, frame: 7, cTrim: C.blush, cBase: C.sage }), look('Sunrise frame', 'Mountain sunrise', { layout: 1, width: 130, height: 92, top: 0, outline: 0, trim: 1, frame: 7, base: 3, cTrim: C.oak }),
          look('Heart ornament', 'Glowing hearts', { layout: 3, width: 76, height: 76, outline: 3, top: 0, trim: 3, frame: 6, cTrim: C.poppy }), look('Fox lantern', 'Winter fox', { form: 3, sides: 4, width: 70, height: 84, outline: 4, frame: 5, base: 3, cBase: C.terracotta }), look('Balloon bay', 'Balloons', { form: 1, width: 150, height: 86, curve: 120, outline: 0, base: 2, cTrim: C.honey, cBase: C.sky }), look('Cottage window', 'Night cottage', { width: 84, height: 100, outline: 4, top: 5, trim: 1, cTrim: C.walnut, cBase: C.walnut, base: 3 }),
          look('Dino night light', 'Dino sunset', { top: 4, trim: 4, frame: 7, cTrim: C.honey, cBase: C.fern }), look('Teddy owl', 'Little owl', { top: 3, trim: 0, outline: 2, frame: 6, width: 90, height: 90, cTrim: C.oak, cBase: C.walnut }), look('Reef lamp', 'Fish reef', { form: 2, outline: 0, frame: 3, diameter: 90, repeat: 2, height: 100, base: 2, cBase: C.teal, cTrim: C.honey }), look('Rocket star', 'Rocket', { top: 6, width: 84, height: 100, trim: 4, frame: 7, cTrim: C.honey, cBase: C.navy }),
          look('Butterfly cloud', 'Butterflies', { top: 8, trim: 5, frame: 7, cTrim: C.lilac, cBase: C.plum }), look('Snow globe lamp', 'Snowman', { form: 3, sides: 6, width: 52, height: 76, outline: 1, frame: 4, base: 1, cTrim: C.snow, cBase: C.poppy }), look('Toadstool tag', 'Toadstool', { layout: 3, width: 80, height: 80, outline: 2, top: 7, trim: 2, frame: 6, cTrim: C.poppy }), look('Test strip', 'Gray steps', { layout: 2, width: 80, height: 40, outline: 0, top: 0, frame: 3 })
        ],
        cats: [
          { key: 'sample', label: 'Picture', items: SCENES, view: [0, 0], only: /panel/, with: { frame: 0, outline: 0, width: 100, height: 78 } }, { key: 'form', label: 'Form', items: FORMS, view: [24, 22] }, { key: 'layout', label: 'How it stands', items: LAYOUTS, show: flat0, view: [38, 24], with: { top: 0 } }, { key: 'outline', label: 'Window', items: WINDOWS, view: [0, 6], with: { frame: 7, top: 0, sample: 5 } },
          { key: 'trim', label: 'Frame', items: FRAMES, show: flat0, view: [0, 6], with: { frame: 9, top: 0, sample: 3 } }, { key: 'top', label: 'On top', items: TOPS, show: flat0, view: [0, 6] }, { key: 'base', label: 'Stand', items: BASES, show: standing, view: [24, 34], with: { form: 2, diameter: 80, height: 40, baseT: 5 } }
        ],
        cardColors: function (e, r) { return e.name === 'panel' ? glowColors(e.mesh.position, r.off, r.L.lit) : null; },
        paints: [['Picture (white glows best)', 'cPanel'], ['Topper and decoration', 'cTrim'], ['Stand', 'cBase']], own: function (p, k) { return { cPanel: C.snow, cTrim: C.blush, cBase: C.oak }[k]; },
        react: { sample: ['swell', /panel/, ['star']], form: ['pop', null, ['spark']], top: ['wobble', null, ['heart']], base: ['hop'] },
        tap: flick, tick: shine,
        surprise: function () { var f = Math.random() < 0.6 ? 0 : 1 + Math.floor(Math.random() * 3); return { sample: Math.floor(Math.random() * 15), form: f, layout: Math.random() < 0.7 ? 0 : 1, rotate: 0, mirror: 0, invert: 0, outline: f ? 0 : Math.floor(Math.random() * 5), frame: 6 }; }
      }), { key: 'pic', side: 420, label: 'Your own photo', note: 'Photos with clear light and dark work best. It is read in your browser and never uploaded.',
        read: function (d, w, h) { var v = new Uint8Array(w * h); for (var i = 0; i < v.length; i++) { var a = d[i * 4 + 3] / 255; v[i] = Math.round((0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]) * a + 255 * (1 - a)); } return v; },
        set: function (p, w, h) { var v = { zoom: 100, panX: 0, panY: 0, rotate: 0, mirror: 0 }; if (p.form < 2) v.height = clamp(Math.round(p.width * h / w), 30, 200); return v; } });
