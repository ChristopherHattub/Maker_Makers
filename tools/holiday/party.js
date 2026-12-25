      // =======================================================================
      // Holiday kit, party patterns (source: tools/holiday/party.js): stripes, dots and shapes wrapped round anything turned on a wheel.
      // =======================================================================
      var WRAPS = ['Plain', 'Swirl stripes', 'Dots', 'Stars', 'Hearts', 'Zigzag', 'Candy stripes', 'Confetti'];
      // base: the solid; rad(y): its radius; from y0 to y1. o: { n: how many round, up: mm raised, skip(x, y, z): true where nothing goes, fine, floor }
      function wrapOn(F, kind, base, rad, y0, y1, colors, o) {
        o = o || {}; if (!kind) return;
        var up = o.up || 0.75, mid = rad((y0 + y1) / 2), n = o.n || Math.max(5, Math.round(mid * 0.36)), pitch = mid * TAU / n, cols = typeof colors === 'string' ? [colors] : colors;
        function lay(name, g, color, end) { F.add(name, function (x, y, z) { var d = base(x, y, z); return d > 2.2 || d < -2.2 ? Math.max(Math.abs(d) - 1, 1.2) : y > y1 + 2 || y < y0 - 2 ? 3 : Math.max(g(Math.atan2(x, z), y, rad(y)), d - up, -d - 1, y0 - y, y - y1, o.skip ? o.skip(x, y, z) : -9) * 0.86; }, color, { fine: o.fine || 0.46, floor: o.floor }); }
        if (kind === 1) lay('stripes', function (a, y, r) { var u = (a / TAU * n + y / pitch * 0.75 + 40) % 1; return (Math.abs(u - 0.5) - 0.25) * r * TAU / n * 0.8; }, cols[0]);
        if (kind === 6) lay('stripes', function (a, y, r) { var u = (a / TAU * n + 40) % 1; return (Math.abs(u - 0.5) - 0.25) * r * TAU / n; }, cols[0]);
        if (kind === 5) lay('stripes', function (a, y) { var u = Math.abs(((a / TAU * n + 40) % 1) * 2 - 1) * pitch * 0.45, q = pitch * 1.15; return (Math.abs(((y - u + 40 * q) % q) - q / 2) - q * 0.2) * 0.75; }, cols[0]);
        if (kind === 2 || kind === 3 || kind === 4 || kind === 7) {
          var s = pitch * 0.33, one = kind === 2 ? disc2(s * 0.82) : kind === 3 ? baked(star2(5, s * 1.25, s * 0.62), -s * 2, -s * 2, s * 2, s * 2, 0.15) : kind === 4 ? baked(heart2(s * 1.1), -s * 2, -s * 2, s * 2, s * 2, 0.15) : null, bar = box2(s * 0.62, s * 0.22, s * 0.2), row = pitch * (kind === 7 ? 0.62 : 0.86);
          for (var c = 0; c < (kind === 7 ? Math.min(3, cols.length) : 1); c++) (function (c) {
            lay('dots' + (c || ''), function (a, y, r) {
              var j = Math.round((y - y0 - row / 2) / row), v = y - y0 - row / 2 - j * row, w = a / TAU * n + (j & 1) * 0.5, i = Math.round(w), k = r / mid, u = (w - i) * TAU * r / n; if (kind !== 7) return one(u / Math.max(k, 0.45), v / Math.max(k, 0.45)) * Math.max(k, 0.45);
              i = ((i % n) + n) % n; var h = Math.abs(Math.sin(i * 12.9898 + j * 78.233) * 43758.5453) % 1; if (Math.floor(h * 3) !== c || k < 0.35) return 3; var t = h * 40; return bar(u * Math.cos(t) - v * Math.sin(t), u * Math.sin(t) + v * Math.cos(t));
            }, cols[c]);
          })(c);
        }
      }
      var WRAP_NAMES = { stripes: 'Stripes', dots: 'Pattern', dots1: 'Pattern 2', dots2: 'Pattern 3' };
