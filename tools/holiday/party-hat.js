      var HATTERS = [['#ff5a7f', '#ffd23f', ['#ffffff', '#7cc7f5', '#ffd23f']], ['#20242e', '#ffd23f', ['#ffd23f', '#ffffff', '#ff8fc0']], ['#7cc7f5', '#ffffff', ['#ff8fc0', '#ffffff', '#ffd23f']], ['#b79cf0', '#8fe0c0', ['#ffffff', '#ffd23f', '#ff8fc0']], ['#ffd23f', '#ff8fc0', ['#ff5a7f', '#7cc7f5', '#ffffff']], ['#8fe0c0', '#ff8fc0', ['#ffffff', '#ff8fc0', '#ffd23f']], ['#ffffff', '#ffb9d2', ['#ff8fc0', '#7cc7f5', '#ffd23f']]];
      var PAINTS = { cHat: /^hat$/, cPattern: /^(stripes|dots)/, cTrim: /^(brim|tuft|charm)$/ };
      //#sculpts pompom star-puffy unicorn-horn fur-ball bow flame
      function buildHat(p, draft) {
        var C = HATTERS[p.scheme], H = p.height, R = p.baseR, F = new Fig(p, draft, [-R - 26, R + 26, 0, H + 36, -R - 26, R + 26], 0.6), tip = p.style === 3 ? R * 0.42 : 2.6, bulge = p.style === 5 ? 0.24 : p.style === 6 ? -0.12 : 0, w = p.wall;
        function rad(y) { var t = clamp(y / H, 0, 1); return Math.max(0.5, lerp(R, tip, t) + R * bulge * Math.sin(t * Math.PI) - (p.style === 4 ? 1.6 * (t * 5 % 1) : 0)); }
        var steep = H / Math.hypot(H, R), lean = p.style === 6 ? R * 0.35 : 0;
        function base(x, y, z) { var t = clamp(y / H, 0, 1); return Math.max((Math.hypot(x - lean * t * t * t, z) - rad(y)) * steep, y - H, -y); }
        function inner(x, y, z) { var t = clamp(y / H, 0, 1); return Math.max((Math.hypot(x - lean * t * t * t, z) - rad(y) + w / steep) * steep, y - H + (p.style === 3 ? 4 : 9)); }
        var peak = H - (p.style === 3 ? 4 : 9);
        function hollow(x, y, z) { return Math.max(inner(x, y, z), (Math.hypot(x, z) * 1.25 + y - peak) * 0.62); } // the roof inside closes at 45 degrees
        var pierce = p.elastic ? function (x, y, z) { return Math.max(Math.hypot(y - Math.max(p.brimH, 5) - 4, z) - 1.6, 4 - Math.abs(x)); } : null;
        F.on('hat').add('hat', function (x, y, z) { var d = Math.max(base(x, y, z), -hollow(x, y, z)); return pierce ? Math.max(d, -pierce(x, y, z)) : d; }, C[0], { free: true });
        F.R.bones.hat.at = base; F.R.bones.hat.skin = 'hat';
        var fy = Math.max(p.brimH + R * 0.62, H * 0.3), fr = rad(fy), face = p.face || p.style === 1 || p.style === 2;
        wrapOn(F, p.pattern, base, rad, p.brim ? p.brimH + 1.5 : 1.5, H - 8, C[2], { up: p.depth, skip: function (x, y, z) { var d = -9; if (face && z > 0) d = fr * 0.62 - Math.hypot(x * 0.8, y - fy); if (pierce) d = Math.max(d, 3.2 - Math.hypot(y - Math.max(p.brimH, 5) - 4, z)); return d; } });
        if (p.brim) {
          var bh = p.brimH, bw = p.brimW, n = Math.round(R * 0.5);
          if (p.brim === 1) F.add('brim', function (x, y, z) { var d = Math.hypot(x, z) - rad(y); return Math.max(d - bw + Math.max(0, y - bh + bw) * 0.9, -hollow(x, y, z), -d - 1, y - bh, -y); }, C[1]);
          if (p.brim === 2) F.add('brim', function (x, y, z) { var a = Math.atan2(x, z), d = Math.hypot(x, z) - rad(y); return Math.max(d - bw * 0.9 + Math.max(0, y - bh * 0.5) * 0.5, -hollow(x, y, z), -d - 1, y - bh * (0.75 + 0.42 * Math.abs(Math.cos(a * n / 2))), -y) * 0.8; }, C[1], { fine: 0.5 });
          if (p.brim === 3) { var l = []; for (var i = 0; i < n * 2; i++) { var a = i / (n * 2) * TAU, r = R + bw * 0.3; l.push([put(blend('fur-ball'), [Math.sin(a) * r, bh * 0.52, Math.cos(a) * r], i * 50, Math.max(bh, 5) / 6.4, 0, i * 77), [Math.sin(a) * r, bh * 0.52, Math.cos(a) * r], Math.max(bh, 5) * 0.75]); } var fur = crowd(l); F.add('brim', function (x, y, z) { return Math.max(fur(x, y, z), -hollow(x, y, z), -y); }, C[1], { fine: 0.5 }); }
          if (p.brim === 4) F.add('brim', function (x, y, z) { var a = Math.atan2(x, z), r = Math.hypot(x, z), d = r - rad(y); return Math.max(d - bw * (0.9 + 0.45 * Math.cos(a * n * 1.5)) * clamp(1.15 - y / bh * 0.6, 0, 1), -hollow(x, y, z), -d - 1, y - bh, -y) * 0.7; }, C[1], { fine: 0.5 });
        }
        if (face) { F.on('hat'); var ink = p.scheme === 1 ? '#ffffff' : '#20242e'; F.eyes(p.face === 2 ? 3 : p.face === 3 ? 2 : 0, fr * 0.3, fy, fr * 0.105 + 0.5, { color: ink }); F.smile(0, fy - fr * 0.14, fr * 0.1, fr * 0.075, 0.6, ink); F.add('blush', both2(F.lay(ell([0, 0, 0], [fr * 0.11, fr * 0.07, 0.9]), fr * 0.52, fy - fr * 0.14, 0, 1)), '#ff9dbb', { fine: 0.4 }); }
        if (p.style === 1 || p.style === 2) { // ears on both sides
          var ey = H * 0.6, er = rad(ey), k = R / 34, ear = p.style === 1 ? any([cap([0, -9 * k, 0], [1.5 * k, 9 * k, 0], 6 * k, 1.2)], 0) : ell([0, -2 * k, 0], [5.4 * k, 10 * k, 3.4 * k]);
          F.add('ears', both2(put(ear, [er + 2.4 * k, ey + (p.style === 1 ? 7 : 5) * k, 0], -22, 1)), C[0], { drop: 22 }); F.add('earIn', both2(put(ell([0, 0, 0], p.style === 1 ? [2.6 * k, 5.6 * k, 1.6] : [2.6 * k, 6 * k, 1.6]), [er + 2.8 * k, ey + (p.style === 1 ? 5 : 3) * k, (p.style === 1 ? 4.6 : 3) * k], -22, 1, p.style === 1 ? -14 : 0)), '#ffb9d2', { fine: 0.45, drop: 6 });
        }
        // The tip
        var tx = lean, s = p.pom / 5; F.on('tip');
        if (p.tip === 1) F.add('tuft', put(blend('pompom'), [tx, H + p.pom * 0.55, 0], 0, s), C[1]); if (p.tip === 2) F.add('tuft', put(blend('star-puffy'), [tx, H + p.pom * 0.9, 0], 0, p.pom / 8.4), '#ffd23f'); if (p.tip === 3) F.add('tuft', model('unicorn-horn', [tx, H - 6, 0], [p.pom / 4.6, p.pom / 5, p.pom / 4.6]), '#ffd23f'); if (p.tip === 4) F.add('tuft', put(blend('flame'), [tx, H - 2, 0], 0, p.pom / 4), '#ff9a3c');
        if (p.tip === 5) { var ht = slab(baked(heart2(p.pom), -p.pom * 2, -p.pom * 2, p.pom * 2, p.pom * 2, 0.2), p.pom * 0.42, p.pom * 0.3); F.add('tuft', put(ht, [tx, H + p.pom * 0.72, 0], 0, 1), '#ff5a7f'); }
        if (p.tip === 6) { var word = text2(FONTS[1 % FONTS.length][0], [String(p.number)], p.pom * 2.4, {}); if (word) F.add('tuft', put(slab(baked(off2(word.g, 0.7), -p.pom * 3, -p.pom * 2, p.pom * 3, p.pom * 2, 0.25), p.pom * 0.4, 0.8), [tx, H + p.pom * 0.95, 0], 0, 1), C[1]); }
        stickOn(F, p, base);
        return F.done();
      }
      //#page
      holidayPage({
        code: 'MM-026', category: 'NEW YEAR // PARTY HATS', title: 'Party Hat Maker', fileName: 'Party_Hat', minFrame: 100,
        partNames: Object.assign({ hat: 'Hat', brim: 'Trim', tuft: 'Tip', ears: 'Ears', earIn: 'Inside of the ears', eyes: 'Eyes', shine: 'Eye sparkle', mouth: 'Smile', blush: 'Cheeks' }, WRAP_NAMES),
        styles: { hint: 'Pick a hat, then add a pattern and a tip', cats: [{ key: 'style', label: 'Hats' }, { key: 'pattern', label: 'Patterns' }, { key: 'tip', label: 'Tips' }, { key: 'brim', label: 'Trims' }, { key: 'face', label: 'Faces' }, { key: 'scheme', label: 'Colors' }] },
        paints: [['Hat', 'cHat'], ['Pattern', 'cPattern'], ['Trim', 'cTrim']],
        parameters: [opt('Style', 'style', 'Hat', ['Classic cone', 'Kitty', 'Unicorn', 'Flat top', 'Stacked', 'Round', 'Bent tip'], 0), opt('Style', 'pattern', 'Pattern', WRAPS, 1), opt('Style', 'tip', 'Tip', ['None', 'Pompom', 'Star', 'Horn', 'Flame', 'Heart', 'Number'], 1), num('Style', 'number', 'Number', 0, 99, 5, '', 1, function (p) { return p.tip === 6; }), opt('Style', 'brim', 'Trim', ['None', 'Band', 'Scallops', 'Fluffy', 'Ruffle'], 3), opt('Style', 'face', 'Face', ['None', 'Sparkly', 'Happy', 'Sleepy'], 0), opt('Style', 'scheme', 'Colors', ['Pink', 'Midnight gold', 'Sky', 'Lavender', 'Sunshine', 'Mint', 'White'], 0),
          num('Hat', 'height', 'Height', 60, 140, 92, ' mm', 1), num('Hat', 'baseR', 'Radius at the bottom', 22, 50, 32, ' mm', 1), num('Hat', 'wall', 'Wall thickness', 1.6, 4, 2.2, ' mm', 0.2), opt('Hat', 'elastic', 'Holes for an elastic band', ['No', 'Yes'], 1), num('Trim', 'brimW', 'Trim width', 2, 8, 3.6, ' mm', 0.2, function (p) { return p.brim > 0; }), num('Trim', 'brimH', 'Trim height', 3, 14, 7, ' mm', 0.5, function (p) { return p.brim > 0; }), num('Trim', 'pom', 'Tip size', 5, 14, 8.4, ' mm', 0.2, function (p) { return p.tip > 0; }), num('Trim', 'depth', 'Pattern height', 0.4, 1.6, 0.8, ' mm', 0.1, function (p) { return p.pattern > 0; })],
        presets: [['Classic party hat', {}], ['Party kitty', { style: 1, pattern: 0, tip: 1, brim: 2, scheme: 6, face: 1 }], ['Unicorn', { style: 2, pattern: 2, tip: 3, brim: 4, scheme: 3, face: 3, pom: 10 }], ['New Year', { pattern: 3, tip: 2, brim: 1, scheme: 1 }], ['Birthday number', { pattern: 7, tip: 6, number: 5, brim: 2, scheme: 2, pom: 9 }], ['Little cloud', { style: 5, pattern: 0, face: 2, scheme: 2, brim: 3, height: 70, tip: 5 }], ['Confetti stack', { style: 4, pattern: 7, scheme: 4, brim: 4 }], ['Cupcake size', { height: 60, baseR: 22, elastic: 0, pattern: 6, tip: 2, brim: 2, brimH: 5, pom: 6, scheme: 5 }], ['Silly bent hat', { style: 6, pattern: 5, scheme: 4, tip: 1 }]],
        stickers: { on: /./, sizes: [5, 22, 11], shapes: [['star', 'Star'], ['heart', 'Heart'], ['flower', 'Flower'], ['bolt', 'Lightning'], ['moon', 'Moon'], ['dot', 'Dot']] },
        tap: function () { Stage.knock([523, 659, 784, 1047]); Stage.burst(['star', 'heart', 'spark'], 'tip', 12); return false; }
      }, buildHat);
