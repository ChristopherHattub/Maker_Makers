      var HATS = [['#2f8f46', '#1f2a24', '#ffc93f'], ['#1f5f38', '#6b4226', '#ffc93f'], ['#7cc95f', '#ffffff', '#ff9f1c'], ['#20242e', '#2f8f46', '#ffc93f'], ['#ffffff', '#2f8f46', '#ff9f1c'], ['#ff8fc0', '#ffffff', '#ffc93f'], ['#8a5fd0', '#2f2450', '#ffc93f']], BEARDS = ['#e8702a', '#c94f1c', '#ffffff', '#f3c14b'];
      var PAINTS = { cHat: /^(crown|brim|coat|arms)$/, cBand: /^(band|coatTrim)$/, cEmblem: /^(buckle|clover)$/, cBeard: /^beard$/, cFeather: /^feather$/ };
      //#sculpts clover-three clover-four feather boot imp-head full-beard curly-moustache
      function buildLep(p, draft) {
        var C = HATS[p.scheme], gn = p.who > 0, imp = p.who === 2, F = new Fig(p, draft, [-56, 56, 0, 135, -46, 48], 0.55), R = 21 * p.width / 100, H = 38 * p.height / 100, b = p.brim * R / 100, t = 3.4, y0 = imp ? 46 : gn ? 33 : 0, flare = p.flare / 100, i;
        if (gn) b = Math.min(b, 6.5); // the gnome's brim turns up steeply, so it prints in the air
        if (gn) { // the little fellow under the hat: body, beard, nose, boots
          F.on('body').add('coat', imp ? lathe([[0, 0], [R * 0.9, 0], [R * 0.98, 5], [R * 0.86, 16], [R * 0.7, 26], [0, 28]], true) : lathe([[0, 0], [R * 0.94, 0], [R * 1.02, 6], [R * 0.96, 18], [R * 0.97, y0 + 1], [0, y0 + 1]], true), C[0]);
          F.add('coatTrim', function (x, y, z) { var d = Math.hypot(x, z) - R * (imp ? 0.96 : 1.02); return Math.max(Math.abs(y - 8) - 2.4, d - 1, -d - 3, -y); }, C[1], { fine: 0.45 });
          F.add('boots', both2(put(blend('boot'), [9.4, 0, R * 0.62], 0, 0.9, 0, 12)), '#3a2a20', { reach: 0.8, foot: 0.6 });
          var beard = function (x, y, z) { var q = clamp((y0 + 1 - y) / 27, 0, 1), w = R * 0.92 * Math.sqrt(Math.max(1 - Math.pow(q, 1.7), 0.0)), rib = 0.8 * Math.abs(Math.cos(x * 0.42 + Math.sin(y * 0.16) * 1.4)); return Math.max(Math.hypot(x, z) - R * 1.05 - 2.6 * (1 - q * 0.5) - rib, Math.abs(x) - w, y - y0 - 0.5, -z + 3, y0 - 26 - y) * 0.75; };
          var hk = R / 21 * 1.74, hy = 37.4;
          if (imp) { F.on('face').add('skin', put(blend('imp-head'), [0, hy, 0], 0, hk), '#ffd0ae', { reach: 0.8, fine: 0.5 }); F.eyes(p.eyes, 4.1 * hk, hy + 1.5 * hk, 1.55 * hk, { color: '#2a2530' }); F.add('cheeks', both2(F.lay(ell([0, 0, 0], [1.7 * hk, 1.1 * hk, 1]), 6.6 * hk, hy - 1.4 * hk)), '#ff9d9d', { fine: 0.35 }); F.on('beard').add('beard', put(blend('full-beard'), [0, hy - 2.4 * hk, 0], 0, hk), BEARDS[p.beard], { reach: 0.8 }); F.add('mustache', put(blend('curly-moustache'), [0, hy - 4.2 * hk, 10.6 * hk], 0, hk * 0.66), mix(BEARDS[p.beard], '#ffffff', 0.22), { fine: 0.42, reach: 0.8, drop: 5 }); }
          else F.on('beard').add('beard', beard, BEARDS[p.beard]);
          if (!imp) F.add('mustache', put(blend('curly-moustache'), [0, y0 - 6.4, R * 1.05 + 2.6], 0, 1.15), mix(BEARDS[p.beard], '#ffffff', 0.22), { fine: 0.42, reach: 0.8, drop: 6 });
          if (!imp) F.add('nose', ball([0, y0 - 2, R * 1.05 + 5], 4.8), '#ffc9a3', { fine: 0.42 });
          F.on('arms').add('arms', both2(cap([R * (imp ? 0.62 : 0.8), 24, 2], [R * 1.16, 13, 9], 5.4, 5)), C[0]); F.add('hands', both2(ball([R * 1.2, 10.4, 11.5], 4.6)), '#ffc9a3', { fine: 0.45 });
        }
        // Hat: brim, crown and band
        var up = y0, curl = p.curl;
        F.on('hat').add('brim', function (x, y, z) { var r = Math.sqrt(x * x + z * z), q = clamp((r - R) / b, 0, 1), lift = gn ? Math.max(r - R * 1.02, 0) * 0.95 : curl * q * q * (0.45 + 0.55 * Math.pow(Math.abs(x) / Math.max(r, 1), 2)), low = up + lift * (gn ? 1 : 0.9); return Math.max(r - R - b, y - up - t - lift, low - y) * 0.8; }, C[0]);
        var crown = lathe([[0, up], [R, up], [R * flare, up + H - 1.4], [R * flare - 1.4, up + H], [0, up + H]]);
        F.add('crown', p.dent ? function (x, y, z) { return Math.max(crown(x, y, z), 17 * p.dent - Math.hypot(x, (y - up - H - 13) * 1, z * 0.7)); } : crown, C[0]);
        F.R.bones.hat.at = crown;
        var bh = p.band, by = up + t + bh / 2 + (gn ? 3 : 0);
        F.add('band', function (x, y, z) { var d = crown(x, y, z); return Math.max(Math.abs(y - by) - bh / 2 - 0.4, d - 1.1, -d - 1) * 0.9; }, C[1], { fine: 0.45 });
        F.R.bones.hat.at = function (x, y, z) { return crown(x, y, z) - 1.1; };
        var s = p.emblem / 100;
        if (p.front === 1 || p.front === 3) F.add('buckle', F.lay(slab(function (x, y) { var a = Math.max(Math.abs(x) - 7.6 * s, Math.abs(y) - bh / 2 - 2.6 * s), pin = Math.max(Math.abs(y) - 0.9, x - 1, -x - 6 * s); return Math.min(Math.max(a, -a - 2.5 * s), pin); }, 1.5, 0.5), 0, by), C[2], { fine: 0.35 });
        if (p.front === 4) { var ek = R * 0.13, ey = by + bh / 2 + H * 0.26; F.R.bones.hat.at = crown; F.eyes(p.eyes, R * 0.36, ey, ek, { color: C[0] === '#20242e' || p.scheme === 1 || p.scheme === 6 ? '#ffffff' : '#20242e' }); F.smile(0, ey - ek * 1.1, ek * 1.1, ek * 0.8, 0.75, C[0] === '#20242e' || p.scheme === 1 || p.scheme === 6 ? '#ffffff' : '#20242e'); F.add('cheeks', both2(F.lay(ell([0, 0, 0], [ek * 1.1, ek * 0.72, 1]), R * 0.62, ey - ek * 1.3)), '#ff9dbb', { fine: 0.35 }); }
        if (p.front === 2 || p.front === 3) { var q = R * (p.front === 3 ? 0.3 : 0.42) * s, cl = put(blend(p.leaves ? 'clover-four' : 'clover-three'), [0, 0, 0.3], 0, q / 8.6), st = cloverStem(q, q * 0.13), cy = p.front === 3 ? by + bh / 2 + 3 * s + q * 1.35 : by + q * 0.25; if (p.front === 3) F.R.bones.hat.at = crown; F.add('clover', F.lay(any([cl, slab(st, 1.2, 0.5)]), 0, cy), C[0] === '#7cc95f' ? '#2f8f46' : '#7cd96a', { fine: 0.35 }); }
        if (p.feather) { var fx = R * 0.86, fz = R * 0.4, tip = [fx + 13, by + 32]; F.add('feather', model('feather', [fx, by - 2, fz], [1.05, 1.05, 1.5], -6, 0, -24), ['', '#ff9f1c', '#ffffff', '#7cd96a', '#ffd23f'][p.feather], { fine: 0.4, reach: 0.8 }); }
        if (p.coins && !gn) { var cn = lathe([[0, 0], [6, 0], [6, 2.2], [4.7, 2.2], [4.5, 1.6], [0, 1.6]]), D = []; [[-1.0, 0], [-0.62, 0], [-0.81, 1], [0.62, 0], [0.98, 0]].slice(0, p.coins).forEach(function (q) { var r = R + b + 7.5, a = q[0]; D.push(put(cn, [Math.sin(a) * r, q[1] * 2.2, Math.cos(a) * r])); }); F.on('coins').add('coins', any(D), C[2], { fine: 0.42 }); }
        F.on('hat'); F.R.bones.hat.at = crown; stickOn(F, p, crown);
        return F.done();
      }
      //#page
      holidayPage({
        code: 'MM-052', category: "ST PATRICK'S // HATS", title: 'Leprechaun Hat', fileName: 'Leprechaun_Hat', minFrame: 95,
        partNames: { brim: 'Brim', crown: 'Hat', band: 'Band', buckle: 'Buckle', clover: 'Clover', feather: 'Feather', quill: 'Quill', coins: 'Coins', coat: 'Coat', coatTrim: 'Belt', boots: 'Boots', beard: 'Beard', mustache: 'Mustache', nose: 'Nose', skin: 'Face', eyes: 'Eyes', shine: 'Eye sparkle', mouth: 'Smile', cheeks: 'Cheeks', arms: 'Sleeves', hands: 'Hands' },
        styles: { view: [18, 10], hint: 'Just the hat, or a leprechaun under it', cats: [{ key: 'who', label: 'Make a' }, { key: 'front', label: 'Hat front' }, { key: 'feather', label: 'Feathers' }, { key: 'beard', label: 'Beards', show: function (p) { return p.who > 0; } }, { key: 'eyes', label: 'Eyes', show: function (p) { return p.who === 2 || p.front === 4; } }, { key: 'scheme', label: 'Colors' }] },
        paints: [['Hat and coat', 'cHat'], ['Band', 'cBand'], ['Emblem', 'cEmblem'], ['Beard', 'cBeard'], ['Feather', 'cFeather']],
        stickers: { on: /./, sizes: [5, 24, 11], shapes: [['clover', 'Clover'], ['star', 'Star'], ['heart', 'Heart'], ['moon', 'Moon'], ['dot', 'Dot']] },
        tap: function () { Stage.knock([784, 988, 1175]); Stage.burst(['leaf', 'star'], undefined, 11); return false; },
        parameters: [
          opt('Style', 'who', 'Make', ['Hat', 'Leprechaun gnome', 'Leprechaun'], 0), opt('Style', 'eyes', 'Eyes', EYE_STYLES, 0, function (p) { return p.who === 2 || p.front === 4; }), opt('Style', 'scheme', 'Colors', ['Irish green', 'Forest', 'Spring green', 'Black', 'White', 'Pink', 'Purple'], 0), opt('Style', 'front', 'Front', ['Plain band', 'Buckle', 'Clover', 'Buckle and clover', 'Smiley face'], 1), opt('Style', 'leaves', 'Clover leaves', ['Three', 'Four'], 0, function (p) { return p.front >= 2; }), opt('Style', 'feather', 'Feather', ['None', 'Orange', 'White', 'Green', 'Gold'], 1), opt('Style', 'beard', 'Beard', ['Ginger', 'Auburn', 'White', 'Blond'], 0, function (p) { return p.who > 0; }), num('Style', 'coins', 'Coins beside the hat', 0, 5, 3, '', 1, function (p) { return p.who === 0; }), sizeParam(),
          num('Hat', 'height', 'Hat height', 65, 150, 100), num('Hat', 'width', 'Hat width', 80, 125, 100), num('Hat', 'flare', 'Top width', 75, 120, 108), opt('Hat', 'dent', 'Dented top', ['Off', 'On'], 0),
          num('Hat', 'brim', 'Brim width', 25, 80, 55), num('Hat', 'curl', 'Brim curl', 0, 7, 4, 'mm', 1), num('Hat', 'band', 'Band height', 5, 14, 9, 'mm', 1), num('Hat', 'emblem', 'Emblem size', 75, 130, 100)
        ],
        presets: [['Lucky hat', {}], ['Leprechaun gnome', { who: 1, front: 1, brim: 45 }], ['Four-leaf topper', { front: 3, leaves: 1, scheme: 1, height: 130, feather: 0 }], ['Spring clover', { scheme: 2, front: 2, feather: 2, height: 80 }], ['White-bearded gnome', { who: 1, beard: 2, scheme: 1, front: 2, leaves: 1, brim: 45, height: 125, feather: 0 }], ['Bowler', { scheme: 3, height: 65, flare: 88, front: 2, brim: 45, coins: 5 }], ['Lucky leprechaun', { who: 2, front: 1, brim: 45, feather: 3 }], ['Smiling hat', { front: 4, scheme: 2, feather: 1, coins: 4 }], ['Pink lady', { scheme: 5, front: 3, feather: 2, leaves: 1 }], ['Old wizard', { who: 2, scheme: 6, beard: 2, front: 2, leaves: 1, height: 140, flare: 80, feather: 0, eyes: 2 }]]
      }, buildLep);
