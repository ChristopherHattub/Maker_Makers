      // ======================================================================================================
      // THE TRACK: which pieces lie where, what fits, bridge towers, props, the driving route and the loop closer.
      // Coordinates are the models' own: x and y on the table (y to the left of x), z up, in mm. A piece starts at a grid point
      // (75 mm steps), heads one of four ways and stands on a level (60 mm each). See docs/racetrack-builder.md.
      // ======================================================================================================
      var KIT = window.MM_RACETRACK, PIECES = KIT.pieces, PARTS = KIT.parts, PROPS = KIT.props, CARS = KIT.cars;
      var HALF = KIT.U / 2, LEVEL = KIT.level, ROAD_T = KIT.T, FACE = KIT.face, TOP_LEVEL = 2, ROAD_R = 42, HEADROOM = 45;
      var COS = [1, 0, -1, 0], SIN = [0, 1, 0, -1], DEG = PI / 180;
      // Which pieces can take each other's place: same length, turn and climb.
      Object.keys(PIECES).forEach(function (k) { PIECES[k].fits = PIECES[k].end.join(); });
      var items = [], uid = 0, look = { theme: 'gp', colors: {} };

      function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
      function turn(r, x, y) { return [COS[r] * x - SIN[r] * y, SIN[r] * x + COS[r] * y]; }
      function get(u) { for (var i = 0; i < items.length; i++) if (items[i].u === u) return items[i]; return null; }
      function toWorld(it, x, y, z) { var q = turn(it.r, x, y); return [it.x * HALF + q[0], it.y * HALF + q[1], it.z * LEVEL + (z || 0)]; }
      function isSolidLow(p) { return p.low === undefined ? 0 : p.low; }

      // ---- ends: each has a grid point, a level and the way it looks (o, quarter turns). in = 0 entry, 1 exit, 2 and 3 the sides of a crossing. ----
      function ends(it) {
        var p = PIECES[it.id], e = turn(it.r, p.end[0], p.end[1]);
        var L = [{ u: it.u, n: 0, x: it.x, y: it.y, z: it.z, o: (it.r + 2) % 4 }, { u: it.u, n: 1, x: it.x + e[0], y: it.y + e[1], z: it.z + p.end[3], o: (it.r + p.end[2] + 4) % 4 }];
        if (p.cross) {
          var c = turn(it.r, 1, 0), a = turn(it.r, 0, 1);
          L.push({ u: it.u, n: 2, x: it.x + c[0] + a[0], y: it.y + c[1] + a[1], z: it.z, o: (it.r + 1) % 4 }, { u: it.u, n: 3, x: it.x + c[0] - a[0], y: it.y + c[1] - a[1], z: it.z, o: (it.r + 3) % 4 });
        }
        return L;
      }
      var THROUGH = [1, 0, 3, 2]; // the end opposite each end
      function endKey(e, flip) { return e.x + ',' + e.y + ',' + e.z + ',' + (flip ? (e.o + 2) % 4 : e.o); }
      function endMap(list) { var M = {}; list.forEach(function (it) { ends(it).forEach(function (e) { M[endKey(e)] = e; }); }); return M; }
      function openEnds() { var M = endMap(items); return Object.keys(M).map(function (k) { return M[k]; }).filter(function (e) { return !M[endKey(e, true)]; }); }
      // The open end you reach by walking into the track at end e (through crossings that are already there).
      function walk(e, M) {
        for (var i = 0; i < 400 && e; i++) {
          var m = M[endKey(e, true)];
          if (!m) return e;
          e = ends(get(m.u))[THROUGH[m.n]];
        }
        return null;
      }

      // ---- the room a piece needs: discs along its middle line, each with a lowest and highest point ----
      var roomCache = {};
      function roomOf(id) {
        if (roomCache[id]) return roomCache[id];
        var p = PIECES[id], out = [], i, last = null, low = isSolidLow(p);
        if (p.frames) {
          for (i = 25; i <= 425; i += 25) { var big = i >= 100 && i <= 350; out.push([i, 0, 0, big ? 190 : ROAD_T + HEADROOM, big ? 84 : ROAD_R]); }
        } else {
          var A = p.path[0], Z = p.path[p.path.length - 1];
          p.path.forEach(function (q) { // the discs reach past the ends of the plate, so the outer 30 mm are left out
            if ((last && Math.hypot(q[0] - last[0], q[1] - last[1]) < 14) || Math.hypot(q[0] - A[0], q[1] - A[1]) < 30 || Math.hypot(q[0] - Z[0], q[1] - Z[1]) < 30) return;
            last = q;
            out.push([q[0], q[1], p.solid ? low : q[2] - ROAD_T, q[2] + HEADROOM, ROAD_R]);
          });
          if (p.cross) for (i = -45; i <= 45; i += 15) out.push([75, i, 0, ROAD_T + HEADROOM, ROAD_R]);
        }
        roomCache[id] = out;
        return out;
      }
      function room(it) {
        var key = it.id + it.x + ',' + it.y + ',' + it.z + ',' + it.r;
        if (it.rk === key) return it.rv;
        it.rk = key;
        it.rv = roomOf(it.id).map(function (q) { var w = toWorld(it, q[0], q[1], 0); return [w[0], w[1], w[2] + q[2], w[2] + q[3], q[4]]; });
        return it.rv;
      }
      function roomBox(it) {
        var L = room(it);
        if (it.bk !== it.rk) {
          it.bk = it.rk;
          it.bv = [Infinity, Infinity, -Infinity, -Infinity];
          L.forEach(function (q) { it.bv[0] = Math.min(it.bv[0], q[0] - q[4]); it.bv[1] = Math.min(it.bv[1], q[1] - q[4]); it.bv[2] = Math.max(it.bv[2], q[0] + q[4]); it.bv[3] = Math.max(it.bv[3], q[1] + q[4]); });
        }
        return it.bv;
      }
      function boxesMeet(a, b, g) { return a[0] - g < b[2] && b[0] - g < a[2] && a[1] - g < b[3] && b[1] - g < a[3]; }
      function roadsClash(a, b) {
        if (!boxesMeet(roomBox(a), roomBox(b), 0)) return false;
        var A = room(a), B = room(b), shared = [], ea = ends(a), eb = ends(b), i, j, k;
        ea.forEach(function (e) { eb.forEach(function (f) { if (e.x === f.x && e.y === f.y && e.z === f.z && (e.o + 2) % 4 === f.o) shared.push([e.x * HALF, e.y * HALF]); }); });
        for (i = 0; i < A.length; i++) {
          var p = A[i], near = false;
          for (k = 0; k < shared.length; k++) if (Math.hypot(p[0] - shared[k][0], p[1] - shared[k][1]) < 84) near = true;
          if (near) continue;
          for (j = 0; j < B.length; j++) {
            var q = B[j], dx = p[0] - q[0], dy = p[1] - q[1], r = p[4] + q[4];
            if (dx * dx + dy * dy >= r * r || p[2] >= q[3] || q[2] >= p[3]) continue;
            for (near = false, k = 0; k < shared.length; k++) if (Math.hypot(q[0] - shared[k][0], q[1] - shared[k][1]) < 84) near = true;
            if (!near) return true;
          }
        }
        return false;
      }

      // ---- bridge towers: one under every joint of a raised piece, except where the top of a hill already carries the next plate ----
      function towers(list) {
        var T = {}, carried = {};
        list.forEach(function (it) {
          var p = PIECES[it.id], E = ends(it);
          if (p.end[3] > 0) carried[E[1].x + ',' + E[1].y + ',' + E[1].z] = 1;
          if (p.end[3] < 0) carried[E[0].x + ',' + E[0].y + ',' + E[0].z] = 1;
        });
        list.forEach(function (it) {
          var p = PIECES[it.id], base = it.z + Math.min(0, p.end[3]);
          ends(it).forEach(function (e) { if (e.z > 0 && !carried[e.x + ',' + e.y + ',' + e.z]) T[e.x * HALF + ',' + e.y * HALF + ',' + e.z] = { x: e.x * HALF, y: e.y * HALF, n: e.z, a: e.o % 2 * 90, u: it.u }; });
          if (base > 0) (p.joints || []).forEach(function (j) { var w = toWorld(it, j[0], j[1], 0); T[w[0].toFixed(1) + ',' + w[1].toFixed(1) + ',' + base] = { x: w[0], y: w[1], n: base, a: j[2] + it.r * 90, u: it.u }; });
        });
        return Object.keys(T).map(function (k) { return T[k]; });
      }
      function towersClash(list) { // a leg on somebody's road?
        return towers(list).some(function (t) {
          var c = Math.cos(t.a * DEG), s = Math.sin(t.a * DEG);
          return [-46, 46].some(function (d) {
            var x = t.x - s * d, y = t.y + c * d;
            return list.some(function (it) {
              var b = roomBox(it);
              if (x < b[0] - 9 || x > b[2] + 9 || y < b[1] - 9 || y > b[3] + 9) return false;
              return room(it).some(function (q) { return q[2] < t.n * LEVEL - 8 && Math.hypot(q[0] - x, q[1] - y) < q[4] + 7; });
            });
          });
        });
      }

      // Why a piece can not go there ('' when it can).
      function whyNot(it, skip) {
        var p = PIECES[it.id], z1 = it.z + p.end[3], others = items.filter(function (o) { return o.u !== skip && o.u !== it.u; });
        if (z1 < 0) return 'Already on the table';
        if (z1 > TOP_LEVEL || it.z > TOP_LEVEL) return 'That is as high as it goes';
        if ((it.id === 'loop' || it.id === 'jump') && it.z > 0) return 'Only on the table';
        if (it.id === 'start' && others.some(function (o) { return o.id === 'start'; })) return 'One start line is enough';
        if (others.some(function (o) { return roadsClash(it, o); })) return 'Another piece is in the way';
        if (others.concat([it]).some(function (o) { return o.z + PIECES[o.id].end[3] > 0 || o.z > 0; }) && towersClash(others.concat([it]))) return 'A bridge leg would stand on the road';
        if (others.some(function (o) { return propsOf(o).some(function (q) { return propHits(q, [it]); }); })) return 'A prop is in the way';
        return '';
      }
      function pieceAt(id, e) { return { u: 0, id: id, x: e.x, y: e.y, z: e.z, r: e.o, props: {} }; }

      // ---- props: every clip-on spot (sock) of a piece has a road slot (r), one over the road (o) and one on each side (L, R) ----
      var propSize = {};
      function sizeOfProp(id) { // [xmin, ymin, zmin, xmax, ymax, zmax] of the model
        if (!propSize[id]) {
          var b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity], M = PROPS[id].mesh;
          Object.keys(M).forEach(function (r) { var v = unpack(M[r]).v; for (var i = 0; i < v.length; i++) { var k = i % 3; if (v[i] < b[k]) b[k] = v[i]; if (v[i] > b[k + 3]) b[k + 3] = v[i]; } });
          propSize[id] = b;
        }
        return propSize[id];
      }
      var FLAT = { straight: 2, left: 1, right: 1, wideleft: 1, wideright: 1, sl: 1, sr: 1 }; // 2: any road prop, 1: small ones only (the road bends)
      function slotsFor(it, id) {
        var P = PROPS[id], p = PIECES[it.id], out = [];
        (p.sock || []).forEach(function (s, i) {
          var used = it.props, high = it.z * LEVEL + s[4];
          if (P.kind === 'road') { if (FLAT[it.id] === 2 || (FLAT[it.id] === 1 && P.half && P.len <= 34)) out.push('r' + i); } else if (P.kind === 'over') { if (!used['L' + i] && !used['R' + i]) out.push('o' + i); } else if (!used['o' + i] && (high < 20 || P.d <= 24)) out.push('L' + i, 'R' + i);
        });
        return out.filter(function (k) { return !it.props[k]; });
      }
      var driveDir = {}; // u -> 1 or -1: which way the race goes through a piece (ramps and arrows point along)
      function placeOf(it, slot) { // where a prop stands: its zero point, its turn (degrees)
        var s = PIECES[it.id].sock[+slot.slice(1)], k = slot[0], w = toWorld(it, s[1], s[2], s[4]), a = it.r * 90 + s[3], q = it.props[slot];
        if (k === 'r') {
          var lane = q ? q.lane || 0 : 0, L = 19 * lane, back = driveDir[it.u] === -1;
          return { x: w[0] - Math.sin(a * DEG) * L, y: w[1] + Math.cos(a * DEG) * L, z: w[2] + ROAD_T + 0.4, a: a + (back ? 180 : 0) };
        }
        if (k === 'o') return { x: w[0], y: w[1], z: w[2], a: a + (driveDir[it.u] === -1 ? 0 : 180) }; // its face looks at the cars that come
        var o = k === 'R' ? -FACE : FACE;
        return { x: w[0] - Math.sin(a * DEG) * o, y: w[1] + Math.cos(a * DEG) * o, z: w[2], a: a + (k === 'R' ? 180 : 0) };
      }
      function propsOf(it) { return Object.keys(it.props).map(function (k) { return { it: it, slot: k, id: it.props[k].id }; }); }
      function footprint(q) { // points on the table under the prop, with its lowest and highest point
        var P = PROPS[q.id], b = sizeOfProp(q.id), w = placeOf(q.it, q.slot), c = Math.cos(w.a * DEG), s = Math.sin(w.a * DEG), out = [], x, y;
        if (P.kind === 'road') return out;
        for (x = b[0]; x <= b[3] + 0.01; x += Math.max(4, (b[3] - b[0]) / 5)) {
          for (y = b[1]; y <= b[4] + 0.01; y += Math.max(4, (b[4] - b[1]) / 12)) {
            if (P.kind === 'over' ? Math.abs(y) < FACE + 1 : y < 1) continue; // the clip itself reaches into the road's socket
            out.push([w.x + c * x - s * y, w.y + s * x + c * y, w.z, w.z + b[5]]);
          }
        }
        if (P.kind === 'over') for (y = -30; y <= 30; y += 15) out.push([w.x - s * y, w.y + c * y, w.z + 40, w.z + b[5], 1]);
        return out;
      }
      function propHits(q, list) {
        var F = footprint(q);
        return list.some(function (it) {
          var b = roomBox(it), R = room(it);
          return F.some(function (f) {
            if (f[4] && it === q.it) return false;
            if (f[0] < b[0] || f[0] > b[2] || f[1] < b[1] || f[1] > b[3]) return false;
            return R.some(function (r) { return Math.hypot(r[0] - f[0], r[1] - f[1]) < r[4] - 1 && r[2] < f[3] && f[2] < r[3] - (f[4] ? 12 : 0); });
          });
        });
      }
      function propOk(q) {
        if (PROPS[q.id].kind === 'road') return true;
        if (propHits(q, items)) return false;
        var F = footprint(q), T = towers(items);
        if (T.some(function (t) { var c = Math.cos(t.a * DEG), s = Math.sin(t.a * DEG); return [-46, 46].some(function (d) { return F.some(function (f) { return Math.hypot(t.x - s * d - f[0], t.y + c * d - f[1]) < 11 && f[2] < t.n * LEVEL; }); }); })) return false;
        return !items.some(function (it) { return propsOf(it).some(function (o) { if ((o.it === q.it && o.slot === q.slot) || PROPS[o.id].kind === 'road') return false; var G = footprint(o); return F.some(function (f) { return G.some(function (g) { return Math.hypot(f[0] - g[0], f[1] - g[1]) < 7 && f[2] < g[3] && g[2] < f[3]; }); }); }); });
      }

      // ---- the driving route: from the start line on, straight over crossings, until it comes home or ends ----
      function route() {
        var st = items.filter(function (i) { return i.id === 'start'; })[0], R = { list: [], closed: false, length: 0 };
        if (!st) return R;
        var M = endMap(items), e = ends(st)[1], i, back;
        R.list.push({ it: st, from: 0 });
        for (i = 0; i < 600; i++) {
          var m = M[endKey(e, true)];
          if (!m) break;
          if (m.u === st.u) { R.closed = m.n === 0; break; }
          R.list.push({ it: get(m.u), from: m.n });
          e = ends(get(m.u))[THROUGH[m.n]];
        }
        if (!R.closed && R.list.length === 1) { // built only behind the line: race the other way
          e = ends(st)[0]; back = [{ it: st, from: 1 }];
          for (i = 0; i < 600; i++) { var n = M[endKey(e, true)]; if (!n) break; back.push({ it: get(n.u), from: n.n }); e = ends(get(n.u))[THROUGH[n.n]]; }
          if (back.length > 1) R.list = back;
        }
        R.list.forEach(function (q) { R.length += lengthOf(q.it.id); });
        driveDir = {};
        R.list.forEach(function (q) { if (driveDir[q.it.u] === undefined) driveDir[q.it.u] = q.from === 1 || q.from === 3 ? -1 : 1; });
        return R;
      }
      var lengths = {};
      function lengthOf(id) {
        if (!lengths[id]) {
          var P = PIECES[id].frames || PIECES[id].path, L = 0;
          for (var i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2]);
          lengths[id] = L;
        }
        return lengths[id];
      }

      // ---- building ----
      function put(id, e) { var it = pieceAt(id, e); it.u = ++uid; items.push(it); return it; }
      function newTrack() { items = [{ u: ++uid, id: 'start', x: 0, y: 0, z: 0, r: 0, props: {} }]; }
      function snapshot() { return JSON.stringify(items.map(function (i) { return [i.id, i.x, i.y, i.z, i.r, i.props, i.u]; })); }
      function restore(s) {
        var L = typeof s === 'string' ? JSON.parse(s) : s;
        items = L.filter(function (q) { return PIECES[q[0]]; }).map(function (q) {
          var pr = {};
          Object.keys(q[5] || {}).forEach(function (k) { var o = q[5][k], S = PIECES[q[0]].sock; if (o && PROPS[o.id] && S && S[+k.slice(1)]) pr[k] = { id: o.id, lane: o.lane || 0 }; });
          return { u: q[6] || ++uid, id: q[0], x: +q[1] || 0, y: +q[2] || 0, z: +q[3] || 0, r: ((+q[4] || 0) % 4 + 4) % 4, props: pr };
        });
        items.forEach(function (i) { uid = Math.max(uid, i.u); });
      }
      function bounds() {
        var b = [Infinity, Infinity, -Infinity, -Infinity], h = 12;
        items.forEach(function (it) { var q = roomBox(it); b = [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[2]), Math.max(b[3], q[3])]; h = Math.max(h, it.id === 'loop' ? 165 : (Math.max(it.z, it.z + PIECES[it.id].end[3])) * LEVEL + 12); });
        items.forEach(function (it) { propsOf(it).forEach(function (q) { h = Math.max(h, placeOf(it, q.slot).z + sizeOfProp(q.id)[5]); footprint(q).forEach(function (f) { b = [Math.min(b[0], f[0]), Math.min(b[1], f[1]), Math.max(b[2], f[0]), Math.max(b[3], f[1])]; }); }); });
        return { x0: b[0], y0: b[1], x1: b[2], y1: b[3], h: h };
      }

      // ---- close the loop: the shortest run of pieces from one open end to another (A* over grid point, heading and level) ----
      function connect(a, b, opt) {
        opt = opt || {};
        var goal = { x: b.x, y: b.y, z: b.z, o: (b.o + 2) % 4 }, SET = ['straight', 'wideleft', 'wideright', 'left', 'right', 'sl', 'sr'], open = [], seen = {}, tries = 0, limit = opt.limit || 9000;
        if (a.z !== b.z || opt.hills) SET = SET.concat(['up', 'down', 'upleft', 'upright', 'downleft', 'downright']);
        function guess(n) { return Math.hypot(n.x - goal.x, n.y - goal.y) * HALF + (n.o === goal.o ? 0 : 90) + Math.abs(n.z - goal.z) * 60; }
        function push(n) { // binary heap on f
          var i = open.push(n) - 1;
          while (i > 0) { var p = (i - 1) >> 1; if (open[p].f <= open[i].f) break; var t = open[p]; open[p] = open[i]; open[i] = t; i = p; }
        }
        function pop() {
          var top = open[0], last = open.pop(), i = 0;
          if (open.length) {
            open[0] = last;
            for (;;) { var l = 2 * i + 1, r = l + 1, m = i; if (l < open.length && open[l].f < open[m].f) m = l; if (r < open.length && open[r].f < open[m].f) m = r; if (m === i) break; var t = open[m]; open[m] = open[i]; open[i] = t; i = m; }
          }
          return top;
        }
        push({ x: a.x, y: a.y, z: a.z, o: a.o, g: 0, f: 0, up: null, it: null, n: 0 });
        while (open.length && tries < limit) {
          var c = pop(), key = c.x + ',' + c.y + ',' + c.z + ',' + c.o;
          if (c.x === goal.x && c.y === goal.y && c.z === goal.z && c.o === goal.o) {
            var L = [], q = c;
            while (q.it) { L.unshift(q.it); q = q.up; }
            var all = items.concat(L);
            if (all.some(function (i) { return i.z > 0; }) && towersClash(all)) continue;
            return L;
          }
          if (seen[key]) continue;
          seen[key] = 1;
          if (c.n >= 16) continue;
          for (var i = 0; i < SET.length; i++) {
            var it = pieceAt(SET[i], c), E = ends(it)[1], ok = E.z >= 0 && E.z <= TOP_LEVEL && !seen[E.x + ',' + E.y + ',' + E.z + ',' + E.o], w = c, k;
            tries++;
            for (k = 0; ok && k < items.length; k++) if (roadsClash(it, items[k])) ok = false;
            for (; ok && w && w.it; w = w.up) if (roadsClash(it, w.it)) ok = false;
            if (ok && items.some(function (o) { return propsOf(o).some(function (q2) { return propHits(q2, [it]); }); })) ok = false;
            if (!ok) continue;
            var n = { x: E.x, y: E.y, z: E.z, o: E.o, up: c, it: it, n: c.n + 1, g: c.g + lengthOf(it.id) + 40 + (/left$|right$/.test(it.id) && it.id.length < 6 ? 30 : 0) };
            n.f = n.g + guess(n);
            push(n);
          }
        }
        return null;
      }

      // ---- ready-made tracks: pieces from the start line on ('id' or 'id:prop,prop'; r road, o over, L and R sides, / lane) ----
      var READY = [
        { id: 'ring', name: 'Desk ring', note: '6 pieces', list: 'start:o0=arch|left|left|straight:R0=pines|left|left' },
        { id: 'oval', name: 'Speedway oval', note: 'fast and flat', list: 'start:o0=gantry|straight:r0=boost,R0=stand|bankleft|wideleft:R1=tyres|straight:R0=billboard|straight:r0=table,L0=light|bankleft|wideleft:R1=pines' },
        { id: 'eight', name: 'Figure eight', note: 'with a crossing', list: 'start:o0=gantry|cross|straight:r0=star,R0=flags|wideleft:R1=tyres|wideleft:R1=duck|wideleft|straight:r0=boost|straight|wideright:L1=tyres|wideright:L1=volcano|wideright' },
        { id: 'bridge', name: 'Bridge eight', note: 'over and under', list: 'start:o0=gantry|straight|straight:r0=boost|wideleft:R1=tyres|wideleft:R1=lighthouse|upleft|straight|straight|downright|wideright:L1=pines|right|straight:L0=billboard' },
        { id: 'loop', name: 'Loop speedway', note: 'upside down', list: 'start:o0=gantry|straight:r0=boost,R0=stand|loop|wideleft:R1=tyres|wideleft|straight:r0=star,R0=garage|straight:o0=fire|straight:r0=kicker|straight:R0=podium|straight|wideleft:R1=rocket|wideleft' },
        { id: 'shark', name: 'Shark bay', note: 'mind the gap', list: 'start:o0=arch|straight:r0=boost,R0=stand|jump|bankleft|wideleft:R1=lighthouse|straight:r0=star,L0=duck|hump|straight:o0=dino|straight:r0=oil/1,R0=flags|straight|wideleft:R1=tyres|wideleft' },
        { id: 'mountain', name: 'Mountain pass', note: 'two levels up', list: 'start:o0=gantry|upleft|upleft|straight|straight:r0=star|downleft|downleft|straight:R0=pines' },
        { id: 'tile', hidden: true, list: 'loop' } // for the homepage picture, with a car on it (config.js)
      ];
      function setProps(it, txt) { // 'r0=star/1,R0=stand'
        txt.split(',').forEach(function (q) { var m = /^([roLR]\d)=(\w+)(?:\/(-?\d))?$/.exec(q.trim()); if (m && PROPS[m[2]] && slotsFor(it, m[2]).indexOf(m[1]) >= 0) { it.props[m[1]] = { id: m[2], lane: +m[3] || 0 }; } });
      }
      function readyMade(id) {
        var D = READY.filter(function (r) { return r.id === id; })[0], e = { x: 0, y: 0, z: 0, o: 0 }, later = [];
        if (!D) return false;
        items = [];
        D.list.split('|').forEach(function (t) {
          var c = t.indexOf(':'), it = put(c < 0 ? t : t.slice(0, c), e);
          if (c > 0) later.push([it, t.slice(c + 1)]);
          e = walk(ends(it)[1], endMap(items)) || ends(it)[1];
        });
        route();
        later.forEach(function (q) { setProps(q[0], q[1]); });
        items.forEach(function (it) { propsOf(it).forEach(function (q) { if (!propOk(q)) delete it.props[q.slot]; }); });
        return true;
      }

      // ---- surprise me: a random run of pieces, brought home by the loop closer, then dressed up ----
      function surprise(rnd) {
        rnd = rnd || Math.random;
        var BAG = ['straight', 'straight', 'left', 'left', 'right', 'wideleft', 'wideleft', 'wideright', 'bankleft', 'bankright', 'sl', 'sr', 'hump', 'jump', 'loop', 'up', 'upleft', 'upright', 'down', 'down', 'downleft', 'downright'], keep = snapshot(), t, k, best = null;
        for (t = 0; t < 24; t++) {
          newTrack();
          var e = ends(items[0])[1], n = 5 + Math.floor(rnd() * 6), used = {};
          put('straight', e); e = ends(items[1])[1];
          for (k = 0; k < n; k++) {
            for (var j = 0; j < 12; j++) {
              var id = BAG[Math.floor(rnd() * BAG.length)], it = pieceAt(id, e);
              if ((used[id] && /jump|loop|hump/.test(id)) || (e.z > 0 && k > n - 3 && !/^down/.test(id))) continue;
              if (Math.abs(ends(it)[1].x) > 10 || Math.abs(ends(it)[1].y) > 8 || whyNot(it)) continue;
              used[id] = 1; it.u = ++uid; items.push(it); e = ends(it)[1];
              break;
            }
          }
          var L = connect(e, ends(items[0])[0], { limit: 5000 });
          if (L) { L.forEach(function (q) { q.u = ++uid; items.push(q); }); best = 1; break; }
        }
        if (!best) { restore(keep); return false; }
        decorate(rnd);
        return true;
      }
      function decorate(rnd) {
        rnd = rnd || Math.random;
        route();
        var roads = ['boost', 'star', 'star', 'kicker', 'table', 'bumps', 'oil', 'cone', 'barrel', 'star', 'boost'], overs = ['arch', 'tyre', 'fire', 'dino', 'tunnel'], sides = ['stand', 'garage', 'podium', 'billboard', 'light', 'flags', 'tyres', 'pines', 'cactus', 'volcano', 'lighthouse', 'rocket', 'duck'], used = {}, added = 0;
        function tryPut(it, slot, id, lane) { if (it.props[slot] || slotsFor(it, id).indexOf(slot) < 0) return false; it.props[slot] = { id: id, lane: lane || 0 }; if (!propOk({ it: it, slot: slot, id: id })) { delete it.props[slot]; return false; } added++; return true; }
        items.forEach(function (it) {
          if (it.id === 'start') { if (!tryPut(it, 'o0', 'gantry')) tryPut(it, 'L0', 'flags'); return; }
          (PIECES[it.id].sock || []).forEach(function (s, i) {
            if (rnd() < 0.45) { var r = roads[Math.floor(rnd() * roads.length)]; tryPut(it, 'r' + i, r, PROPS[r].half ? Math.floor(rnd() * 3) - 1 : 0); }
            if (rnd() < 0.16) { var o = overs[Math.floor(rnd() * overs.length)]; if (!used[o] && tryPut(it, 'o' + i, o)) used[o] = 1; }
            ['L', 'R'].forEach(function (sd) { if (rnd() < 0.42) { var p = sides[Math.floor(rnd() * sides.length)]; if ((used[p] || 0) < 2 && tryPut(it, sd + i, p)) used[p] = (used[p] || 0) + 1; } });
          });
        });
        return added;
      }

      // ---- the printing kit: every part with how often it is needed ----
      function kit() {
        var N = {}, out = [];
        function add(kind, id, n) { var k = kind + ':' + id; if (!N[k]) { N[k] = { kind: kind, id: id, n: 0, name: (kind === 'part' ? PARTS : PROPS)[id].name }; out.push(N[k]); } N[k].n += n; }
        items.forEach(function (it) { PIECES[it.id].parts.forEach(function (q) { add('part', q[0], 1); }); (PIECES[it.id].extra || []).forEach(function (q) { add('part', q[0], q[1]); }); });
        towers(items).forEach(function (t) { add('part', 'tower' + t.n, 1); });
        items.forEach(function (it) { propsOf(it).forEach(function (q) { add('prop', q.id, 1); }); });
        return out;
      }
