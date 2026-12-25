      // =======================================================================
      // Ice Cream Parlor (source: tools/food-v2/ice-cream-parlor.js): scoops and soft serve in cones and cups, and pops on a stick.
      // As separate pieces every scoop is flat underneath and the cone prints rim down; loose pegs join them. Pops print lying on their back.
      // =======================================================================
      var TREATS = ['Scoops', 'Soft serve', 'Popsicle', 'Choc bar', 'Paw pop', 'Melon pop'], HOLDERS = ['Waffle cone', 'Sugar cone', 'Cake cone', 'Paper cup', 'Sundae glass'], MIXES = ['Neapolitan', 'Mint and choc', 'Rainbow', 'Berry', 'Citrus', 'Chocolate', 'Cotton candy', 'Vanilla'];
      var MIX_COLORS = [[C.pink, C.cream, C.cocoa, C.cream], [C.mint, C.cocoa, C.mint, C.cream], [C.sky, C.lemon, C.pink, C.lilac], [C.grape, C.pink, C.red, C.lilac], [C.orange, C.lemon, C.lime, C.cream], [C.cocoa, C.toast, C.cocoa, C.cream], [C.sky, C.pink, C.lilac, C.sky], [C.cream, C.cream, C.cream, C.cream]];
      var SAUCES = ['None', 'Chocolate', 'Strawberry', 'Caramel', 'Marshmallow'], SAUCE_OWN = [C.cocoa, C.cocoa, C.red, C.golden, C.sugar], EXTRAS = ['None', 'Cherry', 'Wafer roll', 'Chocolate stick', 'Cookie', 'Heart pick'], BITS = ['Smooth', 'Chocolate chips', 'Cookie bits', 'Berry bits'], WHO = ['Top one', 'Every one'], WAYS = ['Separate pieces', 'One piece'];
      function isPop(t) { return t > 1; }
      function buildPop(M, cook, p, treat, draft) { // drawn lying on its back, then stood up for the picture
        var W = p.size * 0.5, s = W / 24, H = W * [0, 0, 3, 3, 2.5, 2.25][treat] * p.tall, T = 9.5 * s, mix = MIX_COLORS[Math.round(p.mix)], stickL = 30 * s, key = [treat, W, H].join(), g, face = Math.round(p.face), i;
        // v runs up the pop, 0 at its foot
        if (treat === 2) g = at2(function (u, v) { return Math.max(box2(W, H / 2, W * 0.32)(u, v), Math.hypot(Math.max(Math.abs(u) - W * 0.02, 0), Math.max(v - (H / 2 - W), 0)) - W) ; }, 0, H / 2);
        else if (treat === 3) g = at2(box2(W, H / 2, W * 0.55), 0, H / 2);
        else if (treat === 4) g = melt2([at2(box2(W * 0.8, H * 0.34, W * 0.5), 0, H * 0.34), at2(ell2([0, 0], [W * 1.12, W * 0.92]), 0, H - W * 1.02)], 3 * s);
        else g = function (u, v) { return wide2(poly2([[-W * 0.98, H * 0.86], [W * 0.98, H * 0.86], [W * 0.24, H * 0.1], [-W * 0.24, H * 0.1]]), W * 0.2)(u, v); };
        var flip = function (f) { return function (u, v) { return f(u, v); }; }, body = puff(flip(g), 5.5 * s, T * 0.62, T * 0.42), top = T * 1.04, E = W * 1.4, c1 = tint(p.cScoop, treat === 5 ? C.red : treat === 3 ? C.cream : treat === 4 ? mix[2] : mix[0]);
        cook.tip = 90; cook.at = [0, stickL, 0]; // lying: up is -z; standing: up is y
        var lo = [-E, 0, -H - 4], hi = [E, top + 2, 4], bone = 'pop';
        cook.at[2] = -T * 0.5;
        var bite = p.bitten >= 1 ? biteAt(0, 0, W * 0.52) : null, B = bite ? function (u, v) { return bite(u - W * 0.95, v - H * 0.93); } : null;
        if (treat === 2) {
          var n = 3; for (i = 0; i < n; i++) (function (i) { var y0 = H * i / n, y1 = H * (i + 1) / n; cook.add('ice' + i, bone, p.cScoop >= 0 && !i ? c1 : hex(mix[i]), [key, i, p.bitten].join(), without(function (x, y, z) { var w = 1.1 * s * Math.sin(x / (5 * s) + i); return Math.max(body(x, y, z), i ? y0 - w - 0.05 + z : -9, i < n - 1 ? -z - y1 + 1.1 * s * Math.sin(x / (5 * s) + i + 1) - 0.05 : -9); }, B, 0), lo, hi); })(i);
          cook.add('grooves', bone, hex(C.sugar), key, onTop(body, function (u, v) { return Math.max(sym2(rod2([W * 0.5, H * 0.16], [W * 0.5, H * 0.72], 1.5 * s, 1.5 * s))(u, v), face && v > H * 0.36 ? 1 : -9); }, 0.5, 0.8), [-W, T * 0.4, -H], [W, top + 2, 0], { prop: 0, cell: 0.4 });
        } else if (treat === 3) {
          cook.add('ice0', bone, c1, [key, p.bitten].join(), without(grow(body, -1.5 * s), B, 0), lo, hi);
          cook.add('shell', bone, tint(p.cSauce, C.cocoa), [key, p.bitten].join(), without(body, B, 1.6 * s), lo, hi);
          cook.add('grooves', bone, hex(C.cream), [key, face > 0, p.bitten].join(), without(onTop(body, function (u, v) { var q = ((v - u * 0.45) / (8.5 * s)); return Math.max(Math.abs(((q % 1) + 1) % 1 - 0.5) * 7.6 * s - 0.9 * s, Math.abs(u) - W * 0.92, face ? v - H * 0.42 : -9); }, 0.6, 0.8), B, 1), [-W, T * 0.3, -H], [W, top + 2, 0], { prop: 0, cell: 0.4 });
        } else if (treat === 4) {
          cook.add('ice0', bone, c1, key, body, lo, hi);
          var cy2 = H - W * 1.02; cook.flat('pads', bone, hex(C.sugar), [key, face > 0].join(), face ? sym2(or2(at2(disc2(W * 0.17), W * 0.28, H - W * 0.36), at2(disc2(W * 0.16), W * 0.74, H - W * 0.6))) : or2(sym2(at2(ell2([0, 0], [W * 0.19, W * 0.24]), W * 0.26, cy2 + W * 0.48)), sym2(at2(ell2([0, 0], [W * 0.17, W * 0.21]), W * 0.72, cy2 + W * 0.22)), at2(melt2([disc2(W * 0.3), sym2(at2(disc2(W * 0.2), W * 0.24, -W * 0.16))], 3), 0, cy2 - W * 0.16)), H * 1.2, top - 2.5 * s, top + 1, 0.5);
        } else {
          cook.add('ice0', bone, c1, key, function (x, y, z) { return Math.max(body(x, y, z), -z - H * 0.74); }, lo, hi);
          cook.add('white', bone, hex(C.cream), key, function (x, y, z) { return Math.max(body(x, y, z), H * 0.735 + z, -z - H * 0.84); }, lo, hi);
          cook.add('green', bone, hex(C.leaf), key, function (x, y, z) { return Math.max(body(x, y, z), H * 0.835 + z); }, lo, hi);
          var pips = [[-0.5, 0.6], [0.52, 0.62], [0, 0.3], [0.02, 0.66], [-0.24, 0.45], [0.26, 0.44]].slice(0, 6); cook.flat('pips', bone, hex(C.ink), [key, face > 0].join(), or2(pips.filter(function (q) { return !face || q[1] > 0.59 || q[1] < 0.35; }).map(function (q) { return at2(ell2([0, 0], [1.3 * s, 2 * s]), q[0] * W, q[1] * H); })), H, top - 2.5 * s, top + 0.9, 0.3);
        }
        cook.add('stick', bone, tint(p.cCone, C.dough), key, function (x, y, z) { return Math.max(slab(function (u, v) { return at2(box2(5 * s, stickL * 0.75, 5 * s), 0, 0)(u, v); }, 2.6 * s, 0.8)(x, z - stickL * 0.25, y - 2.4 * s), -y); }, [-6 * s, 0, -stickL * 0.55], [6 * s, 6 * s, stickL + 2], { cell: 0.42 });
        if (Math.round(p.sprinkles)) cook.sprinkle(bone, body, strew(function (x, y, z) { return body(x, y, z - H / 2); }, W, H / 2, Math.round(p.count * 0.7), 3.1 * s, 3, function (x, y, z) { var v = H / 2 - z; return v > H * 0.7 && !(B && B(x, v) < 2) || !face && v > H * 0.5 && !(B && B(x, v) < 2); }).map(function (q) { return [q[0], q[1], q[2] - H / 2, q[3], q[4]]; }), Math.round(p.sprinkles), 1.1 * s, [hex(C.sky), hex(C.lemon), hex(C.pink)], [key, face > 0, p.count, p.bitten].join());
        var fv = H * [0, 0, 0.52, 0.6, 0.36, 0.5][treat];
        cook.face(bone, body, { at: [0, topOf(body, 0, -fv), -fv], tilt: 90 }, W * (treat === 5 ? 0.33 : 0.4) * p.faceSize, face, key, { light: treat === 3 && p.cSauce < 0 });
        M.L.print = { pop: [[0, T * 0.5, 0], -90] };
        return M;
      }
      function buildIceCream(p, draft) {
        var M = new Model(), r = p.size / 2, s = r / 26, cook = new Cook(M, draft, p.size * 1.9), treat = Math.round(p.treat), hold = Math.round(p.hold), sep = Math.round(p.way) === 0, mix = MIX_COLORS[Math.round(p.mix)], lift = 0, face = Math.round(p.face), i, bones = [];
        if (isPop(treat)) return buildPop(M, cook, p, treat, draft);
        var pointed = hold < 2, hc = r * [2.5, 2.7, 1.55, 1.25, 1.75][hold] * p.tall, rt = r * [0.92, 0.86, 0.92, 1.02, 1.05][hold], rp = 4 * Math.max(1, s * 0.9), fit = 0.2, deep = 7.5 * s, dome0 = r * 0.62;
        var coneC = tint(p.cCone, [C.golden, C.toast, C.dough, C.sky, C.sugar][hold]), key = [hold, r, hc, sep].join(), area = r * 1.25;
        lift = cook.plate(p.plate, area, p.cPlate);
        var stand = pointed ? 1 : 0, sink = r * 0.2, foot = pointed ? 3 * s : 0; // the tip sits in a little stand
        function socket(f, y, down) { return sep ? function (x, yy, z) { var q = rp + fit - Math.hypot(x, z); return Math.max(f(x, yy, z), down ? Math.min(q, yy - (y - deep - 0.6) + q * 1.05) : Math.min(q, deep + 0.6 + q * 1.05 - (yy - y))); } : f; }
        // ---- cone or cup ----
        var tip = 5.5 * s, shape;
        if (hold === 0 || hold === 1) {
          var N = hold === 0 ? 9 : 16, bare = function (y) { return tip + (rt - tip) * Math.pow(clamp(y / hc, 0, 1), 0.94); }, C1 = turned(bare, hc, 1.2);
          shape = function (x, y, z) { var d = C1(x, y, z); if (d > 2 || d < -3) return d; var a = Math.atan2(z, x) / TAU * N, v = y / hc * (hold ? 9 : 5.2), band = y > hc * 0.86 ? 0 : 1, l = hold ? Math.abs(saw(a)) : Math.min(saw(a + v), saw(a - v)); return d + (hold ? 0.8 : 1.15) * s * band * (1 - smooth(0.1, 0.26, l)) - (band || y > hc - 0.4 ? 0 : 0.9 * s * smooth(hc * 0.86, hc * 0.9, y)); };
        } else if (hold === 2) {
          var step = hc * 0.56; shape = any([turned(function (y) { return rt * lerp(0.62, 0.74, y / step); }, step, 0.8), put(turned(function (y) { return rt * lerp(0.76, 1, clamp(y / (hc * 0.24), 0, 1)); }, hc - step + hc * 0.04, 1), [0, step - hc * 0.04, 0])], 0.5);
          var smoothC = shape; shape = function (x, y, z) { var d = smoothC(x, y, z), a = Math.atan2(z, x); return d > 2 || d < -3 ? d : d + (y < step * 0.86 && y > 2 * s ? 0.8 * s * smooth(0.55, 0.75, saw(a / TAU * 12)) : 0); };
        } else if (hold === 3) shape = turned(function (y) { return rt * lerp(0.74, 1, y / hc); }, hc, 0.9);
        else shape = turned(function (y) { return rt * profile([[0, 0.7], [0.07, 0.66], [0.16, 0.24], [0.27, 0.2], [0.4, 0.42], [0.62, 0.76], [1, 1]], y / hc, 1); }, hc, 0.9);
        var y0 = lift + (stand ? foot : 0), top0 = hc; cook.at = [0, y0, 0];
        bones.push(['cone', pointed && sep ? [0, 0, 0] : [0, stand ? -foot : 0, 0]]);
        cook.add('cone', 'cone', coneC, key, socket(shape, hc, true), [-rt * 1.12, 0, -rt * 1.12], [rt * 1.12, hc + 0.5, rt * 1.12], pointed && !sep ? {} : { prop: hold === 4 ? 0.95 : 0.85 });
        if (hold === 3) cook.add('stripes', 'cone', hex(C.sugar), key, function (x, y, z) { var d = shape(x, y, z), a = Math.atan2(z, x) / TAU * 14; return d > 2 || d < -3 ? Math.abs(d) : Math.max(Math.abs(d) - 0.5, (saw(a) - 0.5) * r * 0.22, y - hc * 0.95, hc * 0.06 - y); }, [-rt * 1.1, 0, -rt * 1.1], [rt * 1.1, hc, rt * 1.1], { prop: 0, cell: 0.45 });
        if (stand) { // a ring that holds the cone
          var hs = hc * 0.34, Rs = Math.max(r * 0.74, tip + 9 * s), inner = function (y) { return bare(Math.max(y - foot, 0)) + (sep ? 0.45 : -0.6); }, sh = turned(function (y) { return lerp(Rs, bare(y) + 4 * s, smooth(0, hs, y)); }, hs, 1);
          cook.at = [0, lift, 0]; bones.push(['stand']);
          cook.add('stand', 'stand', tint(p.cStand, C.pink), [key, 'st'].join(), sep ? function (x, y, z) { return Math.max(sh(x, y, z), y > foot - 0.4 ? inner(y) - Math.hypot(x, z) : -9); } : sh, [-Rs - 1, 0, -Rs - 1], [Rs + 1, hs + 1, Rs + 1]);
          cook.at = [0, y0, 0];
        }
        if (hold > 1 && p.limbs > 0) cook.limbs('cone', shape, hc * (hold === 2 ? 0.8 : 0.5), 4 * s, p.limbs, tint(p.cCone, C.toast), key, { stance: rt * 0.38 });
        // ---- ice cream ----
        var y = hc - (sep ? 0 : sink), cnt = treat === 1 ? 1 : Math.round(p.scoops), all = Math.round(p.who) === 1, sauceK = Math.round(p.sauce), bits = Math.round(p.bits), topF = null, topY = 0, hT = 0, last;
        for (i = 0; i < cnt; i++) {
          last = i === cnt - 1; var g = Math.pow(0.95, i), q = r * g, c0 = q * 0.5, flat = last ? 99 : c0 + q * 0.78, bone = 'scoop' + i, id = [key, i, last, treat, p.swirls].join(), f, env, h;
          bones.push([bone, [0, -y - (stand ? foot : 0), 0]]); cook.at = [0, y0 + y, 0];
          if (treat === 1) {
            h = r * 2.35 * p.swirlH; var pitch = h / (p.swirls + 0.6);
            env = turned(function (yy) { return q * (0.98 - 0.86 * Math.pow(yy / h, 1.12)) + 0.12 * q; }, h, 1.4 * s);
            f = (function (env, h) { return function (x, yy, z) { var a = Math.atan2(x, z) / TAU, t = ((yy / pitch - a) % 1 + 1) % 1, k = clamp(1.25 - yy / h, 0.25, 1); return (env(x, yy, z) - 0.17 * q * k * (Math.sqrt(Math.max(1 - Math.pow(2 * t - 1, 2), 0)) - 0.72)) * 0.8; }; })(env, h);
          } else {
            h = Math.min(c0 + q, flat); var B0 = ball([0, c0, 0], q), wobA = i * 2.1;
            f = (function (B0, q, flat, wobA) { return function (x, yy, z) { var d = B0(x, yy, z), a = Math.atan2(z, x), skirt = Math.hypot(Math.hypot(x, z) - q * (0.92 + 0.045 * Math.sin(a * 5 + wobA) + 0.03 * Math.sin(a * 11 + 2 * wobA)), (yy - q * 0.13) * 1.05) - q * 0.17; d = smin(d, skirt, q * 0.1); return flat < 90 ? Math.max(d, yy - flat) : d; }; })(B0, q, flat, wobA);
            env = B0;
          }
          var solid = socket(f, 0, false); if (!last) solid = socket(solid, h, true);
          cook.add('ice' + i, bone, i === 0 && p.cScoop >= 0 ? tint(p.cScoop, 0) : hex(mix[treat === 1 ? 2 : i]), id, solid, [-q * 1.2, sep ? 0 : -q * 0.55, -q * 1.2], [q * 1.2, h + 2, q * 1.2]);
          var fy = treat === 1 ? h * 0.33 : c0 + q * 0.12, fs = q * 0.33 * p.faceSize, showFace = face && (last || all), F = { at: [0, fy, frontAt(env, 0, fy)], tilt: treat === 1 ? 14 : 6, deep: 0 };
          if (showFace) cook.face(bone, treat === 1 ? grow(env, 0.03 * q) : f, F, fs, last || face === 7 ? face : [1, 3, 2, 4][i] === face ? 1 : [1, 3, 2, 4][i], id, treat === 1 ? { deep: 0.13 * q } : {});
          if (bits && treat === 0) {
            var bl = []; for (var j = 0; j < 46; j++) { var u = lerp(-0.25, last ? 0.85 : 0.6, (j + 0.5) / 46), a = j * GOLDEN + i, w = Math.sqrt(1 - u * u), P = [Math.sin(a) * w * q, c0 + u * q, Math.cos(a) * w * q]; if (P[1] < q * 0.36 || (showFace && P[2] > 0 && Math.abs(P[0]) < fs * 2.2 && Math.abs(P[1] - fy) < fs * 1.2) || (last && sauceK && P[1] > c0 + q * 0.2)) continue; bl.push(bits === 1 ? put(block(1.5 * s, 2 * s, 1 * s, 0.4 * s), [P[0], P[1] - s, P[2]], j * 40, 1, 0, a / DEG) : ell(P, [(1 + (j % 3) * 0.4) * s, 1.3 * s, (1.8 - (j % 3) * 0.4) * s])); }
            if (bl.length) cook.add('bits' + i, bone, hex([0, C.cocoa, C.ink, C.red][bits]), [id, bits, showFace > 0, fs, sauceK > 0].join(), herd(bl), [-q * 1.1, q * 0.2, -q * 1.1], [q * 1.1, h + 2, q * 1.1], { prop: 0, cell: 0.42 });
          }
          if (last) { topF = f; topY = y; hT = h; }
          y += h - (sep ? 0 : q * 0.06);
        }
        // ---- toppings on the last one ----
        var skin = topF, tid = [id, 'top', sauceK, p.drips].join(), bn = 'scoop' + (cnt - 1), qq = r * Math.pow(0.95, cnt - 1), runs = wavy(8, 4, qq * 0.42 * p.drips), sl = treat === 1 ? hT * 0.74 : qq * 1.02;
        cook.at = [0, y0 + topY, 0];
        var guard = function (x, yy, z) { return face && z > 0 && Math.abs(x) < fs * 1.9 ? fy + fs * 0.72 : -9; };
        if (sauceK) { skin = grow(topF, 1.25 * s); var coat = skin; cook.add('sauce', bn, tint(p.cSauce, SAUCE_OWN[sauceK]), [tid, face > 0, fs].join(), function (x, yy, z) { var d = coat(x, yy, z); return d > 3 ? d : smax(d, (Math.max(sl - runs(Math.atan2(x, z) + 3), guard(x, yy, z)) - yy) * 0.8, 1); }, [-qq * 1.25, 0, -qq * 1.25], [qq * 1.25, hT + 3, qq * 1.25]); }
        if (Math.round(p.sprinkles)) cook.sprinkle(bn, skin, strew(skin, qq, qq, Math.round(p.count), 3 * s, 3, function (x, yy, z) { return yy > Math.max(qq * 0.95, guard(x, yy, z) + 2) && Math.hypot(x, z) > (p.extra === 1 || p.hat > 0 ? qq * 0.3 : 0); }, 1.5), Math.round(p.sprinkles), 1.05 * s, [hex(C.sky), hex(C.lemon), sauceK === 2 ? hex(C.sugar) : hex(C.red)], [tid, p.count, face > 0, fs, p.hat > 0, p.extra].join());
        var ex = Math.round(p.extra), ty = topOf(skin, 0, 0), off = treat === 1 ? 0.3 : 0.5, ax = qq * off, az = -qq * 0.24, ay = topOf(skin, ax, az), K = [tid, ex].join();
        if (ex === 1 && !(p.hat > 0)) {
          var cr = 6.4 * s, cherry = ell([0, ty + cr * 0.62, 0], [cr, cr * 0.94, cr]);
          cook.add('cherry', bn, hex(C.red), K, cherry, [-cr * 1.2, ty - cr * 0.4, -cr * 1.2], [cr * 1.2, ty + cr * 2, cr * 1.2]);
          cook.add('cherryStem', bn, hex(C.leaf), K, path([[0, ty + cr * 1.3, 0, 1.2 * s], [1.4 * s, ty + cr * 2.1, 0, 1 * s], [4.4 * s, ty + cr * 2.9, 0, 1.2 * s]]), [-3 * s, ty + cr * 1.3, -3 * s], [7 * s, ty + cr * 3.3, 3 * s], { cell: 0.36 });
        } else if (ex === 2 || ex === 3) {
          var L = (ex === 2 ? 30 : 26) * s, w3 = (ex === 2 ? 3.6 : 4) * s, rod = put(ex === 2 ? function (x, yy, z) { return Math.max(Math.hypot(x, z) - w3, Math.abs(yy) - L) - 0.3; } : function (x, yy, z) { return Math.max(Math.hypot(x, z) - w3 + 0.9 * s * saw(Math.atan2(z, x) / TAU * 6), Math.abs(yy) - L) * 0.8; }, [ax, ay, az], -15);
          cook.add('stick', bn, hex(ex === 2 ? C.golden : C.cocoa), K, rod, [ax - 3 * s, ay - 7 * s, az - 8 * s], [ax + 16 * s, ay + L * 1.1, az + 8 * s]);
          if (ex === 2) cook.add('stickTwo', bn, hex(C.cocoa), K, function (x, yy, z) { var a = Math.atan2(z - az, x - ax) / TAU, t = (yy - ay) / (6.5 * s) + a; return Math.max(Math.abs(rod(x, yy, z)) - 0.45, (Math.abs(((t % 1) + 1) % 1 - 0.5) - 0.13) * 5 * s); }, [ax - 3 * s, ay - 3 * s, az - 8 * s], [ax + 16 * s, ay + L * 1.1, az + 8 * s], { prop: 0, cell: 0.4 });
        } else if (ex === 4) {
          var bis = put(slab(polar2(function (a) { return 12.5 * s + 0.5 * s * Math.cos(a * 16); }), 2.4 * s, 0.7), [ax, ay + 6 * s, az], -14);
          cook.add('cookie', bn, hex(C.golden), K, bis, [ax - 15 * s, ay - 4 * s, az - 4 * s], [ax + 17 * s, ay + 21 * s, az + 4 * s]);
          cook.add('cookieChips', bn, hex(C.cocoa), K, put(mirrorZ(slab(or2([[0, 4], [-6, 1], [5, -2], [6, 6], [-3, 8], [0, -4]].map(function (q) { return at2(disc2(1.6 * s), q[0] * s, q[1] * s); })), 3 * s, 0.4)), [ax, ay + 6 * s, az], -14), [ax - 15 * s, ay - 2 * s, az - 5 * s], [ax + 17 * s, ay + 21 * s, az + 5 * s], { prop: 0, cell: 0.4 });
        } else if (ex === 5) {
          var uy = ay + 19 * s; cook.add('pick', bn, hex(C.dough), K, cap([ax, ay - 4 * s, az], [ax, uy, az], 1.5 * s), [ax - 3 * s, ay - 4 * s, az - 3 * s], [ax + 3 * s, uy + 3 * s, az + 3 * s], { cell: 0.36, prop: 0 });
          cook.add('pickHeart', bn, hex(C.red), K, put(slab(heart2(9 * s), 3 * s, 2 * s), [ax, uy + 2 * s, az]), [ax - 11 * s, uy - 11 * s, az - 4 * s], [ax + 11 * s, uy + 13 * s, az + 4 * s]);
        }
        cook.hat(bn, skin, [0, 0], qq * 0.44 * p.hatSize, p.hat, K, { spread: qq * 0.55, ear: hex(mix[treat === 1 ? 2 : cnt - 1]) });
        // ---- pegs ----
        var nj = sep ? cnt : 0, pl = deep * 2 - 0.6;
        for (i = 0; i < nj; i++) { var b2 = 'peg' + i, jy = bones.filter(function (b) { return b[0] === 'scoop' + i; })[0][1][1]; cook.at = [0, lift, 0]; M.add(b2, b2, hex(C.dough), shift(keep(['peg', rp, pl].join(), function () { return lathe([[rp - 0.8, 0], [rp, 0.8], [rp, pl - 0.8], [rp - 0.8, pl]], 40); }), [0, lift - jy - pl / 2, 0])); bones.push([b2, [0, jy + pl / 2, 0]]); }
        M.L.print = {}; M.L.lift = lift;
        if (sep) { // everything flat on the bed
          var col = r * 2.45 + 5, at = 0; bones.forEach(function (b) {
            if (/^peg/.test(b[0])) return;
            var x = (at % 3) * col, z = Math.floor(at / 3) * col; at++;
            if (b[0] === 'cone' && pointed) M.L.print.cone = [[x, y0 + hc, z], 180]; else M.L.print[b[0]] = [[x, (b[1] ? b[1][1] : 0) - lift, z]];
          });
          bones.filter(function (b) { return /^peg/.test(b[0]); }).forEach(function (b, j) { M.L.print[b[0]] = [[j * (rp * 2 + 6), b[1][1] - lift, -r * 1.3 - rp - 5]]; });
          M.L.print.plate = [[-r * 3.2 - 14, 0, 0]];
        } else { bones.forEach(function (b) { M.L.print[b[0]] = [[0, -lift, 0]]; }); M.L.print.plate = [[area * 2.4 + 12, 0, 0]]; }
        return M;
      }
      function mirrorZ(f) { return function (x, y, z) { return f(x, y, Math.abs(z)); }; }
//#page
      function pop(p) { return p.treat > 1; }
      function cone(p) { return p.treat < 2; }
      function scoops(p) { return Math.round(p.treat) === 0; }
      function chosen(k) { return function (p) { return p[k] > 0; }; }
      var PARAMS = [
        choice('Ice cream', 'treat', 'Treat', TREATS), slider('Ice cream', 'scoops', 'Scoops', '', 1, 4, 1, 2, { slider: true, showIf: scoops }), choice('Ice cream', 'mix', 'Flavours', MIXES, 0, { showIf: function (p) { return [3, 5].indexOf(Math.round(p.treat)) < 0; } }), slider('Ice cream', 'size', 'Size', ' mm', 34, 76, 1, 50), slider('Ice cream', 'swirls', 'Swirls', '', 2, 6, 1, 4, { slider: true, showIf: function (p) { return Math.round(p.treat) === 1; } }), slider('Ice cream', 'swirlH', 'Swirl height', '×', 0.75, 1.2, 0.05, 0.95, { showIf: function (p) { return Math.round(p.treat) === 1; } }),
        choice('Cone', 'hold', 'Cone or cup', HOLDERS, 0, { showIf: cone }), slider('Cone', 'tall', 'Cone or pop length', '×', 0.75, 1.25, 0.05, 1), choice('Cone', 'way', 'Put together', WAYS, 0, { showIf: cone }), choice('Ice cream', 'bitten', 'Bite', ['Whole', 'One bite'], 0, { showIf: function (p) { return [2, 3].indexOf(Math.round(p.treat)) >= 0; } }),
        choice('Ice cream', 'face', 'Face', FACES, 1), slider('Ice cream', 'faceSize', 'Face size', '×', 0.7, 1.2, 0.05, 1, { showIf: hasFace }), choice('Ice cream', 'who', 'Who has a face', WHO, 0, { showIf: function (p) { return scoops(p) && p.scoops > 1 && p.face > 0; } }), choice('Ice cream', 'hat', 'Hat', HATS, 0, { showIf: cone }), slider('Ice cream', 'hatSize', 'Hat size', '×', 0.7, 1.4, 0.05, 1, { showIf: function (p) { return cone(p) && p.hat > 0; } }), choice('Ice cream', 'limbs', 'Arms and feet', LIMBS, 0, { showIf: function (p) { return cone(p) && p.hold > 1; } }),
        choice('Toppings', 'sauce', 'Sauce', SAUCES, 0, { showIf: cone }), slider('Toppings', 'drips', 'Drip length', '×', 0, 1.4, 0.1, 1, { showIf: function (p) { return cone(p) && p.sauce > 0; } }), choice('Toppings', 'sprinkles', 'Sprinkles', SPRINKLES), slider('Toppings', 'count', 'Sprinkle count', '', 10, 120, 5, 50, { showIf: chosen('sprinkles') }), choice('Toppings', 'extra', 'On top', EXTRAS, 1, { showIf: cone }), choice('Toppings', 'bits', 'Bits in the ice cream', BITS, 0, { showIf: scoops }), choice('Ice cream', 'plate', 'Served on', PLATES, 0, { showIf: cone })
      ], PAINTS = [['First scoop', 'cScoop'], ['Cone, cup or stick', 'cCone'], ['Sauce or coating', 'cSauce'], ['Cone stand', 'cStand'], ['Plate', 'cPlate']];
      window.MM_GENERATOR = foodPage({
        build: buildIceCream, tilt: 12, code: 'MM-146', category: 'FOOD // ICE CREAM', title: 'Ice Cream Parlor', fileName: 'Ice_Cream', view: [14, 12], faceView: [6, 6], hatWith: { extra: 0, scoops: 1 }, faceWith: { extra: 0, scoops: 1 }, limbsWith: { extra: 0, scoops: 1, hold: 3 }, plateWith: { scoops: 1 }, pieces: 4, table: 1.9, openGroups: ['Ice cream', 'Cone'], hint: 'Tap the ice cream to wobble it', words: ['Brrr!', 'So cool!', 'Double scoop!', 'Ice to meet you!', 'Sweet!'],
        partNames: { cone: 'Cone or cup', stripes: 'Cup stripes', stand: 'Cone stand', ice: 'Ice cream', bits: 'Bits', sauce: 'Sauce', cherry: 'Cherry', cherryStem: 'Cherry stem', stick: 'Stick', stickTwo: 'Wafer stripe', cookie: 'Cookie', cookieChips: 'Cookie chips', pick: 'Heart pick', pickHeart: 'Heart', peg: 'Peg', grooves: 'Pop pattern', shell: 'Chocolate coating', pads: 'Paw pads', white: 'White layer', green: 'Green layer', pips: 'Pips' }, parameters: PARAMS, paints: PAINTS,
        looks: looksOf(PARAMS, PAINTS, [['Double scoop', {}], ['Soft serve', { treat: 1, face: 3, extra: 0, hold: 2 }], ['Popsicle', { treat: 2, mix: 2, face: 1 }], ['Sundae', { hold: 4, scoops: 2, sauce: 1, sprinkles: 1, face: 2, extra: 2 }], ['Kitty cone', { scoops: 1, hat: 9, face: 5, mix: 3, extra: 0 }], ['Choc bar', { treat: 3, face: 4, bitten: 1 }], ['Paw pop', { treat: 4, face: 0, mix: 6 }], ['Melon pop', { treat: 5, face: 1 }],
          ['Tall tower', { scoops: 4, mix: 2, who: 1, face: 1, extra: 1 }], ['Mint chip cup', { hold: 3, mix: 1, bits: 1, face: 10, extra: 4 }], ['Unicorn swirl', { treat: 1, mix: 6, hat: 12, face: 3, sprinkles: 4, extra: 0, hold: 0 }], ['Strawberry drip', { scoops: 1, sauce: 2, mix: 7, face: 7, sprinkles: 3, extra: 0 }], ['Bunny cup', { hold: 3, scoops: 1, hat: 10, face: 1, mix: 7, extra: 0, limbs: 2 }], ['Holiday cone', { mix: 4, face: 12, extra: 5, sprinkles: 0 }], ['Cookies and cream', { mix: 7, bits: 2, extra: 4, face: 8, sauce: 1 }], ['Birthday cup', { hold: 3, hat: 5, sprinkles: 1, scoops: 1, mix: 6, face: 2, extra: 0, plate: 2 }]]),
        cats: [{ key: 'treat', label: 'Treats', items: TREATS }, { key: 'hold', label: 'Cones and cups', items: HOLDERS, show: cone, with: { scoops: 1 } }, { key: 'mix', label: 'Flavours', items: MIXES, show: function (p) { return [3, 5].indexOf(Math.round(p.treat)) < 0; }, with: { scoops: 3, extra: 0 } }, { key: 'sauce', label: 'Sauce', items: SAUCES, show: cone, with: { scoops: 1, extra: 0 } }, { key: 'extra', label: 'On top', items: EXTRAS, show: cone, with: { scoops: 1 } }, { key: 'sprinkles', label: 'Sprinkles', items: SPRINKLES, with: { scoops: 1, extra: 0 }, view: [14, 30] }, { key: 'bits', label: 'Bits', items: BITS, show: scoops, with: { scoops: 1, extra: 0, mix: 7 } }],
        own: function (p, k) { var t = Math.round(p.treat); return { cScoop: t === 3 ? C.cream : t === 5 ? C.red : MIX_COLORS[Math.round(p.mix)][t === 1 || t === 4 ? 2 : 0], cCone: t > 1 ? C.dough : [C.golden, C.toast, C.dough, C.sky, C.sugar][Math.round(p.hold)], cSauce: t === 3 ? C.cocoa : SAUCE_OWN[Math.round(p.sauce)], cStand: C.pink }[k]; },
        idle: ['wobble', 'nod', 'hop'], react: { treat: ['drop', null, ['star', 'heart'], 0.06], scoops: ['drop', /^scoop/, ['star'], 0.12], hold: ['hop', /^(cone|stand)/, ['star']], mix: ['wobble', /^(scoop|pop)/, ['drop']], sauce: ['nod', /^scoop/, ['drop']], extra: ['nod', /^scoop/, ['heart', 'star']], sprinkles: ['spin', /^(scoop|pop)/, ['star', 'spark']], bits: ['spin', /^scoop/, ['spark']], way: ['drop', null, ['star'], 0.12], bitten: ['wobble', null, ['heart']], swirls: ['spin'], swirlH: ['swell'], tall: ['swell'], who: ['nod', null, ['heart']] },
        tap: function (b, api, view) { var l = Object.keys(view.box).filter(function (q) { return /^(cone|scoop|pop)/.test(q); }); Stage.play('wobble', l, 0.06); Stage.burst(['heart', 'star', 'drop'], b, 8); Stage.knock([660, 780, 880]); Stage.say(pickOne(['Brrr!', 'So cool!', 'Sweet!', 'Ice to meet you!']), l[l.length - 1]); return true; },
        surprise: function (v) { return { hat: Math.random() < 0.6 ? 0 : v.hat, plate: Math.random() < 0.6 ? 0 : v.plate, face: Math.max(1, v.face), way: 0, treat: Math.random() < 0.5 ? 0 : v.treat, cScoop: -1, cCone: -1, cSauce: -1, cPlate: -1 }; }
      });
