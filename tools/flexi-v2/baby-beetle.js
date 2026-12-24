      // -----------------------------------------------------------------------
      // Beetle: a round head with clubbed antennae under a shield, a domed shell in segments with six short jointed legs, optional horn and jaws, printed flat in place in one go
      // -----------------------------------------------------------------------
      var WARDROBE = [RACK.hat, RACK.eyewear, RACK.neck, LONG_BACK, { id: 'paws', label: 'Feet', items: [['Bare feet']].concat(RACK.paws.items.slice(1)) }, RACK.tailwear, { id: 'hold', label: 'Holding', items: [['Empty hands']].concat(RACK.hold.items.slice(1)) }];
      var MARKS = ['Plain', 'Stripes', 'Spots', 'Hearts', 'Diamonds', 'Flowers'], TAILS = ['Round', 'Pointed', 'Heart', 'Star'], HORNS = ['None', 'Rhino horn', 'Stag jaws', 'Both'], TIPS = ['Round bulbs', 'Clubs', 'Hearts', 'Plain'], MOUTHS = ['Mandibles', 'Smile', 'Both', 'Little o'], FEET = ['Split toes', 'Round toes'];
      var LEG_AT = [0, 74, 94, 104], ARM_AT = 32; // headings of the legs and arms, in degrees from straight ahead

      function headed(f, x0, z0, a, r) { var q = around(f, a, r); return function (x, y, z) { return q(x - x0, y, z - z0); }; } // a function along +z, turned to heading a and moved r mm out from (x0, z0)

      // Sizes for the current sliders, in mm at 100% size. The head sits in front (z > 0); thorax, waist and abdomen run backwards from it.
      function layout(p) {
        var g = p.gap / (p.size / 100), hk = p.headSize / 100, ck = p.chub / 100, tk = p.tailSize / 100, ak = p.antSize / 100, lk = p.legLength / 100, L = { g: g, chin: 0, links: [] }, i, l = L.links;
        L.hr = [14 * hk, 10.4 * hk, 15.6 * hk]; L.hc = [0, 9.4 * hk, 0]; L.top = L.hc[1] + L.hr[1]; L.hk = 0.8 * hk; L.wreath = true;
        L.bands = 3; var n = Math.round(p.links);
        for (i = 0; i < 3; i++) l.push({ r: 3.2, w: [10.6, 13.6, 13.2][i] * ck, h: [13, 17, 16][i], wall: 3.8, slope: 0.12, legs: i + 1 }); // shield, then the shell
        for (i = 0; i < n; i++) l.push({ r: 3 * Math.sqrt(tk), w: lerp(11.4, 8.6, i / Math.max(n, 1)) * tk, h: lerp(13.6, 10.6, i / Math.max(n, 1)) * tk, wall: 4.6, slope: 0.3, lift: 0.3, tail: 1, round: 1 });
        l.push({ r: 2.8 * Math.sqrt(tk), w: 7.4 * tk, h: 9.4 * tk, slope: 0.3, lift: 0.3, len: 13 * tk, tail: 1 });
        sizeLinks(l, g);
        L.r0 = 10.4 * hk; L.end = L.r0 + l[0].from; L.joint0 = hitch(l[0].from, l[0].r, g, 0);
        L.chain = runLinks(l, 0, -L.r0, Math.PI, function (i) { return i < L.bands ? 0 : -0.06; });

        // legs: three pairs, hanging from the three thorax bands
        L.leg = sizeLinks([{ r: 2.3, w: 3.7, h: 7.4, wall: 4 * lk, slope: 0.3, lift: 0.4 }, { r: 2.3, w: 3.7, h: 7.4, wall: 4.4 * lk, slope: 0.3 }, { r: 2.3, w: 3.5, h: 7.2, wall: 3 * lk, slope: 0.3 }, { r: 2.2, w: 3.6, h: 6.6, slope: 0.3, len: 10.5 }], g);
        L.legJoint = hitch(L.leg[0].from, L.leg[0].r, g, 0); L.legs = [];
        [1, 2, 3].forEach(function (k) {
          var a = l[k - 1], z = L.chain[k - 1].z - lerp(a.from, a.to, 0.5), r = a.w - 0.6;
          [-1, 1].forEach(function (s) { var h = s * LEG_AT[k] / 180 * Math.PI; L.legs.push({ id: 'leg' + (s < 0 ? 'L' : 'R') + k, k: k, s: s, z: z, r: r, a: h, chain: runLinks(L.leg, r * Math.sin(h), z + r * Math.cos(h), h, function () { return 0; }) }); });
        });
        // antennae: two long links, then a tip
        L.arm = sizeLinks([{ r: 2.3, w: 3.6, h: 7, wall: 4.4 * ak, slope: 0.36 }, { r: 2.3, w: 3.5, h: 6.8, wall: 5 * ak, slope: 0.36 }, { r: 2.4, w: 5 * ak, h: 8 * ak, slope: 0.36, len: 11 * ak, palm: 1 }], g);
        L.armJoint = hitch(L.arm[0].from, L.arm[0].r, g, 0); L.armR = 11 * hk;
        L.arms = [-1, 1].map(function (s) {
          var h = s * ARM_AT / 180 * Math.PI, c = runLinks(L.arm, L.armR * Math.sin(h), L.armR * Math.cos(h), h, function (i) { return -s * (i === 1 ? 0.18 : 0.2); });
          return { s: s, id: 'arm' + (s < 0 ? 'L' : 'R'), a: h, chain: c };
        });
        return L;
      }

      function buildBeetle(p, draft) {
        var L = layout(p), g = L.g, R = new Rig(draft ? 1.3 : 0.7), S = new Rig(draft ? 1.2 : 0.62), fine = draft ? 1 : 0.55, hk = p.headSize / 100;
        function paint(k) { return COLORS[Math.round(p[k])][1]; }
        function col(slot, trim) { return itemColor(WARDROBE, p, slot, trim); }
        function skin(b, t) { var at = R.bones[b].at; return function (x, y, z) { return at(x, y, z) - t; }; }
        var base = [p.size, p.gap, p.chub, draft ? 1 : 0].join(','), hide = paint('skin'), hot = paint('accent'), marks = Math.round(p.marks), seam = Math.round(p.seam), horn = Math.round(p.horn), back = Math.round(p.saddle), feet = Math.round(p.paws), last = L.links.length - 1, tipKind = Math.round(p.tailTip), seatLink = 2;
        function key() { R.key = [base, p.headSize].concat(Array.prototype.slice.call(arguments).map(function (k) { return p[k]; })).join(','); }
        // A hip: a stub with a socket for a limb. J: the joint, b: the limb's first link, (x0, z0), a, r: where it points from.
        function hip(b, x0, z0, a, r, w) { return headed(cap([0, 4, -3], [0, 4, b.from - 1.6], w), x0, z0, a, r); }
        function hipCuts(J, b, x0, z0, a, r) { var sock = socket(J, b.r, g, true), wall = b.from - g / 2; return [[headed(sock, x0, z0, a, r), 0.3], [headed(function (x, y, z) { return Math.min(z - wall, 9 - Math.abs(x), 12 - y); }, x0, z0, a, r), 0]]; }

        // ---- bands and tail ----
        var plain = {}; // a band without its hips, for clothes
        function tint(i) { return i < L.bands ? hide : hot; }
        function flatShape(kind) { return [null, null, null, function (x, y) { return heart2(4.4)(x, y); }, poly2([[0, 3.2], [4.8, 0], [0, -3.2], [-4.8, 0]]), flower2(5, 4.6, 1.7)][kind]; }
        buildLinks(S, L.links, {
          g: g, id: 'link', first: false, fine: fine, color: tint, key: function (i) { return [base, p.links, p.tailSize, i === last ? p.tailTip : 0].join(','); },
          shape: function (a, i, tip) {
            var c = a.from, tk = p.tailSize / 100;
            if (i < L.bands) {
              var b = plain[i] = linkBody(a, false, 0.04), m = lerp(a.from, a.to, 0.5);
              return a.legs ? any([b].concat([-1, 1].map(function (s) { return hip(L.leg[0], 0, m, s * (180 - LEG_AT[a.legs]) / 180 * Math.PI, a.w - 0.6, 4.7); })), 1.6) : b;
            }
            if (!tip) return linkBody(a, false, 0.06);
            var neck = cap([0, 3.4 * tk, c], [0, 3.4 * tk, c + 4], 3.2 * tk);
            if (tipKind === 0) return any([linkBody(a, true, 0.1), ell([0, 4.6 * tk, c + 4 * tk], [4.8 * tk, 4.6 * tk, 5.6 * tk])], 1.6);
            if (tipKind === 1) return any([neck, ell([0, 4.4 * tk, c + 4 * tk], [4.6 * tk, 4.4 * tk, 5.4 * tk]), path([[0, 4 * tk, c + 7 * tk, 3 * tk], [0, 3.4 * tk, c + 11 * tk, 1.8 * tk], [0, 3 * tk, c + 14.5 * tk, 0.8 * tk]])], 2);
            return any([neck, put(pillow([null, null, heart2(7), star2(5, 8.4, 4.4)][tipKind], 1.6, 2.2), [0, 3.4, c + 8], 0, tk, tipKind === 2 ? 90 : -90)], 1.4);
          },
          cuts: function (a, i) {
            if (!a.legs) return [];
            return [].concat.apply([], [-1, 1].map(function (s) { return hipCuts(L.legJoint, L.leg[0], 0, lerp(a.from, a.to, 0.5), s * (180 - LEG_AT[a.legs]) / 180 * Math.PI, a.w - 0.6); }));
          },
          deco: function (a, i, c) {
            var n = i + 1, thin = Object.assign({}, c.box, { reach: 1.4, under: 0.1 }), band = i < L.bands, m = c.mid, bare = band && back && (i === seatLink || back === 6);
            S.key += '|' + [marks, p.ridges, bare, seam].join(',');
            if (seam && i >= 1 && !c.tip) S.add(c.id, 'seam' + n, function (x, y, z) { return Math.max(c.at(x, y, z) - 0.8, Math.abs(x) - 1, a.h * 0.45 - y, a.front(x, y, z) + 0.4, z - a.to + g / 2 + 0.7); }, hot, thin);
            if ((band || (!c.tip && !a.waist)) && marks && !bare && !(i === 0 && p.neck)) {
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
        buildLinks(S, L.leg, {
          g: g, id: 'leg', first: false, fine: fine, color: function (i) { return i === 3 ? hot : hide; }, key: function (i) { return [legKey, i === 3 ? [foot, p.pawSize] : 0].join(','); },
          shape: function (a, i, tip) {
            if (!tip) return linkBody(a, false, 0.24);
            var c = a.from, l = [cap([0, 2.8, c + 1], [0, 2.4, c + 3], 2.9)];
            [-1, 1].forEach(function (s) { l.push(foot ? ell([s * 1.7 * fk, 2.1, c + 6], [2.5 * fk, 2.4, 3.6 * fk]) : cap([s * 0.9, 2.3, c + 3], [s * 2.7 * fk, 1.6, c + 3 + 5.8 * fk], 2.3, 1.5)); });
            return any(l, 0.6);
          },
          deco: function (a, i, c) {
            var bx = Object.assign({}, c.box, { under: 0.12 });
            S.key += '|' + feet;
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
        });
        L.legs.forEach(function (q) {
          var knee = paint(['pinA', 'pinB', 'pinC'][q.k - 1]);
          S.entries.forEach(function (e) {
            var m = /^leg(\d)$/.exec(e.bone), i = m && +m[1];
            if (m) R.entries.push({ bone: q.id + '_' + i, name: e.name === 'knee' ? q.id + 'knee' : /^paw/.test(e.name) ? 'paw' + q.id.slice(3) + e.name.slice(3) : i === 3 ? q.id + 'foot' : q.id + 'part' + (i + 1), tris: placeRing(e.tris, q.chain[i]), color: e.name === 'knee' ? knee : e.color });
          });
        });

        // ---- antennae ----
        var ak = p.antSize / 100, tips = Math.round(p.tips);
        buildLinks(S, L.arm, {
          g: g, id: 'arm', first: false, fine: fine, color: function (i) { return i === 2 ? hot : hide; }, key: function (i) { return [base, p.antSize, i === 2 ? tips : 0].join(','); },
          shape: function (a, i, tip) {
            if (!tip) return linkBody(a, false, 0.2);
            var c = a.from;
            if (tips === 0) return any([cap([0, 3.2, c], [0, 3.4, c + 3], 2.6), ell([0, 3.6, c + 6.4 * ak], [3.4 * ak, 3.6 * ak, 3.6 * ak])], 1.2);
            if (tips === 1) return any([cap([0, 3.2, c], [0, 3.4, c + 3], 2.6), ell([0, 3.4, c + 7 * ak], [2.9 * ak, 3.2 * ak, 6.4 * ak])], 1.4);
            if (tips === 2) return any([cap([0, 3.2, c], [0, 3.4, c + 3], 2.6), put(pillow(heart2(5.4), 1.3, 1.9), [0, 3, c + 7], 0, ak, 90)], 1.2);
            return linkBody(a, true, 0.2);
          }
        });
        L.arms.forEach(function (arm) {
          S.entries.forEach(function (e) {
            var m = /^arm(\d)$/.exec(e.bone);
            if (m) R.entries.push({ bone: arm.id + '_' + m[1], name: m[1] === '2' ? arm.id + 'tip' : arm.id + 'part' + (+m[1] + 1), tris: placeRing(e.tris, arm.chain[+m[1]]), color: e.color });
          });
        });

        // ---- head ----
        var chk = p.cheeks / 100, eg = p.eyeGap / 100, W = 23 * hk, ex = 6.6 * hk * eg, ey = 12.4 * hk, es = p.eyeSize / 100 * hk * 0.78, wall = L.end - g / 2;
        var headF = any([ell(L.hc, L.hr), ell([0, 6 * hk, 4 * hk], [12 * hk, 6.4 * hk, 10 * hk])].concat([-1, 1].map(function (s) { return ell([s * 7.4 * hk, 6.4 * hk, 4.6 * hk], [(4.4 + 2 * chk) * hk, 6 * hk, 8.6 * hk]); })), 4);
        var hips = [], cuts = [[around(socket(L.joint0, L.links[0].r, g, true), Math.PI, L.r0), 0.3], [function (x, y, z) { return -z - wall; }, 0]];
        L.arms.forEach(function (q) { hips.push(hip(L.arm[0], 0, 0, q.a, L.armR, 4.4)); cuts = cuts.concat(hipCuts(L.armJoint, L.arm[0], 0, 0, q.a, L.armR)); });
        R.bone('head', 0, cuts);
        key('cheeks');
        var body = any([headF].concat(hips), 1.6);
        R.add('head', 'head', function (x, y, z) { return smax(body(x, y, z), -z - wall + 0.1, 1.4); }, hide, { box: [[-W, 0, -L.end - 2], [W, 24 * hk, 25 * hk]] });
        var at = R.bones.head.at, thin = { box: [[-W, 0, -L.end], [W, 24 * hk, 27 * hk]], cell: draft ? 0.8 : 0.45, reach: 1.4 }, mouth = Math.round(p.mouth);
        if (mouth === 0 || mouth === 2) {
          var fz = R.front('head', 2.6 * hk, 4.4 * hk).p[2];
          R.add('head', 'fangs', any([-1, 1].map(function (s) { return any([ell([s * 2.9 * hk, 3.5 * hk, fz + 0.6], [2.7 * hk, 3.5 * hk, 3 * hk]), cap([s * 2.6 * hk, 3 * hk, fz + 1.4 * hk], [s * 1.5 * hk, 1.1 * hk, fz + 2.7 * hk], 1.8 * hk, 1.1 * hk)], 0.8); })), hot, thin);
        }
        if (mouth === 1 || mouth === 2) { var arc = [], my = (mouth === 2 ? 9 : 6.6) * hk; for (var i = -4; i <= 4; i++) { var x = i * 0.8 * hk, y = my + 0.1 * i * i * hk; arc.push([x, y, R.front('head', x, y).p[2], 0.85]); } arc = path(arc); R.add('head', 'mouth', function (x, y, z) { return Math.max(arc(x, y, z), at(x, y, z) - 0.35); }, '#24222c', thin); }
        if (mouth === 3) R.add('head', 'mouth', R.onFront('head', ell([0, 0, 0], [1.7 * hk, 2 * hk, 0.8]), 0, 6.8 * hk), '#8a3b2e', thin);
        if (marks && marks !== 1 && !(p.hat && p.hat !== 9)) { key('cheeks', 'marks'); var f = flatShape(marks); R.add('head', 'headMark', function (x, y, z) { return Math.max(at(x, y, z) - 0.45, marks === 2 ? Math.min(Math.hypot(x, z + 5) - 2.8, Math.hypot(Math.abs(x) - 6.6, z + 3) - 2) : f(x, -5 - z), 12 * hk - y); }, paint('mark'), thin); }

        if (horn) {
          key('cheeks', 'horn', 'headSize');
          if ((horn === 1 || horn === 3) && !(p.hat && p.hat !== 9)) R.add('head', 'horn', any([cap([0, 15 * hk, 7 * hk], [0, 22 * hk, 10 * hk], 3.6 * hk, 2 * hk), cap([0, 22 * hk, 10 * hk], [0, 28 * hk, 13.6 * hk], 2 * hk, 0.9 * hk)], 1), hot, { box: [[-6 * hk, 8 * hk, 0], [6 * hk, 34 * hk, 22 * hk]], cell: draft ? 0.8 : 0.45, reach: 1.4 });
          if (horn === 2 || horn === 3) R.add('head', 'jaws', any([-1, 1].map(function (q) { return path([[q * 5.4 * hk, 2.4, 9 * hk, 2.6], [q * 9 * hk, 2.4, 17 * hk, 2.4], [q * 8.6 * hk, 2.4, 24 * hk, 2], [q * 4 * hk, 2.4, 30 * hk, 1.3]]); }), 0.6), hot, { box: [[-16 * hk, 0, 4], [16 * hk, 8, 36 * hk]], cell: draft ? 0.8 : 0.45, reach: 1.4 });
        }

        // ---- eyes ----
        key('eyes', 'eyeSize', 'eyeGap', 'cheeks');
        var eyes = eyeShapes(R, Math.round(p.eyes), ex, ey, es), eb = { box: [[-W, 0, -2], [W, ey + 9 * es, 27 * hk]], cell: draft ? 0.8 : 0.45, reach: 3 };
        R.add('head', 'eyes', any(eyes.ink), '#24222c', eb);
        if (eyes.shine.length) R.add('head', 'shine', any(eyes.shine), '#ffffff', eb);
        if (p.blush >= 1) R.add('head', 'blush', any([-1, 1].map(function (s) { return R.onFront('head', ell([0, 0, 0], [2.3 * hk, 1.5 * hk, 0.75]), s * 10.4 * hk, 7 * hk, 0); })), '#ff8f9f', thin);

        // ---- wardrobe ----
        function onTop(b, z) { var y = 40; while (y > 0 && R.bones[b].at(0, y, z) > 0) y -= 0.1; return y; }
        var o = { col: col, skin: skin, fine: fine, draft: draft, key: key, onTop: onTop }, seat = L.links[seatLink], bone = 'link' + seatLink, sz = L.chain[seatLink].z - lerp(seat.from, seat.to, 0.5), roomy = above(seat, Math.max(seat.h, L.links[seatLink - 1].h) + 1.2, g);
        L.eye = [ex, ey]; L.temple = 14 * hk; L.eyeLift = 1;
        wearHead(p, R, L, o);
        key('saddle', 'links', 'bands');
        o.seat = { bone: bone, z: sz, drop: 1, box: [[-24, 2, sz - 16], [24, 52, sz + 16]], avoid: [] };
        R.bones[bone].cuts = R.bones[bone].cuts.slice(1, 2).concat(R.bones[bone].cuts.slice(3), [[function (x, y, z) { return roomy(x, y, L.chain[seatLink].z - z); }, 0]]);
        if (back && back < 6) backWear(p, R, L, o); else if (back === 7) backWings(p, R, o.seat, o);
        if (p.hold) {
          key('hold', 'holdSize', 'legLength');
          var P = L.legs[0].chain[3], out = L.leg[3].from + 5;
          R.bone('legL1_3', 0, []);
          carry(p, R, { bone: 'legL1_3', bed: 0, x: P.x + out * Math.sin(P.turn), z: P.z + out * Math.cos(P.turn), lean: 0, grip: 5, avoid: [] }, o);
        }
        return { rig: R, L: L };
      }
