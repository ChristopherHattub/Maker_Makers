      // Articulated Ant: a big round head that stands on a 45 degree neck, with a muzzle and hanging mandibles, a slim lumpy thorax, a thin waist and a round striped abdomen that can hang down, on six long legs.
      var BUG = {
        legAt: [0, 46, 88, 130], antColor: 'skin', beadColor: 'mark', ringColor: 'accent', tipColor: 'skin',
        band: function (i) { return i < 1 ? 1 : i < 3 ? 2 : 0; }, // antenna rings: 1 beadColor, 2 ringColor, 0 antColor
        body: function (p, ck, tk) {
          var n = Math.round(p.links), w = 68.5, k = 1.02 * tk, cuts = [16.7, 29.5, 42.3, 53.9, 63.7], i, q = [[0, 2, 16, 8.4], [5, 0, 23, 13.6], [12, -1, 27.6, 16.4], [20, -1, 28.4, 16.8], [28, -1, 25, 14.4], [35, 0, 17.6, 9.6], [39, 1.6, 11, 4.6]];
          for (i = 1; i < n; i++) cuts.push(w + 13 * k * i);
          var len = Math.max(38, 13 * n) / 38 * k; // more rings make a longer abdomen
          return {
            rows: [[10, 1, 16, 8], [15.5, 0, 21, 10.8], [20.5, 0, 22, 11.8], [25, 0, 19.6, 11], [29.1, 0, 14.8, 9.2], [34.5, 0, 17.6, 10.6], [40.5, 0, 13.6, 9], [46.5, 0, 14.8, 9.4], [52.5, 0.4, 10.6, 6.8], [57.5, 0.6, 10.4, 5.8], [62.5, 0.8, 11, 6]].map(function (r) { return [r[0], r[1], r[2], r[3] * ck]; }).concat(q.map(function (r) { return [w + r[0] * len, r[1], r[2] * k, r[3] * k]; })),
            cuts: cuts, legs: [21.9, 34.9, 47.1], rim: 5, end: w + 39 * len, hinge: 4, waist: 4, round: 2.6
          };
        },
        tint: function (p, k, paint) { var q = Math.round(p.abdomen); return k < 5 ? paint('skin') : q === 0 ? paint('accent') : q === 1 ? paint(k % 2 ? 'mark' : 'skin') : paint('skin'); },
        head: {
          r: [17, 15, 14.6], c: [0, 25.5, 1.5], back: 9, hat: 0.95, eye: [10, 26.6, 1.34], jaw: [7.6, 13], mouth: 13.2, nose: [2.7, 21.6],
          shape: function (L, k, chk) {
            function wide(f, q) { return function (x, y, z) { return f(x / q, y, z); }; }
            return any([
              ell(L.hc, L.hr), wide(cap([0, 24 * k, 1.5 * k], [0, 11.6 * k, 1 * k], 13.6 * k, 5 * k), 1.12), cap([0, 12 * k, 0], [0, 0, 0], 5.4 * k), // the neck widens at 45 degrees up to the head
              ell([0, 17 * k, 8 * k], [(11.6 + 1.4 * chk) * k, 8.6 * k, 10 * k]), wide(cap([0, 16 * k, 7.6 * k], [0, 4 * k, 2 * k], 8.2 * k, 4.8 * k), 1.34), // the muzzle and what carries it
              ell([0, 19.8 * k, 15.6 * k], [7.4 * k, 4.4 * k, 5.6 * k])
            ].concat([-1, 1].map(function (s) {
              return any([ell([s * 10 * k, 19 * k, 6.4 * k], [(5.6 + chk) * k, 6 * k, 6.4 * k]), path([[s * 4.6 * k, 32.6 * k, 12 * k, 1.5 * k], [s * 9.4 * k, 34.4 * k, 9.4 * k, 1.6 * k], [s * 14.2 * k, 31.8 * k, 5 * k, 1.3 * k]])], 2); // cheeks and brows
            })), 3.4);
          },
          jaws: function (s, k, z) { return [[s * 8 * k, 13.6 * k, z - 1.6, 3 * k], [s * 10.4 * k, 9 * k, z + 1.6 * k, 3.2 * k], [s * 9.4 * k, 4.6 * k, z + 4.4 * k, 2.8 * k], [s * 5.6 * k, 2 * k, z + 6.4 * k, 2 * k]]; }, // from the cheeks down to the bed
          antenna: [[7.4, 37.4, 2, 2.4], [10.4, 49.6, 3.6, 1.9], [13.6, 53.2, 4.6, 2], [18.8, 57.6, 6.2, 2], [23.6, 61.6, 7.6, 2]], beads: 2
        },
        leg: function (k, lk) { return { id: 'leg', thigh: 22 * lk, shin: 23 * lk, foot: 14.4 }; }
      };
