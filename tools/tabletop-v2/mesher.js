      // =======================================================================
      // Mesher (source: tools/tabletop-v2/mesher.js): makes build()'s pieces ready to draw, in background workers so the page never waits.
      // The same idea as tools/flexi-v2/mesher.js, but with crisp edges: corners sharper than 38 degrees are not smoothed over.
      // =======================================================================
      var CREASE = Math.cos(38 * TAU / 360), ready = new WeakMap();
      function drawable(t) {
        var m = ready.get(t);
        if (m) return m;
        var n = t.length / 3, size = 1, i, j, c;
        while (size < n * 1.6) size *= 2;
        var table = new Int32Array(size).fill(-1), id = new Int32Array(n), rep = [], count = 0;
        for (i = 0; i < n; i++) { // corners at the same place, to 0.001 mm
          var x = Math.round(t[i * 3] * 1000), y = Math.round(t[i * 3 + 1] * 1000), z = Math.round(t[i * 3 + 2] * 1000), h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) >>> 0; h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d) >>> 0; h ^= h >>> 13;
          for (h &= size - 1; ; h = (h + 1) & (size - 1)) {
            j = table[h];
            if (j < 0) { table[h] = i; rep.push(i); id[i] = count++; break; }
            if (Math.round(t[j * 3] * 1000) === x && Math.round(t[j * 3 + 1] * 1000) === y && Math.round(t[j * 3 + 2] * 1000) === z) { id[i] = id[j]; break; }
          }
        }
        var F = new Float32Array(n), U = new Float32Array(n); // per triangle: normal times area, and unit normal
        for (i = 0; i < t.length; i += 9) {
          var ux = t[i + 3] - t[i], uy = t[i + 4] - t[i + 1], uz = t[i + 5] - t[i + 2], wx = t[i + 6] - t[i], wy = t[i + 7] - t[i + 1], wz = t[i + 8] - t[i + 2], k = i / 3;
          F[k] = uy * wz - uz * wy; F[k + 1] = uz * wx - ux * wz; F[k + 2] = ux * wy - uy * wx;
          var l = Math.hypot(F[k], F[k + 1], F[k + 2]) || 1; for (c = 0; c < 3; c++) U[k + c] = F[k + c] / l;
        }
        var head = new Int32Array(count).fill(-1), next = new Int32Array(n), made = new Int32Array(count).fill(-1), madeNext = [], pos = [], nor = [], index = new Uint32Array(n);
        for (i = n - 1; i >= 0; i--) { next[i] = head[id[i]]; head[id[i]] = i; }
        for (i = 0; i < n; i++) {
          var f = i - i % 3, a = 0, b = 0, d = 0;
          for (j = head[id[i]]; j >= 0; j = next[j]) { var g = j - j % 3; if (U[f] * U[g] + U[f + 1] * U[g + 1] + U[f + 2] * U[g + 2] > CREASE) { a += F[g]; b += F[g + 1]; d += F[g + 2]; } }
          l = Math.hypot(a, b, d) || 1; a /= l; b /= l; d /= l;
          for (j = made[id[i]]; j >= 0; j = madeNext[j]) if (nor[j * 3] * a + nor[j * 3 + 1] * b + nor[j * 3 + 2] * d > 0.9995) break;
          if (j < 0) { j = pos.length / 3; madeNext.push(made[id[i]]); made[id[i]] = j; var r = rep[id[i]] * 3; pos.push(t[r], t[r + 1], t[r + 2]); nor.push(a, b, d); }
          index[i] = j;
        }
        m = { position: new Float32Array(pos), normal: new Float32Array(nor), index: index };
        ready.set(t, m);
        return m;
      }
      // Stands the pieces on the ground, centred, ready to draw.
      function pack(made) {
        var lo = [BIG, BIG, BIG], hi = [-BIG, -BIG, -BIG], i, c;
        made.entries.forEach(function (e) {
          var t = e.tris, b = e.box = [BIG, BIG, BIG, -BIG, -BIG, -BIG];
          for (i = 0; i < t.length; i += 3) for (c = 0; c < 3; c++) { if (t[i + c] < b[c]) b[c] = t[i + c]; if (t[i + c] > b[c + 3]) b[c + 3] = t[i + c]; }
          for (c = 0; c < 3; c++) { lo[c] = Math.min(lo[c], b[c]); hi[c] = Math.max(hi[c], b[c + 3]); }
        });
        var off = [-(lo[0] + hi[0]) / 2, -lo[1], -(lo[2] + hi[2]) / 2];
        return { L: made.L, off: off, size: [hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]], entries: made.entries.map(function (e) {
          return { name: e.name, bone: e.bone, color: e.color, tris: e.tris, box: e.box.map(function (v, i) { return v + off[i % 3]; }) };
        }) };
      }
      function placedMesh(t, off) {
        var d = drawable(t), n = d.position.length, pos = new Float32Array(n), lo = [BIG, BIG, BIG], hi = [-BIG, -BIG, -BIG], mid = [0, 0, 0], i, c;
        for (i = 0; i < n; i++) { c = i % 3; var q = pos[i] = d.position[i] + off[c]; if (q < lo[c]) lo[c] = q; if (q > hi[c]) hi[c] = q; mid[c] += q * 3 / n; }
        return { position: pos, normal: d.normal, index: d.index, lo: lo, hi: hi, mid: mid };
      }
      function lazyPositions(e) { // plain triangles, worked out when something asks for them (exports, the print check, the Workshop)
        Object.defineProperty(e, 'positions', { enumerable: true, configurable: true, get: function () {
          var m = e.mesh, t = new Float32Array(m.index.length * 3);
          for (var i = 0; i < m.index.length; i++) { var v = m.index[i] * 3; t[i * 3] = m.position[v]; t[i * 3 + 1] = m.position[v + 1]; t[i * 3 + 2] = m.position[v + 2]; }
          Object.defineProperty(e, 'positions', { value: t, writable: true, enumerable: true, configurable: true });
          return t;
        } });
        return e;
      }
      // Which colour settings (q.probe: their keys) change anything on this model? First all at once in made-up colours, then the ones that did not show up one by one.
      function coloursIn(build, q) {
        var n = COLORS.length, found = [], plain;
        function hues(v) { return build(Object.assign({}, q.p, v), true).entries.map(function (e) { return e.name + e.color; }).join(); }
        try {
          var all = {};
          q.probe.forEach(function (k, i) { COLORS.push(['probe', '#' + (0x3a0b17 + i * 0x0b1d2f).toString(16)]); all[k] = n + i; });
          var seen = hues(all);
          q.probe.forEach(function (k, i) {
            if (seen.indexOf(COLORS[n + i][1]) >= 0) { found.push(k); return; }
            var one = {}; one[k] = n + i;
            if (hues(one) !== (plain = plain || hues({}))) found.push(k);
          });
        } catch (e) { found = q.probe; }
        COLORS.length = n;
        return { used: found, key: q.key };
      }
      // ---- in the worker ---- A mesh the page already has from the last answer is only named (`id`), not sent again.
      function serve(build) {
        var ids = new WeakMap(), count = 0, had = {};
        self.onmessage = function (ev) {
          if (ev.data.probe) { self.postMessage(coloursIn(build, ev.data)); return; }
          var q = ev.data, r = pack(build(q.p, q.draft)), at = r.off.join(), now = {}, move = [];
          r.seq = q.seq; r.p = q.p; r.draft = q.draft;
          r.entries.forEach(function (e) {
            var was = ids.get(e.tris);
            if (!was || was.at !== at) ids.set(e.tris, was = { at: at, id: ++count });
            e.id = was.id; now[e.id] = true;
            if (!had[e.id]) { e.mesh = placedMesh(e.tris, r.off); had[e.id] = true; move.push(e.mesh.position.buffer); }
            delete e.tris;
          });
          had = now;
          self.postMessage(r, move);
        };
      }
      // ---- on the page ---- ask(job) answers through got(result). Only the newest waiting job is kept. Null where there are no workers.
      function builder(build, got, failed) {
        var text = typeof SOURCE === 'string' ? SOURCE : '', from = text.indexOf('//' + '#shapes'), to = text.indexOf('//' + '#end'), have = {}, busy = false, next = null, w;
        if (from < 0 || to < from || typeof Worker === 'undefined' || typeof Blob === 'undefined') return null;
        try {
          w = new Worker(URL.createObjectURL(new Blob(["'use strict';\n" + text.slice(from, to) + '\nserve(' + build.name + ');'], { type: 'text/javascript' })));
        } catch (e) { return null; }
        function send(q) { busy = true; w.postMessage(q); }
        w.onmessage = function (ev) {
          var r = ev.data, now = {};
          if (r.used) { busy = false; if (next) { var w0 = next; next = null; send(w0); } got(r); return; }
          r.entries.forEach(function (e) { e.mesh = now[e.id] = e.mesh || now[e.id] || have[e.id]; });
          have = now; busy = false;
          if (next) { var q = next; next = null; send(q); }
          got(r);
        };
        w.onerror = function (ev) { if (ev.preventDefault) ev.preventDefault(); w.terminate(); failed(); };
        return { ask: function (q) { if (busy) next = q; else send(q); } };
      }
