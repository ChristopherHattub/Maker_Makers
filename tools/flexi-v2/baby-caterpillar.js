      // -----------------------------------------------------------------------
      // Caterpillar: a round smiling head with two knobs, a chest with little arms and a chain of fat round rings, each with a pair of two-part legs, printed in place along a wide arc
      // -----------------------------------------------------------------------
      var WARDROBE = [RACK.hat, RACK.eyewear, RACK.neck, SLIM_BACK, RACK.tailwear, { id: 'hold', label: 'Tail holds', items: [['Nothing']].concat(RACK.hold.items.slice(1)) }];
      var PATTERNS = ['Plain', 'Patches', 'Diamonds', 'Stripes', 'Hearts', 'Dots', 'Saddles'], CROWNS = ['Plain', 'Y mark', 'Heart', 'Star', 'Cap'], MOUTHS = ['Little mouth', 'Big smile', 'Tongue out', 'Surprised'], TAILS = ['Bead tail', 'Horn', 'Heart', 'Star', 'Bobble'], FEELERS = ['None', 'Balls', 'Clubs', 'Tufts'], NECK = 3; // links that lift the head

      function headed(f, x0, z0, a, r) { var q = around(f, a, r); return function (x, y, z) { return q(x - x0, y, z - z0); }; } // a function along +z, turned to heading a and moved r mm out from (x0, z0)
      function sides(i) { return i ? [-1, 1] : []; } // the chest (link 0) has arms instead of legs

      // Sizes for the current sliders, in mm at 100% size. The head sits in front (z > 0); the links start behind it and spiral inwards.
      function layout(p) {
        var g = p.gap / (p.size / 100), hk = p.headSize / 100, ck = p.chub / 100, L = { g: g, chin: 0, links: [] }, i, l = L.links, n = Math.round(p.links), kind = Math.round(p.tailTip);
        L.hr = [14.6 * hk, 13 * hk, 12.8 * hk]; L.hc = [0, 13.6 * hk, 0]; L.top = L.hc[1] + L.hr[1]; L.hk = 0.8 * hk; L.wreath = true;
        for (i = 0; i < n; i++) {
          var u = i / (n - 1), f = !i ? 0.86 : i === n - 1 ? 0.62 : lerp(1, 0.76, Math.pow(u, 2.4)); f = Math.round(f * 20) / 20;
          l.push({ r: 3.2, w: 13 * f * ck, h: 20.6 * f * ck, wall: 6.4, slope: 0.24, lift: i && i <= NECK ? 0.2 : 0, round: 1.6, len: kind === 0 ? 21 : kind > 1 && kind < 4 ? 17 : 15 });
        }
        sizeLinks(l, g);
        L.r0 = 7.6 * hk; L.end = L.r0 + l[0].from; L.joint0 = hitch(l[0].from, l[0].r, g, 0);
        // printed along one wide arc, so that the legs on the inside have room
        L.chain = runLinks(l, 0, -L.r0, Math.PI, function (i) { return i < 2 ? 0.03 : l[i - 1].next / 104; });
        // two-part legs under every link, drawn in the link's own frame and moved to its place in the spiral
        L.leg = sizeLinks([{ r: 3, w: 4.7, h: 9.4, wall: 1.8, slope: 0.3, lift: 0.4 }, { r: 3, w: 4.2, h: 8, slope: 0.3, len: 6.6 }], g);
        L.legJoint = hitch(L.leg[0].from, L.leg[0].r, g, 0); L.legs = [];
        l.forEach(function (a, i) {
          if (!i || i === l.length - 1) return;
          var at = L.chain[i], m = lerp(a.from, a.to, 0.5), r = a.w - 0.6, c = Math.cos(at.turn), sn = Math.sin(at.turn);
          a.m = m;
          sides(i).forEach(function (sd) {
            var h = sd * Math.PI / 2, lc = runLinks(L.leg, r * Math.sin(h), m + r * Math.cos(h), h, function () { return 0; });
            L.legs.push({ id: 'leg' + (sd < 0 ? 'L' : 'R') + i, i: i, s: sd, chain: lc.map(function (q) { return { x: q.x * c + q.z * sn + at.x, z: q.z * c - q.x * sn + at.z, turn: at.turn + q.turn, bend: 0 }; }) });
          });
        });
        return L;
      }

      function buildCaterpillar(p, draft) {
        var L = layout(p), g = L.g, R = new Rig(draft ? 1.2 : 0.6), S = new Rig(draft ? 1.3 : 0.68), fine = draft ? 1 : 0.55, hk = p.headSize / 100;
        function paint(k) { return COLORS[Math.round(p[k])][1]; }
        function col(slot, trim) { return itemColor(WARDROBE, p, slot, trim); }
        function skin(b, t) { var at = R.bones[b].at; return function (x, y, z) { return at(x, y, z) - t; }; }
        var base = [p.size, p.gap, p.chub, draft ? 1 : 0].join(','), hide = paint('skin'), mark = paint('mark'), pat = Math.round(p.pattern), last = L.links.length - 1, back = Math.round(p.saddle), kind = Math.round(p.tailTip);
        function key() { R.key = [base, p.headSize].concat(Array.prototype.slice.call(arguments).map(function (k) { return p[k]; })).join(','); }
        function hip(b, x0, z0, a, r, w) { return headed(any([cap([0, 4, -3], [0, 4, b.from - 1.6], w), cuff(hitch(b.from, b.r, g, 0), b.r, g, 1.6)], 1), x0, z0, a, r); }
        function hipCuts(J, b, x0, z0, a, r) { var sock = socket(J, b.r, g, true), wall = b.from - g / 2; return [[headed(sock, x0, z0, a, r), 0.3], [headed(function (x, y, z) { return Math.min(z - wall, 9 - Math.abs(x), 12 - y); }, x0, z0, a, r), 0]]; }
        var rb = Math.round(p.rainbow);
        function tone(i) { return !i ? hide : rb === 0 ? paint('r' + ((i - 1) % 6)) : rb === 1 ? (i % 2 ? mark : hide) : hide; }
        var dress0 = NECK + 1, dress1 = Math.min(last - 3, dress0 + (back === 1 ? 7 : 99)), seatLink = dress0 + 1;
        var blot = [null, any([rod2([0, 2.4], [-3, -1.6], 1.7, 1.5), rod2([-3, -1.6], [3, -1.6], 1.5), rod2([3, -1.6], [0, 2.4], 1.5, 1.7), disc2(2.4)], 1), poly2([[0, 3.7], [5, 0], [0, -3.7], [-5, 0]]), null, function (x, y) { return heart2(4)(x, y + 0.4); }, null, any([rod2([-4.6, 0], [4.6, 0], 2.2), disc2(3)], 1)][pat];

        buildLinks(S, L.links, {
          g: g, id: 'link', first: false, fine: fine, color: function (i) { return i === last && kind !== 1 ? mark : tone(i); }, key: function (i) { return [base, p.links, rb, rb === 0 ? i % 6 : i % 2, !i, i === last ? kind : 0].join(','); },
          cuts: function (a, i) { return i === last ? [] : [].concat.apply([], sides(i).map(function (sd) { return hipCuts(L.legJoint, L.leg[0], 0, a.m, sd * Math.PI / 2, a.w - 0.6); })); },
          same: function (i) { // what a link wears besides its sizes
            var on = back && i >= dress0 && i <= dress1;
            return [i === last, !i, i === 1, on ? back === 3 ? (i - dress0) % 3 : back + (i - dress0) % 2 : '', pat === 3 ? i % 2 : '', p.tailwear && i > last - 3 ? i : ''].join();
          },
          sole: function (a, i) { return i === last && kind !== 1 || rb === 0 ? null : { y: 0.2 * a.h, name: 'belly' + (i + 1), color: paint('tummy') }; },
          shape: function (a, i, tip) {
            if (!tip) { // plump, with a hip on each side for a two-part leg
              var len = a.to - a.from, ring = function (x, y, z) { var u = clamp((z - a.from) / len, 0, 1) * 2 - 1, s = 1 - 0.2 * Math.pow(Math.abs(u), 2.6), w = a.w * s, h = a.h * 0.54 * s; return (Math.hypot(x / w, (y - a.h * 0.46) / h) - 1) * Math.min(w, h) * 0.9; };
              if (!i) return any([ring].concat([-1, 1].map(function (sd) { return cap([sd * a.w * 0.8, a.h * 0.42, len * 0.5 + a.from], [sd * (a.w + 4.6), a.h * 0.42 + 6, len * 0.5 + a.from - 1.4], 3, 2.6); })), 1);
              return any([ring].concat(sides(i).map(function (sd) { return hip(L.leg[0], 0, a.m, sd * Math.PI / 2, a.w - 0.6, 4.4); })), 1.2);
            }
            var c = a.from, k = 1.36, l = [], j;
            if (kind === 1) return function (x, y, z) { var u = clamp((z - c) / a.len, 0, 1), w = a.w * (1.05 - 0.72 * u), h = a.h * (0.56 - 0.36 * u); return (Math.hypot(x / w, (y - h * 0.78) / h) - 1) * Math.min(w, h) * 0.9; };
            if (kind === 0) return any([ell([0, 6 * k, c + 6 * k], [7.2 * k, 6.6 * k, 7.6 * k]), ell([0, 5.4 * k, c + 12.6 * k], [2.8 * k, 2.2 * k, 1.9 * k])].concat([-1, 1].map(function (sd) { return cap([sd * 3.6 * k, 10 * k, c + 6 * k], [sd * 4.8 * k, 13.6 * k, c + 6.4 * k], 1.8 * k, 1.5 * k); })), 0.8); // a little back-to-front face: two ears and a snout
            if (kind === 4) return ell([0, 5, c + 6.4], [6.6, 6.2, 7]);
            return any([linkBody(Object.assign({}, a, { to: c + 8 }), true), put(pillow(kind === 2 ? heart2(7) : star2(5, 9, 4.7), 1.3, 2), [0, 3.1, c + 8.4], 0, 1, kind === 2 ? 90 : -90)], 1);
          },
          deco: function (a, i, c) {
            if (c.tip) return tailWear(p, S, c.id, i, a, last, { col: col, fine: fine, mid: c.mid, top: c.top(c.mid) });
            var n = i + 1, k = a.w / 12, thin = Object.assign({}, c.box, { reach: 1.4, under: 0.1 }), dressed = back && i >= dress0 && i <= dress1, bare = dressed && back === 1, m = c.mid, at = c.at;
            S.key += '|' + [pat, p.gems, p.scales, bare].join(',');
            if (pat && !bare) S.add(c.id, 'mark' + n, function (x, y, z) {
              var d = pat === 3 ? Math.abs(z - m) - 1.9 * k : pat === 5 ? Math.min(Math.hypot(Math.abs(x) - 3.4 * k, z - m), Math.hypot(Math.abs(x) - 6.2 * k, z - m - 0.6 * k) + 0.4) - 1.6 * k : blot(x / k, (m - z) / k) * k;
              return Math.max(at(x, y, z) - 0.45, d, a.h * (pat === 3 ? 0.24 : 0.5) - y, a.front(x, y, z) + 0.5);
            }, pat === 3 && i % 2 ? paint('gemB') : mark, thin);
            function side(y, z, r) { return any([-1, 1].map(function (s) { var x = a.w + 2; while (x > 0 && at(s * x, y, z) > 0) x -= 0.1; return ell([s * (x - 0.15), y, z], r); })); }
            if (p.gems >= 1 && !bare) {
              S.add(c.id, 'gemA' + n, side(a.h * 0.42, m + 1.2 * k, [0.9, 1.6 * k, 1.05 * k]), paint('gemA'), thin);
              S.add(c.id, 'gemB' + n, side(a.h * 0.235, m - 0.2 * k, [0.8, 0.85 * k, 1.35 * k]), paint('gemB'), thin);
            }
            if (p.scales >= 1 && !bare) S.add(c.id, 'scales' + n, any([[0.72, -1.7], [0.72, 0.5], [0.6, -0.6], [0.6, 1.7]].map(function (q) { return side(a.h * q[0], m + q[1] * k, [0.45, 1 * k, 1.05 * k]); })), hide, thin);
            if (i === 1) collar(p, S, a, c, { col: col });
            if (dressed && back !== 2) slimWear(p, S, a, c, i - dress0, { col: col });
            if (i > last - 3) tailWear(p, S, c.id, i, a, last, { col: col, fine: fine, mid: m, top: c.top(m) });
          }
        });
        placeLinks(R, S, 'link', L.chain);
        L.links.forEach(function (a, i) { shareLink(R, S, 'link' + i, L.chain[i]); });
        // ---- legs: made once, copied under every link ----
        buildLinks(S, L.leg, {
          g: g, id: 'leg', first: false, fine: fine, color: function (i) { return hide; }, key: function () { return [base, 'leg'].join(','); },
          shape: function (a, i, tip) {
            if (!tip) return linkBody(a, false, 0.24);
            var c = a.from;
            return any([cap([0, 2.6, c + 1], [0, 2.6, c + 3], 2.9), ell([0, 3, c + 4], [4.2, 3.8, 3.7])], 0.8);
          }
        });
        L.legs.forEach(function (q) {
          S.entries.forEach(function (e) {
            var m = /^leg(\d)$/.exec(e.bone);
            if (m) R.entries.push({ bone: q.id + '_' + m[1], name: q.id + (m[1] === '1' ? 'foot' : 'part1'), tris: placeRing(e.tris, q.chain[+m[1]]), color: tone(q.i) });
          });
        });

        // ---- head: a ball with chubby cheeks ----
        var chk = p.cheeks / 100, eg = p.eyeGap / 100, W = 20 * hk, ex = 6.9 * hk * eg, ey = 14.4 * hk, es = p.eyeSize / 100 * hk * 0.88;
        var headF = any([ell(L.hc, L.hr), ell([0, 8 * hk, 2 * hk], [(13.4 + 1.8 * chk) * hk, 8 * hk, 11.4 * hk]), around(cuff(L.joint0, L.links[0].r, g), Math.PI, L.r0)], 4);
        var wall = L.end - g / 2, sock = around(socket(L.joint0, L.links[0].r, g, true), Math.PI, L.r0), HB = { box: [[-W, 0, -L.end - 2], [W, 30 * hk, 26 * hk]] };
        R.bone('head', 0, [[sock, 0.3], [function (x, y, z) { return -z - wall; }, 0]]);
        key('cheeks');
        R.add('head', 'head', function (x, y, z) { return smax(headF(x, y, z), -z - wall + 0.1, 1.6); }, hide, HB);
        var at = R.bones.head.at, thin = { box: HB.box, cell: draft ? 0.8 : 0.45, reach: 1.4 };
        function lip(t) { return (7 + 2.4 * Math.pow(Math.abs(t) / 1.9, 2)) * hk; } // height of the mouth at angle t from the nose
        function rim(t, y) { return R.around('head', y, t, 2 * hk).p; }
        var crown = Math.round(p.crown);
        if (crown) {
          key('cheeks', 'crown');
          var m2 = [null, any([rod2([0, 9], [0, 4.6], 1.9, 2.3), rod2([0, 4.6], [-6.4, -4.6], 2.2, 2.6), rod2([0, 4.6], [6.4, -4.6], 2.2, 2.6)], 1.4), function (x, z) { return heart2(6.4)(x, 1 - z); }, star2(5, 7.4, 3.7), ell2([0, -4], [10, 9.4])][crown];
          R.add('head', 'crown', function (x, y, z) { x /= hk; z /= hk; var d = Math.min(m2(x, z), crown === 1 ? ell2([0, 13.2], [2.6, 1.3])(x, z) : BIG) * hk; return Math.max(at(x * hk, y, z * hk) - 0.45, d, 15 * hk - y); }, mark, thin);
          R.add('head', 'temples', function (x, y, z) { return Math.max(at(x, y, z) - 0.45, any([ell2([-4 * hk, 17 * hk], [4 * hk, 2.5 * hk]), ell2([-5.4 * hk, 14.6 * hk], [2.6 * hk, 2.6 * hk])], 1)(z, y), 5 * hk - Math.abs(x)); }, mark, thin);
        }
        var feel = Math.round(p.feelers);
        if (feel) {
          key('cheeks', 'feelers', 'headSize');
          var fl = [];
          [-1, 1].forEach(function (s) {
            var b = [s * 5.6 * hk, 24 * hk, 3 * hk], t = [s * 8.8 * hk, 31.6 * hk, 4 * hk];
            fl.push(cap(b, t, 2.2 * hk, 1.9 * hk));
            if (feel === 1) fl.push(ball([t[0], t[1] + 1.2 * hk, t[2]], 2.9 * hk));
            if (feel === 2) fl.push(ell([t[0], t[1] + 2.2 * hk, t[2]], [2.5 * hk, 4.2 * hk, 2.5 * hk]));
            if (feel === 3) [[-1.6, 0.5], [1.6, 0.5], [0, 2.4]].forEach(function (q) { fl.push(ball([t[0] + q[0] * hk, t[1] + (0.8 + q[1]) * hk, t[2]], 1.9 * hk)); });
          });
          R.add('head', 'feelers', any(fl, 0.8), mark, Object.assign({}, HB, { box: [[-W, 0, -2], [W, 40 * hk, 12 * hk]], cell: draft ? 0.8 : 0.45 }));
        }
        if (p.scales >= 1) {
          key('cheeks', 'scales');
          var lips = [];
          for (var i = -7; i <= 7; i++) if (i) { var t = i * 0.215, q = rim(t, lip(t) + 1.9 * hk); lips.push(ball(q, 1.75 * hk)); }
          R.add('head', 'lips', both(any(lips), function (x, y, z) { return at(x, y, z) - 0.6; }), hide, thin);
        }
        var mouth = Math.round(p.mouth), my = lip(0);
        key('cheeks', 'mouth', 'eyeGap');
        function smile(w, up, r) { var l = []; for (var i = -6; i <= 6; i++) { var t = i / 6 * w, q = rim(t, my + up * Math.pow(Math.abs(i / 6), 1.6)); l.push([q[0], q[1], q[2], r]); } l = path(l); return function (x, y, z) { return Math.max(l(x, y, z), at(x, y, z) - 0.2); }; }
        if (mouth === 1) R.add('head', 'mouth', smile(0.46, 2.4 * hk, 0.8), '#24222c', thin);
        else if (mouth === 3) R.add('head', 'mouth', R.onFront('head', ell([0, 0, 0], [2.3 * hk, 2.6 * hk, 0.9]), 0, my + 0.4 * hk), '#8a3b2e', thin);
        else R.add('head', 'mouth', smile(0.32, 0.5 * hk, 0.85), '#8a3b2e', thin);
        if (mouth === 2) { // the tongue lies on the bed, so it prints without help
          var tz = rim(0, 1)[2];
          R.add('head', 'tongue', function (x, y, z) { return Math.max(any([rod2([0, tz - 1], [0, tz + 5], 1.5), rod2([0, tz + 5], [2.8, tz + 9], 1.2, 0.9), rod2([0, tz + 5], [-2.8, tz + 9], 1.2, 0.9)])(x, z), y - 1.6); }, '#ec3b4f', Object.assign({}, thin, { box: [[-6, 0, tz - 3], [6, 3, tz + 12]] }));
        }
        R.add('head', 'nostrils', any([-1, 1].map(function (s) { return R.onFront('head', ell([0, 0, 0], [0.95 * hk, 1.1 * hk, 0.6]), s * 1.9 * hk, 10.4 * hk, 0); })), mix(mark, '#7a2b10', 0.5), thin);

        // ---- eyes ----
        key('eyes', 'eyeSize', 'eyeGap', 'cheeks');
        var eyes = eyeShapes(R, Math.round(p.eyes), ex, ey, es), eb = { box: [[-W, 0, -6], [W, ey + 9 * es, 24]], cell: draft ? 0.8 : 0.45, reach: 3 };
        R.add('head', 'eyes', any(eyes.ink), '#24222c', eb);
        if (eyes.shine.length) R.add('head', 'shine', any(eyes.shine), '#ffffff', eb);
        if (p.blush >= 1) R.add('head', 'blush', any([-1, 1].map(function (s) { return R.onFront('head', ell([0, 0, 0], [2 * hk, 1.3 * hk, 0.75]), s * 10.4 * hk, 8.6 * hk, 0); })), '#ff8f9f', thin);

        // ---- wardrobe ----
        function onTop(b, z) { var y = 40; while (y > 0 && R.bones[b].at(0, y, z) > 0) y -= 0.1; return y; }
        var o = { col: col, skin: skin, fine: fine, draft: draft, key: key, onTop: onTop };
        L.eye = [ex, ey]; L.temple = 14 * hk; L.eyeLift = 1;
        wearHead(p, R, L, o);
        if (back === 2) { // drawn on its own link, then placed like the link
          S.key = [base, p.links].join(','); S.entries = [];
          var a = L.links[seatLink];
          S.bones['link' + seatLink].cuts = [S.bones['link' + seatLink].cuts[1], [above(a, a.h + 1, g), 0]]; // keeps the socket clear
          backWings(p, S, { bone: 'link' + seatLink, z: lerp(a.from, a.to, 0.55) }, { col: col, fine: fine, onTop: function (b, z) { var y = 30; while (y > 0 && S.bones[b].at(0, y, z) > 0) y -= 0.1; return y; } }, 0.72, 7);
          placeLinks(R, S, 'link', L.chain);
        }
        if (p.hold) { key('hold', 'holdSize', 'links', 'tailTip'); tailHold(p, R, L, last, L.links[last].from + 5, o); }
        return { rig: R, L: L };
      }
