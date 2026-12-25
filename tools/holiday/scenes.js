      // =======================================================================
      // Holiday scenes (source: tools/holiday/scenes.js): the ground each model stands on and the little things around it. Only for show,
      // never exported. SCENE is the holiday's name; the sky behind is the page theme (themes.mjs). The table's radius is 60, scaled to the model.
      // =======================================================================
      function STAGE_SET(table, T) {
        var G = { halloween: ['#5f7a3c', '#46602f', '#3a2a45'], christmas: ['#cfe1f1', '#e3eef7', '#c3d8e8'], hanukkah: ['#c6d6f6', '#c9a227', '#2d4b9c'], newyear: ['#2b3480', '#d9a92e', '#1b2152'], valentines: ['#ffd3de', '#f58aa6', '#e0698a'], easter: ['#9fd46f', '#86c158', '#8a6440'],
          birthday: ['#cfe8fb', '#ff9fc4', '#8f7be0'], stpatricks: ['#c4e8a4', '#7cc45c', '#7a5a38'], july4: ['#a9c6f0', '#c93540', '#26428f'], harvest: ['#c98f4e', '#a86f38', '#7a4a26'] }[SCENE];
        function mat(c, o) { return new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.92 }, o)); }
        function add(g, c, x, y, z, s, o) { var m = new T.Mesh(g, mat(c, o)); m.position.set(x, y, z); if (s) m.scale.set(s[0], s[1], s[2]); table.add(m); return m; }
        function cyl(a, b, h, n) { return new T.CylinderGeometry(a, b, h, n || 28); }
        function orb(r, n) { return new T.SphereGeometry(r, n || 20, Math.round((n || 20) * 0.7)); }
        function ring(R, r, c, y) { var m = add(new T.TorusGeometry(R, r, 12, 110), c, 0, y, 0, [1, 1, 0.5]); m.rotation.x = Math.PI / 2; return m; }
        add(cyl(66, 65, 3, 96), G[0], 0, -1.55, 0); add(cyl(66.5, 62, 4, 96), G[1], 0, -4.6, 0); add(cyl(61.5, 50, 5, 96), G[2], 0, -8.6, 0);
        function at(deg, r) { return [Math.sin(deg / 360 * TAU) * r, -Math.cos(deg / 360 * TAU) * r]; } // 0 is straight behind the model
        function around(n, r, f) { for (var i = 0; i < n; i++) { var q = at(i / n * 360, r); f(q[0], q[1], i); } }
        function pumpkin(d, r, s, c) { var q = at(d, r); for (var i = 0; i < 6; i++) { var a = i / 6 * TAU; add(orb(4.6 * s), c || '#f28c28', q[0] + 2.8 * s * Math.cos(a), 3.7 * s, q[1] + 2.8 * s * Math.sin(a), [1, 0.95, 1]); } add(cyl(0.8 * s, 1.3 * s, 4 * s, 8), '#5f7a3c', q[0], 8.6 * s, q[1]).rotation.z = -0.25; }
        function pine(d, r, s, c, snow) { var q = at(d, r); add(cyl(1.5 * s, 1.8 * s, 5 * s, 10), '#7a4e30', q[0], 2 * s, q[1]); [[9, 11, 9], [7.2, 9.6, 15.5], [5, 8.4, 21.5]].forEach(function (t) { add(cyl(0.2, t[0] * s, t[1] * s, 14), c, q[0], t[2] * s, q[1]); if (snow) add(cyl(0.2, t[0] * 0.56 * s, t[1] * 0.56 * s, 14), '#ffffff', q[0], (t[2] + t[1] * 0.24) * s, q[1]); }); }
        function gift(d, r, s, c, b) { var q = at(d, r), w = 9 * s, g = new T.BoxGeometry(1, 1, 1); [[w, w * 0.85, w, c], [w * 1.03, w * 0.87, w * 0.2, b], [w * 0.2, w * 0.875, w * 1.03, b]].forEach(function (t) { add(g, t[3], q[0], w * 0.425, q[1], [t[0], t[1], t[2]]).rotation.y = d; }); [-1, 1].forEach(function (k) { add(orb(w * 0.17), b, q[0] + k * w * 0.18, w * 0.98, q[1], [1.3, 0.8, 0.7]); }); }
        function flat(shape, c, x, y, z, k, tilt, deep) { var m = add(new T.ExtrudeGeometry(shape, { depth: deep || 0.12, bevelEnabled: false, curveSegments: 14 }), c, x, y, z, [k, k, k]); if (tilt) m.rotation.x = -Math.PI / 2; return m; }
        function outline(p) { var s = new T.Shape(); p.forEach(function (q, i) { if (i) s.lineTo(q[0], q[1]); else s.moveTo(q[0], q[1]); }); return s; }
        function star(n, r) { var p = [], i, a, k; for (i = 0; i < n * 2; i++) { a = Math.PI / 2 + i * Math.PI / n; k = i % 2 ? r : 1; p.push([k * Math.cos(a), k * Math.sin(a)]); } return outline(p); }
        function heart() { var p = [], i, t; for (i = 0; i < 40; i++) { t = i / 40 * TAU; p.push([Math.pow(Math.sin(t), 3), (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16]); } return outline(p); }
        function clover(d, r, k) { var q = at(d, r); for (var i = 0; i < 3; i++) { var a = (i - 1) * TAU / 3.4; add(orb(k), '#3f9b4e', q[0] + Math.sin(a) * k * 1.05, 0.3, q[1] - Math.cos(a) * k * 1.05, [1, 0.16, 1]); } }
        function balloon(d, r, h, c) { var q = at(d, r); add(orb(7), c, q[0], h, q[1], [1, 1.18, 1], { roughness: 0.35 }); add(cyl(0.18, 0.18, h - 7, 5), '#ffffff', q[0], (h - 7) / 2, q[1]); }
        function rocket(d, r, h, c) { var q = at(d, r); add(cyl(0.5, 0.5, h, 6), '#b98a56', q[0], h / 2, q[1] - 1.6); add(cyl(2.6, 2.6, 13, 18), c, q[0], h, q[1]); add(cyl(2.7, 2.7, 2.4, 18), '#ffffff', q[0], h, q[1]); add(cyl(0.05, 3.6, 5.5, 18), c === '#c93540' ? '#26428f' : '#c93540', q[0], h + 9, q[1]); }
        function candle(d, r, h, c) { var q = at(d, r); add(cyl(2.2, 2.2, h, 18), c, q[0], h / 2, q[1]); add(orb(1.5), '#ffd23f', q[0], h + 2.2, q[1], [0.8, 1.6, 0.8], { emissive: '#ff9a2e', emissiveIntensity: 0.8 }); }
        function tulip(d, r, c) { var q = at(d, r); add(cyl(0.5, 0.5, 8, 6), '#4f9b45', q[0], 4, q[1]); add(orb(2.3), c, q[0], 9, q[1], [1, 1.25, 1]); }
        function egg(d, r, c) { var q = at(d, r); add(orb(3.6), c, q[0], 2.6, q[1], [1, 1.2, 1]).rotation.z = d; }
        ({
          halloween: function () {
            pumpkin(-38, 55, 1.1); pumpkin(-54, 58, 0.7, '#f6e3bd'); pumpkin(48, 56, 0.9);
            [[24, 0.3], [70, -0.2]].forEach(function (t) { var q = at(t[0], 57), m = add(new T.BoxGeometry(11, 12, 3), '#8f8aa3', q[0], 5, q[1]), n = add(cyl(5.5, 5.5, 3, 26), '#8f8aa3', q[0], 11, q[1]); n.rotation.x = Math.PI / 2; m.rotation.z = n.rotation.y = t[1] * 0.2; });
            var q = at(-14, 58); add(cyl(1.1, 2.6, 34, 8), '#3a2a45', q[0], 16, q[1]); [[0.7, 24, 5], [-0.9, 19, -5], [0.9, 15, 4]].forEach(function (b) { add(cyl(0.4, 1, 14, 6), '#3a2a45', q[0] + b[2], b[1] + 5, q[1]).rotation.z = -b[0]; });
          },
          christmas: function () { pine(-34, 56, 1.25, '#2f7d4f', true); pine(-54, 57, 0.8, '#3b8f5c', true); pine(36, 57, 1, '#2f7d4f', true); gift(56, 54, 1, '#d7263d', '#ffffff'); gift(69, 57, 0.7, '#2f7d4f', '#ffd23f'); add(orb(16), '#ffffff', -40, -9, -38); add(orb(13), '#f4f9fd', 46, -8, -28); },
          hanukkah: function () {
            ring(58, 0.5, '#d9b23f', 0); ring(55.5, 0.25, '#2d4b9c', 0);
            [-44, -33, -22, -11, 0, 11, 22, 33, 44].forEach(function (d, i) { candle(d, 60, i === 4 ? 21 : 14, i % 2 ? '#ffffff' : '#7cb0f0'); });
            [[70, 0], [77, 2], [-68, 1]].forEach(function (c) { var q = at(c[0], 54 + c[1] * 2); add(cyl(4.4, 4.4, 1, 26), '#f0b93a', q[0], 0.4 + c[1] * 0.1, q[1]); });
          },
          newyear: function () { ring(58, 0.7, '#ffd23f', 0); around(12, 58, function (x, z) { add(orb(1.7), '#ffd23f', x, 0.6, z); }); balloon(-40, 60, 34, '#ffd23f'); balloon(-52, 58, 27, '#f4f2ff'); balloon(42, 60, 32, '#7cc7f5'); balloon(54, 58, 25, '#ff8fc0'); },
          valentines: function () { ring(58, 0.8, '#f58aa6', 0); around(12, 58, function (x, z, i) { flat(heart(), i % 2 ? '#e0486d' : '#ffb3c6', x, 0.05, z, 3.4, true, 0.2); }); [[-42, 28, '#e0486d'], [-53, 21, '#ff9fb8'], [44, 27, '#ff9fb8']].forEach(function (b) { var q = at(b[0], 60); flat(heart(), b[2], q[0], b[1], q[1], 7.5, false, 0.35); add(cyl(0.18, 0.18, b[1] - 6, 5), '#ffffff', q[0], (b[1] - 6) / 2, q[1] + 1); }); },
          easter: function () { [[-46, '#ff8fb0'], [-40, '#ffd84d'], [-34, '#c5a8f2'], [38, '#ffd84d'], [45, '#ff8fb0']].forEach(function (t, i) { tulip(t[0], 56 + (i % 2) * 4, t[1]); }); egg(-60, 54, '#7cc7f5'); egg(58, 55, '#ffb3cf'); egg(68, 53, '#fff0a8'); [[-20, 6], [18, 7], [4, 5]].forEach(function (b) { var q = at(b[0], 60); add(orb(b[1]), '#7fbe55', q[0], 2, q[1]); add(orb(b[1] * 0.8), '#8ccb60', q[0] + b[1], 1, q[1]); }); },
          birthday: function () { ring(58, 0.7, '#ff9fc4', 0); balloon(-38, 60, 34, '#ff8fc0'); balloon(-50, 58, 26, '#7cc7f5'); balloon(40, 60, 32, '#ffd23f'); gift(55, 55, 1, '#b79cf0', '#ffd23f'); gift(-65, 55, 0.75, '#8fe0c0', '#ff8fc0'); var c = ['#ff8fc0', '#ffd23f', '#7cc7f5', '#8fe0c0', '#b79cf0']; around(30, 50, function (x, z, i) { add(cyl(1.2, 1.2, 0.2, 12), c[i % 5], x + Math.sin(i * 9) * 6, 0.05, z + Math.cos(i * 7) * 6); }); },
          stpatricks: function () { for (var i = 0; i < 16; i++) clover(i * 22.5 + 9, 51 + (i % 3) * 4, 1.9 + (i % 2) * 0.6); [[-58, 0], [-52, 1], [56, 0]].forEach(function (c) { var q = at(c[0], 56 - c[1] * 4); add(cyl(3.8, 3.8, 0.9, 24), '#f0b93a', q[0], 0.4, q[1]); }); [[-26, 9], [24, 10], [-6, 7]].forEach(function (b) { var q = at(b[0], 61); add(orb(b[1]), '#62ab45', q[0], 0, q[1]); }); },
          july4: function () { ring(58, 0.7, '#c93540', 0); ring(56, 0.35, '#26428f', 0); around(14, 61.5, function (x, z) { flat(star(5, 0.42), '#26428f', x, 0.02, z, 2.6, true, 0.2); }); rocket(-40, 58, 20, '#c93540'); rocket(-51, 58, 15, '#26428f'); rocket(44, 58, 18, '#26428f'); },
          harvest: function () { pumpkin(-42, 56, 1); pumpkin(-56, 58, 0.7, '#e9c48a'); var q = at(44, 56), b = add(new T.BoxGeometry(17, 11, 10), '#e6bf5c', q[0], 5, q[1]); b.rotation.y = -0.4; [-4, 4].forEach(function (d) { var s = add(new T.BoxGeometry(1, 11.4, 10.4), '#b4411f', q[0] + d * 0.92, 5, q[1] + d * 0.39); s.rotation.y = -0.4; }); for (var i = 0; i < 16; i++) { var l = at(i * 22.5, 50 + (i * 7) % 9); add(orb(1.9, 10), ['#e0662a', '#b4411f', '#f0b93a'][i % 3], l[0], 0.05, l[1], [1, 0.12, 0.6]).rotation.y = i; } }
        })[SCENE]();
      }
