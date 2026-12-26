/* Maker Makers Sculpt tab, shared by every generator page.
 *
 * Loaded before generator-core.js. The engine calls MMSculpt.create(ctx) once and gets back the Sculpt state and entry points.
 * ctx is the engine's side of the deal: the config, THREE, the scene objects and a few callbacks. Reads that change over time
 * (modelData, activeTab, ...) are getters, so the module never holds a stale copy. See docs/sculpt-mode.md.
 *
 * ctx: cfg, T, el, $, scene, renderer, camera, controls, raycaster, pointerNDC, params, sliderRefs, modelData, modelMeshes, activeTab,
 *      wasDragged(), addEntry(entry), meshSettled(), recolor(), rebuild(), scheduleRebuild(),
 *      sliderForMini(p), resetMiniRefs(), syncMiniRefs(), syncSliderRefs().
 */
(function () {
  'use strict';

  window.MMSculpt = { create: create };

  // ---------------------------------------------------------------------------
  // Matrices: 12 numbers, three rows of a 3 x 4 matrix (the same as tools/animals-v2/clay.js uses)
  // ---------------------------------------------------------------------------
  var ONE = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
  function mul(a, b) {
    var r = [];
    for (var i = 0; i < 12; i += 4) for (var j = 0; j < 4; j++) r.push(a[i] * b[j] + a[i + 1] * b[4 + j] + a[i + 2] * b[8 + j] + (j === 3 ? a[i + 3] : 0));
    return r;
  }
  function inverse(m) {
    var a = m[0], b = m[1], c = m[2], d = m[4], e = m[5], f = m[6], g = m[8], h = m[9], i = m[10], A = e * i - f * h, B = f * g - d * i, C = d * h - e * g, D = 1 / (a * A + b * B + c * C);
    var r = [A * D, (c * h - b * i) * D, (b * f - c * e) * D, 0, B * D, (a * i - c * g) * D, (c * d - a * f) * D, 0, C * D, (b * g - a * h) * D, (a * e - b * d) * D, 0];
    for (var k = 0; k < 12; k += 4) r[k + 3] = -(r[k] * m[3] + r[k + 1] * m[7] + r[k + 2] * m[11]);
    return r;
  }
  function at(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[3], m[4] * p[0] + m[5] * p[1] + m[6] * p[2] + m[7], m[8] * p[0] + m[9] * p[1] + m[10] * p[2] + m[11]]; }
  function along(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[4] * p[0] + m[5] * p[1] + m[6] * p[2], m[8] * p[0] + m[9] * p[1] + m[10] * p[2]]; }
  function turned(m) { // the turn alone, without size or place
    var r = m.slice();
    for (var j = 0; j < 3; j++) { var l = Math.hypot(m[j], m[4 + j], m[8 + j]) || 1; r[j] /= l; r[4 + j] /= l; r[8 + j] /= l; }
    r[3] = r[7] = r[11] = 0;
    return r;
  }
  function euler(r) { // degrees about x, y, z (x applied last)
    var q = Math.PI / 180, a = Math.cos(r[0] * q), b = Math.sin(r[0] * q), c = Math.cos(r[1] * q), d = Math.sin(r[1] * q), e = Math.cos(r[2] * q), f = Math.sin(r[2] * q);
    return [c * e, -c * f, d, 0, a * f + b * e * d, a * e - b * f * d, -b * c, 0, b * f - a * e * d, b * e + a * f * d, a * c, 0];
  }
  function degrees(m) {
    var q = 180 / Math.PI, y = Math.asin(Math.max(-1, Math.min(1, m[2])));
    return Math.abs(m[2]) < 0.99999 ? [Math.atan2(-m[6], m[10]) * q, y * q, Math.atan2(-m[1], m[0]) * q] : [Math.atan2(m[9], m[5]) * q, y * q, 0];
  }
  function spin(axis, t) { // a turn of t radians about a direction
    var c = Math.cos(t), s = Math.sin(t), u = 1 - c, x = axis[0], y = axis[1], z = axis[2];
    return [c + x * x * u, x * y * u - z * s, x * z * u + y * s, 0, y * x * u + z * s, c + y * y * u, y * z * u - x * s, 0, z * x * u - y * s, z * y * u + x * s, c + z * z * u, 0];
  }
  function flip(m) { return [m[0], -m[1], -m[2], -m[3], -m[4], m[5], m[6], m[7], -m[8], m[9], m[10], m[11]]; } // the same on the other side of x = 0
  function sizeOf(m) { return Math.cbrt(Math.abs(m[0] * (m[5] * m[10] - m[6] * m[9]) - m[1] * (m[4] * m[10] - m[6] * m[8]) + m[2] * (m[4] * m[9] - m[5] * m[8]))); }

  // ---------------------------------------------------------------------------
  // Skin: the model as one welded mesh the brushes work on. Triangles are split where a brush needs more detail than there is, so a
  // small brush can draw fine things on a coarse model. Every triangle knows its entry (a mesh with one colour) and its piece.
  // ---------------------------------------------------------------------------
  var MOST = 700000; // triangles; past this no more detail is added
  function bigger(a, n) { if (n <= a.length) return a; var b = new a.constructor(Math.ceil(Math.max(n, a.length * 1.5))); b.set(a); return b; }
  function Skin(entries, pieceOf) {
    var total = 0, i, k, self = this;
    entries.forEach(function (e) { total += e.positions.length / 9; });
    this.P = new Float32Array(total * 2 + 30); this.N = new Float32Array(total * 2 + 30); this.nv = 0;
    this.T = new Int32Array(total * 3); this.E = new Uint16Array(total); this.Q = new Int32Array(total); this.S = new Int32Array(total); this.nt = 0;
    this.slots = []; this.pieces = []; this.names = entries.map(function (e) { return e.name || 'body'; });
    this.H = null; this.O = null; // texture brush: how high each point was raised, and where it was before
    var ids = new Map(), size = 1 << Math.ceil(Math.log2(total * 3 + 16)), heads = new Int32Array(size).fill(-1), next = new Int32Array(total * 3), keys = new Int32Array(total * 12), groups = {}, ng = 0;
    entries.forEach(function (e, ei) {
      var p = e.positions, n = p.length / 9, g = e.smoothGroup || '#' + ei, slots = new Int32Array(n);
      if (groups[g] === undefined) groups[g] = ng++;
      g = groups[g];
      for (var f = 0; f < n; f++) {
        var t = self.nt++, who = pieceOf(ei, f), pi = ids.get(who);
        if (pi === undefined) { pi = self.pieces.length; self.pieces.push(who); ids.set(who, pi); }
        self.E[t] = ei; self.Q[t] = pi; self.S[t] = f; slots[f] = t;
        for (k = 0; k < 3; k++) {
          i = f * 9 + k * 3;
          var x = Math.round(p[i] * 2000), y = Math.round(p[i + 1] * 2000), z = Math.round(p[i + 2] * 2000), h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791) ^ Math.imul(g, 2654435)) & (size - 1), v = heads[h];
          while (v >= 0 && !(keys[v * 4] === x && keys[v * 4 + 1] === y && keys[v * 4 + 2] === z && keys[v * 4 + 3] === g)) v = next[v];
          if (v < 0) {
            v = self.nv++; next[v] = heads[h]; heads[h] = v; keys[v * 4] = x; keys[v * 4 + 1] = y; keys[v * 4 + 2] = z; keys[v * 4 + 3] = g;
            self.P = bigger(self.P, self.nv * 3); self.P[v * 3] = p[i]; self.P[v * 3 + 1] = p[i + 1]; self.P[v * 3 + 2] = p[i + 2];
          }
          self.T[t * 3 + k] = v;
        }
      }
      self.slots.push({ t: slots, n: n });
    });
    this.N = bigger(this.N, this.P.length); this.groups = groups;
    this.normals();
    this.mark = new Uint8Array(this.P.length / 3);
  }
  Skin.prototype.clone = function () {
    var c = Object.create(Skin.prototype), s = this;
    Object.keys(s).forEach(function (k) { c[k] = s[k]; });
    ['P', 'N', 'H', 'O'].forEach(function (k) { if (s[k]) c[k] = s[k].slice(0, s.nv * (k === 'H' ? 1 : 3)); });
    c.T = s.T.slice(0, s.nt * 3); c.E = s.E.slice(0, s.nt); c.Q = s.Q.slice(0, s.nt); c.S = s.S.slice(0, s.nt);
    c.mark = new Uint8Array(s.nv); c.slots = s.slots.map(function (q) { return { t: q.t.slice(0, q.n), n: q.n }; }); c.names = s.names.slice(); c.pieces = s.pieces.slice();
    return c;
  };
  Skin.prototype.normals = function () {
    var P = this.P, N = this.N, T = this.T, i, n = this.nt * 3;
    N.fill(0);
    for (i = 0; i < n; i += 3) this.face(T[i] * 3, T[i + 1] * 3, T[i + 2] * 3, P, N);
    for (i = 0; i < this.nv * 3; i += 3) { var l = Math.sqrt(N[i] * N[i] + N[i + 1] * N[i + 1] + N[i + 2] * N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; }
  };
  Skin.prototype.face = function (a, b, c, P, N) {
    var ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], wx = P[c] - P[a], wy = P[c + 1] - P[a + 1], wz = P[c + 2] - P[a + 2], x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx;
    N[a] += x; N[a + 1] += y; N[a + 2] += z; N[b] += x; N[b + 1] += y; N[b + 2] += z; N[c] += x; N[c + 1] += y; N[c + 2] += z;
  };
  Skin.prototype.addPoint = function (a, b) {
    var v = this.nv++, k;
    this.P = bigger(this.P, this.nv * 3); this.N = bigger(this.N, this.P.length); this.mark = bigger(this.mark, this.P.length / 3);
    for (k = 0; k < 3; k++) { this.P[v * 3 + k] = (this.P[a * 3 + k] + this.P[b * 3 + k]) / 2; this.N[v * 3 + k] = (this.N[a * 3 + k] + this.N[b * 3 + k]) / 2; }
    if (this.H) { this.H = bigger(this.H, this.P.length / 3); this.O = bigger(this.O, this.P.length); this.H[v] = (this.H[a] + this.H[b]) / 2; for (k = 0; k < 3; k++) this.O[v * 3 + k] = this.O[a * 3 + k] || this.O[b * 3 + k] ? ((this.O[a * 3 + k] || this.P[a * 3 + k]) + (this.O[b * 3 + k] || this.P[b * 3 + k])) / 2 : 0; }
    this.mark[v] = 0;
    return v;
  };
  Skin.prototype.addTri = function (from, a, b, c) {
    var t = this.nt++, e = this.E[from], q = this.slots[e];
    this.T = bigger(this.T, this.nt * 3); this.E = bigger(this.E, this.nt); this.Q = bigger(this.Q, this.nt); this.S = bigger(this.S, this.nt);
    this.T[t * 3] = a; this.T[t * 3 + 1] = b; this.T[t * 3 + 2] = c; this.E[t] = e; this.Q[t] = this.Q[from];
    q.t = bigger(q.t, q.n + 1); q.t[q.n] = t; this.S[t] = q.n++;
    return t;
  };
  Skin.prototype.recolor = function (t, e) { // gives a triangle to another entry
    var q = this.slots[this.E[t]], s = this.S[t], last = q.t[--q.n], w = this.slots[e];
    q.t[s] = last; this.S[last] = s;
    w.t = bigger(w.t, w.n + 1); w.t[w.n] = t; this.S[t] = w.n++; this.E[t] = e;
    return last;
  };
  // The points inside the ball, and every triangle that has one of them.
  Skin.prototype.reach = function (c, r) {
    var P = this.P, T = this.T, mark = this.mark, n = this.nv, rr = r * r, x = c[0], y = c[1], z = c[2], v = [], t = [], i, j;
    for (i = 0, j = 0; i < n; i++, j += 3) { var a = P[j] - x; if (a > r || a < -r) continue; var b = P[j + 1] - y, d = P[j + 2] - z; if (a * a + b * b + d * d < rr) { v.push(i); mark[i] = 1; } }
    if (v.length) for (i = 0, j = 0, n = this.nt; i < n; i++, j += 3) if (mark[T[j]] || mark[T[j + 1]] || mark[T[j + 2]]) t.push(i);
    return { v: v, t: t };
  };
  // Every point that only these entries (their names) use, and the triangles round them.
  Skin.prototype.wholeOf = function (names) {
    var T = this.T, mark = this.mark, mine = this.names.map(function (n) { return names.indexOf(n) >= 0; }), v = [], t = [], i, k, n = this.nt;
    for (i = 0; i < n; i++) for (k = 0; k < 3; k++) mark[T[i * 3 + k]] |= mine[this.E[i]] ? 1 : 2;
    for (i = 0; i < this.nv; i++) if (mark[i] === 1) v.push(i); else mark[i] = 0;
    for (i = 0; i < n; i++) if (mark[T[i * 3]] || mark[T[i * 3 + 1]] || mark[T[i * 3 + 2]]) t.push(i);
    return { v: v, t: t };
  };
  Skin.prototype.clear = function (near) { for (var i = 0; i < near.v.length; i++) this.mark[near.v[i]] = 0; };
  // Halves every edge longer than e that starts inside the ball, until none is left. An edge is judged by its two ends alone, so the triangles on both sides agree.
  Skin.prototype.refine = function (c, r, e, names) {
    var near = names ? this.wholeOf(names) : this.reach(c, r), self = this, ee = e * e * 1.8, pass, dirty = near.t.slice();
    for (pass = 0; pass < 5 && this.nt < MOST; pass++) {
      var mids = new Map(), list = near.t, count = list.length, more = [], did = 0, P = this.P, T;
      var mid = function (a, b) {
        if (!self.mark[a] && !self.mark[b]) return -1;
        P = self.P; var x = P[a * 3] - P[b * 3], y = P[a * 3 + 1] - P[b * 3 + 1], z = P[a * 3 + 2] - P[b * 3 + 2];
        if (x * x + y * y + z * z < ee) return -1;
        var id = a < b ? a * 4194304 + b : b * 4194304 + a, m = mids.get(id);
        if (m === undefined) mids.set(id, m = a < b ? self.addPoint(a, b) : self.addPoint(b, a));
        return m;
      };
      for (var i = 0; i < count; i++) {
        var t = list[i]; T = this.T;
        var a = T[t * 3], b = T[t * 3 + 1], d = T[t * 3 + 2], x = mid(a, b), y = mid(b, d), z = mid(d, a), n = (x >= 0) + (y >= 0) + (z >= 0);
        if (!n) continue;
        did++;
        var set = function (p, q, s) { self.T[t * 3] = p; self.T[t * 3 + 1] = q; self.T[t * 3 + 2] = s; }, add = function (p, q, s) { more.push(self.addTri(t, p, q, s)); };
        if (n === 3) { set(a, x, z); add(x, b, y); add(z, y, d); add(x, y, z); }
        else if (n === 1) { if (x >= 0) { set(a, x, d); add(x, b, d); } else if (y >= 0) { set(a, b, y); add(a, y, d); } else { set(a, b, z); add(z, b, d); } }
        else if (x < 0) { set(a, b, y); add(a, y, z); add(z, y, d); }
        else if (y < 0) { set(a, x, z); add(x, b, d); add(x, d, z); }
        else { set(x, b, y); add(a, x, y); add(a, y, d); }
      }
      if (!did) break;
      P = this.P; var rr = r * r;
      mids.forEach(function (m) { var q = m * 3, u = P[q] - c[0], v = P[q + 1] - c[1], w = P[q + 2] - c[2]; if (names || u * u + v * v + w * w < rr) { self.mark[m] = 1; near.v.push(m); } });
      dirty = dirty.concat(more);
      near.t = list.concat(more).filter(function (t) { return self.mark[self.T[t * 3]] || self.mark[self.T[t * 3 + 1]] || self.mark[self.T[t * 3 + 2]]; });
    }
    near.dirty = dirty;
    return near;
  };
  // Fresh normals for everything that touches the points in v (their triangles are t). Returns the triangles to draw again.
  Skin.prototype.renormal = function (near) {
    var P = this.P, N = this.N, T = this.T, mark = this.mark, i, j, k, ring = [], tri = [];
    for (i = 0; i < near.t.length; i++) for (k = 0; k < 3; k++) { var v = T[near.t[i] * 3 + k]; if (!mark[v]) { mark[v] = 2; ring.push(v); } }
    var all = near.v.concat(ring);
    for (i = 0; i < all.length; i++) { j = all[i] * 3; N[j] = N[j + 1] = N[j + 2] = 0; }
    var F = this.F || (this.F = new Float32Array(9)), n = this.nt;
    for (i = 0, j = 0; i < n; i++, j += 3) {
      var a = T[j], b = T[j + 1], c = T[j + 2];
      if (!(mark[a] || mark[b] || mark[c])) continue;
      tri.push(i); a *= 3; b *= 3; c *= 3;
      var ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], wx = P[c] - P[a], wy = P[c + 1] - P[a + 1], wz = P[c + 2] - P[a + 2];
      F[0] = uy * wz - uz * wy; F[1] = uz * wx - ux * wz; F[2] = ux * wy - uy * wx;
      for (k = 0; k < 3; k++) { v = T[j + k]; if (mark[v]) { N[v * 3] += F[0]; N[v * 3 + 1] += F[1]; N[v * 3 + 2] += F[2]; } }
    }
    for (i = 0; i < all.length; i++) { j = all[i] * 3; var l = Math.sqrt(N[j] * N[j] + N[j + 1] * N[j + 1] + N[j + 2] * N[j + 2]) || 1; N[j] /= l; N[j + 1] /= l; N[j + 2] /= l; mark[all[i]] = 0; }
    return tri;
  };
  function fall(d, r) { var t = 1 - d / r; return t <= 0 ? 0 : t * t * (3 - 2 * t); }
  Skin.prototype.push = function (v, x, y, z) { // the flat underside stays on the bed
    var P = this.P, j = v * 3; P[j] = x; P[j + 2] = z;
    if (P[j + 1] > 1e-4) P[j + 1] = Math.max(0, y);
  };
  function hash(a, b, c) { var h = Math.imul(a, 374761393) ^ Math.imul(b, 668265263) ^ Math.imul(c, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return (h ^ (h >>> 16)) >>> 0; }
  // Heights 0 to 1 of the texture brush at a point, for cells 1 unit wide.
  function pattern(kind, x, y, z) {
    if (kind === 'wrinkles') { var w = Math.sin(y * 3.1 + 1.1 * Math.sin(x * 1.3) + 0.9 * Math.sin(z * 1.7 + 1)); return 1 - Math.pow(Math.abs(w), 0.6); }
    var a = Math.floor(x), b = Math.floor(y), c = Math.floor(z), f1 = 9, f2 = 9, lean = 0;
    for (var i = -1; i < 2; i++) for (var j = -1; j < 2; j++) for (var k = -1; k < 2; k++) {
      var h = hash(a + i, b + j, c + k), u = a + i + 0.15 + (h & 1023) / 1462 - x, v = b + j + 0.15 + (h >> 10 & 1023) / 1462 - y, q = c + k + 0.15 + (h >> 20 & 1023) / 1462 - z, d = u * u + v * v + q * q;
      if (d < f1) { f2 = f1; f1 = d; lean = v + q; } else if (d < f2) f2 = d;
    }
    f1 = Math.sqrt(f1); f2 = Math.sqrt(f2);
    if (kind === 'bumps') return Math.max(0, 1 - f1 * f1 * 3.4);
    var e = Math.min(1, (f2 - f1) / 0.22); // scales: domes with a groove between them, each lifted at its lower back edge like a roof tile
    return e * (2 - e) * Math.max(0.2, 0.72 - 0.35 * f1 + 0.42 * lean);
  }
  // One dab. st: { t: brush, c: middle, r: radius, a: strength 0..1, on: names of the entries to cover whole, e: edge length wanted (0 = leave), n: 1 to turn it round, d: drag, col: entry, pat, ps: pattern size, m: matrix for the pattern }.
  // Returns the triangles that changed.
  Skin.prototype.dab = function (st) {
    // a pull and its mirror image are one dab, so that they add up the same on both sides
    var two = st.c2 && Math.hypot(st.c[0] - st.c2[0], st.c[1] - st.c2[1], st.c[2] - st.c2[2]), mid = two ? st.c.map(function (v, k) { return (v + st.c2[k]) / 2; }) : st.c, R = st.r + (two || 0) / 2;
    var near = st.on && st.t === 'paint' ? { v: [], t: [] } : st.e ? this.refine(mid, R, st.e, st.on) : st.on ? this.wholeOf(st.on) : this.reach(mid, R), V = near.v, L = near.t, P = this.P, N = this.N, T = this.T, i, j, k, w, self = this, extra = near.dirty || [];
    var to = this.names.indexOf(st.col), out = [];
    if (st.on && st.t === 'paint') { // a whole colour part at once
      if (to >= 0) for (i = 0; i < this.nt; i++) if (this.E[i] !== to && st.on.indexOf(this.names[this.E[i]]) >= 0) out.push(this.recolor(i, to), i);
      return out;
    }
    if (!V.length) { this.clear(near); return extra; }
    if (st.t === 'paint') {
      if (to >= 0) L.forEach(function (t) {
        var a = T[t * 3] * 3, b = T[t * 3 + 1] * 3, c = T[t * 3 + 2] * 3;
        if (self.E[t] === to || Math.hypot((P[a] + P[b] + P[c]) / 3 - st.c[0], (P[a + 1] + P[b + 1] + P[c + 1]) / 3 - st.c[1], (P[a + 2] + P[b + 2] + P[c + 2]) / 3 - st.c[2]) > st.r * 0.92) return;
        out.push(self.recolor(t, to), t);
      });
      this.clear(near);
      return extra.concat(out, L);
    }
    var c = st.c, r = st.r, s = st.a, sg = st.n ? -1 : 1, W = new Float32Array(V.length), sum = 0, m = [0, 0, 0], g = [0, 0, 0];
    for (i = 0; i < V.length; i++) {
      j = V[i] * 3; W[i] = w = st.on ? 1 : fall(Math.hypot(P[j] - c[0], P[j + 1] - c[1], P[j + 2] - c[2]), r); sum += w;
      for (k = 0; k < 3; k++) { m[k] += P[j + k] * w; g[k] += N[j + k] * w; }
    }
    sum = sum || 1; for (k = 0; k < 3; k++) m[k] /= sum;
    var gl = Math.hypot(g[0], g[1], g[2]) || 1; g = g.map(function (q) { return q / gl; });
    if (st.t === 'grab' || st.t === 'pull') {
      for (i = 0; i < V.length; i++) {
        j = V[i] * 3; w = W[i];
        var w2 = st.c2 ? fall(Math.hypot(P[j] - st.c2[0], P[j + 1] - st.c2[1], P[j + 2] - st.c2[2]), r) : 0, u = w + w2 ? Math.max(w, w2) / (w + w2) : 0, e = st.d2 || st.d;
        this.push(V[i], P[j] + (st.d[0] * w + e[0] * w2) * u, P[j + 1] + (st.d[1] * w + e[1] * w2) * u, P[j + 2] + (st.d[2] * w + e[2] * w2) * u);
        W[i] = Math.max(w, w2);
      }
    }
    // the middle of each point's neighbours
    var idx = this.idx = bigger(this.idx || new Int32Array(1024), this.P.length / 3), A = new Float32Array(V.length * 4);
    for (i = 0; i < V.length; i++) idx[V[i]] = i + 1;
    function gather() {
      A.fill(0);
      for (var q = 0; q < L.length; q++) { var t = L[q] * 3; for (var k = 0; k < 3; k++) { var v = T[t + k]; if (!self.mark[v]) continue; var o = (idx[v] - 1) * 4, a = T[t + (k + 1) % 3] * 3, b = T[t + (k + 2) % 3] * 3; A[o] += P[a] + P[b]; A[o + 1] += P[a + 1] + P[b + 1]; A[o + 2] += P[a + 2] + P[b + 2]; A[o + 3] += 2; } }
    }
    var step, x, y, z, nx, ny, nz, o, h;
    if (st.t === 'smooth') for (step = 0; step < 2; step++) {
      gather(); h = Math.min(0.95, s * 1.1);
      for (i = 0; i < V.length; i++) { j = V[i] * 3; o = i * 4; w = W[i] * h; if (A[o + 3]) this.push(V[i], P[j] + (A[o] / A[o + 3] - P[j]) * w, P[j + 1] + (A[o + 1] / A[o + 3] - P[j + 1]) * w, P[j + 2] + (A[o + 2] / A[o + 3] - P[j + 2]) * w); }
    } else if (st.t === 'texture') {
      if (!this.H) { this.H = new Float32Array(this.P.length / 3); this.O = new Float32Array(this.P.length); }
      var ps = st.ps;
      for (i = 0; i < V.length; i++) {
        var v = V[i]; j = v * 3; w = Math.min(1, W[i] * 1.8);
        if (!this.H[v] && !this.O[j] && !this.O[j + 1]) { this.O[j] = P[j]; this.O[j + 1] = P[j + 1]; this.O[j + 2] = P[j + 2]; }
        var q = at(st.m || ONE, [this.O[j], this.O[j + 1], this.O[j + 2]]); h = pattern(st.pat, q[0] / ps, q[1] / ps, q[2] / ps) * ps * 0.55 * s * w * sg;
        if (Math.abs(h) <= Math.abs(this.H[v])) continue;
        o = h - this.H[v]; this.H[v] = h;
        this.push(v, P[j] + N[j] * o, P[j + 1] + N[j + 1] * o, P[j + 2] + N[j + 2] * o);
      }
    } else if (st.t !== 'grab') {
      var amt = r * 0.16 * s * sg;
      if (st.t !== 'pull') for (i = 0; i < V.length; i++) {
        j = V[i] * 3; w = W[i]; x = P[j]; y = P[j + 1]; z = P[j + 2]; nx = N[j]; ny = N[j + 1]; nz = N[j + 2];
        if (st.t === 'draw') { if (nx * g[0] + ny * g[1] + nz * g[2] < 0) continue; x += g[0] * amt * w; y += g[1] * amt * w; z += g[2] * amt * w; }
        else if (st.t === 'inflate') { x += nx * amt * w; y += ny * amt * w; z += nz * amt * w; }
        else if (st.t === 'crease') { // a narrow groove, or a sharp ridge when turned round
          w = w * w; var a = c[0] - x, b = c[1] - y, d = c[2] - z, f = a * g[0] + b * g[1] + d * g[2]; h = 0.3 * s * w;
          x += (a - f * g[0]) * h - g[0] * amt * 1.3 * w; y += (b - f * g[1]) * h - g[1] * amt * 1.3 * w; z += (d - f * g[2]) * h - g[2] * amt * 1.3 * w;
        } else if (st.t === 'flatten') { h = ((x - m[0]) * g[0] + (y - m[1]) * g[1] + (z - m[2]) * g[2]) * Math.min(0.9, s) * w; x -= g[0] * h; y -= g[1] * h; z -= g[2] * h; }
        else if (st.t === 'pinch') { h = (st.n ? -0.25 : 0.3) * s * w; x += (m[0] - x) * h; y += (m[1] - y) * h; z += (m[2] - z) * h; }
        this.push(V[i], x, y, z);
      }
      gather(); // evens the triangles out sideways, so that they never bunch up
      for (i = 0; i < V.length; i++) {
        j = V[i] * 3; o = i * 4; if (!A[o + 3]) continue;
        x = A[o] / A[o + 3] - P[j]; y = A[o + 1] / A[o + 3] - P[j + 1]; z = A[o + 2] / A[o + 3] - P[j + 2]; h = x * N[j] + y * N[j + 1] + z * N[j + 2]; w = Math.min(1, W[i] * 2) * 0.3;
        this.push(V[i], P[j] + (x - N[j] * h) * w, P[j + 1] + (y - N[j + 1] * h) * w, P[j + 2] + (z - N[j + 2] * h) * w);
      }
    }
    var tri = this.renormal(near);
    if (st.d && st.e) { var far = this.refine([mid[0] + st.d[0] * 0.5, mid[1] + st.d[1] * 0.5, mid[2] + st.d[2] * 0.5], R + Math.hypot(st.d[0], st.d[1], st.d[2]) * 0.5, st.e); extra = extra.concat(far.dirty, this.renormal(far)); }
    return extra.concat(tri);
  };
  // The triangles of one entry as plain numbers.
  Skin.prototype.entry = function (e) {
    var q = this.slots[e], p = new Float32Array(q.n * 9), n = new Float32Array(q.n * 9);
    for (var i = 0; i < q.n; i++) this.write(q.t[i], i, p, n);
    return { positions: p, normals: n };
  };
  Skin.prototype.write = function (t, slot, p, n) {
    var T = this.T, P = this.P, N = this.N, o = slot * 9;
    for (var k = 0; k < 3; k++) { var v = T[t * 3 + k] * 3; for (var a = 0; a < 3; a++, o++) { p[o] = P[v + a]; n[o] = N[v + a]; } }
  };

  function create(ctx) {
  var cfg = ctx.cfg, T = ctx.T, el = ctx.el, $ = ctx.$;
  // ---------------------------------------------------------------------------
  // State. edits: { piece: { m: moved, r: turned (degrees), s: stretched, k: how softly it melts in, del, apart } }, in the frame of the piece it hangs on.
  // added: shapes put on the model, [{ id, kind, label, on: piece, place: matrix, twin, of }]. strokes: dabs in the frame of the piece they were made on,
  // so they follow it when it moves; every build plays them again.
  // ---------------------------------------------------------------------------
  var sc8 = { tool: 'select', mode: 'move', brush: 'draw', mirror: true, strength: 40, detail: 3, invert: false, whole: false, pat: 'scales', patSize: 3, paint: '#ef4444', plain: false, props: false, sel: null, edits: {}, added: [], strokes: [], undo: [], redo: [], radius: 6, shift: null, draft: false, placing: null };
  var sc8Drag = null, sc8Box = null, sc8Brush = null, sc8Ui = null, sc8Mark = null, skin = null, skinOf = null, saves = [], live = null, count = 0;
  var sc8MarkMat = new T.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.24, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  var EMBED = /[?&]embed=workshop\b/.test(location.search); // in the Workshop's mini editor: no view of its own, so no handles or brushes
  var loading = false; // sculpting came from the Workshop, but the clay it belongs to has not been built yet
  var clay = null; // what the page's clay build says: { pieces, kinds, k: size, off: where the drawing's 0 stands }

  function kit() { return cfg.sculpt && cfg.sculpt.kit === 'clay'; }
  function sculptOn() { return !!cfg.sculpt && (ctx.activeTab === 'sculpt' || (!!cfg.partEdit && ctx.activeTab === 'model')); }
  function sculptEdited() { return Object.keys(sc8.edits).length > 0 || sc8.strokes.length > 0 || sc8.added.length > 0; }
  function sculptState() { return { edits: JSON.stringify(sc8.edits), added: JSON.stringify(sc8.added), strokes: sc8.strokes.slice() }; }
  function sculptSnapshot() { sc8.undo.push(sculptState()); sc8.redo = []; if (sc8.undo.length > 60) sc8.undo.shift(); }
  function sculptStep(from, to) {
    var st = from.pop();
    if (!st) return;
    var now = sculptState();
    to.push(now);
    sc8.edits = JSON.parse(st.edits); sc8.added = JSON.parse(st.added); sc8.strokes = st.strokes;
    if (sc8.sel && !pieceInfo(sc8.sel)) sc8.sel = null;
    if (st.edits === now.edits && st.added === now.added && replay()) return;
    sculptCommit();
  }
  function sculptUndo() { sculptStep(sc8.undo, sc8.redo); }
  function sculptRedo() { sculptStep(sc8.redo, sc8.undo); }
  function clean(ed) { return !ed || (!ed.del && !ed.k && !ed.apart && !ed.m[0] && !ed.m[1] && !ed.m[2] && !ed.r[0] && !ed.r[1] && !ed.r[2] && ed.s[0] === 1 && ed.s[1] === 1 && ed.s[2] === 1); }
  function sculptEdit(id) { return sc8.edits[id] || (sc8.edits[id] = { m: [0, 0, 0], r: [0, 0, 0], s: [1, 1, 1] }); }
  function twinOf(id) {
    var a = addedOne(id), l = sculptPieces(), n;
    if (a) return a.twin && addedOne(a.twin) ? a.twin : null;
    n = /L$/.test(id) ? id.replace(/L$/, 'R') : /R$/.test(id) ? id.replace(/R$/, 'L') : null;
    return n && l.some(function (p) { return p.id === n; }) ? n : null;
  }
  function changed(id) { // the other side follows when Both sides is on
    var t = sc8.mirror && twinOf(id), e = sc8.edits[id];
    if (t && e) { var o = JSON.parse(JSON.stringify(e)); o.m[0] = -o.m[0]; o.r[1] = -o.r[1]; o.r[2] = -o.r[2]; sc8.edits[t] = o; }
    [id, t].forEach(function (i) { if (i && clean(sc8.edits[i])) delete sc8.edits[i]; });
  }

  // ---------------------------------------------------------------------------
  // Pieces and where they are
  // ---------------------------------------------------------------------------
  function addedOne(id) { return sc8.added.filter(function (a) { return a.id === id; })[0]; }
  function sculptPieces() {
    if (!cfg.sculpt) return [];
    if (!kit()) return cfg.sculpt.available();
    if (!clay) return [];
    var names = cfg.partNames || {}, list = clay.pieces.map(function (p) {
      var n = p.name || p.id;
      return { id: p.id, up: p.up, p: p.p, r: p.r, lo: p.lo, hi: p.hi, melts: p.melts, k: p.k, label: names[n] || n.charAt(0).toUpperCase() + n.slice(1), parent: p.melts ? null : p.up, section: 'Parts' };
    });
    sc8.added.forEach(function (a) {
      var K = a.kind === 'copy' ? list.filter(function (p) { return p.id === a.of; })[0] : clay.kinds.filter(function (q) { return q.kind === a.kind; })[0];
      if (K) list.push({ id: a.id, up: a.on, p: a.kind === 'copy' ? K.p : [0, 0, 0], r: K.r || 2, lo: K.lo, hi: K.hi, melts: true, k: K.k, label: a.label, parent: null, section: 'Added', added: a });
    });
    return list;
  }
  function pieceInfo(id) { return sculptPieces().filter(function (p) { return p.id === id; })[0]; }
  function frame() { return kit() && clay ? clay : { k: 1, off: [0, 0, 0] }; }
  function own(ed, c) {
    if (!ed) return ONE;
    var r = euler(ed.r || [0, 0, 0]), s = ed.s, m = [r[0] * s[0], r[1] * s[1], r[2] * s[2], 0, r[4] * s[0], r[5] * s[1], r[6] * s[2], 0, r[8] * s[0], r[9] * s[1], r[10] * s[2], 0], q = along(m, c);
    m[3] = c[0] + ed.m[0] - q[0]; m[7] = c[1] + ed.m[1] - q[1]; m[11] = c[2] + ed.m[2] - q[2];
    return m;
  }
  // The frame a piece hangs in, and the whole way from its drawing to where it is now.
  function hang(p, all) { var up = p.up && all.filter(function (q) { return q.id === p.up; })[0], m = up ? whole(up, all) : ONE; return p.added && p.added.place ? mul(m, p.added.place) : m; }
  function whole(p, all) { return mul(hang(p, all), own(sc8.edits[p.id], p.p)); }
  function gone(p, all) { while (p) { var e = sc8.edits[p.id]; if (e && e.del) return true; p = p.up && all.filter(function (q) { return q.id === p.up; })[0]; } return false; }
  function frameOf(id) { var all = sculptPieces(), p = all.filter(function (q) { return q.id === id; })[0]; return p ? whole(p, all) : ONE; }
  function sculptBounds(id) { // corners of the piece in the model's own coordinates
    if (!kit()) return cfg.sculpt.bounds(id);
    var all = sculptPieces(), p = all.filter(function (q) { return q.id === id; })[0], f = frame(), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    if (!p || gone(p, all)) return null;
    var m = whole(p, all);
    for (var i = 0; i < 8; i++) { var q = at(m, [(i & 1 ? p.hi : p.lo)[0], (i & 2 ? p.hi : p.lo)[1], (i & 4 ? p.hi : p.lo)[2]]); for (var j = 0; j < 3; j++) { var v = q[j] * f.k + f.off[j]; lo[j] = Math.min(lo[j], v); hi[j] = Math.max(hi[j], v); } }
    return { lo: lo, hi: hi };
  }
  // For the page's build: what to do to the figure, or null while the Sculpt tab was never used.
  function claySpec() {
    if (!kit() || !(ctx.activeTab === 'sculpt' || sculptEdited())) return null;
    var all = sculptPieces(), r = { off: sculptEdited() && clay ? clay.off.map(function (v) { return v / clay.k; }) : null, props: sc8.props, xf: {}, del: {}, soft: {}, add: [], links: [] };
    function round(m) { return m.map(function (v) { return Math.round(v * 1e4) / 1e4; }); }
    all.forEach(function (p) {
      var e = sc8.edits[p.id], m = whole(p, all);
      if (p.added) r.add.push({ id: p.id, kind: p.added.kind, of: p.added.of });
      if (gone(p, all)) { r.del[p.id] = 1; return; }
      if (p.added || m.some(function (v, i) { return Math.abs(v - ONE[i]) > 1e-6; })) r.xf[p.id] = round(m);
      if (e && e.k) r.soft[p.id] = e.k;
      var up = p.up && all.filter(function (q) { return q.id === p.up; })[0];
      if (!e || e.apart || !p.melts || !up || gone(up, all)) return;
      var h = hang(p, all), a = at(h, p.p), b = at(m, p.p), d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
      if (d <= 1) return;
      // the neck leaves the body the way the piece used to grow, and arrives the way the piece points now
      function way(m, from, to) { var v = along(m, [to[0] - from[0], to[1] - from[1], to[2] - from[2]]), l = Math.hypot(v[0], v[1], v[2]) || 1, t = ((b[0] - a[0]) * v[0] + (b[1] - a[1]) * v[1] + (b[2] - a[2]) * v[2]) / l / d, k = 0.6 * d * Math.max(0, Math.min(1, 0.6 + t)) / l; return v.map(function (q) { return q * k; }); }
      function middleOf(q) { return [0, 1, 2].map(function (i) { return (q.lo[i] + q.hi[i]) / 2; }); }
      var va = way(h, middleOf(up), p.p), vb = way(m, p.p, middleOf(p));
      r.links.push([p.id, round(a), round(b), Math.max(1.6, p.r * 0.82 * sizeOf(h)), Math.max(1.6, p.r * 0.82 * sizeOf(m)), round(a.map(function (v, i) { return v + va[i]; })), round(b.map(function (v, i) { return v - vb[i]; }))]);
    });
    return r;
  }

  // ---------------------------------------------------------------------------
  // Strokes on the mesh
  // ---------------------------------------------------------------------------
  function played(st) { // a stored dab, in the coordinates of the mesh
    var f = frame(), m = frameOf(st.id), c = at(m, st.c), g = sizeOf(m) * f.k, o = { t: st.t, c: [c[0] * f.k + f.off[0], c[1] * f.k + f.off[1], c[2] * f.k + f.off[2]], r: st.r * g, a: st.a, e: st.e * g, n: st.n, col: st.col, pat: st.pat, ps: st.ps * g, on: st.on };
    if (st.d) o.d = along(m, st.d).map(function (v) { return v * f.k; });
    if (st.tw) { var tw = played(st.tw); o.c2 = tw.c; o.d2 = tw.d; }
    if (st.pat) { var i = inverse(m); i = mul(i, [1 / f.k, 0, 0, -f.off[0] / f.k, 0, 1 / f.k, 0, -f.off[1] / f.k, 0, 0, 1 / f.k, -f.off[2] / f.k]); o.m = i.map(function (v) { return v * g; }); }
    return o;
  }
  function stored(o, id) { // the other way
    var f = frame(), m = frameOf(id), i = inverse(m), g = sizeOf(m) * f.k, st = { t: o.t, id: id, c: at(i, [(o.c[0] - f.off[0]) / f.k, (o.c[1] - f.off[1]) / f.k, (o.c[2] - f.off[2]) / f.k]), r: o.r / g, a: o.a, e: (o.e || 0) / g, n: o.n, col: o.col, pat: o.pat, ps: (o.ps || 0) / g, on: o.on };
    if (o.d) st.d = along(i, o.d.map(function (v) { return v / f.k; }));
    return st;
  }
  function pieceOf(entries) { // (entry, triangle) => piece
    var maps = !kit() && cfg.sculpt.maps && cfg.sculpt.maps(entries);
    return function (e, f) { return maps ? maps(e, f) : entries[e].sculptPiece || 'body'; };
  }
  function applyStrokes(entries) { // on every build: plays the strokes on the fresh model
    skin = null; saves = [];
    if (!sc8.strokes.length || (sc8.draft && sc8.strokes.length > 60)) return;
    var given = entries, fresh;
    entries = entries.filter(function (e) { return !e.noSculpt; });
    sc8.strokes.forEach(function (st) { if (st.t === 'paint' && (fresh = paintEntry(entries, st.col))) given.push(fresh); });
    skin = new Skin(entries, pieceOf(entries)); skinOf = null;
    saves.push({ n: 0, s: skin.clone() });
    sc8.strokes.forEach(function (st) { skin.dab(played(st)); });
    entries.forEach(function (e, i) { var q = skin.entry(i); e.positions = q.positions; e.normals = q.normals; });
    skin.list = entries;
  }
  function paintEntry(entries, name) { // the entry a paint colour goes into; it is empty at first
    if (entries.some(function (e) { return e.name === name; })) return null;
    var e = { name: name, positions: new Float32Array(0), normals: new Float32Array(0), color: '#' + name.replace(/^.*#/, ''), singlePart: true, sculptPiece: 'body', smoothGroup: entries[0] && entries[0].smoothGroup };
    entries.push(e);
    return e;
  }
  function usable() { return ctx.modelData.map(function (e, i) { return e.noSculpt ? -1 : i; }).filter(function (i) { return i >= 0; }); } // an entry flagged noSculpt (Holiday Tree ornaments) ignores brushes
  // The welded mesh of what is on screen, made when the first brush touches it.
  function getSkin() {
    if (skin && skinOf === ctx.modelData && skin.names.length === usable().length) return skin;
    var at = usable(), list = at.map(function (i) { return ctx.modelData[i]; });
    if (!(skin && skin.list && skin.list.length === list.length && skin.list.every(function (e, i) { return e === list[i]; }))) {
      skin = new Skin(list, pieceOf(ctx.modelData.slice()));
      saves = sc8.strokes.length ? [] : [{ n: 0, s: skin.clone() }];
    }
    skin.at = at; skinOf = ctx.modelData; live = null;
    return skin;
  }
  function openLive() { // room behind each mesh for the triangles that detail adds
    var s = getSkin();
    if (live) return;
    live = s.at.map(function (mi, e) {
      var g = ctx.modelMeshes[mi].geometry;
      g.boundingSphere = new T.Sphere(new T.Vector3(), 1e4);
      return { g: g, cap: s.slots[e].n };
    });
  }
  function show(tris) { // draws the changed triangles again
    var s = skin, seen = new Set(tris), span = live.map(function () { return [1e9, -1]; });
    live.forEach(function (b, e) {
      var n = s.slots[e].n;
      if (n <= b.cap) return;
      var cap = Math.ceil(n * 1.4) + 600;
      ['position', 'normal', 'color'].forEach(function (k) { var a = new Float32Array(cap * 9); a.set(b.g.attributes[k].array.subarray(0, Math.min(b.g.attributes[k].array.length, cap * 9))); b.g.setAttribute(k, new T.BufferAttribute(a, 3)); });
      var col = b.g.attributes.color.array, tint = new T.Color(ctx.modelData[s.at[e]].color || '#cbd5e1');
      if (sc8.plain) tint.set('#cbd5e1');
      for (var i = b.cap * 9; i < cap * 9; i += 3) { if (b.cap && ctx.modelData[s.at[e]].singlePart) { col[i] = col[0]; col[i + 1] = col[1]; col[i + 2] = col[2]; } else { col[i] = tint.r; col[i + 1] = tint.g; col[i + 2] = tint.b; } }
      b.cap = cap; b.fresh = true;
    });
    seen.forEach(function (t) {
      var e = s.E[t], q = s.S[t], g = live[e].g.attributes, w = span[e];
      s.write(t, q, g.position.array, g.normal.array);
      if (q < w[0]) w[0] = q; if (q > w[1]) w[1] = q;
    });
    live.forEach(function (b, e) {
      b.g.setDrawRange(0, s.slots[e].n * 3);
      if (span[e][1] < 0) return;
      ['position', 'normal'].forEach(function (k) { var a = b.g.attributes[k]; if (b.fresh) a.updateRange.count = -1; else { var lo = a.updateRange.count > 0 ? Math.min(a.updateRange.offset, span[e][0] * 9) : span[e][0] * 9, hi = Math.max(a.updateRange.count > 0 ? a.updateRange.offset + a.updateRange.count : 0, span[e][1] * 9 + 9); a.updateRange.offset = lo; a.updateRange.count = hi - lo; } a.needsUpdate = true; });
      b.fresh = false;
    });
  }
  // Puts the whole mesh on screen, exactly as long as it is, and tells the engine.
  function settle() {
    skin.at.forEach(function (mi, e) {
      var q = skin.entry(e), g = ctx.modelMeshes[mi].geometry, d = ctx.modelData[mi];
      d.positions = q.positions; d.normals = q.normals; if (d.shade) delete d.shade;
      g.setAttribute('position', new T.BufferAttribute(q.positions, 3)); g.setAttribute('normal', new T.BufferAttribute(q.normals, 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(q.positions.length), 3));
      g.setDrawRange(0, Infinity); g.computeBoundingSphere();
    });
    skin.list = skin.at.map(function (i) { return ctx.modelData[i]; });
    live = null;
    ctx.meshSettled();
    sculptRefresh();
  }
  // Undo and redo of brush strokes: from the nearest saved mesh, without building the model again.
  function replay() {
    var n = sc8.strokes.length, from = null;
    if (!skin || skinOf !== ctx.modelData) return false;
    saves = saves.filter(function (q) { return q.n === 0 || sc8.strokes[q.n - 1] === q.last; });
    saves.forEach(function (q) { if (q.n <= n && (!from || q.n > from.n)) from = q; });
    if (!from) return false;
    var at = skin.at, extra = skin.names;
    skin = from.s.clone(); skin.at = at;
    for (var i = skin.names.length; i < extra.length; i++) { skin.names.push(extra[i]); skin.slots.push({ t: new Int32Array(4), n: 0 }); }
    sc8.strokes.slice(from.n).forEach(function (st) { skin.dab(played(st)); });
    settle();
    return true;
  }
  function save() {
    var n = sc8.strokes.length, last = saves.length ? saves[saves.length - 1].n : -1e9;
    if (n - last < 80) return;
    saves.push({ n: n, last: sc8.strokes[n - 1], s: skin.clone() });
    if (saves.length > 5) saves.splice(saves[0].n === 0 ? 1 : 0, 1);
  }
  function dabAt(o, id) { // paints one dab and its mirror image
    var list = [stored(o, id)];
    if (sc8.mirror && !o.on) {
      var f = frame(), x = middle(), c = [2 * x - o.c[0], o.c[1], o.c[2]], q = Object.assign({}, o, { c: c });
      if (mirrorAxis() === 2) q.c = [o.c[0], o.c[1], 2 * x - o.c[2]];
      if (o.d) q.d = mirrorAxis() === 2 ? [o.d[0], o.d[1], -o.d[2]] : [-o.d[0], o.d[1], o.d[2]];
      q = stored(q, twinOf(id) || id);
      if (o.d && Math.abs(o.c[mirrorAxis()] - x) < o.r) list[0].tw = q; else list.push(q);
    }
    return list;
  }
  var COVER = ['texture', 'paint', 'smooth', 'inflate']; // brushes that can do a whole colour with one tap
  function brushNow() {
    var b = sc8.held || sc8.brush, k = [0, 0.5, 0.32, 0.2, 0.14, 0.1][sc8.detail], e = k ? Math.max(sc8.radius * k, 0.22) : 0, s = sc8.strength / 100;
    if (b === 'texture') e = sc8.detail ? Math.max(sc8.patSize / (3 + sc8.detail), 0.2) : 0;
    if (b === 'paint') e = Math.max(sc8.radius / 7, 0.3);
    if (b === 'inflate' && wholeNow()) e = 0;
    if (b === 'smooth' || b === 'flatten' || b === 'pinch') e = 0;
    return { t: b, r: sc8.radius, a: s, e: e, n: sc8.invert !== !!sc8.flip ? 1 : 0, col: b === 'paint' ? 'Paint ' + sc8.paint : undefined, pat: b === 'texture' ? sc8.pat : undefined, ps: b === 'texture' ? sc8.patSize : 0 };
  }
  // Which way is left and right: across x or across z, whichever the model is more alike on both sides of.
  var side = null;
  function mirrorAxis() { return kit() ? 0 : side ? side.a : (side = findSide()).a; }
  function middle() { return kit() ? frame().off[0] : (mirrorAxis(), side.m); }
  function findSide() {
    var pts = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], cell = new Set(), s;
    ctx.modelData.forEach(function (e) { var p = e.positions; for (var i = 0; i < p.length; i += 9) { pts.push([p[i], p[i + 1], p[i + 2]]); for (var k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p[i + k]); hi[k] = Math.max(hi[k], p[i + k]); } } });
    s = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 28 || 1;
    function id(x, y, z) { return Math.round(x / s) + ',' + Math.round(y / s) + ',' + Math.round(z / s); }
    var mx = (lo[0] + hi[0]) / 2, mz = (lo[2] + hi[2]) / 2, a = 0, b = 0;
    pts.forEach(function (p) { cell.add(id(p[0] - mx, p[1], p[2] - mz)); });
    cell.forEach(function (c) { var q = c.split(','); if (cell.has((-q[0]) + ',' + q[1] + ',' + q[2])) a++; if (cell.has(q[0] + ',' + q[1] + ',' + (-q[2]))) b++; });
    return b > a ? { a: 2, m: mz } : { a: 0, m: mx };
  }

  // ---------------------------------------------------------------------------
  // On screen: the selected piece, its handles, the brush ring
  // ---------------------------------------------------------------------------
  var over = null; // holds everything drawn on top; follows the model when the stage moves it
  function overlay() {
    if (!over) { over = new T.Group(); ctx.scene.add(over); }
    var m = ctx.modelMeshes[0];
    if (m && m.parent) { over.position.copy(m.parent.position); over.quaternion.copy(m.parent.quaternion); over.updateMatrixWorld(true); }
    return over;
  }
  function under(id, up, all) { var p = all.filter(function (q) { return q.id === id; })[0]; while (p) { if (p.id === up) return true; p = p.up && all.filter(function (q) { return q.id === p.up; })[0]; } return false; }
  function sculptHighlight() {
    if (sc8Mark) { overlay().remove(sc8Mark); sc8Mark.geometry.dispose(); sc8Mark = null; }
    var id = sculptOn() && sc8.tool === 'select' ? sc8.sel : null, out = [], all, who;
    if (!id) return;
    if (kit()) {
      all = sculptPieces(); who = {}; all.forEach(function (p) { who[p.id] = p.id === id || (id !== 'body' && !p.added && under(p.id, id, all)); });
      ctx.modelData.forEach(function (e) { if (who[e.sculptPiece]) for (var p = e.positions, i = 0; i < p.length; i++) out.push(p[i]); });
    } else if (cfg.sculpt.trisOf) cfg.sculpt.trisOf(id, ctx.modelData, out);
    if (!out.length) return;
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(out), 3));
    sc8Mark = new T.Mesh(g, sc8MarkMat);
    sc8Mark.renderOrder = 2;
    overlay().add(sc8Mark);
  }
  // Handles: three arrows to move, three rings to turn, three knobs (and one in the middle for all) to stretch.
  var hands = null, AXES = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], TINTS = [0xef4444, 0x22c55e, 0x3b82f6];
  function makeHands() {
    var g = new T.Group(), sets = {};
    function mat(c) { return new T.MeshBasicMaterial({ color: c, depthTest: false, transparent: true, opacity: 0.92 }); }
    function part(set, geo, axis, c, look) { var m = new T.Mesh(geo, mat(c)); m.renderOrder = 9; m.userData = { set: set, axis: axis }; if (look) m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3().fromArray(AXES[axis])); sets[set].add(m); return m; }
    ['move', 'turn', 'size'].forEach(function (n) { sets[n] = new T.Group(); g.add(sets[n]); });
    AXES.forEach(function (a, i) {
      var v = new T.Vector3().fromArray(a), m = part('move', new T.CylinderGeometry(0.022, 0.022, 0.8, 8), i, TINTS[i], true); m.position.copy(v).multiplyScalar(0.55);
      m = part('move', new T.ConeGeometry(0.075, 0.22, 14), i, TINTS[i], true); m.position.copy(v).multiplyScalar(1.05);
      m = part('turn', new T.TorusGeometry(1, 0.026, 8, 64), i, TINTS[i]); m.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), v);
      m = part('size', new T.CylinderGeometry(0.022, 0.022, 0.8, 8), i, TINTS[i], true); m.position.copy(v).multiplyScalar(0.5);
      m = part('size', new T.BoxGeometry(0.16, 0.16, 0.16), i, TINTS[i], true); m.position.copy(v).multiplyScalar(0.95);
    });
    part('size', new T.BoxGeometry(0.2, 0.2, 0.2), 3, 0xfbbf24);
    g.sets = sets; g.visible = false;
    sets.move.children[0].onBeforeRender = sets.turn.children[0].onBeforeRender = sets.size.children[0].onBeforeRender = fitHands;
    return g;
  }
  function fitHands() { if (!hands) return; var p = new T.Vector3(); hands.getWorldPosition(p); var s = p.distanceTo(ctx.camera.position) * Math.tan(ctx.camera.fov * Math.PI / 360) * 0.34; if (Math.abs(hands.scale.x - s) > 0.02 * s) { hands.scale.setScalar(s); hands.updateMatrixWorld(true); } }
  function placeHands() {
    if (!hands) { hands = makeHands(); overlay().add(hands); }
    var on = sculptOn() && !cfg.partEdit && sc8.tool === 'select' && sc8.sel, all = on && sculptPieces(), p = on && all.filter(function (q) { return q.id === sc8.sel; })[0];
    hands.visible = !!(p && !gone(p, all));
    if (!hands.visible) return;
    overlay();
    var f = frame(), m = whole(p, all), c = at(m, p.p), t = turned(m), M4 = new T.Matrix4();
    hands.position.set(c[0] * f.k + f.off[0], c[1] * f.k + f.off[1], c[2] * f.k + f.off[2]);
    if (sc8.mode === 'size') { M4.set(t[0], t[1], t[2], 0, t[4], t[5], t[6], 0, t[8], t[9], t[10], 0, 0, 0, 0, 1); hands.quaternion.setFromRotationMatrix(M4); } else hands.quaternion.set(0, 0, 0, 1);
    Object.keys(hands.sets).forEach(function (n) { hands.sets[n].visible = n === sc8.mode; });
    fitHands(); hands.updateMatrixWorld(true);
  }
  function sculptRefresh() {
    var flag = $('mm-sculpt-flag');
    if (flag) flag.hidden = !sculptEdited();
    if (!sc8Box) {
      sc8Box = new T.Box3Helper(new T.Box3(), new T.Color(0xfbbf24));
      sc8Box.visible = false;
      overlay().add(sc8Box);
    }
    overlay();
    var b = cfg.partEdit && sculptOn() && sc8.tool === 'select' && sc8.sel ? sculptBounds(sc8.sel) : null;
    sc8Box.visible = !!b;
    if (b) { sc8Box.box.min.set(b.lo[0], b.lo[1], b.lo[2]); sc8Box.box.max.set(b.hi[0], b.hi[1], b.hi[2]); }
    sculptHighlight();
    placeHands();
    if (sc8Ui) sc8Ui();
    if (cfg.partEdit) partEditRefresh();
  }
  // Part-edit mini window (cfg.partEdit): the settings of the selected piece, over the 3D view.
  // A parameter belongs to a piece when its `part` (a label or a list of labels) matches the piece's label from cfg.sculptLink / partNames.
  var peBox = null, peKey = '';
  function partEditRefresh() {
    var id = sculptOn() ? sc8.sel : null, piece = null;
    if (id) sculptPieces().forEach(function (q) { if (q.id === id) piece = q; });
    if (!peBox) {
      peBox = el('div', { class: 'mm-pe', id: 'mm-pe', role: 'dialog', 'aria-label': 'Part settings', hidden: '' });
      ctx.renderer.domElement.parentNode.appendChild(peBox);
    }
    if (!piece || (sc8.edits[id] && sc8.edits[id].del)) { peBox.hidden = true; peKey = ''; return; }
    var mine = (cfg.parameters || []).filter(function (p) {
      var w = [].concat(p.part || []);
      return (w.indexOf(piece.base) >= 0 || w.indexOf(piece.label) >= 0) && (!p.showIf || p.showIf(ctx.params));
    });
    var key = id + '|' + mine.map(function (p) { return p.key; }).join(',');
    var moved = !!(sc8.edits[id] && (sc8.edits[id].m[0] || sc8.edits[id].m[1] || sc8.edits[id].m[2]));
    if (key !== peKey) {
      peKey = key; ctx.resetMiniRefs();
      peBox.innerHTML = '';
      peBox.appendChild(el('div', { class: 'mm-pe-head' }, [
        el('strong', { text: piece.label }),
        el('button', { type: 'button', class: 'mm-pe-x', 'aria-label': 'Close part settings', text: '\u00d7', onclick: function () { sc8.sel = null; sculptRefresh(); } })
      ]));
      var body = el('div', { class: 'mm-pe-body' });
      if (mine.length) mine.forEach(function (p) { body.appendChild(ctx.sliderForMini(p)); });
      else body.appendChild(el('p', { class: 'mm-note', text: 'No settings for this part. Drag it to move it.' }));
      peBox.appendChild(body);
      peBox.appendChild(el('div', { class: 'mm-pe-foot' }, [
        el('button', { type: 'button', class: 'mm-btn', id: 'mm-pe-undo', text: 'Undo', onclick: function () { sculptUndo(); } }),
        el('button', { type: 'button', class: 'mm-btn', id: 'mm-pe-reset', text: 'Reset position', onclick: function () {
          var ed = sc8.edits[sc8.sel]; if (!ed) return;
          sculptSnapshot(); ed.m = [0, 0, 0]; if (clean(ed)) delete sc8.edits[sc8.sel];
          sculptCommit();
        } })
      ]));
    } else ctx.syncMiniRefs();
    var rb = $('mm-pe-reset'); if (rb) rb.hidden = !moved;
    var ub = $('mm-pe-undo'); if (ub) ub.hidden = !sc8.undo.length;
    ctx.syncSliderRefs();
    peBox.hidden = false;
  }

  function sculptCommit() { sc8.draft = false; ctx.rebuild(); }
  function sculptDraft() { sc8.draft = true; placeHands(); ctx.scheduleRebuild(); }

  function sculptBrushAt(point) {
    if (!sc8Brush) {
      sc8Brush = new T.Mesh(new T.SphereGeometry(1, 24, 16), new T.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.22, depthWrite: false }));
      overlay().add(sc8Brush);
    }
    sc8Brush.visible = !!point;
    if (point) { sc8Brush.position.set(point[0], point[1], point[2]); sc8Brush.scale.setScalar(sc8.radius); sc8Brush.material.color.set(sc8.brush === 'paint' ? sc8.paint : 0xfbbf24); }
  }

  // ---------------------------------------------------------------------------
  // Pointer
  // ---------------------------------------------------------------------------
  function aim(x, y) {
    var rect = ctx.renderer.domElement.getBoundingClientRect();
    ctx.pointerNDC.x = ((x - rect.left) / rect.width) * 2 - 1;
    ctx.pointerNDC.y = -((y - rect.top) / rect.height) * 2 + 1;
    ctx.raycaster.setFromCamera(ctx.pointerNDC, ctx.camera);
    return ctx.raycaster.ray;
  }
  function pick(x, y) { // { p: point in the model's coordinates, world, n: normal, id: piece, meshIndex, faceIndex }
    aim(x, y);
    var h = ctx.raycaster.intersectObjects(ctx.modelMeshes, false)[0];
    if (!h) return null;
    var p = h.object.worldToLocal(h.point.clone()), i = ctx.modelMeshes.indexOf(h.object);
    return { p: [p.x, p.y, p.z], world: h.point.clone(), n: [h.face.normal.x, h.face.normal.y, h.face.normal.z], id: pieceAt(i, h.faceIndex, p), meshIndex: i, faceIndex: h.faceIndex };
  }
  function pieceAt(i, face, p) { // the piece that triangle `face` of mesh i belongs to
    var q = skin && skinOf === ctx.modelData ? skin.at.indexOf(i) : -1;
    if (q >= 0) return skin.pieces[skin.Q[skin.slots[q].t[face]]];
    return kit() ? ctx.modelData[i].sculptPiece : cfg.sculpt.pieceAt(p, { meshIndex: i, faceIndex: face, point: p });
  }
  function planePoint(e, plane) { return aim(e.clientX, e.clientY).intersectPlane(plane, new T.Vector3()); }

  function onHands(x, y) {
    if (!hands || !hands.visible) return null;
    aim(x, y);
    var th = ctx.raycaster.params, h = ctx.raycaster.intersectObjects(hands.sets[sc8.mode].children, false)[0];
    if (h) return h.object.userData;
    // thin handles are hard to hit: a second try a few pixels around
    for (var r = 5; r <= 10; r += 5) for (var a = 0; a < 6; a++) { aim(x + r * Math.cos(a * 1.05), y + r * Math.sin(a * 1.05)); h = ctx.raycaster.intersectObjects(hands.sets[sc8.mode].children, false)[0]; if (h) return h.object.userData; }
    return null;
  }
  // Starts a drag on a handle or on the piece itself.
  function takePiece(drag, hand, e) {
    var all = sculptPieces(), p = all.filter(function (q) { return q.id === sc8.sel; })[0], h = hang(p, all), ed = sc8.edits[p.id];
    drag.id = p.id; drag.hang = h; drag.un = inverse(h); drag.base = JSON.parse(JSON.stringify(ed || { m: [0, 0, 0], r: [0, 0, 0], s: [1, 1, 1] })); if (!drag.base.r) drag.base.r = [0, 0, 0];
    drag.type = 'piece'; drag.hand = hand;
    if (!hand) return;
    var c = new T.Vector3(); hands.getWorldPosition(c); drag.c = c;
    if (hand.axis < 3) {
      drag.axis = new T.Vector3().fromArray(AXES[hand.axis]); if (sc8.mode === 'size') drag.axis.applyQuaternion(hands.quaternion);
      drag.local = drag.axis.toArray(); drag.axis.applyQuaternion(over.quaternion);
    }
    drag.x = e.clientX; drag.y = e.clientY;
    drag.from = hand.set === 'turn' ? angleOf(drag, e) : hand.axis < 3 ? slideOf(drag, e) : 0;
  }
  function slideOf(drag, e) { // how far along the axis the pointer is
    var ray = aim(e.clientX, e.clientY), a = drag.axis, w = drag.c.clone().sub(ray.origin), b = a.dot(ray.direction), d = 1 - b * b;
    return d < 1e-4 ? 0 : (b * w.dot(ray.direction) - w.dot(a)) / d;
  }
  function angleOf(drag, e) {
    var v = new T.Vector3(); ctx.camera.getWorldDirection(v);
    if (Math.abs(v.dot(drag.axis)) < 0.2) return ((e.clientX - drag.x) + (e.clientY - drag.y)) * 0.012;
    var p = planePoint(e, new T.Plane().setFromNormalAndCoplanarPoint(drag.axis, drag.c));
    if (!p) return drag.last || 0;
    var u = Math.abs(drag.axis.y) < 0.9 ? new T.Vector3(0, 1, 0) : new T.Vector3(1, 0, 0), x = new T.Vector3().crossVectors(u, drag.axis).normalize(), y = new T.Vector3().crossVectors(drag.axis, x);
    p.sub(drag.c);
    return drag.last = Math.atan2(p.dot(y), p.dot(x));
  }
  function movePiece(drag, e) {
    var ed = JSON.parse(JSON.stringify(drag.base)), f = frame(), d, i;
    if (!drag.hand) { d = planePoint(e, drag.plane); if (!d) return; d.sub(drag.start).applyQuaternion(over.quaternion.clone().invert()); d = along(drag.un, d.toArray().map(function (v) { return v / f.k; })); ed.m = ed.m.map(function (v, i) { return v + d[i]; }); }
    else if (drag.hand.set === 'move') { var s = slideOf(drag, e) - drag.from; d = along(drag.un, drag.local.map(function (v) { return v * s / f.k; })); ed.m = ed.m.map(function (v, i) { return v + d[i]; }); }
    else if (drag.hand.set === 'turn') {
      var a = angleOf(drag, e) - drag.from, h = turned(drag.hang), r = mul(mul(turned(inverse(h)), spin(drag.local, a)), mul(h, euler(ed.r)));
      ed.r = degrees(r).map(function (v) { return Math.round(v * 100) / 100; });
    } else {
      var g = drag.hand.axis === 3 ? Math.exp((e.clientX - drag.x - (e.clientY - drag.y)) * 0.006) : Math.max(0.15, (hands.scale.x * 0.95 + slideOf(drag, e) - drag.from) / (hands.scale.x * 0.95));
      for (i = 0; i < 3; i++) if (drag.hand.axis === 3 || drag.hand.axis === i) ed.s[i] = Math.max(0.2, Math.min(4, Math.round(ed.s[i] * g * 100) / 100));
    }
    sc8.edits[drag.id] = ed;
    changed(drag.id);
    sculptDraft();
  }

  function sculptPointerDown(e) {
    if (!sculptOn() || e.button !== 0 || e.target !== ctx.renderer.domElement) return;
    var hand = sc8.tool === 'select' && !sc8.placing ? onHands(e.clientX, e.clientY) : null, hit = hand ? null : pick(e.clientX, e.clientY);
    if (!hit && !hand) { sc8Drag = { type: 'none' }; return; }
    ctx.controls.enabled = false;
    overlay();
    var n = new T.Vector3(), drag = { moved: false };
    ctx.camera.getWorldDirection(n);
    if (hand) takePiece(drag, hand, e);
    else {
      drag.start = hit.world; drag.plane = new T.Plane().setFromNormalAndCoplanarPoint(n, hit.world);
      if (sc8.placing) { putOn(hit); drag.type = 'done'; }
      else if (sc8.tool === 'select') {
        sc8.sel = hit.id; sculptRefresh();
        if (sc8.sel && kit()) takePiece(drag, null, e); else if (sc8.sel) takePiece(drag, null, e); else drag.type = 'done';
      } else startStroke(drag, hit, e);
    }
    sc8Drag = drag;
  }
  function wholeNow() { return sc8.whole && COVER.indexOf(sc8.held || sc8.brush) >= 0; }
  function alike(hit) { // the names of all parts in the colour that was tapped
    var tint = ctx.modelData[hit.meshIndex].color;
    return usable().map(function (i) { return ctx.modelData[i]; }).filter(function (e) { return e.color === tint; }).map(function (e) { return e.name || 'body'; });
  }
  function startStroke(drag, hit, e) {
    var b = brushNow();
    if (b.t === 'paint') { var list = usable().map(function (i) { return ctx.modelData[i]; }); if (!list.some(function (q) { return q.name === b.col; })) { var fresh = paintEntry(list, b.col); ctx.addEntry(fresh); if (skin && skinOf === ctx.modelData) { skin.at.push(ctx.modelData.length - 1); skin.names.push(b.col); skin.slots.push({ t: new Int32Array(8), n: 0 }); live = null; } } }
    openLive();
    sculptSnapshot(); save();
    drag.type = 'stroke'; drag.moved = true; drag.id = hit.id; drag.last = hit.p; drag.x = e.clientX; drag.y = e.clientY; drag.queue = [];
    if (b.t === 'grab') { drag.grab = Object.assign(b, { c: hit.p, d: [0, 0, 0] }); drag.clean = skin.clone(); }
    else if (b.t === 'pull') drag.tip = hit.p;
    else if (wholeNow()) { drag.type = 'cover'; dab(Object.assign(b, { c: hit.p, on: alike(hit) }), hit.id); }
    else dab(Object.assign(b, { c: hit.p }), hit.id);
    sculptBrushAt(hit.p);
    if ($('mm-sculpt-flag')) $('mm-sculpt-flag').hidden = false;
  }
  function dab(o, id) {
    dabAt(o, id).forEach(function (st) { sc8.strokes.push(st); show(skin.dab(played(st))); });
    count++;
  }
  function strokeTo(drag, x, y) {
    var b = brushNow(), local, d, inv = over.quaternion.clone().invert();
    if (drag.grab || drag.tip) {
      local = planePoint({ clientX: x, clientY: y }, drag.plane);
      if (!local) return;
      local = local.sub(over.position).applyQuaternion(inv).toArray();
    }
    if (drag.grab) {
      drag.grab.d = local.map(function (v, k) { return v - drag.grab.c[k]; });
      var at = skin.at; skin = drag.clean.clone(); skin.at = at;
      var pair = dabAt(drag.grab, drag.id), out = [];
      drag.pair = pair;
      pair.forEach(function (st) { out = out.concat(skin.dab(played(st))); });
      live.forEach(function (q, i) { if (skin.slots[i].n < q.g.drawRange.count / 3) q.g.setDrawRange(0, skin.slots[i].n * 3); });
      var prev = drag.shown || []; drag.shown = out;
      show(out.concat(prev.filter(function (t) { return t < skin.nt; })));
      sculptBrushAt(local);
      return;
    }
    if (drag.tip) {
      d = local.map(function (v, k) { return v - drag.tip[k]; });
      var l = Math.hypot(d[0], d[1], d[2]), n = Math.min(12, Math.floor(l / (b.r * 0.12)));
      for (var i = 0; i < n; i++) { dab(Object.assign({}, b, { c: drag.tip, d: d.map(function (v) { return v / n; }) }), drag.id); drag.tip = drag.tip.map(function (v, k) { return v + d[k] / n * 0.97; }); }
      sculptBrushAt(drag.tip);
      return;
    }
    // dabs at even distances along the way, whatever the speed of the pointer
    var step = b.r * (b.t === 'texture' || b.t === 'paint' ? 0.4 : b.t === 'crease' ? 0.18 : 0.26), end = pick(x, y);
    if (!end) { drag.x = x; drag.y = y; return; }
    l = Math.hypot(end.p[0] - drag.last[0], end.p[1] - drag.last[1], end.p[2] - drag.last[2]);
    n = Math.min(10, Math.floor(l / step));
    if (n < 1) { sculptBrushAt(end.p); return; }
    for (i = 1; i <= n; i++) {
      var h = i === n ? pick(x, y) : pick(drag.x + (x - drag.x) * i / n, drag.y + (y - drag.y) * i / n);
      if (h) { dab(Object.assign({}, b, { c: h.p }), h.id); drag.last = h.p; }
    }
    drag.x = x; drag.y = y;
    sculptBrushAt(drag.last);
  }

  function sculptPointerMove(e) {
    if (!sculptOn()) return;
    if (!sc8Drag) {
      if (e.target !== ctx.renderer.domElement || e.pointerType === 'touch') return;
      if (sc8.tool === 'sculpt') { var h = pick(e.clientX, e.clientY); overlay(); sculptBrushAt(h && h.p); }
      else ctx.renderer.domElement.style.cursor = sc8.placing ? 'crosshair' : onHands(e.clientX, e.clientY) ? 'grab' : '';
      return;
    }
    var drag = sc8Drag;
    if (drag.type === 'none' || drag.type === 'done' || drag.type === 'cover') return;
    e.preventDefault();
    if (drag.type === 'stroke') {
      drag.ex = e.clientX; drag.ey = e.clientY;
      if (drag.queued) return;
      drag.queued = true;
      requestAnimationFrame(function () { drag.queued = false; if (sc8Drag === drag) strokeTo(drag, drag.ex, drag.ey); });
      return;
    }
    if (!drag.moved) {
      if (!drag.hand) { var q = planePoint(e, drag.plane); if (!q || q.distanceTo(drag.start) < 0.6) return; }
      drag.moved = true;
      sculptSnapshot();
    }
    movePiece(drag, e);
  }

  function sculptPointerUp() {
    var drag = sc8Drag;
    sc8Drag = null;
    ctx.controls.enabled = true;
    if (!drag || drag.type === 'none') {
      sculptBrushAt(null);
      if (drag && sculptOn() && !ctx.wasDragged() && sc8.tool === 'select' && sc8.sel) { sc8.sel = null; sculptRefresh(); }
      return;
    }
    if (drag.type === 'done' || !drag.moved) return;
    if (drag.type === 'piece') { sculptCommit(); return; }
    if (drag.queued) strokeTo(drag, drag.ex, drag.ey); // a drag that ends before its last frame ran
    if (drag.pair) sc8.strokes = sc8.strokes.concat(drag.pair);
    sculptBrushAt(null);
    if (sc8.strokes.length === sc8.undo[sc8.undo.length - 1].strokes.length) sc8.undo.pop();
    settle();
  }

  // ---------------------------------------------------------------------------
  // Adding, copying and deleting pieces
  // ---------------------------------------------------------------------------
  var LABELS = { ball: 'Ball', limb: 'Limb', horn: 'Horn', spike: 'Spike', plate: 'Plate', fin: 'Fin', claw: 'Claw', wing: 'Wing', eye: 'Eye', head: 'Dragon head' };
  function newId(kind) { for (var n = 1; ; n++) if (!addedOne(kind + '~' + n)) return kind + '~' + n; }
  // Strokes are played after the shapes have melted in, and carry them along. So a shape is put where the surface was before the strokes.
  function beforeStrokes(hit) {
    var a = skin, b = saves[0].s, best = 1e9, v = 0;
    for (var i = 0; i < b.nv; i++) { var d = Math.pow(a.P[i * 3] - hit.p[0], 2) + Math.pow(a.P[i * 3 + 1] - hit.p[1], 2) + Math.pow(a.P[i * 3 + 2] - hit.p[2], 2); if (d < best) { best = d; v = i; } }
    return { id: hit.id, p: [0, 1, 2].map(function (k) { return b.P[v * 3 + k]; }), n: [0, 1, 2].map(function (k) { return b.N[v * 3 + k]; }) };
  }
  function putOn(hit) {
    var kind = sc8.placing, f = frame(), all = sculptPieces(), on = all.filter(function (p) { return p.id === hit.id; })[0] || all[0], n = hit.n;
    while (on && !on.melts) on = all.filter(function (p) { return p.id === on.up; })[0]; // put on an eye: it belongs to the head
    if (skin && saves[0] && saves[0].n === 0 && sc8.strokes.length) hit = beforeStrokes(hit); n = hit.n;
    var c = [(hit.p[0] - f.off[0]) / f.k, (hit.p[1] - f.off[1]) / f.k, (hit.p[2] - f.off[2]) / f.k], flat = Math.hypot(n[1], n[2]), mid = sc8.mirror && Math.abs(c[0]) < 1.8 && flat > 0.3; // on the side of a thin plate it grows sideways, as a pair
    if (Math.hypot(n[0], flat) < 0.5) n = [0, 1, 0]; // a triangle too thin to face anywhere
    if (mid) { c[0] = 0; n = [0, n[1], n[2]]; }
    // y points outward, z as far to the front as it can; an eye and a head have z up, so that they stand the right way round
    var l = Math.hypot(n[0], n[1], n[2]) || 1, y = n.map(function (v) { return v / l; }), upright = kind === 'eye' || kind === 'head', z = Math.abs(y[2]) > 0.92 || (upright && Math.abs(y[1]) < 0.92) ? [0, 1, 0] : [0, 0, 1], d = z[0] * y[0] + z[1] * y[1] + z[2] * y[2];
    z = z.map(function (v, i) { return v - d * y[i]; }); l = Math.hypot(z[0], z[1], z[2]); z = z.map(function (v) { return v / l; });
    var x = [y[1] * z[2] - y[2] * z[1], y[2] * z[0] - y[0] * z[2], y[0] * z[1] - y[1] * z[0]], place = [x[0], y[0], z[0], c[0], x[1], y[1], z[1], c[1], x[2], y[2], z[2], c[2]];
    sculptSnapshot();
    var a = { id: newId(kind), kind: kind, on: on.id, place: mul(inverse(whole(on, all)), place) };
    a.label = LABELS[kind] + ' ' + a.id.replace(/^.*~/, '');
    sc8.added.push(a);
    if (sc8.mirror && !mid) {
      var o = twinOf(on.id) || on.id, b = { id: newId(kind), kind: kind, on: o, place: mul(inverse(frameOf(o)), flip(place)), twin: a.id };
      b.label = LABELS[kind] + ' ' + b.id.replace(/^.*~/, ''); a.twin = b.id; sc8.added.push(b);
    }
    sc8.sel = a.id; sc8.placing = null;
    sculptCommit(); sculptRefresh();
  }
  function duplicate() {
    var all = sculptPieces(), p = all.filter(function (q) { return q.id === sc8.sel; })[0];
    if (!p || !kit() || !p.melts || p.id === 'body') return;
    sculptSnapshot();
    var a = p.added ? { id: newId(p.added.kind === 'copy' ? p.added.of : p.added.kind), kind: p.added.kind, of: p.added.of, on: p.added.on, place: p.added.place } : { id: newId(p.id), kind: 'copy', of: p.id, on: p.up };
    a.label = p.label.replace(/ \d+$/, '') + ' ' + (+a.id.replace(/^.*~/, '') + (p.added && p.added.kind !== 'copy' ? 0 : 1));
    sc8.added.push(a);
    var ed = sc8.edits[a.id] = JSON.parse(JSON.stringify(sc8.edits[p.id] || { m: [0, 0, 0], r: [0, 0, 0], s: [1, 1, 1] }));
    ed.m[0] += Math.max(4, (p.hi[0] - p.lo[0]) * 0.6);
    sc8.sel = a.id;
    sculptCommit(); sculptRefresh();
  }
  function sculptToggleDelete() {
    if (!sc8.sel) return;
    if (kit() && sc8.sel === 'body') { ctx.toast('Everything hangs on the body, so it stays. You can stretch it instead.'); return; }
    sculptSnapshot();
    var a = addedOne(sc8.sel);
    if (a) { // an added shape just goes, with its twin and whatever was put on it
      var ids = [a.id]; if (sc8.mirror && a.twin) ids.push(a.twin);
      for (var i = 0; i < ids.length; i++) sc8.added.forEach(function (q) { if (ids.indexOf(q.on) >= 0 && ids.indexOf(q.id) < 0) ids.push(q.id); });
      sc8.added = sc8.added.filter(function (q) { return ids.indexOf(q.id) < 0; });
      ids.forEach(function (i) { delete sc8.edits[i]; });
      sc8.strokes = sc8.strokes.filter(function (st) { return ids.indexOf(st.id) < 0; });
      sc8.sel = null;
    } else { var ed = sculptEdit(sc8.sel); ed.del = !ed.del; changed(sc8.sel); }
    sculptCommit(); sculptRefresh();
  }

  // Sculpt for any generator: each separate closed shell of the model is a piece, found from the mesh after every build.
  // A shell can be moved, turned, stretched or deleted as a whole, so the surfaces stay closed. A model built as one shell has one piece.
  function sculptGeneric() {
    var last = null;
    function analyse(entries) {
      var groups = {}, order = [];
      entries.forEach(function (e, i) { var g = e.smoothGroup || ('#' + i); if (!groups[g]) { groups[g] = []; order.push(g); } groups[g].push(i); });
      var pieces = [], maps = entries.map(function (e) { return new Int32Array(e.positions.length / 9); }), counts = {};
      order.forEach(function (g) {
        var ids = new Map(), parent = [];
        function find(a) { while (parent[a] !== a) { parent[a] = parent[parent[a]]; a = parent[a]; } return a; }
        function vid(p, i) {
          var k = Math.round(p[i] * 1000) + ',' + Math.round(p[i + 1] * 1000) + ',' + Math.round(p[i + 2] * 1000), v = ids.get(k);
          if (v === undefined) { v = parent.length; parent.push(v); ids.set(k, v); }
          return v;
        }
        var tv = [];
        groups[g].forEach(function (ei) {
          var p = entries[ei].positions, t = [];
          for (var i = 0; i < p.length; i += 9) {
            var a = vid(p, i), b = vid(p, i + 3), c = vid(p, i + 6), ra = find(a), rb = find(b);
            if (ra !== rb) parent[rb] = ra;
            var rc = find(c), r2 = find(a);
            if (rc !== r2) parent[rc] = r2;
            t.push(a);
          }
          tv.push(t);
        });
        var rootTo = new Map();
        groups[g].forEach(function (ei, gi) {
          var t = tv[gi], m = maps[ei], p = entries[ei].positions, name = entries[ei].name || 'body';
          for (var f = 0; f < t.length; f++) {
            var r = find(t[f]), pi = rootTo.get(r);
            if (pi === undefined) { pi = pieces.length; rootTo.set(r, pi); pieces.push({ g: g, tris: {}, lo: [1e9, 1e9, 1e9], hi: [-1e9, -1e9, -1e9] }); }
            m[f] = pi;
            var P = pieces[pi];
            P.tris[name] = (P.tris[name] || 0) + 1;
            for (var c2 = 0; c2 < 9; c2++) { var ax = c2 % 3, v2 = p[f * 9 + c2]; if (v2 < P.lo[ax]) P.lo[ax] = v2; if (v2 > P.hi[ax]) P.hi[ax] = v2; }
          }
        });
      });
      // cfg.sculptLink(meshName, lo, hi) can return { key, label }: shells with the same key are one piece (a wheel and its axle).
      if (cfg.sculptLink) {
        var mlo = [1e9, 1e9, 1e9], mhi = [-1e9, -1e9, -1e9];
        pieces.forEach(function (P) { for (var a = 0; a < 3; a++) { mlo[a] = Math.min(mlo[a], P.lo[a]); mhi[a] = Math.max(mhi[a], P.hi[a]); } });
        var keyTo = {}, kept = [], remap = pieces.map(function (P) {
          var top = Object.keys(P.tris)[0], link = cfg.sculptLink(top, P.lo, P.hi, { lo: mlo, hi: mhi }), into = link && keyTo[link.key];
          if (!into) { kept.push(P); if (link) { keyTo[link.key] = P; P.linkLabel = link.label; } return kept.length - 1; }
          Object.keys(P.tris).forEach(function (n) { into.tris[n] = (into.tris[n] || 0) + P.tris[n]; });
          for (var a = 0; a < 3; a++) { into.lo[a] = Math.min(into.lo[a], P.lo[a]); into.hi[a] = Math.max(into.hi[a], P.hi[a]); }
          return kept.indexOf(into);
        });
        pieces = kept;
        maps.forEach(function (m) { for (var f = 0; f < m.length; f++) m[f] = remap[m[f]]; });
      }
      var names = cfg.partNames || {}, totals = {};
      pieces.forEach(function (P) {
        var best = Object.keys(P.tris).sort(function (a, b) { return P.tris[b] - P.tris[a]; })[0];
        P.name = best; P.base = P.linkLabel || names[best] || best.charAt(0).toUpperCase() + best.slice(1);
        totals[P.base] = (totals[P.base] || 0) + 1;
      });
      pieces.forEach(function (P) {
        counts[P.base] = (counts[P.base] || 0) + 1;
        P.id = P.base + '#' + counts[P.base];
        P.label = totals[P.base] > 1 ? P.base + ' ' + counts[P.base] : P.base;
        P.section = totals[P.base] > 1 ? P.base : 'Pieces';
      });
      return { pieces: pieces, maps: maps };
    }
    return {
      apply: function (entries) {
        last = null;
        if (!Object.keys(sc8.edits).length) { side = null; return entries; }
        var an = analyse(entries);
        an.pieces.forEach(function (P) {
          var ed = sc8.edits[P.id];
          P.ed = ed || null;
          P.c = [(P.lo[0] + P.hi[0]) / 2, (P.lo[1] + P.hi[1]) / 2, (P.lo[2] + P.hi[2]) / 2];
          P.p = P.c;
          if (!ed || ed.del) return;
          P.m = own(ed, P.c); P.nlo = [1e9, 1e9, 1e9]; P.nhi = [-1e9, -1e9, -1e9];
        });
        entries.forEach(function (e, ei) { // where the moved pieces end up; one below the bed is lifted back onto it
          var p = e.positions, m = an.maps[ei];
          for (var f = 0; f < m.length; f++) { var P = an.pieces[m[f]]; if (P.m) for (var k = 0; k < 9; k += 3) { var q = at(P.m, [p[f * 9 + k], p[f * 9 + k + 1], p[f * 9 + k + 2]]); for (var a = 0; a < 3; a++) { if (q[a] < P.nlo[a]) P.nlo[a] = q[a]; if (q[a] > P.nhi[a]) P.nhi[a] = q[a]; } } }
        });
        an.pieces.forEach(function (P) { if (P.m && P.nlo[1] < 0) { P.m[7] -= P.nlo[1]; P.nhi[1] -= P.nlo[1]; P.nlo[1] = 0; } });
        var out = [];
        entries.forEach(function (e, ei) {
          var p = e.positions, m = an.maps[ei], keep = [], i, k;
          for (var f = 0; f < m.length; f++) if (!(an.pieces[m[f]].ed && an.pieces[m[f]].ed.del)) keep.push(f);
          var np = new Float32Array(keep.length * 9), nm = new Int32Array(keep.length), sh = e.shade ? new Float32Array(keep.length * 3) : null;
          keep.forEach(function (f, n) {
            var P = an.pieces[m[f]];
            nm[n] = m[f];
            for (k = 0; k < 9; k += 3) { var q = [p[f * 9 + k], p[f * 9 + k + 1], p[f * 9 + k + 2]]; if (P.m) q = at(P.m, q); np[n * 9 + k] = q[0]; np[n * 9 + k + 1] = q[1]; np[n * 9 + k + 2] = q[2]; }
            if (sh) for (k = 0; k < 3; k++) sh[n * 3 + k] = e.shade[f * 3 + k];
          });
          if (!keep.length) return;
          var c = Object.assign({}, e); c.positions = np; if (sh) c.shade = sh;
          out.push(c); c.__map = nm;
        });
        an.pieces.forEach(function (P) { if (P.m) { P.lo = P.nlo; P.hi = P.nhi; } });
        last = { pieces: an.pieces, maps: out.map(function (e) { return e.__map; }) };
        return out;
      },
      _ensure: function () { if (!last) { last = analyse(ctx.modelData); last.pieces.forEach(function (P) { P.p = P.lo.map(function (v, i) { return (v + P.hi[i]) / 2; }); }); } return last; },
      maps: function () { var a = this._ensure(); return function (e, f) { var m = a.maps[e], P = m && a.pieces[m[f]]; return P ? P.id : 'body'; }; },
      available: function () { return this._ensure().pieces; },
      pieceAt: function (pt, hit) {
        var a = this._ensure(), m = hit && a.maps[hit.meshIndex];
        return m && a.pieces[m[hit.faceIndex]] ? a.pieces[m[hit.faceIndex]].id : null;
      },
      bounds: function (id) {
        var P = this._ensure().pieces.filter(function (q) { return q.id === id; })[0];
        return P && !(P.ed && P.ed.del) ? { lo: P.lo, hi: P.hi } : null;
      },
      isUnder: function () { return false; },
      trisOf: function (id, entries, out) {
        var a = this._ensure(), idx = -1;
        a.pieces.forEach(function (q, i) { if (q.id === id) idx = i; });
        if (idx < 0) return;
        entries.forEach(function (e, ei) {
          var m = a.maps[ei], p = e.positions;
          if (!m) return;
          for (var f = 0; f < m.length; f++) if (m[f] === idx) for (var k = 0; k < 9; k++) out.push(p[f * 9 + k]);
        });
      }
    };
  }
  function sculptTabConfig() {
    return {
      id: 'sculpt', label: 'Sculpt',
      hint: 'Drag to edit. Empty space orbits',
      onPick: function () {},
      mount: function (box) {
        box.appendChild(el('h3', { class: 'mm-group-title', text: 'Sculpt' }));
        function chip(text, on, title) { return el('button', { class: 'mm-chip', type: 'button', text: text, title: title || '', onclick: on }); }
        function row(l) { return el('div', { class: 'mm-chips' }, l); }
        function hide(n, on) { n.style.display = on ? 'none' : ''; } // rows are flex boxes, which ignore `hidden`
        function press(b, on) { b.setAttribute('aria-pressed', String(!!on)); }
        var toolBtns = {};
        function toolChip(id, label) { return toolBtns[id] = chip(label, function () { sc8.tool = id; sc8.placing = null; sculptBrushAt(null); sculptRefresh(); }); }
        var toolRow = row([toolChip('select', 'Parts'), toolChip('sculpt', 'Brushes')]);
        if (cfg.partEdit || EMBED) toolRow.style.display = 'none'; // moving parts lives on the Parametric tab; brushes need a view of their own
        box.appendChild(toolRow);
        var note = el('p', { class: 'mm-note' }), selectBox = el('div', {}), sculptBox = el('div', {});
        box.appendChild(note); box.appendChild(selectBox); box.appendChild(sculptBox);

        function slider(label, min, max, step, get, set, fmt, onDone, warnAt) {
          var out = el('span', { class: 'mm-slider-value' });
          var warn = el('span', { class: 'mm-slider-warn', hidden: '', text: 'May cause mesh errors' });
          function checkWarn(v) { if (warnAt) warn.hidden = v < warnAt; }
          var input = el('input', { type: 'range', min: String(min), max: String(max), step: String(step), 'aria-label': label });
          input.value = get(); out.textContent = fmt(get()); checkWarn(get());
          input.addEventListener('input', function () { set(Number(input.value)); out.textContent = fmt(Number(input.value)); checkWarn(Number(input.value)); });
          input.addEventListener('change', function () { if (onDone) onDone(); });
          return { node: el('div', { class: 'mm-slider' }, [el('div', { class: 'mm-slider-head' }, [el('span', { class: 'mm-slider-title' }, [el('label', { text: label }), warn]), out]), input]),
            sync: function () { input.value = get(); out.textContent = fmt(get()); checkWarn(get()); } };
        }
        var mirrorBtns = [];
        function mirrorChip() { var b = chip('Both sides', function () { sc8.mirror = !sc8.mirror; sc8Ui(); }, 'Do the same on the left and the right'); mirrorBtns.push(b); return b; }

        // ---- Parts ----
        var adds = {}, addBox = el('div', {}), modes = {};
        addBox.appendChild(el('h3', { class: 'mm-group-title', text: 'Add a shape' }));
        addBox.appendChild(row(Object.keys(LABELS).map(function (k) { return adds[k] = chip(LABELS[k], function () { sc8.placing = sc8.placing === k ? null : k; sc8.sel = null; sculptRefresh(); }); })));
        var chips = el('div', { class: 'mm-part-tree' }), detail = el('div', {}), chipKey = '', chipEls = {}, openers = {};
        selectBox.appendChild(row([modes.move = chip('Move', function () { sc8.mode = 'move'; sculptRefresh(); }), modes.turn = chip('Turn', function () { sc8.mode = 'turn'; sculptRefresh(); }), modes.size = chip('Stretch', function () { sc8.mode = 'size'; sculptRefresh(); }), mirrorChip()]));
        selectBox.appendChild(detail);
        selectBox.appendChild(addBox);
        selectBox.appendChild(el('h3', { class: 'mm-group-title', text: 'Pieces' }));
        selectBox.appendChild(chips);
        function partChip(p, inSummary) {
          return chipEls[p.id] = chip(p.label, function (e) { if (inSummary) e.preventDefault(); sc8.placing = null; sc8.sel = p.id; sculptRefresh(); });
        }
        // A piece with children is a collapsible row; pieces are grouped into sections by their `section` name.
        function partNode(p, list) {
          var kids = list.filter(function (q) { return q.parent === p.id; });
          if (!kids.length) return partChip(p, false);
          var d = el('details', { class: 'mm-part-node' }, [el('summary', {}, [partChip(p, true)]), el('div', { class: 'mm-part-kids' }, kids.map(function (q) { return partNode(q, list); }))]);
          kids.forEach(function (q) { openers[q.id] = { d: d, parent: p.id }; });
          return d;
        }
        var snapped = false;
        function change(f) {
          if (!sc8.sel) return;
          if (!snapped) { sculptSnapshot(); snapped = true; }
          var ed = sculptEdit(sc8.sel); if (!ed.r) ed.r = [0, 0, 0];
          f(ed); changed(sc8.sel); sculptDraft();
        }
        function done() { snapped = false; sculptCommit(); }
        function cur() { return (sc8.sel && sc8.edits[sc8.sel]) || { m: [0, 0, 0], r: [0, 0, 0], s: [1, 1, 1] }; }
        function pct(v) { return Math.round(v) + '%'; }
        function deg(v) { return Math.round(v) + '\u00b0'; }
        var turns = [['Tilt', 0], ['Swing', 1], ['Roll', 2]].map(function (q) { return slider(q[0], -180, 180, 5, function () { return (cur().r || [0, 0, 0])[q[1]]; }, function (v) { change(function (e) { e.r[q[1]] = v; }); }, deg, done); });
        var sizes = [['Width', 0], ['Height', 1], ['Depth', 2]].map(function (q) { return slider(q[0], 20, 400, 5, function () { return cur().s[q[1]] * 100; }, function (v) { change(function (e) { e.s[q[1]] = v / 100; }); }, pct, done); });
        // The Workshop's view has no handles, so there a piece moves with sliders.
        var moves = !EMBED ? [] : [['Left or right', 0], ['Up or down', 1], ['Forward or back', 2]].map(function (q) { return slider(q[0], -60, 60, 0.5, function () { return cur().m[q[1]]; }, function (v) { change(function (e) { e.m[q[1]] = v; }); }, function (v) { return v + ' mm'; }, done); });
        var melt = slider('Smooth join', 0.5, 14, 0.5, function () { var i = sc8.sel && pieceInfo(sc8.sel); return cur().k || (i && i.k) || 2; }, function (v) { change(function (e) { e.k = v; }); }, function (v) { return v.toFixed(1) + ' mm'; }, done);
        var delBtn = el('button', { class: 'mm-btn', type: 'button', title: 'Delete key', onclick: sculptToggleDelete });
        var dupBtn = el('button', { class: 'mm-btn', type: 'button', text: 'Copy', title: 'Ctrl+D', onclick: duplicate });
        var resetPiece = el('button', { class: 'mm-btn', type: 'button', text: 'Reset', onclick: function () {
          if (!sc8.sel || !sc8.edits[sc8.sel]) return;
          sculptSnapshot();
          var t = sc8.mirror && twinOf(sc8.sel);
          delete sc8.edits[sc8.sel]; if (t) delete sc8.edits[t];
          sculptCommit();
        } });
        var joinBtn = chip('Keep joined', function () { sculptSnapshot(); var e = sculptEdit(sc8.sel); if (!e.r) e.r = [0, 0, 0]; e.apart = !e.apart; changed(sc8.sel); sculptCommit(); sc8Ui(); }, 'Grows a neck between a moved piece and where it came from');
        var selName = el('p', { class: 'mm-note' }), moveBox = el('div', {}, moves.map(function (s) { return s.node; })), turnBox = el('div', {}, turns.map(function (s) { return s.node; })), sizeBox = el('div', {}, sizes.map(function (s) { return s.node; }));
        [selName, el('div', { class: 'mm-sculpt-acts' }, [delBtn, dupBtn, resetPiece]), moveBox, turnBox, sizeBox, melt.node, row([joinBtn])].forEach(function (n) { detail.appendChild(n); });
        var propBtn = chip('Fill overhangs', function () { sculptSnapshot(); sc8.props = !sc8.props; sculptCommit(); sc8Ui(); }, 'Grows material under moved and added parts, so they print without supports');
        var propRow = row([propBtn]); selectBox.appendChild(propRow);

        // ---- Brushes ----
        var brushes = [['draw', 'Build up', 'Brush to add clay.'], ['grab', 'Grab', 'Drag to pull a whole area.'], ['pull', 'Pull out', 'Drag to draw out a horn or a tail tip.'], ['crease', 'Crease', 'Brush to cut a sharp line, or raise one with Turn round.'], ['texture', 'Texture', 'Brush on scales, wrinkles or bumps.'], ['smooth', 'Smooth', 'Brush over bumps to soften them. Or hold Shift with any brush.'],
          ['inflate', 'Inflate', 'Brush to puff the surface out.'], ['flatten', 'Flatten', 'Brush to level the surface.'], ['pinch', 'Pinch', 'Brush along a line to draw the surface together.'], ['paint', 'Paint', 'Brush on a color. It becomes its own part for the print.']];
        var brushChips = el('div', { class: 'mm-chips' }), brushNote = el('p', { class: 'mm-note' });
        brushes.forEach(function (b) { var c = chip(b[1], function () { sc8.brush = b[0]; sc8Ui(); }); c.setAttribute('data-id', b[0]); brushChips.appendChild(c); });
        sculptBox.appendChild(brushChips); sculptBox.appendChild(brushNote);
        var pats = {}, patRow = row([['scales', 'Scales'], ['wrinkles', 'Wrinkles'], ['bumps', 'Bumps']].map(function (q) { return pats[q[0]] = chip(q[1], function () { sc8.pat = q[0]; sc8Ui(); }); }));
        var pS = slider('Pattern size', 1, 10, 0.5, function () { return sc8.patSize; }, function (v) { sc8.patSize = v; }, function (v) { return v + ' mm'; });
        var hues = [], colorRow = row((cfg.palette || []).slice(0, 18).map(function (c) { var hex = String(c.color || c).toLowerCase(), b = el('button', { class: 'mm-chip mm-sculpt-hue', type: 'button', title: c.name || hex, 'aria-label': 'Paint ' + (c.name || hex), onclick: function () { sc8.paint = hex; sc8Ui(); } }); b.style.background = hex; hues.push([b, hex]); return b; }));
        var anyHue = el('input', { type: 'color', value: sc8.paint, 'aria-label': 'Any paint color' });
        anyHue.addEventListener('input', function () { sc8.paint = anyHue.value; sc8Ui(); });
        colorRow.appendChild(anyHue);
        sculptBox.appendChild(patRow); sculptBox.appendChild(pS.node); sculptBox.appendChild(colorRow);
        var rS = slider('Brush size', 0.5, 40, 0.5, function () { return sc8.radius; }, function (v) { sc8.radius = v; }, function (v) { return v + ' mm'; });
        var sS = slider('Strength', 1, 100, 1, function () { return sc8.strength; }, function (v) { sc8.strength = v; }, function (v) { return v + '%'; }, null, 85);
        var dS = slider('Detail', 0, 5, 1, function () { return sc8.detail; }, function (v) { sc8.detail = v; }, function (v) { return ['Off', 'Rough', 'Low', 'Medium', 'Fine', 'Finest'][v]; });
        sculptBox.appendChild(rS.node); sculptBox.appendChild(sS.node); sculptBox.appendChild(dS.node);
        var invBtn = chip('Turn round', function () { sc8.invert = !sc8.invert; sc8Ui(); }, 'Press in instead of out. Or hold Alt.');
        var wholeBtn = chip('Whole color', function () { sc8.whole = !sc8.whole; sc8Ui(); }, 'One tap covers everything in the color you tap');
        sculptBox.appendChild(row([mirrorChip(), invBtn, wholeBtn]));

        // ---- both ----
        var undoBtn = el('button', { class: 'mm-btn', type: 'button', text: 'Undo', title: 'Ctrl+Z', onclick: sculptUndo });
        var redoBtn = el('button', { class: 'mm-btn', type: 'button', text: 'Redo', title: 'Ctrl+Y', onclick: sculptRedo });
        var plainBtn = chip('Plain clay', function () { sc8.plain = !sc8.plain; ctx.recolor(); sc8Ui(); }, 'Hide the colors while you work');
        var resetAll = el('button', { class: 'mm-btn mm-btn--block', type: 'button', text: 'Reset all', onclick: function () {
          if (!sculptEdited()) return;
          sculptSnapshot();
          sc8.edits = {}; sc8.added = []; sc8.strokes = []; sc8.sel = null;
          sculptCommit();
        } });
        box.appendChild(row([plainBtn]));
        box.appendChild(el('div', { class: 'mm-sculpt-acts' }, [undoBtn, redoBtn]));
        box.appendChild(resetAll);
        box.appendChild(el('p', { class: 'mm-note', text: 'The print check runs when you leave this tab, so all your edits are checked at once.' }));

        sc8Ui = function () {
          press(toolBtns.select, sc8.tool === 'select'); press(toolBtns.sculpt, sc8.tool === 'sculpt');
          selectBox.hidden = sc8.tool !== 'select'; sculptBox.hidden = sc8.tool !== 'sculpt';
          note.textContent = sc8.placing ? 'Tap the model where the ' + LABELS[sc8.placing].toLowerCase() + ' should grow.' : EMBED ? 'Tap a piece on the model or in the list, then change it here.' : sc8.tool === 'select' ? 'Tap a piece, then drag it or its handles.' : 'Pick a brush, then work on the model.';
          mirrorBtns.forEach(function (b) { press(b, sc8.mirror); });
          press(plainBtn, sc8.plain); press(invBtn, sc8.invert); press(wholeBtn, sc8.whole); hide(wholeBtn, COVER.indexOf(sc8.brush) < 0); press(propBtn, sc8.props);
          addBox.hidden = !kit(); hide(propRow, !kit());
          Object.keys(adds).forEach(function (k) { press(adds[k], sc8.placing === k); });
          Object.keys(modes).forEach(function (k) { press(modes[k], sc8.mode === k); });
          var list = sculptPieces(), key = list.map(function (p) { return p.id; }).join();
          if (key !== chipKey) {
            chipKey = key;
            while (chips.firstChild) chips.removeChild(chips.firstChild);
            chipEls = {}; openers = {};
            var names = [];
            list.forEach(function (p) { var n = p.section || 'Pieces'; if (names.indexOf(n) < 0) names.push(n); });
            names.forEach(function (n, i) {
              var tops = list.filter(function (p) { return (p.section || 'Pieces') === n && !(p.parent && list.some(function (q) { return q.id === p.parent; })); });
              var sec = el('details', { class: 'mm-part-node mm-part-section' }, [el('summary', { text: n }), el('div', { class: 'mm-part-kids' }, tops.map(function (p) { return partNode(p, list); }))]);
              if (i === 0 || n === 'Added') sec.open = true;
              chips.appendChild(sec);
            });
          }
          Object.keys(chipEls).forEach(function (id) { var e = sc8.edits[id]; press(chipEls[id], id === sc8.sel); chipEls[id].style.textDecoration = e && e.del ? 'line-through' : ''; });
          // Picking a nested piece on the model opens the rows that hold it.
          if (sc8.sel && chipEls[sc8.sel]) {
            var up = chipEls[sc8.sel].parentNode;
            while (up && up !== chips) { if (up.tagName === 'DETAILS') up.open = true; up = up.parentNode; }
            if (sc8.sel !== sc8Ui.lastSel) { var o = openers[sc8.sel]; if (o) o.d.open = true; }
          }
          sc8Ui.lastSel = sc8.sel;
          detail.hidden = !sc8.sel;
          if (sc8.sel) {
            var info = pieceInfo(sc8.sel), ed = sc8.edits[sc8.sel];
            selName.textContent = 'Selected: ' + (info ? info.label : sc8.sel);
            delBtn.textContent = ed && ed.del ? 'Restore' : 'Delete'; delBtn.hidden = kit() && sc8.sel === 'body';
            dupBtn.hidden = !(kit() && info && info.melts && info.id !== 'body');
            hide(melt.node, dupBtn.hidden); joinBtn.hidden = dupBtn.hidden;
            moveBox.hidden = sc8.mode !== 'move'; turnBox.hidden = sc8.mode !== 'turn'; sizeBox.hidden = sc8.mode !== 'size';
            press(joinBtn, !(ed && ed.apart));
            moves.concat(turns, sizes, [melt]).forEach(function (s) { s.sync(); });
          }
          undoBtn.disabled = !sc8.undo.length;
          redoBtn.disabled = !sc8.redo.length;
          Array.prototype.forEach.call(brushChips.children, function (c) { press(c, c.getAttribute('data-id') === sc8.brush); });
          brushNote.textContent = brushes.filter(function (b) { return b[0] === sc8.brush; })[0][2];
          hide(patRow, sc8.brush !== 'texture'); hide(pS.node, sc8.brush !== 'texture'); hide(colorRow, sc8.brush !== 'paint');
          Object.keys(pats).forEach(function (k) { press(pats[k], sc8.pat === k); });
          hues.forEach(function (h) { press(h[0], h[1] === sc8.paint); });
          [rS, sS, dS, pS].forEach(function (s) { s.sync(); });
          resetAll.disabled = !sculptEdited();
        };
      }
    };
  }
  return {
    state: sc8,
    on: sculptOn,
    edited: sculptEdited,
    applyStrokes: applyStrokes,
    refresh: sculptRefresh,
    commit: sculptCommit,
    brushAt: sculptBrushAt,
    generic: sculptGeneric,
    tabConfig: sculptTabConfig,
    kit: kit,
    painting: function () { return !!sc8Drag && sc8Drag.type === 'stroke'; },
    colored: function () { return !sc8.plain; },
    claySpec: claySpec,
    // The page's build of the clay is in: its pieces, its size and where it stands.
    clayArrived: function (c, k, off) {
      if (!c) return;
      clay = { pieces: c.pieces, kinds: c.kinds, k: k, off: off.slice() };
      if (loading) setTimeout(function () { loading = false; ctx.rebuild(); }, 0); // now the edits can find their pieces
    },
    // The sculpting as plain data, for a trip to the Workshop and back.
    save: function () { return { edits: sc8.edits, added: sc8.added, strokes: sc8.strokes, props: sc8.props }; },
    load: function (d) {
      sc8.edits = d.edits || {}; sc8.added = d.added || []; sc8.strokes = d.strokes || []; sc8.props = !!d.props;
      sc8.undo = []; sc8.redo = []; sc8.sel = null;
      loading = kit() && !clay;
    },
    loading: function () { return loading; },
    // A click on the model in the Workshop's view: picks the piece, or puts the waiting shape there.
    pickAt: function (d) {
      var id = pieceAt(d.meshIndex, d.triangle, d.point);
      if (sc8.placing) putOn({ p: d.point, n: d.normal, id: id });
      else { sc8.sel = id; sculptRefresh(); }
    },
    // Leaving or entering a tab with part-edit: back to the Select tool, nothing selected, no brush ring.
    resetForTab: function (tab) {
      sc8.tool = tab === 'sculpt' ? 'sculpt' : 'select'; sc8.sel = null; if (sc8Brush) sc8Brush.visible = false;
    },
    // Pointer and keyboard wiring, called once by the engine when the generator has a Sculpt tab.
    bindEvents: function () {
      // Capture phase on the parent, so a drag on the model is claimed before OrbitControls starts an orbit.
      ctx.renderer.domElement.parentNode.addEventListener('pointerdown', sculptPointerDown, true);
      window.addEventListener('pointermove', sculptPointerMove);
      window.addEventListener('pointerup', sculptPointerUp);
      window.addEventListener('pointercancel', sculptPointerUp);
      function typing(e) { var t = e.target; return t && (t.tagName === 'TEXTAREA' || (t.tagName === 'INPUT' && t.type !== 'range')); }
      window.addEventListener('keydown', function (e) {
        if (!sculptOn() || typing(e)) return;
        var k = e.key.toLowerCase();
        // Ctrl+Z undo, Ctrl+Y or Ctrl+Shift+Z redo (Cmd on a Mac), only in this tab.
        if ((e.ctrlKey || e.metaKey) && !e.altKey) {
          if (k === 'z' && !e.shiftKey) { e.preventDefault(); sculptUndo(); }
          else if (k === 'y' || (k === 'z' && e.shiftKey)) { e.preventDefault(); sculptRedo(); }
          else if (k === 'd' && sc8.sel && !cfg.partEdit) { e.preventDefault(); duplicate(); }
          return;
        }
        if (e.key === 'Escape' && sc8.placing) { sc8.placing = null; sc8Ui(); return; }
        if (sc8.tool === 'sculpt') { // Shift smooths, Alt turns the brush round, [ and ] change its size
          if (e.key === 'Shift') sc8.held = 'smooth'; else if (e.key === 'Alt') { sc8.flip = true; e.preventDefault(); }
          else if (k === '[' || k === ']') { sc8.radius = Math.max(0.5, Math.min(40, Math.round(sc8.radius * (k === ']' ? 1.2 : 0.8) * 2) / 2)); sc8Ui(); }
          return;
        }
        // Delete or Backspace removes the selected piece (Restore or Undo brings it back).
        if (cfg.partEdit || !sc8.sel || (e.key !== 'Delete' && e.key !== 'Backspace')) return;
        var cur = sc8.edits[sc8.sel];
        if (cur && cur.del) return;
        e.preventDefault();
        sculptToggleDelete();
      });
      window.addEventListener('keyup', function (e) { if (e.key === 'Shift') sc8.held = null; if (e.key === 'Alt') sc8.flip = false; });
      window.addEventListener('blur', function () { sc8.held = null; sc8.flip = false; });
    }
  };
  }
})();
