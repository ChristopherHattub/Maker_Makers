      // Articulated Beetle: a round head under a domed neck shield, one smooth painted shell cut into three slices, short sturdy legs.
      var HORNS = ['None', 'Rhino horn', 'Stag jaws', 'Both'];
      // Patches on one side: [s, mm down from the middle of the back, radius along s, radius down, how wavy]
      function blots(l) {
        var table = null; // drawn once, when it is first asked for
        function draw(u, s) { var d = 99; for (var j = 0; j < l.length; j++) { var q = l[j], a = (s - q[0]) / q[2], b = (u - q[1]) / q[3], r = Math.sqrt(a * a + b * b) - 1, m = Math.min(q[2], q[3]); if ((r - 0.16) * m > d + 1.5) continue; var t = Math.atan2(b, a); d = smin(d, (r - 0.11 * Math.sin(3 * t + j * 2) - 0.05 * Math.sin(5 * t + j)) * m, 1.5); } return d; }
        return function (u, s) { return (table = table || table2(draw, 88))(u, s); };
      }
      var DARK = blots([[17, 13, 5.6, 4.6], [20.6, 20, 4.2, 5.4], [11, 5, 3.4, 4], [31, 12.6, 5.4, 7.4], [36, 6, 7, 4.6], [28.6, 25, 4, 3.6], [39, 25, 6.4, 4.4], [47, 13, 6.4, 5.4], [53, 19, 5, 5.4], [45, 27, 4.4, 3.4], [63, 5, 6, 4.4], [66, 17, 7, 5.4], [59, 26, 4.4, 4], [76, 9, 5, 5]]), LIGHT = blots([[33.6, 10.6, 4.6, 3.8], [49.4, 9.6, 3.6, 3], [65.4, 9.4, 3, 2.6]]);
      var BUG = {
        legAt: [0, 50, 86, 124], antColor: 'mark', headColor: 'mark', jawColor: 'mark', band: function () { return 0; }, legPaint: { hip: 'mark', foot: 'accent' },
        body: function (p, ck, tk) {
          var n = Math.round(p.links), step = n > 4 ? 12.8 : n > 3 ? 13.2 : 15.2 * tk, cuts = [11.9, 30.4], i, tl = Math.max(tk, (step * (n - 1) + 14) / 57); // more slices make a longer shell
          for (i = 1; i < n; i++) cuts.push(30.4 + step * i);
          var q = [[26.6, 0, 33, 23.4], [31, 0, 37.4, 25.8], [40, 0, 40.4, 27.8], [50, 0, 39.6, 28], [60, 0, 34.6, 25.8], [70, 0, 25.4, 20.2], [77, 0, 16.4, 13.4], [81, 1, 10, 8], [83, 3, 6.6, 3.2]];
          return {
            rows: [[6.8, 0, 19, 13], [10, 0, 26, 17.6], [15, 0, 31, 20.6], [21, 0, 32.6, 21.6], [25, 0, 31.4, 20.8]].map(function (r) { return [r[0], r[1], r[2], r[3] * ck]; }).concat(q.map(function (r) { return [25.6 + (r[0] - 25.6) * tl, r[1], r[2] * (0.5 + 0.5 * tk), r[3] * ck * (0.5 + 0.5 * tk)]; })),
            cuts: cuts, legs: [18, cuts[1] + 4.8, cuts[2] + 5], rim: 10.6, end: 25.6 + 56.6 * tl, round: 1.2, box: 2.2
          };
        },
        head: {
          r: [14.4, 13.2, 13], c: [0, 12.8, 1.4], back: 7, hat: 0.84, eye: [9.8, 13.6, 1.26], bump: 1.2, rim: 'pinA', jaw: [4.6], mouth: 5.4,
          rimShape: function (x, y) { return any([ell2([0.2, 0], [5.3, 5.7]), ell2([-3.4, 5], [2.2, 2.6]), ell2([-4.4, -3.6], [1.3, 2])], 1.8)(x, y); },
          shape: function (L, k, chk) { return any([ell(L.hc, L.hr), ell([0, 6 * k, 7 * k], [(8.6 + 1.6 * chk) * k, 5.8 * k, 9 * k]), ell([0, 6.4 * k, 14 * k], [4.6 * k, 2.6 * k, 3 * k])], 4); },
          jaws: function (s, k, z) { return [[s * 5 * k, 3 * k, z - 1.4, 2.2 * k], [s * 6.4 * k, 2 * k, z + 2.4 * k, 1.9 * k], [s * 5 * k, 1.4 * k, z + 5.4 * k, 1.7 * k], [s * 5.4 * k, 1.3 * k, z + 7.6 * k, 1.5 * k]]; },
          antenna: [[5.8, 22.4, 7.4, 2.1], [8.2, 28.4, 9.4, 1.6], [12.2, 34, 11.4, 1.5], [17.4, 38.8, 13.4, 1.5], [23.4, 43.6, 15.4, 1.6]]
        },
        deco: function (o) {
          var p = o.p, L = o.L, B = L.body, k = o.k, shell = k > 1, f1 = L.face[1] + L.g / 2;
          function down(x, y) { return Math.atan2(Math.abs(x), Math.max(y - B.rim + 4, 0.1)) * 18; } // how far from the middle of the back
          if (Math.round(p.marks) === 6 && !o.bare && !(k === 1 && p.neck)) {
            o.coat('mark', 0.4, function (x, y, s) { return Math.max(DARK(down(x, y), s), (shell ? B.rim + 1 : 7) - y); }, 'mark');
            if (shell) o.coat('spot', 0.75, function (x, y, s) { return Math.max(LIGHT(down(x, y), s), B.rim + 2 - y); }, 'pinA', 0.2);
          }
          if (Math.round(p.seam) && shell) o.coat('seam', 1, function (x, y, s) {
            var low = Math.max(Math.abs(y - B.rim - 1.1) - 1.5, f1 + 0.4 - s), front = k === 2 ? Math.max(s - f1 - 0.24 * Math.abs(x) - 3, B.rim - y) : 9;
            return Math.min(Math.max(Math.abs(x) - 1.3, B.rim - y), low, front);
          }, 'accent', 0.3);
        },
        leg: function (k, lk) { var T = 19 * lk, H = 18 * lk; return { id: 'leg', thigh: T, shin: H, foot: 14, thighShape: any([cap([0, 4.4, 6], [0, 4.2, T - 7], 4.9, 4.3), cap([0, 4, 4], [0, 3.9, T - 4], 4, 3.8)], 1), shinShape: any([cap([0, 3.8, 5], [0, 3.7, H / 2], 3.9, 3.4), cap([0, 3.7, H / 2], [0, 4.2, H - 4], 3.4, 4.3)], 1) }; }
      };
