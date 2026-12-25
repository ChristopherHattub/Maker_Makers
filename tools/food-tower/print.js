      // =======================================================================
      // The printed model: the foods as they came to rest, a base, and a name plaque.
      // =======================================================================
      var SLOPE = 0.9; // how far an underside may lean out per mm of height
      // Convex outline [x, z] of a set of points, and the signed distance of a point to it: { d (positive outside), x, z (nearest) }.
      function hull(pts) {
        var P = pts.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }), half = function (L) { var o = []; L.forEach(function (p) { while (o.length > 1 && (o[o.length - 1][0] - o[o.length - 2][0]) * (p[1] - o[o.length - 2][1]) - (o[o.length - 1][1] - o[o.length - 2][1]) * (p[0] - o[o.length - 2][0]) <= 1e-6) o.pop(); o.push(p); }); o.pop(); return o; };
        return half(P).concat(half(P.reverse()));
      }
      function outside(H, x, z) {
        var best = 1e9, out = false, nx = x, nz = z;
        for (var i = 0; i < H.length; i++) {
          var a = H[i], b = H[(i + 1) % H.length], ex = b[0] - a[0], ez = b[1] - a[1], t = clamp(((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez), 0, 1), px = a[0] + ex * t, pz = a[1] + ez * t, d = Math.hypot(x - px, z - pz);
          if (d < best) { best = d; nx = px; nz = pz; } if (ex * (z - a[1]) - ez * (x - a[0]) < 0) out = true;
        }
        return { d: out ? best : -best, x: nx, z: nz };
      }
      // The foods as they came to rest. Where a food sticks out past the top of the one below, its own underside is drawn in to a
      // 45 degree slope that starts at that top. So the foods hold each other up without extra material between them.
      function placeItems(items) { // -> [{ kind, name, c, p }], one entry per colour of each food
        var out = [], under = null;
        items.forEach(function (s, n) {
          if (!FOODS[s.k]) return;
          var it = makeItem(s.k, s.s), by = {}, low = 1e9, top = -1e9, rim = [], wide = 0;
          var shells = it.shells.map(function (sh) {
            var p = sh.p, o = new Float64Array(p.length);
            for (var i = 0; i < p.length; i += 3) { var v = rot(s.q, [p[i], p[i + 1], p[i + 2]]); for (var j = 0; j < 3; j++) o[i + j] = v[j] + s.p[j]; if (!sh.soft) { low = Math.min(low, o[i + 1]); top = Math.max(top, o[i + 1]); } }
            var reach = 0; for (i = 0; i < p.length; i += 3) reach = Math.max(reach, Math.hypot(p[i], p[i + 2])); wide = Math.max(wide, reach);
            return { c: sh.c, soft: sh.soft, p: o, reach: reach };
          });
          if (under && Math.abs(low - under.top) < 4) shells.forEach(function (sh) {
            var deep = sh.soft ? 0 : Math.min(0.7, (wide - sh.reach) * 0.4); // a filling stays under its skin when both are drawn in
            var p = sh.p; for (var i = 0; i < p.length; i += 3) {
              var h = outside(under.rim, p[i], p[i + 2]), may = Math.max(0, p[i + 1] - under.top) * SLOPE + 0.3 - deep; if (h.d <= may) continue;
              var f = (may + (h.d - may) * 0.03) / h.d; p[i] = h.x + (p[i] - h.x) * f; p[i + 2] = h.z + (p[i + 2] - h.z) * f; // the 0.03 keeps points apart
            }
          });
          shells.forEach(function (sh) { var o = by[sh.c] || (by[sh.c] = []); for (var i = 0; i < sh.p.length; i += 3) { o.push(sh.p[i], sh.p[i + 1], sh.p[i + 2]); if (!sh.soft && sh.p[i + 1] > top - 0.8) rim.push([sh.p[i], sh.p[i + 2]]); } });
          under = { top: top, rim: hull(rim) };
          Object.keys(by).forEach(function (c) { out.push({ name: 'food' + (n + 1) + c, label: (n + 1) + '. ' + it.name + ' (' + COLNAME[c] + ')', c: COL[c], p: by[c] }); });
        });
        return out;
      }

      var FONT = { A: '0E11111F111111', B: '1E11111E11111E', C: '0E11101010110E', D: '1E11111111111E', E: '1F10101E10101F', F: '1F10101E101010', G: '0E11101713110F', H: '1111111F111111', I: '0E04040404040E', J: '0702020202120C', K: '11121418141211', L: '1010101010101F', M: '111B1515111111', N: '11111915131111', O: '0E11111111110E', P: '1E11111E101010', Q: '0E11111115120D', R: '1E11111E141211', S: '0F10100E01011E', T: '1F040404040404', U: '1111111111110E', V: '11111111110A04', W: '11111115151B11', X: '11110A040A1111', Y: '1111110A040404', Z: '1F01020408101F',
        0: '0E11131519110E', 1: '040C040404040E', 2: '0E11010204081F', 3: '1F02040201110E', 4: '02060A121F0202', 5: '1F101E0101110E', 6: '0608101E11110E', 7: '1F010204080808', 8: '0E11110E11110E', 9: '0E11110F01020C', '-': '0000001F000000', '.': '00000000000C0C', '!': '04040404040004', '&': '0C12140815120D', "'": '0C040800000000', '+': '0004041F040400' };
      function plaqueText(p) { return p.label === 1 ? cleanName(plaqueName) : p.label === 2 ? p.count + (p.count === 1 ? ' FOOD' : ' FOODS') : p.label === 3 ? p.tall + ' MM' : ''; }
      function cleanName(s) { return String(s || '').toUpperCase().replace(/[^A-Z0-9 .!&'+-]/g, '').slice(0, 10); }
      // A block at the front of the base. The letters are inlaid: they fill pockets in the front and end flush with it. Pockets and
      // letters are rows of small boxes that overlap by a hair, so each box stays a closed solid.
      function makePlaque(text) {
        if (!text.trim()) return [];
        var px = 1.12, w = (text.length * 6 - 1) * px, W = w / 2 + 4, front = 42, deep = 0.8, y0 = TABLE_Y + 1.6, block = [], ink = [], r, c;
        function bar(x0, x1, ya, yb, over) { return box([(x0 + x1) / 2, (ya + yb) / 2, front - deep / 2], [(x1 - x0) / 2 + over, (yb - ya) / 2 + over, deep / 2]); }
        function lit(r, c) { var g = FONT[text[Math.floor(c / 6)]]; return !!g && c % 6 < 5 && !!(parseInt(g.substr(r * 2, 2), 16) >> (4 - c % 6) & 1); }
        block = block.concat(box([0, TABLE_Y + 5.45, (24 + front - deep + 0.2) / 2], [W, 5.45, (front - deep + 0.2 - 24) / 2]), bar(-W, W, TABLE_Y, y0, 0), bar(-W, W, y0 + 7 * px, TABLE_Y + 10.9, 0));
        var cols = text.length * 6 - 1;
        for (r = 0; r < 7; r++) for (c = 0; c < cols;) {
          var on = lit(r, c), e = c; while (e < cols && lit(r, e) === on) e++;
          var x0 = c ? -w / 2 + c * px : on ? -w / 2 : -W, x1 = e < cols ? -w / 2 + e * px : on ? w / 2 : W, ya = y0 + (6 - r) * px, h = 0.02 + r % 2 * 0.01;
          if (on) { ink = ink.concat(bar(x0, x1, ya, ya + px, h + 0.02)); if (!c) block = block.concat(bar(-W, x0, ya, ya + px, h)); if (e >= cols) block = block.concat(bar(x1, W, ya, ya + px, h)); } else block = block.concat(bar(x0, x1, ya, ya + px, h));
          c = e;
        }
        return [{ name: 'plaque', label: 'Name plaque', c: COL.C, p: block }, { name: 'letters', label: 'Letters', c: COL.W, p: ink }];
      }
      function makeBase() {
        var y = TABLE_Y;
        return [
          { name: 'base', label: 'Plate', c: COL.W, p: lathe([[31, y], [31.6, y + 0.6], [39, -1.2], [39, -0.4], [38.4, 0]], 90) },
          { name: 'trim', label: 'Plate rim', c: COL.P, p: hoop(function () { return [[33.4, -0.8], [36.6, -0.8], [36.4, 0.4], [33.6, 0.4]]; }, 90) }
        ];
      }

      // ---- build(): the finished stack at print size ----
      var plaqueName = 'CHEF', myStack = null, solidCache = { key: '' }, partNames = { base: 'Base', trim: 'Base trim', plaque: 'Name plaque', letters: 'Letters' };
      function build(p) { // the last game played, or the sample tower before the first one
        var items = myStack && myStack.length ? myStack : SAMPLE, key = JSON.stringify(items), C = solidCache;
        if (C.key !== key) {
          C = solidCache = { key: key, list: placeItems(items).concat(makeBase()), top: 0 };
          C.list.forEach(function (e) { for (var i = 1; i < e.p.length; i += 3) if (e.p[i] > C.top) C.top = e.p[i]; });
        }
        var tall = C.top - TABLE_Y, s = Math.min(p.scale / 100, p.maxH / tall), list = C.list.slice();
        if (p.label) list = list.concat(makePlaque(plaqueText({ label: p.label, count: items.length, tall: Math.round(tall * s) })));
        return list.map(function (e) {
          var o = new Float32Array(e.p.length); for (var i = 0; i < o.length; i += 3) { o[i] = e.p[i] * s; o[i + 1] = (e.p[i + 1] - TABLE_Y) * s; o[i + 2] = e.p[i + 2] * s; }
          partNames[e.name] = e.label;
          return { name: e.name, positions: o, color: e.c.toLowerCase() };
        });
      }
