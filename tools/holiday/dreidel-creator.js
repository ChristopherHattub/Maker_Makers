      var SPINS = [['#2f5bd8', '#ffffff', '#ffd23f'], ['#ffffff', '#2f5bd8', '#7cc7f5'], ['#7cc7f5', '#ffffff', '#2f5bd8'], ['#e0a82e', '#fdf1d6', '#2f5bd8'], ['#b79cf0', '#ffffff', '#ffd23f'], ['#c98a45', '#6b4226', '#fdf1d6'], ['#ff8fc0', '#ffffff', '#ffd23f'], ['#20242e', '#e0a82e', '#b8bec9']];
      var PAINTS = { cBody: /^(body|tip)$/, cLetters: /^(letters|frames)$/, cHandle: /^(handle|knob)$/ };
      //#sculpts star-david candle-twist flame rose
      var PEGW = 5.2;
      function buildDreidel(p, draft) {
        var C = SPINS[p.scheme], F = new Fig(p, draft, [-36, 36, 0, 130, -36, 36], 0.5), w = p.width / 2, tip = p.pointH, H = tip + p.bodyH, top = H, n = p.shape === 3 ? 6 : 4, wedge = TAU / n, free = { free: true };
        // The side of the body: a rounded square (or six sides), the walls straight or a little curved
        function plan(x, z, r) { var a; if (n === 6) { a = Math.atan2(x, z); a -= Math.round(a / wedge) * wedge; var q = Math.hypot(x, z), u = Math.abs(q * Math.sin(a)), v = q * Math.cos(a), k = r * 0.577 - p.rounding * 0.5; return Math.hypot(Math.max(u - k, 0), Math.max(v - r + p.rounding * 0.87, 0)) - p.rounding * 0.87 + Math.min(Math.max(u - k, v - r + p.rounding * 0.87), 0); } return p.shape === 4 ? Math.hypot(x, z) - r * 1.12 : box2(r, r, Math.min(p.rounding * (p.shape === 1 ? 2.2 : 1), r - 1))(x, z); }
        function wall(y) { var t = clamp((y - tip) / p.bodyH, 0, 1); return w * (p.shape === 2 ? 1 - 0.13 * t - 0.05 * Math.sin(t * Math.PI) : p.shape === 1 ? 1 : 1); }
        function side(y) { // how wide the tip is at this height
          var t = clamp(y / tip, 0, 1);
          return p.point === 0 ? t : p.point === 1 ? Math.sqrt(1 - (1 - t) * (1 - t)) : p.point === 2 ? 0.5 * t + 0.5 * t * t * t : t < 0.35 ? t * 0.75 : 0.2625 + (t - 0.35) * 1.135;
        }
        var body = function (x, y, z) {
          var r = y > tip ? wall(y) : Math.max(w * side(y), 0.01), d = y > tip ? plan(x, z, r) : lerp(Math.hypot(x, z) - r * 1.02 - p.tip * 0.6 * (1 - y / tip), plan(x * w / Math.max(r, 0.6), z * w / Math.max(r, 0.6), w) * Math.max(r, 0.6) / w, clamp(y / tip * 1.4, 0, 1)), edge = p.bevel;
          d = Math.max(d + Math.max(0, y - top + edge) * 0.8, y - top) ; return Math.max(y < tip ? d * 0.68 : d * 0.95, -y);
        };
        // The tip is a round ball end, so it spins well
        var ballEnd = ball([0, p.tip, 0], p.tip), whole = function (x, y, z) { return y < p.tip ? Math.max(Math.min(body(x, Math.max(y, p.tip), z), 9), ballEnd(x, y, z)) : body(x, y, z); };
        var hole = function (x, y, z) { return Math.max(Math.max(Math.abs(x), Math.abs(z)) - PEGW / 2 - p.fit + Math.max(0, top - 9.4 - y) * 1.05, y - top - 1); }, sink = function (x, y, z) { return (Math.hypot(x, z) - 4.9 - p.fit - (y - top)) * 0.7; };
        F.on('body').add('body', function (x, y, z) { return Math.max(whole(x, y, z), -hole(x, y, z), -Math.max(sink(x, y, z), top - 2.4 - y)); }, C[0], free);
        // Letters, frames and pictures on the sides. Their edges slope, so they print without supports either way up
        var faceW = n === 6 ? w * 1.1 : p.shape === 4 ? w * 1.5 : w * 2 - p.rounding * 1.2, lh = Math.min(p.letterH, p.bodyH - 4, faceW * 0.86), my = tip + p.bodyH / 2 - 0.6;
        function around(k, f) { return function (x, y, z) { var a = Math.atan2(x, z) - k * wedge, r = Math.hypot(x, z); a -= Math.round(a / TAU) * TAU; if (Math.abs(a) > wedge * 0.62) return 6; return f(r * Math.sin(a), y - my, r * Math.cos(a)); }; }
        function raised(g, up) { return function (u, v, d, x, y, z) { return Math.max(g(u, v) + Math.max(d, 0) * 0.55, d - up, -d - 1.1) * 0.86; }; }
        function sides(name, list, up, color, fine) { // list[k]: outline for side k
          var fs = list.map(function (g) { return g && raised(g, up); }); F.add(name, function (x, y, z) { var a = Math.atan2(x, z), k = Math.round(a / wedge), d = whole(x, y, z), f = fs[((k % n) + n) % n], r; if (!f || d > 3 || d < -3) return Math.max(Math.abs(d), 0.5); a -= k * wedge; r = Math.hypot(x, z); return f(r * Math.sin(a), y - my, d); }, color, { free: true, fine: fine || 0.3 });
        }
        var seq = p.letters === 1 ? 'NGHP' : 'NGHS', L = [], i, faceR = lh * 0.5, up = p.raise + (p.frame === 1 ? 0.8 : 0);
        if (p.frame === 1) sides('frames', rep(function () { var g = box2(faceW / 2, p.bodyH / 2 - 1.4, 3); return g; }), 0.8, C[2], 0.36);
        if (p.frame === 2) sides('frames', rep(function () { var g = box2(faceW / 2, p.bodyH / 2 - 1.4, 3); return function (x, y) { return Math.max(g(x, y), -g(x, y) - 1.4); }; }), p.raise, C[2]);
        if (p.frame === 3) sides('frames', rep(function () { var g = star2(8, 1.5, 0.7); return function (x, y) { return g(Math.abs(x) - faceW / 2 + 1.4, Math.abs(y) - p.bodyH / 2 + 2.6); }; }), p.raise, C[2]);
        function rep(f) { var l = []; for (var i = 0; i < n; i++) l.push(f(i)); return l; }
        if (p.letters < 2) sides('letters', rep(function (k) { return n === 6 && (k === 2 || k === 5) ? baked(davidLine2(lh * 0.55, lh * 0.12), -lh, -lh, lh, lh, 0.15) : heb2(seq[n === 6 ? (k > 2 ? k - 1 : k) % 4 : k], lh); }), up, C[1]);
        if (p.letters === 2) sides('letters', rep(function (k) { return baked([davidLine2(faceR * 1.04, faceR * 0.24), menorah2(faceR * 1.05), dreidel2(faceR), drop2(faceR * 0.92)][k % 4], -lh, -lh, lh, lh, 0.12); }), up, C[1]);
        if (p.letters === 3) { // a smiling dreidel, with a letter on the other three sides
          sides('letters', rep(function (k) { return k ? heb2(seq[k % 4], lh) : null; }), up, C[1]); var e = faceW * 0.2;
          var at = function (g) { return [g].concat(rep(function () { return null; }).slice(1)); }, u2 = p.raise;
          sides('eyes', at(function (x, y) { return Math.hypot((Math.abs(x) - e) / 0.84, y - e * 0.24) - e * 0.42; }), u2, '#20242e', 0.26); sides('shine', at(function (x, y) { return Math.min(Math.hypot(x - e + e * 0.12, y - e * 0.4), Math.hypot(x + e + e * 0.12, y - e * 0.4)) - e * 0.15; }), u2 + 0.5, '#ffffff', 0.2);
          sides('mouth', at(function (x, y) { return Math.max(Math.abs(Math.hypot(x, y + e * 0.1) - e * 0.42) - e * 0.1, y + e * 0.2); }), u2, '#20242e', 0.24); sides('blush', at(function (x, y) { return Math.hypot((Math.abs(x) - e * 1.55) / 1.4, y + e * 0.36) - e * 0.22; }), u2 * 0.7, '#ff9dbb', 0.26);
        }
        // Trim round the top edge and the shoulder
        if (p.trim) F.add('trim', function (x, y, z) { var d = whole(x, y, z), a = Math.atan2(x, z), h = tip - y; if (Math.abs(d) > 3) return Math.abs(d); return Math.max(d - 0.7 + Math.max(0, Math.abs(h - (p.trim === 1 ? 1.6 : p.trim === 2 ? 2.4 : 1.4)) - 0.3) * 0.9, -d - 0.9, p.trim === 1 ? Math.abs(h - 1.6) - 1.5 : p.trim === 2 ? Math.hypot(((a / TAU * 24) % 1 + 1) % 1 - 0.5, (h - 2.4) / 7.4 * 1.05) * 6.4 - 1.7 : Math.max(h - 1.4 - 3.2 * Math.abs(Math.sin(a * 6)), -h)) * 0.85; }, C[2], { free: true, fine: 0.38 });
        // The handle: a square peg that pushes into the body, a cone that seats in the top, then the grip
        var hr = p.handleR, y1 = top - 9, seat = function (x, y, z) { return Math.max((Math.hypot(x, z) - 4.9 - (y - top)) * 0.7, top - 2.2 - y, y - top - 1.2); }, stem = function (x, y, z) { return Math.max(Math.hypot(x, z) - hr, top - y, y - top - p.handleH); }, peg = function (x, y, z) { return Math.max(Math.max(Math.abs(x), Math.abs(z)) - PEGW / 2 + 0.5 * clamp(1 - (y - y1) / 1, 0, 1), y1 - y, y - top - 1); }, flange = lathe([[0, top], [4.9, top], [6.1, top + 1.3], [6.1, top + 1.9], [hr, top + 1.9 + (6.1 - hr) * 0.6], [hr, top + p.handleH], [0, top + p.handleH]]);
        F.on('handle').add('handle', any([peg, seat, flange]), C[2], { free: true, fine: 0.4 });
        var ky = top + p.handleH, K = { reach: 0.85, drop: 7, fine: 0.38 }, ks = p.knobSize / 100;
        if (p.knob === 0) F.add('knob', ell([0, ky, 0], [5.4 * ks, 5 * ks, 5.4 * ks]), C[1], K);
        if (p.knob === 1) { F.add('knob', put(function (x, y, z) { return Math.max(blend('candle-twist')(x, Math.max(y, 0), z), -2 - y); }, [0, ky - 1, 0], 0, 0.5 * ks), '#ffffff', K); F.add('flame', put(blend('flame'), [0, ky + 14 * ks, 0], 0, 0.62 * ks), '#f28c28', K); }
        if (p.knob === 2) F.add('knob', put(slab(star2(5, 8, 4.4), 5, 1.4), [0, ky + 4 * ks, 0], 0, ks), C[1], K); if (p.knob === 3) F.add('knob', put(slab(heart2(7), 5, 1.6), [0, ky + 5 * ks, 0], 0, ks), '#ff5d8f', K);
        if (p.knob === 4) F.add('knob', put(blend('star-david'), [0, ky + 8.6 * ks, -0.6], 0, 0.95 * ks), C[1], { reach: 1, drop: 5, fine: 0.36 });
        if (p.knob === 5) { F.add('knob', any([lathe([[0, ky - 3], [hr, ky - 3], [6.4 * ks, ky + 1], [6.8 * ks, ky + 6 * ks], [0, ky + 6 * ks]]), spin(cap([0, ky + 4 * ks, 5.6 * ks], [0, ky + 10 * ks, 6.6 * ks], 1.5 * ks, 0.8 * ks), 6)]), '#e0a82e', K); }
        return F.done({ print: { body: [[0, top, 0], 180], handle: [[w * 2 + 14, -y1, 0]] }, tip: p.tip });
      }
      //#page
      var WHIRL = { v: 0, a: 0, lean: 0 };
      holidayPage({
        code: 'MM-155', category: 'HANUKKAH // GAMES', title: 'Dreidel Creator', fileName: 'Dreidel', minFrame: 70, print: true,
        partNames: { body: 'Dreidel', letters: 'Letters and pictures', frames: 'Frames', trim: 'Trim', eyes: 'Eyes', shine: 'Eye sparkle', mouth: 'Mouth', blush: 'Cheeks', handle: 'Handle', knob: 'Knob', flame: 'Flame' },
        styles: { view: [38, 10], hint: 'Tap the dreidel to spin it', cats: [{ key: 'shape', label: 'Bodies' }, { key: 'point', label: 'Tips' }, { key: 'letters', label: 'Sides', view: [10, 4] }, { key: 'knob', label: 'Handles' }, { key: 'frame', label: 'Frames' }, { key: 'trim', label: 'Trim' }, { key: 'scheme', label: 'Colors' }] },
        paints: [['Dreidel', 'cBody'], ['Letters', 'cLetters'], ['Handle', 'cHandle']],
        parameters: [
          opt('Style', 'shape', 'Body', ['Classic', 'Soft cube', 'Bell', 'Six sides', 'Round'], 0), opt('Style', 'point', 'Tip', ['Straight', 'Round', 'Swooping', 'Gem'], 1), opt('Style', 'letters', 'Sides', ['Nun Gimel Hey Shin', 'Nun Gimel Hey Pe (Israel)', 'Pictures', 'A smiling face'], 0), opt('Style', 'knob', 'Handle top', ['Round knob', 'Candle', 'Star', 'Heart', 'Star of David', 'Crown'], 0), opt('Style', 'frame', 'Frames', ['None', 'Panels', 'Lines', 'Corner stars'], 0), opt('Style', 'trim', 'Trim', ['None', 'Band', 'Dots', 'Icing'], 1), opt('Style', 'scheme', 'Colors', ['Blue', 'White', 'Sky', 'Gold', 'Lavender', 'Wood', 'Pink', 'Night'], 0),
          num('Body', 'width', 'Width', 20, 50, 30, ' mm', 1), num('Body', 'bodyH', 'Height of the sides', 14, 42, 24, ' mm', 1), num('Body', 'pointH', 'Tip height', 10, 40, 19, ' mm', 1), num('Body', 'tip', 'Spinning tip (small spins longer)', 1.2, 5, 2, ' mm', 0.2), num('Body', 'rounding', 'Rounded corners', 1, 8, 3, ' mm', 0.5), num('Body', 'bevel', 'Rounded top edge', 0.6, 4, 1.6, ' mm', 0.2),
          num('Letters', 'letterH', 'Letter height', 8, 32, 18, ' mm', 1), num('Letters', 'raise', 'Raised by', 0.6, 1.8, 1, ' mm', 0.1), num('Handle', 'handleH', 'Handle height', 6, 26, 12, ' mm', 1), num('Handle', 'handleR', 'Handle radius', 2, 5, 3, ' mm', 0.2), num('Handle', 'knobSize', 'Knob size', 70, 140, 100), num('Handle', 'fit', 'Room around the peg', 0.05, 0.4, 0.15, ' mm', 0.05)
        ],
        presets: [['Classic blue', {}], ['Smiley dreidel', { letters: 3, shape: 1, scheme: 2, knob: 3, trim: 0, bodyH: 26, width: 34 }], ['Candle top', { knob: 1, scheme: 1, frame: 2, trim: 3 }], ['Royal crown', { knob: 5, scheme: 7, frame: 3, point: 3 }], ['Wooden bell', { shape: 2, scheme: 5, trim: 0, point: 2 }], ['Picture dreidel', { letters: 2, scheme: 4, knob: 2, frame: 1 }], ['Israeli dreidel', { letters: 1, scheme: 1, knob: 4, trim: 2 }], ['Lucky six', { shape: 3, width: 40, scheme: 3, knob: 4, trim: 1 }], ['Bubble gum', { shape: 4, scheme: 6, point: 1, letters: 0, knob: 3, trim: 3 }], ['Tiny ones for a game', { width: 22, bodyH: 17, pointH: 13, letterH: 12, handleH: 8, handleR: 2.4, knobSize: 80, trim: 0 }]],
        tap: function () { WHIRL.v = 22; WHIRL.lean = 0; Stage.knock([500, 620, 740, 860]); return true; },
        tick: function (B, t, dt, rig, M) { if (!WHIRL.v && !WHIRL.a) return false; WHIRL.a += WHIRL.v * dt; WHIRL.v *= Math.exp(-dt * 0.7); if (WHIRL.v < 2.4) { WHIRL.v = 0; WHIRL.a = 0; WHIRL.lean = 0; return false; } var s = clamp((9 - WHIRL.v) / 7, 0, 1) * 0.3, m = M.b.makeRotationY(WHIRL.a).clone(); ['body', 'handle'].forEach(function (n) { if (!B[n]) return; B[n].premultiply(m); B[n].premultiply(M.b.makeRotationX(s * Math.cos(t * 5))); B[n].premultiply(M.b.makeRotationZ(s * Math.sin(t * 5))); }); return true; }
      }, buildDreidel);
