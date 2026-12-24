      // =======================================================================
      // Miniature Base (source: tools/tabletop-v2/miniature-base.js): stands for game figures with thirteen grounds and small scenery.
      // =======================================================================
      var SURFACES = ['Smooth', 'Cobblestone', 'Rubble', 'Hex pavers', 'Wooden planks', 'Grass', 'Lava', 'Crystal cave', 'Graveyard', 'Sci-fi deck', 'Snow', 'Desert', 'Swamp'];
      var EXTRAS = [['None'], ['By the ground'], ['Grass tufts', 'tuft'], ['Flowers', 'flower'], ['Mushrooms', 'mushroom'], ['Rocks', 'rock'], ['Crystals', 'crystal'], ['Skulls', 'bone'], ['Gravestones', 'grave'], ['Treasure', 'chest'], ['Candles', 'candle'], ['Stuck swords', 'sword'], ['Pine trees', 'pine'], ['Cactus', 'cactus']];
      function buildBase(p, draft) {
        var M = new Model(), s = p.size, a = s / 2, b = p.shape === 2 ? s * p.ovalRatio / 2 : s / 2, step = draft ? 1.6 : 0.55, O = p.shape === 1 ? outline(rect(s, s), Math.min(p.bevel, s * 0.08) + p.rim + 0.8, step) : oval(b, a, step), lean = Math.min(p.bevel, s * 0.08), rim = p.rim;
        if (p.shape === 2) a = [b, b = a][0]; // long side along x
        var A = p.shape === 2 ? a : s / 2, B = p.shape === 2 ? b : s / 2, F = O.inset(lean + rim + 0.03), k = lean + rim + 0.03;
        var field = { outline: F, R: Math.hypot(p.shape === 1 ? A * 1.35 : A, 0) - k, key: [p.shape, s, p.ovalRatio, lean, rim, step].join(), inside: p.shape === 1 ? function (x, v) { return A - k - Math.max(Math.abs(x), Math.abs(v)); } : function (x, v) { var n = Math.hypot(x / (A - k), v / (B - k)); return (1 - n) * Math.min(A, B) * 0.98; } };
        M.add('base', 'tile', tint(p.cBase, C.onyx), keep(['plate', field.key, p.height, p.rimHeight, p.magnet, p.magDia, p.magDepth].join(), function () { return plateUnder(O, p.height, lean, rim, p.rimHeight, p.magnet === 1 ? { r: Math.min(p.magDia / 2, B - 2.5), depth: Math.min(p.magDepth, p.height - 0.8) } : null); }));
        addTerrain(M, { field: field, y: p.height, floor: Math.min(0.9, p.height * 0.4), ground: SURFACES[p.surface], a: p.stoneSize, h: p.stoneHeight, seed: p.seed, colors: [p.cGround, p.cJoint, p.cMore], scenery: p.extras === 0 ? null : p.extras === 1 ? undefined : [EXTRAS[p.extras][1]], count: p.count, size: p.extraSize / 100 * clamp(Math.min(A, B) / 18, 0.6, 1.3), keepOut: Math.min(A, B) * p.keep / 100, sceneColor: p.cScene, draft: draft });
        M.L.top = p.height; M.L.fig = Math.min(A, B);
        return M;
      }
//#page
      // -----------------------------------------------------------------------
      // The page: tap and a figure hops on
      // -----------------------------------------------------------------------
      var fig = null, stand = { want: 0, t: -9 };
      function hopOn() { if (!Stage.lively()) return false; stand.want = 1 - stand.want; stand.t = performance.now() / 1000; Stage.knock(stand.want ? [520, 660, 420] : [420, 300]); return true; }
      function figure2(B, t, dt, rig, M) {
        var G = Stage.props(), T = Stage.env().THREE;
        if (!fig) {
          fig = new T.Group(); G.add(fig);
          var m = function (g, c, y) { var o = new T.Mesh(g, new T.MeshStandardMaterial({ color: c, roughness: 0.5 })); o.position.y = y; fig.add(o); return o; }, L = function (l) { return new T.LatheGeometry(l.map(function (q) { return new T.Vector2(q[0], q[1]); }), 40); };
          m(L([[0, 0], [5.4, 0], [5.6, 1.4], [3.6, 7], [2.7, 13], [2.6, 14.5]]), '#3866d0', 0); m(new T.SphereGeometry(3.9, 28, 20), '#f3c9a5', 17); m(L([[6.4, 18.4], [6.2, 19], [3.2, 20.2], [1.6, 25], [0, 28]]), '#8a5be0', 0); m(new T.TorusGeometry(3.4, 0.7, 10, 32), '#f0b93a', 20).rotation.x = Math.PI / 2;
          [-1.4, 1.4].forEach(function (x) { m(new T.SphereGeometry(0.6, 12, 10), '#2b2431', 17.2).position.set(x, 17.2, 3.6); });
        }
        var u = clamp((t - stand.t) / 0.9, 0, 1), k = rig.L.fig / 21, y = stand.want ? Stage.bounce(u) * rig.span * 1.4 : Stage.ease(u) * rig.span * 1.6;
        fig.visible = stand.want === 1 || u < 1; fig.scale.setScalar(k * (stand.want || u < 1 ? 1 : 0.01)); fig.position.set(0, rig.L.top + rig.off[1] + 1 + y, 0); fig.rotation.y = stand.want ? (1 - u) * 5 : u * 5;
        if (u >= 1 && stand.want === 1 && stand.t > 0) { stand.t = -Math.abs(stand.t) - 9; Stage.play('swell', ['tile']); Stage.burst(['star', 'spark'], 'tile', 9); }
        return u < 1;
      }
      function look(label, v) { return { label: label, values: Object.assign({ shape: 0, size: 32, ovalRatio: 1.7, height: 3.5, bevel: 1.2, surface: 1, stoneSize: 5, stoneHeight: 1.2, seed: 4, rim: 1.2, rimHeight: 0.6, extras: 1, count: 4, extraSize: 100, keep: 40, magnet: 0, cBase: -1, cGround: -1, cJoint: -1, cMore: -1, cScene: -1 }, v) }; }
      window.MM_GENERATOR = tabletopPage({
        build: buildBase, code: 'MM-069', category: 'TABLETOP // MINIATURES', title: 'Miniature Base', fileName: 'Miniature_Base', minFrame: 52, tilt: 38, view: [18, 42], table: 1.7, openGroups: ['Shape', 'Surface'], hint: 'Tap the base and a figure hops on', idle: ['hop', 'wobble'],
        partNames: { base: 'Base', ground0: 'Ground', ground1: 'Ground, second colour', ground2: 'Ground, third colour', grass: 'Grass', leaves: 'Leaves', wood: 'Wood', rock: 'Rocks', crystal: 'Crystals', stem: 'Stems', bloom: 'Colour spots', bloom2: 'Colour spots 2', bloom3: 'Colour spots 3', spots: 'Dots', bone: 'Bones and candles', gold: 'Gold', steel: 'Steel', grass2: 'Grass 2', crystal2: 'Crystals 2', crystal3: 'Crystals 3', leaves2: 'Leaves 2', wood2: 'Wood 2' },
        parameters: [
          choice('Shape', 'shape', 'Base shape', ['Round', 'Square', 'Oval']), slider('Shape', 'size', 'Width / diameter', ' mm', 20, 100, 0.5, 32), slider('Shape', 'ovalRatio', 'Oval length (x width)', 'x', 1.2, 2.8, 0.05, 1.7, { showIf: function (p) { return p.shape === 2; } }), slider('Shape', 'height', 'Base thickness', ' mm', 2, 8, 0.5, 3.5), slider('Shape', 'bevel', 'Edge bevel', ' mm', 0, 2.5, 0.1, 1.2),
          choice('Surface', 'surface', 'Ground', SURFACES, 5), slider('Surface', 'stoneSize', 'Stone size', ' mm', 3, 10, 0.5, 5), slider('Surface', 'stoneHeight', 'Stone height', ' mm', 0.5, 3, 0.1, 1.2), slider('Surface', 'seed', 'Pattern seed', '', 1, 30, 1, 4),
          choice('Scenery', 'extras', 'Scenery', EXTRAS.map(function (e) { return e[0]; }), 1), slider('Scenery', 'count', 'How much', '', 1, 12, 1, 4, { showIf: function (p) { return p.extras > 0; } }), slider('Scenery', 'extraSize', 'Scenery size', '%', 60, 160, 5, 100, { showIf: function (p) { return p.extras > 0; } }), slider('Scenery', 'keep', 'Free space in the middle', '%', 0, 70, 5, 40, { showIf: function (p) { return p.extras > 0; } }),
          slider('Rim', 'rim', 'Rim width', ' mm', 0, 3, 0.1, 1.2), slider('Rim', 'rimHeight', 'Rim raise', ' mm', 0, 2.5, 0.1, 0.6), choice('Magnet', 'magnet', 'Magnet pocket (underside)', ['None', 'Magnet']), slider('Magnet', 'magDia', 'Magnet diameter', ' mm', 3, 12, 0.5, 6, { showIf: function (p) { return p.magnet > 0; } }), slider('Magnet', 'magDepth', 'Magnet depth', ' mm', 1, 4, 0.5, 2, { showIf: function (p) { return p.magnet > 0; } })
        ],
        presets: [look('25 mm round, smooth', { size: 25, surface: 0, height: 3, extras: 0 }), look('40 mm rubble', { size: 40, surface: 2, stoneSize: 6, stoneHeight: 1.6, seed: 9 }), look('50 mm hex pavers', { size: 50, surface: 3, height: 4, stoneSize: 6 }), look('25x70 oval cavalry', { shape: 2, size: 25, ovalRatio: 2.8, surface: 2, height: 3 }), look('40 mm square, magnet', { shape: 1, size: 40, height: 4, stoneSize: 6, magnet: 1 })],
        looks: [
          look('Meadow', { surface: 5, size: 40, seed: 7, count: 5 }), look('Old town', { surface: 1, extras: 5, count: 2 }), look('Lava lord', { surface: 6, size: 40, cBase: C.wine }), look('Crystal cavern', { surface: 7, size: 40, count: 5 }), look('Haunted grave', { surface: 8, size: 40, count: 3, seed: 3 }), look('Space marine', { surface: 9, size: 40, stoneSize: 4 }),
          look('Winter pine', { surface: 10, size: 50, count: 3 }), look('Desert bones', { surface: 11, size: 50, count: 3 }), look('Bog witch', { surface: 12, size: 40, count: 5, seed: 9 }), look('Pirate deck', { surface: 4, size: 40, extras: 9, count: 1 }), look('Fairy ring', { surface: 5, extras: 4, size: 40, count: 9, extraSize: 80 }), look('Fallen heroes', { surface: 8, extras: 11, size: 50, count: 4 }),
          look('Ritual circle', { surface: 3, extras: 10, size: 40, count: 6, extraSize: 80, cGround: C.wine }), look('Dragon mount', { shape: 2, size: 50, ovalRatio: 1.6, surface: 2, extras: 7, count: 4 })
        ],
        cats: [{ key: 'surface', label: 'Grounds', items: SURFACES, with: { extras: 1 } }, { key: 'extras', label: 'Scenery', items: EXTRAS.map(function (e) { return e[0]; }), view: [18, 32], with: { size: 32 } }, { key: 'shape', label: 'Shapes', items: ['Round', 'Square', 'Oval'] }],
        paints: [['Base', 'cBase'], ['Ground', 'cGround'], ['Second colour', 'cJoint'], ['Third colour', 'cMore'], ['Scenery', 'cScene']],
        own: function (p, k) { var o = GROUNDS[SURFACES[p.surface]].own; return { cBase: C.onyx, cGround: o[0], cJoint: o[1] === undefined ? o[0] : o[1], cMore: o[2] === undefined ? o[0] : o[2], cScene: C.forest }[k]; },
        react: { shape: ['spin', null, ['spark']], size: ['swell'], ovalRatio: ['swell'], height: ['hop'], bevel: ['wobble'], surface: ['drop', null, ['leaf', 'star']], stoneSize: ['wobble'], stoneHeight: ['swell'], seed: ['spin', null, ['spark']], extras: ['hop', null, ['leaf', 'star']], count: ['hop'], extraSize: ['swell'], keep: ['wobble'], rim: ['swell'], rimHeight: ['swell'], magnet: ['flip', null, ['spark']] },
        tap: hopOn, tick: figure2, surprise: function () { return { shape: Math.random() < 0.7 ? 0 : 1, size: 40, seed: 1 + Math.floor(Math.random() * 30), extras: Math.random() < 0.6 ? 1 : 2 + Math.floor(Math.random() * 12) }; }
      });
