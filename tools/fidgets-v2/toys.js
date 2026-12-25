      // =======================================================================
      // Fidgets v2 kit (source: tools/fidgets-v2/toys.js): the candy paint box, crisp plates with bevelled edges, exact shells for parts that
      // have to fit, and the faces. Flat drawings use (u, v) seen from above: u is x, v is -z. mm, y up.
      // =======================================================================
      COLORS = [['Cream', '#fff3dc'], ['Ink', '#33293f'], ['Cocoa', '#7b4a35'], ['Caramel', '#d9965b'], ['Gold', '#f5bd3d'], ['Silver', '#c9d0dc'], ['Peach', '#ffb896'], ['Stone', '#9a9fb0'],
        ['Cherry', '#e8455a'], ['Orange', '#ff8e3c'], ['Lemon', '#ffdf57'], ['Lime', '#a5d84f'], ['Leaf', '#4bab62'], ['Mint', '#93e6c7'], ['Teal', '#23a7ae'], ['Sky', '#86cdfb'],
        ['Blue', '#4474ea'], ['Navy', '#2f3d7c'], ['Grape', '#8b5fe6'], ['Lilac', '#cdb2f7'], ['Pink', '#ff92bd'], ['Berry', '#b73472'], ['Sand', '#ecd09c'], ['Snow', '#ffffff']];
      C = {}; COLORS.forEach(function (c, i) { C[c[0].toLowerCase()] = i; });
      var RAINBOW = [C.cherry, C.orange, C.lemon, C.lime, C.teal, C.sky, C.grape, C.pink];

      // ---- Plates ----
      // Like prism() in tools/home-v2/plates.js, with a chamfer `foot` at the underside too: it keeps the squashed first layer out of the gaps.
      function chunk(shapes, y0, y1, top, foot) {
        return merge(shapes.map(function (s) {
          var G = ears(s.outer, s.holes), loops = [s.outer].concat(s.holes), N = [].concat.apply([], loops.map(normals)), t = [], at = 0, i;
          function level(y, d) { return G.pts.map(function (q, i) { return [q[0] + N[i][0] * d, y, -q[1] - N[i][1] * d]; }); }
          var rows = [level(y0, foot || 0)];
          if (foot) rows.push(level(y0 + foot, 0));
          if (top) rows.push(level(y1 - top, 0));
          rows.push(level(y1, top || 0));
          var up = rows[rows.length - 1], dn = rows[0];
          for (i = 0; i < G.tris.length; i += 3) { put3(t, up[G.tris[i]], up[G.tris[i + 1]], up[G.tris[i + 2]]); put3(t, dn[G.tris[i]], dn[G.tris[i + 2]], dn[G.tris[i + 1]]); }
          loops.forEach(function (l) {
            for (var k = 0; k < l.length; k++) { var p = at + k, q = at + (k + 1) % l.length; for (var r = 0; r < rows.length - 1; r++) { put3(t, rows[r][p], rows[r][q], rows[r + 1][q]); put3(t, rows[r][p], rows[r + 1][q], rows[r + 1][p]); } }
            at += l.length;
          });
          return new Float32Array(t);
        }));
      }
      function put3(t, a, b, c) { t.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); }
      function normals(l) { // pointing into the solid, for an outline (counter-clockwise) or a hole (clockwise)
        return l.map(function (q, i) {
          var p = l[(i + l.length - 1) % l.length], r = l[(i + 1) % l.length], a = [q[0] - p[0], q[1] - p[1]], c = [r[0] - q[0], r[1] - q[1]], la = Math.hypot(a[0], a[1]) || 1, lc = Math.hypot(c[0], c[1]) || 1;
          var x = -a[1] / la - c[1] / lc, y = a[0] / la + c[0] / lc, k = x * x + y * y; k = k < 0.5 ? 1 / Math.sqrt(k || 1) : 2 / k;
          return [x * k, y * k];
        });
      }
      function inset(l, d) { // the loop moved d mm into the solid, less where a short edge would turn round
        var N = normals(l), D = l.map(function () { return d; }), n = l.length, out, i, pass, bad;
        for (pass = 0; pass < 12; pass++) {
          out = l.map(function (q, i) { return [q[0] + N[i][0] * D[i], q[1] + N[i][1] * D[i]]; }); bad = false;
          for (i = 0; i < n; i++) { var k = (i + 1) % n, ax = l[k][0] - l[i][0], ay = l[k][1] - l[i][1]; if ((out[k][0] - out[i][0]) * ax + (out[k][1] - out[i][1]) * ay < 0.02 * (ax * ax + ay * ay)) { D[i] *= 0.6; D[k] *= 0.6; bad = true; } }
          if (!bad) break;
        }
        return out;
      }
      // A drawing g made solid. o: { cell, top, foot, at: [u, v], turn: degrees, min: smallest island kept }. Kept under `key` when there is one.
      function plate(key, g, R, y0, y1, o) {
        o = o || {};
        function make() {
          var r = typeof R === 'number' ? [R, R] : R, s = cutout(g, [-r[0], -r[1]], [r[0], r[1]], o.cell || 0.35, { tol: o.tol || 0.025, min: o.min, exact: o.exact });
          return s.length ? chunk(s, y0, y1, o.top, o.foot) : new Float32Array(0);
        }
        var t = key ? keep([key, R, y0, y1, o.cell, o.top, o.foot].join('/'), make) : make();
        return o.at || o.turn ? shift(t, [o.at ? o.at[0] : 0, 0, o.at ? -o.at[1] : 0], 0, o.turn || 0) : t;
      }
      function ringPts(r, n, turn) { var l = []; for (var i = 0; i < n; i++) { var a = i / n * TAU + (turn || 0); l.push([r * Math.cos(a), r * Math.sin(a)]); } return l; }
      function moved2(l, u, v) { return l.map(function (q) { return [q[0] + u, q[1] + v]; }); }
      // A closed ring turned about the y axis from a closed profile [[r, y], ...], counter-clockwise with r to the right and y up.
      function hoop(prof, n) { return outward(loft(prof.map(function (q) { return ringPts(q[0], n || 96).map(function (p) { return [p[0], q[1], -p[1]]; }); }), true)); }
      function turnedUp(prof, n) { return outward(lathe(prof, n || 72)); } // a solid of revolution, profile going up

      // ---- Shells sewn from walls and floors, for solids with pockets of any depth ----
      function Sew() { this.t = []; }
      Sew.prototype.wall = function (lo, hi, y0, y1, inside) { // between two loops with the same number of points; inside: it faces a pocket
        for (var i = 0, n = lo.length; i < n; i++) {
          var k = (i + 1) % n, a = [lo[i][0], y0, -lo[i][1]], b = [lo[k][0], y0, -lo[k][1]], c = [hi[k][0], y1, -hi[k][1]], d = [hi[i][0], y1, -hi[i][1]];
          if (inside) { put3(this.t, a, c, b); put3(this.t, a, d, c); } else { put3(this.t, a, b, c); put3(this.t, a, c, d); }
        }
        return this;
      };
      Sew.prototype.floor = function (outer, holes, y, down, as) { // outer and holes all counter-clockwise; down: it faces the bed; as: the same loops moved inwards, to draw instead
        function back(h) { return h.slice().reverse(); }
        var G = ears(outer, (holes || []).map(back)), p = (as ? [].concat.apply(as[0], as.slice(1).map(back)) : G.pts).map(function (q) { return [q[0], y, -q[1]]; });
        for (var i = 0; i < G.tris.length; i += 3) put3(this.t, p[G.tris[i]], p[G.tris[i + (down ? 2 : 1)]], p[G.tris[i + (down ? 1 : 2)]]);
        return this;
      };
      Sew.prototype.pocket = function (rings) { // rings [[loop, y], ...] going down (or up, for a pocket from below), closed at the end
        for (var i = 1; i < rings.length; i++) { var a = rings[i - 1], b = rings[i]; if (a[1] >= b[1]) this.wall(b[0], a[0], b[1], a[1], true); else this.wall(a[0], b[0], a[1], b[1], true); }
        var e = rings[rings.length - 1];
        return this.floor(e[0], [], e[1], e[1] > rings[0][1]);
      };
      Sew.prototype.done = function () { return new Float32Array(this.t); };
      function squareLoop(w, r, n) { // a rounded square with n points per side and corner, always the same count
        var l = [], h = w / 2 - r, i, c;
        for (c = 0; c < 4; c++) { var a0 = c * TAU / 4, cx = [h, -h, -h, h][c], cy = [h, h, -h, -h][c]; for (i = 0; i <= n; i++) { var a = a0 + i / n * TAU / 4; l.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } }
        return l;
      }

      // ---- More drawings ----
      function arc2(cx, cy, r, a0, a1, w) { // a round-ended stroke along a circle, angles in degrees counter-clockwise
        var m = (a0 + a1) / 2 * TAU / 360, h = (a1 - a0) / 2 * TAU / 360, c = Math.cos(m), s = Math.sin(m), ex = r * Math.cos(h), ey = r * Math.sin(h);
        return function (x, y) { x -= cx; y -= cy; var u = c * x + s * y, v = Math.abs(c * y - s * x); return (Math.atan2(v, u) < h ? Math.abs(Math.hypot(u, v) - r) : Math.hypot(u - ex, v - ey)) - w; };
      }
      function blend2(l, k) { return function (x, y) { var d = l[0](x, y); for (var i = 1; i < l.length; i++) d = smin(d, l[i](x, y), k); return d; }; }
      function in2(g, d) { return function (x, y) { return g(x, y) + d; }; }
      function and2(f, g) { return function (x, y) { return Math.max(f(x, y), g(x, y)); }; }
      function none2() { return 9; }
      function spin2(n, f, turn) { var l = []; for (var i = 0; i < n; i++) l.push(at2(f, 0, 0, i * 360 / n + (turn || 0))); return or2.apply(null, l); }
      function petals2(n, R) { var a = Math.PI / n, r = R * Math.sin(a) / (1 + Math.sin(a)) * 1.12; return or2(disc2(R - r), spin2(n, at2(disc2(r), 0, R - r))); }
      function cloud2(R) { return blend2([at2(ell2([0, 0], [0.95 * R, 0.5 * R]), 0, -0.22 * R), at2(disc2(0.46 * R), -0.38 * R, 0.08 * R), at2(disc2(0.56 * R), 0.16 * R, 0.24 * R)], 0.1 * R); }
      function gear2(n, R, d) { var w = TAU / n; return function (x, y) { var r = Math.hypot(x, y), a = Math.atan2(y, x), q = clamp(Math.cos(a * n) * 1.7, -1, 1); return (r - R + d / 2 - d / 2 * q) * 0.8; }; }

      function paw2(r) { return blend2([at2(ell2([0, 0], [r * 0.62, r * 0.52]), 0, -r * 0.38), sym2(at2(ell2([0, 0], [r * 0.24, r * 0.3]), r * 0.28, r * 0.52)), sym2(at2(ell2([0, 0], [r * 0.22, r * 0.28]), r * 0.72, r * 0.1, -20))], r * 0.16); } // the print, with loose toes: only for drawings on something

      // ---- Outlines everyone can use: [name, g(radius)], each in one piece ----
      var SHAPES = [
        ['Round', function (r) { return disc2(r); }], ['Squircle', function (r) { return box2(r * 0.93, r * 0.93, r * 0.42); }], ['Hexagon', function (r) { var h = poly2(ngon(6, r * 0.94, Math.PI / 6)); return in2(h, -r * 0.05); }],
        ['Heart', function (r) { return at2(heart2(r * 0.98), 0, r * 0.04); }], ['Star', function (r) { return in2(star2(5, r * 0.98, r * 0.62), -r * 0.1); }], ['Flower', function (r) { return petals2(6, r); }],
        ['Kitty', function (r) { return blend2([at2(ell2([0, 0], [r * 0.96, r * 0.8]), 0, -r * 0.14), sym2(poly2([[r * 0.2, r * 0.42], [r * 0.86, r * 0.02], [r * 0.78, r * 0.92]]))], r * 0.12); }],
        ['Bear', function (r) { return blend2([at2(ell2([0, 0], [r * 0.92, r * 0.8]), 0, -r * 0.14), sym2(at2(disc2(r * 0.32), r * 0.62, r * 0.54))], r * 0.06); }],
        ['Bunny', function (r) { return blend2([at2(ell2([0, 0], [r * 0.82, r * 0.62]), 0, -r * 0.34), sym2(rod2([r * 0.28, r * 0.1], [r * 0.4, r * 0.78], r * 0.2))], r * 0.12); }],
        ['Frog', function (r) { return blend2([at2(ell2([0, 0], [r * 0.98, r * 0.7]), 0, -r * 0.18), sym2(at2(disc2(r * 0.34), r * 0.48, r * 0.4))], r * 0.08); }],
        ['Cloud', cloud2], ['Paw', function (r) { return blend2([paw2(r), at2(ell2([0, 0], [r * 0.66, r * 0.56]), 0, r * 0.04)], r * 0.12); }],
        ['Cog', function (r) { return gear2(12, r, r * 0.18); }], ['Diamond', function (r) { return in2(poly2([[0, r * 0.88], [r * 0.88, 0], [0, -r * 0.88], [-r * 0.88, 0]]), -r * 0.08); }]
      ];
      var SHAPE_NAMES = SHAPES.map(function (s) { return s[0]; });
      function shape2(i, r) { return SHAPES[Math.round(i)][1](r); }
      function mark2(i, r) { return i === 11 ? paw2(r) : shape2(i, r); }

      // ---- Faces ---- drawn in a circle of radius R: [ink, pink, shine]
      var FACES = ['None', 'Happy', 'Sleepy', 'Wink', 'Wow', 'Kitty', 'Cheeky', 'Cool', 'Dizzy', 'In love', 'Grumpy', 'Shy'];
      function face2(kind, R) {
        var w = Math.max(0.06, 0.42 / R), e = 0.46, y = 0.16, eye = at2(ell2([0, 0], [0.145, 0.185]), e, y), D, P = sym2(at2(ell2([0, 0], [0.17, 0.1]), 0.72, -0.16)), S = none2;
        var smile = arc2(0, 0.02, 0.24, 210, 330, w), shine = or2(at2(disc2(0.06), e + 0.045, y + 0.075), at2(disc2(0.06), -e + 0.045, y + 0.075));
        if (kind === 1) { D = or2(sym2(eye), smile); S = shine; }
        else if (kind === 2) D = or2(sym2(arc2(e, y + 0.08, 0.17, 205, 335, w)), arc2(0, -0.14, 0.09, 0, 359, w * 0.8));
        else if (kind === 3) { D = or2(at2(ell2([0, 0], [0.145, 0.185]), -e, y), arc2(e, y - 0.08, 0.17, 25, 155, w), smile); S = at2(disc2(0.06), -e + 0.045, y + 0.075); }
        else if (kind === 4) { D = or2(sym2(eye), at2(ell2([0, 0], [0.12, 0.16]), 0, -0.24)); S = shine; }
        else if (kind === 5) { D = or2(sym2(eye), sym2(arc2(0.13, -0.08, 0.13, 180, 350, w)), poly2([[-0.09, 0], [0.09, 0], [0, -0.1]]), sym2(rod2([0.62, -0.1], [0.98, -0.04], w * 0.8)), sym2(rod2([0.62, -0.26], [0.96, -0.32], w * 0.8))); P = none2; S = shine; }
        else if (kind === 6) { var m = and2(at2(disc2(0.27), 0, -0.1), function (x, v) { return v + 0.1; }); D = or2(sym2(eye), in2(m, -0.02)); P = or2(P, and2(at2(disc2(0.15), 0, -0.34), in2(m, 0.05))); S = shine; }
        else if (kind === 7) { D = or2(sym2(at2(box2(0.33, 0.22, 0.14), 0.42, 0.14)), at2(box2(0.3, w, w), 0, 0.26), arc2(0.02, -0.02, 0.3, 230, 325, w)); P = none2; S = or2(rod2([0.26, 0.12], [0.36, 0.24], 0.05), rod2([-0.56, 0.12], [-0.46, 0.24], 0.05)); }
        else if (kind === 8) D = or2(sym2(or2(rod2([e - 0.13, y - 0.13], [e + 0.13, y + 0.13], w), rod2([e - 0.13, y + 0.13], [e + 0.13, y - 0.13], w))), arc2(-0.12, -0.26, 0.12, 10, 170, w), arc2(0.12, -0.26, 0.12, 190, 350, w));
        else if (kind === 9) { D = smile; P = or2(P, sym2(at2(heart2(0.23), e, y + 0.02))); }
        else if (kind === 10) { D = or2(sym2(eye), sym2(rod2([0.26, 0.38], [0.66, 0.54], w)), arc2(0, -0.42, 0.2, 35, 145, w)); P = none2; S = shine; }
        else if (kind === 11) { D = or2(sym2(arc2(e, y - 0.08, 0.16, 25, 155, w)), arc2(0, 0, 0.14, 215, 325, w)); P = sym2(at2(ell2([0, 0], [0.22, 0.13]), 0.7, -0.14)); }
        else D = P = none2;
        function big(g) { return g === none2 ? null : function (x, v) { return g(x / R, v / R) * R; }; }
        return [big(D), big(P), R > 8.5 ? big(S) : null];
      }
      // A face lying on a flat top at height y. Adds ink, cheeks and shine to model M on `bone`.
      function addFace(M, bone, id, kind, R, y, at, turn, ink) {
        if (kind < 1) return;
        face2(kind, R).forEach(function (g, i) {
          if (!g) return;
          var h = [0.8, 0.6, 1.05][i];
          M.add(['ink', 'cheeks', 'shine'][i] + id, bone, i === 0 ? tint(ink === undefined ? -1 : ink, C.ink) : i === 1 ? hex(C.pink) : hex(C.snow), plate('face' + kind + i, g, R * 1.05, y - 0.35 - i * 0.03, y + h, { cell: 0.22, min: 0.25, top: i === 2 ? 0 : 0.2, at: at, turn: turn }));
        });
      }
      // Colour sets for things that come in a row: [name, colours, base colour]
      var SETS = [['Rainbow', RAINBOW, C.sky], ['Candy shop', [C.pink, C.mint, C.lemon, C.lilac, C.sky, C.peach], C.cream], ['Ocean', [C.teal, C.sky, C.blue, C.mint], C.navy], ['Sunset', [C.lemon, C.orange, C.cherry, C.berry, C.grape], C.navy], ['Forest', [C.leaf, C.lime, C.caramel, C.lemon], C.cocoa],
        ['Unicorn', [C.lilac, C.pink, C.sky, C.mint], C.cream], ['Berries', [C.berry, C.pink, C.cherry, C.grape], C.cream], ['Steampunk', [C.gold, C.caramel, C.silver, C.cocoa], C.ink], ['Space', [C.grape, C.sky, C.pink, C.silver], C.ink], ['Cookies', [C.caramel, C.cocoa, C.cream, C.sand], C.peach], ['Panda', [C.snow, C.ink], C.mint], ['Sunny day', [C.lemon, C.sky, C.snow], C.lime]];
      var SET_NAMES = SETS.map(function (s) { return s[0]; });
      function fromSet(s, i, paint) { var l = SETS[Math.round(s)][1]; return tint(paint, l[i % l.length]); }
      function along(shapes, x0, x1, top, foot) { return bend(chunk(shapes, x0, x1, top, foot), function (a, b, c) { return [b, -c, -a]; }); } // a profile (across, height) drawn out along x
      function repeat2(f, step, x0, x1) { var m = Math.max(1, Math.floor((x1 - x0) / step)), at = (x0 + x1) / 2 - (m - 1) * step / 2; return function (x, y) { var i = clamp(Math.round((x - at) / step), 0, m - 1); return f(x - at - i * step, y, i); }; }
