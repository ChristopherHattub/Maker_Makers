      // =======================================================================
      // Dice Vault (source: tools/tabletop-v2/dice-vault.js): a themed box with dice pockets and a drop-in lid.
      // =======================================================================
      var BAYS = ['Open bay', 'Round pockets', 'Hex pockets', 'Square pockets', 'Flower pockets', 'Star pockets'];
      function buildVault(p, draft) {
        var M = new Model(), t = p.wall, pd = p.dieSize + 1.2, pitch = pd + 2.4, hexed = p.layout === 2, cols = Math.round(p.cols), rows = Math.round(p.rows), zs = hexed ? pitch * 0.866 : pitch;
        var w = p.layout ? (cols - 1) * pitch + (hexed ? pitch / 2 : 0) + pd + 2 * t + 2 : cols * (p.dieSize + 3) + 2 * t, d = p.layout ? (rows - 1) * zs + pd + 2 * t + 2 : rows * (p.dieSize + 3) + 2 * t;
        w = Math.max(w, 30); d = Math.max(d, 30);
        var own = BOX_OWN[p.theme], floor = 2.4, lidT = 3, H = floor + p.depth + lidT, small = Math.min(w, d);
        var B = addCase(M, { w: w, d: d, h: H, t: t, r: Math.min(p.corner, small / 2 - 1), floor: floor, lidT: lidT, gap: p.fit, theme: p.theme, comb: p.lidStyle === 1, lidSign: p.emblem, room: Math.min(small / 2 - t - 5.5, 26), frontSign: p.front, frontRoom: Math.min((H - 7) / 2.5, w * 0.3), draft: draft,
          colors: [tint(p.cBody, own[0]), tint(p.cTrim, own[1]), tint(p.cLid, own[2]), p.theme === 2 && p.cTrim < 0 ? hex(C.gold) : null] });
        M.L.dice = [];
        for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) {
          var cx = p.layout ? (i - (cols - 1) / 2) * pitch + (hexed ? (j % 2 ? pitch / 4 : -pitch / 4) : 0) : (i - (cols - 1) / 2) * (p.dieSize + 3), cv = p.layout ? ((rows - 1) / 2 - j) * zs : ((rows - 1) / 2 - j) * (p.dieSize + 3);
          M.L.dice.push([cx, floor, -cv, p.dieSize]);
          if (!p.layout) continue;
          M.add('pocket' + j + '_' + i, 'box', tint(p.cIn, own[3]), pocketOf(p.layout, pd, cx, cv, [i ? cx - pitch / 2 - 0.05 : -w, j === rows - 1 ? -d : cv - zs / 2 - 0.05, i === cols - 1 ? w : cx + pitch / 2 + 0.05, j ? cv + zs / 2 + 0.05 : d], w - 2 * t + 0.6, d - 2 * t + 0.6, Math.max(Math.min(p.corner, small / 2 - 1) - t + 0.3, 0.4), floor, B.ledge, p.depth, draft));
        }
        var pk = M.entries.filter(function (e) { return /^pocket/.test(e.name); }); // all pockets are one piece
        if (pk.length) { M.entries = M.entries.filter(function (e) { return pk.indexOf(e) < 0; }); M.add('insert', 'box', pk[0].color, pk.map(function (e) { return e.tris; })); }
        else M.add('insert', 'box', tint(p.cIn, own[3]), keep(['felt', w, d, t, p.corner, draft].join(), function () { var o = B.I.inset(0.6); return loft([atY(o.P, floor - 0.6), atY(o.P, floor + 0.4), atY(o.inset(0.4).P, floor + 0.8)]); }));
        return M;
      }
      function pocketOf(kind, pd, cx, cv, box, w, d, r, floor, top, depth, draft) {
        var n = draft ? 24 : 48, R = pd / 2, f = [null, null, null, null, flower2(6, R * 1.1, R * 0.2), star2(5, R * 1.35, R * 0.92)][kind], hole = [];
        for (var i = 0; i < n; i++) {
          var a = (i + 0.5) / n * TAU, q = R;
          if (kind === 2) q = R / Math.cos(((a + Math.PI / 6) % (Math.PI / 3)) - Math.PI / 6);
          if (kind === 3) q = Math.min(R / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))), R * 1.32);
          if (f) { var lo = 0, hi = R * 1.6; for (var k = 0; k < 20; k++) { q = (lo + hi) / 2; if (f(q * Math.sin(a), q * Math.cos(a)) < 0) lo = q; else hi = q; } q = Math.min(q, R + 1.1); }
          hole.push(f ? [q * Math.sin(-a), q * Math.cos(-a)] : [q * Math.cos(a), q * Math.sin(a)]);
        }
        return pocketTile(hole, cx, cv, box, w, d, r, floor - 0.6, top - 0.05, floor + 0.01);
      }
//#page
      // -----------------------------------------------------------------------
      // The page: tap to open and close
      // -----------------------------------------------------------------------
      var propKey = '';
      function dicePlay(B, t, dt, rig, M) {
        var busy = placeLid(B, t, dt, rig, M), G = Stage.props(), T = Stage.env().THREE, key = JSON.stringify(rig.L.dice), paint = [C.red, C.sunny, C.teal, C.violet, C.ember, C.moss, C.sky, C.rose];
        if (key !== propKey) {
          propKey = key; G.children.slice().forEach(function (m) { G.remove(m); m.geometry.dispose(); m.material.dispose(); });
          rig.L.dice.forEach(function (q, i) {
            var r = q[3] / 2, g = [function () { return new T.IcosahedronGeometry(r * 1.05); }, function () { return new T.DodecahedronGeometry(r * 1.02); }, function () { return new T.OctahedronGeometry(r * 1.05); }, function () { return new T.BoxGeometry(r * 1.32, r * 1.32, r * 1.32); }, function () { return new T.TetrahedronGeometry(r * 1.05); }][i % 5]();
            var m = new T.Mesh(g, new T.MeshStandardMaterial({ color: hex(paint[(i * 3 + (i / 5 | 0)) % paint.length]), flatShading: true, roughness: 0.45 }));
            m.position.set(q[0] + rig.off[0], q[1] + r * 0.98 + rig.off[1], q[2] + rig.off[2]); m.rotation.set(i * 1.3 + 0.35, i * 2.1, 0.2); m.userData = { y: m.position.y, r: m.rotation.y }; G.add(m);
          });
        }
        G.children.forEach(function (m, i) {
          var u = clamp((t - LID.hop - 0.35 - i * 0.05) / 0.7, 0, 1), up = LID.want ? Math.sin(u * Math.PI) : 0;
          if (u < 1 && LID.want) busy = true;
          m.visible = LID.open > 0.02 || !rig.p; m.position.y = m.userData.y + up * rig.span * 0.32; m.rotation.y = m.userData.r + up * 3;
        });
        return busy;
      }
      function look(label, v) { return { label: label, values: Object.assign({ theme: 0, dieSize: 20, layout: 2, cols: 4, rows: 2, depth: 20, wall: 2.6, corner: 6, lidStyle: 0, emblem: 11, front: 0, cBody: -1, cTrim: -1, cLid: -1, cIn: -1 }, v) }; }
      window.MM_GENERATOR = tabletopPage({
        build: buildVault, code: 'MM-067', category: 'TABLETOP // DICE', title: 'Dice Vault', fileName: 'Dice_Vault', minFrame: 100, tilt: 38, view: [24, 40], table: 1.5, plate: true, openGroups: ['Style'], hint: 'Tap the box to open and close it', idle: ['hop'],
        partNames: { body: 'Vault box', trim: 'Box trim', lid: 'Lid', lidTrim: 'Lid trim', emblem: 'Lid emblem', front: 'Front emblem', insert: 'Pockets' },
        parameters: [
          choice('Style', 'theme', 'Theme', THEMES, 1), choice('Style', 'emblem', 'Emblem on the lid', ['None'].concat(SIGN_NAMES), 11), choice('Style', 'front', 'Emblem on the front', ['None'].concat(SIGN_NAMES), 0),
          slider('Dice', 'dieSize', 'Die size (across)', ' mm', 12, 26, 0.5, 20), choice('Dice', 'layout', 'Layout', BAYS, 2), slider('Dice', 'cols', 'Dice per row', '', 1, 6, 1, 4), slider('Dice', 'rows', 'Rows', '', 1, 4, 1, 2),
          slider('Box', 'depth', 'Pocket depth', ' mm', 10, 40, 1, 20), slider('Box', 'wall', 'Wall thickness', ' mm', 2, 4, 0.2, 2.6), slider('Box', 'corner', 'Corner roundness', ' mm', 2, 12, 1, 6),
          choice('Lid', 'lidStyle', 'Lid pattern', ['Theme', 'Honeycomb']), slider('Lid', 'fit', 'Lid clearance', ' mm', 0.1, 0.5, 0.05, 0.25)
        ],
        presets: [look('Polyhedral set (7 dice)', { theme: 1 }), look('Dice jail (open bay)', { theme: 3, layout: 0, cols: 3, emblem: 4 }), look('Square d6 grid', { theme: 5, dieSize: 16, layout: 3, rows: 3, depth: 18, corner: 4 })],
        looks: [
          look('Treasure chest', { theme: 1, emblem: 0, cols: 4 }), look('Wizard spellbook', { theme: 2, rows: 3, cols: 3, corner: 3, emblem: 1 }), look('Dungeon keep', { theme: 3, emblem: 5, corner: 3 }), look('Dragon hoard', { theme: 4, emblem: 10 }), look('Cargo crate', { theme: 5, layout: 3, emblem: 11, corner: 4 }), look('Rune vault', { theme: 6, emblem: 12, cols: 4, rows: 3 }),
          look('Gatsby', { theme: 7, emblem: 17, corner: 3 }), look('Bee box', { theme: 8, emblem: 14, corner: 12 }), look('Pirate cargo', { theme: 9, emblem: 4, corner: 2 }), look('Sweet dreams', { theme: 10, emblem: 9, corner: 10, layout: 4 }), look('Cathedral', { theme: 11, emblem: 3, corner: 4 }), look('Royal jewels', { theme: 0, emblem: 7, corner: 8 })
        ],
        cats: [
          { key: 'theme', label: 'Themes', items: THEMES }, { key: 'emblem', label: 'Lid emblems', items: ['None'].concat(SIGN_NAMES), view: [0, 80], only: /^(lid|emblem)/, with: function (p) { return { lidStyle: 0 }; } }, { key: 'front', label: 'Front emblems', items: ['None'].concat(SIGN_NAMES), view: [0, 14], only: /^(body|trim|front)/ },
          { key: 'layout', label: 'Pockets', items: BAYS, only: /^(body|trim|insert)/, view: [10, 62] }, { key: 'lidStyle', label: 'Lid pattern', items: ['Theme', 'Honeycomb'], view: [0, 70], only: /^(lid|emblem)/ }
        ],
        paints: [['Box', 'cBody'], ['Trim', 'cTrim'], ['Lid', 'cLid'], ['Inside', 'cIn']],
        own: function (p, k) { return BOX_OWN[p.theme][{ cBody: 0, cTrim: 1, cLid: 2, cIn: 3 }[k]]; },
        react: { theme: ['drop', null, ['star', 'spark'], 0.15], emblem: ['spin', /lid/, ['star']], front: ['wobble', /box/, ['star']], dieSize: ['swell'], layout: ['hop', /box/, ['d20']], cols: ['swell'], rows: ['swell'], depth: ['hop'], wall: ['swell'], corner: ['wobble'], lidStyle: ['flip', /lid/, ['spark']], fit: ['wobble', /lid/] },
        tap: toggleLid, tick: dicePlay,
        surprise: function (v) { return { lidStyle: 0, front: 0, cols: 3 + Math.floor(Math.random() * 3), rows: 2 + Math.floor(Math.random() * 2) }; }
      });
