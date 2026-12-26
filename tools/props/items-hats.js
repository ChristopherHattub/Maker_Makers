      // ---- Hats: they stand on their brim. "Inside" makes room for a head (a doll, a figure, an egg) ----
      var INSIDE = ['Inside', ['Solid', 'Hollow'], 1], HEAD = ['Height', '%', 70, 170, 5, 100], BRIM = ['Brim width', '%', 70, 140, 5, 100];
      BENDS.brimto = function (r0, d) { return function (q) { var r = Math.hypot(q[0], q[2]); if (r <= r0) return; var w = r + d * clamp((r - r0) / 1.5, 0, 1); q[0] *= w / r; q[2] *= w / r; }; };
      item({ id: 'tophat', name: 'Top hat', set: 'Hats', words: 'magician bowler', view: [18, 16], paints: ['Hat', 'Ribbon', 'Decoration'],
        pick: { shape: ['Shape', ['Classic', 'Flared', 'Bowler', 'Stovepipe']], brim: ['Brim', ['Flat', 'Curled up']], band: ['Ribbon', ['None', 'Ribbon', 'Ribbon and buckle'], 1], deco: ['Decoration', ['None', 'Feather', 'Heart card', 'Flower', 'Feather and flower'], 0], inside: INSIDE },
        slide: { tall: HEAD, wide: BRIM },
        looks: [['Tea party', { shape: 1, band: 1, deco: 2, brim: 1, cA: 12 }], ['Lucky buckle', { shape: 0, band: 2, cA: 12, cB: 1 }], ['Dapper bowler', { shape: 2, deco: 1, cA: 2 }], ['Grand stovepipe', { shape: 3, deco: 3 }]],
        make: function (q, b) {
          var s = ['straight', 'flared', 'bell', 'stove'][q.shape], H = [32, 35, 21, 43][q.shape], wall = b.note['wall@' + s];
          b.over = [['zone', 1, 9.6, H - 4, q.tall / 100]];
          b.put('crown@' + s, { as: 'hat', c: 0, hollow: q.inside ? room(q.shape === 2 ? 17 : 26, q.tall / 100) : 0 }); b.put(q.brim ? 'brim@curl' : 'brim', { as: 'brim', c: 0, w: [['brimto', 13.2, 23 * (q.wide / 100 - 1)]] });
          if (q.band) b.put('ribbon@' + s, { c: 1 });
          if (q.band === 2) b.put('buckle', { w: [['wall', [[14.4, 0], [14.4, 10]], 5, 0]] });
          var yaw = q.band === 2 ? 42 : 24, R = radiusAt(wall, 6) + 0.9;
          if (q.deco === 1 || q.deco === 4) { b.put('feather', { c: 2, k: Math.min(1.15, H / 26), at: [Math.sin(-0.62) * R, 4, Math.cos(-0.62) * R], ry: -8 }); b.put('quill', { k: Math.min(1.15, H / 26), at: [Math.sin(-0.62) * R, 4, Math.cos(-0.62) * R], ry: -8 }); }
          if (q.deco === 2) { var w = [['wall', wall.map(function (p) { return [p[0] + 0.9, p[1]]; }), 11.4, yaw]]; b.put('card', { rz: -14, w: w }); b.put('cardmark', { as: 'card heart', rz: -14, w: w }); }
          if (q.deco > 2) { var f = [['wall', [[R, 0], [R, 12]], 8.2, yaw]]; b.put('rose', { as: 'flower', c: q.deco === 3 ? 2 : undefined, w: f }); b.put('rosemid', { as: 'flower middle', w: f }); }
        } });
      item({ id: 'cowboy', name: 'Cowboy hat', set: 'Hats', words: 'western sheriff', view: [24, 22], paints: ['Hat', 'Band', 'Badge'],
        pick: { crown: ['Crown', ['Creased', 'Round', 'Dented']], brim: ['Brim', ['Curled', 'Flat']], band: ['Band', ['None', 'Leather', 'Rope'], 1], deco: ['Badge', ['None', 'Sheriff star', 'Feather'], 1], inside: INSIDE },
        slide: { tall: HEAD, wide: BRIM },
        looks: [['Sheriff', { cA: 3 }], ['Outlaw', { cA: 1, cB: 8, deco: 0, crown: 2 }], ['Ranch hand', { band: 2, deco: 2, brim: 0, cA: 22 }], ['Pink rodeo', { cA: 20, cB: 23, deco: 1 }]],
        make: function (q, b) {
          var k = 1 + (q.tall / 100 - 1) * 1.6; b.over = [['zone', 1, 7, 21, k]];
          b.put('crown@' + ['crease', 'round', 'pinch'][q.crown], { as: 'hat', c: 0, hollow: q.inside ? room(17, Math.min(1, k)) : 0 }); b.put(q.brim ? 'brim@flat' : 'brim@curl', { as: 'brim', c: 0, w: [['brimto', 13.2, 24 * (q.wide / 100 - 1)]], raw: true });
          if (q.band === 1) { b.put('band', { c: 1 }); b.put('stitch', { as: 'stitches', w: [['size', 0.92, 1, 1.12]] }); } if (q.band === 2) b.put('rope', { c: 1 });
          if (q.deco === 1) b.put('badge', { as: 'star badge', c: 2, at: [0, q.band ? 5.4 : 8, q.band ? 16.4 : 15], rx: -6 });
          if (q.deco === 2) { b.put('feather', { from: 'tophat', c: 2, k: 0.85, at: [11.6, 3, 10.4], ry: 24 }); b.put('quill', { from: 'tophat', k: 0.85, at: [11.6, 3, 10.4], ry: 24 }); }
        } });
      item({ id: 'wizard', name: 'Wizard hat', set: 'Hats', words: 'witch magic', view: [10, 14], paints: ['Hat', 'Band', 'Stars'],
        pick: { shape: ['Shape', ['Straight', 'Crooked', 'Floppy'], 1], deco: ['Decoration', ['None', 'Stars', 'Moons and stars', 'Patch'], 1], band: ['Band', ['None', 'Band', 'Band and buckle'], 2], inside: INSIDE },
        slide: { tall: ['Height', '%', 70, 160, 5, 100], wide: BRIM },
        looks: [['Star wizard', { shape: 1, deco: 1, band: 1 }], ['Little witch', { shape: 1, deco: 0, band: 2, cA: 1, cB: 18 }], ['Old and patched', { shape: 2, deco: 3, cA: 2, cB: 3 }], ['Moon magic', { shape: 0, deco: 2, cA: 17 }]],
        make: function (q, b) {
          var s = ['straight', 'crooked', 'floppy'][q.shape];
          var k = 1 + (q.tall / 100 - 1) * 1.56; b.over = [['zone', 1, 9, 43, k]];
          b.put('hat@' + s, { c: 0, hollow: q.inside ? [30, 2] : 0 }); b.put('brim', { c: 0, w: [['brimto', 14.6, 24 * (q.wide / 100 - 1)]] });
          if (q.deco === 1) b.put('stars@' + s, { c: 2 }); if (q.deco === 2) b.put('moons@' + s, { as: 'moons and stars', c: 2 }); if (q.deco === 3) { b.put('patch@' + s, { c: 2 }); b.put('stitches@' + s, {}); }
          if (q.band) b.put('band', { c: 1 }); if (q.band === 2) b.put('buckle', { w: [['wall', [[14.6, 0], [14.6, 9]], 4.6, -0.5]] });
        } });
      item({ id: 'crown', name: 'Crown', set: 'Hats', words: 'king queen royal tiara', view: [14, 20], paints: ['Crown', 'Gems', 'Lining'],
        pick: { point: ['Points', ['Spikes', 'Lilies', 'Leaves', 'Castle']], gem: ['Gems', ['None', 'Round', 'Cut', 'Heart', 'Star'], 1], lining: ['Lining', ['Open', 'Velvet cap'], 1], fur: ['Rim', ['Metal', 'Fur'], 0], inside: ['Inside', ['Solid', 'Hollow'], 1, function (q) { return q.lining === 1; }] },
        slide: { count: ['How many points', '', 5, 12, 1, 8], tall: ['Point height', '%', 60, 170, 5, 100], flare: ['Lean outwards', '%', 0, 40, 5, 10] },
        looks: [['King', { point: 1, gem: 2, fur: 1 }], ['Queen of hearts', { point: 0, gem: 3, cC: 1, cB: 8 }], ['Forest prince', { point: 2, gem: 1, lining: 0, cB: 12 }], ['Ice queen', { point: 0, gem: 2, cA: 5, cB: 15, cC: 16, tall: 145, count: 10 }]],
        make: function (q, b) {
          var s = ['spike', 'lily', 'leaf', 'castle'][q.point], g = [0, 'round', 'cut', 'heart', 'star'][q.gem], n = q.count, i, W = TAU * 17.7 / n / 10, T = q.tall / 100, F = [['taper', 8, 8 + 15 * T, 1, 1 + q.flare / 100]], wall = [[17.7, 0], [17.7, 60]];
          b.put('band', { as: 'crown', c: 0 });
          for (i = 0; i < n; i++) {
            var a = 360 * i / n, o = { as: 'crown', c: 0, k: [W, T, 1], w: [['wall', wall, 7.4, a]].concat(F) };
            b.put('point@' + s, o); b.put('tip@' + s, Object.assign({}, o, s === 'spike' || s === 'castle' ? { as: 'pearls', c: 1, color: '#fff1cf', k: 1, w: [['zone', 1, 0, 1, 1]].concat([['wall', wall, 7.4 + (s === 'spike' ? 15 : 7) * (T - 1), a]], F) } : {}));
            if (g) b.put('gem@' + g, { as: 'gems', c: 1, w: [['wall', [[18.8, 0], [18.8, 9]], 4.5, a + (n % 2 ? 0 : 0)]] });
          }
          if (q.lining) { b.put('cap', { as: 'velvet cap', c: 2, hollow: q.inside ? room(15, 0.7 + 0.3 * T) : 0, w: [['zone', 1, 9, 20, 0.7 + 0.3 * T]] }); b.put('capknob', { as: 'knob', c: 0, at: [0, 11 * (0.7 + 0.3 * T - 1), 0] }); }
          if (q.fur) { b.put('fur', { as: 'fur rim' }); b.put('ermine', { as: 'fur spots' }); }
        } });
      item({ id: 'pirate', name: 'Pirate hat', set: 'Hats', words: 'captain tricorn bandana sea', view: [12, 16], paints: ['Hat', 'Trim', 'Badge'],
        pick: { style: ['Style', ['Three corners', 'Captain', 'Bandana']], badge: ['Badge', ['None', 'Skull', 'Skull and bones', 'Star', 'Crown'], 2, function (q) { return q.style < 2; }], feather: ['Feather', ['None', 'Feather'], 0, function (q) { return q.style < 2; }], dots: ['Dots', ['Plain', 'Dots'], 1, function (q) { return q.style === 2; }], inside: INSIDE },
        slide: { tall: ['Height', '%', 70, 150, 5, 100] },
        looks: [['Captain', { style: 1, feather: 1 }], ['First mate', { style: 0, badge: 3, cA: 2 }], ['Deckhand', { style: 2 }], ['Admiral', { style: 1, badge: 4, cA: 17, feather: 1 }]],
        make: function (q, b) {
          b.over = [['size', 1, q.tall / 100, 1]]; var H = q.inside ? room(16, q.tall / 100) : 0;
          if (q.style === 2) { b.put('bandana', { c: 0, hollow: q.inside ? room(17, q.tall / 100) : 0 }); b.put('knot', { c: 0 }); if (q.dots) b.put('dots', { c: 1 }); return; }
          var s = q.style ? 'bicorne' : 'tricorn', f = b.note['front@' + s];
          b.put('crown', { as: 'hat', c: 0, hollow: H }); b.put('floor@' + s, { as: 'hat', c: 0, }); b.put('brim@' + s, { c: 0 }); b.put('trim@' + s, { c: 1 });
          var o = { from: 'badges', c: 2, k: q.style ? 1.15 : 0.95, rx: q.style ? 12 : 16, at: [0, f[1] + (q.style ? 0.5 : 0), f[0] + 0.1] };
          if (q.badge > 0) b.put(['', 'skull', 'skull', 'star', 'crown'][q.badge], Object.assign({ as: 'badge' }, o)); if (q.badge === 2) b.put('bones', Object.assign({}, o, { from: 'pirate', c: 2, color: '#f4ead4', as: 'badge' }));
          if (q.feather) b.put('feather', { c: undefined, at: q.style ? [-9.5, 12, 6] : [-10.5, 7, 5], ry: -10, k: 1.1 });
        } });
      item({ id: 'cap', name: 'Baseball cap', set: 'Hats', words: 'sport trucker', view: [30, 24], paints: ['Cap', 'Bill', 'Badge'],
        pick: { bill: ['Bill', ['Curved', 'Flat', 'Short']], front: ['Front', ['Same colour', 'White panel'], 0], badge: ['Badge', BADGE_NAMES, 2], stitch: ['Stitching', ['None', 'On the bill'], 1, function (q) { return q.bill < 1; }], inside: INSIDE },
        slide: { tall: ['Height', '%', 75, 140, 5, 100], bill2: ['Bill length', '%', 70, 140, 5, 100] },
        looks: [['Trucker', { front: 1, bill: 0, badge: 3, cA: 16, cB: 16 }], ['Street', { bill: 1, badge: 8, cA: 1, cB: 8 }], ['Rookie', { bill: 2, badge: 10, cA: 15, cB: 17 }], ['Garden day', { badge: 5, cA: 11, cB: 0 }]],
        make: function (q, b) {
          b.over = [['size', 1, q.tall / 100, 1]];
          b.put('cap', { c: 0, hollow: q.inside ? room(16, q.tall / 100) : 0 }); if (q.front) b.put('panel', { as: 'front panel' });
          var w = [['zone', 2, 14, 24, q.bill2 / 100]];
          b.put(['bill@curve', 'bill@flat', 'bill@short'][q.bill], { as: 'bill', c: 1, w: w }); if (q.stitch && !q.bill) b.put('stitch', { as: 'stitches', w: w });
          b.put('button', { c: 1 }); b.put('strap', { c: 1 });
          b.badge(q.badge, { c: 2, k: 0.86, w: [['wall', [[15.9, 0], [15.9, 3], [15.4, 9], [13.5, 14.4], [9.6, 17.8]].map(function (p) { return [p[0] + (q.front ? 0.35 : 0), p[1]]; }), 10.4, 0]] });
        } });
      item({ id: 'partyhat', name: 'Party hat', set: 'Hats', words: 'birthday cone clown', view: [14, 12], paints: ['Hat', 'Pattern', 'Trim'],
        pick: { pattern: ['Pattern', ['Plain', 'Dots', 'Swirl', 'Stars', 'Zigzag'], 1], top: ['On top', ['Nothing', 'Pompom', 'Streamers', 'Star', 'Heart'], 1], rim: ['Rim', ['None', 'Fluffy', 'Ruffle'], 1], inside: INSIDE },
        slide: { tall: ['Height', '%', 60, 160, 5, 100], wide: ['Width', '%', 80, 140, 5, 100] },
        looks: [['Birthday', { pattern: 1, top: 1 }], ['Big top', { pattern: 2, rim: 2, top: 1, cA: 8 }], ['New year', { pattern: 3, top: 2, cA: 17, rim: 0 }], ['Jester', { pattern: 4, top: 3, cA: 18, cB: 13 }]],
        make: function (q, b) {
          var T = q.tall / 100, W = q.wide / 100, S = [['size', W, T, W]];
          b.put('cone', { as: 'hat', c: 0, hollow: q.inside ? [30, 2] : 0, w: S }); if (q.pattern) b.put(['', 'dots', 'swirl', 'stars', 'zigzag'][q.pattern], { as: 'pattern', c: 1, w: S });
          var y = 40 * T;
          if (q.top === 1) b.put('pompom', { c: 2, at: [0, y, 0] }); if (q.top === 2) b.put('tassel', { as: 'streamers', c: 2, color: '#ffd84d', at: [0, y - 0.6, 0] });
          if (q.top > 2) b.put(q.top === 3 ? 'star' : 'heart', { from: 'cupcake', as: q.top === 3 ? 'star' : 'heart', c: 2, color: q.top === 3 ? '#ffcf3f' : '#e8364f', at: [0, y - 2, 0] });
          if (q.rim) b.put(q.rim === 1 ? 'fluff' : 'ruffle', { as: 'rim', c: 2, w: [['round', W]] });
        } });
      item({ id: 'chef', name: 'Chef hat', set: 'Hats', words: 'cook toque kitchen', view: [16, 14], paints: ['Hat', 'Stripe', 'Badge'],
        pick: { style: ['Style', ['Puffy', 'Tall pleats', 'Flat']], stripe: ['Stripe', ['None', 'Stripe'], 0], badge: ['Badge', BADGE_NAMES.concat(['Moustache']), 0], inside: INSIDE },
        slide: { tall: HEAD, puff: ['Puffiness', '%', 85, 120, 5, 100] },
        looks: [['Head chef', { style: 1, stripe: 1 }], ['Pizza time', { style: 0, badge: 11, stripe: 1, cB: 8 }], ['Pastry love', { style: 0, badge: 1 }], ['Baker boy', { style: 2, stripe: 1, cA: 0 }]],
        make: function (q, b) {
          var T = q.tall / 100;
          b.put('band', { c: 0, hollow: q.inside ? [12, 0.8] : 0, w: [['zone', 1, 2, 10, 1]] });
          b.put('top@' + ['puffy', 'tall', 'flat'][q.style], { as: 'top', c: 0, w: [['zone', 1, 12.6, q.style === 1 ? 40 : q.style ? 22 : 28, T], ['belly', 9.6, 45 * T, q.puff / 100]] });
          if (q.stripe) b.put('stripe', { c: 1 }); var w = [['wall', [[14.2, 0], [14.2, 14]], 6.2, 0]];
          if (q.badge > 0 && q.badge < 11) b.badge(q.badge, { c: 2, k: 0.85, w: w }); if (q.badge === 11) b.put('mustache', { as: 'moustache', c: 2, w: w });
        } });
      item({ id: 'viking', name: 'Viking helmet', set: 'Hats', words: 'warrior horns', view: [10, 14], paints: ['Helmet', 'Bands', 'Horns'],
        pick: { shape: ['Dome', ['Round', 'Pointed']], side: ['Sides', ['Nothing', 'Horns', 'Short horns', 'Ram horns', 'Wings'], 1], bands: ['Bands', ['Rim only', 'Rim and ribs'], 1], nose: ['Nose guard', ['None', 'Nose guard'], 1], inside: INSIDE },
        slide: { tall: ['Dome height', '%', 75, 140, 5, 100], big: ['Horn size', '%', 70, 135, 5, 100, function (q) { return q.side > 0; }] },
        looks: [['Raider', {}], ['Winged hero', { side: 4, cB: 4 }], ['Ram lord', { side: 3, shape: 1, cA: 7, cB: 6 }], ['Little one', { side: 2, nose: 0, cA: 4, cB: 2 }]],
        make: function (q, b) {
          var T = [['zone', 1, 7, 18, q.tall / 100]], s = q.shape ? 'pointed' : 'round', g = q.big / 100;
          b.put('dome@' + s, { as: 'helmet', c: 0, hollow: q.inside ? [17, 5] : 0, w: T }); if (q.bands) b.put('ribs@' + s, { as: 'bands', c: 1, w: T });
          b.put('band', { as: 'bands', c: 1 }); b.put('studs', {}); if (q.nose) b.put('nose', { as: 'nose guard', c: 1 });
          if (!q.side) return;
          var horn = [0, 'curved', 'small', 'ram'][q.side], grow = [['hornsize', 12, 6.6, g]];
          if (horn) { b.put('horns@' + horn, { c: 2, w: grow }); b.put('hornrings@' + horn, { as: 'horn rings', c: 1, w: grow }); } else b.put('wings', { c: 2, w: grow });
        } });
      BENDS.hornsize = function (x0, y0, k) { return function (q) { var s = q[0] < 0 ? -1 : 1; q[0] = s * (x0 + (Math.abs(q[0]) - x0) * k); q[1] = y0 + (q[1] - y0) * k; q[2] *= k; }; };
      item({ id: 'beanie', name: 'Beanie', set: 'Hats', words: 'winter knit santa elf bobble', view: [16, 14], paints: ['Hat', 'Cuff', 'Pompom'],
        pick: { style: ['Style', ['Knitted', 'Smooth', 'Santa', 'Elf']], cuff: ['Cuff', ['None', 'Folded', 'Fluffy', 'Narrow'], 1], top: ['On top', ['Nothing', 'Pompom', 'Bell'], 1], stripes: ['Stripes', ['Plain', 'Striped'], 0, function (q) { return q.style < 2; }], ears: ['Ears', ['None', 'Bear', 'Cat'], 0, function (q) { return q.style < 2; }], inside: INSIDE },
        slide: { tall: ['Height', '%', 75, 150, 5, 100], pom: ['Pompom size', '%', 60, 160, 10, 100, function (q) { return q.top === 1; }] },
        looks: [['Snow day', { style: 0, stripes: 1 }], ['Santa', { style: 2, cuff: 2 }], ['Elf', { style: 3, cuff: 3, top: 2 }], ['Bear cub', { style: 1, ears: 1, top: 0, cA: 2, cB: 2 }]],
        cards: { stripes: { style: 1 }, ears: { style: 1, top: 0 } },
        make: function (q, b) {
          var T = q.tall / 100, w = [['zone', 1, 10, 18, 1 + (T - 1) * 2]], add = 16 * (T - 1), s = ['knit', 'plain', 'santa', 'elf'][q.style], own = ['#1f9aa3', '#1f9aa3', '#d8232f', '#2f7d4f'][q.style];
          b.put(s, { as: 'hat', c: 0, color: own, hollow: q.inside ? room(q.style > 1 ? 21 : 18, Math.min(1, 1 + (T - 1) * 2)) : 0, w: w }); if (q.stripes && q.style < 2) b.put('stripes', { w: w });
          if (q.cuff) b.put('cuff@' + ['', 'fold', 'fluff', 'points'][q.cuff], { as: 'cuff', c: 1, color: q.style === 2 ? '#ffffff' : q.style === 3 ? '#d8433f' : q.cuff === 2 ? '#ffffff' : '#17777e' });
          if (q.ears && q.style < 2) { var e = q.ears === 1 ? 'bear' : 'cat'; b.put('ears@' + e, { as: 'ears', c: 0, color: own, w: w }); b.put('earsin@' + e, { as: 'inner ears', w: w }); }
          var at = q.style === 2 ? [15.6, 29.5 + add, 0] : q.style === 3 ? [0, 41.4 + add, 0] : [0, 25.4 + add, 0], k = q.pom / 100 * (q.style > 1 ? 0.9 : 1.1);
          if (q.top === 1) b.put('pompom', { from: 'partyhat', c: 2, k: k, at: at }); if (q.top === 2) b.put('bell', { c: 2, at: at });
        } });
