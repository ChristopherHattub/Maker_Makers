      // =======================================================================
      // Character Standee (source: tools/tabletop-v2/character-standee.js): flat heroes and monsters in layers of colour, standing in a slotted base.
      // =======================================================================
      var PLATES = ['Rounded card', 'Arch', 'Shield', 'Hexagon', 'Circle token', 'Cut-out'], FIGS = ['Blank (paste your art)', 'Knight', 'Wizard', 'Rogue', 'Monster', 'Dragon', 'Skeleton', 'Elf archer', 'Goblin', 'Ghost', 'Wizard cat', 'Robot', 'Slime king'];
      var SCENES = ['Plain', 'Sun rays', 'Starry sky', 'Mountains', 'Castle', 'Dungeon wall', 'Forest', 'Flames'], DECO = [['None'], ['Grass tufts', 'tuft'], ['Flowers', 'flower'], ['Mushrooms', 'mushroom'], ['Rocks', 'rock'], ['Crystals', 'crystal'], ['Candles', 'candle'], ['Skulls', 'bone'], ['Treasure', 'chest']];
      // outfit, accent, plate, scenery
      var FIG_OWN = [[C.blue, C.gold, C.ivory, C.sand], [C.red, C.gold, C.sky, C.snow], [C.violet, C.sunny, C.midnight, C.sunny], [C.forest, C.wine, C.sand, C.oak], [C.moss, C.ember, C.wine, C.red], [C.teal, C.sunny, C.ember, C.sunny], [C.wine, C.gold, C.grey, C.onyx], [C.moss, C.oak, C.mint, C.forest], [C.oak, C.red, C.lilac, C.violet], [C.snow, C.sky, C.midnight, C.violet], [C.blue, C.sunny, C.rose, C.snow], [C.sky, C.ember, C.silver, C.grey], [C.moss, C.gold, C.lilac, C.snow]];
      var SKIN = '#f3c9a5', INK = '#2b2431';
      function grown(f, d) { return function (x, y) { return f(x, y) - d; }; }
      function below(f, h) { return function (x, y) { return Math.max(f(x, y), y - h); }; }
      function above0(f) { return function (x, y) { return Math.max(f(x, y), -y); }; }
      function wavy(f) { return function (x, y) { return Math.max(f(x, y), 12 + 4.6 * Math.cos(x * TAU / 14.4) - y) * 0.9; }; } // the ghost's hem
      // Figures are drawn 100 units high, feet at 0. Layers: [colour, level 1 to 4, outline]. a: outfit, b: accent.
      function eyes(l, x, y, r, c, h) { l.push([c || INK, 4, sym2(ell2([x, y], [r, r * (h || 1.35)]))]); }
      function smile(l, y, w) { l.push([INK, 4, or2(rod2([-w, y + w * 0.35], [0, y - w * 0.12], 0.95), rod2([0, y - w * 0.12], [w, y + w * 0.35], 0.95))]); }
      function cheeks(l, x, y) { l.push(['#ff9aa8', 4, sym2(ell2([x, y], [3.2, 2]))]); }
      function drawing(n, a, b) {
        var l = [], S = hex(C.silver), W = hex(C.walnut), gold = hex(C.gold), snow = '#ffffff', ivory = hex(C.ivory), green = '#8fc25a';
        function boots(c) { l.push([c, 1, sym2(at2(box2(6.2, 7, 4), 8, 6))]); }
        function tunic(c, w0, w1, y0) { l.push([c, 2, grown(poly2([[-w0, y0 || 9], [w0, y0 || 9], [w1, 46], [-w1, 46]]), 2)]); }
        function arms(c, x, y, skin) { l.push([c, 2, sym2(rod2([13, 40], [x, y], 5.4, 5))]); l.push([skin || SKIN, 3, sym2(at2(disc2(5), x + 0.8, y - 2))]); }
        function head(c) { l.push([c || SKIN, 3, ell2([0, 63], [21.5, 20])]); }
        if (n === 1) {
          boots(S); tunic(a, 15, 12); arms(S, 24, 24, S); l.push([b, 3, or2(at2(box2(15.5, 2.6, 1), 0, 20), at2(box2(2.2, 8, 0.6), 0, 34), at2(box2(6, 2.2, 0.6), 0, 36))]);
          l.push([S, 3, ell2([0, 63], [22.5, 21])]); l.push([INK, 4, at2(box2(15, 4.4, 3), 0, 62)]); l.push([snow, 4, sym2(ell2([7, 62], [2.6, 3.2]))]); l.push([b, 4, or2(sym2(at2(disc2(1.6), 12, 51)), at2(disc2(1.6), 0, 49), at2(box2(1.8, 6, 0.8), 0, 77))]);
          l.push([a, 2, or2(rod2([0, 82], [6, 93], 4.5, 6), rod2([6, 93], [18, 88], 6, 3.6))]);
          l.push([S, 3, poly2([[25, 26], [31, 26], [31, 62], [28, 69], [25, 62]])]); l.push([b, 4, or2(at2(box2(7.5, 2.2, 1), 28, 26), rod2([28, 26], [28, 16], 2.2))]);
          l.push([a, 4, at2(grown(poly2([[-10, 11], [10, 11], [9, -3], [0, -13], [-9, -3]]), 1), -26, 24)]); l.push([b, 4.6, at2(star2(5, 7, 3.2), -26, 25)]);
        } else if (n === 2) {
          boots(W); tunic(a, 20, 12, 5); arms(a, 24, 26); l.push([b, 3, or2(at2(box2(20, 2.2, 1), 0, 7), at2(box2(15.5, 2, 1), 0, 27))]); head(); eyes(l, 7.6, 63, 2.6); cheeks(l, 13.5, 57);
          l.push([snow, 4, or2(poly2([[-17, 58], [-8, 53], [0, 56], [8, 53], [17, 58], [12, 38], [0, 24], [-12, 38]]), sym2(rod2([1, 55], [9, 54], 2.4, 1.4)))]); l.push(['#f0a58a', 4.5, ell2([0, 58.5], [3, 2.4])]);
          l.push([a, 4, or2(ell2([0, 76], [29, 6]), poly2([[-19, 77], [19, 77], [11, 92], [15, 103], [3, 100], [-8, 90]]))]); l.push([b, 4.6, or2(at2(star2(5, 5.4, 2.4), 1, 88), at2(box2(19, 1.7, 1), 0, 80))]);
          l.push([W, 3, rod2([27, 4], [27, 60], 2.3)]); l.push([b, 4, at2(disc2(6.6), 27, 65)]);
        } else if (n === 3) {
          l.push([a, 1, poly2([[-25, 6], [25, 6], [16, 50], [-16, 50]])]); boots(INK); tunic(W, 14, 12); arms(a, 25, 26); l.push([b, 3, or2(at2(box2(15, 2.3, 1), 0, 22), rod2([-11, 44], [11, 26], 1.8))]); l.push([gold, 4, at2(box2(3, 3, 1), 0, 22)]);
          l.push([a, 3, or2(ell2([0, 64], [25, 24]), grown(poly2([[-10, 84], [10, 84], [3, 95]]), 2))]); l.push([SKIN, 4, ell2([0, 61], [18, 16])]); eyes(l, 7.4, 64, 2.6, INK); l.push([b, 4.6, below(ell2([0, 61], [18.4, 16.4]), 58.5)]); l.push([INK, 4.6, sym2(rod2([4, 70], [11, 71.4], 1.1))]);
          l.push([S, 3.6, sym2(poly2([[24, 28], [29.6, 28], [30, 44], [27, 51], [24, 44]]))]); l.push([gold, 4, sym2(or2(at2(box2(5.6, 1.7, 0.8), 26.8, 27.6), rod2([26.8, 26], [26.8, 19], 1.8)))]);
        } else if (n === 4) {
          l.push([a, 1, or2(sym2(at2(box2(9, 8, 5), 13, 7)), sym2(rod2([20, 48], [31, 24], 8, 7)))]); l.push([a, 2, smooth2([ell2([0, 36], [27, 26]), ell2([0, 64], [25, 21])], 6)]); l.push([ivory, 3, ell2([0, 30], [17, 16])]);
          l.push([snow, 3, at2(disc2(12), 0, 68)]); l.push([b, 3.6, at2(disc2(7.6), 0, 67)]); l.push([INK, 4, at2(disc2(4), 0, 67)]); l.push([INK, 3, below(ell2([0, 54], [16, 8.5]), 53)]); l.push([snow, 4, or2(sym2(poly2([[3.4, 53.4], [10, 53.4], [6.8, 47.6]])), sym2(poly2([[-3, 45], [1.4, 45.4], [1, 49.4]])))]);
          l.push([ivory, 3, sym2(poly2([[15, 80], [23, 75], [29, 94], [24, 90]]))]); l.push([W, 3, or2(rod2([33, 14], [35, 48], 3.4, 7), at2(disc2(3), 40, 50))]); l.push([a, 3.6, at2(disc2(7.4), 33, 21)]); l.push([ivory, 4, or2(at2(disc2(1.6), 33.4, 42), at2(disc2(1.6), 37, 48), sym2(at2(disc2(1.7), 9, 3)), sym2(at2(disc2(1.7), 14, 2.6)), sym2(at2(disc2(1.7), 19, 3.4)))]);
        } else if (n === 5) {
          l.push([b, 1, sym2(poly2([[14, 36], [26, 74], [46, 78], [41, 62], [45, 52], [36, 47], [35, 36], [24, 36]]))]); l.push([a, 2, sym2(or2(rod2([14, 38], [26, 74], 2.6, 1.6), rod2([26, 74], [44, 77], 1.8, 1)))]);
          l.push([a, 1, or2(rod2([14, 12], [32, 9], 8, 5), rod2([32, 9], [40, 20], 5, 2.4), poly2([[36, 19], [46, 21], [41, 31]]))]); l.push([a, 2, smooth2([ell2([0, 26], [21, 24]), sym2(ell2([15, 8], [9, 7.6]))], 4)]); l.push([ivory, 3, ell2([0, 24], [12.5, 19])]); l.push([a, 3.6, or2(rod2([-11, 14], [11, 14], 0.7), rod2([-12, 21], [12, 21], 0.7), rod2([-12, 28], [12, 28], 0.7), rod2([-9.4, 35], [9.4, 35], 0.7))]);
          l.push([a, 3, smooth2([ell2([0, 64], [23, 19]), ell2([0, 55], [18, 11])], 4)]); l.push([ivory, 2, sym2(poly2([[10, 80], [18, 76], [24, 97], [17, 92]]))]); l.push([b, 3, or2(poly2([[-6, 80], [6, 80], [0, 95]]), sym2(poly2([[20, 66], [22, 56], [34, 66]])))]); eyes(l, 10, 66, 4.6, snow, 1.25); l.push([INK, 4.5, sym2(ell2([9.4, 65.6], [2.7, 3.9]))]); l.push([INK, 4, or2(sym2(ell2([4.6, 56.4], [1.4, 1.8])), rod2([-8, 50.6], [0, 48.6], 0.9), rod2([0, 48.6], [8, 50.6], 0.9))]); l.push([snow, 4.5, sym2(poly2([[5, 50], [8.6, 50.6], [7.4, 46.4]]))]);
        } else if (n === 6) {
          l.push([ivory, 2, or2(sym2(rod2([6, 24], [8, 5], 2.8)), sym2(ell2([9.4, 3.6], [6, 3.6])), rod2([0, 24], [0, 48], 2.6), at2(box2(10, 4, 3), 0, 24), sym2(rod2([13, 42], [21, 32], 2.6)), sym2(rod2([21, 32], [26, 22], 2.4)), sym2(at2(disc2(3.8), 26.4, 20)))]); l.push([ivory, 2.6, or2(rod2([-13, 43], [13, 43], 2.3), rod2([-11.4, 37], [11.4, 37], 2.1), rod2([-9, 31.4], [9, 31.4], 1.9))]);
          l.push([a, 1, poly2([[-15, 44], [15, 44], [25, 8], [17, 12], [9, 5], [0, 11], [-9, 5], [-17, 12], [-25, 8]])]); l.push([ivory, 3, or2(ell2([0, 67], [21.5, 18.5]), at2(box2(11.5, 8, 3), 0, 52.6))]); l.push([INK, 4, or2(sym2(ell2([8.4, 65], [5.4, 6.2])), poly2([[0, 60], [2.8, 55], [-2.8, 55]]), rod2([-3.6, 50.6], [-3.6, 45.6], 0.8), rod2([0, 50.6], [0, 45.6], 0.8), rod2([3.6, 50.6], [3.6, 45.6], 0.8))]); l.push([b, 4.6, sym2(ell2([8.6, 65], [2, 2.4]))]);
          l.push([b, 4, or2(poly2([[-15, 79], [15, 79], [18, 94], [8, 87], [0, 97], [-8, 87], [-18, 94]]))]); l.push([a, 4.6, or2(at2(disc2(2.1), 0, 84), sym2(at2(disc2(1.6), 9.4, 83)))]); l.push([S, 3.4, poly2([[25, 22], [30.6, 22], [31.6, 56], [28.4, 64], [25.6, 57]])]); l.push([b, 4, or2(at2(box2(7, 2, 0.8), 27.6, 22), rod2([27.4, 20], [27, 12], 2))]);
        } else if (n === 7) {
          l.push([W, 1, at2(box2(5.4, 15, 3), -15, 48, 24)]); l.push([snow, 2, or2(at2(poly2([[-4, 14], [0, 21], [1, 14]]), -16.6, 50, 24), at2(poly2([[0, 14], [4, 21], [5, 14]]), -16.6, 50, 24))]); boots(W); tunic(a, 16, 11); arms(a, 25, 28); l.push([b, 3, or2(at2(box2(15, 2.2, 1), 0, 23), poly2([[-7, 45], [7, 45], [0, 36]]))]);
          l.push(['#f7dc7a', 1.6, or2(ell2([0, 62], [25, 23]), sym2(ell2([20, 46], [6.6, 12])))]); head(); l.push([SKIN, 2.6, sym2(poly2([[18, 58], [20, 68], [37, 73]]))]); eyes(l, 7.6, 61, 2.7, '#2f7d4f'); smile(l, 52, 4.6); cheeks(l, 13.5, 55); l.push(['#f7dc7a', 4, cut2(ell2([0, 63], [22.5, 21]), poly2([[-19, 40], [19, 40], [16, 68], [4, 73], [-3, 68], [-17, 66]]))]);
          l.push([a, 4.6, or2(poly2([[-21, 74], [0, 79], [21, 74], [13, 87], [-14, 86]]))]); l.push([hex(C.red), 4.8, poly2([[12, 80], [16, 80], [25, 98], [15, 91]])]); l.push([W, 3.6, function (x, y) { return Math.max(Math.abs(Math.hypot(x - 14, y - 30) - 21) - 1.7, 24 - x); }]); l.push([snow, 3, rod2([24, 12.6], [24, 47.4], 0.65)]);
        } else if (n === 8) {
          var gr = green; l.push([gr, 1, sym2(rod2([7, 16], [9, 5], 5))]); l.push([W, 1.6, sym2(ell2([11, 3.6], [8, 4]))]); l.push([a, 2, poly2([[-15, 13], [-8, 9], [0, 13], [8, 9], [15, 13], [12, 45], [-12, 45]])]); arms(gr, 25, 27, gr); l.push([b, 3, or2(at2(box2(14.4, 2.2, 1), 0, 21), poly2([[-13, 46], [13, 46], [8, 38], [0, 41], [-8, 38]]))]);
          l.push([gr, 2.6, sym2(poly2([[17, 54], [19, 71], [46, 80], [36, 62]]))]); l.push(['#d9859a', 3, sym2(poly2([[23, 60], [24, 68.6], [39, 75.6], [33, 64.6]]))]); l.push([gr, 3, ell2([0, 62], [22.5, 18.5])]); eyes(l, 9, 64, 5.4, '#ffe66b', 1); l.push([INK, 4.5, or2(sym2(at2(disc2(2.3), 8.2, 63.6)), sym2(rod2([3.6, 73.4], [14.6, 71.4 + 4], 1.2)))]); l.push(['#6fa044', 4.5, ell2([0, 57.6], [4.2, 4.8])]); l.push([INK, 4, or2(rod2([-10, 52], [0, 49], 1.1), rod2([0, 49], [10, 52], 1.1))]); l.push([snow, 4.5, sym2(poly2([[5, 50], [8.8, 51.4], [6.6, 56]]))]);
          l.push([S, 3.6, poly2([[23.4, 30], [30, 30], [33, 45], [26, 53]])]); l.push([W, 4, or2(at2(box2(5.8, 1.7, 0.8), 26.6, 29.4), rod2([26.4, 28], [26, 19], 1.9))]);
        } else if (n === 9) {
          l.push([a, 2, wavy(or2(ell2([0, 60], [27, 30]), poly2([[-26, 62], [26, 62], [32, 6], [-32, 6]])))]); l.push([a, 3, sym2(rod2([24, 48], [37, 40], 6, 4.6))]); eyes(l, 9, 65, 4.6); l.push([snow, 4.5, sym2(ell2([10.6, 68], [1.5, 1.9]))]); l.push([INK, 4, ell2([0, 52], [4.4, 5.6])]); cheeks(l, 18, 57);
          l.push([b, 3, or2(poly2([[-5, 88], [-16, 97], [-15, 83]]), poly2([[5, 88], [16, 97], [15, 83]]))]); l.push([b, 3.6, at2(disc2(4), 0, 88.6)]); l.push([W, 3.6, or2(function (x, y) { return Math.max(Math.abs(Math.hypot(x - 38, y - 34) - 5.4) - 1.1, 33 - y); }, at2(box2(6.4, 1.6, 0.6), 38, 32.6), at2(box2(6.4, 1.6, 0.6), 38, 18.6))]); l.push([hex(C.sunny), 3, at2(box2(5.4, 6.4, 1), 38, 25.6)]); l.push([hex(C.ember), 4, ell2([38, 25], [2.4, 4])]);
        } else if (n === 10) {
          var fur = hex(C.ember); l.push([fur, 1, or2(rod2([15, 12], [31, 14], 4), rod2([31, 14], [34, 32], 4, 3.4))]); l.push([snow, 1.6, at2(disc2(4), 34.4, 34)]); l.push([a, 1.6, poly2([[-23, 7], [23, 7], [12, 47], [-12, 47]])]); l.push([fur, 2, ell2([0, 24], [15, 20])]); l.push([snow, 3, ell2([0, 25], [8.4, 14])]); l.push([snow, 3, sym2(ell2([8, 5.4], [6.4, 4.6]))]); l.push([b, 3.6, or2(at2(box2(13, 2.2, 2), 0, 43), at2(disc2(3.6), 0, 38.6))]);
          l.push([fur, 2.6, sym2(poly2([[7, 76], [21, 68], [21, 89]]))]); l.push([fur, 3, ell2([0, 62], [23.5, 18.5])]); l.push([snow, 3.6, sym2(ell2([4.6, 54.6], [6.6, 5.2]))]); eyes(l, 10, 64, 3.6, INK, 1.4); l.push([snow, 4.5, sym2(at2(disc2(1.3), 11, 66))]); l.push(['#ff8fa3', 4.5, poly2([[-2.6, 59], [2.6, 59], [0, 56]])]); l.push([INK, 4.3, or2(sym2(rod2([13, 56], [24, 58], 0.65)), sym2(rod2([13, 53.4], [23.4, 51.6], 0.65)), sym2(rod2([0, 55.6], [3.4, 52.6], 0.7)))]);
          l.push([a, 4, or2(ell2([0, 76.5], [21, 4.6]), poly2([[-13, 77], [13, 77], [8, 88], [11, 98], [1, 95], [-6, 87]]))]); l.push([b, 4.6, or2(at2(star2(5, 4.4, 2), 1, 86), at2(box2(13.2, 1.5, 1), 0, 79.6))]);
        } else if (n === 11) {
          l.push([S, 1, or2(sym2(at2(box2(4, 8, 1), 8, 12)), sym2(rod2([18, 40], [27, 28], 3.4)))]); l.push([a, 2, or2(sym2(at2(box2(7.6, 4.4, 2.4), 9, 4.6)), at2(box2(18, 15.5, 4), 0, 31), at2(box2(4.6, 3.4, 1), 0, 47))]); l.push([S, 3, or2(at2(box2(12, 8.6, 2), 0, 31.6), sym2(at2(cut2(disc2(6), at2(box2(2.6, 5, 0.4), 1.4, -4)), 28.6, 23)))]); l.push([b, 4, at2(heart2(4.6), -5, 32)]); l.push([hex(C.sunny), 4, or2(at2(disc2(1.9), 5.4, 35.4), at2(box2(3.4, 1.2, 0.5), 5.4, 28.6))]);
          l.push([a, 3, at2(box2(23, 16.5, 6), 0, 65)]); l.push([INK, 3.6, at2(box2(18, 10.6, 4), 0, 66)]); l.push(['#7df0e0', 4.2, or2(sym2(ell2([8.4, 68], [3.6, 4.4])), rod2([-4.4, 60.4], [0, 58.8], 1), rod2([0, 58.8], [4.4, 60.4], 1))]); l.push([b, 2.6, or2(sym2(at2(box2(3, 6.4, 1.4), 25, 65)), rod2([0, 81], [0, 90], 1.7), at2(disc2(4.4), 0, 93))]);
        } else if (n === 12) {
          l.push([a, 2, smooth2([ell2([0, 32], [33, 34]), ell2([0, 9], [40, 9]), sym2(ell2([33, 6], [9, 6]))], 6)]); l.push(['#b9e08a', 3, or2(at2(ell2([0, 0], [4, 8]), -20, 48, -32), at2(disc2(2.4), -26, 36))]); eyes(l, 11, 38, 5, INK, 1.3); l.push([snow, 4.5, sym2(at2(disc2(1.9), 12.8, 41))]); smile(l, 25, 7); cheeks(l, 20, 28); l.push(['#ff8fa3', 4.4, below(ell2([0, 24.4], [4, 5]), 24.4)]);
          l.push([b, 4, or2(poly2([[-17, 63], [17, 63], [21, 84], [9.4, 74], [0, 90], [-9.4, 74], [-21, 84]]), sym2(at2(disc2(2.8), 21, 86)), at2(disc2(3), 0, 92))]); l.push([hex(C.red), 4.6, or2(at2(disc2(2.7), 0, 69), sym2(at2(disc2(2), 10, 68)))]); l.push([a, 2.4, or2(at2(disc2(4.4), 37, 22), at2(disc2(3), 40, 31))]);
        }
        return l;
      }
      var levels = {};
      function lifted(n, l) { // where two layers of about the same height overlap, the later one goes on top
        if (!levels[n]) {
          levels[n] = l.map(function (e) { return e[1]; });
          var inside = l.map(function (e) { var o = {}, x, y; for (y = 0; y < 106; y += 0.9) for (x = -48; x < 48; x += 0.9) if (e[2](x, y) < -0.25) o[Math.round(x * 10) + ',' + Math.round(y * 10)] = 1; return o; });
          for (var i = 1; i < l.length; i++) for (var j = 0; j < i; j++) if (l[i][0] !== l[j][0] && levels[n][i] > l[j][1] - 0.35 && levels[n][i] < levels[n][j] + 0.6 && Object.keys(inside[i]).some(function (k) { return inside[j][k]; })) levels[n][i] = levels[n][j] + 0.6;
        }
        return levels[n];
      }
      function smooth2(l, k) { return function (x, y) { var d = l[0](x, y); for (var i = 1; i < l.length; i++) d = smin(d, l[i](x, y), k); return d; }; }
      // The plate's outline, bottom edge on 0
      function plateShape(p, figF) {
        var W = p.width / 2, H = p.height, s = p.shape;
        if (s === 0) return at2(box2(W, H / 2, Math.min(5, W * 0.3)), 0, H / 2);
        if (s === 1) return function (x, y) { return Math.max(y > H - W ? Math.hypot(x, y - H + W) - W : Math.abs(x) - W, -y); };
        if (s === 2) { var q = [[-W, H], [-W, H * 0.42]], i; for (i = 1; i <= 6; i++) { var t = i / 7, a = 1 - t; q.push([-W * (a * a + 2 * a * t * 0.86) - 7 * t * t, H * 0.42 * a * a + 2 * a * t * H * 0.12]); } q = q.concat([[-7, 0]]); q = q.concat(q.slice().reverse().map(function (e) { return [-e[0], e[1]]; })); return poly2(q); }
        if (s === 3) return poly2([[-W * 0.52, 0], [W * 0.52, 0], [W, H * 0.5], [W * 0.52, H], [-W * 0.52, H], [-W, H * 0.5]]);
        if (s === 4) return ell2([0, H / 2], [W, H / 2]);
        return figF;
      }
      function sceneShape(n, W, H, seed) {
        if (n === 1) return function (x, y) { var a = Math.atan2(y - H * 0.42, x), r = Math.hypot(x, y - H * 0.42), w = TAU / 18, q = a - Math.round(a / w) * w; return (Math.abs(q) - w * 0.25) * Math.max(r, 2); };
        if (n === 2) { var R = rng(6), l = []; for (var i = 0; i < 26; i++) l.push(at2(star2(i % 3 ? 4 : 5, W * (0.06 + 0.07 * R()), W * 0.034), (R() * 2 - 1) * W, R() * H, R() * 70)); l.push(at2(SIGNS.Moon, W * 0.62, H * 0.84, 0, W * 0.2)); return or2.apply(null, l); }
        if (n === 3) return or2(poly2([[-W * 1.5, -9], [-W * 0.62, H * 0.62], [W * 0.1, -9]]), poly2([[-W * 0.7, -9], [W * 0.3, H * 0.84], [W * 1.5, -9]]), at2(disc2(W * 0.17), -W * 0.42, H * 0.86));
        if (n === 4) return or2(at2(box2(W * 0.2, H * 0.44, 0.1), -W * 0.7, H * 0.36), poly2([[-W * 0.96, H * 0.8], [-W * 0.44, H * 0.8], [-W * 0.7, H * 1.0]]), at2(box2(W * 0.2, H * 0.44, 0.1), W * 0.7, H * 0.36), poly2([[W * 0.96, H * 0.8], [W * 0.44, H * 0.8], [W * 0.7, H * 1.0]]), at2(box2(W * 0.7, H * 0.26, 0.1), 0, H * 0.3), function (x, y) { return Math.max(H * 0.54 - y, y - H * 0.61, Math.abs(x) - W * 0.6, Math.abs(((x / W * 5) % 1 + 1) % 1 - 0.5) * W / 5 - W * 0.055); });
        if (n === 5) return function (x, y) { var h = 8, w = 14, j = Math.floor(y / h), u = x / w + (j & 1) * 0.5, i = Math.floor(u); return 0.55 - Math.min((0.5 - Math.abs(u - i - 0.5)) * w, (0.5 - Math.abs(y / h - j - 0.5)) * h) + (hash2(i, j, 3) < 0.3 ? 3 : 0); };
        if (n === 6) { var t = []; [[-0.78, 0.74], [0.8, 0.82], [-0.36, 0.95], [0.36, 0.98], [0, 0.88]].forEach(function (q) { var x = q[0] * W, h = q[1] * H, w = W * 0.36; t.push(poly2([[x - w, h * 0.3], [x + w, h * 0.3], [x, h * 0.68]]), poly2([[x - w * 0.8, h * 0.52], [x + w * 0.8, h * 0.52], [x, h * 0.86]]), poly2([[x - w * 0.56, h * 0.72], [x + w * 0.56, h * 0.72], [x, h]]), at2(box2(w * 0.16, h * 0.2, 0.1), x, h * 0.15)); }); return or2.apply(null, t); }
        return function (x, y) { var h = H * (0.42 + 0.2 * Math.sin(x / W * 5 + 1) + 0.17 * Math.sin(x / W * 11)) + H * 0.16 * Math.abs(Math.sin(x / W * 7.5)); return (y - h) * 0.45; };
      }
      function buildStandee(p, draft) {
        var M = new Model(), T = p.thick, W = p.width, H = p.height, rel = p.relief, cell = draft ? 0.75 : clamp(H / 230, 0.3, 0.45), own = FIG_OWN[p.figure], a = tint(p.cMain, own[0]), b = tint(p.cTrim, own[1]), cut = p.shape === 5 && p.figure > 0, bt = p.baseT, sd = Math.max(2.4, bt - 1.6), tabH = Math.min(p.tabH, sd - 0.2), tabW = Math.min(p.tabW, W * 0.8);
        // place the drawing on the plate
        var wide = [40, 34, 36, 33, 44, 47, 34, 40, 46, 45, 38, 35, 45][p.figure], small = [0.84, 0.82, 0.74, 0.74, 0.7, 1][p.shape], k = p.figSize / 100 * (cut ? Math.min(H / 102, W / 2 / wide) : Math.min(H * [0.84, 0.8, 0.74, 0.8, 0.74, 1][p.shape] / 100, W / 2 * small / wide * (p.shape === 4 ? 0.95 : 1))) * 1.05;
        var foot = cut ? 1.5 : Math.max((H - 98 * k) * [0.4, 0.3, 0.62, 0.48, 0.46, 0][p.shape], p.border + 2.4), draw = p.figure ? drawing(p.figure, a, b) : [], high = lifted(p.figure, draw), L = draw.map(function (e, i) { return [e[0], e[1], at2(e[2], 0, foot, 0, k), high[i]]; });
        var all = L.length ? or2.apply(null, L.map(function (e) { return e[2]; })) : null, bound = W / 2 + 12, top = Math.max(H, foot + 106 * k) + 5;
        function flat(key, f, y0, y1, r, box) { // a flat piece of the plate, drawn on a grid first and then raised
          return shift(keep(['stand', key, p.shape, W, H, T, rel, p.border, p.figSize, p.figure, tabW, tabH, y0, y1, draft].join(), function () {
            var lo = [1e9, 1e9], hi = [-1e9, -1e9], x, y; // only the part of the box that is used
            for (y = box[0][1]; y <= box[1][1] + 1.5; y += 1.5) for (x = box[0][0]; x <= box[1][0] + 1.5; x += 1.5) if (f(x, y) < 1.6) { lo = [Math.min(lo[0], x), Math.min(lo[1], y)]; hi = [Math.max(hi[0], x), Math.max(hi[1], y)]; }
            if (lo[0] > hi[0]) return new Float32Array(0);
            lo = [lo[0] - 1.8, lo[1] - 1.8]; hi = [hi[0] + 1.8, hi[1] + 1.8];
            return raised(sampledBox(f, lo, hi, cell * 0.75), lo, hi, y0, y1, cell, 0, r);
          }), [0, bt + 0.05, -T / 2], 90, 0, 0);
        }
        var core = plateShape(p, cut ? above0(or2(grown(all, 2.2), ell2([0, 1], [tabW / 2 + 7, 6]))) : null) || plateShape(Object.assign({}, p, { shape: 0 })), deep = 0;
        while (deep < H * 0.5 && !(core(-tabW / 2, deep) < 0 && core(tabW / 2, deep) < 0)) deep += 0.5;
        var tab = at2(box2(tabW / 2, (tabH + deep + 2) / 2, 0.4), 0, (deep + 2 - tabH) / 2), full = function (x, y) { return Math.min(core(x, y), tab(x, y)); }, box = [[-bound, -tabH - 1.5], [bound, top]];
        M.add('plate', 'plate', tint(p.cPlate, own[2]), flat('plate', full, 0, T, 0.3, box));
        var behind = p.scene > 0 && sceneShape(p.scene, W / 2, H), ins = p.border > 0.1 && !cut ? 1.5 + p.border : 1.2;
        if (p.scene > 0 && !cut) M.add('scene', 'plate', tint(p.cScene, own[3]), flat('scene' + p.scene, function (x, y) { return Math.max(behind(x, y), core(x, y) + ins + 0.5); }, T - 0.4, T + rel * 0.45, 0.1, box));
        if (p.border > 0.1 && !cut) M.add('frame', 'plate', b, flat('frame', function (x, y) { var d = core(x, y) + 1.5; return Math.max(d, -d - p.border); }, T - 0.4, T + rel, 0.25, box));
        var by = {};
        L.forEach(function (e, i) { // one piece per colour
          var c = e[0], z = T + rel * (0.35 + 0.32 * e[3]);
          (by[c] || (by[c] = [])).push(flat('fig' + i, function (x, y) { return cut ? e[2](x, y) : Math.max(e[2](x, y), core(x, y) + 0.8); }, T - 0.4 - i * 0.011, z + i * 0.004, 0.14, [[-wide * k - 3, foot - 3], [wide * k + 3, foot + 106 * k]]));
        });
        Object.keys(by).forEach(function (c, i) { M.add('figure' + i, 'plate', c, by[c]); });
        // the base: two steps with a slot, scenery in front
        var Lb = tabW + 18, Wb = T + 24, kind = p.baseShape, n = 96, slotW = tabW + 2 * p.slotClr + 0.2, slotT = T + 2 * p.slotClr;
        function slot(y) { var o = []; for (var i = 0; i < n; i++) { var q = i / n * TAU, c = Math.cos(q), s = Math.sin(q), m = Math.max(Math.abs(c), Math.abs(s)); o.push([c / m * slotW / 2, y, -s / m * slotT / 2]); } return o; }
        function rim(y, t) { var o = []; for (var i = 0; i < n; i++) { var q = i / n * TAU, c = Math.cos(q), s = Math.sin(q), A = Lb / 2 - t, B = (kind === 0 ? Lb : kind === 2 ? Wb + 4 : Wb) / 2 - t, e = kind === 1 ? 5 : 2, r; if (kind === 3) { r = (Lb / 2 - t) * Math.cos(Math.PI / 6) / Math.cos(((q + Math.PI / 6 * 0 + TAU) % (Math.PI / 3)) - Math.PI / 6); o.push([r * c, y, -r * s]); } else { r = Math.pow(Math.pow(Math.abs(c / A), e) + Math.pow(Math.abs(s / B), e), -1 / e); o.push([r * c, y, -r * s]); } } return o; }
        var mid = Math.max(bt * 0.55, 2.6), step = Math.min(2.6, (Wb - T) / 5);
        M.add('base', 'base', tint(p.cBase, own[0]), keep(['foot', Lb, Wb, kind, bt, mid, slotW, slotT].join(), function () { return loft([rim(0, 0.35), rim(0.35, 0), rim(mid - 0.6, 0), rim(mid, 0.6), slot(mid), slot(bt - sd)]); }));
        M.add('baseTop', 'base', b, keep(['top', Lb, Wb, kind, bt, mid, slotW, slotT].join(), function () { return outward(loft([slot(mid - 0.4), rim(mid - 0.4, step), rim(bt - 0.5, step), rim(bt, step + 0.5), slot(bt)], true)); }));
        if (p.deco > 0) keepList(['deco', p.deco, Lb, Wb, kind, bt, T].join(), function () {
          var R = rng(p.deco * 7 + 2), l = {}, z = (slotT / 2 + (kind === 0 || kind === 3 ? Lb / 2 : Wb / 2) - step) / 2 + 0.3, s = clamp((((kind === 0 || kind === 3 ? Lb : Wb) - T) / 2 - step) / 9, 0.6, 1) * 1.25;
          [[-0.3, 1], [0.3, 1], [-0.25, -1], [0.27, -1]].forEach(function (q) { SCENERY[DECO[p.deco][1]](s, R).forEach(function (e) { var key = e[0] + '|' + e[1]; (l[key] || (l[key] = [])).push(shift(e[2], [q[0] * Lb * 0.86, bt - 0.05, q[1] * z], 0, 0, 0)); }); });
          return Object.keys(l).map(function (key) { return [key.split('|')[0], +key.split('|')[1], merge(l[key])]; });
        }).forEach(function (e, i, all) { var twin = all.slice(0, i).filter(function (f) { return f[0] === e[0]; }).length; M.add(e[0] + (twin ? twin + 1 : ''), 'base', hex(e[1]), e[2]); });
        var zc = H / 2, off = -(Lb + 8) / 2;
        M.L.print = { plate: [[off, T / 2, zc + bt], -90, 0, 0], base: [[W / 2 + 8 + Lb / 2 + off, 0, 0]] };
        M.L.figure = p.figure;
        return M;
      }
      function sampledBox(f, lo, hi, c) { // sampled() for any box
        var w = (hi[0] - lo[0]) / 2 + c * 2, h = (hi[1] - lo[1]) / 2 + c * 2, x = (hi[0] + lo[0]) / 2, y = (hi[1] + lo[1]) / 2, g = sampled(function (u, v) { return f(u + x, v + y); }, w, h, c);
        return function (u, v) { return g(u - x, v - y); };
      }
//#page
      // -----------------------------------------------------------------------
      // The page: tap and the hero speaks
      // -----------------------------------------------------------------------
      var LINES = [['Draw me!'], ['For honour!', 'I shall guard it!'], ['Abracadabra!', 'Fireball?'], ['You saw nothing.', 'Finders keepers!'], ['RAWR!', 'Hungry!'], ['Shiny things!', 'Rooaar!'], ['Rattle rattle!', 'No guts!'], ['Bullseye!', 'Shhh... tracks.'], ['Mine! Mine!', 'Hehehe!'], ['Boo!', 'Oooooh!'], ['Meowgic!', 'Purrfect!'], ['Beep boop!', '01001!'], ['Blub!', 'Bow, please.']];
      function speak(bone, api, view) { if (!Stage.lively()) return false; var l = LINES[view.L.figure]; Stage.play(pickOne(['hop', 'wobble', 'spin']), ['plate']); Stage.say(l[Math.floor(Math.random() * l.length)], 'plate'); Stage.burst(['star', 'heart'], 'plate', 6); Stage.knock([480, 620]); return true; }
      function look(label, v) { return { label: label, values: Object.assign({ shape: 1, width: 50, height: 80, thick: 3, border: 1.6, figure: 1, figSize: 100, relief: 1, scene: 0, tabW: 24, tabH: 6, baseShape: 0, baseT: 7.5, deco: 0, cMain: -1, cTrim: -1, cPlate: -1, cScene: -1, cBase: -1 }, v) }; }
      window.MM_GENERATOR = tabletopPage({
        build: buildStandee, code: 'MM-075', category: 'TABLETOP // STANDEES', title: 'Character Standee', fileName: 'Character_Standee', minFrame: 110, tilt: 14, view: [14, 10], table: 1.9, plate: true, openGroups: ['Figure', 'Plate'], hint: 'Tap the figure to hear from it', idle: ['wobble', 'hop'],
        partNames: (function () { var o = { plate: 'Plate', scene: 'Scenery', frame: 'Border', base: 'Base', baseTop: 'Base step', grass: 'Grass', bloom: 'Colour spots', bloom2: 'Colour spots 2', bloom3: 'Colour spots 3', stem: 'Stems', spots: 'Dots', rock: 'Rocks', crystal: 'Crystals', crystal2: 'Crystals 2', crystal3: 'Crystals 3', bone: 'Bones and candles', wood: 'Wood', gold: 'Gold' }; for (var i = 0; i < 12; i++) o['figure' + i] = 'Figure colour ' + (i + 1); return o; })(),
        parameters: [
          choice('Figure', 'figure', 'Relief figure', FIGS, 2), slider('Figure', 'figSize', 'Figure size', '%', 60, 110, 5, 100), slider('Figure', 'relief', 'Relief height', ' mm', 0.6, 2, 0.1, 1),
          choice('Plate', 'shape', 'Plate shape', PLATES, 1), choice('Plate', 'scene', 'Scenery behind', SCENES, 2, { showIf: function (p) { return p.shape < 5 || p.figure === 0; } }), slider('Plate', 'width', 'Width', ' mm', 30, 90, 1, 50), slider('Plate', 'height', 'Height', ' mm', 50, 130, 1, 80), slider('Plate', 'thick', 'Plate thickness', ' mm', 2, 5, 0.2, 3), slider('Plate', 'border', 'Border width (0 = none)', ' mm', 0, 4, 0.2, 1.6),
          choice('Stand', 'baseShape', 'Base shape', ['Round', 'Rounded rect', 'Oval', 'Hexagon']), choice('Stand', 'deco', 'Decoration', DECO.map(function (d) { return d[0]; }), 1), slider('Stand', 'tabW', 'Tab width', ' mm', 12, 40, 1, 24), slider('Stand', 'tabH', 'Tab length', ' mm', 4, 10, 0.5, 6), slider('Stand', 'baseT', 'Base thickness', ' mm', 5, 10, 0.5, 7.5), slider('Stand', 'slotClr', 'Slot clearance', ' mm', 0.1, 0.6, 0.05, 0.3)
        ],
        presets: [look('Blank frame for your art', { shape: 0, figure: 0, width: 55, height: 85, border: 2 }), look('Knight on an arch', { scene: 4 }), look('Monster token', { shape: 4, figure: 4, width: 62, height: 62, tabH: 5, scene: 7 })],
        looks: [
          look('Night wizard', { figure: 2, scene: 2, deco: 6 }), look('Royal knight', { figure: 1, shape: 2, width: 58, height: 84, scene: 4, deco: 1 }), look('Forest rogue', { figure: 3, shape: 3, width: 60, height: 82, scene: 6, deco: 3 }), look('Dragon', { figure: 5, shape: 5, width: 74, height: 84, deco: 4 }), look('One-eyed ogre', { figure: 4, scene: 7, shape: 0, width: 60, deco: 7 }), look('Skeleton king', { figure: 6, scene: 5, deco: 7 }),
          look('Elf archer', { figure: 7, scene: 6, shape: 1, width: 56, deco: 2 }), look('Goblin', { figure: 8, shape: 5, width: 70, height: 76, deco: 8 }), look('Lantern ghost', { figure: 9, shape: 4, width: 66, height: 78, scene: 2, deco: 6 }), look('Wizard cat', { figure: 10, shape: 1, scene: 1, deco: 2 }), look('Robot', { figure: 11, shape: 3, width: 60, height: 84, scene: 5, baseShape: 3 }), look('Slime king', { figure: 12, shape: 5, width: 62, height: 66, deco: 3 })
        ],
        cats: [
          { key: 'figure', label: 'Figures', items: FIGS, with: { shape: 5, width: 74, scene: 0 }, only: /^(plate|figure|frame)/, view: [0, 0] }, { key: 'shape', label: 'Plates', items: PLATES }, { key: 'scene', label: 'Scenery', items: SCENES, with: function (p) { return p.shape === 5 ? { shape: 0 } : {}; }, only: /^(plate|figure|frame|scene)/, view: [0, 0] },
          { key: 'deco', label: 'Base decoration', items: DECO.map(function (d) { return d[0]; }), only: /^(?!plate|figure|frame|scene)/, view: [14, 32] }, { key: 'baseShape', label: 'Bases', items: ['Round', 'Rounded rect', 'Oval', 'Hexagon'], only: /^(?!plate|figure|frame|scene)/, view: [14, 38] }
        ],
        paints: [['Outfit', 'cMain'], ['Trim and border', 'cTrim'], ['Plate', 'cPlate'], ['Scenery', 'cScene'], ['Base', 'cBase']],
        own: function (p, k) { var o = FIG_OWN[p.figure]; return { cMain: o[0], cTrim: o[1], cPlate: o[2], cScene: o[3], cBase: o[0] }[k]; },
        react: { figure: ['flip', /plate/, ['star', 'heart']], figSize: ['swell', /plate/], relief: ['swell', /plate/], shape: ['spin', /plate/, ['star']], scene: ['spin', /plate/, ['spark', 'star']], width: ['swell'], height: ['hop'], thick: ['swell'], border: ['swell', /plate/], baseShape: ['wobble', /base/, ['spark']], deco: ['hop', /base/, ['leaf', 'star']], tabW: ['swell'], tabH: ['hop', /plate/], baseT: ['swell', /base/], slotClr: ['wobble', /plate/] },
        tap: speak, surprise: function (v) { return { figure: 1 + Math.floor(Math.random() * 12), width: 60, figSize: 100 }; }
      });
