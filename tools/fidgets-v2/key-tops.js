      // =======================================================================
      // Key tops (source: tools/fidgets-v2/key-tops.js): what every single button of the Key Clicker can look like. A button is described by
      // { s: outline, t: top style, z: size, h: height, on: what is on it, q: quarter turns, c: colour, m: colour of what is on it }.
      // on: 'letter:Esc', 'face:5', 'sign:Heart', 'figure:Cat' or 'blank'.
      // =======================================================================
      // Signs in a circle of radius 1, by group. The words are saved in designs, so rename nothing.
      var KEY_SIGNS = (function () {
        var plus = or2(box2(0.72, 0.2, 0.08), box2(0.2, 0.72, 0.08)), up = poly2([[-0.62, -0.4], [0.62, -0.4], [0, 0.6]]);
        function shape(i) { var f = mark2(i, 0.72); return f; }
        return {
          Cute: { Heart: shape(3), Star: shape(4), Flower: cut2(petals2(6, 0.72), disc2(0.2)), Paw: shape(11), Cloud: at2(cloud2(0.85), 0, -0.05), Kitty: shape(6), Bear: shape(7), Bunny: shape(8), Frog: shape(9), Leaf: SIGNS.Leaf, Moon: at2(SIGNS.Moon, 0.1, 0, 0, 0.85), Sun: SIGNS.Sun, Crown: at2(SIGNS.Crown, 0, 0, 0, 0.85) },
          Games: { Up: up, Left: at2(up, 0, 0, 90), Down: at2(up, 0, 0, 180), Right: at2(up, 0, 0, 270), Swords: SIGNS.Swords, Shield: at2(SIGNS.Shield, 0, 0, 0, 0.9), Skull: SIGNS.Skull, Dragon: at2(SIGNS.Dragon, 0, 0, 0, 0.9), D20: SIGNS.D20, Flame: SIGNS.Flame, Bolt: SIGNS.Bolt, Spade: SIGNS.Spade, Club: SIGNS.Club, Diamond: SIGNS.Diamond,
            Gamepad: cut2(blend2([at2(box2(0.62, 0.36, 0.3), 0, 0.08), sym2(rod2([0.6, 0], [0.74, -0.42], 0.22))], 0.1), or2(at2(box2(0.2, 0.07, 0.02), -0.36, 0.1), at2(box2(0.07, 0.2, 0.02), -0.36, 0.1), at2(disc2(0.1), 0.26, 0), at2(disc2(0.1), 0.5, 0.2))) },
          'Work and music': { Play: poly2([[-0.5, -0.72], [0.76, 0], [-0.5, 0.72]]), Pause: sym2(at2(box2(0.19, 0.68, 0.08), 0.36, 0)), Stop: box2(0.6, 0.6, 0.12), Next: or2(poly2([[-0.76, -0.6], [-0.06, 0], [-0.76, 0.6]]), poly2([[-0.1, -0.6], [0.6, 0], [-0.1, 0.6]]), at2(box2(0.1, 0.6, 0.04), 0.68, 0)),
            Speaker: or2(poly2([[-0.8, 0.26], [-0.8, -0.26], [-0.46, -0.26], [-0.02, -0.66], [-0.02, 0.66], [-0.46, 0.26]]), arc2(0, 0, 0.36, -42, 42, 0.09), arc2(0, 0, 0.72, -42, 42, 0.09)), Note: or2(at2(ell2([0, 0], [0.3, 0.22]), -0.46, -0.6, 15), at2(ell2([0, 0], [0.3, 0.22]), 0.42, -0.42, 15), rod2([-0.24, -0.55], [-0.24, 0.5], 0.08), rod2([0.64, -0.37], [0.64, 0.68], 0.08), poly2([[-0.32, 0.36], [0.72, 0.54], [0.72, 0.84], [-0.32, 0.66]])),
            Power: or2(cut2(ring2(0.64, 0.13), at2(box2(0.33, 0.5, 0), 0, 0.8)), at2(box2(0.13, 0.42, 0.1), 0, 0.5)), Plus: plus, Minus: box2(0.72, 0.2, 0.08), Cross: at2(plus, 0, 0, 45), Check: or2(rod2([-0.62, 0], [-0.18, -0.46], 0.17), rod2([-0.18, -0.46], [0.64, 0.5], 0.17)),
            Enter: or2(rod2([0.62, 0.56], [0.62, -0.14], 0.13), rod2([0.62, -0.14], [-0.3, -0.14], 0.13), poly2([[-0.26, 0.28], [-0.84, -0.14], [-0.26, -0.56]])), Undo: or2(arc2(0.06, -0.06, 0.54, -80, 180, 0.13), poly2([[-0.88, -0.04], [-0.48, -0.6], [-0.08, -0.04]])),
            Save: cut2(box2(0.7, 0.7, 0.1), or2(at2(box2(0.34, 0.18, 0.02), 0, 0.5), at2(box2(0.44, 0.24, 0.04), 0, -0.38))), Mail: cut2(box2(0.84, 0.58, 0.1), sym2(rod2([0.66, 0.34], [0, -0.12], 0.075))), Home: or2(poly2([[-0.88, 0.04], [0.88, 0.04], [0, 0.82]]), cut2(at2(box2(0.58, 0.4, 0.04), 0, -0.34), at2(box2(0.17, 0.32, 0.02), 0, -0.54))),
            Search: or2(at2(ring2(0.44, 0.13), -0.16, 0.18), rod2([0.2, -0.2], [0.64, -0.64], 0.16)), Lock: or2(cut2(at2(box2(0.6, 0.44, 0.1), 0, -0.36), at2(disc2(0.14), 0, -0.34)), sym2(rod2([0.36, 0.26], [0.36, 0], 0.11)), arc2(0, 0.26, 0.36, 0, 180, 0.11)) }
        };
      })();
      function keySign(name) { for (var g in KEY_SIGNS) if (Object.prototype.hasOwnProperty.call(KEY_SIGNS[g], name)) return KEY_SIGNS[g][name]; return null; }
      function scaled2(f, r) { return function (x, y) { return f(x / r, y / r) * r; }; }

      // Top styles: rings [mm inwards, mm above or below the height] from the side wall to the flat field in the middle; less: how much smaller the field is
      var KEY_TOPS = [
        { n: 'Flat' },
        { n: 'Pillow', less: 1.6, rings: [0, 1, 2, 3, 4, 5, 6].map(function (i) { var a = i / 6 * TAU / 4; return [3.2 * (1 - Math.cos(a)), -2.4 * (1 - Math.sin(a))]; }) },
        { n: 'Gem cut', less: 1.6, rings: [[0, -2.6], [2.6, 0]] },
        { n: 'Keyboard', less: 1.6, base: 4.6, rings: [[2.2, -0.9], [2.45, -0.3], [3, 0]] },
        { n: 'Two steps', less: 1.8, rings: [[0, -2.2], [0.5, -1.7], [2.2, -1.7], [2.2, -0.5], [2.7, 0]] },
        { n: 'Raised rim', less: 1.5, rings: [[0, 0.7], [0.5, 1.2], [1.2, 1.2], [1.6, 0]] }
      ];
      var KEY_TOP_NAMES = KEY_TOPS.map(function (t) { return t.n; });
      function crossing(l) { // the first two edges of a closed loop that cross, or null
        var n = l.length, i, j;
        function side(a, b, c) { return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); }
        for (i = 0; i < n; i++) for (j = i + 2; j < n; j++) {
          if (i === 0 && j === n - 1) continue;
          var a = l[i], b = l[i + 1], c = l[j], d = l[(j + 1) % n];
          if (Math.max(a[0], b[0]) < Math.min(c[0], d[0]) || Math.max(c[0], d[0]) < Math.min(a[0], b[0]) || Math.max(a[1], b[1]) < Math.min(c[1], d[1]) || Math.max(c[1], d[1]) < Math.min(a[1], b[1])) continue;
          if (side(a, b, c) * side(a, b, d) <= 0 && side(c, d, a) * side(c, d, b) <= 0) return [i, j];
        }
        return null;
      }
      // Moves an outline up to `most` mm inwards, less where the shape is too narrow for it (ears, star points). Returns f(share of the way).
      function shrinker(loop, g, most) {
        var N = normals(loop), n = loop.length, pass, i;
        var D = loop.map(function (q, i) { var d = 0, was = g(q[0], q[1]); while (d < most) { var v = g(q[0] + N[i][0] * (d + 0.2), q[1] + N[i][1] * (d + 0.2)); if (v > was - 0.08) break; was = v; d += 0.2; } return d >= most - 0.01 ? most : Math.max(0.15, d * 0.8); });
        function even() { for (var pass = 0; pass < 2; pass++) for (i = 0; i < 2 * n; i++) { var a = pass ? (2 * n - 1 - i) % n : i % n, b = pass ? (a + 1) % n : (a + n - 1) % n; D[a] = Math.min(D[a], D[b] + 0.6 * Math.hypot(loop[a][0] - loop[b][0], loop[a][1] - loop[b][1])); } }
        even();
        function at(t) { return loop.map(function (q, i) { return [q[0] + N[i][0] * D[i] * t, q[1] + N[i][1] * D[i] * t]; }); }
        for (pass = 0; pass < 80; pass++) { // where edges meet, those corners move less; if that is not enough, all of them
          var hit = crossing(at(1)) || crossing(at(0.7)) || crossing(at(0.35));
          if (!hit) break;
          if (pass > 60) D = D.map(function (d) { return d * 0.8; }); else { hit.forEach(function (e) { D[e] *= 0.7; D[(e + 1) % n] *= 0.7; }); even(); }
        }
        return at;
      }
      // The rings of a button's outside from its foot to the flat field on top: [[loop, y], ...]
      function topRings(loop, g, h, top) {
        var most = Math.max.apply(null, top.rings.map(function (r) { return r[0]; })), at = shrinker(loop, g, most);
        return (top.base ? [[loop, top.base]] : []).concat(top.rings.map(function (r) { return [r[0] ? at(r[0] / most) : loop, h + r[1]]; }));
      }

      // ---- The design of each button, from the settings for all buttons and the visitor's changes to single ones (p.caps, JSON) ----
      var MIXED_FACES = [1, 2, 6, 3, 9, 4, 11, 7, 5, 8, 10], KEY_LOW = 11.4, KEY_HIGH = 18, KEY_SMALL = 20, KEY_BIG = 36;
      function readCaps(text) { var v = null; try { v = JSON.parse(text || '{}'); } catch (e) { v = null; } return v && typeof v === 'object' ? v : {}; }
      function onAll(p, i) { // what the setting for all buttons puts on button i
        var d = Math.round(p.deco || 0), w = String(p.word === undefined ? 'WASD' : p.word).replace(/\s/g, '');
        return d === 0 ? (w ? 'letter:' + w[i % w.length] : 'blank') : d === 1 ? 'face:' + (Math.round(p.cap) === 6 ? 5 : 1) : d === 2 ? 'face:' + MIXED_FACES[i % 11] : d === 3 ? 'sign:' + ['Up', 'Left', 'Down', 'Right'][i % 4] : d < 8 ? 'sign:' + ['Heart', 'Star', 'Flower', 'Paw'][d - 4] : 'blank';
      }
      function capOf(p, i, all) {
        var o = (all || readCaps(p.caps))[i], k = {};
        if (!o || typeof o !== 'object') o = {};
        function num(v, own, lo, hi, whole) { v = typeof v === 'number' && isFinite(v) ? v : own; return clamp(whole ? Math.round(v) : v, lo, hi); }
        k.s = num(o.s, p.cap, 0, SHAPES.length - 1, true); k.t = num(o.t, p.top || 0, 0, KEY_TOPS.length - 1, true);
        k.z = num(o.z, p.size, KEY_SMALL, KEY_BIG); k.h = num(o.h, p.height, KEY_LOW, KEY_HIGH); k.q = num(o.q, 0, 0, 3, true);
        k.on = typeof o.on === 'string' ? o.on : onAll(p, i);
        var set = SETS[Math.round(p.set)][1], own = p.cCap === undefined || p.cCap < 0 ? set[i % set.length] : Math.round(p.cCap);
        k.c = num(o.c, own, 0, COLORS.length - 1, true);
        var cut = k.on.indexOf(':'), kind = k.kind = cut < 0 ? 'blank' : k.on.slice(0, cut), what = k.what = cut < 0 ? '' : k.on.slice(cut + 1);
        var dark = [C.ink, C.navy, C.cocoa, C.berry, C.grape, C.blue, C.teal].indexOf(k.c) >= 0, light = [C.snow, C.cream].indexOf(k.c) >= 0;
        k.auto = kind === 'letter' || kind === 'face' ? (dark ? C.cream : C.ink) : dark ? C.cream : light ? C.pink : C.snow;
        if (kind === 'figure') { var f = FIG_NAMES.indexOf(what); k.auto = f < 0 ? 0 : FIGS[f].own[0]; }
        k.m = num(o.m, kind !== 'face' && kind !== 'figure' && p.cMark >= 0 ? p.cMark : k.auto, 0, COLORS.length - 1, true);
        return k;
      }
      function cheeksOn(c) { return c === C.pink ? C.cherry : C.pink; } // pink cheeks would vanish on a pink keycap
      // Puts k.on on the flat field of button i: r is half the upright square that fits there, y its height, at [x, y] its middle.
      function dressKey(M, bone, i, k, r, y, at, draft) {
        var turn = k.q * 90, g, n;
        if (k.kind === 'letter') { var text = k.what.slice(0, 5); if (text) { var l = moved(letters(text, r * 1.15, r * 1.75), 0, 0, turn); if (l.length) M.add('mark' + i, bone, hex(k.m), shift(chunk(l, y - 0.4, y + 0.8, text.length > 2 ? 0.12 : 0.25), [at[0], 0, -at[1]])); } }
        else if (k.kind === 'face') { n = Math.round(+k.what); if (n >= 1 && n < FACES.length) addFace(M, bone, i, n, r * 0.98, y, at, turn, k.m); M.entries.forEach(function (e) { if (e.name === 'cheeks' + i) e.color = hex(cheeksOn(k.c)); }); }
        else if (k.kind === 'sign') { if (g = keySign(k.what)) M.add('mark' + i, bone, hex(k.m), plate('sign' + k.what + r.toFixed(3), scaled2(g, r), r * 1.12, y - 0.4, y + 0.8, { cell: 0.2, min: 0.3, top: 0.2, at: at, turn: turn })); }
        else if (k.kind === 'figure') { n = FIG_NAMES.indexOf(k.what); if (n >= 0) addFigure(M, bone, i, n, Math.min(1.25, r * 1.1 / footOf(n, draft)), [at[0], y, -at[1]], turn, k.m, draft); }
      }
