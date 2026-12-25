      // =======================================================================
      // The house (source: tools/bird-house/house.js): turns the list of blocks, roofs and stamped parts into printable pieces.
      // Every storey, every roof, the garden and every seed tube is one piece that prints standing on its own flat bottom.
      // Pieces click together: tabs on top of a wall go into a groove under whatever stands on it.
      // =======================================================================
      var GRID = { x: 4, z: 3, high: 5 };
      var WALL_GROW = 0.15;            // neighbours overlap this much, so a storey is one solid
      var GROOVE0 = 1.2, GROOVE1 = 2.9, GROOVE_H = 3.25, TAB = 2.05, FLOOR = 4.4, CORNER = 5;
      var UNIT = 56;                   // the block size all parts were drawn for

      // ---- the state: what the visitor has built (positions in blocks, sizes in percent, colours as #hex) ----
      var S = { blocks: [], roofs: [], bits: [], bare: {}, next: 1 };
      function columnOf(x, z) { return S.blocks.filter(function (b) { return b.x === x && b.z === z; }); }
      function heightAt(x, z) { return columnOf(x, z).length; }
      function byId(list, id) { return list.filter(function (q) { return q.id === id; })[0] || null; }
      function isRound(kind) { return kind === 'tower' || kind === 'gazebo'; }
      function isOpen(kind) { return kind === 'porch' || kind === 'gazebo' || kind === 'feeder'; }
      function centreOf(p) { return function (x, z) { return [(x - (GRID.x - 1) / 2) * p.cell, (z - (GRID.z - 1) / 2) * p.cell]; }; }

      // The groove closes towards the top like a little gable, so its ceiling is not a bridge. ringAt(d): the outline moved in by d.
      function grooveTop(ringAt) {
        var mid = (GROOVE0 + GROOVE1) / 2;
        return [[[GROOVE0 - 0.4, 2.15], [GROOVE0 - 0.4, 3.32], [mid + 0.06, 3.32], [GROOVE0, 2.15]], [[GROOVE1 + 0.4, 2.15], [GROOVE1, 2.15], [mid - 0.06, 3.32], [GROOVE1 + 0.4, 3.32]]].map(function (side) {
          return band(side.map(function (q) { return ringAt(q[0]).map(function (v) { return [v[0], q[1], v[1]]; }); }));
        });
      }

      // Which cells each roof covers: the biggest rectangle of equally high blocks round the cell it was dropped on.
      function roofPlan() {
        var claimed = {}, plan = {}, H = {}, x, z;
        for (x = 0; x < GRID.x; x++) for (z = 0; z < GRID.z; z++) { var c = columnOf(x, z), top = c[c.length - 1]; H[x + ',' + z] = { n: c.length, round: !!top && isRound(top.kind) }; }
        S.roofs.forEach(function (r) { claimed[r.x + ',' + r.z] = r.id; });
        S.roofs.forEach(function (r) {
          var me = H[r.x + ',' + r.z], best = null, x0, x1, z0, z1;
          if (!me || !me.n) return;
          for (x0 = 0; x0 <= r.x; x0++) for (x1 = r.x; x1 < GRID.x; x1++) for (z0 = 0; z0 <= r.z; z0++) for (z1 = r.z; z1 < GRID.z; z1++) {
            var ok = true, area = (x1 - x0 + 1) * (z1 - z0 + 1), i, j;
            if (area > 1 && (r.one || me.round)) continue;
            for (i = x0; i <= x1 && ok; i++) for (j = z0; j <= z1 && ok; j++) {
              var q = H[i + ',' + j], who = claimed[i + ',' + j];
              if (q.n !== me.n || q.round !== me.round || (who && who !== r.id) || S.bare[i + ',' + j]) ok = i === r.x && j === r.z && who === r.id;
            }
            if (ok && (!best || area > best.area)) best = { x0: x0, x1: x1, z0: z0, z1: z1, area: area };
          }
          if (!best) best = { x0: r.x, x1: r.x, z0: r.z, z1: r.z, area: 1 };
          best.level = me.n; best.round = me.round;
          for (x = best.x0; x <= best.x1; x++) for (z = best.z0; z <= best.z1; z++) claimed[x + ',' + z] = r.id;
          plan[r.id] = best;
        });
        plan.owner = claimed;
        return plan;
      }

      // ---------------------------------------------------------------------
      // Holes (doors for birds). Outlines are functions of the distance from the middle, so the wall can follow them exactly.
      // Every top closes at 45 degrees, so nothing sags.
      // ---------------------------------------------------------------------
      function tear(r) { return function (u) { u = Math.abs(u); return u < r * 0.7071 ? r * 1.4142 - u : Math.sqrt(Math.max(0, r * r - u * u)); }; }
      function under(r) { return function (u) { return -Math.sqrt(Math.max(0, r * r - u * u)); }; }
      var CUTS = {
        hole_round: { name: 'Round door', w: 32, frame: 1, make: function (w) { return [{ c: 0, w: w, lo: under(w / 2), hi: tear(w / 2) }]; } },
        hole_arch: { name: 'Arched door', w: 30, frame: 1, make: function (w) { var r = w / 2, t = tear(r); return [{ c: 0, w: w, lo: function () { return -r * 1.2; }, hi: function (u) { return r * 0.1 + t(u); } }]; } },
        hole_heart: { name: 'Heart door', w: 44, frame: 1, make: function (w) { var r = w * 0.29; return [{ c: 0, w: r * 2, lo: under(r), hi: tear(r) }]; },   // a round door in a heart: the notch of a heart-shaped hole would start in mid-air
          face: function (w) { var n = 72, i, l = [], k = w / 34; for (i = 0; i < n; i++) { var a = TAU * i / n, q = Math.sin(a); l.push([16 * q * q * q * k, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a) + 1) * 1.06 * k]); } return l; } },
        hole_diamond: { name: 'Diamond door', w: 38, frame: 1, make: function (w) { var h = w / 2; return [{ c: 0, w: w, lo: function (u) { return Math.abs(u) - h; }, hi: function (u) { return h - Math.abs(u); } }]; } },
        hole_window: { name: 'Open window', w: 20, frame: 1, make: function (w) { var h = w / 2, b = 1.1; return [-1, 1].map(function (s) { return { c: s * (h + b) / 2, w: h - b, lo: function () { return -h; }, hi: function (u) { return h * 0.55 + (h - Math.abs(u + s * (h + b) / 2)); } }; }); }, outline: function (w) { var h = w / 2; return { w: w, lo: function () { return -h; }, hi: function (u) { return h * 0.55 + h - Math.abs(u); } }; } },
        hole_vent: { name: 'Air vents', w: 24, frame: 0, make: function (w) { return [-1, 0, 1].map(function (k) { var s = w * 0.19; return { c: k * w * 0.36, w: s, lo: function () { return -w * 0.22; }, hi: function (u) { return w * 0.22 + s / 2 - Math.abs(u); } }; }); } },
        hole_nail: { name: 'Hang-up hole', w: 10, frame: 0, make: function (w) { var r = w / 2, t = tear(r), n = r * 0.46; return [{ c: 0, w: w, lo: under(r), hi: function (u) { u = Math.abs(u); return Math.max(t(u), u < n ? r * 2.3 + (n - u) : u < n + 0.12 ? r * 2.3 - (u - n) / 0.12 * r * 1.2 : 0); }, at: [n, n + 0.12] }]; } }
      };
      function cutBox(type, w) { // how far a hole reaches from its middle
        var lo = 0, hi = 0, i;
        if (CUTS[type].face) CUTS[type].face(w).forEach(function (q) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); });
        CUTS[type].make(w).forEach(function (h) { for (i = 0; i <= 16; i++) { var u = (i / 16 - 0.5) * h.w; lo = Math.min(lo, h.lo(u)); hi = Math.max(hi, h.hi(u)); } });
        return { lo: lo, hi: hi, half: w / 2 };
      }
      function cutLoop(h, n) { // the outline of a hole as points, starting bottom left, for its frame
        var out = [], i, u;
        for (i = 0; i <= n; i++) { u = (i / n - 0.5) * h.w; out.push([u, h.lo(u)]); }
        for (i = n; i >= 0; i--) { u = (i / n - 0.5) * h.w; out.push([u, h.hi(u)]); }
        return out.filter(function (p, k) { var q = out[(k + 1) % out.length]; return Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) > 0.05; });
      }
      function widened(loop, d) {
        var n = loop.length;
        return loop.map(function (p, i) {
          var a = loop[(i + n - 1) % n], b = loop[(i + 1) % n], ax = p[0] - a[0], ay = p[1] - a[1], bx = b[0] - p[0], by = b[1] - p[1], al = Math.hypot(ax, ay), bl = Math.hypot(bx, by);
          var nx = ay / al + by / bl, ny = -ax / al - bx / bl, l = Math.hypot(nx, ny) || 1, c = Math.max(0.5, (nx * ay / al - ny * ax / al) / l);
          return [p[0] + nx / l * d / c, p[1] + ny / l * d / c];
        });
      }

      // ---------------------------------------------------------------------
      // Where a stamped part sits: a frame with its middle point and the directions right, up and out.
      // ---------------------------------------------------------------------
      function mapper(f) { // part coordinates to the piece it is printed with
        if (f.round) return function (x, y, z) { // bends round a tower; what sticks out further than 3 mm goes straight out, so it does not fan out
          var a = f.a0 + x / f.r, r = f.r + Math.min(z, 3), o = Math.max(0, z - 3);
          return [f.c[0] + r * Math.sin(a) + o * Math.sin(f.a0), f.p[1] + y, f.c[1] + r * Math.cos(a) + o * Math.cos(f.a0)];
        };
        return function (x, y, z) { return [f.p[0] + f.t[0] * x + f.u[0] * y + f.n[0] * z, f.p[1] + f.t[1] * x + f.u[1] * y + f.n[1] * z, f.p[2] + f.t[2] * x + f.u[2] * y + f.n[2] * z]; };
      }

      // ---------------------------------------------------------------------
      // Wall coverings. relief / breaks / joints shape the wall itself, cover() lays bricks and beams on it in a second colour.
      // ---------------------------------------------------------------------
      function rand(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
      function rowsTo(H, step) { var out = [], y; for (y = FLOOR; y < H - 1; y += step) out.push(y); return out; }
      function brickAt(at, u0, u1, y0, y1, d, ease) {
        var m = Math.max(1, Math.round((u1 - u0) / 9)), rows = [[y0, -0.8, 0], [y0, 0, 0], [y0 + d, d, ease], [y1 - ease, d, ease], [y1, -0.8, 0]];
        return tile(rows.map(function (r) { var l = [], k; for (k = 0; k <= m; k++) l.push(at(u0 + r[2] + (u1 - u0 - 2 * r[2]) * k / m, r[0], r[1])); return l; }));
      }
      function clipped(u0, u1, y0, y1, keep) { // the stretches of a row that stay clear of holes and their frames
        var list = [[u0, u1]];
        keep.forEach(function (k) {
          if (k.y1 < y0 || k.y0 > y1) return;
          list = [].concat.apply([], list.map(function (s) { return [[s[0], Math.min(s[1], k.u0)], [Math.max(s[0], k.u1), s[1]]]; })).filter(function (s) { return s[1] - s[0] > 1.6; });
        });
        return list;
      }
      var SKINS = {
        plain: { name: 'Smooth' },
        siding: { name: 'Clapboard', posts: true, breaks: function (H) { var o = []; rowsTo(H, 7).forEach(function (y) { o.push(y, y + 0.95); }); return o; },
          relief: function (H) { return function (p, y) { if (y < FLOOR - 0.01 || y > H - 0.5) return 0; var f = (y - FLOOR) % 7; if (f > 6.995) f = 0; return f < 0.95 ? f : 0.95 * (1 - (f - 0.95) / 6.05); }; } },
        logs: { name: 'Log cabin', breaks: function (H) { var o = []; rowsTo(H, 9).forEach(function (y) { for (var k = 0; k < 6; k++) o.push(y + k * 1.5); }); return o; },
          relief: function (H) { return function (p, y) { if (y < FLOOR - 0.01 || y > H - 0.5) return 0; var f = ((y - FLOOR) % 9) / 9; return 1.9 * Math.sqrt(Math.max(0, 1 - Math.pow(2 * f - 1, 2))) * (f > 0.995 || f < 0.005 ? 0 : 1); }; } },
        boards: { name: 'Barn boards', posts: true, joints: 8, breaks: function () { return [FLOOR, FLOOR + 1]; }, relief: function () { return function (p, y) { return y < FLOOR + 0.5 || p.run < 0 || p.groove ? 0 : 0.8; }; } },
        brick: { name: 'Brick', c2: '#d9705c', cover: function (run, H, keep, out) {
          rowsTo(H, 6.2).forEach(function (y, k) { var n = Math.max(2, Math.round(run.len / 13)), w = run.len / n, u; for (u = run.u0 - (k % 2 ? w / 2 : 0); u < run.u0 + run.len - 0.5; u += w) clipped(Math.max(run.u0, u) + 0.4, Math.min(run.u0 + run.len, u + w) - 0.4, y, y + 5.4, keep).forEach(function (s) { out.push(brickAt(run.at, s[0], s[1], y + 0.3, Math.min(H - 0.3, y + 5.7), 0.8, 0.3)); }); });
        } },
        stone: { name: 'Stone', c2: '#b9b4aa', cover: function (run, H, keep, out) {
          var r = rand(7 + run.seed), y = FLOOR;
          while (y < H - 3) {
            var h = Math.min(6 + r() * 4.5, H - 0.3 - y), u = run.u0, end = run.u0 + run.len;
            if (H - y - h < 3) h = H - 0.3 - y;
            while (u < end - 0.5) { var w = 6 + r() * 9; if (end - u - w < 4) w = end - u; clipped(u + 0.45, u + w - 0.45, y, y + h, keep).forEach(function (s) { out.push(brickAt(run.at, s[0], s[1], y + 0.45, y + h - 0.45, 1.1, 0.9)); }); u += w; }
            y += h;
          }
        } },
        timber: { name: 'Timber frame', c2: '#7a5236', cover: function (run, H, keep, out) {
          function beam(u0, u1, y0, y1) { clipped(u0, u1, y0, y1, keep).forEach(function (s) { out.push(brickAt(run.at, s[0], s[1], y0, y1, 1.1, 0.1)); }); }
          var end = run.u0 + run.len - (run.round ? 0.05 : 0);
          beam(run.u0, end, FLOOR, FLOOR + 3.6); beam(run.u0, end, H - 4.2, H - 0.3);
          run.cells.forEach(function (c) {
            function post(u) { // an upright, split round holes
              var parts = [[FLOOR + 3.5, H - 4.1]];
              keep.forEach(function (k) { if (k.u1 < u - 1.6 || k.u0 > u + 1.6) return; parts = [].concat.apply([], parts.map(function (s) { return [[s[0], Math.min(s[1], k.y0)], [Math.max(s[0], k.y1), s[1]]]; })).filter(function (s) { return s[1] - s[0] > 3; }); });
              parts.forEach(function (s) { out.push(brickAt(run.at, u - 1.6, u + 1.6, s[0], s[1], 1.08, 0.1)); });
            }
            post(c.u - c.w / 2 + 1.7); post(c.u + c.w / 2 - 1.7);
            if (run.round || keep.some(function (k) { return k.u1 > c.u - c.w / 2 && k.u0 < c.u + c.w / 2; })) { if (!run.round) return; post(c.u); return; }
            [-1, 1].forEach(function (s) { // braces from the bottom middle to the top corners
              var n = 12, k, a, b, y0 = FLOOR + 3, y1 = H - 4, x0 = c.u + s * 1.2, x1 = c.u + s * (c.w / 2 - 3.4), rows = [[-1.9, -0.8], [-1.9, 0], [-0.9, 1.04], [1.8, 1.04], [1.8, -0.8]].map(function (q) { return [0, 1].map(function (e) { return run.at(e ? x1 : x0, (e ? y1 : y0) + q[0], q[1] + 0.01 * s); }); });
              out.push(tile(rows));
            });
          });
        } },
        scales: { name: 'Fairy scales', cover: function (run, H, keep, out) {
          rowsTo(H - 3, 6.5).forEach(function (y, k) { var n = Math.max(3, Math.round(run.len / 7.6)), w = run.len / n, u; for (u = run.u0 - (k % 2 ? w / 2 : 0); u < run.u0 + run.len - 0.5; u += w) { var a = Math.max(run.u0, u), b = Math.min(run.u0 + run.len, u + w); if (b - a < 1.5 || clipped(a, b, y, y + 7, keep).reduce(function (t, s) { return t + s[1] - s[0]; }, 0) < b - a - 0.1) continue; out.push(scale(run.at, a + 0.15, b - 0.15, y + 2.2, Math.min(H - 0.4, y + 9), 1.2)); } });
        } }
      };
      // One rounded shingle: thick at its lower edge, which starts at 45 degrees, thin at the top.
      function scale(at, u0, u1, y0, y1, d, flat) {
        var rows = [[0, -0.8], [0, 0], [d, d], [null, 0.12], [null, -0.8]], n = flat ? 1 : 4;
        return tile(rows.map(function (r) {
          var l = [], k;
          for (k = 0; k <= n; k++) { var f = k / n * 2 - 1, drop = flat ? 0 : 2.2 * (Math.sqrt(1 - f * f * 0.96) - 0.2); l.push(at(u0 + (u1 - u0) * k / n, r[0] === null ? y1 : y0 - drop + r[0], r[1])); }
          return l;
        }));
      }

      // ---------------------------------------------------------------------
      // Roofs. A profile is a list of [inset from the eave, height] points. Pushed along a ridge it gives a gable; run round the outline, a hip or a cone.
      // ---------------------------------------------------------------------
      function curve(n, f) { var o = [], i; for (i = 0; i <= n; i++) o.push(f(i / n)); return o; }
      function prof(list) { return function (h) { return list.map(function (q, i) { return [q[0] * h, i < 2 ? q[1] : 1.6 + q[1] * h]; }); }; }
      var ROOFS = {
        gable: { name: 'Gable', ridge: true, cover: 'scallop', color: '#e2504a', prof: prof([[0, 0], [0, 1.6], [1, 1.08]]) },
        steep: { name: 'Steep gable', ridge: true, cover: 'slate', color: '#4f86d9', prof: prof([[0, 0], [0, 1.6], [1, 1.7]]) },
        barn: { name: 'Barn roof', ridge: true, cover: 'plank', color: '#8a5a3a', prof: prof([[0, 0], [0, 1.6], [0.34, 0.82], [1, 1.54]]) },
        hobbit: { name: 'Round-top', ridge: true, cover: 'straw', color: '#7cc05f', prof: prof([[0, 0], [0, 1.6], [0.06, 0.3], [0.18, 0.6], [0.36, 0.88], [0.62, 1.18], [1, 1.6]]) },
        hip: { name: 'Pyramid', cover: 'scallop', color: '#f58a3c', prof: prof([[0, 0], [0, 1.6], [0.965, 1.05]]) },
        witch: { name: 'Pointy hat', cover: 'scallop', color: '#a884dd', prof: prof([[0, 0], [0, 1.6], [0.26, 0.3], [0.5, 0.72], [0.72, 1.32], [0.965, 2.35]]) },
        dome: { name: 'Dome', cover: 'slate', color: '#4f86d9', prof: function (h) { return [[0, 0], [0, 1.6]].concat(curve(9, function (t) { var a = (t * 0.94 + 0.04) * Math.PI / 2; return [h * (1 - Math.cos(a)) * 1.02, 1.6 + 1.08 * h * Math.sin(a)]; })); } },
        onion: { name: 'Onion dome', cover: 'smooth', color: '#e9b13b', prof: prof([[0, 0], [0, 1.6], [0.2, 0.2], [0.11, 0.4], [0.07, 0.58], [0.1, 0.78], [0.22, 1.0], [0.42, 1.2], [0.63, 1.38], [0.8, 1.62], [0.91, 1.95], [0.965, 2.3]]) },
        toadstool: { name: 'Toadstool', cover: 'spots', color: '#e2504a', eave: 1.7, prof: prof([[0.04, 0], [0, 1.6], [0.02, 0.2], [0.09, 0.44], [0.22, 0.68], [0.42, 0.87], [0.68, 0.98], [0.95, 1.02]]) },
        pagoda: { name: 'Pagoda', cover: 'slate', color: '#3f9e8f', prof: prof([[0, 0], [0, 1.6], [0.2, 0.15], [0.48, 0.52], [0.48, 0.58], [0.36, 0.74], [0.36, 0.8], [0.54, 0.94], [0.76, 1.26], [0.965, 1.9]]) },
        thatch: { name: 'Thatched', cover: 'straw', color: '#d9b36a', eave: 1.2, prof: prof([[0, 0], [0, 1.6], [0.05, 0.2], [0.3, 0.52], [0.62, 0.88], [0.965, 1.16]]) },
        castle: { name: 'Castle top', deck: 'castle', color: '#c9c3b8' },
        terrace: { name: 'Roof terrace', deck: 'terrace', color: '#c79a6b' },
        lawn: { name: 'Grass roof', deck: 'lawn', color: '#7cc05f' }
      };
      var COVERS = { scallop: 'Scallops', slate: 'Slates', plank: 'Planks', straw: 'Straw', smooth: 'Smooth', spots: 'Spots' };

      function insetAt(pr, w) { // the point a distance w up the slope, counted from the eave edge (profile point 1)
        var i, l;
        for (i = 1; i < pr.length - 1; i++) {
          l = Math.hypot(pr[i + 1][0] - pr[i][0], pr[i + 1][1] - pr[i][1]);
          if (w <= l || i === pr.length - 2) { var dx = (pr[i + 1][0] - pr[i][0]) / l, dy = (pr[i + 1][1] - pr[i][1]) / l; return { i: pr[i][0] + dx * w, y: pr[i][1] + dy * w, ni: -dy, ny: dx }; }
          w -= l;
        }
        return { i: pr[1][0], y: pr[1][1], ni: -1, ny: 0 };
      }
      function slopeLen(pr) { var i, l = 0; for (i = 1; i < pr.length - 1; i++) l += Math.hypot(pr[i + 1][0] - pr[i][0], pr[i + 1][1] - pr[i][1]); return l; }
      function topAt(pr, inset) { // the roof surface over a point this far in from the eave
        var i;
        for (i = pr.length - 1; i > 1; i--) if (inset >= pr[i - 1][0] - 1e-6 && (inset <= pr[i][0] || i === pr.length - 1)) { var d = pr[i][0] - pr[i - 1][0], f = d < 1e-6 ? 1 : clamp((inset - pr[i - 1][0]) / d, 0, 1), dy = pr[i][1] - pr[i - 1][1], l = Math.hypot(d, dy) || 1; return { y: pr[i - 1][1] + f * dy, ni: -dy / l, ny: d / l }; }
        return { y: pr[1][1], ni: -1, ny: 0 };
      }

      // spec: { style, cover, w, d: wall size in x and z, round, e: [front, right, back, left] overhang, turn }. Centred on the origin, bottom at y = 0.
      function roofShape(spec) {
        var def = ROOFS[spec.style], hx = spec.w / 2 + WALL_GROW, hz = spec.d / 2 + WALL_GROW, e = spec.e, out = { main: [], tiles: [], trim: [], ends: [] };
        var X0 = -hx - e[3], X1 = hx + e[1], Z0 = -hz - e[2], Z1 = hz + e[0], cx = (X0 + X1) / 2, cz = (Z0 + Z1) / 2, HX = (X1 - X0) / 2, HZ = (Z1 - Z0) / 2, R = hx + Math.min.apply(null, e);
        var emax = Math.max.apply(null, e), round = spec.round && !def.ridge;
        function wallRing(d) { return spec.round ? disc(0, 0, hx - d, 48) : rectWalk(-hx + d, -hz + d, hx - d, hz - d, Math.max(0.8, CORNER - d), 5).map(function (p) { return [p[0], p[1]]; }); }
        function baseOf(edge, hole) { // the flat bottom with its groove, up to FLOOR
          out.main.push(plate(edge, [wallRing(GROOVE0)], 0, GROOVE_H + 0.1), plate(wallRing(GROOVE1), hole ? [hole] : [], 0, GROOVE_H + 0.1), plate(edge, hole ? [hole] : [], GROOVE_H, FLOOR));
          out.main.push.apply(out.main, grooveTop(wallRing));
        }
        function outlineAt(i) { // the eave outline moved in by i
          return round ? disc(0, 0, Math.max(0.5, R - i), 56) : rectWalk(X0 + i, Z0 + i, X1 - i, Z1 - i, Math.max(0.35, Math.min(3 - i, HX - i, HZ - i) * 0.9), 3).map(function (p) { return [p[0], p[1]]; });
        }
        if (def.deck) {
          var edge = outlineAt(0), T = FLOOR + 0.8, half = round ? R : 0;
          out.main.push(plate(edge, [wallRing(GROOVE0)], 0, GROOVE_H + 0.1), plate(wallRing(GROOVE1), [], 0, GROOVE_H + 0.1), plate(edge, [], GROOVE_H, T));
          out.main.push.apply(out.main, grooveTop(wallRing));
          var perim = round ? TAU * R : 4 * (HX + HZ), step = def.deck === 'castle' ? 11 : 5.2, n = Math.max(8, Math.round(perim / step)), k;
          var P = function (s) { // a point on the edge and its outward direction
            if (round) { var a = s / R; return [R * Math.sin(a), R * Math.cos(a), Math.sin(a), Math.cos(a)]; }
            s = ((s % perim) + perim) % perim; var sd = [2 * HX, 2 * HZ, 2 * HX, 2 * HZ], q = 0; while (s > sd[q] && q < 3) { s -= sd[q]; q++; }
            var o = SIDES[q], m = s - sd[q] / 2, hh = q % 2 ? HX : HZ; return [cx + o.n[0] * hh + o.t[0] * m, cz + o.n[1] * hh + o.t[1] * m, o.n[0], o.n[1]];
          };
          var block = function (s0, s1, d0, d1, y0, y1, point) {
            var A = P((s0 + s1) / 2), w = (s1 - s0) / 2, t = [A[3], -A[2]], at = function (u, y, d) { return [A[0] + t[0] * u - A[2] * d, y, A[1] + t[1] * u - A[3] * d]; };
            return pushed(point ? [[-w, y0], [w, y0], [w, y1 - w], [0, y1], [-w, y1 - w]] : [[-w, y0], [w, y0], [w, y1], [-w, y1]], d0, d1, at);
          };
          if (def.deck === 'castle') {
            var inner = round ? disc(0, 0, R - 2.6, 56) : outlineAt(2.6);
            out.main.push(plate(edge.map(function (q) { return [q[0] * 0.9999, q[1] * 0.9999]; }), [inner], T - 0.4, T + 4));
            for (k = 0; k < n; k++) { // merlons, kept off the corners so they stay square
              var s = (k + 0.5) * perim / n; if (!round) { var side = [2 * HX, 2 * HZ, 2 * HX, 2 * HZ], q2 = 0, rem = s; while (rem > side[q2] && q2 < 3) { rem -= side[q2]; q2++; } if (rem < 3.6 || rem > side[q2] - 3.6) continue; }
              out.main.push(block(s - 3.2, s + 3.2, 0.03, 2.57, T + 3.6, T + 9.4));
            }
          } else if (def.deck === 'terrace') {
            for (k = 0; k < n; k++) { var s2 = (k + 0.5) * perim / n; out.trim.push(block(s2 - 1.7, s2 + 1.7, 0.5, 2.7, T - 0.4, T + 10, true)); }
            for (k = 0; k < Math.floor((HZ * 2 - 8) / 6); k++) { var zz = Z0 + 4 + k * 6; if (round) continue; out.tiles.push(box(function (x, y, z) { return [x, z, y]; }, X0 + 3.4, zz + 0.4, T - 0.3, X1 - 3.4, zz + 5.6, T + 0.6, 0.2)); }
          } else {
            out.main.push(plate(outlineAt(1.2), [], T - 0.2, T + 1.4)); T += 1.4;
            var r = rand(11), tufts = Math.round(HX * HZ / 40);
            for (k = 0; k < tufts; k++) { var gx = cx + (r() * 2 - 1) * (HX - 5), gz = cz + (r() * 2 - 1) * (HZ - 5); if (round && Math.hypot(gx, gz) > R - 5) continue; out.tiles.push(stud([gx, T, gz], [0, 1, 0], 1.7 + r(), 2.6 + r() * 1.6, true)); }
          }
          out.height = T; out.flat = true; out.lo = [X0, Z0]; out.hi = [X1, Z1];
          out.surf = function () { return { y: T, n: [0, 1, 0] }; };
          return out;
        }

        var ridgeX = def.ridge && (spec.w > spec.d + 1 ? !spec.turn : spec.w < spec.d - 1 ? !!spec.turn : !!spec.turn);  // the ridge runs along the longer side
        var hb = def.ridge ? (ridgeX ? HZ : HX) : round ? R : Math.min(HX, HZ), pr = def.prof(hb), len = slopeLen(pr), faces = [];
        out.pr = pr; out.height = pr[pr.length - 1][1]; out.lo = [X0, Z0]; out.hi = [X1, Z1];

        if (def.ridge) {
          var at = ridgeX ? function (b, y, a) { return [a, y, cz + b]; } : function (b, y, a) { return [cx + b, y, a]; };
          var a0 = ridgeX ? X0 : Z0, a1 = ridgeX ? X1 : Z1, wa = ridgeX ? hx : hz, wb = ridgeX ? hz : hx, cb = ridgeX ? cz : cx;
          var under0 = below(pr, 2.7, hb), full = function (list) { return list.map(function (q) { return [q[0] - hb, q[1]]; }).concat(list.slice().reverse().filter(function (q) { return Math.abs(q[0] - hb) > 1e-4; }).map(function (q) { return [hb - q[0], q[1]]; })); };
          out.main.push(pushed(full(pr).concat(full(under0).reverse()), a0, a1, at));
          var edgeB = [[-hb + 0.6, -wa], [hb - 0.6, -wa], [hb - 0.6, wa], [-hb + 0.6, wa]].map(function (q) { var p3 = at(q[0], 0, q[1]); return [p3[0], p3[2]]; });
          baseOf(edgeB, wallRing(FLOOR));
          var fill = full(below(pr, 1.9, hb, 3.6));
          [-1, 1].forEach(function (s) { out.ends.push(pushed(fill, s * wa, s * (wa - 3), at)); });
          // white edges along the gable ends, and a ridge cap
          var rim = full(above(pr, 0.9, hb)).concat(full(below(pr, 2.2, hb)).reverse());
          if (Math.abs(a0) - wa > 2) out.trim.push(pushed(rim, a0 - 0.7, a0 + 1.5, at));
          if (Math.abs(a1) - wa > 2) out.trim.push(pushed(rim, a1 - 1.5, a1 + 0.7, at));
          var yr = out.height, yc = topAt(pr, hb - 2.6).y, cut0 = Math.abs(a0) - wa > 2 ? 1.4 : 0, cut1 = Math.abs(a1) - wa > 2 ? 1.4 : 0;
          out.trim.push(pushed([[-2.6, yc - 0.7], [0, yr - 1.2], [2.6, yc - 0.7], [2.3, yc + 1.9], [0, yr + 1.9], [-2.3, yc + 1.9]], a0 + cut0, a1 - cut1, at));
          [-1, 1].forEach(function (s) { faces.push({ lim: function () { return [a0 + cut0, a1 - cut1]; }, pt: function (u, w, h) { var q = insetAt(pr, w); return at(s * (hb - q.i - q.ni * h), q.y + q.ny * h, u); } }); });
          out.surf = function (x, z) { var b = ridgeX ? z - cz : x - cx, q = topAt(pr, hb - Math.abs(b)), g = b < 0 ? -1 : 1; return { y: q.y, n: ridgeX ? [0, q.ny, -q.ni * g] : [-q.ni * g, q.ny, 0] }; };
          out.gable = { along: ridgeX ? 'x' : 'z', wa: wa, top: function (b) { return topAt(pr, hb - Math.abs(b - cb)).y - 3.4; }, cb: cb };
        } else {
          // cavity: a 45 degree tent as wide as the shell allows
          var d0 = emax + FLOOR + 0.3, samples = [], i, l2 = len, w;
          for (w = 0; w <= len; w += 1) { var sq = insetAt(pr, w); samples.push([sq.i, sq.y]); } samples.push(pr[pr.length - 1]);
          while (d0 < hb && samples.some(function (q) { return q[1] > FLOOR && ((d0 + (q[1] - FLOOR) / 1.08) - q[0]) * 0.72 < 2.7; })) d0 += 0.5;
          var solid = d0 > hb - 4, rings = [];
          function ringAt(i2, y) { return outlineAt(i2).map(function (q) { return [q[0], y, q[1]]; }); }
          if (solid) rings.push(ringAt(0.03, 3.6));
          else { rings.push(ringAt(hb - 0.08, FLOOR + (hb - 0.08 - d0) * 1.08), ringAt(d0, FLOOR), ringAt(d0, 3.6), ringAt(pr[0][0] + 0.03, 3.6)); }
          pr.forEach(function (q) { if (q[1] > 3.7) rings.push(ringAt(q[0], q[1])); });
          // the skirt under y = 3.6 is the base plate itself
          baseOf(outlineAt(0), solid ? null : outlineAt(d0 - 0.02));
          out.main.push(loft(rings));
          if (round) faces.push({ round: true, r: function (w2) { return R - insetAt(pr, w2).i; }, pt: function (a, w2, h) { var q = insetAt(pr, w2), rr = Math.max(0.4, R - q.i - q.ni * h); return [rr * Math.sin(a), q.y + q.ny * h, rr * Math.cos(a)]; } });
          else SIDES.forEach(function (sd, k2) {
            var hn = k2 % 2 ? HX : HZ, ht = k2 % 2 ? HZ : HX;
            faces.push({ lim: function (w2) { var i3 = insetAt(pr, w2).i; return [-(ht - i3) + 0.1, ht - i3 - 0.1]; }, pt: function (u, w2, h) { var q = insetAt(pr, w2), o = hn - q.i - q.ni * h; return [cx + sd.n[0] * o + sd.t[0] * u, q.y + q.ny * h, cz + sd.n[1] * o + sd.t[1] * u]; } });
          });
          out.trim.push(band([[0, 0], [0, 2.2]].map(function (q) { return outlineAt(-1.0).map(function (v) { return [v[0], q[1], v[1]]; }); }).concat([[0, 3], [0, 0]].map(function (q) { return outlineAt(0.8).map(function (v) { return [v[0], q[1], v[1]]; }); }))));
          out.surf = function (x, z) {
            if (round) { var d = Math.hypot(x, z) || 1e-6, q = topAt(pr, R - d); return { y: q.y, n: [-q.ni * x / d, q.ny, -q.ni * z / d] }; }
            var dx = HX - Math.abs(x - cx), dz = HZ - Math.abs(z - cz), q3 = topAt(pr, Math.min(dx, dz));
            return { y: q3.y, n: dx < dz ? [-q3.ni * (x < cx ? -1 : 1), q3.ny, 0] : [0, q3.ny, -q3.ni * (z < cz ? -1 : 1)] };
          };
        }
        layTiles(out.tiles, faces, spec.cover, len, spec.k);
        return out;
      }
      function offsetProfile(pr, d, hb) { // the slope moved out by d (or in, when negative)
        var seg = [], out = [], i;
        for (i = 1; i < pr.length - 1; i++) { var dx = pr[i + 1][0] - pr[i][0], dy = pr[i + 1][1] - pr[i][1], l = Math.hypot(dx, dy); seg.push({ p: [pr[i][0] - dy / l * d, pr[i][1] + dx / l * d], v: [dx / l, dy / l] }); }
        function atX(s, x) { return [x, s.p[1] + s.v[1] * (x - s.p[0]) / s.v[0]]; }
        for (i = 0; i < seg.length - 1; i++) { var a = seg[i], b = seg[i + 1], c = a.v[0] * b.v[1] - a.v[1] * b.v[0]; if (Math.abs(c) < 1e-6) { out.push(b.p); continue; } var t = ((b.p[0] - a.p[0]) * b.v[1] - (b.p[1] - a.p[1]) * b.v[0]) / c; out.push([a.p[0] + a.v[0] * t, a.p[1] + a.v[1] * t]); }
        return { first: seg[0], mid: out, last: atX(seg[seg.length - 1], hb) };
      }
      function below(pr, d, hb, y0) { var o = offsetProfile(pr, -d, hb), s = o.first; y0 = y0 || 0; return [[s.p[0] + s.v[0] * (y0 - s.p[1]) / s.v[1], y0]].concat(o.mid.filter(function (q) { return q[1] > y0 + 0.3; }), [o.last]); }
      function above(pr, d, hb) { var o = offsetProfile(pr, d, hb); return [[-d, 0], [-d, Math.max(1.2, pr[1][1] - 0.3)]].concat(o.mid, [o.last]); }

      function layTiles(out, faces, cover, len, k) {
        if (cover === 'smooth') return;
        k = k || 1;
        function hangs(f, u, w) { return f.pt(u, w, 1)[1] - f.pt(u, w, 0)[1] < 0.12; }   // no tiles where a roof curls back over itself
        if (cover === 'spots') {
          faces.forEach(function (f, fi) {
            var r = rand(5 + fi * 7), n = f.round ? 9 : 4, i, tries = [];
            for (i = 0; i < 60 && tries.length < n; i++) {
              var w = len * (0.12 + 0.7 * r()), rad = (3 + 3.2 * r()) * k, u, lim = f.round ? null : f.lim(w);
              if (f.round) u = r() * TAU; else { if (lim[1] - lim[0] < rad * 2.4) continue; u = lim[0] + rad + (lim[1] - lim[0] - 2 * rad) * r(); }
              var p = f.pt(u, w, 0), q = f.pt(u, w, 1);
              if (q[1] - p[1] < 0.42) continue;   // too steep there: the lower edge of a spot would hang
              if (tries.some(function (t) { return Math.hypot(t[0] - p[0], t[1] - p[1], t[2] - p[2]) < t[3] + rad + 1; })) continue;
              tries.push([p[0], p[1], p[2], rad]); out.push(stud(p, [q[0] - p[0], q[1] - p[1], q[2] - p[2]], rad, 1.5));
            }
          });
          return;
        }
        var rh = (cover === 'plank' ? 8 : cover === 'straw' ? 7.5 : 7) * k, tw = (cover === 'slate' ? 9.5 : cover === 'straw' ? 4.2 : 8) * k, W0 = cover === 'scallop' ? 2.4 : 1.75, rows = Math.max(2, Math.round((len - 1.95) / rh)), row, rr = rand(3);
        rh = (len - W0 - 0.2) / rows;
        faces.forEach(function (f) {
          for (row = 0; row < rows; row++) {
            if (f.round && f.r(W0 + row * rh) < 4) continue;
            if (hangs(f, 0, W0 + row * rh) || hangs(f, 0, W0 + (row + 0.4) * rh)) continue;
            var w0 = W0 + row * rh + (cover === 'scallop' ? 1 : 0), w1 = Math.min(len - 0.1, W0 + (row + 1) * rh + 1.2), lim = f.round ? [0, TAU * Math.max(1, f.r(w0))] : f.lim(w0), L = lim[1] - lim[0];
            var n = cover === 'plank' && !f.round ? 1 : Math.max(f.round ? 6 : 1, Math.round(L / tw)), w = L / n, i, off = row % 2 && cover !== 'plank' ? 0.5 : 0;
            for (i = 0; i < n + (off && !f.round ? 1 : 0); i++) {
              var a = lim[0] + (i - off) * w, b = a + w, gap = cover === 'plank' ? (f.round ? 0 : 0) : 0.18, jit = cover === 'straw' ? rr() * 2.2 - 0.6 : 0, ww = Math.max(W0 - 0.1, w0 - jit);
              if (!f.round) { a = Math.max(a, lim[0]); b = Math.min(b, lim[1]); if (b - a < 0.8) continue; }
              if (f.round && cover === 'plank') { b += 0.05; }
              out.push(scale(function (fc, a2, b2, rad, eps) { return function (u, y, h) { if (fc.round) return fc.pt(u / rad, y, h); var l = fc.lim(y), m = (l[0] + l[1]) / 2, c = l[1] - l[0] < 0.2 ? m : clamp(u, l[0], l[1]) + 0; if (u > l[1] || c === m) c -= 0.02 * (b2 - u) + eps; else if (u < l[0]) c += 0.02 * (u - a2) + eps; return fc.pt(c + (u - a2) * 1e-3, y, h); }; }(f, a, b, L / TAU, (i + 1) * 0.013), a + gap, b - gap, ww, w1, cover === 'straw' ? 1.3 : 1.05, cover === 'plank' || cover === 'slate' || cover === 'straw'));
            }
          }
        });
      }
      function stud(p, n, r, h, cone) { // a low round button (or a tuft) standing on a surface
        var l = Math.hypot(n[0], n[1], n[2]), N = [n[0] / l, n[1] / l, n[2] / l], a = Math.abs(N[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
        var U = [N[1] * a[2] - N[2] * a[1], N[2] * a[0] - N[0] * a[2], N[0] * a[1] - N[1] * a[0]], ul = Math.hypot(U[0], U[1], U[2]); U = U.map(function (q) { return q / ul; });
        var V = [N[1] * U[2] - N[2] * U[1], N[2] * U[0] - N[0] * U[2], N[0] * U[1] - N[1] * U[0]], s = cone ? 6 : 16;
        return loft((cone ? [[1, -0.8], [1, 0], [0.12, h]] : [[1, -1.4], [1, 0], [0.8, h * 0.72], [0.4, h]]).map(function (q) { var ring = [], i; for (i = 0; i < s; i++) { var x = r * q[0] * Math.cos(TAU * i / s), y = r * q[0] * Math.sin(TAU * i / s); ring.push([0, 1, 2].map(function (k) { return p[k] + U[k] * x + V[k] * y + N[k] * q[1]; })); } return ring; }));
      }
