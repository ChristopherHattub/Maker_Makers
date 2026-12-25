      // A clicking spinner printed in one go: a ring with teeth underneath rides on a toothed cone. Turn it and it clicks; the cap keeps it on.
      // The ring rests on a 45 degree slope, so nothing needs supports and the gap stays open.
      var CLICKS = [['#7cc7f5', '#ffd23f', '#ff5a7f', '#ffffff'], ['#ff8fc0', '#ffffff', '#b79cf0', '#ffd23f'], ['#ffd23f', '#ff5a7f', '#7cc7f5', '#ffffff'], ['#8fe0c0', '#ff9a3c', '#ffffff', '#ff8fc0'], ['#20242e', '#ffd23f', '#ffffff', '#ff8fc0'], ['#b79cf0', '#8fe0c0', '#ffd23f', '#ffffff']];
      var PAINTS = { cBase: /^base$/, cRing: /^ring$/, cCap: /^cap$/, cPattern: /^(stripes|dots)/ };
      //#sculpts star-puffy rosette
      var TURN = { v: 0, a: 0 };
      function buildClicker(p, draft) {
        var C = CLICKS[p.scheme], rn = p.rn, Ro = p.Ro, A = p.tooth, c = p.clear * 1.414, N = p.teeth, hf = Ro - rn + 5, R0 = Ro + 8, F = new Fig(p, draft, [-Ro - p.finLen - 6, Ro + p.finLen + 6, 0, 90, -Ro - p.finLen - 6, Ro + p.finLen + 6], 0.45), hc = 14;
        function tri(a) { var u = ((a / TAU * N) % 1 + 1) % 1; return A * (1 - Math.abs(2 * u - 1)); }
        function slope(r) { return hc + hf - (r - rn); }
        var yT = hc + hf + c + A + p.hr, lift = A + 1, capR = rn + 5.4;
        // Base: a party cone, wide side down, with the toothed slope on top and a neck through the ring
        function wide(y) { return lerp(R0, Ro + 2.4, clamp(y / (hc + 3), 0, 1)); }
        function foot(x, y, z) { var r = Math.hypot(x, z); return Math.max((r - wide(y)) * 0.95, y - (hc + 3), -y); }
        F.on('base').add('base', function (x, y, z) { var r = Math.hypot(x, z), a = Math.atan2(x, z); return Math.min(Math.max(r - wide(y), -y, (y - slope(Math.max(r, rn)) - tri(a) * clamp((r - rn) / 2, 0, 1)) * 0.68), Math.max(r - rn, y - yT - lift - 1, 1 - y)); }, C[0], { free: true, fine: 0.36 });
        F.R.bones.base.at = foot; F.R.bones.base.skin = 'base'; wrapOn(F, p.pattern, foot, wide, 1.4, hc + 1.4, C[1], { n: 10, fine: 0.4, skip: function (x, y, z) { return -9; } });
        // Ring: its underside follows the teeth, one gap higher
        var n = p.fins, len = p.finLen, kind = p.style;
        function plan(x, z) {
          var a = Math.atan2(x, z), r = Math.hypot(x, z), s = TAU / n, q = a - Math.round(a / s) * s, u = r * Math.sin(q), v = r * Math.cos(q), d = r - Ro; if (!kind) return d;
          var w = Math.min(Ro * Math.sin(Math.PI / n) * 0.95, 9);
          if (kind === 1) return Math.min(d, Math.max(Math.abs(u) - w * (Ro + len - v) / len, Ro * 0.5 - v) * 0.8);
          if (kind === 2) return Math.min(d, Math.hypot(u, v - Ro - len + w) - w, Math.max(Math.abs(u) - w, v - Ro - len + w, Ro * 0.5 - v));
          if (kind === 3) { var b = Math.min(w, len * 0.6); return Math.min(d, Math.hypot(u, v - Ro - len + b) - b, Math.max(Math.abs(u) - 2, v - Ro - len, Ro * 0.5 - v)); }
          if (kind === 4) return Math.min(d, function () { var t = clamp((r - Ro) / len, 0, 1), q2 = a - t * 0.6; q2 -= Math.round(q2 / s) * s; return Math.max(Math.abs(r * Math.sin(q2)) - w * (1 - t * 0.75), r - Ro - len, Ro * 0.5 - r) * 0.75; }());
          return Math.min(d, function () { var h = Math.min(w, len * 0.55); return heartFin(u / h, (v - Ro - len + h) / h) * h; }(), Math.max(Math.abs(u) - 2, v - Ro - len + 4, Ro * 0.5 - v));
        }
        var heartFin = baked(heart2(1), -3, -3, 3, 3, 0.05), flat = baked(plan, -Ro - len - 2, -Ro - len - 2, Ro + len + 2, Ro + len + 2, 0.3);
        F.on('ring').add('ring', function (x, y, z) { var r = Math.hypot(x, z), a = Math.atan2(x, z), under = r < Ro + 1.6 ? slope(r) + c + tri(a) * clamp((r - rn) / 2, 0, 1) : 0, low = r <= Ro ? under : slope(Ro) + c + tri(a) * clamp(1 - (r - Ro) / 3, 0, 1) + (r - Ro) * 1.05 + A * clamp((r - Ro) / 3, 0, 1), top = yT + Math.max(0, r - Ro) * clamp(1.05 - 0.55 * p.cup, 0.3, 1.05); return Math.max(flat(x, z), rn + p.clear + 0.1 - r, (low - y) * 0.68, (y - Math.max(top, low + 2.2)) * 0.68); }, C[1], { free: true, fine: 0.36 });
        // Beads on the rim of the ring, so fingers find it
        if (p.beads) { var l = []; for (var i = 0; i < n * 2; i++) { var a = (i + 0.5) / (n * 2) * TAU, r = (rn + Ro) / 2 + 1; if (r - capR < 2.4) r = capR + 2.2; l.push([ball([Math.sin(a) * r, yT, Math.cos(a) * r], 1.7), [Math.sin(a) * r, yT, Math.cos(a) * r], 1.8]); } F.on('ring').add('beads', crowd(l), C[2], { fine: 0.38, drop: 1 }); }
        // Cap: flares from the neck at 45 degrees
        var st = baked(off2(star2(5, capR * 1.2, capR * 0.72), 0.8), -20, -20, 20, 20, 0.15), ht = baked(heart2(capR * 1.06), -20, -20, 20, 20, 0.15); function capStar(x, z) { return st(x, -z); } function capHeart(x, z) { return ht(x, -z); }
        var y0 = yT + lift, ye = y0 + capR - rn; F.on('cap').add('cap', function (x, y, z) { var r = Math.hypot(x, z), g = p.cap === 2 ? capStar(x, z) : p.cap === 3 ? capHeart(x, z) : p.cap === 4 ? r - capR + 0.7 - 0.7 * Math.cos(Math.atan2(x, z) * 8) : r - capR; return Math.max(g, (r - rn - (y - y0)) * 0.707, y0 - y, y - ye - 3, (g + y - ye - 1.8) * 0.707); }, C[2], { free: true, fine: 0.38 });
        var ink = '#20242e', ct = ye + 3, s = capR * 0.1 + 0.42, o = { fine: 0.32, floor: ct - 0.5 };
        if (p.face) { F.add('eyes', both2(ell([capR * 0.36, ct, -s * 0.4], [s, 0.8, s * 1.15])), ink, o); F.add('shine', both2(ball([capR * 0.36 + s * 0.3, ct + 0.7, -s * 0.8], s * 0.36)), '#ffffff', { fine: 0.24, floor: ct }); F.add('mouth', function (x, y, z) { return Math.max(Math.abs(Math.hypot(x, z - s * 0.5) - s * 1.05) - 0.42, s * 0.75 - z, Math.abs(y - ct) - 0.8); }, ink, o); F.add('blush', both2(ell([capR * 0.62, ct, s * 1.1], [s * 0.95, 0.7, s * 0.62])), '#ff9dbb', o); }
        else F.add('star', put(blend('star-puffy'), [0, ct - 0.6, 0], 0, capR / 12.5, -90), C[3], { fine: 0.38, floor: ct - 0.6 });
        return F.done();
      }
      //#page
      holidayPage({
        code: 'MM-041', category: 'BIRTHDAY // FIDGETS', title: 'Party Popper Spinner', fileName: 'Party_Popper_Spinner', minFrame: 70, extra: { printCheckOptions: { bridgeGap: 1 } }, idle: ['hop'],
        partNames: Object.assign({ base: 'Cone', ring: 'Spinning ring', beads: 'Beads', cap: 'Cap', star: 'Star', eyes: 'Eyes', shine: 'Eye sparkle', mouth: 'Smile', blush: 'Cheeks' }, WRAP_NAMES),
        styles: { view: [20, 40], hint: 'Tap it to hear it click', cats: [{ key: 'style', label: 'Rings' }, { key: 'cap', label: 'Caps' }, { key: 'pattern', label: 'Patterns' }, { key: 'face', label: 'Faces' }, { key: 'beads', label: 'Beads' }, { key: 'scheme', label: 'Colors' }] },
        paints: [['Cone', 'cBase'], ['Ring', 'cRing'], ['Cap', 'cCap'], ['Pattern', 'cPattern']],
        parameters: [opt('Style', 'style', 'Ring', ['Plain', 'Star', 'Flower', 'Pompoms', 'Swirl', 'Hearts'], 2), opt('Style', 'cap', 'Cap', ['Round', 'Button', 'Star', 'Heart', 'Flower'], 4), opt('Style', 'pattern', 'Pattern', WRAPS, 2), opt('Style', 'face', 'Middle', ['Star', 'Smile'], 1), opt('Style', 'beads', 'Beads', ['No', 'Yes'], 1), opt('Style', 'scheme', 'Colors', ['Party', 'Candy', 'Sunny', 'Mint', 'Midnight', 'Lavender'], 0),
          num('Click', 'teeth', 'Clicks per turn', 6, 24, 12, '', 1), num('Click', 'tooth', 'Click strength', 0.5, 1.5, 0.9, ' mm', 0.1), num('Click', 'clear', 'Gap (raise it if the ring sticks)', 0.3, 0.7, 0.45, ' mm', 0.05), num('Ring', 'rn', 'Neck radius', 5, 10, 6, ' mm', 0.5), num('Ring', 'Ro', 'Ring radius', 13, 24, 16, ' mm', 1), num('Ring', 'hr', 'Ring height', 3, 9, 4, ' mm', 0.5), num('Ring', 'fins', 'Points', 5, 16, 8, '', 1, function (p) { return p.style > 0; }), num('Ring', 'finLen', 'Point length', 5, 18, 10, ' mm', 1, function (p) { return p.style > 0; }), num('Ring', 'cup', 'Points taper', 0, 1, 0.6, '', 0.1, function (p) { return p.style > 0; })],
        presets: [['Happy flower', {}], ['Shooting star', { style: 1, cap: 1, face: 0, scheme: 4, fins: 10, pattern: 3 }], ['Pompom party', { style: 3, scheme: 1, pattern: 6, cap: 4 }], ['Pinwheel', { style: 4, scheme: 2, pattern: 1, cap: 1 }], ['Ring of hearts', { style: 5, scheme: 5, fins: 7, pattern: 4, cap: 4, finLen: 11 }], ['Chunky ratchet', { teeth: 8, tooth: 1.3, Ro: 20, hr: 6, fins: 8, style: 2, scheme: 3 }], ['Smooth tick', { teeth: 20, tooth: 0.6, style: 0, scheme: 0, pattern: 7 }], ['Mini popper', { rn: 5, Ro: 13, hr: 3, finLen: 7, teeth: 10, tooth: 0.7, scheme: 1, style: 1, beads: 0 }]],
        tap: function () { TURN.v = 9; TURN.n = 0; return true; },
        tick: function (B, t, dt, rig, M) { if (!TURN.v || !B.ring) return false; var was = Math.floor(TURN.a / TAU * 12); TURN.a += TURN.v * dt; TURN.v *= Math.exp(-dt * 1.3); if (Math.floor(TURN.a / TAU * 12) !== was) Stage.knock([1400]); if (TURN.v < 0.5) { TURN.v = 0; TURN.a = 0; return false; } B.ring.multiply(M.b.makeRotationY(TURN.a)); return true; }
      }, buildClicker);
