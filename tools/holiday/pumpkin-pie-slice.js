      var PIES = [['#e07b24', '#d99a4e', '#fffaf0'], ['#c8202f', '#d99a4e', '#fffaf0'], ['#4b3fa0', '#d99a4e', '#fffaf0'], ['#f0c04a', '#c98a45', '#fffaf0'], ['#a9d65a', '#c98a45', '#fffaf0'], ['#6b4226', '#4a2c1a', '#fff0f5']];
      function buildPie(p, draft) {
        p.size = 100; // sizes are in mm here, so the lid always fits
        var C = PIES[p.flavor], box = p.make === 0, F = new Fig(p, draft, [-90, 90, 0, 70, -46, 46], 0.5), R = p.radius, H = p.height, h = p.angle / 2 * TAU / 360, sn = Math.sin(h), cs = Math.cos(h), zc = R * 0.55, wall = 2.6, lidT = 3, k;
        // The slice seen from above: its point towards the viewer, crust at the back
        function wedge(x, z) { var u = zc - z; return smax(Math.sqrt(x * x + u * u) - R, Math.abs(x) * cs - u * sn, 5); }
        function out(x, z) { return Math.hypot(x, zc - z); }
        var half = R * sn + 5, bx = box ? -half : 0, lx = box ? half : 0, ly = box ? 0 : H - 0.2, inset = box ? 1.3 + p.fit / 100 : 0;
        function shell(x, y, z) { // the tin: hollow, with a ledge near the top that the lid drops onto
          var w = wedge(x, z), d = Math.max(w, y - H, -y); if (!box) return d;
          var room = y > H - lidT ? w + 1.3 : w + wall + Math.max(0, 0);
          return Math.max(d, -Math.max(room, 2.4 - y));
        }
        function crimp(x, z) { return 0.75 * Math.cos(Math.atan2(x, zc - z) * R / 2.1); }
        F.on('crust').add('crust', put(function (x, y, z) { // golden bottom and fluted back
          var r = out(x, z), back = Math.max(wedge(x, z) - 0.05, r - R - 0.8 - crimp(x, z)) , zone = Math.min(y - 3.2, R - 5 - r);
          var body = shell(x, y, z), skin = Math.max(Math.hypot(Math.max(0, r - R)) + Math.max(Math.abs(x) * cs - (zc - z) * sn, r - R - 1.2 - crimp(x, z)), y - H, -y, R - 1.4 - r);
          return Math.min(Math.max(body, zone), skin) * 0.8 + 0 * back;
        }, [bx, 0, 0]), C[1]);
        F.on('filling').add('filling', put(function (x, y, z) { return Math.max(shell(x, y, z), 3 - y, out(x, z) - R + 4.6); }, [bx, 0, 0]), C[0]);
        // The lid (or the top of a solid slice)
        var top = ly + lidT;
        F.on('top').add('top', function (x, y, z) { return Math.max(wedge(x - lx, z) + inset, y - top, ly - y); }, C[0], { fine: 0.45 });
        F.add('rim', function (x, y, z) { // hand-pinched crust along the back
          x -= lx; var r = out(x, z), a = Math.atan2(x, zc - z) * R / 7.4, f = Math.abs(a - Math.round(a)) * 2, u = r - R + 5.6 + inset, v = y - top - 0.6;
          return Math.max(Math.hypot(u, v * 1.1) - 4.4 + 1.5 * f * f, wedge(x, z) + inset, top - lidT * 0.5 - y) * 0.75;
        }, C[1]);
        var a0 = Math.max(R * sn * 0.78, 10), zt = zc - R * 0.68; // where the toppings sit
        if (p.topping === 1) { // piped cream
          var cr = Math.min(9 * p.cream / 100, a0 * 0.8), ch = cr * 1.55, zz = p.face ? zc - R * 0.78 : zt;
          F.on('cream').add('cream', function (x, y, z) { x -= lx; z -= zz; y -= top - 0.3; var q = clamp(y / ch, 0, 1), a = Math.atan2(x, z) + y * 0.34, r = cr * Math.pow(1 - q, 0.75) + 0.5; return Math.max(Math.hypot(x, z) - r * (0.86 + 0.14 * Math.cos(a * 6)), y - ch, -y) * 0.6; }, C[2], { fine: 0.42 });
        }
        if (p.topping === 2) { // woven lattice
          F.on('lattice').add('lattice', function (x, y, z) { x -= lx; var a = (x + z) / 1.414, b = (x - z) / 1.414, s = 10.5, i = Math.round(a / s), j = Math.round(b / s), u = a - i * s, v = b - j * s, wv = 0.45 * Math.cos(a / s * Math.PI) , wu = 0.45 * Math.cos(b / s * Math.PI); return Math.max(Math.min(Math.max(Math.abs(u) - 2.3, y - top - 1.3 - wu * (i % 2 ? -1 : 1)), Math.max(Math.abs(v) - 2.3, y - top - 1.3 + wv * (j % 2 ? -1 : 1))), wedge(x, z) + inset + 1, top - 1 - y); }, C[1], { fine: 0.42 });
        }
        if (p.topping === 3) { // berries
          var B = [], zb = p.face ? zt - R * 0.11 : zt; (p.face ? [[0, 0.2], [-1, 0], [1, 0]] : [[0, 0], [-1, -0.1], [1, -0.1], [-0.52, 0.85], [0.52, 0.85]]).forEach(function (q) { B.push(ball([lx + q[0] * a0 * 0.52, top + 2.3, zb + 0.5 + q[1] * a0 * 0.52], Math.min(4.2, a0 * 0.27))); });
          F.on('berries').add('berries', any(B), p.flavor === 2 ? '#2f3f9b' : '#d7263d', { fine: 0.42 });
          F.add('leaves', any([-1, 1].map(function (s) { return put(ell([4.6, 0, 0], [5, 1.4, 2.4]), [lx + s, top + 0.5, zb - a0 * 0.36], 0, 1, 0, s > 0 ? 35 : 145); })), '#4f9b4a', { fine: 0.4 });
        }
        if (p.topping === 4) F.on('leaf').add('leaf', put(slab(baked(leafCut(a0 * 0.74), -30, -30, 30, 30, 0.3), 1.5, 0.5), [lx, top + 0.9, zt], 0, 1, 90), C[1], { fine: 0.4 });
        if (p.face) {
          var fz = zc - R * (p.topping ? 0.44 : 0.56), e = clamp(R * sn * 0.21, 2.6, 6), er = 1.9 * p.radius / 55, dark = p.flavor === 5 ? '#ffffff' : '#3a2018', lie = function (f, x, z) { return put(f, [lx + x, top, fz + z], 0, 1, 90); };
          if (p.face === 2) F.on('face').add('eyes', any([-1, 1].map(function (s) { return path([-1, -0.5, 0, 0.5, 1].map(function (t) { return [lx + s * e + t * er, top + 0.2, fz + 0.9 * t * t * er - er * 0.6, 0.6]; })); })), dark, { fine: 0.3 });
          else { F.on('face').add('eyes', any([-1, 1].map(function (s) { return ell([lx + s * e, top, fz], [er * 0.85, 1.1, er]); })), dark, { fine: 0.3 }); F.add('shine', any([-1, 1].map(function (s) { return ball([lx + s * e - er * 0.25, top + 0.85, fz - er * 0.35], er * 0.34); })), '#ffffff', { fine: 0.28 }); }
          F.add('mouth', path([-1, -0.5, 0, 0.5, 1].map(function (t) { return [lx + t * er * 0.9, top + 0.1, fz + er * 0.75 + (1 - t * t) * er * 0.7, 0.55]; })), dark, { fine: 0.3 });
          F.add('blush', any([-1, 1].map(function (s) { return ell([lx + s * (e + er * 1.15), top, fz + er * 1.15], [er * 0.7, 0.7, er * 0.5]); })), '#ff9dbb', { fine: 0.3 });
        }
        if (p.spice) { var S = []; for (k = 0; k < 26; k++) { var q = Math.sin(k * 91.7) * 4375.85, w = Math.sin(k * 37.3) * 2463.46; q -= Math.floor(q); w -= Math.floor(w); var rr = R * (0.2 + 0.62 * Math.sqrt(q)), aa = (w * 2 - 1) * h * 0.8; S.push([lx + rr * Math.sin(aa), zc - rr * Math.cos(aa), 0.45 + 0.5 * q]); } F.on('spice').add('spice', function (x, y, z) { var d = BIG; for (var i = 0; i < 26; i++) d = Math.min(d, Math.hypot(x - S[i][0], z - S[i][1]) - S[i][2]); return Math.max(d, y - top - 0.35, top - 0.6 - y); }, C[1], { fine: 0.3 }); }
        return F.done();
        function leafCut(s) { var o = [[0, 1], [0.16, 0.62], [0.42, 0.7], [0.36, 0.42], [0.86, 0.46], [0.74, 0.26], [0.95, 0.06], [0.5, -0.14], [0.56, -0.36], [0.12, -0.3], [0.09, -0.85]], l = o.map(function (q) { return [q[0] * s, q[1] * s]; }); o.slice(1).reverse().forEach(function (q) { l.push([-q[0] * s, q[1] * s]); }); return poly2(l); }
      }
      //#page
      holidayPage({
        code: 'MM-020', category: 'FALL // KITCHEN', title: 'Pumpkin Pie Slice', fileName: 'Pie_Slice_Box', minFrame: 90,
        partNames: { crust: 'Crust', filling: 'Filling', top: 'Pie top', rim: 'Pinched crust', cream: 'Whipped cream', lattice: 'Lattice', berries: 'Berries', leaves: 'Leaves', leaf: 'Pastry leaf', eyes: 'Eyes', shine: 'Eye sparkle', mouth: 'Smile', blush: 'Cheeks', spice: 'Spice flecks' },
        styles: { cats: [{ key: 'flavor', label: 'Pies' }, { key: 'topping', label: 'Toppings' }, { key: 'face', label: 'Faces', view: [12, 14] }, { key: 'make', label: 'Make' }] },
        parameters: [
          opt('Style', 'make', 'Make', ['Box with a lid', 'Solid slice'], 0), opt('Style', 'flavor', 'Pie', ['Pumpkin', 'Cherry', 'Blueberry', 'Apple', 'Key lime', 'Chocolate'], 0), opt('Style', 'topping', 'Topping', ['None', 'Whipped cream', 'Lattice', 'Berries', 'Pastry leaf'], 1), opt('Style', 'face', 'Face', ['None', 'Sparkly eyes', 'Happy eyes'], 1), opt('Style', 'spice', 'Spice flecks', ['Off', 'On'], 1),
          num('Slice', 'radius', 'Length', 45, 85, 60, 'mm', 1), num('Slice', 'angle', 'Slice angle', 35, 80, 50, '°', 1), num('Slice', 'height', 'Height', 14, 40, 24, 'mm', 1), num('Slice', 'cream', 'Cream size', 70, 130, 100, '%', 5, function (p) { return p.topping === 1; }),
          num('Slice', 'fit', 'Lid gap (hundredths of a mm)', 15, 60, 30, '', 5, function (p) { return p.make === 0; })
        ],
        presets: [['Pumpkin pie box', {}], ['Cherry lattice', { flavor: 1, topping: 2, face: 0, spice: 0 }], ['Blueberry smile', { flavor: 2, topping: 3, face: 2, spice: 0 }], ['Apple leaf box', { flavor: 3, topping: 4, face: 0, angle: 60 }], ['Little key lime', { flavor: 4, make: 1, radius: 50, topping: 1, spice: 0 }], ['Chocolate treat box', { flavor: 5, topping: 1, face: 2, height: 34, spice: 0 }], ['Desk buddy slice', { make: 1, height: 30 }]]
      }, buildPie);
