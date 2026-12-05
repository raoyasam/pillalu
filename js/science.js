/* Pillalu Science (Classes 6-10, NCERT Curiosity & Science) — lazy-loaded on #/science & #/science/<id>.
   Bridge-mapped prerequisite chains + 8 live interactive SVG science labs + bilingual 3-question quizzes with stars. */
(function () {
  'use strict';
  var MB = window.MB, A = MB && MB.app;
  if (!MB || !A) return;
  var h = MB.h, s = MB.s, L = MB.L, V = A.VIEWS;

  function hi() { return MB.lang === 'hi'; }
  function T(en, hText) { return hi() ? hText : en; }
  function topics() { return (A.D && A.D.science && A.D.science.topics) || []; }
  function byId(id) { var arr = topics(); for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i]; return null; }
  function sciMap() { var st = A.st(); if (!st.science || typeof st.science !== 'object') st.science = {}; return st.science; }
  function bestOf(id) { return sciMap()[id] || 0; }
  function starsEl(n) {
    var b = h('span', { class: 'jstars', 'aria-label': n + ' / 3' });
    for (var i = 0; i < 3; i++) b.appendChild(h('span', { class: i < n ? 'on' : '', 'aria-hidden': 'true' }, '★'));
    return b;
  }

  var BRANCH = {
    all: { en: 'All Science', hi: 'सभी विज्ञान', ico: '🔬' },
    physics: { en: 'Physics', hi: 'भौतिकी', ico: '⚡' },
    chemistry: { en: 'Chemistry', hi: 'रसायन', ico: '🧪' },
    biology: { en: 'Biology', hi: 'जीव विज्ञान', ico: '🌿' }
  };

  function slider(label, min, max, val, step, unit, onCh) {
    var out = h('b', { class: 'cd-val' }, String(val) + (unit || ''));
    var inp = h('input', { type: 'range', min: min, max: max, step: step || 1, value: val });
    inp.addEventListener('input', function () { var v = Number(inp.value); out.textContent = String(v) + (unit || ''); onCh(v); });
    return h('label', { class: 'cd-ctrl' }, h('span', null, label, ' ', out), inp);
  }

  /* ===================== 8 LIVE INTERACTIVE SVG SCIENCE LABS ===================== */
  var LAB = {};

  /* 1. States of Matter & Temperature */
  LAB['states-of-matter'] = function (box) {
    var temp = 25;
    var ctrls = h('div', { class: 'cd-ctrls' });
    ctrls.appendChild(slider(T('Temperature', 'तापमान'), -20, 120, temp, 5, '°C', function (v) { temp = v; draw(); }));
    var viz = h('div', { class: 'cd-viz' }), steps = h('div', { class: 'cd-steps' });
    box.appendChild(ctrls); box.appendChild(viz); box.appendChild(steps);

    function draw() {
      viz.innerHTML = ''; steps.innerHTML = '';
      var state = temp <= 0 ? 'solid' : temp < 100 ? 'liquid' : 'gas';
      var col = state === 'solid' ? '#0EA5E9' : state === 'liquid' ? '#2563EB' : '#F59E0B';
      var svg = s('svg', { viewBox: '0 0 360 126', class: 'cd-svg', role: 'img', 'aria-label': state });
      svg.appendChild(s('rect', { x: 80, y: 12, width: 200, height: 102, rx: 14, fill: 'rgba(148,163,184,0.1)', stroke: col, 'stroke-width': 2.5 }));
      if (state === 'solid') {
        for (var r = 0; r < 3; r++) for (var c = 0; c < 6; c++) {
          svg.appendChild(s('circle', { cx: 118 + c * 24, cy: 52 + r * 22, r: 9.5, fill: '#38BDF8', stroke: '#0284C7', 'stroke-width': 1.5 }));
        }
      } else if (state === 'liquid') {
        var lpts = [[106,68],[132,74],[158,66],[184,76],[210,68],[236,74],[258,70],[114,94],[144,96],[172,92],[200,98],[228,94],[254,96],[140,56],[196,54]];
        lpts.forEach(function (pt) { svg.appendChild(s('circle', { cx: pt[0], cy: pt[1], r: 9, fill: '#2563EB', opacity: 0.85 })); });
      } else {
        var gpts = [[102,30],[162,24],[244,34],[126,64],[206,52],[258,74],[98,96],[174,92],[232,100],[146,44]];
        gpts.forEach(function (pt) {
          svg.appendChild(s('circle', { cx: pt[0], cy: pt[1], r: 7.5, fill: '#F59E0B' }));
          svg.appendChild(s('line', { x1: pt[0] - 11, y1: pt[1] - 7, x2: pt[0] - 4, y2: pt[1] - 3, stroke: '#F59E0B', 'stroke-width': 2, opacity: 0.7 }));
        });
      }
      viz.appendChild(svg);
      var lbl = state === 'solid' ? T('SOLID (Ice) — Particles tightly packed, fixed shape & volume', 'ठोस (बर्फ़) — कण कसकर बँधे, निश्चित आकार और आयतन')
        : state === 'liquid' ? T('LIQUID (Water) — Particles slide freely, takes container shape', 'द्रव (पानी) — कण फिसलते हैं, बर्तन का आकार लेते हैं')
        : T('GAS (Steam) — Fast high-energy particles fill entire space!', 'गैस (भाप) — तेज़ ऊर्जा वाले कण पूरे स्थान में फैल जाते हैं!');
      steps.appendChild(h('div', { class: 'cd-step ans' }, temp + '°C  →  ' + lbl));
    }
    draw();
  };

  /* 2. Light & Laws of Reflection */
  LAB['light-reflection'] = function (box) {
    var ang = 40;
    var ctrls = h('div', { class: 'cd-ctrls' });
    ctrls.appendChild(slider(T('Incident Angle (∠i)', 'आपतन कोण (∠i)'), 10, 75, ang, 5, '°', function (v) { ang = v; draw(); }));
    var viz = h('div', { class: 'cd-viz' }), steps = h('div', { class: 'cd-steps' });
    box.appendChild(ctrls); box.appendChild(viz); box.appendChild(steps);

    function draw() {
      viz.innerHTML = ''; steps.innerHTML = '';
      var rad = ang * Math.PI / 180, len = 104, cx = 180, cy = 118;
      var x1 = cx - Math.sin(rad) * len, y1 = cy - Math.cos(rad) * len;
      var x2 = cx + Math.sin(rad) * len, y2 = cy - Math.cos(rad) * len;
      var svg = s('svg', { viewBox: '0 0 360 142', class: 'cd-svg', role: 'img', 'aria-label': 'Reflection ' + ang + ' deg' });
      // Mirror surface
      svg.appendChild(s('rect', { x: 40, y: cy, width: 280, height: 10, rx: 3, fill: '#94A3B8' }));
      // Normal line
      svg.appendChild(s('line', { x1: cx, y1: 14, x2: cx, y2: cy, stroke: 'currentColor', 'stroke-width': 2, 'stroke-dasharray': '5 4', opacity: 0.55 }));
      // Incident & reflected rays
      svg.appendChild(s('line', { x1: x1.toFixed(1), y1: y1.toFixed(1), x2: cx, y2: cy, stroke: '#F59E0B', 'stroke-width': 3.5, 'stroke-linecap': 'round' }));
      svg.appendChild(s('line', { x1: cx, y1: cy, x2: x2.toFixed(1), y2: y2.toFixed(1), stroke: '#0EA5E9', 'stroke-width': 3.5, 'stroke-linecap': 'round' }));
      svg.appendChild(s('text', { x: cx - 34, y: cy - 36, fill: '#D97706', 'font-size': 12, 'font-weight': 900 }, '∠i=' + ang + '°'));
      svg.appendChild(s('text', { x: cx + 10, y: cy - 36, fill: '#0284C7', 'font-size': 12, 'font-weight': 900 }, '∠r=' + ang + '°'));
      svg.appendChild(s('text', { x: cx + 5, y: 22, fill: 'currentColor', 'font-size': 10, 'font-weight': 800, opacity: 0.7 }, T('Normal (90°)', 'अभिलंब (90°)')));
      viz.appendChild(svg);
      steps.appendChild(h('div', { class: 'cd-step' }, T('Angle with mirror surface = 90° − ' + ang + '° = ' + (90 - ang) + '°', 'दर्पण की सतह से कोण = 90° − ' + ang + '° = ' + (90 - ang) + '°')));
      steps.appendChild(h('div', { class: 'cd-step ans' }, '∠i = ' + ang + '°   =   ∠r = ' + ang + '°   (' + T('Total bend = ', 'कुल कोण = ') + (2 * ang) + '°)'));
    }
    draw();
  };

  /* 3. Electric Circuits & Ohm's Law */
  LAB['electric-circuits'] = function (box) {
    var st = { v: 12, r: 4, on: true };
    var swBtn = h('button', { class: 'chip on', type: 'button', style: 'margin-bottom:10px', onclick: function () {
      st.on = !st.on; swBtn.classList.toggle('on', st.on);
      swBtn.textContent = st.on ? T('🔌 Switch: CLOSED (ON)', '🔌 स्विच: बंद (चालू)') : T('🔌 Switch: OPEN (OFF)', '🔌 स्विच: खुला (बंद)');
      draw();
    } }, T('🔌 Switch: CLOSED (ON)', '🔌 स्विच: बंद (चालू)'));
    var ctrls = h('div', { class: 'cd-ctrls' });
    ctrls.appendChild(slider(T('Battery Voltage (V)', 'बैटरी वोल्टेज (V)'), 3, 24, st.v, 3, 'V', function (v) { st.v = v; draw(); }));
    ctrls.appendChild(slider(T('Resistance (R)', 'प्रतिरोध (R)'), 2, 12, st.r, 1, 'Ω', function (v) { st.r = v; draw(); }));
    var viz = h('div', { class: 'cd-viz' }), steps = h('div', { class: 'cd-steps' });
    box.appendChild(swBtn); box.appendChild(ctrls); box.appendChild(viz); box.appendChild(steps);

    function draw() {
      viz.innerHTML = ''; steps.innerHTML = '';
      var cur = st.on ? (st.v / st.r) : 0;
      var glow = Math.min(1, cur / 4);
      var svg = s('svg', { viewBox: '0 0 360 124', class: 'cd-svg', role: 'img', 'aria-label': 'Electric circuit' });
      // Circuit loop
      svg.appendChild(s('rect', { x: 64, y: 24, width: 232, height: 76, rx: 14, fill: 'none', stroke: st.on ? '#0EA5E9' : '#94A3B8', 'stroke-width': 3.5 }));
      // Battery on left
      svg.appendChild(s('rect', { x: 46, y: 44, width: 36, height: 36, rx: 8, fill: '#2563EB' }));
      svg.appendChild(s('text', { x: 64, y: 67, 'text-anchor': 'middle', fill: '#fff', 'font-size': 12, 'font-weight': 900 }, st.v + 'V'));
      // Bulb on right
      if (st.on) svg.appendChild(s('circle', { cx: 296, cy: 62, r: 22 + glow * 12, fill: '#FACC15', opacity: (0.18 + glow * 0.45).toFixed(2) }));
      svg.appendChild(s('circle', { cx: 296, cy: 62, r: 17, fill: st.on ? '#FDE047' : '#CBD5E1', stroke: '#D97706', 'stroke-width': 2 }));
      svg.appendChild(s('text', { x: 296, y: 67, 'text-anchor': 'middle', fill: '#78350F', 'font-size': 11, 'font-weight': 900 }, st.r + 'Ω'));
      // Switch gap at bottom
      if (!st.on) {
        svg.appendChild(s('rect', { x: 158, y: 92, width: 44, height: 16, fill: 'var(--bg, #fff)' }));
        svg.appendChild(s('line', { x1: 160, y1: 100, x2: 196, y2: 84, stroke: '#EF4444', 'stroke-width': 3.5, 'stroke-linecap': 'round' }));
      }
      viz.appendChild(svg);
      steps.appendChild(h('div', { class: 'cd-step' }, st.on ? ('I = V / R = ' + st.v + 'V / ' + st.r + 'Ω') : T('Circuit is OPEN — current cannot complete the loop!', 'परिपथ खुला है — धारा पूरा चक्कर नहीं लगा सकती!')));
      steps.appendChild(h('div', { class: 'cd-step ans' }, T('Current I = ', 'विद्युत धारा I = ') + cur.toFixed(2) + ' A   ·   ' + T('Power P = ', 'शक्ति P = ') + (st.v * cur).toFixed(1) + ' W'));
    }
    draw();
  };

  /* 4. Photosynthesis */
  LAB.photosynthesis = function (box) {
    var st = { sun: 70, water: 70 };
    var ctrls = h('div', { class: 'cd-ctrls' });
    ctrls.appendChild(slider(T('Sunlight', 'धूप'), 0, 100, st.sun, 10, '%', function (v) { st.sun = v; draw(); }));
    ctrls.appendChild(slider(T('Water', 'पानी'), 0, 100, st.water, 10, '%', function (v) { st.water = v; draw(); }));
    var viz = h('div', { class: 'cd-viz' }), steps = h('div', { class: 'cd-steps' });
    box.appendChild(ctrls); box.appendChild(viz); box.appendChild(steps);

    function draw() {
      viz.innerHTML = ''; steps.innerHTML = '';
      var rate = Math.round(Math.min(st.sun, st.water));
      var svg = s('svg', { viewBox: '0 0 360 120', class: 'cd-svg', role: 'img', 'aria-label': 'Photosynthesis leaf' });
      // Sun
      svg.appendChild(s('circle', { cx: 64, cy: 34, r: 14 + st.sun * 0.1, fill: '#FACC15', opacity: (0.25 + st.sun * 0.0075).toFixed(2) }));
      // Leaf
      svg.appendChild(s('path', { d: 'M126 88 C130 34 218 26 244 62 C214 98 158 102 126 88 Z', fill: rate > 20 ? '#10B981' : '#84CC16', stroke: '#047857', 'stroke-width': 2.5 }));
      svg.appendChild(s('line', { x1: 126, y1: 88, x2: 230, y2: 64, stroke: '#D1FAE5', 'stroke-width': 2 }));
      // Oxygen bubbles proportional to rate
      var bubbles = Math.floor(rate / 20);
      for (var i = 0; i < bubbles; i++) {
        svg.appendChild(s('circle', { cx: 266 + (i % 2) * 20, cy: 84 - i * 14, r: 6.5, fill: '#38BDF8', opacity: 0.85 }));
      }
      if (bubbles) svg.appendChild(s('text', { x: 298, y: 42, fill: '#0284C7', 'font-size': 12, 'font-weight': 900 }, 'O₂ ↑'));
      viz.appendChild(svg);
      steps.appendChild(h('div', { class: 'cd-step' }, '6CO₂ + 6H₂O + ' + T('Sunlight', 'धूप') + ' → C₆H₁₂O₆ + 6O₂'));
      steps.appendChild(h('div', { class: 'cd-step ans' }, T('Food & O₂ production rate: ', 'भोजन व ऑक्सीजन दर: ') + rate + '%' + (rate === 0 ? T(' (Needs BOTH sunlight & water!)', ' (धूप और पानी दोनों चाहिए!)') : '')));
    }
    draw();
  };

  /* 5. Acids, Bases & pH Scale */
  LAB['acids-bases-ph'] = function (box) {
    var ph = 7;
    var ctrls = h('div', { class: 'cd-ctrls' });
    ctrls.appendChild(slider('pH', 0, 14, ph, 1, '', function (v) { ph = v; draw(); }));
    var viz = h('div', { class: 'cd-viz' }), steps = h('div', { class: 'cd-steps' });
    box.appendChild(ctrls); box.appendChild(viz); box.appendChild(steps);
    var COLS = ['#DC2626','#EF4444','#F97316','#FB923C','#FACC15','#A3E635','#4ADE80','#10B981','#14B8A6','#06B6D4','#0EA5E9','#3B82F6','#6366F1','#7C3AED','#581C87'];
    var EX = [
      T('Battery Acid','बैटरी अम्ल'), T('Stomach Acid (HCl)','पेट का अम्ल'), T('Lemon Juice (नींबू)','नींबू का रस'),
      T('Vinegar (सिरका)','सिरका'), T('Tomato Juice','टमाटर का रस'), T('Black Coffee','काली कॉफ़ी'),
      T('Milk (दूध)','दूध'), T('Pure Water (शुद्ध जल)','शुद्ध जल'), T('Sea Water','समुद्री जल'),
      T('Baking Soda','बेकिंग सोडा'), T('Milk of Magnesia (Antacid)','एंटासिड'), T('Ammonia Cleaner','अमोनिया'),
      T('Soapy Water (साबुन)','साबुन का पानी'), T('Bleach','ब्लीच'), T('Drain Cleaner (NaOH)','कॉस्टिक सोडा (NaOH)')
    ];

    function draw() {
      viz.innerHTML = ''; steps.innerHTML = '';
      var svg = s('svg', { viewBox: '0 0 360 76', class: 'cd-svg', role: 'img', 'aria-label': 'pH ' + ph });
      for (var i = 0; i <= 14; i++) {
        var sel = i === ph;
        svg.appendChild(s('rect', { x: 10 + i * 22.8, y: sel ? 8 : 18, width: 20.5, height: sel ? 48 : 34, rx: 4, fill: COLS[i], stroke: sel ? '#0F172A' : 'none', 'stroke-width': 2 }));
        svg.appendChild(s('text', { x: 20 + i * 22.8, y: 68, 'text-anchor': 'middle', fill: 'currentColor', 'font-size': 9.5, 'font-weight': sel ? 900 : 600 }, String(i)));
      }
      viz.appendChild(svg);
      var kind = ph < 7 ? T('ACIDIC (Turns blue litmus RED)', 'अम्लीय (नीले लिटमस को लाल करता है)') : ph === 7 ? T('NEUTRAL (No litmus change)', 'उदासीन (लिटमस में कोई बदलाव नहीं)') : T('BASIC / ALKALINE (Turns red litmus BLUE)', 'क्षारीय (लाल लिटमस को नीला करता है)');
      steps.appendChild(h('div', { class: 'cd-step' }, 'pH ' + ph + '  ·  ' + kind));
      steps.appendChild(h('div', { class: 'cd-step ans' }, T('Everyday example: ', 'रोज़मर्रा का उदाहरण: ') + EX[ph]));
    }
    draw();
  };

  /* 6. Force, Mass & Newton's 2nd Law */
  LAB['force-motion'] = function (box) {
    var st = { f: 20, m: 4 };
    var ctrls = h('div', { class: 'cd-ctrls' });
    ctrls.appendChild(slider(T('Push Force (F)', 'बल (F)'), 5, 60, st.f, 5, 'N', function (v) { st.f = v; draw(); }));
    ctrls.appendChild(slider(T('Box Mass (m)', 'द्रव्यमान (m)'), 1, 15, st.m, 1, 'kg', function (v) { st.m = v; draw(); }));
    var viz = h('div', { class: 'cd-viz' }), steps = h('div', { class: 'cd-steps' });
    box.appendChild(ctrls); box.appendChild(viz); box.appendChild(steps);

    function draw() {
      viz.innerHTML = ''; steps.innerHTML = '';
      var a = st.f / st.m;
      var bw = 38 + st.m * 3.4, bh = 32 + st.m * 2.2, bx = 148, by = 104 - bh;
      var arrowLen = 28 + st.f * 1.4;
      var svg = s('svg', { viewBox: '0 0 360 120', class: 'cd-svg', role: 'img', 'aria-label': 'Force on box' });
      svg.appendChild(s('line', { x1: 20, y1: 104, x2: 340, y2: 104, stroke: 'currentColor', 'stroke-width': 2.5, opacity: 0.45 }));
      svg.appendChild(s('line', { x1: bx - arrowLen, y1: by + bh / 2, x2: bx - 4, y2: by + bh / 2, stroke: '#EF4444', 'stroke-width': 5, 'stroke-linecap': 'round' }));
      svg.appendChild(s('rect', { x: bx, y: by, width: bw, height: bh, rx: 10, fill: '#2563EB' }));
      svg.appendChild(s('text', { x: bx + bw / 2, y: by + bh / 2 + 5, 'text-anchor': 'middle', fill: '#fff', 'font-size': 13, 'font-weight': 900 }, st.m + ' kg'));
      svg.appendChild(s('text', { x: bx - arrowLen / 2, y: by + bh / 2 - 10, 'text-anchor': 'middle', fill: '#DC2626', 'font-size': 12, 'font-weight': 900 }, 'F = ' + st.f + ' N →'));
      viz.appendChild(svg);
      steps.appendChild(h('div', { class: 'cd-step' }, 'a = F / m = ' + st.f + ' N ÷ ' + st.m + ' kg'));
      steps.appendChild(h('div', { class: 'cd-step ans' }, T('Acceleration a = ', 'त्वरण a = ') + a.toFixed(2) + ' m/s²'));
    }
    draw();
  };

  /* 7. Human Digestive System Journey */
  LAB['human-digestion'] = function (box) {
    var step = 0;
    var ORGANS = [
      { n: T('1. Mouth', '1. मुँह'), e: '👄', job: T('Teeth grind food; Salivary amylase starts turning starch into sweet sugar.', 'दाँत भोजन पीसते हैं; लार एमाइलेज़ स्टार्च को शर्करा में बदलना शुरू करता है।') },
      { n: T('2. Oesophagus', '2. ग्रासनली'), e: '⬇️', job: T('Muscular waves (peristalsis) gently push chewed food down into the stomach.', 'मांसपेशियों की तरंगें (क्रमाकुंचन) भोजन को आमाशय तक पहुँचाती हैं।') },
      { n: T('3. Stomach', '3. आमाशय (पेट)'), e: '🧪', job: T('HCl acid kills germs; Pepsin enzyme digests proteins for 3–4 hours.', 'HCl अम्ल कीटाणु मारता है; पेप्सिन प्रोटीन पचाता है।') },
      { n: T('4. Small Intestine', '4. छोटी आँत'), e: '🌀', job: T('Bile & pancreatic juice finish digestion; millions of VILLI absorb nutrients into blood!', 'पित्त व अग्न्याशय रस पाचन पूरा करते हैं; रसांकुर (Villi) पोषक तत्व खून में सोखते हैं!') },
      { n: T('5. Large Intestine', '5. बड़ी आँत'), e: '💧', job: T('Absorbs remaining water & salts before waste exits the body.', 'बचा हुआ पानी और लवण सोखती है।') }
    ];
    var bar = h('div', { class: 'chips', style: 'margin:0 0 10px' });
    var btns = [];
    var viz = h('div', { class: 'cd-viz' }), steps = h('div', { class: 'cd-steps' });
    ORGANS.forEach(function (o, i) {
      var bt = h('button', { class: 'chip' + (i === 0 ? ' on' : ''), type: 'button', onclick: function () {
        step = i; btns.forEach(function (x, xi) { x.classList.toggle('on', xi === i); }); draw();
      } }, o.e + ' ' + o.n);
      btns.push(bt); bar.appendChild(bt);
    });
    box.appendChild(bar); box.appendChild(viz); box.appendChild(steps);

    function draw() {
      viz.innerHTML = ''; steps.innerHTML = '';
      var svg = s('svg', { viewBox: '0 0 360 72', class: 'cd-svg', role: 'img', 'aria-label': 'Digestive journey' });
      ORGANS.forEach(function (o, i) {
        var cx = 36 + i * 72, active = i === step, done = i < step;
        if (i < ORGANS.length - 1) svg.appendChild(s('line', { x1: cx + 16, y1: 36, x2: cx + 56, y2: 36, stroke: done ? '#10B981' : '#94A3B8', 'stroke-width': 3 }));
        svg.appendChild(s('circle', { cx: cx, cy: 36, r: active ? 22 : 16, fill: active ? '#0EA5E9' : done ? '#10B981' : 'rgba(148,163,184,0.22)' }));
        svg.appendChild(s('text', { x: cx, y: 41, 'text-anchor': 'middle', 'font-size': active ? 16 : 13 }, o.e));
      });
      viz.appendChild(svg);
      steps.appendChild(h('div', { class: 'cd-step ans' }, ORGANS[step].n + ' — ' + ORGANS[step].job));
    }
    draw();
  };

  /* 8. Atoms, Shells & Valency (Bohr Model Z = 1..12) */
  LAB['atoms-molecules'] = function (box) {
    var z = 6;
    var EL = [null, ['H','Hydrogen','हाइड्रोजन'],['He','Helium','हीलियम'],['Li','Lithium','लिथियम'],['Be','Beryllium','बेरिलियम'],['B','Boron','बोरॉन'],['C','Carbon','कार्बन'],['N','Nitrogen','नाइट्रोजन'],['O','Oxygen','ऑक्सीजन'],['F','Fluorine','फ्लोरीन'],['Ne','Neon','निऑन'],['Na','Sodium','सोडियम'],['Mg','Magnesium','मैग्नीशियम']];
    var ctrls = h('div', { class: 'cd-ctrls' });
    ctrls.appendChild(slider(T('Atomic Number (Z)', 'परमाणु क्रमांक (Z)'), 1, 12, z, 1, '', function (v) { z = v; draw(); }));
    var viz = h('div', { class: 'cd-viz' }), steps = h('div', { class: 'cd-steps' });
    box.appendChild(ctrls); box.appendChild(viz); box.appendChild(steps);

    function draw() {
      viz.innerHTML = ''; steps.innerHTML = '';
      var shells = [Math.min(2, z)];
      if (z > 2) shells.push(Math.min(8, z - 2));
      if (z > 10) shells.push(z - 10);
      var outer = shells[shells.length - 1];
      var valency = z === 2 ? 0 : outer <= 4 ? outer : 8 - outer;
      var svg = s('svg', { viewBox: '0 0 360 156', class: 'cd-svg', role: 'img', 'aria-label': EL[z][1] + ' atom' });
      var cx = 180, cy = 78;
      shells.forEach(function (cnt, si) {
        var r = 28 + si * 21;
        svg.appendChild(s('circle', { cx: cx, cy: cy, r: r, fill: 'none', stroke: 'rgba(148,163,184,0.45)', 'stroke-width': 1.5, 'stroke-dasharray': '3 3' }));
        for (var i = 0; i < cnt; i++) {
          var a = (i / cnt) * Math.PI * 2 - Math.PI / 2;
          svg.appendChild(s('circle', { cx: (cx + r * Math.cos(a)).toFixed(1), cy: (cy + r * Math.sin(a)).toFixed(1), r: 5, fill: '#0EA5E9', stroke: '#fff', 'stroke-width': 1.5 }));
        }
      });
      svg.appendChild(s('circle', { cx: cx, cy: cy, r: 15, fill: '#F59E0B' }));
      svg.appendChild(s('text', { x: cx, y: cy + 5, 'text-anchor': 'middle', fill: '#fff', 'font-size': 12, 'font-weight': 900 }, EL[z][0]));
      viz.appendChild(svg);
      steps.appendChild(h('div', { class: 'cd-step' }, (hi() ? EL[z][2] : EL[z][1]) + ' (' + EL[z][0] + ', Z=' + z + ')  ·  ' + T('Shells (K,L,M): ', 'कोश (K,L,M): ') + shells.join(', ')));
      steps.appendChild(h('div', { class: 'cd-step ans' }, T('Valency = ', 'संयोजकता = ') + valency + (valency === 0 ? T('  ✨ Noble gas (stable full shell!)', '  ✨ अक्रिय गैस (पूरा स्थिर कोश!)') : '')));
    }
    draw();
  };

  /* ===================== SCIENCE HOME & TOPIC DETAIL (#/science & #/science/<id>) ===================== */
  V.science = function (el, args) {
    var slug = args && args[0];
    if (slug) { renderTopic(el, slug); return; }

    var curBranch = 'all', curCls = 0;
    var all = topics(), earned = 0;
    all.forEach(function (tp) { earned += bestOf(tp.id); });

    el.appendChild(h('div', { class: 'row no-print', style: 'margin:0 0 12px;justify-content:space-between;align-items:center' },
      h('a', { class: 'btn sm', href: '#/home' }, '← 📐 ' + T('Switch to Maths', 'गणित पर जाएँ')),
      h('span', { class: 'badge cls' }, '⭐ ' + earned + ' / ' + (all.length * 3))));

    el.appendChild(h('div', { class: 'card sci-hero' },
      h('div', { class: 'cd-meta', style: 'margin-bottom:6px' },
        h('span', { class: 'badge cls' }, T('PILLALU SCIENCE · CLASSES 6–10', 'पिल्ललु विज्ञान · कक्षा 6–10')),
        h('span', { class: 'badge' }, T('NCERT Curiosity & Science', 'NCERT जिज्ञासा और विज्ञान'))),
      h('h1', { style: 'margin:4px 0' }, '🔬 ' + T('Science Concept Bridges & Live Labs', 'विज्ञान के पुल और लाइव प्रयोगशाला')),
      h('p', { class: 'muted', style: 'margin:0' }, T(
        'See how every NCERT Science idea connects across Classes 6 to 10 — experiment in live SVG labs and earn stars at your own pace.',
        'देखें कक्षा 6 से 10 तक विज्ञान के विचार एक-दूसरे से कैसे जुड़ते हैं — लाइव प्रयोग करें और तारे कमाएँ।'))));

    var bChips = h('div', { class: 'chips', style: 'margin:0 0 10px' });
    var cChips = h('div', { class: 'chips', style: 'margin:0 0 14px' });
    var bBtns = {}, cBtns = {};
    var grid = h('div', { class: 'cd-grid' });

    function drawGrid() {
      grid.innerHTML = '';
      var items = all.filter(function (tp) {
        if (curBranch !== 'all' && tp.branch !== curBranch) return false;
        if (curCls && tp.cls.indexOf(curCls) < 0) return false;
        return true;
      });
      if (!items.length) {
        grid.appendChild(h('p', { class: 'muted' }, T('No Science modules match that filter yet.', 'इस फ़िल्टर के लिए अभी कोई मॉड्यूल नहीं है।')));
        return;
      }
      items.forEach(function (tp) {
        var bTxt = tp.bridge.map(function (b) { return b.cls; }).join(' → ');
        grid.appendChild(h('a', { class: 'card item cd-card', href: '#/science/' + tp.id },
          h('span', { class: 'cd-ico', 'aria-hidden': 'true' }, tp.icon),
          h('div', { class: 'grow' },
            h('div', { class: 'cd-meta' }, h('span', { class: 'badge cls' }, tp.classes), h('span', { class: 'badge' }, BRANCH[tp.branch].ico + ' ' + L(BRANCH[tp.branch]))),
            h('div', { class: 't', style: 'margin-top:6px' }, L(tp.title)),
            h('p', { class: 'muted small', style: 'margin:4px 0 6px' }, L(tp.tagline)),
            h('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:8px' },
              h('span', { class: 'muted small', style: 'font-weight:700' }, '🌉 ' + bTxt),
              starsEl(bestOf(tp.id))))));
      });
    }

    ['all', 'physics', 'chemistry', 'biology'].forEach(function (bk) {
      var bt = h('button', { class: 'chip' + (bk === 'all' ? ' on' : ''), type: 'button', onclick: function () {
        curBranch = bk; Object.keys(bBtns).forEach(function (k) { bBtns[k].classList.toggle('on', k === bk); }); drawGrid();
      } }, BRANCH[bk].ico + ' ' + L(BRANCH[bk]));
      bBtns[bk] = bt; bChips.appendChild(bt);
    });
    [0, 6, 7, 8, 9, 10].forEach(function (cn) {
      var bt = h('button', { class: 'chip' + (cn === 0 ? ' on' : ''), type: 'button', onclick: function () {
        curCls = cn; Object.keys(cBtns).forEach(function (k) { cBtns[k].classList.toggle('on', Number(k) === cn); }); drawGrid();
      } }, cn === 0 ? T('All Classes', 'सभी कक्षाएँ') : A.clsText(cn));
      cBtns[cn] = bt; cChips.appendChild(bt);
    });

    el.appendChild(bChips);
    el.appendChild(cChips);
    el.appendChild(grid);
    drawGrid();
  };

  function renderTopic(el, id) {
    var tp = byId(id);
    if (!tp) { A.go('science'); return; }
    document.title = L(tp.title) + ' · Pillalu Science';

    el.appendChild(h('div', { class: 'row no-print', style: 'margin:0 0 12px;justify-content:space-between;align-items:center' },
      h('div', { class: 'row', style: 'margin:0;gap:8px;flex:none' },
        h('a', { class: 'btn sm', href: '#/science' }, '← ' + T('All Science', 'सभी विज्ञान')),
        h('a', { class: 'btn sm', href: '#/home' }, '🏠 ' + T('Home', 'होम'))),
      h('button', { class: 'btn sm', style: 'flex:none', type: 'button', onclick: function () { window.print(); } }, '🖨️ ' + T('Print', 'प्रिंट'))));

    el.appendChild(h('div', { class: 'card cd-head' },
      h('div', { class: 'cd-meta' },
        h('span', { class: 'badge cls' }, tp.classes),
        h('span', { class: 'badge' }, BRANCH[tp.branch].ico + ' ' + L(BRANCH[tp.branch])),
        h('span', { class: 'badge' }, tp.ncert)),
      h('h1', { style: 'margin:8px 0 4px' }, tp.icon + ' ' + L(tp.title)),
      h('p', { class: 'muted', style: 'margin:0' }, L(tp.tagline))));

    /* Prerequisite Bridge Chain */
    var brRow = h('div', { class: 'sci-bridge' });
    (tp.bridge || []).forEach(function (b, bi) {
      if (bi > 0) brRow.appendChild(h('span', { class: 'sci-arr', 'aria-hidden': 'true' }, '→'));
      brRow.appendChild(h('div', { class: 'sci-bnode' },
        h('span', { class: 'badge cls', style: 'font-size:.7rem' }, b.cls),
        h('b', null, L(b.label))));
    });
    el.appendChild(h('div', { class: 'card' },
      h('h2', { style: 'margin:0 0 8px' }, '🌉 ' + T('How This Idea Builds Across Classes (Bridge Map)', 'यह विचार कक्षाओं में कैसे जुड़ता है (ब्रिज मैप)')),
      brRow));

    /* Live Interactive Science Lab */
    if (LAB[tp.id]) {
      var lbox = h('div', { class: 'card cd-sandbox' },
        h('h2', { style: 'margin:0 0 4px' }, '🔬 ' + T('Interactive Science Lab (Try it yourself)', 'इंटरैक्टिव विज्ञान प्रयोगशाला')),
        h('p', { class: 'muted small', style: 'margin:0 0 12px' }, T('Adjust the controls and watch the experiment respond live.', 'नियंत्रण बदलें और प्रयोग को लाइव बदलते देखें।')));
      LAB[tp.id](lbox);
      el.appendChild(lbox);
    }

    /* Big Idea & Real-Life Indian Connection */
    el.appendChild(h('div', { class: 'card' },
      h('h2', { style: 'margin:0 0 6px' }, '💡 ' + T('The Big Idea', 'मुख्य बात')),
      h('p', { style: 'margin:0 0 12px;line-height:1.65' }, L(tp.bigIdea)),
      h('div', { class: 'cd-ex' },
        h('b', null, '🇮🇳 ' + T('In Real Life: ', 'असली ज़िंदगी में: ')),
        h('span', null, L(tp.realLife)))));

    /* Key Facts */
    var ul = h('ul', { class: 'print-list', style: 'margin:0' });
    (tp.facts || []).forEach(function (f) { ul.appendChild(h('li', null, L(f))); });
    el.appendChild(h('div', { class: 'card' },
      h('h2', { style: 'margin:0 0 8px' }, '📋 ' + T('Key Points to Remember', 'याद रखने की मुख्य बातें')),
      ul));

    /* Common Misconception */
    if (tp.mistake) {
      el.appendChild(h('div', { class: 'card' },
        h('h2', { style: 'margin:0 0 8px' }, '⚠️ ' + T('Common Misconception', 'आम भ्रम और सही बात')),
        h('div', { class: 'cd-mistake' },
          h('div', { class: 'cd-trap' }, '❌ ' + L(tp.mistake.trap)),
          h('div', { class: 'cd-fix' }, '✅ ' + L(tp.mistake.fix)))));
    }

    /* 3-Question Mini-Quiz with saved stars */
    if (tp.quiz && tp.quiz.length) {
      var answered = 0, correct = 0;
      var resBanner = h('div', { class: 'cd-step ans', style: 'margin-top:12px', hidden: 'hidden' });
      var qCard = h('div', { class: 'card no-print' },
        h('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px' },
          h('h2', { style: 'margin:0' }, '⚡ ' + T('Quick 3-Question Check', 'झटपट 3-सवाल जाँच')),
          starsEl(bestOf(tp.id))));
      tp.quiz.forEach(function (q, qi) {
        var qWrap = h('div', { class: 'cd-qitem' });
        qWrap.appendChild(h('p', { style: 'margin:0 0 8px;font-weight:800' }, (qi + 1) + '. ' + L(q.q)));
        var row = h('div', { class: 'cd-qopts' });
        var fb = h('p', { class: 'muted small', style: 'margin:6px 0 0;font-weight:700', role: 'status' });
        var btns = [];
        q.opts.forEach(function (opt, oi) {
          var b = h('button', { class: 'btn sm', type: 'button' }, opt);
          b.addEventListener('click', function () {
            var ok = oi === q.a;
            answered++; if (ok) correct++;
            btns.forEach(function (x, xi) {
              x.disabled = true;
              if (xi === q.a) x.classList.add('cd-ok');
              else if (xi === oi) x.classList.add('cd-try');
            });
            fb.textContent = (ok ? '✅ ' : '💡 ') + L(q.why);
            if (MB.shell && MB.shell.parts && MB.shell.parts.sfx) MB.shell.parts.sfx(ok ? 'good' : 'hint');
            if (answered === tp.quiz.length) {
              var m = sciMap(); m[tp.id] = Math.max(m[tp.id] || 0, correct);
              if (A.addMinutes) A.addMinutes(2);
              A.save();
              resBanner.textContent = (correct === 3 ? '🎉 ' : '⭐ ') + T('You got ' + correct + ' of ' + tp.quiz.length + ' right! Progress saved.', tp.quiz.length + ' में से ' + correct + ' सही! प्रगति सहेजी गई।');
              resBanner.hidden = false;
              if (MB.shell && MB.shell.parts && MB.shell.parts.sfx) MB.shell.parts.sfx('win');
            }
          });
          btns.push(b); row.appendChild(b);
        });
        qWrap.appendChild(row); qWrap.appendChild(fb);
        qCard.appendChild(qWrap);
      });
      qCard.appendChild(resBanner);
      el.appendChild(qCard);
    }

    /* Prev / Next Science module */
    var all = topics(), idx = -1;
    for (var i = 0; i < all.length; i++) if (all[i].id === tp.id) { idx = i; break; }
    var nav = h('div', { class: 'row no-print', style: 'justify-content:space-between;margin-top:8px' });
    if (idx > 0) nav.appendChild(h('a', { class: 'btn sm', href: '#/science/' + all[idx - 1].id }, '← ' + all[idx - 1].icon + ' ' + L(all[idx - 1].title)));
    if (idx >= 0 && idx < all.length - 1) nav.appendChild(h('a', { class: 'btn sm', href: '#/science/' + all[idx + 1].id }, all[idx + 1].icon + ' ' + L(all[idx + 1].title) + ' →'));
    el.appendChild(nav);
  }
})();
