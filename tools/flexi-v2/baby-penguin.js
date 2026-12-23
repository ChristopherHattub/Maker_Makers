      // -----------------------------------------------------------------------
      // Baby Penguin: a three-band wiggly body with hinged flippers that prints lying on its back, a click-on head and click-in feet
      // -----------------------------------------------------------------------
      var WARDROBE = [
        RACK.hat,
        RACK.eyewear,
        RACK.neck,
        { id: 'outfit', label: 'Outfits', items: [
          ['Just feathers'], ['Striped sweater', 'Cherry', 'Cream'], ['Overalls', 'Blueberry', 'Gold'], ['Tutu', 'Blush', 'Bubblegum'], ['Puffer vest', 'Tangerine', 'Butter'],
          ['Heart tee', 'Sky', 'Cherry'], ['Raincoat', 'Butter', 'Blueberry'], ['Swim ring', 'Cherry', 'Cream']] },
        { id: 'hold', label: 'Holding', items: [['Empty flippers']].concat(RACK.hold.items.slice(1)) },
        { id: 'shoes', label: 'Shoes', items: [
          ['Bare feet'], ['Rain boots', 'Sky', 'Butter'], ['Sneakers', 'Cherry', 'Cream'], ['Bunny slippers', 'Blush', 'Cream']] }
      ];
      var MARKINGS = ['King', 'Fluffy chick', 'Chinstrap', 'Adelie', 'Gentoo'], CRESTS = ['None', 'Tuft', 'Curl', 'Rockhopper', 'Mohawk'], BILLS = ['Closed', 'Chirping'];

      // Sizes for the current sliders, in mm at 100% size. Feet stand on y = 0. The body prints on its back, on the plane z = BACK.
      var BACK = -10, RUMP = 6, CHIN = 51;
      function layout(p) {
        var g = p.gap / (p.size / 100), hk = p.headSize / 100, ck = p.chub / 100, L = { g: g, hk: hk * 1.02, ck: ck, chin: CHIN };
        function upright(y0, R) { // a hitch turned to run up the body: the piece above the gap carries the ball
          var J = hitch(y0, R, g, BACK);
          return { c: [0, J.c[2], J.c[1]], peg: function (len) { var f = J.peg(len); return function (x, y, z) { return f(x, z, y); }; }, cut: function (x, y, z) { return J.cut(x, z, y); } };
        }
        L.hz = 0;
        L.hr = [19 * hk, 17.5 * hk, 17 * hk]; L.hc = [0, CHIN + 14.6 * hk, L.hz];
        L.top = CHIN + 31.5 * hk;
        L.seam = [38, 23];
        L.jHigh = upright(L.seam[0], 4.8); L.jLow = upright(L.seam[1], 4.8);
        L.jNeck = snap([0, CHIN + 6.6, BACK + 4.5], 5, 3, 11.5, 0.52);
        L.fx = 9.4 * Math.sqrt(ck); L.fz = 5;
        L.jFoot = [-1, 1].map(function (s) { return snap([s * L.fx, RUMP + 7, L.fz], 3.6, 2.4, 8, 0.24); });
        L.pin = [13.4 * ck, 44.5];                                                    // the flippers turn on pins that run front to back
        return L;
      }

      // Builds the standing penguin. draft: a coarse one for the wardrobe pictures and for while a slider is held.
      function buildPenguin(p, draft) {
        var L = layout(p), g = L.g, R = new Rig(draft ? 1.5 : 0.8), fine = draft ? 1.1 : 0.6, i, hk = p.headSize / 100, ck = L.ck;
        function paint(k) { return COLORS[Math.round(p[k])][1]; }
        function col(slot, trim) { return itemColor(WARDROBE, p, slot, trim); }
        function skin(b, t) { var at = R.bones[b].at; return function (x, y, z) { return at(x, y, z) - t; }; }
        var base = [p.size, p.gap, p.headSize, p.chub, p.cheeks, draft ? 1 : 0].join(',');
        function key() { R.key = [base].concat(Array.prototype.slice.call(arguments).map(function (k) { return p[k]; })).join(','); }

        // ---- head ----
        var chk = p.cheeks / 100, W = 25 * hk + 3, mark = Math.round(p.marking), hatOn = Math.round(p.hat), crest = hatOn && [8, 9].indexOf(hatOn) < 0 ? 0 : Math.round(p.crest), ts = p.crestSize / 100 * hk;
        var headF = any([ell([0, CHIN + 15.5 * hk, L.hz - 0.5], [17.6 * hk, 16 * hk, 16.6 * hk]), ell([0, CHIN + 9.6 * hk, L.hz + 0.8], [(17.8 + 2.6 * chk) * hk, 12.5 * hk, (16.8 + chk) * hk])], 6);
        R.bone('head', CHIN, [[L.jNeck.cut, 0.3]]);
        var ty = L.top - 2.5, tl = [];
        if (crest === 1) tl = [-1, 0, 1].map(function (s) { return path([[s * 2, ty, 0, 2.8 * ts], [s * 4.6 * ts, ty + 6.5 * ts, 0, 2.4 * ts], [s * 7.4 * ts, ty + (10.5 - Math.abs(s) * 3) * ts, 0, 1.3 * ts]]); });
        if (crest === 2) tl = [path([[0, ty, 0, 3 * ts], [1.5 * ts, ty + 6 * ts, 0, 2.8 * ts], [6 * ts, ty + 9.5 * ts, 0, 2.3 * ts], [9 * ts, ty + 8.5 * ts, 0, 1.8 * ts]])];
        if (crest === 4) for (i = -2; i <= 2; i++) tl.push(path([[0, L.top - 4 - Math.abs(i) * 1.4, i * 4.6, 3 * ts], [0, L.top + (7 - Math.abs(i) * 1.6) * ts, i * 5.6, 1.5 * ts]]));
        if (tl.length) headF = any([headF, any(tl, 1.5)], 2);
        key('crestSize'); R.key += '|' + (tl.length ? crest : 0);
        R.add('head', 'head', headF, paint('coat'), { box: [[-W, CHIN, L.hz - 21 * hk - 2], [W, L.top + 14 * ts, L.hz + 21 * hk + 2]] });

        // ---- body: one long egg, cut into three bands that swing on ball joints near the back ----
        var bw = 23.5 * ck + 3, egg = any([ell([0, 27.5, 4.5], [22 * ck, 21.5, 17.5]), ell([0, 41, 3.5], [18.6 * ck, 15, 14.5])], 7), pin = L.pin;
        // The gap at a seam opens toward the belly so the bands can bow. side 1: the band above.
        function vee(y0, side) { return function (x, y, z) { var w = z - BACK - 3.4; return (g / 2 + 0.03 * Math.sqrt(x * x + w * w) - side * (y - y0)) * 0.99; }; }
        function soft(f, cut, k) { return function (x, y, z) { return smax(f(x, y, z), cut(x, y, z) + 0.2, k); }; }
        function top(x, y) { return y - CHIN + 1; }
        function well(x, y, z) { return -Math.max(CHIN - 10 - y, Math.max(Math.abs(x) + Math.max(0, z - L.jNeck.c[2] - 2.5), Math.abs(z - L.jNeck.c[2]) - 2.5) - 5.2); } // room for the split post to bend
        // A flipper's pin is a post standing on the bed with a flared foot; the shoulder above it closes at 45 degrees.
        var zt = 2.4, Rl = 5;
        function pinF(s) { return function (x, y, z) { var r = Math.hypot(s * x - pin[0], y - pin[1]); return Math.max((r - 2.2 - Math.max(0, BACK + 2.6 - z)) * 0.75, z - 12); }; }
        function shoulder(s) { // the slot the flipper's loop sits in (positive inside)
          return function (x, y, z) {
            var u = s * x - pin[0], v = y - pin[1], d = Math.min(Math.hypot(u, v) - Rl - g - 0.2, Math.max(-u, Math.abs(v) - Rl - g - 0.2), Math.max(-u, u * 0.77 + v * 0.64 - 1, Math.abs(u * 0.64 - v * 0.77 - 0) - 40, -v - 13 - u) + 0);
            return -Math.max(d, (z - zt - g - Math.max(0, u + Rl)) * 0.7);
          };
        }
        var pins = [-1, 1].map(pinF), post = L.jNeck.post(CHIN - 9, 3.7), nz = L.jNeck.c[2];
        var foot = less(function (x, y, z) { return Math.max(Math.abs(x) - 2.6, z - nz, CHIN - 13 - y, y - L.jNeck.c[1] - 1.5); }, function (x, y) { return Math.max(Math.abs(x) - 0.7, L.jNeck.c[1] - 11.5 - y); }); // carries the post down to the bed
        R.bone('chest', BACK, [[vee(L.seam[0], 1), -0.2], [top, 0.1], [well, 0.3], [shoulder(-1), 0.3], [shoulder(1), 0.3]], true);
        R.bone('middle', BACK, [[vee(L.seam[0], -1), -0.2], [vee(L.seam[1], 1), -0.2], [L.jHigh.cut, 0.3]], true);
        R.bone('rump', BACK, [[vee(L.seam[1], -1), -0.2], [L.jLow.cut, 0.3]].concat(L.jFoot.map(function (j) { return [j.cut, 0.3]; })), true);
        function bodyBox(y0, y1) { return [[-bw, y0, BACK], [bw, y1, 26]]; }
        key();
        R.add('chest', 'chest', soft(egg, vee(L.seam[0], 1), 2), paint('coat'), { box: bodyBox(L.seam[0] - 12, CHIN + 13), add: any(pins.concat([post, foot, L.jHigh.peg(7)])) });
        R.add('middle', 'middle', soft(soft(egg, vee(L.seam[0], -1), 2), vee(L.seam[1], 1), 2), paint('coat'), { box: bodyBox(L.seam[1] - 12, L.seam[0] + 1), add: L.jLow.peg(6) });
        var tailF = cap([0, 11, BACK + 3], [0, 4.4, BACK + 2.4], 5, 2.6);
        var thighs = any([-1, 1].map(function (s) { return both(ell([s * L.fx, RUMP + 7, 4.5], [8, 8, 9.5]), vee(L.seam[1], -1)); }));
        R.add('rump', 'rump', any([soft(function (x, y, z) { return smax(egg(x, y, z), RUMP - y, 3); }, vee(L.seam[1], -1), 2), tailF, thighs], 3), paint('coat'), { box: bodyBox(1.5, L.seam[1] + 1) });

        // ---- flippers: each has a loop around its pin and prints beside the body on its long edge ----
        var wk = p.wingSize / 100 * 1.12, dir = [Math.sin(0.72), -Math.cos(0.72)], coatOn = Math.round(p.outfit) === 4 || Math.round(p.outfit) === 6 ? 1 : 0;
        L.dir = dir; var tu = 24 * wk, tw = 0.012 * tu * tu - 0.18 * tu;
        L.tip = [pin[0] + tu * dir[0] + tw * dir[1], pin[1] + tu * dir[1] - tw * dir[0]]; // where a held item is gripped
        [-1, 1].forEach(function (s) {
          var id = s < 0 ? 'wingL' : 'wingR', len = 31 * wk;
          var leaf = pillow(any([rod2([7, -4], [len * 0.55, -3], 4.4 * wk, 6.2 * wk), rod2([len * 0.55, -3], [len - 4, -5.6], 6.2 * wk, 3 * wk)], 3), 1.1, 1.5);
          var f = function (x, y, z) { // u runs down the flipper, w across its thickness
            var a = s * x - pin[0], b = y - pin[1], u = a * dir[0] + b * dir[1], w = a * dir[1] - b * dir[0];
            var loop = Math.max(Math.hypot(a, b) - Rl, z - zt), arm = Math.max(Math.abs(w) - 2.3, -u, u - 10, z - zt + 0.12 * u);
            return smin(leaf(u, z, w - 0.012 * u * u + 0.18 * u), smax(Math.min(loop, arm), -BIG, 1), 1.5);
          };
          key('wingSize'); R.key += coatOn;
          R.bone(id, BACK, [[function (x, y, z) { return 2.2 + g + Math.max(0, BACK + 2.6 - z) - Math.hypot(s * x - pin[0], y - pin[1]); }, 0.2]], true);
          var x1 = s * (pin[0] - 6), x2 = s * (pin[0] + 34 * wk);
          function near(x, y) { return g + 0.1 + (0.85 + coatOn) * clamp((Math.hypot(s * x - pin[0], y - pin[1]) - 6) / 3, 0, 1); }
          var box = [[Math.min(x1, x2), pin[1] - 32 * wk, BACK], [Math.max(x1, x2), pin[1] + 7, 8]];
          R.add(id, id, f, paint('coat'), { box: box, reach: 0.8, cell: draft ? 1.3 : 0.7, avoid: [['chest', near], ['middle', g + 1 + coatOn], ['rump', g + 1 + coatOn]] });
          var at = R.bones[id].at; // the pale side that faces the body
          R.add(id, id + 'Lining', function (x, y, z) {
            var a = s * x - pin[0], b = y - pin[1], u = a * dir[0] + b * dir[1], w = a * dir[1] - b * dir[0];
            return Math.max(at(x, y, z) - 0.45, 9 - u, 0.7 - w + 0.012 * u * u - 0.18 * u);
          }, paint('belly'), { box: box, cell: draft ? 1 : 0.55, avoid: [['middle', g + 0.45], ['rump', g + 0.45], ['chest', g + 0.45]] });
        });

        // ---- feet ----
        var fk = p.footSize / 100;
        [-1, 1].forEach(function (s, k) {
          var fid = s < 0 ? 'footL' : 'footR', X = s * L.fx, Z = L.fz, fb = [[X - 16, 0, Z - 11], [X + 16, RUMP + 13, Z + 21]];
          function toe(a, len, r) { a = (a + s * 14) * TAU / 360; return cap([X, 3.4, Z], [X + len * Math.sin(a) * fk, 2.6, Z + len * Math.cos(a) * fk], 3.6 * fk, r * fk); }
          key('footSize', 'shoes');
          R.bone(fid, 0, [[function (x) { return 0.5 + g / 2 - s * x; }, 0]]);
          var leg = L.jFoot[k].post(2, 3.5);
          if (p.shoes >= 1) wearShoe(p, R, { bone: fid, name: s < 0 ? 'shoesL' : 'shoesR', x: X, z: Z - 1, leg: leg, box: fb, drop: 5.6 }, { col: col, fine: fine });
          else R.add(fid, fid, any([toe(0, 12, 2.9), toe(-36, 11, 2.8), toe(36, 11, 2.8), ell([X, 3, Z], [5.4 * fk, 4.6, 5.4 * fk])], 3.4), paint('feetColor'), { box: fb, cell: fine + 0.05, add: leg });
        });

        // ---- markings: thin raised patches in a second colour ----
        function face2(x, y) { // the outline of the pale face, seen from the front
          y -= CHIN; x = Math.abs(x);
          var eye = ell2([8.2 * hk, 15.6 * hk], [6.6 * hk, 8.6 * hk])(x, y), low = ell2([0, 4 * hk], [17.4 * hk, 9 * hk])(x, y);
          if (mark === 0) return smin(eye, low, 3);
          if (mark === 1) return smin(ell2([7.6 * hk, 14 * hk], [10.4 * hk, 11 * hk])(x, y), low, 5);
          if (mark === 2) return Math.max(smin(ell2([7 * hk, 12.6 * hk], [11 * hk, 9.6 * hk])(x, y), low, 5), 0.7 * hk - Math.abs(y - 3.4 * hk - 0.012 * x * x));
          if (mark === 3) return Math.abs(ell2([8.8 * hk, 14.7 * hk], [5.6 * hk, 6.2 * hk])(x, y)) - 0.9 * hk;
          return Math.min(ell2([0, 25 * hk], [16 * hk, 2.8 * hk])(x, y + 0.35 * x), Math.abs(ell2([8.8 * hk, 14.7 * hk], [5.2 * hk, 5.8 * hk])(x, y)) - 0.6 * hk);
        }
        key('marking', 'crest', 'crestSize');
        var hAt = R.bones.head.at, faceBox = { box: [[-W, CHIN, -6], [W, L.top + 1, 24 * hk]], cell: draft ? 1 : 0.55, reach: 1.4 };
        R.add('head', 'face', function (x, y, z) { return Math.max(hAt(x, y, z) - 0.5, face2(x, y), (1 - z) * 0.8); }, paint('belly'), faceBox);
        if (mark === 0) R.add('head', 'ears', function (x, y, z) { return Math.max(hAt(x, y, z) - 0.6, ell2([-1.5 * hk, 11.5 * hk], [3.6 * hk, 8 * hk])(z + 0.25 * (y - CHIN - 11), y - CHIN) * 0.9, 9 * hk - Math.abs(x)); }, paint('accent'), { box: [[-W, CHIN, -14], [W, L.top, 14]], cell: draft ? 1 : 0.55, reach: 1.4 });
        if (crest === 3) R.add('head', 'brows', any([-1, 1].map(function (s) { // long yellow brows sweeping up and back
          return path([[s * 5 * hk, CHIN + 24 * hk, R.front('head', s * 5 * hk, CHIN + 24 * hk).p[2], 1.6 * ts], [s * 12 * hk, CHIN + 26.5 * hk, R.front('head', s * 12 * hk, CHIN + 24 * hk).p[2] - 1, 2 * ts], [s * 20 * hk, CHIN + 31 * hk, 0, 1.5 * ts], [s * 23 * hk, CHIN + 35 * hk, -3, 1 * ts]]);
        })), paint('accent'), { box: [[-W - 6, CHIN, -10], [W + 6, L.top + 14, 24]], cell: fine });
        key('outfit');
        var bellyF = function (b, t) { var at = skin(b, t); return function (x, y, z) { var w = 16.4 * ck + 0.012 * (y - 27) * (y - 27) * (y < 27 ? -1 : -0.6); return Math.max(at(x, y, z), Math.abs(x) - w, 4 - z); }; };
        var over = function (y0, y1) { return { box: [[-bw - 8, y0, BACK], [bw + 8, y1, 32]], cell: draft ? 1.2 : 0.7 }; };
        var boxes = { chest: over(L.seam[0] - 1, CHIN + 1), middle: over(L.seam[1] - 1, L.seam[0] + 1), rump: over(RUMP - 5, L.seam[1] + 1) };
        ['chest', 'middle', 'rump'].forEach(function (b) { R.add(b, 'belly' + b, bellyF(b, 0.5), paint('belly'), boxes[b]); });
        if (mark === 0) R.add('chest', 'bibs', function (x, y, z) { // gold patches at the shoulders
          return Math.max(R.bones.chest.at(x, y, z) - 0.95, ell2([13.6 * ck, 47.4], [6.4, 7])(Math.abs(x), y + 0.5 * (Math.abs(x) - 13)), 4 - z);
        }, paint('accent'), boxes.chest);

        // ---- face ----
        var ex = 8.6 * hk * p.eyeGap / 100, ey = CHIN + 14.7 * hk, es = p.eyeSize / 100 * hk * 0.88;
        function near(y0, y1, x) { return { box: [[-(x || W), y0, 2], [x || W, y1, 42]], cell: draft ? 0.8 : 0.45, reach: 1.2 }; }
        L.eye = [ex, ey];
        key('eyes', 'eyeSize', 'eyeGap', 'crest');
        var eyes = eyeShapes(R, Math.round(p.eyes), ex, ey, es), ring3 = mark === 4 || mark === 3;
        R.add('head', 'eyes', any(eyes.ink.map(function (f) { return grow(f, 0.3); })), ring3 && p.eyes >= 1 ? '#ffffff' : '#24222c', near(ey - 9 * es, ey + 9 * es));
        if (eyes.shine.length) R.add('head', 'shine', any(eyes.shine.map(function (f) { return grow(f, 0.3); })), '#ffffff', near(ey - 9 * es, ey + 9 * es));
        key('beak', 'beakSize', 'crest');
        var by = CHIN + 8.4 * hk, bs = p.beakSize / 100 * hk * 0.86, chirp = Math.round(p.beak), gape = chirp ? 2.2 : 0, bill = ell([0, 0, 0], [7, 4.2, 7]);
        var upper = function (x, y, z) { return bill(x, y - 1.6 + 0.07 * x * x * (1 - 0.0055 * x * x), z) * 0.8; };
        if (chirp) R.add('head', 'mouth', R.onFront('head', ell([0, -2.4, 0], [4.8, 2.6, 4]), 0, by, 0, bs), '#d94f6b', near(by - 10 * bs, by + 7 * bs, 11 * bs));
        R.add('head', 'beak', R.onFront('head', any([upper, ell([0, -2.2 - gape, -0.6], [5, 2.6, 5])]), 0, by, 0, bs, 0.4), paint('beakColor'), near(by - 10 * bs, by + 7 * bs, 11 * bs));
        if (p.blush >= 1) R.add('head', 'blush', any([-1, 1].map(function (s) { return R.onFront('head', ell([0, 0, 0], [3 * hk, 2 * hk, 1.2]), s * 13 * hk, CHIN + 7 * hk, 0); })), '#ff9fb4', near(CHIN + 2 * hk, CHIN + 13 * hk));

        dressPenguin(p, R, L, { col: col, skin: skin, fine: fine, boxes: boxes, draft: draft, key: key });
        return { rig: R, L: L };
      }

      function dressPenguin(p, R, L, o) {
        var key = o.key, g = L.g, outfit = Math.round(p.outfit), col = o.col, skin = o.skin, ck = L.ck, T = 1.3, cy = 27.5;
        wearHead(p, R, L, o);
        key('outfit', 'wingSize');
        var wings = [['wingL', g + 0.4], ['wingR', g + 0.4]], names = { chest: 'top', middle: 'middleWear', rump: 'bottoms' };
        function wearOn(b, trim, f, c, extra) { R.add(b, names[b] + (trim ? 'Trim' : ''), f, c, Object.assign({ reach: 0.9, avoid: wings }, o.boxes[b], extra)); }
        function sheet(t, cloth, trim, extra) { // the same cloth on every band; cloth(x, y, z) is negative where there is cloth
          ['chest', 'middle', 'rump'].forEach(function (b) { var at = skin(b, t); wearOn(b, trim, function (x, y, z) { var c = cloth(x, y, z); return c > 5 ? c : smax(at(x, y, z), c, 1); }, col('outfit', trim), extra); });
        }
        function lay(b, f, x, y, rz, lift) { return R.onFront(b, f, x, y, rz || 0, 1, lift === undefined ? 1.2 : lift); }
        if (outfit === 1) {
          sheet(T, function (x, y) { return Math.max(14 - y, y - 48); });
          sheet(T + 0.35, function (x, y) { return Math.max(14 - y, y - 48, Math.min(Math.abs(y - 18.6) - 1.6, Math.abs(y - 27) - 1.6, Math.abs(y - 34) - 1.6, Math.abs(y - 42.6) - 1.6)); }, 1);
        } else if (outfit === 2) {
          var strap = function (x) { return Math.abs(Math.abs(x) - 7.4 * ck) - 1.7; };
          sheet(T, function (x, y, z) { return Math.min(y - 25, Math.max(y - 42, Math.abs(x) - 10 * ck, 4 - z), Math.max(strap(x), y - 49)); });
          wearOn('chest', 1, any([-1, 1].map(function (s) { return lay('chest', slab(disc2(1.9), 1.7, 0.7), s * 7.4 * ck, 41); })), col('outfit', 1), { cell: o.fine });
          wearOn('middle', 1, lay('middle', slab(function (x, y) { return Math.abs(box2(5.2, 3.8, 1.6)(x, y)) - 0.6; }, 1.3, 0.4), 0, 31), col('outfit', 1), { cell: o.fine });
        } else if (outfit === 3) {
          var frill = function (y0, out, ph) {
            return function (x, y, z) {
              var u = x / (22 * ck), q = (z - 4.5) / 17.5, r = Math.sqrt(u * u + q * q), w = Math.cos(Math.atan2(x, z - 4.5) * 11 + ph), t = clamp((r - 0.9) * 3, 0, 1);
              return Math.max(smax((r - 1) * 18 - out - w * 0.7, Math.abs(y - y0 + (r - 0.9) * 5 - w * 1.1 * t) - 1.3, 1.2) * 0.75, (0.6 - r) * 12);
            };
          };
          wearOn('rump', 0, any([frill(19.4, 5, 0), frill(15.4, 4, 3)]), col('outfit'), { cell: o.fine + 0.1, under: 0.1 });
          sheet(T, function (x, y) { return Math.max(17 - y, y - 45 + 0.012 * x * x); }, 1);
        } else if (outfit === 4) { // quilted vest, open at the front
          sheet(T + 0.5, function (x, y, z) { return Math.max(17 - y, y - 49, z > 0 ? 3.2 - Math.abs(x) : -9) + 0.7 * Math.pow(Math.abs(Math.cos(y * 0.52)), 6); });
          wearOn('chest', 1, function (x, y, z) { return Math.max(skin('chest', T + 1)(x, y, z), 46 - y, 3 - Math.abs(x) - (z > 0 ? 0 : 9)); }, col('outfit', 1));
        } else if (outfit === 5) {
          sheet(T, function (x, y) { return Math.max(21 - y, y - 48); });
          wearOn('middle', 1, lay('middle', slab(heart2(6), 1.8, 0.8), 0, 30.6), col('outfit', 1), { cell: o.fine });
        } else if (outfit === 6) {
          sheet(T + 0.3, function (x, y) { return Math.max(12 - y, y - 49.4); });
          [['chest', 43], ['middle', 30.5], ['rump', 18]].forEach(function (b) { wearOn(b[0], 1, any([lay(b[0], slab(box2(4.6, 1, 0.5), 1.4, 0.5), 0, b[1], 0, 1.8), lay(b[0], slab(disc2(1.7), 1.7, 0.6), -3.6, b[1], 0, 2), lay(b[0], slab(disc2(1.7), 1.7, 0.6), 3.6, b[1], 0, 2)]), col('outfit', 1), { cell: o.fine }); });
        } else if (outfit === 7) {
          var tube = function (x, y, z) { var u = x / (22.6 * ck), q = (z - 4.5) / 18, r = Math.sqrt(u * u + q * q); return (Math.hypot((r - 1) * 18 - 1.6, y - 16.6) - 5) * 0.8; };
          wearOn('rump', 0, tube, col('outfit'));
          wearOn('rump', 1, both(grow(tube, 0.6), function (x, y, z) { return (Math.abs(((Math.atan2(x, z - 4.5) / TAU * 8 + 8.5) % 1 + 1) % 1 - 0.5) - 0.13) * 14; }), col('outfit', 1));
        }
        key('neck', 'outfit', 'wingSize');
        wearNeck(p, R, { bone: 'chest', y: CHIN - 5.4, z: 3.5, lift: outfit && outfit !== 7 ? 1 : 0.4, box: Object.assign({ reach: 0.9, avoid: wings.concat([['head', g + 1]]) }, o.boxes.chest, { cell: o.fine + 0.1 }) }, o);
        key('hold', 'holdSize', 'wingSize');
        var egg = Math.round(p.hold) === 6, clear = g + (outfit === 7 ? (egg ? 12 : 9) : egg && outfit ? (outfit === 3 ? 9 : 3) : 1.2); // the egg is wide: it keeps clear of the clothes too
        R.key += '|' + outfit;
        carry(p, R, { bone: 'wingR', bed: L.tip[1] - 3, x: L.tip[0] + (outfit === 7 || egg && outfit === 3 ? 5 : egg ? 3 : 1), z: BACK + 7, lean: 0.12, grip: 3, avoid: [['chest', clear], ['middle', clear], ['rump', clear], ['head', g + 1.8]] }, o);
      }
