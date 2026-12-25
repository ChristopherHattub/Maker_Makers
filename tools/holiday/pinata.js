      // A working pull-string pinata. Fill it from below, press the door in, hang it up: a tug on the ribbon pops the door and the treats fall out.
      // The body prints standing on its open end (the roof inside closes at a slope), the door prints flat beside it.
      var FIESTA = [['#ff5a7f', '#ffd23f', '#7cc7f5', '#8fe0c0'], ['#ff8fc0', '#ffffff', '#b79cf0', '#7cc7f5'], ['#f28c28', '#ffd23f', '#d7263d', '#ff8fc0'], ['#8fe0c0', '#3f9b4e', '#ffd23f', '#ff8fc0'], ['#2f5bd8', '#7cc7f5', '#ffffff', '#ffd23f'], ['#ffffff', '#ffb9d2', '#ffd23f', '#b79cf0']];
      var PAINTS = { cOne: /^(body|head|cones)$/, cTwo: /^row1$/, cThree: /^row2$/, cDoor: /^door$/ };
      //#sculpts llama-head donkey-head dino-head unicorn-horn pompom star-puffy bow
      function buildPinata(p, draft) {
        var C = FIESTA[p.scheme], R = p.R, H = R * 2 * p.tall / 100, w = p.wall, beast = p.shape >= 4, F = new Fig(p, draft, [-R - 34, R + 34, 0, H + 70, -R - 30, R + 34], 0.7), L = { print: {} }, shoulder = H * (beast ? 0.72 : 0.5);
        var g = [disc2(R * 0.9), baked(off2(star2(5, R * 1.12, R * 0.66), 3), -R * 1.5, -R * 1.5, R * 1.5, R * 1.5, 0.5), baked(function (x, z) { return heart2(R * 0.98)(x, -z); }, -R * 1.5, -R * 1.5, R * 1.5, R * 1.5, 0.5), disc2(R * 0.72)][p.shape] || box2(R * 0.6, R * 0.86, R * 0.24);
        function dome(y) { var t = clamp((y - shoulder) / (H - shoulder), 0, 1); return beast ? R * 0.3 * (1 - Math.sqrt(1 - t * t)) : R * 0.62 * (1 - Math.sqrt(1 - t * t * 0.96)); }
        function bulge(y) { return p.shape === 0 ? R * 0.1 * Math.sin(clamp(y / shoulder, 0, 1.6) * 1.57) - R * 0.02 : 0; }
        function base(x, y, z) { return Math.max(g(x, z) + dome(y) - bulge(y), y - H, -y) * (y > shoulder ? 0.75 : 1); }
        // Paper fringe: rows that swell out to a notched lower edge, which slopes back in at 45 degrees
        var rows = Math.max(3, Math.round(H / p.fringe)), rh = H / rows, fl = p.fluff, notch = Math.round(R * 0.62);
        function frill(x, y, z) { var a = Math.atan2(x, z), q = y / rh + 0.16 * (Math.abs(((a / TAU * notch) % 1 + 1) % 1 - 0.5) * 2 - 0.5) + 0.12, u = q - Math.floor(q); return { row: Math.floor(q), up: u < 0.24 ? fl * u / 0.24 : fl * (1 - (u - 0.24) / 0.76) }; }
        var skin = function (x, y, z) { var d = base(x, y, z); return Math.abs(d) > fl + 2 ? d - (d > 0 ? fl : 0) : (d - frill(x, y, z).up) * 0.8; };
        var rIn = off2(g, -w);
        function inside(x, y, z) { var d = rIn(x, z) - Math.min(bulge(y), 0); return Math.max((d + Math.max(0, y - Math.min(shoulder * 0.8, H - w - R * (beast ? 0.68 : 0.98))) * 0.9) * 0.74, y - H + w + 1.6); }
        var hollow = function (x, y, z) { var i = inside(x, y, z); return y > 4.4 && y < 7.8 ? Math.max(i, rIn(x, z) + Math.max(0, 1.4 - Math.abs(y - 6) * 1)) : i; };
        F.on('body').add('body', function (x, y, z) { var s = skin(x, y, z); return Math.max(s, -hollow(x, y, z)); }, C[0], { free: true, fine: 0.62 });
        F.R.bones.body.at = base; F.R.bones.body.skin = 'body';
        [1, 2].forEach(function (k) { F.add('row' + k, function (x, y, z) { var d = base(x, y, z); if (d > fl + 2 || d < -2) return Math.max(Math.abs(d) - 1, 1.2); var f = frill(x, y, z), n = ((f.row % 3) + 3) % 3; return n !== k ? 1 : Math.max((d - f.up - 0.12) * 0.8, -d - 0.8, y - H + 1, 0.2 - y); }, C[k], { free: true, fine: 0.62 }); });
        // Heads, horns and cones
        var k = R / 25;
        if (beast) {
          var kind = p.shape === 4 ? 'llama-head' : p.shape === 7 ? 'dino-head' : 'donkey-head', hz = R * 0.42, hy = H * 0.62; F.on('head'); var head = put(blend(kind), [0, hy, hz], 0, k * 1.02);
          F.add('head', head, C[0], { drop: 30 }); F.R.bones.head.at = head; F.R.bones.head.skin = 'head';
          var ey = hy + (p.shape === 4 ? 28 : p.shape === 7 ? 26 : 20.4) * k, ex = (p.shape === 4 ? 2.9 : 3.8) * k;
          F.eyes(p.face === 1 ? 0 : p.face === 2 ? 3 : 2, ex, ey, 1.35 * k, { color: '#20242e' });
          if (p.shape === 6 || p.shape === 4) { var mane = []; for (var i = 0; i < 6; i++) mane.push([put(blend('pompom'), [0, hy + (p.shape === 4 ? 31 : 25 - i * 5) * k - (p.shape === 4 ? 0 : 0), hz + (p.shape === 4 ? (i < 3 ? (i - 1) * 2.6 : 0) : -4.6 - (i ? 1 : 0)) * k], i * 40, (p.shape === 4 ? 0.62 : 0.78) * k), [0, hy + (p.shape === 4 ? 31 : 25 - i * 5) * k, hz + (p.shape === 4 ? (i < 3 ? (i - 1) * 2.6 : 0) : -5.6) * k], 5 * k]); F.add('mane', crowd(mane), C[1], { fine: 0.5, drop: 12 }); }
          if (p.shape === 6) F.add('horn', put(blend('unicorn-horn'), [0, hy + 24 * k, hz + 5.5 * k], 0, 0.72 * k, 14), '#ffd23f', { fine: 0.46, drop: 8 });
          if (p.shape === 7) { var sp = []; for (var j = 0; j < 5; j++) sp.push(put(cap([0, -3 * k, 0], [0, 5 * k, 0], 4 * k, 0.8), [0, H - Math.abs(j - 2) * 0.8 * k, -R * 0.7 + j * R * 0.3 - R * 0.1], 0, 1)); F.on('body').add('spikes', any(sp), C[2], { drop: 10 }); }
          F.on('body').add('tail', p.shape === 7 ? path([[0, H * 0.3, -R * 0.75, 7 * k], [0, H * 0.4, -R * 1.05, 4.4 * k], [0, H * 0.56, -R * 1.22, 1.6 * k]]) : put(blend('pompom'), [0, H * 0.56, -R * 0.92], 0, 1.1 * k), p.shape === 7 ? C[0] : C[1], { drop: 26, fine: 0.55 });
        } else if (p.shape === 3) { // the seven-pointed star of the old posadas: cones all round and one on top
          var cones = [], tufts = []; for (var c = 0; c < 6; c++) { var a = c / 6 * TAU + TAU / 12, dx = Math.sin(a), dz = Math.cos(a), l = R * 0.98; cones.push(cap([dx * R * 0.5, H * 0.34, dz * R * 0.5], [dx * (R * 0.5 + l * 0.72), H * 0.34 + l * 0.72, dz * (R * 0.5 + l * 0.72)], R * 0.36, 2)); tufts.push([put(blend('pompom'), [dx * (R * 0.5 + l * 0.74), H * 0.36 + l * 0.74, dz * (R * 0.5 + l * 0.74)], 0, 0.8 * k), [dx * (R * 0.5 + l * 0.74), H * 0.36 + l * 0.74, dz * (R * 0.5 + l * 0.74)], 4.8 * k]); }
          var cs = any(cones); F.add('cones', function (x, y, z) { return Math.max(cs(x, y, z), -hollow(x, y, z)); }, C[3], { drop: 40 }); F.add('tufts', crowd(tufts), C[1], { fine: 0.5, drop: 8 });
        }
        if (!beast && p.face) { var fy = H * 0.4, fk = R * 0.085; F.on('body'); F.R.bones.body.at = function (x, y, z) { return base(x, y, z) - fl * 0.75; }; F.eyes(p.face === 2 ? 3 : p.face === 3 ? 2 : 0, fk * 2.8, fy + fk, fk, { color: '#20242e' }); F.smile(0, fy - fk * 0.6, fk, fk * 0.8, fk * 0.3, '#20242e'); F.add('blush', both2(F.lay(ell([0, 0, 0], [fk * 1.1, fk * 0.7, 1.4]), fk * 5, fy - fk * 0.4, 0, 1)), '#ff9dbb', { fine: 0.45 }); }
        // Loop to hang it from
        if (p.loop) F.on('body').add('loop', function (x, y, z) { y -= H + 5.5; var d = Math.hypot(x, y); return Math.max(Math.abs(z) - 2.4, y < 0 ? Math.max(Math.abs(x) - 7 + y * 0.2, -y - 11) : d - 7, -(Math.max(d, (Math.abs(x) + y) * 0.707) - 3.4)); }, C[1], { fine: 0.5, drop: 4 });
        // The door, with two slots for the ribbon and small bumps that hold it
        var N = 8, bumps = [];
        for (var b = 0; b < N; b++) { var ba = (b + 0.5) / N * TAU, br = R * 1.6; for (var s = 0; s < 8; s++) br -= rIn(Math.sin(ba) * br, Math.cos(ba) * br); bumps.push([Math.sin(ba) * (br - p.fit - 1.1 + p.grip), Math.cos(ba) * (br - p.fit - 1.1 + p.grip)]); }
        F.on('door').add('door', function (x, y, z) { var d = rIn(x, z) + p.fit, q; for (q = 0; q < N; q++) d = Math.min(d, Math.hypot(x - bumps[q][0], z - bumps[q][1]) - 1.1); return Math.max(d + Math.max(0, 0.5 - y) * 0.8, -y, y - 3.4, -(Math.max(Math.abs(Math.abs(x) - 5) - 1.3, Math.abs(z) - 4.5))); }, C[1], { free: true, fine: 0.45 });
        L.print.door = [[R * 2 + (p.shape === 3 ? 22 : 12), 0, 0]];
        stickOn(F, p, base);
        return F.done(L);
      }
      //#page
      holidayPage({
        code: 'MM-038', category: 'BIRTHDAY // PINATAS', title: 'Pull-String Pinata', fileName: 'Pinata', minFrame: 120, print: true,
        partNames: { body: 'Body', row1: 'Fringe 1', row2: 'Fringe 2', head: 'Head', mane: 'Mane', horn: 'Horn', spikes: 'Spikes', tail: 'Tail', cones: 'Cones', tufts: 'Pompoms', loop: 'Hanging loop', door: 'Door', eyes: 'Eyes', shine: 'Eye sparkle', mouth: 'Smile', blush: 'Cheeks' },
        styles: { view: [32, 14], hint: 'Tap it to pull the string', cats: [{ key: 'shape', label: 'Pinatas' }, { key: 'face', label: 'Faces' }, { key: 'scheme', label: 'Colors' }] },
        paints: [['Body', 'cOne'], ['Fringe', 'cTwo'], ['More fringe', 'cThree'], ['Door', 'cDoor']],
        parameters: [opt('Style', 'shape', 'Pinata', ['Party ball', 'Star', 'Heart', 'Spiky star', 'Llama', 'Donkey', 'Unicorn', 'Dinosaur'], 4), opt('Style', 'face', 'Face', ['None', 'Sparkly', 'Happy', 'Sleepy'], 1), opt('Style', 'scheme', 'Colors', ['Fiesta', 'Pastel', 'Sunset', 'Jungle', 'Ocean', 'Cotton candy'], 0),
          num('Body', 'R', 'Size', 30, 62, 40, ' mm', 1), num('Body', 'tall', 'Height', 70, 120, 88), num('Body', 'wall', 'Wall thickness', 1.6, 4, 2.2, ' mm', 0.2), num('Body', 'fringe', 'Fringe rows are this tall', 5, 16, 8, ' mm', 0.5), num('Body', 'fluff', 'Fringe fluff', 0.8, 2.6, 1.6, ' mm', 0.1), opt('Body', 'loop', 'Hanging loop', ['No', 'Yes'], 1),
          num('Door', 'fit', 'Gap round the door', 0.2, 0.7, 0.35, ' mm', 0.05), num('Door', 'grip', 'Grip bumps (more holds tighter)', 0, 0.7, 0.4, ' mm', 0.05)],
        presets: [['Fiesta llama', {}], ['Unicorn', { shape: 6, scheme: 1, face: 3 }], ['Dinosaur', { shape: 7, scheme: 3 }], ['Party star', { shape: 1, scheme: 2, face: 2 }], ['Spiky star', { shape: 3, scheme: 0, face: 0 }], ['Donkey', { shape: 5, scheme: 4 }], ['Sweetheart', { shape: 2, scheme: 5, face: 1 }], ['Party ball', { shape: 0, scheme: 2, face: 1, fringe: 10 }], ['Pocket size', { R: 30, shape: 4, scheme: 5, fluff: 1.2, fringe: 6.5 }]],
        stickers: { on: /./, sizes: [6, 26, 13], shapes: [['star', 'Star'], ['heart', 'Heart'], ['flower', 'Flower'], ['bolt', 'Lightning'], ['moon', 'Moon'], ['dot', 'Dot']] },
        tap: function () { Stage.knock([660, 520, 880, 1040]); Stage.burst(['heart', 'star', 'spark'], 'door', 30); return false; }
      }, buildPinata);
