      // =======================================================================
      // Toys v2 critters (source: tools/toys-v2/critters.js): the toy box colours and fourteen big-eyed heads shared by the toys.
      // critter(kind, R) returns [{ name, color, tris }], R mm in radius, middle at the origin, looking along +z. Every part is rooted deep inside
      // the head, so the filling under an overhang (sculpt's prop) always ends inside the head and never hangs in the air.
      // =======================================================================
      [['Cream', '#fbf1dd'], ['Ink', '#2f3340'], ['Cocoa', '#8a5a3c'], ['Caramel', '#d29a5b'], ['Gold', '#f5b82e'], ['Silver', '#c6ced9'], ['Copper', '#cc7a4c'], ['Cloud grey', '#98a1b1'],
        ['Cherry', '#e5484d'], ['Tangerine', '#ff8a3d'], ['Lemon', '#ffd84d'], ['Lime', '#92c83e'], ['Leaf', '#3f9b5b'], ['Mint', '#8fe0c0'], ['Lagoon', '#1fa7b0'], ['Sky', '#7cc8f7'],
        ['Blueberry', '#3f6fe0'], ['Night', '#2c3a73'], ['Grape', '#8b5cf6'], ['Lilac', '#c9b0fb'], ['Bubblegum', '#ff8fb8'], ['Berry', '#a02c5a'], ['Sand', '#ecd3a0'], ['Snow', '#ffffff']].forEach(function (c, i) { COLORS[i] = c; });
      var PI = Math.PI;
      var CRITTERS = ['Duck', 'Bear', 'Cat', 'Bunny', 'Frog', 'Penguin', 'Fox', 'Panda', 'Dino', 'Unicorn', 'Robot', 'Pig', 'Owl', 'Monster'];
      //              skin, belly or snout, accent
      var CRITTER_OWN = [[C.sunny, C.ivory, C.ember], [C.oak, C.ivory, C.walnut], [C.grey, C.snow, C.rose], [C.snow, C.rose, C.sky], [C.moss, C.sunny, C.red], [C.midnight, C.snow, C.ember], [C.ember, C.snow, C.onyx], [C.snow, C.snow, C.onyx], [C.mint, C.ivory, C.violet], [C.snow, C.lilac, C.gold], [C.sky, C.midnight, C.gold], [C.rose, C.rose, C.red], [C.walnut, C.sand, C.gold], [C.violet, C.sunny, C.teal]];
      function rounded3(w, h, d, e) { return function (x, y, z) { var a = Math.abs(x) - w + e, b = Math.abs(y) - h + e, c = Math.abs(z) - d + e; return Math.min(Math.max(a, b, c), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(c, 0)) - e; }; }
      function cone3(a, b, ra, rb) { return cap(a, b, ra, rb); }
      function where(f, g) { return function (x, y, z) { var d = f(x, y, z); return d > 1 ? d : Math.max(d, g(x, y, z)); }; } // f only where g is negative
      var mood = 0; // set before drawing a head: 0 open eyes, 1 smiling, 2 a wink, 3 asleep
      function pen(l, S) { // draws the parts of a head into the list l; S: skin colour
        function add(n, c, f, m, h) { l.push([n, c, f, m, h]); }
        function skin(f, h) { add('head', S, f, [0, 0, 0], h || [1.12, 1.05, 1.1]); }
        function eyes(f, x, y, r, tilt) {
          if (mood) { // 1 smiling, 2 a wink, 3 asleep
            var up = mood === 3 ? -1 : 1, arc = where(grow(f, 0.045), function (X, Y, Z) { if (Z < 0 || (mood === 2 && X < 0)) return 1; var a = Math.abs(X) - x, b = (Y - y) * up; return b < -r * 0.25 ? Math.min(Math.hypot(a - r * 0.92, b + r * 0.25), Math.hypot(a + r * 0.92, b + r * 0.25)) - r * 0.24 : Math.abs(Math.hypot(a, b + r * 0.1) - r * 0.94) - r * 0.24; });
            add('eyes_shut', C.onyx, arc, [0, y, 0.55], [x + r * 1.4, r * 1.5, 0.6]); if (mood !== 2) return;
          }
          var z = facing(f, x, y), e = put(ell([0, 0, 0], [r * 0.82, r, r * 0.62]), [x, y, z - r * 0.18], 0, 1, 0, -(tilt || 14)), one = mood === 2 ? function (h) { return function (X, Y, Z) { return h(-X, Y, Z); }; } : twin; e = one(e);
          add('eyes', C.onyx, e, [0, y, z - r * 0.2], [x + r * 1.2, r * 1.2, r]);
          var g = function (X, Y, Z) { return Math.min(mood === 2 ? 9 : ball([x - r * 0.26, y + r * 0.36, z + r * 0.28], r * 0.36)(X, Y, Z), ball([-x - r * 0.26, y + r * 0.36, z + r * 0.28], r * 0.36)(X, Y, Z)); };
          add('glints', C.snow, g, [0, y + r * 0.3, z + r * 0.2], [x + r, r * 0.6, r * 0.7]);
        }
        function cheeks(f, x, y, r) { var c = grow(f, 0.03); add('cheeks', C.rose, where(c, function (X, Y, Z) { return Z < 0 ? 1 : Math.hypot(Math.abs(X) - x, Y - y) - r; }), [0, y, 0.5], [x + r * 1.1, r * 1.1, 0.62]); }
        return { add: add, skin: skin, eyes: eyes, cheeks: cheeks };
      }
      function critterParts(kind, own) { // [name, colour, distance function, middle, half size] in units of the head's radius
        var S = own[0], B = own[1], A = own[2], l = [], base = ell([0, 0, 0], [1, 0.93, 0.95]);
        var P = pen(l, S), add = P.add, skin = P.skin, eyes = P.eyes, cheeks = P.cheeks;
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
      var WILD_OWN = [[C.sunny, C.ivory, C.walnut, C.walnut, C.gold, C.moss], [C.snow, C.grey, C.onyx, C.onyx, C.silver, C.moss], [C.ivory, C.sand, C.oak, C.rose, C.teal, C.moss], [C.mint, C.ivory, C.teal, C.teal, C.moss, C.forest], [C.red, C.sunny, C.gold, C.gold, C.ember, C.grey], [C.rose, C.ivory, C.onyx, C.snow, C.red, C.sky], [C.moss, C.sunny, C.red, C.forest, C.sunny, C.sand]];
      WILD_OWN.push([C.oak, C.ivory, C.walnut, C.walnut, C.ivory, C.moss], [C.snow, C.lilac, C.violet, C.lilac, C.lilac, C.grey]);
      // ---- Nine more heads: kinds 14 and up ----
      function wildHead(kind, own) {
        var l = [], S = own[0], B = own[1], A = own[2], P = pen(l, S), add = P.add, f, sk, m;
        function ears(at, r, tilt, lean) { var e = twin(put(ell([0, 0, 0], r), at, tilt, 1, lean || 0)); add('ears', S, any([e, twin(cap([0.4, 0.35, -0.1], [at[0] * 0.8, at[1] * 0.85, at[2]], 0.2, 0.14))], 0.05), [0, at[1], at[2]], [at[0] + 0.55, 0.62, 0.5]); add('inner_ears', C.rose, twin(put(ell([0, 0, 0], [r[0] * 0.6, r[1] * 0.68, 0.08]), [at[0], at[1], at[2] + r[2] * 0.82], tilt, 1, lean || 0)), [0, at[1], at[2] + 0.15], [at[0] + 0.45, 0.5, 0.3]); }
        function nostrils(x, y, z) { add('nostrils', A === S ? C.onyx : A, twin(ball([x, y, z], 0.065)), [0, y, z], [x + 0.14, 0.13, 0.13]); }
        if (kind < 3) {
          sk = kind === 2 ? ell([0, 0, 0], [0.86, 0.92, 0.84]) : ell([0, 0.02, 0], [0.84, 0.92, 0.88]);
          m = kind === 2 ? ell([0, -0.3, 0.66], [0.42, 0.34, 0.5]) : ell([0, -0.34, 0.72], [kind ? 0.52 : 0.54, 0.42, 0.6]);
          f = any([sk, grow(m, -0.05)], 0.2); P.skin(f, [1, 1.05, 1.35]);
          add('muzzle', B, where(grow(any([sk, m], 0.18), 0.035), function (x, y, z) { return (0.72 - z) * 0.9 + (y + 0.3) * 0.35; }), [0, -0.3, 0.9], [0.68, 0.6, 0.6]);
          nostrils(0.2, -0.16, kind === 2 ? 1.12 : 1.25);
          P.eyes(sk, 0.42, 0.2, 0.19, 18); P.cheeks(sk, 0.62, -0.1, 0.15);
          if (kind === 0) { ears([0.95, 0.7, -0.1], [0.36, 0.2, 0.13], 50); add('horns', A, twin(any([cap([0.3, 0.6, -0.05], [0.38, 1.28, -0.08], 0.13, 0.1), ball([0.39, 1.36, -0.08], 0.19)], 0.04)), [0, 1.05, -0.05], [0.65, 0.58, 0.3]); add('head_spots', own[3], where(grow(sk, 0.04), any([ball([0, 0.85, 0.42], 0.17), twin(ball([0.62, 0.62, -0.38], 0.22)), twin(ball([0.86, -0.02, -0.22], 0.2)), ball([0.2, 0.5, -0.8], 0.24), ball([-0.4, 0.1, -0.85], 0.24), ball([0.34, -0.25, -0.85], 0.2)])), [0, 0.2, 0], [1, 1.1, 1.05]); }
          if (kind === 1) { ears([0.62, 0.98, -0.12], [0.2, 0.4, 0.14], -22); add('head_stripes', own[3], where(grow(sk, 0.04), function (x, y, z) { var a = Math.abs(x); if (z > 0.35) return Math.max(Math.abs(a - 0.02 - (y - 0.45) * 0.36) - 0.055, 0.45 - y); return Math.max(Math.abs(((y * 2.3 + z * 0.9 + 10.1) % 1) - 0.5) * 0.43 - 0.1, z - 0.3, 0.16 - a); }), [0, 0.2, -0.05], [1, 0.95, 1.1]); }
          if (kind === 2) { ears([0.5, 1.08, -0.1], [0.17, 0.44, 0.14], -12); add('wool', C.snow, any([ball([0, 0.88, 0.3], 0.34), ball([0.32, 0.82, 0.16], 0.3), ball([-0.32, 0.82, 0.16], 0.3), ball([0, 1.02, -0.1], 0.36), ball([0.3, 0.8, -0.35], 0.33), ball([-0.3, 0.8, -0.35], 0.33), ball([0, 0.6, -0.68], 0.32)], 0.05), [0, 0.8, -0.15], [0.75, 0.68, 0.95]); }
        } else if (kind < 5) {
          sk = any([ell([0, 0.08, -0.05], [0.84, 0.86, 0.84]), ell([0, -0.24, 0.62], [0.62, 0.42, 0.66])], 0.28); P.skin(sk, [1, 1.1, 1.42]); P.eyes(sk, 0.46, 0.34, 0.2, 24); P.cheeks(sk, 0.62, -0.1, 0.14); nostrils(0.2, -0.02, 1.16);
          add('smile', A === S ? C.onyx : A, where(grow(sk, 0.03), function (x, y, z) { return z < 0.2 ? 1 : Math.max(Math.abs(y + 0.36 - 0.22 * x * x) - 0.04, Math.abs(x) - 0.46); }), [0, -0.3, 0.8], [0.6, 0.2, 0.62]);
          if (kind === 3) add('head_spots', own[3], where(grow(sk, 0.04), any([ball([0, 0.92, 0.1], 0.2), twin(ball([0.5, 0.72, -0.3], 0.2)), twin(ball([0.82, 0.1, -0.3], 0.18)), ball([0, 0.5, -0.8], 0.26)])), [0, 0.4, -0.2], [1, 0.9, 0.95]);
          else { add('horns', A, twin(path([[0.42, 0.62, -0.25, 0.2], [0.58, 1.08, -0.42, 0.14], [0.6, 1.42, -0.42, 0.05]])), [0, 0.98, -0.35], [0.8, 0.62, 0.4]); add('fins', B, twin(path([[0.7, 0.2, -0.3, 0.2], [1.12, 0.42, -0.42, 0.05]])), [0, 0.3, -0.35], [1.3, 0.45, 0.35]); add('crest', A, any([ball([0, 0.92, 0.12], 0.17), ball([0, 0.98, -0.22], 0.2), ball([0, 0.8, -0.58], 0.2)], 0.03), [0, 0.88, -0.2], [0.3, 0.4, 0.75]); }
        } else if (kind === 5) {
          sk = ell([0, 0, 0], [0.82, 0.86, 0.84]); P.skin(sk, [0.95, 1, 0.98]); P.eyes(sk, 0.4, 0.2, 0.19, 14); P.cheeks(sk, 0.58, -0.12, 0.15);
          add('beak', B, path([[0, -0.08, 0.5, 0.4], [0, -0.12, 0.86, 0.3], [0, -0.36, 1.06, 0.24]]), [0, -0.2, 0.75], [0.45, 0.5, 0.65]); add('beak_tip', A, path([[0, -0.38, 1.06, 0.255], [0, -0.68, 1.1, 0.21], [0, -1, 1.02, 0.13]]), [0, -0.6, 1.05], [0.32, 0.5, 0.4]); // the tip reaches the bed, so the beak stands on it
          add('tuft', own[4], any([path([[0, 0.7, 0, 0.18], [0, 1.12, -0.12, 0.13], [0, 1.24, -0.34, 0.05]]), twin(path([[0.08, 0.7, -0.1, 0.15], [0.28, 1.04, -0.24, 0.05]]))], 0.05), [0, 0.92, -0.12], [0.45, 0.5, 0.42]);
        } else if (kind === 7) { // puppy with floppy ears
          sk = ell([0, 0, 0], [0.98, 0.92, 0.94]); P.skin(sk); m = ell([0, -0.28, 0.76], [0.44, 0.34, 0.4]); P.eyes(sk, 0.4, 0.16, 0.19);
          add('ears', A, twin(any([put(ell([0, 0, 0], [0.24, 0.52, 0.34]), [0.98, 0.02, -0.04], 14), ball([0.72, 0.46, -0.02], 0.27)], 0.12)), [0, 0.1, -0.05], [1.32, 0.78, 0.5]);
          add('patches', A, where(grow(sk, 0.035), function (x, y, z) { return z < 0 ? 1 : put(ell([0, 0, 0], [0.3, 0.36, 9]), [0.42, 0.16, 0], -20)(x, y, 0); }), [0.42, 0.16, 0.5], [0.5, 0.5, 0.6]);
          add('muzzle', B, m, [0, -0.28, 0.76], [0.52, 0.42, 0.48]); add('nose', C.onyx, ell([0, -0.12, 1.1], [0.17, 0.12, 0.13]), [0, -0.12, 1.1], [0.22, 0.18, 0.2]); add('tongue', C.red, where(grow(m, 0.05), function (x, y, z) { return rod2([0, -0.46], [0, -0.56], 0.11, 0.1)(x, y); }), [0, -0.5, 0.95], [0.2, 0.2, 0.35]); P.cheeks(sk, 0.68, -0.14, 0.14);
        } else if (kind === 8) { // friendly ghost
          sk = any([ell([0, 0, 0], [0.96, 0.94, 0.92]), path([[0, 0.7, 0, 0.3], [0.1, 1.06, 0, 0.16], [0.3, 1.14, 0, 0.06]])], 0.12); P.skin(sk, [1.05, 1.3, 1]); P.eyes(sk, 0.34, 0.12, 0.23, 4); P.cheeks(sk, 0.62, -0.16, 0.16);
          add('mouth', A, where(grow(sk, 0.03), function (x, y, z) { return z < 0 ? 1 : ell2([0, -0.26], [0.13, 0.16])(x, y); }), [0, -0.26, 0.8], [0.2, 0.24, 0.3]);
        } else {
          sk = any([ell([0, 0, 0], [0.9, 0.78, 0.86]), ell([0, -0.22, 0.42], [0.74, 0.44, 0.62])], 0.2); P.skin(sk, [1.02, 0.95, 1.18]); P.eyes(sk, 0.46, 0.26, 0.21, 22); P.cheeks(sk, 0.62, -0.14, 0.14); nostrils(0.12, -0.02, 0.98);
          add('tongue', A, where(grow(sk, 0.07), function (x, y, z) { return z < 0 ? 1 : Math.min(rod2([0, -0.2], [0, -0.46], 0.085, 0.085)(x, y), rod2([0, -0.46], [0.13, -0.64], 0.07, 0.045)(Math.abs(x), y)); }), [0, -0.42, 0.7], [0.3, 0.34, 0.6]);
          add('head_spots', own[3], where(grow(sk, 0.04), any([put(slab(poly2([[0, 0.34], [0.22, 0], [0, -0.34], [-0.22, 0]]), 2, 0), [0, 0, 0], 0, 1, 90), twin(ball([0.62, 0.36, -0.5], 0.2)), ball([0, 0.3, -0.85], 0.22)])), [0, 0.35, -0.2], [0.95, 0.65, 0.95]);
        }
        return l;
      }

      var ZOO = CRITTERS.concat(['Giraffe', 'Zebra', 'Llama', 'Long-neck dino', 'Dragon', 'Flamingo', 'Snake', 'Puppy', 'Ghost']);
      //  skin, second (muzzle, belly), accent, coat colour, second ring colour, base
      var ZOO_OWN = CRITTER_OWN.map(function (o) { return [o[0], o[1], o[2], o[2] === o[0] ? o[1] : o[2], o[1] === o[0] ? o[2] : o[1], C.moss]; }).concat(WILD_OWN);
      function headParts(kind, own) { return kind < 14 ? critterParts(kind, own) : wildHead(kind - 14, own); }
      function critter(kind, R, o) { // o: { own: colours, cell }
        o = o || {};
        var own = o.own || ZOO_OWN[kind], c = (o.cell || clamp(R * 0.045, 0.32, 0.7)) / R;
        var low = !o.deep ? /^$/ : kind === 10 ? /^(head|antenna)$/ : /^(muzzle|beak|snout_disc)$/; // room below for the filling under a chin
        return headParts(kind, own).map(function (q) {
          return { name: q[0], color: hex(q[1]), tris: keep(['critter', mood, !!o.deep, kind, q[0], R.toFixed(2), c.toFixed(4)].join(), function () { return shift(sculpt(q[2], [0, 1, 2].map(function (i) { return q[3][i] - q[4][i] - (i === 1 && low.test(q[0]) ? 0.4 : 0); }), [0, 1, 2].map(function (i) { return q[3][i] + q[4][i]; }), /eyes|glints|nostrils|nose/.test(q[0]) ? c * 0.7 : c, { prop: low.test(q[0]) ? 1 : 0.85 }), [0, 0, 0], 0, 0, 0, R); }) };
        });
      }
      // Hats for a head of radius R, standing on its crown. The brim or band is rooted in the head.
      var HATS = ['None', 'Party hat', 'Crown', 'Beanie', 'Top hat', 'Wizard hat', 'Cap', 'Flowers', 'Propeller'];
      var HAT_OWN = [[C.red, C.sunny], [C.rose, C.sunny], [C.gold, C.red], [C.red, C.snow], [C.onyx, C.red], [C.violet, C.gold], [C.blue, C.snow], [C.rose, C.sunny], [C.red, C.sky]];
      function hat(kind, R, own, raw) { // raw: only the drawing, [name, colour, function, middle, half size]
        if (!kind) return [];
        own = own || HAT_OWN[kind]; var l = [], y = 0.62;
        function add(n, c, f, m, h) { if (raw) { l.push([n, c, f, m, h]); return; } l.push({ name: n, color: hex(c), tris: keep(['hat', kind, n, R.toFixed(2)].join(), function () { var u = clamp(0.04, 0.32 / R, 0.7 / R); return shift(sculpt(f, [0, 1, 2].map(function (i) { return m[i] - h[i]; }), [0, 1, 2].map(function (i) { return m[i] + h[i]; }), u), [0, 0, 0], 0, 0, 0, R); }) }); }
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
        var own = o.own || ZOO_OWN[kind], u = clamp(0.045, 0.32 / R, 0.7 / R), l = [], egg = ell([0, 0.62, -0.02], [0.84, 0.92, 0.76]), wings = kind === 0 || kind === 5 || kind === 12 || kind === 19, flat = function (f) { return function (x, y, z) { return Math.max(f(x, y, z), -y); }; };
        function add(n, c, f, lo, hi) { l.push({ name: n, color: hex(c), tris: keep(['buddy', kind, n, R.toFixed(2)].join(), function () { return shift(sculpt(f, lo, hi, u), [0, 0, 0], 0, 0, 0, R); }) }); }
        add('body', own[0], flat(kind === 10 ? put(rounded3(0.68, 0.72, 0.56, 0.2), [0, 0.68, 0]) : egg), [-0.95, 0, -0.95], [0.95, 1.6, 0.95]);
        add('belly', kind === 3 || kind === 11 ? C.ivory : own[1], kind === 10 ? slab(at2(box2(0.4, 0.3, 0.1), 0, 0.78), 0.61, 0.05) : where(grow(egg, 0.04), function (x, y, z) { return z < 0 ? 1 : Math.max(ell2([0, 0.62], [0.52, 0.6])(x, y), 0.02 - y); }), [-0.6, 0, 0.1], [0.6, 1.3, 0.85]);
        add('arms', kind === 7 ? own[2] : own[0], twin(any([put(ell([0, 0, 0], wings ? [0.17, 0.46, 0.3] : [0.2, 0.36, 0.22]), [0.8, 0.82, 0.12], wings ? 20 : 32, 1, -18), ball([0.55, 0.85, 0], 0.26)], 0.08)), [-1.25, 0.2, -0.4], [1.25, 1.45, 0.6]);
        add('feet', wings || kind === 7 ? own[2] : own[0], flat(twin(ell([0.42, 0.1, 0.56], [0.3, 0.24, 0.42]))), [-0.8, 0, 0], [0.8, 0.4, 1.05]);
        if (kind === 13 || kind === 8 || kind === 17 || kind === 18 || kind === 20) add('tail', own[0], flat(path([[0, 0.3, -0.5, 0.36], [0, 0.22, -1.05, 0.22], [0, 0.34, -1.4, 0.08]])), [-0.4, 0, -1.55], [0.4, 0.75, -0.1]);
        critter(kind, R, { own: own, deep: true }).forEach(function (e) { l.push({ name: e.name, color: e.color, tris: keep(['buddyh', mood, kind, e.name, R.toFixed(2)].join(), function () { return shift(e.tris, [0, 2.05 * R, 0.04 * R]); }) }); });
        if (o.hat) hat(o.hat, kind < 14 ? R : R * 0.88).forEach(function (e) { l.push({ name: e.name, color: e.color, tris: keep(['buddyt', o.hat, e.name, R.toFixed(2)].join(), function () { return shift(e.tris, [0, 2.05 * R, 0.04 * R]); }) }); });
        return l;
      }
      function vehicle(k, s) { // a small sailboat (10), rocket (11), race car (12) or whale (13): parts, about 22 mm long at s = 1, standing on 0, nose to the right
        var l = [];
        function add(n, c, f, lo, hi, prop) { l.push({ name: n, color: hex(c), tris: keep(['vehicle', k, n, s].join(), function () { return shift(sculpt(f, lo, hi, 0.42 / s, prop === undefined ? {} : { prop: prop }), [0, 0, 0], 0, 0, 0, s); }) }); }
        if (k === 10) {
          var hull = function (x, y, z) { var t = clamp((x + 12) / 26, 0, 1), w = 5.6 * Math.pow(Math.max(1 - Math.pow(t, 3.2), 0.001), 0.5) * (0.72 + 0.28 * clamp(y / 6, 0, 1)); return Math.max(Math.abs(z) - w, y - 6 - 2.2 * t * t, -y, -12 - x, x - 14) * 0.85 - 0.2; };
          add('body', C.red, hull, [-13, 0, -7], [15, 9, 7]); add('stripe', C.snow, where(grow(hull, 0.45), function (x, y) { return Math.abs(y - 4) - 0.9; }), [-13, 2, -7], [15, 6, 7]); add('cabin', C.ivory, put(rounded3(4, 4, 3, 1), [-5.5, 8, 0]), [-10, 4, -4], [-1, 12.4, 4]); add('windows', C.sky, twin2(put(rounded3(1, 1.1, 0.6, 0.3), [-7, 9.3, 2.9]), put(rounded3(1, 1.1, 0.6, 0.3), [-4, 9.3, 2.9])), [-9, 7.6, -4], [-2, 11, 4]);
          add('mast', C.walnut, cap([1, 3, 0], [1, 28, 0], 1.1, 0.9), [-1, 3, -2], [3, 29.4, 2]); add('sail', C.snow, slab(poly2([[1.4, 9], [1.4, 27], [13, 9]]), 0.9, 0.3), [1, 8, -1.5], [14, 28, 1.5]); add('sail2', C.sunny, slab(poly2([[0.6, 13.4], [0.6, 25], [-6.8, 13.4]]), 0.9, 0.3), [-8, 13, -1.5], [1, 26, 1.5], 1); add('flag', C.blue, slab(poly2([[1, 25.6], [1, 29.6], [-4.4, 29.6]]), 0.8, 0.2), [-5, 25, -1.2], [2, 30, 1.2]);
        } else if (k === 11) {
          add('body', C.snow, any([turned(function (y) { return 6.2 * Math.pow(Math.sin(PI * clamp(0.16 + y / 27, 0, 1)), 0.8); }, 22.5, 0.4)]), [-7, 0, -7], [7, 23, 7]); add('nose_cone', C.red, both(turned(function (y) { return 6.45 * Math.pow(Math.sin(PI * clamp(0.16 + y / 27, 0, 1)), 0.8); }, 23.4, 0.3), function (x, y) { return 16.5 - y; }), [-7, 16, -7], [7, 24.4, 7]);
          add('fins', C.red, any([0, 1, 2, 3].map(function (i) { return put(slab(poly2([[3, 0], [9.6, 0], [9.6, 3.2], [5, 10.5], [3, 10]]), 1, 0.4), [0, 0, 0], 0, 1, 0, 45 + i * 90); })), [-8, 0, -8], [8, 11, 8]); add('windows', C.sky, any([put(slab(disc2(2.3), 0.9, 0.3), [0, 12.6, 5.9]), put(slab(disc2(1.4), 0.9, 0.3), [0, 7.4, 6])]), [-3, 5, 4.6], [3, 15.4, 7]);
        } else if (k === 12) {
          add('body', C.red, any([put(rounded3(11.4, 2.9, 5, 1.6), [0, 5, 0]), put(ell([0, 0, 0], [6.4, 4.6, 4.2]), [-1.4, 7, 0])], 1), [-12.4, 2, -6], [12.4, 12.6, 6]); add('windows', C.sky, put(ell([0, 0, 0], [5.4, 3.6, 4.5]), [-0.8, 8, 0]), [-7, 8, -5], [5, 12.2, 5]); add('stripe', C.snow, put(rounded3(11.8, 3.25, 1.1, 0.8), [0, 5, 0]), [-12.4, 2.4, -2], [12.4, 9, 2]);
          add('wheels', C.onyx, any([-7, 7].map(function (x) { return put(slab(disc2(3.4), 6, 0.7), [x, 3.4, 0]); })), [-11, 0, -6.4], [11, 7, 6.4]); add('hubs', C.sunny, any([-7, 7].map(function (x) { return put(slab(disc2(1.5), 6.5, 0.3), [x, 3.4, 0]); })), [-9, 1.7, -6.8], [9, 5.2, 6.8]); add('spoiler', C.sunny, any([put(rounded3(1.7, 0.7, 5, 0.4), [-10.6, 11, 0]), put(rounded3(0.8, 3, 2.6, 0.4), [-10.2, 8.6, 0])]), [-13, 5, -6], [-8, 12, 6]);
        } else {
          var w = any([ell([1, 5.4, 0], [10, 6, 6.4]), path([[-6, 5, 0, 4], [-12, 8.6, 0, 2.2], [-14.4, 12.6, 0, 1.4]]), twin2(cap([-14.2, 12, 0], [-16.4, 14.6, 4], 1.6, 1))], 1.4), cut = function (x, y, z) { return Math.max(w(x, y, z), -y); };
          add('body', C.blue, cut, [-18, 0, -7.4], [12, 16.5, 7.4]); add('belly', C.snow, where(grow(cut, 0.4), function (x, y) { return Math.max(y - 3.6 - 0.02 * x * x * (x > 0 ? 0.4 : 0), -6 - x, -y); }), [-7, 0, -7.6], [12.4, 6, 7.6]); add('eyes', C.onyx, twin2(ell([7, 6, 4.9], [1, 1.25, 0.9])), [5.4, 4, -6.4], [8.4, 8, 6.4]); add('cheeks', C.rose, twin2(ell([5.2, 4.2, 5.6], [1.2, 0.8, 0.6])), [3.6, 3, -6.6], [6.8, 5.4, 6.6]);
          add('spout', C.sky, any([cap([1, 9, 0], [1, 15.4, 0], 1.3, 1.2), cap([1, 14.6, 0], [4, 17.6, 0], 1.3, 1.1), cap([1, 14.6, 0], [-2, 17.6, 0], 1.3, 1.1)]), [-4, 8, -2], [6, 19.2, 2]); add('fins', C.blue, twin2(path([[2, 3, 5, 1.8], [-1.4, 1.6, 9.4, 1.2]])), [-4, 0, -11], [5, 5.6, 11]);
        }
        return l;
      }
      function twin2() { var f = any(Array.prototype.slice.call(arguments)); return function (x, y, z) { return f(x, y, Math.abs(z)); }; } // the same left and right of a thing that looks along x
      // Little things that stand around a toy, on y = 0, about s = 1: 12 to 20 mm tall. Each returns [[name, colour, tris]].
      var DECOR = {
        mushroom: function () { return [['stem', C.ivory, lathe(curve([[3.4, 0, 1], [2.7, 3], [2.5, 7.4, 1]], 0.6), 32)], ['cap', C.red, lathe(curve([[2.3, 5, 1], [6.6, 9, 1], [6, 11.6], [3.4, 14], [0.05, 14.8]], 0.6), 48)], ['dots', C.snow, any([[0, 14.4, 0], [4.4, 12.2, 1.6], [-4.2, 12.4, 1.6], [0.6, 12, 4.7], [0, 12.2, -4.6]].map(function (q) { return ball(q, 1.3); })), [-6.5, 10, -7], [6.5, 16, 7]]]; },
        bush: function () { return [['leaves', C.forest, any([ball([0, 4, 0], 5), ball([-4.6, 3, 0.6], 3.8), ball([4.6, 3, 0.6], 3.8), ball([0.6, 7.4, -0.4], 3.4)], 1), [-9, 0, -6], [9, 11.4, 6]], ['berries', C.red, any([[-3.4, 5, 3.4], [2.4, 7, 3.9], [5.6, 4, 3.7], [0, 3, 5]].map(function (q) { return ball(q, 1); })), [-7, 1, 0], [8, 9, 7]]]; },
        pine: function () { return [['trunk', C.walnut, lathe([[1.9, 0], [1.9, 5]], 24)], ['needles', C.forest, lathe([[1.8, 2.6], [6.6, 7.4], [6.6, 7.8], [3.2, 11.4], [5.2, 13.4], [5.2, 13.8], [2.2, 17], [3.9, 18.7], [3.9, 19], [0.05, 24]], 40)], ['snow', C.snow, lathe([[1.7, 19.6], [3.45, 19.8], [0.05, 24.6]], 40)]]; },
        gumdrop: function () { return [['gum', C.violet, lathe(curve([[5.4, 0, 1], [5.6, 1.4], [4.4, 7], [2.4, 9.8], [0.05, 10.6]], 0.6), 48)], ['sugar', C.snow, any(manyAt(16, function (i, F) { var a = i * 2.4, y = 1.6 + 7.4 * i / 16, r = 5.5 - 0.042 * y * y; return ball([r * Math.cos(a), y, r * Math.sin(a)], 0.62); })), [-7, 0.5, -7], [7, 10.4, 7]]]; },
        lollipop: function () { return [['stick', C.snow, lathe([[1.5, 0], [1.3, 13]], 24)], ['foot', C.rose, lathe([[4, 0], [4, 1.4], [3.2, 2]], 32)], ['candy', C.rose, put(slab(disc2(6.4), 1.9, 0.9), [0, 17.4, 0]), [-7, 10.4, -2.4], [7, 24.4, 2.4]], ['swirl', C.snow, put(slab(function (x, y) { var r = Math.hypot(x, y), a = Math.atan2(y, x), w = ((r / 3.2 - a / TAU) % 1 + 1) % 1; return Math.max((Math.abs(w - 0.5) - 0.22) * 3.2, r - 5.7); }, 2.4, 0.2), [0, 17.4, 0]), [-7, 10.4, -3], [7, 24.4, 3], 0]]; },
        rock: function () { return [['rock', C.grey, function (x, y, z) { return Math.max(ell([0, 1.6, 0], [7, 4.4, 6])(x, y, z) + 0.5 * Math.sin(x) * Math.cos(z * 1.1), -y); }, [-8, 0, -7], [8, 7, 7]], ['crystal', C.teal, any([[0, 0, 0, 13, 2.6], [-2.4, 0, 26, 9, 2], [2.6, 0, -24, 9.4, 2]].map(function (q) { return put(function (x, y, z) { var r = Math.max(Math.abs(x) * 0.87 + Math.abs(z) * 0.5, Math.abs(z)); return Math.max(r - q[4], (y - q[3]) * 0.6 + r * 0.5, -y); }, [q[0], 2, 0.6], -q[2]); })), [-9, 2, -4], [9, 16, 5]]]; },
        coral: function () { return [['coral', C.ember, any([path([[0, 0, 0, 2.6], [0, 7, 0, 2], [0, 14, 0, 1.6]]), path([[0, 4, 0, 2], [4.6, 9, 0, 1.6], [5, 13, 0, 1.4]]), path([[0, 6, 0, 1.8], [-4.4, 10.4, 0, 1.5], [-4.8, 15, 0, 1.3]]), path([[0, 5, 0, 1.8], [0.4, 9.4, 4, 1.4]])], 1), [-8, 0, -3.4], [8, 17, 6]], ['sand', C.sand, lathe(curve([[6, 0, 1], [5, 1.6], [0.05, 2.4]], 0.6), 40)]]; },
        beachball: function () { var b = ball([0, 5.8, 0], 6.2); return [['ball', C.snow, function (x, y, z) { return Math.max(b(x, y, z), -y); }, [-7, 0, -7], [7, 13, 7]], ['ball_red', C.red, where(grow(b, 0.25), function (x, y, z) { var a = ((Math.atan2(z, x) / TAU * 3) % 1 + 1) % 1; return Math.max((Math.abs(a - 0.5) - 0.25) * 8, 0.6 - y); }), [-7, 0.5, -7], [7, 13, 7]]]; },
        cube: function () { return [['cube', C.blue, put(rounded3(5.6, 5.6, 5.6, 1), [0, 5.4, 0]), [-6, 0, -6], [6, 11.4, 6]], ['star', C.sunny, any([put(slab(star2(5, 4, 1.9), 6.1, 0.3), [0, 5.4, 0]), put(slab(star2(5, 4, 1.9), 6.1, 0.3), [0, 5.4, 0], 0, 1, 0, 90)]), [-6.6, 1, -6.6], [6.6, 10, 6.6]]]; },
        snowman: function () { return [['snow', C.snow, function (x, y, z) { return Math.max(any([ball([0, 5, 0], 6), ball([0, 13, 0], 4.6)], 0.8)(x, y, z), -y); }, [-7, 0, -7], [7, 18.4, 7]], ['scarf', C.red, any([put(torus(3.9, 1.1), [0, 10, 0]), cap([2, 9.8, 3.4], [2.6, 5.8, 5.4], 1.2)]), [-5.6, 4, -5.6], [5.6, 11.6, 7]], ['coal', C.onyx, any([[-1.6, 14, 4.2], [1.6, 14, 4.2], [0, 7, 5.7], [0, 4.4, 6]].map(function (q) { return ball(q, 0.75); })), [-3, 3, 3], [3, 15, 7]], ['carrot', C.ember, cap([0, 12.8, 3.4], [0, 12.6, 7], 1, 0.4), [-1.2, 11.4, 2.6], [1.2, 14, 7.6]]]; }
      };
      function manyAt(n, f) { var l = []; for (var i = 0; i < n; i++) l.push(f(i)); return l; }
      function decor(kind, s) {
        if (kind === 'rocket' || kind === 'boat' || kind === 'whale') return vehicle({ boat: 10, rocket: 11, whale: 13 }[kind], s * 0.8);
        return keep(['decor', kind, s].join(), function () { return DECOR[kind]().map(function (q) { return { name: q[0], color: hex(q[1]), tris: shift(typeof q[2] === 'function' ? sculpt(q[2], q[3], q[4], 0.42 / s, q[5] === undefined ? {} : { prop: q[5] }) : q[2], [0, 0, 0], 0, 0, 0, s) }; }); });
      }
      // ---- Turned bodies and the patterns round them ----
      var SEG = 96;
      function revolve(loop) { // a closed outline [r, y] turned round the axis
        return clean3(tubeOf(loop.map(function (q) { return atY(circle(q[0], SEG), q[1]); })));
      }
      function clean3(t) { // drops the empty triangles on the axis
        var o = [], i, k; function eq(a, b) { return Math.abs(t[a] - t[b]) < 1e-6 && Math.abs(t[a + 1] - t[b + 1]) < 1e-6 && Math.abs(t[a + 2] - t[b + 2]) < 1e-6; }
        for (i = 0; i < t.length; i += 9) if (!eq(i, i + 3) && !eq(i + 3, i + 6) && !eq(i, i + 6)) for (k = 0; k < 9; k++) o.push(t[i + k]);
        return new Float32Array(o);
      }
      var WRAPS = ['None', 'Spiral stripes', 'Stars', 'Hearts', 'Diamonds', 'Dragon scales', 'Bolts', 'Flowers', 'Dots', 'Leather wrap', 'Bricks', 'Circuit'];
      function wrap(k, h, R) { // a pattern on the grip: x along the wall, y from -h to h
        var L = TAU * R, n = Math.max(5, Math.round(L / 13)), a = L / n, m = Math.max(1, Math.round(2 * h / 12)), b = 2 * h / m;
        function tile(f, alt) { return function (x, y) { var j = clamp(Math.floor((y + h) / b), 0, m - 1), X = x / a + (alt && j & 1 ? 0.5 : 0), i = Math.round(X); return f((X - i) * a, y + h - (j + 0.5) * b, i, j); }; }
        var r = Math.min(a, b) * 0.4;
        switch (k) {
          case 1: return function (x, y) { var X = x / L * 4 + y / 30, i = Math.round(X); return (Math.abs(X - i) - 0.25) * L / 4 * 0.75; };
          case 2: return tile(star2(5, r * 1.1, r * 0.5), 1);
          case 3: return tile(heart2(r), 1);
          case 4: return tile(poly2([[0, r * 1.25], [r * 0.9, 0], [0, -r * 1.25], [-r * 0.9, 0]]), 1);
          case 5: return (function () { var sa = L / Math.max(6, Math.round(L / 9)), sb = 6; return function (x, y) { var best = 9, j0 = Math.floor((y + h) / sb), j; for (j = j0; j <= j0 + 1; j++) { var X = x / sa + (j & 1) * 0.5, u = (X - Math.round(X)) * sa, v = y + h - j * sb; best = Math.min(best, Math.max(Math.hypot(u, v * 0.95 - sb * 0.2) - sa * 0.47, v - sb * 0.55 - Math.abs(u) * 0.2)); } return Math.abs(best + 0.6) - 0.55; }; })();
          case 6: return tile(function (x, y) { return SIGNS.Bolt(x / r / 1.1, y / r / 1.1) * r; }, 1);
          case 7: return tile(cut2(fan2(5, at2(disc2(r * 0.42), 0, r * 0.62)), disc2(r * 0.26)), 1);
          case 8: return tile(disc2(r * 0.72), 1);
          case 9: return function (x, y) { var u = x / L * 3 + y / 16, v = x / L * 3 - y / 16; return Math.min(Math.abs(u - Math.round(u)), Math.abs(v - Math.round(v))) * 11 - 1.1; };
          case 10: return function (x, y) { var j = Math.floor((y + h) / 5.5), X = x / a + (j & 1) * 0.5, i = Math.round(X); return Math.max(Math.abs(X - i) * a - a / 2 + 0.75, Math.abs(y + h - (j + 0.5) * 5.5) - 2); };
          case 11: return tile(function (x, y, i, j) { var q = (((i % n) + n) * 7 + j * 5) % 3; return q === 0 ? or2(at2(disc2(2), 0, b * 0.2), rod2([0, b * 0.2], [0, -b * 0.42], 0.75))(x, y) : q === 1 ? or2(at2(box2(a * 0.24, 2.2, 0.5), 0, 0))(x, y) : or2(rod2([-a * 0.36, 0], [a * 0.3, 0], 0.75), at2(disc2(1.7), a * 0.3, 0))(x, y); });
        }
        return function () { return 9; };
      }
      function wrapped(shapes, rad, y0, h, b) { // flat shapes laid round a turned body
        if (!shapes.length) return new Float32Array(0);
        return function (R) { return bend(slices(slices(upright(prism(shapes, -0.8, h, b), 0), 0, 2.4), 1, 4), function (x, v, z) { var a = x / R, r = rad(y0 + v) + z; return [r * Math.sin(a), y0 + v, r * Math.cos(a)]; }); };
      }
      // ---- Outlines for bases ----
      function many2(l) { return function (x, y) { var d = 1e9; for (var i = 0; i < l.length; i++) d = Math.min(d, l[i](x, y)); return d; }; }
      var SHAPES = ['Round', 'Rounded square', 'Hexagon', 'Octagon', 'Scalloped', 'Cog', 'Flower', 'Star', 'Cloud'];
      function shape2(k, r) { // outline of the base, r is about the distance to the nearest edge
        return [disc2(r), box2(r, r, r * 0.34), poly2(ngon(6, r * 1.13, 0)), poly2(ngon(8, r * 1.07, PI / 8)), or2(disc2(r), fan2(12, at2(disc2(r * 0.2), 0, r * 0.93))), or2(disc2(r), fan2(12, poly2([[-r * 0.13, 0], [r * 0.13, 0], [r * 0.09, r * 1.12], [-r * 0.09, r * 1.12]]))), or2(disc2(r * 0.95), fan2(7, at2(disc2(r * 0.4), 0, r * 0.74))), function (x, y) { return smax(star2(5, r * 1.6, r * 1.12)(x, y), disc2(r * 1.36)(x, y), 3); }, or2(disc2(r * 0.97), fan2(5, at2(disc2(r * 0.5), 0, r * 0.7)), at2(disc2(r * 0.4), r * 0.7, -r * 0.4))][k];
      }
