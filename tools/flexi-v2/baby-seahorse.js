      // -----------------------------------------------------------------------
      // Seahorse: a big-eyed head with a long snout on a chain of links, a fat ringed torso that tapers into a slim tail. Printed in place as a flat spiral.
      // -----------------------------------------------------------------------
      var WARDROBE = [RACK.hat, RACK.eyewear, RACK.neck, SLIM_BACK, RACK.tailwear, { id: 'hold', label: 'Tail holds', items: [['Nothing']].concat(RACK.hold.items.slice(1)) }];
      var PATTERNS = ['Plain', 'Patches', 'Diamonds', 'Stripes', 'Hearts', 'Dots', 'Saddles'], CRESTS = ['Coronet', 'Spines', 'Fan', 'Horns', 'Plain'], MOUTHS = ['Round tip', 'Smile', 'Open O', 'Plain'];
      var BODIES = ['Smooth', 'Ringed', 'Spiny', 'Knobbly'], FINS = ['Fan', 'Frill', 'Spiky', 'Off'], RIDGES = ['Off', 'Spikes', 'Bumps'], TAILS = ['Curl', 'Pointed', 'Heart', 'Star', 'Bobble'];
      var TORSO = 8, FIN0 = 3, FIN_N = 4; // links in the torso; the dorsal fin spans links FIN0 .. FIN0 + FIN_N - 1

      // Sizes for the current sliders, in mm at 100% size. The head sits in front (z > 0); the links start behind it and spiral inwards.
      function layout(p) {
        var g = p.gap / (p.size / 100), hk = p.headSize / 100, ck = p.chub / 100, L = { g: g, chin: 0, links: [] }, i, l = L.links, n = Math.round(p.links), kind = Math.round(p.tailTip), T = TORSO;
        L.hr = [9.2 * hk, 9.4 * hk, 10.6 * hk]; L.hc = [0, 9.6 * hk, -2.3 * hk]; L.top = L.hc[1] + L.hr[1]; L.hk = 0.5 * hk; L.wreath = true; L.ck = ck;
        for (i = 0; i < n; i++) {
          var a;
          if (i < T) { // the torso: widest at the chest
            var fat = [0.62, 0.72, 0.88, 1, 1, 0.9, 0.74, 0.62][i]; // slim neck, round belly, slim waist
            a = { r: 3.2, w: 14 * fat * ck, h: 21.5 * lerp(fat, 1, 0.12) * ck, wall: 2.6, slope: 0.1, lift: i ? 0.14 : 0 };
          } else { // the tail, thinner towards the tip
            var t = (i - T) / Math.max(n - 1 - T, 1), f = lerp(1, 0.46, Math.pow(t, 0.85));
            a = { r: 3, w: lerp(5.1, 8.2, (f - 0.46) / 0.54) * lerp(1, ck, 0.6), h: Math.max(lerp(9.4, 12.6, (f - 0.46) / 0.54) * lerp(1, ck, 0.6), 9.3), wall: 2.4, slope: 0.4, lift: i < T + 2 ? 0.22 : 0 };
          }
          a.round = 1; a.len = kind === 0 ? 17 : kind > 1 && kind < 4 ? 15 : 14; a.w = Math.round(a.w * 20) / 20; a.h = Math.round(a.h * 20) / 20; a.r = Math.round(a.r * 20) / 20;
          l.push(a);
        }
        sizeLinks(l, g);
        L.r0 = 8.4 * hk; L.end = L.r0 + l[0].from; L.joint0 = hitch(l[0].from, l[0].r, g, 0);
        // the printed spiral: rings `lane` apart, from the outside in
        var tight = 0.23, hub = Math.max.apply(null, l.map(function (a) { return a.next; })) / tight, lane = 21 * ck + 4, len = l.reduce(function (s, a) { return s + a.next; }, 0), R = Math.sqrt(hub * hub + (len + 14) * lane / Math.PI);
        L.chain = runLinks(l, 0, -L.r0, Math.PI, function (i) { if (i < 4) return 0.03; var b = Math.min(l[i - 1].next / Math.max(R, 22), tight); R -= lane * b / TAU / 2; return i < T ? Math.min(b, 0.1) : b; });
        return L;
      }

      function buildSeahorse(p, draft) {
        var L = layout(p), g = L.g, R = new Rig(draft ? 1.2 : 0.6), S = new Rig(draft ? 1.3 : 0.68), fine = draft ? 1 : 0.55, hk = p.headSize / 100, sn = p.snout / 100, T = TORSO;
        function paint(k) { return COLORS[Math.round(p[k])][1]; }
        function col(slot, trim) { return itemColor(WARDROBE, p, slot, trim); }
        function skin(b, t) { var at = R.bones[b].at; return function (x, y, z) { return at(x, y, z) - t; }; }
        var base = [p.size, p.gap, p.chub, draft ? 1 : 0].join(','), hide = paint('skin'), mark = paint('mark'), pat = Math.round(p.pattern), last = L.links.length - 1, back = Math.round(p.saddle), kind = Math.round(p.tailTip);
        var bs = Math.round(p.body), ridge = Math.round(p.ridge), fin = Math.round(p.fin);
        function key() { R.key = [base, p.headSize, p.snout].concat(Array.prototype.slice.call(arguments).map(function (k) { return p[k]; })).join(','); }
        var dress0 = 2, dress1 = Math.min(last - 5, dress0 + (back === 1 ? 16 : 99)), seatLink = 4;
        var blot = [null, any([rod2([0, 2.4], [-3, -1.6], 1.7, 1.5), rod2([-3, -1.6], [3, -1.6], 1.5), rod2([3, -1.6], [0, 2.4], 1.5, 1.7), disc2(2.4)], 1), poly2([[0, 3.7], [5, 0], [0, -3.7], [-5, 0]]), null, function (x, y) { return heart2(4)(x, y + 0.4); }, null, any([rod2([-4.6, 0], [4.6, 0], 2.2), disc2(3)], 1)][pat];
        var ringed = function (a, i) { return i < T + 2; };

        buildLinks(S, L.links, {
          g: g, id: 'link', first: false, fine: fine, color: function (i) { return i === last && kind !== 1 ? mark : hide; }, key: function (i) { return [base, p.links, i === last ? kind : 0, bs, i < T ? 0 : 1].join(','); },
          same: function (i) { // what a link wears besides its sizes
            var on = back && i >= dress0 && i <= dress1, fi = fin < 3 && i >= FIN0 && i < FIN0 + FIN_N;
            return [i === last, i === 1, on ? back === 3 ? (i - dress0) % 3 : back + (i - dress0) % 2 : '', pat === 3 ? i % 2 : '', p.tailwear && i > last - 6 ? i : '', fi ? i : '', ridge && i < T + 5 ? i : '', bs === 3 ? i % 2 : ''].join();
          },
          sole: function (a, i) { return i < T || (i === last && kind !== 1) ? null : { y: 0.17 * a.h, name: 'belly' + (i + 1), color: paint('tummy') }; },
          shape: function (a, i, tip) {
            var c = a.from, k = a.w / 4.8, l = [], j, body;
            if (!tip) {
              body = linkBody(a, false, 0.3);
              var m = lerp(a.from, a.to, 0.52);
              if (i < T && bs === 1) return function (x, y, z) { var c2 = Math.cos(4 * Math.atan2(x / a.w, (y - a.h * 0.44) / (a.h * 0.56))); return Math.max(body(x, y, z) - (0.8 + 1.1 * c2 * c2 * c2 * c2) * Math.exp(-Math.pow((z - m) / 2.4, 2)), -y); }; // a raised ring round the plate, with a point at every corner
              if (i < T && bs === 3) { // knobs along the shoulders of every plate, sitting on the skin
                var knobs = [], hh = a.h * 0.56, kr = 1.7 * Math.sqrt(a.w / 9.8);
                [-1, 1].forEach(function (s) { [0.4, 0.74].forEach(function (u) { knobs.push(ball([s * a.w * u, hh * (0.78 + Math.sqrt(1 - u * u)) - 0.3, m], kr)); }); });
                knobs.push(ball([0, hh * 1.78 - 0.3, m], kr * 1.05));
                return any([body, any(knobs)], 0.5);
              }
              return body;
            }
            if (kind === 1) return function (x, y, z) { var u = clamp((z - c) / a.len, 0, 1), w = a.w * (1.05 - 0.72 * u), h = a.h * (0.56 - 0.36 * u); return (Math.hypot(x / w, (y - h * 0.78) / h) - 1) * Math.min(w, h) * 0.9; };
            if (kind === 0) { for (j = 0; j < 4; j++) { var q = (3.8 - j * 0.6) * Math.min(k * 1.3, 1.1); l.push(ell([0, q * 0.85, c + 2.4 + j * 3.4], [q, q * 0.95, 2.6 - 0.2 * j])); } return any(l, 0.5); }
            if (kind === 4) return ell([0, 4.2, c + 5], [5, 4.6, 5.4]);
            return any([linkBody(Object.assign({}, a, { to: c + 7 }), true), put(pillow(kind === 2 ? heart2(6) : star2(5, 7.6, 4), 1.2, 1.8), [0, 2.6, c + 7.4], 0, 1, kind === 2 ? 90 : -90)], 1);
          },
          deco: function (a, i, c) {
            if (c.tip) return tailWear(p, S, c.id, i, a, last, { col: col, fine: fine, mid: c.mid, top: c.top(c.mid) });
            var n = i + 1, k = a.w / 7.7, thin = Object.assign({}, c.box, { reach: 1.4, under: 0.1 }), dressed = back && i >= dress0 && i <= dress1, bare = dressed && back === 1, m = c.mid, at = c.at, ty = c.top(m);
            S.key += '|' + [pat, p.gems, p.scales, bare, bs, ridge, fin].join(',');
            if (pat && !bare) S.add(c.id, 'mark' + n, function (x, y, z) {
              var d = pat === 3 ? Math.abs(z - m) - 1.9 * k : pat === 5 ? Math.min(Math.hypot(Math.abs(x) - 3.4 * k, z - m), Math.hypot(Math.abs(x) - 6.2 * k, z - m - 0.6 * k) + 0.4) - 1.6 * k : blot(x / k, (m - z) / k) * k;
              return Math.max(at(x, y, z) - 0.45, d, a.h * (pat === 3 ? 0.24 : 0.5) - y, a.front(x, y, z) + 0.5);
            }, pat === 3 && i % 2 ? paint('gemB') : mark, thin);
            function side(y, z, r) { return any([-1, 1].map(function (s) { var x = a.w + 2; while (x > 0 && at(s * x, y, z) > 0) x -= 0.1; return ell([s * (x - 0.15), y, z], r); })); }
            if (p.gems >= 1 && !bare && i >= T) { // along the tail only
              var gx = 0.8 * Math.min(1, k * 1.5); // small links get flatter dots, so their undersides are not overhangs
              S.add(c.id, 'gemA' + n, side(a.h * 0.42, m + 1.2 * k, [gx, Math.max(1.6 * k, 1.1), Math.max(1.05 * k, 0.8)]), paint('gemA'), thin);
              if (a.w >= 6) S.add(c.id, 'gemB' + n, side(a.h * 0.235, m - 0.2 * k, [gx * 0.9, Math.max(0.85 * k, 0.9), Math.max(1.35 * k, 0.9)]), paint('gemB'), thin);
            }
            if (p.scales >= 1 && !bare) S.add(c.id, 'scales' + n, any([[0.72, -1.7], [0.72, 0.5], [0.6, -0.6], [0.6, 1.7]].map(function (q) { return side(a.h * q[0], m + q[1] * k, [0.45, 1 * k, 1.05 * k]); })), hide, thin);
            // the crest down the back: orange spikes or bumps, smaller towards the tail
            var j, finned = fin < 3 && i >= FIN0 && i < FIN0 + FIN_N;
            if (ridge && i < T + 5 && !bare && !finned) {
              var kk = clamp(a.w / 9.8, 0.5, 1.1), hh = (bs === 2 && i < T ? 7.4 : 5.4) * lerp(1, 0.5, clamp((i - 2) / (T + 4), 0, 1)) * kk;
              S.add(c.id, 'ridge' + n, ridge === 1 ? cap([0, ty - 1.4, m], [0, ty + hh, m - 0.9 * kk], 2.2 * kk, 0.55 * kk) : ell([0, ty + 0.2 * kk, m], [2.7 * kk, 2.2 * kk + 0.3, 2.7 * kk]), mark, thin);
            } else if (bs === 2 && i < T && !bare && !finned) { // spiny: a row of spikes whatever the back crest says
              var ks = clamp(a.w / 9.8, 0.5, 1.1);
              S.add(c.id, 'ridge' + n, cap([0, ty - 1.4, m], [0, ty + 6.6 * ks, m - 1 * ks], 2.2 * ks, 0.5 * ks), mark, thin);
            }
            // the dorsal fin: a thin plate standing on the lower back, its outline running on across five links
            if (fin < 3 && i >= FIN0 && i < FIN0 + FIN_N) {
              j = i - FIN0; var z0 = a.from - 2, z1 = a.to + 1, ft = Object.assign({}, c.box, { reach: 1.6, cell: draft ? 0.7 : 0.4, under: 0.1 });
              S.add(c.id, 'fin' + n, function (x, y, z) {
                var u = (j + clamp((z - z0) / (z1 - z0), 0, 1)) / FIN_N, h0 = ty - 1.6, H = 13 * Math.pow(Math.sin(Math.PI * clamp(u * 0.92 + 0.04, 0, 1)), 0.75) + 2.2, top = h0 + H;
                if (fin === 0) top -= 2 * Math.abs(Math.sin(u * Math.PI * 5)) * (H > 5 ? 1 : 0); // rays
                else if (fin === 1) top += 1.2 * Math.sin(u * Math.PI * 10); // a ruffled edge
                else top = h0 + 2 + (H - 2) * (Math.abs(((u * 10) % 1) - 0.5) * 2) * 0.5 + (H - 2) * 0.5; // spiky: a saw
                return Math.max(Math.abs(x) - 0.8, y - top, h0 - y - 3, z0 - z, z - z1) * 0.9;
              }, mark, ft);
            }
            if (i === 1) collar(p, S, a, c, { col: col });
            if (dressed && back !== 2) slimWear(p, S, a, c, i - dress0, { col: col });
            if (i > last - 6) tailWear(p, S, c.id, i, a, last, { col: col, fine: fine, mid: m, top: ty });
          }
        });
        placeLinks(R, S, 'link', L.chain);
        L.links.forEach(function (a, i) { shareLink(R, S, 'link' + i, L.chain[i]); });

        // ---- head: a round skull, a long snout with a flat underside, a crest on top ----
        var chk = p.cheeks / 100, eg = p.eyeGap / 100, W = 19 * hk, ex = 5.9 * hk * eg, ey = 11.6 * hk, es = p.eyeSize / 100 * hk * 0.92, sl = (8 + 12 * sn) * hk, HB = { box: [[-W, 0, -L.end - 2], [W, 38 * hk, sl + 6 * hk]] };
        var skull = ell([0, 9.6 * hk, -2.3 * hk], [9.2 * hk, 9.4 * hk, 10.6 * hk]);
        var tube = any([cap([0, 5.4 * hk, 3 * hk], [0, 3.6 * hk, sl - 1.5 * hk], 5.8 * hk, 3.1 * hk), ell([0, 3.9 * hk, sl], [4.3 * hk, 4 * hk, 2.3 * hk])], 1.6), snoutF = function (x, y, z) { // the underside is chamfered at 45 degrees so the snout needs no supports
          var t = clamp((z - 3 * hk) / (sl - 3 * hk), 0, 1); return Math.max(tube(x, y, z), (Math.abs(x) - (lerp(2.6, 1.7, t) * hk + y)) * 0.7071);
        };
        var headF = any([skull, snoutF, ell([0, 5 * hk, -5.5 * hk], [8.4 * hk, 5.4 * hk, 8 * hk])].concat([-1, 1].map(function (s) { return ell([s * 5.4 * hk, 6.2 * hk, 0.2 * hk], [(3.4 + 3.4 * chk) * hk, 5.2 * hk, 6.5 * hk]); }), [around(cuff(L.joint0, L.links[0].r, g), Math.PI, L.r0)]), 4.2 * hk);
        var wall = L.end - g / 2, sock = around(socket(L.joint0, L.links[0].r, g, true), Math.PI, L.r0);
        R.bone('head', 0, [[sock, 0.3], [function (x, y, z) { return -z - wall; }, 0]]);
        key('cheeks');
        R.add('head', 'head', function (x, y, z) { return smax(headF(x, y, z), -z - wall + 0.1, 2.4); }, hide, HB);
        var at = R.bones.head.at, thin = { box: HB.box, cell: draft ? 0.8 : 0.45, reach: 1.4 };
        function topAt(x, z) { var y = 40 * hk; while (y > 0 && at(x, y, z) > 0) y -= 0.1; return y; }
        var crest = Math.round(p.crest);
        if (crest < 4) {
          key('cheeks', 'crest');
          var sp = [], cr = [];
          if (crest === 0) [-2, -1, 0, 1, 2].forEach(function (q) { // a coronet of five spikes across the skull
            var x = q * 3.3 * hk, z = (-1.6 - 0.7 * Math.abs(q)) * hk, y = topAt(x, z) - 1.8 * hk, len = (8.8 - 1.5 * Math.abs(q)) * hk;
            sp.push(cap([x, y, z], [x * 1.3, y + len, z - 0.9 * hk], 2.3 * hk, 0.6 * hk));
          });
          else if (crest === 1) [[3.6, 4.6], [0.4, 6.6], [-2.8, 7.8], [-6, 6.4], [-9, 4.6]].forEach(function (q) { // spines swept back along the middle
            var z = q[0] * hk, y = topAt(0, z) - 1.6 * hk, len = q[1] * hk;
            sp.push(cap([0, y, z], [0, y + len, z - len * 0.55], 2.1 * hk, 0.55 * hk));
          });
          else if (crest === 2) { // a scalloped fan standing on the skull
            var zc = -3.4 * hk, yc = topAt(0, zc) - 3 * hk;
            cr.push(function (x, y, z) { var dz = z - zc, dy = y - yc, an = Math.atan2(dy, dz), ray = Math.cos(an * 7), d = Math.hypot(dz, dy) - (10.4 + 1.5 * ray + (ray > 0.8 ? 0.5 : 0)) * hk; return Math.max(Math.abs(x) - (1 + 0.35 * Math.max(ray, 0)) * hk, d, yc - 2 * hk - y) * 0.9; });
          } else [-1, 1].forEach(function (s) { // two curved horns
            var y = topAt(s * 4.2 * hk, -1.8 * hk) - 1.8 * hk;
            sp.push(path([[s * 3.6 * hk, y, -1.8 * hk, 2.6 * hk], [s * 6 * hk, y + 4.4 * hk, -2.4 * hk, 1.8 * hk], [s * 7.4 * hk, y + 9 * hk, -3.2 * hk, 0.8 * hk]]));
          });
          R.add('head', 'crown', any(sp.concat(cr), 0.7 * hk), mark, thin);
        }
        if (p.fins >= 1) { // small fan fins behind the cheeks, flaring out
          key('cheeks', 'fins');
          var fk = hk * (p.fins >= 2 ? 1.25 : 1), tg = 1.05, cg = 1 / Math.sqrt(1 + tg * tg);
          R.add('head', 'sidefins', any([-1, 1].map(function (s) {
            var z0 = -2.4 * hk, y0 = 9.4 * hk;
            return function (x, y, z) {
              var xc = s * (7.4 * hk + Math.max(z0 - z, 0) * tg), dz = z0 - z, dy = Math.max(y - y0, 0), out = dz / cg, an = Math.atan2(dy, out), d = Math.hypot(out, dy) - (7.6 * fk + 1.5 * fk * Math.cos(an * 8));
              return Math.max(Math.abs(x - xc) * cg - 0.85, d, -dz - 1.2 * hk) * 0.9;
            };
          })), mark, thin);
        }
        var mouth = Math.round(p.mouth), my = 2.8 * hk;
        key('cheeks', 'mouth');
        if (mouth === 0) R.add('head', 'mouth', R.onFront('head', function (x, y, z) { return Math.hypot(Math.hypot(x, y) - 1.5 * hk, z) - 0.55; }, 0, my, 0, 1, -0.2), '#8a3b2e', thin);
        else if (mouth === 1) R.add('head', 'mouth', R.onFront('head', path([[-1.9 * hk, 0.9 * hk, 0, 0.5], [-0.9 * hk, -0.2 * hk, 0, 0.5], [0.9 * hk, -0.2 * hk, 0, 0.5], [1.9 * hk, 0.9 * hk, 0, 0.5]]), 0, my, 0, 1, -0.1), '#8a3b2e', thin);
        else if (mouth === 2) R.add('head', 'mouth', R.onFront('head', ell([0, 0, 0], [1.2 * hk, 1.5 * hk, 0.8]), 0, my, 0, 1, -0.1), '#8a3b2e', thin);

        // ---- eyes ----
        key('eyes', 'eyeSize', 'eyeGap', 'cheeks');
        var eyes = eyeShapes(R, Math.round(p.eyes), ex, ey, es), eb = { box: [[-W, 0, -6], [W, ey + 9 * es, 24]], cell: draft ? 0.8 : 0.45, reach: 3 };
        R.add('head', 'eyes', any(eyes.ink), '#24222c', eb);
        if (eyes.shine.length) R.add('head', 'shine', any(eyes.shine), '#ffffff', eb);
        if (p.blush >= 1) R.add('head', 'blush', any([-1, 1].map(function (s) { return R.onFront('head', ell([0, 0, 0], [1.8 * hk, 1.2 * hk, 0.75]), s * 7.6 * hk, 6.4 * hk, 0); })), '#ff8f9f', thin);

        // ---- wardrobe ----
        function onTop(b, z) { var y = 40; while (y > 0 && R.bones[b].at(0, y, z) > 0) y -= 0.1; return y; }
        var o = { col: col, skin: skin, fine: fine, draft: draft, key: key, onTop: onTop };
        L.eye = [ex, ey]; L.temple = 10 * hk; L.eyeLift = 1;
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
