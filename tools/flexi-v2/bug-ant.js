      // Flexi Ant: a big round head, a slim lumpy thorax, a thin waist and a round striped abdomen, on six long legs.
      var BUG = {
        legAt: [0, 60, 92, 124], antColor: 'skin', beadColor: 'mark', ringColor: 'accent',
        links: function (p, ck, tk) {
          var n = Math.round(p.links), l = [], i, wid = [0.66, 1, 1, 0.86, 0.7];
          for (i = 0; i < 3; i++) l.push({ r: 3.2, w: [10.4, 10.4, 9.6][i] * ck, h: [15, 14, 13][i], wall: 6.4, slope: 0.16, legs: i + 1, round: 2.4 });
          l.push({ r: 3, w: 5.4, h: 10, wall: 3, slope: 0.3, lift: 0.3, tail: 1, waist: 1 });
          for (i = 0; i < n; i++) l.push({ r: 3.2, w: 15 * wid[i] * tk, h: 19 * wid[i] * tk, wall: 6 * tk, slope: 0.14, tail: 1, round: 2 });
          l.push({ r: 3.2, w: 9 * tk, h: 12 * tk, slope: 0.14, len: 10 * tk, tail: 1 });
          return l;
        },
        body: function (L, a, i, tip, p) {
          if (i < 4) return linkBody(a, false, 0.24);
          var tk = p.tailSize / 100, back = L.back[i], egg = dome(L.back[4] - 5, L.span + 2, 16 * tk, 23 * tk, 6);
          return function (x, y, z) { return egg(x, y, back + z); };
        },
        tint: function (p, i, paint) { var k = Math.round(p.abdomen); return i < 4 && (k || i < 3) ? paint('skin') : k === 0 ? paint('accent') : k === 1 ? paint((i - 4) % 2 ? 'skin' : 'mark') : paint('skin'); },
        head: {
          r: [13.6, 12.6, 13], c: [0, 13.4, 2], back: 7.2, hat: 0.78, eye: [7.8, 15, 0.96], jaw: [4.4], mouth: 7,
          shape: function (L, k, chk) { return any([ell(L.hc, L.hr), ell([0, 6.6 * k, 5 * k], [(10.6 + 2.2 * chk) * k, 6.6 * k, 10.6 * k])], 5); },
          jaws: function (s, k, z) { return [[s * 5.6 * k, 3.6 * k, z - 1.6, 2.6 * k], [s * 7 * k, 2.2 * k, z + 2.6 * k, 2.6 * k], [s * 4.8 * k, 1.8 * k, z + 6 * k, 2.2 * k], [s * 2.8 * k, 1.3 * k, z + 7 * k, 1.7 * k]]; },
          antenna: [[5.6, 24, 5, 2.4], [8.6, 35, 6.4, 2.2], [13, 39.6, 8.4, 2.3], [17.6, 44.2, 10.4, 2.2]], beads: 1
        },
        leg: function (lk) { return [{ r: 3.05, w: 5.1, h: 9.6, wall: 9.4 * lk, slope: 0.3, lift: 0.4 }, { r: 3.05, w: 5.1, h: 9.6, wall: 9.4 * lk, slope: 0.3 }, { r: 3.05, w: 5.2, h: 9.6, wall: 4 * lk, slope: 0.3 }, { r: 3.15, w: 4.3, h: 7.8, slope: 0.3, len: 10.5 }]; }
      };
