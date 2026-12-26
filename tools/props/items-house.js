      // ---- From round the house. Clock, lamp, bulb, umbrella, mailbox, hourglass and globe are flat behind and print on their backs ----
      item({ id: 'clock', name: 'Clock', set: 'Home and fun', words: 'alarm time wall cuckoo morning', lays: true, view: [18, 8], paints: ['Case', 'Dial', 'Trim'],
        pick: { style: ['Style', ['Alarm clock', 'Wall clock', 'Cuckoo clock']], marks: ['Dial', ['Lines', 'Dots', 'Happy face']], ears: ['Bells', ['Bells', 'Cat ears'], 0, function (q) { return q.style === 0; }] },
        slide: { hour: ['Hour', '', 1, 12, 1, 10], minute: ['Minute', '', 0, 55, 5, 10], big: ['Dial size', '%', 85, 130, 5, 100, function (q) { return q.style !== 2; }] },
        looks: [['Wake up', {}], ['Cuckoo', { style: 2, hour: 3, minute: 0 }], ['Kitty clock', { ears: 1, marks: 2, cA: 20 }], ['Station clock', { style: 1, cA: 1, minute: 45, hour: 7 }]],
        cards: { ears: { style: 0 } },
        make: function (q, b) {
          var s = ['alarm', 'wall', 'house'][q.style], f = q.style === 2 ? 'small' : 'round', K = q.style === 2 ? 1 : q.big / 100, at = [0, q.style === 2 ? -4 : 0, 0], o = { at: at, k: [K, K, 1] }, u = q.style === 2 ? 0.72 : K, F = { at: at, k: [u, u, 1] };
          b.over = [['move', 0, q.style === 2 ? 38 : q.style ? 18 * K : 23 * K, 0]];
          b.put('body@' + s, Object.assign({ c: 0, as: 'case' }, q.style === 2 ? {} : o)); b.put('face@' + f, Object.assign({ c: 1, as: 'dial' }, o));
          if (q.marks === 0) b.put('ticks', F); else b.put('dots', F);
          if (q.marks === 2) { b.put('eyes', F); b.put('smile', F); b.put('blush', Object.assign({ as: 'cheeks' }, F)); }
          b.put('hour', Object.assign({ as: 'hands', rz: -(q.hour % 12 + q.minute / 60) * 30 }, F)); b.put('minute', Object.assign({ as: 'hands', rz: -q.minute * 6 }, F)); b.put('pin', Object.assign({ c: 2, as: 'trim' }, F));
          if (q.style === 0) { b.put('feet', Object.assign({ c: 2, as: 'trim' }, o)); if (q.ears) b.put('ears', Object.assign({ c: 0, as: 'case', color: '#d8343f' }, o)); else { b.put('bells', Object.assign({ c: 2, as: 'trim' }, o)); b.put('hammer', o); } }
          if (q.style === 2) { b.put('gable', { c: 0, as: 'case' }); b.put('roof', { c: 2, as: 'trim' }); b.put('door'); b.put('bird'); b.put('weights'); }
        } });
      item({ id: 'lamp', name: 'Lamp', set: 'Home and fun', words: 'light bedside desk lava shade', lays: true, view: [18, 6], paints: ['Stand', 'Shade', 'Trim'],
        pick: { style: ['Style', ['Table lamp', 'Desk lamp', 'Lava lamp']], shade: ['Shade', ['Cone', 'Dome', 'Drum'], 0, function (q) { return q.style === 0; }], badge: ['On the shade', BADGE_NAMES, 0, function (q) { return q.style === 0; }], chain: ['Pull chain', ['None', 'Chain'], 1, function (q) { return q.style === 0; }] },
        slide: { tall: ['Stand height', '%', 80, 160, 5, 100, function (q) { return q.style === 0; }], wide: ['Width', '%', 85, 130, 5, 100] },
        looks: [['Cozy bedside', { shade: 0 }], ['Groovy lava', { style: 2 }], ['Homework', { style: 1 }], ['Starlight', { shade: 2, badge: 2, cA: 1, cB: 17 }]],
        cards: { shade: { style: 0 }, badge: { style: 0, shade: 2 }, chain: { style: 0 } },
        make: function (q, b) {
          var W = q.wide / 100, up = 14 * (q.tall / 100 - 1);
          b.over = [['size', W, 1, 1], ['move', 0, 0.2, 0]];
          if (q.style === 1) { b.put('light'); b.put('stem@desk', { c: 0, as: 'stand' }); b.put('hood', { c: 1, as: 'shade' }); b.put('joints', { c: 2, as: 'trim' }); return; }
          if (q.style === 2) { b.put('stem@lava', { c: 0, as: 'stand' }); b.put('glass', { c: 1 }); b.put('blobs', { c: 2 }); return; }
          var s = ['cone', 'dome', 'drum'][q.shade], at = { at: [0, up, 0] };
          b.put('stem@table', { c: 0, as: 'stand', w: [['zone', 1, 5, 21, 1 + up / 16]] }); b.put('shade@' + s, Object.assign({ c: 1 }, at)); if (!q.shade) b.put('trimlow', Object.assign({ c: 2, as: 'trim' }, at));
          b.put('finial', Object.assign({ c: 0, as: 'stand' }, at)); if (q.chain) b.put('chain', Object.assign({ c: 0, as: 'stand' }, at));
          sticker(b, q.badge, { k: 0.95, rx: [-17, -25, 0][q.shade], at: [0, 33 + up, [16.5, 17.8, 17.6][q.shade]] });
        } });
      item({ id: 'bulb', name: 'Light bulb', set: 'Home and fun', words: 'idea light lamp bright', lays: true, view: [18, 6], paints: ['Glass', 'Cap', 'Inside'],
        pick: { style: ['Shape', ['Classic', 'Globe', 'Flame', 'Heart']], show: ['On it', ['Filament', 'Happy face', 'Emblem']], badge: ['Emblem', BADGE_NAMES.slice(1), 2, function (q) { return q.show === 2; }], rays: ['Rays', ['None', 'Rays'], 0] },
        slide: { big: ['Glass size', '%', 85, 130, 5, 100], cap: ['Cap length', '%', 80, 150, 5, 100] },
        looks: [['Bright idea', { show: 1 }], ['Edison', { show: 0, cB: 4 }], ['Love light', { style: 3, show: 1, cA: 20 }], ['Power up', { style: 1, show: 2, cA: 10 }]],
        cards: { badge: { show: 2 } },
        make: function (q, b) {
          var K = q.big / 100, C = 13 * (q.cap / 100 - 1), G = [['move', 0, -14, 0], ['size', K, K, 1], ['move', 0, 14 + C, 0]], z = q.style > 1 ? -1 : 0, dy = [0, -2.6, -4, -2][q.style], s = q.style === 2 ? 0.78 : 1, f = { at: [0, dy + 31 * (1 - s), z], k: [s, s, 1], w: G };
          b.put('tip'); b.put('cap', { c: 1, w: [['zone', 1, 2, 15, q.cap / 100]] }); b.put('glass@' + ['classic', 'globe', 'flame', 'heart'][q.style], { c: 0, w: G });
          if (q.show === 0) b.put('filament', Object.assign({ c: 2 }, f));
          if (q.show === 1) { b.put('eyes', f); b.put('smile', f); b.put('blush', Object.assign({ as: 'cheeks' }, f)); }
          if (q.show === 2) sticker(b, q.badge + 1, { k: 1.25 * s, at: [0, 32 + dy, 10.1 + z], w: G });
          if (q.show !== 2 && q.style < 1) b.put('shine', { w: G });
          if (q.rays) b.put('rays', { w: G });
        } });
      item({ id: 'chair', name: 'Armchair', set: 'Home and fun', words: 'seat sofa couch throne furniture', view: [28, 18], paints: ['Chair', 'Cushions', 'Trim'],
        pick: { back: ['Back', ['Round', 'Square', 'Heart', 'Throne']], arms: ['Arms', ['Round', 'Square']], seat: ['Seat', ['Plain', 'Stripes']], cushion: ['Pillow', ['None', 'Pillow'], 1], badge: ['On the back', BADGE_NAMES, 0, function (q) { return !q.cushion; }] },
        slide: { wide: ['Width', '%', 85, 220, 5, 100], tall: ['Back height', '%', 80, 140, 5, 100] },
        looks: [['Reading chair', {}], ['Royal throne', { back: 3, arms: 1, cushion: 0, badge: 8, cA: 18, cB: 8 }], ['Sweetheart', { back: 2, cA: 20, cB: 8 }], ['Big sofa', { wide: 200, back: 1, arms: 1, cA: 16, seat: 1 }]],
        cards: { badge: { cushion: 0 } },
        make: function (q, b) {
          var W = q.wide / 100, S = [['mid', 0, 9, 1 + (W - 1) * 2.1]], K = 1 + (W - 1) * 0.99, T = q.tall / 100, up = [['zone', 1, 14, 24, 1 + (T - 1) * 3.4]], back = ['round', 'square', 'heart', 'throne'][q.back], h = 34 * (T - 1);
          b.put('plinth', { c: 2, w: S }); b.put('base', { c: 0, as: 'chair', w: S }); b.put('seat', { c: 1, as: 'cushions', w: S }); if (q.seat) b.put('stripes', { w: S }); b.put('arms@' + (q.arms ? 'square' : 'round'), { c: 0, as: 'chair', w: S });
          b.put('back@' + back, { c: 0, as: 'chair', w: q.back === 0 || q.back === 2 ? up.concat([['size', K, 1, 1]]) : up.concat(S) });
          if (q.back === 3) b.put('gold', { as: 'gold', w: [['zone', 1, 22, 40, 1 + h / 18]].concat(S) });
          b.put('pad', { c: 1, as: 'cushions', w: up.concat(S) }); if (!q.badge || q.cushion) b.put('tufts', { c: 0, as: 'chair', w: up.concat([['size', K, 1, 1]]) }); else b.badge(q.badge, { k: 1.1, at: [0, 24 + h * 0.6, -5.7] });
          if (q.cushion) b.put('cushion', { as: 'pillow', color: '#ffd84d' });
        } });
      item({ id: 'umbrella', name: 'Umbrella', set: 'Home and fun', words: 'rain parasol weather beach', lays: true, view: [16, 6], paints: ['Canopy', 'Stripes', 'Handle'],
        pick: { style: ['Style', ['Open', 'Closed']], grip: ['Handle', ['Hook', 'Knob']], rain: ['Rain', ['None', 'Drops'], 0, function (q) { return q.style === 0; }] },
        slide: { wide: ['Width', '%', 80, 130, 5, 100], long: ['Stick length', '%', 80, 140, 5, 100, function (q) { return q.style === 0; }] },
        looks: [['Beach day', { style: 0, grip: 1 }], ['Rainy walk', { style: 0, rain: 1, cA: 10, cB: 9 }], ['City gent', { style: 1, cA: 1 }], ['Bubble gum', { style: 0, cA: 20, cB: 19 }]],
        cards: { rain: { style: 0 } },
        make: function (q, b) {
          var W = q.wide / 100, up = q.style ? 0 : 20 * (q.long / 100 - 1), S = [['size', W, 1, 1], ['move', 0, up, 0]];
          b.over = [['move', 0, 7, 0]];
          b.put('stick', { w: [['zone', 1, 6, 24, 1 + up / 18]] }); b.put(q.grip ? 'knob' : 'hook', { c: 2, as: 'handle' });
          if (q.style) { b.put('closed', { c: 0, as: 'canopy', w: S }); b.put('band', { c: 1, as: 'stripes', w: S }); b.put('top', { as: 'stick', w: S }); return; }
          b.put('canopy0', { c: 0, as: 'canopy', w: S }); b.put('canopy1', { c: 1, as: 'stripes', w: S }); b.put('ribs', { as: 'stick', w: S }); b.put('top', { as: 'stick', w: S }); if (q.rain) b.put('drops', { as: 'rain', w: S });
        } });
      item({ id: 'suitcase', name: 'Suitcase', set: 'Home and fun', words: 'luggage travel bag trip doctor trolley', view: [26, 14], paints: ['Case', 'Leather', 'Metal'],
        pick: { style: ['Style', ['Vintage', 'Trolley', 'Doctor bag']], badge: ['Sticker', BADGE_NAMES, 0], badge2: ['Second sticker', BADGE_NAMES, 0, function (q) { return q.style === 0; }] },
        slide: { wide: ['Width', '%', 80, 140, 5, 100], thick: ['Thickness', '%', 80, 160, 5, 100] },
        looks: [['Grand tour', { badge: 2, badge2: 1 }], ['Airport', { style: 1 }], ['House call', { style: 2, badge: 1 }], ['Pink getaway', { style: 1, cA: 20, badge: 5 }]],
        make: function (q, b) {
          var W = q.wide / 100, D = q.thick / 100, d = 6.5 * (D - 1), S = [['mid', 0, 6, 1 + (W - 1) * 3]], Z = [['size', 1, 1, D]].concat(S), s = ['vintage', 'trolley', 'doctor'][q.style];
          b.put('body@' + s, { c: 0, as: 'case', w: Z });
          if (q.style === 0) { b.put('straps', { c: 1, w: Z }); b.put('corners', { c: 1, as: 'straps', w: Z }); b.put('seam', { c: 1, as: 'straps', w: S }); b.put('buckles', { c: 2, at: [0, 0, d], w: S }); b.put('handle@vintage', { c: 1, as: 'straps' }); sticker(b, q.badge, { k: 0.85, at: [0, 10, 6.4 + d] }); sticker(b, q.badge2, { k: 0.6, rz: 14, at: [-15.2 - 18 * (W - 1), 10, 6.4 + d] }); }
          if (q.style === 1) { if (!q.badge) b.put('ribs', { c: 0, as: 'case', at: [0, 0, d], w: S }); b.put('wheels', { c: 1, w: Z }); b.put('handle@trolley', { c: 2, as: 'handle' }); sticker(b, q.badge, { k: 1.5, at: [0, 19, 6.4 + d] }); }
          if (q.style === 2) { b.put('clasp', { c: 2, w: S }); b.put('handle@vintage', { c: 1, as: 'handle', at: [0, -0.4, 0] }); sticker(b, q.badge, { k: 1.4, rx: -8.5 * D, at: [0, 12.6, 4.98 * D] }); }
        } });
      item({ id: 'candle', name: 'Candle', set: 'Home and fun', words: 'light flame wax cozy', view: [22, 16], paints: ['Wax', 'Holder', 'Flame'],
        pick: { style: ['Style', ['Pillar', 'Twisted', 'Slim']], base: ['Holder', ['None', 'Dish', 'Jar', 'Candlestick'], 1], extra: ['Extras', ['Plain', 'Drips', 'Stripes'], 1, function (q) { return q.style !== 1; }] },
        slide: { tall: ['Candle height', '%', 60, 200, 5, 100], fat: ['Candle thickness', '%', 80, 125, 5, 100], flame: ['Flame size', '%', 70, 130, 5, 100] },
        looks: [['Bedtime', {}], ['Fancy dinner', { style: 1, base: 3, tall: 130 }], ['Vanilla jar', { style: 0, base: 2, extra: 0, tall: 80 }], ['Birthday', { style: 2, extra: 2, base: 0, tall: 120 }]],
        make: function (q, b) {
          var T = q.tall / 100, slim = q.style === 2, F = Math.min(q.fat / 100, slim ? 1.25 : q.base === 2 ? 1.1 : 1.25), up = [0, 2.8, 15.6, 18][q.base], h = 18 * (T - 1) * 1.6, S = [['zone', 1, 2, 20, 1 + (T - 1) * 1.6], ['round', q.base === 3 && !slim ? F * 0.75 : F]], f = q.flame / 100;
          b.over = []; b.put('wax@' + ['pillar', 'twist', 'slim'][q.style], { c: 0, as: 'wax', w: S.concat([['move', 0, up, 0]]) });
          var R = slim ? 0.53 : 1; if (q.extra === 1 && q.style !== 1) b.put('drips', { c: 0, w: [['round', R * (q.base === 3 && !slim ? F * 0.75 : F)], ['move', 0, h + up + (slim ? -0.4 : 0), 0]] });
          if (q.extra === 2 && slim) b.put('stripe', { as: 'stripes', w: S.concat([['move', 0, up, 0]]) });
          if (q.extra === 2 && !q.style) [8, 15, 22].forEach(function (y) { b.put('wax@pillar', { as: 'stripes', color: '#ff8fb0', k: [1.03, 0.09, 1.03], at: [0, y * (1 + (T - 1) * 1.2), 0], w: [['round', q.base === 3 ? F * 0.75 : F], ['move', 0, up, 0]] }); });
          b.put('wick', { at: [0, h + up, 0] }); b.put('flame', { c: 2, k: 1, w: [['move', 0, -31, 0], ['size', f, f, f], ['move', 0, 31 + h + up, 0]] }); b.put('glow', { w: [['move', 0, -31, 0], ['size', f, f, f], ['move', 0, 31 + h + up, 0]] });
          if (q.base) b.put(['', 'dish', 'jar', 'stand'][q.base], { c: 1, as: 'holder' });
        } });
      item({ id: 'vase', name: 'Flower vase', set: 'Home and fun', words: 'flowers bouquet plant tulip daisy rose', view: [22, 14], paints: ['Vase', 'Flowers', 'Leaves'],
        pick: { style: ['Vase', ['Round', 'Tall', 'Jug']], flower: ['Flowers', ['Tulips', 'Daisies', 'Roses', 'Sunflowers']], front: ['On the vase', ['Bands', 'Happy face', 'Emblem', 'Plain']], badge: ['Emblem', BADGE_NAMES.slice(1), 0, function (q) { return q.front === 2; }] },
        slide: { count: ['Flowers', '', 1, 7, 1, 5], long: ['Stem length', '%', 70, 140, 5, 100], big: ['Flower size', '%', 80, 125, 5, 100] },
        looks: [['Spring tulips', {}], ['Daisy smile', { flower: 1, front: 1, cA: 13 }], ['Valentine', { flower: 2, front: 2, style: 1, cA: 0 }], ['Summer sun', { flower: 3, style: 2, count: 3 }]],
        cards: { badge: { front: 2 } },
        make: function (q, b) {
          var s = ['round', 'tall', 'jug'][q.style], top = b.note['top@' + s], wall = b.note['wall@' + s], f = ['tulip', 'daisy', 'rose', 'sunny'][q.flower], n = q.count, K = q.big / 100 * (q.flower === 3 ? 0.9 : 1), y0 = [10, 11, 10][q.style];
          b.put('vase@' + s, { c: 0 }); b.put('water@' + s, { as: 'soil' }); if (q.front === 0) b.put('band@' + s, { as: 'bands' });
          var W = [['wall', wall, y0, 0]]; if (q.front === 1) { b.put('eyes', { k: 1.2, w: W }); b.put('blush', { as: 'cheeks', k: 1.2, w: W }); } if (q.front === 2) sticker(b, q.badge + 1, { k: 1.1, w: W });
          for (var i = 0; i < n; i++) {
            var mid = i === 0, a = mid ? 0 : (i - 1) / Math.max(n - 1, 1) * 360 + 20, t = mid ? 0 : 19, L = q.long / 100 * (mid ? 22 : 15.6), r = mid ? 0 : 2.8;
            var P = function (o, y) { return Object.assign({ w: [['move', 0, y, 0], ['swing', 0, 0, -t], ['move', 0, 0, r], ['turn', a], ['move', 0, top - 1, 0]] }, o); };
            b.put('stem', P({ c: 2, as: 'leaves', k: [1, L / 18, 1] }, 0)); b.put('leaf', P({ c: 2, as: 'leaves', k: 0.8, ry: 90 + i * 70 }, L * 0.16));
            b.put(f, P({ c: 1, as: 'flowers', color: f === 'daisy' && n > 2 && i % 2 ? '#ffd3e0' : undefined, k: K }, L)); if (b.D.parts[f + 'mid']) b.put(f + 'mid', P({ as: 'flower middles', k: K }, L));
          }
        } });
      item({ id: 'mailbox', name: 'Mailbox', set: 'Home and fun', words: 'letter post mail envelope', lays: true, view: [20, 8], paints: ['Box', 'Post', 'Flag'],
        pick: { style: ['Style', ['Rounded', 'Pillar box', 'Little house']], letter: ['Letter', ['None', 'In the box'], 1], flag: ['Flag', ['None', 'Up', 'Down'], 1, function (q) { return q.style !== 1; }], badge: ['On the box', BADGE_NAMES, 0], grass: ['At the bottom', ['Nothing', 'Grass', 'Grass and flowers'], 2] },
        slide: { tall: ['Post height', '%', 60, 150, 5, 100], wide: ['Width', '%', 90, 130, 5, 100] },
        looks: [['Country road', {}], ['Red pillar', { style: 1, grass: 0 }], ['Bird lane', { style: 2, flag: 1 }], ['Love letter', { style: 0, cA: 20, badge: 1, letter: 1 }]],
        cards: { flag: { style: 0 } },
        make: function (q, b) {
          var s = ['arch', 'pillar', 'house'][q.style], T = 14 * (q.tall / 100 - 1), W = q.wide / 100, P = q.style === 1 ? [['zone', 1, 8, 16, 1 + T / 8]] : [['zone', 1, 2, 16, 1 + T / 14]], S = [['mid', 0, 5, 1 + (W - 1) * 2.4]], e = 12 * (W - 1), w = P.concat(S);
          b.put('post@' + s, { c: 1, w: q.style === 1 ? w : P }); b.put('box@' + s, { c: 0, w: w }); b.put('door@' + s, { c: q.style === 2 ? 2 : 0, as: q.style === 2 ? 'roof' : q.style ? 'box' : 'door', w: w });
          if (q.style !== 1) b.put('knob@' + s, { as: q.style === 2 ? 'hole' : 'knob', color: q.style === 2 ? '#2f3340' : undefined, w: q.letter && !q.badge && q.style === 2 ? P : P });
          if (q.flag && q.style !== 1) b.put(q.flag === 1 ? 'flag' : 'flagdown', { c: 2, as: 'flag', at: [e, 0, 0], w: P });
          if (q.style === 1) { b.put('slot', { at: [0, 36, 12], w: P }); if (!q.badge) { b.put('knob@pillar', { as: 'notice', w: P }); b.put('lines', { w: P }); } if (q.letter) { b.put('letter', { k: [0.8, 0.8, 1], at: [0, 37.4, 12.6], w: P }); b.put('letterlines', { k: [0.8, 0.8, 1], at: [0, 37.4, 12.6], w: P }); } sticker(b, q.badge, { k: 1.05, at: [0, 22, 11.9], w: P }); }
          else { var y = q.style ? 34.6 : 31, z = q.style ? 14 : 16.2; if (q.letter && !q.badge) { var L = { k: [0.92, 0.92, 1], at: [0, q.style ? 34 : 31, z], w: P }; b.put('letter', L); b.put('letterlines', L); b.put('seal', L); } sticker(b, q.badge, { k: 1.1, at: [0, y, z - 0.2], w: P }); }
          if (q.grass) b.put('grass'); if (q.grass === 2) b.put('flowers');
        } });
      item({ id: 'toaster', name: 'Toaster', set: 'Home and fun', words: 'toast bread breakfast kitchen', view: [24, 18], paints: ['Toaster', 'Base', 'Knobs'],
        pick: { style: ['Style', ['Retro', 'Square']], front: ['Front', ['Plain', 'Happy face', 'Emblem'], 1], badge: ['Emblem', BADGE_NAMES.slice(1), 0, function (q) { return q.front === 2; }], toast: ['Toast', ['None', 'One slice', 'Two slices'], 2], face: ['On the toast', ['Plain', 'Face', 'Butter'], 0, function (q) { return q.toast > 0; }] },
        slide: { wide: ['Width', '%', 85, 140, 5, 100], pop: ['Toast pops up', 'mm', 0, 12, 1, 6, function (q) { return q.toast > 0; }] },
        looks: [['Good morning', {}], ['Toast twins', { front: 0, face: 1, cA: 20 }], ['Butter me up', { style: 1, front: 2, face: 2, cA: 8, badge: 9 }], ['Diner chrome', { front: 0, cA: 5 }]],
        cards: { badge: { front: 2 }, face: { toast: 2, pop: 9 } },
        make: function (q, b) {
          var W = q.wide / 100, S = [['mid', 0, 9, 1 + (W - 1) * 2]], e = 18 * (W - 1), i;
          b.put('body@' + (q.style ? 'box' : 'retro'), { c: 0, as: 'toaster', w: S }); b.put('foot', { c: 1, as: 'base', w: S }); b.put('slots', { w: S }); b.put('lever', { c: 2, as: 'knobs', at: [e, 0, 0] });
          if (q.front !== 1) b.put('dial', { c: 2, as: 'knobs', at: [e, 0, 0] });
          if (q.front === 1) { b.put('bodyeyes', { as: 'eyes' }); b.put('bodyblush', { as: 'cheeks' }); } if (q.front === 2) sticker(b, q.badge + 1, { k: 1.2, at: [0, 11, 8.4] });
          for (i = 0; i < q.toast; i++) {
            var o = { k: [1 + (W - 1) * 0.6, 1, 1], at: [0, 10 + q.pop * (i ? 0.7 : 1), i ? -3.8 : 3.8] }; b.put('crust', o); b.put('bread', o);
            if (q.face === 1) { b.put('eyes', Object.assign({ as: 'eyes' }, o)); b.put('blush', Object.assign({ as: 'cheeks' }, o)); } if (q.face === 2) b.put('butter', o);
          }
        } });
      item({ id: 'hourglass', name: 'Hourglass', set: 'Home and fun', words: 'sand timer time magic', lays: true, view: [18, 6], paints: ['Frame', 'Sand', 'Trim'],
        pick: { posts: ['Posts', ['Turned', 'Plain']], badge: ['On the frame', BADGE_NAMES, 0], shine: ['Shine', ['None', 'Shine'], 1] },
        slide: { sand: ['Sand run through', '%', 0, 100, 5, 40], tall: ['Height', '%', 80, 140, 5, 100], wide: ['Width', '%', 85, 130, 5, 100] },
        looks: [['Desert sand', {}], ['Magic timer', { cA: 18, cB: 20, sand: 60, badge: 4 }], ['Nearly over', { sand: 90, posts: 1 }], ['Just started', { sand: 10, cA: 1, cB: 10 }]],
        make: function (q, b) {
          var S = [['size', q.wide / 100, q.tall / 100, 1]], t = q.sand / 100, G = b.D.parts.glass;
          b.over = S; b.put('plates', { c: 0, as: 'frame' }); b.put('posts@' + (q.posts ? 'plain' : 'turned'), { c: 0, as: 'frame' }); b.put('rims', { c: 2, as: 'trim' });
          // the glass is one shape, cut level where the sand ends
          var low = 7 + 15 * Math.pow(t, 0.8), high = 47 - 15 * Math.pow(t, 0.8);
          function piece(name, c, a, z) { b.solid(name, ['hourglass', a, z].join(), function () { var g = tris(G); if (z < 60) g = sliced(g, z)[0]; if (a > 0) g = sliced(g, a)[1]; return g; }, { c: c, color: c === 1 ? '#f0c25a' : G.c }); }
          if (t > 0) piece('Sand', 1, 0, low); piece('Glass', undefined, t > 0 ? low : 0, 27); piece(t < 1 ? 'Sand' : 'Glass', t < 1 ? 1 : undefined, 27, t < 1 ? high : 99); if (t < 1) piece('Glass', undefined, high, 99);
          if (t > 0 && t < 1) b.put('stream', { c: 1, as: 'sand' }); if (q.shine) b.put('shine'); sticker(b, q.badge, { k: 0.34, at: [0, 2.6, 14.9], color: q.badge ? '#f0b93a' : undefined });
        } });
      item({ id: 'globe', name: 'Globe', set: 'Home and fun', words: 'earth world planet moon map school', lays: true, view: [18, 6], paints: ['Ball', 'Land', 'Stand'],
        pick: { land: ['Planet', ['Earth', 'Moon', 'Smiling Earth', 'Striped planet']], stand: ['Stand', ['Desk stand', 'Planet ring', 'None']] },
        slide: { big: ['Ball size', '%', 85, 130, 5, 100], turn: ['Tilt', '°', -30, 30, 5, 0] },
        looks: [['Classroom', {}], ['Full moon', { land: 1, cA: 5, cB: 7 }], ['Happy Earth', { land: 2, stand: 2 }], ['Ringed planet', { land: 3, stand: 1, cA: 15 }]],
        make: function (q, b) {
          var K = q.big / 100, o = { rz: q.turn };
          b.over = [['size', K, K, 1 + (K - 1) * 0.8], ['move', 0, (q.stand ? 16 : 26) * K, 0]];
          b.put('sea', { c: 0, as: 'ball' }); var l = ['earth', 'moon', 'face'][q.land];
          if (l) b.put('land@' + l, Object.assign({ c: 1, as: 'land' }, o)); else b.put('stripes', Object.assign({ c: 1, as: 'land' }, o));
          if (q.land === 2) { b.put('eyes'); b.put('blush', { as: 'cheeks' }); }
          if (q.stand === 0) { b.put('arm', { c: 2, as: 'stand' }); b.put('pins', { c: 2, as: 'stand' }); b.put('stand', { c: 2 }); } if (q.stand === 1) b.put('halo', { c: 2, as: 'ring', rz: q.turn });
        } });
