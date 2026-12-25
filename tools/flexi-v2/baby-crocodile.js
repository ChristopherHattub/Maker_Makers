      // -----------------------------------------------------------------------
      // Baby Crocodile: a long low chain of links with turning legs and a toothy grin, printed in place in one go
      // -----------------------------------------------------------------------
      var WARDROBE = [RACK.hat, RACK.eyewear, RACK.neck, LONG_BACK, { id: 'paws', label: 'Feet', items: [['Bare feet']].concat(RACK.paws.items.slice(1)) }, RACK.tailwear, { id: 'hold', label: 'Tail holds', items: [['Nothing']].concat(RACK.hold.items.slice(1)) }];
      var SNOUTS = ['Crocodile', 'Broad', 'Stubby'], MOUTHS = ['Toothy grin', 'Two fangs', 'Buck teeth', 'Just a smile'], SPIKES = ['None', 'Cones', 'Plates', 'Round bumps', 'Hearts', 'Flowers'];
      var ROWS = ['Two rows', 'One row', 'Three rows'], SIDES = ['Plain', 'Gems', 'Stripes', 'Spots'], TAILS = ['Pointed', 'Rounded', 'Heart', 'Star'], AXLE = 9.6; // height of the leg axles

      // Sizes for the current sliders, in mm at 100% size. The head sits in front (z > 0) and the links run backwards from it.
      function layout(p) {
        var g = p.gap / (p.size / 100), hk = p.headSize / 90, ck = p.chub / 100, L = { g: g, hk: 0.76 * hk, ck: ck, chin: 0, links: [] }, i, l = L.links;
        L.hr = [14.6 * hk, 9.6 * hk, 12 * hk]; L.hc = [0, 10.6 * hk, -2.4 * hk]; L.top = L.hc[1] + L.hr[1]; L.wreath = true;
        var bands = Math.round(p.bands), n = Math.round(p.links), tk = p.tailSize / 100;
        L.chest = 1; L.hip = bands + 2; L.body = bands + 3; // number of links before the tail
        l.push({ r: 3.5, w: 12.6 * ck, h: 17.6, wall: 2.4, slope: 0.26, lift: 0.18 }, { r: 3.5, w: 15 * ck, h: 21, wall: 12, legs: 1, slope: 0.18 });
        for (i = 0; i < bands; i++) l.push({ r: 3.5, w: (15.8 + 0.5 * Math.sin((i + 0.5) / bands * Math.PI)) * ck, h: 22, wall: 2.6, slope: 0.16 });
        l.push({ r: 3.5, w: 14.4 * ck, h: 20.4, wall: 12, legs: 1, slope: 0.16 });
        for (i = 0; i < n; i++) { var t = i / Math.max(n - 1, 1), f = lerp(1, 0.4, Math.pow(t, 0.9)); l.push({ r: lerp(3.4, 2.5, t) * Math.sqrt(tk), w: 11.6 * f * tk, h: Math.max(17.4 * f, 8.6) * tk, wall: 2.4, len: 17 * tk, slope: 0.4 }); }
        sizeLinks(l, g);
        L.r0 = 10.5 * hk; L.end = L.r0 + l[0].from; L.joint0 = hitch(l[0].from, l[0].r, g, 0);
        L.chain = runLinks(l, 0, -L.r0, Math.PI, function (i) { return i < L.body ? 0 : -0.2 * p.curl / 100 * Math.min(0.4 + (i - L.body) * 0.3, 1); });
        L.side = l.map(function (a) { return a.w - 5.2; }); L.legAt = l.map(function (a) { return a.from + a.wall * 0.5 + 1.2; });
        return L;
      }

      function buildCrocodile(p, draft) {
        var L = layout(p), g = L.g, R = new Rig(draft ? 1.4 : 0.7), S = new Rig(draft ? 1.4 : 0.7), fine = draft ? 1.1 : 0.6, i, hk = p.headSize / 90, ck = L.ck;
        function paint(k) { return COLORS[Math.round(p[k])][1]; }
        function col(slot, trim) { return itemColor(WARDROBE, p, slot, trim); }
        function skin(b, t) { var at = R.bones[b].at; return function (x, y, z) { return at(x, y, z) - t; }; }
        var base = [p.size, p.gap, p.chub, draft ? 1 : 0].join(','), hide = paint('skin'), tummy = paint('tummy'), hot = paint('spike'), sp = Math.round(p.spikes), rows = Math.round(p.rows), sk = p.spikeSize / 100, side = Math.round(p.side), last = L.links.length - 1, back = Math.round(p.saddle);
        function key() { R.key = [base, p.headSize].concat(Array.prototype.slice.call(arguments).map(function (k) { return p[k]; })).join(','); }
        var seatLink = Math.min(2 + Math.floor((L.body - 3) / 2), L.hip - 1);
        function spine(kind, o, k) { // one spike standing at o
          if (kind === 1) return cap([o[0], o[1], o[2] - 0.8 * k], [o[0] * 1.08, o[1] + 3.8 * k, o[2] + 1.5 * k], 2.9 * k, 1.1 * k);
          if (kind === 5) return any([cap([o[0], o[1] - 1, o[2]], [o[0], o[1] + 2 * k, o[2]], 1.6 * k), put(slab(flower2(5, 4 * k, 1.5 * k), 1.3, 0.8), [o[0], o[1] + 3.4 * k, o[2]])]);
          return spike(kind, o, k * 0.75, 0);
        }

        // ---- the body and the tail ----
        buildLinks(S, L.links, {
          g: g, id: 'link', first: false, fine: fine, color: function () { return hide; }, key: function (i) { return [base, p.links, p.bands, p.tailSize, i === last ? p.tailTip : 0].join(','); },
          sole: function (a, i) { return { y: Math.max(0.23 * a.h, 1.8), name: 'belly' + (i + 1), color: tummy }; },
          shape: function (a, i, tip) {
            if (!tip) return linkBody(a, false, i && i < L.body ? 0.05 : 0.16);
            var kind = Math.round(p.tailTip), tk = p.tailSize / 100, c = a.from;
            if (kind === 0) return function (x, y, z) { var u = clamp((z - c) / a.len, 0, 1), w = a.w * (1.1 - 0.75 * u), h = a.h * (0.56 - 0.36 * u); return (Math.hypot(x / w, (y - h * 0.78) / h) - 1) * Math.min(w, h) * 0.9; };
            if (kind === 1) return ell([0, a.h * 0.45, c + 7 * tk], [a.w * 1.25, a.h * 0.62, 8 * tk]);
            return any([linkBody(Object.assign({}, a, { to: c + 9 }), true), put(pillow(kind === 2 ? heart2(8) : star2(5, 10, 5.2), 1.4, 2.2), [0, 3.4, c + (kind === 2 ? 9 : 8) * tk], 0, tk, -90)], 1);
          },
          cuts: function (a, i) {
            if (!a.legs) return [];
            var l = [];
            [-1, 1].forEach(function (s) { // room for a leg on each side, its rim opening at 45 degrees, and the bore for its axle
              l.push([function (x, y, z) { return (s * x - L.side[i] - Math.max(0, Math.hypot(y - AXLE, z - L.legAt[i]) - 7.6)) * 0.7071; }, 0.2]);
              l.push([function (x, y, z) { return g + 0.12 - axle(s * x, Math.hypot(y - AXLE, z - L.legAt[i]), L.side[i]); }, 0.3]);
            });
            return l;
          },
          deco: function (a, i, c) {
            var k = sk * lerp(1, 0.62, Math.max(0, i - L.body) / Math.max(last - L.body, 1)), xs = (rows === 1 ? 0 : 0.6) * a.w, zs = a.legs ? [lerp(a.from, a.to, 0.27), lerp(a.from, a.to, 0.73)] : c.tip ? [a.from + 4, a.from + 10] : [c.mid], n = i + 1;
            var bare = back && i === seatLink || back === 6 && i > 0 && i < L.hip, thin = Object.assign({}, c.box, { reach: 1.4, under: 0.1 });
            S.key += '|' + [sp, rows, p.spikeSize, bare].join(',');
            if (sp && !bare && !(c.tip && p.tailTip > 1) && !(p.neck && i === 0)) {
              var l = [];
              zs.forEach(function (z, q) {
                (c.tip && !q || rows !== 1 ? [-1, 1] : [1]).forEach(function (s) { var x = c.tip ? 0 : s * xs; l.push(spine(sp, [x, c.top(z, x) - 0.6, z], k * (c.tip && q ? 0.8 : 1))); });
                if (rows === 2 && !c.tip) l.push(spine(sp, [0, c.top(z, 0) - 0.6, z], k));
              });
              S.add(c.id, 'spike' + n, any(l), hot, c.box);
            }
            if (p.scales >= 1 && !c.tip) { // small ridges between the rows and scales down the sides
              S.key = S.key + '|s'; var r = [];
              zs.forEach(function (z) {
                if (rows === 0 && !bare) [-1, 1].forEach(function (s) { r.push(ell([s * a.w * 0.22, c.top(z, a.w * 0.22) - 0.2, z], [1.2, 1.5 * k, 2.4])); });
                if (i >= L.body) [0.62, 0.4].forEach(function (h) { [-1, 1].forEach(function (s) { r.push(onSide(a, c, s, h * a.h, z, [0.9, 1.1, 2.3])); }); });
              });
              if (r.length) S.add(c.id, 'ridges' + n, any(r), paint('scale'), thin);
            }
            if (side && !(back === 6 && bare) && !c.tip && (side > 1 || i <= L.body)) {
              S.key += '|e' + side;
              if (side === 1) { if (!a.legs) { S.add(c.id, 'gemA' + n, any([-1, 1].map(function (s) { return onSide(a, c, s, a.h * 0.62, c.mid, [1.5, 1.8, 3]); })), paint('gemA'), thin); S.add(c.id, 'gemB' + n, any([-1, 1].map(function (s) { return onSide(a, c, s, a.h * 0.42, c.mid, [1.5, 1.7, 2.7]); })), paint('gemB'), thin); } else S.add(c.id, 'gemA' + n, any([-1, 1].map(function (s) { return onSide(a, c, s, a.h * 0.8, zs[1], [1.5, 1.7, 2.7]); })), paint('gemA'), thin); }
              else S.add(c.id, 'marks' + n, function (x, y, z) { var m = 9; zs.forEach(function (q) { m = Math.min(m, side === 2 ? Math.abs(z - q) - 1.5 + 0.12 * (a.h * 0.7 - y) : Math.hypot(Math.abs(x) - a.w * 0.84, y - a.h * 0.6, z - q) - 2.7 * a.w / 15); }); return Math.max(c.at(x, y, z) - 0.45, m, a.h * 0.3 - y); }, paint('gemA'), thin);
            }
            if (i === 0) collar(p, S, a, c, { col: col });
            if (back === 6 && i > 0 && i < L.hip) jumper(S, a, c, { col: col });
            if (i >= L.body) tailWear(p, S, c.id, i, a, last, { col: col, fine: fine, mid: c.mid, top: c.top(c.mid) });
          }
        });
        function onSide(a, c, s, y, z, r) { var x = a.w + 3; while (x > 0 && c.at(s * x, y, z) > 0) x -= 0.1; return ell([s * (x - 0.1), y, z], r); }
        placeLinks(R, S, 'link', L.chain);
        L.links.forEach(function (a, i) { shareLink(R, S, 'link' + i, L.chain[i]); });

        // ---- legs: each turns on an axle in the body ----
        var fk = p.pawSize / 100, boots = Math.round(p.paws) === 2;
        [['legFL', -1, 0], ['legFR', 1, 0], ['legHL', -1, 1], ['legHR', 1, 1]].forEach(function (q) {
          var id = q[0], s = q[1], hind = q[2], n = hind ? L.hip : L.chest, x0 = L.side[n], zc = L.chain[n].z - L.legAt[n], X = x0 + 4.4, px = X + (hind ? 7.4 : 8.8), pz = zc + (hind ? 7.4 : 8), toes = [], nails = [];
          var limb = any([ell([X, AXLE + 1, zc], [4.9, 7.8, 7.2]), path([[X + 0.6, 9, zc - 2, 5.4], [X + 5.4, 6, zc - (hind ? 1 : 2.4), 4.6], [px, 3.4, pz - 2, 3.5 * fk]])], 2);
          [-1.5, -0.5, 0.5, 1.5].forEach(function (t) {
            var a = t * 0.56 + 0.42, d = (7.6 - Math.abs(t) * 0.5) * fk, tx = px + d * Math.sin(a), tz = pz + d * Math.cos(a);
            toes.push(cap([px, 2.4 * fk, pz], [tx, 1.5 * fk, tz], 1.9 * fk, 1.3 * fk));
            nails.push(cap([tx, 1.4 * fk, tz], [tx + 2.6 * fk * Math.sin(a), 0.9 * fk, tz + 2.6 * fk * Math.cos(a)], 1.25 * fk, 0.6));
          });
          var leg = any([limb, any([ell([px, 2.6, pz - 0.6], [4 * fk, 3 * fk, 4.4 * fk])].concat(toes), 0.7)], 1.2), xs = [s * (x0 - 8), s * (px + 13)];
          var box = { box: [[Math.min(xs[0], xs[1]), 0, zc - 11], [Math.max(xs[0], xs[1]), 22, pz + 13]], cell: draft ? 1.1 : 0.6 };
          R.bone(id, 0, [[function (x) { return x0 + g - s * x; }, 0]]);
          key('pawSize', 'bands', 'links');
          var near = [n - 1, n, n + 1].map(function (i) { return ['link' + i, g + (i === n ? 0.2 : 1.7)]; });
          R.add(id, id, function (x, y, z) { return leg(s * x, y, z); }, hide, Object.assign({ avoid: near, add: function (x, y, z) { return Math.max(axle(s * x, Math.hypot(y - AXLE, z - zc), x0), s * x - x0 - 3); } }, box));
          var at = R.bones[id].at, thin = Object.assign({}, box, { cell: fine, reach: 1.4, avoid: near });
          if (p.claws >= 1 && !boots) R.add(id, id + 'claws', function (x, y, z) { return any(nails)(s * x, y, z); }, paint('claw'), thin);
          if (p.scales >= 1) R.add(id, id + 'scales', any([[0, 0], [2.9, 0.6], [-2.8, 0.8], [1.4, 3], [-1.4, 3.1], [1.5, -2.5], [-1.5, -2.4], [4.4, 3], [-4.2, 3.2], [0, 5.6]].map(function (o) {
            var y = AXLE + 2 + o[1], z = zc + o[0], a = 34, v; while (a > 0 && (v = at(s * a, y, z)) > 0.02) a -= Math.max(v * 0.6, 0.03);
            return ell([s * a, y, z], [0.7, 1.4, 1.4]);
          })), paint('scale'), thin);
          pawWear(p, R, id, s, { px: px, pz: pz, hind: hind, fk: fk, box: box, col: col, fine: fine, top: 7.4, avoid: near });
        });

        // ---- head: skull, snout and two eye bumps, flat under the chin ----
        var snout = Math.round(p.snout), sl = [1, 0.9, 0.66][snout], sw = [1, 1.24, 1.12][snout], chk = p.cheeks / 100, eg = p.eyeGap / 100, W = 22 * hk, tip = 34 * sl * hk;
        var headF = any([ell([0, 9 * hk, -0.6 * hk], [14.6 * hk, 10.4 * hk, 13 * hk]), ell([0, 5.6 * hk, 15 * sl * hk], [9.4 * sw * hk, 7 * hk, 19.4 * sl * hk]), ell([0, 5 * hk, tip - 7 * hk], [7.4 * sw * hk, 6 * hk, 7.4 * hk])].concat([-1, 1].map(function (s) { return ell([s * 8.6 * hk, 5.6 * hk, 2 * hk], [(7 + 1.8 * chk) * hk, 6.4 * hk, 9.4 * hk]); })), 5);
        var bumps = [-1, 1].map(function (s) { return ell([s * 8.2 * hk * eg, 17 * hk, 1.6 * hk], [6.4 * hk, 6.6 * hk, 7 * hk]); }), nose = [-1, 1].map(function (s) { return ell([s * 3 * hk * sw, 10 * hk, tip - 6.4 * hk], [2.8 * hk, 2.6 * hk, 3.4 * hk]); });
        headF = any([any([headF, any(bumps), any(nose, 1)], 2.6), around(cuff(L.joint0, L.links[0].r, g), Math.PI, L.r0)], 2);
        var wall = L.end - g / 2, sock = around(socket(L.joint0, L.links[0].r, g, true), Math.PI, L.r0), HB = { box: [[-W, 0, -L.end - 2], [W, 27 * hk, 45]] };
        R.bone('head', 0, [[sock, 0.3], [function (x, y, z) { return -z - wall; }, 0]]);
        key('snout', 'cheeks', 'eyeGap');
        R.add('head', 'head', function (x, y, z) { return smax(headF(x, y, z), -z - wall + 0.1, 1.4); }, hide, HB);
        var at = R.bones.head.at, thin = { box: HB.box, cell: draft ? 0.9 : 0.5, reach: 1.4 };
        function lip(z) { var u = clamp((tip - z) / (tip + 4 * hk), 0, 1); return (4.6 + 1 * Math.sin(u * 9.5) * (1 - u) + 8 * Math.pow(u, 4)) * hk; } // the wavy mouth line, turning up into a grin
        R.add('head', 'jaw', function (x, y, z) { return Math.max(at(x, y, z) - 0.55, (y - lip(z)) * 0.8, -3.6 * hk - z + Math.abs(y - 7 * hk) * 0.45); }, tummy, thin);
        function sideAt(z, y) { var x = 26 * hk, v; while (x > 0 && (v = at(x, y, z)) > 0) x -= Math.max(v * 0.6, 0.05); return x; }
        var mouth = Math.round(p.mouth), teeth = [];
        if (mouth < 3) {
          var zs = mouth === 0 ? [0.14, 0.24, 0.34, 0.45, 0.56, 0.67, 0.78] : mouth === 1 ? [0.3] : [];
          zs.forEach(function (u, i) { [-1, 1].forEach(function (s) { var z = tip - u * (tip + 3 * hk), y = lip(z), x = sideAt(z, y - 1), k = (mouth === 1 ? 1.7 : i % 2 ? 0.95 : 1.3) * hk, n = Math.max(x, 0.1), m = Math.max(sideAt(z, y - 1.9 * k), 0.1); teeth.push(cap([s * (n + 0.1), y + 0.4, z], [s * (m + 0.5), y - 2.1 * k, z], 1.15 * k, 0.5)); }); });
          if (mouth === 0) [-2.3, 2.3].forEach(function (x) { var f = R.front('head', x * hk, lip(tip) - 1); teeth.push(cap([x * hk, lip(tip) + 0.4, f.p[2] - 0.2], [x * hk, lip(tip) - 1.6 * hk, f.p[2] + 0.3], 1 * hk, 0.45)); });
          if (mouth === 2) [-1.35, 1.35].forEach(function (x) { teeth.push(R.onFront('head', slab(box2(1.2 * hk, 1.7 * hk, 0.5), 0.9, 0.4), x * hk, lip(tip) - 1.2 * hk, 0, 1, 0.4)); });
          key('snout', 'cheeks', 'mouth', 'eyeGap');
          R.add('head', 'teeth', any(teeth), '#ffffff', thin);
        }
        key('snout', 'cheeks', 'eyeGap');
        R.add('head', 'nostrils', any([-1, 1].map(function (s) { return R.onFront('head', ell([0, 0, 0], [1.2 * hk, 1.5 * hk, 0.6]), s * 3.3 * hk * sw, 10.4 * hk, 0); })), mix(hide, '#0c2418', 0.6), thin);
        if (p.cheekGems >= 1) { key('snout', 'cheeks', 'cheekGems', 'eyeGap'); [['cheekA', 'gemA', [[-5.6, 12.4], [-8.6, 9.4]]], ['cheekB', 'gemB', [[-6, 8.4]]]].forEach(function (q) { R.add('head', q[0], any([].concat.apply([], q[2].map(function (o) { return [-1, 1].map(function (s) { return ell([s * sideAt(o[0] * hk, o[1] * hk), o[1] * hk, o[0] * hk], [0.9, 1.3 * hk, 1.8 * hk]); }); }))), paint(q[1]), thin); }); }

        // ---- eyes ----
        var ex = 9.8 * hk * eg, ey = 17.6 * hk, es = p.eyeSize / 100 * hk * 0.86, st = Math.round(p.eyes);
        key('eyes', 'eyeSize', 'eyeGap', 'snout', 'cheeks');
        var eyes = eyeShapes(R, st, ex, ey, es), eb = { box: [[-W, ey - 9 * es, -4], [W, ey + 9 * es, 24]], cell: draft ? 0.8 : 0.45, reach: 1.2 };
        R.add('head', 'eyes', any(eyes.ink), '#24222c', eb);
        if (eyes.shine.length) R.add('head', 'shine', any(eyes.shine), '#ffffff', eb);
        if (p.blush >= 1) R.add('head', 'blush', any([-1, 1].map(function (s) { return R.onFront('head', ell([0, 0, 0], [2.3 * hk, 1.5 * hk, 0.75]), s * 11.6 * hk, 11 * hk, 0); })), '#ff8f9f', thin);

        // ---- wardrobe ----
        function onTop(b, z) { var y = 40; while (y > 0 && R.bones[b].at(0, y, z) > 0) y -= 0.1; return y; }
        var o = { col: col, skin: skin, fine: fine, draft: draft, key: key, onTop: onTop };
        L.eye = [ex, ey]; L.temple = 13 * hk; L.eyeLift = 1;
        wearHead(p, R, L, o);
        key('saddle', 'bands', 'links');
        var sz = L.chain[seatLink].z - lerp(L.links[seatLink].from, L.links[seatLink].to, 0.5);
        o.seat = { bone: 'link' + seatLink, z: sz, drop: 9, box: [[-24, 2, sz - 16], [24, 52, sz + 16]], avoid: [] };
        var roomy = above(L.links[seatLink], L.links[seatLink].h + 1.2, g);
        R.bones[o.seat.bone].cuts = [R.bones[o.seat.bone].cuts[1], [function (x, y, z) { return roomy(x, y, L.chain[seatLink].z - z); }, 0]];
        if (back && back < 6) backWear(p, R, L, o); else if (back === 7) backWings(p, R, o.seat, o);
        if (p.hold) { key('hold', 'holdSize', 'curl', 'links', 'bands', 'tailSize', 'tailTip'); tailHold(p, R, L, last, lerp(L.links[last].from, L.links[last].to, 0.45), o); }
        return { rig: R, L: L };
      }
