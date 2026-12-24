      // Flexi Ant: a big round head with a muzzle, a slim lumpy thorax, a thin waist and a round striped abdomen that can hang down, on six long legs.
      var BUG = {
        legAt: [0, 46, 88, 130], antColor: 'skin', beadColor: 'mark', ringColor: 'accent', tipColor: 'skin',
        band: function (i) { return i < 1 ? 1 : i < 3 ? 2 : 0; }, // antenna rings: 1 beadColor, 2 ringColor, 0 antColor
        body: function (p, ck, tk) {
          var n = Math.round(p.links), w = 65, k = 1.02 * tk, cuts = [13.2, 26, 38.8, 50.4, 60.2], i, q = [[0, 2, 16, 8.4], [5, 0, 23, 13.6], [12, -1, 27.6, 16.4], [20, -1, 28.4, 16.8], [28, -1, 25, 14.4], [35, 0, 17.6, 9.6], [39, 1.6, 11, 4.6]];
          for (i = 1; i < n; i++) cuts.push(w + 13 * k * i);
          var len = Math.max(38, 13 * n) / 38 * k; // more rings make a longer abdomen
          return {
            rows: [[7, 1, 14, 7], [12, 0, 18.6, 10.4], [17, 0, 20, 11.6], [21.6, 0, 18.6, 11], [25.6, 0, 14.4, 9.2], [31, 0, 17, 10.6], [37, 0, 13.4, 9], [43, 0, 14.6, 9.4], [49, 0.4, 10.6, 6.8], [54, 0.6, 10.4, 5.8], [59, 0.8, 11, 6]].map(function (r) { return [r[0], r[1], r[2], r[3] * ck]; }).concat(q.map(function (r) { return [w + r[0] * len, r[1], r[2] * k, r[3] * k]; })),
            cuts: cuts, legs: [18.4, 31.4, 43.6], rim: 5, end: w + 39 * len, hinge: 4, waist: 4, round: 2.6
          };
        },
        tint: function (p, k, paint) { var q = Math.round(p.abdomen); return k < 5 ? paint('skin') : q === 0 ? paint('accent') : q === 1 ? paint(k % 2 ? 'mark' : 'skin') : paint('skin'); },
        head: {
          r: [14.6, 12.6, 13], c: [0, 17.4, 0], back: 9, hat: 0.82, eye: [9, 17.2, 1.12], jaw: [6.4], mouth: 7.2, nose: [2, 12.4],
          shape: function (L, k, chk) {
            return any([ell(L.hc, L.hr), ell([0, 8.4 * k, 6 * k], [(10 + 1.2 * chk) * k, 8 * k, 9.4 * k]), ell([0, 11.6 * k, 12 * k], [5.4 * k, 3.2 * k, 4.6 * k])].concat([-1, 1].map(function (s) {
              return any([ell([s * 9.2 * k, 8.6 * k, 5 * k], [(4.8 + chk) * k, 5.2 * k, 5.4 * k]), path([[s * 4 * k, 22.6 * k, 10 * k, 1.3 * k], [s * 8 * k, 24 * k, 7.8 * k, 1.4 * k], [s * 12 * k, 22 * k, 4 * k, 1.1 * k]])], 2); // cheeks and brows
            })), 3.6);
          },
          jaws: function (s, k, z) { return [[s * 7.4 * k, 5.6 * k, z - 1.4, 2.7 * k], [s * 8.8 * k, 3.4 * k, z + 2 * k, 2.8 * k], [s * 7.2 * k, 2.2 * k, z + 5.2 * k, 2.4 * k], [s * 4.2 * k, 1.5 * k, z + 6 * k, 1.7 * k]]; },
          antenna: [[6.2, 28, 2, 2.2], [8.6, 41, 3.4, 1.7], [11.6, 44.6, 4.4, 1.8], [16.6, 48.6, 6.4, 1.8], [20.6, 51.6, 7.8, 1.8]], beads: 2
        },
        leg: function (k, lk) { return { id: 'leg', thigh: 22 * lk, shin: 20 * lk, foot: 13.4 }; }
      };
