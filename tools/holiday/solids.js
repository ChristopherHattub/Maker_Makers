      // =======================================================================
      // Holiday kit, solid models (source: tools/holiday/solids.js). Sits on the shape kit of the articulated animals (tools/flexi-v2/kit.js):
      // shapes are distance functions f(x, y, z) in mm, y up, z towards the viewer. Every piece is propped up from the bed at 42 degrees
      // when it is meshed, so nothing needs supports.
      // =======================================================================
      // Like the articulated kit's sample, but blocks deep inside are filled at once too.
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
      // The kit's prop() again, but it passes over the empty air, which is most of a grid.
      Grid.prototype.prop = function (reach) {
        var w = this.n[0], L = w * this.n[1], v = this.v, d = 0.2 * reach * this.c, s = Math.min(reach, 1), t = Math.min(reach / Math.SQRT2, 1), near = [1, -1, w, -w, w + 1, w - 1, 1 - w, -1 - w], lim = 3 * this.c;
        for (var i = v.length - L - 1; i >= 0; i--) {
          var u = v[i + L]; if (u > lim) continue;
          var old = v[i], q = u + d; if (q >= old) continue;
          for (var j = 0; j < 8 && q < old; j++) { var e = u + (v[i + L + near[j]] - u) * (j < 4 ? s : t); if (e > q) q = e; }
          if (q < old) v[i] = q;
        }
        return this;
      };
      // Many small shapes at once: [[shape, [x, y, z], radius], ...]. Space is cut into boxes that know which ones come near, so a crowd stays cheap.
      function crowd(list) {
        var S = 6, M = 4, bins = new Map();
        list.forEach(function (q) {
          var c = q[1], r = q[2] + M, lo = c.map(function (v) { return Math.floor((v - r) / S); }), hi = c.map(function (v) { return Math.floor((v + r) / S); });
          for (var i = lo[0]; i <= hi[0]; i++) for (var j = lo[1]; j <= hi[1]; j++) for (var k = lo[2]; k <= hi[2]; k++) { var id = (i + 500) * 1e6 + (j + 500) * 1e3 + k + 500, b = bins.get(id); if (b) b.push(q); else bins.set(id, [q]); }
        });
        return function (x, y, z) {
          var b = bins.get((Math.floor(x / S) + 500) * 1e6 + (Math.floor(y / S) + 500) * 1e3 + Math.floor(z / S) + 500), d = M;
          if (b) for (var i = 0; i < b.length; i++) {
            var c = b[i][1], e = x - c[0], g = y - c[1], h = z - c[2], far = Math.sqrt(e * e + g * g + h * h) - b[i][2];
            if (far < d) d = Math.min(d, far > M ? far : b[i][0](x, y, z));
          }
          return d;
        };
      }
      // A rod as one of a crowd.
      function limb(a, b, ra, rb) { return [cap(a, b, ra, rb), [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / 2 + Math.max(ra, rb === undefined ? ra : rb)]; }
      function less2(a, b) { return function (x, y) { return Math.max(a(x, y), -b(x, y)); }; }
      function both2(x) { return function (a, y, z) { return x(Math.abs(a), y, z); }; } // the same on both sides
      function spin(f, n, turn) { // n copies around the y axis; f is drawn at +z and must stay within its wedge
        var w = TAU / n;
        return function (x, y, z) { var a = Math.atan2(x, z) - (turn || 0), r = Math.sqrt(x * x + z * z); a -= Math.round(a / w) * w; return f(r * Math.sin(a), y, r * Math.cos(a)); };
      }

      // The skin of `body` seen from the upright line through (cx, cz), at height y and angle a (0 = front): [point, outward direction].
      function skinAt(body, a, y, out, cx, cz) {
        var s = Math.sin(a), c = Math.cos(a), r = out || 60, v; cx = cx || 0; cz = cz || 0;
        while (r > 0.5 && (v = body(cx + s * r, y, cz + c * r)) > 0.02) r -= Math.max(v * 0.7, 0.06);
        var p = [cx + s * r, y, cz + c * r], e = 0.6, n = [body(p[0] + e, y, p[2]) - body(p[0] - e, y, p[2]), body(p[0], y + e, p[2]) - body(p[0], y - e, p[2]), body(p[0], y, p[2] + e) - body(p[0], y, p[2] - e)], l = Math.hypot(n[0], n[1], n[2]) || 1;
        return [p, [n[0] / l, n[1] / l, n[2] / l], r];
      }
      // One figure: named, coloured pieces. The first piece added to a place ('body', 'head', ...) is its skin, for putting things on.
      function Fig(p, draft, box, cell) {
        Rig.memo.clear();
        this.R = new Rig((cell || 0.5) * (draft ? 1.9 : 1)); this.draft = draft; this.box = box; this.at = 'body'; this.R.bone('body', 0, []);
      }
      Fig.prototype.on = function (place) { this.at = place; if (!this.R.bones[place]) this.R.bone(place, 0, []); return this; };
      // foot: below this height the piece goes straight down to the bed, so it sticks well and its edge is not a feather.
      // drop: how far below itself a piece may be propped up, in mm (14 unless said otherwise). floor: the height of its own bed, for a piece that prints apart from the rest. free: no props, for a piece that prints another way up.
      // o: { fine: cell size, reach: overhang per mm of height (0.9 = 42 degrees), box: [x0, x1, y0, y1, z0, z1] to look in }. The grid
      // is fitted to the shape by a quick coarse look at it first.
      Fig.prototype.add = function (name, f, color, o) {
        o = o || {};
        if (o.foot) { var whole = f, h = o.foot; f = function (x, y, z) { return whole(x, y < h ? h : y, z); }; }
        var id = this.at, B = this.R.bones[id], skin = B.skin, at = B.at, b = o.box || this.box, S = 2.4, lo = [BIG, BIG, BIG], hi = [-BIG, -BIG, -BIG];
        var Q = S * 3;
        for (var y0 = Math.max(b[2], 0); y0 <= b[3]; y0 += Q) for (var z0 = b[4]; z0 <= b[5]; z0 += Q) for (var x0 = b[0]; x0 <= b[1]; x0 += Q) {
          if (f(x0 + S, y0 + S, z0 + S) > S * 5.2) continue; // nothing of it in this block
          for (var y = y0; y < y0 + Q - 0.1; y += S) for (var z = z0; z < z0 + Q - 0.1; z += S) for (var x = x0; x < x0 + Q - 0.1; x += S) if (f(x, y, z) < S * 0.95) {
            if (x < lo[0]) lo[0] = x; if (x > hi[0]) hi[0] = x; if (y < lo[1]) lo[1] = y; if (y > hi[1]) hi[1] = y; if (z < lo[2]) lo[2] = z; if (z > hi[2]) hi[2] = z;
          }
        }
        if (lo[0] > hi[0]) return this;
        for (var k = 0; k < 3; k++) { lo[k] -= S; hi[k] += S; }
        this.R.key = String(this.n = (this.n || 0) + 1);
        // A piece high up starts a little below itself, not on the bed: `drop` mm for the props under it.
        var was = B.bed; B.bed = o.floor !== undefined ? o.floor : Math.max(0, lo[1] - (o.drop === undefined ? 14 : o.drop));
        this.R.add(id, name, f, color, { box: [lo, hi], reach: o.reach, free: o.free, cell: this.draft ? undefined : o.fine });
        B.bed = was;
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
        var self = this, shut = style === 2 || style === 3, pale = !shut && o.color === '#ffffff', dark = pale ? '#20242e' : o.color || '#20242e', fine = o.fine || 0.3, round = style === 4 || pale; // open eyes on dark fur: a white eye with a dark pupil
        function pair(f, dx, dy, turn) { return any([self.lay(f, x + dx, y + dy, turn || 0), self.lay(function (a, b, c) { return f(-a, b, c); }, -x - (o.wink ? 0 : dx), y + dy, -(turn || 0))]); }
        if (shut) {
          var s = style === 3 ? 1 : -1, pts = [];
          for (var i = 0; i <= 8; i++) { var t = -1 + i / 4; pts.push([t * r * 0.95, s * (0.55 * r * (1 - t * t) - 0.2 * r), 0, Math.max(0.24 * r, 0.55)]); }
          return this.add('eyes', pair(path(pts), 0, 0), dark, { fine: fine });
        }
        if (round) this.add('eyeWhites', pair(ell([0, 0, 0], [r * 1.25, r * 1.35, r * 0.55]), 0, 0), '#ffffff', { fine: fine });
        var up = round ? 0.25 * r : 0, k = round ? 0.72 : style === 1 ? 0.8 : 1;
        this.add('eyes', pair(ell([0, 0, up], [r * 0.84 * k, r * k, r * 0.5]), 0, 0), dark, { fine: fine });
        if (style !== 1) this.add('shine', any([this.lay(ball([0, 0, up + r * 0.3 * k], r * 0.32 * k), x - r * 0.24 * k, y + r * 0.36 * k), this.lay(ball([0, 0, up + r * 0.3 * k], r * 0.32 * k), -x - r * 0.24 * k, y + r * 0.36 * k)]), '#ffffff', { fine: fine });
        if (style === 5) this.add('brows', pair(cap([-r * 1.1, -r * 0.45, r * 0.2], [r * 1.1, r * 0.45, r * 0.2], r * 0.3), 0, r * (pale ? 1.6 : 1.25)), pale ? '#ffffff' : dark, { fine: fine });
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
      Fig.prototype.done = function (L) { return { rig: this.R, L: L || {} }; };
