      // ---- Nature and adventure, second helping. Pumpkin, crystals and castle stand; the others are flat behind and print on their backs ----
      item({ id: 'sunflower', name: 'Sunflower', set: 'Nature', words: 'flower garden plant bee daisy', lays: true, view: [16, 6], paints: ['Petals', 'Pot', 'Leaves'],
        pick: { petal: ['Petals', ['Pointed', 'Round', 'Heart']], mid: ['Middle', ['Seeds', 'Happy face']], base: ['At the bottom', ['Pot', 'Grass', 'Stem only']], leaves: ['Leaves', ['None', 'Leaves'], 1], bee: ['Bee', ['None', 'Bee'], 0], badge: ['On the pot', BADGE_NAMES, 0, function (q) { return q.base === 0; }] },
        slide: { tall: ['Stem height', '%', 70, 150, 5, 100], big: ['Flower size', '%', 80, 125, 5, 100] },
        looks: [['Sunny', { mid: 1 }], ['Garden bee', { base: 1, bee: 1 }], ['Pink daisy', { petal: 1, cA: 20, mid: 1, cB: 16 }], ['Love flower', { petal: 2, cA: 8, badge: 1, cB: 23 }]],
        cards: { badge: { base: 0 } },
        make: function (q, b) {
          var s = ['pointed', 'round', 'heart'][q.petal], K = q.big / 100, h = 16 * (q.tall / 100 - 1), F = { k: [K, K, 1], at: [0, h, 0] };
          b.over = [['move', 0, q.base ? 39.2 : 52, 0]]; b.put('stem', { c: 2, as: 'leaves', w: [['zone', 1, -26, -10, 1 + h / 16]] }); if (q.leaves) { b.put('leaves', { c: 2 }); b.put('veins', { as: 'leaf veins' }); }
          b.put('back@' + s, Object.assign({ c: 0, as: 'petals' }, F)); b.put('petals@' + s, Object.assign({ c: 0 }, F)); b.put('middle', F); if (q.mid) { b.put('facedisc', Object.assign({ as: 'face' }, F)); smiley(b, F); } else b.put('seeds', F);
          if (q.base === 0) { b.put('soil'); b.put('pot', { c: 1 }); sticker(b, q.badge, { k: 0.85, at: [0, -45.6, 9.2] }); } if (q.base === 1) b.put('grass', { c: 2, as: 'leaves' });
          if (q.bee) { var B = { at: [0, h, 0] }; b.put('bee', B); b.put('beestripes', Object.assign({}, B, { as: 'bee stripes' })); b.put('beewings', Object.assign({}, B, { as: 'bee wings' })); }
        } });
      item({ id: 'pumpkin', name: 'Pumpkin', set: 'Nature', words: 'halloween jack o lantern autumn fall', view: [20, 12], paints: ['Pumpkin', 'Stem', 'Hat'],
        pick: { style: ['Ribs', ['Soft', 'Deep']], face: ['Face', ['None', 'Happy', 'Scary', 'Cat'], 1], top: ['On top', ['Stem', 'Stem and leaf', 'Witch hat', 'Cat ears'], 1], glow: ['Face color', ['Dark', 'Glowing'], 0, function (q) { return q.face > 0; }] },
        slide: { tall: ['Height', '%', 85, 140, 5, 100], wide: ['Width', '%', 85, 120, 5, 100] },
        looks: [['Happy pumpkin', {}], ['Spooky night', { face: 2, glow: 1, style: 1 }], ['Little witch', { top: 2, face: 1 }], ['Harvest', { face: 0, style: 1 }]],
        make: function (q, b) {
          var T = q.tall / 100, W = q.wide / 100, S = [['size', W, T, W]], up = 22 * (T - 1), prof = b.note.wall.map(function (v) { return [v[0] * 0.985, v[1]]; }), f = ['', 'happy', 'scary', 'cat'][q.face];
          b.put('body@' + (q.style ? 'deep' : 'round'), { c: 0, as: 'pumpkin', w: S });
          if (f) { var F = { w: [['wall', prof, 12.6, 0]].concat(S), color: q.glow ? '#ffd84d' : undefined }; b.put('eyes@' + f, Object.assign({ as: 'face' }, F)); b.put('mouth@' + f, Object.assign({ as: 'face' }, F)); if (f !== 'happy') b.put('tooth@' + f, Object.assign({ as: 'face' }, F)); }
          var o = { at: [0, up, 0] }; if (q.top !== 2) b.put('stem', Object.assign({ c: 1 }, o)); if (q.top === 1) { b.put('leaf', Object.assign({ c: 1, as: 'stem', color: '#7cc05f' }, o)); b.put('vine', Object.assign({ c: 1, as: 'stem' }, o)); }
          if (q.top === 2) { var t = { at: [0, up + 1.3, 0] }; b.put('hat', Object.assign({ c: 2 }, t)); b.put('hatband', Object.assign({ as: 'hat band' }, t)); } if (q.top === 3) b.put('ears', { c: 0, as: 'pumpkin', at: [0, up, 0] });
        } });
      BENDS.headsize = function (y0, k) { return function (q) { var t = clamp((q[1] - y0) / 3, 0, 1), s = 1 + (k - 1) * t; q[0] *= s; q[1] = q[1] > y0 ? y0 + (q[1] - y0) * k : q[1]; }; }; // everything above y0 grows
      item({ id: 'snowman', name: 'Snowman', set: 'Nature', words: 'winter snow christmas frosty cold', lays: true, view: [16, 6], paints: ['Snow', 'Hat', 'Scarf'],
        pick: { hat: ['Hat', ['Top hat', 'Beanie', 'Earmuffs', 'Bucket', 'None']], balls: ['Snowballs', ['Two', 'Three']], scarf: ['Scarf', ['None', 'Scarf'], 1], arms: ['Arms', ['None', 'Sticks'], 1], front: ['Front', ['Buttons', 'Emblem', 'Plain']], badge: ['Emblem', BADGE_NAMES.slice(1), 0, function (q) { return q.front === 1; }], snow: ['Snow', ['None', 'On the ground', 'Ground and flakes'], 1] },
        slide: { fat: ['Tummy size', '%', 85, 130, 5, 100], big: ['Head size', '%', 85, 125, 5, 100] },
        looks: [['Classic', {}], ['Cozy', { hat: 1, front: 1, cC: 10 }], ['Tall chap', { balls: 1, hat: 3, snow: 2 }], ['Winter pink', { hat: 2, cB: 20, cC: 20, front: 1 }]],
        cards: { badge: { front: 1 } },
        make: function (q, b) {
          var up = q.balls ? 10.4 : 0, F = q.fat / 100, K = q.big / 100, H = [['move', 0, -18, 0], ['size', K, K, 1], ['move', 0, 18 + up, 0]], y0 = q.snow ? 1.6 : 0, B = q.balls ? [] : [['belly', 0, 19, F]];
          b.over = [['move', 0, y0, 0]];
          if (q.balls) { b.put('body', { c: 0, as: 'snow', w: [['belly', 0, 19, F]] , raw: true, at: [0, y0, 0] }); b.put('middle', { c: 0, as: 'snow', at: [0, 15.4, 0], k: [F, 1, 1] }); b.put('body', { c: 0, as: 'snow', w: [['zone', 1, 0, 17, 0.02], ['move', 0, 16.6, 0]].concat(H) }); }
          else b.put('body', { c: 0, as: 'snow', w: [['belly', 0, 19, F]].concat(up || K !== 1 ? [['headsize', 18.4, K]] : []) });
          ['eyes', 'nose', 'blush'].forEach(function (n) { b.put(n, { as: n === 'blush' ? 'cheeks' : n, w: H }); });
          if (q.scarf) { b.put('scarf', { c: 2, at: [0, up, 0] }); b.put('fringe', { at: [0, up, 0] }); } if (q.arms) b.put('arms', { at: [0, up, 0] });
          if (q.front === 0) b.put('buttons', { w: B, at: [0, up * 0.86, q.balls ? -1 : 0] }); if (q.front === 1) sticker(b, q.badge + 1, { k: 1.05, w: B, at: [0, 8.6 + up * 0.9, q.balls ? 13.8 : 16.2] });
          var h = ['top', 'beanie', 'muffs', 'bucket'][q.hat]; if (h) { b.put('hat@' + h, { c: 1, as: 'hat', w: H }); b.put('trim@' + h, { as: 'hat trim', w: H }); }
          if (q.snow) b.put('snow', { as: 'ground', at: [0, -0.6, 0] }); if (q.snow === 2) b.put('flakes', { as: 'snowflakes', at: [0, up * 0.6, 0] });
        } });
      item({ id: 'rainbow', name: 'Rainbow', set: 'Nature', words: 'sky cloud sun weather color gold luck', lays: true, view: [12, 8], paints: ['Clouds', 'Outer band', 'Inner band'],
        pick: { left: ['Left end', ['Cloud', 'Happy cloud', 'Pot of gold', 'Sun'], 1], right: ['Right end', ['Cloud', 'Happy cloud', 'Pot of gold', 'Sun'], 1], mid: ['Under it', ['Nothing', 'Hearts', 'Sun', 'Emblem'], 0], badge: ['Emblem', BADGE_NAMES.slice(1), 1, function (q) { return q.mid === 3; }], tint: ['Colors', ['Bright', 'Pastel', 'Sunset', 'Ocean']] },
        slide: { count: ['Bands', '', 3, 6, 1, 6], tall: ['Height', '%', 80, 130, 5, 100] },
        looks: [['Happy sky', {}], ['Lucky end', { left: 1, right: 2 }], ['Pastel love', { tint: 1, mid: 1, left: 0, right: 0 }], ['Sunset', { tint: 2, left: 3, right: 1 }]],
        cards: { badge: { mid: 3 } },
        make: function (q, b) {
          var TINT = [null, ['#ff9fb8', '#ffc9a0', '#fff0a6', '#b7ecc0', '#a9d6fb', '#cdb8f6'], ['#7a3f9d', '#b73472', '#e8455a', '#ff7a3d', '#ffb02e', '#ffe08a'], ['#22386f', '#2f62b8', '#3f93dd', '#5fc0e8', '#93e6d8', '#d9f7ea']][q.tint], i, n = q.count, off = 6 - n;
          b.over = [['move', 0, 5.2, 0]];
          for (i = 0; i < n; i++) b.put('band' + i, { as: 'band ' + (i + 1), c: i === 0 ? 1 : i === n - 1 ? 2 : undefined, color: TINT ? TINT[i] : undefined, w: [['size', 1, q.tall / 100, 1]] });
          [[-1, q.left], [1, q.right]].forEach(function (e) { var x = e[0] * (22 - n * 1.25), at = { at: [x, 0, 0] }; if (e[1] < 2) { b.put('cloud', Object.assign({ c: 0, as: 'clouds' }, at)); if (e[1]) smiley(b, at); } if (e[1] === 2) { b.put('pot', at); b.put('gold', at); } if (e[1] === 3) b.put('sun', { at: [x, 2, 0], k: [1.15, 1.15, 1.5] }); });
          var y = 4 + (q.tall / 100 - 1) * 5 + off * 0.8; if (q.mid === 1) b.put('hearts', { at: [0, y - 3.4, 0] }); if (q.mid === 2) b.put('sun', { k: [0.62, 0.62, 1], at: [0, y - 1, 0] }); if (q.mid === 3) sticker(b, q.badge + 1, { k: 0.85, at: [0, y + 1.4, 1.2] });
        } });
      item({ id: 'crystal', name: 'Crystals', set: 'Nature', words: 'gem magic stone quartz amethyst cave', view: [22, 14], paints: ['Crystals', 'Rock', 'Second color'],
        pick: { style: ['Shape', ['Pointed', 'Cut', 'Slim']], two: ['Colors', ['One', 'Two'], 1], face: ['Face', ['None', 'Happy face'], 0], base: ['Base', ['Rock', 'Display stand'], 0], moss: ['Grass', ['None', 'Grass'], 0, function (q) { return q.base === 0; }] },
        slide: { count: ['Crystals', '', 1, 9, 1, 6], tall: ['Height', '%', 70, 150, 5, 100], fat: ['Thickness', '%', 80, 130, 5, 100], lean: ['Spread', '°', 0, 28, 2, 18] },
        looks: [['Amethyst', {}], ['Ice cave', { style: 2, count: 9, cA: 15, cC: 23 }], ['Crystal buddy', { count: 4, face: 1, fat: 125, cA: 13, moss: 1 }], ['Museum piece', { style: 1, base: 1, count: 5, cA: 8 }]],
        make: function (q, b) {
          var s = ['pointed', 'cut', 'slim'][q.style], T = q.tall / 100, F = q.fat / 100, i, y = q.base ? 3 : 4.6, SIZE = [1.25, 0.86, 0.72, 0.92, 0.66, 0.8, 0.58, 0.7, 0.52], own = b.D.parts['gem@' + s].c;
          if (q.base) b.put('base', { c: 1, as: 'stand' }); else { b.put('rock', { c: 1 }); b.put('chips', { c: 1, as: 'rock', color: '#6f7488' }); if (q.moss) b.put('grass'); }
          for (i = 0; i < q.count; i++) {
            var a = !i ? 0 : q.face ? 100 + (i - 1) * 220 / Math.max(q.count - 2, 1) : (i - 1) * 137.5 + 40, k = SIZE[i], r = i ? 4.4 + (i > 4 ? 2.6 : 0) : 0, t = i ? q.lean * (i > 4 ? 1.15 : 0.9) : 0;
            b.put('gem@' + s, { c: q.two && i % 2 ? 2 : 0, as: q.two && i % 2 ? 'second crystals' : 'crystals', color: q.two && i % 2 ? '#f59ad8' : own, w: [['size', k * F, k * T, k * F], ['turn', i * 25], ['swing', 0, 0, -t], ['move', 0, 0, r], ['turn', a], ['move', 0, y, 0]] });
          }
          if (q.face) { var R = SIZE[0] * F * (q.style === 2 ? 2.55 : q.style ? 3.9 : 3.8), f = { ry: 30, k: Math.min(1.1, 1.05 * F), at: [R * 0.5 + 0.2, y + 11.4 * T, R * 0.866 + 0.3] }; b.put('eyes', f); b.put('blush', Object.assign({ as: 'cheeks' }, f)); }
        } });
      item({ id: 'tool', name: 'Tool', set: 'Adventure', words: 'hammer axe pickaxe shovel build mine dig', lays: true, view: [18, 6], paints: ['Head', 'Handle', 'Trim'],
        pick: { style: ['Tool', ['Hammer', 'Axe', 'Pickaxe', 'Shovel']], front: ['On the head', ['Plain', 'Gem', 'Emblem']], badge: ['Emblem', BADGE_NAMES.slice(1), 2, function (q) { return q.front === 2; }], grip: ['Grip', ['None', 'Leather'], 1], wrap: ['Bands', ['None', 'Bands'], 1] },
        slide: { long: ['Handle length', '%', 60, 160, 5, 100], big: ['Head size', '%', 85, 140, 5, 100] },
        looks: [['Storm hammer', { front: 2 }], ['Lumberjack', { style: 1, cA: 8 }], ['Gem miner', { style: 2, front: 1 }], ['Treasure digger', { style: 3 }]],
        cards: { badge: { front: 2 } },
        make: function (q, b) {
          var s = ['hammer', 'axe', 'pick', 'shovel'][q.style], h = 18 * (q.long / 100 - 1) * 1.5, K = q.big / 100, H = [['move', 0, -44, 0], ['size', K, K, 1 + (K - 1) * 0.5], ['move', 0, 44 + h, 0]], z = [9.3, 5.9, 7.5, 5.8][q.style];
          b.put('handle', { c: 1, w: [['zone', 1, 15, 33, 1 + h / 18]] }); if (q.grip) b.put('grip', { as: 'grip' }); if (q.wrap) { b.put('wrap', { c: 2, as: 'trim', w: [['zone', 1, 15, 33, 1 + h / 18]] }); }
          b.put('head@' + s, { c: 0, w: H }); b.put('edge@' + s, { c: 2, as: q.style ? 'edge' : 'trim', w: H });
          var y = q.style === 3 ? 48 : 44; if (q.front === 1) b.put('gem', { at: [0, y, z - 8.4], w: H }); if (q.front === 2) sticker(b, q.badge + 1, { k: q.style === 0 ? 0.8 : q.style === 3 ? 0.85 : 0.62, at: [0, q.style === 3 ? 50 : q.style === 2 ? 45.6 : y, z], w: H });
        } });
      item({ id: 'scroll', name: 'Scroll', set: 'Adventure', words: 'treasure map paper quest letter wizard', lays: true, view: [16, 6], paints: ['Paper', 'Rods', 'Seal'],
        pick: { show: ['On the paper', ['Treasure map', 'Writing', 'Emblem', 'Blank']], badge: ['Emblem', BADGE_NAMES.slice(1), 7, function (q) { return q.show === 2; }], seal: ['Wax seal', ['None', 'Seal', 'Seal and ribbon'], 0] },
        slide: { long: ['Length', '%', 75, 150, 5, 100], wide: ['Width', '%', 80, 130, 5, 100] },
        looks: [['Treasure map', {}], ['Royal letter', { show: 1, seal: 2 }], ['Wizard spell', { show: 2, badge: 3, cA: 19, cB: 18 }], ['Quest', { show: 2, badge: 6, seal: 1 }]],
        cards: { badge: { show: 2 } },
        make: function (q, b) {
          var L = q.long / 100, W = q.wide / 100, h = 40 * (L - 1), S = [['size', W, 1, 1], ['zone', 1, 8, 40, 1 + h / 32]], mid = 24 + h / 2, u = Math.min(L, W), art = { k: [u, u, 1], at: [0, mid - 24 * u, 0] };
          b.over = [['move', 0, 1, 0]]; b.put('paper', { c: 0, w: S }); b.put('rolls', { c: 0, as: 'paper', color: '#f4deb0', w: S }); b.put('rods', { c: 1, w: S });
          if (q.show === 0) ['land', 'path', 'cross', 'trees', 'compass'].forEach(function (n) { b.put(n, Object.assign({}, art)); }); if (q.show === 1) b.put('lines', Object.assign({ as: 'writing' }, art)); if (q.show === 2) b.badge(q.badge + 1, { k: 2 * u, at: [0, mid + (q.seal ? 3 : 0), 2.9] });
          if (q.seal) { var P = [q.show === 0 ? 8 * W : q.show === 1 ? 7.4 * W : 0, q.show === 2 ? 12.4 : 15.6, 0]; if (q.seal === 2) b.put('ribbon', { as: 'ribbon', at: [P[0], P[1], 2.4] }); b.put('seal', { c: 2, at: [P[0], P[1], 2.6] }); }
        } });
      item({ id: 'castle', name: 'Castle', set: 'Adventure', words: 'fort tower knight princess king palace', view: [28, 20], paints: ['Walls', 'Roofs', 'Flags'],
        pick: { top: ['Towers', ['Pointed roofs', 'Onion domes', 'Battlements']], keep: ['Middle tower', ['None', 'Pointed', 'Flat'], 1], ground: ['Ground', ['None', 'Hill', 'Hill and moat'], 1], flags: ['Flags', ['None', 'Flags'], 1], trees: ['Trees', ['None', 'Trees'], 1, function (q) { return q.ground === 1; }] },
        slide: { towers: ['Towers', '', 2, 4, 1, 4], tall: ['Tower height', '%', 80, 170, 5, 100], keephigh: ['Middle tower height', '%', 80, 170, 5, 100, function (q) { return q.keep > 0; }] },
        looks: [['Fairy tale', {}], ['Knight fort', { top: 2, keep: 2, cC: 16 }], ['Pink palace', { top: 1, cA: 0, cB: 20, cC: 18, tall: 125 }], ['Dark keep', { cA: 7, cB: 1, ground: 2, keephigh: 140 }]],
        make: function (q, b) {
          var y = q.ground ? 2.4 : 0, T = q.tall / 100, h = 14 * (T - 1), K = 10 * (q.keephigh / 100 - 1), i, P = q.towers === 2 ? [[-14, 9.4], [14, 9.4]] : q.towers === 3 ? [[-14, 9.4], [14, 9.4], [0, -10]] : [[-14, 9.4], [14, 9.4], [-14, -9.4], [14, -9.4]], up = [['zone', 1, 2, 15, 1 + h / 13]];
          if (q.ground === 2) { b.put('moat', { k: [1.12, 1, 1.12] }); } if (q.ground) { b.put('hill', { k: q.ground === 2 ? [0.94, 1, 0.94] : 1 }); b.put('path', { k: [1, 1, q.ground === 2 ? 1.1 : 1] }); } if (q.trees && q.ground === 1) b.put('drops', { as: 'trees', k: [0.96, 1, 0.96] });
          b.over = [['move', 0, y, 0]]; b.put('wall', { c: 0, as: 'walls' }); b.put('teeth', { c: 0, as: 'walls' }); b.put('gateframe', { as: 'gate frame' }); b.put('gate'); b.put('bars', { as: 'gate bars' });
          if (q.keep) { var u = [['zone', 1, 14, 24, 1 + K / 10]]; b.put('keep', { c: 0, as: 'walls', color: '#cfd3dd', w: u }); b.put('windows', { at: [0, K * 0.6, 0] }); if (q.keep === 1) b.put('keeproof@point', { c: 1, as: 'roofs', at: [0, K, 0] }); else b.put('keeproof@flat', { c: 0, as: 'walls', color: '#cfd3dd', at: [0, K, 0] }); if (q.flags) b.put('flag', { c: 2, as: 'flags', at: [0, (q.keep === 1 ? 36.4 : 26.6) + K, q.keep === 1 ? 0.5 : 0] }); }
          for (i = 0; i < P.length; i++) {
            var at = [P[i][0], 0, P[i][1]], a2 = [P[i][0], h, P[i][1]]; b.put('tower', { c: 0, as: 'walls', w: up, at: at }); if (q.top === 2) b.put('towerteeth', { c: 0, as: 'walls', at: a2 }); else b.put(q.top ? 'dome' : 'roof', { c: 1, as: 'roofs', at: a2 });
            if (P[i][1] > 0) b.put('slit', { as: 'windows 2', at: [P[i][0], 11 + h * 0.6, P[i][1] + 5.4] }); if (q.flags && P[i][1] > 0) b.put('flag', { c: 2, as: 'flags', at: [P[i][0], h + [33.6, 31.6, 20.6][q.top], P[i][1]] });
          }
        } });
      item({ id: 'anchor', name: 'Anchor', set: 'Adventure', words: 'ship sea sailor boat ocean navy', lays: true, view: [16, 6], paints: ['Anchor', 'Trim', 'Rope'],
        pick: { rope: ['Rope', ['None', 'Rope'], 1], front: ['Front', ['Plain', 'Happy face', 'Emblem']], badge: ['Emblem', BADGE_NAMES.slice(1), 1, function (q) { return q.front === 2; }], sea: ['Waves', ['None', 'Waves'], 0] },
        slide: { tall: ['Height', '%', 80, 140, 5, 100], wide: ['Width', '%', 85, 130, 5, 100] },
        looks: [['Old sailor', {}], ['Happy harbor', { front: 1, sea: 1, rope: 0 }], ['Pirate cove', { front: 2, badge: 6, cA: 1 }], ['Navy', { front: 2, badge: 1, cA: 17, rope: 0 }]],
        cards: { badge: { front: 2 } },
        make: function (q, b) {
          var T = q.tall / 100, S = [['size', q.wide / 100, T, 1]], y = q.rope ? 6 : 0.4; b.over = [['move', 0, y, 0]];
          b.put('stock', { c: 1, as: 'trim', w: S }); b.put('eye', { c: 1, as: 'trim', w: [['move', 0, 37 * (T - 1), 0]] }); b.put('shank', { c: 0, as: 'anchor', w: S }); b.put('arms', { c: 0, as: 'anchor', w: S }); if (q.rope) b.put('rope', { c: 2, w: S });
          if (q.front) { b.put('plate', { as: 'front', at: [0, 9 * T, 0] }); if (q.front === 1) smiley(b, { k: [1.3, 1.3, 1], at: [0, 9 * T, 0] }); else sticker(b, q.badge + 1, { k: 0.85, at: [0, 9 * T, 9.6], color: q.badge === 5 || q.badge === 6 || q.badge === 8 ? '#2f3340' : undefined }); } if (q.sea) b.put('waves', { at: [0, 1.4, 0] });
        } });
      item({ id: 'compass', name: 'Compass', set: 'Adventure', words: 'north map explore direction travel navigate', lays: true, view: [16, 8], paints: ['Case', 'Star', 'Needle'],
        pick: { lid: ['Lid', ['None', 'Open lid'], 0], badge: ['In the lid', BADGE_NAMES, 2, function (q) { return q.lid === 1; }], face: ['Face', ['Star', 'Happy face', 'Plain']], beads: ['Edge', ['Plain', 'Beads'], 1], chain: ['Chain', ['None', 'Chain'], 1] },
        slide: { needle: ['Needle points to', '°', 0, 345, 15, 30], big: ['Case size', '%', 85, 130, 5, 100] },
        looks: [['Explorer', {}], ['Pocket compass', { lid: 1, chain: 0, cA: 4 }], ['Lost and happy', { face: 1, cA: 13 }], ['Sea captain', { cA: 17, needle: 315 }]],
        cards: { badge: { lid: 1 } },
        make: function (q, b) {
          var K = q.big / 100; b.over = [['size', K, K, 1], ['move', q.lid ? 17 * K : 0, 17.6 * K, 0]];
          b.put('loop', { c: 0, as: 'case' }); if (q.chain) b.put('chain'); b.put('case', { c: 0 }); b.put('face', { as: 'dial' }); b.put('ticks'); if (q.beads) b.put('beads');
          if (q.face === 0) { b.put('rose', { as: 'small star' }); b.put('rose2', { c: 1, as: 'star' }); } if (q.face === 1) smiley(b, { at: [0, -3, 0] });
          var N = { rz: -q.needle }; if (q.face === 1) N = { rz: -q.needle, k: [0.8, 0.8, 1], at: [0, 6, 0] }; b.put('north', Object.assign({ c: 2, as: 'needle' }, N)); b.put('south', Object.assign({ as: 'needle tail' }, N)); b.put('pin', q.face === 1 ? { at: [0, 6, 0], k: [0.8, 0.8, 1] } : {});
          if (q.lid) { b.put('hinge'); b.put('lid', { c: 0, as: 'case' }); b.badge(q.badge, { k: 1.9, at: [-34.6, 0, 5.3], color: q.badge === 2 || q.badge === 3 || q.badge === 8 || q.badge === 4 || q.badge === 10 ? '#fff1cf' : undefined }); }
        } });
