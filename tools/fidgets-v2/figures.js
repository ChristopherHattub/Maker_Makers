      // =======================================================================
      // Little figures (source: tools/fidgets-v2/figures.js) that sit on sliders, towers, cranks, keycaps and hubs. About 18 mm tall at size 1,
      // standing on y = 0 and looking along +z. Every layer is propped from below at 45 degrees or steeper, so none needs supports.
      // =======================================================================
      function sides(f) { return function (x, y, z) { return f(Math.abs(x), y, z); }; }
      function onFront(f, g, cy, up) { return function (x, y, z) { if (z < 0) return 2; var a = g(x, y - cy); return a > 1.5 ? a : Math.max(a, f(x, y, z) - up, -0.9 - f(x, y, z)); }; } // a drawing lying on the front of f
      function chibi(o) { // a big head on a small sitting body. o: { ears, extra: [[colour, f]], belly, kind: face, head: radii }
        var head = ell([0, 12.2, 0], o.head || [7.4, 6.3, 6.2]), body = any([ell([0, 3.8, 0], [5.4, 5.6, 4.8]), sides(ell([3.2, 0.9, 3], [2.1, 1.8, 2.6])), sides(ell([4.3, 5, 2.6], [1.7, 2.1, 1.9]))], 0.8);
        var all = [head, body].concat(o.ears || []), skin = any(all, 1), L = [[0, skin]];
        if (o.belly !== undefined) L.push([o.belly, onFront(body, ell2([0, 0], [3.2, 3]), 4, 0.35)]);
        return { L: L.concat(o.extra || []), head: head, face: [o.y || 11.6, 5.6, o.kind || 1] };
      }
      var FIGS = [
        { n: 'Cat', own: [C.orange, C.cream, C.pink], make: function () { return chibi({ kind: 5, belly: 1, ears: [sides(cap([4.4, 15.6, 0], [5.6, 20, 0], 2.7, 0.7)), path([[0, 1.6, -4, 1.5], [4.6, 1.5, -5.6, 1.4], [7, 4.4, -4.4, 1.2]])], extra: [[2, sides(cap([4.5, 16.2, 1.6], [5.4, 18.6, 1], 1.4, 0.5))]] }); } },
        { n: 'Bear', own: [C.caramel, C.cream, C.cocoa], make: function () { return chibi({ kind: 1, belly: 1, ears: [sides(ball([5.2, 17, 0], 2.6))], extra: [[1, sides(ball([5.3, 17, 1.7], 1.5))]] }); } },
        { n: 'Bunny', own: [C.snow, C.pink, C.sky], make: function () { return chibi({ kind: 11, belly: 1, ears: [sides(cap([2.8, 17, 0], [4.2, 25, -0.6], 2, 1.6))], extra: [[1, sides(cap([2.9, 18, 1.5], [4.1, 24, 0.7], 1, 0.8))]] }); } },
        { n: 'Frog', own: [C.lime, C.lemon, C.leaf], make: function () { return chibi({ kind: 6, belly: 1, y: 11.4, head: [8, 5.6, 6.2], ears: [sides(ball([4.2, 16.8, 1], 2.7))], extra: [[1, sides(ball([4.3, 17.2, 2.6], 1.5))]] }); } },
        { n: 'Chick', own: [C.lemon, C.orange, C.cherry], make: function () { return { L: [[0, any([ell([0, 7.4, 0], [7.2, 7.4, 6.6]), sides(ell([7, 7, 0], [1.8, 3.4, 3])), cap([0, 14.4, 0], [0.8, 17.2, -0.6], 1.2, 0.8)], 1)], [1, any([sides(ell([2.8, 0.8, 3.6], [2.2, 1.3, 2.8])), ell([0, 7.8, 6.6], [1.8, 1.1, 2])])]], head: ell([0, 7.4, 0], [7.2, 7.4, 6.6]), face: [9.4, 5.4, 11] }; } },
        { n: 'Duck', own: [C.lemon, C.orange, C.sky], make: function () { return { L: [[0, any([ell([0, 4.6, -1.4], [6.4, 5, 7.6]), cap([0, 6, -7], [0, 10, -10], 2.4, 1), ball([0, 13, 2], 5.4), sides(ell([6, 6, -1.6], [1.6, 2.8, 4.4]))], 1)], [1, ell([0, 11.6, 7.8], [2.9, 1.1, 2.6])]], head: ball([0, 13, 2], 5.4), face: [14, 4.4, 1] }; } },
        { n: 'Fox', own: [C.orange, C.snow, C.cocoa], make: function () { return chibi({ kind: 1, belly: 1, ears: [sides(cap([4.6, 15.6, 0], [6.2, 21, 0], 2.8, 0.6)), path([[0, 2, -4, 1.8], [-5, 2.6, -5.6, 2.6], [-7.4, 6, -4.6, 1.2]])], extra: [[2, sides(cap([5.8, 19.4, 0], [6.4, 21.6, 0], 1.6, 0.6))], [1, sides(ell([4.6, 9.4, 3.6], [2.6, 2.2, 2.6]))]] }); } },
        { n: 'Panda', own: [C.snow, C.ink, C.pink], make: function () { return chibi({ kind: 2, ears: [], extra: [[1, sides(ball([5.2, 17, 0], 2.6))], [1, sides(any([ell([4.3, 5, 2.6], [2.1, 2.6, 2.3]), ell([3.3, 0.9, 3.2], [2.4, 2, 2.8])], 0.6))]] }); } },
        { n: 'Penguin', own: [C.navy, C.snow, C.orange], make: function () { var b = any([ell([0, 7.6, 0], [6.8, 8.6, 6.2]), sides(ell([6.9, 7, 0], [1.5, 4, 2.4]))], 0.8); return { L: [[0, b], [1, onFront(b, blend2([ell2([0, -3], [4.6, 5]), sym2(at2(disc2(3), 2.2, 2.4))], 1), 7.6, 0.4)], [2, any([sides(ell([2.8, 0.8, 3.4], [2.2, 1.3, 2.8])), ell([0, 8.6, 6.3], [1.5, 0.9, 1.9])])]], head: grow(b, 0.4), face: [10.6, 4.6, 1] }; } },
        { n: 'Dino', own: [C.mint, C.lemon, C.orange], make: function () { return chibi({ kind: 1, belly: 1, ears: [cap([0, 2.6, -3.6], [0, 1.4, -9.6], 3, 0.8)], extra: [[2, any([cap([0, 18, -0.6], [0, 20.6, -1.4], 1.9, 0.5), cap([0, 16, -4.4], [0, 18, -6.6], 1.9, 0.5), cap([0, 11.6, -6], [0, 12.6, -8.6], 1.8, 0.5)])]] }); } },
        { n: 'Ghost', own: [C.snow, C.lilac, C.pink], make: function () { var b = function (x, y, z) { var r = Math.hypot(x, z), a = Math.atan2(z, x), R = 6 + (y < 7 ? (7 - y) * 0.16 * (1 + 0.55 * Math.cos(a * 7)) : 0); return y > 9 ? Math.hypot(r, y - 9) - 6 : (r - R) * 0.85; }; return { L: [[0, any([b, sides(cap([5.6, 9, 1.6], [8.4, 11.6, 2.6], 1.8, 1.3))], 1)]], head: b, face: [10, 4.8, 4] }; } },
        { n: 'Mushroom', own: [C.cream, C.cherry, C.snow], make: function () { var stem = turned(function (h) { return 4.8 - 1.2 * Math.sin(clamp(h / 9, 0, 1) * 3); }, 9.6, 1), top = function (x, y, z) { var r = Math.hypot(x, z); return Math.max(Math.hypot(r, (y - 8) * 0.95) - 8.4, (8 + (r - 4.2) * 0.95 - y) * 0.72); }; return { L: [[0, stem], [1, top], [2, less(any([ball([0, 16.8, 0], 2.4), ball([5.6, 13.8, 3], 1.9), ball([-5.2, 13.8, 3.8], 2), ball([1.4, 13.2, 7], 1.7), ball([-3, 13.6, -6], 2), ball([5, 13.2, -4.8], 1.8)]), grow(top, -1))]], head: stem, face: [4.8, 4, 1] }; } },
        { n: 'Star', own: [C.lemon, C.orange, C.pink], make: function () { var s = put(slab(in2(star2(5, 8.6, 4.9), -1), 3.4, 2.2), [0, 9.2, 0]); return { L: [[0, any([s, ell([0, 0.4, 0], [5, 3, 4.2])], 1)]], head: s, face: [9, 4.4, 1] }; } },
        { n: 'Heart', own: [C.cherry, C.pink, C.snow], make: function () { var s = put(pillow(at2(heart2(8.6), 0, 0), 1.6, 4), [0, 9.4, 0]); return { L: [[0, any([s, ell([0, 0.6, 0], [4.6, 3.6, 3.8])], 1)]], head: s, face: [10.4, 4.8, 1] }; } },
        { n: 'Rocket', own: [C.snow, C.cherry, C.sky], make: function () { var r = function (h) { return h < 3 ? 3.4 + 0.25 * h : 4.9 * Math.sqrt(Math.max(1 - Math.pow((h - 6) / 15, 2), 0.004)); }, b = turned(r, 20.4, 0.4); return { L: [[0, b], [1, less(turned(function (h) { return r(h) + 0.35; }, 21, 0.3), function (x, y, z) { return y - 14.6; })], [1, function (x, y, z) { var q = Math.hypot(x, z), a = Math.atan2(z, x), w = TAU / 4; a -= Math.round(a / w) * w; return Math.max(Math.abs(q * Math.sin(a)) - 0.9, q - 8.4 + 0.75 * y, 2 - q); }], [2, less(put(torus(2.5, 0.8), [0, 9.6, 4.6], 0, 1, 90), function () { return 9; })]], head: b, face: [9.6, 2.3, 0], porthole: [9.6, 2.4] }; } },
        { n: 'Race car', own: [C.cherry, C.ink, C.snow], make: function () { var b = any([put(slab(box2(5, 2.2, 1.6), 9.4, 1.6), [0, 3.6, 0]), ell([0, 5.4, -1], [4.2, 4.2, 5.4])], 1); return { L: [[0, any([b, put(slab(box2(5.4, 0.9, 0.6), 1.5, 0.6), [0, 8, -8.2]), sides(cap([3.4, 4, -8.2], [3.4, 8, -8.2], 0.9))], 0.4)], [1, sides(function (x, y, z) { return Math.max(Math.hypot(y - 2.3, Math.abs(z) - 5.6) - 2.4, Math.abs(x - 5.2) - 1.3); })], [2, function (x, y, z) { return Math.max(Math.abs(x) - 1.2, b(x, y, z) - 0.35, -0.8 - b(x, y, z), 4 - y); }], [1, onFront(b, sym2(at2(disc2(1), 2.7, 0)), 4, 0.4)]], head: b, face: [0, 1, 0] }; } },
        { n: 'Cactus', own: [C.leaf, C.orange, C.pink], make: function () { var ribs = function (f, n) { return function (x, y, z) { var d = f(x, y, z); return d > 2 ? d : d - 0.25 * Math.cos(Math.atan2(z, x) * n); }; }, b = ribs(cap([0, 6, 0], [0, 14.6, 0], 4.3, 4), 10); return { L: [[1, turned(function (h) { return 5 + 0.3 * h; }, 5.4, 0.6)], [0, any([b, path([[4, 8.6, 0, 1.7], [7.2, 10.8, 0, 1.7], [7.4, 14, 0, 1.6]]), path([[-4, 7, 0, 1.6], [-6.8, 9, 0, 1.6], [-7, 11.8, 0, 1.5]])], 0.6)], [2, any([ball([0, 19.2, 0], 1.6), ball([1.6, 18.6, 0.6], 1.3), ball([-1.6, 18.6, 0.6], 1.3), ball([0, 18.6, -1.5], 1.3)])]], head: b, face: [12, 3.8, 1] }; } }
      ];
      var FIG_NAMES = FIGS.map(function (f) { return f.n; });
      // How far out figure i touches the ground, at size 1: the pad under it has to be that big.
      function footOf(i, draft) {
        var F = FIGS[Math.round(i)], r = 0;
        if (F.foot) return F.foot;
        var M = new Model(); addFigure(M, '', '', i, 1, [0, 0, 0], 0, -1, true);
        M.entries.forEach(function (e) { for (var q = 0, t = e.tris; q < t.length; q += 3) if (t[q + 1] < 0.35) r = Math.max(r, Math.hypot(t[q], t[q + 2])); });
        return F.foot = r;
      }
      // Adds figure i to M on `bone`: size k, standing at [x, y, z], turned by `turn` degrees. paint: colour index for its skin, or -1.
      function addFigure(M, bone, id, i, k, at, turn, paint, draft) {
        var F = FIGS[Math.round(i)], cell = (draft ? 0.7 : 0.4), made = F.shape || (F.shape = F.make()), y0 = -0.6 / k, tag = 'fig' + F.n + cell + y0.toFixed(2);
        function place(t) { return shift(t, at, 0, turn || 0, 0, k); }
        made.L.forEach(function (l, j) {
          M.add('figure' + id + (j ? String.fromCharCode(97 + j) : ''), bone, l[0] === 0 ? tint(paint === undefined ? -1 : paint, F.own[0]) : hex(F.own[l[0]]), place(keep(tag + j, function () { var f = l[1]; return sculpt(function (x, y, z) { return Math.max(f(x, y, z), -y); }, [-12, y0, -13], [12, 27, 12], cell); })));
        });
        if (made.face[2]) face2(made.face[2], made.face[1]).forEach(function (g, j) {
          if (!g || j > 1) return;
          M.add(['figureInk', 'figureCheeks'][j] + id, bone, hex(j ? C.pink : C.ink), place(keep(tag + 'face' + j, function () { var f = onFront(made.head, g, made.face[0], j ? 0.4 : 0.55), q = made.face[1] + 1; return sculpt(f, [-q, made.face[0] - q, 0], [q, made.face[0] + q, 11], draft ? 0.4 : 0.26, { prop: 0 }); })));
        });
        if (made.porthole) M.add('figureInk' + id, bone, hex(C.sky), place(keep(tag + 'port', function () { return sculpt(onFront(made.head, disc2(made.porthole[1]), made.porthole[0], 0.4), [-3, 6, 0], [3, 13, 7], 0.3, { prop: 0 }); })));
      }
