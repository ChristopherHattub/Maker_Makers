      // =======================================================================
      // Remote & Desk Caddy (source: tools/organize-v2/remote-caddy.js): a row or a wheel of upright pockets, something useful in front, cable combs beside.
      // =======================================================================
      var HOLDERS = ['Row', 'Two rows', 'Wheel'], FRONTS = ['Nothing', 'Open tray', 'Three cups', 'Pen tubes', 'Phone stand', 'Glasses bed'], FEET = ['Flat', 'Coloured base', 'Wide foot'], COMBS = ['None', 'Right side', 'Both sides'];
      var PHONE = { w: 78, h: 156, t: 11, lean: 18 }; // a big phone in a thin case
      function buildCaddy(p, draft) {
        var M = new Model(), w = p.wall, n = p.slots, sw = p.sw, sd = p.sd, fl = p.floorT, step = draft ? 2 : 0.8, deep = p.skin ? p.deep : 0, things = [], body = tint(p.cBody, C.chalk), trim = tint(p.cTrim, C.oak), inner = tint(p.cIn, C.oat), pads = [];
        var wheel = p.holder === 2, cr = wheel ? p.corner : Math.min(p.corner, sw / 2 - 1 + w, sd / 2 - 1 + w), pr = Math.min(Math.max(cr * 0.6, cr - w), sw / 2 - 1, sd / 2 - 1), bowl = Math.min(p.bowl, pr - 0.9), sign = null; // a pocket corner is never sharper than the wall around it allows
        function cell(x, v, a, b, r, y, floor, turn) { // one pocket; its coloured floor goes on the pads
          var o = rounded(rect(a, b), r, draft ? 8 : 4, 0.3), k = Math.max(0, Math.min(bowl, r - 0.9));
          if (turn) o = spun(o, turn);
          o = moved(o, x, v); var i = o.inset(k + 0.25);
          pads.push(loft([i.push(floor - 0.5, 0), i.push(floor + 0.35, 0), i.push(floor + 0.6, -0.25)]));
          return { rings: pocket(o, y, floor, w < 2.4 ? 0.15 : 0.4, k) };
        }
        function add(bone, O, H, pockets, calm, foot) {
          M.add('caddy', bone, body, shell({ O: O, H: H, skin: p.skin, deep: deep, size: p.size, pockets: pockets, calm: calm, draft: draft }));
          if (p.rim) M.add('rim', bone, trim, rimOf(p.rim, O, H, deep, w));
          if (p.base === 1) M.add('base', bone, trim, plinth(foot || O, 6, deep));
        }
        function remote(x, z, a, b, y, turn, i) { var g = i % 3; var q = sit(a, b, pr, Math.max(0, bowl), 48, 22); remoteAt(things, q.w, Math.min([168, 146, 184][g], p.hgt * 1.75), q.d, x, y + q.up, z, turn, COLORS[[C.graphite, C.denim, C.berry][g]][1]); }
        var W, D, front = 0, fh = Math.min(p.front, p.hgt);
        if (wheel) {
          n = Math.max(3, n); var hub = Math.max(p.hub / 2, (sw / 2 + w * 0.6) / Math.tan(TAU / 2 / n) - w), R = Math.hypot(hub + w + sd, sw / 2) + w, O = soft([[0, 0]], R, step), k = [], drop = p.hgt - fh, H = function (u, v) { return p.hgt - drop * Math.max(0, Math.hypot(u, v) - hub - w / 2) / (R - hub - w / 2); };
          for (var i = 0; i < n; i++) { var a = i / n * TAU - TAU / 4, c = hub + w + sd / 2; k.push(cell(c * Math.cos(a), c * Math.sin(a), sd, sw, pr, H, fl, a)); remote(c * Math.cos(a), -c * Math.sin(a), sw, sd, fl + 0.7, a / TAU * 360 + 90, i); }
          if (hub > 9) { k.push(cell(0, 0, hub * 2, hub * 2, hub - 0.05, H, fl)); pens(0, 0, hub, fl + 0.7); }
          add('caddy', O, H, k); W = D = 2 * R;
        } else {
          var rows = p.holder === 1 ? 2 : 1; W = n * sw + (n + 1) * w; D = rows * (sd + w) + w;
          var joined = p.extra && p.extra !== 4, bodyOf = function (st) { return joined ? boxed(W, D, 0, cr, st) : rounded(rect(W, D), cr, st); }, Oa = bodyOf(step), ks = [], Ha = function (u, v) { return lerp(fh, p.hgt, clamp((v + D / 2) / D, 0, 1)); };
          for (var j = 0; j < rows; j++) for (i = 0; i < n; i++) { var x = -W / 2 + w + sw / 2 + i * (sw + w), v = -D / 2 + w + sd / 2 + j * (sd + w); ks.push(cell(x, v, sw, sd, pr, Ha, fl)); remote(x, -v, sw, sd, fl + 0.7, 0, i + j); }
          front = p.extra; var zf = D / 2, sp = null, low = Math.max(fl + 10, Math.min(p.extraH, fh - (front === 4 ? 0 : 3)));
          if (!front) sp = { h: fh, z: zf, w: W };
          else if (front !== 4) sp = { h: low, z: zf + p.extraD + w, w: W };
          if (sp && p.sign) sign = signOn({ kind: p.sign, text: readName(p), font: p.font, h: p.signH, room: [sp.w - 2 * cr, sp.h - 5 - (p.rim ? 6 : 0)], at: [0, sp.h / 2 - (p.rim ? 2 : 0), sp.z], draft: draft });
          var calmOf = function (O, c0) { return function (i, y) { var P = O.P[i]; return sign && sign.w && Math.abs(-P[1] - (sp.z - c0)) < 1 ? smooth(0, 1.2, Math.max(Math.abs(P[0]) - sign.w / 2 - (p.sign === 4 ? 6 : 0), Math.abs(y - sp.h / 2 + (p.rim ? 2 : 0)) - sign.h / 2)) : 1; }; };
          add('caddy', Oa, Ha, ks, joined ? function (i, y) { return -Oa.P[i][1] > zf - 0.3 ? smooth(low + 0.5, low + 2.5, y) : 1; } : calmOf(Oa, 0), joined ? held(bodyOf(step), function (u, v) { return -v > zf - 0.3; }) : null);
          if (front && front !== 4) {
            var Db = p.extraD + 2 * w, cz = zf + p.extraD / 2, Ob = held(moved(boxed(W, p.extraD + w + 0.8, Math.min(cr, Db / 2 - 1, front === 3 ? 8 : 99), 0, step), 0, -(zf - 0.8 + (p.extraD + w + 0.8) / 2)), function (u, v) { return -v < zf - 0.5; }), kb = [], ew = W - 2 * w, ed = p.extraD, hb = low;
            // the two bodies meet with square corners and overlap by 0.8 mm inside the wall between them, clear of the pockets behind
            if (front === 1) kb.push(cell(0, -cz, ew, ed, Math.min(pr + 4, ed / 2 - 1), hb, fl));
            if (front === 2) for (i = 0; i < 3; i++) kb.push(cell(-ew / 2 + (i + 0.5) * ew / 3, -cz, ew / 3 - w * 0.67, ed, Math.min(pr + 3, ed / 2 - 1), hb, fl));
            if (front === 3) { var m = Math.max(2, Math.floor((ew + w) / 17)), rowsP = ed > 34 ? 2 : 1; for (j = 0; j < rowsP; j++) for (i = 0; i < m; i++) { var px = -ew / 2 + (i + 0.5) * ew / m, pv = -cz + (rowsP - 1) * (j - 0.5) * ed / 2; kb.push(cell(px, pv, 12.5, 12.5, 6.2, hb, fl)); if ((i + j) % 2 === 0) things.push(pen(px, -pv, fl + 0.7 + Math.max(0, bowl) * 0.45, i)); } }
            if (front === 5) { kb.push(cell(0, -cz, ew, ed, Math.min(ed / 2 - 0.6, 18), hb, fl)); }
            add('front', Ob, hb, kb, calmOf(Ob, 0));
            if (front === 1 && ed > 30 && ew > 60) things.push(thing('Coin', COLORS[C.brass][1], shift(can(11.6, 2, 0.3), [-ew / 4, fl + 0.7 + (ed < 26 + 2 * bowl ? bowl * 0.4 : 0), cz]), [0, 80, 0]), thing('Rubber', COLORS[C.coral][1], shift(brickOf(Math.min(36, ew - 8), 11, Math.min(16, ed - 6), 2.5), [ew * 0.12, fl + 0.7, cz], 0, 0, 0), [0, 80, 0]));
          }
          if (front === 4) { // two blocks with a slanted slot; the gap between them lets a charging cable through
            var t = PHONE.t + p.slack, lean = PHONE.lean * TAU / 360, depth = 66, hh = 34, z0 = zf - 1.2, seat = 9, sx = z0 + depth - 17, gap = 15, half = Math.max(16, (Math.min(W, PHONE.w + 10) - gap) / 2), slot = at2(box2(t / 2, 40, 0.6), -(sx - 40 * Math.sin(lean)), seat + 40 * Math.cos(lean), -PHONE.lean);
            var prof = cut2(at2(box2(depth / 2, hh / 2 + 2, 4), -(z0 + depth / 2), hh / 2 - 2), slot);
            var bl = prism(clipFloor(prof), [-(z0 + depth), 0], [-z0, hh], -half / 2, half / 2, { cell: draft ? 1.2 : 0.5, low: 0.6, high: 0.6 });
            M.add('phone', 'caddy', trim, [-1, 1].map(function (s) { return edgewise(bl, s * (gap + half) / 2); }));
            var ph = brickOf(PHONE.w, PHONE.h, PHONE.t, 4);
            things.push(thing('Phone', COLORS[C.graphite][1], shift(ph, [0, seat + 0.05 + PHONE.t / 2 * Math.sin(lean), sx - 0.0], -PHONE.lean, 0, 0), [0, 160 * Math.cos(lean), -160 * Math.sin(lean)]));
          }
        }
        function clipFloor(f) { return function (u, v) { return Math.max(f(u, v), -v); }; }
        function pen(x, z, y, i) { return thing('Pen', COLORS[[C.coral, C.mustard, C.teal, C.plum][i % 4]][1], shift(merge([can(4.6, 120), shift(lathe([[4.4, 0], [1, 14], [0.4, 18]], 24), [0, 119.9, 0])]), [x, y, z]), [0, 160, 0]); }
        function pens(x, z, r, y) { for (var q = 0; q < 3; q++) things.push(pen(x + (r - 7) * 0.6 * Math.cos(q * 2.1), z + (r - 7) * 0.6 * Math.sin(q * 2.1), y, q)); }
        if (p.base === 2) { var Of = wheel ? soft([[0, 0]], W / 2, 2) : held(bodyOf(3), function (u, v) { return joined && -v > zf - 0.3; }), e = p.ext + deep; M.add('base', 'caddy', trim, hoop(Of, 0, [[-1.2, 0], [e - 0.6, 0], [e, 0.6], [e, 2.4], [deep + 0.2, Math.min(2.4 + p.ext * 0.35, 9)], [-1.2, Math.min(2.4 + p.ext * 0.35, 9)]])); }
        if (p.comb) { // a standing comb beside the body: cables snap in from the top
          var cd = p.cableD, cn = p.combN, pitch = cd + 4.5, ch = Math.max(p.combH, cd * 2 + 10), cw = cn * pitch + 4, seatY = ch - cd * 1.9 - 1.5;
          var full = snapSlot(cd + 0.4, cd * 0.78, ch - seatY), X0 = W / 2 + 2 - Math.min(3.4, w - 0.5), g = function (u, v) { var q = clamp(Math.round((u - 4 - pitch / 2) / pitch), 0, cn - 1) * pitch + 4 + pitch / 2; return Math.max(box2(cw / 2, ch / 2, 2.5)(u - cw / 2, v - ch / 2), -full(u - q, v - seatY)); };
          var plate = prism(function (u, v) { return Math.min(g(u, v), u < 6 ? box2(5, ch / 2, 0.3)(u, v - ch / 2) : 99); }, [-5, 0], [cw, ch], -7, 7, { cell: draft ? 0.8 : 0.35, low: 0.5, high: 0.5 });
          var zc = wheel ? 0 : -D / 2 + Math.min(D / 2, 16);
          M.add('comb', 'caddy', trim, (p.comb === 2 ? [1, -1] : [1]).map(function (s) { var q = upright(plate, 0); return shift(q, [s * (X0 + 3), 0, zc], 0, s < 0 ? 180 : 0, 0); }));
          for (var s = 1; s >= (p.comb === 2 ? -1 : 1); s -= 2) for (i = 0; i < cn; i += 2) things.push(thing('Cable', COLORS[i % 4 ? C.coral : C.graphite][1], shift(can(cd / 2, 60, 0.4), [s * (X0 + 3 + 4 + pitch * (i + 0.5)), seatY + cd / 2 + 0.2, zc - 30], 90, 0, 0), [0, 40, 0], { slim: shift(can(cd * 0.39 - 0.05, 60, 0.4), [s * (X0 + 3 + 4 + pitch * (i + 0.5)), seatY + cd / 2 + 0.2, zc - 30], 90, 0, 0) }));
        }
        if (sign) M.add('plate', front ? 'front' : 'caddy', trim, sign.plate).add('text', front ? 'front' : 'caddy', p.sign < 5 ? body : trim, sign.text);
        M.add('inside', 'caddy', inner, pads);
        M.L.things = things;
        return M;
      }
//#page
      function rowOnly(p) { return p.holder < 2; }
      window.MM_GENERATOR = organizePage({
        build: buildCaddy, code: 'MM-064', category: 'HOME // DESK and COUCH', title: 'Remote & Desk Caddy', fileName: 'Remote_Caddy', minFrame: 285, tilt: 14, view: [28, 24], table: 1.35, name: 'REMOTES', start: { skin: 2, deep: 0.8, base: 1 }, hint: 'Tap the caddy to make it hop',
        partNames: { caddy: 'Caddy', inside: 'Pocket floors', rim: 'Rim', base: 'Base', phone: 'Phone stand', comb: 'Cable comb', plate: 'Name plate', text: 'Name' },
        parameters: [
          choice('Caddy', 'holder', 'Layout', HOLDERS, 0), choice('Caddy', 'extra', 'In front', FRONTS, 1, { showIf: rowOnly }), choice('Caddy', 'base', 'Base', FEET, 0), choice('Cables', 'comb', 'Cable comb', COMBS, 1),
          slider('Size', 'slots', 'Pockets', '', 1, 6, 1, 3), slider('Size', 'sw', 'Pocket width (remote width + 3)', ' mm', 22, 110, 1, 52), slider('Size', 'sd', 'Pocket depth (remote thickness + 3)', ' mm', 12, 60, 1, 27), slider('Size', 'hgt', 'Height at the back', ' mm', 45, 180, 1, 104), slider('Size', 'front', 'Height at the front', ' mm', 20, 140, 1, 62), slider('Size', 'hub', 'Middle cup width', ' mm', 20, 90, 1, 44, { showIf: function (p) { return p.holder === 2; } }),
          slider('In front', 'extraD', 'Depth of the front part', ' mm', 16, 70, 1, 40, { showIf: function (p) { return p.holder < 2 && p.extra > 0 && p.extra !== 4; } }), slider('In front', 'extraH', 'Height of the front part', ' mm', 14, 90, 1, 34, { showIf: function (p) { return p.holder < 2 && p.extra > 0 && p.extra !== 4; } }), slider('In front', 'slack', 'Phone slot clearance (11 mm phone)', ' mm', 0.6, 6, 0.2, 2, { showIf: function (p) { return p.holder < 2 && p.extra === 4; } }),
          slider('Cables', 'combN', 'Comb slots', '', 1, 6, 1, 3, { showIf: function (p) { return p.comb > 0; } }), slider('Cables', 'cableD', 'Cable thickness', ' mm', 3, 9, 0.5, 4.5, { showIf: function (p) { return p.comb > 0; } }), slider('Cables', 'combH', 'Comb height', ' mm', 16, 60, 1, 30, { showIf: function (p) { return p.comb > 0; } }),
          slider('Body', 'corner', 'Corner roundness', ' mm', 2, 24, 0.5, 10), slider('Body', 'bowl', 'Rounded pocket floors', ' mm', 0, 8, 0.5, 3), slider('Body', 'wall', 'Wall thickness', ' mm', 1.8, 5, 0.2, 2.6), slider('Body', 'floorT', 'Floor thickness', ' mm', 1.6, 8, 0.2, 2.4), slider('Body', 'ext', 'Wide foot sticks out', ' mm', 4, 30, 1, 14, { showIf: function (p) { return p.base === 2; } })
        ],
        looks: [
          look('Scandi trio', 0, { base: 1 }), look('Terracotta pair', 1, { slots: 2, extra: 2, comb: 0, rim: 1 }), look('Midnight cinema', 2, { slots: 3, sw: 52, extra: 0, sign: 4, comb: 2, rim: 2, base: 2 }), look('Garden desk', 3, { slots: 2, extra: 3, extraD: 40, extraH: 46, rim: 4, comb: 1 }), look('Candy wheel', 4, { holder: 2, slots: 5, sw: 50, rim: 1, comb: 0, hgt: 110, front: 74 }), look('Gamer dock', 5, { slots: 2, sw: 100, sd: 52, hgt: 96, front: 60, extra: 4, comb: 1, base: 1, rim: 2 }),
          look('Woven sofa caddy', 6, { slots: 4, extra: 5, extraD: 48, comb: 0, rim: 4, deep: 1.6 }), look('Honey hive', 7, { holder: 1, slots: 3, extra: 0, hgt: 120, front: 60, comb: 0, rim: 1 }), look('Lilac twist wheel', 8, { holder: 2, slots: 4, sw: 56, comb: 0, rim: 3 }), look('Seaside bedside', 9, { slots: 1, sw: 60, extra: 4, comb: 1, rim: 1 }), look('Cabin lodge', 10, { slots: 3, extra: 1, sign: 1, rim: 0, base: 1, comb: 1 }), look('Mermaid scales', 11, { slots: 3, extra: 2, rim: 3, comb: 0 })
        ],
        cats: [
          { key: 'holder', label: 'Layout', items: HOLDERS, with: { extra: 0, comb: 0, slots: 4 }, view: [24, 42] }, { key: 'extra', label: 'In front', items: FRONTS, with: { comb: 0, slots: 2 }, view: [30, 40], show: rowOnly }, { key: 'base', label: 'Base', items: FEET, with: { extra: 0, comb: 0, slots: 1, hgt: 60, front: 40, sw: 60 }, view: [28, 12] }, { key: 'comb', label: 'Cable comb', items: COMBS, with: { extra: 0, slots: 1, hgt: 60, front: 40, combN: 3 }, view: [18, 22] }
        ],
        flat: { slots: 1, sw: 74, sd: 40, hgt: 62, front: 54, extra: 0, comb: 0 }
      });
