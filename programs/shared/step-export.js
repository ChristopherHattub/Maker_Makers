/* Maker Makers: STEP export (real CAD solids, not a triangle mesh).
 *
 * Loaded on demand by generator-core.js when a visitor clicks "Export .STEP", never by the page itself, so the
 * CAD kernel (replicad on OpenCascade, ~23 MB of WebAssembly, self-hosted in vendor/replicad/) is only fetched
 * when it is wanted. Nothing leaves the browser.
 *
 * A generator opts in with `step: function (p, cad) { return [{ name, shape, color }]; }` in its config. `p` is the
 * current parameter values and `cad` is the kit below. Build the model in the same Y-up frame as build() (so the
 * STEP matches what the viewer shows); the exporter turns it Z-up and sets it on the bed, exactly like the STL.
 *
 *   cad.prism(plane, outer, holes, a0, a1)   Extrude an outline. plane 'XY' (pts [x, y], along z), 'YZ' (pts [y, z],
 *                                            along x) or 'XZ' (pts [x, z], along y: the plan view of build()).
 *                                            Runs of points on a circle become real arcs and a closed circle a real
 *                                            circle; roundPoly-style corners become tangent arcs (see cad.round).
 *   cad.round(pts, r)                        Mark a sharp outline so its straight corners get radius r (as roundPoly).
 *   cad.box(x0, y0, z0, x1, y1, z1)          Axis-aligned box.
 *   cad.cylY(cx, cz, r, y0, y1)              Cylinder standing on the Y axis direction.
 *   cad.revolveY(profile, seg)               Solid of revolution about Y; profile [[r, y], ...] up the outside.
 *   cad.fuse(list) / cad.cut(a, list)        Booleans on arrays of shapes.
 *   cad.compound(list)                       Group many shapes as one part without fusing (decorative relief tiles).
 *   cad.R                                    The raw replicad module for anything else.
 */
(function (root) {
  'use strict';

  var TOL = 2e-3;            // how far a point may sit off a circle and still count as on it (mm)
  var MAX_STEP = 26 * Math.PI / 180;   // largest turn between points still read as a curve (a hexagon is not a circle)

  function dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }

  // Circle through three points, or null when they are (nearly) in a line.
  function circle3(a, b, c) {
    var d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1]));
    if (Math.abs(d) < 1e-9) return null;
    var a2 = a[0] * a[0] + a[1] * a[1], b2 = b[0] * b[0] + b[1] * b[1], c2 = c[0] * c[0] + c[1] * c[1];
    var ux = (a2 * (b[1] - c[1]) + b2 * (c[1] - a[1]) + c2 * (a[1] - b[1])) / d;
    var uy = (a2 * (c[0] - b[0]) + b2 * (a[0] - c[0]) + c2 * (b[0] - a[0])) / d;
    return { cx: ux, cy: uy, r: Math.hypot(a[0] - ux, a[1] - uy) };
  }

  // Do points P[i], P[i+1], ... P[j] (indices wrap) all sit on one circle, with small even turns between them?
  function runOnCircle(P, i, j) {
    var n = P.length, len = j - i + 1;
    if (len < 4) return null;
    var a = P[i % n], m = P[Math.floor((i + j) / 2) % n], b = P[j % n];
    var c = circle3(a, m, b);
    if (!c || c.r < 1e-4 || c.r > 1e5) return null;
    for (var k = i; k <= j; k++) {
      var p = P[k % n];
      if (Math.abs(Math.hypot(p[0] - c.cx, p[1] - c.cy) - c.r) > TOL * Math.max(1, c.r / 20)) return null;
      if (k < j) {
        var ch = dist(p, P[(k + 1) % n]);
        if (2 * Math.asin(Math.min(1, ch / (2 * c.r))) > MAX_STEP) return null;
      }
    }
    return c;
  }

  // Drop repeated points (also near-repeats: build() nudges edges by 0.01 mm to dodge voxel alignment).
  function clean(pts) {
    var out = [];
    pts.forEach(function (p) {
      if (!out.length || dist(out[out.length - 1], p) > 0.02) out.push([p[0], p[1]]);
    });
    while (out.length > 1 && dist(out[0], out[out.length - 1]) <= 0.02) out.pop();
    return out;
  }

  // Turn a closed polyline into vertices carrying: arcIn (the edge arriving here is a circular arc, with its middle
  // point) and fillet data for straight corners. Returns { circle } for a full circle.
  function analyse(rawPts, r) {
    var P = clean(rawPts), n = P.length, i, j;
    if (n < 3) return null;
    // a closed circle: every point on one circle
    if (n >= 8) {
      var full = circle3(P[0], P[Math.floor(n / 3)], P[Math.floor(2 * n / 3)]);
      if (full && full.r > 1e-4) {
        var ok = true;
        for (i = 0; i < n && ok; i++) {
          if (Math.abs(Math.hypot(P[i][0] - full.cx, P[i][1] - full.cy) - full.r) > TOL * Math.max(1, full.r / 20)) ok = false;
          if (ok && 2 * Math.asin(Math.min(1, dist(P[i], P[(i + 1) % n]) / (2 * full.r))) > MAX_STEP) ok = false;
        }
        if (ok) return { circle: full };
      }
    }
    // points that sit inside a run of 4 or more on one circle
    var inner = [];
    for (i = 0; i < n; i++) {
      inner[i] = !!(runOnCircle(P, i - 1 + n, i + 2 + n) || runOnCircle(P, i - 2 + n, i + 1 + n) ||
                    runOnCircle(P, i - 1 + n, i + 3 + n) || runOnCircle(P, i - 3 + n, i + 1 + n));
    }
    var s = -1;
    for (i = 0; i < n; i++) if (!inner[i]) { s = i; break; }
    if (s < 0) s = 0;
    // greedy walk: longest circular run from each start, else a straight edge
    var edges = [];   // { from, to, mid? } in P indices (to may exceed n; use % n)
    i = s;
    while (i < s + n) {
      var best = -1;
      for (j = i + 3; j <= s + n; j++) { if (runOnCircle(P, i, j)) best = j; else if (best > 0) break; else if (j > i + 3) break; }
      if (best > 0) { edges.push({ from: i, to: best, mid: P[Math.floor((i + best) / 2) % n] }); i = best; }
      else { edges.push({ from: i, to: i + 1 }); i += 1; }
    }
    // vertices at the start of each edge
    var V = edges.map(function (e) { return { p: P[e.from % n], arcOut: !!e.mid, mid: e.mid || null }; });
    V.forEach(function (v, k) { v.arcIn = V[(k + V.length - 1) % V.length].arcOut; });
    if (r > 0) {
      V.forEach(function (v, k) {
        if (v.arcIn || v.arcOut) return;
        var a = V[(k + V.length - 1) % V.length].p, c = V[(k + 1) % V.length].p, b = v.p;
        var ux = a[0] - b[0], uy = a[1] - b[1], vx = c[0] - b[0], vy = c[1] - b[1];
        var lu = Math.hypot(ux, uy), lv = Math.hypot(vx, vy);
        if (lu < 1e-6 || lv < 1e-6) return;
        var cosA = (ux * vx + uy * vy) / (lu * lv);
        if (cosA < -0.995 || cosA > 0.995) return;                     // straight already, or a needle
        var d = Math.min(r, lu * 0.45, lv * 0.45);
        var th = Math.acos(cosA), rho = d * Math.tan(th / 2);
        var bx = ux / lu + vx / lv, by = uy / lu + vy / lv, bl = Math.hypot(bx, by);
        bx /= bl; by /= bl;
        var off = rho / Math.sin(th / 2) - rho;
        v.fil = { enter: [b[0] + ux / lu * d, b[1] + uy / lu * d], exit: [b[0] + vx / lv * d, b[1] + vy / lv * d], mid: [b[0] + bx * off, b[1] + by * off] };
      });
    }
    return { vertices: V };
  }

  function kit(R) {
    function drawing(outline) {
      var a = analyse(outline, outline.cadRound || 0);
      if (!a) throw new Error('step: outline has fewer than 3 distinct points');
      if (a.circle) return R.drawCircle(a.circle.r).translate(a.circle.cx, a.circle.cy);
      var V = a.vertices, m = V.length, k;
      var start = V[0].fil ? V[0].fil.exit : V[0].p;
      var pen = R.draw(start);
      for (k = 1; k <= m; k++) {
        var v = V[k % m], prev = V[k - 1];
        var target = v.fil ? v.fil.enter : v.p;
        if (prev.arcOut) pen = pen.threePointsArcTo(target, prev.mid);
        else if (dist(target, k === 1 ? start : (V[k - 1].fil ? V[k - 1].fil.exit : V[k - 1].p)) > 1e-9) pen = pen.lineTo(target);
        if (v.fil) pen = pen.threePointsArcTo(v.fil.exit, v.fil.mid);
      }
      return pen.close();
    }

    function sketchPrism(plane, outline, a0, a1) {
      var d = drawing(outline), len = a1 - a0;
      if (plane === 'YZ') return d.sketchOnPlane('YZ', a0).extrude(len);
      if (plane === 'XY') return d.sketchOnPlane('XY', a0).extrude(len);
      // XZ: plan view [x, z] looking down Y, extruded up from y = a0 (same mapping as extrude() in the pages)
      var flipped = outline.map(function (p) { return [p[0], -p[1]]; });
      flipped.cadRound = outline.cadRound;
      return drawing(flipped).sketchOnPlane('XY', 0).extrude(len).rotate(-90, [0, 0, 0], [1, 0, 0]).translate(0, a0, 0);
    }

    var api = {
      R: R,
      round: function (pts, r) { var o = pts.slice(); o.cadRound = r; return o; },
      prism: function (plane, outer, holes, a0, a1) {
        var solid = sketchPrism(plane, outer, a0, a1);
        (holes || []).forEach(function (h) {
          solid = solid.cut(sketchPrism(plane, h, a0 - 1, a1 + 1));
        });
        return solid;
      },
      box: function (x0, y0, z0, x1, y1, z1) {
        return R.makeBox([Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)], [Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)]);
      },
      cylY: function (cx, cz, r, y0, y1) { return R.makeCylinder(r, y1 - y0, [cx, y0, cz], [0, 1, 0]); },
      // Revolve [[r, y], ...] (r >= 0, running up the outside) about the Y axis.
      revolveY: function (profile) {
        var pen = R.draw([profile[0][0], profile[0][1]]);
        for (var i = 1; i < profile.length; i++) pen = pen.lineTo([profile[i][0], profile[i][1]]);
        // sketch on XY (x = radius, y = height) and spin about the Y axis
        return pen.close().sketchOnPlane('XY').revolve([0, 1, 0]);
      },
      fuse: function (list) {
        var out = null;
        list.forEach(function (s) { if (s) out = out ? out.fuse(s) : s; });
        return out;
      },
      // Many loose pieces as one part, without fusing them (fusing hundreds of small tiles one by one is very slow).
      compound: function (list) { return list.length ? R.makeCompound(list.filter(Boolean)) : null; },
      cut: function (a, list) {
        (list || []).forEach(function (s) { if (s) a = a.cut(s); });
        return a;
      }
    };
    return api;
  }

  // Y-up model space -> Z-up print space ((x, y, z) -> (x, -z, y)), then down onto the bed (z = 0).
  function toPrintFrame(R, shapes) {
    var turned = shapes.map(function (s) { return s.rotate(90, [0, 0, 0], [1, 0, 0]); });
    var minZ = Infinity;
    turned.forEach(function (s) { var b = s.boundingBox.bounds; if (b[0][2] < minZ) minZ = b[0][2]; });
    if (!isFinite(minZ)) minZ = 0;
    return turned.map(function (s) { return s.translate(0, 0, -minZ); });
  }

  var kernel = null;
  function baseUrl() {
    var s = document.currentScript && document.currentScript.src;
    return new URL('../../vendor/replicad/', s || (document.baseURI + 'shared/')).href;
  }
  var BASE = typeof document !== 'undefined' ? baseUrl() : '';

  var api = {
    kit: kit,
    // Fetch the CAD kernel once (slow the first time, cached by the browser after that).
    load: function () {
      if (kernel) return kernel;
      kernel = Promise.all([import(BASE + 'replicad.bundle.js'), import(BASE + 'replicad_single.js')]).then(function (mods) {
        var R = mods[0];
        return mods[1].default().then(function (oc) { R.setOC(oc); return R; });
      });
      kernel.catch(function () { kernel = null; });
      return kernel;
    },
    // parts: [{ name, shape, color }] in build() coordinates. Returns a STEP Blob (millimetres, Z up, on the bed).
    exportBlob: function (R, parts) {
      var turned = toPrintFrame(R, parts.map(function (p) { return p.shape; }));
      return R.exportSTEP(parts.map(function (p, i) {
        var cfg = { shape: turned[i], name: p.name || ('part' + (i + 1)) };
        if (p.color) cfg.color = p.color;
        return cfg;
      }));
    }
  };

  root.MM_STEP = api;
}(typeof window !== 'undefined' ? window : globalThis));
