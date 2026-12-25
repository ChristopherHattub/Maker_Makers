      // =======================================================================
      // Playroom (source: tools/fidgets-v2/playroom.js): the candy table the toys stand on, and the helpers the pages share.
      // =======================================================================
      function STAGE_SET(table, T) {
        function mat(c) { return new T.MeshStandardMaterial({ color: c, roughness: 0.9 }); }
        function disc(r0, r1, h, y, c) { var m = new T.Mesh(new T.CylinderGeometry(r0, r1, h, 96), mat(c)); m.position.y = y; table.add(m); return m; }
        disc(56, 56, 1.4, -0.75, '#fff4e3'); disc(63, 63, 1, -1.1, '#ffc2d8'); disc(70, 69, 5, -4.2, '#a98af0'); disc(68, 58, 5, -9.2, '#7f63cf');
        for (var i = 0; i < 28; i++) { var a = i / 28 * TAU, m = new T.Mesh(new T.SphereGeometry(1.5, 16, 10), mat(['#ffdf57', '#86cdfb', '#93e6c7', '#ff92bd'][i % 4])); m.position.set(66.4 * Math.sin(a), -1.4, 66.4 * Math.cos(a)); m.scale.y = 0.7; table.add(m); }
        for (i = 0; i < 12; i++) { a = i / 12 * TAU; m = new T.Mesh(new T.CylinderGeometry(1.7, 1.7, 0.08, 24), mat(i % 2 ? '#ffd9e6' : '#d9ecff')); m.position.set(49 * Math.sin(a), -0.03, 49 * Math.cos(a)); table.add(m); }
      }
      // Turns a piece by `a` about the upright axis through (x, z) of the drawing.
      function twirl(m, M, rig, x, z, a) { x += rig.off[0]; z += rig.off[2]; m.multiply(M.b.makeTranslation(x, 0, z)); m.multiply(M.a.makeRotationY(a)); return m.multiply(M.b.makeTranslation(-x, 0, -z)); }
      function nudge(m, M, x, y, z) { return m.multiply(M.b.makeTranslation(x, y, z)); }
      // A speed that a flick sets and friction eats: whirl.push(v) spins it up, whirl.step(dt) returns true while it turns.
      function Whirl(drag) { this.a = 0; this.v = 0; this.drag = drag || 0.7; }
      Whirl.prototype.push = function (v) { this.v = clamp(this.v + v, -26, 26); };
      Whirl.prototype.step = function (dt) { if (!this.v) return false; this.a += this.v * dt; this.v *= Math.exp(-this.drag * dt); if (Math.abs(this.v) < 0.12) this.v = 0; return true; };
      function listed(names, first) { return (first ? [first] : []).concat(names); }
      function numbered2(name, label, n) { var o = {}; for (var i = 0; i < n; i++) o[name + i] = label + ' ' + (i + 1); return o; }
      // Poses for tools/fidgets-v2/check.mjs: 4 x 3 matrices, columns first, in the coordinates of the drawing.
      function turnAt(x, z, a, y) { var c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 1, 0, s, 0, c, x - c * x - s * z, y || 0, z + s * x - c * z]; }
      function moveBy(x, y, z) { return [1, 0, 0, 0, 1, 0, 0, 0, 1, x, y, z]; }
