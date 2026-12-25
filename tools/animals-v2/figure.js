      // =======================================================================
      // Figure kit (source: tools/animals-v2/figure.js): solid, one-piece dress-up animals on top of tools/flexi-v2/kit.js and wardrobe.js.
      // A figure is a set of pieces (body, head, legs, tail) that melt into one shape, propped up from the bed as a whole, then shared out
      // again so that every piece has its own colour and can move on the stage. Nothing is jointed: the printed animal is solid.
      // =======================================================================
      var WORLD = [[-100, 0, -100], [100, 150, 100]];
      function none() { return BIG; }
      function mirror(f) { return function (x, y, z) { return f(Math.abs(x), y, z); }; }
      function side(f, s) { return function (x, y, z) { return f(s * x, y, z); }; }
      function shift(f, d) { return function (x, y, z) { return f(x - d[0], y - d[1], z - d[2]); }; }
      function carve(f, g, k) { return function (x, y, z) { return smax(f(x, y, z), -g(x, y, z), k || 0.8); }; }
      function blob(f, amp, w) { return function (x, y, z) { return f(x, y, z) - amp * Math.cos(x / w) * Math.cos(y / w + 1) * Math.cos(z / w); }; }
      function flatten(pts, k) { return pts.map(function (q) { return [q[0] * k, q[1] * k]; }); }
      // Rough bounds of a shape: the coarse nodes that come near it.
      function boundsOf(f, step) {
        var lo = [BIG, BIG, BIG], hi = [-BIG, -BIG, -BIG], s = step || 5, lim = s * 0.95;
        for (var y = WORLD[0][1]; y <= WORLD[1][1]; y += s) for (var z = WORLD[0][2]; z <= WORLD[1][2]; z += s) for (var x = WORLD[0][0]; x <= WORLD[1][0]; x += s) {
          var d = f(x, y, z);
          if (d > lim) { if (d > s * 2.5) x += Math.floor((d - lim) / s * 0.7) * s; continue; }
          if (x < lo[0]) lo[0] = x; if (x > hi[0]) hi[0] = x; if (y < lo[1]) lo[1] = y; if (y > hi[1]) hi[1] = y; if (z < lo[2]) lo[2] = z; if (z > hi[2]) hi[2] = z;
        }
        return lo[0] > hi[0] ? null : [[lo[0] - s, Math.max(lo[1] - s, 0), lo[2] - s], [hi[0] + s, hi[1] + s, hi[2] + s]];
      }

      // shape: the settings the body depends on, as text. Everything built is remembered under it.
      function Fig(shape, draft) {
        Rig.call(this, draft ? 1.7 : 0.85);
        this.shape = shape; this.key = shape; this.draft = draft; this.fine = draft ? 1.15 : 0.6; this.alias = {}; this.own = {};
      }
      Fig.prototype = Object.create(Rig.prototype);
      // pieces: [{ id, f, k: how softly it melts into the ones before, color, name }]. o: { reach: overhang allowed, cut: a hole in the finished figure, footing: below this height pieces meet along upright walls, so a thin stand leaves no slivers under the feet }
      Fig.prototype.fuse = function (pieces, o) {
        o = o || {};
        var self = this, c = this.cell, n = pieces.length, same = pieces.map(function (q) { return pieces.map(function (r) { return q.color === r.color; }); }), id = 'fuse|' + c + '|' + this.shape + '|' + same.map(function (r) { return r.indexOf(true); }).join(), old = Rig.memo.get(id);
        function total(x, y, z) { var d = pieces[0].f(x, y, z); for (var i = 1; i < n; i++) d = smin(d, pieces[i].f(x, y, z), pieces[i].k || 2); return d; }
        // which piece a point belongs to: negative where piece i is the nearest
        function share(i) { return function (x, y, z) { var a = BIG; for (var j = 0; j < n; j++) if (j !== i) a = Math.min(a, pieces[j].f(x, y, z)); return (pieces[i].f(x, y, z) - a) / 2; }; }
        if (!old) {
          var b = boundsOf(total, 6), g = new Grid([b[0][0], -b[1][2], 0], [b[1][0], -b[0][2], b[1][1]], c), N = g.n, O = g.o;
          g.sample(function (x, y, z) { return total(x, z, -y); });
          g.prop(o.reach || 0.77);
          if (o.cut) g.trim([function (x, y, z) { return -o.cut(x, z, -y); }]);
          g.close();
          // every node near or under the skin goes to its nearest piece
          var hs = pieces.map(function () { return n === 1 ? g.v : new Float32Array(g.v.length).fill(9); }), fs = new Float64Array(n), i, w;
          if (n > 1) for (var kk = 0, pp = 0; kk < N[2]; kk++) for (var jj = 0; jj < N[1]; jj++) for (var aa = 0; aa < N[0]; aa++, pp++) {
            var v = g.v[pp], m1 = BIG, m2 = BIG, who = 0, two = 0;
            if (v > 2 * c) continue;
            for (i = 0; i < n; i++) { w = fs[i] = pieces[i].f(O[0] + aa * c, Math.max(O[2] + kk * c, o.footing || 0), -O[1] - jj * c); if (w < m1) { m2 = m1; two = who; m1 = w; who = i; } else if (w < m2) { m2 = w; two = i; } }
            for (i = 0; i < n; i++) { var s = (fs[i] - (i === who ? m2 : m1)) / 2 - (same[i][i === who ? two : who] ? 0.7 : 0); if (s < 5) hs[i][pp] = Math.max(v, Math.min(s, Math.max(v + 0.9, s - 2.6))); } // under the skin the pieces reach into each other, and pieces of one colour also overlap a little on it, which hides the seam
          }
          var tris = pieces.map(function (q, i) {
            var h = hs[i], w;
            var m = Object.create(Grid.prototype); m.c = c; m.o = O; m.n = N; m.v = h; m.close();
            var t = m.mesh(), at = function (x, y, z) { return g.at(x, y, z); };
            // smooth shading across the seams: the normals come from the whole figure
            for (w = 0; w < t.length; w += 3) { var bb = t[w + 1]; t[w + 1] = t[w + 2]; t[w + 2] = -bb; }
            if (t.length) {
              var W = weld(t), F = W.first, e = 0.7 * c;
              for (w = 0; w < F.length; w++) {
                var x = t[F[w] * 3], y = t[F[w] * 3 + 1], z = t[F[w] * 3 + 2];
                if (y < c || Math.abs(at(x, -z, y)) > 0.3 * c) continue;
                var nx = at(x + e, -z, y) - at(x - e, -z, y), ny = at(x, -z, y + e) - at(x, -z, y - e), nz = at(x, -z - e, y) - at(x, -z + e, y), l = Math.hypot(nx, ny, nz) || 1;
                W.normal[w * 3] = nx / l; W.normal[w * 3 + 1] = ny / l; W.normal[w * 3 + 2] = nz / l;
              }
            }
            return t;
          });
          old = { g: g, tris: tris };
        } else Rig.memo.delete(id);
        Rig.memo.set(id, old);
        var G = old.g, skin = function (x, y, z) { var v = G.at(x, -z, Math.max(y, 0)); return y < 0 ? Math.hypot(Math.max(v, 0), y) : v; };
        this.skin = skin;
        pieces.forEach(function (q, i) {
          self.bones[q.id] = { id: q.id, bed: 0, cuts: [], lying: false, skin: G, at: skin };
          self.own[q.id] = share(i); self.own[q.id].f = q.f;
          if (self.tilt && self.tilt.bones.indexOf(q.id) >= 0) self.bones[q.id].at = self.tilt.untilt(skin);
          if (old.tris[i].length) self.entries.push({ bone: q.id, name: q.name || q.id, tris: old.tris[i], color: q.color });
        });
        return this;
      };
      // A stand-in for a bone with its own skin: collars look at the neck alone, socks at one leg.
      Fig.prototype.ghost = function (id, bone, at) { this.bones[id] = { id: id, bed: 0, cuts: [], lying: false, skin: true, at: at }; this.alias[id] = bone; };
      // Something worn or stuck on. o: { cell, reach, drop: how far below its lowest point it may grow props, clip: only what is inside `box` }
      Fig.prototype.add = function (bone, name, f, color, o) {
        o = o || {};
        var real = this.alias[bone] || bone, c = Math.max(o.cell || this.fine, this.draft ? 1 : 0.45), id = bone + '|' + name + '|' + c + '|' + this.key, old = Rig.memo.get(id);
        if (!old) {
          if (this.tilt && !o.world && this.tilt.bones.indexOf(real) >= 0) f = (function (f, box, t) { return t.tilt(box && o.clip ? function (x, y, z) { return Math.max(f(x, y, z), box[0][0] - x, x - box[1][0], box[0][1] - y, y - box[1][1], box[0][2] - z, z - box[1][2]); } : f); })(f, o.box, this.tilt);
          else if (o.box && (o.clip || /^saddle/.test(name))) f = (function (f, a, b) { return function (x, y, z) { return Math.max(f(x, y, z), a[0] - x, x - b[0], a[1] - y, y - b[1], a[2] - z, z - b[2]); }; })(f, o.box[0], o.box[1]);
          var b = boundsOf(f, 4), t = new Float32Array(0);
          if (b) {
            var bed = Math.max(0, b[0][1] - (o.drop === undefined ? 12 : o.drop)), g = new Grid([b[0][0], -b[1][2], 0], [b[1][0], -b[0][2], b[1][1] - bed], c), h = function (x, y, z) { return f(x, z + bed, -y); };
            g.sample(h).prop(o.reach || 0.9).close();
            t = g.mesh();
            for (var i = 0; i < t.length; i += 3) { var q = t[i + 1]; t[i + 1] = t[i + 2] + bed; t[i + 2] = -q; }
          }
          old = { tris: t };
        } else Rig.memo.delete(id);
        Rig.memo.set(id, old);
        if (Rig.memo.size > 500) Rig.memo.delete(Rig.memo.keys().next().value);
        if (old.tris.length) this.entries.push({ bone: real, name: name, tris: old.tris, color: color });
      };
      // A coloured patch: the skin wherever mask is negative, t mm proud. bones: the pieces it covers, so it moves with them.
      Fig.prototype.patch = function (name, mask, color, bones, t) {
        var self = this, skin = this.skin;
        if (this.patches) { // the Sculpt tab cuts the colour into its one skin instead, see clay.js
          (bones || ['body']).forEach(function (b, i) { if (self.own[b]) self.patches.push({ name: name + (i ? b.charAt(0).toUpperCase() + b.slice(1) : ''), bone: b, mask: self.tilt && self.tilt.bones.indexOf(b) >= 0 ? self.tilt.tilt(mask) : mask, color: color }); });
          return;
        }
        (bones || ['body']).forEach(function (b, i) {
          if (!self.own[b]) return;
          var own = self.own[b], mask1 = self.tilt && self.tilt.bones.indexOf(b) >= 0 ? self.tilt.tilt(mask) : mask;
          self.add(b, name + (i ? b.charAt(0).toUpperCase() + b.slice(1) : ''), function (x, y, z) {
            var d = Math.max(mask1(x, y, z), skin(x, y, z) - (t || 0.45));
            return d > 6 ? d : Math.max(d, own(x, y, z), -4 - skin(x, y, z));
          }, color, { cell: self.fine + 0.05, reach: 1.1, drop: 3, world: true });
        });
      };
      // Leans some pieces back (a howling head): they, their faces and their hats are drawn upright and turned `deg` degrees back about the point at. Set R.tilt before fuse().
      function leanBack(deg, at, bones) {
        var s = Math.sin(deg / 360 * TAU), c = Math.cos(deg / 360 * TAU);
        return {
          bones: bones,
          tilt: function (f) { return function (x, y, z) { y -= at[1]; z -= at[2]; return f(x, y * c - z * s + at[1], z * c + y * s + at[2]); }; },
          untilt: function (f) { return function (x, y, z) { y -= at[1]; z -= at[2]; return f(x, y * c + z * s + at[1], z * c - y * s + at[2]); }; }
        };
      }
      Fig.prototype.front = function (bone, x, y) {
        var at = this.bones[bone].at, z = 95, v, e = 0.8;
        for (var y0 = y, tries = 0; tries < 24; tries++) { // a point past the edge slides in to the nearest skin
          while (z > -60 && (v = at(x, y, z)) > 0) z -= Math.max(Math.min(v, 9) * 0.6, 0.05);
          if (z > -60) break;
          if (tries < 23) z = 95;
          if (y < 1.6) y = 1.6; else if (x) x -= clamp(x, -0.8, 0.8); else y -= 0.8;
        }
        var n = [at(x + e, y, z) - at(x - e, y, z), at(x, y + e, z) - at(x, y - e, z), at(x, y, z + e) - at(x, y, z - e)], l = Math.hypot(n[0], n[1], n[2]) || 1;
        return { p: [x, y0, z], n: [n[0] / l, n[1] / l, n[2] / l] };
      };
      // The skin met when walking from far out towards point c along direction d, and the outward normal there.
      Fig.prototype.hit = function (c, d, bone) {
        var at = bone ? this.bones[bone].at : this.skin, l = Math.hypot(d[0], d[1], d[2]), t = 70, v, e = 0.8;
        d = [d[0] / l, d[1] / l, d[2] / l];
        while (t > -20 && (v = at(c[0] + d[0] * t, c[1] + d[1] * t, c[2] + d[2] * t)) > 0) t -= Math.max(Math.min(v, 9) * 0.6, 0.05);
        var p = [c[0] + d[0] * t, c[1] + d[1] * t, c[2] + d[2] * t];
        var n = [at(p[0] + e, p[1], p[2]) - at(p[0] - e, p[1], p[2]), at(p[0], p[1] + e, p[2]) - at(p[0], p[1] - e, p[2]), at(p[0], p[1], p[2] + e) - at(p[0], p[1], p[2] - e)], m = Math.hypot(n[0], n[1], n[2]) || 1;
        return { p: p, n: [n[0] / m, n[1] / m, n[2] / m] };
      };
      // A shape drawn upright around y, stood on the skin where hit() lands.
      Fig.prototype.stud = function (f, c, d, sink) { var q = this.hit(c, d); return standOn(f, [q.p[0] - q.n[0] * (sink || 0), q.p[1] - q.n[1] * (sink || 0), q.p[2] - q.n[2] * (sink || 0)], [q.n[0], Math.max(q.n[1], -0.95), q.n[2]]); };
      Fig.prototype.onTop = function (x, z) { var y = 140; while (y > 0 && this.skin(x, y, z) > 0) y -= 0.15; return y; };

      // ---- Bodies on four legs, in several poses ----
      // d: { w: chubbiness, r: leg thickness, foot: foot size, up: extra leg length when standing, arm: 'wave' lifts one arm }. Returns the pieces and the places things go:
      // chin [y, z] where the head sits, neck: the turning point, legs { id: f }, paws, tail: root, seat, hand, belly(x, y): a mask for the tummy.
      var POSES = { sit: 0, stand: 1, lie: 2, beg: 3, curl: 4, teddy: 5 };
      function quad(pose, d) {
        var w = d.w || 1, r = d.r || 1, k = (d.foot || 1), up = d.up || 0, q = { legs: {}, paws: [], pose: pose }, F, H, arms;
        function pair(id, hind, f, paw) { [-1, 1].forEach(function (s) { q.legs['leg' + id + (s < 0 ? 'L' : 'R')] = side(f, s); if (paw) q.paws.push({ id: 'leg' + id + (s < 0 ? 'L' : 'R'), s: s, hind: hind, px: paw[0], pz: paw[1], top: paw[2], fk: k, sole: hind && pose === 'teddy' ? 9.6 : 0 }); }); }
        function foot(x, z, l) { return ell([x, 3.2 * k, z], [6.2 * k, 5.2 * k, (l || 7.6) * k]); }
        if (pose === 'sit') {
          q.body = any([ell([0, 18.5, 2], [15.4 * w, 21, 14 * w]), cap([0, 30, 0.6], [0, 45, 2.4], 12.6 * w, 10.8), cap([0, 32, -5], [0, 20, -18], 13.4 * w, 15.6 * w), ell([0, 14.6, -17], [16.4 * w, 17.8, 15.4 * w])], 6);
          F = any([rope([[10 * w, 27, 5, 6.4 * r], [11 * w, 14, 9.6, 5.8 * r], [10.8 * w, 5, 12, 5.2 * r]]), foot(10.8 * w, 14.6)], 2);
          H = any([ell([12.6 * w, 13, -14], [8.6 * r, 13.4, 12.8]), cap([15 * w, 4, -9], [16.4 * w, 3.6, 0], 5 * k, 5 * k), foot(16.4 * w, 1.4, 7)], 2);
          pair('F', 0, F, [10.8 * w, 12, 11]); pair('H', 1, H, [16.4 * w, 0, 7.6]);
          q.chin = [46, 3]; q.neckY = 42; q.tail = [0, 6, -29 * w]; q.seat = { z: -23, drop: 4, front: -9 }; q.hand = [17.6 * w, 16]; q.belly = [22, 15 * w, 20]; q.back = [0, 26, -22];
        } else if (pose === 'stand') {
          var y = 25 + up;
          q.body = any([cap([0, y, -21], [0, y + 1, 5], 15 * w, 14.4 * w), cap([0, y + 3, 5], [0, y + 16, 11], 12.4 * w, 10.8), function (x, z0, z) { // a pointed arch between front and back legs, so the tummy needs no support
            return Math.max(Math.abs(x) - 4.6, z0 - y, Math.abs(z + 7) - 12, (1.15 * Math.min(z + 18, 4 - z) - 5 - z0) * 0.66);
          }], 6);
          F = any([rope([[8.4 * w, y - 2, 6, 7.4 * r], [9 * w, 11, 7.4, 6.2 * r], [9 * w, 5, 7.6, 5.8 * r]]), foot(9 * w, 9.4, 7.4)], 2);
          H = any([rope([[8.6 * w, y - 1, -21, 9 * r], [9.4 * w, 12, -24, 6.4 * r], [9.4 * w, 5, -23, 5.8 * r]]), foot(9.4 * w, -21, 7.4)], 2);
          pair('F', 0, F, [9 * w, 7, 11]); pair('H', 1, H, [9.4 * w, -23, 9]);
          q.chin = [y + 17, 12]; q.neckY = y + 13; q.tail = [0, y + 5, -34 * w]; q.seat = { z: -13, drop: -10 - up, front: -2 }; q.hand = [15.6 * w, 12]; q.belly = [y - 4, 13 * w, 14]; q.back = [0, y, -20];
        } else if (pose === 'lie') {
          q.body = any([cap([0, 12.4, -23], [0, 14.4, 2], 15.6 * w, 14.6 * w), cap([0, 15, 2], [0, 25, 7], 13 * w, 11.4)], 6);
          F = any([cap([10.4 * w, 5.6, 4], [10.4 * w, 4.4, 22], 6 * r, 5.2 * r), foot(10.4 * w, 24, 7)], 2);
          H = any([ell([12.8 * w, 11, -21], [8.6 * r, 12, 12.4]), cap([15.6 * w, 4, -18], [17 * w, 3.8, -8], 5 * k, 5 * k), foot(17 * w, -6.6, 7)], 2);
          pair('F', 0, F, [10.4 * w, 22, 7]); pair('H', 1, H, [17 * w, -8, 7]);
          q.chin = [23, 8]; q.neckY = 21; q.tail = [0, 6, -36 * w]; q.seat = { z: -14, drop: 6, front: -3 }; q.hand = [17 * w, 24]; q.belly = [14, 13 * w, 12]; q.back = [0, 14, -20];
        } else if (pose === 'curl') {
          q.body = any([ell([0, 9.6, -10], [25.4 * w, 15.4, 20]), ell([0, 12, 2], [18 * w, 13, 14])], 5);
          F = any([cap([9 * w, 4, 14], [11 * w, 4, 30], 5.4 * r, 5 * r), foot(11 * w, 31, 6.4)], 2);
          H = any([ell([17.6 * w, 8.6, -13], [9.6 * r, 11.4, 12.4]), foot(23 * w, -3, 7.4)], 2);
          pair('F', 0, F, [11 * w, 29, 6]); pair('H', 1, H, [23 * w, -4, 6]);
          q.chin = [3, 13]; q.neckY = 13; q.tail = [0, 5, -28 * w]; q.seat = { z: -13, drop: 5, front: -6 }; q.hand = [19 * w, 28]; q.belly = null; q.back = [0, 12, -12];
        } else { // beg: upright on the hind feet; teddy: sitting with the legs out in front
          var t = pose === 'teddy';
          q.body = t ? any([ell([0, 20, -3], [17 * w, 23, 15 * w]), cap([0, 32, -2], [0, 42, 0], 12.6 * w, 11)], 5) : any([ell([0, 24, -4], [16 * w, 24, 14.6 * w]), cap([0, 36, -2], [0, 46, 0], 12.4 * w, 10.8)], 5);
          H = t ? any([cap([11.4 * w, 8, 0], [14 * w, 7.4, 15], 8.4 * r, 7.6 * r), ell([14.2 * w, 7.6, 18.6], [7.8 * k, 9 * k, 5.4 * k])], 2) : any([ell([9.8 * w, 11, -1], [8.4 * r, 11.4, 9.6]), foot(10.6 * w, 7.4, 9.4)], 2);
          var up1 = rope([[12.6 * w, 35, -1, 6.4 * r], [21 * w, 41, 2, 5.8 * r], [24.4 * w, 52, 4, 6.2 * r]]), low = t ? rope([[12.6 * w, 34, -1, 6.4 * r], [18.4 * w, 24, 4, 6 * r], [17.4 * w, 15.4, 11, 6.2 * r]]) : rope([[12 * w, 36, 0, 6.2 * r], [16 * w, 28, 6, 5.6 * r], [11.4 * w, 29.6, 14.6, 5.4 * r]]);
          pair('F', 0, low); if (d.arm === 'wave') q.legs.legFR = up1;
          pair('H', 1, H, t ? [14.2 * w, 16, 12] : [10.6 * w, 6, 7.6]);
          q.chin = [t ? 42 : 47, 1]; q.neckY = t ? 38 : 43; q.tail = [0, 7, -16 * w]; q.upright = true; q.seat = { z: -14 }; q.hand = t ? [22.6 * w, 11] : [17 * w, 12]; q.belly = [t ? 19 : 24, 15.4 * w, 20]; q.back = [0, 26, -12]; q.waist = t ? 22 : 16;
        }
        if (d.neck) { // a longer neck
          q.body = any([q.body, cap([0, q.chin[0] - 12, q.chin[1] - 4], [0, q.chin[0] + d.neck, q.chin[1] - 1], 11.6 * w, 9.4)], 5);
          q.chin[0] += d.neck; q.neckY += d.neck * 0.8;
        }
        q.pivot = [0, q.chin[0] - 3, q.chin[1] - 2];
        return q;
      }

      // Little toes, claws or pads at the front of every paw that stands on the bed. kind: 'toe', 'claw'. n: how many.
      function toes(R, q, color, kind, n) {
        R.key = R.shape;
        q.paws.forEach(function (a) {
          if (q.pose === 'teddy' && a.hind) return;
          var l = [];
          for (var i = 0; i < (n || 4); i++) {
            var t = i - ((n || 4) - 1) / 2, x = a.s * a.px + t * 10.8 / (n || 4) * a.fk, z = R.hit([x, 2, a.pz], [0, 0, 1], a.id).p[2];
            l.push(kind === 'claw' ? cap([x, 1.7, z - 0.8], [x * 1.01, 0.8, z + 2.2], 1.7 * a.fk, 0.7) : ell([x, 1.3, z - 0.2], [1.25 * a.fk, 1.7 * a.fk, 1.15]));
          }
          R.add(a.id, 'toes' + a.id.charAt(0).toUpperCase() + a.id.slice(1), any(l), color, { drop: 3, reach: 1 });
        });
      }

      // ---- Faces ----
      var MOUTHS = ['None', 'Smile', 'Open', 'Tongue out', 'Tiny fangs'];
      // h: { k: scale, ex, ey, es: eyes, my: mouth height, mw: half width of the mouth, nose: [kind, y, size], noseColor, cat: true for a w-shaped mouth, blush: [x, y], dark, iris }
      function face(p, R, h) {
        var k = h.k, ex = h.ex * p.eyeGap / 100, ey = h.ey, es = (h.es || 1.02) * k * p.eyeSize / 100, st = Math.round(p.eyes), i, dec = { reach: 1, drop: 4, cell: R.fine - 0.12 };
        R.key = R.shape + '|' + [p.eyes, p.eyeSize, p.eyeGap].join();
        // h.groups: [[ex, ey, size], ...] for creatures with other than two eyes; ex 0 is a single eye in the middle
        var rims = [], ink = [], shine = [];
        (h.groups || [[ex, ey, 1]]).forEach(function (g) {
          var x = h.groups ? g[0] * p.eyeGap / 100 : g[0], z = es * g[2], how = st === 3 && !x ? 0 : st, e = eyeShapes(R, how, x, g[1], z);
          [-1, 1].forEach(function (s) { if (how === 0 || (how === 3 && s < 0)) rims.push(R.onFront('head', ell([0, 0, 0], [5 * z, 5.6 * z, 0.9]), s * x, g[1], 0)); });
          ink = ink.concat(e.ink); shine = shine.concat(e.shine);
        });
        if (rims.length && h.iris) R.add('head', 'eyeWhites', any(rims), h.iris, dec);
        R.add('head', 'eyes', any(ink), '#24222c', dec);
        if (shine.length) R.add('head', 'shine', any(shine), '#ffffff', dec);
        if (p.brows >= 1) R.add('head', 'brows', any([-1, 1].map(function (s) { return R.onFront('head', ell([0, 0, 0], [2.8 * k, 1 * k, 0.9]), s * ex * 0.94, ey + 8.2 * es, -s * 8); })), h.brow || h.dark, dec);
        R.key = R.shape;
        if (h.nose) {
          var kind = h.nose[0], nk = h.nose[2] * k, ny = h.nose[1], f;
          if (kind === 'tri') f = R.onFront('head', pillow(poly2([[-2.7, 1.5], [2.7, 1.5], [2.4, 0.2], [0.7, -1.7], [-0.7, -1.7], [-2.4, 0.2]]), 0.7, 1.1), 0, ny, 0, nk * 1.1, 0.3);
          else if (kind === 'oval') f = R.onFront('head', ell([0, 0, 0], [3.5, 2.5, 2]), 0, ny, 0, nk);
          else f = any([-1, 1].map(function (s) { return R.onFront('head', ell([0, 0, 0], [1, 1.3, 0.7]), s * (h.nose[3] || 2.6) * k, ny, s * -14, nk); }));
          R.add('head', 'nose', f, h.noseColor, dec);
        }
        var m = Math.round(p.mouth), my = h.my, mw = (h.mw || 5) * k;
        if (m) {
          var arc = [], lip = function (x) { var u = Math.abs(x) / mw; return h.cat ? my - 1.2 * k * Math.sin(Math.min(u * 1.36, 1.36) * Math.PI) * (mw / (4.9 * k)) : my - 1.5 * k * (1 - u * u) * (mw / (5 * k)); };
          R.key = R.shape + '|m' + m;
          for (i = -8; i <= 8; i++) { var x = i / 8 * mw; arc.push([x, lip(x), R.front('head', x, lip(x)).p[2] - 0.22, 0.62]); }
          if (m === 2 || m === 3) R.add('head', 'tongue', R.onFront('head', m === 2 ? function (x, y, z) { return Math.max(ell([0, 0.4 * k, 0], [2.9 * k, 3.1 * k, 1])(x, y, z), y - 1.5 * k); } : ell([0, -0.5 * k, 0], [2 * k, 2.8 * k, 1.3]), 0, lip(0) - 1.6 * k, 0), m === 2 ? '#d9503f' : '#f2668b', dec);
          R.add('head', 'mouth', rope(arc), h.dark, dec);
          if (m === 4) R.add('head', 'fangs', any([-1, 1].map(function (s) { var x = s * mw * 0.5, y = lip(x) + 0.3 * k, z = R.front('head', x, y - 1).p[2]; return cap([x, y, z], [x, y - 2.2 * k, z + 0.2], 1 * k, 0.5 * k); })), '#ffffff', dec);
        }
        if (p.blush >= 1 && h.blush) { R.key = R.shape; R.add('head', 'blush', any([-1, 1].map(function (s) { return R.onFront('head', ell([0, 0, 0], [2.8 * k, 1.8 * k, 0.75]), s * h.blush[0], h.blush[1], 0); })), '#ff8f9f', dec); }
        return { eye: [ex, ey] };
      }
      // The eyes of a second creature in the scene (a stacked owl, a chick), on piece `bone`. n: number for the names.
      function moreEyes(p, R, bone, n, ex, ey, es, iris) {
        var was = R.bones.head, st = Math.round(p.eyes), dec = { reach: 1, drop: 4 }, e;
        R.bones.head = R.bones[bone]; R.key = R.shape + '|' + [p.eyes, p.eyeSize].join(); es *= p.eyeSize / 100;
        e = eyeShapes(R, st, ex, ey, es);
        if (iris && st === 0) R.add(bone, 'eyeWhites' + n, any([-1, 1].map(function (s) { return R.onFront('head', ell([0, 0, 0], [5 * es, 5.6 * es, 0.9]), s * ex, ey, 0); })), iris, dec);
        R.add(bone, 'eyes' + n, any(e.ink), '#24222c', dec);
        if (e.shine.length) R.add(bone, 'shine' + n, any(e.shine), '#ffffff', dec);
        R.bones.head = was; R.key = R.shape;
      }
      function beak(R, bone, y, k, len, wide) { // a short wide beak that needs no support
        var f = R.front(bone, 0, y).p;
        return any([ell([0, y + 0.8 * k, f[2] + 0.4 * len], [3.9 * k * (wide || 1), 2.5 * k, len]), ell([0, y - 1.4 * k, f[2] + 0.1 * len], [2.8 * k * (wide || 1), 1.7 * k, len * 0.72])], 0.6);
      }
      // A pair of ear plates. e: { out, in: outlines, at: [x, y, z], tilt, k, half: thickness, turn }. Returns the ears and their lining.
      function earPair(e) {
        var o = [e.at, e.tilt || 0, e.k || 1, e.lean || 0, e.turn || 0];
        return { f: mirror(put(slab(e.out, e.half || 2.5, 1.7), o[0], o[1], o[2], o[3], o[4])), lining: mirror(put(function (x, y, z) { return Math.max(slab(e.in || function (x, y) { return e.out(x, y) + 2.4; }, (e.half || 2.5) + 0.5, 0.5)(x, y, z), 1 - z); }, o[0], o[1], o[2], o[3], o[4])) };
      }
      var EAR = {
        cat: poly2([[-6, -4], [6, -4], [6.6, 2.6], [4.4, 10.4], [0.4, 16], [-3.8, 9.4], [-6.4, 1.2]]),
        round: disc2(8), flop: grow2(rod2([0, 3], [-1.6, -11], 4.6, 5), 0), leaf: grow2(poly2([[-3.4, -3], [3.4, -3], [4.6, 5], [0.6, 14], [-3.8, 6]]), 1.4)
      };
      function grow2(f, r) { return function (x, y) { return f(x, y) - r; }; }
      // A chain of rods whose radii change smoothly: true cones, so a tapering tail has no rings on it.
      function rope(pts) {
        var l = [];
        for (var i = 1; i < pts.length; i++) l.push((function (a, b) {
          var dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, k = clamp((b[3] - a[3]) / L, -0.9, 0.9), m = k / Math.sqrt(1 - k * k);
          return function (x, y, z) {
            x -= a[0]; y -= a[1]; z -= a[2];
            var h = (x * dx + y * dy + z * dz) / L, t = clamp((h + Math.sqrt(Math.max(x * x + y * y + z * z - h * h, 0)) * m) / L, 0, 1), u = x - dx * t, v = y - dy * t, w = z - dz * t;
            return Math.sqrt(u * u + v * v + w * w) - (a[3] + (b[3] - a[3]) * t);
          };
        })(pts[i - 1], pts[i]));
        return any(l);
      }
      // Roughens a shape with rows of overlapping tufts. h: how far they stand out, n: tufts around, row: their height, bald: where there is none (negative there).
      function shaggy(f, h, n, row, cz, bald) {
        return function (x, y, z) {
          var d = f(x, y, z); if (d > 6 || d < -6) return d;
          var t = Math.atan2(x, z - cz) * n / 2, best = 0;
          for (var q = 0; q < 2; q++) { // two sets of pointed locks, half a row and half a lock apart
            var u = Math.abs(((t / Math.PI + q / 2) % 1 + 1) % 1 - 0.5) * 2, v = y / (row * 1.7) + q / 2 - 0.34 * u, w = v - Math.floor(v);
            best = Math.max(best, (1 - w) * (1 - 0.35 * u) * Math.min(w * 7, 1));
          }
          return d * 0.8 - h * best * (bald ? clamp(bald(x, y, z) / 2.5, 0, 1) : 1);
        };
      }
      // A crescent moon standing on the bed behind a figure, open towards the upper right. c: [x, z] of its middle, R: its radius.
      function crescent(c, R) { var g = function (a, b) { return Math.max(Math.hypot(a, b - R) - R, R * 0.75 - Math.hypot(a - R * 0.33, b - R * 1.28)); }, s = slab(g, 3.4, 1.6); return function (x, y, z) { return s(x - c[0], y, z - c[1]); }; }
      // An upright plate in the plane of the spine, such as a fin: outline g over (z, y), standing at [x, y, z].
      function upPlate(g, at, half, e) { var s = slab(g, half || 1.8, e || 1.3); return function (x, y, z) { return s(z - at[2], y - at[1], x - at[0]); }; }
      // The neck of a creature lying flat: its skin cut off behind z, so a collar goes round the neck and not along the back.
      function napeOf(f, z0) { return function (x, y, z) { return Math.max(f(x, y, z), z0 - z); }; }
      function curve(pts, n) { // a smooth line through points [x, y, z, r]
        var out = [], m = pts.length - 1;
        for (var i = 0; i < m; i++) for (var j = 0; j < n; j++) {
          var a = pts[Math.max(i - 1, 0)], b = pts[i], c = pts[i + 1], d = pts[Math.min(i + 2, m)], t = j / n;
          out.push(b.map(function (v, q) { return 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t); }));
        }
        out.push(pts[m].slice());
        return out;
      }

      // ---- Wardrobe fitting ----
      // -1 in a colour setting stands for the animal's own colour, which can differ by kind: PAINTS = { key: [label, colour or one per kind] }.
      function naturalHue(paints, k, kind) { var c = paints[k][1]; return hue(Array.isArray(c) ? c[Math.round(kind || 0)] : c); }
      function painter(p, paints, kind) { return function (k) { return COLORS[p[k] < 0 ? naturalHue(paints, k, kind) : Math.round(p[k])][1]; }; }
      // One animal from its description. def(c) gets { p, k: head scale, w: chubbiness, paint, any setting } and returns
      // { q: a body from quad() or one like it, head: [shapes], headK, headColor, legColor(id), tail: [[x, y, z, r], ...], tailColor, tip: { f, color }, more: [other pieces],
      //   face: see face(), toes: [colour, kind, n], after(R, c): markings and extras, hc, hr: middle and radii of the crown for hats, turns, wide, turn, mid, fit: changes for dressUp }
      function figure(p, draft, paints, kind, wardrobe, def) {
        var R = new Fig(shapeKey(p, paints) + (wardrobe.shape ? wardrobe.shape(p) : ''), draft), c = { p: p, k: p.headSize / 100, w: p.chub / 100, paint: painter(p, paints, kind), kind: kind, draft: draft }, d = def(c), q = d.q, Y = q.chin[0], Z = q.chin[1], k = c.k, fur = c.paint('fur');
        c.fur = fur; c.q = q; c.legs = Object.keys(q.legs);
        var pieces = [{ id: 'body', f: q.body, color: d.bodyColor || fur }, { id: 'head', f: any(d.head, d.headK || 1.2), k: d.neckK || 4, color: d.headColor || fur }];
        c.legs.forEach(function (n) { pieces.push({ id: n, f: q.legs[n], k: d.legK || 2.4, color: d.legColor ? d.legColor(n) : fur }); });
        if (d.tail) pieces.push({ id: 'tail', f: rope(d.tail), k: 3, color: d.tailColor || fur });
        if (d.tip) pieces.push({ id: 'tailTip', f: d.tip.f, k: d.tip.k || 1.2, color: d.tip.color });
        (d.more || []).forEach(function (m) { pieces.push(m); });
        if (d.tilt) { R.tilt = d.tilt; pieces.forEach(function (q) { if (d.tilt.bones.indexOf(q.id) >= 0) q.f = d.tilt.tilt(q.f); }); }
        if (p.clay) R.patches = [];
        R.fuse(pieces, { cut: d.cut, reach: d.reach, footing: d.footing });
        var eye = d.face ? face(p, R, Object.assign({ k: k, dark: mix(fur, '#3a1c14', 0.6), brow: mix(fur, '#ffffff', 0.3) }, d.face)).eye : [10 * k, Y + 15 * k];
        if (d.toes) toes(R, q, d.toes[0], d.toes[1], d.toes[2]);
        R.key = R.shape;
        if (d.after) d.after(R, c);
        var hr = d.hr || [21 * k, 17 * k, 16.6 * k], hc = d.hc || [0, Y + 17.4 * k, Z];
        var L = Object.assign({ eye: eye, hc: hc, hr: hr, top: hc[1] + hr[1], chin: Y, hk: k * (d.hatK || 1), temple: hr[0] * 0.94, size: p.size / 100, wide: 40, mid: -6, turns: {} }, d.stage);
        L.turns.head = { p: q.pivot };
        if (d.tail) { L.turns.tail = { p: q.tail }; L.turns.tailTip = { p: q.tail, kind: 'tail' }; }
        c.legs.forEach(function (n) { if (n.charAt(3) === 'F') L.turns[n] = q.upright ? { p: [n === 'legFL' ? -13 : 13, q.neckY - 8, 0], kind: 'arm' } : { p: [n === 'legFL' ? -10 : 10, q.pose === 'sit' ? 24 : 8, 4], kind: 'foot', k: 0.5 }; });
        Object.assign(L.turns, d.turns);
        dressUp(p, R, L, wardrobe, Object.assign({ neck: { y: q.neckY, z: Z - 1, at: any([q.body, d.head[0]], 3) }, seat: q.upright ? null : q.seat, trunk: q.body, waist: q.waist, paws: q.upright ? q.paws.filter(function (a) { return a.hind; }) : q.paws, tail: d.tail && d.tail.slice(2), hand: q.hand }, d.fit));
        if (p.clay) L.clay = clayFigure(R, pieces, p.clay, function (id) { var t = L.turns[id]; return id === 'tailTip' ? 'tail' : t && t.on ? t.on : t && t.kind === 'head' ? 'head' : 'body'; }, function (k) { return paints[k] ? c.paint(k) : null; }, { reach: d.reach, cut: d.cut });
        return { rig: R, L: L };
      }
      function speckle(R, n, c, r, size) { // spots scattered over the top and sides around point c
        var l = [];
        for (var i = 0; i < n; i++) { var a = i * 2.4, u = 1 - (i + 0.5) / n * 0.95, s = Math.sqrt(1 - u * u), h = R.hit([c[0] + r[0] * s * Math.sin(a) * 0.4, c[1], c[2] + r[1] * s * Math.cos(a) * 0.6], [s * Math.sin(a), u + 0.1, s * Math.cos(a)]); l.push([h.p[0], h.p[1], h.p[2], size * (0.75 + 0.5 * ((i * 7) % 5) / 4)]); }
        return function (x, y, z) { var d = 9; for (var i = 0; i < n; i++) d = Math.min(d, Math.hypot(x - l[i][0], y - l[i][1], z - l[i][2]) - l[i][3]); return d; };
      }
      function tummy(q, k, zMin) { var m = ell2([0, q.belly[0]], [q.belly[1] * 0.68 * (k || 1), q.belly[2]]); return function (x, y, z) { return Math.max(m(x, y), (zMin === undefined ? -1 : zMin) - z); }; }
      // Spikes, plates or hearts down the back and along the tail. n: how many on the back, make(size): the shape around y. Leaves out the head.
      function spine(R, q, tail, n, make, k) {
        var l = [], i, c = [0, q.back[1] - 2, q.back[2] + (q.pose === 'sit' ? 8 : 6)], a0 = { sit: 0.55, stand: -0.2, lie: -0.1, curl: -0.1 }[q.pose], a1 = { sit: 1.5, stand: 1.1, lie: 1.05, curl: 0.95 }[q.pose];
        if (a0 === undefined) { a0 = 0.7; a1 = 1.65; }
        R.ghost('trunk', 'body', q.body);
        for (i = 0; i < n; i++) { var a = lerp(a0, a1, n > 1 ? i / (n - 1) : 0.5), h = R.hit(c, [0, Math.cos(a), -Math.sin(a)], 'trunk'); l.push(standOn(make(k * (1.1 - 0.35 * i / n)), [0, h.p[1] - h.n[1] * 0.8, h.p[2] - h.n[2] * 0.8], [0, Math.max(h.n[1], 0) + 0.35, h.n[2]])); }
        var t = [];
        if (tail) for (i = 5; i < tail.length - 2; i += 3) { var v = tail[i]; t.push(shift(make(k * (0.75 - 0.3 * i / tail.length)), [v[0], v[1] + v[3] - 0.8, v[2]])); }
        return { body: l.length ? any(l) : null, tail: t.length ? any(t) : null };
      }

      // Wings on the back: flat plates that sweep up steeply enough to print. kind: 0 bat, 1 feathers, 2 butterfly, 3 bee. Returns { f: plate, in: the coloured panels }, for the right side.
      function wingShape(kind) {
        if (kind === 1) return { f: any2d([rod2([1, 0], [16, 34], 4.4, 4), rod2([2, 0], [24, 31], 4.4, 3.8), rod2([3, 0], [29, 25.6], 4, 3.4), rod2([1, 0], [8, 30], 4, 3.6)], 0.8), in: any2d([rod2([4, 5], [9.4, 17], 2.6, 2.6), rod2([6, 5], [14, 15.4], 2.6, 2.6)], 0.5) };
        if (kind === 2) return { f: any2d([ell2([15, 20], [11, 11.4]), ell2([12, 5], [8, 7.4]), rod2([0, 2], [10, 10], 4, 5)], 2), in: any2d([ell2([15.6, 21], [6.4, 7]), ell2([12.4, 5], [4, 3.8])], 0.01) };
        if (kind === 3) return { f: any2d([ell2r([13, 17], [16, 7.4], 52), ell2r([12, 6], [11, 5.4], 36), rod2([0, 1], [8, 8], 3, 3)], 1), in: any2d([ell2r([14, 18], [11, 4], 52), ell2r([12.6, 6.6], [7, 2.8], 36)], 0.01) };
        return { f: grow2(poly2([[-2, -3], [-2, 5], [6, 18], [13, 36], [17, 28], [26, 38], [25, 27], [36, 33], [28, 21], [20, 17], [12, 9], [4, 1]]), 1.6), in: grow2(poly2([[4, 6], [9, 16], [14, 25], [16, 25], [22, 30], [22, 23], [28, 26], [23, 20], [15, 14.6], [8, 8]]), 0.4) };
      }
      function any2d(l, k) { return function (x, y) { var d = l[0](x, y); for (var i = 1; i < l.length; i++) d = smin(d, l[i](x, y), k); return d; }; }
      function ell2r(c, r, a) { var q = Math.cos(a * TAU / 360), s = Math.sin(a * TAU / 360), e = ell2([0, 0], r); return function (x, y) { x -= c[0]; y -= c[1]; return e(x * q + y * s, y * q - x * s); }; }
      // Adds a pair of wings as bones wingL and wingR. at: where the right one grows from, k: size, sweep: degrees it turns back.
      function addWings(R, L, kind, at, k, sweep, color, inner, drop) {
        var s2 = wingShape(kind), plate = slab(s2.f, 1.5, 1), panel = slab(s2.in, 2, 0.4);
        [['wingL', -1], ['wingR', 1]].forEach(function (q) {
          function f(g) { var h = put(g, at, 0, k, 0, sweep); return function (x, y, z) { return h(q[1] * x, y, z); }; }
          R.ghost(q[0] + 'x', q[0], none);
          R.add(q[0] + 'x', q[0], any([f(plate), side(ball([at[0], at[1] + 1, at[2]], 3 * k), q[1])], 1), color, { drop: drop || 24 });
          R.add(q[0] + 'x', q[0] + 'In', f(panel), inner, { drop: 4, reach: 1 });
          L[q[0]] = { p: at.map(function (v, i) { return i ? v : v * q[1]; }), kind: 'wing', s: q[1] };
        });
      }

      var UP_BACK = { id: 'saddle', label: 'Outfit', items: [['Nothing'], ['Cape', 'Cherry', 'Gold'], ['Backpack', 'Blueberry', 'Butter'], ['Fairy wings', 'Lilac', 'Bubblegum'], ['Striped jumper', 'Mint', 'Cream'], ['Tutu', 'Bubblegum', 'Cream']] };
      // fit: { neck: { y, z, at: skin of the neck alone }, seat, waist, paws, tail: [[x, y, z, r], ...], hand: [x, z], body: skin of the trunk alone, arms: true when the figure has free arms }
      function dressUp(p, R, L, W, fit) {
        function col(slot, trim) { return itemColor(W, p, slot, trim); }
        function key() { R.key = R.shape + '|' + Array.prototype.map.call(arguments, function (k) { return p[k]; }).join(); }
        var o = { col: col, fine: R.fine, draft: R.draft, key: key, skin: function (b, t) { var at = R.bones[b].at; return function (x, y, z) { return at(x, y, z) - t; }; }, onTop: function (b, z) { var y = 110, at = R.bones[b].at; while (y > 0 && at(0, y, z) > 0) y -= 0.15; return y; } };
        if (p.hat || p.eyewear) wearHead(p, R, L, o);
        if (p.neck && fit.neck) {
          key('neck'); R.ghost('collar', fit.neck.bone || 'body', fit.neck.at);
          wearNeck(p, R, { bone: 'collar', y: fit.neck.y, z: fit.neck.z, lift: fit.neck.lift || 0, box: { reach: 0.9 } }, o);
        }
        if (p.saddle) { key('saddle');
          if (fit.seat) (function (skin, own) { R.ghost('seat', 'body', function (x, y, z) { var v = skin(x, y, z); if (v > 8) return v; for (var i = 0; i < own.length; i++) if (own[i](x, y, z) < 0) return Math.max(v, fit.trunk ? fit.trunk(x, y, z) : 9); return v; }); })(R.skin, Object.keys(R.own).filter(function (n) { return !/^(body|leg|tail|shell|rim)/.test(n); }).map(function (n) { return R.own[n]; })); if (fit.trunk && !fit.seat) R.ghost('collarX', 'body', fit.trunk);
          var up = wsaddle(W) === UP_BACK;
          if (!fit.seat) upright(up ? p : Object.assign({}, p, { saddle: [0, 4, 1, 2, 6, 7][Math.round(p.saddle)] }), R, fit, o);
          else if (up && Math.round(p.saddle) === 3) { R.ghost('wingSkin', 'body', R.bones.seat.at); backWings(p, R, { bone: 'wingSkin', z: fit.seat.z + 2 }, o, 1); }
          else backWear(up ? Object.assign({}, p, { saddle: [0, 2, 3, 0, 1, 4][Math.round(p.saddle)] }) : p, R, { ck: 1, g: 0 }, Object.assign({}, o, { seat: { bone: 'seat', z: fit.seat.z, drop: fit.seat.drop || 0, box: [[-40, 1, fit.seat.z - 16], [40, 100, fit.seat.front === undefined ? fit.seat.z + 11 : fit.seat.front]], avoid: [] } })); }
        if (p.paws && fit.paws) { fit.paws.forEach(function (q) { key('paws'); R.ghost(q.id + 'skin', q.id, R.own[q.id].f); wearPaw(p, R, q, o); }); }
        if (p.tailwear && fit.tail) { key('tailwear'); wearTail(p, R, fit.tail, o, fit.tailBone || 'tail', ''); }
        if (p.tailwear && fit.limbs) { key('tailwear'); fit.limbs.forEach(function (a, i) { wearTail(p, R, a.pts, o, a.bone, i ? String(i + 1) : ''); }); }
        if (p.hold && fit.hand) { key('hold', 'holdSize'); carry(p, R, { bone: fit.handBone || 'body', bed: (fit.bed || 0) - (Math.round(p.hold) === 5 ? 2 : 0), x: fit.hand[0], z: fit.hand[1], lean: 0, grip: Math.round(p.hold) === 5 ? 0.01 : fit.grip || 9 }, o); }
      }
      function wsaddle(W) { return W.filter(function (w) { return w.id === 'saddle'; })[0]; }
      function wearPaw(p, R, q, o) {
        var id = q.id + 'skin', was = R.bones[q.id];
        if (q.sole) { // the foot points forward: the shoe is a slice of the leg from the ankle to the sole
          var it = Math.round(p.paws), f = R.own[q.id].f, nm = 'paw' + q.id.slice(3), c1 = o.col('paws'), c2 = o.col('paws', 1), z0 = q.sole, wrap = function (t, a, b) { return function (x, y, z) { return smax(f(x, y, z) - t, Math.max(a - z, z - b), 0.8); }; };
          if (it === 1) { R.add(q.id, nm, wrap(0.9, z0, 90), c1); R.add(q.id, nm + 'Trim', function (x, y, z) { return Math.max(wrap(1.3, z0, 90)(x, y, z), Math.abs(((z - z0) / 4.4 % 1 + 1) % 1 - 0.5) * 4.4 - 1.1); }, c2); }
          else if (it === 2) { R.add(q.id, nm, wrap(1.6, z0, 90), c1); R.add(q.id, nm + 'Trim', any([wrap(2.3, z0, z0 + 2.6), wrap(2.3, z0 + 11, 90)]), c2); }
          else { R.add(q.id, nm, wrap(1.4, z0, z0 + 3), c1); R.add(q.id, nm + 'Trim', wrap(1.9, z0 + 1, z0 + 2), c2); }
          return;
        }
        R.bones[q.id] = R.bones[id]; // pawWear asks for the leg by name
        pawWear(p, R, q.id, q.s, { px: q.px, pz: q.pz, hind: false, fk: q.fk, box: {}, col: o.col, fine: o.fine, avoid: [], top: q.top });
        R.bones[q.id] = was;
      }
      // Along a tail given as points: rings are slices of a slightly thicker tail.
      function wearTail(p, R, pts, o, bone, nr) {
        var it = Math.round(p.tailwear), c1 = o.col('tailwear'), c2 = o.col('tailwear', 1), n = pts.length - 1, thick = rope(pts), dec = { reach: 1 };
        function at(t) { var i = Math.min(Math.floor(t * n), n - 1), a = pts[i], b = pts[i + 1], u = t * n - i, d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 1; return { p: a.map(function (v, q) { return lerp(v, b[q], u); }), d: [d[0] / l, d[1] / l, d[2] / l] }; }
        function band(t, half, e) { var q = at(t); return function (x, y, z) { var a = (x - q.p[0]) * q.d[0] + (y - q.p[1]) * q.d[1] + (z - q.p[2]) * q.d[2], far = Math.hypot(x - q.p[0], y - q.p[1], z - q.p[2]) - q.p[3] - 5; return Math.max(thick(x, y, z) - e, Math.abs(a) - half, far); }; }
        var m = at(0.66), k = clamp(m.p[3] / 5.4, 0.7, 1.4), top = [m.p[0], m.p[1] + m.p[3] + 2.6 * k, m.p[2]], yaw = Math.atan2(m.d[0], m.d[2]) / TAU * 360;
        if (it === 1) {
          R.add(bone, 'tailwear' + nr, any([band(0.66, 1.5, 1), put(pillow(poly2([[0, 1.6], [6, 6], [8.6, 5], [9, 0], [8.6, -5], [6, -6], [0, -1.6], [-6, -6], [-8.6, -5], [-9, 0], [-8.6, 5], [-6, 6]]), 1, 1.8), top, 0, k, 0, -yaw)]), c1, dec);
          R.add(bone, 'tailwear' + nr + 'Trim', ell(top, [2.8 * k, 2.8 * k, 2.8 * k]), c2, dec);
        } else if (it === 2) { R.add(bone, 'tailwear' + nr, any([band(0.36, 1.1, 1), band(0.72, 1.1, 1)]), c1, dec); R.add(bone, 'tailwear' + nr + 'Trim', band(0.54, 1.1, 1), c2, dec); }
        else if (it === 3) { R.add(bone, 'tailwear' + nr, any([band(0.5, 3, 0.9), band(0.62, 3, 0.9), band(0.74, 3, 0.9)]), c1, dec); R.add(bone, 'tailwear' + nr + 'Trim', any([band(0.47, 1, 1.3), band(0.6, 1, 1.3), band(0.73, 1, 1.3)]), c2, dec); }
        else { R.add(bone, 'tailwear' + nr, any([band(0.45, 1.4, 0.9), band(0.75, 1.4, 0.9)]), c1, dec); R.add(bone, 'tailwear' + nr + 'Trim', any([0.45, 0.75].map(function (t) { var q = at(t); return ball([q.p[0], q.p[1] + q.p[3] + 1, q.p[2]], 2.7 * k); })), c2, dec); }
      }
      // Outfits for figures that sit or stand upright. fit.trunk: skin of the trunk alone, fit.back: [y, z] of the back, fit.neck, fit.waist.
      function upright(p, R, fit, o) {
        var it = Math.round(p.saddle), c1 = o.col('saddle'), c2 = o.col('saddle', 1), at = fit.trunk, ny = fit.neck.y, by = fit.backY || (ny + 0) * 0.62, zc = fit.neck.z, k = fit.k || 1;
        var q = R.hit([0, by, zc], [0, 0, -1]), bz = q.p[2];
        if (it === 1) { // hangs from the collar down the back to the bed
          var low = fit.waist ? 1 : 1, cape = function (x, y, z) { var u = (ny - y) / ny, f = 1.4 + 5 * u * u; return Math.max(at(x, y, z) - f - 0.7 * Math.cos(Math.atan2(x, zc - z) * 14) * u, 0.4 - at(x, y, z) - 1, y - ny - 1, low - y, z - zc - 2 + 9 * u); };
          R.add('body', 'saddle', cape, c1, { reach: 0.9 });
          R.add('body', 'saddleTrim', any([function (x, y, z) { return Math.max(cape(x, y, z) - 0.6, Math.abs(y - 4.4) - 1.6); }, function (x, y, z) { return Math.max(at(x, y, z) - 2.2, Math.abs(y - ny) - 1.5); }, R.onFront('collarX', ball([0, 0, 0], 2.8), 0, ny, 0, 1, 1.4)]), c2, { reach: 0.9 });
        } else if (it === 2) {
          var bag = put(slab(box2(9.4, 9.6, 3.4), 5.6, 2.6), [0, by, bz - 2.6], 0, k), strap = function (x, y, z) { return Math.max(at(x, y, z) - 1.2, Math.abs(Math.abs(x) - 7.4 * k) - 1.7, by - 5 - y, y - ny + 1); };
          R.add('body', 'saddle', any([bag, strap]), c1, { drop: 30 });
          R.add('body', 'saddleTrim', any([put(slab(box2(6.6, 3.8, 1.6), 1.6, 0.8), [0, by - 3.4 * k, bz - 8.4 * k], 0, k), put(slab(box2(9.8, 1.6, 0.8), 6.2, 1), [0, by + 4.6 * k, bz - 2.6], 0, k)]), c2, { drop: 30 });
        } else if (it === 3) {
          var wing = any([ell2([13, 15], [10.6, 10]), ell2([11, 2], [8, 7]), rod2([1, 2], [10, 10], 4, 5)], 1.6), pos = [0, by, bz - 1.4];
          R.add('body', 'saddle', any([put(function (x, y, z) { return slab(function (a, b) { return wing(Math.abs(a), b); }, 1.7, 1)(x, y, z); }, pos, 0, k), cap([0, by, bz + 2], [0, by + 2, bz - 2], 3)], 0.8), c1, { drop: 40 });
          R.add('body', 'saddleTrim', put(function (x, y, z) { x = Math.abs(x); return Math.max(Math.min(Math.hypot(x - 13.4, y - 16) - 5.4, Math.hypot(x - 11.8, y - 1.6) - 3.4), Math.abs(z) - 2.4); }, pos, 0, k), c2, { drop: 4 });
        } else if (it === 4) {
          var hem = fit.hem || 9, knit = function (t) { return function (x, y, z) { return Math.max(at(x, y, z) - t, hem - y, y - ny + 1); }; };
          R.add('body', 'saddle', knit(1.3), c1, { reach: 1.2 });
          R.add('body', 'saddleTrim', any([function (x, y, z) { return Math.max(knit(1.75)(x, y, z), Math.abs(((y - hem) / 7 % 1 + 1) % 1 - 0.5) * 7 - 1.7); }]), c2, { reach: 1.2 });
        } else if (it === 6) { // a bow on the back
          R.add('body', 'saddle', any([put(pillow(poly2([[0, 3], [9, 8.4], [13.6, 7.4], [14.4, 0], [13.6, -7.4], [9, -8.4], [0, -3], [-9, -8.4], [-13.6, -7.4], [-14.4, 0], [-13.6, 7.4], [-9, 8.4]]), 1.8, 2.6), [0, by, bz - 2.4], 0, k), function (x, y, z) { return Math.max(at(x, y, z) - 1, Math.abs(y - by) - 2.6); }]), c1, { drop: 30 });
          R.add('body', 'saddleTrim', ell([0, by, bz - 2.6], [3.4 * k, 4.2 * k, 5 * k]), c2, { drop: 30 });
        } else if (it === 7) { // flowers round the waist
          var buds = ring(10, 0, 0, function (t, i) { var h = R.hit([0, by * 0.7, zc], [Math.sin(t), 0, Math.cos(t)]); return standOn(flat(slab(flower2(5, i % 2 ? 3.6 : 4.6, 1.5), 1.4, 0.8)), h.p, [h.n[0], 0.25, h.n[2]]); });
          R.add('body', 'saddle', any(buds), c1); R.add('body', 'saddleTrim', any(ring(10, 0, 0, function (t) { var h = R.hit([0, by * 0.7, zc], [Math.sin(t), 0, Math.cos(t)]); return ball([h.p[0] + h.n[0] * 1.3, h.p[1] + 0.4, h.p[2] + h.n[2] * 1.3], 1.6); })), c2);
        } else {
          var ty = fit.waist || ny * 0.4, frill = function (t, h, out) { return function (x, y, z) { var a = Math.atan2(x, z - zc), u = clamp((ty + 4 - y) / 9, 0, 1); return Math.max(at(x, y, z) - 1 - out * u - 0.9 * u * Math.cos(a * 16 + t), Math.abs(y - ty) - h) * 0.8; }; };
          R.add('body', 'saddle', any([frill(0, 4, 8), function (x, y, z) { return Math.max(at(x, y, z) - 1.2, Math.abs(y - ty - 4) - 2); }]), c1, { reach: 0.9 });
          R.add('body', 'saddleTrim', any([frill(2.4, 1.2, 9.6), R.onFront('collarX', ell([0, 0, 0], [3.4, 2.4, 2]), 0, ty + 4, 0, 1, 1)]), c2, { reach: 0.9 });
        }
      }
      // The settings that change the shape of the bare animal, as text (everything but clothes, colours, face and size).
      function shapeKey(p, paints) {
        return Object.keys(p).filter(function (k) { return !/^(size|clay|eyes|eyeSize|eyeGap|brows|mouth|blush|hat\w*|hold\w*|eyewear\w*|neck(Color|Trim)?|saddle\w*|paws\w*|tailwear\w*)$/.test(k) && !(paints && paints[k]); }).map(function (k) { return k + p[k]; }).join();
      }
