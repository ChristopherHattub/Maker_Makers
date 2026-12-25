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
      // Side profile [inset, y] of a slab from y0 to y1: rounded at the top, a steep bevel at the bottom so it prints without supports.
      function edge(y0, y1, rb, rt) {
        var o = [], i, n = 4;
        o.push([rb * 0.3, y0], [rb * 0.15, y0 + rb * 0.5], [0, y0 + rb]);
        var wall = y1 - rt - y0 - rb, k = wall > 2.6 ? Math.ceil(wall / 1.8) : 1; for (i = 1; i < k; i++) o.push([0, y0 + rb + wall * i / k]); // rings up the wall, so it can bend when print.js slopes an underside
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
      // The pantry. Each food adds closed shells to k: k.a(colour, triangles, soft). Soft shells (sprinkles, toppings,
      // frills) are left out of the physics shape and get covered by the next food. All foods share one palette of eight colours, so a stack can be printed with a few filaments.
      // Every food must stack and print well: a flat top and bottom, toppings that stand less than a millimetre proud, and a
      // round or square outline. makeItem() then brings them all to about the same width and bevels the underside.
      // body: the physics shape (see bodyOf), 'c' cylinder or 'b' box.
      // tag: s sweet, v savoury, f fruit and vegetables.
      // =======================================================================
      var COL = { G: '#e3a557', C: '#5f3a27', W: '#fff4dd', R: '#e8463f', P: '#ff9ac2', L: '#74bf4b', Y: '#ffcf3f', O: '#ff8f3a' };
      var COLNAME = { G: 'baked', C: 'dark', W: 'cream', R: 'red', P: 'pink', L: 'green', Y: 'yellow', O: 'orange' };
      function pick(r, list) { return list[Math.floor(r() * list.length) % list.length]; }
      function wave(r, amp) { var a = r() * TAU, b = r() * TAU; return function (t) { return amp * (Math.sin(2 * t + a) * 0.5 + Math.sin(3 * t + b) * 0.35 + Math.sin(5 * t + a + b) * 0.2); }; }
      function scatter(k, r, n, y, R, cols) { // sprinkles pressed into a flat top
        for (var i = 0; i < n; i++) { var a = i * 2.4 + r() * 0.5, q = R * Math.sqrt((i + 0.5) / n); k.a(cols[i % cols.length], sprinkle([Math.cos(a) * q, y - 0.15, Math.sin(a) * q], 3, 0.85, r() * TAU), 1); }
      }
      function frill(k, r, R, y, c, amp) {
        var n = 9 + Math.floor(r() * 4), ph = r() * TAU;
        k.a(c, slab(circle(R, 84, function (a) { return 0.6 * Math.sin(a * 5 + ph); }), [[1.6, y - 0.6], [0, y + 1.2], [0, y + 2], [1, y + 3]], function (p) {
          var a = Math.atan2(p[2], p[0]), q = Math.hypot(p[0], p[2]) / R; return [p[0], p[1] + Math.sin(a * n + ph) * amp * q * q * q, p[2]];
        }, [0.35, 0.65, 0.85]), 1);
      }
      function inset(o, d) { return o.map(function (p) { var L = Math.hypot(p[0], p[1]); return [p[0] * (1 - d / L), p[1] * (1 - d / L)]; }); }
      function square(s, rd) { return rounded([[-s, -s], [s, -s], [s, s], [-s, s]], rd, 5, 12); }
      function citrus(k, r, skinC, pith, flesh, n) { // round slice with wedges
        var R = 21, h = 9 + r() * 3, i, g = 0.07; k.a(skinC, slab(circle(R, 56), edge(0, h, 1.2, 1.2))); k.a(pith, slab(circle(R - 1.8, 48), edge(-0.3, h + 0.3, 0.3, 0.3)));
        for (i = 0; i < n; i++) {
          var a0 = i / n * TAU + g, a1 = (i + 1) / n * TAU - g, m = (a0 + a1) / 2, o = [], j, c = R * 0.5;
          for (j = 0; j <= 6; j++) { var a = lerp(a0, a1, j / 6); o.push([Math.cos(a - m) * (R - 3.2) - c, Math.sin(a - m) * (R - 3.2)]); }
          o.push([2.6 - c, 0.5], [2.6 - c, -0.5]);
          k.a(flesh, slab(o, edge(-0.4, h + 0.4, 0.3, 0.3)).map(function (v, q, t) { var b = q - q % 3, x = t[b] + c, z = t[b + 2]; return q % 3 === 0 ? x * Math.cos(m) - z * Math.sin(m) : q % 3 === 2 ? x * Math.sin(m) + z * Math.cos(m) : v; }));
        }
      }
      var DISC = [['c', 0.97]], BLOCK = [['b', 0.96, 0.96]];
      var FOODS = {
        pancake: { name: 'Pancake', body: DISC, tag: 's', w: 1.3, make: function (k, r) {
          var R = 23, h = 8 + r() * 2.5, t = r();
          k.a('W', slab(circle(R, 56, wave(r, 1.2)), edge(0, h, 2, 2)));
          k.a('G', slab(circle(R - 1.8, 48, wave(r, 1)), edge(-0.35, h + 0.35, 0.4, 0.4)));
          if (t < 0.4) k.a('Y', slab(square(5, 1.5), edge(h - 0.5, h + 1, 0.2, 0.4)), 1);
          else if (t < 0.8) k.a('C', slab(circle(12, 40, wave(r, 4)), edge(h - 0.5, h + 0.9, 0.2, 0.4)), 1);
        } },
        donut: { name: 'Donut', body: [['c', 0.93]], tag: 's', w: 1.5, make: function (k, r) {
          var R = 13, q = 9.8, v = 7 + r(), c = pick(r, ['P', 'P', 'C', 'W', 'L']), n = 6 + Math.floor(r() * 4), ph = r() * TAU, i;
          function pt(t, e) { // squarish, for a flat top, with a bevel under it
            var s = Math.sin(t), u = Math.cos(t); if (s < 0) return [R + Math.sign(u) * Math.min(1, Math.abs(u) * 4) * (q + e) * (s > -0.4 ? 1 : 1 + (s + 0.4) * 0.35), v + s * (v + e)];
            return [R + Math.sign(u) * Math.pow(Math.abs(u), 0.7) * (q + e), v + Math.sign(s) * Math.pow(Math.abs(s), 0.6) * (v + e)];
          }
          k.a('G', hoop(function () { var o = []; for (var j = 0; j < 24; j++) o.push(pt(j / 24 * TAU, 0)); return o; }, 44));
          k.a(c, hoop(function (a) {
            var o = [], d = 0.25 * Math.sin(n * a + ph) + 0.12 * Math.sin((n + 3) * a), lo = -0.05 + d, hi = Math.PI + 0.05 - d, j;
            for (j = 0; j <= 14; j++) o.push(pt(lerp(lo, hi, j / 14), j === 0 || j === 14 ? 0.1 : 1));
            for (j = 12; j >= 0; j--) o.push(pt(lerp(lo, hi, (j + 1) / 14), -1));
            return o;
          }, 66));
          k.a('G', slab(circle(6, 28), edge(0, 2 * v + 0.2, 0.3, 0.3))); // the hole is a dimple, so the next food has something to rest on
          if (r() < 0.8) for (i = 0; i < 16; i++) { var a = i / 16 * TAU + r() * 0.3, z = R + 1 + (r() - 0.5) * 8; k.a(['Y', c === 'W' ? 'P' : 'W', 'R'][i % 3], sprinkle([Math.cos(a) * z, 2 * v + 0.7, Math.sin(a) * z], 2.8, 0.85, r() * TAU), 1); }
        } },
        burger: { name: 'Burger', body: DISC, tag: 'v', w: 1.3, make: function (k, r) {
          var R = 21, y = 8;
          k.a('G', slab(circle(R, 48), edge(0, 8, 2.5, 1.5)));
          frill(k, r, R + 0.2, y - 1, 'L', 0.3); y += 1.4;
          k.a('C', slab(circle(R + 0.4, 48, wave(r, 0.8)), edge(y - 0.8, y + 6, 2, 1))); y += 5.8;
          if (r() < 0.7) { k.a('Y', slab(circle(R, 48, function (a) { return 0.5 * Math.cos(4 * a); }), edge(y - 0.6, y + 1.8, 0.5, 0.8)), 1); y += 1.4; }
          if (r() < 0.6) { k.a('R', slab(circle(R - 0.1, 40), edge(y - 0.5, y + 3.2, 1, 0.6))); y += 2.8; }
          k.a('G', slab(circle(R, 48), edge(y - 0.5, y + 7.5, 1, 3))); scatter(k, r, 14, y + 7.5, R * 0.7, ['W']);
        } },
        patty: { name: 'Burger patty', body: DISC, tag: 'v', w: 0.8, make: function (k, r) {
          var w1 = wave(r, 1.4); k.a('C', slab(circle(22, 56, function (a) { return w1(a) + Math.sin(a * 17) * 0.35; }), edge(0, 8 + r() * 3, 2.4, 2.4)));
        } },
        cheese: { name: 'Cheese slice', body: BLOCK, tag: 'v', w: 0.8, make: function (k, r) {
          k.a('Y', slab(square(19, 2.5), edge(0, 4 + r(), 0.8, 0.8)));
        } },
        tomato: { name: 'Tomato slice', body: DISC, tag: 'vf', w: 1, make: function (k, r) {
          var R = 21, h = 7.5 + r() * 2, n = 4 + Math.floor(r() * 3), i;
          k.a('R', slab(circle(R, 52, function (a) { return 0.5 * Math.cos(a * n); }), edge(0, h, 1.6, 1.6)));
          for (i = 0; i < n; i++) { var a = (i + 0.5) / n * TAU; k.a('O', moved(slab(circle(R * 0.21, 20), edge(-0.4, h + 0.4, 0.3, 0.3)), [Math.cos(a) * R * 0.56, 0, Math.sin(a) * R * 0.56])); }
        } },
        toast: { name: 'Toast', body: [['b', 0.88, 0.96]], tag: 'sv', w: 1.1, make: function (k, r) {
          var s = 19, h = 9, t = r(), o = rounded([[-s, -s], [s, -s], [s, s * 0.45], [s * 1.1, s * 0.72], [s * 0.8, s * 1.08], [-s * 0.8, s * 1.08], [-s * 1.1, s * 0.72], [-s, s * 0.45]], [4, 4, 2, 4, 7, 7, 4, 2], 4, 3);
          k.a('G', slab(o, edge(0, h, 1.2, 1.2))); k.a('W', slab(inset(o, 3), edge(-0.4, h + 0.4, 0.4, 0.4)));
          if (t < 0.45) k.a(pick(r, ['R', 'P', 'O']), slab(circle(12.5, 44, wave(r, 3)), edge(h - 0.4, h + 0.9, 0.3, 0.4)), 1);
          else if (t < 0.65) k.a('Y', slab(square(5, 1.5), edge(h - 0.4, h + 1.1, 0.3, 0.5)), 1);
        } },
        waffle: { name: 'Waffle', body: BLOCK, tag: 's', w: 1.1, make: function (k, r) {
          var s = 20, i; k.a('G', slab(square(s, 5), edge(0, 7.2, 1.6, 0.8)));
          for (i = 0; i < 5; i++) { var q = lerp(-s + 2, s - 2, i / 4), e = i === 0 || i === 4 ? 4 : 0.8; k.a('G', box([q, 5.5, 0], [1.5, 2.5, s - e])); k.a('G', box([0, 5.5, q], [s - e - 0.05, 2.45, 1.5])); }
          if (r() < 0.65) k.a(pick(r, ['C', 'C', 'Y', 'R']), slab(circle(11, 44, wave(r, 4)), edge(6.8, 8.7, 0.3, 0.4)), 1);
        } },
        egg: { name: 'Fried egg', body: [['c', 0.93]], tag: 'v', w: 0.9, make: function (k, r) {
          k.a('W', slab(circle(21, 60, wave(r, 2.6)), edge(0, 6, 1.2, 1.8)));
          var a = r() * TAU, d = r() * 5; k.a('Y', moved(slab(circle(8 + r() * 1.5, 32), edge(5, 6.9, 0.3, 0.8)), [Math.cos(a) * d, 0, Math.sin(a) * d]), 1);
        } },
        melon: { name: 'Watermelon', body: DISC, tag: 'f', w: 1.1, make: function (k, r) {
          var R = 22, h = 11 + r() * 4, i;
          k.a('L', slab(circle(R, 56), edge(0, h, 0.8, 0.8))); k.a('W', slab(circle(R - 2, 52), edge(-0.3, h + 0.3, 0.3, 0.3))); k.a('R', slab(circle(R - 3.6, 48), edge(-0.4, h + 0.4, 0.4, 0.4)));
          for (i = 0; i < 9; i++) { var a = i * 2.4, q = R * (0.3 + 0.38 * (i % 3) / 2); k.a('C', ball([Math.cos(a) * q, h + 0.4, Math.sin(a) * q], [1.7, 0.8, 1.2], 10, 6), 1); }
        } },
        orange: { name: 'Orange slice', body: DISC, tag: 'f', w: 1, make: function (k, r) { citrus(k, r, 'O', 'W', 'O', 8); } },
        lime: { name: 'Lime slice', body: DISC, tag: 'f', w: 0.9, make: function (k, r) { citrus(k, r, 'L', 'W', 'L', 8); } },
        grapefruit: { name: 'Grapefruit slice', body: DISC, tag: 'f', w: 0.8, make: function (k, r) { citrus(k, r, 'Y', 'W', 'P', 9); } },
        kiwi: { name: 'Kiwi slice', body: DISC, tag: 'f', w: 1, make: function (k, r) {
          var R = 21, h = 9 + r() * 3, i; k.a('C', slab(circle(R, 52, wave(r, 1)), edge(0, h, 1, 1))); k.a('L', slab(circle(R - 1.8, 48), edge(-0.4, h + 0.4, 0.4, 0.4))); k.a('W', slab(circle(6, 28, wave(r, 1)), edge(-0.45, h + 0.45, 0.3, 0.3)));
          for (i = 0; i < 14; i++) { var a = i / 14 * TAU; k.a('C', ball([Math.cos(a) * 9.4, h + 0.3, Math.sin(a) * 9.4], [1.2, 0.7, 1.2], 8, 6), 1); }
        } },
        pineapple: { name: 'Pineapple ring', body: DISC, tag: 'f', w: 0.9, make: function (k, r) {
          var h = 9 + r() * 3, n = 14; k.a('Y', hoop(function (a) { var o = edge(0, h, 1.2, 1.2), R = 21 + 0.7 * Math.cos(a * n), i = o.map(function (q) { return [2.4 + q[0], q[1]]; }).reverse(); return o.map(function (q) { return [R - q[0], q[1]]; }).concat(i); }, 84));
        } },
        cucumber: { name: 'Cucumber slice', body: DISC, tag: 'fv', w: 0.8, make: function (k, r) {
          var R = 21, h = 9 + r() * 3, i; k.a('L', slab(circle(R, 60, function (a) { return 0.35 * Math.cos(12 * a); }), edge(0, h, 0.8, 0.8))); k.a('W', slab(circle(R - 2, 48), edge(-0.4, h + 0.4, 0.4, 0.4)));
          for (i = 0; i < 9; i++) { var a = i / 9 * TAU; k.a('L', ball([Math.cos(a) * 9, h + 0.3, Math.sin(a) * 9], [1.5, 0.7, 1.5], 10, 6), 1); }
        } },
        avocado: { name: 'Avocado', body: DISC, tag: 'fv', w: 0.9, make: function (k, r) {
          var o = [], i; for (i = 0; i < 48; i++) { var a = i / 48 * TAU, q = 17 + 3 * Math.cos(a) * (Math.cos(a) > 0 ? 1.5 : 0.3); o.push([Math.cos(a) * q, Math.sin(a) * q]); }
          k.a('L', slab(o, [[1.6, 0], [0.8, 2.6], [0.2, 5], [0, 8], [0, 11.6], [0.6, 12.4]])); k.a('Y', slab(inset(o, 1.8), edge(11, 13, 0.4, 0.4))); k.a('C', moved(slab(circle(6.6 + r(), 30), edge(12, 13.9, 0.3, 0.5)), [-2, 0, 0]), 1);
        } },
        macaron: { name: 'Macaron', body: DISC, tag: 's', w: 1.2, make: function (k, r) {
          var R = 17, c = pick(r, ['P', 'L', 'Y', 'O', 'C']);
          function foot(y, p) { k.a(c, slab(circle(R + 0.6, 60, function (a) { return 0.45 * Math.sin(a * 20 + p); }), [[1.1, y], [0, y + 1.3], [0, y + 2], [0.4, y + 2.4]]), 1); }
          k.a(c, slab(circle(R, 48), edge(0, 6, 2.6, 0.3))); foot(4.4, 0); k.a(c === 'C' ? 'P' : 'W', slab(circle(R - 0.2, 40), edge(6, 10, 0.4, 0.4))); foot(9.2, 1); k.a(c, slab(circle(R, 48), edge(10, 16, 0.3, 2.6)));
        } },
        cookie: { name: 'Cookie', body: DISC, tag: 's', w: 1.2, make: function (k, r) {
          var R = 22, h = 8 + r() * 2, i; k.a('G', slab(circle(R, 52, wave(r, 1)), edge(0, h, 1.8, 2.4)));
          for (i = 0; i < 9; i++) { var a = i * 2.4 + r() * 0.4, q = R * 0.74 * Math.sqrt((i + 0.4) / 9); k.a('C', ball([Math.cos(a) * q, h - 0.3, Math.sin(a) * q], [2.6, 1.1, 2.2], 12, 8), 1); }
        } },
        maki: { name: 'Sushi roll', body: DISC, tag: 'v', w: 1.1, make: function (k, r) {
          var R = 16, h = 13 + r() * 3; k.a('C', slab(circle(R, 48), edge(0, h, 0.6, 0.6))); k.a('W', slab(circle(R - 1.6, 44), edge(-0.4, h + 0.4, 0.4, 0.4)));
          var c = [pick(r, ['O', 'P']), 'L', 'Y']; for (var i = 0; i < 3; i++) { var a = i / 3 * TAU + 0.4; k.a(c[i], moved(slab(circle(R * 0.24, 20), edge(-0.45, h + 0.45, 0.3, 0.3)), [Math.cos(a) * R * 0.3, 0, Math.sin(a) * R * 0.3])); }
        } },
        onigiri: { name: 'Rice ball', body: [['c', 0.86]], tag: 'v', w: 0.8, make: function (k, r) {
          var s = 21, h = 13, i, o = []; for (i = 0; i < 60; i++) { var a = i / 60 * TAU, q = s * (0.93 + 0.1 * Math.cos(3 * a)); o.push([Math.cos(a) * q, Math.sin(a) * q]); } k.a('W', slab(o, edge(0, h, 2, 2)));
          k.a('C', moved(slab(rounded([[-6, -8], [7, -8], [7, 8], [-6, 8]], 1, 2, 2), edge(-0.5, h + 0.5, 0.5, 0.5)), [-s * 0.86 + 5.4, 0, 0]));
        } },
        swiss: { name: 'Swiss cheese', body: BLOCK, tag: 'v', w: 0.9, make: function (k, r) {
          var s = 19, h = 12 + r() * 4, i; k.a('Y', slab(square(s, 2), edge(0, h, 1, 1)));
          for (i = 0; i < 6; i++) { var a = i * 2.4 + r(), q = 4 + i * 2, b = 1.8 + r() * 1.8; k.a('O', ball([Math.cos(a) * q, h, Math.sin(a) * q], [b, 0.6, b], 16, 6), 1); }
          for (i = 0; i < 8; i++) { var f = i >> 1, t = (i % 2 ? 1 : -1) * (5 + r() * 6), g = 1.6 + r(), d = f % 2 ? [t, s] : [s, t]; if (f > 1) d = [-d[0], -d[1]]; k.a('O', ball([d[0], h * (0.6 + 0.12 * r()), d[1]], [f % 2 ? g : 0.4, g, f % 2 ? 0.4 : g], 14, 8), 1); }
        } },
        marshmallow: { name: 'Marshmallow', body: DISC, tag: 's', w: 0.8, make: function (k, r) { k.a(pick(r, ['W', 'W', 'P']), slab(circle(20, 48), edge(0, 15 + r() * 4, 2.6, 2.6))); } },
        icesand: { name: 'Ice cream sandwich', body: BLOCK, tag: 's', w: 1, make: function (k, r) {
          var o = square(19, 4), i; k.a('C', slab(o, edge(0, 5, 0.8, 0.8))); k.a(pick(r, ['W', 'P', 'L']), slab(inset(o, 0.4), edge(4.5, 11.5, 0.4, 0.4))); k.a('C', slab(o, edge(11, 16, 0.8, 0.8)));
          for (i = 0; i < 9; i++) k.a('W', ball([-12 + (i % 3) * 12, 16, -12 + (i / 3 | 0) * 12], [1.3, 0.6, 1.3], 10, 6), 1);
        } },
        choco: { name: 'Chocolate bar', body: BLOCK, tag: 's', w: 1, make: function (k, r) {
          var i, c = pick(r, ['C', 'C', 'W']); k.a(c, slab(square(20, 2), edge(0, 8.2, 0.6, 0.6)));
          for (i = 0; i < 9; i++) k.a(c, moved(slab(rounded([[-5.7, -5.7], [5.7, -5.7], [5.7, 5.7], [-5.7, 5.7]], 1, 2, 1), [[0, 5], [0, 8.2], [0.8, 9]]), [-12.8 + (i % 3) * 12.8, 0, -12.8 + (i / 3 | 0) * 12.8]));
        } },
        sandwich: { name: 'Sandwich', body: BLOCK, tag: 'v', w: 1.2, make: function (k, r) {
          var o = square(19, 3), y = 0;
          function bread() { k.a('G', slab(o, edge(y, y + 6, 0.8, 0.8))); k.a('W', slab(inset(o, 1.6), edge(y - 0.3, y + 6.3, 0.3, 0.3))); y += 5.6; }
          bread(); [['L', 2.2, -0.4], [pick(r, ['P', 'C']), 3, 0.2], ['Y', 2.2, -0.3], ['R', 3, 0.5]].forEach(function (q) { k.a(q[0], slab(inset(o, q[2]), edge(y, y + q[1] + 0.5, 0.5, 0.5))); y += q[1]; }); bread();
        } },
        cake: { name: 'Layer cake', body: DISC, tag: 's', w: 1.2, make: function (k, r) {
          var R = 21, c = pick(r, ['P', 'W', 'C']), b = c === 'C' ? 'W' : pick(r, ['G', 'C']), n = 10 + Math.floor(r() * 4), ph = r() * TAU;
          k.a(b, slab(circle(R, 52), edge(0, 7, 0.8, 0.4))); k.a(c, slab(circle(R - 0.5, 48), edge(6.6, 9, 0.4, 0.4))); k.a(b, slab(circle(R, 52), edge(8.6, 15.4, 0.4, 0.4)));
          k.a(c, slab(circle(R + 0.8, 90), edge(12.4, 18, 0.7, 1.6), function (p) { return p[1] > 14 ? p : [p[0], p[1] + 1.4 * Math.sin(Math.atan2(p[2], p[0]) * n + ph), p[2]]; })); scatter(k, r, 18, 18, R * 0.8, [c === 'W' ? 'P' : 'W', 'Y', 'R']);
        } },
        pizza: { name: 'Mini pizza', body: DISC, tag: 'v', w: 1, make: function (k, r) {
          var R = 22, i; k.a('G', slab(circle(R, 56, wave(r, 0.8)), edge(0, 7.6, 1.6, 1.8))); k.a('Y', slab(circle(R - 3.4, 48, wave(r, 1.6)), edge(6.6, 8, 0.3, 0.4)), 1);
          for (i = 0; i < 6; i++) { var a = i / 5 * TAU + r() * 0.3, q = i === 5 ? 0 : 11.5; k.a('R', moved(slab(circle(3.7, 22), edge(7, 8.6, 0.3, 0.4)), [Math.cos(a) * q, 0, Math.sin(a) * q]), 1); }
          for (i = 0; i < 5; i++) { var b = (i + 0.5) / 5 * TAU; k.a('L', ball([Math.cos(b) * 7, 8, Math.sin(b) * 7], [2, 0.6, 1.2], 12, 6), 1); }
        } }
      };
      var KINDS = Object.keys(FOODS);

      // One food, centred on its own middle: { kind, seed, name, shells: [{ c, p }], body, pts, half }. The seed decides size,
      // colours and toppings, so the kind and the seed are all a saved stack needs to store.
      // Whatever its recipe says, a food comes out as wide as a disc of 19.5 to 22.5 mm radius, so nothing sticks out far, and its
      // underside is beveled at about 45 degrees, so its rim prints without supports.
      var itemCache = {};
      function makeItem(kind, seed) {
        var id = kind + ':' + seed;
        if (itemCache[id]) return itemCache[id];
        var F = FOODS[kind], r = rng(seed * 31 + KINDS.indexOf(kind) * 977 + 5), shells = [];
        var k = { a: function (c, p, soft) { shells.push({ c: c, p: p, soft: !!soft }); } };
        F.make(k, r);
        var hard = shells.filter(function (s) { return !s.soft; }), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], q;
        hard.forEach(function (s) { for (var j = 0; j < s.p.length; j++) { q = j % 3; lo[q] = Math.min(lo[q], s.p[j]); hi[q] = Math.max(hi[q], s.p[j]); } });
        var wide = (hi[0] - lo[0] + hi[2] - lo[2]) / 4 * (F.body[0][0] === 'b' ? 1.1 : 1), size = lerp(19.5, 22.5, r()) / wide, up = lerp(0.88, 1.15, r());
        var mid = [(lo[0] + hi[0]) / 2, lo[1], (lo[2] + hi[2]) / 2], tall = (hi[1] - lo[1]) * up, cut = Math.min(2.5, tall * 0.3);
        shells.forEach(function (s) {
          for (var j = 0; j < s.p.length; j += 3) {
            var y = (s.p[j + 1] - mid[1]) * up, f = size * (1 - Math.max(0, cut - Math.max(0, y)) * 0.75 / 21);
            s.p[j] = (s.p[j] - mid[0]) * f; s.p[j + 1] = y - tall / 2; s.p[j + 2] = (s.p[j + 2] - mid[2]) * f;
          }
        });
        var half = [(hi[0] - lo[0]) / 2 * size, tall / 2, (hi[2] - lo[2]) / 2 * size], B = bodyOf(F.body, half, cut);
        face(shells, tall, seed);
        return (itemCache[id] = { kind: kind, seed: seed, name: F.name, shells: shells, body: B.list, pts: B.pts, half: half });
      }
      // A little face on the front (+z) of a food: two eyes, cheeks and a smile, each half sunk into the skin so it stays a low dome.
      // They are soft shells, so neither the physics nor the slope of the next food knows about them. The seed picks the mood.
      function face(shells, tall, seed) {
        var hard = shells.filter(function (s) { return !s.soft; }), u = clamp(tall / 9.5, 0.6, 1.3), mood = seed % 4, y0 = 0.02 * tall;
        function skinAt(x, y) { // the front of the food at x, y: { z, c }
          var best = { z: -1e9, c: 'G' };
          hard.forEach(function (s) {
            var p = s.p; for (var i = 0; i < p.length; i += 9) {
              var ax = p[i], ay = p[i + 1], bx = p[i + 3], by = p[i + 4], cx = p[i + 6], cy = p[i + 7], d = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay); if (Math.abs(d) < 1e-9) continue;
              var v = ((x - ax) * (cy - ay) - (cx - ax) * (y - ay)) / d, w = ((bx - ax) * (y - ay) - (x - ax) * (by - ay)) / d; if (v < -1e-6 || w < -1e-6 || v + w > 1 + 1e-6) continue;
              var z = p[i + 2] * (1 - v - w) + p[i + 5] * v + p[i + 8] * w; if (z > best.z) best = { z: z, c: s.c };
            }
          });
          return best;
        }
        function dome(c, x, y, rx, ry, out) { var q = skinAt(x, y); if (q.z < 5) return; shells.push({ c: c, soft: true, p: ball([x, y, q.z - 0.5], [rx, ry, 0.5 + out], 18, 10) }); }
        function line(c, pts, r) { var o = pts.map(function (p) { var q = skinAt(p[0], p[1]); return [p[0], p[1], q.z + 0.05, r]; }); if (o.every(function (p) { return p[2] > 5; })) shells.push({ c: c, soft: true, p: tube(o, 8) }); }
        var skinC = skinAt(4.2 * u, y0).c, ink = skinC === 'C' ? 'W' : 'C', blush = skinC === 'P' || skinC === 'R' || skinC === 'O' ? 'R' : 'P', glint = ink === 'W' ? 'C' : 'W';
        if (skinC === 'R') blush = 'P';
        [-1, 1].forEach(function (s) {
          var x = s * 4.7 * u, y = y0 + 0.9 * u;
          if (mood === 1 || (mood === 2 && s > 0)) line(ink, [-1, -0.5, 0, 0.5, 1].map(function (t) { return [x + t * 1.2 * u, y + (0.9 - t * t * 1.3) * u]; }), 0.42 * u + 0.1); // smiling or winking
          else { dome(ink, x, y, 1.45 * u, 1.9 * u, 0.55); dome(glint, x - 0.4 * u, y + 0.75 * u, 0.6 * u, 0.6 * u, 0.85); }
          dome(blush, s * 7.5 * u, y - 1.7 * u, 1.35 * u, 0.9 * u, 0.4);
        });
        if (mood === 3) dome(ink, 0, y0 - 1 * u, 0.95 * u, 1.05 * u, 0.5); else line(ink, [-1, -0.5, 0, 0.5, 1].map(function (t) { return [t * 1.4 * u, y0 + (-0.9 + t * t * 1.1) * u]; }), 0.38 * u + 0.1);
      }
      // Physics shape: a foot as narrow as the beveled underside and the food above it, both SINK inside the surface, so foods
      // press into each other just enough to print as one piece. Convex hulls are avoided on purpose: Rapier's flat hulls creep and
      // jitter when stacked, its cylinders and boxes rest dead still.
      //   ['c', r] upright cylinder or ['b', x, z] box, as fractions of the half size. Result: { t, c, s } in millimetres.
      function bodyOf(def, h, cut) {
        var list = [], pts = [], d = def[0], w = d[0] === 'c' ? [d[1] * Math.min(h[0], h[2])] : [d[1] * h[0], d[2] * h[2]], f = 1 - cut * 0.75 / 21;
        [[-h[1] + SINK, -h[1] + cut, f], [-h[1] + cut, h[1] - SINK, 1]].forEach(function (y) {
          var c = [0, (y[0] + y[1]) / 2, 0], t = Math.max(0.4, (y[1] - y[0]) / 2), i, a, s = w.map(function (v) { return v * y[2] - SINK; });
          s = d[0] === 'c' ? [s[0], t] : [s[0], t, s[1]]; list.push({ t: d[0], c: c, s: s });
          if (d[0] === 'b') for (i = 0; i < 8; i++) pts.push([(i & 1 ? 1 : -1) * s[0], c[1] + (i & 2 ? 1 : -1) * t, (i & 4 ? 1 : -1) * s[2]]);
          else for (i = 0; i < 24; i++) { a = (i >> 1) / 12 * TAU; pts.push([Math.cos(a) * s[0], c[1] + (i & 1 ? t : -t), Math.sin(a) * s[0]]); }
        });
        return { list: list, pts: pts };
      }
      function rot(q, p) { // rotate p by the quaternion q = [x, y, z, w]
        var x = q[0], y = q[1], z = q[2], w = q[3], tx = 2 * (y * p[2] - z * p[1]), ty = 2 * (z * p[0] - x * p[2]), tz = 2 * (x * p[1] - y * p[0]);
        return [p[0] + w * tx + y * tz - z * ty, p[1] + w * ty + z * tx - x * tz, p[2] + w * tz + x * ty - y * tx];
      }
