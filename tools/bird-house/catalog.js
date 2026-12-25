      // =======================================================================
      // The parts box and the starter houses (source: tools/bird-house/catalog.js).
      // =======================================================================
      var COLORS = [['Snow', '#fbf7ee'], ['Cream', '#f3e3c3'], ['Sunny', '#ffd84d'], ['Pumpkin', '#f58a3c'], ['Barn red', '#d9483f'], ['Blossom', '#f59ab8'], ['Lilac', '#a884dd'], ['Sky', '#9fd6f2'],
        ['Royal blue', '#4f86d9'], ['Mint', '#9fdcc0'], ['Teal', '#3f9e8f'], ['Leaf', '#7cc05f'], ['Forest', '#3f8a4a'], ['Honey wood', '#c79a6b'], ['Walnut', '#7a5236'], ['Stone', '#c9c3b8'], ['Slate', '#8791a0'], ['Charcoal', '#3a3340']];
      var BLOCKS = {
        room: { name: 'Room', color: '#f3e3c3', skin: 'siding', tip: 'Rooms open into the rooms they touch' },
        tower: { name: 'Round tower', color: '#f3e3c3', skin: 'plain', tip: 'Stack towers as high as you like' },
        porch: { name: 'Porch', color: '#fbf7ee', skin: 'plain', tip: 'Open arches with a rim: an open feeding tray' },
        gazebo: { name: 'Gazebo', color: '#fbf7ee', skin: 'plain', tip: 'A round porch with six arches' },
        feeder: { name: 'Seed feeder', color: '#c79a6b', skin: 'plain', tip: 'A porch with a seed tube inside. Lift the roof to fill it' }
      };
      function addBlock(kind, x, z, o) {
        o = o || {};
        var d = BLOCKS[kind], b = { id: S.next++, kind: kind, x: x, z: z, skin: o.skin || d.skin, color: o.color || d.color, color2: o.color2 || null };
        S.blocks.push(b);
        return b;
      }
      function addRoof(style, x, z, o) {
        o = o || {};
        var r = { id: S.next++, style: style, x: x, z: z, color: o.color || ROOFS[style].color, color2: o.color2 || null, trim: o.trim || null, ends: o.ends || null, cover: o.cover || null, turn: o.turn ? 1 : 0, one: o.one ? 1 : 0 };
        S.roofs.push(r);
        return r;
      }
      function addBit(type, at, o) { // at: { at: 'wall', on, side, u, v } | { at: 'roof', on, x, z } | { at: 'ground', x, z }
        o = o || {};
        var b = { id: S.next++, type: type, size: o.size || 100, color: o.color || null, turn: o.turn || 0, at: at.at, on: at.on || 0, side: at.side || 0, u: at.u || 0, v: at.v || 0, x: at.x || 0, z: at.z || 0 };
        if (o.tints) b.tints = o.tints;
        S.bits.push(b);
        return b;
      }
      function onWall(b, side, u, v) { return { at: 'wall', on: b.id, side: side, u: u, v: v }; }
      function onRoof(r, x, z) { return { at: 'roof', on: r.id, x: x, z: z }; }
      function onGround(x, z) { return { at: 'ground', x: x, z: z }; }
      function clearAll() { S.blocks = []; S.roofs = []; S.bits = []; S.bare = {}; S.next = 1; }

      var STARTERS = [
        { name: 'Cozy cottage', base: 1, make: function () {
          var o = { skin: 'siding', color: '#f3e3c3' }, a = addBlock('room', 1, 1, o), b = addBlock('room', 2, 1, o), r = addRoof('gable', 1, 1, { color: '#d9483f' });
          addBit('hole_round', onWall(a, 0, 0, 0.44), { color: '#fbf7ee' });
          addBit('win_flower', onWall(b, 0, 0, 0.56)); addBit('win_shutter', onWall(b, 1, 0, 0.5), { color: '#4f86d9' }); addBit('ivy', onWall(a, 3, 0.1, 0.42));
          addBit('heart', onWall(r, 3, 0, 0.26)); addBit('heart', onWall(r, 1, 0, 0.26)); addBit('door_cottage', onWall(a, 2, 0, 0.32));
          addBit('chimney', onRoof(r, 1.05, -0.18)); addBit('bluebird', onRoof(r, 0.1, 0));
          addBit('fence', onGround(-0.93, 0.86)); addBit('fence', onGround(0.96, 0.86)); addBit('stones', onGround(-0.5, 0.78)); addBit('tulips', onGround(0.32, 0.72)); addBit('bush', onGround(1.27, 0.32), { turn: 90 }); addBit('mailbox', onGround(-0.1, 0.9), { turn: 0, size: 90 }); addBit('toadstools', onGround(-1.28, 0.1), { size: 90 });
        } },
        { name: 'Nest box', base: 0, make: function () {
          var o = { skin: 'boards', color: '#c79a6b', color2: '#7a5236' }, a = addBlock('room', 1, 1, o), b = addBlock('room', 1, 1, o), r = addRoof('gable', 1, 1, { color: '#7a5236', cover: 'plank', trim: '#c79a6b' });
          addBit('hole_round', onWall(b, 0, 0, 0.4), { size: 100, color: '#7a5236' }); addBit('hole_vent', onWall(b, 1, 0, 0.72), { size: 90 }); addBit('hole_vent', onWall(b, 3, 0, 0.72), { size: 90 }); addBit('hole_nail', onWall(b, 2, 0, 0.62));
          addBit('daisy', onWall(a, 0, -0.18, 0.45), { size: 80 }); addBit('butterfly', onWall(a, 0, 0.2, 0.62), { size: 80 }); addBit('hang_ring', onRoof(r, 0, 0));
        } },
        { name: 'Castle', base: 1, make: function () {
          var st = { skin: 'stone', color: '#a8a399' }, tw = { skin: 'stone', color: '#a8a399' }, a = addBlock('room', 1, 1, st), b = addBlock('room', 2, 1, st), l = addBlock('tower', 0, 1, tw), l2 = addBlock('tower', 0, 1, tw), q = addBlock('tower', 3, 1, tw), q2 = addBlock('tower', 3, 1, tw);
          var c = addRoof('castle', 1, 1), r1 = addRoof('witch', 0, 1, { color: '#4f86d9' }), r2 = addRoof('witch', 3, 1, { color: '#4f86d9' });
          addBit('hole_arch', onWall(a, 0, 0.5, 0.42), { size: 110, color: '#7a5236' }); addBit('win_chapel', onWall(l2, 0, 0, 0.5)); addBit('win_chapel', onWall(q2, 0, 0, 0.5)); addBit('hole_arch', onWall(l, 0, 0, 0.42), { size: 85, color: '#fbf7ee' }); addBit('hole_arch', onWall(q, 0, 0, 0.42), { size: 85, color: '#fbf7ee' });
          addBit('flag', onRoof(r1, 0, 0), { size: 85 }); addBit('flag', onRoof(r2, 0, 0), { size: 85 }); addBit('owl', onRoof(c, 0.25, 0.1)); addBit('crown', onRoof(c, 0.9, 0.05)); addBit('ivy', onWall(b, 2, 0, 0.42));
          addBit('lamppost', onGround(-0.62, 0.72), { size: 80 }); addBit('lamppost', onGround(0.62, 0.72), { size: 80 }); addBit('stones', onGround(0, 0.76)); addBit('bush', onGround(-1.3, 0.72)); addBit('bush', onGround(1.3, 0.72));
        } },
        { name: 'Fairy toadstool', base: 1, make: function () {
          var o = { skin: 'plain', color: '#fbf7ee' }, a = addBlock('tower', 1, 1, o), b = addBlock('tower', 2, 1, { skin: 'plain', color: '#f3e3c3' }), b2 = addBlock('tower', 1, 1, o), r = addRoof('toadstool', 1, 1), r2 = addRoof('toadstool', 2, 1, { color: '#f58a3c' });
          addBit('door_hobbit', onWall(a, 0, -0.12, 0.34), { color: '#7cc05f' }); addBit('hole_round', onWall(b2, 0, 0.05, 0.42), { size: 92, color: '#c79a6b' }); addBit('hole_heart', onWall(b, 0, 0.12, 0.42), { size: 82, color: '#f59ab8' });
          addBit('ladybug', onRoof(r2, 0.2, 0.2), { size: 80 }); addBit('shelf_mushroom', onWall(a, 0, -0.95, 0.5)); addBit('roses', onWall(b2, 0, -0.7, 0.4)); addBit('canary', onRoof(r, 0, 0));
          addBit('gnome', onGround(-0.02, 0.8)); addBit('toadstools', onGround(-0.98, 0.62)); addBit('tulips', onGround(1.05, 0.55)); addBit('pond', onGround(0.62, 0.92));
        } },
        { name: 'Red barn', base: 1, make: function () {
          var o = { skin: 'boards', color: '#d9483f' }, a = addBlock('room', 1, 1, o), b = addBlock('room', 2, 1, o), c = addBlock('room', 1, 0, o), d = addBlock('room', 2, 0, o), s = addBlock('tower', 0, 0, { color: '#c9c3b8', skin: 'brick', color2: '#d9d4ca' }), s2 = addBlock('tower', 0, 0, { color: '#c9c3b8', skin: 'brick', color2: '#d9d4ca' });
          var r = addRoof('barn', 1, 1, { color: '#7a5236' }), r2 = addRoof('dome', 0, 0, { color: '#8791a0' });
          addBit('door_barn', onWall(a, 0, 0.5, 0.34), { size: 135 }); addBit('hole_round', onWall(b, 1, 0, 0.45)); addBit('hole_round', onWall(d, 1, 0, 0.45)); addBit('win_cottage', onWall(a, 3, 0, 0.5)); addBit('hole_arch', onWall(s2, 0, 0, 0.42), { size: 90 }); addBit('ladder', onWall(s, 0, 0.1, 0.45));
          addBit('vane', onRoof(r, 0.5, -0.5)); addBit('cat', onRoof(r2, 0, 0), { size: 70 }); addBit('sign_seeds', onWall(r, 0, 0, 0.42), { size: 130 }); addBit('sunflower', onGround(1.24, 0.72)); addBit('pumpkin', onGround(0.9, 0.78)); addBit('logs', onGround(-0.92, 0.78)); addBit('fence', onGround(1.28, -0.2), { turn: 90 });
        } },
        { name: 'Bird hotel', base: 1, inside: 1, make: function () {
          var lv, x, w = [], cols = ['#f3e3c3', '#f3e3c3', '#f3e3c3'];
          for (lv = 0; lv < 3; lv++) for (x = 0; x < 3; x++) w.push(addBlock('room', x, 1, { skin: lv ? 'brick' : 'stone', color: cols[lv] }));
          var r = addRoof('hip', 1, 1, { color: '#8791a0', cover: 'slate' });
          w.forEach(function (b, i) { if (i === 1) return; addBit(['hole_round', 'hole_arch', 'hole_round'][Math.floor(i / 3)], onWall(b, 0, 0, 0.45), { size: 88 }); });
          addBit('door_cottage', onWall(w[1], 0, 0, 0.34)); addBit('awning', onWall(w[4], 0, 0, 0.16), { size: 110 }); addBit('win_flower', onWall(w[2], 1, 0, 0.55)); addBit('win_shutter', onWall(w[5], 1, 0, 0.5)); addBit('win_shutter', onWall(w[8], 1, 0, 0.5)); addBit('win_shutter', onWall(w[3], 3, 0, 0.5)); addBit('win_shutter', onWall(w[6], 3, 0, 0.5));
          addBit('cupola', onRoof(r, 0, 0)); addBit('tree', onGround(-1.55, 0.86), { size: 85 }); addBit('stones', onGround(-0.5, 0.8)); addBit('birdbath', onGround(0.52, 0.9), { size: 90 }); addBit('bush', onGround(0.02, 0.76), { size: 80 }); addBit('bush', onGround(-1.02, 0.76), { size: 80 });
        } },
        { name: 'Seed feeder', base: 1, make: function () {
          var a = addBlock('feeder', 1, 1, { color: '#c79a6b' }), b = addBlock('gazebo', 2, 1, { color: '#fbf7ee' }), r = addRoof('hip', 1, 1, { color: '#3f9e8f' }), r2 = addRoof('witch', 2, 1, { color: '#f59ab8' });
          addBit('robin', onRoof(r2, 0.1, 0.28), { size: 80 }); addBit('acorn', onRoof(r, 0, 0)); addBit('finial_ball', onRoof(r2, 0, 0), { size: 70 }); addBit('sunflower', onGround(-1.22, 0.3)); addBit('sunflower', onGround(-1.22, -0.1), { size: 85 }); addBit('birdbath', onGround(0, 0.9)); addBit('tulips', onGround(0.7, 0.82)); addBit('toadstools', onGround(-0.7, 0.82));
        } },
        { name: 'Pagoda', base: 1, make: function () {
          var o = { skin: 'timber', color: '#fbf7ee', color2: '#d9483f' }, a = [addBlock('room', 1, 1, o), addBlock('room', 2, 1, o), addBlock('room', 1, 0, o), addBlock('room', 2, 0, o)], r = addRoof('pagoda', 1, 1, { color: '#3f9e8f', trim: '#e9b13b' });
          addBit('hole_round', onWall(a[0], 0, 0.5, 0.45), { size: 115, color: '#e9b13b' }); addBit('lantern', onWall(a[0], 0, -0.22, 0.6)); addBit('lantern', onWall(a[1], 0, 0.22, 0.6)); addBit('hole_round', onWall(a[1], 1, 0.5, 0.45), { size: 100, color: '#e9b13b' }); addBit('finial_ball', onRoof(r, 0.5, -0.5), { size: 130 });
          addBit('pond', onGround(-1.1, 0.76)); addBit('pine', onGround(1.3, 0.7)); addBit('stones', onGround(0, 0.8)); addBit('pine', onGround(-1.3, -0.4), { size: 80 });
        } },
        { name: 'Lighthouse', base: 1, make: function () {
          var c = ['#fbf7ee', '#d9483f', '#fbf7ee'], t = c.map(function (q) { return addBlock('tower', 1, 1, { color: q }); }), g = addBlock('gazebo', 1, 1, { color: '#fbf7ee' }), h = addBlock('room', 2, 1, { skin: 'stone', color: '#c9c3b8' }), r = addRoof('dome', 1, 1, { color: '#d9483f' }), r2 = addRoof('steep', 2, 1, { color: '#4f86d9' });
          addBit('hole_round', onWall(t[2], 0, 0, 0.44), { size: 95 }); addBit('win_round', onWall(t[1], 0, 0, 0.5)); addBit('door_cottage', onWall(t[0], 0, 0, 0.34), { color: '#4f86d9' }); addBit('hole_round', onWall(h, 0, 0, 0.44), { size: 100 }); addBit('win_round', onWall(h, 1, 0, 0.5)); addBit('balcony_long', onWall(g, 0, 0, 0), { color: '#fbf7ee', tints: [null, '#d9483f'] }); addBit('finial_ball', onRoof(r, 0, 0)); addBit('sign_home', onWall(h, 1, 0, 0.12), { size: 90 });
          addBit('cat', onGround(0.24, 0.82)); addBit('lamppost', onGround(-1.08, 0.6)); addBit('stones', onGround(-0.5, 0.8)); addBit('logs', onGround(1.24, -0.1), { turn: 90 });
        } },
        { name: 'Hobbit hole', base: 1, make: function () {
          var o = { skin: 'timber', color: '#f3e3c3', color2: '#7a5236' }, a = addBlock('room', 1, 1, o), b = addBlock('room', 2, 1, o), c = addBlock('room', 2, 1, o), r = addRoof('hobbit', 1, 1, { color: '#7cc05f' }), r2 = addRoof('hobbit', 2, 1, { color: '#7cc05f' });
          addBit('door_hobbit', onWall(a, 0, 0, 0.34), { size: 110 }); addBit('hole_round', onWall(c, 0, 0, 0.44), { size: 100, color: '#c79a6b' }); addBit('win_flower', onWall(b, 0, 0, 0.55)); addBit('hole_round', onWall(a, 3, 0, 0.44), { size: 95, color: '#c79a6b' }); addBit('chimney', onRoof(r2, 0.24, 0.1)); addBit('daisy', onRoof(r, -0.2, 0.2), { size: 80 }); addBit('perch_twig', onWall(c, 0, 0.32, 0.25));
          addBit('gnome', onGround(-0.02, 0.76)); addBit('fence', onGround(-1.22, 0.3), { turn: 90 }); addBit('pumpkin', onGround(0.9, 0.76)); addBit('tulips', onGround(0.42, 0.78)); addBit('stones', onGround(-0.5, 0.78));
        } },
        { name: 'Tall street', base: 1, inside: 1, make: function () {
          var c = [['#9fd6f2', '#4f86d9'], ['#ffd84d', '#d9483f'], ['#f59ab8', '#a884dd'], ['#9fdcc0', '#3f8a4a']], h = [2, 3, 2, 3], k = ['siding', 'scales', 'boards', 'siding'], d = ['hole_arch', 'hole_round', 'hole_heart', 'hole_diamond'], x, i, b, first;
          for (x = 0; x < 4; x++) { for (i = 0; i < h[x]; i++) { b = addBlock('room', x, 1, { skin: k[x], color: c[x][0], color2: k[x] === 'scales' ? c[x][0] : null }); if (!i) first = b; if (i) addBit(i === h[x] - 1 ? d[x] : 'win_shutter', onWall(b, 0, 0, i === h[x] - 1 ? 0.44 : 0.5), { size: i === h[x] - 1 ? 88 : 100, color: i === h[x] - 1 ? null : c[x][1] }); } addBit('door_cottage', onWall(first, 0, 0, 0.34), { color: c[x][1] }); addRoof('steep', x, 1, { color: c[x][1], one: 1 }); }
          addBit('lamppost', onGround(-1, 0.78)); addBit('lamppost', onGround(1, 0.78)); addBit('stones', onGround(-1.5, 0.78)); addBit('stones', onGround(-0.5, 0.78)); addBit('stones', onGround(0.5, 0.78)); addBit('stones', onGround(1.5, 0.78)); addBit('mailbox', onGround(0.02, 0.76), { size: 85 });
        } },
        { name: 'Empty garden', base: 1, make: function () {} }
      ];
