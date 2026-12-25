      // =======================================================================
      // Item Clicker shapes (source: tools/item-clicker/shapes.js). Runs in the background builders too: nothing here may touch the page.
      // Axes are the printer's: x right, y up the face, z height above the bed. The switch stands at x = y = 0.
      // Bodies and caps are distance functions (negative inside) turned into meshes by the articulated kit's Grid. Everything that has to
      // fit something (switch seat, stem socket, fidget sockets and pieces) is a CAD mesh from parts.js, set into them.
      // =======================================================================
      var FLOOR = 1.6, PLATE = 10.2, TOP = 18.8, REST = 6.5, TRAVEL = 4, PLAY = 0.6; // REST: cap foot above the plate top when up
      var CAPZ = PLATE + REST;                                                       // height of the cap's foot at rest
      function hyp(a, b) { return Math.sqrt(a * a + b * b); }

      // ---- Small deterministic noise ----
      var RND = (function () { var t = new Float32Array(1024), s = 7; for (var i = 0; i < 1024; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; t[i] = s / 0x7fffffff; } return t; })();
      function hash(i, j, k) { return (Math.imul(i, 73856093) ^ Math.imul(j, 19349663) ^ Math.imul(k, 83492791)) & 1023; }
      function lumps(cx, cy, cz) { // round bumps, 0 between them and about 1 on top
        return function (x, y, z) {
          x /= cx; y /= cy; z /= cz;
          var i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), best = 9;
          for (var a = -1; a < 2; a++) for (var b = -1; b < 2; b++) for (var c = -1; c < 2; c++) {
            var h = hash(i + a, j + b, k + c), u = i + a + 0.15 + 0.7 * RND[h] - x, v = j + b + 0.15 + 0.7 * RND[(h + 341) & 1023] - y, w = k + c + 0.15 + 0.7 * RND[(h + 682) & 1023] - z, d = u * u + v * v + w * w;
            if (d < best) best = d;
          }
          return Math.max(0, 1 - best * 1.7);
        };
      }
      // ---- Flat outlines ----
      function circ(x0, y0, r) { return function (x, y) { return hyp(x - x0, y - y0) - r; }; }
      function pear2(a, b, ra, rb) { // two circles and the straight sides that touch both
        var dx = b[0] - a[0], dy = b[1] - a[1], h = hyp(dx, dy), k = (ra - rb) / h, q = Math.sqrt(1 - k * k);
        dx /= h; dy /= h;
        return function (x, y) { x -= a[0]; y -= a[1]; var v = x * dx + y * dy, u = Math.abs(x * dy - y * dx), t = v * q - u * k; return t < 0 ? hyp(u, v) - ra : t > q * h ? hyp(u, v - h) - rb : u * q + v * k - ra; };
      }
      function wavy(r, amp, n, ph) { return function (x, y) { return (hyp(x, y) - r - amp * Math.cos(n * Math.atan2(y, x) + (ph || 0))) * 0.9; }; }
      function join2(l, k) { return function (x, y) { var d = l[0](x, y); for (var i = 1; i < l.length; i++) d = k ? smin(d, l[i](x, y), k) : Math.min(d, l[i](x, y)); return d; }; }
      function and2(a, b) { return function (x, y) { return Math.max(a(x, y), b(x, y)); }; }
      function in2(o, d) { return function (x, y) { return o(x, y) + d; }; }
      function move2(o, dx, dy, turn) { var c = Math.cos(turn || 0), s = Math.sin(turn || 0); return function (x, y) { x -= dx; y -= dy; return o(c * x + s * y, c * y - s * x); }; }
      function scale2(o, s) { return function (x, y) { return o(x / s, y / s) * s; }; }
      function soft2(p, r) { var o = poly2(p); return function (x, y) { return o(x, y) - r; }; } // polygon with rounded corners, r mm larger
      // ---- Puffed outlines: from z0 to z1, the top edge rounded by e, the side leaning out from the bed over `bowl` mm (never flatter than 47 degrees) ----
      function puff(o, z0, z1, e, bowl) {
        var rho = (bowl || 0) / 0.731;
        return function (x, y, z) {
          var a = o(x, y), h;
          if (a > 12) return a;
          if (bowl && z < z0 + bowl) { h = Math.min(z0 + bowl - z, bowl); a += rho - Math.sqrt(rho * rho - h * h); }
          a += e; var b = z - z1 + e;
          return Math.max(Math.min(Math.max(a, b), 0) + hyp(Math.max(a, 0), Math.max(b, 0)) - e, z0 - z);
        };
      }
      function rough(f, bump, amp) { return amp ? function (x, y, z) { var d = f(x, y, z); return d > 1.6 || d < -1.6 ? d : d - amp * clamp(z / 4, 0, 1) * bump(x, y, z); } : f; } // smooth near the bed, where the sides already lean out
      // A picture g(x, y) lying on the skin of f, from `deep` mm under it to `up` mm over it.
      function onSkin(f, g, up, deep) { var o = function (x, y, z) { var a = g(x, y); if (a > 3) return a; var d = f(x, y, z); return Math.max(a, d - up, -deep - d); }; o.deco = true; return o; }
      function dots2(l) { return function (x, y) { var d = 99; for (var i = 0; i < l.length; i++) { var q = hyp(x - l[i][0], y - l[i][1]) - l[i][2]; if (q < d) d = q; } return d; }; }
      function rods2(l, r) { return function (x, y) { var d = 99; for (var i = 0; i < l.length; i++) { var p = l[i], c = p[2], s = p[3], u = x - p[0], v = y - p[1], t = clamp(u * c + v * s, -p[4], p[4]), q = hyp(u - c * t, v - s * t); if (q < d) d = q; } return d - r; }; }
      // Evenly scattered spots inside an outline, clear of the button: [[x, y], ...]
      function scatter(o, n, keep, edge, gap, seed) {
        var out = [], k = seed || 0;
        for (var t = 0; t < 900 && out.length < n; t++) {
          var x = (RND[(k + t * 3) & 1023] - 0.5) * 110, y = (RND[(k + t * 3 + 511) & 1023] - 0.5) * 110;
          if (hyp(x, y) < keep || o(x, y) > -edge || out.some(function (q) { return hyp(q[0] - x, q[1] - y) < gap; })) continue;
          out.push([x, y]);
        }
        return out;
      }
      function sprinkles(l, len) { return l.map(function (q, i) { var a = i * 2.399; return [q[0], q[1], Math.cos(a), Math.sin(a), len]; }); }
      // ---- Caps: drawn from their foot (z = 0) up. The first 2.4 mm slide inside the well. ----
      function dome(R, h, foot) { // a round button with an upright foot
        foot = foot === undefined ? 2.4 : foot;
        h = Math.max(h, (9.2 - foot) / Math.sqrt(1 - 37.8 / (R * R))); // never so flat that the wall over the switch room gets thin
        return function (x, y, z) {
          var r = hyp(x, y), w = Math.max(z - foot, 0), k = hyp(r / R, w / h), d = z < foot ? r - R : (k - 1) * Math.min(R, h) * (k > 1e-6 ? 1 : 0);
          return Math.max(d, -z, z < foot ? (r - R + 0.4 - z) * 0.7 : -9); // the 0.4 mm bevel keeps a squashed first layer out of the well
        };
      }
      // Room for the switch under a cap: clears the housing at full travel, and closes at 45 degrees so it prints without supports.
      function hollow(x, y, z) {
        var r = hyp(x, y), side = 10.6 - 0.24 * Math.min(z, 4.6);
        return Math.max(r - side, (z - 4.6 - (side - r)) * 0.7071, (z - 4.75 - Math.max(0, r - 2.95)) * 0.7071);
      }

      // =======================================================================
      // The items. make(p, tex, kit) returns { r: cap radius, body: [layer], cap: [layer] }; a layer is { k: key, f, z: lowest height, box: half sizes }.
      // `own` are the sliders that only this item has. `skins` are colour sets: [name, colours in layer order (body, then cap)].
      // =======================================================================
      function drip(o, R, amp, n, ph) { return join2([o, wavy(R, amp, n, ph)], 1); }
      var ITEMS = [
        { id: 'avocado', name: 'Avocado', own: [['neck', 'Neck length', ' mm', 20, 40, 1, 32], ['pit', 'Pit size', ' mm', 13.8, 15.5, 0.1, 14]],
          parts: ['Skin', 'Flesh', 'Pit ring', 'Pit'], skins: [['Fresh', '#3f7d3a', '#d9e36b', '#d9e36b', '#8a4a2b'], ['Ripe', '#3a2f3d', '#cfd96a', '#cfd96a', '#6e3b22'], ['Bubblegum', '#ff7eb6', '#ffe3f0', '#ffe3f0', '#8f5bd6'], ['Galaxy', '#31296b', '#8ce6ff', '#8ce6ff', '#ffb703']],
          make: function (p, tex) {
            var o = pear2([0, -3.5], [0, p.neck], 24.5, 14), R = p.pit, bump = lumps(2.4, 3.4, 2.1), base = puff(o, 0, TOP - 0.7, 2.6, 15);
            var flesh = puff(in2(o, 2.6), 12, TOP, 0.9), notch = circ(0, p.neck + 13.6, 3.7);
            return { r: R, out: o,
              body: [{ f: function (x, y, z) { var d = base(x, y, z); return d > 1.6 || d < -1.6 ? d : d - 0.95 * tex * clamp(o(x, y) + 2.9, 0, 1) * clamp(z / 4, 0, 1) * bump(x, y, z); } }, { z: 12, f: function (x, y, z) { var d = Math.max(flesh(x, y, z), -notch(x, y)); return Math.min(d, Math.max(hyp(Math.max(Math.abs(hyp(x, y) - R - PLAY - 1.6) - 0.4, 0), Math.max(z - TOP, 0)) - 0.9, 14 - z)); } }],
              cap: [{ f: function (x, y, z) { var r = hyp(x, y); return Math.max(dome(R, 60)(x, y, z), z - 2.6); } }, { z: 0.6, f: dome(R - 2.3, 11 * p.dome, 2.3) }] };
          } },
        { id: 'burger', name: 'Burger', own: [['cheese', 'Cheese slice', '', 0, 1, 1, 1, ['Off', 'On']], ['ruffle', 'Lettuce ruffle', ' mm', 0.4, 2, 0.1, 1.3]],
          parts: ['Bottom bun', 'Patty', 'Cheese', 'Lettuce', 'Top bun', 'Sesame', 'Bun button', 'Button sesame'], skins: [['Classic', '#d98e3f', '#6b3a22', '#ffc531', '#6cc04a', '#e09a4a', '#fff0cf', '#e09a4a', '#fff0cf'], ['Charcoal', '#3b3a40', '#7a3b26', '#ff9f1c', '#8bd450', '#45434b', '#f4f1ea', '#45434b', '#f4f1ea'], ['Spicy', '#d2662c', '#5b2a1c', '#ffde59', '#e63946', '#de7a3c', '#fff0cf', '#de7a3c', '#fff0cf'], ['Candy', '#ffb3d1', '#8f5bd6', '#fff275', '#7ee8c9', '#ffc2dc', '#ffffff', '#ffc2dc', '#ffffff']],
          make: function (p, tex, k) {
            var R = 14.5, C = circ(0, 0, 26.6), D = dome(R, 9.5 * p.dome), bun = puff(C, 13, TOP, 5.4), meat = lumps(3, 3, 2.2);
            var top = scatter(circ(0, 0, 25), Math.round(16 * k), R + 3, 1.6, 5.2, 40), on = scatter(circ(0, 0, 12), Math.round(9 * k), 0, 1.4, 5, 90);
            var b = [{ f: puff(circ(0, 0, 27), 0, 6.4, 1.8, 6) }, { z: 5.2, f: rough(puff(circ(0, 0, 27.2), 5.4, 10.8, 2.3), meat, 0.9 * tex) }];
            b.push(p.cheese ? { z: 9.6, f: puff(and2(move2(box2(24.6, 24.6, 2), 0, 0, 0.5), circ(0, 0, 29)), 10, 11.9, 0.8) } : null);
            b.push({ z: 11, f: function (x, y, z) { var a = Math.atan2(y, x), w = p.ruffle * Math.sin(17 * a + 2 * Math.sin(3 * a)); return Math.max(hyp(x, y) - 27.2 - w, Math.abs(z - 12.8 - 0.35 * w) - 1.2) * 0.75; } });
            b.push({ z: 13, f: bun }, top.length ? { z: 13, f: onSkin(bun, rods2(sprinkles(top, 0.75), 0.85), 0.75, 1) } : null);
            return { r: R, out: C, body: b, cap: [{ f: D }, on.length ? { z: 4, f: onSkin(D, rods2(sprinkles(on, 0.75), 0.85), 0.75, 1) } : null] };
          } },
        { id: 'donut', name: 'Donut', own: [['drips', 'Drips', '', 5, 12, 1, 8], ['drip', 'Drip length', ' mm', 0, 2.4, 0.1, 1.7]],
          parts: ['Dough', 'Frosting', 'Sprinkles', 'Donut hole', 'Hole frosting', 'Hole sprinkles'], skins: [['Strawberry', '#e2a65c', '#ff7eb6', '#fff275', '#e2a65c', '#ff7eb6', '#fff275'], ['Chocolate', '#d99a52', '#6b3a22', '#ffffff', '#d99a52', '#6b3a22', '#ffffff'], ['Blueberry', '#e2a65c', '#6f7cff', '#ffe66d', '#e2a65c', '#6f7cff', '#ffe66d'], ['Mint', '#6b3f2a', '#8ff0cf', '#ef476f', '#6b3f2a', '#8ff0cf', '#ef476f']],
          make: function (p, tex, k) {
            var R = 13.8, D = dome(R, 10.5 * p.dome), fr = puff(wavy(23.6, p.drip, p.drips, 0.5), 10, TOP, 4.2), n = Math.round(24 * k), hat = wavy(9.6, p.drip * 0.6, p.drips - 2 > 4 ? p.drips - 2 : 5, 1);
            var a = scatter(circ(0, 0, 23), n, R + 2.7, 1.2, 4.2, 12), b = scatter(circ(0, 0, 8.6), Math.round(9 * k), 0, 0.8, 4, 77);
            return { r: R, out: circ(0, 0, 27),
              body: [{ f: rough(puff(circ(0, 0, 27), 0, 17.4, 7.5, 9), lumps(9, 9, 7), 0.5 * tex) }, { z: 10, f: fr }, a.length ? { z: 13, f: onSkin(fr, rods2(sprinkles(a, 1.2), 0.75), 0.75, 1) } : null],
              cap: [{ f: D }, { z: 3, f: onSkin(D, hat, 0.9, 1.2) }, b.length ? { z: 4, f: onSkin(D, rods2(sprinkles(b, 1.1), 0.75), 1.6, 0.5) } : null] };
          } },
        { id: 'cupcake', name: 'Cupcake', own: [['pleats', 'Wrapper pleats', '', 7, 15, 1, 11], ['swirl', 'Frosting height', ' mm', 20, 34, 1, 27]],
          parts: ['Wrapper', 'Frosting', 'Sprinkles', 'Cherry', 'Stem'], skins: [['Vanilla', '#4cc9f0', '#fff1cf', '#ff5d8f', '#e02d4b', '#5b8c3a'], ['Strawberry', '#ffffff', '#ff9ec7', '#fff275', '#c81d4e', '#5b8c3a'], ['Chocolate', '#ffb703', '#7a4a2c', '#ffe9c9', '#e02d4b', '#5b8c3a'], ['Unicorn', '#b79cff', '#a8f0e6', '#ff7eb6', '#ffd166', '#ff7eb6']],
          make: function (p, tex, k) {
            var h = p.swirl, R = 13.4, wrap = soft2([[-14, -34], [14, -34], [20.4, -11], [-20.4, -11]], 2.6), pl = 21 / p.pleats;
            var fro = join2([rod2([-15, -3], [15, -3], 11.5), rod2([-10, h * 0.33], [10, h * 0.33], 10.5), rod2([-4, h * 0.72], [4, h * 0.72], 8.6), circ(0, h + 2, 4.6)], 1.2);
            var fr = puff(fro, 0, TOP, 4.6, 9), D = dome(R, 12 * p.dome), l = scatter(fro, Math.round(20 * k), R + 2.8, 2.6, 4.6, 200);
            return { r: R, out: join2([wrap, fro]),
              body: [{ f: function (x, y, z) { var q = (y + 34) / 26, u = Math.abs(((x / (1 + 0.5 * q)) / pl + 200.5) % 1 - 0.5) * 2; return puff(wrap, 0, 15.6, 2, 6)(x, y, z) + 0.75 * tex * u; } }, { f: fr }, l.length ? { z: 13, f: onSkin(fr, rods2(sprinkles(l, 1.1), 0.75), 0.75, 1) } : null],
              cap: [{ f: D }, { z: 8, f: path([[0, 0, 2.4 + 11 * p.dome, 1.7], [0.8, 1.2, 4.6 + 12 * p.dome, 1.4], [2.4, 3, 6.6 + 12 * p.dome, 1.5]]) }] };
          } },
        { id: 'icecream', name: 'Ice cream', own: [['cone', 'Cone length', ' mm', 30, 52, 1, 42], ['drip', 'Drip length', ' mm', 0, 3, 0.1, 2]],
          parts: ['Waffle cone', 'Scoop', 'Chips', 'Top scoop', 'Top chips'], skins: [['Strawberry', '#d9964a', '#ff9ec7', '#c81d4e', '#fff1cf', '#ff5d8f'], ['Mint chip', '#b9753a', '#9af0cd', '#4a2b1d', '#6b3a22', '#fff1cf'], ['Blueberry', '#d9964a', '#8f9bff', '#3f3a9c', '#ffe3f0', '#6f7cff'], ['Mango', '#8a4f2a', '#ffc145', '#ff7b00', '#ff6f61', '#fff275']],
          make: function (p, tex, k) {
            var L = p.cone + 12, cone = soft2([[-17.5, -9], [17.5, -9], [1.2, -L], [-1.2, -L]], 2.6), c = puff(cone, 0, 15.4, 2, 7), R = 14.2, D = dome(R, 11.5 * p.dome), lm = lumps(5, 5, 5);
            var sc = join2([circ(0, 2, 24), and2(wavy(24.8, p.drip, 9, 0.7), circ(0, -7, 24))], 2), s = puff(sc, 0, TOP, 5.5, 9), l = scatter(circ(0, 2, 23), Math.round(15 * k), R + 2.8, 2, 5, 300), m = scatter(circ(0, 0, 11), Math.round(8 * k), 0, 1, 4.6, 333);
            return { r: R, out: join2([cone, sc]),
              body: [{ f: function (x, y, z) { var d = c(x, y, z); if (d > 2 || d < -2) return d; var a = Math.abs(((x + y * 0.62) / 6.4 + 100) % 1 - 0.5), b = Math.abs(((x - y * 0.62) / 6.4 + 100) % 1 - 0.5); return d + 1.1 * tex * clamp((Math.max(a, b) - 0.36) * 9, 0, 1); } }, { f: rough(s, lumps(5, 5, 5), 0.5 * tex) }, l.length ? { z: 9, f: onSkin(s, rods2(sprinkles(l, 0.9), 1), 0.7, 1) } : null],
              cap: [{ f: function (x, y, z) { return D(x, y, z) + 0.4 * tex * (1 - lm(x, y, z)); } }, m.length ? { z: 4, f: onSkin(D, rods2(sprinkles(m, 0.8), 0.95), 0.8, 1) } : null] };
          } },
        { id: 'softserve', name: 'Soft serve', own: [['coils', 'Swirl coils', '', 3, 5, 1, 4], ['cone', 'Cone length', ' mm', 26, 44, 1, 34]],
          parts: ['Cone', 'Cone cup', 'Swirl', 'Swirl button'], skins: [['Vanilla', '#c9823c', '#dc9a50', '#fff3d6', '#fff3d6'], ['Chocolate', '#c9823c', '#dc9a50', '#7a4a2c', '#8b5836'], ['Matcha', '#8a4f2a', '#a3653a', '#b5d56a', '#c6e37f'], ['Twist', '#c9823c', '#dc9a50', '#ff9ec7', '#fff3d6']],
          make: function (p, tex) {
            var n = p.coils, L = p.cone + 14, R = 13.6, l = [], y = -6, w = 16.5, i;
            for (i = 0; i < n; i++) { l.push(rod2([-w, y - 0.8], [w, y + 0.8], 9.6 - i * 0.5)); y += 11.4 - i * 0.7; w = Math.max(16.5 * (1 - (i + 1) / (n - 0.1)), 0.6); }
            l.push(path2tip(y - 5)); var o = join2(l), cone = soft2([[-13.5, -14], [13.5, -14], [1.4, -L], [-1.4, -L]], 2.6), cup = box2(20, 5.2, 2.4), c = puff(cone, 0, 14.4, 2, 7);
            var coil = l.map(function (q) { return puff(q, 0, TOP, 6.4, 8); }), sw = function (x, y, z) { var d = 99; for (var i = 0; i < coil.length; i++) d = smin(d, coil[i](x, y, z), 1); return d; };
            var core = puff(circ(0, 0, R + PLAY + 2.4), 0, TOP, 1.4, 8), D = dome(R, 12 * p.dome);
            return { r: R, out: join2([o, cone, move2(cup, 0, -17)]),
              body: [{ f: function (x, y, z) { var d = c(x, y, z); return d > 2 || d < -2 ? d : d + 0.9 * tex * clamp((Math.abs((x / (1 + (y + 14) / (L * 1.25)) / 4.6 + 100.5) % 1 - 0.5) - 0.34) * 9, 0, 1); } }, { f: puff(move2(cup, 0, -17), 0, 16.4, 2, 7) }, { f: function (x, y, z) { return smin(sw(x, y, z), core(x, y, z), 1.2); } }],
              cap: [{ f: function (x, y, z) { var a = Math.atan2(y, x), r = hyp(x, y); return Math.max(D(x, y, z), Math.min(hollow(x, y, z) - 1.1, D(x, y, z) + (z > 2.6 ? (0.9 * tex + 0.25) * clamp((z - 2.6) / 2, 0, 1) * clamp(r / 3, 0, 1) * (0.5 + 0.5 * Math.cos(3 * a + r * 0.62)) * 0.9 : 0))); } }] };
          } },
        { id: 'egg', name: 'Egg toast', own: [['wobble', 'Egg wobble', ' mm', 0, 3.4, 0.2, 2], ['slice', 'Toast size', ' mm', 24, 30, 0.5, 26.5]],
          parts: ['Crust', 'Toast', 'Egg white', 'Yolk'], skins: [['Sunny', '#a8652e', '#f0c98a', '#fffdf6', '#ffb703'], ['Rye', '#4a2e20', '#a9744a', '#fffdf6', '#ff9f1c'], ['Dino egg', '#5b8c3a', '#c6e37f', '#f3fff0', '#36c9a2'], ['Cloud', '#7f8cff', '#dfe5ff', '#ffffff', '#ff9ec7']],
          make: function (p, tex) {
            var S = p.slice, bread = join2([box2(S, S - 3, 7), move2(rod2([-S + 9, 0], [S - 9, 0], 9.6), 0, S - 7)], 5), R = 13.2, W = p.wobble;
            var white = function (x, y) { var a = Math.atan2(y, x); return (hyp(x, y) - 20.6 - W * (0.62 * Math.cos(5 * a + 0.6) + 0.45 * Math.cos(3 * a + 2.1))) * 0.88; };
            return { r: R, out: bread, body: [{ f: puff(bread, 0, 12.6, 3, 6) }, { z: 9, f: rough(puff(in2(bread, 2.4), 9, 13.2, 0.8), lumps(3.2, 3.2, 2), 0.55 * tex) }, { z: 11.6, f: puff(white, 11.8, TOP, 3.8) }], cap: [{ f: dome(R, 10 * p.dome) }] };
          } },
        { id: 'maki', name: 'Maki roll', own: [['round', 'Squareness', '', 2, 5, 0.1, 2.4], ['nori', 'Seaweed band', ' mm', 1.4, 4, 0.1, 2.2]],
          parts: ['Seaweed', 'Rice', 'Filling', 'Filling core'], skins: [['Salmon', '#1f3b32', '#fffaf0', '#ff8a5c', '#ffc9a8'], ['Cucumber', '#1f3b32', '#fffaf0', '#5fb04a', '#d3f0a8'], ['Tuna', '#23302d', '#fffaf0', '#d62f4a', '#ff8fa3'], ['Neon', '#3a1a78', '#d9fff8', '#ff2e93', '#ffe600']],
          make: function (p, tex) {
            var o = function (x, y) { var n = p.round, a = Math.abs(x) / 26, b = Math.abs(y) / 26, k = Math.pow(Math.pow(a, n) + Math.pow(b, n), 1 / n); return (k - 1) * 24; }, R = 13.6, rice = puff(in2(o, p.nori), 11, TOP, 1.6), D = dome(R, 6.5 * p.dome, 3);
            return { r: R, out: o, body: [{ f: puff(o, 0, TOP - 0.8, 1, 5) }, { z: 11, f: rough(rice, lumps(2.6, 4, 3), 0.9 * tex) }], cap: [{ f: D }, { z: 5, f: onSkin(D, function (x, y) { return Math.max(Math.abs(((x + 0.35 * y) / 4.4 + 100.5) % 1 - 0.5) * 4.4 - 0.7, hyp(x, y) - 11.5); }, 0.6, 0.8) }] };
          } },
        { id: 'strawberry', name: 'Strawberry', own: [['leaves', 'Leaves', '', 4, 8, 1, 6], ['point', 'Tip length', ' mm', 14, 30, 1, 22]],
          parts: ['Berry', 'Seeds', 'Leaves', 'Blossom', 'Blossom eye'], skins: [['Garden', '#e02d4b', '#ffe08a', '#4fa83d', '#fffdf6', '#ffc531'], ['Pineberry', '#fff1ec', '#e02d4b', '#7cc04a', '#ff9ec7', '#ffe08a'], ['Blueberry', '#4f5bd5', '#c8d0ff', '#36c9a2', '#fffdf6', '#ffc531'], ['Golden', '#ffb703', '#8a4f2a', '#5b8c3a', '#fffdf6', '#ff7b00']],
          make: function (p, tex, k) {
            var o = join2([pear2([-5, 1], [0, -p.point], 21, 8), pear2([5, 1], [0, -p.point], 21, 8)], 3), b = puff(o, 0, TOP, 5.5, 12), R = 14, l = scatter(o, Math.round(26 * k), R + 2.6, 2.8, 6, 420), n = p.leaves, lv = [], i;
            for (i = 0; i < n; i++) { var a = Math.PI / 2 + (i - (n - 1) / 2) * 0.46; lv.push(rod2([5 * Math.cos(a), 17.5 + 3 * Math.sin(a)], [15.5 * Math.cos(a), 17 + 12.5 * Math.sin(a)], 3.6, 1.2)); }
            var leaf = and2(join2(lv, 1.4), function (x, y) { return R + PLAY + 1.6 - hyp(x, y); }), pet = function (x, y) { var r = hyp(x, y); return (r - 7.4 - 6.4 * Math.pow(Math.abs(Math.cos(2.5 * Math.atan2(y, x) + 0.8)), 0.45)) * 0.6; }, D = dome(R, 7.4 * p.dome, 3.2);
            return { r: R, out: join2([o, leaf]), body: [{ f: rough(b, lumps(6, 6, 6), 0.4 * tex) }, l.length ? { z: 8, f: onSkin(b, rods2(l.map(function (q) { return [q[0], q[1], 0, 1, 0.8]; }), 0.95), 0.7, 1) } : null, { f: puff(leaf, 0, TOP + 0.7, 1.4, 1.5) }],
              cap: [{ f: function (x, y, z) { return Math.max(D(x, y, z), Math.min(pet(x, y), hollow(x, y, z) - 1.1, z - 4.2)); } }, { z: 5, f: function (x, y, z) { return ell([0, 0, 2.7 + 7.2 * p.dome], [4.6, 4.6, 2.4])(x, y, z); } }] };
          } },
        { id: 'pizza', name: 'Pizza slice', own: [['pep', 'Pepperoni', '', 0, 6, 1, 4], ['long', 'Slice length', ' mm', 40, 54, 1, 46]],
          parts: ['Dough', 'Cheese', 'Crust', 'Pepperoni', 'Basil', 'Pepperoni button', 'Button spots'], skins: [['Classic', '#e0a65a', '#ffcf4a', '#c98438', '#c0392b', '#4fa83d', '#c0392b', '#ff8a70'], ['Four cheese', '#ecc07a', '#fff0b8', '#d99a52', '#ffb703', '#7cc04a', '#ffb703', '#fff6cf'], ['Pesto', '#d9a35c', '#8fc24a', '#b9753a', '#ef476f', '#2f7d32', '#ef476f', '#ffc2cf'], ['Arcade', '#7b5cff', '#4cc9f0', '#3a1a78', '#ff2e93', '#ffe600', '#ff2e93', '#ffe600']],
          make: function (p, tex, k) {
            var L = p.long, tri = soft2([[-26, 24], [26, 24], [0, -L + 4]], 4), R = 12.9, o = join2([tri, rod2([-27, 26], [27, 26], 7)], 2), ch = in2(tri, 1.6), s = puff(ch, 10, TOP, 2.2);
            var spots = [[-17.5, 17.5, 4.6], [18, 16.5, 4.2], [0.5, -23, 4.4], [2, 19.5, 3.4], [-15, -3.5, 2.6], [8, -L + 17, 2.6]].slice(0, p.pep), bs = [[9, 21, 0.8, 0.6, 1.8], [-8, 20.6, 0.5, -0.85, 1.7], [-6.5, -18.5, 0.3, 0.95, 1.6], [13, -7, 0.4, 0.9, 1.2]].slice(0, Math.round(3 * k)), D = dome(R, 4.6 * p.dome + 1.2, 5);
            return { r: R, out: o, body: [{ f: puff(tri, 0, 14, 2, 7) }, { z: 9, f: rough(s, lumps(7, 7, 5), 0.7 * tex) }, { f: rough(puff(rod2([-27, 26], [27, 26], 7), 0, TOP + 0.8, 6, 7), lumps(8, 8, 6), 0.6 * tex) }, spots.length ? { z: 15, f: onSkin(s, dots2(spots), 1.1, 1.5) } : null, bs.length ? { z: 15, f: onSkin(s, rods2(bs, 1.5), 0.8, 1.2) } : null],
              cap: [{ f: D }, { z: 5, f: onSkin(D, dots2([[-5, 4, 1.8], [4.5, 5.5, 1.5], [5.5, -3.5, 1.9], [-3, -5.5, 1.5], [0.3, 0.2, 1.3]]), 0.6, 0.8) }] };
          } },
        { id: 'mushroom', name: 'Mushroom', own: [['wide', 'Cap width', ' mm', 26, 33, 0.5, 29], ['stem', 'Stem length', ' mm', 14, 30, 1, 21]],
          parts: ['Stem', 'Cap', 'Spots', 'Big spot'], skins: [['Toadstool', '#fff1dc', '#e02d2d', '#ffffff', '#ffffff'], ['Forest', '#efe0c4', '#8a5a3a', '#f3e2c0', '#f3e2c0'], ['Glow', '#d6fff4', '#5b3bd6', '#5dffd0', '#5dffd0'], ['Lime', '#fffbe0', '#7ac943', '#fffbe0', '#fffbe0']],
          make: function (p, tex, k) {
            var W = p.wide, hat = function (x, y) { var u = y + 9, d = u > 0 ? (hyp(x / W, u / 33) - 1) * 26 : Math.max(Math.abs(x) - W + 6, 0) ; if (u <= 0) d = hyp(Math.max(Math.abs(x) - W + 8, 0), u) - 8; else d = Math.min(d, hyp(Math.max(Math.abs(x) - W + 8, 0), Math.min(u, 0)) - 8 + u); return d; };
            var stem = rod2([0, -10], [0, -14 - p.stem], 10.5, 12.5), R = 13.2, h = puff(hat, 0, TOP, 6.5, 9), l = scatter(hat, Math.round(9 * k), R + 6.2, 3.4, 10, 512).map(function (q, i) { return [q[0], q[1], 2.2 + 1.5 * RND[(i * 37 + 5) & 1023]]; });
            return { r: R, out: join2([hat, stem]), body: [{ f: puff(stem, 0, 15.2, 5, 7) }, { f: rough(h, lumps(8, 8, 8), 0.35 * tex) }, l.length ? { z: 8, f: onSkin(h, dots2(l), 0.9, 1.2) } : null], cap: [{ f: dome(R, 8.5 * p.dome) }] };
          } },
        { id: 'paw', name: 'Cat paw', own: [['spread', 'Toe spread', '', 0.8, 1.2, 0.02, 1], ['bean', 'Toe bean size', ' mm', 3.6, 6, 0.1, 5]],
          parts: ['Fur', 'Toe beans', 'Big bean'], skins: [['Cream', '#fff1dc', '#ff9ec7', '#ff8fb8'], ['Tuxedo', '#2f3140', '#ff9ec7', '#ff8fb8'], ['Ginger', '#f0a04b', '#ffd9c2', '#ffc7a8'], ['Mint', '#a8f0e6', '#8f5bd6', '#7b4bc9']],
          make: function (p, tex) {
            var t = [[-20.5, 13], [-7.6, 24.5], [7.6, 24.5], [20.5, 13]].map(function (q) { return [q[0] * p.spread, q[1]]; }), o = join2([ell2([0, -2.5], [25, 22])].concat(t.map(function (q) { return circ(q[0], q[1], 9.4); })), 3), R = 13.8, f = puff(o, 0, TOP, 6, 11);
            var D = dome(R, 7.5 * p.dome), fur = lumps(2.2, 5.5, 3);
            return { r: R, out: o, body: [{ f: rough(f, fur, 0.55 * tex) }, { z: 13, f: any(t.map(function (q) { return ell([q[0], q[1] + 0.6, TOP - 0.7], [p.bean * 0.86, p.bean, 3]); })) }], cap: [{ f: D }] };
          } }
      ];
      function path2tip(y) { return rod2([0, y], [2.6, y + 8.5], 5, 1.6); }
      var FACES = ['No face', 'Happy', 'Sleepy', 'Wink', 'Wow', 'Cool'];
      function face2(i, r) { // eyes and mouth as a flat picture for a button of radius r
        var k = r / 13.5, eye = 4.7 * k, l = [];
        function arc(cx, cy, R, a0, a1, w) { var q = []; for (var i = 0; i <= 6; i++) { var a = (a0 + (a1 - a0) * i / 6) * TAU / 360; q.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]); } for (i = 0; i < 6; i++) l.push(rod2(q[i], q[i + 1], w)); }
        function dot(s) { l.push(ell2([s * eye, 1.4 * k], [1.35 * k, 1.8 * k])); }
        if (i === 2) { arc(-eye, 2 * k, 1.7 * k, 200, 340, 0.62); arc(eye, 2 * k, 1.7 * k, 200, 340, 0.62); } else if (i === 3) { dot(-1); arc(eye, 0.6 * k, 1.7 * k, 20, 160, 0.62); } else if (i === 5) { l.push(box2(2.6 * k, 1.5 * k, 0.8)); l[0] = move2(l[0], -eye * 0.86, 1.6 * k); l.push(move2(box2(2.6 * k, 1.5 * k, 0.8), eye * 0.86, 1.6 * k), rod2([-6.4 * k, 2.6 * k], [6.4 * k, 2.6 * k], 0.6)); } else { dot(-1); dot(1); }
        if (i === 4) l.push(ell2([0, -3.4 * k], [1.5 * k, 1.9 * k])); else arc(0, -1.6 * k, 2.5 * k, i === 2 ? 235 : 205, i === 2 ? 305 : 335, 0.62);
        return join2(l);
      }

      // =======================================================================
      // Fidget pieces. r, len: footprint (a disc of radius r, stretched by len each way), h: height, pad: seat radius.
      // peg: snaps into a socket. Without it the feature is part of the body itself.
      // =======================================================================
      var KINDS = [
        { id: 'dial', name: 'Ribbed dial', r: 7, len: 0, h: 5.4, pad: 6.2, peg: true, parts: [['dial', 'Dial', '#3f7d3a']], tip: 'Spin it with a thumb' },
        { id: 'gear', name: 'Gear', r: 8.9, len: 0, h: 5.4, pad: 6, peg: true, parts: [['gear', 'Gear', '#ffb703']], tip: 'Chunky teeth to flick' },
        { id: 'spinner', name: 'Mini spinner', r: 9.2, len: 0, h: 5, pad: 6, peg: true, parts: [['spinner', 'Spinner', '#4cc9f0']], tip: 'Three lobes, flick it round' },
        { id: 'flower', name: 'Flower', r: 7.9, len: 0, h: 5.2, pad: 6, peg: true, parts: [['flower', 'Flower', '#ff7eb6']], tip: 'Soft petals to turn' },
        { id: 'joystick', name: 'Joystick', r: 7.2, len: 0, h: 8.4, pad: 5.6, peg: true, parts: [['joystick', 'Joystick', '#ef476f']], tip: 'Twist under your thumb' },
        { id: 'roller', name: 'Roller', r: 7.6, len: 0, h: 18.6, pad: 6.8, peg: true, parts: [['roller_frame', 'Roller frame', '#5c6b8a'], ['roller_wheel', 'Roller wheel', '#ffd166']], tip: 'A wheel on a 10 mm piece of 1.75 mm filament' },
        { id: 'slider', name: 'Slider', r: 6.3, len: 6.5, h: 9.8, pad: 5.8, peg: true, parts: [['slider_frame', 'Slider frame', '#7b5cff'], ['slider_pad', 'Slider pad', '#ffe66d']], tip: 'Slides 7 mm side to side' },
        { id: 'bolt', name: 'Nut and bolt', r: 8.2, len: 0, h: 13.2, pad: 5.8, peg: true, parts: [['bolt', 'Bolt', '#9aa5b1'], ['nut', 'Nut', '#ff9f1c']], tip: 'Run the nut up and down' },
        { id: 'dimple', name: 'Worry dimple', r: 9.4, len: 0, h: 1.2, pad: 8, deep: 2.6, fused: true, parts: [['dimple', 'Dimple ring', '#ff7eb6']], tip: 'A smooth thumb hollow, printed into the body' },
        { id: 'ridges', name: 'Scratch ridges', r: 7.6, len: 0, h: 1.8, pad: 7.4, fused: true, parts: [['ridges', 'Ridges', '#ffd166']], tip: 'Ridges for a fingernail, printed into the body' },
        { id: 'bubbles', name: 'Bubble dots', r: 7.8, len: 0, h: 2.2, pad: 7.6, fused: true, parts: [['bubbles', 'Bubble dots', '#4cc9f0']], tip: 'Seven round dots, printed into the body' },
        { id: 'loop', name: 'Key loop', r: 5.8, len: 0, h: 9.4, pad: 5, base: true, fused: true, parts: [['loop', 'Key loop', '#ffb703']], tip: 'A loop at the base, printed into the body' }
      ];
      function kindOf(id) { for (var i = 0; i < KINDS.length; i++) if (KINDS[i].id === id) return KINDS[i]; return null; }

      // ---- The finished item for a set of settings: shapes, but no meshes yet ----
      var madeKey = '', made = null;
      function design(p) {
        var item = ITEMS[Math.round(p.item)], s = p.size / 100, own = { dome: p.dome / 100 }, key;
        item.own.forEach(function (q) { own[q[0]] = p[item.id + '_' + q[0]]; });
        key = [item.id, s, p.texture, p.extras, JSON.stringify(own)].join();
        if (key === madeKey) return made;
        var m = item.make(own, p.texture / 100, p.extras / 100), i, body = [], cap = [], n = 0;
        // The size slider stretches the outline only. Heights, the well and the switch stay, so the click never changes.
        m.body.forEach(function (l, j) { if (l) body.push({ part: item.parts[j], c: j + 1, z: l.z || 0, deco: l.f.deco, f: s === 1 ? l.f : (function (f) { return function (x, y, z) { return f(x / s, y / s, z) * Math.min(s, 1); }; })(l.f) }); });
        n = m.body.length;
        m.cap.forEach(function (l, j) { if (l) cap.push({ part: item.parts[n + j], c: n + j + 1, z: l.z || 0, f: l.f }); });
        var even = item.make(own, 0, 0).body.filter(function (l) { return l && !l.f.deco; }), o = scale2(m.out, s), well = m.r + PLAY, fs = body.filter(function (l) { return !l.deco; }).map(function (l) { return l.f; });
        made = { key: key, item: item, r: m.r, well: well, body: body, cap: cap, out: o, face: p.face,
          solid: function (x, y, z) { var d = fs[0](x, y, z); for (var i = 1; i < fs.length; i++) { var q = fs[i](x, y, z); if (q < d) d = q; } return d; },
          smooth: function (x, y, z) { var d = 99; for (var i = 0; i < even.length; i++) d = Math.min(d, even[i].f(x / s, y / s, z)); return d * Math.min(s, 1); }, // the same without its texture
          hole: function (x, y, z) { return Math.max(Math.min(well - hyp(x, y), z - PLATE), Math.min(8.4 - Math.abs(x), 8.4 - Math.abs(y), z - FLOOR)); } }; // positive inside the well and the switch room
        var lo = [0, 0], hi = [0, 0]; // the outline's reach
        for (i = 0; i < 90; i++) { var a = i * TAU / 90, c = Math.cos(a), q = Math.sin(a), r = 75; while (r > 10 && o(r * c, r * q) > 0) r -= 0.5; lo[0] = Math.min(lo[0], r * c); hi[0] = Math.max(hi[0], r * c); lo[1] = Math.min(lo[1], r * q); hi[1] = Math.max(hi[1], r * q); }
        made.lo = lo; made.hi = hi; madeKey = key;
        return made;
      }

      // =======================================================================
      // Placing pieces. A placed piece is { k: kind, p: [x, y, z] on the skin, n: outward direction, turn: degrees }.
      // seat() finds where it stands, fits() says whether it may: never over the button, never through the switch, never off the edge.
      // =======================================================================
      function normalAt(f, x, y, z) { var e = 1.4, a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e), l = Math.hypot(a, b, c) || 1; return [a / l, b / l, c / l]; }
      function seat(D, q) {
        var K = kindOf(q.k), n = q.n.slice(), p = q.p, f = D.solid, l, t, o;
        if (K.base || n[2] < 0.35) { l = hyp(n[0], n[1]); if (l < 1e-3) { n = [p[0], p[1], 0]; l = hyp(p[0], p[1]) || 1; } n = [n[0] / l, n[1] / l, 0]; } else if (n[2] > 0.72) n = [0, 0, 1]; // upright, level, or along a shoulder
        o = [p[0], p[1], p[2]];
        if (n[2] === 0) o[2] = K.base ? 3 : clamp(o[2], K.r + 0.6, Math.max(K.r + 0.7, TOP - 8.6));
        function reach(a, h, from) { // where the skin is, a mm to the side and h mm above the middle
          for (var t = from, v; t > -14; t -= Math.max(Math.min(v, 4) * 0.5, 0.06)) { v = f(o[0] + n[0] * t - n[1] * a, o[1] + n[1] * t + n[0] * a, o[2] + n[2] * t + h); if (v <= 0) break; }
          return t;
        }
        t = reach(0, 0, 14);
        var up = K.peg ? 0.5 : 0, high; // a socket stands on a small collar, so its rim is whole on round and bumpy skins
        if (K.peg && n[2] === 0 && t > -13.9) { high = t; [0.5, 0.95].forEach(function (h) { [-0.6, 0, 0.6].forEach(function (a) { var z = Math.min(K.r * h, TOP - 0.6 - o[2]); high = Math.max(high, reach(a * K.r, z, t + 2.4)); }); }); t = high; } // clear of a side that leans out above it
        if (K.fused && !K.base && n[2] === 0 && t > -13.9) { // no peg to hold level: it lies flat on the skin
          o = [o[0] + n[0] * t, o[1] + n[1] * t, o[2]]; n = normalAt(D.smooth, o[0], o[1], o[2]); t = 0;
          if (n[2] < -0.7 || n[2] > 0.72) n = [n[0], n[1], 0].map(function (v) { return v / (hyp(n[0], n[1]) || 1); });
        }
        o = [o[0] + n[0] * (t + up), o[1] + n[1] * (t + up), o[2] + n[2] * (t + up)];
        var u = Math.abs(n[2]) > 0.999 ? [1, 0, 0] : [-n[1] / hyp(n[0], n[1]), n[0] / hyp(n[0], n[1]), 0], w = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
        var c = Math.cos((q.turn || 0) * TAU / 360), s = Math.sin((q.turn || 0) * TAU / 360);
        return { K: K, k: q.k, o: o, n: n, u: [u[0] * c + w[0] * s, u[1] * c + w[1] * s, u[2] * c + w[2] * s], w: [w[0] * c - u[0] * s, w[1] * c - u[1] * s, w[2] * c - u[2] * s], hit: t > -13.9 };
      }
      function local(S, x, y, z) { x -= S.o[0]; y -= S.o[1]; z -= S.o[2]; return [x * S.u[0] + y * S.u[1] + z * S.u[2], x * S.w[0] + y * S.w[1] + z * S.w[2], x * S.n[0] + y * S.n[1] + z * S.n[2]]; }
      function world(S, a, b, c) { return [S.o[0] + S.u[0] * a + S.w[0] * b + S.n[0] * c, S.o[1] + S.u[1] * a + S.w[1] * b + S.n[1] * c, S.o[2] + S.u[2] * a + S.w[2] * b + S.n[2] * c]; }
      function upright(S) { var l = hyp(S.n[0], S.n[1]), u = [-S.n[1] / l, S.n[0] / l, 0], n = S.n; return { o: S.o, n: n, u: u, w: [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]] }; } // the seat before it was turned: its w points up
      function hull(S) { // points around the space a piece moves in
        if (S.pts) return S.pts;
        var l = [], K = S.K, i, a;
        for (i = 0; i < 20; i++) { a = i * TAU / 20; var x = K.r * Math.cos(a) + (Math.cos(a) > 0 ? K.len : -K.len), y = K.r * Math.sin(a); [0.2, K.h * 0.5, K.h].forEach(function (h) { l.push(world(S, x, y, h)); }); }
        [0.2, K.h].forEach(function (h) { l.push(world(S, 0, 0, h), world(S, K.len, 0, h), world(S, -K.len, 0, h)); });
        return S.pts = l;
      }
      function root(S) { // points around the material a piece needs under it, and how far outside each may be (the collar fills in near the rim)
        if (S.sub) return S.sub;
        var l = [], K = S.K, i, a, r = K.peg ? 5.4 : K.pad * 0.8, d = K.peg ? [9, 5, 2.2] : [K.deep ? K.deep + 1.4 : 1.5];
        for (i = 0; i < 12; i++) { a = i * TAU / 12; d.forEach(function (h) { var q = world(S, r * Math.cos(a), r * Math.sin(a), -h); q.push(K.peg && h < 6 ? 3.6 : K.peg ? -0.2 : K.deep ? 0.2 : 2.6); l.push(q); }); }
        return S.sub = l;
      }
      function inHull(S, q, m) { var c = local(S, q[0], q[1], q[2]), x = Math.max(Math.abs(c[0]) - S.K.len, 0); return c[2] > -m && c[2] < S.K.h + m && hyp(x, c[1]) < S.K.r + m; }
      function inRoot(S, q, m) { var c = local(S, q[0], q[1], q[2]); return S.K.peg ? c[2] < 0 && c[2] > -8.6 - m && hyp(c[0], c[1]) < 4.8 + m : c[2] < 0 && c[2] > -(S.K.deep || 1) - m && hyp(c[0], c[1]) < S.K.r + m; }
      var WHY = { zone: 'Keep the click button clear', edge: 'Not enough room here', table: 'Too low, it would hit the table', base: 'The loop needs a side that touches the table', other: 'Another piece is in the way', miss: 'Drop it on the clicker' };
      function fits(D, S, others) { // '' when all is well, or a key of WHY
        var K = S.K, i, j, q, l;
        if (!S.hit) return K.base ? 'base' : 'miss';
        if (K.fused && !K.base && S.n[2] < 0.35 && S.o[2] + K.r > TOP - 0.6) return 'edge'; // it would wrap over the rim
        l = hull(S);
        for (i = 0; i < l.length; i++) { q = l[i]; if (q[2] > PLATE - 1 && hyp(q[0], q[1]) < D.well + 1.2) return 'zone'; if (q[2] < 0.3 && !K.base) return 'table'; }
        if (hyp(S.o[0], S.o[1]) < D.well + 1.2 + (S.n[2] > 0.5 ? K.r : 0)) return 'zone';
        if (K.base) { if (D.solid(S.o[0] - 4 * S.n[0], S.o[1] - 4 * S.n[1], 3) > -1.5) return 'base'; } else {
          l = root(S);
          for (i = 0; i < l.length; i++) { q = l[i]; if (q[2] < 0.7 || D.solid(q[0], q[1], q[2]) > q[3] || D.hole(q[0], q[1], q[2]) > -0.6) return 'edge'; }
        }
        for (j = 0; j < others.length; j++) {
          var O = others[j];
          if (hull(S).some(function (q) { return inHull(O, q, 0.7); }) || hull(O).some(function (q) { return inHull(S, q, 0.7); }) || root(S).some(function (q) { return inRoot(O, q, 1); }) || root(O).some(function (q) { return inRoot(S, q, 1); })) return 'other';
        }
        return '';
      }
      // The seats of all placed pieces in order. A piece that no longer fits (after a size change, say) is left out and named in `bad`.
      function settle(D, pieces) {
        var good = [], bad = [];
        (pieces || []).forEach(function (q, i) { var S = seat(D, q), w = fits(D, S, good); S.i = i; S.id = q.id === undefined ? i : q.id; if (w) bad.push([i, w]); else good.push(S); });
        return { good: good, bad: bad };
      }

      // =======================================================================
      // Meshes
      // =======================================================================
      var KEEP = new Map();
      function keep(key, fn) { var v = KEEP.get(key); if (v !== undefined) { KEEP.delete(key); KEEP.set(key, v); return v; } v = fn(); KEEP.set(key, v); if (KEEP.size > 160) KEEP.delete(KEEP.keys().next().value); return v; }
      function b64(s, T) { var t = atob(s), a = new Uint8Array(t.length); for (var i = 0; i < t.length; i++) a[i] = t.charCodeAt(i); return new T(a.buffer); }
      function baked(name) { return keep('cad ' + name, function () { var p = b64(BAKED[name][0], Int16Array), q = b64(BAKED[name][1], Uint16Array), t = new Float32Array(q.length * 3); for (var i = 0; i < q.length; i++) for (var c = 0; c < 3; c++) t[i * 3 + c] = p[q[i] * 3 + c] * 0.005; return t; }); }
      function toPage(t) { var o = new Float32Array(t.length); for (var i = 0; i < t.length; i += 3) { o[i] = t[i]; o[i + 1] = t[i + 2]; o[i + 2] = -t[i + 1]; } return o; } // printer axes to page axes (y up)
      function stand(S, t, change) { // a CAD part moved to its seat; `change` first moves it inside the piece
        var o = new Float32Array(t.length);
        for (var i = 0; i < t.length; i += 3) { var q = change ? change(t[i], t[i + 1], t[i + 2]) : [t[i], t[i + 1], t[i + 2]], w = world(S, q[0], q[1], q[2]); o[i] = w[0]; o[i + 1] = w[2]; o[i + 2] = -w[1]; }
        return o;
      }
      var INSIDE = { roller_wheel: function (x, y, z) { return [z - 3, y, 11.7 - x]; }, nut: function (x, y, z) { return [x, y, z + 5.7]; } };
      function pegFit(t, by) { if (!by) return t; var o = new Float32Array(t); for (var i = 0; i < o.length; i += 3) { var r = hyp(o[i], o[i + 1]); if (o[i + 2] < -4.3 && r > 2.9) { o[i] *= (r + by) / r; o[i + 1] *= (r + by) / r; } } return o; }
      function sample(f, lo, hi, cell, reach, cuts, low) {
        var g = new Grid(lo, hi, cell); g.sample(f); if (reach) g.prop(reach);
        if (low > 3) cuts = cuts.concat([function (x, y, z) { return low - 3 - z; }]); // an upper layer needs no roots down to the bed
        g.trim(cuts); g.close(); return g.mesh();
      }
      function fused(D, S, cell) { // a piece that is one with the body: drawn on its skin, in its own colour
        var K = S.K, id = K.id, f = D.smooth, rise = f(S.o[0], S.o[1], S.o[2]), R = K.base ? 12 : K.pad + 3, W = D.well;
        function rows(v, step) { return Math.abs(((v / step + 50.5) % 1) - 0.5) * step; }
        function shape(x, y, z) {
          var a = x - S.o[0], b = y - S.o[1], c = z - S.o[2], u = a * S.u[0] + b * S.u[1] + c * S.u[2], v = a * S.w[0] + b * S.w[1] + c * S.w[2], n = a * S.n[0] + b * S.n[1] + c * S.n[2], q = hyp(u, v), d, e;
          if (K.base) { e = a * S.n[1] - b * S.n[0]; return Math.max(Math.min(hyp(e, n - 3.6) - 5.8, Math.max(Math.abs(e) - 5.8, n - 3.6, -5 - n)), 2.7 - hyp(e, n - 3.6), z - 4.4, -z); }
          if (q > R || n > 5 || n < -6) return 1;
          d = f(x, y, z) - rise;
          if (id === 'dimple') return hyp(Math.max(Math.abs(q - 8.3) - 0.5, 0), Math.max(Math.abs(d + 0.4) - 0.8, 0)) - 0.4;
          e = Math.max(q - K.pad, d - 0.5, -1.2 - d);
          if (id === 'ridges') return Math.min(e, Math.max(q - K.pad + 0.5, rows(u, 2.9) - 0.75 + 0.3 * Math.max(d - 0.6, 0), d - 1.6, -1.2 - d));
          var k = hyp(u, v) - 1.95; for (var g = 0; g < 6; g++) k = Math.min(k, hyp(u - 5 * Math.cos(g * TAU / 6), v - 5 * Math.sin(g * TAU / 6)) - 1.95);
          return Math.min(e, Math.max(k, hyp(k + 1.95, Math.max(d - 0.4, 0) * 1.2) - 1.95, -1.2 - d));
        }
        return toPage(sample(shape, [S.o[0] - R, S.o[1] - R, K.base ? 0 : Math.max(0, S.o[2] - R)], [S.o[0] + R, S.o[1] + R, K.base ? 6 : S.o[2] + R], cell, 0.9, [function (x, y, z) { return Math.min(W + 0.4 - hyp(x, y), z - PLATE + 0.1); }], 0));
      }
      function build(p, draft) {
        var D = design(p), cell = draft ? 0.95 : 0.45, skin = D.item.skins[Math.round(p.skin)] || D.item.skins[0], out = [], set = settle(D, p.pieces), feet = [set.good.map(function (S) { return S.k + S.o.map(r2) + S.n.map(r2) + S.u.map(r2); }).join('|'), cell, D.key].join('/');
        function r2(v) { return Math.round(v * 50); }
        // Which layer carries each piece's collar: the one that forms the skin there.
        set.good.forEach(function (S) { var b = 99, x = S.o[0] - S.n[0], y = S.o[1] - S.n[1], z = S.o[2] - S.n[2]; D.body.forEach(function (l, i) { if (l.deco) return; var v = l.f(x, y, z); if (v < b) { b = v; S.host = i; } }); });
        var lo = [D.lo[0] - 3, D.lo[1] - 3, 0], hi = [D.hi[0] + 3, D.hi[1] + 3, TOP + 3];
        set.good.forEach(function (S) { for (var c = 0; c < 2; c++) { var e = S.K.base ? 13 : 9; lo[c] = Math.min(lo[c], S.o[c] - (S.K.peg || S.K.base ? e : 0)); hi[c] = Math.max(hi[c], S.o[c] + (S.K.peg || S.K.base ? e : 0)); } });
        var W = D.well, cuts = [ // positive where the body may not be
          function (x, y, z) { return Math.min(W - hyp(x, y), z - PLATE + 0.1); },
          function (x, y, z) { return Math.min(8.4 - Math.abs(x), 8.4 - Math.abs(y), z - FLOOR); }
        ];
        var bald = []; // where toppings make way for a piece
        set.good.forEach(function (S) {
          var K = S.K;
          function at(g) { return function (x, y, z) { var a = x - S.o[0], b = y - S.o[1], c = z - S.o[2]; if (a * a + b * b + c * c > 900) return -9; return g(a * S.u[0] + b * S.u[1] + c * S.u[2], a * S.w[0] + b * S.w[1] + c * S.w[2], a * S.n[0] + b * S.n[1] + c * S.n[2]); }; }
          if (K.peg) cuts.push(at(function (a, b, c) { var x = Math.max(Math.abs(a) - K.len, 0); return Math.max(Math.min(K.r + 0.9 - hyp(x, b), c, K.h + 2 - c), Math.min(4.3 - hyp(a, b), c + 8.05, 3 - c)); }));
          if (K.peg && S.n[2] < 0.9) { var E = upright(S); cuts.push(function (x, y, z) { var c = local(E, x, y, z); return Math.min(3.9 - (Math.abs(c[0]) + c[1]) * 0.7071, c[1], 5.3 - c[1], c[2] + 8.05, -4.3 - c[2]); }); } // a peaked roof over a socket that lies on its side
          if (K.id === 'dimple') cuts.push(at(function (a, b, c) { return 13 - Math.sqrt(a * a + b * b + (c - 10.4) * (c - 10.4)); }));
          if (K.fused && !K.base) { var rise = D.smooth(S.o[0], S.o[1], S.o[2]); cuts.push(function (x, y, z) { var c = local(S, x, y, z); return Math.min(K.pad + 0.3 - hyp(c[0], c[1]), 4 - c[2], c[2] + 3, c[2] < -3 ? -9 : D.smooth(x, y, z) - rise - 0.25); }); }
          bald.push(at(function (a, b, c) { return Math.min(K.pad + 1.4 - hyp(Math.max(Math.abs(a) - K.len, 0), b), 4 - c, c + 4); }));
        });
        D.body.forEach(function (l, i) {
          var adds = set.good.filter(function (S) { return S.host === i && S.K.peg; });
          var tris = keep('body ' + i + ' ' + feet, function () {
            var f = l.f;
            var F = !adds.length ? f : function (x, y, z) {
              var d = f(x, y, z);
              for (var j = 0; j < adds.length; j++) {
                var S = adds[j], K = S.K, a = x - S.o[0], b = y - S.o[1], c = z - S.o[2];
                if (a * a + b * b + c * c > 420) continue;
                var u = a * S.u[0] + b * S.u[1] + c * S.u[2], v = a * S.w[0] + b * S.w[1] + c * S.w[2], n = a * S.n[0] + b * S.n[1] + c * S.n[2], q;
                q = hyp(Math.max(Math.abs(u) - K.len, 0), v) - K.pad - 1; d = Math.min(smin(d, Math.max(q, n, -7 - n), 1.2), Math.max(q, n, -4 - n));
              }
              return d;
            };
            return toPage(sample(F, [lo[0], lo[1], 0], hi, cell, 0.9, l.deco ? cuts.concat(bald) : cuts, adds.length ? 0 : l.z));
          });
          if (tris.length) out.push({ name: 'body' + (i + 1), bone: 'body', color: skin[l.c], label: l.part, tris: tris });
        });
        // The switch seat has the colour of the lowest layer: it is one solid with it.
        out.push({ name: 'seat', bone: 'body', color: skin[1], label: 'Switch seat', tris: keep('seat', function () { return stand({ o: [0, 0, PLATE], u: [1, 0, 0], w: [0, 1, 0], n: [0, 0, 1] }, baked('switch_seat')); }) });
        // The cap
        var top = 0, foot = { o: [0, 0, CAPZ], u: [1, 0, 0], w: [0, 1, 0], n: [0, 0, 1] }, ck = 'cap ' + D.key + cell + ' ' + p.face;
        var capSolid = function (x, y, z) { var d = 99; for (var i = 0; i < D.cap.length; i++) d = Math.min(d, D.cap[i].f(x, y, z)); return d; };
        var cc = draft ? 0.6 : 0.4, clo = [-D.r - 1, -D.r - 1, 0], chi = [D.r + 1, D.r + 1, 24];
        function lift(t) { for (var i = 1; i < t.length; i += 3) t[i] += CAPZ; return t; }
        D.cap.forEach(function (l, i) {
          var tris = keep(ck + i, function () { return lift(toPage(sample(l.f, clo, chi, cc, 0.9, [function (x, y, z) { return -hollow(x, y, z); }], 0))); });
          if (tris.length) out.push({ name: 'cap' + (i + 1), bone: 'cap', color: skin[l.c], label: l.part, tris: tris });
        });
        if (p.face) out.push({ name: 'face', bone: 'cap', color: '#2b2233', label: 'Face', tris: keep(ck + 'face', function () { return lift(toPage(sample(onSkin(capSolid, face2(Math.round(p.face), Math.min(D.r, 13.5)), 0.7, 0.9), clo, chi, draft ? 0.5 : 0.32, 0, [function (x, y, z) { return -hollow(x, y, z); }], 0))); }) });
        out.push({ name: 'socket', bone: 'cap', color: skin[D.cap[0].c], label: 'Stem socket', tris: keep('socket ' + p.stem, function () { return stand(foot, baked(['stem_snug', 'stem_socket', 'stem_loose'][Math.round(p.stem)])); }) });
        set.good.forEach(function (S) { // sockets and pieces
          var at = S.o.concat(S.n, S.u).map(r2).join(), c = p.pieces[S.i].c || [];
          if (S.K.fused) { out.push({ name: 'fidget' + S.id, bone: 'body', color: c[0] || S.K.parts[0][2], label: S.K.parts[0][1], tris: keep(S.k + ' ' + at + D.key + cell, function () { return fused(D, S, draft ? 0.6 : 0.38); }) }); return; }
          out.push({ name: 'hole' + S.id, bone: 'body', color: skin[D.body[S.host].c], label: S.K.name + ' socket', tris: keep('sleeve ' + at, function () { return Math.abs(S.n[2]) < 0.9 ? stand(upright(S), baked('sleeve_side')) : stand(S, baked('sleeve')); }) });
          S.K.parts.forEach(function (q, j) { out.push({ name: 'fidget' + S.id + (j ? 'b' : ''), bone: 'f' + S.id + (j ? 'b' : ''), color: c[j] || q[2], label: q[1], tris: keep(q[0] + ' ' + p.peg + ' ' + at, function () { return stand(S, pegFit(baked(q[0]), j ? 0 : p.peg), INSIDE[q[0]]); }) }); });
        });
        return { L: { bad: set.bad, seats: set.good.map(function (S) { return { id: S.id, i: S.i, k: S.k, o: S.o, n: S.n, u: S.u, w: S.w }; }), r: D.r, well: D.well, labels: out.reduce(function (m, e) { m[e.name] = e.label; return m; }, {}) }, entries: out };
      }
