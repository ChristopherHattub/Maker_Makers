      // =======================================================================
      // Flexi bugs (source: tools/flexi-v2/bug.js), shared by the beetle, ant and grasshopper pages.
      // A head with standing antennae, three thorax links that carry six jointed legs, and an abdomen chain, printed flat in one go.
      // A species (BUG, set in its own file) gives the proportions: the body links, the head, the legs, the antennae and the markings.
      // =======================================================================
      var WARDROBE = [RACK.hat, RACK.eyewear, RACK.neck, LONG_BACK, { id: 'paws', label: 'Feet', items: [['Bare feet']].concat(RACK.paws.items.slice(1)) }, RACK.tailwear, { id: 'hold', label: 'Holding', items: [['Empty hands']].concat(RACK.hold.items.slice(1)) }];
      var MARKS = ['Plain', 'Stripes', 'Spots', 'Hearts', 'Diamonds', 'Flowers', 'Patches'], TAILS = ['Round', 'Pointed', 'Heart', 'Star'], TIPS = ['Round bulbs', 'Clubs', 'Hearts', 'Plain'], MOUTHS = ['Mandibles', 'Smile', 'Both', 'Little o'], FEET = ['Claws', 'Round toes'];

      function headed(f, x0, z0, a, r) { var q = around(f, a, r); return function (x, y, z) { return q(x - x0, y, z - z0); }; } // a function along +z, turned to heading a and moved r mm out from (x0, z0)

      // Sizes for the current sliders, in mm at 100% size. The head sits in front (z > 0); thorax and abdomen run backwards from it.
      function layout(p) {
        var g = p.gap / (p.size / 100), hk = p.headSize / 100, ck = p.chub / 100, tk = p.tailSize / 100, lk = p.legLength / 100, L = { g: g, chin: 0, bands: 3 }, l, H = BUG.head;
        L.hr = H.r.map(function (v) { return v * hk; }); L.hc = H.c.map(function (v) { return v * hk; }); L.top = L.hc[1] + L.hr[1]; L.hk = H.hat * hk; L.wreath = true;
        l = L.links = sizeLinks(BUG.links(p, ck, tk), g);
        L.r0 = H.back * hk; L.end = L.r0 + l[0].from; L.joint0 = hitch(l[0].from, l[0].r, g, 0);
        L.chain = runLinks(l, 0, -L.r0, Math.PI, function () { return 0; });
        L.back = l.map(function (a, i) { return L.chain[0].z - L.chain[i].z; }); // how far each link's ball sits behind the first one
        L.span = L.back[l.length - 1] + l[l.length - 1].to;

        // legs: three pairs on the three thorax links; a species can have its own back pair
        L.leg = sizeLinks(BUG.leg(lk), g); L.hind = BUG.hind ? sizeLinks(BUG.hind(lk), g) : L.leg;
        L.legJoint = hitch(L.leg[0].from, L.leg[0].r, g, 0); L.hindJoint = hitch(L.hind[0].from, L.hind[0].r, g, 0); L.legs = []; L.hip = [];
        [1, 2, 3].forEach(function (k) {
          var a = l[k - 1], z = L.chain[k - 1].z - lerp(a.from, a.to, 0.5), set = k === 3 ? L.hind : L.leg, q = { x: a.w - 6, r: 5.4, a: BUG.legAt[k] / 180 * Math.PI, set: set, joint: k === 3 ? L.hindJoint : L.legJoint };
          L.hip[k] = q;
          [-1, 1].forEach(function (s) { var h = s * q.a; L.legs.push({ id: 'leg' + (s < 0 ? 'L' : 'R') + k, k: k, s: s, set: set, chain: runLinks(set, s * q.x + q.r * Math.sin(h), z + q.r * Math.cos(h), h, function () { return 0; }) }); });
        });
        return L;
      }
      // A smooth shell over several links: an egg from s0 to s1 (mm behind the first ball), widest a little before the middle.
      function dome(s0, s1, w, h, low) {
        var len = s1 - s0, mid = s0 + len * 0.42, R = len * 0.6;
        return function (x, y, s) { var t = (s - mid) / R, X = x / w, Y = (y - low) / (h - low); return (Math.pow(Math.pow(t * t, 1.15) + X * X + Y * Y, 0.5) - 1) * Math.min(w, h - low, R) * 0.9; };
      }

      function buildBug(p, draft) {
        var L = layout(p), g = L.g, R = new Rig(draft ? 1.3 : 0.7), S = new Rig(draft ? 1.2 : 0.62), fine = draft ? 1 : 0.55, hk = p.headSize / 100;
        function paint(k) { return COLORS[Math.round(p[k])][1]; }
        function col(slot, trim) { return itemColor(WARDROBE, p, slot, trim); }
        function skin(b, t) { var at = R.bones[b].at; return function (x, y, z) { return at(x, y, z) - t; }; }
        var base = [p.size, p.gap, p.chub, draft ? 1 : 0].join(','), hide = paint('skin'), hot = paint('accent'), marks = Math.round(p.marks), horn = Math.round(p.horn || 0), back = Math.round(p.saddle), feet = Math.round(p.paws), last = L.links.length - 1, tipKind = Math.round(p.tailTip), seatLink = 2;
        function key() { R.key = [base, p.headSize].concat(Array.prototype.slice.call(arguments).map(function (k) { return p[k]; })).join(','); }
        // A hip: a stub with a socket for a limb. J: the joint, b: the limb's first link, (x0, z0), a, r: where it points from.
        function hip(b, x0, z0, a, r, w) { return headed(any([cap([0, 4, -3], [0, 4, b.from - 1.6], w), cuff(hitch(b.from, b.r, g, 0), b.r, g, 1.8)], 1), x0, z0, a, r); }
        function hipCuts(J, b, x0, z0, a, r) { var sock = socket(J, b.r, g, true), wall = b.from - g / 2; return [[headed(sock, x0, z0, a, r), 0.3], [headed(function (x, y, z) { return Math.min(z - wall, 9 - Math.abs(x), 12 - y); }, x0, z0, a, r), 0]]; }

        // ---- bands and tail ----
        var plain = {}; // a band without its hips, for clothes
        function tint(i) { return BUG.tint ? BUG.tint(p, i, paint) : hide; }
        function hipOf(a) { return L.hip[a.legs]; }
        function flatShape(kind) { return [null, null, null, function (x, y) { return heart2(4.4)(x, y); }, poly2([[0, 3.2], [4.8, 0], [0, -3.2], [-4.8, 0]]), flower2(5, 4.6, 1.7)][kind]; }
        buildLinks(S, L.links, {
          g: g, id: 'link', first: false, fine: fine, color: tint, key: function (i) { return [base, p.links, p.tailSize, p.legLength, p.abdomen, i === last ? p.tailTip : 0].join(','); },
          shape: function (a, i, tip) {
            var c = a.from, tk = p.tailSize / 100, b = plain[i] = BUG.body(L, a, i, tip, p), m = lerp(a.from, a.to, 0.5);
            if (a.legs) { var q = hipOf(a); return any([b].concat([-1, 1].map(function (s) { return hip(q.set[0], s * q.x, m, Math.PI * s - s * q.a, q.r, q.set[0].r + 2.2); })), 1.6); }
            if (!tip || !tipKind) return b;
            var end = a.to - 3;
            if (tipKind === 1) return any([b, path([[0, 4 * tk, end - 4, 4 * tk], [0, 3.4 * tk, end + 4 * tk, 2.4 * tk], [0, 3 * tk, end + 9 * tk, 1.2 * tk]])], 2);
            return any([b, put(pillow([null, null, heart2(7), star2(5, 8.4, 4.4)][tipKind], 1.6, 2.2), [0, 3.4, end + 4], 0, tk, tipKind === 2 ? 90 : -90)], 1.4);
          },
          cuts: function (a, i) {
            if (!a.legs) return [];
            var q = hipOf(a);
            return [].concat.apply([], [-1, 1].map(function (s) { return hipCuts(q.joint, q.set[0], s * q.x, lerp(a.from, a.to, 0.5), Math.PI * s - s * q.a, q.r); }));
          },
          deco: function (a, i, c) {
            var n = i + 1, thin = Object.assign({}, c.box, { reach: 1.4, under: 0.1 }), band = i < L.bands, m = c.mid, bare = band && back && (i === seatLink || back === 6);
            S.key += '|' + [marks, p.ridges, bare, p.seam, p.wings, back].join(',');
            if (BUG.deco) BUG.deco({ p: p, L: L, S: S, a: a, i: i, c: c, n: n, thin: thin, paint: paint, back: back, bare: bare });
            if ((band || (!c.tip && !a.waist)) && marks && marks < 6 && !bare && !(i === 0 && p.neck)) {
              var f = flatShape(marks), k = a.w / 17;
              S.add(c.id, 'mark' + n, function (x, y, z) {
                var d = marks === 1 ? Math.abs(z - m) - 1.7 : marks === 2 ? Math.min(Math.hypot(x, z - m) - 2.6 * k, Math.hypot(Math.abs(x) - 6.8 * k, z - m) - 1.9 * k) : f(x, m - z);
                return Math.max(c.at(x, y, z) - 0.45, d, a.h * (marks === 1 ? 0.62 : 0.6) - y, a.front(x, y, z) + 0.4);
              }, paint('mark'), thin);
            }
            if (!band && !c.tip && !a.waist && p.ridges >= 1) { // two rows of bumps along the abdomen
              var l = [], y0 = a.h; [-1, 1].forEach(function (s) { [0.42, 0.7, 0.96].forEach(function (u) { var z = lerp(a.from, a.to, u) - 0.6, x = s * a.w * 0.62, y = c.top(z, x); l.push(ell([x, y - 0.2, z], [1, 1.1, 1.1])); }); });
              S.add(c.id, 'ridges' + n, both(any(l), function (x, y, z) { return a.front(x, y, z) + 0.3; }), hot, thin);
            }
            if (band) {
              var worn = Object.assign({}, c, { at: function (x, y, z) { return Math.max(plain[i](x, y, z), z - a.to, a.from - z); } });
              if (i === 0) collar(p, S, a, worn, { col: col });
              if (back === 6 && !(p.neck && i === 0)) jumper(S, a, worn, { col: col });
            } else tailWear(p, S, c.id, i, a, last, { col: col, fine: fine, mid: m, top: c.top(m) });
          }
        });
        placeLinks(R, S, 'link', L.chain);
        L.links.forEach(function (a, i) { shareLink(R, S, 'link' + i, L.chain[i]); });

        // ---- legs: made once, copied eight times ----
        var foot = Math.round(p.feet), fk = p.pawSize / 100, legKey = [base, p.legLength].join(',');
        [['leg', L.leg]].concat(BUG.hind ? [['hind', L.hind]] : []).forEach(function (d) { buildLinks(S, d[1], {
          g: g, id: d[0], first: false, fine: fine, color: function (i) { return i === 2 && BUG.socks ? hot : hide; }, key: function (i) { return [legKey, d[0], i === 3 ? [foot, p.pawSize] : 0].join(','); },
          shape: function (a, i, tip) {
            if (!tip) return i || !a.thigh ? linkBody(a, false, 0.12) : any([linkBody(a, false, 0.12), cap([0, a.thigh - 1, a.from + a.thigh * 0.8], [0, 4.5, a.next - 5], a.thigh, 4.4)], 1.2);
            var c = a.from, l = [cap([0, 2.8, c + 1], [0, 2.4, c + 3], 2.9)];
            [-1, 1].forEach(function (s) { l.push(foot ? ell([s * 1.7 * fk, 2.1, c + 6], [2.5 * fk, 2.4, 3.6 * fk]) : cap([s * 0.9, 2.3, c + 3], [s * 2.7 * fk, 1.6, c + 3 + 5.8 * fk], 2.3, 1.5)); });
            return any(l, 0.6);
          },
          deco: function (a, i, c) {
            var bx = Object.assign({}, c.box, { under: 0.12 });
            S.key += '|' + feet;
            if (a.thigh && !i && BUG.thigh) BUG.thigh(S, a, c, Object.assign({}, bx, { reach: 1.4 }), paint);
            if (p.knees >= 1 && i === 1) S.add(c.id, 'knee', function (x, y, z) { return Math.max(c.at(x, y, z) - 0.6, Math.abs(z - a.from - 2.6) - 1.3, Math.abs(x) - 2, a.h * 0.5 - y); }, hot, Object.assign({}, bx, { reach: 1.4 })); // coloured per leg below
            var c1 = col('paws'), c2 = col('paws', 1), f = i === 3 ? function (x, y, z) { return c.at(x, y, z); } : c.at;
            if (feet === 1 && i > 1) { S.add(c.id, 'paw' + i, grow(f, 0.6), c1, bx); S.add(c.id, 'paw' + i + 'Trim', function (x, y, z) { return Math.max(f(x, y, z) - 0.95, Math.abs(((z - a.from) / 3.4 % 1 + 1) % 1 - 0.5) * 3.4 - 0.75); }, c2, Object.assign({}, bx, { under: 0.24 })); }
            if (feet === 2 && i === 3) {
              var boot = any([ell([0, 2.4, a.from + 6], [4.4, 4.2, 5.8]), cap([0, 3, a.from + 2], [0, 4.6, a.from + 2.4], 3.6)], 1);
              S.add(c.id, 'paw3', boot, c1, bx);
              S.add(c.id, 'paw3Trim', function (x, y, z) { return Math.max(boot(x, y, z) - 0.6, y - 1.4); }, c2, bx);
            }
            if (feet === 3 && i === 2) { S.add(c.id, 'paw2', function (x, y, z) { return Math.max(f(x, y, z) - 1, Math.abs(z - c.mid) - 1.5); }, c1, bx); S.add(c.id, 'paw2Trim', function (x, y, z) { return Math.max(f(x, y, z) - 1.4, Math.abs(z - c.mid) - 0.6); }, c2, bx); }
          }
        }); });
        L.legs.forEach(function (q) {
          var knee = paint(['pinA', 'pinB', 'pinC'][q.k - 1]);
          S.entries.forEach(function (e) {
            var m = (q.k === 3 && BUG.hind ? /^hind(\d)$/ : /^leg(\d)$/).exec(e.bone), i = m && +m[1];
            if (m) R.entries.push({ bone: q.id + '_' + i, name: e.name === 'knee' ? q.id + 'knee' : e.name === 'chevron' ? q.id + 'chevron' : /^paw/.test(e.name) ? 'paw' + q.id.slice(3) + e.name.slice(3) : i === 3 ? q.id + 'foot' : q.id + 'part' + (i + 1), tris: placeRing(e.tris, q.chain[i]), color: e.name === 'knee' ? knee : e.color });
          });
        });

        // ---- head ----
        var H = BUG.head, ex = H.eye[0] * hk * p.eyeGap / 100, ey = H.eye[1] * hk, es = p.eyeSize / 100 * hk * H.eye[2], W = 24 * hk, wall = L.end - g / 2, chk = p.cheeks / 100;
        R.bone('head', 0, [[around(socket(L.joint0, L.links[0].r, g, true), Math.PI, L.r0), 0.3], [function (x, y, z) { return -z - wall; }, 0]]);
        key('cheeks');
        var body = any([H.shape(L, hk, chk), around(cuff(L.joint0, L.links[0].r, g), Math.PI, L.r0)], 2);
        R.add('head', 'head', function (x, y, z) { return smax(body(x, y, z), -z - wall + 0.1, 1.4); }, BUG.headColor ? paint(BUG.headColor) : hide, { box: [[-W, 0, -L.end - 2], [W, 30 * hk, 27 * hk]] });
        var tone = parseInt(paint(BUG.headColor || 'skin').slice(1), 16), dark = (tone >> 16) + (tone >> 8 & 255) + (tone & 255) < 260; // the smile turns white on a dark face
        var at = R.bones.head.at, thin = { box: [[-W, 0, -L.end], [W, 30 * hk, 30 * hk]], cell: draft ? 0.8 : 0.45, reach: 1.4 }, mouth = Math.round(p.mouth);
        if (mouth === 0 || mouth === 2) { var fz = R.front('head', H.jaw[0] * hk, 3.4 * hk).p[2]; R.add('head', 'fangs', any([-1, 1].map(function (s) { return path(H.jaws(s, hk, fz)); }), 0.6), BUG.jawColor ? paint(BUG.jawColor) : hot, thin); }
        if (mouth === 1 || mouth === 2) { var arc = [], my = H.mouth * hk; for (var i = -5; i <= 5; i++) { var x = i * 0.8 * hk, y = my + 0.09 * i * i * hk; arc.push([x, y, R.front('head', x, y).p[2], 0.75]); } arc = path(arc); R.add('head', 'mouth', function (x, y, z) { return Math.max(arc(x, y, z), at(x, y, z) - 0.35); }, dark ? '#ffffff' : '#24222c', thin); }
        if (mouth === 3) R.add('head', 'mouth', R.onFront('head', ell([0, 0, 0], [1.7 * hk, 2 * hk, 0.8]), 0, H.mouth * hk), '#8a3b2e', thin);
        if (marks && marks !== 1 && marks < 6 && !(p.hat && p.hat !== 9)) { key('cheeks', 'marks'); var f = flatShape(marks); R.add('head', 'headMark', function (x, y, z) { return Math.max(at(x, y, z) - 0.45, marks === 2 ? Math.min(Math.hypot(x, z + 5) - 2.8, Math.hypot(Math.abs(x) - 6.6, z + 3) - 2) : f(x, -5 - z), 14 * hk - y); }, paint('mark'), thin); }

        if (horn) {
          key('cheeks', 'horn', 'headSize');
          if ((horn === 1 || horn === 3) && !(p.hat && p.hat !== 9)) R.add('head', 'horn', any([cap([0, 15 * hk, 7 * hk], [0, 24 * hk, 11 * hk], 3.6 * hk, 2.4 * hk), cap([0, 24 * hk, 11 * hk], [0, 31 * hk, 15 * hk], 2.4 * hk, 1.2 * hk)], 1), hot, { box: [[-6 * hk, 8 * hk, 0], [6 * hk, 36 * hk, 22 * hk]], cell: draft ? 0.8 : 0.45, reach: 1.4 });
          if (horn === 2 || horn === 3) R.add('head', 'jaws', any([-1, 1].map(function (q) { return path([[q * 5.4 * hk, 2.4, 9 * hk, 2.8], [q * 9 * hk, 2, 17 * hk, 2.6], [q * 8.6 * hk, 1.6, 24 * hk, 2.2], [q * 4 * hk, 1, 30 * hk, 1.5]]); }), 0.6), hot, { box: [[-16 * hk, 0, 4], [16 * hk, 8, 36 * hk]], cell: draft ? 0.8 : 0.45, reach: 1.4 });
        }

        // ---- antennae: they stand on the head, leaning at most 45°, with a ring for every joint ----
        key('cheeks', 'antSize', 'tips');
        var ak = p.antSize / 100, tips = Math.round(p.tips), foot0 = H.antenna[0], stem = [[], [], [], []], way = H.antenna.map(function (q) { return [0, 1, 2].map(function (k) { return (foot0[k] + (q[k] - foot0[k]) * ak) * hk; }).concat(q[3]); });
        [-1, 1].forEach(function (s) {
          var P = way.map(function (q) { return [s * q[0], q[1], q[2], q[3]]; }), e = P[P.length - 1], d = P[P.length - 2], n, u;
          stem[0].push(path(P));
          for (n = 0; n < P.length - 1; n++) for (u = 0; u < 3; u++) { var t = (u + 0.5) / 3, c = [0, 1, 2, 3].map(function (k) { return lerp(P[n][k], P[n + 1][k], t); }), v = [0, 1, 2].map(function (k) { return P[n + 1][k] - P[n][k]; }), vl = Math.hypot(v[0], v[1], v[2]) / 1.1; if (n >= (H.beads || 0)) stem[BUG.beadColor ? (n * 3 + u) % 2 + 1 : 0].push(cap(c.slice(0, 3).map(function (q, k) { return q - v[k] / vl; }), c.slice(0, 3).map(function (q, k) { return q + v[k] / vl; }), c[3] + 0.5)); }
          var out = [e[0] - d[0], e[1] - d[1], e[2] - d[2]], ol = Math.hypot(out[0], out[1], out[2]); out = out.map(function (q) { return q / ol; });
          if (tips === 0) stem[3].push(ball([e[0], e[1] + 1, e[2]], 3.2 * hk));
          if (tips === 1) stem[3].push(cap([e[0] - out[0], e[1] - out[1], e[2] - out[2]], [e[0] + out[0] * 5, e[1] + out[1] * 5, e[2] + out[2] * 5], 2.6 * hk, 2.2 * hk));
          if (tips === 2) stem[3].push(put(pillow(heart2(4.6), 1.3, 1.9), [e[0], e[1] + 2.4, e[2]], 0, hk));
        });
        var hi = way.reduce(function (m, q) { return [Math.max(m[0], q[0]), Math.max(m[1], q[1]), Math.max(m[2], q[2])]; }, [0, 0, 0]), ab = { box: [[-hi[0] - 8, 8, -6], [hi[0] + 8, hi[1] + 14, hi[2] + 8]], cell: draft ? 0.8 : 0.45, reach: 1.2 };
        R.add('head', 'antennae', any(stem[0].concat([-1, 1].map(function (s) { var b = way[0]; return ell([s * b[0], b[1], b[2]], [3.4 * hk, 2.6 * hk, 3.4 * hk]); })), 0.8), BUG.antColor ? paint(BUG.antColor) : hide, ab);
        if (stem[1].length) R.add('head', 'antBeads', any(stem[1]), paint(BUG.beadColor), ab);
        if (stem[2].length) R.add('head', 'antRings', any(stem[2]), paint(BUG.ringColor), ab);
        if (stem[3].length) R.add('head', 'antTips', any(stem[3]), hot, ab);

        // ---- eyes ----
        key('eyes', 'eyeSize', 'eyeGap', 'cheeks');
        var eyes = eyeShapes(R, Math.round(p.eyes), ex, ey, es), eb = { box: [[-W, 0, -4], [W, ey + 9 * es, 29 * hk]], cell: draft ? 0.8 : 0.45, reach: 3 };
        if (H.rim) R.add('head', 'eyeRim', any([-1, 1].map(function (s) { return R.onFront('head', ell([0, 0.6 * es, 0], [5.6 * es, 6.2 * es, 0.9]), s * ex, ey, 0); })), paint(H.rim), thin);
        R.add('head', 'eyes', any(eyes.ink), '#24222c', eb);
        if (eyes.shine.length) R.add('head', 'shine', any(eyes.shine), '#ffffff', eb);
        if (p.blush >= 1) R.add('head', 'blush', any([-1, 1].map(function (s) { return R.onFront('head', ell([0, 0, 0], [2.3 * hk, 1.5 * hk, 0.75]), s * (H.eye[0] + 1.6) * hk, (H.eye[1] - 6.4) * hk, 0); })), '#ff8f9f', thin);

        // ---- wardrobe ----
        function onTop(b, z) { var y = 40; while (y > 0 && R.bones[b].at(0, y, z) > 0) y -= 0.1; return y; }
        var o = { col: col, skin: skin, fine: fine, draft: draft, key: key, onTop: onTop }, seat = L.links[seatLink], bone = 'link' + seatLink, sz = L.chain[seatLink].z - lerp(seat.from, seat.to, 0.5), roomy = above(seat, Math.max(seat.h, L.links[seatLink - 1].h) + 1.2, g);
        L.eye = [ex, ey]; L.temple = L.hr[0]; L.eyeLift = 1;
        wearHead(p, R, L, o);
        key('saddle', 'links', 'bands');
        o.seat = { bone: bone, z: sz, drop: 1, box: [[-24, 2, sz - 16], [24, 52, sz + 16]], avoid: [] };
        R.bones[bone].cuts = R.bones[bone].cuts.slice(1, 2).concat(R.bones[bone].cuts.slice(3), [[function (x, y, z) { return roomy(x, y, L.chain[seatLink].z - z); }, 0]]);
        if (back && back < 6) backWear(p, R, L, o); else if (back === 7) backWings(p, R, o.seat, o);
        if (p.hold) {
          key('hold', 'holdSize', 'legLength');
          var P = L.legs[0].chain[3], out = L.leg[3].from + 3.6;
          R.bone('legL1_3', 0, []);
          carry(p, R, { bone: 'legL1_3', bed: 0, x: P.x + out * Math.sin(P.turn), z: P.z + out * Math.cos(P.turn), lean: 0, grip: 5, avoid: [] }, o);
        }
        return { rig: R, L: L };
      }
