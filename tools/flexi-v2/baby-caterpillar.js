      // -----------------------------------------------------------------------
      // Caterpillar: a big round head standing on a chest with two little arms, then a row of fat round rings and a tail with a face of its own.
      // The rings turn on cone pins and every ring has two short legs on hinges. It prints in place, all in one straight line.
      // -----------------------------------------------------------------------
      var WARDROBE = [RACK.hat, RACK.eyewear, RACK.neck, SLIM_BACK, RACK.tailwear, { id: 'hold', label: 'Tail holds', items: [['Nothing']].concat(RACK.hold.items.slice(1)) }];
      var PATTERNS = ['Plain', 'Patches', 'Diamonds', 'Stripes', 'Hearts', 'Dots', 'Saddles'], CROWNS = ['Plain', 'Y mark', 'Heart', 'Star', 'Cap'], MOUTHS = ['Little mouth', 'Big smile', 'Tongue out', 'Surprised'], TAILS = ['Little face', 'Horn', 'Heart', 'Star', 'Bobble'], FEELERS = ['None', 'Balls', 'Clubs', 'Tufts'];
      var RAINBOW = [0, 1, 2, 3, 1, 0, 4, 2, 3, 4]; // which ring colour each ring has, over and over
      var PITCH = 13.4, PIN = 3.9, LEAD = PIN + 1.1; // mm from one pin to the next, the size of a pin, and how far a ring starts in front of its pin

      // Sizes for the current sliders, in mm at 100% size. The middle of the head is at z = 0, the rings follow behind it (z < 0); s = -z.
      // links[i] is ring i, drawn from its own pin with z towards the tail; the last one is the tail.
      function layout(p) {
        var g = clamp(p.gap / (p.size / 100), 0.32, 0.5), hk = p.headSize / 100, ck = p.chub / 100, n = Math.round(p.links), kind = Math.round(p.tailTip), L = { g: g, chin: 0, links: [], crown: 0, ck: ck }, i;
        L.hr = [18.6 * hk, 16.4 * hk, 16 * hk]; L.hc = [0, 21 + 15.4 * hk, 0]; L.top = L.hc[1] + L.hr[1]; L.hk = hk; L.wreath = true;
        L.J = []; L.R = []; L.face = []; L.mid = [];
        for (i = 0; i < n; i++) { L.J.push(25.6 + PITCH * i); L.R.push(PIN); L.face.push(L.J[i] - LEAD); L.mid.push(11.4); }
        for (i = 0; i < n; i++) {
          var tip = i === n - 1, f = Math.round(20 * (tip ? 0.8 : i > n - 4 ? 1 - 0.05 * (i - n + 4) : 1)) / 20; // the last rings are a little smaller
          L.links.push({ r: PIN, w: 15.4 * f * ck, h: 28 * f * (0.5 + 0.5 * ck), from: -LEAD, next: tip ? 0 : PITCH, to: tip ? (kind === 0 ? 17 : kind === 1 ? 20 : 13) : PITCH - LEAD });
        }
        L.chain = L.J.map(function (J) { return { x: 0, z: -J, turn: Math.PI, bend: 0 }; });
        // legs: a short shin and a round foot, on two hinges that lie on the bed
        L.m = PITCH / 2 - LEAD; // the middle of a ring
        L.hinge = hinge(3.5, 3.5, Math.min(g, 0.5), 1.3, 3.3); L.shin = 9; L.foot = 7.4; L.legs = [];
        L.links.forEach(function (a, i) {
          if (i === n - 1) return;
          a.x0 = a.w - 3.4;
          [-1, 1].forEach(function (sd) { L.legs.push({ id: 'leg' + (sd < 0 ? 'L' : 'R') + (i + 1), i: i, s: sd, chain: [0, L.shin].map(function (x) { return { x: sd * (a.x0 + x), z: -L.J[i] - L.m, turn: sd * Math.PI / 2 }; }) }); });
        });
        L.arm = { x0: 11.4 * (0.5 + 0.5 * ck), z: -8.4 }; // little arms on the chest, on the same hinges
        [-1, 1].forEach(function (sd) { L.legs.push({ id: 'arm' + (sd < 0 ? 'L' : 'R'), i: -1, s: sd, chain: [{ x: sd * L.arm.x0, z: L.arm.z, turn: sd * Math.PI / 2 }] }); });
        return L;
      }

      function buildCaterpillar(p, draft) {
        var L = layout(p), g = L.g, R = new Rig(draft ? 1.2 : 0.62), S = new Rig(draft ? 1.2 : 0.62), fine = draft ? 1 : 0.55, hk = p.headSize / 100;
        function paint(k) { return COLORS[Math.round(p[k])][1]; }
        function col(slot, trim) { return itemColor(WARDROBE, p, slot, trim); }
        function skin(b, t) { var at = R.bones[b].at; return function (x, y, z) { return at(x, y, z) - t; }; }
        var base = [p.size, p.gap, p.chub, draft ? 1 : 0].join(','), hide = paint('skin'), mark = paint('mark'), pat = Math.round(p.pattern), last = L.links.length - 1, back = Math.round(p.saddle), kind = Math.round(p.tailTip), rb = Math.round(p.rainbow), kn = L.hinge;
        function key() { R.key = [base, p.headSize].concat(Array.prototype.slice.call(arguments).map(function (k) { return p[k]; })).join(','); }
        function tone(i) { return i < 0 ? hide : i === last && kind !== 1 ? mark : rb === 0 ? paint('r' + RAINBOW[i % 10]) : rb === 1 && i % 2 === 0 ? mark : hide; }
        var dress0 = 1, dress1 = Math.min(last - 2, dress0 + (back === 1 ? 7 : 99)), seatLink = 2;
        var blot = [null, any([rod2([0, 2.4], [-3, -1.6], 1.7, 1.5), rod2([-3, -1.6], [3, -1.6], 1.5), rod2([3, -1.6], [0, 2.4], 1.5, 1.7), disc2(2.4)], 1), poly2([[0, 3.7], [5, 0], [0, -3.7], [-5, 0]]), null, function (x, y) { return heart2(4)(x, y + 0.4); }, null, any([rod2([-4.6, 0], [4.6, 0], 2.2), disc2(3)], 1)][pat];

        // ---- the rings ----
        var cut = slices(L, g, 0.24), seen = {};
        // A fat ring: round over the top, narrowing at 42 degrees below its widest point down to a flat foot
        function ring(a, from, to) {
          var rim = a.h * 0.42, len = to - from;
          return function (x, y, z) {
            var u = Math.abs(clamp((z - from) / len, 0, 1) * 2 - 1), q = 1 - 0.36 * u * u * u, w = a.w * q, h = (a.h - rim) * (q * 1.24 - 0.24), X = (Math.abs(x) + Math.max(rim - y, 0) * 0.9) / w, Y = Math.max(y - rim, 0) / h;
            return (Math.hypot(X, Y) - 1) * Math.min(w, h) * 0.8;
          };
        }
        // The hinge of a leg or an arm on both sides of a piece: f is drawn at |x| = x0, z = m
        function side(f, x0, m) { return function (x, y, z) { return f(z - m, y, Math.abs(x) - x0); }; }
        function slit(x, y, z) { return Math.min(kn.slot(x, y, z), (kn.y + kn.R + g + 1.9 - Math.abs(x) - y) * 0.7071); } // roofed over just above the hinge
        function arch(x0, m, low) { // positive inside a pointed arch in the flank, where a leg goes through
          return function (x, y, z) { var u = Math.abs(x) - x0 + kn.far, v = kn.w + 1.2 - Math.abs(z - m); return Math.min(u, v, (low + Math.min(Math.max(v, 0), Math.max(u, 0) + 1.6) - y) * 0.7071); };
        }
        function forked(f, x0, m) { // the arch with the fork in it
          var fork = side(kn.cheeks, x0, m), open = arch(x0, m, kn.y + kn.R - 0.6);
          return function (x, y, z) {
            var d = smax(f(x, y, z), open(x, y, z), 0.8);
            return smin(d, Math.max(fork(x, y, z), x0 - 6 - Math.abs(x)), 0.8);
          };
        }
        function tailShape(a) {
          var c = a.from, k = 1.62, l;
          if (kind === 1) return function (x, y, z) { var u = clamp((z - c) / (a.to - c), 0, 1), w = a.w * (1.05 - 0.8 * u), h = a.h * (0.56 - 0.4 * u); return (Math.hypot(x / w, (y - h * 0.78) / h) - 1) * Math.min(w, h) * 0.9; };
          if (kind === 0) return any([ell([0, 6 * k, c + 6 * k], [7.4 * k, 6.8 * k, 7.4 * k]), ell([0, 4.4 * k, c + 11.6 * k], [3.6 * k, 2.7 * k, 2.6 * k])].concat([-1, 1].map(function (sd) { return cap([sd * 3.7 * k, 10.6 * k, c + 6.4 * k], [sd * 5 * k, 14.2 * k, c + 7.4 * k], 1.6 * k, 1.35 * k); })), 0.7); // a little back-to-front face: two ears and a snout
          if (kind === 4) return ell([0, 9.6, c + 9.4], [11.4, 10.8, 10.4]);
          l = ring(a, c, c + 13);
          return any([function (x, y, z) { return smax(l(x, y, z), z - c - 11, 2); }, put(pillow(kind === 2 ? heart2(10) : star2(5, 12.6, 6.4), 1.6, 2.6), [0, 4, c + 13], 0, 1, kind === 2 ? 90 : -90)], 1.4);
        }
        L.links.forEach(function (a, i) {
          var id = 'link' + i, k = i + 1, n1 = i + 1, tip = i === last, m = tip ? 3 : L.m, dressed = back && i >= dress0 && i <= dress1, bare = dressed && back === 1;
          a.front = cut.own(k, cut.front(k));
          var sig = [a.w, a.h, tip, i === 0 && Math.round(p.neck), dressed ? back === 3 ? (i - dress0) % 3 : back + (i - dress0) % 2 : '', pat === 3 ? i % 2 : '', p.tailwear && i > last - 3 ? i : '', back === 2 && i === seatLink].join(), twin = seen[sig];
          if (twin) { // the same ring once more, in its own colour
            S.bones[id] = twin.bone;
            twin.list.forEach(function (e) { S.entries.push({ bone: id, name: e.name === twin.id ? id : e.name.replace(/\d+/, n1), tris: e.tris, color: e.name === twin.id ? tone(i) : e.color }); });
            return;
          }
          var first = S.entries.length, plump = tip ? tailShape(a) : ring(a, a.from, a.to);
          function trimmed(f) { return function (x, y, z) { var d = smax(f(x, y, z), a.front(x, y, z) + 0.1, 1.6); return tip ? d : smax(d, z - a.to + g / 2 + 0.1, 1.6); }; }
          var cuts = [[a.front, 0]].concat(cut.hollow(k));
          if (!tip) cuts.push([cut.own(k, cut.rear(k)), 0], [side(slit, a.x0, L.m), 0]);
          S.bone(id, 0, cuts);
          S.key = [base, tip ? kind : '', a.w, a.h].join(',');
          var plain = trimmed(plump), whole = tip ? plain : forked(plain, a.x0, L.m);
          S.add(id, id, whole, tone(i), { box: [[-a.w - 3, 0, a.from - 1], [a.w + 3, a.h + (tip ? 6 : 2), tip ? a.to + 9 : PITCH + 5]], add: tip ? undefined : cut.pin(k) });
          if (!tip) S.bones[id].cuts.push([arch(a.x0, L.m, kn.y + kn.R + 0.4), 0]); // whatever the ring wears leaves room for its legs
          var at = S.bones[id].at, top = function (z, x) { var y = a.h + 8; while (y > 0 && at(x || 0, y, z) > 0) y -= 0.1; return y; };
          var c = { id: id, tip: tip, at: at, mid: m, top: top, box: { box: [[-a.w - 9, 0, a.from - 1], [a.w + 9, a.h + 14, a.to + 1]], cell: fine } }, worn = Object.assign({}, c, { at: function (x, y, z) { return Math.max(plain(x, y, z), z - a.to, a.from - z); } }), thin = Object.assign({}, c.box, { reach: 1.4, under: 0.1 }), q = a.w / 13;
          S.key += '|' + [sig, pat, p.gems, p.scales, p.links].join(',');
          if (pat && !bare && !tip && !(i === 0 && p.neck)) S.add(id, 'mark' + n1, function (x, y, z) {
            var d = pat === 3 ? Math.abs(z - m) - 2 * q : pat === 5 ? Math.min(Math.hypot(Math.abs(x) - 3.4 * q, z - m), Math.hypot(Math.abs(x) - 6.6 * q, z - m - 0.6 * q) + 0.4) - 1.6 * q : blot(x / q, (m - z) / q) * q;
            return Math.max(at(x, y, z) - 0.45, d, a.h * (pat === 3 ? 0.42 : 0.5) - y, a.front(x, y, z) + 0.5);
          }, pat === 3 && i % 2 ? paint('gemB') : mark, thin);
          function dots(y, z, r) { return any([-1, 1].map(function (s) { var x = a.w + 2; while (x > 0 && at(s * x, y, z) > 0) x -= 0.1; return ell([s * (x - 0.15), y, z], r); })); }
          if (p.gems >= 1 && !bare && !tip) {
            S.add(id, 'gemA' + n1, dots(a.h * 0.6, m + 0.6 * q, [0.9, 1.6 * q, 1.2 * q]), paint('gemA'), thin);
            S.add(id, 'gemB' + n1, dots(a.h * 0.43, m - 0.2 * q, [0.8, 0.9 * q, 1.35 * q]), paint('gemB'), thin);
          }
          if (p.scales >= 1 && !bare && !tip) S.add(id, 'scales' + n1, any([[0.8, -1.7], [0.8, 0.9], [0.7, -0.5], [0.7, 2]].map(function (r) { return dots(a.h * r[0], m + r[1] * q, [0.45, 1 * q, 1.05 * q]); })), tone(i), thin);
          if (i === 0) collar(p, S, a, worn, { col: col });
          if (dressed && back !== 2) slimWear(p, S, a, worn, i - dress0, { col: col });
          if (i > last - 3) tailWear(p, S, id, i, a, last, { col: col, fine: fine, mid: m, top: top(m) });
          seen[sig] = { id: id, bone: S.bones[id], list: S.entries.slice(first) };
        });
        placeLinks(R, S, 'link', L.chain);
        L.links.forEach(function (a, i) { shareLink(R, S, 'link' + i, L.chain[i]); });

        // ---- legs: made once, copied to both sides of every ring ----
        S.key = [base, 'leg'].join(',');
        function next(f) { return function (x, y, z) { return f(x, y, z - L.shin); }; }
        var lb = { box: [[-5, 0, -1], [5, 9, 16]], cell: draft ? 0.9 : 0.5 };
        S.bone('leg0', 0, [[kn.clear, 0], [next(kn.slot), 0]]);
        S.add('leg0', 'shin', function (x, y, z) { return smin(smax(cap([0, 3.4, 3], [0, 3.4, L.shin], 3.5, 3.3)(x, y, z), z - L.shin + 3, 1), Math.max(next(kn.cheeks)(x, y, z), L.shin - kn.far - 2 - z), 1); }, hide, Object.assign({ add: kn.tongue }, lb));
        S.bone('leg1', 0, [[kn.clear, 0]]);
        S.add('leg1', 'foot', any([ell([0, 3.2, L.foot * 0.66], [3.7, 3.5, 4]), cap([0, 3.3, 3], [0, 3.2, 5], 3)], 0.8), hide, Object.assign({ add: kn.tongue }, lb));
        S.bone('arm', 0, [[kn.clear, 0]]);
        S.add('arm', 'arm', cap([0, 3.5, 3], [0, 3.5, 9.4], 3.6, 3.3), hide, Object.assign({ add: kn.tongue }, lb));
        L.legs.forEach(function (q) {
          S.entries.forEach(function (e) {
            var m = /^leg(\d)$/.exec(e.bone), arm = q.i < 0;
            if (arm ? e.bone === 'arm' : m) R.entries.push({ bone: q.id + '_' + (arm ? 0 : m[1]), name: q.id + (arm ? '' : e.name), tris: placeRing(e.tris, q.chain[arm ? 0 : +m[1]]), color: tone(q.i) });
          });
        });

        // ---- head and chest, one piece: the chest leans forward at 45 degrees from its foot, and the head stands on it ----
        var chk = p.cheeks / 100, eg = p.eyeGap / 100, W = 24 * hk, hy = L.hc[1], ex = 8.7 * hk * eg, ey = hy + 0.4 * hk, es = p.eyeSize / 100 * hk * 0.82, ck = 0.5 + 0.5 * L.ck, wall = L.face[0] - g / 2;
        var ball0 = any([ell(L.hc, L.hr), ell([0, hy - 5 * hk, 1.4 * hk], [(18.2 + 1.6 * chk) * hk, 10.6 * hk, 15.4 * hk]), ell([0, hy - 7.2 * hk, 11.6 * hk], [6.6 * hk, 4.2 * hk, 5.4 * hk])], 3);
        function chinned(x, y, z) { return smax(ball0(x, y, z), (Math.hypot(x, z + 2) - 12.6 * ck - (y - 19)) * 0.7071, 2); } // under the chin it widens at 45 degrees
        var chest = any([cap([0, 9.6, -15], [0, 20.4, -3.6], 13.4 * ck, 12.6 * ck), cap([0, 11, -15], [0, 11, -L.J[0] - 2], 12 * ck, 11 * ck)], 3);
        var trunk = forked(any([chinned, chest], 1.6), L.arm.x0, L.arm.z), HB = { box: [[-W, 0, -L.J[0] - L.R[0] - 1], [W, L.top + 2, 24 * hk]] };
        R.bone('head', 0, [[cut.own(0, cut.rear(0)), 0], [side(slit, L.arm.x0, L.arm.z), 0]]);
        key('cheeks');
        R.add('head', 'head', function (x, y, z) { return smax(trunk(x, y, z), -z - wall + 0.1, 3); }, hide, Object.assign({ add: cut.pin(0) }, HB));
        var at = R.bones.head.at, thin = { box: HB.box, cell: draft ? 0.8 : 0.45, reach: 1.4 };
        function rim(t, y) { return R.around('head', y, t, 2 * hk).p; }
        var crown = Math.round(p.crown);
        if (crown) {
          key('cheeks', 'crown');
          var m2 = [null, any([rod2([0, 9], [0, 4.6], 1.9, 2.3), rod2([0, 4.6], [-6.4, -4.6], 2.2, 2.6), rod2([0, 4.6], [6.4, -4.6], 2.2, 2.6)], 1.4), function (x, z) { return heart2(6.4)(x, 1 - z); }, star2(5, 7.4, 3.7), ell2([0, -4], [10, 9.4])][crown];
          R.add('head', 'crown', function (x, y, z) { x /= hk; z /= hk; var d = Math.min(m2(x, z), crown === 1 ? ell2([0, 13.2], [2.6, 1.3])(x, z) : BIG) * hk; return Math.max(at(x * hk, y, z * hk) - 0.45, d, hy + 1 * hk - y); }, mark, thin);
          R.add('head', 'temples', function (x, y, z) { return Math.max(at(x, y, z) - 0.45, any([ell2([-4 * hk, hy + 3 * hk], [4 * hk, 2.5 * hk]), ell2([-5.4 * hk, hy + 0.6 * hk], [2.6 * hk, 2.6 * hk])], 1)(z, y), 8 * hk - Math.abs(x)); }, mark, thin);
        }
        var feel = Math.round(p.feelers);
        if (feel) {
          key('cheeks', 'feelers', 'headSize');
          var fl = [];
          [-1, 1].forEach(function (s) {
            var t = [s * 11.6 * hk, hy + 24.4 * hk, 1.4 * hk];
            fl.push(path([[s * 6.6 * hk, hy + 14 * hk, 0, 2.3 * hk], [s * 8 * hk, hy + 20 * hk, 0.6 * hk, 2 * hk], [t[0], t[1], t[2], 1.9 * hk]]));
            if (feel === 1) fl.push(ball(t, 2.8 * hk));
            if (feel === 2) fl.push(ell([t[0], t[1] + 1.6 * hk, t[2]], [2.6 * hk, 4.4 * hk, 2.6 * hk]));
            if (feel === 3) [[-1.6, 0.5], [1.6, 0.5], [0, 2.4]].forEach(function (q) { fl.push(ball([t[0] + q[0] * hk, t[1] + (0.4 + q[1]) * hk, t[2]], 2 * hk)); });
          });
          R.add('head', 'feelers', any(fl, 0.8), mark, { box: [[-W, hy + 8 * hk, -4 * hk], [W, hy + 34 * hk, 8 * hk]], cell: draft ? 0.8 : 0.45 });
        }
        if (p.scales >= 1) {
          key('cheeks', 'scales');
          var lips = [];
          for (var i = -6; i <= 6; i++) if (Math.abs(i) > 1) { var t = i * 0.2; lips.push(ball(rim(t, hy - (9 - 3 * Math.pow(Math.abs(t) / 1.2, 2)) * hk), 1.6 * hk)); }
          R.add('head', 'lips', both(any(lips), function (x, y, z) { return at(x, y, z) - 0.6; }), hide, thin);
        }
        // the mouth runs along the lower edge of the muzzle, up into the cheeks
        var mouth = Math.round(p.mouth), my = hy - 10.2 * hk;
        key('cheeks', 'mouth', 'eyeGap');
        function smile(w, up, r) { var l = []; for (var i = -8; i <= 8; i++) { var x = i / 8 * w * hk, y = my + up * hk * Math.pow(Math.abs(i / 8), 2); l.push([x, y, R.front('head', x, y).p[2], r]); } l = path(l); return function (x, y, z) { return Math.max(l(x, y, z), at(x, y, z) - 0.3); }; }
        var ink = mix(hide, '#7a2b10', 0.45);
        if (mouth === 1) R.add('head', 'mouth', smile(6.4, 3, 0.55), ink, thin);
        else if (mouth === 3) R.add('head', 'mouth', R.onFront('head', ell([0, 0, 0], [2.3 * hk, 2.6 * hk, 0.9]), 0, my + 0.6 * hk), '#8a3b2e', thin);
        else R.add('head', 'mouth', smile(4.4, 1.4, 0.7), ink, thin);
        if (mouth === 2) { // the tongue hangs down flat on the chin
          R.add('head', 'tongue', R.onFront('head', function (x, y, z) { return Math.max(rod2([0, 0.4], [0, -2.6], 1.9)(x / hk, y / hk) * hk, Math.abs(z) - 0.8); }, 0, my - 0.4 * hk, 0), '#ec3b4f', thin);
        }
        R.add('head', 'nostrils', any([-1, 1].map(function (s) { return R.onFront('head', ell([0, 0, 0], [0.8 * hk, 0.9 * hk, 0.5]), s * 2.5 * hk, hy - 5 * hk, 0); })), ink, thin);

        // ---- eyes ----
        key('eyes', 'eyeSize', 'eyeGap', 'cheeks');
        var eyes = eyeShapes(R, Math.round(p.eyes), ex, ey, es), eb = { box: [[-W, ey - 10 * es, -6], [W, ey + 9 * es, 24 * hk]], cell: draft ? 0.8 : 0.45, reach: 3 };
        R.add('head', 'eyes', any(eyes.ink), '#24222c', eb);
        if (eyes.shine.length) R.add('head', 'shine', any(eyes.shine), '#ffffff', eb);
        if (p.blush >= 1) R.add('head', 'blush', any([-1, 1].map(function (s) { return R.onFront('head', ell([0, 0, 0], [2.4 * hk, 1.6 * hk, 0.75]), s * 11.4 * hk, hy - 6.4 * hk, 0); })), '#ff8f9f', thin);

        // ---- wardrobe ----
        function onTop(b, z) { var y = L.top + 4; while (y > 0 && R.bones[b].at(0, y, z) > 0) y -= 0.1; return y; }
        var o = { col: col, skin: skin, fine: fine, draft: draft, key: key, onTop: onTop };
        L.eye = [ex, ey]; L.temple = L.hr[0]; L.eyeLift = 1;
        wearHead(p, R, L, o);
        if (back === 2) { // drawn on its own ring, then placed like the ring
          S.key = [base, p.links].join(','); S.entries = [];
          var a = L.links[seatLink], keep = S.bones['link' + seatLink];
          S.bones['link' + seatLink] = Object.assign({}, keep, { cuts: [[above(a, a.h + 1, g), 0]].concat(cut.hollow(seatLink + 1)) }); // keeps the pin clear
          backWings(p, S, { bone: 'link' + seatLink, z: L.m }, { col: col, fine: fine, onTop: function (b, z) { var y = 40; while (y > 0 && keep.at(0, y, z) > 0) y -= 0.1; return y; } }, 0.9, 5);
          placeLinks(R, S, 'link', L.chain);
        }
        if (p.hold) {
          key('hold', 'holdSize', 'links', 'tailTip', 'gap', 'size');
          var out = L.links[last].from + 13.5, high = 40;
          while (high > 0 && S.bones['link' + last].at(0, high, out) > 0) high -= 0.1;
          tailHold(p, R, L, last, out, Math.round(p.hold) === 6 ? Object.assign({ holdBed: high - 3.2 }, o) : o); // the egg lies on the tail, it would vanish inside
        }
        return { rig: R, L: L };
      }
