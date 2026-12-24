      // Flexi Beetle: a round head under a shield, one smooth shell over all the rear links, short sturdy legs.
      var HORNS = ['None', 'Rhino horn', 'Stag jaws', 'Both'];
      var BUG = {
        legAt: [0, 62, 90, 112], socks: true, antColor: 'mark', headColor: 'mark', jawColor: 'mark',
        links: function (p, ck, tk) {
          var n = Math.round(p.links), l = [], i;
          l.push({ r: 3.4, w: 15 * ck, h: 19, wall: 7.4, slope: 0.14, legs: 1, round: 2.6 });
          for (i = 0; i < 2; i++) l.push({ r: 3.4, w: 19 * ck, h: 22, wall: 6.6, slope: 0.12, legs: i + 2, round: 0.8 });
          for (i = 0; i < n; i++) l.push({ r: 3.4, w: 17 * tk, h: 20 * tk, wall: 5.4, slope: 0.12, tail: 1, round: 0.8 });
          l.push({ r: 3.2, w: 15 * tk, h: 17 * tk, slope: 0.12, len: 12 * tk, tail: 1 });
          return l;
        },
        body: function (L, a, i, tip, p) {
          var ck = p.chub / 100, back = L.back[i], shell = i ? dome(L.back[1] - 1, L.span + 2, 21 * ck, 23.5, 5) : dome(-3, L.back[1] + 12, 16.5 * ck, 21, 5);
          return function (x, y, z) { return shell(x, y, back + z); };
        },
        head: {
          r: [13, 11.6, 13], c: [0, 10.4, 2], back: 7.4, hat: 0.76, eye: [7.6, 12, 0.86], rim: 'pinA', jaw: [4.6], mouth: 5.4,
          shape: function (L, k, chk) { return any([ell(L.hc, L.hr), ell([0, 6 * k, 6 * k], [(9.4 + 1.6 * chk) * k, 6 * k, 9.6 * k])], 5); },
          jaws: function (s, k, z) { return [[s * 4.6 * k, 2.8 * k, z - 1, 2.4 * k], [s * 5.4 * k, 1.7 * k, z + 2.6 * k, 2 * k], [s * 3.4 * k, 1.2 * k, z + 5 * k, 1.6 * k]]; },
          antenna: [[4.6, 20, 7.6, 2.3], [7.6, 26, 11, 2.2], [11.4, 31.4, 14, 2.1], [15.4, 36, 16, 2]]
        },
        deco: function (o) {
          var p = o.p, L = o.L, a = o.a, i = o.i, c = o.c, off = L.back[i], at = c.at, edge = function (x, y, z) { return Math.max(a.front(x, y, z) + 0.4, z - a.to + L.g / 2 + 0.7); };
          function skin(t, d, name, color, under) { o.S.add(c.id, name + o.n, function (x, y, z) { return Math.max(at(x, y, z) - t, d(Math.abs(x), y, z + off), edge(x, y, z)); }, o.paint(color), Object.assign({}, o.thin, { under: under })); }
          if (Math.round(p.marks) === 6 && !o.bare && !(i === 0 && p.neck)) {
            // flowing patches in the marking colour, and a pale one in the middle of each shell link
            skin(0.4, function (x, y, s) { return Math.max((0.1 - Math.sin(x * 0.36 + 0.9 * Math.sin(s * 0.2) + 0.2) * Math.sin(s * 0.23 + y * 0.14 + 0.4)) * 2.8, 6 - y); }, 'mark', 'mark', 0.1);
            if (i % 2) { var m = off + c.mid, x0 = 9.6 - 0.7 * i; skin(0.75, function (x, y, s) { var u = x - x0, v = s - m, r = Math.hypot(u, v * 1.1), t = Math.atan2(v, u); return Math.max(r - 4 - 0.7 * Math.sin(3 * t + i), 9 - y); }, 'spot', 'pinA', 0.2); }
          }
          if (Math.round(p.seam) && i) skin(0.9, function (x, y, s) {
            var low = Math.abs(y - 11.2 + 0.05 * (s - off)) - 1, front = i === 1 ? Math.max(a.front(x, y, s - off) - 0.1, 10.4 - y, -a.front(x, y, s - off) - 2.6) : 9;
            return Math.min(Math.max(x - 0.95, 9 - y), low, front);
          }, 'seam', 'accent', 0.3);
        },
        leg: function (lk) { return [{ r: 3.05, w: 5.1, h: 9.6, wall: 6.6 * lk, slope: 0.3, lift: 0.4, thigh: 5.6 }, { r: 3.05, w: 5.1, h: 9.6, wall: 6.6 * lk, slope: 0.3 }, { r: 3.05, w: 5.2, h: 9.6, wall: 3 * lk, slope: 0.3 }, { r: 3.15, w: 4.3, h: 7.8, slope: 0.3, len: 10.5 }]; }
      };
