      // -----------------------------------------------------------------------
      // Shark Trophy: a shark leaping from the waves, peeking out of them, or swimming along
      // -----------------------------------------------------------------------
      var WARDROBE = [RACK.hat, RACK.eyewear, RACK.neck, UP_BACK, RACK.hold];
      var PAINTS = { fur: ['Skin', ['Sky', 'Silver', 'Teal', 'Blueberry']], belly: ['Tummy', 'Cream'], fin: ['Fins', ['Sky', 'Silver', 'Teal', 'Blueberry']], mark: ['Spots, stripes and gills', ['Blueberry', 'Liquorice', 'Mint', 'Sky']], sea: ['Waves', 'Teal'], foam: ['Foam', 'Cream'], base: ['Base', 'Gold'], iris: ['Eye rims', 'Cream'] };
      function buildShark(p, draft) {
        return figure(p, draft, PAINTS, p.species, WARDROBE, function (c) {
          var k = c.k, w = c.w, kind = Math.round(p.species), mode = Math.round(p.scene), fk = p.finSize / 100, sweep = p.sweep / 100, thick = p.finThick / 2, wet = mode < 2, square = p.baseShape >= 1, B = p.baseWide / 100 * 34, ph = wet ? p.plinth : 0, wh = p.waves / 100 * 3, wn = Math.round(p.waveCount), top = ph + (wet ? 9 : 0), more = [], turns = {}, legs = {}, tail = null, Y, Z, body, q, i;
          function rim(x, z, r) { var a = Math.abs(x), b = Math.abs(z); return square ? Math.hypot(Math.max(a - r + 10, 0), Math.max(b - r + 10, 0)) + Math.min(Math.max(a, b) - r + 10, 0) - 10 : Math.hypot(x, z) - r; }
          function dorsal(s) { return poly2([[-9 * s, -5], [8 * s, -5], [6.6 * s, 3 * s], [(0.5 - 5 * sweep) * s, 13.6 * s], [(-5 - 6 * sweep) * s, 16 * s], [-6.6 * s, 7 * s]]); }
          function fluke(s) { return poly2([[4 * s, -4 * s], [2 * s, 4 * s], [-5 * s, 15 * s], [-11 * s, 17 * s], [-7.6 * s, 5 * s], [-8 * s, 0], [-9 * s, -5 * s]]); }
          if (mode === 0) { Y = top + 25; Z = 3; body = any([ell([0, top + 9, -1], [16.4 * w, 22, 15 * w]), cap([0, top + 6, 0], [0, 4, -1], 15 * w, 15 * w)], 3); }
          else if (mode === 1) { Y = top + 3; Z = 3; body = cap([0, top + 2, -1], [0, 4, -2], 15 * w, 15 * w); }
          else { Y = 4; Z = 14; body = any([ell([0, 12, -8], [16.4 * w, 13, 25]), ell([0, 6, -6], [13 * w, 6.6, 22])], 4); tail = curve([[0, 10, -26, 9.4], [2, 7.4, -38, 6], [7, 5.4, -47, 3.4]], 5); }
          var cy = Y + 15 * k, wide = [1, 1.04, 0.96, 1.08][kind], headF = any([ell([0, cy, Z], [19 * k * wide, 15.4 * k, 16.4 * k]), ell([0, Y + 12 * k, Z + 11 * k], [12 * k, 8 * k, 11.4 * k])], 7), headL = [headF];
          if (kind === 2) headL.push(mirror(any([cap([8 * k, cy + 2 * k, Z + 3 * k], [23 * k, cy + 3.4 * k, Z + 4 * k], 8.4 * k, 6.6 * k)])));
          function flipper(up) { return up ? cap([13 * w, top + 19, 1], [27 * w, top + 31, 3], 5.4, 3) : any([ell([18 * w, top + 13, 2], [5, 11, 6.4]), cap([14 * w, top + 19, 1], [22.4 * w, top + 9, 4], 5.4, 3.8)], 2); }
          if (mode === 0) { var fp = Math.round(p.flippers); legs.legFL = side(flipper(fp === 2), -1); legs.legFR = flipper(fp >= 1); }
          if (mode === 2) { var pec = any([cap([13 * w, 6, 0], [27 * w, 3.2, -8], 5.4, 2.6), cap([13 * w, 5, -4], [23 * w, 3, -10], 4.6, 2.6)], 2); legs.legFL = side(pec, -1); legs.legFR = pec; }
          var fz = mode === 2 ? -10 : -13.4 * w, fy = mode === 0 ? top + 16 : mode === 1 ? top + 2 : 22;
          if (mode === 1) more.push({ id: 'fin', f: upPlate(dorsal(1.45 * fk), [0, top + 4, -20], thick + 0.4, 1.2), k: 1.6, color: c.paint('fin') });
          else if (mode === 2) more.push({ id: 'fin', f: upPlate(dorsal(1.2 * fk), [0, fy, fz], thick, 1.2), k: 1.6, color: c.paint('fin') });
          else { // the back fin leans backwards on the upright body
            more.push({ id: 'fin', f: upPlate(poly2([[6, -13 * fk], [6, 9 * fk], [-4 * fk, 10 * fk + 5 * sweep], [-13 * fk, 7 * fk + 6 * sweep], [-10 * fk, 0], [-3 * fk, -9 * fk]]), [0, fy, fz], thick, 1.2), k: 1.6, color: c.paint('fin') });
          }
          if (wet) {
            if (p.tailOut >= 1) more.push({ id: 'tailFin', f: upPlate(fluke(0.92), [0, top + 3, -B + 13], thick, 1.2), k: 1.4, color: c.paint('fin') });
            more.push({ id: 'waves', f: function (x, y, z) { var a = Math.atan2(x, z), r = Math.hypot(x, z), e = rim(x, z, B - 2), h = top - 3 + wh * Math.sin(a * wn + r * 0.16) * clamp(r / 16, 0, 1) + 3.4 * Math.exp(-Math.pow((r - 19 * w) / 5, 2)); return smax(e * 0.9, (y - h) * 0.72, 3); }, k: 0.8, color: c.paint('sea') });
            if (ph > 1) more.push({ id: 'base', f: function (x, y, z) { return smax(rim(x, z, B + 2), y - ph, 1.6); }, k: 0.4, color: c.paint('base') });
            var pals = Math.round(p.pals);
            for (i = 0; i < pals; i++) { var pa = [0.62, -0.62][i] * 1.3; (function (x, z) { var fn = upPlate(dorsal(0.62 * fk), [0, top + 1, 0], thick * 0.9, 1); more.push({ id: 'pal' + (i + 1), f: function (X, Y, Zz) { return fn(X - x, Y, Zz - z); }, k: 1.2, color: c.paint('fin') }); turns['pal' + (i + 1)] = { p: [x, top, z], kind: 'still' }; })((B - 8) * Math.sin(pa), (B - 8) * Math.cos(pa)); }
          } else more.push({ id: 'tailFin', f: upPlate(fluke(1.1), [7, 5, -47], thick, 1.2), k: 2, color: c.paint('fin') });
          q = { body: body, legs: legs, paws: [], pose: mode === 2 ? 'lie' : 'beg', upright: mode < 2, chin: [Y, Z], neckY: Y - 0.4, tail: [0, 8, -24], seat: mode === 2 ? { z: -6, drop: 0, front: 4 } : null, hand: mode === 2 ? [25 * w, 17] : [22 * w, 15], belly: mode === 0 ? [top + 9, 14 * w, 16] : null, back: [0, top + 15, -10], waist: top + 6, pivot: [0, Y, Z - 4] };
          turns.fin = { p: [0, 0, 0], kind: 'still' }; turns.tailFin = mode === 2 ? { p: [0, 8, -24], kind: 'tail' } : { p: [0, top, -B + 13], kind: 'tail' }; turns.waves = turns.base = { p: [0, 0, 0], kind: 'still' };
          if (mode === 1) turns.fin = { p: [0, top, -18], kind: 'tail', k: 0.5 };
          var ex = kind === 2 ? 20.6 : 10.8;
          return {
            q: q, head: headL, headK: 4, neckK: mode === 2 ? 8 : 5, tail: tail, tailK: 5, more: more, turns: turns,
            face: { ex: ex * k, ey: Y + (kind === 2 ? 18.4 : 17.4) * k, es: kind === 2 ? 0.92 : 0.98, my: Y + 7.4 * k, mw: 9.4, iris: c.paint('iris'), nose: ['holes', Y + 15 * k, 0.8, 3.4], noseColor: mix(c.paint('fur'), '#24222c', 0.6), blush: [14.6 * k, Y + 9 * k] },
            hc: [0, cy, Z - 1], hr: [18.8 * k * wide, 15.4 * k, 16.4 * k], stage: { turn: mode === 2 ? -0.7 : -0.42, mid: mode === 2 ? -10 : 0, wide: wet ? B + 8 : 42, temple: 18.9 * k },
            fit: { neck: { y: mode === 1 ? Y + 6 : Y - 0.4, z: Z - 2, at: mode === 2 ? napeOf(any([body, headF], 4), Z - 18) : any([body, headF], 4) }, hem: top + 2, backY: top + 15, bed: wet ? top - 1 : 0, k: 0.92, grip: 9 },
            after: function (R) {
              var b = c.paint('belly'), m = Math.round(p.marks), mk = c.paint('mark'), nat = m === 0 ? 0 : m === 1 ? [3, 3, 2, 1][kind] : m - 1; // 1 dots, 2 stripes, 3 gills only
              if (mode === 0) R.patch('belly', function (x, y, z) { return Math.max(ell2([0, top + 8], [11.6 * w, 18])(x, y), -z); }, b, ['body'], 0.6);
              R.patch('chin', function (x, y, z) { return Math.max(y - Y - 8.6 * k - 0.014 * x * x / k, Z + 2 - z); }, b, ['head'], 0.5);
              if (mode === 2) R.patch('belly', function (x, y, z) { return y - 7; }, b, ['body'], 0.5);
              if (nat === 1) { R.patch('marksHead', speckle(R, 16, [0, cy, Z - 3], [20, 20], 2 * k), mk, ['head']); if (mode !== 1) R.patch('marks', speckle(R, 14, [0, top + 12, -6], [16, 20], 2), mk, ['body']); }
              if (nat === 2) { R.patch('marksHead', function (x, y, z) { return Math.max(Math.abs(((z - Z + 60) / 8 % 1) - 0.5) * 8 - 1.5 + 0.05 * Math.abs(x), cy + 6 * k - y); }, mk, ['head']); if (mode === 2) R.patch('marks', function (x, y, z) { return Math.max(Math.abs(((z + 80) / 9 % 1) - 0.5) * 9 - 1.7, 15 - y); }, mk, ['body']); }
              if (m) R.add(mode === 1 ? 'head' : 'body', 'gills', mirror(any([0, 1, 2].map(function (i) {
                var bone = mode === 1 ? 'head' : 'body', o = mode === 2 ? [0, 14, 2 - i * 4] : mode === 1 ? [0, cy - 3 * k, Z - 4 - i * 3.4] : [0, top + 21 - i * 3.6, -1], l = [], g;
                for (g = -2; g <= 2; g++) l.push(R.hit([0, o[1] + (mode === 0 ? 0 : g * 1.6), o[2] + (mode === 0 ? g * 1.6 : 0)], [1, 0, 0], bone).p.concat(0.75));
                return rope(l);
              }))), mk, { drop: 3 });
              if (p.fangs >= 1) { var ts = []; for (i = -2; i <= 2; i++) { var tx = i * 3.6 * k, ty = Y + 7.4 * k - 1.2 * k * (1 - i * i / 6), h = R.front('head', tx, ty).p; ts.push(put(slab(grow2(poly2([[-1.1, 0.6], [1.1, 0.6], [0, -1.7]]), 0.4), 1.1, 0.7), [h[0], ty, h[2]], 0, k)); } R.add('head', 'fang', any(ts), '#ffffff', { drop: 4 }); }
              if (wet && p.foamOn >= 1) R.patch('foam', function (x, y, z) { var r = Math.hypot(x, z), a = Math.atan2(x, z); return Math.min(Math.abs(r - 19.4 * w - 1.1 * Math.sin(a * 9)) - 1.4, Math.abs(rim(x, z, B - 5.6) + Math.sin(a * 14) * 0.9) - 1); }, c.paint('foam'), ['waves'], 0.6);
            }
          };
        });
      }
