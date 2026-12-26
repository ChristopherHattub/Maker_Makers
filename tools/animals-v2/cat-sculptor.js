      // -----------------------------------------------------------------------
      // Cat Sculptor
      // -----------------------------------------------------------------------
      var WARDROBE = [RACK.hat, RACK.eyewear, RACK.neck, RACK.saddle, RACK.paws, RACK.tailwear, RACK.hold];
      var CAT_POSES = ['sit', 'lie', 'curl', 'stand'], EARS = ['Pointy', 'Rounded', 'Folded', 'Lynx tufts'], COATS = ['Plain', 'Tabby', 'Patches', 'Siamese', 'Socks', 'Spots'];
      var PAINTS = { fur: ['Fur', 'Chick Yellow'], mark: ['Markings', 'Tangerine'], nose: ['Nose, ears and toes', 'Tangerine'], bibColor: ['Bib', 'Tangerine'], tipColor: ['Tail tip', 'Tangerine'], iris: ['Eye rims', 'Chick Yellow'] };
      function buildCat(p, draft) {
        var R = new Fig(shapeKey(p, PAINTS), draft), hk = p.headSize / 100, w = p.chub / 100, q = quad(CAT_POSES[Math.round(p.pose)], { w: w, r: 1, foot: 1 }), coat = Math.round(p.coat), i;
        var paint = painter(p, PAINTS);
        var fur = paint('fur'), mark = paint('mark'), Y = q.chin[0], Z = q.chin[1], pose = q.pose;
        // head: wide cheeks, two muzzle puffs, plate ears
        var chk = p.cheeks / 100, my = Y + 7 * hk, eck = p.earSize / 100 * hk, kind = Math.round(p.ears);
        var ear = earPair({ out: kind === 1 ? ell2([0, 4], [7.8, 9.8]) : kind === 2 ? poly2([[-7.4, -5], [7.4, -5], [7.6, 3], [6, 7.4], [0, 8.4], [-6, 7.4], [-7.6, 3]]) : grow2(EAR.cat, 2), at: [13.2 * hk, Y + 28 * hk, Z - 2 * hk], tilt: -20, k: eck });
        var headL = [any([ell([0, Y + 17.6 * hk, Z], [20 * hk, 16.4 * hk, 16.4 * hk]), ell([0, Y + 10.6 * hk, Z + 1], [(19.6 + 2.6 * chk) * hk, 11.6 * hk, 15 * hk]), ell([0, my + 1.2 * hk, Z + 12 * hk], [8.6 * hk, 6.2 * hk, 6.4 * hk])], 5),
          mirror(ell([3.3 * hk, my + 1.7 * hk, Z + 16.2 * hk], [4.4 * hk, 3.5 * hk, 3.4 * hk])), ear.f];
        if (kind === 2) headL.push(mirror(put(ell([0, 6.6, 2.4], [6.6, 3.6, 2.6]), [13.2 * hk, Y + 28 * hk, Z - 2 * hk], -20, eck)));
        if (kind === 3) headL.push(mirror(put(rope([[0.4, 15, 0, 2.4], [1, 21, 0, 1.8], [2, 25, 0, 1.1]]), [13.2 * hk, Y + 28 * hk, Z - 2 * hk], -20, eck)));
        if (p.ruff >= 1) headL.push(mirror(any([[13.4, 4.4], [8.4, 4.8]].map(function (f) { return cap([17.4 * hk, Y + f[0] * hk, Z - 1], [(19.4 + f[1] + 2 * chk) * hk, Y + (f[0] + 0.6) * hk, Z - 2], 4 * hk, 1.2 * hk); }))));
        // tail
        var tk = p.tailSize / 100, tl = p.tail / 100, x0 = q.tail[1], z0 = q.tail[2], tip = Math.round(p.tailTip), up = Math.round(p.tailUp) && pose !== 'curl';
        var pts = curve(pose === 'curl' ? [[8, 5, z0 + 4, 5.4], [27 * w, 5, -20, 5.2], [33 * w, 5, 0, 5], [29, 4.8, 22 * tl, 4.8], [16, 4.6, 36 * tl, 4.4]]
          : up ? [[0, x0 + 4, z0 + 6, 5.6], [0, x0 + 9, z0 - 5, 5.2], [3, x0 + 20 * tl, z0 - 11, 4.8], [6, x0 + 34 * tl, z0 - 8, 4.6], [6, x0 + 46 * tl, z0 + 1, 4.6]]
          : [[0, Math.min(x0, 14), z0 + 6, 5.6], [6, 5.4, z0 - 8 * tl, 5.2], [20 * tl, 4.8, z0 - 9 * tl, 4.8], [32 * tl, 4.6, z0 + 2, 4.6], [35 * tl, 4.4, z0 + 15 * tl, 4.2]], 5).map(function (v) { return [v[0], v[1], v[2], v[3] * tk]; }), e = pts[pts.length - 1];
        var pieces = [{ id: 'body', f: q.body, color: fur }, { id: 'head', f: any(headL, 1.2), k: 4, color: fur }];
        Object.keys(q.legs).forEach(function (n) { pieces.push({ id: n, f: q.legs[n], k: 2.4, color: fur }); });
        pieces.push({ id: 'tail', f: rope(pts), k: 3, color: fur });
        var tipF = [ell(e, [5 * tk, 4.7 * tk, 5.4 * tk]), any([ell(e, [7 * tk, 6.4 * tk, 7 * tk]), cap(e, [e[0] - 3, e[1] + 0.5, e[2] + 8 * tk], 5 * tk, 1.4)], 2), blob(ball([e[0], e[1] + 2, e[2]], 7.4 * tk), 0.5, 0.8), put(pillow(heart2(9), 1.6, 3), [e[0], e[1] + 1.4, e[2]], 0, tk, up ? 0 : -90)][tip];
        pieces.push({ id: 'tailTip', f: tipF, k: 1.2, color: paint('tipColor') });
        if (p.clay) R.patches = [];
        R.fuse(pieces);
        // eyes, nose, mouth, whiskers
        var ey = Y + 15.6 * hk, f = face(p, R, { k: hk, ex: 9.6 * hk, ey: ey, my: my - 0.6 * hk, mw: 4.9, cat: true, nose: ['tri', my + 5 * hk, 1], noseColor: paint('nose'), dark: mix(fur, '#3a1c14', 0.6), brow: coat ? mark : mix(fur, '#ffffff', 0.3), iris: paint('iris'), blush: [13 * hk, ey - 6.6 * hk] });
        R.key = R.shape;
        if (kind !== 2) R.add('head', 'earLining', ear.lining, paint('nose'), { drop: 5, reach: 1 });
        if (p.whiskers >= 1) R.add('head', 'whiskers', any([].concat.apply([], [-1, 1].map(function (s) {
          return [[4.4, 6.8], [2, 2.2], [-0.4, -2.2]].map(function (v) { var l = []; for (var k = 0; k <= 4; k++) { var x = s * (8.6 + k * 1.75) * hk, y = my + lerp(v[0], v[1], k / 4) * hk; l.push([x, y, R.front('head', x, y).p[2] + 0.1, 0.62]); } return rope(l); });
        }))), Math.round(p.whiskers) === 2 ? '#ffffff' : mix(fur, '#ffffff', 0.3), { reach: 1, drop: 4 });
        toes(R, q, paint('nose'));
        // coat
        var legs = Object.keys(q.legs), all = ['body', 'head', 'tail'].concat(legs), clear = function (x, y, z) { return z < Z + 4 ? -9 : 9 * es - Math.hypot((Math.abs(x) - 9.6 * hk) / 0.92, y - ey); }, es = 0.7 * hk;
        if (coat === 1) {
          R.patch('marks', function (x, y, z) { return Math.max(Math.abs(((z + 0.3 * Math.abs(x)) / 9 % 1 + 1) % 1 - 0.5) * 9 - 1.6, 12 - y + 0.2 * Math.abs(x), z - 1); }, mark, ['body', 'legHL', 'legHR']);
          R.patch('marksHead', function (x, y, z) { var a = Math.abs(x); return Math.max(Math.min(Math.max(Math.abs(a - 4.6 * hk) - 1.1, Y + 25 * hk - y), Math.max(a - 1.2, Y + 23 * hk - y), Math.max(Math.abs(y - Y - 13 * hk + 0.3 * (z - Z)) - 1.1, z - Z - 7, 12 - a), Math.max(Math.abs(y - Y - 8 * hk + 0.3 * (z - Z)) - 1.1, z - Z - 6, 12 - a)), y - Y - 34 * hk); }, mark, ['head']);
          R.patch('marksTail', function (x, y, z) { var s = 1e9, u = 0; pts.forEach(function (v, n) { var d = Math.hypot(x - v[0], y - v[1], z - v[2]); if (d < s) { s = d; u = n; } }); return u % 4 === 2 ? s - 6.4 : 5; }, mark, ['tail']);
        } else if (coat === 2) {
          R.patch('marksHead', function (x, y, z) { return Math.max(Math.hypot(x - 12 * hk, y - Y - 21 * hk, (z - Z) * 0.6) - 11.6 * hk, y - Y - 40 * hk); }, mark, ['head']);
          R.patch('marks', function (x, y, z) { return Math.min(Math.hypot(x - 12, y - q.back[1] - 6, z - q.back[2] - 6) - 9.6, Math.hypot(x + 11, y - q.back[1] + 2, z - q.back[2] + 6) - 10); }, mark, ['body', 'legHL', 'legHR']);
        } else if (coat === 3) {
          R.patch('marksHead', function (x, y, z) { return Math.max(Math.hypot(x / 1.15, y - Y - 9.4 * hk) - 8.4 * hk, Z + 7 - z, clear(x, y, z)); }, mark, ['head']);
        }
        if (coat === 3 || coat === 4) R.patch('marksLegs', function (x, y, z) { return y - 7.6; }, mark, legs);
        if (coat === 5) {
          var spots = []; for (i = 0; i < 26; i++) { var a = i * 2.4, v = R.hit([0, q.back[1], q.back[2] + (i % 5 - 2) * 5], [Math.sin(a), 0.25 + 0.6 * Math.abs(Math.cos(a * 1.7)), Math.cos(a) * 0.5 - 0.35]); spots.push([v.p[0], v.p[1], v.p[2], 1.7 + (i % 3) * 0.5]); }
          R.patch('marks', function (x, y, z) { var d = 9; spots.forEach(function (s) { d = Math.min(d, Math.hypot(x - s[0], y - s[1], z - s[2]) - s[3]); }); return d; }, mark, ['body', 'legHL', 'legHR', 'tail']);
          R.patch('marksHead', function (x, y, z) { var a = Math.abs(x); return Math.max(Math.min(Math.hypot(a - 4.6 * hk, y - Y - 28 * hk) - 1.7, Math.hypot(x, y - Y - 25 * hk) - 1.5), Z - z); }, mark, ['head']);
        }
        var bib = Math.round(p.bib), mask = bib === 1 ? poly2([[-9, 6], [9, 6], [9, -6], [6.6, -9.6], [5.6, -8], [3.4, -13], [2, -11.4], [0, -16], [-2, -11.4], [-3.4, -13], [-5.6, -8], [-6.6, -9.6], [-9, -6]]) : bib === 2 ? function (x, y) { return heart2(7.6)(x, y + 9); } : function (x, y) { return ell2([0, -14], [9, 19])(x, y); };
        if (bib) R.patch('belly', function (x, y, z) { return Math.max(mask(x / w, y - Y), Z - 6 - z, 1 - y); }, paint('bibColor'), ['body'], 0.8);

        var L = { eye: f.eye, hc: [0, Y + 17.4 * hk, Z], hr: [21 * hk, 17 * hk, 16.6 * hk], top: Y + 34.4 * hk, chin: Y, hk: hk, temple: 19 * hk, size: p.size / 100, wide: 40, turn: pose === 'sit' ? -0.6 : -0.45, mid: pose === 'stand' ? -7 : -8, turns: { head: { p: q.pivot }, tail: { p: q.tail }, tailTip: { p: q.tail, kind: 'tail' } } };
        legs.forEach(function (n) { if (n.charAt(3) === 'F') L.turns[n] = { p: [n === 'legFL' ? -10 : 10, pose === 'sit' ? 24 : 8, 4], kind: 'foot', k: 0.5 }; });
        var neckF = any([q.body, headL[0]], 3);
        dressUp(p, R, L, WARDROBE, { neck: { y: q.neckY, z: Z - 1, at: neckF }, seat: q.seat, trunk: q.body, paws: q.paws, tail: pts.slice(3), hand: q.hand });
        if (p.clay) L.clay = clayFigure(R, pieces, p.clay, function (id) { var t = L.turns[id]; return id === 'tailTip' ? 'tail' : t && t.kind === 'head' ? 'head' : 'body'; }, function (k) { return PAINTS[k] ? paint(k) : null; }, {});
        return { rig: R, L: L };
      }
