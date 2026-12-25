      // =======================================================================
      // Tabletop v2 solids (source: tools/tabletop-v2/solids.js). Two ways to make a closed shell, both returning plain triangles in mm, y up:
      //   loft(rings)    rings of the same number of points joined by walls: boxes, turned pieces, ground surfaces
      //   sculpt(f, ...) a signed distance function from the articulated kit (tools/flexi-v2/kit.js) sampled on a grid: figures, emblems, dice
      // Flat outlines use (u, v) seen from above: u is x, v is -z, counter-clockwise.
      // =======================================================================
      // The paint box. Looks and settings refer to these by index, -1 means "the style's own colour".
      var COLORS = [['Ivory', '#f4ead4'], ['Onyx', '#2f3340'], ['Walnut', '#8a5a3a'], ['Oak', '#c99559'], ['Gold', '#f0b93a'], ['Silver', '#c3cbd6'], ['Copper', '#c8764a'], ['Dungeon grey', '#8d94a3'],
        ['Dragon red', '#d8433f'], ['Ember', '#f5822f'], ['Sunny', '#ffd84d'], ['Moss', '#7fae4d'], ['Forest', '#2f7d4f'], ['Mint', '#8fdcc0'], ['Teal', '#1f9aa3'], ['Sky', '#7cc4f2'],
        ['Royal blue', '#3866d0'], ['Midnight', '#2c3a73'], ['Arcane violet', '#8a5be0'], ['Lilac', '#c5a8f2'], ['Rose', '#ff8fb0'], ['Wine', '#8c2f4b'], ['Sand', '#e6cc96'], ['Snow', '#ffffff']];
      var C = { ivory: 0, onyx: 1, walnut: 2, oak: 3, gold: 4, silver: 5, copper: 6, grey: 7, red: 8, ember: 9, sunny: 10, moss: 11, forest: 12, mint: 13, teal: 14, sky: 15, blue: 16, midnight: 17, violet: 18, lilac: 19, rose: 20, wine: 21, sand: 22, snow: 23 };
      function hex(i) { return COLORS[i][1]; }
      function tint(v, own) { return COLORS[v === undefined || v < 0 ? own : Math.round(v)][1]; }

      function rng(seed) { var s = (seed * 7919 + 13) >>> 0; return function () { s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
      function hash2(i, j, s) { var n = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(s, 1442695041); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; }
      function noise2(x, y, s) { // smooth value noise, 0..1
        var i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j;
        a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
        return lerp(lerp(hash2(i, j, s), hash2(i + 1, j, s), a), lerp(hash2(i, j + 1, s), hash2(i + 1, j + 1, s), a), b);
      }
      function fbm(x, y, s) { return (noise2(x, y, s) * 4 + noise2(x * 2.1, y * 2.1, s + 7) * 2 + noise2(x * 4.3, y * 4.3, s + 13)) / 7; }
      function smooth(a, b, x) { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }
      // Nearest and second nearest of a jittered grid of cells: { d: distance to the border between them, id: 0..1, x, y: the cell's middle }
      function cells(x, y, size, s, jit) {
        var gx = x / size, gy = y / size, i0 = Math.floor(gx), j0 = Math.floor(gy), a = null, b = null, da = 1e9, db = 1e9;
        for (var j = j0 - 2; j <= j0 + 2; j++) for (var i = i0 - 2; i <= i0 + 2; i++) {
          var px = i + 0.5 + (hash2(i, j, s) - 0.5) * jit, py = j + 0.5 + (hash2(i, j, s + 31) - 0.5) * jit, d = (px - gx) * (px - gx) + (py - gy) * (py - gy);
          if (d < da) { b = a; db = da; a = [px, py, i, j]; da = d; } else if (d < db) { b = [px, py, i, j]; db = d; }
        }
        var L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        return { d: (db - da) / (2 * L) * size, id: hash2(a[2], a[3], s + 77), x: a[0] * size, y: a[1] * size };
      }

      // ---- Lofts ----
      // rings: arrays of [x, y, z], going up the outside. The ends are closed with a fan around their middle, unless tube is set: then the
      // last ring joins the first (a frame or a pipe).
      function loft(rings, tube) {
        var n = rings[0].length, out = new Float32Array(((rings.length - (tube ? 0 : 1)) * n * 2 + (tube ? 0 : 2 * n)) * 9), at = 0, i, j;
        function tri(a, b, c) { // squashed triangles are left out, their edges cancel
          if (same3(a, b) || same3(b, c) || same3(a, c)) return;
          out[at++] = a[0]; out[at++] = a[1]; out[at++] = a[2]; out[at++] = b[0]; out[at++] = b[1]; out[at++] = b[2]; out[at++] = c[0]; out[at++] = c[1]; out[at++] = c[2];
        }
        function mid(r) { var m = [0, 0, 0]; r.forEach(function (q) { m[0] += q[0] / n; m[1] += q[1] / n; m[2] += q[2] / n; }); return m; }
        for (j = 0; j < rings.length - (tube ? 0 : 1); j++) {
          var a = rings[j], b = rings[(j + 1) % rings.length];
          for (i = 0; i < n; i++) {
            var k = (i + 1) % n;
            if ((i + j) % 2) { tri(a[i], a[k], b[k]); tri(a[i], b[k], b[i]); } else { tri(a[i], a[k], b[i]); tri(a[k], b[k], b[i]); }
          }
        }
        if (!tube) {
          var lo = rings[0], hi = rings[rings.length - 1], p = mid(lo), q = mid(hi);
          for (i = 0; i < n; i++) { tri(p, lo[(i + 1) % n], lo[i]); tri(q, hi[i], hi[(i + 1) % n]); }
        }
        return out.slice(0, at);
      }
      function same3(a, b) { return Math.abs(a[0] - b[0]) < 1e-5 && Math.abs(a[1] - b[1]) < 1e-5 && Math.abs(a[2] - b[2]) < 1e-5; }
      function atY(pts, y) { return pts.map(function (q) { return [q[0], y, -q[1]]; }); }
      function circle(r, n) { var o = []; for (var i = 0; i < n; i++) o.push([r * Math.cos(i / n * TAU), r * Math.sin(i / n * TAU)]); return o; }
      // A convex outline with rounded corners. V: corners, counter-clockwise; r: corner radius; step: distance between points on the sides.
      // .P points, .N outward normals, .S distance along the outline, .L its length, .side: 0.. for sides, -1 on a corner, .t: 0..1 along the side
      // .inset(t): the same outline t mm smaller, with the same number of points.
      function outline(V, r, step, arc) {
        var n = V.length, counts = null;
        function make(inset) {
          var o = { P: [], N: [], S: [], side: [], t: [], lens: [] }, E = [], i, k, q;
          for (i = 0; i < n; i++) { var a = V[i], b = V[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); E.push({ d: [(b[0] - a[0]) / l, (b[1] - a[1]) / l], a: a }); }
          function corner(i) { // where the two pushed-in edges at V[i] meet
            var e = E[(i + n - 1) % n], f = E[i], c = V[i], s = e.d[0] * f.d[1] - e.d[1] * f.d[0], cos = e.d[0] * f.d[0] + e.d[1] * f.d[1], m = inset * (1 - cos) / s;
            // along the inward side: c + inset * (n1 + n2 corrected)
            return [c[0] + inset * (-e.d[1]) - e.d[0] * m, c[1] + inset * e.d[0] - e.d[1] * m, Math.atan2(s, cos)];
          }
          var K = V.map(function (v, i) { return corner(i); }), rr = Math.max(r - inset, 0.05), cut = K.map(function (c) { return rr * Math.tan(c[2] / 2); });
          var fresh = counts ? null : { side: [], arc: [] };
          for (i = 0; i < n; i++) {
            var c0 = K[i], c1 = K[(i + 1) % n], d = E[i].d, nor = [d[1], -d[0]], A = [c0[0] + d[0] * cut[i], c0[1] + d[1] * cut[i]], len = (c1[0] - c0[0]) * d[0] + (c1[1] - c0[1]) * d[1] - cut[i] - cut[(i + 1) % n];
            var m = counts ? counts.side[i] : Math.max(1, Math.round(len / step));
            if (fresh) fresh.side.push(m);
            o.lens.push(len);
            for (k = 0; k <= m; k++) { o.P.push([A[0] + d[0] * len * k / m, A[1] + d[1] * len * k / m]); o.N.push(nor); o.side.push(i); o.t.push(k / m); }
            var turn = c1[2], w = counts ? counts.arc[i] : Math.max(1, arc || Math.ceil(rr * turn / step), Math.ceil(turn / 0.3));
            if (fresh) fresh.arc.push(w);
            var end = [A[0] + d[0] * len, A[1] + d[1] * len], cen = [end[0] - nor[0] * rr, end[1] - nor[1] * rr], a0 = Math.atan2(nor[1], nor[0]);
            for (k = 1; k < w; k++) { q = a0 + turn * k / w; o.P.push([cen[0] + rr * Math.cos(q), cen[1] + rr * Math.sin(q)]); o.N.push([Math.cos(q), Math.sin(q)]); o.side.push(-1); o.t.push(k / w); }
          }
          if (fresh) counts = fresh;
          var s = 0;
          o.P.forEach(function (p, i) { if (i) s += Math.hypot(p[0] - o.P[i - 1][0], p[1] - o.P[i - 1][1]); o.S.push(s); });
          o.L = s + Math.hypot(o.P[0][0] - o.P[o.P.length - 1][0], o.P[0][1] - o.P[o.P.length - 1][1]);
          o.inset = function (t) { return make(inset + t); };
          o.push = function (y, by) { return o.P.map(function (p, i) { var d = typeof by === 'function' ? by(i) : by; return [p[0] + o.N[i][0] * d, y, -p[1] - o.N[i][1] * d]; }); };
          return o;
        }
        return make(0);
      }
      function rect(w, h) { return [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]; }
      function ngon(n, r, turn) { var o = []; for (var i = 0; i < n; i++) o.push([r * Math.cos((i / n) * TAU + (turn || 0)), r * Math.sin((i / n) * TAU + (turn || 0))]); return o; }
      function oval(a, b, step) { // same interface as outline(), for round and oval shapes
        var n = Math.max(48, Math.round(Math.PI * (a + b) / step / 4) * 4);
        function make(t) {
          var o = { P: [], N: [], S: [], side: [], t: [], lens: [] }, s = 0;
          for (var i = 0; i < n; i++) {
            var q = i / n * TAU, c = Math.cos(q), d = Math.sin(q), nx = c * b, ny = d * a, l = Math.hypot(nx, ny);
            nx /= l; ny /= l; o.P.push([a * c - nx * t, b * d - ny * t]); o.N.push([nx, ny]); o.side.push(0); o.t.push(i / n);
          }
          o.P.forEach(function (p, i) { if (i) s += Math.hypot(p[0] - o.P[i - 1][0], p[1] - o.P[i - 1][1]); o.S.push(s); });
          o.L = s + Math.hypot(o.P[0][0] - o.P[n - 1][0], o.P[0][1] - o.P[n - 1][1]); o.inset = function (u) { return make(t + u); };
          o.push = function (y, by) { return o.P.map(function (p, i) { var d = typeof by === 'function' ? by(i) : by; return [p[0] + o.N[i][0] * d, y, -p[1] - o.N[i][1] * d]; }); };
          return o;
        }
        return make(0);
      }
      // Rings of a wall from y0 to y1 with a raised pattern d(i, y, h): mm outward at point i. Going up, the pattern may grow by at most
      // `reach` mm per mm, so it never needs supports. Rings that lie on a straight line between their neighbours are left out.
      function reliefWall(o, y0, y1, step, d, reach) {
        var m = Math.max(1, Math.round((y1 - y0) / step)), rows = [], n = o.P.length, i, j, h = (y1 - y0) / m, last = null;
        reach = (reach || 0.9) * h;
        for (j = 0; j <= m; j++) {
          var r = new Float32Array(n);
          for (i = 0; i < n; i++) { r[i] = d(i, y0 + h * j, y1 - y0); if (j && r[i] > last[i] + reach) r[i] = last[i] + reach; }
          rows.push(r); last = r;
        }
        var out = [], keep = 0;
        for (j = 0; j <= m; j++) {
          var need = j === 0 || j === m;
          if (!need) for (i = 0; i < n && !need; i++) { var t = (j - keep) / (j + 1 - keep); if (Math.abs(rows[keep][i] + (rows[j + 1][i] - rows[keep][i]) * t - rows[j][i]) > 0.004) need = true; }
          if (need) { keep = j; out.push(o.push(y0 + h * j, function (i) { return rows[j][i]; })); }
        }
        return out;
      }
      // A turned piece. prof: [[radius, height], ...] going up; r(rad, y, a) may change the radius around the circle (flutes, twists).
      function lathe(prof, n, r) {
        return loft(prof.map(function (q) {
          var o = [];
          for (var i = 0; i < n; i++) { var a = i / n * TAU, w = Math.max(r ? r(q[0], q[1], a) : q[0], 0.02); o.push([w * Math.cos(a), q[1], -w * Math.sin(a)]); }
          return o;
        }));
      }
      // Smooth profile through a few points: [r, y] or [r, y, 1] for a sharp corner there. Returns points every `step` mm.
      function curve(pts, step) {
        var out = [[pts[0][0], pts[0][1]]], n = pts.length;
        function tan(i, side) { // Catmull-Rom, one-sided at sharp corners and ends
          var a = pts[i - 1], b = pts[i], c = pts[i + 1];
          if (!a || (b[2] && side > 0)) return c ? [c[0] - b[0], c[1] - b[1]] : [0, 0];
          if (!c || (b[2] && side < 0)) return [b[0] - a[0], b[1] - a[1]];
          return [(c[0] - a[0]) / 2, (c[1] - a[1]) / 2];
        }
        for (var i = 0; i < n - 1; i++) {
          var p = pts[i], q = pts[i + 1], len = Math.hypot(q[0] - p[0], q[1] - p[1]), m = p[2] && q[2] ? 1 : Math.max(2, Math.ceil(len / step)), s = tan(i, 1), e = tan(i + 1, -1), ls = Math.hypot(s[0], s[1]) || 1, le = Math.hypot(e[0], e[1]) || 1;
          if (p[2] && q[2]) { out.push([q[0], q[1]]); continue; }
          s = [s[0] / ls * len, s[1] / ls * len]; e = [e[0] / le * len, e[1] / le * len];
          for (var k = 1; k <= m; k++) {
            var t = k / m, t2 = t * t, t3 = t2 * t, a = 2 * t3 - 3 * t2 + 1, b = t3 - 2 * t2 + t, c = 3 * t2 - 2 * t3, d = t3 - t2;
            out.push([a * p[0] + b * s[0] + c * q[0] + d * e[0], a * p[1] + b * s[1] + c * q[1] + d * e[1]]);
          }
        }
        return out;
      }
      // Ground: a closed slab with a surface h(x, v) on top. o: outline, y0: underside, bevel: chamfer at the foot. hole: { r, depth } round pocket below.
      function ground(o, y0, h, step, bevel, edge) {
        var foot = o.inset(bevel || 0.01), R = 0, i;
        o.P.forEach(function (p) { R = Math.max(R, Math.hypot(p[0], p[1])); });
        var m = Math.max(4, Math.round(R / step)), rings = [atY(foot.P, y0)];
        if (bevel) rings.push(atY(o.P, y0 + bevel));
        for (i = 0; i < m; i++) { var t = 1 - i / m; rings.push(o.P.map(function (p) { var x = p[0] * t, v = p[1] * t; return [x, i ? h(x, v) : edge === undefined ? h(x, v) : edge, -v]; })); }
        return loft(rings);
      }

      // ---- Sculpted shapes ----
      // f(x, y, z): distance function; box: [lo, hi]; o.prop: how far a layer may stick out (mm per mm), 0 leaves overhangs alone. The box's
      // underside cuts the shape flat, so start it inside whatever the piece stands on.
      function sculpt(f, lo, hi, cell, o) {
        o = o || {};
        var y0 = lo[1], g = new Grid([lo[0], -hi[2], 0], [hi[0], -lo[2], hi[1] - y0], cell), t, i;
        g.sample(function (a, b, c) { return f(a, c + y0, -b); });
        g.close();
        if (o.prop !== 0) g.prop(o.prop || 0.85);
        if (o.pocket) { // cut from the lowest o.deep mm after propping: an inlay in the underside
          for (var k = 0, n = g.n, c = g.c, q = 0; k < n[2] && g.o[2] + k * c < o.deep; k++) for (var j = 0; j < n[1]; j++) for (i = 0; i < n[0]; i++, q++) if (g.v[q] < 1.5) g.v[q] = Math.max(g.v[q], o.pocket(g.o[0] + i * c, g.o[2] + k * c + y0, -g.o[1] - j * c));
        }
        t = g.close().mesh();
        for (i = 0; i < t.length; i += 3) { var b = t[i + 1]; t[i + 1] = t[i + 2] + y0; t[i + 2] = -b; }
        return t;
      }
      // A flat outline g(u, v) standing up from y0 to y1; taper: mm the sides lean in per mm of height; round: soft top edge.
      function raised(g, lo, hi, y0, y1, cell, taper, round) {
        var e = round === undefined ? 0.35 : round, h = y1 - y0;
        return sculpt(function (x, y, z) {
          y -= y0;
          var a = g(x, -z) + (taper || 0) * y + e, b = y - h + e;
          return Math.min(Math.max(a, b), 0) + Math.sqrt(Math.max(a, 0) * Math.max(a, 0) + Math.max(b, 0) * Math.max(b, 0)) - e;
        }, [lo[0], y0, -hi[1]], [hi[0], y1 + 0.3, -lo[1]], cell, { prop: 0 });
      }

      // ---- Moving and collecting ----
      // Turn (degrees, about x, then y, then z), scale and move triangles. A mirror keeps the outside outside.
      function shift(t, at, rx, ry, rz, k) {
        k = k || 1;
        var D = TAU / 360, a = Math.cos((rx || 0) * D), b = Math.sin((rx || 0) * D), c = Math.cos((ry || 0) * D), d = Math.sin((ry || 0) * D), e = Math.cos((rz || 0) * D), f = Math.sin((rz || 0) * D), o = new Float32Array(t.length);
        for (var i = 0; i < t.length; i += 3) {
          var x = t[i] * k, y = t[i + 1] * k, z = t[i + 2] * k, q = a * y - b * z; z = b * y + a * z; y = q;
          q = c * x + d * z; z = c * z - d * x; x = q;
          q = e * x - f * y; y = f * x + e * y; x = q;
          o[i] = x + at[0]; o[i + 1] = y + at[1]; o[i + 2] = z + at[2];
        }
        return o;
      }
      function bend(t, f) { var o = new Float32Array(t.length); for (var i = 0; i < t.length; i += 3) { var q = f(t[i], t[i + 1], t[i + 2]); o[i] = q[0]; o[i + 1] = q[1]; o[i + 2] = q[2]; } return o; }
      function mirror(t) { var o = new Float32Array(t.length); for (var i = 0; i < t.length; i += 9) for (var c = 0; c < 3; c++) { var s = i + c * 3, d = i + (2 - c) * 3; o[d] = -t[s]; o[d + 1] = t[s + 1]; o[d + 2] = t[s + 2]; } return o; }
      function merge(l) { var n = 0, at = 0; l.forEach(function (t) { n += t.length; }); var o = new Float32Array(n); l.forEach(function (t) { o.set(t, at); at += t.length; }); return o; }
      // Finished pieces are kept by the settings they depend on, so an edit only rebuilds what it touches.
      var kept = new Map();
      function keep(key, make) {
        var t = kept.get(key);
        if (t) { kept.delete(key); kept.set(key, t); return t; }
        t = make(); kept.set(key, t);
        if (kept.size > 90) kept.delete(kept.keys().next().value);
        return t;
      }
      // What build functions return. bone: the piece it moves with on the stage. print[bone]: [at, rx, ry, rz] on the print plate.
      function Model() { this.entries = []; this.L = {}; }
      Model.prototype.add = function (name, bone, color, tris) {
        if (Array.isArray(tris)) { if (!tris.length) return this; tris = tris.length === 1 ? tris[0] : merge(tris); }
        if (tris.length) this.entries.push({ name: name, bone: bone, color: color, tris: tris });
        return this;
      };
