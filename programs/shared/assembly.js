/* Additional Materials and Assembly: the collapsible section on the Print tab with numbered step cards, and the animation that a
   card plays in the 3D view. What each generator needs is listed in assembly-steps.js. Loaded by generator-core.js the first time the
   Print tab opens (global MMAssembly). See docs/assembly-steps.md. */
(function () {
  'use strict';

  var MOVE = 1.5, TURN = 0.6, REST = 1.2; // seconds: one part flying in, turning the model over, the pause before the step repeats
  var calm = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(u) { u = clamp(u); return u * u * (3 - 2 * u); }
  function matcher(sel) {
    if (typeof sel === 'function') return sel;
    if (sel instanceof RegExp) return function (n) { return sel.test(n); };
    return function (n) { return n === sel; };
  }

  // ctx: { T, el, accordion, scene, camera, controls, container, host, params, cfg, page, model(), plate(), material, onPlay(on), wake() }
  function create(ctx) {
    var T = ctx.T, el = ctx.el, V = function (a) { return new T.Vector3(a[0], a[1], a[2]); };
    var guide = null, shape = '', section = null, body = null, wasOpen = false, cards = [], bar = null, barText = null;
    var active = -1, rig = null, clock = 0, last = 0, cam = null, solids = null, entries = null;

    // ---------------------------------------------------------------- looking at the model
    // guide.split = { meshName: axis }: a mesh that is really two loose parts is shown as name.0 and name.1, cut through its middle (axis 0 x, 1 y, 2 z).
    var halves = new WeakMap();
    function half(g, axis, side) {
      var src = g.index ? g.toNonIndexed() : g, names = Object.keys(src.attributes), out = {}, p = src.attributes.position, mid, i;
      if (!g.boundingBox) g.computeBoundingBox();
      mid = g.boundingBox.getCenter(new T.Vector3()).toArray()[axis];
      names.forEach(function (n) { out[n] = []; });
      function put(a, b, t) { names.forEach(function (n) { var at = src.attributes[n]; for (var k = 0; k < at.itemSize; k++) { var u = at.array[a * at.itemSize + k]; out[n].push(u + (at.array[b * at.itemSize + k] - u) * t); } }); }
      for (i = 0; i < p.count; i += 3) {
        var d = [0, 1, 2].map(function (k) { return (p.array[(i + k) * 3 + axis] - mid) * side; }), poly = [];
        for (var k = 0; k < 3; k++) {
          var m = (k + 1) % 3;
          if (d[k] >= 0) poly.push([i + k, i + k, 0]);
          if ((d[k] >= 0) !== (d[m] >= 0)) poly.push([i + k, i + m, d[k] / (d[k] - d[m])]);
        }
        for (k = 2; k < poly.length; k++) [poly[0], poly[k - 1], poly[k]].forEach(function (q) { put(q[0], q[1], q[2]); });
      }
      var geo = new T.BufferGeometry();
      names.forEach(function (n) { var at = src.attributes[n]; geo.setAttribute(n, new T.BufferAttribute(new Float32Array(out[n]), at.itemSize)); });
      return geo;
    }
    function look() {
      var cut = (guide && guide.split) || {};
      entries = [];
      ctx.model().forEach(function (e) {
        if (cut[e.name] === undefined) { entries.push(e); return; }
        var two = halves.get(e.geometry);
        if (!two) { two = [half(e.geometry, cut[e.name], -1), half(e.geometry, cut[e.name], 1)]; halves.set(e.geometry, two); }
        two.forEach(function (g, i) { entries.push({ name: e.name + '.' + i, bone: e.bone, geometry: g, open: true, positions: g.attributes.position.array }); });
      });
    }
    function boundsOf(e) { if (!e.geometry.boundingBox) e.geometry.computeBoundingBox(); return e.geometry.boundingBox; }
    function boxOf(sel) {
      var f = sel ? matcher(sel) : null, b = new T.Box3();
      entries.forEach(function (e) {
        if (f && !f(e.name, e)) return;
        b.union(boundsOf(e));
      });
      var c = b.isEmpty() ? new T.Vector3() : b.getCenter(new T.Vector3()), s = b.isEmpty() ? new T.Vector3() : b.getSize(new T.Vector3());
      return { empty: b.isEmpty(), min: b.min.toArray(), max: b.max.toArray(), c: c.toArray(), size: s.toArray() };
    }

    // Looks at the model along one axis and finds the closed-in openings: through holes, and pockets in the flat face you look at.
    // from: 'under', 'top', 'front' or 'back'. through: only see-through ones. Returns [{ at, r, w, h, depth }], biggest first.
    var AX = { under: [0, 2, 1, 1], top: [0, 2, 1, -1], back: [0, 1, 2, 1], front: [0, 1, 2, -1] };
    function openings(from, sel, through) {
      var A = AX[from], f = sel ? matcher(sel) : null, B = boxOf(sel), u0 = B.min[A[0]], v0 = B.min[A[1]];
      if (B.empty) return [];
      var c = Math.max(0.3, Math.max(B.size[A[0]], B.size[A[1]]) / 420), nu = Math.ceil(B.size[A[0]] / c) + 3, nv = Math.ceil(B.size[A[1]] / c) + 3;
      var far = 1e6, d = new Float32Array(nu * nv).fill(far), face = A[3] > 0 ? B.min[A[2]] : B.max[A[2]];
      entries.forEach(function (e) {
        if (f && !f(e.name, e)) return;
        var p = e.geometry.attributes.position.array, ix = e.geometry.index ? e.geometry.index.array : null, n = ix ? ix.length : p.length / 3;
        for (var t = 0; t < n; t += 3) {
          var a = (ix ? ix[t] : t) * 3, b = (ix ? ix[t + 1] : t + 1) * 3, g = (ix ? ix[t + 2] : t + 2) * 3;
          var ax = (p[a + A[0]] - u0) / c + 1, ay = (p[a + A[1]] - v0) / c + 1, bx = (p[b + A[0]] - u0) / c + 1, by = (p[b + A[1]] - v0) / c + 1, gx = (p[g + A[0]] - u0) / c + 1, gy = (p[g + A[1]] - v0) / c + 1;
          var det = (bx - ax) * (gy - ay) - (gx - ax) * (by - ay);
          if (Math.abs(det) < 1e-9) continue;
          var x1 = Math.min(nu - 1, Math.floor(Math.max(ax, bx, gx))), y0 = Math.max(0, Math.ceil(Math.min(ay, by, gy))), y1 = Math.min(nv - 1, Math.floor(Math.max(ay, by, gy)));
          for (var x = Math.max(0, Math.ceil(Math.min(ax, bx, gx))); x <= x1; x++) for (var y = y0; y <= y1; y++) {
            var k1 = ((x - ax) * (gy - ay) - (gx - ax) * (y - ay)) / det, k2 = ((bx - ax) * (y - ay) - (x - ax) * (by - ay)) / det;
            if (k1 < -1e-6 || k2 < -1e-6 || k1 + k2 > 1 + 1e-6) continue;
            var w = (p[a + A[2]] * (1 - k1 - k2) + p[b + A[2]] * k1 + p[g + A[2]] * k2 - face) * A[3], q = x * nv + y;
            if (w < d[q]) d[q] = w;
          }
        }
      });
      var seen = new Uint8Array(nu * nv), out = [], open = function (q) { return through ? d[q] === far : d[q] > 0.35; };
      for (var s = 0; s < d.length; s++) {
        if (seen[s] || !open(s)) continue;
        var todo = [s], count = 0, su = 0, sv = 0, outside = false, lo = [1e9, 1e9], hi = [-1, -1], deep = [];
        seen[s] = 1;
        while (todo.length) {
          var q = todo.pop(), i = Math.floor(q / nv), j = q % nv;
          count++; su += i; sv += j;
          lo[0] = Math.min(lo[0], i); lo[1] = Math.min(lo[1], j); hi[0] = Math.max(hi[0], i); hi[1] = Math.max(hi[1], j);
          if (d[q] < far) deep.push(d[q]);
          if (!i || !j || i === nu - 1 || j === nv - 1) { outside = true; }
          if (i && !seen[q - nv] && open(q - nv)) { seen[q - nv] = 1; todo.push(q - nv); }
          if (i < nu - 1 && !seen[q + nv] && open(q + nv)) { seen[q + nv] = 1; todo.push(q + nv); }
          if (j && !seen[q - 1] && open(q - 1)) { seen[q - 1] = 1; todo.push(q - 1); }
          if (j < nv - 1 && !seen[q + 1] && open(q + 1)) { seen[q + 1] = 1; todo.push(q + 1); }
        }
        if (outside || count * c * c < 1.2) continue;
        var at = [0, 0, 0];
        at[A[0]] = u0 + (su / count - 1) * c; at[A[1]] = v0 + (sv / count - 1) * c; at[A[2]] = through ? B.c[A[2]] : face;
        deep.sort(function (m, o) { return m - o; });
        out.push({ at: at, r: Math.sqrt(count * c * c / Math.PI), w: (hi[0] - lo[0] + 1) * c, h: (hi[1] - lo[1] + 1) * c, depth: deep.length > count * 0.5 ? deep[deep.length >> 1] : B.size[A[2]] });
      }
      return out.sort(function (m, o) { return o.r - m.r; });
    }

    // What a step's functions get: sizes and places of the model on screen, in mm, Y up.
    function helper() {
      var kept = {};
      return {
        p: ctx.params, cfg: ctx.cfg, box: boxOf,
        openings: function (from, sel, through) { var k = [from, sel, through].join('|'); return kept[k] || (kept[k] = openings(from, sel, through)); },
        has: function (sel) { return !boxOf(sel).empty; },
        above: function (y) { return function (n, e) { return boundsOf(e).min.y >= y; }; },       // parts whose foot is higher than y
        top: function (e) { return boundsOf(e).max.y; },
        sizeOf: function (e) { return boundsOf(e).getSize(new T.Vector3()).toArray(); },
        each: function (sel) { return entries.filter(function (e) { return matcher(sel)(e.name, e); }).map(function (e) { var b = boundsOf(e); return { min: b.min.toArray(), max: b.max.toArray(), c: b.getCenter(new T.Vector3()).toArray() }; }); },
        height: function (sel, x, z, r) { // the highest corner within r of a spot, or the surface right there
          var best = -1e9, f = matcher(sel);
          entries.forEach(function (e) { if (!f(e.name, e)) return; var p = e.geometry.attributes.position.array; for (var i = 0; i < p.length; i += 3) if (p[i + 1] > best && Math.hypot(p[i] - x, p[i + 2] - z) < r) best = p[i + 1]; });
          if (best > -1e8) return best;
          entries.forEach(function (e) {
            if (!f(e.name, e)) return;
            var p = e.geometry.attributes.position.array, ix = e.geometry.index ? e.geometry.index.array : null, n = ix ? ix.length : p.length / 3;
            for (var t = 0; t < n; t += 3) {
              var a = (ix ? ix[t] : t) * 3, b = (ix ? ix[t + 1] : t + 1) * 3, c = (ix ? ix[t + 2] : t + 2) * 3;
              var d = (p[b] - p[a]) * (p[c + 2] - p[a + 2]) - (p[c] - p[a]) * (p[b + 2] - p[a + 2]);
              if (Math.abs(d) < 1e-9) continue;
              var u = ((x - p[a]) * (p[c + 2] - p[a + 2]) - (p[c] - p[a]) * (z - p[a + 2])) / d, v = ((p[b] - p[a]) * (z - p[a + 2]) - (x - p[a]) * (p[b + 2] - p[a + 2])) / d;
              if (u >= 0 && v >= 0 && u + v <= 1) best = Math.max(best, p[a + 1] + u * (p[b + 1] - p[a + 1]) + v * (p[c + 1] - p[a + 1]));
            }
          });
          return best;
        },
        // Where a spot on the print plate ends up in the finished model: spot(name) -> { box (on the plate), at([x, y, z]), dir([x, y, z]) }
        spot: function (name) {
          var e = entries.filter(function (o) { return o.name === name; })[0], q = e && plateTurn([e]), b = (ctx.plate() || []).filter(function (o) { return o.name === name; })[0];
          if (!q) return null;
          var back = q.clone().conjugate(), a = e.positions, p = b.positions, box = new T.Box3(), v = new T.Vector3();
          for (var i = 0; i < p.length; i += 3) box.expandByPoint(v.set(p[i], p[i + 1], p[i + 2]));
          return {
            box: { min: box.min.toArray(), max: box.max.toArray(), c: box.getCenter(new T.Vector3()).toArray() },
            at: function (w) { return new T.Vector3(w[0] - p[0], w[1] - p[1], w[2] - p[2]).applyQuaternion(back).add(v.set(a[0], a[1], a[2])).toArray(); },
            dir: function (w) { return V(w).applyQuaternion(back).toArray(); }
          };
        },
        // Pages that print one piece at a time tag their meshes with it. pieces() -> [{ name, own(name, entry), min }], lowest first
        pieces: function () {
          var plate = ctx.plate() || [], seen = {}, count = {}, out = [];
          entries.forEach(function (e) {
            var n = count[e.name] = (count[e.name] || 0) + 1, o = plate.filter(function (q) { return q.name === e.name; })[n - 1], k = (o && o.piece) || '';
            if (!seen[k]) { seen[k] = { name: k, list: [], min: 1e9 }; seen[k].own = function (m, x) { return seen[k].list.indexOf(x) >= 0; }; out.push(seen[k]); }
            seen[k].list.push(e); seen[k].min = Math.min(seen[k].min, boundsOf(e).min.y);
          });
          return out.sort(function (a, b) { return a.min - b.min; });
        }
      };
    }

    // The turn that takes a part from its place on the print plate to its place in the finished model, worked out from its triangles.
    function plateTurn(group) {
      var plate = ctx.plate();
      if (!plate) return null;
      var e = group[0], nth = entries.filter(function (o) { return o.name === e.name; }).indexOf(e);
      var q = plate.filter(function (o) { return o.name === e.name; })[nth], a = e.positions, b = q && q.positions;
      if (!b || a.length !== b.length) return null;
      var far = 0, i, best = 0, far2 = 0, A = [a[0], a[1], a[2]];
      for (i = 3; i < a.length; i += 3) { var d = Math.hypot(a[i] - A[0], a[i + 1] - A[1], a[i + 2] - A[2]); if (d > best) { best = d; far = i; } }
      var u = new T.Vector3(a[far] - A[0], a[far + 1] - A[1], a[far + 2] - A[2]), w = new T.Vector3();
      for (best = 0, i = 3; i < a.length; i += 3) { w.set(a[i] - A[0], a[i + 1] - A[1], a[i + 2] - A[2]).cross(u); if (w.lengthSq() > best) { best = w.lengthSq(); far2 = i; } }
      function frame(p) {
        var x = new T.Vector3(p[far] - p[0], p[far + 1] - p[1], p[far + 2] - p[2]), y = new T.Vector3(p[far2] - p[0], p[far2 + 1] - p[1], p[far2 + 2] - p[2]);
        var z = x.clone().cross(y).normalize(); x.normalize(); y.crossVectors(z, x);
        return new T.Matrix4().makeBasis(x, y, z);
      }
      if (!best) return null;
      var turn = frame(b).multiply(frame(a).transpose()), v = new T.Vector3(); // finished -> plate
      for (i = 3; i < a.length; i += Math.max(3, Math.floor(a.length / 30) * 3)) {
        v.set(a[i] - A[0], a[i + 1] - A[1], a[i + 2] - A[2]).applyMatrix4(turn);
        if (Math.hypot(v.x - b[i] + b[0], v.y - b[i + 1] + b[1], v.z - b[i + 2] + b[2]) > 0.2) return null;
      }
      return new T.Quaternion().setFromRotationMatrix(turn);
    }

    // ---------------------------------------------------------------- things that are not printed
    function mat(color, o) { return new T.MeshStandardMaterial(Object.assign({ color: color, roughness: 0.55, metalness: 0 }, o)); }
    var STEEL = '#aab4c2';
    function steel() { return mat(STEEL, { metalness: 0.75, roughness: 0.32, envMap: ctx.material.envMap }); }
    var PROPS = {
      magnet: function (o, add) { add(new T.CylinderGeometry(o.r, o.r, o.h || 2, 36), steel(), [0, (o.h || 2) / 2, 0]); },
      coin: function (o, add) { add(new T.CylinderGeometry(o.r, o.r, o.h || 2, 36), mat(o.color || '#d9a441', { metalness: 0.6, roughness: 0.35 }), [0, (o.h || 2) / 2, 0]); },
      ball: function (o, add) { add(new T.SphereGeometry(o.r, 28, 20), mat(o.color || '#5ab0ff', { roughness: 0.15 }), [0, o.r, 0]); },
      box: function (o, add) { add(new T.BoxGeometry(o.w, o.h, o.d), mat(o.color || '#d8dee9', { transparent: !!o.clear, opacity: o.clear || 1, depthWrite: !o.clear }), [0, o.h / 2, 0]); },
      can: function (o, add) { add(new T.CylinderGeometry(o.r2 || o.r, o.r, o.h, 40), mat(o.color || '#d8dee9', { transparent: !!o.clear, opacity: o.clear || 1, depthWrite: !o.clear }), [0, o.h / 2, 0]); },
      cone: function (o, add) { add(new T.ConeGeometry(o.r, o.h, 32), mat(o.color || '#2f7d4a'), [0, o.h / 2, 0]); },
      screw: function (o, add) { // its tip points down; the origin is under the head
        var r = o.r || 2, L = o.len || 20;
        add(new T.CylinderGeometry(r * 1.9, r * 1.1, r * 1.1, 24), steel(), [0, r * 0.55, 0]);
        add(new T.BoxGeometry(r * 2.4, r * 0.3, r * 0.5), mat('#3b4350'), [0, r * 1.05, 0]);
        add(new T.CylinderGeometry(r, r * 0.85, L, 16), steel(), [0, -L / 2, 0]);
        add(new T.ConeGeometry(r * 0.85, r * 2, 16), steel(), [0, -L - r, 0], [180, 0, 0]);
        for (var y = 2; y < L; y += r * 0.9) add(new T.TorusGeometry(r, r * 0.16, 6, 18), steel(), [0, -y, 0], [80, 0, 0]);
      },
      battery: function (o, add) {
        add(new T.CylinderGeometry(o.r, o.r, o.len * 0.72, 32), mat('#22304a', { roughness: 0.4 }), [0, o.len * 0.36, 0]);
        add(new T.CylinderGeometry(o.r, o.r, o.len * 0.24, 32), mat('#d9893a', { metalness: 0.5, roughness: 0.35 }), [0, o.len * 0.84, 0]);
        add(new T.CylinderGeometry(o.r * 0.38, o.r * 0.38, o.len * 0.04, 20), steel(), [0, o.len * 0.98, 0]);
      },
      led: function (o, add) { // a battery tea light: white puck with a warm plastic flame
        var h = o.h || o.r * 0.85;
        add(new T.CylinderGeometry(o.r, o.r, h, 40), mat('#f4f6fa', { roughness: 0.4 }), [0, h / 2, 0]);
        add(new T.SphereGeometry(o.r * 0.3, 20, 16), mat('#ffd27a', { emissive: '#ffab2e', emissiveIntensity: 1.2 }), [0, h + o.r * 0.32, 0], null, [1, 1.7, 1]);
      },
      switch: function (o, add) { // MX style keyboard switch, origin at its plate
        add(new T.BoxGeometry(14, 5, 14), mat('#2b3140'), [0, -2.5, 0]);
        add(new T.BoxGeometry(15.6, 1, 15.6), mat('#3a4254'), [0, 0.5, 0]);
        add(new T.CylinderGeometry(7.4, 9.6, 5.6, 4), mat('#4a5368'), [0, 3.8, 0], [0, 45, 0]);
        add(new T.BoxGeometry(4, 3.6, 1.2), mat('#e2574c'), [0, 8.4, 0]);
        add(new T.BoxGeometry(1.2, 3.6, 4), mat('#e2574c'), [0, 8.4, 0]);
        [-3, 3].forEach(function (x) { add(new T.BoxGeometry(1.4, 3.4, 0.3), mat('#d9a441', { metalness: 0.6 }), [x, -6.6, 0]); });
      },
      bearing: function (o, add) {
        var R = o.r || 11, h = o.h || 7;
        function ring(a, b, c) { var s = new T.Shape(); s.absarc(0, 0, b, 0, 6.2832); var i = new T.Path(); i.absarc(0, 0, a, 0, 6.2832, true); s.holes.push(i); add(new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 32 }), c, [0, h, 0], [90, 0, 0]); }
        ring(R * 0.82, R, steel()); ring(R * 0.36, R * 0.56, steel()); ring(R * 0.56, R * 0.82, mat('#39424f'));
      },
      ring: function (o, add) { add(new T.TorusGeometry(o.r, o.t || 0.8, 12, 48), steel(), [0, 0, 0]); add(new T.TorusGeometry(o.r, o.t || 0.8, 12, 48, 5), steel(), [0, 0, (o.t || 0.8) * 1.5]); },
      pin: function (o, add) { add(new T.BoxGeometry(o.len, 1, 5), steel(), [0, 0.5, 0]); add(new T.CylinderGeometry(0.4, 0.4, o.len * 0.86, 8), steel(), [0, 3, 0], [0, 0, 90]); [-1, 1].forEach(function (s) { add(new T.BoxGeometry(2.4, 3.2, 3.4), steel(), [s * o.len * 0.43, 2, 0]); }); },
      die: function (o, add) { var s = o.r, m = mat(o.color || '#ff5d73', { roughness: 0.25 }); add(new T.IcosahedronGeometry(s, 0), m, [0, s * 0.8, 0]); m.flatShading = true; },
      candle: function (o, add) { add(new T.CylinderGeometry(o.r, o.r, o.h, 28), mat(o.color || '#f6efe0'), [0, o.h / 2, 0]); add(new T.CylinderGeometry(0.4, 0.4, 5, 8), mat('#333'), [0, o.h + 2.5, 0]); },
      cloth: function (o, add) { for (var i = 0; i < 5; i++) add(new T.BoxGeometry(o.w, 0.5, o.d / 5.5), mat(o.color || '#8fd3ff'), [0, i % 2 * 0.6 + 0.3, (i - 2) * o.d / 5]); },
      taper: function (o, add) { add(new T.CylinderGeometry(o.r, o.r, o.h, 28), mat('#f6efe0'), [0, o.h / 2, 0]); add(new T.SphereGeometry(o.r * 0.55, 16, 14), mat('#ffd27a', { emissive: '#ffab2e', emissiveIntensity: 1.2 }), [0, o.h + o.r * 0.8, 0], null, [1, 1.8, 1]); }, // battery candle
      band: function (o, add) { // a strip bent into a ring, with little pictures
        add(new T.CylinderGeometry(o.r, o.r, o.h, 60, 1, true), mat(o.color || '#fff4e2', { side: T.DoubleSide }), [0, o.h / 2, 0]);
        for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6; add(new T.SphereGeometry(o.h * 0.2, 14, 10), mat('#e23b3b'), [Math.cos(a) * o.r * 0.96, o.h * (0.35 + 0.3 * Math.abs(Math.sin(i * 0.52))), Math.sin(a) * o.r * 0.96]); }
      },
      track: function (o, add) { // one straight piece of racetrack with its puzzle tab, along x
        var L = o.w, D = o.d;
        add(new T.BoxGeometry(L, 4, D), mat('#3b4460'), [0, 2, 0]); add(new T.CylinderGeometry(D * 0.11, D * 0.11, 3, 28), mat('#3b4460'), [L / 2 + D * 0.12, 2, 0]);
        [-1, 1].forEach(function (s) { add(new T.BoxGeometry(L, 7, 4), mat(o.color || '#ff6b2c'), [0, 6, s * (D / 2 - 2)]); add(new T.BoxGeometry(L * 0.9, 0.6, 2), mat('#fff4e2'), [0, 4.2, s * D * 0.1]); });
      },
      photo: function (o, add) {
        add(new T.BoxGeometry(o.w, o.h, 0.6), mat('#ffffff'), [0, 0, 0]);
        add(new T.BoxGeometry(o.w * 0.94, o.h * 0.5, 0.2), mat('#7cc4ff'), [0, o.h * 0.22, 0.35]); add(new T.BoxGeometry(o.w * 0.94, o.h * 0.44, 0.2), mat('#5fae6b'), [0, -o.h * 0.25, 0.35]);
        add(new T.CylinderGeometry(o.w * 0.12, o.w * 0.12, 0.3, 28), mat('#ffd84d'), [o.w * 0.22, o.h * 0.26, 0.4], [90, 0, 0]);
      },
      cards: function (o, add) { for (var i = 0; i < 6; i++) add(new T.BoxGeometry(o.w, o.h, o.d / 6 * 0.9), mat(i % 2 ? '#f4f6fa' : '#c93c4b'), [0, o.h / 2, (i - 2.5) * o.d / 6]); },
      sweets: function (o, add) { ['#ff5d73', '#ffd84d', '#5fd08a', '#7cc4ff', '#c79bff', '#ff9d4d', '#ff5d73'].forEach(function (c, i) { add(new T.SphereGeometry(o.r * 0.34, 16, 12), mat(c, { roughness: 0.2 }), [Math.cos(i * 1.05) * o.r * (i ? 0.6 : 0), o.r * 0.34 + (i % 2) * o.r * 0.25, Math.sin(i * 1.05) * o.r * (i ? 0.6 : 0)]); }); },
      plant: function (o, add) { for (var i = 0; i < 7; i++) { var a = i * 0.9; add(new T.SphereGeometry(o.r * 0.5, 14, 10), mat(i % 2 ? '#3f9a56' : '#58b96c'), [Math.cos(a) * o.r * 0.55, o.r * (0.9 + (i % 3) * 0.32), Math.sin(a) * o.r * 0.55], [0, i * 50, 35], [1.3, 0.28, 0.65]); } add(new T.CylinderGeometry(o.r * 0.08, o.r * 0.1, o.r * 1.2, 10), mat('#3d7a48'), [0, o.r * 0.6, 0]); },
      bowl: function (o, add) { var w = o.r * 0.06, h = o.h; add(new T.LatheGeometry([[o.r2, 0], [o.r1, h - 1], [o.r, h - 1], [o.r, h], [o.r1 - w, h], [o.r2 - w, w], [0, w]].map(function (q) { return new T.Vector2(Math.max(0, q[0]), q[1]); }), 56), mat('#c3ccd8', { metalness: 0.7, roughness: 0.3, envMap: ctx.material.envMap, side: T.DoubleSide }), [0, 0, 0]); },
      headphones: function (o, add) { var r = o.r; add(new T.TorusGeometry(r, 5, 14, 40, Math.PI), mat('#2b3140'), [0, -r, 0]); [-1, 1].forEach(function (s) { add(new T.CylinderGeometry(r * 0.45, r * 0.45, 18, 28), mat('#3a4254'), [s * r * 0.92, -r * 1.25, 0], [0, 0, 90]); }); },
      controller: function (o, add) { var w = o.w || 150; add(new T.SphereGeometry(w / 2, 32, 20), mat('#e6eaf1'), [0, 0, 0], null, [1, 0.42, 0.25]); [-1, 1].forEach(function (s) { add(new T.SphereGeometry(w * 0.2, 20, 16), mat('#e6eaf1'), [s * w * 0.36, -w * 0.18, 0], [0, 0, s * 20], [0.8, 1.6, 0.8]); add(new T.CylinderGeometry(w * 0.06, w * 0.06, w * 0.08, 20), mat('#2b3140'), [s * w * 0.16, -w * 0.05, w * 0.12], [90, 0, 0]); }); },
      slab: function (o, add) { // a wall, a desk or the skin of a shoe: a see-through sheet standing upright, holes: [[x, y, r]]
        var s = new T.Shape(); s.moveTo(-o.w / 2, -o.h / 2); s.lineTo(o.w / 2, -o.h / 2); s.lineTo(o.w / 2, o.h / 2); s.lineTo(-o.w / 2, o.h / 2); s.lineTo(-o.w / 2, -o.h / 2);
        (o.holes || []).forEach(function (q) { var c = new T.Path(); c.absarc(q[0], q[1], q[2], 0, 6.2832, true); s.holes.push(c); });
        add(new T.ExtrudeGeometry(s, { depth: o.t, bevelEnabled: false, curveSegments: 24 }), mat(o.color || '#8fa3bf', { transparent: true, opacity: o.clear || 0.55, side: T.DoubleSide, depthWrite: false }), [0, 0, -o.t / 2]);
      },
      glue: function (o, add) { o.dots.forEach(function (q) { add(new T.SphereGeometry(o.r || 1.6, 16, 12), mat('#eaf6ff', { transparent: true, opacity: 0.9, roughness: 0.1 }), q); }); },
      cord: function (o, add) {
        var curve = new T.CatmullRomCurve3(o.pts.map(V), !!o.closed, 'centripetal');
        add(new T.TubeGeometry(curve, Math.max(40, o.pts.length * 14), o.r || 0.9, 8, !!o.closed), mat(o.color || '#ff6f91'), [0, 0, 0]);
      }
    };

    function makeProp(o) {
      var g = new T.Group(), inner = new T.Group();
      PROPS[o.kind](o, function (geo, m, at, rot, scale) {
        var mesh = new T.Mesh(geo, m);
        mesh.position.set(at[0], at[1], at[2]);
        if (rot) mesh.rotation.set(rot[0] * Math.PI / 180, rot[1] * Math.PI / 180, rot[2] * Math.PI / 180);
        if (scale) mesh.scale.set(scale[0], scale[1], scale[2]);
        mesh.castShadow = !m.transparent;
        inner.add(mesh);
      });
      g.add(inner);
      if (o.dir) g.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), V(o.dir).normalize());
      if (o.rot) g.quaternion.setFromEuler(new T.Euler(o.rot[0] * Math.PI / 180, o.rot[1] * Math.PI / 180, o.rot[2] * Math.PI / 180));
      return g;
    }

    // ---------------------------------------------------------------- one step on stage
    // Items: { node, seat (vector), from (vector), spin (turns), how: 'in' | 'out' | 'grow' | 'draw' | 'rock', delay, q (rest turn), q0 (turn it arrives with) }
    function listOf(x, h) { var v = typeof x === 'function' ? x(h) : x; return v ? (Array.isArray(v) ? v : [v]) : []; }

    var twoSided = null;
    function openMaterial() { if (!twoSided) { twoSided = ctx.material.clone(); twoSided.side = T.DoubleSide; } return twoSided; }
    function groupNode(list) {
      var b = new T.Box3(), g = new T.Group(), c;
      list.forEach(function (e) { if (!e.geometry.boundingBox) e.geometry.computeBoundingBox(); b.union(e.geometry.boundingBox); });
      c = b.getCenter(new T.Vector3());
      list.forEach(function (e) { var m = new T.Mesh(e.geometry, e.open ? openMaterial() : ctx.material); m.position.copy(c).negate(); m.castShadow = m.receiveShadow = true; m.userData.shared = true; g.add(m); });
      g.position.copy(c);
      return { node: g, box: b, c: c };
    }

    function buildRig(k) {
      dropRig();
      look();
      var h = helper(), steps = guide.steps, root = new T.Group(), spin = new T.Group(), items = [], taken = new Set(), later = new Set(), gone = [];
      root.add(spin);
      var redo = listOf(steps[k].put, h).filter(function (d) { return d.again !== undefined; }); // parts this step puts in once more, in the pose an earlier step gave them
      var leaving = listOf(steps[k].out, h).map(function (d) { return matcher(d.m); });
      steps.forEach(function (s, i) {
        if (steps[k].only && i < k) return;
        var puts = listOf(s.put, h).map(function (d) { return d instanceof RegExp || typeof d === 'string' ? { m: d } : d; });
        puts.forEach(function (d, n) {
          var f = matcher(d.m), list = entries.filter(function (e, at) { return !taken.has(e) && f(e.name, e, at) && !(i < k && leaving.some(function (g) { return g(e.name, e); })); });
          if (!list.length || (i > k && d.again >= k)) return; // (again: in place until step number `again` takes it out)
          list.forEach(function (e) { taken.add(e); if (i > k) later.add(e); });
          if (i > k) return;
          var once = i < k && redo.filter(function (q) { return matcher(q.m)(list[0].name, list[0], 0); })[0];
          var G = groupNode(list), size = G.box.getSize(new T.Vector3());
          if (d.rot) G.node.quaternion.setFromEuler(new T.Euler(d.rot[0] * Math.PI / 180, d.rot[1] * Math.PI / 180, d.rot[2] * Math.PI / 180, d.order || 'XYZ'));
          if (d.at) G.node.position.copy(V(typeof d.at === 'function' ? d.at(h, G.c.toArray(), size.toArray()) : d.at));
          var from = V(d.from || s.from || [0, Math.max(28, size.y * 0.7), 0]);
          spin.add(G.node);
          var it = { node: G.node, list: list, seat: G.node.position.clone(), from: from, spin: d.spin || s.spin || 0, how: 'in', delay: (d.delay !== undefined ? d.delay : n * 0.5), q: G.node.quaternion.clone(), q0: null, step: i };
          if (once) { it.from = V(once.from || [0, 40, 0]); it.spin = once.spin || 0; it.delay = once.delay || 0; items.push(it); }
          if (i === k) { var pt = d.rot || d.keep ? new T.Quaternion() : plateTurn(list); if (d.rot) it.q0 = pt; else if (pt && !d.keep) it.q0 = pt; items.push(it); }
        });
        if (i > k) return;
        var here = i === k, offs = listOf(s.out, h);
        offs.forEach(function (d, n) { d.step = i; gone.push(d); d.delay = d.delay || n * 0.4; });
        listOf(s.props, h).forEach(function (o, n) {
          if (!here && (s.brief || o.brief)) return;
          var node = makeProp(o), at = V(o.at || [0, 0, 0]), way = o.dir ? V(o.dir).normalize().multiplyScalar(-(o.travel || 40)) : new T.Vector3(0, o.travel || 40, 0);
          node.position.copy(at); spin.add(node);
          var it = { node: node, prop: o, seat: at, from: o.from ? V(o.from) : way, spin: o.spin || 0, how: o.how || (o.kind === 'cord' ? 'draw' : o.kind === 'glue' ? 'grow' : 'in'), delay: o.delay !== undefined ? o.delay : n * 0.35, q: node.quaternion.clone(), q0: null, step: i };
          if (here) items.push(it);
          if (it.how === 'draw') node.traverse(function (m) { if (m.geometry) it.draw = m.geometry; });
        });
      });
      // everything no step adds is there from the start
      var rest = entries.filter(function (e) { return !taken.has(e); });
      gone.forEach(function (d) {
        var f = matcher(d.m), list = rest.filter(function (e) { return f(e.name, e); });
        if (!list.length) return;
        rest = rest.filter(function (e) { return list.indexOf(e) < 0; });
        if (d.step < k) return;
        var G = groupNode(list);
        spin.add(G.node);
        items.push({ node: G.node, list: list, seat: G.c.clone(), from: V(d.to || [0, -30, 0]), spin: d.spin || 0, vanish: d.vanish, how: 'out', delay: d.delay, q: new T.Quaternion(), step: k });
      });
      if (rest.length && !steps[k].only) spin.add(groupNode(rest).node);
      listOf(steps[k].rock, h).forEach(function (d) { // wiggled where they are: a joint or a knob that has to be worked loose
        var f = matcher(d.m), moved = [], pivot = V(d.about || boxOf(d.m).c), g = new T.Group();
        spin.children.slice().forEach(function (c) { c.children.slice().forEach(function (m) { var e = entries.filter(function (x) { return x.geometry === m.geometry; })[0]; if (e && f(e.name, e)) moved.push([m, c]); }); });
        if (!moved.length) return;
        g.position.copy(pivot); spin.add(g);
        moved.forEach(function (q) { q[0].position.add(q[1].position).sub(pivot); g.add(q[0]); });
        items.push({ node: g, seat: pivot, from: new T.Vector3(), spin: 0, how: 'rock', axis: V(d.axis || [0, 1, 0]).normalize(), deg: d.deg || 20, delay: 0, q: new T.Quaternion(), step: k });
      });

      // turn the whole model (over, or up on its edge) and stand it on the table again
      function stand(o) {
        var turn = o && o.turn, lift = (o && o.lift) || 0;
        var q = new T.Quaternion().setFromEuler(new T.Euler((turn || [0, 0, 0])[0] * Math.PI / 180, (turn || [0, 0, 0])[1] * Math.PI / 180, (turn || [0, 0, 0])[2] * Math.PI / 180));
        if (!turn) return { q: q, at: new T.Vector3(0, lift, 0) };
        var b = new T.Box3(), v = new T.Vector3(), B = new T.Box3();
        entries.forEach(function (e) { if (!later.has(e)) b.union(e.geometry.boundingBox || (e.geometry.computeBoundingBox(), e.geometry.boundingBox)); });
        for (var i = 0; i < 8; i++) B.expandByPoint(v.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyQuaternion(q));
        var c = B.getCenter(new T.Vector3());
        return { q: q, at: new T.Vector3(-c.x, lift - B.min.y, -c.z) };
      }
      var s = steps[k], span = 0;
      items.forEach(function (it) { it.time = it.how === 'in' && it.spin ? MOVE * 1.5 : MOVE; span = Math.max(span, it.delay + it.time); });
      ctx.scene.add(root);
      rig = { root: root, spin: spin, items: items, a: stand(k ? steps[k - 1] : null), b: stand(s), span: span, turning: JSON.stringify((k && steps[k - 1].turn) || null) !== JSON.stringify(s.turn || null) };
      frameView(s);
      clock = 0; last = 0;
      pose(calm ? 1e3 : 0);
    }

    function dropRig() {
      if (!rig) return;
      ctx.scene.remove(rig.root);
      rig.root.traverse(function (m) { if (m.geometry && !m.userData.shared) { m.geometry.dispose(); m.material.dispose(); } });
      rig = null;
    }

    function pose(t) {
      var turn = rig.turning ? ease(t / TURN) : 1, t0 = rig.turning ? TURN : 0.15;
      rig.spin.quaternion.copy(rig.a.q).slerp(rig.b.q, turn);
      rig.spin.position.lerpVectors(rig.a.at, rig.b.at, turn);
      if (turn < 1) rig.spin.position.y += Math.sin(turn * Math.PI) * 20;
      var one = new T.Quaternion(), up = new T.Vector3();
      rig.items.forEach(function (it) {
        var u = clamp((t - t0 - it.delay) / it.time), g = it.node;
        g.visible = it.how === 'out' || it.how === 'rock' || u > 0 || (it.how === 'in' && t >= t0 * 0.5);
        if (it.how === 'in') {
          var k = ease((u - 0.3) / 0.7);
          g.position.copy(it.seat).addScaledVector(it.from, 1 - k);
          g.quaternion.copy(it.q);
          if (it.q0) g.quaternion.multiply(one.copy(it.q0)).slerp(it.q, ease(u / 0.35));
          if (it.spin) g.quaternion.premultiply(one.setFromAxisAngle(up.copy(it.from).normalize(), (1 - k) * it.spin * 6.2832));
        } else if (it.how === 'out') {
          k = ease((u - 0.25) / 0.75);
          g.position.copy(it.seat).addScaledVector(it.from, k);
          g.quaternion.setFromAxisAngle(up.set(0, 1, 0), u < 0.35 ? Math.sin(u * 50) * 0.12 : (k * it.spin * 6.2832));
          g.visible = u < 1 || (!calm && !it.vanish);
        } else if (it.how === 'grow') { k = Math.max(0.001, ease(u)); g.scale.set(it.prop.flat ? 1 : k, k, it.prop.flat ? 1 : k); if (it.prop.kind === 'glue') { g.scale.set(1, 1, 1); g.children[0].children.forEach(function (m, i, all) { m.scale.setScalar(Math.max(0.001, ease(u * 2 - i / all.length))); }); }
        } else if (it.how === 'draw') { if (it.draw) { var n = it.draw.index.count; it.draw.setDrawRange(0, Math.floor(n * ease(u) / 48) * 48); }
        } else if (it.how === 'rock') g.quaternion.setFromAxisAngle(it.axis, u >= 1 ? 0 : Math.sin(u * 18.85) * it.deg * Math.PI / 180);
      });
    }

    var VIEWS = { front: [0, 0.18, 1], iso: [0.55, 0.42, 0.85], top: [0.02, 1, 0.35], back: [0.35, 0.3, -1], side: [1, 0.25, 0.3], low: [0.4, 0.08, 0.95], left: [-0.7, 0.4, 0.8] };
    function frameView(s) {
      var all = new T.Box3(), part = new T.Box3(), b = new T.Box3(), v = new T.Vector3();
      rig.spin.quaternion.copy(rig.b.q); rig.spin.position.copy(rig.b.at);
      rig.items.forEach(function (it) { it.node.position.copy(it.seat); it.node.quaternion.copy(it.q); });
      rig.root.updateMatrixWorld(true);
      all.setFromObject(rig.root);
      rig.items.forEach(function (it) {
        b.setFromObject(it.node); if (b.isEmpty()) return;
        part.union(b);
        if (it.how === 'in' || it.how === 'out') part.union(b.translate(v.copy(it.from).applyQuaternion(rig.b.q).multiplyScalar(0.8)));
      });
      var whole = all.clone().union(part), size = whole.getSize(new T.Vector3()).length(), box = whole;
      if (!part.isEmpty() && !s.wide) { // come closer to small parts, but keep enough of the model in the picture to know where they go
        var c = part.getCenter(new T.Vector3()), need = Math.max(part.getSize(v).length() * 1.15, size * 0.42);
        if (need < size) box = new T.Box3().setFromCenterAndSize(c, new T.Vector3(1, 1, 1).multiplyScalar(need / 1.732));
      }
      var center = box.getCenter(new T.Vector3()), w = ctx.container.clientWidth || 600, hh = ctx.container.clientHeight || 480;
      var reach = Math.max(30, box.getSize(new T.Vector3()).length()), dir = V(VIEWS[s.view || 'iso']).normalize(), narrow = Math.max(1, 0.95 * hh / w);
      center.y -= reach * (hh < 330 ? 0.14 : 0.05); // the caption covers the foot of the view
      cam = { t: 0, p0: ctx.camera.position.clone(), c0: ctx.controls.target.clone(), p1: center.clone().addScaledVector(dir, reach * 1.42 * narrow), c1: center };
      if (calm) { cam.t = 1; aim(); }
    }
    function aim() {
      if (!cam) return;
      var k = ease(cam.t);
      ctx.camera.position.lerpVectors(cam.p0, cam.p1, k); ctx.controls.target.lerpVectors(cam.c0, cam.c1, k);
      ctx.controls.update();
      if (cam.t >= 1) cam = null;
    }
    ctx.controls.addEventListener('start', function () { cam = null; });

    // ---------------------------------------------------------------- the cards and the caption
    function play(k) {
      if (!guide || !guide.steps[k]) return stop();
      var first = active < 0;
      active = k;
      if (first) ctx.onPlay(true);
      buildRig(k);
      marks();
      ctx.wake();
    }
    function stop() {
      if (active < 0) return;
      active = -1; cam = null;
      dropRig();
      marks();
      ctx.onPlay(false);
      ctx.wake();
    }
    function marks() {
      cards.forEach(function (c, i) { c.setAttribute('aria-pressed', String(i === active)); });
      if (!bar) {
        bar = el('div', { class: 'mm-asm-bar', hidden: '' }, [
          el('button', { class: 'mm-asm-nav', type: 'button', 'aria-label': 'Previous step', text: '\u2039', onclick: function () { play(active - 1); reveal(); } }),
          barText = el('div', { class: 'mm-asm-now', role: 'status' }),
          el('button', { class: 'mm-asm-nav', type: 'button', 'aria-label': 'Next step', text: '\u203a', onclick: function () { play(active + 1); reveal(); } }),
          el('button', { class: 'mm-asm-nav', type: 'button', 'aria-label': 'Close the steps', text: '\u00d7', onclick: stop })
        ]);
        ctx.host.appendChild(bar);
      }
      bar.hidden = active < 0;
      ctx.host.classList.toggle('mm-asm-on', active >= 0);
      if (active < 0) return;
      var s = guide.steps[active], nav = bar.querySelectorAll('.mm-asm-nav');
      barText.textContent = '';
      barText.appendChild(el('strong', { text: 'Step ' + (active + 1) + ' of ' + guide.steps.length }));
      barText.appendChild(el('span', { text: s.title }));
      nav[0].disabled = active === 0; nav[1].disabled = active === guide.steps.length - 1;
    }
    function reveal() { if (cards[active] && section.open) cards[active].scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); }

    function warning(text) { return el('p', { class: 'mm-asm-warn' }, [el('strong', { text: '\u26a0 ' }), document.createTextNode(text)]); }

    // Works out the guide for the current settings. The section is only rebuilt when its words change.
    function refresh() {
      guide = null;
      look();
      var make = (window.MM_ASSEMBLY_STEPS || {})[ctx.page], next = null, h = helper();
      try { next = make && entries.length ? make(ctx.params, h) : null; } catch (err) { if (window.console) console.warn('assembly steps:', err); }
      if (next) next.steps = next.steps.filter(Boolean);
      var now = next && next.steps.length ? JSON.stringify([next.need, next.warn, next.steps.map(function (s) { return [s.title, s.text, s.warn]; })]) : '';
      guide = now ? next : null;
      if (now !== shape) {
        guide = null; stop(); guide = now ? next : null;
        shape = now;
        draw();
      } else if (active >= 0) { buildRig(active); }
    }
    function draw() {
      if (section) wasOpen = section.open;
      if (!body) return;
      body.textContent = '';
      section = null; cards = [];
      if (!guide) return;
      var box = el('div', { class: 'mm-asm' }), need = (guide.need || []).filter(Boolean), warn = (guide.warn || []).filter(Boolean);
      if (need.length) {
        box.appendChild(el('h4', { class: 'mm-asm-head', text: 'You will need' }));
        box.appendChild(el('ul', { class: 'mm-asm-need' }, need.map(function (n) { return el('li', { text: n }); })));
      }
      if (warn.length) box.appendChild(el('div', { class: 'mm-asm-safety', role: 'note' }, [el('h4', { class: 'mm-asm-head', text: '\u26a0 Safety' })].concat(warn.map(function (w) { return el('p', { text: w }); }))));
      box.appendChild(el('h4', { class: 'mm-asm-head', text: 'Steps' }));
      box.appendChild(el('p', { class: 'mm-note', text: 'Tap a step to see it in the 3D view. Tap it again to stop.' }));
      cards = guide.steps.map(function (s, i) {
        return el('button', { class: 'mm-asm-card', type: 'button', 'aria-pressed': 'false', onclick: function () { if (active === i) stop(); else play(i); } }, [
          el('span', { class: 'mm-asm-num', text: String(i + 1) }),
          el('span', { class: 'mm-asm-text' }, [el('strong', { text: s.title }), el('span', { text: s.text })].concat(s.warn ? [warning(s.warn)] : []))
        ]);
      });
      box.appendChild(el('div', { class: 'mm-asm-cards' }, cards));
      section = ctx.accordion('Additional Materials and Assembly', box, wasOpen);
      section.addEventListener('toggle', function () { if (!section.open) stop(); });
      body.appendChild(section);
    }

    return {
      mount: function (node) { body = node; draw(); },
      refresh: refresh, stop: stop, play: play,
      playing: function () { return active >= 0; },
      guide: function () { return guide; },
      // for test pictures: stands the running step still at one moment (in seconds)
      still: function (t) { if (!rig) return 0; if (cam) { cam.t = 1; aim(); } clock = null; pose(t); return rig.span + (rig.turning ? TURN : 0.15); },
      // Called every frame. True while something moves.
      frame: function () {
        if (active < 0 || !rig) return false;
        var now = performance.now() / 1000, dt = last ? Math.min(0.1, now - last) : 0;
        last = now;
        if (cam) { cam.t = Math.min(1, cam.t + dt / 0.7); aim(); }
        if (clock === null) return false;
        if (calm) return !!cam;
        clock += dt;
        if (clock > rig.span + TURN + REST) { clock = rig.turning ? TURN : 0; }
        pose(clock);
        return true;
      }
    };
  }

  window.MMAssembly = { create: create };
})();
