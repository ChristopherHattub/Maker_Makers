      // =======================================================================
      // Holiday kit, solid models (source: tools/holiday/solids.js). Sits on the shape kit of the flexi animals (tools/flexi-v2/kit.js):
      // shapes are distance functions f(x, y, z) in mm, y up, z towards the viewer. Every piece is propped up from the bed at 42 degrees
      // when it is meshed, so nothing needs supports.
      // =======================================================================
      // Like the flexi kit's sample, but blocks deep inside are filled at once too.
      Grid.prototype.sample = function (f, join) {
        var n = this.n, o = this.o, c = this.c, v = this.v, B = 5, far = c * 6.5;
        for (var k0 = 0; k0 < n[2]; k0 += B) for (var j0 = 0; j0 < n[1]; j0 += B) for (var i0 = 0; i0 < n[0]; i0 += B) {
          var i1 = Math.min(i0 + B, n[0]), j1 = Math.min(j0 + B, n[1]), k1 = Math.min(k0 + B, n[2]);
          var m = f(o[0] + (i0 + 2) * c, o[1] + (j0 + 2) * c, o[2] + (k0 + 2) * c), skip = m > far || m < -far;
          if (m > far && join) continue;
          for (var k = k0; k < k1; k++) for (var j = j0; j < j1; j++) for (var i = i0, p = i0 + n[0] * (j + n[1] * k); i < i1; i++, p++) {
            var d = skip ? m : f(o[0] + i * c, o[1] + j * c, o[2] + k * c);
            if (!join || d < v[p]) v[p] = d;
          }
        }
        return this;
      };
      // The same for a solid that many pieces are measured against: worked out once on a coarse grid, exact enough near its skin.
      function baked3(f, b, c) {
        var w = Math.ceil((b[1] - b[0]) / c) + 2, h = Math.ceil((b[3] - b[2]) / c) + 2, t = Math.ceil((b[5] - b[4]) / c) + 2, v = new Float32Array(w * h * t), i, j, k, p = 0, L = w * h;
        for (k = 0; k < t; k++) for (j = 0; j < h; j++) for (i = 0; i < w; i++) v[p++] = f(b[0] + i * c, b[2] + j * c, b[4] + k * c);
        return function (x, y, z) {
          x = clamp((x - b[0]) / c, 0, w - 1.001); y = clamp((y - b[2]) / c, 0, h - 1.001); z = clamp((z - b[4]) / c, 0, t - 1.001);
          var i = x | 0, j = y | 0, k = z | 0, p = i + w * j + L * k; x -= i; y -= j; z -= k;
          var a = (v[p] * (1 - x) + v[p + 1] * x) * (1 - y) + (v[p + w] * (1 - x) + v[p + w + 1] * x) * y;
          p += L;
          return a * (1 - z) + ((v[p] * (1 - x) + v[p + 1] * x) * (1 - y) + (v[p + w] * (1 - x) + v[p + w + 1] * x) * y) * z;
        };
      }
      // Solid of revolution from a profile [[radius, height], ...] going up, closed on the axis. soft: draw a smooth curve through the points.
      function lathe(prof, soft) {
        var p = soft ? curve(prof, 6) : prof, R = 0, lo = BIG, hi = -BIG, poly = [];
        p.forEach(function (q) { R = Math.max(R, q[0]); lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); poly.push([Math.max(q[0], 0), q[1]]); });
        p.slice().reverse().forEach(function (q) { poly.push([-Math.max(q[0], 0) - 0.001, q[1]]); });
        var g = baked(poly2(poly), 0, lo - 6, R + 6, hi + 6, Math.max(0.25, R / 160));
        return function (x, y, z) { return g(Math.sqrt(x * x + z * z), y); };
      }
      // Many small shapes at once: [[shape, [x, y, z], radius], ...]; those out of reach are skipped, so a crowd stays cheap.
      function crowd(list) {
        return function (x, y, z) {
          var d = BIG;
          for (var i = 0; i < list.length; i++) {
            var c = list[i][1], a = x - c[0], b = y - c[1], e = z - c[2], far = Math.sqrt(a * a + b * b + e * e) - list[i][2];
            if (far < d) d = Math.min(d, far > 4 ? far : list[i][0](x, y, z));
          }
          return d;
        };
      }
      function less2(a, b) { return function (x, y) { return Math.max(a(x, y), -b(x, y)); }; }
      function both2(x) { return function (a, y, z) { return x(Math.abs(a), y, z); }; } // the same on both sides
      function spin(f, n, turn) { // n copies around the y axis; f is drawn at +z and must stay within its wedge
        var w = TAU / n;
        return function (x, y, z) { var a = Math.atan2(x, z) - (turn || 0), r = Math.sqrt(x * x + z * z); a -= Math.round(a / w) * w; return f(r * Math.sin(a), y, r * Math.cos(a)); };
      }

      // One figure: named, coloured pieces. The first piece added to a place ('body', 'head', ...) is its skin, for putting things on.
      function Fig(p, draft, box, cell) {
        Rig.memo.clear();
        this.R = new Rig((cell || 0.5) * (draft ? 1.9 : 1)); this.draft = draft; this.box = box; this.at = 'body'; this.R.bone('body', 0, []);
      }
      Fig.prototype.on = function (place) { this.at = place; if (!this.R.bones[place]) this.R.bone(place, 0, []); return this; };
      // o: { fine: cell size, reach: overhang per mm of height (0.9 = 42 degrees), box: [x0, x1, y0, y1, z0, z1] to look in }. The grid
      // is fitted to the shape by a quick coarse look at it first.
      Fig.prototype.add = function (name, f, color, o) {
        o = o || {};
        var id = this.at, B = this.R.bones[id], skin = B.skin, at = B.at, b = o.box || this.box, S = 2.4, lo = [BIG, BIG, BIG], hi = [-BIG, -BIG, -BIG];
        for (var y = Math.max(b[2], 0); y <= b[3]; y += S) for (var z = b[4]; z <= b[5]; z += S) for (var x = b[0]; x <= b[1]; x += S) if (f(x, y, z) < S * 0.95) {
          if (x < lo[0]) lo[0] = x; if (x > hi[0]) hi[0] = x; if (y < lo[1]) lo[1] = y; if (y > hi[1]) hi[1] = y; if (z < lo[2]) lo[2] = z; if (z > hi[2]) hi[2] = z;
        }
        if (lo[0] > hi[0]) return this;
        for (var k = 0; k < 3; k++) { lo[k] -= S; hi[k] += S; }
        this.R.key = String(this.n = (this.n || 0) + 1);
        this.R.add(id, name, f, color, { box: [lo, hi], reach: o.reach, cell: this.draft ? undefined : o.fine });
        if (skin) { B.skin = skin; B.at = at; }
        return this;
      };
      // Lays shape f (x right, y up, z out) on the front of a place at (x, y).
      Fig.prototype.lay = function (f, x, y, turn, k, lift) { return this.R.onFront(this.at, f, x, y, turn, k, lift); };
      Fig.prototype.front = function (x, y) { return this.R.front(this.at, x, y).p; };
      // Eyes: 0 button, 1 sparkly, 2 sleepy, 3 happy arcs, 4 wide awake, 5 angry
      var EYE_STYLES = ['Sparkly', 'Button', 'Sleepy', 'Happy', 'Wide awake', 'Grumpy'];
      Fig.prototype.eyes = function (style, x, y, r, o) {
        o = o || {};
        var self = this, dark = o.color || '#20242e', fine = o.fine || 0.3, shut = style === 2 || style === 3;
        function pair(f, dx, dy, turn) { return any([self.lay(f, x + dx, y + dy, turn || 0), self.lay(function (a, b, c) { return f(-a, b, c); }, -x - (o.wink ? 0 : dx), y + dy, -(turn || 0))]); }
        if (shut) {
          var s = style === 3 ? 1 : -1, pts = [];
          for (var i = 0; i <= 8; i++) { var t = -1 + i / 4; pts.push([t * r * 0.95, s * (0.55 * r * (1 - t * t) - 0.2 * r), 0, Math.max(0.24 * r, 0.55)]); }
          return this.add('eyes', pair(path(pts), 0, 0), dark, { fine: fine });
        }
        if (style === 4) this.add('eyeWhites', pair(ell([0, 0, 0], [r * 1.25, r * 1.35, r * 0.55]), 0, 0), '#ffffff', { fine: fine });
        var up = style === 4 ? 0.25 * r : 0, k = style === 4 ? 0.72 : style === 1 ? 0.8 : 1;
        this.add('eyes', pair(ell([0, 0, up], [r * 0.84 * k, r * k, r * 0.5]), 0, 0), dark, { fine: fine });
        if (style !== 1) this.add('shine', any([this.lay(ball([0, 0, up + r * 0.3 * k], r * 0.32 * k), x - r * 0.24 * k, y + r * 0.36 * k), this.lay(ball([0, 0, up + r * 0.3 * k], r * 0.32 * k), -x - r * 0.24 * k, y + r * 0.36 * k)]), '#ffffff', { fine: fine });
        if (style === 5) this.add('brows', pair(cap([-r * 1.1, -r * 0.45, r * 0.2], [r * 1.1, r * 0.45, r * 0.2], r * 0.3), 0, r * 1.25), dark, { fine: fine });
        return this;
      };
      Fig.prototype.stroke = function (name, pts, r, color, lift) { // a line drawn on the front, through [x, y] points
        var self = this, l = pts.map(function (q) { var a = self.front(q[0], q[1]); return [a[0], a[1], a[2] + (lift || 0), q[2] || r]; });
        return this.add(name, path(l), color, { fine: 0.3 });
      };
      Fig.prototype.smile = function (x, y, w, deep, r, color, name) {
        var pts = [];
        for (var i = 0; i <= 10; i++) { var t = -1 + i / 5; pts.push([x + t * w, y - deep * (1 - t * t)]); }
        return this.stroke(name || 'mouth', pts, r, color);
      };
      Fig.prototype.done = function () { return { rig: this.R, L: {} }; };
