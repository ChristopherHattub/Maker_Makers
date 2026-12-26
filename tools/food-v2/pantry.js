      // =======================================================================
      // Play food pantry (source: tools/food-v2/pantry.js): what every food generator shares. Faces and icing that follow a surface,
      // hats, little arms and feet, sprinkles, drips, bites and plates. Shapes are distance functions f(x, y, z), y up, the face looks along +z.
      // =======================================================================
      [['Cream', '#fff1d6'], ['Licorice', '#3a2630'], ['Cocoa', '#7a472c'], ['Golden', '#e3a04e'], ['Custard', '#f9cc58'], ['Dough', '#f2c98c'], ['Toast', '#b86f36'], ['Nori', '#27382f'],
        ['Berry red', '#ec4453'], ['Orange', '#ff9a3c'], ['Lemon', '#ffe15a'], ['Lime', '#a6d152'], ['Leaf', '#57ad4f'], ['Mint', '#a2e5c9'], ['Salmon', '#ff8c6b'], ['Sky', '#8fd2f7'],
        ['Blueberry', '#5670cf'], ['Grape', '#8357bd'], ['Lilac', '#ceb2f4'], ['Peach', '#ffc3a0'], ['Bubblegum', '#ff93b8'], ['Cherry', '#b41c3e'], ['Mushroom', '#d8bd9c'], ['Sugar', '#ffffff']].forEach(function (c, i) { COLORS[i] = c; });
      C = { cream: 0, ink: 1, cocoa: 2, golden: 3, custard: 4, dough: 5, toast: 6, nori: 7, red: 8, orange: 9, lemon: 10, lime: 11, leaf: 12, mint: 13, salmon: 14, sky: 15, blue: 16, grape: 17, lilac: 18, peach: 19, pink: 20, cherry: 21, tan: 22, sugar: 23 };
      var DEG = TAU / 360, GOLDEN = Math.PI * (3 - Math.sqrt(5));

      // ---- 2D drawing: (u, v), u to the right, v up ----
      function at2(f, x, y, rot, k) { var c = Math.cos((rot || 0) * DEG), s = Math.sin((rot || 0) * DEG); k = k || 1; return function (u, v) { u = (u - x) / k; v = (v - y) / k; return f(u * c + v * s, v * c - u * s) * k; }; }
      function or2() { var l = arguments.length === 1 && Array.isArray(arguments[0]) ? arguments[0] : Array.prototype.slice.call(arguments); return function (u, v) { var d = BIG; for (var i = 0; i < l.length; i++) d = Math.min(d, l[i](u, v)); return d; }; }
      function melt2(l, k) { return function (u, v) { var d = l[0](u, v); for (var i = 1; i < l.length; i++) d = smin(d, l[i](u, v), k); return d; }; }
      function cut2(f, g) { return function (u, v) { return Math.max(f(u, v), -g(u, v)); }; }
      function sym2(f) { return function (u, v) { return f(Math.abs(u), v); }; }
      function wide2(f, t) { return function (u, v) { return f(u, v) - t; }; }
      function line2(p, w) { var l = []; for (var i = 1; i < p.length; i++) l.push(rod2(p[i - 1], p[i], w, w)); return or2(l); }
      function arc2(x, y, r, a0, a1, w, n) { var p = []; for (var i = 0, m = n || 7; i <= m; i++) { var a = lerp(a0, a1, i / m) * DEG; p.push([x + r * Math.cos(a), y + r * Math.sin(a)]); } return line2(p, w); }
      function polar2(R, k) { return function (u, v) { return (Math.sqrt(u * u + v * v) - R(Math.atan2(v, u))) * (k || 0.85); }; } // outline from its radius at each angle

      // Many small shapes joined at once: like the kit's crowd(), with smaller cubes of space, which is quicker for seeds and sprinkles.
      function herd(list, k) {
        var S = 2.5, seen = new Map();
        return function (x, y, z) {
          var a = Math.floor(x / S), b = Math.floor(y / S), c = Math.floor(z / S), id = ((a + 500) * 1000 + b + 500) * 1000 + c + 500, near = seen.get(id), d, e, i;
          if (!near) {
            var v = list.map(function (f) { return f((a + 0.5) * S, (b + 0.5) * S, (c + 0.5) * S); }), m = BIG * 9;
            for (i = 0; i < v.length; i++) if (v[i] < m) m = v[i];
            near = list.filter(function (f, n) { return v[n] <= m + S * 1.8; }); seen.set(id, near);
          }
          d = near[0](x, y, z);
          for (i = 1; i < near.length; i++) { e = near[i](x, y, z); if (k && e < d + k) d = smin(d, e, k); else if (e < d) d = e; }
          return d;
        };
      }

      // ---- Surfaces ----
      function topOf(f, x, z, from) { var y = from || 120; for (var i = 0; i < 120 && y > 0; i++) { var d = f(x, y, z); if (d < 0.02) break; y -= Math.max(d * 0.8, 0.03); } return y; }
      function frontAt(f, x, y, from) { var z = from || 90; for (var i = 0; i < 120 && z > -60; i++) { var d = f(x, y, z); if (d < 0.02) break; z -= Math.max(d * 0.8, 0.03); } return z; }
      function sideAt(f, y, z, from) { var x = from || 90; for (var i = 0; i < 120 && x > 0; i++) { var d = f(x, y, z); if (d < 0.02) break; x -= Math.max(d * 0.8, 0.03); } return x; }
      function block(w, h, d, e) { return function (x, y, z) { var a = Math.max(Math.abs(x) - w + e, 0), b = Math.max(Math.abs(y - h / 2) - h / 2 + e, 0), c = Math.max(Math.abs(z) - d + e, 0); return Math.sqrt(a * a + b * b + c * c) - e; }; } // a rounded brick on the ground, w and d are half sizes
      function shiftScale(f, g) { return function (x, y, z) { return f(x / g, y / g, z / g) * g; }; }
      function mirrorX(f) { return function (x, y, z) { return f(Math.abs(x), y, z); }; }
      function dome(r, h, e) { return turned(function (y) { return r * Math.sqrt(Math.max(1 - Math.pow(y / h, 2), 0.0004)); }, h, e === undefined ? 0.8 : e); } // half a ball on the ground
      function flatly(g, y0, y1, e) { // a flat outline g(x, -z) from y0 to y1 with a soft top edge
        return function (x, y, z) { var a = g(x, -z) + e, b = y - y1 + e; return Math.max(Math.min(Math.max(a, b), 0) + Math.sqrt(Math.max(a, 0) * Math.max(a, 0) + Math.max(b, 0) * Math.max(b, 0)) - e, y0 - y); };
      }
      // A drawing g wrapped onto the skin of f. F: { at: where its middle is, tilt: 0 looks forward, 90 looks up, yaw }. It stands out mm proud and goes deep mm in.
      function decal(f, g, F, out, deep) {
        var a = (F.tilt || 0) * DEG, b = (F.yaw || 0) * DEG, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), p = F.at, m = (out - deep) / 2, h = (out + deep) / 2;
        return function (x, y, z) {
          x -= p[0]; y -= p[1]; z -= p[2];
          var u = cb * x - sb * z, w = sb * x + cb * z, v = ca * y - sa * w, n = sa * y + ca * w;
          if (n < -(F.back || 6)) return -n;
          var flat = g(u, v); if (flat > 2) return flat;
          var d = f(x + p[0], y + p[1], z + p[2]);
          return Math.max(flat + Math.max(d, 0) * 0.8, Math.abs(d - m) - h); // the sides lean in, so nothing hangs over
        };
      }
      function decalBox(F, w, h, d) { // corners of the box a decal of w x h (half sizes) needs
        var a = (F.tilt || 0) * DEG, b = (F.yaw || 0) * DEG, lo = [BIG, BIG, BIG], hi = [-BIG, -BIG, -BIG], c;
        for (var i = 0; i < 8; i++) { var u = i & 1 ? w : -w, v = i & 2 ? h : -h, n = i & 4 ? d : -(F.back || 6), y = v * Math.cos(a) + n * Math.sin(a), q = n * Math.cos(a) - v * Math.sin(a), P = [F.at[0] + u * Math.cos(b) + q * Math.sin(b), F.at[1] + y, F.at[2] + q * Math.cos(b) - u * Math.sin(b)]; for (c = 0; c < 3; c++) { lo[c] = Math.min(lo[c], P[c]); hi[c] = Math.max(hi[c], P[c]); } }
        lo[1] = Math.max(lo[1], 0);
        return [lo, hi];
      }

      // ---- The cook: adds sculpted pieces to a model and remembers them ----
      // o: { cell, prop, at, turn }. key: everything the shape depends on
      function Cook(M, draft, size) { this.M = M; this.draft = draft; this.cell = clamp(size / 120, 0.42, 0.85); }
      Cook.prototype.shape = function (key, f, lo, hi, o) {
        var cell = (o && o.cell) || this.cell, draft = this.draft;
        if (draft) cell = Math.max(cell * 1.9, 0.62);
        return keep([key, cell].concat(lo, hi).join(), function () { return sculpt(typeof f === 'function' && f.make ? f.make() : f, lo, hi, cell, o); });
      };
      Cook.prototype.add = function (name, bone, color, key, f, lo, hi, o) {
        var t = this.shape(name + key, f, lo, hi, o);
        this.M.add(name, bone, color, this.set(t, o));
        return this;
      };
      // this.at, this.turn and this.tip: where the food that is being made stands (degrees about y and x), unless the piece says otherwise
      Cook.prototype.set = function (t, o) { var at = (o && o.at) || this.at, turn = o && o.turn !== undefined ? o.turn : this.turn; return at || turn || this.tip ? shift(t, at || [0, 0, 0], this.tip || 0, turn || 0, 0) : t; };
      // A flat piece cut from the drawing g, r: how far it reaches
      Cook.prototype.flat = function (name, bone, color, key, g, r, y0, y1, bevel, o) {
        var cell = (this.draft ? 1.9 : 1) * ((o && o.cell) || clamp(r / 90, 0.3, 0.6));
        this.M.add(name, bone, color, this.set(keep([name, key, r, y0, y1, bevel, cell].join(), function () { return prism(cutout(typeof g.make === 'function' ? g.make() : g, [-r, -r], [r, r], cell, { tol: 0.025, exact: !!(o && o.exact) }), y0, y1, bevel); }), o));
        return this;
      };
      // Rounds off the upper part of a turned bun (from share t0 of its height h): r^2 / R^2 + u^n = 1. A profile alone gives steps on the flat top.
      function domed(low, R, h, t0, n) {
        var y0 = t0 * h, H = h - y0;
        return function (x, y, z) {
          if (y < y0) return low(x, y, z);
          var r = Math.max(Math.hypot(x, z), 1e-3), u = (y - y0) / H, F = r * r / (R * R) + Math.pow(u, n) - 1;
          return F / Math.max(Math.hypot(2 * r / (R * R), n * Math.pow(u, n - 1) / H), 0.4 / R);
        };
      }
      function later(make) { var f = function () {}; f.make = make; return f; } // a shape that is only worked out when it is not remembered

      // ---- Faces ----
      var FACES = ['No face', 'Happy', 'Laughing', 'Sleepy', 'Winking', 'Kitty', 'Surprised', 'In love', 'Cheeky', 'Starry', 'Shy', 'Grumpy', 'Cool'];
      function faceArt(k) { // drawn with the eyes 2 units apart
        var eye = ell2([1, 0], [0.3, 0.38]), shine = or2(at2(disc2(0.12), 0.89, 0.14), at2(disc2(0.065), 1.1, -0.13)), shine2 = or2(shine, at2(disc2(0.12), -1.11, 0.14), at2(disc2(0.065), -0.9, -0.13)), w = 0.085;
        var smile = arc2(0, -0.18, 0.27, 200, 340, w), cheeks = sym2(ell2([1.58, -0.42], [0.34, 0.21])), open = function (s) { return cut2(at2(ell2([0, 0], [0.36 * s, 0.46 * s]), 0, -0.24), function (u, v) { return -0.24 - v; }); };
        if (k === 1) return { ink: or2(sym2(eye), smile), shine: shine2, cheeks: cheeks };
        if (k === 2) return { ink: or2(sym2(arc2(1, -0.12, 0.31, 15, 165, w * 1.15)), open(1.25)), red: function (u, v) { return Math.max(ell2([0, -0.72], [0.36, 0.26])(u, v), open(1.25)(u, v) + 0.07); }, cheeks: cheeks };
        if (k === 3) return { ink: or2(sym2(arc2(1, 0.12, 0.3, 200, 340, w * 1.1)), at2(ell2([0, 0], [0.15, 0.17]), 0, -0.36)), cheeks: cheeks };
        if (k === 4) return { ink: or2(at2(eye, -2, 0), arc2(1, -0.1, 0.3, 10, 170, w * 1.15), smile), shine: at2(shine, -2, 0), cheeks: cheeks };
        if (k === 5) return { ink: or2(sym2(eye), sym2(arc2(0.2, -0.22, 0.2, 180, 350, w)), sym2(line2([[1.42, -0.28], [2.02, -0.16]], w * 0.8)), sym2(line2([[1.42, -0.48], [2.02, -0.54]], w * 0.8))), shine: shine2 };
        if (k === 6) return { ink: or2(sym2(eye), at2(ell2([0, 0], [0.18, 0.23]), 0, -0.45)), shine: shine2, cheeks: cheeks };
        if (k === 7) return { ink: smile, shine: sym2(at2(wide2(heart2(0.42), 0.1), 1, 0)), red: sym2(at2(heart2(0.4), 1, 0)), cheeks: cheeks };
        if (k === 8) return { ink: or2(sym2(eye), line2([[-0.36, -0.24], [-0.14, -0.33], [0.14, -0.33], [0.36, -0.24]], w)), pink: cut2(at2(ell2([0, 0], [0.2, 0.34]), 0.05, -0.42), function (u, v) { return -0.37 - v; }), shine: shine2, cheeks: cheeks };
        if (k === 9) return { ink: open(0.85), gold: sym2(at2(star2(5, 0.46, 0.24), 1, 0.02)), cheeks: cheeks };
        if (k === 10) return { ink: or2(sym2(at2(eye, -0.12, 0)), line2([[-0.16, -0.34], [0, -0.28], [0.16, -0.34]], w)), shine: sym2(at2(disc2(0.12), 0.8, 0.14)), cheeks: sym2(ell2([1.5, -0.4], [0.5, 0.26])) };
        if (k === 11) return { ink: or2(sym2(eye), sym2(line2([[0.62, 0.42], [1.34, 0.72]], w * 1.2)), arc2(0, -0.62, 0.27, 25, 155, w)), shine: shine2, cheeks: cheeks };
        if (k === 12) return { ink: or2(sym2(at2(function (u, v) { return Math.max(box2(0.62, 0.42, 0.3)(u, v), v - 0.3); }, 0.82, -0.02)), box2(1.72, 0.09, 0.05), at2(smile, 0.1, -0.22)), shine: or2(line2([[-1.1, -0.1], [-0.86, 0.14]], 0.07), line2([[0.55, -0.1], [0.79, 0.14]], 0.07)), cheeks: sym2(ell2([1.72, -0.5], [0.28, 0.18])) };
        return {};
      }
      // f: skin, F: decal frame, s: half the distance between the eyes in mm. o.deep: how far it goes in, o.light: pale eyes for dark food
      function dim(c) { return parseInt(c.slice(1, 3), 16) * 0.3 + parseInt(c.slice(3, 5), 16) * 0.59 + parseInt(c.slice(5, 7), 16) * 0.11 < 92; } // too dark for a dark face
      Cook.prototype.face = function (bone, f, F, s, kind, key, o) {
        kind = Math.round(kind); o = o || {};
        if (!kind) return this;
        F = Object.assign({}, F, { back: F.back || Math.max(6, s * 1.7) });
        var art = faceArt(kind), self = this, B = decalBox(F, s * 2.4, s * 1.25, o.reach || 8), n = bone.replace(/\D/g, ''), colors = { ink: o.light ? '#fff4e4' : hex(C.ink), red: '#f0325a', pink: '#ff7f98', gold: '#ffcf3f', cheeks: o.cheeks || '#ff86a4', shine: o.light && kind !== 7 ? hex(C.ink) : '#ffffff' }, d = o.deep || 1.2;
        Object.keys(art).forEach(function (k) {
          var g = at2(art[k], 0, 0, 0, s), out = k === 'cheeks' ? 0.4 : k === 'red' ? 0.95 : k === 'shine' && kind !== 7 ? 0.95 : 0.65;
          self.add('face_' + k + n, bone, colors[k], [key, kind, s, d, F.at, F.tilt, F.yaw].join(), decal(f, g, F, out, k === 'shine' && kind !== 7 ? 0.1 : d), B[0], B[1], { cell: Math.max(0.26, Math.min(0.36, s * 0.07)), prop: o.deep ? 0.9 : 0, at: o.at, turn: o.turn });
        });
        return this;
      };

      // ---- Hats and other things on top ----
      var HATS = ['Nothing', 'Bow', 'Blossom', 'Chef hat', 'Crown', 'Party hat', 'Heart', 'Sprout', 'Ladybird', 'Cat ears', 'Bunny ears', 'Top hat', 'Unicorn'];
      // f: skin of the food, p: [x, z] of the spot, s: size (about the hat's radius in mm). Ears spread to both sides by `spread`.
      Cook.prototype.hat = function (bone, f, p, s, kind, key, o) {
        kind = Math.round(kind); o = o || {};
        if (!kind) return this;
        var self = this, y = topOf(f, p[0], p[1]), sink = s * 0.55, x0 = p[0], z0 = p[1], n = bone.replace(/\D/g, '');
        function add(name, color, g, w, h, opt) { self.add(name + n, bone, color, [key, 'hat', kind, s, p, o.spread].join(), g, [x0 - w, Math.max(y - sink, 0.4), z0 - w], [x0 + w, y + h, z0 + w], Object.assign({ cell: Math.max(0.34, s * 0.045), prop: 0.85, at: o.at, turn: o.turn }, opt)); }
        function T(r, h, e) { return put(turned(r, h, e), [x0, y - s * 0.3, z0]); }
        if (kind === 1) {
          var tilt = -8, loop = function (u, v) { u = Math.abs(u); return ell2([0.62, 0.05], [0.52, 0.4])(u, v) + 0.12 * Math.max(0, 0.4 - u); };
          add('hat', hex(C.red), put(any([slab(at2(loop, 0, 0, 0, s), s * 0.27, s * 0.2), put(mirrorX(slab(at2(poly2([[0.05, 0.1], [0.75, -0.62], [0.36, -0.72], [0.05, -0.3]]), 0, 0, 0, s), s * 0.16, 0.6)), [0, 0, 0])], 1), [x0, y + s * 0.36, z0], tilt), s * 1.4, s);
          add('hatTrim', hex(C.pink), put(ell([0, 0, 0], [s * 0.24, s * 0.27, s * 0.38]), [x0, y + s * 0.38, z0]), s * 0.7, s * 0.8);
        } else if (kind === 2) {
          add('hat', hex(C.sugar), function (x, yy, z) { x -= x0; z -= z0; yy -= y; var a = Math.atan2(z, x), r = Math.hypot(x, z), R = s * (0.62 + 0.34 * Math.abs(Math.cos(a * 2.5))); return Math.max((r - R) * 0.75, Math.abs(yy - s * 0.04 - 0.16 * r) - s * 0.15) - s * 0.05; }, s * 1.1, s * 0.6);
          add('hatTrim', hex(C.custard), ell([x0, y + s * 0.18, z0], [s * 0.3, s * 0.26, s * 0.3]), s * 0.5, s * 0.7);
        } else if (kind === 3) {
          add('hat', hex(C.sugar), any([T(function () { return s * 0.62; }, s * 1.1, 0.5), put(function (x, yy, z) { var a = Math.atan2(z, x); return ell([0, 0, 0], [s * 0.98, s * 0.55, s * 0.98])(x, yy, z) - s * 0.07 * Math.cos(a * 7); }, [x0, y + s * 0.98, z0])], s * 0.12), s * 1.2, s * 1.8);
          add('hatTrim', hex(C.sky), put(turned(function () { return s * 0.68; }, s * 0.24, 0.4), [x0, y + s * 0.12, z0]), s, s * 0.6);
        } else if (kind === 4) {
          add('hat', hex(C.custard), function (x, yy, z) { x -= x0; z -= z0; yy -= y; var a = Math.atan2(z, x), r = Math.hypot(x, z), top = s * (0.42 + 0.5 * Math.pow(saw(a / TAU * 5 + 0.25), 1)), R = s * (0.66 + 0.1 * yy / s); return Math.max(Math.abs(r - R) - s * 0.13, (yy - top) * 0.7, -s * 0.5 - yy) - 0.2; }, s * 1.1, s * 1.2);
          add('hatTrim', hex(C.red), function (x, yy, z) { x -= x0; z -= z0; yy -= y; var a = Math.atan2(z, x), w = TAU / 5, b = (((a + TAU * 0.55) % w) + w) % w - w / 2, r = Math.hypot(x, z), q = [r * Math.cos(b), r * Math.sin(b)]; return Math.hypot(q[0] - s * 0.78, q[1], yy - s * 0.26) - s * 0.15; }, s * 1.2, s * 0.6);
        } else if (kind === 5) {
          var cone = T(function (q) { return s * (0.72 - 0.42 * q / s); }, s * 1.65, 0.4);
          add('hat', hex(C.pink), cone, s, s * 1.6);
          add('hatTrim', hex(C.lemon), function (x, yy, z) { var a = Math.atan2(z - z0, x - x0), b = Math.abs((((yy - y) / s * 2.2 + a / TAU) % 1 + 1) % 1 - 0.5) * s * 0.42 - s * 0.075; return Math.min(Math.max(b, Math.abs(cone(x, yy, z)) - 0.45, yy - y - s * 1.2), Math.hypot(x - x0, yy - y - s * 1.42, z - z0) - s * 0.24); }, s, s * 1.8);
        } else if (kind === 6) add('hat', hex(C.red), put(slab(heart2(s * 0.85), s * 0.3, s * 0.22), [x0, y + s * 0.62, z0]), s * 1.1, s * 1.7);
        else if (kind === 7) {
          add('hatTrim', hex(C.leaf), any([cap([x0, y - s * 0.4, z0], [x0, y + s * 0.55, z0], s * 0.13), put(mirrorX(put(slab(at2(function (u, v) { return Math.max(Math.hypot(u, v - 0.4) - 0.62, Math.hypot(u, v + 0.4) - 0.62); }, 0, 0, 0, s * 1.05), s * 0.15, 0.6), [s * 0.44, s * 0.3, 0], 38)), [x0, y + s * 0.55, z0])], 0.8), s * 1.3, s * 1.8, { prop: 0.6 });
        } else if (kind === 8) {
          var bug = ell([x0, y + s * 0.12, z0], [s * 0.62, s * 0.5, s * 0.72]);
          add('hat', hex(C.red), bug, s, s * 0.9);
          add('hatTrim', hex(C.ink), any([ell([x0, y + s * 0.12, z0 + s * 0.6], [s * 0.38, s * 0.36, s * 0.32]), decal(bug, or2(box2(s * 0.05, s, 0.1), sym2(at2(disc2(s * 0.13), s * 0.28, s * 0.18)), sym2(at2(disc2(s * 0.12), s * 0.3, -s * 0.24))), { at: [x0, y + s * 0.4, z0], tilt: 90, back: s * 0.4 }, 0.5, 1), mirrorX2(cap([x0 + s * 0.14, y + s * 0.3, z0 + s * 0.68], [x0 + s * 0.3, y + s * 0.78, z0 + s * 0.8], s * 0.07, s * 0.1), x0)]), s * 1.1, s);
        } else if (kind === 9 || kind === 10) {
          var sp = o.spread || s * 1.1, tall = kind === 10, yy = topOf(f, x0 + sp, z0), rot = tall ? -10 : -20, ear = tall ? function (u, v) { return ell2([0, 0.62], [0.36, 1.12])(u, v); } : function (u, v) { return poly2([[-0.62, -0.5], [0.62, -0.5], [0.1, 0.78]])(u, v) - 0.16; }, y1 = Math.min(y, yy);
          for (var tr = 0; tr < 12 && yy < y * 0.6; tr++) { sp *= 0.9; yy = topOf(f, x0 + sp, z0); } // ears never stand beside the food
          if (yy < y * 0.6) yy = y; y1 = Math.min(y, yy);
          var both = function (g, half, e, dz, kk) { return mirrorX2(put(slab(at2(g, 0, 0, 0, s * (kk || 1)), half, e), [x0 + sp, yy + s * (tall ? 0.1 : 0.28), z0 + dz], rot), x0); };
          [['hat', o.ear || hex(C.sugar), both(ear, s * 0.27, s * 0.2, 0)], ['hatTrim', hex(C.pink), both(tall ? function (u, v) { return ear(u, v) + 0.17; } : function (u, v) { return ear(u, v) + 0.2; }, s * 0.12, 0.3, s * 0.22)]].forEach(function (q) {
            self.add(q[0] + n, bone, q[1], [key, 'ears', kind, s, p, sp].join(), q[2], [x0 - sp - s * 1.4, Math.max(y1 - s * 0.7, 0.4), z0 - s], [x0 + sp + s * 1.4, yy + s * (tall ? 2.3 : 1.6), z0 + s], { cell: Math.max(0.34, s * 0.05), prop: 0.85, at: o.at, turn: o.turn });
          });
        } else if (kind === 11) {
          add('hat', hex(C.ink), any([put(turned(function () { return s * 1.02; }, s * 0.24, 0.5), [x0, y - s * 0.02, z0]), T(function (q) { return s * (0.6 + 0.06 * q / s); }, s * 1.6, 0.5)], 0.6), s * 1.3, s * 1.6);
          add('hatTrim', hex(C.red), put(turned(function () { return s * 0.69; }, s * 0.26, 0.3), [x0, y + s * 0.28, z0]), s, s * 0.8);
        } else {
          add('hat', hex(C.custard), function (x, q, z) { var h = q - y, a = Math.atan2(z - z0, x - x0), r = Math.hypot(x - x0, z - z0); return Math.max((r - s * 0.36 * (1 - h / (s * 1.95)) - s * 0.045 * Math.cos((h / s * 3.2 + a / TAU) * TAU)) * 0.85, h - s * 1.75); }, s * 0.8, s * 2);
          add('hatTrim', hex(C.lilac), mirrorX2(any([ball([x0 + s * 0.5, y - s * 0.02, z0], s * 0.36), ball([x0 + s * 0.22, y + s * 0.1, z0 + s * 0.38], s * 0.3), ball([x0 + s * 0.26, y + s * 0.05, z0 - s * 0.38], s * 0.32)], 0.4), x0), s * 1.1, s * 0.7);
        }
        return this;
      };
      function mirrorX2(f, x0) { return function (x, y, z) { return f(x0 + Math.abs(x - x0), y, z); }; }

      // ---- Little feet and arms ----
      var LIMBS = ['None', 'Feet', 'Feet and arms', 'Waving'];
      Cook.prototype.limbs = function (bone, f, y, s, kind, color, key, o) { // y: height of the shoulders, s: size
        kind = Math.round(kind); o = o || {};
        if (!kind) return this;
        var x = o.stance || s * 1.5, z = Math.max(frontAt(f, x, s * 0.5), 0), l = [mirrorX(ell([x, s * 0.25, z + s * 0.25], [s * 0.85, s * 0.72, s * 1.15]))], X = sideAt(f, y, 0), n = bone.replace(/\D/g, '');
        if (kind === 2) l.push(mirrorX(cap([X - s, y - s * 0.4, s * 0.3], [X + s * 0.95, y + s * 1.75, s * 0.5], s * 0.42, s * 0.56)));
        if (kind === 3) { l.push(cap([X - s, y - s * 0.4, s * 0.3], [X + s, y + s * 2.4, s * 0.5], s * 0.42, s * 0.56)); l.push(cap([-X + s, y - s * 0.4, s * 0.3], [-X - s * 0.95, y + s * 1.75, s * 0.5], s * 0.42, s * 0.56)); }
        var W = X + s * 2.2;
        this.add('limbs' + n, bone, color, [key, kind, y, s, x].join(), l[0], [-W, 0, -s * 1.2], [W, s * 1.4, z + s * 2], { cell: 0.42, at: o.at, turn: o.turn });
        if (kind > 1) this.add('arms' + n, bone, color, [key, kind, y, s, 'a'].join(), any(l.slice(1)), [-W, Math.max(0, y - s * 0.9), -s * 1.2], [W, y + s * 3.4, s * 1.6], { cell: 0.42, prop: 0.75, at: o.at, turn: o.turn });
        return this;
      };

      // ---- Soft flat food from an outline ----
      // g: the outline (2D distance), r: how far in from the edge it curves, ry: height of that curve, cy: height of its middle. Flat on top further in.
      function puff(g, r, ry, cy) {
        var k = r / ry;
        return function (x, y, z) { var a = Math.max(g(x, -z) + r, 0), b = (y - cy) * k, d = Math.sqrt(a * a + b * b); return (d - r) * (d < 1e-3 ? 1 : Math.sqrt(a * a + b * b) / Math.sqrt(a * a + b * b * k * k)); };
      }
      // A drawing lying on top of f, on the upward side only
      function onTop(f, g, out, deep) { var m = (out - deep) / 2, h = (out + deep) / 2; return function (x, y, z) { var d = f(x, y, z), e = Math.abs(d - m) - h; return e > 2 ? e : Math.max(g(x, -z) + Math.max(d, 0) * 0.8, e); }; }
      function sector2(a0, a1) { // the wedge between two angles (degrees), less than half a turn
        var x0 = Math.cos(a0 * DEG), y0 = Math.sin(a0 * DEG), x1 = Math.cos(a1 * DEG), y1 = Math.sin(a1 * DEG);
        return function (u, v) { return Math.max(y0 * u - x0 * v, x1 * v - y1 * u); };
      }
      // Copies of a finished piece: list of [x, y, z, turn, scale]
      function copies(t, list) { return merge(list.map(function (q) { return shift(t, [q[0], q[1], q[2]], 0, q[3] || 0, 0, q[4] || 1); })); }

      // ---- Icing, sprinkles, bites ----
      function wavy(n, seed, deep) { // 0..deep: how far the icing runs down at each angle
        var F = rng(seed), l = [], i;
        for (i = 0; i < n; i++) l.push([(i + 0.2 + F() * 0.6) / n * TAU, (0.55 + F() * 0.35) * Math.PI / n * 1.25, 0.35 + F() * 0.65]);
        return function (a) { var b = 0; for (var i = 0; i < l.length; i++) { var d = Math.abs(a - l[i][0]) % TAU; if (d > Math.PI) d = TAU - d; d /= l[i][1]; if (d < 1) b = Math.max(b, l[i][2] * Math.sqrt(Math.cos(d * Math.PI / 2))); } return b * deep; };
      }
      // Spots on the skin of f seen from above, `gap` mm apart. ok(x, y, z) may refuse. Returns [x, y, z, steepness, 0..1]
      function strew(f, w, d, n, gap, seed, ok, steep) {
        var F = rng(seed), out = [], i, cellAt = {}, g = Math.max(gap, 0.5);
        for (i = 0; i < n * 14 && out.length < n; i++) {
          var x = (F() * 2 - 1) * w, z = (F() * 2 - 1) * d, a = Math.round(x / g), b = Math.round(z / g), bad = false;
          for (var j = -1; j < 2 && !bad; j++) for (var k = -1; k < 2 && !bad; k++) (cellAt[(a + j) + ',' + (b + k)] || []).forEach(function (q) { if (Math.hypot(q[0] - x, q[2] - z) < gap) bad = true; });
          if (bad) continue;
          var y = topOf(f, x, z); if (y < 0.6) continue;
          var s = Math.hypot(topOf(f, x + 0.5, z) - y, topOf(f, x, z + 0.5) - y) * 2;
          if (s > (steep || 0.9) || (ok && !ok(x, y, z))) continue;
          var q = [x, y, z, s, F()]; out.push(q); (cellAt[a + ',' + b] = cellAt[a + ',' + b] || []).push(q);
        }
        return out;
      }
      var SPRINKLES = ['None', 'Rainbow', 'Dots', 'Hearts', 'Stars', 'Crumbs', 'Coconut', 'Pearls'];
      // Puts sprinkles of kind k on the spots, in up to three colours. s: size
      Cook.prototype.sprinkle = function (bone, f, spots, k, s, colors, key, o) {
        if (!k || !spots.length) return this;
        var self = this, sets = [[], [], []], many = k === 5 || k === 6 || k === 7 ? 1 : 3, n = bone.replace(/\D/g, ''), lo = [[BIG, BIG, BIG], [BIG, BIG, BIG], [BIG, BIG, BIG]], hi = lo.map(function () { return [-BIG, -BIG, -BIG]; });
        spots.forEach(function (q, i) {
          var j = i % many, a = q[4] * TAU, c = Math.cos(a), d = Math.sin(a), e = s * 1.5, x1 = q[0] + c * e, z1 = q[2] + d * e, x2 = q[0] - c * e, z2 = q[2] - d * e, g, r = s * 2.6;
          if (k === 1) g = cap([x1, topOf(f, x1, z1, q[1] + 6) + s * 0.15, z1], [x2, topOf(f, x2, z2, q[1] + 6) + s * 0.15, z2], s * 0.62);
          else if (k === 2) g = ball([q[0], q[1] + s * 0.1, q[2]], s * 0.85);
          else if (k === 7) g = ball([q[0], q[1] + s * 0.15, q[2]], s * 1.05);
          else if (k === 3 || k === 4) { var art = at2(k === 3 ? heart2(s * 1.55) : star2(5, s * 1.75, s * 0.85), 0, 0, (q[4] - 0.5) * 60); g = decal(f, art, { at: [q[0], q[1], q[2]], tilt: 90, back: 5 }, 0.9, 1); }
          else if (k === 5) g = put(ell([0, 0, 0], [s * (0.8 + q[4] * 0.6), s * 0.75, s * (1.3 - q[4] * 0.5)]), [q[0], q[1], q[2]], 0, 1, 0, q[4] * 360);
          else g = put(slab(box2(s * 1.5, s * 0.45, s * 0.4), s * 0.45, 0.3), [q[0], q[1] + s * 0.1, q[2]], 0, 1, 90, q[4] * 360);
          sets[j].push(g);
          for (var t = 0; t < 3; t++) { lo[j][t] = Math.min(lo[j][t], q[t] - r); hi[j][t] = Math.max(hi[j][t], q[t] + r); }
        });
        sets.forEach(function (l, j) { if (l.length) { lo[j][1] = Math.max(lo[j][1], 0); self.add('sprinkles' + n + (many > 1 ? 'abc'[j] : ''), bone, colors[j], [key, k, s, spots.length, spots[0].join(), many].join(), herd(l), lo[j], hi[j], { cell: 0.36, prop: 0, at: o && o.at, turn: o && o.turn }); } });
        return this;
      };
      // Scalloped bite marks from above: a: angle (degrees, 90 is away from you), d: distance of the bite's middle, r: its size
      function biteAt(a, d, r) {
        var x = Math.cos(a * DEG) * d, y = Math.sin(a * DEG) * d, l = [disc2(r * 0.86)], i;
        for (i = 0; i < 9; i++) l.push(at2(disc2(r * 0.3), Math.cos(i / 9 * TAU + a * DEG) * r * 0.82, Math.sin(i / 9 * TAU + a * DEG) * r * 0.82));
        return at2(or2(l), x, y);
      }
      function without(f, bite, t) { return bite ? function (x, y, z) { var d = f(x, y, z); return d > 2 ? d : Math.max(d, (t || 0) - bite(x, -z, y)); } : f; }

      // ---- Plates ----
      var PLATES = ['Nothing', 'Round plate', 'Flower plate', 'Heart plate', 'Checked napkin', 'Wooden board', 'Cloud plate'];
      // Adds a separate plate under the food, big enough for a circle of radius r. Returns how high the food stands on it.
      Cook.prototype.plate = function (kind, r, color, key) {
        kind = Math.round(kind);
        if (!kind) return 0;
        var R = r + 9, M = this.M, cell = this.draft ? 0.9 : 0.45, b = 'plate', g, rim = 4.5, own = [0, C.sky, C.pink, C.red, C.red, C.golden, C.mint][kind], main = tint(color, own), second = main === hex(C.sugar) ? hex(C.sky) : hex(C.sugar), tag = [kind, R.toFixed(1), cell].join();
        if (kind === 1) g = disc2(R);
        else if (kind === 2) { R += 2; g = polar2(function (a) { return R * (0.945 + 0.055 * Math.cos(a * 10)); }); }
        else if (kind === 3) { R *= 1.2; g = at2(wide2(heart2(R), 2), 0, -R * 0.06); }
        else if (kind === 4) { var s = R * 0.9; g = box2(s, s, 2); }
        else if (kind === 5) g = or2(box2(R, R * 0.86, 7), at2(box2(9, 8, 5), R + 6, 0));
        else { R += 3; g = or2(disc2(R * 0.82), at2(disc2(R * 0.5), R * 0.62, -R * 0.18), at2(disc2(R * 0.5), -R * 0.62, -R * 0.18), at2(disc2(R * 0.48), -R * 0.36, R * 0.5), at2(disc2(R * 0.5), R * 0.34, R * 0.5), at2(disc2(R * 0.42), 0, -R * 0.56)); }
        var E = R * 1.3 + 10;
        function flat(name, c, f, y0, y1, bevel) { M.add(name, b, c, keep(name + tag, function () { return prism(cutout(f, [-E, -E], [E, E], cell, { tol: 0.03 }), y0, y1, bevel); })); }
        if (kind === 4) {
          var q = R * 1.8 / 9; flat('plate', main, g, 0, 1.6, 0.4);
          flat('plateRim', second, function (u, v) { var i = Math.floor(u / q + 4.5), j = Math.floor(v / q + 4.5); return Math.max((i + j) & 1 ? 0.3 : Math.max(Math.abs(u / q + 4 - i), Math.abs(v / q + 4 - j)) * q - q / 2 + 0.06, g(u, v) + 0.7); }, 1.3, 2);
          return 2;
        }
        if (kind === 5) {
          flat('plate', main, cut2(g, at2(disc2(3), R + 8, 0)), 0, 4, 0.8);
          flat('plateRim', hex(C.toast), function (u, v) { return Math.max(Math.abs((((v + 1.6 * Math.sin(u / 17)) / 9 % 1) + 1) % 1 - 0.5) * 9 - 0.55, g(u, v) + 3); }, 3.6, 4.4);
          return 4.4;
        }
        flat('plate', main, g, 0, 2.2);
        M.add('plateEdge', b, main, keep('edge' + tag, function () { return prism(cutout(function (u, v) { var d = g(u, v); return Math.max(d + 0.02, -d - rim); }, [-E, -E], [E, E], cell, { tol: 0.03 }), 1.9, 3.8, 0.9); }));
        flat('plateRim', second, function (u, v) { return Math.abs(g(u, v) + rim / 2) - 0.7; }, 3.5, 4.4, 0.2);
        return 2.2;
      };
      // Where everything goes on the print bed: the food at 0, the plate next to it. r: how far the food reaches sideways
      function layOut(M, bones, lift, r) {
        M.L.print = {}; M.L.lift = lift;
        var w = 0; M.entries.forEach(function (e) { if (e.bone === 'plate') for (var i = 0; i < e.tris.length; i += 3) w = Math.max(w, -e.tris[i], 0); });
        bones.forEach(function (b) { M.L.print[b[0]] = [[(b[1] || [0, 0, 0])[0], (b[1] || [0, 0, 0])[1] - lift, (b[1] || [0, 0, 0])[2]]].concat(b.slice(2)); });
        if (w) M.L.print.plate = [[r + w + 6, 0, 0]];
        return M;
      }
