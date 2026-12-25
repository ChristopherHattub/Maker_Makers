      var BONES = [['#f3ecd9', '#fffaf0', '#23262f'], ['#ffffff', '#ffffff', '#3b2a63'], ['#d9dee8', '#ffffff', '#20242e'], ['#33343f', '#f3ecd9', '#ff5a5a'], ['#ffc7de', '#ffffff', '#6d3fb0'], ['#a9e6c4', '#ffffff', '#1f5a45']];
      var PAINTS = { cBone: /^skull$/, cTeeth: /^teeth$/, cHat: /^(hat|hatBrim)$/ };
      //#sculpts hat-crooked brim-wavy hat-top hat-santa hat-fur fur-ball blossom candle-drip flame book-stack bone pumpkin-round stem-curly rose leaf-plain
      function buildSkull(p, draft) {
        var C = BONES[p.scheme], F = new Fig(p, draft, [-62, 62, 0, 175, -56, 66], 0.55);
        var W = 27 * p.width / 100, H = 25 * p.height / 100, D = 29, jaw = p.jaw / 100, open = p.open, up = [0, 20, 0, 0][p.base], cy = 25 + open + H, face = D * 0.92;
        // Cranium, brow, cheekbones and jaw melted into one
        var cran = ell([0, cy, -2], [W, H, D]), cheek = both2(ell([W * 0.6, cy - H * 0.52, D * 0.52], [W * 0.36 * p.cheek / 100, H * 0.27, D * 0.42])), brow = both2(cap([3, cy + H * 0.1, face - 3.5], [W * 0.62, cy + H * (0.13 + p.eyeTilt * 0.006), face - 11], 5, 4.4));
        var maxilla = slabBox([0, 11.5 + open + 6.6, D * 0.32], [W * 0.5, 7.4, D * 0.5], 6), chin = slabBox([0, 7, D * 0.24], [W * 0.56 * jaw, 9, D * 0.52], 8), hinge = both2(cap([W * 0.56 * jaw, 4, D * 0.02], [W * 0.66, cy - H * 0.35, -D * 0.12], 5.5, 6.5));
        var bone = baked3(any([any([cran, cheek, brow, maxilla], 7), hinge, chin], 5), [-46, 46, 0, 112, -46, 48], 1.35);
        var R = 7.4 * p.eyeSize / 100, ex = W * 0.4 * p.eyeGap / 100, ey = cy - H * 0.14, sock, t = p.eyeTilt * TAU / 360, ct = Math.cos(t), st = Math.sin(t);
        var o2 = [function (x, y) { return Math.pow(Math.pow(Math.abs(x) / 1.08, 2.7) + Math.pow(Math.abs(y), 2.7), 1 / 2.7) - R; }, move2d(heart2(R * 1.12), 0, 0), star2(5, R * 1.45, R * 0.75), function (x, y) { return Math.max(Math.hypot(x, y) - R * 1.1, y - R * 0.25 + Math.abs(x) * 0.1); }, box2(R * 0.95, R * 0.95, 1.5)][p.eyeShape];
        o2 = baked(o2, -R * 1.8, -R * 1.8, R * 1.8, R * 1.8, 0.3);
        sock = function (x, y) { x = Math.abs(x) - ex; y -= ey; return o2(ct * x + st * y, ct * y - st * x); };
        var ny = cy - H * 0.56, nk = p.nose / 100, nose2 = p.noseShape === 1 ? move2d(heart2(4.4 * nk), 0, ny, true) : p.noseShape === 2 ? function (x, y) { return Math.hypot(Math.abs(x) - 2.4 * nk, y - ny) - 1.8 * nk; } : poly2([[0, ny + 5.6 * nk], [1.6 * nk, ny + 2 * nk], [3.9 * nk, ny - 3 * nk], [2.6 * nk, ny - 4 * nk], [0, ny - 2.6 * nk], [-2.6 * nk, ny - 4 * nk], [-3.9 * nk, ny - 3 * nk], [-1.6 * nk, ny + 2 * nk]]);
        nose2 = baked(nose2, -9, ny - 9, 9, ny + 9, 0.25);
        // Mouth: a dark smile-shaped slot with teeth standing in it
        var mw = W * 0.47 * p.mouth / 100, my = 14 + open * 0.55, mh = 2.4 + open * 0.55, bend = p.smile / 100 * 4;
        function my2(x) { return my + bend * (x * x) / (mw * mw); }
        var mouth2 = function (x, y) { return Math.max(Math.abs(x) - mw, Math.abs(y - my2(x)) - mh * Math.sqrt(Math.max(1 - Math.pow(Math.abs(x) / mw, 4), 0.05))) * 0.8; };
        function deep(g, d) { return function (x, y, z) { return z < 0 ? 9 : Math.max(g(x, y), -bone(x, y, z) - d); }; }
        var holes = any([deep(sock, 6.5)]), slot = deep(mouth2, 4.2), hollow = any([holes, slot]);
        var solid = function (x, y, z) { var d = bone(x, y, z); return d > 5 || d < -9 ? d : smax(d, -hollow(x, y, z), 1); };
        F.on('body').add('skull', solid, C[0]);
        // Dark lining at the bottom of every hole, so it can print in a second colour
        F.add('sockets', function (x, y, z) { var d = bone(x, y, z); return z < 0 || d > -3 ? 5 : Math.max(sock(x, y) - 0.6, d + 4.8, -d - 8); }, C[2], { fine: 0.4 });
        F.add('nose', function (x, y, z) { var d = bone(x, y, z); return z < 0 || d > 3 ? Math.max(3, d) : Math.max(nose2(x, y), d - 1.1, -d - 2); }, C[2], { fine: 0.36 });
        F.add('mouth', function (x, y, z) { var d = bone(x, y, z); return z < 0 ? 9 : Math.max(mouth2(x, y) - 0.5, d + 3.2, -d - 6); }, C[2], { fine: 0.4 });
        if (p.eyes) { var pe = p.eyes === 1 ? ball([0, 0, 0], R * 0.36) : p.eyes === 2 ? slab(heart2(R * 0.5), 1.6) : slab(star2(5, R * 0.55, R * 0.26), 1.6); F.add('pupils', both2(function (x, y, z) { return pe(x - ex, y - ey, z - socketZ(bone, ex, ey, 5.2)); }), ['', '#ff5a3c', '#ff8fc0', '#ffd23f'][p.eyes], { fine: 0.35 }); }
        // Teeth
        if (p.teeth !== 5) {
          var n = p.teethCount, w = mw * 1.86 / n, list = [];
          for (var row = 0; row < 2; row++) for (var i = 0; i < n; i++) {
            var u = i - (n - 1) / 2, au = Math.abs(u), x0 = u * w, s = row ? -1 : 1, len = 3.1 + open * 0.28, pt = 0;
            if (p.teeth === 1 && row === 0 && au < 0.6) continue;                    // gap
            if (p.teeth === 2 && row === 0 && Math.round(au * 2) === (n % 2 ? 4 : 3)) { len = 4.6 + open * 0.5; pt = 1; } // fangs
            if (p.teeth === 2 && row === 1) continue;
            if (p.teeth === 3) pt = 1;                                               // zigzag
            if (p.teeth === 4 && (i * 7 + row * 3) % 5 === 0) len *= 0.45;            // broken
            list.push([x0, my2(x0) + s * mh, s, len, pt, w * 0.43]);
          }
          var teeth = function (x, y, z) {
            var d0 = bone(x, y, z); if (z < 0 || d0 > 3) return 6; var d = BIG;
            for (var i = 0; i < list.length; i++) { var q = list[i], v = (q[1] - y) * q[2], hw = q[4] ? q[5] * clamp(1.05 - v / q[3], 0.1, 1) : q[5]; d = Math.min(d, smax(Math.abs(x - q[0]) - hw, Math.max(v - q[3], -v - 1.6), 0.9)); }
            return Math.max(d, d0 - 0.15, -d0 - 4.6);
          };
          F.add('teeth', teeth, C[1], { fine: 0.4, box: [-mw - 4, mw + 4, my - 14, my + 14 + Math.abs(bend), 0, 50] });
        } else F.add('stitches', function (x, y, z) { var d0 = bone(x, y, z); if (z < 0 || d0 > 3) return 6; var a = Math.abs(((x / (mw / 3.5)) % 1 + 1.5) % 1 - 0.5) * (mw / 3.5) - 0.7; return Math.max(Math.max(a, Math.abs(y - my2(x)) - mh - 3, Math.abs(x) - mw * 0.95), d0 - 0.8, -d0 - 5); }, C[2], { fine: 0.35 });
        // Decoration, laid 0.9 mm proud of the bone
        function inlay(name, g, color, pick) { F.add(name, function (x, y, z) { if (pick && !pick(x, y, z)) return 5; var d = bone(x, y, z); return d > 3 ? d : Math.max(g(x, y, z), d - 0.9, -d - 1.5); }, color, { fine: 0.38 }); }
        var front = function (x, y, z) { return z > 2; };
        if (p.decor === 1) { // sugar skull
          var petal = function (x, y) { var a = Math.atan2(x, y), r = Math.hypot(x, y); return (r - R * 1.42 - R * 0.17 * Math.cos(a * 9)) * 0.85; };
          inlay('petals', function (x, y) { var a = Math.abs(x) - ex, b = y - ey; return Math.max(petal(a, b), -(sock(x, y) - 1)); }, '#ff6fae', front);
          var top = flower2(6, 6.5, 2.6), hy = cy + H * 0.5; inlay('flower', function (x, y) { return Math.max(top(x, y - hy), 2.1 - Math.hypot(x, y - hy)); }, '#7c5fe0', front); inlay('flowerHeart', function (x, y) { return Math.hypot(x, y - hy) - 2; }, '#ffd23f', front);
          var leaf = any2([[8.5, hy - 1.5, 13.5, hy - 4.5], [7.8, hy + 3, 12.5, hy + 6]]); inlay('leaves', function (x, y) { return leaf(Math.abs(x), y); }, '#3fb58f', front);
          var h2 = heart2(3.4); inlay('chinHeart', function (x, y) { return h2(x, y - 5.4); }, '#ff6fae', front);
          var dots = [[W * 0.62, cy - H * 0.62], [W * 0.68, cy - H * 0.42], [W * 0.5, cy - H * 0.78]]; inlay('dots', function (x, y) { x = Math.abs(x); var d = BIG; dots.forEach(function (q) { d = Math.min(d, Math.hypot(x - q[0], y - q[1]) - 1.25); }); return d; }, '#2fb5d8', front);
        }
        if (p.decor === 2) { // cracks
          var cr = [[[6, cy + H * 0.86], [9, cy + H * 0.66], [5, cy + H * 0.52], [8.5, cy + H * 0.34]], [[9, cy + H * 0.66], [14, cy + H * 0.55]], [[-15, cy + H * 0.6], [-12, cy + H * 0.45], [-15.5, cy + H * 0.3]]], cl = [];
          cr.forEach(function (l) { for (var i = 1; i < l.length; i++) cl.push(rod2(l[i - 1], l[i], 0.95, 0.6)); });
          inlay('cracks', function (x, y) { var d = BIG; cl.forEach(function (f) { d = Math.min(d, f(x, y)); }); return d; }, C[2], front);
        }
        if (p.decor === 3) { // roses climbing up one side
          [[-W * 0.62, cy + H * 0.52, 0.72, 20], [-W * 0.2, cy + H * 0.78, 0.6, 5], [W * 0.66, cy - H * 0.62, 0.62, -20]].forEach(function (q, i) { F.add('rose' + (i || ''), F.lay(model('rose', [0, 0, 0.6], q[2]), q[0], q[1], q[3]), ['#e2374b', '#ff8fc0', '#e2374b'][i], { fine: 0.42 }); });
          F.add('roseLeaves', any([[-W * 0.86, cy + H * 0.36, 60], [-W * 0.36, cy + H * 0.5, -150], [W * 0.05, cy + H * 0.84, -70], [W * 0.5, cy - H * 0.42, 40]].map(function (q) { return F.lay(model('leaf-plain', [0, 0, 0], 0.55), q[0], q[1], q[2]); })), '#3f9b4e', { fine: 0.4 });
        }
        // On top
        var hk = W / 12.4, hatAt = function (f) { return put(f, [0, cy + H * 0.68, -2], -5, hk, -4); };
        F.on('hat');
        if (p.hat === 1) { // bandana with a knot at the side
          var by = function (x, z) { return cy + H * 0.3 + z * 0.13; };
          F.add('bandana', function (x, y, z) { var d = bone(x, y, z); return d > 4 ? d - 1.6 : Math.max(d - 1.6, -d - 2, by(x, z) - y); }, '#d7263d');
          F.add('bandanaDots', function (x, y, z) { var d = bone(x, y, z); if (d > 4 || d < -1) return 4; var a = Math.atan2(x, z) * 9 / Math.PI, b = (y - by(x, z)) / 6.4, r = Math.round(b - 0.55), q = a - (r % 2) * 0.5; return Math.max(Math.hypot((q - Math.round(q)) * Math.hypot(x, z) * Math.PI / 9, (b - 0.55 - r) * 6.4) - 1.25, d - 2.4, -d, by(x, z) + 1 - y); }, '#ffffff', { fine: 0.4 });
          F.add('knot', any([ball([W * 0.93, cy + H * 0.2, 0], 4.2), cap([W * 0.95, cy + H * 0.16, 0], [W * 0.98 + 3, cy - H * 0.35, 3], 2.2, 3.6), cap([W * 0.95, cy + H * 0.16, 0], [W * 0.98 + 1, cy - H * 0.42, -5], 2.2, 3.4)], 1), '#d7263d');
        }
        if (p.hat > 1 && p.hat < 7) hatOn(F, ['', '', 'witch', 'crown', 'top', 'santa', 'flowers'][p.hat], hatAt, Object.assign([], { brim: 0.68 }));
        if (p.hat === 7) { // a candle melting over the head
          F.add('candle', put(model('candle-drip', [0, -4, 0], 1), [0, cy + H * 0.94, -2], 0, 1.05), '#fff4dc', { fine: 0.45 });
          F.add('wax', function (x, y, z) { var d = bone(x, y, z), a = Math.atan2(x, z + 2); return d > 4 || d < -3 ? Math.max(3, Math.abs(d)) : Math.max(d - 1.3, -d - 1.4, cy + H * (0.72 + 0.12 * Math.sin(a * 5 + 1) + 0.07 * Math.sin(a * 9)) - y); }, '#fff4dc', { fine: 0.45 });
          F.add('flame', model('flame', [0.3, cy + H * 0.94 + 19, -2], 0.95), '#ffb02e', { fine: 0.35 });
        }
        // Under the skull
        var made = F.done();
        if (p.base) {
          made.rig.entries.forEach(function (e) { var t = e.tris; if (up) { for (var i = 1; i < t.length; i += 3) t[i] += up; } });
          F = new Fig(p, draft, [-66, 66, 0, 40, -56, 66], 0.55); F.on('base');
          if (p.base === 1) { F.add('books', model('book-stack', [1, 0, -2], [Math.max(1, W / 25), 1, 1.12]), '#7a4a2c', {}); }
          if (p.base === 2) F.add('bones', any([32, 148].map(function (a) { return put(model('bone'), [0, 3.4, D * 0.35], 0, W * 1.7 / 30, 0, a); })), C[0], { fine: 0.5 });
          if (p.base === 3) { [[-W - 10, 6, 0.42], [W + 11, 10, 0.5]].forEach(function (q, i) { F.add('pumpkin' + (i || ''), model('pumpkin-round', [q[0], 0, q[1]], q[2]), '#f28c28', { fine: 0.5 }); F.add('pumpkinStem' + (i || ''), model('stem-curly', [q[0], 41 * q[2], q[1]], q[2] * 1.2), '#5f8a3c', { fine: 0.4 }); }); F.add('ground', function (x, y, z) { return Math.max(Math.min(cap([-W - 10, 0, 6], [W + 11, 0, 10], 15)(x, 0, z), Math.hypot(x, z) - D), -y, y - 1.6); }, '#6f7f4a'); }
          var under = F.done(); made.rig.entries = made.rig.entries.concat(under.rig.entries);
        }
        return made;
      }
      function slabBox(c, r, e) { return function (x, y, z) { var a = Math.abs(x - c[0]) - r[0] + e, b = Math.abs(y - c[1]) - r[1] + e, d = Math.abs(z - c[2]) - r[2] + e; return Math.min(Math.max(a, b, d), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(d, 0)) - e; }; }
      function move2d(g, dx, dy, flip) { return function (x, y) { return g(x - dx, flip ? dy - y : y - dy); }; }
      function any2(l) { var f = l.map(function (q) { return rod2([q[0], q[1]], [q[2], q[3]], 1.9, 0.8); }); return function (x, y) { var d = BIG; f.forEach(function (g) { d = Math.min(d, g(x, y)); }); return d; }; }
      function socketZ(f, x, y, deep) { var z = 50; while (z > 0 && f(x, y, z) > -deep) z -= 0.3; return z; }
      //#page
      holidayPage({
        code: 'MM-007', category: 'SPOOKY // BONES', title: 'Skull Sculptor', fileName: 'Skull_Sculptor', minFrame: 100,
        partNames: { skull: 'Skull', sockets: 'Eye sockets', nose: 'Nose', mouth: 'Mouth', teeth: 'Teeth', stitches: 'Stitches', pupils: 'Glowing eyes', petals: 'Eye petals', flower: 'Flower', flowerHeart: 'Flower middle', leaves: 'Leaves', chinHeart: 'Chin heart', dots: 'Dots', bandana: 'Bandana', bandanaDots: 'Bandana dots', knot: 'Knot', cracks: 'Cracks', rose: 'Roses', rose1: 'Pink rose', rose2: 'Roses', roseLeaves: 'Rose leaves', hat: 'Hat', hatBrim: 'Hat brim', hatBand: 'Hat band', hatPom: 'Hat trim', candle: 'Candle', wax: 'Melted wax', flame: 'Flame', books: 'Old books', bones: 'Crossed bones', pumpkin: 'Pumpkin', pumpkin1: 'Pumpkin', pumpkinStem: 'Stem', pumpkinStem1: 'Stem', ground: 'Ground' },
        styles: { view: [16, 8], cats: [{ key: 'decor', label: 'Decoration', view: [10, 6] }, { key: 'hat', label: 'On top' }, { key: 'eyeShape', label: 'Eye sockets', view: [0, 4], only: /^(skull|sockets|nose|mouth|teeth|pupils)/ }, { key: 'eyes', label: 'Glowing eyes', view: [0, 4], only: /^(skull|sockets|nose|mouth|teeth|pupils)/ }, { key: 'noseShape', label: 'Noses', view: [0, 4], only: /^(skull|sockets|nose|mouth|teeth)/ }, { key: 'teeth', label: 'Teeth', view: [0, 0], only: /^(skull|sockets|nose|mouth|teeth|stitches)/ }, { key: 'base', label: 'Standing on' }, { key: 'scheme', label: 'Colors' }] },
        paints: [['Bone', 'cBone'], ['Teeth', 'cTeeth'], ['Hat', 'cHat']],
        parameters: [
          opt('Style', 'decor', 'Decoration', ['Plain', 'Sugar skull', 'Cracked', 'Roses'], 1), opt('Style', 'hat', 'On top', ['Nothing', 'Pirate bandana', 'Witch hat', 'Crown', 'Top hat', 'Santa hat', 'Flower crown', 'Melting candle'], 6), opt('Style', 'base', 'Standing on', ['The floor', 'Old books', 'Crossed bones', 'Pumpkin patch'], 0), opt('Style', 'scheme', 'Colors', ['Old bone', 'White', 'Stone', 'Black', 'Candy pink', 'Glow mint'], 0), sizeParam(),
          opt('Eyes', 'eyeShape', 'Socket shape', ['Round', 'Heart', 'Star', 'Sleepy', 'Square'], 0), num('Eyes', 'eyeSize', 'Socket size', 60, 140, 100), num('Eyes', 'eyeTilt', 'Socket tilt (sad to angry)', -25, 30, 4, '°', 1), num('Eyes', 'eyeGap', 'Eye spacing', 90, 125, 105), opt('Eyes', 'eyes', 'Glowing eyes', ['Off', 'Round', 'Hearts', 'Stars'], 0),
          opt('Nose', 'noseShape', 'Nose', ['Classic', 'Upside-down heart', 'Two dots'], 0), num('Nose', 'nose', 'Nose size', 60, 150, 100),
          opt('Mouth', 'teeth', 'Teeth', ['Even', 'Gap tooth', 'Fangs', 'Zigzag', 'Broken', 'Stitched shut'], 0), num('Mouth', 'teethCount', 'Teeth across', 4, 12, 8, ''), num('Mouth', 'smile', 'Smile', -60, 120, 60), num('Mouth', 'mouth', 'Mouth width', 70, 115, 100), num('Mouth', 'open', 'Open jaw', 0, 12, 2, ' mm'),
          num('Shape', 'width', 'Skull width', 85, 120, 100), num('Shape', 'height', 'Skull height', 85, 130, 100), num('Shape', 'jaw', 'Jaw width', 70, 120, 95), num('Shape', 'cheek', 'Cheekbones', 60, 130, 100)
        ],
        presets: [['Sugar skull', {}], ['Classic skull', { decor: 0, hat: 0 }], ['Pirate', { decor: 0, hat: 1, teeth: 1, eyeTilt: 10, scheme: 2, base: 2 }], ['Poet by candlelight', { decor: 0, hat: 7, base: 1, eyeTilt: -6 }], ['Rose garden', { decor: 3, hat: 0, scheme: 1, eyeShape: 1, noseShape: 1 }], ['Witch bones', { decor: 0, hat: 2, scheme: 5, eyes: 1, base: 3 }],
          ['Angry skull', { decor: 2, hat: 0, eyeTilt: 24, teeth: 3, smile: -40, eyes: 1, open: 4 }], ['Cute skull', { decor: 0, hat: 6, scheme: 4, eyeShape: 1, eyeSize: 130, noseShape: 1, nose: 70, width: 112, jaw: 85, teethCount: 6, mouth: 80 }], ['Vampire count', { decor: 0, hat: 4, scheme: 1, teeth: 2, open: 5, eyes: 1, eyeTilt: 14 }],
          ['Skeleton king', { decor: 0, hat: 3, scheme: 0, teeth: 4, eyeTilt: 10 }], ['Stitched up', { decor: 2, hat: 0, scheme: 5, teeth: 5, eyeShape: 4, height: 118 }], ['Night glow', { decor: 0, hat: 0, scheme: 3, eyes: 3 }], ['Skelly Claus', { decor: 0, hat: 5, scheme: 1, smile: 90 }]]
      }, buildSkull);
