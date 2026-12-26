      // =======================================================================
      // The monster (source: tools/monster-mixer/monster.js): what it is made of, where each part sits, its colours, its name, and the
      // one-piece figure that is printed. A monster is plain data, so it can be kept, sent to the background builder and drawn again:
      // { mix, body: { k, s }, heads: [{ k, s, at, top, eyes, mouth }], arms: { L: [], R: [] }, legs: { L, R }, tail, back, seed }
      // k is the kind (a key of SETS), s the seed that sets its size, colours, face and markings.
      // =======================================================================
      var COLORS = ['#ff7eb6', '#6fdcc6', '#ffd84d', '#9b7bff', '#4fb2ff', '#6dbb3c', '#d9e86a', '#8a5a3b', '#f39a2e', '#2f8f88', '#6a5cff', '#25cfe6', '#ff5fd2', '#b7f34a', '#a9b4d0', '#ff6a2b', '#ffc22e', '#8e2f5c', '#5c5470', '#ffa98c'];
      var FIXED = { W: '#ffffff', K: '#24222c', P: '#e8403f' }, KEYS = ['M', 'N', 'A', 'B', 'C'];
      function unlike(a, b) { // how different two colours look, 0 to about 765
        var q = [1, 3, 5].map(function (i) { return parseInt(a.substr(i, 2), 16) - parseInt(b.substr(i, 2), 16); }), r = (parseInt(a.substr(1, 2), 16) + parseInt(b.substr(1, 2), 16)) / 2;
        return Math.sqrt((2 + r / 256) * q[0] * q[0] + 4 * q[1] * q[1] + (3 - r / 256) * q[2] * q[2]);
      }
      // The five colours of a monster: skin, tummy and three accents. `mix` picks them out of all twenty, never two that look alike.
      function colorsOf(M) {
        var out = Object.assign({}, FIXED), l, n, r;
        if (isFinite(M.pal)) { // saved while there were four colour sets of five
          l = COLORS.slice(M.pal % 4 * 5, M.pal % 4 * 5 + 5); n = M.mix % 120; KEYS.forEach(function (k) { var q = l.length; out[k] = l.splice(n % q, 1)[0]; n = Math.floor(n / q); }); return out;
        }
        r = rng(M.mix * 31 + 11); l = COLORS.slice(); KEYS.forEach(function (k) { var c = out[k] = oneOf(r, l); l = l.filter(function (q) { return unlike(q, c) > 150; }); }); return out;
      }
      function tints(s) { var r = rng(s + 7777), a = oneOf(r, ['M', 'M', 'N', 'A', 'B', 'C']), b = oneOf(r, ['N', 'A', 'B', 'C', 'M'].filter(function (c) { return c !== a; })); return { 1: a, 2: b }; }

      // ---- Catching: what a part does to a monster. side: -1 left, 0 middle, 1 right. Returns the ids of the parts that are new ----
      var KIND_NAME = { head: 'Head', arm: 'Arm', leg: 'Legs', tail: 'Tail', back: 'Back', top: 'Headgear', eye: 'Extra eye', mouth: 'New mouth', paint: 'Paint', body: 'Body' };
      function newMonster(r) { return { mix: Math.floor(r() * 1e6), body: { k: oneOf(r, Object.keys(BODIES)), s: 1 + Math.floor(r() * 1e6) }, heads: [], arms: { L: [], R: [] }, legs: {}, seed: 1 + Math.floor(r() * 1e6) }; }
      function headAt(M, at) { return M.heads.filter(function (h) { return h.at === at; })[0]; }
      function nearestHead(M, side) { return M.heads.slice().sort(function (a, b) { return Math.abs(a.at - side) - Math.abs(b.at - side); })[0]; }
      function addPart(M, it, side) {
        var t = it.t, p = { k: it.k, s: it.s }, S = side > 0 ? 'R' : 'L', h;
        if (t === 'head') {
          if (!M.heads.length) { p.at = 0; ['top', 'eyes', 'mouth'].forEach(function (q) { if (M[q]) { p[q] = M[q]; delete M[q]; } }); M.heads.push(p); return 'head0'; }
          p.at = side; h = headAt(M, side); if (h) { p.top = h.top; M.heads.splice(M.heads.indexOf(h), 1); } M.heads.push(p); M.heads.sort(function (a, b) { return a.at - b.at; }); return 'head' + side;
        }
        if (t === 'arm') { var l = M.arms[S]; if (l.length > 1) l.shift(); l.push(p); return 'arm' + S + (l.length - 1); }
        if (t === 'leg') { if (!M.legs.L) M.legs.L = M.legs.R = p; else M.legs[S] = p; return 'leg' + S; }
        if (t === 'tail' || t === 'back') { M[t] = p; return t; }
        if (t === 'paint') { M.mix = it.s; delete M.pal; return ''; }
        h = nearestHead(M, side) || M;
        if (t === 'top') h.top = p; else if (t === 'eye') h.eyes = Math.min((h.eyes || 0) + 1, 4); else if (t === 'mouth') h.mouth = it.k;
        return (t === 'top' ? 'top' : 'head') + (h === M ? '' : h.at);
      }
      // Where a part would go, for the marker in the game.
      function losePart(M, r) { // a bomb takes one part off
        var l = [];
        M.heads.forEach(function (h) { l.push([M.heads.length > 1 ? 1 : 0.15, 'head' + h.at, function () { M.heads.splice(M.heads.indexOf(h), 1); if (M.heads.length === 1) M.heads[0].at = 0; }]); if (h.top) l.push([1, 'top' + h.at, function () { delete h.top; }]); });
        ['L', 'R'].forEach(function (S) { M.arms[S].forEach(function (a, i) { l.push([1, 'arm' + S + i, function () { M.arms[S].splice(i, 1); }]); }); });
        if (M.tail) l.push([1, 'tail', function () { delete M.tail; }]); if (M.back) l.push([1, 'back', function () { delete M.back; }]);
        if (!l.length) return null;
        var sum = l.reduce(function (a, b) { return a + b[0]; }, 0), t = r() * sum, i = 0; while (i < l.length - 1 && (t -= l[i][0]) > 0) i++;
        l[i][2](); return l[i][1];
      }

      // ---- Layout ----
      var STAND_BODY = null, STAND_HEAD = null; // what a falling hat or pair of wings is drawn against
      function shapeOf(t, k, s, x) {
        var set = SETS[t], r = rng(s);
        if (t === 'leg') return set[k].make(r, x === undefined ? set[k].tall : x);
        if (t === 'back') return set[k].make(r, x || STAND_BODY || (STAND_BODY = { S: skinOf('body.blob', 1, 1, 1), h: 32, w: 18 }));
        if (t === 'top') return set[k].make(r, x || STAND_HEAD || (STAND_HEAD = { S: skinFrom(ball([0, 14, 0], 14.6)), top: 28, half: 14.6 }));
        return set[k].make(r, x);
      }
      // Every part of the monster: { id, t, key: what its shape depends on, list: shells in its own axes, p: place, rz: turn, k: size, flip, tint }.
      function layout(M) {
        var out = [], c = tints(M.body.s), n = M.heads.length, L = M.legs.L, R = M.legs.R, H = L ? Math.max(LEGS[L.k].tall, LEGS[R.k].tall) : 0, bk = M.body.k + M.body.s;
        function node(id, t, part, key, shape, at) { var o = Object.assign({ id: id, t: t, key: key, list: shape.list, rz: 0, k: 1, flip: false, tint: tints(part.s), kind: part.k }, at); out.push(o); return o; }
        function make(t, part, extra, key) { key = t + part.k + part.s + (key || ''); var m = layout.memo[key]; if (!m) { if (++layout.count > 400) { layout.memo = {}; layout.count = 0; } m = layout.memo[key] = shapeOf(t, part.k, part.s, extra); } return { key: key, m: m }; }
        var b = make('body', M.body).m, B = { S: b.S, h: b.h, w: b.w }, blist = b.list, by = H - (H ? 0 : 0.6);
        if (!n) { // no head: the tummy gets a face
          var f = rng(M.body.s + 5), nEyes = oneOf(f, [1, 2, 2, 3]) + (M.eyes || 0), face = { y: b.h * 0.66, k: 1.05, gap: 0.95, my: b.h * 0.38, mw: 6.4, n: nEyes, style: oneOf(f, EYES), lid: 'M', iris: 'A', mouth: M.mouth || oneOf(f, Object.keys(MOUTHS)) };
          blist = b.bare.concat(faceOn(b.S, face));
        }
        node('body', 'body', M.body, 'body' + bk + (n ? '' : 'face' + (M.eyes || 0) + (M.mouth || '')), { list: blist }, { p: [0, by, 0], tint: c });
        if (H) [['L', L, -1], ['R', R, 1]].forEach(function (q) { var g = make('leg', q[1], H, 'h' + H); node('leg' + q[0], 'leg', q[1], g.key, g.m, { p: [q[2] * clamp(b.w * 0.52, 6.6, 10), 0, 0], flip: q[2] < 0 }); });
        [['L', -1], ['R', 1]].forEach(function (q) {
          M.arms[q[0]].forEach(function (a, i, l) {
            var g = make('arm', a), two = l.length > 1, h = b.S.hit([0, b.h * (b.sh - (two && !i ? 0.3 : 0)), 0], [q[1], 0.1, two && !i ? 0.35 : 0.1]);
            node('arm' + q[0] + i, 'arm', a, g.key, g.m, { p: [h.p[0], h.p[1] + by, h.p[2]], flip: q[1] < 0, rz: q[1] * (two ? (i ? 10 : -14) : n > 1 ? -9 : 0), k: two ? 0.86 : 0.96 });
          });
        });
        if (M.tail) { var g = make('tail', M.tail), h = b.S.hit([0, 9, 0], [0, 0, -1]); node('tail', 'tail', M.tail, g.key, g.m, { p: [0, by + 9, h.p[2]] }); }
        if (M.back) { g = make('back', M.back, B, bk); node('back', 'back', M.back, g.key, g.m, { p: [0, by, 0] }); }
        function hat(part, on, id, key, at) { var g = make('top', part, on, key); node(id, 'top', part, g.key, g.m, at); }
        if (!n && M.top) hat(M.top, { S: b.S, top: b.h, half: b.w * 0.8 }, 'top', bk, { p: [0, by, 0] });
        var spread = n === 1 ? [[0, 0, 1]] : n === 2 ? [[-0.62, 13, 0.84], [0.62, -13, 0.84]] : [[-1.02, 25, 0.72], [0, 0, 0.82], [1.02, -25, 0.72]];
        M.heads.forEach(function (hd, i) {
          var key = 'e' + (hd.eyes || 0) + (hd.mouth || ''), g = make('head', hd, hd, key), s = spread[i], x = s[0] * 19 * (n === 3 ? 1.05 : 1), y = b.S.hit([x * 0.55, b.h * 0.5, 0], [0, 1, 0]).p[1], lift = n === 3 && !i || n === 3 && i === 2 ? -1 : n === 3 ? 4 : 0;
          var at = { p: [x * (n > 1 ? 0.84 : 1), by + y - 3.4 + lift, 0], rz: s[1], k: s[2] };
          if (n > 1) { var to = at.p, neck = tube([[x * 0.3, by + b.h * 0.6, 0, 7], [lerp(x * 0.3, to[0] - Math.sin(s[1] / 57.3) * 5, 0.5), by + b.h * 0.6 + (to[1] + 5 - by - b.h * 0.6) * 0.55, 0, 6.2], [to[0] - Math.sin(s[1] / 57.3) * 5, to[1] + 5, 0, 6.2]], 'M'); out.push({ id: 'neck' + hd.at, t: 'neck', key: 'neck' + [n, i, bk, H, lift].join(), list: [neck], p: [0, 0, 0], rz: 0, k: 1, flip: false, tint: c }); }
          node('head' + hd.at, 'head', hd, g.key, g.m, at);
          if (hd.top) hat(hd.top, { S: g.m.S, top: g.m.top, half: g.m.half }, 'top' + hd.at, g.key, at);
        });
        return { nodes: out, H: H, h: b.h, w: b.w, by: by };
      }
      layout.memo = {}; layout.count = 0;
      function inPlace(f, o) { // a shell where its part sits
        var g = o.flip ? function (x, y, z) { return f(-x, y, z); } : f;
        return o.rz || o.k !== 1 || o.p[0] || o.p[1] || o.p[2] ? put(g, o.p, o.rz, o.k) : g;
      }
      // A round limb through [x, y, z, radius] points, drawn here because its length depends on the monster.
      function tube(q, c) {
        var P = curve(q, 5), n = P.length, seg = 28, rows = [], p = [], N = [], A = [], I = [], i, j;
        P.forEach(function (v, i) { rows.push([v, 0, 1]); if (i === 0) for (j = 1; j < 5; j++) rows.unshift([v, -Math.sin(j * 0.36), Math.cos(j * 0.36)]); if (i === n - 1) for (j = 1; j < 5; j++) rows.push([v, Math.sin(j * 0.36), Math.cos(j * 0.36)]); });
        rows.forEach(function (r, k) {
          var a = P[Math.max(0, P.indexOf(r[0]) - 1)], b = P[Math.min(n - 1, P.indexOf(r[0]) + 1)], d = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), u = unit(cross3(d, [0, 0, 1])), w = cross3(d, u), v = r[0];
          for (j = 0; j < seg; j++) { var t = j / seg * TAU, m = [0, 1, 2].map(function (e) { return (u[e] * Math.cos(t) + w[e] * Math.sin(t)) * r[2] + d[e] * r[1]; }); p.push(v[0] + m[0] * v[3], v[1] + m[1] * v[3], v[2] + m[2] * v[3]); N.push(m[0], m[1], m[2]); A.push(lerp(0.75, 1, Math.sin(k / (rows.length - 1) * Math.PI))); if (k) { var o = (k - 1) * seg, J = (j + 1) % seg; I.push(o + j, o + J, o + seg + J, o + j, o + seg + J, o + seg + j); } }
        });
        for (j = 1; j < seg - 1; j++) { var e = (rows.length - 1) * seg; I.push(0, j + 1, j, e, e + j, e + j + 1); }
        var s = { c: c, m: { p: new Float32Array(p), n: new Float32Array(N), a: new Float32Array(A), i: new Uint16Array(I) } }; s.f = rope(P); return s;
      }
      function boxOf(s) { return boxOfMesh(s.m); }

      // ---- The printed figure ----
      var BASES = ['No base', 'Round', 'Stone', 'Gear'], BASE_H = 4;
      var PIECE = { body: 'Body', arm: 'Arm', leg: 'Leg', tail: 'Tail', back: 'Back', head: 'Head', top: 'Headgear', neck: 'Neck', mound: 'Stand' };
      function buildMonster(p, draft) {
        var M = p.monster, C = colorsOf(M), A = layout(M), R = new Fig(JSON.stringify(M) + p.base, draft), solid = [], small = [], lift = p.base ? BASE_H : 0, foot = 15;
        function whole(f, box, o) { // far from a part its distance is that to a ball around it
          var m = [0, 1, 2].map(function (i) { return (box[0][i] + box[1][i]) / 2; }), r = Math.hypot(box[1][0] - m[0], box[1][1] - m[1], box[1][2] - m[2]) * o.k, w = Math.sin(o.rz * TAU / 360), v = Math.cos(o.rz * TAU / 360), x0 = (o.flip ? -m[0] : m[0]) * o.k, y0 = m[1] * o.k, c = [o.p[0] + x0 * v - y0 * w, o.p[1] + x0 * w + y0 * v + lift, o.p[2] + m[2] * o.k];
          var g = inPlace(f, o); return { c: c, r: r, f: function (x, y, z) { var d = Math.sqrt((x - c[0]) * (x - c[0]) + (y - c[1]) * (y - c[1]) + (z - c[2]) * (z - c[2])) - r; return d > 9 ? d : g(x, y - lift, z); } };
        }
        A.nodes.forEach(function (o) {
          o.list.forEach(function (s, i) {
            var b = boxOf(s); if (!b) return;
            var w = whole(s.f, b, o), col = C[o.tint[s.c] || s.c], e = { id: o.id + (i ? '_' + i : ''), f: w.f, color: col, k: { head: 3.4, arm: 2, leg: 2, tail: 2.4, neck: 4, top: 1.4, back: 1.4 }[o.t] || 1.4, c: w.c, r: w.r, name: o.id + (i ? '_' + i : ''), kind: o.kind, t: o.t };
            if (i) e.k = 0.8;
            if (s.d) { e.m = s.m; e.o = o; e.face = s.face; } (s.d ? small : solid).push(e);
            if (o.t === 'leg' || (o.t === 'body' && !A.H)) foot = Math.max(foot, Math.abs(o.p[0]) + b[1][0] - 4, b[1][2] - 3, -b[0][2] - 3);
          });
        });
        if (A.H > 5) { var top = A.by + 3.4 + lift, md = rope([[0, lift - 3, 0, Math.min(9, 5 + A.H * 0.3)], [0, top, 0, 3.4]]); solid.push({ id: 'mound', name: 'mound', t: 'mound', f: md, color: C.C, k: 0.8 }); } // a little rock under the tummy, so that it hangs over nothing
        melt(R, solid, small, lift, C.M);
        small.forEach(function (e) { stick(R, e, lift); });
        var out = { rig: R, L: {} }, rad = clamp(foot + 1.5, 20, 36);
        if (p.base) R.entries.push({ bone: 'base', name: 'base', color: C.C, tris: baseTris(p.base, rad) });
        if (p.base && p.plaque) plaque(cleanName(p.name), rad, p.base).forEach(function (e) { R.entries.push({ bone: 'base', name: e.name, color: C[e.c], tris: e.p }); });
        out.count = A.nodes.length;
        return out;
      }
      // Melts the pieces into one figure, propped from the bed up at about 35 degrees, and shares its skin out again: each point goes to its
      // nearest piece, so every piece keeps its colour. Small details count for the props but keep their own mesh. A core just under the
      // skin holds all of it together and fills the fine grooves where two colours meet.
      function melt(R, pieces, small, lift, coreColor) {
        var c = R.cell, n = pieces.length, lo = [BIG, 0, BIG], hi = [-BIG, 0, -BIG], i, k, j, a, p;
        pieces.concat(small).forEach(function (q) { if (q.c) for (i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], q.c[i] - q.r); hi[i] = Math.max(hi[i], q.c[i] + q.r); } });
        var g = new Grid([lo[0], -hi[2], 0], [hi[0], -lo[2], hi[1]], c), N = g.n, O = g.o;
        g.sample(function (x, y, z) {
          var d = pieces[0].f(x, z, -y), e; for (var i = 1; i < n; i++) { e = pieces[i].f(x, z, -y); if (e < d + pieces[i].k) d = smin(d, e, pieces[i].k); }
          return d;
        });
        // The details fill up from inside. What grows under them touches them, but nothing grows over a face or in front of it.
        function sampled(l) { return new Grid([lo[0], -hi[2], 0], [hi[0], -lo[2], hi[1]], c).sample(function (x, y, z) { var d = BIG, i, e; for (i = 0; i < l.length; i++) { e = l[i].f(x, z, -y); if (e < d) d = e; } return d; }).v; }
        var tiny = sampled(small.filter(function (e) { return !e.face; })), seen = small.filter(function (e) { return e.face; }), face = sampled(seen), open = sampled([].concat.apply([], seen.map(function (e) { return [2, 4].map(function (m) { return { f: function (x, y, z) { return e.f(x, y, z - m); } }; }); }))), v0 = g.v, all = v0.map(function (d, i) { return Math.min(d, tiny[i] - 0.2); });
        g.v = all.slice(); g.prop(0.66); for (i = 0; i < v0.length; i++) v0[i] = Math.min(v0[i], tiny[i] + 0.3, face[i] + 0.35, g.v[i] < all[i] - 1e-6 ? Math.max(g.v[i], 0.6 - face[i], 0.6 - open[i]) : BIG); g.v = v0;
        if (lift) g.trim([function (x, y, z) { return lift - 0.8 - z; }]);
        g.close();
        var hs = pieces.map(function () { return new Float32Array(g.v.length).fill(9); }), fs = new Float64Array(n), w, v = g.v;
        for (k = 0, p = 0; k < N[2]; k++) for (j = 0; j < N[1]; j++) for (a = 0; a < N[0]; a++, p++) {
          if (v[p] > 2 * c) continue;
          var m1 = BIG, m2 = BIG, who = 0, two = 0;
          for (i = 0; i < n; i++) { w = fs[i] = pieces[i].f(O[0] + a * c, O[2] + k * c, -O[1] - j * c); if (w < m1) { m2 = m1; two = who; m1 = w; who = i; } else if (w < m2) { m2 = w; two = i; } }
          for (i = 0; i < n; i++) { var near = i === who ? two : who, s = (fs[i] - (i === who ? m2 : m1)) / 2 - (pieces[i].color === pieces[near].color ? 0.7 : 0); if (s < 5) hs[i][p] = Math.max(v[p], Math.min(s, Math.max(v[p] + 0.9, s - 2.6))); }
        }
        function skin(x, y, z) { return g.at(x, -z, y); }
        pieces.map(function (q, i) { return { v: hs[i], name: q.name, color: q.color }; }).concat({ v: v.map(function (d) { return d + 0.2; }), name: 'core', color: coreColor }).forEach(function (q) {
          var m = Object.create(Grid.prototype), w; m.c = c; m.o = O; m.n = N; m.v = q.v; m.close();
          var t = m.mesh(); if (!t.length) return;
          for (w = 0; w < t.length; w += 3) { var b = t[w + 1]; t[w + 1] = t[w + 2]; t[w + 2] = -b; }
          var W = weld(t), F = W.first, e = 0.7 * c; // smooth shading across the seams: the normals come from the whole figure
          if (q.name !== 'core') for (w = 0; w < F.length; w++) {
            var x = t[F[w] * 3], y = t[F[w] * 3 + 1], z = t[F[w] * 3 + 2];
            if (y < c || Math.abs(skin(x, y, z)) > 0.3 * c) continue;
            var nx = skin(x + e, y, z) - skin(x - e, y, z), ny = skin(x, y + e, z) - skin(x, y - e, z), nz = skin(x, y, z + e) - skin(x, y, z - e), l = Math.hypot(nx, ny, nz) || 1;
            W.normal[w * 3] = nx / l; W.normal[w * 3 + 1] = ny / l; W.normal[w * 3 + 2] = nz / l;
          }
          R.entries.push({ bone: q.name, name: q.name, tris: t, color: q.color });
        });
      }
      // A small detail keeps its Blender mesh, sharp and clean. The melted figure fills it to half a millimetre under its skin and props it.
      function stick(R, e, lift) {
        var m = movedMesh(e.m, posed(e.o.p, 0, 0, e.o.rz, e.o.k)), I, i, t, low = lift ? lift - 0.8 : 0;
        if (e.o.flip) m = movedMesh(movedMesh(e.m, sized(-1, 1, 1)), posed(e.o.p, 0, 0, e.o.rz, e.o.k));
        I = m.i; t = new Float32Array(I.length * 3);
        for (i = 0; i < I.length; i++) { t[i * 3] = m.p[I[i] * 3]; t[i * 3 + 1] = Math.max(low, m.p[I[i] * 3 + 1] + lift); t[i * 3 + 2] = m.p[I[i] * 3 + 2]; }
        t.idx = Uint32Array.from(I); R.entries.push({ bone: e.id, name: e.name, tris: t, color: e.color });
      }
      // Rings of points [x, y, z] joined into a closed solid with flat ends.
      function skinRings(rings) {
        var t = [], n = rings[0].length, i, j;
        function tri(a, b, c) { t.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); }
        for (i = 0; i < rings.length - 1; i++) for (j = 0; j < n; j++) { var a = rings[i][j], b = rings[i][(j + 1) % n], c = rings[i + 1][j], d = rings[i + 1][(j + 1) % n]; tri(a, b, d); tri(a, d, c); }
        var lo = rings[0], hi = rings[rings.length - 1], m0 = [0, lo[0][1], 0], m1 = [0, hi[0][1], 0];
        [[lo, m0], [hi, m1]].forEach(function (q) { q[0].forEach(function (v) { q[1][0] += v[0] / n; q[1][2] += v[2] / n; }); });
        for (j = 0; j < n; j++) { tri(m0, lo[(j + 1) % n], lo[j]); tri(m1, hi[j], hi[(j + 1) % n]); }
        return new Float32Array(t);
      }
      function baseTris(kind, R) {
        var N = kind === 2 ? 8 : 96;
        function ring(y, d) { var l = []; for (var i = 0; i < N; i++) { var a = (i + 0.5) / N * TAU, q = kind === 3 ? R + 1 + clamp(Math.cos(a * 12) * 3, -1.6, 1.6) : kind === 2 ? R / Math.cos(Math.PI / 8) : R; l.push([(q - d) * Math.sin(a), y, (q - d) * Math.cos(a)]); } return l; }
        return skinRings([ring(0, 0.6), ring(0.6, 0), ring(BASE_H - 1.2, 0), ring(BASE_H, 1.2)]);
      }

      // ---- Name plaque: a block at the front of the base with the letters inlaid flush. Letters are rows of small boxes that overlap by a hair ----
      var FONT = { A: '0E11111F111111', B: '1E11111E11111E', C: '0E11101010110E', D: '1E11111111111E', E: '1F10101E10101F', F: '1F10101E101010', G: '0E11101713110F', H: '1111111F111111', I: '0E04040404040E', J: '0702020202120C', K: '11121418141211', L: '1010101010101F', M: '111B1515111111', N: '11111915131111', O: '0E11111111110E', P: '1E11111E101010', Q: '0E11111115120D', R: '1E11111E141211', S: '0F10100E01011E', T: '1F040404040404', U: '1111111111110E', V: '11111111110A04', W: '11111115151B11', X: '11110A040A1111', Y: '1111110A040404', Z: '1F01020408101F',
        0: '0E11131519110E', 1: '040C040404040E', 2: '0E11010204081F', 3: '1F02040201110E', 4: '02060A121F0202', 5: '1F101E0101110E', 6: '0608101E11110E', 7: '1F010204080808', 8: '0E11110E11110E', 9: '0E11110F01020C', '-': '0000001F000000', '.': '00000000000C0C', '!': '04040404040004', '&': '0C12140815120D', "'": '0C040800000000' };
      function cleanName(s) { return String(s || '').toUpperCase().replace(/[^A-Z0-9 .!&'-]/g, '').slice(0, 10); }
      function brick(x0, x1, y0, y1, z0, z1) { return Array.from(skinRings([[[x0, y0, z1], [x1, y0, z1], [x1, y0, z0], [x0, y0, z0]], [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]]])); }
      function plaque(text, R, kind) {
        if (!text.trim()) return [];
        var cols = text.length * 6 - 1, px = clamp((R * 1.4) / cols, 0.74, 0.84), w = cols * px, W = w / 2 + 3, front = (kind === 2 ? R * 1.085 : kind === 3 ? R + 2.6 : R) + 1.4, deep = 0.8, y0 = 0.9, T = y0 * 2 + 7 * px, block = [], ink = [], r, c;
        function bar(x0, x1, ya, yb, e) { return brick(x0 - e, x1 + e, ya - e, yb + e, front - deep, front); }
        function lit(r, c) { var g = FONT[text[Math.floor(c / 6)]]; return !!g && c % 6 < 5 && !!(parseInt(g.substr(r * 2, 2), 16) >> (4 - c % 6) & 1); }
        block = block.concat(brick(-W, W, 0, T, Math.sqrt(Math.max(R * R - W * W, 100)) - 4, front - deep + 0.2), bar(-W, W, 0, y0, 0), bar(-W, W, y0 + 7 * px, T, 0));
        for (r = 0; r < 7; r++) for (c = 0; c < cols;) {
          var on = lit(r, c), e = c; while (e < cols && lit(r, e) === on) e++;
          var x0 = c ? -w / 2 + c * px : on ? -w / 2 : -W, x1 = e < cols ? -w / 2 + e * px : on ? w / 2 : W, ya = y0 + (6 - r) * px, h = 0.02 + r % 2 * 0.01;
          if (on) { ink = ink.concat(bar(x0, x1, ya, ya + px, h + 0.02)); if (!c) block = block.concat(bar(-W, x0, ya, ya + px, h)); if (e >= cols) block = block.concat(bar(x1, W, ya, ya + px, h)); } else block = block.concat(bar(x0, x1, ya, ya + px, h));
          c = e;
        }
        return [{ name: 'plaque', c: 'K', p: new Float32Array(block) }, { name: 'letters', c: 'W', p: new Float32Array(ink) }];
      }

      // ---- Names and scores ----
      function monsterName(M) { var r = rng(M.seed * 3 + M.body.s), a = oneOf(r, ['Glo', 'Mu', 'Zog', 'Bli', 'Gru', 'Wob', 'Sno', 'Fiz', 'Kra', 'Bor', 'Squi', 'Twi', 'Nub', 'Ooz', 'Drog', 'Pip', 'Yak', 'Chom', 'Bub', 'Grim']), b = oneOf(r, ['rp', 'zz', 'bble', 'nk', 'gus', 'dle', 'ster', 'mo', 'bert', 'ky', 'lump', 'zilla', 'x', 'fang', 'noodle', 'boo', 'snort', 'ton']); return (a + b).replace(/(.)\1\1/, '$1$1').slice(0, 10); }
      function monsterTitle(M) { // "the three-headed squid with a jetpack"
        var n = M.heads.length, arms = M.arms.L.length + M.arms.R.length, r = rng(M.seed + 11), what = [], b = BODIES[M.body.k].name.toLowerCase();
        what.push(!n ? 'headless' : n === 2 ? 'two-headed' : n === 3 ? 'three-headed' : oneOf(r, ['grumpy', 'giggling', 'sneaky', 'sleepy', 'stompy', 'fearless', 'curious', 'very hungry']));
        if (arms > 2) what.push(['three', 'four'][arms - 3] + '-armed');
        var kin = n ? HEADS[M.heads[Math.floor(n / 2)].k].name.replace(/ head$/i, '').toLowerCase() : b, extra = [M.back && BACKS[M.back.k].name, M.tail && TAILS[M.tail.k].name].filter(Boolean).map(function (s) { return s.toLowerCase(); });
        return 'the ' + what.join(', ') + ' ' + kin + ' beast' + (extra.length ? ' with ' + (/s$/.test(extra[0]) ? '' : /^[aeiou]/.test(extra[0]) ? 'an ' : 'a ') + extra[0] : '');
      }
      function weirdness(M) { // 0 to 100: a full house of different parts with three heads and extra eyes
        var kinds = {}, pts = 8, eyes = 0, arms = M.arms.L.concat(M.arms.R);
        M.heads.forEach(function (h) { kinds['h' + h.k] = 1; if (h.top) { kinds['t' + h.top.k] = 1; pts += 3; } eyes += h.eyes || 0; if (h.mouth) pts += 2; });
        arms.forEach(function (a) { kinds['a' + a.k] = 1; }); if (M.legs.L) { kinds['l' + M.legs.L.k] = 1; kinds['l' + M.legs.R.k] = 1; }
        if (M.tail) kinds.tail = 1; if (M.back) kinds.back = 1; if (!M.heads.length) pts += 14;
        pts += Object.keys(kinds).length * 5 + Math.max(0, M.heads.length - 1) * 9 + Math.max(0, arms.length - 2) * 6 + eyes * 4;
        if (M.arms.L[0] && M.arms.R[0] && M.arms.L[0].k !== M.arms.R[0].k) pts += 5; if (M.legs.L && M.legs.L.k !== M.legs.R.k) pts += 7;
        return Math.min(100, Math.round(pts / 1.45));
      }

      // ---- What falls next ----
      var TYPES = ['head', 'arm', 'leg', 'tail', 'back', 'top', 'eye', 'mouth', 'paint'];
      function wants(M) { // how likely each type is: what is missing comes more often
        var arms = M.arms.L.length + M.arms.R.length, n = M.heads.length;
        return { head: n ? 2.2 - n * 0.4 : 9, arm: arms < 2 ? 5 : 2.4, leg: M.legs.L ? 1.5 : 5, tail: M.tail ? 0.8 : 3, back: M.back ? 0.8 : 3, top: M.heads.some(function (h) { return !h.top; }) ? 3 : 1.2, eye: 0.9, mouth: 0.7, paint: 1 };
      }
      function nextItem(M, r, bag) { // bag: the kinds that fell last, so that nothing repeats soon
        var w = wants(M), sum = 0, t, k, tries = 0; TYPES.forEach(function (q) { if (bag.filter(function (b) { return b.t === q; }).length > 1 && q !== 'arm') w[q] *= 0.25; sum += w[q]; });
        var u = r() * sum; for (var i = 0; i < TYPES.length; i++) { t = TYPES[i]; if ((u -= w[t]) <= 0) break; }
        do { k = t === 'paint' || t === 'eye' ? t : oneOf(r, Object.keys(t === 'mouth' ? MOUTHS : SETS[t])); } while (++tries < 12 && bag.some(function (b) { return b.k === k && b.t === t; }) && t !== 'paint' && t !== 'eye');
        return { t: t, k: k, s: 1 + Math.floor(r() * 1e6) };
      }
      // A monster made by a player who catches `n` things at random: for tests and the picture of the Edit tab.
      function randomMonster(seed, n) { var r = rng(seed), M = newMonster(r), bag = []; for (var i = 0; i < (n || 14); i++) { var it = nextItem(M, r, bag); bag.push(it); if (bag.length > 6) bag.shift(); addPart(M, it, oneOf(r, [-1, 0, 1])); } return M; }
      function validMonster(m) { // something that came back from the Workshop
        function part(t, q) { return q && SETS[t][q.k] && isFinite(q.s) ? q : undefined; }
        if (!m || !part('body', m.body) || !Array.isArray(m.heads) || !m.arms || !m.legs) return null;
        try { layout(m); return m; } catch (e) { return null; }
      }
