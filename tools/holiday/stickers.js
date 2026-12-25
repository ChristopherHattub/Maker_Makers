      // =======================================================================
      // Holiday kit, stickers (source: tools/holiday/stickers.js): shapes the visitor taps onto the model, raised or carved. They live in the setting
      // `stuck` as text ("shape,size,turn,color,x,y,z,nx,ny,nz;..."), so undo, looks, the builders and the Workshop all carry them.
      // =======================================================================
      var STICKERS = {
        star: function (r) { return star2(5, r, r * 0.46); }, heart: function (r) { return heart2(r * 0.95); }, dot: function (r) { return disc2(r * 0.7); }, flower: function (r) { return flower2(5, r, r * 0.42); },
        moon: function (r) { return function (x, y) { return Math.max(Math.hypot(x, y) - r * 0.92, r * 0.8 - Math.hypot(x - r * 0.42, y - r * 0.12)); }; },
        bolt: function (r) { return poly2([[-0.15, 1], [0.55, 1], [0.14, 0.25], [0.6, 0.25], [-0.35, -1.05], [-0.05, -0.1], [-0.55, -0.1]].map(function (q) { return [q[0] * r, q[1] * r]; })); },
        bat: function (r) { var b = [[0, 0.32], [0.14, 0.55], [0.24, 0.34], [0.45, 0.38], [0.72, 0.66], [1.1, 0.6], [1.02, 0.14], [0.86, -0.1], [0.68, 0], [0.54, -0.28], [0.32, -0.14], [0.12, -0.42], [0, -0.45]]; return poly2(b.concat(b.slice(1, -1).reverse().map(function (q) { return [-q[0], q[1]]; })).map(function (q) { return [q[0] * r, q[1] * r]; })); },
        clover: function (r) { var h = heart2(r * 0.5), s = rod2([0, 0], [r * 0.25, -r], r * 0.09, r * 0.13); return function (x, y) { var a = Math.atan2(x, y), w = TAU / 3, q = Math.hypot(x, y); a -= Math.round(a / w) * w; return Math.min(h(q * Math.sin(a), q * Math.cos(a) - r * 0.5), s(x, y)); }; },
        snow: function (r) { return function (x, y) { var a = Math.atan2(x, y), w = TAU / 6, q = Math.hypot(x, y); a -= Math.round(a / w) * w; var u = Math.abs(q * Math.sin(a)), v = q * Math.cos(a), t = clamp((u + (v - r * 0.5)) / 2, 0, r * 0.26); return Math.min(Math.max(u - r * 0.11, v - r), Math.hypot(u - t, v - r * 0.5 - t) - r * 0.1); }; },
        eyeTri: function (r) { return poly2([[-0.95, -0.7], [0.95, -0.7], [0, 0.95]].map(function (q) { return [q[0] * r, q[1] * r]; })); },
        eyeRound: function (r) { return function (x, y) { return (Math.hypot(x / 0.72, y) - r) * 0.8; }; },
        eyeMean: function (r) { return function (x, y) { return Math.max(Math.hypot(x, y) - r * 0.95, y - r * 0.2 - x * 0.55); }; },
        nose: function (r) { return poly2([[-0.7, -0.5], [0.7, -0.5], [0, 0.65]].map(function (q) { return [q[0] * r, q[1] * r]; })); },
        grin: function (r) { return function (x, y) { var o = Math.max(Math.hypot(x, y - r * 0.55) - r, r * 0.98 - Math.hypot(x, (y - r * 0.95) * 0.92)); [[-0.42, 0], [0.42, 0]].forEach(function (t) { o = Math.max(o, -Math.max(Math.abs(x - t[0] * r) - r * 0.12, y + r * 0.02)); }); return Math.max(o, -Math.max(Math.abs(x) - r * 0.13, -y - r * 0.24)); }; },
        smile: function (r) { return function (x, y) { return Math.max(Math.hypot(x, y - r * 0.35) - r, y - r * 0.1); }; }
      };
      // Little 3D things to stick on: CHARMS[name] = [[colour or null (the visitor's pick), shape], ...], drawn 20 mm wide, lying on w = 0 and
      // growing towards +w, with v up. A page adds its own in its shapes part.
      var CHARMS = {};
      function stuckList(p) {
        return String(p.stuck || '').split(';').filter(Boolean).slice(0, 160).map(function (s) {
          var v = s.split(','), n = v.slice(7, 10).map(Number), l = Math.hypot(n[0], n[1], n[2]) || 1, h = Math.hypot(n[0], n[2]), a = (+v[2] || 0) * TAU / 360, c = Math.cos(a), q = Math.sin(a);
          n = n.map(function (t) { return t / l; });
          var u = h / l < 0.05 ? [1, 0, 0] : [n[2] * l / h, 0, -n[0] * l / h], w = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]], P = v.slice(4, 7).map(Number), r = +v[1] / 2, charm = CHARMS[v[0]], g = charm ? null : (STICKERS[v[0]] || STICKERS.star)(r);
          return { color: +v[3] || 0, p: P, r: r, n: n, charm: charm, at: function (x, y, z) { x -= P[0]; y -= P[1]; z -= P[2]; var e = x * u[0] + y * u[1] + z * u[2], f = x * w[0] + y * w[1] + z * w[2]; return [(c * e + q * f) * 10 / r, (c * f - q * e) * 10 / r, (x * n[0] + y * n[1] + z * n[2]) * 10 / r]; }, flat: function (x, y, z) { x -= P[0]; y -= P[1]; z -= P[2]; var e = x * u[0] + y * u[1] + z * u[2], f = x * w[0] + y * w[1] + z * w[2]; return g(c * e + q * f, c * f - q * e); }, out: function (x, y, z) { return (x - P[0]) * n[0] + (y - P[1]) * n[1] + (z - P[2]) * n[2]; } };
        });
      }
      // Raises the stickers on `body`: one piece per colour, so each can be its own filament.
      function stickOn(F, p, body, up) {
        var by = {}, solid = {};
        stuckList(p).forEach(function (s) {
          if (s.charm) s.charm.forEach(function (q) { var k = q[0] || hex(s.color); (solid[k] = solid[k] || []).push([s, q[1]]); });
          else (by[s.color] = by[s.color] || []).push(s);
        });
        Object.keys(by).forEach(function (c) {
          F.add('sticker' + c, function (x, y, z) {
            var d = BIG;
            by[c].forEach(function (s) { var a = x - s.p[0], b = y - s.p[1], e = z - s.p[2], far = Math.sqrt(a * a + b * b + e * e) - s.r * 1.6; if (far > 2) { d = Math.min(d, far + 2); return; } d = Math.min(d, Math.max(s.flat(x, y, z), Math.abs(s.out(x, y, z)) - s.r * 1.3)); });
            if (d > 4) return d;
            var k = body(x, y, z); return Math.max(d, k - (up || 0.9), -k - 1.2);
          }, hex(+c), { fine: 0.32 });
        });
        Object.keys(solid).forEach(function (c) {
          F.add('charm' + c.slice(1), crowd(solid[c].map(function (q) { var s = q[0]; return [function (x, y, z) { var l = s.at(x, y, z); return q[1](l[0], l[1], l[2]) * s.r / 10; }, s.p, s.r * 1.75]; })), c, { fine: solid[c].length > 9 ? 0.46 : 0.38, reach: 0.7, drop: 4 });
        });
      }
      // One sticker as text: shape, width in mm, turn, colour, place, the way it faces.
      function stuckAt(shape, size, turn, color, p, n) { return [shape, size, turn, color].concat(p.concat(n).map(function (v) { return v.toFixed(2); })).join(','); }
      // The skin of `body` seen from the upright line through (cx, cz), at height y and angle a (0 = front): [point, outward direction].
      function skinAt(body, a, y, out, cx, cz) {
        var s = Math.sin(a), c = Math.cos(a), r = out || 60, v; cx = cx || 0; cz = cz || 0;
        while (r > 0.5 && (v = body(cx + s * r, y, cz + c * r)) > 0.02) r -= Math.max(v * 0.7, 0.06);
        var p = [cx + s * r, y, cz + c * r], e = 0.6, n = [body(p[0] + e, y, p[2]) - body(p[0] - e, y, p[2]), body(p[0], y + e, p[2]) - body(p[0], y - e, p[2]), body(p[0], y, p[2] + e) - body(p[0], y, p[2] - e)], l = Math.hypot(n[0], n[1], n[2]) || 1;
        return [p, [n[0] / l, n[1] / l, n[2] / l], r];
      }
      // The shapes to cut out of a body, `deep` mm in from the skin (or right through with a big number).
      function carved(p, deep) {
        var l = stuckList(p);
        return l.length ? function (x, y, z) { var d = BIG; l.forEach(function (s) { d = Math.min(d, Math.max(s.flat(x, y, z), Math.abs(s.out(x, y, z)) - deep)); }); return d; } : null;
      }
      //#end-shapes
      var stuckView = null;
      // o: { id, label, hint, shapes: [[key, name, the colour (index into COLORS) it starts with]], on: RegExp of the pieces that can be tapped, colors: false when carving, sizes: [min, max, start], title }
      function stickerTab(o) {
        var was = Stage.setRig, now = { shape: o.shapes[0][0], size: o.sizes[2], turn: 0, color: o.color === undefined ? 2 : o.color }, list = [], put = null;
        Stage.setRig = function (r) { stuckView = r; was(r); };
        function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }
        function charmPic(list, tint) {
          var N = 72, n = document.createElement('canvas'), x = n.getContext('2d'), m = x.createImageData(N, N), i, j, t, s; n.width = n.height = N; m = x.createImageData(N, N);
          function all(u, v, w) { var d = BIG, who = 0; list.forEach(function (q, k) { var e = q[1](u, v, w); if (e < d) { d = e; who = k; } }); return [d, who]; }
          for (j = 0; j < N; j++) for (i = 0; i < N; i++) { // looked at from a little above and to the side
            var a = (i - N / 2 + 0.5) / N * 27, b = (N / 2 - j - 0.5) / N * 27, hit = null, d; t = 0;
            for (s = 0; s < 40 && t < 34; s++) { d = all(a + 0.28 * (20 - t) - 1.6, b + 0.3 * (20 - t) - 1.6, 20 - t); if (d[0] < 0.12) { hit = d; break; } t += Math.max(d[0] * 0.75, 0.12); }
            if (!hit || 20 - t < -1.5) continue;
            var X = a + 0.28 * (20 - t) - 1.6, Y = b + 0.3 * (20 - t) - 1.6, Z = 20 - t, g = [all(X + 0.3, Y, Z)[0] - all(X - 0.3, Y, Z)[0], all(X, Y + 0.3, Z)[0] - all(X, Y - 0.3, Z)[0], all(X, Y, Z + 0.3)[0] - all(X, Y, Z - 0.3)[0]], l = Math.hypot(g[0], g[1], g[2]) || 1;
            var lit = 0.5 + 0.55 * Math.max(0, (g[0] * -0.4 + g[1] * 0.6 + g[2] * 0.7) / l), c = list[hit[1]][0] || hex(tint === undefined ? now.color : tint), p = (j * N + i) * 4;
            for (s = 0; s < 3; s++) m.data[p + s] = Math.min(255, parseInt(c.substr(1 + s * 2, 2), 16) * lit); m.data[p + 3] = 255;
          }
          x.putImageData(m, 0, 0); return n.toDataURL();
        }
        function pic(k, tint) { // the outline as a little picture, or a small render of a 3D charm
          if (CHARMS[k]) return charmPic(CHARMS[k], tint);
          var g = STICKERS[k](40), n = document.createElement('canvas'), x = n.getContext('2d'), i, j, d, m; n.width = n.height = 96; m = x.createImageData(96, 96);
          for (j = 0; j < 96; j++) for (i = 0; i < 96; i++) { d = g(i - 47.5, 47.5 - j); var q = (j * 96 + i) * 4; m.data[q] = o.colors === false ? 60 : 232; m.data[q + 1] = o.colors === false ? 36 : 101; m.data[q + 2] = o.colors === false ? 30 : 60; m.data[q + 3] = clamp(0.5 - d, 0, 1) * 255; }
          x.putImageData(m, 0, 0); return n.toDataURL();
        }
        return {
          id: o.id || 'stick', label: o.label || 'Stickers', hint: o.hint || 'Pick a shape, then tap the model',
          mount: function (box, api) {
            var cards = el('div', 'mm-dress-grid'), all = [], paint = function () {};
            box.appendChild(el('h3', 'mm-group-title', o.title || 'Pick a shape, then tap the model'));
            o.shapes.forEach(function (s) {
              var b = el('button', 'mm-dress-card'), i = el('i', 'mm-dress-pic'); b.type = 'button'; i.style.backgroundImage = 'url(' + pic(s[0], s[2]) + ')'; b.appendChild(i); b.appendChild(el('span', '', s[1])); all.push([b, s[0]]);
              b.addEventListener('click', function () { now.shape = s[0]; if (s[2] !== undefined) { now.color = s[2]; paint(); } mark(); }); cards.appendChild(b);
            });
            function mark() { all.forEach(function (a) { a[0].setAttribute('aria-pressed', String(a[1] === now.shape)); }); }
            mark(); box.appendChild(cards);
            function slide(label, key, min, max, unit) {
              var w = el('div', 'mm-slider'), h = el('div', 'mm-slider-head'), l = el('label', '', label), v = el('span', 'mm-slider-value', now[key] + unit), i = el('input'); i.type = 'range'; i.min = min; i.max = max; i.value = now[key]; i.id = 'stick-' + key; l.htmlFor = i.id;
              i.addEventListener('input', function () { now[key] = +i.value; v.textContent = i.value + unit; }); h.appendChild(l); h.appendChild(v); w.appendChild(h); w.appendChild(i); box.appendChild(w);
            }
            slide('Size', 'size', o.sizes[0], o.sizes[1], ' mm'); slide('Turn', 'turn', -180, 180, '°');
            if (o.colors !== false) {
              var row = el('div', 'mm-dress-dots'), dots = [];
              COLORS.forEach(function (c, i) { var b = el('button', 'mm-dress-dot'); b.type = 'button'; b.style.background = c[1]; b.title = c[0]; b.setAttribute('aria-label', c[0]); b.addEventListener('click', function () { now.color = i; paint(); }); dots.push(b); row.appendChild(b); });
              paint = function () { dots.forEach(function (b, i) { b.setAttribute('aria-pressed', String(i === now.color)); }); }; paint(); box.appendChild(row);
            }
            var acts = el('div', 'mm-dress-actions');
            [['Undo', function (l) { l.pop(); }], ['Clear all', function (l) { l.length = 0; }]].forEach(function (t) { var b = el('button', 'mm-btn', t[0]); b.type = 'button'; b.addEventListener('click', function () { var l = String(api.params.stuck || '').split(';').filter(Boolean); t[1](l); api.setParams({ stuck: l.join(';') }); }); acts.appendChild(b); });
            box.appendChild(acts);
          },
          onPick: function (hit, api) {
            if (!stuckView || !o.on.test(hit.meshName)) return;
            var k = (api.params.size || 100) / 100, f = stuckView.off, q = hit.point, n = hit.normal, l = String(api.params.stuck || '').split(';').filter(Boolean);
            if (l.length >= 40) { if (api.toast) api.toast('That is the most it can hold'); return; }
            l.push([now.shape, now.size, now.turn, now.color].concat([(q.x - f[0]) / k, (q.y - f[1]) / k, (q.z - f[2]) / k, n.x, n.y, n.z].map(function (v) { return v.toFixed(2); })).join(','));
            Stage.knock([560]); api.setParams({ stuck: l.join(';') });
          }
        };
      }
