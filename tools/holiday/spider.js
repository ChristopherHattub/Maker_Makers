      var SPIDER_COLORS = [['#6d3fb0', '#8a5fd0', '#ffd23f'], ['#2b2e3a', '#3d4150', '#e2263d'], ['#f28c28', '#ffb357', '#2b2e3a'], ['#eef2fb', '#d3dcf2', '#7cc7f5'], ['#4f9b45', '#7cc268', '#2b2e3a'], ['#ff8fc0', '#ffc1dc', '#ffffff']];
      function buildSpider(p, draft) {
        var C = SPIDER_COLORS[p.scheme], F = new Fig(p, draft, [-62, 62, 0, 70, -52, 40], 0.5);
        var ab = p.abdomen / 100, hd = p.head / 100, L = p.legLen / 100, T = p.legThick / 100;
        var rA = 17 * ab, rH = 11 * hd, zA = -rA * 0.72, zH = rH * 0.62 + 2, yA = rA * 0.8, yH = rH * 0.78;
        var body = ell([0, yA, zA], [rA, rA * (p.shape === 1 ? 0.86 : 0.96), rA * (p.shape === 1 ? 1.25 : 1.02)]);
        if (p.shape === 2) body = any([body, cap([0, yA * 1.25, zA - rA * 0.5], [0, yA * 1.75, zA - rA * 1.05], rA * 0.55, 1.6)], 6); // a pointed bottom
        if (p.fuzz) { var smoothBody = body; body = function (x, y, z) { var d = smoothBody(x, y, z); return d > 4 || d < -4 ? d : d - 0.75 * Math.max(0, Math.sin(x * 1.5 + Math.sin(y * 0.7)) * Math.sin(y * 1.4 + z * 0.4) * Math.sin(z * 1.5)); }; }
        F.on('body').add('abdomen', body, C[0]);
        F.on('head').add('head', ell([0, yH, zH], [rH * 1.08, rH, rH * 0.95]), C[1]);
        // Legs: up from the body at a steep angle to the knee, then down to a little foot.
        var legs = [], socks = [], n = p.pairs, i;
        for (i = 0; i < n; i++) {
          var t = n === 1 ? 0.5 : i / (n - 1), a = lerp(36, 146, t) * TAU / 360, s = Math.sin(a), c = Math.cos(a), r0 = rH * 0.55, k = 1 + 0.12 * Math.abs(2 * t - 1);
          var hip = [s * r0, 4.5, 1 + c * r0], knee = [s * (r0 + 15 * L * k), 5 + 19 * L * p.knee / 100, 1 + c * (r0 + 15 * L * k)], foot = [s * (r0 + 24 * L * k), 1.6 * T, 1 + c * (r0 + 24 * L * k)];
          legs.push(cap(hip, knee, 3 * T, 2.7 * T), ball(knee, 3.2 * T), cap(knee, foot, 2.6 * T, 2 * T), ell([foot[0], 0.6, foot[2]], [3.4 * T, 2.6 * T, 3.4 * T]));
          var m = [lerp(knee[0], foot[0], 0.45), lerp(knee[1], foot[1], 0.45), lerp(knee[2], foot[2], 0.45)], e = [lerp(knee[0], foot[0], 0.7), lerp(knee[1], foot[1], 0.7), lerp(knee[2], foot[2], 0.7)];
          socks.push(cap(m, e, 2.95 * T, 2.75 * T));
        }
        F.on('legs').add('legs', both2(any(legs)), C[1]);
        if (p.socks) F.add('socks', both2(any(socks)), C[2]);
        // Face
        F.on('head');
        var er = rH * 0.27 * p.eyeSize / 100, ey = yH + rH * 0.22;
        F.eyes(p.eyes, er * 1.35, ey, er, { color: p.scheme === 1 ? '#ff5a5a' : '#20242e' });
        if (p.extraEyes) { var small = []; for (i = 0; i < p.extraEyes; i++) { var q = i === 0 ? [er * 0.75, ey + er * 1.65] : i === 1 ? [er * 2.05, ey + er * 1.3] : [er * 2.75, ey + er * 0.35]; small.push(F.lay(ball([0, 0, 0], er * 0.42), q[0], q[1]), F.lay(ball([0, 0, 0], er * 0.42), -q[0], q[1])); } F.add('smallEyes', any(small), p.scheme === 1 ? '#ff5a5a' : '#20242e', { fine: 0.3 }); }
        if (p.mouth === 0 || p.mouth === 1) F.smile(0, yH - rH * 0.28, rH * 0.3, rH * 0.14, 0.75, p.scheme === 1 ? '#ffffff' : '#20242e');
        if (p.mouth === 1) F.add('fangs', any([-1, 1].map(function (s) { var o = F.front(s * rH * 0.17, yH - rH * 0.4); return cap([o[0], o[1], o[2]], [o[0], o[1] - rH * 0.2, o[2] - 0.2], 1, 0.6); })), '#ffffff', { fine: 0.3 });
        F.add('blush', any([-1, 1].map(function (s) { return F.lay(ell([0, 0, 0], [er * 0.62, er * 0.42, 0.7]), s * er * 2.5, ey - er * 1.25); })), '#ff9dbb', { fine: 0.35 });
        // A marking on top of the abdomen
        F.on('body');
        var g = null, w = rA * 0.55;
        if (p.mark === 1) g = heart2(w * 0.95);
        if (p.mark === 2) g = star2(5, w, w * 0.46);
        if (p.mark === 3) g = poly2([[-w * 0.6, w], [w * 0.6, w], [w * 0.14, 0], [w * 0.6, -w], [-w * 0.6, -w], [-w * 0.14, 0]]);
        if (p.mark === 4) { var sk = [[0, 0.12, 0.72], [0, -0.42, 0.42]], sock = [[-0.28, 0.06, 0.2], [0.28, 0.06, 0.2], [0, -0.26, 0.09]]; g = function (x, y) { var d = BIG, h = BIG; sk.forEach(function (q) { d = Math.min(d, Math.hypot(x - q[0] * w, y - q[1] * w) - q[2] * w); }); sock.forEach(function (q) { h = Math.min(h, Math.hypot(x - q[0] * w, y - q[1] * w) - q[2] * w); }); return Math.max(d, -h); }; }
        var shell = function (x, y, z) { return Math.max(body(x, y, z) - 0.8, -body(x, y, z) - 1.4); };
        if (g) F.add('marking', function (x, y, z) { return y < yA ? 9 : Math.max(shell(x, y, z), g(x, -(z - zA) - rA * 0.1) * 0.9); }, C[2], { fine: 0.35 });
        if (p.mark === 5) F.add('marking', function (x, y, z) { return Math.max(shell(x, y, z), Math.abs(((z - zA) / (rA * 0.5) + 10) % 1 - 0.5) * rA * 0.5 - rA * 0.11, yA * 0.35 - y); }, C[2], { fine: 0.4 });
        if (p.mark === 6) F.add('marking', function (x, y, z) { var a = Math.atan2(x, z - zA) * 7 / TAU, q = Math.round(a), up = [0.75, 1.2][Math.abs(q) % 2]; var o = [Math.sin(q / 7 * TAU) * rA * Math.cos(up * 0.9), yA + rA * Math.sin(up * 0.9) * 0.9, zA + Math.cos(q / 7 * TAU) * rA * Math.cos(up * 0.9)]; return Math.max(shell(x, y, z), Math.hypot(x - o[0], y - o[1], z - o[2]) - rA * 0.2); }, C[2], { fine: 0.4 });
        // Hat on the head
        var hy = yH + rH * 0.8, hr = rH * 0.62;
        if (p.hat === 1) {
          F.on('hat').add('hat', any([lathe([[0, hy - 3], [hr * 1.55, hy - 0.2], [hr * 1.6, hy + 0.7], [hr, hy + 1.6], [hr * 0.62, hy + rH * 0.75], [hr * 0.2, hy + rH * 1.5], [0, hy + rH * 1.62]])]), '#33264f', { reach: 1.4 });
          F.add('hatBand', lathe([[0, hy + 1.2], [hr * 1.08, hy + 1.2], [hr * 0.96, hy + 3.6], [0, hy + 3.6]]), '#ffd23f');
        }
        if (p.hat === 2) F.on('hat').add('bow', put(any([both2(ell([rH * 0.42, 0, 0], [rH * 0.42, rH * 0.32, rH * 0.2])), ball([0, 0, 0], rH * 0.2)], 0.6), [0, hy + rH * 0.2, zH * 0.95], 8), '#ff8fc0', { fine: 0.35 });
        if (p.hat === 3) { F.on('hat').add('hat', lathe([[0, hy - 3], [hr * 1.45, hy], [hr * 1.45, hy + 1.2], [hr * 0.9, hy + 1.2], [hr * 0.95, hy + rH * 0.95], [0, hy + rH * 0.95]]), '#2b2e3a', { reach: 1.4 }); F.add('hatBand', lathe([[0, hy + 1], [hr * 1.02, hy + 1], [hr * 1.02, hy + 3.4], [0, hy + 3.4]]), C[2]); }
        F.R.entries.forEach(function (e) { if (e.bone === 'hat') for (var i = 2; i < e.tris.length; i += 3) if (p.hat !== 2) e.tris[i] += zH; });
        return F.done();
      }
      //#page
      holidayPage({
        code: 'MM-003', category: 'SPOOKY // CREATURES', title: 'Spider', fileName: 'Spider', minFrame: 90,
        partNames: { abdomen: 'Abdomen', head: 'Head', legs: 'Legs', socks: 'Socks', eyes: 'Eyes', shine: 'Eye sparkle', eyeWhites: 'Eye whites', smallEyes: 'Extra eyes', mouth: 'Mouth', fangs: 'Fangs', blush: 'Cheeks', marking: 'Marking', hat: 'Hat', hatBand: 'Hat band', bow: 'Bow', brows: 'Brows' },
        parameters: [
          opt('Style', 'scheme', 'Colors', ['Purple', 'Black and red', 'Pumpkin', 'Ghost white', 'Slime green', 'Bubblegum'], 0),
          opt('Style', 'mark', 'Marking', ['None', 'Heart', 'Star', 'Hourglass', 'Skull', 'Stripes', 'Spots'], 4),
          opt('Style', 'hat', 'Hat', ['None', 'Witch hat', 'Bow', 'Top hat'], 1),
          sizeParam(),
          num('Body', 'abdomen', 'Abdomen size', 70, 130, 100), opt('Body', 'shape', 'Abdomen shape', ['Round', 'Long', 'Pointy'], 0), num('Body', 'head', 'Head size', 75, 150, 110), opt('Body', 'fuzz', 'Fuzzy body', ['Smooth', 'Fuzzy'], 0),
          opt('Face', 'eyes', 'Eyes', EYE_STYLES, 0), num('Face', 'eyeSize', 'Eye size', 60, 140, 110), num('Face', 'extraEyes', 'Extra eye pairs', 0, 3, 2, ''), opt('Face', 'mouth', 'Mouth', ['Smile', 'Smile with fangs', 'None'], 1),
          num('Legs', 'pairs', 'Leg pairs', 1, 5, 4, ''), num('Legs', 'legLen', 'Leg length', 70, 160, 100), num('Legs', 'legThick', 'Leg thickness', 70, 150, 100), num('Legs', 'knee', 'Knee height', 100, 150, 110), opt('Legs', 'socks', 'Socks', ['Off', 'On'], 1)
        ],
        presets: [['Little witch', {}], ['Black widow', { scheme: 1, mark: 3, hat: 0, eyes: 5, socks: 0, legLen: 125, legThick: 80, extraEyes: 3 }], ['Sweetheart', { scheme: 5, mark: 1, hat: 2, eyes: 0, mouth: 0, extraEyes: 0, head: 130, eyeSize: 125 }], ['Fuzzy tarantula', { scheme: 2, mark: 5, hat: 0, fuzz: 1, legThick: 140, shape: 1, eyes: 4 }],
          ['Ghost spider', { scheme: 3, mark: 2, hat: 0, eyes: 3, mouth: 0, extraEyes: 1 }], ['Dapper gent', { scheme: 1, mark: 6, hat: 3, eyes: 1, socks: 1 }], ['Daddy long legs', { scheme: 4, mark: 0, hat: 0, abdomen: 70, head: 85, legLen: 160, legThick: 75, knee: 140, socks: 0 }]]
      }, buildSpider);
