      // =======================================================================
      // Holiday kit, flat models (source: tools/holiday/flat.js): outlines g(x, y) (2D distance in mm, negative inside) cut into crisp plates,
      // with real font lettering from shared/fonts-text.js. Plates lie on the bed: x right, y of the outline points away from the viewer.
      // =======================================================================
      function union2() { var l = arguments; return function (x, y) { var d = l[0](x, y); for (var i = 1; i < l.length; i++) d = Math.min(d, l[i](x, y)); return d; }; }
      function minus2(a, b) { return function (x, y) { return Math.max(a(x, y), -b(x, y)); }; }
      function meet2(a, b) { return function (x, y) { return Math.max(a(x, y), b(x, y)); }; }
      function move2(g, dx, dy, deg, k) {
        var c = Math.cos((deg || 0) * TAU / 360), s = Math.sin((deg || 0) * TAU / 360); k = k || 1;
        return function (x, y) { x = (x - dx) / k; y = (y - dy) / k; return g(c * x + s * y, c * y - s * x) * k; };
      }
      function line2(pts) { var l = []; for (var i = 1; i < pts.length; i++) l.push(rod2(pts[i - 1], pts[i], pts[i - 1][2], pts[i][2])); return function (x, y) { var d = BIG; for (var i = 0; i < l.length; i++) d = Math.min(d, l[i](x, y)); return d; }; }
      function ring2(r, w) { return function (x, y) { return Math.abs(Math.sqrt(x * x + y * y) - r) - w / 2; }; }

      // Closed loops of g = 0 inside a box, solid on the left (outer loops run counter-clockwise, holes clockwise), without needless points.
      function outline(g, box, c) {
        var x0 = box[0] - 0.0137, y0 = box[1] - 0.0193, w = Math.ceil((box[2] - x0) / c) + 1, h = Math.ceil((box[3] - y0) / c) + 1, v = new Float32Array(w * h), i, j, next = {}, at = {};
        for (j = 0; j < h; j++) for (i = 0; i < w; i++) { var d = i && j && i < w - 1 && j < h - 1 ? g(x0 + i * c, y0 + j * c) : 1; v[j * w + i] = Math.abs(d) < 1e-4 ? 1e-4 : d; }
        function pt(i, j, up) { // crossing on the edge from node (i, j) to the right or up
          var k = (j * w + i) * 2 + (up ? 1 : 0);
          if (!at[k]) { var a = v[j * w + i], b = v[(up ? j + 1 : j) * w + (up ? i : i + 1)], t = clamp(a / (a - b), 0.02, 0.98); at[k] = [x0 + (i + (up ? 0 : t)) * c, y0 + (j + (up ? t : 0)) * c]; }
          return k;
        }
        for (j = 0; j < h - 1; j++) for (i = 0; i < w - 1; i++) {
          var s = [v[j * w + i] < 0, v[j * w + i + 1] < 0, v[(j + 1) * w + i + 1] < 0, v[(j + 1) * w + i] < 0], m = s[0] + s[1] + s[2] + s[3];
          if (m === 0 || m === 4) continue;
          var e = [pt.bind(null, i, j, false), pt.bind(null, i + 1, j, true), pt.bind(null, i, j + 1, false), pt.bind(null, i, j, true)];
          for (var k = 0; k < 4; k++) if (!s[(k + 3) % 4] && s[k]) { var q = k; while (s[(q + 1) % 4]) q++; next[e[q % 4]()] = e[(k + 3) % 4](); } // a run of inside corners k..q
        }
        var loops = [], seen = {};
        Object.keys(next).forEach(function (a) {
          if (seen[a]) return;
          var l = [], b = a;
          while (!seen[b]) { seen[b] = 1; l.push(at[b]); b = next[b]; }
          l = thin(l, 0.018);
          if (l.length > 2 && Math.abs(area2(l)) > 0.05) loops.push(l);
        });
        return loops;
      }
      function area2(l) { var s = 0; for (var i = 0, j = l.length - 1; i < l.length; j = i++) s += l[j][0] * l[i][1] - l[i][0] * l[j][1]; return s / 2; }
      function thin(l, tol) { // Douglas-Peucker on a closed loop
        var n = l.length, far = 0, best = -1, i;
        for (i = 1; i < n; i++) { var d = Math.hypot(l[i][0] - l[0][0], l[i][1] - l[0][1]); if (d > best) { best = d; far = i; } }
        function run(a, b) {
          var A = l[a], B = l[b % n], dx = B[0] - A[0], dy = B[1] - A[1], len = Math.hypot(dx, dy) || 1, m = tol, k = -1;
          for (var i = a + 1; i < b; i++) { var d = Math.abs((l[i][0] - A[0]) * dy - (l[i][1] - A[1]) * dx) / len; if (d > m) { m = d; k = i; } }
          return k < 0 ? [A] : run(a, k).concat(run(k, b));
        }
        return n < 4 ? l : run(0, far).concat(run(far, n));
      }
      function inside(q, l) { var s = false; for (var i = 0, j = l.length - 1; i < l.length; j = i++) if ((l[i][1] > q[1]) !== (l[j][1] > q[1]) && q[0] < (l[j][0] - l[i][0]) * (q[1] - l[i][1]) / (l[j][1] - l[i][1]) + l[i][0]) s = !s; return s; }

      // One flat model: a list of coloured plates.
      function Flat(T) { this.T = T; this.list = {}; this.order = []; }
      // g cut from height y0 to y1. o: { box: [x0, y0, x1, y1], cell, soft: mm the top edge is rounded over, foot: mm the bottom edge is chamfered, turn: function (x, y, z) placing the points }
      Flat.prototype.plate = function (name, g, y0, y1, color, o) {
        var self = this, steps = o.soft ? Math.max(2, Math.round(o.soft / 0.3)) : 1, k;
        if (steps > 1) g = baked(g, o.box[0] - 0.02, o.box[1] - 0.02, o.box[2] + 0.4, o.box[3] + 0.4, o.cell || 0.3);
        for (k = 0; k < steps; k++) { // nested plates, each a printed layer or so taller and a little smaller
          var u = o.soft ? k / steps : 0, inset = o.soft ? o.soft * (1 - Math.sqrt(1 - u * u)) : 0, top = o.soft ? y1 - o.soft + o.soft * (k + 1) / steps : y1;
          self.prism(name, inset ? off2(g, -inset) : g, y0 + (k ? 0.01 * k : 0), top, color, o);
        }
        return this;
      };
      Flat.prototype.prism = function (name, g, y0, y1, color, o) {
        var loops = outline(g, o.box, o.cell || 0.3), outer = loops.filter(function (l) { return area2(l) > 0; }).map(function (l) { return { l: l, holes: [], a: area2(l) }; }).sort(function (a, b) { return a.a - b.a; });
        loops.forEach(function (l) { if (area2(l) < 0) for (var i = 0; i < outer.length; i++) if (inside(l[0], outer[i].l)) { outer[i].holes.push(l); break; } });
        var V = this.T.Vector2, out = [], turn = o.turn;
        function p(q, y) { var r = turn ? turn(q[0], y, -q[1]) : [q[0], y, -q[1]]; out.push(r[0], r[1], r[2]); }
        outer.forEach(function (s) {
          var v = function (l) { return l.map(function (q) { return new V(q[0], q[1]); }); }, all = [s.l].concat(s.holes), pts = [].concat.apply([], all);
          this.T.ShapeUtils.triangulateShape(v(s.l), s.holes.map(v)).forEach(function (t) {
            var a = pts[t[0]], b = pts[t[1]], c = pts[t[2]];
            if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0) { var q = b; b = c; c = q; }
            p(a, y1); p(b, y1); p(c, y1); p(a, y0); p(c, y0); p(b, y0);
          });
          all.forEach(function (l) { for (var i = 0; i < l.length; i++) { var a = l[i], b = l[(i + 1) % l.length]; p(a, y0); p(b, y0); p(b, y1); p(a, y0); p(b, y1); p(a, y1); } });
        }, this);
        if (out.length) this.push(name, out, color);
        return this;
      };
      Flat.prototype.push = function (name, tris, color) { if (!this.list[name]) { this.list[name] = { t: [], c: color }; this.order.push(name); } var t = this.list[name].t; for (var i = 0; i < tris.length; i++) t.push(tris[i]); return this; };
      // A drawn outline [[x, y], ...] with holes, cut from y0 to y1 exactly as drawn (gears and other shapes that must fit).
      Flat.prototype.cut = function (name, l, holes, y0, y1, color) {
        var V = this.T.Vector2, out = [], way = function (q, s) { return area2(q) * s < 0 ? q.slice().reverse() : q; }, v = function (q) { return q.map(function (a) { return new V(a[0], a[1]); }); }, all, pts;
        l = way(l, 1); holes = (holes || []).map(function (h) { return way(h, -1); }); all = [l].concat(holes); pts = [].concat.apply([], all);
        function p(q, y) { out.push(q[0], y, -q[1]); }
        this.T.ShapeUtils.triangulateShape(v(l), holes.map(v)).forEach(function (t) { var a = pts[t[0]], b = pts[t[1]], c = pts[t[2]]; if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0) { var q = b; b = c; c = q; } p(a, y1); p(b, y1); p(c, y1); p(a, y0); p(c, y0); p(b, y0); });
        all.forEach(function (q) { for (var i = 0; i < q.length; i++) { var a = q[i], b = q[(i + 1) % q.length]; p(a, y0); p(b, y0); p(b, y1); p(a, y0); p(b, y1); p(a, y1); } });
        return this.push(name, out, color);
      };
      // A closed outline [[radius, height], ...] turned round the middle: a ring with a groove inside.
      Flat.prototype.hoop = function (name, l, color, seg) {
        var out = [], n = seg || 96, i, k; if (area2(l) < 0) l = l.slice().reverse();
        function q(p, i) { var a = i % n / n * TAU; return [p[0] * Math.sin(a), p[1], p[0] * Math.cos(a)]; }
        for (k = 0; k < l.length; k++) for (i = 0; i < n; i++) { var A = l[k], B = l[(k + 1) % l.length], a = q(A, i), b = q(A, i + 1), c = q(B, i + 1), d = q(B, i); out.push.apply(out, a.concat(b, c, a, c, d)); }
        return this.push(name, out, color);
      };
      // A solid of revolution standing at (x, z): profile [[radius, height], ...] from the bottom up.
      Flat.prototype.turned = function (name, prof, x, z, color, seg) {
        var out = [], n = seg || 48, i, k;
        function q(r, y, a) { return [x + r * Math.sin(a), y, z + r * Math.cos(a)]; }
        prof = [[0, prof[0][1]]].concat(prof, [[0, prof[prof.length - 1][1]]]);
        for (k = 1; k < prof.length; k++) for (i = 0; i < n; i++) {
          var a = i / n * TAU, b = (i + 1) % n / n * TAU, A = prof[k - 1], B = prof[k], p1 = q(A[0], A[1], a), p2 = q(A[0], A[1], b), p3 = q(B[0], B[1], b), p4 = q(B[0], B[1], a);
          if (A[0] > 0) out.push.apply(out, p1.concat(p2, p3)); if (B[0] > 0) out.push.apply(out, p1.concat(p3, p4));
        }
        return this.push(name, out, color);
      };
      // A sculpted piece lying on the bed: f(x, y, h) with h the height. o: { box: [x0, y0, x1, y1], top: how high to look, bed: the height it starts at,
      // cell, free: no props, reach }. Blender sculpts that face the viewer (z) lie down on their backs this way: F.solid(name, put(blend('rose'), ...), ...)
      Flat.prototype.solid = function (name, f, color, o) {
        var bed = o.bed || 0, b = o.box, g = new Grid([b[0], b[1], 0], [b[2], b[3], o.top - bed], o.cell || 0.42);
        g.sample(function (x, y, h) { return f(x, y, h + bed); }); if (!o.free) g.prop(o.reach || 0.9);
        var t = g.close().mesh();
        for (var i = 0; i < t.length; i += 3) { var y = t[i + 1]; t[i + 1] = t[i + 2] + bed; t[i + 2] = -y; }
        if (t.length) { if (!this.list[name]) this.order.push(name); this.list[name] = { raw: t, c: color }; }
        return this;
      };
      // An outline puffed up like a pillow: h mm high in the middle, rounded over w mm from its edge.
      function puffed(g, y0, h, w) { return function (x, y, z) { var d = g(x, y), t = clamp(-d / w, 0, 1); return Math.max(d, (z - y0 - h * Math.sqrt(1 - (1 - t) * (1 - t))) * 0.75, y0 - 0.4 - z); }; }
      Flat.prototype.puff = function (name, g, y0, h, w, color, o) { return this.solid(name, puffed(g, y0, h, w), color, Object.assign({ bed: Math.max(0, y0 - 0.4), top: y0 + h + 0.6, free: true }, o)); };
      // A little face drawn on a flat top: eyes, smile and cheeks around (x, y), r = how far the eyes sit from the middle.
      Flat.prototype.face = function (style, x, y, r, top, ink) {
        var e = r * 0.3, B = [x - r * 2, y - r * 1.6, x + r * 2, y + r * 1.4], o = { box: B, cell: Math.max(0.1, r * 0.035) }, both = function (g) { return function (a, b) { return g(Math.abs(a - x), b - y); }; }, arc = function (cx, cy, w, h, t) { var l = []; for (var i = 0; i <= 10; i++) { var q = -1 + i / 5; l.push([cx + q * w, cy + h * (1 - q * q), t]); } return line2(l); };
        if (style === 1) { this.plate('eyes', both(function (a, b) { return (Math.hypot((a - r) / 0.84, b) - e) * 0.84; }), top - 0.4, top + 0.7, ink || '#20242e', o); this.plate('shine', function (a, b) { return Math.min(Math.hypot(a - x - r + e * 0.26, b - y - e * 0.36), Math.hypot(a - x + r + e * 0.26, b - y - e * 0.36)) - e * 0.33; }, top, top + 1.1, '#ffffff', o); }
        else this.plate('eyes', both(arc(r, 0, e * 1.1, (style === 2 ? 1 : -1) * e * 1.05, e * 0.6)), top - 0.4, top + 0.7, ink || '#20242e', o);
        this.plate('mouth', function (a, b) { return arc(0, -r * 0.34, r * 0.36, -r * 0.3, r * 0.13)(a - x, b - y); }, top - 0.4, top + 0.7, ink || '#20242e', o);
        this.plate('blush', both(function (a, b) { return (Math.hypot((a - r * 1.5) / 1.4, b + r * 0.42) - r * 0.2); }), top - 0.4, top + 0.5, '#ff9dbb', o);
        return this;
      };
      // The visitor's stickers as plates on a flat top; `within` keeps them on the shape.
      Flat.prototype.stuck = function (p, top, within, up) {
        var self = this, by = {};
        stuckList(p).forEach(function (s) { (by[s.color] = by[s.color] || []).push(s); });
        Object.keys(by).forEach(function (c) { by[c].forEach(function (s) {
          var x = s.p[0], y = -s.p[2], r = s.r * 1.5; self.plate('sticker' + c, meet2(function (a, b) { return s.flat(a, s.p[1], -b); }, within), top - 0.4, top + (up || 0.9), hex(+c), { box: [x - r, y - r, x + r, y + r], cell: Math.max(0.12, s.r / 40) });
        }); });
        return this;
      };
      var FACES = ['None', 'Sparkly smile', 'Happy', 'Sleepy'];
      Flat.prototype.done = function () { var self = this; return this.order.map(function (n) { var q = self.list[n]; return { name: n, positions: q.raw || new Float32Array(q.t), color: q.c, singlePart: true }; }); };

      // ---- Lettering ----
      var FONTS = [['round', 'Rounded'], ['bubble', 'Bubble'], ['script', 'Script'], ['slab', 'Slab'], ['comic', 'Comic'], ['tall', 'Tall'], ['block', 'Block']].filter(function (f) { return typeof FONTDATA !== 'undefined' && FONTDATA[f[0]]; });
      var FONT_NAMES = FONTS.map(function (f) { return f[1]; });
      function glyphLoops(font, ch) { // outline loops in font units (250 to the em), curves cut into short lines. In this data m is absolute, the rest relative
        var F = FONTDATA[font], d = F.g[ch], h, i;
        if (!F.loops) F.loops = {};
        if (F.loops[ch]) return F.loops[ch];
        if (ch === '♥') { // drawn, no font has it
          for (h = [], i = 0; i < 40; i++) { var a = i / 40 * TAU, z = Math.sin(a); h.push([(16 * z * z * z + 17) * F.cap / 30, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a) + 17) * F.cap / 30]); }
          return F.loops[ch] = { adv: F.cap * 1.2, loops: [h.reverse()] };
        }
        if (!d) return null;
        var t = d[1].match(/[a-zA-Z]|-?[\d.]+/g) || []; i = 0; var x = 0, y = 0, cmd = '', l = null, all = [];
        function n() { return parseFloat(t[i++]); }
        while (i < t.length) {
          if (/[a-zA-Z]/.test(t[i])) cmd = t[i++];
          if (cmd === 'm') { x = n(); y = n(); l = [[x, y]]; all.push(l); cmd = 'l'; }
          else if (cmd === 'M') { x = n(); y = n(); l = [[x, y]]; all.push(l); cmd = 'L'; }
          else if (cmd === 'l') { x += n(); y += n(); l.push([x, y]); } else if (cmd === 'L') { x = n(); y = n(); l.push([x, y]); }
          else if (cmd === 'h') { x += n(); l.push([x, y]); } else if (cmd === 'H') { x = n(); l.push([x, y]); }
          else if (cmd === 'v') { y += n(); l.push([x, y]); } else if (cmd === 'V') { y = n(); l.push([x, y]); }
          else if (cmd === 'q' || cmd === 'Q') {
            var r = cmd === 'q', cx = (r ? x : 0) + n(), cy = (r ? y : 0) + n(), ex = (r ? x : 0) + n(), ey = (r ? y : 0) + n();
            for (var s = 1; s <= 5; s++) { var u = s / 5, w = 1 - u; l.push([w * w * x + 2 * w * u * cx + u * u * ex, w * w * y + 2 * w * u * cy + u * u * ey]); }
            x = ex; y = ey;
          } else if (cmd !== 'z' && cmd !== 'Z') i++;
        }
        return F.loops[ch] = { adv: d[0], loops: all };
      }
      // Lines of text centred on (0, 0), letters `cap` mm tall. Returns { g, w, h } with g the outline, or null when there is nothing to write.
      function text2(font, lines, cap, o) {
        o = o || {};
        var F = FONTDATA[font], k = cap / F.cap, glyphs = [], rows = [], x0 = BIG, x1 = -BIG, y0 = BIG, y1 = -BIG, step = cap * (o.lead || 1.42);
        lines.forEach(function (s, li) {
          var x = 0, row = [];
          s.split('').forEach(function (ch) {
            var G = glyphLoops(font, ch) || glyphLoops(font, ch.toUpperCase());
            if (!G) { x += ch === ' ' ? cap * 0.42 : 0; return; }
            if (ch !== ' ') row.push({ x: x, G: G });
            x += G.adv * k + (o.space || 0) * cap;
          });
          var R = [BIG, BIG, -BIG, -BIG]; rows.push(R);
          row.forEach(function (r) {
            var e = [], b = [BIG, BIG, -BIG, -BIG];
            r.G.loops.forEach(function (l) {
              for (var i = 0, j = l.length - 1; i < l.length; j = i++) {
                var A = [l[j][0] * k + r.x - x / 2, l[j][1] * k - li * step], B = [l[i][0] * k + r.x - x / 2, l[i][1] * k - li * step];
                if (A[0] === B[0] && A[1] === B[1]) continue;
                e.push([A[0], A[1], B[0] - A[0], B[1] - A[1]]);
                b[0] = Math.min(b[0], B[0]); b[1] = Math.min(b[1], B[1]); b[2] = Math.max(b[2], B[0]); b[3] = Math.max(b[3], B[1]);
              }
            });
            if (!e.length) return;
            glyphs.push({ e: e, b: b });
            R[0] = Math.min(R[0], b[0]); R[1] = Math.min(R[1], b[1]); R[2] = Math.max(R[2], b[2]); R[3] = Math.max(R[3], b[3]);
            x0 = Math.min(x0, b[0]); y0 = Math.min(y0, b[1]); x1 = Math.max(x1, b[2]); y1 = Math.max(y1, b[3]);
          });
        });
        if (!glyphs.length) return null;
        var mx = (x0 + x1) / 2, my = (y0 + y1) / 2, bold = o.bold || 0;
        return { rows: rows.filter(function (r) { return r[2] > r[0]; }).map(function (r) { return [r[0] - mx - bold, r[1] - my - bold, r[2] - mx + bold, r[3] - my + bold]; }), w: x1 - x0 + 2 * bold, h: y1 - y0 + 2 * bold, g: function (x, y) {
          x += mx; y += my;
          var best = BIG;
          for (var n = 0; n < glyphs.length; n++) {
            var G = glyphs[n], b = G.b, dx = Math.max(b[0] - x, x - b[2], 0), dy = Math.max(b[1] - y, y - b[3], 0), out = Math.sqrt(dx * dx + dy * dy);
            if (out >= best || (out > 4 && best < BIG && out > best)) continue;
            if (out > 5) { best = out; continue; }
            var d = BIG, wn = 0, e = G.e;
            for (var i = 0; i < e.length; i++) {
              var s = e[i], ax = x - s[0], ay = y - s[1], t = clamp((ax * s[2] + ay * s[3]) / (s[2] * s[2] + s[3] * s[3]), 0, 1), ux = ax - s[2] * t, uy = ay - s[3] * t, q = ux * ux + uy * uy;
              if (q < d) d = q;
              var c = s[2] * ay - s[3] * ax;
              if (ay >= 0 ? (ay < s[3] && c > 0) : (ay >= s[3] && c < 0)) wn += ay >= 0 ? 1 : -1; // winding number, so overlapping strokes stay solid
            }
            d = Math.sqrt(d) * (wn ? -1 : 1);
            if (d < best) best = d;
          }
          return best - bold;
        } };
      }
      // Writes a message as large as it fits inside the outline `shape` with `gap` mm to spare: tries every way to break it into up to
      // `most` lines and a few heights. o: { most, max (letter height), y: [lowest, highest] middle, bold, lead }. Returns { g, cap } or null.
      function write2(font, message, shape, gap, o) {
        o = o || {};
        var words = String(message || '').replace(/<3/g, '♥').trim().split(/\s+/).filter(Boolean).slice(0, 9), best = null, ys = o.y || [0, 0];
        if (!words.length) return null;
        (function split(i, lines) {
          if (i === words.length) return tryIt(lines);
          if (lines.length && lines.length + 0 <= (o.most || 3)) split(i + 1, lines.slice(0, -1).concat(lines[lines.length - 1] + ' ' + words[i]));
          if (lines.length < (o.most || 3)) split(i + 1, lines.concat(words[i]));
        })(0, []);
        function tryIt(lines) {
          var t = text2(font, lines, 10, o); if (!t) return;
          for (var k = 0; k <= 6; k++) {
            var cy = lerp(ys[0], ys[1], k / 6), lo = 0, hi = (o.max || 40) / 10;
            for (var n = 0; n < 11; n++) { var s = (lo + hi) / 2; if (fits(t.rows, s, cy)) lo = s; else hi = s; }
            if (!best || lo > best.s * 1.02 || (lo > best.s * 0.98 && Math.abs(cy - (ys[0] + ys[1]) / 2) < Math.abs(best.y - (ys[0] + ys[1]) / 2))) best = { s: lo, y: cy, lines: lines };
          }
        }
        function fits(rows, s, cy) { return rows.every(function (r) { for (var a = 0; a <= 4; a++) { var x = lerp(r[0], r[2], a / 4) * s; if (shape(x, r[1] * s + cy) > -gap || shape(x, r[3] * s + cy) > -gap) return false; } return true; }); }
        if (!best || best.s < 0.12) return null;
        var r = text2(font, best.lines, best.s * 10, o);
        return { g: move2(r.g, 0, best.y), cap: best.s * 10, w: r.w, h: r.h, y: best.y };
      }
