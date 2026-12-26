      // ---- Vehicles. The car and the train stand on their wheels; the others are flat behind and print on their backs ----
      item({ id: 'car', name: 'Car', set: 'Vehicles', words: 'vehicle taxi truck pickup van bus drive', view: [34, 16], paints: ['Body', 'Wheels', 'Bumpers'],
        pick: { style: ['Style', ['Round', 'Taxi', 'Pickup', 'Van']], roof: ['On the roof', ['Nothing', 'Taxi sign', 'Suitcases', 'Surfboard', 'Siren'], 0], face: ['Front', ['Headlights', 'Happy face'], 1], badge: ['On the doors', BADGE_NAMES, 0], load: ['Load', ['None', 'Boxes'], 1, function (q) { return q.style === 2; }] },
        slide: { long: ['Length', '%', 90, 140, 5, 100], tall: ['Height', '%', 90, 130, 5, 100] },
        looks: [['Little blue', {}], ['City taxi', { style: 1, roof: 1, face: 0 }], ['Farm truck', { style: 2, face: 0 }], ['Surf trip', { style: 3, roof: 3, badge: 5 }]],
        cards: { load: { style: 2 } },
        make: function (q, b) {
          var s = ['round', 'taxi', 'pickup', 'van'][q.style], L = q.long / 100, T = q.tall / 100, S = [['mid', 0, 7, 1 + (L - 1) * 3.2], ['zone', 1, 14, 21, 1 + (T - 1) * 3.4]], up = 23.8 * (T - 1), e = 22.4 * (L - 1);
          b.put('chassis', { w: S }); b.put('body@' + s, { c: 0, as: 'body', w: S }); b.put('glass@' + s, { as: 'windows', w: S }); b.put('screen@' + s, { as: 'windows', w: S }); b.put('wheels', { c: 1, w: S }); b.put('hubs', { as: 'hubcaps', w: S });
          b.put('bumpers', { c: 2, w: S }); b.put('lights', { w: S }); if (q.face) { b.put('eyes', { w: S }); b.put('grin', { as: 'smile', w: S }); } b.put('tail', { as: 'tail lights', w: S });
          if (q.style === 2 && q.load) { b.put('load', { as: 'boxes', at: [-e, 0, 0] }); }
          if (q.badge) [0, 180].forEach(function (a) { sticker(b, q.badge, { ry: a, k: 0.62, at: [q.style === 3 ? -2 : 0, 8.8, a ? -9.9 : 9.9] }); });
          var r = [[-2.4, 24], [0, 23], [3.2, 24], [-3, 27.4]][q.style], at = { at: [r[0], r[1] + up, 0] }, R = [null, ['sign', 'signstripe'], ['bags', 'straps'], ['board', 'boardstripe'], ['siren']][q.roof]; if (R) R.forEach(function (n) { if (q.roof === 3 && !q.style) at.at[1] = 24.9 + up; b.put(n, Object.assign({ as: { sign: 'roof sign', signstripe: 'sign stripe', bags: 'suitcases', straps: 'straps', board: 'surfboard', boardstripe: 'board stripe', siren: 'siren' }[n] }, at)); });
        } });
      item({ id: 'train', name: 'Train', set: 'Vehicles', words: 'steam engine locomotive railway wagon choo', view: [36, 18], paints: ['Boiler', 'Cab', 'Wagons'],
        pick: { chimney: ['Chimney', ['Funnel', 'Tall']], face: ['Front', ['Lamp', 'Happy face'], 1], steam: ['Steam', ['None', 'Puffs'], 0], load: ['In the wagons', ['Coal', 'Presents', 'Logs', 'A mix'], 3, function (q) { return q.wagons > 0; }] },
        slide: { wagons: ['Wagons', '', 0, 4, 1, 1], tall: ['Cab height', '%', 90, 130, 5, 100] },
        looks: [['Little engine', {}], ['Gift express', { wagons: 2, load: 1, cA: 8, cB: 12, cC: 20 }], ['Night train', { cA: 1, cB: 17, face: 0, chimney: 1, wagons: 1, load: 0 }], ['Long haul', { wagons: 4 }]],
        cards: { load: { wagons: 1 } },
        make: function (q, b) {
          var up = [['zone', 1, 13, 18, 1 + (q.tall / 100 - 1) * 4]], i, C = ['#4fb0f2', '#ffc53d', '#8fd18a', '#ff8fb0'], c = ['funnel', 'tall'][q.chimney];
          b.over = [['move', q.wagons * 11.2, 0, 0]];
          b.put('base'); b.put('boiler', { c: 0 }); b.put('front'); b.put('bands', { as: 'brass' }); b.put('dome', { as: 'brass' }); b.put('plow', { as: 'brass' }); b.put('cab', { c: 1, w: up }); b.put('windows', { w: [['move', 0, 9 * (q.tall / 100 - 1), 0]] }); b.put('roof', { w: up });
          b.put('chimney@' + c, { as: 'chimney' }); b.put('wheels', { c: 1, as: 'cab' }); b.put('hubs', { as: 'brass' }); b.put('rod');
          if (q.steam) b.put('steam', { at: [0, q.chimney ? 2.6 : 0, 0] }); if (q.face) { b.put('eyes'); b.put('blush', { as: 'cheeks' }); } else b.put('lamp');
          for (i = 0; i < q.wagons; i++) {
            var at = [-27.6 - i * 22.4, 0, 0], l = q.load === 3 ? (i + 1) % 3 : q.load; b.put('wagonbase', { as: 'base', at: at }); b.put('wagon', { c: 2, as: 'wagon ' + (i + 1), color: C[i], at: at }); b.put('wagontrim', { as: 'brass', at: at }); b.put('wagonwheels', { c: 1, as: 'cab', at: at });
            if (l === 0) b.put('coal', { at: at }); if (l === 1) { b.put('gifts', { as: 'presents', at: at }); b.put('bows', { at: at }); } if (l === 2) b.put('logs', { at: at });
          }
        } });
      item({ id: 'rocket', name: 'Rocket', set: 'Vehicles', words: 'space ship moon launch astronaut stars', lays: true, view: [18, 6], paints: ['Body', 'Nose and fins', 'Window'],
        pick: { fins: ['Fins', ['Swept', 'Round', 'Boosters']], front: ['Front', ['Window', 'Two windows', 'Happy window', 'Emblem'], 1], badge: ['Emblem', BADGE_NAMES.slice(1), 1, function (q) { return q.front === 3; }], fire: ['Fire', ['None', 'Fire'], 1], sky: ['Around it', ['Nothing', 'Stars', 'Moon and stars'], 0] },
        slide: { tall: ['Height', '%', 80, 150, 5, 100], wide: ['Width', '%', 85, 130, 5, 100] },
        looks: [['Lift off', {}], ['Moon trip', { sky: 2, front: 2, fins: 1, cB: 16 }], ['Star mission', { front: 3, fins: 2, sky: 1, cA: 1, cB: 9 }], ['Candy rocket', { cA: 20, cB: 18, fins: 1, front: 2 }]],
        cards: { badge: { front: 3 } },
        make: function (q, b) {
          var T = q.tall / 100, h = 30 * (T - 1), S = [['zone', 1, 10, 30, 1 + h / 20], ['size', q.wide / 100, 1, 1]], y = h * 0.62, fins = ['swept', 'round', 'boosters'][q.fins];
          b.over = [['move', 0, q.fire ? 18 : 7, 0]]; b.put('fins@' + fins, { c: 1, as: 'nose and fins', w: [['zone', 1, 10, 30, 1], ['size', q.wide / 100, 1, 1]] }); b.put('nozzle'); b.put('body', { c: 0, w: S }); b.put('nose', { c: 1, as: 'nose and fins', w: S }); b.put('belt', { c: 1, as: 'nose and fins', w: S });
          if (q.fire) { b.put('flame', { as: 'fire' }); b.put('flame2', { as: 'inner fire' }); }
          var at = { at: [0, y, 0] }; if (q.front < 3) { b.put('rim', Object.assign({ c: 2, as: 'window ring' }, at)); b.put('glass', at); if (q.front === 1) b.put('port', Object.assign({ c: 2, as: 'window ring' }, at)); if (q.front === 2) b.put('eyes', { k: [1.25, 1.25, 1], at: [0, y - 5.5, 0] }); } else sticker(b, q.badge + 1, { k: 1.15, at: [0, 20 + y, 14.1] });
          if (q.sky) b.put('stars', { at: [0, h * 0.5, 0] }); if (q.sky === 2) b.put('moon');
        } });
      item({ id: 'ufo', name: 'UFO', set: 'Vehicles', words: 'alien flying saucer space abduction cow', lays: true, view: [16, 8], paints: ['Saucer', 'Rings', 'Dome'],
        pick: { pilot: ['Pilot', ['None', 'Alien', 'Cat'], 1], beam: ['Below', ['Nothing', 'Beam', 'Beam and cow', 'Cloud'], 1], aerial: ['Aerials', ['None', 'Two'], 1], sky: ['Stars', ['None', 'Stars'], 0], badge: ['On the saucer', BADGE_NAMES, 0] },
        slide: { wide: ['Width', '%', 85, 140, 5, 100], beamlong: ['Beam length', '%', 80, 140, 5, 100, function (q) { return q.beam === 1; }] },
        looks: [['Hello Earth', {}], ['Cow thief', { beam: 2, cA: 5 }], ['Space cat', { pilot: 2, beam: 3, cA: 20, sky: 1 }], ['Green visitor', { cA: 11, badge: 2, sky: 1 }]],
        cards: { beamlong: { beam: 1 } },
        make: function (q, b) {
          var W = q.wide / 100, B = q.beam === 1 ? q.beamlong / 100 : 1, S = [['mid', 0, 8, 1 + (W - 1) * 2.6]], up = [9.6, 9 + 21 * B, 30, 32][q.beam];
          b.over = [['move', 0, up, 0]]; b.put('saucer', { c: 0, w: S }); b.put('rim', { c: 1, as: 'rings', w: S }); b.put('pod'); b.put('dome', { c: 2 }); b.put('collar', { c: 1, as: 'rings' });
          b.put('lampsa', { as: 'yellow lamps', w: S }); b.put('lampsb', { as: 'pink lamps', w: S }); if (q.pilot === 1) b.put('alien'); if (q.pilot === 2) b.put('cat'); if (q.pilot) b.put('alieneyes', { as: 'eyes' }); if (q.aerial) b.put('aerials');
          if (q.beam === 1 || q.beam === 2) b.put('beam', { w: [['zone', 1, -29, -9, B], ['move', 0, -21 * (B - 1), 0]] }); if (q.beam === 2) { b.put('cow'); b.put('cowspots', { as: 'cow spots' }); b.put('snout'); } if (q.beam === 3) { b.put('beam', { k: [0.8, 1, 1] }); b.put('cloud'); }
          if (q.sky) b.put('stars', { at: [0, 0, 0] }); sticker(b, q.badge, { k: 0.78, at: [0, 0, 23.4] });
        } });
      item({ id: 'boat', name: 'Boat', set: 'Vehicles', words: 'ship sailboat sea pirate paper sail', lays: true, view: [14, 6], paints: ['Hull', 'Sails', 'Stripes'],
        pick: { hull: ['Hull', ['Classic', 'Pirate ship', 'Paper boat']], sail: ['Sails', ['Two sails', 'One big sail', 'Square sails'], 0, function (q) { return q.hull < 2; }], stripes: ['Sail stripes', ['None', 'Stripes'], 1, function (q) { return q.hull < 2; }], badge: ['On the sail', BADGE_NAMES, 0, function (q) { return q.hull < 2; }], flag: ['Flag', ['None', 'Flag'], 1], face: ['On the hull', ['Plain', 'Portholes', 'Happy face'], 2], sea: ['Sea', ['None', 'Waves'], 1] },
        slide: { tall: ['Mast height', '%', 80, 130, 5, 100, function (q) { return q.hull < 2; }], wide: ['Length', '%', 85, 130, 5, 100] },
        looks: [['Happy sailor', {}], ['Pirate raid', { hull: 1, sail: 2, stripes: 0, badge: 7, face: 1, cB: 1 }], ['Paper boat', { hull: 2, flag: 0 }], ['Regatta', { sail: 1, badge: 2, face: 1, cA: 17, stripes: 1 }]],
        cards: { badge: { sail: 2, stripes: 0 } },
        make: function (q, b) {
          var h = ['classic', 'ship', 'paper'][q.hull], s = ['two', 'one', 'square'][q.sail], T = q.tall / 100, S = [['move', 0, -12, 0], ['size', 1, T, 1], ['move', 0, 12, 0]], up = 38 * (T - 1);
          b.over = [['size', q.wide / 100, 1, 1], ['move', 0, q.sea ? 5 : 0, 0]];
          b.put('hull@' + h, { c: 0 }); if (q.hull < 2) { b.put('stripe@' + h, { c: 2, as: 'stripes' }); if (!q.hull) b.put('rail'); b.put('mast', { w: S }); b.put('sail@' + s, { c: 1, as: 'sails', w: S }); if (q.stripes) b.put('stripes@' + s, { c: 2, as: 'stripes', w: S });
            sticker(b, q.badge, { k: q.sail === 2 ? 1.45 : 0.95, at: [q.sail === 2 ? 0 : 6.6, 12 + (q.sail === 2 ? 15.6 : q.stripes ? 16 : 11) * T, q.sail === 2 ? 4.9 + (q.stripes ? 0.5 : 0) : 3.3] }); }
          if (q.flag) b.put('flag', { at: [0, q.hull === 2 ? -23 : up, 0] }); if (q.face === 1) b.put('ports', { as: 'portholes', at: [0, q.hull === 1 ? -1 : q.hull ? 0 : -0.6, q.hull === 2 ? -1 : 0] }); if (q.face === 2) smiley(b, { at: [0, q.hull === 1 ? -0.4 : 0, q.hull === 2 ? -1.5 : q.hull ? -0.3 : 0] });
          if (q.sea) { b.put('waves'); b.put('waves2', { as: 'foam' }); }
        } });
      item({ id: 'balloon', name: 'Hot-air balloon', set: 'Vehicles', words: 'sky fly basket air travel', lays: true, view: [16, 6], paints: ['Balloon', 'Pattern', 'Basket'],
        pick: { art: ['Pattern', ['Stripes', 'Zigzag', 'Belts', 'Plain']], front: ['Front', ['Nothing', 'Happy face', 'Emblem']], badge: ['Emblem', BADGE_NAMES.slice(1), 0, function (q) { return q.front === 2; }], rider: ['In the basket', ['Nobody', 'Bear'], 1], sky: ['Clouds', ['None', 'Clouds'], 1] },
        slide: { big: ['Balloon size', '%', 85, 130, 5, 100], rope: ['Rope length', '%', 80, 180, 10, 100] },
        looks: [['Sunny flight', {}], ['Happy balloon', { front: 1, art: 3, cA: 10 }], ['Love is in the air', { front: 2, art: 2, cA: 20, cB: 23 }], ['Festival', { art: 1, cA: 18, cB: 9 }]],
        cards: { badge: { front: 2, art: 3 } },
        make: function (q, b) {
          var K = q.big / 100, r = 6 * (q.rope / 100 - 1) + (K - 1) * 2, S = [['move', 0, -9.6, 0], ['size', K, K, K], ['move', 0, 9.6 + r, 0]];
          b.over = [['move', 0, 9.2, 0]]; b.put('ropes', { w: [['zone', 1, 2, 8, 1 + r / 6]] }); b.put('basket', { c: 2 }); b.put('weave', { as: 'basket trim' }); b.put('lip', { as: 'basket trim' });
          b.put('bags', { as: 'sandbags' }); if (q.rider) { b.put('bear'); b.put('beareyes', { as: 'bear eyes' }); }
          b.put('body', { c: 0, as: 'balloon', w: S }); if (q.art < 3) b.put(['gores', 'zig', 'belts'][q.art], { c: 1, as: 'pattern', w: S }); if (q.front === 1) smiley(b, { w: S }); if (q.front === 2) sticker(b, q.badge + 1, { k: 1.5, at: [0, 31, 21.2], w: S, color: !q.badge && b.p.cA < 0 ? '#fff6ea' : undefined }); if (q.sky) b.put('clouds');
        } });
