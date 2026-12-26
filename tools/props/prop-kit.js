      // =======================================================================
      // Prop kit (source: tools/props/prop-kit.js): loads the Blender models of one prop, and bends, stretches, repeats and cuts them.
      // x right, y up, z towards the viewer, in mm. Every prop has its own file, programs/shared/props/<id>.json, loaded when it is first shown.
      // =======================================================================
      var ITEMS = [], ITEM_AT = {}, DATA = {}, SIX = {};
      'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/='.split('').forEach(function (c, i) { SIX[c.charCodeAt(0)] = i & 63; });
      function propData(id) {
        if (DATA[id]) return DATA[id];
        if (typeof window !== 'undefined' && window.MM_READ) return DATA[id] = JSON.parse(window.MM_READ('shared/props/' + id + '.json')); // the check scripts
        var x = new XMLHttpRequest(); // waits for the file: this runs in the background builders, and on the page only where there are none
        x.open('GET', PROP_BASE + id + '.json', false); x.send();
        if (x.status && x.status >= 400) throw new Error('prop ' + id + ' not loaded');
        return DATA[id] = JSON.parse(x.responseText);
      }
      function unpacked(m) { // the bytes of tools/props/blender/propkit.py
        if (m.P) return m;
        var s = m.v, at = 0, i, k, q = [0, 0, 0], high = 0, bits = 0, have = 0;
        function byte() { while (have < 8) { bits = (bits << 6 | SIX[s.charCodeAt(at++)]) & 0xffff; have += 6; } have -= 8; return bits >> have & 255; }
        function next() { var x = 0, f = 1, b; do { b = byte(); x += (b & 127) * f; f *= 128; } while (b & 128); return x % 2 ? -(x + 1) / 2 : x / 2; }
        m.P = new Float32Array(m.n * 3); m.T = new Uint32Array(m.t * 3); m.lo = [1e9, 1e9, 1e9]; m.hi = [-1e9, -1e9, -1e9];
        for (i = 0; i < m.n; i++) for (k = 0; k < 3; k++) { q[k] += next(); var v = m.P[i * 3 + k] = q[k] / 100; if (v < m.lo[k]) m.lo[k] = v; if (v > m.hi[k]) m.hi[k] = v; }
        for (i = 0; i < m.t * 3; i++) { k = high - next(); m.T[i] = k; high = Math.max(high, k + 1); }
        return m;
      }

      // ---- Bends and stretches: ['name', numbers ...], used one after the other. Each keeps a closed surface closed. ----
      var BENDS = {
        zone: function (ax, a, b, k) { return function (q) { var v = q[ax]; q[ax] = v <= a ? v : v >= b ? v + (b - a) * (k - 1) : a + (v - a) * k; }; }, // only the stretch from a to b grows, what is beyond it moves along
        mid: function (ax, a, k) { return function (q) { var v = q[ax], s = v < 0 ? -1 : 1, d = Math.abs(v); q[ax] = s * (d <= a ? d * k : d + a * (k - 1)); }; }, // the same on both sides of the middle
        size: function (x, y, z) { return function (q) { q[0] *= x; q[1] *= y; q[2] *= z; }; },
        move: function (x, y, z) { return function (q) { q[0] += x; q[1] += y; q[2] += z; }; },
        round: function (k) { return function (q) { q[0] *= k; q[2] *= k; }; },
        ring: function (a, d) { return function (q) { var r = Math.hypot(q[0], q[2]); if (r < 1e-6) return; var w = r + d * clamp(r / a, 0, 1); q[0] *= w / r; q[2] *= w / r; }; }, // a ring gets wider without getting fatter: moves everything beyond radius a out by d
        belly: function (y0, y1, k) { return function (q) { var t = clamp((q[1] - y0) / (y1 - y0), 0, 1), s = 1 + (k - 1) * Math.sin(t * Math.PI); q[0] *= s; q[2] *= s; }; },
        taper: function (y0, y1, k0, k1) { return function (q) { var s = lerp(k0, k1, clamp((q[1] - y0) / (y1 - y0), 0, 1)); q[0] *= s; q[2] *= s; }; },
        lean: function (y0, d, h) { return function (q) { var t = Math.max(0, q[1] - y0) / h; q[0] += d * t * t; }; },
        twist: function (y0, deg) { return function (q) { var a = Math.max(0, q[1] - y0) * deg * TAU / 360, c = Math.cos(a), s = Math.sin(a), x = q[0]; q[0] = x * c + q[2] * s; q[2] = q[2] * c - x * s; }; },
        dome: function (R) { return function (q) { q[2] -= (q[0] * q[0] + q[1] * q[1]) / (2 * R); }; }, // a flat thing laid over a wide dome that faces z
        boss: function (a, b, h, s, z) { return function (q) { q[2] += z + h * (1 - (q[0] * q[0] / a / a + q[1] * q[1] / b / b) * s); }; }, // laid on a domed shield
        // Something flat, facing z, laid round a wall that stands on y. prof: [[radius, y], ...] going up. y0: height, yaw: degrees round the wall
        wall: function (prof, y0, yaw) {
          var R0 = radiusAt(prof, y0), s0 = (radiusAt(prof, y0 + 1) - radiusAt(prof, y0 - 1)) / 2, c = 1 / Math.hypot(1, s0);
          return function (q) { var y = y0 + q[1] * c, a = q[0] / R0 + yaw * TAU / 360, r = radiusAt(prof, y) + q[2] * c; q[1] = y - q[2] * s0 * c; q[0] = r * Math.sin(a); q[2] = r * Math.cos(a); };
        }
      };
      function radiusAt(prof, y) { // of a wall; prof is a list of [radius, y] with y rising
        if (y <= prof[0][1]) return prof[0][0];
        for (var i = 1; i < prof.length; i++) if (y <= prof[i][1]) { var a = prof[i - 1], b = prof[i], t = (y - a[1]) / Math.max(b[1] - a[1], 1e-6); return a[0] + (b[0] - a[0]) * t; }
        return prof[prof.length - 1][0];
      }
      function bent(t, list) {
        if (!list || !list.length) return t;
        var f = list.map(function (w) { return BENDS[w[0]].apply(null, w.slice(1)); }), o = new Float32Array(t.length), q = [0, 0, 0], i, j;
        for (i = 0; i < t.length; i += 3) { q[0] = t[i]; q[1] = t[i + 1]; q[2] = t[i + 2]; for (j = 0; j < f.length; j++) f[j](q); o[i] = q[0]; o[i + 1] = q[1]; o[i + 2] = q[2]; }
        return o;
      }
      function room(h, k) { return [h, Math.max(1, h - 11.2 / k)]; } // a hollow h high under a hat that is then stretched k times: its slope still prints without supports
      // The triangles of a baked piece. hollow: mm, or [mm, where the slope begins]: fills its round opening with
      // a hollow that needs no supports. Without it the opening is closed flat.
      function tris(m, hollow) {
        unpacked(m);
        var n = m.T.length, out = [], o, i, j;
        if (m.r) {
          var ring = m.r.map(function (v) { return [m.P[v * 3], m.P[v * 3 + 1], m.P[v * 3 + 2]]; }), rings = [ring], y0 = ring[0][1], R = Math.hypot(ring[0][0], ring[0][2]), top = y0;
          if (hollow) {
            var h = Array.isArray(hollow) ? hollow[0] : Math.max(hollow, 1), up = Array.isArray(hollow) ? hollow[1] : Math.max(0.6, h - R * 0.95);
            [[1, up], [0.5, up + (h - up) * 0.52], [0.08, h]].forEach(function (s) { rings.push(ring.map(function (q) { return [q[0] * s[0], y0 + s[1], q[2] * s[0]]; })); });
            top = y0 + h;
          }
          for (j = 0; j + 1 < rings.length; j++) for (i = 0; i < ring.length; i++) { var k = (i + 1) % ring.length, a = rings[j], b = rings[j + 1]; out.push(a[i], a[k], b[k], a[i], b[k], b[i]); }
          var l = rings[rings.length - 1]; for (i = 0; i < l.length; i++) out.push(l[i], l[(i + 1) % l.length], [0, top, 0]);
        }
        o = new Float32Array((n + out.length) * 3);
        for (i = 0; i < n; i++) for (j = 0; j < 3; j++) o[i * 3 + j] = m.P[m.T[i] * 3 + j];
        out.forEach(function (q, k) { o[(n + k) * 3] = q[0]; o[(n + k) * 3 + 1] = q[1]; o[(n + k) * 3 + 2] = q[2]; });
        return o;
      }
      // Cuts triangles level at height y and closes both halves: [below, above]. Good for shapes whose level cuts are not hollow.
      function sliced(t, y) {
        var lo = [], hi = [], segs = [], cx = 0, cz = 0;
        function mix(a, b) { if (a[1] > b[1]) { var s = a; a = b; b = s; } var k = (y - a[1]) / (b[1] - a[1]); return [a[0] + (b[0] - a[0]) * k, y, a[2] + (b[2] - a[2]) * k]; }
        function fan(l, p) { for (var i = 1; i + 1 < p.length; i++) l.push(p[0], p[i], p[i + 1]); }
        for (var i = 0; i < t.length; i += 9) {
          var v = [0, 3, 6].map(function (k) { var q = [t[i + k], t[i + k + 1], t[i + k + 2]]; if (Math.abs(q[1] - y) < 2e-3) q[1] = y + 2e-3; return q; }), a = [], b = [], cut = [];
          for (var k = 0; k < 3; k++) {
            var p = v[k], q = v[(k + 1) % 3]; (p[1] < y ? a : b).push(p);
            if ((p[1] < y) !== (q[1] < y)) { var m = mix(p, q); a.push(m); b.push(m); cut.push(p[1] < y ? [m, 0] : [m, 1]); }
          }
          if (a.length > 2) fan(lo, a); if (b.length > 2) fan(hi, b);
          if (cut.length === 2) { var up = cut[0][1] ? cut[1][0] : cut[0][0], dn = cut[0][1] ? cut[0][0] : cut[1][0]; segs.push([up, dn]); cx += up[0]; cz += up[2]; } // the lower half runs from up to dn
        }
        var c = [cx / Math.max(segs.length, 1), y, cz / Math.max(segs.length, 1)];
        segs.forEach(function (s) { lo.push(s[1], s[0], c); hi.push(s[0], s[1], c); });
        return [lo, hi].map(function (l) { var o = new Float32Array(l.length * 3); l.forEach(function (q, k) { o[k * 3] = q[0]; o[k * 3 + 1] = q[1]; o[k * 3 + 2] = q[2]; }); return o; });
      }

      // ---- One prop being put together ----
      var PAINT = ['cA', 'cB', 'cC'];
      function Maker(it, p) {
        this.it = it; this.p = p; this.k = p.size / 100; this.D = propData(it.id); this.note = this.D.note || {}; this.over = []; this.list = []; this.own = [null, null, null];
      }
      // Puts a baked piece in place. o: { as: name shown on the page, c: paint slot 0..2, color, at, k: size or [x, y, z], rx, ry, rz: degrees, w: bends, hollow: mm, from: another file, raw: skip the bends of the whole prop }
      Maker.prototype.put = function (src, o) {
        o = o || {};
        var m = (o.from ? propData(o.from) : this.D).parts[src];
        if (!m) throw new Error(this.it.id + ' has no piece ' + src);
        var name = o.as || src.split('@')[0];
        this.solid(name.charAt(0).toUpperCase() + name.slice(1), [o.from || this.it.id, src, o.hollow || 0].join(), function () { return tris(m, o.hollow); }, Object.assign({}, o, { color: o.color || m.c || '#cccccc' }));
        return m;
      };
      // Any other triangles: key names them, make() returns them.
      Maker.prototype.solid = function (name, key, make, o) {
        var c = o.color, self = this, it = this.it;
        if (o.c !== undefined) { if (!this.own[o.c]) this.own[o.c] = c; var v = this.p[PAINT[o.c]]; if (v >= 0) c = COLORS[Math.round(v)][1]; else if (o.tint) c = o.tint; }
        var w = (o.w || []).concat(o.raw ? [] : this.over), full = JSON.stringify([key, o.at, o.k, o.rx, o.ry, o.rz, w, this.k]);
        var t = keep(full, function () {
          var a = make(), s = o.k, i;
          if (Array.isArray(s)) { a = bent(a, [['size', s[0], s[1], s[2]]]); if (s[0] * s[1] * s[2] < 0) for (i = 0; i < a.length; i += 9) for (var j = 0; j < 3; j++) { var v = a[i + j]; a[i + j] = a[i + 3 + j]; a[i + 3 + j] = v; } s = 1; } // a mirrored piece is turned the right way out
          if (s || o.at || o.rx || o.ry || o.rz) a = shift(a, o.at || [0, 0, 0], o.rx, o.ry, o.rz, s || 1);
          a = bent(a, w);
          for (i = it.lays ? 2 : 1; i < a.length; i += 3) if (a[i] < 0) a[i] = 0; // nothing goes below the print bed
          return self.k === 1 ? a : shift(a, [0, 0, 0], 0, 0, 0, self.k);
        });
        this.list.push({ name: name, color: c, tris: t, key: full });
      };
      Maker.prototype.badge = function (i, o) { // emblem number i of BADGES, 0 is none
        if (i > 0) this.put(BADGES[i - 1][0], Object.assign({ from: 'badges', as: BADGES[i - 1][1] }, o));
      };
      Maker.prototype.done = function (M) { // pieces with the same name and colour become one
        var by = {}, order = [];
        this.list.forEach(function (e) { var k = e.name + e.color; if (!by[k]) { by[k] = { name: e.name, color: e.color, t: [], keys: [] }; order.push(k); } by[k].t.push(e.tris); by[k].keys.push(e.key); });
        var used = {};
        order.forEach(function (k) { var e = by[k], n = e.name; for (var i = 2; used[n]; i++) n = e.name + ' ' + i; used[n] = true; M.add(n, 'prop', e.color, e.t.length > 1 ? keep('all' + e.keys.join('|'), function () { return merge(e.t); }) : e.t[0]); });
        M.L.own = this.own;
      };
      var BADGES = [['heart', 'Heart'], ['star', 'Star'], ['bolt', 'Bolt'], ['moon', 'Moon'], ['flower', 'Flower'], ['paw', 'Paw'], ['skull', 'Skull'], ['crown', 'Crown'], ['note', 'Music note'], ['smiley', 'Smiley']];
      var BADGE_NAMES = ['None'].concat(BADGES.map(function (b) { return b[1]; }));

      // A prop: { id, name, set, paints: [names of the paint slots], lays: prints on its back, pick: { key: [label, options, default, show(q)] },
      //   slide: { key: [label, unit, min, max, step, default, show(q)] }, looks: [[name, values]], make(q, b) }. q holds the prop's own settings without its id.
      function item(o) { ITEM_AT[o.id] = ITEMS.length; o.pick = o.pick || {}; o.slide = o.slide || {}; o.looks = o.looks || []; ITEMS.push(o); }
      function itemOf(p) { return ITEMS[clamp(Math.round(p.item), 0, ITEMS.length - 1)]; }
      function settings(it, p) { // the prop's own settings, filled in with their defaults
        var q = {};
        Object.keys(it.pick).forEach(function (k) { var v = p[it.id + '_' + k]; q[k] = v === undefined ? it.pick[k][2] || 0 : clamp(Math.round(v), 0, it.pick[k][1].length - 1); });
        Object.keys(it.slide).forEach(function (k) { var v = p[it.id + '_' + k]; q[k] = v === undefined ? it.slide[k][5] : v; });
        return q;
      }
      function buildProp(p) {
        var M = new Model(), it = itemOf(p), b = new Maker(it, p);
        it.make(settings(it, p), b); b.done(M);
        M.L.print = { prop: it.lays ? [[0, 0, 0], -90] : [[0, 0, 0]] };
        return M;
      }
