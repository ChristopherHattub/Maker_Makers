      // =======================================================================
      // Mangle Rack Walker (source: tools/toys-v2/mangle-walker.js): a crank gear drives a floating racetrack-shaped rack of teeth (Brown's 507
      // Mechanical Movements, the mangle wheel and rack). The gear never changes direction, yet the rack runs one way along the top row, slides
      // sideways while the gear rolls round the end, and comes back along the bottom row. A passenger on the rack paddles back and forth in front
      // of a little stage scene. Two pins under the rack ride in stadium-shaped grooves in the base, exactly the path the rack must take.
      // The end arcs have 10 more teeth than the gear, the smallest step that keeps involute teeth from fouling. Everything prints in place, flat.
      // =======================================================================
      var PI = Math.PI;
      // Stadium (two straight runs of half length hl joined by half circles of radius r), counter-clockwise.
      function stadiumPts(hl, r, nSeg) {
        var pts = [], i, a;
        for (i = 0; i <= nSeg; i++) { a = -PI / 2 + PI * i / nSeg; pts.push([hl + r * Math.cos(a), r * Math.sin(a)]); }
        for (i = 0; i <= nSeg; i++) { a = PI / 2 + PI * i / nSeg; pts.push([-hl + r * Math.cos(a), r * Math.sin(a)]); }
        return pts;
      }
      var ALPHA = 20 * PI / 180;
      function inv(a) { return Math.tan(a) - a; }

      // External gear outline [x, z], tooth centres at phi + i * 2pi/z, counter-clockwise.
      function gearOutline(z, mod, phi, backlash) {
        var rp = mod * z / 2, ra = rp + mod, rd = Math.max(rp - 1.25 * mod, rp * 0.45);
        var rb = rp * Math.cos(ALPHA);
        var thP = PI / (2 * z) - backlash / (4 * rp);
        var half = function (r) {
          if (r <= rb) return thP + inv(ALPHA);
          return thP - (inv(Math.acos(rb / r)) - inv(ALPHA));
        };
        var radii = [rd];
        var r0 = Math.max(rd, rb), k;
        for (k = 0; k <= 5; k++) radii.push(r0 + (ra - r0) * k / 5);
        var pts = [], pitch = TAU / z, i;
        for (i = 0; i < z; i++) {
          var c = phi + i * pitch;
          for (k = 0; k < radii.length; k++) { var a = c - half(radii[k]); pts.push([radii[k] * Math.cos(a), radii[k] * Math.sin(a)]); }
          for (k = radii.length - 1; k >= 0; k--) { var b = c + half(radii[k]); pts.push([radii[k] * Math.cos(b), radii[k] * Math.sin(b)]); }
          var rs = c + half(rd), re = c + pitch - half(rd);
          for (k = 1; k <= 2; k++) { var t = rs + (re - rs) * k / 3; pts.push([rd * Math.cos(t), rd * Math.sin(t)]); }
        }
        return pts;
      }

      // All the numbers of one mechanism. The end arcs have TWO_K more teeth than the gear.
      var TWO_K = 10;
      var WALL = 4;       // thickness of the rack frame outside the teeth
      var PIN_R = 1.6;    // radius of the guide pins under the rack
      var BASE_T = 4;     // base plate thickness
      function derive(p) {
        var D = {};
        D.m = p.module;
        D.zp = 2 * Math.round(p.teeth / 2);
        D.N = 2 * Math.round(p.rackTeeth / 2);
        D.zi = D.zp + TWO_K;
        D.rp = D.m * D.zp / 2;
        D.R = D.m * D.zi / 2;
        D.d = D.R - D.rp;                    // how far the gear centre sits from the rack's centre line
        D.pitch = PI * D.m;
        D.Lh = D.N * D.pitch / 2;            // half length of the straight rows
        D.rootR = D.R + 1.25 * D.m;
        D.tipR = D.R - D.m;
        D.Ho = D.rootR + WALL;
        D.deck = p.deck;
        D.HoTop = D.Ho + D.deck;
        D.b = p.backlash;
        D.tf = p.thickness;
        D.gz = p.zGap;
        D.gc = p.grooveClear;
        D.gd = p.grooveDepth;               // depth of the guide grooves; the rack's underside bridges them (4 mm wide)
        D.pinR = clamp(D.rp * 0.2, 1.6, 3.2);
        D.holeR = D.pinR + p.pinClear;
        D.yF0 = BASE_T + D.gz;
        D.yF1 = D.yF0 + D.tf;
        D.fx = D.Lh + (D.rootR + D.Ho) / 2;  // x of each guide pin in the rack frame
        return D;
      }

      // Half angle of a ring tooth (material) at radius r around an arc centre.
      function ringHalf(D, r) {
        var rb = D.R * Math.cos(ALPHA), ht = (D.pitch - D.b) / (4 * D.R);
        if (r <= rb) return ht - inv(ALPHA);
        return ht + inv(Math.acos(rb / r)) - inv(ALPHA);
      }
      // Top row of the cavity boundary, left to right, in rack coordinates (u, v), v up. ext lengthens both ends
      // along the root line (used for the frame pieces so they overlap the end caps a little).
      function rowTop(D, ext) {
        var t20 = Math.tan(ALPHA), h0 = (D.pitch / 2 - D.b / 2) / 2;
        var hRoot = h0 + 1.25 * D.m * t20, hTip = h0 - D.m * t20;
        var pts = [[-D.Lh - ext, D.rootR]], j;
        for (j = D.N - 1; j >= 0; j--) {
          var xc = D.Lh - (j + 0.5) * D.pitch;
          pts.push([xc - hRoot, D.rootR], [xc - hTip, D.tipR], [xc + hTip, D.tipR], [xc + hRoot, D.rootR]);
        }
        pts.push([D.Lh + ext, D.rootR]);
        return pts;
      }
      function mirrorV(pts) { return pts.map(function (q) { return [q[0], -q[1]]; }); }
      // Teeth round one end. cx = arc centre x, th0 = angle of the junction. Runs clockwise (angle decreasing).
      function arcPts(D, cx, th0) {
        var zh = D.zi / 2, k, i, a, pts = [], radii = [D.rootR];
        for (i = 1; i <= 4; i++) radii.push(D.rootR + (D.tipR - D.rootR) * i / 4);
        for (k = 0; k < zh; k++) {
          var th = th0 - (k + 0.5) * D.pitch / D.R;
          for (i = 0; i < radii.length; i++) { a = th + ringHalf(D, radii[i]); pts.push([cx + radii[i] * Math.cos(a), radii[i] * Math.sin(a)]); }
          for (i = radii.length - 1; i >= 0; i--) { a = th - ringHalf(D, radii[i]); pts.push([cx + radii[i] * Math.cos(a), radii[i] * Math.sin(a)]); }
        }
        return pts;
      }
      // The whole toothed opening as one loop (clockwise): top row, right arc, bottom row, left arc.
      function cavityLoop(D) {
        var top = rowTop(D, 0), bot = mirrorV(top).reverse();
        return top.concat(arcPts(D, D.Lh, PI / 2), bot, arcPts(D, -D.Lh, -PI / 2));
      }

      // The rack frame as four simple pieces (top bar, bottom bar, two end caps) that overlap a little.
      function rackPieces(D) {
        var top = rowTop(D, 0.5), bot = mirrorV(top);
        var topPoly = top.concat([[D.Lh + 0.5, D.HoTop], [-D.Lh - 0.5, D.HoTop]]);
        var botPoly = bot.concat([[D.Lh + 0.5, -D.Ho], [-D.Lh - 0.5, -D.Ho]]);
        var outer = [], i, a;
        for (i = 0; i <= 28; i++) { a = -PI / 2 + PI * i / 28; outer.push([D.Lh + D.Ho * Math.cos(a), D.Ho * Math.sin(a)]); }
        var cap = outer.concat(arcPts(D, D.Lh, PI / 2));
        var capL = cap.map(function (q) { return [-q[0], -q[1]]; });
        return [topPoly, botPoly, cap, capL];
      }
      // The gear axle is at the origin; the rack is shifted by (0, -d), so the gear starts in the top row, mid-stroke.
      var RIDERS = ['None', 'Duck', 'Frog', 'Penguin', 'Bunny', 'Bear', 'Dino', 'Unicorn', 'Robot', 'Monster', 'Sailboat', 'Rocket', 'Race car', 'Whale'], RIDER_KIND = [null, 0, 4, 5, 3, 1, 8, 9, 10, 13];
      var SCENES = ['None', 'Pond', 'Ocean', 'Meadow', 'City', 'Space', 'Snow', 'Castle'], ON = ['Off', 'On'], KNOBS = ['None', 'Mushroom', 'Flower', 'Star', 'Plain'];
      //             base, sky, back layer, front layer, sun or stars, rack, gear
      var SCENE_OWN = [[C.sky, C.sky, C.sky, C.sky, C.sunny, C.oak, C.red], [C.teal, C.sky, C.forest, C.moss, C.sunny, C.moss, C.ember], [C.blue, C.sky, C.blue, C.teal, C.sunny, C.oak, C.red], [C.moss, C.sky, C.forest, C.moss, C.sunny, C.oak, C.rose], [C.grey, C.lilac, C.violet, C.blue, C.sunny, C.onyx, C.ember], [C.midnight, C.midnight, C.violet, C.lilac, C.sunny, C.silver, C.teal], [C.snow, C.sky, C.blue, C.snow, C.ivory, C.sky, C.red], [C.moss, C.sky, C.grey, C.forest, C.ember, C.walnut, C.violet]];
      function hillsBelow(h) { return function (x, y) { return (y - h(x)) * 0.8; }; }
      function manyOf(n, f) { var l = []; for (var i = 0; i < n; i++) l.push(f(i)); return or2.apply(null, l); }
      function cloud2(x, y, r) { return or2(at2(disc2(r), x, y), at2(disc2(r * 0.72), x - r * 1.05, y - r * 0.24), at2(disc2(r * 0.76), x + r * 1.05, y - r * 0.2), at2(box2(r * 1.6, r * 0.34, r * 0.3), x, y - r * 0.58)); }
      function sceneOf(k, w, h) { // [back layer, front layer, small bright things, clouds], in mm, standing on y = 0
        var F = rng(k * 7 + 3), sin = Math.sin;
        if (k === 1) return [hillsBelow(function (x) { return h * (0.42 + 0.12 * sin(x / 13 + 1)); }), or2(hillsBelow(function (x) { return h * (0.2 + 0.04 * sin(x / 7)); }), manyOf(9, function (i) { var x = -w * 0.9 + i * w * 0.225 + 3 * F(), t = h * (0.42 + 0.18 * F()); return or2(rod2([x, 0], [x + 1, t], 0.9, 0.7), rod2([x + 1, t - 1], [x + 1.2, t + 5], 1.7, 1.7)); })), at2(disc2(h * 0.14), w * 0.62, h * 0.74), cloud2(-w * 0.45, h * 0.8, h * 0.09)];
        if (k === 2) return [hillsBelow(function (x) { return h * 0.4 + 3 * Math.abs(sin(x / 9)); }), hillsBelow(function (x) { return h * 0.22 + 3.6 * Math.abs(sin(x / 9 + 0.8)); }), at2(disc2(h * 0.17), -w * 0.55, h * 0.7), or2(cloud2(w * 0.4, h * 0.78, h * 0.09), cloud2(0, h * 0.68, h * 0.06))];
        if (k === 3) return [or2(hillsBelow(function (x) { return h * (0.3 + 0.08 * sin(x / 15)); }), manyOf(5, function (i) { var x = -w * 0.82 + i * w * 0.41, t = h * (0.5 + 0.1 * F()); return or2(at2(disc2(h * 0.13), x, t), at2(disc2(h * 0.1), x - 4, t - 3), at2(disc2(h * 0.1), x + 4, t - 3), rod2([x, 0], [x, t], 1.4)); })), hillsBelow(function (x) { return h * (0.2 + 0.05 * sin(x / 10 + 2)); }), at2(or2(disc2(h * 0.12), fan2(9, at2(box2(1, 1.8, 0.4), 0, h * 0.17))), w * 0.5, h * 0.76), cloud2(-w * 0.2, h * 0.84, h * 0.08)];
        if (k === 4) return [manyOf(9, function (i) { return at2(box2(w * 0.105, h * (0.5 + 0.28 * F()), 0.4), -w * 0.88 + i * w * 0.22, 0); }), manyOf(11, function (i) { return at2(box2(w * 0.088, h * (0.2 + 0.2 * F()), 0.4), -w * 0.9 + i * w * 0.18, 0); }), at2(disc2(h * 0.1), w * 0.1, h * 0.88), null];
        if (k === 5) return [hillsBelow(function (x) { return h * 0.26 + 3 * sin(x / 12); }), hillsBelow(function (x) { return h * 0.15 + 2 * sin(x / 6 + 1); }), manyOf(12, function (i) { return at2(star2(5, 2.4 + 1.4 * F(), 1.2), -w * 0.88 + i * w * 0.16, h * (0.46 + 0.44 * F())); }), or2(at2(disc2(h * 0.14), w * 0.5, h * 0.64), at2(ell2([0, 0], [h * 0.25, h * 0.035]), w * 0.5, h * 0.64, 18))];
        if (k === 6) return [manyOf(5, function (i) { var x = -w * 0.8 + i * w * 0.4, t = h * (0.52 + 0.22 * F()); return poly2([[x - w * 0.34, 0], [x + w * 0.34, 0], [x, t]]); }), hillsBelow(function (x) { return h * (0.2 + 0.05 * sin(x / 11)); }), at2(cut2(disc2(h * 0.13), at2(disc2(h * 0.11), h * 0.06, h * 0.03)), w * 0.6, h * 0.8), manyOf(9, function (i) { return at2(disc2(1.1), -w * 0.85 + i * w * 0.21, h * (0.68 + 0.2 * F())); })];
        return [or2(at2(box2(w * 0.5, h * 0.42, 0.2), 0, 0), manyOf(8, function (i) { return at2(box2(w * 0.035, 2.4, 0.2), -w * 0.46 + i * w * 0.131, h * 0.44); }), manyOf(4, function (i) { var x = [-0.6, -0.22, 0.22, 0.6][i] * w, t = h * [0.56, 0.68, 0.68, 0.56][i]; return or2(at2(box2(w * 0.075, t, 0.2), x, 0), poly2([[x - w * 0.11, t - 0.4], [x + w * 0.11, t - 0.4], [x, t + h * 0.22]])); })), hillsBelow(function (x) { return h * (0.17 + 0.04 * sin(x / 12)); }), manyOf(4, function (i) { return at2(poly2([[0, 0], [5, 1.8], [0, 3.6]]), [-0.6, -0.22, 0.22, 0.6][i] * w - 0.5, h * [0.78, 0.9, 0.9, 0.78][i] - 0.4); }), cloud2(w * 0.84, h * 0.72, h * 0.06)];
      }
      function vehicle(k, s) { // parts of the four riders without a face, about 22 mm long at s = 1, standing on 0, nose to the right
        var l = [];
        function add(n, c, f, lo, hi, prop) { l.push({ name: n, color: hex(c), tris: keep(['vehicle', k, n, s].join(), function () { return shift(sculpt(f, lo, hi, 0.42 / s, prop === undefined ? {} : { prop: prop }), [0, 0, 0], 0, 0, 0, s); }) }); }
        if (k === 10) {
          var hull = function (x, y, z) { var t = clamp((x + 12) / 26, 0, 1), w = 5.6 * Math.pow(Math.max(1 - Math.pow(t, 3.2), 0.001), 0.5) * (0.72 + 0.28 * clamp(y / 6, 0, 1)); return Math.max(Math.abs(z) - w, y - 6 - 2.2 * t * t, -y, -12 - x, x - 14) * 0.85 - 0.2; };
          add('body', C.red, hull, [-13, 0, -7], [15, 9, 7]); add('stripe', C.snow, where(grow(hull, 0.45), function (x, y) { return Math.abs(y - 4) - 0.9; }), [-13, 2, -7], [15, 6, 7]); add('cabin', C.ivory, put(rounded3(4, 4, 3, 1), [-5.5, 8, 0]), [-10, 4, -4], [-1, 12.4, 4]); add('windows', C.sky, twin2(put(rounded3(1, 1.1, 0.6, 0.3), [-7, 9.3, 2.9]), put(rounded3(1, 1.1, 0.6, 0.3), [-4, 9.3, 2.9])), [-9, 7.6, -4], [-2, 11, 4]);
          add('mast', C.walnut, cap([1, 3, 0], [1, 28, 0], 1.1, 0.9), [-1, 3, -2], [3, 29.4, 2]); add('sail', C.snow, slab(poly2([[1.4, 9], [1.4, 27], [13, 9]]), 0.9, 0.3), [1, 8, -1.5], [14, 28, 1.5]); add('sail2', C.sunny, slab(poly2([[0.6, 13.4], [0.6, 25], [-6.8, 13.4]]), 0.9, 0.3), [-8, 13, -1.5], [1, 26, 1.5], 1); add('flag', C.blue, slab(poly2([[1, 25.6], [1, 29.6], [-4.4, 29.6]]), 0.8, 0.2), [-5, 25, -1.2], [2, 30, 1.2]);
        } else if (k === 11) {
          add('body', C.snow, any([turned(function (y) { return 6.2 * Math.pow(Math.sin(PI * clamp(0.16 + y / 27, 0, 1)), 0.8); }, 22.5, 0.4)]), [-7, 0, -7], [7, 23, 7]); add('nose_cone', C.red, both(turned(function (y) { return 6.45 * Math.pow(Math.sin(PI * clamp(0.16 + y / 27, 0, 1)), 0.8); }, 23.4, 0.3), function (x, y) { return 16.5 - y; }), [-7, 16, -7], [7, 24.4, 7]);
          add('fins', C.red, any([0, 1, 2, 3].map(function (i) { return put(slab(poly2([[3, 0], [9.6, 0], [9.6, 3.2], [5, 10.5], [3, 10]]), 1, 0.4), [0, 0, 0], 0, 1, 0, 45 + i * 90); })), [-8, 0, -8], [8, 11, 8]); add('windows', C.sky, any([put(slab(disc2(2.3), 0.9, 0.3), [0, 12.6, 5.9]), put(slab(disc2(1.4), 0.9, 0.3), [0, 7.4, 6])]), [-3, 5, 4.6], [3, 15.4, 7]);
        } else if (k === 12) {
          add('body', C.red, any([put(rounded3(11.4, 2.9, 5, 1.6), [0, 5, 0]), put(ell([0, 0, 0], [6.4, 4.6, 4.2]), [-1.4, 7, 0])], 1), [-12.4, 2, -6], [12.4, 12.6, 6]); add('windows', C.sky, put(ell([0, 0, 0], [5.4, 3.6, 4.5]), [-0.8, 8, 0]), [-7, 8, -5], [5, 12.2, 5]); add('stripe', C.snow, put(rounded3(11.8, 3.25, 1.1, 0.8), [0, 5, 0]), [-12.4, 2.4, -2], [12.4, 9, 2]);
          add('wheels', C.onyx, any([-7, 7].map(function (x) { return put(slab(disc2(3.4), 6, 0.7), [x, 3.4, 0]); })), [-11, 0, -6.4], [11, 7, 6.4]); add('hubs', C.sunny, any([-7, 7].map(function (x) { return put(slab(disc2(1.5), 6.5, 0.3), [x, 3.4, 0]); })), [-9, 1.7, -6.8], [9, 5.2, 6.8]); add('spoiler', C.sunny, any([put(rounded3(1.7, 0.7, 5, 0.4), [-10.6, 11, 0]), put(rounded3(0.8, 3, 2.6, 0.4), [-10.2, 8.6, 0])]), [-13, 5, -6], [-8, 12, 6]);
        } else {
          var w = any([ell([1, 5.4, 0], [10, 6, 6.4]), path([[-6, 5, 0, 4], [-12, 8.6, 0, 2.2], [-14.4, 12.6, 0, 1.4]]), twin2(cap([-14.2, 12, 0], [-16.4, 14.6, 4], 1.6, 1))], 1.4), cut = function (x, y, z) { return Math.max(w(x, y, z), -y); };
          add('body', C.blue, cut, [-18, 0, -7.4], [12, 16.5, 7.4]); add('belly', C.snow, where(grow(cut, 0.4), function (x, y) { return Math.max(y - 3.6 - 0.02 * x * x * (x > 0 ? 0.4 : 0), -6 - x, -y); }), [-7, 0, -7.6], [12.4, 6, 7.6]); add('eyes', C.onyx, twin2(ell([7, 6, 4.9], [1, 1.25, 0.9])), [5.4, 4, -6.4], [8.4, 8, 6.4]); add('cheeks', C.rose, twin2(ell([5.2, 4.2, 5.6], [1.2, 0.8, 0.6])), [3.6, 3, -6.6], [6.8, 5.4, 6.6]);
          add('spout', C.sky, any([cap([1, 9, 0], [1, 15.4, 0], 1.3, 1.2), cap([1, 14.6, 0], [4, 17.6, 0], 1.3, 1.1), cap([1, 14.6, 0], [-2, 17.6, 0], 1.3, 1.1)]), [-4, 8, -2], [6, 19.2, 2]); add('fins', C.blue, twin2(path([[2, 3, 5, 1.8], [-1.4, 1.6, 9.4, 1.2]])), [-4, 0, -11], [5, 5.6, 11]);
        }
        return l;
      }
      function twin2() { var f = any(Array.prototype.slice.call(arguments)); return function (x, y, z) { return f(x, y, Math.abs(z)); }; } // the same left and right of a thing that looks along x
      function flatRing(outer, holes, y0, y1, b) { return prism([{ outer: loop2(outer, true), holes: holes.map(function (h) { return loop2(h, false); }) }], y0, y1, b || 0); }
      function moveUV(l, x, v) { return l.map(function (q) { return [q[0] + x, q[1] + v]; }); }
      function buildMangle(p) {
        var M = new Model(), D = derive(p), own = SCENE_OWN[Math.round(p.scene)], key = [p.rackTeeth, p.teeth, p.module, p.thickness, p.deck, p.backlash, p.grooveClear, p.grooveDepth, p.pinClear, p.zGap].join(), sc = Math.round(p.scene);
        var yG = BASE_T - D.gd, gw = 2 * (PIN_R + D.gc), ro = D.d + gw / 2, ri = D.d - gw / 2, c = D.fx, X = c + D.Lh + ro + 5, v0 = -(D.d + D.Ho + 3), wall = 3.4, v1 = D.d + D.HoTop + 3 + (sc ? wall : 0), baseC = tint(p.cBase, own[0]), rackC = tint(p.cRack, own[5]), gearC = tint(p.cGear, own[6]);
        M.add('base', 'base', baseC, keep(['mb', key, sc > 0].join(), function () {
          var plate = outline([[-X, v0], [X, v0], [X, v1], [-X, v1]], 6, 6), l = [flatRing(plate.P, [], 0, yG, 0)];
          l.push(flatRing(plate.inset(0.05).P, [-1, 1].map(function (s) { return moveUV(stadiumPts(D.Lh, ro, 28), s * c, 0); }), yG - 0.4, BASE_T));
          [-1, 1].forEach(function (s) { l.push(flatRing(moveUV(stadiumPts(D.Lh, ri, 28), s * c, 0), [], yG - 0.4, BASE_T)); });
          return l;
        }));
        M.add('rack', 'rack', rackC, keep(['mr', key].join(), function () {
          var l = rackPieces(D).map(function (q) { return flatRing(moveUV(q, 0, -D.d), [], D.yF0, D.yF1); });
          [-1, 1].forEach(function (s) { l.push(lathe([[PIN_R - 0.3, yG + D.gz], [PIN_R, yG + D.gz + 0.3], [PIN_R, D.yF0 + 0.8]], 28).map(function (q, i) { return q + (i % 3 === 0 ? s * D.fx : i % 3 === 2 ? D.d : 0); })); });
          return l;
        }));
        M.add('lights', 'rack', tint(p.cLights, C.sunny), keep(['ml', key].join(), function () { // beads round the frame
          var l = [], n = Math.max(3, Math.round(D.Lh * 2 / 9)), r = D.Ho - WALL / 2 + 0.1, i, a, dot = function (x, v) { l.push(shift(lathe([[1.25, -0.5], [1.25, 0.3], [0.8, 0.8]], 16), [x, D.yF1, -v + D.d])); };
          for (i = 0; i <= n; i++) dot(-D.Lh + 2 * D.Lh * i / n, -r); var m = Math.max(4, Math.round(PI * r / 9)); for (i = 1; i < m; i++) { a = PI * i / m; dot(D.Lh + r * Math.sin(a), -r * Math.cos(a)); dot(-D.Lh - r * Math.sin(a), -r * Math.cos(a)); }
          return l;
        }));
        M.add('gear', 'gear', gearC, keep(['mg', key].join(), function () { return flatRing(gearOutline(D.zp, D.m, PI / 2, D.b), [circle(D.holeR, 48)], D.yF0, D.yF1, 0.3); }));
        var h0 = D.yF1 + D.gz, hr = D.pinR + 1.7, y2 = h0 + hr - D.pinR;
        M.add('axle', 'base', tint(p.cAxle, C.sunny), keep(['ma', key].join(), function () { return lathe([[D.pinR, BASE_T - 0.6], [D.pinR, h0], [hr, y2], [hr, y2 + 0.8], [hr * 0.7, y2 + 1.5], [hr * 0.3, y2 + 1.8]], 40); }));
        // The knob clears the axle head and stays inside the tooth tips, below as well as above, so it never meets the rack; very small gears get none.
        var kr = clamp((D.rp + D.m - 0.4 - hr - 0.6) / 2, 0, 2.6), kn = Math.round(p.crank);
        if (kn && kr >= 1.2) {
          var off = Math.min(Math.max(D.rp * 0.62, hr + kr + 0.6), D.rp + D.m - 0.4 - kr), ky = D.yF1 - 1, kh = 10, over = Math.min(kr + 2.4, 5), place = function (t) { return shift(t, [off, 0, 0]); };
          M.add('knob', 'gear', kn === 4 ? gearC : tint(p.cKnob, [0, C.ivory, C.moss, C.sunny][kn] || C.ivory), keep(['mk', key, kn].join(), function () { return place(lathe([[kr, ky], [kr, ky + kh], [kr - 0.7, ky + kh + 0.9]], 32)); }));
          var topY = ky + kh - over + kr;
          if (kn === 1) { M.add('knob_cap', 'gear', tint(p.cKnob, C.red), keep(['mk1', key].join(), function () { return place(lathe(curve([[kr - 0.1, topY, 1], [over, ky + kh + 0.4, 1], [over * 0.86, ky + kh + 2.4], [over * 0.45, ky + kh + 3.8], [0.05, ky + kh + 4.2]], 0.5), 40)); })); M.add('knob_dots', 'gear', hex(C.snow), keep(['mk2', key].join(), function () { return [0, 1, 2, 3, 4].map(function (i) { var a = i * TAU / 5; return place(shift(sculpt(ell([0, 0, 0], [0.95, 0.7, 0.95]), [-1.2, -1, -1.2], [1.2, 1, 1.2], 0.25, { prop: 0 }), [over * 0.72 * Math.cos(a), ky + kh + 2.7, over * 0.72 * Math.sin(a)])); }); })); }
          else if (kn < 4) M.add('knob_cap', 'gear', kn === 2 ? hex(C.rose) : tint(p.cKnob, C.sunny), keep(['mk3', key, kn].join(), function () { var g = kn === 2 ? flower2(5, over + 1, 1.6) : star2(5, over + 1.4, over * 0.62), n = 6, l = []; return place(sculpt(function (x, y, z) { return Math.max(g(x, z) * 0.9 + Math.max(0, (ky + kh - y) * 0.95), y - ky - kh - 2, Math.hypot(x, z) - over - 2) ; }, [-over - 2, topY, -over - 2], [over + 2, ky + kh + 2.4, over + 2], 0.35, { prop: 0.9 })); }));
          if (kn === 2) M.add('knob_dots', 'gear', hex(C.sunny), keep(['mk4', key].join(), function () { return place(shift(lathe([[2, -0.5], [2, 0.6], [1.2, 1.2]], 24), [0, ky + kh + 2, 0])); }));
        }
        // ---- The rider, on the deck behind the rack
        var rd = Math.round(p.topper), s = p.topperSize * D.deck / 16, uz = -(D.Ho + D.deck / 2 - D.d), dy = D.yF1 - 0.25;
        if (rd) (rd < 10 ? buddy(RIDER_KIND[rd], 7.4 * s, { hat: Math.round(p.hat) }) : vehicle(rd, s)).forEach(function (e) { M.add('rider_' + e.name, 'rack', e.color, keep(['mt', e.name, rd, p.hat, key, p.topperSize].join(), function () { return shift(e.tris, [0, dy, uz - (rd < 10 ? 1.2 * s : 0)]); })); });
        // ---- The stage scene, standing on the back edge
        if (sc) {
          var H = p.sceneH, w = X - 2, zb = -v1 + 0.6, S = sceneOf(sc, w, H), sky = function (x, y) { var q = at2(box2(w, H / 2 + 5, 9), 0, H / 2 - 5)(x, y); return q; };
          var layer = function (name, col, f, a, b, sup) { if (!f) return; M.add(name, 'base', col, keep(['ms', name, sc, H, key].join(), function () {
            var g = cutout(function (x, y) { return Math.max(f(x, y), sky(x, y) + (name === 'sky' ? 0 : 0.6), -0.3 - y); }, [-w - 1, -0.3], [w + 1, H + 1], 0.55, { tol: 0.05, exact: true, min: 1.5, carve: sup ? 0 : 0.85 });
            return g.length ? shift(upright(prism(g, a, b, 0.25)), [0, BASE_T, zb]) : new Float32Array(0);
          })); };
          layer('sky', tint(p.cSky, own[1]), sky, 0, 2.2); layer('scene_back', tint(p.cBack, own[2]), S[0], 1.6, 2.9); layer('scene_front', tint(p.cFront, own[3]), S[1], 1.6, 3.5); layer('sun', tint(p.cSun, own[4]), S[2], 1.6, 2.8, 1);
          layer('clouds', hex(sc === 5 ? C.ember : C.snow), S[3], 1.6, 2.7, 1);
        }
        M.L = { Lh: D.Lh, d: D.d, rp: D.rp };
        return M;
      }
//#page
      // -----------------------------------------------------------------------
      // The page: tap to turn the crank
      // -----------------------------------------------------------------------
      var crank = { s: 0, speed: 0, left: 0 };
      function loopAt(L, s) { // where the gear is in the rack's own track after rolling s mm, see tools/mangle-walker/mesh-sim.mjs
        var arc = PI * L.d, r = s, t; if (r <= L.Lh) return [r, L.d]; r -= L.Lh;
        if (r <= arc) { t = PI / 2 - r / L.d; return [L.Lh + L.d * Math.cos(t), L.d * Math.sin(t)]; } r -= arc;
        if (r <= 2 * L.Lh) return [L.Lh - r, -L.d]; r -= 2 * L.Lh;
        if (r <= arc) { t = -PI / 2 - r / L.d; return [-L.Lh + L.d * Math.cos(t), L.d * Math.sin(t)]; } return [-L.Lh + r - arc, L.d];
      }
      function wind() { if (!Stage.lively()) return false; crank.left = crank.left > 0 ? 0 : 2; Stage.knock([392, 494, 587]); return true; }
      function turnCrank(B, t, dt, rig) {
        var L = rig.L, T = Stage.env().THREE, all = 4 * L.Lh + 2 * PI * L.d, o = rig.off, was = crank.s;
        if (!B.rack || (!crank.left && !crank.s)) return false;
        crank.s += dt * all / 7; if (Math.floor(was / (all / 14)) !== Math.floor(crank.s / (all / 14))) Stage.knock([260]);
        if (crank.s >= all) { crank.s -= all; if (crank.left > 0) crank.left--; if (!crank.left) { crank.s = 0; Stage.burst(['star', 'spark'], 'rack', 8); } }
        var g = loopAt(L, crank.s);
        B.rack.copy(Stage.turn(new T.Matrix4(), [0, 0, 0], { x: -g[0], z: g[1] - L.d })); B.gear.copy(Stage.turn(new T.Matrix4(), [o[0], 0, o[2]], { yaw: crank.s / L.rp }));
        return true;
      }
      var BASE = { topper: 1, scene: 1, crank: 1, hat: 0, topperSize: 1, deck: 16, sceneH: 44, rackTeeth: 8, teeth: 12, module: 1.5, thickness: 5, backlash: 0.4, grooveClear: 0.45, grooveDepth: 1, pinClear: 0.4, zGap: 0.4, cBase: -1, cRack: -1, cGear: -1, cLights: -1, cAxle: -1, cKnob: -1, cSky: -1, cBack: -1, cFront: -1, cSun: -1 };
      function look(label, v) { return { label: label, values: Object.assign({}, BASE, v) }; }
      function faced(p) { return p.topper > 0 && p.topper < 10; }
      window.MM_GENERATOR = tabletopPage({
        build: buildMangle, code: 'MM-137', category: 'TOYS // MECHANISMS', title: 'Mangle Rack Walker', fileName: 'Mangle_Rack_Walker', minFrame: 150, tilt: 34, view: [22, 36], table: 1.15, openGroups: ['Mechanism'], hint: 'Tap the toy to turn the crank', idle: null, confetti: ['star', 'heart', 'spark'],
        partNames: { base: 'Base plate', rack: 'Rack frame', gear: 'Crank gear', axle: 'Axle', knob: 'Crank knob', knob_cap: 'Knob top', knob_dots: 'Knob dots', lights: 'Beads', sky: 'Sky', scene_back: 'Scene, back', scene_front: 'Scene, front', sun: 'Sun or stars', clouds: 'Clouds' },
        parameters: [
          choice('Look', 'topper', 'Rider', RIDERS, 1), choice('Look', 'hat', 'Hat', HATS, 0, { showIf: faced }), choice('Look', 'scene', 'Scene', SCENES, 1), choice('Look', 'crank', 'Crank knob', KNOBS, 1),
          slider('Mechanism', 'rackTeeth', 'Rack teeth per row (longer = longer stroke)', '', 6, 10, 2, 8), slider('Mechanism', 'teeth', 'Gear teeth', '', 10, 16, 2, 12), slider('Mechanism', 'module', 'Tooth size', ' mm', 1.2, 1.8, 0.1, 1.5), slider('Mechanism', 'thickness', 'Gear and rack height', ' mm', 4, 8, 0.5, 5),
          slider('Rider and scene', 'topperSize', 'Rider size', '', 0.7, 1.3, 0.05, 1, { showIf: function (q) { return q.topper >= 1; }, format: function (v) { return Math.round(v * 100) + '%'; } }), slider('Rider and scene', 'deck', 'Deck depth (the rider stands on it)', ' mm', 10, 20, 1, 16), slider('Rider and scene', 'sceneH', 'Scene height', ' mm', 28, 60, 1, 44, { showIf: function (q) { return q.scene > 0; } }),
          slider('Fit', 'backlash', 'Tooth play (looser = easier)', ' mm', 0.25, 0.7, 0.05, 0.4), slider('Fit', 'grooveClear', 'Groove play (sideways, per side)', ' mm', 0.3, 0.8, 0.05, 0.45), slider('Fit', 'grooveDepth', 'Groove depth (deeper = firmer guide)', ' mm', 0.8, 1.2, 0.1, 1), slider('Fit', 'pinClear', 'Axle gap (sideways)', ' mm', 0.25, 0.7, 0.05, 0.4), slider('Fit', 'zGap', 'Gap above and below (height)', ' mm', 0.25, 0.6, 0.05, 0.4)
        ],
        looks: [
          look('Duck pond', {}), look('Sailing day', { topper: 10, scene: 2, crank: 3 }), look('Space trip', { topper: 11, scene: 5, crank: 3 }), look('Bunny meadow', { topper: 4, scene: 3, crank: 2 }), look('City racer', { topper: 12, scene: 4, crank: 4 }), look('Penguin slide', { topper: 3, scene: 6, hat: 3, crank: 3, cKnob: C.sky }), look('Unicorn castle', { topper: 7, scene: 7, crank: 2 }), look('Whale watch', { topper: 13, scene: 2, crank: 1, cRack: C.sunny }),
          look('Frog hop', { topper: 2, scene: 1, crank: 2 }), look('Dino park', { topper: 6, scene: 3, crank: 1, cRack: C.walnut }), look('Robot planet', { topper: 8, scene: 5, crank: 4, cGear: C.ember }), look('Monster party', { topper: 9, scene: 4, hat: 1, crank: 3 }), look('Bear picnic', { topper: 5, scene: 3, hat: 6, crank: 1 }), look('Just the mechanism', { topper: 0, scene: 0, crank: 4 })
        ],
        cats: [
          { key: 'topper', label: 'Rider', items: RIDERS, only: /^(rider_|rack$|lights)/, view: [22, 24] }, { key: 'hat', label: 'Hat', items: HATS, with: { topper: 5 }, only: /^rider_/, view: [22, 14], show: faced }, { key: 'scene', label: 'Scene', items: SCENES, with: { topper: 0 }, view: [16, 26] }, { key: 'crank', label: 'Crank knob', items: KNOBS, with: { topper: 0, scene: 0 }, only: /^(gear|knob|axle)/, view: [22, 36] }
        ],
        paints: [['Base', 'cBase'], ['Rack', 'cRack'], ['Gear', 'cGear'], ['Beads', 'cLights'], ['Axle', 'cAxle'], ['Knob', 'cKnob'], ['Sky', 'cSky'], ['Scene, back', 'cBack'], ['Scene, front', 'cFront'], ['Sun or stars', 'cSun']],
        own: function (p, k) { var o = SCENE_OWN[p.scene]; return { cBase: o[0], cRack: o[5], cGear: o[6], cLights: C.sunny, cAxle: C.sunny, cKnob: [C.ivory, C.red, C.moss, C.sunny, C.ivory][p.crank], cSky: o[1], cBack: o[2], cFront: o[3], cSun: o[4] }[k]; },
        react: { topper: ['swell', /rack/, ['heart']], hat: ['swell', /rack/, ['star']], scene: ['swell', /base/, ['leaf']], crank: ['spin', /gear/, ['spark']] },
        tap: wind, tick: turnCrank,
        extra: { printCheckOptions: { bridgeGap: 1.8 }, sim: { derive: derive, cavityLoop: cavityLoop, gearOutline: gearOutline, ringHalf: ringHalf } } // the rack bridges the 4 mm grooves, 1.4 mm above their floor; sim is for tools/mangle-walker/mesh-sim.mjs
      });
