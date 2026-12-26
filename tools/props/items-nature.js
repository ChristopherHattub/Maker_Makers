      // ---- Nature ----
      item({ id: 'mushroom', name: 'Mushroom', set: 'Nature', words: 'toadstool fairy house forest', view: [18, 8], paints: ['Cap', 'Spots', 'Stem'],
        pick: { cap: ['Cap', ['Toadstool', 'Bell', 'Wide', 'Round']], stem: ['Stem', ['Straight', 'Chubby', 'Bent'], 1], spots: ['Spots', ['None', 'Spots', 'Hearts'], 1], front: ['On the stem', ['Nothing', 'Face', 'Fairy door'], 0], skirt: ['Skirt', ['None', 'Skirt'], 1, function (q) { return q.front < 2; }], ground: ['Ground', ['None', 'Grass'], 0], little: ['Little ones', ['None', 'One', 'Two'], 0] },
        slide: { tall: ['Stem height', '%', 60, 200, 5, 100], thick: ['Stem width', '%', 80, 170, 5, 100], big: ['Cap size', '%', 75, 135, 5, 100] },
        looks: [['Forest family', { little: 2, ground: 1 }], ['Fairy house', { front: 2, stem: 1, thick: 150, tall: 110, ground: 1, big: 125 }], ['Happy cap', { cap: 3, front: 1, thick: 145, skirt: 0, cA: 20, spots: 2 }], ['Blue bells', { cap: 1, stem: 2, little: 1, cA: 15, tall: 140 }]],
        cards: { front: { thick: 145 } },
        make: function (q, b) {
          var c = ['toadstool', 'bell', 'flat', 'round'][q.cap], st = ['straight', 'chubby', 'bent'][q.stem], g = q.ground ? 1.6 : 0;
          function one(x, z, k, T, wide, main) {
            var C = q.big / 100 * (main ? 1 : 0.95), w = [['size', wide, T, wide]], y = 20 * T, o = function (e) { return Object.assign({ w: (e && e.w || []).concat([['size', k, k, k], ['move', x, g, z]]) }, e && e.c !== undefined ? { c: e.c } : {}, e && e.as ? { as: e.as } : {}); };
            var cap = [['size', C, C, C], ['move', 0, y, 0]];
            b.put('stem@' + st, o({ c: 2, w: w })); b.put('cap@' + c, o({ c: 0, w: cap })); if (q.spots) b.put((q.spots === 1 ? 'spots@' : 'hearts@') + c, o({ as: 'spots', c: 1, w: cap })); b.put('gills@' + c, o({ w: cap }));
            var s0 = q.stem === 1 ? 1.28 : 1;
            if (q.skirt && q.front < 2) b.put('skirt', o({ w: [['ring', 3, 5 * (wide * s0 - 1)], ['move', q.stem === 2 ? 2 : 0, y * 0.6, 0]] }));
            if (!main || !q.front) return;
            var prof = [[[7.4, 0], [5.7, 6], [5, 12]], [[9.6, 0], [10.4, 3], [9.7, 8], [6.8, 14]], [[7.4, 0], [5.7, 6], [5, 12]]][q.stem].map(function (p) { return [p[0] * wide, p[1] * T]; }), wall = [['wall', prof, q.front === 1 ? 7 * T : 0, 0]].concat([['move', q.stem === 2 ? 1.6 : 0, 0, 0]]);
            if (q.front === 1) { b.put('eyes', o({ as: 'face', w: wall })); b.put('blush', o({ as: 'cheeks', w: wall })); }
            else { var dy = [['size', 1.05, 1.05, 1], ['move', 0, 0.3, 0]].concat(wall); b.put('door', o({ w: dy })); b.put('doorframe', o({ as: 'door frame', w: dy })); }
          }
          one(0, 0, 1, q.tall / 100, q.thick / 100, true);
          if (q.little) one(13.4 + 2 * (q.thick / 100 - 1), 7, 0.5, 0.9, 1, false); if (q.little > 1) one(-11, 10.5, 0.36, 1.1, 1.1, false);
          if (q.ground) b.put('ground', { as: 'grass', k: [q.little ? 1.45 : 1.15, 1, q.little ? 1.4 : 1.15] });
        } });
      item({ id: 'cactus', name: 'Cactus', set: 'Nature', words: 'plant desert pot succulent', view: [16, 16], paints: ['Cactus', 'Pot', 'Flower'],
        pick: { kind: ['Cactus', ['With arms', 'Column', 'Ball', 'Prickly pear']], pot: ['Pot', ['Clay', 'Round', 'Square']], flower: ['Flowers', ['None', 'One', 'All over'], 1], spines: ['Spines', ['None', 'Spines'], 1], face: ['Face', ['None', 'On the cactus', 'On the pot'], 0], band: ['Pot pattern', ['Plain', 'Zigzag'], 1], top: ['Ground', ['Soil', 'Pebbles'], 0] },
        slide: { tall: ['Cactus height', '%', 70, 150, 5, 100], fat: ['Cactus width', '%', 80, 125, 5, 100], pot2: ['Pot height', '%', 80, 150, 5, 100] },
        looks: [['Desert sun', { kind: 0, pot: 0, cC: 5 }], ['Happy ball', { kind: 2, pot: 1, face: 1, spines: 0, cB: 5, band: 0 }], ['Bunny ears', { kind: 3, pot: 2, flower: 2, cB: 16 }], ['Potted friend', { kind: 1, pot: 0, face: 2, band: 0, top: 1, cB: 20 }]],
        make: function (q, b) {
          var s = ['tall', 'column', 'ball', 'pads'][q.kind], p = ['clay', 'round', 'square'][q.pot], P = q.pot2 / 100, y = 15.4 * P, T = q.tall / 100, F = q.fat / 100, w = [['size', F, T, F], ['move', 0, y, 0]];
          b.put('pot@' + p, { c: 1, k: [1, P, 1] }); b.put(q.pot === 2 ? 'soil@square' : 'soil', { k: 1, at: [0, 15.4 * (P - 1), 0], color: '#6b4a35' }); if (q.band) b.put('zigzag@' + p, { k: [1, P, 1] }); if (q.top) b.put('pebbles', { at: [0, 15.4 * (P - 1), 0] });
          b.put('body@' + s, { as: 'cactus', c: 0, w: w }); if (q.spines) b.put('spines@' + s, { w: w });
          if (q.flower) b.note.tops[s].slice(0, q.flower === 1 ? 1 : 3).forEach(function (t) { var o = { c: 2, k: t[3], at: [t[0] * F, t[1] * T + y - 0.2, t[2]] }; b.put('flower', o); b.put('flowermid', { as: 'flower middle', k: t[3], at: o.at }); });
          var f = null;
          if (q.face === 1) f = q.kind === 3 ? { at: [0, y + 9 * T, 2.7 * F] } : { w: [['wall', q.kind === 2 ? [[8 * F, 0], [12.2 * F, 3 * T], [13.1 * F, 9 * T], [11.6 * F, 15 * T]] : [[6.8 * F, 0], [6.9 * F, 25 * T]], (q.kind === 2 ? 8 : 16) * T, 0], ['move', 0, y, 0]] };
          if (q.face === 2) f = q.pot === 2 ? { at: [0, 8 * P, 12.1], rx: 12 } : { w: [['wall', q.pot ? [[9.4, 0.5], [14.4, 6.4 * P], [15, 10 * P], [13.6, 14.6 * P]] : [[10.4, 0], [12.6, 10.4 * P]], 6 * P, 0]] };
          if (f) { b.put('eyes', Object.assign({ as: 'face' }, f)); b.put('blush', Object.assign({ as: 'cheeks' }, f)); }
        } });
      item({ id: 'tree', name: 'Tree', set: 'Nature', words: 'pine oak forest blossom apple christmas', view: [16, 12], paints: ['Leaves', 'Trunk', 'Fruit'],
        pick: { kind: ['Tree', ['Leafy', 'Pine', 'Garden balls', 'Tall']], hang: ['On the tree', ['Nothing', 'Fruit', 'Blossom'], 0], trunk: ['Trunk', ['Roots', 'Straight', 'Birch']], ground: ['Ground', ['None', 'Grass', 'Floating island'], 1], snow: ['Snow', ['None', 'Snow'], 0, function (q) { return q.kind === 1; }], star: ['Star on top', ['None', 'Star'], 0] },
        slide: { tall: ['Trunk height', '%', 40, 200, 5, 100], thick: ['Trunk width', '%', 80, 150, 5, 100], crown: ['Leaf height', '%', 75, 150, 5, 100], wide: ['Leaf width', '%', 75, 120, 5, 100] },
        looks: [['Apple tree', { hang: 1, kind: 0 }], ['Cherry blossom', { hang: 2, kind: 0, cA: 20 }], ['Snowy pine', { kind: 1, snow: 1, star: 1, trunk: 1 }], ['Sky island', { kind: 2, ground: 2, trunk: 2 }]],
        cards: { snow: { kind: 1 } },
        make: function (q, b) {
          var s = ['leafy', 'pine', 'balls', 'tall'][q.kind], g = [0, 1.8, 13][q.ground], h = 16 * q.tall / 100, t = q.thick / 100, C = q.crown / 100, W = q.wide / 100, own = ['#5fa33f', '#2f7d4f', '#5fa33f', '#4f9d5a'][q.kind];
          if (q.ground === 2) b.put('island', {}); if (q.ground) b.put('grass', { at: [0, q.ground === 2 ? 11.4 : 0, 0], k: q.ground === 2 ? 1.1 : 1 });
          var up = [['zone', 1, 5, 15, 1 + (h - 16) / 10], ['round', t], ['move', 0, g, 0]];
          if (h < 16) up[0] = ['size', 1, h / 16, 1];
          b.put(['trunk', 'trunk@straight', 'birch'][q.trunk], { as: 'trunk', c: 1, w: up }); if (q.trunk === 2) b.put('bark', { w: up });
          var w = [['size', W, C, W], ['move', 0, g + h, 0]]; b.put('crown@' + s, { as: 'leaves', c: 0, color: own, w: w }); if (q.snow && q.kind === 1) b.put('snow@pine', { w: w });
          if (q.hang === 1) b.put('fruit@' + s, { c: 2, w: w }); if (q.hang === 2) { b.put('blossom@' + s, { c: 2, w: w }); b.put('blossommid@' + s, { as: 'blossom middle', w: w }); }
          if (q.star) b.put('star', { at: [0, g + h + b.note.high[s] * C - 0.8, 0] });
        } });
      item({ id: 'campfire', name: 'Campfire', set: 'Nature', words: 'fire flame camp logs marshmallow', view: [20, 20], paints: ['Fire', 'Logs', 'Stones'],
        pick: { fire: ['Fire', ['Big', 'Small', 'Out'], 0], logs: ['Logs', ['Teepee', 'Stacked', 'Star']], stones: ['Stones', ['None', 'Ring of stones'], 1], extra: ['Marshmallow', ['None', 'On a stick'], 0], floor: ['Ground', ['Ash', 'Grass'], 0] },
        slide: { tall: ['Flame height', '%', 60, 160, 5, 100, function (q) { return q.fire < 2; }], wide: ['Flame width', '%', 75, 125, 5, 100, function (q) { return q.fire < 2; }], ring: ['Ring size', '%', 95, 130, 5, 100, function (q) { return q.stones > 0; }] },
        looks: [['Marshmallow night', { extra: 1, floor: 1 }], ['Ghost fire', { cA: 11, logs: 1 }], ['Morning after', { fire: 2, logs: 2 }], ['Bonfire', { fire: 0, tall: 150, logs: 0, wide: 120, stones: 0 }]],
        make: function (q, b) {
          var l = ['tepee', 'stack', 'star'][q.logs], R = q.ring / 100, g = q.floor ? 0.9 : 0, W = q.wide / 100, up = [0, g, 0];
          if (q.floor) b.put('floor', { as: 'grass', k: [Math.max(R, 1), 1, Math.max(R, 1)] }); b.put('ash', { at: up, k: 1.0 });
          b.put('logs@' + l, { c: 1, at: up }); b.put('ends@' + l, { as: 'log ends', at: up });
          if (q.stones) { var w = [['ring', 13.6, 17 * (R - 1)], ['move', 0, g, 0]]; b.put('stones', { c: 2, w: w }); b.put('stones2', { as: 'dark stones', w: w }); }
          if (q.fire < 2) { var f = q.fire ? 'small' : 'big', o = { at: up, w: [['zone', 1, 3.6, 20, 1 + (q.tall / 100 - 1) * 1.4], ['round', W]] }; b.put('fire@' + f, Object.assign({ as: 'fire', c: 0 }, o)); b.put('glow@' + f, Object.assign({ as: 'bright fire' }, o)); }
          b.put('embers', { at: up });
          if (q.extra) { var e = { at: [18 * (R - 1) + (q.stones ? 3.4 : 0), 0, 0] }; b.put('stick', e); b.put('marshmallow', e); b.put('toasted', { as: 'toasted top', at: e.at }); }
        } });
