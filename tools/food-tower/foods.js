      // =======================================================================
      // Shape kit: every helper returns the triangles of one closed shell. Y is up, millimetres.
      // =======================================================================
      var TAU = Math.PI * 2;
      function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
      function lerp(a, b, t) { return a + (b - a) * t; }
      function rng(seed) {
        var s = (seed * 2654435761) >>> 0 || 1;
        return function () {
          s = (s + 0x6D2B79F5) | 0;
          var t = Math.imul(s ^ (s >>> 15), 1 | s);
          t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
          return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
      }
      function tri(out, a, b, c) { out.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); }
      // Turns a shell the right way out: a closed shell with outward normals has a positive volume.
      function outward(p) {
        var v = 0, i, k, t;
        for (i = 0; i < p.length; i += 9) {
          v += p[i] * (p[i + 4] * p[i + 8] - p[i + 5] * p[i + 7]) - p[i + 1] * (p[i + 3] * p[i + 8] - p[i + 5] * p[i + 6]) + p[i + 2] * (p[i + 3] * p[i + 7] - p[i + 4] * p[i + 6]);
        }
        if (v < 0) for (i = 0; i < p.length; i += 9) for (k = 0; k < 3; k++) { t = p[i + 3 + k]; p[i + 3 + k] = p[i + 6 + k]; p[i + 6 + k] = t; }
        return p;
      }
      // Skin over rings of points (all the same length). With ends the first and last ring are closed by a fan to p0 and p1.
      function skin(rings, p0, p1, loop) {
        var out = [], n = rings[0].length, m = rings.length, i, j, a, b;
        for (i = 0; i < (loop ? m : m - 1); i++) {
          a = rings[i]; b = rings[(i + 1) % m];
          for (j = 0; j < n; j++) { var k = (j + 1) % n; tri(out, a[j], b[j], b[k]); tri(out, a[j], b[k], a[k]); }
        }
        if (!loop) for (j = 0; j < n; j++) { tri(out, p0, rings[0][j], rings[0][(j + 1) % n]); tri(out, p1, rings[m - 1][(j + 1) % n], rings[m - 1][j]); }
        return outward(out);
      }
      function circle(r, n, wob) {
        var o = [];
        for (var i = 0; i < n; i++) { var a = i / n * TAU, q = r + (wob ? wob(a) : 0); o.push([Math.cos(a) * q, Math.sin(a) * q]); }
        return o;
      }
      // Polygon with rounded corners (rd may be one radius or one per corner), points spread along the straight sides too.
      function rounded(pts, rd, arc, side) {
        var o = [], n = pts.length;
        for (var i = 0; i < n; i++) {
          var p = pts[i], a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], r = rd.length ? rd[i] : rd, t;
          var ua = [a[0] - p[0], a[1] - p[1]], ub = [b[0] - p[0], b[1] - p[1]], la = Math.hypot(ua[0], ua[1]), lb = Math.hypot(ub[0], ub[1]);
          ua = [ua[0] / la, ua[1] / la]; ub = [ub[0] / lb, ub[1] / lb];
          for (t = 0; t <= arc; t++) { // a quadratic curve across the corner
            var s = t / arc, w0 = (1 - s) * (1 - s), w2 = s * s;
            o.push([p[0] + ua[0] * r * w0 + ub[0] * r * w2, p[1] + ua[1] * r * w0 + ub[1] * r * w2]);
          }
          var rn = rd.length ? rd[(i + 1) % n] : rd, L = lb - r - rn;
          for (t = 1; t < side; t++) o.push([p[0] + ub[0] * (r + L * t / side), p[1] + ub[1] * (r + L * t / side)]);
        }
        return o;
      }
      // Side profile [inset, y] of a slab from y0 to y1 with rounded edges.
      function edge(y0, y1, rb, rt) {
        var o = [], i, n = 4;
        for (i = 0; i <= n; i++) { var a = i / n * Math.PI / 2; o.push([rb * (1 - Math.sin(a)), y0 + rb * (1 - Math.cos(a))]); }
        for (i = 0; i <= n; i++) { var b = i / n * Math.PI / 2; o.push([rt * (1 - Math.cos(b)), y1 - rt * (1 - Math.sin(b))]); }
        return o;
      }
      // Slab: an outline [x, z] (star-shaped around the origin) swept up a profile. inner adds rings on the faces, for warps.
      function slab(outline, prof, warp, inner) {
        var rings = [], m = prof.length;
        function ring(f, y) { return outline.map(function (p) { var q = [p[0] * f, y, p[1] * f]; return warp ? warp(q) : q; }); }
        function side(q) { return outline.map(function (p) { var L = Math.hypot(p[0], p[1]), f = Math.max(0.05, 1 - q[0] / L), v = [p[0] * f, q[1], p[1] * f]; return warp ? warp(v) : v; }); }
        var f = inner || [], i;
        for (i = 0; i < f.length; i++) rings.push(ring(f[i], prof[0][1]));
        for (i = 0; i < m; i++) if (!i || prof[i][0] !== prof[i - 1][0] || prof[i][1] !== prof[i - 1][1]) rings.push(side(prof[i]));
        for (i = f.length - 1; i >= 0; i--) rings.push(ring(f[i], prof[m - 1][1]));
        var c0 = [0, prof[0][1], 0], c1 = [0, prof[m - 1][1], 0];
        return skin(rings, warp ? warp(c0) : c0, warp ? warp(c1) : c1);
      }
      // Turned shape: profile [r, y] from the bottom to the top, both ends closed. dr(a, y, r) adds lobes.
      function lathe(prof, seg, dr) {
        var rings = prof.map(function (q) { return circle(1, seg).map(function (p, j) { var r = q[0] + (dr ? dr(j / seg * TAU, q[1], q[0]) : 0); return [p[0] * r, q[1], p[1] * r]; }); });
        return skin(rings, [0, prof[0][1], 0], [0, prof[prof.length - 1][1], 0]);
      }
      // Ring with a cross-section given per angle: sec(a) returns a closed list of [r, y].
      function hoop(sec, seg) {
        var rings = [];
        for (var i = 0; i < seg; i++) { var a = i / seg * TAU; rings.push(sec(a).map(function (q) { return [Math.cos(a) * q[0], q[1], Math.sin(a) * q[0]]; })); }
        return skin(rings, null, null, true);
      }
      function ball(c, r, nu, nv, warp) {
        var rings = [], i, j, f = warp || function (p) { return p; };
        for (i = 1; i < nv; i++) {
          var t = i / nv * Math.PI, R = [];
          for (j = 0; j < nu; j++) { var a = j / nu * TAU; R.push(f([c[0] + Math.cos(a) * Math.sin(t) * r[0], c[1] - Math.cos(t) * r[1], c[2] + Math.sin(a) * Math.sin(t) * r[2]])); }
          rings.push(R);
        }
        return skin(rings, f([c[0], c[1] - r[1], c[2]]), f([c[0], c[1] + r[1], c[2]]));
      }
      function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
      function add(a, b, s) { return [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s]; }
      function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
      function unit(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
      // Rounded tube along a path of [x, y, z, r]. up flattens or stretches the section in the direction closest to y.
      function tube(path, seg, up, bump) {
        var n = path.length, rings = [], i, j, q, cap = 3, ref = null;
        function ring(c, t, r, s) {
          var u = ref ? unit(add(ref, t, -(ref[0] * t[0] + ref[1] * t[1] + ref[2] * t[2]))) : unit(cross(Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], t));
          ref = u;
          var v = cross(t, u), R = [];
          for (j = 0; j < seg; j++) { var a = j / seg * TAU, rr = r * (bump ? bump(a, s) : 1); R.push(add(add(c, u, Math.cos(a) * rr), v, Math.sin(a) * rr * (up || 1))); }
          rings.push(R);
        }
        function tan(k) { return unit(sub(path[Math.min(n - 1, k + 1)], path[Math.max(0, k - 1)])); }
        var t0 = tan(0), t1 = tan(n - 1), r0 = path[0][3], r1 = path[n - 1][3];
        for (i = 1; i <= cap; i++) { q = i / (cap + 1) * Math.PI / 2; ring(add(path[0], t0, -r0 * Math.cos(q)), t0, r0 * Math.sin(q), 0); }
        for (i = 0; i < n; i++) ring(path[i], tan(i), path[i][3], i / (n - 1));
        for (i = cap; i >= 1; i--) { q = i / (cap + 1) * Math.PI / 2; ring(add(path[n - 1], t1, r1 * Math.cos(q)), t1, r1 * Math.sin(q), 1); }
        return skin(rings, add(path[0], t0, -r0), add(path[n - 1], t1, r1));
      }
      function box(c, h, yaw) {
        var o = [[-h[0], -h[2]], [h[0], -h[2]], [h[0], h[2]], [-h[0], h[2]]], cs = Math.cos(yaw || 0), sn = Math.sin(yaw || 0);
        function R(y) { return o.map(function (p) { return [c[0] + p[0] * cs - p[1] * sn, y, c[2] + p[0] * sn + p[1] * cs]; }); }
        return skin([R(c[1] - h[1]), R(c[1] + h[1])], [c[0], c[1] - h[1], c[2]], [c[0], c[1] + h[1], c[2]]);
      }
      function moved(t, d) { var o = t.slice(); for (var i = 0; i < o.length; i += 3) { o[i] += d[0]; o[i + 1] += d[1]; o[i + 2] += d[2]; } return o; }
      // A sprinkle or seed lying on a surface at p, along direction ang in the level plane.
      function sprinkle(p, len, r, ang) {
        var d = [Math.cos(ang) * len / 2, 0, Math.sin(ang) * len / 2];
        return tube([[p[0] - d[0], p[1], p[2] - d[2], r], [p[0] + d[0], p[1], p[2] + d[2], r]], 7);
      }

      // =======================================================================
      // The pantry. Each food adds closed shells to k: k.a(colour, triangles, soft). Soft shells (sprinkles, frills) are left
      // out of the physics shape. All foods share one palette of eight colours, so a stack can be printed with a few filaments.
      // body: the physics shape (see bodyOf), solid cylinders, boxes, balls and capsules as fractions of the half size.
      // tag: s sweet, v savoury, f fruit and vegetables. side: 1 if it may arrive lying on its side.
      // =======================================================================
      var COL = { G: '#e3a557', C: '#5f3a27', W: '#fff4dd', R: '#e8463f', P: '#ff9ac2', L: '#74bf4b', Y: '#ffcf3f', O: '#ff8f3a' };
      var COLNAME = { G: 'baked', C: 'dark', W: 'cream', R: 'red', P: 'pink', L: 'green', Y: 'yellow', O: 'orange' };
      function pick(r, list) { return list[Math.floor(r() * list.length) % list.length]; }
      function wave(r, amp) { var a = r() * TAU, b = r() * TAU; return function (t) { return amp * (Math.sin(2 * t + a) * 0.5 + Math.sin(3 * t + b) * 0.35 + Math.sin(5 * t + a + b) * 0.2); }; }
      function sprinkles(k, r, n, y, r0, r1, cols) {
        for (var i = 0; i < n; i++) { var a = (i + r() * 0.8) / n * TAU * 2.4, q = lerp(r0, r1, r()); k.a(cols[i % cols.length], sprinkle([Math.cos(a) * q, typeof y === 'function' ? y(q, a) : y, Math.sin(a) * q], 3, 0.85, r() * TAU), 1); }
      }
      function swirl(k, c, y, r0, h, steps) { // piped frosting: stacked soft rolls that lean inward
        var prof = [[r0 * 0.7, y]];
        for (var i = 0; i < steps; i++) {
          var a = r0 * Math.pow(1 - i / steps, 0.8), ys = y + h * i / steps, d = h / steps;
          prof.push([a * 0.9, ys + d * 0.12], [a, ys + d * 0.45], [a * 0.93, ys + d * 0.8]);
        }
        prof.push([r0 * 0.1, y + h * 1.02]);
        k.a(c, lathe(prof, 30, function (t, yy, q) { return q * 0.05 * Math.sin(6 * t + yy * 0.45); }));
      }
      var bunDome = function (R, y, h) { return [[R * 0.86, y], [R * 0.97, y + h * 0.1], [R, y + h * 0.26], [R * 0.95, y + h * 0.5], [R * 0.8, y + h * 0.74], [R * 0.55, y + h * 0.91], [R * 0.25, y + h * 0.985]]; };
      function sesame(k, r, R, y, h, n) {
        for (var i = 0; i < n; i++) { var a = i * 2.4 + r() * 0.5, f = 0.12 + 0.58 * Math.sqrt((i + 0.5) / n), yy = y + h * Math.pow(1 - Math.pow(f, 2.6), 0.62) - 0.15; k.a('W', sprinkle([Math.cos(a) * f * R, yy, Math.sin(a) * f * R], 2.2, 0.85, a), 1); }
      }
      function frill(k, r, R, y, c, amp) {
        var n = 9 + Math.floor(r() * 4), ph = r() * TAU;
        k.a(c, slab(circle(R, 84, function (a) { return 1.5 * Math.sin(a * 5 + ph); }), edge(y, y + 3, 1.1, 1.1), function (p) {
          var a = Math.atan2(p[2], p[0]), q = Math.hypot(p[0], p[2]) / R; return [p[0], p[1] + Math.sin(a * n + ph) * amp * q * q * q, p[2]];
        }, [0.35, 0.65, 0.85]), 1);
      }
      function sector(R, ang, tip) { // pie wedge outline, moved so that the origin is inside
        var o = [], n = 14, cx = R * 0.6, i;
        o.push([-cx + tip, -0.9], [-cx + tip, 0.9]);
        for (i = 0; i <= n; i++) { var a = lerp(ang / 2, -ang / 2, i / n); o.push([Math.cos(a) * R - cx, Math.sin(a) * R]); }
        return o;
      }
      function inset(o, d) { return o.map(function (p) { var L = Math.hypot(p[0], p[1]); return [p[0] * (1 - d / L), p[1] * (1 - d / L)]; }); }

      var FOODS = {
        pancake: { name: 'Pancake', body: [['c', 0, -0.225, 0, 0.96, 0.775]], tag: 's', w: 1.3, make: function (k, r) {
          var R = 23 + r() * 3, h = 6 + r() * 2.5;
          k.a('W', slab(circle(R, 56, wave(r, 1.2)), edge(0, h, 2.6, 2.6)));
          k.a('G', slab(circle(R - 2.2, 48, wave(r, 1.3)), edge(-0.35, h + 0.35, 0.4, 0.4)));
          var t = r();
          if (t < 0.45) k.a('Y', slab(rounded([[-5, -5], [5, -5], [5, 5], [-5, 5]], 1.5, 3, 1), edge(h - 0.5, h + 3, 0.2, 1)));
          else if (t < 0.75) k.a('C', slab(circle(12, 40, wave(r, 4)), edge(h - 0.5, h + 1.3, 0.2, 0.8)));
        } },
        donut: { name: 'Donut', body: 'ring', tag: 's', w: 1.5, make: function (k, r) {
          var R = 15.5 + r() * 1.5, q = 8 + r() * 1.2, v = q * 0.9, c = pick(r, ['P', 'P', 'C', 'W', 'L']), n = 6 + Math.floor(r() * 4), ph = r() * TAU, i;
          k.a('G', hoop(function () { var o = []; for (var j = 0; j < 20; j++) { var t = j / 20 * TAU; o.push([R + Math.cos(t) * q, v + Math.sin(t) * v]); } return o; }, 44));
          k.a(c, hoop(function (a) {
            var o = [], d = 0.25 * Math.sin(n * a + ph) + 0.12 * Math.sin((n + 3) * a), lo = -0.12 + d, hi = Math.PI + 0.12 - d, j;
            for (j = 0; j <= 12; j++) { var t = lerp(lo, hi, j / 12), e = j === 0 || j === 12 ? 0.5 : 1.3; o.push([R + Math.cos(t) * (q + e), v + Math.sin(t) * (v + e)]); }
            for (j = 10; j >= 0; j--) { t = lerp(lo, hi, (j + 1) / 12); o.push([R + Math.cos(t) * (q - 1), v + Math.sin(t) * (v - 1)]); }
            return o;
          }, 66));
          if (r() < 0.8) for (i = 0; i < 16; i++) { var a = i / 16 * TAU + r() * 0.3, t = Math.PI / 2 + (r() - 0.5) * 1.5; k.a(['Y', c === 'W' ? 'P' : 'W', c === 'R' ? 'L' : 'R'][i % 3], sprinkle([Math.cos(a) * (R + Math.cos(t) * (q + 1.2)), v + Math.sin(t) * (v + 1.2), Math.sin(a) * (R + Math.cos(t) * (q + 1.2))], 2.8, 0.85, r() * TAU), 1); }
        } },
        burger: { name: 'Mini burger', body: [['c', 0, -0.4, 0, 0.9, 0.6], ['c', 0, 0.43, 0, 0.72, 0.23]], tag: 'v', w: 0.9, make: function (k, r) {
          var R = 21 + r() * 2, y = 9;
          k.a('G', slab(circle(R, 44), edge(0, 9, 3, 1.5)));
          frill(k, r, R + 2, y - 1, 'L', 1.4); y += 1.5;
          k.a('C', slab(circle(R + 0.5, 44, wave(r, 1)), edge(y - 0.8, y + 7, 2.4, 2.4))); y += 7;
          if (r() < 0.7) { var a = r() * 1.5, s = R * 0.98; k.a('Y', slab(rounded([[-s, -s], [s, -s], [s, s], [-s, s]].map(function (p) { return [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)]; }), 3, 4, 6), edge(y - 0.6, y + 1.8, 0.4, 0.8), function (p) { var d = Math.max(0, Math.hypot(p[0], p[2]) - R); return [p[0] * (1 - d * 0.012), p[1] - d * 0.8, p[2] * (1 - d * 0.012)]; }, [0.5]), 1); y += 1.4; }
          if (r() < 0.6) { k.a('R', slab(circle(R - 0.5, 40), edge(y - 0.5, y + 3.4, 1, 1))); y += 3; }
          k.a('G', lathe(bunDome(R + 0.5, y - 0.6, 14), 44)); sesame(k, r, R, y - 0.6, 14, 14);
        } },
        patty: { name: 'Burger patty', body: [['c', 0, 0, 0, 0.96, 1]], tag: 'v', w: 0.9, make: function (k, r) {
          var w1 = wave(r, 1.6), i; k.a('C', slab(circle(21 + r() * 3, 56, function (a) { return w1(a) + Math.sin(a * 17) * 0.35; }), edge(0, 8 + r() * 3, 3, 3)));
        } },
        cheese: { name: 'Cheese slice', body: [['b', 0, 0.35, 0, 0.92, 0.6, 0.92]], tag: 'v', w: 1, make: function (k, r) {
          var s = 19 + r() * 3, d = 0.03 + r() * 0.05;
          k.a('Y', slab(rounded([[-s, -s], [s, -s], [s, s], [-s, s]], 2.5, 4, 8), edge(0, 3.6, 0.8, 0.8), function (p) { var q = Math.max(0, Math.hypot(p[0], p[2]) - s * 0.7); return [p[0], p[1] - q * q * d, p[2]]; }, [0.4, 0.75]));
        } },
        tomato: { name: 'Tomato slice', body: [['c', 0, 0, 0, 0.98, 1]], tag: 'vf', w: 1, make: function (k, r) {
          var R = 19 + r() * 3, h = 7, n = 4 + Math.floor(r() * 3), i;
          k.a('R', slab(circle(R, 52, function (a) { return 0.5 * Math.cos(a * n); }), edge(0, h, 1.8, 1.8)));
          for (i = 0; i < n; i++) { var a = (i + 0.5) / n * TAU; k.a('O', ball([Math.cos(a) * R * 0.56, h / 2, Math.sin(a) * R * 0.56], [R * 0.22, h / 2 + 0.7, R * 0.22], 18, 10), 1); }
        } },
        lettuce: { name: 'Lettuce leaf', body: [['c', 0, 0, 0, 1, 1]], tag: 'vf', w: 0.7, make: function (k, r) {
          frill(k, r, 24 + r() * 2, 0, 'L', 2.6 + r()); k.soft = 0; k.a('L', slab(circle(16, 32), edge(-0.6, 3.6, 0.6, 0.6)));
        } },
        toast: { name: 'Toast', body: [['b', 0, -0.19, 0, 0.86, 0.81, 0.95]], tag: 'sv', w: 1.1, side: 1, make: function (k, r) {
          var s = 19 + r() * 2, h = 8, o = rounded([[-s, -s], [s, -s], [s, s * 0.45], [s * 1.12, s * 0.75], [s * 0.8, s * 1.15], [-s * 0.8, s * 1.15], [-s * 1.12, s * 0.75], [-s, s * 0.45]], [4, 4, 2, 4, 7, 7, 4, 2], 4, 3);
          k.a('G', slab(o, edge(0, h, 1.2, 1.2))); k.a('W', slab(inset(o, 3), edge(-0.5, h + 0.5, 0.5, 0.5)));
          var t = r();
          if (t < 0.4) k.a(pick(r, ['R', 'P', 'O']), slab(circle(13.5, 44, wave(r, 3)), edge(h, h + 2, 0.3, 1)));
          else if (t < 0.6) k.a('Y', slab(rounded([[-5, -5], [5, -5], [5, 5], [-5, 5]], 1.5, 3, 1), edge(h, h + 3.4, 0.3, 1)));
        } },
        waffle: { name: 'Waffle', body: [['b', 0, -0.225, 0, 0.96, 0.775, 0.96]], tag: 's', w: 1.1, side: 1, make: function (k, r) {
          var s = 20 + r() * 2, i, o = rounded([[-s, -s], [s, -s], [s, s], [-s, s]], 5, 5, 5);
          k.a('G', slab(o, edge(1.6, 6.4, 0.8, 0.8)));
          for (i = 0; i < 5; i++) { var q = lerp(-s + 2, s - 2, i / 4), e = i === 0 || i === 4 ? 4 : 0.8; k.a('G', box([q, 4, 0], [1.5, 4, s - e])); k.a('G', box([0, 4, q], [s - e - 0.05, 3.95, 1.5])); }
          var t = r();
          if (t < 0.5) k.a('C', slab(circle(12, 44, wave(r, 4.5)), edge(6, 9.4, 0.3, 1.2)));
          else if (t < 0.8) { k.a('W', ball([0, 8, 0], [9, 5, 9], 28, 12)); k.a('R', ball([1, 13, 0], [3.4, 3.4, 3.4], 16, 10)); }
        } },
        egg: { name: 'Fried egg', body: [['c', 0, -0.6, 0, 0.86, 0.4], ['c', 0, 0.075, 0, 0.3, 0.275]], tag: 'v', w: 1, make: function (k, r) {
          k.a('W', slab(circle(21, 60, wave(r, 4)), edge(0, 4, 1.2, 1.8)));
          var a = r() * TAU, d = r() * 5, q = 8 + r() * 1.5; k.a('Y', ball([Math.cos(a) * d, 3.6, Math.sin(a) * d], [q, 5.4, q], 28, 14));
        } },
        melon: { name: 'Watermelon', body: [['b', -0.45, 0, 0, 0.55, 1, 0.92], ['b', 0.325, 0, 0, 0.225, 1, 0.7], ['b', 0.715, 0, 0, 0.165, 1, 0.38]], tag: 'f', w: 1.1, side: 1, make: function (k, r) {
          var R = 25 + r() * 3, h = 12 + r() * 4, i, cx = R * 0.42;
          function half(q, b) { var o = [], n = 26; for (var j = 0; j <= n; j++) { var a = -Math.PI / 2 + Math.PI * j / n; o.push([Math.cos(a) * q - cx + (j === 0 || j === n ? b : 0), Math.sin(a) * q]); } return o; }
          k.a('L', slab(half(R, 0.5), edge(0, h, 0.8, 0.8))); k.a('W', slab(half(R - 2.6, -0.25), edge(-0.4, h + 0.4, 0.4, 0.4))); k.a('R', slab(half(R - 4.4, -0.6), edge(-0.8, h + 0.8, 0.5, 0.5)));
          for (i = 0; i < 7; i++) { var a = -1.2 + i * 0.4, q = R * (i % 2 ? 0.42 : 0.62); k.a('C', ball([Math.cos(a) * q - cx, h / 2, Math.sin(a) * q], [1.5, h / 2 + 1.5, 1.1], 10, 8), 1); }
        } },
        orange: { name: 'Orange', body: [['o', 0, 0, 0, 1], ['c', 0, -0.03, 0, 0.52, 0.87]], tag: 'f', w: 0.8, make: function (k, r) {
          var q = 15 + r() * 3; k.a('O', ball([0, q, 0], [q, q * 0.94, q], 40, 24)); k.a('L', ball([0, q * 1.92, 0], [2.6, 1.2, 2.6], 12, 8), 1);
        } },
        apple: { name: 'Apple', body: [['o', 0, -0.12, 0, 0.88], ['c', 0, -0.16, 0, 0.5, 0.78]], tag: 'f', w: 0.8, make: function (k, r) {
          var q = 16 + r() * 2, c = pick(r, ['R', 'R', 'L', 'Y']), prof = [], i;
          for (i = 0; i <= 22; i++) { var t = i / 22 * Math.PI, s = Math.sin(t); prof.push([Math.max(0.6, q * s * (0.93 + 0.11 * -Math.cos(t))), q * 0.95 - Math.cos(t) * q * 0.92 - (i > 16 ? Math.pow((i - 16) / 6, 2) * 3.4 : 0) + (i < 4 ? (4 - i) * 0.35 : 0)]); }
          k.a(c, lathe(prof, 40, function (a, y) { return y < q ? 0.35 * Math.cos(5 * a) : 0; }));
          k.a('C', tube([[0, q * 1.55, 0, 1.3], [0.6, q * 1.9, 0, 1.2], [1.8, q * 2.12, 0, 1.4]], 8), 1);
          k.a('L', ball([5, q * 1.88, 0], [4.6, 1.2, 2.4], 14, 8), 1);
        } },
        strawberry: { name: 'Strawberry', body: [['c', 0, -0.125, 0, 0.42, 0.825], ['c', 0, 0.1, 0, 0.8, 0.5], ['c', 0, 0.175, 0, 0.97, 0.225]], tag: 'fs', w: 0.9, make: function (k, r) {
          var h = 27 + r() * 5, R = 12.5 + r() * 2, prof = [], i, f = function (t) { return R * Math.pow(Math.sin(Math.PI * Math.pow(clamp(t, 0, 1), 0.72)), 0.62) * (0.8 + 0.3 * t); };
          for (i = 1; i < 20; i++) prof.push([f(i / 20), h * i / 20]);
          k.a('R', lathe(prof, 36));
          for (i = 0; i < 26; i++) { var t = 0.2 + 0.62 * i / 26, a = i * 2.4; k.a('Y', ball([Math.cos(a) * (f(t) - 0.1), h * t, Math.sin(a) * (f(t) - 0.1)], [0.9, 1.2, 0.9], 8, 6), 1); }
          k.a('L', slab(circle(R * 0.72, 50, function (a) { return R * 0.26 * Math.cos(a * 5); }), edge(h * 0.94 - 1, h * 0.94 + 1.6, 0.5, 0.6), function (p) { var q = Math.hypot(p[0], p[2]) / R; return [p[0], p[1] - q * q * 3, p[2]]; }, [0.5]), 1);
          k.a('L', tube([[0, h * 0.92, 0, 1.5], [0.8, h * 1.1, 0, 1.3]], 8), 1);
        } },
        banana: { name: 'Banana', body: 'arc', tag: 'f', w: 0.8, make: function (k, r) {
          var p = [], i, n = 18, b = 0.9 + r() * 0.4, L = 27; for (i = 0; i <= n; i++) { var t = i / n * 2 - 1; p.push([t * L, 7, b * 13 * t * t - 6, 7.4 * Math.pow(1 - Math.pow(Math.abs(t), 3.2), 0.5) + 1.7]); }
          k.a('Y', tube(p, 24, 0.95, function (a) { return 1 + 0.035 * Math.cos(5 * a); }));
          k.a('C', tube([[L - 0.6, 7, b * 13 - 6, 2], [L + 2.6, 7, b * 15.5 - 6, 1.9]], 10), 1); k.a('C', tube([[-L + 0.8, 7, b * 13 - 6, 2.1], [-L - 0.4, 7, b * 13.6 - 6, 2]], 10), 1);
        } },
        cupcake: { name: 'Cupcake', body: [['c', 0, -0.55, 0, 0.8, 0.45], ['c', 0, 0, 0, 0.96, 0.15], ['c', 0, 0.335, 0, 0.62, 0.185]], tag: 's', w: 1, make: function (k, r) {
          var c = pick(r, ['P', 'W', 'C', 'L', 'Y']);
          k.a(pick(r, ['P', 'O', 'L', 'W', 'R']), lathe([[12, 0], [12.6, 0.8], [16, 14], [15.4, 15]], 72, function (a) { return 0.55 * Math.sin(a * 18); }));
          k.a('G', lathe([[14.6, 13], [17, 15.2], [16.6, 17.4], [13, 19]], 36)); swirl(k, c, 17, 16.2, 17, 3);
          if (r() < 0.6) k.a('R', ball([0, 34.5, 0], [4, 4, 4], 20, 12)); else sprinkles(k, r, 12, function (q) { return 34 - q * 0.98; }, 4, 11, [c === 'Y' ? 'R' : 'Y', 'R', c === 'W' ? 'P' : 'W']);
        } },
        macaron: { name: 'Macaron', body: [['c', 0, 0, 0, 0.93, 1]], tag: 's', w: 1.2, make: function (k, r) {
          var R = 16 + r() * 2, c = pick(r, ['P', 'L', 'Y', 'O', 'C']);
          k.a(c, lathe([[R * 0.7, 0], [R * 0.9, 1], [R, 3.4], [R, 5.6], [R * 0.98, 6]], 44)); k.a(c, slab(circle(R + 0.7, 60, function (a) { return 0.45 * Math.sin(a * 20); }), edge(5.2, 7.6, 0.4, 0.4)), 1);
          k.a(c === 'C' ? 'P' : 'W', slab(circle(R - 1, 36), edge(7, 11, 0.5, 0.5)));
          k.a(c, slab(circle(R + 0.7, 60, function (a) { return 0.45 * Math.sin(a * 20 + 1); }), edge(10.4, 12.8, 0.4, 0.4)), 1); k.a(c, lathe([[R * 0.98, 12], [R, 12.4], [R, 14.6], [R * 0.9, 17], [R * 0.7, 18]], 44));
        } },
        cookie: { name: 'Cookie', body: [['c', 0, -0.075, 0, 0.96, 0.925]], tag: 's', w: 1.2, make: function (k, r) {
          var R = 20 + r() * 3, i; k.a('G', slab(circle(R, 52, wave(r, 1)), edge(0, 7, 2, 2.8)));
          for (i = 0; i < 9; i++) { var a = i * 2.4 + r() * 0.4, q = R * 0.78 * Math.sqrt((i + 0.4) / 9); k.a('C', ball([Math.cos(a) * q, 6.7, Math.sin(a) * q], [2.6, 1.7, 2.2], 12, 8), 1); }
        } },
        maki: { name: 'Sushi roll', body: [['c', 0, 0, 0, 0.99, 1]], tag: 'v', w: 1, side: 1, make: function (k, r) {
          var R = 14 + r() * 2, h = 17 + r() * 4; k.a('C', slab(circle(R, 48), edge(0, h, 0.6, 0.6))); k.a('W', slab(circle(R - 1.6, 44), edge(-0.8, h + 0.8, 0.8, 0.8)));
          var c = [pick(r, ['O', 'P']), 'L', 'Y']; for (var i = 0; i < 3; i++) { var a = i / 3 * TAU + 0.4; k.a(c[i], moved(slab(circle(R * 0.24, 18), edge(-1.6, h + 1.6, 0.6, 0.6)), [Math.cos(a) * R * 0.27, 0, Math.sin(a) * R * 0.27])); }
        } },
        nigiri: { name: 'Nigiri', body: [['b', 0, -0.05, 0, 0.86, 0.8, 0.92]], tag: 'v', w: 1, make: function (k, r) {
          var c = pick(r, ['O', 'P', 'R']), i, L = 20, o = rounded([[-L, -9.5], [L, -9.5], [L, 9.5], [-L, 9.5]], 7, 5, 6), bend = function (p) { return [p[0], p[1] - p[0] * p[0] * 0.0085, p[2]]; };
          k.a('W', slab(rounded([[-18, -9], [18, -9], [18, 9], [-18, 9]], 7, 5, 6), edge(0, 11, 2.2, 4), bend, [0.5])); k.a(c, slab(o.map(function (p) { return [p[0] * 1.08, p[1] * 1.06]; }), edge(9.4, 15, 1, 2.2), bend, [0.33, 0.66]));
          for (i = -2; i <= 2; i++) k.a('W', slab([[-0.8, -7], [0.8, -7], [0.8, 7], [-0.8, 7]], edge(13.5, 15.7, 0.1, 0.2)).map(function (v, j, t) { if (j % 3 === 0) return v + i * 6.4 + t[j + 2] * 0.3; if (j % 3 === 1) { var x = t[j - 1] + i * 6.4 + t[j + 1] * 0.3; return v - x * x * 0.0085; } return v; }), 1);
          if (r() < 0.5) k.a('C', slab(rounded([[-4, -11], [4, -11], [4, 11], [-4, 11]], 1, 2, 4), edge(-0.5, 16, 0.6, 1.4)));
        } },
        onigiri: { name: 'Rice ball', body: [['b', -0.675, 0, 0, 0.325, 1, 0.84], ['b', -0.075, 0, 0, 0.275, 1, 0.52], ['b', 0.475, 0, 0, 0.275, 1, 0.24]], tag: 'v', w: 0.9, side: 1, make: function (k, r) {
          var s = 21 + r() * 2, h = 15, t = [[-s * 0.6, -s], [s * 1.05, 0], [-s * 0.6, s]]; k.a('W', slab(rounded(t, 13, 8, 5), edge(0, h, 4, 4)));
          k.a('C', moved(slab(rounded([[-6, -8], [7, -8], [7, 8], [-6, 8]], 1, 2, 2), edge(-0.7, h + 0.7, 0.8, 0.8)), [-s * 0.6 + 5.6, 0, 0]));
        } },
        pizza: { name: 'Pizza slice', body: [['b', -0.55, -0.325, 0, 0.25, 0.675, 0.26], ['b', 0, -0.325, 0, 0.3, 0.675, 0.5], ['b', 0.63, -0.325, 0, 0.33, 0.675, 0.8]], tag: 'v', w: 1.1, make: function (k, r) {
          var R = 48, an = 0.86, cx = R * 0.6, o = sector(R, an, 3), p = [], i; k.a('G', slab(o, edge(0, 4, 1, 1))); k.a('Y', slab(inset(o, 1.6), edge(3, 6, 0.6, 1)));
          for (i = 0; i <= 10; i++) { var a = lerp(-an / 2, an / 2, i / 10); p.push([Math.cos(a) * R - cx, 4.4, Math.sin(a) * R, 4.4]); } k.a('G', tube(p, 14));
          [[-9, 0, 4.4], [5, -7, 4.4], [8, 7.5, 4.4]].forEach(function (q) { k.a('R', moved(slab(circle(q[2], 24), edge(5, 7.4, 0.3, 0.6)), [q[0] + r() * 2, 0, q[1]]), 1); });
          k.a('L', ball([-2 + r() * 2, 6.4, 5], [3, 1, 1.8], 12, 6), 1); k.a('L', ball([4 + r() * 2, 6.4, 1], [1.8, 1, 2.8], 12, 6), 1);
        } },
        wedge: { name: 'Swiss cheese', body: [['b', -0.55, -0.02, 0, 0.25, 0.98, 0.26], ['b', 0, -0.02, 0, 0.3, 0.98, 0.5], ['b', 0.63, -0.02, 0, 0.33, 0.98, 0.8]], tag: 'v', w: 0.9, side: 1, make: function (k, r) {
          var R = 40, o = sector(R, 0.95, 3), h = 14 + r() * 5, i; k.a('Y', slab(o, edge(0, h, 1, 1)));
          for (i = 0; i < 5; i++) k.a('O', ball([-6 + i * 4.4, h, (i % 2 ? -1 : 1) * (1 + i * 1.7)], [1.6 + r() * 1.6, 0.9, 1.6 + r() * 1.6], 16, 8), 1);
          for (i = 0; i < 4; i++) { var a = -0.32 + i * 0.21; k.a('O', ball([Math.cos(a) * R - R * 0.6, h * (0.3 + 0.4 * r()), Math.sin(a) * R], [0.9, 2.2, 2.2], 16, 8), 1); }
        } },
        croissant: { name: 'Croissant', body: 'arc', tag: 's', w: 1, make: function (k, r) {
          var p = [], n = 44, i, L = 25; for (i = 0; i <= n; i++) { var t = i / n * 2 - 1, s = 1 - Math.pow(Math.abs(t), 1.7); p.push([t * L, 7.6 * (0.55 + 0.45 * s), 11 * t * t - 4, 2.6 + 7.4 * s + 0.95 * Math.abs(Math.sin(t * 9.5))]); }
          k.a('G', tube(p, 22, 0.86));
          for (i = 0; i < 4; i++) { var x = -13 + i * 8.6, u = x / L, m = Math.pow(1 - Math.pow(Math.abs(u), 1.7), 1), q = []; for (var j = 0; j <= 8; j++) { var a = lerp(-1, 1, j / 8), R = (2.6 + 7.4 * m) + 0.6; q.push([x + a * 1.2, 7.6 * (0.55 + 0.45 * m) + Math.cos(a) * R * 0.86, 11 * u * u - 4 + Math.sin(a) * R, 0.9]); } k.a('C', tube(q, 7), 1); }
        } },
        marshmallow: { name: 'Marshmallow', body: [['c', 0, 0, 0, 0.97, 1]], tag: 's', w: 0.8, side: 1, make: function (k, r) { var R = 12.5 + r() * 3; k.a(pick(r, ['W', 'W', 'P']), slab(circle(R, 40), edge(0, 18 + r() * 5, 4, 4))); } },
        avocado: { name: 'Avocado', body: [['c', 0, -0.5, 0, 0.62, 0.5], ['c', 0, 0.175, 0, 0.95, 0.275]], tag: 'f', w: 0.9, make: function (k, r) {
          var o = [], i; for (i = 0; i < 48; i++) { var a = i / 48 * TAU, q = 15.5 + 4.5 * Math.cos(a) * (Math.cos(a) > 0 ? 1.7 : 0.3); o.push([Math.cos(a) * q, Math.sin(a) * q * 0.98]); }
          k.a('L', slab(o, [[10, 0], [6.5, 1.2], [3.6, 3.4], [1.4, 6.6], [0.2, 10], [0, 12.4], [0.8, 13.2]])); k.a('Y', slab(inset(o, 1.8), edge(11, 14, 0.4, 0.6))); k.a('C', ball([-2, 13.4, 0], [7, 6, 7], 28, 14));
        } },
        broccoli: { name: 'Broccoli', body: [['c', 0, -0.35, 0, 0.45, 0.65], ['c', 0, 0.275, 0, 0.92, 0.225], ['c', 0, 0.65, 0, 0.55, 0.15]], tag: 'f', w: 0.8, make: function (k, r) {
          var i; k.a('L', lathe([[6, 0], [6.4, 1], [5.6, 7], [8, 14], [11, 18]], 22));
          for (i = 0; i < 9; i++) { var a = i / 7 * TAU, q = i < 7 ? 9.4 : 3.4 * (i - 7.4), y = i < 7 ? 19 + r() * 2 : 25, s = 6.4 + r() * 1.4; k.a('L', ball([Math.cos(a) * q, y, Math.sin(a) * q], [s, s * 0.95, s], 18, 12, function (p) { var b = 0.55 * Math.sin(p[0] * 1.7 + i) * Math.sin(p[1] * 1.8) * Math.sin(p[2] * 1.7 + i); return [p[0] + b, p[1] + b, p[2] + b]; })); }
        } },
        icesand: { name: 'Ice cream sandwich', body: [['b', 0, 0, 0, 0.97, 1, 0.96]], tag: 's', w: 1, side: 1, make: function (k, r) {
          var o = rounded([[-20, -12.5], [20, -12.5], [20, 12.5], [-20, 12.5]], 4, 4, 4), i; k.a('C', slab(o, edge(0, 5, 0.8, 0.8))); k.a(pick(r, ['W', 'P', 'L']), slab(inset(o, 0.9), edge(4.5, 12.5, 0.4, 0.4))); k.a('C', slab(o, edge(12, 17, 0.8, 0.8)));
          for (i = 0; i < 6; i++) k.a('W', ball([-12.5 + (i % 3) * 12.5, 17, i < 3 ? -5 : 5], [1.3, 0.7, 1.3], 10, 6), 1);
        } },
        hotdog: { name: 'Hot dog', body: [['b', 0, -0.14, 0, 0.88, 0.86, 0.95]], tag: 'v', w: 1, make: function (k, r) {
          var q = [], i; k.a('G', slab(rounded([[-22, -11], [22, -11], [22, 11], [-22, 11]], 10, 6, 5), edge(0, 11, 3, 1.5))); k.a('G', tube([[-19, 9.5, -8, 4.5], [0, 9.5, -8, 4.8], [19, 9.5, -8, 4.5]], 16)); k.a('G', tube([[-19, 9.5, 8, 4.5], [0, 9.5, 8, 4.8], [19, 9.5, 8, 4.5]], 16));
          k.a('R', tube([[-23, 12.5, 0, 5.4], [-10, 12.2, 0, 5.8], [10, 12.2, 0, 5.8], [23, 12.5, 0, 5.4]], 20));
          for (i = 0; i <= 32; i++) q.push([-18 + i * 1.125, 17.7, Math.sin(i * 0.85) * 2.3, 1.15]); k.a('Y', tube(q, 8), 1);
        } },
        choco: { name: 'Chocolate bar', body: [['b', 0, 0, 0, 0.97, 1, 0.96]], tag: 's', w: 1, side: 1, make: function (k, r) {
          var i, c = pick(r, ['C', 'C', 'W']); k.a(c, slab(rounded([[-21, -14], [21, -14], [21, 14], [-21, 14]], 2, 3, 4), edge(0, 5, 0.6, 0.6)));
          for (i = 0; i < 6; i++) { var t = slab(rounded([[-5.7, -5.7], [5.7, -5.7], [5.7, 5.7], [-5.7, 5.7]], 1, 2, 1), [[0, 4], [0, 5.6], [1.6, 8]]); k.a(c, moved(t, [-13.4 + (i % 3) * 13.4, 0, i < 3 ? -6.7 : 6.7])); }
        } },
        mushroom: { name: 'Mushroom', body: [['c', 0, -0.5, 0, 0.44, 0.5], ['c', 0, 0.225, 0, 0.94, 0.175], ['c', 0, 0.575, 0, 0.6, 0.175]], tag: 'v', w: 0.8, make: function (k, r) {
          var c = pick(r, ['R', 'C', 'W']), i; k.a('W', lathe([[7.5, 0], [8, 1], [6.6, 7], [7.4, 14], [9, 17]], 26)); k.a(c === 'W' ? 'G' : c, lathe([[9, 13.5], [15.5, 14.6], [17, 17], [16.2, 21], [12.8, 25.4], [7.4, 28], [2.5, 28.9]], 38));
          for (i = 0; i < 7; i++) { var a = i * 0.95, s = i === 6 ? 0 : 11.6; k.a('W', ball([Math.cos(a) * s, i === 6 ? 28.6 : 25.6, Math.sin(a) * s], [2.4, 1.5, 2.4], 12, 8), 1); }
        } },
        corn: { name: 'Corn', body: [['x', 0, 0, 0, 0.95, 0.9]], tag: 'fv', w: 0.7, make: function (k, r) {
          var p = [], i, L = 21; for (i = 0; i <= 44; i++) { var t = i / 44; p.push([-L + 2 * L * t, 8.6, 0, 8.6 * (1 - 0.42 * t * t * t)]); }
          k.a('Y', tube(p, 40, 1, function (a, s) { return 1 + 0.045 * Math.sin(a * 10) * Math.sin(s * 44 * Math.PI / 4); })); k.a('L', tube([[-L - 1, 8.4, 0, 7.6], [-L + 6, 8.5, 0, 8.95], [-L + 11, 8.6, 0, 8.7]], 20)); k.a('L', tube([[-L - 9, 8.4, 0, 2.5], [-L - 3, 8.4, 0, 3]], 12));
        } },
        sandwich: { name: 'Sandwich', body: [['b', -0.675, 0, 0, 0.325, 1, 0.84], ['b', -0.075, 0, 0, 0.275, 1, 0.52], ['b', 0.475, 0, 0, 0.275, 1, 0.24]], tag: 'v', w: 1.1, side: 1, make: function (k, r) {
          var s = 22, o = rounded([[-s * 0.62, -s], [s * 0.95, 0], [-s * 0.62, s]], 3, 4, 7), y = 0;
          function bread() { k.a('G', slab(o, edge(y, y + 6, 0.8, 0.8))); k.a('W', slab(inset(o, 1.6), edge(y - 0.35, y + 6.35, 0.3, 0.3))); y += 5.6; }
          bread(); [['L', 2.2, -1.4], [pick(r, ['P', 'C']), 3, 0.4], ['Y', 2.2, -0.6], ['R', 3, 0.8]].forEach(function (q) { k.a(q[0], slab(inset(o, q[2]), edge(y, y + q[1] + 0.5, 0.5, 0.5))); y += q[1]; }); bread();
        } },
        drumstick: { name: 'Drumstick', body: [['c', 0, -0.58, 0, 0.9, 0.38], ['c', 0, 0.025, 0, 0.6, 0.225], ['c', 0, 0.6, 0, 0.3, 0.35]], tag: 'v', w: 0.8, tip: 1, make: function (k, r) {
          k.a('G', lathe([[5, 0], [10, 1.4], [13.6, 6], [14.2, 11], [12.4, 17], [8.6, 24], [5.4, 30], [4.6, 34], [3, 35]], 32, function (a, y) { return 0.5 * Math.sin(a * 3 + y * 0.3); })); k.a('W', tube([[0, 30, 0, 2.7], [0, 40, 0, 2.7]], 14)); k.a('W', ball([2.4, 43, 0], [3.5, 3.5, 3.5], 14, 10)); k.a('W', ball([-2.4, 43, 0], [3.5, 3.5, 3.5], 14, 10));
        } },
        cake: { name: 'Cake slice', body: [['b', -0.55, -0.325, 0, 0.25, 0.675, 0.26], ['b', 0, -0.325, 0, 0.3, 0.675, 0.5], ['b', 0.63, -0.325, 0, 0.33, 0.675, 0.8]], tag: 's', w: 1.1, make: function (k, r) {
          var o = sector(42, 0.9, 3), c = pick(r, ['P', 'W', 'C']), b = c === 'C' ? 'W' : pick(r, ['G', 'C']), y = 0, i;
          k.a(b, slab(o, edge(0, 9, 0.8, 0.4))); k.a(c, slab(inset(o, 0.7), edge(8.5, 11.5, 0.4, 0.4))); k.a(b, slab(o, edge(11, 19, 0.4, 0.4))); k.a(c, slab(inset(o, -0.8), edge(18.5, 22.5, 0.6, 1.4)));
          k.a('R', moved(lathe([[5.4, 0], [6, 2], [5, 6], [3, 9.4], [1, 11]], 22), [7, 21.8, 0])); for (i = 0; i < 6; i++) k.a(i % 2 ? 'Y' : 'R', sprinkle([-14 + i * 2.4, 22.6, (i % 2 ? 2.6 : -2.2) * (0.6 + i * 0.15)], 2.6, 0.85, i), 1);
        } },
        flan: { name: 'Caramel flan', body: [['c', 0, -0.7, 0, 0.95, 0.3], ['c', 0, -0.025, 0, 0.76, 0.375]], tag: 's', w: 0.9, make: function (k, r) {
          var n = 10; k.a('Y', lathe([[18, 0], [18.6, 1], [14.6, 15.6], [13.4, 17]], 60, function (a) { return 0.6 * Math.cos(a * n); })); k.a('C', slab(circle(14.8, 60, function (a) { return 0.7 * Math.cos(a * n); }), edge(14.4, 18.6, 0.2, 1.6))); if (r() < 0.6) { k.a('W', ball([0, 20, 0], [6, 4, 6], 22, 12)); k.a('R', ball([0, 25, 0], [3.4, 3.4, 3.4], 16, 10)); }
        } }
      };
      var KINDS = Object.keys(FOODS);

      // One food, centred on its own middle: { kind, seed, name, shells: [{ c, p }], hulls: [points], pts, half }. The seed decides
      // size, colours and toppings, so the kind and the seed are all a saved stack needs to store.
      var itemCache = {};
      function makeItem(kind, seed) {
        var id = kind + ':' + seed;
        if (itemCache[id]) return itemCache[id];
        var F = FOODS[kind], r = rng(seed * 31 + KINDS.indexOf(kind) * 977 + 5), shells = [], i;
        var k = { a: function (c, p, soft) { shells.push({ c: c, p: p, soft: !!soft }); } };
        F.make(k, r);
        var size = lerp(0.86, 1.16, r()), flat = lerp(0.9, 1.15, r()), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], hard = shells.filter(function (s) { return !s.soft; });
        if (kind === 'lettuce') hard = shells;
        shells.forEach(function (s) { var p = s.p; for (var j = 0; j < p.length; j += 3) { p[j] *= size; p[j + 1] *= size * flat; p[j + 2] *= size; for (var q = 0; q < 3; q++) { lo[q] = Math.min(lo[q], p[j + q]); hi[q] = Math.max(hi[q], p[j + q]); } } });
        var mid = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], half = [(hi[0] - lo[0]) / 2, (hi[1] - lo[1]) / 2, (hi[2] - lo[2]) / 2];
        shells.forEach(function (s) { for (var j = 0; j < s.p.length; j++) s.p[j] -= mid[j % 3]; });
        var B = bodyOf(F.body, hard);
        return (itemCache[id] = { kind: kind, seed: seed, name: F.name, shells: shells, body: B.list, pts: B.pts, half: half });
      }
      // Physics shape: simple solids a little inside the surface (SINK), so foods press into each other and print as one piece.
      // Pointed and round tops are cut flat, so the next food sinks into frosting and domes. Convex hulls are avoided on purpose:
      // Rapier's flat hulls creep and jitter when stacked, its cylinders and boxes rest dead still.
      //   ['c', x, y, z, r, h] upright cylinder, ['x', x, y, z, r, h] cylinder along x, ['b', x, y, z, hx, hy, hz] box, ['o', x, y, z, r] ball;
      //   'ring' = eight capsules around, 'arc' = capsules along a bent food. Result: { t, c, s, a?, b? } in millimetres.
      function bodyOf(def, hard) {
        var lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], all = [], i, q, list = [], pts = [];
        hard.forEach(function (s) { for (var j = 0; j < s.p.length; j += 3) { all.push([s.p[j], s.p[j + 1], s.p[j + 2]]); for (q = 0; q < 3; q++) { lo[q] = Math.min(lo[q], s.p[j + q]); hi[q] = Math.max(hi[q], s.p[j + q]); } } });
        var m = lo.map(function (v, k) { return (v + hi[k]) / 2; }), h = lo.map(function (v, k) { return (hi[k] - v) / 2; }), R = Math.min(h[0], h[2]);
        function rod(a, b, r) { list.push({ t: 'k', a: a, b: b, s: [r] }); }
        if (def === 'ring') {
          var r = h[1] - SINK, C = R - h[1]; for (i = 0; i < 8; i++) { var a0 = i / 8 * TAU, a1 = (i + 1) / 8 * TAU; rod([m[0] + Math.cos(a0) * C, m[1], m[2] + Math.sin(a0) * C], [m[0] + Math.cos(a1) * C, m[1], m[2] + Math.sin(a1) * C], r); }
        } else if (def === 'arc') { // centre line and thickness measured from slices of the model
          var n = 6, sl = []; for (i = 0; i < n; i++) { var x0 = lerp(lo[0], hi[0], i / n), x1 = lerp(lo[0], hi[0], (i + 1) / n), z0 = 1e9, z1 = -1e9, y0 = 1e9, y1 = -1e9; all.forEach(function (p) { if (p[0] >= x0 && p[0] <= x1) { z0 = Math.min(z0, p[2]); z1 = Math.max(z1, p[2]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } }); sl.push([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, Math.min(z1 - z0, y1 - y0) / 2 * 0.95]); }
          for (i = 0; i < n - 1; i++) { var A = sl[i], D = sl[i + 1]; rod([A[0], A[1], A[2]], [D[0], D[1], D[2]], Math.min(A[3], D[3]) - SINK * 0.6); }
        } else def.forEach(function (d) {
          var c = [m[0] + d[1] * h[0], m[1] + d[2] * h[1], m[2] + d[3] * h[2]], o = { t: d[0], c: c };
          o.s = d[0] === 'b' ? [d[4] * h[0] - SINK, d[5] * h[1] - SINK, d[6] * h[2] - SINK] : d[0] === 'c' ? [d[4] * R - SINK, d[5] * h[1] - SINK] : d[0] === 'x' ? [d[4] * Math.min(h[1], h[2]) - SINK, d[5] * h[0] - SINK] : [d[4] * Math.min(R, h[1]) - SINK];
          o.s = o.s.map(function (v) { return Math.max(0.6, v); });
          list.push(o);
        });
        list.forEach(function (o) { // points on the outline, for heights
          var c = o.c, s = o.s, k, a;
          if (o.t === 'b') for (k = 0; k < 8; k++) pts.push([c[0] + (k & 1 ? 1 : -1) * s[0], c[1] + (k & 2 ? 1 : -1) * s[1], c[2] + (k & 4 ? 1 : -1) * s[2]]);
          else if (o.t === 'c' || o.t === 'x') for (k = 0; k < 24; k++) { a = (k >> 1) / 12 * TAU; var e = k & 1 ? s[1] : -s[1], u = Math.cos(a) * s[0], v = Math.sin(a) * s[0]; pts.push(o.t === 'c' ? [c[0] + u, c[1] + e, c[2] + v] : [c[0] + e, c[1] + u, c[2] + v]); }
          else [o.a || c, o.b || c].forEach(function (p) { for (k = 0; k < 26; k++) { var y = 1 - 2 * k / 25, g = Math.sqrt(Math.max(0, 1 - y * y)); a = k * 2.4; pts.push([p[0] + Math.cos(a) * g * s[0], p[1] + y * s[0], p[2] + Math.sin(a) * g * s[0]]); } });
        });
        return { list: list, pts: pts };
      }
      function rot(q, p) { // rotate p by the quaternion q = [x, y, z, w]
        var x = q[0], y = q[1], z = q[2], w = q[3], tx = 2 * (y * p[2] - z * p[1]), ty = 2 * (z * p[0] - x * p[2]), tz = 2 * (x * p[1] - y * p[0]);
        return [p[0] + w * tx + y * tz - z * ty, p[1] + w * ty + z * tx - x * tz, p[2] + w * tz + x * ty - y * tx];
      }
