      var TABLE = [['#fdf1d6', '#c9582b', '#6b4226'], ['#6b4226', '#f3dfb0', '#fdf1d6'], ['#c9582b', '#fdf1d6', '#ffffff'], ['#4f7a35', '#fdf1d6', '#ffffff'], ['#20242e', '#ffc93f', '#ffc93f'], ['#ffffff', '#b8bec9', '#2f5bd8']];
      var PAINTS = { cCard: /^card$/, cRim: /^rim$/, cName: /^(name|words)$/, cStand: /^stand$/ };
      //#sculpts leaf-maple leaf-oak leaf-plain acorn acorn-cap pumpkin-squat stem-curly tail-feather wheat sunflower corn-cob corn-husk apple mushroom robin grapes
      function buildPlace(p, F) {
        var C = TABLE[p.scheme], W = p.w, H = p.h, t = p.thick, font = FONTS[p.font][0], shape, B = [-W / 2 - 8, -H / 2 - 8, W / 2 + 8, H / 2 + 8], up = t - 0.5, hi = t + p.raise;
        if (p.shape === 0) shape = box2(W / 2, H / 2, 5); else if (p.shape === 1) shape = box2(W / 2, H / 2, H / 2 - 0.1); else if (p.shape === 2) shape = function (x, y) { var k = Math.hypot(x / (W / 2), y / (H / 2)), q = Math.hypot(x / (W * W / 4), y / (H * H / 4)); return q < 1e-6 ? -H / 2 : k * (k - 1) / q; };
        else if (p.shape === 3) shape = function (x, y) { return Math.max(Math.abs(y) - H / 2, (Math.abs(x) + Math.abs(y) * 0.42 - W / 2) * 0.92); }; else { var r = 7; shape = minus2(box2(W / 2, H / 2, 0.6), union2(move2(disc2(r), W / 2, H / 2), move2(disc2(r), -W / 2, H / 2), move2(disc2(r), W / 2, -H / 2), move2(disc2(r), -W / 2, -H / 2))); }
        shape = baked(shape, B[0], B[1], B[2], B[3], 0.4);
        F.plate('card', shape, 0, t, C[0], { box: B, cell: 0.35, soft: 0.5 });
        if (p.rim) F.plate('rim', minus2(off2(shape, p.rim === 2 ? -2 : -0.3), off2(shape, p.rim === 2 ? -3.2 : -2)), up, hi, C[1], { box: B, cell: 0.28 });
        var mw = p.motif !== 6 ? Math.min(p.motifSize, H - 9) : 0, both = p.sides, side = mw ? mw * ([0.95, 0.72, 1, 1.1, 0.95, 0.72, 0, 1, 0.6, 0.86, 0.95, 1.15, 0.8, 0.86, 0.95][p.motif]) + 4 : 0, room = off2(shape, p.rim ? -3.4 : -2), edge = p.shape === 2 || p.shape === 3 ? H * 0.3 : p.shape === 1 ? H * 0.18 : 5;
        if (mw) reliefOn(F, p.motif, [-1, 1].slice(0, both ? 2 : 1).map(function (s) { return [s * (W / 2 - edge - side / 2 + 1), 0, p.motif === 5 ? -s * 8 : 0]; }), mw / 27, t);
        // Name and an optional second line in the space that is left
        var x0 = -W / 2 + edge + side - (mw ? 1 : 2), x1 = both ? -x0 : W / 2 - edge + 1, cx = (x0 + x1) / 2, two = String(p.line2 || '').trim(), hh = H - (p.rim ? 9 : 6), h1 = two ? hh * 0.6 : hh;
        function area(y, h) { return function (x, yy) { return Math.max(x + cx - x1, x0 - x - cx, Math.abs(yy) - h / 2, room(x + cx, yy + y)); }; }
        var y1 = two ? hh * 0.18 : 0, a = write2(font, p.line1, area(y1, h1), 0.2, { most: 2, max: H * 0.5, bold: 0.12, lead: 1.25 });
        if (a) F.plate('name', move2(a.g, cx, y1), up, hi, C[2], { box: B, cell: Math.min(0.22, a.cap / 32) });
        if (two) { var y2 = -hh * 0.32, b = write2(font, two, area(y2, hh * 0.26), 0.1, { most: 1, max: H * 0.17, bold: 0.08 }); if (b) F.plate('words', move2(b.g, cx, y2), up, hi, C[1] === C[0] ? C[2] : C[1], { box: B, cell: 0.16 }); }
        F.stuck(p, t, room);
        // Stand: a bar with a leaning slot, printed flat in front of the card
        if (p.stand) {
          var slot = t + p.fit / 100, lean = Math.tan(p.lean / 360 * TAU), fw = W * 0.6, fh = 11, z0 = H / 2 + 17, cut = function (x, y) { return Math.max(Math.abs((x - (y - 3) * lean) * Math.cos(p.lean / 360 * TAU)) - slot / 2, 2.6 - y); };
          F.plate('stand', minus2(poly2([[-10, 0], [13, 0], [12.4, 3], [8.6, fh], [-5.6, fh], [-9.4, 3]]), cut), -fw / 2, fw / 2, C[1], { box: [-14, -1, 16, fh + 2], cell: 0.22, turn: function (a, b, c) { return [b, -c, z0 - a]; } });
        }
      }
      //#page
      flatPage({
        code: 'MM-023', category: 'FALL // TABLE', title: 'Gratitude Place Cards', fileName: 'Place_Card', minFrame: 85,
        partNames: Object.assign({}, RELIEF_PARTS, { card: 'Card', rim: 'Border', name: 'Name', words: 'Second line', stand: 'Stand' }),
        texts: [{ key: 'line1', label: 'Name', value: 'Grandma', max: 24, hint: 'Name' }, { key: 'line2', label: 'Second line (optional)', value: 'so thankful for you', max: 34, hint: 'What you are thankful for' }],
        phrases: ['so thankful for you', 'grateful', 'give thanks', 'eat, drink, be thankful', 'best cook ever', 'family <3', 'reserved for pie'],
        styles: { hint: 'Type a name, then pick a picture and a card', cats: [{ key: 'motif', label: 'Pictures' }, { key: 'shape', label: 'Shapes' }, { key: 'scheme', label: 'Colors' }, { key: 'rim', label: 'Border' }, { key: 'font', label: 'Fonts' }] },
        paints: [['Card', 'cCard'], ['Border', 'cRim'], ['Words', 'cName'], ['Stand', 'cStand']],
        stickers: { on: /./, sizes: [3, 16, 6], shapes: [['heart', 'Heart'], ['star', 'Star'], ['flower', 'Flower'], ['dot', 'Dot']] },
        parameters: [
          opt('Style', 'motif', 'Picture', RELIEFS, 0), num('Style', 'motifSize', 'Picture size', 14, 40, 26, 'mm', 1, function (p) { return p.motif !== 6; }), opt('Style', 'sides', 'Picture on', ['The left', 'Both sides'], 0, function (p) { return p.motif !== 6; }), opt('Style', 'shape', 'Card shape', ['Rounded', 'Pill', 'Oval', 'Hexagon', 'Ticket'], 0), opt('Style', 'scheme', 'Colors', ['Cream', 'Walnut', 'Pumpkin', 'Olive', 'Black and gold', 'Winter white'], 0), opt('Style', 'rim', 'Border', ['None', 'Edge', 'Inner line'], 2), fontParam(2),
          num('Card', 'w', 'Width', 65, 140, 100, 'mm', 1), num('Card', 'h', 'Height', 26, 60, 38, 'mm', 1), num('Card', 'thick', 'Thickness', 2, 5, 2.6, 'mm', 0.2), num('Card', 'raise', 'Raised height', 0.6, 2.5, 1.2, 'mm', 0.1),
          opt('Stand', 'stand', 'Stand', ['None', 'Slotted bar'], 1), num('Stand', 'lean', 'Lean back', 4, 20, 12, '°', 1, function (p) { return p.stand; }), num('Stand', 'fit', 'Slot gap (hundredths of a mm)', 10, 60, 30, '', 5, function (p) { return p.stand; })
        ],
        presets: [['Maple cream', {}], ['Little acorn', { motif: 1, scheme: 3, shape: 1, line1: 'Oliver', line2: 'give thanks' }], ['Pumpkin patch', { motif: 2, shape: 2, h: 48, w: 116, scheme: 0, line1: 'Emma', line2: 'pumpkin pie fan', font: 0 }], ['Turkey table', { motif: 3, scheme: 1, line1: 'Dad', line2: 'chief turkey carver', font: 4 }], ['Golden wheat', { motif: 5, sides: 1, scheme: 4, shape: 4, line1: 'Isabella', line2: '' }], ['Sunflower table', { motif: 7, scheme: 3, shape: 0, line1: 'Lily', line2: 'so thankful for you' }], ['Pie for me', { motif: 13, scheme: 0, shape: 1, line1: 'Uncle Ben', line2: 'reserved for pie' }], ['Little robin', { motif: 11, scheme: 5, shape: 2, h: 46, w: 116, line1: 'Noah', line2: 'grateful' }], ['Kids table', { motif: 12, scheme: 3, shape: 4, line1: 'Max', line2: '', motifSize: 28 }], ['Simple hexagon', { motif: 6, shape: 3, rim: 2, scheme: 2, line1: 'Mia', line2: 'grateful' }], ['Any holiday', { motif: 4, sides: 1, shape: 0, scheme: 5, rim: 1, line1: 'Table 4', line2: '' }]]
      }, buildPlace);
