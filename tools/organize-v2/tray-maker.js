      // =======================================================================
      // Tray Maker (source: tools/organize-v2/tray-maker.js): one shell with pockets in a pocket, so trays stack and dividers stay clear of the rim.
      // =======================================================================
      var FIT = 0.35; // play between a stacking foot and the tray below
      // Cells as [x0, z0, x1, z1] in parts of the tray, z from the front. 'grid' and 'wheel' are worked out from the settings.
      var LAYOUTS = [['One open tray', [[0, 0, 1, 1]]], ['Two halves', [[0, 0, 0.5, 1], [0.5, 0, 1, 1]]], ['Three across', [[0, 0, 1 / 3, 1], [1 / 3, 0, 2 / 3, 1], [2 / 3, 0, 1, 1]]], ['Four squares', [[0, 0, 0.5, 0.5], [0.5, 0, 1, 0.5], [0, 0.5, 0.5, 1], [0.5, 0.5, 1, 1]]],
        ['Six squares', [[0, 0, 1 / 3, 0.5], [1 / 3, 0, 2 / 3, 0.5], [2 / 3, 0, 1, 0.5], [0, 0.5, 1 / 3, 1], [1 / 3, 0.5, 2 / 3, 1], [2 / 3, 0.5, 1, 1]]], ['Big and two', [[0, 0, 0.62, 1], [0.62, 0, 1, 0.5], [0.62, 0.5, 1, 1]]], ['Big and three', [[0, 0, 1, 0.58], [0, 0.58, 1 / 3, 1], [1 / 3, 0.58, 2 / 3, 1], [2 / 3, 0.58, 1, 1]]],
        ['Desk drawer', [[0, 0, 1, 0.26], [0, 0.26, 1, 0.52], [0, 0.52, 0.3, 1], [0.3, 0.52, 0.6, 1], [0.6, 0.52, 1, 1]]], ['Cutlery', [[0, 0, 0.24, 0.74], [0.24, 0, 0.5, 0.74], [0.5, 0, 0.76, 0.74], [0.76, 0, 1, 1], [0, 0.74, 0.76, 1]]], ['Jewellery', [[0, 0, 0.25, 0.36], [0.25, 0, 0.5, 0.36], [0.5, 0, 0.75, 0.36], [0.75, 0, 1, 0.36], [0, 0.36, 0.42, 1], [0.42, 0.36, 1, 0.68], [0.42, 0.68, 1, 1]]],
        ['Bedside', [[0, 0, 0.4, 0.5], [0, 0.5, 0.4, 1], [0.4, 0, 1, 1]]], ['Your own grid', 'grid'], ['Wheel', 'wheel']];
      var TRAY_BASES = ['Flat', 'Coloured base', 'Stacking foot', '42 mm grid feet'], TRAY_GRIPS = ['None', 'Finger dips', 'Side grips'];

      function traySize(p) { // the grid feet follow the common 42 mm bin standard, so the size snaps to whole units
        var g = p.base === 3, deep = p.skin ? p.deep : 0;
        var w = g ? Math.max(1, Math.round((p.width + 0.5) / 42)) * 42 - 0.5 : p.width, d = g ? Math.max(1, Math.round((p.depth + 0.5) / 42)) * 42 - 0.5 : p.depth;
        return { w: w, d: d, deep: deep, y0: g ? 5 : p.base === 2 ? p.wall + 1.5 : 0 };
      }
      function trayCells(p, V, box) { // convex outlines, one per compartment
        var lay = LAYOUTS[p.layout][1], half = p.div / 2, out = [], i, j;
        if (lay === 'wheel') {
          var n = Math.max(2, p.cols * p.rows > 8 ? 8 : p.cols * p.rows), hub = Math.min(box.w, box.d) * 0.2;
          for (i = 0; i < n; i++) {
            var a = i / n * TAU + TAU / 4, b = a + TAU / n, m = (a + b) / 2, W = clipHalf(clipHalf(V, Math.sin(a), -Math.cos(a), -half), -Math.sin(b), Math.cos(b), -half);
            if (n === 2) W = clipHalf(V, Math.sin(a), -Math.cos(a), -half);
            out.push(clipHalf(W, -Math.cos(m), -Math.sin(m), -hub - p.div));
          }
          out.push(circle(hub, 40));
          return out;
        }
        if (lay === 'grid') { lay = []; for (j = 0; j < p.rows; j++) for (i = 0; i < p.cols; i++) lay.push([i / p.cols, j / p.rows, (i + 1) / p.cols, (j + 1) / p.rows]); }
        function warp(t, k) { return t <= 0 || t >= 1 ? t : Math.pow(t, k < 0 ? 1 - k / 100 : 1 / (1 + k / 100)); }
        lay.forEach(function (c) {
          var W = V, u0 = warp(c[0], p.colBias), u1 = warp(c[2], p.colBias), v0 = warp(c[1], p.rowBias), v1 = warp(c[3], p.rowBias), X = function (t) { return (t - 0.5) * box.w; }, Z = function (t) { return (t - 0.5) * box.d; };
          if (u0 > 0) W = clipHalf(W, -1, 0, -X(u0) - half);
          if (u1 < 1) W = clipHalf(W, 1, 0, X(u1) - half);
          if (v0 > 0) W = clipHalf(W, 0, -1, -Z(v0) - half);
          if (v1 < 1) W = clipHalf(W, 0, 1, Z(v1) - half);
          out.push(W);
        });
        return out;
      }
      function buildTray(p, draft) {
        var M = new Model(), Z = traySize(p), H = p.hgt, y0 = Z.y0, floor = y0 + p.floorT, step = draft ? 2 : 0.8, wall = p.wall, body = tint(p.cBody, C.chalk), trim = tint(p.cTrim, C.oak), inner = tint(p.cIn, C.oat);
        var kind = p.base === 3 ? 0 : p.shape, O = shapeOf(kind, Z.w - 2 * Z.deep, Z.d - 2 * Z.deep, p.base === 3 ? 3.75 - Z.deep : Math.min(p.corner, Math.min(Z.w, Z.d) / 2 - Z.deep - 1), step);
        H = Math.max(H, floor + 8);
        var dipW = Math.min(Z.d * 0.32, 52), dip = Math.min((H - floor) * 0.5, 16), flatTop = p.grip !== 1;
        function top(u, v) { return flatTop ? H : H - dip * smooth(dipW, dipW * 0.35, Math.abs(v)) * smooth(0.55, 0.62, Math.abs(u) / (Z.w / 2)); }
        var I = O.inset(wall), divY = Math.min(floor + (H - floor) * p.divH / 100, p.base === 2 ? H - 2.4 : H), low = divY < H - 0.5 || !flatTop, coarse = shapeOf(kind, Z.w - 2 * Z.deep, Z.d - 2 * Z.deep, p.base === 3 ? 3.75 - Z.deep : Math.min(p.corner, Math.min(Z.w, Z.d) / 2 - Z.deep - 1), 4).inset(wall);
        if (!flatTop) divY = Math.min(divY, H - dip - 1);
        var single = p.layout === 0, cells = trayCells(p, tidy(coarse.P), { w: Z.w - 2 * Z.deep, d: Z.d - 2 * Z.deep }).map(function (V) { return area2(V) < 30 ? null : rounded(tidy(V), Math.max(p.cell, 0.6), draft ? 5 : 3, 0.3); }).filter(function (c) { return c && c.hi[0] - c.lo[0] > 5 && c.hi[1] - c.lo[1] > 5; });
        function dig(c, y, lip) { var b = Math.min(p.bowl, (c.hi[0] - c.lo[0]) / 2 - 1.5, (c.hi[1] - c.lo[1]) / 2 - 1.5, divY - floor - 1.5, c.r - 0.9); return { rings: pocket(c, y, floor, lip, b), bowl: Math.max(b, 0) }; }
        var pockets, holes;
        if (single) { var bw = Math.min(p.bowl, H - floor - 2, Math.max(0, (kind === 0 || kind > 3 ? Math.min(p.corner, Math.min(Z.w, Z.d) / 2 - Z.deep - 1) - wall - 0.3 : Math.min(Z.w, Z.d) * 0.12))); pockets = [{ rings: pocket(I, top, floor, 0.4, bw) }]; }
        else { holes = cells.map(function (c) { return dig(c, low ? divY : H, low ? 0.15 : 0.3); }); pockets = low ? [{ rings: [I.push(top, 0.85), I.push(function (u, v) { return top(u, v) - 0.4; }, 0.55), I.push(divY, 0.55)], holes: holes }] : holes; }
        var sign = signOn({}), zf = Z.d / 2 - Z.deep, flat = kind === 0 || kind === 3 || kind === 4 || kind === 5, wide = kind === 0 ? Z.w - 2 * p.corner : kind === 3 ? Z.w - Z.d : kind === 4 ? Z.w * 0.5 : Z.w - Math.min(Z.w, Z.d) * 0.58, ym = (y0 + H) / 2;
        if (flat && p.sign) sign = signOn({ kind: p.sign, text: readName(p), font: p.font, h: p.signH, room: [wide - 2, H - y0 - 5 - (p.rim ? 6 : 0)], at: [0, p.rim ? ym - 2 : ym, zf], draft: draft });
        function calm(i, y) { var P = O.P[i]; return sign.w && -P[1] > zf - 1 ? smooth(0, 1.2, Math.max(Math.abs(P[0]) - sign.w / 2 - (p.sign === 4 ? 6 : 0), Math.abs(y - (p.rim ? ym - 2 : ym)) - sign.h / 2)) : 1; }
        var foot = null;
        if (p.base === 2) foot = [O.push(0, -wall - FIT - 0.4), O.push(0.4, -wall - FIT + 0.35), O.push(1.5, -wall - FIT + 0.35), O.push(y0 + 0.05 - FIT + 0.35 > y0 ? y0 : y0, -0.02)];
        M.add('tray', 'tray', body, shell({ O: O, H: flatTop ? H : top, y0: y0, skin: p.skin, deep: Z.deep, size: p.size, pockets: pockets, calm: calm, foot: foot, draft: draft }));
        if (p.base === 3) for (var i = 0, nx = Math.round((Z.w + 0.5) / 42), nz = Math.round((Z.d + 0.5) / 42), feet = []; i < nx * nz; i++) {
          var cx = (i % nx - (nx - 1) / 2) * 42, cz = (Math.floor(i / nx) - (nz - 1) / 2) * 42, F = function (y, s, r) { return moved(rounded(rect(s, s), r, 40, 0.26), cx, cz).push(y, 0).map(function (q) { return [clamp(q[0], -Z.w / 2, Z.w / 2), q[1], clamp(q[2], -Z.d / 2, Z.d / 2)]; }); };
          feet.push(loft([F(0, 35.6, 0.8), F(0.8, 37.2, 1.6), F(2.6, 37.2, 1.6), F(4.75, 41.5, 3.75), F(5, 41.98, 3.9), F(5.6, 41.98, 3.9)]));
          if (i === nx * nz - 1) M.add('feet', 'tray', trim, feet);
        }
        if (p.base === 1) M.add('base', 'tray', trim, plinth(O, 6, Z.deep));
        if (p.rim) M.add('rim', 'tray', trim, rimOf(p.rim, O, top, Z.deep - (p.base === 3 ? 0.9 : 0), wall));
        if (p.grip === 2) M.add('grips', 'tray', trim, [-1, 1].map(function (s) { // a wedge under each end, 45 degrees, to lift the tray with
          var hw = Math.min(Z.d * 0.3, 32), out = Math.min(14, H - y0 - 4), x = Z.w / 2 - Z.deep - 0.8;
          function ring(y, reach, grow) { var c = clamp(reach * 0.6, 0.2, 6), h = hw + grow; return [[0, -h], [reach + 0.8 - c, -h], [reach + 0.8, -h + c], [reach + 0.8, h - c], [reach + 0.8 - c, h], [0, h]].map(function (q) { return [s * (x + q[0]), y, -s * q[1]]; }); }
          return loft([ring(H - out - 2, -0.2, -1), ring(H - 1.8, out, 0), ring(H - 0.6, out, 0), ring(H - 0.1, out - 0.6, -0.5)]);
        }));
        M.add('plate', 'tray', trim, sign.plate).add('text', 'tray', p.sign < 5 ? body : trim, sign.text);
        M.add('inside', 'tray', inner, (single ? [{ o: I, b: bw }] : cells.map(function (c, i) { return { o: c, b: holes[i].bowl }; })).map(function (q) { var a = q.o.inset(q.b + 0.25); return loft([a.push(floor - 0.5, 0), a.push(floor + 0.35, 0), a.push(floor + 0.6, -0.25)]); }));
        M.L.room = cells.map(function (c) { return [c.lo[0], c.lo[1], c.hi[0], c.hi[1]]; }); M.L.floor = floor + 0.6;
        M.L.things = trayThings(cells.map(function (c, i) { return { o: c, b: single ? bw : holes[i].bowl }; }), floor + 0.62);
        return M;
      }
      function trayThings(rooms, y) { // a pen, coins or a rubber in each compartment, whatever fits
        var l = [];
        rooms.forEach(function (c, i) {
          var x = 0, z = 0, k = 1, O = c.o.inset(c.b + 1.5).P;
          O.forEach(function (q) { x += q[0] / O.length; z -= q[1] / O.length; });
          function clear(a, b) { return [[a, b], [a, -b], [-a, b], [-a, -b]].every(function (q) { return inside2([x + q[0], -z + q[1]], O); }); }
          while (k > 0.05 && !clear((c.o.hi[0] - c.o.lo[0]) / 2 * k, (c.o.hi[1] - c.o.lo[1]) / 2 * k)) k -= 0.04; // the biggest box of the same proportions that lies flat
          var w = (c.o.hi[0] - c.o.lo[0]) * k, d = (c.o.hi[1] - c.o.lo[1]) * k, long = Math.max(w, d), slim = Math.min(w, d);
          if (long > 142 && slim > 9) for (var k = 0; k < Math.min(3, Math.floor(slim / 11)); k++) l.push(thing('Pen', [COLORS[C.denim][1], COLORS[C.coral][1], COLORS[C.graphite][1]][k], shift(merge([shift(can(4.5, 118), [0, 0, 0]), shift(lathe([[4.4, 0], [1, 14], [0.4, 18]], 24), [0, 117.9, 0])]), w > d ? [x + 68, y + 4.5, z + (k - 1) * 10.4] : [x + (k - 1) * 10.4, y + 4.5, z + 68], w > d ? 0 : -90, 0, w > d ? 90 : 0), [0, 80, 0]));
          else if (slim > 25 && i % 3 === 0) for (k = 0; k < 4; k++) l.push(thing('Coin', COLORS[C.brass][1], shift(can(11.6, 2, 0.3), [x + (k % 2) * 0.8, y + k * 2.02, z]), [0, 80, 0]));
          else if (slim > 20 && long > 40 && i % 3 === 1) l.push(thing('Rubber', COLORS[C.coral][1], shift(brickOf(36, 11, 16, 2.5), [x, y, z], 0, w > d ? 0 : 90, 0), [0, 80, 0]));
          else if (slim > 17) l.push(thing('Die', COLORS[C.berry][1], shift(brickOf(14, 14, 14, 3), [x, y, z], 0, 20, 0), [0, 80, 0]));
        });
        return l;
      }
//#page
      
      window.MM_GENERATOR = organizePage({
        build: buildTray, code: 'MM-065', category: 'HOME // TRAYS', title: 'Tray Maker', fileName: 'Tray', minFrame: 190, tilt: 32, view: [24, 38], table: 1.35, name: 'DESK', start: { rim: 1, skin: 0, base: 1 }, hint: 'Tap the tray to shake it',
        partNames: { tray: 'Tray', inside: 'Compartment floors', rim: 'Rim', base: 'Base', feet: 'Grid feet', grips: 'Grips', plate: 'Name plate', text: 'Name' },
        parameters: [
          choice('Tray', 'layout', 'Compartments', LAYOUTS.map(function (l) { return l[0]; }), 7), choice('Tray', 'shape', 'Shape', SHAPES, 0, { showIf: function (p) { return p.base < 3; } }), choice('Tray', 'base', 'Base', TRAY_BASES, 0), choice('Tray', 'grip', 'Handles', TRAY_GRIPS, 0),
          slider('Size', 'width', 'Width (grid feet snap it to 42 mm steps)', ' mm', 60, 260, 1, 190), slider('Size', 'depth', 'Depth', ' mm', 50, 240, 1, 140), slider('Size', 'hgt', 'Height', ' mm', 14, 90, 1, 34), slider('Size', 'corner', 'Corner roundness', ' mm', 2, 50, 1, 12, { showIf: function (p) { return p.base < 3 && [0, 4, 5, 6, 7].indexOf(p.shape) >= 0; } }),
          slider('Compartments', 'cols', 'Columns', '', 1, 7, 1, 4, { showIf: function (p) { return p.layout >= 11; } }), slider('Compartments', 'rows', 'Rows', '', 1, 6, 1, 2, { showIf: function (p) { return p.layout >= 11; } }), slider('Compartments', 'colBias', 'Left side smaller or larger', '%', -50, 100, 5, 0, { showIf: function (p) { return p.layout > 0 && p.layout < 12; } }), slider('Compartments', 'rowBias', 'Front smaller or larger', '%', -50, 100, 5, 0, { showIf: function (p) { return p.layout > 2 && p.layout < 12; } }),
          slider('Compartments', 'divH', 'Divider height', '%', 25, 100, 1, 82, { showIf: function (p) { return p.layout > 0; } }), slider('Compartments', 'div', 'Divider thickness', ' mm', 1.2, 5, 0.2, 2), slider('Compartments', 'cell', 'Compartment corner roundness', ' mm', 1, 20, 0.5, 8), slider('Compartments', 'bowl', 'Scooped floor (easy to pick small things up)', ' mm', 0, 16, 0.5, 6),
          slider('Walls', 'wall', 'Wall thickness', ' mm', 1.6, 5, 0.2, 2.4), slider('Walls', 'floorT', 'Floor thickness', ' mm', 1.2, 5, 0.2, 2)
        ],
        looks: [
          look('Scandi desk drawer', 0, { rim: 0, grip: 0 }), look('Terracotta catch-all', 1, { layout: 0, shape: 3, width: 210, depth: 110, hgt: 32, bowl: 12, rim: 1 }), look('Midnight valet', 2, { layout: 10, shape: 5, width: 210, depth: 150, hgt: 36, rim: 2, base: 1 }), look('Garden bowl', 3, { layout: 0, shape: 2, width: 180, depth: 150, hgt: 44, corner: 40, bowl: 16, rim: 4 }),
          look('Sweet wheel', 4, { layout: 12, shape: 2, width: 190, depth: 190, hgt: 34, cols: 3, rows: 2, rim: 1, cell: 9 }), look('Gem box', 5, { layout: 9, shape: 0, width: 200, depth: 140, hgt: 36, corner: 5, rim: 2 }), look('Woven basket', 6, { layout: 0, shape: 1, width: 200, depth: 160, hgt: 62, grip: 1, rim: 4, deep: 1.8, bowl: 12 }), look('Honey hexagon', 7, { layout: 0, shape: 4, width: 190, depth: 160, hgt: 40, corner: 6, rim: 1 }),
          look('Lilac leaf', 8, { layout: 0, shape: 7, width: 230, depth: 120, hgt: 30, corner: 4, bowl: 4, rim: 0 }), look('Stacking crate', 9, { layout: 3, base: 2, width: 170, depth: 130, hgt: 50, corner: 6, grip: 2, sign: 1 }), look('Mermaid moon', 11, { layout: 0, shape: 6, width: 210, depth: 130, hgt: 36, corner: 8, rim: 3 }), look('Workshop bin 3 x 2', 5, { layout: 11, base: 3, cols: 3, rows: 2, width: 126, depth: 84, hgt: 42, skin: 0, rim: 0, cell: 3, bowl: 2 }),
          look('Cutlery tray', 0, { layout: 8, width: 250, depth: 230, hgt: 45, skin: 9, rim: 0 }), look('Seaside pebble', 9, { layout: 5, shape: 1, width: 200, depth: 140, hgt: 34, rim: 1 })
        ],
        cats: [
          { key: 'layout', label: 'Compartments', items: LAYOUTS.map(function (l) { return l[0]; }), with: { cols: 4, rows: 3 }, view: [0, 62] }, { key: 'shape', label: 'Shape', items: SHAPES, with: { layout: 0, corner: 14 }, view: [0, 58], show: function (p) { return p.base < 3; } }, { key: 'base', label: 'Base', items: TRAY_BASES, with: { width: 126, depth: 84, hgt: 40, layout: 0 }, view: [24, -14] }, { key: 'grip', label: 'Handles', items: TRAY_GRIPS, with: { layout: 0, hgt: 46, width: 150 }, view: [50, 24] }
        ],
        flat: { width: 110, depth: 70, hgt: 46, layout: 0 }
      });
