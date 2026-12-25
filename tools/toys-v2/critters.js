      // =======================================================================
      // Toys v2 critters (source: tools/toys-v2/critters.js): the toy box colours and fourteen big-eyed heads shared by the toys.
      // critter(kind, R) returns [{ name, color, tris }], R mm in radius, middle at the origin, looking along +z. Every part is rooted deep inside
      // the head, so the filling under an overhang (sculpt's prop) always ends inside the head and never hangs in the air.
      // =======================================================================
      [['Cream', '#fbf1dd'], ['Ink', '#2f3340'], ['Cocoa', '#8a5a3c'], ['Caramel', '#d29a5b'], ['Gold', '#f5b82e'], ['Silver', '#c6ced9'], ['Copper', '#cc7a4c'], ['Cloud grey', '#98a1b1'],
        ['Cherry', '#e5484d'], ['Tangerine', '#ff8a3d'], ['Lemon', '#ffd84d'], ['Lime', '#92c83e'], ['Leaf', '#3f9b5b'], ['Mint', '#8fe0c0'], ['Lagoon', '#1fa7b0'], ['Sky', '#7cc8f7'],
        ['Blueberry', '#3f6fe0'], ['Night', '#2c3a73'], ['Grape', '#8b5cf6'], ['Lilac', '#c9b0fb'], ['Bubblegum', '#ff8fb8'], ['Berry', '#a02c5a'], ['Sand', '#ecd3a0'], ['Snow', '#ffffff']].forEach(function (c, i) { COLORS[i] = c; });
      var CRITTERS = ['Duck', 'Bear', 'Cat', 'Bunny', 'Frog', 'Penguin', 'Fox', 'Panda', 'Dino', 'Unicorn', 'Robot', 'Pig', 'Owl', 'Monster'];
      //              skin, belly or snout, accent
      var CRITTER_OWN = [[C.sunny, C.ivory, C.ember], [C.oak, C.ivory, C.walnut], [C.grey, C.snow, C.rose], [C.snow, C.rose, C.sky], [C.moss, C.sunny, C.red], [C.midnight, C.snow, C.ember], [C.ember, C.snow, C.onyx], [C.snow, C.snow, C.onyx], [C.mint, C.ivory, C.violet], [C.snow, C.lilac, C.gold], [C.sky, C.midnight, C.gold], [C.rose, C.rose, C.red], [C.walnut, C.sand, C.gold], [C.violet, C.sunny, C.teal]];
      function rounded3(w, h, d, e) { return function (x, y, z) { var a = Math.abs(x) - w + e, b = Math.abs(y) - h + e, c = Math.abs(z) - d + e; return Math.min(Math.max(a, b, c), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(c, 0)) - e; }; }
      function cone3(a, b, ra, rb) { return cap(a, b, ra, rb); }
      function where(f, g) { return function (x, y, z) { var d = f(x, y, z); return d > 1 ? d : Math.max(d, g(x, y, z)); }; } // f only where g is negative
      function critterParts(kind, own) { // [name, colour, distance function, middle, half size] in units of the head's radius
        var S = own[0], B = own[1], A = own[2], l = [], base = ell([0, 0, 0], [1, 0.93, 0.95]);
        function add(n, c, f, m, h) { l.push([n, c, f, m, h]); }
        function skin(f, h) { add('head', S, f, [0, 0, 0], h || [1.12, 1.05, 1.1]); }
        function eyes(f, x, y, r, tilt) {
          var z = facing(f, x, y), e = twin(put(ell([0, 0, 0], [r * 0.82, r, r * 0.62]), [x, y, z - r * 0.18], 0, 1, 0, -(tilt || 14)));
          add('eyes', C.onyx, e, [0, y, z - r * 0.2], [x + r * 1.2, r * 1.2, r]);
          var g = function (X, Y, Z) { return Math.min(ball([x - r * 0.26, y + r * 0.36, z + r * 0.28], r * 0.36)(X, Y, Z), ball([-x - r * 0.26, y + r * 0.36, z + r * 0.28], r * 0.36)(X, Y, Z)); };
          add('glints', C.snow, g, [0, y + r * 0.3, z + r * 0.2], [x + r, r * 0.6, r * 0.7]);
        }
        function cheeks(f, x, y, r) { var c = grow(f, 0.03); add('cheeks', C.rose, where(c, function (X, Y, Z) { return Z < 0 ? 1 : Math.hypot(Math.abs(X) - x, Y - y) - r; }), [0, y, 0.5], [x + r * 1.1, r * 1.1, 0.62]); }
        var f, m, z;
        if (kind === 0) {
          f = any([base, path([[0, 0.7, 0], [0, 1.1, -0.1, 0.1], [0, 1.26, -0.32, 0.07]].map(function (q) { return [q[0], q[1], q[2], q[3] || 0.2]; }))], 0.12); skin(f, [1.1, 1.45, 1.05]); eyes(base, 0.4, 0.18, 0.2); cheeks(base, 0.62, -0.14, 0.17);
          add('beak', A, any([put(ell([0, 0, 0], [0.42, 0.13, 0.62]), [0, -0.14, 0.86], 0, 1, -10), put(ell([0, 0, 0], [0.34, 0.1, 0.5]), [0, -0.27, 0.78], 0, 1, 8), ball([0, -0.2, 0.3], 0.3)], 0.06), [0, -0.2, 0.75], [0.5, 0.45, 0.85]);
        } else if (kind === 1 || kind === 7) {
          skin(base); m = ell([0, -0.26, 0.72], [0.42, 0.32, 0.36]);
          add('ears', A, twin(any([ell([0.7, 0.72, -0.05], [0.33, 0.33, 0.22]), ball([0.45, 0.45, -0.05], 0.3)], 0.1)), [0, 0.62, -0.05], [1.15, 0.55, 0.42]);
          if (kind === 1) add('inner_ears', B, twin(ell([0.72, 0.72, 0.1], [0.19, 0.19, 0.12])), [0, 0.72, 0.1], [1, 0.25, 0.2]);
          else add('patches', A, where(grow(base, 0.035), function (x, y, zz) { return zz < 0 ? 1 : put(ell([0, 0, 0], [0.27, 0.34, 9]), [0.42, 0.12, 0], -24)(Math.abs(x), y, 0); }), [0, 0.12, 0.5], [0.85, 0.5, 0.6]);
          eyes(base, 0.4, 0.16, 0.18); add('muzzle', kind === 1 ? B : C.ivory, m, [0, -0.26, 0.72], [0.5, 0.4, 0.45]); add('nose', C.onyx, ell([0, -0.12, 1.02], [0.15, 0.11, 0.12]), [0, -0.12, 1.02], [0.2, 0.17, 0.2]); if (kind === 1) cheeks(base, 0.68, -0.14, 0.16);
        } else if (kind === 2 || kind === 6) {
          skin(base); var e2 = path([[0.55, 0.45, 0, 0.42], [0.72, 1.18, -0.06, 0.07]]);
          add('ears', S, twin(e2), [0, 0.7, 0], [1.05, 0.72, 0.5]); add('inner_ears', kind === 2 ? A : C.onyx, kind === 2 ? twin(path([[0.58, 0.52, 0.28, 0.2], [0.69, 0.95, 0.12, 0.05]])) : where(grow(twin(e2), 0.035), function (x, y) { return 0.95 - y; }), [0, 0.8, 0.1], [1, 0.55, 0.5]);
          eyes(base, 0.4, 0.12, 0.2);
          if (kind === 2) { add('muzzle', B, any([ell([0.15, -0.26, 0.84], [0.2, 0.16, 0.18]), ell([-0.15, -0.26, 0.84], [0.2, 0.16, 0.18])]), [0, -0.26, 0.84], [0.42, 0.24, 0.26]); add('nose', A, ell([0, -0.13, 1], [0.1, 0.075, 0.09]), [0, -0.13, 1], [0.15, 0.13, 0.15]); add('stripes', C.onyx, where(grow(base, 0.035), function (x, y, zz) { return zz < 0 ? 1 : Math.min(rod2([0, 0.5], [0, 0.88], 0.05, 0.075)(x, y), rod2([0.24, 0.56], [0.22, 0.86], 0.04, 0.065)(Math.abs(x), y)); }), [0, 0.7, 0.35], [0.4, 0.35, 0.5]); cheeks(base, 0.68, -0.12, 0.14); }
          else { add('muzzle', B, any([where(grow(base, 0.035), function (x, y, zz) { return zz < 0 ? 1 : at2(ell2([0, 0], [0.42, 0.3]), 0.45, -0.38, 20)(Math.abs(x), y); }), cap([0, -0.24, 0.6], [0, -0.2, 1.12], 0.32, 0.13)], 0.05), [0, -0.3, 0.6], [1, 0.5, 0.75]); add('nose', C.onyx, ball([0, -0.13, 1.22], 0.12), [0, -0.13, 1.22], [0.18, 0.18, 0.18]); }
        } else if (kind === 3) {
          skin(base); var e3 = function (w, d, zz) { return twin(put(ell([0, 0, 0], [w, 0.82, d]), [0.42, 1.32, zz], 10)); };
          add('ears', S, any([e3(0.24, 0.17, -0.1), twin(cap([0.3, 0.5, -0.1], [0.4, 0.95, -0.1], 0.24, 0.2))], 0.08), [0, 1.25, -0.1], [0.95, 1.1, 0.4]);
          add('inner_ears', B, twin(put(ell([0, 0, 0], [0.13, 0.6, 0.14]), [0.42, 1.34, 0], 10)), [0, 1.34, 0], [0.8, 0.7, 0.2]);
          eyes(base, 0.42, 0.14, 0.2); cheeks(base, 0.62, -0.2, 0.17); add('nose', A === C.sky ? C.rose : A, ell([0, -0.1, 0.94], [0.11, 0.08, 0.1]), [0, -0.1, 0.94], [0.16, 0.13, 0.16]); add('teeth', C.snow, slab(function (x, y) { return box2(0.13, 0.12, 0.03)(x, y + 0.4); }, 0.9, 0.03), [0, -0.4, 0.6], [0.2, 0.2, 0.38]);
        } else if (kind === 4) {
          f = any([ell([0, -0.08, 0], [1.08, 0.8, 0.95]), twin(ball([0.5, 0.52, 0.18], 0.36))], 0.14); skin(f, [1.2, 1.05, 1.1]); eyes(any([twin(ball([0.5, 0.56, 0.2], 0.36))]), 0.5, 0.6, 0.22); cheeks(f, 0.72, -0.14, 0.15);
          add('mouth', A, where(grow(f, 0.03), function (x, y, zz) { return zz < 0 ? 1 : Math.abs(y + 0.3 - 0.32 * x * x) - 0.05 + Math.max(0, Math.abs(x) - 0.55); }), [0, -0.22, 0.5], [0.7, 0.25, 0.65]);
        } else if (kind === 5) {
          skin(base); add('face', B, where(grow(base, 0.035), function (x, y, zz) { return zz < 0 ? 1 : Math.min(at2(ell2([0, 0], [0.42, 0.46]), 0.33, 0.08)(Math.abs(x), y), ell2([0, -0.36], [0.62, 0.42])(x, y)); }), [0, -0.1, 0.5], [0.85, 0.75, 0.62]);
          eyes(base, 0.36, 0.14, 0.17); cheeks(grow(base, 0.03), 0.52, -0.2, 0.13); add('beak', A, any([put(ell([0, 0, 0], [0.24, 0.14, 0.44]), [0, -0.12, 0.92], 0, 1, 6), ball([0, -0.12, 0.5], 0.24)], 0.06), [0, -0.12, 0.85], [0.35, 0.35, 0.65]);
        } else if (kind === 8) {
          f = any([base, ell([0, -0.22, 0.62], [0.66, 0.46, 0.62])], 0.25); skin(f, [1.12, 1.05, 1.4]); eyes(f, 0.52, 0.3, 0.19, 24); cheeks(f, 0.68, -0.08, 0.14);
          add('spikes', A, slab(function (zz, y) { return Math.min(poly2([[0.55, 0.5], [0.2, 1.24], [-0.1, 0.5]])(zz, y), poly2([[0.1, 0.4], [-0.42, 1.12], [-0.6, 0.3]])(zz, y), poly2([[-0.4, 0.3], [-1.06, 0.72], [-0.75, -0.1]])(zz, y)); }, 0.13, 0.05), [0, 0.5, -0.2], [0.2, 0.85, 0.95]);
          var sp = l[l.length - 1][2]; l[l.length - 1][2] = function (x, y, zz) { return sp(zz, y, x); };
          add('nostrils', C.onyx, twin(ball([0.16, -0.06, 1.16], 0.06)), [0, -0.06, 1.16], [0.3, 0.12, 0.12]);
        } else if (kind === 9) {
          f = any([base, ell([0, -0.3, 0.6], [0.52, 0.42, 0.52])], 0.2); skin(f, [1.12, 1.05, 1.25]); eyes(f, 0.48, 0.18, 0.19, 20); cheeks(f, 0.64, -0.12, 0.14);
          add('ears', S, twin(path([[0.5, 0.6, -0.05, 0.24], [0.62, 1.12, -0.05, 0.05]])), [0, 0.8, 0], [0.95, 0.5, 0.35]);
          add('horn', A, function (x, y, zz) { var t = clamp((y - 0.6) / 1.05, 0, 1), a = Math.atan2(zz - 0.34, x); return (Math.hypot(x, zz - 0.34) - lerp(0.22, 0.035, t) * (1 + 0.1 * Math.sin(a * 2 + t * 26))) * 0.8 + Math.max(0, y - 1.66, 0.4 - y); }, [0, 1.02, 0.34], [0.34, 0.75, 0.34]);
          add('mane', B, any([ell([0, 0.86, 0.02], [0.3, 0.28, 0.4]), ell([0.12, 0.72, -0.5], [0.32, 0.34, 0.34]), ell([-0.1, 0.35, -0.85], [0.32, 0.36, 0.3]), ell([0.08, -0.12, -0.96], [0.3, 0.36, 0.26]), ell([-0.22, 0.62, 0.5], [0.26, 0.24, 0.26])], 0.08), [0, 0.35, -0.3], [0.6, 1, 1.15]);
          add('nostrils', B, twin(ball([0.15, -0.26, 1.08], 0.055)), [0, -0.26, 1.08], [0.28, 0.12, 0.12]);
        } else if (kind === 10) {
          f = rounded3(0.98, 0.84, 0.86, 0.3); skin(f, [1.1, 0.95, 1]); add('face', B, slab(at2(box2(0.72, 0.5, 0.2), 0, 0.04), 0.91, 0.06), [0, 0.04, 0.5], [0.8, 0.6, 0.5]);
          add('eyes', C.sunny, any([twin(put(ell([0, 0, 0], [0.15, 0.2, 0.1]), [0.32, 0.12, 0.9])), slab(function (x, y) { return Math.max(Math.abs(Math.hypot(x, y - 0.02) - 0.26) - 0.045, y + 0.12); }, 0.98, 0.03)]), [0, 0.02, 0.75], [0.6, 0.42, 0.32]);
          add('antenna', A, any([cap([0, 0.5, 0], [0, 1.2, 0], 0.09), ball([0, 1.28, 0], 0.2), twin(cap([0.7, 0, 0], [1.08, 0, 0], 0.26))]), [0, 0.6, 0], [1.4, 0.95, 0.4]);
        } else if (kind === 11) {
          skin(base); add('ears', S, twin(any([path([[0.55, 0.62, 0.1, 0.27], [0.8, 0.98, 0.2, 0.12], [0.86, 0.86, 0.42, 0.06]])], 0.05)), [0, 0.75, 0.2], [1.1, 0.55, 0.5]); eyes(base, 0.44, 0.18, 0.18); cheeks(base, 0.7, -0.14, 0.15);
          add('snout', A === C.red ? C.wine : A, twin(ell([0.12, -0.14, 1.17], [0.06, 0.1, 0.06])), [0, -0.14, 1.17], [0.24, 0.16, 0.12]); add('snout_disc', B, any([put(slab(ell2([0, 0], [0.34, 0.26]), 0.22, 0.08), [0, -0.14, 0.96]), ball([0, -0.14, 0.7], 0.25)], 0.05), [0, -0.14, 0.85], [0.42, 0.35, 0.42]);
        } else if (kind === 12) {
          skin(base); add('ears', S, twin(path([[0.5, 0.55, 0.1, 0.32], [0.86, 1.12, 0.05, 0.05]])), [0, 0.75, 0.05], [1.1, 0.6, 0.5]);
          add('face', B, where(grow(base, 0.05), function (x, y, zz) { return zz < 0 ? 1 : Math.hypot(Math.abs(x) - 0.38, y - 0.1) - 0.42; }), [0, 0.1, 0.5], [0.95, 0.55, 0.65]); eyes(grow(base, 0.04), 0.37, 0.12, 0.24, 10); add('beak', A, any([cap([0, -0.12, 0.7], [0, -0.28, 1.1], 0.2, 0.05)]), [0, -0.2, 0.9], [0.28, 0.32, 0.5]);
        } else {
          skin(base); z = facing(base, 0, 0.16); add('white', C.snow, ell([0, 0.16, z - 0.18], [0.46, 0.46, 0.3]), [0, 0.16, z - 0.15], [0.55, 0.55, 0.45]); add('eyes', C.onyx, ell([0, 0.16, z + 0.03], [0.24, 0.24, 0.15]), [0, 0.16, z], [0.3, 0.3, 0.25]); add('glints', C.snow, ball([-0.08, 0.26, z + 0.13], 0.09), [-0.08, 0.26, z + 0.13], [0.13, 0.13, 0.13]);
          add('horns', B, twin(path([[0.5, 0.62, 0, 0.24], [0.8, 0.98, 0, 0.16], [0.78, 1.32, 0, 0.05]])), [0, 0.9, 0], [1.1, 0.6, 0.35]);
          add('mouth', C.wine, where(grow(base, 0.03), function (x, y, zz) { return zz < 0 ? 1 : Math.max(Math.hypot(x, y + 0.3) - 0.42, y + 0.42); }), [0, -0.55, 0.45], [0.55, 0.3, 0.6]); add('teeth', C.snow, where(grow(base, 0.06), function (x, y, zz) { return zz < 0 ? 1 : twin(function (X, Y) { return poly2([[0.1, -0.41], [0.28, -0.41], [0.19, -0.58]])(X, Y); })(x, y); }), [0, -0.5, 0.45], [0.4, 0.18, 0.6]);
        }
        return l;
      }
      function critter(kind, R, o) { // o: { own: colours, cell }
        o = o || {};
        var own = o.own || CRITTER_OWN[kind], c = (o.cell || clamp(R * 0.045, 0.32, 0.7)) / R;
        return critterParts(kind, own).map(function (q) {
          return { name: q[0], color: hex(q[1]), tris: keep(['critter', kind, q[0], R.toFixed(2), c.toFixed(4)].join(), function () { return shift(sculpt(q[2], [0, 1, 2].map(function (i) { return q[3][i] - q[4][i]; }), [0, 1, 2].map(function (i) { return q[3][i] + q[4][i]; }), /eyes|glints|nostrils|nose/.test(q[0]) ? c * 0.7 : c), [0, 0, 0], 0, 0, 0, R); }) };
        });
      }
      // Hats for a head of radius R, standing on its crown. The brim or band is rooted in the head.
      var HATS = ['None', 'Party hat', 'Crown', 'Beanie', 'Top hat', 'Wizard hat', 'Cap', 'Flowers', 'Propeller'];
      var HAT_OWN = [[C.red, C.sunny], [C.rose, C.sunny], [C.gold, C.red], [C.red, C.snow], [C.onyx, C.red], [C.violet, C.gold], [C.blue, C.snow], [C.rose, C.sunny], [C.red, C.sky]];
      function hat(kind, R, own) {
        if (!kind) return [];
        own = own || HAT_OWN[kind]; var l = [], y = 0.62;
        function add(n, c, f, m, h) { l.push({ name: n, color: hex(c), tris: keep(['hat', kind, n, R.toFixed(2)].join(), function () { var u = clamp(0.04, 0.32 / R, 0.7 / R); return shift(sculpt(f, [0, 1, 2].map(function (i) { return m[i] - h[i]; }), [0, 1, 2].map(function (i) { return m[i] + h[i]; }), u), [0, 0, 0], 0, 0, 0, R); }) }); }
        function tube(r0, r1, a, b) { return function (x, Y, z) { var t = clamp((Y - a) / (b - a), 0, 1), r = Math.hypot(x, z); return Math.max((r - lerp(r0, r1, t)) * 0.92, a - Y, Y - b); }; }
        if (kind === 1) { add('hat', own[0], tube(0.52, 0.03, y, 1.95), [0, 1.3, 0], [0.6, 0.72, 0.6]); add('hat_trim', own[1], any([ball([0, 1.92, 0], 0.17)].concat([0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { var h = [1.02, 1.3, 1.55][i % 3], r = lerp(0.52, 0.03, (h - y) / (1.95 - y)), a = i * 2.4; return ball([r * Math.cos(a), h, r * Math.sin(a)], 0.09); }))), [0, 1.45, 0], [0.62, 0.7, 0.62]); }
        else if (kind === 2) { add('hat', own[0], function (x, Y, z) { var r = Math.hypot(x, z), a = Math.atan2(z, x), top = 1.14 + 0.32 * Math.abs(((a / TAU * 6) % 1 + 1) % 1 - 0.5) * 2; return Math.max(Math.abs(r - 0.6 - 0.1 * (Y - 0.8)) - 0.1, 0.4 - Y, (Y - top) * 0.6); }, [0, 0.95, 0], [0.85, 0.62, 0.85]); add('hat_trim', own[1], any([0, 1, 2, 3, 4, 5].map(function (i) { var a = (i + 0.5) / 6 * TAU; return ball([0.7 * Math.cos(a), 0.98, 0.7 * Math.sin(a)], 0.09); })), [0, 0.98, 0], [0.85, 0.12, 0.85]); }
        else if (kind === 3) { add('hat', own[0], both(ell([0, 0.55, -0.02], [0.96, 0.84, 0.94]), function (x, Y) { return 0.58 - Y; }), [0, 1, 0], [1.05, 0.5, 1.05]); add('hat_trim', own[1], any([function (x, Y, z) { return Math.hypot(Math.hypot(x, z) - 0.84, Y - 0.66) - 0.14 - 0.02 * Math.cos(Math.atan2(z, x) * 22); }, ball([0, 1.5, 0], 0.24)]), [0, 1.1, 0], [1.05, 0.68, 1.05]); }
        else if (kind === 4) { add('hat', own[0], any([tube(0.86, 0.86, 0.72, 0.86), tube(0.52, 0.58, 0.5, 1.62)]), [0, 1.1, 0], [0.95, 0.62, 0.95]); add('hat_trim', own[1], tube(0.575, 0.585, 0.8, 1.04), [0, 0.92, 0], [0.7, 0.16, 0.7]); }
        else if (kind === 5) { add('hat', own[0], any([tube(0.92, 0.88, 0.7, 0.82), function (x, Y, z) { var t = clamp((Y - 0.6) / 1.5, 0, 1); return Math.max((Math.hypot(x + 0.22 * t * t, z) - lerp(0.58, 0.04, Math.pow(t, 0.85))) * 0.8, 0.5 - Y, Y - 2.1); }], 0.08), [0, 1.3, 0], [1, 0.85, 1]); add('hat_trim', own[1], any([tube(0.6, 0.53, 0.8, 0.98), put(slab(star2(5, 0.2, 0.09), 0.1, 0.02), [-0.03, 1.32, 0.33], 0), put(slab(star2(5, 0.13, 0.06), 0.1, 0.02), [0.2, 1.12, 0.38], 0, 1, 0, -28)]), [0, 1.15, 0.05], [0.7, 0.5, 0.65]); }
        else if (kind === 6) { add('hat', own[0], both(ell([0, 0.52, -0.02], [0.96, 0.78, 0.94]), function (x, Y) { return 0.58 - Y; }), [0, 0.95, 0], [1.05, 0.45, 1.05]); add('hat_trim', own[1], any([both(ell([0, 0.62, 0.75], [0.62, 0.1, 0.72]), function (x, Y, z) { return 0.2 - z; }), ball([0, 1.3, 0], 0.1)]), [0, 0.85, 0.75], [0.7, 0.55, 0.8]); }
        else if (kind === 7) { add('hat', own[0], any([0, 1, 2, 3, 4, 5, 6].map(function (i) { var a = i / 7 * TAU; return any([0, 1, 2, 3, 4].map(function (j) { var b = j / 5 * TAU; return ball([0.66 * Math.cos(a) + 0.15 * Math.cos(b) * -Math.sin(a), 0.7 + 0.15 * Math.sin(b), 0.66 * Math.sin(a) + 0.15 * Math.cos(b) * Math.cos(a)], 0.12); })); })), [0, 0.72, 0], [0.95, 0.36, 0.95]); add('hat_trim', own[1], any([0, 1, 2, 3, 4, 5, 6].map(function (i) { var a = i / 7 * TAU; return ball([0.74 * Math.cos(a), 0.72, 0.74 * Math.sin(a)], 0.09); })), [0, 0.72, 0], [0.9, 0.12, 0.9]); }
        else { add('hat', own[0], both(ell([0, 0.52, -0.02], [0.92, 0.72, 0.9]), function (x, Y) { return 0.62 - Y; }), [0, 0.95, 0], [1, 0.4, 1]); add('hat_trim', own[1], any([cap([0, 1, 0], [0, 1.42, 0], 0.08), function (x, Y, z) { var a = Math.abs(x) - 0.4, r = 0.17 * (1 - 0.3 * Math.min(1, Math.abs(a) / 0.4)); return Math.max(Math.hypot(a * 0.4, z) - r, Math.abs(Y - 1.44) - 0.06); }]), [0, 1.25, 0], [0.9, 0.32, 0.3]); }
        return l;
      }
      // ---- Flat pieces ----
      function loop2(l, ccw) { // no doubled points, and the asked-for direction
        var o = l.filter(function (q, i) { var n = l[(i + 1) % l.length]; return Math.abs(q[0] - n[0]) + Math.abs(q[1] - n[1]) > 1e-5; });
        return (area2(o) > 0) === ccw ? o : o.slice().reverse();
      }
      function plank(outer, holes, z0, z1, b, b0) { // a side profile (x, y) standing up, from z0 to z1, both edges bevelled by b (b0 on the z0 side)
        var s = [{ outer: loop2(outer, true), holes: (holes || []).map(function (h) { return loop2(h, false); }) }];
        return bothEnds(s, z0, z1, b || 0, b0 === undefined ? b || 0 : b0);
      }
      function bothEnds(shapes, z0, z1, b, b0) {
        return merge(shapes.map(function (s) {
          var T = ears(s.outer, s.holes), P = T.pts, N = [], t = [], loops = [s.outer].concat(s.holes), at = 0, rows;
          loops.forEach(function (l) { l.forEach(function (q, i) {
            var p = l[(i + l.length - 1) % l.length], r = l[(i + 1) % l.length], a = [q[0] - p[0], q[1] - p[1]], c = [r[0] - q[0], r[1] - q[1]], la = Math.hypot(a[0], a[1]) || 1, lc = Math.hypot(c[0], c[1]) || 1, x = -a[1] / la - c[1] / lc, y = a[0] / la + c[0] / lc, k = x * x + y * y; k = k < 0.5 ? 1 / Math.sqrt(k || 1) : 2 / k; N.push([x * k, y * k]);
          }); });
          function level(z, d) { return P.map(function (q, i) { return [q[0] + N[i][0] * d, q[1] + N[i][1] * d, z]; }); }
          rows = (b0 ? [level(z0, b0), level(z0 + b0, 0)] : [level(z0, 0)]).concat(b ? [level(z1 - b, 0), level(z1, b)] : [level(z1, 0)]);
          function tri(a, c, d) { t.push(a[0], a[1], a[2], c[0], c[1], c[2], d[0], d[1], d[2]); }
          var lo = rows[0], hi = rows[rows.length - 1], i, k, r;
          for (i = 0; i < T.tris.length; i += 3) { tri(hi[T.tris[i]], hi[T.tris[i + 1]], hi[T.tris[i + 2]]); tri(lo[T.tris[i]], lo[T.tris[i + 2]], lo[T.tris[i + 1]]); }
          loops.forEach(function (l) { for (k = 0; k < l.length; k++) { var p = at + k, q = at + (k + 1) % l.length; for (r = 0; r < rows.length - 1; r++) { tri(rows[r][p], rows[r][q], rows[r + 1][q]); tri(rows[r][p], rows[r + 1][q], rows[r + 1][p]); } } at += l.length; });
          return new Float32Array(t);
        }));
      }
      // A whole little animal sitting on y = 0, R: radius of its head. About 3 R tall and 1.8 R wide. Same colours as critter().
      function buddy(kind, R, o) {
        o = o || {};
        var own = o.own || CRITTER_OWN[kind], u = clamp(0.045, 0.32 / R, 0.7 / R), l = [], egg = ell([0, 0.62, -0.02], [0.84, 0.92, 0.76]), wings = kind === 0 || kind === 5 || kind === 12, flat = function (f) { return function (x, y, z) { return Math.max(f(x, y, z), -y); }; };
        function add(n, c, f, lo, hi) { l.push({ name: n, color: hex(c), tris: keep(['buddy', kind, n, R.toFixed(2)].join(), function () { return shift(sculpt(f, lo, hi, u), [0, 0, 0], 0, 0, 0, R); }) }); }
        add('body', own[0], flat(kind === 10 ? put(rounded3(0.68, 0.72, 0.56, 0.2), [0, 0.68, 0]) : egg), [-0.95, 0, -0.95], [0.95, 1.6, 0.95]);
        add('belly', kind === 3 || kind === 11 ? C.ivory : own[1], kind === 10 ? slab(at2(box2(0.4, 0.3, 0.1), 0, 0.78), 0.61, 0.05) : where(grow(egg, 0.04), function (x, y, z) { return z < 0 ? 1 : Math.max(ell2([0, 0.62], [0.52, 0.6])(x, y), 0.02 - y); }), [-0.6, 0, 0.1], [0.6, 1.3, 0.85]);
        add('arms', own[0], twin(any([put(ell([0, 0, 0], wings ? [0.17, 0.46, 0.3] : [0.2, 0.36, 0.22]), [0.8, 0.82, 0.12], wings ? 20 : 32, 1, -18), ball([0.55, 0.85, 0], 0.26)], 0.08)), [-1.25, 0.2, -0.4], [1.25, 1.45, 0.6]);
        add('feet', wings ? own[2] : own[0], flat(twin(ell([0.42, 0.1, 0.56], [0.3, 0.24, 0.42]))), [-0.8, 0, 0], [0.8, 0.4, 1.05]);
        if (kind === 13 || kind === 8) add('tail', own[0], flat(path([[0, 0.3, -0.5, 0.36], [0, 0.22, -1.05, 0.22], [0, 0.34, -1.4, 0.08]])), [-0.4, 0, -1.55], [0.4, 0.75, -0.1]);
        critter(kind, R, { own: own }).forEach(function (e) { l.push({ name: e.name, color: e.color, tris: keep(['buddyh', kind, e.name, R.toFixed(2)].join(), function () { return shift(e.tris, [0, 2.05 * R, 0.04 * R]); }) }); });
        if (o.hat) hat(o.hat, R).forEach(function (e) { l.push({ name: e.name, color: e.color, tris: keep(['buddyt', o.hat, e.name, R.toFixed(2)].join(), function () { return shift(e.tris, [0, 2.05 * R, 0.04 * R]); }) }); });
        return l;
      }
