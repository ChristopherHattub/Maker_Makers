      // ======================================================================================================
      // THE TRACK: which pieces lie where, what fits, bridge towers, props, the driving route and the loop closer.
      // Coordinates are the models' own: x and y on the table (y to the left of x), z up, in mm. A piece starts at a grid point
      // (75 mm steps), heads one of four ways and stands on a level (60 mm each, up to six). See docs/racetrack-builder.md.
      // ======================================================================================================
      var KIT = window.MM_RACETRACK, PIECES, PARTS, PROPS = KIT.props, CARS = KIT.cars;
      var HALF = KIT.U / 2, LEVEL = KIT.level, ROAD_T = KIT.T, TOP_LEVEL = 6, HEADROOM = 45;
      var COS = [1, 0, -1, 0], SIN = [0, 1, 0, -1], DEG = PI / 180;
      // The Parametric tab: lanes 1 to 4; rails, fit and legs 0 to 2 (1 = normal); lines 0 or 1.
      var opt = { lanes: 2, rails: 1, lines: 1, legs: 1, fit: 1 };
      var HW, FACE, ROAD_R, LEG, EDGE, LANE_STEP, legK = 1; // half the road's width, the front of the clips, room beside the middle line, middle of a tower leg, how far a car can go sideways, steps between props side by side, thickness of the bridge legs
      function kitOf(n) { return n === 2 ? KIT : (window.MM_RACETRACK_LANES || {})[n]; }
      function useKit(n) { // the parts and pieces for n lanes; false when they are not loaded yet
        var K = kitOf(n);
        if (!K) return false;
        PIECES = {}; PARTS = {};
        Object.keys(KIT.pieces).forEach(function (k) { // fits: which pieces can take each other's place: same length, turn and climb
          var p = PIECES[k] = Object.assign({}, KIT.pieces[k], K.pieces[k]);
          p.fits = p.end.join(); p.no = K.pieces[k] ? 0 : p.parts.some(function (q) { return /^(tight|cross)/.test(q[0]); }) ? 3 : 2;
        });
        Object.keys(K.parts).forEach(function (k) { PARTS[k] = Object.assign({ pic: KIT.parts[k].pic }, K.parts[k]); });
        HW = K.W / 2; FACE = K.face; ROAD_R = HW + 4; LEG = HW + 8.4; EDGE = HW - 18; LANE_STEP = 16.5;
        roomCache = {}; propSize = {}; lengths = {}; items.forEach(function (i) { i.rk = i.bk = i.pk = ''; });
        opt.lanes = n;
        return true;
      }
      var items = [], uid = 0, look = { theme: 'gp', colors: {} };
      useKit(2);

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
      var roomCache;
      function roomOf(id) {
        if (roomCache[id]) return roomCache[id];
        var p = PIECES[id], out = [], i, last = null, low = isSolidLow(p);
        if (p.frames) {
          for (i = 25; i <= 425; i += 25) { var big = i >= 100 && i <= 350; out.push([i, 0, 0, big ? 190 : ROAD_T + HEADROOM, big ? 84 : ROAD_R]); }
        } else {
          var A = p.path[0], Z = p.path[p.path.length - 1], cut = ROAD_R - 12;
          p.path.forEach(function (q) { // the discs reach past the ends of the plate, so the outer ones are left out
            if ((last && Math.hypot(q[0] - last[0], q[1] - last[1]) < 14) || Math.hypot(q[0] - A[0], q[1] - A[1]) < cut || Math.hypot(q[0] - Z[0], q[1] - Z[1]) < cut) return;
            last = q;
            out.push([q[0], q[1], p.solid ? low : q[2] - ROAD_T, q[2] + HEADROOM, ROAD_R]);
          });
          if (p.gap) for (i = p.gap[0] + 14; i < p.gap[1]; i += 14) out.push([i, 0, 0, ROAD_T + HEADROOM, ROAD_R]);
          if (p.cross) for (i = cut - 75; i <= 75 - cut + 0.01; i += (150 - 2 * cut) / 6) out.push([75, i, 0, ROAD_T + HEADROOM, ROAD_R]);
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
          for (k = 0; k < shared.length; k++) if (Math.hypot(p[0] - shared[k][0], p[1] - shared[k][1]) < 2 * ROAD_R) near = true;
          if (near) continue;
          for (j = 0; j < B.length; j++) {
            var q = B[j], dx = p[0] - q[0], dy = p[1] - q[1], r = p[4] + q[4];
            if (dx * dx + dy * dy >= r * r || p[2] >= q[3] || q[2] >= p[3]) continue;
            for (near = false, k = 0; k < shared.length; k++) if (Math.hypot(q[0] - shared[k][0], q[1] - shared[k][1]) < 2 * ROAD_R) near = true;
            if (!near) return true;
          }
        }
        return false;
      }

      // ---- bridge towers: one under every joint of a raised piece. A tower is a stack of 60 mm storeys that click onto each other, so roads
      // on several levels at the same spot share it. The road below may run through a storey, in line with the tower. The top end of a climb
      // carries the next plate itself, but the climb stands on a tower of its own when it starts above the table. ----
      function pathOf(it) { // the middle line on the table: [x, y, lowest, highest point of what is there]
        var key = it.id + it.x + ',' + it.y + ',' + it.z + ',' + it.r;
        if (it.pk !== key) {
          var p = PIECES[it.id], L = (p.frames || p.path).map(function (q) { return [q[0], q[1], q[2]]; }), i;
          if (p.cross) for (i = -75; i <= 75; i += 7.5) L.push([75, i, ROAD_T]);
          if (p.gap) for (i = p.gap[0] + 8; i < p.gap[1]; i += 8) L.push([i, 0, ROAD_T]);
          it.pk = key;
          it.pv = L.map(function (q) { var w = toWorld(it, q[0], q[1], 0); return [w[0], w[1], w[2] + (p.frames ? 0 : p.solid ? isSolidLow(p) : q[2] - ROAD_T), w[2] + q[2] + HEADROOM]; });
        }
        return it.pv;
      }
      function clipsOf(it) { return (PIECES[it.id].sock || []).map(function (s) { var a = placeOf(it, 'L0', s), b = placeOf(it, 'R0', s); return [[a.x, a.y], [b.x, b.y]]; }); }
      // The parts of a piece as [part, x, y, z, turn]. Where two climbs meet at the top, both lose the ledge that carries a flat plate.
      function partsOf(it, M) {
        var p = PIECES[it.id], d = p.end[3], m, q;
        if (!d) return p.parts;
        m = (M || endMap(items))[endKey(ends(it)[d > 0 ? 1 : 0], true)]; q = m && get(m.u);
        if (!q || !PIECES[q.id].end[3] || m.n !== (PIECES[q.id].end[3] > 0 ? 1 : 0)) return p.parts;
        return p.parts.map(function (a) { return PARTS[a[0] + 'x'] ? [a[0] + 'x'].concat(a.slice(1)) : a; });
      }
      function towers(list) { // [{ x, y, a (degrees), n (storeys), u, parts: [[part, y in the tower's frame, z, turn]], bad }]
        var S = {}, carried = {}, all = [];
        function need(x, y, a, n, u) {
          if (n <= 0) return;
          a = ((Math.round(a * 100) / 100) % 180 + 180) % 180;
          var k = Math.round(x * 5 + 0.03) + ',' + Math.round(y * 5 + 0.03) + ',' + Math.round(a), t = S[k];
          if (!t) { t = S[k] = { x: x, y: y, a: a, n: 0, u: u, need: {}, parts: [] }; all.push(t); }
          t.need[n] = 1; if (n > t.n) { t.n = n; t.u = u; }
        }
        list.forEach(function (it) {
          var p = PIECES[it.id], E = ends(it), d = p.end[3];
          if (d) { var e = E[d > 0 ? 1 : 0]; carried[e.x + ',' + e.y + ',' + e.z] = 1; }
        });
        list.forEach(function (it) {
          var p = PIECES[it.id], d = p.end[3], base = it.z + Math.min(0, d);
          ends(it).forEach(function (e, i) {
            var top = d && i === (d > 0 ? 1 : 0);
            if (top) need(e.x * HALF, e.y * HALF, e.o % 2 * 90, base, it.u); // under the high end of the climb itself
            else if (!carried[e.x + ',' + e.y + ',' + e.z]) need(e.x * HALF, e.y * HALF, e.o % 2 * 90, e.z, it.u);
          });
          if (base > 0) (p.joints || []).forEach(function (j) { var w = toWorld(it, j[0], j[1], 0); need(w[0], w[1], j[2] + it.r * 90, base, it.u); });
        });
        all.forEach(function (t) {
          var V = [], n, z;
          list.forEach(function (it) {
            var b = roomBox(it);
            if (t.x < b[0] - 16 || t.x > b[2] + 16 || t.y < b[1] - 16 || t.y > b[3] + 16) return;
            pathOf(it).forEach(function (q) { if (Math.hypot(q[0] - t.x, q[1] - t.y) < 13) V.push(q); });
          });
          var hits = function (lo, hi) { return V.some(function (q) { return q[2] < hi - 0.5 && q[3] > lo; }); };
          for (n = 1; n <= t.n; n++) {
            z = n * LEVEL;
            if (hits(z - 9, z)) { // a climbing road is in the way of the beam
              if (t.need[n]) t.bad = true;
              t.parts.push(['post', LEG, z - LEVEL, 0], ['post', -LEG, z - LEVEL, 180]);
            } else t.parts.push([n === t.n ? 'tower' : hits(z - LEVEL + 1, z - 9) ? 'storey' : 'braced', 0, z - LEVEL, 0]);
          }
        });
        all.forEach(function (t, i) { // tall towers get wide feet where there is room
          if (t.n < 2) return;
          [1, -1].forEach(function (k) {
            var pts = [[-31, LEG], [31, LEG], [-31, LEG + 7], [31, LEG + 7], [-31, LEG + 14], [31, LEG + 14], [-16, LEG + 12], [16, LEG + 12], [-28, LEG + 20], [28, LEG + 20], [0, LEG + 21], [-13, LEG - 5], [13, LEG - 5]].map(function (q) { return spot(t, q[0] * legK, k * q[1]); });
            if (pts.some(function (q) { return onRoad(q, list, 20, 2) || all.some(function (o, j) { return (j !== i && inLeg(o, q, 2)) || (o.feet || []).some(function (f) { return (j !== i || f !== k) && inFoot(o, f, q); }); }); })) return;
            (t.feet = t.feet || []).push(k);
            t.parts.push(['foot', k * LEG, 0, k > 0 ? 0 : 180]);
          });
        });
        return all;
      }
      function spot(t, x, y) { var c = Math.cos(t.a * DEG), s = Math.sin(t.a * DEG); return [t.x + c * x - s * y, t.y + s * x + c * y]; }
      function local(t, q) { var c = Math.cos(t.a * DEG), s = Math.sin(t.a * DEG), x = q[0] - t.x, y = q[1] - t.y; return [c * x + s * y, c * y - s * x]; }
      function inLeg(t, q, g) { var p = local(t, q); return Math.abs(p[0]) < 8 * legK + g && Math.abs(Math.abs(p[1]) - LEG) < 6 + g; }
      function inFoot(t, k, q) { var p = local(t, q); return Math.abs(p[0]) < 31 * legK + 1 && p[1] * k > LEG - 6 && p[1] * k < LEG + 22; }
      function legPoints(t) { var L = []; [-LEG - 6, -LEG, -LEG + 6, LEG - 6, LEG, LEG + 6].forEach(function (y) { L.push(spot(t, -8 * legK, y), spot(t, 8 * legK, y)); }); return L; }
      function onRoad(q, list, high, g) { // is there a road (or one of its clips) over this point, lower than high?
        return list.some(function (it) {
          var b = roomBox(it), r = HW + g;
          if (q[0] < b[0] - 12 || q[0] > b[2] + 12 || q[1] < b[1] - 12 || q[1] > b[3] + 12) return false;
          return pathOf(it).some(function (p) { return p[2] < high && Math.abs(p[0] - q[0]) < r && Math.hypot(p[0] - q[0], p[1] - q[1]) < r; }) || (it.z + Math.min(0, PIECES[it.id].end[3])) * LEVEL < high && clipsOf(it).some(function (c) { return c.some(function (f) { return Math.hypot(f[0] - q[0], f[1] - q[1]) < 12; }); });
        });
      }
      function towersClash(list) { // a leg on somebody's road or in another leg, or a beam in the way of a climb?
        var A = towers(list);
        return A.some(function (t, i) { return t.bad || legPoints(t).some(function (q) { return onRoad(q, list, t.n * LEVEL + 8, 0.3) || A.some(function (o, j) { return j > i && inLeg(o, q, 0.3); }); }); });
      }
      function legsIn(A, q) { // is a tower leg inside the prop?
        var P = PROPS[q.id], b, w;
        if (P.kind === 'road') return false;
        b = sizeOfProp(q.id); w = placeOf(q.it, q.slot);
        return legHits(A, footprint(q)) || A.some(function (t) { return w.z < t.n * LEVEL + 8 && legPoints(t).some(function (p) { var l = local(w, p); return l[0] > b[0] - 3 && l[0] < b[3] + 3 && (P.kind === 'over' ? Math.abs(l[1]) > FACE - 3 && Math.abs(l[1]) < b[4] + 2 : l[1] > -1 && l[1] < b[4] + 3); }); });
      }
      function legHits(A, F) { return A.some(function (t) { return F.some(function (f) { return f[2] < t.n * LEVEL + 8 && (inLeg(t, f, 3) || (f[2] < 22 && (t.feet || []).some(function (k) { return inFoot(t, k, f); }))); }); }); }

      // Why a piece can not go there ('' when it can).
      function whyNot(it, skip) {
        var p = PIECES[it.id], z1 = it.z + p.end[3], others = items.filter(function (o) { return o.u !== skip && o.u !== it.u; });
        if (p.no) return 'Only with up to ' + p.no + ' lanes';
        if (z1 < 0) return it.z ? 'It needs one more level below' : 'Already on the table';
        if (z1 > TOP_LEVEL || it.z > TOP_LEVEL) return 'That is as high as it goes';
        if ((it.id === 'loop' || it.id === 'jump') && it.z > 0) return 'Only on the table';
        if (it.id === 'start' && others.some(function (o) { return o.id === 'start'; })) return 'One start line is enough';
        if (others.some(function (o) { return roadsClash(it, o); })) return 'Another piece is in the way';
        var all = others.concat([it]), tall = all.some(function (o) { return o.z + PIECES[o.id].end[3] > 0 || o.z > 0; });
        if (tall && towersClash(all)) return 'A bridge leg would stand on the road';
        if (others.some(function (o) { return propsOf(o).some(function (q) { return propHits(q, [it]); }); })) return 'A prop is in the way';
        if (tall) { var A = towers(all); if (all.some(function (o) { return propsOf(o).some(function (q) { return legsIn(A, q); }); })) return 'A prop is in the way of a bridge leg'; }
        return '';
      }
      function pieceAt(id, e) { return { u: 0, id: id, x: e.x, y: e.y, z: e.z, r: e.o, props: {} }; }

      // ---- props: every clip-on spot (sock) of a piece has a road slot (r), one over the road (o) and one on each side (L, R) ----
      var propSize;
      function sizeOfProp(id) { // [xmin, ymin, zmin, xmax, ymax, zmax] of the model
        if (!propSize[id]) {
          var b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity], M = meshOfShape('prop', id);
          Object.keys(M).forEach(function (r) { var v = M[r].v; for (var i = 0; i < v.length; i++) { var k = i % 3; if (v[i] < b[k]) b[k] = v[i]; if (v[i] > b[k + 3]) b[k + 3] = v[i]; } });
          propSize[id] = b;
        }
        return propSize[id];
      }
      var FLAT = { straight: 2, left: 1, right: 1, wideleft: 1, wideright: 1, sl: 1, sr: 1 }; // 2: any road prop, 1: small ones only (the road bends)
      function slotsFor(it, id) {
        var P = PROPS[id], p = PIECES[it.id], out = [];
        (p.sock || []).forEach(function (s, i) {
          var used = it.props, high = it.z * LEVEL + s[4];
          if (opt.lanes === 1 && P.act === 'block') return; // nobody could pass
          if (P.stand && (high >= 20 || p.solid)) return; // the tunnel stands on the table
          if (P.deep > 10 && /^hair/.test(it.id)) return; // too deep for the tight, steep bend
          if (P.kind === 'road') { if (FLAT[it.id] === 2 || (FLAT[it.id] === 1 && P.half && P.len <= 34)) out.push('r' + i); } else if (P.kind === 'over') { if (!used['L' + i] && !used['R' + i]) out.push('o' + i); } else if (!used['o' + i] && (high < 20 || P.d <= 24)) out.push('L' + i, 'R' + i);
        });
        return out.filter(function (k) { return !it.props[k]; });
      }
      var driveDir = {}; // u -> 1 or -1: which way the race goes through a piece (ramps and arrows point along)
      function lanesOut(q) { return clamp(q ? q.lane || 0 : 0, 1 - opt.lanes, opt.lanes - 1) * LANE_STEP; } // how far left of the middle a road prop stands
      function placeOf(it, slot, sock) { // where a prop stands: its zero point, its turn (degrees)
        var s = sock || PIECES[it.id].sock[+slot.slice(1)], k = slot[0], w = toWorld(it, s[1], s[2], s[4]), a = it.r * 90 + s[3], q = it.props[slot];
        if (k === 'r') {
          var L = lanesOut(q), back = driveDir[it.u] === -1;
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
        var nx = Math.ceil(Math.min(8, (b[3] - b[0]) / 4)), ny = Math.ceil(Math.min(opt.lanes * 9, (b[4] - b[1]) / 4)), i, j;
        for (i = 0; i <= nx; i++) {
          for (j = 0; j <= ny; j++) {
            x = b[0] + (b[3] - b[0]) * i / nx; y = b[1] + (b[4] - b[1]) * j / ny;
            if (P.kind === 'over' ? Math.abs(y) < FACE + 1 : y < 1) continue; // the clip itself reaches into the road's socket
            out.push([w.x + c * x - s * y, w.y + s * x + c * y, w.z, w.z + b[5]]);
          }
        }
        if (P.kind === 'over') for (y = 8 - HW; y <= HW - 7.9; y += (HW - 8) / 2) out.push([w.x - s * y, w.y + c * y, w.z + 40, w.z + b[5], 1]);
        return out;
      }
      function propHits(q, list) {
        var F = footprint(q);
        return list.some(function (it) {
          var b = roomBox(it), R = pathOf(it), r2 = HW + 1.2;
          return F.some(function (f) {
            if (f[4] && it === q.it) return false;
            if (f[0] < b[0] - 9 || f[0] > b[2] + 9 || f[1] < b[1] - 9 || f[1] > b[3] + 9) return false;
            if (it !== q.it && f[2] < (it.z + 1) * LEVEL && f[3] > it.z * LEVEL && clipsOf(it).some(function (c) { return c.some(function (k) { return Math.hypot(k[0] - f[0], k[1] - f[1]) < 11.5; }); })) return true;
            return R.some(function (r) { return Math.abs(r[0] - f[0]) < r2 && Math.hypot(r[0] - f[0], r[1] - f[1]) < r2 && r[2] < f[3] && f[2] < r[3] - (f[4] ? 12 : 0); });
          });
        });
      }
      function propOk(q) {
        if (PROPS[q.id].kind === 'road') return true;
        if (propHits(q, items)) return false;
        var F = footprint(q);
        if (legsIn(towers(items), q)) return false;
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
      var lengths;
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
        if (a.z !== b.z || opt.hills) SET = SET.concat(['up', 'down', 'upleft', 'upright', 'downleft', 'downright', 'steepup', 'steepdown']);
        if (Math.abs(a.z - b.z) > 1) SET = SET.concat(['hairupleft', 'hairupright', 'hairdownleft', 'hairdownright']);
        SET = SET.filter(function (k) { return !PIECES[k].no; });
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
        { id: 'cliff', name: 'Cliff climb', note: 'three levels up', list: 'start:o0=gantry|steepup|straight:r0=boost|wideleft:R1=flags|steepup|wideleft|steepup|straight:o0=arch|downleft|steepdown|steepdown|left' },
        { id: 'spiral', name: 'Sky spiral', note: 'four levels up', list: 'start:o0=gantry|straight:r0=boost,R0=flags|hairupleft:R1=tyres|hairupleft|hairupleft|hairupleft|straight:o0=fire|wideleft|wideleft|steepdown|steepdown|downleft|steepdown|left:R0=rocket' },
        { id: 'sky', name: 'Top of the world', note: 'six levels up', list: 'start:R0=rocket|hairupleft|hairupleft|hairupleft|hairupleft|hairupleft|hairupleft|straight:r0=star,o0=fire|steepdown|steepdown|wideright:L0=flags|steepdown|hairdownright|left|sr:r0=star|down|hairdownright' },
        { id: 'tile', hidden: true, list: 'loop' } // for the homepage picture, with a car on it (config.js)
      ];
      function setProps(it, txt) { // 'r0=star/1,R0=stand'
        txt.split(',').forEach(function (q) { var m = /^([roLR]\d)=(\w+)(?:\/(-?\d))?$/.exec(q.trim()); if (m && PROPS[m[2]] && slotsFor(it, m[2]).indexOf(m[1]) >= 0) { it.props[m[1]] = { id: m[2], lane: +m[3] || 0 }; } });
      }
      function canMake(id) { // some tracks need pieces that a wide road does not have, or lie too close together for it
        var keep = items, u = uid, D = READY.filter(function (r) { return r.id === id; })[0], ok = !!D && D.list.split('|').every(function (t) { return !PIECES[t.split(':')[0]].no; }) && !!readyMade(id);
        ok = ok && items.every(function (it) { return !whyNot(it); }); items = keep; uid = u; route();
        return ok;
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
        var BAG = ['straight', 'straight', 'left', 'left', 'right', 'wideleft', 'wideleft', 'wideright', 'bankleft', 'bankright', 'sl', 'sr', 'hump', 'jump', 'loop', 'up', 'upleft', 'upright', 'steepup', 'hairupleft', 'hairupright', 'down', 'down', 'downleft', 'downright', 'steepdown', 'hairdownleft', 'hairdownright'], keep = snapshot(), t, k, best = null;
        for (t = 0; t < 24; t++) {
          newTrack();
          var e = ends(items[0])[1], n = 5 + Math.floor(rnd() * 6), used = {};
          put('straight', e); e = ends(items[1])[1];
          for (k = 0; k < n; k++) {
            for (var j = 0; j < 12; j++) {
              var id = BAG[Math.floor(rnd() * BAG.length)], it = pieceAt(id, e);
              if ((used[id] && /jump|loop|hump/.test(id)) || (e.z > 0 && k > n - 3 && !/down/.test(id))) continue;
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
        var E = endMap(items);
        items.forEach(function (it) { partsOf(it, E).forEach(function (q) { add('part', q[0], 1); }); (PIECES[it.id].extra || []).forEach(function (q) { add('part', q[0], q[1]); }); });
        towers(items).forEach(function (t) { t.parts.forEach(function (q) { add('part', q[0], 1); }); });
        items.forEach(function (it) { propsOf(it).forEach(function (q) { add('prop', q.id, 1); }); });
        return out;
      }
