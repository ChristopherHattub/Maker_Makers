      // -----------------------------------------------------------------------
      // Peacock & Flamingo
      // -----------------------------------------------------------------------
      var WARDROBE = [RACK.hat, RACK.eyewear, RACK.neck];
      var PAINTS = { fur: ['Feathers', ['Blueberry', 'Cream', 'Bubblegum', 'Coral']], belly: ['Chest and face', ['Sky', 'Silver', 'Blush', 'Peach']], wing: ['Wings', ['Lagoon', 'Silver', 'Coral', 'Cherry']], beak: ['Beak and legs', ['Gold', 'Gold', 'Blush', 'Peach']], beakTip: ['Beak tip', ['Cocoa', 'Cocoa', 'Liquorice', 'Liquorice']], plume: ['Fan feathers', ['Leaf', 'Cream', 'Bubblegum', 'Coral']], plume2: ['Inner feathers', ['Teal', 'Silver', 'Coral', 'Cherry']], ring: ['Eye spots, outside', ['Gold', 'Butter', 'Butter', 'Butter']], spot: ['Eye spots, middle', ['Navy', 'Sky', 'Cherry', 'Cherry']], ground: ['Stand', ['Mint', 'Sky', 'Sky', 'Aqua']], reed: ['Reeds and nest', ['Leaf', 'Leaf', 'Leaf', 'Leaf']], iris: ['Eye rims', ['Cream', 'Sky', 'Cream', 'Butter']] };
      function buildPeacock(p, draft) {
        WORLD = [[-110, 0, -110], [110, 170, 110]];
        return figure(p, draft, PAINTS, p.species, WARDROBE, function (c) {
          var k = c.k * 0.9, w = c.w, flam = p.species >= 2, st = Math.round(p.stand), nl = p.neckLen / 100, fur = c.paint('fur'), wingC = c.paint('wing'), bk = c.paint('beak'), more = [], turns = {}, q, Y, Z, L = 0, pose = Math.round(p.pose), fan = Math.round(p.fan), i, neck, nest = flam && pose === 2, foot = st ? 2 : 0;
          if (flam) {
            L = nest ? 5 : p.legLen; Y = L + 30 + 22 * nl; Z = 6;
            // the neck swings forward over the chest, back, and up to the head
            var sw = p.curve / 100 * 7;
            neck = curve([[0, L + 12, 8, 10], [0, L + 20, 12 + sw * 0.5, 8], [0, L + 22 + 9 * nl, 11 + sw, 6.6], [0, L + 26 + 16 * nl, 6, 6.2], [0, Y + 6, Z - 1, 7.4]], 5);
            q = { body: any([ell([0, L + 13, -4], [15 * w, 13.4, 17]), cap([0, L + 13, -14], [0, L + 17, -25], 8, 2.6), rope(neck)], 5), chin: [Y, Z], tail: [0, L + 14, -20], back: [0, L + 14, -8], belly: [L + 13, 12 * w, 11] };
            if (nest) more.push({ id: 'nest', f: function (x, y, z) { var a = Math.atan2(x, z + 4), r = Math.hypot(x, z + 4); return smax(r - 24 * w + y * 0.55 + 0.8 * Math.cos(a * 11 + Math.floor(y / 3.2) * 2), y - 10 + 3 * clamp((17 - r) / 8, 0, 1), 2) * 0.8; }, k: 0.5, color: p.reed < 0 ? COLORS[hue('Cocoa')][1] : c.paint('reed') });
            else {
              var leg = function (s, up) { var x = s * 6.4 * w; return up ? any([cap([x, L + 6, 0], [x * 0.8, L - 3, 9], 4.6, 3.4), cap([x * 0.8, L - 3, 9], [x * 0.5, L - 1, -3], 3.4, 2.4)], 1) : any([rope([[x, L + 5, -2, 5], [x, L * 0.55, -1.4, 3.3], [x, foot, -1, 3.2]]), ball([x, L * 0.52, -1.4], 4), flamFoot(x, foot)], 1); };
              more.push({ id: 'legL', f: leg(-1, false), k: 1.4, color: bk }, { id: 'legR', f: leg(1, pose === 1), k: 1.4, color: bk });
              if (pose === 1) more[0].f = any([rope([[-3 * w, L + 5, -2, 5.4], [-1, L * 0.55, -1.4, 3.8], [0, foot, -1, 3.8]]), ball([-1, L * 0.52, -1.4], 4.6), flamFoot(0, foot, 1.2)], 1);
            }
          } else {
            Y = 32 + 10 * nl; Z = 5;
            neck = curve([[0, 20, 3, 13 * w], [0, 26 + 4 * nl, 6, 10.4], [0, Y - 2, 5.4, 8.6], [0, Y + 6, Z, 9]], 5);
            q = { body: any([ell([0, 15, -2], [16.4 * w, 17.4, 15]), ell([0, 6, 0], [13.6 * w, 8.4, 14]), rope(neck)], 5), chin: [Y, Z], tail: [0, 14, -15], back: [0, 18, -10], belly: [16, 13 * w, 16] };
          }
          Object.assign(q, { legs: {}, paws: [], pose: 'beg', upright: true, neckY: flam ? Y - 4 : Y - 5, hand: [22, 10], waist: 13, pivot: [0, Y, Z - 1] });
          var ey = Y + 14.6 * k, headF = any([ell([0, Y + 14.6 * k, Z], [17.4 * k, 14.8 * k, 15 * k]), ell([0, Y + 8.4 * k, Z + 1], [16.4 * k, 9.4 * k, 13.8 * k])], 4);
          // wings on the sides, in three rows of feathers
          var wy = flam ? L + 15 : 18, wf = mirror(any([ell([15 * w, wy + 1, -4], [4.4, 9.6, 11.4]), cap([15.4 * w, wy - 1, -9], [12.6 * w, wy - 4, -21], 5, 2.4), cap([15.6 * w, wy - 5, -7], [13.6 * w, wy - 7.6, -17], 4.2, 2.2)], 2));
          if (!flam && fan < 2) wf = both(wf, function (x, y, z) { return -17 - z; });
          more.push({ id: 'wings', f: wf, k: 1.2, color: wingC }); turns.wings = { p: [0, wy, -2], kind: 'still' };
          // the fan: a plate of overlapping feathers that stands on the bed behind the bird, or a train that trails behind
          var F = 62 * p.featherLen / 100, n = Math.round(p.feathers), S = [178, 94, 0][fan] / 360 * TAU, step = S / Math.max(n - 1, 1), cy = Math.min(9, F * Math.min(Math.tan(Math.min(step * 0.5, 0.6)) * 1.12, 0.24) - 0.8), zf = -17, feathers = null, inner = null, spots = [], train = !flam && fan === 2;
          if (!flam && !train) {
            var lobes = function (r0, m, a0) { var st2 = S / Math.max(m - 1, 1), hw = Math.min(r0 * Math.tan(Math.min(st2 * 0.5, 0.6)) * 1.12, r0 * 0.24); return function (x, y) {
              y -= cy; var a = Math.atan2(x, y), j = clamp(Math.round(a / st2 + (m - 1) / 2), 0, m - 1), t = (j - (m - 1) / 2) * st2, u = x * Math.cos(t) - y * Math.sin(t), v = x * Math.sin(t) + y * Math.cos(t), h = clamp(v / r0, 0, 1);
              return v > r0 - hw ? Math.hypot(u, v - r0 + hw) - hw : Math.max(Math.abs(u) - hw * (0.16 + 0.84 * Math.pow(h, 0.9)), -v - 6) * 0.92; }; };
            var g1 = lobes(F, n, 0), g2 = lobes(F * 0.66, Math.max(n - 1, 3), 0), web = function (r0) { return function (x, y) { var a = Math.abs(Math.atan2(x, y - cy)); return Math.max(Math.hypot(x, y - cy) - r0 * 0.88, (a - S / 2) * 20); }; }, w1 = web(F), w2 = web(F * 0.66);
            feathers = function (x, y) { y = Math.max(y, S > 2 ? cy + 0.6 : 3.4); return Math.min(g1(x, y), w1(x, y)); }; inner = function (x, y) { y = Math.max(y, S > 2 ? cy + 0.6 : 3.4); return Math.min(g2(x, y), w2(x, y)); };
            var plate = slab(feathers, 1.9, 0.9), plate2 = slab(inner, 2.6, 0.9);
            more.push({ id: 'fan', f: function (x, y, z) { return plate(x, y, z - zf); }, k: 0.8, color: c.paint('plume') }, { id: 'fan2', f: function (x, y, z) { return plate2(x, y, z - zf - 1.9); }, k: 0.3, color: c.paint('plume2') });
            turns.fan = { p: [0, 10, zf], kind: 'tail', k: 0.35 }; turns.fan2 = { p: [0, 10, zf], kind: 'tail', k: 0.35 };
          } else if (train) {
            var tl = 64 * p.featherLen / 100;
            more.push({ id: 'fan', f: function (x, y, z) { var t = clamp((-10 - z) / tl, 0, 1), hw = 9 + 15 * Math.sin(Math.min(t * 1.25, 1) * Math.PI / 2), end = z + 10 + tl + 5 * Math.abs(Math.sin(x * 0.42)) - 3; return smax(Math.max(Math.abs(x) - hw, -end) * 0.8, y - lerp(20, 3, Math.pow(t, 0.6)) + x * x * 0.012 - 0.7 * Math.abs(Math.cos(x * 0.5 + t * 1)), 2) * 0.8 + Math.max(z + 6, 0); }, k: 2, color: c.paint('plume') });
            turns.fan = { p: [0, 10, -12], kind: 'tail', k: 0.5 };
          }
          if (st) more.push({ id: 'ground', f: birdGround(st, flam ? 27 : 30, flam ? -1 : -6), k: 0.4, color: st === 2 && p.ground < 0 ? COLORS[hue('Leaf')][1] : st === 3 && p.ground < 0 ? COLORS[hue('Cream')][1] : c.paint('ground') });
          ['ground', 'nest', 'legL', 'legR'].forEach(function (n) { turns[n] = { p: [0, 0, 0], kind: 'still' }; });
          return {
            reach: 0.7, footing: 1.8, q: q, head: [headF], neckK: 3, more: more, hatK: 0.9,
            face: { ex: 8.4 * k, ey: ey, es: 1.04, my: Y + 2 * k, iris: c.paint('iris'), blush: [13 * k, Y + 7.6 * k] },
            hc: [0, Y + 14.6 * k, Z], hr: [17.6 * k, 15 * k, 15.4 * k], turns: turns, stage: { turn: -0.36, mid: flam ? 0 : -8, wide: flam ? 40 : fan === 2 ? 52 : F * Math.min(1, Math.sin(Math.min(S / 2, 1.57))) + 8 },
            fit: { neck: { y: flam ? L + 24 + 13 * nl : Y - 6, z: Z - 1 + (flam ? 1 : 0), at: rope(neck) } },
            after: function (R) {
              var b = c.paint('belly'), dec = { drop: 6, reach: 1 }, i, l = [], m = [], d3 = [];
              R.patch('disc', function (x, y, z) { var a = Math.abs(x); return Math.max(any2d([ell2([8.2 * k, ey], [8.8 * k, 9.2 * k]), ell2([0, Y + 6.4 * k], [9.4 * k, 6.4 * k])], 3)(a, y), Z + 1 - z, Y + 1.6 * k - y); }, b, ['head'], 0.4);
              if (p.scales >= 1) R.patch('belly', flam ? function (x, y, z) { return Math.max(ell2([0, L + 13], [8.6 * w, 9])(x, y) + 0.7 * Math.cos(x * 1.5), 2 - z); } : function (x, y, z) { return Math.max(ell2([0, 17], [11.6 * w, 14])(x, y), -z, scale2(x, y)); }, b, ['body'], 0.7);
              if (flam) { // a wide beak that bends down to a dark tip; its underside runs back to the chin at 45 degrees
                var f = R.front('head', 0, Y + 8 * k).p[2], u = p.beakSize / 100, o = grow2(poly2([[-7, 6], [3, 5.4], [8.4 * u, 2.6], [11.4 * u, -1.4], [11 * u, -5], [8.8 * u, -5.6], [-7, -5.6 - 8.8 * u - 6]]), 1), side2 = function (x, y, z) { var t = clamp((z - f) / (11 * u), 0, 1), v = lerp(5, 3.1, t) * k * clamp(1 + (y - Y - 5 * k) * 0.055, 0.5, 1); return Math.hypot(Math.max(o((z - f) / k, (y - Y - 8 * k) / k) * k + 1.6, 0), Math.max(Math.abs(x) - v + 1.6, 0)) - 1.6; }, tipZ = f + 6.6 * u * k;
                R.add('head', 'beak', function (x, y, z) { return Math.max(side2(x, y, z), z - tipZ - (y - Y - 5 * k) * 0.45); }, bk, { drop: 3 });
                R.add('head', 'beakTip', function (x, y, z) { return Math.max(side2(x, y, z) - 0.05, tipZ - 0.3 - z + (y - Y - 5 * k) * 0.45); }, c.paint('beakTip'), { drop: 3 });
              } else {
                R.add('head', 'beak', beak(R, 'head', Y + 8.8 * k, k * 0.96, 5.6 * k), bk, dec);
                R.add('body', 'feet', any([-1, 1].map(function (s) { return any([-1, 0, 1].map(function (t) { return cap([s * 7 * w, foot + 2.6, 9], [s * 7.6 * w + t * 4.2, foot + 1.9, 17.6 - Math.abs(t) * 1.4], 3.2, 2); }), 1); })), bk, { drop: 6 });
              }
              if (p.crest >= 1) { // little plumes with a bead on each
                var cn = Math.round(p.crest); for (i = 0; i < cn; i++) { var t = (i - (cn - 1) / 2) * (cn > 1 ? Math.min(0.3, 1.1 / (cn - 1)) : 0), r0 = 13 * k, r1 = 26 * k; l.push([Math.sin(t), Math.cos(t), t]); }
                R.add('head', 'crest', any(l.map(function (v) { return cap([v[0] * 9 * k, Y + 18 * k + v[1] * 9 * k, Z - 1], [v[0] * 23 * k, Y + 18 * k + v[1] * 22 * k, Z - 2], 1.7, 1.3); })), flam ? wingC : c.paint('plume2'), { drop: 6 });
                R.add('head', 'crestBeads', any(l.map(function (v) { return ell([v[0] * 24 * k, Y + 18 * k + v[1] * 23 * k, Z - 2], [2.6, 3, 2.2]); })), flam ? fur : c.paint('ring'), { drop: 5 });
              }
              // eye spots, in three steps
              if (!flam && p.eyesOn >= 1) {
                var a, j, e = [], ek = p.spotSize / 100;
                if (!train) { for (j = 0; j < n; j++) { a = (j - (n - 1) / 2) * step; var hw = Math.min(F * Math.tan(Math.min(step * 0.5, 0.6)) * 1.12, F * 0.24), rr = Math.min(hw * 0.84, 7.4) * ek; e.push([Math.sin(a) * (F - hw * 1.02), cy + Math.cos(a) * (F - hw * 1.02), a, rr]); } }
                var disc = function (q, r, up, z1) { return function (x, y, z) { var X = x - q[0], V = y - q[1], u = X * Math.cos(q[2]) - V * Math.sin(q[2]), v = X * Math.sin(q[2]) + V * Math.cos(q[2]); return Math.max(ell2([0, up], [r * 0.86, r])(u, v), Math.abs(z - zf) - z1); }; };
                if (train) { for (j = 0; j < 11; j++) { a = [-13, 0, 13, -7, 7, -14, 0, 14, -8, 8, 0][j]; var tz = -26 - [0, 0, 0, 1, 1, 2, 2, 2, 3, 3, 4][j] * 9 * p.featherLen / 100, h = R.hit([a, 0, tz], [0, 1, 0]); e.push([h.p, h.n, 3.7 * ek]); }
                  var flatOn = function (r, t) { return any(e.map(function (q) { return standOn(ell([0, 0, 0], [q[2] * r, t, q[2] * r]), q[0], q[1]); })); };
                  R.add('fan', 'eyeRing', flatOn(1, 0.8), c.paint('ring'), dec); R.add('fan', 'eyeSpot', flatOn(0.68, 1.3), c.paint('spot'), dec); R.add('fan', 'eyeHeart', flatOn(0.36, 1.8), c.paint('plume2'), dec);
                } else {
                  R.add('fan', 'eyeRing', any(e.map(function (q) { return disc(q, q[3], 0, 2.4); })), c.paint('ring'), { drop: 3, reach: 1 }); R.add('fan', 'eyeSpot', any(e.map(function (q) { return disc(q, q[3] * 0.7, -q[3] * 0.1, 2.9); })), c.paint('spot'), { drop: 3, reach: 1 }); R.add('fan', 'eyeHeart', any(e.map(function (q) { return disc(q, q[3] * 0.38, -q[3] * 0.2, 3.4); })), c.paint('plume2'), { drop: 3, reach: 1 });
                }
              }
              if (st === 1) { // reeds in the pond
                R.add('ground', 'reeds', any([[-21, -9, 34], [-17, -14, 26], [-23, -3, 22]].map(function (t) { return rope([[t[0], 0, t[1], 2.2], [t[0] - 1, t[2] * 0.6, t[1], 1.9], [t[0] - 3, t[2], t[1], 1.2]]); }).concat([ell([-20, 2.4, -9], [6, 3.4, 7])]), 0.6), c.paint('reed'), { drop: 6 });
                R.add('ground', 'reedTops', any([[-23, 31, -9], [-19.4, 24, -14]].map(function (t) { return ell(t, [2.6, 5.4, 2.6]); })), '#8f5f43', { drop: 8 });
              }
            }
          };
        });
      }
      function flamFoot(x, y, k) { k = k || 1; return any([-1, 0, 1].map(function (t) { return cap([x, y + 1.6, -2], [x + t * 5 * k, y + 1.4, 8 * k - Math.abs(t)], 3 * k, 1.8 * k); }).concat([cap([x, y + 1.4, -1], [x, y + 1.2, -6 * k], 2.6, 1.8)]), 2); }
      function scale2(x, y) { var v = y / 5.4, r = Math.floor(v), u = ((x / 6 + (r % 2 ? 0.5 : 0)) % 1 + 1) % 1 - 0.5; return 0.5 - Math.abs(Math.hypot(u * 6, (v - r - 1) * 5.4) - 3.6); } // small overlapping feathers, drawn as thin gaps
      function birdGround(kind, r, z0) { // pond with ripples, tuft of grass, round plinth
        return function (x, y, z) {
          z -= z0; var a = Math.atan2(x, z), d = Math.hypot(x, z);
          if (kind === 1) return smax((d - r - 1.8 * Math.cos(a * 3 + 1) - Math.cos(a * 5)) * 0.86, y - 2.6 - 0.5 * Math.cos(d * 0.75), 1.6);
          if (kind === 2) return smax((d - r + 1.4 - 1.5 * Math.abs(Math.cos(a * 11))) * 0.8, y - 3 - 0.8 * Math.cos(x * 0.8) * Math.cos(z * 0.8), 1.6);
          return smax(d - r + (y > 3 ? 2.4 : 0), y - 5.4, 1);
        };
      }
