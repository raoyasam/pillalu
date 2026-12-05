/* MathBridge Middle (Classes 6-8) + Stages (Primary 1-5, Middle 6-8, Secondary 9-10, Higher Secondary 11-12).
   Loaded after js/junior.js. Plain ES5, offline-first, zero dependencies.
   Covers all 39 official NCERT Ganita Prakash chapters for Classes 6, 7 (Parts I & II), and 8 (Parts I & II). */
(function () {
  'use strict';
  var MB = window.MB, A = MB.app, h = MB.h, s = MB.s, L = MB.L, V = A.VIEWS;
  function T(en, hi) { return { en: en, hi: hi }; }
  function R(n) { return Math.floor(Math.random() * n); }
  function ri(a, b) { return a + R(b - a + 1); }
  function pick(a) { return a[R(a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = R(i + 1), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function txt(o) { return L(o); }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a || 1; }
  function lcm(a, b) { return Math.abs(a * b) / gcd(a, b); }
  function fmt(n) { return Number(n).toLocaleString('en-IN'); }

  /* stages (Classes 1-12) live in js/stages.js, which is always loaded */
  var STAGES = MB.stages.list, stageOf = MB.stages.of, stageObj = MB.stages.get, stageSheet = MB.stages.openSheet;

  /* ================= saved progress (state.middle) ================= */
  function M() {
    var st = A.st(), m = st.middle;
    if (!m || typeof m !== 'object' || Array.isArray(m)) m = st.middle = {};
    if (!m.p || typeof m.p !== 'object' || Array.isArray(m.p)) m.p = {};
    if (!m.seen || typeof m.seen !== 'object' || Array.isArray(m.seen)) m.seen = {};
    return m;
  }
  function mbest(id) { var e = M().p[id]; return e && e.b >= 0 && e.b <= 3 ? Math.floor(e.b) : 0; }
  function mplayed(id) { var e = M().p[id]; return !!(e && e.n); }
  function sfx() { return (MB.junior && MB.junior.sfx) || { tap: function () {}, pop: function () {}, good: function () {}, bad: function () {}, hint: function () {}, whoosh: function () {}, streak: function () {}, star: function () {}, win: function () {} }; }
  function speak(str, delay) { if (MB.voice) MB.voice.say(str, delay); }

  /* ================= clean SVG diagrams for Middle maths ================= */
  function numLineSVG(lo, hi, mark, hopTo) {
    var span = hi - lo, W = 320, pad = 22, step = (W - 2 * pad) / span;
    var g = s('svg', { viewBox: '0 0 320 76', class: 'msvg', role: 'img', 'aria-label': 'Number line from ' + lo + ' to ' + hi });
    g.appendChild(s('line', { x1: 10, y1: 46, x2: 310, y2: 46, stroke: '#1F2340', 'stroke-width': 2.5 }));
    g.appendChild(s('polygon', { points: '6,46 14,41 14,51', fill: '#1F2340' }));
    g.appendChild(s('polygon', { points: '314,46 306,41 306,51', fill: '#1F2340' }));
    for (var v = lo; v <= hi; v++) {
      var x = pad + (v - lo) * step;
      var big = (v === 0 || span <= 10 || v % 2 === 0);
      g.appendChild(s('line', { x1: x, y1: big ? 38 : 42, x2: x, y2: big ? 54 : 50, stroke: v === 0 ? '#0E7490' : '#1F2340', 'stroke-width': v === 0 ? 3 : 1.8 }));
      if (big) g.appendChild(s('text', { x: x, y: 69, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': v === 0 ? 800 : 700, fill: v === 0 ? '#0E7490' : '#1F2340' }, String(v)));
    }
    if (mark != null) {
      var mx = pad + (mark - lo) * step;
      g.appendChild(s('circle', { cx: mx, cy: 46, r: 6, fill: '#E4577F', stroke: '#fff', 'stroke-width': 2 }));
      if (hopTo != null) {
        var tx = pad + (hopTo - lo) * step, mid = (mx + tx) / 2;
        g.appendChild(s('path', { d: 'M' + mx + ' 38 Q' + mid + ' 8 ' + tx + ' 38', fill: 'none', stroke: '#0E7490', 'stroke-width': 2.5, 'stroke-dasharray': '5 3' }));
        g.appendChild(s('circle', { cx: tx, cy: 46, r: 6, fill: '#0E7490', stroke: '#fff', 'stroke-width': 2 }));
      }
    }
    return g;
  }
  function angleSVG(deg) {
    var rad = deg * Math.PI / 180, cx = 95, cy = 84, len = 68;
    var x2 = cx + len * Math.cos(rad), y2 = cy - len * Math.sin(rad);
    var ar = 26, ax2 = cx + ar * Math.cos(rad), ay2 = cy - ar * Math.sin(rad);
    var g = s('svg', { viewBox: '0 0 190 102', class: 'msvg', role: 'img', 'aria-label': deg + ' degree angle' });
    g.appendChild(s('line', { x1: cx, y1: cy, x2: cx + len, y2: cy, stroke: '#1F2340', 'stroke-width': 3.5, 'stroke-linecap': 'round' }));
    g.appendChild(s('line', { x1: cx, y1: cy, x2: x2.toFixed(1), y2: y2.toFixed(1), stroke: '#0E7490', 'stroke-width': 3.5, 'stroke-linecap': 'round' }));
    if (deg === 90) g.appendChild(s('polyline', { points: (cx + 16) + ',' + cy + ' ' + (cx + 16) + ',' + (cy - 16) + ' ' + cx + ',' + (cy - 16), fill: 'none', stroke: '#E4577F', 'stroke-width': 2.5 }));
    else g.appendChild(s('path', { d: 'M' + (cx + ar) + ' ' + cy + ' A' + ar + ' ' + ar + ' 0 ' + (deg > 180 ? 1 : 0) + ' 0 ' + ax2.toFixed(1) + ' ' + ay2.toFixed(1), fill: 'none', stroke: '#E4577F', 'stroke-width': 2.5 }));
    g.appendChild(s('circle', { cx: cx, cy: cy, r: 4, fill: '#1F2340' }));
    g.appendChild(s('text', { x: cx + 38 * Math.cos(rad / 2), y: cy - 38 * Math.sin(rad / 2) + 4, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 800, fill: '#E4577F' }, deg + '°'));
    return g;
  }
  function rightTriSVG(a, b, c) {
    var g = s('svg', { viewBox: '0 0 210 120', class: 'msvg', role: 'img', 'aria-label': 'Right triangle' });
    g.appendChild(s('polygon', { points: '45,95 165,95 45,22', fill: '#E0F7FA', stroke: '#0E7490', 'stroke-width': 3, 'stroke-linejoin': 'round' }));
    g.appendChild(s('polyline', { points: '45,81 59,81 59,95', fill: 'none', stroke: '#1F2340', 'stroke-width': 2 }));
    g.appendChild(s('text', { x: 26, y: 62, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: '#1F2340' }, String(a)));
    g.appendChild(s('text', { x: 105, y: 113, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: '#1F2340' }, String(b)));
    g.appendChild(s('text', { x: 118, y: 50, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: '#E4577F' }, String(c)));
    return g;
  }
  function rectSVG(l, b, unit) {
    unit = unit || 'cm';
    var g = s('svg', { viewBox: '0 0 220 110', class: 'msvg', role: 'img', 'aria-label': l + ' by ' + b });
    var rw = l === b ? 76 : 126, rh = 64, x = (220 - rw) / 2, y = 16;
    g.appendChild(s('rect', { x: x, y: y, width: rw, height: rh, rx: 4, fill: '#E0F7FA', stroke: '#0E7490', 'stroke-width': 3 }));
    g.appendChild(s('text', { x: 110, y: y + rh + 20, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: '#1F2340' }, l + ' ' + unit));
    g.appendChild(s('text', { x: x + rw + 28, y: y + rh / 2 + 5, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: '#0E7490' }, b + ' ' + unit));
    return g;
  }
  function circleSVG(r, label) {
    var g = s('svg', { viewBox: '0 0 160 112', class: 'msvg', role: 'img', 'aria-label': 'Circle' });
    g.appendChild(s('circle', { cx: 80, cy: 56, r: 44, fill: '#FEF3C7', stroke: '#D97706', 'stroke-width': 3 }));
    g.appendChild(s('line', { x1: 80, y1: 56, x2: 124, y2: 56, stroke: '#1F2340', 'stroke-width': 2.5 }));
    g.appendChild(s('circle', { cx: 80, cy: 56, r: 3.5, fill: '#1F2340' }));
    g.appendChild(s('text', { x: 102, y: 48, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 800, fill: '#1F2340' }, label || ('r = ' + r)));
    return g;
  }
  function barSVG(items) {
    var mx = Math.max.apply(null, items.map(function (x) { return x[1]; }).concat([1]));
    var g = s('svg', { viewBox: '0 0 260 116', class: 'msvg', role: 'img', 'aria-label': 'Bar graph' });
    g.appendChild(s('line', { x1: 28, y1: 92, x2: 248, y2: 92, stroke: '#1F2340', 'stroke-width': 2 }));
    g.appendChild(s('line', { x1: 28, y1: 12, x2: 28, y2: 92, stroke: '#1F2340', 'stroke-width': 2 }));
    var cols = ['#0E7490', '#4B3FD8', '#E4577F', '#D97706'];
    var bw = 34, gap = (210 - items.length * bw) / (items.length + 1);
    items.forEach(function (it, i) {
      var bh = Math.round(68 * it[1] / mx), x = 32 + gap + i * (bw + gap), y = 92 - bh;
      g.appendChild(s('rect', { x: x, y: y, width: bw, height: bh, rx: 4, fill: cols[i % cols.length] }));
      g.appendChild(s('text', { x: x + bw / 2, y: y - 4, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 800, fill: '#1F2340' }, String(it[1])));
      g.appendChild(s('text', { x: x + bw / 2, y: 108, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: '#5A5E7C' }, it[0]));
    });
    return g;
  }
  function gridSVG(px, py) {
    var g = s('svg', { viewBox: '0 0 180 140', class: 'msvg', role: 'img', 'aria-label': 'Coordinate grid' });
    var ox = 28, oy = 114, st = 18;
    for (var i = 0; i <= 6; i++) {
      g.appendChild(s('line', { x1: ox + i * st, y1: oy, x2: ox + i * st, y2: oy - 6 * st, stroke: i === 0 ? '#1F2340' : '#E2E8F0', 'stroke-width': i === 0 ? 2 : 1 }));
      g.appendChild(s('line', { x1: ox, y1: oy - i * st, x2: ox + 6 * st, y2: oy - i * st, stroke: i === 0 ? '#1F2340' : '#E2E8F0', 'stroke-width': i === 0 ? 2 : 1 }));
      if (i > 0) {
        g.appendChild(s('text', { x: ox + i * st, y: oy + 14, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: '#5A5E7C' }, String(i)));
        g.appendChild(s('text', { x: ox - 10, y: oy - i * st + 4, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: '#5A5E7C' }, String(i)));
      }
    }
    var cx = ox + px * st, cy = oy - py * st;
    g.appendChild(s('line', { x1: cx, y1: oy, x2: cx, y2: cy, stroke: '#0E7490', 'stroke-width': 1.5, 'stroke-dasharray': '3 3' }));
    g.appendChild(s('line', { x1: ox, y1: cy, x2: cx, y2: cy, stroke: '#0E7490', 'stroke-width': 1.5, 'stroke-dasharray': '3 3' }));
    g.appendChild(s('circle', { cx: cx, cy: cy, r: 5.5, fill: '#E4577F', stroke: '#fff', 'stroke-width': 2 }));
    g.appendChild(s('text', { x: cx + 12, y: cy - 6, 'font-size': 13, 'font-weight': 800, fill: '#E4577F' }, 'P'));
    g.appendChild(s('text', { x: ox + 6 * st + 12, y: oy + 4, 'font-size': 12, 'font-weight': 800, fill: '#1F2340' }, 'x'));
    g.appendChild(s('text', { x: ox, y: oy - 6 * st - 6, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 800, fill: '#1F2340' }, 'y'));
    return g;
  }
  function mathBox(str) { return MB.hx('div', { class: 'mexpr' }, str); }

  /* numeric options helper (supports negative numbers too!) */
  function numOpts(ans, spread, min, cnt, extra) {
    cnt = cnt || 4; spread = Math.max(2, spread || 4);
    var o = [ans], tries = 0;
    (extra || []).forEach(function (v) { if (o.length < cnt && (min == null || v >= min) && o.indexOf(v) < 0) o.push(v); });
    while (o.length < cnt && tries < 80) { tries++; var v = ans + ri(-spread, spread); if ((min == null || v >= min) && o.indexOf(v) < 0) o.push(v); }
    for (var k = 1; o.length < cnt; k++) { if (o.indexOf(ans + k) < 0) o.push(ans + k); }
    return shuffle(o);
  }
  function Q(say, pic, opts, ans, why, more) {
    var q = { say: say, pic: pic, opts: opts, ans: ans, why: why };
    for (var k in (more || {})) q[k] = more[k];
    return q;
  }
  /* Uniqueness key for a session: stem + expression + answer (avoids identical back-to-back prompts). */
  function qKey(q) {
    var picTxt = '';
    try {
      if (q.pic) {
        if (typeof q.pic === 'string') picTxt = q.pic;
        else if (q.pic.textContent) picTxt = q.pic.textContent;
        else if (q.pic.outerHTML) picTxt = q.pic.outerHTML.slice(0, 160);
      }
    } catch (e) {}
    return txt(q.say) + '|' + picTxt.replace(/\s+/g, ' ').trim() + '|' + String(q.ans);
  }

  /* ================= 39 NCERT QUESTION GENERATORS ================= */
  var MGEN = {};

  // Class 6 Ch 1: Patterns in Mathematics
  MGEN.m6_ch1 = function () {
    var kind = R(3);
    if (kind === 0) {
      var n = ri(4, 9), ans = n * n;
      var seq = []; for (var i = 1; i <= n; i++) seq.push(2 * i - 1);
      return Q(T('What is the sum of the first ' + n + ' odd numbers?', 'पहली ' + n + ' विषम संख्याओं का योग क्या है?'),
        mathBox(seq.join(' + ') + ' = ?'), numOpts(ans, 6, 1, 4, [ans - 1, ans + 2, n * (n - 1)]), ans,
        T('Sum of the first ' + n + ' odd numbers = ' + n + '² = ' + n + ' × ' + n + ' = ' + ans + '.', 'पहली ' + n + ' विषम संख्याओं का योग = ' + n + '² = ' + ans + '।'));
    }
    if (kind === 1) {
      var k = ri(4, 8), tri = []; for (var j = 1; j <= k; j++) tri.push(j * (j + 1) / 2);
      var ans2 = (k + 1) * (k + 2) / 2;
      return Q(T('What is the next triangular number in this pattern?', 'इस पैटर्न में अगली त्रिभुजाकार संख्या क्या है?'),
        mathBox(tri.slice(-4).join(', ') + ', ?'), numOpts(ans2, 5, 1, 4, [ans2 - 1, ans2 + 1, tri[tri.length - 1] + k]), ans2,
        T('The differences grow by 1 each time: add ' + (k + 1) + ' to ' + tri[tri.length - 1] + ' to get ' + ans2 + '.', 'अंतर हर बार 1 बढ़ता है: ' + tri[tri.length - 1] + ' में ' + (k + 1) + ' जोड़ो = ' + ans2 + '।'));
    }
    var a = ri(2, 6), b = ri(3, 8), c = a + b, d = b + c, ans3 = c + d;
    return Q(T('Each number is the sum of the previous two (Virahanka rule). What comes next?', 'हर संख्या पिछली दो संख्याओं का योग है (विरहांक नियम)। आगे क्या आएगा?'),
      mathBox(a + ', ' + b + ', ' + c + ', ' + d + ', ?'), numOpts(ans3, 6, 1, 4, [d + b, ans3 + 2, ans3 - 1]), ans3,
      T('Add the last two numbers: ' + c + ' + ' + d + ' = ' + ans3 + '.', 'पिछली दो संख्याएँ जोड़ो: ' + c + ' + ' + d + ' = ' + ans3 + '।'));
  };

  // Class 6 Ch 2: Lines and Angles
  MGEN.m6_ch2 = function () {
    var types = [
      [ri(25, 80), T('Acute angle', 'न्यून कोण'), T('Less than 90° is an acute angle.', '90° से छोटा कोण न्यून कोण होता है।')],
      [90, T('Right angle', 'समकोण'), T('Exactly 90° is a right angle.', 'ठीक 90° का कोण समकोण होता है।')],
      [ri(100, 165), T('Obtuse angle', 'अधिक कोण'), T('Between 90° and 180° is an obtuse angle.', '90° और 180° के बीच का कोण अधिक कोण होता है।')],
      [180, T('Straight angle', 'ऋजु कोण'), T('Exactly 180° makes a straight line (straight angle).', 'ठीक 180° सीधी रेखा (ऋजु कोण) बनाता है।')]
    ];
    var p = pick(types);
    var opts = shuffle([T('Acute angle', 'न्यून कोण'), T('Right angle', 'समकोण'), T('Obtuse angle', 'अधिक कोण'), T('Straight angle', 'ऋजु कोण')]);
    return Q(T('What type of angle is ' + p[0] + '°?', p[0] + '° किस प्रकार का कोण है?'),
      angleSVG(p[0]), opts.map(txt), txt(p[1]), p[2]);
  };

  // Class 6 Ch 3: Number Play
  MGEN.m6_ch3 = function () {
    if (R(2) === 0) {
      var a = ri(1, 5), b = ri(1, 4), n = a * 10 + b, rev = b * 10 + a, ans = n + rev;
      return Q(T('Reverse the digits of ' + n + ' and add it to ' + n + '. What palindrome do you get?', n + ' के अंक पलटकर ' + n + ' में जोड़ो। कौन-सा पैलिंड्रोम मिलेगा?'),
        mathBox(n + ' + ' + rev + ' = ?'), numOpts(ans, 11, 10, 4, [ans + 11, ans - 11, ans + 2]), ans,
        T(n + ' + ' + rev + ' = ' + ans + ', which reads the same forwards and backwards!', n + ' + ' + rev + ' = ' + ans + ', जो आगे और पीछे से एक जैसा है!'));
    }
    var base = ri(2, 8) * 100, d1 = ri(2, 9), n1 = base - d1, n2 = ri(2, 6) * 100 + ri(1, 9), est = base + Math.round(n2 / 100) * 100;
    return Q(T('Estimate ' + n1 + ' + ' + n2 + ' by rounding each number to the nearest 100.', 'दोनों संख्याओं को निकटतम 100 तक सन्निकट करके ' + n1 + ' + ' + n2 + ' का अनुमान लगाओ।'),
      mathBox(n1 + ' + ' + n2 + ' ≈ ?'), numOpts(est, 200, 100, 4, [est - 100, est + 100, est + 200]), est,
      T(n1 + ' ≈ ' + base + ' and ' + n2 + ' ≈ ' + (Math.round(n2 / 100) * 100) + ', so the estimate is ' + est + '.', n1 + ' ≈ ' + base + ' और ' + n2 + ' ≈ ' + (Math.round(n2 / 100) * 100) + ', इसलिए अनुमान ' + est + ' है।'));
  };

  // Class 6 Ch 4: Data Handling and Presentation
  MGEN.m6_ch4 = function () {
    if (R(2) === 0) {
      var k = pick([5, 10, 20]), n = ri(3, 8), ans = k * n;
      var icons = ''; for (var i = 0; i < n; i++) icons += '📘 ';
      return Q(T('In a pictograph, 1 📘 = ' + k + ' books. How many books does this row show?', 'एक चित्रालेख में 1 📘 = ' + k + ' किताबें हैं। यह पंक्ति कितनी किताबें दिखाती है?'),
        mathBox(icons.trim()), numOpts(ans, k * 2, k, 4, [ans + k, ans - k, n]), ans,
        T(n + ' symbols × ' + k + ' books each = ' + ans + ' books.', n + ' चिह्न × ' + k + ' किताबें = ' + ans + ' किताबें।'));
    }
    var vals = [ri(2, 9) * 5, ri(2, 9) * 5, ri(2, 9) * 5, ri(2, 9) * 5];
    var items = [['Mon', vals[0]], ['Tue', vals[1]], ['Wed', vals[2]], ['Thu', vals[3]]];
    var mx = Math.max.apply(null, vals), mn = Math.min.apply(null, vals), diff = mx - mn;
    return Q(T('Look at the bar graph. What is the difference between the highest and lowest bars?', 'दंड आलेख देखो। सबसे ऊँचे और सबसे नीचे दंड में कितना अंतर है?'),
      barSVG(items), numOpts(diff, 10, 0, 4, [mx, diff + 5, Math.max(0, diff - 5)]), diff,
      T('Highest = ' + mx + ', lowest = ' + mn + '. Difference = ' + mx + ' − ' + mn + ' = ' + diff + '.', 'सबसे ज़्यादा = ' + mx + ', सबसे कम = ' + mn + '। अंतर = ' + mx + ' − ' + mn + ' = ' + diff + '।'));
  };

  // Class 6 Ch 5: Prime Time
  MGEN.m6_ch5 = function () {
    if (R(2) === 0) {
      var primes = [11, 13, 17, 19, 23, 29, 31, 37, 41, 43], comps = [12, 15, 18, 21, 25, 27, 33, 35, 39, 45];
      var p = pick(primes), opts = [p];
      while (opts.length < 4) { var c = pick(comps); if (opts.indexOf(c) < 0) opts.push(c); }
      return Q(T('Which of these is a PRIME number?', 'इनमें से कौन-सी अभाज्य (Prime) संख्या है?'),
        null, shuffle(opts), p,
        T(p + ' has only two factors: 1 and ' + p + '. The other numbers can be divided by 2, 3 or 5.', p + ' के केवल दो गुणनखंड हैं: 1 और ' + p + '। बाकी संख्याएँ 2, 3 या 5 से कटती हैं।'));
    }
    var pairs = [[18, '2 × 3 × 3'], [24, '2 × 2 × 2 × 3'], [30, '2 × 3 × 5'], [36, '2 × 2 × 3 × 3'], [40, '2 × 2 × 2 × 5'], [45, '3 × 3 × 5']];
    var it = pick(pairs), fakes = ['2 × 9', '4 × 6', '2 × 2 × 9', '3 × 15', '2 × 3 × 6', '2 × 2 × 5'];
    var opts2 = [it[1]];
    while (opts2.length < 4) { var f = pick(fakes); if (opts2.indexOf(f) < 0) opts2.push(f); }
    return Q(T('Which is the prime factorisation of ' + it[0] + '?', it[0] + ' का अभाज्य गुणनखंडन कौन-सा है?'),
      mathBox(it[0] + ' = ?'), shuffle(opts2), it[1],
      T('Every factor in ' + it[1] + ' is prime, and multiplying them gives ' + it[0] + '.', it[1] + ' में सभी गुणनखंड अभाज्य हैं और गुणा करने पर ' + it[0] + ' मिलता है।'));
  };

  // Class 6 Ch 6: Perimeter and Area
  MGEN.m6_ch6 = function () {
    var l = ri(5, 14), b = ri(3, l - 1), askArea = R(2) === 0;
    var ans = askArea ? l * b : 2 * (l + b);
    var other = askArea ? 2 * (l + b) : l * b;
    return Q(askArea ? T('Find the AREA of this rectangle (in sq cm).', 'इस आयत का क्षेत्रफल (वर्ग सेमी में) निकालो।') : T('Find the PERIMETER of this rectangle (in cm).', 'इस आयत का परिमाप (सेमी में) निकालो।'),
      rectSVG(l, b, 'cm'), numOpts(ans, 8, 4, 4, [other, l + b, ans + 2]), ans,
      askArea ? T('Area = length × breadth = ' + l + ' × ' + b + ' = ' + ans + ' sq cm.', 'क्षेत्रफल = लंबाई × चौड़ाई = ' + l + ' × ' + b + ' = ' + ans + ' वर्ग सेमी।')
        : T('Perimeter = 2 × (length + breadth) = 2 × (' + l + ' + ' + b + ') = ' + ans + ' cm.', 'परिमाप = 2 × (लंबाई + चौड़ाई) = 2 × (' + l + ' + ' + b + ') = ' + ans + ' सेमी।'));
  };

  // Class 6 Ch 7: Fractions
  MGEN.m6_ch7 = function () {
    if (R(2) === 0) {
      var fr = pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [4, 5]]);
      var n = fr[0], d = fr[1], k = ri(2, 5);
      var num = n * k, den = d * k, ans = '{' + n + '/' + d + '}';
      var opts = shuffle([ans, '{' + n + '/' + (d + 1) + '}', '{' + (n + 1) + '/' + (d + 1) + '}', '{' + (n + 1) + '/' + (d + 2) + '}']);
      return Q(T('Write {' + num + '/' + den + '} in its simplest form.', '{' + num + '/' + den + '} को सरलतम रूप में लिखो।'),
        mathBox('{' + num + '/' + den + '} = ?'), opts, ans,
        T('Divide both numerator and denominator by ' + k + ': ' + num + '÷' + k + ' = ' + n + ', ' + den + '÷' + k + ' = ' + d + ' → ' + ans + '.', 'अंश और हर दोनों को ' + k + ' से भाग दो → ' + ans + '।'));
    }
    /* Avoid {1/2}+{1/3} here: that exact sum is the add_unlike lesson + Spot-the-Mistake classic. */
    var pairs = [[2, 5, 1, 4, 13, 20], [1, 2, 1, 4, 3, 4], [1, 3, 1, 4, 7, 12], [2, 3, 1, 6, 5, 6], [1, 4, 2, 3, 11, 12], [1, 2, 1, 6, 2, 3]];
    var p = pick(pairs), ans2 = '{' + p[4] + '/' + p[5] + '}';
    var wrong1 = '{' + (p[0] + p[2]) + '/' + (p[1] + p[3]) + '}';
    var opts2 = [ans2, wrong1, '{' + (p[4] + 1) + '/' + p[5] + '}', '{' + Math.max(1, p[4] - 1) + '/' + p[5] + '}'];
    var addExpr = '{' + p[0] + '/' + p[1] + '} + {' + p[2] + '/' + p[3] + '}';
    return Q(T('Add: ' + addExpr + ' = ?', 'जोड़ो: ' + addExpr + ' = ?'),
      mathBox(addExpr + ' = ?'), shuffle(opts2), ans2,
      T('Make a common denominator first, then add the numerators to get ' + ans2 + '.', 'पहले हर बराबर करो, फिर अंश जोड़ो: ' + ans2 + '।'));
  };

  // Class 6 Ch 8: Playing with Constructions
  MGEN.m6_ch8 = function () {
    var askD = R(2) === 0, r = ri(3, 15), d = 2 * r;
    return Q(askD ? T('A circle has radius ' + r + ' cm. What is its diameter?', 'एक वृत्त की त्रिज्या ' + r + ' सेमी है। इसका व्यास कितना होगा?') : T('A circle has diameter ' + d + ' cm. What is its radius?', 'एक वृत्त का व्यास ' + d + ' सेमी है। इसकी त्रिज्या कितनी होगी?'),
      circleSVG(r, askD ? 'r = ' + r + ' cm' : 'd = ' + d + ' cm'),
      numOpts(askD ? d : r, 5, 1, 4, [askD ? r : d, askD ? d + 2 : r + 2]), askD ? d : r,
      T('Diameter = 2 × Radius (and Radius = Diameter ÷ 2). So the answer is ' + (askD ? d : r) + ' cm.', 'व्यास = 2 × त्रिज्या (और त्रिज्या = व्यास ÷ 2)। उत्तर = ' + (askD ? d : r) + ' सेमी।'));
  };

  // Class 6 Ch 9: Symmetry
  MGEN.m6_ch9 = function () {
    var shapes = [
      [T('Square', 'वर्ग'), 4, 90],
      [T('Equilateral triangle', 'समबाहु त्रिभुज'), 3, 120],
      [T('Rectangle (not a square)', 'आयत (वर्ग नहीं)'), 2, 180],
      [T('Regular hexagon', 'समषट्भुज'), 6, 60],
      [T('Regular pentagon', 'समपंचभुज'), 5, 72]
    ];
    var sh = pick(shapes);
    if (R(2) === 0) {
      var pool = sh[1] === 5 ? [3, 4, 5, 6] : [2, 3, 4, 6];
      return Q(T('How many lines of symmetry does a ' + sh[0].en + ' have?', sh[0].hi + ' में कितनी सममिति रेखाएँ होती हैं?'),
        null, shuffle(pool), sh[1],
        T('A ' + sh[0].en + ' has ' + sh[1] + ' lines of symmetry.', sh[0].hi + ' में ' + sh[1] + ' सममिति रेखाएँ होती हैं।'));
    }
    return Q(T('What is the smallest angle of rotational symmetry for a ' + sh[0].en + '?', sh[0].hi + ' का सबसे छोटा घूर्णन सममिति कोण कितना है?'),
      null, shuffle([60, 90, 120, 180].indexOf(sh[2]) >= 0 ? [60, 90, 120, 180] : [60, 72, 90, 120]).map(function (v) { return v + '°'; }), sh[2] + '°',
      T('360° ÷ ' + sh[1] + ' = ' + sh[2] + '°.', '360° ÷ ' + sh[1] + ' = ' + sh[2] + '°।'));
  };

  // Class 6 Ch 10: The Other Side of Zero
  MGEN.m6_ch10 = function () {
    var a = ri(-6, 4), b = ri(-5, 5); while (b === 0) b = ri(-5, 5);
    var ans = a + b, expr = '(' + a + ') + (' + b + ') = ?';
    var lo = Math.min(-8, a - 2, ans - 2), hi = Math.max(6, a + 2, ans + 2);
    return Q(T('Use the number line to add these integers:', 'संख्या रेखा से इन पूर्णांकों को जोड़ो:'),
      h('div', null, numLineSVG(lo, hi, a), mathBox(expr)),
      numOpts(ans, 4, null, 4, [-ans, a - b, ans + 2]), ans,
      T('Start at ' + a + ' and move ' + Math.abs(b) + ' steps ' + (b > 0 ? 'right' : 'left') + ' → ' + ans + '.', a + ' से शुरू करके ' + Math.abs(b) + ' कदम ' + (b > 0 ? 'दाईं' : 'बाईं') + ' ओर चलो → ' + ans + '।'));
  };

  // Class 7 Part I Ch 1: Large Numbers Around Us
  MGEN.m7_p1_ch1 = function () {
    var qs = [
      [T('How many lakhs make 1 million?', '1 मिलियन में कितने लाख होते हैं?'), [10, 100, 1000, 1], 10, T('1 million = 10,00,000 = 10 lakhs.', '1 मिलियन = 10,00,000 = 10 लाख।')],
      [T('How many lakhs make 1 crore?', '1 करोड़ में कितने लाख होते हैं?'), [10, 100, 1000, 50], 100, T('1 crore = 1,00,00,000 = 100 lakhs.', '1 करोड़ = 1,00,00,000 = 100 लाख।')],
      [T('How many millions make 1 crore?', '1 करोड़ में कितने मिलियन होते हैं?'), [1, 10, 100, 1000], 10, T('1 crore = 10,000,000 = 10 million.', '1 करोड़ = 10,000,000 = 10 मिलियन।')],
      [T('Round 4,680 to the nearest 1,000.', '4,680 को निकटतम 1,000 तक सन्निकट करो।'), [4000, 4600, 4700, 5000], 5000, T('The hundreds digit is 6 (≥ 5), so 4,680 rounds up to 5,000.', 'सैकड़े का अंक 6 (≥ 5) है, इसलिए 4,680 → 5,000।')],
      [T('How many thousands make 1 lakh?', '1 लाख में कितने हज़ार होते हैं?'), [10, 100, 1000, 10000], 100, T('1 lakh = 1,00,000 = 100 thousands.', '1 लाख = 1,00,000 = 100 हज़ार।')],
      [T('Round 7,350 to the nearest 100.', '7,350 को निकटतम 100 तक सन्निकट करो।'), [7300, 7400, 7000, 7350], 7400, T('The tens digit is 5, so 7,350 rounds up to 7,400.', 'दहाई का अंक 5 है, इसलिए 7,350 → 7,400।')],
      [T('Which is greater: 2 million or 25 lakh?', 'कौन बड़ा है: 2 मिलियन या 25 लाख?'), [T('2 million', '2 मिलियन'), T('25 lakh', '25 लाख'), T('Equal', 'बराबर'), T('Cannot say', 'कह नहीं सकते')], T('25 lakh', '25 लाख'), T('2 million = 20 lakh, and 25 lakh is larger than 20 lakh.', '2 मिलियन = 20 लाख, और 25 लाख 20 लाख से बड़ा है।')],
      [T('Write the place value of 6 in 46,08,215 (Indian system).', 'भारतीय पद्धति में 46,08,215 में 6 का स्थानीय मान लिखो।'), [T('6 lakh', '6 लाख'), T('60 thousand', '60 हज़ार'), T('6 thousand', '6 हज़ार'), T('6 crore', '6 करोड़')], T('6 lakh', '6 लाख'), T('In 46,08,215 the 6 sits in the lakhs place → 6,00,000.', '46,08,215 में 6 लाखों के स्थान पर है → 6,00,000।')]
    ];
    var p = pick(qs);
    if (typeof p[2] === 'object') {   // word answers: compare by the English text (two T() objects never match as strings)
      var byKey = {}; p[1].forEach(function (o) { byKey[o.en] = o; });
      return Q(p[0], null, shuffle(p[1].map(function (o) { return o.en; })), p[2].en, p[3], { show: function (k) { return txt(byKey[k]); } });
    }
    return Q(p[0], null, shuffle(p[1].slice()), p[2], p[3], { show: fmt });
  };

  // Class 7 Part I Ch 2: Arithmetic Expressions
  MGEN.m7_p1_ch2 = function () {
    var a = ri(2, 12), b = ri(2, 6), c = ri(2, 7);
    if (R(2) === 0) {
      var ans = a + b * c, wrong = (a + b) * c;
      return Q(T('Evaluate using the correct order of operations:', 'सही क्रम से मान निकालो:'),
        mathBox(a + ' + ' + b + ' × ' + c + ' = ?'), numOpts(ans, 6, 1, 4, [wrong, ans + b, ans - 2]), ans,
        T('Multiply first: ' + b + ' × ' + c + ' = ' + (b * c) + ', then add ' + a + ' → ' + ans + '.', 'पहले गुणा करो: ' + b + ' × ' + c + ' = ' + (b * c) + ', फिर ' + a + ' जोड़ो → ' + ans + '।'));
    }
    var d = ri(1, 5), ans2 = b * (c + d), wrong2 = b * c + d;
    return Q(T('Evaluate this expression with brackets:', 'कोष्ठक वाले इस व्यंजक का मान निकालो:'),
      mathBox(b + ' × (' + c + ' + ' + d + ') = ?'), numOpts(ans2, 6, 1, 4, [wrong2, ans2 + b, ans2 - b]), ans2,
      T('Solve inside brackets first: ' + c + ' + ' + d + ' = ' + (c + d) + ', then ' + b + ' × ' + (c + d) + ' = ' + ans2 + '.', 'पहले कोष्ठक: ' + c + ' + ' + d + ' = ' + (c + d) + ', फिर ' + b + ' × ' + (c + d) + ' = ' + ans2 + '।'));
  };

  // Class 7 Part I Ch 3: A Peek Beyond the Point (Decimals +, -, compare)
  MGEN.m7_p1_ch3 = function () {
    if (R(2) === 0) {
      var a = ri(1, 8) / 10, b = ri(1, 9) * 10 + ri(1, 9);
      while (b === Math.round(a * 100)) b += 5;
      var bv = b / 100, ans = a > bv ? a.toFixed(1) : bv.toFixed(2);
      return Q(T('Which decimal is GREATER?', 'कौन-सी दशमलव संख्या बड़ी है?'),
        mathBox(a.toFixed(1) + '  vs  ' + bv.toFixed(2)), shuffle([a.toFixed(1), bv.toFixed(2)]), ans,
        T('Write ' + a.toFixed(1) + ' as ' + a.toFixed(2) + ' to compare hundredths: ' + ans + ' is greater!', a.toFixed(1) + ' को ' + a.toFixed(2) + ' लिखकर तुलना करो: ' + ans + ' बड़ा है!'));
    }
    var x = ri(12, 48), y = ri(11, 39), sum = (x + y) / 10;
    var ans2 = sum.toFixed(1);
    var opts = shuffle([ans2, ((x + y + 10) / 10).toFixed(1), ((x + y - 10) / 10).toFixed(1), ((x + y) / 100).toFixed(2)]);
    return Q(T('Add these decimals:', 'इन दशमलव संख्याओं को जोड़ो:'),
      mathBox((x / 10).toFixed(1) + ' + ' + (y / 10).toFixed(1) + ' = ?'), opts, ans2,
      T('Line up the decimal points and add: ' + (x / 10).toFixed(1) + ' + ' + (y / 10).toFixed(1) + ' = ' + ans2 + '.', 'दशमलव एक सीध में रखकर जोड़ो: ' + ans2 + '।'));
  };

  // Class 7 Part I Ch 4: Expressions using Letter-Numbers
  MGEN.m7_p1_ch4 = function () {
    var m = ri(2, 6), c = ri(1, 9), x = ri(2, 6), ans = m * x + c;
    return Q(T('Find the value of ' + m + 'x + ' + c + ' when x = ' + x + '.', 'जब x = ' + x + ' हो, तो ' + m + 'x + ' + c + ' का मान निकालो।'),
      mathBox(m + 'x + ' + c + '  (x = ' + x + ')'), numOpts(ans, 5, 1, 4, [m + x + c, m * (x + c), ans + m]), ans,
      T('Substitute x = ' + x + ': ' + m + '(' + x + ') + ' + c + ' = ' + (m * x) + ' + ' + c + ' = ' + ans + '.', 'x = ' + x + ' रखो: ' + m + '(' + x + ') + ' + c + ' = ' + ans + '।'));
  };

  // Class 7 Part I Ch 5: Parallel and Intersecting Lines
  MGEN.m7_p1_ch5 = function () {
    var a = ri(35, 145), b = 180 - a;
    if (R(2) === 0) {
      return Q(T('Two angles form a linear pair on a straight line. One angle is ' + a + '°. What is the other?', 'सीधी रेखा पर दो कोण रैखिक युग्म बनाते हैं। एक कोण ' + a + '° है, तो दूसरा कितना होगा?'),
        angleSVG(a), numOpts(b, 15, 5, 4, [a, Math.abs(90 - a), b + 10]).map(function (v) { return v + '°'; }), b + '°',
        T('Angles on a straight line add to 180°: 180° − ' + a + '° = ' + b + '°.', 'सीधी रेखा के कोणों का योग 180° है: 180° − ' + a + '° = ' + b + '°।'));
    }
    return Q(T('A transversal cuts two parallel lines. One interior angle is ' + a + '°. What is its co-interior angle on the same side?', 'तिर्यक रेखा दो समांतर रेखाओं को काटती है। एक अंतःकोण ' + a + '° है। उसी ओर का सह-अंतःकोण कितना होगा?'),
      mathBox(a + '° + ? = 180°'), numOpts(b, 15, 5, 4, [a, b + 10, Math.max(5, b - 10)]).map(function (v) { return v + '°'; }), b + '°',
      T('Co-interior angles between parallel lines add to 180°: 180° − ' + a + '° = ' + b + '°.', 'सह-अंतःकोणों का योग 180° होता है: 180° − ' + a + '° = ' + b + '°।'));
  };

  // Class 7 Part I Ch 6: Number Play (Parity & Magic Squares)
  MGEN.m7_p1_ch6 = function () {
    var a = ri(11, 99), b = ri(11, 99), isAdd = R(2) === 0;
    var val = isAdd ? a + b : a * b, isEven = val % 2 === 0;
    var ans = txt(isEven ? T('Even', 'सम') : T('Odd', 'विषम'));
    return Q(T('Without calculating, is ' + a + (isAdd ? ' + ' : ' × ') + b + ' even or odd?', 'बिना गणना किए बताओ: ' + a + (isAdd ? ' + ' : ' × ') + b + ' सम है या विषम?'),
      mathBox(a + (isAdd ? ' + ' : ' × ') + b), [txt(T('Even', 'सम')), txt(T('Odd', 'विषम'))], ans,
      isAdd ? T('Check the last digits: Even+Even=Even, Odd+Odd=Even, Even+Odd=Odd. Result is ' + ans + '.', 'अंतिम अंक देखो: सम+सम=सम, विषम+विषम=सम, सम+विषम=विषम। उत्तर ' + ans + ' है।')
        : T('Any product with at least one even number is Even; Odd × Odd is Odd. Result is ' + ans + '.', 'एक भी सम संख्या होने पर गुणनफल सम होता है; विषम × विषम = विषम। उत्तर ' + ans + ' है।'));
  };

  // Class 7 Part I Ch 7: A Tale of Three Intersecting Lines (Triangles)
  MGEN.m7_p1_ch7 = function () {
    if (R(2) === 0) {
      var a = ri(30, 80), b = ri(30, 130 - a), c = 180 - a - b;
      return Q(T('Two angles of a triangle are ' + a + '° and ' + b + '°. What is the third angle?', 'एक त्रिभुज के दो कोण ' + a + '° और ' + b + '° हैं। तीसरा कोण कितना होगा?'),
        mathBox(a + '° + ' + b + '° + ? = 180°'), numOpts(c, 15, 10, 4, [180 - a, a + b, c + 10]).map(function (v) { return v + '°'; }), c + '°',
        T('Angles of a triangle always sum to 180°: 180° − (' + a + '° + ' + b + '°) = ' + c + '°.', 'त्रिभुज के कोणों का योग 180° होता है: 180° − (' + a + '° + ' + b + '°) = ' + c + '°।'));
    }
    var ok = R(2) === 0;
    var s1 = ri(3, 7), s2 = ri(3, 7), s3 = ok ? ri(Math.abs(s1 - s2) + 1, s1 + s2 - 1) : s1 + s2 + ri(1, 3);
    var ans = txt(ok ? T('Yes', 'हाँ') : T('No', 'नहीं'));
    return Q(T('Can sides of length ' + s1 + ' cm, ' + s2 + ' cm and ' + s3 + ' cm form a triangle?', 'क्या ' + s1 + ' सेमी, ' + s2 + ' सेमी और ' + s3 + ' सेमी भुजाओं से त्रिभुज बन सकता है?'),
      mathBox(s1 + ' cm,  ' + s2 + ' cm,  ' + s3 + ' cm'), [txt(T('Yes', 'हाँ')), txt(T('No', 'नहीं'))], ans,
      ok ? T('Yes! Every pair of sides adds up to more than the third side.', 'हाँ! किन्हीं भी दो भुजाओं का योग तीसरी से बड़ा है।')
        : T('No! ' + s1 + ' + ' + s2 + ' = ' + (s1 + s2) + ', which is not greater than ' + s3 + '.', 'नहीं! ' + s1 + ' + ' + s2 + ' = ' + (s1 + s2) + ', जो ' + s3 + ' से बड़ा नहीं है।'));
  };

  // Class 7 Part I Ch 8: Working with Fractions (× and ÷)
  MGEN.m7_p1_ch8 = function () {
    var a = ri(1, 4), b = ri(a + 1, 6), c = ri(1, 4), d = ri(c + 1, 6), isDiv = R(2) === 0;
    var rn = isDiv ? a * d : a * c, rd = isDiv ? b * c : b * d, g = gcd(rn, rd);
    rn /= g; rd /= g;
    var ans = rd === 1 ? String(rn) : '{' + rn + '/' + rd + '}';
    var opts = [ans];
    var f1 = '{' + (rn + 1) + '/' + (rd === 1 ? 2 : rd) + '}', f2 = '{' + rn + '/' + (rd + 1) + '}', f3 = '{' + Math.max(1, rn - 1) + '/' + (rd + 2) + '}';
    [f1, f2, f3].forEach(function (x) { if (opts.indexOf(x) < 0) opts.push(x); });
    var expr = '{' + a + '/' + b + '} ' + (isDiv ? '÷' : '×') + ' {' + c + '/' + d + '}';
    /* Put the expression in the stem so consecutive ×/÷ items do not look identical. */
    return Q(isDiv
        ? T('Divide: ' + expr + ' = ?', 'भाग दो: ' + expr + ' = ?')
        : T('Multiply (simplest form): ' + expr + ' = ?', 'गुणा (सरलतम रूप): ' + expr + ' = ?'),
      mathBox(expr + ' = ?'), shuffle(opts), ans,
      isDiv ? T('Multiply by the reciprocal {' + d + '/' + c + '}, then simplify → ' + ans + '.', 'व्युत्क्रम {' + d + '/' + c + '} से गुणा करके सरल करो → ' + ans + '।')
        : T('Multiply tops (' + a + '×' + c + ') and bottoms (' + b + '×' + d + '), then simplify → ' + ans + '.', 'अंश×अंश और हर×हर करके सरल करो → ' + ans + '।'));
  };

  // Class 7 Part II Ch 1: Geometric Twins (Congruence)
  MGEN.m7_p2_ch1 = function () {
    var qs = [
      [T('Two triangles have all 3 pairs of sides equal. Which congruence rule proves they are congruent?', 'दो त्रिभुजों की तीनों भुजाएँ बराबर हैं। कौन-सा सर्वांगसमता नियम लागू होता है?'), ['SSS', 'SAS', 'ASA', 'RHS'], 'SSS', T('Three equal sides = SSS (Side-Side-Side).', 'तीन बराबर भुजाएँ = SSS (भुजा-भुजा-भुजा)।')],
      [T('Which of these is NOT a valid congruence rule for triangles?', 'इनमें से कौन-सा त्रिभुजों की सर्वांगसमता का नियम नहीं है?'), ['AAA', 'SSS', 'SAS', 'ASA'], 'AAA', T('AAA gives same shape (similar), not necessarily the same size!', 'AAA से केवल समान आकार मिलता है, ज़रूरी नहीं कि माप भी बराबर हो!')],
      [T('If △ABC ≅ △PQR and BC = 7 cm, which side must be 7 cm?', 'यदि △ABC ≅ △PQR और BC = 7 सेमी है, तो कौन-सी भुजा 7 सेमी होगी?'), ['QR', 'PQ', 'PR', 'AB'], 'QR', T('Match letters in order: B↔Q and C↔R, so BC = QR = 7 cm.', 'क्रम से अक्षर मिलाओ: B↔Q और C↔R, इसलिए BC = QR = 7 सेमी।')]
    ];
    var p = pick(qs);
    return Q(p[0], null, shuffle(p[1]), p[2], p[3]);
  };

  // Class 7 Part II Ch 2: Operations with Integers
  MGEN.m7_p2_ch2 = function () {
    var a = ri(2, 9) * (R(2) ? -1 : 1), b = ri(2, 8) * (R(2) ? -1 : 1);
    if (a > 0 && b > 0) a = -a;
    if (R(2) === 0) {
      var ans = a * b;
      return Q(T('Multiply these integers:', 'इन पूर्णांकों का गुणा करो:'),
        mathBox('(' + a + ') × (' + b + ') = ?'), numOpts(ans, 6, null, 4, [-ans, a + b, ans + 2]), ans,
        T('Same signs → positive (+); different signs → negative (−). (' + a + ') × (' + b + ') = ' + ans + '.', 'समान चिह्न → (+); अलग चिह्न → (−)। उत्तर = ' + ans + '।'));
    }
    var prod = a * b;
    return Q(T('Divide these integers:', 'इन पूर्णांकों का भाग दो:'),
      mathBox('(' + prod + ') ÷ (' + b + ') = ?'), numOpts(a, 4, null, 4, [-a, a + 2, a - 2]), a,
      T('Same sign rule as multiplication: (' + prod + ') ÷ (' + b + ') = ' + a + '.', 'गुणा वाला ही चिह्न नियम: (' + prod + ') ÷ (' + b + ') = ' + a + '।'));
  };

  // Class 7 Part II Ch 3: Finding Common Ground (HCF & LCM)
  MGEN.m7_p2_ch3 = function () {
    var pairs = [[8, 12], [12, 18], [6, 15], [10, 15], [9, 12], [14, 21], [8, 20], [12, 16]];
    var p = pick(pairs), isHcf = R(2) === 0;
    var ans = isHcf ? gcd(p[0], p[1]) : lcm(p[0], p[1]);
    var other = isHcf ? lcm(p[0], p[1]) : gcd(p[0], p[1]);
    return Q(isHcf ? T('Find the HCF (Highest Common Factor) of ' + p[0] + ' and ' + p[1] + '.', p[0] + ' और ' + p[1] + ' का म.स. (HCF) निकालो।')
      : T('Find the LCM (Lowest Common Multiple) of ' + p[0] + ' and ' + p[1] + '.', p[0] + ' और ' + p[1] + ' का ल.स. (LCM) निकालो।'),
      mathBox((isHcf ? 'HCF' : 'LCM') + '(' + p[0] + ', ' + p[1] + ') = ?'),
      numOpts(ans, isHcf ? 4 : 12, 1, 4, [other, p[0], p[1]]), ans,
      isHcf ? T(ans + ' is the largest number that divides both ' + p[0] + ' and ' + p[1] + ' evenly.', ans + ' सबसे बड़ी संख्या है जो ' + p[0] + ' और ' + p[1] + ' दोनों को काटती है।')
        : T(ans + ' is the smallest number that is a multiple of both ' + p[0] + ' and ' + p[1] + '.', ans + ' सबसे छोटी संख्या है जो ' + p[0] + ' और ' + p[1] + ' दोनों से कटती है।'));
  };

  // Class 7 Part II Ch 4: Another Peek Beyond the Point (Decimals × and ÷)
  MGEN.m7_p2_ch4 = function () {
    if (R(2) === 0) {
      var a = ri(2, 9), b = ri(2, 9), prod = (a * b) / 100, ans = prod.toFixed(2);
      var opts = shuffle([ans, (a * b / 10).toFixed(1), String(a * b), ((a * b + 10) / 100).toFixed(2)]);
      return Q(T('Multiply these decimals:', 'इन दशमलव संख्याओं का गुणा करो:'),
        mathBox('0.' + a + ' × 0.' + b + ' = ?'), opts, ans,
        T(a + ' × ' + b + ' = ' + (a * b) + ', with 1 + 1 = 2 decimal places → ' + ans + '.', a + ' × ' + b + ' = ' + (a * b) + ', और 1 + 1 = 2 दशमलव स्थान → ' + ans + '।'));
    }
    var d = ri(2, 9), q = ri(2, 9), num = (d * q / 10).toFixed(1);
    return Q(T('Divide these decimals:', 'इन दशमलव संख्याओं का भाग दो:'),
      mathBox(num + ' ÷ 0.' + d + ' = ?'), numOpts(q, 4, 1, 4, [q * 10, q + 1, Math.max(1, q - 1)]), q,
      T('Multiply both by 10: ' + (d * q) + ' ÷ ' + d + ' = ' + q + '.', 'दोनों को 10 से गुणा करो: ' + (d * q) + ' ÷ ' + d + ' = ' + q + '।'));
  };

  // Class 7 Part II Ch 5: Connecting the Dots... (Mean, Median, Mode)
  MGEN.m7_p2_ch5 = function () {
    if (R(2) === 0) {
      var m = ri(5, 14), d1 = ri(1, 3), d2 = ri(2, 4);
      var arr = shuffle([m - d2, m - d1, m, m + d1, m + d2]);
      return Q(T('Find the MEAN (average) of these numbers:', 'इन संख्याओं का माध्य (औसत) निकालो:'),
        mathBox(arr.join(', ')), numOpts(m, 3, 1, 4, [m + 1, m - 1, m + 2]), m,
        T('Add all 5 numbers (' + (m * 5) + ') and divide by 5 → ' + m + '.', 'पाँचों का योग (' + (m * 5) + ') ÷ 5 = ' + m + '।'));
    }
    var base = ri(3, 10), arr2 = [base, base + 2, base + 5, base + 8, base + 12];
    return Q(T('Find the MEDIAN (middle value after sorting):', 'माध्यक (क्रम में लगाने के बाद बीच का मान) निकालो:'),
      mathBox(shuffle(arr2).join(', ')), numOpts(arr2[2], 4, 1, 4, [arr2[1], arr2[3], arr2[4]]), arr2[2],
      T('Sorted: ' + arr2.join(', ') + '. The middle number is ' + arr2[2] + '.', 'क्रम में: ' + arr2.join(', ') + '। बीच की संख्या ' + arr2[2] + ' है।'));
  };

  // Class 7 Part II Ch 6: Constructions and Tilings
  MGEN.m7_p2_ch6 = function () {
    var qs = [
      [T('Which regular polygon CANNOT tile a flat floor by itself without gaps?', 'कौन-सा समबहुभुज अकेले बिना जगह छोड़े फ़र्श नहीं ढक सकता?'),
       [T('Regular pentagon', 'समपंचभुज'), T('Square', 'वर्ग'), T('Equilateral triangle', 'समबाहु त्रिभुज'), T('Regular hexagon', 'समषट्भुज')].map(txt),
       txt(T('Regular pentagon', 'समपंचभुज')),
       T('A regular pentagon angle is 108°, which does not divide 360° evenly!', 'समपंचभुज का कोण 108° होता है, जो 360° को पूरा नहीं काटता!')],
      [T('An angle of 76° is bisected with a compass. What is each half?', '76° के कोण को परकार से समद्विभाजित किया। हर आधा कोण कितना होगा?'),
       ['38°', '36°', '40°', '152°'], '38°', T('Bisecting cuts an angle in half: 76° ÷ 2 = 38°.', 'समद्विभाजक कोण को आधा करता है: 76° ÷ 2 = 38°।')],
      [T('How many regular hexagons (120° each) meet around a point in a honeycomb tiling?', 'छत्ते की टाइलिंग में एक बिंदु के चारों ओर कितने समषट्भुज (120° प्रत्येक) मिलते हैं?'),
       ['3', '4', '5', '6'], '3', T('360° ÷ 120° = 3 regular hexagons.', '360° ÷ 120° = 3 समषट्भुज।')]
    ];
    var p = pick(qs);
    return Q(p[0], null, shuffle(p[1]), p[2], p[3]);
  };

  // Class 7 Part II Ch 7: Finding the Unknown (Linear Equations)
  MGEN.m7_p2_ch7 = function () {
    var a = ri(2, 6), x = ri(2, 9), b = ri(1, 10), isPlus = R(2) === 0;
    var rhs = isPlus ? a * x + b : a * x - b;
    var expr = a + 'x ' + (isPlus ? '+ ' : '− ') + b + ' = ' + rhs;
    return Q(T('Solve for x:', 'x का मान निकालो:'),
      mathBox(expr), numOpts(x, 4, 1, 4, [x + 1, Math.max(1, x - 1), x + 2]), x,
      T((isPlus ? 'Subtract ' + b : 'Add ' + b) + ' on both sides → ' + a + 'x = ' + (a * x) + ', then divide by ' + a + ' → x = ' + x + '.', 'दोनों तरफ़ ' + b + (isPlus ? ' घटाओ' : ' जोड़ो') + ' → ' + a + 'x = ' + (a * x) + ', फिर ' + a + ' से भाग दो → x = ' + x + '।'));
  };

  // Class 8 Part I Ch 1: A Square and A Cube
  MGEN.m8_p1_ch1 = function () {
    if (R(2) === 0) {
      var n = ri(4, 15), sq = n * n;
      return Q(T('What is the square root √' + sq + '?', '√' + sq + ' (वर्गमूल) कितना है?'),
        mathBox('√' + sq + ' = ?'), numOpts(n, 4, 2, 4, [n + 1, n - 1, n + 2]), n,
        T(n + ' × ' + n + ' = ' + sq + ', so √' + sq + ' = ' + n + '.', n + ' × ' + n + ' = ' + sq + ', इसलिए √' + sq + ' = ' + n + '।'));
    }
    var m = ri(2, 6), cb = m * m * m;
    return Q(T('What is the cube root ∛' + cb + '?', '∛' + cb + ' (घनमूल) कितना है?'),
      mathBox('∛' + cb + ' = ?'), numOpts(m, 3, 1, 4, [m + 1, Math.max(1, m - 1), m * 2]), m,
      T(m + ' × ' + m + ' × ' + m + ' = ' + cb + ', so ∛' + cb + ' = ' + m + '.', m + ' × ' + m + ' × ' + m + ' = ' + cb + ', इसलिए ∛' + cb + ' = ' + m + '।'));
  };

  // Class 8 Part I Ch 2: Power Play (Exponents)
  MGEN.m8_p1_ch2 = function () {
    var kind = R(3);
    if (kind === 0) {
      var b = ri(2, 5), p1 = ri(3, 6), p2 = ri(2, 4);
      return Q(T('Simplify using laws of exponents:', 'घातांक के नियम से सरल करो:'),
        mathBox(b + '<sup>' + p1 + '</sup> × ' + b + '<sup>' + p2 + '</sup> = ?'),
        shuffle([b + '<sup>' + (p1 + p2) + '</sup>', b + '<sup>' + (p1 * p2) + '</sup>', (b * b) + '<sup>' + (p1 + p2) + '</sup>', b + '<sup>' + Math.abs(p1 - p2) + '</sup>']),
        b + '<sup>' + (p1 + p2) + '</sup>',
        T('Same base: add the exponents! ' + p1 + ' + ' + p2 + ' = ' + (p1 + p2) + '.', 'समान आधार: घातें जोड़ो! ' + p1 + ' + ' + p2 + ' = ' + (p1 + p2) + '।'));
    }
    if (kind === 1) {
      var n = ri(2, 19);
      return Q(T('What is the value of ' + n + '⁰?', n + '⁰ का मान कितना होता है?'),
        mathBox(n + '<sup>0</sup> = ?'), shuffle(['1', '0', String(n), '-1']), '1',
        T('Any non-zero number raised to the power 0 is ALWAYS 1!', 'किसी भी अशून्य संख्या की घात 0 हमेशा 1 होती है!'));
    }
    var a = ri(2, 5), p3 = ri(5, 8), p4 = ri(2, 4);
    return Q(T('Simplify using laws of exponents:', 'घातांक के नियम से सरल करो:'),
      mathBox(a + '<sup>' + p3 + '</sup> ÷ ' + a + '<sup>' + p4 + '</sup> = ?'),
      shuffle([a + '<sup>' + (p3 - p4) + '</sup>', a + '<sup>' + (p3 + p4) + '</sup>', '1', a + '<sup>' + (p3 - p4 + 1) + '</sup>']),
      a + '<sup>' + (p3 - p4) + '</sup>',
      T('Same base: subtract the exponents! ' + p3 + ' − ' + p4 + ' = ' + (p3 - p4) + '.', 'समान आधार: घातें घटाओ! ' + p3 + ' − ' + p4 + ' = ' + (p3 - p4) + '।'));
  };

  // Class 8 Part I Ch 3: A Story of Numbers (Roman & Binary)
  MGEN.m8_p1_ch3 = function () {
    if (R(2) === 0) {
      var rom = [['XIV', 14], ['XIX', 19], ['XXIV', 24], ['XL', 40], ['XLIV', 44], ['LXV', 65], ['XC', 90]];
      var p = pick(rom);
      return Q(T('What number is the Roman numeral ' + p[0] + '?', 'रोमन अंक ' + p[0] + ' किस संख्या को दर्शाता है?'),
        mathBox(p[0] + ' = ?'), numOpts(p[1], 10, 1, 4, [p[1] + 2, p[1] - 2, p[1] + 10]), p[1],
        T(p[0] + ' = ' + p[1] + ' (smaller symbol before bigger means subtract!).', p[0] + ' = ' + p[1] + ' (बड़े से पहले छोटा अंक हो तो घटाते हैं!)।'));
    }
    var n = ri(5, 15), bin = n.toString(2);
    return Q(T('Convert the binary (base-2) number ' + bin + '₂ to base-10.', 'बाइनरी (आधार-2) संख्या ' + bin + '₂ को सामान्य (आधार-10) संख्या में बदलो।'),
      mathBox(bin + '<sub>2</sub> = ?'), numOpts(n, 4, 1, 4, [n + 1, n - 1, n + 2]), n,
      T('Add the powers of 2 (8, 4, 2, 1) where there is a 1: ' + bin + '₂ = ' + n + '.', 'जहाँ 1 है वहाँ 2 की घातें (8, 4, 2, 1) जोड़ो: ' + bin + '₂ = ' + n + '।'));
  };

  // Class 8 Part I Ch 4: Quadrilaterals
  MGEN.m8_p1_ch4 = function () {
    if (R(2) === 0) {
      var a = ri(60, 110), b = ri(60, 110), c = ri(55, 100), d = 360 - a - b - c;
      return Q(T('Three angles of a quadrilateral are ' + a + '°, ' + b + '° and ' + c + '°. Find the fourth angle.', 'एक चतुर्भुज के तीन कोण ' + a + '°, ' + b + '° और ' + c + '° हैं। चौथा कोण निकालो।'),
        mathBox(a + '° + ' + b + '° + ' + c + '° + ? = 360°'), numOpts(d, 15, 15, 4, [180 - c, d + 10, d - 10]).map(function (v) { return v + '°'; }), d + '°',
        T('All 4 angles of a quadrilateral add to 360°: 360° − ' + (a + b + c) + '° = ' + d + '°.', 'चतुर्भुज के चारों कोणों का योग 360° है: 360° − ' + (a + b + c) + '° = ' + d + '°।'));
    }
    var x = ri(50, 130), y = 180 - x;
    return Q(T('In a parallelogram, one angle is ' + x + '°. What is the adjacent angle?', 'समांतर चतुर्भुज में एक कोण ' + x + '° है। उसका आसन्न कोण कितना होगा?'),
      mathBox(x + '° + ? = 180°'), numOpts(y, 15, 20, 4, [x, y + 10, Math.max(10, y - 10)]).map(function (v) { return v + '°'; }), y + '°',
      T('Adjacent angles in a parallelogram add to 180°: 180° − ' + x + '° = ' + y + '°.', 'समांतर चतुर्भुज के आसन्न कोणों का योग 180° होता है: 180° − ' + x + '° = ' + y + '°।'));
  };

  // Class 8 Part I Ch 5: Number Play (Divisibility)
  MGEN.m8_p1_ch5 = function () {
    var a = ri(1, 8), b = ri(1, 8), rem = (a + b) % 9, x = (9 - rem) % 9;
    var numStr = String(a) + 'x' + String(b);
    return Q(T('The 3-digit number ' + numStr + ' is divisible by 9. Which digit can x be?', '3-अंकीय संख्या ' + numStr + ', 9 से विभाज्य है। x कौन-सा अंक हो सकता है?'),
      mathBox(a + ' + x + ' + b + ' = multiple of 9'), numOpts(x, 3, 0, 4, [(x + 1) % 10, (x + 2) % 10, (x + 3) % 10]), x,
      T('Sum of digits = ' + a + ' + ' + x + ' + ' + b + ' = ' + (a + b + x) + ', which is divisible by 9!', 'अंकों का योग = ' + a + ' + ' + x + ' + ' + b + ' = ' + (a + b + x) + ', जो 9 से कटता है!'));
  };

  // Class 8 Part I Ch 6: We Distribute, Yet Things Multiply (Identities)
  MGEN.m8_p1_ch6 = function () {
    if (R(2) === 0) {
      var b = ri(3, 8), ans = 'x² + ' + (2 * b) + 'x + ' + (b * b);
      var opts = shuffle([ans, 'x² + ' + (b * b), 'x² + ' + b + 'x + ' + (b * b), 'x² + ' + (2 * b) + 'x + ' + (2 * b)]);
      return Q(T('Expand (x + ' + b + ')² using the identity (a + b)² = a² + 2ab + b².', 'सर्वसमिका (a + b)² = a² + 2ab + b² से (x + ' + b + ')² का प्रसार करो।'),
        mathBox('(x + ' + b + ')² = ?'), opts, ans,
        T('a = x, b = ' + b + ' → x² + 2(' + b + ')x + ' + b + '² = ' + ans + '.', 'a = x, b = ' + b + ' → x² + 2(' + b + ')x + ' + b + '² = ' + ans + '।'));
    }
    var m = pick([20, 30, 40, 50]), d = ri(1, 3), ans2 = m * m - d * d;
    return Q(T('Use (a − b)(a + b) = a² − b² to find ' + (m - d) + ' × ' + (m + d) + '.', '(a − b)(a + b) = a² − b² से ' + (m - d) + ' × ' + (m + d) + ' निकालो।'),
      mathBox((m - d) + ' × ' + (m + d) + ' = ' + m + '² − ' + d + '²'), numOpts(ans2, 10, 10, 4, [m * m + d * d, m * m - d, ans2 + 2]), ans2,
      T(m + '² − ' + d + '² = ' + (m * m) + ' − ' + (d * d) + ' = ' + ans2 + '.', m + '² − ' + d + '² = ' + (m * m) + ' − ' + (d * d) + ' = ' + ans2 + '।'));
  };

  // Class 8 Part I Ch 7: Proportional Reasoning-1 (Ratios & Unitary Method)
  MGEN.m8_p1_ch7 = function () {
    if (R(2) === 0) {
      var a = ri(2, 5), b = ri(2, 6); while (gcd(a, b) !== 1) b++;
      var k = ri(2, 6), ans = a + ' : ' + b;
      var opts = shuffle([ans, b + ' : ' + a, (a * 2) + ' : ' + b, a + ' : ' + (b + 1)]);
      return Q(T('Write the ratio ' + (a * k) + ' : ' + (b * k) + ' in simplest form.', 'अनुपात ' + (a * k) + ' : ' + (b * k) + ' को सरलतम रूप में लिखो।'),
        mathBox((a * k) + ' : ' + (b * k)), opts, ans,
        T('Divide both terms by their HCF (' + k + ') → ' + ans + '.', 'दोनों पदों को म.स. (' + k + ') से भाग दो → ' + ans + '।'));
    }
    var n1 = ri(3, 6), unit = ri(12, 30), n2 = ri(n1 + 1, n1 + 5), ans2 = unit * n2;
    return Q(T('If ' + n1 + ' notebooks cost ₹' + (n1 * unit) + ', how much do ' + n2 + ' notebooks cost?', 'यदि ' + n1 + ' कॉपियों की क़ीमत ₹' + (n1 * unit) + ' है, तो ' + n2 + ' कॉपियों की क़ीमत क्या होगी?'),
      mathBox(n1 + ' → ₹' + (n1 * unit) + '   |   ' + n2 + ' → ?'), numOpts(ans2, 20, 10, 4, [ans2 + unit, ans2 - unit, unit]), ans2,
      T('1 notebook = ₹' + (n1 * unit) + ' ÷ ' + n1 + ' = ₹' + unit + '. So ' + n2 + ' notebooks = ₹' + unit + ' × ' + n2 + ' = ₹' + ans2 + '.', '1 कॉपी = ₹' + unit + ', इसलिए ' + n2 + ' कॉपियाँ = ₹' + ans2 + '।'),
      { show: function (v) { return '₹' + v; } });
  };

  // Class 8 Part II Ch 1: Fractions in Disguise (Percentages)
  MGEN.m8_p2_ch1 = function () {
    var pct = pick([10, 15, 20, 25, 30, 50]), base = pick([40, 60, 80, 120, 200, 300, 400]);
    var ans = Math.round(pct * base / 100);
    return Q(T('What is ' + pct + '% of ' + base + '?', base + ' का ' + pct + '% कितना होता है?'),
      mathBox(pct + '% of ' + base + ' = ?'), numOpts(ans, 10, 1, 4, [ans + 10, Math.max(1, ans - 10), Math.round(base / pct)]), ans,
      T(pct + '% of ' + base + ' = {' + pct + '/100} × ' + base + ' = ' + ans + '.', base + ' का ' + pct + '% = {' + pct + '/100} × ' + base + ' = ' + ans + '।'));
  };

  // Class 8 Part II Ch 2: Baudhayana-Pythagoras Theorem
  MGEN.m8_p2_ch2 = function () {
    var triples = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]];
    var tr = pick(triples), findC = R(2) === 0;
    if (findC) {
      return Q(T('Find the hypotenuse c of this right-angled triangle:', 'इस समकोण त्रिभुज का कर्ण c निकालो:'),
        rightTriSVG(tr[0], tr[1], 'c = ?'), numOpts(tr[2], 4, 2, 4, [tr[0] + tr[1], tr[2] + 1, tr[2] - 1]), tr[2],
        T('c² = ' + tr[0] + '² + ' + tr[1] + '² = ' + (tr[0] * tr[0]) + ' + ' + (tr[1] * tr[1]) + ' = ' + (tr[2] * tr[2]) + ' → c = ' + tr[2] + '.', 'c² = ' + tr[0] + '² + ' + tr[1] + '² = ' + (tr[2] * tr[2]) + ' → c = ' + tr[2] + '।'));
    }
    return Q(T('Find the missing side a of this right-angled triangle:', 'इस समकोण त्रिभुज की अज्ञात भुजा a निकालो:'),
      rightTriSVG('a = ?', tr[1], tr[2]), numOpts(tr[0], 4, 1, 4, [tr[2] - tr[1], tr[0] + 1, tr[0] + 2]), tr[0],
      T('a² = ' + tr[2] + '² − ' + tr[1] + '² = ' + (tr[2] * tr[2] - tr[1] * tr[1]) + ' → a = ' + tr[0] + '.', 'a² = ' + tr[2] + '² − ' + tr[1] + '² = ' + (tr[2] * tr[2] - tr[1] * tr[1]) + ' → a = ' + tr[0] + '।'));
  };

  // Class 8 Part II Ch 3: Proportional Reasoning-2 (Pie Charts & Inverse Proportion)
  MGEN.m8_p2_ch3 = function () {
    if (R(2) === 0) {
      var sets = [[4, 12, 8], [6, 10, 12], [5, 12, 10], [8, 9, 12], [3, 16, 6]];
      var p = pick(sets), ans = (p[0] * p[1]) / p[2];
      return Q(T(p[0] + ' workers finish a job in ' + p[1] + ' days. How many days will ' + p[2] + ' workers take?', p[0] + ' मज़दूर एक काम ' + p[1] + ' दिन में करते हैं। ' + p[2] + ' मज़दूर कितने दिन लेंगे?'),
        mathBox(p[0] + ' × ' + p[1] + ' = ' + p[2] + ' × ?'), numOpts(ans, 4, 1, 4, [ans * 2, ans + 2, Math.max(1, ans - 2)]), ans,
        T('Inverse proportion: ' + p[0] + ' × ' + p[1] + ' = ' + (p[0] * p[1]) + ', divide by ' + p[2] + ' → ' + ans + ' days.', 'प्रतिलोम समानुपात: ' + p[0] + ' × ' + p[1] + ' ÷ ' + p[2] + ' = ' + ans + ' दिन।'));
    }
    var frac = pick([[1, 4, 90], [1, 3, 120], [1, 6, 60], [1, 2, 180], [1, 5, 72], [1, 8, 45]]);
    return Q(T('In a pie chart, {' + frac[0] + '/' + frac[1] + '} of students chose Football. What is the central angle of that slice?', 'पाई चार्ट में {' + frac[0] + '/' + frac[1] + '} बच्चों ने फ़ुटबॉल चुना। इस हिस्से का केंद्रीय कोण कितना होगा?'),
      mathBox('{' + frac[0] + '/' + frac[1] + '} × 360° = ?'), shuffle([45, 60, 72, 90, 120, 180].filter(function (v) { return v === frac[2]; }).concat([60, 90, 120, 180].filter(function (v) { return v !== frac[2]; }).slice(0, 3))).map(function (v) { return v + '°'; }),
      frac[2] + '°', T('Central angle = {' + frac[0] + '/' + frac[1] + '} × 360° = ' + frac[2] + '°.', 'केंद्रीय कोण = {' + frac[0] + '/' + frac[1] + '} × 360° = ' + frac[2] + '°।'));
  };

  // Class 8 Part II Ch 4: Exploring Some Geometric Themes (Euler's Formula)
  MGEN.m8_p2_ch4 = function () {
    var solids = [
      [T('Cube', 'घन'), 6, 8, 12],
      [T('Triangular prism', 'त्रिभुजाकार प्रिज़्म'), 5, 6, 9],
      [T('Square pyramid', 'वर्गाकार पिरामिड'), 5, 5, 8],
      [T('Triangular pyramid', 'त्रिभुजाकार पिरामिड'), 4, 4, 6],
      [T('Octahedron', 'अष्टफलक'), 8, 6, 12]
    ];
    var p = pick(solids);
    return Q(T('A ' + p[0].en + ' has ' + p[1] + ' faces and ' + p[2] + ' vertices. Use Euler’s formula (F + V − E = 2) to find its edges.', p[0].hi + ' में ' + p[1] + ' फलक और ' + p[2] + ' शीर्ष हैं। ऑयलर के सूत्र (F + V − E = 2) से किनारे निकालो।'),
      mathBox('F = ' + p[1] + ',  V = ' + p[2] + '  →  E = ?'), numOpts(p[3], 3, 4, 4, [p[1] + p[2], p[3] + 2, p[3] - 2]), p[3],
      T('E = F + V − 2 = ' + p[1] + ' + ' + p[2] + ' − 2 = ' + p[3] + ' edges.', 'E = F + V − 2 = ' + p[1] + ' + ' + p[2] + ' − 2 = ' + p[3] + ' किनारे।'));
  };

  // Class 8 Part II Ch 5: Tales by Dots and Lines (Coordinates)
  MGEN.m8_p2_ch5 = function () {
    var px = ri(1, 5), py = ri(1, 5); while (py === px) py = ri(1, 5);
    var ans = '(' + px + ', ' + py + ')';
    var opts = shuffle([ans, '(' + py + ', ' + px + ')', '(' + px + ', 0)', '(0, ' + py + ')']);
    return Q(T('What are the coordinates (x, y) of point P on this graph?', 'इस ग्राफ़ पर बिंदु P के निर्देशांक (x, y) क्या हैं?'),
      gridSVG(px, py), opts, ans,
      T('Go across to x = ' + px + ', then up to y = ' + py + ' → ' + ans + '.', 'पहले x-अक्ष पर ' + px + ' चलो, फिर y-अक्ष पर ' + py + ' ऊपर जाओ → ' + ans + '।'));
  };

  // Class 8 Part II Ch 6: Algebra Play (Factorisation & Equations)
  MGEN.m8_p2_ch6 = function () {
    if (R(2) === 0) {
      var k = ri(2, 9), ans = '(x + ' + k + ')(x − ' + k + ')';
      var opts = shuffle([ans, '(x − ' + k + ')²', '(x + ' + k + ')²', '(x + ' + (k * k) + ')(x − 1)']);
      return Q(T('Factorise x² − ' + (k * k) + ':', 'x² − ' + (k * k) + ' का गुणनखंड करो:'),
        mathBox('x² − ' + (k * k) + ' = ?'), opts, ans,
        T('Use a² − b² = (a + b)(a − b) with b = ' + k + ' → ' + ans + '.', 'a² − b² = (a + b)(a − b) में b = ' + k + ' रखो → ' + ans + '।'));
    }
    var x = ri(2, 8), a = ri(4, 7), c = ri(1, a - 2), b = ri(1, Math.min(8, (a - c) * x - 1)), rhs = (a - c) * x - b;
    return Q(T('Solve for x:', 'x का मान निकालो:'),
      mathBox(a + 'x − ' + b + ' = ' + c + 'x + ' + rhs),
      numOpts(x, 3, 1, 4, [x + 1, x - 1, x + 2]), x,
      T('Move ' + c + 'x left and ' + b + ' right: ' + (a - c) + 'x = ' + ((a - c) * x) + ' → x = ' + x + '.', c + 'x को बाईं ओर और ' + b + ' को दाईं ओर ले जाओ → x = ' + x + '।'));
  };

  // Class 8 Part II Ch 7: Area (Parallelogram, Triangle, Trapezium, Circle)
  MGEN.m8_p2_ch7 = function () {
    var kind = R(3);
    if (kind === 0) {
      var b = ri(4, 12) * 2, ht = ri(3, 10), ans = (b * ht) / 2;
      return Q(T('Find the area of a triangle with base ' + b + ' cm and height ' + ht + ' cm.', 'आधार ' + b + ' सेमी और ऊँचाई ' + ht + ' सेमी वाले त्रिभुज का क्षेत्रफल निकालो।'),
        mathBox('Area = ½ × ' + b + ' × ' + ht), numOpts(ans, 10, 4, 4, [b * ht, b + ht, ans + 4]), ans,
        T('Area = ½ × base × height = ½ × ' + b + ' × ' + ht + ' = ' + ans + ' sq cm.', 'क्षेत्रफल = ½ × आधार × ऊँचाई = ' + ans + ' वर्ग सेमी।'));
    }
    if (kind === 1) {
      var a1 = ri(4, 10), b1 = a1 + ri(2, 6) * 2, h1 = ri(3, 8), ans2 = ((a1 + b1) * h1) / 2;
      return Q(T('Find the area of a trapezium with parallel sides ' + a1 + ' cm and ' + b1 + ' cm, and height ' + h1 + ' cm.', 'समांतर भुजाएँ ' + a1 + ' सेमी, ' + b1 + ' सेमी और ऊँचाई ' + h1 + ' सेमी वाले समलंब का क्षेत्रफल निकालो।'),
        mathBox('Area = ½ × (' + a1 + ' + ' + b1 + ') × ' + h1), numOpts(ans2, 12, 6, 4, [(a1 + b1) * h1, ans2 + h1, ans2 - h1]), ans2,
        T('Area = ½ × (' + a1 + ' + ' + b1 + ') × ' + h1 + ' = ' + ans2 + ' sq cm.', 'क्षेत्रफल = ½ × (' + a1 + ' + ' + b1 + ') × ' + h1 + ' = ' + ans2 + ' वर्ग सेमी।'));
    }
    var r = pick([7, 14]), ans3 = Math.round(22 * r * r / 7);
    return Q(T('Find the area of a circle of radius ' + r + ' cm (use π = {22/7}).', r + ' सेमी त्रिज्या वाले वृत्त का क्षेत्रफल निकालो (π = {22/7})।'),
      circleSVG(r, 'r = ' + r + ' cm'), numOpts(ans3, 40, 20, 4, [2 * 22 * r / 7, ans3 + 22, ans3 - 22]), ans3,
      T('Area = πr² = {22/7} × ' + r + ' × ' + r + ' = ' + ans3 + ' sq cm.', 'क्षेत्रफल = πr² = {22/7} × ' + r + ' × ' + r + ' = ' + ans3 + ' वर्ग सेमी।'));
  };

  /* ================= 39 NCERT GANITA PRAKASH TOPICS (Classes 6-8) ================= */
  var MTOPICS = [
    // Class 6: Ganita Prakash, Grade 6
    { id: 'm6_ch1', cls: 6, part: 0, ch: 1, pdf: 'fegp101', e: '🔢', t: T('Patterns in Mathematics', 'गणित में पैटर्न'), sub: T('Number & shape sequences', 'संख्या और आकार के पैटर्न'), needs: 'c4_pattern' },
    { id: 'm6_ch2', cls: 6, part: 0, ch: 2, pdf: 'fegp102', e: '📐', t: T('Lines and Angles', 'रेखाएँ और कोण'), sub: T('Rays, degrees, acute/right/obtuse', 'किरण, डिग्री, कोणों के प्रकार'), needs: 'c5_angle' },
    { id: 'm6_ch3', cls: 6, part: 0, ch: 3, pdf: 'fegp103', e: '🎲', t: T('Number Play', 'संख्याओं का खेल'), sub: T('Palindromes, 6174 & estimation', 'पैलिंड्रोम, 6174 और अनुमान'), needs: 'c5_big' },
    { id: 'm6_ch4', cls: 6, part: 0, ch: 4, pdf: 'fegp104', e: '📊', t: T('Data Handling and Presentation', 'आँकड़ों का प्रबंधन'), sub: T('Tally marks, pictographs, bar graphs', 'टैली, चित्रालेख, दंड आलेख'), needs: 'c5_data' },
    { id: 'm6_ch5', cls: 6, part: 0, ch: 5, pdf: 'fegp105', e: '🧩', t: T('Prime Time', 'अभाज्य समय'), sub: T('Factors, multiples, primes & divisibility', 'गुणनखंड, गुणज और अभाज्य'), needs: 'c4_times', lessons: ['factors_multiples'] },
    { id: 'm6_ch6', cls: 6, part: 0, ch: 6, pdf: 'fegp106', e: '🔲', t: T('Perimeter and Area', 'परिमाप और क्षेत्रफल'), sub: T('Rectangles, squares & triangles', 'आयत, वर्ग और त्रिभुज'), needs: 'c5_area' },
    { id: 'm6_ch7', cls: 6, part: 0, ch: 7, pdf: 'fegp107', e: '🍕', t: T('Fractions', 'भिन्न'), sub: T('Equivalent, simplest form, adding', 'समतुल्य, सरलतम रूप और जोड़'), needs: 'c5_frac', lessons: ['equiv_frac', 'add_unlike'] },
    { id: 'm6_ch8', cls: 6, part: 0, ch: 8, pdf: 'fegp108', e: '🧭', t: T('Playing with Constructions', 'रचनाओं के साथ खेल'), sub: T('Circles, compass, squares & diagonals', 'वृत्त, परकार और विकर्ण'), needs: 'm6_ch2' },
    { id: 'm6_ch9', cls: 6, part: 0, ch: 9, pdf: 'fegp109', e: '🦋', t: T('Symmetry', 'सममिति'), sub: T('Mirror lines & rotational symmetry', 'सममिति रेखा और घूर्णन'), needs: 'c5_sym' },
    { id: 'm6_ch10', cls: 6, part: 0, ch: 10, pdf: 'fegp110', e: '🌡️', t: T('The Other Side of Zero', 'शून्य के दूसरी ओर'), sub: T('Integers & negative numbers', 'पूर्णांक और ऋणात्मक संख्याएँ'), needs: 'c5_big' },

    // Class 7, Part I: Ganita Prakash
    { id: 'm7_p1_ch1', cls: 7, part: 1, ch: 1, pdf: 'gegp101', e: '🌍', t: T('Large Numbers Around Us', 'हमारे आस-पास बड़ी संख्याएँ'), sub: T('Lakhs, crores, millions & rounding', 'लाख, करोड़, मिलियन और सन्निकटन'), needs: 'm6_ch3' },
    { id: 'm7_p1_ch2', cls: 7, part: 1, ch: 2, pdf: 'gegp102', e: '🧮', t: T('Arithmetic Expressions', 'अंकगणितीय व्यंजक'), sub: T('Terms, brackets & order of operations', 'पद, कोष्ठक और संक्रिया क्रम'), needs: 'm6_ch1' },
    { id: 'm7_p1_ch3', cls: 7, part: 1, ch: 3, pdf: 'gegp103', e: '🔎', t: T('A Peek Beyond the Point', 'दशमलव के पार एक झलक'), sub: T('Tenths, hundredths, comparing & adding', 'दशमलव तुलना, जोड़ और घटाव'), needs: 'm6_ch7' },
    { id: 'm7_p1_ch4', cls: 7, part: 1, ch: 4, pdf: 'gegp104', e: '🔤', t: T('Expressions using Letter-Numbers', 'अक्षर-संख्याओं वाले व्यंजक'), sub: T('Variables, substitution & like terms', 'चर, मान निकालना और समान पद'), needs: 'm7_p1_ch2' },
    { id: 'm7_p1_ch5', cls: 7, part: 1, ch: 5, pdf: 'gegp105', e: '🛤️', t: T('Parallel and Intersecting Lines', 'समांतर और प्रतिच्छेदी रेखाएँ'), sub: T('Linear pairs & transversal angles', 'रैखिक युग्म और तिर्यक कोण'), needs: 'm6_ch2' },
    { id: 'm7_p1_ch6', cls: 7, part: 1, ch: 6, pdf: 'gegp106', e: '✨', t: T('Number Play', 'संख्याओं का खेल'), sub: T('Parity (even/odd), magic squares', 'सम-विषम नियम और जादुई वर्ग'), needs: 'm6_ch3' },
    { id: 'm7_p1_ch7', cls: 7, part: 1, ch: 7, pdf: 'gegp107', e: '🔺', t: T('A Tale of Three Intersecting Lines', 'तीन प्रतिच्छेदी रेखाओं की कहानी'), sub: T('Triangle inequality & 180° angle sum', 'त्रिभुज के कोण (180°) और भुजाएँ'), needs: 'm7_p1_ch5' },
    { id: 'm7_p1_ch8', cls: 7, part: 1, ch: 8, pdf: 'gegp108', e: '✖️', t: T('Working with Fractions', 'भिन्नों के साथ कार्य'), sub: T('Multiplying & dividing fractions', 'भिन्नों का गुणा और भाग'), needs: 'm6_ch7', lessons: ['mult_frac'] },

    // Class 7, Part II: Ganita Prakash
    { id: 'm7_p2_ch1', cls: 7, part: 2, ch: 1, pdf: 'gegp201', e: '👯', t: T('Geometric Twins', 'ज्यामितीय जुड़वाँ'), sub: T('Congruence: SSS, SAS, ASA, RHS', 'सर्वांगसमता: SSS, SAS, ASA, RHS'), needs: 'm7_p1_ch7' },
    { id: 'm7_p2_ch2', cls: 7, part: 2, ch: 2, pdf: 'gegp202', e: '➕', t: T('Operations with Integers', 'पूर्णांकों के साथ संक्रियाएँ'), sub: T('Multiplying & dividing with + and −', 'पूर्णांकों का गुणा और भाग'), needs: 'm6_ch10' },
    { id: 'm7_p2_ch3', cls: 7, part: 2, ch: 3, pdf: 'gegp203', e: '🤝', t: T('Finding Common Ground', 'साझा आधार खोजना'), sub: T('HCF, LCM & prime factorisation', 'म.स. (HCF) और ल.स. (LCM)'), needs: 'm6_ch5', lessons: ['factors_multiples'] },
    { id: 'm7_p2_ch4', cls: 7, part: 2, ch: 4, pdf: 'gegp204', e: '💧', t: T('Another Peek Beyond the Point', 'दशमलव के पार एक और झलक'), sub: T('Multiplying & dividing decimals', 'दशमलव का गुणा और भाग'), needs: 'm7_p1_ch3' },
    { id: 'm7_p2_ch5', cls: 7, part: 2, ch: 5, pdf: 'gegp205', e: '📈', t: T('Connecting the Dots...', 'बिंदुओं को जोड़ना...'), sub: T('Mean, median, mode & double bars', 'माध्य, माध्यक, बहुलक'), needs: 'm6_ch4' },
    { id: 'm7_p2_ch6', cls: 7, part: 2, ch: 6, pdf: 'gegp206', e: '🧱', t: T('Constructions and Tilings', 'रचनाएँ और टाइलिंग'), sub: T('Bisectors & regular floor tilings', 'समद्विभाजक और नियमित टाइलिंग'), needs: 'm6_ch8' },
    { id: 'm7_p2_ch7', cls: 7, part: 2, ch: 7, pdf: 'gegp207', e: '⚖️', t: T('Finding the Unknown', 'अज्ञात को खोजना'), sub: T('Balancing & solving linear equations', 'रैखिक समीकरण हल करना'), needs: 'm7_p1_ch4' },

    // Class 8, Part I: Ganita Prakash
    { id: 'm8_p1_ch1', cls: 8, part: 1, ch: 1, pdf: 'hegp101', e: '🧊', t: T('A Square and A Cube', 'एक वर्ग और एक घन'), sub: T('Squares, √, cubes & ∛', 'वर्ग, वर्गमूल, घन और घनमूल'), needs: 'm7_p2_ch3' },
    { id: 'm8_p1_ch2', cls: 8, part: 1, ch: 2, pdf: 'hegp102', e: '⚡', t: T('Power Play', 'घातों का खेल'), sub: T('Exponents, laws & scientific notation', 'घातांक, नियम और मानक रूप'), needs: 'm8_p1_ch1' },
    { id: 'm8_p1_ch3', cls: 8, part: 1, ch: 3, pdf: 'hegp103', e: '📜', t: T('A Story of Numbers', 'संख्याओं की कहानी'), sub: T('Roman, base-10 & binary (base-2)', 'रोमन, आधार-10 और बाइनरी'), needs: 'm7_p1_ch1' },
    { id: 'm8_p1_ch4', cls: 8, part: 1, ch: 4, pdf: 'hegp104', e: '🔷', t: T('Quadrilaterals', 'चतुर्भुज'), sub: T('360° sum, parallelograms, rhombus', '360° योग, समांतर, समचतुर्भुज'), needs: 'm7_p1_ch7' },
    { id: 'm8_p1_ch5', cls: 8, part: 1, ch: 5, pdf: 'hegp105', e: '🔍', t: T('Number Play', 'संख्याओं का खेल'), sub: T('Divisibility by 3, 4, 9, 11 & 10a+b', 'विभाज्यता के नियम और पहेलियाँ'), needs: 'm7_p1_ch6' },
    { id: 'm8_p1_ch6', cls: 8, part: 1, ch: 6, pdf: 'hegp106', e: '🌿', t: T('We Distribute, Yet Things Multiply', 'वितरण और बीजीय सर्वसमिकाएँ'), sub: T('(a+b)², (a−b)² and a² − b²', 'बीजीय गुणा और तीन सर्वसमिकाएँ'), needs: 'm7_p1_ch4' },
    { id: 'm8_p1_ch7', cls: 8, part: 1, ch: 7, pdf: 'hegp107', e: '⚖️', t: T('Proportional Reasoning-1', 'आनुपातिक तर्क-1'), sub: T('Ratios, proportion & unitary method', 'अनुपात, समानुपात और ऐकिक विधि'), needs: 'm7_p1_ch8' },

    // Class 8, Part II: Ganita Prakash
    { id: 'm8_p2_ch1', cls: 8, part: 2, ch: 1, pdf: 'hegp201', e: '💯', t: T('Fractions in Disguise', 'भेष बदले भिन्न (प्रतिशत)'), sub: T('Percentages, discount, profit & SI', 'प्रतिशत, छूट, लाभ-हानि और ब्याज'), needs: 'm8_p1_ch7' },
    { id: 'm8_p2_ch2', cls: 8, part: 2, ch: 2, pdf: 'hegp202', e: '📐', t: T('The Baudhayana-Pythagoras Theorem', 'बौधायन-पाइथागोरस प्रमेय'), sub: T('Right triangles & a² + b² = c²', 'समकोण त्रिभुज और a² + b² = c²'), needs: 'm8_p1_ch1' },
    { id: 'm8_p2_ch3', cls: 8, part: 2, ch: 3, pdf: 'hegp203', e: '🥧', t: T('Proportional Reasoning-2', 'आनुपातिक तर्क-2'), sub: T('Pie charts, map scales & inverse', 'पाई चार्ट, पैमाने और प्रतिलोम'), needs: 'm8_p1_ch7' },
    { id: 'm8_p2_ch4', cls: 8, part: 2, ch: 4, pdf: 'hegp204', e: '📦', t: T('Exploring Some Geometric Themes', 'ज्यामितीय विषयों की खोज'), sub: T('3D nets, views & Euler V−E+F=2', '3D जाल, दृश्य और ऑयलर सूत्र'), needs: 'm6_ch8' },
    { id: 'm8_p2_ch5', cls: 8, part: 2, ch: 5, pdf: 'hegp205', e: '📍', t: T('Tales by Dots and Lines', 'बिंदुओं और रेखाओं की कहानियाँ'), sub: T('Coordinates (x, y) & line graphs', 'निर्देशांक (x, y) और रेखा आलेख'), needs: 'm7_p2_ch5' },
    { id: 'm8_p2_ch6', cls: 8, part: 2, ch: 6, pdf: 'hegp206', e: '🔓', t: T('Algebra Play', 'बीजगणित का खेल'), sub: T('Factorisation & equations', 'गुणनखंडन और रैखिक समीकरण'), needs: 'm8_p1_ch6' },
    { id: 'm8_p2_ch7', cls: 8, part: 2, ch: 7, pdf: 'hegp207', e: '⭕', t: T('Area', 'क्षेत्रफल'), sub: T('Parallelogram, trapezium & circle', 'समांतर चतुर्भुज, समलंब और वृत्त'), needs: 'm6_ch6' }
  ];
  var MBY = {}, BYPDF = {};
  MTOPICS.forEach(function (tp) { MBY[tp.id] = tp; BYPDF[tp.pdf] = tp; });

  /* ================= MIDDLE BRIDGES (crossing from Primary 4-5 into Middle 6-8!) ================= */
  var MCHAINS = [
    { e: '🔢', t: T('Numbers & Integers', 'संख्याएँ और पूर्णांक'), ids: ['c5_big', 'm6_ch10', 'm7_p1_ch1', 'm7_p2_ch2', 'm8_p1_ch3'] },
    { e: '🧩', t: T('Factors, Primes & Powers', 'गुणनखंड, अभाज्य और घातें'), ids: ['c4_times', 'm6_ch5', 'm7_p2_ch3', 'm8_p1_ch1', 'm8_p1_ch2'] },
    { e: '🍕', t: T('Fractions, Decimals, Ratios & %', 'भिन्न, दशमलव, अनुपात और %'), ids: ['c5_frac', 'm6_ch7', 'm7_p1_ch3', 'm7_p1_ch8', 'm7_p2_ch4', 'm8_p1_ch7', 'm8_p2_ch1', 'm8_p2_ch3'] },
    { e: '🔤', t: T('Patterns to Algebra', 'पैटर्न से बीजगणित तक'), ids: ['c4_pattern', 'm6_ch1', 'm7_p1_ch2', 'm7_p1_ch4', 'm7_p2_ch7', 'm8_p1_ch6', 'm8_p2_ch6'] },
    { e: '📐', t: T('Lines, Angles & Triangles', 'रेखाएँ, कोण और त्रिभुज'), ids: ['c5_angle', 'm6_ch2', 'm7_p1_ch5', 'm7_p1_ch7', 'm7_p2_ch1', 'm8_p1_ch4', 'm8_p2_ch2'] },
    { e: '🔲', t: T('Area, Symmetry & 3D', 'क्षेत्रफल, सममिति और 3D'), ids: ['c5_area', 'm6_ch6', 'm6_ch9', 'm6_ch8', 'm7_p2_ch6', 'm8_p2_ch4', 'm8_p2_ch7'] },
    { e: '📊', t: T('Data, Graphs & Number Play', 'आँकड़े, ग्राफ़ और संख्या खेल'), ids: ['c5_data', 'm6_ch4', 'm6_ch3', 'm7_p1_ch6', 'm7_p2_ch5', 'm8_p1_ch5', 'm8_p2_ch5'] }
  ];

  function mtopicsFor(c) { return MTOPICS.filter(function (tp) { return tp.cls === c; }); }
  function mnextTopic(c) {
    var list = mtopicsFor(c), i;
    for (i = 0; i < list.length; i++) if (!mbest(list[i].id)) return list[i];
    var low = list[0]; for (i = 1; i < list.length; i++) if (mbest(list[i].id) < mbest(low.id)) low = list[i];
    return low && mbest(low.id) < 3 ? low : null;
  }
  function mstars(n, max, cls) {
    var b = h('span', { class: 'jstars ' + (cls || ''), 'aria-label': n + ' / ' + (max || 3) });
    for (var i = 0; i < (max || 3); i++) b.appendChild(h('span', { class: i < n ? 'on' : '', 'aria-hidden': 'true' }, '★'));
    return b;
  }

  /* ================= EXPLAINER DATA (lazy loaded per data file: data/middle.json & data/secondary.json) ================= */
  var DATA_CACHE = {}, DATA_PROM = {};
  function loadDataFile(url) {
    if (DATA_CACHE[url]) return Promise.resolve(DATA_CACHE[url]);
    if (!DATA_PROM[url]) DATA_PROM[url] = fetch(url).then(function (r) { if (!r.ok) throw new Error(url + ' ' + r.status); return r.json(); })
      .then(function (d) { DATA_CACHE[url] = d; return d; }, function (e) { DATA_PROM[url] = null; throw e; });
    return DATA_PROM[url];
  }
  function loadMiddle() { return loadDataFile('data/middle.json'); }
  function loadForTopic(tp) { return loadDataFile((tp && tp.dataUrl) || 'data/middle.json'); }
  function ML(pair) { return MB.lang === 'hi' ? pair[1] : pair[0]; }
  /* Maths Labs (js/labs.js) load only when a chapter with a lab opens */
  var labsP = null;
  function loadLabs() {
    if (MB.labs) return Promise.resolve(MB.labs);
    if (!labsP) labsP = new Promise(function (res, rej) {
      var sc = document.createElement('script'); sc.src = 'js/labs.js';
      sc.onload = function () { MB.labs ? res(MB.labs) : rej(new Error('labs')); }; sc.onerror = function () { labsP = null; rej(new Error('labs')); };
      document.head.appendChild(sc);
    });
    return labsP;
  }

  /* ================= SPOT THE MISTAKE (NCERT "Mind the Mistake, Mend the Mistake") ================= */
  var MISTAKES = [
    // Class 6
    { cls: 6, q: T('Add {2/5} + {1/3}', '{2/5} + {1/3} जोड़ो'), steps: [T('Write {2/5} + {1/3}', '{2/5} + {1/3} लिखा'), T('Add tops and bottoms: {2+1 / 5+3} = {3/8}', 'अंश और हर सीधे जोड़े: {2+1 / 5+3} = {3/8}'), T('Answer: {3/8}', 'उत्तर: {3/8}')], bad: 1, why: T('Never add denominators! Convert to a common denominator first: {6/15} + {5/15} = {11/15}.', 'हर को कभी मत जोड़ो! पहले हर बराबर करो: {6/15} + {5/15} = {11/15}।') },
    { cls: 6, q: T('Which is greater: −5 or −2?', '−5 और −2 में कौन बड़ा है?'), steps: [T('Compare 5 and 2: 5 > 2', '5 और 2 की तुलना: 5 > 2'), T('So −5 > −2', 'इसलिए −5 > −2'), T('Answer: −5 is greater', 'उत्तर: −5 बड़ा है')], bad: 1, why: T('On a number line, −2 is to the RIGHT of −5, so −2 > −5!', 'संख्या रेखा पर −2, −5 के दाईं ओर है, इसलिए −2 > −5!') },
    { cls: 6, q: T('Find the perimeter of a 6 cm × 4 cm rectangle.', '6 सेमी × 4 सेमी आयत का परिमाप निकालो।'), steps: [T('Length = 6 cm, Breadth = 4 cm', 'लंबाई = 6 सेमी, चौड़ाई = 4 सेमी'), T('Perimeter = 6 × 4 = 24 cm', 'परिमाप = 6 × 4 = 24 सेमी'), T('Answer: 24 cm', 'उत्तर: 24 सेमी')], bad: 1, why: T('6 × 4 is the AREA! Perimeter is 2 × (6 + 4) = 20 cm.', '6 × 4 क्षेत्रफल है! परिमाप = 2 × (6 + 4) = 20 सेमी होता है।') },
    { cls: 6, q: T('Write the prime factorisation of 36.', '36 का अभाज्य गुणनखंडन लिखो।'), steps: [T('36 = 4 × 9', '36 = 4 × 9'), T('So prime factorisation is 4 × 9', 'इसलिए अभाज्य गुणनखंडन = 4 × 9'), T('Done!', 'हो गया!')], bad: 1, why: T('4 and 9 are composite, not prime! Keep splitting: 36 = 2 × 2 × 3 × 3.', '4 और 9 अभाज्य नहीं हैं! आगे तोड़ो: 36 = 2 × 2 × 3 × 3।') },
    // Class 7
    { cls: 7, q: T('Evaluate 3 + 4 × 5', '3 + 4 × 5 का मान निकालो'), steps: [T('Add 3 + 4 = 7 first', 'पहले 3 + 4 = 7 जोड़ा'), T('Multiply 7 × 5 = 35', 'फिर 7 × 5 = 35 किया'), T('Answer: 35', 'उत्तर: 35')], bad: 0, why: T('Multiply BEFORE adding! 4 × 5 = 20, then 3 + 20 = 23.', 'जोड़ से पहले गुणा करो! 4 × 5 = 20, फिर 3 + 20 = 23।') },
    { cls: 7, q: T('Which is greater: 0.4 or 0.38?', '0.4 और 0.38 में कौन बड़ा है?'), steps: [T('Compare 38 and 4', '38 और 4 की तुलना की'), T('Since 38 > 4, 0.38 > 0.4', 'चूँकि 38 > 4, इसलिए 0.38 > 0.4'), T('Answer: 0.38', 'उत्तर: 0.38')], bad: 1, why: T('0.4 = 0.40 (4 tenths), which is greater than 0.38 (3 tenths)!', '0.4 = 0.40 (4 दसवाँ), जो 0.38 (3 दसवाँ) से बड़ा है!') },
    { cls: 7, q: T('Calculate (−4) × (−3)', '(−4) × (−3) निकालो'), steps: [T('Multiply 4 × 3 = 12', '4 × 3 = 12 किया'), T('Both have minus signs, so answer is −12', 'दोनों में − है, इसलिए उत्तर −12'), T('Answer: −12', 'उत्तर: −12')], bad: 1, why: T('Minus × Minus = PLUS! (−4) × (−3) = +12.', 'ऋण × ऋण = धन (+)! (−4) × (−3) = +12।') },
    { cls: 7, q: T('Solve 2x − 5 = 11', '2x − 5 = 11 हल करो'), steps: [T('Move 5 to the right: 2x = 11 − 5 = 6', '5 को दाईं ओर ले गए: 2x = 11 − 5 = 6'), T('Divide by 2: x = 3', '2 से भाग दिया: x = 3'), T('Answer: x = 3', 'उत्तर: x = 3')], bad: 0, why: T('Transposing −5 across = turns it into +5! 2x = 11 + 5 = 16 → x = 8.', '−5 को = के पार ले जाने पर +5 बनता है! 2x = 16 → x = 8।') },
    // Class 8
    { cls: 8, q: T('Expand (x + 5)²', '(x + 5)² का प्रसार करो'), steps: [T('Square the first term: x²', 'पहले पद का वर्ग: x²'), T('Square the second term: 5² = 25 → x² + 25', 'दूसरे पद का वर्ग: 25 → x² + 25'), T('Answer: x² + 25', 'उत्तर: x² + 25')], bad: 1, why: T('Missing the middle term 2ab! (x + 5)² = x² + 10x + 25.', 'बीच का पद 2ab छूट गया! (x + 5)² = x² + 10x + 25।') },
    { cls: 8, q: T('Find the value of 2³', '2³ का मान निकालो'), steps: [T('Base is 2, exponent is 3', 'आधार 2 है, घात 3 है'), T('Multiply 2 × 3 = 6', '2 × 3 = 6 किया'), T('Answer: 6', 'उत्तर: 6')], bad: 1, why: T('2³ means 2 × 2 × 2 = 8, NOT 2 × 3!', '2³ का मतलब 2 × 2 × 2 = 8 है, 2 × 3 = 6 नहीं!') },
    { cls: 8, q: T('6 workers finish a wall in 10 days. How many days for 12 workers?', '6 मज़दूर 10 दिन में दीवार बनाते हैं। 12 मज़दूर कितने दिन लेंगे?'), steps: [T('Workers doubled from 6 to 12', 'मज़दूर 6 से दोगुने होकर 12 हुए'), T('So days also double: 10 × 2 = 20 days', 'इसलिए दिन भी दोगुने: 10 × 2 = 20 दिन'), T('Answer: 20 days', 'उत्तर: 20 दिन')], bad: 1, why: T('More workers take FEWER days (inverse proportion)! 6 × 10 ÷ 12 = 5 days.', 'ज़्यादा मज़दूर कम दिन लेते हैं (प्रतिलोम समानुपात)! 6 × 10 ÷ 12 = 5 दिन।') },
    { cls: 8, q: T('Write the ratio of 25 paise to ₹1.', '25 पैसे और ₹1 का अनुपात लिखो।'), steps: [T('First quantity = 25, second = 1', 'पहली राशि = 25, दूसरी = 1'), T('Ratio = 25 : 1', 'अनुपात = 25 : 1'), T('Answer: 25 : 1', 'उत्तर: 25 : 1')], bad: 1, why: T('Convert to the SAME unit first! ₹1 = 100 paise → 25 : 100 = 1 : 4.', 'पहले एक ही इकाई में बदलो! ₹1 = 100 पैसे → 25 : 100 = 1 : 4।') },
    // Class 9
    { cls: 9, q: T('Simplify √(9 + 16)', '√(9 + 16) सरल करो'), steps: [T('Split the root: √9 + √16', 'वर्गमूल अलग किया: √9 + √16'), T('= 3 + 4 = 7', '= 3 + 4 = 7'), T('Answer: 7', 'उत्तर: 7')], bad: 0, why: T('You cannot split √ across +! Add inside first: √25 = 5.', '+ के ऊपर वर्गमूल नहीं टूटता! पहले जोड़ो: √25 = 5।') },
    { cls: 9, q: T('Find the zero of p(x) = 3x + 12.', 'p(x) = 3x + 12 का शून्यक निकालो।'), steps: [T('Set 3x + 12 = 0', '3x + 12 = 0 रखा'), T('3x = 12 → x = 4', '3x = 12 → x = 4'), T('Answer: x = 4', 'उत्तर: x = 4')], bad: 1, why: T('Moving +12 across = gives −12! 3x = −12 → x = −4.', '+12 को दाईं ओर ले जाने पर −12 होता है! 3x = −12 → x = −4।') },
    { cls: 9, q: T('What is the distance of P(−4, 7) from the x-axis?', 'P(−4, 7) की x-अक्ष से दूरी क्या है?'), steps: [T('x-coordinate is −4', 'x-निर्देशांक −4 है'), T('Distance from x-axis = 4 units', 'x-अक्ष से दूरी = 4 इकाई'), T('Answer: 4 units', 'उत्तर: 4 इकाई')], bad: 1, why: T('Distance from the x-axis is |y| = 7 units! (|x| = 4 is distance from the y-axis.)', 'x-अक्ष से दूरी |y| = 7 इकाई होती है!') },
    // Class 10
    { cls: 10, q: T('Find the sum of zeros of x² − 5x + 6.', 'x² − 5x + 6 के शून्यकों का योग निकालो।'), steps: [T('Here a = 1, b = −5, c = 6', 'यहाँ a = 1, b = −5, c = 6'), T('Sum = b/a = −5', 'योग = b/a = −5'), T('Answer: −5', 'उत्तर: −5')], bad: 1, why: T('Sum of zeros is −b/a = −(−5)/1 = +5, NOT b/a!', 'शून्यकों का योग −b/a = −(−5)/1 = +5 होता है, b/a नहीं!') },
    { cls: 10, q: T('Find discriminant D of x² − 4x + 3 = 0.', 'x² − 4x + 3 = 0 का विविक्तकर D निकालो।'), steps: [T('a = 1, b = −4, c = 3', 'a = 1, b = −4, c = 3'), T('D = −4² − 4(1)(3) = −16 − 12 = −28', 'D = −16 − 12 = −28'), T('No real roots', 'कोई वास्तविक मूल नहीं')], bad: 1, why: T('(−4)² is +16, NOT −16! So D = 16 − 12 = 4 > 0 (two real roots!).', '(−4)² = +16 होता है, −16 नहीं! D = 16 − 12 = 4 > 0।') },
    { cls: 10, q: T('Find P(drawing a face card) from 52 cards.', '52 पत्तों से तस्वीर वाला पत्ता निकालने की प्रायिकता निकालो।'), steps: [T('Count J, Q, K and Aces = 16 cards', 'J, Q, K और इक्के गिने = 16 पत्ते'), T('P = {16/52} = {4/13}', 'P = {16/52} = {4/13}'), T('Answer: {4/13}', 'उत्तर: {4/13}')], bad: 0, why: T('Aces are NOT face cards! Only J, Q, K (12 cards) → {12/52} = {3/13}.', 'इक्का तस्वीर वाला पत्ता नहीं है! केवल 12 पत्ते (J, Q, K) → {12/52} = {3/13}।') }
  ];

  /* ================= words ================= */
  var MW = {
    whyTag: T('Why learn this?', 'यह क्यों सीखें?'), whyNext: T('Tap Next to try it yourself.', 'ख़ुद करके देखने के लिए आगे दबाओ।'),
    labTag: T('Try it: change it and watch', 'करके देखो: बदलो और देखो'), labOff: T('This needs the app files. Check your internet once, then it works offline.', 'इसके लिए ऐप की फ़ाइलें चाहिए। एक बार इंटरनेट जाँचो, फिर यह बिना इंटरनेट चलेगा।'),
    whereUsed: T('Where is this used?', 'यह कहाँ काम आता है?'),
    carTitle: T('My dream career', 'मेरा सपनों का करियर'), carCard: T('Doctor, IAS, engineer, pilot…: see the path and the maths you need', 'डॉक्टर, IAS, इंजीनियर, पायलट…: रास्ता और ज़रूरी गणित देखो'),
    carSub: T('Pick a career to see the path after Class 10, the exam, and which maths chapters matter most.', 'करियर चुनो: कक्षा 10 के बाद का रास्ता, परीक्षा, और कौन-से गणित अध्याय सबसे ज़रूरी हैं।'),
    carAll: T('All careers', 'सारे करियर'), carPath: T('The path', 'रास्ता'), carWhy: T('Why maths matters here', 'यहाँ गणित क्यों ज़रूरी है'),
    carMaths: T('Chapters to be strong in', 'इन अध्यायों में मज़बूत बनो'), carStart: T('Start here', 'यहाँ से शुरू करो'),
    hello: T('Hi {name}!', 'नमस्ते {name}!'),
    hello0: T('Ready for maths?', 'गणित के लिए तैयार?'),
    bookName: T('Class {n} · Ganita Prakash (NCERT)', 'कक्षा {n} · गणित प्रकाश (NCERT)'),
    bookName9: T('Class 9 · Ganita Manjari (NCERT)', 'कक्षा 9 · गणित मंजरी (NCERT)'),
    bookName10: T('Class 10 · Mathematics (NCERT)', 'कक्षा 10 · गणित (NCERT)'),
    part1_9: T('Part I · Ganita Manjari', 'भाग I · गणित मंजरी'),
    part2_9: T('Part II · Ganita Manjari', 'भाग II · गणित मंजरी'),
    arenaTitle: T('Practice Arena · Spot the Mistake', 'अभ्यास अखाड़ा · ग़लती पकड़ो'),
    arenaSub: T('Can you catch the classic NCERT slip in 3 steps?', 'क्या तुम 3 चरणों में आम ग़लती पकड़ सकते हो?'),
    mistPrompt: T('Tap the step where the mistake happened:', 'जहाँ ग़लती हुई है उस चरण को छुओ:'),
    mistRight: T('Sharp eyes! You caught the mistake.', 'तेज़ नज़र! तुमने ग़लती पकड़ ली।'),
    mistWrong: T('That step is actually fine — check another step!', 'यह चरण सही है — दूसरा चरण ध्यान से देखो!'),
    showStep: T('Reveal Step {n}', 'चरण {n} दिखाओ'),
    showAns: T('Reveal Answer', 'उत्तर दिखाओ'),
    showAll: T('Show all', 'सब दिखाओ'),
    cont: T('Continue Chapter {n}', 'अध्याय {n} जारी रखें'),
    startCh: T('Start Chapter {n}', 'अध्याय {n} शुरू करें'),
    progress: T('{a} of {b} chapters started · {s}\u00a0★', '{b} में से {a} अध्याय शुरू · {s}\u00a0★'),
    part1: T('Part I · Ganita Prakash', 'भाग I · गणित प्रकाश'),
    part2: T('Part II · Ganita Prakash', 'भाग II · गणित प्रकाश'),
    allCh: T('NCERT Chapters · Class {n}', 'NCERT अध्याय · कक्षा {n}'),
    ch: T('Ch {n}', 'अध्याय {n}'),
    learn: T('Explain', 'समझो'),
    quiz: T('Quiz', 'क्विज़'),
    skipQuiz: T('Quiz ▶', 'क्विज़ ▶'),
    keyIdea: T('Key NCERT Idea', 'मुख्य NCERT विचार'),
    workedEx: T('Worked Example', 'हल किया उदाहरण'),
    ans: T('Answer:', 'उत्तर:'),
    inLife: T('In Real Life', 'असली ज़िंदगी में'),
    remember: T('Remember', 'याद रखो'),
    ncertPdf: T('Open NCERT Chapter PDF (needs internet)', 'NCERT अध्याय PDF खोलो (इंटरनेट चाहिए)'),
    handsOn: T('Try hands-on interactive lesson', 'इंटरैक्टिव पाठ आज़माओ'),
    yourTurn: T('Your turn (Practice)', 'तुम्हारी बारी (अभ्यास)'),
    startQuiz: T('Start 5-Question Quiz ▶', '5 सवालों की क्विज़ शुरू करो ▶'),
    practiceNote: T('Practice: take your time, tap Hint anytime.', 'अभ्यास: आराम से करो, कभी भी संकेत लो।'),
    hint: T('Hint', 'संकेत'),
    tryAgain: T('Not quite — try once more!', 'थोड़ा चूक गए — एक बार फिर कोशिश करो!'),
    howTo: T('Solution:', 'हल:'),
    praise: [T('Spot on!', 'बिल्कुल सही!'), T('Well done!', 'शाबाश!'), T('Correct!', 'सही जवाब!'), T('Great thinking!', 'बहुत अच्छा सोचा!'), T('Nice work!', 'बढ़िया!')],
    end3: T('Excellent! All 5 right on the first try — this skill is Mastered.', 'शानदार! पाँचों पहली बार में सही — यह कौशल मज़बूत (Mastered) है।'),
    end2: T('Proficient glow! One more clean run unlocks Mastered (3 stars).', 'मज़बूत चमक! एक और साफ़ रन से Mastered (3 तारे) मिलेंगे।'),
    end1: T('Familiar start. Keep practising this chapter until it feels easy — depth beats rushing ahead.', 'शुरुआत अच्छी है। जल्दी अगले पर जाने से बेहतर है: इसी अध्याय को तब तक दोहराओ जब तक आसान न लगे।'),
    masteryTag: T('Mastery: {level}', 'महारत: {level}'),
    mastery3: T('Mastered', 'मज़बूत (Mastered)'),
    mastery2: T('Proficient', 'मज़बूत (Proficient)'),
    mastery1: T('Familiar', 'परिचित (Familiar)'),
    bridgeBack: T('Strengthen basics first: {t} (Class {n})', 'पहले बुनियाद पक्की करो: {t} (कक्षा {n})'),
    nextCh: T('Next chapter: Ch {n} · {t}', 'अगला अध्याय: अध्याय {n} · {t}'),
    readAgain: T('Read explainer again', 'पाठ फिर से पढ़ो'),
    tryAgainBtn: T('Try quiz again', 'क्विज़ फिर से दो'),
    allChapters: T('All chapters', 'सारे अध्याय'),
    seeAnswers: T('Review my answers', 'मेरे जवाब देखो'),
    backQ: T('Back to question ▶', 'सवाल पर वापस ▶'),
    backStars: T('Back to summary ▶', 'सारांश पर वापस ▶'),
    qOf: T('Question {i} of {n}', 'सवाल {i} / {n}'),
    warm: T('Warm-up bridge: {t} (Class {n})', 'तैयारी पुल: {t} (कक्षा {n})'),
    stuckTitle: T('Stuck on a topic?', 'किसी विषय में अटके हो?'),
    stuckSub: T('Take a quick 2-minute check to find the exact earlier gap.', 'पिछली कक्षा की सही कमी ढूँढने के लिए 2 मिनट की जाँच करो।'),
    brTitle: T('Concept Bridges (Classes 4–8)', 'विचारों के पुल (कक्षा 4–8)'),
    brSub: T('See how Middle chapters build directly on Primary ideas. Tap any step to review or practise.', 'देखो कक्षा 6–8 के अध्याय प्राथमिक कक्षाओं के विचारों पर कैसे बनते हैं। किसी भी कदम को छुओ।'),
    starMap: T('Star Map', 'तारा मानचित्र'),
    secSoon: T('Secondary (Classes 9–10) lessons are coming next!', 'सेकेंडरी (कक्षा 9–10) के पाठ जल्द आ रहे हैं!'),
    secSub: T('Browse your official NCERT chapters below, or use the gap finder to strengthen Classes 6–8 foundations.', 'नीचे अपने आधिकारिक NCERT अध्याय देखो, या कक्षा 6–8 की बुनियाद जाँचो।'),
    hiSoon: T('Higher Secondary (Classes 11–12) is coming soon!', 'उच्च माध्यमिक (कक्षा 11–12) जल्द आ रहा है!'),
    hiSub: T('Step-by-step worked solutions for Classes 11–12 are on the way. Meanwhile, try free Exam Prep Karo for JEE/NEET, or explore Class 10 chapters.', 'कक्षा 11–12 के चरण-दर-चरण हल तैयार हो रहे हैं। तब तक JEE/NEET के लिए मुफ़्त Exam Prep Karo आज़माओ, या कक्षा 10 के अध्याय देखो।'),
    examTitle: T('Free government exam prep', 'सरकार की मुफ़्त परीक्षा तैयारी'),
    examCard: T('Exam Prep Karo · Class 9–10 aptitude, JEE and NEET practice (Ministry of Education)', 'Exam Prep Karo · कक्षा 9–10 अभिरुचि, JEE और NEET अभ्यास (शिक्षा मंत्रालय)'),
    examHiTitle: T('JEE / NEET free crash course', 'JEE / NEET मुफ़्त क्रैश कोर्स'),
    examHiCard: T('Exam Prep Karo by the Ministry of Education: videos, plans and mocks', 'शिक्षा मंत्रालय का Exam Prep Karo: वीडियो, योजना और मॉक'),
    examNote: T('Opens in a new tab. Login and scores stay on their site — not in Pillalu.', 'नए टैब में खुलता है। लॉगिन और स्कोर उनकी साइट पर रहते हैं — Pillalu में नहीं।'),
    exploreMid: T('Explore Class 10 chapters', 'कक्षा 10 के अध्याय देखो'),
    next: T('Next ▶', 'आगे ▶'),
    finish: T('See results ▶', 'परिणाम देखो ▶'),
    prev: T('Back', 'पीछे'),
    exit: T('Close', 'बंद करो')
  };
  function mw(k, vars) {
    var str = txt(MW[k]);
    if (vars) str = str.replace(/\{(\w+)\}/g, function (m, x) { return vars[x] != null ? vars[x] : m; });
    return str;
  }

  /* ================= MIDDLE & SECONDARY HOME (Classes 6–10) ================= */
  function middleHome(el) {
    var st = A.st(), c = st.cls, isSec = c >= 9 && c <= 10, list = mtopicsFor(c), nx = mnextTopic(c);
    var started = 0, totalStars = 0;
    list.forEach(function (tp) { var b = mbest(tp.id); if (b) started++; totalStars += b; });
    var bookLbl = c === 9 ? mw('bookName9') : c === 10 ? mw('bookName10') : mw('bookName', { n: c });
    var grid = h('div', { class: 'home-grid' }), mainCol = h('div', { class: 'home-main' }), sideCol = h('div', { class: 'home-side' });

    var hi = MB.lang === 'hi';
    var needStartCheck = c >= 2 && !(st.startChecked && st.startChecked[c - 1]);
    var catchLead = st.goal === 'catch' && needStartCheck && started === 0;
    var heroCta = catchLead
      ? h('button', { class: 'ub-go mcta', type: 'button', onclick: function () { sfx().tap(); A.go('challenge/' + (c - 1) + '/start'); } },
          h('span', { class: 'ue', 'aria-hidden': 'true' }, '🧭'),
          h('span', { class: 'grow' },
            h('span', null, hi ? 'अपनी शुरुआत जाँचो (8 छोटे सवाल)' : 'Check my starting point'),
            h('small', null, hi ? A.clsText(c - 1) + ' से 8 सवाल · पहले क्या मज़बूत करना है' : '8 quick questions from ' + A.clsText(c - 1) + ' to find what to fix first')),
          h('span', { class: 'arrow', 'aria-hidden': 'true' }, '▶'))
      : (nx ? h('button', { class: 'ub-go mcta', type: 'button', onclick: function () { sfx().tap(); A.go((mplayed(nx.id) ? 'mplay/' : 'mlearn/') + nx.id); } },
          h('span', { class: 'ue', 'aria-hidden': 'true' }, nx.e),
          h('span', { class: 'grow' }, h('span', null, mw(mplayed(nx.id) ? 'cont' : 'startCh', { n: nx.ch })), h('small', null, txt(nx.t))),
          h('span', { class: 'arrow', 'aria-hidden': 'true' }, '▶')) : null);

    mainCol.appendChild(h('div', { class: 'unit-banner mhero' + (isSec ? ' sec-stage' : '') },
      h('div', { class: 'ub-top' },
        h('div', { class: 'grow' },
          h('span', { class: 'mbadge' }, bookLbl),
          h('h1', null, st.name ? mw('hello', { name: st.name }) : mw('hello0')),
          h('p', { class: 'ub-sub' }, mw('progress', { a: started, b: list.length, s: totalStars })))),
      heroCta));
    if (!catchLead && MB.shell && MB.shell.startCheck) MB.shell.startCheck(mainCol, c);

    function renderGroup(title, items) {
      if (!items.length) return;
      mainCol.appendChild(h('h2', { class: 'mgroup' }, title));
      var last = items[items.length - 1] === list[list.length - 1];
      MB.shell.path(mainCol, items.map(function (tp) { return { id: tp.id, e: tp.e, t: tp.t, best: mbest(tp.id), n: tp.ch }; }), nx && nx.id, function (it) { A.go('mlearn/' + it.id); }, items === p2 ? p1.length : 0, last ? c : 0);
    }

    var p1 = list.filter(function (x) { return x.part === 1; });
    var p2 = list.filter(function (x) { return x.part === 2; });
    if (p1.length || p2.length) {
      renderGroup(c === 9 ? mw('part1_9') : mw('part1'), p1);
      renderGroup(c === 9 ? mw('part2_9') : mw('part2'), p2);
    } else {
      renderGroup(mw('allCh', { n: c }), list);
    }

    if (MB.shell) { MB.shell.today(sideCol); MB.shell.foundations(sideCol, c); MB.shell.nextClass(sideCol, c); }
    sideCol.appendChild(h('button', { class: 'marena', type: 'button', onclick: function () { sfx().tap(); A.go('mistake'); } },
      h('span', { class: 'pico c2', 'aria-hidden': 'true' }, '🕵️'),
      h('span', { class: 'grow' }, h('b', null, mw('arenaTitle')), h('span', { class: 'd' }, mw('arenaSub'))),
      h('span', { 'aria-hidden': 'true', style: 'font-weight:900;color:#92400E' }, '›')));
    sideCol.appendChild(careerCard());
    if (isSec) sideCol.appendChild(examPrepCard(false));
    sideCol.appendChild(h('div', { class: 'card mstuck-card' },
      h('h3', null, '🔎 ' + mw('stuckTitle')),
      h('p', { class: 'muted small' }, mw('stuckSub')),
      h('button', { class: 'btn pri block', type: 'button', onclick: function () { A.go('stuck'); } }, MB.t('home.stuckTitle'))));
    grid.appendChild(mainCol); grid.appendChild(sideCol);
    el.appendChild(grid);
  }

  /* ================= SECONDARY (9–10) & HIGHER SECONDARY (11–12) HOMES ================= */
  function upperHome(el, isHigher) {
    var st = A.st(), c = st.cls;
    el.appendChild(h('div', { class: 'card mhero ' + (isHigher ? 'hi-stage' : 'sec-stage') },
      h('div', { class: 'mhero-top' },
        h('div', { class: 'grow' },
          h('span', { class: 'mbadge' }, txt(stageObj(isHigher ? 'higher' : 'secondary').name) + ' · ' + A.clsText(c)),
          h('h1', null, st.name ? mw('hello', { name: st.name }) : mw('hello0'))),
        h('button', { class: 'chip mswitch', type: 'button', onclick: stageSheet }, A.clsText(c) + ' ✎'))));

    el.appendChild(h('div', { class: 'card note' },
      h('h3', null, (isHigher ? '🎓 ' : '📐 ') + mw(isHigher ? 'hiSoon' : 'secSoon')),
      h('p', { style: 'margin:0' }, mw(isHigher ? 'hiSub' : 'secSub'))));

    if (isHigher) el.appendChild(examPrepCard(true));
    el.appendChild(careerCard());
    if (!isHigher) el.appendChild(examPrepCard(false));
    el.appendChild(h('div', { class: 'row' },
      h('button', { class: 'btn pri', type: 'button', onclick: function () { A.go('stuck'); } }, '🔎 ' + MB.t('home.stuckTitle')),
      h('button', { class: 'btn', type: 'button', onclick: function () { st.cls = 10; A.save(); A.renderChrome(); A.go('home'); } }, '🧭 ' + mw('exploreMid'))));

    if (!isHigher && A.D.ncert) {
      var books = A.D.ncert.books.filter(function (b) { return b.cls === c; });
      books.forEach(function (b) {
        el.appendChild(h('h2', { class: 'mgroup' }, b.title));
        var ul = h('div', { class: 'mlist' });
        b.chapters.forEach(function (ch) {
          ul.appendChild(h('a', { class: 'mchap', href: 'https://ncert.nic.in/textbook/pdf/' + ch.pdf + '.pdf', target: '_blank', rel: 'noopener', style: 'text-decoration:none;color:inherit' },
            h('span', { class: 'mchn' }, String(ch.n)),
            h('span', { class: 'grow' }, h('span', { class: 't' }, ch.title), h('span', { class: 'sub' }, 'NCERT PDF ↗'))));
        });
        el.appendChild(ul);
      });
    }
  }

  /* ================= MIDDLE EXPLAINER (#/mlearn/<id>) ================= */
  V.mlearn = function (el, args) {
    var tp = args && args[0] && MBY[args[0]];
    if (!tp) { A.go('home'); return; }
    var m = M(); if (!m.seen[tp.id]) { m.seen[tp.id] = 1; A.save(); }
    var top = h('div', { class: 'jtop' }), body = h('div', { class: 'jlearn mlearn' }), k = 0;
    el.appendChild(top); el.appendChild(body);
    top.appendChild(h('button', { class: 'iconbtn', type: 'button', 'aria-label': mw('exit'), onclick: function () { A.go('home'); } }, '✕'));
    top.appendChild(h('span', { class: 'jtitle' }, mw('ch', { n: tp.ch }) + ' · ' + txt(tp.t)));
    var prog = h('div', { class: 'jprog', 'aria-hidden': 'true' }); top.appendChild(prog);
    top.appendChild(h('button', { class: 'btn sm jskip', type: 'button', onclick: function () { A.go('mplay/' + tp.id); } }, mw('skipQuiz')));
    body.appendChild(h('p', { class: 'muted center' }, '…'));

    loadForTopic(tp).then(function (D) {
      if (!el.isConnected) return;
      var S = D[tp.id];
      if (!S) { A.go('mplay/' + tp.id); return; }
      var pre = [];   // real-world "Why?" first, then the touchable lab, then the NCERT steps
      if (S.why) pre.push('why');
      if (S.lab) pre.push('lab');
      var off = pre.length, pages = off + S.steps.length + 2; // + tap-to-reveal worked example + summary
      var exShown = 1;
      function draw(dir) {
        prog.innerHTML = '';
        for (var i = 0; i < pages; i++) prog.appendChild(h('span', { class: i < k ? 'on' : i === k ? 'cur' : '' }));
        body.innerHTML = '';
        var card, pk = k - off;
        if (pre[k] === 'why') {
          card = h('div', { class: 'card mpanel mwhy ' + (dir < 0 ? 'back' : 'fwd') },
            h('div', { class: 'mex-tag' }, '🌍 ' + mw('whyTag')),
            h('div', { class: 'mwhy-scene', 'aria-hidden': 'true' }, S.why[0]),
            MB.hx('p', { class: 'mexplain' }, MB.lang === 'hi' ? S.why[2] : S.why[1]),
            h('p', { class: 'muted small' }, mw('whyNext')));
          speak(MB.lang === 'hi' ? S.why[2] : S.why[1], 400);
        } else if (pre[k] === 'lab') {
          var labBox = h('div', { class: 'lab' }, h('p', { class: 'muted center' }, '…'));
          card = h('div', { class: 'card mpanel mlab ' + (dir < 0 ? 'back' : 'fwd') }, h('div', { class: 'mex-tag' }, '👆 ' + mw('labTag')), labBox);
          loadLabs().then(function (Lb) { if (!labBox.isConnected || !Lb[S.lab]) return; labBox.innerHTML = ''; Lb[S.lab](labBox); }, function () { labBox.innerHTML = ''; labBox.appendChild(h('p', { class: 'muted' }, mw('labOff'))); });
        } else if (pk < S.steps.length) {
          var p = S.steps[pk];
          card = h('div', { class: 'card mpanel ' + (dir < 0 ? 'back' : 'fwd') },
            h('span', { class: 'mpnum', 'aria-hidden': 'true' }, String(pk + 1)),
            MB.hx('div', { class: 'mvisual' }, MB.lang === 'hi' && p[3] ? p[3] : p[0]),
            MB.hx('p', { class: 'mexplain' }, MB.lang === 'hi' ? p[2] : p[1]));
          speak(MB.lang === 'hi' ? p[2] : p[1], 400);
        } else if (pk === S.steps.length) {
          var ex = S.ex, totalSteps = ex.steps.length;
          var stepsEl = h('ol', { class: 'mex-steps' });
          for (var si = 0; si < Math.min(exShown, totalSteps); si++) {
            stepsEl.appendChild(h('li', { class: 'mex-step' }, h('span', { class: 'sn' }, String(si + 1)), MB.hx('span', null, ML(ex.steps[si]))));
          }
          var revRow = null;
          if (exShown <= totalSteps) {
            revRow = h('div', { class: 'mex-reveal' },
              h('button', { class: 'btn sm pri grow', type: 'button', onclick: function () { exShown++; sfx().pop(); draw(0); } },
                exShown < totalSteps ? mw('showStep', { n: exShown + 1 }) + ' ↓' : mw('showAns') + ' ✓'),
              h('button', { class: 'btn sm', type: 'button', onclick: function () { exShown = totalSteps + 1; sfx().pop(); draw(0); } }, mw('showAll')));
          }
          card = h('div', { class: 'card mpanel mex ' + (dir < 0 ? 'back' : dir > 0 ? 'fwd' : '') },
            h('div', { class: 'mex-tag' }, '✍️ ' + mw('workedEx')),
            MB.hx('p', { class: 'mex-q' }, ML(ex.q)),
            stepsEl,
            exShown > totalSteps ? h('div', { class: 'mex-ans' }, h('b', null, mw('ans') + ' '), MB.hx('span', null, ML(ex.ans))) : null,
            revRow);
          if (dir !== 0) speak(ML(ex.q), 400);
        } else {
          var extra = h('div', { class: 'mextras' });
          extra.appendChild(h('a', { class: 'btn sm block', href: 'https://ncert.nic.in/textbook/pdf/' + tp.pdf + '.pdf', target: '_blank', rel: 'noopener' }, '📖 ' + mw('ncertPdf')));
          if (tp.lessons && tp.lessons.length) {
            tp.lessons.forEach(function (lid) {
              if (A.hasLesson(lid)) extra.appendChild(h('button', { class: 'btn sm block', type: 'button', onclick: function () { A.go('lesson/' + lid); } }, '✨ ' + mw('handsOn') + ': ' + A.nm(lid)));
            });
          }
          if (S.uses || S.careers) {
            var useBox = h('div', { class: 'muses' }, h('b', null, '💼 ' + mw('whereUsed')));
            (S.uses || []).forEach(function (u) { useBox.appendChild(h('div', { class: 'muse' }, h('span', { class: 'pico c' + (1 + (S.uses.indexOf(u) % 6)), 'aria-hidden': 'true' }, u[0]), h('span', null, MB.lang === 'hi' ? u[2] : u[1]))); });
            if (S.careers && S.careers.length) {
              var cr = h('div', { class: 'jtoggles', style: 'margin-top:8px' });
              S.careers.forEach(function (cid) { cr.appendChild(h('a', { class: 'chip', href: '#/careers/' + cid }, '🎯 ' + careerName(cid))); });
              useBox.appendChild(cr);
            }
            extra.insertBefore(useBox, extra.firstChild);
          }
          card = h('div', { class: 'card mpanel jsum ' + (dir < 0 ? 'back' : 'fwd') },
            h('div', { class: 'jinfo big' }, h('span', { class: 'ji', 'aria-hidden': 'true' }, '💡'), h('div', null, h('b', null, mw('keyIdea')), MB.hx('p', null, ML(S.big)))),
            h('div', { class: 'jinfo life' }, h('span', { class: 'ji', 'aria-hidden': 'true' }, '🏠'), h('div', null, h('b', null, mw('inLife')), MB.hx('p', null, ML(S.life)))),
            h('div', { class: 'jinfo try' }, h('span', { class: 'ji', 'aria-hidden': 'true' }, '📌'), h('div', null, h('b', null, mw('remember')), MB.hx('p', null, ML(S.tip)))),
            extra, MB.shell ? MB.shell.bite(tp.pdf, 0) : null);
          speak(ML(S.big), 400);
        }
        body.appendChild(card);
        var nav = h('div', { class: 'jlnav' });
        nav.appendChild(h('button', { class: 'btn', type: 'button', disabled: k === 0 ? 'disabled' : null, 'aria-label': mw('prev'), onclick: function () { if (k > 0) { k--; sfx().whoosh(); draw(-1); } } }, '◀'));
        if (k < pages - 1) nav.appendChild(h('button', { class: 'btn pri grow jlnext', type: 'button', onclick: function () { k++; sfx().pop(); draw(1); } }, mw('next')));
        else nav.appendChild(h('button', { class: 'btn pri grow jlnext', type: 'button', onclick: function () { sfx().good(); A.go('mplay/' + tp.id + '/try'); } }, '✋ ' + mw('yourTurn') + ' ▶'));
        body.appendChild(nav);
      }
      draw(0);
    }, function () {
      if (el.isConnected) A.go('mplay/' + tp.id);
    });
  };

  /* ================= CAREER PATHS (#/careers, #/careers/<id>) ================= */
  var CAREERS = null, careersP = null;
  var CN = { ias: T('IAS / IPS', 'IAS / IPS'), doctor: T('Doctor', 'डॉक्टर'), engineer: T('Engineer', 'इंजीनियर'), architect: T('Architect', 'आर्किटेक्ट'), ca: T('CA', 'CA'), pilot: T('Pilot', 'पायलट'),
    defence: T('Defence officer', 'सेना अधिकारी'), data: T('Data scientist', 'डेटा साइंटिस्ट'), banker: T('Bank officer', 'बैंक अधिकारी'), gamedev: T('Game developer', 'गेम डेवलपर'), business: T('Entrepreneur', 'उद्यमी'), teacher: T('Maths teacher', 'गणित शिक्षक') };
  function careerName(id) { return CN[id] ? txt(CN[id]) : id; }
  function loadCareers() {
    if (CAREERS) return Promise.resolve(CAREERS);
    if (!careersP) careersP = fetch('data/careers.json').then(function (r) { if (!r.ok) throw new Error('careers'); return r.json(); }).then(function (d) { CAREERS = d; return d; }, function (e) { careersP = null; throw e; });
    return careersP;
  }
  V.careers = function (el, args) {
    var id = args && args[0];
    el.appendChild(h('p', { class: 'muted center' }, '…'));
    loadCareers().then(function (D) {
      if (!el.isConnected) return;
      el.innerHTML = '';
      var c = id && D.list.filter(function (x) { return x.id === id; })[0];
      if (!c) {
        el.appendChild(h('h1', null, '🎯 ' + mw('carTitle')));
        el.appendChild(h('p', { class: 'muted' }, mw('carSub')));
        var grid = h('div', { class: 'mcareers' });
        D.list.forEach(function (x, i) {
          grid.appendChild(h('a', { class: 'mcareer', href: '#/careers/' + x.id, style: 'animation-delay:' + i * 30 + 'ms' },
            h('span', { class: 'pico c' + (1 + i % 6), 'aria-hidden': 'true' }, x.e), h('b', null, ML(x.t))));
        });
        el.appendChild(grid);
        return;
      }
      el.appendChild(h('div', { class: 'jtop' },
        h('a', { class: 'iconbtn', href: '#/careers', 'aria-label': mw('carAll') }, '←'),
        h('span', { class: 'jtitle' }, c.e + ' ' + ML(c.t))));
      el.appendChild(h('div', { class: 'card mcar-hero' }, h('span', { class: 'mcar-e', 'aria-hidden': 'true' }, c.e), h('h1', null, ML(c.t))));
      el.appendChild(h('h2', { class: 'mgroup' }, '🛤️ ' + mw('carPath')));
      var road = h('ol', { class: 'mroad' });
      c.path.forEach(function (st, i) { road.appendChild(h('li', { style: 'animation-delay:' + i * 120 + 'ms' }, h('span', { class: 'sn' }, String(i + 1)), h('span', null, ML(st)))); });
      road.appendChild(h('li', { class: 'goal' }, h('span', { class: 'sn' }, '🏁'), h('span', null, ML(c.t))));
      el.appendChild(road);
      el.appendChild(h('div', { class: 'jinfo big' }, h('span', { class: 'ji', 'aria-hidden': 'true' }, '🧮'), h('div', null, h('b', null, mw('carWhy')), MB.hx('p', null, ML(c.why)))));
      el.appendChild(h('h2', { class: 'mgroup' }, '📚 ' + mw('carMaths')));
      var list = h('div', { class: 'mlist' }), firstTodo = null;
      c.maths.forEach(function (tid) {
        var tp = MBY[tid]; if (!tp) return;
        var b = mbest(tid); if (!firstTodo && b < 2) firstTodo = tp;
        list.appendChild(h('button', { class: 'mchap' + (b ? ' done' : ''), type: 'button', onclick: function () { sfx().tap(); A.go('mlearn/' + tid); } },
          h('span', { class: 'mchn' }, String(tp.cls)),
          h('span', { class: 'grow' }, h('span', { class: 't' }, tp.e + ' ' + txt(tp.t)), h('span', { class: 'sub' }, A.clsText(tp.cls) + ' · ' + mw('ch', { n: tp.ch }))),
          h('span', { class: 'mright' }, mstars(b))));
      });
      if (firstTodo) el.appendChild(h('button', { class: 'btn pri block', type: 'button', style: 'margin:10px 0', onclick: function () { A.go('mlearn/' + firstTodo.id); } }, '▶ ' + mw('carStart') + ': ' + txt(firstTodo.t)));
      el.appendChild(list);
      if (c.id === 'doctor' || c.id === 'engineer') el.appendChild(examPrepCard(true));
      el.appendChild(h('p', { class: 'muted small', style: 'margin-top:14px' }, 'ℹ️ ' + ML(D.note)));
    }, function () { if (el.isConnected) { el.innerHTML = ''; el.appendChild(h('div', { class: 'card note' }, mw('labOff'))); } });
  };
  function careerCard() {
    return h('a', { class: 'marena mcarcard', href: '#/careers' },
      h('span', { class: 'pico c5', 'aria-hidden': 'true' }, '🎯'),
      h('span', { class: 'grow' }, h('b', null, mw('carTitle')), h('span', { class: 'd' }, mw('carCard'))),
      h('span', { 'aria-hidden': 'true', style: 'font-weight:900' }, '›'));
  }
  /* Outbound only: Exam Prep Karo cannot be framed (X-Frame-Options DENY). Scores and login stay on their site. */
  function examPrepCard(isHigher) {
    return h('a', {
      class: 'marena mcarcard mexam',
      href: 'https://examprepkaro.education.gov.in/',
      target: '_blank',
      rel: 'noopener',
      'aria-label': mw(isHigher ? 'examHiTitle' : 'examTitle') + ' ↗'
    },
      h('span', { class: 'pico c1', 'aria-hidden': 'true' }, '📝'),
      h('span', { class: 'grow' },
        h('b', null, mw(isHigher ? 'examHiTitle' : 'examTitle') + ' ↗'),
        h('span', { class: 'd' }, mw(isHigher ? 'examHiCard' : 'examCard')),
        h('span', { class: 'd mexam-note' }, mw('examNote'))),
      h('span', { 'aria-hidden': 'true', style: 'font-weight:900' }, '›'));
  }

  /* ================= MIDDLE PRACTICE & QUIZ (#/mplay/<id>) ================= */
  V.mplay = function (el, args) {
    var tp = args && args[0] && MBY[args[0]];
    if (!tp) { A.go('home'); return; }
    var N = 5, sess = { i: 0, first: 0, last: '', seen: {}, practice: args[1] === 'try', hist: [], view: -1 };
    var top = h('div', { class: 'jtop' }), body = h('div', { class: 'jbody mbody' }), revbar = h('div', { class: 'jrevbar', hidden: 'hidden' });
    el.appendChild(top); el.appendChild(body); el.appendChild(revbar);

    function drawTop() {
      top.innerHTML = '';
      var dotsEl = h('div', { class: 'jprog', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': N, 'aria-valuenow': sess.i, 'aria-label': mw('qOf', { i: Math.min(sess.i + 1, N), n: N }) });
      for (var i = 0; i < N; i++) dotsEl.appendChild(h('span', { class: i < sess.i ? 'on' : i === sess.i ? 'cur' : '' }));
      top.appendChild(h('button', { class: 'iconbtn jbackbtn', type: 'button', 'aria-label': mw('prev'), title: mw('prev'), onclick: function () { if (sess.hist.length) review(sess.hist.length - 1); else A.go('mlearn/' + tp.id); } }, '←'));
      top.appendChild(h('button', { class: 'iconbtn', type: 'button', 'aria-label': mw('exit'), title: MB.lang === 'hi' ? 'होम' : 'Home', onclick: function () { A.go('home'); } }, '🏠'));
      top.appendChild(h('span', { class: 'jtitle' }, sess.practice ? '✋ ' + mw('yourTurn') : mw('ch', { n: tp.ch }) + ' · ' + txt(tp.t)));
      top.appendChild(dotsEl);
      if (MB.shell && MB.shell.scratchBtn) top.appendChild(MB.shell.scratchBtn());
      top.appendChild(h('button', { class: 'iconbtn jstorybtn', type: 'button', 'aria-label': mw('readAgain'), onclick: function () { A.go('mlearn/' + tp.id); } }, '📖'));
    }

    function make() {
      var q, key, n = 0, from = tp, warm = null;
      if (sess.i === 0 && tp.needs && !sess.practice && MBY[tp.needs] && MGEN[tp.needs]) {
        from = MBY[tp.needs]; warm = from;
      }
      do { q = MGEN[from.id](); key = qKey(q); n++; } while (sess.seen[key] && n < 16);
      sess.seen[key] = 1;
      if (warm) q.warm = warm;
      sess.last = key; return q;
    }

    function ask() {
      if (MB.shell && MB.shell.clearScratch) MB.shell.clearScratch();
      drawTop();
      var q = make(), tries = 0, done = false;
      body.innerHTML = ''; body.className = 'jbody mbody' + (q.pic ? ' haspic' : '');
      if (q.warm) {
        var tt = top.querySelector('.jtitle');
        if (tt) { tt.className = 'jtitle jbridgetag'; tt.textContent = '🌉 ' + mw('warm', { t: txt(q.warm.t), n: q.warm.cls }); }
      }
      body.appendChild(h('div', { class: 'jqcard mqcard' }, MB.hx('p', { class: 'jsay' }, txt(q.say))));
      if (q.pic) body.appendChild(h('div', { class: 'jpic mpic' }, q.pic));
      var optsEl = h('div', { class: 'jopts mopts' + (q.opts.length === 2 ? ' wide' : '') });
      var btns = [], feed = h('p', { class: 'jfeed', role: 'status', 'aria-live': 'polite' }), nextWrap = h('div', { class: 'jnextwrap' }), chk = MB.shell.checker(nextWrap, judge, feed);
      q.opts.forEach(function (v) {
        var shown = q.show ? q.show(v) : String(v), b = h('button', { class: 'jopt mopt', type: 'button' });
        if (typeof shown === 'string') MB.html(b, shown); else b.appendChild(shown);
        b.addEventListener('click', function () { if (!done && !b.disabled) chk.tap(b, v); });
        btns.push([b, v]); optsEl.appendChild(b);
      });
      body.appendChild(optsEl);
      if (sess.practice) {
        var hint = h('button', { class: 'btn sm jhint', type: 'button', onclick: function () {
          if (done) return; sfx().hint(); feed.className = 'jfeed how'; feed.innerHTML = '';
          feed.appendChild(h('b', null, '💡 ')); feed.appendChild(MB.hx('span', null, txt(q.why)));
        } }, '💡 ' + mw('hint'));
        body.appendChild(h('p', { class: 'jpractice' }, mw('practiceNote'), ' ', hint));
      }
      body.appendChild(MB.shell.dock(feed, nextWrap));

      function judge(b, v) {
        b.classList.add('picked');
        if (String(v) === String(q.ans)) {
          done = true; chk.done(); if (tries === 0 && !sess.practice) sess.first++;
          b.classList.add('right');
          sfx().good(); MB.vibrate(20);
          var p = pick(MW.praise); feed.className = 'jfeed good'; feed.textContent = txt(p);
          showNext();
        } else {
          tries++; sfx().bad(); MB.vibrate(40);
          b.classList.add('wrong', 'was'); b.disabled = true;
          if (tries >= (sess.practice ? 3 : 2) || btns.filter(function (x) { return !x[0].disabled; }).length <= 1) {
            done = true; chk.done();
            btns.forEach(function (x) { if (String(x[1]) === String(q.ans)) x[0].classList.add('right', 'reveal'); });
            feed.className = 'jfeed how'; feed.innerHTML = '';
            feed.appendChild(h('b', null, mw('howTo') + ' ')); feed.appendChild(MB.hx('span', null, txt(q.why)));
            setTimeout(sfx().hint, 280); showNext();
          } else {
            feed.className = 'jfeed try'; feed.textContent = mw('tryAgain');
            setTimeout(function () { b.classList.remove('wrong'); }, 450);
          }
        }
      }
      function showNext() {
        setTimeout(function () {
          var last = sess.i >= N - 1 && !sess.practice;
          var nb = h('button', { class: 'btn pri block jnext', type: 'button', onclick: function () {
            nb.disabled = true;
            if (sess.practice) {
              sess.practice = false;
              try { history.replaceState(null, '', '#/mplay/' + tp.id); } catch (e) {}
              ask(); return;
            }
            sess.hist.push({ nodes: [].slice.call(body.childNodes), cls: body.className, n: sess.i });
            sess.i++; if (sess.i >= N) finish(); else ask();
          } }, sess.practice ? mw('startQuiz') : mw(last ? 'finish' : 'next'));
          nextWrap.appendChild(nb);
        }, 320);
      }
      sfx().whoosh();
    }

    function finish() {
      var m = M(), got = sess.first >= N ? 3 : sess.first >= 3 ? 2 : 1, had = mbest(tp.id);
      var e = m.p[tp.id] || { b: 0, n: 0 };
      e.b = Math.max(had, got); e.n = (e.n || 0) + 1; e.at = new Date().toISOString();
      if (A.scheduleReview) A.scheduleReview(e, got);
      m.p[tp.id] = e;
      if (A.syncChapterConcepts) A.syncChapterConcepts(tp.pdf, tp.lessons, got);
      if (A.addMinutes) A.addMinutes(3);
      if (MB.count) MB.count('done', { t: tp.id, s: got, c: A.st().cls });
      A.save();
      top.innerHTML = ''; body.innerHTML = ''; body.className = 'jbody mbody';
      var stEl = mstars(0, 3, 'big');
      var msg = mw(got === 3 ? 'end3' : got === 2 ? 'end2' : 'end1');
      var mLevel = got >= 3 ? 'mastery3' : got >= 2 ? 'mastery2' : 'mastery1';
      body.appendChild(h('div', { class: 'card jend mend' }, h('div', { class: 'mend-emo', 'aria-hidden': 'true' }, tp.e), stEl, h('h1', null, msg),
        h('p', { class: 'badge mastery-pill', style: 'display:inline-block;margin:6px 0 8px' }, mw('masteryTag', { level: mw(mLevel) })),
        h('p', { class: 'muted small' }, A.clsText(tp.cls) + ' · ' + mw('ch', { n: tp.ch }) + ' · ' + txt(tp.t))));

      var btns = h('div', { class: 'jendbtns' });
      if (got <= 1 && tp.needs) {
        var preM = MBY[tp.needs];
        var preJ = !preM && MB.junior && MB.junior.topics.filter(function (x) { return x.id === tp.needs; })[0];
        if (preM) btns.appendChild(h('button', { class: 'btn sun block', type: 'button', onclick: function () { A.go('mlearn/' + preM.id); } }, '🌉 ' + mw('bridgeBack', { t: txt(preM.t), n: preM.cls })));
        else if (preJ) btns.appendChild(h('button', { class: 'btn sun block', type: 'button', onclick: function () { A.go('learn/' + preJ.id); } }, '🌉 ' + mw('bridgeBack', { t: txt(preJ.t), n: preJ.cls })));
      }
      /* Khan-style: prefer deepening this skill before leaping to the next chapter. */
      if (got < 3) btns.appendChild(h('button', { class: 'btn pri block', type: 'button', onclick: function () { A.route(); } }, '↻ ' + mw('tryAgainBtn')));
      var list = mtopicsFor(tp.cls), idx = list.indexOf(tp), nextCh = idx >= 0 ? list[idx + 1] : null;
      if (nextCh) btns.appendChild(h('button', { class: (got >= 3 ? 'btn pri' : 'btn') + ' block', type: 'button', onclick: function () { A.go('mlearn/' + nextCh.id); } }, '▶ ' + mw('nextCh', { n: nextCh.ch, t: txt(nextCh.t) })));
      btns.appendChild(h('button', { class: 'btn block', type: 'button', onclick: function () { review(0); } }, '👀 ' + mw('seeAnswers')));
      btns.appendChild(h('button', { class: 'btn block', type: 'button', onclick: function () { A.go('mlearn/' + tp.id); } }, '📖 ' + mw('readAgain')));
      if (got >= 3) btns.appendChild(h('button', { class: 'btn block', type: 'button', onclick: function () { A.route(); } }, '↻ ' + mw('tryAgainBtn')));
      btns.appendChild(h('button', { class: 'btn block', type: 'button', onclick: function () { A.go('home'); } }, mw('allChapters')));
      if (MB.shell) body.appendChild(MB.shell.bite(tp.pdf, 1));
      body.appendChild(btns);
      sfx().win();
      for (var i = 0; i < got; i++) (function (i) { setTimeout(function () { var k = stEl.children[i]; if (k) { k.className = 'on pop'; sfx().star(i); } }, 400 + i * 320); })(i);
    }

    var live = null;
    function detach(par) { var a = [].slice.call(par.childNodes); a.forEach(function (n) { par.removeChild(n); }); return a; }
    function attach(par, nodes) { nodes.forEach(function (n) { par.appendChild(n); }); }
    function review(k) {
      if (k < 0 || k >= sess.hist.length) return;
      if (sess.view === -1) live = { top: detach(top), body: detach(body), cls: body.className };
      else { detach(top); detach(body); }
      sess.view = k;
      var hs = sess.hist[k];
      attach(body, hs.nodes); body.className = hs.cls + ' jreview';
      top.appendChild(h('button', { class: 'iconbtn', type: 'button', 'aria-label': mw('prev'), disabled: k === 0 ? 'disabled' : null, onclick: function () { sfx().tap(); review(k - 1); } }, '◀'));
      top.appendChild(h('span', { class: 'jtitle' }, '👀 ' + mw('qOf', { i: hs.n + 1, n: N })));
      top.appendChild(h('button', { class: 'iconbtn', type: 'button', 'aria-label': mw('next'), disabled: k >= sess.hist.length - 1 ? 'disabled' : null, onclick: function () { sfx().tap(); review(k + 1); } }, '▶'));
      revbar.innerHTML = ''; revbar.hidden = false;
      revbar.appendChild(h('button', { class: 'btn pri block', type: 'button', onclick: endReview }, mw(sess.i >= N ? 'backStars' : 'backQ')));
    }
    function endReview() {
      if (sess.view === -1) return;
      detach(top); detach(body); sess.view = -1;
      attach(top, live.top); attach(body, live.body); body.className = live.cls; live = null;
      revbar.hidden = true; revbar.innerHTML = ''; sfx().tap();
    }
    ask();
  };

  /* ================= SPOT THE MISTAKE VIEW (#/mistake) ================= */
  V.mistake = function (el) {
    var c = A.st().cls || 6;
    var pool = MISTAKES.filter(function (x) { return x.cls === c; });
    if (pool.length < 3) pool = MISTAKES.filter(function (x) { return Math.abs(x.cls - c) <= 1; });
    if (!pool.length) pool = MISTAKES;
    pool = shuffle(pool);
    var idx = 0, score = 0, N = Math.min(4, pool.length);
    var top = h('div', { class: 'jtop' }), body = h('div', { class: 'jlearn mlearn' });
    el.appendChild(top); el.appendChild(body);

    function draw() {
      top.innerHTML = ''; body.innerHTML = '';
      var prog = h('div', { class: 'jprog', 'aria-hidden': 'true' });
      for (var i = 0; i < N; i++) prog.appendChild(h('span', { class: i < idx ? 'on' : i === idx ? 'cur' : '' }));
      top.appendChild(h('button', { class: 'iconbtn', type: 'button', 'aria-label': mw('prev'), title: mw('prev'), onclick: function () { if (idx > 0) { idx--; draw(); } else if (history.length > 1) history.back(); else A.go('home'); } }, '←'));
      top.appendChild(h('button', { class: 'iconbtn', type: 'button', 'aria-label': mw('exit'), title: MB.lang === 'hi' ? 'होम' : 'Home', onclick: function () { A.go('home'); } }, '🏠'));
      top.appendChild(h('span', { class: 'jtitle' }, '🕵️ ' + mw('arenaTitle')));
      top.appendChild(prog);

      if (idx >= N) {
        var got = score >= N ? 3 : score >= 2 ? 2 : 1;
        body.appendChild(h('div', { class: 'card jend mend' }, h('div', { class: 'mend-emo' }, '🕵️'), mstars(got, 3, 'big'),
          h('h1', null, score + ' / ' + N + ' ' + (MB.lang === 'hi' ? 'ग़लतियाँ पकड़ीं!' : 'mistakes caught!')),
          h('p', { class: 'muted small' }, mw('arenaSub'))));
        body.appendChild(h('div', { class: 'jendbtns' },
          h('button', { class: 'btn pri block', type: 'button', onclick: function () { A.route(); } }, '↻ ' + mw('tryAgainBtn')),
          h('button', { class: 'btn block', type: 'button', onclick: function () { A.go('home'); } }, mw('allChapters'))));
        sfx().win();
        return;
      }

      var item = pool[idx], done = false, firstTry = true;
      var card = h('div', { class: 'card mpanel' },
        h('div', { class: 'mex-tag' }, '🕵️ ' + A.clsText(item.cls)),
        MB.hx('p', { class: 'mex-q' }, txt(item.q)),
        h('p', { class: 'muted small', style: 'margin:0 0 8px' }, mw('mistPrompt')));
      var list = h('div', { class: 'mist-steps' });
      var feed = h('p', { class: 'jfeed', role: 'status', 'aria-live': 'polite' });
      var nextWrap = h('div', { class: 'jnextwrap' });

      item.steps.forEach(function (st, si) {
        var btn = h('button', { class: 'mist-btn', type: 'button' }, h('span', { class: 'sn' }, String(si + 1)), MB.hx('span', null, txt(st)));
        btn.addEventListener('click', function () {
          if (done || btn.disabled) return;
          if (si === item.bad) {
            done = true; if (firstTry) score++;
            btn.classList.add('right'); sfx().good();
            feed.className = 'jfeed good'; feed.innerHTML = '';
            feed.appendChild(h('b', null, mw('mistRight') + ' '));
            feed.appendChild(MB.hx('span', null, txt(item.why)));
            nextWrap.appendChild(h('button', { class: 'btn pri block jnext', type: 'button', onclick: function () { idx++; draw(); } }, idx + 1 < N ? mw('next') : mw('finish')));
          } else {
            firstTry = false; btn.classList.add('wrong'); btn.disabled = true; sfx().bad();
            feed.className = 'jfeed try'; feed.textContent = mw('mistWrong');
          }
        });
        list.appendChild(btn);
      });
      card.appendChild(list);
      body.appendChild(card); body.appendChild(MB.shell.dock(feed, nextWrap));
    }
    draw();
  };

  /* ================= BRIDGES: stage-aware (Middle 6-8 & Secondary 9-10!) ================= */
  var SCHAINS = [];
  var prevBridges = V.bridges;
  V.bridges = function (el, args) {
    var c = A.st().cls;
    if (!(c >= 6 && c <= 10)) return (prevBridges || (MB.junior && MB.junior.bridges) || V.home)(el, args);
    var isSec = c >= 9 && c <= 10;
    var chains = isSec && SCHAINS.length ? SCHAINS : MCHAINS;
    var jby = {};
    if (MB.junior && MB.junior.topics) MB.junior.topics.forEach(function (tp) { jby[tp.id] = tp; });
    el.appendChild(h('h1', null, '🌉 ' + (isSec ? txt(T('Concept Bridges (Classes 6–10)', 'विचारों के पुल (कक्षा 6–10)')) : mw('brTitle'))));
    el.appendChild(h('p', { class: 'muted' }, isSec ? txt(T('See how each chapter builds on earlier ones. Tap any step to review or practise.', 'देखो हर अध्याय पिछले अध्यायों पर कैसे बनता है। किसी भी कदम को छुओ।')) : mw('brSub')));
    chains.forEach(function (ch) {
      var flow = h('div', { class: 'jflow' });
      ch.ids.forEach(function (id, i) {
        var mtp = MBY[id], jtp = !mtp ? jby[id] : null;
        if (!mtp && !jtp) return;
        var cls = mtp ? mtp.cls : jtp.cls, b = mtp ? mbest(id) : (MB.junior ? MB.junior.best(id) : 0);
        if (i) flow.appendChild(h('span', { class: 'jarrow', 'aria-hidden': 'true' }, '→'));
        flow.appendChild(h('button', {
          class: 'jbnode' + (b >= 2 ? ' lit' : '') + (cls === c ? ' mine' : '') + (cls > c ? ' later' : ''),
          type: 'button',
          onclick: function () { sfx().tap(); A.go(mtp ? 'mlearn/' + id : 'learn/' + id); }
        },
          h('span', { class: 'bub', 'aria-hidden': 'true' }, mtp ? mtp.e : jtp.e),
          h('span', { class: 't' }, txt(mtp ? mtp.t : jtp.t)),
          h('span', { class: 'badge cls' }, A.clsText(cls)),
          mstars(b)));
      });
      el.appendChild(h('div', { class: 'card jchain' }, h('h3', null, ch.e + ' ' + txt(ch.t)), flow));
    });
    el.appendChild(h('div', { class: 'row' },
      h('a', { class: 'btn pri', href: '#/stuck' }, '🔎 ' + MB.t('home.stuckTitle')),
      h('a', { class: 'btn', href: '#/map' }, '🗺️ ' + mw('starMap'))));
  };

  /* ================= HOOK INTO V.home FOR CLASSES 6–12 ================= */
  var prevHome = V.home;
  V.home = function (el, args) {
    var st = A.st();
    A.renderChrome();
    if (st.cls >= 6 && st.cls <= 10 && st.role === 'student') return middleHome(el);
    if (st.cls >= 11 && st.cls <= 12 && st.role === 'student') return upperHome(el, true);
    return prevHome(el, args);
  };

  /* Allow secondary.js (and future higher.js) to plug into the exact same chapter/quiz/bridge engine */
  function register(topics, gens, chains, dataUrl) {
    topics.forEach(function (tp) {
      tp.dataUrl = dataUrl;
      MTOPICS.push(tp);
      MBY[tp.id] = tp;
      if (tp.pdf) BYPDF[tp.pdf] = tp;
    });
    Object.keys(gens || {}).forEach(function (k) { MGEN[k] = gens[k]; });
    (chains || []).forEach(function (ch) { SCHAINS.push(ch); });
  }

  MB.middle = { topics: MTOPICS, byId: MBY, byPdf: BYPDF, chains: MCHAINS, schains: SCHAINS, gen: MGEN, best: mbest, words: MW, register: register,
    helpers: { T: T, R: R, ri: ri, pick: pick, shuffle: shuffle, txt: txt, gcd: gcd, lcm: lcm, fmt: fmt, numOpts: numOpts, Q: Q, mathBox: mathBox, rightTriSVG: rightTriSVG, circleSVG: circleSVG, gridSVG: gridSVG, angleSVG: angleSVG } };
})();
