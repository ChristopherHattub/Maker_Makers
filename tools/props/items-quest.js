      // ---- Adventure. Swords, shields, wands and keys are flat behind and print on their backs ----
      var METAL = ['Steel', 'Gold', 'Bronze', 'Black iron'], METALS = ['#c3cbd6', '#f0b93a', '#b5793f', '#4a4f5e'];
      item({ id: 'sword', name: 'Sword', set: 'Adventure', words: 'knight blade dagger weapon', lays: true, view: [16, 6], paints: ['Blade', 'Guard', 'Grip'],
        pick: { blade: ['Blade', ['Knight', 'Broad', 'Curved', 'Flame']], guard: ['Guard', ['Cross', 'Wings', 'Round', 'Moon']], pommel: ['Pommel', ['Ball', 'Ring', 'Crystal', 'Paw']], groove: ['Groove', ['Plain', 'Groove'], 1], gem: ['Gem', ['None', 'Red gem', 'Green gem', 'Blue gem'], 1], wrap: ['Grip', ['Smooth', 'Wrapped'], 1] },
        slide: { long: ['Blade length', '%', 40, 150, 5, 100], wide: ['Blade width', '%', 80, 160, 5, 100], grip: ['Grip length', '%', 70, 160, 5, 100] },
        looks: [['Hero sword', { guard: 1, gem: 3, cB: 3 }], ['Fire blade', { blade: 3, guard: 3, pommel: 2, cA: 9 }], ['Sea sabre', { blade: 2, guard: 2, gem: 0, pommel: 1 }], ['Little dagger', { blade: 1, long: 45, pommel: 3, gem: 2 }]],
        make: function (q, b) {
          var s = ['knight', 'broad', 'curved', 'flame'][q.blade], g = q.grip / 100, low = 36 + 20 * (g - 1), w = [['size', q.wide / 100, q.long / 100, 1]];
          b.over = [['move', 0, low, 0]];
          b.put('blade@' + s, { c: 0, w: w }); if (q.groove) b.put('groove@' + s, { w: w });
          var hold = { c: 2, w: [['zone', 1, -26, -6, g], ['move', 0, -20 * (g - 1), 0]] }; b.put('grip', hold); if (q.wrap) b.put('wrap', { w: hold.w });
          b.put('guard@' + ['cross', 'wings', 'round', 'moon'][q.guard], { c: 1 }); b.put('pommel@' + ['ball', 'ring', 'crystal', 'paw'][q.pommel], { c: q.pommel === 2 ? undefined : 1, at: [0, -20 * (g - 1), 0] });
          if (q.gem) b.put('gem', { color: ['', '#d8232f', '#2fae6a', '#3866d0'][q.gem], at: [0, 0, 0.5] });
        } });
      item({ id: 'shield', name: 'Shield', set: 'Adventure', words: 'knight armour crest', lays: true, view: [16, 6], paints: ['Shield', 'Pattern', 'Emblem'],
        pick: { shape: ['Shape', ['Round', 'Heater', 'Kite', 'Tower'], 1], pattern: ['Pattern', ['Plain', 'Half', 'Quarters', 'Cross', 'Chevron', 'Stripes'], 2], badge: ['Emblem', BADGE_NAMES.concat(['Metal boss']), 2], rim: ['Rim', ['None', 'Rim', 'Rim and rivets'], 2], metal: ['Rim metal', METAL, 0, function (q) { return q.rim > 0; }] },
        slide: { tall: ['Height', '%', 75, 140, 5, 100], wide: ['Width', '%', 75, 140, 5, 100], crest: ['Emblem size', '%', 60, 180, 10, 130, function (q) { return q.badge > 0; }] },
        looks: [['Round raider', { shape: 0, pattern: 5, badge: 11, cA: 2 }], ['Kingdom guard', { shape: 2, pattern: 3, badge: 8, metal: 1, cA: 8 }], ['Skull tower', { shape: 3, pattern: 0, badge: 7, cA: 1, metal: 3 }], ['Heart knight', { shape: 1, pattern: 4, badge: 1, metal: 1, cA: 20 }]],
        make: function (q, b) {
          var s = ['round', 'heater', 'kite', 'tower'][q.shape], low = [24, 27.4, 33.6, 28][q.shape] + 2, T = q.tall / 100, W = q.wide / 100, d = b.note.dome;
          b.over = [['size', W, T, 1], ['move', 0, low * T, 0]];
          b.put('board@' + s, { as: 'shield', c: 0 }); if (q.pattern) b.put(['', 'half', 'quarters', 'cross', 'chevron', 'stripes'][q.pattern] + '@' + s, { as: 'pattern', c: 1 });
          if (q.rim) b.put('rim@' + s, { color: METALS[q.metal] }); if (q.rim > 1) b.put('rivets@' + s, { color: q.metal === 1 ? '#c3cbd6' : '#f0b93a' });
          var k = q.crest / 100, o = { c: 2, k: [k / W, k / T, 1], w: [['boss', d[0], d[1], d[2], d[3], 3.7]] };
          if (q.badge === 11) b.put('boss', Object.assign({ as: 'boss' }, o)); else b.badge(q.badge, o);
        } });
      item({ id: 'chest', name: 'Treasure chest', set: 'Adventure', words: 'pirate gold loot box', view: [26, 20], paints: ['Wood', 'Bands', 'Lock'],
        pick: { lid: ['Lid', ['Closed', 'Peeking open', 'Taken off']], loot: ['Treasure', ['Gold', 'Gold and gems', 'Gold, gems and pearls'], 1, function (q) { return q.lid > 0; }], lock: ['Lock', ['Keyhole', 'Skull', 'Heart', 'None'], 0], metal: ['Metal', METAL, 1], hands: ['Side handles', ['None', 'Rings'], 1] },
        slide: { wide: ['Width', '%', 80, 160, 5, 100], deep: ['Depth', '%', 80, 130, 5, 100], tall: ['Height', '%', 70, 160, 5, 100] },
        looks: [['Pirate haul', { lid: 1, loot: 2 }], ['Skull chest', { lock: 1, metal: 3, cA: 1 }], ['Sweetheart box', { lock: 2, cA: 20, metal: 1 }], ['Overflowing', { lid: 2, loot: 2, metal: 0 }]],
        make: function (q, b) {
          var T = q.tall / 100, up = [['zone', 1, 4, 14, 1 + 1.8 * (T - 1)]], met = METALS[q.metal], open = q.lid === 1 ? [['swing', 18 + 18 * (T - 1), -14.4, 50]] : [];
          b.over = [['size', q.wide / 100, 1, q.deep / 100]];
          b.put('body', { as: 'chest', c: 0, w: up }); b.put('bands', { c: 1, color: met, w: up }); b.put('rivets', { w: up });
          if (q.hands) b.put('handles', { color: met, at: [0, 9 * (T - 1), 0], raw: true, w: [['widen', 22.8, q.wide / 100]] });
          if (q.lid < 2) { b.put('lid', { c: 0, w: up.concat(open) }); b.put('lidbands', { as: 'lid bands', c: 1, color: met, w: up.concat(open) }); }
          if (q.lid) { b.put('gold', { w: up }); if (q.loot) { b.put('ruby', { as: 'rubies', w: up }); b.put('emerald', { as: 'emeralds', w: up }); b.put('sapphire', { as: 'sapphires', w: up }); } if (q.loot > 1) b.put('pearls', { w: up }); }
          if (q.lock < 3) b.put('lock@' + ['plate', 'skull', 'heart'][q.lock], { c: 2, at: [0, q.lid ? 18 * (T - 1) - 5 : 18 * (T - 1), 0] });
        } });
      BENDS.swing = function (y0, z0, deg) { var c = Math.cos(deg * TAU / 360), s = Math.sin(deg * TAU / 360); return function (q) { var y = q[1] - y0, z = q[2] - z0; q[1] = y0 + y * c + z * s; q[2] = z0 + z * c - y * s; }; }; // a lid turning on its hinge
      item({ id: 'potion', name: 'Potion bottle', set: 'Adventure', words: 'magic elixir poison vial', view: [14, 7], paints: ['Bottle', 'Potion', 'Stopper'],
        pick: { shape: ['Bottle', ['Round', 'Flask', 'Tall', 'Heart', 'Square']], stop: ['Stopper', ['Cork', 'Crystal', 'Ball', 'Star', 'Open'], 0], brew: ['Potion', ['Purple', 'Red', 'Green', 'Blue', 'Gold', 'Pink'], 0], badge: ['Label', BADGE_NAMES, 7], bubbles: ['Bubbles', ['None', 'Bubbles'], 0], collar: ['Neck ring', ['None', 'Gold ring'], 1] },
        slide: { full: ['How full', '%', 10, 95, 5, 60], tall: ['Height', '%', 75, 150, 5, 100], wide: ['Width', '%', 80, 130, 5, 100] },
        looks: [['Health potion', { shape: 3, brew: 1, badge: 1 }], ['Swamp brew', { shape: 1, brew: 2, badge: 0, bubbles: 1 }], ['Star dust', { shape: 2, brew: 4, stop: 3, badge: 2 }], ['Deep mana', { shape: 0, brew: 3, stop: 1, badge: 4 }]],
        make: function (q, b) {
          var s = ['round', 'flask', 'tall', 'heart', 'square'][q.shape], T = q.tall / 100, W = q.wide / 100, m = b.D.parts['bottle@' + s], y = 3 + 27 * q.full / 100;
          b.over = [['size', W, T, W]];
          var cut = keep('cut' + s + y, function () { return sliced(tris(m, 0), y); });
          b.solid('Potion', 'potlo' + s + y, function () { return cut[0]; }, { c: 1, color: ['#8a4fd8', '#e8364f', '#5fc43f', '#3f8ff0', '#ffc83a', '#ff7ab4'][q.brew] });
          b.solid('Bottle', 'pothi' + s + y, function () { return cut[1]; }, { c: 0, color: '#d6ecf5' });
          if (q.stop < 4) b.put(['cork', 'crystal', 'ballstop', 'stopstar'][q.stop], { as: 'stopper', c: 2 }); if (!q.stop) b.put('corkdots', { as: 'cork dots' });
          if (q.collar) b.put('collar', { as: 'neck ring' });
          var wall = b.note['wall@' + s], hy = [13, 10, 14, 15, 12][q.shape], flat = q.shape > 2, z = flat ? wall[0][0] : 0;
          if (q.badge) b.badge(q.badge, flat ? { color: '#f4ead4', at: [0, hy, z - 0.2] } : { color: '#f4ead4', w: [['wall', wall, hy, 0]] });
          if (q.bubbles) b.put('bubbles', flat ? { at: [0, hy, z] } : { w: [['wall', wall, hy, q.badge ? 62 : 0]] });
        } });
      item({ id: 'wand', name: 'Magic wand', set: 'Adventure', words: 'fairy wizard star staff', lays: true, view: [14, 6], paints: ['Stick', 'Tip', 'Handle'],
        pick: { stick: ['Stick', ['Smooth', 'Gnarled', 'Twisted']], tip: ['Tip', ['Star', 'Heart', 'Moon', 'Crystal', 'Orb', 'None'], 0], handle: ['Handle', ['Turned wood', 'Wrapped', 'Gold'], 0], ribbon: ['Ribbon', ['None', 'Ribbon'], 0] },
        slide: { long: ['Length', '%', 50, 160, 5, 100], thick: ['Thickness', '%', 90, 160, 5, 100], big: ['Tip size', '%', 60, 170, 5, 100, function (q) { return q.tip < 5; }] },
        looks: [['Fairy wand', { tip: 0, ribbon: 1, cA: 20, handle: 2 }], ['Old wizard', { tip: 4, stick: 1, handle: 0 }], ['Crystal staff', { tip: 3, stick: 2, long: 150, handle: 1 }], ['School wand', { tip: 5, stick: 0, handle: 0 }]],
        make: function (q, b) {
          var L = 58 * q.long / 100, t = q.thick / 100, k = q.big / 100;
          b.over = [['move', 0, 26, 0]];
          b.put('stick@' + ['smooth', 'gnarled', 'twisted'][q.stick], { c: 0, k: [t, q.long / 100, t] }); b.put('handle@' + ['turned', 'wrapped', 'gold'][q.handle], { c: 2, k: [t, 1, t] });
          var o = { as: 'tip', c: 1, k: k, at: [0, L - 1, 0] };
          if (q.tip === 3 || q.tip === 4) b.put('claw', { color: '#f0b93a', k: k, at: [0, L - 1, 0] });
          if (q.tip < 5) b.put('tip@' + ['star', 'heart', 'moon', 'crystal', 'orb'][q.tip], o);
          if (q.ribbon) b.put('ribbon', { at: [0, L - 5, 0] });
        } });
      item({ id: 'key', name: 'Key', set: 'Adventure', words: 'old lock door skeleton', lays: true, view: [14, 6], paints: ['Key', 'Gem'],
        pick: { bow: ['Handle', ['Clover', 'Ring', 'Heart', 'Crown', 'Skull']], bit: ['Teeth', ['Two teeth', 'Castle', 'Old lock', 'Heart'], 1], sides: ['Teeth on', ['One side', 'Both sides'], 0], gem: ['Gem', ['None', 'Red gem', 'Green gem', 'Blue gem'], 0, function (q) { return q.bow === 0 || q.bow === 3; }], metal: ['Metal', METAL, 1] },
        slide: { long: ['Length', '%', 50, 160, 5, 100], big: ['Handle size', '%', 70, 150, 5, 100], teeth: ['Teeth size', '%', 70, 140, 5, 100] },
        looks: [['Heart key', { bow: 2, bit: 3, cA: 20 }], ['Dungeon key', { bow: 4, bit: 2, metal: 3 }], ['Royal key', { bow: 3, bit: 1, gem: 1 }], ['Big old key', { bow: 1, bit: 0, metal: 2, long: 130 }]],
        make: function (q, b) {
          var L = 46 * q.long / 100, c = METALS[q.metal], k = q.big / 100, t = q.teeth / 100, bit = 'bit@' + ['two', 'castle', 'old', 'heart'][q.bit];
          b.over = [['move', 0, L + 4, 0]];
          b.put('shaft', { as: 'key', c: 0, color: c, w: [['size', 1, q.long / 100, 1]] }); b.put('collars', { as: 'key', c: 0, color: c }); b.put('end', { as: 'key', c: 0, color: c, at: [0, -L, 0] });
          b.put('bow@' + ['classic', 'round', 'heart', 'crown', 'skull'][q.bow], { as: 'key', c: 0, color: c, k: [k, k, 1] });
          b.put(bit, { as: 'key', c: 0, color: c, k: [t, t, 1], at: [1, -L, 0] }); if (q.sides) b.put(bit, { as: 'key', c: 0, color: c, k: [t, t, 1], at: [-1, -L, 3.2], ry: 180 });
          if (q.gem && (q.bow === 0 || q.bow === 3)) b.put('gem', { c: 1, color: ['', '#d8232f', '#2fae6a', '#3866d0'][q.gem], at: [0, (q.bow ? 12.4 : 11) * k, q.bow ? 3.8 : 4.4] });
        } });
      item({ id: 'barrel', name: 'Barrel', set: 'Adventure', words: 'keg cask pirate rum water', view: [16, 20], paints: ['Wood', 'Hoops', 'Contents'],
        pick: { fill: ['Top', ['Closed', 'Apples', 'Water', 'Fish', 'Green slime']], hoops: ['Hoops', ['None', 'Two', 'Four', 'Six'], 2], metal: ['Hoop metal', METAL, 0, function (q) { return q.hoops > 0; }], tap: ['Tap', ['None', 'Tap'], 0], badge: ['Mark', BADGE_NAMES, 0, function (q) { return !q.tap; }] },
        slide: { tall: ['Height', '%', 60, 170, 5, 100], wide: ['Width', '%', 75, 150, 5, 100], bulge: ['Bulge', '%', 90, 115, 5, 100] },
        looks: [['Apple barrel', { fill: 1 }], ['Danger barrel', { badge: 7, cA: 8, metal: 3 }], ['Root beer', { tap: 1, metal: 1 }], ['Toxic tub', { fill: 4, badge: 3, cA: 1, tall: 80 }]],
        make: function (q, b) {
          var T = q.tall / 100, W = q.wide / 100, B = ['belly', 0, 36 * T, q.bulge / 100], up = [['size', W, T, W], B], top = 36 * (T - 1), o = { k: [W, 1, W], at: [0, top, 0] }, c = METALS[q.metal];
          b.put(q.fill ? 'open' : 'staves', { as: 'barrel', c: 0, w: up }); if (!q.fill) b.put('lines', Object.assign({ as: 'lid lines' }, o));
          if (q.hoops) b.put('hoop@' + (q.hoops === 1 ? 'low' : 'rim'), { as: 'hoops', c: 1, color: c, w: up }); if (q.hoops > 1) b.put('hoop@mid', { as: 'hoops', c: 1, color: c, w: up }); if (q.hoops > 2) b.put('hoop@low', { as: 'hoops', c: 1, color: c, w: up });
          if (q.fill === 1) { b.put('apples', Object.assign({ c: 2 }, o)); b.put('stems', o); } if (q.fill === 2 || q.fill === 3) b.put('water', Object.assign({ c: 2 }, o)); if (q.fill === 3) b.put('fish', o); if (q.fill === 4) b.put('gunk', Object.assign({ as: 'slime', c: 2 }, o));
          var wall = b.note.wall.map(function (p) { return [p[0] * W * (1 + (q.bulge / 100 - 1) * Math.sin(p[1] / 36 * Math.PI)), p[1] * T]; });
          if (q.tap) b.put('tap', { at: [0, 0, radiusAt(wall, 8) - 13.2] }); else b.badge(q.badge, { color: '#fff1cf', k: 1.05, w: [['wall', wall, 18 * T, 0]] });
        } });
      item({ id: 'crate', name: 'Crate', set: 'Adventure', words: 'wooden box cargo fruit', view: [26, 24], paints: ['Boards', 'Frame', 'Contents'],
        pick: { fill: ['Top', ['Closed', 'Oranges', 'Hay and eggs', 'Hay']], frame: ['Frame', ['Wood', 'Metal corners', 'None'], 0], brace: ['Brace', ['None', 'Slanted', 'Crossed'], 1, function (q) { return q.frame === 0; }], badge: ['Mark', BADGE_NAMES, 0] },
        slide: { wide: ['Width', '%', 70, 180, 5, 100], deep: ['Depth', '%', 70, 180, 5, 100], tall: ['Height', '%', 60, 160, 5, 100] },
        looks: [['Fruit box', { fill: 1, brace: 0, tall: 75, wide: 125 }], ['Danger crate', { frame: 1, badge: 7, cA: 8 }], ['Farm eggs', { fill: 2, frame: 0, brace: 0, tall: 70 }], ['Loot crate', { badge: 2, cA: 16, brace: 0, frame: 1 }]],
        make: function (q, b) {
          var T = q.tall / 100, W = q.wide / 100, D = q.deep / 100, up = [['zone', 1, 5, 26, 1 + (T - 1) * 30.8 / 21]], add = 30.8 * (T - 1), put = { at: [0, add, 0] };
          b.over = [['size', W, 1, D]];
          b.put(q.fill ? 'openbox' : 'box', { as: 'boards', c: 0, w: up }); if (!q.fill) b.put('lid', { as: 'boards', c: 0, at: [0, add, 0] });
          if (q.frame === 0) { b.put('frame', { c: 1, w: up }); if (q.brace) b.put('brace', { c: 1, as: 'frame', w: up }); if (q.brace === 2) b.put('brace2', { c: 1, as: 'frame', w: up }); b.put('nails', { w: up }); }
          if (q.frame === 1) b.put('metal', { as: 'corners', c: 1, w: up });
          if (q.fill === 1) { b.put('oranges', Object.assign({ c: 2 }, put)); b.put('leaves', put); } if (q.fill > 1) b.put('hay', Object.assign({ c: 2 }, put)); if (q.fill === 2) b.put('eggs', put);
          if (q.badge) b.badge(q.badge, { color: q.frame === 1 ? '#fff1cf' : '#5a3826', k: [1.15 / W, 1.15, 1], at: [0, 15.4 * T, q.brace && !q.frame ? 15.4 : 14.7] });
        } });
      item({ id: 'lantern', name: 'Lantern', set: 'Adventure', words: 'lamp light camping street paper', view: [18, 10], paints: ['Frame', 'Glass', 'Handle'],
        pick: { style: ['Style', ['Camping', 'Street lamp', 'Paper']], flame: ['On the glass', ['Nothing', 'Flame'].concat(BADGE_NAMES.slice(1)), 1], cage: ['Bars', ['None', 'Bars'], 1], top: ['On top', ['Carry handle', 'Knob', 'Nothing'], 0] },
        slide: { tall: ['Glass height', '%', 80, 180, 5, 100], wide: ['Width', '%', 80, 125, 5, 100] },
        looks: [['Camp night', { style: 0, cA: 16 }], ['Old street', { style: 1, top: 1 }], ['Festival', { style: 2, flame: 0 }], ['Star light', { style: 0, flame: 3, cA: 17, cB: 5 }]],
        make: function (q, b) {
          var s = ['camp', 'street', 'paper'][q.style], z = [[11, 28], [10, 28], [9, 31]][q.style], T = q.tall / 100, W = q.wide / 100, up = [['zone', 1, z[0], z[1], T], ['round', W]], add = (z[1] - z[0]) * (T - 1), own = ['#c22f4b', '#2f3340', '#f0b93a'][q.style];
          b.put('foot@' + s, { as: 'frame', c: 0, color: own, w: up }); b.put('roof@' + s, { as: 'frame', c: 0, color: own, w: up }); b.put('glass@' + s, { c: 1, w: up });
          if (q.cage) b.put('cage@' + s, { as: 'bars', c: q.style ? 0 : undefined, w: up });
          if (q.top === 0) b.put('handle', { c: 2, k: q.style === 1 ? 0.8 : 1, at: [0, add + (q.style === 1 ? 9.2 : 0), 0] }); if (q.top === 1) b.put('knob', { c: 2, at: [0, add, 0] });
          var wall = b.note['wall@' + s].map(function (p) { return [p[0] * W + 0.7, p[1] <= z[0] ? p[1] : p[1] >= z[1] ? p[1] + add : z[0] + (p[1] - z[0]) * T]; }), mid = (z[0] + z[1]) / 2 + add / 2;
          var o = q.style === 1 ? { at: [0, mid, 9.05 * W - 0.1], rx: 7 } : { w: [['wall', wall, mid, 0]] };
          if (q.flame === 1) b.put('flame', o); if (q.flame > 1) b.badge(q.flame - 1, Object.assign({ color: '#ff8a2e', k: 0.9 }, o));
        } });
