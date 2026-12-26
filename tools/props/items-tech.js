      // ---- Gadgets. All but the laptop and the turntable are flat behind and print on their backs ----
      function sticker(b, i, o) { b.badge(i, Object.assign({ color: i === 9 || i === 6 ? '#fff1cf' : undefined }, o)); } // a badge that also shows on dark things
      item({ id: 'headphones', name: 'Headphones', set: 'Gadgets', words: 'music headset gaming earphones cat ears dj', lays: true, view: [24, 10], paints: ['Shell', 'Cushions', 'Trim'],
        pick: { cup: ['Ear cups', ['Round', 'Oval', 'Square']], ears: ['Ears', ['None', 'Cat', 'Bunny', 'Bear']], badge: ['On the cups', BADGE_NAMES, 0], boom: ['Microphone', ['None', 'Microphone'], 0], pad: ['Band cushion', ['None', 'Cushion'], 1] },
        slide: { big: ['Ear cup size', '%', 80, 125, 5, 100], tall: ['Band height', '%', 80, 140, 5, 100] },
        looks: [['Kitty gamer', { ears: 1, boom: 1, cA: 20, badge: 6 }], ['Studio', { cup: 1, cA: 1, cC: 4 }], ['Star DJ', { cup: 0, badge: 2, cA: 18, big: 115 }], ['Bunny beats', { ears: 2, cA: 13, badge: 1 }]],
        make: function (q, b) {
          var s = ['round', 'oval', 'square'][q.cup], K = q.big / 100, up = [['zone', 1, 13, 24, 1 + (q.tall / 100 - 1) * 2]], cup = { w: [['move', 0, -11, 0], ['size', 1, K, 1], ['move', 0, 11, 0]] };
          b.over = [['move', 0, q.boom ? 5.6 : Math.max(0, 12.4 * K - 11) + 1, 0]];
          b.put('band', { c: 0, w: up }); if (q.pad) b.put('padding', { c: 1, as: 'cushions', w: up }); b.put('slides', { c: 2, as: 'trim', w: up });
          b.put('shell@' + s, Object.assign({ c: 0, as: 'ear cups' }, cup)); b.put('cushion@' + s, Object.assign({ c: 1, as: 'cushions' }, cup)); b.put('ring@' + s, Object.assign({ c: 2, as: 'trim' }, cup));
          if (q.ears) { var e = ['', 'cat', 'bunny', 'bear'][q.ears]; b.put('ears@' + e, { c: 0, w: up }); b.put('earsin@' + e, { as: 'inner ears', w: up }); }
          if (q.boom) { b.put('boom', { as: 'microphone' }); b.put('boomtip', { as: 'microphone tip' }); }
          [90, -90].forEach(function (a) { sticker(b, q.badge, { ry: a, k: 0.86 * Math.min(K, 1.05), at: [a > 0 ? 22.5 : -22.5, 11, 6.2] }); });
        } });
      item({ id: 'tv', name: 'TV', set: 'Gadgets', words: 'television screen monitor retro telly', lays: true, view: [18, 8], paints: ['Frame', 'Trim', 'Legs'],
        pick: { style: ['Style', ['Retro', 'Flat screen', 'Bubble']], show: ['On the screen', ['Off', 'Color bars', 'Hills', 'Happy face', 'Emblem'], 1], badge: ['Emblem', BADGE_NAMES.slice(1), 0, function (q) { return q.show === 4; }], aerial: ['Aerial', ['None', 'Aerial', 'Cat ears'], 1] },
        slide: { wide: ['Width', '%', 80, 150, 5, 100], tall: ['Height', '%', 80, 130, 5, 100] },
        looks: [['Saturday cartoons', { style: 0, show: 1 }], ['Movie night', { style: 1, show: 2, aerial: 0, wide: 120 }], ['Kitty TV', { style: 2, show: 3, aerial: 2 }], ['Love channel', { style: 2, show: 4, badge: 0, cA: 15 }]],
        cards: { badge: { show: 4 } },
        make: function (q, b) {
          var s = ['retro', 'flat', 'cube'][q.style], W = q.wide / 100, T = q.tall / 100, half = [17, 16, 17][q.style] * T, cy = half + 5.4, mid = [['size', W, T, 1], ['move', 0, cy, 0]];
          b.put('body@' + s, { c: 0, w: mid }); if (!q.style) b.put('front@retro', { c: 1, as: 'front', color: '#f4ead4', w: mid }); b.put('screen@' + s, { w: mid }); b.put('legs@' + s, { c: 2, k: [W, 1, 1] });
          if (q.style !== 1) b.put('knobs@' + s, { as: 'knobs', c: 1, color: '#f0b93a', w: mid }); if (!q.style) b.put('vents', { w: mid });
          var c = [[-4.6, 0, 17.4, 0.84, 0.94], [0, 0, 5.6, 1.6, 1.32], [0, 1.4, 17, 0.9, 0.98]][q.style], at = [c[0] * W, cy + c[1] * T, c[2]], fit = { k: [c[3] * W, c[4] * T, 1], at: at }, u = Math.min(c[3] * W, c[4] * T);
          function show(n, as, o) { b.put(n, Object.assign({ as: as }, fit, o)); }
          if (q.show === 1) for (var i = 0; i < 7; i++) show('bar' + i, 'color bar ' + (i + 1));
          if (q.show === 2) { show('sky', 'sky'); show('hills', 'hills'); show('sun', 'sun'); show('cloud', 'cloud'); }
          if (q.show === 3) { show('face', 'face', { k: [u, u, 1] }); show('blush', 'cheeks', { k: [u, u, 1] }); }
          if (q.show === 4) sticker(b, q.badge + 1, { k: 1.5 * u, at: at });
          var top = cy + half; if (q.aerial === 1) b.put('aerial', { at: [0, top, 0] }); if (q.aerial === 2) b.put('ears', { c: 0, color: b.D.parts['body@' + s].c, at: [0, top - 1, 0], k: [W, 1, q.style === 1 ? 0.42 : 1] });
        } });
      item({ id: 'phone', name: 'Phone', set: 'Gadgets', words: 'smartphone mobile cell call text', lays: true, view: [18, 8], paints: ['Phone', 'Case', 'Trim'],
        pick: { style: ['Style', ['Smartphone', 'Brick phone']], show: ['On the screen', ['Off', 'Apps', 'Chat', 'Emblem'], 1, function (q) { return q.style === 0; }], badge: ['Emblem', BADGE_NAMES.slice(1), 0, function (q) { return q.style === 0 && q.show === 3; }], cover: ['Case', ['None', 'Plain', 'Cat', 'Bunny', 'Bear'], 2, function (q) { return q.style === 0; }] },
        slide: { tall: ['Height', '%', 80, 130, 5, 100], wide: ['Width', '%', 85, 160, 5, 100] },
        looks: [['Kitty case', { cover: 2 }], ['Bunny chat', { cover: 3, show: 2, cB: 19 }], ['Old brick', { style: 1 }], ['Tablet', { wide: 160, cover: 1, show: 1, cB: 15 }]],
        cards: { badge: { show: 3 } },
        make: function (q, b) {
          var S = [['size', q.wide / 100, q.tall / 100, 1]], u = Math.min(q.wide, q.tall) / 100, T = q.tall / 100, W = q.wide / 100, mid = 26.6 * T;
          if (q.style) { ['body@brick', 'screen@brick', 'keys', 'wave'].forEach(function (n, i) { b.put(n, { as: ['phone', 'screen', 'keys', 'signal'][i], c: i === 0 ? 0 : i === 2 ? 2 : undefined, w: S }); }); return; }
          b.over = [['move', 0, q.cover ? 1.6 * T : 0, 0]];
          b.put('body@smart', { as: 'phone', c: 0, w: S }); b.put('screen@smart', { as: 'screen', w: S }); b.put('speaker', { c: 2, w: S }); b.put('buttons', { c: 2, as: 'speaker', w: S });
          if (q.show === 1) for (var i = 0; i < 4; i++) b.put('apps' + i, { as: 'apps ' + (i + 1), w: S });
          if (q.show === 2) { b.put('chat', { w: S }); b.put('reply', { as: 'replies', w: S }); b.put('chatlines', { as: 'words', w: S }); }
          if (q.show === 3) sticker(b, q.badge + 1, { k: 1.7 * u, at: [0, mid, 5.2] });
          if (q.cover) b.put('case', { c: 1, w: S }); if (q.cover > 1) { b.put('ears@' + ['cat', 'bunny', 'bear'][q.cover - 2], { as: 'case', c: 1, w: [['size', W, 1, 1], ['move', 0, 52 * (T - 1), 0]] }); if (q.cover === 4) b.put('earsin', { as: 'inner ears', w: [['size', W, 1, 1], ['move', 0, 52 * (T - 1), 0]] }); }
        } });
      item({ id: 'laptop', name: 'Laptop', set: 'Gadgets', words: 'computer notebook code keyboard pc', view: [22, 26], paints: ['Case', 'Keys', 'Trackpad'],
        pick: { show: ['On the screen', ['Off', 'Code', 'Chart', 'Happy face', 'Emblem'], 1], badge: ['Emblem', BADGE_NAMES.slice(1), 1, function (q) { return q.show === 4; }], mouse: ['Mouse', ['None', 'Mouse'], 0] },
        slide: { lean: ['Screen angle', '°', 0, 30, 5, 15], wide: ['Width', '%', 75, 130, 5, 100], tall: ['Screen height', '%', 80, 120, 5, 100] },
        looks: [['Night coder', { show: 1, cA: 1, cB: 5, mouse: 1 }], ['Busy office', { show: 2 }], ['Happy helper', { show: 3, cA: 13 }], ['Pink dream', { show: 4, badge: 0, cA: 20, cB: 23 }]],
        cards: { badge: { show: 4 } },
        make: function (q, b) {
          var W = q.wide / 100, T = q.tall / 100, S = [['size', W, 1, 1]], back = [['zone', 1, 6, 28, 1 + (T - 1) * 1.3], ['size', W, 1, 1], ['swing', 2, -12.4, q.lean]], u = Math.min(W, 1 + (T - 1) * 1.3);
          b.put('base', { c: 0, as: 'case', w: S }); b.put('deck', { w: S }); b.put('keys', { c: 1, w: S }); b.put('pad', { as: 'trackpad', c: 2, w: S }); b.put('lid', { c: 0, as: 'case', w: back }); b.put('screen', { w: back });
          var on = { at: [0, b.note.mid[0], b.note.mid[1]], w: back }, round = { k: [u / W, 1, 1] };
          if (q.show === 1) for (var i = 0; i < 4; i++) b.put('code' + i, Object.assign({ as: 'code ' + (i + 1) }, on));
          if (q.show === 2) { b.put('axis', on); b.put('bars', on); }
          if (q.show === 3) { b.put('face', Object.assign({}, on, round)); b.put('blush', Object.assign({ as: 'cheeks' }, on, round)); }
          if (q.show === 4) sticker(b, q.badge + 1, Object.assign({}, on, { k: [1.6 * u / W, 1.6, 1] }));
          if (q.mouse) { var m = { at: [21 * (W - 1) + 0.5, 0, 0] }; b.put('mouse', m); b.put('mousewheel', Object.assign({ as: 'mouse wheel' }, m)); }
        } });
      item({ id: 'gamepad', name: 'Game controller', set: 'Gadgets', words: 'video game console joystick gamer', lays: true, view: [12, 10], paints: ['Body', 'Sticks', 'Plate'],
        pick: { style: ['Style', ['Modern', 'Retro', 'Bubble']], badge: ['In the middle', BADGE_NAMES, 0], ears: ['Ears', ['None', 'Cat', 'Bear'], 0], cable: ['Cable', ['None', 'Cable'], 0] },
        slide: { wide: ['Width', '%', 85, 135, 5, 100], stick: ['Stick size', '%', 80, 130, 5, 100] },
        looks: [['Player one', { style: 0, cA: 1, badge: 3 }], ['Old school', { style: 1, cable: 1 }], ['Kitty pad', { style: 0, ears: 1, cA: 20, badge: 6 }], ['Bubble gum', { style: 2, ears: 2, badge: 1, cA: 19 }]],
        make: function (q, b) {
          var s = ['modern', 'retro', 'round'][q.style], W = q.wide / 100, own = b.D.parts['body@' + s].c, S = [['mid', 0, 6, 1 + (W - 1) * 4.4]], X = 26.4 * (W - 1), Z = 8.4, K = q.stick / 100;
          b.over = [['move', 0, 0.4, 0]];
          b.put('body@' + s, { c: 0, w: S }); if (q.style !== 1) b.put('triggers', { c: 1, as: 'sticks', w: S }); else b.put('plate@retro', { c: 2, w: S });
          var y = q.style === 1 ? 12 : 19.4, x = 16.6 + X;
          if (q.style === 1) { b.put('dpad', { c: 1, as: 'pad', at: [-16.6 - X, y, 8.5], color: '#8d94a3' }); b.put('redbuttons', { as: 'buttons', at: [15.6 + X, y, 8.5] }); b.put('pills', { as: 'small buttons', at: [0, 7, 8.5] }); }
          else {
            b.put('dpad', { c: 1, as: 'pad', at: [-x, y - (q.style ? 4 : 0), Z] }); for (var i = 0; i < 4; i++) b.put('button' + i, { as: 'button ' + (i + 1), at: [x, y - (q.style ? 4 : 0), Z] });
            if (!q.style) [-1, 1].forEach(function (g) { b.put('stick', { c: 1, as: 'sticks', k: [K, K, 1], at: [g * (8 + X * 0.5), 14.4, Z] }); });
          }
          sticker(b, q.badge, { k: q.style === 0 ? 0.52 : 0.72, at: [0, q.style === 0 ? 21.8 : q.style === 1 ? 14.6 : 13, q.style === 1 ? 8.6 : 8.4] });
          if (q.ears) { b.put('ears@' + ['', 'cat', 'bear'][q.ears], { as: 'body', c: 0, color: own, w: S }); if (q.ears === 2) b.put('earsin', { as: 'inner ears', w: S }); }
          if (q.cable) b.put('cable', { at: [0, q.style === 1 ? 0 : 2, 0] });
        } });
      item({ id: 'mic', name: 'Microphone', set: 'Gadgets', words: 'sing karaoke stage podcast radio music', lays: true, view: [16, 6], paints: ['Handle', 'Head', 'Trim'],
        pick: { style: ['Style', ['Stage', 'Old radio']], badge: ['Sticker', BADGE_NAMES, 0], cable: ['Cable', ['None', 'Cable'], 0, function (q) { return q.style === 0; }], noise: ['Sound waves', ['None', 'Waves'], 0, function (q) { return q.style === 0; }] },
        slide: { grip: ['Handle length', '%', 60, 150, 5, 100], big: ['Head size', '%', 80, 130, 5, 100] },
        looks: [['Karaoke star', { style: 0, cA: 20, badge: 2, cable: 1 }], ['Live on air', { style: 1 }], ['Golden voice', { style: 0, cB: 4, cable: 0 }], ['Radio love', { style: 1, badge: 1, cB: 14 }]],
        cards: { noise: { style: 0 }, cable: { style: 0 } },
        make: function (q, b) {
          var G = q.grip / 100, K = q.big / 100;
          if (q.style) {
            var up = [['zone', 1, 5, 17, G]], y = 12 * (G - 1), h = [['move', 0, -21, 0], ['size', K, K, 1], ['move', 0, 21 + y, 0]];
            b.put('stand', { c: 0, as: 'handle', w: up }); b.put('grip@retro', { c: 0, as: 'handle', w: up }); b.put('head@retro', { c: 1, w: h }); b.put('mesh', { w: h }); b.put('ribs', { c: 1, as: 'head', w: h }); sticker(b, q.badge, { k: 0.8 * K, at: [0, 21 + y + 15 * K, 12] }); return;
          }
          var U = [['zone', 1, 2, 24, 1 + (G - 1) * 1.6]], Y = 35.2 * (G - 1), H = [['move', 0, -36, 0], ['size', K, K, 1 + (K - 1) * 0.7], ['move', 0, 36 + Y, 0]];
          b.over = [['move', 0, q.cable ? 10.6 : 0.2, 0]];
          b.put('grip@stage', { c: 0, as: 'handle', w: U }); b.put('collar', { c: 2, at: [0, Y, 0] }); b.put('head@stage', { c: 1, w: H }); b.put('net', { w: H });
          if (q.badge) sticker(b, q.badge, { k: 0.56, at: [0, 24 + Y, 6.6] }); else b.put('switch', { at: [0, Y, 0] });
          if (q.cable) b.put('cable'); if (q.noise) b.put('noise', { as: 'sound waves', w: [['mid', 0, 6, 1 + (K - 1) * 1.6], ['move', 0, Y + 10 * (K - 1), 0]] });
        } });
      item({ id: 'telephone', name: 'Telephone', set: 'Gadgets', words: 'phone rotary retro call dial', lays: true, view: [18, 8], paints: ['Phone', 'Dial', 'Trim'],
        pick: { dial: ['Dial', ['Round dial', 'Push buttons', 'Emblem']], badge: ['Emblem', BADGE_NAMES.slice(1), 0, function (q) { return q.dial === 2; }], cord: ['Cord', ['None', 'Curly cord'], 1] },
        slide: { wide: ['Width', '%', 85, 130, 5, 100], tall: ['Height', '%', 80, 130, 5, 100] },
        looks: [['Red hotline', {}], ['Mint kitchen', { cA: 13, dial: 1 }], ['Midnight call', { cA: 1, cB: 4 }], ['Love line', { cA: 20, dial: 2 }]],
        cards: { badge: { dial: 2 } },
        make: function (q, b) {
          var W = q.wide / 100, T = q.tall / 100, S = [['size', W, 1, 1], ['zone', 1, 14, 22, 1 + (T - 1) * 3]], c = [0, Math.max(0, 5 * (T - 1)), 0], u = Math.min(W, 1.05);
          b.over = [['move', 0, 0.6, 0]];
          b.put('body', { c: 0, as: 'phone', w: S }); b.put('cradle', { c: 0, as: 'phone', w: S }); b.put('handset', { c: 0, w: S }); b.put('caps', { c: 2, as: 'trim', w: S }); b.put('feet', { w: S });
          var o = { at: c, k: [u, 1, 1] };
          if (q.dial === 0) { b.put('dial', { c: 1, at: c }); b.put('holes', { at: c }); b.put('hub', { c: 2, as: 'trim', at: c }); }
          if (q.dial === 1) { b.put('pushplate', Object.assign({ as: 'dial', c: 1 }, o)); b.put('keys', o); }
          if (q.dial === 2) { b.put('dial', { c: 1, at: c }); sticker(b, q.badge + 1, { k: 1.2, at: [0, 12 + c[1], 14.2], color: q.badge === 8 ? '#2f3340' : undefined }); }
          if (q.cord) b.put('cord', { w: [['zone', 1, 14, 22, 1 + (T - 1) * 3], ['move', -21 * (W - 1), 0, 0]] });
        } });
      item({ id: 'turntable', name: 'Record player', set: 'Gadgets', words: 'vinyl turntable music dj record', view: [22, 38], paints: ['Case', 'Record', 'Label'],
        pick: { style: ['Style', ['Wooden', 'Suitcase']], badge: ['On the label', BADGE_NAMES, 0], lid: ['In the lid', BADGE_NAMES, 9, function (q) { return q.style === 1; }] },
        slide: { wide: ['Width', '%', 95, 130, 5, 100], disc: ['Record size', '%', 75, 105, 5, 100] },
        looks: [['Sunday jazz', { style: 0 }], ['Travel tunes', { style: 1 }], ['Party pink', { style: 1, cA: 20, cC: 10, lid: 1 }], ['Golden record', { style: 0, cA: 1, cB: 4, badge: 2 }]],
        cards: { lid: { style: 1 } },
        make: function (q, b) {
          var W = q.wide / 100, S = [['mid', 0, 4, 1 + (W - 1) * 5.4]], K = q.disc / 100, d = -(W - 1) * 10, e = 21 * (W - 1), D = [['move', 5, 0, 0], ['size', K, 1, K], ['move', d - 5, 0, 0]];
          b.put(q.style ? 'base@case' : 'base@wood', { c: 0, as: 'case', w: S }); if (q.style) { b.put('trim@case', { as: 'trim', w: S }); b.put('clasps', { as: 'trim', w: S }); b.put('lid', { c: 0, as: 'case', w: S.concat([['swing', 2, -18, 10]]) }); b.put('lidin', { as: 'lining', w: S.concat([['swing', 2, -18, 10]]) }); sticker(b, q.lid, { k: 1.5, at: [0, 21, -15.4], w: [['swing', 2, -18, 10]], color: q.lid === 9 ? '#2f3340' : undefined }); }
          b.put('platter', { w: D }); b.put('record', { c: 1, w: D }); b.put('label', { c: 2, w: D }); if (q.badge) sticker(b, q.badge, { rx: -90, k: 0.72, at: [d - 5, 11, 0] }); else b.put('spindle', { w: D });
          b.put('arm', { w: [['move', e, 0, 0]] }); b.put('dials', { w: [['move', e, 0, 0]] });
        } });
      item({ id: 'robot', name: 'Robot', set: 'Gadgets', words: 'android bot toy friend tin', lays: true, view: [18, 6], paints: ['Body', 'Limbs', 'Trim'],
        pick: { head: ['Head', ['Box', 'Dome', 'TV']], eyes: ['Eyes', ['Round', 'Happy', 'One big eye', 'Hearts']], arms: ['Arms', ['Down', 'Hands up', 'On the hips'], 1], legs: ['Legs', ['Feet', 'Tracks']], aerial: ['On top', ['Nothing', 'One aerial', 'Two aerials', 'Propeller'], 1], front: ['Front', ['Buttons', 'Gauge', 'Emblem']], badge: ['Emblem', BADGE_NAMES.slice(1), 0, function (q) { return q.front === 2; }] },
        slide: { tall: ['Body height', '%', 75, 150, 5, 100], wide: ['Body width', '%', 85, 140, 5, 100], big: ['Head size', '%', 80, 135, 5, 100] },
        looks: [['Hello bot', { arms: 1 }], ['Moon rover', { legs: 1, head: 1, eyes: 2, aerial: 2, arms: 0, cA: 5, front: 1 }], ['Love bot', { eyes: 3, front: 2, cA: 20, arms: 2 }], ['Sky bot', { head: 2, eyes: 1, aerial: 3, cA: 10, front: 1 }]],
        cards: { badge: { front: 2 } },
        make: function (q, b) {
          var T = q.tall / 100, W = q.wide / 100, K = q.big / 100, low = q.legs ? -1.4 : 0, up = 12 * (T - 1) * 1.6, X = 11.5 * (W - 1), S = [['size', W, 1, 1], ['zone', 1, 18, 30, 1 + (T - 1) * 1.6], ['move', 0, low, 0]], A = [['widen', X, 2], ['move', 0, up + low, 0]], top = 34 + up + low;
          b.put('body', { c: 0, w: S }); b.put('hips', { c: 1, as: 'limbs', at: [0, low, 0] }); b.put('neck', { c: 1, as: 'limbs', at: [0, up + low, 0] });
          var h = ['box', 'dome', 'tv'][q.head], H = { k: [K, K, 1], at: [0, top + 2, 0] }; b.put('head@' + h, Object.assign({ c: 0, as: 'body', color: '#4fb7c4' }, H)); b.put('visor', H); b.put('eyes@' + ['round', 'happy', 'one', 'heart'][q.eyes], H); if (q.eyes !== 2) b.put('smile', H);
          b.put('earcaps', Object.assign({ c: 2, as: 'trim' }, H)); if (q.aerial) b.put('aerial@' + ['', 'one', 'two', 'prop'][q.aerial], { c: 2, as: 'trim', at: [0, top + 2 + 18.6 * (K - 1), 0] });
          var a = ['down', 'up', 'hips'][q.arms]; b.put('arms@' + a, { c: 1, as: 'limbs', w: A }); b.put('hands@' + a, { c: 2, as: 'trim', w: A });
          var l = q.legs ? 'tracks' : 'feet'; b.put('legs@' + l, { c: 1, as: q.legs ? 'tracks' : 'limbs', w: [['size', W, 1, 1]] }); b.put('feet@' + l, { c: 2, as: 'trim', w: [['size', W, 1, 1]] });
          var P = { at: [0, up / 2 + low, 0] }; b.put('panel', P); if (q.front === 0) { b.put('buttons@0', Object.assign({ as: 'red buttons' }, P)); b.put('buttons@1', Object.assign({ as: 'yellow buttons' }, P)); } if (q.front === 1) b.put('gauge', P); if (q.front === 2) b.badge(q.badge + 1, { k: 0.9, at: [0, 24 + up / 2 + low, 13] });
        } });
      item({ id: 'watch', name: 'Watch', set: 'Gadgets', words: 'wrist smartwatch time clock', lays: true, view: [16, 6], paints: ['Strap', 'Case', 'Trim'],
        pick: { style: ['Case', ['Round', 'Square']], strap: ['Strap', ['Plain', 'Links']], face: ['Face', ['Hands', 'Digital', 'Rings', 'Emblem'], 0], badge: ['Emblem', BADGE_NAMES.slice(1), 9, function (q) { return q.face === 3; }] },
        slide: { big: ['Case size', '%', 85, 130, 5, 100], long: ['Strap length', '%', 70, 130, 5, 100] },
        looks: [['Gold classic', { style: 0, strap: 0, cA: 2 }], ['Fitness', { style: 1, face: 2, cA: 9 }], ['Office time', { style: 0, strap: 1, cB: 5 }], ['Smiley kid', { style: 0, face: 3, badge: 9, cA: 15 }]],
        cards: { badge: { face: 3 } },
        make: function (q, b) {
          var K = q.big / 100, L = q.long / 100, s = q.style ? 'square' : 'round', y = 39.8 * L, S = [['size', Math.min(K, 1.15), L, 1]], R = 14.4 * K, dark = q.style === 1;
          b.over = [['move', 0, y, 0]];
          b.put(q.strap ? 'strap@links' : 'strap@plain', { c: 0, as: 'strap', w: S }); if (q.strap) b.put('links', { c: 2, as: 'trim', w: S }); else { b.put('stitch', { as: 'stitches', w: S }); b.put('holes', { w: S }); }
          if (!q.strap) b.put('buckle', { c: 2, as: 'buckle', w: [['move', 0, 33 * (L - 1), 0]] });
          b.put('case@' + s, { c: 1, k: [K, K, 1] }); b.put('face@' + s, { as: 'face', k: [K, K, 1] }); b.put('crown', { c: 2, as: 'crown', at: [(q.style ? 13 : 15.4) * K, 0, 0] });
          var z = { k: [K * (q.style ? 0.86 : 1), K * (q.style ? 0.96 : 1), 1], at: [0, 0, q.style ? 0.9 : 0], color: dark ? '#fff6ea' : undefined };
          if (q.face === 0) { b.put('ticks', z); b.put('hands', z); }
          if (q.face === 1) { if (!dark) b.put('face@square', { as: 'screen', k: [K * 0.9, K * 0.5, 1], at: [0, 0, -0.4] }); b.put('digits', { k: [K * 0.76, K * (q.style ? 1.1 : 0.95), 1], at: [0, 0, 0.3] }); }
          if (q.face === 2) for (var i = 0; i < 3; i++) b.put('ring' + i, { as: 'ring ' + (i + 1), k: [K, K, 1], at: [0, 0, q.style ? 0.4 : -0.4] });
          if (q.face === 3) sticker(b, q.badge + 1, { k: 1.55 * K, at: [0, 0, q.style ? 7.5 : 6.7], color: !dark && (q.badge === 8 || q.badge === 5 || q.badge === 6) ? '#2f3340' : undefined });
        } });
