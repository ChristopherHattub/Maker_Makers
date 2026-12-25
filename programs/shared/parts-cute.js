/* Cute kit: soft flat shapes for the wearable generators (Pin Maker, Clog Faceplate Maker, Sunglasses Maker). docs/wearables-v2.md
 *
 * A shape is a function f(x, y) that gives the distance to its edge in mm (negative inside) with f.b = [x0, y0, x1, y1], a box
 * that holds it. Shapes are joined, blended and cut as functions; puff() turns one into a closed body with a flat back and a
 * rounded top edge. Bodies are flat arrays of triangle corners in the engine's axes: x right, y up (thickness), -z = shape y.
 * Everything that hangs over is built on the layer below, so a puffed shape prints flat with no supports.
 */
(function () {
  'use strict';
  var TAU = Math.PI * 2;

  // ---------------------------------------------------------------------------
  // Shapes
  // ---------------------------------------------------------------------------
  function shape(f, b) { f.b = b; return f; }
  function circle(cx, cy, r) { return shape(function (x, y) { return Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy)) - r; }, [cx - r, cy - r, cx + r, cy + r]); }
  function ell(cx, cy, rx, ry, rot) {
    var c = Math.cos(rot || 0), s = Math.sin(rot || 0), w = Math.hypot(rx * c, ry * s), h = Math.hypot(rx * s, ry * c);
    return shape(function (x, y) {
      var u = ((x - cx) * c + (y - cy) * s) / rx, v = (-(x - cx) * s + (y - cy) * c) / ry, k = Math.sqrt(u * u + v * v), g = Math.sqrt(u * u / (rx * rx) + v * v / (ry * ry));
      return g < 1e-9 ? -Math.min(rx, ry) : k * (k - 1) / g;
    }, [cx - w, cy - h, cx + w, cy + h]);
  }
  function box(cx, cy, w, h, r, rot) {
    var c = Math.cos(rot || 0), s = Math.sin(rot || 0), hw = w / 2, hh = h / 2, W = Math.abs(hw * c) + Math.abs(hh * s), H = Math.abs(hw * s) + Math.abs(hh * c);
    r = Math.min(r || 0, hw, hh);
    return shape(function (x, y) {
      var a = Math.abs((x - cx) * c + (y - cy) * s) - hw + r, b = Math.abs(-(x - cx) * s + (y - cy) * c) - hh + r;
      return Math.sqrt(Math.max(a, 0) * Math.max(a, 0) + Math.max(b, 0) * Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r;
    }, [cx - W, cy - H, cx + W, cy + H]);
  }
  function cap(x0, y0, x1, y1, r0, r1) { // a line with round ends, r0 thick at the start and r1 at the end
    if (r1 === undefined) r1 = r0;
    var dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1e-9, rr = r0 - r1, a2 = l2 - rr * rr;
    return shape(rr && a2 > 0 ? function (x, y) { // a cone with round ends: straight sides that touch both circles
      var u = x - x0, v = y - y0, q = u * dx + v * dy, z = q - l2, m = u * l2 - dx * q, n = v * l2 - dy * q, d = m * m + n * n, k = (rr < 0 ? -1 : 1) * rr * rr * d;
      if ((z < 0 ? -1 : 1) * a2 * z * z * l2 > k) return Math.sqrt(d + z * z * l2) / l2 - r1;
      if ((q < 0 ? -1 : 1) * a2 * q * q * l2 < k) return Math.sqrt(d + q * q * l2) / l2 - r0;
      return (Math.sqrt(d * a2 / l2) + q * rr) / l2 - r0;
    } : function (x, y) {
      var t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l2)), a = x - x0 - t * dx, b = y - y0 - t * dy;
      return Math.sqrt(a * a + b * b) - r0 - (r1 - r0) * t;
    }, [Math.min(x0 - r0, x1 - r1), Math.min(y0 - r0, y1 - r1), Math.max(x0 + r0, x1 + r1), Math.max(y0 + r0, y1 + r1)]);
  }
  function loops(ls) { // closed loops of [x, y]; a loop inside another one is a hole
    var n = 0, b = [1e9, 1e9, -1e9, -1e9], i = 0;
    ls.forEach(function (l) { n += l.length; });
    var ax = new Float64Array(n), ay = new Float64Array(n), ex = new Float64Array(n), ey = new Float64Array(n), il = new Float64Array(n);
    ls.forEach(function (l) {
      l.forEach(function (p, k) {
        var q = l[(k + 1) % l.length];
        ax[i] = p[0]; ay[i] = p[1]; ex[i] = q[0] - p[0]; ey[i] = q[1] - p[1]; il[i] = 1 / (ex[i] * ex[i] + ey[i] * ey[i] || 1e-12); i++;
        b[0] = Math.min(b[0], p[0]); b[1] = Math.min(b[1], p[1]); b[2] = Math.max(b[2], p[0]); b[3] = Math.max(b[3], p[1]);
      });
    });
    return shape(function (x, y) {
      var m = 1e18, inside = false, k, u, v, t, d;
      for (k = 0; k < n; k++) {
        u = x - ax[k]; v = y - ay[k];
        if ((v < 0) !== (v < ey[k]) && (u - ex[k] * v / ey[k] < 0)) inside = !inside;
        t = (u * ex[k] + v * ey[k]) * il[k]; t = t < 0 ? 0 : t > 1 ? 1 : t;
        u -= t * ex[k]; v -= t * ey[k]; d = u * u + v * v;
        if (d < m) m = d;
      }
      m = Math.sqrt(m);
      return inside ? -m : m;
    }, b);
  }
  function poly(pts) { return loops([pts]); }
  function offBox(b, x, y) { var a = Math.max(b[0] - x, x - b[2], 0), c = Math.max(b[1] - y, y - b[3], 0); return a || c ? Math.sqrt(a * a + c * c) : 0; }
  function around(fs) {
    return fs.reduce(function (b, f) { return [Math.min(b[0], f.b[0]), Math.min(b[1], f.b[1]), Math.max(b[2], f.b[2]), Math.max(b[3], f.b[3])]; }, [1e9, 1e9, -1e9, -1e9]);
  }
  function or() {
    var fs = [].concat.apply([], arguments).filter(Boolean), n = fs.length;
    if (n === 1) return fs[0];
    return shape(function (x, y) {
      var m = 1e9, i, d;
      for (i = 0; i < n; i++) { if (offBox(fs[i].b, x, y) >= m) continue; d = fs[i](x, y); if (d < m) m = d; }
      return m;
    }, around(fs));
  }
  function blend(k) { // join with soft corners of about k mm
    var fs = [].concat.apply([], [].slice.call(arguments, 1)).filter(Boolean), n = fs.length, b = around(fs);
    return shape(function (x, y) {
      var m = fs[0](x, y), i, d, h;
      for (i = 1; i < n; i++) {
        d = offBox(fs[i].b, x, y);
        if (d >= m + k) continue;
        d = fs[i](x, y); h = Math.max(k - Math.abs(m - d), 0) / k; m = Math.min(m, d) - h * h * k / 4;
      }
      return m;
    }, [b[0] - k / 4, b[1] - k / 4, b[2] + k / 4, b[3] + k / 4]);
  }
  function cut(a) { var g = [].concat.apply([], [].slice.call(arguments, 1)).filter(Boolean); if (!g.length) return a; g = or(g); return shape(function (x, y) { return Math.max(a(x, y), -g(x, y)); }, a.b); }
  function and(a, b) { return shape(function (x, y) { var d = a(x, y); return d > 6 ? d : Math.max(d, b(x, y)); }, [Math.max(a.b[0], b.b[0]), Math.max(a.b[1], b.b[1]), Math.min(a.b[2], b.b[2]), Math.min(a.b[3], b.b[3])]); }
  function grow(f, r) { return shape(function (x, y) { return f(x, y) - r; }, [f.b[0] - r, f.b[1] - r, f.b[2] + r, f.b[3] + r]); }
  function band(f, w) { return shape(function (x, y) { var d = f(x, y); return Math.max(d, -d - w); }, f.b); } // the outer w mm of a shape
  function place(f, dx, dy, s, rot, mirror) { // scaled by s, turned by rot, then moved
    s = s || 1;
    var c = Math.cos(rot || 0), n = Math.sin(rot || 0), m = mirror ? -1 : 1, b = [1e9, 1e9, -1e9, -1e9];
    [[0, 1], [0, 3], [2, 1], [2, 3]].forEach(function (i) {
      var u = f.b[i[0]] * s * m, v = f.b[i[1]] * s, x = u * c - v * n + dx, y = u * n + v * c + dy;
      b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)];
    });
    return shape(function (x, y) { x -= dx; y -= dy; return f((x * c + y * n) / s * m, (-x * n + y * c) / s) * s; }, b);
  }
  function sym(f) { var r = Math.max(Math.abs(f.b[0]), Math.abs(f.b[2])); return shape(function (x, y) { return f(Math.abs(x), y); }, [-r, f.b[1], r, f.b[3]]); } // the right half, mirrored
  function above(y0, w) { return shape(function (x, y) { return y0 - y; }, [-w, y0, w, y0 + 2 * w]); }

  // The same outline with true distances everywhere inside (joined shapes have wrong ones where their outlines met), read from a grid.
  function field(f, step) {
    var h = step || 0.5, ls = outline(f, h * 0.8), b = f.b, g, W, H, D, i, j;
    if (!ls.length) return f;
    g = loops(ls); W = Math.ceil((b[2] - b[0]) / h) + 5; H = Math.ceil((b[3] - b[1]) / h) + 5; D = new Float32Array(W * H);
    for (j = 0; j < H; j++) for (i = 0; i < W; i++) D[j * W + i] = g(b[0] + (i - 2) * h, b[1] + (j - 2) * h);
    return shape(function (x, y) {
      var u = (x - b[0]) / h + 2, v = (y - b[1]) / h + 2, a = Math.max(0, Math.min(W - 1.001, u)), c = Math.max(0, Math.min(H - 1.001, v)), i = a | 0, j = c | 0, n = j * W + i, q = a - i, r = c - j;
      return D[n] * (1 - q) * (1 - r) + D[n + 1] * q * (1 - r) + D[n + W] * (1 - q) * r + D[n + W + 1] * q * r + (u === a && v === c ? 0 : Math.hypot(u - a, v - c) * h);
    }, b);
  }

  function starPts(n, r0, r1, turn) { var p = [], i, a; for (i = 0; i < n * 2; i++) { a = (turn || 0) + Math.PI / 2 + i * Math.PI / n; p.push([Math.cos(a) * (i % 2 ? r1 : r0), Math.sin(a) * (i % 2 ? r1 : r0)]); } return p; }
  function star(cx, cy, r, n, inner, rot) { return grow(poly(starPts(n || 5, r * 0.86, r * 0.86 * (inner || 0.5), rot).map(function (q) { return [q[0] + cx, q[1] + cy]; })), r * 0.14); }
  function heart(cx, cy, r) { // two round lobes that taper to a soft point
    return blend(r * 0.12, cap(cx + r * 0.45, cy + r * 0.32, cx, cy - r * 0.8, r * 0.55, r * 0.12), cap(cx - r * 0.45, cy + r * 0.32, cx, cy - r * 0.8, r * 0.55, r * 0.12));
  }
  function gon(cx, cy, r, n, rot) { var p = [], i, a; for (i = 0; i < n; i++) { a = (rot || 0) + i / n * TAU; p.push([cx + r * 0.88 * Math.cos(a), cy + r * 0.88 * Math.sin(a)]); } return grow(poly(p), r * 0.12); }
  function petals(cx, cy, r, n, rot) { // a flower: round petals round a middle
    var l = [circle(cx, cy, r * 0.55)], i, a, pr = r * Math.min(0.42, Math.sin(Math.PI / n) * 0.78);
    for (i = 0; i < n; i++) { a = (rot === undefined ? Math.PI / 2 : rot) + i / n * TAU; l.push(circle(cx + (r - pr) * Math.cos(a), cy + (r - pr) * Math.sin(a), pr)); }
    return or(l);
  }
  function arc(cx, cy, r, a0, a1, w, n) { // part of a ring, w = half its thickness; angles in degrees
    var l = [], i, k = n || 14;
    for (i = 0; i < k; i++) {
      var a = (a0 + (a1 - a0) * i / k) * TAU / 360, b = (a0 + (a1 - a0) * (i + 1) / k) * TAU / 360;
      l.push(cap(cx + r * Math.cos(a), cy + r * Math.sin(a), cx + r * Math.cos(b), cy + r * Math.sin(b), w));
    }
    return or(l);
  }
  function path(pts, r0, r1) { // a soft line through points, r0 thick at the start and r1 at the end
    var l = [], i, n = pts.length - 1;
    if (r1 === undefined) r1 = r0;
    for (i = 0; i < n; i++) l.push(cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n));
    return or(l);
  }

  // ---------------------------------------------------------------------------
  // Letters (outlines from shared/fonts-text.js)
  // ---------------------------------------------------------------------------
  var glyphs = {};
  function glyph(font, ch) {
    var key = font + ch, F = window.FONTDATA || (typeof FONTDATA !== 'undefined' ? FONTDATA : null);
    if (key in glyphs) return glyphs[key];
    var g = F && F[font] && F[font].g[ch], out = null;
    if (g) {
      var ls = [], cur = null, x = 0, y = 0, op = null, nums = [], m, re = /([mlqz])|(-?\d+)/g;
      var flush = function () {
        var i, t, cx, cy, ex, ey;
        if (op === 'm') { x = nums[0]; y = nums[1]; cur = [[x, y]]; ls.push(cur); }
        else if (op === 'l') { x += nums[0]; y += nums[1]; cur.push([x, y]); }
        else if (op === 'q') {
          cx = x + nums[0]; cy = y + nums[1]; ex = x + nums[2]; ey = y + nums[3];
          for (i = 1; i <= 4; i++) { t = i / 4; cur.push([(1 - t) * (1 - t) * x + 2 * (1 - t) * t * cx + t * t * ex, (1 - t) * (1 - t) * y + 2 * (1 - t) * t * cy + t * t * ey]); }
          x = ex; y = ey;
        }
        nums = [];
      };
      while ((m = re.exec(g[1])) !== null) { if (m[1]) { flush(); op = m[1] === 'z' ? null : m[1]; } else nums.push(+m[2]); }
      flush();
      out = { adv: g[0], loops: ls };
    }
    glyphs[key] = out;
    return out;
  }
  // A word with capitals cap mm high, centred on 0, 0. Returns null when nothing can be drawn, else a shape with .w and .h.
  function text(font, str, capH, gap) {
    var F = (window.FONTDATA || (typeof FONTDATA !== 'undefined' ? FONTDATA : null) || {})[font], x = 0, l = [];
    if (!F) return null;
    var k = capH / F.cap;
    Array.from(String(str)).forEach(function (ch) {
      var g = glyph(font, ch) || (ch === ' ' ? null : glyph(font, ch.toUpperCase()) || glyph(font, '?'));
      if (!g || !g.loops.length) { x += capH * 0.4; return; }
      l.push(loops(g.loops.map(function (q) { return q.map(function (p) { return [p[0] * k + x, p[1] * k]; }); })));
      x += g.adv * k + (gap === undefined ? capH * 0.06 : gap);
    });
    if (!l.length) return null;
    var f = or(l), b = f.b, out = place(f, -(b[0] + b[2]) / 2, -(b[1] + b[3]) / 2);
    out.w = b[2] - b[0]; out.h = b[3] - b[1];
    return out;
  }

  // ---------------------------------------------------------------------------
  // Bodies
  // ---------------------------------------------------------------------------
  // o: { z0, z1, round: radius of the soft top edge (0 = sharp), step: grid in mm, hill(x, y): extra height }
  // Marching squares on a grid gives the outline; flat areas are merged into big squares, edges stay fine.
  function puff(f, o) {
    var h = o.step || 0.5, z0 = o.z0 || 0, z1 = o.z1, R = Math.max(0, Math.min(o.round === undefined ? 0.8 : o.round, z1 - z0 - 0.3)), out = [];
    var b = f.b, ox = Math.floor(b[0] / h - 1.5) * h + h * 0.37, oy = Math.floor(b[1] / h - 1.5) * h + h * 0.41;
    var W = Math.ceil((b[2] - ox) / h) + 3, H = Math.ceil((b[3] - oy) / h) + 3, N = W * H, F = new Float32Array(N), i, j, k, n, v;
    if (!(N > 0) || N > 4e6) return out;
    for (j = 0, n = 0; j < H; j++) for (i = 0; i < W; i++, n++) {
      v = i && j && i < W - 1 && j < H - 1 ? f(ox + i * h, oy + j * h) : h;
      F[n] = Math.abs(v) < h * 0.04 ? (v < 0 ? -1 : 1) * h * 0.04 : v; // an edge never runs through a grid point
    }
    var edge = new Map(), px = [], py = []; // points where the outline crosses the grid
    function cross(a, c) { // a and c: grid points on both sides
      var key = Math.min(a, c) * 2 + (Math.abs(a - c) === 1 ? 0 : 1), id = edge.get(key);
      if (id !== undefined) return id;
      if (a > c) { id = a; a = c; c = id; }
      var t = Math.max(0.04, Math.min(0.96, F[a] / (F[a] - F[c]))), ax = a % W, ay = (a - ax) / W, cx = c % W, cy = (c - cx) / W;
      id = N + px.length; px.push(ox + (ax + (cx - ax) * t) * h); py.push(oy + (ay + (cy - ay) * t) * h); edge.set(key, id);
      return id;
    }
    // every cell as a polygon (inside to the left), whole cells apart
    var whole = new Uint8Array(N), parts = [], rim = [];
    for (j = 0; j < H - 1; j++) for (i = 0; i < W - 1; i++) {
      n = j * W + i;
      var c = [n, n + 1, n + W + 1, n + W], s = [F[c[0]] < 0, F[c[1]] < 0, F[c[2]] < 0, F[c[3]] < 0], count = s[0] + s[1] + s[2] + s[3];
      if (!count) continue;
      if (count === 4) { whole[n] = 1; continue; }
      if (count === 2 && s[0] === s[2]) { // two corners that only touch: kept apart
        for (k = 0; k < 4; k++) if (s[k]) { var e0 = cross(c[k], c[(k + 1) % 4]), e1 = cross(c[k], c[(k + 3) % 4]); parts.push([c[k], e0, e1]); rim.push([e0, e1]); }
        continue;
      }
      var pg = [], from = -1, to = -1;
      for (k = 0; k < 4; k++) {
        if (s[k]) pg.push(c[k]);
        if (s[k] !== s[(k + 1) % 4]) { v = cross(c[k], c[(k + 1) % 4]); pg.push(v); if (s[k]) from = v; else to = v; }
      }
      parts.push(pg); rim.push([from, to]);
    }
    if (!parts.length) return out;
    // distance from the outline to the grid points near it
    var reach = R + h * 1.5, D = new Float32Array(N).fill(1e6);
    if (R > 0) rim.forEach(function (e) {
      var x0 = px[e[0] - N], y0 = py[e[0] - N], dx = px[e[1] - N] - x0, dy = py[e[1] - N] - y0, l2 = dx * dx + dy * dy || 1e-9;
      var i0 = Math.max(0, Math.floor((Math.min(x0, x0 + dx) - reach - ox) / h)), i1 = Math.min(W - 1, Math.ceil((Math.max(x0, x0 + dx) + reach - ox) / h));
      var j0 = Math.max(0, Math.floor((Math.min(y0, y0 + dy) - reach - oy) / h)), j1 = Math.min(H - 1, Math.ceil((Math.max(y0, y0 + dy) + reach - oy) / h));
      for (var jj = j0; jj <= j1; jj++) for (var ii = i0; ii <= i1; ii++) {
        var m = jj * W + ii;
        if (F[m] >= 0) continue;
        var u = ox + ii * h - x0, w = oy + jj * h - y0, t = Math.max(0, Math.min(1, (u * dx + w * dy) / l2));
        u -= t * dx; w -= t * dy; u = u * u + w * w;
        if (u < D[m]) D[m] = u;
      }
    });
    for (n = 0; n < N; n++) D[n] = D[n] < 1e5 ? Math.sqrt(D[n]) : 1e3;
    function X(id) { return id < N ? ox + (id % W) * h : px[id - N]; }
    function Y(id) { return id < N ? oy + Math.floor(id / W) * h : py[id - N]; }
    function Z(id) {
      var d = id < N ? D[id] : 0, z = z1;
      if (d < R) z = z1 - R + Math.sqrt(Math.max(0, R * R - (R - d) * (R - d)));
      return o.hill ? z + o.hill(X(id), Y(id), d) : z;
    }
    function put(a, c, d, top) {
      if (!top) { var t = c; c = d; d = t; }
      [a, c, d].forEach(function (id) { out.push(X(id), top ? Z(id) : z0, -Y(id)); });
    }
    // caps: whole cells grow into squares where the surface is flat
    [true, false].forEach(function (top) {
      var size = new Uint8Array(N), used = new Uint8Array(N), S = o.hill && top ? 0 : 5, lv, q, r;
      function flat(m) { return whole[m] && (!top || !R || (D[m] >= R && D[m + 1] >= R && D[m + W] >= R && D[m + W + 1] >= R)); }
      for (n = 0; n < N; n++) if (whole[n]) size[n] = 1;
      for (lv = 1; lv <= S; lv++) {
        var L = 1 << lv, half = L >> 1;
        for (j = 0; j + L < H; j += L) for (i = 0; i + L < W; i += L) {
          n = j * W + i; q = [n, n + half, n + half * W, n + half * W + half];
          if (q.every(function (m) { return size[m] === half && (half > 1 || flat(m)); })) { size[n] = L; size[q[1]] = size[q[2]] = size[q[3]] = 0; }
        }
      }
      parts.forEach(function (p) { p.forEach(function (id) { if (id < N) used[id] = 1; }); });
      for (n = 0; n < N; n++) if (size[n]) { r = size[n]; used[n] = used[n + r] = used[n + r * W] = used[n + r * W + r] = 1; }
      for (n = 0; n < N; n++) {
        r = size[n];
        if (!r) continue;
        var ring = [];
        for (k = 0; k < r; k++) if (used[n + k]) ring.push(n + k);
        for (k = 0; k < r; k++) if (used[n + r + k * W]) ring.push(n + r + k * W);
        for (k = 0; k < r; k++) if (used[n + r * W + r - k]) ring.push(n + r * W + r - k);
        for (k = 0; k < r; k++) if (used[n + (r - k) * W]) ring.push(n + (r - k) * W);
        if (ring.length === 4) { put(ring[0], ring[1], ring[2], top); put(ring[0], ring[2], ring[3], top); }
        else { q = n + (r >> 1) * (W + 1); for (k = 0; k < ring.length; k++) put(q, ring[k], ring[(k + 1) % ring.length], top); }
      }
      parts.forEach(function (p) { for (var t = 1; t < p.length - 1; t++) put(p[0], p[t], p[t + 1], top); });
    });
    rim.forEach(function (e) { // the wall; the inside lies to the left of e[0] -> e[1]
      var x0 = X(e[0]), y0 = -Y(e[0]), x1 = X(e[1]), y1 = -Y(e[1]), t0 = Z(e[0]), t1 = Z(e[1]);
      out.push(x0, z0, y0, x1, z0, y1, x1, t1, y1, x0, z0, y0, x1, t1, y1, x0, t0, y0);
    });
    return out;
  }
  // The outline loops of a shape, as lists of [x, y] (for drawing it on a canvas).
  function outline(f, step) {
    var t = puff(f, { z0: 0, z1: 1, round: 0, step: step }), next = {}, ls = [], i, key;
    function id(x, y) { return x.toFixed(4) + ',' + y.toFixed(4); }
    for (i = t.length - 18; i >= 0 && t[i + 1] === 0 && t[i + 4] === 0 && t[i + 7] === 1; i -= 18) next[id(t[i], -t[i + 2])] = [t[i + 3], -t[i + 5], t[i], -t[i + 2]]; // the walls come last, six corners each
    for (key in next) {
      var l = [], k = key;
      while (next[k]) { var q = next[k]; delete next[k]; l.push([q[2], q[3]]); k = id(q[0], q[1]); }
      if (l.length > 2) ls.push(l);
    }
    return ls;
  }

  function add(list, more) { for (var i = 0; i < more.length; i++) list.push(more[i]); return list; }
  // Rows of points from the bottom ring to the top ring, all the same length and counter-clockwise seen from above; hole: a second
  // stack of rings inside it, so the body is a tube. Points are [x, y, height].
  function stack(rings, hole) {
    var o = [], i, j, k, n = rings[0].length;
    function tri(a, b, c) { o.push(a[0], a[2], -a[1], b[0], b[2], -b[1], c[0], c[2], -c[1]); }
    function side(R, flip) {
      for (i = 1; i < R.length; i++) for (j = 0; j < n; j++) {
        k = (j + 1) % n;
        if (flip) { tri(R[i - 1][k], R[i - 1][j], R[i][j]); tri(R[i - 1][k], R[i][j], R[i][k]); }
        else { tri(R[i - 1][j], R[i - 1][k], R[i][k]); tri(R[i - 1][j], R[i][k], R[i][j]); }
      }
    }
    function lid(R, Q, up) {
      var c = [0, 0, 0];
      if (!Q) { R.forEach(function (p) { c[0] += p[0] / n; c[1] += p[1] / n; c[2] += p[2] / n; }); }
      for (j = 0; j < n; j++) {
        k = (j + 1) % n;
        if (Q) { if (up) { tri(R[j], R[k], Q[k]); tri(R[j], Q[k], Q[j]); } else { tri(R[k], R[j], Q[j]); tri(R[k], Q[j], Q[k]); } }
        else if (up) tri(c, R[j], R[k]); else tri(c, R[k], R[j]);
      }
    }
    side(rings, false);
    if (hole) side(hole, true);
    lid(rings[0], hole && hole[0], false);
    lid(rings[rings.length - 1], hole && hole[hole.length - 1], true);
    return volume(o) < 0 ? map(o, function (x, y, z) { return [x, y, z]; }, true) : o; // rings may run either way
  }
  function volume(t) {
    var v = 0, i;
    for (i = 0; i < t.length; i += 9) v += t[i] * (t[i + 4] * t[i + 8] - t[i + 5] * t[i + 7]) - t[i + 1] * (t[i + 3] * t[i + 8] - t[i + 5] * t[i + 6]) + t[i + 2] * (t[i + 3] * t[i + 7] - t[i + 4] * t[i + 6]);
    return v / 6;
  }
  // Every corner through fn(x, y, z) -> [x, y, z]; fn must turn or move only, or set flip for a mirror.
  function map(t, fn, flip) {
    var o = new Array(t.length), i, k, q;
    for (i = 0; i < t.length; i += 9) for (k = 0; k < 3; k++) {
      q = fn(t[i + k * 3], t[i + k * 3 + 1], t[i + k * 3 + 2]);
      var at = i + (flip ? 2 - k : k) * 3;
      o[at] = q[0]; o[at + 1] = q[1]; o[at + 2] = q[2];
    }
    return o;
  }

  // ---------------------------------------------------------------------------
  // Page: picture cards for every option, looks as presets
  // ---------------------------------------------------------------------------
  // o: { build(params, draft), draw(meshes): turns them for the picture, base: params the pictures start from,
  //      rows: [{ key, label, items: [names], value, with: params for the pictures, only: RegExp of the parts to draw, draw, show(params), pick(i, api) }],
  //      looks: [{ label, values }], sliders, head(container, api), keep: keys that Surprise me leaves alone, config: engine settings }
  function page(o) {
    var never = function () { return false; }, params = [], defaults = {}, now = null, cards;
    o.rows.forEach(function (r) { params.push({ group: 'Style', key: r.key, label: r.label, unit: '', min: 0, max: r.items.length - 1, step: 1, value: r.value || 0, options: r.items, showIf: never }); });
    params = params.concat(o.sliders);
    params.forEach(function (p) { defaults[p.key] = p.value; });
    function picture(v, only, draw) {
      var m = o.build(Object.assign({}, defaults, o.base, v), true).filter(function (e) { return !only || only.test(e.name); });
      draw = draw || o.draw;
      return (draw ? draw(m) : m).map(function (e) { return { name: e.name, color: e.color, positions: new Float32Array(e.positions) }; });
    }
    function applyLook(l) { return function (api) { api.setParams(Object.assign({}, defaults, l.values)); if (o.onLook) o.onLook(l, api); }; }
    cards = window.MMCards.tab({
      id: 'styles', label: 'Styles', hint: o.hint, head: o.head,
      looks: o.looks.map(function (l) {
        return { label: l.label, apply: applyLook(l), pic: function () { return picture(Object.assign({}, l.values, l.pic)); },
          active: function () { return !!now && Object.keys(l.values).every(function (k) { return now[k] === l.values[k]; }); } };
      }),
      rows: o.rows.map(function (r) {
        return { title: r.label, show: r.show && function () { return !now || r.show(now); }, items: r.items.map(function (name, i) {
          return { label: name,
            apply: function (api) { var v = {}; v[r.key] = i; api.setParams(v); if (r.pick) r.pick(i, api); },
            active: function () { return !!now && Math.round(now[r.key]) === i; },
            pic: function () { var v = Object.assign({}, r.with); v[r.key] = i; return picture(v, r.only, r.draw); } };
        }) };
      }),
      surprise: function (api) {
        var v = {};
        o.rows.forEach(function (r) { if ((o.keep || []).indexOf(r.key) < 0) v[r.key] = Math.floor(Math.random() * r.items.length); });
        api.setParams(Object.assign(v, o.surprise && o.surprise(v)));
      }
    });
    var cfg = Object.assign({
      parameters: params, coloredTabs: ['styles'], tabsFirst: true, hidePresets: true, creaseShading: 40, sculpt: false,
      presets: [{ label: 'Default', values: defaults }].concat(o.looks.map(function (l) { return { label: l.label, values: Object.assign({}, defaults, l.values) }; })),
      build: function (p) {
        now = p;
        var m = o.build(p, false);
        cards.sync();
        return m.map(function (e) { return Object.assign(e, { positions: new Float32Array(e.positions), singlePart: true }); });
      }
    }, o.config);
    cfg.tabs = [cards.tab].concat(o.tabs || []);
    return cfg;
  }

  window.Cute = {
    shape: shape, circle: circle, ell: ell, box: box, cap: cap, loops: loops, poly: poly, or: or, blend: blend, cut: cut, and: and, grow: grow, band: band, place: place, field: field, sym: sym, above: above,
    star: star, heart: heart, gon: gon, petals: petals, arc: arc, path: path, text: text, puff: puff, outline: outline, stack: stack, add: add, map: map, page: page
  };
})();
