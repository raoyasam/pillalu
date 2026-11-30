/* MathBridge Maths Labs: touchable, real-world drawings for Classes 6-12 (loaded only when a chapter with a lab opens).
   Each lab: MB.labs[id](box) draws an SVG scene with sliders/buttons, a live maths read-out and a small challenge.
   Plain SVG, no libraries, works offline. All text is English + Hindi. */
(function () {
  'use strict';
  var MB = window.MB, h = MB.h, s = MB.s;
  function T(en, hi) { return { en: en, hi: hi }; }
  function t(o) { return MB.L(o); }
  function hi() { return MB.lang === 'hi'; }
  function fmt(n, d) { var x = Math.round(n * Math.pow(10, d || 0)) / Math.pow(10, d || 0); return x.toLocaleString('en-IN'); }
  function sfx(k) { var S = MB.junior && MB.junior.sfx; if (S && S[k]) S[k](); }
  function svg(w, hgt, cls) { return s('svg', { viewBox: '0 0 ' + w + ' ' + hgt, class: 'labsvg ' + (cls || ''), role: 'img' }); }
  function tx(x, y, str, a) { a = a || {}; a.x = x; a.y = y; return s('text', a, str); }
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }
  /* a labelled slider (big thumb for small fingers) */
  function slider(label, min, max, step, val, unit, on) {
    var out = h('b', { class: 'lsval' }, val + (unit || ''));
    var inp = h('input', { type: 'range', min: min, max: max, step: step, value: val, 'aria-label': t(label) });
    inp.addEventListener('input', function () { var v = Number(inp.value); out.textContent = v + (unit || ''); on(v); });
    inp.addEventListener('change', function () { sfx('tick'); });
    return h('label', { class: 'lslider' }, h('span', null, t(label)), out, inp);
  }
  function readout() { return h('div', { class: 'lread', 'aria-live': 'polite' }); }
  function line(el, html) { el.appendChild(MB.hx('p', null, html)); }
  function win(el, msg) { el.className = 'lwin show'; el.textContent = '🎉 ' + t(msg); sfx('good'); }
  function frame(box, title, how) {
    box.appendChild(h('div', { class: 'ltitle' }, h('b', null, t(title)), h('span', { class: 'muted small' }, t(how))));
  }
  var L = {};

  /* ---------- Class 6 · Perimeter and Area: tile a room and put a border round it ---------- */
  L.room = function (box) {
    var st = { l: 6, b: 4 }, seen = {}, done = false, first = true;
    frame(box, T('🏠 Room Lab: tiles inside, border outside', '🏠 कमरा लैब: अंदर टाइलें, किनारे पर बॉर्डर'),
      T('Change the room. Tiles cover the AREA; the border runs along the PERIMETER.', 'कमरा बदलो। टाइलें क्षेत्रफल ढकती हैं; बॉर्डर परिमाप पर चलता है।'));
    var pic = svg(320, 230), rd = readout(), goal = h('p', { class: 'lgoal' }, '🎯 ' + t(T('Challenge: find two rooms with the SAME area but DIFFERENT perimeters.', 'चुनौती: ऐसे दो कमरे ढूँढो जिनका क्षेत्रफल बराबर हो पर परिमाप अलग।'))), ok = h('p', { class: 'lwin' });
    box.appendChild(pic);
    box.appendChild(h('div', { class: 'lctl' },
      slider(T('Length', 'लंबाई'), 1, 10, 1, st.l, ' m', function (v) { st.l = v; draw(); }),
      slider(T('Breadth', 'चौड़ाई'), 1, 8, 1, st.b, ' m', function (v) { st.b = v; draw(); })));
    box.appendChild(rd); box.appendChild(goal); box.appendChild(ok);
    function draw() {
      clear(pic);
      var u = Math.min(260 / st.l, 170 / st.b), W = st.l * u, H = st.b * u, x0 = (320 - W) / 2 + 8, y0 = 14;
      for (var i = 0; i < st.l; i++) for (var j = 0; j < st.b; j++)
        pic.appendChild(s('rect', { x: x0 + i * u + 1, y: y0 + j * u + 1, width: u - 2, height: u - 2, rx: 3, fill: (i + j) % 2 ? '#BFE3F2' : '#DDF0F8', class: first ? 'ltile' : null, style: first ? 'animation-delay:' + (i + j) * 25 + 'ms' : null }));
      pic.appendChild(s('rect', { x: x0, y: y0, width: W, height: H, fill: 'none', stroke: '#E4577F', 'stroke-width': 5, 'stroke-dasharray': '10 6', class: 'lborder' }));
      pic.appendChild(tx(x0 + W / 2, y0 + H + 22, (hi() ? 'लंबाई = ' : 'length = ') + st.l + ' m', { 'text-anchor': 'middle', class: 'llab' }));
      pic.appendChild(tx(x0 - 8, y0 + H / 2, (hi() ? 'चौड़ाई = ' : 'breadth = ') + st.b + ' m', { 'text-anchor': 'middle', class: 'llab', transform: 'rotate(-90 ' + (x0 - 8) + ' ' + (y0 + H / 2) + ')' }));
      first = false;
      var A = st.l * st.b, P = 2 * (st.l + st.b);
      clear(rd);
      line(rd, (hi() ? '🟦 क्षेत्रफल = लंबाई × चौड़ाई = ' : '🟦 Area = length × breadth = ') + st.l + ' × ' + st.b + ' = <b>' + A + (hi() ? ' वर्ग मी' : ' sq m') + '</b> → ' + A + (hi() ? ' टाइलें × ₹60 = ₹' : ' tiles × ₹60 = ₹') + fmt(A * 60));
      line(rd, (hi() ? '🟥 परिमाप = 2 × (लंबाई + चौड़ाई) = ' : '🟥 Perimeter = 2 × (length + breadth) = ') + '2 × (' + st.l + ' + ' + st.b + ') = <b>' + P + ' m</b> → ' + (hi() ? 'बॉर्डर × ₹25 = ₹' : 'border × ₹25 = ₹') + fmt(P * 25));
      if (!seen[A]) seen[A] = {};
      seen[A][P] = st.l + '×' + st.b;
      var ps = Object.keys(seen[A]);
      if (!done && ps.length > 1) { done = true; win(ok, T('Yes! ' + ps.map(function (p) { return seen[A][p] + ' (perimeter ' + p + ' m)'; }).join(' and ') + ' both have area ' + A + ' sq m. Same tiles, different border!', 'हाँ! ' + ps.map(function (p) { return seen[A][p] + ' (परिमाप ' + p + ' मी)'; }).join(' और ') + ' दोनों का क्षेत्रफल ' + A + ' वर्ग मी है। टाइलें उतनी ही, बॉर्डर अलग!')); }
    }
    draw();
  };

  /* ---------- Class 7 · Letter-numbers: what is in the bag? (a balance) ---------- */
  L.balance = function (box) {
    var P = [[3, 2, 14], [2, 5, 13], [4, 1, 21], [5, 3, 18]], pi = 0, st;
    frame(box, T('⚖️ Balance Lab: how heavy is one bag?', '⚖️ तराज़ू लैब: एक थैला कितना भारी है?'),
      T('Each bag weighs x kg. Keep the scale level: whatever you do to one side, do to the other.', 'हर थैले का भार x किग्रा है। तराज़ू बराबर रखो: एक तरफ़ जो करो, दूसरी तरफ़ भी करो।'));
    var pic = svg(320, 190), eq = h('div', { class: 'leq' }), rd = h('p', { class: 'lwin' }), btns = h('div', { class: 'lbtns' });
    box.appendChild(pic); box.appendChild(eq); box.appendChild(btns); box.appendChild(rd);
    function reset() { var p = P[pi % P.length]; st = { n: p[0], a: p[1], r: p[2], tilt: 0, x: (p[2] - p[1]) / p[0] }; rd.className = 'lwin'; rd.textContent = ''; draw(); }
    function draw() {
      clear(pic);
      var tilt = st.tilt * 9;
      pic.appendChild(s('polygon', { points: '160,58 146,176 174,176', fill: '#8B6B3E' }));
      var g = s('g', { transform: 'rotate(' + tilt + ' 160 58)', class: 'lbeam' });
      g.appendChild(s('rect', { x: 30, y: 54, width: 260, height: 8, rx: 4, fill: '#5B4A33' }));
      [[70, 'L'], [250, 'R']].forEach(function (pp) {
        var cx = pp[0], pan = s('g', null);
        pan.appendChild(s('line', { x1: cx, y1: 58, x2: cx - 38, y2: 120, stroke: '#5B4A33', 'stroke-width': 2 }));
        pan.appendChild(s('line', { x1: cx, y1: 58, x2: cx + 38, y2: 120, stroke: '#5B4A33', 'stroke-width': 2 }));
        pan.appendChild(s('path', { d: 'M' + (cx - 50) + ' 120 h100 q-8 14 -50 14 q-42 0 -50 -14z', fill: '#C9A46A' }));
        var items = [];
        if (pp[1] === 'L') { for (var i = 0; i < st.n; i++) items.push('x'); for (i = 0; i < st.a; i++) items.push('1'); }
        else { for (i = 0; i < Math.min(st.r, 24); i++) items.push(st.n === 1 && st.a === 0 && st.r !== Math.round(st.r) ? '?' : '1'); }
        items.forEach(function (k, i) {
          var per = 6, col = i % per, rowi = Math.floor(i / per), x = cx - 45 + col * 15, y = 106 - rowi * 15;
          if (k === 'x') { pan.appendChild(s('rect', { x: x - 2, y: y - 6, width: 15, height: 20, rx: 4, fill: '#4B3FD8' })); pan.appendChild(tx(x + 5.5, y + 8, 'x', { 'text-anchor': 'middle', fill: '#fff', 'font-size': 11, 'font-weight': 800 })); }
          else pan.appendChild(s('rect', { x: x, y: y, width: 12, height: 12, rx: 2, fill: '#FFB020', stroke: '#B07400' }));
        });
        if (pp[1] === 'R' && st.r > 24) pan.appendChild(tx(cx, 90, '(' + st.r + ' kg)', { 'text-anchor': 'middle', class: 'llab' }));
        g.appendChild(pan);
      });
      pic.appendChild(g);
      if (st.tilt) pic.appendChild(tx(160, 22, hi() ? '⚠️ तराज़ू झुक गया! दोनों तरफ़ एक जैसा करो।' : '⚠️ The scale tipped! Do the same to both sides.', { 'text-anchor': 'middle', class: 'lwarn' }));
      var left = (st.n === 1 ? '' : st.n) + 'x' + (st.a ? ' + ' + st.a : '');
      MB.html(eq, '<b>' + left + ' = ' + fmt(st.r, 2) + '</b>' + (st.n === 1 && !st.a ? ' ✅' : ''));
      clear(btns);
      if (st.tilt) { btns.appendChild(h('button', { class: 'btn sm', type: 'button', onclick: function () { st.tilt = 0; st.a += 1; sfx('pop'); draw(); } }, '↩ ' + t(T('Put it back', 'वापस रखो')))); return; }
      if (st.a > 0) {
        btns.appendChild(h('button', { class: 'btn sm pri', type: 'button', onclick: function () { st.a--; st.r--; sfx('pop'); draw(); } }, t(T('Take 1 kg off BOTH sides', 'दोनों तरफ़ से 1 किग्रा हटाओ'))));
        btns.appendChild(h('button', { class: 'btn sm', type: 'button', onclick: function () { st.a--; st.tilt = -1; sfx('bad'); draw(); } }, t(T('Take 1 kg off the left only', 'सिर्फ़ बाईं ओर से 1 किग्रा हटाओ'))));
      } else if (st.n > 1) {
        btns.appendChild(h('button', { class: 'btn sm pri', type: 'button', onclick: function () { st.r = st.r / st.n; st.n = 1; sfx('pop'); draw(); } }, t(T('Split both sides into ' + st.n + ' equal parts', 'दोनों तरफ़ को ' + st.n + ' बराबर भागों में बाँटो')) + ' (÷' + st.n + ')'));
      } else {
        win(rd, T('One bag = ' + fmt(st.r, 2) + ' kg. Check: ' + P[pi % P.length][0] + ' × ' + fmt(st.r, 2) + ' + ' + P[pi % P.length][1] + ' = ' + P[pi % P.length][2] + ' ✓', 'एक थैला = ' + fmt(st.r, 2) + ' किग्रा। जाँचो: ' + P[pi % P.length][0] + ' × ' + fmt(st.r, 2) + ' + ' + P[pi % P.length][1] + ' = ' + P[pi % P.length][2] + ' ✓'));
        btns.appendChild(h('button', { class: 'btn sm pri', type: 'button', onclick: function () { pi++; reset(); } }, '↻ ' + t(T('New puzzle', 'नई पहेली'))));
      }
    }
    reset();
  };

  /* ---------- Class 8 · Baudhayana-Pythagoras: the fire-brigade ladder ---------- */
  L.ladder = function (box) {
    var st = { a: 3, b: 4 }, found = {};
    frame(box, T('🪜 Ladder Lab: how long must the ladder be?', '🪜 सीढ़ी लैब: सीढ़ी कितनी लंबी हो?'),
      T('The wall and the ground make a right angle. The squares on the two short sides add up to the square on the ladder.', 'दीवार और ज़मीन समकोण बनाते हैं। दोनों छोटी भुजाओं के वर्ग मिलकर सीढ़ी के वर्ग के बराबर होते हैं।'));
    var pic = svg(320, 300), rd = readout(), ok = h('p', { class: 'lwin' });
    box.appendChild(pic);
    box.appendChild(h('div', { class: 'lctl' },
      slider(T('Foot from the wall', 'दीवार से दूरी'), 1, 9, 1, st.a, ' m', function (v) { st.a = v; draw(); }),
      slider(T('Height on the wall', 'दीवार पर ऊँचाई'), 1, 12, 1, st.b, ' m', function (v) { st.b = v; draw(); })));
    box.appendChild(rd); box.appendChild(h('p', { class: 'lgoal' }, '🎯 ' + t(T('Challenge: find 3 ladders whose length is a whole number (like 3, 4, 5).', 'चुनौती: ऐसी 3 सीढ़ियाँ ढूँढो जिनकी लंबाई पूर्ण संख्या हो (जैसे 3, 4, 5)।')))); box.appendChild(ok);
    function draw() {
      clear(pic);
      var c = Math.sqrt(st.a * st.a + st.b * st.b), u = Math.min(80 / st.a, 95 / st.b, 14), ox = 196, oy = 196;
      var A = st.a * u, B = st.b * u;
      pic.appendChild(s('rect', { x: ox, y: oy - B - 10, width: 14, height: B + 10, fill: '#C8B79A' }));                 // wall
      pic.appendChild(s('line', { x1: 0, y1: oy, x2: 320, y2: oy, stroke: '#8A9A5B', 'stroke-width': 4 }));            // ground
      pic.appendChild(s('rect', { x: ox - A, y: oy, width: A, height: A, fill: 'rgba(75,63,216,.16)', stroke: '#4B3FD8' }));          // a²
      pic.appendChild(s('rect', { x: ox, y: oy - B, width: B, height: B, fill: 'rgba(25,182,200,.16)', stroke: '#19B6C8', transform: 'translate(14 0)' })); // b²
      var hx = ox - A, hy = oy, tx2 = ox, ty = oy - B, dx = tx2 - hx, dy = ty - hy;                                   // c² square on the ladder, outward
      pic.appendChild(s('polygon', { points: [hx, hy, tx2, ty, tx2 + dy, ty - dx, hx + dy, hy - dx].join(','), fill: 'rgba(228,87,127,.14)', stroke: '#E4577F' }));
      pic.appendChild(s('line', { x1: hx, y1: hy, x2: tx2, y2: ty, stroke: '#7A4A12', 'stroke-width': 6, 'stroke-linecap': 'round' }));
      for (var k = 1; k < c; k++) { var f = k / c; pic.appendChild(s('line', { x1: hx + dx * f - 4, y1: hy + dy * f - 4, x2: hx + dx * f + 4, y2: hy + dy * f + 4, stroke: '#7A4A12', 'stroke-width': 3 })); }
      pic.appendChild(tx(ox - A / 2, oy + Math.min(A, 34) / 2 + 6, 'a² = ' + st.a * st.a, { 'text-anchor': 'middle', class: 'llab' }));
      pic.appendChild(tx(ox + 14 + B / 2, oy - B / 2, 'b² = ' + st.b * st.b, { 'text-anchor': 'middle', class: 'llab' }));
      pic.appendChild(tx(hx + dx / 2 + dy / 2, hy + dy / 2 - dx / 2, 'c² = ' + (st.a * st.a + st.b * st.b), { 'text-anchor': 'middle', class: 'llab' }));
      pic.appendChild(s('rect', { x: ox - 10, y: oy - 10, width: 10, height: 10, fill: 'none', stroke: '#333' }));       // right-angle mark
      var whole = Math.abs(c - Math.round(c)) < 1e-9;
      clear(rd);
      line(rd, 'a² + b² = c² → ' + st.a + '² + ' + st.b + '² = ' + (st.a * st.a) + ' + ' + (st.b * st.b) + ' = <b>' + (st.a * st.a + st.b * st.b) + '</b>');
      line(rd, (hi() ? '🪜 सीढ़ी c = √' : '🪜 Ladder c = √') + (st.a * st.a + st.b * st.b) + ' = <b>' + fmt(c, 2) + ' m</b>' + (whole ? ' ✨' : ''));
      if (whole) { var key = [st.a, st.b].sort().join('-'); found[key] = st.a + ', ' + st.b + ', ' + Math.round(c); }
      var n = Object.keys(found).length;
      if (n && whole) { ok.className = 'lwin show'; ok.textContent = (n >= 3 ? '🎉 ' : '✨ ') + (hi() ? 'पूर्ण संख्या वाली त्रिक: ' : 'Whole-number triples: ') + Object.keys(found).map(function (k) { return '(' + found[k] + ')'; }).join(' '); if (n >= 3) sfx('good'); else sfx('sparkle'); }
    }
    draw();
  };

  /* ---------- Class 9 · Two variables, one line: auto fare vs taxi fare ---------- */
  L.fare = function (box) {
    var st = { m: 15, c: 30, x: 4 }, B = { m: 10, c: 60 };
    frame(box, T('🛺 Fare Graph Lab: which ride is cheaper?', '🛺 किराया ग्राफ़ लैब: कौन-सी सवारी सस्ती?'),
      T('Fare y = (rate per km) × x + (starting fare). Every equation like this draws a straight line.', 'किराया y = (प्रति किमी दर) × x + (शुरुआती किराया)। ऐसा हर समीकरण एक सीधी रेखा बनाता है।'));
    var pic = svg(320, 230), rd = readout();
    box.appendChild(pic);
    box.appendChild(h('div', { class: 'lctl' },
      slider(T('Auto: ₹ per km', 'ऑटो: ₹ प्रति किमी'), 5, 25, 1, st.m, '', function (v) { st.m = v; draw(); }),
      slider(T('Auto: starting fare ₹', 'ऑटो: शुरुआती किराया ₹'), 0, 80, 5, st.c, '', function (v) { st.c = v; draw(); }),
      slider(T('Trip length (km)', 'यात्रा (किमी)'), 0, 10, 1, st.x, '', function (v) { st.x = v; draw(); })));
    box.appendChild(rd);
    function draw() {
      clear(pic);
      var X0 = 40, Y0 = 200, sx = 26, sy = 0.62;   // 0..10 km, 0..300 ₹
      for (var i = 0; i <= 10; i++) { pic.appendChild(s('line', { x1: X0 + i * sx, y1: Y0, x2: X0 + i * sx, y2: Y0 - 300 * sy, stroke: '#E8EDF2' })); pic.appendChild(tx(X0 + i * sx, Y0 + 14, String(i), { 'text-anchor': 'middle', class: 'lax' })); }
      for (var y = 0; y <= 300; y += 50) { pic.appendChild(s('line', { x1: X0, y1: Y0 - y * sy, x2: X0 + 10 * sx, y2: Y0 - y * sy, stroke: '#E8EDF2' })); pic.appendChild(tx(X0 - 6, Y0 - y * sy + 4, '₹' + y, { 'text-anchor': 'end', class: 'lax' })); }
      pic.appendChild(tx(X0 + 5 * sx, Y0 + 28, 'x (km)', { 'text-anchor': 'middle', class: 'lax' }));
      function ln(m, c, col) { var y2 = Math.min(300, m * 10 + c), x2 = (y2 - c) / m; pic.appendChild(s('line', { x1: X0, y1: Y0 - c * sy, x2: X0 + x2 * sx, y2: Y0 - y2 * sy, stroke: col, 'stroke-width': 4, 'stroke-linecap': 'round' })); }
      ln(B.m, B.c, '#9AA3B2'); ln(st.m, st.c, '#E08A00');
      var fa = st.m * st.x + st.c, fb = B.m * st.x + B.c;
      pic.appendChild(s('circle', { cx: X0 + st.x * sx, cy: Y0 - Math.min(fa, 300) * sy, r: 7, fill: '#E08A00', stroke: '#fff', 'stroke-width': 2 }));
      pic.appendChild(s('circle', { cx: X0 + st.x * sx, cy: Y0 - Math.min(fb, 300) * sy, r: 6, fill: '#9AA3B2', stroke: '#fff', 'stroke-width': 2 }));
      pic.appendChild(tx(X0 + 4, 16, hi() ? '🟠 ऑटो   ⚪ टैक्सी (y = 10x + 60)' : '🟠 Auto   ⚪ Taxi (y = 10x + 60)', { class: 'lax' }));
      clear(rd);
      line(rd, (hi() ? '🟠 ऑटो: ' : '🟠 Auto: ') + '<b>y = ' + st.m + 'x + ' + st.c + '</b> (' + st.m + 'x − y + ' + st.c + ' = 0) → ' + st.x + ' km = ₹' + fa);
      line(rd, (hi() ? '⚪ टैक्सी: ' : '⚪ Taxi: ') + 'y = 10x + 60 → ' + st.x + ' km = ₹' + fb + ' · ' + (fa < fb ? (hi() ? '<b>ऑटो सस्ता</b>' : '<b>auto is cheaper</b>') : fa > fb ? (hi() ? '<b>टैक्सी सस्ती</b>' : '<b>taxi is cheaper</b>') : (hi() ? '<b>बराबर!</b>' : '<b>same fare!</b>')));
      if (st.m !== B.m) { var xm = (B.c - st.c) / (st.m - B.m); if (xm > 0 && xm <= 10) line(rd, (hi() ? '✖️ रेखाएँ x = ' : '✖️ The lines cross at x = ') + fmt(xm, 1) + (hi() ? ' किमी पर मिलती हैं: वहाँ दोनों का किराया बराबर है।' : ' km: there both fares are equal.')); }
    }
    draw();
  };

  /* ---------- Class 9 & 10 · Surface area and volume: water tank (cylinder) and box (cuboid) ---------- */
  L.solid = function (box) {
    var st = { mode: 'tank', r: 2, hh: 5, l: 4, b: 3, hb: 2, open: false };
    frame(box, T('🛢️ 3D Lab: paint it, fill it', '🛢️ 3D लैब: रंगो और भरो'),
      T('Surface area = how much paint covers the outside. Volume = how much it holds.', 'पृष्ठीय क्षेत्रफल = बाहर कितना रंग लगेगा। आयतन = अंदर कितना समाएगा।'));
    var tabs = h('div', { class: 'seg' }), pic = svg(320, 230), ctl = h('div', { class: 'lctl' }), rd = readout();
    box.appendChild(tabs); box.appendChild(pic); box.appendChild(ctl); box.appendChild(rd);
    function mkTabs() {
      clear(tabs);
      [['tank', T('🛢️ Water tank', '🛢️ पानी की टंकी')], ['box', T('📦 Box', '📦 डिब्बा')]].forEach(function (m) {
        var b = h('button', { class: 'chip' + (st.mode === m[0] ? ' on' : ''), type: 'button', 'aria-pressed': st.mode === m[0] ? 'true' : 'false', onclick: function () { st.mode = m[0]; st.open = false; sfx('tap'); mkTabs(); mkCtl(); draw(); } }, t(m[1]));
        tabs.appendChild(b);
      });
    }
    function mkCtl() {
      clear(ctl);
      if (st.mode === 'tank') {
        ctl.appendChild(slider(T('Radius r', 'त्रिज्या r'), 1, 4, 0.5, st.r, ' m', function (v) { st.r = v; draw(); }));
        ctl.appendChild(slider(T('Height h', 'ऊँचाई h'), 1, 8, 0.5, st.hh, ' m', function (v) { st.hh = v; draw(); }));
        ctl.appendChild(h('button', { class: 'btn sm pri', type: 'button', onclick: function () { st.open = !st.open; sfx('whoosh'); draw(); } }, st.open ? t(T('Roll it back', 'वापस लपेटो')) : t(T('Unroll the curved side', 'घुमावदार सतह खोलो'))));
      } else {
        ctl.appendChild(slider(T('Length', 'लंबाई'), 1, 6, 1, st.l, ' m', function (v) { st.l = v; draw(); }));
        ctl.appendChild(slider(T('Breadth', 'चौड़ाई'), 1, 5, 1, st.b, ' m', function (v) { st.b = v; draw(); }));
        ctl.appendChild(slider(T('Height', 'ऊँचाई'), 1, 5, 1, st.hb, ' m', function (v) { st.hb = v; draw(); }));
      }
    }
    function iso(x, y, z, u) { return [160 + (x - z) * u * 0.87, 200 - y * u - (x + z) * u * 0.5]; }
    function draw() {
      clear(pic); clear(rd);
      var PI = Math.PI;
      if (st.mode === 'tank') {
        var u = Math.min(22, 150 / st.hh, 48 / st.r), R = st.r * u, H = st.hh * u, cx = st.open ? R + 8 : 160, top = 30, ry = R * 0.32;
        pic.appendChild(s('defs', null, s('linearGradient', { id: 'lgcyl' }, s('stop', { offset: '0', 'stop-color': '#5AA9D6' }), s('stop', { offset: '.45', 'stop-color': '#BFE6F7' }), s('stop', { offset: '1', 'stop-color': '#3B86B5' }))));
        pic.appendChild(s('path', { d: 'M' + (cx - R) + ' ' + top + ' v' + H + ' a' + R + ' ' + ry + ' 0 0 0 ' + 2 * R + ' 0 v-' + H, fill: 'url(#lgcyl)', stroke: '#1F5F86', 'stroke-width': 2 }));
        pic.appendChild(s('ellipse', { cx: cx, cy: top, rx: R, ry: ry, fill: '#D8F0FA', stroke: '#1F5F86', 'stroke-width': 2 }));
        pic.appendChild(s('line', { x1: cx, y1: top, x2: cx + R, y2: top, stroke: '#E4577F', 'stroke-width': 2 }));
        pic.appendChild(tx(cx + R / 2, top - 4, 'r', { 'text-anchor': 'middle', class: 'llab' }));
        pic.appendChild(tx(cx - R + 10, top + H / 2, 'h', { 'text-anchor': 'middle', class: 'llab' }));
        if (st.open) {
          var x1 = cx + R + 16, W = Math.min(2 * PI * R, 320 - x1 - 16), sc = W / (2 * PI * R);
          pic.appendChild(s('rect', { x: x1, y: top, width: W, height: H, fill: '#BFE6F7', stroke: '#1F5F86', 'stroke-width': 2, class: 'lunroll' }));
          pic.appendChild(tx(x1 + W / 2, top + H + 16, '2πr = ' + fmt(2 * PI * st.r, 2) + ' m' + (sc < 1 ? ' (scaled)' : ''), { 'text-anchor': 'middle', class: 'llab' }));
          pic.appendChild(tx(x1 + W + 3, top + H / 2, 'h', { class: 'llab' }));
        }
        var csa = 2 * PI * st.r * st.hh, tsa = 2 * PI * st.r * (st.r + st.hh), vol = PI * st.r * st.r * st.hh;
        line(rd, (hi() ? '🎨 घुमावदार सतह = 2πrh = ' : '🎨 Curved surface = 2πrh = ') + '<b>' + fmt(csa, 1) + (hi() ? ' वर्ग मी' : ' sq m') + '</b>' + (st.open ? (hi() ? ' (खुलकर बना आयत: 2πr × h)' : ' (the unrolled rectangle: 2πr × h)') : ''));
        line(rd, (hi() ? '🧴 ढक्कन और तली सहित = 2πr(r + h) = ' : '🧴 With top and bottom = 2πr(r + h) = ') + fmt(tsa, 1) + (hi() ? ' वर्ग मी' : ' sq m'));
        line(rd, (hi() ? '💧 आयतन = πr²h = ' : '💧 Volume = πr²h = ') + '<b>' + fmt(vol, 1) + (hi() ? ' घन मी = ' : ' cubic m = ') + fmt(vol * 1000, 0) + (hi() ? ' लीटर' : ' litres') + '</b>');
      } else {
        var uu = Math.min(18, 150 / (st.l + st.b + st.hb));
        var faces = [];
        for (var x = 0; x < st.l; x++) for (var z = 0; z < st.b; z++) faces.push([[x, st.hb, z], [x + 1, st.hb, z], [x + 1, st.hb, z + 1], [x, st.hb, z + 1], '#FFD27A']);
        for (x = 0; x < st.l; x++) for (var y = 0; y < st.hb; y++) faces.push([[x, y, 0], [x + 1, y, 0], [x + 1, y + 1, 0], [x, y + 1, 0], '#F2A93B']);
        for (z = 0; z < st.b; z++) for (y = 0; y < st.hb; y++) faces.push([[0, y, z], [0, y, z + 1], [0, y + 1, z + 1], [0, y + 1, z], '#D98A1C']);
        faces.forEach(function (f, i) { pic.appendChild(s('polygon', { points: f.slice(0, 4).map(function (p) { return iso(p[0], p[1], p[2], uu).join(','); }).join(' '), fill: f[4], stroke: '#8A5A12', 'stroke-width': 1 })); });
        var lp = iso(st.l / 2, 0, 0, uu), bp = iso(0, 0, st.b / 2, uu), hp = iso(0, st.hb / 2, 0, uu);
        pic.appendChild(tx(lp[0] + 8, lp[1] + 16, 'l = ' + st.l, { class: 'llab' }));
        pic.appendChild(tx(bp[0] - 40, bp[1] + 16, 'b = ' + st.b, { class: 'llab' }));
        pic.appendChild(tx(hp[0] - 6, hp[1], 'h = ' + st.hb, { 'text-anchor': 'end', class: 'llab' }));
        var V = st.l * st.b * st.hb, SA = 2 * (st.l * st.b + st.b * st.hb + st.hb * st.l);
        line(rd, (hi() ? '🧊 आयतन = l × b × h = ' : '🧊 Volume = l × b × h = ') + st.l + ' × ' + st.b + ' × ' + st.hb + ' = <b>' + V + (hi() ? ' घन' : ' cubes') + '</b> (' + V + (hi() ? ' घन मी)' : ' cubic m)'));
        line(rd, (hi() ? '🎁 पृष्ठीय क्षेत्रफल = 2(lb + bh + hl) = ' : '🎁 Surface area = 2(lb + bh + hl) = ') + '<b>' + SA + (hi() ? ' वर्ग मी' : ' sq m') + '</b> ' + (hi() ? '(लपेटने का काग़ज़)' : '(wrapping paper)'));
      }
    }
    mkTabs(); mkCtl(); draw();
  };

  /* ---------- Class 10 · Heights and distances: how tall is the tower? ---------- */
  L.height = function (box) {
    var st = { d: 30, a: 45 };
    frame(box, T('🗼 Height Lab: measure a tower without climbing it', '🗼 ऊँचाई लैब: बिना चढ़े मीनार नापो'),
      T('Stand some distance away and look up at the top. tan(angle) = height ÷ distance.', 'कुछ दूरी पर खड़े होकर ऊपर देखो। tan(कोण) = ऊँचाई ÷ दूरी।'));
    var pic = svg(320, 220), rd = readout();
    box.appendChild(pic);
    box.appendChild(h('div', { class: 'lctl' },
      slider(T('Your distance from the tower', 'मीनार से तुम्हारी दूरी'), 10, 60, 5, st.d, ' m', function (v) { st.d = v; draw(); }),
      slider(T('Angle of elevation', 'उन्नयन कोण'), 15, 75, 15, st.a, '°', function (v) { st.a = v; draw(); })));
    box.appendChild(rd);
    var EX = { 30: ['1/√3', '0.577'], 45: ['1', '1'], 60: ['√3', '1.732'] };
    function draw() {
      clear(pic); clear(rd);
      var rad = st.a * Math.PI / 180, H = st.d * Math.tan(rad), u = Math.min(220 / st.d, 170 / H), gx = 290, gy = 200, px = gx - st.d * u, ty = gy - H * u;
      pic.appendChild(s('rect', { x: 0, y: gy, width: 320, height: 20, fill: '#CFE3B4' }));
      pic.appendChild(s('rect', { x: gx - 6, y: ty, width: 14, height: H * u, fill: '#B7A27F', stroke: '#6E5C3E' }));
      pic.appendChild(s('polygon', { points: (gx - 10) + ',' + ty + ' ' + (gx + 1) + ',' + (ty - 14) + ' ' + (gx + 12) + ',' + ty, fill: '#E4577F' }));
      pic.appendChild(s('line', { x1: px, y1: gy, x2: gx, y2: ty, stroke: '#4B3FD8', 'stroke-width': 2, 'stroke-dasharray': '6 4' }));
      var ar = 26; pic.appendChild(s('path', { d: 'M' + (px + ar) + ' ' + gy + ' A' + ar + ' ' + ar + ' 0 0 0 ' + (px + ar * Math.cos(rad)) + ' ' + (gy - ar * Math.sin(rad)), fill: 'none', stroke: '#E08A00', 'stroke-width': 3 }));
      pic.appendChild(tx(px + ar + 6, gy - 8, st.a + '°', { class: 'llab' }));
      pic.appendChild(tx(px - 2, gy - 6, '🧍', { 'text-anchor': 'middle', 'font-size': 20 }));
      pic.appendChild(tx((px + gx) / 2, gy + 15, st.d + ' m', { 'text-anchor': 'middle', class: 'llab' }));
      pic.appendChild(tx(gx - 12, (gy + ty) / 2, 'h = ' + fmt(H, 1) + ' m', { 'text-anchor': 'end', class: 'llab' }));
      line(rd, 'tan ' + st.a + '° = h ÷ ' + st.d + (EX[st.a] ? ' · tan ' + st.a + '° = <b>' + EX[st.a][0] + '</b> (≈ ' + EX[st.a][1] + ')' : ' · tan ' + st.a + '° ≈ ' + fmt(Math.tan(rad), 3)));
      line(rd, (hi() ? '🗼 ऊँचाई h = ' : '🗼 Height h = ') + st.d + ' × tan ' + st.a + '° = <b>' + fmt(H, 1) + ' m</b>' + (st.a === 45 ? (hi() ? ' (45° पर ऊँचाई = दूरी!)' : ' (at 45° height = distance!)') : ''));
    }
    draw();
  };

  /* ---------- Class 9 & 10 · Probability: roll many dice ---------- */
  L.dice = function (box) {
    var st = { two: false, n: 0, f: {} };
    frame(box, T('🎲 Dice Lab: what happens in the long run?', '🎲 पासा लैब: बहुत बार फेंकने पर क्या होता है?'),
      T('Roll again and again. The more you roll, the closer each bar gets to its probability.', 'बार-बार फेंको। जितना ज़्यादा फेंकोगे, हर दंड अपनी प्रायिकता के उतना पास आएगा।'));
    var tabs = h('div', { class: 'seg' }), pic = svg(320, 200), btns = h('div', { class: 'lbtns' }), rd = readout();
    box.appendChild(tabs); box.appendChild(pic); box.appendChild(btns); box.appendChild(rd);
    function mkTabs() {
      clear(tabs);
      [[false, T('🎲 One die', '🎲 एक पासा')], [true, T('🎲🎲 Two dice (Ludo, Monopoly)', '🎲🎲 दो पासे (लूडो)')]].forEach(function (m) {
        tabs.appendChild(h('button', { class: 'chip' + (st.two === m[0] ? ' on' : ''), type: 'button', 'aria-pressed': st.two === m[0] ? 'true' : 'false', onclick: function () { st.two = m[0]; st.n = 0; st.f = {}; sfx('tap'); mkTabs(); draw(); } }, t(m[1])));
      });
    }
    [1, 10, 100, 1000].forEach(function (k) {
      btns.appendChild(h('button', { class: 'btn sm' + (k === 100 ? ' pri' : ''), type: 'button', onclick: function () { roll(k); } }, (hi() ? 'फेंको ×' : 'Roll ×') + k));
    });
    btns.appendChild(h('button', { class: 'btn sm', type: 'button', onclick: function () { st.n = 0; st.f = {}; sfx('tap'); draw(); } }, '↺'));
    function roll(k) {
      for (var i = 0; i < k; i++) { var v = 1 + Math.floor(Math.random() * 6); if (st.two) v += 1 + Math.floor(Math.random() * 6); st.f[v] = (st.f[v] || 0) + 1; }
      st.n += k; sfx(k === 1 ? 'drop' : 'whoosh'); draw();
    }
    function prob(v) { return st.two ? (6 - Math.abs(v - 7)) / 36 : 1 / 6; }
    function draw() {
      clear(pic); clear(rd);
      var lo = st.two ? 2 : 1, hiV = st.two ? 12 : 6, cnt = hiV - lo + 1, bw = 280 / cnt, Y0 = 170, top = st.two ? 0.25 : 0.4, sy = 150 / top;
      for (var v = lo; v <= hiV; v++) {
        var i = v - lo, x = 22 + i * bw, p = prob(v), e = st.n ? (st.f[v] || 0) / st.n : 0;
        pic.appendChild(s('rect', { x: x + 3, y: Y0 - Math.min(e, top) * sy, width: bw - 6, height: Math.min(e, top) * sy, rx: 3, fill: '#4B3FD8', class: 'lbar' }));
        pic.appendChild(s('line', { x1: x + 1, y1: Y0 - p * sy, x2: x + bw - 1, y2: Y0 - p * sy, stroke: '#E4577F', 'stroke-width': 3 }));
        pic.appendChild(tx(x + bw / 2, Y0 + 15, String(v), { 'text-anchor': 'middle', class: 'lax' }));
      }
      pic.appendChild(s('line', { x1: 20, y1: Y0, x2: 304, y2: Y0, stroke: '#888' }));
      pic.appendChild(tx(22, 14, hi() ? '🟦 तुम्हारे परिणाम   🟥 प्रायिकता' : '🟦 your results   🟥 probability', { class: 'lax' }));
      line(rd, (hi() ? 'कुल बार फेंका: <b>' : 'Total rolls: <b>') + fmt(st.n) + '</b>');
      if (!st.two) line(rd, (hi() ? 'P(6) = 1/6 ≈ 0.167 · तुम्हारा: ' : 'P(6) = 1/6 ≈ 0.167 · yours: ') + (st.n ? fmt((st.f[6] || 0) / st.n, 3) : '—'));
      else line(rd, (hi() ? 'P(योग 7) = 6/36 = 1/6 सबसे ज़्यादा · P(2) = 1/36 · तुम्हारा P(7): ' : 'P(sum 7) = 6/36 = 1/6 is the most likely · P(2) = 1/36 · your P(7): ') + (st.n ? fmt((st.f[7] || 0) / st.n, 3) : '—'));
    }
    mkTabs(); draw();
  };

  MB.labs = L;
})();
