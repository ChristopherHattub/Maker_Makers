      // =======================================================================
      // Holiday kit, Christmas charms (source: tools/holiday/treats.js): ornaments, sweets and icing to tap onto a tree, a house or a box.
      // Used through stickers.js: 20 mm wide, lying on w = 0, growing towards +w, v up.
      // =======================================================================
      //#sculpts star-puffy snowflake-puffy ginger-man stocking reindeer leaf-holly bow bell
      (function () {
        function wheel(n, turn, k) { return function (u, v) { var a = Math.atan2(v, u) / TAU * n + Math.hypot(u, v) * turn; return (Math.abs(a - Math.round(a)) - k) * 6; }; }
        function pick(f, g, s) { return function (u, v, w) { return Math.max(f(u, v, w), s * g(u, v, w)); }; } // the part of f where g is on this side
        function dome(r, h) { return ell([0, 0, 0], [r, r, h]); }
        function cane(u, v) { // [distance to the cane's middle line, length along it]
          if (v > 4) { var x = u + 0.2, y = v - 4, a = Math.atan2(y, x), r = Math.hypot(x, y); return [Math.abs(r - 3.8), 13.5 + a * 3.8]; }
          var s = Math.hypot(u - 3.6, Math.min(v + 9.4, 0)), t = Math.hypot(u + 4, Math.max(1.8 - v, 0)); return s < t ? [s, v + 9.4] : [t, 13.5 + 12 + 4 - v];
        }
        function canes(k) { return function (u, v, w) { var c = cane(u, v), t = c[1] / 4.4 + (u + v) * 0.05, d = Math.hypot(c[0], w - 0.8) - 2.1; return Math.max(d, k * (Math.abs(t - Math.round(t)) - 0.25) * 4.4 * 0.8); }; }
        var man = blendLater('ginger-man'), mint = function (u, v, w) { return Math.hypot(Math.max(Math.hypot(u, v) - 6.4, 0), w - 0.6) - 2.4; }, swirl = wheel(6, 0.055, 0.25), lolly = put(mint, [0, 2.4, 0.4], 0, 0.86), loop = function (u, v) { var a = Math.atan2(v - 2.4, u) / TAU + Math.hypot(u, v - 2.4) / 4.6; return (Math.abs(a - Math.round(a)) - 0.2) * 4.6; };
        function blendLater(name) { var f; return function (x, y, z) { return (f = f || blend(name))(x, y, z); }; }
        function icing(l, r) { var f = l.map(function (q) { return ball([q[0], q[1], man0(q[0], q[1])], q[2] || r); }); return any(f); }
        function man0() { return 2; }
        function squiggle(x0, y0, x1, y1) { var l = [], i; for (i = 0; i <= 8; i++) { var t = i / 8, s = i % 2 ? 0.7 : -0.7, dx = x1 - x0, dy = y1 - y0, m = Math.hypot(dx, dy); l.push([lerp(x0, x1, t) - dy / m * s, lerp(y0, y1, t) + dx / m * s, 1.9, 0.5]); } return path(l); }
        function wrap(k) { var f = any([ell([0, 0, 1.6], [5, 4.2, 3.6]), both2(function (u, v, w) { u -= 4; return Math.max(Math.hypot(v, (w - 1.2) * 1.3) - 0.9 - u * 0.62, -u, u - 5.4) * 0.85; })]); return function (u, v, w) { var a = (u * 0.8 + v * 0.6) / 3.1; return Math.max(f(u, v, w) + (k < 0 ? 0 : 0.02), k * (Math.abs(a - Math.round(a)) - 0.25) * 3.1); }; }
        function wick(lo, hi) { return function (u, v, w) { var h = (v + 9) / 18, r = 6.6 * (1 - h) + 1.6; return Math.max((Math.hypot(u, (w - 0.4) * 1.5) - r) * 0.8, lo - v, v - hi); }; }
        function leafs() { return any([put(blendLater('leaf-holly'), [0.6, 0.6, 0.9], 78, 0.56), put(blendLater('leaf-holly'), [-0.6, 0.6, 0.9], -78, 0.56)]); }
        var set = {
          bauble: [['#e0a82e', any([put(function (u, v, w) { return Math.max(Math.hypot(u, w) - 2.1, Math.abs(v) - 1.3); }, [0, 7.4, 4]), put(function (u, v, w) { return Math.hypot(Math.hypot(u, v) - 1.3, w) - 0.5; }, [0, 9.3, 4])])], [null, ball([0, 0, 4], 6.8)], ['#ffffff', function (u, v, w) { var a = Math.atan2(u, w - 4) / TAU * 10, z = Math.abs(a - Math.round(a)) * 2; return Math.max(Math.abs(Math.hypot(u, v, w - 4) - 6.8) - 0.45, Math.abs(v - 1.2 + z * 2.6) - 0.6); }]],
          star: [[null, put(blendLater('star-puffy'), [0, 0, 1.4], 0, 0.95)]], flake: [[null, put(blendLater('snowflake-puffy'), [0, 0, 0.9], 0, 0.9)]],
          cane: [['#ffffff', canes(-1)], [null, canes(1)]],
          ginger: [['#b5713a', man], ['#ffffff', any([icing([[-1.3, 6.9], [1.3, 6.9]], 0.62), icing([[-1.5, 5], [-0.6, 4.5], [0.6, 4.5], [1.5, 5]], 0.42), squiggle(-7.4, 3.6, -6.6, 0.6), squiggle(6.6, 0.6, 7.4, 3.6), squiggle(-5.9, -6.2, -3.2, -7.8), squiggle(3.2, -7.8, 5.9, -6.2)])], [null, icing([[0, 1.6], [0, -1]], 0.85)]],
          mint: [['#ffffff', pick(mint, swirl, -1)], [null, pick(mint, swirl, 1)]], gumdrop: [[null, function (u, v, w) { return (Math.hypot(u, v) - 6.2 + Math.max(w, 0) * 0.42 + Math.pow(Math.max(w - 4.6, 0), 2) * 0.5) * 0.8; }], ['#ffffff', function (u, v, w) { var a = Math.atan2(u, v) * 5 + Math.floor(w / 2) * 1.7, r = 6.2 - Math.max(w, 0) * 0.42, k = w / 2 - Math.floor(w / 2) - 0.5; return w < 0.4 || w > 5.6 ? 2 : Math.hypot(Math.hypot(u, v) - r, k * 2, (a / TAU - Math.round(a / TAU)) * TAU / 5 * r) - 0.5; }]],
          jelly: [[null, ell([0, 0, 1], [6.4, 4, 3.4])]], lolly: [['#ffffff', any([cap([0, -9.4, 0.8], [0, -2, 0.8], 1), pick(lolly, loop, -1)])], [null, pick(lolly, loop, 1)]],
          wrapped: [['#ffffff', wrap(-1)], [null, wrap(1)]], corn: [['#fff6e0', wick(3.4, 8.6)], ['#f28c28', wick(-3, 3.45)], ['#ffd23f', wick(-8.6, -2.95)]],
          bear: [[null, any([ell([0, -2.4, 0.8], [4.2, 4.8, 3.4]), ell([0, 4.4, 1], [3.9, 3.6, 3.2]), both2(ball([3, 7.2, 0.8], 1.6)), both2(cap([3, 0.4, 1.6], [4, -1.8, 3], 1.5)), both2(cap([2.4, -5.8, 1], [3.6, -7, 3], 1.9)), ell([0, 3.4, 3.9], [1.6, 1.2, 0.9])], 1)]],
          choc: [['#6b4226', function (u, v, w) { var a = u / 4.6, b = v / 4.6, e = Math.max(Math.abs(a - Math.floor(a) - 0.5), Math.abs(b - Math.floor(b) - 0.5)) * 4.6; return Math.max(Math.max(Math.abs(u) - 6.9, Math.abs(v) - 9.2), w - 2.6 + Math.max(0, e - 1.1) * 0.9) * 0.75; }]],
          sprinkles: [['#ff8fc0', any([cap([-6, 3, 0.4], [-3.6, 4.4, 0.4], 0.95), cap([4, -5, 0.4], [6, -3.4, 0.4], 0.95)])], ['#ffd23f', any([cap([1, 6, 0.4], [3, 4.4, 0.4], 0.95), cap([-5, -4, 0.4], [-3, -5.6, 0.4], 0.95)])], ['#7cc7f5', any([cap([-1, 0, 0.4], [1.2, 1.2, 0.4], 0.95), cap([6, 2.6, 0.4], [7, 5, 0.4], 0.95)])], ['#8fe0c0', any([cap([-7.4, -1, 0.4], [-5.4, -0.4, 0.4], 0.95), cap([0, -4.6, 0.4], [0.6, -7, 0.4], 0.95)])]],
          holly: [['#2f8f4a', leafs()], [null, any([ball([0, 1.4, 2.2], 2), ball([-1.8, -1.2, 2], 2), ball([1.8, -1.2, 2], 2)])]], bow: [[null, put(blendLater('bow'), [0, 1, 0.8], 0, 0.76)]],
          bell: [[null, put(blendLater('bell'), [0, -8, 1], 0, 0.86)], ['#e0a82e', ball([0, -8, 2.4], 2)]], heart: [[null, pillow(heart2(8), 1, 3.4)]],
          button: [[null, function (u, v, w) { var r = Math.hypot(u, v), e = Math.max(r - 6, w - (r > 4.4 ? 2.8 : 2)); return Math.max(e, 1.1 - Math.hypot(Math.abs(u) - 1.7, Math.abs(v) - 1.7)); }]],
          cookie: [['#d9a05a', function (u, v, w) { return (Math.hypot(Math.max(Math.hypot(u, v) - 6.6, 0), w - 0.4) - 1.7) * 0.95; }], ['#5a3420', any([[-3, 2.6], [2.4, 4], [0.4, -0.6], [-3.4, -3.2], [3.8, -2.8]].map(function (q) { return ball([q[0], q[1], 1.9], 1.15); }))]],
          sock: [[null, blendLater('stocking')], ['#ffffff', function (u, v, w) { return Math.max(Math.hypot(Math.max(Math.abs(u) - 3.6, 0), Math.max(Math.abs(v - 9) - 0.8, 0), Math.max(w - 1.6, 0)) - 1.6, -w - 1); }]],
          deer: [['#a86a3c', blendLater('reindeer')], ['#e2263d', ball([0, -3, 5.4], 1.6)], ['#20242e', both2(ball([1.9, 0.9, 4.1], 0.95))]],
          light: [[null, ell([0, -2, 1.8], [3.6, 6, 3.4])], ['#2f6b4a', function (u, v, w) { return Math.max(Math.hypot(u, w - 1.6) - 2.5, Math.abs(v - 4.8) - 1.7); }]],
          snowcap: [['#ffffff', function (u, v, w) { var a = Math.atan2(v, u); return (Math.hypot(u, v, w * 2.2) - 7.4 - 0.9 * Math.sin(a * 5 + 1)) * 0.5; }]]
        };
        Object.keys(set).forEach(function (k) { CHARMS[k] = set[k]; });
      })();
