      // ---- More food. The burger and the cake stand; the others are flat behind and print on their backs ----
      function smiley(b, o) { b.put('eyes', o); if (b.D.parts.smile) b.put('smile', o); b.put('blush', Object.assign({}, o, { as: 'cheeks' })); } // the face baked with a prop
      function roundFace(b, R, y, k, z) { smiley(b, { w: [['move', 0, -15, -13.5], ['size', k, k, 1], ['wall', [[R, -99], [R, 199]], y, 0], ['move', 0, 0, z || 0]] }); } // a face made for y = 15, z = 13.5, laid round a wall of radius R
      item({ id: 'burger', name: 'Burger', set: 'Food', words: 'hamburger cheeseburger fast food bun', view: [24, 14], paints: ['Bun', 'Patty', 'Lettuce'],
        pick: { top: ['Top bun', ['Sesame', 'Plain', 'Face', 'Cat']], cheese: ['Cheese', ['None', 'Cheese'], 1], green: ['Lettuce', ['None', 'Lettuce'], 1], extra: ['Extra', ['None', 'Tomato', 'Onion', 'Fried egg', 'Pickles'], 1], pin: ['Flag', ['None', 'Flag', 'Olive'], 0] },
        slide: { count: ['Patties', '', 1, 4, 1, 1], thick: ['Patty thickness', '%', 80, 160, 10, 100], puff: ['Bun height', '%', 80, 140, 5, 100] },
        looks: [['Cheeseburger', {}], ['Double stack', { count: 2, top: 1, extra: 4, pin: 1 }], ['Happy burger', { top: 2 }], ['Kitty burger', { top: 3, cA: 20, extra: 2 }]],
        make: function (q, b) {
          var y = 5, T = q.thick / 100, P = q.puff / 100, i;
          function lay(n, h, o) { b.put(n, Object.assign({}, o, { at: [0, y, 0] })); y += h; }
          b.put('bottom', { c: 0, as: 'bun' });
          for (i = 0; i < q.count; i++) { lay('patty', 4 * T, { c: 1, k: [1, T, 1] }); if (q.cheese) lay('cheese', 1.3, { ry: i % 2 ? 45 : 0 }); }
          if (q.extra === 4) lay('pickles', 1.4); if (q.extra === 1) lay('tomato', 2.1); if (q.extra === 2) lay('onion', 1.4); if (q.extra === 3) lay('egg', 2); if (q.green) lay('lettuce', 2.1, { c: 2 });
          var o = { at: [0, y - 0.1, 0], k: [1, P, 1] }; b.put('top', Object.assign({ c: 0, as: 'bun' }, o)); if (!q.top) b.put('seeds', o); if (q.top > 1) smiley(b, o); if (q.top === 3) b.put('ears', { c: 0, as: 'bun', at: [0, y + 13 * (P - 1), 0] });
          var f = { at: [0, y + 13 * (P - 1), 0] }; if (q.pin) b.put('flag', Object.assign({ as: 'stick' }, f, q.pin === 2 ? { k: [1, 0.76, 1] } : 0)); if (q.pin === 1) b.put('flagtop', Object.assign({ as: 'flag' }, f)); if (q.pin === 2) b.put('olive', f);
        } });
      item({ id: 'pizza', name: 'Pizza', set: 'Food', words: 'slice cheese pepperoni italian', lays: true, view: [14, 10], paints: ['Crust', 'Cheese', 'Topping'],
        pick: { style: ['Size', ['Slice', 'Whole pizza']], top: ['Topping', ['Pepperoni', 'Mushroom', 'Pineapple', 'Shrimp', 'Plain']], extra: ['Extra', ['None', 'Olives', 'Basil', 'Olives and basil'], 3], face: ['Face', ['None', 'Happy face'], 0, function (q) { return q.style === 0; }], drip: ['Cheese drips', ['None', 'Drips'], 1, function (q) { return q.style === 0; }] },
        slide: { many: ['Toppings', '', 1, 9, 1, 6, function (q) { return q.top < 4; }], big: ['Topping size', '%', 75, 125, 5, 100], wide: ['Width', '%', 80, 130, 5, 100] },
        looks: [['Pepperoni slice', {}], ['Party pizza', { style: 1, top: 0, many: 8 }], ['Slice of joy', { face: 1, many: 4 }], ['Beach pizza', { style: 1, top: 2, extra: 2 }]],
        cards: { drip: { style: 0 } },
        make: function (q, b) {
          var s = q.style ? 'whole' : 'slice', n = ['pepperoni', 'mushroom', 'pineapple', 'shrimp'][q.top], K = q.big / 100, W = q.wide / 100, i;
          b.over = [['size', W, 1, 1], ['move', 0, q.style ? 20.4 : 5.6, 0]];
          b.put('base@' + s, { c: 0, as: 'crust' }); b.put('cheese@' + s, { c: 1, as: 'cheese' }); if (!q.style) { b.put('crust@slice', { c: 0, as: 'crust' }); if (q.drip) b.put('drips', { c: 1, as: 'cheese' }); } else b.put('cuts', { c: 0, as: 'crust' });
          var A = q.style ? [[0, 9.6], [-8.6, -4.6], [8.6, -4.6], [-9, 5.6], [9, 5.6], [0, -9.8], [0, 0], [-5, 13], [5, -13.4]] : q.face ? [[-9.4, 29.6], [9.4, 29.4], [0.4, 14], [0, 31], [0.4, 7]] : [[-6.6, 27.4], [6.8, 28.6], [1, 20], [0, 11.6], [-6, 19.4], [0.4, 28.6], [7.2, 21.6], [1, 5.8], [11.4, 30]];
          var B = q.style ? [[4, 5], [-4.6, 3.6], [4.4, -5], [-4, -8.4], [12.4, 0.6], [-13, 0.4]] : q.face ? [[-4.8, 17.4], [5, 17]] : [[-1.6, 24.4], [3.6, 15.4], [-3, 14.8], [11, 25], [-11, 29.6]], z = q.style ? 5.1 : 4.7;
          if (n) for (i = 0; i < Math.min(q.many, A.length); i++) b.put(n, { c: 2, as: n, k: K, rz: i * 77 % 360, at: [A[i][0], A[i][1], z] });
          B.forEach(function (p, j) { var w = q.extra === 3 ? (j % 2 ? 'basil' : 'olive') : q.extra === 1 ? 'olive' : q.extra === 2 ? 'basil' : ''; if (w) b.put(w, { as: w === 'olive' ? 'olives' : 'basil', k: 0.82, rz: j * 64, at: [p[0], p[1], z + 0.1] }); });
          if (q.face && !q.style) smiley(b);
        } });
      item({ id: 'fries', name: 'Fries', set: 'Food', words: 'french chips potato fast food', lays: true, view: [18, 8], paints: ['Box', 'Fries', 'Front'],
        pick: { style: ['Fries', ['Straight', 'Curly']], front: ['Front', ['Happy face', 'Stripes', 'Emblem', 'Plain']], badge: ['Emblem', BADGE_NAMES.slice(1), 1, function (q) { return q.front === 2; }], dip: ['Dip', ['None', 'Ketchup'], 0] },
        slide: { long: ['Fries length', '%', 80, 140, 5, 100], wide: ['Box width', '%', 85, 130, 5, 100] },
        looks: [['Happy fries', {}], ['Diner', { front: 1, dip: 1 }], ['Curly star', { style: 1, front: 2, badge: 1, cA: 16 }], ['Super size', { wide: 125, long: 130, front: 2, badge: 0, cA: 10 }]],
        cards: { badge: { front: 2 } },
        make: function (q, b) {
          var L = 1 + (q.long / 100 - 1) * 1.6; b.over = [['size', q.wide / 100, 1, 1]];
          b.put('back', { c: 0, as: 'box' }); b.put('box', { c: 0 }); var w = [['zone', 1, 19, 30, L]];
          if (q.style) b.put('curly', { c: 1, as: 'fries', w: w }); else { b.put('fries', { c: 1, w: w }); b.put('fries2', { c: 1, as: 'fries', w: w }); }
          if (q.front === 0) smiley(b); if (q.front === 1) b.put('stripes', { c: 2 }); if (q.front === 2) sticker(b, q.badge + 1, { k: 1.2, at: [0, 9.6, 10.9], color: !q.badge && b.p.cA < 0 ? '#fff6ea' : undefined });
          if (q.dip) { b.put('dip', { as: 'dip', color: '#fff6ea', at: [19, 6.6, 0] }); b.put('dip', { as: 'ketchup', color: '#d8343f', k: [0.84, 0.84, 1.03], at: [19, 6.6, 0] }); }
        } });
      item({ id: 'popcorn', name: 'Popcorn', set: 'Food', words: 'movie cinema snack bucket', lays: true, view: [16, 8], paints: ['Box', 'Stripes', 'Popcorn'],
        pick: { style: ['Style', ['Striped box', 'Round bucket']], front: ['Front', ['Plain', 'Emblem', 'Happy face'], 0], badge: ['Emblem', BADGE_NAMES.slice(1), 1, function (q) { return q.front === 1; }], loose: ['Dropped popcorn', ['None', 'Some'], 0] },
        slide: { tall: ['Box height', '%', 75, 130, 5, 100], wide: ['Width', '%', 85, 130, 5, 100], pile: ['Pile height', '%', 80, 130, 5, 100] },
        looks: [['Movie night', {}], ['Film star', { front: 1, loose: 1 }], ['Happy bucket', { style: 1, front: 2 }], ['Blue ticket', { cB: 16, front: 1, badge: 7 }]],
        cards: { badge: { front: 1 } },
        make: function (q, b) {
          var T = q.tall / 100, S = [['zone', 1, 1, 24, T]], up = [['move', 0, -25, 0], ['size', 1, q.pile / 100, 1], ['move', 0, 25 + 23 * (T - 1), 0]], y = 13 * T;
          b.over = [['size', q.wide / 100, 1, 1]]; b.put(q.style ? 'bucket' : 'box', { c: 0, as: 'box', w: S });
          b.put(q.style ? 'bands' : 'stripes', { c: 1, as: 'stripes', w: S }); b.put(q.style ? 'rim@bucket' : 'rim@box', { c: 1, as: 'stripes', at: [0, 23 * (T - 1), 0] });
          b.put('popcorn', { c: 2, w: up }); b.put('kernels', { w: up }); if (q.loose) b.put('loose', { c: 2, as: 'popcorn' });
          if (q.front) b.put('plate', { at: [0, y, q.style ? 3 : 0] }); var z = q.style ? 3 : 0; if (q.front === 1) sticker(b, q.badge + 1, { k: 1.05, at: [0, y, 13.4 + z], color: '#e8364f' }); if (q.front === 2) smiley(b, { k: [0.84, 0.84, 1], at: [0, y, z] });
        } });
      item({ id: 'soda', name: 'Soda', set: 'Food', words: 'drink can bottle cup cola juice straw', lays: true, view: [18, 6], paints: ['Drink', 'Bands', 'Straw'],
        pick: { style: ['Style', ['Can', 'Cup', 'Bottle']], front: ['Front', ['Wave', 'Emblem', 'Happy face', 'Plain'], 1], badge: ['Emblem', BADGE_NAMES.slice(1), 1, function (q) { return q.front === 1; }], lid: ['Lid', ['Flat', 'Dome'], 0, function (q) { return q.style === 1; }], bands: ['Bands', ['None', 'Bands'], 1, function (q) { return q.style < 2; }], fizz: ['Bubbles', ['None', 'Bubbles'], 0] },
        slide: { tall: ['Height', '%', 75, 140, 5, 100], wide: ['Width', '%', 85, 130, 5, 100] },
        looks: [['Star cola', {}], ['Cinema cup', { style: 1, front: 0 }], ['Lime fizz', { style: 2, badge: 4, fizz: 1 }], ['Happy juice', { style: 0, front: 2, cA: 9 }]],
        cards: { badge: { front: 1 }, lid: { style: 1 } },
        make: function (q, b) {
          var T = q.tall / 100, s = ['can', 'cup', 'bottle'][q.style], S = [['zone', 1, 8, 22, 1 + (T - 1) * 2]], up = 28 * (T - 1), y = 16 + up / 2, u = q.style === 2 ? 0.8 : 1;
          b.over = [['size', q.wide / 100, 1, 1]];
          b.put('body@' + s, { c: 0, as: 'drink', w: S });
          if (q.style === 0) { b.put('ends', { w: S }); b.put('tab', { w: S }); }
          if (q.style === 1) { b.put(q.lid ? 'domelid' : 'lid', { as: 'lid', w: S }); b.put('straw', { c: 2, at: [0, up + (q.lid ? 5 : 0), 0] }); b.put('strawrings', { as: 'straw stripes', at: [0, up + (q.lid ? 5 : 0), 0] }); }
          if (q.style === 2) { b.put('cap', { c: 2, w: S }); if (q.front) b.put('label@bottle', { c: 1, as: 'bands', w: S }); }
          if (q.bands && q.style < 2) b.put('band@' + s, { c: 1, as: 'bands', w: S });
          if (q.front === 0) b.put('wave', { c: 1, as: 'bands', w: S, k: q.style ? [0.93, 1, 0.97] : 1 });
          if (q.front === 1) sticker(b, q.badge + 1, { k: 0.95 * u, at: [0, (q.style === 2 ? 18.6 + up / 2 : y), [13.3, 12.6, 12.1][q.style]], color: !q.badge && q.style < 2 && b.p.cA < 0 ? '#fff6ea' : undefined });
          if (q.front === 2) roundFace(b, [10.4, 9.5, 9.1][q.style], [16, 15, 18.4][q.style] + up / 2, 0.82 * u, 3);
          if (q.fizz) b.put('bubbles', { w: S });
        } });
      item({ id: 'cake', name: 'Cake', set: 'Food', words: 'birthday party candles sweet dessert wedding', view: [24, 20], paints: ['Sponge', 'Icing', 'Trim'],
        pick: { icing: ['Icing', ['Drips', 'Smooth']], side: ['Around the sides', ['Plain', 'Stripe', 'Sprinkles', 'Happy face'], 2], pearls: ['Edge', ['None', 'Pearls'], 1], top: ['On top', ['Candles', 'Cherries', 'Strawberries', 'Heart', 'Emblem'], 0], badge: ['Emblem', BADGE_NAMES.slice(1), 1, function (q) { return q.top === 4; }], plate: ['Plate', ['None', 'Plate', 'Cake stand'], 1] },
        slide: { tiers: ['Tiers', '', 1, 4, 1, 1], count: ['How many', '', 1, 8, 1, 5, function (q) { return q.top < 3; }], tall: ['Tier height', '%', 80, 140, 5, 100] },
        looks: [['Birthday', {}], ['Wedding', { tiers: 3, icing: 1, side: 1, top: 3, plate: 2, cA: 23, cB: 0 }], ['Happy cake', { side: 3, top: 1, count: 6, cA: 0 }], ['Strawberry', { tiers: 2, top: 2, side: 0, cA: 2, cB: 20 }]],
        cards: { badge: { top: 4 } },
        make: function (q, b) {
          var n = q.tiers, T = q.tall / 100, y = [0, 2.6, 22.4][q.plate], i, R = 1, h = 10 * T, base = n > 1 ? 1.15 : 1; if (q.plate) b.put(q.plate === 2 ? 'stand' : 'plate', { as: 'plate', k: [base, 1, base] });
          var tall = [['zone', 1, 2, 6, 1 + (T - 1) * 2.5]];
          for (i = 0; i < n; i++) {
            R = base * (1 - i * (n > 3 ? 0.22 : 0.26)); var o = { k: [R, 1, R], at: [0, y, 0] }, up = { at: [0, y + h - 10, 0], k: [R, 1, R] };
            b.put('tier', { c: 0, as: 'sponge', w: tall.concat([['round', R], ['move', 0, y, 0]]) }); if (q.icing === 0) b.put('icing', Object.assign({ c: 1 }, up)); else b.put('tier', { c: 1, as: 'icing', k: [R * 1.02, 0.17, R * 1.02], at: [0, y + h - 0.7, 0] });
            if (q.pearls) b.put('pearls', Object.assign({ c: 1, as: 'icing' }, o));
            if (q.side === 1) b.put('layer', { c: 2, as: 'trim', k: [R, 1, R], at: [0, y + (h - 10) / 2 - 0.6, 0] }); if (q.side === 2) b.put('sprinkles', Object.assign({ c: 2 }, o)); if (q.side === 3 && i === 0) { var f = { w: [['move', 0, 0, 0.7], ['wall', [[14 * R, -9], [14 * R, 199]], y + 4.4 + (h - 10) / 2, 0]] }; b.put('eyes', f); b.put('blush', Object.assign({ as: 'cheeks' }, f)); }
            y += h + (q.icing ? 0.9 : 1.2);
          }
          var r = q.count === 1 ? 0 : 9.4 * R, c = ['#4fb0f2', '#ffd84d', '#ff8fb0', '#8fd18a'];
          if (q.top < 3) for (i = 0; i < q.count; i++) { var a = TAU * i / q.count, at = [r * Math.sin(a), y - 0.2, r * Math.cos(a)], k = q.top ? clamp(R * 14 / q.count / 2.2, 0.6, 1) : clamp(R * 1.3, 0.75, 1); if (q.top === 0) { b.put('candle', { as: 'candles ' + (i % 4 + 1), color: c[i % 4], k: k, at: at }); b.put('flame', { as: 'flames', k: k, at: at }); } else { b.put('cream', { c: 1, as: 'icing', k: [k * 0.95, k * 0.45, k * 0.95], at: at }); b.put(q.top === 1 ? 'cherry' : 'berry', { as: q.top === 1 ? 'cherries' : 'strawberries', k: k, at: [at[0], at[1] + 0.9 * k, at[2]] }); } }
          if (q.top === 3) b.put('topheart', { as: 'heart', k: clamp(R * 1.2, 0.8, 1), at: [0, y - 0.3, 0] }); if (q.top === 4) b.badge(q.badge + 1, { rx: -90, k: 1.7 * R, at: [0, y - 0.3, 0] });
        } });
      item({ id: 'melon', name: 'Watermelon', set: 'Food', words: 'fruit slice summer popsicle ice pop', lays: true, view: [14, 6], paints: ['Rind', 'Flesh', 'Seeds'],
        pick: { style: ['Style', ['Half slice', 'Wedge', 'Ice pop']], face: ['Face', ['None', 'Happy face'], 1], seeds: ['Seeds', ['None', 'Seeds'], 1], stripes: ['Rind', ['Plain', 'Stripes'], 1, function (q) { return q.style === 0; }], mint: ['Mint', ['None', 'Leaves'], 0, function (q) { return q.style === 0; }] },
        slide: { wide: ['Width', '%', 80, 130, 5, 100], stick: ['Stick length', '%', 70, 160, 10, 100, function (q) { return q.style === 2; }] },
        looks: [['Summer smile', {}], ['Ice pop', { style: 2, face: 0 }], ['Yellow melon', { cB: 10, mint: 1, face: 0 }], ['Picnic wedge', { style: 1, cB: 20 }]],
        make: function (q, b) {
          var s = q.style ? 'wedge' : 'half', L = q.stick / 100; b.over = [['size', q.wide / 100, 1, 1], ['move', 0, q.style === 2 ? 13 * L : q.style ? 0 : 0.2, 0]];
          b.put('rind@' + s, { c: 0 }); b.put('white@' + s, { as: 'white rind' }); b.put('flesh@' + s, { c: 1 }); if (q.stripes && !q.style) b.put('stripes', { as: 'rind stripes' }); if (q.style === 2) b.put('stick', { w: [['size', 1, L, 1]] });
          if (q.face) { var k = q.style ? 0.8 : 0.9; smiley(b, { k: [k, k, 1], at: [0, q.style ? 15 : 14.2, 0] }); }
          if (q.seeds && !(q.face && q.style)) { b.put('seeds@' + s, { c: 2 }); if (!q.style && !q.face) b.put('seeds@inner', { c: 2 }); } if (q.mint && !q.style) b.put('mint', { as: 'mint' });
        } });
