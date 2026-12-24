      // Flexi Grasshopper: a tall face, a saddle shield, long leaf wings laid along the back, a tapering abdomen and big hind legs with high knees.
      var WINGS = ['None', 'Long', 'Short'];
      var BUG = {
        legAt: [0, 62, 90, 104], socks: true, antColor: 'skin', beadColor: 'accent', ringColor: 'skin',
        links: function (p, ck, tk) {
          var n = Math.round(p.links), l = [], i;
          for (i = 0; i < 3; i++) l.push({ r: 3.2, w: [11.4, 10.8, 11][i] * ck, h: [19, 17.4, 17][i], wall: [7, 6.4, 8][i], slope: 0.14, legs: i + 1, round: 1.4 });
          for (i = 0; i < n; i++) { var u = (i + 1) / (n + 1); l.push({ r: 3.2, w: lerp(10.6, 7.6, u) * tk, h: lerp(16, 11.6, u) * tk, wall: 5.6, slope: 0.2, lift: 0.2, tail: 1, round: 1.2 }); }
          l.push({ r: 3.2, w: 6.8 * tk, h: 10.4 * tk, slope: 0.3, lift: 0.3, len: 15 * tk, tail: 1 });
          return l;
        },
        body: function (L, a, i, tip) { return linkBody(a, tip, i ? 0.05 : 0.02); },
        tint: function (p, i, paint) { return i < 3 || i % 2 ? paint('skin') : paint('mark'); },
        head: {
          r: [11, 13, 12], c: [0, 16, 1.2], back: 7.2, hat: 0.7, eye: [6.8, 20, 0.96], jaw: [2.8], mouth: 6.4,
          shape: function (L, k, chk) { return any([ell(L.hc, L.hr), ell([0, 8.4 * k, 5.6 * k], [(6.6 + 2 * chk) * k, 8.4 * k, 9 * k]), ell([0, 6 * k, -1], [9 * k, 7 * k, 9 * k])], 4); },
          jaws: function (s, k, z) { return [[s * 3 * k, 4 * k, z - 1.4, 3 * k], [s * 3.4 * k, 2.4 * k, z + 1.4 * k, 2.3 * k]]; },
          antenna: [[4.4, 26.4, 5, 2.5], [6.6, 34, 8, 2.2], [10, 41, 9.4, 2], [15, 47, 9.4, 1.9]]
        },
        deco: function (o) {
          var p = o.p, L = o.L, a = o.a, i = o.i, c = o.c, off = L.back[i], at = c.at, w = Math.round(p.wings);
          if (i === 0 && !o.bare && !p.neck) o.S.add(c.id, 'seam' + o.n, function (x, y, z) { return Math.max(at(x, y, z) - 1.1, 7.6 - y, a.front(x, y, z) + 0.4, z - a.to + L.g / 2 + 0.7, -Math.max(12.4 - y, Math.abs(z - c.mid) - 3.4, 0.6 - Math.abs(x))); }, o.paint('skin'), o.thin);
          if (!w || o.back || i < 1) return;
          // one leaf on each side of the back, drawn over all the links it passes
          var s0 = L.back[1] + L.links[1].from, len = w === 1 ? L.back[L.links.length - 1] - s0 : L.back[3] + 7 - s0, far = s0 + len;
          function leafAt(x, y, z) { var s = z + off, u = clamp((s - s0) / len, 0, 1), half = 7.4 * Math.pow(Math.sin(Math.PI * (0.16 + 0.84 * u)), 0.6), v = Math.asin(clamp(Math.abs(x) / a.w, 0, 1)) * a.w; return { v: v - 7.6 + 1.6 * u, half: half, u: u, s: s }; }
          function plate(t, d, name, color, under) { o.S.add(c.id, name + o.n, function (x, y, z) { var q = leafAt(x, y, z); return Math.max(at(x, y, z) - t, Math.abs(q.v) - q.half, q.s - far, a.h * 0.34 - y, a.front(x, y, z) + 0.4, z - a.to + L.g / 2 + 0.7, d ? d(q) : -9); }, o.paint(color), Object.assign({}, o.thin, { under: under })); }
          if (s0 + len < off + a.from) return;
          plate(1.2, null, 'wing', 'wing', 0.1);
          plate(1.6, function (q) { return Math.min(q.half - 1 - Math.abs(q.v), Math.abs(q.v) - 0.5, Math.abs((((q.s - Math.abs(q.v) * 1.1) / 5.4) % 1 + 1) % 1 - 0.5) * 5.4 - 0.5); }, 'vein', 'vein', 0.2);
        },
        thigh: function (S, a, c, bx, paint) { // the feather pattern on the outside of the big thighs
          S.add(c.id, 'chevron', function (x, y, z) { var u = z - a.from - 4, half = 3.4 * (1 - 0.55 * clamp(u / (a.next - 12), 0, 1)); return Math.max(c.at(x, y, z) - 0.6, a.h * 0.5 - y, Math.abs(x) - half, -u, u - (a.next - 13), 0.45 - Math.abs(((u + Math.abs(x) * 0.9) / 3.4 % 1 + 1) % 1 - 0.5) * 3.4); }, paint('wing'), bx);
        },
        leg: function (lk) { return [{ r: 3.05, w: 5.1, h: 9.6, wall: 7.4 * lk, slope: 0.3, lift: 0.4 }, { r: 3.05, w: 5.1, h: 9.6, wall: 8.4 * lk, slope: 0.3 }, { r: 3.05, w: 5.2, h: 9.6, wall: 3 * lk, slope: 0.3 }, { r: 3.15, w: 4.3, h: 7.8, slope: 0.3, len: 10.5 }]; },
        hind: function (lk) { return [{ r: 3.4, w: 5.6, h: 11, wall: 25 * lk, slope: 0.3, lift: 0.4, thigh: 7.2 }, { r: 3.05, w: 5.1, h: 9.6, wall: 25 * lk, slope: 0.3 }, { r: 3.05, w: 5, h: 9.4, wall: 4 * lk, slope: 0.3 }, { r: 3.05, w: 4.3, h: 7.8, slope: 0.3, len: 11 }]; }
      };
