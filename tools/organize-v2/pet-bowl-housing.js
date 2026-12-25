      // =======================================================================
      // Pet Bowl Housing (source: tools/organize-v2/pet-bowl-housing.js): a holder for the bowl you already have, one or two. The low one is a block with a pocket cut to the bowl.
      // The raised stand is hollow and prints upside down on its table top, so its walls, arches and slanted feet need no supports.
      // =======================================================================
      var HOLDERS = ['Low holder', 'Raised stand'], HOLDS = ['Rim on the edge', 'Sunk in, flush', 'Half deep'], LEGS = ['Arches', 'Four legs', 'Scallops', 'Points', 'Closed'], EMBLEMS = ['None', 'Paw', 'Bone', 'Fish', 'Heart', 'Star', 'Crown', 'Bolt'];
      var PET_SHAPES = SHAPES.slice(0, 6).concat(['Cat head', 'Bear head', 'Bone', 'Fish', 'Paw']), FEET = ['None', 'Coloured', 'Wide, hard to tip'];
      var TOP = 5; // table top of the raised stand
      function bone2(a, r) { return function (u, v) { u = Math.abs(u); v = Math.abs(v); return Math.min(Math.hypot(u - a, v - r * 0.72) - r, box2(a, r * 0.72, 0.1)(u, v)); }; } // a: half the way between the knobs, r: their radius
      function emblemOf(k) { return k === 2 ? bone2(0.62, 0.34) : k === 3 ? or2(at2(ell2([0, 0], [0.62, 0.42]), -0.28, 0), poly2([[0.2, 0], [0.92, 0.5], [0.74, 0], [0.92, -0.5]].reverse())) : k === 6 ? or2(poly2([[-0.8, -0.6], [0.8, -0.6], [0.95, 0.45], [0.45, 0], [0, 0.72], [-0.45, 0], [-0.95, 0.45]]), at2(disc2(0.2), 0, 0.74), sym2(at2(disc2(0.18), 0.88, 0.46))) : SIGNS[EMBLEMS[k]]; }
      function mirrored(o) { // front and back swapped, for what is built upside down
        return finish({ P: o.P.map(function (p) { return [p[0], -p[1]]; }).reverse(), N: o.N.map(function (n) { return [n[0], -n[1]]; }).reverse(), side: o.side, t: o.t, lens: o.lens, r: o.r }, function (d) { return mirrored(o.inset(d)); });
      }
      function traced(f, a, b, step) { // a smooth outline from a distance function, for shapes that are not convex
        var l = trace(f, [-a - 2, -b - 2], [a + 2, b + 2], 1.5).sort(function (p, q) { return Math.abs(area2(q)) - Math.abs(area2(p)); })[0], P = resample(l, Math.min(step, 2.4)), i, n = P.length;
        for (var k = 0; k < 6; k++) P = P.map(function (p, i) { var x = P[(i + n - 1) % n], y = P[(i + 1) % n]; return [(x[0] + 2 * p[0] + y[0]) / 4, (x[1] + 2 * p[1] + y[1]) / 4]; });
        return contour(P);
      }
      // The outline around the bowls, flat: how wide the straight part in the middle of the front has to be
      function petShape(kind, w, d, r, step, flat) {
        var a = w / 2, b = d / 2, O, s, blend = function (l, k) { return function (u, v) { var m = l[0](u, v); for (var i = 1; i < l.length; i++) m = smin(m, l[i](u, v), k); return m; }; };
        if (kind < 6) {
          O = shapeOf(kind, w, d, r, step);
          for (s = 0; flat && s < b * 0.3; s += 0.5) { // cut the front back until the plate fits on it
            var X = clipHalf(O.P, 0, 1, -b + s + 0.05).map(function (p) { return p[0]; }), chord = X.length ? Math.max.apply(null, X) - Math.min.apply(null, X) : 0;
            if (chord >= flat + 16) return s < 0.3 ? O : rounded(tidy(clipHalf(O.P, 0, -1, b - s), 0.4), 8, step);
          }
          return O;
        }
        var e = Math.min(a, b) * 0.92, main = box2(a, b, e), more = [];
        if (kind === 6) more = [-1, 1].map(function (t) { return function (u, v) { return poly2([[-b * 0.36, 0], [b * 0.36, 0], [b * 0.2, b * 0.62], [b * 0.1, b * 0.66]])((u - t * (a - b * 0.46)) * t, v - b * 0.62) - 8; }; });
        if (kind === 7) more = [-1, 1].map(function (t) { return at2(disc2(b * 0.36), t * (a - b * 0.36), b * 0.78); });
        if (kind === 8) { main = box2(a, b, Math.min(12, b * 0.3)); more = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(function (c) { return at2(disc2(b * 0.52), c[0] * (a + b * 0.12), c[1] * b * 0.66); }); }
        if (kind === 9) more = [function (u, v) { return poly2([[a - b * 0.3, -b * 0.2], [a + b * 0.55, -b * 0.66], [a + b * 0.4, 0], [a + b * 0.55, b * 0.66], [a - b * 0.3, b * 0.2]])(u, v) - 8; }];
        if (kind === 10) more = [-1.5, -0.5, 0.5, 1.5].map(function (t) { return at2(ell2([0, 0], [b * 0.23, b * 0.31]), t * Math.min(a * 0.52, b * 0.56), b * (Math.abs(t) > 1 ? 0.98 : 1.2)); });
        var f = blend([main].concat(more), 9), g = f;
        if (flat && kind !== 8) { s = Math.max(0, e - Math.sqrt(Math.max(0, e * e - Math.pow(Math.max(0, flat / 2 + 6 - (a - e)), 2)))); g = function (u, v) { return -smin(-f(u, v), v + b - Math.min(s, b * 0.3), 6); }; }
        return traced(g, a + b * 0.8, b * 1.7, step);
      }
      function flatOf(O) { var X = O.P.filter(function (q) { return q[1] < O.lo[1] + 0.25; }).map(function (q) { return q[0]; }); return Math.max.apply(null, X) - Math.min.apply(null, X); } // how wide the straight front is
      // The bowl: radius under the rim w, of the bottom b, of the rim R, height h, thickness of the rim lip. up(y): its radius y mm above the bottom
      function bowlOf(R, w, b, h, lip, round) {
        w = Math.min(w, R); b = Math.min(b, w - 1); lip = R - w > 2.6 ? Math.min(lip, h * 0.4) : 0;
        var q = round / 100, h1 = h - lip;
        return { R: lip ? R : w, w: w, b: b, h: h, lip: lip, h1: h1, up: function (y) { var t = clamp(y / h1, 0, 1); return b + (w - b) * ((1 - q) * t + q * Math.sqrt(1 - (1 - t) * (1 - t))); } };
      }
      function bowlTris(B, n) { // the bowl itself, hollow
        var o = [[B.b - 1, 0]], m = 14, i, wall = 2.4;
        for (i = 0; i <= m; i++) { var y = 0.6 + (B.h1 - 0.6) * i / m; o.push([B.up(y - 0.6), y]); }
        if (B.lip) o.push([B.R, B.h1], [B.R, B.h - 0.8], [B.R - 0.8, B.h]); else o.push([B.w, B.h]);
        for (i = m; i >= 0; i--) { y = wall + (B.h - wall) * i / m; o.push([Math.max(1, B.up(Math.min(y, B.h1) - 0.6) - wall), y]); }
        return lathe(o, n);
      }
      function buildBowls(p, draft) {
        var M = new Model(), body = tint(p.cBody, C.chalk), trim = tint(p.cTrim, C.oak), inner = tint(p.cIn, C.oat), low = p.kind === 0, c = p.clear / 2, deep = p.skin ? p.deep : 0, step = draft ? 2.4 : 1, N = draft ? 72 : 144, things = [], checks = [], turn = {}, k;
        var bowls = [bowlOf(p.rimW / 2, p.under / 2, p.bottom / 2, p.high, p.lipT, p.belly)]; if (p.count === 2) { k = p.second / 100; bowls.push(bowlOf(p.rimW / 2 * k, p.under / 2 * k, p.bottom / 2 * k, p.high * k, p.lipT, p.belly)); }
        var apart = p.count === 2 && p.join === 1, moat = low && !apart ? p.moat : 0, tilt = low ? 0 : p.tilt / 360 * TAU, wall = p.wall, HL = 0, L0 = 0, hold = p.hold;
        function circ(x, y, r, bump) { var o = []; for (var i = 0; i < N; i++) { var a = i / N * TAU, g = bump ? Math.pow(Math.max(0, 1 - Math.pow(Math.min(Math.abs(Math.cos(a)) * r, 99) / 15, 2)), 1.5) : 0, q = r + (bump || 0) * g; o.push([x + q * Math.cos(a), y, -q * Math.sin(a)]); } return o; } // bump: finger notches at the front and the back
        // ---- how each bowl is held ----
        bowls.forEach(function (B) {
          B.rim = B.lip > 0 && B.R - B.w - c > 1.2; // there is a lip to hang it by
          if (low) {
            B.need = Math.max(B.R + 1, B.w + c + 3.2); B.depth = hold === 2 ? B.h * 0.5 : hold === 1 ? B.h + (B.rim ? 0.6 : 0) : B.rim ? B.h1 + 0.6 : B.h - Math.min(8, B.h * 0.3); B.hang = B.rim && hold < 2 ? 0.6 : 0;
            if (hold === 1) B.need = B.R + c + 14.5; else if (B.rim && hold === 2) B.need = Math.max(B.up(B.depth) + c + 3.2, B.R - 4);
            HL = Math.max(HL, B.depth);
          } else {
            B.hole = B.w + c; B.need = B.rim ? Math.max(B.R + 0.5, B.hole + wall + 2) : B.hole + 3 + wall + 1.5; B.at = B.rim ? -B.h1 + 0.06 : 0;
            if (!B.rim) { // no lip: a sleeve with a ledge below the table top, and the bowl as deep as it goes
              var yb = Math.max(4, B.h - 8 - (B.hole - B.b)), ledge = Math.min(B.hole - 8, B.hole - B.b + 9), best = -1e9; B.yb = yb; B.ledge = ledge;
              for (var y = 0; y <= B.h1; y += 0.5) best = Math.max(best, -(yb + B.hole - B.up(y) - 0.2) - y); // the cone at depth yb + s has radius hole - s
              B.at = best + 0.1; B.low = yb + ledge + 2;
            }
            var under = Math.max(-B.at, B.low || 0); L0 = Math.max(L0, under + 4 + B.b * Math.tan(tilt), p.tall);
          }
        });
        // ---- the places ---- one body for both bowls, or a body for each with a bone that links them
        var bodies = apart ? bowls.map(function (B, i) { return { bone: i ? 'right' : 'left', bowls: [B], peg: i ? -1 : 1 }; }) : [{ bone: 'stand', bowls: bowls }], text = readName(p), edge = p.edge;
        if (!apart && bowls.length === 2) { var g = bowls[0].need + bowls[1].need + p.gap; bowls[0].x = -g / 2 + (bowls[0].need - bowls[1].need) / 2; bowls[1].x = bowls[0].x + g; } else bowls.forEach(function (B) { B.x = 0; });
        var F = low ? p.lift + 3 : 0, H = F + HL, high = low ? H + moat : L0, strip = [0, 4, 8, 5, 12][p.rim];
        bodies.forEach(function (Q, qi) {
          var ws = p.sign && text && !qi ? words(text, p.font, p.signH, 1e4) : null, em = p.emblem ? p.signH + 6 : 0, l = 0, r = 0, dd = 0, i;
          Q.bowls.forEach(function (B) { l = Math.min(l, B.x - B.need); r = Math.max(r, B.x + B.need); dd = Math.max(dd, B.need * 2); });
          var W = r - l + 2 * edge + (moat ? 13 : 0), D = dd + 2 * edge + (moat ? 13 : 0), flat = Math.min((ws ? ws.w + 14 + (em ? 2 * em + 10 : 0) : em) || 0, W * 0.8), O, cr, ok = false;
          var outline = function (st) { var o = petShape(p.shape, W, D, cr, st, flat), less = ws ? Math.min(ws.w + 14, W * 0.8) : 0; return less && less < flat && flatOf(o) < flat ? petShape(p.shape, W, D, cr, st, less) : o; }; // no room for the emblems: just the name
          for (i = 0; i < 60 && !ok; i++) {
            cr = Math.min(p.corner, W / 2 - 2, D / 2 - 2); O = outline(draft ? 3 : 2); var I = O.inset(moat ? 7.5 : low ? 1 : 0.8).P;
            ok = Q.bowls.every(function (B) { for (var j = 0; j < 40; j++) { var a = j / 40 * TAU; if (!inside2([B.x + B.need * Math.cos(a), B.need * Math.sin(a)], I)) return false; } return true; });
            if (ok && Q.peg) { var B0 = Q.bowls[0], px = Math.max(B0.R + 9.5, B0.need + (hold === 1 && low ? -4 : 1)); Q.px = Q.peg * px; for (var j = 0; j < 16; j++) if (!inside2([Q.px + 6.4 * Math.cos(j / 16 * TAU), 6.4 * Math.sin(j / 16 * TAU)], I)) ok = false; }
            if (!ok) { W += 5; D += 5; }
          }
          step = Math.max(draft ? 2.4 : 1, (W + D) / 320); O = outline(step); Q.O = O; Q.W = W; Q.D = D; Q.ok = ok; Q.zf = -Math.min.apply(null, O.P.filter(function (q) { return Math.abs(q[0]) < Math.max(4, flat * 0.3); }).map(function (q) { return q[1]; })); Q.flat = flat && flatOf(O);
          if (!ok) checks.push(['the outline goes around the bowl', false, 'too small']);
        });
        if (apart) { var s = 2 * deep + 5 + (low && p.foot === 2 ? 22 : 0), a = bodies[0], b = bodies[1], w = a.O.hi[0] - b.O.lo[0] + s; a.x = -w / 2; b.x = w / 2; } else bodies[0].x = 0;
        // ---- the bodies ----
        bodies.forEach(function (Q, qi) {
          var O = Q.O, frontH = low ? H : L0 - Q.zf * Math.tan(tilt), rimH = p.rim ? (low ? 4 : strip) : 0, place, sg = null, openFront = 1;
          // name and emblem, on the front as it stands (the raised stand is measured down from its table top)
          var room = low ? high - 1 - rimH - (p.foot ? 6 : 0) : Math.min(frontH - rimH - 2, p.signH + 11), yc = low ? (p.foot ? 6 : 0) + room / 2 + 0.5 : -(rimH + 1 + room / 2), calm = 0, marks = [], er = Math.min(p.signH * 0.62 + 2, room / 2 - 1.5);
          if (p.sign && text && !qi) { sg = signOn({ kind: p.sign, text: text, font: p.font, h: p.signH, room: [Math.min(Q.flat - 2, Q.W - 6) - (p.emblem && Q.flat > 90 + 4 * er ? 2 * er * 2 + 8 : 0), room], at: [0, yc, Q.zf], draft: draft }); calm = sg.w / 2; }
          if (p.emblem && er > 3.5) marks = sg && sg.w ? [-1, 1].map(function (s) { return s * (sg.w / 2 + er + 4); }) : [0];
          if (marks.length && marks[marks.length - 1] + er > Q.flat / 2 + 2) marks = [];
          if (marks.length) calm = Math.max(calm, marks[marks.length - 1] + er);
          var hasFront = calm > 0, half = hasFront ? Math.max(sg && sg.h ? sg.h / 2 : 0, marks.length ? er : 0) : 0;
          function quiet(u, front, y) { return hasFront && front > Q.zf - 1.2 ? smooth(0, 1.4, Math.max(Math.abs(u) - calm - (p.sign === 4 ? 6 : 1), Math.abs(y - yc) - half)) : 1; }
          if (low) {
            var holes = Q.bowls.map(function (B) {
              var R = [], n = B.lip && hold === 1 ? 11 : hold === 1 ? 11 : 0, y1 = H, y0 = H - B.depth, m = draft ? 14 : 24, j, sunk = hold === 1 && B.rim, yt = sunk ? H - B.lip : H, rr = function (y) { return B.up(y - y0 - B.hang) + c; };
              function bump(y, r0) { var full = n * smooth(24, 12, H - y); if (n) full = n * clamp((26 - (H - y)) / 13, 0, 1); return sunk ? Math.max(0, full + Math.max(0, B.R - B.w) * (full > n - 0.01 && y < yt + 0.01 && r0 < B.R ? 1 : full / n)) : full; }
              if (sunk) R.push(circ(B.x, H, B.R + c + 0.6, n), circ(B.x, H - 0.6, B.R + c, n), circ(B.x, yt, B.R + c, n)); else R.push(circ(B.x, H, rr(H) + 0.8, n), circ(B.x, H - 0.8, rr(H - 0.8), bump(H - 0.8, 0)));
              for (j = sunk ? 0 : 1; j <= m; j++) { var y = y0 + ((sunk ? yt : H - 0.8) - y0) * (1 - j / m) * (1 - j / m); R.push(circ(B.x, y, rr(y), bump(y, rr(y)))); }
              return { rings: R };
            });
            if (Q.peg) holes.push({ rings: pocket(moved(rounded(ngon(24, 3.3), 1, 2, 0.4), Q.px, 0), H, H - 9, 0.5, 0) });
            var pk = holes; if (moat) { pk = pocket(O.inset(3), high, H, 0.6, 3.5); pk = [{ rings: pk, holes: holes }]; }
            M.add('base', Q.bone, body, shift(shell({ O: O, H: high, skin: p.skin, deep: deep, size: p.size, pockets: pk, draft: draft, calm: function (i, y) { return quiet(O.P[i][0], -O.P[i][1], y); } }), [Q.x, 0, 0]));
            if (p.rim) M.add('rim', Q.bone, trim, rimOf(p.rim, O, high, deep, 3).map(function (t) { return shift(t, [Q.x, 0, 0]); }));
            if (p.foot === 1) M.add('foot', Q.bone, trim, shift(plinth(O, 5, deep), [Q.x, 0, 0]));
            if (p.foot === 2) M.add('foot', Q.bone, trim, shift(hoop(O, 0, [[-1.2, 0], [deep + 11.4, 0], [deep + 12, 0.6], [deep + 12, 1.6], [deep + 11, 2.4], [deep + 1.6, 4.4], [deep + 0.4, 6], [-1.2, 6]]), [Q.x, 0, 0]));
            place = function (t) { return shift(t, [Q.x, 0, 0]); };
          } else {
            // upside down: y runs from the table top (0) to the feet, the front is at the back
            var U = mirrored(O), T = Math.tan(tilt), len = function (v) { return L0 - v * T; }, openH = p.open / 100, stop = rimH + TOP + 5 + (hasFront ? room : 0), long = Q.W > Q.D * 1.5;
            var foot = function (u, v) { // where the wall ends: its length less the opening
              var fr = Math.abs(v) / (Q.D / 2), si = Math.abs(u) / (Q.W / 2), full = len(v), best = 0, front = fr >= si, x = front ? si / fr : fr / si, leg = Math.min(0.4, 17 / (front ? Q.W : Q.D) * 2); // x: 0 in the middle of a side, 1 at the corner
              function gate(t, max) { // t: -1 to 1 across an opening
                t = Math.abs(t); if (t >= 1 || max < 3) return; var q = p.legs === 1 ? Math.min(1, (1 - t) * 5) : p.legs === 3 ? 1 - t : p.legs === 0 ? Math.sqrt(1 - t * t) : 0; best = Math.max(best, q * max);
              }
              if (p.legs === 4) return full;
              var upTo = Math.max(0, full - (v > 0 || !hasFront ? (v > 0 && hasFront ? stop : TOP + rimH + 6) : TOP + rimH + 6)) * openH;
              if (p.legs === 2) { var per = U.L / Math.max(4, Math.round(U.L / 42)), z = v > 0 && hasFront ? upTo : Math.min(upTo, Math.max(0, full - TOP - rimH - 6)); return { per: per, up: Math.min(z, per * 0.5) }; }
              if (front && long) gate((x - (1 - leg * 0.6) / 2) / ((1 - leg * 1.4) / 2), upTo); else gate(x / (1 - leg), front ? upTo : Math.max(0, full - TOP - rimH - 6) * openH);
              return full - best;
            };
            var ends = U.P.map(function (q, i) { var e = foot(q[0], q[1]); if (typeof e === 'number') return e; return len(q[1]) - e.up * Math.pow(Math.max(0, Math.abs(Math.sin(U.S[i] / e.per * Math.PI)) - 0.3) / 0.7, 0.7); });
            var tallest = Math.max.apply(null, ends), endAt = function (u, v, i) { return ends[i] - (v - U.P[i][1]) * T; }, rows = [U.push(0, -0.6)];
            // the surface follows the wall up to where it ends; wallRings wants its top as a function of the place
            var key = {}; U.P.forEach(function (q, i) { key[q[0] + ',' + q[1]] = ends[i]; });
            rows = rows.concat(wallRings(U, 0.6, function (u, v) { return key[u + ',' + v] - 0.6; }, Math.max(draft ? 1.6 : 0.8, tallest / (draft ? 60 : 110)), function (i, y) { return deep ? deep * skinOf(p.skin, U.S[i], y, U.L, tallest, p.size) * smooth(0.6, 1.8, y - (p.rim ? 0 : 0.4)) * smooth(0.6, 2.6, ends[i] - y) * quiet(U.P[i][0], U.P[i][1], -y) : 0; }));
            rows.push(U.push(endAt, -0.5));
            var V = U.inset(wall), inn = [V.push(endAt, -0.5), V.push(function (u, v, i) { return endAt(u, v, i) - 0.6; }, 0), V.push(TOP + 3, 0), V.push(TOP, -3)].map(function (r) { return untwist3(r, wall); }), tops = [], outs = [];
            var walls = [band(rows.concat(inn))];
            Q.bowls.forEach(function (B) { var r = [circ(B.x, TOP, B.hole), circ(B.x, 0.8, B.hole), circ(B.x, 0, B.hole + 0.8)]; walls.push(band(r)); tops.push(r[0]); outs.push(r[2]); });
            if (Q.peg) { var pr = pocket(moved(rounded(ngon(24, 3.3), 1, 2, 0.4), Q.px, 0), TOP, 0, 0, 0); walls.push(band(pr)); tops.push(pr[0]); outs.push(pr[pr.length - 1]); }
            walls.push(face([inn[inn.length - 1]].concat(tops), true), face([rows[0]].concat(outs), false));
            place = function (t) { return shift(t, [Q.x, L0 * Math.cos(tilt), 0], p.tilt, 0, 0); };
            var flip = function (t) { return place(shift(t, [0, 0, 0], 180, 0, 0)); };
            M.add('base', Q.bone, body, flip(merge(walls)));
            if (p.rim) M.add('rim', Q.bone, trim, flip(hoop(U, 0, [[-1.2, 0.7], [-0.5, 0], [deep + 0.5, 0], [deep + 1.1, 0.6], [deep + 1.1, strip - 1], [deep + 0.3, strip], [-1.2, strip]])));
            Q.bowls.forEach(function (B) { if (!B.rim) M.add('sleeve', Q.bone, inner, flip(hoop(moved(soft([[0, 0]], B.hole, 4, 0.08), B.x, 0), 0, [[0, TOP - 2], [3, TOP - 2], [3, B.yb + 1.2], [3 - B.ledge, B.yb + 1.2 + B.ledge], [-B.ledge, B.yb + B.ledge], [0, B.yb]]))); });
            turn[Q.bone] = [180 - p.tilt, 0, 0];
          }
          if (sg && sg.w) M.add('plate', Q.bone, trim, sg.plate.map(place)).add('text', Q.bone, p.sign < 5 ? body : trim, sg.text.map(place));
          if (marks.length) { var ef = emblemOf(p.emblem); M.add('emblem', Q.bone, inner, marks.map(function (x) { return place(shift(prism(function (u, v) { return ef(u / er, v / er) * er; }, [-er * 1.05, -er * 1.05], [er * 1.05, er * 1.05], -0.8, 1.4, { cell: draft ? 0.6 : 0.3, low: 0, high: 0.6 }), [x, yc, Q.zf], 90, 0, 0)); })); }
          Q.bowls.forEach(function (B) {
            var y = low ? H - B.depth + (B.hang ? B.hang : 0) + 0.06 : B.at, at = function (t) { return place(shift(t, [B.x, y, 0])); }, st = B === bowls[0], far = B.h + 30;
            things.push(thing('Bowl', '#cdd3d6', at(bowlTris(B, 64)), [0, far * Math.cos(tilt), far * Math.sin(tilt)], { bone: Q.bone, g: 60 + B.w * B.w * B.h * 0.0009 }));
            things.push(thing(st ? 'Food' : 'Water', st ? '#a8703f' : '#7fc4e8', at(shift(can(B.up(B.h1 * 0.66) - 3.2, 3, 0.5), [0, B.h1 * 0.66, 0])), null, { deco: true, bone: Q.bone }));
          });
          if (!low) checks.push(['the bowl stays off the floor', L0 - Q.bowls.reduce(function (m, B) { return Math.max(m, -B.at + B.b * Math.tan(tilt)); }, 0) > 2, '']);
        });
        if (apart) { // the bone: its pegs drop into both bodies
          var A = bodies[0], Z = bodies[1], x0 = A.x + A.px, x1 = Z.x + Z.px, hl = (x1 - x0) / 2, y2 = low ? H + (p.rim ? 0.5 : 0.05) : 0.05, pl = low ? 8 : TOP - 0.4;
          var bn = [prism(bone2(hl, 6), [-hl - 7, -11], [hl + 7, 11], 0, 5, { cell: draft ? 0.8 : 0.4, low: 0.4, high: 1.2 })].concat([-1, 1].map(function (s) { return shift(lathe([[2.3, -pl], [3, -pl + 0.8], [3, 0.8]], 28), [s * hl, 0, 0]); }));
          M.add('link', 'link', trim, bn.map(function (t) { t = shift(t, [(x0 + x1) / 2, y2, 0]); return low ? t : shift(t, [0, L0 * Math.cos(tilt), 0], p.tilt, 0, 0); })); turn.link = [180 - (low ? 0 : p.tilt), 0, 0]; M.L.parts = true;
        }
        M.L.things = things; M.L.checks = checks; plateUp(M, turn, null, 250);
        return M;
      }
      function untwist3(r, b) { return untwist(r.map(function (q) { return [q[0], -q[2], q[1]]; }), b).map(function (q, i) { return [q[0], q[2] === undefined ? r[i][1] : q[2], -q[1]]; }); }
//#page
      function only(k) { return function (p) { return p.kind === k; }; }
      function both(k) { return function (p) { return p.count === 2 && (k === undefined || p.join === k); }; }
      window.MM_GENERATOR = organizePage({
        build: buildBowls, code: 'MM-112', category: 'HOME // PETS', title: 'Pet Bowl Housing', fileName: 'Pet_Bowl_Housing', minFrame: 200, plate: true, tilt: 16, view: [22, 24], table: 1.3, name: 'BUDDY', start: { sign: 1, signH: 16, rim: 1 }, hint: 'Tap a piece to make it hop',
        partNames: { base: 'Holder', rim: 'Rim', foot: 'Foot ring', sleeve: 'Bowl sleeve', link: 'Bone link', emblem: 'Emblem', plate: 'Name plate', text: 'Name' },
        parameters: [
          slider('Your bowl', 'rimW', 'Width across the rim', ' mm', 70, 260, 1, 140), slider('Your bowl', 'under', 'Width just under the rim', ' mm', 60, 250, 1, 128), slider('Your bowl', 'bottom', 'Width of the bottom', ' mm', 40, 240, 1, 100), slider('Your bowl', 'high', 'Bowl height', ' mm', 25, 110, 1, 45), slider('Your bowl', 'lipT', 'Thickness of the rim', ' mm', 2, 12, 0.5, 4), slider('Your bowl', 'belly', 'Roundness of its sides', ' %', 0, 100, 5, 50), slider('Your bowl', 'clear', 'Room around the bowl', ' mm', 0.6, 4, 0.1, 1.6),
          choice('Holder', 'kind', 'Holder', HOLDERS, 0), slider('Holder', 'count', 'Bowls', '', 1, 2, 1, 1), choice('Holder', 'hold', 'How the bowl sits', HOLDS, 0, { showIf: only(0) }), slider('Holder', 'lift', 'Raised by', ' mm', 0, 60, 1, 0, { showIf: only(0) }), slider('Holder', 'moat', 'Edge that catches spills', ' mm', 0, 12, 1, 0, { showIf: function (p) { return p.kind === 0 && !(p.count === 2 && p.join === 1); } }),
          slider('Holder', 'tall', 'Height at the back at least', ' mm', 50, 220, 1, 90, { showIf: only(1) }), slider('Holder', 'tilt', 'Leans to the pet', '\u00b0', 0, 15, 1, 0, { showIf: only(1) }), choice('Holder', 'legs', 'Openings', LEGS, 0, { showIf: only(1) }), slider('Holder', 'open', 'Height of the openings', ' %', 20, 100, 5, 80, { showIf: function (p) { return p.kind === 1 && p.legs !== 4; } }), slider('Holder', 'wall', 'Wall thickness', ' mm', 2.4, 6, 0.2, 3.6, { showIf: only(1) }),
          slider('Two bowls', 'second', 'Second bowl, size', ' %', 50, 120, 1, 100, { showIf: both() }), choice('Two bowls', 'join', 'Two bowls as', ['One piece', 'Two linked by a bone'], 0, { showIf: both() }), slider('Two bowls', 'gap', 'Space between the bowls', ' mm', 4, 80, 1, 14, { showIf: both(0) }),
          choice('Shape', 'shape', 'Shape', PET_SHAPES, 0), slider('Shape', 'edge', 'Room around the bowls', ' mm', 4, 40, 1, 10), slider('Shape', 'corner', 'Corner roundness', ' mm', 3, 80, 1, 30, { showIf: function (p) { return [0, 4, 5].indexOf(p.shape) >= 0; } }), choice('Shape', 'foot', 'Foot', FEET, 0, { showIf: only(0) }), choice('Shape', 'emblem', 'Emblem', EMBLEMS, 0)
        ],
        looks: [
          look('Scandi low', 0, { shape: 1 }), look('Terracotta round', 1, { shape: 2, foot: 1 }), look('Midnight stand', 2, { kind: 1, shape: 0, rim: 2, emblem: 6 }), look('Garden duo', 3, { count: 2, shape: 3, moat: 4, emblem: 1 }), look('Candy cat', 4, { shape: 6, hold: 0, emblem: 3, rimW: 120, under: 110, bottom: 84, high: 36 }), look('Gamer hex', 5, { shape: 4, corner: 8, emblem: 7, rim: 2 }),
          look('Rattan diner', 6, { kind: 1, count: 2, tall: 100, gap: 10, rimW: 116, under: 106, bottom: 84, emblem: 1 }), look('Honey bear', 7, { shape: 7, hold: 2 }), look('Lilac slant', 8, { kind: 1, tilt: 12, shape: 1, legs: 2, rimW: 130, under: 120, high: 36, emblem: 4 }), look('Seaside fish', 9, { shape: 9, emblem: 0, rimW: 110, under: 100, bottom: 80, high: 32 }), look('Cabin bone', 10, { shape: 8, foot: 1, emblem: 0 }), look('Mermaid pair', 11, { count: 2, join: 1, shape: 2, second: 90, emblem: 3 }),
          look('Big dog tower', 5, { kind: 1, legs: 1, tall: 200, rimW: 210, under: 196, bottom: 150, high: 70, wall: 5, signH: 24 }), look('Puppy paw', 1, { shape: 10, emblem: 0, cBody: C.sand, cTrim: C.walnut, skin: 0 }), look('Flush and calm', 0, { hold: 1, shape: 5, corner: 14, foot: 2, cBody: C.sage, cTrim: C.forest }), look('No-rim crock', 6, { kind: 1, legs: 3, rimW: 124, under: 124, bottom: 108, high: 60, cBody: C.denim, cTrim: C.chalk, skin: 2 })
        ],
        cats: [
          { key: 'kind', label: 'Holder', items: HOLDERS, with: { count: 1, sign: 0 }, view: [26, 16] }, { key: 'shape', label: 'Shape', items: PET_SHAPES, with: { kind: 0, count: 1, sign: 0 }, view: [0, 74] }, { key: 'hold', label: 'How the bowl sits', items: HOLDS, with: { kind: 0, count: 1, sign: 0 }, view: [20, 26], show: only(0) },
          { key: 'legs', label: 'Openings', items: LEGS, with: { kind: 1, count: 1, sign: 0, open: 80 }, view: [26, 8], show: only(1) }, { key: 'join', label: 'Two bowls as', items: ['One piece', 'Two linked by a bone'], with: { count: 2, sign: 0, kind: 0 }, view: [0, 60], show: both() }, { key: 'emblem', label: 'Emblem', items: EMBLEMS, with: { kind: 0, count: 1, sign: 0, signH: 22, lift: 10 }, view: [0, 8] }, { key: 'foot', label: 'Foot', items: FEET, with: { kind: 0, count: 1, sign: 0 }, view: [24, 14], show: only(0) }
        ],
        flat: { kind: 0, count: 1, sign: 0, rimW: 90, under: 80, bottom: 66, high: 45, shape: 0, edge: 6 }, signOn: { sign: 5, rimW: 110, under: 100, bottom: 80, signH: 20 }
      });
