      var PINES = [['#2f8f4a', '#d7263d', '#ffd23f', '#ffffff'], ['#1f6b45', '#e0a82e', '#ffffff', '#d7263d'], ['#7cc7f5', '#ffffff', '#2f5bd8', '#b8bec9'], ['#ff9fc4', '#ffffff', '#b79cf0', '#ffd23f'], ['#f4f7fb', '#d7263d', '#3f9b4e', '#ffd23f'], ['#8fe0c0', '#ff8fc0', '#ffd23f', '#7cc7f5']];
      var PAINTS = { cTree: /^tree$/, cGarland: /^garland$/, cTop: /^topper$/, cStand: /^(pot|trunk)$/ };
      //#sculpts tree-classic tree-pine tree-swirl tree-fluffy tree-gnome angel angel-wings snow-mound gift
      var TREES = ['tree-classic', 'tree-pine', 'tree-swirl', 'tree-fluffy', 'tree-gnome'], TIPS = [[0, 90], [0, 90], [6, 88], [0, 86], [-11, 82]];
      var ORNAMENTS = [[], ['bauble'], ['star'], ['cane'], ['ginger'], ['mint', 'wrapped', 'lolly', 'gumdrop'], ['bauble', 'star', 'cane', 'bell', 'heart', 'flake']], PICKS = [5, 2, 0, 11, 6];
      function buildTree(p, draft) {
        var C = PINES[p.scheme], W = p.width / 100, H = p.height / 100, lift = [17, 10, 22, 17, 20][p.stand], F = new Fig(p, draft, [-60, 60, 0, 175, -60, 60], 0.6);
        var raw = model(TREES[p.tree], [0, lift, 0], [W, H, W]), cut = p.stand === 1 ? 0 : lift - 3 * H, body = function (x, y, z) { return Math.max(raw(x, y, z), cut - y); }, rc = p.tree < 2 ? 24 : [0, 0, 24, 22, 26][p.tree], leg = [[9 * W, 0], [8 * W, 2], [8 * W, Math.max(2.5, cut - (rc - 8) * W * 1.08)], [rc * W, cut + 0.6], [0, cut + 0.6]];
        F.on('tree').add('tree', body, C[0], { reach: 0.8, drop: 8 });
        // What it stands on
        F.on('stand');
        if (p.stand !== 1) F.add('trunk', lathe(leg), '#8a5a34', {});
        if (p.stand === 1) F.add('snow', model('snow-mound', [0, 0, 0], [0.92 * W, 1, 0.92 * W]), '#ffffff');
        if (p.stand === 2) { F.add('pot', lathe([[12 * W, 0], [15 * W, 11], [17 * W, 11.6], [17 * W, 15.4], [14 * W, 16.4], [0, 16.4]]), C[1], {}); F.add('potBand', lathe([[13 * W, 5], [14.2 * W, 5.4], [15.1 * W, 8.6], [13 * W, 9]]), C[2], { fine: 0.4 }); }
        if (p.stand === 3) [[-19, 13, 0.92, 18], [17, 17, 0.72, -24], [1, 25, 0.62, 6], [22, -10, 0.8, 40]].forEach(function (g, i) {
          var at = [g[0] * W * 1.18, 0, g[1] * W * 1.18], k = g[2];
          F.add('gift' + (i || ''), put(model('gift'), at, 0, k, 0, g[3]), [C[1], C[2], C[3], C[1]][i], { fine: 0.45 });
          F.add('giftRibbon' + (i || ''), put(function (x, y, z) { return Math.max(Math.min(Math.abs(x), Math.abs(z)) - 1.5, Math.max(Math.abs(x), Math.abs(z)) - (y > 9 ? 8.7 : 7.9), y - 14.2, -y); }, at, 0, k, 0, g[3]), i === 1 ? C[1] : i === 2 ? C[1] : '#ffffff' === C[3] ? '#ffffff' : C[3], { fine: 0.42 });
        });
        if (p.stand === 3) F.add('snow', function (x, y, z) { return Math.max(Math.hypot(x, z - 4) - 31 * W * 1.05, -y, y - 1.6); }, '#ffffff');
        if (p.stand === 4) { F.add('slice', function (x, y, z) { var a = Math.atan2(x, z); return Math.max(Math.hypot(x, z) - 23 * W * (1 + 0.02 * Math.sin(a * 5) + 0.015 * Math.sin(a * 23)), -y, y - 6) * 0.95; }, '#7a4e30'); F.add('sliceTop', function (x, y, z) { var r = Math.hypot(x, z) + 0.4 * Math.sin(Math.atan2(x, z) * 5); return Math.max(r - 21.4 * W, 5 - y, y - 6.4 - (Math.abs(r / 2.6 - Math.round(r / 2.6)) < 0.18 ? 0.4 : 0)); }, '#e6cc96', { fine: 0.45 }); }
        // Garlands wind up the tree
        var top = lift + TIPS[p.tree][1] * H, lo = lift + 10 * H, hi = top - 12 * H, turns = p.turns, n = Math.round(turns * 22), beads = [], alt = [], i, q, last = null;
        F.on('garland');
        if (p.garland) for (i = 0; i <= n; i++) {
          var t = i / n, a = t * turns * TAU + 0.5, y = lerp(lo, hi, t) - 1.4 * Math.sin(t * turns * TAU * 3); q = skinAt(raw, a, y, 40 * W); var P = q[0];
          if (p.garland === 1) (i % 2 ? alt : beads).push([ball(P, 1.7), P, 1.8]);
          if (p.garland === 3) { if (i % 2) alt.push([ell([P[0] + q[1][0] * 1.6, P[1] - 0.4, P[2] + q[1][2] * 1.6], [1.7, 2.3, 1.7]), P, 4.2]); if (last) beads.push([cap(last, P, 0.8), [(last[0] + P[0]) / 2, (last[1] + P[1]) / 2, (last[2] + P[2]) / 2], 1 + Math.hypot(last[0] - P[0], last[1] - P[1], last[2] - P[2]) / 2]); }
          if ((p.garland === 2 || p.garland === 4) && last) { var m = [(last[0] + P[0]) / 2, (last[1] + P[1]) / 2, (last[2] + P[2]) / 2], f = p.garland === 2 ? ribbon(last, P) : cap(last, P, 1.6); (p.garland === 4 && i % 4 < 2 ? alt : beads).push([f, m, 2.6 + Math.hypot(last[0] - P[0], last[1] - P[1], last[2] - P[2]) / 2]); }
          last = P;
        }
        function ribbon(a, b) { var f = cap(a, b, 0.2); return function (x, y, z) { return Math.max(f(x, y, z) - 2.1, raw(x, y, z) - 1); }; }
        if (beads.length) F.add('garland', crowd(beads), p.garland === 3 ? '#2b5a3c' : p.garland === 4 ? '#ffffff' : C[2], { fine: 0.42, reach: 0.7, drop: 3 });
        if (alt.length) F.add('garlandB', crowd(alt), p.garland === 4 ? '#d7263d' : C[1] === '#ffffff' ? C[3] : C[p.garland === 3 ? 2 : 1], { fine: 0.42, reach: 0.7, drop: 3 });
        // Snow lies on whatever faces up
        if (p.snow) F.on('snow').add('snowcap', function (x, y, z) { var d = raw(x, y, z); if (d > 4 || d < -3) return Math.max(3, Math.abs(d)); var a = Math.atan2(x, z); return Math.max(raw(x, y - 1.7, z), -d - 0.9, (Math.sin(a * 7 + y * 0.21) + Math.sin(a * 4 - y * 0.33 + 1) + 0.2 - 0.9 * (p.snow - 1)) * -1.6) * 0.8; }, '#ffffff', { fine: 0.45 });
        // Ornaments in a loose spiral, hung where the boughs stick out
        var auto = [], kinds = ORNAMENTS[p.ornaments], N = kinds.length ? p.count : 0;
        for (i = 0; i < N; i++) {
          var h = (i + 0.6) / N, y1 = lift + (14 + 58 * h) * H, a1 = i * 2.39996 + 0.35, best = null;
          for (var s = -3; s <= 3; s++) { q = skinAt(raw, a1, y1 + s * 1.6, 40 * W); if (!best || q[2] > best[2] + 0.5) best = q; }
          var out = [Math.sin(a1), 0.25, Math.cos(a1)]; auto.push(stuckAt(kinds[i % kinds.length], (p.ornSize * (1.12 - 0.34 * h)).toFixed(1), p.ornaments === 3 ? 12 : 0, PICKS[(i * 2 + p.scheme) % 5], best[0].map(function (v, k) { return v - out[k] * 0.9; }), out));
        }
        F.on('charms'); stickOn(F, { stuck: auto.join(';') + (p.stuck ? ';' + p.stuck : '') }, body);
        // Face
        if (p.face) { var fy = lift + [23, 18, 27, 20, 24][p.tree] * H, fr = 2.7 * W; F.on('tree'); F.eyes([0, 0, 3, 2, 1, 4][p.face], 6.4 * W, fy, fr); F.smile(0, fy - 2.4, 2.8 * W, 1.7, 0.75, '#20242e'); F.add('blush', any([-1, 1].map(function (s) { return F.lay(ell([0, 0, 0], [2.1, 1.4, 0.9]), s * 11 * W, fy - 2.8); })), '#ff9dbb', { fine: 0.35 }); }
        // On the tip
        var tx = TIPS[p.tree][0] * W, k = p.topSize / 100, ty = top - 3 * H;
        F.on('topper');
        if (p.topper === 1) F.add('topper', any([model('star-puffy', [tx, ty + 8.6 * k, 0], k), cap([tx, ty, 0], [tx, ty + 8 * k, 0], 2.2, 2)], 0.8), '#ffc93c', { fine: 0.45 });
        if (p.topper === 2) F.add('topper', model('snowflake-puffy', [tx, ty + 10.4 * k, 0], [k, k, k * 1.15]), '#e8f3ff', { fine: 0.42 });
        if (p.topper === 3) {
          F.add('topper', model('angel', [tx, ty - 3, 0], 0.8 * k), '#ffffff', { fine: 0.42 }); F.add('wings', model('angel-wings', [tx, ty - 3 - 1.4 * k, -4.2 * k], 0.8 * k), '#ffe7a3', { fine: 0.4 });
          F.add('angelHead', ball([tx, ty - 3 + 19.6 * k, 0.4 * k], 4 * k), '#ffd9b8', { fine: 0.4 }); F.add('angelHair', function (x, y, z) { x = (x - tx) / k; y = (y - ty + 3) / k - 19.6; z = z / k - 0.4; return Math.max(Math.hypot(x, y - 0.3, z + 0.5) - 4.5, z - 1.6 + Math.abs(x) * 0.2 - Math.max(0, y - 1.6) * 1.8) * k; }, '#e0a82e', { fine: 0.4 });
          F.add('angelEyes', any([ball([tx - 1.4 * k, ty - 3 + 19.8 * k, 4.1 * k], 0.55 * k), ball([tx + 1.4 * k, ty - 3 + 19.8 * k, 4.1 * k], 0.55 * k)]), '#20242e', { fine: 0.25 });
          F.add('halo', function (x, y, z) { return Math.hypot(Math.hypot(x - tx, z) - 3.4 * k, y - ty + 3 - 24 * k) - 0.9 * k; }, '#ffc93c', { fine: 0.35 });
        }
        if (p.topper === 4) F.add('topper', put(blend('bow'), [tx, ty + 5 * k, 1], 0, 0.8 * k), C[1], { fine: 0.42 });
        if (p.topper === 5) F.add('topper', put(pillow(heart2(8.4), 1.4, 4.4), [tx, ty + 6.4 * k, 0], 0, k), '#e2374b', { fine: 0.42 });
        if (p.topper === 6) { F.add('hook', any([function (x, y, z) { return Math.hypot(Math.hypot(x - tx, y - ty - 4.6) - 3.4, z) - 1.5; }, cap([tx, ty - 5, 0], [tx, ty + 0.6, 0], 2.6, 1.6)]), '#e0a82e', { fine: 0.36 }); }
        return F.done();
      }
      //#page
      holidayPage({
        code: 'MM-008', category: 'CHRISTMAS // TREES', title: 'Holiday Tree', fileName: 'Holiday_Tree', minFrame: 120,
        partNames: { tree: 'Tree', trunk: 'Trunk', snow: 'Snow', pot: 'Pot', potBand: 'Pot band', gift: 'Gift', gift1: 'Second gift', gift2: 'Third gift', gift3: 'Fourth gift', giftRibbon: 'Ribbons', giftRibbon1: 'Second ribbon', giftRibbon2: 'Third ribbon', giftRibbon3: 'Fourth ribbon', slice: 'Bark', sliceTop: 'Wood', garland: 'Garland', garlandB: 'Garland, second color', snowcap: 'Snow on the boughs', topper: 'Topper', wings: 'Wings', angelHead: 'Angel head', angelHair: 'Angel hair', angelEyes: 'Angel eyes', halo: 'Halo', hook: 'Hanging loop', eyes: 'Eyes', shine: 'Eye sparkle', eyeWhites: 'Eye whites', mouth: 'Mouth', blush: 'Cheeks' },
        styles: { view: [18, 12], hint: 'Pick a look, then hang your own ornaments in the Decorate tab', cats: [{ key: 'tree', label: 'Trees', with: { ornaments: 0, garland: 0 } }, { key: 'ornaments', label: 'Ornaments' }, { key: 'garland', label: 'Garlands', with: { ornaments: 0 } }, { key: 'topper', label: 'On the tip' }, { key: 'stand', label: 'Standing in' }, { key: 'face', label: 'Faces', view: [0, 6], with: { ornaments: 0, garland: 0 } }, { key: 'snow', label: 'Snow', with: { ornaments: 0 } }, { key: 'scheme', label: 'Colors' }] },
        paints: [['Tree', 'cTree'], ['Garland', 'cGarland'], ['Topper', 'cTop'], ['Pot and trunk', 'cStand']],
        stickers: { label: 'Decorate', id: 'decorate', title: 'Pick an ornament, then tap the tree to hang it', hint: 'Pick an ornament, then tap the tree', on: /./, sizes: [6, 22, 11], color: 5, shapes: [['bauble', 'Bauble', 5], ['star', 'Star', 2], ['flake', 'Snowflake', 0], ['cane', 'Candy cane', 5], ['ginger', 'Gingerbread', 5], ['bell', 'Bell', 3], ['holly', 'Holly', 5], ['bow', 'Bow', 5], ['sock', 'Stocking', 5], ['deer', 'Reindeer'], ['light', 'Light', 2], ['heart', 'Heart', 6], ['mint', 'Peppermint', 5], ['lolly', 'Lollipop', 6], ['wrapped', 'Sweet', 14], ['gumdrop', 'Gumdrop', 13]] },
        parameters: [
          opt('Style', 'tree', 'Tree', ['Classic', 'Mountain pine', 'Frosting swirl', 'Fluffy', 'Gnome hat'], 0), opt('Style', 'ornaments', 'Ornaments', ['None', 'Baubles', 'Stars', 'Candy canes', 'Gingerbread', 'Sweets', 'A bit of everything'], 6), opt('Style', 'garland', 'Garland', ['None', 'Beads', 'Ribbon', 'Fairy lights', 'Candy stripe'], 1), opt('Style', 'topper', 'Topper', ['None', 'Star', 'Snowflake', 'Angel', 'Bow', 'Heart', 'Hanging loop'], 1),
          opt('Style', 'stand', 'Standing in', ['A trunk', 'A snow mound', 'A pot', 'Gifts', 'A wood slice'], 1), opt('Style', 'face', 'Face', ['None', 'Sparkly', 'Happy', 'Sleepy', 'Button eyes', 'Wide awake'], 0), opt('Style', 'snow', 'Snow', ['None', 'A dusting', 'Heavy snow'], 0), opt('Style', 'scheme', 'Colors', ['Evergreen', 'Emerald and gold', 'Ice blue', 'Candy pink', 'Snow white', 'Mint'], 0), sizeParam(),
          num('Tree', 'height', 'Height', 70, 140, 100), num('Tree', 'width', 'Width', 75, 130, 100), num('Ornaments', 'count', 'How many ornaments', 5, 26, 15, '', 1, function (p) { return p.ornaments > 0; }), num('Ornaments', 'ornSize', 'Ornament size', 7, 15, 10.5, ' mm', 0.5, function (p) { return p.ornaments > 0; }), num('Ornaments', 'turns', 'Garland turns', 3, 7, 4.5, '', 0.5, function (p) { return p.garland > 0; }), num('Ornaments', 'topSize', 'Topper size', 60, 150, 100, '%', 5, function (p) { return p.topper > 0; })
        ],
        presets: [['Living room tree', {}], ['Snowy pine', { tree: 1, ornaments: 0, garland: 0, snow: 1, topper: 0, stand: 1 }], ['Candy cane forest', { tree: 0, ornaments: 3, garland: 4, topper: 4, stand: 2, scheme: 4 }], ['Frosting swirl', { tree: 2, ornaments: 5, garland: 0, scheme: 3, topper: 5, stand: 4 }], ['Sleepy little fir', { tree: 4, ornaments: 0, garland: 3, face: 3, topper: 1, stand: 1 }], ['Angel and gold', { tree: 1, ornaments: 1, garland: 2, topper: 3, scheme: 1, stand: 3 }], ['Fluffy friend', { tree: 3, ornaments: 0, garland: 0, face: 2, scheme: 5, topper: 4, stand: 2 }], ['Ice palace', { tree: 0, ornaments: 2, garland: 1, topper: 2, scheme: 2, snow: 1 }], ['Gingerbread party', { tree: 0, ornaments: 4, garland: 2, scheme: 0, stand: 3, topper: 1 }], ['Tiny ornament', { tree: 0, ornaments: 1, garland: 0, topper: 6, stand: 0, size: 65, count: 11 }]]
      }, buildTree);
