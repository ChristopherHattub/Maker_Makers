      // =======================================================================
      // Hex Terrain Tile (source: tools/tabletop-v2/hex-terrain-tile.js): map tiles with sixteen landscapes, trees, houses and a castle.
      // =======================================================================
      var LANDS = ['Grass', 'Flagstones', 'Water', 'Lava', 'Forest', 'Mountain', 'Desert', 'Snow', 'Village', 'Castle', 'Swamp', 'Volcano', 'Farm', 'Crystal cave', 'Island', 'Graveyard'];
      var LAND_NAMES = ['Grass tufts', 'Flagstones', 'Water ripples', 'Lava rock', 'Forest', 'Mountain', 'Desert', 'Snow field', 'Village', 'Castle', 'Swamp', 'Volcano', 'Farmland', 'Crystal cave', 'Island', 'Graveyard'];
      function buildTile(p, draft) {
        var M = new Model(), R = p.edge, turn = p.pointy ? Math.PI / 6 : 0, V = ngon(6, R, turn), lean = Math.min(p.bevel, p.thickness - 1.5), k = lean + p.rim + 0.03, O = outline(V, k + 0.8, draft ? 2 : clamp(R / 45, 0.6, 1)), ap = R * Math.cos(Math.PI / 6), nor = V.map(function (v, i) { var a = turn + (i + 0.5) * TAU / 6; return [Math.cos(a), Math.sin(a)]; });
        var inner = ap - k, field = { outline: O.inset(k), R: inner * 1.02, key: ['hex', R, p.pointy, lean, p.rim, draft].join(), inside: function (x, v) { var d = -1e9; for (var i = 0; i < 6; i++) d = Math.max(d, nor[i][0] * x + nor[i][1] * v); return inner - d; } };
        var deep = Math.min(p.magDepth, p.thickness - 2), r = p.magDia / 2, pocket = p.magnets === 2 ? { r: r, depth: deep } : p.magnets === 1 ? { r: r, depth: deep, at: V.map(function (v) { var q = (R - (r + 2.4) / Math.cos(Math.PI / 6)) / R; return [v[0] * q, v[1] * q]; }) } : null;
        M.add('base', 'tile', tint(p.cBase, C.walnut), keep(['plate', field.key, p.thickness, p.rimUp, p.magnets, p.magDia, p.magDepth].join(), function () { var l = [plateUnder(O, p.thickness, lean, p.rim, p.rimUp, pocket)]; if (pocket && pocket.at) l.push(wedgePockets(V, pocket)); return merge(l); }));
        addTerrain(M, { field: field, y: p.thickness, floor: Math.min(1, p.thickness * 0.3), ground: LANDS[p.surface], a: p.detailSize, h: p.detailHeight, seed: p.seed, colors: [p.cGround, p.cJoint, p.cMore], scenery: p.scenery === 0 ? null : undefined, count: p.count, size: p.scale / 100 * clamp(R / 30, 0.75, 1.5), keepOut: 0, sceneColor: p.cScene, draft: draft });
        M.L.step = Math.sqrt(3) * R + 0.6; M.L.turn = turn;
        return M;
      }
//#page
      // -----------------------------------------------------------------------
      // The page: tap and the map grows around the tile
      // -----------------------------------------------------------------------
      var map = { want: 0, t: -9, open: 0, key: '' };
      function growMap() { if (!Stage.lively()) return false; map.want = 1 - map.want; map.t = performance.now() / 1000; Stage.burst(['leaf', 'star'], 'tile', map.want ? 12 : 4); Stage.knock(map.want ? [420, 480, 540, 600, 660, 720] : [420, 340]); return true; }
      function mapPlay(B, t, dt, rig, M) { // six copies of the tile, only for show
        var G = Stage.props(), T = Stage.env().THREE, mine = Stage.env().modelGroup.children.filter(function (m) { return m.isMesh; }), key = mine.map(function (m) { return m.geometry.uuid; }).join(), k = map.want - map.open, busy = Math.abs(k) > 0.002;
        map.open = busy ? map.open + clamp(k, -dt * 1.1, dt * 0.8) : map.want;
        if (map.open < 0.002) { G.visible = false; return busy; }
        if (key !== map.key) { map.key = key; G.children.slice().forEach(function (g) { G.remove(g); }); for (var i = 0; i < 6; i++) { var g = new T.Group(); mine.forEach(function (m) { var c = new T.Mesh(m.geometry, m.material); g.add(c); }); G.add(g); } }
        G.children.forEach(function (g, i) {
          var a = rig.L.turn + (i + 0.5) * TAU / 6, u = clamp(map.open * 2.2 - i * 0.2, 0, 1), s = Math.max(Stage.back(u), 0.001);
          g.visible = u > 0.01; g.scale.setScalar(s); g.position.set(Math.cos(a) * rig.L.step, (1 - u) * rig.span * 0.5, -Math.sin(a) * rig.L.step); g.rotation.y = (i + 1) * TAU / 6;
          g.children.forEach(function (c, j) { if (mine[j]) c.material = mine[j].material; });
        });
        return busy;
      }
      function look(label, v) { return { label: label, values: Object.assign({ edge: 30, thickness: 6, pointy: 0, bevel: 1, rim: 1.5, rimUp: 0.6, surface: 0, detailSize: 5, detailHeight: 2, seed: 3, scenery: 1, count: 9, scale: 100, magnets: 0, cBase: -1, cGround: -1, cJoint: -1, cMore: -1, cScene: -1 }, v) }; }
      function lively(p) { return p.scenery > 0; }
      window.MM_GENERATOR = tabletopPage({
        build: buildTile, code: 'MM-070', category: 'TABLETOP // MAP TILES', title: 'Hex Terrain Tile', fileName: 'Hex_Terrain_Tile', minFrame: 78, tilt: 34, view: [16, 38], table: 1.9, openGroups: ['Tile', 'Surface'], hint: 'Tap the tile to grow the map', idle: ['hop'],
        partNames: { base: 'Tile', ground0: 'Ground', ground1: 'Ground, second color', ground2: 'Ground, third color', grass: 'Grass', grass2: 'Grass 2', leaves: 'Leaves', leaves2: 'Leaves 2', wood: 'Wood', wood2: 'Wood 2', rock: 'Stone', crystal: 'Crystals', crystal2: 'Crystals 2', crystal3: 'Crystals 3', stem: 'Stems', bloom: 'Color spots', bloom2: 'Color spots 2', bloom3: 'Color spots 3', bloom4: 'Color spots 4', spots: 'Dots', bone: 'Bones', wall: 'House walls', roof: 'Roofs', roof2: 'Roofs 2', roof3: 'Roofs 3', roof4: 'Roofs 4', water: 'Water' },
        parameters: [
          slider('Tile', 'edge', 'Edge length', ' mm', 20, 60, 1, 30), slider('Tile', 'thickness', 'Thickness', ' mm', 4, 14, 0.5, 6), choice('Tile', 'pointy', 'Orientation', ['Flat-top', 'Pointy-top']), slider('Tile', 'bevel', 'Edge bevel', ' mm', 0, 2.5, 0.1, 1), slider('Tile', 'rim', 'Rim width', ' mm', 0, 3.5, 0.1, 1.5), slider('Tile', 'rimUp', 'Rim raise', ' mm', 0, 2, 0.1, 0.6),
          choice('Surface', 'surface', 'Terrain', LAND_NAMES, 8), slider('Surface', 'detailSize', 'Detail size', ' mm', 3, 10, 0.5, 5, { showIf: function (p) { return [0, 1, 2, 3, 6, 7, 13, 15].indexOf(Math.round(p.surface)) >= 0; } }), slider('Surface', 'detailHeight', 'Detail height', ' mm', 0.8, 4, 0.1, 2, { showIf: function (p) { return p.surface !== 8 && p.surface !== 9; } }), slider('Surface', 'seed', 'Pattern seed', '', 1, 30, 1, 3),
          choice('Scenery', 'scenery', 'Trees, houses and rocks', ['Off', 'On'], 1), slider('Scenery', 'count', 'How much', '', 2, 24, 1, 9, { showIf: lively }), slider('Scenery', 'scale', 'Scenery size', '%', 60, 150, 5, 100, { showIf: lively }),
          choice('Magnets', 'magnets', 'Magnet pockets (underside)', ['None', 'Six corners', 'Center']), slider('Magnets', 'magDia', 'Magnet diameter', ' mm', 3, 10, 0.5, 5, { showIf: function (p) { return p.magnets > 0; } }), slider('Magnets', 'magDepth', 'Magnet depth', ' mm', 1, 4, 0.5, 2, { showIf: function (p) { return p.magnets > 0; } })
        ],
        presets: [look('Magnet tile', { surface: 1, detailSize: 6, detailHeight: 1.2, magnets: 1 }), look('Large castle tile', { surface: 9, edge: 50, thickness: 7 })],
        looks: [
          look('Village green', { surface: 8 }), look('Castle hill', { surface: 9 }), look('Deep forest', { surface: 4, seed: 6 }), look('Snowy peak', { surface: 5 }), look('Volcano', { surface: 11 }), look('Treasure island', { surface: 14 }), look('Harvest farm', { surface: 12, seed: 5 }), look('Open sea', { surface: 2, cBase: C.midnight }),
          look('Desert', { surface: 6, cBase: C.oak }), look('Frozen north', { surface: 7, cBase: C.sky }), look('Murky swamp', { surface: 10, seed: 8 }), look('Lava field', { surface: 3, cBase: C.wine }), look('Crystal cave', { surface: 13, cBase: C.onyx }), look('Old ruins', { surface: 1, detailHeight: 1.4 }), look('Graveyard', { surface: 15, count: 8 }), look('Grassy meadow', { surface: 0 })
        ],
        cats: [{ key: 'surface', label: 'Terrains', items: LAND_NAMES }, { key: 'pointy', label: 'Orientation', items: ['Flat-top', 'Pointy-top'], view: [0, 60] }],
        paints: [['Tile', 'cBase'], ['Ground', 'cGround'], ['Second color', 'cJoint'], ['Third color', 'cMore'], ['Leaves and roofs', 'cScene']],
        own: function (p, k) { var o = GROUNDS[LANDS[p.surface]].own; return { cBase: C.walnut, cGround: o[0], cJoint: o[1] === undefined ? o[0] : o[1], cMore: o[2] === undefined ? o[0] : o[2], cScene: C.forest }[k]; },
        react: { edge: ['swell'], thickness: ['hop'], pointy: ['spin'], bevel: ['wobble'], rim: ['swell'], rimUp: ['swell'], surface: ['drop', null, ['leaf', 'star']], detailSize: ['wobble'], detailHeight: ['swell'], seed: ['spin', null, ['spark']], scenery: ['hop', null, ['leaf']], count: ['hop', null, ['leaf']], scale: ['swell'], magnets: ['flip', null, ['spark']] },
        tap: growMap, tick: mapPlay, surprise: function () { return { scenery: 1, pointy: 0, seed: 1 + Math.floor(Math.random() * 30), cGround: -1, cJoint: -1, cMore: -1 }; }
      });
