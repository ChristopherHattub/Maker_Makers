      // Holiday kit, used by both solid and flat models (source: tools/holiday/common.js).
      // A 2D outline worked out once on a grid and read back smoothly: makes detailed outlines cheap.
      function baked(g, x0, y0, x1, y1, c) {
        var w = Math.ceil((x1 - x0) / c) + 2, h = Math.ceil((y1 - y0) / c) + 2, v = new Float32Array(w * h), i, j;
        for (j = 0; j < h; j++) for (i = 0; i < w; i++) v[j * w + i] = g(x0 + i * c, y0 + j * c);
        return function (x, y) {
          var a = (x - x0) / c, b = (y - y0) / c, out = 0, u, t;
          if (a < 0) { out += a * a; a = 0; } else if (a > w - 1.001) { u = a - w + 1.001; out += u * u; a = w - 1.001; }
          if (b < 0) { out += b * b; b = 0; } else if (b > h - 1.001) { u = b - h + 1.001; out += u * u; b = h - 1.001; }
          var i = a | 0, j = b | 0, p = j * w + i; a -= i; b -= j;
          t = (v[p] * (1 - a) + v[p + 1] * a) * (1 - b) + (v[p + w] * (1 - a) + v[p + w + 1] * a) * b;
          return out ? Math.max(t, 0) + Math.sqrt(out) * c : t;
        };
      }
      // Smooth curve through points (any number of coordinates), n steps between neighbours.
      function curve(pts, n, closed) {
        var out = [], m = pts.length, last = closed ? m : m - 1;
        function P(i) { return closed ? pts[(i + m) % m] : pts[clamp(i, 0, m - 1)]; }
        for (var i = 0; i < last; i++) for (var s = 0; s < n; s++) {
          var t = s / n, a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2);
          out.push(b.map(function (q, k) { return 0.5 * (2 * q + (c[k] - a[k]) * t + (2 * a[k] - 5 * q + 4 * c[k] - d[k]) * t * t + (3 * q - a[k] - 3 * c[k] + d[k]) * t * t * t); }));
        }
        if (!closed) out.push(pts[m - 1].slice());
        return out;
      }
      function mix(a, b, t) { var o = '#'; for (var i = 1; i < 7; i += 2) o += ('0' + Math.round(lerp(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), t)).toString(16)).slice(-2); return o; } // two colours
      function clover2(n, R) { // n heart-shaped leaves and a stem-free centre
        var h = heart2(R * 0.66), g = function (x, y) {
          var w = TAU / n, a = Math.atan2(x, y), r = Math.sqrt(x * x + y * y);
          a -= Math.round(a / w) * w;
          return Math.min(h(r * Math.sin(a), r * Math.cos(a) - R * 0.6), r - R * 0.2);
        };
        return baked(g, -R * 1.4, -R * 1.4, R * 1.4, R * 1.4, R / 60);
      }
      function cloverStem(R, w) { return any([rod2([0, 0], [R * 0.12, -R * 0.65], w * 0.7, w), rod2([R * 0.12, -R * 0.65], [R * 0.42, -R * 1.12], w, w * 1.2)]); }
      function off2(g, d) { return function (x, y) { return g(x, y) - d; }; }
