      // =======================================================================
      // Balconies (source: tools/bird-house/balcony.js): decks with a railing on the outside edge of a room, no inside of their own.
      // On the ground a deck stands on the lawn. Upstairs it grows out of the wall below at 45 degrees, so it prints without supports
      // as part of the storey under it. A balcony is stored like a stamped part: { at: 'wall', on: room, side, u }.
      // =======================================================================
      var DECKS = {
        balcony: { name: 'Balcony', w: 38, d: 16, rail: 'posts', c: '#c79a6b', c2: '#fbf7ee' },
        balcony_round: { name: 'Round balcony', w: 38, d: 17, bow: true, rail: 'posts', c: '#c79a6b', c2: '#fbf7ee' },
        balcony_long: { name: 'Long balcony', w: 56, d: 15, long: true, rail: 'posts', c: '#c79a6b', c2: '#fbf7ee' },
        balcony_castle: { name: 'Castle balcony', w: 36, d: 15, rail: 'castle', c: '#c9c3b8', c2: '#b9b4aa' }
      };
      Object.keys(DECKS).forEach(function (k) { var d = DECKS[k]; PART[k] = { id: k, name: d.name, on: 'wall', cat: 'rooms', deck: d, lo: [-d.w / 2, 0, 0], hi: [d.w / 2, 16, d.d], g: [{ c: d.c }, { c: d.c2 }] }; });
      function isDeck(type) { return !!(PART[type] && PART[type].deck); }

      // Where a balcony goes. null: nowhere (something is in the way, or there is no closed room under it to grow from).
      function deckFrame(P, bit, part) { // part: no room for a gallery all round the tower, so only a stretch of it
        var p = P.p, C = p.cell, b = byId(S.blocks, bit.on), d = DECKS[bit.type], k = C / UNIT * bit.size / 100, R = C / 2 + WALL_GROW;
        if (!b) return null;
        var lv = P.level[b.id], low = lv ? P.at(b.x, b.z, lv - 1) : b, bent = isRound(low.kind), side = bit.side, c = P.centre(b.x, b.z), a = bit.u * C / R, f, sides, i, x, z;
        if (lv && (isOpen(low.kind) || (bent && !isRound(b.kind)))) return null;
        if (!bent && isRound(b.kind)) { side = ((Math.round(a / (Math.PI / 2)) % 4) + 4) % 4; a = 0; }
        var D = clamp(d.d * k, 9, 22 * C / UNIT), w = d.long && bent && part ? C : d.long ? C - 2 : clamp(d.w * k, 14, bent ? C * 0.95 : C - 11), s = SIDES[side], u = bent || d.long || isRound(b.kind) ? 0 : clamp(bit.u * C, -(C - 11 - w) / 2, (C - 11 - w) / 2);
        f = { piece: 'level', level: lv ? lv - 1 : 0, block: low, side: side, deck: { D: D, w: w, up: lv > 0, y: lv ? p.height : 0, bow: !!d.bow, ring: bent && !!d.long && !part, ends: [0, 0], u: u }, bent: bent, a0: a, r: R, c: c, along: bent ? a * R : u };
        f.t = bent ? [Math.cos(a), 0, -Math.sin(a)] : [s.t[0], 0, s.t[1]]; f.n = bent ? [Math.sin(a), 0, Math.cos(a)] : [s.n[0], 0, s.n[1]]; f.u = [0, 1, 0];
        f.p = [c[0] + f.n[0] * R + f.t[0] * u, f.deck.y + 6, c[1] + f.n[2] * R + f.t[2] * u];
        if (d.long && !bent) f.deck.ends = [-1, 1].map(function (dir) { // long balconies run on along the wall and round the corner
          var m = P.at(b.x + s.t[0] * dir, b.z + s.t[1] * dir, lv), q = m && P.at(m.x, m.z, lv - 1), hit = function (on, sd) { return S.bits.some(function (o) { return o.id !== bit.id && o.on === on && o.side === sd && DECKS[o.type] && DECKS[o.type].long; }); };
          if (m && !isRound(m.kind) && !(lv && (isOpen(q.kind) || isRound(q.kind))) && hit(m.id, side)) return 1;
          return !m && !isRound(b.kind) && hit(b.id, (side + dir + 4) % 4) ? 2 : 0;
        });
        // anything standing there, on this floor or the one below?
        var line = deckLine(f), top = P.base + lv * p.height - (lv ? D * 1.05 : 0);
        for (x = b.x - 1; x <= b.x + 1; x++) for (z = b.z - 1; z <= b.z + 1; z++) {
          if (x === b.x && z === b.z) continue;
          var n = P.count(x, z), own = P.roofs.owner[x + ',' + z], rq = own && P.roofs[own], o = P.centre(x, z);
          if (P.base + n * p.height + (rq && rq.shape ? rq.shape.height : 0) <= top + 0.5 || (!n && !lv)) continue;
          if (!n) continue;
          var tower = isRound(P.at(x, z, n - 1).kind);
          for (i = 0; i < line.length; i++) { var q = deckAt(f, line[i][0], line[i][1]); if (tower ? Math.hypot(q[0] - o[0], q[1] - o[1]) < C / 2 - 1 : Math.abs(q[0] - o[0]) < C / 2 - 1 && Math.abs(q[1] - o[1]) < C / 2 - 1) return f.deck.ring ? deckFrame(P, bit, true) : null; }
        }
        f.box = line.map(function (q) { return deckAt(f, q[0], q[1]); });
        return f;
      }
      function deckAt(f, u, d) { // along the wall and out from it, to x and z
        if (f.bent) { var a = f.a0 + u / f.r; return [f.c[0] + (f.r + d) * Math.sin(a), f.c[1] + (f.r + d) * Math.cos(a)]; }
        return [f.p[0] + f.t[0] * u + f.n[0] * d, f.p[2] + f.t[2] * u + f.n[2] * d];
      }
      function deckLine(f, grow) { // the free edge as [along, out], from the left end at the wall round to the right end
        var k = f.deck, h = k.w / 2, D = k.D, l = [], i, r = 4, half = (k.w + 2) / 2;
        grow = grow === undefined ? 1 : grow;
        if (k.ring) { for (i = 0; i < 72; i++) l.push([(i / 72 - 0.5) * TAU * f.r, D * grow]); return l; }
        if (k.bow) { for (i = 0; i <= 26; i++) l.push([-h * Math.cos(Math.PI * i / 26), D * grow * Math.pow(Math.max(0, Math.sin(Math.PI * i / 26)), 0.8)]); return l; }
        function end(sg, e) { // free: a rounded corner. 1: runs on to the next room. 2: mitred round the corner of the house
          var o = [], j;
          if (e) return [[sg * (half + 0.1), 0], [sg * (half + 0.1 + (e === 2 ? D * grow : 0)), D * grow]];
          o.push([sg * h, 0]);
          for (j = 0; j <= 5; j++) { var a = j / 5 * Math.PI / 2; o.push([sg * (h - r + r * Math.cos(a)), (D - r + r * Math.sin(a)) * grow]); }
          return o;
        }
        var L = end(-1, k.ends[0]), Q = end(1, k.ends[1]).reverse(), a0 = L[L.length - 1], b0 = Q[0], n = f.bent ? Math.max(1, Math.round((b0[0] - a0[0]) / 4)) : 1;
        l = L; for (i = 1; i < n; i++) l.push([a0[0] + (b0[0] - a0[0]) * i / n, a0[1]]);
        return l.concat(Q);
      }
      function capped(rings) { // rings of [x, y, z] with the same number of points, flat at both ends. The outline may be a crescent
        var o = [], n = rings[0].length, i, j, k;
        for (k = 0; k < rings.length - 1; k++) for (i = 0; i < n; i++) { j = (i + 1) % n; quad(o, rings[k][i], rings[k][j], rings[k + 1][j], rings[k + 1][i]); }
        var last = rings[rings.length - 1], v = last.map(function (q) { return new T3.Vector2(q[0], q[2]); }), turn = T3.ShapeUtils.area(v) < 0, idx = v.map(function (q, m) { return m; });
        if (turn) { v.reverse(); idx.reverse(); }
        T3.ShapeUtils.triangulateShape(v, []).forEach(function (t) {
          var q = t.map(function (m) { return idx[m]; }); if (turn) q.reverse();
          tri(o, last[q[0]], last[q[1]], last[q[2]]); tri(o, rings[0][q[2]], rings[0][q[1]], rings[0][q[0]]);
        });
        return orient(windFix(o, rings));
      }
      function windFix(o, rings) { // the caps must turn the same way as the sides: compare one edge
        var n = rings[0].length, a = rings[0][0], b = rings[0][1], capStart = (rings.length - 1) * n * 18, i, k, same = false;
        function eq(p, q) { return Math.abs(o[p] - q[0]) + Math.abs(o[p + 1] - q[1]) + Math.abs(o[p + 2] - q[2]) < 1e-9; }
        for (i = capStart; i < o.length; i += 9) for (k = 0; k < 3; k++) if (eq(i + k * 3, a) && eq(i + (k + 1) % 3 * 3, b)) same = true;
        if (same) for (i = capStart; i < o.length; i += 9) for (k = 0; k < 3; k++) { var t = o[i + 3 + k]; o[i + 3 + k] = o[i + 6 + k]; o[i + 6 + k] = t; }
        return new Float32Array(o);
      }
      function deckMeshes(P, bit, f) {
        var k = f.deck, d = DECKS[bit.type], y = k.y, slope = k.D * 1.05, gap = !k.up ? -1 : d.long ? 2 : 0.6, Y = y + FLOOR, solid = [];
        function ring(grow, inner, yy, back) { // the free edge and back along the wall
          var l = deckLine(f, grow).map(function (q) { return [q[0], q[1] - (back || 0)]; }).map(function (q, i, all) { return i === 0 || i === all.length - 1 ? [q[0], Math.max(q[1], inner + 0.02 * grow)] : [q[0], Math.max(q[1], inner + 0.03)]; }), a = l[0][0], b = l[l.length - 1][0], n = f.bent ? Math.max(1, Math.round((b - a) / 4)) : 1, i;
          for (i = 0; i <= n; i++) l.push([b + (a - b) * i / n, inner - 0.05]);
          return l.map(function (q) { var v = deckAt(f, q[0], q[1]); return [v[0], yy, v[1]]; });
        }
        if (k.ring) solid.push(band((k.up ? [[-1, y - slope - 0.3], [-0.3, y - slope - 0.3], [k.D, y], [k.D, Y], [gap, Y], [gap, y], [-1, y]] : [[-1, 0], [k.D, 0], [k.D, Y], [-1, Y]]).map(function (q) { return deckLine(f).map(function (v) { var m = deckAt(f, v[0], q[0]); return [m[0], q[1], m[1]]; }); })));
        else if (k.up) solid.push(capped([ring(0.03, -1, y - slope - 0.4, 0.03 * k.D + 0.3), ring(1, -1, y)]), capped([ring(0.8, gap, y - slope * 0.2 + 0.1), ring(1, gap, y + 0.1), ring(1, gap, Y)]));
        else solid.push(capped([ring(1, -1, 0), ring(1, -1, Y)]));
        var name = 'part' + bit.id;
        return [{ name: name, color: bit.color || d.c, pos: concat(solid) }, { name: name + '_1', color: (bit.tints && bit.tints[1]) || d.c2, pos: railing(f, d.rail, Y - 0.6, k.up ? gap + 0.4 : 0.6) }];
      }
      function railing(f, kind, y0, d0) { // along the free edge: posts under a rail whose underside closes like small gables, or a castle wall
        var k = f.deck, line = deckLine(f), l = [], len = [0], T = 2.3, high = 13 * Math.min(1.15, f.r * 2 / UNIT), i, out = [];
        if (k.ring) line.push([line[0][0] + TAU * f.r + 0.31, line[0][1]]);
        if (k.ends[0]) line.shift(); if (k.ends[1]) line.pop(); // no rail across the way to the next deck
        line = line.map(function (q) { return [q[0], Math.max(q[1], d0)]; });
        line.forEach(function (q, j) { var o = l[l.length - 1]; if (!o || Math.hypot(q[0] - o[0], q[1] - o[1]) > 0.02) l.push(q); });
        function real(q) { return f.bent ? deckAt(f, q[0], q[1]) : q; }
        for (i = 1; i < l.length; i++) { var A = real(l[i - 1]), B = real(l[i]); len.push(len[i - 1] + Math.hypot(B[0] - A[0], B[1] - A[1])); }
        var L = len[len.length - 1], bays = Math.max(2, Math.round((L - T) / (kind === 'castle' ? 9 : 7.4))), step = (L - T) / bays;
        function spot(s) { var n = 1; s = clamp(s, 0, L); while (n < len.length - 1 && len[n] < s) n++; var g = (s - len[n - 1]) / (len[n] - len[n - 1] || 1), a = l[n - 1], b = l[n]; return deckAt(f, a[0] + (b[0] - a[0]) * g, a[1] + (b[1] - a[1]) * g); }
        function pair(s) { var a = spot(Math.max(0, s - 0.9)), b = spot(Math.min(L, s + 0.9)), q = spot(s), h = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / h, nz = (b[0] - a[0]) / h; return [q, [q[0] - nx * T * way, q[1] - nz * T * way]]; }
        var way = 1, t0 = spot(L / 2), t1 = pair(L / 2)[1], cx = f.bent ? f.c : [f.p[0], f.p[2]]; if (Math.hypot(t1[0] - cx[0], t1[1] - cx[1]) > Math.hypot(t0[0] - cx[0], t0[1] - cx[1])) way = -1;
        function strip(ss, lo, hi) { var ps = ss.map(pair), row = function (e, y) { return ps.map(function (q, j) { return [q[e][0], y(ss[j]), q[e][1]]; }); }; return tile([row(0, lo), row(0, hi), row(1, hi), row(1, lo)]); }
        var ss = [0], j;
        if (kind === 'castle') {
          for (i = 0; i < bays; i++) for (j = 0; j < 6; j++) { var s0 = T / 2 + (i + j / 6) * step; if (j === 3) ss.push(s0 - 0.12, s0 + 0.12); else ss.push(s0 + (j === 0 && i ? 0.12 : 0)); if (j === 5 && i < bays - 1) ss.push(T / 2 + (i + 1) * step - 0.12); }
          ss.push(L - T / 2, L);
          return strip(ss, function () { return y0; }, function (s) { var g = ((s - T / 2) / step) % 1; return y0 + 0.6 + high * (s < T / 2 + step * 0.5 || s > L - T / 2 - 0.01 || g < 0.5 && g >= 0 ? 0.92 : 0.62); });
        }
        for (i = 0; i < bays; i++) for (j = 0; j < 6; j++) ss.push(T / 2 + (i + j / 6) * step);
        ss.push(L - T / 2, L);
        var top = y0 + 0.6 + high;
        out.push(strip(ss, function (s) { var g = clamp((s - T / 2) / step, 0, bays), m = Math.abs(g - Math.floor(g) - 0.5) * step; if (g >= bays) m = step / 2; return top - 2.2 - m; }, function () { return top; }));
        for (i = 0; i <= bays; i++) { var m = T / 2 + i * step; out.push(strip([m - T / 2 + 0.02, m, m + T / 2 - 0.02], function () { return y0; }, function () { return top - 1.6; })); }
        return concat(out);
      }
      // How much of the wall below a balcony is taken by the slope that carries it. planOf() fills this in.
      var SLOPES = {};
      function slopeOver(bit) { var l = SLOPES[bit.on], round = l && isRound((byId(S.blocks, bit.on) || {}).kind); return (l || []).reduce(function (m, q) { return isDeck(bit.type) || (round ? !q.ring && Math.abs(Math.atan2(Math.sin(bit.u * q.k - q.a0), Math.cos(bit.u * q.k - q.a0))) > 1.1 : q.side !== bit.side) ? m : Math.max(m, q.h); }, 0); }
