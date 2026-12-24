      // -----------------------------------------------------------------------
      // Fish: nine species in one page. Each is one smooth body (rows of numbers) that is sliced into pieces, which turn sideways on cone pins printed in place,
      // so the fish wiggles as it swims. Fins are ribbed plates standing on the pieces; the belly or a fin of every piece stands on the bed.
      // The manta ray is flat instead: a disc with two jointed wings and a whip of small links.
      // -----------------------------------------------------------------------
      var WARDROBE = [RACK.hat, RACK.eyewear, RACK.neck, SLIM_BACK, RACK.tailwear];
      var KIND_NAMES = ['Clownfish', 'Blue tang', 'Betta', 'Goldfish', 'Angelfish', 'Koi', 'Manta ray', 'Hammerhead', 'Swordfish'], MANTA = 6;
      var PATTERNS = ['Species pattern', 'Plain', 'Bands', 'Stripes', 'Patches', 'Spots', 'Swoosh', 'Dark back'];
      var DORSALS = ['Species fin', 'None', 'Low ridge', 'Tall sail', 'Swept spike', 'Flowing'], DORSAL_FROM = [0, 0, 1, 3, 4, 2]; // whose back fin each choice borrows
      var TAILS = ['Species tail', 'Round fan', 'Forked', 'Crescent', 'Flowing veil', 'Swept fork', 'Sickle', 'Double veil'], TAIL_FROM = [0, 0, 5, 8, 2, 1, 7, 3];
      var MOUTHS = ['Little mouth', 'Big smile', 'Surprised'];
      var FIN_SIDES = ['Species fins', 'None', 'Small', 'Big'];

      // All in mm at 100% size, s running from the nose (0) to the tail.
      // rows: [s, belly, back, half width]. more: lumps joined to the head, [s, y, x (both sides), radii along x, y, s]. cuts: where the pins sit, the last one at the root
      // of the tail. eye: [s, y, size]. crown: where hats sit. mouth: [y, half width in radians, rise at the corners]. scales: [from, to, length, width].
      // top, low: fins on the back and under the body. pts: the outline, [back, up] from the anchor at (at, the back) or from the bed (low), o: where its rays start,
      // n: how many rays to a full turn, frill: how far the rays reach out, ride: the outline follows the back. tail: the same from the root, upper half only unless full.
      // zones: other colours on a fin: rim: a band along the edge, from: beyond this distance from the root (jag: along the rays), lead: a band along the front edge.
      // sides: pairs. stand: a fan beside the body, out, up: its direction in degrees. flat: a paddle that slopes down to the bed, ang: its angle to the body.
      // marks: the species pattern, [colour, shape in (s, y as part of the height, x)] by name, see markings().
      var KINDS = [
        { rows: [[0, 8.4, 12.4, 3], [1.4, 4.8, 16.4, 6.6], [4.4, 1.8, 20.2, 9.8], [9, 0, 23.6, 12.2], [16, -1, 26.6, 13.2], [24, -1, 27.6, 12.8], [33, -0.6, 25.8, 10.8], [42, 1.4, 22, 8.2], [49, 4.4, 18.6, 6.2], [54.4, 5.4, 17.6, 5.3], [61, 5.6, 17.4, 4.7]],
          cuts: [39.6, 53.4], eye: [8.6, 15.4, 0.9], crown: 13, mouth: [7.6, 0.62, 1.2], more: [[2, 9.4, 0, 4.4, 3, 3]],
          top: [{ at: 18.4, pts: [[-0.6, -4], [0.6, 2], [3, 6.4], [7.4, 9], [11.6, 8.2], [14, 4.4], [15, 0.6], [15, -4]], o: [7, -16], n: 60, frill: 0.3, ride: 1, zones: [{ c: 'edge', rim: 1.9, over: 1 }] }, { at: 35.4, pts: [[0, -4], [1, 4.4], [4.4, 7.6], [8.4, 6.8], [11, 2.6], [12, -4]], o: [5, -14], n: 60, frill: 0.3, ride: 1, zones: [{ c: 'edge', rim: 1.9, over: 1 }] }],
          low: [{ at: 36.4, pts: [[0, 8], [2, 1], [5, -2], [10, -2], [12.6, 1.6], [11, 6], [7, 9]], o: [4, 14], n: 46, frill: 0.2, zones: [{ c: 'edge', rim: 1.7 }] }],
          tail: { pts: [[-2, 4.6], [3, 6], [8, 9.4], [13, 11.8], [18, 11.4], [21.4, 8], [22.8, 3.4], [23, 0]], o: [-8, 0], n: 48, frill: 0.35, zones: [{ c: 'edge', rim: 2.3, after: 9 }] },
          sides: [{ k: 'stand', at: [21, 7.6], out: 42, up: 14, tilt: 14, len: 15, wide: 9, n: 34, zones: [{ c: 'edge', rim: 2, after: 7 }] }], marks: 'bands', bands: [[16.2, 2.7], [31, 2.5], [48.6, 2.1]] },
        { rows: [[0, 8.2, 11.2, 2.4], [1.6, 5.8, 14.6, 4.6], [5, 3, 20, 6.8], [10, 0.4, 26.4, 8.8], [17, -1, 31.4, 10], [26, -1, 33, 10], [35, 0, 30.6, 8.8], [43, 3.6, 25, 6.8], [49, 7.6, 20.4, 5.5], [54, 8.4, 19.6, 5], [60, 8.6, 19.4, 4.4]],
          cuts: [23, 37, 53], eye: [10.4, 17, 0.84], crown: 15, mouth: [8, 0.7, 1.3], more: [[1.8, 8.4, 0, 3.4, 2.6, 2.8]], gill: 17.5,
          top: [{ at: 13, pts: [[-1, -4], [2, 3.4], [7, 5.8], [14, 6.6], [22, 6.6], [29, 6], [33, 3.6], [34.4, -4]], par: 2.9, lean: 0.3, frill: 0.35, ride: 1, zones: [{ c: 'edge', rim: 1.8, over: 1.4 }] }],
          low: [{ at: 28, pts: [[0, 6], [3, -2], [20, -2], [24.6, 2.4], [25, 7], [21.4, 11], [10, 11]], par: 2.9, lean: -0.6, frill: 0.2, zones: [{ c: 'edge', rim: 1.8 }] }],
          tail: { pts: [[-2, 4.6], [3, 6.4], [9, 11], [15, 16.4], [20, 20], [22.4, 19.4], [21.4, 14], [19.6, 6], [19, 0]], o: [-7, 0], n: 48, frill: 0.2, zones: [{ c: 'edge', lead: 2.7 }] },
          sides: [{ k: 'stand', at: [24.6, 10.6], out: 46, up: 24, tilt: 8, len: 13.4, wide: 6.6, n: 34, paint: 'skin', zones: [{ c: 'tailHue', from: 13, jag: 0.6 }] }], marks: 'tang' },
        { rows: [[0, 5.4, 8.6, 2.6], [1.6, 3.4, 11.4, 5], [5, 1.6, 15, 6.8], [10, 0.2, 18.4, 8], [17, 0, 21.6, 8.4], [25, 2, 24, 8], [33, 6.6, 25.6, 6.9], [40, 11.4, 26, 5.8], [45, 14, 25.8, 5.3], [50, 14.4, 25.6, 4.8]],
          cuts: [21, 44], eye: [8.6, 11.2, 0.76], crown: 12.6, mouth: [6.4, 0.6, -1], more: [[1.4, 6.4, 0, 3.6, 2.4, 2.8]], scales: [13, 41, 3.7, 14],
          top: [{ at: 24, pts: [[-1, -3], [0, 7], [2.6, 15], [8, 20.6], [14, 23.4], [19.6, 23], [20, 16], [17.6, 8], [13.6, 1], [11, -4]], o: [2, -14], n: 58, frill: 1, zones: [{ c: 'mark', from: 22, jag: 2 }, { c: 'edge', from: 31, jag: 2, back: 1 }] }],
          low: [{ at: 21, pts: [[0, 5], [2, 1], [6, -2], [18, -2], [29, -2], [33, 1.6], [28, 8], [22, 15], [12, 12]], o: [8, 24], n: 58, frill: 0.8, paint: 'skin', zones: [{ c: 'mark', from: 16, jag: 1.6 }, { c: 'edge', from: 19.6, jag: 1.6 }] }],
          tail: { pts: [[-2, 4.6], [2, 9], [4.6, 17], [8, 23.6], [14, 27], [21, 26], [27.6, 20], [31.4, 11], [32.6, 0]], o: [-3, 0], n: 30, frill: 1.4, zones: [{ c: 'mark', from: 20.5, tilt: 0.12, jag: 2.6 }, { c: 'edge', from: 25.4, tilt: 0.16, jag: 2.4 }] },
          sides: [{ k: 'stand', at: [16.4, 8.6], out: 48, up: 22, tilt: 6, len: 12, wide: 6.6, n: 30, frill: 0.6, paint: 'skin', zones: [{ c: 'mark', from: 12, jag: 1.2 }] }, { k: 'stand', at: [13.6, 4.4], out: 58, up: -10, tilt: 34, len: 19, wide: 5, n: 34, slim: 1, paint: 'skin', zones: [{ c: 'mark', from: 17, jag: 1.6 }] }], marks: 'betta' },
        { rows: [[0, 6.8, 10.6, 3], [1.4, 4.4, 14, 6.4], [5, 1.6, 19.2, 10.4], [10, -0.4, 23.2, 13], [17, -1, 26.4, 14], [24, -0.6, 27.6, 12.8], [31, 2, 27.2, 9.8], [37, 6.6, 25.6, 7.2], [42, 10, 24, 5.8], [47, 11, 23.4, 5.2], [52, 11.2, 23.2, 4.6]],
          cuts: [24.6, 41], eye: [7.6, 13.2, 1], crown: 12, mouth: [7.2, 0.42, 0.7], more: [[1.2, 7.6, 0, 4.4, 2.6, 2.6]], scales: [16, 40, 4.6, 17],
          top: [{ at: 21, pts: [[-0.6, -4], [0.8, 6], [3, 12], [5.8, 14.6], [8, 13], [11, 10.4], [14, 6.4], [15, 1], [14, -5]], o: [5, -16], n: 58, frill: 0.5 }],
          low: [{ at: 28, pts: [[0, 8], [2, 0], [6, -2], [11, -1.6], [13.6, 2], [11, 8]], o: [2, 14], n: 40, frill: 0.4 }],
          tail: { full: 1, splay: 21, pts: [[-2, 4.6], [3, 9], [7, 17], [12, 25], [17, 29], [21, 28.6], [23, 24], [21.4, 17], [18, 9], [17, 2], [20, -5], [23.6, -12], [22, -17.4], [15, -17], [8, -12], [2, -6.6], [-2, -4.6]], o: [-5, 0], n: 44, frill: 0.7, zones: [{ c: 'edge', from: 25, jag: 2 }] },
          sides: [{ k: 'flat', at: 13.6, ang: 56, len: 19, wide: 7, hr: 8 }, { k: 'flat', at: 29, ang: 52, len: 13, wide: 5.6, hr: 6 }], marks: 'gold' },
        { rows: [[0, 11.4, 14.8, 2.4], [1.6, 9, 18.4, 4.2], [5, 6, 24, 6], [10, 3, 31, 7.6], [16, 1.2, 36.4, 8.5], [23, 1, 38, 8.4], [30, 4, 34.4, 7.4], [36, 9, 28.4, 6], [41, 12.4, 24.6, 5.3], [46, 12.8, 24.2, 4.8]],
          cuts: [22, 40], eye: [8.4, 16.6, 0.8], crown: 12.4, mouth: [12.4, 0.56, 0.5], more: [[1.2, 12.6, 0, 3.4, 2.6, 2.6]],
          top: [{ at: 17, pts: [[-0.6, -5], [1.6, 5], [6, 15], [13.4, 25], [23, 33.4], [26, 34], [24, 28], [20, 18], [17.4, 8], [16.8, -1], [15.4, -9]], o: [4, -14], n: 60, frill: 0.25, zones: [{ c: 'mark', between: [[6.4, 0], [17.8, 24], 2.2] }, { c: 'mark2', between: [[11.4, 0], [21.8, 24], 2.1] }] }],
          low: [{ at: 22, pts: [[0, 8], [3, 1], [9, -2], [22, -2], [33, -1.4], [36, 1.4], [28, 4.4], [21, 9], [15, 15]], o: [2, 18], n: 60, frill: 0.25, zones: [{ c: 'mark2', between: [[9, 5], [27, 0.4], 1.6] }, { c: 'mark', between: [[13, 9], [30, 2.6], 1.5] }] }],
          tail: { pts: [[-2, 4.6], [3, 8], [9, 14], [14, 19], [17.4, 20.4], [18.4, 17], [16.6, 9], [15.8, 0]], o: [-8, 0], n: 46, frill: 0.4, zones: [{ c: 'mark', from: 10.6, jag: 1 }, { c: 'edge', from: 15.4, jag: 1 }] },
          sides: [{ k: 'stand', at: [12.6, 13], out: 46, up: 38, tilt: 0, len: 14.4, wide: 5.6, n: 34, slim: 1, paint: 'mark2' }, { k: 'stand', at: [11, 5.6], out: 66, up: -24, tilt: 30, len: 15.4, wide: 5, n: 34, slim: 1, paint: 'skin' }], marks: 'angel' },
        { rows: [[0, 3.4, 8.2, 4], [1.4, 1.8, 10.6, 6.8], [5, 0, 14.4, 9.4], [11, -1, 18, 11], [19, -1, 20.4, 11.6], [29, -1, 20.6, 11], [39, -0.8, 18.8, 9.4], [49, 0.4, 16.4, 7.4], [57, 2, 14.8, 5.9], [63, 2.8, 14.2, 5.3], [69, 3, 14, 4.7]],
          cuts: [18.6, 33, 47, 62], eye: [8.6, 11.6, 0.86], crown: 12, mouth: [5.4, 0.7, 0.2], more: [[0, 5.4, 0, 6, 2.9, 3]], barbs: 1,
          top: [{ at: 21, pts: [[-1, -4], [1, 5], [3.4, 10.6], [5.4, 10.4], [8, 6.6], [14, 5.6], [20, 5], [23, 2.4], [23.6, -4]], o: [8, -22], n: 72, frill: 0.4, ride: 1, zones: [{ c: 'edge', between: [[4, 0], [6.4, 8], 1.4] }, { c: 'edge', between: [[14, 0], [16, 8], 1.4] }] }],
          low: [{ at: 49, pts: [[0, 6], [2, 0], [5, -2], [9, -1], [10, 2], [7, 7]], o: [2, 12], n: 40, frill: 0.2 }],
          tail: { pts: [[-2, 4.6], [3, 6.8], [9, 11.6], [15, 17], [19, 19.4], [21.4, 17.4], [19.6, 11], [16.6, 5], [15.4, 0]], o: [-6, 0], n: 50, frill: 0.4, zones: [{ c: 'edge', to: 14, jag: 2.4 }] },
          sides: [{ k: 'flat', at: 20, ang: 62, len: 19, wide: 6.4, hr: 6.6, zones: [{ c: 'edge', between: [[4, 0.4], [14, 1], 2.4] }] }, { k: 'flat', at: 37, ang: 54, len: 12, wide: 5, hr: 5.4 }], marks: 'koi' },
        { manta: 1, marks: 'manta', links: 6 },
        { rows: [[0, 3, 7, 3], [3, 1.4, 9, 6], [8, 0, 12, 8.4], [14, -1, 15.6, 10.2], [22, -1, 18.8, 11.6], [32, -1, 20, 11.6], [42, -1, 18.8, 10], [52, 0, 16, 7.8], [60, 1.8, 14, 6], [67, 2.8, 13.4, 5.3], [74, 3, 13, 4.6]],
          cuts: [27, 40.4, 53.4, 66], eye: [6.8, 5.4, 0.8], crown: 17, mouth: [3, 0.3, 0.3], hammer: 1, slits: 1,
          top: [{ at: 23, pts: [[-0.6, -4], [2, 4], [5, 12], [8, 18.4], [10.4, 19.4], [10.6, 14], [10.4, 7], [11.2, 1], [11, -5]], th: 1.5, plain: 1 }, { at: 51, pts: [[-1, -4], [1.6, 2], [4.4, 5.4], [6, 5], [6, 1.6], [6.6, -4]], th: 1.2, plain: 1 }],
          low: [{ at: 50.4, pts: [[-1, 6], [1, 0], [4, -2], [7.4, -1], [7, 5]], th: 1.2, plain: 1 }],
          tail: { full: 1, plain: 1, th: 1.5, pts: [[-2, 4.6], [3, 7.4], [7, 14], [10, 22], [13, 28], [16.4, 30], [17, 25], [15, 17], [12.6, 9], [11.4, 3], [13, -3], [14.6, -9], [13, -12], [8, -10], [3, -6.6], [-2, -4.6]] },
          sides: [{ k: 'flat', at: 27, ang: 64, len: 22, wide: 5.6, hr: 6.4, plain: 1 }, { k: 'flat', at: 40.4, ang: 56, len: 12, wide: 4.6, hr: 5, plain: 1 }], marks: 'none' },
        { rows: [[0, 4, 9, 3], [2.4, 2.4, 11.6, 5.4], [7, 0.4, 15.4, 8], [13, -1, 18.6, 9.8], [21, -1, 20, 10.4], [31, -1, 19, 9.6], [41, -0.2, 16.6, 8], [50, 1.6, 14.4, 6.2], [56, 2.8, 13.6, 5.4], [63, 3, 13.4, 4.7]],
          cuts: [17.6, 31, 44, 56], eye: [8, 11.4, 0.86], crown: 12.4, mouth: [5.4, 0.62, 1.4, 0.74], bill: 28,
          top: [{ at: 19, pts: [[-1, -4], [0, 5], [2.6, 12], [7, 18], [11, 20.6], [12.6, 19.6], [11, 14], [11.4, 8.6], [15, 5], [21, 2.4], [22, -2], [18, -5]], o: [3, -9], n: 44, frill: 0.3, zones: [{ c: 'edge', lead: 2.8 }] }, { at: 48, pts: [[-1, -4], [1.4, 2], [4, 5], [5.6, 4.6], [5.6, 1], [6, -4]], plain: 1, paint: 'edge' }],
          low: [{ at: 47, pts: [[-1, 6], [1, 0], [4, -2], [7, -1], [6.4, 5]], plain: 1 }],
          tail: { pts: [[-2, 4.4], [3, 6.6], [7, 12], [10.4, 19], [13.4, 24.4], [15.6, 25], [15.4, 20], [13, 12], [11, 5], [10.4, 0]], o: [-8, 0], n: 46, frill: 0.3, zones: [{ c: 'edge', lead: 2.8 }] },
          sides: [{ k: 'flat', at: 19, ang: 62, len: 21, wide: 5.4, hr: 6, zones: [{ c: 'edge', lead: 2.2 }] }, { k: 'flat', at: 36, ang: 54, len: 11, wide: 4.2, hr: 5 }], marks: 'back' }
      ];

      // Smooth value k of rows sorted by their first number, monotone between them.
      function curve(pts, t, k) {
        var n = pts.length, i = 0;
        if (t <= pts[0][0]) return pts[0][k];
        if (t >= pts[n - 1][0]) return pts[n - 1][k];
        while (t > pts[i + 1][0]) i++;
        function slope(j) {
          if (j <= 0) return (pts[1][k] - pts[0][k]) / (pts[1][0] - pts[0][0]);
          if (j >= n - 1) return (pts[n - 1][k] - pts[n - 2][k]) / (pts[n - 1][0] - pts[n - 2][0]);
          var a = (pts[j][k] - pts[j - 1][k]) / (pts[j][0] - pts[j - 1][0]), b = (pts[j + 1][k] - pts[j][k]) / (pts[j + 1][0] - pts[j][0]);
          return a * b <= 0 ? 0 : (a + b) / 2;
        }
        var a = pts[i], b = pts[i + 1], d = b[0] - a[0], u = (t - a[0]) / d, u2 = u * u, u3 = u2 * u;
        return (2 * u3 - 3 * u2 + 1) * a[k] + (u3 - 2 * u2 + u) * d * slope(i) + (-2 * u3 + 3 * u2) * b[k] + (u3 - u2) * d * slope(i + 1);
      }
      function kindOf(p) { return KINDS[clamp(Math.round(p.kind), 0, KINDS.length - 1)]; }

      // The sizes for the current sliders, in mm at 100% size. The middle of the crown is at z = 0 with the nose in front; the pieces behind it are links with the pin that
      // holds them at their origin and their own z running towards the tail.
      function layout(p) {
        var K = kindOf(p), L = { g: clamp(p.gap / (p.size / 100), 0.32, 0.52), K: K, chin: 0, links: [], wreath: true, hs: p.headSize / 100 }, g = L.g, hs = L.hs, ck = p.chub / 100, tk = p.tall / 100, n = Math.round(p.links);
        if (K.manta) return mantaLayout(p, L);
        var cuts = K.cuts.slice(), root = cuts.pop(), c0 = cuts[0], stretch = 1, i;
        if (n && n - 1 !== cuts.length) { // more or fewer links than the species has: spread them out, and make the body longer when they need the room
          stretch = Math.max(1, (13.6 * (n - 2) + 14.4) / (root - c0));
          for (cuts = [], i = 0; i < n - 1; i++) cuts.push(c0 + (root - c0) * i / (n - 1));
        }
        L.st = function (s) { return s <= c0 ? s : c0 + (s - c0) * stretch; }; // from the species' own s to this body's
        L.us = function (s) { return s <= c0 ? s : c0 + (s - c0) / stretch; };
        var N = 4 * (K.rows[K.rows.length - 1][0] + 2), T = [[], [], [], []];
        for (i = 0; i <= N; i++) {
          var s = i / 4, u = clamp(s / c0, 0, 1), m = lerp(hs, 1, u * u * (3 - 2 * u));
          T[0].push(curve(K.rows, s, 1) * tk * m); T[1].push(curve(K.rows, s, 2) * tk * m); T[2].push(curve(K.rows, s, 3) * ck * m);
        }
        for (i = 0; i <= N; i++) { var a = Math.max(i - 1, 0), b = Math.min(i + 1, N), k = 2 / (b - a) * 2, sl = Math.max(Math.abs(T[1][b] - T[1][a]), Math.abs(T[0][b] - T[0][a]), Math.abs(T[2][b] - T[2][a])) * k / 1; T[3].push(1 / Math.sqrt(1 + sl * sl)); }
        function look(k) { var v = T[k]; return function (s) { var q = clamp(L.us(s) * 4, 0, N - 0.001), j = q | 0; return v[j] + (v[j + 1] - v[j]) * (q - j); }; }
        L.lo = look(0); L.hi = look(1); L.w = look(2); L.steep = look(3); L.tk = tk;
        L.J = cuts.concat([root]).map(L.st); L.R = []; L.face = []; L.mid = [];
        L.J.forEach(function (J, j) {
          var R = clamp(Math.min(L.w(J), L.w(J - 4)) - g - 1.4, 3, 4.4); if (j === L.J.length - 1) R = 3.9; // the knuckle at the root of the tail makes room for it
          L.R.push(R); L.face.push(J - R - 1.1); L.mid.push(Math.max((Math.max(L.lo(J), 0) + L.hi(J)) / 2, R + 0.6));
        });
        L.end = L.st(K.rows[K.rows.length - 1][0]); L.crown = K.crown;
        L.J.forEach(function (J, j) {
          var next = L.J[j + 1], to = next ? L.face[j + 1] : L.end, m = (L.face[j] + to) / 2;
          L.links.push({ r: L.R[j], w: L.w(m), h: L.hi(m), from: L.face[j] - J, next: next ? next - J : 0, to: to - J });
        });
        L.chain = L.J.map(function (J) { return { x: 0, z: K.crown - J, turn: Math.PI, bend: 0 }; });
        L.end0 = L.J[0] - K.crown; L.top = L.hi(K.crown); L.topY = L.top; L.hk = 0.74 * clamp(L.w(K.crown) / 13.6, 0.62, 0.95) * hs;
        L.hr = [L.w(K.crown), L.top / 2, 11]; L.hc = [0, L.top / 2, 0]; L.reach = L.end0 + K.crown + (K.bill || 0);
        return L;
      }

      function buildFish(p, draft) {
        var L = layout(p), K = L.K, g = L.g, hs = L.hs, R = new Rig(draft ? 1.2 : 0.6), S = new Rig(draft ? 1.2 : 0.6), fine = draft ? 1 : 0.5, plate = draft ? 0.8 : 0.42, i;
        var C = {}; ['skin', 'mark', 'mark2', 'fin', 'tailHue', 'edge'].forEach(function (k) { C[k] = COLORS[Math.round(p[k])][1]; });
        function col(slot, trim) { return itemColor(WARDROBE, p, slot, trim); }
        var base = [p.size, p.gap, p.chub, p.tall, p.kind, p.links, p.headSize, draft ? 1 : 0].join(',');
        function key() { R.key = [base].concat(Array.prototype.slice.call(arguments).map(function (k) { return p[k]; })).join(','); }
        if (K.manta) return buildManta(p, draft, L, { R: R, S: S, C: C, col: col, base: base, key: key, fine: fine });
        var J = L.J, n = J.length, sl = 0.24, fk = 1 / Math.sqrt(1 + sl * sl);

        // ---- the whole body, before it is sliced: s runs back from the nose ----
        var lumps = (K.more || []).map(function (q) { return [q[0], q[1] * hs * L.tk, q[2] * hs, q[3] * hs, q[4] * hs, q[5] * hs]; }), chk = p.cheeks / 100;
        var cheek = K.hammer ? null : [K.eye[0] - 1, K.eye[1] * hs * L.tk - 6.4 * hs * K.eye[2]];
        function scale(x, y, s) { // overlapping scales: each row ends in a line of arches, a little raised at the end
          var q = K.scales, u = L.us(s), fade = clamp((u - q[0]) / 3, 0, 1) * clamp((q[1] - u) / 3, 0, 1);
          if (!fade) return 0;
          var yc = (L.lo(s) + L.hi(s)) / 2, arc = Math.atan2(x, y - yc) / TAU * q[3], k = Math.floor(u / q[2]) - 1, e;
          for (; ; k++) { e = (k + 0.62 * Math.sqrt(Math.max(1 - 4 * Math.pow(((arc + (k & 1) / 2) % 1 + 1.5) % 1 - 0.5, 2), 0))) * q[2]; if (e >= u) break; }
          return 0.75 * fade * (1 - clamp((e - u) / q[2], 0, 1));
        }
        function hammer(x, y, s) {
          var X = Math.abs(x) / hs, c = 7.4 + 0.009 * X * X + 0.7 * Math.cos(X * 0.42), end = 1 + 0.16 * Math.exp(-(X - 19) * (X - 19) / 10), q = Math.hypot((s - c) / (6.4 * end), (y / hs - 4.9) / (4.7 * end));
          return (Math.pow(Math.pow(q, 2.6) + Math.pow(X / 23, 7), 1 / 2.6) - 1) * 4.2 * hs * 0.85;
        }
        function plain(x, y, s) {
          var lo = L.lo(s), hi = L.hi(s), w = L.w(s), h = (hi - lo) / 2, d = (Math.hypot(x / w, (y - lo - h) / h) - 1) * Math.min(w, h) * 0.95 * L.steep(s);
          if (s < 0) d = Math.max(d, 0) - s * 0.9 - 0.1;
          return d;
        }
        function body(x, y, s) {
          var d = plain(x, y, s);
          if (s < 26) {
            lumps.forEach(function (q) { d = smin(d, ell([0, q[1], q[0]], [q[3], q[4], q[5]])(x, y, s), 2.4); });
            if (K.hammer) d = smin(d, hammer(x, y, s), 7);
            if (cheek) d = smin(d, ell([L.w(cheek[0]) * 0.52, cheek[1], cheek[0]], [6 * hs, 4.6 * hs, 6 * hs])(Math.abs(x), y, s) + 1.4 - 1.6 * chk, 3.6);
            if (K.gill) { var gs = L.st(K.gill) + 1.6 - 0.02 * Math.pow(y - 13, 2); d += y > 3 && y < 24 ? 0.6 * Math.exp(-Math.pow((s - gs) / 0.55, 2)) : 0; }
            if (K.slits && s > 12) [14.4, 16.4, 18.4].forEach(function (q) { d += 0.8 * Math.exp(-Math.pow((s - q - (y - 9) * 0.2) / 0.5, 2) - Math.pow((y - 9.6) / 3.2, 4)); });
          }
          if (K.bill) d = smin(d, any([cap([0, 6.6 * hs, 4], [0, 2.6, -K.bill], 4.4 * hs, 1.1), cap([0, 4.8 * hs, 4], [0, 1.5, -K.bill * 0.8], 3.6 * hs, 1.1)], 1)(x, y, s), 4);
          return d;
        }
        function skinny(x, y, s) { var d = body(x, y, s); return K.scales && d < 2.5 ? d + 0.3 - scale(x, y, s) : d; }

        // ---- pins and gaps. Piece 0 is the head, piece k hangs on pin k - 1 ----
        var pins = J.map(function (q, j) { return conePin([0, L.mid[j], 0], L.R[j], Math.min(g, 0.55)); });
        function pinned(f, j) { return function (x, y, s) { return f(x, y, J[j] - s); }; }
        function front(k) { var f = L.face[k - 1]; return function (x, y, s) { return (f + g / 2 + sl * Math.abs(x) - s) * fk; }; } // positive: not part of piece k
        function rear(k) { var f = L.face[k]; return function (x, y, s) { return s - f + g / 2; }; }
        function hollow(k) { return k ? [[own(k, pinned(pins[k - 1].cut, k - 1)), 0.3]] : []; } // room for the pin of the piece in front
        function bone(k) { return k ? 'link' + (k - 1) : 'head'; }
        function rig(k) { return k ? S : R; }
        function own(k, f) { return k ? function (x, y, z) { return f(x, y, J[k - 1] + z); } : function (x, y, z) { return f(-x, y, K.crown - z); }; } // from the body's axes to the piece's own
        function box(k, X, y0, y1, s0, s1, o) { return Object.assign({ box: k ? [[-X, y0, s0 - J[k - 1]], [X, y1, s1 - J[k - 1]]] : [[-X, y0, K.crown - s1], [X, y1, K.crown - s0]] }, o); }
        function span(k) { return [k ? L.face[k - 1] : -(K.bill || 0) - 4, k < n ? L.face[k] : L.end + 1]; }

        // ---- fins ----
        var made = [], dk = Math.round(p.dorsal), qk = Math.round(p.pectoral), wk = Math.round(p.tail), ts = p.tailSize / 100, me = clamp(Math.round(p.kind), 0, KINDS.length - 1);
        // One plate. out(a, b): outline, ray(a, b): 0..1 on the ribs, at(x, y, s): [a, b, distance from the middle of the plate].
        function shape(F) { // the outline with its ribs, in the fin's own axes
          var o2 = curvy(F.pts), o = F.o || [0, 0], f = F.frill || 0;
          var ray = F.plain ? function () { return 0.5; } : F.par ? function (a, b) { return 0.5 + 0.5 * Math.cos((a - F.lean * b) * TAU / F.par); } : function (a, b) { return 0.5 + 0.5 * Math.cos(Math.atan2(b - o[1], a - o[0]) * F.n); };
          return { ray: ray, d: function (a, b) { var d = o2(a, b); return f && d > -5 ? d + f * (0.6 - ray(a, b)) * clamp(1 + d / 5, 0, 1) : d; }, r: function (a, b) { return Math.hypot(a - (F.tailRoot ? 0 : o[0]), b - (F.tailRoot ? 0 : o[1])); } };
        }
        function zoneOf(F, Q, z) { // negative where the fin has this colour
          var line = z.lead && F.pts.slice(0, F.pts.reduce(function (m, q, j) { return q[1] > F.pts[m][1] ? j : m; }, 0) + 1);
          return function (a, b) {
            var jag = z.jag ? z.jag * (Q.ray(a, b) - 0.5) * 2 : 0;
            if (z.lead) { var m = 99, v = F.low && !F.full ? b : Math.abs(b); if (F.full || F.sided) v = b; for (var j = 1; j < line.length; j++) { var A = line[j - 1], B = line[j], dx = B[0] - A[0], dy = B[1] - A[1], t = clamp(((a - A[0]) * dx + (v - A[1]) * dy) / (dx * dx + dy * dy), 0, 1); m = Math.min(m, Math.hypot(a - A[0] - t * dx, v - A[1] - t * dy)); } return m - z.lead; }
            if (z.between) { var P = z.between[0], E = z.between[1], ex = E[0] - P[0], ey = E[1] - P[1], el = Math.hypot(ex, ey), tt = ((a - P[0]) * ex + (b - P[1]) * ey) / el; return Math.max(Math.abs((a - P[0]) * ey - (b - P[1]) * ex) / el - z.between[2] * clamp(1.2 - 0.5 * tt / el, 0.4, 1.2), -tt - 6); }
            if (z.to) return Q.r(a, b) - z.to - jag;
            if (z.from) return Math.max(z.from + (z.tilt || 0) * b - Q.r(a, b) - jag, z.back ? 15 - a - jag : -99);
            var d = z.rim ? -z.rim - Q.d(a, b) : z.over - b - jag;
            return Math.max(d, z.rim && z.over ? z.over - b : -99, z.after ? z.after - a : -99);
          };
        }
        function zonesOf(F, Q) { // where two overlap, the later one wins
          var l = (F.zones || []).map(function (z) { return [z.c, zoneOf(F, Q, z)]; });
          return l.map(function (z, j) { var over = l.slice(j + 1); return [z[0], over.length ? function (a, b) { var d = z[1](a, b); over.forEach(function (q) { d = Math.max(d, -q[1](a, b)); }); return d; } : z[1]]; });
        }
        // Adds a plate to every piece it lies on. at gives the plate's own coordinates of a point.
        function addFin(name, F, at, from, to, X, y0, y1, paint, o) {
          var Q = shape(F), t0 = F.th || 0.85, t1 = F.plain ? 0 : 0.42;
          function solid(extra) { return function (x, y, s) { var q = at(x, y, s), d = Q.d(q[0], q[1]); if (d > 3) return d * 0.8; var half = t0 + t1 * Q.ray(q[0], q[1]) + 1.3 * clamp(-d / 3, 0, 1) * Math.exp(-Math.max(q[3] === undefined ? 9 : q[3], 0) / 2) + (F.plain ? 0.9 * (1 - Math.exp(Math.min(d, 0) / 3.4)) : 0); return smax(d * 0.9 - extra, Math.abs(q[2]) - half - extra, 0.8); }; }
          var skin = solid(0), over = solid(0.13), zones = zonesOf(F, Q);
          for (var k = 0; k <= n; k++) {
            if (o.only !== undefined && o.only !== k) continue;
            if (o.last < k) continue;
            var a = o.only === undefined ? Math.max(span(k)[0], from) : from, b = o.only === undefined && k !== o.last ? Math.min(span(k)[1], to) : to;
            if (b - a < 1.2) continue;
            var r = rig(k), id = bone(k), was = r.bones[id].cuts, bx = box(k, X, y0, y1, a - 1, b + 1, { cell: plate, reach: 0.9 });
            if (o.cuts && (o.only === k || o.last === k)) r.bones[id].cuts = o.cuts(k).map(function (f) { return [own(k, f), 0]; }).concat(hollow(k));
            r.key = [base, me, p.dorsal, p.tail, p.tailSize, p.pectoral, name].join(',');
            r.add(id, name + (k || 'Head'), own(k, skin), paint, bx);
            zones.forEach(function (z, j) { r.add(id, name + 'Rim' + (j ? 'B' : '') + (k || 'Head'), own(k, function (x, y, s) { var q = at(x, y, s); return Math.max(over(x, y, s), z[1](q[0], q[1])); }), C[z[0]], bx); });
            r.bones[id].cuts = was;
          }
        }
        function paintOf(F, d) { return C[F.paint || d]; }
        function backFins() {
          if (dk === 1) return;
          var from = dk ? KINDS[DORSAL_FROM[dk]] : K, shift = dk ? L.us(L.J[0]) - from.cuts[0] : 0;
          (dk ? from.top : K.top).forEach(function (F, j) {
            var s0 = F.at + shift, y0 = L.hi(L.st(s0)), end = F.pts.reduce(function (m, q) { return Math.max(m, q[0]); }, 0), high = F.pts.reduce(function (m, q) { return Math.max(m, q[1]); }, 0);
            var Q = shape(F), foot = end, k = 0; // the piece that holds the back end of its foot also holds what leans out behind that
            while (foot > 1 && Q.d(foot, 0.6) > -0.8) foot -= 0.2;
            while (k < n && L.st(s0 + foot) - 1.6 > L.face[k]) k++;
            addFin('dorsal' + (j ? 'B' : ''), F, function (x, y, s) { var u = L.us(s), top = L.hi(s); return [u - s0, F.ride ? y - top : y - y0, x, y - top]; }, L.st(s0 - 1), L.st(s0 + end + 1), 5, y0 * 0.5, Math.max(y0, L.hi(L.st(s0 + end / 2))) + high + 3, paintOf(F, 'fin'), { last: k, cuts: function (k) { return (k ? [front(k)] : []).concat(k < n ? [function (x, y, s) { return Math.min(rear(k)(x, y, s), g + 1.5 + 0.2 * Math.max(s - L.face[k], 0) - body(x, y, s)); }] : []); } });
          });
          if (dk) return;
        }
        function lowFins() {
          (K.low || []).forEach(function (F) {
            var end = F.pts.reduce(function (m, q) { return Math.max(m, q[0]); }, 0);
            F = Object.assign({ low: 1 }, F);
            addFin('anal', F, function (x, y, s) { return [L.us(s) - F.at, y / L.tk, x, L.lo(s) - y]; }, L.st(F.at - 1), L.st(F.at + end + 1), 4.5, 0, 18 * L.tk, paintOf(F, 'fin'), {});
          });
        }
        function tailFin() {
          var F = Object.assign({}, wk ? KINDS[TAIL_FROM[wk]].tail : K.tail, { tailRoot: 1 }), yr = L.mid[n - 1], s0 = J[n - 1] + 4.4, a = (F.splay || 0) * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
          if (!F.full) F.pts = F.pts.concat(F.pts.slice(0, -1).reverse().map(function (q) { return [q[0], -q[1]]; }));
          var far = F.pts.reduce(function (m, q) { return [Math.max(m[0], q[0]), Math.max(m[1], q[1])]; }, [0, 0]);
          var one = function (sg) { return function (x, y, s) { var u = (s - s0) / ts, v = (y - yr) / ts, X = x / ts; return [u * ca + sg * X * sa, v, (X * ca - sg * u * sa) * ts, u * ts]; }; };
          (a ? [-1, 1] : [0]).forEach(function (sg) { addFin('tail' + (sg < 0 ? 'B' : ''), F, one(sg), s0 - 3, s0 + far[0] * ts + 2, a ? (far[0] * sa + 4) * ts : 4, 0, yr + far[1] * ts + 3, paintOf(F, 'tailHue'), { only: n }); });
        }
        // Keeps a side fin of piece k off the pieces next to it, however they turn.
        function clearOf(k) {
          var l = [];
          if (k) l.push(function (x, y, s) { return Math.min(L.face[k - 1] + g / 2 + sl * Math.abs(x) - s, g + 1.5 - body(x, y, s)); });
          if (k < n) l.push(function (x, y, s) { return Math.min(s - L.face[k] + g / 2, g + 1.6 + 0.12 * Math.max(s - L.face[k], 0) - body(x, y, s)); });
          return l;
        }
        function sideFins() {
          if (qk === 1) return;
          var size = qk === 2 ? 0.8 : qk === 3 ? 1.25 : 1;
          K.sides.forEach(function (F, j) {
            var s0 = L.st(F.k === 'flat' ? F.at : F.at[0]), k = 0, len = F.len * size, wide = F.wide * size, nm = 'pect' + (j ? 'B' : '');
            while (k < n && s0 > L.face[k]) k++;
            if (F.k === 'stand') {
              var o = F.out * Math.PI / 180, e = F.up * Math.PI / 180, ti = F.tilt * Math.PI / 180, y0 = F.at[1] * L.tk, x0 = 0;
              while (x0 < 20 && body(x0, y0, s0) < 0) x0 += 0.2;
              x0 -= 1;
              var fan = F.slim ? [[-3, 1.6], [1, 2.4], [5, 4.6], [9, 6.4], [12, 5.6], [14.4, 2.4], [14.8, 0]] : [[-3, 1.6], [1, 2.6], [5, 5.6], [9, 8], [12, 7.6], [14.2, 4], [14.8, 0]], kw = wide / (F.slim ? 6.4 : 8), kl = len / 14.8;
              fan = fan.concat(fan.slice(0, -1).reverse().map(function (q) { return [q[0], -q[1] * (F.slim ? 0.7 : 1)]; })).map(function (q) { return [q[0] * kl, q[1] * kw]; });
              var G = Object.assign({ o: [-6 * kl, 0], frill: 0.3 }, F, { pts: fan, tailRoot: 0 });
              [-1, 1].forEach(function (sg) {
                var A = [sg * Math.sin(o) * Math.cos(e), Math.sin(e), Math.cos(o) * Math.cos(e)], U = [sg * Math.sin(ti), Math.cos(ti), 0], dot = A[0] * U[0] + A[1] * U[1], B = [U[0] - A[0] * dot, U[1] - A[1] * dot, -A[2] * dot], bl = Math.hypot(B[0], B[1], B[2]);
                B = B.map(function (v) { return v / bl; });
                var N = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]];
                addFin(nm + (sg < 0 ? 'L' : 'R'), G, function (x, y, s) { x -= sg * x0; y -= y0; s -= s0; var a = x * A[0] + y * A[1] + s * A[2]; return [a, x * B[0] + y * B[1] + s * B[2], x * N[0] + y * N[1] + s * N[2], a - 0.6]; },
                  s0 - 5, s0 + len + 3, x0 + len + 4, Math.max(y0 - len, 0), y0 + len + 3, paintOf(F, 'fin'), { only: k, cuts: clearOf });
              });
            } else {
              var an = F.ang * Math.PI / 180, sn = Math.sin(an), cs = Math.cos(an), X = 0, kl2 = len / 20, kw2 = wide / 7;
              while (X < 24 && body(X, 5, s0) < 0) X += 0.2;
              X -= 1.4;
              var pts = [[-4, 3], [1, 4], [6, 6.4], [12, 7.2], [17, 5], [20, 0.6], [18.6, -2.6], [13, -4.6], [7, -4.6], [1, -3.6], [-4, -2.6]].map(function (q) { return [q[0] * kl2, q[1] * kw2]; });
              var FF = Object.assign({ o: [-8 * kl2, 0], n: 40, frill: F.plain ? 0 : 0.4, sided: 1 }, F, { pts: pts }), Q = shape(FF);
              var along = function (x, s) { return (x - X) * sn + (s - s0) * cs; }, across = function (x, s) { return (x - X) * cs - (s - s0) * sn; }, here = function (x, s) { return Q.d(along(x, s), across(x, s)); };
              var fin = slopingFin(here, along, len, F.hr, rod2([X, s0], [X + len * 0.55 * sn, s0 + len * 0.55 * cs], 2, 1.2), 1.2), rib = F.plain ? 0 : 0.5;
              var solid = function (x, y, s) { x = Math.abs(x); return fin.at(x, y - rib * Q.ray(along(x, s), across(x, s)), s); }, r = rig(k), id = bone(k), was = r.bones[id].cuts;
              r.bones[id].cuts = clearOf(k).map(function (f) { return [own(k, f), 0]; }).concat(hollow(k));
              r.key = [base, me, p.pectoral, nm].join(',');
              var bx = box(k, X + len * sn + 8, 0, F.hr + 7, s0 - 8, s0 + len * cs + 9, { cell: plate + 0.08, reach: 0.9 });
              r.add(id, nm + (k || 'Head'), own(k, solid), paintOf(F, 'fin'), bx);
              zonesOf(FF, Q).forEach(function (z) { r.add(id, nm + 'Rim' + (k || 'Head'), own(k, function (x, y, s) { var ax = Math.abs(x); return Math.max(solid(x, y, s) - 0.13, z[1](along(ax, s), across(ax, s))); }), C[z[0]], bx); });
              r.bones[id].cuts = was;
            }
          });
        }

        // ---- markings: negative inside the first / second colour ----
        var mark = markings(p, K, L);

        // ---- the pieces ----
        var X = K.hammer ? 27 * hs : L.R.reduce(function (m, q, j) { return Math.max(m, L.w(J[j]), L.w(K.crown)); }, 0) + 4, tops = Math.max.apply(null, K.rows.map(function (q) { return q[2]; })) * L.tk * Math.max(hs, 1) + 2, root = n - 1;
        var knuckle = ell([0, L.mid[root], J[root]], [L.R[root] + g + 1.5, L.R[root] + 2.8, L.R[root] + g + 2.2]);
        for (var k = 0; k <= n; k++) {
          var q = span(k), r = rig(k), cuts = [];
          if (k) cuts.push([own(k, front(k)), 0], hollow(k)[0]);
          if (k < n) cuts.push([own(k, rear(k)), 0]);
          r.bone(bone(k), 0, cuts);
          r.key = [base, p.cheeks].join(',');
          (function (k) {
            var f1 = k && front(k), f2 = k < n && rear(k);
            var f = function (x, y, s) {
              var d = skinny(x, y, s);
              if (k === n) d = smax(smin(d, knuckle(x, y, s), 1.6), s - L.end + 1, 3);
              if (k) d = smax(d, f1(x, y, s) + 0.1, 1.3);
              return k < n ? smax(d, f2(x, y, s) + 0.1, 1.3) : d;
            };
            r.add(bone(k), bone(k), own(k, f), C.skin, box(k, X, 0, tops + 2, q[0] - 1, k < n ? J[k] + L.R[k] + 1 : q[1] + 1, k < n ? { add: own(k, pinned(pins[k].pin(k ? Math.min(L.R[k] + 5.4, J[k] - J[k - 1] - L.R[k - 1] - g - 1) : L.R[k] + 5.4), k)) } : {}));
            r.key += ',' + [p.pattern, me].join(',');
            var at = r.bones[bone(k)].at, sb = box(k, X, 0, tops + 2, q[0] - 1, q[1] + 1, { cell: draft ? 0.9 : 0.48, reach: 1.4 });
            [0, 1].forEach(function (w) { if (!mark[w]) return; var m = own(k, mark[w]); r.add(bone(k), k ? (w ? 'markB' : 'mark') + k : w ? 'headEdge' : 'headMark', function (x, y, z) { return Math.max(at(x, y, z) - (w ? 0.34 : 0.24), m(x, y, z)); }, w ? C.mark2 : C.mark, sb); });
          })(k);
        }
        backFins(); lowFins(); tailFin(); sideFins();

        // ---- things worn on the links, drawn in the link's own axes ----
        L.links.forEach(function (a, i) {
          var id = 'link' + i, at = S.bones[id].at, last = n - 1, tip = i === last, top = function (z, x) { var y = a.h + 6; while (y > 0 && at(x || 0, y, z) > 0) y -= 0.1; return y; };
          a.front = own(i + 1, front(i + 1)); S.key = [base, p.cheeks, i].join(',');
          var c = { id: id, tip: tip, at: at, mid: lerp(a.from, a.to, tip ? 0.3 : 0.5), top: top, box: { box: [[-a.w - 9, 0, a.from - 1], [a.w + 9, a.h + 14, a.to + 1]], cell: fine } }, o = { col: col, fine: fine };
          if (i === 0 && J[0] < 28) collar(p, S, a, Object.assign({}, c, { mid: a.from + 4.4 }), o);
          if (p.saddle && !tip && Math.round(p.saddle) !== 2) slimWear(p, S, a, c, i, o);
          if (i > last - 4) tailWear(p, S, id, i, a, last, { col: col, fine: fine, mid: c.mid, top: top(c.mid) });
        });
        if (J[0] >= 28) { // the first joint is far back: things for the neck go round the head piece, behind the first white band
          var sn = 21.6, nk = { w: L.w(sn), h: L.hi(sn) }, nb = 'neck', hat = R.bones.head.at, nat = function (x, y, z) { return hat(-x, y, K.crown - sn - z); };
          S.bones[nb] = { id: nb, bed: 0, cuts: [], lying: false, skin: true, at: nat }; S.key = [base, p.cheeks, nb].join(',');
          collar(p, S, nk, { id: nb, mid: 0, at: nat, top: function (z, x) { var y = nk.h + 6; while (y > 0 && nat(x || 0, y, z) > 0) y -= 0.1; return y; }, box: { box: [[-nk.w - 9, 0, -9], [nk.w + 9, nk.h + 14, 9]], cell: fine } }, { col: col, fine: fine });
          S.entries.forEach(function (e) { if (e.bone === nb) R.entries.push({ bone: 'head', name: e.name, tris: placeRing(e.tris, { x: 0, z: K.crown - sn, turn: Math.PI }), color: e.color }); });
        }
        placeLinks(R, S, 'link', L.chain);
        L.links.forEach(function (a, i) { shareLink(R, S, 'link' + i, L.chain[i]); });

        // ---- the face ----
        var headF = own(0, body);
        fishFace(p, R, L, { skin: headF, C: C, key: key, draft: draft, W: X, nose: K.crown + (K.bill || 0) + 4 });
        if (K.barbs) {
          key('cheeks');
          R.add('head', 'whiskers', any([-1, 1].map(function (sg) { return path([[sg * 4.8 * hs, 4.6 * hs, K.crown - 1.8, 1.4], [sg * 7.6 * hs, 3.4 * hs, K.crown - 0.2, 1.25], [sg * 9.8 * hs, 1.7, K.crown + 0.8 * hs, 1.15], [sg * 11 * hs, 1, K.crown + 3 * hs, 1.05], [sg * 10.8 * hs, 1, K.crown + 5.6 * hs, 1]]); }), 0.5), C.skin, { box: [[-15 * hs, 0, K.crown - 6], [15 * hs, 9, K.crown + 13 * hs]], cell: plate, reach: 0.9 });
        }
        wearFish(p, R, L, { skin: headF, col: col, fine: fine, draft: draft, key: key, W: X });
        return { rig: R, L: L };
      }

      // The two colours of the pattern as shapes in (x, y, s), negative inside.
      function markings(p, K, L) {
        var kind = Math.round(p.pattern), name = kind ? [null, 'none', 'bands', 'stripes', 'koi', 'spots', 'tang', 'back'][kind] : K.marks, end = K.rows ? K.rows[K.rows.length - 1][0] : 60;
        function part(f) { return function (x, y, s) { var hi = L.hi(s), lo = Math.max(L.lo(s), 0); return f(L.us(s), (y - lo) / (hi - lo), x, y, hi - lo, s); }; }
        function near(s, v, h, l) { var d = 99; l.forEach(function (q) { d = Math.min(d, (Math.hypot((s - q[0]) / q[2], (v - q[1]) * h / q[3]) - 1) * Math.min(q[2], q[3])); }); return d; }
        if (name === 'bands') {
          var l = K.bands || [[end * 0.26, 2.4], [end * 0.54, 2.4], [end * 0.8, 2]], c = function (s, v) { var d = 99; l.forEach(function (q) { d = Math.min(d, Math.abs(s - q[0] + 6 * (v - 0.5) * (v - 0.5) - 1) - q[1]); }); return d; };
          return [part(c), part(function (s, v) { return Math.abs(c(s, v) - 0.1) - 0.62; })];
        }
        if (name === 'stripes' || name === 'angel') { // teal and orange stripes in turn
          var st = name === 'angel' ? [[[11, 1.9, 0], [23.6, 1.7, 0], [34, 1.5, 0]], [[15.4, 2, 0.5], [28.6, 1.3, 0]]] : [[[0.22, 1.7, 0], [0.5, 1.7, 0], [0.78, 1.6, 0]], [[0.36, 1.5, 0], [0.64, 1.5, 0]]].map(function (q) { return q.map(function (e) { return [e[0] * end, e[1], e[2]]; }); });
          return st.map(function (q) { return part(function (s, v, x, y, h) { var d = 99; q.forEach(function (e) { d = Math.min(d, Math.max(Math.abs(s - e[0] + 7 * (v - 0.5) * (v - 0.5) - 0.8) - e[1], (e[2] - v) * h)); }); return d; }); });
        }
        if (name === 'koi') { // patches, not the same on both sides. [s, across from the middle of the back, size]
          var spots = [[[0.15, 0, 6.6], [0.235, 1.25, 5.6], [0.25, -1.35, 5], [0.35, 0.1, 7.2], [0.41, 0.95, 5.4], [0.42, -1, 5.6], [0.63, 0.2, 6.2], [0.68, -0.9, 4.6], [0.86, 0.5, 4.8]], [[0.52, 0.75, 5.4], [0.53, -0.45, 4.4], [0.74, 1, 3.6], [0.79, -0.3, 4.2]]];
          return spots.map(function (l, w) { return part(function (s, v, x, y, h, S) {
            var a = Math.atan2(x, y - 0.4 * h) * (L.w(S) + 0.6 * h) / 2, d = 99;
            l.forEach(function (q, j) { var da = a - q[1] * (L.w(S) + 0.6 * h) / 2, ds = s - q[0] * end; d = Math.min(d, Math.hypot(ds, da) - q[2] * (1 + 0.16 * Math.sin(3 * Math.atan2(da, ds) + j * 2) + 0.07 * Math.sin(7 * Math.atan2(da, ds) + j))); });
            return d * 0.8;
          }); });
        }
        if (name === 'betta') return [part(function (s, v, x, y, h) { return Math.min(near(s, v, h, [[10.4, 1, 2.4, 3], [13, 0.96, 2.4, 2.6]]), near(s, v, h, [[34, 0.34, 11, 5], [24, 0.24, 6, 3]]) - 0.9 * Math.sin(s * 1.7) * Math.cos(y * 1.5)); }), null];
        if (name === 'spots') return [2, 1].map(function (r, w) { return part(function (s, v, x, y, h) { var d = 99; for (var i = 0; i < 6; i++) for (var j = 0; j < 3; j++) d = Math.min(d, Math.hypot(s - end * (0.2 + i * 0.13) - (j % 2) * 3.4, (v - 0.32 - 0.24 * j) * h) - r); return w ? d : d; }); });
        if (name === 'tang') { // a dark sweep from the eye to the tail with a light patch in it, light under the tail and on the forehead
          var u = 56 / end, patch = function (s, v, h) { return Math.min(near(s * u, v, h, [[30, 0.66, 9.4, 4.2], [41, 0.66, 5, 2.6]]), near(s * u, v, h, [[12.6, 1, 2.6, 7]]), Math.max((v - 0.36 - 0.03 * Math.sin(s)) * h, 29 - s * u)); };
          return [part(function (s, v, x, y, h) { var q = s * u, lo = 0.44 + 0.2 * Math.exp(-(q - 13) * (q - 13) / 30); return Math.max((lo - v) * h, 12.6 - q + 3 * (1 - v), -patch(s, v, h)); }), part(function (s, v, x, y, h) { return patch(s, v, h); })];
        }
        if (name === 'back' || name === 'gold') return [part(function (s, v, x, y, h) { var g = name === 'gold', q = g ? 0.6 + 0.09 * Math.sin(s * 0.42 + 1) + 0.03 * Math.sin(s * 1.5) : 0.56 + 0.035 * Math.sin(s * 0.9) + 0.03 * Math.sin(s * 2.1); return smax((q - v) * h * 0.8, ((g ? 9 : 11.6) + 10 * (1 - v) + 0.7 * Math.sin(x * 1.1) - s) * 0.7, 3); }), null];
        return [null, null];
      }

      // Eyes on the sides of the head, a mouth and cheeks. L.K.eye and L.K.mouth say where.
      function fishFace(p, R, L, o) {
        var K = L.K, hs = L.hs, C = o.C, f = o.skin, tk = L.tk || 1, ey = K.eye[1] * hs * tk, ez = K.crown - K.eye[0] - (p.eyeGap - 100) * 0.12, es = 0.94 * p.eyeSize / 100 * K.eye[2] * hs, st = Math.round(p.eyes), W = o.W, at = R.bones.head.at, dark = '#24222c';
        function flank(s, y, z) { // the skin seen from the side s
          var x = 34 * hs, v, e = 0.7;
          while (x > 0 && (v = f(s * x, y, z)) > 0) x -= Math.max(Math.min(v, 6) * 0.6, 0.05);
          x *= s;
          var n = [f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)], l = Math.hypot(n[0], n[1], n[2]) || 1;
          return { p: [x, y, z], n: [n[0] / l, n[1] / l, n[2] / l] };
        }
        var side = [-1, 1].map(function (s) { return K.eye[3] ? R.front('head', s * K.eye[3] * hs, ey) : flank(s, ey, ez); }); // on the sides of the head, or eye[3] mm out on its front
        function onSide(s, g, rz, lift) { return R.onFront.call({ front: function () { return side[s < 0 ? 0 : 1]; } }, 'head', g, 0, 0, rz, 1, lift); }
        function both2(g) { return any([g(-1), g(1)]); }
        var eb = { box: [[-W, Math.max(ey - 8 * es, 0), ez - 9 * es], [W, ey + 8 * es, ez + 9 * es]], cell: o.draft ? 0.8 : 0.42, reach: 1.6 };
        L.eye = [Math.abs(side[1].p[0]), ey];
        o.key('eyes', 'eyeSize', 'eyeGap', 'cheeks');
        if (st === 0 || st === 3) R.add('head', 'eyeWhite', both2(function (s) { return onSide(s, ell([s * 0.9 * es, 0.15 * es, 0], [4.8 * es, 5.2 * es, 1.35]), 0, 0.2); }), '#ffffff', eb);
        var eyes = eyeShapes({ onFront: function (b, g, x, y, rz) { var s = x < 0 ? -1 : 1; return onSide(s, function (a, b, c) { return g(a + s * 0.5 * es, b, c); }, rz, 0.7); } }, st, 1, ey, es * 0.98);
        R.add('head', 'eyes', any(eyes.ink), dark, eb);
        if (eyes.shine.length) R.add('head', 'shine', any(eyes.shine), '#ffffff', eb);
        // the mouth: a line round the front of the nose
        var m = Math.round(p.mouth), my = K.mouth[0] * hs * tk, w = K.mouth[1], up = K.mouth[2] * hs, nose = K.crown - 9 * hs, l = [], thin = { box: [[-W, 0, 0], [W, my + 8 * hs, o.nose]], cell: o.draft ? 0.8 : 0.4, reach: 1.4 };
        if (m === 1) { w *= 1.35; up = Math.max(up, 0.8) * 1.8; }
        o.key('mouth', 'cheeks');
        if (m === 2) R.add('head', 'mouth', R.onFront('head', ell([0, 0, 0], [1.9 * hs, 2.1 * hs, 0.9]), 0, my, 0), mix(C.skin, '#3a1016', 0.55), thin);
        else {
          var line = function (a, b) { for (var i = 0, l = []; i <= 12; i++) { var t = lerp(a, b, i / 12), q = R.around('head', my + up * Math.pow(Math.abs(t / Math.max(Math.abs(a), Math.abs(b))), 1.7), t, nose); l.push([q.p[0], q.p[1], q.p[2], 0.6]); } return path(l); };
          l = K.mouth[3] ? any([line(-w - K.mouth[3], -w), line(w, w + K.mouth[3])]) : line(-w, w); // a swordfish has a corner on each side of its bill
          R.add('head', 'mouth', function (x, y, z) { return Math.max(l(x, y, z), at(x, y, z) - 0.55); }, mix(C.skin, '#3a1016', 0.55), thin);
        }
        if (p.blush >= 1) { o.key('blush', 'cheeks'); R.add('head', 'blush', both2(function (s) { var q = flank(s, ey - 5.4 * es, ez - 1.6 * es); return R.onFront.call({ front: function () { return q; } }, 'head', ell([0, 0, 0], [2.2 * hs, 1.4 * hs, 0.75]), 0, 0, 0); }), '#ff8f9f', thin); }
      }
      function wearFish(p, R, L, o) {
        function onTop(b, z) { var y = 70; while (y > 0 && R.bones[b].at(0, y, z) > 0) y -= 0.1; return y; }
        var q = { col: o.col, skin: function (b, t) { var at = R.bones[b].at; return function (x, y, z) { return at(x, y, z) - t; }; }, fine: o.fine, draft: o.draft, key: o.key, onTop: onTop }, K = L.K;
        L.top = L.topY; 
        wearHead(Object.assign({}, p, { eyewear: 0 }), R, L, q);
        goggles(p, R, { skin: o.skin, ey: L.eye[1], ez: K.crown - K.eye[0] - (p.eyeGap - 100) * 0.12, k: 0.86 * K.eye[2] * L.hs, hk: 0.86 * K.eye[2] * L.hs, W: o.W, top: L.topY }, q);
        if (Math.round(p.saddle) === 2) { // butterfly wings on the middle link
          var i = Math.min(1, L.links.length - 2), a = L.links[i], z = L.chain[i].z - lerp(a.from, a.to, 0.5);
          q.key('saddle');
          backWings(p, R, { bone: 'link' + i, z: z }, q, 0.7);
        }
      }

      // ---- the manta ray: a flat disc, two wings of two links each and a whip of small links, all on ball joints on the bed ----
      function headed(f, x0, z0, a, r) { var q = around(f, a, r); return function (x, y, z) { return q(x - x0, y, z - z0); }; } // a function along +z, turned to heading a and moved r mm out from (x0, z0)
      function mantaLayout(p, L) {
        var hs = L.hs, ck = p.chub / 100, tk = p.tall / 100, n = Math.round(p.links) || L.K.links, l = L.links, i;
        L.K = Object.assign({}, L.K, { crown: 0, eye: [-14, 8.6, 0.84, 10.6], mouth: [4.8, 0.34, 0.9] });
        for (i = 0; i < n; i++) { var t = i / Math.max(n - 1, 1); l.push({ r: lerp(3.9, 3.7, t), w: lerp(7.6, 6.2, t) * ck, h: lerp(11.4, 9.8, t), wall: 2.6, slope: 0.34, lift: 0.04, round: 1, len: 14 }); }
        sizeLinks(l, L.g);
        L.r0 = 14 * hs; L.end0 = L.r0 + l[0].from; L.reach = L.end0 + 16 * hs; L.joint0 = hitch(l[0].from, l[0].r, L.g, 0);
        L.chain = runLinks(l, 0, -L.r0, Math.PI, function () { return 0; });
        L.wing = sizeLinks([{ r: 3.6, w: 13, h: 11 * tk, wall: 7, slope: 0.15, round: 1 }, { r: 3.4, w: 10, h: 9.6 * tk, slope: 0.15, len: 19, round: 1 }], L.g); L.wingJoint = hitch(L.wing[0].from, L.wing[0].r, L.g, 0);
        L.wings = [-1, 1].map(function (sd) { var h = sd * 97 / 180 * Math.PI; return { id: 'wing' + (sd < 0 ? 'L' : 'R'), s: sd, a: h, chain: runLinks(L.wing, sd * 10.4 * hs, -1 * hs, h, function () { return sd * 0.1; }) }; });
        L.hr = [15 * hs, 7.4 * hs * tk, 12 * hs]; L.hc = [0, 7 * hs * tk, -1 * hs]; L.topY = 14.4 * hs * tk; L.top = L.topY; L.hk = 0.62 * hs; L.tk = tk;
        return L;
      }
      function buildManta(p, draft, L, o) {
        var R = o.R, S = o.S, C = o.C, g = L.g, hs = L.hs, tk = L.tk, fine = o.fine, pat = Math.round(p.pattern), flat3 = 2.7;
        // the disc: domed on top, a wide mouth between two lobes that reach down to the bed in front
        var disc = any([ell([0, 5.6 * tk, -1], [17.4, 8.8 * tk, 17]), ell([0, 4.6 * tk, -11], [11, 8 * tk, 10]), ell([0, 5, 8.4], [12.4, 6.6, 8.6])], 4);
        var lobes = [-1, 1].map(function (s) { return path([[s * 10, 7, 9, 5.2], [s * 11, 5.4, 15.4, 3.8], [s * 10.4, 3.4, 20, 2.9], [s * 9.4, 2.4, 23, 2.4]]); }), gape = ell([0, 3.4, 21], [6.6, 6.4, 6.6]);
        var shape = function (x, y, z) { x /= hs; y /= hs; z /= hs; return smin(smax(disc(x, y, z), -gape(x, y, z), 2), any(lobes)(x, y, z), 3) * hs; };
        var wall = L.end0 - g / 2, sock = around(socket(L.joint0, L.links[0].r, g, true), Math.PI, L.r0), cuts = [[sock, 0.3], [function (x, y, z) { return -z - wall; }, 0]], head = shape;
        var hold = around(any([cuff(L.joint0, L.links[0].r, g), cap([0, 4, -4], [0, 4, L.links[0].from - 1.6], L.links[0].r + 2.6)], 1), Math.PI, L.r0);
        head = function (x, y, z) { return smin(shape(x, y, z), hold(x, y, z), 2.4); };
        var sides = L.wings.map(function (q) { // sockets for the wings, in a flat side
          var b = L.wing[0], c0 = q.chain[0], hw = b.from - g / 2;
          cuts.push([headed(socket(L.wingJoint, b.r, g, true), c0.x, c0.z, q.a, 0), 0.3], [headed(function (x, y, z) { return Math.min(z - hw, 14.6 * hs - Math.abs(x)); }, c0.x, c0.z, q.a, 0), 0]);
          return headed(function (x, y, z) { return smax((Math.hypot(x / (12.4 * hs), (y - 3.4 * tk) / (7.4 * tk)) - 1) * 6, Math.max(z - hw - 0.4, -8 - z), 1); }, c0.x, c0.z, q.a, 0);
        });
        var body = function (x, y, z) { return smin(smin(head(x, y, z), sides[0](x, y, z), 3), sides[1](x, y, z), 3); }, W = 24 * hs, HB = { box: [[-W, 0, -L.end0 - 2], [W, 18 * hs * Math.max(tk, 1), 27 * hs]] };
        R.bone('head', 0, cuts);
        o.key('cheeks');
        R.add('head', 'head', function (x, y, z) { return smax(body(x, y, z), -z - wall + 0.1, 1.6); }, C.skin, Object.assign({ sole: { y: flat3 * hs, name: 'headEdge', color: C.mark } }, HB));
        var at = R.bones.head.at, thin = { box: HB.box, cell: draft ? 0.8 : 0.45, reach: 1.4 };
        if (pat !== 1) {
          o.key('pattern', 'cheeks');
          var swirl = any([rod2([6, -9], [7, -2], 1.2, 2.6), rod2([7, -2], [9.6, 3.4], 2.6, 2.2), rod2([9.6, 3.4], [12.4, 6], 2.2, 1), rod2([6.4, -9], [4.4, -10.6], 1.1, 0.8)], 1.2), lip = ell([0, 2.6, 15], [8.4, 7, 8]);
          R.add('head', 'headMark', function (x, y, z) { return Math.max(at(x, y, z) - 0.3, Math.min(Math.max(swirl(Math.abs(x) / hs, z / hs) * hs, 7 * hs - y), lip(x / hs, y / hs, z / hs) * hs)); }, C.mark, thin);
        }
        var fin2 = curvy([[-15, 4], [-14.6, 10], [-14.8, 17], [-13.6, 20.4], [-11, 18.6], [-7, 13.4], [-3, 9], [-3, 4]]); // a small fin at the root of the tail, [z, y]
        o.key('cheeks');
        R.add('head', 'dorsalHead', function (x, y, z) { return smax(fin2(z / hs, y / hs / tk) * hs * 0.9, Math.abs(x) - 1.7, 1); }, C.skin, { box: [[-4, 4, -17 * hs], [4, 24 * hs * Math.max(tk, 1), 0]], cell: fine, reach: 0.9 });

        // the whip
        buildLinks(S, L.links, {
          g: g, id: 'link', fine: fine, color: function () { return C.skin; }, key: function (i) { return [o.base, i].join(','); }, sole: function (a) { return { y: 0.18 * a.h, name: 'soleless', color: C.skin }; },
          deco: function (a, i, c) {
            var crest = path([[0, a.h * 0.74, a.from + 1.4, 1.4], [0, a.h * 0.98, c.mid + 1, 1.3], [0, a.h * 0.8, a.to - 1.6, 1]]);
            if (!c.tip) S.add(c.id, 'dorsal' + (i + 1), crest, C.skin, c.box);
            if (i === 0) collar(p, S, a, c, { col: o.col });
            if (p.saddle && !c.tip && Math.round(p.saddle) !== 2) slimWear(p, S, a, c, i, { col: o.col });
            if (i > L.links.length - 5) tailWear(p, S, c.id, i, a, L.links.length - 1, { col: o.col, fine: fine, mid: c.mid, top: c.top(c.mid) });
          }
        });
        placeLinks(R, S, 'link', L.chain);
        L.links.forEach(function (a, i) { shareLink(R, S, 'link' + i, L.chain[i]); });

        // the wings: one blade, straight in front and swept back to a point, cut in two
        S.key = [o.base, 'wing'].join(',');
        buildLinks(S, L.wing, { g: g, id: 'wing', first: false, fine: fine, color: function () { return C.skin; }, key: function () { return [o.base, 'wing'].join(','); }, sole: function (a, i) { return { y: flat3, name: 'wingEdge' + (i + 1), color: C.mark }; },
          shape: function (a, i) {
            var z0 = i ? L.wing[0].next : 0, all = L.wing[0].next + L.wing[1].from + L.wing[1].len;
            return function (x, y, z) { var u = clamp((z + z0) / all, 0, 1), w = 12.6 * Math.pow(1 - Math.pow(u, 1.7), 0.8) + 1.2, h = L.wing[0].h * (1 - 0.66 * u * u); return smax((Math.hypot((x + 9 * u * u) / w, (y - 0.3 * h) / (0.7 * h)) - 1) * Math.min(w, h * 0.7) * 0.85, z + z0 - all + 0.4, 2); };
          } });
        L.wings.forEach(function (q) { S.entries.forEach(function (e) {
          var m = /^wing(\d)$/.exec(e.bone); if (!m) return;
          var t = e.tris, k, v;
          if (q.s < 0) { t = new Float32Array(t); for (k = 0; k < t.length; k += 9) for (v = 0; v < 3; v++) { var f = v ? 1 : -1; t[k + v] = e.tris[k + v] * f; t[k + 3 + v] = e.tris[k + 6 + v] * f; t[k + 6 + v] = e.tris[k + 3 + v] * f; } } // the left wing is the mirror image
          R.entries.push({ bone: q.id + '_' + m[1], name: q.id + 'part' + (+m[1] + 1) + (/Edge/.test(e.name) ? 'Edge' : ''), tris: placeRing(t, q.chain[+m[1]]), color: e.color });
        }); });
        fishFace(p, R, L, { skin: body, C: C, key: o.key, draft: draft, W: W, nose: 26 * hs });
        wearFish(p, R, L, { skin: body, col: o.col, fine: fine, draft: draft, key: o.key, W: W });
        return { rig: R, L: L };
      }
