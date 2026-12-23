      // -----------------------------------------------------------------------
      // Baby Octopus: a big-headed octopus with a topknot and jointed arms, printed in place in one go
      // -----------------------------------------------------------------------
      var WARDROBE = [
        RACK.hat,
        RACK.eyewear,
        { id: 'neck', label: 'Neck', items: RACK.neck.items.concat([['Swim ring', 'Cherry', 'Cream'], ['Tutu', 'Blush', 'Bubblegum'], ['Sailor collar', 'Cream', 'Blueberry']]) },
        { id: 'sleeve', label: 'Arms', items: [
          ['Bare arms'], ['Bangles', 'Gold', 'Cherry'], ['Striped socks', 'Mint', 'Cream'], ['Rain boots', 'Sky', 'Butter'], ['Flower bracelets', 'Bubblegum', 'Butter']] },
        { id: 'hold', label: 'Holding', items: [['Empty arms']].concat(RACK.hold.items.slice(1)) }
      ];
      var KNOTS = ['None', 'Topknot', 'Ear fins', 'Two buns'], MOUTHS = ['None', 'Smile', 'Surprised'];
      var FACE_R = 20; // the arms' first joints sit on this circle

      // Sizes for the current sliders, in mm at 100% size. An arm is a row of rings; each is drawn on its own with the middle of its
      // inner ball at the origin and the arm running along +z. r: ball radius, w and h: half width and height, next: where the next ball sits.
      function layout(p) {
        var g = p.gap / (p.size / 100), hk = p.headSize / 100, tk = p.armSize / 100, n = Math.round(p.rings), count = Math.round(p.arms), L = { g: g, hk: hk * 1.18, chin: 0, rings: [], arms: [] }, i;
        L.hr = [24.5 * hk, 21.5 * hk, 23.5 * hk];
        L.hc = [0, 17.5 + 18.5 * hk, -3 - 2.8 * hk];
        L.top = L.hc[1] + L.hr[1];
        L.temple = 21.5 * hk;
        for (i = 0; i < n; i++) {
          var t = i / Math.max(n - 1, 1), f = lerp(1, 0.7, t) * tk;
          L.rings.push({ r: 3.2 * f, w: 7.9 * f, h: 11.8 * f });
        }
        L.rings.forEach(function (a, i) {
          var b = L.rings[i + 1];
          a.from = a.r + 0.9;                                                  // the gap in front of this ring's ball
          a.next = b ? a.from + 1.8 + b.r + g : 0;
          a.to = b ? a.next + b.r + 0.9 : a.from + 13 * tk * p.tipSize / 100;  // the gap at its far end, or the tip
        });
        L.joint0 = hitch(L.rings[0].from, L.rings[0].r, g, 0);
        for (i = 0; i < count; i++) { // the arms fan out from the front, curling away from it on both sides
          var a = (i + 0.5) / count * 360; if (a > 180) a -= 360;
          var side = a < 0 ? -1 : 1, bend = side * (1 - 0.85 * Math.abs(a) / 180) * p.curl / 100, turn = a * TAU / 360, at = [FACE_R * Math.sin(turn), FACE_R * Math.cos(turn)], chain = [];
          for (var j = 0; j < n; j++) {
            if (j) turn += bend * Math.min(0.1 * (j + 1), 0.21);
            chain.push({ x: at[0], z: at[1], turn: turn });
            at = [at[0] + L.rings[j].next * Math.sin(turn), at[1] + L.rings[j].next * Math.cos(turn)];
          }
          L.arms.push({ a: a * TAU / 360, chain: chain });
        }
        return L;
      }
      // Moves a shape or a triangle list from a ring's own frame to its place in an arm.
      function placeRing(tris, at) {
        var c = Math.cos(at.turn), s = Math.sin(at.turn), out = new Float32Array(tris.length);
        for (var i = 0; i < tris.length; i += 3) { out[i] = tris[i] * c + tris[i + 2] * s + at.x; out[i + 1] = tris[i + 1]; out[i + 2] = tris[i + 2] * c - tris[i] * s + at.z; }
        return out;
      }
      function around(f, turn, r) { // a function drawn along +z, turned to face an arm and moved r mm out
        var c = Math.cos(turn), s = Math.sin(turn);
        return function (x, y, z) { return f(x * c - z * s, y, x * s + z * c - r); };
      }
      // The socket for the ball of the ring that follows: cavity, mouth, and a slot on top so the arm can curl up, wider towards the mouth for the sideways curl.
      function socket(J, r, g) {
        var half = 0.46 * r + g + 0.1, c = J.c;
        return function (x, y, z) {
          var ease = 0.2 + 0.4 * clamp(1.6 - y, 0, 1); // more room at the first layers, which print wide
          return Math.max(J.cut(x, y, z), J.cut(x, y, z + ease) - Math.max(0, ease - z + c[2]) * 9, Math.min(y - c[1], half + 0.3 * Math.max(z - c[2], 0) - Math.hypot(x, Math.min(z - c[2], 0))));
        };
      }
      function mix(a, b, t) { // two '#rrggbb' colours
        var o = '#';
        for (var i = 1; i < 7; i += 2) o += ('0' + Math.round(lerp(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), t)).toString(16)).slice(-2);
        return o;
      }

      // Builds the octopus as it prints. draft: a coarse one for the wardrobe pictures and for while a slider is held.
      function buildOctopus(p, draft) {
        var L = layout(p), g = L.g, R = new Rig(draft ? 1.5 : 0.8), S = new Rig(draft ? 1.1 : 0.6), fine = draft ? 1.1 : 0.6, hk = p.headSize / 100, i;
        function paint(k) { return COLORS[Math.round(p[k])][1]; }
        function col(slot, trim) { return itemColor(WARDROBE, p, slot, trim); }
        var base = [p.size, p.gap, p.headSize, p.armSize, p.arms, draft ? 1 : 0].join(',');
        function key() { R.key = [base].concat(Array.prototype.slice.call(arguments).map(function (k) { return p[k]; })).join(','); }
        function skin(b, t) { var at = R.bones[b].at; return function (x, y, z) { return at(x, y, z) - t; }; }

        // ---- head and skirt, one piece with a socket for each arm ----
        var hatOn = Math.round(p.hat), knot = hatOn && [8, 9].indexOf(hatOn) < 0 ? 0 : Math.round(p.knot), tk = p.armSize / 100;
        var dome = ell([0, L.hc[1], 0], L.hr), cheek = p.cheeks / 100, up = L.hc[1] - 8.4 * hk; // up: height of the eyes
        var cheeks = [-1, 1].map(function (s) { return ell([s * 11.6 * hk, up - 1.6, 10.6 * hk], [(9 + 2.4 * cheek) * hk, 9.4 * hk, (8.4 + 2.4 * cheek) * hk]); });
        var face = any([function (x, y, z) { return dome(x, y, z + 3 + 0.15 * (y - 17)) * 0.98; }].concat(cheeks), 5); // the dome leans back
        var stalk = function (x, y, z) { return Math.max(Math.hypot(x, z) - 15.4 * Math.sqrt(hk) + 0.1 * (y - 12), y - L.hc[1]); };
        var skirt = L.arms.map(function (arm) { return around(cap([0, 7, 7], [0, 4.8 * tk, 21], 7.4, 6.4 * tk), arm.a, 0); });
        var body = any([any([face, stalk], 6)].concat(skirt), 4), mainF = body;
        var reach = { box: [[-34 * hk - 6, 0, -34 * hk - 6], [34 * hk + 6, L.top + 16, 32 * hk + 6]] }, wall = L.rings[0].from + FACE_R - g / 2;
        function outOf(dir) { // where a line from the middle of the dome leaves the head
          var c = [0, L.hc[1], L.hc[2]], t = 40, l = Math.hypot(dir[0], dir[1], dir[2]), v;
          dir = dir.map(function (d) { return d / l; });
          while (t > 1 && (v = body(c[0] + dir[0] * t, c[1] + dir[1] * t, c[2] + dir[2] * t)) > 0.02) t -= Math.max(v * 0.6, 0.02);
          return { p: [c[0] + dir[0] * t, c[1] + dir[1] * t, c[2] + dir[2] * t], n: dir };
        }
        var ks = p.knotSize / 100 * hk * 1.22, beads = [];
        function bun(dir, k) { // a bun with a string of beads around it
          var q = outOf(dir), l = ring(7, 0, 0, function (t) { return ell([7.6 * Math.sin(t), 0.6, 7.6 * Math.cos(t)], [3.3, 2.7, 3.3]); });
          beads.push(put0(any(l, 0.5), q, k));
          mainF = any([mainF, put0(ell([0, 1.6, 0], [6.9, 6.4, 6.9]), q, k)]);
        }
        function put0(f, q, k) { return standOn(function (x, y, z) { return f(x / k, y / k, z / k) * k; }, q.p, q.n); }
        if (knot === 1) bun([-0.42, 0.9, -0.42], ks);
        if (knot === 3) { bun([-0.72, 0.8, -0.1], ks * 0.8); bun([0.72, 0.8, -0.1], ks * 0.8); }
        if (knot === 2) [-1, 1].forEach(function (s) { // soft fins like a dumbo octopus
          var q = outOf([s * 0.95, 0.5, -0.05]), f = pillow(any([ell2([0, 3], [5.4, 9]), ell2([-1.5 * s, 7], [4.4, 5])], 1.5), 1.6, 1.6);
          mainF = any([mainF, put(f, [q.p[0] - s * 1.5, q.p[1] - 1, q.p[2]], s * -48, ks)], 2);
        });
        var cuts = [];
        L.arms.forEach(function (arm) {
          var sock = socket(L.joint0, L.rings[0].r, g), low = L.rings[0].h + 3;
          cuts.push([around(function (x, y, z) { return Math.min(sock(x, y, z), low + 1 - y); }, arm.a, FACE_R), 0.3], [around(function (x, y, z) { return Math.min(z - wall, low - y); }, arm.a, 0), 0]);
        });
        R.bone('head', 0, cuts);
        key('cheeks', 'knotSize'); R.key += '|' + knot;
        R.add('head', 'head', mainF, paint('skin'), reach);
        if (beads.length) R.add('head', 'knot', any(beads), paint('knotColor'), { box: [[-30 * hk, 30, -34 * hk], [30 * hk, L.top + 16, 20 * hk]], cell: fine });

        // ---- arms: every arm uses the same rings, so each ring is made once and copied ----
        var last = L.rings.length - 1;
        L.rings.forEach(function (a, i) {
          var b = L.rings[i + 1], id = 'ring' + i, tip = i === last, t = last ? i / last : 1, own = hitch(a.from, a.r, g, 0), len = a.to - a.from;
          var tint = t < 0.75 ? mix(paint('armColor'), paint('midColor'), t / 0.75) : mix(paint('midColor'), paint('tipColor'), (t - 0.75) / 0.25);
          var shape = function (x, y, z) { // narrow where it hooks into the ring before, full in the middle
            var u = clamp((z - a.from) / len, 0, 1), e = tip ? Math.sqrt(Math.max(1 - Math.pow(clamp((u - 0.32) / 0.68, 0, 1), 2.2), 0.02)) : 1 - 0.1 * Math.pow(clamp((u - 0.5) * 2, 0, 1), 2);
            var s = (0.52 + 0.48 * Math.sin(clamp(u / (tip ? 0.36 : 0.62), 0, 1) * Math.PI / 2)) * e, w = a.w * s, h = a.h * (0.45 + 0.55 * s) * 0.56;
            var q = Math.hypot(x / w, (y - h * 0.8) / h);
            return Math.max((q - 1) * Math.min(w, h) * 0.9, (Math.abs(x) - 0.6 * a.w * e - y) * 0.7); // the sides slope in to the sucker at 45 degrees
          };
          var front = function (x, y, z) { return (a.from + g / 2 + 0.33 * Math.hypot(x, 0.4 * (y - a.r)) - z) * 0.94; };
          var f = function (x, y, z) { return smax(smax(shape(x, y, z), front(x, y, z) + 0.1, 1.6), z - a.to + g / 2 + 0.1, tip ? 0.3 : 1.2); };
          var foot = function (x, y, z) { var m = lerp(a.from, a.to, tip ? 0.42 : 0.56); return Math.max(Math.hypot(x, z - m) - a.w * (0.7 - 0.05 * y), y - 1.6); };
          var fin = function (x, y, z) { // fills the slot above the stem, sloping so the arm can still curl up
            return Math.max(Math.abs(x) - 0.44 * a.r, (y - a.r * 1.25 - (z + 0.2 * a.r) * 1.05) * 0.69, y - a.h * 0.86, -z - 0.2 * a.r, z - a.from - 1.4);
          }, peg = own.peg(a.from + 1.5 - 0.46 * a.r); // both end inside the wall before the next ball
          var bone = [[front, 0]];
          if (b) bone.push([socket(hitch(a.next + b.r + 0.9, b.r, g, 0), b.r, g), 0], [function (x, y, z) { return z - a.to + g / 2; }, 0]);
          if (tip) L.tipFront = front;
          S.key = [base, p.rings, tip ? p.tipSize : 0].join(',');
          S.bone(id, 0, bone);
          var bx = { box: [[-a.w - 3, 0, -a.r - 2], [a.w + 3, a.h + 5, a.to + 3]] };
          S.add(id, id, any([f, foot]), tint, Object.assign({ add: any([peg, fin], 0.6), sole: { y: 1.3, name: id + 'cup', color: paint('cupColor') } }, bx));
          sleeve(p, S, id, i, a, last, { col: col, fine: fine });
        });
        L.arms.forEach(function (arm, k) {
          S.entries.forEach(function (e) {
            var i = +e.bone.slice(4), n = k + 1;
            R.entries.push({ bone: 'arm' + n + '_' + i, name: e.name.replace(/^ring(\d+)/, function (m, d) { return 'arm' + n + 'ring' + (+d + 1); }).replace(/^sleeve/, 'arm' + n + 'wear' + (i + 1)), tris: placeRing(e.tris, arm.chain[i]), color: e.color });
          });
        });

        // ---- face ----
        var ex = 12.6 * hk * p.eyeGap / 100, es = p.eyeSize / 100 * hk * 1.06, W = 27 * hk;
        L.eye = [ex, up];
        function near(y0, y1, x) { return { box: [[-(x || W), y0, 0], [x || W, y1, 40]], cell: draft ? 0.8 : 0.45, reach: 0.9 }; }
        key('eyes', 'eyeSize', 'eyeGap', 'cheeks');
        var eyes = eyeShapes(R, Math.round(p.eyes), ex, up, es);
        R.add('head', 'eyes', any(eyes.ink), '#24222c', near(up - 9 * es, up + 9 * es));
        if (eyes.shine.length) R.add('head', 'shine', any(eyes.shine), '#ffffff', near(up - 9 * es, up + 9 * es));
        var my = up - 5.4 * hk, mouth = Math.round(p.mouth);
        key('mouth', 'cheeks');
        if (mouth === 1) { var arc = []; for (i = -4; i <= 4; i++) arc.push([i * 0.8 * hk, my + 0.11 * i * i * hk, R.front('head', i * 0.8 * hk, my + 0.11 * i * i * hk).p[2] + 0.1, 0.75]); R.add('head', 'mouth', path(arc), '#24222c', near(my - 5, my + 6, 8)); }
        if (mouth === 2) R.add('head', 'mouth', R.onFront('head', ell([0, 0, 0], [1.9 * hk, 2.3 * hk, 0.9]), 0, my, 0), '#d94f6b', near(my - 5, my + 6, 8));
        if (p.blush >= 1) R.add('head', 'blush', any([-1, 1].map(function (s) { return R.onFront('head', ell([0, 0, 0], [2.9 * hk, 1.9 * hk, 0.75]), s * 15.5 * hk, up - 6.6 * hk, 0); })), '#ff9fc0', near(up - 13 * hk, up));
        if (p.spots >= 1) {
          key('knotSize', 'cheeks');
          R.add('head', 'spots', any([[0.5, 0.9, 0.5, 3], [0.1, 0.8, 0.75, 2], [0.75, 0.62, 0.2, 2.2], [-0.6, 0.72, 0.5, 2.5], [-0.85, 0.3, -0.3, 3], [0.85, 0.35, -0.5, 3.2], [0.3, 0.75, -0.7, 2.6], [-0.3, 0.3, -0.95, 3.4], [0.4, 0.1, -0.9, 2.3]].map(function (q) {
            var o = outOf(q); return standOn(ell([0, 0, 0], [q[3] * hk, 0.9, q[3] * hk]), o.p, o.n);
          })), paint('knotColor'), { box: reach.box, cell: fine, reach: 1.4 });
        }

        // ---- wardrobe ----
        var o = { col: col, skin: skin, fine: fine, draft: draft, key: key };
        wearHead(p, R, L, o);
        key('neck', 'cheeks');
        var collar = { reach: 0.9, box: [[-34, 0, -32], [34, up + 2, 36]], cell: fine + 0.1 };
        if (p.neck <= 6) wearNeck(p, R, { bone: 'head', y: 16.6, z: 0, box: collar }, o);
        else bodywear(p, R, L, collar, o);
        if (p.hold) {
          var end = L.arms[0].chain[last], reachOut = L.rings[last].from + 4.4 * tk;
          key('hold', 'holdSize', 'curl', 'rings', 'tipSize');
          R.bone('arm1_' + last, 0, [[function (x, y, z) { // keeps clear of the link before
            var c = Math.cos(end.turn), s = Math.sin(end.turn); x -= end.x; z -= end.z;
            return Math.min(L.tipFront(x * c - z * s, y, x * s + z * c), L.rings[last - 1].h + 3 - y);
          }, 0]]);
          carry(p, R, { bone: 'arm1_' + last, bed: 0, x: end.x + reachOut * Math.sin(end.turn), z: end.z + reachOut * Math.cos(end.turn), lean: 0, grip: 4.5, avoid: [] }, o);
        }
        return { rig: R, L: L };
      }

      // Neckwear that only an octopus wears.
      function bodywear(p, R, L, box, o) {
        var it = Math.round(p.neck), c1 = o.col('neck'), c2 = o.col('neck', 1), at = o.skin('head', 0);
        if (it === 7) { // a striped swim ring
          var tube = put(torus(20.6, 4.8), [0, 15.4, 0]);
          R.add('head', 'neck', tube, c1, box);
          R.add('head', 'neckTrim', both(grow(tube, 0.6), function (x, y, z) { return (Math.abs(((Math.atan2(x, z) / TAU * 8 + 8.5) % 1 + 1) % 1 - 0.5) - 0.13) * 14; }), c2, box);
        } else if (it === 8) { // two wavy frills
          var frill = function (y0, out, ph) {
            return function (x, y, z) {
              var r = Math.hypot(x, z), w = Math.cos(Math.atan2(x, z) * 13 + ph), t = clamp((r - 16) / 6, 0, 1);
              return Math.max(smax(r - out - w * 0.7, Math.abs(y - y0 + (r - 16) * 0.12 - w * 1.2 * t) - 1.2, 1.2) * 0.75, 12 - r);
            };
          };
          R.add('head', 'neck', any([frill(14.4, 26, 0), frill(17.6, 23.5, 3)]), c1, box);
          R.add('head', 'neckTrim', function (x, y, z) { return Math.max(at(x, y, z) - 1.6, Math.abs(y - 19.2) - 1.3); }, c2, box);
        } else { // a smooth collar with a stripe and a knotted tie in front
          var cloth = function (t, y0, y1) { return function (x, y, z) { return smax(at(x, y, z) - t, Math.max(y0 - y, y - y1), 1); }; };
          R.add('head', 'neck', cloth(1.4, 12.4, 20.6), c1, box);
          R.add('head', 'neckTrim', any([cloth(2, 14, 15.8), R.onFront('head', ell([0, 0, 0], [2.6, 2.4, 2.6]), 0, 15.4, 0, 1, 2)].concat([-1, 1].map(function (s) {
            return R.onFront('head', put(ell([0, 0, 0], [2, 4.4, 1.8]), [s * 3, -4, 0], s * 30), 0, 15.4, 0, 1, 1.8);
          }))), c2, box);
        }
      }

      // Arm wear for ring i, drawn in the ring's own frame.
      function sleeve(p, S, id, i, a, last, o) {
        var it = Math.round(p.sleeve);
        if (!it) return;
        var at = S.bones[id].at, c1 = o.col('sleeve'), c2 = o.col('sleeve', 1), k = a.w / 6, mid = lerp(a.from, a.to, 0.55);
        var box = { box: [[-a.w - 4, 0, a.from - 1], [a.w + 4, a.h + 9, a.to + 4]], cell: o.fine, under: 0.12 };
        function shell(t, lo, hi) { return function (x, y, z) { return smax(at(x, y, z) - t, Math.max(lo - z, z - hi), 1); }; }
        S.key += '|' + it;
        if (it === 1 && i === Math.min(1, last)) {
          S.add(id, 'sleeve', shell(1.1, mid - 1.5, mid + 1.5), c1, box);
          S.add(id, 'sleeveTrim', ball([0, a.h + 0.6, mid], 1.9 * k), c2, box);
        } else if (it === 2 && i >= last - 1) {
          S.add(id, 'sleeve', shell(0.7, a.from - 1, a.to + 3), c1, box);
          var step = function (x, y, z) { return Math.abs(((z - a.from) / 4.2 % 1 + 1) % 1 - 0.5) * 4.2 - 1; };
          S.add(id, 'sleeveTrim', function (x, y, z) { return smax(at(x, y, z) - 1, step(x, y, z), 0.6); }, c2, Object.assign({}, box, { under: 0.24 }));
        } else if (it === 3 && i === last) {
          S.add(id, 'sleeve', shell(1, a.from + 1.5, a.to + 3), c1, box);
          S.add(id, 'sleeveTrim', any([shell(1.7, a.from + 1.6, a.from + 4), function (x, y, z) { return smax(at(x, y, z) - 1.6, Math.max(y - 1.6, a.from + 2 - z), 0.5); }]), c2, box);
        } else if (it === 4 && i === Math.min(1, last)) {
          S.add(id, 'sleeve', any([shell(0.8, mid - 1, mid + 1), standOn(function (x, y, z) { return slab(flower2(5, 4.6 * k, 1.7 * k), 1.1, 0.8)(x, z, y); }, [0, a.h + 0.9, mid], [0, 1, 0.001])]), c1, box);
          S.add(id, 'sleeveTrim', ball([0, a.h + 1.8, mid], 1.7 * k), c2, box);
        }
      }
