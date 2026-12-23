      // -----------------------------------------------------------------------
      // Baby Dragon: body, turning legs and a linked tail print in place in one go; the head and two folding wings click on
      // -----------------------------------------------------------------------
      var WARDROBE = [
        RACK.hat,
        RACK.eyewear,
        RACK.neck,
        { id: 'saddle', label: 'Back', items: [
          ['Bare back'], ['Saddle', 'Cocoa', 'Gold'], ['Cosy blanket', 'Blueberry', 'Cream'], ['Backpack', 'Cherry', 'Butter'], ['Big bow', 'Bubblegum', 'Cherry'], ['Flower garland', 'Blush', 'Butter']] },
        { id: 'paws', label: 'Paws', items: [
          ['Bare paws'], ['Striped socks', 'Mint', 'Cream'], ['Rain boots', 'Sky', 'Butter'], ['Bangles', 'Gold', 'Cherry']] },
        { id: 'tailwear', label: 'Tail', items: [
          ['Bare tail'], ['Bow', 'Cherry', 'Cream'], ['Rings', 'Gold', 'Sky'], ['Tail warmer', 'Lilac', 'Cream'], ['Bells', 'Cherry', 'Gold']] },
        { id: 'hold', label: 'Tail holds', items: [['Nothing']].concat(RACK.hold.items.slice(1)) }
      ];
      var HORNS = ['None', 'Ribbed', 'Long', 'Ram curls', 'Stubby', 'Unicorn', 'Antlers', 'Crown of four'], EARS = ['None', 'Fins', 'Pointy', 'Round', 'Floppy', 'Feathery'];
      var CRESTS = ['None', 'Three spikes', 'Mohawk', 'Fluffy tuft', 'Hearts'], SNOUTS = ['Short', 'Long', 'Button'], MOUTHS = ['None', 'Smile', 'Tiny fangs', 'Tongue out', 'Laughing'];
      var SPIKES = ['None', 'Cones', 'Plates', 'Round bumps', 'Hearts', 'Sail'], BELLIES = ['Plain', 'Plates', 'Smooth', 'Spots'], PATTERNS = ['Plain', 'Stripes', 'Spots'];
      var WINGS = ['None', 'Bat', 'Butterfly', 'Feathered', 'Baby stubs'], TAILS = ['Pointed', 'Spade', 'Heart', 'Star', 'Flame', 'Club'];

      // Sizes for the current sliders, in mm at 100% size. Everything stands on y = 0.
      var CHIN = 48, HZ = 4, HIP = [14, -21], SHOULDER = [21, 4]; // leg axles: y and z
      function layout(p) {
        var g = p.gap / (p.size / 100), hk = p.headSize / 100, ck = p.chub / 100, L = { g: g, hk: hk, ck: ck, chin: CHIN, links: [], chain: [] }, i;
        L.hz = HZ;
        L.hr = [18.6 * hk, 15.5 * hk, 16 * hk]; L.hc = [0, CHIN + 18.6 * hk, HZ - 1]; L.top = L.hc[1] + L.hr[1];
        L.seam = -8.5; L.jWaist = hitch(L.seam, 5, g, 0);
        L.jNeck = snap([0, CHIN + 6.6, HZ - 1], 5, 3, 11.5, 0.52);
        L.side = [10.4 * ck, 10 * ck];                                                // the flat faces the front and hind legs turn against
        L.wingAt = [7.2 * Math.sqrt(ck), 33.5, -3.4];
        var n = Math.round(p.links), tk = p.tailSize / 100;
        for (i = 0; i < n; i++) {
          var t = i / Math.max(n - 1, 1), f = lerp(1, 0.5, Math.pow(t, 0.85));
          L.links.push({ r: lerp(3.7, 2.5, t) * Math.sqrt(tk), w: 10.4 * f * tk, h: 17.5 * f * tk });
        }
        L.links.forEach(function (a, i) {
          var b = L.links[i + 1];
          a.from = a.r + 0.9; a.next = b ? a.from + 2.4 + b.r + g : 0; a.to = b ? a.next + b.r + 0.9 : a.from + 19 * tk;
        });
        L.r0 = 27.5; L.joint0 = hitch(L.links[0].from, L.links[0].r, g, 0); L.end = L.r0 + L.links[0].from; // the tail starts at this distance behind the chest
        var turn = Math.PI, at = [0, -L.r0], bend = 0.17 * p.curl / 100;
        for (i = 0; i < n; i++) {
          if (i) turn += bend * Math.min(0.5 + i * 0.25, 1);
          L.chain.push({ x: at[0], z: at[1], turn: turn });
          at = [at[0] + L.links[i].next * Math.sin(turn), at[1] + L.links[i].next * Math.cos(turn)];
        }
        // The wings are built flat and stood up beside the shoulders: U runs out along the wing, V up it, N is the side that faces forward.
        L.wingFrames = [-1, 1].map(function (s) {
          var l = Math.hypot(0.92, 0.36), U = [s * 0.92 / l, 0, -0.36 / l], V = [0, 1, 0], N = [U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]];
          if (s < 0) { N = [-N[0], -N[1], -N[2]]; }
          return { U: U, V: V, N: N, c: [s * L.wingAt[0], L.wingAt[1], L.wingAt[2]] };
        });
        return L;
      }

      // A leg's axle: a stem that flares at 45 degrees into a double cone, so it prints lying down and cannot pull out. a: distance
      // from the middle of the body, rad: distance from the axle line, x0: the face of the body.
      function axle(a, rad, x0) {
        var am = x0 - 3.2, lim = a < am ? 4.7 - (am - a) : Math.max(2.7, 4.7 - (a - am));
        return Math.max((rad - lim) * 0.7071, am - 3.7 - a);
      }

      // Builds the dragon as it is shown. draft: a coarse one for the wardrobe pictures and for while a slider is held.
      function buildDragon(p, draft) {
        var L = layout(p), g = L.g, R = new Rig(draft ? 1.5 : 0.8), S = new Rig(draft ? 1.3 : 0.7), F = new Rig(draft ? 1 : 0.55), fine = draft ? 1.1 : 0.6, i, hk = L.hk, ck = L.ck;
        function paint(k) { return COLORS[Math.round(p[k])][1]; }
        function col(slot, trim) { return itemColor(WARDROBE, p, slot, trim); }
        function skin(b, t) { var at = R.bones[b].at; return function (x, y, z) { return at(x, y, z) - t; }; }
        var base = [p.size, p.gap, p.headSize, p.chub, draft ? 1 : 0].join(','), wingKind = Math.round(p.wings), hot = paint('horn'), claws = p.claws >= 1;
        function key() { R.key = [base].concat(Array.prototype.slice.call(arguments).map(function (k) { return p[k]; })).join(','); }

        // ---- body: chest with the neck, and the rump, joined by a ball joint on the bed ----
        var bw = 20 * ck + 4;
        var chestF = any([ell([0, 18.5, 2.5], [18 * ck, 20.5, 15.5]), cap([0, 30, 1.5], [0, CHIN - 1, HZ - 0.5], 13 * ck, 10.4)], 7), rumpF = any([ell([0, 15, -21], [17 * ck, 18, 14.5]), ell([0, 13, -29], [12.5 * ck, 14, 9])], 4);
        function vee(side) { return function (x, y, z) { var w = y - 3.4; return (g / 2 + 0.045 * Math.sqrt(x * x + w * w) - side * (z - L.seam)) * 0.99; }; }
        function soft(f, cut, k) { return function (x, y, z) { return smax(f(x, y, z), cut(x, y, z) + 0.2, k); }; }
        function recess(s, x0, c, r) { // room for a leg beside the body, its rim sloping out at 45 degrees
          return function (x, y, z) { return (s * x - x0 - Math.max(0, Math.hypot(y - c[0], z - c[1]) - r)) * 0.7071; };
        }
        function bore(s, x0, c) { return function (x, y, z) { return g + 0.12 - axle(s * x, Math.hypot(y - c[0], z - c[1]), x0); }; }
        function top(x, y) { return y - CHIN + 1; }
        function well(x, y, z) { return -Math.max(CHIN - 10 - y, Math.hypot(x, z - L.jNeck.c[2]) - 5.2); }
        var wingCuts = wingKind ? L.wingFrames.map(function (w) { return [wingSocket(w), 0.3]; }) : [];
        var end = L.end - g / 2, tailCut = around(socket(L.joint0, L.links[0].r, g, true), Math.PI, L.r0), chestCuts = [[vee(1), -0.2], [top, 0.1], [well, 0.3]], rumpCuts = [[vee(-1), -0.2], [L.jWaist.cut, 0.3], [tailCut, 0.3], [function (x, y, z) { return -z - end; }, 0]];
        [-1, 1].forEach(function (s) {
          chestCuts.push([recess(s, L.side[0], SHOULDER, 10.6), 0.2], [bore(s, L.side[0], SHOULDER), 0.3]);
          rumpCuts.push([recess(s, L.side[1], HIP, 13), 0.2], [bore(s, L.side[1], HIP), 0.3]);
        });
        R.bone('chest', 0, chestCuts.concat(wingCuts)); R.bone('rump', 0, rumpCuts);
        key('tailSize'); R.key += '|' + (wingKind ? 1 : 0);
        R.add('chest', 'chest', soft(chestF, vee(1), 2.5), paint('skin'), { box: [[-bw, 0, L.seam - 13], [bw, CHIN + 13, 22]], add: any([L.jNeck.post(CHIN - 10, 3.7), L.jWaist.peg(9)]) });
        R.add('rump', 'rump', soft(rumpF, vee(-1), 2.5), paint('skin'), { box: [[-bw, 0, -L.end - 1], [bw, 36, L.seam + 1]] });

        // ---- legs: each turns on an axle in the body ----
        var fk = p.pawSize / 100;
        [['legFL', -1, 0], ['legFR', 1, 0], ['legHL', -1, 1], ['legHR', 1, 1]].forEach(function (q) {
          var id = q[0], s = q[1], hind = q[2], x0 = L.side[hind], c = hind ? HIP : SHOULDER, X = x0 + (hind ? 6.6 : 6.4), px = X + (hind ? 1.5 : 2.6), pz = hind ? -13 : 11.5, limb, toes = [], nails = [];
          if (hind) limb = any([ell([X - 0.6, c[0] + 0.6, c[1]], [7, 13, 12]), cap([X + 1, 8, c[1] + 3], [px, 4, pz - 3], 5.6, 4.6 * fk)], 3);
          else limb = any([ell([X - 0.6, c[0], c[1]], [6.6, 10.4, 9]), path([[X, c[0] - 5, c[1] + 1, 6.4], [X + 1.6, 9, 8, 5], [px, 5, pz - 2, 4.8 * fk]])], 3);
          [-1, 0, 1].forEach(function (t) {
            var a = t * 0.42 + 0.12, d = 6.4 * fk, tx = px + d * Math.sin(a) + t * 1.6 * fk, tz = pz + d * Math.cos(a) - Math.abs(t) * 0.6;
            toes.push(cap([px + t * 2.4 * fk, 3.4 * fk, pz], [tx, 2.5 * fk, tz], 3 * fk, 2.5 * fk));
            nails.push(cap([tx, 2.1 * fk, tz + 1], [tx + 2.7 * fk * Math.sin(a), 1.2 * fk, tz + 1 + 3.5 * fk * Math.cos(a)], 1.9 * fk, 0.7));
          });
          var leg = any([limb, any([ell([px, 3.2, pz - 1], [5.6 * fk, 4.4 * fk, 6 * fk])].concat(toes), 1)], 2), f = function (x, y, z) { return leg(s * x, y, z); };
          var box = { box: [[Math.min(s * (x0 - 1), s * (X + 14)), 0, hind ? -37 : -8], [Math.max(s * (x0 - 1), s * (X + 14)), hind ? 30 : 34, hind ? 4 : 28]], cell: draft ? 1.2 : 0.65 }, body = hind ? 'rump' : 'chest';
          R.bone(id, 0, [[function (x) { return x0 + g - s * x; }, 0]]);
          key('pawSize');
          R.add(id, id, f, paint('skin'), Object.assign({ avoid: [['chest', g + 0.2], ['rump', g + 0.2]].concat(hind ? [[id.replace('H', 'F'), 1]] : []), add: function (x, y, z) { return Math.max(axle(s * x, Math.hypot(y - c[0], z - c[1]), x0), s * x - x0 - 3); } }, box));
          var boots = Math.round(p.paws) === 2;
          if (claws && !boots) R.add(id, id + 'claws', function (x, y, z) { return any(nails)(s * x, y, z); }, hot, Object.assign({}, box, { cell: fine }));
          if (p.scales >= 1) R.add(id, id + 'scales', any([[0, 0], [2.7, 1.2], [-2.6, 1.4], [0.2, 3], [1.6, -2.4], [-1.5, -2.3]].map(function (o) { // a little cluster of raised scales
            var y = c[0] + 3 + o[1], z = c[1] + o[0], a = 40, at = R.bones[id].at, v;
            while (a > 0 && (v = at(s * a, y, z)) > 0.02) a -= Math.max(v * 0.6, 0.03);
            return ell([s * a, y, z], [0.75, 1.35, 1.35]);
          })), paint('scale'), Object.assign({}, box, { cell: fine, reach: 1.4 }));
          pawWear(p, R, id, s, { px: px, pz: pz, hind: hind, fk: fk, box: box, col: col, fine: fine });
        });

        // ---- head ----
        var hatOn = Math.round(p.hat), hides = hatOn && [8, 9].indexOf(hatOn) < 0, W = 21 * hk + 3, chk = p.cheeks / 100, snout = Math.round(p.snout);
        var sn = [[[10.8, 7.6, 10], 16], [[9.6, 7, 12.5], 19.5], [[8, 6.6, 7], 15]][snout], ey = CHIN + 18 * hk, ex = 11 * hk * p.eyeGap / 100, es = p.eyeSize / 100 * 1.18 * hk;
        var headF = any([ell([0, CHIN + 19 * hk, HZ - 1], [18.6 * hk, 15.2 * hk, 16 * hk]), ell([0, CHIN + 9.6 * hk, HZ + 1.6], [(17.6 + 3 * chk) * hk, 12 * hk, 14.5 * hk]), ell([0, CHIN + 7.6 * hk, HZ + sn[1] * hk * 0.86], [sn[0][0] * hk, sn[0][1] * hk, sn[0][2] * hk])], 6);
        var brows = [-1, 1].map(function (s) { return ell([s * ex * 0.94, ey + 8 * es, HZ + 9.4 * hk], [6.4 * hk, 3.4 * hk, 4.2 * hk]); });
        headF = any([headF].concat(brows), 5);
        R.bone('head', CHIN, [[L.jNeck.cut, 0.3]]);
        key('cheeks', 'snout');
        R.add('head', 'head', headF, paint('skin'), { box: [[-W, CHIN, HZ - 21 * hk], [W, L.top + 4, HZ + 32 * hk]] });
        dragonFace(p, R, L, { near: near, ex: ex, ey: ey, es: es, sn: sn, hot: hot, paint: paint, key: key, hides: hides, fine: fine, draft: draft });
        function near(y0, y1, x) { return { box: [[-(x || W), y0, 0], [x || W, y1, 46]], cell: draft ? 0.8 : 0.45, reach: 1.2 }; }

        // ---- belly and pattern: thin raised layers ----
        key('belly', 'tailSize');
        var belly = Math.round(p.belly), cAt = R.bones.chest.at, bb = { box: [[-bw, 0, 0], [bw, CHIN, 26]], cell: draft ? 1 : 0.6, reach: 1.3 };
        var bellyIn = function (x, y, z) { return Math.max(Math.abs(x) - (6.4 + 3.2 * clamp((46 - y) / 22, 0, 1)) * ck, 3 - z, y - CHIN + 1.2); };
        if (belly === 1) R.add('chest', 'belly', function (x, y, z) { // broad plates pointing down, each one lapping over the next
          var d = bellyIn(x, y, z); if (d > 3) return d;
          var u = ((y - 0.34 * Math.sqrt(x * x + 2)) / 7.4 + 0.1) % 1; u = (u + 1) % 1; d -= 1.3 * Math.sin(u * Math.PI) - 0.5;
          return smax(cAt(x, y, z) - 0.5 - 1.1 * Math.sqrt(clamp(Math.min(u * 5, (1 - u) * 2.2), 0, 1)), d, 1);
        }, paint('tummy'), bb);
        else if (belly === 2) R.add('chest', 'belly', function (x, y, z) { return smax(cAt(x, y, z) - 0.9, bellyIn(x, y, z), 0.8); }, paint('tummy'), bb);
        else if (belly === 3) R.add('chest', 'belly', any([[-5, 12, 2.6], [4, 16, 3], [-3.4, 21, 3], [5.6, 24, 2.3], [-1, 28.5, 2.6], [4.4, 33, 2.2], [-4.4, 36, 2], [0.6, 40.5, 1.9]].map(function (q) { return R.onFront('chest', ell([0, 0, 0], [q[2], q[2], 0.9]), q[0] * ck, q[1], 0); })), paint('tummy'), bb);

        // ---- tail ----
        var last = L.links.length - 1, tipKind = Math.round(p.tailTip), sp = Math.round(p.spikes), sk = p.spikeSize / 100, pat = Math.round(p.pattern);
        function open(a, b) { return a.h * 0.9 < 0.7 * b.r + 1.36 * (b.r + g) + 1.3; } // too low to roof over the next ball: its socket gets a slot on top
        L.links.forEach(function (a, i) {
          var b = L.links[i + 1], id = 'link' + i, tip = i === last, J = linkJoint(a, b, g, i > 0 && open(L.links[i - 1], a)), len = a.to - a.from;
          if (b && !open(a, b)) J.cuts[1] = [socket(hitch(a.next + b.r + 0.9, b.r, g, 0), b.r, g, true), 0];
          var shape = function (x, y, z) {
            var u = clamp((z - a.from) / len, 0, 1), e = tip ? Math.sqrt(Math.max(1 - Math.pow(clamp((u - 0.2) / 0.8, 0, 1), 2), 0.02)) : 1 - 0.07 * u, s = (0.8 + 0.2 * Math.sin(clamp(u / 0.4, 0, 1) * Math.PI / 2)) * e, w = a.w * s, h = a.h * (tip ? 0.35 + 0.65 * s : s) * 0.56;
            return (Math.hypot(x / w, (y - h * 0.78) / h) - 1) * Math.min(w, h) * 0.9;
          };
          var f = function (x, y, z) { return smax(smax(shape(x, y, z), J.front(x, y, z) + 0.1, 1.4), z - a.to + g / 2 + 0.1, tip ? 0.3 : 1.4); }, bx = { box: [[-a.w - 8, 0, -a.r - 2], [a.w + 8, a.h + 12, a.to + 18]] };
          S.key = [base, p.links, p.tailSize].join(',');
          if (tip) L.tipFront = J.front;
          S.bone(id, 0, J.cuts);
          S.add(id, id, f, paint('skin'), Object.assign({ add: J.hook }, bx, { box: [[-a.w - 3, 0, -a.r - 2], [a.w + 3, a.h + 3, a.to + 3]] }));
          var at = S.bones[id].at, mid = lerp(a.from, a.to, tip ? 0.3 : 0.58), hy = topAt(mid);
          function topAt(z) { var y = a.h + 1; while (y > 0 && at(0, y, z) > 0) y -= 0.1; return y; }
          S.key += '|' + [sp, sk, p.pattern].join(',');
          var k = sk * lerp(1, 0.62, i / Math.max(last, 1));
          if (sp) S.add(id, 'spike' + (i + 1), tip ? any([spike(sp, [0, hy - 0.6, mid], k, sp === 5 ? 3.4 : 0), spike(sp, [0, topAt(mid + 6.6) - 0.6, mid + 6.6], k * 0.8, sp === 5 ? 3 : 0)]) : spike(sp, [0, hy - 0.6, mid], k, sp === 5 ? len / 2 - 0.4 : 0), hot, Object.assign({}, bx, { cell: fine }));
          if (pat) S.add(id, 'marks' + (i + 1), function (x, y, z) {
            var m = pat === 1 ? Math.abs(z - mid) - 1.5 - 0.08 * (y - a.h * 0.5) : Math.min(Math.hypot(Math.abs(x) - a.w * 0.75, y - a.h * 0.55, z - mid) - 2.6 * lerp(1, 0.7, i / last), 9);
            return Math.max(at(x, y, z) - 0.45, m, a.h * 0.28 - y);
          }, paint('scale'), Object.assign({}, bx, { cell: fine, reach: 1.4, under: 0.1 }));
          if (tip && tipKind) {
            var o2 = [function () {}, poly2([[-2.6, -5], [2.6, -5], [2.6, 0], [9, 0.6], [6, 7], [0, 15], [-6, 7], [-9, 0.6], [-2.6, 0]]), null, star2(5, 11, 5.6), null, null][tipKind], tz = a.to - 2.5, tk = p.tailSize / 100, tf;
            if (tipKind === 2) { var hrt = heart2(8.4); tf = put(pillow(hrt, 1.2, 1.8), [0, 3, tz + 6.5], 0, tk, -90); }
            else if (tipKind === 4) tf = any([path([[0, 3, tz - 2, 4], [0, 4.6, tz + 4, 5], [1.5, 6.4, tz + 9, 3.2], [-0.6, 8.6, tz + 14, 1]]), path([[3, 3, tz + 2, 3.4], [6.4, 4.4, tz + 7, 2.2], [7.4, 6, tz + 11, 0.8]]), path([[-3, 3, tz + 2, 3.4], [-6, 4.4, tz + 5.6, 2.2], [-7.6, 6, tz + 9, 0.8]])], 1.5);
            else if (tipKind === 5) tf = any([ell([0, 6, tz + 5], [7.6, 6.4, 7.6])].concat([[1, 0.35, 0], [-1, 0.35, 0], [0, 1, 0.2], [0.6, 0.4, 0.8], [-0.6, 0.4, 0.8]].map(function (d) { return cap([d[0] * 5, 6 + d[1] * 4.6, tz + 5 + d[2] * 5], [d[0] * 9.4, 6 + d[1] * 9.6, tz + 5 + d[2] * 9.6], 2.4, 0.8); })));
            else tf = put(pillow(o2, 1.2, 1.8), [0, 3, tz + (tipKind === 3 ? 6 : 2)], 0, tk, -90);
            S.key += '|' + tipKind;
            S.add(id, 'tailTip', tf, paint('wing'), Object.assign({}, bx, { box: [[-13 * tk, 0, a.from], [13 * tk, 20, a.to + 20]], cell: fine }));
          }
          tailWear(p, S, id, i, a, last, { col: col, fine: fine, mid: mid, top: hy });
        });
        S.entries.forEach(function (e) { R.entries.push({ bone: e.bone, name: e.name, tris: placeRing(e.tris, L.chain[+e.bone.slice(4)]), color: e.color }); });

        // ---- spikes and marks on the body ----
        function onTop(b, z) { var y = 44; while (y > 0 && R.bones[b].at(0, y, z) > 0) y -= 0.1; return y; }
        key('spikes', 'spikeSize', 'tailSize', 'saddle');
        if (sp && !p.saddle) [['chest', -5.6, 1], ['rump', -14.5, 2], ['rump', -24.5, 3]].forEach(function (q) { R.add(q[0], 'back' + q[2], spike(sp, [0, onTop(q[0], q[1]) - 0.8, q[1]], 1.15 * sk, sp === 5 ? 4.2 : 0), hot, { box: [[-8, 10, q[1] - 9], [8, 56, q[1] + 9]], cell: fine, avoid: [['head', 1.2]] }); });
        key('pattern', 'tailSize');
        if (pat) [['chest', [-1.6]], ['rump', [-14, -20.5, -27]]].forEach(function (q) {
          var at = R.bones[q[0]].at;
          R.add(q[0], q[0] + 'Marks', function (x, y, z) {
            var m = 9; q[1].forEach(function (z0, n) { m = Math.min(m, pat === 1 ? Math.abs(z - z0) - 1.6 - 0.07 * (y - 26) : Math.hypot(Math.abs(x) - 8.6 + (n % 2) * 3, z - z0) - 2.6); });
            return Math.max(at(x, y, z) - 0.45, m, 24 - y, Math.abs(x) < 2 && pat === 2 ? 2 - Math.abs(x) : -9);
          }, paint('scale'), { box: [[-bw, 16, -L.end], [bw, 44, 6]], cell: fine, reach: 1.4 });
        });

        // ---- wings ----
        if (wingKind) dragonWings(p, F, L, wingKind, { paint: paint, hot: hot, base: base });
        F.entries.forEach(function (e) {
          var w = L.wingFrames[/L$/.test(e.bone) ? 0 : 1], t = new Float32Array(e.tris.length);
          for (var i = 0; i < t.length; i += 3) for (var c = 0; c < 3; c++) t[i + c] = w.c[c] + (/L$/.test(e.bone) ? -1 : 1) * e.tris[i] * w.U[c] - e.tris[i + 2] * w.V[c] + (e.tris[i + 1] - WING_H) * w.N[c];
          R.entries.push({ bone: e.bone, name: e.name, tris: t, color: e.color });
        });

        // ---- wardrobe ----
        var o = { col: col, skin: skin, fine: fine, draft: draft, key: key, onTop: onTop };
        L.eye = [ex, ey]; L.temple = 17.6 * hk;
        wearHead(p, R, L, o);
        key('neck', 'belly', 'saddle');
        wearNeck(p, R, { bone: 'chest', y: CHIN - 7, z: 3, lift: belly ? 0.8 : 0, box: { box: [[-24, 14, -20], [24, CHIN + 1, 30]], cell: fine + 0.1, reach: 0.9, avoid: [['head', g + 1], ['legFL', g + 0.6], ['legFR', g + 0.6]] } }, o);
        key('saddle', 'tailSize');
        backWear(p, R, L, o);
        if (p.hold) {
          var a = L.links[last], tEnd = L.chain[last], reachOut = lerp(a.from, a.to, 0.55);
          key('hold', 'holdSize', 'curl', 'links', 'tailSize', 'tailTip');
          R.bone('link' + last, 0, [[function (x, y, z) { // keeps clear of the link before
            var c = Math.cos(tEnd.turn), s = Math.sin(tEnd.turn); x -= tEnd.x; z -= tEnd.z;
            return Math.min(L.tipFront(x * c - z * s, y, x * s + z * c), (last ? L.links[last - 1].h : 0) + 3 - y);
          }, 0]]);
          carry(p, R, { bone: 'link' + last, bed: 0, x: tEnd.x + reachOut * Math.sin(tEnd.turn), z: tEnd.z + reachOut * Math.cos(tEnd.turn), lean: 0, grip: 5, avoid: [] }, o);
        }
        return { rig: R, L: L };
      }

      // One spike of the back, standing at point o. half: half length of a sail piece.
      function spike(kind, o, k, half) {
        if (kind === 1) return cap([o[0], o[1], o[2]], [o[0], o[1] + 5.6 * k, o[2] - 1 * k], 3.1 * k, 0.9 * k);
        if (kind === 2) return put(slab(poly2([[-4, -1], [4, -1], [5, 3], [0, 9], [-5, 3]]), 1.3, 0.7), o, 0, k, 0, 90);
        if (kind === 3) return ell([o[0], o[1] + 0.6 * k, o[2]], [3.2 * k, 3.4 * k, 3.6 * k]);
        if (kind === 4) return put(slab(heart2(4.6), 1.5, 0.8), [o[0], o[1] + 3.2 * k, o[2]], 0, k, 0, 90);
        return function (x, y, z) { // a sail: a thin wavy-topped fin
          var u = clamp((z - o[2]) / half, -1, 1);
          return Math.max(Math.abs(x - o[0]) - 1.1, Math.abs(z - o[2]) - half, y - o[1] - (5 + 2.4 * Math.cos(u * Math.PI / 2)) * k, o[1] - 2 - y) * 0.9;
        };
      }

      function dragonFace(p, R, L, o) {
        var hk = L.hk, key = o.key, near = o.near, ex = o.ex, ey = o.ey, es = o.es, hot = o.hot, skinC = o.paint('skin'), i;
        var horn = Math.round(p.horns), ear = Math.round(p.ears), crest = o.hides ? 0 : Math.round(p.crest), nk = p.hornSize / 100 * hk, ek = p.earSize / 100 * hk, Y = CHIN, big = { box: [[-46 * hk, CHIN, -26], [46 * hk, L.top + 34 * hk, 34]], cell: o.fine };
        function pair(f) { return function (x, y, z) { return f(Math.abs(x), y, z); }; }
        // ---- horns ----
        key('horns', 'hornSize', 'snout');
        var hx = 10.6 * hk, hy = Y + 30.5 * hk, ribs = function (pts, r0, r1, n) { // a horn along a curve, with n rings
          var q = [];
          for (var t = 0; t <= n * 2; t++) {
            var u = t / (n * 2), a = u * (pts.length - 1), j = Math.min(Math.floor(a), pts.length - 2), v = a - j;
            q.push([lerp(pts[j][0], pts[j + 1][0], v), lerp(pts[j][1], pts[j + 1][1], v), lerp(pts[j][2], pts[j + 1][2], v), lerp(r0, r1, u) * (t % 2 ? 0.86 : 1.08)]);
          }
          return path(q);
        };
        function hp(l) { return l.map(function (q) { return [hx + q[0] * nk, hy + q[1] * nk, q[2] * nk]; }); }
        var hf = null;
        if (horn === 1) hf = pair(ribs(hp([[0, 0, 0], [2.6, 5, -0.4], [3.6, 10, -1], [2.8, 15.4, -1.6]]), 4.2 * nk, 1 * nk, 3));
        else if (horn === 2) hf = pair(ribs(hp([[0, 0, -1], [3, 6, -4], [5.6, 12, -8.4], [6.4, 18, -12], [5, 24, -14]]), 4 * nk, 0.9 * nk, 6));
        else if (horn === 3) { var rm = []; for (i = 0; i <= 10; i++) { var t = i / 10 * 4.6 - 0.4, rr = 8.2 - i * 0.42; rm.push([4 + i * 0.75, 1 + rr * Math.cos(t) - 5, -4 - rr * Math.sin(t)]); } hf = pair(ribs(hp(rm), 4 * nk, 1.3 * nk, 9)); }
        else if (horn === 4) hf = pair(any([ell([hx, hy + 2 * nk, 0], [3.8 * nk, 5 * nk, 3.8 * nk])]));
        else if (horn === 5) { var uz = R.front('head', 0, Y + 28 * hk).p[2]; hf = ribs([[0, Y + 27 * hk, uz - 2], [0, Y + 27 * hk + 20 * nk, uz + 7 * nk]], 4 * nk, 0.8 * nk, 6); }
        else if (horn === 6) hf = pair(any([path(hp([[0, 0, 0], [3, 7, -1], [7, 13, -1], [8, 21, -1]]).map(function (q, n) { return q.concat([2.8, 2.4, 2, 1.1][n] * nk); })), path([[hx + 4 * nk, hy + 9 * nk, -nk, 2 * nk], [hx + 0.6 * nk, hy + 16 * nk, 0, 1.1 * nk]]), path([[hx + 7 * nk, hy + 13 * nk, -nk, 1.9 * nk], [hx + 13.4 * nk, hy + 20 * nk, -nk, 1 * nk]])], 0.6));
        else if (horn === 7) hf = pair(any([ribs(hp([[-3, 1.6, -3], [-2.4, 8, -5], [-1.6, 14, -6]]), 3.4 * nk, 0.9 * nk, 3), ribs(hp([[4.4, -3.6, -1], [8, 1.6, -2], [10, 7.6, -3]]), 3.2 * nk, 0.9 * nk, 3)]));
        if (hf) R.add('head', 'horns', hf, hot, big);
        // ---- ears ----
        key('ears', 'earSize', 'cheeks');
        function plate(outline, half, zz) { var f = slab(outline, half, 0.8); return pair(function (x, y, z) { return f((x - 15.6 * hk) / ek, (y - Y - 17 * hk) / ek, (z - zz + 0.12 * (x - 15 * hk)) / ek) * ek; }); }
        var ef = null, inner = null;
        if (ear === 1) { // a fin with two ribs and a scalloped edge
          var out = poly2([[-3, -4], [3, -5], [5.4, -1.6], [8.4, -1.4], [9.4, 2.4], [13, 4.4], [16, 13], [8, 11.4], [-3, 8]]);
          var fan = poly2([[0, -2], [3, -3.2], [5, -0.4], [7.6, 0], [8.6, 3.6], [11.6, 5.4], [13.4, 10.4], [7, 9.2], [0, 6]]);
          ef = plate(out, 1.7, -1); inner = plate(function (x, y) { return Math.max(fan(x, y), 0.6 - Math.abs(y - 0.55 * x - 0.6), 0.6 - Math.abs(y - 0.1 * x + 0.6)); }, 2.3, -1);
        } else if (ear === 2) { ef = plate(poly2([[-3, -3], [5, -2], [11, 7], [15, 19], [5, 14], [-3, 8]]), 1.9, -1); inner = plate(poly2([[0, 0], [4.4, 0.6], [9, 7.6], [11.6, 14], [5, 10.6], [0, 6]]), 2.4, -1); }
        else if (ear === 3) { ef = plate(ell2([4, 9], [7.4, 8]), 2.2, -1); inner = plate(ell2([4.4, 9.4], [4.6, 5]), 2.7, -1); }
        else if (ear === 4) { ef = pair(path([[14 * hk, Y + 27 * hk, 0, 4 * ek], [19 * hk + 3 * ek, Y + 25 * hk, 0, 4.2 * ek], [20 * hk + 5 * ek, Y + 17 * hk, 1, 4.6 * ek], [20 * hk + 4 * ek, Y + 9 * hk, 1.5, 3.4 * ek]])); }
        else if (ear === 5) { ef = pair(any([[0.35, 15], [0.8, 17], [1.25, 14]].map(function (q) { var a = q[0], x = 15 * hk, y = Y + 17 * hk; return path([[x, y, -1, 3 * ek], [x + q[1] * 0.6 * Math.cos(a) * ek, y + q[1] * 0.6 * Math.sin(a) * ek, -2, 3 * ek], [x + q[1] * Math.cos(a) * ek, y + q[1] * Math.sin(a) * ek, -3, 1 * ek]]); }), 0.8)); }
        if (ef) R.add('head', 'ears', ef, skinC, big);
        if (inner) R.add('head', 'earLining', inner, o.paint('wing'), big);
        // ---- crest, cheek spikes, brow scales ----
        key('crest', 'cheeks', 'spikeSize'); R.key += crest;
        var sk = p.spikeSize / 100 * hk, fz = R.front('head', 0, Y + 28 * hk).p[2], tl = null;
        if (crest === 1) tl = any([cap([0, Y + 27.6 * hk, fz - 1.6], [0, Y + 27.6 * hk + 7.6 * sk, fz + 1.8 * sk], 3.2 * sk, 0.9 * sk), cap([-3.4 * hk, L.top - 2, HZ + 3], [-4 * hk, L.top + 5.6 * sk, HZ + 3], 3.2 * sk, 0.9 * sk), cap([4 * hk, L.top - 2, HZ - 4], [4.6 * hk, L.top + 5 * sk, HZ - 5], 3 * sk, 0.9 * sk)]);
        else if (crest === 2) tl = function (x, y, z) { var a = Math.atan2(z - HZ + 1, y - Y - 17 * hk), r = Math.hypot(y - Y - 17 * hk, z - HZ + 1), w = 0.5 + 0.5 * Math.cos(a * 7); return Math.max(Math.abs(x) - 1.7 * sk - 0.4, r - 17 * hk - (3 + 4 * w) * sk, Math.abs(a) * 14 - 17, 10 - r) * 0.8; };
        else if (crest === 3) tl = any([[-1, 5, 0.3], [0, 9, 0], [1, 6, -0.3], [0.4, 6, 0.8], [-0.5, 6.4, -0.8]].map(function (q) { return path([[q[0] * 2, L.top - 2, HZ - 1 + q[2] * 3, 3 * sk], [q[0] * 4.4 * sk, L.top + q[1] * 0.6 * sk, HZ - 1 + q[2] * 6 * sk, 2.6 * sk], [q[0] * 6.4 * sk, L.top + q[1] * sk, HZ - 1 + q[2] * 8 * sk, 1.1 * sk]]); }), 1);
        else if (crest === 4) tl = any([-1, 0, 1].map(function (s) { return put(slab(heart2(4.4 - Math.abs(s) * 0.8), 1.6, 0.9), [s * 6.6 * hk, L.top + (2.6 - Math.abs(s) * 2.4), HZ + 1], -s * 18, sk); }));
        if (tl) R.add('head', 'crest', tl, hot, big);
        if (p.cheekSpikes >= 1) R.add('head', 'cheekSpikes', pair(any([[8, 0, 1], [14.6, -0.6, 0.9]].map(function (q) {
          var x = 40; while (x > 0 && R.bones.head.at(x, Y + q[0] * hk, HZ - 4) > 0) x -= 0.1;
          return cap([x - 1.4, Y + q[0] * hk, HZ - 4], [x + 4.6 * sk, Y + q[0] * hk + 3 * sk, HZ - 5], 2.8 * q[2] * sk, 0.8 * sk);
        }))), hot, big);
        if (p.scales >= 1) R.add('head', 'browScales', any([[0, 24.4], [2.6, 23.4], [-2.6, 23.6], [1.2, 21.4], [-1.4, 21.2], [4.2, 21.8]].map(function (q) { return R.onFront('head', ell([0, 0, 0], [1.4 * hk, 1.1 * hk, 0.7]), q[0] * hk, Y + q[1] * hk, 0); })), o.paint('scale'), near(Y + 18 * hk, Y + 28 * hk, 8 * hk));
        // ---- eyes ----
        key('eyes', 'eyeSize', 'eyeGap', 'snout', 'cheeks');
        var st = Math.round(p.eyes), eyes = eyeShapes(R, st, ex, ey, es), eb = near(ey - 10 * es, ey + 10 * es, ex + 9 * es);
        var whites = [-1, 1].filter(function (s) { return st === 0 || (st === 3 && s < 0); }).map(function (s) { return R.onFront('head', ell([0.7 * s * es, -0.4 * es, 0], [4.5 * es, 5 * es, 1]), s * ex, ey, 0); });
        if (whites.length) R.add('head', 'eyeWhites', any(whites), o.paint('iris'), eb);
        R.add('head', 'eyes', any(eyes.ink), '#24222c', eb);
        if (eyes.shine.length) R.add('head', 'shine', any(eyes.shine), '#ffffff', eb);
        // ---- nose and mouth ----
        key('mouth', 'snout', 'cheeks');
        var ny = Y + 10.6 * hk, nx = [3.7, 3.2, 2.6][Math.round(p.snout)] * hk, my = Y + 5 * hk, mouth = Math.round(p.mouth), mw = [7.6, 6.8, 5.4][Math.round(p.snout)] * hk, arc = [];
        R.add('head', 'nostrils', any([-1, 1].map(function (s) { return R.onFront('head', ell([0, 0, 0], [1.25 * hk, 0.9 * hk, 0.7]), s * nx, ny, -s * 25); })), hot, near(ny - 4, ny + 4, 9 * hk));
        for (i = -6; i <= 6; i++) { var mx = i / 6 * mw, yy = my + 0.042 * mx * mx / hk; arc.push([mx, yy, R.front('head', mx, yy).p[2], 0.5 + 0.12 * Math.abs(i) / 6]); }
        if (mouth) R.add('head', 'mouth', path(arc), mix(skinC, '#3a1c14', 0.62), near(Y, my + 9 * hk, 12 * hk));
        if (mouth === 2) R.add('head', 'fangs', any([-1, 1].map(function (s) { var x = s * mw * 0.56, y = my + 0.042 * x * x / hk - 0.6 * hk, f = R.front('head', x, y - 0.8 * hk).p[2]; return cap([x, y, f], [x, y - 1.9 * hk, f + 0.3], 1.15 * hk, 0.55 * hk); })), '#ffffff', near(Y, my + 5 * hk, 9 * hk));
        if (mouth === 3) R.add('head', 'tongue', R.onFront('head', ell([0, 0, 0], [2.3 * hk, 2.6 * hk, 1.2]), 0.6, my - 1.6 * hk, 0), '#f2668b', near(Y, my + 4 * hk, 6 * hk));
        if (mouth === 4) R.add('head', 'tongue', R.onFront('head', function (x, y, z) { return Math.max(ell([0, 0.6 * hk, 0], [mw * 0.55, 3.8 * hk, 1])(x, y, z), y - 0.4 * hk); }, 0, my, 0), '#d94f6b', near(Y, my + 4 * hk, 10 * hk));
        if (p.blush >= 1) R.add('head', 'blush', any([-1, 1].map(function (s) { return R.onFront('head', ell([0, 0, 0], [2.9 * hk, 1.9 * hk, 0.8]), s * 14.4 * hk, Y + 9.4 * hk, 0); })), '#ff8f9f', near(Y + 4 * hk, Y + 15 * hk));
      }

      // ---- wings: flat on the bed in their own frame (x out along the wing, -z up it, y the thickness) ----
      var WING_R = 3.6, WING_H = WING_R * 0.91 - 0.1, OUT = [0.9, 0.436]; // joint ball radius, its height over the bed, and which way the wing leaves the body
      function wingJoint() { return snap([0, 0, 0], WING_R, 2.3, 7, 0.3); }
      function wingSocket(w) { // the socket in the chest, opening outward along the wing's arm (positive inside)
        var J = wingJoint(), e = [0, 1, 2].map(function (c) { return w.U[c] * OUT[0] + w.V[c] * OUT[1]; });
        return function (x, y, z) {
          x -= w.c[0]; y -= w.c[1]; z -= w.c[2];
          var a = x * e[0] + y * e[1] + z * e[2];
          return J.cut(Math.sqrt(Math.max(x * x + y * y + z * z - a * a, 0)), -a, 0);
        };
      }
      function dragonWings(p, F, L, kind, o) {
        var g = L.g, k = p.wingSize / 100 * 1.22, J = wingJoint(), T = 4.2, skinC = o.paint('skin'), webC = o.paint('wing');
        var post = J.post(-13, 2.8), foot = less(function (x, y, z) { return Math.max(Math.abs(x) - 1.9, z, -13 - y, y - 1); }, function (x, y) { return Math.max(Math.abs(x) - 0.5, -7 - y); });
        [-1, 1].forEach(function (s) {
          var side = s < 0 ? 'L' : 'R', arm = 'wing' + side, fan = 'fan' + side, hook = function (x, y, z) { // the click-in ball and its stem, lying flat
            var u = s * x, v = -z, a = u * OUT[0] + v * OUT[1], b = v * OUT[0] - u * OUT[1];
            return Math.min(post(b, -a, y - WING_H), foot(b, -a, y - WING_H));
          };
          function flat(shape) { return function (x, y, z) { return shape(s * x / k, y, -z / k) * Math.min(k, 1); }; } // shape(u, y, v)
          function bar(pts, h) { var q = path(pts.map(function (a) { return [a[0], h === undefined ? T / 2 : h, a[1], a[2]]; })); return function (u, y, v) { return Math.max(q(u, y, v), y - T); }; }
          function sheet(poly, h) { var f = poly2(poly); return function (u, y, v) { return Math.max(f(u, v), y - h); }; }
          function bx(u0, u1, v0, v1) { return { box: [[Math.min(s * u0 * k, s * u1 * k), 0, -v1 * k], [Math.max(s * u0 * k, s * u1 * k), T + 5, -v0 * k]] }; }
          F.key = [o.base, p.wingSize, kind].join(',');
          if (kind === 1) {
            // The outer wing turns on a disc at the wrist whose rim bulges in the middle, held by a ring that reaches most of the way round.
            var wr = [15.5, 16.5], rim = function (y) { return 4.6 - 0.72 * Math.abs(y - T / 2); }, dir = [-0.62, -0.78];
            var hub = function (x, y, z) { var u = s * x - wr[0] * k, v = -z - wr[1] * k; return Math.hypot(u, v) - rim(y); };
            var mouth = function (x, y, z) { var u = s * x - wr[0] * k, v = -z - wr[1] * k, a = u * dir[0] + v * dir[1], b = Math.abs(u * dir[1] - v * dir[0]); return a < 0 ? -9 : 2.6 + g + 0.42 * a - b; }; // where the arm comes in
            F.bone(fan, 0, [[function (x, y, z) { return (g - hub(x, y, z)) * 0.8; }, 0.1], [mouth, 0.1]]);
            var tips = [[44, 2], [33, -5], [21, -8]], bones = tips.map(function (q, n) { return bar([[wr[0], wr[1], 2.3], [lerp(wr[0], q[0], 0.55) + (n ? 1.4 : 3), lerp(wr[1], q[1], 0.55) + (n ? 0.6 : 4.2), 2.1], [q[0], q[1], 1.1]]); });
            var knuckle = function (x, y, z) { return Math.max(Math.hypot(s * x - wr[0] * k, -z - wr[1] * k) - 7.6, y - T); };
            F.add(fan, fan, any([flat(any(bones, 1)), knuckle], 1), skinC, bx(4, 48, -12, 27));
            var web = sheet([[16, 17], [27, 14.6], [34, 11], [44, 2], [38, 0.4], [33, -5], [27, -2.6], [21, -8], [18.6, 2], [16, 10]], 1.7);
            F.add(fan, fan + 'Web', flat(web), webC, bx(4, 48, -12, 27));
            F.add(fan, 'wingClaw' + side, flat(any([path([[wr[0] - 1, T / 2 - 0.2, wr[1] + 6, 2.2], [wr[0] - 1.6, T / 2 - 0.4, wr[1] + 9.6, 1.8], [wr[0] + 0.4, T / 2 - 0.8, wr[1] + 13.4, 0.8]])])), o.hot, bx(4, 30, 10, 34));
            var at = F.bones[fan].at;
            F.bone(arm, 0, []);
            var armF = flat(any([bar([[4, 2, 2.6], [9, 4.6, 3], [12, 9.6, 2.7], [wr[0], wr[1], 2.4]])], 0.8)), inWeb = flat(sheet([[6, 3], [11, 9], [15, 10], [17, 1], [15.4, -4.6], [10, -1.6]], 1.7));
            F.add(arm, arm, function (x, y, z) { return Math.max(armF(x, y, z), g - at(x, y, z)); }, skinC, Object.assign(bx(-8, 22, -10, 24), { add: any([hook, function (x, y, z) { return Math.max(hub(x, y, z), y - T); }]) }));
            F.add(arm, arm + 'Web', function (x, y, z) { return Math.max(inWeb(x, y, z), g - at(x, y, z)); }, webC, bx(-8, 22, -10, 24));
            F.add(arm, 'rivet' + side, function (x, y, z) { var r = Math.hypot(s * x - wr[0] * k, -z - wr[1] * k); return Math.max(Math.hypot(r, (y - T) * 1.6) - 2.5, T - 1 - y); }, o.paint('gem'), bx(8, 24, 8, 26));
          } else {
            F.bone(arm, 0, []);
            var whole, lining, dots = null;
            if (kind === 2) { // butterfly
              var lobes = any([ell2([18, 15], [14.5, 13]), ell2([15, -5], [10, 9.5]), rod2([2, 1], [12, 5], 3, 5)], 2), tail2 = rod2([18, -12], [22, -19], 3, 1.4);
              whole = function (u, y, v) { return Math.max(Math.min(lobes(u, v), tail2(u, v)), y - 3.4); };
              lining = function (u, y, v) { return Math.max(Math.min(ell2([18.6, 15.6], [10.6, 9.4])(u, v), ell2([15.6, -5], [6.6, 6.2])(u, v)), y - 4.2, 1.2 - y); };
              dots = function (u, y, v) { return Math.max(Math.min(Math.hypot(u - 25, v - 19) - 2.6, Math.hypot(u - 18.6, v - 21.4) - 2, Math.hypot(u - 26, v - 12.4) - 1.8, Math.hypot(u - 16, v + 6) - 2.4), y - 5, 2.4 - y); };
            } else if (kind === 3) { // four long feathers under a cover
              var fe = [[40, 14], [37, 5], [30, -3], [21, -8]].map(function (q, n) { return bar([[8, 8 - n, 3.4], [lerp(8, q[0], 0.6), lerp(8, q[1], 0.6) + 2.4, 4.2 - n * 0.2], [q[0], q[1], 2.2]], 0.6 + 0.25 * (3 - n)); });
              whole = function (u, y, v) { return Math.max(any(fe)(u, y, v), y - 3.6); };
              lining = any([[24, 12.6, 5.4], [18, 6.4, 5.4], [12, 12, 6.4], [10, 4, 5.6]].map(function (q) { return function (u, y, v) { return ell([q[0], 1.6, q[1]], [q[2], 3.6, q[2] * 0.9])(u, y, v); }; }), 0.5);
            } else { // baby stubs: a small bat wing without a joint
              whole = any([bar([[3, 1, 2.6], [8, 8, 2.8], [11, 13, 2.2]]), bar([[11, 13, 2.2], [18, 12, 1.9], [24, 5, 1.1]]), bar([[11, 13, 2], [15, 6, 1.7], [16, -1, 1.1]])], 0.8);
              lining = sheet([[5, 3], [10, 12], [18, 11], [24, 5], [19.6, 4], [16, -1], [12, 1]], 1.7);
            }
            F.add(arm, arm, flat(whole), skinC, Object.assign(bx(-8, 48, -24, 32), { add: hook }));
            F.add(arm, arm + 'Web', flat(lining), webC, bx(-2, 48, -24, 32));
            if (dots) F.add(arm, 'rivet' + side, flat(dots), o.paint('gem'), bx(-2, 48, -24, 32));
          }
        });
      }

      // ---- wardrobe that only a dragon wears ----
      function pawWear(p, R, id, s, o) {
        var it = Math.round(p.paws), at = R.bones[id].at, c1 = o.col('paws'), c2 = o.col('paws', 1), top = o.hind ? 8.4 : 11.5, nm = 'paw' + id.slice(3);
        if (!it) return;
        R.key += '|' + it;
        var bx = Object.assign({}, o.box, { cell: o.fine, avoid: [['chest', 1], ['rump', 1]].concat(o.hind ? [[id.replace('H', 'F'), 2.6]] : []) });
        function shell(t, y0, y1) { return function (x, y, z) { return smax(at(x, y, z) - t, Math.max(y0 - y, y - y1, o.hind ? o.pz - 10 - z : -9), 0.8); }; }
        if (it === 1) {
          R.add(id, nm, shell(0.7, -1, top), c1, bx);
          R.add(id, nm + 'Trim', function (x, y, z) { return Math.max(shell(1.05, -1, top)(x, y, z), Math.abs(((y + 0.3) / 4 % 1 + 1) % 1 - 0.5) * 4 - 0.95); }, c2, bx);
        } else if (it === 2) {
          var boot = any([ell([o.px, 2.6, o.pz + 2.4], [8 * o.fk, 6.4 * o.fk, 10 * o.fk])]);
          R.add(id, nm, any([function (x, y, z) { return Math.max(boot(s * x, y, z), -y); }, shell(1.4, -1, top)], 1.5), c1, bx);
          R.add(id, nm + 'Trim', any([shell(2, top - 2.4, top), function (x, y, z) { return Math.max(boot(s * x, y, z) - 0.8, y - 1.8); }]), c2, bx);
        } else {
          R.add(id, nm, shell(1.3, top - 3.4, top - 0.6), c1, bx);
          R.add(id, nm + 'Trim', both(shell(1.8, top - 2.6, top - 1.4), function (x, y, z) { return Math.abs(((x + z) / 3 % 1 + 1) % 1 - 0.5) * 3 - 0.8; }), c2, bx);
        }
      }
      function tailWear(p, S, id, i, a, last, o) {
        var it = Math.round(p.tailwear), at = S.bones[id].at, c1 = o.col('tailwear'), c2 = o.col('tailwear', 1), here = Math.max(last - 2, 0), nm = 'tailwear' + (i + 1), k = a.w / 7;
        if (!it) return;
        S.key += '|' + it + (i === here);
        var bx = { box: [[-a.w - 10, 0, a.from - 1], [a.w + 10, a.h + 16, a.to + 2]], cell: o.fine, under: 0.12 };
        function shell(t, z0, z1) { return function (x, y, z) { return smax(at(x, y, z) - t, Math.max(z0 - z, z - z1), 0.8); }; }
        if (it === 1 && i === here) {
          S.add(id, nm, any([shell(1, o.mid - 1.6, o.mid + 1.6), put(pillow(poly2([[0, 1.6], [6, 6], [8.6, 5], [9, 0], [8.6, -5], [6, -6], [0, -1.6], [-6, -6], [-8.6, -5], [-9, 0], [-8.6, 5], [-6, 6]]), 1, 1.8), [0, o.top + 3.4 * k, o.mid], 0, k)]), c1, bx);
          S.add(id, nm + 'Trim', ell([0, o.top + 3.4 * k, o.mid], [2.4 * k, 2.8 * k, 3.4 * k]), c2, bx);
        } else if (it === 2 && i > 0 && i < last) {
          S.add(id, nm + (i % 2 ? '' : 'Trim'), shell(1, o.mid - 1.2, o.mid + 1.2), i % 2 ? c1 : c2, bx);
        } else if (it === 3 && i >= last - 3 && i < last) {
          S.add(id, nm, shell(0.7, a.from - 1, a.to + 2), c1, bx);
          S.add(id, nm + 'Trim', shell(1.05, o.mid - 1.3, o.mid + 1.3), c2, Object.assign({}, bx, { under: 0.24 }));
        } else if (it === 4 && (i === here || i === here - 2)) {
          S.add(id, nm, shell(0.9, o.mid - 1.4, o.mid + 1.4), c1, bx);
          S.add(id, nm + 'Trim', any([-1, 1].map(function (s) { return ball([s * a.w * 0.8, a.h * 0.72, o.mid], 2.7 * k); })), c2, bx);
        }
      }
      function backWear(p, R, L, o) {
        var it = Math.round(p.saddle), c1 = o.col('saddle'), c2 = o.col('saddle', 1), ck = L.ck, g = L.g, legs = ['legFL', 'legFR', 'legHL', 'legHR'].map(function (b) { return [b, g + 0.5]; });
        if (!it) return;
        var bx = { box: [[-26 * ck, 6, -L.end - 4], [26 * ck, 60, 4]], cell: o.fine + 0.1, avoid: legs.concat([['head', 1.4]]) }, ty = o.onTop('rump', -17), rAt = o.skin('rump', 0);
        function cloth(b, t, f) { var at = o.skin(b, t); return function (x, y, z) { return smax(at(x, y, z), f(x, y, z), 0.8); }; }
        if (it === 1) {
          R.add('rump', 'saddle', any([cloth('rump', 1.6, function (x, y, z) { return Math.max(Math.abs(z + 18) - 7.4, 17 - y); }), function (x, y, z) { // the seat, dipped in the middle
            var q = (z + 18) / 9; return Math.max(ell([0, ty + 0.6, -18], [8.6, 6.4, 9.4])(x, y, z), y - ty - 1.6 - 3.6 * q * q, ty - 4 - y);
          }], 1), c1, bx);
          R.add('rump', 'saddleTrim', any([cloth('rump', 1.9, function (x, y, z) { return Math.max(Math.abs(Math.abs(z + 18) - 6.6) - 0.8, 17 - y); }), ball([0, ty + 6.6, -10.4], 2)]), c2, bx);
        } else if (it === 2) {
          R.add('rump', 'saddle', cloth('rump', 1.1, function (x, y, z) { return Math.max(-30 - z, 13 - y); }), c1, bx);
          R.add('rump', 'saddleTrim', cloth('rump', 1.5, function (x, y, z) { return Math.max(-30 - z, 13 - y, Math.min(Math.abs(y - 15) - 1.2, Math.abs(z + 28) - 1.2, Math.max(Math.abs(Math.abs(x) - 5) - 1, 20 - y))); }), c2, bx);
        } else if (it === 3) { // rests on the rump behind the wings
          var bag = put(slab(box2(8, 7.6, 3), 5.4, 2.4), [0, ty + 6, -20]);
          R.add('rump', 'saddle', any([bag, cloth('rump', 1.2, function (x, y, z) { return Math.max(Math.abs(Math.abs(x) - 5.6) - 1.6, -27 - z, 17 - y); })]), c1, bx);
          R.add('rump', 'saddleTrim', any([put(slab(box2(5.6, 3.4, 1.6), 1.4, 0.7), [0, ty + 4.4, -26]), put(slab(box2(8.4, 1.4, 0.8), 6, 1), [0, ty + 11.4, -20]), put(slab(disc2(1.4), 1, 0.4), [0, ty + 4.4, -27.6])]), c2, bx);
        } else if (it === 4) {
          R.add('rump', 'saddle', any([put(pillow(poly2([[0, 3], [9, 8.4], [13.6, 7.4], [14.4, 0], [13.6, -7.4], [9, -8.4], [0, -3], [-9, -8.4], [-13.6, -7.4], [-14.4, 0], [-13.6, 7.4], [-9, 8.4]]), 1.8, 2.6), [0, ty + 6.4, -20]), cloth('rump', 1, function (x, y, z) { return Math.max(Math.abs(z + 20) - 2.6, 12 - y); })]), c1, bx);
          R.add('rump', 'saddleTrim', ell([0, ty + 6.4, -20], [3.4, 4.2, 5]), c2, bx);
        } else {
          var buds = [], eyes = [];
          for (var i = -4; i <= 4; i++) { // flowers over the back, side to side
            var a = i * 0.33, r = 34, x, y;
            while (r > 2 && rAt(x = r * Math.sin(a), y = 14 + r * Math.cos(a), -19) > 0) r -= 0.1;
            x = r * Math.sin(a); y = 14 + r * Math.cos(a);
            buds.push(standOn((function (f) { return function (x, y, z) { return f(x, z, y); }; })(slab(flower2(5, i % 2 ? 3.4 : 4.4, 1.4), 1.3, 0.8)), [x, y, -19], [Math.sin(a), Math.cos(a), 0]));
            eyes.push(ball([x + 1.2 * Math.sin(a), y + 1.2 * Math.cos(a), -19], i % 2 ? 1.3 : 1.7));
          }
          R.add('rump', 'saddle', any(buds), c1, bx); R.add('rump', 'saddleTrim', any(eyes), c2, bx);
        }
      }
