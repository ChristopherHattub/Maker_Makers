      // =======================================================================
      // Bakery Bread (source: tools/food-v2/bakery-bread.js): ten breads with spreads, sprinkles, faces and hats.
      // =======================================================================
      var BREADS = ['Toast', 'Croissant', 'Pretzel', 'Baguette', 'Round loaf', 'Cinnamon roll', 'Bagel', 'Melon bun', 'Bear bun', 'Milk loaf'], SPREADS = ['Nothing', 'Butter', 'Jam', 'Chocolate', 'Icing', 'Honey', 'Avocado', 'Fried egg'], BAKES = ['Golden', 'Light', 'Dark', 'Chocolate', 'Strawberry', 'Matcha'], TOASTS = ['Square', 'Heart', 'Cat', 'Bear', 'Star'], NIBBLES = ['Whole', 'One bite'];
      var BAKE_COLORS = ['#e3a04f', '#f2c988', '#b3662f', C.cocoa, C.pink, C.lime], CRUMB = ['#fff0cf', '#fff6e3', '#f3d9ae', '#a9714b', '#ffd9e4', '#e6f5bd'], SPREAD_COLORS = [C.cream, C.custard, C.red, C.cocoa, C.sugar, '#ffb52e', C.lime, C.sugar];
      function toastShape(k, R) {
        if (k === 1) return [wide2(at2(heart2(R * 0.98), 0, -R * 0.02), R * 0.08), [0, 0.12]];
        if (k === 4) return [wide2(at2(star2(5, R * 0.92, R * 0.56), 0, -R * 0.04), R * 0.16), [0, -0.03]];
        var sq = melt2([at2(box2(R * 0.78, R * 0.76, R * 0.2), 0, -R * 0.12), sym2(at2(ell2([0, 0], [R * 0.5, R * 0.36]), R * 0.4, R * 0.5))], R * 0.08);
        if (k === 2) return [or2([at2(box2(R * 0.84, R * 0.72, R * 0.34), 0, -R * 0.18), wide2(sym2(poly2([[R * 0.22, R * 0.3], [R * 0.74, R * 0.1], [R * 0.68, R * 0.78]])), R * 0.08)]), [0, -0.26]];
        if (k === 3) return [melt2([at2(box2(R * 0.84, R * 0.72, R * 0.34), 0, -R * 0.18), sym2(at2(disc2(R * 0.28), R * 0.58, R * 0.56))], R * 0.06), [0, -0.26]];
        return [sq, [0, -0.22]];
      }
      function curveOf(P, n) { // a smooth line through the points
        var out = [], i, j; function at(i) { return P[clamp(i, 0, P.length - 1)]; }
        for (i = 0; i < P.length - 1; i++) for (j = 0; j < n; j++) { var t = j / n, a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); out.push([0, 1].map(function (q) { return 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t); })); }
        out.push(P[P.length - 1]); return out;
      }
      function buildBread(p, draft) {
        var M = new Model(), k = Math.round(p.kind), R = p.size / 2, s = R / 34, cook = new Cook(M, draft, p.size * 1.05), bake = Math.round(p.bake), crust = tint(p.cCrust, 0) === tint(-1, 0) || p.cCrust < 0 ? (typeof BAKE_COLORS[bake] === 'string' ? BAKE_COLORS[bake] : hex(BAKE_COLORS[bake])) : tint(p.cCrust, 0), crumb = p.cCrumb < 0 ? CRUMB[bake] : tint(p.cCrumb, 0), dark = (bake === 3 && p.cCrust < 0) || p.cCrust === C.cocoa || p.cCrust === C.ink || p.cCrust === C.nori;
        var sp = Math.round(p.spread), spC = p.cSpread < 0 ? (typeof SPREAD_COLORS[sp] === 'string' ? SPREAD_COLORS[sp] : hex(SPREAD_COLORS[sp])) : tint(p.cSpread, 0), face = Math.round(p.face), PF = p.puff, bite = k === 0 && Math.round(p.bite) ? biteAt(42, R * 0.98, R * 0.36) : null, ts = k === 0 ? Math.round(p.toast) : 0;
        var tall = [4, 5, 7, 8, 9].indexOf(k) >= 0, body, g = null, top, fc = [0, 0], fs, line, W = R * 1.15, D = R * 1.15, key, i, extra = [], area = R * (k === 3 ? 1.3 : k === 9 ? 1.12 : 1.08), smoothB = null;
        key = [k, R, PF, ts, bite ? 1 : 0].join();
        var lift = cook.plate(p.plate, area, p.cPlate); cook.at = [0, lift, 0];
        function add(name, color, kk, f, lo, hi, o) { cook.add(name, 'bread', color, [key, kk].join(), f, lo, hi, o); }
        if (k === 0) {
          var A = toastShape(ts, R), h0 = 9 * s * PF; g = A[0]; fc = A[1]; top = h0 + 0.7 * s; fs = R * 0.28;
          var out0 = flatly(g, 0, h0, 2.6 * s); body = function (x, y, z) { var d = out0(x, y, z); return d > 2 ? d : Math.max(d, (g(x, -z) + 0.9 * s - y) * 0.707); };
          add('crust', crust, 'c', without(body, bite, 0.4), [-W, 0, -W], [W, h0 + 1, W]);
          smoothB = flatly(function (u, v) { return g(u, v) + 3.6 * s; }, h0 - 1.4, top, 0.8 * s); add('crumb', crumb, 'b', without(smoothB, bite, 0.31), [-W, h0 - 1.4, -W], [W, top + 0.5, W], { prop: 0 });
          if (bite) add('crumbSide', crumb, 'bs', without(grow(body, -1.7), bite, -0.35), [-W, 0, -W], [W, h0, W]);
          body = smoothB; g = (function (g) { return function (u, v) { return g(u, v) + 3.6 * s; }; })(g);
        } else if (k === 1) { // a crescent, thick in the middle, wrapped in steps
          var ra = R * 0.72, cv = -R * 0.34, cy1 = R * 0.3 * PF; fc = [0, 0.38]; fs = R * 0.165; top = cy1 + R * 0.42 * PF; W = R * 1.25;
          var step = function (t) { var q = Math.abs(t) * 3.3 + 0.18, w = Math.floor(q), f = q - w; return Math.pow(0.76, w) * (0.93 + 0.13 * smooth(0, 0.8, 1 - f)); };
          body = function (x, y, z) { var u = x, v = -z - cv, a = Math.atan2(u, v), t = a / 2.05, r = Math.hypot(u, v), e = Math.max(Math.abs(t) - 1, 0) * 2.05 * ra, w = R * 0.42 * step(clamp(t, -1, 1)); return Math.max((Math.hypot(r - ra, (y - w * 0.72 * PF) / PF, e) - w) * 0.72, -y); };
          smoothB = body; add('crust', crust, 'c', body, [-W, 0, -W], [W, top + 2, W]);
        } else if (k === 2) {
          var rr = R * 0.17 * Math.sqrt(PF), PZ = curveOf([[0.46, -0.66], [0.24, -0.36], [0, -0.04], [-0.26, 0.4], [-0.56, 0.62], [-0.84, 0.36], [-0.76, -0.16], [-0.44, -0.6], [0, -0.76], [0.44, -0.6], [0.76, -0.16], [0.84, 0.36], [0.56, 0.62], [0.26, 0.4], [0, -0.04], [-0.24, -0.36], [-0.46, -0.66]].map(function (q) { return [q[0] * R, q[1] * R]; }), 5);
          var L = line2(PZ, 0), fat = function (u, v) { return rr + R * 0.075 * Math.exp(-Math.pow(u / (R * 0.32), 4) - Math.pow((v + R * 0.76) / (R * 0.3), 4)); }; fc = [0, -0.76]; fs = R * 0.14; top = rr * 1.8 + R * 0.12;
          body = function (x, y, z) { var w = fat(x, -z), d = L(x, -z), k2 = 1 + 0.18 * Math.exp(-(x * x + (z - R * 0.04) * (z - R * 0.04)) / (R * R * 0.03)); return Math.max(Math.hypot(d, (y - w * 0.74) / k2) - w, -y) * 0.86; }; smoothB = body;
          add('crust', crust, 'c', body, [-W, 0, -W], [W, top + 2, W]); g = function (u, v) { return L(u, v) - rr; };
        } else if (k === 3) {
          var bx = R * 1.32, bz = R * 0.4; W = bx + 2; D = bz + R * 0.3; g = box2(bx, bz, bz * 0.98); fs = R * 0.2; body = puff(g, bz * 0.98, bz * 0.86 * PF, bz * 0.62 * PF); top = bz * 1.48 * PF; var bb = body; body = function (x, y, z) { return Math.max(bb(x, y, z), -y); }; smoothB = body;
          add('crust', crust, 'c', body, [-W, 0, -D], [W, top + 1, D]);
          var cuts = [-0.86, -0.48, -0.1, 0.28, 0.66].filter(function (o) { return !face || Math.abs(o + 0.1) > 0.5; });
          add('slashes', crumb, 'sl' + (face > 0), onTop(body, or2(cuts.map(function (o) { return at2(ell2([0, 0], [bz * 0.74, bz * 0.17]), (o + 0.1) * R, 0, 56); })), 0.7, 1), [-W, top * 0.5, -D], [W, top + 1.5, D], { prop: 0, cell: 0.42 });
        } else if (k === 6) {
          var ho = R * 0.3, rw = (R * 0.96 - ho) / 2; g = function (u, v) { return Math.abs(Math.hypot(u, v) - (R * 0.96 + ho) / 2) - rw; }; body = puff(g, rw, rw * 0.92 * PF, rw * 0.66 * PF); top = rw * 1.58 * PF; fc = [0, -(R * 0.96 + ho) / 2 / R]; fs = R * 0.2; var b6 = body; body = function (x, y, z) { return Math.max(b6(x, y, z), -y); }; smoothB = body;
          add('crust', crust, 'c', body, [-W, 0, -W], [W, top + 1, W]);
        } else if (k === 9) { // three humps in a tin-shaped loaf
          var lx = R * 1.05, lz = R * 0.56, lh = R * 0.72 * PF; W = lx + R * 0.16; D = lz + R * 0.16; top = lh + R * 0.36 * PF; fs = R * 0.24;
          var side = function (x, z) { return box2(lx, lz, R * 0.16)(x, z); }, humps = [-1, 0, 1].map(function (o) { return ell([o * lx * 0.655, lh * 0.98, 0], [lx * 0.42, R * 0.37 * PF, lz * 1.06]); });
          body = function (x, y, z) { var q = side(x, z), box = Math.max(q, y - lh, -y), d = smin(box, smin(humps[1](x, y, z), Math.min(humps[0](x, y, z), humps[2](x, y, z)), 1.5 * s), 2 * s); return Math.max(d, -y); }; smoothB = function (x, y, z) { return Math.max(side(x, z), y - lh); };
          add('crust', crust, 'c', body, [-W, 0, -D], [W, top + 2, D]);
        } else { // round and tall
          var H = R * [0, 0, 0, 0, 0.98, 0.72, 0, 0.98, 1.04][k] * PF, rb = R * (k === 5 ? 0.92 : 0.96); top = H; fs = R * (k === 5 ? 0.24 : 0.27);
          body = k === 5 ? turned(function (y) { return rb * (0.97 + 0.03 * Math.sin(y / H * Math.PI)); }, H, 4 * s) : domed(turned(function (y) { var t = clamp(y / H, 0, 1); return rb * (t < 0.3 ? 0.9 + 0.1 * Math.sin(t / 0.3 * Math.PI / 2) : Math.sqrt(Math.max(1 - Math.pow((t - 0.3) / 0.705, 2.3), 0.0004))); }, H, 2 * s), rb, H, 0.3, 2.3);
          smoothB = body;
          if (k === 5) { // the roll: a groove that winds to the middle, over the top and once down the side
            var turns = R * 0.235, sp5 = function (x, z) { var r = Math.hypot(x, z), a = Math.atan2(z, x) / TAU, q = r / turns - a; return Math.abs(q - Math.round(q)) * turns; };
            body = function (x, y, z) { var d = smoothB(x, y, z); if (d > 3 || y < H - 7 * s) return d; return smax(d, 2.1 * s - Math.hypot(sp5(x, z), Math.max(H - 0.4 * s - y, 0) * 0.8) - 4 * s * smooth(rb * 0.78, rb * 0.9, Math.hypot(x, z)), 1 * s); };
            add('cinnamon', p.cSwirl < 0 ? hex(C.cocoa) : tint(p.cSwirl, 0), 'cin', function (x, y, z) { return Math.max(sp5(x, z) - 1.9 * s, Math.abs(y - H + 3.2 * s) - 1.4 * s, Math.hypot(x, z) - rb * 0.9); }, [-W, H - 6 * s, -W], [W, H, W], { prop: 0, cell: 0.45 });
          }
          if (k === 7) { var m7 = body; body = function (x, y, z) { var d = m7(x, y, z); if (d > 3 || d < -4 || y < H * 0.3) return d; var P7 = R * 0.34, a = Math.abs(saw((x + z) / P7 / 1.414 * 0.5 * 1.414) * P7 * 0.5), b = Math.abs(saw((x - z) / P7 / 1.414 * 0.5 * 1.414) * P7 * 0.5); return d + 1.9 * s * (1 - smooth(0.4 * s, 2.4 * s, Math.min(a, b))) * (face && z > 0 && Math.abs(x) < fs * 2.2 && y < H * 0.45 + fs ? 0 : 1); }; }
          add('crust', crust, ['c', k === 7 && face > 0].join(), body, [-W, 0, -W], [W, top + 1, W]);
          if (k === 4 && (!sp || sp === 1)) { // flour-white cuts like a wheat ear
            var cut4 = or2([at2(ell2([0, 0], [R * 0.045, R * 0.6]), 0, 0)].concat([-0.34, -0.06, 0.22].map(function (v) { return sym2(at2(ell2([0, 0], [R * 0.05, R * 0.21]), R * 0.2, v * R + R * 0.1, -48)); })));
            add('slashes', crumb, 'sl' + (face > 0), onTop(body, at2(cut4, 0, R * 0.12), 0.7, 1.2), [-W, H * 0.62, -W], [W, H + 1.5, W], { prop: 0, cell: 0.42 });
          }
          if (k === 8) { var ey = topOf(body, R * 0.58, 0); add('ears', crust, 'e', mirrorX(ell([R * 0.6, ey + R * 0.1, 0], [R * 0.25, R * 0.25, R * 0.17])), [-R, ey - R * 0.25, -R * 0.3], [R, ey + R * 0.4, R * 0.3]); add('earsIn', crumb, 'ei', mirrorX(ell([R * 0.6, ey + R * 0.1, R * 0.12], [R * 0.15, R * 0.15, R * 0.09])), [-R, ey - R * 0.15, 0], [R, ey + R * 0.3, R * 0.3], { prop: 0.8 }); }
        }
        fs *= p.faceSize; var fy = tall ? (k === 9 ? R * 0.42 * PF : k === 5 ? top * 0.5 : top * 0.48) : 0, skin = body, cover;
        if (tall && k !== 9 && k !== 5) { }
        // ---- what is spread on it ----
        var guard = function (x, z) { return tall && face && z > 0 && Math.abs(x) < fs * 1.95 ? fy + fs * 0.95 : -9; }, B0 = [-W - 3, 0, -D - 3], B1 = [W + 3, top + 6 * s, D + 3];
        if (k === 9 || k === 3) { B0 = [-W - 3, 0, -D - 3]; B1 = [W + 3, top + 6 * s, D + 3]; } else { B0 = [-W - 3, 0, -W - 3]; B1 = [W + 3, top + 6 * s, W + 3]; }
        var pat = sp === 1, egg = sp === 7, smear = sp && !pat && !egg, sth = (tall ? 2.1 : 1.4) * s, faceKey = [face > 0, fs].join();
        if (smear && k === 5) { // icing in a zigzag, so the swirl still shows
          var P5 = R * 0.34; add('spread', spC, 'zig' + sp, onTop(smoothB, function (u, v) { return Math.max((Math.abs((((v + Math.abs(((u / (R * 0.36)) % 2 + 2) % 2 - 1) * R * 0.2) / P5) % 1 + 1) % 1 - 0.5) * P5) * 0.86 - 2.5 * s, Math.hypot(u, v) - R * 0.78); }, 1.7 * s, 4.4 * s), [-W, top - 5.3 * s, -W], [W, top + 2.4 * s, W], { prop: 0, cell: 0.45 });
        } else if (smear) {
          if (k === 0) { var wob = function (u, v) { var a = Math.atan2(v, u); return g(u, v) + (2.6 + 1 * Math.sin(a * 5 + 1) + 0.6 * Math.sin(a * 9)) * s; }; skin = flatly(wob, top - 1, top + sth, 1 * s); add('spread', spC, 'sp' + sp, without(skin, bite, 1), [-W, top - 1, -W], [W, top + sth + 0.5, W], { prop: 0 }); top += sth; }
          else {
            var run = wavy(k === 3 ? 11 : 9, Math.round(p.seed) + 2, (tall ? 0.24 : 0.2) * top), l0 = top * (tall ? 0.76 : 0.74), cc = grow(k === 7 || k === 5 ? smoothB : body, sth);
            skin = cc; add('spread', spC, ['sp', p.seed, tall ? faceKey : ''].join(), function (x, y, z) { var d = cc(x, y, z); return d > 3 ? d : smax(d, (Math.max(l0 - run(Math.atan2(z / (D / W), x) + 3), guard(x, z)) - y) * 0.75, 1); }, [B0[0], top * 0.2, B0[2]], [B1[0], top + sth + 1, B1[2]]); top += sth;
          }
        }
        var spotX = k === 0 ? 0 : k === 3 ? (face ? R * 0.74 : 0) : k === 6 ? 0 : 0, spotZ = tall ? 0 : k === 0 ? -(face ? R * (ts === 4 ? 0.42 : 0.3) : 0) : k === 1 ? -R * 0.42 : k === 6 ? -(R * 0.96 + R * 0.3) / 2 : k === 2 ? 0 : 0; if (k === 0 && ts === 1 && face) spotZ = R * 0.5; if (k === 3) spotZ = -bz * 0.2; if (k === 9) spotX = 0;
        if (pat || egg) {
          var q0 = egg ? (tall ? 0.52 : k === 0 ? (face ? 0.3 : 0.5) : 0.27) * R : (tall ? 0.42 : k === 0 ? (face ? 0.25 : 0.34) : 0.25) * R, by = topOf(body, spotX, spotZ), melt = polar2(function (a) { return q0 * (1 + 0.13 * Math.sin(a * 3 + 1) + 0.08 * Math.sin(a * 5)); }); if (k === 3) q0 *= 0.9;
          if (egg && k === 0 && !face) { spotZ = 0; }
          var pud = onTop(k === 7 || k === 5 ? smoothB : body, function (u, v) { return melt(u - spotX, v + spotZ); }, (egg ? 1.8 : 1) * s, 1.4); add('spread', egg ? hex(C.sugar) : spC, ['pud', sp, spotX, spotZ].join(), without(pud, bite, 1), [spotX - q0 * 1.3, Math.max(by - q0 * 1.2, top * 0.25), spotZ - q0 * 1.3], [spotX + q0 * 1.3, top + 3 * s, spotZ + q0 * 1.3], { cell: 0.45 });
          if (egg) add('yolk', '#ffb52e', ['yolk', spotX, spotZ].join(), ell([spotX, by + 1.2 * s, spotZ], [q0 * 0.48, q0 * 0.36, q0 * 0.48]), [spotX - q0, by - 0.5 * s, spotZ - q0], [spotX + q0, by + q0 * 0.5 + 1, spotZ + q0], { prop: 0 });
          else add('butter', p.cSpread < 0 ? hex(C.lemon) : spC, ['pat', spotX, spotZ].join(), put(block(q0 * 0.5, q0 * 0.44, q0 * 0.5, 1.2 * s), [spotX, by - 0.2 * s, spotZ], 0, 1, 0, 24), [spotX - q0, by - 1, spotZ - q0], [spotX + q0, by + q0 * 0.6 + 1, spotZ + q0], { prop: 0 });
        }
        cover = without(skin, bite, 1);
        var ink = smear && !tall ? spC : crust, F = tall ? { at: [0, fy, frontAt(smoothB, 0, fy)], tilt: k === 9 ? 0 : k === 5 ? 0 : 16 } : { at: [fc[0] * R, topOf(skin, fc[0] * R, -fc[1] * R), -fc[1] * R], tilt: 90 };
        if (k === 1 || k === 3) { var aw = k === 1 ? R * 0.4 : bz * 0.95, ay = k === 1 ? aw * 0.72 * PF : bz * 0.62 * PF, az = k === 1 ? -R * 0.38 : 0; F = { at: [0, 0, 0], tilt: 48 }; for (i = 0; i < 90; i++) { var o9 = i / 90 * R, q9 = [0, ay + o9 * Math.sin(48 * DEG), az + o9 * Math.cos(48 * DEG)]; F.at = q9; if (skin(q9[0], q9[1], q9[2]) >= 0) break; } F.back = 9 * s; fc = [0, -F.at[2] / R]; }
        cook.face('bread', tall ? smoothB : skin, F, fs, face, [key, smear, ink === crust].join(), { light: ink === hex(C.cocoa) || (dark && ink === crust && k > 0), cheeks: ink === hex(C.pink) || ink === hex(C.red) ? '#ff9db8' : undefined, deep: k === 1 ? 2.2 : 1.1 });
        var kind = Math.round(p.sprinkles);
        if (kind) {
          var spots = strew(cover, W, k === 3 || k === 9 ? D : W, Math.round(p.many), 3.2 * s, Math.round(p.seed), function (x, y, z) {
            if (y < top * (tall ? 0.66 : 0.5) || (k === 0 && g(x, -z) > -(smear ? 5 : 1.6) * s) || (bite && bite(x, -z) < 2.4 * s)) return false;
            if ((pat || egg) && Math.hypot(x - spotX, z - spotZ) < q0 * 1.25) return false; if (p.hat > 0 && tall && Math.hypot(x, z) < R * 0.42 * p.hatSize) return false; if (smear && tall && y < guard(x, z) + 2 * s) return false; if (smear && k !== 0 && k !== 5 && y < l0 + s) return false; // only on the spread, not beside it
            return !face || (tall ? z < 0 || y > fy + fs * 1.1 || Math.abs(x) > fs * 2.2 : Math.abs(x - fc[0] * R) > fs * 2.05 + s || Math.abs(-z - fc[1] * R) > fs * 0.95 + s);
          }, k === 1 ? 0.55 : 1);
          if (k === 1) spots.forEach(function (q) { q[1] -= 0.7 * s; }); // the steps of the croissant are uneven
          cook.sprinkle('bread', cover, spots, kind, 1.05 * s, kind === 5 ? [hex(dark ? C.custard : C.cocoa)] : kind === 6 ? [hex(C.sugar)] : kind === 7 ? [hex(C.custard)] : [hex(C.red), hex(C.lemon), hex(C.sky)], [key, sp, p.many, p.seed, faceKey, p.hat > 0].join());
        }
        var hz = tall ? 0 : k === 0 ? -R * (ts === 1 ? 0.42 : ts === 4 ? 0.5 : 0.36) : k === 1 ? -(fc[1] * R + fs * 0.95) : k === 6 ? -(R * 0.96 + R * 0.3) / 2 : k === 2 ? 0 : -R * 0.18, hs = R * (tall ? 0.36 : k === 0 ? 0.29 : 0.24);
        cook.hat('bread', k === 5 || k === 7 ? function (x, y, z) { return smoothB(x, y, z) - (smear ? sth : 0); } : skin, [0, hz], hs * p.hatSize, k === 8 && (p.hat > 8.5 && p.hat < 10.5) ? 0 : p.hat, [key, smear].join(), { spread: R * (k === 5 ? 0.6 : k === 2 ? 0.2 : k === 1 ? 0.3 : tall ? 0.52 : 0.42), ear: crust });
        if (k !== 2 && k !== 1) cook.limbs('bread', k === 0 ? out0 : smoothB, tall ? top * 0.3 : top * 0.61, 4 * s, p.limbs, crust, key, { stance: R * (k === 0 && (ts === 1 || ts === 4) ? 0.2 : 0.34) });
        return layOut(M, [['bread']], lift, area);
      }
//#page
      function kindIs(l) { return function (p) { return l.indexOf(Math.round(p.kind)) >= 0; }; }
      var PARAMS = [
        choice('Bread', 'kind', 'Bread', BREADS), choice('Bread', 'toast', 'Toast shape', TOASTS, 0, { showIf: kindIs([0]) }), choice('Bread', 'bake', 'Dough', BAKES), slider('Bread', 'size', 'Size', ' mm', 45, 120, 1, 72), slider('Bread', 'puff', 'Height', '×', 0.8, 1.25, 0.05, 1),
        choice('Bread', 'face', 'Face', FACES, 1), slider('Bread', 'faceSize', 'Face size', '×', 0.7, 1.15, 0.05, 1, { showIf: hasFace }), choice('Bread', 'hat', 'Hat', HATS, 0), slider('Bread', 'hatSize', 'Hat size', '×', 0.7, 1.4, 0.05, 1, { showIf: function (p) { return p.hat > 0; } }), choice('Bread', 'limbs', 'Arms and feet', LIMBS, 1, { showIf: kindIs([0, 3, 4, 5, 6, 7, 8, 9]) }),
        choice('Toppings', 'spread', 'Spread', SPREADS, 1), choice('Toppings', 'sprinkles', 'Sprinkles', SPRINKLES, 0), slider('Toppings', 'many', 'How many', '', 5, 90, 1, 45, { showIf: function (p) { return p.sprinkles > 0; } }), slider('Toppings', 'seed', 'Shuffle', '', 1, 40, 1, 3, { slider: true, showIf: function (p) { return p.sprinkles > 0 || p.spread > 0; } }), choice('Bread', 'bite', 'Bites', NIBBLES, 0, { showIf: kindIs([0]) }), choice('Bread', 'plate', 'Served on', PLATES)
      ], PAINTS = [['Crust', 'cCrust'], ['Inside', 'cCrumb'], ['Spread', 'cSpread'], ['Cinnamon', 'cSwirl'], ['Plate', 'cPlate']];
      window.MM_GENERATOR = foodPage({
        build: buildBread, tilt: 38, code: 'MM-150', category: 'FOOD // BREAD', title: 'Bakery Bread', fileName: 'Bread', view: [18, 34], faceView: [6, 34], hatView: [14, 26], table: 1.6, minFrame: 62, openGroups: ['Bread', 'Toppings'], hint: 'Tap the bread to play with it', words: ['Fresh baked!', 'Toasty!', 'Warm and cosy!', 'Bread time!', 'Yum!', 'Let\'s get this bread!'],
        partNames: { crust: 'Crust', crumb: 'Inside', crumbSide: 'Bitten inside', slashes: 'Cuts', cinnamon: 'Cinnamon', ears: 'Ears', earsIn: 'Inside of the ears', spread: 'Spread', yolk: 'Egg yolk', butter: 'Butter' }, parameters: PARAMS, paints: PAINTS,
        looks: looksOf(PARAMS, PAINTS, [['Butter toast', {}], ['Croissant', { kind: 1, spread: 0, face: 3 }], ['Salty pretzel', { kind: 2, bake: 2, spread: 0, sprinkles: 6, many: 60 }], ['Bear bun', { kind: 8, spread: 0, face: 1, limbs: 2 }], ['Cinnamon roll', { kind: 5, spread: 4, face: 2 }], ['Jam heart', { toast: 1, spread: 2, face: 7 }], ['Baker\'s loaf', { kind: 4, spread: 0, hat: 3, face: 4, limbs: 2 }], ['Baguette', { kind: 3, spread: 0, face: 12, limbs: 0 }],
          ['Melon bun', { kind: 7, bake: 5, spread: 0, face: 3 }], ['Milk loaf', { kind: 9, spread: 0, face: 1, bake: 1 }], ['Sesame bagel', { kind: 6, spread: 0, sprinkles: 7, face: 6 }], ['Breakfast toast', { spread: 7, face: 0, limbs: 0, plate: 1 }], ['Kitty toast', { toast: 2, spread: 0, face: 5 }], ['Choco croissant', { kind: 1, spread: 3, sprinkles: 6, face: 0, bake: 0 }], ['Party bun', { kind: 8, bake: 4, hat: 5, face: 2, limbs: 3, spread: 0 }], ['Avocado toast', { spread: 6, sprinkles: 5, face: 8, bite: 1, limbs: 0 }]]),
        cats: [{ key: 'kind', label: 'Breads', items: BREADS }, { key: 'toast', label: 'Toast shapes', items: TOASTS, show: kindIs([0]) }, { key: 'bake', label: 'Dough', items: BAKES }, { key: 'spread', label: 'Spreads', items: SPREADS }, { key: 'sprinkles', label: 'Sprinkles', items: SPRINKLES }, { key: 'bite', label: 'Bites', items: NIBBLES, show: kindIs([0]) }],
        own: function (p, k) { var b = Math.round(p.bake); return { cCrust: [C.golden, C.dough, C.toast, C.cocoa, C.pink, C.lime][b], cCrumb: C.cream, cSpread: [C.cream, C.custard, C.red, C.cocoa, C.sugar, C.orange, C.lime, C.sugar][Math.round(p.spread)], cSwirl: C.cocoa }[k]; },
        react: { kind: ['drop', null, ['star', 'heart'], 0.1], toast: ['spin', null, ['star']], bake: ['wobble', null, ['spark']], spread: ['wobble', null, ['drop']], sprinkles: ['hop', /^sprinkles/, ['star']], many: ['hop', /^sprinkles/], puff: ['swell'], bite: ['wobble', null, ['heart']] },
        surprise: function (v) { return { hat: Math.random() < 0.6 ? 0 : v.hat, plate: Math.random() < 0.6 ? 0 : v.plate, bite: 0, face: Math.max(1, v.face), sprinkles: Math.random() < 0.5 ? 0 : v.sprinkles, cCrust: -1, cCrumb: -1, cSpread: -1, cSwirl: -1, cPlate: -1 }; }
      });
