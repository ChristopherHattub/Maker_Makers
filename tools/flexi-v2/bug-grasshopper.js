      // Articulated Grasshopper: a tall face, a neck shield, long veined wings laid along the back, a striped abdomen and big hind legs with high knees.
      var WINGS = ['None', 'Long', 'Short'];
      var LEAF = [[0, 5], [0.1, 2.4], [0.28, 0.9], [0.5, 0.6], [0.74, 1.4], [0.93, 5], [1, 9], [0.92, 13], [0.74, 16.6], [0.5, 18], [0.26, 16.6], [0.08, 11]]; // a wing from root to tip: [along it, mm down from the middle of the back]
      var BUG = {
        legAt: [0, 50, 86, 140], antColor: 'skin', beadColor: 'accent', ringColor: 'skin', band: function (i) { return i === 0 || i === 4 ? 1 : 0; }, tipColor: 'accent', jawColor: 'skin', legPaint: { hip: 'accent', foot: 'accent', toes: 'accent', chevron: 'wing', vein: 'vein', cap: 'accent' },
        body: function (p, ck, tk) {
          var n = Math.round(p.links), w = 57.6, step = 13 * tk, cuts = [12.9, 31, 44.4], i, len = (45 + 13 * Math.max(n - 3, 0)) * tk;
          for (i = 0; i <= n - 1; i++) cuts.push(w + step * i);
          return {
            rows: [[8, 0, 26, 11.6], [12, 0, 30, 14.8], [19, 0, 31.6, 16.2], [27, 0, 30.6, 15.8], [33, 0, 29.4, 14.8], [45, 0, 28.4, 14.8], [54, 0, 27, 14.8]].map(function (r) { return [r[0], r[1], r[2], r[3] * ck]; }).concat([[0.08, 0, 26.2, 14.6], [0.36, 0, 23.4, 13.4], [0.68, 0, 18.4, 10.8], [0.88, 0.4, 13, 7.6], [1, 2, 7, 3]].map(function (r) { return [w + r[0] * len, r[1], r[2] * (0.4 + 0.6 * tk), r[3] * (0.4 + 0.6 * tk)]; })),
            cuts: cuts, legs: [19.6, 36, 48.6], rim: 6, end: w + len * 0.985, round: 1.4
          };
        },
        tint: function (p, k, paint, n) { return paint(k < 4 ? (k % 2 ? 'skin' : 'mark') : ['mark', 'vein', 'skin'][(k - 4) % 3]); },
        head: {
          r: [13.4, 15.6, 12.6], c: [0, 20.6, 0], back: 8, hat: 0.8, eye: [10.4, 22, 1.46], jaw: [3], mouth: 5.6,
          shape: function (L, k, chk) { // a long flat face: cheek plates on each side of the lip
            return any([ell(L.hc, L.hr), ell([0, 10 * k, 1.6 * k], [(11.4 + chk) * k, 10 * k, 11.4 * k])].concat([-1, 1].map(function (s) { return ell([s * 4.8 * k, 8.6 * k, 5.2 * k], [(5 + 0.8 * chk) * k, 6.2 * k, 6.2 * k]); }), [ell([0, 4.8 * k, 7.4 * k], [4 * k, 3.8 * k, 3.8 * k])]), 1.2);
          },
          jaws: function (s, k, z) { return [[s * 6 * k, 3.4 * k, z - 2.6, 1.6 * k], [s * 7 * k, 1.8 * k, z + 0.6 * k, 1.5 * k], [s * 5.6 * k, 1.2 * k, z + 3 * k, 1.1 * k]]; },
          antenna: [[5.2, 34, 3, 2.2], [7, 42, 5, 1.6], [10.4, 49, 6.6, 1.5], [14.8, 55.4, 8, 1.5], [19.8, 62, 9, 1.7]]
        },
        deco: function (o) {
          var p = o.p, L = o.L, k = o.k, w = Math.round(p.wings);
          if (k === 1 && !o.bare && !p.neck) { // the shield round the neck: a yellow rim with green patches in it
            var plate = table2(curve([[8, 40], [8.6, 18], [11.4, 12], [17, 9.8], [22.4, 12], [25.4, 18], [26, 40]]), 42), left = table2(curve([[11.6, 28], [15.6, 29], [18.4, 26.4], [18, 18.4], [16.6, 13.4], [14, 14], [13.4, 20], [11.6, 24]]), 36), right = table2(curve([[19.8, 28.4], [23.6, 28.4], [23.6, 23], [21.6, 21.4], [21, 24.6]]), 36);
            o.coat('seam', 1.2, function (x, y, s) { return plate(s, y); }, 'skin');
            o.coat('shield', 1.55, function (x, y, s) { return right(s, y) < 0 || y > 30 && s > 12.6 && s < 23.4 && Math.abs(x) > 1.4 ? -1 : Math.max(left(s, y), 23 - y); }, 'mark', 0.2);
            o.coat('mark', 1.55, function (x, y, s) { return Math.max(left(s, y), y - 23); }, 'vein', 0.2);
          }
          if (!w || o.back || k < 2) return;
          // one leaf on each side of the back, drawn over all the pieces it passes
          var s0 = L.face[1] + 0.8, len = w === 1 ? Math.min(60, L.body.end - s0 - 12) : 34, leaf = L.leaf = L.leaf || table2(curve(LEAF.map(function (q) { return [q[0] * len, q[1]]; })), len + 4);
          if (L.face[k - 1] > s0 + len - 2) return;
          function on(f) { return function (x, y, s) { var hi = L.hi(s), v = Math.atan2(Math.abs(x) / L.w(s), Math.max(y - 6, 0.01) / (hi - 6)) * (L.w(s) + hi - 6) / 2; return f(s - s0, v); }; }
          o.coat('wing', 1.2, on(leaf), 'vein');
          o.coat('vein', 1.65, on(function (a, v) { // coloured cells between the veins: two long ones along the top, slanted ones below them
            var u = a / len, m = lerp(5.6, 8.6, Math.min(u * 2, 1)), gap = lerp(0.6, 1.3, u), q = (a + Math.abs(v - m) * 1.1) / 6.4;
            var top = Math.max(v - m + gap, Math.min(Math.abs(v - m / 2 - 1.4) - gap, Math.abs(a - 0.55 * len) - 1.2) * -1), low = Math.max(m + gap - v, 0.62 + gap * 0.5 - Math.abs(((q % 1) + 1) % 1 - 0.5) * -6.4 - 3.2);
            return Math.max(leaf(a, v) + 1.1, Math.min(top, low), a - len * 0.94);
          }), 'wing', 0.2);
        },
        leg: function (k, lk) {
          if (k < 3) return { id: 'leg', thigh: 20 * lk, shin: 20 * lk, foot: 14, deco: function (i, add) { if (i === 3) add('band', 0.45, function (x, y, z) { return Math.abs(z - 7.6) - 1.5; }); } };
          var T = 44 * lk, H = 50 * lk, side = table2(curve([[4, 1], [8, -1.6], [20, -1.6], [T - 6, -1], [T - 2, 0], [T - 2, 7.6], [T - 8, 8.2], [T * 0.62, 10], [T * 0.4, 13.4], [T * 0.24, 14.4], [9, 11.6], [5, 8]]), T + 4), inner = table2(curve([[8, 3], [12, 1.8], [T * 0.5, 2.2], [T - 11, 4], [T * 0.62, 7.4], [T * 0.4, 10.8], [T * 0.24, 11.8], [10.6, 9]]), T + 4);
          return {
            id: 'hind', thigh: T, shin: H, foot: 16, high: 18,
            thighShape: function (x, y, z) { return smax(side(z, y), Math.abs(x) - lerp(4.6, 3.6, clamp(z / T, 0, 1)), 2.4); },
            shinShape: any([cap([0, 3.8, 5], [0, 3.4, H * 0.4], 3.8, 3), cap([0, 3.4, H * 0.4], [0, 3.6, H - 4], 3, 3.5)].concat([0.36, 0.48, 0.6, 0.72, 0.84].map(function (u) { return cap([0, 5.6, H * u], [0, 8.4, H * u + 2.6], 1.3, 0.6); })), 0.8),
            deco: function (i, add) {
              if (i === 3) add('band', 0.45, function (x, y, z) { return Math.abs(z - 8.4) - 1.6; });
              if (i !== 1) return;
              add('cap', 0.5, function (x, y, z) { return Math.max(Math.hypot(y - 3.8, z - T) - 2.8, 2.9 - Math.abs(x)); });
              add('chevron', 0.5, function (x, y, z) { return Math.max(inner(z, y), 2 - Math.abs(x)); });
              add('vein', 0.85, function (x, y, z) { var d = inner(z, y), c = lerp(7, 3.4, clamp((z - 8) / (T - 18), 0, 1)); return Math.max(d, 2 - Math.abs(x), Math.min(Math.abs(y - c) - 0.4, Math.abs((((z + Math.abs(y - c) * 1.2) / 4.6) % 1 + 1) % 1 - 0.5) * 4.6 - 0.5)); });
            }
          };
        }
      };
