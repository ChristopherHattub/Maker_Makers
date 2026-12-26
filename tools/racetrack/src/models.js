      // ======================================================================================================
      // THE MODELS: unpacks shared/models-racetrack.js (made in Blender by tools/racetrack/blender) and shades them.
      // ======================================================================================================
      function varints(b64) {
        var s = atob(b64), out = [], i, v = 0, sh = 0;
        for (i = 0; i < s.length; i++) {
          var c = s.charCodeAt(i);
          v += (c & 127) * Math.pow(2, sh);
          if (c & 128) sh += 7; else { out.push(v); v = 0; sh = 0; }
        }
        return out;
      }
      function unpack(m) { // { v: points in mm, i: triangles }
        if (m.out) return m.out;
        var raw = varints(m.v), n = raw.length / 3, v = new Float32Array(n * 3), idx = varints(m.i), a, k, d, next = 0, one = 1 / window.MM_RACETRACK.q;
        for (a = 0; a < 3; a++) for (d = 0, k = 0; k < n; k++) { var q = raw[a * n + k]; d += q & 1 ? -(q + 1) / 2 : q / 2; v[k * 3 + a] = d * one; }
        for (k = 0; k < idx.length; k++) { idx[k] = next - idx[k]; if (idx[k] === next) next++; }
        m.out = { v: v, i: idx };
        return m.out;
      }
      // The points and triangles of each colour of a part or prop, with the choices of the Parametric tab worked in.
      var shaped = {};
      function meshOfShape(kind, id) {
        var key = kind + ':' + id, D, M, out;
        if (shaped[key]) return shaped[key];
        D = (kind === 'part' ? PARTS : PROPS)[id]; M = D.mesh; out = shaped[key] = {};
        Object.keys(M).forEach(function (role) {
          var m = unpack(M[role]), f = null, tower = /^(tower|storey|braced|post|foot)$/.test(id), i, v;
          if (kind === 'part' && role === 'line' && !opt.lines && id !== 'start') return;
          if (kind === 'part') {
            if (tower) { if (legK !== 1 || (opt.fit !== 1 && id !== 'foot' && id !== 'tower')) f = towerPoint(id); } else if (opt.fit !== 1 && (role === 'road' || role === 'support') && D.tabs.length) f = tabPoint(D.tabs);
          } else if (opt.lanes !== 2) f = PROPS[id].kind === 'over' ? gatePoint : PROPS[id].kind === 'road' && !PROPS[id].half ? rampPoint : null;
          if (M[role].b && opt.rails !== 1) {
            var bits = atob(M[role].b), dz = opt.rails ? 6 : -4.4;
            v = new Float32Array(m.v);
            for (i = 0; i < v.length / 3; i++) if (bits.charCodeAt(i >> 3) >> (7 - (i & 7)) & 1) v[i * 3 + 2] += dz;
            m = { v: v, i: m.i };
          }
          if (f) { v = new Float32Array(m.v); for (i = 0; i < v.length; i += 3) f(v, i, D.stand ? 2 : 1.5); m = { v: v, i: m.i }; }
          out[role] = m;
        });
        return out;
      }
      var FIT_BY = [0.08, 0, -0.1]; // the air round a puzzle tab is 0.22 mm; a snug tab grows by this much on each side, a loose one shrinks
      function tabPoint(tabs) { // the tabs reach out past the end of the plate, on the right-hand side of the joint
        var TABS = { 1: [9], 2: [17], 3: [17, 36], 4: [17, 52] }[opt.lanes], by = FIT_BY[opt.fit];
        return function (v, i) {
          tabs.forEach(function (t) {
            var c = Math.cos(t[2] * DEG), s = Math.sin(t[2] * DEG), dx = v[i] - t[0], dy = v[i + 1] - t[1], out = c * dx + s * dy, w = c * dy - s * dx;
            if (out < 0.3 || out > 9.5) return;
            TABS.forEach(function (y) {
              var d = w + y;
              if (Math.abs(d) > 8) return;
              var a = out > 6 ? by : 0, b = d > 0 ? by : -by;
              v[i] += c * a - s * b; v[i + 1] += s * a + c * b;
            });
          });
        };
      }
      function towerPoint(id) { // thinner or thicker legs, and the keys on top of a storey
        var by = opt.fit === 1 || id === 'foot' || id === 'tower' ? 0 : FIT_BY[opt.fit];
        return function (v, i) {
          v[i] *= legK;
          if (by && v[i + 2] > LEVEL + 0.4) { var y = v[i + 1], c = id === 'post' ? 0 : y > 0 ? LEG : -LEG; v[i + 1] = y + (y > c ? by : -by); if (v[i + 2] > LEVEL + 5) v[i + 2] += by; }
        };
      }
      function gatePoint(v, i, most) { // a gate over another road width: the feet stay as they are, the rest between them grows or shrinks
        var y = v[i + 1], a = Math.abs(y), k = (HW + 2) / 40;
        v[i + 1] = a < 40 ? y * k : y + (y > 0 ? 1 : -1) * (HW - 38);
        if (v[i + 2] > 14) v[i + 2] = 14 + (v[i + 2] - 14) * clamp(k, 0.8, most);
      }
      function rampPoint(v, i) { v[i + 1] *= (HW - 4.4) / 33.6; } // ramps and bumps go from rail to rail
      function reshape() { // a choice changed: forget every shape made with the old one
        shaped = {}; propSize = {};
        Object.keys(shapes).forEach(function (k) { if (/^(part|prop):/.test(k)) { if (shapes[k].geo) shapes[k].geo.dispose(); delete shapes[k]; } });
      }

      // Smooth shading that keeps edges sharper than 38 degrees: { pos, nor, idx }.
      function shade(m) {
        if (m.sh) return m.sh;
        var P = m.v, I = m.i, nt = I.length / 3, nv = P.length / 3, fn = new Float32Array(I.length), un = new Float32Array(I.length), at = [], i, k, cos = Math.cos(38 * PI / 180);
        for (i = 0; i < nv; i++) at.push([]);
        for (i = 0; i < nt; i++) {
          var a = I[i * 3] * 3, b = I[i * 3 + 1] * 3, c = I[i * 3 + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
          var x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z) || 1;
          fn[i * 3] = x; fn[i * 3 + 1] = y; fn[i * 3 + 2] = z; un[i * 3] = x / l; un[i * 3 + 1] = y / l; un[i * 3 + 2] = z / l;
          for (k = 0; k < 3; k++) at[I[i * 3 + k]].push(i * 3 + k);
        }
        var pos = [], nor = [], idx = new Array(I.length);
        for (i = 0; i < nv; i++) {
          var L = at[i], made = [];
          for (k = 0; k < L.length; k++) {
            var t = (L[k] / 3 | 0) * 3, nx = 0, ny = 0, nz = 0, j;
            for (j = 0; j < L.length; j++) { var o = (L[j] / 3 | 0) * 3; if (un[t] * un[o] + un[t + 1] * un[o + 1] + un[t + 2] * un[o + 2] >= cos) { nx += fn[o]; ny += fn[o + 1]; nz += fn[o + 2]; } }
            var q = Math.hypot(nx, ny, nz) || 1, id = -1;
            nx /= q; ny /= q; nz /= q;
            for (j = 0; j < made.length; j++) { var e = made[j] * 3; if (nor[e] * nx + nor[e + 1] * ny + nor[e + 2] * nz > 0.9995) { id = made[j]; break; } }
            if (id < 0) { id = pos.length / 3; made.push(id); pos.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); nor.push(nx, ny, nz); }
            idx[L[k]] = id;
          }
        }
        m.sh = { pos: pos, nor: nor, idx: idx };
        return m.sh;
      }

      // Colours. A theme dresses the track; props and cars keep their own colours (their clips follow the track's support colour).
      var COLORS = { road: '#3b4460', railA: '#ff6b2c', railB: '#fff4e2', line: '#f4f7ff', support: '#19a7c9', blue: '#2f8fe6', white: '#ffffff', grey: '#8b97ab', dark: '#23283a', red: '#e23b3b', yellow: '#ffc53a', green: '#3fae5a', brown: '#9a6238', orange: '#ff8a2b', pink: '#ff7fae', skin: '#ffcfa3', grass: '#8bd45a', sand: '#f0d089', glass: '#0f1c38', tire: '#23283a', rim: '#e6edf5', body: '#e23b3b', trim: '#ffffff', helmet: '#ffc53a', lamp: '#fff3c0' };
      var ROLE_NAMES = { road: 'Road', railA: 'Rails', railB: 'Rail stripes', line: 'Road lines', support: 'Bridges and clips', blue: 'Blue bits', white: 'White bits', grey: 'Gray bits', dark: 'Dark bits', red: 'Red bits', yellow: 'Yellow bits', green: 'Green bits', brown: 'Brown bits', orange: 'Orange bits', pink: 'Pink bits', skin: 'Fans', grass: 'Grass', sand: 'Sand' };
      var THEMES = [
        { id: 'gp', name: 'Grand Prix', c: {} },
        { id: 'classic', name: 'Orange classic', c: { road: '#ff7a1c', railA: '#ff7a1c', railB: '#ff9a4a', line: '#fff1dc', support: '#2f8fe6' } },
        { id: 'candy', name: 'Candy', c: { road: '#ff9ec6', railA: '#ffffff', railB: '#f0569a', line: '#ffffff', support: '#8f7bf0' } },
        { id: 'desert', name: 'Desert rally', c: { road: '#d9a25f', railA: '#8a4b2a', railB: '#f6dcae', line: '#fff3d6', support: '#b3643a' } },
        { id: 'neon', name: 'Night neon', c: { road: '#1c1f3a', railA: '#00e5ff', railB: '#ff3df0', line: '#b8ff3d', support: '#5b37e0' } },
        { id: 'jungle', name: 'Jungle', c: { road: '#6b4a30', railA: '#3fae5a', railB: '#c9e86a', line: '#ffe9a8', support: '#2c7d4a' } },
        { id: 'ice', name: 'Ice run', c: { road: '#bfe6f7', railA: '#3b8fd4', railB: '#ffffff', line: '#2b6fb0', support: '#6fb7e0' } },
        { id: 'police', name: 'Midnight blue', c: { road: '#27407a', railA: '#ffc53a', railB: '#23283a', line: '#ffffff', support: '#8b97ab' } }
      ];
      function colorOf(role) {
        if (look.colors[role]) return look.colors[role];
        var t = THEMES.filter(function (q) { return q.id === look.theme; })[0];
        return (t && t.c[role]) || COLORS[role] || '#cccccc';
      }

      // One drawable shape of a part, prop or car: all its colours in one geometry (range = where each colour starts).
      var shapes = {};
      function meshesOf(kind, id) {
        if (kind === 'part' || kind === 'prop') return meshOfShape(kind, id);
        var M = kind === 'car' ? CARS[id].mesh : CARS[id].wheel, out = {};
        Object.keys(M).forEach(function (r) { out[r] = unpack(M[r]); });
        return out;
      }
      function shapeOf(kind, id) {
        var key = kind + ':' + id, S = shapes[key];
        if (S) return S;
        var src = meshesOf(kind, id), pos = [], nor = [], idx = [], range = [];
        Object.keys(src).forEach(function (role) {
          var s = shade(src[role]), base = pos.length / 3, i;
          range.push([role, base, base + s.pos.length / 3]);
          for (i = 0; i < s.pos.length; i++) { pos.push(s.pos[i]); nor.push(s.nor[i]); }
          for (i = 0; i < s.idx.length; i++) idx.push(s.idx[i] + base);
        });
        S = shapes[key] = { pos: new Float32Array(pos), nor: new Float32Array(nor), idx: new Uint32Array(idx), range: range, key: key };
        return S;
      }
      function geometryOf(S, tint) { // shared by every copy; colours are refilled when the theme changes. tint: { role: colour } for cars
        if (S.geo && !tint) { if (S.paint !== paintKey) fillColors(S, S.geo); return S.geo; }
        var g = new T.BufferGeometry();
        g.setAttribute('position', new T.BufferAttribute(S.pos, 3)); g.setAttribute('normal', new T.BufferAttribute(S.nor, 3));
        g.setAttribute('color', new T.BufferAttribute(new Float32Array(S.pos.length), 3)); g.setIndex(new T.BufferAttribute(S.idx, 1));
        fillColors(S, g, tint);
        g.computeBoundingSphere(); g.computeBoundingBox();
        if (!tint) S.geo = g;
        return g;
      }
      var paintKey = '';
      function repaintKey() { paintKey = look.theme + JSON.stringify(look.colors); }
      function fillColors(S, g, tint) {
        var a = g.attributes.color, c = new T.Color();
        S.range.forEach(function (r) { c.set((tint && tint[r[0]]) || colorOf(r[0])); for (var i = r[1]; i < r[2]; i++) { a.array[i * 3] = c.r; a.array[i * 3 + 1] = c.g; a.array[i * 3 + 2] = c.b; } });
        a.needsUpdate = true;
        if (!tint) S.paint = paintKey;
      }
