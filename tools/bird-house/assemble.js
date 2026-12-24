      // =======================================================================
      // Putting it together (source: tools/bird-house/assemble.js): blocks to storeys, storeys and roofs to print pieces, parts onto both.
      // =======================================================================
      var LIB = window.MM_BIRD_PARTS || { q: 1, parts: [] }, PART = {};
      LIB.parts.forEach(function (d) { PART[d.id] = d; });
      function bytes(s, A) {
        var b = atob(s), u = new Uint8Array(b.length), i;
        for (i = 0; i < u.length; i++) u[i] = b.charCodeAt(i);
        return new A(u.buffer);
      }
      function partMesh(def) { // unpack once: flat triangles and smooth normals per colour
        if (!def.mesh) def.mesh = def.g.map(function (g) {
          var v = bytes(g.v, Int16Array), idx = bytes(g.i, Uint16Array), pos = new Float32Array(idx.length * 3), i;
          for (i = 0; i < idx.length; i++) { pos[i * 3] = v[idx[i] * 3] / LIB.q; pos[i * 3 + 1] = v[idx[i] * 3 + 1] / LIB.q; pos[i * 3 + 2] = v[idx[i] * 3 + 2] / LIB.q; }
          return { c: g.c, pos: pos, nor: normalsOf(pos, 42) };
        });
        return def.mesh;
      }
      // A part that bends round a tower or follows a roof is first cut into strips, so its flat faces can bend too.
      function strips(def, round) {
        var key = round ? 'bent' : 'draped';
        if (!def[key]) def[key] = partMesh(def).map(function (g) { var a = cutAt(g, 0, 3.5); return round ? a : cutAt(a, 2, 3.5); });
        return def[key];
      }
      function cutAt(g, axis, step) {
        var pos = [], nor = [], i, k;
        function mix(a, b, at) { // the same point from both sides of an edge
          var swap = a[0] !== b[0] ? a[0] > b[0] : a[1] !== b[1] ? a[1] > b[1] : a[2] > b[2], q;
          if (swap) { q = a; a = b; b = q; }
          var f = (at - a[axis]) / (b[axis] - a[axis]), o = a.map(function (v, j) { return v + (b[j] - v) * f; });
          o[axis] = at; return o;
        }
        function put(t) {
          var lo = Math.min(t[0][axis], t[1][axis], t[2][axis]), hi = Math.max(t[0][axis], t[1][axis], t[2][axis]), at = (Math.floor((lo + 1e-4 - 0.037) / step) + 1) * step + 0.037, j;
          if (at >= hi - 1e-4) { t.forEach(function (v) { pos.push(v[0], v[1], v[2]); nor.push(v[3], v[4], v[5]); }); return; }
          var low = [], high = [];
          for (j = 0; j < 3; j++) {
            var a = t[j], b = t[(j + 1) % 3], da = a[axis] - at, db = b[axis] - at;
            if (Math.abs(da) < 1e-4) { low.push(a); high.push(a); } else (da < 0 ? low : high).push(a);
            if (Math.abs(da) >= 1e-4 && Math.abs(db) >= 1e-4 && da * db < 0) { var m = mix(a, b, at); low.push(m); high.push(m); }
          }
          for (j = 2; j < low.length; j++) { var q2 = [low[0], low[j - 1], low[j]]; q2.forEach(function (v) { pos.push(v[0], v[1], v[2]); nor.push(v[3], v[4], v[5]); }); }
          for (j = 2; j < high.length; j++) put([high[0], high[j - 1], high[j]]);
        }
        for (i = 0; i < g.pos.length; i += 9) { var t = []; for (k = 0; k < 9; k += 3) t.push([g.pos[i + k], g.pos[i + k + 1], g.pos[i + k + 2], g.nor[i + k], g.nor[i + k + 1], g.nor[i + k + 2]]); put(t); }
        return { c: g.c, pos: new Float32Array(pos), nor: new Float32Array(nor) };
      }
      function scaleOf(p, bit) { return p.cell / UNIT * bit.size / 100; }
      function cutWidth(p, bit) { // the width a hole really gets: it has to fit its wall
        var c = CUTS[bit.type], b = byId(S.blocks, bit.on), w = c.w * bit.size / 100, room = b && isRound(b.kind) ? p.cell * 0.62 : p.cell - 2 * Math.max(CORNER + 1, p.wall + 2.5), box = cutBox(bit.type, 1);
        return Math.max(4, Math.min(w, room, (p.height - FLOOR - 7 - slopeOver(bit)) / (box.hi - box.lo)));
      }
      function reachOf(p, bit) { // the part's box round its middle: how far left, right, down and up
        if (CUTS[bit.type]) { var w = cutWidth(p, bit), q = cutBox(bit.type, w), f = CUTS[bit.type].face ? 1.2 : CUTS[bit.type].frame ? 4.1 : 0; return { x0: -q.half - f, x1: q.half + f, y0: q.lo - f, y1: q.hi + f, frame: f, cut: true }; }
        var d = PART[bit.type], k = scaleOf(p, bit), r = Math.max(-d.lo[0], d.hi[0], -d.lo[2], d.hi[2]) * k;
        return { x0: d.lo[0] * k, x1: d.hi[0] * k, y0: d.lo[1] * k, y1: d.hi[1] * k, r: r };
      }

      // The plan: who stands where, before any geometry. The builder's ghosts and rules use it as well.
      function planOf(p) {
        var P = { p: p, level: {}, cell: {}, regions: [], roofs: roofPlan(), base: 0 }, centre = centreOf(p), l, i;
        P.centre = centre;
        S.blocks.forEach(function (b) { var k = b.x + ',' + b.z, c = P.cell[k] = P.cell[k] || []; P.level[b.id] = c.length; c.push(b); });
        P.at = function (x, z, lv) { return (P.cell[x + ',' + z] || [])[lv] || null; };
        P.count = function (x, z) { return (P.cell[x + ',' + z] || []).length; };
        P.garden = p.base >= 1 || S.bits.some(function (b) { return b.at === 'ground'; });
        P.base = P.garden ? 3.2 : 0;
        P.regionOf = {};
        for (l = 0; l < GRID.high; l++) {
          S.blocks.forEach(function (b) {
            if (P.level[b.id] !== l || P.regionOf[b.id]) return;
            var reg = { id: b.id, level: l, kind: b.kind, round: isRound(b.kind), skin: b.skin, color: b.color, color2: b.color2, cells: [], blocks: [] }, todo = [b], q;
            P.regions.push(reg);
            function lone(c) { var u = P.at(c.x, c.z, l - 1); return isOpen(c.kind) || isRound(c.kind) || p.inside >= 1 || (u && isRound(u.kind)); }
            while (todo.length) {
              q = todo.pop(); if (P.regionOf[q.id]) continue;
              P.regionOf[q.id] = reg; reg.cells.push([q.x, q.z]); reg.blocks.push(q); reg.id = Math.min(reg.id, q.id);
              if (lone(q)) continue;
              SIDES.forEach(function (s) { var m = P.at(q.x + s.n[0], q.z + s.n[1], l); if (m && !P.regionOf[m.id] && m.kind === 'room' && q.kind === 'room' && !lone(m) && m.skin === q.skin && m.color === q.color && m.color2 === q.color2) todo.push(m); });
            }
          });
        }
        // the neighbour this block opens into: with one big room every closed room does, whatever its walls look like. Two open porches have their arches already.
        P.linked = function (b, side) {
          var s = SIDES[side], m = p.inside < 1 ? P.at(b.x + s.n[0], b.z + s.n[1], P.level[b.id]) : null;
          return m && P.regionOf[m.id] !== P.regionOf[b.id] && !(isOpen(m.kind) && isOpen(b.kind)) ? m : null;
        };
        P.wayW = function (a, b) { return isRound(a.kind) || isRound(b.kind) ? p.cell * 0.4 : p.cell - 2 * (CORNER + 4); };
        // a side wall is out of reach where a neighbour stands or a neighbour's roof leans on it
        P.blocked = function (x, z, lv, side) {
          var s = SIDES[side], nx = x + s.n[0], nz = z + s.n[1], n = P.count(nx, nz);
          return n > lv || (n === lv && lv > 0 && !!P.roofs.owner[nx + ',' + nz]);
        };
        P.eave = {};
        // eaves: none where a neighbour is in the way
        var order = S.roofs.filter(function (r) { return P.roofs[r.id]; }).sort(function (a, b) { return P.roofs[a.id].level - P.roofs[b.id].level; }), peak = {};
        order.forEach(function (r) {
          var q = P.roofs[r.id], def = ROOFS[r.style], full = Math.min(p.eave * (def.eave || 1), 16);
          if (def.deck) full = Math.min(full, 3);
          q.e = SIDES.map(function (s) {
            var x, z, hit = false;
            for (x = q.x0; x <= q.x1; x++) for (z = q.z0; z <= q.z1; z++) {
              var nx = x + s.n[0], nz = z + s.n[1];
              if (nx >= q.x0 && nx <= q.x1 && nz >= q.z0 && nz <= q.z1) continue;
              var n = P.count(nx, nz), own = P.roofs.owner[nx + ',' + nz];
              if (n >= q.level || (own && P.roofs[own] && n < q.level && P.base + n * p.height + (peak[own] || 0) > P.base + q.level * p.height - 1)) hit = true;
            }
            return hit ? -0.35 : full;
          });
          if (q.round && !def.ridge && q.e.some(function (e) { return e < 0; })) q.e = [-0.35, -0.35, -0.35, -0.35];
          q.shape = shapeOf(r, q, p); peak[r.id] = q.shape.height;
          var a = centre(q.x0, q.z0), b = centre(q.x1, q.z1);
          q.c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; q.y = P.base + q.level * p.height;
        });
        SLOPES = {};
        S.bits.forEach(function (bit) { var f = isDeck(bit.type) && deckFrame(P, bit); if (f && f.deck.up) (SLOPES[f.block.id] = SLOPES[f.block.id] || []).push({ side: f.side, a0: f.a0, k: p.cell / f.r, h: f.deck.D * 1.05 + 1, ring: f.deck.ring }); });
        return P;
      }
      var keep = {}, used = {}, shapeCount = 0;
      function memo(key, make) { used[key] = keep[key] || (keep[key] = make()); return used[key]; }
      function forget() { Object.keys(keep).forEach(function (k) { if (!used[k]) delete keep[k]; }); used = {}; }
      function shapeOf(r, q, p) {
        var spec = { style: r.style, cover: r.cover || ROOFS[r.style].cover, w: (q.x1 - q.x0 + 1) * p.cell, d: (q.z1 - q.z0 + 1) * p.cell, round: q.round, e: q.e, turn: r.turn, k: p.cell / UNIT };
        return memo('roof' + JSON.stringify(spec), function () {
          var s = roofShape(spec);
          ['main', 'tiles', 'trim', 'ends'].forEach(function (k) { s[k] = s[k].length ? concat(s[k]) : null; });
          return s;
        });
      }

      // Where a part sits, in the coordinates of the piece it belongs to. null: it has nowhere to be.
      function frameOf(P, bit) {
        if (isDeck(bit.type)) return deckFrame(P, bit);
        var p = P.p, r = reachOf(p, bit), H = p.height, b, lv, c, s;
        if (bit.at === 'ground') return { piece: 'base', p: [bit.x * p.cell, P.base, bit.z * p.cell], yaw: bit.turn || 0, floor: function () { return P.base; } };
        if (bit.at === 'roof') {
          var rf = byId(S.roofs, bit.on), q = rf && P.roofs[rf.id];
          if (!q) return null;
          c = P.centre(rf.x, rf.z);
          var sh = q.shape, lies = PART[bit.type].on.indexOf('wall') >= 0, m = lies ? Math.max(r.x1, -r.x0, r.y1, -r.y0) + 2 : r.r * 0.85 + (sh.flat ? 3 : 1);   // stay clear of the eaves
          var inset = function (v, k) { var a = sh.lo[k] + m, b = sh.hi[k] - m; return a > b ? (a + b) / 2 : clamp(v, a, b); };
          var x = inset(c[0] - q.c[0] + bit.x * p.cell, 0), z = inset(c[1] - q.c[1] + bit.z * p.cell, 1);
          if (q.round) { var far = Math.hypot(x, z), most = Math.max(0, sh.hi[0] - m); if (far > most) { x *= most / far; z *= most / far; } }
          var t = sh.surf(x, z), n = t.n;
          if (!lies) return { piece: 'roof' + rf.id, p: [x, t.y, z], yaw: bit.turn || 0, floor: function (a, d) { return sh.surf(clamp(a, sh.lo[0], sh.hi[0]), clamp(d, sh.lo[1], sh.hi[1])).y; } };
          var side = Math.hypot(n[0], n[2]) < 0.05 ? [1, 0, 0] : [n[2] / Math.hypot(n[0], n[2]), 0, -n[0] / Math.hypot(n[0], n[2])], up = [n[1] * side[2] - n[2] * side[1], n[2] * side[0] - n[0] * side[2], n[0] * side[1] - n[1] * side[0]];
          return { piece: 'roof' + rf.id, p: [x, t.y, z], n: n, t: side, u: up, back: function (a, d) { return Math.max(0.4, sh.surf(clamp(a, sh.lo[0], sh.hi[0]), clamp(d, sh.lo[1], sh.hi[1])).y - 0.9); } };
        }
        b = byId(S.blocks, bit.on);
        if (b) {
          lv = P.level[b.id];
          if (isOpen(b.kind)) return null;
          c = P.centre(b.x, b.z);
          var lo = Math.max(0.3 - r.y0, r.cut ? FLOOR + 2.4 - r.y0 - r.frame : 0), hi = H - (r.cut ? 0.4 : 0.6) - r.y1 - slopeOver(bit), y = clamp(bit.v * H, lo, Math.max(lo, hi));
          if (isRound(b.kind)) {
            var R = p.cell / 2 + WALL_GROW, half = Math.PI * R, u = bit.u * p.cell, a;
            if (r.cut) u = clamp(u, -half - r.x0 + 1, half - r.x1 - 1);
            a = u / R;
            if (r.cut) SIDES.forEach(function (sd, k) { // bird doors move aside for the way into the next room
              if (!P.linked(b, k)) return;
              var d = a - WAY_AT[k], room = (P.wayW(b, P.linked(b, k)) / 2 + r.x1 + 2.5) / R; d = Math.atan2(Math.sin(d), Math.cos(d));
              if (Math.abs(d) > 0.72 && Math.abs(d) < room) { a = WAY_AT[k] + (d < 0 ? -room : room); u = Math.atan2(Math.sin(a), Math.cos(a)) * R; a = u / R; }
            });
            if (SIDES.some(function (sd, k) { var d = a - [0, Math.PI / 2, Math.PI, -Math.PI / 2][k]; d = Math.atan2(Math.sin(d), Math.cos(d)); return Math.abs(d) < (r.cut && P.linked(b, k) ? (P.wayW(b, P.linked(b, k)) / 2 + r.x1 + 2.4) / R : 0.72) && P.blocked(b.x, b.z, lv, k); })) return null;
            return { piece: 'level', level: lv, block: b, round: true, r: R, a0: a, c: c, p: [c[0] + R * Math.sin(a), y, c[1] + R * Math.cos(a)], n: [Math.sin(a), 0, Math.cos(a)], t: [Math.cos(a), 0, -Math.sin(a)], u: [0, 1, 0], along: u };
          }
          if (P.blocked(b.x, b.z, lv, bit.side)) return null;
          s = SIDES[bit.side];
          var reg = P.regionOf[b.id], open = function (dir) { var g = P.at(b.x + s.t[0] * dir, b.z + s.t[1] * dir, lv); return !!g && P.regionOf[g.id] === reg && !P.blocked(g.x, g.z, lv, bit.side); }, edge = r.cut ? Math.max(CORNER + 0.5, p.wall + 1.5) - r.frame : 1;
          var u0 = open(-1) ? -p.cell / 2 : Math.min(0, -p.cell / 2 + edge - r.x0), u1 = open(1) ? p.cell / 2 : Math.max(0, p.cell / 2 - edge - r.x1), uu = clamp(bit.u * p.cell, u0, u1), g = p.cell / 2 + WALL_GROW;
          return { piece: 'level', level: lv, block: b, side: bit.side, along: uu, p: [c[0] + s.n[0] * g + s.t[0] * uu, y, c[1] + s.n[1] * g + s.t[1] * uu], n: [s.n[0], 0, s.n[1]], t: [s.t[0], 0, s.t[1]], u: [0, 1, 0] };
        }
        rf = byId(S.roofs, bit.on); q = rf && P.roofs[rf.id];
        if (!q || !q.shape.gable) return null;
        var G = q.shape.gable, sdn = (G.along === 'x' ? (bit.side === 1 ? 1 : 3) : (bit.side === 2 ? 2 : 0)); s = SIDES[sdn];   // the gable end itself
        if (P.p && q.e[sdn] < 0) return null;
        var topY = G.top(G.cb), yy = clamp(bit.v * H, 0.3 - r.y0, Math.max(0.3 - r.y0, topY - r.y1 * 1.1)), ub = bit.u * p.cell, lim = 0, k2;
        for (k2 = 0; k2 < 40; k2++) if (G.top(G.cb + k2) > yy + r.y1 * 0.8 && G.top(G.cb + k2 + r.x1) > yy) lim = k2;
        ub = clamp(ub, -lim, lim);
        return { piece: 'roof' + rf.id, gable: true, side: sdn, along: ub, p: [s.n[0] ? s.n[0] * (G.wa) : s.t[0] * ub + (G.along === 'z' ? G.cb : 0), yy, s.n[1] ? s.n[1] * (G.wa) : s.t[1] * ub + (G.along === 'x' ? G.cb : 0)], n: [s.n[0], 0, s.n[1]], t: [s.t[0], 0, s.t[1]], u: [0, 1, 0] };
      }

      // The coloured meshes of a stamped part (or the frame round a hole).
      function bitMeshes(P, bit, f) {
        if (f.deck) return deckMeshes(P, bit, f);
        var p = P.p, name = 'part' + bit.id, at, out;
        if (CUTS[bit.type]) {
          var c = CUTS[bit.type], w = cutWidth(p, bit);
          if (!c.frame) return [];
          at = mapper(f);
          if (c.face) { // a heart with the door in it: rays from the middle, ring by ring, so it bends round a tower too
            var outer = c.face(w), hole = c.make(w)[0], rim = outer.map(function (q) { var d = Math.hypot(q[0], q[1]) || 1, x = q[0] / d, y = q[1] / d, r = hole.w / 2, t; for (t = 0; t < 40; t += 0.05) { var u = x * t; if (Math.abs(u) > r || y * t > hole.hi(u) || y * t < hole.lo(u)) break; } return [x * t, y * t]; });
            var mix = function (f2, z) { return outer.map(function (q, i) { return at(rim[i][0] + (q[0] - rim[i][0]) * f2, rim[i][1] + (q[1] - rim[i][1]) * f2, z); }); }, wide = widened(outer, 1.2).map(function (q) { return at(q[0], q[1], 0); }), deep = widened(outer, 1.2).map(function (q) { return at(q[0], q[1], -1.2); });
            return [{ name: name, color: bit.color || '#f59ab8', pos: concat([band([mix(0.02, -1.2), mix(0.02, 2.2), mix(0.35, 2.2), mix(0.7, 2.2), mix(1, 1.6), wide, deep, mix(0.7, -1.2), mix(0.35, -1.2)])]) }];
          }
          var loop = cutLoop(c.outline ? c.outline(w) : c.make(w)[0], 22);
          var bandOf = [[0.02, -1.2], [0.02, 2.1], [1.5, 2.1], [4.1, 0], [4.1, -1.2]].map(function (q) { return widened(loop, q[0]).map(function (v) { return at(v[0], v[1], q[1]); }); });
          out = [band(bandOf)];
          if (bit.type === 'hole_window') out.push(box(at, -1.1, -w / 2 - 0.5, -2.4, 1.1, w * 0.5 * 1.55 + 0.6, 1.4));
          return [{ name: name, color: bit.color || '#fbf7ee', pos: concat(out) }];
        }
        var def = PART[bit.type], k = scaleOf(p, bit), a = (f.yaw || 0) * DEG, ca = Math.cos(a), sa = Math.sin(a), stand = f.floor;
        at = stand ? null : mapper(f);
        return (f.round ? strips(def, true) : f.piece !== 'base' && stand && !P.roofs[bit.on].shape.flat ? strips(def, false) : partMesh(def)).map(function (g, gi) {
          var n = g.pos.length, pos = new Float32Array(n), nor = new Float32Array(n), i, q;
          for (i = 0; i < n; i += 3) {
            var x = g.pos[i] * k, y = g.pos[i + 1] * k, z = g.pos[i + 2] * k, u = g.nor[i], v = g.nor[i + 1], w2 = g.nor[i + 2];
            if (stand) { // follow the slope: the bottom goes down into the roof, nothing pokes through it
              var X = f.p[0] + x * ca + z * sa, Z = f.p[2] - x * sa + z * ca, lim = stand(X, Z) - 1.3, Y = f.p[1] + y;
              if (y < 0.45 * k) Y = lim + y * 0.2; else if (Y < lim + 0.2) Y = lim + 0.1 + (Y - lim) * 0.02;
              pos[i] = X; pos[i + 1] = Math.max(Y, 0.4 + y * 0.01); pos[i + 2] = Z;
              nor[i] = u * ca + w2 * sa; nor[i + 1] = v; nor[i + 2] = -u * sa + w2 * ca;
            } else {
              q = at(x, y, Math.max(z, -1.3)); pos[i] = q[0]; pos[i + 1] = f.back && z < 0 ? Math.min(q[1], f.back(q[0], q[2])) : q[1]; pos[i + 2] = q[2];
              if (f.round) { var an = f.a0 + x / f.r, s1 = Math.sin(an), c1 = Math.cos(an); nor[i] = u * c1 + w2 * s1; nor[i + 1] = v; nor[i + 2] = -u * s1 + w2 * c1; }
              else for (q = 0; q < 3; q++) nor[i + q] = f.t[q] * u + f.u[q] * v + f.n[q] * w2;
            }
          }
          return { name: name + (gi ? '_' + gi : ''), color: (gi ? bit.tints && bit.tints[gi] : bit.color) || g.c, pos: pos, nor: nor };
        });
      }

      // The way from one block into the next: a pointed arch, w wide. Between round and flat walls a short throat closes the gap.
      var WAY_AT = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
      function wayHole(w, H, sill) { return { c: 0, w: w, lo: function () { return sill; }, hi: function (u) { return H - 5.5 - Math.abs(u) * 1.02; } }; }
      function throat(c, side, C, R, h, round, round2) {
        var s = SIDES[side], n = 24, inner = [], outer = [], i, u, k = 1 + 4 / h.w;
        function face(x, r) { return (r ? Math.sqrt(R * R - x * x) - C / 2 : WALL_GROW) - 1; }
        function at(q, z) { return [c[0] + s.n[0] * (C / 2 + z) + s.t[0] * q[0], q[1], c[1] + s.n[1] * (C / 2 + z) + s.t[1] * q[0]]; }
        for (i = 0; i <= n; i++) { u = (i / n - 0.5) * h.w; inner.push([u * 0.998, h.lo(u) + 0.03]); outer.push([u * k, 0]); }
        for (i = n; i >= 0; i--) { u = (i / n - 0.5) * h.w; inner.push([u * 0.998, h.hi(u) - 0.03]); outer.push([u * k, h.hi(u) + 2.4]); }
        return band([[inner, 0], [inner, 1], [outer, 1], [outer, 0]].map(function (q) { return q[0].map(function (v) { return at(v, q[1] ? -face(v[0], round2) : face(v[0], round)); }); }));
      }

      // One connected stretch of rooms on one storey.
      function regionShape(P, reg, cuts) {
        var p = P.p, H = p.height, C = p.cell, W = p.wall, out = { wall: [], cover: [], inner: [] }, centre = P.centre, one = reg.cells[0], c = centre(one[0], one[1]), R0 = C / 2 + WALL_GROW;
        var lower = P.at(one[0], one[1], reg.level - 1), lowRound = lower ? isRound(lower.kind) : reg.round, onAir = reg.level === 0 && !P.garden;
        var skin = SKINS[reg.skin] || SKINS.plain, relief = !isOpen(reg.kind) && skin.relief ? skin.relief(H) : null, breaks = !isOpen(reg.kind) && skin.breaks ? skin.breaks(H) : [], holeList = [], keepOff = [];
        var loops = reg.round ? null : runsOf(reg.cells, C, centre), seam = -Math.PI * R0;
        var ways = []; reg.blocks.forEach(function (b) { SIDES.forEach(function (s, k) { var m = P.linked(b, k); if (m) ways.push({ b: b, m: m, side: k }); }); });
        function runOf(cell, side) { var hit = null; loops.forEach(function (runs, li) { runs.forEach(function (r, ri) { r.edges.forEach(function (e) { if (e.cell[0] === cell[0] && e.cell[1] === cell[1] && e.side === undefined && r.side === side) hit = { loop: li, run: ri, off: e.off }; }); }); }); return hit; }
        function addHole(li, run, mid, y, h, frame) {
          var i, us = [], n = 22;
          for (i = 0; i <= n; i++) us.push(mid + h.c + (i / n - 0.5) * h.w);
          (h.at || []).forEach(function (q) { us.push(mid + h.c - q, mid + h.c + q); });
          holeList.push({ loop: li, run: run, u0: mid + h.c - h.w / 2, u1: mid + h.c + h.w / 2, us: us, lo: function (u) { return y + h.lo(clamp(u - mid - h.c, -h.w / 2, h.w / 2)); }, hi: function (u) { return y + h.hi(clamp(u - mid - h.c, -h.w / 2, h.w / 2)); }, frame: frame });
        }
        // bird doors
        cuts.forEach(function (q) {
          var def = CUTS[q.bit.type], w = cutWidth(p, q.bit), b = cutBox(q.bit.type, w), m = def.face ? 1.5 : def.frame ? 4.4 : 1.2, at = reg.round ? { loop: 0, run: 0, off: 0 } : runOf([q.f.block.x, q.f.block.z], q.f.side);
          if (!at) return;
          def.make(w).forEach(function (h) { addHole(at.loop, at.run, at.off + q.f.along, q.f.p[1], h, m); });
          keepOff.push({ loop: at.loop, run: at.run, u0: at.off + q.f.along - w / 2 - m, u1: at.off + q.f.along + w / 2 + m, y0: q.f.p[1] + b.lo - m, y1: q.f.p[1] + b.hi + m });
        });
        // the ways into the rooms next door: pointed arches through both walls
        ways.forEach(function (q) {
          if (isOpen(q.b.kind)) return; // a porch has its own arches
          var w = P.wayW(q.b, q.m), sill = isOpen(q.m.kind) ? FLOOR + 7 : FLOOR + 0.4, at = reg.round ? { loop: 0, run: 0, off: WAY_AT[q.side] * R0 } : runOf([q.b.x, q.b.z], q.side), h = wayHole(w, H, sill);
          if (!at) return;
          addHole(at.loop, at.run, at.off, 0, h, 0);
          keepOff.push({ loop: at.loop, run: at.run, u0: at.off - w / 2 - 0.6, u1: at.off + w / 2 + 0.6, y0: 0, y1: H - 4.5 });
          if (reg.round || isRound(q.m.kind)) { if (!(reg.round && isRound(q.m.kind)) || isOpen(q.m.kind) || q.b.id < q.m.id) out.wall.push(throat(c0Of(q.b), q.side, C, R0, h, reg.round, isRound(q.m.kind))); }
        });
        function c0Of(b) { return centre(b.x, b.z); }
        // the open sides of a porch: arches that close at 45 degrees
        if (isOpen(reg.kind)) {
          var beside = SIDES.map(function (s) { return p.inside < 1 && !!P.at(one[0] + s.n[0], one[1] + s.n[1], reg.level); }), fb = beside[0] || beside[2], lr = beside[1] || beside[3], n = reg.round ? (fb && lr ? 4 : 6) : 4, first = reg.round && fb ? 0 : 0.5; // a gazebo turns its arches towards the rooms next to it
          var w = reg.round ? TAU * R0 / n - 8 : C - 2 * (CORNER + 4), i;
          var arch = { c: 0, w: w, lo: function () { return 0; }, hi: function (u) { return H - 5.5 - (FLOOR + 7) - Math.abs(u) * 1.02; } };
          for (i = 0; i < n; i++) {
            if (reg.round) addHole(0, 0, -Math.PI * R0 + (i + first) * TAU * R0 / n, FLOOR + 7, arch, 0);
            else { if (!P.linked(reg.blocks[0], i) && P.at(one[0] + SIDES[i].n[0], one[1] + SIDES[i].n[1], reg.level) && !isOpen(P.at(one[0] + SIDES[i].n[0], one[1] + SIDES[i].n[1], reg.level).kind)) continue; var q = runOf(one, i); addHole(q.loop, q.run, q.off, FLOOR + 7, arch, 0); }
          }
        }
        if (reg.round) { // the seam goes where no hole is
          var best = -1, tries;
          for (tries = 0; tries < 32; tries++) { var su = -Math.PI * R0 + tries * TAU * R0 / 32, room2 = holeList.reduce(function (m, h) { var mid = (h.u0 + h.u1) / 2, d = Math.abs(mid - su) % (TAU * R0); d = Math.min(d, TAU * R0 - d) - (h.u1 - h.u0) / 2; return Math.min(m, d); }, 20); if (room2 > best + 0.01) { best = room2; seam = su; } }
          holeList.forEach(function (h) { while (h.u0 < seam) turnHole(h, TAU * R0); while (h.u0 >= seam + TAU * R0) turnHole(h, -TAU * R0); });
        }
        function turnHole(h, by) { var lo = h.lo, hi = h.hi; h.u0 += by; h.u1 += by; h.us = h.us.map(function (u) { return u + by; }); h.lo = function (u) { return lo(u - by); }; h.hi = function (u) { return hi(u - by); }; }
        function walks(joints) { // the outer walk(s), with every point the holes and joints need
          if (reg.round) { var ex = []; holeList.forEach(function (h) { ex = ex.concat(h.us); }); if (joints) { var nj = Math.round(TAU * R0 / joints), k; for (k = 0; k < nj; k++) ex.push.apply(ex, jointAt(seam + (k + 0.5) * TAU * R0 / nj)); } return [circleWalk(c[0], c[1], R0, 64, ex, seam)]; }
          return loops.map(function (runs, li) {
            var extra = runs.map(function (r, ri) { var l = [], k; holeList.forEach(function (h) { if (h.loop === li && h.run === ri) l = l.concat(h.us); }); if (joints) { var m = Math.round(r.len / joints); for (k = 1; k < m; k++) l = l.concat(jointAt(k * r.len / m)); } return l; });
            return walk(runs, CORNER, WALL_GROW, extra);
          });
        }
        function jointAt(u) { return [u - 0.75, u - 0.35, u + 0.35, u + 0.75]; }
        var full = walks(skin.joints && !isOpen(reg.kind) ? skin.joints : 0);
        if (skin.joints) full.forEach(function (w3, li) { w3.forEach(function (q) { var len = reg.round ? TAU * R0 : q.run < 0 ? 0 : loops[li][q.run].len, m = Math.round(len / skin.joints), s = len / m, d = q.run < 0 ? 9 : reg.round ? Math.abs((((q.u - seam) / s) % 1) - 0.5) * s : Math.abs(((q.u / s + 0.5) % 1) - 0.5) * s; q.groove = d < 0.4; }); });
        var y0 = onAir ? 0 : GROOVE_H;
        full.forEach(function (w4, li) { out.wall.push(wall(w4, y0, H, W, holeList.filter(function (h) { return h.loop === li; }), relief, breaks)); });

        // floor, groove, and the way through to the room below
        var plain = reg.round ? [circleWalk(c[0], c[1], R0, 64)] : loops.map(function (runs) { return walk(runs, CORNER, WALL_GROW); });
        var over = p.inside < 1 && !isOpen(reg.kind) && reg.level > 0 ? reg.blocks.filter(function (b) { var u = P.at(b.x, b.z, reg.level - 1); return u && !isOpen(u.kind); }) : [], hatch = over.length > 0;
        function ringOf(kind, d) { return kind === 'round' ? [disc(c[0], c[1], R0 - d, 64)] : reg.round || lowRound ? [rectWalk(c[0] - R0 + d, c[1] - R0 + d, c[0] + R0 - d, c[1] + R0 - d, Math.max(0.8, CORNER - d), 5).map(function (q) { return [q[0], q[1]]; })] : plain.map(function (q) { return inside(q, d); }); }
        var own = reg.round ? 'round' : 'square', low = onAir || reg.level === 0 ? own : lowRound ? 'round' : 'square', edge = own === 'round' && low === 'round' ? 'round' : 'square';
        var open = !hatch ? null : over.length === reg.blocks.length && (reg.round || loops.length === 1) ? ringOf(own === 'round' || low === 'round' ? 'round' : 'square', FLOOR) : hatches(), drains = [];
        function hatches() { // only part of this floor stands on closed rooms, or it is a ring of rooms: open what can be opened
          var some = runsOf(over.map(function (b) { return [b.x, b.z]; }), C, centre), one2 = some.length === 1 && loops.length === 1;
          return one2 ? [inside(walk(some[0], CORNER, WALL_GROW), FLOOR)] : over.map(function (b) { var m = centre(b.x, b.z), h = C / 2 - FLOOR; return rectWalk(m[0] - h, m[1] - h, m[0] + h, m[1] + h, 2, 4).map(function (q) { return [q[0], q[1]]; }); });
        }
        if (!hatch && p.drain >= 1 && reg.level === 0) reg.cells.forEach(function (q, k) { var m = centre(q[0], q[1]); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (d, j) { drains.push(disc(m[0] + d[0] * C * 0.2 + j * 0.003, m[1] + d[1] * C * 0.2 + k * 0.004 + j * 0.005, 2.4, 14)); }); });
        function layer(outer, hole, ya, yb) { out.inner.push(plate(outer[0], outer.slice(1).concat(hole || []), ya, yb)); }
        if (onAir) layer(ringOf(edge, 1.5), drains, 0, 3);
        else {
          out.wall.push(plate(ringOf(edge, 0)[0], ringOf(low, GROOVE0).slice(0, 1), 0, GROOVE_H + 0.1));
          ringOf(edge, 0).slice(1).forEach(function (h, k) { out.wall.push(plate(ringOf(low, GROOVE0)[k + 1], [h], 0, GROOVE_H + 0.1)); });
          ringOf(low, 0).forEach(function (r0, k) { out.wall.push.apply(out.wall, grooveTop(function (d) { return ringOf(low, d)[k]; })); });
          layer(ringOf(low, GROOVE1), open || drains, 0, GROOVE_H + 0.1);
          layer(ringOf(edge, edge === own ? 1.5 : 0), open || drains, GROOVE_H - 0.02, FLOOR);
        }
        // coverings
        if (!isOpen(reg.kind)) {
          var runsList = reg.round ? [{ loop: 0, run: 0, len: TAU * R0, u0: seam, round: true, seed: reg.id, cells: [0, 1, 2, 3, 4, 5].map(function (k) { return { u: seam + (k + 0.5) * TAU * R0 / 6, w: TAU * R0 / 6 }; }), at: function (u, y, d) { var a = u / R0; return [c[0] + (R0 + d) * Math.sin(a), y, c[1] + (R0 + d) * Math.cos(a)]; } }] : [];
          if (!reg.round) loops.forEach(function (runs, li) {
            runs.forEach(function (r, ri) {
              var s = SIDES[r.side], nx = runs[(ri + 1) % runs.length], pv = runs[(ri + runs.length - 1) % runs.length], cv = function (a, b) { return SIDES[a].t[0] * SIDES[b].n[0] + SIDES[a].t[1] * SIDES[b].n[1] > 0; };
              var c0 = cv(pv.side, r.side) ? 1.7 : 0.2, c1 = cv(r.side, nx.side) ? 1.7 : 0.2;   // stay just short of the rounded corner
              runsList.push({ loop: li, run: ri, len: r.len - c0 - c1, u0: c0, seed: reg.id + ri * 5, cells: r.edges.map(function (e) { return { u: e.off, w: C }; }), at: function (u, y, d) {
                var bend = Math.max(0, CORNER - (u + 0), 0), b2 = Math.max(0, u - (r.len - CORNER)), q = 0;
                if (c0 > 1 && bend > 0) q = CORNER - Math.sqrt(Math.max(0, CORNER * CORNER - bend * bend)); if (c1 > 1 && b2 > 0) q = CORNER - Math.sqrt(Math.max(0, CORNER * CORNER - b2 * b2));
                return [r.a[0] + s.t[0] * u + s.n[0] * (WALL_GROW + d - q), y, r.a[1] + s.t[1] * u + s.n[1] * (WALL_GROW + d - q)];
              } });
            });
          });
          if (reg.round) keepOff.forEach(function (k) { var w5 = TAU * R0, by = 0; while (k.u0 + by < seam) by += w5; while (k.u0 + by >= seam + w5) by -= w5; k.u0 += by; k.u1 += by; });
          if (skin.cover) runsList.forEach(function (r) { skin.cover(r, H, keepOff.filter(function (k) { return k.loop === r.loop && k.run === r.run; }), out.cover); });
          if (skin.posts && !reg.round) plain.forEach(function (w5) { // boards round the corners
            var i, N = w5.length;
            for (i = 0; i < N; i++) {
              if (w5[i].run < 0 || w5[(i + 1) % N].run >= 0) continue;
              var pts = [w5[i]], j = (i + 1) % N; while (w5[j].run < 0) { pts.push(w5[j]); j = (j + 1) % N; } pts.push(w5[j]);
              var a = pts[0], b = pts[pts.length - 1], cross = a.nx * b.nz - a.nz * b.nx; if (cross > 0) continue; // an inside corner
              var ext = function (q, m) { return { x: q.x + q.nz * m, z: q.z - q.nx * m, nx: q.nx, nz: q.nz }; };
              pts = [ext(a, -2.6)].concat(pts, [ext(b, 2.6)]);
              out.cover.push(tile([[0.2, -0.9], [0.2, 0.2], [1.6, 1.5], [H - 0.2, 1.5], [H - 0.2, -0.9]].map(function (r2) { return pts.map(function (q) { return [q.x + q.nx * r2[1], r2[0], q.z + q.nz * r2[1]]; }); })));
            }
          });
        }
        ['wall', 'cover', 'inner'].forEach(function (k) { out[k] = out[k].length ? concat(out[k]) : null; });
        return out;
      }

      // Tabs that stand up out of a wall into the groove of the piece above.
      function tabs(P, x, z, y, side, fit) {
        var c = P.centre(x, z), g = P.p.cell / 2 + WALL_GROW, d0 = GROOVE0 + fit, d1 = GROOVE1 - fit, m = P.p.cell / 2 - CORNER - 4, s = SIDES[side], q;
        q = function (u, d) { return [c[0] + s.n[0] * (g - d) + s.t[0] * u, c[1] + s.n[1] * (g - d) + s.t[1] * u]; };
        return plate([q(-m, d0), q(m, d0), q(m, d1), q(-m, d1)], [], y - 1.4, y + TAB);
      }
      function arcTabs(P, x, z, y, fit) {
        var c = P.centre(x, z), g = P.p.cell / 2 + WALL_GROW, k;
        return [0, 1, 2, 3].map(function (n) {
          var a = [], b = []; for (k = 0; k <= 8; k++) { var t = (n + 0.5) * Math.PI / 2 + (k / 8 - 0.5) * 0.95, d0 = g - GROOVE0 - fit, d1 = g - GROOVE1 + fit; a.push([c[0] + d0 * Math.sin(t), c[1] + d0 * Math.cos(t)]); b.push([c[0] + d1 * Math.sin(t), c[1] + d1 * Math.cos(t)]); }
          return plate(a.concat(b.reverse()), [], y - 1.4, y + TAB);
        });
      }

      // Everything, as pieces: { id, name, at: [x, y, z] where it stands in the finished house, entries: [{ name, color, pos }] in its own coordinates }.
      function assemble(p) {
        T3 = T3 || window.THREE;
        var P = planOf(p), pieces = [], comps = [], H = p.height, bitsOn = {}, lost = 0;
        P.frames = {};
        var taken = {};
        S.bits.forEach(function (bit) {
          var f = frameOf(P, bit), key;
          if (f && CUTS[bit.type]) { // two holes may not touch
            var r = reachOf(p, bit), reg = f.block && P.regionOf[f.block.id];
            if (!reg) f = null;
            else {
              key = reg.id + ':' + (f.round ? 'r' : f.side + ':' + (f.side % 2 ? f.block.x : f.block.z));
              var mid = f.round ? f.along : (f.side % 2 ? -(P.centre(f.block.x, f.block.z)[1]) * SIDES[f.side].n[0] : P.centre(f.block.x, f.block.z)[0] * SIDES[f.side].n[1]) + f.along;
              var me = [mid + r.x0, mid + r.x1, f.p[1] + r.y0, f.p[1] + r.y1];
              if ((taken[key] || []).some(function (q) { return me[0] < q[1] - 2 && me[1] > q[0] + 2 && me[2] < q[3] - 2 && me[3] > q[2] + 2; })) f = null;
              else (taken[key] = taken[key] || []).push(me);
            }
          }
          if (!f) { lost++; P.last = bit; return; }
          P.frames[bit.id] = f;
          key = f.piece === 'level' ? 'block' + f.block.id : f.piece;
          (bitsOn[key] = bitsOn[key] || []).push(bit);
        });
        function addBits(entries, key, dx, dz) {
          (bitsOn[key] || []).forEach(function (bit) {
            var f = P.frames[bit.id];
            memo('bit' + JSON.stringify([bit, p.cell, p.height, p.wall, f.deck, CUTS[bit.type] ? cutWidth(p, bit) : 0, f.p, f.a0, f.n, f.piece, f.floor && f.piece !== 'base' ? P.roofs[bit.on].shape.id || (P.roofs[bit.on].shape.id = ++shapeCount) : 0]), function () { return bitMeshes(P, bit, f); })
              .forEach(function (m) { entries.push({ name: m.name, color: m.color, pos: m.pos, nor: m.nor, bit: bit }); });
          });
        }
        // the garden plate
        if (P.garden) {
          var x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, grow = function (x, z, r) { x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); z0 = Math.min(z0, z - r); z1 = Math.max(z1, z + r); };
          S.blocks.forEach(function (b) { var c = P.centre(b.x, b.z); grow(c[0], c[1], p.cell / 2 + 9); });
          S.bits.forEach(function (b) { var f = P.frames[b.id]; if (f && f.deck && !f.deck.up) f.box.forEach(function (q) { grow(q[0], q[1], 7); }); if (b.at === 'ground') grow(b.x * p.cell, b.z * p.cell, reachOf(p, b).r + 2.5); });
          if (x0 < x1) {
            var drains = [], entries = [], tab = [];
            P.regions.forEach(function (reg) {
              if (reg.level) return;
              reg.cells.forEach(function (q, k) {
                var m = P.centre(q[0], q[1]);
                if (p.drain >= 1) [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (d, j) { drains.push(disc(m[0] + d[0] * p.cell * 0.2 + j * 0.003, m[1] + d[1] * p.cell * 0.2 + drains.length * 0.004, 2.4, 14)); });
                if (reg.round) tab = tab.concat(arcTabs(P, q[0], q[1], P.base, p.fit));
                else SIDES.forEach(function (s, sd) { if (!reg.cells.some(function (o) { return o[0] === q[0] + s.n[0] && o[1] === q[1] + s.n[1]; })) tab.push(tabs(P, q[0], q[1], P.base, sd, p.fit)); });
              });
            });
            var out = rectWalk(x0, z0, x1, z1, 14, 8).map(function (q) { return [q[0], q[1]]; }), low = plate(out, drains, 0, P.base);
            entries.push({ name: 'garden', color: S.grass || '#8fd06a', pos: concat([low].concat(tab)) });
            addBits(entries, 'base');
            pieces.push({ id: 'garden', name: 'Garden', at: [0, 0, 0], entries: entries });
          }
        }
        // storeys: regions that touch are one piece
        P.regions.forEach(function (reg) {
          var touch = comps.filter(function (c) { return c.level === reg.level && c.cells.some(function (a) { return reg.cells.some(function (b) { return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1; }); }); });
          var into = touch[0] || { level: reg.level, cells: [], regs: [] };
          if (!touch.length) comps.push(into);
          into.cells = into.cells.concat(reg.cells); into.regs.push(reg);
          touch.slice(1).forEach(function (t) { into.cells = into.cells.concat(t.cells); into.regs = into.regs.concat(t.regs); comps.splice(comps.indexOf(t), 1); });
        });
        comps.sort(function (a, b) { return a.level - b.level; });
        comps.forEach(function (comp, ci) {
          var entries = [], tubes = [];
          comp.regs.forEach(function (reg) {
            var cuts = [];
            reg.blocks.forEach(function (b) { (bitsOn['block' + b.id] || []).forEach(function (bit) { if (CUTS[bit.type]) cuts.push({ bit: bit, f: P.frames[bit.id] }); }); });
            var under2 = reg.cells.map(function (q) { var u = P.at(q[0], q[1], reg.level - 1); return u ? (isOpen(u.kind) ? 'o' : 'c') + (isRound(u.kind) ? 'r' : 's') : '-'; }), sideKinds = reg.blocks.map(function (b) { return SIDES.map(function (s, k) { var q = P.at(b.x + s.n[0], b.z + s.n[1], reg.level), m = P.linked(b, k); return m ? m.kind + (b.id < m.id ? '<' : '>') : q ? isOpen(q.kind) ? 2 : 1 : 0; }).join(); });
            var key = 'reg' + JSON.stringify([reg.id, reg.level, reg.kind, reg.skin, reg.cells, under2, sideKinds, P.garden, p.cell, p.height, p.wall, p.inside, p.drain, cuts.map(function (c) { return [c.bit.type, cutWidth(p, c.bit), c.f.along, c.f.side, c.f.p, c.f.block.x, c.f.block.z]; })]);
            var g = memo(key, function () { return regionShape(P, reg, cuts); });
            var body = [g.wall], nm = 'room' + reg.id;
            // tabs for whatever stands on top
            var up = [];
            reg.cells.forEach(function (q) {
              var above2 = P.at(q[0], q[1], reg.level + 1), roof = P.roofs.owner[q[0] + ',' + q[1]], rq = roof && P.roofs[roof];
              if (above2) { if (reg.round) up = up.concat(arcTabs(P, q[0], q[1], H, p.fit)); else SIDES.forEach(function (s, sd) { if (edgeOf(reg, q, s) && edgeOf(isRound(above2.kind) ? { cells: [q] } : P.regionOf[above2.id], q, s)) up.push(tabs(P, q[0], q[1], H, sd, p.fit)); }); }
              else if (rq && rq.level === reg.level + 1) { if (reg.round) up = up.concat(arcTabs(P, q[0], q[1], H, p.fit)); else SIDES.forEach(function (s, sd) { if (edgeOf(reg, q, s) && (q[0] + s.n[0] < rq.x0 || q[0] + s.n[0] > rq.x1 || q[1] + s.n[1] < rq.z0 || q[1] + s.n[1] > rq.z1)) up.push(tabs(P, q[0], q[1], H, sd, p.fit)); }); }
            });
            var skin = SKINS[reg.skin] || SKINS.plain;
            entries.push({ name: nm, color: reg.color, pos: memo(key + 'w' + up.length + JSON.stringify([p.fit, reg.cells.map(function (q) { return [P.count(q[0], q[1]), P.roofs.owner[q[0] + ',' + q[1]]]; })]), function () { return { a: concat(body.concat(up)) }; }).a, reg: reg });
            if (g.inner) entries.push({ name: nm + '_floor', color: reg.color, pos: g.inner, reg: reg });
            if (g.cover) entries.push({ name: nm + '_cover', color: reg.color2 || skin.c2 || (skin.posts ? '#fbf7ee' : reg.color), pos: g.cover, reg: reg });
            if (reg.kind === 'feeder') { // a loose seed tube inside, and the slope that sheds the seed
              var fc = P.centre(reg.cells[0][0], reg.cells[0][1]), tr = p.cell * 0.27, slope = tr - 2.2;
              entries.push({ name: nm + '_slope', color: reg.color, pos: memo('slope' + p.cell + fc, function () { return { a: loft([[slope, FLOOR - 1], [slope, FLOOR], [0.8, FLOOR + (slope - 0.8) * 0.8]].map(function (q) { return disc(fc[0], fc[1], q[0], 40).map(function (v) { return [v[0], q[1], v[1]]; }); })) }; }).a, reg: reg });
              tubes.push({ id: 'tube' + reg.id, name: 'Seed tube', at: [fc[0], P.base + reg.level * H + FLOOR, fc[1]], reg: reg, entries: [{ name: nm + '_tube', color: '#f3e3c3', pos: memo('tube' + p.cell + H, function () { return { a: seedTube(tr, H - FLOOR - 7) }; }).a, reg: reg }] });
            }
            reg.blocks.forEach(function (b) { addBits(entries, 'block' + b.id); });
          });
          pieces.push({ id: 'level' + comp.level + '_' + ci, name: comp.level === 0 ? 'Ground floor' : 'Floor ' + (comp.level + 1), at: [0, P.base + comp.level * H, 0], level: comp.level, entries: entries });
          pieces = pieces.concat(tubes);
        });
        S.roofs.forEach(function (r) {
          var q = P.roofs[r.id];
          if (!q) return;
          var s = q.shape, nm = 'roof' + r.id, entries = [], def = ROOFS[r.style], trim = r.trim || '#fbf7ee';
          if (s.main) entries.push({ name: nm, color: r.color, pos: s.main, roof: r });
          if (s.tiles) entries.push({ name: nm + '_tiles', color: r.color2 || (r.cover || def.cover) === 'spots' ? r.color2 || '#fbf7ee' : r.color, pos: s.tiles, roof: r });
          if (s.trim) entries.push({ name: nm + '_trim', color: trim, pos: s.trim, roof: r });
          if (s.ends) entries.push({ name: nm + '_ends', color: r.ends || (function () { var b = P.at(r.x, r.z, q.level - 1); return b ? b.color : '#f3e3c3'; })(), pos: s.ends, roof: r });
          addBits(entries, nm);
          pieces.push({ id: nm, name: def.name + ' roof', at: [q.c[0], q.y, q.c[1]], entries: entries, roof: r });
        });
        P.pieces = pieces; P.lost = lost;
        return P;
      }
      function edgeOf(reg, q, s) { return !reg.cells.some(function (o) { return o[0] === q[0] + s.n[0] && o[1] === q[1] + s.n[1]; }); }
      function seedTube(r, h) { // open both ends, with four pointed gates where the seed slides out
        var ph = Math.min(15, h * 0.4), w = r * 0.95, ex = [], holes = [0, 1, 2, 3].map(function (k) { var m = -Math.PI * r + (k + 0.5) * TAU * r / 4, i, us = []; for (i = 0; i <= 10; i++) us.push(m + (i / 10 - 0.5) * w); ex = ex.concat(us); return { run: 0, u0: us[0], u1: us[10], lo: function () { return 0; }, hi: function (u) { return Math.max(0.01, ph * Math.pow(Math.max(0, 1 - Math.abs(u - m) / (w / 2)), 0.75)); } }; });
        return wallFromZero(circleWalk(0, 0, r, 48, ex), h, 1.6, holes);
      }
      function wallFromZero(w, h, t, holes) { // gates cut into the bottom edge: the edge itself is lifted
        var o = [], N = w.length, col = w.map(function (p) { var y = 0; holes.forEach(function (q) { if (p.u >= q.u0 - 1e-4 && p.u <= q.u1 + 1e-4) y = Math.max(y, q.hi(p.u)); }); if (y < 0.05) y = 0; return { a: [p.x, y, p.z], b: [p.x, h, p.z], c: [p.x - p.nx * t, h, p.z - p.nz * t], d: [p.x - p.nx * t, y, p.z - p.nz * t] }; }), i;
        for (i = 0; i < N; i++) { var A = col[i], B = col[(i + 1) % N]; quad(o, A.a, B.a, B.b, A.b); quad(o, A.b, B.b, B.c, A.c); quad(o, A.c, B.c, B.d, A.d); quad(o, A.d, B.d, B.a, A.a); }
        return orient(new Float32Array(o));
      }
