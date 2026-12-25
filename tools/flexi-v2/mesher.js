      // =======================================================================
      // Mesher (source: tools/flexi-v2/mesher.js): turns build()'s pieces into the shown meshes, and runs that in background workers so
      // the page never waits for it. A worker is started from this page's own script text, so it works in the standalone download too.
      // =======================================================================
      // The pieces standing up: scaled, feet on the ground, centred. light: with welded meshes for the 3D view (`mesh`) instead of plain
      // triangles (`positions`). Each entry has a rough `box` [lo, hi], from every tenth triangle.
      function pack(made, p, light) {
        var list = made.rig.entries, k = p.size / 100, lo = [BIG, BIG, BIG], hi = [-BIG, -BIG, -BIG], i, c;
        list.forEach(function (e) { var t = e.tris; for (i = 0; i < t.length; i++) { c = i % 3; if (t[i] < lo[c]) lo[c] = t[i]; if (t[i] > hi[c]) hi[c] = t[i]; } });
        // a figure being sculpted stays where it stood, so nothing jumps under the cursor
        var off = p.clay && p.clay.off ? p.clay.off.map(function (v) { return v * k; }) : [-(lo[0] + hi[0]) / 2 * k, -lo[1] * k, -(lo[2] + hi[2]) / 2 * k];
        return { k: k, off: off, L: made.L, entries: list.map(function (e) {
          var t = e.tris, box = [BIG, BIG, BIG, -BIG, -BIG, -BIG], out = { name: e.name, bone: e.bone, color: e.color, box: box, tris: t };
          if (e.piece) { out.piece = e.piece; if (e.skin) out.smoothGroup = 'clay'; }
          for (i = 0; i < t.length; i += 90) for (c = 0; c < 3; c++) { var q = t[i + c] * k + off[c]; if (q < box[c]) box[c] = q; if (q > box[c + 3]) box[c + 3] = q; }
          if (!light) {
            var s = out.positions = new Float32Array(t.length);
            for (i = 0; i < t.length; i += 3) { s[i] = t[i] * k + off[0]; s[i + 1] = t[i + 1] * k + off[1]; s[i + 2] = t[i + 2] * k + off[2]; }
          }
          return out;
        }) };
      }
      // Which corners of a triangle list are one point, and the smooth normals there. Kept on the list, as they do not depend on the size.
      function weld(t) {
        if (t.weld) return t.weld;
        var idx = t.idx || Uint32Array.from({ length: t.length / 3 }, function (v, i) { return i; }), n = 0, i, a, b, c;
        for (i = 0; i < idx.length; i++) if (idx[i] >= n) n = idx[i] + 1;
        var first = new Uint32Array(n), N = new Float32Array(n * 3);
        for (i = idx.length - 1; i >= 0; i--) first[idx[i]] = i;
        for (i = 0; i < t.length; i += 9) {
          var ux = t[i + 3] - t[i], uy = t[i + 4] - t[i + 1], uz = t[i + 5] - t[i + 2], wx = t[i + 6] - t[i], wy = t[i + 7] - t[i + 1], wz = t[i + 8] - t[i + 2];
          var x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx;
          a = idx[i / 3] * 3; b = idx[i / 3 + 1] * 3; c = idx[i / 3 + 2] * 3;
          N[a] += x; N[a + 1] += y; N[a + 2] += z; N[b] += x; N[b + 1] += y; N[b + 2] += z; N[c] += x; N[c + 1] += y; N[c + 2] += z;
        }
        for (i = 0; i < N.length; i += 3) { var l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; }
        return t.weld = { first: first, normal: N, index: n < 65536 ? Uint16Array.from(idx) : idx };
      }
      // What the engine draws: { position, normal, index, lo, hi, mid: average of the triangle centres }.
      function weldedMesh(t, k, off) {
        var w = weld(t), n = w.first.length, pos = new Float32Array(n * 3), lo = [BIG, BIG, BIG], hi = [-BIG, -BIG, -BIG], mid = [0, 0, 0], i, c;
        for (i = 0; i < n; i++) for (c = 0; c < 3; c++) { var q = pos[i * 3 + c] = t[w.first[i] * 3 + c] * k + off[c]; if (q < lo[c]) lo[c] = q; if (q > hi[c]) hi[c] = q; }
        for (i = 0; i < t.length; i++) mid[i % 3] += t[i];
        for (c = 0; c < 3; c++) mid[c] = mid[c] / (t.length / 3) * k + off[c];
        return { position: pos, normal: w.normal, index: w.index, lo: lo, hi: hi, mid: mid };
      }
      // An entry's plain triangles, worked out only when something asks for them (exports, the print check, the Workshop).
      function lazyPositions(e) {
        Object.defineProperty(e, 'positions', { enumerable: true, configurable: true, get: function () {
          var m = e.mesh, t = new Float32Array(m.index.length * 3);
          for (var i = 0; i < m.index.length; i++) { var v = m.index[i] * 3; t[i * 3] = m.position[v]; t[i * 3 + 1] = m.position[v + 1]; t[i * 3 + 2] = m.position[v + 2]; }
          Object.defineProperty(e, 'positions', { value: t, writable: true, enumerable: true, configurable: true });
          return t;
        } });
        return e;
      }
      function plain(v) { // a copy without the functions, which cannot be sent
        if (Array.isArray(v)) return v.map(plain);
        if (!v || typeof v !== 'object' || ArrayBuffer.isView(v)) return v;
        var o = {};
        Object.keys(v).forEach(function (k) { if (typeof v[k] !== 'function') o[k] = plain(v[k]); });
        return o;
      }

      // ---- in the worker ----
      // Answers { seq, p, draft }. A mesh the page already has from the last answer is only named (`id`), not sent again.
      function serve(build) {
        var ids = new WeakMap(), count = 0, had = {};
        self.onmessage = function (ev) {
          var q = ev.data, r = pack(build(q.p, q.draft), q.p, true), at = [r.k].concat(r.off).join(), now = {}, move = [];
          r.L = plain(r.L); r.seq = q.seq; r.p = q.p; r.draft = q.draft;
          r.entries.forEach(function (e) {
            var was = ids.get(e.tris);
            if (!was || was.at !== at) ids.set(e.tris, was = { at: at, id: ++count });
            e.id = was.id; now[e.id] = true;
            if (!had[e.id]) { e.mesh = weldedMesh(e.tris, r.k, r.off); had[e.id] = true; move.push(e.mesh.position.buffer); }
            delete e.tris;
          });
          had = now;
          self.postMessage(r, move);
        };
      }

      // ---- on the page ----
      // One background builder: ask(job) answers through got(result). Only the newest waiting job is kept. Null where there are no workers.
      function builder(build, got, failed) {
        var text = typeof SOURCE === 'string' ? SOURCE : '', from = text.indexOf('//' + '#shapes'), to = text.indexOf('//' + '#end'), have = {}, busy = false, next = null, w;
        if (from < 0 || to < from || typeof Worker === 'undefined' || typeof Blob === 'undefined') return null;
        try {
          var url = URL.createObjectURL(new Blob(["'use strict';\n" + text.slice(from, to) + '\nserve(' + build.name + ');'], { type: 'text/javascript' }));
          w = new Worker(url);
        } catch (e) { return null; }
        function send(q) { busy = true; w.postMessage(q); }
        w.onmessage = function (ev) {
          var r = ev.data, now = {};
          r.entries.forEach(function (e) { e.mesh = now[e.id] = e.mesh || now[e.id] || have[e.id]; });
          have = now; busy = false;
          if (next) { var q = next; next = null; send(q); }
          got(r);
        };
        w.onerror = function (ev) { if (ev.preventDefault) ev.preventDefault(); w.terminate(); failed(); };
        return { ask: function (q) { if (busy) next = q; else send(q); }, idle: function () { return !busy; } };
      }
