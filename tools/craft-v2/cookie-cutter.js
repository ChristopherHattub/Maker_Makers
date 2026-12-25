      // =======================================================================
      // Cookie Cutter Maker (source: tools/craft-v2/cookie-cutter.js): 38 drawings, a letter or the visitor's picture as a cutter, a stamp that
      // presses the drawing into the dough, or both in one piece. The outline becomes a mask on a fine grid, the mask a distance field, and
      // the walls are traced from that. Everything is modelled as seen from the bed side up, so left and right are swapped against the
      // finished cookie: cutter and stamp are turned over in use.
      // =======================================================================
      var SHAPES = DRAWN_NAMES.concat(['Rectangle', 'Polygon', 'Pointy star', 'Petal flower', 'Letter', 'Your picture']), nD = DRAWN_NAMES.length;
      var KITS = ['Cutter', 'Cutter and stamp', 'All in one'], PRINTS = ['Drawing', 'Drawing and edge', 'Edge line', 'Words', 'Little hearts', 'Waffle'], HOLDS = ['Plain rim', 'One bar', 'Cross', 'Finger tabs'], GRIPS = ['No grip', 'Round knob', 'Heart knob', 'Flower knob', 'Star knob'];
      var FAR = 1e12;
      function edt1d(f, n, d, v, z) {
        var k = 0, q, s;
        v[0] = 0; z[0] = -FAR; z[1] = FAR;
        for (q = 1; q < n; q++) {
          while (true) {
            s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
            if (s <= z[k]) k--; else break;
            if (k < 0) { k = 0; break; }
          }
          k++; v[k] = q; z[k] = s; z[k + 1] = FAR;
        }
        k = 0;
        for (q = 0; q < n; q++) {
          while (z[k + 1] < q) k++;
          d[q] = (q - v[k]) * (q - v[k]) + f[v[k]];
        }
      }
      function edt2d(feat, N, wantFeature) {
        // squared distance (pixels) from every pixel to the nearest pixel whose mask value equals wantFeature
        var g = new Float64Array(N * N), f = new Float64Array(N), d = new Float64Array(N), v = new Int32Array(N), z = new Float64Array(N + 1), i, j;
        for (i = 0; i < N * N; i++) g[i] = feat[i] === wantFeature ? 0 : FAR;
        for (i = 0; i < N; i++) {
          for (j = 0; j < N; j++) f[j] = g[j * N + i];
          edt1d(f, N, d, v, z);
          for (j = 0; j < N; j++) g[j * N + i] = d[j];
        }
        for (j = 0; j < N; j++) {
          for (i = 0; i < N; i++) f[i] = g[j * N + i];
          edt1d(f, N, d, v, z);
          for (i = 0; i < N; i++) g[j * N + i] = d[i];
        }
        return g;
      }
      // signed distance in mm (negative inside) from a 0/1 mask
      function sdt(mask, N, pitch) {
        var dOut = edt2d(mask, N, 1), dIn = edt2d(mask, N, 0), sd = new Float32Array(N * N), i;
        for (i = 0; i < N * N; i++) {
          sd[i] = (mask[i] ? -(Math.sqrt(dIn[i]) - 0.5) : (Math.sqrt(dOut[i]) - 0.5)) * pitch;
        }
        return sd;
      }
      function maskLE(sd, N, level) {
        var m = new Uint8Array(N * N), i;
        for (i = 0; i < N * N; i++) m[i] = sd[i] <= level ? 1 : 0;
        return m;
      }
      function blurField(a, N, r) {
        var tmp = new Float32Array(a.length), i, j, k, s, c;
        for (j = 0; j < N; j++) for (i = 0; i < N; i++) {
          s = 0; c = 0;
          for (k = -r; k <= r; k++) { var ii = i + k; if (ii >= 0 && ii < N) { s += a[j * N + ii]; c++; } }
          tmp[j * N + i] = s / c;
        }
        for (j = 0; j < N; j++) for (i = 0; i < N; i++) {
          s = 0; c = 0;
          for (k = -r; k <= r; k++) { var jj = j + k; if (jj >= 0 && jj < N) { s += tmp[jj * N + i]; c++; } }
          a[j * N + i] = s / c;
        }
      }

      // Keep only the biggest connected piece of the mask and fill its holes, so the cutter is one simple outline
      function cleanMask(mask, N) {
        var lab = new Int32Array(N * N), stack = new Int32Array(N * N), cnt = [0], nl = 0, i, sp, k, best = 0, bestN = 0;
        for (i = 0; i < N * N; i++) {
          if (!mask[i] || lab[i]) continue;
          nl++; cnt[nl] = 0; sp = 0; stack[sp++] = i; lab[i] = nl;
          while (sp) {
            k = stack[--sp]; cnt[nl]++;
            var x = k % N, y = (k - x) / N, dx, dy;
            for (dy = -1; dy <= 1; dy++) for (dx = -1; dx <= 1; dx++) {
              var xx = x + dx, yy = y + dy;
              if (xx < 0 || yy < 0 || xx >= N || yy >= N) continue;
              var nk = yy * N + xx;
              if (mask[nk] && !lab[nk]) { lab[nk] = nl; stack[sp++] = nk; }
            }
          }
          if (cnt[nl] > bestN) { bestN = cnt[nl]; best = nl; }
        }
        var out = new Uint8Array(N * N);
        for (i = 0; i < N * N; i++) out[i] = lab[i] === best ? 1 : 0;
        // background reachable from the border; anything else that is empty is a hole
        var bg = new Uint8Array(N * N);
        sp = 0; stack[sp++] = 0; bg[0] = 1;
        while (sp) {
          k = stack[--sp];
          var bx = k % N, by = (k - bx) / N, nb = [[bx + 1, by], [bx - 1, by], [bx, by + 1], [bx, by - 1]], q;
          for (q = 0; q < 4; q++) {
            var cx = nb[q][0], cy = nb[q][1];
            if (cx < 0 || cy < 0 || cx >= N || cy >= N) continue;
            var ck = cy * N + cx;
            if (!out[ck] && !bg[ck]) { bg[ck] = 1; stack[sp++] = ck; }
          }
        }
        for (i = 0; i < N * N; i++) if (!out[i] && !bg[i]) out[i] = 1;
        return out;
      }
      // edges of a cell: b bottom, r right, t top, l left. Each entry is a list of [from, to] with the inside on the left.
      var MS = [null, [['b', 'l']], [['r', 'b']], [['r', 'l']], [['t', 'r']], null, [['t', 'b']], [['t', 'l']], [['l', 't']], [['b', 't']], null, [['r', 't']], [['l', 'r']], [['b', 'r']], [['l', 'b']], null];
      function traceLoop(sd, N, pitch, ext, level) {
        var next = new Int32Array(N * N * 2), i, j, e;
        for (i = 0; i < next.length; i++) next[i] = -1;
        function id(ci, cj, dir) { return (cj * N + ci) * 2 + dir; }
        for (j = 0; j < N - 1; j++) for (i = 0; i < N - 1; i++) {
          var v00 = sd[j * N + i], v10 = sd[j * N + i + 1], v11 = sd[(j + 1) * N + i + 1], v01 = sd[(j + 1) * N + i];
          var idx = (v00 < level ? 1 : 0) | (v10 < level ? 2 : 0) | (v11 < level ? 4 : 0) | (v01 < level ? 8 : 0);
          if (idx === 0 || idx === 15) continue;
          var ed = { b: id(i, j, 0), r: id(i + 1, j, 1), t: id(i, j + 1, 0), l: id(i, j, 1) }, segs = MS[idx];
          if (idx === 5) segs = (v00 + v10 + v11 + v01) / 4 < level ? [['b', 'r'], ['t', 'l']] : [['b', 'l'], ['t', 'r']];
          if (idx === 10) segs = (v00 + v10 + v11 + v01) / 4 < level ? [['l', 'b'], ['r', 't']] : [['r', 'b'], ['l', 't']];
          for (e = 0; e < segs.length; e++) next[ed[segs[e][0]]] = ed[segs[e][1]];
        }
        function pos(eid) {
          var k = eid >> 1, dir = eid & 1, ci = k % N, cj = (k - ci) / N, a = sd[cj * N + ci], b, t;
          if (dir === 0) { b = sd[cj * N + ci + 1]; t = (level - a) / (b - a); return [(ci + t) * pitch - ext, cj * pitch - ext]; }
          b = sd[(cj + 1) * N + ci]; t = (level - a) / (b - a);
          return [ci * pitch - ext, (cj + t) * pitch - ext];
        }
        var seen = new Uint8Array(N * N * 2), best = null, bestArea = 0;
        for (e = 0; e < next.length; e++) {
          if (next[e] < 0 || seen[e]) continue;
          var loop = [], cur = e, ok = true, guard = 0;
          while (true) {
            if (seen[cur]) { ok = cur === e; break; }
            seen[cur] = 1; loop.push(pos(cur));
            cur = next[cur];
            if (cur < 0 || ++guard > 400000) { ok = false; break; }
          }
          if (!ok || loop.length < 8) continue;
          // a crossing that lands exactly on a grid point is found twice: drop the repeat so no edge has zero length
          var dd = [], tol = 0.05 * pitch, q, prev;
          for (q = 0; q < loop.length; q++) {
            prev = dd.length ? dd[dd.length - 1] : null;
            if (!prev || Math.abs(loop[q][0] - prev[0]) > tol || Math.abs(loop[q][1] - prev[1]) > tol) dd.push(loop[q]);
          }
          while (dd.length > 2 && Math.abs(dd[0][0] - dd[dd.length - 1][0]) <= tol && Math.abs(dd[0][1] - dd[dd.length - 1][1]) <= tol) dd.pop();
          loop = dd;
          if (loop.length < 8) continue;
          var ar = 0;
          for (q = 0; q < loop.length; q++) { var a1 = loop[q], a2 = loop[(q + 1) % loop.length]; ar += a1[0] * a2[1] - a2[0] * a1[1]; }
          ar /= 2;
          if (ar > bestArea) { bestArea = ar; best = loop; }
        }
        return best;
      }

      function volumeOf(a) {
        var v = 0, i;
        for (i = 0; i < a.length; i += 9) {
          v += a[i] * (a[i + 4] * a[i + 8] - a[i + 5] * a[i + 7]) - a[i + 1] * (a[i + 3] * a[i + 8] - a[i + 5] * a[i + 6]) + a[i + 2] * (a[i + 3] * a[i + 7] - a[i + 4] * a[i + 6]);
        }
        return v / 6;
      }
      function facingOut(a) {
        if (volumeOf(a) >= 0) return a;
        var i, t;
        for (i = 0; i < a.length; i += 9) {
          t = a[i + 3]; a[i + 3] = a[i + 6]; a[i + 6] = t;
          t = a[i + 4]; a[i + 4] = a[i + 7]; a[i + 7] = t;
          t = a[i + 5]; a[i + 5] = a[i + 8]; a[i + 8] = t;
        }
        return a;
      }
      // Join loop P (at height yP) to loop Q (at height yQ) with triangles, always advancing along the shorter diagonal.
      function strip(o, P, yP, Q, yQ) {
        var n = P.length, m = Q.length, k0 = 0, best = 1e18, i, a = 0, b = 0;
        for (i = 0; i < m; i++) {
          var dx = Q[i][0] - P[0][0], dz = Q[i][1] - P[0][1], d = dx * dx + dz * dz;
          if (d < best) { best = d; k0 = i; }
        }
        function push(p, y) { o.push(p[0], y, -p[1]); }
        while (a < n || b < m) {
          var adv, p0 = P[a % n], p1 = P[(a + 1) % n], q0 = Q[(b + k0) % m], q1 = Q[(b + k0 + 1) % m];
          if (a >= n) adv = 1;
          else if (b >= m) adv = 0;
          else adv = ((p1[0] - q0[0]) * (p1[0] - q0[0]) + (p1[1] - q0[1]) * (p1[1] - q0[1])) <= ((p0[0] - q1[0]) * (p0[0] - q1[0]) + (p0[1] - q1[1]) * (p0[1] - q1[1])) ? 0 : 1;
          if (adv === 0) { push(p0, yP); push(p1, yP); push(q0, yQ); a++; }
          else { push(p0, yP); push(q1, yQ); push(q0, yQ); b++; }
        }
      }
      // Ring solid: a closed cross-section list [[offsetIndex, y], ...] joined through loops[offsetIndex]
      function ringSolid(loops, profile) {
        var o = [], k;
        for (k = 0; k < profile.length; k++) {
          var a = profile[k], b = profile[(k + 1) % profile.length];
          strip(o, loops[a[0]], a[1], loops[b[0]], b[1]);
        }
        return facingOut(o);
      }
      // The outline and what is drawn on it, in the drawing's own units: { f, d }
      function cookieOf(p) {
        var k = Math.round(p.shape), n;
        if (k < nD) return DRAWN[DRAWN_NAMES[k]];
        k -= nD;
        if (k === 0) return { f: box2(1, 1, 0.12), d: line2(box2(0.78, 0.78, 0.1), 0.04) };
        if (k === 1) { n = Math.round(p.sides); return { f: poly2(ngon(n, 1, Math.PI / 2)), d: line2(poly2(ngon(n, 0.72, Math.PI / 2)), 0.04) }; }
        if (k === 2) return { f: star2(Math.round(p.points), 1, p.starIn), d: disc2(p.starIn * 0.4) };
        if (k === 3) { n = Math.round(p.petals); return { f: function (x, y) { var a = Math.atan2(x, y); return Math.hypot(x, y) - 1 + p.petalDepth * (0.5 - 0.5 * Math.cos(n * a)); }, d: or2(line2(disc2(0.24), 0.04), fan2(n, rod2([0, 0.36], [0, 0.66], 0.04))) }; }
        if (k === 4) {
          var l = letters(String(p.words || 'A').trim().charAt(0) || 'A', 2), big = l.reduce(function (a, b) { return Math.abs(area2(b.outer)) > Math.abs(area2(a.outer)) ? b : a; }, l[0] || { outer: ngon(20, 1), holes: [] }), g = poly2(big.outer), hs = big.holes.map(poly2);
          return { f: fat2(g, 0.14), d: function (x, y) { var v = g(x, y); hs.forEach(function (h) { v = Math.max(v, -h(x, y)); }); return Math.max(v, -v - 0.08); } };
        }
        var pic = unpackPicture(p.pic); if (!pic) return DRAWN.Heart;
        var m = Math.max(pic.w, pic.h) / 2, mode = Math.round(p.picMode), cutAt = p.picThr * 2.5;
        return { f: function (x, y) { var i = Math.floor(x * m + pic.w / 2), j = Math.floor(pic.h / 2 - y * m); if (i < 0 || j < 0 || i >= pic.w || j >= pic.h) return 1; var v = pic.v[j * pic.w + i]; return v <= 250 && (mode === 2 || (mode === 0 ? v < cutAt : v > cutAt)) ? -1 : 1; }, d: null };
      }
      function boundsOf(f) {
        var x0 = 9, x1 = -9, y0 = 9, y1 = -9, n = 260, e = 1.7, s = 2 * e / n;
        for (var j = 0; j <= n; j++) for (var i = 0; i <= n; i++) { var x = i * s - e, y = j * s - e; if (f(x, y) < 0) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }
        return x1 < x0 ? [-1, 1, -1, 1] : [x0 - s / 2, x1 + s / 2, y0 - s / 2, y1 + s / 2];
      }
      var lastField = { key: '' };
      function fieldOf(p, draft) { // the distance field of the cookie's outline and everything measured on it
        var key = [p.shape, p.sides, p.points, p.starIn, p.petals, p.petalDepth, p.size, p.stretch, p.rotate, p.mirror, p.round, p.wall, p.flange, p.picMode, p.picThr, p.detail, draft, Math.round(p.shape) === nD + 4 ? p.words : '', shortKey(p.pic)].join();
        if (lastField.key === key) return lastField;
        var S = cookieOf(p), b = boundsOf(S.f), tall = (b[3] - b[2]) / (b[1] - b[0]) * p.stretch / 100, W = tall > 1 ? p.size / tall : p.size, H = tall > 1 ? p.size : p.size * tall, ext = Math.hypot(W, H) / 2 + p.wall + p.flange + 4, pitch = Math.max(draft ? 0.8 : p.detail, 2 * ext / 460), N = Math.ceil(2 * ext / pitch) + 1, a = p.rotate * TAU / 360, c = Math.cos(a), s = Math.sin(a), flip = Math.round(p.mirror) ? 1 : -1, r = p.round, mask = new Uint8Array(N * N);
        function own(u, v) { u *= flip; return [b[0] + ((u * c + v * s) / W + 0.5) * (b[1] - b[0]), b[2] + ((v * c - u * s) / H + 0.5) * (b[3] - b[2])]; }
        for (var j = 0; j < N; j++) for (var i = 0; i < N; i++) { var q = own(i * pitch - ext, j * pitch - ext); if (S.f(q[0], q[1]) < 0) mask[j * N + i] = 1; }
        mask = cleanMask(mask, N);
        if (r > 0.05) { mask = maskLE(sdt(maskLE(sdt(mask, N, pitch), N, r), N, pitch), N, -r); mask = maskLE(sdt(maskLE(sdt(mask, N, pitch), N, -r), N, pitch), N, r); mask = cleanMask(mask, N); }
        var sd = sdt(mask, N, pitch); blurField(sd, N, 1); blurField(sd, N, 1);
        var k = Math.min(W / (b[1] - b[0]), H / (b[3] - b[2])), thin = Math.max(0, 0.6 - 0.035 * k);
        return lastField = {
          key: key, sd: sd, N: N, pitch: pitch, ext: ext, flip: flip, k: k, W: W, H: H,
          at: function (x, y) { x = clamp((x + ext) / pitch, 0, N - 1.001); y = clamp((y + ext) / pitch, 0, N - 1.001); var i = x | 0, j = y | 0, p = j * N + i; x -= i; y -= j; return (sd[p] * (1 - x) + sd[p + 1] * x) * (1 - y) + (sd[p + N] * (1 - x) + sd[p + N + 1] * x) * y; },
          trace: function (d) { return traceLoop(sd, N, pitch, ext, d); },
          draw: S.d ? function (x, y) { var q = own(x, y); return S.d(q[0], q[1]) * k - thin; } : null
        };
      }
      function imprintOf(p, F) { // what the stamp presses into the dough, as a distance function in mm
        var k = Math.round(p.print), w = p.ridgeW / 2, off = p.ridgeOff, edge = function (x, y) { return Math.abs(F.at(x, y) + off + w) - w; };
        if (k === 2 || (k < 2 && !F.draw)) return edge;
        if (k === 0) return F.draw;
        if (k === 1) return function (x, y) { var d = F.at(x, y); return Math.min(edge(x, y), Math.max(F.draw(x, y), d + off + p.ridgeW + 0.9)); };
        if (k === 4) return function (x, y) { var s = 13, j = Math.round(y / s / 0.866), o = (j & 1) * 0.5, i = Math.round(x / s - o); return HEART4(x - (i + o) * s, y - j * s * 0.866); };
        if (k === 5) return function (x, y) { var s = 9, u = (x + y) * 0.7071, v = (x - y) * 0.7071; return Math.min(Math.abs(u - Math.round(u / s) * s), Math.abs(v - Math.round(v / s) * s)) - w; };
        return null;
      }
      var HEART4 = heart2(3.4);
      function wordShapes(p, F) { // up to three lines of words where the cookie is widest
        var l = String(p.words || 'YUM').trim().split(/\s+/).slice(0, 3), out = [], y0 = 0, best = -1, y;
        for (y = -F.H / 2; y <= F.H / 2; y += 1) { var d = -F.at(0, y); if (d > best) { best = d; y0 = y; } }
        var size = Math.min(F.H * 0.2, best * 1.3 / l.length), step = size * 1.35;
        l.forEach(function (w, i) { var v = y0 + ((l.length - 1) / 2 - i) * step, x = 0; while (x < F.W / 2 && Math.max(F.at(x, v + size / 2), F.at(-x, v + size / 2), F.at(x, v - size / 2), F.at(-x, v - size / 2)) < -p.ridgeOff + 1) x += 0.5; out = out.concat(moved(letters(w, size, Math.max(8, 2 * x)), 0, v)); });
        return F.flip < 0 ? out.map(function (s) { function m(q) { return q.map(function (c) { return [-c[0], c[1]]; }).reverse(); } return { outer: m(s.outer), holes: s.holes.map(m) }; }) : out;
      }
      function grown(sh, x, y) { return sh.outer.length && inside2(sh.outer, x, y); }
      function buildCutter(p, draft) {
        var M = new Model(), F = fieldOf(p, draft), kit = Math.round(p.kit), t = p.wall, tip = Math.min(p.tip, t - 0.2), fw = p.flange, fT = p.flangeT, H = p.wallH, slope = Math.min(2.2, Math.max(0.8, H - fT - 1)), E = F.ext, cell = draft ? 0.8 : 0.36, id = [F.key, kit].join(), red = tint(p.cCut, C.poppy), pale = tint(p.cStamp, C.porcelain), lines = tint(p.cLine, C.poppy), knob = tint(p.cGrip, C.honey);
        function flat(key, f, y0, y1, bevel) { return keep([key, id, y0, y1].join(), function () { var s = cutout(f, [-E, -E], [E, E], cell, { tol: 0.03, exact: true, min: 0.9 }); return s.length ? prism(s, y0, y1, bevel) : new Float32Array(0); }); }
        var L0 = F.trace(0), wide = 0, print = Math.round(p.print), words = print === 3 && kit ? wordShapes(p, F) : null, ink = kit ? imprintOf(p, F) : null;
        M.add('cutter', 'cutter', red, keep(['ring', id, tip, fT, H].join(), function () {
          var l = [L0, F.trace(tip), F.trace(t), fw > 0.2 ? F.trace(t + fw) : null];
          return new Float32Array(ringSolid(l, fw > 0.2 ? [[0, 0], [3, 0], [3, fT], [2, fT], [2, H - slope], [1, H], [0, H]] : [[0, 0], [2, 0], [2, H - slope], [1, H], [0, H]]));
        }));
        var hold = kit === 2 ? 0 : Math.round(p.handle), w = p.barW / 2, o = t + fw - 0.2;
        if (hold === 1 || hold === 2) M.add('handle', 'cutter', red, flat('bars' + hold + p.barW, function (x, y) { var b = Math.abs(y) - w; if (hold === 2) b = Math.min(b, Math.abs(x) - w); return Math.max(b, F.at(x, y) - o); }, 0, fT - 0.05));
        if (hold === 3) { var hw = F.W / 2 + t + fw + 1; M.add('handle', 'cutter', red, keep(['tabs', id, fT, p.barW].join(), function () { var r = p.barW * 0.75 + 2, x0 = 0, l = F.trace(o); l.forEach(function (q) { if (Math.abs(q[1]) < r) x0 = Math.max(x0, Math.abs(q[0])); }); var x1 = 0; l.forEach(function (q) { if (Math.abs(q[1]) < r) x1 = Math.min(x1, q[0]); }); return prism(cutout(function (x, y) { var d = Math.min(rod2([x0 - 6, 0], [x0 + r * 0.55, 0], r)(x, y), rod2([x1 + 6, 0], [x1 - r * 0.55, 0], r)(x, y)); return Math.max(d, -(F.at(x, y) - o) - 1.5, Math.min(disc2(r * 0.42)(x - x0 - r * 0.6, y), disc2(r * 0.42)(x - x1 + r * 0.6, y)) * -1); }, [-hw - r * 2 - 4, -r - 2], [hw + r * 2 + 4, r + 2], 0.3, { tol: 0.02, exact: true }), 0, fT - 0.05); })); }
        function pressed(y0, y1, inset) { // the raised lines of the stamp
          if (words) return words.length ? prism(words, y0, y1) : new Float32Array(0);
          return flat(['ink', print, p.ridgeW, p.ridgeOff, inset].join(), function (x, y) { return Math.max(ink(x, y), F.at(x, y) + inset); }, y0, y1);
        }
        L0.forEach(function (q) { wide = Math.max(wide, q[0]); });
        if (kit === 2) {
          var top = H - p.deep;
          M.add('back', 'cutter', red, flat(['back', p.ridgeW, p.ridgeOff, print, p.words].join(), function (x, y) { // with holes to push the cookie out
            var d = F.at(x, y), s = 11, j = Math.round(y / s / 0.866), z = (j & 1) * 0.5, i = Math.round(x / s - z), h = Math.max(Math.hypot(x - (i + z) * s, y - j * s * 0.866) - 2.6, d + 1.6); if (words) { for (var n = 0; n < words.length && h < 0; n++) if (grown(words[n], x, y)) h = 1; } else h = Math.max(h, 0.9 - ink(x, y)); return Math.max(d - t - fw + 0.3, -h);
          }, 0, fT - 0.05));
          M.add('lines', 'cutter', lines, pressed(fT - 0.5, Math.max(top, fT + 1), 1));
        }
        if (kit === 1) {
          var grip = Math.round(p.grip), sT = grip ? Math.max(p.stampT, 4.4) : p.stampT, dx = 2 * wide + t + fw + 14, body = F.trace(-p.clear), r0 = 4, y0 = 0, x0 = 0, best = 1;
          for (var a = -F.W / 2; a < F.W / 2; a += 2) for (var b = -F.H / 2; b < F.H / 2; b += 2) { var v = F.at(a, b) + Math.hypot(a, b) * 0.05; if (v < best) { best = v; x0 = a; y0 = b; } } // the grip sits where the cookie is broadest
          if (body && body.length > 8) {
            M.add('stamp', 'stamp', pale, shift(keep(['plate', id, sT, p.clear, grip > 0].join(), function () {
              var l = prism([{ outer: simple(body, 0.03), holes: grip ? [circle(r0 + 0.5, 40).reverse().map(function (q) { return [q[0] + x0, q[1] + y0]; })] : [] }], 0, sT, 0.3);
              if (!grip) return l;
              var ring = function (r, y) { return circle(r, 40).map(function (q) { return [q[0] + x0, y, -q[1] - y0]; }); }; // a round pocket with a pointed roof, so it closes without supports
              return merge([l, outward(loft([ring(0.3, 2.6 + 1.5), ring(r0 * 0.55, 2.6 + 0.4), ring(r0, 2.6 - 1.4), ring(r0, 0), ring(r0 + 0.7, 0), ring(r0 + 0.7, sT - 0.02)]))]);
            }), [dx, 0, 0]));
            var up = pressed(sT - 0.3, sT + p.ridgeH, p.clear + 0.9); if (up.length) M.add('lines', 'stamp', lines, shift(up, [dx, 0, 0]));
            if (grip) M.add('grip', 'grip', knob, shift(keep(['grip', grip, draft].join(), function () {
              var f = [null, disc2(13), at2(heart2(14), 0, 0), fan2(6, or2(at2(disc2(5.6), 0, 8.6), disc2(7))), fat2(star2(5, 14, 8), 1.6)][grip], head = prism(cutout(f, [-18, -18], [18, 18], 0.3, { tol: 0.02, exact: true }), 0, 6, 1);
              return merge([head, lathe([[7.4, 5.4], [7.4, 6], [4.6, 13], [4.6, 15], [r0 - 0.2, 15.01], [r0 - 0.2, 16], [r0 - 0.7, 16.9]], 40)]);
            }), [dx / 2, 0, F.H / 2 + t + fw + 24]));
          }
        }
        // For show: the cookie, the right way round
        function real(l) { return simple(l, 0.12).map(function (q) { return [F.flip * q[0], q[1]]; }); }
        var icing = words || cutout(function (x, y) { return Math.max((ink || imprintOf(p, F) || F.draw || F.at)(x, y), F.at(x, y) + 1.5); }, [-E, -E], [E, E], 0.7, { tol: 0.08, exact: true, min: 0.8 });
        M.L.cookie = { outer: real(L0), icing: icing.map(function (s) { return { outer: s.outer.map(function (q) { return [F.flip * q[0], q[1]]; }), holes: s.holes.map(function (h) { return h.map(function (q) { return [F.flip * q[0], q[1]]; }); }) }; }), key: F.key + p.print + p.words + kit, h: F.H };
        return M;
      }
//#page
      // -----------------------------------------------------------------------
      // The page: tap to bake a cookie, tap again to eat it
      // -----------------------------------------------------------------------
      var treat = { want: 0, open: 0 };
      function bake() { if (!Stage.lively()) return false; treat.want = 1 - treat.want; Stage.knock(treat.want ? [392, 523, 659] : [300, 260, 300, 240]); if (treat.want) { Stage.play('hop', ['cutter']); Stage.burst(['heart', 'star'], 'cutter', 8); } else Stage.burst(['spark'], 'cutter', 14); return true; }
      function cookie(B, t, dt, rig) { // only for show
        var k = treat.want - treat.open, busy = Math.abs(k) > 0.002; treat.open = busy ? treat.open + clamp(k, -dt * 3, dt * 1.2) : treat.want;
        if (!treat.want && !busy) { if (Stage.props()) Stage.props().visible = false; return false; }
        var K = rig.L.cookie, G = showOnly(K.key, function (G, T) {
          function solid(l, holes, d, c, z, b) { var s = new T.Shape(l.map(function (q) { return new T.Vector2(q[0], q[1]); })); (holes || []).forEach(function (h) { s.holes.push(new T.Path(h.map(function (q) { return new T.Vector2(q[0], q[1]); }))); }); var m = plain(T, new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 4 }), c); m.position.z = z; return m; }
          var g = new T.Group(); g.add(solid(K.outer, null, 3, '#e2a765', 0, 1.2)); K.icing.forEach(function (s) { g.add(solid(s.outer, s.holes, 0.9, '#fff6ec', 4.1, 0)); });
          G.add(g); G.userData.g = g;
        });
        var u = treat.open, e = Stage.back(u), g = G.userData.g; G.visible = true;
        G.position.set(rig.off[0], rig.off[1] + 4 + e * (Math.min(K.h, 60) * 0.42 + 10) + Math.sin(t * 2) * 1.2 * u, rig.off[2] + 24 * u); g.rotation.set(-0.5 * u - (1 - u) * 1.5, (1 - Stage.ease(u)) * TAU + Math.sin(t * 1.3) * 0.14, 0); g.scale.setScalar(Math.max(0.01, treat.want ? Math.min(1, u * 2.4) : u) * Math.min(1, 60 / K.h));
        return true;
      }
      var BASE = { shape: DRAWN_NAMES.indexOf('Cat'), kit: 1, print: 0, handle: 0, grip: 2, sides: 6, points: 8, starIn: 0.6, petals: 6, petalDepth: 0.3, picMode: 0, picThr: 50, size: 72, stretch: 100, rotate: 0, mirror: 0, round: 1, wallH: 16, wall: 1.2, tip: 0.8, flange: 5, flangeT: 2, barW: 10, stampT: 3, clear: 0.8, ridgeOff: 3, ridgeW: 1.4, ridgeH: 1.6, deep: 4, detail: 0.35, words: '', cCut: -1, cStamp: -1, cLine: -1, cGrip: -1 };
      function look(label, shape, v) { return { label: label, values: Object.assign({}, BASE, { shape: SHAPES.indexOf(shape) }, v) }; }
      function on(k) { return function (p) { return p.shape === nD + k; }; }
      function stamped(p) { return p.kit === 1; }
      function drawing(p) { return p.kit > 0; }
      window.MM_GENERATOR = noteBox(pictureBox(wordsBox(tabletopPage({
        build: buildCutter, code: 'MM-153', category: 'KITCHEN // COOKIE CUTTERS', title: 'Cookie Cutter Maker', fileName: 'Cookie_Cutter', minFrame: 120, tilt: 40, view: [12, 50], table: 1.2, jump: 0.4, openGroups: ['Size'], hint: 'Tap to bake a cookie, tap again to eat it', idle: ['wobble'], confetti: ['heart', 'star', 'spark'],
        partNames: { cutter: 'Cutter', handle: 'Handle', back: 'Back plate', stamp: 'Stamp', lines: 'Stamp drawing', grip: 'Stamp grip' }, extra: { sculpt: false, printCheckOptions: { bridgeGap: 0.8, minWall: 0.6 } },
        parameters: [
          choice('Shape', 'shape', 'Cookie', SHAPES, BASE.shape), choice('Shape', 'kit', 'What to print', KITS, 1), choice('Stamp', 'print', 'Pressed into the cookie', PRINTS, 0, { showIf: drawing }), choice('Stamp', 'grip', 'Grip of the stamp', GRIPS, 2, { showIf: stamped }), choice('Cutter', 'handle', 'Handle of the cutter', HOLDS, 0, { showIf: function (p) { return p.kit < 2; } }),
          choice('Shape', 'picMode', 'Cut out of your picture', ['The dark part', 'The light part', 'All that is not see-through'], 0, { showIf: on(5) }), choice('Shape', 'mirror', 'Direction', ['As drawn', 'Mirrored']),
          slider('Size', 'size', 'Longest side of the cookie', ' mm', 30, 140, 1, 72), slider('Size', 'stretch', 'Squash or stretch', '%', 60, 160, 5, 100), slider('Size', 'rotate', 'Turn', '°', -180, 180, 15, 0), slider('Size', 'round', 'Round the corners', ' mm', 0, 10, 0.5, 1), slider('Size', 'sides', 'Sides', '', 3, 10, 1, 6, { showIf: on(1) }), slider('Size', 'points', 'Points', '', 4, 12, 1, 8, { showIf: on(2) }), slider('Size', 'starIn', 'Pointy to round', '', 0.3, 0.8, 0.05, 0.6, { showIf: on(2) }), slider('Size', 'petals', 'Petals', '', 4, 12, 1, 6, { showIf: on(3) }), slider('Size', 'petalDepth', 'Petal depth', '', 0.1, 0.6, 0.05, 0.3, { showIf: on(3) }), slider('Size', 'picThr', 'Dark and light meet at', ' %', 10, 90, 5, 50, { showIf: on(5) }),
          slider('Cutter', 'wallH', 'Cutter height', ' mm', 10, 30, 1, 16), slider('Cutter', 'wall', 'Wall thickness', ' mm', 1, 2.4, 0.1, 1.2), slider('Cutter', 'tip', 'Cutting edge (0.8 is two lines)', ' mm', 0.6, 1.2, 0.1, 0.8), slider('Cutter', 'flange', 'Rim to press on', ' mm', 0, 12, 0.5, 5), slider('Cutter', 'flangeT', 'Rim thickness', ' mm', 1.2, 4, 0.2, 2), slider('Cutter', 'barW', 'Handle width', ' mm', 6, 20, 1, 10, { showIf: function (p) { return p.kit < 2 && p.handle > 0; } }), slider('Cutter', 'detail', 'Smoothness (smaller is finer and slower)', ' mm', 0.25, 0.6, 0.05, 0.35),
          slider('Stamp', 'ridgeH', 'Depth of the print', ' mm', 0.8, 2.5, 0.1, 1.6, { showIf: stamped }), slider('Stamp', 'deep', 'Dough above the drawing', ' mm', 2, 8, 0.5, 4, { showIf: function (p) { return p.kit === 2; } }), slider('Stamp', 'ridgeW', 'Line width', ' mm', 1, 2.5, 0.1, 1.4, { showIf: drawing }), slider('Stamp', 'ridgeOff', 'Line to the edge', ' mm', 2, 8, 0.5, 3, { showIf: drawing }), slider('Stamp', 'stampT', 'Stamp thickness (4.4 or more with a grip)', ' mm', 2.5, 6, 0.5, 3, { showIf: stamped }), slider('Stamp', 'clear', 'Gap to the cutter wall', ' mm', 0.4, 1.6, 0.1, 0.8, { showIf: stamped })
        ],
        looks: [
          look('Kitten', 'Cat', {}), look('Gingerbread', 'Gingerbread', { size: 88, grip: 1, cCut: C.walnut, cLine: C.walnut, cStamp: C.linen, cGrip: C.poppy }), look('Little dino', 'Dinosaur', { size: 88, kit: 2, cCut: C.fern, cLine: C.honey }), look('Honey bear', 'Bear', { size: 74, cCut: C.oak, cLine: C.walnut, grip: 3 }),
          look('Bunny', 'Bunny', { size: 84, cCut: C.blush, cLine: C.plum, grip: 2, cGrip: C.plum }), look('Toadstool', 'Mushroom', { size: 74, grip: 1, cCut: C.poppy }), look('Spooky ghost', 'Ghost', { size: 74, kit: 2, cCut: C.plum, cLine: C.porcelain }), look('Tree trimming', 'Christmas tree', { size: 84, grip: 4, cCut: C.fern, cLine: C.fern }),
          look('Sweetheart', 'Heart', { print: 3, words: 'BE MINE', cCut: C.poppy, grip: 2, cGrip: C.blush }), look('Rocket', 'Rocket', { size: 84, cCut: C.cobalt, cLine: C.cobalt, grip: 4 }), look('Unicorn', 'Unicorn', { size: 82, cCut: C.lilac, cLine: C.plum, grip: 3, cGrip: C.blush }), look('Tea biscuit', 'Petal flower', { petals: 12, petalDepth: 0.1, print: 5, cCut: C.teal, cLine: C.teal, grip: 1, round: 1 }),
          look('Whale', 'Whale', { size: 88, kit: 2, cCut: C.sky, cLine: C.navy }), look('Snowflake', 'Snowflake', { size: 78, kit: 0, handle: 3, cCut: C.sky }), look('Pumpkin', 'Pumpkin', { size: 78, cCut: C.terracotta, cLine: C.charcoal, grip: 1, cGrip: C.fern }), look('Initial', 'Letter', { size: 70, words: 'A', print: 2, kit: 0, handle: 1, cCut: C.honey })
        ],
        cats: [
          { key: 'shape', label: 'Cookie', items: SHAPES.slice(0, -1), only: /stamp|lines/, view: [0, 89.9], with: { grip: 0, mirror: 1 } }, { key: 'kit', label: 'What to print', items: KITS }, { key: 'print', label: 'Pressed into the cookie', items: PRINTS, only: /stamp|lines/, view: [0, 89.9], show: drawing, with: { grip: 0, words: 'YUM', mirror: 1 } },
          { key: 'grip', label: 'Grip of the stamp', items: GRIPS, only: /grip|stamp/, show: stamped, with: { size: 44 }, view: [20, 40] }, { key: 'handle', label: 'Handle of the cutter', items: HOLDS, with: { kit: 0, shape: 2 }, show: function (p) { return p.kit < 2; } }, { key: 'mirror', label: 'Direction', items: ['As drawn', 'Mirrored'], only: /cutter/, with: { shape: DRAWN_NAMES.indexOf('Duck'), kit: 0 } }
        ],
        paints: [['Cutter', 'cCut'], ['Stamp', 'cStamp'], ['Drawing', 'cLine'], ['Grip', 'cGrip']], own: function (p, k) { return { cCut: C.poppy, cStamp: C.porcelain, cLine: C.poppy, cGrip: C.honey }[k]; },
        react: { shape: ['pop', /cutter/, ['heart']], kit: ['hop', null, ['star']], print: ['pop', /stamp|cutter/, ['spark']], grip: ['pop', /grip/, ['heart']] },
        tap: bake, tick: cookie,
        surprise: function () { return { shape: Math.floor(Math.random() * nD), kit: 1 + Math.floor(Math.random() * 2), print: 0, mirror: 0, picMode: 0 }; }
      }), { key: 'words', label: 'Your words (pressed in with Words, first letter for Letter)', max: 18, placeholder: 'YUM', note: 'Up to three short words. They look back to front on the stamp and read right on the cookie.', show: function (p) { return (p.print === 3 && p.kit > 0) || p.shape === nD + 4; } }),
        { key: 'pic', side: 300, label: 'Your own shape', note: 'A simple dark shape on white works best, or a PNG with a see-through background. It stays in your browser.', clear: { shape: BASE.shape },
          read: function (d, w, h) { var v = new Uint8Array(w * h), clear = 0; for (var i = 0; i < v.length; i++) { if (d[i * 4 + 3] < 128) { v[i] = 255; clear++; } else v[i] = Math.round((0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]) / 255 * 250); } this.cutOut = clear > v.length * 0.02; return v; },
          set: function (p, w, h) { return { shape: nD + 5, picMode: this.cutOut ? 2 : 0, stretch: 100, print: 2 }; } }),
        'Use food-safe filament, wash by hand, and do not reuse a cutter for long: dough stays in the layer lines.');
