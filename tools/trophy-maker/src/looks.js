      // ---- ready-made trophies. put(id, on, x, z, extras): `on` is the piece (or list) it stands on; hang(...) puts one on a wall ----
      var LOOKS = [];
      function look(id, label, fn) { LOOKS.push({ id: id, label: label, make: function () { items = []; fn(); settle(); return items; } }); }
      function put(id, on, x, z, o) { var it = make(id, o); it.x = x || 0; it.z = z || 0; it.on = on ? [].concat(on).map(function (q) { return q.u; }) : []; items.push(it); settle(); return it; }
      function plate(id, host, text, o) { o = o || {}; var it = make(id, o); it.text = text; it.wall = { u: host.u, a: o.a || 0, s: o.s || 0, v: o.v || 0 }; items.push(it); settle(); return it; }
      function four(id, on, x, z, o) { return [put(id, on, -x, z, o), put(id, on, x, z, o), put(id, on, -x, -z, o), put(id, on, x, -z, o)]; }

      look('grand', 'Grand champion', function () {
        var b = put('base-cut', null, 0, 0, { w: 112, d: 88, h: 34, fin: { 0: 'black' } });
        plate('plate-ticket', b, 'LEAGUE CHAMPIONS\n2026', { w: 58, h: 16, fin: { 0: 'gold' } });
        var c = [[-33, 19], [33, 19], [0, -21]].map(function (q) { return put('col-fluted', b, q[0], q[1], { w: 21, h: 74 }); });
        put('fig-victory', b, 0, 4, { h: 58 });
        var d = put('deck-tri', c, 0, 0, { w: 118, fin: { 0: 'black' } });
        d.x = 0; d.z = -6; settle();
        put('cup-champion', d, 0, 0, { w: 72, h: 72 });
      });
      look('classic', 'Classic cup', function () {
        var b = put('base-classic', null, 0, 0, { w: 84, d: 66, h: 40 });
        plate('plate-classic', b, 'CHAMPION\nBest in class', { w: 52, h: 15.5 });
        put('cup-champion', put('deck-drum', b, 0, 0, { w: 36, h: 16 }), 0, 0, { w: 78, h: 78 });
      });
      look('tower', 'Victory tower', function () {
        var b = put('base-steps', null, 0, 0, { w: 116, d: 94, h: 42 });
        plate('plate-ribbon', b, 'WINNERS', { w: 74, h: 19 });
        var d = put('deck-rect', four('col-twist', b, 30, 19, { w: 15, h: 50 }), 0, 0, { w: 88, d: 64 });
        put('fig-eagle', b, 0, 0, { h: 42 });
        var e = put('deck-round', [put('col-twist', d, -18, 6, { w: 12, h: 34 }), put('col-twist', d, 18, 6, { w: 12, h: 34 }), put('col-twist', d, 0, -16, { w: 12, h: 34 })], 0, 0, { w: 62 });
        put('top-star', e, 0, 0, { h: 54 });
      });
      look('royal', 'Royal crown', function () {
        var b = put('base-round', null, 0, 0, { w: 84, h: 38, fin: { 0: 'navy' } });
        plate('plate-classic', b, 'KING OF THE HILL', { w: 56, h: 13 });
        put('top-crown', put('deck-spool', b, 0, 0, { w: 48, h: 34 }), 0, 0, { w: 48 });
      });
      look('goal', 'Golden goal', function () {
        var b = put('base-hex', null, 0, 0, { w: 92, h: 38 });
        plate('plate-classic', b, 'TOP SCORER', { w: 40, h: 13 });
        put('top-soccer', put('col-corinth', b, 0, 0, { w: 25, h: 60 }), 0, 0, { h: 56 });
        plate('badge-laurel', b, '', { a: 60 }); plate('badge-laurel', b, '', { a: 300 });
      });
      look('podium', 'Three winners', function () {
        var b = put('base-podium', null, 0, 0, { w: 118, h: 40 });
        put('cup-ears', b, 0, 0, { w: 44, h: 50, fin: { 0: 'gold' } });
        put('cup-ears', b, -40, 0, { w: 36, h: 40, fin: { 0: 'silver' } });
        put('cup-ears', b, 40, 0, { w: 32, h: 34, fin: { 0: 'bronze' } });
      });
      look('annual', 'Annual trophy', function () {
        var b = put('base-walnut', null, 0, 0, { w: 92, d: 80, h: 78 }), y = [2025, 2026];
        plate('plate-classic', b, 'CHAMPIONS CUP', { w: 62, h: 15, v: 18 });
        [[-16.5, 2, '2023 A. RIVERA'], [16.5, 2, '2024 J. CHEN'], [-16.5, -9, y[0] + ' M. OKAFOR'], [16.5, -9, y[1] + ' S. PATEL']].forEach(function (q) { plate('plate-ticket', b, q[2], { w: 31, h: 9.5, s: q[0], v: q[1] }); });
        put('cup-loving', b, 0, 0, { w: 84, h: 66 });
      });
      look('crystal', 'Crystal award', function () {
        var b = put('base-cut', null, 0, 0, { w: 86, d: 56, h: 30, fin: { 1: 'silver' } });
        plate('plate-oval', b, 'J. Morgan', { w: 44, h: 13, fin: { 0: 'silver', 1: 'gold' } });
        put('top-glass', b, 0, 0, { h: 72, text: 'EMPLOYEE\nOF THE YEAR', fin: { 1: 'silver' } });
      });
      look('star', 'Happy star', function () {
        var b = put('base-scallop', null, 0, 0, { w: 76, h: 22 });
        put('top-smiley', put('col-bubble', b, 0, 0, { w: 24, h: 52 }), 0, 0, { h: 58 });
      });
      look('pet', 'Best pet', function () {
        var b = put('base-round', null, 0, 0, { w: 78, h: 36, fin: { 0: 'teal' } });
        plate('plate-ribbon', b, 'GOOD BOY', { w: 62, h: 17 });
        put('top-paw', put('deck-drum', b, 0, 0, { w: 30, h: 16, fin: { 0: 'white' } }), 0, 0, { h: 54 });
      });
      look('number1', 'Number one', function () {
        var b = put('base-classic', null, 0, 0, { w: 88, d: 60, h: 38, fin: { 0: 'white' } });
        plate('plate-classic', b, 'WORLD\'S BEST DAD', { w: 58, h: 14 });
        put('top-letters', b, 0, 0, { w: 48, text: '1' });
      });
      look('ionic', 'Hall of fame', function () {
        var b = put('base-classic', null, 0, 0, { w: 104, d: 74, h: 38, fin: { 0: 'white' } });
        plate('plate-ticket', b, 'HALL OF FAME', { w: 60, h: 14, fin: { 0: 'gold', 1: 'black' } });
        var d = put('deck-rect', [put('col-ionic', b, -30, 0, { w: 23, h: 66 }), put('col-ionic', b, 30, 0, { w: 23, h: 66 })], 0, 0, { w: 92, d: 44, fin: { 0: 'white' } });
        put('top-torch', b, 0, 0, { h: 48 });
        put('top-laurel', d, 0, 0, { h: 58 });
      });
