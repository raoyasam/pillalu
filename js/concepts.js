/* Pillalu Concept Deep-Dive Pages (#/concepts & #/concept/<slug>) — lazy-loaded only when opened.
   ClassHud-inspired dedicated concept guides with live interactive SVG sandboxes, step-by-step working,
   copyable formula cards, worked examples, common mistakes, and instant self-check quizzes. 100% offline. */
(function () {
  'use strict';
  var MB = window.MB, A = MB && MB.app;
  if (!MB || !A) return;
  var h = MB.h, s = MB.s, L = MB.L, V = A.VIEWS;

  function hi() { return MB.lang === 'hi'; }
  function T(en, hText) { return hi() ? hText : en; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function lcm(a, b) { return Math.abs(a * b) / gcd(a, b); }
  function fmtNum(n) { return Math.abs(n - Math.round(n)) < 1e-6 ? String(Math.round(n)) : n.toFixed(2).replace(/\.?0+$/, ''); }
  function list() { return (A.D && A.D.concepts && A.D.concepts.concepts) || []; }
  function byId(id) { var arr = list(); for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i]; return null; }

  var BRANCH = {
    all: { en: 'All topics', hi: 'सभी विषय', ico: '📚' },
    numbers: { en: 'Numbers & Arithmetic', hi: 'संख्याएँ और अंकगणित', ico: '🔢' },
    algebra: { en: 'Algebra & Equations', hi: 'बीजगणित और समीकरण', ico: '⚖️' },
    geometry: { en: 'Geometry & Shapes', hi: 'ज्यामिति और आकृतियाँ', ico: '📐' },
    data: { en: 'Data & Probability', hi: 'आँकड़े और प्रायिकता', ico: '🎲' }
  };

  function slider(label, min, max, val, step, onCh) {
    var out = h('b', { class: 'cd-val' }, String(val));
    var inp = h('input', { type: 'range', min: min, max: max, step: step || 1, value: val });
    inp.addEventListener('input', function () { var v = Number(inp.value); out.textContent = String(v); onCh(v); });
    return h('label', { class: 'cd-ctrl' }, h('span', null, label, ' ', out), inp);
  }

  /* ===================== 8 LIVE INTERACTIVE SVG SANDBOXES ===================== */
  var SANDBOX = {};

  /* 1. Fractions & Operations */
  SANDBOX.fractions = function (box) {
    var st = { a: 1, b: 2, c: 1, d: 3, op: '+' };
    var ctrls = h('div', { class: 'cd-ctrls' });
    var ops = h('div', { class: 'chips', style: 'margin:0 0 10px' });
    var opBtns = {};
    ['+', '−', '×', '÷'].forEach(function (op) {
      var btn = h('button', { class: 'chip' + (op === st.op ? ' on' : ''), type: 'button', onclick: function () {
        st.op = op;
        Object.keys(opBtns).forEach(function (k) { opBtns[k].classList.toggle('on', k === op); });
        draw();
      } }, op);
      opBtns[op] = btn; ops.appendChild(btn);
    });
    ctrls.appendChild(slider(T('Top 1 (a)', 'अंश 1 (a)'), 1, 6, st.a, 1, function (v) { st.a = v; draw(); }));
    ctrls.appendChild(slider(T('Bottom 1 (b)', 'हर 1 (b)'), 2, 8, st.b, 1, function (v) { st.b = v; draw(); }));
    ctrls.appendChild(slider(T('Top 2 (c)', 'अंश 2 (c)'), 1, 6, st.c, 1, function (v) { st.c = v; draw(); }));
    ctrls.appendChild(slider(T('Bottom 2 (d)', 'हर 2 (d)'), 2, 8, st.d, 1, function (v) { st.d = v; draw(); }));
    var viz = h('div', { class: 'cd-viz' }), steps = h('div', { class: 'cd-steps' });
    box.appendChild(ops); box.appendChild(ctrls); box.appendChild(viz); box.appendChild(steps);

    function barRow(svg, y, num, den, fill, lbl) {
      var w = 240, x0 = 64, showN = Math.min(num, den);
      svg.appendChild(s('text', { x: 8, y: y + 19, fill: 'currentColor', 'font-size': 13, 'font-weight': 800 }, lbl));
      for (var i = 0; i < den; i++) {
        svg.appendChild(s('rect', {
          x: x0 + i * (w / den), y: y, width: w / den - 2, height: 26, rx: 5,
          fill: i < showN ? fill : 'rgba(148,163,184,0.18)',
          stroke: 'rgba(15,23,42,0.18)', 'stroke-width': 1
        }));
      }
      if (num > den) svg.appendChild(s('text', { x: x0 + w + 6, y: y + 18, fill: fill, 'font-size': 11, 'font-weight': 800 }, '>' + 1));
    }

    function draw() {
      viz.innerHTML = ''; steps.innerHTML = '';
      var svg = s('svg', { viewBox: '0 0 340 84', class: 'cd-svg', role: 'img', 'aria-label': st.a + '/' + st.b + ' ' + st.op + ' ' + st.c + '/' + st.d });
      barRow(svg, 8, st.a, st.b, '#0EA5E9', st.a + '/' + st.b);
      barRow(svg, 46, st.c, st.d, '#8B5CF6', st.c + '/' + st.d);
      viz.appendChild(svg);

      var rn, rd, lines = [];
      if (st.op === '+' || st.op === '−') {
        var Lc = lcm(st.b, st.d), na = st.a * (Lc / st.b), nc = st.c * (Lc / st.d);
        rn = st.op === '+' ? na + nc : na - nc; rd = Lc;
        lines.push(T('LCM of ' + st.b + ' and ' + st.d + ' = ' + Lc, st.b + ' और ' + st.d + ' का ल.स. = ' + Lc));
        lines.push(st.a + '/' + st.b + ' = ' + na + '/' + Lc + '   ·   ' + st.c + '/' + st.d + ' = ' + nc + '/' + Lc);
        lines.push('(' + na + ' ' + st.op + ' ' + nc + ') / ' + Lc + ' = ' + rn + '/' + rd);
      } else if (st.op === '×') {
        rn = st.a * st.c; rd = st.b * st.d;
        lines.push(T('Multiply tops & bottoms: ', 'अंश × अंश और हर × हर: ') + '(' + st.a + ' × ' + st.c + ') / (' + st.b + ' × ' + st.d + ') = ' + rn + '/' + rd);
      } else {
        rn = st.a * st.d; rd = st.b * st.c;
        lines.push(T('Flip second fraction & multiply: ', 'दूसरी भिन्न उलटकर गुणा करें: ') + st.a + '/' + st.b + ' × ' + st.d + '/' + st.c + ' = ' + rn + '/' + rd);
      }
      var g = gcd(rn, rd), sn = rn / g, sd = rd / g;
      var ansStr = sd === 1 ? String(sn) : (sn + '/' + sd);
      lines.push(T('Simplified answer: ', 'सरल उत्तर: ') + ansStr);
      lines.forEach(function (ln, idx) { steps.appendChild(h('div', { class: 'cd-step' + (idx === lines.length - 1 ? ' ans' : '') }, ln)); });
    }
    draw();
  };

  /* 2. Integers & Number Line */
  SANDBOX.integers = function (box) {
    var st = { a: -3, b: 5, op: '+' };
    var ops = h('div', { class: 'chips', style: 'margin:0 0 10px' });
    var bPlus = h('button', { class: 'chip on', type: 'button', onclick: function () { st.op = '+'; bPlus.classList.add('on'); bMin.classList.remove('on'); draw(); } }, T('Add (+)', 'जोड़ (+)'));
    var bMin = h('button', { class: 'chip', type: 'button', onclick: function () { st.op = '−'; bMin.classList.add('on'); bPlus.classList.remove('on'); draw(); } }, T('Subtract (−)', 'घटाव (−)'));
    ops.appendChild(bPlus); ops.appendChild(bMin);
    var ctrls = h('div', { class: 'cd-ctrls' });
    ctrls.appendChild(slider(T('Start number (a)', 'पहली संख्या (a)'), -8, 8, st.a, 1, function (v) { st.a = v; draw(); }));
    ctrls.appendChild(slider(T('Second number (b)', 'दूसरी संख्या (b)'), -8, 8, st.b, 1, function (v) { st.b = v; draw(); }));
    var viz = h('div', { class: 'cd-viz' }), steps = h('div', { class: 'cd-steps' });
    box.appendChild(ops); box.appendChild(ctrls); box.appendChild(viz); box.appendChild(steps);

    function draw() {
      viz.innerHTML = ''; steps.innerHTML = '';
      var res = st.op === '+' ? st.a + st.b : st.a - st.b;
      var delta = res - st.a;
      var minN = Math.min(-10, st.a - 1, res - 1), maxN = Math.max(10, st.a + 1, res + 1);
      function xOf(n) { return 24 + ((n - minN) / (maxN - minN)) * 312; }
      var svg = s('svg', { viewBox: '0 0 360 96', class: 'cd-svg', role: 'img', 'aria-label': 'Number line' });
      svg.appendChild(s('line', { x1: 14, y1: 62, x2: 346, y2: 62, stroke: 'currentColor', 'stroke-width': 2.5, opacity: 0.5 }));
      var stepTick = (maxN - minN) > 22 ? 4 : 2;
      for (var t = Math.ceil(minN / stepTick) * stepTick; t <= maxN; t += stepTick) {
        var xt = xOf(t);
        svg.appendChild(s('line', { x1: xt, y1: 56, x2: xt, y2: 68, stroke: 'currentColor', 'stroke-width': t === 0 ? 3 : 1.5, opacity: t === 0 ? 0.9 : 0.45 }));
        svg.appendChild(s('text', { x: xt, y: 84, 'text-anchor': 'middle', fill: 'currentColor', 'font-size': 10, 'font-weight': t === 0 ? 900 : 600, opacity: 0.78 }, String(t)));
      }
      var xa = xOf(st.a), xr = xOf(res), xm = (xa + xr) / 2;
      if (delta !== 0) {
        svg.appendChild(s('path', {
          d: 'M' + xa + ' 52 Q' + xm + ' 12 ' + xr + ' 52',
          fill: 'none', stroke: delta > 0 ? '#10B981' : '#F59E0B', 'stroke-width': 3.5, 'stroke-linecap': 'round'
        }));
        svg.appendChild(s('text', { x: xm, y: 20, 'text-anchor': 'middle', fill: delta > 0 ? '#059669' : '#D97706', 'font-size': 12, 'font-weight': 900 }, (delta > 0 ? '+' : '') + delta + (delta > 0 ? ' →' : ' ←')));
      }
      svg.appendChild(s('circle', { cx: xa, cy: 62, r: 6, fill: '#0EA5E9' }));
      svg.appendChild(s('circle', { cx: xr, cy: 62, r: 7.5, fill: delta >= 0 ? '#10B981' : '#F59E0B', stroke: '#fff', 'stroke-width': 2 }));
      viz.appendChild(svg);

      var bDisp = st.b < 0 ? '(' + st.b + ')' : String(st.b);
      var dirTxt = delta > 0 ? T('Move ' + delta + ' steps RIGHT', delta + ' कदम दाएँ चलें') : delta < 0 ? T('Move ' + Math.abs(delta) + ' steps LEFT', Math.abs(delta) + ' कदम बाएँ चलें') : T('Stay at the same spot', 'उसी जगह रहें');
      steps.appendChild(h('div', { class: 'cd-step' }, T('Expression: ', 'व्यंजक: ') + st.a + ' ' + st.op + ' ' + bDisp));
      steps.appendChild(h('div', { class: 'cd-step' }, T('Start at ' + st.a + ' → ', st.a + ' से शुरू करें → ') + dirTxt));
      steps.appendChild(h('div', { class: 'cd-step ans' }, T('Result: ', 'उत्तर: ') + (res > 0 ? '+' + res : String(res))));
    }
    draw();
  };

  /* 3. Percentages & Discount */
  SANDBOX.percentages = function (box) {
    var st = { pct: 25, total: 400 };
    var ctrls = h('div', { class: 'cd-ctrls' });
    ctrls.appendChild(slider(T('Percentage (%)', 'प्रतिशत (%)'), 5, 100, st.pct, 5, function (v) { st.pct = v; draw(); }));
    ctrls.appendChild(slider(T('Total amount (₹)', 'कुल राशि (₹)'), 100, 1000, st.total, 50, function (v) { st.total = v; draw(); }));
    var viz = h('div', { class: 'cd-viz' }), steps = h('div', { class: 'cd-steps' });
    box.appendChild(ctrls); box.appendChild(viz); box.appendChild(steps);

    function draw() {
      viz.innerHTML = ''; steps.innerHTML = '';
      var val = (st.pct / 100) * st.total, rem = st.total - val;
      var svg = s('svg', { viewBox: '0 0 340 82', class: 'cd-svg', role: 'img', 'aria-label': st.pct + '% bar' });
      // 10x2 visual percentage strip (each cell = 5%)
      for (var i = 0; i < 20; i++) {
        var lit = (i + 1) * 5 <= st.pct;
        svg.appendChild(s('rect', {
          x: 16 + (i % 10) * 31, y: 10 + Math.floor(i / 10) * 30, width: 27, height: 24, rx: 5,
          fill: lit ? '#0EA5E9' : 'rgba(148,163,184,0.2)',
          stroke: lit ? '#0284C7' : 'rgba(148,163,184,0.35)', 'stroke-width': 1
        }));
      }
      viz.appendChild(svg);
      var g = gcd(st.pct, 100);
      steps.appendChild(h('div', { class: 'cd-step' }, st.pct + '% = ' + st.pct + '/100 = ' + (st.pct / g) + '/' + (100 / g) + ' = ' + (st.pct / 100).toFixed(2)));
      steps.appendChild(h('div', { class: 'cd-step' }, st.pct + '% ' + T('of', 'का') + ' ₹' + st.total + ' = (' + st.pct + '/100) × ' + st.total + ' = ₹' + fmtNum(val)));
      steps.appendChild(h('div', { class: 'cd-step ans' }, T('If ' + st.pct + '% discount: pay ₹' + fmtNum(rem) + ' (save ₹' + fmtNum(val) + ')', st.pct + '% छूट पर देना होगा: ₹' + fmtNum(rem) + ' (बचत ₹' + fmtNum(val) + ')')));
    }
    draw();
  };

  /* 4. Linear Equations (Balance Scale ax + b = c) */
  SANDBOX['linear-equations'] = function (box) {
    var st = { a: 3, b: 4, x: 5 };
    var ctrls = h('div', { class: 'cd-ctrls' });
    ctrls.appendChild(slider(T('Coefficient a (bags of x)', 'गुणांक a (x के बैग)'), 1, 6, st.a, 1, function (v) { st.a = v; draw(); }));
    ctrls.appendChild(slider(T('Added constant b', 'जोड़ी संख्या b'), -6, 10, st.b, 1, function (v) { st.b = v; draw(); }));
    ctrls.appendChild(slider(T('Hidden x value', 'अज्ञात x का मान'), 1, 10, st.x, 1, function (v) { st.x = v; draw(); }));
    var viz = h('div', { class: 'cd-viz' }), steps = h('div', { class: 'cd-steps' });
    box.appendChild(ctrls); box.appendChild(viz); box.appendChild(steps);

    function draw() {
      viz.innerHTML = ''; steps.innerHTML = '';
      var c = st.a * st.x + st.b;
      var bTxt = st.b >= 0 ? ' + ' + st.b : ' − ' + Math.abs(st.b);
      var eq = (st.a === 1 ? 'x' : st.a + 'x') + (st.b === 0 ? '' : bTxt) + ' = ' + c;

      var svg = s('svg', { viewBox: '0 0 360 112', class: 'cd-svg', role: 'img', 'aria-label': eq });
      svg.appendChild(s('polygon', { points: '180,68 164,104 196,104', fill: '#64748B' }));
      svg.appendChild(s('line', { x1: 60, y1: 68, x2: 300, y2: 68, stroke: '#0EA5E9', 'stroke-width': 6, 'stroke-linecap': 'round' }));
      svg.appendChild(s('rect', { x: 42, y: 24, width: 118, height: 38, rx: 12, fill: '#DBEAFE', stroke: '#2563EB', 'stroke-width': 2 }));
      svg.appendChild(s('text', { x: 101, y: 48, 'text-anchor': 'middle', fill: '#1E3A8A', 'font-size': 15, 'font-weight': 900 }, (st.a === 1 ? 'x' : st.a + 'x') + (st.b === 0 ? '' : bTxt)));
      svg.appendChild(s('rect', { x: 200, y: 24, width: 118, height: 38, rx: 12, fill: '#D1FAE5', stroke: '#059669', 'stroke-width': 2 }));
      svg.appendChild(s('text', { x: 259, y: 48, 'text-anchor': 'middle', fill: '#065F46', 'font-size': 16, 'font-weight': 900 }, String(c)));
      svg.appendChild(s('text', { x: 180, y: 48, 'text-anchor': 'middle', fill: 'currentColor', 'font-size': 18, 'font-weight': 900 }, '='));
      viz.appendChild(svg);

      steps.appendChild(h('div', { class: 'cd-step' }, T('Equation: ', 'समीकरण: ') + eq));
      if (st.b !== 0) {
        steps.appendChild(h('div', { class: 'cd-step' }, (st.b > 0 ? T('Subtract ' + st.b + ' from both sides: ', 'दोनों तरफ़ से ' + st.b + ' घटाएँ: ') : T('Add ' + Math.abs(st.b) + ' to both sides: ', 'दोनों तरफ़ ' + Math.abs(st.b) + ' जोड़ें: ')) + (st.a === 1 ? 'x' : st.a + 'x') + ' = ' + (c - st.b)));
      }
      if (st.a > 1) {
        steps.appendChild(h('div', { class: 'cd-step' }, T('Divide both sides by ' + st.a + ': ', 'दोनों तरफ़ ' + st.a + ' से भाग दें: ') + 'x = ' + (c - st.b) + ' ÷ ' + st.a));
      }
      steps.appendChild(h('div', { class: 'cd-step ans' }, 'x = ' + st.x + '   ✓ (' + st.a + '×' + st.x + (st.b === 0 ? '' : bTxt) + ' = ' + c + ')'));
    }
    draw();
  };

  /* 5. Angles & Triangles */
  SANDBOX['angles-triangles'] = function (box) {
    var st = { a: 60, b: 60 };
    var ctrls = h('div', { class: 'cd-ctrls' });
    ctrls.appendChild(slider('∠A (°)', 15, 130, st.a, 5, function (v) {
      st.a = v; if (st.a + st.b >= 170) st.b = Math.max(15, 165 - st.a); draw();
    }));
    ctrls.appendChild(slider('∠B (°)', 15, 130, st.b, 5, function (v) {
      st.b = v; if (st.a + st.b >= 170) st.a = Math.max(15, 165 - st.b); draw();
    }));
    var viz = h('div', { class: 'cd-viz' }), steps = h('div', { class: 'cd-steps' });
    box.appendChild(ctrls); box.appendChild(viz); box.appendChild(steps);

    function draw() {
      viz.innerHTML = ''; steps.innerHTML = '';
      var Aang = st.a, Bang = st.b, Cang = 180 - Aang - Bang;
      var radA = Aang * Math.PI / 180, radB = Bang * Math.PI / 180;
      // Base from (60,124) to (300,124) -> length 240, compute apex via law of sines
      var bx1 = 70, bx2 = 290, by = 126, base = bx2 - bx1;
      var sinC = Math.sin(Cang * Math.PI / 180);
      var sideAC = base * Math.sin(radB) / sinC;
      var cx = bx1 + sideAC * Math.cos(radA), cy = by - sideAC * Math.sin(radA);
      // Scale down vertically if apex rises above y=16
      if (cy < 18) {
        var scale = (by - 18) / (by - cy);
        cy = 18; cx = bx1 + (cx - bx1) * scale;
      }
      var svg = s('svg', { viewBox: '0 0 360 148', class: 'cd-svg', role: 'img', 'aria-label': 'Triangle ' + Aang + ' ' + Bang + ' ' + Cang });
      svg.appendChild(s('polygon', {
        points: bx1 + ',' + by + ' ' + bx2 + ',' + by + ' ' + cx.toFixed(1) + ',' + cy.toFixed(1),
        fill: 'rgba(14,165,233,0.16)', stroke: '#0284C7', 'stroke-width': 3, 'stroke-linejoin': 'round'
      }));
      svg.appendChild(s('text', { x: bx1 - 6, y: by + 16, fill: '#0284C7', 'font-size': 12, 'font-weight': 800 }, 'A ' + Aang + '°'));
      svg.appendChild(s('text', { x: bx2 - 30, y: by + 16, fill: '#0284C7', 'font-size': 12, 'font-weight': 800 }, 'B ' + Bang + '°'));
      svg.appendChild(s('text', { x: Math.max(36, Math.min(320, cx)), y: Math.max(14, cy - 6), 'text-anchor': 'middle', fill: '#7C3AED', 'font-size': 12, 'font-weight': 900 }, 'C ' + Cang + '°'));
      viz.appendChild(svg);

      var maxA = Math.max(Aang, Bang, Cang);
      var byAngle = maxA === 90 ? T('Right-angled triangle', 'समकोण त्रिभुज') : maxA > 90 ? T('Obtuse triangle', 'अधिककोण त्रिभुज') : T('Acute triangle', 'न्यूनकोण त्रिभुज');
      var bySide = (Aang === Bang && Bang === Cang) ? T('Equilateral', 'समबाहु') : (Aang === Bang || Bang === Cang || Aang === Cang) ? T('Isosceles', 'समद्विबाहु') : T('Scalene', 'विषमबाहु');
      steps.appendChild(h('div', { class: 'cd-step' }, '∠C = 180° − (' + Aang + '° + ' + Bang + '°) = ' + Cang + '°'));
      steps.appendChild(h('div', { class: 'cd-step ans' }, T('Type: ', 'प्रकार: ') + byAngle + ' · ' + bySide));
    }
    draw();
  };

  /* 6. Perimeter & Area of 2D Shapes */
  SANDBOX['perimeter-area'] = function (box) {
    var st = { shape: 'rect', a: 8, b: 5 };
    var shapes = h('div', { class: 'chips', style: 'margin:0 0 10px' });
    var btns = {};
    [['rect', T('Rectangle', 'आयत')], ['tri', T('Triangle', 'त्रिभुज')], ['circle', T('Circle', 'वृत्त')]].forEach(function (sh) {
      var bt = h('button', { class: 'chip' + (st.shape === sh[0] ? ' on' : ''), type: 'button', onclick: function () {
        st.shape = sh[0];
        Object.keys(btns).forEach(function (k) { btns[k].classList.toggle('on', k === sh[0]); });
        draw();
      } }, sh[1]);
      btns[sh[0]] = bt; shapes.appendChild(bt);
    });
    var ctrls = h('div', { class: 'cd-ctrls' });
    ctrls.appendChild(slider(T('Length / Base / Radius', 'लंबाई / आधार / त्रिज्या'), 2, 12, st.a, 1, function (v) { st.a = v; draw(); }));
    ctrls.appendChild(slider(T('Breadth / Height', 'चौड़ाई / ऊँचाई'), 2, 10, st.b, 1, function (v) { st.b = v; draw(); }));
    var viz = h('div', { class: 'cd-viz' }), steps = h('div', { class: 'cd-steps' });
    box.appendChild(shapes); box.appendChild(ctrls); box.appendChild(viz); box.appendChild(steps);

    function draw() {
      viz.innerHTML = ''; steps.innerHTML = '';
      var svg = s('svg', { viewBox: '0 0 360 132', class: 'cd-svg', role: 'img', 'aria-label': st.shape });
      if (st.shape === 'rect') {
        var rw = st.a * 16, rh = st.b * 9, rx = (360 - rw) / 2, ry = (120 - rh) / 2;
        svg.appendChild(s('rect', { x: rx, y: ry, width: rw, height: rh, rx: 6, fill: 'rgba(16,185,129,0.18)', stroke: '#059669', 'stroke-width': 3 }));
        svg.appendChild(s('text', { x: 180, y: ry + rh + 16, 'text-anchor': 'middle', fill: '#059669', 'font-size': 12, 'font-weight': 800 }, 'l = ' + st.a + ' cm'));
        svg.appendChild(s('text', { x: rx + rw + 8, y: ry + rh / 2 + 4, fill: '#059669', 'font-size': 12, 'font-weight': 800 }, 'b = ' + st.b));
        steps.appendChild(h('div', { class: 'cd-step' }, T('Perimeter = 2(l + b) = 2(' + st.a + ' + ' + st.b + ') = ', 'परिमाप = 2(' + st.a + ' + ' + st.b + ') = ') + (2 * (st.a + st.b)) + ' cm'));
        steps.appendChild(h('div', { class: 'cd-step ans' }, T('Area = l × b = ' + st.a + ' × ' + st.b + ' = ', 'क्षेत्रफल = ' + st.a + ' × ' + st.b + ' = ') + (st.a * st.b) + ' cm²'));
      } else if (st.shape === 'tri') {
        var tw = st.a * 18, th = st.b * 9, tx1 = (360 - tw) / 2, ty = 114;
        svg.appendChild(s('polygon', { points: tx1 + ',' + ty + ' ' + (tx1 + tw) + ',' + ty + ' 180,' + (ty - th), fill: 'rgba(14,165,233,0.18)', stroke: '#0284C7', 'stroke-width': 3 }));
        svg.appendChild(s('line', { x1: 180, y1: ty - th, x2: 180, y2: ty, stroke: '#F59E0B', 'stroke-width': 2, 'stroke-dasharray': '4 3' }));
        svg.appendChild(s('text', { x: 180, y: ty + 15, 'text-anchor': 'middle', fill: '#0284C7', 'font-size': 12, 'font-weight': 800 }, 'base = ' + st.a + ' cm'));
        svg.appendChild(s('text', { x: 186, y: ty - th / 2, fill: '#D97706', 'font-size': 12, 'font-weight': 800 }, 'h = ' + st.b));
        steps.appendChild(h('div', { class: 'cd-step' }, 'Area = ½ × base × height = ½ × ' + st.a + ' × ' + st.b));
        steps.appendChild(h('div', { class: 'cd-step ans' }, T('Area = ', 'क्षेत्रफल = ') + fmtNum(0.5 * st.a * st.b) + ' cm²'));
      } else {
        var cr = st.a * 4.4;
        svg.appendChild(s('circle', { cx: 180, cy: 64, r: cr, fill: 'rgba(139,92,246,0.18)', stroke: '#7C3AED', 'stroke-width': 3 }));
        svg.appendChild(s('line', { x1: 180, y1: 64, x2: 180 + cr, y2: 64, stroke: '#F59E0B', 'stroke-width': 2.5 }));
        svg.appendChild(s('text', { x: 180 + cr / 2, y: 58, 'text-anchor': 'middle', fill: '#D97706', 'font-size': 12, 'font-weight': 900 }, 'r=' + st.a));
        steps.appendChild(h('div', { class: 'cd-step' }, T('Circumference = 2πr ≈ 2 × 3.14 × ' + st.a + ' = ', 'परिधि = 2πr ≈ ') + fmtNum(2 * Math.PI * st.a) + ' cm'));
        steps.appendChild(h('div', { class: 'cd-step ans' }, T('Area = πr² ≈ 3.14 × ' + st.a + '² = ', 'क्षेत्रफल = πr² ≈ ') + fmtNum(Math.PI * st.a * st.a) + ' cm²'));
      }
      viz.appendChild(svg);
    }
    draw();
  };

  /* 7. Pythagoras Theorem */
  SANDBOX.pythagoras = function (box) {
    var st = { a: 3, b: 4 };
    var ctrls = h('div', { class: 'cd-ctrls' });
    ctrls.appendChild(slider(T('Side a (height)', 'लंब a'), 2, 12, st.a, 1, function (v) { st.a = v; draw(); }));
    ctrls.appendChild(slider(T('Side b (base)', 'आधार b'), 2, 12, st.b, 1, function (v) { st.b = v; draw(); }));
    var viz = h('div', { class: 'cd-viz' }), steps = h('div', { class: 'cd-steps' });
    box.appendChild(ctrls); box.appendChild(viz); box.appendChild(steps);

    function draw() {
      viz.innerHTML = ''; steps.innerHTML = '';
      var c2 = st.a * st.a + st.b * st.b, c = Math.sqrt(c2);
      var sc = Math.min(24, 96 / Math.max(st.a, st.b));
      var px = 115, py = 122, bh = st.a * sc, bw = st.b * sc;
      var svg = s('svg', { viewBox: '0 0 360 144', class: 'cd-svg', role: 'img', 'aria-label': 'Right triangle' });
      svg.appendChild(s('polygon', { points: px + ',' + py + ' ' + (px + bw) + ',' + py + ' ' + px + ',' + (py - bh), fill: 'rgba(37,99,235,0.16)', stroke: '#2563EB', 'stroke-width': 3 }));
      svg.appendChild(s('rect', { x: px, y: py - 12, width: 12, height: 12, fill: 'none', stroke: '#F59E0B', 'stroke-width': 2 }));
      svg.appendChild(s('text', { x: px - 10, y: py - bh / 2 + 4, 'text-anchor': 'end', fill: '#2563EB', 'font-size': 13, 'font-weight': 900 }, 'a=' + st.a));
      svg.appendChild(s('text', { x: px + bw / 2, y: py + 16, 'text-anchor': 'middle', fill: '#059669', 'font-size': 13, 'font-weight': 900 }, 'b=' + st.b));
      svg.appendChild(s('text', { x: px + bw / 2 + 12, y: py - bh / 2 - 4, fill: '#D97706', 'font-size': 13, 'font-weight': 900 }, 'c=' + fmtNum(c)));
      viz.appendChild(svg);

      var exact = Math.abs(c - Math.round(c)) < 1e-6;
      steps.appendChild(h('div', { class: 'cd-step' }, 'a² + b² = ' + st.a + '² + ' + st.b + '² = ' + (st.a * st.a) + ' + ' + (st.b * st.b) + ' = ' + c2));
      steps.appendChild(h('div', { class: 'cd-step ans' }, 'c = √' + c2 + ' = ' + fmtNum(c) + (exact ? T('  ✨ Exact Pythagorean triple!', '  ✨ सटीक पाइथागोरस त्रिक!') : '')));
    }
    draw();
  };

  /* 8. Quadratic Equations & Live Parabola */
  SANDBOX['quadratic-equations'] = function (box) {
    var st = { a: 1, b: -5, c: 6 };
    var ctrls = h('div', { class: 'cd-ctrls' });
    ctrls.appendChild(slider('a (x²)', -3, 3, st.a, 1, function (v) { st.a = v || 1; draw(); }));
    ctrls.appendChild(slider('b (x)', -8, 8, st.b, 1, function (v) { st.b = v; draw(); }));
    ctrls.appendChild(slider('c', -8, 8, st.c, 1, function (v) { st.c = v; draw(); }));
    var viz = h('div', { class: 'cd-viz' }), steps = h('div', { class: 'cd-steps' });
    box.appendChild(ctrls); box.appendChild(viz); box.appendChild(steps);

    function draw() {
      viz.innerHTML = ''; steps.innerHTML = '';
      var a = st.a, b = st.b, c = st.c, D = b * b - 4 * a * c;
      var svg = s('svg', { viewBox: '0 0 360 156', class: 'cd-svg', role: 'img', 'aria-label': 'Parabola graph' });
      var cx = 180, cy = 84, sx = 24, sy = 7;
      svg.appendChild(s('line', { x1: 16, y1: cy, x2: 344, y2: cy, stroke: 'currentColor', 'stroke-width': 1.5, opacity: 0.45 }));
      svg.appendChild(s('line', { x1: cx, y1: 10, x2: cx, y2: 146, stroke: 'currentColor', 'stroke-width': 1.5, opacity: 0.45 }));
      var pts = [];
      for (var x = -6.5; x <= 6.5; x += 0.2) {
        var y = a * x * x + b * x + c;
        var px = cx + x * sx, py = cy - y * sy;
        if (py >= -20 && py <= 175) pts.push(px.toFixed(1) + ',' + py.toFixed(1));
      }
      if (pts.length > 1) svg.appendChild(s('polyline', { points: pts.join(' '), fill: 'none', stroke: '#2563EB', 'stroke-width': 3, 'stroke-linecap': 'round' }));
      if (D >= 0) {
        var r1 = (-b + Math.sqrt(D)) / (2 * a), r2 = (-b - Math.sqrt(D)) / (2 * a);
        [r1, r2].forEach(function (r) {
          var rx = cx + r * sx;
          if (rx > 12 && rx < 348) svg.appendChild(s('circle', { cx: rx, cy: cy, r: 5.5, fill: '#10B981', stroke: '#fff', 'stroke-width': 2 }));
        });
      }
      viz.appendChild(svg);

      var eq = (a === 1 ? '' : a === -1 ? '−' : a) + 'x² ' + (b >= 0 ? '+ ' + b : '− ' + Math.abs(b)) + 'x ' + (c >= 0 ? '+ ' + c : '− ' + Math.abs(c)) + ' = 0';
      steps.appendChild(h('div', { class: 'cd-step' }, eq + '   ·   D = b² − 4ac = ' + D));
      if (D > 0) {
        var x1 = (-b + Math.sqrt(D)) / (2 * a), x2 = (-b - Math.sqrt(D)) / (2 * a);
        steps.appendChild(h('div', { class: 'cd-step ans' }, T('2 real roots: ', '2 वास्तविक मूल: ') + 'x = ' + fmtNum(x1) + ',  x = ' + fmtNum(x2)));
      } else if (D === 0) {
        steps.appendChild(h('div', { class: 'cd-step ans' }, T('1 repeated root: ', 'दो बराबर मूल: ') + 'x = ' + fmtNum(-b / (2 * a))));
      } else {
        steps.appendChild(h('div', { class: 'cd-step ans' }, T('D < 0 → Parabola never crosses x-axis (no real roots)', 'D < 0 → परवलय x-अक्ष को नहीं काटता (कोई वास्तविक मूल नहीं)')));
      }
    }
    draw();
  };

  /* 9. Decimals & Place Value (100-grid visualizer) */
  SANDBOX.decimals = function (box) {
    var st = { t: 4, h: 5 };
    var ctrls = h('div', { class: 'cd-ctrls' });
    ctrls.appendChild(slider(T('Tenths (0.1)', 'दसवाँ (0.1)'), 0, 9, st.t, 1, function (v) { st.t = v; draw(); }));
    ctrls.appendChild(slider(T('Hundredths (0.01)', 'सौवाँ (0.01)'), 0, 9, st.h, 1, function (v) { st.h = v; draw(); }));
    var viz = h('div', { class: 'cd-viz' }), steps = h('div', { class: 'cd-steps' });
    box.appendChild(ctrls); box.appendChild(viz); box.appendChild(steps);

    function draw() {
      viz.innerHTML = ''; steps.innerHTML = '';
      var total = st.t * 10 + st.h;
      var decStr = '0.' + st.t + st.h;
      var svg = s('svg', { viewBox: '0 0 220 124', class: 'cd-svg', style: 'max-width:260px', role: 'img', 'aria-label': decStr });
      for (var i = 0; i < 100; i++) {
        var col = Math.floor(i / 10), row = i % 10;
        var fill = i < st.t * 10 ? '#0EA5E9' : i < total ? '#F59E0B' : 'rgba(148,163,184,0.18)';
        svg.appendChild(s('rect', { x: 48 + col * 12.2, y: 4 + row * 11.4, width: 10.6, height: 9.8, rx: 2, fill: fill }));
      }
      viz.appendChild(svg);
      var g = gcd(total, 100);
      steps.appendChild(h('div', { class: 'cd-step' }, decStr + ' = ' + st.t + '/10 + ' + st.h + '/100 = ' + total + '/100'));
      steps.appendChild(h('div', { class: 'cd-step ans' }, T('Simplified fraction: ', 'सरल भिन्न: ') + (total === 0 ? '0' : (total / g) + '/' + (100 / g)) + '   ·   ' + total + '%'));
    }
    draw();
  };

  /* 10. Exponents & Powers */
  SANDBOX['exponents-powers'] = function (box) {
    var st = { a: 2, n: 4 };
    var ctrls = h('div', { class: 'cd-ctrls' });
    ctrls.appendChild(slider(T('Base (a)', 'आधार (a)'), 2, 6, st.a, 1, function (v) { st.a = v; draw(); }));
    ctrls.appendChild(slider(T('Exponent (n)', 'घातांक (n)'), 0, 6, st.n, 1, function (v) { st.n = v; draw(); }));
    var viz = h('div', { class: 'cd-viz' }), steps = h('div', { class: 'cd-steps' });
    box.appendChild(ctrls); box.appendChild(viz); box.appendChild(steps);

    function draw() {
      viz.innerHTML = ''; steps.innerHTML = '';
      var val = Math.pow(st.a, st.n);
      var svg = s('svg', { viewBox: '0 0 360 88', class: 'cd-svg', role: 'img', 'aria-label': st.a + '^' + st.n });
      if (st.n === 0) {
        svg.appendChild(s('rect', { x: 115, y: 18, width: 130, height: 48, rx: 14, fill: '#DBEAFE', stroke: '#2563EB', 'stroke-width': 2.5 }));
        svg.appendChild(s('text', { x: 180, y: 48, 'text-anchor': 'middle', fill: '#1E3A8A', 'font-size': 18, 'font-weight': 900 }, st.a + '⁰ = 1'));
      } else {
        var bw = Math.min(44, 280 / st.n), gap = 14, totW = st.n * bw + (st.n - 1) * gap, x0 = (360 - totW) / 2;
        for (var i = 0; i < st.n; i++) {
          var bx = x0 + i * (bw + gap);
          svg.appendChild(s('rect', { x: bx, y: 20, width: bw, height: 42, rx: 10, fill: '#0EA5E9' }));
          svg.appendChild(s('text', { x: bx + bw / 2, y: 47, 'text-anchor': 'middle', fill: '#FFFFFF', 'font-size': 16, 'font-weight': 900 }, String(st.a)));
          if (i < st.n - 1) svg.appendChild(s('text', { x: bx + bw + gap / 2, y: 46, 'text-anchor': 'middle', fill: 'currentColor', 'font-size': 15, 'font-weight': 900 }, '×'));
        }
      }
      viz.appendChild(svg);
      var expanded = st.n === 0 ? '1' : new Array(st.n).fill(String(st.a)).join(' × ');
      steps.appendChild(h('div', { class: 'cd-step' }, st.a + '^' + st.n + ' = ' + expanded));
      steps.appendChild(h('div', { class: 'cd-step ans' }, T('Value: ', 'मान: ') + val.toLocaleString('en-IN') + '   ·   ' + st.a + '^' + (st.n + 1) + ' = ' + (val * st.a).toLocaleString('en-IN')));
    }
    draw();
  };

  /* 11. Ratios & Proportions */
  SANDBOX['ratios-proportions'] = function (box) {
    var st = { a: 2, b: 3, k: 3 };
    var ctrls = h('div', { class: 'cd-ctrls' });
    ctrls.appendChild(slider(T('Part A', 'भाग A'), 1, 6, st.a, 1, function (v) { st.a = v; draw(); }));
    ctrls.appendChild(slider(T('Part B', 'भाग B'), 1, 6, st.b, 1, function (v) { st.b = v; draw(); }));
    ctrls.appendChild(slider(T('Scale factor (×k)', 'गुणा (×k)'), 1, 6, st.k, 1, function (v) { st.k = v; draw(); }));
    var viz = h('div', { class: 'cd-viz' }), steps = h('div', { class: 'cd-steps' });
    box.appendChild(ctrls); box.appendChild(viz); box.appendChild(steps);

    function draw() {
      viz.innerHTML = ''; steps.innerHTML = '';
      var sa = st.a * st.k, sb = st.b * st.k, tot = st.a + st.b;
      var svg = s('svg', { viewBox: '0 0 360 92', class: 'cd-svg', role: 'img', 'aria-label': st.a + ':' + st.b });
      var wA = (st.a / tot) * 280, wB = (st.b / tot) * 280;
      svg.appendChild(s('rect', { x: 40, y: 12, width: wA - 2, height: 28, rx: 7, fill: '#0EA5E9' }));
      svg.appendChild(s('rect', { x: 40 + wA + 2, y: 12, width: wB - 2, height: 28, rx: 7, fill: '#F59E0B' }));
      svg.appendChild(s('text', { x: 40 + wA / 2, y: 31, 'text-anchor': 'middle', fill: '#fff', 'font-size': 12, 'font-weight': 900 }, 'A: ' + st.a));
      svg.appendChild(s('text', { x: 40 + wA + wB / 2, y: 31, 'text-anchor': 'middle', fill: '#fff', 'font-size': 12, 'font-weight': 900 }, 'B: ' + st.b));
      svg.appendChild(s('rect', { x: 40, y: 50, width: wA - 2, height: 28, rx: 7, fill: '#2563EB' }));
      svg.appendChild(s('rect', { x: 40 + wA + 2, y: 50, width: wB - 2, height: 28, rx: 7, fill: '#EA580C' }));
      svg.appendChild(s('text', { x: 40 + wA / 2, y: 69, 'text-anchor': 'middle', fill: '#fff', 'font-size': 12, 'font-weight': 900 }, '×' + st.k + ' → ' + sa));
      svg.appendChild(s('text', { x: 40 + wA + wB / 2, y: 69, 'text-anchor': 'middle', fill: '#fff', 'font-size': 12, 'font-weight': 900 }, '×' + st.k + ' → ' + sb));
      viz.appendChild(svg);
      var g = gcd(st.a, st.b);
      steps.appendChild(h('div', { class: 'cd-step' }, T('Equivalent ratio: ', 'समतुल्य अनुपात: ') + st.a + ' : ' + st.b + ' = ' + sa + ' : ' + sb + '   (×' + st.k + ')'));
      steps.appendChild(h('div', { class: 'cd-step ans' }, T('Simplest form: ', 'सरलतम रूप: ') + (st.a / g) + ' : ' + (st.b / g) + '   ·   ' + T('Total parts: ', 'कुल भाग: ') + (sa + sb)));
    }
    draw();
  };

  /* 12. Trigonometry (sin, cos, tan) */
  SANDBOX.trigonometry = function (box) {
    var st = { deg: 30, hyp: 10 };
    var ctrls = h('div', { class: 'cd-ctrls' });
    ctrls.appendChild(slider(T('Angle θ (°)', 'कोण θ (°)'), 15, 75, st.deg, 5, function (v) { st.deg = v; draw(); }));
    ctrls.appendChild(slider(T('Hypotenuse (H)', 'कर्ण (H)'), 5, 20, st.hyp, 1, function (v) { st.hyp = v; draw(); }));
    var viz = h('div', { class: 'cd-viz' }), steps = h('div', { class: 'cd-steps' });
    box.appendChild(ctrls); box.appendChild(viz); box.appendChild(steps);

    function draw() {
      viz.innerHTML = ''; steps.innerHTML = '';
      var rad = st.deg * Math.PI / 180;
      var sV = Math.sin(rad), cV = Math.cos(rad), tV = Math.tan(rad);
      var opp = st.hyp * sV, adj = st.hyp * cV;
      var sc = 96;
      var x0 = 96, y0 = 124, dx = cV * sc, dy = sV * sc;
      var svg = s('svg', { viewBox: '0 0 360 144', class: 'cd-svg', role: 'img', 'aria-label': 'Trig triangle ' + st.deg + ' deg' });
      svg.appendChild(s('polygon', { points: x0 + ',' + y0 + ' ' + (x0 + dx).toFixed(1) + ',' + y0 + ' ' + (x0 + dx).toFixed(1) + ',' + (y0 - dy).toFixed(1), fill: 'rgba(14,165,233,0.16)', stroke: '#0284C7', 'stroke-width': 3 }));
      svg.appendChild(s('rect', { x: (x0 + dx - 10).toFixed(1), y: y0 - 10, width: 10, height: 10, fill: 'none', stroke: '#F59E0B', 'stroke-width': 2 }));
      svg.appendChild(s('text', { x: x0 + 18, y: y0 - 6, fill: '#7C3AED', 'font-size': 12, 'font-weight': 900 }, 'θ=' + st.deg + '°'));
      svg.appendChild(s('text', { x: x0 + dx + 8, y: y0 - dy / 2 + 4, fill: '#059669', 'font-size': 12, 'font-weight': 900 }, 'Opp=' + fmtNum(opp)));
      svg.appendChild(s('text', { x: x0 + dx / 2, y: y0 + 15, 'text-anchor': 'middle', fill: '#0284C7', 'font-size': 12, 'font-weight': 900 }, 'Adj=' + fmtNum(adj)));
      svg.appendChild(s('text', { x: x0 + dx / 2 - 26, y: y0 - dy / 2 - 6, fill: '#D97706', 'font-size': 12, 'font-weight': 900 }, 'H=' + st.hyp));
      viz.appendChild(svg);

      steps.appendChild(h('div', { class: 'cd-step' }, 'sin ' + st.deg + '° = ' + sV.toFixed(3) + '   ·   cos ' + st.deg + '° = ' + cV.toFixed(3) + '   ·   tan ' + st.deg + '° = ' + tV.toFixed(3)));
      steps.appendChild(h('div', { class: 'cd-step ans' }, 'sin²' + st.deg + '° + cos²' + st.deg + '° = ' + (sV * sV).toFixed(3) + ' + ' + (cV * cV).toFixed(3) + ' = 1.000 ✓'));
    }
    draw();
  };

  /* 13. Probability & Chance (Marble Bag) */
  SANDBOX.probability = function (box) {
    var st = { r: 3, b: 4, g: 3 };
    var ctrls = h('div', { class: 'cd-ctrls' });
    ctrls.appendChild(slider(T('Red marbles', 'लाल कंचे'), 0, 8, st.r, 1, function (v) { st.r = v; draw(); }));
    ctrls.appendChild(slider(T('Blue marbles', 'नीले कंचे'), 0, 8, st.b, 1, function (v) { st.b = v; draw(); }));
    ctrls.appendChild(slider(T('Green marbles', 'हरे कंचे'), 0, 8, st.g, 1, function (v) { st.g = v; draw(); }));
    var viz = h('div', { class: 'cd-viz' }), steps = h('div', { class: 'cd-steps' });
    box.appendChild(ctrls); box.appendChild(viz); box.appendChild(steps);

    function draw() {
      viz.innerHTML = ''; steps.innerHTML = '';
      var tot = st.r + st.b + st.g;
      var svg = s('svg', { viewBox: '0 0 360 76', class: 'cd-svg', role: 'img', 'aria-label': 'Marble bag' });
      var listM = [];
      for (var i = 0; i < st.r; i++) listM.push('#EF4444');
      for (var j = 0; j < st.b; j++) listM.push('#3B82F6');
      for (var m = 0; m < st.g; m++) listM.push('#10B981');
      listM.forEach(function (col, idx) {
        var cx = 24 + (idx % 12) * 28, cy = 22 + Math.floor(idx / 12) * 30;
        svg.appendChild(s('circle', { cx: cx, cy: cy, r: 10.5, fill: col, stroke: '#fff', 'stroke-width': 1.5 }));
      });
      viz.appendChild(svg);
      if (tot === 0) {
        steps.appendChild(h('div', { class: 'cd-step ans' }, T('Add at least 1 marble to compute probability!', 'प्रायिकता निकालने के लिए कम से कम 1 कंचा जोड़ें!')));
        return;
      }
      var gr = gcd(st.r, tot), prPct = Math.round(st.r / tot * 100);
      steps.appendChild(h('div', { class: 'cd-step' }, 'P(Red) = ' + st.r + '/' + tot + (gr > 1 && st.r > 0 ? ' = ' + (st.r / gr) + '/' + (tot / gr) : '') + ' = ' + (st.r / tot).toFixed(2) + ' (' + prPct + '%)'));
      steps.appendChild(h('div', { class: 'cd-step ans' }, 'P(not Red) = 1 − ' + st.r + '/' + tot + ' = ' + (tot - st.r) + '/' + tot + ' (' + (100 - prPct) + '%)'));
    }
    draw();
  };

  /* 14. Coordinate Geometry (Distance & Midpoint) */
  SANDBOX['coordinate-geometry'] = function (box) {
    var st = { x1: -2, y1: -1, x2: 2, y2: 2 };
    var ctrls = h('div', { class: 'cd-ctrls' });
    ctrls.appendChild(slider('A: x₁', -5, 5, st.x1, 1, function (v) { st.x1 = v; draw(); }));
    ctrls.appendChild(slider('A: y₁', -4, 4, st.y1, 1, function (v) { st.y1 = v; draw(); }));
    ctrls.appendChild(slider('B: x₂', -5, 5, st.x2, 1, function (v) { st.x2 = v; draw(); }));
    ctrls.appendChild(slider('B: y₂', -4, 4, st.y2, 1, function (v) { st.y2 = v; draw(); }));
    var viz = h('div', { class: 'cd-viz' }), steps = h('div', { class: 'cd-steps' });
    box.appendChild(ctrls); box.appendChild(viz); box.appendChild(steps);

    function draw() {
      viz.innerHTML = ''; steps.innerHTML = '';
      var cx = 180, cy = 82, sc = 16;
      var x1 = cx + st.x1 * sc, y1 = cy - st.y1 * sc, x2 = cx + st.x2 * sc, y2 = cy - st.y2 * sc;
      var xm = (x1 + x2) / 2, ym = (y1 + y2) / 2;
      var svg = s('svg', { viewBox: '0 0 360 164', class: 'cd-svg', role: 'img', 'aria-label': 'Coordinate plane' });
      svg.appendChild(s('line', { x1: 20, y1: cy, x2: 340, y2: cy, stroke: 'currentColor', 'stroke-width': 1.5, opacity: 0.4 }));
      svg.appendChild(s('line', { x1: cx, y1: 8, x2: cx, y2: 156, stroke: 'currentColor', 'stroke-width': 1.5, opacity: 0.4 }));
      svg.appendChild(s('polyline', { points: x1 + ',' + y1 + ' ' + x2 + ',' + y1 + ' ' + x2 + ',' + y2, fill: 'none', stroke: '#F59E0B', 'stroke-width': 2, 'stroke-dasharray': '4 3' }));
      svg.appendChild(s('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: '#2563EB', 'stroke-width': 3 }));
      svg.appendChild(s('circle', { cx: x1, cy: y1, r: 5.5, fill: '#0EA5E9', stroke: '#fff', 'stroke-width': 1.5 }));
      svg.appendChild(s('circle', { cx: x2, cy: y2, r: 5.5, fill: '#7C3AED', stroke: '#fff', 'stroke-width': 1.5 }));
      svg.appendChild(s('circle', { cx: xm, cy: ym, r: 4.5, fill: '#10B981', stroke: '#fff', 'stroke-width': 1.5 }));
      svg.appendChild(s('text', { x: x1 + 7, y: y1 - 6, fill: '#0284C7', 'font-size': 11, 'font-weight': 900 }, 'A(' + st.x1 + ',' + st.y1 + ')'));
      svg.appendChild(s('text', { x: x2 + 7, y: y2 - 6, fill: '#7C3AED', 'font-size': 11, 'font-weight': 900 }, 'B(' + st.x2 + ',' + st.y2 + ')'));
      viz.appendChild(svg);

      var dx = st.x2 - st.x1, dy = st.y2 - st.y1, d2 = dx * dx + dy * dy, dist = Math.sqrt(d2);
      var mx = (st.x1 + st.x2) / 2, my = (st.y1 + st.y2) / 2;
      steps.appendChild(h('div', { class: 'cd-step' }, 'Δx = ' + dx + ',  Δy = ' + dy + '  →  d = √(' + (dx * dx) + ' + ' + (dy * dy) + ') = √' + d2));
      steps.appendChild(h('div', { class: 'cd-step ans' }, T('Distance: ', 'दूरी: ') + fmtNum(dist) + '   ·   ' + T('Midpoint M: ', 'मध्यबिंदु M: ') + '(' + fmtNum(mx) + ', ' + fmtNum(my) + ')'));
    }
    draw();
  };

  /* ===================== INDEX VIEW: #/concepts ===================== */
  V.concepts = function (el) {
    var curBranch = 'all', qStr = '';
    el.appendChild(h('div', { class: 'cd-hero card' },
      h('span', { class: 'badge cls' }, T('CONCEPT LIBRARY · CLASSES 4–10', 'कॉन्सेप्ट लाइब्रेरी · कक्षा 4–10')),
      h('h1', { style: 'margin:6px 0 4px' }, T('📘 Maths Concept Deep-Dives', '📘 गणित कॉन्सेप्ट गाइड')),
      h('p', { class: 'muted', style: 'margin:0' }, T(
        'Each topic has its own dedicated page with a live interactive visualiser, formula sheet, step-by-step worked examples, common traps, and a quick self-check.',
        'हर विषय का अपना समर्पित पेज — लाइव इंटरैक्टिव चित्र, सूत्र शीट, हल किए उदाहरण, आम ग़लतियाँ और झटपट जाँच के साथ।'))));

    var search = h('input', {
      class: 'cd-search', type: 'search',
      placeholder: T('Search a concept (e.g. fractions, pythagoras, quadratic)…', 'कोई विषय खोजें (जैसे भिन्न, पाइथागोरस, समीकरण)…')
    });
    var chips = h('div', { class: 'chips', style: 'margin:0 0 14px' });
    var chipMap = {};
    var grid = h('div', { class: 'cd-grid' });

    function renderGrid() {
      grid.innerHTML = '';
      var ql = qStr.trim().toLowerCase();
      var items = list().filter(function (c) {
        if (curBranch !== 'all' && c.branch !== curBranch) return false;
        if (!ql) return true;
        return (c.title.en + ' ' + c.title.hi + ' ' + c.tagline.en + ' ' + c.ncert + ' ' + c.id).toLowerCase().indexOf(ql) >= 0;
      });
      if (!items.length) {
        grid.appendChild(h('p', { class: 'muted' }, T('No matching concepts found.', 'कोई मिलता-जुलता विषय नहीं मिला।')));
        return;
      }
      items.forEach(function (c) {
        grid.appendChild(h('a', { class: 'card item cd-card', href: '#/concept/' + c.id },
          h('span', { class: 'cd-ico', 'aria-hidden': 'true' }, c.icon),
          h('div', { class: 'grow' },
            h('div', { class: 'cd-meta' }, h('span', { class: 'badge cls' }, c.classes), h('span', { class: 'badge' }, T('Interactive', 'इंटरैक्टिव'))),
            h('div', { class: 't', style: 'margin-top:6px' }, L(c.title)),
            h('p', { class: 'muted small', style: 'margin:4px 0 0' }, L(c.tagline)))));
      });
    }

    ['all', 'numbers', 'algebra', 'geometry', 'data'].forEach(function (bk) {
      var bt = h('button', { class: 'chip' + (bk === 'all' ? ' on' : ''), type: 'button', onclick: function () {
        curBranch = bk;
        Object.keys(chipMap).forEach(function (k) { chipMap[k].classList.toggle('on', k === bk); });
        renderGrid();
      } }, BRANCH[bk].ico + ' ' + L(BRANCH[bk]));
      chipMap[bk] = bt; chips.appendChild(bt);
    });
    search.addEventListener('input', function () { qStr = search.value; renderGrid(); });

    el.appendChild(search);
    el.appendChild(chips);
    el.appendChild(grid);
    renderGrid();
  };

  /* ===================== DEDICATED CONCEPT PAGE: #/concept/<slug> ===================== */
  V.concept = function (el, args) {
    var id = args && args[0], c = byId(id);
    if (!c) { A.go('concepts'); return; }
    document.title = L(c.title) + ' · Pillalu Maths';

    /* Top breadcrumb + Home + print button */
    el.appendChild(h('div', { class: 'row no-print', style: 'margin:0 0 12px;justify-content:space-between;align-items:center' },
      h('div', { class: 'row', style: 'margin:0;gap:8px;flex:none' },
        h('a', { class: 'btn sm', href: '#/concepts' }, '← ' + T('All Concepts', 'सभी विषय')),
        h('a', { class: 'btn sm', href: '#/home' }, '🏠 ' + T('Home', 'होम'))),
      h('button', { class: 'btn sm', style: 'flex:none', type: 'button', onclick: function () { window.print(); } }, '🖨️ ' + T('Print', 'प्रिंट'))));

    /* Header */
    el.appendChild(h('div', { class: 'card cd-head' },
      h('div', { class: 'cd-meta' },
        h('span', { class: 'badge cls' }, c.classes),
        h('span', { class: 'badge' }, BRANCH[c.branch].ico + ' ' + L(BRANCH[c.branch])),
        h('span', { class: 'badge' }, c.ncert)),
      h('h1', { style: 'margin:8px 0 4px' }, c.icon + ' ' + L(c.title)),
      h('p', { class: 'muted', style: 'margin:0' }, L(c.tagline))));

    /* 1. Live Interactive Sandbox */
    if (SANDBOX[c.id]) {
      var sbox = h('div', { class: 'card cd-sandbox' },
        h('h2', { style: 'margin:0 0 4px' }, '🎛️ ' + T('Interactive Explorer (Try your own numbers)', 'इंटरैक्टिव प्रयोगशाला (अपनी संख्याएँ आज़माओ)')),
        h('p', { class: 'muted small', style: 'margin:0 0 12px' }, T('Drag the sliders and watch the diagram and step-by-step working update live.', 'स्लाइडर खिसकाएँ और चित्र व चरण-दर-चरण हल लाइव बदलते देखें।')));
      SANDBOX[c.id](sbox);
      el.appendChild(sbox);
    }

    /* 2. Plain-language Intuition */
    el.appendChild(h('div', { class: 'card' },
      h('h2', { style: 'margin:0 0 6px' }, '💡 ' + T('The Big Idea (In Plain Words)', 'मुख्य बात (सरल शब्दों में)')),
      MB.hx('p', { style: 'margin:0;line-height:1.65' }, L(c.intuition))));

    /* 3. Formula & Key Rules Sheet with 1-tap Copy */
    var fCard = h('div', { class: 'card' },
      h('h2', { style: 'margin:0 0 10px' }, '📋 ' + T('Formula & Rules Reference Sheet', 'सूत्र और नियम शीट')));
    var fList = h('div', { class: 'cd-flist' });
    (c.formulas || []).forEach(function (f) {
      var cpBtn = h('button', { class: 'btn sm no-print', type: 'button', onclick: function () { A.copyText(f.expr, cpBtn); } }, T('Copy', 'कॉपी'));
      fList.appendChild(h('div', { class: 'cd-formula' },
        h('div', { class: 'cd-fhead' }, h('b', null, L(f.name)), cpBtn),
        h('div', { class: 'cd-fexpr' }, f.expr),
        h('p', { class: 'muted small', style: 'margin:4px 0 0' }, L(f.note))));
    });
    fCard.appendChild(fList);
    el.appendChild(fCard);

    /* 4. Step-by-Step Worked Examples */
    var exCard = h('div', { class: 'card' },
      h('h2', { style: 'margin:0 0 10px' }, '✏️ ' + T('Step-by-Step Worked Examples', 'चरण-दर-चरण हल किए उदाहरण')));
    (c.examples || []).forEach(function (ex, idx) {
      var ol = h('ol', { class: 'print-list', style: 'margin:6px 0 8px' });
      ex.steps.forEach(function (st) { ol.appendChild(MB.hx('li', null, L(st))); });
      exCard.appendChild(h('div', { class: 'cd-ex' },
        MB.hx('b', null, T('Example ' + (idx + 1) + ': ', 'उदाहरण ' + (idx + 1) + ': ') + L(ex.q)),
        ol,
        MB.hx('div', { class: 'cd-ans' }, T('Answer: ', 'उत्तर: ') + L(ex.ans))));
    });
    el.appendChild(exCard);

    /* 5. Common Mistakes to Watch Out For */
    var mCard = h('div', { class: 'card' },
      h('h2', { style: 'margin:0 0 10px' }, '⚠️ ' + T('Common Mistakes & How to Avoid Them', 'आम ग़लतियाँ और उनसे बचाव')));
    (c.mistakes || []).forEach(function (m) {
      mCard.appendChild(h('div', { class: 'cd-mistake' },
        MB.hx('div', { class: 'cd-trap' }, '❌ ' + L(m.trap)),
        MB.hx('div', { class: 'cd-fix' }, '✅ ' + L(m.fix))));
    });
    el.appendChild(mCard);

    /* 6. Instant 2-Question Self-Check */
    if (c.quiz && c.quiz.length) {
      var qCard = h('div', { class: 'card no-print' },
        h('h2', { style: 'margin:0 0 10px' }, '⚡ ' + T('Quick 2-Question Self-Check', 'झटपट 2-सवाल जाँच')));
      c.quiz.forEach(function (q, qi) {
        var qWrap = h('div', { class: 'cd-qitem' });
        qWrap.appendChild(MB.hx('p', { style: 'margin:0 0 8px;font-weight:800' }, (qi + 1) + '. ' + L(q.q)));
        var row = h('div', { class: 'cd-qopts' });
        var fb = h('p', { class: 'muted small', style: 'margin:6px 0 0;font-weight:700', role: 'status' });
        var btns = [];
        q.opts.forEach(function (opt, oi) {
          var b = MB.hx('button', { class: 'btn sm', type: 'button' }, opt);
          b.addEventListener('click', function () {
            var ok = oi === q.a;
            btns.forEach(function (x, xi) {
              x.disabled = true;
              if (xi === q.a) x.classList.add('cd-ok');
              else if (xi === oi) x.classList.add('cd-try');
            });
            fb.innerHTML = '';
            MB.html(fb, (ok ? '✅ ' : '💡 ') + L(q.why));
            if (MB.shell && MB.shell.parts && MB.shell.parts.sfx) MB.shell.parts.sfx(ok ? 'good' : 'hint');
          });
          btns.push(b); row.appendChild(b);
        });
        qWrap.appendChild(row); qWrap.appendChild(fb);
        qCard.appendChild(qWrap);
      });
      el.appendChild(qCard);
    }

    /* 7. Related Pillalu Interactive Lessons & Prev/Next Concept Navigation */
    if (c.links && c.links.length) {
      var lCard = h('div', { class: 'card no-print' },
        h('h2', { style: 'margin:0 0 8px' }, '🚀 ' + T('Practise This Concept on Pillalu', 'Pillalu पर इसका अभ्यास करें')));
      var lRow = h('div', { class: 'row', style: 'flex-wrap:wrap' });
      c.links.forEach(function (lk) { lRow.appendChild(h('a', { class: 'btn pri sm', href: lk.href }, '▶ ' + L(lk.label))); });
      lCard.appendChild(lRow);
      el.appendChild(lCard);
    }

    var all = list(), idx = -1;
    for (var i = 0; i < all.length; i++) if (all[i].id === c.id) { idx = i; break; }
    var nav = h('div', { class: 'row no-print', style: 'justify-content:space-between;margin-top:8px' });
    if (idx > 0) nav.appendChild(h('a', { class: 'btn sm', href: '#/concept/' + all[idx - 1].id }, '← ' + all[idx - 1].icon + ' ' + L(all[idx - 1].title)));
    if (idx >= 0 && idx < all.length - 1) nav.appendChild(h('a', { class: 'btn sm', href: '#/concept/' + all[idx + 1].id }, all[idx + 1].icon + ' ' + L(all[idx + 1].title) + ' →'));
    el.appendChild(nav);
  };
})();
