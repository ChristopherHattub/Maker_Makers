      // ---- Sports. Everything is flat behind and prints on its back ----
      item({ id: 'ball', name: 'Ball', set: 'Sports', words: 'soccer football basketball baseball tennis volleyball beach', lays: true, view: [16, 8], paints: ['Ball', 'Pattern', 'Extra'],
        pick: { style: ['Sport', ['Soccer', 'Basketball', 'Baseball', 'Tennis', 'Beach ball', 'Volleyball']], extra: ['Extra', ['None', 'On fire', 'Stars', 'Wings'], 0], face: ['Face', ['None', 'Happy face'], 0] },
        slide: { turn: ['Turn', '°', -90, 90, 5, 0], deep: ['Thickness', '%', 60, 115, 5, 100] },
        looks: [['Goal', {}], ['Slam dunk', { style: 1, extra: 1 }], ['Beach day', { style: 4 }], ['Home run', { style: 2, extra: 3 }]],
        make: function (q, b) {
          var s = q.style, c = ['#fff6ea', '#f58a3c', '#fff6ea', '#d8ea4a', '#fff6ea', '#fff6ea'][s], t = { rz: q.turn };
          b.over = [['size', 1, 1, q.deep / 100], ['move', 0, 16 + (q.extra === 1 ? 3 : 0), 0]];
          b.put('ball', { c: 0, color: c });
          if (s === 0) { b.put('soccer', Object.assign({ c: 1, as: 'pattern' }, t)); if (!q.face) b.put('soccermid', Object.assign({ c: 1, as: 'pattern' }, t)); b.put('seams@soccer', Object.assign({ as: 'seams' }, t)); }
          if (s === 4) { [0, 1, 2].forEach(function (i) { b.put('beach' + i, Object.assign({ as: 'stripe ' + (i + 1), c: i ? undefined : 1 }, t)); }); b.put('beachmid', Object.assign({ as: 'middle' }, t)); }
          var n = { 1: 'basket', 2: 'baseball', 3: 'tennis', 5: 'volley' }[s]; if (n) b.put('seams@' + n, Object.assign({ c: 1, as: 'pattern' }, t));
          if (q.extra === 1) { b.put('fire', { c: 2, as: 'flames' }); b.put('fire2', { as: 'inner flames' }); } if (q.extra === 2) b.put('stars', { c: 2 }); if (q.extra === 3) b.put('wings', { c: 2 }); if (q.face) smiley(b);
        } });
      item({ id: 'skateboard', name: 'Skateboard', set: 'Sports', words: 'skate board trick wheels longboard cruiser', lays: true, view: [22, 14], paints: ['Deck', 'Wheels', 'Picture'],
        pick: { style: ['Shape', ['Street', 'Cruiser', 'Fish tail']], art: ['Deck picture', ['Plain', 'Stripes', 'Zigzag', 'Flames', 'Emblem'], 4], badge: ['Emblem', BADGE_NAMES.slice(1), 2, function (q) { return q.art === 4; }] },
        slide: { long: ['Length', '%', 85, 150, 5, 100], wide: ['Width', '%', 85, 125, 5, 100], wheel: ['Wheel size', '%', 80, 130, 5, 100] },
        looks: [['Street bolt', {}], ['Hot flames', { art: 3, cA: 1 }], ['Beach cruiser', { style: 1, art: 1, cA: 13 }], ['Longboard', { style: 2, long: 150, art: 2, cA: 18 }]],
        cards: { badge: { art: 4 } },
        make: function (q, b) {
          var L = q.long / 100, d = 11 * (L - 1) * 2.7, s = ['street', 'cruiser', 'fish'][q.style], S = [['mid', 1, 11, 1 + (L - 1) * 2.7]], K = q.wheel / 100, art = { c: 2, as: 'picture', w: [['size', 0.98, L, 1]] };
          b.over = [['size', q.wide / 100, 1, 1], ['move', 0, 31 + d, 0]];
          b.put('grip@' + s, { w: S }); b.put('deck@' + s, { c: 0, w: S }); b.put('trucks', { w: S }); b.put('bolts', { w: S });
          b.put('wheels', { c: 1, w: S.concat([['size', 1, 1, K]]) }); b.put('hubs', { w: S.concat([['size', 1, 1, K]]) });
          if (q.art === 1) b.put('stripes', art); if (q.art === 2) b.put('zigzag', art); if (q.art === 3) b.put('flames', art); if (q.art === 4) sticker(b, q.badge + 1, { k: 1.35, at: [0, 0, 4.1] });
        } });
      item({ id: 'bowling', name: 'Bowling', set: 'Sports', words: 'pin ball strike lane skittles', lays: true, view: [16, 6], paints: ['Pins', 'Stripes', 'Ball'],
        pick: { set: ['Pins', ['One', 'Two', 'Three'], 2], ball: ['Ball', ['None', 'Ball'], 1], face: ['Faces', ['None', 'Happy faces'], 0], top: ['Crown', ['None', 'Crown'], 0], swirl: ['Ball pattern', ['Plain', 'Swirl'], 1, function (q) { return q.ball === 1; }] },
        slide: { big: ['Ball size', '%', 70, 115, 5, 100, function (q) { return q.ball === 1; }], tall: ['Pin height', '%', 85, 125, 5, 100] },
        looks: [['Strike', {}], ['King pin', { set: 0, ball: 0, face: 1, top: 1 }], ['Pin pals', { set: 1, face: 1, ball: 0 }], ['Party lane', { cA: 20, cB: 18, cC: 13 }]],
        make: function (q, b) {
          var T = q.tall / 100, S = [['size', 1, T, 1]], X = [[0], [-9, 9], [0, -14, 14]][q.set], K = q.big / 100, row = X.length === 3 || q.ball || X.length === 2;
          if (row) b.put('floor', { k: [X.length === 3 ? 1 : 0.86, 1, 1] }); var up = row ? 2.6 : 0;
          X.forEach(function (x, i) {
            var o = { at: [x, up, 0], w: S }, small = X.length === 3 && i ? 0.86 : 1; if (small < 1) o.k = [small, small, 0.94];
            b.put('pin', Object.assign({ c: 0, as: 'pins' }, o)); b.put('stripes', Object.assign({ c: 1 }, o)); if (q.top) b.put('crown', o); if (q.face) smiley(b, Object.assign({}, o, { at: [x, up + (q.ball ? 5 : 0), q.ball ? -1.1 : 0] }));
          });
          if (q.ball) { var B = { k: K, at: [X.length === 1 ? 10 : 0, up - 0.4, 0] }, Z = K * (X.length === 1 ? 1.2 : 1.6); b.put('ball', Object.assign({ c: 2 }, B, { k: [K, K, Z] })); var H = { k: [K, K, Z], at: B.at }; b.put('holes', H); if (q.swirl) b.put('swirl', H); }
        } });
      item({ id: 'dumbbell', name: 'Dumbbell', set: 'Sports', words: 'gym weight fitness kettlebell barbell strong', lays: true, view: [18, 14], paints: ['Weights', 'Grip', 'Trim'],
        pick: { style: ['Style', ['Dumbbell', 'Kettlebell']], shape: ['Weights', ['Round', 'Hexagon'], 0, function (q) { return q.style === 0; }], ring: ['Stripe', ['None', 'Stripe'], 1, function (q) { return q.style === 0 && q.shape === 0; }], front: ['Front', ['Plain', 'Happy face', 'Emblem'], 1, function (q) { return q.style === 1; }], badge: ['Emblem', BADGE_NAMES.slice(1), 2, function (q) { return q.style === 1 && q.front === 2; }] },
        slide: { count: ['Weights on each side', '', 1, 4, 1, 2, function (q) { return q.style === 0; }], bar: ['Bar length', '%', 100, 220, 10, 100, function (q) { return q.style === 0; }], big: ['Size of the weights', '%', 80, 120, 5, 100] },
        looks: [['Gym day', {}], ['Happy kettle', { style: 1 }], ['Heavy bar', { count: 4, bar: 220, cA: 1 }], ['Hex pair', { shape: 1, count: 1, cA: 13 }]],
        cards: { shape: { style: 0 }, badge: { style: 1, front: 2 }, front: { style: 1 } },
        make: function (q, b) {
          var K = q.big / 100;
          if (q.style) {
            b.over = [['move', 0, 1, 0]]; var S = [['move', 0, -1, 0], ['size', K, K, 1], ['move', 0, 1, 0]], y = 12 * K + 1 - K; b.put('handle', { c: 1, as: 'grip', w: S }); b.put('bell', { c: 0, as: 'weight', w: S }); b.put('bellfoot', { c: 0, as: 'weight', w: S });
            if (q.front) b.put('disc', { c: 2, as: 'front', k: [K, K, 1], at: [0, y, 0] }); if (q.front === 1) smiley(b, { k: [K * 0.8, K * 0.8, 1], at: [0, y, 0] }); if (q.front === 2) sticker(b, q.badge + 1, { k: 1.1 * K, at: [0, y, 20.1], color: q.badge === 6 || q.badge === 5 || q.badge === 8 ? '#2f3340' : undefined }); return;
          }
          var B = q.bar / 100, half = 9.6 * B, end = half + q.count * 4.9 + 1.4; b.over = [['move', 0, 13 * K, 0]];
          b.put('bar', { k: [(end + 2.4) / 20, 1, 1] }); b.put('grip', { c: 1, w: [['size', B, 1, 1]] });
          [-1, 1].forEach(function (g) {
            for (var i = 0; i < q.count; i++) { var k = K * (1 - i * 0.13), o = { k: [1, k, q.shape ? k : 1 - i * 0.1], at: [g * (half + 1.7 + i * 4.9), 0, 0] }; b.put('plate@' + (q.shape ? 'hex' : 'round'), Object.assign({ c: 0, as: 'weights' }, o)); if (q.ring && !q.shape) b.put('ring', Object.assign({ c: 2, as: 'trim' }, o)); }
            b.put('cap', { as: 'bar', at: [g * end, 0, 0] });
          });
        } });
      item({ id: 'medal', name: 'Medal', set: 'Sports', words: 'award gold winner prize ribbon first', lays: true, view: [16, 6], paints: ['Medal', 'Ribbon', 'Stripe'],
        pick: { style: ['Shape', ['Round', 'Star', 'Heart', 'Shield']], front: ['On the medal', ['1', '2', '3', 'Emblem', 'Happy face']], badge: ['Emblem', BADGE_NAMES.slice(1), 1, function (q) { return q.front === 3; }], ribbon: ['Ribbon', ['V shape', 'Straight', 'Rosette']], laurel: ['Leaves', ['None', 'Laurel'], 0] },
        slide: { big: ['Medal size', '%', 85, 130, 5, 100], long: ['Ribbon length', '%', 60, 140, 5, 100, function (q) { return q.ribbon < 2; }] },
        looks: [['First place', {}], ['Silver star', { style: 1, front: 1, cA: 5, cB: 8 }], ['Best pet', { ribbon: 2, front: 3, badge: 5, cB: 8 }], ['Champion', { laurel: 1, ribbon: 1, front: 3, badge: 7, cB: 18 }]],
        cards: { badge: { front: 3 } },
        make: function (q, b) {
          var K = q.big / 100, L = q.long / 100, S = [['move', 0, -16, 0], ['size', 1, L, 1], ['move', 0, 16 + 15 * (K - 1), 0]], o = { k: [K, K, 1] };
          b.over = [['move', 0, (q.laurel ? 21 : q.ribbon === 2 ? 34 : 18) * K, 0]];
          if (q.ribbon === 0) { b.put('ribbon', { c: 1, w: S }); b.put('ribbonstripe', { c: 2, as: 'stripe', w: S }); } if (q.ribbon === 1) { b.put('hang', { c: 1, as: 'ribbon', w: S }); b.put('hangstripe', { c: 2, as: 'stripe', w: S }); } if (q.ribbon === 2) b.put('rosette', Object.assign({ c: 1, as: 'ribbon' }, o)); else b.put('loop', Object.assign({ c: 0, as: 'medal' }, o));
          b.put('disc@' + ['round', 'star', 'heart', 'shield'][q.style], Object.assign({ c: 0, as: 'medal' }, o)); if (!q.style) b.put('beads', o); b.put('field', Object.assign({ as: 'middle', color: b.p.cA === 5 ? '#e9edf3' : b.p.cA === 3 ? '#e6b07a' : undefined }, o, q.style > 1 ? { k: [K * 0.86, K * 0.86, 1.02], at: [0, q.style === 2 ? 0.6 : 0, 0] } : 0)); if (q.laurel) b.put('laurel', o);
          var u = q.style > 1 ? K * 0.86 : K; if (q.front < 3) b.put('n' + (q.front + 1), { as: 'number', k: [u, u, 1], color: b.p.cA >= 0 && b.p.cA !== 4 ? '#4a4458' : undefined }); if (q.front === 3) b.badge(q.badge + 1, { k: 1.45 * u, at: [0, 0, 5.7], color: q.badge === 1 || q.badge === 2 || q.badge === 3 || q.badge === 7 || q.badge === 9 ? '#e8743a' : undefined }); if (q.front === 4) smiley(b, { k: [u, u, 1] });
        } });
